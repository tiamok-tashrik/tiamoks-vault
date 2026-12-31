const CACHE_NAME = 'tiamok-vault-shell-v6';
const APP_SHELL = ['./','./index.html','./styles.css','./app.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event => event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate',event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith('tiamok-vault-shell-') || key === 'tiamoks-v4') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch',event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') { event.respondWith(fetch(request).catch(() => caches.match('./index.html'))); return; }
  const asset = APP_SHELL.some(path => new URL(path,self.registration.scope).pathname === url.pathname);
  if (asset) event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});
