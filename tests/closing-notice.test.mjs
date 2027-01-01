import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const html = read('index.html');
function section(start, end) {
  const i = html.indexOf(start), j = html.indexOf(end, i + start.length);
  assert.ok(i >= 0 && j > i, start);
  return html.slice(i, j);
}
function fn(name) {
  const head = html.includes('    async function ' + name + '(') ? '    async function ' : '    function ';
  return section(head + name + '(', '\n    }') + '\n    }';
}
const source = [
  section('let _pcnMidnightTimer', 'function populatePeriodDropdown('),
  section('const STANDARDIZED_SYMBOLS =', 'function isFutureDay('),
  'const _accentCache = new Map(), _smartSymbolCache = new Map();',
  ...[
    'matrixUid','matrixPersonKey','readReportingDay','matrixDayColumns','assemblePeriodMatrix',
    'getExactStandardSymbolCode','getSmartSymbolInfo','isWarehousePersonalVehicleCountTask',
    'extractDefaultNumberFromMixedWarehouseValue','resolveReportingCell','resolveReportingRecord',
    'normalizeTaskTitleForMatch','normalizeDeptKey','removeAccents','isSharedGroupDeptClient','isDeptEquivalent',
    'isWarehouseLead','canCurrentUserEditMatrixRow','isAccountLockedOrPaused','isMeaningfulMatrixValue',
    'isUserInactiveInPeriod','parseTaskScope','parseTaskOrder','parseTaskPausedFrom','parseTaskValidUntil',
    'getVietnamPeriodEndUtc','isTaskEffectiveInPeriod','fetchAllMonthlyDailyReports','openDayEntryModal',
    'hasPeriodReachedClosingDeadline','isPeriodEffectivelyLocked','checkPeriodLockedState','updateModalDateBounds'
  ].map(fn)
].join('\n');

const employee = {id:7, fullName:'Trần An', role:'Nhân viên', department_id:1, department:'Văn phòng'};
const settle = () => new Promise(r => setImmediate(r));
function fixture() {
  const nodes = new Map(), timers = new Map(), calls = [];
  let serial = 0;
  const element = () => ({
    children:[], dataset:{}, attributes:{}, classList:{add(){},remove(){},toggle(){},contains:()=>true},
    setAttribute(k,v){this.attributes[k]=v}, removeAttribute(k){delete this.attributes[k]},
    appendChild(item){this.children.push(item)}, replaceChildren(){this.children=[]}, focus(){}, scrollIntoView(){}
  });
  function get(id) {
    if(!nodes.has(id)) nodes.set(id,element());
    return nodes.get(id);
  }
  get('modalEntryPeriodSelect').options=[{value:'12_2026'}];
  const users = [7,9].map(id => ({...employee,full_name:employee.fullName,id}));
  const tasks = users.map(u => ({id:u.id+10,assigned_user_id:u.id,department_id:1,task_name:'Việc',guide:''}));
  const ctx = {
    Date, Intl, AbortController, window:{innerWidth:390,__periodClosingNoticeNowOverride:'2027-01-01T00:00:00+07:00'},
    document:{getElementById:get,createElement:element}, currentUser:{...employee}, _authSessionEpoch:2,
    _tabSessionDetached:false, getPortalSessionToken:()=> 'test', getSharedPortalSessionToken:()=> 'test',
    _matrixCatalogCache:{epoch:2,users,tasks,depts:[{id:1,name:'Văn phòng'}],tasksFetchedAt:1},
    currentSelectedMonth:1,currentSelectedYear:2027, MATRIX_SCHEMA_VERSION:1,
    periodControl:{override:()=>null,revision:()=>0}, isDirectorOrAdmin:role=>role==='Admin',
    isAdminOrManager:()=>false,isDeputyDirector:()=>false,isStaffGroupLockedOrPaused:g=>g.isLocked,
    isUserCreatedAfterPeriod:()=>false, sortStaffGroupsUniformly:g=>g,calculateSmartRowTotalClient:()=>0,
    getLocalMatrixWritesMap:()=>({}), loadUserStatusHistoryFromCloud:async()=>({}), formatNumberWithCommas:String,
    navigateMatrixToDate:params=>calls.push(params),switchReportInputMode:mode=>calls.push(mode),
    populateModalEntryPeriodDropdown(){},syncBodyScrollLock(){},currentModalPeriodMonth:1,currentModalPeriodYear:2027,
    setTimeout(cb,delay){timers.set(++serial,{cb,delay});return serial},clearTimeout(id){timers.delete(id)},
    localStorage:{getItem(){throw Error('dismissal must not be consulted')}},
    supabase:{from(table){
      assert.equal(table,'daily_reports');
      return {select(){return this},gte(k,v){this.start=v;return this},lte(k,v){this.end=v;return this},
        order(){return this},or(filter){this.filter=filter;return this},abortSignal(signal){this.signal=signal;return this},
        range(){calls.push(this);return ctx.reply()}};
    }},
    reply:async()=>({data:[]})
  };
  vm.runInNewContext(source,ctx);
  const refresh = (extra={})=>ctx.refreshPeriodClosingNotice({bindLifecycle:false,...extra});
  const tick = delay=>{for(const [k,t] of [...timers])if(t.delay===delay){timers.delete(k);t.cb()}};
  return {ctx,refresh,get,calls,tick};
}
function reports(except = []) {
  return Array.from({length:31},(_,i)=>i+1).filter(i=>!except.includes(i)).map(day=>({
    task_id:17,user_id:7,report_date:'2026-12-'+String(day).padStart(2,'0'),
    num_val:day===2 ? null : 3, sym_val:day===2 ? 'P' : null
  }));
}

test('gate logo and caption are attached to both clipped drum faces throughout opening',()=>{
  const art=read('assets/tet-interior/v1/gate/art.html');
  const faces=art.split('<div class="gate-face">').slice(1).map(s=>s.split('<div class="seal">')[0]);
  assert.equal(faces.length,2);
  assert.equal(faces[0],faces[1]);
  assert.match(faces[0],/class="gate-brand"[\s\S]+class="gate-caption"/);
  assert.match(art,/\.gate-leaf\s*\{[^}]*overflow:\s*hidden/);
  assert.match(art,/\.is-opening \.gate-leaf\s*\{[^}]*open-gate/);
  assert.doesNotMatch(art,/\.is-opening[^{]*\.gate-(brand|caption)/);
  assert.equal(art.match(/id="springSystemName"/g).length,1);
});

test('Vietnam calendar includes all of day 04 and rolls December into January',()=>{
  const {ctx}=fixture();
  const state=now=>ctx.getPeriodClosingNoticeState({now:new Date(now),isDismissed:true});
  assert.equal(state('2026-12-31T16:59:59Z').visible,false);
  assert.equal(state('2026-12-31T17:00:00Z').prevPeriodLabel,'12/2026');
  assert.equal(state('2027-01-04T16:59:59Z').visible,true);
  assert.equal(state('2027-01-04T16:59:59Z').isFinalDay,true);
  assert.equal(state('2027-01-04T17:00:00Z').visible,false);
  assert.doesNotMatch(html,/ops_period_notice_dismissed|dismissPeriodClosingNotice/);
});

test('single scoped request, same-name staff separate, leave counts, dates and period are independent',async()=>{
  const {ctx,refresh,calls,get}=fixture();
  const rows=reports([3,31]);
  rows.push({task_id:19,user_id:9,report_date:'2026-12-03',num_val:1});
  ctx.reply=async()=>({data:rows});
  refresh(); refresh(); await settle();
  assert.equal(calls.length,1);
  assert.equal(calls[0].filter,'user_id.eq.7,task_id.in.(17)');
  assert.equal(calls[0].start,'2026-12-01');
  assert.equal(calls[0].end,'2026-12-31');
  assert.equal(refresh().kind,'missing');
  const chips=get('periodClosingDates').children;
  assert.deepEqual(chips.map(b=>b.textContent),['03/12','31/12']);
  await chips[1].onclick();
  assert.deepEqual({...calls.at(-1)},{year:2026,month:12,day:31,revealMatrix:true});
  assert.equal(get('periodClosingNoticeCtaText').textContent,'Mở kỳ báo cáo tháng 12');
  assert.match(chips[1].title,/31\/12 trên ma trận/);
  ctx.actOnClosingNotice();
  assert.deepEqual({...calls.at(-1)},{year:2026,month:12,day:undefined,revealMatrix:true});
  assert.equal(get('modalEntryDate').value,undefined);
  assert.equal(calls.length,3);
  ctx.actOnClosingNotice(4);
  ctx._tabSessionDetached=true;
  chips[0].onclick();
  assert.equal(calls.length,3);
});

test('refresh after save, pending local values, complete review and collapse only for this visit',async()=>{
  const {ctx,refresh,get,tick,calls}=fixture();
  ctx.reply=async()=>({data:reports([1])});
  refresh(); await settle();
  assert.equal(refresh().kind,'missing');
  ctx.getLocalMatrixWritesMap=()=>({a:{taskId:17,userId:7,dayNum:1,valToCache:5,synced:false}});
  ctx.invalidateClosingNotice(2026,12);tick(450);await settle();
  assert.equal(refresh().kind,'pending');
  ctx.getLocalMatrixWritesMap=()=>({});
  ctx.reply=async()=>({data:reports()});
  ctx.invalidateClosingNotice(2026,12);tick(450);await settle();
  assert.equal(refresh().kind,'complete');
  assert.match(refresh().title,/31\/31/);
  ctx.actOnClosingNotice();
  assert.deepEqual({...calls.at(-1)},{year:2026,month:12,day:undefined,revealMatrix:true});
  assert.equal(get('periodClosingStrip').hidden,true);
  ctx.toggleClosingNotice();
  assert.equal(get('periodClosingDetails').hidden,true);
  assert.equal(refresh().visible,true);
  ctx.disposePeriodClosingNotice();
  refresh();
  assert.equal(get('periodClosingDetails').hidden,false);
});

test('cancel stale account reads and failed requests never imply completion',async()=>{
  const {ctx,refresh,calls,get}=fixture();
  let resolveOld;
  ctx.reply=()=>new Promise(r=>{resolveOld=r});
  refresh(); await settle();
  ctx.currentUser={...employee,id:9};ctx._authSessionEpoch++;ctx._matrixCatalogCache.epoch++;
  ctx.reply=async()=>({error:new Error('offline')});
  refresh();await settle();
  assert.equal(calls[0].signal.aborted,true);
  resolveOld({data:reports()});await settle();
  assert.equal(refresh().kind,'error');
  assert.equal(get('periodClosingDates').children.length,1);
  ctx.reply=async()=>({data:[]});
  get('periodClosingDates').children[0].onclick();await settle();
  assert.equal(refresh().kind,'missing');
  assert.equal(get('periodClosingDates').children.length,31);
  get('periodClosingDates').children[30].onclick();
  assert.deepEqual({...calls.at(-1)},{month:12,year:2026,day:31,revealMatrix:true});
});

test('warehouse work cannot mask an empty personal row, leap days and unassigned users are handled',()=>{
  const {ctx}=fixture();
  const user={...employee,department:'Kho ống to',role:'Kho chính'};
  const data={queryYear:2028,queryMonth:2,dayCols:ctx.matrixDayColumns(2028,2,0),staffGroups:[]};
  assert.equal(ctx.summarizeClosingDays(data,user,{}).assigned,false);
  const values=Object.fromEntries(data.dayCols.map(d=>[d.dayNum,1]));
  const team={userId:7,department:user.department,isShared:true,tasks:[{dailyValues:values}]};
  data.staffGroups=[team,{...team,isPersonalInShared:true,tasks:[{dailyValues:{...values,29:0}}]}];
  const result=ctx.summarizeClosingDays(data,user,{});
  assert.deepEqual(Array.from(result.missing,d=>d.label),['29/02']);
  assert.equal(result.missing[0].scope,'Cá nhân');
  assert.throws(()=>ctx.summarizeClosingDays({...data,dayCols:[]},user,{}));
});

test('director has a review reminder without a personal query, locked days only navigate',async()=>{
  const {ctx,refresh,calls,get}=fixture();
  ctx.currentUser={id:1,role:'Admin'};
  assert.equal(refresh().kind,'review');assert.equal(calls.length,0);
  ctx.currentUser=employee;
  ctx.periodControl.override=()=>true;
  refresh();await settle();
  assert.equal(refresh().pillText,'Đã khóa sổ');
  get('periodClosingDates').children[0].onclick();
  assert.deepEqual({...calls.at(-1)},{month:12,year:2026,day:1,revealMatrix:true});
});

test('reuse verified matrix after first load without reading reports twice',async()=>{
  const {ctx,refresh,calls}=fixture();
  ctx._matrixCatalogCache=null;
  refresh();
  const matrix={queryMonth:12,queryYear:2026,dayCols:ctx.matrixDayColumns(2026,12,0),
    staffGroups:[{userId:7,tasks:[{dailyValues:{1:1}}]}]};
  refresh({matrix});await settle();
  assert.equal(refresh().kind,'missing');
  assert.equal(calls.length,0);
});

test('a late catalog recovers after timeout and incoming edits do not starve a slow read',async()=>{
  const {ctx,refresh,calls,tick}=fixture();
  const catalog=ctx._matrixCatalogCache;
  ctx._matrixCatalogCache=null;
  refresh();tick(10000);
  assert.equal(refresh().kind,'error');
  ctx._matrixCatalogCache=catalog;
  let finish;
  ctx.reply=()=>new Promise(resolve=>{finish=resolve});
  refresh({matrix:{queryYear:2027,queryMonth:1}});
  for(let i=0;i<8;i++)ctx.invalidateClosingNotice(2026,12,true);
  assert.equal(calls.length,1);
  assert.equal(calls[0].signal.aborted,false);
  finish({data:reports()});await settle();
  assert.equal(refresh().kind,'complete');
  assert.equal(calls.length,1);
});

test('a missing payload never turns into a month of missing reports',async()=>{
  const {ctx,refresh}=fixture();
  ctx.reply=async()=>({data:null,error:null});
  refresh();await settle();
  assert.equal(refresh().kind,'error');
});

test('notice waits for the correct matrix, then scrolls and highlights only the chosen column',async()=>{
  const {ctx,get,refresh}=fixture();
  const frames=[],pulses=[],reveals=[],periods=[];
  const matrix=get('tableScrollContainer');
  Object.assign(matrix,{
    dataset:{matrixRowsReady:'1',matrixPeriod:'2027_1'},clientWidth:320,clientHeight:500,scrollWidth:1800,scrollLeft:0,
    getBoundingClientRect:()=>({left:0}),
    scrollIntoView:()=>reveals.push(matrix.dataset.matrixPeriod),
    querySelector(selector){
      if(selector==='thead .col-fixed-task')return {getBoundingClientRect:()=>({right:80,width:80})};
      const day=Number(selector.match(/data-matrix-day="(\d+)"/)?.[1]);
      return day ? {getBoundingClientRect:()=>({left:80+(day-1)*50-matrix.scrollLeft,width:50,height:40})} : null;
    }
  });
  Object.assign(ctx,{
    _matrixCrossMonthAnchor:null,_matrixNavGeneration:0,_matrixAutoRaf:0,_matrixAutoCleanup:null,
    _matrixNavDisposeTimer:null,_matrixPendingScrollTimer:null,isDirectorDashboardInitial:false,
    getNavVietnamTodayParts:()=>({year:2027,month:1,day:1}),ensurePeriodSelectOption:()=>true,
    requestAnimationFrame:fn=>frames.push(fn),watchMatrixDefaultNavigation(){},
    restoreMatrixScrollSafely:left=>{matrix.scrollLeft=left},
    setActiveDateNavButton(){},highlightColumnPulse:day=>pulses.push(day),
    onPeriodChange({navTarget:t}){
      periods.push(get('reportPeriodSelect').value);
      ctx.currentSelectedYear=t.year;
      ctx.currentSelectedMonth=t.month;
      ctx.schedulePeriodDefaultNavIntent(t.year,t.month,t);
      ctx.wakeMatrixDefaultNavigation();
    }
  });
  const flush=()=>{while(frames.length)frames.shift()()};
  vm.runInNewContext(['navigateMatrixToDate','schedulePeriodDefaultNavIntent','matrixPeriodKey',
    'cancelPendingMatrixAutoScroll','hasValidMatrixDefaultNav','wakeMatrixDefaultNavigation',
    'measureMatrixDefaultNav'].map(fn).join('\n'),ctx);
  ctx.reply=async()=>({data:reports([3,31])});
  refresh();await settle();
  const chips=get('periodClosingDates').children;
  chips[1].onclick();flush();
  assert.deepEqual(periods,['12_2026']);
  assert.deepEqual(reveals,[]);
  assert.deepEqual(pulses,[]);
  matrix.dataset.matrixPeriod='2026_12';
  ctx.wakeMatrixDefaultNavigation();flush();
  assert.deepEqual(reveals,['2026_12']);
  assert.deepEqual(pulses,[31]);
  assert.ok(matrix.scrollLeft>1250);
  chips[0].onclick();flush();
  assert.deepEqual(pulses,[31,3]);
  assert.ok(matrix.scrollLeft<100);
  ctx.actOnClosingNotice();flush();
  assert.deepEqual(periods,['12_2026']);
  assert.deepEqual(pulses,[31,3]);
  assert.equal(reveals.length,3);
  assert.equal(get('modalEntryDate').value,undefined);
});

test('period button follows the calendar even for an open, non-December period',()=>{
  const {ctx,refresh,get,calls}=fixture();
  ctx.currentUser={id:1,role:'Admin'};
  ctx.window.__periodClosingNoticeNowOverride='2028-03-04T23:59:00+07:00';
  refresh();
  assert.equal(get('periodClosingNoticeCtaText').textContent,'Mở kỳ báo cáo tháng 2');
  ctx.actOnClosingNotice();
  assert.deepEqual({...calls.at(-1)},{month:2,year:2028,day:undefined,revealMatrix:true});
});
