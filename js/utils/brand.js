import { getActiveConfig } from '../config-loader.js';
import { h } from './dom.js';

/**
 * Split text on " X " and highlight the X in the tenant's primary brand colour.
 */
export function withX(text) {
  return String(text || '')
    .split(/(\sX\s)/)
    .flatMap((part) => (part === ' X ' ? [' ', h('span', { class: 'brand-x' }, 'X'), ' '] : part ? [part] : []));
}

/**
 * Brand name split into two spans when " for " is present so it wraps cleanly
 * on small screens without ellipsis or overflow.
 */
export function brandName(name) {
  const str = String(name || '');
  const idx = str.search(/\sfor\s/i);
  const line1 = idx > -1 ? str.slice(0, idx) : str;
  const line2 = idx > -1 ? str.slice(idx + 1) : '';
  return h('span', { class: 'brand-name' },
    h('span', { class: 'brand-line1' }, ...withX(line1)),
    line2 ? ' ' : null,
    line2 ? h('span', { class: 'brand-line2' }, ...withX(line2)) : null,
  );
}

/** Derive 2-letter fallback monogram from brand name. */
function initials(name) {
  const words = String(name || 'AE').replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || 'AE').slice(0, 2).toUpperCase();
}

/** Logo slot driven by tenant brand.logo, with clean monogram fallback if missing. */
export function logo(cls = 'brand-logo', size = 36) {
  const { brand } = getActiveConfig();
  const wrap = h('span', { class: cls });
  if (!brand.logo) {
    wrap.classList.add('is-fallback');
    wrap.append(h('span', { 'aria-hidden': 'true' }, initials(brand.shortName || brand.appName)));
    return wrap;
  }

  const img = h('img', {
    src: brand.logo,
    alt: brand.logoLabel || `${brand.appName} logo`,
    width: size,
    height: size,
    decoding: 'async',
  });
  wrap.append(img);
  img.addEventListener('error', () => {
    wrap.classList.add('is-fallback');
    img.remove();
    wrap.append(h('span', { 'aria-hidden': 'true' }, initials(brand.shortName || brand.appName)));
  }, { once: true });
  return wrap;
}
