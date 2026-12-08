// 更新するときは js/data.js の VERSION を上げる
importScripts('js/data.js');
const CACHE = 'kaikou-' + D.VERSION;
const FILES = ['./', 'index.html', 'css/style.css', 'js/data.js', 'js/core.js', 'js/art.js', 'js/ui.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'].concat(D.IMAGES.map(n => 'img/c/' + n + '.webp'));
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kaikou-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
