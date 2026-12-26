// كاش بسيط لملفات الواجهة فقط. طلبات قاعدة البيانات (Supabase) مش بتتكاش أبداً.
const CACHE = 'inventory-shell-v1';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // نفس الموقع بس. أي حاجة تانية (Supabase، CDN) تروح للشبكة مباشرة
  if (url.origin !== self.location.origin) return;

  // الشبكة أولاً عشان أي تحديث للملف يوصل فوراً، والكاش احتياطي لو مفيش نت
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
