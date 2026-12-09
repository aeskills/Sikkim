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
  'https://go.adobe.com/',
  'https://new.express.adobe.com/',
  'https://express.adobe.com/',
];

function formatPrefixList(prefixes = DEFAULT_ADOBE_PREFIXES) {
  return (Array.isArray(prefixes) && prefixes.length ? prefixes : DEFAULT_ADOBE_PREFIXES).join(', ');
}

function validateAdobeExpressLink(value, prefixes = DEFAULT_ADOBE_PREFIXES) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return { valid: false, reason: 'empty', message: '' };
  }
  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      reason: 'whitespace',
      message: 'Link cannot contain spaces. Paste the complete Adobe Express URL only.',
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      reason: 'malformed',
      message: `Invalid URL. Must start with ${formatPrefixList(prefixes)}.`,
    };
  }

  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    return {
      valid: false,
      reason: 'prefix',
      message: `Other links are not allowed. Link must start with ${formatPrefixList(prefixes)}.`,
    };
  }

  const list = Array.isArray(prefixes) && prefixes.length ? prefixes : DEFAULT_ADOBE_PREFIXES;
  const lower = trimmed.toLowerCase();
  const originSlash = `${parsed.origin.toLowerCase()}/`;
  const matchedPrefix = list.find((p) => {
    const cleanP = String(p || '').trim().toLowerCase();
    return cleanP && lower.startsWith(cleanP) && originSlash === cleanP;
  });

  if (!matchedPrefix) {
    return {
      valid: false,
      reason: 'prefix',
      message: `Other links are not allowed. Link must start with ${formatPrefixList(prefixes)}.`,
    };
  }

  const cleanPath = (parsed.pathname || '').replace(/\/+$/, '');
  if (!cleanPath || /^\/?\.{2,}$/.test(cleanPath) || cleanPath.length < 2) {
    return {
      valid: false,
      reason: 'incomplete',
      message: 'Please paste your full shared Adobe Express project link (not just the homepage).',
    };
  }

  return {
    valid: true,
    normalized: trimmed,
    reason: 'ok',
    message: '✓ Valid Adobe Express link verified',
  };
}

function isValidAdobeExpressLink(value, prefixes = DEFAULT_ADOBE_PREFIXES) {
  return validateAdobeExpressLink(value, prefixes).valid;
}

function openImageLightbox(src, title, caption, analyticsMeta = {}) {
  trackEvent('demo_enlarge', {
    section: 'student',
    ...analyticsMeta,
  });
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

function formatCertificateAffiliation(school, grade, section) {
  const cleanSchool = String(school || '').trim();
  const cleanGrade = String(grade || '').trim();
  const cleanSection = String(section || '').trim();
  const gradePart = cleanGrade && cleanSection
    ? `${cleanGrade}-${cleanSection}`
    : cleanGrade || cleanSection;
  return [cleanSchool, gradePart].filter(Boolean).join(', ');
}

function createBannerDecorSvg() {
  const tpl = document.createElement('template');
  tpl.innerHTML = `<svg class="cert-banner-svg" viewBox="0 0 1024 180" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="certTopGrad" x1="0" y1="0" x2="1024" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fc0063"/>
        <stop offset="22%" stop-color="#ff006e"/>
        <stop offset="27%" stop-color="#ff2e00"/>
        <stop offset="44%" stop-color="#ffa300"/>
        <stop offset="60%" stop-color="#f6ef00"/>
        <stop offset="78%" stop-color="#9bff00"/>
        <stop offset="92%" stop-color="#40fa00"/>
        <stop offset="100%" stop-color="#01f700"/>
      </linearGradient>
      <radialGradient id="certTopFold" cx="25%" cy="48%" r="32%">
        <stop offset="0%" stop-color="#ff004e" stop-opacity="0.72"/>
        <stop offset="55%" stop-color="#ff006a" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#ff006a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1024" height="180" fill="url(#certTopGrad)"/>
    <path d="M0 0 H245 Q282 88 242 180 H0 Z" fill="#ff0078" opacity="0.24"/>
    <ellipse cx="262" cy="86" rx="115" ry="120" fill="url(#certTopFold)"/>
    <!-- Subtle Adobe Express Pencil & Ribbon Flourish (top right) -->
    <g fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
      <!-- Outer upward flourishes -->
      <path d="M876 108 C862 62 830 34 804 54 C788 66 800 92 820 82 C836 74 834 40 826 0"/>
      <path d="M908 108 C924 66 958 56 976 32 C986 18 982 4 974 0"/>
      <path d="M892 108 C892 52 886 20 872 0"/>
      <!-- Pencil nib -->
      <path d="M874 108 L910 108 L898 135 L892 147 L886 135 Z"/>
      <line x1="892" y1="108" x2="892" y2="147"/>
      <line x1="886" y1="135" x2="898" y2="135"/>
      <!-- Ground horizontal lines under pencil -->
      <line x1="842" y1="158" x2="942" y2="158"/>
      <line x1="858" y1="164" x2="926" y2="164"/>
      <line x1="874" y1="170" x2="910" y2="170"/>
    </g>
  </svg>`;
  return tpl.content.firstElementChild;
}

async function downloadCertificatePng({ name, schoolLine, issuedDate, studioCfg }) {
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {}

  const W = 1600;
  const H = 986; // exact 1024:631 aspect ratio
  const s = W / 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const topH = 180 * s;
  const botY = 521 * s;
  const botH = H - botY;

  // Clean white canvas base
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // 1. TOP GRADIENT BANNER
  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0.0, '#fc0063');
  topGrad.addColorStop(0.22, '#ff006e');
  topGrad.addColorStop(0.27, '#ff2e00');
  topGrad.addColorStop(0.44, '#ffa300');
  topGrad.addColorStop(0.60, '#f6ef00');
  topGrad.addColorStop(0.78, '#9bff00');
  topGrad.addColorStop(0.92, '#40fa00');
  topGrad.addColorStop(1.0, '#01f700');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, topH);

  // Curved magenta fold sheen matching reference banner
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, topH);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(245 * s, 0);
  ctx.quadraticCurveTo(282 * s, 88 * s, 242 * s, topH);
  ctx.lineTo(0, topH);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 0, 120, 0.24)';
  ctx.fill();

  const foldGlow = ctx.createRadialGradient(262 * s, 86 * s, 8 * s, 262 * s, 86 * s, 140 * s);
  foldGlow.addColorStop(0, 'rgba(255, 0, 78, 0.55)');
  foldGlow.addColorStop(0.55, 'rgba(255, 0, 106, 0.16)');
  foldGlow.addColorStop(1, 'rgba(255, 0, 106, 0)');
  ctx.fillStyle = foldGlow;
  ctx.fillRect(100 * s, 0, 320 * s, topH);

  // Top-right white line-art pencil & flourishes
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 1.65 * s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(876 * s, 108 * s);
  ctx.bezierCurveTo(862 * s, 62 * s, 830 * s, 34 * s, 804 * s, 54 * s);
  ctx.bezierCurveTo(788 * s, 66 * s, 800 * s, 92 * s, 820 * s, 82 * s);
  ctx.bezierCurveTo(836 * s, 74 * s, 834 * s, 40 * s, 826 * s, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(908 * s, 108 * s);
  ctx.bezierCurveTo(924 * s, 66 * s, 958 * s, 56 * s, 976 * s, 32 * s);
  ctx.bezierCurveTo(986 * s, 18 * s, 982 * s, 4 * s, 974 * s, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(892 * s, 108 * s);
  ctx.bezierCurveTo(892 * s, 52 * s, 886 * s, 20 * s, 872 * s, 0);
  ctx.stroke();

  // Pencil nib & tip
  ctx.beginPath();
  ctx.moveTo(874 * s, 108 * s);
  ctx.lineTo(910 * s, 108 * s);
  ctx.lineTo(898 * s, 135 * s);
  ctx.lineTo(892 * s, 147 * s);
  ctx.lineTo(886 * s, 135 * s);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(892 * s, 108 * s);
  ctx.lineTo(892 * s, 147 * s);
  ctx.moveTo(886 * s, 135 * s);
  ctx.lineTo(898 * s, 135 * s);
  ctx.moveTo(842 * s, 158 * s);
  ctx.lineTo(942 * s, 158 * s);
  ctx.moveTo(858 * s, 164 * s);
  ctx.lineTo(926 * s, 164 * s);
  ctx.moveTo(874 * s, 170 * s);
  ctx.lineTo(910 * s, 170 * s);
  ctx.stroke();
  ctx.restore();

  // Top-left dark mark ("Adobe Express / for Education")
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f0e17';
  ctx.font = `800 ${Math.round(19 * s)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText('Adobe Express', 46 * s, 36 * s);
  ctx.fillText('for Education', 46 * s, 58 * s);

  // Center banner title ("Adobe Express for Education / Creative Activity")
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
  ctx.shadowBlur = 7 * s;
  ctx.shadowOffsetY = 2 * s;
  ctx.font = `800 ${Math.round(33 * s)}px "Poppins", "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(studioCfg.certificateKicker || 'Adobe Express for Education', W / 2, 74 * s);
  ctx.fillText(studioCfg.certificateProgramSubtitle || 'Creative Activity', W / 2, 118 * s);
  ctx.restore();

  // 2. MIDDLE WHITE CERTIFICATE BODY
  ctx.textAlign = 'center';

  // "Certificate of Participation"
  ctx.fillStyle = '#151128';
  ctx.font = `800 ${Math.round(41 * s)}px "Poppins", "Space Grotesk", sans-serif`;
  ctx.fillText(studioCfg.certificateTitle || 'Certificate of Participation', W / 2, 260 * s);

  // "This is presented to"
  ctx.fillStyle = '#1f1a33';
  ctx.font = `700 ${Math.round(18.5 * s)}px "Inter", sans-serif`;
  ctx.fillText(studioCfg.certificateIntroLine || 'This is presented to', W / 2, 302 * s);

  // Student Name in bold italic serif (#231042)
  ctx.fillStyle = '#231042';
  ctx.font = `italic 700 ${Math.round(35 * s)}px "Lora", "Georgia", serif`;
  ctx.fillText(name, W / 2, 355 * s, 680 * s);

  // Horizontal underline directly beneath Student Name
  ctx.strokeStyle = '#332b45';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(278 * s, 376 * s);
  ctx.lineTo(746 * s, 376 * s);
  ctx.stroke();

  // School, Grade-Section line
  ctx.fillStyle = '#3b364f';
  ctx.font = `500 ${Math.round(17 * s)}px "Inter", sans-serif`;
  ctx.fillText(schoolLine, W / 2, 412 * s, 780 * s);

  // Participation statement (2 crisp centered lines)
  ctx.fillStyle = '#1f1a33';
  ctx.font = `500 ${Math.round(16 * s)}px "Inter", sans-serif`;
  ctx.fillText(
    studioCfg.certificateBodyLine1
    || 'for actively participating in the Adobe Express for Education Creative Activity',
    W / 2,
    460 * s,
    900 * s,
  );
  ctx.fillText(
    studioCfg.certificateBodyLine2
    || 'and demonstrating creativity and innovative use of the platform.',
    W / 2,
    486 * s,
    900 * s,
  );

  // 3. BOTTOM GRADIENT BAR (Blue -> Violet -> Magenta-Pink)
  const botGrad = ctx.createLinearGradient(0, botY, W, botY);
  botGrad.addColorStop(0.0, '#649dff');
  botGrad.addColorStop(0.08, '#7b5eff');
  botGrad.addColorStop(0.12, '#8729ff');
  botGrad.addColorStop(0.18, '#9100ff');
  botGrad.addColorStop(0.42, '#b600ff');
  botGrad.addColorStop(0.75, '#ea2e98');
  botGrad.addColorStop(1.0, '#ff0060');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, botY, W, botH);

  // Right-aligned award date inside bottom bar
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 ${Math.round(17.5 * s)}px "Inter", sans-serif`;
  ctx.fillText(`The certificate is awarded on: ${issuedDate}`, W - 44 * s, botY + botH * 0.56);

  const safeSlug = name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'Student';
  const a = document.createElement('a');
  a.download = `Adobe-Express-Certificate-${safeSlug}.png`;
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
}) {
  const issuedDate = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const schoolLine = formatCertificateAffiliation(school, grade, section);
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
    title: studioCfg.certificateTitle || 'Certificate of Participation',
    badge: '🏆 Congratulations!',
    size: 'lg',
    className: 'modal-certificate',
    content: (modalApi) => h('div', { class: 'cert-preview-wrap' },
      h('div', { class: 'cert-exact' },
        h('div', { class: 'cert-exact-top' },
          createBannerDecorSvg(),
          h('div', { class: 'cert-exact-brand' },
            h('span', null, 'Adobe Express'),
            h('span', null, 'for Education')),
          h('div', { class: 'cert-exact-banner-titles' },
            h('div', null, studioCfg.certificateKicker || 'Adobe Express for Education'),
            h('div', null, studioCfg.certificateProgramSubtitle || 'Creative Activity'))),
        h('div', { class: 'cert-exact-body' },
          h('h3', { class: 'cert-exact-title' },
            studioCfg.certificateTitle || 'Certificate of Participation'),
          h('p', { class: 'cert-exact-intro' },
            studioCfg.certificateIntroLine || 'This is presented to'),
          h('p', { class: 'cert-exact-name' }, name),
          h('div', { class: 'cert-exact-rule', 'aria-hidden': 'true' }),
          h('p', { class: 'cert-exact-school' }, schoolLine),
          h('p', { class: 'cert-exact-desc' },
            studioCfg.certificateBodyLine1
              || 'for actively participating in the Adobe Express for Education Creative Activity',
            h('br'),
            studioCfg.certificateBodyLine2
              || 'and demonstrating creativity and innovative use of the platform.')),
        h('div', { class: 'cert-exact-bottom' },
          h('span', { class: 'cert-exact-date' }, `The certificate is awarded on: ${issuedDate}`))),
      h('div', { class: 'cert-preview-actions' },
        h('button', {
          type: 'button',
          class: 'btn btn-pill btn-get-certificate',
          onClick: async () => {
            const ok = await downloadCertificatePng({
              name,
              schoolLine,
              issuedDate,
              studioCfg,
            });
            if (ok) {
              recordDownload('PNG');
              trackEvent('certificate_download', { format: 'png', section: 'student' });
              toast('Certificate downloaded!', { type: 'success' });
            }
          },
        }, icon('trophy', { size: 16 }), 'Download Certificate (PNG)'),
        h('button', {
          type: 'button',
          class: 'btn btn-secondary btn-pill',
          onClick: () => {
            recordDownload('PDF');
            trackEvent('certificate_download', { format: 'pdf', section: 'student' });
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
    || `Other links are not allowed. Link must start with ${formatPrefixList(allowedPrefixes)}.`;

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
          onClick: () => openImageLightbox(item.src, item.alt || act.title, demo.caption, {
            activity: act.id,
            media_type: 'collage',
            image_index: idx + 1,
          }),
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
          onClick: () => openImageLightbox(demo.poster, `${act.title} — Demo Preview`, demo.caption, {
            activity: act.id,
            media_type: 'video_poster',
          }),
        },
        h('img', { src: demo.poster, alt: `${act.title} demo preview`, class: 'demo-media-img', loading: 'eager', decoding: 'async' }),
        h('span', { class: 'demo-enlarge-chip' }, icon('zoom-in', { size: 13 }), 'Preview demo'));
      }
    } else if (demo.src) {
      mediaEl = h('button', {
        type: 'button',
        class: 'demo-media-btn',
        'aria-label': `Enlarge ${act.title} demo creation`,
        onClick: () => openImageLightbox(demo.src, `${act.title} — Demo Creation`, demo.caption, {
          activity: act.id,
          media_type: 'image',
        }),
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
      ref.syncFeedback('', 'neutral');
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
      const check = validateAdobeExpressLink(val, allowedPrefixes);
      if (!val) {
        ref.syncFeedback('Please paste your Adobe Express link above.', 'error');
        trackEvent('activity_link_invalid', {
          activity: act.id,
          reason: 'empty',
          trigger: 'get_certificate',
          section: 'student',
        });
        recordIssue(`Activity ${act.number} Adobe Express link`, ref.input);
      } else if (!check.valid) {
        ref.syncFeedback(check.message || invalidLinkMsg, 'error');
        trackEvent('activity_link_invalid', {
          activity: act.id,
          reason: check.reason || 'invalid',
          trigger: 'get_certificate',
          section: 'student',
        });
        recordIssue(`a valid Adobe Express link for Activity ${act.number}`, ref.input);
      } else {
        ref.syncFeedback(check.message, 'valid');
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
              trackEvent('idea_copy', {
                activity: act.id,
                idea_index: i + 1,
                idea_title: idea.title,
                section: 'student',
              });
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

    // Link submission box at the bottom of the card (live verification on paste/input before Submit)
    const inputId = `activity-link-${act.id}`;
    const feedbackId = `activity-link-feedback-${act.id}`;
    const defaultHint = `Accepted links: ${formatPrefixList(allowedPrefixes)}`;
    let isSaved = false;

    const linkInput = h('input', {
      id: inputId,
      type: 'url',
      class: 'activity-link-input',
      placeholder: act.submitPlaceholder || 'https://new.express.adobe.com/...',
      'aria-describedby': feedbackId,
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

    const submitFeedback = h('p', {
      id: feedbackId,
      class: 'activity-submit-feedback',
      role: 'status',
      'aria-live': 'polite',
    }, defaultHint);

    let submitBox = null;

    const syncFeedback = (msg = '', state = 'neutral') => {
      submitFeedback.className = `activity-submit-feedback ${state !== 'neutral' ? `is-${state}` : ''}`.trim();
      submitFeedback.textContent = msg || defaultHint;
      if (submitBox) {
        submitBox.classList.toggle('has-invalid-link', state === 'error');
        submitBox.classList.toggle('has-valid-link', state === 'valid');
      }
    };

    const syncSubmitted = (saved) => {
      isSaved = Boolean(saved);
      submitBtn.classList.toggle('is-saved', isSaved);
      submitBtn.replaceChildren(
        icon(isSaved ? 'check' : 'link', { size: 15 }),
        h('span', null, isSaved ? 'Saved' : 'Submit'),
      );
      submitStatus.hidden = !isSaved;
    };

    const verifyCurrentValue = ({ fromPaste = false } = {}) => {
      const trimmed = linkInput.value.trim();
      if (trimmed !== linkInput.value) linkInput.value = trimmed;

      if (!trimmed) {
        linkInput.classList.remove('is-invalid');
        if (isSaved) syncSubmitted(false);
        syncFeedback('', 'neutral');
        return { valid: false, reason: 'empty' };
      }

      const check = validateAdobeExpressLink(trimmed, allowedPrefixes);
      if (!check.valid) {
        linkInput.classList.add('is-invalid');
        if (isSaved) syncSubmitted(false);
        syncFeedback(check.message || invalidLinkMsg, 'error');
        if (fromPaste) {
          trackEvent('activity_link_invalid', {
            activity: act.id,
            reason: check.reason || 'invalid',
            trigger: 'paste',
            section: 'student',
          });
          toast(`Activity ${act.number}: ${check.message || invalidLinkMsg}`, { type: 'error' });
        }
      } else {
        linkInput.classList.remove('is-invalid');
        syncFeedback(check.message, 'valid');
      }
      return check;
    };

    const doSubmitLink = () => {
      const check = verifyCurrentValue();
      if (!check.valid) {
        linkInput.classList.add('is-invalid');
        syncSubmitted(false);
        trackEvent('activity_link_invalid', {
          activity: act.id,
          reason: check.reason || 'invalid',
          trigger: 'submit_button',
          section: 'student',
        });
        const msg = check.reason === 'empty'
          ? `Please paste your Activity ${act.number} Adobe Express link first.`
          : (check.message || invalidLinkMsg);
        syncFeedback(msg, 'error');
        toast(msg, { type: 'error' });
        linkInput.focus();
        return;
      }
      linkInput.classList.remove('is-invalid');
      syncSubmitted(true);
      syncFeedback('✓ Valid Adobe Express link verified & saved', 'valid');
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
    linkInput.addEventListener('paste', () => {
      setTimeout(() => verifyCurrentValue({ fromPaste: true }), 0);
    });
    linkInput.addEventListener('input', () => {
      if (isSaved) syncSubmitted(false);
      verifyCurrentValue();
    });
    linkInput.addEventListener('blur', () => {
      verifyCurrentValue();
    });

    submitRefs.set(act.id, { input: linkInput, syncSubmitted, syncFeedback });

    submitBox = h('div', { class: 'activity-submit-bar' },
      h('div', { class: 'activity-submit-label-row' },
        h('label', { class: 'activity-submit-label', for: inputId },
          act.submitEmoji ? h('span', { class: 'activity-submit-emoji', 'aria-hidden': 'true' }, act.submitEmoji) : null,
          ' ',
          act.submitLabel || `Paste Your Activity ${act.number} Adobe Express Link`,
          ' ',
          h('span', { class: 'req-star' }, '*')),
        submitStatus),
      h('div', { class: 'activity-submit-controls' }, linkInput, submitBtn),
      submitFeedback);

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
