// node --test tests/report-sync.test.mjs. No network, credentials or staff records.
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const src = p => readFileSync(new URL('../'+p, import.meta.url), 'utf8').replace(/\r\n/g,'\n');
const html = src('index.html');
const moduleSource = src('report-sync.js');
const month = '2026-12-01';
function extract(name) {
  const start = html.search(new RegExp('    (?:async )?function '+name+'\\('));
  assert.ok(start >= 0,name);
  return html.slice(start,html.indexOf('\n    }',start)+6);
}
const row = (id,value=id,clock='2026-12-01T04:00:00.000001+00:00') => ({
  id,task_id:id,user_id:11,report_date:month,num_val:value,sym_val:null,text_val:null,updated_at:clock
});
const full = (rows,revision=10,cursor=9) => ({period:month,revision,cursor,full:true,touched:null,rows});
const patch = (touched,rows,revision=11,cursor=12) => ({period:month,revision,cursor,full:false,touched,rows});
const parseTime = ['_parseIsoToMsAndMicros','_parseIsoToEpochMicros'].map(extract).join('\n');
function client() {
  const replica = vm.runInNewContext(moduleSource+'\n'+parseTime+'\ncreateDvkhReportSync(_parseIsoToEpochMicros)',{DOMException});
  const calls=[];
  const read=(reply,options={})=>replica.read({
    scope:[1,11,0],period:month,minimum:0,isLive:()=>true,
    request:async args=>{
      calls.push({...args});
      return typeof reply==='function' ? reply(args) : {data:reply};
    },
    fallback:()=>assert.fail('unexpected paged load'),...options
  });
  return {replica,read,calls};
}

test('v474 includes the sync module in the critical shell and deployment',()=>{
  const release=html.match(/const APP_VERSION = '(v\d+)'/)[1];
  assert.ok(src('sw.js').includes('baocao-dvkh-pwa-'+release));
  assert.match(html,/src="\.\/report-sync.js\?v=474"/);
  assert.equal(src('sw.js').match(/report-sync\.js\?v=474/g).length,2);
  assert.match(src('.github/scripts/stage-pages.mjs'),/'report-sync\.js'/);
  assert.ok(html.includes("supabase.rpc('rpc_dvkh_report_changes', args)"));
});

test('3,525 rows on first load, one changed row next, no re-read on a duplicate',async()=>{
  const {read,replica,calls}=client();
  const initial=await read(full(Array.from({length:3525},(_,i)=>row(i+1))));
  assert.equal(initial.rows.length,3525);
  assert.deepEqual(calls[0],{p_month:month,p_since:null,p_after:null});
  assert.equal(replica.signal('edit-1'),true);
  const next=await read(patch([2],[row(2,15)]));
  assert.equal(next.rows.length,3525);
  assert.equal(next.byId.get(2).num_val,15);
  assert.equal(initial.byId.get(2).num_val,2);
  assert.deepEqual(calls[1],{p_month:month,p_since:10,p_after:9});
  assert.equal(replica.signal('edit-1'),false);
  assert.equal(await read(null),next);
  assert.equal(calls.length,2);
});

test('multi-cell edits, empty values, new rows, deletes and exact timestamp ordering',async()=>{
  const {read,replica}=client();
  await read(full([row(1),row(2),row(3)]));
  replica.signal();
  const next=await read(patch([1,2,4,5],[row(1,null),row(4,7,'2026-12-01T04:00:00.000002Z'),row(5,0)]));
  assert.deepEqual(Array.from(next.rows,r=>r.id),[1,3,5,4]);
  assert.equal(next.byId.get(1).num_val,null);
  assert.equal(next.byId.get(5).num_val,0);
  assert.equal(next.byId.has(2),false);
  replica.signal();
  const deleted=await read(patch([1],[],12,14));
  assert.equal(deleted.byId.has(1),false);
  assert.equal(deleted.byId.get(3).num_val,3);
});

test('a new revision bypasses short reuse and a history gap replaces the whole replica',async()=>{
  const {read,calls}=client();
  await read(full([row(1),row(2)]));
  const reset=await read(full([row(3)],490,500),{minimum:490});
  assert.equal(calls.length,2);
  assert.deepEqual(Array.from(reset.byId.keys()),[3]);
  const later=await read(patch([4],[row(4)],491,520),{minimum:491});
  assert.equal(later.byId.size,2);
  assert.equal(calls.at(-1).p_after,500);
});

test('invalid patch retries from scratch, incomplete data cannot advance the cursor',async()=>{
  const {read,replica,calls}=client();
  await read(full([row(1)]));
  replica.signal();
  const bad=patch([1],[row(2)]);
  await assert.rejects(read(bad),/hợp lệ/);
  assert.equal(calls.at(-1).p_since,null);
  const recovered=await read(args=>({data:args.p_since===null?full([row(4)],12,13):bad}));
  assert.equal(calls.at(-2).p_after,9);
  assert.equal(recovered.byId.get(4).id,4);
  replica.signal();
  await assert.rejects(read(full([{...row(5),report_date:'2027-01-01'}],13,17)));
  await assert.rejects(read(full([row(6)],11,10)));
});

test('offline recovery and no fallback on failed authentication',async()=>{
  const {read,replica,calls}=client();
  await read(full([row(3)]));
  replica.signal();
  await assert.rejects(read(()=>{throw new Error('offline')}),/offline/);
  await assert.rejects(read(()=>({error:{code:'P0001',message:'SESSION_INVALID'}})),{code:'P0001'});
  const next=await read(patch([3],[row(3,28)]));
  assert.equal(next.rows[0].num_val,28);
  assert.equal(calls.at(-1).p_since,10);
});

test('no raw cache is shared across accounts, periods, lock revisions or logout',async()=>{
  const {read,replica,calls}=client();
  await read(full([row(1)]));
  await read(full([]),{scope:[1,11,1]});
  await read(full([]),{scope:[2,22,0]});
  await read({...full([]),period:'2027-01-01'},{period:'2027-01-01'});
  assert.ok(calls.every(x=>x.p_after===null));
  replica.signal();
  let release;
  const pending=read(()=>new Promise(r=>{release=r}));
  replica.reset();
  release({data:full([row(1)])});
  await assert.rejects(pending,{name:'AbortError'});
  const result=await read(full([]));
  assert.equal(result.rows.length,0);
  assert.equal(calls.at(-1).p_after,null);
});

test('an obsolete response arriving last cannot undo a newer change',async()=>{
  const {read,replica}=client();
  let finish;
  const first=read(()=>new Promise(r=>{finish=r}));
  replica.signal();
  await read(full([row(1,77)],13,15));
  finish({data:full([row(1,1)],10,9)});
  await assert.rejects(first,{name:'AbortError'});
  assert.equal((await read(null)).byId.get(1).num_val,77);
});

test('during API schema reload, paged fallback stays unversioned',async()=>{
  const {read,calls}=client();
  const fallback=async()=>[row(9)];
  const r=await read(()=>({error:{code:'PGRST202'}}),{fallback});
  assert.equal(r.revision,null);
  assert.equal((await read(null,{fallback})).rows[0].id,9);
  assert.equal(calls.length,1);
});

function screen() {
  const timers=new Map(), applied=[], sends=[];
  let seq=0;
  const ctx={
    document:{getElementById:()=>null},_activeMatrixLoadAbortCtrl:null,
    DOMException,AbortController,console,Date,Number,Promise,_matrixSyncGeneration:0,
    _matrixPeriodFetchToken:1,_authSessionEpoch:1,_matrixCatalogInvalidationGen:1,
    currentUser:{id:11},currentSelectedMonth:12,currentSelectedYear:2026,currentPeriodLocked:false,
    _silentRefreshTimer:null,_pendingSyncSenderName:'',_isSilentRefreshing:false,
    _hasPendingSilentRefresh:false,_silentBurstStarted:0,_activeMatrixCellSaveCount:0,
    MATRIX_CLIENT_INSTANCE_ID:'self',_syncPulseState:{periods:{},pendingPeriods:{}},
    _matrixInFlightMap:new Map(),getMatrixPeriodInvalidationGen:()=>1,
    isHistoricalOrLockedPeriod:()=>ctx.currentPeriodLocked,
    canManagerSeeSenderLiveNotification:()=>false,ntpCreateTaggedAbortError:()=>new Error('abort'),
    setTimeout(fn,ms){ timers.set(++seq,{fn,ms});return seq },
    clearTimeout(id){timers.delete(id)},
    applyFreshMatrixSafely(m){applied.push(m);ctx.acknowledgeMatrixReports(m);return true},
    supabase:{rpc(name,args){
      assert.equal(name,'rpc_dvkh_report_changes');
      sends.push({...args});
      return {abortSignal:()=>Promise.resolve({data:args.p_since==null ?
        full([row(1,1)]) : patch([1],[row(1,2)])})};
    }}
  };
  const names=['readMonthlyReportChanges','acknowledgeMatrixReports','fetchMatrixFromSupabase',
    'scheduleSilentMatrixRefresh','silentRefreshMatrixData','handleDailyReportsPostgresChange',
    'handleIncomingMatrixBroadcast','applyLocalMatrixWritesToMatrixObj'];
  vm.runInNewContext(moduleSource+'\n'+parseTime+'\nconst matrixReportSync=createDvkhReportSync(_parseIsoToEpochMicros);\n'+
    names.map(extract).join('\n'),ctx);
  const periodSection=html.slice(html.indexOf('// 4. Period revisions'),html.indexOf('// 5. Personal workspace revision'));
  assert.ok(periodSection.includes('_syncPulseState.periods[ym]'));
  vm.runInNewContext('function receivePulse(data){const catalogChanged=false;\n'+periodSection+'\n}',ctx);
  ctx._executeMatrixFetchFromSupabase=async(m,y,signal)=>{
    const s=await ctx.readMonthlyReportChanges(month,'2026-12-31',signal,[1,11,0],()=>true);
    return {staffGroups:[],queryYear:y,queryMonth:m,_sessionEpoch:1,_reportRevision:s.revision,_reportWrites:s.writes,rows:s.rows};
  };
  const flush=async()=>{
    for(const [id,t] of Array.from(timers)){
      if(t.ms>=12000)continue;
      timers.delete(id); t.fn();
    }
    await new Promise(resolve=>setImmediate(resolve));
  };
  return {ctx,flush,timers,applied,sends};
}

test('two simultaneous consumers share a request and cancelling one preserves the other',async()=>{
  const {ctx,sends,timers}=screen();
  let finish,signal;
  ctx._executeMatrixFetchFromSupabase=(m,y,s)=>{
    signal=s;sends.push(m);
    return new Promise(resolve=>{finish=resolve});
  };
  const ctrl=new AbortController();
  const a=ctx.fetchMatrixFromSupabase(12,2026,{signal:ctrl.signal});
  const b=ctx.fetchMatrixFromSupabase(12,2026);
  ctrl.abort();
  assert.equal(signal.aborted,false);
  finish(42);
  assert.deepEqual(await Promise.all([a,b]),[42,42]);
  assert.equal(sends.length,1);
  assert.equal(timers.size,0);
});

test('Postgres, Broadcast and pulse reconcile one edit once, duplicate signals cause no load',async()=>{
  const {ctx,flush,timers,applied,sends}=screen();
  await ctx.silentRefreshMatrixData();
  const pg={new:row(1,2),eventType:'UPDATE',commit_timestamp:'2026-12-01T01:02:03Z'};
  const bc={payload:{action:'cell_saved',clientId:'other',mutationId:'edit-2',targetMonth:12,targetYear:2026}};
  ctx.handleDailyReportsPostgresChange(pg);
  ctx.handleIncomingMatrixBroadcast(bc);
  ctx.receivePulse({periods:{'2026-12':11}});
  assert.equal(timers.size,1);
  await flush();
  assert.equal(sends.length,2);
  assert.equal(sends[1].p_since,10);
  assert.equal(applied[1].rows[0].num_val,2);
  assert.equal(ctx._syncPulseState.periods['2026-12'],11);
  assert.equal(ctx._syncPulseState.pendingPeriods['2026-12'],undefined);
  ctx.handleDailyReportsPostgresChange(pg);
  ctx.handleIncomingMatrixBroadcast(bc);
  assert.equal(timers.size,0);
});

test('refresh while editing waits, a changed month or newly locked period rejects late results',async()=>{
  const {ctx,applied,sends,flush}=screen();
  ctx._activeMatrixCellSaveCount=1;
  assert.equal(await ctx.silentRefreshMatrixData(),false);
  assert.equal(ctx._hasPendingSilentRefresh,true);
  assert.equal(sends.length,0);
  ctx._activeMatrixCellSaveCount=0;
  ctx.scheduleSilentMatrixRefresh(200);
  ctx.currentSelectedMonth=11;
  await flush();
  assert.equal(sends.length,0);
  ctx.currentSelectedMonth=12;
  const delayed=ctx.silentRefreshMatrixData();
  ctx.currentPeriodLocked=true;
  assert.equal(await delayed,false);
  assert.equal(applied.length,0);
  assert.equal(ctx._syncPulseState.periods['2026-12'],undefined);
});

test('unsent edits stay on top of server data while synced entries do not mask another device',()=>{
  const {ctx}=screen();
  const task={taskId:1,dailyValues:{1:2,2:40}};
  Object.assign(ctx,{
    isPeriodEffectivelyLocked:()=>false,buildMatrixTaskContext:()=>({}),
    isWarehousePersonalVehicleCountTask:()=>false,
    getLocalMatrixWritesMap:()=>({a:{taskId:1,dayNum:1,val:60,synced:false},b:{taskId:1,dayNum:2,val:1,synced:true}}),
    calculateSmartRowTotalClient:d=>d[1]+d[2],resolveReportingRecord:item=>({value:item.val})
  });
  ctx.applyLocalMatrixWritesToMatrixObj({staffGroups:[{tasks:[task]}]},2026,12);
  assert.deepEqual(task.dailyValues,{1:60,2:40});
  assert.equal(task.monthTotal,100);
});

test('late pulse and delayed Broadcast do not repeat an applied read; next edit still loads',async()=>{
  const {ctx,timers,sends,flush}=screen();
  await ctx.silentRefreshMatrixData();
  ctx.receivePulse({periods:{'2026-12':11}});
  await flush();
  assert.equal(sends.length,2);
  ctx.receivePulse({periods:{'2026-12':11}});
  const bc={action:'cell_saved',clientId:'peer',senderId:11,mutationId:'delayed',targetMonth:12,targetYear:2026,
    savedAt:'2026-12-01T04:00:00.000001Z'};
  ctx.handleIncomingMatrixBroadcast({payload:bc});
  assert.equal(timers.size,0);
  ctx.handleIncomingMatrixBroadcast({payload:{...bc,mutationId:'next',savedAt:'2026-12-01T04:00:01.000001Z'}});
  assert.equal(timers.size,1);
});

test('pulse received while reading is acknowledged only up to the revision actually loaded',async()=>{
  const {ctx,timers}=screen();
  await ctx.silentRefreshMatrixData();
  ctx._syncPulseState.pendingPeriods['2026-12']=11;
  const inFlight=ctx.silentRefreshMatrixData();
  ctx.receivePulse({periods:{'2026-12':12}});
  await inFlight;
  assert.equal(ctx._syncPulseState.periods['2026-12'],11);
  assert.equal(ctx._syncPulseState.pendingPeriods['2026-12'],12);
  assert.equal(timers.size,1);
});

test('write hints never confirm themselves or transfer to another session, sender or month',async()=>{
  const {read,replica}=client();
  const snap=await read(full([row(3)]));
  const stamp=snap.rows[0].updated_at;
  assert.equal(replica.confirmed(2026,12,11,stamp),false);
  replica.confirm(snap.writes);
  assert.equal(replica.confirmed(2026,12,11,stamp),true);
  assert.equal(replica.confirmed(2026,12,21,stamp),false);
  assert.equal(replica.confirmed(2026,11,11,stamp),false);
  replica.reset();
  assert.equal(replica.confirmed(2026,12,11,stamp),false);
});
