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
