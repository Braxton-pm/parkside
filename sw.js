const C='parkside-v2';const F=['./','index.html','style.css','app.js','manifest.json','icon.svg','img/foodie.jpg','img/ripple.jpg','img/grok.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{if(new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))});
