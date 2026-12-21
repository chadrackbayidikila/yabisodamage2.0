import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`],
  );
}

const paths = walk('dist').filter(
  (path) =>
    /\.(js|css|html|webmanifest|png|jpe?g|webp|gif|svg|ico|woff2?)$/i.test(path) &&
    !path.endsWith('/sw.js'),
);
const hash = createHash('sha256');
for (const path of paths.sort()) {
  hash.update(path);
  hash.update(readFileSync(path));
}

const version = `yabiso-shell-${hash.digest('hex').slice(0, 12)}`;
const urls = paths.map((path) => path.slice(4));
const imageCache = 'yabiso-product-images-v1';

writeFileSync(
  'dist/sw.js',
  `
const CACHE = ${JSON.stringify(version)};
const IMAGE_CACHE = ${JSON.stringify(imageCache)};
const URLS = ${JSON.stringify(urls)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('yabiso-shell-') && key !== CACHE)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  // The app shell and built assets are served from the local cache first.
  if (url.origin === self.location.origin && URLS.includes(url.pathname)) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      }),
    );
    return;
  }

  // Product photos are hosted externally. Keep previously viewed photos
  // available offline without caching API calls or other cross-origin data.
  if (request.destination === 'image' && /^https?:$/.test(url.protocol)) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const refresh = fetch(request)
          .then(async (response) => {
            if (response.ok || response.type === 'opaque') {
              await cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached);

        return cached || refresh;
      }),
    );
    return;
  }

  // Always try the latest page first; use the cached app shell when offline.
  if (url.origin === self.location.origin && request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE);
        return (await cache.match('/index.html')) || Response.error();
      }),
    );
  }
});
`,
);
