const V='livre-acm-v38';
const SHELL=['./','index.html','style.css?v=38','app.js?v=38','stats.js?v=38','manifest.webmanifest','years.json','years/2026.txt','icons/icon-192.png','icons/icon-512.png','icons/logo.png','icons/cover-thumb.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='jpa-keep').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// réseau d'abord (toujours la dernière version), cache si hors connexion
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(h=>h||caches.match('index.html'))));
});
