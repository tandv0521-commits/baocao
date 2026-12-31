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

function fixture({blocked=false, hidden=false, reduced=false}={}) {
  const events = [];
  class El extends EventTarget {
    attrs = new Map();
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
  let wanted=false;
  const audio={
    isReady:()=>true, isWanted:()=>wanted, isAutoPlayEnabled:()=>true,
    subscribe(){return ()=>events.push('unsubscribe')},
    play(){events.push('play');wanted=!blocked;blocked=false;return Promise.resolve({ok:wanted})},
    pause(){events.push('pause');wanted=false},
    stopAndRelease(){events.push('stop');wanted=false}
  };
  const window={TetAudioController:audio};
  vm.runInNewContext(controller,{window,document,Image:class {},matchMedia:q=>({matches:reduced&&q.includes('reduced-motion')}),
    setTimeout,clearTimeout,fetch:async()=>({ok:false})});
  return {window,app:window.SpringGate,events,document,stage,music,dash,finish,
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
    assert.deepEqual(c.events,['play','unsubscribe']);
  }
});

test('blocked autoplay retries on open and reduced motion skips the animation',()=>{
  const c=fixture({blocked:true,reduced:true});
  c.app.show(4);
  assert.deepEqual(c.events,['play']);
  c.click(c.stage);
  assert.deepEqual(c.events,['play','play','unsubscribe']);
  assert.equal(c.app.isActive(),false);
});

test('a hidden tab waits, the speaker button never opens the gate and mute survives entry',()=>{
  const c=fixture({hidden:true,reduced:true});
  c.app.show(7);
  assert.deepEqual(c.events,[]);
  c.document.hidden=false;
  c.document.dispatchEvent(new Event('visibilitychange'));
  c.click(c.music);
  assert.equal(c.app.isActive(),true);
  c.click(c.stage);
  assert.deepEqual(c.events,['play','pause','unsubscribe']);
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
  assert.deepEqual(c.events,['play','unsubscribe','stop','play']);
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
