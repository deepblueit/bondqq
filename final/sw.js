const CACHE="hn-final-2026-v15";
const ROOT=new URL("./",self.location.href).href;
const CORE=["./index.html","./numbers.js?v=14","./play.js?v=15","./handouts.js?v=15","./season.js?v=15","./season.css?v=15","./play.css?v=14","./practice.js?v=15","./papers.js?v=12","./sprint.js?v=15","./sprint.css?v=11","./practice-bank.js?v=7","./foundation.js?v=13","./steps.js?v=12","./learn.js?v=15","./learn.css?v=12","./progress.js?v=13","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Install a complete set, including on an upgrade from the old application.
  await cache.addAll(CORE.map(path=>new Request(new URL(path,ROOT),{cache:"reload"})));
  const html=await cache.match(new URL("./index.html",ROOT));
  if(!(await html.text()).includes("season.js?v=15"))throw Error("Awaiting full release");
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>/^hn-final-2026-v(?:[1-9]|1[0-4])$/.test(k)).map(k=>caches.delete(k)));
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
   const response=await fetch(req,isEntry?{cache:"no-cache"}:{});
   if(!response.ok&&cached)return cached;
   if(response.ok&&!isEntry&&response.type==="basic")await cache.put(req,response.clone()).catch(()=>{});
   return response;
  }catch{
   return cached||await cache.match(req,{ignoreSearch:true})||Response.error();
  }
 })());
});
