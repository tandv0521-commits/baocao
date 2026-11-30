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
const TMP_PROFILE = path.join(os.tmpdir(), 'baocao_pcn_v293_' + Date.now());
const SCRATCH_DIR = 'C:\\Users\\tandv\\.gemini\\antigravity\\brain\\53483ca8-17b5-479d-a0c1-9d52c0e41ced\\scratch';

function runStaticChecks() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert(sw.includes("baocao-dvkh-pwa-v293") && sw.includes("baocao-dvkh-noel-v293"), 'sw.js must be bumped to v293');
  assert(html.includes('id="periodClosingNoticeBanner"'), 'Missing #periodClosingNoticeBanner in index.html');

  let inlineCount = 0;
  for (const m of html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    if (/src=/.test(m[0])) continue;
    new vm.Script(m[1], { filename: 'inline-' + inlineCount });
    inlineCount++;
  }
  const fnSeen = new Set();
  for (const l of html.split(/\r?\n/)) {
    const m = l.match(/^    (?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/);
    if (m) {
      assert(!fnSeen.has(m[1]), `Duplicate top-level function: ${m[1]}`);
      fnSeen.add(m[1]);
    }
  }
  const bodyOnly = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  const idSeen = new Set();
  for (const m of bodyOnly.matchAll(/\bid="([^"]+)"/g)) {
    assert(!idSeen.has(m[1]), `Duplicate HTML ID: ${m[1]}`);
    idSeen.add(m[1]);
  }
  console.log('STATIC_V293_OK:', { inlineCount, functions: fnSeen.size, htmlIds: idSeen.size });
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
  const debugPort = 9358;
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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 860, deviceScaleFactor: 1, mobile: false });

    const passHash = crypto.createHash('sha256').update('demo1234').digest('hex');

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        try {
          window.__periodClosingNoticeNowOverride = '2026-12-01T08:30:00+07:00';
          if (!sessionStorage.getItem('__pcn_v293')) {
            sessionStorage.setItem('__pcn_v293', '1');
            localStorage.setItem('ops_system_login_theme_v1', JSON.stringify({ themeId: 'sac-nuoc-ban-mai', revision: 99 }));
            localStorage.setItem('ops_portal_is_logged_out', 'true');
            const dept = { id: 101, name: 'Phòng Chăm Sóc Khách Hàng' };
            const users = [
              { id: 501, username: 'tandv', full_name: 'Trần Anh Dũng', role: 'Nhân viên', status: 'Hoạt động', department_id: 101, password_hash: '${passHash}' },
              { id: 502, username: 'gd1', full_name: 'Nguyễn Văn Giám Đốc', role: 'Giám đốc', status: 'Hoạt động', department_id: 101, password_hash: '${passHash}' }
            ];
            localStorage.setItem('ops_portal_init_cache_v6', JSON.stringify({
              depts: [dept], users,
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
                  tasks: [{ taskId: 901, rowIndex: 901, taskName: 'Theo dõi hồ sơ khách hàng', guide: '', mode: 'numeric', isTextMode: false, isSymbolTask: false, dailyValues: { 1: 4, 2: 8 }, monthTotal: 12 }]
                }]
              };
            };
            localStorage.setItem('ops_matrix_active_cache_2026_12', JSON.stringify(makeMatrix(2026, 12)));
            localStorage.setItem('ops_matrix_active_cache_2026_11', JSON.stringify(makeMatrix(2026, 11)));
          }
        } catch (e) {}
      })()`
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    for (let i = 0; i < 40; i++) {
      const ok = await cdp.eval(`Boolean(typeof handleLogin === 'function' && typeof refreshPeriodClosingNotice === 'function')`);
      if (ok) break;
      await wait(150);
    }

    // Login as Staff (tandv) with active personal task reminder to also test coexistence & focus
    await cdp.eval(`(() => {
      localStorage.setItem('ops_personal_workspace_final_v1_501', JSON.stringify({
        items: [{ id: 'p1', type: 'plan', title: 'Rà soát đơn hàng tháng 11', status: 'pending', dueDate: '2026-12-01' }]
      }));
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

    // 1. Check banner + focus non-interference on Day 01/12
    const day01Check = await cdp.eval(`(() => {
      // Force select 12/2026 so we simulate entering the new month
      currentSelectedMonth = 12;
      currentSelectedYear = 2026;
      const sel = document.getElementById('reportPeriodSelect');
      if (sel) {
        if (!Array.from(sel.options).some(o => o.value === '12_2026')) {
          const opt = document.createElement('option');
          opt.value = '12_2026';
          opt.textContent = 'Tháng 12 / 2026 (Hiện tại)';
          sel.insertBefore(opt, sel.firstChild);
        }
        sel.value = '12_2026';
      }
      window.__periodClosingNoticeNowOverride = '2026-12-01T08:30:00+07:00';
      const state = refreshPeriodClosingNotice();
      const b = document.getElementById('periodClosingNoticeBanner');
      const rect = b.getBoundingClientRect();
      const titleEl = document.getElementById('periodClosingNoticeTitle');
      const descEl = document.getElementById('periodClosingNoticeDesc');
      const pillEl = document.getElementById('periodClosingNoticePill');
      const ctaEl = document.getElementById('periodClosingNoticeCtaBtn');
      const reminderModal = document.getElementById('personalTaskReminderModal');
      const remOpen = reminderModal && !reminderModal.classList.contains('hidden');

      const parseRgb = str => {
        const m = str.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);
        return m ? [+m[1], +m[2], +m[3]] : [255,255,255];
      };
      const lum = ([r,g,b]) => [r,g,b].map(v => {
        v /= 255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4);
      }).reduce((a,c,i)=>a + c*[0.2126,0.7152,0.0722][i], 0);
      const cr = (c1, c2) => {
        const l1 = lum(parseRgb(c1)), l2 = lum(parseRgb(c2));
        return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
      };

      const csB = getComputedStyle(b);
      const csT = getComputedStyle(titleEl);
      const csD = getComputedStyle(descEl);
      const csP = getComputedStyle(pillEl);
      const csC = getComputedStyle(ctaEl);

      return {
        visible: !b.classList.contains('hidden'),
        urgency: b.dataset.urgency,
        prevPeriod: b.dataset.prevPeriod,
        title: titleEl.textContent,
        pill: pillEl.textContent,
        desc: descEl.textContent,
        ctaVisible: !ctaEl.classList.contains('hidden'),
        ctaText: document.getElementById('periodClosingNoticeCtaText').textContent,
        activeElInsideBanner: b.contains(document.activeElement),
        reminderOpen: remOpen,
        height: Math.round(rect.height),
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        titleContrast: Number(cr(csT.color, csB.backgroundColor).toFixed(2)),
        descContrast: Number(cr(csD.color, csB.backgroundColor).toFixed(2)),
        pillContrast: Number(cr(csP.color, csP.backgroundColor).toFixed(2)),
        ctaContrast: Number(cr(csC.color, csC.backgroundColor).toFixed(2)),
        stateReason: state.reason
      };
    })()`);
    console.log('DAY01_DESKTOP_CHECK:', JSON.stringify(day01Check));
    assert.strictEqual(day01Check.visible, true);
    assert.strictEqual(day01Check.urgency, 'upcoming');
    assert.strictEqual(day01Check.prevPeriod, '11_2026');
    assert.strictEqual(day01Check.title, 'Kỳ 11/2026 sắp khóa sổ');
    assert.strictEqual(day01Check.pill, 'Còn 4 ngày');
    assert.strictEqual(day01Check.ctaVisible, true);
    assert.strictEqual(day01Check.ctaText, 'Mở kỳ 11/2026');
    assert.strictEqual(day01Check.activeElInsideBanner, false);
    assert(day01Check.height <= 86, `Desktop banner height too tall: ${day01Check.height}`);
    assert.strictEqual(day01Check.overflowX, false);
    assert(day01Check.titleContrast >= 4.5 && day01Check.descContrast >= 4.5 && day01Check.pillContrast >= 4.5 && day01Check.ctaContrast >= 4.5);

    // Close reminder modal if open so clean screenshot shows Dashboard + Banner
    await cdp.eval(`if (typeof closePersonalTaskReminderModal === 'function') closePersonalTaskReminderModal();`);
    await wait(120);
    const deskShot01 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCRATCH_DIR, 'pcn-desktop-day01.png'), Buffer.from(deskShot01.data, 'base64'));

    // 2. Test Days boundary: 30/11 (hidden), 02/12 (3 days), 03/12 (2 days), 04/12 (final day), 05/12 00:00:05 (hidden), 31/12 (hidden), 01/01/2027 (12/2026 rollover)
    const dateMatrix = await cdp.eval(`(() => {
      const probe = (iso, selM, selY) => {
        window.__periodClosingNoticeNowOverride = iso;
        const st = refreshPeriodClosingNotice({ bindLifecycle: false, selectedMonth: selM, selectedYear: selY });
        const b = document.getElementById('periodClosingNoticeBanner');
        return {
          iso,
          visible: !b.classList.contains('hidden'),
          reason: st.reason,
          urgency: st.urgency,
          prev: st.prevPeriodValue,
          title: st.title,
          pill: st.pillText,
          desc: st.desc,
          cta: st.ctaLabel
        };
      };
      return {
        nov30: probe('2026-11-30T10:00:00+07:00', 11, 2026),
        dec02: probe('2026-12-02T14:00:00+07:00', 12, 2026),
        dec03: probe('2026-12-03T18:00:00+07:00', 12, 2026),
        dec04: probe('2026-12-04T09:15:00+07:00', 12, 2026),
        dec05: probe('2026-12-05T00:00:05+07:00', 12, 2026),
        dec31: probe('2026-12-31T23:59:59+07:00', 12, 2026),
        jan01: probe('2027-01-01T00:01:00+07:00', 1, 2027)
      };
    })()`);
    console.log('DATE_BOUNDARY_MATRIX:', JSON.stringify(dateMatrix));
    assert.strictEqual(dateMatrix.nov30.visible, false);
    assert.strictEqual(dateMatrix.nov30.reason, 'outside_window');
    assert.strictEqual(dateMatrix.dec02.visible, true);
    assert.strictEqual(dateMatrix.dec02.pill, 'Còn 3 ngày');
    assert.strictEqual(dateMatrix.dec03.visible, true);
    assert.strictEqual(dateMatrix.dec03.pill, 'Còn 2 ngày');
    assert.strictEqual(dateMatrix.dec04.visible, true);
    assert.strictEqual(dateMatrix.dec04.urgency, 'final');
    assert.strictEqual(dateMatrix.dec04.pill, 'Hạn cuối hôm nay');
    assert.strictEqual(dateMatrix.dec04.title, 'Hạn cuối hôm nay · Kỳ 11/2026');
    assert.strictEqual(dateMatrix.dec05.visible, false);
    assert.strictEqual(dateMatrix.dec05.reason, 'outside_window');
    assert.strictEqual(dateMatrix.dec31.visible, false);
    assert.strictEqual(dateMatrix.jan01.visible, true);
    assert.strictEqual(dateMatrix.jan01.prev, '12_2026');
    assert.strictEqual(dateMatrix.jan01.title, 'Kỳ 12/2026 sắp khóa sổ');
    assert(dateMatrix.jan01.desc.includes('04/01') && dateMatrix.jan01.desc.includes('05/01'));

    // Capture Day 04 Desktop Screenshot (final urgency)
    await cdp.eval(`window.__periodClosingNoticeNowOverride = '2026-12-04T10:00:00+07:00'; refreshPeriodClosingNotice({ bindLifecycle: false });`);
    await wait(100);
    const deskShot04 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCRATCH_DIR, 'pcn-desktop-day04.png'), Buffer.from(deskShot04.data, 'base64'));

    // 3. Test CTA click when #reportPeriodSelect is MISSING prev option + single onPeriodChange call + post-switch copy
    const ctaTest = await cdp.eval(`(() => {
      window.__periodClosingNoticeNowOverride = '2026-12-01T10:00:00+07:00';
      const sel = document.getElementById('reportPeriodSelect');
      // Remove 11_2026 if present
      Array.from(sel.options).forEach(o => { if (o.value === '11_2026') o.remove(); });
      sel.value = '12_2026';
      currentSelectedMonth = 12;
      currentSelectedYear = 2026;
      refreshPeriodClosingNotice({ bindLifecycle: false });

      let callCount = 0;
      const origOnChange = window.onPeriodChange;
      window.onPeriodChange = function() {
        callCount++;
        return origOnChange.apply(this, arguments);
      };
      document.getElementById('periodClosingNoticeCtaBtn').click();
      window.onPeriodChange = origOnChange;

      const b = document.getElementById('periodClosingNoticeBanner');
      const ctaEl = document.getElementById('periodClosingNoticeCtaBtn');
      const matchingOpts = Array.from(sel.options).filter(o => o.value === '11_2026').length;
      return {
        callCount,
        matchingOpts,
        selectedVal: sel.value,
        curM: currentSelectedMonth,
        curY: currentSelectedYear,
        bannerVisible: !b.classList.contains('hidden'),
        ctaHidden: ctaEl.classList.contains('hidden'),
        titleAfter: document.getElementById('periodClosingNoticeTitle').textContent,
        descAfter: document.getElementById('periodClosingNoticeDesc').textContent
      };
    })()`);
    console.log('CTA_FALLBACK_SINGLE_CALL:', JSON.stringify(ctaTest));
    assert.strictEqual(ctaTest.callCount, 1, `onPeriodChange must be called once, got ${ctaTest.callCount}`);
    assert.strictEqual(ctaTest.matchingOpts, 1);
    assert.strictEqual(ctaTest.selectedVal, '11_2026');
    assert.strictEqual(ctaTest.curM, 11);
    assert.strictEqual(ctaTest.curY, 2026);
    assert.strictEqual(ctaTest.bannerVisible, true);
    assert.strictEqual(ctaTest.ctaHidden, true);
    assert.strictEqual(ctaTest.titleAfter, 'Kỳ 11/2026 · Hạn cập nhật 04/12');

    // 4. Early Manual Lock override hides banner for BOTH Staff and Admin/Director + Role differentiation
    const lockAndRoleTest = await cdp.eval(`(() => {
      currentSelectedMonth = 12; currentSelectedYear = 2026;
      localStorage.setItem('ops_period_lock_2026_11', 'true');
      const stStaffLocked = refreshPeriodClosingNotice({ bindLifecycle: false });

      // Director check with unlocked period
      localStorage.setItem('ops_period_lock_2026_11', 'false');
      const prevUser = currentUser;
      currentUser = Object.freeze({ id: 502, username: 'gd1', fullName: 'Nguyễn Văn Giám Đốc', role: 'Giám đốc', department: 'Ban Giám Đốc' });
      const stDirOpen = refreshPeriodClosingNotice({ bindLifecycle: false });

      // Director check with locked period (critical: must STILL hide!)
      localStorage.setItem('ops_period_lock_2026_11', 'true');
      const stDirLocked = refreshPeriodClosingNotice({ bindLifecycle: false });

      localStorage.removeItem('ops_period_lock_2026_11');
      currentUser = prevUser;
      return {
        staffLockedVis: stStaffLocked.visible,
        staffLockedReason: stStaffLocked.reason,
        dirOpenVis: stDirOpen.visible,
        dirOpenCta: stDirOpen.ctaLabel,
        dirOpenDesc: stDirOpen.desc,
        dirLockedVis: stDirLocked.visible,
        dirLockedReason: stDirLocked.reason
      };
    })()`);
    console.log('LOCK_AND_ROLE_TEST:', JSON.stringify(lockAndRoleTest));
    assert.strictEqual(lockAndRoleTest.staffLockedVis, false);
    assert.strictEqual(lockAndRoleTest.staffLockedReason, 'prev_locked');
    assert.strictEqual(lockAndRoleTest.dirOpenVis, true);
    assert.strictEqual(lockAndRoleTest.dirOpenCta, 'Rà soát kỳ 11/2026');
    assert.strictEqual(lockAndRoleTest.dirLockedVis, false);
    assert.strictEqual(lockAndRoleTest.dirLockedReason, 'prev_locked');

    // 5. Dismiss per-day per-account + Personal Workspace hiding + Midnight rollover 04->05
    const dismissPwMidnightTest = await cdp.eval(`(() => {
      window.__periodClosingNoticeNowOverride = '2026-12-01T11:00:00+07:00';
      refreshPeriodClosingNotice({ bindLifecycle: false });
      dismissPeriodClosingNotice();
      const afterDismissDay01 = refreshPeriodClosingNotice({ bindLifecycle: false });

      // User 502 on Day 01 still sees it
      const savedUser = currentUser;
      currentUser = Object.freeze({ id: 502, username: 'gd1', fullName: 'Nguyễn Văn Giám Đốc', role: 'Giám đốc' });
      const userBDay01 = refreshPeriodClosingNotice({ bindLifecycle: false });
      currentUser = savedUser;

      // User 501 on Day 02 sees it again
      window.__periodClosingNoticeNowOverride = '2026-12-02T09:00:00+07:00';
      const userADay02 = refreshPeriodClosingNotice({ bindLifecycle: false });

      // Personal workspace opens -> banner hides, returns on close
      const pw = document.getElementById('personalWorkspacePageView');
      pw.classList.remove('hidden');
      const whileInPw = refreshPeriodClosingNotice({ bindLifecycle: false });
      pw.classList.add('hidden');
      const afterExitPw = refreshPeriodClosingNotice({ bindLifecycle: false });

      // Midnight rollover 04 -> 05 while viewing 11/2026
      currentSelectedMonth = 11; currentSelectedYear = 2026;
      currentPeriodLocked = false;
      window.__periodClosingNoticeNowOverride = '2026-12-05T00:00:01+07:00';
      const atMidnight05 = handlePeriodClosingNoticeClockTick();
      const lockUiAt05 = currentPeriodLocked;

      // Clean dismiss key for mobile test next
      localStorage.removeItem('ops_period_notice_dismissed:501:2026-12-01');
      localStorage.removeItem('ops_period_notice_dismissed:501:2026-12-02');
      return {
        afterDismissDay01: afterDismissDay01.visible,
        afterDismissReason: afterDismissDay01.reason,
        userBDay01: userBDay01.visible,
        userADay02: userADay02.visible,
        whileInPw: whileInPw.visible,
        whileInPwReason: whileInPw.reason,
        afterExitPw: afterExitPw.visible,
        atMidnight05: atMidnight05.visible,
        lockUiAt05
      };
    })()`);
    console.log('DISMISS_PW_MIDNIGHT_TEST:', JSON.stringify(dismissPwMidnightTest));
    assert.strictEqual(dismissPwMidnightTest.afterDismissDay01, false);
    assert.strictEqual(dismissPwMidnightTest.afterDismissReason, 'dismissed');
    assert.strictEqual(dismissPwMidnightTest.userBDay01, true);
    assert.strictEqual(dismissPwMidnightTest.userADay02, true);
    assert.strictEqual(dismissPwMidnightTest.whileInPw, false);
    assert.strictEqual(dismissPwMidnightTest.whileInPwReason, 'personal_workspace');
    assert.strictEqual(dismissPwMidnightTest.afterExitPw, true);
    assert.strictEqual(dismissPwMidnightTest.atMidnight05, false);
    assert.strictEqual(dismissPwMidnightTest.lockUiAt05, true);

    // 6. Mobile 390x844 @2x layout, hit target >= 44x44, no horizontal overflow, and screenshots
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const mobileDay01 = await cdp.eval(`(() => {
      currentSelectedMonth = 12; currentSelectedYear = 2026;
      currentPeriodLocked = false;
      window.__periodClosingNoticeNowOverride = '2026-12-01T08:30:00+07:00';
      refreshPeriodClosingNotice({ bindLifecycle: false });
      const b = document.getElementById('periodClosingNoticeBanner');
      const d = document.getElementById('periodClosingNoticeDismissBtn').getBoundingClientRect();
      const c = document.getElementById('periodClosingNoticeCtaBtn').getBoundingClientRect();
      const r = b.getBoundingClientRect();
      return {
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
        bannerW: Math.round(r.width),
        bannerH: Math.round(r.height),
        dismissW: Math.round(d.width),
        dismissH: Math.round(d.height),
        ctaW: Math.round(c.width),
        ctaH: Math.round(c.height),
        ctaTop: Math.round(c.top),
        bannerTop: Math.round(r.top)
      };
    })()`);
    console.log('MOBILE_390_DAY01:', JSON.stringify(mobileDay01));
    assert.strictEqual(mobileDay01.overflowX, false, `Mobile horizontal overflow: ${mobileDay01.scrollW} > ${mobileDay01.clientW}`);
    assert(mobileDay01.dismissW >= 44 && mobileDay01.dismissH >= 44, `Mobile dismiss button too small: ${mobileDay01.dismissW}x${mobileDay01.dismissH}`);
    assert(mobileDay01.ctaH >= 40 && mobileDay01.ctaW >= 300, `Mobile CTA should be full-width and >= 40px tall: ${mobileDay01.ctaW}x${mobileDay01.ctaH}`);

    const mobShot01 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCRATCH_DIR, 'pcn-mobile-day01.png'), Buffer.from(mobShot01.data, 'base64'));

    await cdp.eval(`window.__periodClosingNoticeNowOverride = '2026-12-04T09:00:00+07:00'; currentSelectedMonth = 11; currentSelectedYear = 2026; refreshPeriodClosingNotice({ bindLifecycle: false });`);
    await wait(100);
    const mobViewPrevDay04 = await cdp.eval(`(() => {
      const b = document.getElementById('periodClosingNoticeBanner');
      const d = document.getElementById('periodClosingNoticeDismissBtn').getBoundingClientRect();
      return {
        urgency: b.dataset.urgency,
        bannerH: Math.round(b.getBoundingClientRect().height),
        dismissW: Math.round(d.width),
        dismissH: Math.round(d.height),
        ctaHidden: document.getElementById('periodClosingNoticeCtaBtn').classList.contains('hidden')
      };
    })()`);
    console.log('MOBILE_390_DAY04_VIEW_PREV:', JSON.stringify(mobViewPrevDay04));
    assert.strictEqual(mobViewPrevDay04.ctaHidden, true);
    assert(mobViewPrevDay04.dismissW >= 44 && mobViewPrevDay04.dismissH >= 44, 'Mobile dismiss button must remain >= 44x44 when CTA is hidden');

    const mobShot04 = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCRATCH_DIR, 'pcn-mobile-day04-viewing-prev.png'), Buffer.from(mobShot04.data, 'base64'));

    // 7. Logout teardown test
    await cdp.eval(`handleLogout();`);
    await wait(250);
    const logoutCheck = await cdp.eval(`(() => ({
      bannerHidden: document.getElementById('periodClosingNoticeBanner').classList.contains('hidden'),
      timerCleared: _pcnMidnightTimer === null,
      listenersCleared: _pcnListenersBound === false
    }))()`);
    console.log('LOGOUT_PCN_CLEANUP:', JSON.stringify(logoutCheck));
    assert.strictEqual(logoutCheck.bannerHidden, true);
    assert.strictEqual(logoutCheck.timerCleared, true);
    assert.strictEqual(logoutCheck.listenersCleared, true);

    assert.strictEqual(pageErrors.length, 0, 'Page errors: ' + pageErrors.join('; '));
    assert.strictEqual(consoleErrors.length, 0, 'Console errors: ' + consoleErrors.join('; '));
    console.log('verify-month-closing-notice-v293.cjs: ALL TESTS PASSED ✓');
  } finally {
    try { chrome.kill(); } catch (e) { }
    server.close();
    try { fs.rmSync(TMP_PROFILE, { recursive: true, force: true }); } catch (e) { }
  }
})();
