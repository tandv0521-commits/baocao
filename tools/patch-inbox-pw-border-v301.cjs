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

// 1. Add INBOX_PW_OPTION1_V301 emerald border styling for completed tasks across Inbox + Personal Workspace
html = replaceExact(
  html,
  `    @media (forced-colors: active) {
      #rpBoxReportsList :is(button, input[type="checkbox"]):focus-visible,
      #pwItemsList :is(button, input[type="checkbox"]):focus-visible {
        outline: 2px solid Highlight;
        outline-offset: 2px;
      }
    }
  </style>`,
  `    @media (forced-colors: active) {
      #rpBoxReportsList :is(button, input[type="checkbox"]):focus-visible,
      #pwItemsList :is(button, input[type="checkbox"]):focus-visible {
        outline: 2px solid Highlight;
        outline-offset: 2px;
      }
    }

    /* INBOX_PW_OPTION1_V301 */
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
  'CSS add INBOX_PW_OPTION1_V301 rules'
);

// 2. Sync Personal Workspace List View finished row border
html = replaceExact(
  html,
  `          // Đồng bộ Phương án 1 (Operate + Quieter): nền trắng sạch, bỏ vạch 5px và gradient đậm, trạng thái phân tách bằng pill dịu mắt
          const rowSurfaceClass = isFinished
            ? 'pw-task-finished bg-white border-slate-200/90 hover:bg-[#F8FAFC] hover:border-slate-300'`,
  `          // Đồng bộ v301: nền trắng sạch, đường viền xanh ngọc #53AD90 bao quanh việc đã hoàn thành (hover #F8FCFA / #469D81)
          const rowSurfaceClass = isFinished
            ? 'pw-task-finished bg-white border-[#53AD90] hover:bg-[#F8FCFA] hover:border-[#469D81]'`,
  'JS PW List rowSurfaceClass'
);

// 3. Sync Personal Workspace Card View finished card border
html = replaceExact(
  html,
  `        const cardBorderClass = isCardFinished
          ? 'pw-task-finished bg-white border-slate-200/90 hover:bg-[#F8FAFC] hover:border-slate-300'`,
  `        const cardBorderClass = isCardFinished
          ? 'pw-task-finished bg-white border-[#53AD90] hover:bg-[#F8FCFA] hover:border-[#469D81]'`,
  'JS PW Card cardBorderClass'
);

// 4. Inbox task list finished row border
html = replaceExact(
  html,
  `        // 6. Phương án 1 (Operate + Quieter): nền trắng sạch, bỏ gradient đậm & vạch trái 5px, chữ tiêu đề đậm sắc nét
        const isFinished = isPersonalTaskFinished(it);
        const rowSurfaceClass = (isFinished ? 'pw-task-finished ' : '') + 'bg-white border-slate-200/90 hover:bg-[#F8FAFC] hover:border-slate-300';`,
  `        // 6. Đồng bộ v301: nền trắng sạch, đường viền xanh ngọc #53AD90 bao quanh việc đã hoàn thành (hover #F8FCFA / #469D81)
        const isFinished = isPersonalTaskFinished(it);
        const rowSurfaceClass = isFinished
          ? 'pw-task-finished bg-white border-[#53AD90] hover:bg-[#F8FCFA] hover:border-[#469D81]'
          : 'bg-white border-slate-200/90 hover:bg-[#F8FAFC] hover:border-slate-300';`,
  'JS Inbox rowSurfaceClass'
);

// 5. Remove "Đã đọc" and "Đã chuyển" pills in renderRpBoxSendersUI (keep "Chưa đọc")
html = replaceExact(
  html,
  `        const readStatusPill = isUnread
          ? '<span class="rp-read-pill rp-read-pill-unread inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] leading-4 font-semibold bg-blue-100 text-blue-800 border border-blue-300 shrink-0 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-blue-700" aria-hidden="true"></span><span>Chưa đọc</span></span>'
          : (canToggleRead
            ? '<span class="rp-read-pill rp-read-pill-read inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] leading-4 font-medium bg-slate-100 text-slate-600 border border-slate-200 shrink-0 whitespace-nowrap"><i aria-hidden="true" class="fa-solid fa-check text-[9.5px] text-emerald-700"></i><span>Đã đọc</span></span>'
            : (isManagerOrAbove && isOwn
              ? '<span class="rp-read-pill rp-read-pill-own inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] leading-4 font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0 whitespace-nowrap"><i aria-hidden="true" class="fa-solid fa-inbox text-[9.5px] text-indigo-600"></i><span>Đã chuyển</span></span>'
              : ''));`,
  `        const readStatusPill = isUnread
          ? '<span class="rp-read-pill rp-read-pill-unread inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] leading-4 font-semibold bg-blue-100 text-blue-800 border border-blue-300 shrink-0 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-blue-700" aria-hidden="true"></span><span>Chưa đọc</span></span>'
          : '';`,
  'JS Senders remove read & transferred pills'
);

fs.writeFileSync(INDEX_PATH, html, 'utf8');
console.log('PATCH_INBOX_PW_BORDER_V301_APPLIED');
