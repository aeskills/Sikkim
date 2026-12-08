/**
 * Lightweight Antigravity Zero-G ambient field:
 * - Subtle rising luminous dust motes & faint orbital rings in the page background only
 * - Strictly zero banner shaking or pointer-jitter transforms
 * Automatically disabled when `prefers-reduced-motion: reduce` or preset is not active.
 */

import { h } from './dom.js';

const MOTES = [
  { left: '6%',  size: 5, dur: 19, delay: -2,  color: 'cyan' },
  { left: '14%', size: 4, dur: 24, delay: -11, color: 'violet' },
  { left: '22%', size: 6, dur: 21, delay: -6,  color: 'gold' },
  { left: '31%', size: 3, dur: 17, delay: -14, color: 'cyan' },
  { left: '41%', size: 5, dur: 26, delay: -4,  color: 'magenta' },
  { left: '49%', size: 4, dur: 20, delay: -16, color: 'cyan' },
  { left: '58%', size: 6, dur: 23, delay: -8,  color: 'violet' },
  { left: '67%', size: 4, dur: 18, delay: -12, color: 'gold' },
  { left: '75%', size: 5, dur: 25, delay: -5,  color: 'cyan' },
  { left: '84%', size: 4, dur: 22, delay: -15, color: 'magenta' },
  { left: '92%', size: 6, dur: 20, delay: -9,  color: 'violet' },
  { left: '28%', size: 4, dur: 27, delay: -19, color: 'gold' },
  { left: '63%', size: 3, dur: 16, delay: -3,  color: 'cyan' },
  { left: '88%', size: 5, dur: 24, delay: -18, color: 'cyan' },
];

export function initAntigravityField() {
  const preset = document.documentElement.dataset.themePreset;
  const field = document.getElementById('antigravity-field');
  if (!field || !preset || !preset.startsWith('antigravity')) return;

  field.replaceChildren(
    h('div', { class: 'ag-orbit ag-orbit-1' }),
    h('div', { class: 'ag-orbit ag-orbit-2' }),
    ...MOTES.map((m) =>
      h('span', {
        class: `ag-mote ag-mote-${m.color}`,
        style: {
          left: m.left,
          width: `${m.size}px`,
          height: `${m.size}px`,
          animationDuration: `${m.dur}s`,
          animationDelay: `${m.delay}s`,
        },
      })),
  );
}
