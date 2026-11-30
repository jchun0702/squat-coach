// Caches the app, the pose model and the wasm runtime so it opens offline after the first visit.
const CACHE='squat-coach-v8';
const FILES=['./','./index.html','./guide.html','./manifest.json','./icon-192.png','./icon-512.png','./vision_bundle.mjs','./pose_model.wasm','./vision_wasm_internal.js','./vision_wasm_internal.wasm','./vision_wasm_nosimd_internal.js','./vision_wasm_nosimd_internal.wasm'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
    if(res.ok&&new URL(e.request.url).origin===location.origin){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
    return res;
  })));
});
