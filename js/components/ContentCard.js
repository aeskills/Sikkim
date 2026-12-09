import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { trackEvent } from '../utils/analytics.js';

/**
 * Portal ContentCard component.
 * Whole card is a single clickable anchor opening in a new tab (rel="noopener noreferrer").
 * Supports both `link` / `href` and `buttonLabel` / `cta` config keys.
 */
export function ContentCard(card = {}, { section = 'student', featured = false } = {}) {
  const title = card.title || 'Untitled Portal';
  const description = card.description || '';
  const href = card.link || card.href || '#';
  const cta = card.buttonLabel || card.cta || 'Open Portal';
  const thumbnail = card.thumbnail || 'assets/shared/placeholder-thumb.svg';
  const thumbnailAlt = card.thumbnailAlt || `${title} preview`;
  const badge = card.badge || '';
  const badgeVariant = card.badgeVariant || 'red';
  const tags = Array.isArray(card.tags) ? card.tags : [];

  const img = h('img', {
    src: thumbnail,
    alt: thumbnailAlt,
    loading: featured ? 'eager' : 'lazy',
    decoding: featured ? 'sync' : 'async',
    width: card.thumbnailWidth || 640,
    height: card.thumbnailHeight || 360,
  });

  img.addEventListener('error', () => {
    img.replaceWith(h('div', { class: 'thumb-fallback', role: 'img', 'aria-label': thumbnailAlt },
      h('span', null, title)));
  }, { once: true });

  const onClick = () => trackEvent('portal_card_click', { section, title });

  if (featured) {
    return h('a', {
      class: 'content-card-featured',
      href,
      target: '_blank',
      rel: 'noopener noreferrer',
      onClick,
    },
    h('div', {
      class: 'featured-thumb',
      style: card.thumbnailAspect ? { aspectRatio: card.thumbnailAspect } : null,
    }, img),
    h('div', { class: 'featured-body' },
      badge ? h('span', { class: 'hero-badge featured-badge' }, badge) : null,
      h('h3', { class: 'featured-title' }, title),
      description ? h('p', { class: 'featured-desc' }, description) : null,
      tags.length
        ? h('div', { class: 'featured-tags' },
          ...tags.map((tag) => h('span', { class: 'featured-tag-chip' }, tag)))
        : null,
      h('div', { class: 'featured-cta' },
        h('span', { class: 'btn btn-primary btn-pill', 'aria-hidden': 'true' }, cta, icon('external', { size: 16 })),
        h('span', { class: 'visually-hidden' }, ` (${cta}, opens in a new tab)`))));
  }

  return h('a', {
    class: 'content-card',
    href,
    target: '_blank',
    rel: 'noopener noreferrer',
    onClick,
  },
  h('div', { class: 'content-card-thumb' },
    img,
    badge ? h('span', { class: `tile-badge tile-badge-${badgeVariant}` }, badge) : null),
  h('div', { class: 'content-card-body' },
    h('h3', { class: 'content-card-title' }, title),
    description ? h('p', { class: 'content-card-desc' }, description) : null,
    tags.length
      ? h('div', { class: 'content-card-tags' },
        ...tags.map((tag) => h('span', { class: 'featured-tag-chip' }, tag)))
      : null,
    h('span', { class: 'btn btn-primary btn-pill content-card-cta', 'aria-hidden': 'true' }, cta, icon('external', { size: 16 })),
    h('span', { class: 'visually-hidden' }, ` (${cta}, opens in a new tab)`)));
}
