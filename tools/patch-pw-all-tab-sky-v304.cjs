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

// 1. HTML #pwTabBtn_all active tone -> sky-700
html = replaceExact(
  html,
  `            <!-- 1. Tất cả -->
            <button type="button" id="pwTabBtn_all" onclick="switchPersonalWorkspaceTab('all')" aria-pressed="true"
              class="pw-tab-btn px-3 py-1.5 rounded-xl text-xs flex items-center justify-center md:justify-start gap-1.5 shrink-0 cursor-pointer bg-slate-800 text-white border border-slate-800 shadow-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-1">
              <i aria-hidden="true" class="fa-solid fa-layer-group text-white text-xs shrink-0"></i>
              <span class="truncate">Tất cả</span>
              <span id="pwTabCount_all"
                class="px-2 py-0.5 rounded-full text-[11px] font-bold font-num tabular-nums bg-slate-600 text-white shrink-0">0</span>
            </button>`,
  `            <!-- 1. Tất cả -->
            <button type="button" id="pwTabBtn_all" onclick="switchPersonalWorkspaceTab('all')" aria-pressed="true"
              class="pw-tab-btn px-3 py-1.5 rounded-xl text-xs flex items-center justify-center md:justify-start gap-1.5 shrink-0 cursor-pointer bg-sky-700 text-white border border-sky-700 shadow-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1">
              <i aria-hidden="true" class="fa-solid fa-layer-group text-white text-xs shrink-0"></i>
              <span class="truncate">Tất cả</span>
              <span id="pwTabCount_all"
                class="px-2 py-0.5 rounded-full text-[11px] font-bold font-num tabular-nums bg-[#075985] text-white shrink-0">0</span>
            </button>`,
  'HTML #pwTabBtn_all sky-700'
);

// 2. PW_TAB_STYLE_MAP.all -> sky-700 active / crisp white + sky-900 + border-sky-200 inactive
html = replaceExact(
  html,
  `      all: {
        activeBtn: "bg-slate-800 text-white border border-slate-800 shadow-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-1",
        activeBadge: "px-2 py-0.5 rounded-full text-[11px] bg-slate-600 text-white font-bold font-num tabular-nums shrink-0",
        activeIcon: "fa-solid fa-layer-group text-white text-xs shrink-0",
        inactiveBtn: "pw-tab-btn px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 transition flex items-center justify-center md:justify-start gap-1.5 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 focus-visible:ring-offset-1",
        inactiveBadge: "px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-700 border border-slate-200 font-num font-bold tabular-nums shrink-0",
        inactiveIcon: "fa-solid fa-layer-group text-slate-600 text-xs shrink-0"
      },`,
  `      all: {
        activeBtn: "bg-sky-700 text-white border border-sky-700 shadow-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1",
        activeBadge: "px-2 py-0.5 rounded-full text-[11px] bg-[#075985] text-white font-bold font-num tabular-nums shrink-0",
        activeIcon: "fa-solid fa-layer-group text-white text-xs shrink-0",
        inactiveBtn: "pw-tab-btn px-3 py-1.5 rounded-xl text-xs font-semibold text-sky-900 bg-white hover:bg-sky-50 border border-sky-200/90 transition flex items-center justify-center md:justify-start gap-1.5 shrink-0 cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1",
        inactiveBadge: "px-2 py-0.5 rounded-full text-[11px] bg-sky-50 text-sky-800 border border-sky-200 font-num font-bold tabular-nums shrink-0",
        inactiveIcon: "fa-solid fa-layer-group text-sky-600 text-xs shrink-0"
      },`,
  'JS PW_TAB_STYLE_MAP.all sky-700'
);

// 3. Context strip icon for 'all' -> sky-600
html = replaceExact(
  html,
  `        } else {
          parts.push('<i class="fa-solid fa-layer-group text-slate-700 text-[11px] shrink-0"></i><span>Phạm vi: <b class="text-slate-800 font-bold">Tất cả công việc cá nhân</b></span>');
        }`,
  `        } else {
          parts.push('<i class="fa-solid fa-layer-group text-sky-600 text-[11px] shrink-0"></i><span>Phạm vi: <b class="text-slate-800 font-bold">Tất cả công việc cá nhân</b></span>');
        }`,
  'JS context strip icon sky-600'
);

fs.writeFileSync(INDEX_PATH, html, 'utf8');
console.log('PATCH_PW_ALL_TAB_SKY_V304_APPLIED');
