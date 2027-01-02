// Service Worker for Báo Cáo Ban DVKH - Nhựa Tiền Phong PWA
const CACHE_NAME = 'baocao-dvkh-pwa-v483';
const NOEL_RUNTIME_CACHE = 'baocao-dvkh-noel-v366';
const NOEL_AUDIO_CACHE = 'baocao-dvkh-noel-audio-v1';
const NOEL_ASSET_PREFIX = '/assets/noel-window/v284/';
const NOEL_AUDIO_PREFIX = '/assets/noel-window/v284/audio/';
const TET_RUNTIME_CACHE = 'baocao-dvkh-tet-v483';
const TET_AUDIO_CACHE = 'baocao-dvkh-tet-audio-v1';
const TET_ASSET_PREFIX = '/assets/tet-interior/v1/';
const TET_AUDIO_PREFIX = '/assets/tet-interior/v1/audio/';

// Precache ONLY core app shell & default 365-day theme (Sắc Nước Ban Mai).
// Noel Window assets load lazily via NOEL_RUNTIME_CACHE so default users fetch 0 KiB of Christmas files.
const STATIC_ASSETS = [
  './',
  './index.html',
  './period-control.js?v=474',
  './report-sync.js?v=474',
  './manifest.json',
  './assets/tailwind.generated.css?v=314',
  './favicon.png?v=441',
  './favicon.ico',
  './favicon.ico?v=441',
  './icon-192.png?v=441',
  './icon-512.png?v=441',
  './apple-touch-icon.png?v=441',
  './tienphong_logo2.png',
  './banner_thang11_trianculture.jpg',
  './banner_tet_2027.jpg',
  './assets/plates/water-ribbon-left.png',
  './assets/plates/water-caustic-right.png',
  './assets/plates/brand-logo.png',
  './assets/plates/profile-pipes-v411.webp',
  './assets/plates/studio-b21a-v425.webp',
  './assets/snbm_theme_preview.png',
  './assets/fonts/be-vietnam-pro-vietnamese-400.woff2',
  './assets/fonts/be-vietnam-pro-latin-400.woff2',
  './assets/fonts/be-vietnam-pro-vietnamese-500.woff2',
  './assets/fonts/be-vietnam-pro-latin-500.woff2',
  './assets/fonts/be-vietnam-pro-vietnamese-600.woff2',
  './assets/fonts/be-vietnam-pro-latin-600.woff2',
  './assets/fonts/be-vietnam-pro-vietnamese-700.woff2',
  './assets/fonts/be-vietnam-pro-latin-700.woff2',
  './assets/fonts/be-vietnam-pro-vietnamese-800.woff2',
  './assets/fonts/be-vietnam-pro-latin-800.woff2'
];

const CRITICAL_SHELL_ASSETS = [
  './',
  './index.html',
  './period-control.js?v=474',
  './report-sync.js?v=474',
  './manifest.json',
  './assets/tailwind.generated.css?v=314',
  './favicon.ico?v=441',
  './favicon.png?v=441',
  './icon-192.png?v=441',
  './icon-512.png?v=441',
  './apple-touch-icon.png?v=441'
];

const VERSIONED_ICON_FALLBACKS = new Map([
  ['favicon.ico', './favicon.ico?v=441'],
  ['favicon.png', './favicon.png?v=441'],
  ['icon-192.png', './icon-192.png?v=441'],
  ['icon-512.png', './icon-512.png?v=441'],
  ['apple-touch-icon.png', './apple-touch-icon.png?v=441']
]);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Core HTML shell MUST precache cleanly; if it fails, abort install instead of replacing an older working cache.
    await Promise.all(
      CRITICAL_SHELL_ASSETS.filter(url => url !== './index.html').map(async (url) => {
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (!res || !res.ok) {
          throw new Error(`Critical asset precache failed (${res ? res.status : 'NO_RESPONSE'}): ${url}`);
        }
        // Pages serves the same document at both paths. Download it only once per install.
        if (url === './') await cache.put('./index.html', res.clone());
        await cache.put(url, res);
      })
    );
    const nonCritical = STATIC_ASSETS.filter((url) => !CRITICAL_SHELL_ASSETS.includes(url));
    await Promise.allSettled(
      nonCritical.map((url) =>
        cache.add(new Request(url, { cache: 'reload' })).catch((err) => console.warn('PWA Cache item skip:', url, err))
      )
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          const isOldCore = key.startsWith('baocao-dvkh-pwa-') && key !== CACHE_NAME;
          const isOldNoel = key.startsWith('baocao-dvkh-noel-') && key !== NOEL_RUNTIME_CACHE && key !== NOEL_AUDIO_CACHE;
          const isOldTet = key.startsWith('baocao-dvkh-tet-') && key !== TET_RUNTIME_CACHE && key !== TET_AUDIO_CACHE;
          if (isOldCore || isOldNoel || isOldTet) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Revalidate app files against the server instead of reusing a fresh HTTP-cache entry.
const APP_ASSET_PATHS = new Set(STATIC_ASSETS.map((url) => new URL(url, self.location.href).pathname));
// Match only these exact, release-pinned URLs in the active build. HTML still revalidates.
const FAST_START_ASSETS = new Set(STATIC_ASSETS.filter(path =>
  path.startsWith('./assets/fonts/') || path === './tienphong_logo2.png' ||
  /^\.\/(?:period-control\.js|report-sync\.js|assets\/tailwind\.generated\.css)\?v=\d+$/.test(path)
).map(path => new URL(path, self.location.href).href));

const PUBLIC_ENTRY_URLS = new Set(['./','./index.html'].map(p => new URL(p, self.location.href).href));

// Only the static public document is eligible. Credentials, the Admin theme
// and reporting data continue to use live requests outside this worker.
async function refreshPublicEntry(request, cached) {
  const response = await fetch(request, {cache:'no-cache', priority:'low'});
  if (!response || response.status !== 200 || response.type !== 'basic' || response.redirected ||
      !response.headers.get('content-type')?.includes('text/html')) return;
  const etag = response.headers.get('etag');
  if (etag && etag === cached.headers.get('etag')) {
    await response.body?.cancel();
    return;
  }
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response);
}

const inFlightAudioFetches = new Map();

function isIfRangeSatisfied(cachedResponse, ifRangeHeader) {
  if (!ifRangeHeader) return true;
  const val = ifRangeHeader.trim();
  if (!val) return true;
  if (val.startsWith('"') || val.startsWith('W/"')) {
    const etag = cachedResponse.headers.get('ETag');
    return Boolean(etag && etag.trim() === val);
  }
  const lastModified = cachedResponse.headers.get('Last-Modified');
  if (!lastModified) return false;
  const reqMs = Date.parse(val);
  const resMs = Date.parse(lastModified);
  return Number.isFinite(reqMs) && Number.isFinite(resMs) && resMs <= reqMs;
}

async function serveRangeFromCachedResponse(cachedResponse, rangeHeader, request = null) {
  const blob = await cachedResponse.blob();
  const total = blob.size;
  const contentType = cachedResponse.headers.get('Content-Type') || blob.type || 'audio/mpeg';
  const makeFullResponse = () => {
    const headers = {
      'Content-Type': contentType,
      'Content-Length': String(total),
      'Accept-Ranges': 'bytes'
    };
    const etag = cachedResponse.headers.get('ETag');
    const lastModified = cachedResponse.headers.get('Last-Modified');
    if (etag) headers['ETag'] = etag;
    if (lastModified) headers['Last-Modified'] = lastModified;
    return new Response(blob, { status: 200, statusText: 'OK', headers });
  };

  if (!rangeHeader) return makeFullResponse();
  if (request && !isIfRangeSatisfied(cachedResponse, request.headers.get('if-range'))) {
    return makeFullResponse();
  }

  const trimmed = String(rangeHeader).trim();
  if (trimmed.includes(',')) return makeFullResponse();
  const match = /^bytes=(\d*)-(\d*)$/i.exec(trimmed);
  if (!match || (match[1] === '' && match[2] === '')) return makeFullResponse();

  let start;
  let end;
  if (match[1] === '') {
    const suffixLen = parseInt(match[2], 10);
    if (!Number.isFinite(suffixLen) || suffixLen <= 0 || total === 0) {
      return new Response(null, {
        status: 416,
        statusText: 'Range Not Satisfiable',
        headers: { 'Content-Range': `bytes */${total}` }
      });
    }
    start = Math.max(0, total - suffixLen);
    end = total - 1;
  } else {
    start = parseInt(match[1], 10);
    end = match[2] !== '' ? parseInt(match[2], 10) : total - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= total || start > end) {
      return new Response(null, {
        status: 416,
        statusText: 'Range Not Satisfiable',
        headers: { 'Content-Range': `bytes */${total}` }
      });
    }
    end = Math.min(end, total - 1);
  }

  const slice = blob.slice(start, end + 1);
  const headers = {
    'Content-Type': contentType,
    'Content-Range': `bytes ${start}-${end}/${total}`,
    'Content-Length': String(slice.size),
    'Accept-Ranges': 'bytes'
  };
  const etag = cachedResponse.headers.get('ETag');
  const lastModified = cachedResponse.headers.get('Last-Modified');
  if (etag) headers['ETag'] = etag;
  if (lastModified) headers['Last-Modified'] = lastModified;

  return new Response(slice, {
    status: 206,
    statusText: 'Partial Content',
    headers
  });
}

async function handleThemeAudioRequest(event, request, cacheName = NOEL_AUDIO_CACHE) {
  const url = new URL(request.url);
  url.hash = '';
  const cacheKey = url.href;
  const rangeHeader = request.headers.get('range');
  const cache = await caches.open(cacheName);

  const cached = await cache.match(cacheKey, { ignoreSearch: false });
  if (cached) {
    return rangeHeader ? serveRangeFromCachedResponse(cached, rangeHeader, request) : cached;
  }

  let fetchPromise = inFlightAudioFetches.get(cacheKey);
  if (!fetchPromise) {
    fetchPromise = fetch(cacheKey, { method: 'GET', credentials: 'same-origin' })
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const forCache = res.clone();
          if (event && typeof event.waitUntil === 'function') {
            event.waitUntil(cache.put(cacheKey, forCache).catch(() => { }));
          } else {
            cache.put(cacheKey, forCache).catch(() => { });
          }
        }
        return res;
      })
      .finally(() => {
        if (inFlightAudioFetches.get(cacheKey) === fetchPromise) {
          inFlightAudioFetches.delete(cacheKey);
        }
      });
    inFlightAudioFetches.set(cacheKey, fetchPromise);
  }

  if (rangeHeader) {
    try {
      const rangeRes = await fetch(request);
      if (rangeRes && (rangeRes.status === 200 || rangeRes.status === 206 || rangeRes.status === 416)) {
        if (event && typeof event.waitUntil === 'function') {
          event.waitUntil(fetchPromise.catch(() => { }));
        }
        return rangeRes;
      }
    } catch (e) { }
  }

  try {
    const masterRes = await fetchPromise;
    if (masterRes && masterRes.status === 200) {
      const cloned = masterRes.clone();
      return rangeHeader ? serveRangeFromCachedResponse(cloned, rangeHeader, request) : cloned;
    }
    return masterRes;
  } catch (e) {
    const fallback = await cache.match(cacheKey, { ignoreSearch: false });
    if (fallback) {
      return rangeHeader ? serveRangeFromCachedResponse(fallback, rangeHeader, request) : fallback;
    }
    return new Response('', { status: 503, statusText: 'Offline' });
  }
}

async function handleSeasonalRuntimeRequest(event, request, cacheName) {
  const cache = await caches.open(cacheName);
  const rangeHeader = request.headers.get('range');

  if (rangeHeader) {
    try {
      const netRes = await fetch(request);
      if (netRes && (netRes.status === 200 || netRes.status === 206)) {
        return netRes;
      }
    } catch (e) { }
    const cachedFull = await cache.match(request.url, { ignoreSearch: true });
    if (cachedFull) return serveRangeFromCachedResponse(cachedFull, rangeHeader, request);
    return new Response('', { status: 503, statusText: 'Offline' });
  }

  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }
  const netRes = await fetch(request);
  if (netRes && netRes.status === 200 && netRes.type === 'basic') {
    const putPromise = cache.put(request, netRes.clone()).catch(() => { });
    if (event && typeof event.waitUntil === 'function') {
      event.waitUntil(putPromise);
    }
  }
  return netRes;
}

// Network-first strategy with cache fallback for static assets; runtime cache for Noel Window assets
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || event.request.url.includes('supabase.co')) {
    return;
  }

  const requestUrl = new URL(event.request.url);
  // v434: Khong can thiep request cross-origin (CDN co SRI/CORS, Google Fonts, tra cuu IP)
  if (requestUrl.origin !== self.location.origin) {
    return;
  }
  if (requestUrl.origin === self.location.origin && requestUrl.pathname.includes(NOEL_AUDIO_PREFIX)) {
    event.respondWith(handleThemeAudioRequest(event, event.request, NOEL_AUDIO_CACHE));
    return;
  }
  if (requestUrl.origin === self.location.origin && requestUrl.pathname.includes(NOEL_ASSET_PREFIX)) {
    event.respondWith(handleSeasonalRuntimeRequest(event, event.request, NOEL_RUNTIME_CACHE));
    return;
  }
  if (requestUrl.origin === self.location.origin && requestUrl.pathname.includes(TET_AUDIO_PREFIX) && requestUrl.pathname.toLowerCase().endsWith('.mp3')) {
    event.respondWith(handleThemeAudioRequest(event, event.request, TET_AUDIO_CACHE));
    return;
  }
  if (requestUrl.origin === self.location.origin && requestUrl.pathname.includes(TET_ASSET_PREFIX)) {
    event.respondWith(handleSeasonalRuntimeRequest(event, event.request, TET_RUNTIME_CACHE));
    return;
  }

  const isAppAsset = requestUrl.origin === self.location.origin &&
    (event.request.mode === 'navigate' || APP_ASSET_PATHS.has(requestUrl.pathname));

  event.respondWith((async () => {
    const fallbackMatch = async () => {
      const activeCache = await caches.open(CACHE_NAME);
      const activeExact = await activeCache.match(event.request);
      if (activeExact) return activeExact;
      const exact = await caches.match(event.request);
      if (exact) return exact;
      const iconFile = requestUrl.pathname.split('/').pop();
      const mappedIconUrl = iconFile && VERSIONED_ICON_FALLBACKS.get(iconFile);
      if (mappedIconUrl) {
        const mappedMatch = (await activeCache.match(mappedIconUrl)) || (await caches.match(mappedIconUrl));
        if (mappedMatch) return mappedMatch;
      }
      if (event.request.mode === 'navigate') {
        return (await activeCache.match('./index.html')) || (await activeCache.match('./')) || (await caches.match('./index.html')) || (await caches.match('./'));
      }
      return undefined;
    };

    try {
      if (event.request.mode === 'navigate' && PUBLIC_ENTRY_URLS.has(requestUrl.href) &&
          !event.request.headers.has('range')) {
        const page = await caches.match(event.request, {cacheName:CACHE_NAME}).catch(() => null);
        if (page && page.status === 200 && page.headers.get('content-type')?.includes('text/html')) {
          event.waitUntil(refreshPublicEntry(event.request, page).catch(() => {}));
          return page;
        }
      }
      if (FAST_START_ASSETS.has(requestUrl.href) && !event.request.headers.has('range')) {
        const hit = await caches.match(event.request, {cacheName:CACHE_NAME}).catch(() => null);
        if (hit) return hit;
      }
      const response = await fetch(event.request, isAppAsset ? { cache: 'no-cache' } : undefined);
      if (response && response.status >= 500 && (isAppAsset || event.request.mode === 'navigate')) {
        const cached = await fallbackMatch();
        if (cached) return cached;
      }
      if (response && response.ok && response.status === 200 && response.type === 'basic') {
        const responseToCache = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then((cache) => {
          return cache.put(event.request, responseToCache);
        }));
      }
      return response;
    } catch (err) {
      return fallbackMatch();
    }
  })());
});
