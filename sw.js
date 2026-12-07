/* MEKICS Sales Strategy Hub — 앱 설치용 서비스 워커.
   같은 사이트의 화면 파일만 '네트워크 먼저, 안 되면 저장본'으로 처리하고,
   Google(Apps Script·Drive) 등 다른 주소는 건드리지 않음 → 데이터는 항상 최신 */
const C='mekhub-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
