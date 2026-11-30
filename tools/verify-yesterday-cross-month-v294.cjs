'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('assert');
const { spawn } = require('child_process');

const ROOT = 'e:\\baocao';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TMP_PROFILE = path.join(os.tmpdir(), 'baocao_ycm_v294_' + Date.now());
const SCRATCH_DIR = 'C:\\Users\\tandv\\.gemini\\antigravity\\brain\\53483ca8-17b5-479d-a0c1-9d52c0e41ced\\scratch';

function runStaticChecks() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert(sw.includes("baocao-dvkh-pwa-v294") && sw.includes("baocao-dvkh-noel-v294"), 'sw.js must be bumped to v294');
  assert(html.includes('YESTERDAY_CROSS_MONTH_V294'), 'Missing YESTERDAY_CROSS_MONTH_V294 in index.html');
  let inlineCount = 0;
  for (const m of html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    if (/src=/.test(m[0])) continue;
    new vm.Script(m[1], { filename: 'inline-' + inlineCount });
    inlineCount++;
  }
  console.log('STATIC_V294_OK:', { inlineCount });
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon'
};

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? '/index.html' : decodeURIComponent(cleanUrl);
      const fp = path.normalize(path.join(ROOT, rel));
      if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404); res.end('Not Found'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

const wait = ms => new Promise(r => setTimeout(r, ms));
async function getWsUrl(debugPort) {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
      const pg = r.find(x => x.type === 'page' && x.webSocketDebuggerUrl);
      if (pg) return pg.webSocketDebuggerUrl;
    } catch (e) { }
    await wait(150);
  }
  throw new Error('CDP timeout');
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.events = [];
    ws.addEventListener('message', ev => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { resolve, reject } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? reject(new Error(m.error.message)) : resolve(m.result);
      } else if (m.method) {
        this.events.forEach(fn => fn(m.method, m.params));
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  onEvent(fn) { this.events.push(fn); }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result ? r.result.value : undefined;
  }
}

(async () => {
  runStaticChecks();
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const { server, port } = await startServer();
  const debugPort = 9359;
  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${TMP_PROFILE}`,
    '--window-size=1440,860', 'about:blank'
  ], { stdio: 'ignore' });

  const pageErrors = [];
  const consoleErrors = [];

  try {
    const ws = new WebSocket(await getWsUrl(debugPort));
    await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j); });
    const cdp = new CDP(ws);
    cdp.onEvent((m, p) => {
      if (m === 'Runtime.exceptionThrown') pageErrors.push(p.exceptionDetails.text || 'exception');
      if (m === 'Console.messageAdded' && p.message.level === 'error' && !String(p.message.text).includes('ERR_BLOCKED_BY_CLIENT')) {
        consoleErrors.push(p.message.text);
      }
    });

    await cdp.send('Page.enable');
    await cdp.send('Network.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Console.enable');
    await cdp.send('Network.setBlockedURLs', { urls: ['*://*.supabase.co/*'] });
    await cdp.send('Emulation.setTimezoneOverride', { timezoneId: 'UTC' });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 860, deviceScaleFactor: 1, mobile: false });

    const passHash = crypto.createHash('sha256').update('demo1234').digest('hex');

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        try {
          window.__periodClosingNoticeNowOverride = '2026-12-01T08:30:00+07:00';
          if (!sessionStorage.getItem('__ycm_v294')) {
            sessionStorage.setItem('__ycm_v294', '1');
            localStorage.setItem('ops_system_login_theme_v1', JSON.stringify({ themeId: 'sac-nuoc-ban-mai', revision: 99 }));
            localStorage.setItem('ops_portal_is_logged_out', 'true');
            const dept = { id: 101, name: 'Phòng Chăm Sóc Khách Hàng' };
            const dirDept = { id: 100, name: 'Ban Giám Đốc' };
            const users = [
              { id: 501, username: 'tandv', full_name: 'Trần Anh Dũng', role: 'Nhân viên', status: 'Hoạt động', department_id: 101, password_hash: '${passHash}' },
              { id: 502, username: 'gd1', full_name: 'Nguyễn Văn Giám Đốc', role: 'Giám đốc', status: 'Hoạt động', department_id: 100, password_hash: '${passHash}' }
            ];
            localStorage.setItem('ops_portal_init_cache_v6', JSON.stringify({
              depts: [dirDept, dept], users,
              existingMonths: ['2026-12', '2026-11'],
              cachedAt: Date.now()
            }));
            const makeMatrix = (y, m) => {
              const dayCols = [];
              const daysInMonth = new Date(y, m, 0).getDate();
              for (let d = 1; d <= daysInMonth; d++) {
                dayCols.push({ dayNum: d, colIndex: d, label: String(d).padStart(2, '0') + '/' + String(m).padStart(2, '0'), isToday: d === 1 });
              }
              return {
                queryMonth: m, queryYear: y, dayCols,
                staffGroups: [{
                  department: dept.name, departmentId: dept.id, isShared: false, isPersonalInShared: false,
                  personalRole: '', staffName: 'Trần Anh Dũng', userId: 501, userRole: 'Nhân viên',
                  userStatus: 'Hoạt động', isLocked: false, isManagerStaff: false, isManagerDept: false,
                  tasks: [
                    { taskId: 901, rowIndex: 901, taskName: 'Theo dõi hồ sơ khách hàng', guide: '', mode: 'numeric', isTextMode: false, isSymbolTask: false, dailyValues: { 1: 4, 28: 5, 29: 6, 30: 9, 31: 7 }, monthTotal: 31 },
                    { taskId: 902, rowIndex: 902, taskName: 'Đối soát công nợ cuối kỳ', guide: '', mode: 'numeric', isTextMode: false, isSymbolTask: false, dailyValues: { 1: 2, 30: 5 }, monthTotal: 7 }
                  ]
                }]
              };
            };
            for (const [yy, mm] of [[2026, 12], [2026, 11], [2026, 10], [2026, 3], [2026, 2], [2028, 3], [2028, 2], [2027, 1]]) {
              localStorage.setItem(\`ops_matrix_active_cache_\${yy}_\${mm}\`, JSON.stringify(makeMatrix(yy, mm)));
            }
          }
        } catch (e) {}
      })()`
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    for (let i = 0; i < 40; i++) {
      const ok = await cdp.eval(`Boolean(typeof handleLogin === 'function' && typeof resolveYesterdayNavAction === 'function')`);
      if (ok) break;
      await wait(150);
    }

    // Login as Staff tandv
    await cdp.eval(`(() => {
      document.getElementById('loginUsernameInput').value = 'tandv';
      document.getElementById('loginPasswordInput').value = 'demo1234';
      handleLogin();
    })()`);
    for (let i = 0; i < 40; i++) {
      const entered = await cdp.eval(`document.getElementById('loginScreen').classList.contains('hidden') && !document.getElementById('mainDashboard').classList.contains('hidden')`);
      if (entered) break;
      await wait(100);
    }
    await wait(300);

    // Ensure starting on 12/2026 day 01 (simulated VN time 01/12/2026 even though browser TZ is UTC)
    await cdp.eval(`(() => {
      window.__periodClosingNoticeNowOverride = '2026-12-01T08:30:00+07:00';
      const sel = document.getElementById('reportPeriodSelect');
      ensurePeriodSelectOption(12, 2026);
      sel.value = '12_2026';
      onPeriodChange();
    })()`);
    await wait(250);

    // 1. Check 5 calendar boundaries & UTC timezone boundary (before/after 17:00 UTC)
    const calendarCases = await cdp.eval(`(() => {
      const probe = (iso, selM, selY) => {
        window.__periodClosingNoticeNowOverride = iso;
        currentSelectedMonth = selM;
        currentSelectedYear = selY;
        const a = resolveYesterdayNavAction();
        return {
          iso,
          target: a.target,
          desktopText: a.desktopText,
          desktopTag: a.desktopTag,
          ariaLabel: a.ariaLabel,
          isCrossMonth: a.isCrossMonth
        };
      };
      return {
        dec01: probe('2026-12-01T08:30:00+07:00', 12, 2026),
        nov01: probe('2026-11-01T08:30:00+07:00', 11, 2026),
        mar01_2026: probe('2026-03-01T08:30:00+07:00', 3, 2026),
        mar01_2028: probe('2028-03-01T08:30:00+07:00', 3, 2028),
        jan01_2027: probe('2027-01-01T00:05:00+07:00', 1, 2027),
        utcBeforeMidnight: probe('2026-11-30T16:59:00Z', 11, 2026),
        utcAfterMidnight: probe('2026-11-30T17:01:00Z', 12, 2026)
      };
    })()`);
    console.log('CALENDAR_AND_TZ_CASES:', JSON.stringify(calendarCases));
    assert.deepStrictEqual(calendarCases.dec01.target, { year: 2026, month: 11, day: 30 });
    assert.strictEqual(calendarCases.dec01.desktopTag, '30/11');
    assert.deepStrictEqual(calendarCases.nov01.target, { year: 2026, month: 10, day: 31 });
    assert.deepStrictEqual(calendarCases.mar01_2026.target, { year: 2026, month: 2, day: 28 });
    assert.deepStrictEqual(calendarCases.mar01_2028.target, { year: 2028, month: 2, day: 29 });
    assert.deepStrictEqual(calendarCases.jan01_2027.target, { year: 2026, month: 12, day: 31 });
    assert.deepStrictEqual(calendarCases.utcBeforeMidnight.target, { year: 2026, month: 11, day: 29 });
    assert.deepStrictEqual(calendarCases.utcAfterMidnight.target, { year: 2026, month: 11, day: 30 });

    // 2. Live click on "Hôm qua (30/11)" with MISSING 11_2026 option + verify single onPeriodChange + real scroll position + banner CTA hidden
    await cdp.eval(`(() => {
      window.__periodClosingNoticeNowOverride = '2026-12-01T08:30:00+07:00';
      const sel = document.getElementById('reportPeriodSelect');
      Array.from(sel.options).forEach(o => { if (o.value === '11_2026') o.remove(); });
      sel.value = '12_2026';
      onPeriodChange();
    })()`);
    await wait(200);

    await cdp.eval(`(() => {
      window.__v294PeriodChangeCount = 0;
      const orig = window.onPeriodChange;
      window.onPeriodChange = function() {
        window.__v294PeriodChangeCount++;
        return orig.apply(this, arguments);
      };
      document.getElementById('btnScrollYesterday').click();
      window.onPeriodChange = orig;
    })()`);
    await wait(450);

    const afterJump30 = await cdp.eval(`(() => {
      const c = document.getElementById('tableScrollContainer');
      const th30 = c.querySelector('th[data-matrix-day="30"]') || c.querySelector('th[data-col-index="30"]');
      const taskTh = c.querySelector('thead .col-fixed-task');
      const totalTh = c.querySelector('thead .col-fixed-total');
      const cr = c.getBoundingClientRect();
      const tr = th30.getBoundingClientRect();
      const leftEdge = Math.max(cr.left, taskTh.getBoundingClientRect().right);
      const rightEdge = Math.min(cr.right, totalTh.getBoundingClientRect().left);
      const bannerCtaHidden = document.getElementById('periodClosingNoticeCtaBtn').classList.contains('hidden');
      const btnY = document.getElementById('btnScrollYesterday');
      return {
        callCount: window.__v294PeriodChangeCount,
        selVal: document.getElementById('reportPeriodSelect').value,
        curM: currentSelectedMonth,
        curY: currentSelectedYear,
        matrixPeriod: c.dataset.matrixPeriod,
        activeDay: currentNavActiveDay,
        lastBtnMode: _lastDateNavBtnMode,
        btnYActive: btnY.classList.contains('bg-emerald-600'),
        yLabel: document.getElementById('labelScrollYesterday').textContent.trim(),
        tLabel: document.getElementById('labelScrollToday').textContent.trim(),
        bannerCtaHidden,
        col30InView: tr.left >= leftEdge - 2 && tr.right <= rightEdge + 2,
        scrollLeft: Math.round(c.scrollLeft)
      };
    })()`);
    console.log('AFTER_JUMP_01_TO_30:', JSON.stringify(afterJump30));
    assert.strictEqual(afterJump30.callCount, 1);
    assert.strictEqual(afterJump30.selVal, '11_2026');
    assert.strictEqual(afterJump30.curM, 11);
    assert.strictEqual(afterJump30.matrixPeriod, '2026_11');
    assert.strictEqual(afterJump30.activeDay, 30);
    assert.strictEqual(afterJump30.lastBtnMode, 'yesterday');
    assert.strictEqual(afterJump30.btnYActive, true);
    assert.strictEqual(afterJump30.bannerCtaHidden, true);
    assert.strictEqual(afterJump30.col30InView, true, 'Column 30 must be visible inside sticky viewport');

    // Capture screenshot of 01/12 jumped to 30/11!
    const jumpShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCRATCH_DIR, 'pcn-v294-yesterday-30-11.png'), Buffer.from(jumpShot.data, 'base64'));

    // 3. Round-trip back via "Về hôm nay" even with missing 12_2026 option
    await cdp.eval(`(() => {
      const sel = document.getElementById('reportPeriodSelect');
      Array.from(sel.options).forEach(o => { if (o.value === '12_2026') o.remove(); });
      document.getElementById('btnScrollToday').click();
    })()`);
    await wait(450);

    const afterReturn01 = await cdp.eval(`(() => {
      const c = document.getElementById('tableScrollContainer');
      return {
        selVal: document.getElementById('reportPeriodSelect').value,
        curM: currentSelectedMonth,
        curY: currentSelectedYear,
        matrixPeriod: c.dataset.matrixPeriod,
        activeDay: currentNavActiveDay,
        lastBtnMode: _lastDateNavBtnMode,
        btnTActive: document.getElementById('btnScrollToday').classList.contains('bg-emerald-600'),
        bannerCtaHidden: document.getElementById('periodClosingNoticeCtaBtn').classList.contains('hidden')
      };
    })()`);
    console.log('AFTER_RETURN_TODAY_01_12:', JSON.stringify(afterReturn01));
    assert.strictEqual(afterReturn01.selVal, '12_2026');
    assert.strictEqual(afterReturn01.curM, 12);
    assert.strictEqual(afterReturn01.activeDay, 1);
    assert.strictEqual(afterReturn01.lastBtnMode, 'today');
    assert.strictEqual(afterReturn01.btnTActive, true);
    assert.strictEqual(afterReturn01.bannerCtaHidden, false);

    // 4. Day 02 two-step back: Day 02 -> click Hôm qua -> Day 01 (button shows Lùi 1 ngày (30/11)) -> click again -> 30/11 (Cuối tháng) -> click Ngày 01 -> reset anchor
    await cdp.eval(`(() => {
      window.__periodClosingNoticeNowOverride = '2026-12-02T09:00:00+07:00';
      currentNavActiveDay = 2;
      updateDateNavButtons(false);
      document.getElementById('btnScrollYesterday').click();
    })()`);
    await wait(450);

    const step1Day02 = await cdp.eval(`({
      curM: currentSelectedMonth,
      activeDay: currentNavActiveDay,
      yText: document.getElementById('labelScrollYesterday').textContent.trim()
    })`);
    console.log('DAY02_STEP1:', JSON.stringify(step1Day02));
    assert.strictEqual(step1Day02.curM, 12);
    assert.strictEqual(step1Day02.activeDay, 1);
    assert(step1Day02.yText.includes('Lùi 1 ngày') && step1Day02.yText.includes('30/11'));

    await cdp.eval(`document.getElementById('btnScrollYesterday').click();`);
    await wait(450);
    const step2Day02 = await cdp.eval(`({
      curM: currentSelectedMonth,
      activeDay: currentNavActiveDay,
      yText: document.getElementById('labelScrollYesterday').textContent.trim(),
      lastBtnMode: _lastDateNavBtnMode
    })`);
    console.log('DAY02_STEP2_CROSS_MONTH:', JSON.stringify(step2Day02));
    assert.strictEqual(step2Day02.curM, 11);
    assert.strictEqual(step2Day02.activeDay, 30);
    assert(step2Day02.yText.includes('Cuối tháng') && step2Day02.yText.includes('30/11'));
    assert.strictEqual(step2Day02.lastBtnMode, 'yesterday');

    await cdp.eval(`scrollToStartOfMonth();`);
    await wait(250);
    const afterStartOfMonth = await cdp.eval(`({
      anchor: _matrixCrossMonthAnchor,
      activeDay: currentNavActiveDay
    })`);
    assert.strictEqual(afterStartOfMonth.anchor, null);
    assert.strictEqual(afterStartOfMonth.activeDay, 1);

    // 5. Early locked previous period STILL allows cross-month view (read-only)
    await cdp.eval(`(() => {
      window.__periodClosingNoticeNowOverride = '2026-12-01T08:30:00+07:00';
      localStorage.setItem('ops_period_lock_2026_11', 'true');
      document.getElementById('reportPeriodSelect').value = '12_2026';
      onPeriodChange();
    })()`);
    await wait(250);
    await cdp.eval(`document.getElementById('btnScrollYesterday').click();`);
    await wait(400);
    const lockedJumpCheck = await cdp.eval(`({
      curM: currentSelectedMonth,
      locked: currentPeriodLocked,
      activeDay: currentNavActiveDay
    })`);
    console.log('LOCKED_PREV_PERIOD_JUMP:', JSON.stringify(lockedJumpCheck));
    assert.strictEqual(lockedJumpCheck.curM, 11);
    assert.strictEqual(lockedJumpCheck.locked, true);
    assert.strictEqual(lockedJumpCheck.activeDay, 30);
    await cdp.eval(`localStorage.removeItem('ops_period_lock_2026_11');`);

    // 6. Stale async fetch guard (A -> B -> A)
    await cdp.eval(`(() => {
      document.getElementById('reportPeriodSelect').value = '12_2026';
      onPeriodChange();
    })()`);
    await wait(200);
    await cdp.eval(`(() => {
      localStorage.removeItem('ops_matrix_active_cache_2026_11');
      localStorage.removeItem('ops_matrix_active_cache_2026_12');
      if (typeof periodMatrixMemoryCache !== 'undefined' && periodMatrixMemoryCache) periodMatrixMemoryCache.clear();
      const origFetch = window.fetchMatrixFromSupabase;
      const makeQuick = (y, m) => {
        const dayCols = [];
        const dim = new Date(y, m, 0).getDate();
        for (let d = 1; d <= dim; d++) dayCols.push({ dayNum: d, colIndex: d, label: String(d).padStart(2,'0')+'/'+String(m).padStart(2,'0'), isToday: d===1 });
        return { success: true, queryMonth: m, queryYear: y, dayCols, staffGroups: [{
          department: 'Phòng Chăm Sóc Khách Hàng', departmentId: 101, isShared: false, staffName: 'Trần Anh Dũng', userId: 501,
          tasks: [{ taskId: 901, rowIndex: 901, taskName: 'Test Race Kỳ ' + m, mode: 'numeric', dailyValues: { 1: 1, 30: 2 }, monthTotal: 3 }]
        }] };
      };
      window.__origFetchForRace = origFetch;
      window.fetchMatrixFromSupabase = (m, y) => new Promise(resolve => {
        setTimeout(() => resolve(makeQuick(y, m)), Number(m) === 11 ? 260 : 40);
      });
      document.getElementById('btnScrollYesterday').click();
      setTimeout(() => { document.getElementById('btnScrollToday').click(); }, 50);
    })()`);
    await wait(550);
    const raceCheck = await cdp.eval(`(() => {
      if (window.__origFetchForRace) window.fetchMatrixFromSupabase = window.__origFetchForRace;
      return {
        curM: currentSelectedMonth,
        matrixPeriod: document.getElementById('tableScrollContainer').dataset.matrixPeriod,
        activeDay: currentNavActiveDay
      };
    })()`);
    console.log('ASYNC_RACE_ABA_CHECK:', JSON.stringify(raceCheck));
    assert.strictEqual(raceCheck.curM, 12);
    assert.strictEqual(raceCheck.matrixPeriod, '2026_12');
    assert.strictEqual(raceCheck.activeDay, 1);

    // 7. Director login (`isDirectorDashboardInitial === true`) jumping to Yesterday 30/11
    await cdp.eval(`(() => {
      handleLogout();
    })()`);
    await wait(250);
    await cdp.eval(`(() => {
      localStorage.setItem('ops_matrix_active_cache_2026_11', localStorage.getItem('ops_matrix_active_cache_2026_10').replace(/2026_10|\\/10/g, m => m));
      document.getElementById('loginUsernameInput').value = 'gd1';
      document.getElementById('loginPasswordInput').value = 'demo1234';
      handleLogin();
    })()`);
    for (let i = 0; i < 40; i++) {
      const entered = await cdp.eval(`document.getElementById('loginScreen').classList.contains('hidden') && !document.getElementById('mainDashboard').classList.contains('hidden')`);
      if (entered) break;
      await wait(100);
    }
    await wait(300);

    // Restore clean 11_2026 & 12_2026 cache and force 12_2026 period for director initial check
    const dirJump = await cdp.eval(`(() => {
      const makeM = (y, m) => {
        const dayCols = [];
        const dim = new Date(y, m, 0).getDate();
        for (let d = 1; d <= dim; d++) dayCols.push({ dayNum: d, colIndex: d, label: String(d).padStart(2,'0')+'/'+String(m).padStart(2,'0'), isToday: d===1 });
        return { success: true, queryMonth: m, queryYear: y, dayCols, staffGroups: [{
          department: 'Phòng Chăm Sóc Khách Hàng', departmentId: 101, isShared: false, staffName: 'Trần Anh Dũng', userId: 501,
          tasks: [{ taskId: 901, rowIndex: 901, taskName: 'Theo dõi hồ sơ khách hàng', mode: 'numeric', dailyValues: { 1: 4, 30: 9 }, monthTotal: 13 }]
        }] };
      };
      localStorage.setItem('ops_matrix_active_cache_2026_11', JSON.stringify(makeM(2026, 11)));
      localStorage.setItem('ops_matrix_active_cache_2026_12', JSON.stringify(makeM(2026, 12)));
      const wasInitial = isDirectorDashboardInitial;
      currentSelectedMonth = 12; currentSelectedYear = 2026;
      document.getElementById('reportPeriodSelect').value = '12_2026';
      window.__periodClosingNoticeNowOverride = '2026-12-01T08:30:00+07:00';
      document.getElementById('btnScrollYesterday').click();
      return { wasInitial };
    })()`);
    await wait(450);
    const dirResult = await cdp.eval(`(() => {
      const c = document.getElementById('tableScrollContainer');
      const th30 = c.querySelector('th[data-matrix-day="30"]');
      return {
        wasInitial: ${dirJump.wasInitial},
        nowInitial: isDirectorDashboardInitial,
        curM: currentSelectedMonth,
        matrixPeriod: c.dataset.matrixPeriod,
        activeDay: currentNavActiveDay,
        hasTh30: Boolean(th30),
        tableHidden: c.classList.contains('hidden')
      };
    })()`);
    console.log('DIRECTOR_JUMP_CHECK:', JSON.stringify(dirResult));
    assert.strictEqual(dirResult.wasInitial, true);
    assert.strictEqual(dirResult.nowInitial, false);
    assert.strictEqual(dirResult.curM, 11);
    assert.strictEqual(dirResult.matrixPeriod, '2026_11');
    assert.strictEqual(dirResult.activeDay, 30);
    assert.strictEqual(dirResult.hasTh30, true);
    assert.strictEqual(dirResult.tableHidden, false);

    assert.strictEqual(pageErrors.length, 0, 'Page errors: ' + pageErrors.join('; '));
    assert.strictEqual(consoleErrors.length, 0, 'Console errors: ' + consoleErrors.join('; '));
    console.log('verify-yesterday-cross-month-v294.cjs: ALL TESTS PASSED ✓');
  } finally {
    try { chrome.kill(); } catch (e) { }
    server.close();
    try { fs.rmSync(TMP_PROFILE, { recursive: true, force: true }); } catch (e) { }
  }
})();
