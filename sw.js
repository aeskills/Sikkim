/**
 * ============================================================================
 *  Service Worker — App Shell Cache Only
 * ============================================================================
 *  Caches static app-shell assets for fast repeat visits and offline support.
 *  SECURITY RULE: NEVER cache student lists, credentials, or analytics calls!
 * ============================================================================
 */

const CACHE_NAME = 'edu-portal-shell-v1.5.0';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/theme.css',
  './css/components.css',
  './css/app.css',
  './config/active.js',
  './js/config-loader.js',
  './js/main.js',
  './js/router.js',
  './js/utils/dom.js',
  './js/utils/icons.js',
  './js/utils/brand.js',
  './js/utils/clipboard.js',
  './js/utils/analytics.js',
  './js/utils/antigravity.js',
  './js/components/Modal.js',
  './js/components/Toast.js',
  './js/components/Skeleton.js',
  './js/components/Navbar.js',
  './js/components/Footer.js',
  './js/components/HeroBanner.js',
  './js/components/VideoPlayer.js',
  './js/components/ContentCard.js',
  './js/components/AppDownload.js',
  './js/components/SearchableSelect.js',
  './js/components/YoutubePromoModal.js',
  './js/components/ActivityStudio.js',
  './js/services/activityResponseService.js',
  './js/views/getCredentials.js',
];

/**
 * URLs that MUST NEVER be cached (student records, credential endpoints,
 * Apps Script backends, and third-party analytics).
 */
function isExcludedFromCache(url) {
  const u = url.toLowerCase();
  return (
    u.includes('/data/') ||
    u.includes('.mp4') ||
    u.includes('.webm') ||
    u.includes('.pdf') ||
    u.includes('students.json') ||
    u.includes('schools.json') ||
    u.includes('action=getcredentials') ||
    u.includes('action=getstudents') ||
    u.includes('action=getclasses') ||
    u.includes('action=getschools') ||
    u.includes('script.google.com') ||
    u.includes('script.googleusercontent.com') ||
    u.includes('googletagmanager.com') ||
    u.includes('google-analytics.com') ||
    u.includes('analytics.google.com')
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = req.url;

  // Never cache credentials, student data, or analytics
  if (isExcludedFromCache(url)) {
    event.respondWith(fetch(req));
    return;
  }

  // Only handle same-origin app shell assets
  if (!url.startsWith(self.location.origin)) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) {
        fetch(req)
          .then((networkRes) => {
            if (networkRes && networkRes.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(req, networkRes));
            }
          })
          .catch(() => {});
        return cached;
      }

      return fetch(req).then((networkRes) => {
        if (
          networkRes &&
          networkRes.status === 200 &&
          (url.includes('/css/') || url.includes('/js/') || url.includes('/config/') || url.includes('/assets/'))
        ) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return networkRes;
      });
    }),
  );
});
