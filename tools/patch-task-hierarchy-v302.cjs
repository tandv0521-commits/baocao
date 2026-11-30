'use strict';
const fs = require('fs');
const assert = require('assert');
const path = require('path');

const INDEX_PATH = path.join('e:\\baocao', 'index.html');
let html = fs.readFileSync(INDEX_PATH, 'utf8');
const nl = html.includes('\r\n') ? '\r\n' : '\n';

function replaceExact(source, target, replacement, label) {
  const t = target.replace(/\r?\n/g, nl);
  const r = replacement.replace(/\r?\n/g, nl);
  const first = source.indexOf(t);
  assert(first !== -1, `Anchor NOT FOUND: ${label}`);
  const second = source.indexOf(t, first + t.length);
  assert(second === -1, `Anchor matched MULTIPLE times (${label}) at ${first} & ${second}`);
  return source.slice(0, first) + r + source.slice(first + t.length);
}

// 1. Replace INBOX_PW_OPTION1_V301 CSS block with INBOX_PW_HIERARCHY_V302
html = replaceExact(
  html,
  `    /* INBOX_PW_OPTION1_V301 */
    #rpBoxReportsList .rp-task-row.pw-task-finished,
    #pwItemsList .pw-task-row.pw-task-finished,
    #pwItemsList .pw-task-card.pw-task-finished {
      background-color: #FFFFFF;
      border-color: #53AD90;
    }

    #rpBoxReportsList .rp-task-row.pw-task-finished:hover,
    #pwItemsList .pw-task-row.pw-task-finished:hover,
    #pwItemsList .pw-task-card.pw-task-finished:hover {
      background-color: #F8FCFA;
      border-color: #469D81;
    }
  </style>`,
  `    /* INBOX_PW_HIERARCHY_V302 */
    :is(#pwItemsList, #rpBoxReportsList) .pw-task-finished {
      background-color: #F8FBFA;
      border-color: #9ED4C2;
    }

    :is(#pwItemsList, #rpBoxReportsList) .pw-task-finished:hover {
      background-color: #F3F8F6;
      border-color: #73BFA6;
    }

    :is(#pwItemsList, #rpBoxReportsList) .pw-task-finished :is(.pw-task-title, .rp-task-title) {
      color: #284740;
      font-weight: 500;
    }

    :is(#pwItemsList, #rpBoxReportsList) .pw-task-done-pill {
      background-color: #ECFDF5;
      color: #065F46;
      border-color: #9CCFBD;
    }

    :is(#pwItemsList, #rpBoxReportsList) button.pw-task-done-pill:hover {
      background-color: #D1FAE5;
      border-color: #73BFA6;
    }

    .pw-task-section-divider {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 32px;
      padding: 12px 2px 4px;
      color: #2E524A;
      font-size: 12px;
      font-weight: 600;
      line-height: 16px;
      user-select: none;
    }

    .pw-task-section-divider::after {
      content: "";
      flex: 1;
      height: 1px;
      background-color: #D5E7E1;
    }

    #pwItemsList .pw-task-card-grid > .pw-task-section-divider {
      grid-column: 1 / -1;
      padding-top: 8px;
      padding-bottom: 2px;
    }
  </style>`,
  'CSS replace V301 with INBOX_PW_HIERARCHY_V302'
);

// 2. Update doneTone & doneAction in buildPersonalTaskStatusControlHtml
html = replaceExact(
  html,
  `      const doneTone = 'bg-[#ECFDF5] text-[#065F46] border border-emerald-200/90';
      const doneAction = 'hover:bg-[#D1FAE5] hover:border-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2';`,
  `      const doneTone = 'pw-task-done-pill bg-[#ECFDF5] text-[#065F46] border border-[#9CCFBD]';
      const doneAction = 'hover:bg-[#D1FAE5] hover:border-[#73BFA6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2';`,
  'JS buildPersonalTaskStatusControlHtml doneTone'
);

// 3. Personal Workspace helper + List View section divider + surface + title weight/color
html = replaceExact(
  html,
  `      // ================= RENDER DẠNG BẢNG RỘNG CHUYÊN NGHIỆP =================
      if (pwViewMode === 'table') {
        let rowsHtml = '';
        items.forEach((it) => {`,
  `      const buildCompletedSectionDividerHtml = (count, extraClass = '') => (
        '<div class="pw-task-section-divider' + (extraClass ? (' ' + extraClass) : '') + '" role="separator" aria-label="Đã hoàn thành (' + count + ')">' +
        '<span class="inline-flex items-center gap-1.5 shrink-0">' +
        '<i aria-hidden="true" class="fa-solid fa-circle-check text-[#059669] text-[11px]"></i>' +
        '<span>Đã hoàn thành (<span class="font-num tabular-nums">' + count + '</span>)</span>' +
        '</span>' +
        '</div>'
      );

      // ================= RENDER DẠNG BẢNG RỘNG CHUYÊN NGHIỆP =================
      if (pwViewMode === 'table') {
        const pwFinishedCount = items.filter(it => isPersonalTaskFinished(it)).length;
        const pwUnfinishedCount = items.length - pwFinishedCount;
        let pwInsertedDoneDivider = false;
        let rowsHtml = '';
        items.forEach((it) => {`,
  'JS PW List loop init divider counters'
);

html = replaceExact(
  html,
  `                return \`<button type="button" onclick="togglePersonalItemStatus('\${it.id}')" class="pw-status-ctrl cursor-pointer w-auto md:w-full max-w-[132px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 md:py-1.5 rounded-xl text-[11px] md:text-xs font-semibold transition shadow-sm whitespace-nowrap \${isFinished ? 'bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] border border-emerald-200/90 hover:border-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2' : 'bg-amber-50 text-amber-900 border border-amber-300'}">\${isFinished ? '<i aria-hidden="true" class="fa-solid fa-circle-check text-emerald-700"></i>' : ''}<span>\${isFinished ? (it.type === 'plan' ? 'Đã hoàn thành' : 'Đã làm') : (it.type === 'plan' ? 'Đang tiến hành' : 'Chưa làm')}</span></button>\`;`,
  `                return \`<button type="button" onclick="togglePersonalItemStatus('\${it.id}')" class="pw-status-ctrl cursor-pointer w-auto md:w-full max-w-[132px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 md:py-1.5 rounded-xl text-[11px] md:text-xs font-semibold transition shadow-sm whitespace-nowrap \${isFinished ? 'pw-task-done-pill bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] border border-[#9CCFBD] hover:border-[#73BFA6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2' : 'bg-amber-50 text-amber-900 border border-amber-300'}">\${isFinished ? '<i aria-hidden="true" class="fa-solid fa-circle-check text-emerald-700"></i>' : ''}<span>\${isFinished ? (it.type === 'plan' ? 'Đã hoàn thành' : 'Đã làm') : (it.type === 'plan' ? 'Đang tiến hành' : 'Chưa làm')}</span></button>\`;`,
  'JS PW List fallback pill'
);

html = replaceExact(
  html,
  `          const titleToneClass = 'text-[#0F172A] group-hover:text-slate-950';
          const completedTitleMarkHtml = '';
          // Đồng bộ v301: nền trắng sạch, đường viền xanh ngọc #53AD90 bao quanh việc đã hoàn thành (hover #F8FCFA / #469D81)
          const rowSurfaceClass = isFinished
            ? 'pw-task-finished bg-white border-[#53AD90] hover:bg-[#F8FCFA] hover:border-[#469D81]'
            : (isOverdue
              ? 'pw-task-overdue bg-white border-rose-300/90 hover:bg-rose-50/40 hover:border-rose-400'
              : (waitingReceipt
                ? 'bg-white border-indigo-300/90 hover:bg-indigo-50/40 hover:border-indigo-400'
                : 'bg-white border-slate-200/90 hover:bg-[#F8FAFC] hover:border-slate-300'));
          const leftCompletedBarHtml = '';`,
  `          const titleToneClass = isFinished
            ? 'font-medium text-[#284740] group-hover:text-[#1D3630]'
            : 'font-semibold text-[#0F172A] group-hover:text-slate-950';
          const completedTitleMarkHtml = '';
          // Đồng bộ v302: nền xanh sương nhẹ #F8FBFA + viền dịu #9ED4C2 (hover #F3F8F6 / #73BFA6) + tiêu đề #284740 font-medium
          const rowSurfaceClass = isFinished
            ? 'pw-task-finished bg-[#F8FBFA] border-[#9ED4C2] hover:bg-[#F3F8F6] hover:border-[#73BFA6]'
            : (isOverdue
              ? 'pw-task-overdue bg-white border-rose-300/90 hover:bg-rose-50/40 hover:border-rose-400'
              : (waitingReceipt
                ? 'bg-white border-indigo-300/90 hover:bg-indigo-50/40 hover:border-indigo-400'
                : 'bg-white border-slate-200/90 hover:bg-[#F8FAFC] hover:border-slate-300'));
          const leftCompletedBarHtml = '';`,
  'JS PW List titleToneClass and rowSurfaceClass'
);

html = replaceExact(
  html,
  `          rowsHtml += \`
        <div class="pw-task-row pw-table-columns group relative \${rowSurfaceClass} hover:shadow-md rounded-2xl px-3 py-2.5 md:py-3 transition-colors duration-150 flex flex-wrap items-center justify-between gap-y-2 gap-x-2 border shadow-sm">`,
  `          if (isFinished && !pwInsertedDoneDivider && pwUnfinishedCount > 0 && pwFinishedCount > 0) {
            rowsHtml += buildCompletedSectionDividerHtml(pwFinishedCount);
            pwInsertedDoneDivider = true;
          }

          rowsHtml += \`
        <div class="pw-task-row pw-table-columns group relative \${rowSurfaceClass} hover:shadow-md rounded-2xl px-3 py-2.5 md:py-3 transition-colors duration-150 flex flex-wrap items-center justify-between gap-y-2 gap-x-2 border shadow-sm">`,
  'JS PW List insert section divider'
);

html = replaceExact(
  html,
  `              <button type="button" onclick="openPersonalItemEditModal('\${it.id}')" class="pw-task-title inline-block w-fit max-w-full bg-transparent border-0 p-0 text-left font-semibold \${titleToneClass} text-[14px] leading-snug break-words cursor-pointer transition tracking-[-0.01em] rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1">`,
  `              <button type="button" onclick="openPersonalItemEditModal('\${it.id}')" class="pw-task-title inline-block w-fit max-w-full bg-transparent border-0 p-0 text-left \${titleToneClass} text-[14px] leading-snug break-words cursor-pointer transition tracking-[-0.01em] rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1">`,
  'JS PW List button title font weight'
);

// 4. Personal Workspace Card View section divider + surface + title weight/color
html = replaceExact(
  html,
  `      // ================= RENDER DẠNG THẺ (CARD VIEW) =================
      let cardsHtml = '';
      items.forEach(it => {
        const typeBadge = renderTypePill(it.type).replace('md:w-full ', '');

        const isCardFinished = isPersonalTaskFinished(it);
        const cardTimeline = (it.type === 'plan') ? calculatePlanTimelineStatus(it) : null;
        const cardDueBadge = renderTaskDueHtml(it, cardTimeline, isCardFinished);
        const cardIsOverdue = !isCardFinished && cardTimeline && cardTimeline.code === 'overdue';
        const cardTitleToneClass = 'text-[#0F172A] hover:text-slate-950';
        const completedCardTitleMarkHtml = '';
        const cardBorderClass = isCardFinished
          ? 'pw-task-finished bg-white border-[#53AD90] hover:bg-[#F8FCFA] hover:border-[#469D81]'`,
  `      // ================= RENDER DẠNG THẺ (CARD VIEW) =================
      const pwCardFinishedCount = items.filter(it => isPersonalTaskFinished(it)).length;
      const pwCardUnfinishedCount = items.length - pwCardFinishedCount;
      let pwCardInsertedDoneDivider = false;
      let cardsHtml = '';
      items.forEach(it => {
        const typeBadge = renderTypePill(it.type).replace('md:w-full ', '');

        const isCardFinished = isPersonalTaskFinished(it);
        const cardTimeline = (it.type === 'plan') ? calculatePlanTimelineStatus(it) : null;
        const cardDueBadge = renderTaskDueHtml(it, cardTimeline, isCardFinished);
        const cardIsOverdue = !isCardFinished && cardTimeline && cardTimeline.code === 'overdue';
        const cardTitleToneClass = isCardFinished
          ? 'font-medium text-[#284740] hover:text-[#1D3630]'
          : 'font-semibold text-[#0F172A] hover:text-slate-950';
        const completedCardTitleMarkHtml = '';
        const cardBorderClass = isCardFinished
          ? 'pw-task-finished bg-[#F8FBFA] border-[#9ED4C2] hover:bg-[#F3F8F6] hover:border-[#73BFA6]'`,
  'JS PW Card divider counter, titleTone and surface'
);

html = replaceExact(
  html,
  `        cardsHtml += \`
      <div class="pw-task-card relative border \${cardBorderClass} p-4 rounded-2xl shadow-sm space-y-3 transition-colors flex flex-col justify-between group">`,
  `        if (isCardFinished && !pwCardInsertedDoneDivider && pwCardUnfinishedCount > 0 && pwCardFinishedCount > 0) {
          cardsHtml += buildCompletedSectionDividerHtml(pwCardFinishedCount, 'col-span-full');
          pwCardInsertedDoneDivider = true;
        }

        cardsHtml += \`
      <div class="pw-task-card relative border \${cardBorderClass} p-4 rounded-2xl shadow-sm space-y-3 transition-colors flex flex-col justify-between group">`,
  'JS PW Card insert section divider'
);

html = replaceExact(
  html,
  `          <button type="button" onclick="openPersonalItemEditModal('\${it.id}')" class="pw-task-title block w-full bg-transparent border-0 p-0 text-left font-semibold \${cardTitleToneClass} text-[14px] cursor-pointer leading-snug break-words rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1">`,
  `          <button type="button" onclick="openPersonalItemEditModal('\${it.id}')" class="pw-task-title block w-full bg-transparent border-0 p-0 text-left \${cardTitleToneClass} text-[14px] cursor-pointer leading-snug break-words rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1">`,
  'JS PW Card button title font weight'
);

// 5. Inbox Task List: section divider + doneTone + surface + title
html = replaceExact(
  html,
  `      const rowsHtml = filteredEntries.map((entry, eIdx) => {`,
  `      const rpFinishedCount = filteredEntries.filter(e => isPersonalTaskFinished(e.item)).length;
      const rpUnfinishedCount = filteredEntries.length - rpFinishedCount;
      let rpInsertedDoneDivider = false;
      const buildInboxCompletedSectionDividerHtml = (count) => (
        '<div class="pw-task-section-divider" role="separator" aria-label="Đã hoàn thành (' + count + ')">' +
        '<span class="inline-flex items-center gap-1.5 shrink-0">' +
        '<i aria-hidden="true" class="fa-solid fa-circle-check text-[#059669] text-[11px]"></i>' +
        '<span>Đã hoàn thành (<span class="font-num tabular-nums">' + count + '</span>)</span>' +
        '</span>' +
        '</div>'
      );

      const rowsHtml = filteredEntries.map((entry, eIdx) => {`,
  'JS Inbox divider counter & helper'
);

html = replaceExact(
  html,
  `        const doneTone = 'bg-[#ECFDF5] text-[#065F46] border border-emerald-200/90';
        const doneAction = 'hover:bg-[#D1FAE5] hover:border-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2';`,
  `        const doneTone = 'pw-task-done-pill bg-[#ECFDF5] text-[#065F46] border border-[#9CCFBD]';
        const doneAction = 'hover:bg-[#D1FAE5] hover:border-[#73BFA6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2';`,
  'JS Inbox doneTone'
);

html = replaceExact(
  html,
  `        // 6. Đồng bộ v301: nền trắng sạch, đường viền xanh ngọc #53AD90 bao quanh việc đã hoàn thành (hover #F8FCFA / #469D81)
        const isFinished = isPersonalTaskFinished(it);
        const rowSurfaceClass = isFinished
          ? 'pw-task-finished bg-white border-[#53AD90] hover:bg-[#F8FCFA] hover:border-[#469D81]'
          : 'bg-white border-slate-200/90 hover:bg-[#F8FAFC] hover:border-slate-300';
        const leftCompletedBarHtml = '';

        // Lọc bỏ ghi chú tự động mặc định khi Quản lý sao chép vào hộp thư
        const rawNote = (entry.reportNotes || '').trim();
        const isAutoMgrNote = rawNote.includes('Đầu việc của Quản lý gửi vào hộp thư') || rawNote.includes('Bản sao đầu việc của Quản lý');
        const validStaffNote = (!isAutoMgrNote && rawNote) ? rawNote : '';

        return (
          '<div class="rp-task-row rp-task-grid ' + rpGridRoleClass + ' group relative w-full max-w-full overflow-hidden ' + rowSurfaceClass + ' hover:shadow-md rounded-2xl pl-4 pr-3 py-3 transition-colors duration-150 flex flex-col justify-between gap-2.5 border shadow-sm">' +`,
  `        // 6. Đồng bộ v302: nền xanh sương nhẹ #F8FBFA + viền dịu #9ED4C2 (hover #F3F8F6 / #73BFA6) + tiêu đề #284740 font-medium
        const isFinished = isPersonalTaskFinished(it);
        const rowSurfaceClass = isFinished
          ? 'pw-task-finished bg-[#F8FBFA] border-[#9ED4C2] hover:bg-[#F3F8F6] hover:border-[#73BFA6]'
          : 'bg-white border-slate-200/90 hover:bg-[#F8FAFC] hover:border-slate-300';
        const leftCompletedBarHtml = '';
        let dividerPrefixHtml = '';
        if (isFinished && !rpInsertedDoneDivider && rpUnfinishedCount > 0 && rpFinishedCount > 0) {
          dividerPrefixHtml = buildInboxCompletedSectionDividerHtml(rpFinishedCount);
          rpInsertedDoneDivider = true;
        }

        // Lọc bỏ ghi chú tự động mặc định khi Quản lý sao chép vào hộp thư
        const rawNote = (entry.reportNotes || '').trim();
        const isAutoMgrNote = rawNote.includes('Đầu việc của Quản lý gửi vào hộp thư') || rawNote.includes('Bản sao đầu việc của Quản lý');
        const validStaffNote = (!isAutoMgrNote && rawNote) ? rawNote : '';

        return (
          dividerPrefixHtml +
          '<div class="rp-task-row rp-task-grid ' + rpGridRoleClass + ' group relative w-full max-w-full overflow-hidden ' + rowSurfaceClass + ' hover:shadow-md rounded-2xl pl-4 pr-3 py-3 transition-colors duration-150 flex flex-col justify-between gap-2.5 border shadow-sm">' +`,
  'JS Inbox divider prefix and rowSurfaceClass'
);

html = replaceExact(
  html,
  `          '<div class="rp-task-title font-semibold text-[#0F172A] text-sm leading-snug break-words">' +`,
  `          '<div class="rp-task-title pw-task-title ' + (isFinished ? 'font-medium text-[#284740]' : 'font-semibold text-[#0F172A]') + ' text-sm leading-snug break-words">' +`,
  'JS Inbox title weight & color'
);

fs.writeFileSync(INDEX_PATH, html, 'utf8');
console.log('PATCH_TASK_HIERARCHY_V302_APPLIED');
