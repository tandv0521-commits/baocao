'use strict';
const fs = require('fs');
const path = require('path');

const INDEX_PATH = path.join(__dirname, '..', 'index.html');
let src = fs.readFileSync(INDEX_PATH, 'utf8');
const eol = src.includes('\r\n') ? '\r\n' : '\n';

if (src.includes('YESTERDAY_CROSS_MONTH_V294')) {
  console.error('index.html already contains YESTERDAY_CROSS_MONTH_V294 marker. Aborting duplicate patch.');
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

// 1. Update v293 midnight/visibility hooks so date nav buttons stay fresh across midnight & reset anchor on logout
src = replaceOnce(
  src,
  `      schedulePeriodClosingNoticeMidnightTimer();
      return state;
    }`,
  `      if (typeof updateDateNavButtons === 'function') {
        try { updateDateNavButtons(true); } catch (e) { }
      }
      schedulePeriodClosingNoticeMidnightTimer();
      return state;
    }`,
  'Hook handlePeriodClosingNoticeClockTick'
);

src = replaceOnce(
  src,
  `    function _onPeriodClosingNoticeVisibilityOrPageShow() {
      if (document.hidden) return;
      refreshPeriodClosingNotice({ bindLifecycle: false });
      schedulePeriodClosingNoticeMidnightTimer();
    }`,
  `    function _onPeriodClosingNoticeVisibilityOrPageShow() {
      if (document.hidden) return;
      refreshPeriodClosingNotice({ bindLifecycle: false });
      if (typeof updateDateNavButtons === 'function') {
        try { updateDateNavButtons(true); } catch (e) { }
      }
      schedulePeriodClosingNoticeMidnightTimer();
    }`,
  'Hook _onPeriodClosingNoticeVisibilityOrPageShow'
);

// 2. Extend onPeriodChange(opts = null) to support { navTarget }
src = replaceOnce(
  src,
  `    function onPeriodChange() {
      const select = document.getElementById('reportPeriodSelect');
      if (!select) return;
      const parts = select.value.split('_');
      currentSelectedMonth = parseInt(parts[0], 10);
      currentSelectedYear = parseInt(parts[1], 10);

      const selOpt = select.options[select.selectedIndex];
      const savedLock = localStorage.getItem(\`ops_period_lock_\${currentSelectedYear}_\${currentSelectedMonth}\`);
      currentPeriodLocked = (savedLock !== null) ? (savedLock === "true") : (selOpt ? (selOpt.dataset.locked === "true") : false);
      updatePeriodLockUI(currentPeriodLocked);
      if (typeof refreshPeriodClosingNotice === 'function') {
        refreshPeriodClosingNotice({ bindLifecycle: false });
      }

      const now = new Date();
      if (currentSelectedMonth === (now.getMonth() + 1) && currentSelectedYear === now.getFullYear()) {
        document.getElementById('modalEntryDate').value = now.toISOString().split('T')[0];
      } else {
        const mStr = (currentSelectedMonth < 10 ? '0' : '') + currentSelectedMonth;
        document.getElementById('modalEntryDate').value = \`\${currentSelectedYear}-\${mStr}-01\`;
      }

      if (typeof invalidateMatrixSyncContext === 'function') {
        invalidateMatrixSyncContext();
      }
      _matrixPeriodFetchToken++;
      schedulePeriodDefaultNavIntent(currentSelectedYear, currentSelectedMonth);
      fullPeriodMatrixCache = null;
      loadMatrixData(false);
    }`,
  `    function onPeriodChange(opts = null) {
      const navTarget = (opts && typeof opts === 'object' && !(typeof Event !== 'undefined' && opts instanceof Event) && opts.navTarget)
        ? opts.navTarget
        : null;
      const select = document.getElementById('reportPeriodSelect');
      if (!select) return;
      const parts = select.value.split('_');
      currentSelectedMonth = parseInt(parts[0], 10);
      currentSelectedYear = parseInt(parts[1], 10);

      if (typeof _matrixCrossMonthAnchor !== 'undefined') {
        _matrixCrossMonthAnchor = (navTarget && navTarget.crossMonthAnchor) ? navTarget.crossMonthAnchor : null;
      }

      if (navTarget && typeof isDirectorDashboardInitial !== 'undefined' && isDirectorDashboardInitial) {
        isDirectorDashboardInitial = false;
        const tableContainer = document.getElementById('tableScrollContainer');
        if (tableContainer) tableContainer.classList.remove('hidden');
      }

      const selOpt = select.options[select.selectedIndex];
      const savedLock = localStorage.getItem(\`ops_period_lock_\${currentSelectedYear}_\${currentSelectedMonth}\`);
      currentPeriodLocked = (savedLock !== null) ? (savedLock === "true") : (selOpt ? (selOpt.dataset.locked === "true") : false);
      updatePeriodLockUI(currentPeriodLocked);
      if (typeof refreshPeriodClosingNotice === 'function') {
        refreshPeriodClosingNotice({ bindLifecycle: false });
      }

      const vnNow = (typeof getVietnamDateParts === 'function')
        ? getVietnamDateParts()
        : (() => {
            const d = new Date();
            return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
          })();
      if (currentSelectedMonth === vnNow.month && currentSelectedYear === vnNow.year) {
        const pad = n => String(n).padStart(2, '0');
        document.getElementById('modalEntryDate').value = \`\${vnNow.year}-\${pad(vnNow.month)}-\${pad(vnNow.day)}\`;
      } else {
        const mStr = (currentSelectedMonth < 10 ? '0' : '') + currentSelectedMonth;
        document.getElementById('modalEntryDate').value = \`\${currentSelectedYear}-\${mStr}-01\`;
      }

      if (typeof invalidateMatrixSyncContext === 'function') {
        invalidateMatrixSyncContext();
      }
      _matrixPeriodFetchToken++;
      schedulePeriodDefaultNavIntent(currentSelectedYear, currentSelectedMonth, navTarget);
      fullPeriodMatrixCache = null;
      loadMatrixData(false);
    }`,
  'onPeriodChange(opts)'
);

// 3. Extend Matrix Nav Intent & wakeMatrixDefaultNavigation
src = replaceOnce(
  src,
  `    let _matrixAutoRaf = 0;
    let _matrixAutoCleanup = null;

    function matrixPeriodKey(y, m) {
      return Number(y) + '_' + Number(m);
    }

    function hasValidMatrixDefaultNav() {
      const p = _matrixPendingNavIntent;
      return Boolean(
        p &&
        p.type === 'period_default' &&
        p.gen === _matrixNavGeneration &&
        !_matrixUserManuallyScrolled &&
        matrixPeriodKey(p.year, p.month) === matrixPeriodKey(currentSelectedYear, currentSelectedMonth)
      );
    }`,
  `    let _matrixAutoRaf = 0;
    let _matrixAutoCleanup = null;
    let _matrixCrossMonthAnchor = null;

    function matrixPeriodKey(y, m) {
      return Number(y) + '_' + Number(m);
    }

    function hasValidMatrixDefaultNav() {
      const p = _matrixPendingNavIntent;
      return Boolean(
        p &&
        (p.type === 'period_default' || p.type === 'date_target') &&
        p.gen === _matrixNavGeneration &&
        !_matrixUserManuallyScrolled &&
        matrixPeriodKey(p.year, p.month) === matrixPeriodKey(currentSelectedYear, currentSelectedMonth)
      );
    }`,
  'hasValidMatrixDefaultNav'
);

src = replaceOnce(
  src,
  `    function schedulePeriodDefaultNavIntent(year, month) {
      cancelPendingMatrixAutoScroll(true);
      _matrixNavGeneration++;
      _matrixUserManuallyScrolled = false;
      _matrixPendingNavIntent = {
        type: 'period_default',
        year: Number(year),
        month: Number(month),
        gen: _matrixNavGeneration,
        phase: 'waiting',
        signature: '',
        placedDay: null
      };
    }`,
  `    function schedulePeriodDefaultNavIntent(year, month, navOptions = null) {
      cancelPendingMatrixAutoScroll(true);
      _matrixNavGeneration++;
      _matrixUserManuallyScrolled = false;
      const hasTargetDay = Boolean(navOptions && Number(navOptions.day) >= 1);
      _matrixPendingNavIntent = {
        type: hasTargetDay ? 'date_target' : 'period_default',
        year: Number(year),
        month: Number(month),
        targetDay: hasTargetDay ? Number(navOptions.day) : null,
        button: (navOptions && navOptions.button) ? String(navOptions.button) : 'other',
        toastMessage: (navOptions && navOptions.toastMessage) ? String(navOptions.toastMessage) : '',
        didPulse: false,
        didToast: false,
        gen: _matrixNavGeneration,
        phase: 'waiting',
        signature: '',
        placedDay: null
      };
    }`,
  'schedulePeriodDefaultNavIntent'
);

src = replaceOnce(
  src,
  `    function measureMatrixDefaultNav(p) {
      const c = document.getElementById('tableScrollContainer');
      if (
        !c ||
        c.isConnected === false ||
        document.readyState === 'loading' ||
        document.visibilityState === 'hidden' ||
        (typeof isDirectorDashboardInitial !== 'undefined' && isDirectorDashboardInitial) ||
        c.dataset.matrixRowsReady !== '1' ||
        c.dataset.matrixPeriod !== matrixPeriodKey(p.year, p.month) ||
        c.clientWidth <= 0 ||
        c.clientHeight <= 0
      ) {
        return null;
      }
      if (typeof getComputedStyle === 'function' && getComputedStyle(c).visibility !== 'visible') {
        return null;
      }

      const now = new Date();
      const isTodayPeriod = (p.year === now.getFullYear()) && (p.month === (now.getMonth() + 1));
      const day = isTodayPeriod ? now.getDate() : 1;`,
  `    function measureMatrixDefaultNav(p) {
      const c = document.getElementById('tableScrollContainer');
      const blockedByDirectorInitial = (p.type !== 'date_target') && (typeof isDirectorDashboardInitial !== 'undefined' && isDirectorDashboardInitial);
      if (
        !c ||
        c.isConnected === false ||
        document.readyState === 'loading' ||
        document.visibilityState === 'hidden' ||
        blockedByDirectorInitial ||
        c.dataset.matrixRowsReady !== '1' ||
        c.dataset.matrixPeriod !== matrixPeriodKey(p.year, p.month) ||
        c.clientWidth <= 0 ||
        c.clientHeight <= 0
      ) {
        return null;
      }
      if (typeof getComputedStyle === 'function' && getComputedStyle(c).visibility !== 'visible') {
        return null;
      }

      const vnNow = (typeof getVietnamDateParts === 'function')
        ? getVietnamDateParts()
        : (() => {
            const d = new Date();
            return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
          })();
      const isTodayPeriod = (Number(p.year) === vnNow.year) && (Number(p.month) === vnNow.month);
      const day = (p.type === 'date_target' && Number(p.targetDay) >= 1)
        ? Number(p.targetDay)
        : (isTodayPeriod ? vnNow.day : 1);`,
  'measureMatrixDefaultNav'
);

src = replaceOnce(
  src,
  `      return { c, day, isTodayPeriod, target, signature };`,
  `      return { c, day, isTodayPeriod, button: p.button || (isTodayPeriod ? 'today' : 'other'), target, signature };`,
  'measureMatrixDefaultNav return'
);

src = replaceOnce(
  src,
  `        p.phase = 'positioned';
        if (p.placedDay !== g.day) {
          currentNavActiveDay = g.day;
          setActiveDateNavButton(g.isTodayPeriod ? 'today' : 'other');
          p.placedDay = g.day;
        }`,
  `        p.phase = 'positioned';
        if (p.placedDay !== g.day) {
          currentNavActiveDay = g.day;
          setActiveDateNavButton(p.type === 'date_target' ? g.button : (g.isTodayPeriod ? 'today' : 'other'));
          p.placedDay = g.day;
          if (typeof updateDateNavButtons === 'function') {
            updateDateNavButtons(true);
          }
        }
        if (p.type === 'date_target') {
          if (!p.didPulse && typeof highlightColumnPulse === 'function') {
            p.didPulse = true;
            highlightColumnPulse(g.day);
          }
          if (!p.didToast && p.toastMessage && typeof showToast === 'function') {
            p.didToast = true;
            showToast(p.toastMessage);
          }
        }`,
  'wakeMatrixDefaultNavigation placement'
);

// 4. Replace scrollColumnToCenter active-button sync, updateDateNavButtons, scrollToYesterday, scrollToToday, scrollToStartOfMonth with v294 cross-month helpers
src = replaceOnce(
  src,
  `      // Tự động đồng bộ trạng thái nút điều hướng ngày
      const now = new Date();
      const isCurrentPeriod = (Number(currentSelectedMonth) === (now.getMonth() + 1)) && (Number(currentSelectedYear) === now.getFullYear());
      if (isCurrentPeriod) {
        const todayDayNum = now.getDate();
        if (Number(colIndex) === todayDayNum) {
          setActiveDateNavButton('today');
        } else if (Number(colIndex) === todayDayNum - 1) {
          setActiveDateNavButton('yesterday');
        } else if (Number(colIndex) === todayDayNum + 1) {
          setActiveDateNavButton('tomorrow');
        } else {
          setActiveDateNavButton('other');
        }
      }

      highlightColumnPulse(colIndex);
    }

    function scrollToDayColumn(colIndex, smooth = true) {
      scrollColumnToCenter(colIndex, smooth);
    }

    function updateDateNavButtons(preserveActiveState = false) {
      const now = new Date();
      const isCurrentPeriod = (Number(currentSelectedMonth) === (now.getMonth() + 1)) && (Number(currentSelectedYear) === now.getFullYear());

      const btnYesterday = document.getElementById('btnScrollYesterday');
      const btnToday = document.getElementById('btnScrollToday');
      const lblYesterday = document.getElementById('labelScrollYesterday');
      const lblToday = document.getElementById('labelScrollToday');

      if (!btnYesterday || !btnToday) return;

      if (isCurrentPeriod) {
        const todayNum = now.getDate();
        const yesterdayNum = todayNum - 1;

        if (lblYesterday) {
          const yStr = yesterdayNum >= 1 ? (yesterdayNum < 10 ? '0' + yesterdayNum : yesterdayNum) : '';
          lblYesterday.innerHTML = \`Hôm qua \${yStr ? '<span class="max-md:hidden md:inline text-[10px] opacity-75 font-num">(' + yStr + ')</span>' : ''}\`;
        }
        btnYesterday.removeAttribute('data-tooltip');

        if (lblToday) {
          const tStr = (todayNum < 10 ? '0' + todayNum : todayNum);
          lblToday.innerHTML = \`Hôm nay <span class="max-md:hidden md:inline text-[10px] opacity-90 font-num">(\${tStr})</span>\`;
        }
        btnToday.removeAttribute('data-tooltip');

        if (!preserveActiveState) {
          setActiveDateNavButton('today');
        }
      } else {
        if (lblYesterday) lblYesterday.innerText = \`Đầu tháng\`;
        if (lblToday) lblToday.innerText = \`Về hôm nay\`;
        btnYesterday.removeAttribute('data-tooltip');
        btnToday.removeAttribute('data-tooltip');
        if (!preserveActiveState) {
          setActiveDateNavButton('other');
        }
      }
    }`,
  `      // Tự động đồng bộ trạng thái nút điều hướng ngày (hỗ trợ cả cột Hôm qua / Cuối tháng xuyên kỳ)
      const vnToday = getNavVietnamTodayParts();
      const vnYesterday = shiftVietnamCalendarDate(vnToday, -1);
      const selY = Number(currentSelectedYear);
      const selM = Number(currentSelectedMonth);
      const colDay = Number(colIndex);
      const isTodayCol = (selY === vnToday.year && selM === vnToday.month && colDay === vnToday.day);
      const isYesterdayCol = (selY === vnYesterday.year && selM === vnYesterday.month && colDay === vnYesterday.day);
      const isAnchorCol = Boolean(
        _matrixCrossMonthAnchor &&
        selY === Number(_matrixCrossMonthAnchor.year) &&
        selM === Number(_matrixCrossMonthAnchor.month) &&
        colDay === Number(_matrixCrossMonthAnchor.day)
      );

      if (!isAnchorCol && _matrixCrossMonthAnchor) {
        _matrixCrossMonthAnchor = null;
      }

      if (isTodayCol) {
        setActiveDateNavButton('today');
      } else if (isYesterdayCol || isAnchorCol) {
        setActiveDateNavButton('yesterday');
      } else {
        setActiveDateNavButton('other');
      }
      updateDateNavButtons(true);

      highlightColumnPulse(colIndex);
    }

    function scrollToDayColumn(colIndex, smooth = true) {
      scrollColumnToCenter(colIndex, smooth);
    }

    // === YESTERDAY_CROSS_MONTH_V294 ===
    function getNavVietnamTodayParts() {
      if (typeof getVietnamDateParts === 'function') {
        return getVietnamDateParts();
      }
      const d = new Date();
      const pad = n => String(n).padStart(2, '0');
      return {
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        day: d.getDate(),
        hour: d.getHours(),
        minute: d.getMinutes(),
        second: d.getSeconds(),
        isoDate: \`\${d.getFullYear()}-\${pad(d.getMonth() + 1)}-\${pad(d.getDate())}\`
      };
    }

    function shiftVietnamCalendarDate(vnParts, deltaDays) {
      const utc = new Date(Date.UTC(Number(vnParts.year), Number(vnParts.month) - 1, Number(vnParts.day) + Number(deltaDays || 0)));
      return {
        year: utc.getUTCFullYear(),
        month: utc.getUTCMonth() + 1,
        day: utc.getUTCDate()
      };
    }

    function ensurePeriodSelectOption(month, year, vnToday = getNavVietnamTodayParts()) {
      const select = document.getElementById('reportPeriodSelect');
      if (!select) return null;
      const m = Number(month);
      const y = Number(year);
      const targetVal = \`\${m}_\${y}\`;
      const existing = Array.from(select.options || []).find(o => o.value === targetVal);
      if (existing) return existing;

      const pad = n => String(n).padStart(2, '0');
      const curM = Number(vnToday.month);
      const curY = Number(vnToday.year);
      const curDay = Number(vnToday.day);
      const isCurrent = (y === curY && m === curM);
      const isPrevMonth = (y === curY && m === curM - 1) || (curM === 1 && y === curY - 1 && m === 12);

      let savedLock = null;
      try { savedLock = localStorage.getItem(\`ops_period_lock_\${y}_\${m}\`); } catch (e) { }

      let effectiveLock = true;
      let labelSuffix = '';
      if (isCurrent) {
        effectiveLock = (savedLock !== null) ? (savedLock === 'true') : false;
        labelSuffix = ' (Hiện tại)';
      } else if (isPrevMonth) {
        effectiveLock = (savedLock !== null) ? (savedLock === 'true') : (curDay >= 5);
        if (curDay < 5 && !effectiveLock) {
          labelSuffix = ' (Mở đến hết ngày 04)';
        }
      } else {
        effectiveLock = (savedLock !== null) ? (savedLock === 'true') : true;
      }

      const opt = document.createElement('option');
      opt.value = targetVal;
      opt.textContent = \`Tháng \${pad(m)} / \${y}\${labelSuffix}\`;
      opt.dataset.locked = effectiveLock ? 'true' : 'false';

      // Chèn đúng thứ tự giảm dần theo kỳ
      const optionsArr = Array.from(select.options || []);
      const insertBeforeOpt = optionsArr.find(o => {
        const parts = String(o.value || '').split('_');
        const oy = parseInt(parts[1], 10);
        const om = parseInt(parts[0], 10);
        if (isNaN(oy) || isNaN(om)) return false;
        return (y > oy) || (y === oy && m > om);
      });
      if (insertBeforeOpt) {
        select.insertBefore(opt, insertBeforeOpt);
      } else {
        select.appendChild(opt);
      }
      return opt;
    }

    function resolveYesterdayNavAction() {
      const today = getNavVietnamTodayParts();
      const yesterday = shiftVietnamCalendarDate(today, -1);
      const pad = n => String(n).padStart(2, '0');
      const selY = Number(currentSelectedYear) || today.year;
      const selM = Number(currentSelectedMonth) || today.month;
      const isCurrentPeriod = (selY === today.year && selM === today.month);
      const isCrossMonthYesterday = (yesterday.month !== today.month || yesterday.year !== today.year);

      let target = yesterday;
      let desktopText = 'Hôm qua';
      let desktopTag = '';
      let mobileText = 'Hôm qua';
      let toastMessage = '';
      let crossMonthAnchor = null;

      const anchorValid = Boolean(
        _matrixCrossMonthAnchor &&
        Number(_matrixCrossMonthAnchor.year) === selY &&
        Number(_matrixCrossMonthAnchor.month) === selM
      );

      if (isCurrentPeriod) {
        if (today.day === 1) {
          target = yesterday;
          desktopTag = \`\${pad(target.day)}/\${pad(target.month)}\`;
          crossMonthAnchor = null;
          toastMessage = \`Đang xem ngày \${pad(target.day)}/\${pad(target.month)}/\${target.year}\`;
        } else if (Number(currentNavActiveDay) === yesterday.day) {
          const stepBack = shiftVietnamCalendarDate({ year: selY, month: selM, day: Number(currentNavActiveDay) }, -1);
          target = stepBack;
          if (stepBack.month !== selM || stepBack.year !== selY) {
            desktopText = 'Lùi 1 ngày';
            mobileText = 'Lùi 1 ngày';
            desktopTag = \`\${pad(target.day)}/\${pad(target.month)}\`;
            crossMonthAnchor = stepBack;
            toastMessage = \`Đang xem ngày \${pad(target.day)}/\${pad(target.month)}/\${target.year}\`;
          } else {
            desktopText = 'Hôm qua';
            mobileText = 'Hôm qua';
            desktopTag = \`\${pad(target.day)}\`;
            crossMonthAnchor = null;
            toastMessage = \`Đã chuyển đến: Ngày \${pad(target.day)}\`;
          }
        } else {
          target = yesterday;
          desktopTag = \`\${pad(target.day)}\`;
          crossMonthAnchor = null;
          toastMessage = \`Đã chuyển đến: Hôm qua (Ngày \${pad(target.day)})\`;
        }
      } else if (isCrossMonthYesterday && selY === yesterday.year && selM === yesterday.month) {
        target = yesterday;
        desktopText = 'Hôm qua';
        mobileText = 'Hôm qua';
        desktopTag = \`\${pad(target.day)}/\${pad(target.month)}\`;
        crossMonthAnchor = null;
        toastMessage = \`Đang xem ngày \${pad(target.day)}/\${pad(target.month)}/\${target.year}\`;
      } else if (anchorValid) {
        target = {
          year: Number(_matrixCrossMonthAnchor.year),
          month: Number(_matrixCrossMonthAnchor.month),
          day: Number(_matrixCrossMonthAnchor.day)
        };
        desktopText = 'Cuối tháng';
        mobileText = 'Cuối tháng';
        desktopTag = \`\${pad(target.day)}/\${pad(target.month)}\`;
        crossMonthAnchor = target;
        toastMessage = \`Đang xem ngày \${pad(target.day)}/\${pad(target.month)}/\${target.year}\`;
      } else {
        target = yesterday;
        desktopText = 'Hôm qua';
        mobileText = 'Hôm qua';
        desktopTag = \`\${pad(target.day)}/\${pad(target.month)}\`;
        crossMonthAnchor = null;
        toastMessage = \`Đang xem ngày \${pad(target.day)}/\${pad(target.month)}/\${target.year}\`;
      }

      const fullDateStr = \`\${pad(target.day)}/\${pad(target.month)}/\${target.year}\`;
      return {
        today,
        yesterday,
        target,
        desktopText,
        desktopTag,
        mobileText,
        ariaLabel: \`\${desktopText} (\${fullDateStr})\`,
        toastMessage,
        crossMonthAnchor,
        isCrossMonth: (target.month !== selM || target.year !== selY),
        buttonMode: 'yesterday'
      };
    }

    function navigateMatrixToDate({ year, month, day, button = 'other', crossMonthAnchor = null, toastMessage = '' }) {
      const targetY = Number(year);
      const targetM = Number(month);
      const targetD = Number(day);
      const samePeriod = (targetY === Number(currentSelectedYear)) && (targetM === Number(currentSelectedMonth));

      if (samePeriod) {
        _matrixCrossMonthAnchor = crossMonthAnchor || null;
        const needDirectorOpen = (typeof isDirectorDashboardInitial !== 'undefined' && isDirectorDashboardInitial);
        if (needDirectorOpen) {
          isDirectorDashboardInitial = false;
          const tableContainer = document.getElementById('tableScrollContainer');
          if (tableContainer) tableContainer.classList.remove('hidden');
          if (typeof applyClientFilterAndRender === 'function') {
            schedulePeriodDefaultNavIntent(targetY, targetM, {
              day: targetD,
              button,
              toastMessage
            });
            applyClientFilterAndRender();
            return { switchedPeriod: false, year: targetY, month: targetM, day: targetD };
          }
        }
        setActiveDateNavButton(button);
        scrollColumnToCenter(targetD, true);
        if (toastMessage && typeof showToast === 'function') {
          showToast(toastMessage);
        }
        return { switchedPeriod: false, year: targetY, month: targetM, day: targetD };
      }

      const select = document.getElementById('reportPeriodSelect');
      if (!select) return null;
      const opt = ensurePeriodSelectOption(targetM, targetY, getNavVietnamTodayParts());
      if (!opt) return null;
      select.value = \`\${targetM}_\${targetY}\`;
      onPeriodChange({
        navTarget: {
          year: targetY,
          month: targetM,
          day: targetD,
          button,
          crossMonthAnchor,
          toastMessage
        }
      });
      return { switchedPeriod: true, year: targetY, month: targetM, day: targetD };
    }

    function updateDateNavButtons(preserveActiveState = false) {
      const vnToday = getNavVietnamTodayParts();
      const pad = n => String(n).padStart(2, '0');
      const isCurrentPeriod = (Number(currentSelectedMonth) === vnToday.month) && (Number(currentSelectedYear) === vnToday.year);

      const btnYesterday = document.getElementById('btnScrollYesterday');
      const btnToday = document.getElementById('btnScrollToday');
      const lblYesterday = document.getElementById('labelScrollYesterday');
      const lblToday = document.getElementById('labelScrollToday');

      if (!btnYesterday || !btnToday) return;

      const yAction = resolveYesterdayNavAction();
      if (lblYesterday) {
        lblYesterday.innerHTML = \`<span class="max-md:hidden">\${yAction.desktopText}</span><span class="md:hidden">\${yAction.mobileText}</span>\${yAction.desktopTag ? ' <span class="max-md:hidden md:inline text-[10px] opacity-75 font-num">(' + yAction.desktopTag + ')</span>' : ''}\`;
      }
      btnYesterday.setAttribute('aria-label', yAction.ariaLabel);
      btnYesterday.removeAttribute('data-tooltip');

      const tStr = pad(vnToday.day);
      const tFull = \`\${tStr}/\${pad(vnToday.month)}/\${vnToday.year}\`;
      if (isCurrentPeriod) {
        if (lblToday) {
          lblToday.innerHTML = \`Hôm nay <span class="max-md:hidden md:inline text-[10px] opacity-90 font-num">(\${tStr})</span>\`;
        }
        btnToday.setAttribute('aria-label', \`Hôm nay (\${tFull})\`);
        btnToday.removeAttribute('data-tooltip');
        if (!preserveActiveState) {
          setActiveDateNavButton('today');
        }
      } else {
        if (lblToday) {
          lblToday.innerText = 'Về hôm nay';
        }
        btnToday.setAttribute('aria-label', \`Về hôm nay (\${tFull})\`);
        btnToday.removeAttribute('data-tooltip');
        if (!preserveActiveState) {
          setActiveDateNavButton('other');
        }
      }
    }`,
  'scrollColumnToCenter + updateDateNavButtons'
);

src = replaceOnce(
  src,
  `    function scrollToYesterday() {
      cancelPendingMatrixAutoScroll(true);
      const now = new Date();
      const isCurrentPeriod = (Number(currentSelectedMonth) === (now.getMonth() + 1)) && (Number(currentSelectedYear) === now.getFullYear());
      if (!isCurrentPeriod) {
        scrollToStartOfMonth();
        return;
      }
      const todayDayNum = now.getDate();
      const yesterdayDayNum = todayDayNum - 1;

      let targetDay;
      if (currentNavActiveDay === yesterdayDayNum) {
        targetDay = currentNavActiveDay - 1;
      } else {
        targetDay = yesterdayDayNum;
      }

      if (targetDay < 1) {
        showToast("Đang ở ngày 01 đầu tháng. Bạn có thể chọn kỳ báo cáo tháng trước để xem!");
        scrollToStartOfMonth();
        return;
      }

      setActiveDateNavButton('yesterday');
      scrollColumnToCenter(targetDay, true);

      const dStr = (targetDay < 10 ? '0' : '') + targetDay;
      if (targetDay === yesterdayDayNum) {
        showToast(\`Đã chuyển đến: Hôm qua (Ngày \${dStr})\`);
      } else {
        showToast(\`Đã chuyển đến: Ngày \${dStr}\`);
      }
    }

    function scrollToToday(isSilent = false) {
      if (!isSilent) {
        cancelPendingMatrixAutoScroll(true);
        _matrixUserManuallyScrolled = false;
      }
      const now = new Date();
      const isCurrentPeriod = (Number(currentSelectedMonth) === (now.getMonth() + 1)) && (Number(currentSelectedYear) === now.getFullYear());

      if (isCurrentPeriod) {
        const todayDayNum = now.getDate();
        setActiveDateNavButton('today');
        scrollColumnToCenter(todayDayNum, true);

        if (!isSilent) {
          const dStr = (todayDayNum < 10 ? '0' : '') + todayDayNum;
          showToast(\`Đã chuyển đến: Hôm nay (Ngày \${dStr})\`);
        }
      } else {
        if (isSilent) {
          // Khi render xem kỳ báo cáo tháng trước/khác, không tự chuyển về tháng hiện tại
          scrollColumnToCenter(1, true);
          setActiveDateNavButton('other');
          return;
        }

        // Người dùng chủ động click nút "Về hôm nay" trên thanh công cụ
        showToast("Đang chuyển về kỳ báo cáo tháng hiện tại...");
        const curM = now.getMonth() + 1;
        const curY = now.getFullYear();
        currentSelectedMonth = curM;
        currentSelectedYear = curY;
        const periodSelect = document.getElementById('reportPeriodSelect');
        if (periodSelect) {
          periodSelect.value = \`\${curM}_\${curY}\`;
        }
        currentNavActiveDay = now.getDate();
        onPeriodChange();
      }
    }


    function scrollToStartOfMonth() {
      cancelPendingMatrixAutoScroll(true);
      setActiveDateNavButton('other');`,
  `    function scrollToYesterday() {
      cancelPendingMatrixAutoScroll(true);
      const action = resolveYesterdayNavAction();
      return navigateMatrixToDate({
        year: action.target.year,
        month: action.target.month,
        day: action.target.day,
        button: action.buttonMode || 'yesterday',
        crossMonthAnchor: action.crossMonthAnchor || null,
        toastMessage: action.toastMessage || ''
      });
    }

    function scrollToToday(isSilent = false) {
      if (!isSilent) {
        cancelPendingMatrixAutoScroll(true);
        _matrixUserManuallyScrolled = false;
      }
      const vnToday = getNavVietnamTodayParts();
      const pad = n => String(n).padStart(2, '0');
      const isCurrentPeriod = (Number(currentSelectedMonth) === vnToday.month) && (Number(currentSelectedYear) === vnToday.year);

      if (isCurrentPeriod) {
        return navigateMatrixToDate({
          year: vnToday.year,
          month: vnToday.month,
          day: vnToday.day,
          button: 'today',
          crossMonthAnchor: null,
          toastMessage: isSilent ? '' : \`Đã chuyển đến: Hôm nay (Ngày \${pad(vnToday.day)})\`
        });
      }

      if (isSilent) {
        scrollColumnToCenter(1, true);
        setActiveDateNavButton('other');
        return null;
      }

      return navigateMatrixToDate({
        year: vnToday.year,
        month: vnToday.month,
        day: vnToday.day,
        button: 'today',
        crossMonthAnchor: null,
        toastMessage: \`Đã chuyển về kỳ tháng hiện tại — Hôm nay (\${pad(vnToday.day)}/\${pad(vnToday.month)})\`
      });
    }


    function scrollToStartOfMonth() {
      cancelPendingMatrixAutoScroll(true);
      _matrixCrossMonthAnchor = null;
      setActiveDateNavButton('other');`,
  'scrollToYesterday + scrollToToday + scrollToStartOfMonth'
);

src = replaceOnce(
  src,
  `        container.scrollTo({ left: targetStartLeft, behavior: 'smooth' });
        highlightColumnPulse(1);
        showToast("Đã cuộn về Ngày 01 đầu tháng");`,
  `        container.scrollTo({ left: targetStartLeft, behavior: 'smooth' });
        highlightColumnPulse(1);
        updateDateNavButtons(true);
        showToast("Đã cuộn về Ngày 01 đầu tháng");`,
  'scrollToStartOfMonth refresh nav buttons'
);

// 5. Reset _matrixCrossMonthAnchor on handleLogout & forceSecurityLogout
src = replaceOnce(
  src,
  `      _pwReminderDismissedInSession = false;
      currentUser = null;
      _matrixDashboardEntryKey = null;
      _matrixUserManuallyScrolled = true;
      cancelPendingMatrixAutoScroll(true);`,
  `      _pwReminderDismissedInSession = false;
      currentUser = null;
      _matrixDashboardEntryKey = null;
      _matrixCrossMonthAnchor = null;
      _matrixUserManuallyScrolled = true;
      cancelPendingMatrixAutoScroll(true);`,
  'handleLogout reset _matrixCrossMonthAnchor'
);

src = replaceOnce(
  src,
  `      localStorage.removeItem('ops_portal_session_final_v48');
      currentUser = null;
      _matrixDashboardEntryKey = null;
      _matrixUserManuallyScrolled = true;
      cancelPendingMatrixAutoScroll(true);`,
  `      localStorage.removeItem('ops_portal_session_final_v48');
      currentUser = null;
      _matrixDashboardEntryKey = null;
      _matrixCrossMonthAnchor = null;
      _matrixUserManuallyScrolled = true;
      cancelPendingMatrixAutoScroll(true);`,
  'forceSecurityLogout reset _matrixCrossMonthAnchor'
);

fs.writeFileSync(INDEX_PATH, src, 'utf8');
console.log('Successfully patched index.html with Cross-Month Yesterday Navigation (v294).');
