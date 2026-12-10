import {
  getActiveConfig,
  getFirstEnabledRoute,
  isRouteEnabled,
  getPageTitleForRoute,
} from './config-loader.js';
import { closeAllModals } from './components/Modal.js';

const KNOWN_ROUTES = new Set([
  '/student',
  '/student/login',
  '/student/activities',
  '/student/app',
  '/educator',
  '/educator/login',
  '/educator/cpd',
  '/educator/app',
]);

const SCROLLER_ANCHORS = {
  '/student/login': { page: '/student', anchor: 'how-to-login' },
  '/student/activities': { page: '/student', anchor: 'student-activities' },
  '/student/app': { page: '/student', anchor: 'download-app' },
  '/educator/login': { page: '/educator', anchor: 'educator-login' },
  '/educator/cpd': { page: '/educator', anchor: 'teacher-cpd' },
  '/educator/app': { page: '/educator', anchor: 'download-app' },
};

function scrollToAnchor(anchorId, { instant = false } = {}) {
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const behavior = instant || prefersReduced ? 'instant' : 'smooth';

  if (!anchorId) {
    window.scrollTo({ top: 0, left: 0, behavior });
    return;
  }
  const target = document.getElementById(anchorId);
  if (target) {
    target.scrollIntoView({ behavior, block: 'start' });
  }
}

/**
 * Hash-based SPA router with:
 * - automatic redirect when a section or nav item is disabled in tenant config
 * - continuous scroller mode (`layout.mode === 'scroller'`) with smooth anchor scrolling
 * - friendly 404 for unknown routes
 * - document.title sync ("<Page> | <brand.appName>")
 * - scroll-to-top, screen-reader route announcement, and view cleanup
 */
export class Router {
  constructor({ rootEl, onRouteChange } = {}) {
    this.rootEl = rootEl;
    this.onRouteChange = onRouteChange;
    this.routes = new Map();
    this.currentPath = null;
    this.currentPage = null;
    this.currentCleanUp = null;

    this.onHashChange = this.onHashChange.bind(this);
    this.onDocumentClick = this.onDocumentClick.bind(this);
    window.addEventListener('hashchange', this.onHashChange);
    document.addEventListener('click', this.onDocumentClick);
  }

  addRoute(path, viewLoader) {
    this.routes.set(path, viewLoader);
    return this;
  }

  parsePath(rawHash) {
    const raw = String(rawHash || '').replace(/^#/, '');
    if (!raw || raw === '/') return getFirstEnabledRoute();
    let pathPart = raw.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    if (!pathPart.startsWith('/')) pathPart = `/${pathPart}`;
    if (pathPart === '/') return getFirstEnabledRoute();
    if (pathPart.toLowerCase() === '/getcredentials') return '/getCredentials';
    return pathPart;
  }

  parseHash() {
    return this.parsePath(window.location.hash);
  }

  navigate(path, { replace = false } = {}) {
    const target = path.startsWith('/') ? `#${path}` : `#/${path}`;
    if (window.location.hash === target) {
      this.handleRoute();
    } else if (replace) {
      window.location.replace(target);
    } else {
      window.location.hash = target;
    }
  }

  /**
   * Handle repeated clicks on the same route/anchor in scroller mode
   * (where window.location.hash doesn't change so hashchange wouldn't fire).
   */
  onDocumentClick(e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target?.closest?.('a[href^="#/"]');
    if (!link) return;

    const cfg = getActiveConfig();
    if (cfg.layout?.mode !== 'scroller') return;

    const href = link.getAttribute('href');
    const targetPath = this.parsePath(href);
    const mapping = SCROLLER_ANCHORS[targetPath];
    const targetPage = mapping ? mapping.page : targetPath;

    if (this.currentPage === targetPage && (targetPage === '/student' || targetPage === '/educator')) {
      e.preventDefault();
      closeAllModals();
      if (window.location.hash !== `#${targetPath}`) {
        history.replaceState(null, '', `#${targetPath}`);
      }
      this.currentPath = targetPath;
      const section = targetPage === '/educator' ? 'educator' : 'student';
      const pageTitle = getPageTitleForRoute(targetPath, cfg);
      document.title = `${pageTitle} | ${cfg.brand.appName}`;
      scrollToAnchor(mapping?.anchor || null);
      if (typeof this.onRouteChange === 'function') {
        this.onRouteChange({ path: targetPath, matchedPath: targetPath, section, pageTitle });
      }
    }
  }

  async handleRoute() {
    const cfg = getActiveConfig();
    const path = this.parseHash();
    const isScroller = cfg.layout?.mode === 'scroller';

    // Redirect known-but-disabled routes to the first enabled route
    if (KNOWN_ROUTES.has(path) && !isRouteEnabled(path, cfg)) {
      const fallback = getFirstEnabledRoute(cfg);
      if (fallback !== path) {
        this.navigate(fallback, { replace: true });
        return;
      }
    }

    if (path === '/getCredentials' && cfg.credentialsPortal?.enabled !== true) {
      this.navigate('/404', { replace: true });
      return;
    }

    closeAllModals();

    const scrollerMap = isScroller ? SCROLLER_ANCHORS[path] : null;
    const renderPath = scrollerMap ? scrollerMap.page : path;
    const anchorId = scrollerMap ? scrollerMap.anchor : null;

    let loader = this.routes.get(renderPath);
    let matchedPath = path;

    if (!loader) {
      loader = this.routes.get('*');
      matchedPath = '*';
    }
    if (!loader) return;

    const section = renderPath === '/getCredentials'
      ? 'credentials'
      : (renderPath.startsWith('/educator') ? 'educator' : 'student');
    const pageTitle = getPageTitleForRoute(matchedPath, cfg);
    document.title = `${pageTitle} | ${cfg.brand.appName}`;

    const announcer = document.getElementById('route-announcer');
    if (announcer) {
      announcer.textContent = `${pageTitle}, ${cfg.brand.appName}`;
    }

    // In scroller mode, if the host page is already rendered, smooth-scroll without re-rendering
    if (isScroller && this.currentPage === renderPath && (renderPath === '/student' || renderPath === '/educator')) {
      this.currentPath = path;
      scrollToAnchor(anchorId);
      if (typeof this.onRouteChange === 'function') {
        this.onRouteChange({ path, matchedPath, section, pageTitle });
      }
      return;
    }

    if (typeof this.currentCleanUp === 'function') {
      try {
        this.currentCleanUp();
      } catch (err) {
        console.error('[router] Cleanup error:', err);
      }
      this.currentCleanUp = null;
    }

    this.currentPath = path;
    this.currentPage = matchedPath === '*' ? '*' : renderPath;

    let renderFn;
    try {
      const mod = typeof loader === 'function' ? await loader() : loader;
      renderFn = mod.default || mod;
    } catch (err) {
      console.error(`[router] Failed to load view for ${path}:`, err);
      if (matchedPath !== '*') this.navigate('/404', { replace: true });
      return;
    }

    try {
      const viewResult = await renderFn({ router: this, path: renderPath, section, config: cfg });
      let viewNode;
      if (viewResult instanceof Node) {
        viewNode = viewResult;
      } else if (viewResult && typeof viewResult === 'object') {
        viewNode = viewResult.el || viewResult.node;
        this.currentCleanUp = viewResult.destroy || viewResult.cleanup || null;
      }

      if (viewNode) {
        this.rootEl.classList.remove('is-entering');
        this.rootEl.replaceChildren(viewNode);
        void this.rootEl.offsetWidth;
        this.rootEl.classList.add('is-entering');
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        if (anchorId) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => scrollToAnchor(anchorId));
          });
        }
      }
    } catch (err) {
      console.error(`[router] Render error for ${path}:`, err);
    }

    if (typeof this.onRouteChange === 'function') {
      this.onRouteChange({ path, matchedPath, section, pageTitle });
    }
  }

  onHashChange() {
    this.handleRoute();
  }

  start() {
    if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/') {
      window.location.replace(`#${getFirstEnabledRoute()}`);
    } else {
      this.handleRoute();
    }
  }

  destroy() {
    window.removeEventListener('hashchange', this.onHashChange);
    document.removeEventListener('click', this.onDocumentClick);
    if (typeof this.currentCleanUp === 'function') this.currentCleanUp();
  }
}
