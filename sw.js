// 公開のたびに VERSION を js/data.js と同じ値へ上げる（このファイルが変わらないと iPhone が更新に気づかないことがある）
const VERSION = '0.9.1';
importScripts('js/data.js?v=' + VERSION);
const CACHE = 'kaikou-' + VERSION;
const CORE = ['./', 'index.html', 'css/style.css', 'js/data.js', 'js/balance.js', 'js/core.js', 'js/art.js', 'js/scene.js', 'js/sfx.js', 'js/bgm.js', 'js/fx.js', 'js/show.js', 'js/guide.js', 'js/ui.js', 'fonts/gothic.woff', 'fonts/mincho.woff', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const fresh = f => new Request(f, { cache: 'reload' });
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(CORE.map(fresh));
  // 絵は1枚失敗しても更新を止めない（足りない分は表示するときに取る）
  await Promise.allSettled(D.IMAGES.map(n => 'img/c/' + n + '.webp').concat(D.CHARS.map(x => 'img/s/' + x.id + '.webp'), D.BGS.map(k => 'img/bg/' + k + '.webp')).map(f => c.add(fresh(f))));
  await self.skipWaiting();
})));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kaikou-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const keep = res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; };
  const saved = () => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }));
  // 絵は保存分を優先。画面とプログラムは通信できれば最新、できなければ保存分
  if (url.pathname.includes('/img/') || url.pathname.includes('/fonts/')) { e.respondWith(saved().then(hit => hit || fetch(e.request).then(keep))); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => res.ok ? keep(res) : saved().then(hit => hit || res), () => saved()));
});
