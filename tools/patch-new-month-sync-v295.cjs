'use strict';
const fs = require('fs');
const path = require('path');

const INDEX_PATH = path.join(__dirname, '..', 'index.html');
let src = fs.readFileSync(INDEX_PATH, 'utf8');
const eol = src.includes('\r\n') ? '\r\n' : '\n';

if (src.includes('NEW_MONTH_SYNC_V295')) {
  console.error('index.html already contains NEW_MONTH_SYNC_V295 marker. Aborting duplicate patch.');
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

// 1. Bump Noel query params ?r=292 -> ?r=295
src = replaceOnce(
  src,
  `        css.href = base + '/noel-window.css?r=292';`,
  `        css.href = base + '/noel-window.css?r=295';`,
  'Head Noel CSS ?r=295'
);
src = replaceOnce(
  src,
  `        js.src = base + '/noel-window.js?r=292';`,
  `        js.src = base + '/noel-window.js?r=295';`,
  'Head Noel JS ?r=295'
);
src = replaceOnce(
  src,
  `    const NOEL_WINDOW_CSS_HREF = 'assets/noel-window/' + NOEL_WINDOW_VERSION + '/noel-window.css?r=292';
    const NOEL_WINDOW_JS_SRC = 'assets/noel-window/' + NOEL_WINDOW_VERSION + '/noel-window.js?r=292';`,
  `    const NOEL_WINDOW_CSS_HREF = 'assets/noel-window/' + NOEL_WINDOW_VERSION + '/noel-window.css?r=295';
    const NOEL_WINDOW_JS_SRC = 'assets/noel-window/' + NOEL_WINDOW_VERSION + '/noel-window.js?r=295';`,
  'Runtime Noel asset ?r=295'
);

// 2. Sync getNoel2026PhaseInfo + unified clock helper for login themes
src = replaceOnce(
  src,
  `    function getTet2027PhaseInfo(nowDate = new Date()) {`,
  `    // === NEW_MONTH_SYNC_V295 ===
    function getAppCurrentNow() {
      try {
        const ov = (typeof window !== 'undefined') ? window.__periodClosingNoticeNowOverride : undefined;
        if (typeof ov === 'function') {
          const val = ov();
          if (val !== undefined && val !== null) return (val instanceof Date) ? val : new Date(val);
        } else if (ov !== undefined && ov !== null) {
          return (ov instanceof Date) ? ov : new Date(ov);
        }
      } catch (e) { }
      return new Date();
    }

    function getTet2027PhaseInfo(nowDate = getAppCurrentNow()) {`,
  'getAppCurrentNow + getTet2027PhaseInfo'
);

src = replaceOnce(
  src,
  `    function getNoel2026PhaseInfo(nowDate = new Date()) {
      const dt = (nowDate instanceof Date) ? nowDate : new Date(nowDate);
      const day = Math.floor((dt.getTime() + TET_2027_UTC7_MS) / TET_2027_DAY_MS) * TET_2027_DAY_MS;
      if (!Number.isFinite(day)) throw new RangeError('Invalid date');
      const cal = new Date(day);
      let m = cal.getUTCMonth() + 1;
      let y = cal.getUTCFullYear();
      const d = cal.getUTCDate();
      if (d <= 10) {
        m -= 1;
        if (m < 1) { m = 12; y -= 1; }
      }
      const period = \`Kỳ \${String(m).padStart(2, '0')}/\${y}\`;`,
  `    function getNoel2026PhaseInfo(nowDate = getAppCurrentNow()) {
      const dt = (nowDate instanceof Date) ? nowDate : new Date(nowDate);
      const day = Math.floor((dt.getTime() + TET_2027_UTC7_MS) / TET_2027_DAY_MS) * TET_2027_DAY_MS;
      if (!Number.isFinite(day)) throw new RangeError('Invalid date');
      const cal = new Date(day);
      const m = cal.getUTCMonth() + 1;
      const y = cal.getUTCFullYear();
      const period = \`Kỳ \${String(m).padStart(2, '0')}/\${y}\`;`,
  'getNoel2026PhaseInfo period sync'
);

src = replaceOnce(
  src,
  `      if (themeId === 'sac-nuoc-ban-mai') {
        updateSacNuocBanMaiContextNodes(new Date());
        _noelAdventSecondTimer = setInterval(() => {
          const ls = typeof document !== 'undefined' ? document.getElementById('loginScreen') : null;
          if (!ls || ls.classList.contains('hidden') || ls.getAttribute('data-login-theme') !== 'sac-nuoc-ban-mai') return;
          updateSacNuocBanMaiContextNodes(new Date());
        }, 15000);
      }`,
  `      if (themeId === 'sac-nuoc-ban-mai') {
        updateSacNuocBanMaiContextNodes(getAppCurrentNow());
        _noelAdventSecondTimer = setInterval(() => {
          const ls = typeof document !== 'undefined' ? document.getElementById('loginScreen') : null;
          if (!ls || ls.classList.contains('hidden') || ls.getAttribute('data-login-theme') !== 'sac-nuoc-ban-mai') return;
          updateSacNuocBanMaiContextNodes(getAppCurrentNow());
        }, 15000);
      }`,
  'syncNoelAdventTimer clock source'
);

src = replaceOnce(
  src,
  `    function syncTet2027LoginThemeUI(nowDate = new Date(), doc = (typeof document !== 'undefined' ? document : null)) {`,
  `    function syncTet2027LoginThemeUI(nowDate = getAppCurrentNow(), doc = (typeof document !== 'undefined' ? document : null)) {`,
  'syncTet2027LoginThemeUI default'
);

src = replaceOnce(
  src,
  `    function updateSacNuocBanMaiContextNodes(nowDate = new Date(), doc = (typeof document !== 'undefined' ? document : null)) {`,
  `    function updateSacNuocBanMaiContextNodes(nowDate = getAppCurrentNow(), doc = (typeof document !== 'undefined' ? document : null)) {`,
  'updateSacNuocBanMaiContextNodes default'
);

src = replaceOnce(
  src,
  `      syncTet2027LoginThemeUI(new Date(), doc);
      return preset;`,
  `      syncTet2027LoginThemeUI(getAppCurrentNow(), doc);
      return preset;`,
  'applyLoginThemeUI syncTet2027LoginThemeUI call'
);

src = replaceOnce(
  src,
  `      try {
        if (_tet2027MidnightTimer) clearTimeout(_tet2027MidnightTimer);
        const info = syncTet2027LoginThemeUI(new Date());`,
  `      try {
        if (_tet2027MidnightTimer) clearTimeout(_tet2027MidnightTimer);
        const info = syncTet2027LoginThemeUI(getAppCurrentNow());`,
  'initTet2027ThemeClock syncTet2027LoginThemeUI call'
);

// 3. Standardize Vietnam timezone on period, lock, modal, snapshot, progress functions
src = replaceOnce(
  src,
  `    function buildAvailablePeriods(existingMonths = []) {
      const now = new Date();
      const curM = now.getMonth() + 1;
      const curY = now.getFullYear();
      const curDay = now.getDate();`,
  `    function buildAvailablePeriods(existingMonths = []) {
      const vn = getVietnamDateParts();
      const curM = vn.month;
      const curY = vn.year;
      const curDay = vn.day;`,
  'buildAvailablePeriods VN timezone'
);

src = replaceOnce(
  src,
  `    function populatePeriodDropdown(periods) {
      const select = document.getElementById('reportPeriodSelect');
      if (!select || !periods || periods.length === 0) return;
      select.innerHTML = '';

      if (!currentSelectedMonth || !currentSelectedYear) {
        const now = new Date();
        currentSelectedMonth = now.getMonth() + 1;
        currentSelectedYear = now.getFullYear();
      }`,
  `    function populatePeriodDropdown(periods) {
      const select = document.getElementById('reportPeriodSelect');
      if (!select || !periods || periods.length === 0) return;
      select.innerHTML = '';

      if (!currentSelectedMonth || !currentSelectedYear) {
        const vn = getVietnamDateParts();
        currentSelectedMonth = vn.month;
        currentSelectedYear = vn.year;
      }`,
  'populatePeriodDropdown VN timezone'
);

src = replaceOnce(
  src,
  `    async function fetchMatrixFromSupabase(month, year) {
      const daysInMonth = new Date(year, month, 0).getDate();
      const dayCols = [];
      const todayDate = new Date();
      const curM = todayDate.getMonth() + 1;
      const curY = todayDate.getFullYear();
      const isCurrentPeriod = (curM === month && curY === year);
      const isPastPeriod = (year < curY) || (year === curY && month < curM);
      const todayDayNum = todayDate.getDate();`,
  `    async function fetchMatrixFromSupabase(month, year) {
      const daysInMonth = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
      const dayCols = [];
      const vnToday = getVietnamDateParts();
      const curM = vnToday.month;
      const curY = vnToday.year;
      const isCurrentPeriod = (curM === month && curY === year);
      const isPastPeriod = (year < curY) || (year === curY && month < curM);
      const todayDayNum = vnToday.day;`,
  'fetchMatrixFromSupabase VN timezone'
);

src = replaceOnce(
  src,
  `      // TỰ ĐỘNG BẢO LƯU NGUYÊN VẸN SNAPSHOT NẾU KỲ NÀY ĐÃ KHÓA SỔ
      const isPeriodLockedInStorage = (localStorage.getItem(\`ops_period_lock_\${year}_\${month}\`) === "true") ||
        (isPastPeriod && (todayDate.getDate() >= 5));`,
  `      // TỰ ĐỘNG BẢO LƯU NGUYÊN VẸN SNAPSHOT NẾU KỲ NÀY ĐÃ KHÓA SỔ
      const isPeriodLockedInStorage = (localStorage.getItem(\`ops_period_lock_\${year}_\${month}\`) === "true") ||
        (isPastPeriod && (vnToday.day >= 5));`,
  'fetchMatrixFromSupabase snapshot threshold VN'
);

src = replaceOnce(
  src,
  `    function getSystemDateKey(d = new Date()) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return \`\${y}-\${m}-\${day}\`;
    }`,
  `    function getSystemDateKey(d = getPeriodClosingNoticeNow()) {
      return getVietnamDateParts(d).isoDate;
    }`,
  'getSystemDateKey VN timezone'
);

// 4. Sync Rhythm Chart Day-01 + VN timezone + both modes badges
src = replaceOnce(
  src,
  `      // Xây dựng bảng trạng thái tổng hợp từng ngày từ dữ liệu ma trận (phân biệt rõ: Phát sinh | Nghỉ quy chuẩn | Thiếu báo cáo | Hôm nay | Tương lai)
      const now = new Date();
      const todayMonth = now.getMonth() + 1;
      const todayYear = now.getFullYear();
      const isCurrentPeriod = (currentSelectedMonth === todayMonth) && (currentSelectedYear === todayYear);
      const isPastPeriod = (currentSelectedYear < todayYear) || (currentSelectedYear === todayYear && currentSelectedMonth < todayMonth);
      const currentDayNum = now.getDate();
      const targetDayNum = isCurrentPeriod
        ? (currentDayNum > 1 ? currentDayNum - 1 : 1)
        : (isPastPeriod ? (dayCols[dayCols.length - 1]?.dayNum || 30) : 1);
      const evalDaysCount = dayCols.filter(dc => dc.dayNum <= targetDayNum).length || 1;

      const dayStatusByCol = {};
      dayCols.forEach(dc => {
        dayStatusByCol[dc.colIndex] = {
          workTasksCount: 0,
          leaveCodes: [],
          leaveTitles: [],
          anyEntry: false,
          isEvaluated: dc.dayNum <= targetDayNum,
          isToday: isCurrentPeriod && dc.dayNum === currentDayNum,
          isFuture: isCurrentPeriod && dc.dayNum > currentDayNum
        };
      });`,
  `      // Xây dựng bảng trạng thái tổng hợp từng ngày từ dữ liệu ma trận (phân biệt rõ: Phát sinh | Nghỉ quy chuẩn | Thiếu báo cáo | Hôm nay | Tương lai)
      const vnToday = getVietnamDateParts();
      const todayMonth = vnToday.month;
      const todayYear = vnToday.year;
      const isCurrentPeriod = (Number(currentSelectedMonth) === todayMonth) && (Number(currentSelectedYear) === todayYear);
      const isPastPeriod = (Number(currentSelectedYear) < todayYear) || (Number(currentSelectedYear) === todayYear && Number(currentSelectedMonth) < todayMonth);
      const currentDayNum = vnToday.day;
      const targetDayNum = isCurrentPeriod
        ? Math.max(0, currentDayNum - 1)
        : (isPastPeriod ? (dayCols[dayCols.length - 1]?.dayNum || 30) : 0);
      const evalDaysCount = targetDayNum > 0 ? dayCols.filter(dc => dc.dayNum <= targetDayNum).length : 0;

      const dayStatusByCol = {};
      dayCols.forEach(dc => {
        dayStatusByCol[dc.colIndex] = {
          workTasksCount: 0,
          leaveCodes: [],
          leaveTitles: [],
          anyEntry: false,
          isEvaluated: targetDayNum > 0 && dc.dayNum <= targetDayNum,
          isToday: isCurrentPeriod && dc.dayNum === currentDayNum,
          isFuture: isCurrentPeriod && dc.dayNum > currentDayNum
        };
      });`,
  'Rhythm chart day-01 alignment + VN timezone'
);

src = replaceOnce(
  src,
  `          if (daysBadge) {
            daysBadge.title = \`Tính đến ngày xét duyệt: \${activeDaysEvalCount}/\${evalDaysCount} ngày (Toàn tháng: \${activeDaysCount}/\${dayCols.length} ngày)\`;
            daysBadge.innerHTML = \`<i class="fa-solid fa-calendar-check text-sky-600 text-[10px]"></i><span>Phát sinh: <b class="text-sky-700 font-num">\${activeDaysEvalCount}/\${evalDaysCount}</b> ngày</span>\`;
          }

          if (leaveBadge) {
            if (!curTask.isTextMode && numericCount > 0) {
              const avg = numericSum / numericCount;
              const avgStr = formatNumberWithCommas(avg >= 100 ? Math.round(avg) : Math.round(avg * 10) / 10);
              leaveBadge.innerHTML = \`<i class="fa-solid fa-gauge-high text-indigo-500 text-[10px]"></i><span>TB/ngày: <b class="text-indigo-800 font-num">\${avgStr}</b></span>\`;
            } else {
              leaveBadge.innerHTML = \`<i class="fa-solid fa-umbrella-beach text-indigo-500 text-[10px]"></i><span>Nghỉ: <b class="text-indigo-800 font-num">\${leaveDaysCount}</b> ngày</span>\`;
            }
          }

          if (missingBadge) {
            if (missingEvalDays.length > 0) {
              const firstMiss = missingEvalDays[0];
              missingBadge.className = 'px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition';
              missingBadge.setAttribute('onclick', \`scrollToDayColumn(\${firstMiss.colIndex})\`);
              missingBadge.title = \`Nhấp để cuộn ma trận tới ngày thiếu (\${missingEvalDays.map(d => d.label).join(', ')})\`;
              missingBadge.innerHTML = \`<i class="fa-solid fa-triangle-exclamation text-rose-600 text-[10px]"></i><span>Thiếu: <b>\${missingEvalDays.length} ngày</b> (\${firstMiss.label.split('/')[0]})</span>\`;
            } else {
              missingBadge.className = 'px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap';
              missingBadge.removeAttribute('onclick');
              missingBadge.innerHTML = \`<i class="fa-solid fa-circle-check text-emerald-600 text-[10px]"></i><span>Đủ đến \${targetDayNum < 10 ? '0' + targetDayNum : targetDayNum}/\${currentSelectedMonth < 10 ? '0' + currentSelectedMonth : currentSelectedMonth}</span>\`;
            }
          }`,
  `          if (daysBadge) {
            if (evalDaysCount === 0 && isCurrentPeriod) {
              daysBadge.title = \`Ngày đầu kỳ: hôm nay có \${activeDaysCount > 0 ? 1 : 0} ngày phát sinh\`;
              daysBadge.innerHTML = \`<i class="fa-solid fa-calendar-check text-sky-600 text-[10px]"></i><span>Phát sinh hôm nay: <b class="text-sky-700 font-num">\${activeDaysCount > 0 ? 1 : 0}</b> ngày</span>\`;
            } else if (evalDaysCount === 0) {
              daysBadge.title = 'Kỳ chưa đến hạn xét duyệt';
              daysBadge.innerHTML = \`<i class="fa-solid fa-calendar-check text-slate-500 text-[10px]"></i><span>Chưa đến kỳ xét duyệt</span>\`;
            } else {
              daysBadge.title = \`Tính đến ngày xét duyệt: \${activeDaysEvalCount}/\${evalDaysCount} ngày (Toàn tháng: \${activeDaysCount}/\${dayCols.length} ngày)\`;
              daysBadge.innerHTML = \`<i class="fa-solid fa-calendar-check text-sky-600 text-[10px]"></i><span>Phát sinh: <b class="text-sky-700 font-num">\${activeDaysEvalCount}/\${evalDaysCount}</b> ngày</span>\`;
            }
          }

          if (leaveBadge) {
            if (!curTask.isTextMode && numericCount > 0) {
              const avg = numericSum / numericCount;
              const avgStr = formatNumberWithCommas(avg >= 100 ? Math.round(avg) : Math.round(avg * 10) / 10);
              leaveBadge.innerHTML = \`<i class="fa-solid fa-gauge-high text-indigo-500 text-[10px]"></i><span>TB/ngày: <b class="text-indigo-800 font-num">\${avgStr}</b></span>\`;
            } else {
              leaveBadge.innerHTML = \`<i class="fa-solid fa-umbrella-beach text-indigo-500 text-[10px]"></i><span>Nghỉ: <b class="text-indigo-800 font-num">\${leaveDaysCount}</b> ngày</span>\`;
            }
          }

          if (missingBadge) {
            if (evalDaysCount === 0) {
              missingBadge.className = 'px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap';
              missingBadge.removeAttribute('onclick');
              missingBadge.title = isCurrentPeriod
                ? 'Ngày đầu tháng đang mở nhập liệu, bắt đầu tính ngày chốt hạn từ ngày 02'
                : 'Kỳ tương lai chưa đến hạn xét duyệt';
              missingBadge.innerHTML = \`<i class="fa-solid fa-hourglass-start text-sky-600 text-[10px]"></i><span>\${isCurrentPeriod ? 'Chưa chốt hạn ngày 01' : 'Chưa đến kỳ xét duyệt'}</span>\`;
            } else if (missingEvalDays.length > 0) {
              const firstMiss = missingEvalDays[0];
              missingBadge.className = 'px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition';
              missingBadge.setAttribute('onclick', \`scrollToDayColumn(\${firstMiss.colIndex})\`);
              missingBadge.title = \`Nhấp để cuộn ma trận tới ngày thiếu (\${missingEvalDays.map(d => d.label).join(', ')})\`;
              missingBadge.innerHTML = \`<i class="fa-solid fa-triangle-exclamation text-rose-600 text-[10px]"></i><span>Thiếu: <b>\${missingEvalDays.length} ngày</b> (\${firstMiss.label.split('/')[0]})</span>\`;
            } else {
              missingBadge.className = 'px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap';
              missingBadge.removeAttribute('onclick');
              missingBadge.innerHTML = \`<i class="fa-solid fa-circle-check text-emerald-600 text-[10px]"></i><span>Đủ đến \${targetDayNum < 10 ? '0' + targetDayNum : targetDayNum}/\${currentSelectedMonth < 10 ? '0' + currentSelectedMonth : currentSelectedMonth}</span>\`;
            }
          }`,
  'Rhythm single-task day-01 badges'
);

src = replaceOnce(
  src,
  `      if (daysBadge) {
        const evalPct = evalDaysCount > 0 ? Math.round((activeDaysEvalCount / evalDaysCount) * 100) : 0;
        daysBadge.title = \`Đến ngày xét duyệt: \${activeDaysEvalCount}/\${evalDaysCount} ngày có phát sinh (\${evalPct}%) • Toàn tháng: \${activeDaysFullMonth}/\${dayCols.length} ngày\`;
        daysBadge.innerHTML = \`<i class="fa-solid fa-calendar-check text-sky-600 text-[10px]"></i><span>Phát sinh: <b class="text-sky-700 font-num">\${activeDaysEvalCount}/\${evalDaysCount}</b> ngày</span>\`;
      }

      if (leaveBadge) {
        leaveBadge.title = leaveDaysLabels.length > 0 ? \`Các ngày nghỉ quy chuẩn: \${leaveDaysLabels.join(', ')}\` : 'Không có ngày nghỉ nguyên ngày trong kỳ xét duyệt';
        leaveBadge.innerHTML = \`<i class="fa-solid fa-umbrella-beach text-indigo-500 text-[10px]"></i><span>Nghỉ/HT: <b class="text-indigo-800 font-num">\${leaveOnlyEvalCount}</b> ngày</span>\`;
      }

      if (missingBadge) {
        if (missingEvalCols.length > 0) {
          const firstMiss = missingEvalCols[0];
          missingBadge.className = 'px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition';
          missingBadge.setAttribute('onclick', \`scrollToDayColumn(\${firstMiss.colIndex})\`);
          missingBadge.title = \`Nhấp để cuộn ma trận tới ngày chưa nộp (\${missingEvalCols.map(d => d.label).join(', ')})\`;
          missingBadge.innerHTML = \`<i class="fa-solid fa-triangle-exclamation text-rose-600 text-[10px]"></i><span>Thiếu: <b>\${missingEvalCols.length} ngày</b> (ngày \${firstMiss.label.split('/')[0]})</span>\`;
        } else {
          missingBadge.className = 'px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap';
          missingBadge.removeAttribute('onclick');
          missingBadge.innerHTML = \`<i class="fa-solid fa-circle-check text-emerald-600 text-[10px]"></i><span>Đủ \${evalDaysCount}/\${evalDaysCount} ngày</span>\`;
        }
      }`,
  `      if (daysBadge) {
        if (evalDaysCount === 0 && isCurrentPeriod) {
          const todayLoggedFlag = activeDaysFullMonth > 0 ? 1 : 0;
          daysBadge.title = \`Ngày đầu kỳ: hôm nay \${todayLoggedFlag}/1 ngày đã phát sinh (Toàn tháng: \${activeDaysFullMonth}/\${dayCols.length} ngày)\`;
          daysBadge.innerHTML = \`<i class="fa-solid fa-calendar-check text-sky-600 text-[10px]"></i><span>Hôm nay: <b class="text-sky-700 font-num">\${todayLoggedFlag}/1</b> ngày</span>\`;
        } else if (evalDaysCount === 0) {
          daysBadge.title = 'Kỳ chưa đến hạn xét duyệt';
          daysBadge.innerHTML = \`<i class="fa-solid fa-calendar-check text-slate-500 text-[10px]"></i><span>Chưa đến kỳ xét duyệt</span>\`;
        } else {
          const evalPct = Math.round((activeDaysEvalCount / evalDaysCount) * 100);
          daysBadge.title = \`Đến ngày xét duyệt: \${activeDaysEvalCount}/\${evalDaysCount} ngày có phát sinh (\${evalPct}%) • Toàn tháng: \${activeDaysFullMonth}/\${dayCols.length} ngày\`;
          daysBadge.innerHTML = \`<i class="fa-solid fa-calendar-check text-sky-600 text-[10px]"></i><span>Phát sinh: <b class="text-sky-700 font-num">\${activeDaysEvalCount}/\${evalDaysCount}</b> ngày</span>\`;
        }
      }

      if (leaveBadge) {
        leaveBadge.title = leaveDaysLabels.length > 0 ? \`Các ngày nghỉ quy chuẩn: \${leaveDaysLabels.join(', ')}\` : 'Không có ngày nghỉ nguyên ngày trong kỳ xét duyệt';
        leaveBadge.innerHTML = \`<i class="fa-solid fa-umbrella-beach text-indigo-500 text-[10px]"></i><span>Nghỉ/HT: <b class="text-indigo-800 font-num">\${leaveOnlyEvalCount}</b> ngày</span>\`;
      }

      if (missingBadge) {
        if (evalDaysCount === 0) {
          missingBadge.className = 'px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap';
          missingBadge.removeAttribute('onclick');
          missingBadge.title = isCurrentPeriod
            ? 'Ngày đầu tháng đang mở nhập liệu, bắt đầu tính ngày chốt hạn từ ngày 02'
            : 'Kỳ tương lai chưa đến hạn xét duyệt';
          missingBadge.innerHTML = \`<i class="fa-solid fa-hourglass-start text-sky-600 text-[10px]"></i><span>\${isCurrentPeriod ? 'Chưa chốt hạn ngày 01' : 'Chưa đến kỳ xét duyệt'}</span>\`;
        } else if (missingEvalCols.length > 0) {
          const firstMiss = missingEvalCols[0];
          missingBadge.className = 'px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition';
          missingBadge.setAttribute('onclick', \`scrollToDayColumn(\${firstMiss.colIndex})\`);
          missingBadge.title = \`Nhấp để cuộn ma trận tới ngày chưa nộp (\${missingEvalCols.map(d => d.label).join(', ')})\`;
          missingBadge.innerHTML = \`<i class="fa-solid fa-triangle-exclamation text-rose-600 text-[10px]"></i><span>Thiếu: <b>\${missingEvalCols.length} ngày</b> (ngày \${firstMiss.label.split('/')[0]})</span>\`;
        } else {
          missingBadge.className = 'px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 shadow-2xs font-num flex items-center justify-center gap-1.5 whitespace-nowrap';
          missingBadge.removeAttribute('onclick');
          missingBadge.innerHTML = \`<i class="fa-solid fa-circle-check text-emerald-600 text-[10px]"></i><span>Đủ \${evalDaysCount}/\${evalDaysCount} ngày</span>\`;
        }
      }`,
  'Rhythm overview day-01 badges'
);

// 5. getDailyReportingProgressData VN timezone
src = replaceOnce(
  src,
  `      const now = new Date();
      const todayDate = now.getDate();
      const todayMonth = now.getMonth() + 1;
      const todayYear = now.getFullYear();

      let targetDayNum = 1;
      const isCurrentPeriod = (currentSelectedMonth === todayMonth && currentSelectedYear === todayYear);`,
  `      const vn = getVietnamDateParts();
      const todayDate = vn.day;
      const todayMonth = vn.month;
      const todayYear = vn.year;

      let targetDayNum = 1;
      const isCurrentPeriod = (Number(currentSelectedMonth) === todayMonth && Number(currentSelectedYear) === todayYear);`,
  'getDailyReportingProgressData VN timezone'
);

// 6. checkPeriodLockedState, updateModalDateBounds, openDayEntryModal, fetchDayEntryTasks -> VN timezone
src = replaceOnce(
  src,
  `    function checkPeriodLockedState(month, year) {
      if (currentUser && isAdminOrManager(currentUser.role, currentUser.username)) return false;
      const saved = localStorage.getItem(\`ops_period_lock_\${year}_\${month}\`);
      if (saved !== null) return saved === "true";
      const now = new Date();
      const curM = now.getMonth() + 1;
      const curY = now.getFullYear();
      const curDay = now.getDate();
      if (year === curY && month === curM) return false;
      if ((year === curY && month === curM - 1) || (curM === 1 && year === curY - 1 && month === 12)) {
        return (curDay >= 5); // Tháng trước: Mở đến hết ngày 04, từ ngày 05 tự động khóa
      }
      return true;
    }

    function updateModalDateBounds(forceSelectLastDay = false) {
      const dateInp = document.getElementById('modalEntryDate');
      if (!dateInp) return;
      const now = new Date();
      const curM = now.getMonth() + 1;
      const curY = now.getFullYear();
      const curDay = now.getDate();
      const todayIso = \`\${curY}-\${String(curM).padStart(2, '0')}-\${String(curDay).padStart(2, '0')}\`;

      const targetM = currentModalPeriodMonth || curM;
      const targetY = currentModalPeriodYear || curY;
      const daysInMonth = new Date(targetY, targetM, 0).getDate();
      const mStr = String(targetM).padStart(2, '0');

      let minDate = \`\${targetY}-\${mStr}-01\`;
      let maxDate;
      if (targetY === curY && targetM === curM) {
        maxDate = todayIso;
        if (curDay < 5) {
          const prevDateObj = new Date(curY, curM - 1, 0);
          const pY = prevDateObj.getFullYear();
          const pMStr = String(prevDateObj.getMonth() + 1).padStart(2, '0');
          minDate = \`\${pY}-\${pMStr}-01\`;
        }
      } else {
        maxDate = \`\${targetY}-\${mStr}-\${String(daysInMonth).padStart(2, '0')}\`;
      }`,
  `    function checkPeriodLockedState(month, year) {
      if (currentUser && isAdminOrManager(currentUser.role, currentUser.username)) return false;
      const m = Number(month);
      const y = Number(year);
      const saved = localStorage.getItem(\`ops_period_lock_\${y}_\${m}\`);
      if (saved !== null) return saved === "true";
      const vn = getVietnamDateParts();
      const curM = vn.month;
      const curY = vn.year;
      const curDay = vn.day;
      if (y === curY && m === curM) return false;
      if ((y === curY && m === curM - 1) || (curM === 1 && y === curY - 1 && m === 12)) {
        return (curDay >= 5); // Tháng trước: Mở đến hết ngày 04, từ ngày 05 tự động khóa
      }
      return true;
    }

    function updateModalDateBounds(forceSelectLastDay = false) {
      const dateInp = document.getElementById('modalEntryDate');
      if (!dateInp) return;
      const vn = getVietnamDateParts();
      const curM = vn.month;
      const curY = vn.year;
      const curDay = vn.day;
      const todayIso = vn.isoDate;

      const targetM = Number(currentModalPeriodMonth) || curM;
      const targetY = Number(currentModalPeriodYear) || curY;
      const daysInMonth = new Date(Date.UTC(targetY, targetM, 0)).getUTCDate();
      const mStr = String(targetM).padStart(2, '0');

      let minDate = \`\${targetY}-\${mStr}-01\`;
      let maxDate;
      if (targetY === curY && targetM === curM) {
        maxDate = todayIso;
        if (curDay < 5) {
          const pY = curM === 1 ? curY - 1 : curY;
          const pM = curM === 1 ? 12 : curM - 1;
          const pMStr = String(pM).padStart(2, '0');
          minDate = \`\${pY}-\${pMStr}-01\`;
        }
      } else {
        maxDate = \`\${targetY}-\${mStr}-\${String(daysInMonth).padStart(2, '0')}\`;
      }`,
  'checkPeriodLockedState + updateModalDateBounds VN timezone'
);

src = replaceOnce(
  src,
  `      const now = new Date();
      const curM = now.getMonth() + 1;
      const curY = now.getFullYear();

      currentModalPeriodMonth = currentSelectedMonth || curM;`,
  `      const vn = getVietnamDateParts();
      const curM = vn.month;
      const curY = vn.year;

      currentModalPeriodMonth = currentSelectedMonth || curM;`,
  'openDayEntryModal VN timezone'
);

src = replaceOnce(
  src,
  `      let targetStaff = currentUser.fullName;
      const now = new Date();
      const curM = now.getMonth() + 1;
      const curY = now.getFullYear();
      const todayIso = \`\${curY}-\${String(curM).padStart(2, '0')}-\${String(now.getDate()).padStart(2, '0')}\`;`,
  `      let targetStaff = currentUser.fullName;
      const vn = getVietnamDateParts();
      const curM = vn.month;
      const curY = vn.year;
      const todayIso = vn.isoDate;`,
  'fetchDayEntryTasks VN timezone'
);

fs.writeFileSync(INDEX_PATH, src, 'utf8');
console.log('Successfully patched index.html with New-Month Sync Hardening (v295).');
