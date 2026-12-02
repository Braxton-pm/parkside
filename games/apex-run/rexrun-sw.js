// Apex Run service worker: cache-first for this folder so repeat visits start almost instantly.
const CACHE = 'rexrun-mx5o9a6a';
const CORE = ['index.html', 'style.css?v=mx5o9a6a', 'haptics.js?v=mx5o9a6a', 'game.js?v=mx5o9a6a', 'assets/logo.png', 'assets/voice/01-radio.mp3', 'assets/voice/01-radio.ogg', 'assets/voice/02-ripple.mp3', 'assets/voice/02-ripple.ogg', 'assets/voice/03-jump.mp3', 'assets/voice/03-jump.ogg', 'assets/voice/04-slide.mp3', 'assets/voice/04-slide.ogg', 'assets/voice/05-burst.mp3', 'assets/voice/05-burst.ogg', 'assets/voice/06-thunder.mp3', 'assets/voice/06-thunder.ogg', 'assets/voice/07-apex.mp3', 'assets/voice/07-apex.ogg', 'assets/voice/08-lane.mp3', 'assets/voice/08-lane.ogg', 'assets/voice/manifest.json'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('rexrun-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('index.html'))); return; }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => { if (res.ok) { const cl = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cl)); } return res; })));
});
