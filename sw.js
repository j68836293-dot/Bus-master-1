const CACHE='bus-master-v1';
const CORE=['./','./index.html','./game.js','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 if(e.request.url.includes('cdn.jsdelivr.net')) return;
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)));
});