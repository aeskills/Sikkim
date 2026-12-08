import { getActiveConfig } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { ContentCard } from '../components/ContentCard.js';
import { ActivityStudio } from '../components/ActivityStudio.js';

export default function renderStudentActivities({ standalone = true } = {}) {
  const cfg = getActiveConfig();
  const studioCfg = cfg.student?.activityStudio;

  // Interactive 3-activity certificate studio + AIM capsule (when enabled for tenant)
  if (studioCfg?.enabled) {
    return h(standalone ? 'div' : 'section', {
      class: `student-activities-view has-studio ${standalone ? '' : 'stream-section'}`.trim(),
      id: standalone ? null : 'student-activities',
      'aria-labelledby': 'student-activities-heading',
    }, ActivityStudio(studioCfg, { standalone }));
  }

  const actCfg = cfg.student.activities;
  const cards = Array.isArray(cfg.portals?.studentActivities) ? cfg.portals.studentActivities : [];

  const header = standalone
    ? h('section', { class: 'page-header' },
      actCfg.badge ? h('span', { class: 'hero-badge' }, actCfg.badge) : null,
      h('h1', { class: 'page-title' }, actCfg.title || 'Student Activities'),
      actCfg.description ? h('p', { class: 'page-lead' }, actCfg.description) : null)
    : h('div', { class: 'section-heading-wrap stream-section-heading' },
      actCfg.badge ? h('span', { class: 'hero-badge' }, actCfg.badge) : null,
      h('h2', { id: 'student-activities-heading', class: 'section-title stream-section-title' }, actCfg.title || 'Student Activities'),
      actCfg.description ? h('p', { class: 'section-desc stream-section-desc' }, actCfg.description) : null);

  let body;
  if (!cards.length) {
    body = h('div', { class: 'section-card empty-state' },
      icon('sparkles', { size: 28 }),
      h('p', null, actCfg.emptyMessage || 'Activities coming soon.'));
  } else if (cards.length === 1) {
    body = h('div', { class: 'section-block' },
      ContentCard(cards[0], { section: 'student', featured: true }));
  } else {
    const gridCls = cards.length === 2 ? 'cards-grid-2' : 'cards-grid-3';
    body = h('div', { class: `section-block ${gridCls}` },
      ...cards.map((card) => ContentCard(card, { section: 'student', featured: false })));
  }

  return h(standalone ? 'div' : 'section', {
    class: `student-activities-view ${standalone ? '' : 'stream-section'}`.trim(),
    id: standalone ? null : 'student-activities',
    'aria-labelledby': standalone ? null : 'student-activities-heading',
  }, header, body);
}
