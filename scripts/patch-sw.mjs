import { readFileSync, writeFileSync } from 'node:fs';

const path = 'dist/sw.js';
let source = readFileSync(path, 'utf8');

const pushHandler = `self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }
  const target = new URL(data.url || '/', self.location.origin);
  const safeUrl = target.origin === self.location.origin ? target.href : self.location.origin + '/';
  event.waitUntil(self.registration.showNotification(data.title || 'YA BISO DAMAGE', {
    body: data.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    data: { url: safeUrl },
    tag: data.tag || 'yabiso-notification',
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [200, 100, 200],
  }));
});`;

const clickHandler = `self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = event.notification.data?.url || '/';
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        await client.navigate(target);
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  })());
});`;

const replaceHandler = (name, replacement) => {
  const pattern = new RegExp(
    `self\\.addEventListener\\('${name}', \\(event\\) => \\{[\\s\\S]*?\\n\\}\\);`,
  );
  if (!pattern.test(source)) throw new Error(`Service worker ${name} handler not found`);
  source = source.replace(pattern, replacement);
};

replaceHandler('push', pushHandler);
replaceHandler('notificationclick', clickHandler);
writeFileSync(path, source);
