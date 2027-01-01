import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const html = read('index.html');
const annual = 'sac-nuoc-ban-mai', tet = 'tet-2027-c';
function section(start, end) {
  const i = html.indexOf(start), j = html.indexOf(end, i + start.length);
  assert.ok(i >= 0 && j > i, start);
  return html.slice(i,j);
}
const startup = [
  section('function waitForPortalAsset(', 'function preloadTetLoginArt('),
  section('function shouldAcceptIncomingThemeState(', 'function setSlotText('),
  section('let pendingThemeRead =', 'async function saveSystemLoginThemeToCloud('),
  section('const _initialCachedTheme =', 'setupSystemLoginThemeRealtime();')
].join('\n');

// Use the real startup sequence with an independently controlled theme read and image load.
function boot(cache = annual) {
  const events = [];
  let reply, finishImage, timeout, signal;
  const network = new Promise(r => { reply = r; });
  const image = new Promise(r => { finishImage = r; });
  const root = {
    hasAttribute: () => true,
    removeAttribute: () => events.push('show')
  };
  const screen = {
    theme: 'pending', classList: {contains: () => false},
    getAttribute: () => screen.theme, removeAttribute: () => events.push('interactive')
  };
  const supabase = {
    from() { events.push('read'); return this; }, select(){return this;}, eq(){return this;},
    abortSignal(value) {signal=value;return this;}, maybeSingle(){return network;}
  };
  const ctx = {
    supabase, AbortController, DEFAULT_LOGIN_THEME_ID:annual, LOGIN_THEME_SENTINEL_ID:'test',
    TET_2027_THEME_PRESETS:{[annual]:{},[tet]:{}}, _systemSettingsTableStatus:'missing',
    _loginThemePreviewState:{active:false}, _confirmedLoginThemeState:null, currentUser:null,
    document:{documentElement:root,activeElement:screen, getElementById:id=>id==='loginScreen'?screen:null},
    window:{SpringGate:{ready:()=>image}}, tetLoginFormReady:image,
    readCachedLoginThemeState:()=>({themeId:cache,revision:1}),
    parseSystemLoginThemeRecord:content=>content, writeCachedLoginThemeState(){},
    initTet2027ThemeClock(){}, applyLoginThemeUI(id){screen.theme=id;events.push(id);},
    setTimeout(fn,ms){if(ms===5000)timeout=fn;return ms;},clearTimeout(){}
  };
  const api = vm.runInNewContext(startup+'\n;({initialLoginThemeReady,revealPortal,preparePortalEntry,fetchSystemLoginThemeFromCloud})',ctx);
  return {api,events,screen,finishImage,timeout,signal,
    answer:themeId=>reply({data:{content:{themeId,revision:2}}}),
    login:api.initialLoginThemeReady.then(api.revealPortal)};
}

test('the default form and dashboard are covered before any possible first paint',()=>{
  assert.match(html,/<html [^>]*data-login-boot/);
  assert.match(html,/id="loginScreen" data-login-theme="pending" inert/);
  assert.match(html,/html\[data-login-boot\] #loginScreen, html\[data-login-boot\] #mainDashboard \{\s*visibility: hidden/);
  assert.match(html,/Promise\.allSettled\(\[initialLoginThemeReady, sessionReady\]\)\.then\(revealPortal\)/);
});

test('a slow Admin selection replaces the local default before revealing a decoded Tết form',async()=>{
  const b=boot();
  b.api.fetchSystemLoginThemeFromCloud();
  assert.deepEqual(b.events,['read']);
  b.answer(tet);
  await b.api.initialLoginThemeReady;
  assert.deepEqual(b.events,['read',tet]);
  b.finishImage();
  await b.login;
  assert.deepEqual(b.events,['read',tet,'interactive','show']);
});

test('an Admin change away from Tết wins even when a saved session is ready first',async()=>{
  const b=boot(tet);
  const entry=b.api.preparePortalEntry();
  b.answer(annual);
  await Promise.all([entry,b.login]);
  assert.equal(b.screen.theme,annual);
  assert.equal(b.events.at(-1),'show');
});

test('a timeout keeps the cache and a late reply cannot flip the screen',async()=>{
  for(const cache of [annual,tet]){
    const b=boot(cache);
    b.timeout(); b.finishImage();
    await b.login;
    assert.equal(b.signal.aborted,true);
    b.answer(cache===annual?tet:annual);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(b.screen.theme,cache);
    assert.equal(b.events.at(-1),'show');
  }
});

test('gate caption uses the local Vietnamese font without a shadow or shaded backdrop',()=>{
  const art=read('assets/tet-interior/v1/gate/art.html');
  assert.match(art,/\.gate-caption\s*\{[^}]*Be Vietnam Pro[^}]*text-shadow:\s*none/);
  assert.doesNotMatch(art,/\.gate-caption::before/);
  assert.match(art,/\.gate-brand\s*\{[^}]*top:\s*var\(--brand-top\)/);
  assert.match(art,/\.gate-right \.gate-bloom\s*\{[^}]*var\(--brand-top\)/);
});
