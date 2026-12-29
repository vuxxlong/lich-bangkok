// Có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu. Dữ liệu sheet không đi qua đây.
const KHO='bkk-1',SAN=['./','app.bin','manifest.webmanifest','icon-192.png'],NGOAI=['https://cdn.jsdelivr.net','https://fonts.googleapis.com','https://fonts.gstatic.com'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(KHO).then(c=>c.addAll(SAN)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bkk-')&&x!==KHO).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  const nha=u.origin===location.origin;
  if(!nha&&!NGOAI.includes(u.origin))return;
  e.respondWith((async()=>{
    const c=await caches.open(KHO),khoa=q.mode==='navigate'?'./':q,cu=await c.match(khoa);
    const moi=(q.mode==='navigate'?fetch(u.href.split('#')[0],{cache:'no-cache'}):fetch(q)).then(r=>{if(r.ok||r.type==='opaque')c.put(khoa,r.clone());return r});
    if(!nha&&cu){moi.catch(()=>{});return cu}
    if(!cu)return moi;
    return Promise.race([moi.catch(()=>cu),new Promise(x=>setTimeout(()=>x(cu),4000))]);
  })());
});
