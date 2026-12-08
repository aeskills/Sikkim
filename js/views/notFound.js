import { getActiveConfig, getFirstEnabledRoute } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

export default function renderNotFound() {
  const cfg = getActiveConfig();
  const nf = cfg.notFound || {};
  const homeRoute = getFirstEnabledRoute(cfg);

  return h('div', { class: 'not-found-view' },
    h('span', { class: 'not-found-emoji', 'aria-hidden': 'true' }, nf.emoji || '🧭'),
    h('h1', { class: 'not-found-title' }, nf.title || 'Page not found'),
    h('p', { class: 'not-found-desc' }, nf.text || "We couldn't find that page."),
    h('a', {
      class: 'btn btn-primary btn-pill btn-lg',
      href: `#${homeRoute}`,
    }, icon('home', { size: 18 }), nf.button || 'Go home'));
}
