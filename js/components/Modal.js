import { h, prefersReducedMotion } from '../utils/dom.js';
import { t } from '../config-loader.js';

/**
 * Accessible modal dialog: dim blurred backdrop, scale-up/scale-down animation,
 * close on × / Esc / backdrop click, Tab focus trap, body scroll lock with
 * scrollbar compensation, inert background shell, and focus restoration.
 */

const FOCUSABLE = [
  'a[href]', 'area[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])', 'textarea:not([disabled])', 'iframe', 'video[controls]',
  '[tabindex]:not([tabindex="-1"])', '[contenteditable="true"]',
].join(',');

let scrollLocks = 0;
const layers = [];
const openModals = new Set();
let seq = 0;

export function lockScroll() {
  if (scrollLocks++ === 0) {
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--scrollbar-comp', `${Math.max(0, sbw)}px`);
    document.documentElement.classList.add('is-scroll-locked');
  }
}

export function unlockScroll() {
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) document.documentElement.classList.remove('is-scroll-locked');
}

export function getFocusable(root) {
  return [...root.querySelectorAll(FOCUSABLE)].filter(
    (el) => !el.closest('[inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden',
  );
}

/** Trap Tab / Shift+Tab inside `root`. */
export function trapTab(event, root) {
  if (event.key !== 'Tab') return;
  const items = getFocusable(root);
  if (!items.length) {
    event.preventDefault();
    root.focus();
    return;
  }
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || active === root || !root.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !root.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}

function syncInert() {
  const shell = document.getElementById('app-shell');
  if (shell) shell.inert = layers.length > 0;
  layers.forEach((layer, i) => {
    layer.inert = i !== layers.length - 1;
  });
}

export function pushLayer(el) {
  layers.push(el);
  syncInert();
}

export function popLayer(el) {
  const i = layers.indexOf(el);
  if (i > -1) layers.splice(i, 1);
  syncInert();
}

export const isTopLayer = (el) => layers[layers.length - 1] === el;

/**
 * Open a modal.
 * @param {object} o
 * @param {string} [o.title]
 * @param {string} [o.badge]
 * @param {Node|Function} o.content
 * @param {'sm'|'md'|'lg'} [o.size]
 * @param {string} [o.className]
 * @param {Element|string} [o.initialFocus]
 * @param {Function} [o.onClose]
 * @param {string} [o.ariaLabel]
 */
export function openModal({ title, badge, content, size = 'md', className = '', initialFocus, onClose, ariaLabel } = {}) {
  const previouslyFocused = document.activeElement;
  const id = `modal-${++seq}`;
  const titleId = `${id}-title`;

  const closeBtn = h('button', {
    type: 'button',
    class: 'modal-close-btn',
    'aria-label': t('action.close', 'Close'),
  }, h('span', { 'aria-hidden': 'true' }, '×'));

  const header = title
    ? h('div', { class: 'modal-header' },
      badge ? h('span', { class: 'modal-badge' }, badge) : null,
      h('h2', { id: titleId, class: 'modal-title' }, title))
    : null;

  const body = h('div', { class: 'modal-body' });
  const dialog = h('div', {
    class: `modal-content modal-${size} ${className}`.trim(),
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': title ? titleId : null,
    'aria-label': title ? null : (ariaLabel || 'Dialog'),
    tabindex: '-1',
  }, closeBtn, header, body);

  const overlay = h('div', { class: 'modal-overlay' }, dialog);

  let closed = false;
  const api = { close, dialog, body, overlay };
  const node = typeof content === 'function' ? content(api) : content;
  if (node) body.append(node);

  document.getElementById('overlay-root').append(overlay);
  lockScroll();
  pushLayer(overlay);
  openModals.add(api);

  // Click/tap anywhere outside dialog box dismisses modal
  let downInsideDialog = false;
  overlay.addEventListener('pointerdown', (e) => {
    downInsideDialog = dialog.contains(e.target);
  });
  overlay.addEventListener('click', (e) => {
    if (!downInsideDialog && !dialog.contains(e.target)) close('backdrop');
    downInsideDialog = false;
  });
  closeBtn.addEventListener('click', () => close('button'));

  function onKeydown(e) {
    if (!isTopLayer(overlay)) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close('escape');
      return;
    }
    trapTab(e, dialog);
  }
  document.addEventListener('keydown', onKeydown);

  requestAnimationFrame(() => {
    const target = typeof initialFocus === 'string' ? dialog.querySelector(initialFocus) : initialFocus;
    (target || dialog).focus({ preventScroll: true });
  });

  function close(reason) {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKeydown);
    openModals.delete(api);
    popLayer(overlay);
    unlockScroll();

    const remove = () => overlay.remove();
    if (prefersReducedMotion()) {
      remove();
    } else {
      overlay.classList.add('is-closing');
      overlay.addEventListener('animationend', (e) => { if (e.target === overlay) remove(); });
      setTimeout(remove, 270);
    }

    if (previouslyFocused && previouslyFocused.isConnected && typeof previouslyFocused.focus === 'function') {
      previouslyFocused.focus({ preventScroll: true });
    }
    onClose?.(reason);
  }

  return api;
}

export function closeAllModals() {
  [...openModals].forEach((m) => m.close('route'));
}
