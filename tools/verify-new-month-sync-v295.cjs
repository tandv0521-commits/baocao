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
const TMP_PROFILE = path.join(os.tmpdir(), 'baocao_sync_v295_' + Date.now());
const SCRATCH_DIR = 'C:\\Users\\tandv\\.gemini\\antigravity\\brain\\53483ca8-17b5-479d-a0c1-9d52c0e41ced\\scratch';

function runStaticChecks() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const noelJs = fs.readFileSync(path.join(ROOT, 'assets/noel-window/v284/noel-window.js'), 'utf8');

  assert(sw.includes("baocao-dvkh-pwa-v295") && sw.includes("baocao-dvkh-noel-v295"), 'sw.js must be bumped to v295');
  assert(html.includes('NEW_MONTH_SYNC_V295'), 'Missing NEW_MONTH_SYNC_V295 in index.html');
  assert(html.includes('noel-window.css?r=295') && html.includes('noel-window.js?r=295'), 'index.html must reference ?r=295 Noel assets');
  assert(!html.includes('noel-window.css?r=292') && !html.includes('noel-window.js?r=292'), 'Old ?r=292 Noel references remain in index.html');

  let inlineCount = 0;
  for (const m of html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    if (/src=/.test(m[0])) continue;
    new vm.Script(m[1], { filename: 'inline-' + inlineCount });
    inlineCount++;
  }
  new vm.Script(noelJs, { filename: 'noel-window.js' });
  new vm.Script(sw, { filename: 'sw.js' });
  console.log('STATIC_V295_OK:', { inlineCount });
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
  const debugPort = 9360;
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
    // Force UTC browser timezone so all Vietnam-time tests prove independence from client clock TZ
    await cdp.send('Emulation.setTimezoneOverride', { timezoneId: 'UTC' });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 860, deviceScaleFactor: 1, mobile: false });

    const passHash = crypto.createHash('sha256').update('demo1234').digest('hex');

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        try {
          // 2026-11-30T17:01:00Z === 2026-12-01T00:01:00+07:00 (Day 01 in VN, Day 30 Nov in UTC!)
          window.__periodClosingNoticeNowOverride = '2026-11-30T17:01:00Z';
          if (!sessionStorage.getItem('__sync_v295')) {
            sessionStorage.setItem('__sync_v295', '1');
            localStorage.setItem('ops_system_login_theme_v1', JSON.stringify({ themeId: 'noel-advent', revision: 99 }));
            localStorage.setItem('ops_portal_is_logged_out', 'true');
            const dept = { id: 101, name: 'Phòng Chăm Sóc Khách Hàng' };
            const user = { id: 501, username: 'tandv', full_name: 'Trần Anh Dũng', role: 'Nhân viên', status: 'Hoạt động', department_id: 101, password_hash: '${passHash}' };
            localStorage.setItem('ops_portal_init_cache_v6', JSON.stringify({
              depts: [dept], users: [user],
              existingMonths: ['2026-11'],
              cachedAt: Date.now()
            }));
          }
        } catch (e) {}
      })()`
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    for (let i = 0; i < 40; i++) {
      const ok = await cdp.eval(`Boolean(typeof handleLogin === 'function' && window.NoelWindowTheme && document.getElementById('loginScreen').getAttribute('data-noel-ready') === '1')`);
      if (ok) break;
      await wait(150);
    }

    // Check 1: All 3 themes + thematic modal on 2026-11-30T17:01:00Z (01/12 00:01 VN, browser TZ = UTC) -> MUST all show Kỳ 12/2026
    const loginSyncCheck = await cdp.eval(`(() => {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const pillEl = document.getElementById('loginPeriodPill');
      const noelDomPeriod = pillEl ? pillEl.textContent.trim() : '';
      const noelHelperPeriod = window.NoelWindowTheme._utils.getSmartReportPeriodVN(getAppCurrentNow()).label;
      const noelModalInfo = getNoel2026PhaseInfo(getAppCurrentNow()).period;
      document.getElementById('novemberThematicModal')?.setAttribute('data-theme', 'noel-advent');
      syncTet2027LoginThemeUI(getAppCurrentNow());
      const thematicPeriodEl = document.querySelector('#novemberThematicModal [data-tet-period]');
      const thematicNoelPeriod = thematicPeriodEl ? thematicPeriodEl.textContent.trim() : '';
      applyLoginThemeUI('sac-nuoc-ban-mai', { persist: false });
      const snbmDomPeriod = document.getElementById('snbmPeriodText')?.textContent.trim();
      applyLoginThemeUI('tet-2027-c', { persist: false });
      const tetDomPeriod = pillEl ? pillEl.textContent.trim() : '';
      applyLoginThemeUI('noel-advent', { persist: false });
      return {
        browserTz: tz,
        sysDateKey: getSystemDateKey(),
        noelDomPeriod,
        noelHelperPeriod,
        noelModalInfo,
        thematicNoelPeriod,
        snbmDomPeriod,
        tetDomPeriod,
        periodsAtDec01: buildAvailablePeriods(['2026-11']).map(p => ({ label: p.label, isLocked: p.isLocked }))
      };
    })()`);
    console.log('LOGIN_SYNC_DEC01_UTC:', JSON.stringify(loginSyncCheck));
    assert.strictEqual(loginSyncCheck.browserTz, 'UTC');
    assert.strictEqual(loginSyncCheck.sysDateKey, '2026-12-01');
    assert.strictEqual(loginSyncCheck.noelDomPeriod, 'Kỳ 12/2026');
    assert.strictEqual(loginSyncCheck.noelHelperPeriod, 'Kỳ 12/2026');
    assert.strictEqual(loginSyncCheck.noelModalInfo, 'Kỳ 12/2026');
    assert.strictEqual(loginSyncCheck.thematicNoelPeriod, 'Kỳ 12/2026');
    assert.strictEqual(loginSyncCheck.snbmDomPeriod, 'Kỳ 12/2026');
    assert.strictEqual(loginSyncCheck.tetDomPeriod, 'Kỳ 12/2026');
    assert.strictEqual(loginSyncCheck.periodsAtDec01[0].label, 'Tháng 12 / 2026 (Hiện tại)');
    assert.strictEqual(loginSyncCheck.periodsAtDec01[0].isLocked, false);
    assert.strictEqual(loginSyncCheck.periodsAtDec01[1].label, 'Tháng 11 / 2026 (Mở đến hết ngày 04)');
    assert.strictEqual(loginSyncCheck.periodsAtDec01[1].isLocked, false);

    // Screenshot of Noel Login showing Kỳ 12/2026
    const noelShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCRATCH_DIR, 'pcn-v295-noel-login-ky12.png'), Buffer.from(noelShot.data, 'base64'));

    // Seed empty Dec 2026 matrix + Nov 2026 matrix and Login
    await cdp.eval(`(() => {
      const makeM = (y, m, day1Val, todayDay) => {
        const dayCols = [];
        const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
        for (let d = 1; d <= dim; d++) dayCols.push({ dayNum: d, colIndex: d, label: String(d).padStart(2,'0')+'/'+String(m).padStart(2,'0'), isToday: d === todayDay });
        const dv = (m === 12) ? {} : { 28: 5, 30: 8 };
        if (day1Val !== undefined) dv[1] = day1Val;
        return {
          success: true, queryMonth: m, queryYear: y, dayCols,
          staffGroups: [{
            department: 'Phòng Chăm Sóc Khách Hàng', departmentId: 101, isShared: false, staffName: 'Trần Anh Dũng', userId: 501, userRole: 'Nhân viên', userStatus: 'Hoạt động',
            tasks: [{ taskId: 901, rowIndex: 901, taskName: 'Theo dõi hồ sơ khách hàng', guide: '', mode: 'numeric', isTextMode: false, isSymbolTask: false, dailyValues: dv, monthTotal: day1Val ? 15 : 13 }]
          }]
        };
      };
      localStorage.setItem('ops_matrix_active_cache_2026_12', JSON.stringify(makeM(2026, 12, '', 1)));
      localStorage.setItem('ops_matrix_active_cache_2026_11', JSON.stringify(makeM(2026, 11, 4, 0)));
      localStorage.setItem('ops_matrix_snapshot_2026_11', JSON.stringify(makeM(2026, 11, 9, 0)));

      document.getElementById('loginUsernameInput').value = 'tandv';
      document.getElementById('loginPasswordInput').value = 'demo1234';
      handleLogin();
    })()`);
    for (let i = 0; i < 40; i++) {
      const entered = await cdp.eval(`document.getElementById('loginScreen').classList.contains('hidden') && !document.getElementById('mainDashboard').classList.contains('hidden')`);
      if (entered) break;
      await wait(100);
    }
    await wait(350);

    // Check 2: Day 01 Rhythm chart & Follow-up card (Empty Day 01, Valid '0' Day 01, Positive Day 01)
    const day01RhythmCheck = await cdp.eval(`(() => {
      const getText = id => (document.getElementById(id)?.textContent || '').replace(/\\s+/g, ' ').trim();
      const chartTextEmptyAll = getText('rhythmBarChartSvgContainer');
      const daysEmptyAll = getText('rhythmSelectedTaskDays');
      const missEmptyAll = getText('rhythmSelectedTaskMissing');

      // Switch to single task on Empty Day 01
      const tSel = document.getElementById('rhythmTaskSelect');
      const taskOptVal = tSel && tSel.options[1] ? tSel.options[1].value : 'ALL';
      onRhythmTaskSelect(taskOptVal);
      const daysEmptySingle = getText('rhythmSelectedTaskDays');
      const missEmptySingle = getText('rhythmSelectedTaskMissing');

      // Test Day 01 with explicit '0' -> still calm Day 01 badge, zero red !
      currentMatrixData.staffGroups[0].tasks[0].dailyValues[1] = '0';
      currentRhythmSelectedTaskKey = 'ALL';
      renderAnalyticsSection(currentMatrixData);
      const missZeroAll = getText('rhythmSelectedTaskMissing');
      const chartHasBangZero = (document.getElementById('rhythmBarChartSvgContainer')?.textContent || '').includes('!');

      // Test Day 01 with positive value 5 -> both Overview (1/1) & Single task (1 ngày)
      currentMatrixData.staffGroups[0].tasks[0].dailyValues[1] = 5;
      currentRhythmSelectedTaskKey = 'ALL';
      renderAnalyticsSection(currentMatrixData);
      const daysFilledAll = getText('rhythmSelectedTaskDays');
      const missFilledAll = getText('rhythmSelectedTaskMissing');
      onRhythmTaskSelect(document.getElementById('rhythmTaskSelect').options[1].value);
      const daysFilledSingle = getText('rhythmSelectedTaskDays');
      const missFilledSingle = getText('rhythmSelectedTaskMissing');

      // Restore empty Day 01 for clean screenshot
      currentMatrixData.staffGroups[0].tasks[0].dailyValues[1] = '';
      currentRhythmSelectedTaskKey = 'ALL';
      renderAnalyticsSection(currentMatrixData);

      const analyticsText = getText('analyticsSection');
      const prog = getDailyReportingProgressData(currentMatrixData);

      // Modal bounds check on Day 01 (2026-11-30T17:01:00Z)
      currentModalPeriodMonth = 12; currentModalPeriodYear = 2026;
      updateModalDateBounds(true);
      const inp = document.getElementById('modalEntryDate');

      return {
        curPeriod: currentSelectedMonth + '_' + currentSelectedYear,
        closingBannerVisible: !document.getElementById('periodClosingNoticeBanner').classList.contains('hidden'),
        progTargetDay: prog.targetDayNum,
        progEvalDays: prog.totalDaysToEval,
        progPendingLen: prog.pendingList.length,
        chartHasHnayEmpty: chartTextEmptyAll.includes('H.Nay'),
        daysEmptyAll,
        missEmptyAll,
        daysEmptySingle,
        missEmptySingle,
        missZeroAll,
        chartHasBangZero,
        daysFilledAll,
        missFilledAll,
        daysFilledSingle,
        missFilledSingle,
        hasBogusStrings: /Đủ đến 00\\/12|Đủ 0\\/0 ngày|NaN|Infinity/.test(analyticsText),
        modalBoundsDec01: { min: inp.min, max: inp.max, val: inp.value },
        prevLockedAtDec01: checkPeriodLockedState(11, 2026)
      };
    })()`);
    console.log('DAY01_RHYTHM_AND_MODAL_UTC:', JSON.stringify(day01RhythmCheck));
    assert.strictEqual(day01RhythmCheck.curPeriod, '12_2026');
    assert.strictEqual(day01RhythmCheck.closingBannerVisible, true);
    assert.strictEqual(day01RhythmCheck.progTargetDay, 0);
    assert.strictEqual(day01RhythmCheck.progEvalDays, 0);
    assert.strictEqual(day01RhythmCheck.progPendingLen, 0);
    assert.strictEqual(day01RhythmCheck.chartHasHnayEmpty, true);
    assert.strictEqual(day01RhythmCheck.daysEmptyAll, 'Hôm nay: 0/1 ngày');
    assert.strictEqual(day01RhythmCheck.missEmptyAll, 'Chưa chốt hạn ngày 01');
    assert.strictEqual(day01RhythmCheck.daysEmptySingle, 'Phát sinh hôm nay: 0 ngày');
    assert.strictEqual(day01RhythmCheck.missEmptySingle, 'Chưa chốt hạn ngày 01');
    assert.strictEqual(day01RhythmCheck.missZeroAll, 'Chưa chốt hạn ngày 01');
    assert.strictEqual(day01RhythmCheck.chartHasBangZero, false);
    assert.strictEqual(day01RhythmCheck.daysFilledAll, 'Hôm nay: 1/1 ngày');
    assert.strictEqual(day01RhythmCheck.missFilledAll, 'Chưa chốt hạn ngày 01');
    assert.strictEqual(day01RhythmCheck.daysFilledSingle, 'Phát sinh hôm nay: 1 ngày');
    assert.strictEqual(day01RhythmCheck.missFilledSingle, 'Chưa chốt hạn ngày 01');
    assert.strictEqual(day01RhythmCheck.hasBogusStrings, false);
    assert.deepStrictEqual(day01RhythmCheck.modalBoundsDec01, { min: '2026-11-01', max: '2026-12-01', val: '2026-12-01' });
    assert.strictEqual(day01RhythmCheck.prevLockedAtDec01, false);

    // Screenshot of Dashboard Day 01 Rhythm Chart + Closing Banner
    await cdp.eval(`document.getElementById('analyticsSection').scrollIntoView({ block: 'center' });`);
    await wait(150);
    const dashRhythmShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCRATCH_DIR, 'pcn-v295-day01-rhythm-chart.png'), Buffer.from(dashRhythmShot.data, 'base64'));

    // Check 3: Boundary 2026-12-04T16:59:00Z (04/12 23:59 VN) vs 2026-12-04T17:01:00Z (05/12 00:01 VN) -> snapshot lock + Day 01..04 eval
    const dec05BoundaryCheck = await cdp.eval(`(() => {
      window.__periodClosingNoticeNowOverride = '2026-12-04T16:59:00Z';
      const stBefore = refreshPeriodClosingNotice({ bindLifecycle: false });
      const lockBefore = checkPeriodLockedState(11, 2026);
      currentModalPeriodMonth = 12; currentModalPeriodYear = 2026;
      updateModalDateBounds(true);
      const minBefore = document.getElementById('modalEntryDate').min;

      window.__periodClosingNoticeNowOverride = '2026-12-04T17:01:00Z';
      const stAfter = refreshPeriodClosingNotice({ bindLifecycle: false });
      const keyAfter = getSystemDateKey();
      const lockAfter = checkPeriodLockedState(11, 2026);
      const periodsAfter = buildAvailablePeriods(['2026-11']).map(p => ({ label: p.label, isLocked: p.isLocked }));
      currentModalPeriodMonth = 12; currentModalPeriodYear = 2026;
      updateModalDateBounds(true);
      const inpAfter = document.getElementById('modalEntryDate');
      const modalAfter = { min: inpAfter.min, max: inpAfter.max, val: inpAfter.value };

      // Check Dec 12 progress & rhythm chart on Day 05 (should eval Days 01-04)
      currentSelectedMonth = 12; currentSelectedYear = 2026;
      const progDec05 = getDailyReportingProgressData(currentMatrixData);
      renderAnalyticsSection(currentMatrixData);
      const missDec05 = document.getElementById('rhythmSelectedTaskMissing').textContent.replace(/\\s+/g, ' ').trim();

      // Switch to Nov 2026 -> should load from ops_matrix_snapshot_2026_11 (where day 1 val === 9)
      ensurePeriodSelectOption(11, 2026);
      document.getElementById('reportPeriodSelect').value = '11_2026';
      onPeriodChange();

      return {
        stBeforeVis: stBefore.visible,
        stBeforeUrgency: stBefore.urgency,
        lockBefore,
        minBefore,
        stAfterVis: stAfter.visible,
        keyAfter,
        lockAfter,
        periodsAfter,
        modalAfter,
        progDec05TargetDay: progDec05.targetDayNum,
        progDec05EvalDays: progDec05.totalDaysToEval,
        missDec05,
        novLoadedLocked: currentPeriodLocked,
        novSnapshotDay1Val: currentMatrixData?.staffGroups?.[0]?.tasks?.[0]?.dailyValues?.[1]
      };
    })()`);
    console.log('DEC04_TO_DEC05_UTC_BOUNDARY:', JSON.stringify(dec05BoundaryCheck));
    assert.strictEqual(dec05BoundaryCheck.stBeforeVis, true);
    assert.strictEqual(dec05BoundaryCheck.stBeforeUrgency, 'final');
    assert.strictEqual(dec05BoundaryCheck.lockBefore, false);
    assert.strictEqual(dec05BoundaryCheck.minBefore, '2026-11-01');
    assert.strictEqual(dec05BoundaryCheck.stAfterVis, false);
    assert.strictEqual(dec05BoundaryCheck.keyAfter, '2026-12-05');
    assert.strictEqual(dec05BoundaryCheck.lockAfter, true);
    assert.strictEqual(dec05BoundaryCheck.periodsAfter[1].isLocked, true);
    assert.deepStrictEqual(dec05BoundaryCheck.modalAfter, { min: '2026-12-01', max: '2026-12-05', val: '2026-12-05' });
    assert.strictEqual(dec05BoundaryCheck.progDec05TargetDay, 4);
    assert.strictEqual(dec05BoundaryCheck.progDec05EvalDays, 4);
    assert(dec05BoundaryCheck.missDec05.includes('Thiếu: 4 ngày'), `Expected Thiếu: 4 ngày, got ${dec05BoundaryCheck.missDec05}`);
    assert.strictEqual(dec05BoundaryCheck.novLoadedLocked, true);
    assert.strictEqual(dec05BoundaryCheck.novSnapshotDay1Val, 9);

    // Check 4: Cross-month Yesterday jump smoke under v295
    await cdp.eval(`(() => {
      window.__periodClosingNoticeNowOverride = '2026-11-30T17:01:00Z';
      ensurePeriodSelectOption(12, 2026);
      document.getElementById('reportPeriodSelect').value = '12_2026';
      onPeriodChange();
      scrollToYesterday();
    })()`);
    await wait(350);
    const crossSmoke = await cdp.eval(`({ curM: currentSelectedMonth, curY: currentSelectedYear, activeDay: currentNavActiveDay })`);
    console.log('CROSS_MONTH_SMOKE_V295:', JSON.stringify(crossSmoke));
    assert.deepStrictEqual(crossSmoke, { curM: 11, curY: 2026, activeDay: 30 });

    assert.strictEqual(pageErrors.length, 0, 'Page errors: ' + pageErrors.join('; '));
    assert.strictEqual(consoleErrors.length, 0, 'Console errors: ' + consoleErrors.join('; '));
    console.log('verify-new-month-sync-v295.cjs: ALL TESTS PASSED ✓');
  } finally {
    try { chrome.kill(); } catch (e) { }
    server.close();
    try { fs.rmSync(TMP_PROFILE, { recursive: true, force: true }); } catch (e) { }
  }
})();
