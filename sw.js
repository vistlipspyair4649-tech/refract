// Refract のオフライン対応。アプリのファイルを端末に保存し、通信がなくても起動できるようにする。
// アプリを更新したときは VERSION の数字を上げる。
const VERSION = 'refract-v1';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'privacy.html',
  'fonts/zen-kaku-gothic-new-500.woff2',
  'fonts/zen-kaku-gothic-new-700.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// ページ本体は通信できればネットの最新版、できなければ保存版。それ以外は保存版を優先。
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return res; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
