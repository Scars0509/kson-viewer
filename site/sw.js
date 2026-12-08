/* KSON 譜面ビューア: keeps the app files on the device so it opens offline.
   Files the user picks (charts, audio) never pass through here. Change CACHE when the files change. */
const CACHE = 'ksonview-20261209b';
const FILES = ['./', './index.html', './jszip.min.js', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './ogg-vorbis-decoder.min.js'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// cached copy first (works offline); refresh the cache in the background so an update shows on the next launch
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  const net = fetch(r).then(async (res) => {
    if (res && res.ok) { const c = await caches.open(CACHE); await c.put(r, res.clone()); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.match(r, { ignoreSearch: true }).then((hit) => hit || net));
});
