// PITA TV service worker — شبكة أولًا لصفحة الموقع حتى تصل التحديثات فورًا، وتخزين احتياطي عند انقطاع الإنترنت.
const CACHE_NAME = 'pita-tv-v63';
const SHELL = ['./', './index.html', './style.css', './player-theme.css', './app.js', './elahmad-streams.js', './i18n.js', './push.js', './stats.js', './channels.js', './dash-channels.js', './clearkey-player.js', './watch-dash.html', './vendor/shaka-player.compiled.js', './manifest.json', './logo.svg', './icons/icon-192x192.png', './icons/icon-512x512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(names => Promise.all(names.filter(n => n !== CACHE_NAME).map(n => caches.delete(n))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || /\/(streams|stream\.json)/.test(url.pathname)) return;
  event.respondWith(
    fetch(req).then(res => {
      if (res.ok && (req.mode === 'navigate' || SHELL.some(p => url.pathname.endsWith(p.replace('./', '/'))))) {
        const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});

// تنبيهات المباريات Web Push
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {
    data = { title: 'PITA TV', body: event.data ? event.data.text() : '' };
  }
  const title = data.title || '⚽ مباريات اليوم على PITA TV';
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    icon: './icons/icon-192x192.png',
    badge: './icons/icon-192x192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: data.tag || 'pita-match',
    data: { url: data.url || './' }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if (new URL(client.url).origin === location.origin && 'focus' in client) {
          if ('navigate' in client) client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return clients.openWindow(target);
    })
  );
});

self.addEventListener('pushsubscriptionchange', event => {
  // المتصفح بدّل الاشتراك: أعد الاشتراك بنفس المفتاح وأرسله للخادم
  event.waitUntil((async () => {
    try {
      const keyRes = await fetch('https://pita-proxy.khaled26101992.workers.dev/push/public-key');
      if (!keyRes.ok) return;
      const { publicKey } = await keyRes.json();
      const b64 = String(publicKey).replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64 + '='.repeat((4 - b64.length % 4) % 4));
      const key = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) key[i] = bin.charCodeAt(i);
      const sub = event.newSubscription || await self.registration.pushManager.subscribe({
        userVisibleOnly: true, applicationServerKey: key
      });
      let prefs = { daily: true, prematch: true, result: true };
      await fetch('https://pita-proxy.khaled26101992.workers.dev/push/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ subscription: sub.toJSON(), prefs })
      });
    } catch (e) { /* سيعيد المشاهد التفعيل من الزر إن لزم */ }
  })());
});
