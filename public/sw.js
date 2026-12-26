/* Service worker: lets the app open with no internet. Bump VERSION when files change. */
const VERSION = 'v2.10.2';
const SHELL = 'jobsite-inventory-' + VERSION;
const API_CACHE = 'jobsite-api'; // last-seen lists/photos for viewing offline (cleared on sign-out)
const FILES = [
  './', './index.html', './styles.css', './app.js', './theme-init.js', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-192.png', './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('jobsite-inventory-') && k !== SHELL).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }
function markCached(res) {
  const h = new Headers(res.headers); h.set('X-From-Cache', '1');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
const offlineResponse = () => new Response(JSON.stringify({ error: 'offline' }), { status: 504, headers: { 'Content-Type': 'application/json', 'X-Offline': '1' } });

// App shell files (the page, scripts, styles, manifest): always try the network first so a
// phone never keeps showing an older version while online. The saved copy is only used
// when there is no signal or the network is too slow.
const SHELL_TIMEOUT = 4000;
function isShellFile(req, rel) {
  if (req.mode === 'navigate' || req.destination === 'document') return true;
  return /\.(js|css)$/i.test(rel) || rel === 'manifest.json' || rel === '';
}

async function cachedShell(cache, req) {
  // Exact match first (respects ?v=...), then a loose match only as an offline fallback.
  let hit = await cache.match(req);
  if (!hit) hit = await cache.match(req, { ignoreSearch: true });
  if (!hit && (req.mode === 'navigate' || req.destination === 'document')) {
    hit = (await cache.match('./index.html')) || (await cache.match('./'));
  }
  return hit;
}

async function networkFirst(req) {
  const cache = await caches.open(SHELL);
  try {
    // Navigation requests can't be rebuilt with new options, so fetch them as-is
    // (the server already sends Cache-Control: no-cache for app files).
    const net = req.mode === 'navigate'
      ? fetch(req)
      : fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });
    const res = await Promise.race([net, timeout(SHELL_TIMEOUT)]);
    if (res && res.ok && res.type === 'basic') {
      const copy = res.clone();
      cache.put(req, copy).catch(() => {});
    }
    return res;
  } catch (err) {
    const hit = await cachedShell(cache, req);
    return hit || new Response('Offline', { status: 504, headers: { 'Content-Type': 'text/plain' } });
  }
}

// Icons/images: show the saved copy right away, refresh it in the background.
async function staleWhileRevalidate(e, req) {
  const cache = await caches.open(SHELL);
  const cached = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }));
  const fresh = fetch(req).then(res => { if (res && res.ok && res.type === 'basic') cache.put(req, res.clone()); return res; }).catch(() => undefined);
  if (cached) { e.waitUntil(fresh); return cached; }
  return (await fresh) || new Response('Offline', { status: 504 });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope);
  const rel = url.pathname.slice(scope.pathname.length);

  if (rel.startsWith('api/')) {
    // Only lists, item details, photos and sign-in status are kept for offline viewing. Never the backup.
    const cacheable = /^api\/(state|items|photos\/)/.test(rel);
    if (!cacheable) return;
    e.respondWith((async () => {
      try {
        const res = await Promise.race([fetch(req), timeout(rel.startsWith('api/photos/') ? 20000 : 8000)]);
        if (res.ok) { const copy = res.clone(); caches.open(API_CACHE).then(c => c.put(req, copy)); }
        return res;
      } catch (err) {
        const hit = await caches.match(req, { cacheName: API_CACHE });
        return hit ? markCached(hit) : offlineResponse();
      }
    })());
    return;
  }

  if (isShellFile(req, rel)) { e.respondWith(networkFirst(req)); return; }

  // Icons, images and anything else: saved copy first.
  e.respondWith(staleWhileRevalidate(e, req));
});

// ---------- Web Push: alerts for admins ----------
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  const title = d.title || 'SiteStash';
  const scope = self.registration.scope;
  e.waitUntil((async () => {
    await self.registration.showNotification(title, {
      body: d.body || '',
      icon: scope + 'icons/icon-192.png',
      badge: scope + 'icons/icon-192.png',
      tag: d.tag || undefined,
      data: { url: scope + (d.url || '#/notifications') }
    });
    if (typeof d.badge === 'number' && self.navigator.setAppBadge) { try { await self.navigator.setAppBadge(d.badge); } catch (err) { /* ignore */ } }
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    wins.forEach(w => w.postMessage({ type: 'push' }));
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (w.url.startsWith(self.registration.scope)) { await w.focus(); try { await w.navigate(url); } catch (err) { /* ignore */ } return; }
    }
    await self.clients.openWindow(url);
  })());
});
