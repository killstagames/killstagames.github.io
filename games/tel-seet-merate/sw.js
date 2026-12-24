// Offline copy of the game. Internet first, so a new version shows at once; the saved copy only when offline.
const CACHE = 'tel-seet-merate-14';
const FILES = ['./', 'css/style.css', 'js/questions.js', 'js/i18n.js', 'js/map.js', 'js/game.js', 'install.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'merate-skyline.svg', 'merate-skyline-day.svg', 'merate-skyline-snow.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('tel-seet-merate-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match('./'))));
});
