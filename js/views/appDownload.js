import { getActiveConfig } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { AppDownload } from '../components/AppDownload.js';

export default function renderAppDownload({ section = 'student', standalone = true } = {}) {
  const cfg = getActiveConfig();
  const audienceCfg = section === 'educator'
    ? (cfg.appDownload?.educator || cfg.appDownload?.student || {})
    : (cfg.appDownload?.student || {});

  const fallbackVideoUrl = section === 'educator'
    ? (cfg.videos?.educatorApp || cfg.videos?.educatorLogin || '')
    : (cfg.videos?.studentApp || cfg.videos?.studentLogin || '');

  const content = AppDownload(audienceCfg, {
    section,
    fallbackVideoUrl,
    headingTag: standalone ? 'h1' : 'h2',
    headingId: standalone ? null : 'app-download-heading',
  });

  return h(standalone ? 'div' : 'section', {
    class: `app-download-view ${standalone ? '' : 'stream-section'}`.trim(),
    id: standalone ? null : 'download-app',
    'aria-labelledby': standalone ? null : 'app-download-heading',
  },
  h('div', { class: 'app-download-card' }, content));
}
