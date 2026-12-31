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

async function makeSafeResponse(response) {
  return new Response(await response.clone().arrayBuffer(), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const path of URLS) {
      const request = new Request(new URL(path, self.location.origin), {
        redirect: 'follow',
        cache: 'reload',
      });
      const response = await fetch(request);
      if (!response.ok) throw new Error('Unable to precache ' + path);
      const safeResponse = await makeSafeResponse(response);
      await cache.put(path, safeResponse.clone());
      if (path === 'index.html') {
        await cache.put('/', safeResponse.clone());
      }
    }
    await self.skipWaiting();
  })());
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

self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(self.registration.showNotification(data.title || 'YA BISO DAMAGE', {
    body: data.body || '', icon: '/icons/icon-192.png', badge: '/icons/icon-192.png',
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/'));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  // URLS contains both "index.html" and "/assets/..." entries because it
  // is derived from dist paths. Match both pathname representations.
  const pathWithoutLeadingSlash = url.pathname.replace(/^\\//, '');
  if (
    url.origin === self.location.origin &&
    (URLS.includes(url.pathname) || URLS.includes(pathWithoutLeadingSlash))
  ) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) {
          const safeResponse = await makeSafeResponse(response);
          await cache.put(request, safeResponse.clone());
          return safeResponse;
        }
        return response;
      }),
    );
    return;
  }

  if (request.destination === 'image' && /^https?:$/.test(url.protocol)) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const refresh = fetch(request)
          .then(async (response) => {
            if (response.ok && !response.redirected && response.type !== 'opaque') {
              const safeResponse = await makeSafeResponse(response);
              await cache.put(request, safeResponse.clone());
            }
            return response;
          })
          .catch(() => cached || Response.error());

        return cached || refresh;
      }),
    );
    return;
  }

  if (url.origin === self.location.origin && request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.redirected && response.url) {
          return await fetch(new Request(response.url, { redirect: 'error' }));
        }
        return response;
      } catch {
        const cache = await caches.open(CACHE);
        return (await cache.match('/') || await cache.match('/index.html')) || Response.error();
      }
    })());
  }
});
`,
);
