import { getActiveConfig } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { withX } from '../utils/brand.js';
import { icon } from '../utils/icons.js';
import { trackEvent } from '../utils/analytics.js';

/**
 * Reusable Hero Banner:
 * - Full-bleed illustrated backdrop mode (`brand.heroBackdropImage`): displays the
 *   tenant's wide editorial artwork seamlessly across the banner (right-focused on
 *   desktop with clean typography space on the left, plus a dedicated clean artwork
 *   showcase frame on mobile so nothing overlaps).
 * - Map / illustration mode (`brand.heroImage`): displays a floating vector map or
 *   illustration in the right column with beacon pulses and optional district pins.
 */
export function HeroBanner({
  section = 'student',
  badge = '',
  title = '',
  tagline = '',
  actions = [],
  bottomLoginLink = null,
} = {}) {
  const cfg = getActiveConfig();
  const { brand } = cfg;
  const hasBackdrop = Boolean(brand.heroBackdropImage);

  const badgeRow = badge
    ? h('div', { class: 'hero-badge-row' }, h('span', { class: 'hero-badge' }, badge))
    : null;

  const actionNodes = actions.map((btn) => {
    const cls = `btn btn-pill hero-action-btn ${btn.primary ? 'btn-primary' : 'btn-secondary'}`;
    const leading = icon(btn.icon || (btn.href ? 'external' : 'arrow-right'), { size: 16 });

    if (btn.href) {
      return h('a', {
        class: cls,
        href: btn.href,
        target: '_blank',
        rel: 'noopener noreferrer',
        onClick: () => trackEvent('hero_cta_click', { section, label: btn.label, link_type: 'external' }),
      },
      leading,
      h('span', null, btn.label),
      h('span', { class: 'visually-hidden' }, ' (opens in a new tab)'));
    }

    return h('a', {
      class: cls,
      href: `#${btn.route}`,
      onClick: () => trackEvent('hero_cta_click', { section, label: btn.label, link_type: 'internal' }),
    },
    leading,
    h('span', null, btn.label));
  });

  const bottomLinkNode = bottomLoginLink?.href && bottomLoginLink?.label
    ? h('div', { class: 'hero-bottom-link-row' },
      h('a', {
        class: 'hero-bottom-login-link',
        href: bottomLoginLink.href,
        target: '_blank',
        rel: 'noopener noreferrer',
        onClick: () => trackEvent('adobe_login_click', { location: `${section}_hero_bottom`, section }),
      }, bottomLoginLink.label))
    : null;

  const showRegionPill = brand.showRegionPill !== false && Boolean(brand.regionName);
  const regionPill = showRegionPill
    ? h('div', { class: 'hero-region-pill' },
      h('span', { class: 'hero-coords-dot', 'aria-hidden': 'true' }),
      h('span', { class: 'hero-coords-state' }, brand.regionName),
      brand.regionMeta ? h('span', { class: 'hero-coords-sep', 'aria-hidden': 'true' }, '•') : null,
      brand.regionMeta ? h('span', { class: 'hero-coords-val' }, brand.regionMeta) : null)
    : null;

  const textCol = h('div', { class: 'hero-text-col' },
    badgeRow,
    h('h1', { class: 'hero-banner-title' }, ...withX(title || brand.appName)),
    h('p', { class: 'hero-tagline' }, tagline || brand.tagline),
    actionNodes.length
      ? h('div', { class: 'hero-actions', role: 'group', 'aria-label': `${section} quick links` }, ...actionNodes)
      : null,
    bottomLinkNode,
    hasBackdrop && regionPill ? h('div', { class: 'hero-backdrop-pill-wrap' }, regionPill) : null);

  // Full-bleed illustrated banner backdrop mode
  if (hasBackdrop) {
    const backdropLayer = h('div', {
      class: 'hero-backdrop-layer',
      'aria-hidden': 'true',
      style: { backgroundImage: `url('${brand.heroBackdropImage.replace(/'/g, "\\'")}')` },
    });
    const backdropScrim = h('div', { class: 'hero-backdrop-scrim', 'aria-hidden': 'true' });

    // Clean mobile artwork showcase (shown <= 900px so illustration never clashes behind stacked text)
    const mobileArtwork = h('div', { class: 'hero-mobile-artwork' },
      h('img', {
        src: brand.heroBackdropImage,
        alt: brand.heroImageAlt || `${brand.regionName || brand.appName} classroom and map illustration`,
        class: 'hero-mobile-artwork-img',
        loading: 'eager',
        decoding: 'async',
      }));

    return h('section', {
      class: 'hero-banner has-backdrop',
      id: `${section}-hero`,
      'aria-label': `Welcome to ${brand.appName}`,
    },
    backdropLayer,
    backdropScrim,
    h('div', { class: 'hero-banner-container has-backdrop' },
      textCol,
      h('div', { class: 'hero-backdrop-stage', 'aria-hidden': 'true' }, mobileArtwork)));
  }

  // Standard 2-column floating map / artwork mode
  const heroSrc = brand.heroImage || 'assets/shared/placeholder-hero.svg';
  const mapLabels = Array.isArray(brand.heroMapLabels) ? brand.heroMapLabels : [];
  const isMap = mapLabels.length > 0;

  const heroImg = h('img', {
    src: heroSrc,
    alt: brand.heroImageAlt || `${brand.regionName || brand.appName} artwork`,
    class: 'hero-visual-img',
    width: isMap ? 720 : 340,
    height: isMap ? 940 : 290,
    loading: 'eager',
    decoding: 'async',
  });
  heroImg.addEventListener('error', () => {
    heroImg.src = 'assets/shared/placeholder-hero.svg';
  }, { once: true });

  const labelNodes = mapLabels.map((lbl, idx) => {
    const pos = lbl.position || (idx === 0 ? 'top-left' : 'bottom-right');
    return h('span', { class: `hero-map-label hero-map-label-${pos}` },
      icon('map-pin', { size: 13 }),
      h('span', { class: 'map-label-stack' },
        h('strong', null, lbl.title),
        lbl.coords ? h('small', null, lbl.coords) : null));
  });

  const visualCol = h('div', { class: 'hero-visual-col', 'aria-hidden': 'true' },
    h('div', { class: 'hero-visual-glow' }),
    h('div', { class: `hero-visual-frame ${isMap ? 'is-map' : ''}`.trim() },
      h('div', { class: 'beacon-pulse beacon-1' }),
      h('div', { class: 'beacon-pulse beacon-2' }),
      h('div', { class: 'beacon-pulse beacon-3' }),
      heroImg,
      ...labelNodes),
    regionPill);

  const ambientAurora = h('div', { class: 'hero-aurora-bg', 'aria-hidden': 'true' },
    h('div', { class: 'aurora-orb aurora-orb-1' }),
    h('div', { class: 'aurora-orb aurora-orb-2' }),
    h('div', { class: 'aurora-orb aurora-orb-3' }));

  const sparkles = h('div', { class: 'hero-sparkles-container', 'aria-hidden': 'true' },
    h('span', { class: 'hero-sparkle sparkle-1' }, '✦'),
    h('span', { class: 'hero-sparkle sparkle-2' }, '✧'),
    h('span', { class: 'hero-sparkle sparkle-3' }, '✦'),
    h('span', { class: 'hero-sparkle sparkle-4' }, '★'));

  return h('section', {
    class: 'hero-banner',
    id: `${section}-hero`,
    'aria-label': `Welcome to ${brand.appName}`,
  },
  ambientAurora,
  sparkles,
  h('div', { class: 'hero-banner-container' }, textCol, visualCol));
}
