const CACHE="hn-final-2026-v10";
const ROOT=new URL("./",self.location.href).href;
const CORE=["./index.html","./practice.js?v=10","./papers.js?v=10","./sprint.js?v=10","./sprint.css?v=10","./practice-bank.js?v=7","./foundation.js?v=9","./learn.js?v=9","./learn.css?v=9","./progress.js?v=9","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Install a complete set, including on an upgrade from the old application.
  await cache.addAll(CORE.map(path=>new Request(new URL(path,ROOT),{cache:"reload"})));
  const html=await cache.match(new URL("./index.html",ROOT));
  if(!(await html.text()).includes("sprint.js?v=10"))throw Error("Awaiting full release");
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>/^hn-final-2026-v[1-9]$/.test(k)).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET"||!req.url.startsWith(ROOT))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const url=new URL(req.url);
  const isEntry=[ROOT,ROOT+"index.html"].includes(url.origin+url.pathname);
  const cached=await cache.match(isEntry?ROOT+"index.html":req);
  if(cached&&!isEntry)return cached;
  try{
   const response=await fetch(req);
   if(!response.ok&&cached)return cached;
   if(response.ok&&!isEntry&&response.type==="basic")await cache.put(req,response.clone()).catch(()=>{});
   return response;
  }catch{
   return cached||await cache.match(req,{ignoreSearch:true})||Response.error();
  }
 })());
});
