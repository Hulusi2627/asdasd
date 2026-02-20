const CACHE = 'probul-v1';
const STATIC = [
  '/',
  '/index.html',
  '/js/ratings.js',
  '/js/badges.js',
  '/messages.html',
  'https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(STATIC)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // API istekleri için network-oncelikli davranış: her zaman network'ten al
  // ve başarısız olursa cache'e düş.
  if (e.request.url.includes('/api/')) {
    e.respondWith(
      fetch(e.request).catch(() => caches.match(e.request))
    );
    return;
  }

  // Static varlıklar için stale-while-revalidate stratejisi:
  // - Hemen cache'den döner (varsa)
  // - Arka planda network'ten güncelleyip cache'i yeniler
  e.respondWith(
    caches.match(e.request).then(cached => {
      const networkFetch = fetch(e.request).then(response => {
        // Eğer geçerli bir yanıt geldiyse cache'e kaydet
        if (!response || response.status !== 200 || response.type === 'opaque') return response;
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(e.request, copy));
        return response;
      }).catch(() => null);

      // Eğer cache varsa hemen döndür, yoksa network bekle
      return cached || networkFetch;
    })
  );
});
