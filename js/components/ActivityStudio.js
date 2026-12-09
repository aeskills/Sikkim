import { getActiveConfig } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { copyText } from '../utils/clipboard.js';
import { trackEvent } from '../utils/analytics.js';
import { withX } from '../utils/brand.js';
import { openModal } from './Modal.js';
import { openVideoModal, VideoPlayer } from './VideoPlayer.js';
import { toast } from './Toast.js';
import { submitActivityResponse, markCertificateDownloaded } from '../services/activityResponseService.js';

const LEGACY_STORAGE_KEY = 'portal_activity_studio_v1';

const DEFAULT_ADOBE_PREFIXES = [
  'https://express.adobe.com/',
  'https://new.express.adobe.com/',
  'https://go.adobe.com/',
];

function isValidAdobeExpressLink(value, prefixes = DEFAULT_ADOBE_PREFIXES) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;

  const list = Array.isArray(prefixes) && prefixes.length ? prefixes : DEFAULT_ADOBE_PREFIXES;
  const lower = trimmed.toLowerCase();
  const matchesPrefix = list.some((p) => lower.startsWith(String(p || '').trim().toLowerCase()));
  if (!matchesPrefix) return false;

  // Require an actual project/share path after the domain (not just the bare homepage)
  const cleanPath = (parsed.pathname || '').replace(/\/+$/, '');
  return cleanPath.length > 0;
}

function openImageLightbox(src, title, caption) {
  openModal({
    title: title || 'Demo Creation',
    badge: '✨ Demo preview',
    size: 'lg',
    className: 'modal-demo-lightbox',
    content: h('div', { class: 'demo-lightbox-body' },
      h('div', { class: 'demo-lightbox-frame' },
        h('img', { src, alt: title || 'Demo creation preview', class: 'demo-lightbox-img' })),
      caption ? h('p', { class: 'demo-lightbox-caption' }, caption) : null),
  });
}

function downloadCertificatePng({ name, school, classText, issuedDate, certId, studioCfg, brandName }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1130;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Soft parchment/aurora background
  const bg = ctx.createLinearGradient(0, 0, 1600, 1130);
  bg.addColorStop(0, '#fffaf5');
  bg.addColorStop(0.5, '#fcf8ff');
  bg.addColorStop(1, '#f0f9ff');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1600, 1130);

  // Outer gradient border
  const borderGrad = ctx.createLinearGradient(0, 0, 1600, 1130);
  borderGrad.addColorStop(0, '#eb1000');
  borderGrad.addColorStop(0.5, '#d91670');
  borderGrad.addColorStop(1, '#7c3aed');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 18;
  ctx.strokeRect(36, 36, 1528, 1058);

  // Inner white sheet + dashed accent border
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(68, 68, 1464, 994);
  ctx.strokeStyle = 'rgba(124, 58, 237, 0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(86, 86, 1428, 958);
  ctx.setLineDash([]);

  // Top gradient ribbon
  ctx.fillStyle = borderGrad;
  ctx.fillRect(86, 86, 1428, 14);

  // Brand header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 32px "Space Grotesk", "Inter", sans-serif';
  ctx.fillText(brandName || 'Sikkim X Adobe Express for Education', 800, 195);

  // Kicker pill
  ctx.fillStyle = '#7c3aed';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(studioCfg.certificateKicker || 'DCAIS CERTIFICATE OF COMPLETION', 800, 255);

  // Divider accent
  ctx.fillStyle = borderGrad;
  ctx.fillRect(650, 282, 300, 5);

  // Presented to
  ctx.fillStyle = '#64748b';
  ctx.font = '500 26px "Inter", sans-serif';
  ctx.fillText('This certificate is proudly presented to', 800, 365);

  // Student Name
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 72px "Space Grotesk", "Inter", sans-serif';
  ctx.fillText(name, 800, 468, 1300);

  // School & Grade
  ctx.fillStyle = '#4f46e5';
  ctx.font = '700 30px "Plus Jakarta Sans", "Inter", sans-serif';
  ctx.fillText([school, classText].filter(Boolean).join('  •  '), 800, 535, 1300);

  // Summary wrapped nicely
  ctx.fillStyle = '#334155';
  ctx.font = '500 25px "Inter", sans-serif';
  const summary = studioCfg.certificateSummary
    || 'For successfully completing all three Sikkim X Adobe Express for Education creative activities.';
  const words = summary.split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > 1100) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  lines.slice(0, 4).forEach((ln, idx) => {
    ctx.fillText(ln, 800, 625 + idx * 40);
  });

  // 3 Completed Activities badges
  const badges = ['✓ Make a Comic Strip', '✓ Generate an Image of Sikkim', '✓ Animate a Character'];
  const badgeY = 815;
  ctx.font = '700 20px "Inter", sans-serif';
  const positions = [395, 800, 1205];
  badges.forEach((label, idx) => {
    const cx = positions[idx];
    const w = 360;
    const x = cx - w / 2;
    ctx.fillStyle = '#f5f3ff';
    ctx.strokeStyle = 'rgba(124, 58, 237, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, badgeY - 28, w, 52, 26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4f46e5';
    ctx.fillText(label, cx, badgeY + 5);
  });

  // Footer divider + metadata
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 915);
  ctx.lineTo(1450, 915);
  ctx.stroke();

  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'left';
  ctx.fillText(`Issued: ${issuedDate}`, 160, 968);
  ctx.textAlign = 'center';
  ctx.fillText(studioCfg.certificateTitle || 'DCAIS Certificate', 800, 968);
  ctx.textAlign = 'right';
  ctx.fillText(`ID: ${certId}`, 1440, 968);

  const safeSlug = name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'Student';
  const a = document.createElement('a');
  a.download = `Sikkim-DCAIS-Certificate-${safeSlug}.png`;
  a.href = canvas.toDataURL('image/png');
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

function openCertificatePreview({
  submissionId,
  name,
  school,
  grade,
  section,
  link1,
  studioCfg,
  brandName,
}) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const classText = [grade, section ? `Section ${section}` : ''].filter(Boolean).join(' • ');
  const certId = submissionId || `SKM-DCAIS-${String(Date.now()).slice(-6)}`;
  let downloadRecorded = false;

  const recordDownload = (downloadType) => {
    if (downloadRecorded) return;
    downloadRecorded = true;
    markCertificateDownloaded({
      submissionId: certId,
      name,
      school,
      link1,
      downloadType,
    }).catch(() => {});
  };

  openModal({
    title: 'DCAIS Certificate Ready',
    badge: '🏆 Congratulations!',
    size: 'lg',
    className: 'modal-certificate',
    content: (modalApi) => h('div', { class: 'cert-preview-wrap' },
      h('div', { class: 'cert-sheet' },
        h('div', { class: 'cert-sheet-border' },
          h('p', { class: 'cert-sheet-brand' }, ...withX(brandName)),
          h('span', { class: 'cert-sheet-kicker' }, studioCfg.certificateKicker || 'DCAIS CERTIFICATE OF COMPLETION'),
          h('p', { class: 'cert-sheet-present' }, 'This certificate is proudly presented to'),
          h('h3', { class: 'cert-sheet-name' }, name),
          h('p', { class: 'cert-sheet-school' }, [school, classText].filter(Boolean).join(' — ')),
          h('p', { class: 'cert-sheet-body' },
            studioCfg.certificateSummary
            || 'For successfully completing all three creative activities on Adobe Express for Education.'),
          h('div', { class: 'cert-sheet-badges' },
            h('span', { class: 'cert-done-chip' }, '✓ Make a Comic Strip'),
            h('span', { class: 'cert-done-chip' }, '✓ Generate an Image of Sikkim'),
            h('span', { class: 'cert-done-chip' }, '✓ Animate a Character')),
          h('div', { class: 'cert-sheet-footer' },
            h('span', null, `Issued: ${today}`),
            h('span', null, studioCfg.certificateTitle || studioCfg.titleAccent || 'DCAIS Certificate'),
            h('span', null, `ID: ${certId}`)))),
      h('div', { class: 'cert-preview-actions' },
        h('button', {
          type: 'button',
          class: 'btn btn-pill btn-get-certificate',
          onClick: () => {
            const ok = downloadCertificatePng({
              name,
              school,
              classText,
              issuedDate: today,
              certId,
              studioCfg,
              brandName,
            });
            if (ok) {
              recordDownload('PNG');
              toast('DCAIS Certificate downloaded!', { type: 'success' });
            }
          },
        }, icon('trophy', { size: 16 }), 'Download Certificate (PNG)'),
        h('button', {
          type: 'button',
          class: 'btn btn-secondary btn-pill',
          onClick: () => {
            recordDownload('PDF');
            window.print();
          },
        }, 'Print / Save PDF'),
        h('button', {
          type: 'button',
          class: 'btn btn-ghost btn-pill',
          onClick: () => modalApi.close('done'),
        }, 'Close'))),
  });
}

/**
 * Interactive Student Activities & Certificate Studio:
 * - Centered gradient title + validity date capsule
 * - Student Details form card (Name, School, Grade/Class, Section, consent checkbox)
 * - 3 Activity Cards with skills pills, scrollable copyable Sikkim prompt/story/script ideas,
 *   clickable Demo Creation / 4-Image Collage / Demo Video preview, Adobe Express CTA,
 *   and per-activity link submission bar
 * - Bottom-right "Get Certificate" gradient button inside the final activity card
 * - AIM Portal Capsule directly underneath the Get Certificate button
 */
export function ActivityStudio(studioCfg, { standalone = true } = {}) {
  const cfg = getActiveConfig();
  // Always start completely clean on load / reload so shared devices never retain a previous student's details or links
  try {
    sessionStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {}

  const allowedPrefixes = Array.isArray(studioCfg.allowedLinkPrefixes) && studioCfg.allowedLinkPrefixes.length
    ? studioCfg.allowedLinkPrefixes
    : DEFAULT_ADOBE_PREFIXES;
  const invalidLinkMsg = studioCfg.invalidLinkMessage
    || 'Please paste a valid Adobe Express link starting with https://express.adobe.com/, https://new.express.adobe.com/, or https://go.adobe.com/.';

  const activities = Array.isArray(studioCfg.activities) ? studioCfg.activities : [];

  /* --------------------------------------------------------------------------
   * 1. SECTION HEADER
   * ----------------------------------------------------------------------- */
  const headingTag = standalone ? 'h1' : 'h2';
  const header = h('div', { class: 'cert-studio-header' },
    h(headingTag, { id: 'student-activities-heading', class: 'cert-studio-title' },
      studioCfg.titlePrefix || 'Earn Your ',
      h('span', { class: 'cert-title-accent' }, studioCfg.titleAccent || 'Creativity Certificate')),
    studioCfg.subtitle ? h('p', { class: 'cert-studio-sub' }, studioCfg.subtitle) : null,
    studioCfg.validityLabel
      ? h('div', { class: 'cert-validity-pill' },
        h('span', { class: 'cert-validity-dot', 'aria-hidden': 'true' }),
        icon('calendar', { size: 14 }),
        h('span', null, studioCfg.validityLabel))
      : null);

  /* --------------------------------------------------------------------------
   * 2. STUDENT DETAILS CARD (fresh & empty on every load/reload)
   * ----------------------------------------------------------------------- */
  const nameInput = h('input', {
    id: 'studio-student-name',
    type: 'text',
    class: 'studio-input has-leading-icon',
    placeholder: studioCfg.studentDetails?.namePlaceholder || 'Enter your full name (for certificate)',
    value: '',
    autocomplete: 'off',
    required: true,
  });

  const schoolInput = h('input', {
    id: 'studio-student-school',
    type: 'text',
    class: 'studio-input has-leading-icon',
    placeholder: studioCfg.studentDetails?.schoolPlaceholder || 'e.g. Tashi Namgyal Academy, Gangtok',
    value: '',
    autocomplete: 'off',
    required: true,
  });

  const gradeOptions = studioCfg.studentDetails?.grades || [
    'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7',
    'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12',
  ];
  const gradeSelect = h('select', {
    id: 'studio-student-grade',
    class: 'studio-select',
    required: true,
  },
  h('option', { value: '' }, studioCfg.studentDetails?.gradePlaceholder || 'Select Grade / Class...'),
  ...gradeOptions.map((g) => h('option', { value: g }, g)));

  const sectionInput = h('input', {
    id: 'studio-student-section',
    type: 'text',
    class: 'studio-input',
    placeholder: studioCfg.studentDetails?.sectionPlaceholder || 'e.g. A, B, C (optional)',
    value: '',
    autocomplete: 'off',
    maxlength: 12,
  });

  const consentCheckbox = h('input', {
    id: 'studio-student-consent',
    type: 'checkbox',
    class: 'studio-checkbox',
  });

  const consentBar = h('label', { class: 'student-consent-bar', for: 'studio-student-consent' },
    consentCheckbox,
    h('span', null,
      studioCfg.studentDetails?.consentText || 'I agree that my name will be used for my completion certificate.',
      ' ',
      h('span', { class: 'req-star' }, '*')));

  nameInput.addEventListener('input', () => nameInput.classList.remove('is-invalid'));
  schoolInput.addEventListener('input', () => schoolInput.classList.remove('is-invalid'));
  gradeSelect.addEventListener('change', () => gradeSelect.classList.remove('is-invalid'));
  consentCheckbox.addEventListener('change', () => consentBar.classList.remove('is-invalid'));

  const detailsCard = h('div', { class: 'student-details-card' },
    h('div', { class: 'student-details-head' },
      h('span', { class: 'student-details-icon', 'aria-hidden': 'true' }, icon('star', { size: 16 })),
      h('div', null,
        h('h3', { class: 'student-details-title' },
          studioCfg.studentDetails?.heading || `${cfg.brand.appName} — Student Details`),
        h('p', { class: 'student-details-sub' },
          studioCfg.studentDetails?.sub
          || 'Enter your details carefully — your name and school will be printed on your completion certificate.'))),
    h('div', { class: 'student-details-grid' },
      h('div', { class: 'studio-field' },
        h('label', { class: 'studio-label', for: 'studio-student-name' },
          'Name of the Student ', h('span', { class: 'req-star' }, '*')),
        h('div', { class: 'studio-input-wrap' },
          icon('user', { size: 16, cls: 'studio-input-icon' }),
          nameInput)),
      h('div', { class: 'studio-field' },
        h('label', { class: 'studio-label', for: 'studio-student-school' },
          'Name of the School ', h('span', { class: 'req-star' }, '*')),
        h('div', { class: 'studio-input-wrap' },
          icon('school', { size: 16, cls: 'studio-input-icon' }),
          schoolInput)),
      h('div', { class: 'studio-field' },
        h('label', { class: 'studio-label', for: 'studio-student-grade' },
          'Grade / Class ', h('span', { class: 'req-star' }, '*')),
        h('div', { class: 'studio-select-wrap' },
          gradeSelect,
          icon('chevron-down', { size: 16, cls: 'studio-select-chevron' }))),
      h('div', { class: 'studio-field' },
        h('label', { class: 'studio-label', for: 'studio-student-section' }, 'Section'),
        sectionInput)),
    consentBar);

  /* --------------------------------------------------------------------------
   * 3. ACTIVITY CARDS (1, 2, 3)
   * ----------------------------------------------------------------------- */
  const submitRefs = new Map();
  const certFeedback = h('p', { class: 'cert-claim-feedback', role: 'status', 'aria-live': 'polite', hidden: true });

  function buildDemoMedia(act) {
    const demo = act.demo || {};
    let mediaEl = null;

    if (demo.type === 'collage' && Array.isArray(demo.images) && demo.images.length) {
      mediaEl = h('div', { class: 'demo-collage-grid' },
        ...demo.images.map((item, idx) => h('button', {
          type: 'button',
          class: 'demo-collage-tile',
          'aria-label': `Enlarge ${item.alt || `demo image ${idx + 1}`}`,
          onClick: () => openImageLightbox(item.src, item.alt || act.title, demo.caption),
        },
        h('img', { src: item.src, alt: item.alt || `Demo ${idx + 1}`, loading: 'eager', decoding: 'sync' }),
        h('span', { class: 'demo-tile-zoom', 'aria-hidden': 'true' }, icon('zoom-in', { size: 14 })))));
    } else if (demo.type === 'video') {
      if (demo.videoUrl) {
        mediaEl = VideoPlayer({
          url: demo.videoUrl,
          title: `${act.title} demo video`,
          poster: demo.poster || '',
          framed: false,
        });
      } else {
        mediaEl = h('button', {
          type: 'button',
          class: 'demo-media-btn demo-video-preview-btn',
          'aria-label': `Preview ${act.title} demo video`,
          onClick: () => openImageLightbox(demo.poster, `${act.title} — Demo Preview`, demo.caption),
        },
        h('img', { src: demo.poster, alt: `${act.title} demo preview`, class: 'demo-media-img', loading: 'eager', decoding: 'async' }),
        h('span', { class: 'demo-enlarge-chip' }, icon('zoom-in', { size: 13 }), 'Preview demo'));
      }
    } else if (demo.src) {
      mediaEl = h('button', {
        type: 'button',
        class: 'demo-media-btn',
        'aria-label': `Enlarge ${act.title} demo creation`,
        onClick: () => openImageLightbox(demo.src, `${act.title} — Demo Creation`, demo.caption),
      },
      h('img', { src: demo.src, alt: demo.alt || `${act.title} demo`, class: 'demo-media-img', loading: 'eager', decoding: 'sync' }),
      h('span', { class: 'demo-enlarge-chip' }, icon('zoom-in', { size: 13 }), 'Click to enlarge'));
    }

    return h('aside', { class: 'activity-demo-panel' },
      demo.badge ? h('span', { class: 'demo-panel-badge' }, demo.badge) : null,
      mediaEl,
      demo.caption
        ? h('div', { class: 'demo-caption-box' },
          h('strong', null, demo.captionLabel || 'Prompt used for this demo: '),
          demo.caption)
        : null);
  }

  function resetStudioForm() {
    nameInput.value = '';
    schoolInput.value = '';
    gradeSelect.value = '';
    sectionInput.value = '';
    consentCheckbox.checked = false;
    nameInput.classList.remove('is-invalid');
    schoolInput.classList.remove('is-invalid');
    gradeSelect.classList.remove('is-invalid');
    consentBar.classList.remove('is-invalid');
    certFeedback.hidden = true;
    certFeedback.textContent = '';

    for (const ref of submitRefs.values()) {
      ref.input.value = '';
      ref.input.classList.remove('is-invalid');
      ref.syncSubmitted(false);
    }
    try {
      sessionStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {}
  }

  function handleGetCertificate() {
    certFeedback.hidden = true;
    nameInput.classList.remove('is-invalid');
    schoolInput.classList.remove('is-invalid');
    gradeSelect.classList.remove('is-invalid');
    consentBar.classList.remove('is-invalid');

    const name = nameInput.value.trim();
    const school = schoolInput.value.trim();
    const grade = gradeSelect.value.trim();
    const section = sectionInput.value.trim();

    const issues = [];
    let firstInvalidEl = null;
    const recordIssue = (msg, el, invalidTarget = el) => {
      issues.push(msg);
      if (invalidTarget) invalidTarget.classList.add('is-invalid');
      if (!firstInvalidEl && el) firstInvalidEl = el;
    };

    if (!name) recordIssue('Name of the Student', nameInput);
    if (!school) recordIssue('Name of the School', schoolInput);
    if (!grade) recordIssue('Grade / Class', gradeSelect);
    if (!consentCheckbox.checked) recordIssue('Certificate agreement checkbox', consentCheckbox, consentBar);

    // Validate all 3 activity links together (works even if student pasted links directly without clicking individual Submit buttons)
    const linksByIndex = [];
    for (const act of activities) {
      const ref = submitRefs.get(act.id);
      if (!ref) continue;
      ref.input.classList.remove('is-invalid');
      const val = ref.input.value.trim();
      linksByIndex.push(val);
      if (!val) {
        recordIssue(`Activity ${act.number} Adobe Express link`, ref.input);
      } else if (!isValidAdobeExpressLink(val, allowedPrefixes)) {
        recordIssue(`a valid Adobe Express link for Activity ${act.number}`, ref.input);
      } else {
        ref.syncSubmitted(true);
      }
    }

    if (issues.length) {
      const msg = issues.length === 1
        ? `Please enter ${issues[0]} to get your certificate.`
        : `Please complete all required fields before getting your certificate: ${issues.join(', ')}.`;
      showCertError(msg, firstInvalidEl);
      return;
    }

    const submissionId = `SKM-DCAIS-${String(Date.now()).slice(-6)}`;
    const link1 = linksByIndex[0] || '';
    const link2 = linksByIndex[1] || '';
    const link3 = linksByIndex[2] || '';

    trackEvent('certificate_claim', { section: 'student', grade });

    // Record student submission row to Google Sheets (non-blocking; preserves A–J columns)
    submitActivityResponse({
      submissionId,
      name,
      school,
      grade,
      section,
      link1,
      link2,
      link3,
      agreed: true,
      certificateDownloaded: false,
    }).catch(() => {});

    openCertificatePreview({
      submissionId,
      name,
      school,
      grade,
      section,
      link1,
      studioCfg,
      brandName: cfg.brand.appName,
    });

    // Clean up all form details & pasted links immediately after certificate generation so the next student gets a fresh form
    resetStudioForm();
  }

  function showCertError(msg, focusEl) {
    certFeedback.textContent = msg;
    certFeedback.hidden = false;
    toast(msg, { type: 'error' });
    if (focusEl) {
      focusEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => focusEl.focus({ preventScroll: true }), 260);
    }
  }

  const activityCards = activities.map((act, idx) => {
    const isLast = idx === activities.length - 1;
    const ideas = Array.isArray(act.ideas) ? act.ideas : [];

    const ideasList = ideas.length
      ? h('div', { class: 'ideas-scroll-list', role: 'list', 'aria-label': act.ideasHeading || 'Ideas' },
        ...ideas.map((idea, i) => {
          const copyBtn = h('button', {
            type: 'button',
            class: 'idea-copy-btn',
            'aria-label': `Copy idea ${i + 1}: ${idea.title}`,
          }, icon('copy', { size: 13 }), h('span', null, 'Copy'));

          copyBtn.addEventListener('click', async () => {
            const payload = idea.copyText || String(idea.text || '').replace(/^[“"]|[”"]$/g, '');
            const ok = await copyText(payload);
            toast(ok ? 'Prompt copied!' : 'Could not copy', { type: ok ? 'success' : 'error' });
            if (ok) {
              copyBtn.classList.add('is-copied');
              copyBtn.replaceChildren(icon('check', { size: 13 }), h('span', null, 'Copied'));
              setTimeout(() => {
                copyBtn.classList.remove('is-copied');
                copyBtn.replaceChildren(icon('copy', { size: 13 }), h('span', null, 'Copy'));
              }, 1600);
            }
          });

          return h('div', { class: 'idea-item', role: 'listitem' },
            h('span', { class: 'idea-num', 'aria-hidden': 'true' }, String(i + 1)),
            h('p', { class: 'idea-text' },
              h('strong', null, `${idea.title}: `),
              idea.text),
            copyBtn);
        }))
      : null;

    // CTA row (consistent primary Adobe Express pill across all activities + optional Watch Video Tutorial button)
    const ctaRow = h('div', { class: 'activity-cta-row' },
      h('a', {
        class: 'btn btn-primary btn-pill activity-primary-cta',
        href: act.ctaUrl || cfg.brand.adobeExpressUrl || 'https://new.express.adobe.com/',
        target: '_blank',
        rel: 'noopener noreferrer',
        onClick: () => trackEvent('activity_cta_click', { activity: act.id, section: 'student' }),
      },
      h('span', null, act.ctaLabel || 'Create on Adobe Express'),
      icon('external', { size: 15 })),
      act.tutorialButtonLabel
        ? h('button', {
          type: 'button',
          class: 'btn btn-secondary btn-pill activity-tutorial-btn',
          onClick: () => openVideoModal({
            url: act.tutorialVideoUrl || '',
            title: `${act.title} — Video Tutorial`,
            modalTitle: `${act.title} — Tutorial`,
          }),
        }, icon('play', { size: 13 }), act.tutorialButtonLabel)
        : null);

    // Link submission box at the bottom of the card (always empty on load/reload)
    const inputId = `activity-link-${act.id}`;
    let isSaved = false;
    const linkInput = h('input', {
      id: inputId,
      type: 'url',
      class: 'activity-link-input',
      placeholder: act.submitPlaceholder || 'https://new.express.adobe.com/...',
      value: '',
      autocomplete: 'off',
    });

    const submitStatus = h('span', { class: 'activity-submit-status', hidden: true },
      icon('check-circle', { size: 14 }), ' Saved');

    const submitBtn = h('button', {
      type: 'button',
      class: 'btn btn-primary activity-submit-btn',
    }, icon('link', { size: 15 }),
    h('span', null, 'Submit'));

    const syncSubmitted = (saved) => {
      isSaved = Boolean(saved);
      submitBtn.classList.toggle('is-saved', isSaved);
      submitBtn.replaceChildren(
        icon(isSaved ? 'check' : 'link', { size: 15 }),
        h('span', null, isSaved ? 'Saved' : 'Submit'),
      );
      submitStatus.hidden = !isSaved;
    };

    const doSubmitLink = () => {
      const val = linkInput.value.trim();
      if (!isValidAdobeExpressLink(val, allowedPrefixes)) {
        linkInput.classList.add('is-invalid');
        syncSubmitted(false);
        toast(invalidLinkMsg, { type: 'error' });
        linkInput.focus();
        return;
      }
      linkInput.classList.remove('is-invalid');
      syncSubmitted(true);
      certFeedback.hidden = true;
      trackEvent('activity_link_submit', { activity: act.id, section: 'student' });
      toast(`Activity ${act.number} link verified & saved!`, { type: 'success' });
    };

    submitBtn.addEventListener('click', doSubmitLink);
    linkInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doSubmitLink();
      }
    });
    linkInput.addEventListener('input', () => {
      linkInput.classList.remove('is-invalid');
      if (isSaved) syncSubmitted(false);
    });

    submitRefs.set(act.id, { input: linkInput, syncSubmitted });

    const submitBox = h('div', { class: 'activity-submit-bar' },
      h('div', { class: 'activity-submit-label-row' },
        h('label', { class: 'activity-submit-label', for: inputId },
          act.submitEmoji ? h('span', { class: 'activity-submit-emoji', 'aria-hidden': 'true' }, act.submitEmoji) : null,
          ' ',
          act.submitLabel || `Paste Your Activity ${act.number} Adobe Express Link`,
          ' ',
          h('span', { class: 'req-star' }, '*')),
        submitStatus),
      h('div', { class: 'activity-submit-controls' }, linkInput, submitBtn));

    const certRow = isLast
      ? h('div', { class: 'cert-claim-wrap' },
        certFeedback,
        h('div', { class: 'cert-claim-row' },
          h('button', {
            type: 'button',
            class: 'btn btn-pill btn-get-certificate',
            onClick: handleGetCertificate,
          }, icon('trophy', { size: 17 }), studioCfg.certificateButtonLabel || 'Get Certificate')))
      : null;

    const demoKind = act.demo?.type ? `is-${act.demo.type}` : '';
    return h('article', {
      class: `activity-card ${demoKind}`.trim(),
      'aria-labelledby': `activity-title-${act.id}`,
    },
      h('div', { class: 'activity-card-head' },
        h('span', { class: 'activity-num-badge', 'aria-hidden': 'true' }, String(act.number)),
        h('h3', { id: `activity-title-${act.id}`, class: 'activity-card-title' }, act.title)),
      Array.isArray(act.skills) && act.skills.length
        ? h('div', { class: 'activity-skills-row' },
          h('span', { class: 'skills-prefix' }, 'Skills in focus:'),
          ...act.skills.map((s) => h('span', { class: 'skill-chip' }, s)))
        : null,
      h('div', { class: 'activity-body-grid' },
        h('div', { class: 'activity-left' },
          act.description ? h('p', { class: 'activity-desc' }, act.description) : null,
          act.ideasHeading ? h('p', { class: 'activity-ideas-heading' }, act.ideasHeading) : null,
          ideasList,
          ctaRow),
        buildDemoMedia(act)),
      submitBox,
      certRow);
  });

  /* --------------------------------------------------------------------------
   * 4. AIM PORTAL CAPSULE (directly below Get Certificate / Activity 3 card)
   * ----------------------------------------------------------------------- */
  const aim = studioCfg.aimCapsule;
  const aimCapsule = aim && aim.url
    ? h('div', { class: 'aim-portal-capsule' },
      h('div', { class: 'aim-capsule-inner' },
        h('div', { class: 'aim-capsule-left' },
          h('span', { class: 'aim-star-badge', 'aria-hidden': 'true' }, '⭐'),
          h('div', { class: 'aim-capsule-copy' },
            h('div', { class: 'aim-capsule-title-row' },
              h('span', { class: 'aim-capsule-title' },
                aim.prefix || 'To Explore ',
                h('span', { class: 'aim-accent-red' }, aim.highlightRed || 'more activities, '),
                h('span', { class: 'aim-accent-purple' }, aim.highlightPurple || 'Visit AIM')),
              aim.pillLabel ? h('span', { class: 'aim-more-pill' }, aim.pillLabel) : null),
            aim.subtitle ? h('p', { class: 'aim-capsule-sub' }, aim.subtitle) : null)),
        h('a', {
          class: 'btn btn-pill aim-capsule-btn',
          href: aim.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          onClick: () => trackEvent('portal_click', { portal_title: 'AIM Portal Capsule', section: 'student' }),
        }, aim.buttonLabel || 'Click Here', icon('external', { size: 15 }))))
    : null;

  return h('div', { class: 'activity-studio' },
    header,
    detailsCard,
    ...activityCards,
    aimCapsule);
}
