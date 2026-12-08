import { getActiveConfig } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { trackEvent } from '../utils/analytics.js';
import { VideoPlayer } from '../components/VideoPlayer.js';

export default function renderEducatorLogin({ standalone = true } = {}) {
  const cfg = getActiveConfig();
  const loginCfg = cfg.educator.login;
  const steps = Array.isArray(cfg.loginSteps?.educator) ? cfg.loginSteps.educator : [];

  const pageHeader = standalone
    ? h('section', { class: 'page-header' },
      loginCfg.badge ? h('span', { class: 'hero-badge' }, loginCfg.badge) : null,
      h('h1', { class: 'page-title' }, loginCfg.title || 'Teacher Login'),
      loginCfg.description ? h('p', { class: 'page-lead' }, loginCfg.description) : null)
    : null;

  const sectionHeading = !standalone
    ? h('div', { class: 'section-heading-wrap why-login-heading' },
      loginCfg.badge ? h('span', { class: 'hero-badge' }, loginCfg.badge) : null,
      h('h2', { id: 'educator-login-heading', class: 'section-title why-login-title' }, loginCfg.title || 'Teacher Login'))
    : null;

  const videoShowcase = h('section', {
    class: 'why-login-section',
    'aria-labelledby': standalone ? 'educator-video-heading' : 'educator-login-heading',
  },
  sectionHeading,
  h('div', { class: 'why-login-card' },
    h('div', { class: 'why-login-video-wrap' },
      VideoPlayer({
        url: cfg.videos?.educatorLogin || '',
        title: loginCfg.videoTitle || 'Teacher sign-up tutorial',
        poster: cfg.videos?.educatorLoginPoster || '',
        showPosterWhenEmpty: true,
        framed: false,
        placeholderText: loginCfg.videoPlaceholderTitle || 'Tutorial video coming soon',
        placeholderSub: loginCfg.videoPlaceholderSub || 'The teacher sign-in guide will appear here shortly.',
      })),
    h('div', { class: 'why-login-copy' },
      h(standalone ? 'h2' : 'h3', { id: 'educator-video-heading', class: 'why-login-lead' }, loginCfg.videoLead),
      h('p', { class: 'why-login-body' }, loginCfg.videoBody),
      cfg.brand.adobeExpressUrl && loginCfg.showCta !== false
        ? h('div', { class: 'why-login-actions' },
          h('a', {
            href: cfg.brand.adobeExpressUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            class: 'btn btn-primary btn-pill',
            onClick: () => trackEvent('adobe_login_click', { location: 'educator_login', section: 'educator' }),
          }, loginCfg.ctaLabel || 'Go to Adobe Express Login', icon('external', { size: 16 })))
        : null,
      loginCfg.helpNote ? h('p', { class: 'teacher-login-help' }, loginCfg.helpNote) : null)));

  const showSteps = steps.length > 0 && (standalone || !loginCfg.hideStepsInScroller);
  const stepsSection = showSteps
    ? h('section', { class: 'section-card', 'aria-labelledby': 'educator-steps-heading' },
      h('div', { class: 'section-heading-wrap', style: { marginBottom: '1rem' } },
        h('h2', { id: 'educator-steps-heading', class: 'section-title' }, loginCfg.stepsHeading || 'Steps to log in'),
        loginCfg.stepsSub ? h('p', { class: 'section-desc', style: { marginBottom: 0 } }, loginCfg.stepsSub) : null),
      h('ol', { class: 'steps-list' },
        ...steps.map((st, idx) =>
          h('li', { class: 'step-item' },
            h('span', { class: 'step-num', 'aria-hidden': 'true' }, String(idx + 1)),
            h('div', null,
              h('strong', null, st.title),
              h('p', null, st.text))))))
    : null;

  return h(standalone ? 'div' : 'section', {
    class: `educator-login-view ${standalone ? '' : 'stream-section'}`.trim(),
    id: standalone ? null : 'educator-login',
  }, pageHeader, videoShowcase, stepsSection);
}
