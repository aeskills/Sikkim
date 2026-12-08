import { getActiveConfig } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { VideoPlayer } from '../components/VideoPlayer.js';
import { ContentCard } from '../components/ContentCard.js';

export default function renderEducatorCpd({ standalone = true } = {}) {
  const cfg = getActiveConfig();
  const cpdCfg = cfg.educator.cpd;
  const cards = Array.isArray(cfg.portals?.educatorCpd) ? cfg.portals.educatorCpd : [];

  const header = standalone
    ? h('section', { class: 'page-header' },
      cpdCfg.badge ? h('span', { class: 'hero-badge' }, cpdCfg.badge) : null,
      h('h1', { class: 'page-title' }, cpdCfg.title || 'Teacher Training / CPD'),
      cpdCfg.description ? h('p', { class: 'page-lead' }, cpdCfg.description) : null)
    : h('div', { class: 'section-heading-wrap stream-section-heading' },
      cpdCfg.badge ? h('span', { class: 'hero-badge' }, cpdCfg.badge) : null,
      h('h2', { id: 'teacher-cpd-heading', class: 'section-title stream-section-title' }, cpdCfg.title || 'Teacher Training / CPD'),
      !cpdCfg.hideDescInScroller && cpdCfg.description
        ? h('p', { class: 'section-desc stream-section-desc' }, cpdCfg.description)
        : null);

  let cardsBody;
  if (!cards.length) {
    cardsBody = h('div', { class: 'section-card empty-state' },
      icon('presentation', { size: 28 }),
      h('p', null, cpdCfg.emptyMessage || 'Training portals will appear here soon.'));
  } else if (cards.length === 1) {
    cardsBody = ContentCard(cards[0], { section: 'educator', featured: true });
  } else {
    const gridCls = cards.length === 2 ? 'cards-grid-2' : 'cards-grid-3';
    cardsBody = h('div', { class: gridCls },
      ...cards.map((card) => ContentCard(card, { section: 'educator', featured: false })));
  }

  const portalsSection = h('div', { class: 'section-block' },
    standalone && cpdCfg.cardsHeading
      ? h('div', { class: 'section-heading-wrap' },
        h('h2', { id: 'cpd-portals-heading', class: 'section-title' }, cpdCfg.cardsHeading),
        cpdCfg.cardsSub ? h('p', { class: 'section-desc' }, cpdCfg.cardsSub) : null)
      : null,
    cardsBody);

  const showVideo = standalone || Boolean(cfg.videos?.educatorCpd);
  const videoSection = showVideo
    ? h('section', { class: 'section-card', 'aria-labelledby': 'cpd-video-heading' },
      h('div', { class: 'section-heading-wrap' },
        h('h2', { id: 'cpd-video-heading', class: 'section-title' }, cpdCfg.videoHeading || 'Teacher tutorial'),
        cpdCfg.videoSub ? h('p', { class: 'section-desc', style: { marginBottom: 0 } }, cpdCfg.videoSub) : null),
      h('div', { style: { maxWidth: '780px', margin: '0 auto' } },
        VideoPlayer({
          url: cfg.videos?.educatorCpd || '',
          title: cpdCfg.videoTitle || 'Teacher tutorial video',
          framed: true,
          label: cpdCfg.videoLabel || '🎬 Educator Overview',
          badge: cpdCfg.videoBadge || 'Must Watch',
          placeholderText: cpdCfg.videoPlaceholderTitle || 'Tutorial video coming soon',
          placeholderSub: cpdCfg.videoPlaceholderSub || 'An introduction to teaching with Adobe Express will appear here shortly.',
        })))
    : null;

  return h(standalone ? 'div' : 'section', {
    class: `educator-cpd-view ${standalone ? '' : 'stream-section'}`.trim(),
    id: standalone ? null : 'teacher-cpd',
    'aria-labelledby': standalone ? null : 'teacher-cpd-heading',
  }, header, portalsSection, videoSection);
}
