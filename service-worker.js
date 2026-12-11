/* Tiryaq service worker - no dependencies, no build step.
   The app shell is network-first so a file pasted on GitHub reaches returning visitors
   on their next load; images and icons are cache-first. Nothing cross-origin is cached
   (Supabase, the CDN scripts, map tiles and fonts are left to the browser). */
const VERSION = 'tiryaq-v1';
const SHELL_CACHE = 'tiryaq-shell-' + VERSION;
const ASSET_CACHE = 'tiryaq-assets-' + VERSION;
const KEEP = [SHELL_CACHE, ASSET_CACHE];

/* Precache the shell. Each file is added on its own so one missing file cannot stop
   the worker from installing. The logo is inline SVG inside app.js, so it is not listed. */
const SHELL = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/supabase-client.js',
  './js/supabase-config.js',
  './manifest.webmanifest',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.all(SHELL.map(url =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
      ));
    } catch (err) {
      /* A failed precache must not block installation. */
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const names = await caches.keys();
      await Promise.all(names
        .filter(name => KEEP.indexOf(name) === -1)
        .map(name => caches.delete(name).catch(() => {})));
    } catch (err) {}
    await self.clients.claim();
  })());
});

function isImage(url) {
  return /\.(?:png|jpe?g|gif|webp|svg|ico|avif|bmp)$/i.test(url.pathname);
}

async function store(cacheName, request, response) {
  if (!response || !response.ok || response.type !== 'basic') return response;
  try {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  } catch (err) {}
  return response;
}

async function networkFirst(request, cacheName, fallbacks) {
  try {
    const response = await fetch(request);
    if (response && response.ok) return store(cacheName, request, response);
    /* A 404 or 5xx still reaches the page as-is; it is not cached. */
    if (response) return response;
  } catch (err) {}
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  for (const url of fallbacks || []) {
    const fallback = await caches.match(url);
    if (fallback) return fallback;
  }
  return new Response('', { status: 503, statusText: 'Offline' });
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response) return store(ASSET_CACHE, request, response);
  } catch (err) {}
  return new Response('', { status: 504, statusText: 'Offline' });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (err) { return; }

  /* Only this app's own files. Supabase, the CDN, map tiles and fonts are not touched. */
  if (url.origin !== self.location.origin) return;
  if (request.headers.has('range')) return;
  if (url.pathname.endsWith('/service-worker.js')) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, SHELL_CACHE, ['./index.html', './']));
    return;
  }
  if (isImage(url)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(networkFirst(request, SHELL_CACHE, []));
});
