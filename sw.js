// Offline support and updates.
// To release an update: upload the changed files and raise VERSION by one. Phones notice the new
// sw.js, download the whole new version in the background, and offer an Update button. Customers'
// stock is kept separately on the phone, so an update never touches it.
const VERSION = 10;
const CACHE = 'van-stock-release-' + VERSION;
const FILES = [
  './',
  'index.html',
  'stylesheet.css',
  'store.js',
  'starters.js',
  'scanner.js',
  'vendor/zxing.min.js',
  'app.js',
  'manifest.webmanifest',
  'favicon.svg',
  'images/icon-180.png',
  'images/icon-192.png',
  'images/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    // Fetched past the browser's own cache, so every file is from this release.
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
    // Versions before 9 updated themselves file by file and had no Update button, so replace them straight away.
    const names = await caches.keys();
    if (names.some((name) => /^van-stock-v\d+$/.test(name))) self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const type = event.data && event.data.type;
  if (type === 'update-now') self.skipWaiting();
  if (type === 'version' && event.ports[0]) event.ports[0].postMessage(VERSION);
});

// Answers from this release's files, so the app never mixes old and new ones. Anything else goes to the network.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (cached) return cached;
    try {
      return await fetch(request);
    } catch (err) {
      const page = request.mode === 'navigate' ? await cache.match('index.html') : undefined;
      if (page) return page;
      throw err;
    }
  })());
});
