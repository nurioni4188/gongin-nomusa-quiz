/* RC35: cache shell on HTTPS and cache problem images only after viewing.
   Never fetch or publish content to any third-party endpoint. */
const CACHE_VERSION="nomusa-rc35-v67";
const SHELL=["./","./index.html","./data.js","./study-hub/first-2008-a.js","./study-hub/first-2009-a.js","./study-hub/first-2010-a.js","./study-hub/first-2011-2019-a-pack.js","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE_VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("nomusa-")&&k!==CACHE_VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  // V67(2026-12-17): 화면(HTML) 요청은 네트워크 우선 · 실패할 때만 저장본. 이전에는 저장본 우선이라 업데이트(새 해설·화면 수정)가 기존 사용자에게 보이지 않았습니다.
  if(e.request.mode==="navigate"){
    e.respondWith(fetch(e.request).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE_VERSION).then(c=>c.put(e.request,copy)).catch(()=>{});}return res;}).catch(()=>caches.match(e.request).then(c=>c||caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(e.request).then(cached=>{
    if(cached)return cached;
    return fetch(e.request).then(res=>{
      if(res.ok && (url.pathname.includes("/img/")||SHELL.some(path=>url.pathname.endsWith(path.replace("./","/"))))){
        const copy=res.clone();caches.open(CACHE_VERSION).then(cache=>cache.put(e.request,copy)).catch(()=>{});
      }
      return res;
    });
  }));
});
