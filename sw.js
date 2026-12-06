// Offline support for the hosted app: network first (always newest version), cached copy when offline.
// Photos and rankings never pass through here; they live in the browser's own storage.
const CACHE = 'ranker-v2';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./Image%20Ranker.html', './manifest.webmanifest', './icon-180.png', './icon-512.png']).catch(() => {}))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if(r.method !== 'GET' || !(u.origin === location.origin || u.hostname === 'cdn.jsdelivr.net')) return;   // app files + HEIC converter only
  const fresh = u.origin === location.origin ? fetch(u.href, {cache: 'no-store'}) : fetch(r);   // app files: always the newest when online, never the browser's saved copy
  e.respondWith(fresh.then(res => { if(res.ok || res.type === 'opaque'){ const c = res.clone(); caches.open(CACHE).then(cc => cc.put(r, c)); } return res; })
    .catch(() => caches.match(r, {ignoreSearch: true})));
});
