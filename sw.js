// Midterm cache; never clear or intercept the independent final portal.
const CACHE='hn-midterm-2026-v3';const ROOT=new URL('./',self.location.href).href;const FINAL=new URL('./final/',ROOT).href;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k==='hn-v2'||k.startsWith('hn-midterm-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET'||!req.url.startsWith(ROOT)||req.url.startsWith(FINAL))return;e.respondWith(fetch(req).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{}))}return res}).catch(async()=>{const c=await caches.open(CACHE);return await c.match(req,{ignoreSearch:true})||(req.mode==='navigate'?await c.match('./index.html'):null)||Response.error()}))});
