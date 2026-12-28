// Newest version when online, saved copy when offline.
const CACHE = 'half-marathon-planner-v5';
const FILES = ['./', 'index.html', 'data.js', 'web.js', 'app.webmanifest', 'planner-icon-192.png', 'planner-icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('half-marathon-planner-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.open(CACHE)).match(e.request).then(r => r || Response.error())));
});
