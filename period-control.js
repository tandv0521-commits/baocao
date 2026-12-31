// v473. Supabase owns manual overrides. A browser cache is never proof of closure.
const periodControl = (() => {
  const key = (y, m) => Number(y) + '-' + String(Number(m)).padStart(2, '0');
  const split = period => period.split('-').map(Number);
  const empty = { locked: null, revision: 0, pending: 0, own: 0 };
  let states = new Map(), lastRead = 0, serial = Promise.resolve();
  let modal = null, saving = false, generation = 0, reading = null;
  const timers = new Map(), dirty = new Set(), warned = new Set();
  const get = (y, m) => states.get(key(y, m)) || empty;
  const revision = (y, m) => get(y, m).revision;
  const override = (y, m) => get(y, m).locked;
  const busy = () => _activeMatrixCellSaveCount > 0 || daySubmissions > 0 || !!_matrixCellLiveAutosaveTimer;
  let daySubmissions = 0, lastRetry = 0;
  // A deadline stops new input. Keep any unconfirmed entries visible until reconciled.
  function renderPending() {
    const el = document.getElementById('periodPendingNotice');
    if (!el) return;
    const row = get(currentSelectedYear, currentSelectedMonth);
    el.hidden = !row.pending;
    if (!row.pending) { el.textContent = ''; return; }
    el.textContent = (currentPeriodLocked ? 'Tạm dừng nhập · Chưa thể chốt số liệu. ' : '') +
      'Còn ' + row.pending + ' ô chờ đồng bộ' +
      (row.own ? ' (' + row.own + ' trên máy này)' : '') +
      (currentPeriodLocked ? '. Cần mở lại kỳ để gửi phần còn thiếu.' : '.');
  }

  function reset() {
    generation++;
    for (const t of timers.values()) clearTimeout(t);
    timers.clear();
    dirty.clear();
    warned.clear();
    states = new Map();
    serial = Promise.resolve();
    modal = reading = null;
    lastRead = lastRetry = 0;
    saving = false;
  }

  function sessionCheck() {
    const uid = matrixUid(currentUser?.id), epoch = _authSessionEpoch;
    const token = getPortalSessionToken(), gen = generation;
    return () => !!uid && !!token && gen === generation && epoch === _authSessionEpoch &&
      matrixUid(currentUser?.id) === uid && !_tabSessionDetached &&
      token === getPortalSessionToken() && token === getSharedPortalSessionToken();
  }

  function device() {
    const name = 'dvkh_period_device_v1';
    let value = localStorage.getItem(name);
    if (!value) {
      value = crypto.randomUUID();
      localStorage.setItem(name, value);
    }
    return value;
  }

  function apply(rows) {
    const next = new Map();
    for (const row of rows) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(row.period) ||
          ![true, false, null].includes(row.locked) ||
          ![row.revision, row.pending, row.own].every(n => Number.isSafeInteger(n) && n >= 0)) {
        throw new Error('Phản hồi khóa sổ không hợp lệ.');
      }
      next.set(row.period, row);
    }
    const prev = states;
    states = next;
    lastRead = Date.now();
    const changed = [];
    let reload = false;
    for (const period of new Set([...prev.keys(), ...next.keys()])) {
      const [year, month] = split(period);
      const old = prev.get(period) || empty, row = next.get(period) || empty;
      const selected = period === key(currentSelectedYear, currentSelectedMonth);
      if (row.pending && isPeriodEffectivelyLocked(year, month) && !warned.has(period)) {
        warned.add(period);
        showToast('Kỳ ' + period + ' đã dừng nhập, còn ' + row.pending +
          ' ô chờ đồng bộ. Cần mở lại kỳ và kết nối thiết bị có dữ liệu trước khi chốt.', true);
      }
      if (!row.pending) warned.delete(period);
      if (old.revision === row.revision && old.locked === row.locked) continue;
      changed.push({year, month});
      dvkhStore.removeItem(_matrixCacheKey('snapshot', year, month));
      if (selected) reload = true;
      if (row.locked === false) {
        flushUnsyncedLocalMatrixWrites(year, month).catch(() => {});
      }
    }
    renderPending();
    if (changed.length) {
      invalidateMatrixCachesForPeriods(changed);
      syncSelectedPeriodLockFromEffectiveState();
      if (reload) loadMatrixData(true).catch(err => console.warn('Tải lại kỳ', err));
    }
  }

  // Serialize responses and reject stale sessions, including logout in another tab.
  function rpc(action, params = {}, beforeSend = null) {
    const live = sessionCheck();
    const work = serial.then(async () => {
      if (!live()) throw new Error('Phiên đăng nhập đã thay đổi.');
      if (beforeSend) await beforeSend();
      if (!live()) throw new Error('Phiên đăng nhập đã thay đổi.');
      const {data, error} = await invokeRpcWithTimeout('rpc_dvkh_period_control', {
        p_device: device(), p_action: action, ...params
      }, 9000);
      if (!live()) throw new Error('Phiên đăng nhập đã thay đổi.');
      if (error || !Array.isArray(data?.states) || !['OK','PENDING','STALE'].includes(data.status)) {
        throw new Error('Không xác minh được khóa sổ trên Supabase. Kiểm tra kết nối và bản cập nhật v473.');
      }
      apply(data.states);
      return data.status;
    });
    serial = work.catch(() => {});
    return work;
  }

  // Read IndexedDB again, including writes made by another tab. Never equate
  // inaccessible storage, a corrupt ledger or a failed transaction with zero.
  async function pending(year, month, allAccounts = false) {
    const live = sessionCheck();
    const ownKey = getLocalMatrixWritesStorageKey(year, month);
    const suffix = '_' + Number(year) + '_' + Number(month);
    const matches = k => k === ownKey || (allAccounts && (k === 'ops_matrix_local_writes' + suffix ||
      (k.startsWith('ops_matrix_local_writes_u') && k.endsWith(suffix))));
    const fail = () => { throw new Error('Chưa đọc được đầy đủ hàng chờ trên thiết bị. Hãy kiểm tra bộ nhớ và thử lại.'); };
    if (!await dvkhStore.ready || !live()) fail();
    for (const k of [..._pendingLocalWriteStorageKeys]) {
      if (matches(k) && !_flushPendingLocalWriteStorageForKey(k)) fail();
    }
    const keys = new Set([ownKey, ...dvkhStore.keys(), ..._localMatrixWritesMemCache.keys()]);
    for (const k of keys) if (matches(k) && !await dvkhStore.flush(k)) fail();
    const disk = await dvkhStore.readLedgers(matches);
    if (!disk || !live()) fail();
    const items = new Set();
    function add(k, map) {
      if (!map || typeof map !== 'object' || Array.isArray(map)) fail();
      for (const [id, value] of Object.entries(map)) {
        if (!value || typeof value !== 'object') fail();
        if (!value.synced) items.add(k + '/' + id);
      }
    }
    for (const [k, raw] of disk) add(k, JSON.parse(raw));
    for (const [k, map] of _localMatrixWritesMemCache) if (matches(k)) add(k, map);
    if ([..._pendingLocalWriteStorageKeys].some(matches)) fail();
    return items.size;
  }

  function publish(year, month) {
    const period = key(year, month);
    const body = {p_period: period + '-01'};
    return rpc('pending', body, async () => {
      body.p_qty = await pending(year, month);
    });
  }

  // Coalesce keystrokes. Failed updates stay dirty until the next sync cycle.
  function mark(year, month, delay = 150) {
    if (!currentUser) return;
    const period = key(year, month);
    const live = sessionCheck();
    dirty.add(period);
    if (timers.has(period)) return;
    timers.set(period, setTimeout(() => {
      timers.delete(period);
      if (!live()) return;
      dirty.delete(period);
      publish(year, month).catch(() => { if (live()) dirty.add(period); });
    }, delay));
  }

  function refresh(force = false) {
    if (!currentUser || !getPortalSessionToken()) return Promise.resolve(false);
    if (reading && !force) return reading;
    if (!force && Date.now() - lastRead < 30000 && !dirty.size) return Promise.resolve(true);
    const live = sessionCheck();
    const work = rpc('read').then(async () => {
      if (!live() || !await dvkhStore.ready || !live()) return false;
      const periods = new Set(dirty);
      const prefix = 'ops_matrix_local_writes_u' + currentUser.id + '_';
      for (const k of dvkhStore.keys()) {
        if (!k.startsWith(prefix)) continue;
        const [year,month] = k.slice(prefix.length).split('_').map(Number);
        if (year && month) periods.add(key(year,month));
      }
      for (const [period,row] of states) if (row.own) periods.add(period);
      const today = getVietnamDateParts();
      const canRetry = !busy() && Date.now() - lastRetry >= 60000;
      for (const period of periods) {
        if (!live()) return false;
        const [y,m] = split(period);
        const count = await pending(y,m);
        if (!live()) return false;
        if (dirty.has(period) || count !== get(y,m).own) mark(y,m);
        // Trong ngày cuối cùng, chủ động gửi lại tối đa một lần/phút trước nửa đêm.
        const dueTomorrow = today.day === 4 && today.year * 12 + today.month - (y * 12 + m) === 1;
        if (count && canRetry && (dueTomorrow || get(y,m).locked === false) && !isPeriodEffectivelyLocked(y,m)) {
          lastRetry = Date.now();
          flushUnsyncedLocalMatrixWrites(y,m).catch(() => {});
        }
      }
      return true;
    }).catch(() => false).finally(() => { if (reading === work) reading = null; });
    reading = work;
    return work;
  }

  function rememberModal(year, month, locked) {
    modal = {year, month, locked, revision: revision(year, month), live: sessionCheck()};
  }

  async function confirm() {
    if (saving || !modal || !canManageWorkAssignments(currentUser)) return;
    const request = modal;
    const {year, month, locked, live} = request;
    const period = key(year, month);
    const btn = document.getElementById('btnConfirmLockAction');
    const matches = () => request === modal && live() && canManageWorkAssignments(currentUser) &&
      period === key(currentSelectedYear,currentSelectedMonth);
    function validate() {
      if (!matches() || !hasPeriodReachedClosingDeadline(year,month) ||
          revision(year,month) !== request.revision || isPeriodEffectivelyLocked(year,month) !== locked) {
        throw new Error('Kỳ hoặc trạng thái đã thay đổi. Vui lòng mở lại hộp xác nhận.');
      }
    }
    saving = true;
    if (btn) btn.disabled = true;
    try {
      validate();
      await rpc('read');
      validate();
      if (!locked) {
        if (busy()) throw new Error('Đang lưu báo cáo. Vui lòng đợi rồi khóa lại.');
        await pending(year, month, true);
        validate();
        await flushUnsyncedLocalMatrixWrites(year, month);
        validate();
        await publish(year, month);
        validate();
      }
      const status = await rpc('set', {
        p_period: period + '-01', p_locked: !locked, p_revision: request.revision
      }, async () => {
        validate();
        if (!locked) {
          const count = await pending(year, month, true);
          validate();
          if (count || busy() || _matrixLedgerFlushInFlight.has(getLocalMatrixWritesStorageKey(year,month))) {
            throw new Error(count ? 'Chưa khóa sổ. Còn ' + count + ' ô chờ gửi trên máy này. Hãy đồng bộ bằng đúng tài khoản.'
              : 'Còn lượt đồng bộ đang chạy. Hãy thử lại sau.');
          }
        }
      });
      if (!live()) return;
      if (status === 'PENDING') throw new Error('Chưa khóa sổ. Còn ' + get(year,month).pending +
        ' ô chờ gửi. Hãy yêu cầu nhân viên mở lại ứng dụng trên thiết bị đã nhập và đồng bộ.');
      if (status !== 'OK' || override(year, month) !== !locked || revision(year,month) !== request.revision + 1) {
        throw new Error('Trạng thái đã thay đổi. Vui lòng kiểm tra lại kỳ.');
      }
      try {
        if (_matrixRealtimeChannel?.state === 'joined') {
          Promise.resolve(_matrixRealtimeChannel.send({type:'broadcast', event:'period_changed', payload:{period}})).catch(() => {});
        }
      } catch (_) {}
      showToast('Đã ' + (locked ? 'mở lại' : 'khóa') + ' kỳ ' + period + ' trên Supabase.');
    } catch (error) {
      if (live()) {
        showToast(error.message || 'Không xác nhận được trạng thái khóa sổ.', true);
        refresh(true);
      }
    } finally {
      if (modal === request) closePeriodLockModal();
      if (live()) {
        saving = false;
        if (btn) btn.disabled = false;
      }
    }
  }
  async function submitDay(save) {
    daySubmissions++;
    try { return await save(); } finally { daySubmissions--; }
  }
  return {reset, refresh, get, override, revision, pending, mark, rememberModal, renderPending,
    cancel: () => { modal = null; }, confirm, submitDay};
})();
