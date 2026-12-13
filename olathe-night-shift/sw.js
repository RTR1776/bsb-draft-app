const cacheName='olathe-night-shift-north-cherry-v4';
const files=['./','index.html','classic.html','style.css','three.min.js','vehicles.js','fleet.js','atmosphere.js','audio.js','world.js','network.js','game.js','map.json','map-credits.txt','app.webmanifest','icon-192.png','icon-512.png','three-LICENSE.txt'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('olathe-night-shift-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==location.origin)return;event.respondWith(caches.open(cacheName).then(async cache=>{const cached=await cache.match(event.request);if(event.request.mode==='navigate'){
  try{const live=await fetch(event.request);if(live.ok)return live}catch{}
  return cached||await cache.match(event.request,{ignoreSearch:true})||await cache.match('./')
 }if(cached)return cached;try{return await fetch(event.request)}catch(e){if(event.request.mode==='navigate')return await cache.match('./');throw e}}))});
