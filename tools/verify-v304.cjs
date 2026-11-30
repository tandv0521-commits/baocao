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
const TMP_PROFILE = path.join(os.tmpdir(), 'baocao_v304_' + Date.now());
const ARTIFACT_DIR = 'C:\\Users\\tandv\\.gemini\\antigravity\\brain\\53483ca8-17b5-479d-a0c1-9d52c0e41ced';

function runStaticChecks() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert(sw.includes('baocao-dvkh-pwa-v304') && sw.includes('baocao-dvkh-noel-v304'), 'sw.js must be bumped to v304');
  assert(!html.includes('bg-slate-800 text-white border border-slate-800'), 'Dark slate-800 tab styling must be replaced');
  let inlineCount = 0;
  for (const m of html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    if (/src=/.test(m[0])) continue;
    new vm.Script(m[1], { filename: 'inline-' + inlineCount });
    inlineCount++;
  }
  console.log('STATIC_V304_OK:', { inlineCount });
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
  const debugPort = 9374;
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
          if (!sessionStorage.getItem('__v304_init')) {
            sessionStorage.setItem('__v304_init', '1');
            localStorage.setItem('ops_system_login_theme_v1', JSON.stringify({ themeId: 'sac-nuoc-ban-mai', revision: 99 }));
            localStorage.setItem('ops_portal_is_logged_out', 'true');
            localStorage.setItem('pw_cache_resync_v52', 'true');
            const depts = [{ id: 101, name: 'Bộ phận đánh hóa đơn' }];
            const users = [
              { id: 500, username: 'mgr1', full_name: 'Lê Minh Quản Lý', role: 'Quản lý', status: 'Hoạt động', department_id: 101, password_hash: '${passHash}' }
            ];
            localStorage.setItem('ops_portal_init_cache_v6', JSON.stringify({
              depts, users, existingMonths: ['2026-11'], cachedAt: Date.now()
            }));
            localStorage.setItem('ops_matrix_active_cache_2026_11', JSON.stringify({
              success: true, queryMonth: 11, queryYear: 2026,
              dayCols: [{ dayNum: 30, colIndex: 30, label: '30/11', isToday: true }],
              staffGroups: []
            }));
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

    await cdp.eval(`(() => {
      if (typeof closePersonalTaskReminderModal === 'function') closePersonalTaskReminderModal();
      const baseIso = '2026-11-30T08:15:00.000Z';
      const items = [
        { id: 'v304_u1', type: 'adhoc', title: 'Phí gia hạn DV định vị', content: 'chờ phản hồi của Trung BA', status: 'pending', date: '2026-11-05', createdAt: baseIso },
        { id: 'v304_d1', type: 'adhoc', title: 'Thay đổi giá cước vận tải từ 14/11/26', content: 'gửi mail TB', status: 'done', isCompleted: true, date: '2026-11-16', createdAt: baseIso },
        { id: 'v304_d2', type: 'plan', title: 'Hoàn thiện đối soát giao nhận tháng 11', content: 'hoàn tất', status: 'completed', isCompleted: true, date: '2026-11-05', dueDate: '2026-11-28', createdAt: baseIso }
      ];
      savePersonalWorkspaceData({ items }, currentUser);
      openPersonalWorkspacePage();
      if (typeof pwFilterMonth !== 'undefined') pwFilterMonth = 'ALL';
      const monthSel = document.getElementById('pwMonthFilterSelect');
      if (monthSel) monthSel.value = 'ALL';
      setPersonalWorkspaceViewMode('table');
      renderPersonalWorkspaceUI();
    })()`);
    await wait(350);

    const activeAllAudit = await cdp.eval(`(() => {
      const btnAll = document.getElementById('pwTabBtn_all');
      const badgeAll = document.getElementById('pwTabCount_all');
      const csBtn = getComputedStyle(btnAll);
      const csBadge = getComputedStyle(badgeAll);
      const csIcon = getComputedStyle(btnAll.querySelector('i'));
      return {
        bg: csBtn.backgroundColor,
        color: csBtn.color,
        iconColor: csIcon.color,
        badgeBg: csBadge.backgroundColor,
        badgeColor: csBadge.color
      };
    })()`);
    console.log('ACTIVE_ALL_SKY_AUDIT:', activeAllAudit);
    assert.strictEqual(activeAllAudit.bg, 'rgb(3, 105, 161)', 'Active Tất cả tab must be sky-700 #0369A1');
    assert.strictEqual(activeAllAudit.color, 'rgb(255, 255, 255)');
    assert.strictEqual(activeAllAudit.iconColor, 'rgb(255, 255, 255)');
    assert.strictEqual(activeAllAudit.badgeBg, 'rgb(7, 89, 133)');
    assert(contrastRatio(parseRgb(activeAllAudit.color), parseRgb(activeAllAudit.bg)) >= 5.5, 'Button text contrast >= 5.5');
    assert(contrastRatio(parseRgb(activeAllAudit.badgeColor), parseRgb(activeAllAudit.badgeBg)) >= 7.0, 'Badge text contrast >= 7.0');
    await cdp.screenshot(path.join(ARTIFACT_DIR, 'v304-pw-all-tabs-desktop.png'));

    await cdp.eval(`switchPersonalWorkspaceTab('completed')`);
    await wait(250);
    const inactiveAllAudit = await cdp.eval(`(() => {
      const btnAll = document.getElementById('pwTabBtn_all');
      const btnComp = document.getElementById('pwTabBtn_completed');
      const csAll = getComputedStyle(btnAll);
      const csComp = getComputedStyle(btnComp);
      return {
        allBg: csAll.backgroundColor,
        allColor: csAll.color,
        allBorder: csAll.borderTopColor,
        compBg: csComp.backgroundColor
      };
    })()`);
    console.log('INACTIVE_ALL_SKY_AUDIT:', inactiveAllAudit);
    assert.strictEqual(inactiveAllAudit.allBg, 'rgb(255, 255, 255)');
    assert.strictEqual(inactiveAllAudit.allColor, 'rgb(12, 74, 110)', 'Inactive text must be sky-900');
    assert.strictEqual(inactiveAllAudit.compBg, 'rgb(9, 104, 76)', 'Active completed tab must be #09684C');
    await cdp.screenshot(path.join(ARTIFACT_DIR, 'v304-pw-completed-desktop.png'));

    assert.strictEqual(pageErrors.length, 0, 'Unexpected pageErrors: ' + JSON.stringify(pageErrors));
    assert.strictEqual(consoleErrors.length, 0, 'Unexpected consoleErrors: ' + JSON.stringify(consoleErrors));
    console.log('ALL_V304_CHECKS_PASSED');
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(TMP_PROFILE, { recursive: true, force: true }); } catch (e) {}
  }
})();
