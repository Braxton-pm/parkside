// Spinrush service worker: cache-first for this folder so repeat visits start almost instantly.
const CACHE = 'spinrush-mx5o9au3';
const CORE = ['index.html', 'style.css?v=mx5o9au3', 'haptics.js?v=mx5o9au3', 'game.js?v=mx5o9au3', 'assets/logo.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('spinrush-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('index.html'))); return; }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => { if (res.ok) { const cl = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cl)); } return res; })));
});
