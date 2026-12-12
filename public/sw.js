const BACKUP_ORIGIN = 'https://foliopress-backup-origin.netlify.app';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const primaryRes = await fetch(req.clone());
        if (primaryRes.status < 500) {
          return primaryRes;
        }
        throw new Error(`Primary status ${primaryRes.status}`);
      } catch {
        const backupUrl = new URL(`${url.pathname}${url.search}`, BACKUP_ORIGIN);
        const init = {
          method: req.method,
          headers: req.headers,
          mode: 'cors',
        };
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          init.body = await req.clone().arrayBuffer();
        }
        return fetch(backupUrl.toString(), init);
      }
    })(),
  );
});
