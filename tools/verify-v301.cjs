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
const TMP_PROFILE = path.join(os.tmpdir(), 'baocao_v301_' + Date.now());
const ARTIFACT_DIR = 'C:\\Users\\tandv\\.gemini\\antigravity\\brain\\53483ca8-17b5-479d-a0c1-9d52c0e41ced';

function runStaticChecks() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert(sw.includes('baocao-dvkh-pwa-v301') && sw.includes('baocao-dvkh-noel-v301'), 'sw.js must be bumped to v301');
  assert(html.includes('INBOX_PW_OPTION1_V301'), 'Missing INBOX_PW_OPTION1_V301 marker');
  assert(!html.includes('rp-read-pill-read'), 'rp-read-pill-read must be removed');
  assert(!html.includes('rp-read-pill-own'), 'rp-read-pill-own must be removed');
  let inlineCount = 0;
  for (const m of html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    if (/src=/.test(m[0])) continue;
    new vm.Script(m[1], { filename: 'inline-' + inlineCount });
    inlineCount++;
  }
  console.log('STATIC_V301_OK:', { inlineCount });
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
  const debugPort = 9371;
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
        const desc = p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'exception';
        pageErrors.push(desc);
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
          if (!sessionStorage.getItem('__v301_init')) {
            sessionStorage.setItem('__v301_init', '1');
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
              { id: 503, username: 'datnv', full_name: 'Nguyễn Văn Đạt', role: 'Nhân viên', status: 'Hoạt động', department_id: 102, password_hash: '${passHash}' },
              { id: 504, username: 'test1', full_name: 'TEST', role: 'Quản lý', status: 'Hoạt động', department_id: 101, password_hash: '${passHash}' }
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
                id: 'lr_v301_unread',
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
                  { id: 't_v301_1', type: 'adhoc', title: '29H84961 - Tám Đảm', content: 'Ba chạc 45 độ phun PVC-U (uPVC) DN 90 - (T-10) thừa 45 cái', status: 'done', isCompleted: true, date: '2026-11-21' },
                  { id: 't_v301_2', type: 'plan', title: 'Đối soát công nợ định kỳ cuối tháng 11', content: 'Hoàn tất đối chiếu 18 biên bản giao nhận trong kỳ', status: 'completed', isCompleted: true, date: '2026-11-24', dueDate: '2026-11-29' }
                ]
              },
              {
                id: 'lr_v301_read',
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
                  { id: 't_v301_3', type: 'adhoc', title: 'Xử lý phiếu điều chỉnh hóa đơn 29C88092 - Minh Mai', content: 'Nối góc 90 độ phun PVC-U DN 90 PN10 Thừa 20 cái', status: 'done', isCompleted: true, date: '2026-11-20' },
                  { id: 't_v301_4', type: 'plan', title: 'Rà soát đơn hàng tồn kho chưa xuất cuối ngày 30/11', content: 'Đang kiểm tra 4 lệnh điều chuyển bổ sung', status: 'in_progress', isCompleted: false, date: '2026-11-29', dueDate: '2026-12-01' }
                ]
              },
              {
                id: 'lr_mgr_inbox_v301_own',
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
                  { id: 't_v301_5', type: 'proposal', title: 'Hóa đơn xe 26133', content: 'được 7 số hóa đơn', status: 'approved_executed', isCompleted: true, date: '2026-11-06' }
                ]
              }
            ];
            localStorage.setItem('ops_leadership_reports_shared_final_v1', JSON.stringify(reports));
            localStorage.setItem('ops_inbox_read_report_ids_v3_500', JSON.stringify(['lr_v301_read', 'lr_mgr_inbox_v301_own']));
          }
        } catch (e) {}
      })()`
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    for (let i = 0; i < 40; i++) {
      const ok = await cdp.eval(`Boolean(typeof handleLogin === 'function' && typeof openLeadershipReportsBoxModal === 'function')`);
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

    // 1. Verify Senders tab: "Đã đọc" & "Đã chuyển" pills removed, "Chưa đọc" & interactive envelope + filter preserved
    await cdp.eval(`(() => {
      if (typeof closePersonalTaskReminderModal === 'function') closePersonalTaskReminderModal();
      openLeadershipReportsBoxModal();
      switchRpBoxTab('senders');
    })()`);
    await wait(350);

    const sendersAudit = await cdp.eval(`(() => {
      const rows = Array.from(document.querySelectorAll('#rpBoxReportsList .rp-sender-row'));
      return {
        docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        rows: rows.map(r => ({
          id: r.getAttribute('data-report-id'),
          readState: r.getAttribute('data-read-state'),
          unreadPillCount: r.querySelectorAll('.rp-read-pill-unread').length,
          anyReadPillCount: r.querySelectorAll('.rp-read-pill').length,
          text: r.innerText,
          hasLeftBar: Boolean(r.querySelector('.bg-blue-700.rounded-r-full')),
          toggleBtnTitle: r.querySelector('.rp-sender-actions button[onclick*="toggleRpBoxReportReadStatus"]')?.getAttribute('title') || null
        }))
      };
    })()`);
    console.log('SENDERS_AUDIT:', JSON.stringify(sendersAudit, null, 2));
    assert(!sendersAudit.docOverflow, 'Senders view horizontal overflow');
    assert.strictEqual(sendersAudit.rows.length, 3, 'Expected 3 sender records');

    const unreadSender = sendersAudit.rows.find(r => r.readState === 'unread');
    const readSender = sendersAudit.rows.find(r => r.readState === 'read');
    const ownSender = sendersAudit.rows.find(r => r.readState === 'own');

    assert(unreadSender && unreadSender.unreadPillCount === 1 && unreadSender.hasLeftBar, 'Unread row must keep Chưa đọc pill + left blue bar');
    assert(readSender && readSender.anyReadPillCount === 0 && !readSender.text.includes('Đã đọc') && readSender.toggleBtnTitle && readSender.toggleBtnTitle.includes('chưa đọc'), 'Read row must not show Đã đọc pill while keeping toggle button');
    assert(ownSender && ownSender.anyReadPillCount === 0 && !ownSender.text.includes('Đã chuyển') && ownSender.text.includes('đã chuyển báo cáo vào hộp thư'), 'Own row must not show Đã chuyển pill while keeping action sentence');

    // Interactive toggle test on readSender: click envelope -> unread (pill appears + count=2), click again -> read (pill vanishes + count=1)
    await cdp.eval(`document.querySelector('#rpBoxReportsList .rp-sender-row[data-report-id="lr_v301_read"] button[onclick*="toggleRpBoxReportReadStatus"]').click()`);
    await wait(200);
    const afterToggleUnread = await cdp.eval(`(() => {
      const r = document.querySelector('#rpBoxReportsList .rp-sender-row[data-report-id="lr_v301_read"]');
      const filterBtns = Array.from(document.querySelectorAll('#rpBoxReportsList .rp-read-filter [role="group"] button'));
      return {
        readState: r.getAttribute('data-read-state'),
        unreadPills: r.querySelectorAll('.rp-read-pill-unread').length,
        unreadBtnText: filterBtns[1]?.innerText.trim() || ''
      };
    })()`);
    console.log('AFTER_TOGGLE_UNREAD:', afterToggleUnread);
    assert.strictEqual(afterToggleUnread.readState, 'unread');
    assert.strictEqual(afterToggleUnread.unreadPills, 1);
    assert(afterToggleUnread.unreadBtnText.includes('2'));

    await cdp.eval(`document.querySelector('#rpBoxReportsList .rp-sender-row[data-report-id="lr_v301_read"] button[onclick*="toggleRpBoxReportReadStatus"]').click()`);
    await wait(200);
    const afterToggleRead = await cdp.eval(`(() => {
      const r = document.querySelector('#rpBoxReportsList .rp-sender-row[data-report-id="lr_v301_read"]');
      const filterBtns = Array.from(document.querySelectorAll('#rpBoxReportsList .rp-read-filter [role="group"] button'));
      return {
        readState: r.getAttribute('data-read-state'),
        anyPills: r.querySelectorAll('.rp-read-pill').length,
        unreadBtnText: filterBtns[1]?.innerText.trim() || ''
      };
    })()`);
    console.log('AFTER_TOGGLE_READ:', afterToggleRead);
    assert.strictEqual(afterToggleRead.readState, 'read');
    assert.strictEqual(afterToggleRead.anyPills, 0);
    assert(afterToggleRead.unreadBtnText.includes('1'));

    await cdp.screenshot(path.join(ARTIFACT_DIR, 'v301-inbox-senders-desktop.png'));

    // 2. Verify Inbox Tasks Tab ("Tất cả"): Emerald #53AD90 border around finished tasks, hover #F8FCFA / #469D81
    await cdp.eval(`switchRpBoxTab('all')`);
    await wait(300);

    const inboxTasksAudit = await cdp.eval(`(() => {
      const rows = Array.from(document.querySelectorAll('#rpBoxReportsList .rp-task-row'));
      return rows.map(r => {
        const cs = getComputedStyle(r);
        return {
          title: r.querySelector('.rp-task-title')?.innerText.trim(),
          isFinished: r.classList.contains('pw-task-finished'),
          isUnreadTask: r.innerText.includes('Chưa đọc'),
          bg: cs.backgroundColor,
          bt: cs.borderTopColor,
          br: cs.borderRightColor,
          bb: cs.borderBottomColor,
          bl: cs.borderLeftColor,
          btw: cs.borderTopWidth
        };
      });
    })()`);
    console.log('INBOX_TASKS_V301:', JSON.stringify(inboxTasksAudit, null, 2));
    const finishedInbox = inboxTasksAudit.filter(x => x.isFinished);
    const pendingInbox = inboxTasksAudit.filter(x => !x.isFinished);
    assert.strictEqual(finishedInbox.length, 4, 'Expected 4 finished inbox rows');
    assert.strictEqual(pendingInbox.length, 1, 'Expected 1 pending inbox row');
    for (const r of finishedInbox) {
      assert.strictEqual(r.bg, 'rgb(255, 255, 255)', 'Finished inbox row bg must be white');
      assert.strictEqual(r.bt, 'rgb(83, 173, 144)', 'Top border must be #53AD90');
      assert.strictEqual(r.br, 'rgb(83, 173, 144)', 'Right border must be #53AD90');
      assert.strictEqual(r.bb, 'rgb(83, 173, 144)', 'Bottom border must be #53AD90');
      assert.strictEqual(r.bl, 'rgb(83, 173, 144)', 'Left border must be #53AD90');
      assert.strictEqual(r.btw, '1px');
    }
    assert(finishedInbox.some(r => r.isUnreadTask), 'At least 1 finished row must display Chưa đọc together with #53AD90 border');
    assert.notStrictEqual(pendingInbox[0].bt, 'rgb(83, 173, 144)', 'Pending row must stay neutral border');

    // Verify hover state via CDP mouseMoved over the first finished row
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
      const sender = r.querySelector('.rp-sender-name');
      return {
        bg: cs.backgroundColor,
        bt: cs.borderTopColor,
        senderColor: sender ? getComputedStyle(sender).color : null
      };
    })()`);
    console.log('INBOX_FINISHED_HOVER:', hoverStyles);
    assert.strictEqual(hoverStyles.bg, 'rgb(248, 252, 250)', 'Hover bg must be #F8FCFA');
    assert.strictEqual(hoverStyles.bt, 'rgb(70, 157, 129)', 'Hover border must be #469D81');
    assert(contrastRatio(parseRgb(hoverStyles.senderColor), parseRgb(hoverStyles.bg)) >= 9.0, 'Sender contrast over hover bg >= 9.0');

    // Move mouse away before taking crisp clean screenshot
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
    await wait(150);
    await cdp.screenshot(path.join(ARTIFACT_DIR, 'v301-inbox-tasks-desktop.png'));

    // 3. Verify Personal Workspace List + Card Views (#53AD90 emerald border on finished items)
    await cdp.eval(`(() => {
      closeLeadershipReportsBoxModal();
      const baseIso = '2026-11-30T08:15:00.000Z';
      const items = [
        { id: 'pw_v301_1', type: 'plan', title: 'Điều chỉnh giao diện Hộp thư & Sổ tay', content: 'Kiểm tra trạng thái đang tiến hành', status: 'in_progress', date: '2026-11-10', dueDate: '2026-12-02', createdAt: baseIso, selectedForReport: true },
        { id: 'pw_v301_2', type: 'plan', title: 'Tổng hợp biên bản quá hạn xử lý', content: 'Cần bổ sung chứng từ gấp', status: 'in_progress', date: '2026-11-05', dueDate: '2026-11-20', createdAt: baseIso, isImportant: true },
        { id: 'pw_v301_3', type: 'adhoc', title: 'Hóa đơn xe 26133', content: 'được 7 số hóa đơn', status: 'done', isCompleted: true, date: '2026-11-06', createdAt: baseIso, copiedToInboxAt: '2026-11-06T16:00:00.000Z' },
        { id: 'pw_v301_4', type: 'plan', title: 'Hoàn thiện hộp thư tiếp nhận', content: 'đã đồng bộ đầy đủ dữ liệu', status: 'completed', isCompleted: true, date: '2026-11-06', dueDate: '2026-11-06', createdAt: baseIso, isReported: true, reportedAt: '2026-11-07T09:00:00.000Z', reportedReportId: 'lr_rep_v301' },
        { id: 'pw_v301_5', type: 'proposal', title: 'Đề xuất cải tiến mẫu phiếu xuất kho', content: 'Đã được phê duyệt áp dụng', status: 'approved_executed', isCompleted: true, date: '2026-11-07', createdAt: baseIso }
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

    const pwListAudit = await cdp.eval(`(() => {
      const rows = Array.from(document.querySelectorAll('#pwItemsList .pw-task-row'));
      return rows.map(r => {
        const cs = getComputedStyle(r);
        return {
          title: r.querySelector('.pw-task-title')?.innerText.trim(),
          isFinished: r.classList.contains('pw-task-finished'),
          isOverdue: r.classList.contains('pw-task-overdue'),
          bg: cs.backgroundColor,
          bt: cs.borderTopColor,
          br: cs.borderRightColor,
          bb: cs.borderBottomColor,
          bl: cs.borderLeftColor
        };
      });
    })()`);
    console.log('PW_LIST_V301:', JSON.stringify(pwListAudit, null, 2));
    for (const r of pwListAudit.filter(x => x.isFinished)) {
      assert.strictEqual(r.bg, 'rgb(255, 255, 255)');
      assert.strictEqual(r.bt, 'rgb(83, 173, 144)');
      assert.strictEqual(r.br, 'rgb(83, 173, 144)');
      assert.strictEqual(r.bb, 'rgb(83, 173, 144)');
      assert.strictEqual(r.bl, 'rgb(83, 173, 144)');
    }
    const overdueRow = pwListAudit.find(x => x.isOverdue);
    assert(overdueRow && overdueRow.bt !== 'rgb(83, 173, 144)' && overdueRow.bt.includes('253, 164, 175'), 'Overdue row must retain rose border');
    await cdp.screenshot(path.join(ARTIFACT_DIR, 'v301-pw-list-desktop.png'));

    await cdp.eval(`setPersonalWorkspaceViewMode('card')`);
    await wait(250);
    const pwCardAudit = await cdp.eval(`(() => {
      const cards = Array.from(document.querySelectorAll('#pwItemsList .pw-task-card'));
      return cards.map(c => {
        const cs = getComputedStyle(c);
        return {
          title: c.querySelector('.pw-task-title')?.innerText.trim(),
          isFinished: c.classList.contains('pw-task-finished'),
          bg: cs.backgroundColor,
          bt: cs.borderTopColor,
          br: cs.borderRightColor,
          bb: cs.borderBottomColor,
          bl: cs.borderLeftColor
        };
      });
    })()`);
    console.log('PW_CARD_V301:', JSON.stringify(pwCardAudit, null, 2));
    for (const c of pwCardAudit.filter(x => x.isFinished)) {
      assert.strictEqual(c.bg, 'rgb(255, 255, 255)');
      assert.strictEqual(c.bt, 'rgb(83, 173, 144)');
      assert.strictEqual(c.br, 'rgb(83, 173, 144)');
      assert.strictEqual(c.bb, 'rgb(83, 173, 144)');
      assert.strictEqual(c.bl, 'rgb(83, 173, 144)');
    }
    await cdp.screenshot(path.join(ARTIFACT_DIR, 'v301-pw-card-desktop.png'));

    assert.strictEqual(pageErrors.length, 0, 'Unexpected pageErrors: ' + JSON.stringify(pageErrors));
    assert.strictEqual(consoleErrors.length, 0, 'Unexpected consoleErrors: ' + JSON.stringify(consoleErrors));
    console.log('ALL_V301_CHECKS_PASSED');
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(TMP_PROFILE, { recursive: true, force: true }); } catch (e) {}
  }
})();
