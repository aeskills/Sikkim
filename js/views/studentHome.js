import { getActiveConfig, getEnabledNavItems } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { HeroBanner } from '../components/HeroBanner.js';
import renderStudentLogin from './studentLogin.js';
import renderStudentActivities from './studentActivities.js';
import renderAppDownload from './appDownload.js';

function unwrapView(result, cleanups) {
  if (!result) return null;
  if (result instanceof Node) return result;
  if (typeof result.destroy === 'function') cleanups.push(result.destroy);
  else if (typeof result.cleanup === 'function') cleanups.push(result.cleanup);
  return result.el || result.node || null;
}

export default function renderStudentHome() {
  const cfg = getActiveConfig();
  const home = cfg.student.home;
  const enabledItems = getEnabledNavItems('student', cfg);
  const isScroller = cfg.layout?.mode === 'scroller';
  const hasKey = (key) => enabledItems.some((item) => item.key === key);

  // Build hero CTAs: use explicit tenant heroButtons if provided, else auto-derive from enabled nav items
  let heroActions = [];
  if (Array.isArray(home.heroButtons) && home.heroButtons.length) {
    heroActions = home.heroButtons.filter((btn) => !btn.navKey || hasKey(btn.navKey));
  } else {
    if (enabledItems[0]) {
      heroActions.push({
        label: home.primaryCtaLabel || enabledItems[0].label,
        route: enabledItems[0].route,
        icon: enabledItems[0].icon,
        primary: true,
      });
    }
    const secondaryItem = enabledItems.find((i) => i.key === 'app') || enabledItems[1];
    if (secondaryItem && secondaryItem.route !== enabledItems[0]?.route) {
      heroActions.push({
        label: home.secondaryCtaLabel || secondaryItem.label,
        route: secondaryItem.route,
        icon: secondaryItem.icon,
        primary: false,
      });
    }
  }

  const banner = HeroBanner({
    section: 'student',
    badge: home.badge,
    title: home.title || cfg.brand.appName,
    tagline: home.subtitle || cfg.brand.tagline,
    actions: heroActions,
    bottomLoginLink: cfg.brand.adobeExpressUrl
      ? { label: home.bottomLoginLabel || 'Login to Adobe Express →', href: cfg.brand.adobeExpressUrl }
      : null,
  });

  // Continuous single-page scroller mode: Hero → How to Login → Student Activities → Download the App
  if (isScroller) {
    const cleanups = [];
    const loginBlock = hasKey('login')
      ? unwrapView(renderStudentLogin({ standalone: false }), cleanups)
      : null;
    const activitiesBlock = hasKey('activities')
      ? unwrapView(renderStudentActivities({ standalone: false }), cleanups)
      : null;
    const appBlock = hasKey('app')
      ? unwrapView(renderAppDownload({ section: 'student', standalone: false }), cleanups)
      : null;

    const el = h('div', { class: 'student-home-view page-stream student-page-stream' },
      banner,
      loginBlock,
      activitiesBlock,
      appBlock);

    return {
      el,
      destroy() {
        cleanups.forEach((fn) => { try { fn(); } catch {} });
      },
    };
  }

  // Multi-page mode: Quick Action Cards filtered strictly to enabled nav items
  const quickCards = enabledItems.map((item) => {
    const qa = home.quickActions?.[item.key] || {};
    const accent = qa.accent || (item.key === 'login' ? 'red' : item.key === 'activities' ? 'indigo' : 'teal');
    return h('a', { class: 'quick-card', href: `#${item.route}` },
      h('span', { class: `quick-card-icon-wrap accent-${accent}`, 'aria-hidden': 'true' },
        qa.emoji || icon(item.icon, { size: 26 })),
      h('h3', { class: 'quick-card-title' }, qa.title || item.label),
      qa.description ? h('p', { class: 'quick-card-desc' }, qa.description) : null,
      h('span', { class: 'quick-card-footer' },
        h('span', null, qa.cta || 'Open'),
        icon('arrow-right', { size: 16, cls: 'arrow-icon' })));
  });

  const gridClass = quickCards.length === 1
    ? 'cards-grid-1'
    : quickCards.length === 2
      ? 'cards-grid-2'
      : 'cards-grid-3';

  const quickSection = quickCards.length
    ? h('section', { class: 'section-block', 'aria-labelledby': 'student-quick-heading' },
      h('div', { class: 'section-heading-wrap' },
        h('h2', { id: 'student-quick-heading', class: 'section-title' }, home.quickTitle || 'What would you like to do?'),
        home.quickSubtitle ? h('p', { class: 'section-desc' }, home.quickSubtitle) : null),
      h('div', { class: gridClass }, ...quickCards))
    : null;

  return h('div', { class: 'student-home-view' }, banner, quickSection);
}
