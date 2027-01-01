// Moblox offline Service Worker — caches the entire 3D game on first visit for Eurostar / offline iPad play.
const CACHE = 'moblox-v12';
const ASSETS = [
  './',
  './index.html',
  './moblox.js',
  './geom.js',
  './state.js',
  './avatar.js',
  './world.js',
  './tower.js',
  './couture.js',
  './fashion.js',
  './salon.js',
  './houses.js',
  './stagefx.js',
  './director.js',
  './poses.js',
  './beauty.js',
  './thumbs.js',
  './events.js',
  './bots.js',
  './coop.js',
  './ui.js',
  './three.module.js',
  './assets/tex_grass.jpg',
  './assets/avatar_starlight.jpg',
  './assets/avatar_ocean.jpg',
  './assets/avatar_midnight.jpg',
  './assets/avatar_royal.jpg',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    try {
      const fresh = await Promise.race([
        fetch(req),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), hit ? 2800 : 12000)),
      ]);
      if (fresh && fresh.ok) cache.put(req, fresh.clone());
      return fresh;
    } catch {
      if (hit) return hit;
      throw new Error('offline');
    }
  })());
});
