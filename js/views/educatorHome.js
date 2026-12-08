import { getActiveConfig, getEnabledNavItems } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { HeroBanner } from '../components/HeroBanner.js';
import renderEducatorLogin from './educatorLogin.js';
import renderEducatorCpd from './educatorCpd.js';
import renderAppDownload from './appDownload.js';

function unwrapView(result, cleanups) {
  if (!result) return null;
  if (result instanceof Node) return result;
  if (typeof result.destroy === 'function') cleanups.push(result.destroy);
  else if (typeof result.cleanup === 'function') cleanups.push(result.cleanup);
  return result.el || result.node || null;
}

export default function renderEducatorHome() {
  const cfg = getActiveConfig();
  const home = cfg.educator.home;
  const enabledItems = getEnabledNavItems('educator', cfg);
  const isScroller = cfg.layout?.mode === 'scroller';
  const hasKey = (key) => enabledItems.some((item) => item.key === key);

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
    const secondaryItem = enabledItems.find((i) => i.key === 'cpd') || enabledItems[1];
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
    section: 'educator',
    badge: home.badge,
    title: home.title || cfg.brand.appName,
    tagline: home.subtitle || cfg.brand.tagline,
    actions: heroActions,
    bottomLoginLink: cfg.brand.adobeExpressUrl && home.showBottomLoginLink !== false
      ? { label: home.bottomLoginLabel || 'Open Adobe Express Web →', href: cfg.brand.adobeExpressUrl }
      : null,
  });

  // Continuous single-page scroller mode: Hero → Teacher Login → Teacher Training / CPD → Download the App
  if (isScroller) {
    const cleanups = [];
    const loginBlock = hasKey('login')
      ? unwrapView(renderEducatorLogin({ standalone: false }), cleanups)
      : null;
    const cpdBlock = hasKey('cpd')
      ? unwrapView(renderEducatorCpd({ standalone: false }), cleanups)
      : null;
    const appBlock = hasKey('app')
      ? unwrapView(renderAppDownload({ section: 'educator', standalone: false }), cleanups)
      : null;

    const el = h('div', { class: 'educator-home-view page-stream educator-page-stream' },
      banner,
      loginBlock,
      cpdBlock,
      appBlock);

    return {
      el,
      destroy() {
        cleanups.forEach((fn) => { try { fn(); } catch {} });
      },
    };
  }

  const quickCards = enabledItems.map((item) => {
    const qa = home.quickActions?.[item.key] || {};
    const accent = qa.accent || (item.key === 'login' ? 'red' : item.key === 'cpd' ? 'indigo' : 'teal');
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
    ? h('section', { class: 'section-block', 'aria-labelledby': 'educator-quick-heading' },
      h('div', { class: 'section-heading-wrap' },
        h('h2', { id: 'educator-quick-heading', class: 'section-title' }, home.quickTitle || 'Get started'),
        home.quickSubtitle ? h('p', { class: 'section-desc' }, home.quickSubtitle) : null),
      h('div', { class: gridClass }, ...quickCards))
    : null;

  return h('div', { class: 'educator-home-view' }, banner, quickSection);
}
