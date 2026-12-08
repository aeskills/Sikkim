import { getActiveConfig } from '../config-loader.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { copyText } from '../utils/clipboard.js';
import { trackEvent } from '../utils/analytics.js';
import { withX } from '../utils/brand.js';
import { openModal } from './Modal.js';
import { openVideoModal, VideoPlayer } from './VideoPlayer.js';
import { toast } from './Toast.js';

const STORAGE_KEY = 'portal_activity_studio_v1';

function loadDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function saveDraft(draft) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {}
}

function isValidHttpUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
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

function openCertificatePreview({ name, school, grade, section, studioCfg, brandName }) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const classText = [grade, section ? `Section ${section}` : ''].filter(Boolean).join(' • ');

  openModal({
    title: 'Completion Certificate Preview',
    badge: '🏆 Congratulations!',
    size: 'lg',
    className: 'modal-certificate',
    content: (modalApi) => h('div', { class: 'cert-preview-wrap' },
      h('div', { class: 'cert-sheet' },
        h('div', { class: 'cert-sheet-border' },
          h('p', { class: 'cert-sheet-brand' }, ...withX(brandName)),
          h('span', { class: 'cert-sheet-kicker' }, studioCfg.certificateKicker || 'CERTIFICATE OF COMPLETION'),
          h('p', { class: 'cert-sheet-present' }, 'This certificate is proudly presented to'),
          h('h3', { class: 'cert-sheet-name' }, name),
          h('p', { class: 'cert-sheet-school' }, [school, classText].filter(Boolean).join(' — ')),
          h('p', { class: 'cert-sheet-body' },
            studioCfg.certificateSummary
            || 'For successfully completing all three creative activities on Adobe Express for Education.'),
          h('div', { class: 'cert-sheet-footer' },
            h('span', null, `Issued: ${today}`),
            h('span', null, studioCfg.titleAccent || 'Digital Creativity Certificate')))),
      h('div', { class: 'cert-preview-actions' },
        h('button', {
          type: 'button',
          class: 'btn btn-primary btn-pill',
          onClick: () => window.print(),
        }, 'Print / Save PDF'),
        h('button', {
          type: 'button',
          class: 'btn btn-secondary btn-pill',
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
  const draft = loadDraft();
  if (!draft.links) draft.links = {};
  if (!draft.submitted) draft.submitted = {};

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
   * 2. STUDENT DETAILS CARD
   * ----------------------------------------------------------------------- */
  const nameInput = h('input', {
    id: 'studio-student-name',
    type: 'text',
    class: 'studio-input has-leading-icon',
    placeholder: studioCfg.studentDetails?.namePlaceholder || 'Enter your full name (for certificate)',
    value: draft.name || '',
    autocomplete: 'name',
    required: true,
  });

  const schoolInput = h('input', {
    id: 'studio-student-school',
    type: 'text',
    class: 'studio-input has-leading-icon',
    placeholder: studioCfg.studentDetails?.schoolPlaceholder || 'e.g. Tashi Namgyal Academy, Gangtok',
    value: draft.school || '',
    autocomplete: 'organization',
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
  ...gradeOptions.map((g) => h('option', { value: g, selected: draft.grade === g ? 'selected' : null }, g)));

  const sectionInput = h('input', {
    id: 'studio-student-section',
    type: 'text',
    class: 'studio-input',
    placeholder: studioCfg.studentDetails?.sectionPlaceholder || 'e.g. A, B, C (optional)',
    value: draft.section || '',
    maxlength: 12,
  });

  const consentCheckbox = h('input', {
    id: 'studio-student-consent',
    type: 'checkbox',
    class: 'studio-checkbox',
    checked: draft.consent ? 'checked' : null,
  });

  const persistDetails = () => {
    draft.name = nameInput.value;
    draft.school = schoolInput.value;
    draft.grade = gradeSelect.value;
    draft.section = sectionInput.value;
    draft.consent = consentCheckbox.checked;
    saveDraft(draft);
  };

  [nameInput, schoolInput, sectionInput].forEach((inp) => inp.addEventListener('input', persistDetails));
  gradeSelect.addEventListener('change', persistDetails);
  consentCheckbox.addEventListener('change', persistDetails);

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
    h('label', { class: 'student-consent-bar', for: 'studio-student-consent' },
      consentCheckbox,
      h('span', null,
        studioCfg.studentDetails?.consentText || 'I agree that my name will be used for my completion certificate.',
        ' ',
        h('span', { class: 'req-star' }, '*'))));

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
        h('img', { src: item.src, alt: item.alt || `Demo ${idx + 1}`, loading: 'eager', decoding: 'async' }),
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
      h('img', { src: demo.src, alt: demo.alt || `${act.title} demo`, class: 'demo-media-img', loading: 'eager', decoding: 'async' }),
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

  function handleGetCertificate() {
    certFeedback.hidden = true;
    const name = nameInput.value.trim();
    const school = schoolInput.value.trim();
    const grade = gradeSelect.value.trim();
    const section = sectionInput.value.trim();

    if (!name) {
      showCertError('Please enter the Name of the Student above first.', nameInput);
      return;
    }
    if (!school) {
      showCertError('Please enter the Name of the School above first.', schoolInput);
      return;
    }
    if (!grade) {
      showCertError('Please select your Grade / Class above first.', gradeSelect);
      return;
    }
    if (!consentCheckbox.checked) {
      showCertError('Please tick the agreement checkbox under Student Details.', consentCheckbox);
      return;
    }

    for (const act of activities) {
      const ref = submitRefs.get(act.id);
      const val = ref?.input?.value?.trim() || '';
      if (!isValidHttpUrl(val)) {
        showCertError(`Please paste and submit a valid Adobe Express link for Activity ${act.number}.`, ref?.input);
        return;
      }
      draft.links[act.id] = val;
      draft.submitted[act.id] = true;
      ref?.syncSubmitted?.(true);
    }
    saveDraft(draft);
    trackEvent('certificate_claim', { section: 'student', grade });
    openCertificatePreview({
      name,
      school,
      grade,
      section,
      studioCfg,
      brandName: cfg.brand.appName,
    });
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
            const payload = idea.copyText || `${idea.title}: ${idea.text}`;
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

    // CTA row (Primary Adobe Express red pill + optional Watch Video Tutorial button)
    const ctaRow = h('div', { class: 'activity-cta-row' },
      h('a', {
        class: 'btn btn-primary btn-pill activity-primary-cta',
        href: act.ctaUrl || cfg.brand.adobeExpressUrl || 'https://new.express.adobe.com/',
        target: '_blank',
        rel: 'noopener noreferrer',
        onClick: () => trackEvent('activity_cta_click', { activity: act.id, section: 'student' }),
      }, act.ctaLabel || 'Create on Adobe Express', icon('external', { size: 15 })),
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

    // Link submission box at the bottom of the card
    const inputId = `activity-link-${act.id}`;
    const linkInput = h('input', {
      id: inputId,
      type: 'url',
      class: 'activity-link-input',
      placeholder: act.submitPlaceholder || 'https://new.express.adobe.com/...',
      value: draft.links[act.id] || '',
      autocomplete: 'off',
    });

    const submitStatus = h('span', { class: 'activity-submit-status', hidden: !draft.submitted[act.id] },
      icon('check-circle', { size: 14 }), ' Saved');

    const submitBtn = h('button', {
      type: 'button',
      class: `btn btn-primary activity-submit-btn ${draft.submitted[act.id] ? 'is-saved' : ''}`.trim(),
    }, icon(draft.submitted[act.id] ? 'check' : 'link', { size: 15 }),
    h('span', null, draft.submitted[act.id] ? 'Saved' : 'Submit'));

    const syncSubmitted = (saved) => {
      submitBtn.classList.toggle('is-saved', saved);
      submitBtn.replaceChildren(
        icon(saved ? 'check' : 'link', { size: 15 }),
        h('span', null, saved ? 'Saved' : 'Submit'),
      );
      submitStatus.hidden = !saved;
    };

    const doSubmitLink = () => {
      const val = linkInput.value.trim();
      if (!isValidHttpUrl(val)) {
        linkInput.classList.add('is-invalid');
        toast('Please paste a valid Adobe Express share link starting with https://', { type: 'error' });
        linkInput.focus();
        return;
      }
      linkInput.classList.remove('is-invalid');
      draft.links[act.id] = val;
      draft.submitted[act.id] = true;
      saveDraft(draft);
      syncSubmitted(true);
      certFeedback.hidden = true;
      trackEvent('activity_link_submit', { activity: act.id, section: 'student' });
      toast(`Activity ${act.number} link saved!`, { type: 'success' });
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
      draft.links[act.id] = linkInput.value;
      if (draft.submitted[act.id]) {
        draft.submitted[act.id] = false;
        syncSubmitted(false);
      }
      saveDraft(draft);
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

    return h('article', { class: 'activity-card', 'aria-labelledby': `activity-title-${act.id}` },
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
