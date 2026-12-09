// Caches the app, the pose model and the wasm runtime so it opens offline after the first visit.
const CACHE='squat-coach-v47';
const FILES=['./','./index.html','./guide.html','./info.html','./manifest.json','./icon-192.png','./icon-512.png','./vision_bundle.mjs','./pose_model.wasm','./vision_wasm_internal.js','./vision_wasm_internal.wasm','./vision_wasm_nosimd_internal.js','./vision_wasm_nosimd_internal.wasm'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='squat-coach-heavy').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Pages: network first so friends get fixes on the next open, cached copy when offline.
// Engine and model files: cache first, they rarely change and are large.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  const page=e.request.mode==='navigate'||/\.html$|\/$/.test(u.pathname);
  const save=res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return res};
  // the heavy model is 30MB: keep it in its own cache so a new app version does not download it again
  if(/pose_heavy\.task$/.test(u.pathname)){e.respondWith(caches.open('squat-coach-heavy').then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{if(res.ok)c.put(e.request,res.clone());return res}))));return}
  if(page){e.respondWith(fetch(e.request).then(save).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('./'))));return}
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(save)));
});
// tapping the rest notice opens the app again
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(x=>'focus' in x);return c?c.focus():clients.openWindow('./')}))});
