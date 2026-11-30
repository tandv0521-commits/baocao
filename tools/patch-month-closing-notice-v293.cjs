'use strict';
const fs = require('fs');
const path = require('path');

const INDEX_PATH = path.join(__dirname, '..', 'index.html');
let src = fs.readFileSync(INDEX_PATH, 'utf8');
const eol = src.includes('\r\n') ? '\r\n' : '\n';

if (src.includes('PERIOD_CLOSING_NOTICE_V293_CSS') || src.includes('PERIOD_CLOSING_NOTICE_V293_HTML') || src.includes('PERIOD_CLOSING_NOTICE_V293_JS')) {
  console.error('index.html already contains PERIOD_CLOSING_NOTICE_V293 markers. Aborting duplicate patch.');
  process.exit(1);
}

function replaceOnce(haystack, needle, replacement, label) {
  const normNeedle = needle.replace(/\r?\n/g, eol);
  const idx = haystack.indexOf(normNeedle);
  if (idx === -1) {
    throw new Error('Anchor not found: ' + label);
  }
  const secondIdx = haystack.indexOf(normNeedle, idx + normNeedle.length);
  if (secondIdx !== -1) {
    throw new Error('Anchor is not unique: ' + label);
  }
  const normRep = replacement.replace(/\r?\n/g, eol);
  return haystack.slice(0, idx) + normRep + haystack.slice(idx + normNeedle.length);
}

const cssBlock = `    /* === PERIOD_CLOSING_NOTICE_V293_CSS === */
    #periodClosingNoticeBanner.pcn-banner {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px 16px;
      border-radius: 16px;
      border: 1px solid #EBD29B;
      border-left-width: 4px;
      border-left-color: #D97706;
      background-color: #FEF8E8;
      color: #67450B;
      padding: 11px 14px;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      transition: background-color 150ms ease, border-color 150ms ease;
      max-width: 100%;
      box-sizing: border-box;
    }

    #periodClosingNoticeBanner.pcn-banner.hidden {
      display: none !important;
    }

    #periodClosingNoticeBanner.pcn-banner[data-urgency="final"] {
      background-color: #FFF1E8;
      border-color: #F0BC9E;
      border-left-color: #C2410C;
      color: #7C2D12;
    }

    #periodClosingNoticeBanner .pcn-main {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex: 1 1 auto;
    }

    #periodClosingNoticeBanner .pcn-icon {
      width: 36px;
      height: 36px;
      border-radius: 11px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 14px;
      background-color: #FCEFC7;
      border: 1px solid #EBD29B;
      color: #8A5A0A;
    }

    #periodClosingNoticeBanner[data-urgency="final"] .pcn-icon {
      background-color: #FDE0CE;
      border-color: #F0BC9E;
      color: #9A3412;
    }

    #periodClosingNoticeBanner .pcn-copy {
      min-width: 0;
      flex: 1 1 auto;
    }

    #periodClosingNoticeBanner .pcn-title-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px 8px;
      min-width: 0;
    }

    #periodClosingNoticeBanner .pcn-title {
      font-size: 13.5px;
      font-weight: 800;
      line-height: 1.3;
      letter-spacing: -0.01em;
      color: inherit;
      overflow-wrap: anywhere;
    }

    #periodClosingNoticeBanner .pcn-pill {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 800;
      line-height: 1.3;
      background-color: #F8E5B3;
      border: 1px solid #E4C47C;
      color: #5C3C08;
      white-space: nowrap;
    }

    #periodClosingNoticeBanner[data-urgency="final"] .pcn-pill {
      background-color: #FCD5BE;
      border-color: #EAA983;
      color: #7C2D12;
    }

    #periodClosingNoticeBanner .pcn-desc {
      margin: 2px 0 0;
      font-size: 12.5px;
      font-weight: 500;
      line-height: 1.42;
      color: #5A3E0E;
      overflow-wrap: anywhere;
    }

    #periodClosingNoticeBanner[data-urgency="final"] .pcn-desc {
      color: #6E2810;
    }

    #periodClosingNoticeBanner .pcn-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    #periodClosingNoticeBanner .pcn-cta-btn {
      min-height: 36px;
      padding: 0 13px;
      border-radius: 10px;
      border: 1px solid #07533C;
      background-color: #09684C;
      color: #FFFFFF;
      font-size: 12px;
      font-weight: 700;
      line-height: 1.2;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      transition: background-color 150ms ease, transform 120ms ease;
    }

    #periodClosingNoticeBanner .pcn-cta-btn:hover {
      background-color: #07533C;
    }

    #periodClosingNoticeBanner .pcn-cta-btn:active {
      background-color: #063F2D;
      transform: scale(0.98);
    }

    #periodClosingNoticeBanner .pcn-cta-btn:focus-visible {
      outline: 2px solid #09684C;
      outline-offset: 2px;
    }

    #periodClosingNoticeBanner .pcn-cta-btn.hidden {
      display: none !important;
    }

    #periodClosingNoticeBanner .pcn-dismiss-btn {
      min-width: 36px;
      min-height: 36px;
      padding: 0;
      border-radius: 10px;
      border: 1px solid transparent;
      background: transparent;
      color: inherit;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 14px;
      transition: background-color 150ms ease, border-color 150ms ease;
    }

    #periodClosingNoticeBanner .pcn-dismiss-btn:hover {
      background-color: rgba(103, 69, 11, 0.10);
      border-color: rgba(103, 69, 11, 0.18);
    }

    #periodClosingNoticeBanner[data-urgency="final"] .pcn-dismiss-btn:hover {
      background-color: rgba(124, 45, 18, 0.10);
      border-color: rgba(124, 45, 18, 0.20);
    }

    #periodClosingNoticeBanner .pcn-dismiss-btn:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }

    @media (max-width: 639px) {
      #periodClosingNoticeBanner.pcn-banner {
        flex-direction: column;
        align-items: stretch;
        gap: 10px;
        padding: 11px 12px;
      }

      #periodClosingNoticeBanner .pcn-main {
        align-items: flex-start;
        gap: 10px;
        padding-right: 44px;
      }

      #periodClosingNoticeBanner .pcn-icon {
        width: 32px;
        height: 32px;
        border-radius: 10px;
        font-size: 13px;
        margin-top: 1px;
      }

      #periodClosingNoticeBanner .pcn-dismiss-btn {
        position: absolute;
        top: 6px;
        right: 6px;
        min-width: 44px;
        min-height: 44px;
      }

      #periodClosingNoticeBanner .pcn-actions {
        display: contents;
      }

      #periodClosingNoticeBanner.pcn-has-cta .pcn-actions {
        display: flex;
        width: 100%;
      }

      #periodClosingNoticeBanner .pcn-cta-btn {
        width: 100%;
        min-height: 40px;
      }
    }

  </style>
</head>`;

src = replaceOnce(
  src,
  `  </style>
</head>`,
  cssBlock,
  'CSS </style></head>'
);

const htmlBlock = `        </div>

        <!-- PERIOD_CLOSING_NOTICE_V293_HTML -->
        <section id="periodClosingNoticeBanner" role="status" aria-live="polite"
          aria-label="Thông báo thời hạn khóa sổ kỳ tháng trước" data-urgency="upcoming" class="pcn-banner hidden">
          <div class="pcn-main">
            <span class="pcn-icon" aria-hidden="true">
              <i id="periodClosingNoticeIcon" class="fa-solid fa-hourglass-half"></i>
            </span>
            <div class="pcn-copy">
              <div class="pcn-title-row">
                <strong id="periodClosingNoticeTitle" class="pcn-title"></strong>
                <span id="periodClosingNoticePill" class="pcn-pill"></span>
              </div>
              <p id="periodClosingNoticeDesc" class="pcn-desc"></p>
            </div>
          </div>
          <div class="pcn-actions">
            <button type="button" id="periodClosingNoticeCtaBtn" class="pcn-cta-btn hidden"
              onclick="openClosingPrevMonthFromNotice()">
              <i id="periodClosingNoticeCtaIcon" class="fa-solid fa-calendar-check" aria-hidden="true"></i>
              <span id="periodClosingNoticeCtaText"></span>
            </button>
            <button type="button" id="periodClosingNoticeDismissBtn" class="pcn-dismiss-btn"
              onclick="dismissPeriodClosingNotice()" aria-label="Ẩn nhắc nhở hôm nay" title="Ẩn nhắc nhở hôm nay">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>
        </section>

        <!-- BỘ LỌC ĐA KỲ BÁO CÁO & THANH ĐIỀU HƯỚNG BẢNG (CÓ THÊM Ô TÌM KIẾM NHÂN SỰ) -->`;

src = replaceOnce(
  src,
  `        </div>

        <!-- BỘ LỌC ĐA KỲ BÁO CÁO & THANH ĐIỀU HƯỚNG BẢNG (CÓ THÊM Ô TÌM KIẾM NHÂN SỰ) -->`,
  htmlBlock,
  'HTML #mainPeriodFilterContainer'
);

const jsBlock = `      renderDashboardStaffPicker(dashboardStaffListCache);
    }

    // === PERIOD_CLOSING_NOTICE_V293_JS ===
    let _pcnMidnightTimer = null;
    let _pcnListenersBound = false;

    function getPeriodClosingNoticeNow() {
      try {
        const ov = window.__periodClosingNoticeNowOverride;
        if (typeof ov === 'function') {
          const val = ov();
          if (val !== undefined && val !== null) return (val instanceof Date) ? val : new Date(val);
        } else if (ov !== undefined && ov !== null) {
          return (ov instanceof Date) ? ov : new Date(ov);
        }
      } catch (e) { }
      return new Date();
    }

    function getVietnamDateParts(nowDate = getPeriodClosingNoticeNow()) {
      const dt = (nowDate instanceof Date && !isNaN(nowDate.getTime())) ? nowDate : new Date();
      try {
        if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
          const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Ho_Chi_Minh',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hourCycle: 'h23'
          }).formatToParts(dt);
          const pick = t => (parts.find(p => p.type === t) || {}).value || '';
          const y = parseInt(pick('year'), 10);
          const m = parseInt(pick('month'), 10);
          const d = parseInt(pick('day'), 10);
          const hh = parseInt(pick('hour'), 10);
          const mi = parseInt(pick('minute'), 10);
          const ss = parseInt(pick('second'), 10);
          if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
            const pad = n => String(n).padStart(2, '0');
            return {
              year: y,
              month: m,
              day: d,
              hour: isNaN(hh) ? 0 : (hh === 24 ? 0 : hh),
              minute: isNaN(mi) ? 0 : mi,
              second: isNaN(ss) ? 0 : ss,
              isoDate: \`\${y}-\${pad(m)}-\${pad(d)}\`
            };
          }
        }
      } catch (e) { }
      const vn = new Date(dt.getTime() + 7 * 3600000);
      const pad = n => String(n).padStart(2, '0');
      const y = vn.getUTCFullYear();
      const m = vn.getUTCMonth() + 1;
      const d = vn.getUTCDate();
      return {
        year: y,
        month: m,
        day: d,
        hour: vn.getUTCHours(),
        minute: vn.getUTCMinutes(),
        second: vn.getUTCSeconds(),
        isoDate: \`\${y}-\${pad(m)}-\${pad(d)}\`
      };
    }

    function getPeriodClosingNoticeAccountKey(user) {
      if (!user) return '';
      const raw = user.id !== undefined && user.id !== null && String(user.id).trim() !== ''
        ? user.id
        : (user.username || '');
      return String(raw).trim().toLowerCase();
    }

    function getPeriodClosingNoticeDismissKey(user, vnIsoDate) {
      const acct = getPeriodClosingNoticeAccountKey(user);
      if (!acct || !vnIsoDate) return '';
      return \`ops_period_notice_dismissed:\${acct}:\${vnIsoDate}\`;
    }

    function isPrevPeriodLockedForNotice(prevMonth, prevYear, vnDay) {
      try {
        const saved = localStorage.getItem(\`ops_period_lock_\${prevYear}_\${prevMonth}\`);
        if (saved === 'true') return true;
        if (saved === 'false') return false;
      } catch (e) { }
      return Number(vnDay) >= 5;
    }

    function getPeriodClosingNoticeState(params = {}) {
      const vn = getVietnamDateParts(params.now || getPeriodClosingNoticeNow());
      const prevMonth = vn.month === 1 ? 12 : (vn.month - 1);
      const prevYear = vn.month === 1 ? (vn.year - 1) : vn.year;
      const pad = n => String(n).padStart(2, '0');
      const prevPeriodLabel = \`\${pad(prevMonth)}/\${prevYear}\`;
      const deadlineShort = \`04/\${pad(vn.month)}\`;
      const lockDateShort = \`05/\${pad(vn.month)}\`;

      const user = Object.prototype.hasOwnProperty.call(params, 'user') ? params.user : currentUser;
      const isPersonalWorkspaceOpen = Boolean(params.isPersonalWorkspaceOpen);
      const isPrevLocked = Object.prototype.hasOwnProperty.call(params, 'isPrevLocked')
        ? Boolean(params.isPrevLocked)
        : isPrevPeriodLockedForNotice(prevMonth, prevYear, vn.day);
      const dismissKey = getPeriodClosingNoticeDismissKey(user, vn.isoDate);
      let isDismissed = false;
      if (Object.prototype.hasOwnProperty.call(params, 'isDismissed')) {
        isDismissed = Boolean(params.isDismissed);
      } else if (dismissKey) {
        try { isDismissed = localStorage.getItem(dismissKey) === '1'; } catch (e) { }
      }

      const base = {
        visible: false,
        reason: '',
        vn,
        prevMonth,
        prevYear,
        prevPeriodValue: \`\${prevMonth}_\${prevYear}\`,
        prevPeriodLabel,
        deadlineShort,
        lockDateShort,
        dismissKey,
        urgency: vn.day === 4 ? 'final' : 'upcoming',
        isFinalDay: vn.day === 4,
        daysLeft: Math.max(0, 5 - vn.day),
        isOversightRole: false,
        isViewingPrevPeriod: false,
        showCta: false,
        ctaLabel: '',
        title: '',
        pillText: '',
        desc: ''
      };

      if (!user) return { ...base, reason: 'no_user' };
      if (vn.day < 1 || vn.day > 4) return { ...base, reason: 'outside_window' };
      if (isPersonalWorkspaceOpen) return { ...base, reason: 'personal_workspace' };
      if (isPrevLocked) return { ...base, reason: 'prev_locked' };
      if (isDismissed) return { ...base, reason: 'dismissed' };

      const selM = Number(params.selectedMonth !== undefined ? params.selectedMonth : currentSelectedMonth);
      const selY = Number(params.selectedYear !== undefined ? params.selectedYear : currentSelectedYear);
      const isViewingPrevPeriod = (selM === prevMonth && selY === prevYear);
      const isOversightRole = Boolean(typeof isDirectorOrAdmin === 'function' && isDirectorOrAdmin(user.role, user.username));
      const isFinalDay = vn.day === 4;
      const daysLeft = 5 - vn.day;
      const pillText = isFinalDay ? 'Hạn cuối hôm nay' : \`Còn \${daysLeft} ngày\`;

      let title = '';
      let desc = '';
      let showCta = false;
      let ctaLabel = '';

      if (!isViewingPrevPeriod) {
        title = isFinalDay
          ? \`Hạn cuối hôm nay · Kỳ \${prevPeriodLabel}\`
          : \`Kỳ \${prevPeriodLabel} sắp khóa sổ\`;
        if (isFinalDay) {
          desc = isOversightRole
            ? \`Sổ kỳ \${prevPeriodLabel} tự động khóa lúc 00:00 ngày \${lockDateShort}. Vui lòng rà soát số liệu tổng hợp trong ngày \${deadlineShort}.\`
            : \`Sổ kỳ \${prevPeriodLabel} tự động khóa lúc 00:00 ngày \${lockDateShort}. Vui lòng hoàn tất và lưu báo cáo trong ngày \${deadlineShort}.\`;
        } else {
          desc = isOversightRole
            ? \`Sổ kỳ \${prevPeriodLabel} mở đến hết ngày \${deadlineShort} (tự khóa lúc 00:00 ngày \${lockDateShort}). Vui lòng rà soát số liệu kỳ này trước hạn.\`
            : \`Sổ kỳ \${prevPeriodLabel} mở đến hết ngày \${deadlineShort} (tự khóa lúc 00:00 ngày \${lockDateShort}). Vui lòng hoàn tất báo cáo trước hạn.\`;
        }
        showCta = true;
        ctaLabel = isOversightRole ? \`Rà soát kỳ \${prevPeriodLabel}\` : \`Mở kỳ \${prevPeriodLabel}\`;
      } else {
        title = isFinalDay
          ? \`Kỳ \${prevPeriodLabel} · Hạn cuối hôm nay\`
          : \`Kỳ \${prevPeriodLabel} · Hạn cập nhật \${deadlineShort}\`;
        if (isFinalDay) {
          desc = isOversightRole
            ? \`Đang mở kỳ tháng cũ. Hoàn tất rà soát số liệu tổng hợp trước 00:00 ngày \${lockDateShort}.\`
            : \`Đang mở kỳ tháng cũ. Hoàn tất và lưu báo cáo còn thiếu trước 00:00 ngày \${lockDateShort}.\`;
        } else {
          desc = isOversightRole
            ? \`Đang mở kỳ tháng cũ. Kiểm tra số liệu tổng hợp kỳ này trước 00:00 ngày \${lockDateShort}.\`
            : \`Đang mở kỳ tháng cũ. Kiểm tra và lưu các báo cáo còn thiếu trước 00:00 ngày \${lockDateShort}.\`;
        }
        showCta = false;
      }

      return {
        ...base,
        visible: true,
        reason: 'active',
        isOversightRole,
        isViewingPrevPeriod,
        showCta,
        ctaLabel,
        title,
        pillText,
        desc
      };
    }

    function handlePeriodClosingNoticeClockTick() {
      const state = refreshPeriodClosingNotice({ bindLifecycle: false });
      if (!currentUser) return state;
      if (state && state.vn && state.vn.day >= 5) {
        const isViewingPrev = Number(currentSelectedMonth) === state.prevMonth && Number(currentSelectedYear) === state.prevYear;
        if (isViewingPrev) {
          let saved = null;
          try { saved = localStorage.getItem(\`ops_period_lock_\${state.prevYear}_\${state.prevMonth}\`); } catch (e) { }
          if (saved === null && !currentPeriodLocked && typeof updatePeriodLockUI === 'function') {
            updatePeriodLockUI(true);
          }
        }
      }
      schedulePeriodClosingNoticeMidnightTimer();
      return state;
    }

    function schedulePeriodClosingNoticeMidnightTimer() {
      if (_pcnMidnightTimer) {
        clearTimeout(_pcnMidnightTimer);
        _pcnMidnightTimer = null;
      }
      if (!currentUser) return;
      const vn = getVietnamDateParts(getPeriodClosingNoticeNow());
      const elapsedSec = (vn.hour * 3600) + (vn.minute * 60) + vn.second;
      const delayMs = Math.max(1000, ((24 * 3600) - elapsedSec) * 1000 + 250);
      _pcnMidnightTimer = setTimeout(() => {
        _pcnMidnightTimer = null;
        handlePeriodClosingNoticeClockTick();
      }, delayMs);
    }

    function _onPeriodClosingNoticeVisibilityOrPageShow() {
      if (document.hidden) return;
      refreshPeriodClosingNotice({ bindLifecycle: false });
      schedulePeriodClosingNoticeMidnightTimer();
    }

    function _onPeriodClosingNoticeStorageSync(e) {
      if (!e || !e.key) return;
      if (e.key.startsWith('ops_period_lock_') || e.key.startsWith('ops_period_notice_dismissed:')) {
        refreshPeriodClosingNotice({ bindLifecycle: false });
      }
    }

    function ensurePeriodClosingNoticeListeners() {
      if (_pcnListenersBound) return;
      _pcnListenersBound = true;
      document.addEventListener('visibilitychange', _onPeriodClosingNoticeVisibilityOrPageShow);
      window.addEventListener('pageshow', _onPeriodClosingNoticeVisibilityOrPageShow);
      window.addEventListener('storage', _onPeriodClosingNoticeStorageSync);
    }

    function refreshPeriodClosingNotice(opts = {}) {
      const banner = document.getElementById('periodClosingNoticeBanner');
      const pwPage = document.getElementById('personalWorkspacePageView');
      const isPersonalWorkspaceOpen = Boolean(pwPage && !pwPage.classList.contains('hidden'));
      const state = getPeriodClosingNoticeState({
        now: opts.now || getPeriodClosingNoticeNow(),
        selectedMonth: opts.selectedMonth !== undefined ? opts.selectedMonth : currentSelectedMonth,
        selectedYear: opts.selectedYear !== undefined ? opts.selectedYear : currentSelectedYear,
        user: Object.prototype.hasOwnProperty.call(opts, 'user') ? opts.user : currentUser,
        isPersonalWorkspaceOpen
      });

      if (banner) {
        if (!state.visible) {
          banner.classList.add('hidden');
          banner.classList.remove('pcn-has-cta');
          banner.setAttribute('aria-hidden', 'true');
          banner.dataset.urgency = state.urgency || 'upcoming';
          banner.dataset.prevPeriod = state.prevPeriodValue || '';
          banner.dataset.vnDate = state.vn ? state.vn.isoDate : '';
        } else {
          const iconEl = document.getElementById('periodClosingNoticeIcon');
          const titleEl = document.getElementById('periodClosingNoticeTitle');
          const pillEl = document.getElementById('periodClosingNoticePill');
          const descEl = document.getElementById('periodClosingNoticeDesc');
          const ctaBtn = document.getElementById('periodClosingNoticeCtaBtn');
          const ctaIcon = document.getElementById('periodClosingNoticeCtaIcon');
          const ctaText = document.getElementById('periodClosingNoticeCtaText');

          banner.dataset.urgency = state.urgency;
          banner.dataset.prevPeriod = state.prevPeriodValue;
          banner.dataset.vnDate = state.vn.isoDate;
          banner.removeAttribute('aria-hidden');

          if (iconEl) {
            iconEl.className = state.isFinalDay ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-hourglass-half';
          }
          if (titleEl && titleEl.textContent !== state.title) titleEl.textContent = state.title;
          if (pillEl && pillEl.textContent !== state.pillText) pillEl.textContent = state.pillText;
          if (descEl && descEl.textContent !== state.desc) descEl.textContent = state.desc;

          if (ctaBtn && ctaText) {
            if (state.showCta && state.ctaLabel) {
              ctaText.textContent = state.ctaLabel;
              if (ctaIcon) {
                ctaIcon.className = state.isOversightRole ? 'fa-solid fa-magnifying-glass-chart' : 'fa-solid fa-calendar-check';
              }
              ctaBtn.classList.remove('hidden');
              banner.classList.add('pcn-has-cta');
            } else {
              ctaBtn.classList.add('hidden');
              banner.classList.remove('pcn-has-cta');
            }
          }
          banner.classList.remove('hidden');
        }
      }

      if (opts.bindLifecycle !== false && currentUser) {
        ensurePeriodClosingNoticeListeners();
        schedulePeriodClosingNoticeMidnightTimer();
      }
      return state;
    }

    function openClosingPrevMonthFromNotice() {
      const state = getPeriodClosingNoticeState();
      if (!state.visible || state.isViewingPrevPeriod) {
        refreshPeriodClosingNotice({ bindLifecycle: false });
        return false;
      }
      const select = document.getElementById('reportPeriodSelect');
      if (!select) return false;
      const targetVal = state.prevPeriodValue;
      let hasOption = Array.from(select.options || []).some(o => o.value === targetVal);
      if (!hasOption) {
        const pad = n => String(n).padStart(2, '0');
        const opt = document.createElement('option');
        opt.value = targetVal;
        opt.textContent = \`Tháng \${pad(state.prevMonth)} / \${state.prevYear} (Mở đến hết ngày 04)\`;
        opt.dataset.locked = 'false';
        if (select.options.length > 0 && select.options[0].value !== targetVal) {
          select.insertBefore(opt, select.options[1] || null);
        } else {
          select.appendChild(opt);
        }
      }
      if (select.value !== targetVal) {
        select.value = targetVal;
      }
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }

    function dismissPeriodClosingNotice() {
      const vn = getVietnamDateParts(getPeriodClosingNoticeNow());
      const key = getPeriodClosingNoticeDismissKey(currentUser, vn.isoDate);
      if (key) {
        try { localStorage.setItem(key, '1'); } catch (e) { }
      }
      const banner = document.getElementById('periodClosingNoticeBanner');
      if (banner) {
        banner.classList.add('hidden');
        banner.classList.remove('pcn-has-cta');
        banner.setAttribute('aria-hidden', 'true');
      }
    }

    function disposePeriodClosingNotice() {
      if (_pcnMidnightTimer) {
        clearTimeout(_pcnMidnightTimer);
        _pcnMidnightTimer = null;
      }
      if (_pcnListenersBound) {
        document.removeEventListener('visibilitychange', _onPeriodClosingNoticeVisibilityOrPageShow);
        window.removeEventListener('pageshow', _onPeriodClosingNoticeVisibilityOrPageShow);
        window.removeEventListener('storage', _onPeriodClosingNoticeStorageSync);
        _pcnListenersBound = false;
      }
      const banner = document.getElementById('periodClosingNoticeBanner');
      if (banner) {
        banner.classList.add('hidden');
        banner.classList.remove('pcn-has-cta');
        banner.setAttribute('aria-hidden', 'true');
        delete banner.dataset.prevPeriod;
        delete banner.dataset.vnDate;
      }
    }

    function populatePeriodDropdown(periods) {`;

src = replaceOnce(
  src,
  `      renderDashboardStaffPicker(dashboardStaffListCache);
    }

    function populatePeriodDropdown(periods) {`,
  jsBlock,
  'JS populatePeriodDropdown anchor'
);

// Hook 1: updatePeriodLockUI
src = replaceOnce(
  src,
  `      const btnAssign = document.getElementById('btnAdminAssign');
      if (btnAssign) {
        if (isLocked) {
          btnAssign.classList.add('opacity-50');
        } else {
          btnAssign.classList.remove('opacity-50');
        }
      }
    }

    function openPeriodLockModal() {`,
  `      const btnAssign = document.getElementById('btnAdminAssign');
      if (btnAssign) {
        if (isLocked) {
          btnAssign.classList.add('opacity-50');
        } else {
          btnAssign.classList.remove('opacity-50');
        }
      }
      if (typeof refreshPeriodClosingNotice === 'function') {
        refreshPeriodClosingNotice({ bindLifecycle: false });
      }
    }

    function openPeriodLockModal() {`,
  'Hook updatePeriodLockUI'
);

// Hook 2: onPeriodChange
src = replaceOnce(
  src,
  `      currentPeriodLocked = (savedLock !== null) ? (savedLock === "true") : (selOpt ? (selOpt.dataset.locked === "true") : false);
      updatePeriodLockUI(currentPeriodLocked);

      const now = new Date();`,
  `      currentPeriodLocked = (savedLock !== null) ? (savedLock === "true") : (selOpt ? (selOpt.dataset.locked === "true") : false);
      updatePeriodLockUI(currentPeriodLocked);
      if (typeof refreshPeriodClosingNotice === 'function') {
        refreshPeriodClosingNotice({ bindLifecycle: false });
      }

      const now = new Date();`,
  'Hook onPeriodChange'
);

// Hook 3: initMainDashboard pre-render
src = replaceOnce(
  src,
  `      ensurePeriodDropdownPopulated();
      setupRoleControls();
      ensureMatrixUserScrollTracker();`,
  `      ensurePeriodDropdownPopulated();
      setupRoleControls();
      if (typeof refreshPeriodClosingNotice === 'function') {
        refreshPeriodClosingNotice({ bindLifecycle: false });
      }
      ensureMatrixUserScrollTracker();`,
  'Hook initMainDashboard'
);

// Hook 4: runDeferredPostEntry
src = replaceOnce(
  src,
  `        try { showPersonalTaskReminderOnLogin(); } catch (e) { console.warn("Lỗi showPersonalTaskReminderOnLogin:", e); }
        try { preloadAdminDataInBackground(); } catch (e) { }`,
  `        try { showPersonalTaskReminderOnLogin(); } catch (e) { console.warn("Lỗi showPersonalTaskReminderOnLogin:", e); }
        try { if (typeof refreshPeriodClosingNotice === 'function') refreshPeriodClosingNotice({ bindLifecycle: true }); } catch (e) { console.warn("Lỗi refreshPeriodClosingNotice:", e); }
        try { preloadAdminDataInBackground(); } catch (e) { }`,
  'Hook runDeferredPostEntry'
);

// Hook 5: stopDashboardBackgroundSync
src = replaceOnce(
  src,
  `      if (typeof stopLoginHistoryLivePolling === 'function') {
        try { stopLoginHistoryLivePolling(); } catch (e) { }
      }`,
  `      if (typeof stopLoginHistoryLivePolling === 'function') {
        try { stopLoginHistoryLivePolling(); } catch (e) { }
      }
      if (typeof disposePeriodClosingNotice === 'function') {
        try { disposePeriodClosingNotice(); } catch (e) { }
      }`,
  'Hook stopDashboardBackgroundSync'
);

// Hook 6a: openPersonalWorkspacePage
src = replaceOnce(
  src,
  `      renderPersonalWorkspaceUI();
      updatePersonalWorkspaceEntryCardStats();
    }

    function closePersonalWorkspacePage() {`,
  `      renderPersonalWorkspaceUI();
      updatePersonalWorkspaceEntryCardStats();
      if (typeof refreshPeriodClosingNotice === 'function') {
        refreshPeriodClosingNotice({ bindLifecycle: false });
      }
    }

    function closePersonalWorkspacePage() {`,
  'Hook openPersonalWorkspacePage'
);

// Hook 6b: closePersonalWorkspacePage
src = replaceOnce(
  src,
  `      updatePersonalWorkspaceEntryCardStats();

      const savedScrollPosition = pwMainWorkspaceScrollPosition;`,
  `      updatePersonalWorkspaceEntryCardStats();
      if (typeof refreshPeriodClosingNotice === 'function') {
        refreshPeriodClosingNotice({ bindLifecycle: false });
      }

      const savedScrollPosition = pwMainWorkspaceScrollPosition;`,
  'Hook closePersonalWorkspacePage'
);

// Hook 7: handleLogout
src = replaceOnce(
  src,
  `    function handleLogout() {
      if (typeof exitLoginThemePreview === 'function') exitLoginThemePreview(true);
      if (typeof stopDashboardBackgroundSync === 'function') {
        stopDashboardBackgroundSync();
      }`,
  `    function handleLogout() {
      if (typeof exitLoginThemePreview === 'function') exitLoginThemePreview(true);
      if (typeof disposePeriodClosingNotice === 'function') {
        try { disposePeriodClosingNotice(); } catch (e) { }
      }
      if (typeof stopDashboardBackgroundSync === 'function') {
        stopDashboardBackgroundSync();
      }`,
  'Hook handleLogout'
);

fs.writeFileSync(INDEX_PATH, src, 'utf8');
console.log('Successfully patched index.html with Month-End Closing Notice (v293).');
