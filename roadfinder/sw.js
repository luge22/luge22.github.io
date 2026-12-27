// Keeps only the launch page and icon on the phone, so the app opens and says so when there is no signal.
// The map itself always comes live from ArcGIS Online.
const KEY = 'roadfinder-', CACHE = KEY + 'v1', FILES = ['./', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(KEY) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate')
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./', copy)); }
      return r;
    }).catch(() => caches.match('./')));
  else e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
