// The web build supplies revision, core and classic. Keep large downloads on demand.
const prefix = 'olathe-night-shift-';
const cacheName = prefix + revision;
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(core.map(path => new Request(new URL(path,self.location),{cache:'reload'})));
  // Preserve the earlier standalone Classic game offline as well.
  await cache.addAll(classic);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const page = ['/', '/index.html', '/classic.html'].includes(url.pathname);
  const asset = url.pathname.startsWith('/media/') || classic.includes(url.pathname.slice(1));
  if (!page && !asset) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (page) {
      try {
        const response = await fetch(request);
        if (response.ok) return response;
      } catch {}
      return (await cache.match(url.pathname === '/classic.html' ? './classic.html' : './')) || Response.error();
    }
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && url.pathname.startsWith('/media/')) {
      try { await cache.put(request, response.clone()); } catch {}
    }
    return response;
  })());
});
