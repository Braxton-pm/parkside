// Ringfall 3D service worker: cache-first for this folder so repeat visits start almost instantly.
const CACHE = 'ringfall3d-mx5o9c6w';
const CORE = ['index.html', 'style.css?v=mx5o9c6w', 'haptics.js?v=mx5o9c6w', 'game.js?v=mx5o9c6w', 'assets/logo.png', 'assets/sky_1k.hdr'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ringfall3d-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  // HTML: network first (so new builds show up), cache fallback offline. Versioned assets: cache first.
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('index.html'))); return; }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => { if (res.ok) { const cl = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cl)); } return res; })));
});
