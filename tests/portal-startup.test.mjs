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
  section('let bootThemeReceived =', '// Preload only the last known theme'),
  section('function shouldAcceptIncomingThemeState(', 'function setSlotText('),
  section('let pendingThemeRead =', 'async function saveSystemLoginThemeToCloud('),
  section('const _initialCachedTheme =', 'setupSystemLoginThemeRealtime();')
].join('\n');

// Resolve the public read separately from mounting the form, without a live project.
function boot(cache = annual, age = Infinity) {
  const events = [];
  let reply, timeout, signal;
  const network = new Promise(r => { reply = r; });
  let covered=true;
  const root = {
    hasAttribute: () => covered,
    removeAttribute: () => {covered=false;events.push('show')}
  };
  const screen = {
    theme: 'pending', classList: {contains: () => false},
    getAttribute: () => screen.theme, removeAttribute: () => events.push('interactive')
  };
  const ctx = {
    URL, AbortController, DEFAULT_LOGIN_THEME_ID:annual, LOGIN_THEME_SENTINEL_ID:'test',
    SUPABASE_URL:'https://test.invalid',SUPABASE_KEY:'public-test',
    fetch(url,init) {
      events.push('read');
      assert.equal(url.searchParams.get('id'),'eq.test');
      assert.deepEqual(Object.keys(init.headers),['apikey']);
      assert.equal(init.credentials,'omit');
      signal=init.signal;
      return network;
    },
    supabase:{from(){events.push('extra read');throw Error('duplicate request')}},
    TET_2027_THEME_PRESETS:{[annual]:{},[tet]:{}}, _systemSettingsTableStatus:'missing',
    _loginThemePreviewState:{active:false}, _confirmedLoginThemeState:null, currentUser:null,
    document:{documentElement:root,activeElement:screen, getElementById:id=>id==='loginScreen'?screen:null},
    prepareTetLoginForm(){}, warmTetEntry(){},
    readCachedLoginThemeState:()=>({themeId:cache,revision:1,checkedAt:Date.now()-age}),
    parseSystemLoginThemeRecord:content=>content, writeCachedLoginThemeState(){},
    initTet2027ThemeClock(){}, applyLoginThemeUI(id){screen.theme=id;events.push(id);},
    setTimeout(fn,ms){if(ms===3000)timeout=fn;return ms;},clearTimeout(){}
  };
  const api = vm.runInNewContext(startup+'\n;({initialLoginThemeReady,revealPortal,themeRefresh,fetchSystemLoginThemeFromCloud})',ctx);
  return {api,events,screen,timeout,signal,
    answer:themeId=>reply({ok:true,json:async()=>[{content:{themeId,revision:2}}]}),
    login:api.initialLoginThemeReady.then(api.revealPortal)};
}

test('the default form and dashboard are covered before any possible first paint',()=>{
  assert.match(html,/<html [^>]*data-login-boot/);
  assert.match(html,/id="loginScreen" data-login-theme="pending" inert/);
  assert.match(html,/html\[data-login-boot\] #loginScreen, html\[data-login-boot\] #mainDashboard \{\s*visibility: hidden/);
  assert.match(html,/Promise\.allSettled\(\[initialLoginThemeReady, sessionReady\]\)\.then\(revealPortal\)/);
});

test('a slow Admin selection replaces the local default before the form becomes interactive',async()=>{
  const b=boot();
  b.api.fetchSystemLoginThemeFromCloud();
  assert.deepEqual(b.events,['read']);
  b.answer(tet);
  await b.login;
  assert.deepEqual(b.events,['read',tet,'interactive','show']);
});

test('an expired Tết cache waits for the Admin selection',async()=>{
  const b=boot(tet,301000);
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(!b.events.includes('show'));
  b.answer(annual);
  await b.login;
  assert.equal(b.screen.theme,annual);
  assert.equal(b.events.at(-1),'show');
});

test('a fresh Tết cache renders before the network settles and still accepts changes',async()=>{
  const b=boot(tet,1000);
  await b.login;
  assert.equal(b.screen.theme,tet);
  assert.equal(b.events.at(-1),'show');
  b.answer(annual);
  await b.api.themeRefresh;
  assert.equal(b.screen.theme,annual);
  assert.equal(b.events.filter(v=>v==='read').length,1);
  assert.equal(b.events.filter(v=>v==='show').length,1);
});

test('startup begins in the head and has no splash, export or image barrier',()=>{
  assert.ok(html.indexOf('let bootThemeRequest = requestBootTheme()') < html.indexOf('</head>'));
  assert.doesNotMatch(html,/id="portalBoot"|portalProgress|preparePortalEntry|tetLoginFormReady/);
  assert.match(html,/addEventListener\('readystatechange', initAppOnLoad/);
  assert.match(html,/if \(data\?\.valid && data\.user\) await initialLoginThemeReady/);
});

test('a timeout keeps the cache and a late reply cannot flip the screen',async()=>{
  for(const cache of [annual,tet]){
    const b=boot(cache);
    b.timeout();
    await b.login;
    assert.equal(b.signal.aborted,true);
    b.answer(cache===annual?tet:annual);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(b.screen.theme,cache);
    assert.equal(b.events.at(-1),'show');
  }
});

test('the brass seam is continuous and the initial focus does not draw a second border',()=>{
  const art=read('assets/tet-interior/v1/gate/art.html');
  assert.doesNotMatch(art,/\.gate-leaf::after\s*\{[^}]*mask-image|--seam:/);
  assert.match(art,/\.gate-open:focus\s*\{\s*outline:\s*none/);
  assert.match(art,/\[data-keyboard\][^{]*\.gate-open:focus-visible[^}]+underline/);
  assert.match(art,/\.gate-caption\s*\{[^}]*grid-template-columns:\s*1fr 1fr/);
});

test('gate caption uses the local Vietnamese font without a shadow or shaded backdrop',()=>{
  const art=read('assets/tet-interior/v1/gate/art.html');
  assert.match(art,/\.gate-caption\s*\{[^}]*Be Vietnam Pro[^}]*text-shadow:\s*none/);
  assert.doesNotMatch(art,/\.gate-caption::before/);
  assert.match(art,/\.gate-brand\s*\{[^}]*top:\s*var\(--brand-top\)/);
  assert.match(art,/\.gate-right \.gate-bloom\s*\{[^}]*var\(--brand-top\)/);
});
