// Limit offline navigation to this reader. The loader owns version checks and assets.
const base=self.registration.scope;
const store='evening-5635bad0-offline-v1';
const icons=['icon.png','reader.webmanifest'].map(path=>base+path);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>{
  event.waitUntil(Promise.all([
    self.clients.claim(),
    caches.open(store).then(cache=>cache.addAll(icons)).catch(()=>{})
  ]));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if (request.method!=='GET') return;
  const url=new URL(request.url);
  const path=url.origin+url.pathname;
  const home=request.mode==='navigate' && (path===base || path===base+'index.html');
  if (!home && !icons.includes(path)) return;
  const key=home ? base+'__installed__' : path;
  event.respondWith((async()=>{
    const hit=await caches.match(key,{cacheName:store}).catch(()=>null);
    if (hit && !(home && url.searchParams.has('fresh'))) return hit;
    try {
      const response=await fetch(request,{cache:'no-store'});
      return response.ok || !hit ? response : hit;
    } catch (error) {
      if (hit) return hit;
      throw error;
    }
  })());
});
