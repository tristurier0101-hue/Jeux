// Service worker de « La Tour des Fléaux », « réseau d'abord » : toujours la dernière version en ligne,
// avec une copie pour jouer sans réseau. Il ne touche pas aux sauvegardes (localStorage) ni aux caches des autres jeux.
const CACHE = 'tour-des-fleaux-v2';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'eclat-192.png'])));
});
self.addEventListener('activate', e => e.waitUntil(Promise.all([caches.delete('tour-des-fleaux-v1'), self.clients.claim()])));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-store' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); }
        return res;
      })
      .catch(async () => {
        const c = await caches.open(CACHE);
        return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' && await c.match('./')) || Response.error();
      })
  );
});
