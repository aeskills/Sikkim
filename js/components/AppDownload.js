import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { trackEvent } from '../utils/analytics.js';
import { openModal } from './Modal.js';
import { openVideoModal } from './VideoPlayer.js';

function storeButton({ prefix, label, url }, variant, iconName, section) {
  const disabled = !url;
  const storeName = variant === 'play' ? 'google_play' : 'app_store';
  return h('a', {
    class: `store-btn store-btn-${variant}`,
    href: disabled ? null : url,
    target: disabled ? null : '_blank',
    rel: disabled ? null : 'noopener noreferrer',
    'aria-disabled': disabled ? 'true' : null,
    'aria-label': `${prefix} ${label}${disabled ? ' (link coming soon)' : ' (opens in a new tab)'}`,
    onClick: disabled ? null : () => trackEvent('app_download_click', { store: storeName, section, location: 'section_button' }),
  },
  icon(iconName, { size: 26, cls: 'store-btn-icon' }),
  h('span', { class: 'store-btn-text', 'aria-hidden': 'true' },
    h('small', null, prefix),
    h('strong', null, label)));
}

function crispWhenUpscaled(img) {
  const check = () => {
    if (img.naturalWidth && img.clientWidth > img.naturalWidth) img.classList.add('is-upscaled');
  };
  if (img.complete) requestAnimationFrame(check);
  else img.addEventListener('load', check, { once: true });
}

function qrImage(qr, cls = '') {
  if (!qr?.src) {
    return h('div', { class: 'qr-missing', role: 'img', 'aria-label': `${qr?.label || 'QR code'} (coming soon)` },
      icon('qr', { size: 40 }),
      h('span', null, 'QR coming soon'));
  }

  const img = h('img', {
    src: qr.src,
    alt: qr.alt || qr.label || 'QR code',
    class: cls,
    width: 240,
    height: 240,
    decoding: 'async',
    loading: 'eager',
  });
  img.addEventListener('error', () => {
    img.replaceWith(h('div', { class: 'qr-missing', role: 'img', 'aria-label': `${qr.label} (image coming soon)` },
      icon('qr', { size: 40 }),
      h('span', null, 'QR coming soon')));
  }, { once: true });
  crispWhenUpscaled(img);
  return img;
}

function openQrModal(qr, storeUrl, storeLabel, storeKey, section) {
  const storeName = storeKey === 'android' ? 'google_play' : 'app_store';
  trackEvent('qr_enlarge', { store: storeName, section });
  const img = qrImage(qr, 'qr-large-img');
  if (img.tagName === 'IMG') img.loading = 'eager';

  openModal({
    title: qr.label,
    badge: '📲 Scan to download',
    size: 'sm',
    className: 'modal-qr',
    content: h('div', { class: 'qr-large' },
      h('div', { class: 'qr-large-frame' }, img),
      h('p', { class: 'qr-large-caption' }, 'Open your phone camera and point it at the code.'),
      storeUrl
        ? h('a', {
          class: 'btn btn-secondary btn-pill btn-block',
          href: storeUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          onClick: () => trackEvent('app_download_click', { store: storeName, section, location: 'qr_modal' }),
        }, `Or open ${storeLabel}`, icon('external', { size: 16 }))
        : null),
  });
}

/**
 * One shared AppDownload component used by both Student and Educator app views.
 * All copy, store URLs, QR images and tutorial video come from tenant config.
 */
export function AppDownload(cfg, { section = 'student', fallbackVideoUrl = '', headingTag = 'h1', headingId = null } = {}) {
  const playStore = {
    prefix: cfg.playStorePrefix || 'Get it on',
    label: cfg.playStoreLabel || 'Google Play',
    url: cfg.playStoreUrl || '',
  };
  const appStore = {
    prefix: cfg.appStorePrefix || 'Download on the',
    label: cfg.appStoreLabel || 'App Store',
    url: cfg.appStoreUrl || '',
  };

  const qrAndroid = typeof cfg.qrAndroid === 'string'
    ? { label: 'Android QR', src: cfg.qrAndroid, alt: 'Android app QR code' }
    : (cfg.qrAndroid || { label: 'Android QR', src: '', alt: 'Android app QR code' });

  const qrIos = typeof cfg.qrIos === 'string'
    ? { label: 'iOS QR', src: cfg.qrIos, alt: 'iOS app QR code' }
    : (cfg.qrIos || { label: 'iOS QR', src: '', alt: 'iOS app QR code' });

  const helpVideoUrl = cfg.loginHelpVideo || fallbackVideoUrl || '';

  const qrTile = (qr, storeUrl, storeLabel, storeKey) => {
    const tile = h('button', {
      type: 'button',
      class: 'qr-tile',
      'aria-label': `${qr.label}: enlarge`,
    },
    h('span', { class: 'qr-img-wrap' }, qrImage(qr)),
    h('span', { class: 'qr-label' }, icon(storeKey === 'android' ? 'google-play' : 'apple', { size: 16 }), qr.label),
    h('span', { class: 'qr-zoom', 'aria-hidden': 'true' }, icon('zoom-in', { size: 16 })));

    tile.addEventListener('click', () => openQrModal(qr, storeUrl, storeLabel, storeKey, section));
    return tile;
  };

  const helpCard = cfg.loginHelpText || cfg.loginHelpButton
    ? h('div', { class: 'help-card' },
      h('span', { class: 'help-card-icon', 'aria-hidden': 'true' }, icon('video', { size: 20 })),
      h('div', { class: 'help-card-text' },
        h('h2', { class: 'help-card-title' }, cfg.loginHelpTitle || 'Need login help?'),
        cfg.loginHelpText ? h('p', null, cfg.loginHelpText) : null),
      h('button', {
        type: 'button',
        class: 'btn btn-secondary btn-pill',
        onClick: () => openVideoModal({
          url: helpVideoUrl,
          title: cfg.loginHelpModalTitle || 'Login tutorial',
          modalTitle: cfg.loginHelpModalTitle || 'Login tutorial',
        }),
      }, icon('play', { size: 14 }), cfg.loginHelpButton || 'Watch Login Tutorial Video'))
    : null;

  return h('div', { class: 'app-download' },
    h('div', { class: 'app-download-main' },
      cfg.badge ? h('span', { class: 'hero-badge' }, '✨ ', cfg.badge) : null,
      h(headingTag, { id: headingId, class: 'page-title app-download-title' }, cfg.heading || 'Download the App'),
      cfg.paragraph ? h('p', { class: 'page-lead app-download-lead' }, cfg.paragraph) : null,
      h('div', { class: 'store-buttons' },
        storeButton(playStore, 'play', 'google-play', section),
        storeButton(appStore, 'apple', 'apple', section)),
      helpCard),
    h('aside', { class: 'panel qr-card', 'aria-labelledby': 'qr-card-title' },
      h('h2', { id: 'qr-card-title', class: 'qr-card-title' },
        icon('qr', { size: 22 }),
        cfg.qrTitle || 'Scan to Download App'),
      cfg.qrText ? h('p', { class: 'qr-card-text' }, cfg.qrText) : null,
      h('div', { class: 'qr-grid' },
        qrTile(qrAndroid, playStore.url, playStore.label, 'android'),
        qrTile(qrIos, appStore.url, appStore.label, 'ios')),
      cfg.qrHint ? h('p', { class: 'qr-hint' }, icon('zoom-in', { size: 14 }), cfg.qrHint) : null));
}
