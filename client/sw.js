// ══════════════════════════════════════════
// BRAVE & BRIGHT CO. — SERVICE WORKER (PWA)
// ══════════════════════════════════════════
const CACHE_NAME = 'bb-v1';
const STATIC_ASSETS = [
  '/',
  '/css/main.css',
  '/css/components/components.css',
  '/css/pages/pages.css',
  '/js/config.js',
  '/js/state.js',
  '/js/api/api.js',
  '/js/components/toast.js',
  '/js/components/router.js',
  '/js/components/navbar.js',
  '/js/components/cart.js',
  '/js/components/productCard.js',
  '/js/pages/home.js',
  '/js/pages/shop.js',
  '/js/pages/productDetail.js',
  '/js/pages/auth.js',
  '/js/pages/checkout.js',
  '/js/pages/account.js',
  '/js/pages/complaints.js',
  '/js/pages/suggest.js',
  '/js/admin/admin.js',
  '/js/admin/pages/dashboard.js',
  '/js/admin/pages/products-admin.js',
  '/js/admin/pages/orders-admin.js',
  '/js/admin/pages/other-admin.js',
  '/js/app.js',
];

// Install — cache static assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch — network-first for API, cache-first for static assets
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // API requests: network-first, no cache
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request).catch(() =>
        new Response(JSON.stringify({ error: 'You are offline' }), {
          headers: { 'Content-Type': 'application/json' }
        })
      )
    );
    return;
  }

  // Static assets: cache-first with network fallback
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // Cache successful responses for static files
        if (response.status === 200 && !url.pathname.startsWith('/api/')) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      });
    }).catch(() => {
      // Return index.html for navigation requests (SPA fallback)
      if (event.request.mode === 'navigate') {
        return caches.match('/');
      }
    })
  );
});

// Push notifications
self.addEventListener('push', event => {
  const data = event.data?.json() || {};
  event.waitUntil(
    self.registration.showNotification(data.title || 'Brave & Bright', {
      body: data.body || 'You have a new notification',
      icon: '/assets/icons/icon-192.png',
      badge: '/assets/icons/badge.png',
      data: { url: data.url || '/' },
      actions: [
        { action: 'view', title: 'View' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    })
  );
});

// Notification click
self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'dismiss') return;
  event.waitUntil(
    clients.openWindow(event.notification.data?.url || '/')
  );
});
