import { getActiveConfig, t } from '../config-loader.js';
import { h, template } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { copyText } from '../utils/clipboard.js';
import { trackEvent } from '../utils/analytics.js';
import { openModal } from '../components/Modal.js';
import { Skeleton } from '../components/Skeleton.js';
import { toast } from '../components/Toast.js';

const datasetCache = new Map();

async function loadCredentialsDataset(dataUrl) {
  if (!dataUrl) {
    throw new Error('Credentials data URL is not configured.');
  }
  if (datasetCache.has(dataUrl)) {
    return datasetCache.get(dataUrl);
  }
  const res = await fetch(dataUrl, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} loading credentials dataset.`);
  }
  const json = await res.json();
  datasetCache.set(dataUrl, json);
  return json;
}

function escapeCsvCell(val) {
  const str = String(val ?? '');
  return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

function makeSafeFilenamePart(name) {
  return String(name || 'School')
    .trim()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_+|_+$/g, '') || 'School';
}

function triggerCsvDownload(filename, headers, rows) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  const csvContent = `\uFEFF${lines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function parseTeacherNumber(raw) {
  const cleaned = String(raw || '').trim().replace(/^teacher\s*/i, '');
  if (!/^\d+$/.test(cleaned)) return null;
  const n = Number.parseInt(cleaned, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Render heading matching reference layout ("Student Credentials" / "Teacher Credentials")
 * with Sikkim gradient accent + centered underline bar.
 */
function buildSectionHeading(prefix, accent, id) {
  return h('div', { class: 'gc-section-head' },
    h('h2', { id, class: 'gc-section-title' },
      prefix || '',
      accent ? h('span', { class: 'gc-title-accent' }, accent) : null),
    h('div', { class: 'gc-title-underline', 'aria-hidden': 'true' }));
}

export default function renderGetCredentials({ config } = {}) {
  const cfg = config || getActiveConfig();
  const portalCfg = cfg.credentialsPortal || {};
  const studentCfg = portalCfg.studentSection || {};
  const teacherCfg = portalCfg.teacherSection || {};
  const regionLabel = portalCfg.regionLabel || cfg.brand.regionName || 'Sikkim';
  let destroyed = false;

  const container = h('div', { class: 'gc-page' },
    h('h1', { class: 'visually-hidden' }, `${cfg.brand.appName} — Get Credentials`),
    h('div', { class: 'gc-loading-card' },
      Skeleton({ variant: 'card', count: 2, label: 'Loading credentials directory...' })));

  function renderDataset(dataset) {
    const schools = Array.isArray(dataset?.schools) ? dataset.schools : [];

  /* ==========================================================================
   * SECTION 1: STUDENT CREDENTIALS (School Selection -> Full School 2-Field CSV)
   * ======================================================================== */
  let selectedStudentSchool = null;

  const studentSelect = h('select', {
    id: 'gc-student-school',
    class: 'gc-select',
    'aria-required': 'true',
  },
  h('option', { value: '' }, studentCfg.schoolPlaceholder || 'Choose a School...'),
  ...schools.map((s) => h('option', { value: s.id }, s.name)));

  const studentMetaNote = h('p', { class: 'gc-helper-text', role: 'status', 'aria-live': 'polite' },
    studentCfg.helperText
      || 'Select a school to download all student IDs and passwords (2 fields: Student ID & Password).');

  const studentErrorBox = h('div', { class: 'gc-inline-error', role: 'alert', hidden: true });

  const studentDownloadBtn = h('button', {
    type: 'button',
    class: 'btn btn-pill gc-action-btn gc-download-btn',
  },
  icon('download', { size: 16 }),
  h('span', null, studentCfg.downloadLabel || 'Download Student Credentials'));

  const studentResetBtn = h('button', {
    type: 'button',
    class: 'gc-reset-btn',
    onClick: () => {
      selectedStudentSchool = null;
      studentSelect.value = '';
      studentSelect.classList.remove('is-invalid');
      studentErrorBox.hidden = true;
      syncStudentSection();
    },
  }, icon('rotate-ccw', { size: 14 }), 'Reset');

  function showStudentError(msg) {
    studentErrorBox.replaceChildren(icon('alert-circle', { size: 16 }), h('span', null, msg));
    studentErrorBox.hidden = false;
  }

  function syncStudentSection() {
    studentErrorBox.hidden = true;
    const isReady = Boolean(selectedStudentSchool);
    studentDownloadBtn.classList.toggle('is-ready', isReady);
    if (selectedStudentSchool) {
      const count = selectedStudentSchool.students?.length || selectedStudentSchool.studentCount || 0;
      studentMetaNote.replaceChildren(
        h('span', { class: 'gc-ready-badge' },
          icon('check-circle', { size: 14 }),
          h('strong', null, `${count} student accounts`),
          ' • Ready to download (.csv with Student ID & Password only)'));
    } else {
      studentMetaNote.textContent = studentCfg.helperText
        || 'Select a school to download all student IDs and passwords (2 fields: Student ID & Password).';
    }
  }

  studentSelect.addEventListener('change', () => {
    const id = studentSelect.value;
    selectedStudentSchool = schools.find((s) => s.id === id) || null;
    studentSelect.classList.remove('is-invalid');
    syncStudentSection();
  });

  studentDownloadBtn.addEventListener('click', () => {
    if (!selectedStudentSchool) {
      studentSelect.classList.add('is-invalid');
      showStudentError('Please select a school first to download student credentials.');
      studentSelect.focus();
      return;
    }

    const studentsList = Array.isArray(selectedStudentSchool.students) ? selectedStudentSchool.students : [];
    if (!studentsList.length) {
      showStudentError('No student credentials found for the selected school.');
      return;
    }

    const filename = `${makeSafeFilenamePart(selectedStudentSchool.name)}_Student_Credentials.csv`;
    const rows = studentsList.map((stu) => [stu.id, stu.pw]);
    triggerCsvDownload(filename, ['Student ID', 'Password'], rows);

    trackEvent('student_credentials_bulk_download', {
      school_id: selectedStudentSchool.id,
      count: studentsList.length,
    });
    toast(`Downloaded ${studentsList.length} student credentials!`, { type: 'success' });
  });

  syncStudentSection();

  const studentCard = h('section', {
    class: 'gc-section',
    'aria-labelledby': 'gc-student-heading',
  },
  buildSectionHeading(
    studentCfg.titlePrefix || 'Student ',
    studentCfg.titleAccent || 'Credentials',
    'gc-student-heading',
  ),
  h('div', { class: 'gc-card' },
    h('div', { class: 'gc-card-bar', 'aria-hidden': 'true' }),
    h('div', { class: 'gc-card-header' },
      h('span', { class: 'gc-card-eyebrow' }, studentCfg.eyebrow || 'CHOOSE SCHOOL'),
      studentResetBtn),
    h('hr', { class: 'gc-divider' }),
    h('div', { class: 'gc-field-block' },
      h('label', { class: 'gc-step-label', for: 'gc-student-school' },
        h('span', { class: 'gc-step-badge', 'aria-hidden': 'true' }, '1'),
        h('span', null, studentCfg.schoolLabel || 'Select School'),
        h('span', { class: 'gc-req-star', 'aria-hidden': 'true' }, '*')),
      h('div', { class: 'gc-student-controls' },
        h('div', { class: 'gc-select-wrap' },
          studentSelect,
          icon('chevron-down', { size: 17, cls: 'gc-select-chevron' })),
        studentDownloadBtn),
      studentMetaNote,
      studentErrorBox)));

  /* ==========================================================================
   * SECTION DIVIDER ("FOR EDUCATORS")
   * ======================================================================== */
  const sectionDivider = h('div', { class: 'gc-section-divider', role: 'separator' },
    h('span', { class: 'gc-divider-line', 'aria-hidden': 'true' }),
    h('div', { class: 'gc-educator-pill' },
      icon('presentation', { size: 14 }),
      h('span', null, portalCfg.dividerLabel || 'FOR EDUCATORS')),
    h('span', { class: 'gc-divider-line', 'aria-hidden': 'true' }));

  /* ==========================================================================
   * SECTION 2: TEACHER CREDENTIALS (School + Teacher Number -> Modal + CSV)
   * ======================================================================== */
  let selectedTeacherSchool = null;

  const teacherSelect = h('select', {
    id: 'gc-teacher-school',
    class: 'gc-select',
    'aria-required': 'true',
  },
  h('option', { value: '' }, teacherCfg.schoolPlaceholder || 'Choose a School...'),
  ...schools.map((s) => h('option', { value: s.id }, s.name)));

  const teacherNumberInput = h('input', {
    id: 'gc-teacher-number',
    type: 'text',
    inputmode: 'numeric',
    pattern: '[0-9]*',
    autocomplete: 'off',
    class: 'gc-teacher-num-input',
    placeholder: teacherCfg.numberPlaceholder || 'e.g. 1, 2, 3...',
    'aria-describedby': 'gc-teacher-range-hint',
    'aria-required': 'true',
  });

  const teacherRangeHint = h('p', {
    id: 'gc-teacher-range-hint',
    class: 'gc-helper-text',
    role: 'status',
    'aria-live': 'polite',
  }, teacherCfg.emptyRangeHint || 'Select a School first to see the available Teacher number range.');

  const teacherErrorBox = h('div', { class: 'gc-inline-error', role: 'alert', hidden: true });

  const teacherLookupBtn = h('button', {
    type: 'button',
    class: 'btn btn-pill gc-action-btn gc-get-creds-btn',
  },
  icon('key', { size: 16 }),
  h('span', null, teacherCfg.buttonLabel || 'Get Credentials'));

  const teacherResetBtn = h('button', {
    type: 'button',
    class: 'gc-reset-btn',
    onClick: () => {
      selectedTeacherSchool = null;
      teacherSelect.value = '';
      teacherNumberInput.value = '';
      teacherSelect.classList.remove('is-invalid');
      teacherNumberInput.classList.remove('is-invalid');
      teacherErrorBox.hidden = true;
      syncTeacherSection();
    },
  }, icon('rotate-ccw', { size: 14 }), 'Reset');

  function showTeacherError(msg) {
    teacherErrorBox.replaceChildren(icon('alert-circle', { size: 16 }), h('span', null, msg));
    teacherErrorBox.hidden = false;
  }

  function syncTeacherSection() {
    teacherErrorBox.hidden = true;
    const numParsed = parseTeacherNumber(teacherNumberInput.value);
    const inRange = selectedTeacherSchool
      && numParsed !== null
      && Boolean(selectedTeacherSchool.teachers?.[String(numParsed)]);
    teacherLookupBtn.classList.toggle('is-ready', Boolean(inRange));

    if (selectedTeacherSchool) {
      const min = selectedTeacherSchool.teacherMin || 1;
      const max = selectedTeacherSchool.teacherMax || selectedTeacherSchool.teacherCount || 1;
      const count = selectedTeacherSchool.teacherCount || max;
      const tpl = teacherCfg.rangeHintTemplate
        || 'Available Teacher numbers for this school: {min} – {max} ({count} teachers)';
      teacherRangeHint.textContent = template(tpl, { min, max, count });
    } else {
      teacherRangeHint.textContent = teacherCfg.emptyRangeHint
        || 'Select a School first to see the available Teacher number range.';
    }
  }

  function openTeacherCredentialsModal(school, teacherRecord) {
    let revealed = false;

    const pwdDisplay = h('div', { class: 'credential-display is-masked' }, '•'.repeat(10));
    const toggleBtn = h('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      'aria-pressed': 'false',
      'aria-label': t('action.showPassword', 'Show password'),
    }, icon('eye', { size: 16 }), h('span', null, 'Show'));

    toggleBtn.addEventListener('click', () => {
      revealed = !revealed;
      pwdDisplay.classList.toggle('is-masked', !revealed);
      pwdDisplay.textContent = revealed ? teacherRecord.pw : '•'.repeat(10);
      toggleBtn.setAttribute('aria-pressed', String(revealed));
      toggleBtn.setAttribute(
        'aria-label',
        revealed ? t('action.hidePassword', 'Hide password') : t('action.showPassword', 'Show password'),
      );
      toggleBtn.replaceChildren(
        icon(revealed ? 'eye-off' : 'eye', { size: 16 }),
        h('span', null, revealed ? 'Hide' : 'Show'),
      );
    });

    const copyIdBtn = h('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
    }, icon('copy', { size: 16 }), t('action.copyId', 'Copy ID'));

    copyIdBtn.addEventListener('click', async () => {
      const ok = await copyText(teacherRecord.id);
      toast(ok ? t('toast.copiedId', 'Copied!') : t('toast.copyFailed', 'Could not copy'), {
        type: ok ? 'success' : 'error',
      });
    });

    const copyPwdBtn = h('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
    }, icon('copy', { size: 16 }), t('action.copyPassword', 'Copy Password'));

    copyPwdBtn.addEventListener('click', async () => {
      const ok = await copyText(teacherRecord.pw);
      toast(ok ? t('toast.copiedPassword', 'Copied!') : t('toast.copyFailed', 'Could not copy'), {
        type: ok ? 'success' : 'error',
      });
    });

    const downloadTeacherBtn = h('button', {
      type: 'button',
      class: 'btn btn-primary btn-pill',
      onClick: () => {
        const filename = `${makeSafeFilenamePart(school.name)}_Teacher_${teacherRecord.num}_Credential.csv`;
        triggerCsvDownload(filename, ['Teacher ID', 'Password'], [[teacherRecord.id, teacherRecord.pw]]);
        trackEvent('teacher_credential_download', { school_id: school.id });
        toast(`Downloaded credential for ${teacherRecord.name}!`, { type: 'success' });
      },
    }, icon('download', { size: 16 }), 'Download Credential (.csv)');

    openModal({
      badge: 'Teacher Credentials',
      title: `${teacherRecord.name} Login Details`,
      size: 'md',
      className: 'gc-teacher-modal',
      content: (modalApi) => h('div', { class: 'credentials-modal-body' },
        h('div', { class: 'student-name-banner' },
          h('strong', null, teacherRecord.name),
          h('span', null, [school.name, school.district, regionLabel].filter(Boolean).join(' • '))),

        h('div', { class: 'credential-field' },
          h('label', { class: 'field-label' }, 'Teacher ID (Login Email)'),
          h('div', { class: 'credential-row' },
            h('div', { class: 'credential-display' }, teacherRecord.id),
            copyIdBtn)),

        h('div', { class: 'credential-field' },
          h('label', { class: 'field-label' }, 'Password'),
          h('div', { class: 'credential-row' },
            pwdDisplay,
            toggleBtn,
            copyPwdBtn)),

        h('div', { class: 'privacy-note', style: { marginTop: '0.25rem' } },
          icon('lock', { size: 18, cls: 'privacy-note-icon' }),
          h('span', null, 'For authorized school educators only. Keep your Teacher ID, password, and student downloads secure.')),

        h('div', { class: 'gc-modal-actions' },
          downloadTeacherBtn,
          cfg.brand.adobeExpressUrl
            ? h('a', {
              href: cfg.brand.adobeExpressUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              class: 'btn btn-secondary btn-pill',
            }, t('action.signIn', 'Sign in to Adobe Express'), icon('external', { size: 16 }))
            : null,
          h('button', {
            type: 'button',
            class: 'btn btn-ghost btn-pill gc-modal-close-action',
            onClick: () => modalApi.close('button'),
          }, t('action.close', 'Close')))),
    });
  }

  function handleTeacherLookup() {
    teacherSelect.classList.remove('is-invalid');
    teacherNumberInput.classList.remove('is-invalid');
    teacherErrorBox.hidden = true;

    if (!selectedTeacherSchool) {
      teacherSelect.classList.add('is-invalid');
      showTeacherError('Please select a school first.');
      teacherSelect.focus();
      return;
    }

    const rawVal = teacherNumberInput.value.trim();
    if (!rawVal) {
      teacherNumberInput.classList.add('is-invalid');
      showTeacherError('Please enter a Teacher number (for example: 1, 2, 3...).');
      teacherNumberInput.focus();
      return;
    }

    const num = parseTeacherNumber(rawVal);
    const min = selectedTeacherSchool.teacherMin || 1;
    const max = selectedTeacherSchool.teacherMax || selectedTeacherSchool.teacherCount || 1;
    if (num === null) {
      teacherNumberInput.classList.add('is-invalid');
      showTeacherError(`Please enter a valid number between ${min} and ${max}.`);
      teacherNumberInput.focus();
      return;
    }

    const teacherRecord = selectedTeacherSchool.teachers?.[String(num)];
    if (!teacherRecord) {
      teacherNumberInput.classList.add('is-invalid');
      showTeacherError(`Teacher ${num} was not found for ${selectedTeacherSchool.name}. Available range: ${min} – ${max}.`);
      teacherNumberInput.focus();
      return;
    }

    trackEvent('teacher_credential_lookup', { school_id: selectedTeacherSchool.id });
    openTeacherCredentialsModal(selectedTeacherSchool, teacherRecord);
  }

  teacherSelect.addEventListener('change', () => {
    const id = teacherSelect.value;
    selectedTeacherSchool = schools.find((s) => s.id === id) || null;
    teacherSelect.classList.remove('is-invalid');
    syncTeacherSection();
  });

  teacherNumberInput.addEventListener('input', () => {
    teacherNumberInput.classList.remove('is-invalid');
    syncTeacherSection();
  });

  teacherNumberInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleTeacherLookup();
    }
  });

  teacherLookupBtn.addEventListener('click', handleTeacherLookup);

  const teacherCard = h('section', {
    class: 'gc-section',
    'aria-labelledby': 'gc-teacher-heading',
  },
  buildSectionHeading(
    teacherCfg.titlePrefix || 'Teacher ',
    teacherCfg.titleAccent || 'Credentials',
    'gc-teacher-heading',
  ),
  h('div', { class: 'gc-card' },
    h('div', { class: 'gc-card-bar', 'aria-hidden': 'true' }),
    h('div', { class: 'gc-card-header' },
      h('span', { class: 'gc-card-eyebrow' }, teacherCfg.eyebrow || 'CHOOSE SCHOOL & TEACHER NUMBER'),
      teacherResetBtn),
    h('hr', { class: 'gc-divider' }),

    h('div', { class: 'gc-field-block' },
      h('label', { class: 'gc-step-label', for: 'gc-teacher-school' },
        h('span', { class: 'gc-step-badge', 'aria-hidden': 'true' }, '1'),
        h('span', null, teacherCfg.schoolLabel || 'Select School'),
        h('span', { class: 'gc-req-star', 'aria-hidden': 'true' }, '*')),
      h('div', { class: 'gc-select-wrap' },
        teacherSelect,
        icon('chevron-down', { size: 17, cls: 'gc-select-chevron' }))),

    h('hr', { class: 'gc-dashed-divider' }),

    h('div', { class: 'gc-field-block' },
      h('label', { class: 'gc-step-label', for: 'gc-teacher-number' },
        h('span', { class: 'gc-step-badge', 'aria-hidden': 'true' }, '2'),
        h('span', null, teacherCfg.numberLabel || 'Enter Teacher Number'),
        h('span', { class: 'gc-req-star', 'aria-hidden': 'true' }, '*')),
      h('div', { class: 'gc-teacher-row' },
        h('div', { class: 'gc-teacher-input-wrap' },
          h('span', { class: 'gc-teacher-prefix', 'aria-hidden': 'true' }, teacherCfg.numberPrefix || 'Teacher'),
          teacherNumberInput),
        teacherLookupBtn),
      teacherRangeHint,
      teacherErrorBox)));

  container.replaceChildren(
    h('h1', { class: 'visually-hidden' }, `${cfg.brand.appName} — Get Credentials`),
    studentCard,
    sectionDivider,
    teacherCard,
  );
  }

  loadCredentialsDataset(portalCfg.dataUrl)
    .then((dataset) => {
      if (!destroyed) renderDataset(dataset);
    })
    .catch((err) => {
      if (destroyed) return;
      console.error('[getCredentials] Failed to load dataset:', err);
      const retryBtn = h('button', {
        type: 'button',
        class: 'btn btn-primary btn-pill',
        onClick: () => window.location.reload(),
      }, icon('rotate-ccw', { size: 16 }), 'Reload Page');

      container.replaceChildren(
        h('div', { class: 'gc-error-card', role: 'alert' },
          icon('alert-circle', { size: 28, cls: 'gc-error-icon' }),
          h('h1', { class: 'gc-error-title' }, 'Unable to load credentials'),
          h('p', { class: 'gc-error-text' },
            'Please check your internet connection and reload this page to access school credentials.'),
          retryBtn),
      );
    });

  return {
    el: container,
    cleanup: () => { destroyed = true; },
  };
}
