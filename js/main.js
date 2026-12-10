import { loadTenantConfig, t } from './config-loader.js';
import { Navbar } from './components/Navbar.js';
import { Footer } from './components/Footer.js';
import { showYoutubeArrivalPromo } from './components/YoutubePromoModal.js';
import { initAntigravityField } from './utils/antigravity.js';
import { Router } from './router.js';
import { trackPageView } from './utils/analytics.js';

function initServiceWorker(cfg) {
  if (!('serviceWorker' in navigator) || cfg.pwa?.enabled === false) return;
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (isLocal && !cfg.pwa?.registerOnLocalhost) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('[pwa] Service worker registration failed:', err);
    });
  });
}

async function initApp() {
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  const cfg = await loadTenantConfig();
  initAntigravityField();
  initServiceWorker(cfg);

  const skipLink = document.getElementById('skip-link');
  if (skipLink) skipLink.textContent = t('nav.skip', 'Skip to main content');

  const headerRoot = document.getElementById('header-root');
  const footerRoot = document.getElementById('footer-root');
  const bottomNavRoot = document.getElementById('bottom-nav-root');
  const overlayRoot = document.getElementById('overlay-root');
  const viewRoot = document.getElementById('view-root');

  const navbar = Navbar();
  headerRoot.replaceChildren(navbar.header);
  overlayRoot.replaceChildren(navbar.drawerLayer);
  bottomNavRoot.replaceChildren(navbar.bottomNav);
  footerRoot.replaceChildren(Footer());

  const router = new Router({
    rootEl: viewRoot,
    onRouteChange: ({ path, section, pageTitle }) => {
      navbar.closeDrawer({ restoreFocus: false });
      navbar.update({ path, section });
      trackPageView({ path, title: document.title || pageTitle, section });
    },
  });

  router
    .addRoute('/student', () => import('./views/studentHome.js'))
    .addRoute('/student/login', () => import('./views/studentLogin.js'))
    .addRoute('/student/activities', () => import('./views/studentActivities.js'))
    .addRoute('/student/app', () => import('./views/appDownload.js'))
    .addRoute('/educator', () => import('./views/educatorHome.js'))
    .addRoute('/educator/login', () => import('./views/educatorLogin.js'))
    .addRoute('/educator/cpd', () => import('./views/educatorCpd.js'))
    .addRoute('/educator/app', () => import('./views/appDownload.js'))
    .addRoute('/getCredentials', () => import('./views/getCredentials.js'))
    .addRoute('*', () => import('./views/notFound.js'));

  router.start();

  // Optional YouTube channel spotlight arrival ad (disabled on dedicated /getCredentials route)
  if (router.parseHash() !== '/getCredentials') {
    showYoutubeArrivalPromo();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
