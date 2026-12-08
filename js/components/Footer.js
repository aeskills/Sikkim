import { getActiveConfig, getEnabledSections, getEnabledNavItems } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { logo, withX } from '../utils/brand.js';

/**
 * Clean minimal footer driven entirely by tenant brand config and enabled sections.
 */
export function Footer() {
  const cfg = getActiveConfig();
  const { brand } = cfg;
  const showLogo = brand.showFooterLogo !== false;
  const isMinimal = Boolean(cfg.footer?.minimal);

  if (isMinimal) {
    return h('footer', { class: 'app-footer minimal-footer is-brand-only' },
      h('div', { class: 'footer-container' },
        h('div', { class: 'minimal-footer-content' },
          h('div', { class: 'minimal-footer-brand' },
            showLogo ? logo('brand-logo', 30) : null,
            h('span', { class: 'footer-brand-name' }, ...withX(brand.appName))))));
  }

  const year = new Date().getFullYear();

  const enabledSections = getEnabledSections(cfg);
  const quickLinks = enabledSections.flatMap((sec) => {
    const items = getEnabledNavItems(sec, cfg);
    return [
      { label: `${cfg.sections[sec].label} Home`, route: `/${sec}` },
      ...items.map((it) => ({ label: it.label, route: it.route })),
    ];
  });

  // Deduplicate identical labels when both sections share "Download the App"
  const seenLabels = new Set();
  const navNodes = [];
  for (const link of quickLinks) {
    if (seenLabels.has(link.label)) continue;
    seenLabels.add(link.label);
    navNodes.push(h('a', { class: 'footer-link', href: `#${link.route}` }, link.label));
  }

  const supportItems = [];
  if (brand.supportEmail) {
    supportItems.push(
      h('a', { href: `mailto:${brand.supportEmail}`, class: 'footer-support-link' },
        icon('mail', { size: 14 }), ' ', brand.supportEmail),
    );
  }
  if (brand.supportPhone) {
    const tel = String(brand.supportPhone).replace(/[^\d+]/g, '');
    supportItems.push(
      h('a', { href: `tel:${tel}`, class: 'footer-support-link' },
        icon('phone', { size: 14 }), ' ', brand.supportPhone),
    );
  }

  return h('footer', { class: 'app-footer minimal-footer' },
    h('div', { class: 'footer-container' },
      h('div', { class: 'minimal-footer-content' },
        h('div', { class: 'minimal-footer-brand' },
          showLogo ? logo('brand-logo', 30) : null,
          h('span', { class: 'footer-brand-name' }, ...withX(brand.appName))),
        brand.footerText ? h('p', { class: 'footer-note' }, brand.footerText) : null,
        navNodes.length ? h('nav', { class: 'footer-links-row', 'aria-label': 'Footer links' }, ...navNodes) : null,
        supportItems.length ? h('div', { class: 'footer-support-row' }, ...supportItems) : null,
        h('p', { class: 'footer-bottom-text' },
          `© ${year} `, ...withX(brand.appName), brand.legalText ? `. ${brand.legalText}` : '.'))));
}
