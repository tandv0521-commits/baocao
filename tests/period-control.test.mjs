// node --test tests/period-control.test.mjs  (no network or production credentials)
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const control = readFileSync(new URL('../period-control.js', import.meta.url), 'utf8');
const parts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
const app = parts.find(src => src.includes('function getDailyReportingProgressData('));
const functions = [
  'matrixUid','matrixStaffValue','matrixStaffLabel','matrixSelectedId','matrixPersonMatches',
  'matrixPersonKey','getScopedDataForCurrentUser','isWarehouseLead','getUserAssignedTaskCount',
  'getDailyReportingProgressData','getDashboardAnalyticsData','countTotalPeopleInDept',
  'resolveFocusedFollowUpEntity','compareFollowUpPriority','readReportingDay',
  'summarizeLeaveSymbols','isFollowUpItemBelongToUser','hasPeriodReachedClosingDeadline',
  'isPeriodEffectivelyLocked','checkPeriodLockedState','closePeriodLockModal',
  'resolveReportingCell','formatNumberWithCommas','isWarehousePersonalVehicleCountTask',
  'isSameWorkUser','populateStaffDropdown','getLocalMatrixWritesStorageKey'
];
function extract(name) {
  const at = app.indexOf('    function ' + name + '(');
  assert.ok(at >= 0, name);
  const end = app.indexOf('\n    }', at);
  return app.slice(at, end+6);
}
const core = functions.map(extract).join('\n');
const staff = id => ({id, fullName:'Trần An',department:'Văn phòng',role:'Nhân viên'});
const row = (id,values) => ({userId:id,staffName:'Trần An',department:'Văn phòng',tasks:[{dailyValues:values}]});
const data = {dayCols:[1,2].map(i=>({dayNum:i,label:'0'+i+'/12',colIndex:i})),
  staffGroups:[row(1,{1:2}),row('2',{2:3})]};
function server(){
  const state = {revision:0,locked:null,queues:new Map(),calls:[],offline:false};
  state.call = async (rpc,args) => {
    assert.equal(rpc,'rpc_dvkh_period_control');
    if(state.offline) throw new Error('Mất mạng');
    const {p_action: action,p_device:device,p_locked:locked,p_revision:revision,p_qty:qty} = args;
    state.calls.push(action);
    let status = 'OK';
    if(action !== 'read') assert.equal(args.p_period,'2026-12-01');
    if(action === 'pending') state.queues.set(device,qty);
    const pending = Array.from(state.queues.values()).reduce((a,b)=>a+b,0);
    if(action === 'set') {
      if(state.conflict || state.revision!==revision) status='STALE';
      else if(locked && pending) status='PENDING';
      else { state.revision++; state.locked=locked; }
    }
    return {data:{status,states:[{period:'2026-12',revision:state.revision,locked:state.locked,pending,own:state.queues.get(device)||0}]}};
  };
  return state;
}
function client(db=server(),device='A'){
  const disk=new Map(), notes=[], select={options:[],appendChild(opt){this.options.push(opt)}};
  const ctx={
    console, setTimeout, clearTimeout, crypto:{randomUUID:()=>device},
    localStorage:{getItem:k=>k.startsWith('ops_period_lock_')?'false':device},
    document:{getElementById:k=>k==='adminStaffSelect'?select:{classList:{add(){}}},createElement:()=>({})},
    currentSelectedStaff:'TẤT CẢ',currentSelectedDept:'TẤT CẢ',currentSelectedYear:2026,currentSelectedMonth:12,
    currentPeriodLocked:true,currentUser:staff(1),_authSessionEpoch:1,_tabSessionDetached:false,_matrixNumFmtEnUs6:null,
    _activeMatrixCellSaveCount:0,_matrixCellLiveAutosaveTimer:null,_matrixLedgerFlushInFlight:new Map(),
    _pendingLocalWriteStorageKeys:new Set(),_localMatrixWritesMemCache:new Map(),_matrixRealtimeChannel:null,
    dvkhStore:{ready:Promise.resolve(true),keys:()=>Array.from(disk.keys()),flush:async()=>true,
      readLedgers:async f=>new Map([...disk].filter(([k])=>f(k))),removeItem(){}},
    getPortalSessionToken:()=>device,getSharedPortalSessionToken:()=>device,
    getVietnamDateParts:()=>({year:2027,month:1,day:5}),invokeRpcWithTimeout:db.call,
    canManageWorkAssignments:()=>true,showToast:m=>notes.push(m),flushUnsyncedLocalMatrixWrites:async()=>{},
    invalidateMatrixCachesForPeriods(){},syncSelectedPeriodLockFromEffectiveState(){ctx.currentPeriodLocked=ctx.isPeriodEffectivelyLocked(2026,12)},loadMatrixData:async()=>{},
    isStaffGroupLockedOrPaused:()=>false,isSharedGroupDeptClient:()=>false,isCurrentUserExecutiveOrManager:()=>true,
    isDeptEquivalent:(a,b)=>a===b,sortStaffGroupsUniformly:a=>a,removeAccents:s=>s,normalizeDeptKey:s=>s,
    dashboardStaffListCache:[],globalInitData:{deptMap:{'Văn phòng':[staff(1),staff(2)]}},
    isDirectorOrAdmin:()=>true,isLockedStaffVisibleInCurrentPeriod:()=>true,isAccountLockedOrPaused:()=>false,
    getPastPeriodHistoricalStaffFromMatrix:()=>[],renderDashboardStaffPicker(){},updateDashboardStaffPickerUI(){},
    disk,notes,select
  };
  vm.createContext(ctx);
  vm.runInContext(control+'\n'+core+'\nthis.pc = periodControl',ctx);
  ctx.toggle=async()=>{ctx.pc.rememberModal(2026,12,ctx.isPeriodEffectivelyLocked(2026,12));await ctx.pc.confirm()};
  return ctx;
}
test('JavaScript parses, cache version upgraded, no local lock overrides',()=>{
  for(const src of parts) new vm.Script(src);
  assert.doesNotMatch(app,/ops_period_lock_/);
  assert.match(app,/groupKey = matrixPersonKey\(groupUserId,/);
  assert.match(app,/MATRIX_SCHEMA_VERSION = 314/);
  assert.match(html,/src="\.\/period-control.js\?v=474"/);
});
test('two employees with equal names each have 50% coverage and separate filters',()=>{
  const c=client();
  c.getVietnamDateParts=()=>({year:2026,month:12,day:3});
  const result=c.getDailyReportingProgressData(data);
  assert.equal(result.pendingList.length,2);
  assert.equal(c.countTotalPeopleInDept(data.staffGroups),2);
  assert.deepEqual(Array.from(result.entitiesList,it=>it.coveragePct),[50,50]);
  assert.equal(c.isFollowUpItemBelongToUser(result.entitiesList[1],staff(1)),false);
  assert.equal(c.getUserAssignedTaskCount(staff('1'),data),1);
  assert.equal(c.isSameWorkUser({id:1,username:'a'},{id:2,username:'a'}),false);
  c.populateStaffDropdown('TẤT CẢ');
  assert.notEqual(c.select.options[1].value,c.select.options[2].value);
  assert.notEqual(c.select.options[1].innerText,c.select.options[2].innerText);
  c.currentSelectedStaff=c.select.options[2].value;
  const view=c.getDashboardAnalyticsData(data);
  assert.equal(view.staffGroups.length,1);
  assert.equal(view.staffGroups[0].userId,'2');
  assert.equal(c.resolveFocusedFollowUpEntity(result.entitiesList,{kind:'entity',displayName:'Trần An',deptName:'Văn phòng',userId:'2'}).userId,'2');
  c.isCurrentUserExecutiveOrManager=()=>false;
  assert.equal(c.getScopedDataForCurrentUser(data).staffGroups.length,1);
  assert.equal(c.getScopedDataForCurrentUser(data).staffGroups[0].userId,1);
});
test('shared warehouse count excludes repeated personal IDs and distinguishes namesakes',()=>{
  const c=client(), warehouse={isShared:true,department:'Kho',userId:1,memberList:[staff(1),staff(2)]};
  assert.equal(c.countTotalPeopleInDept([warehouse,{...row('2',{}),isShared:true,isPersonalInShared:true}]),2);
  assert.equal(c.isWarehouseLead(staff(2),warehouse),false);
  assert.equal(c.isWarehouseLead(staff('1'),warehouse),true);
});
test('Vietnam cutoff, previous year, manual reopen and relock propagate to another browser',async()=>{
  const db=server(),a=client(db),b=client(db,'B');
  a.getVietnamDateParts=()=>({year:2027,month:1,day:4});
  assert.equal(a.checkPeriodLockedState(12,2026),false);
  await a.toggle();
  assert.ok(db.calls.every(action => action === 'read'));
  a.getVietnamDateParts=b.getVietnamDateParts;
  assert.equal(a.checkPeriodLockedState(12,2026),true);
  await a.toggle();
  assert.equal(db.locked,false);
  await b.pc.refresh(true);
  assert.equal(b.checkPeriodLockedState(12,2026),false);
  await a.toggle();
  await b.pc.refresh(true);
  assert.equal(b.checkPeriodLockedState(12,2026),true);
  assert.equal(db.revision,2);
});
test('other device pending blocks close, successful retry permits close',async()=>{
  const db=server(),a=client(db);
  await a.toggle();
  db.queues.set('B',3);
  await a.toggle();
  assert.equal(db.locked,false);
  assert.ok(a.notes.some(n=>n.includes('3 ô')));
  db.queues.set('B',0);
  await a.toggle();
  assert.equal(db.locked,true);
});
test('local retry is awaited, ignores unrelated month, blocks other account on same device',async()=>{
  const db=server(),a=client(db);
  await a.toggle();
  const own='ops_matrix_local_writes_u1_2026_12',other='ops_matrix_local_writes_u2_2026_12';
  for(const k of [own,other,'ops_matrix_local_writes_u1_2026_11'])a.disk.set(k,'{"1_5":{"synced":false}}');
  a.flushUnsyncedLocalMatrixWrites=async()=>{await Promise.resolve();a.disk.delete(own)};
  await a.toggle();
  assert.equal(db.locked,false);
  assert.equal(a.disk.has(own),false);
  a.disk.delete(other);
  await a.toggle();
  assert.equal(db.locked,true);
});
test('offline, busy, corrupt local data and unavailable storage do not close a period',async()=>{
  const db=server(),a=client(db);
  await a.toggle();
  db.offline=true;await a.toggle();db.offline=false;
  a._activeMatrixCellSaveCount=1;await a.toggle();a._activeMatrixCellSaveCount=0;
  a.disk.set('ops_matrix_local_writes_u1_2026_12','bad JSON');await a.toggle();a.disk.clear();
  a.dvkhStore.ready=Promise.resolve(false);await a.toggle();
  assert.equal(db.calls.filter(x=>x==='set').length,1);
  assert.equal(db.locked,false);
});
test('stale modal, changed period, changed session and missing role never toggle',async()=>{
  const db=server(),a=client(db),b=client(db,'B');
  a.pc.rememberModal(2026,12,true);
  await b.toggle();await a.pc.confirm();
  assert.equal(db.revision,1);
  a.pc.rememberModal(2026,12,false);a.currentSelectedMonth=11;await a.pc.confirm();
  a.currentSelectedMonth=12;a.pc.rememberModal(2026,12,false);a._authSessionEpoch++;await a.pc.confirm();
  a.canManageWorkAssignments=()=>false;await a.toggle();
  assert.equal(db.revision,1);
});
test('concurrent clicks and stale server revisions cannot overwrite another change',async()=>{
  const db=server(),a=client(db);
  a.pc.rememberModal(2026,12,true);
  await Promise.all([a.pc.confirm(),a.pc.confirm()]);
  assert.equal(db.revision,1);
  db.conflict=true;
  await a.toggle();
  assert.equal(db.revision,1);
});
test('last-day retry checks only the closing period and never clears another device',async()=>{
  const db=server(),a=client(db);
  a.getVietnamDateParts=()=>({year:2027,month:1,day:4});
  a.currentPeriodLocked=false;
  const sent=[];
  a.flushUnsyncedLocalMatrixWrites=async(y,m)=>{sent.push(y+'-'+m)};
  db.queues.set('A',1);
  db.queues.set('B',2);
  a.disk.set('ops_matrix_local_writes_u1_2026_12','{"1_5":{"synced":false}}');
  assert.equal(await a.pc.refresh(true),true);
  assert.equal(await a.pc.refresh(true),true);
  assert.deepEqual(sent,['2026-12']);
  assert.equal(db.queues.get('B'),2);
  a.pc.reset();
});
test('the browser sends no actor, role or credential in the RPC payload',async()=>{
  const db=server(),call=db.call;
  const inputs=[];
  db.call=(name,params)=>{inputs.push(params);return call(name,params)};
  const a=client(db);
  await a.toggle();
  assert.ok(inputs.some(o=>o.p_action==='set'));
  for(const body of inputs) assert.ok(Object.keys(body).every(k=>['p_action','p_device','p_period','p_qty','p_revision','p_locked'].includes(k)));
});

