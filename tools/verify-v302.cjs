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
const TMP_PROFILE = path.join(os.tmpdir(), 'baocao_v302_' + Date.now());
const ARTIFACT_DIR = 'C:\\Users\\tandv\\.gemini\\antigravity\\brain\\53483ca8-17b5-479d-a0c1-9d52c0e41ced';

function runStaticChecks() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert(sw.includes('baocao-dvkh-pwa-v302') && sw.includes('baocao-dvkh-noel-v302'), 'sw.js must be bumped to v302');
  assert(html.includes('INBOX_PW_HIERARCHY_V302'), 'Missing INBOX_PW_HIERARCHY_V302 marker');
  assert(!html.includes('#53AD90'), 'Legacy #53AD90 must be replaced');
  let inlineCount = 0;
  for (const m of html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    if (/src=/.test(m[0])) continue;
    new vm.Script(m[1], { filename: 'inline-' + inlineCount });
    inlineCount++;
  }
  console.log('STATIC_V302_OK:', { inlineCount });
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
  async screenshot(outPath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(res.data, 'base64'));
  }
}

function relativeLuminance(rgb) {
  const [r, g, b] = rgb.map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgRgb, bgRgb) {
  const l1 = relativeLuminance(fgRgb);
  const l2 = relativeLuminance(bgRgb);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const parseRgb = str => (String(str || '').match(/\d+/g) || []).slice(0, 3).map(Number);

(async () => {
  runStaticChecks();
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const { server, port } = await startServer();
  const debugPort = 9372;
  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${TMP_PROFILE}`,
    '--window-size=1440,900', 'about:blank'
  ], { stdio: 'ignore' });

  const pageErrors = [];
  const consoleErrors = [];

  try {
    const ws = new WebSocket(await getWsUrl(debugPort));
    await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j); });
    const cdp = new CDP(ws);
    cdp.onEvent((m, p) => {
      if (m === 'Runtime.exceptionThrown') {
        pageErrors.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'exception');
      }
      if (m === 'Console.messageAdded' && p.message.level === 'error' && !String(p.message.text).includes('ERR_BLOCKED_BY_CLIENT')) {
        consoleErrors.push(p.message.text);
      }
    });

    await cdp.send('Page.enable');
    await cdp.send('Network.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Console.enable');
    await cdp.send('Network.setBlockedURLs', { urls: ['*://*.supabase.co/*'] });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    const passHash = crypto.createHash('sha256').update('demo1234').digest('hex');

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        try {
          window._lastVisibilitySyncTime = 0;
          window.__periodClosingNoticeNowOverride = '2026-11-30T10:00:00+07:00';
          if (!sessionStorage.getItem('__v302_init')) {
            sessionStorage.setItem('__v302_init', '1');
            localStorage.setItem('ops_system_login_theme_v1', JSON.stringify({ themeId: 'sac-nuoc-ban-mai', revision: 99 }));
            localStorage.setItem('ops_portal_is_logged_out', 'true');
            localStorage.setItem('pw_cache_resync_v52', 'true');
            const depts = [
              { id: 101, name: 'Bộ phận đánh hóa đơn' },
              { id: 102, name: 'Phòng Chăm sóc Khách hàng' }
            ];
            const users = [
              { id: 500, username: 'mgr1', full_name: 'Lê Minh Quản Lý', role: 'Quản lý', status: 'Hoạt động', department_id: 101, password_hash: '${passHash}' },
              { id: 502, username: 'tandv', full_name: 'Đoàn Văn Tân', role: 'Nhân viên', status: 'Hoạt động', department_id: 101, password_hash: '${passHash}' },
              { id: 503, username: 'datnv', full_name: 'Nguyễn Văn Đạt', role: 'Nhân viên', status: 'Hoạt động', department_id: 102, password_hash: '${passHash}' }
            ];
            localStorage.setItem('ops_portal_init_cache_v6', JSON.stringify({
              depts, users, existingMonths: ['2026-11'], cachedAt: Date.now()
            }));
            localStorage.setItem('ops_matrix_active_cache_2026_11', JSON.stringify({
              success: true, queryMonth: 11, queryYear: 2026,
              dayCols: [{ dayNum: 30, colIndex: 30, label: '30/11', isToday: true }],
              staffGroups: []
            }));

            const reports = [
              {
                id: 'lr_v302_unread',
                reportType: 'staff_to_manager',
                senderId: 502,
                senderUsername: 'tandv',
                senderFullName: 'Đoàn Văn Tân',
                senderDepartment: 'Bộ phận đánh hóa đơn',
                senderRole: 'Nhân viên',
                recipientId: 500,
                recipientUsername: 'mgr1',
                recipientFullName: 'Lê Minh Quản Lý',
                recipientRole: 'Quản lý',
                recipientDepartment: 'Bộ phận đánh hóa đơn',
                submissionDate: '2026-11-30T09:10:00.000Z',
                displayDate: '30/11/2026 16:10',
                periodMonth: 11,
                periodYear: 2026,
                status: 'pending_review',
                items: [
                  { id: 't_v302_1', type: 'adhoc', title: '29H84961 - Tám Đảm', content: 'Ba chạc 45 độ phun PVC-U (uPVC) DN 90 - (T-10) thừa 45 cái', status: 'done', isCompleted: true, date: '2026-11-21' },
                  { id: 't_v302_2', type: 'plan', title: 'Đối soát công nợ định kỳ cuối tháng 11', content: 'Hoàn tất đối chiếu 18 biên bản giao nhận trong kỳ', status: 'completed', isCompleted: true, date: '2026-11-24', dueDate: '2026-11-29' }
                ]
              },
              {
                id: 'lr_v302_read',
                reportType: 'staff_to_manager',
                senderId: 503,
                senderUsername: 'datnv',
                senderFullName: 'Nguyễn Văn Đạt',
                senderDepartment: 'Phòng Chăm sóc Khách hàng',
                senderRole: 'Nhân viên',
                recipientId: 500,
                recipientUsername: 'mgr1',
                recipientFullName: 'Lê Minh Quản Lý',
                recipientRole: 'Quản lý',
                recipientDepartment: 'Bộ phận đánh hóa đơn',
                submissionDate: '2026-11-28T08:00:00.000Z',
                displayDate: '28/11/2026 15:00',
                periodMonth: 11,
                periodYear: 2026,
                status: 'pending_review',
                items: [
                  { id: 't_v302_3', type: 'adhoc', title: 'Xử lý phiếu điều chỉnh hóa đơn 29C88092 - Minh Mai', content: 'Nối góc 90 độ phun PVC-U DN 90 PN10 Thừa 20 cái', status: 'done', isCompleted: true, date: '2026-11-20' },
                  { id: 't_v302_4', type: 'plan', title: 'Rà soát đơn hàng tồn kho chưa xuất cuối ngày 30/11', content: 'Đang kiểm tra 4 lệnh điều chuyển bổ sung', status: 'in_progress', isCompleted: false, date: '2026-11-29', dueDate: '2026-12-01' }
                ]
              },
              {
                id: 'lr_mgr_inbox_v302_own',
                reportType: 'manager_personal_tasks',
                senderId: 500,
                senderUsername: 'mgr1',
                senderFullName: 'Lê Minh Quản Lý',
                senderDepartment: 'Bộ phận đánh hóa đơn',
                senderRole: 'Quản lý',
                recipientId: 500,
                recipientUsername: 'mgr1',
                recipientFullName: 'Lê Minh Quản Lý',
                recipientRole: 'Quản lý',
                recipientDepartment: 'Bộ phận đánh hóa đơn',
                submissionDate: '2026-11-27T09:05:00.000Z',
                displayDate: '27/11/2026 09:05',
                periodMonth: 11,
                periodYear: 2026,
                status: 'pending_review',
                items: [
                  { id: 't_v302_5', type: 'proposal', title: 'Hóa đơn xe 26133', content: 'được 7 số hóa đơn', status: 'approved_executed', isCompleted: true, date: '2026-11-06' }
                ]
              }
            ];
            localStorage.setItem('ops_leadership_reports_shared_final_v1', JSON.stringify(reports));
            localStorage.setItem('ops_inbox_read_report_ids_v3_500', JSON.stringify(['lr_v302_read', 'lr_mgr_inbox_v302_own']));
          }
        } catch (e) {}
      })()`
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    for (let i = 0; i < 40; i++) {
      const ok = await cdp.eval(`Boolean(typeof handleLogin === 'function' && typeof openPersonalWorkspacePage === 'function')`);
      if (ok) break;
      await wait(150);
    }

    await cdp.eval(`(() => {
      document.getElementById('loginUsernameInput').value = 'mgr1';
      document.getElementById('loginPasswordInput').value = 'demo1234';
      handleLogin();
    })()`);
    for (let i = 0; i < 40; i++) {
      const entered = await cdp.eval(`document.getElementById('loginScreen').classList.contains('hidden') && !document.getElementById('mainDashboard').classList.contains('hidden')`);
      if (entered) break;
      await wait(100);
    }
    await wait(250);

    // 1. Personal Workspace MIXED (4 unfinished + 5 finished) — List View
    await cdp.eval(`(() => {
      if (typeof closePersonalTaskReminderModal === 'function') closePersonalTaskReminderModal();
      const baseIso = '2026-11-30T08:15:00.000Z';
      const items = [
        { id: 'pw_u1', type: 'adhoc', title: 'Phí gia hạn DV định vị', content: 'chờ phản hồi của Trung BA', status: 'pending', date: '2026-11-05', createdAt: baseIso, selectedForReport: true },
        { id: 'pw_u2', type: 'adhoc', title: 'check lại các hóa đơn BL cũ 2024 lấy từ T7 đến nay', content: '', status: 'pending', date: '2026-11-16', createdAt: baseIso },
        { id: 'pw_u3', type: 'adhoc', title: 'Công văn ống gân sóng PE DN1000 cho Vinaconex 12 - Tam Phước', content: 'chờ trao đổi và duyệt nội dung', status: 'pending', date: '2026-11-17', createdAt: baseIso, selectedForReport: true },
        { id: 'pw_u4', type: 'proposal', title: 'Bảng giá CPVC', content: 'chờ chỉ đạo', status: 'pending', date: '2026-11-05', createdAt: baseIso, selectedForReport: true },
        { id: 'pw_d1', type: 'adhoc', title: 'Thay đổi giá cước vận tải từ 14/11/26', content: 'gửi mail TB, báo Bravo up giá vào phần mềm', status: 'done', isCompleted: true, date: '2026-11-16', createdAt: baseIso, selectedForReport: true },
        { id: 'pw_d2', type: 'adhoc', title: 'tính giá CPVC công nghiệp ERA - theo chỉ đạo', content: '', status: 'done', isCompleted: true, date: '2026-11-11', createdAt: baseIso, isImportant: true, copiedToInboxAt: '2026-11-12T08:00:00.000Z' },
        { id: 'pw_d3', type: 'adhoc', title: 'phiếu CNCL cho ĐVBH tạo (HP)', content: 'chờ IT xử lý phần mềm', status: 'done', isCompleted: true, date: '2026-11-09', createdAt: baseIso, isReported: true, reportedAt: '2026-11-10T09:00:00.000Z' },
        { id: 'pw_d4', type: 'adhoc', title: 'sửa trang đầu hợp đồng ĐVBH Hồng Phước', content: 'chuyển Thị Ngọc ký', status: 'done', isCompleted: true, date: '2026-11-09', createdAt: baseIso },
        { id: 'pw_d5', type: 'plan', title: 'Hoàn thiện đối soát giao nhận tháng 11', content: 'BL04.24 - ok BL05.24 - ok', status: 'completed', isCompleted: true, date: '2026-11-05', dueDate: '2026-11-28', createdAt: baseIso }
      ];
      savePersonalWorkspaceData({ items }, currentUser);
      openPersonalWorkspacePage();
      if (typeof pwFilterMonth !== 'undefined') pwFilterMonth = 'all';
      const monthSel = document.getElementById('pwMonthFilterSelect');
      if (monthSel) monthSel.value = 'all';
      setPersonalWorkspaceViewMode('table');
      renderPersonalWorkspaceUI();
    })()`);
    await wait(350);

    const pwListMixed = await cdp.eval(`(() => {
      const wrap = document.querySelector('#pwItemsList .flex.flex-col');
      const children = wrap ? Array.from(wrap.children) : [];
      const dividers = document.querySelectorAll('#pwItemsList .pw-task-section-divider');
      const rows = Array.from(document.querySelectorAll('#pwItemsList .pw-task-row'));
      const divIdx = children.findIndex(el => el.classList.contains('pw-task-section-divider'));
      const firstDoneIdx = children.findIndex(el => el.classList.contains('pw-task-finished'));
      return {
        docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        dividerCount: dividers.length,
        dividerText: dividers[0] ? dividers[0].innerText.trim() : '',
        dividerRole: dividers[0] ? dividers[0].getAttribute('role') : null,
        dividerRightBeforeFirstDone: divIdx === 4 && firstDoneIdx === 5,
        rows: rows.map(r => {
          const cs = getComputedStyle(r);
          const tEl = r.querySelector('.pw-task-title');
          const csT = tEl ? getComputedStyle(tEl) : null;
          const pill = r.querySelector('.pw-status-ctrl');
          const csP = pill ? getComputedStyle(pill) : null;
          return {
            title: tEl ? tEl.innerText.trim() : '',
            isFinished: r.classList.contains('pw-task-finished'),
            bg: cs.backgroundColor,
            bt: cs.borderTopColor,
            titleColor: csT ? csT.color : null,
            titleWeight: csT ? csT.fontWeight : null,
            pillBg: csP ? csP.backgroundColor : null,
            pillColor: csP ? csP.color : null,
            pillBorder: csP ? csP.borderTopColor : null
          };
        })
      };
    })()`);
    console.log('PW_LIST_V302:', JSON.stringify(pwListMixed, null, 2));
    assert(!pwListMixed.docOverflow, 'PW List overflow');
    assert.strictEqual(pwListMixed.dividerCount, 1);
    assert.strictEqual(pwListMixed.dividerRole, 'separator');
    assert(pwListMixed.dividerText.includes('Đã hoàn thành (5)'), 'Divider text mismatch: ' + pwListMixed.dividerText);
    assert(pwListMixed.dividerRightBeforeFirstDone, 'Divider must sit immediately between 4th unfinished and 1st finished row');

    const pwUnfinished = pwListMixed.rows.filter(r => !r.isFinished);
    const pwFinished = pwListMixed.rows.filter(r => r.isFinished);
    assert.strictEqual(pwUnfinished.length, 4);
    assert.strictEqual(pwFinished.length, 5);
    for (const r of pwUnfinished) {
      assert.strictEqual(r.bg, 'rgb(255, 255, 255)');
      assert.strictEqual(r.titleColor, 'rgb(15, 23, 42)');
      assert.strictEqual(r.titleWeight, '600');
    }
    for (const r of pwFinished) {
      assert.strictEqual(r.bg, 'rgb(248, 251, 250)', 'Finished bg must be #F8FBFA');
      assert.strictEqual(r.bt, 'rgb(158, 212, 194)', 'Finished border must be #9ED4C2');
      assert.strictEqual(r.titleColor, 'rgb(40, 71, 64)', 'Finished title must be #284740');
      assert.strictEqual(r.titleWeight, '500', 'Finished title weight must be 500');
      assert.strictEqual(r.pillBg, 'rgb(236, 253, 245)');
      assert.strictEqual(r.pillColor, 'rgb(6, 95, 70)');
      assert.strictEqual(r.pillBorder, 'rgb(156, 207, 189)', 'Done pill border must be #9CCFBD');
      assert(contrastRatio(parseRgb(r.titleColor), parseRgb(r.bg)) >= 9.0);
      assert(contrastRatio(parseRgb(r.pillColor), parseRgb(r.pillBg)) >= 7.0);
    }

    await cdp.screenshot(path.join(ARTIFACT_DIR, 'v302-pw-list-desktop.png'));

    // Edge case 1: Tab "Việc chưa làm" (only unfinished -> 0 dividers)
    await cdp.eval(`switchPersonalWorkspaceTab('pending')`);
    await wait(200);
    const pendingTabDividerCount = await cdp.eval(`document.querySelectorAll('#pwItemsList .pw-task-section-divider').length`);
    console.log('PENDING_TAB_DIVIDERS:', pendingTabDividerCount);
    assert.strictEqual(pendingTabDividerCount, 0, 'Pending-only list must render 0 dividers');

    // Back to 'all' and Card View (divider spans full width across grid columns)
    await cdp.eval(`(() => {
      switchPersonalWorkspaceTab('all');
      setPersonalWorkspaceViewMode('card');
    })()`);
    await wait(250);
    const pwCardMixed = await cdp.eval(`(() => {
      const grid = document.querySelector('#pwItemsList .pw-task-card-grid');
      const div = grid ? grid.querySelector('.pw-task-section-divider') : null;
      const doneCards = Array.from(document.querySelectorAll('#pwItemsList .pw-task-card.pw-task-finished'));
      const gridRect = grid.getBoundingClientRect();
      const divRect = div.getBoundingClientRect();
      const firstDoneCardRect = doneCards[0].getBoundingClientRect();
      const csCard = getComputedStyle(doneCards[0]);
      const csTitle = getComputedStyle(doneCards[0].querySelector('.pw-task-title'));
      return {
        docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        hasDivider: Boolean(div),
        spansFullWidth: Math.abs(divRect.width - gridRect.width) <= 2,
        doneCardsBelowDivider: firstDoneCardRect.top >= divRect.bottom - 1,
        cardBg: csCard.backgroundColor,
        cardBorder: csCard.borderTopColor,
        titleColor: csTitle.color,
        titleWeight: csTitle.fontWeight
      };
    })()`);
    console.log('PW_CARD_V302:', pwCardMixed);
    assert(!pwCardMixed.docOverflow);
    assert(pwCardMixed.hasDivider && pwCardMixed.spansFullWidth && pwCardMixed.doneCardsBelowDivider, 'Card divider layout check failed');
    assert.strictEqual(pwCardMixed.cardBg, 'rgb(248, 251, 250)');
    assert.strictEqual(pwCardMixed.cardBorder, 'rgb(158, 212, 194)');
    assert.strictEqual(pwCardMixed.titleColor, 'rgb(40, 71, 64)');
    assert.strictEqual(pwCardMixed.titleWeight, '500');
    await cdp.screenshot(path.join(ARTIFACT_DIR, 'v302-pw-card-desktop.png'));

    // Edge case 2: 100% finished items -> 0 dividers
    await cdp.eval(`(() => {
      const onlyDone = [
        { id: 'only_d1', type: 'adhoc', title: 'Mục đã xong duy nhất', content: 'Hoàn tất', status: 'done', isCompleted: true, date: '2026-11-30', createdAt: '2026-11-30T08:00:00.000Z' }
      ];
      savePersonalWorkspaceData({ items: onlyDone }, currentUser);
      setPersonalWorkspaceViewMode('table');
      renderPersonalWorkspaceUI();
    })()`);
    await wait(200);
    const allDoneDividerCount = await cdp.eval(`document.querySelectorAll('#pwItemsList .pw-task-section-divider').length`);
    console.log('ALL_DONE_DIVIDERS:', allDoneDividerCount);
    assert.strictEqual(allDoneDividerCount, 0, '100%-done list must render 0 dividers');

    // 2. Inbox Tasks Tab MIXED (1 unfinished + 4 finished) + sequential STT (1..5) + Hover check
    await cdp.eval(`(() => {
      openLeadershipReportsBoxModal();
      switchRpBoxTab('all');
    })()`);
    await wait(300);

    const inboxV302 = await cdp.eval(`(() => {
      const listWrap = document.querySelector('#rpBoxReportsList .flex.flex-col');
      const children = listWrap ? Array.from(listWrap.children) : [];
      const dividers = document.querySelectorAll('#rpBoxReportsList .pw-task-section-divider');
      const rows = Array.from(document.querySelectorAll('#rpBoxReportsList .rp-task-row'));
      return {
        docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        dividerCount: dividers.length,
        dividerText: dividers[0] ? dividers[0].innerText.trim() : '',
        dividerIndexInWrap: children.findIndex(c => c.classList.contains('pw-task-section-divider')),
        stts: rows.map(r => r.querySelector('.rp-task-select span.font-num')?.innerText.trim() || ''),
        rows: rows.map(r => {
          const cs = getComputedStyle(r);
          const tEl = r.querySelector('.rp-task-title');
          const csT = tEl ? getComputedStyle(tEl) : null;
          const sEl = r.querySelector('.rp-sender-name');
          const csS = sEl ? getComputedStyle(sEl) : null;
          return {
            title: tEl ? tEl.innerText.trim() : '',
            isFinished: r.classList.contains('pw-task-finished'),
            bg: cs.backgroundColor,
            bt: cs.borderTopColor,
            titleColor: csT ? csT.color : null,
            titleWeight: csT ? csT.fontWeight : null,
            senderColor: csS ? csS.color : null
          };
        })
      };
    })()`);
    console.log('INBOX_TASKS_V302:', JSON.stringify(inboxV302, null, 2));
    assert(!inboxV302.docOverflow);
    assert.strictEqual(inboxV302.dividerCount, 1);
    assert(inboxV302.dividerText.includes('Đã hoàn thành (4)'));
    assert.strictEqual(inboxV302.dividerIndexInWrap, 1, 'Divider must sit immediately after 1st unfinished row');
    assert.deepStrictEqual(inboxV302.stts, ['1', '2', '3', '4', '5'], 'STT must stay strictly sequential across divider');
    for (const r of inboxV302.rows.filter(x => x.isFinished)) {
      assert.strictEqual(r.bg, 'rgb(248, 251, 250)');
      assert.strictEqual(r.bt, 'rgb(158, 212, 194)');
      assert.strictEqual(r.titleColor, 'rgb(40, 71, 64)');
      assert.strictEqual(r.titleWeight, '500');
      assert(contrastRatio(parseRgb(r.senderColor), parseRgb(r.bg)) >= 10.5, 'Sender contrast >= 10.5 on #F8FBFA');
    }

    // Hover check on finished inbox row
    const hoverBox = await cdp.eval(`(() => {
      const r = document.querySelector('#rpBoxReportsList .rp-task-row.pw-task-finished');
      const rect = r.getBoundingClientRect();
      return { x: Math.round(rect.left + 80), y: Math.round(rect.top + rect.height / 2) };
    })()`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: hoverBox.x, y: hoverBox.y });
    await wait(320);
    const hoverStyles = await cdp.eval(`(() => {
      const r = document.querySelector('#rpBoxReportsList .rp-task-row.pw-task-finished');
      const cs = getComputedStyle(r);
      return { bg: cs.backgroundColor, bt: cs.borderTopColor };
    })()`);
    console.log('INBOX_FINISHED_HOVER_V302:', hoverStyles);
    assert.strictEqual(hoverStyles.bg, 'rgb(243, 248, 246)', 'Hover bg must be #F3F8F6');
    assert.strictEqual(hoverStyles.bt, 'rgb(115, 191, 166)', 'Hover border must be #73BFA6');

    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
    await wait(250);
    await cdp.screenshot(path.join(ARTIFACT_DIR, 'v302-inbox-tasks-desktop.png'));

    assert.strictEqual(pageErrors.length, 0, 'Unexpected pageErrors: ' + JSON.stringify(pageErrors));
    assert.strictEqual(consoleErrors.length, 0, 'Unexpected consoleErrors: ' + JSON.stringify(consoleErrors));
    console.log('ALL_V302_CHECKS_PASSED');
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(TMP_PROFILE, { recursive: true, force: true }); } catch (e) {}
  }
})();
