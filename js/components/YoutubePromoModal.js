/**
 * ============================================================================
 *  YouTube Channel Arrival Spotlight Modal (Config-Driven)
 * ============================================================================
 *  Shown on first arrival AND every page reload when `youtubePromo.enabled`
 *  and `youtubePromo.showArrivalModal` are true in the active tenant config.
 *  Emits `portal:yt-promo-closed` on dismiss so the navbar tooltip appears
 *  for the configured duration (4 seconds by default).
 * ============================================================================
 */

import { getActiveConfig } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { trackEvent } from '../utils/analytics.js';
import { lockScroll, unlockScroll, pushLayer, popLayer, trapTab, isTopLayer } from './Modal.js';

let shownThisLoad = false;

function buildSubscribeUrl(base) {
  const url = String(base || '').trim();
  if (!url) return '';
  return url.includes('?') ? `${url}&sub_confirmation=1` : `${url}?sub_confirmation=1`;
}

export function showYoutubeArrivalPromo() {
  const cfg = getActiveConfig();
  const yt = cfg.youtubePromo;
  if (!yt?.enabled || !yt.channelUrl) return;

  // If arrival modal is turned off, immediately notify navbar so the 4s tooltip can still show
  if (yt.showArrivalModal === false) {
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('portal:yt-promo-closed', { detail: { subscribed: false } }));
    }, yt.delayMs ?? 450);
    return;
  }

  if (shownThisLoad) return;
  shownThisLoad = true;

  const delayMs = yt.delayMs ?? 450;

  setTimeout(() => {
    const previouslyFocused = document.activeElement;

    const closeBtn = h('button', {
      type: 'button',
      class: 'yt-promo-close',
      'aria-label': 'Close channel spotlight',
    }, '×');

    const subscribeLink = h('a', {
      class: 'yt-promo-sub-btn',
      href: buildSubscribeUrl(yt.channelUrl),
      target: '_blank',
      rel: 'noopener noreferrer',
    },
    h('span', { class: 'yt-promo-btn-play', 'aria-hidden': 'true' }, icon('play', { size: 13 })),
    h('span', null, yt.subscribeLabel || 'Subscribe on YouTube'),
    icon('external', { size: 15 }));

    const skipBtn = h('button', {
      type: 'button',
      class: 'yt-promo-skip-btn',
    }, yt.skipLabel || 'Continue to Portal →');

    const chips = Array.isArray(yt.chips) && yt.chips.length
      ? h('div', { class: 'yt-promo-chips' },
        ...yt.chips.map((c) => h('span', { class: 'yt-promo-chip' }, c)))
      : null;

    const card = h('div', {
      class: 'yt-promo-card',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'yt-promo-heading',
      tabindex: '-1',
    },
    h('div', { class: 'yt-promo-hero' },
      closeBtn,
      h('span', { class: 'yt-promo-pill' },
        h('span', { class: 'yt-promo-live-dot', 'aria-hidden': 'true' }),
        yt.pillLabel || 'YOUTUBE CHANNEL'),
      h('div', { class: 'yt-promo-brand-row' },
        h('div', { class: 'yt-promo-logo-badge', 'aria-hidden': 'true' }, icon('play', { size: 26 })),
        h('div', { class: 'yt-promo-brand-text' },
          h('strong', { class: 'yt-promo-channel-name' }, yt.channelName || 'Create Joy Happiness'),
          h('span', { class: 'yt-promo-handle' }, yt.channelHandle || '@createjoyhappiness')))),
    h('div', { class: 'yt-promo-body' },
      h('h2', { id: 'yt-promo-heading', class: 'yt-promo-title' },
        yt.heading || 'Explore Adobe Express Independently!'),
      h('p', { class: 'yt-promo-desc' },
        yt.description || 'Subscribe to our YouTube channel for Adobe Express tutorials, AI design tips, and live learning sessions for students & teachers.'),
      chips,
      h('div', { class: 'yt-promo-actions' }, subscribeLink, skipBtn)));

    const overlay = h('div', { class: 'yt-promo-overlay' }, card);

    let closed = false;
    function closePromo(subscribed = false) {
      if (closed) return;
      closed = true;
      overlay.classList.remove('is-open');
      document.removeEventListener('keydown', onKeyDown);
      popLayer(overlay);
      unlockScroll();
      setTimeout(() => overlay.remove(), 240);
      if (previouslyFocused && previouslyFocused.isConnected && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus({ preventScroll: true });
      }
      window.dispatchEvent(new CustomEvent('portal:yt-promo-closed', { detail: { subscribed } }));
    }

    function onKeyDown(e) {
      if (!isTopLayer(overlay)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closePromo(false);
        return;
      }
      trapTab(e, card);
    }

    closeBtn.addEventListener('click', () => closePromo(false));
    skipBtn.addEventListener('click', () => closePromo(false));
    subscribeLink.addEventListener('click', () => {
      trackEvent('youtube_subscribe_click', { location: 'arrival_modal' });
      setTimeout(() => closePromo(true), 180);
    });
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closePromo(false);
    });
    document.addEventListener('keydown', onKeyDown);

    const host = document.getElementById('overlay-root') || document.body;
    host.append(overlay);
    lockScroll();
    pushLayer(overlay);

    requestAnimationFrame(() => {
      overlay.classList.add('is-open');
      card.focus({ preventScroll: true });
    });
  }, delayMs);
}
