
// SWEET HOME service worker v5
// الشبكة أولاً عشان التحديثات توصل فوراً، ولو مفيش نت نرجع للنسخة المخزنة.
// طلبات Firebase وGoogle (خارج موقعنا) بنسيبها تعدّي مباشرة.
const CACHE = 'sweet-home-restore-v8';
// صور المنتجات اسمها يتغير مع محتواها، فتُحفظ مرة واحدة وتظهر فوراً بعدها.
const IMG_CACHE = 'sweet-home-img-v1';
const IS_PRODUCT_IMAGE = /\/p-[0-9a-f]{10}\.(jpg|png|webp)$/;
const CORE = ['./', 'index.html', 'auth.js', 'privacy.html', 'manifest.json', 'data.json', 'logo.png', 'icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(CORE.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== IMG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  if (IS_PRODUCT_IMAGE.test(url.pathname)) {
    event.respondWith(
      caches.open(IMG_CACHE).then((c) => c.match(req).then((hit) =>
        hit || fetch(req).then((res) => {
          if (res && res.ok) c.put(req, res.clone());
          return res;
        })))
    );
    return;
  }

  // no-cache: نتأكد من السيرفر، ولو الملف لم يتغير لا ينزل من جديد
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) =>
          hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined)
        )
      )
  );
})
