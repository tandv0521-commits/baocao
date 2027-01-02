// node --test tests/spring-gate.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const html = read('index.html').replace(/\r\n/g, '\n');
const controller = html.match(/<script id="springGateController">([\s\S]+?)<\/script>/)[1];
const gateDir = 'assets/tet-interior/v1/gate/';
const fragment = read(gateDir + 'art.html');
const player = html.slice(html.indexOf('(function installTetAudioController'), html.indexOf('let _noelAdventSecondTimer'));

function fixture({blocked=false, hidden=false, reduced=false}={}) {
  const events = [];
  class El extends EventTarget {
    attrs = new Map();
    getAttribute(k){return this.attrs.get(k)}
    setAttribute(k,v){this.attrs.set(k,v)}
    hasAttribute(k){return this.attrs.has(k)}
    removeAttribute(k){this.attrs.delete(k)}
    appendChild(child){this.child=child}
    attachShadow(){return shadow}
    showModal(){this.open=true}
    close(){this.open=false}
    remove(){this.removed=true}
    classList = {add(){},toggle(){}};
  }
  const dom = new El(), dash=new El(), music=new El(), stage=new El(), gate=new El();
  const enter=new El();
  let finish;
  const finished=new Promise(r=>{finish=r});
  gate.querySelector=()=>enter;
  gate.getAnimations=()=>[{animationName:'conceal',effect:{getTiming:()=>({delay:3200,duration:960})},finished}];
  gate.querySelectorAll=()=>[];
  stage.querySelector=()=>gate;
  const shadow={querySelector:s=>s==='.stage'?stage:music};
  const document=Object.assign(dom,{
    getElementById:id=>id==='mainDashboard'?dash:null,body:new El(),documentElement:new El(),
    hidden,createElement:()=>new El()
  });
  document.body.dataset={interiorTheme:'tet-2027-c'};
  class Audio extends El {
    paused=true;
    currentTime=0;
    play(){
      events.push('play');
      if(blocked) {
        blocked=false;
        return Promise.reject(Object.assign(new Error('blocked'),{name:'NotAllowedError'}));
      }
      this.paused=false;
      return Promise.resolve();
    }
    pause(){if(!this.paused) events.push('pause'); this.paused=true}
    load(){events.push('load')}
  }
  const window=Object.assign(new El(),{localStorage:{getItem:()=> 'true'}});
  vm.runInNewContext(player+'\n'+controller,{window,document,Audio,TET_AUDIO_SRC:'test-track',Image:class {},matchMedia:q=>({matches:reduced&&q.includes('reduced-motion')}),
    setTimeout,clearTimeout,fetch:async()=>({ok:false})});
  return {window,audio:window.TetAudioController,app:window.SpringGate,events,document,stage,music,dash,finish,
    click:el=>el.dispatchEvent(new Event('click'))};
}

test('only verified entries show the gate and both logout routes clean it up',()=>{
  const dashboard=html.slice(html.indexOf('function initMainDashboard('),html.indexOf('return { matrixReadyPromise, runDeferredPostEntry }'));
  assert.match(dashboard,/if \(_confirmedLoginThemeState\.themeId === 'tet-2027-c'\) window\.SpringGate\.show\(_authSessionEpoch\)/);
  assert.match(html,/data && data\.valid === true && data\.user[\s\S]{0,4800}initMainDashboard\(\)/);
  assert.match(html,/finalizeVerifiedSession\(\);\s*finishLoginButtonAuth\(user, \(\) => initMainDashboard\(/);
  assert.match(html,/function forceSecurityLogout\([^\n]+\n\s*window\.SpringGate\.reset\(\)/);
  assert.match(html,/function handleLogout\(\) \{\s*window\.SpringGate\.reset\(\)/);
  assert.match(html,/if \(!wantTet\) \{\s*if \(doc === document\) window\.SpringGate\.reset\(\)/);
  assert.match(html,/app-auto-login-pending #mainDashboard \{\s*display: none !important/);
  assert.doesNotMatch(controller,/sessionStorage|localStorage|new Audio|\.mp3/);
});

test('Tết artwork uses the two original leaves, responsive images, no replay, no extra scripts',()=>{
  assert.equal(fragment.match(/class="gate-leaf /g).length,2);
  assert.match(fragment,/VÀO BÁO CÁO DVKH/);
  assert.doesNotMatch(fragment,/<script|<iframe|<audio|id="replay"|data:image\/webp/);
  assert.match(fragment,/@media \(prefers-reduced-motion: reduce\)/);
  for(const file of ['wide.webp','standard.webp','portrait.webp']){
    const path=gateDir+file;
    assert.equal(fragment.split(path).length,3);
    assert.equal(read(path).slice(8,12),'WEBP');
    assert.ok(read('.github/scripts/stage-pages.mjs').includes(path));
  }
});

test('a restored session or fresh page requires a click; Escape and double clicks do not bypass',async()=>{
  for(let reload=0;reload<2;reload++){
    const c=fixture();
    c.app.show(1);
    const dialog=c.document.body.child;
    c.app.show(1);
    assert.equal(c.document.body.child,dialog);
    assert.equal(dialog.open,true);
    assert.equal(dialog.dispatchEvent(new Event('cancel',{cancelable:true})),false);
    assert.equal(c.dash.hasAttribute('inert'),true);
    c.click(c.stage);c.click(c.stage);
    assert.equal(c.app.isActive(),true);
    c.finish(); await Promise.resolve();
    assert.equal(c.dash.hasAttribute('inert'),false);
    assert.equal(c.app.isActive(),false);
    assert.deepEqual(c.events,[]);
    assert.equal(c.audio.getAudioElement(),null);
  }
});

test('entry never retries a blocked speaker request, even with reduced motion',async()=>{
  const c=fixture({blocked:true,reduced:true});
  c.app.show(4);
  c.click(c.music);
  await Promise.resolve();
  assert.equal(c.audio.getState().blocked,true);
  assert.equal(c.music.getAttribute('aria-pressed'),'false');
  c.click(c.stage);
  c.window.dispatchEvent(new Event('click'));
  assert.deepEqual(c.events,['play']);
  assert.equal(c.app.isActive(),false);
});

test('the same track keeps its position through entry and responds to the dashboard toggle',async()=>{
  for(const reduced of [false,true]){
    const c=fixture({reduced});
    c.document.documentElement.setAttribute('data-device-motion','static');
    c.app.show(1);
    c.click(c.music);
    assert.equal(c.app.isActive(),true);
    assert.equal(c.music.getAttribute('aria-pressed'),'true');
    const track=c.audio.getAudioElement();
    track.currentTime=17;
    c.click(c.stage);
    c.finish(); await Promise.resolve();
    assert.equal(c.app.isActive(),false);
    assert.equal(c.audio.getAudioElement(),track);
    assert.equal(c.audio.isPlaying(),true);
    assert.equal(c.audio.getState().currentTime,17);
    assert.deepEqual(c.events,['play']);
    await c.audio.toggle();
    assert.equal(track.paused,true);
    assert.equal(c.audio.isWanted(),false);
  }
});

test('no speaker choice or an explicit mute stays silent across tab changes and entry',async()=>{
  for(const muted of [false,true]){
    const c=fixture({hidden:true,reduced:true});
    c.app.show(7);
    const visibility=hidden=>{
      c.document.hidden=hidden;
      c.document.dispatchEvent(new Event('visibilitychange'));
    };
    visibility(false);
    if(muted){c.click(c.music);c.click(c.music)}
    visibility(true); visibility(false);
    c.click(c.stage);
    visibility(true); visibility(false);
    await Promise.resolve();
    assert.equal(c.audio.isWanted(),false);
    assert.deepEqual(c.events,muted?['play','pause']:[]);
    assert.doesNotMatch(html,/TetAudioController\.(autoPlayOnProgramEntry|primeOnUserGesture)/);
  }
});

test('a new gate starts silent even after a previously enabled session',async()=>{
  const c=fixture({reduced:true});
  c.app.show(1);
  c.click(c.music);
  c.click(c.stage);
  await Promise.resolve();
  c.app.show(2);
  assert.equal(c.audio.isWanted(),false);
  assert.equal(c.music.getAttribute('aria-pressed'),'false');
  assert.equal(c.audio.getAudioElement(),null);
});

test('logout or changing theme cancels the animation without dismissing a later session',async()=>{
  const c=fixture();
  c.app.show(1);
  c.click(c.stage);
  c.app.reset();
  c.app.show(2);
  c.finish();await Promise.resolve();
  assert.equal(c.app.isActive(),true);
  assert.equal(c.dash.hasAttribute('inert'),true);
  assert.deepEqual(c.events,[]);
  c.app.reset();
  assert.equal(c.dash.hasAttribute('inert'),false);
});

test('full and fallback gates identify the same company, application and unit',()=>{
  for(const view of [fragment,controller]){
    assert.match(view,/<img [^>]*src="tienphong_logo2\.png"[^>]*alt="Nhựa Tiền Phong"/);
    assert.ok(view.includes('VÀO BÁO CÁO DVKH'));
    assert.ok(view.replace(/<[^>]+>/g,'').includes('Hệ thống báo cáo công việc – Ban Dịch vụ Khách hàng'));
    assert.doesNotMatch(view,/MỞ CỔNG ĐÓN XUÂN/);
    const description=view.match(/aria-describedby="(spring\w+Name)"/)[1];
    assert.ok(view.includes('id="'+description+'"'));
  }
  assert.ok(read('sw.js').includes("'./tienphong_logo2.png'"));
  const version=html.match(/const APP_VERSION = 'v(\d+)'/)[1];
  assert.ok(controller.includes('art.html?v='+version));
});

// No network or stored employee information is used in these startup tests.
function bootCheck({token='session-a',loggedOut=false,response={valid:true,user:{id:1}}}={}) {
  const calls=[], fallback=[];
  const ctx={
    _savedToken:token, _savedSession:'{}', _isLoggedOut:loggedOut,
    SUPABASE_URL:'https://test.invalid', SUPABASE_KEY:'public-test', AbortController,
    setTimeout,clearTimeout,Date,
    fetch:async(url,options)=>{
      calls.push({url,options});
      return {ok:true,json:async()=>response};
    },
    invokeRpcWithTimeout(...args){fallback.push(args);return Promise.resolve({data:null,error:'sdk'})}
  };
  const block=html.slice(html.indexOf('function startBootSessionCheck('),html.indexOf('let tetLoginArtReady;'));
  vm.runInNewContext(block,ctx);
  return {ctx,calls,fallback};
}

test('saved session starts in the head, is consumed once and never goes in a URL or cache',async()=>{
  assert.ok(html.indexOf('let bootSessionCheck =')<html.indexOf('</head>'));
  const {ctx,calls,fallback}=bootCheck();
  assert.equal(calls.length,1);
  const {url,options}=calls[0];
  assert.equal(url,'https://test.invalid/rest/v1/rpc/rpc_auth_verify_session');
  assert.equal(options.method,'POST');
  assert.equal(options.cache,'no-store');
  assert.equal(options.credentials,'omit');
  assert.equal(options.redirect,'error');
  assert.equal(options.headers['x-ntp-session'],'session-a');
  assert.deepEqual(JSON.parse(options.body),{p_token:'session-a'});
  assert.equal((await ctx.takeBootSessionCheck('session-a',0)).data.valid,true);
  assert.equal(ctx.currentUser,undefined);
  assert.equal(fallback.length,0);
  await ctx.takeBootSessionCheck('session-a',0);
  assert.equal(fallback.length,1);
  assert.equal(bootCheck({loggedOut:true}).calls.length,0);
  assert.equal(bootCheck({token:''}).calls.length,0);
});

test('boot never accepts the result from an old session, another account or a malformed response',async()=>{
  for(const [token,epoch] of [['session-b',0],['session-a',1]]){
    const {ctx,fallback}=bootCheck();
    await ctx.takeBootSessionCheck(token,epoch);
    assert.equal(fallback[0][1].p_token,token);
  }
  const old=bootCheck();
  vm.runInNewContext('bootSessionCheck.started -= 6001',old.ctx);
  await old.ctx.takeBootSessionCheck('session-a',0);
  assert.equal(old.fallback.length,1);
  const broken=bootCheck({response:{valid:true}});
  assert.ok((await broken.ctx.takeBootSessionCheck('session-a',0)).error);
  const revoked=bootCheck({response:{valid:false,code:'ACCOUNT_LOCKED'}});
  const reply=await revoked.ctx.takeBootSessionCheck('session-a',0);
  assert.equal(reply.data.valid,false);
  assert.equal(revoked.fallback.length,0);
});

test('only public artwork is attached before verification and reused on a verified entry',async()=>{
  const c=fixture();
  const page=c.document.documentElement;
  page.setAttribute('data-login-boot','');
  page.setAttribute('data-gate-art','');
  page.classList.contains=k=>k==='app-auto-login-pending';
  const art={gate:{cloneNode:()=>({})},style:{cloneNode:()=>({})}};
  c.stage.replaceChildren=()=>{};
  const testController=controller.replace('if (artPromise) return artPromise;', 'return Promise.resolve(art);');
  const win={TetAudioController:c.audio};
  vm.runInNewContext(testController,{window:win,document:c.document,art,clearTimeout,setTimeout});
  const gate=win.SpringGate;
  gate.paintPending();
  await new Promise(resolve=>setImmediate(resolve));
  const preview=c.document.body.child;
  assert.equal(preview.hasAttribute('inert'),true);
  assert.equal(preview.hasAttribute('aria-hidden'),true);
  assert.equal(preview.open,undefined);
  c.click(c.stage);c.click(c.music);
  assert.deepEqual(c.events,[]);
  assert.equal(gate.isActive(),false);
  assert.equal(c.dash.hasAttribute('inert'),false);
  gate.show(1);
  const dialog=c.document.body.child;
  assert.equal(dialog.child,preview);
  assert.equal(dialog.open,true);
  assert.equal(preview.hasAttribute('inert'),false);
  assert.equal(preview.hasAttribute('aria-hidden'),false);
  assert.equal(c.dash.hasAttribute('inert'),true);
  gate.reset();
  assert.equal(dialog.open,false);
  page.setAttribute('data-gate-art','');
  gate.paintPending();
  gate.clearPending();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(c.document.body.child,dialog);
  assert.equal(page.hasAttribute('data-gate-art'),false);
});

test('fast startup cache is confined to the current build and exact static URLs',()=>{
  const sw=read('sw.js');
  const ctx={URL,self:{location:{href:'https://example.test/baocao/sw.js'},addEventListener(){}}};
  vm.runInNewContext(sw+'\nthis.fast=FAST_START_ASSETS;',ctx);
  const hit=path=>ctx.fast.has('https://example.test/baocao/'+path);
  for(const path of ['period-control.js?v=474','report-sync.js?v=474','assets/tailwind.generated.css?v=314','tienphong_logo2.png'])assert.ok(hit(path));
  for(const path of ['','index.html','period-control.js?v=475','period-control.js','sw.js','manifest.json'])assert.equal(hit(path),false);
  assert.match(sw,/caches\.match\(event\.request, \{cacheName:CACHE_NAME\}\)/);
});

test('restored Tết gate becomes interactive before rendering and logout cancels delayed work',async()=>{
  const events=[],frames=[];
  const ctx={_confirmedLoginThemeState:{themeId:'tet-2027-c'}, _authSessionEpoch:5,
    document:{hidden:false},currentUser:{},_tabSessionDetached:false,
    window:{SpringGate:{show:()=>events.push('gate'),isActive:()=>true}},
    requestAnimationFrame:fn=>frames.push(fn),setTimeout,clearTimeout,
    getPortalSessionToken:()=> 'a',getSharedPortalSessionToken:()=> 'a',
    populateMainDashboard:()=>events.push('matrix'),forceSecurityLogout:()=>events.push('logout')};
  vm.runInNewContext(html.slice(html.indexOf('function initMainDashboard('),html.indexOf('function populateMainDashboard(')),ctx);
  const start=ctx.initMainDashboard();
  assert.deepEqual(events,['gate']);
  frames.shift()();
  await start;
  assert.deepEqual(events,['gate','matrix']);
  const stale=ctx.initMainDashboard();
  ctx._authSessionEpoch++;
  frames.shift()();await stale;
  assert.deepEqual(events,['gate','matrix','gate']);
  const changed=ctx.initMainDashboard();
  ctx.getSharedPortalSessionToken=()=> 'b';
  frames.shift()();await changed;
  assert.equal(events.at(-1),'logout');
});

test('public entry is available while revalidation is pending and never serves configuration or reports',async()=>{
  const handlers={},hits=[],writes=[];
  const url='https://example.test/baocao/';
  const page=tag=>({status:200,ok:true,type:'basic',clone(){return this},headers:{get:k=>k==='content-type'?'text/html':tag}});
  const old=page('v1'), fresh=page('v2');
  let resolve;
  const pending=new Promise(r=>{resolve=r});
  const ctx={URL,self:{location:{href:url+'sw.js',origin:'https://example.test'},addEventListener:(e,f)=>{handlers[e]=f}},
    caches:{match:async(req,opt)=>{hits.push(opt.cacheName);return old},open:async()=>({put:(r,page)=>writes.push(page)})},
    fetch:()=>pending};
  vm.runInNewContext(read('sw.js'),ctx);
  let background,reply;
  const visit=target=>handlers.fetch({request:{url:target,method:'GET',mode:'navigate',headers:{has:()=>false}},
    respondWith:p=>{reply=p},waitUntil:p=>{background=p}});
  visit(url);
  await new Promise(r=>setImmediate(r));
  assert.equal(hits.length,1);
  assert.ok(background);
  assert.equal(await reply,old);
  assert.equal(writes.length,0);
  resolve(fresh);await background;
  assert.equal(writes[0],fresh);
  reply=undefined;
  visit('https://test.supabase.co/rest/v1/personal_tasks');
  assert.equal(reply,undefined);
  visit(url+'?preview');
  assert.equal(await reply,fresh);
  assert.equal(hits.length,1);
});
