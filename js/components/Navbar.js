import {
  getActiveConfig,
  getEnabledSections,
  getEnabledNavItems,
  getFirstEnabledRoute,
  t,
} from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { brandName, logo, withX } from '../utils/brand.js';
import { trackEvent } from '../utils/analytics.js';
import { lockScroll, unlockScroll, pushLayer, popLayer, trapTab, isTopLayer } from './Modal.js';

/**
 * Student ↔ Educator segmented switch.
 * Automatically hidden when only one section is enabled in tenant config.
 */
export function SectionSwitch({ className = '', current = 'student', onSelect } = {}) {
  const cfg = getActiveConfig();
  const enabledSections = getEnabledSections(cfg);
  if (enabledSections.length < 2) return null;

  return h('nav', {
    class: `section-switch ${className}`.trim(),
    'aria-label': 'Choose audience',
  },
  ...enabledSections.map((sec) => {
    const label = cfg.sections[sec]?.label || (sec === 'student' ? 'Student' : 'Educator');
    return h('a', {
      href: `#/${sec}`,
      'data-section-link': sec,
      'aria-current': sec === current ? 'true' : null,
      onClick: (e) => {
        const el = e.currentTarget;
        const isAlreadyActive = el?.getAttribute('aria-current') === 'true';
        const activeEl = el?.closest('.section-switch')?.querySelector('[data-section-link][aria-current="true"]');
        const fromSection = activeEl?.dataset?.sectionLink || current;
        if (!isAlreadyActive && fromSection !== sec) {
          trackEvent('section_switch', {
            from_section: fromSection,
            to_section: sec,
            location: className.includes('drawer') ? 'drawer' : 'header',
          });
        }
        onSelect?.(sec);
      },
    },
    icon(sec === 'student' ? 'users' : 'presentation', { size: 16 }),
    label);
  }));
}

function buildLink(item, cls, closeDrawerFn) {
  return h('a', {
    class: cls,
    href: `#${item.route}`,
    'data-route': item.route,
    onClick: () => closeDrawerFn?.({ restoreFocus: false }),
  },
  cls === 'drawer-link' ? h('span', { class: 'drawer-link-icon' }, icon(item.icon || 'home', { size: 18 })) : null,
  h('span', null, item.label));
}

/**
 * Sticky glass header + optional YouTube Tutorials button & 4s arrival tooltip +
 * slide-over mobile drawer + fixed mobile bottom tab bar.
 */
export function Navbar() {
  const cfg = getActiveConfig();
  const enabledSections = getEnabledSections(cfg);
  const showDesktopLinks = cfg.navbar?.showDesktopLinks !== false;
  const showHeaderLogo = cfg.brand?.showHeaderLogo !== false;
  const yt = cfg.youtubePromo;
  let section = enabledSections[0];
  let drawerOpen = false;

  /* ---------- Sticky Header ---------- */
  const brandLink = h('a', {
    class: 'brand',
    href: `#${getFirstEnabledRoute(cfg)}`,
    'aria-label': `${cfg.brand.appName}, home`,
  },
  showHeaderLogo ? logo('brand-logo', 36) : null,
  brandName(cfg.brand.appName));

  brandLink.addEventListener('click', (e) => {
    if (document.body.classList.contains('is-credentials-page')) {
      e.preventDefault();
    }
  });

  const desktopNav = showDesktopLinks
    ? h('nav', { class: 'header-nav', 'aria-label': 'Section pages' })
    : null;

  /* ---------- Optional YouTube Tutorials Button + Timed Tooltip ---------- */
  let ytWrap = null;
  if (yt?.enabled && yt.channelUrl) {
    const calloutDurationMs = yt.calloutDurationMs ?? 4000;
    const calloutText = yt.calloutText || 'Subscribe on YouTube to explore Adobe Express independently.';
    const btnLabel = yt.buttonLabel || 'YouTube Tutorials';

    const youtubeBtn = h('a', {
      class: 'header-yt-btn',
      href: yt.channelUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `${btnLabel} — ${calloutText} (opens in a new tab)`,
      'aria-describedby': 'yt-tutorials-callout',
    },
    h('span', { class: 'header-yt-icon', 'aria-hidden': 'true' }, icon('play', { size: 11 })),
    h('span', null, btnLabel));

    const ytCloseBtn = h('button', {
      type: 'button',
      class: 'yt-callout-close',
      'aria-label': 'Dismiss YouTube tip',
    }, '×');

    const ytCallout = h('div', {
      id: 'yt-tutorials-callout',
      class: 'yt-callout',
      role: 'tooltip',
    },
    h('span', { class: 'yt-callout-arrow', 'aria-hidden': 'true' }),
    h('span', { class: 'yt-callout-dot', 'aria-hidden': 'true' }),
    h('span', { class: 'yt-callout-text' }, calloutText),
    ytCloseBtn);

    ytWrap = h('div', { class: 'header-yt-wrap' }, youtubeBtn, ytCallout);

    let ytAutoHideTimer = null;
    let ytDismissedManually = false;

    function hideArrivalCallout() {
      ytWrap.classList.remove('is-callout-open');
      if (ytAutoHideTimer) {
        clearTimeout(ytAutoHideTimer);
        ytAutoHideTimer = null;
      }
    }

    ytCloseBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      ytDismissedManually = true;
      hideArrivalCallout();
    });

    youtubeBtn.addEventListener('click', () => {
      trackEvent('youtube_click', { location: 'navbar', section });
      ytDismissedManually = true;
      hideArrivalCallout();
    });

    ytWrap.addEventListener('mouseenter', () => {
      if (ytAutoHideTimer) {
        clearTimeout(ytAutoHideTimer);
        ytAutoHideTimer = null;
      }
    });

    ytWrap.addEventListener('mouseleave', () => {
      if (ytWrap.classList.contains('is-callout-open')) {
        ytAutoHideTimer = setTimeout(hideArrivalCallout, 1200);
      }
    });

    // Show the pointing tooltip for `calloutDurationMs` (4s) right after the arrival modal closes
    window.addEventListener('portal:yt-promo-closed', (ev) => {
      if (ytDismissedManually || ev?.detail?.subscribed) return;
      setTimeout(() => {
        if (ytDismissedManually) return;
        ytWrap.classList.add('is-callout-open');
        ytAutoHideTimer = setTimeout(hideArrivalCallout, calloutDurationMs);
      }, 300);
    }, { once: true });
  }

  const headerSwitch = SectionSwitch({ className: 'header-switch', current: section });
  const menuBtn = h('button', {
    type: 'button',
    class: 'icon-btn menu-btn',
    'aria-label': t('nav.openMenu', 'Open menu'),
    'aria-expanded': 'false',
    'aria-controls': 'app-drawer',
  }, icon('menu', { size: 22 }));

  const header = h('header', { class: 'app-header' },
    h('div', { class: 'header-container' },
      brandLink,
      desktopNav,
      h('div', { class: 'header-right' }, ytWrap, headerSwitch, menuBtn)));

  /* ---------- Mobile Slide-over Drawer ---------- */
  const drawerClose = h('button', {
    type: 'button',
    class: 'icon-btn',
    'aria-label': t('nav.closeMenu', 'Close menu'),
  }, icon('x', { size: 22 }));

  const drawerSwitch = SectionSwitch({
    className: 'drawer-switch',
    current: section,
    onSelect: () => closeDrawer({ restoreFocus: false }),
  });
  const drawerNav = h('nav', { class: 'drawer-nav', 'aria-label': 'All pages' });

  function rebuildDrawerNav() {
    drawerNav.replaceChildren(
      ...enabledSections.map((sec) => {
        const secCfg = cfg.sections[sec];
        const items = getEnabledNavItems(sec, cfg);
        return h('div', { class: 'drawer-group' },
          h('h2', { class: 'drawer-group-title' }, secCfg.groupLabel || secCfg.label),
          h('ul', null,
            h('li', null, buildLink({
              label: `${secCfg.label} ${t('nav.homeShort', 'Home')}`,
              route: `/${sec}`,
              icon: 'home',
            }, 'drawer-link', closeDrawer)),
            ...items.map((item) => h('li', null, buildLink(item, 'drawer-link', closeDrawer)))));
      }));
  }

  const drawer = h('div', {
    id: 'app-drawer',
    class: 'drawer',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'drawer-title',
    tabindex: '-1',
  },
  h('div', { class: 'drawer-header' },
    h('div', { class: 'drawer-brand' },
      showHeaderLogo ? logo('brand-logo', 32) : null,
      h('p', { id: 'drawer-title', class: 'drawer-brand-name' }, ...withX(cfg.brand.appName))),
    drawerClose),
  h('div', { class: 'drawer-body' }, drawerSwitch, drawerNav),
  !cfg.footer?.minimal && cfg.brand.footerText ? h('p', { class: 'drawer-footer' }, cfg.brand.footerText) : null);

  const drawerOverlay = h('div', { class: 'drawer-overlay' });
  const drawerLayer = h('div', { class: 'drawer-layer', hidden: true }, drawerOverlay, drawer);

  function onDrawerKey(e) {
    if (!isTopLayer(drawerLayer)) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer();
      return;
    }
    trapTab(e, drawer);
  }

  function openDrawer() {
    if (drawerOpen) return;
    drawerOpen = true;
    drawerLayer.hidden = false;
    void drawerLayer.offsetWidth;
    drawerLayer.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    lockScroll();
    pushLayer(drawerLayer);
    document.addEventListener('keydown', onDrawerKey);
    requestAnimationFrame(() => drawerClose.focus({ preventScroll: true }));
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    if (!drawerOpen) return;
    drawerOpen = false;
    drawerLayer.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onDrawerKey);
    popLayer(drawerLayer);
    unlockScroll();
    setTimeout(() => { if (!drawerOpen) drawerLayer.hidden = true; }, 320);
    if (restoreFocus) menuBtn.focus({ preventScroll: true });
  }

  menuBtn.addEventListener('click', openDrawer);
  drawerClose.addEventListener('click', () => closeDrawer());
  drawerOverlay.addEventListener('click', () => closeDrawer());

  /* ---------- Mobile Bottom Tab Bar ---------- */
  const bottomList = h('ul', { class: 'bottom-nav-list' });
  const bottomNav = h('nav', { class: 'bottom-nav', 'aria-label': 'Quick navigation' }, bottomList);

  function buildSectionNav() {
    const secCfg = cfg.sections[section];
    const items = getEnabledNavItems(section, cfg);

    if (desktopNav) {
      desktopNav.setAttribute('aria-label', `${secCfg?.label || section} pages`);
      desktopNav.replaceChildren(...items.map((item) => buildLink(item, 'nav-link', closeDrawer)));
    }

    const tabs = [
      {
        label: `${secCfg?.label || section} Home`,
        short: t('nav.homeShort', 'Home'),
        route: `/${section}`,
        icon: 'home',
      },
      ...items,
    ];

    bottomList.replaceChildren(...tabs.map((tab) => h('li', null,
      h('a', {
        href: `#${tab.route}`,
        'data-route': tab.route,
        'aria-label': tab.label,
        onClick: () => closeDrawer({ restoreFocus: false }),
      },
      h('span', { class: 'tab-icon' }, icon(tab.icon, { size: 22 })),
      h('span', { class: 'tab-label', 'aria-hidden': 'true' }, tab.short)))));

    brandLink.href = `#/${section}`;
    rebuildDrawerNav();
  }

  buildSectionNav();

  function setActiveRouteAttr(activeRoute) {
    for (const a of document.querySelectorAll('[data-route]')) {
      if (a.dataset.route === activeRoute) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  }

  // Scroll-spy for continuous scroller mode (keeps mobile bottom bar & drawer active tab synced while scrolling)
  let scrollSpyRaf = 0;
  let scrollSpyBound = false;

  function syncScrollSpy() {
    scrollSpyRaf = 0;
    if (cfg.layout?.mode !== 'scroller') return;
    const targets = section === 'educator'
      ? [
        { id: 'educator-hero', route: '/educator' },
        { id: 'educator-login', route: '/educator/login' },
        { id: 'teacher-cpd', route: '/educator/cpd' },
        { id: 'download-app', route: '/educator/app' },
      ]
      : [
        { id: 'student-hero', route: '/student' },
        { id: 'how-to-login', route: '/student/login' },
        { id: 'student-activities', route: '/student/activities' },
        { id: 'download-app', route: '/student/app' },
      ];

    const present = targets
      .map((item) => ({ ...item, el: document.getElementById(item.id) }))
      .filter((item) => item.el);
    if (!present.length) return;

    const headerHeight = header.getBoundingClientRect().height || 68;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    let activeRoute = present[0].route;

    if (window.scrollY < 80) {
      activeRoute = present[0].route;
    } else if (atBottom) {
      activeRoute = present[present.length - 1].route;
    } else {
      for (const item of present) {
        if (item.el.getBoundingClientRect().top <= headerHeight + 140) {
          activeRoute = item.route;
        }
      }
    }
    setActiveRouteAttr(activeRoute);
  }

  function onScrollSpy() {
    if (!scrollSpyRaf) scrollSpyRaf = requestAnimationFrame(syncScrollSpy);
  }

  if (cfg.layout?.mode === 'scroller' && !scrollSpyBound) {
    scrollSpyBound = true;
    window.addEventListener('scroll', onScrollSpy, { passive: true });
  }

  function update({ path, section: nextSection }) {
    const isDedicatedCreds = path === '/getCredentials';
    document.body.classList.toggle('is-credentials-page', isDedicatedCreds);

    const resolvedSection = enabledSections.includes(nextSection) ? nextSection : enabledSections[0];
    if (resolvedSection !== section) {
      section = resolvedSection;
      buildSectionNav();
    }
    document.body.dataset.section = isDedicatedCreds ? 'credentials' : section;

    if (isDedicatedCreds) {
      brandLink.removeAttribute('href');
      brandLink.setAttribute('aria-disabled', 'true');
      brandLink.setAttribute('aria-label', cfg.brand.appName);
      brandLink.tabIndex = -1;
    } else {
      brandLink.setAttribute('href', `#/${section}`);
      brandLink.removeAttribute('aria-disabled');
      brandLink.setAttribute('aria-label', `${cfg.brand.appName}, home`);
      brandLink.removeAttribute('tabindex');
    }

    setActiveRouteAttr(path);
    for (const a of document.querySelectorAll('[data-section-link]')) {
      if (a.dataset.sectionLink === section) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  }

  return { header, drawerLayer, bottomNav, update, closeDrawer };
}
