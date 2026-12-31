// v474. The raw report replica lives only in memory, independently of the editable matrix.
// Never take values or a server revision from a broadcast.
function createDvkhReportSync(toMicros) {
  const snapshots = new Map();
  const events = new Map();
  const active = new Map();
  const receipts = new Map();
  let generation = 0;
  let unavailableUntil = 0;
  const validNumber = x => Number.isSafeInteger(x) && x >= 0;

  function reset() {
    snapshots.clear();
    events.clear();
    receipts.clear();
    active.clear();
    unavailableUntil = 0;
    generation++;
  }

  // A new signal always bypasses the short reuse window for repeated UI loads.
  function signal(eventKey = '') {
    const now = Date.now();
    if (eventKey) {
      if ((events.get(eventKey) || 0) > now) return false;
      events.delete(eventKey);
      events.set(eventKey, now + 60000);
      if (events.size > 512) events.delete(events.keys().next().value);
    }
    generation++;
    return true;
  }

  // A delayed Broadcast may follow a successful pulse read. Only a server row
  // already applied to the screen can confirm the sender's write timestamp.
  function confirm(keys = []) {
    const until = Date.now() + 60000;
    for (const key of keys) {
      receipts.set(key,until);
      if (receipts.size > 512) receipts.delete(receipts.keys().next().value);
    }
  }
  function confirmed(year,month,user,iso) {
    if (!user || typeof iso !== 'string' || iso.length > 48) return false;
    const time = toMicros(iso);
    if (!time) return false;
    const ym = year + '-' + String(month).padStart(2,'0');
    return receipts.get([ym,user,time].join('/')) > Date.now();
  }

  function merge(base, period, data) {
    if (!data || data.period !== period || !Array.isArray(data.rows) ||
        !validNumber(data.revision) || !validNumber(data.cursor) ||
        typeof data.full !== 'boolean' || (base && data.revision < base.revision)) return null;
    let touched;
    if (data.full) {
      if (data.touched !== null) return null;
    } else {
      if (!base || !Array.isArray(data.touched) || !data.touched.every(validNumber) ||
          data.cursor < base.cursor) return null;
      touched = new Set(data.touched);
      if (touched.size !== data.touched.length || touched.size > 512) return null;
      const changed = data.revision !== base.revision;
      if (changed !== (data.cursor > base.cursor) || changed !== (touched.size > 0)) return null;
    }
    // Remove every affected ID first. Missing replacements are deletions or moves to another month.
    const byId = new Map(data.full ? [] : base.byId);
    if (touched) for (const id of touched) byId.delete(id);
    for (const row of data.rows) {
      if (!row || !validNumber(row.id) || byId.has(row.id) || (touched && !touched.has(row.id)) ||
          typeof row.report_date !== 'string' || row.report_date.slice(0,7) !== period.slice(0,7) ||
          !/^\d{4}-\d\d-\d\d$/.test(row.report_date) ||
          !['task_id','user_id','num_val','sym_val','text_val','updated_at'].every(k => Object.prototype.hasOwnProperty.call(row,k))) return null;
      byId.set(row.id,row);
    }
    if (touched && !touched.size) return base;
    // Same order as the legacy monthly query, including ties and NULLS LAST.
    const stamp = row => row.updated_at == null ? Infinity : toMicros(row.updated_at);
    const rows = data.full ? data.rows : Array.from(byId.values()).sort((a,b) => stamp(a)-stamp(b) || a.id-b.id);
    const writes = data.rows.slice(-512).map(r =>
      [period.slice(0,7),r.user_id,toMicros(r.updated_at)].join('/'));
    return { rows, byId, writes, revision:data.revision, cursor:data.cursor };
  }

  async function read({period, scope, minimum, request, fallback, isLive, signal: abort}) {
    const key = JSON.stringify([scope,period]);
    const ticket = {};
    const started = generation;
    const base = snapshots.get(key);
    function check() {
      if (abort?.aborted || active.get(key) !== ticket || !isLive()) {
        throw abort?.reason || new DOMException('Phiên hoặc kỳ đã thay đổi.', 'AbortError');
      }
    }
    if (base && base.generation === started && Date.now() - base.at < 1200 &&
        base.revision >= minimum && isLive() && !abort?.aborted) return base;
    active.set(key,ticket);
    try {
      check();
      if (Date.now() >= unavailableUntil) {
        // Retry a malformed patch once as a snapshot, never advance a partial cursor.
        for (const prior of base ? [base,null] : [null]) {
          const { data, error } = await request({
            p_month:period, p_since:prior?.revision ?? null, p_after:prior?.cursor ?? null
          });
          check();
          if (error) {
            if (!['PGRST202','42883'].includes(error.code)) throw error;
            unavailableUntil = Date.now()+60000;
            break;
          }
          const next = merge(prior,period,data);
          if (!next || next.revision < minimum || (base && next.revision < base.revision)) {
            if (!prior) throw new Error('Chưa nhận được phiên bản báo cáo hợp lệ.');
            continue;
          }
          const saved = { ...next, at:Date.now(), generation:started };
          snapshots.delete(key);
          snapshots.set(key,saved);
          if (snapshots.size > 3) snapshots.delete(snapshots.keys().next().value);
          return saved;
        }
      }
      // Compatibility with a server still reloading its API schema. No cursor on paged reads.
      const rows = await fallback();
      check();
      snapshots.delete(key);
      return {rows,revision:null};
    } finally {
      if (active.get(key) === ticket) active.delete(key);
    }
  }

  return { read, reset, signal, confirm, confirmed, changedSince:snapshot => snapshot.generation != null && snapshot.generation !== generation };
}
