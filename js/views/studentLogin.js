import { getActiveConfig, t } from '../config-loader.js';
import { h, debounce } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { copyText } from '../utils/clipboard.js';
import { trackEvent } from '../utils/analytics.js';
import { VideoPlayer } from '../components/VideoPlayer.js';
import { SearchableSelect } from '../components/SearchableSelect.js';
import { Skeleton } from '../components/Skeleton.js';
import { toast } from '../components/Toast.js';
import { openModal } from '../components/Modal.js';
import { credentialsService } from '../services/credentialsService.js';

export default function renderStudentLogin({ standalone = true } = {}) {
  const cfg = getActiveConfig();
  const loginCfg = cfg.student.login;
  const credsEnabled = cfg.credentials?.enabled !== false;
  const credsCfg = cfg.credentials || {};
  const copy = credsCfg.copy || {};
  const cleanups = [];

  /* --------------------------------------------------------------------------
   * 1. PAGE HEADER (standalone route only)
   * ----------------------------------------------------------------------- */
  const pageHeader = standalone
    ? h('section', { class: 'page-header' },
      loginCfg.badge ? h('span', { class: 'hero-badge' }, loginCfg.badge) : null,
      h('h1', { class: 'page-title' }, loginCfg.title || 'How to Login'),
      loginCfg.description ? h('p', { class: 'page-lead' }, loginCfg.description) : null)
    : null;

  /* --------------------------------------------------------------------------
   * 2. VIDEO WALKTHROUGH SHOWCASE (two-column card matching reference)
   * ----------------------------------------------------------------------- */
  const sectionHeading = !standalone
    ? h('div', { class: 'section-heading-wrap why-login-heading' },
      h('h2', { id: 'how-to-login-heading', class: 'section-title why-login-title' }, loginCfg.title || 'How to Login'))
    : null;

  const videoSection = h('section', {
    class: 'why-login-section',
    id: standalone ? null : 'how-to-login',
    'aria-labelledby': standalone ? 'student-video-heading' : 'how-to-login-heading',
  },
  sectionHeading,
  h('div', { class: 'why-login-card' },
    h('div', { class: 'why-login-video-wrap' },
      VideoPlayer({
        url: cfg.videos?.studentLogin || '',
        title: loginCfg.videoTitle || 'Student login tutorial',
        poster: cfg.videos?.studentLoginPoster || '',
        framed: false,
        placeholderText: loginCfg.videoPlaceholderTitle || 'Tutorial video coming soon',
        placeholderSub: loginCfg.videoPlaceholderSub || 'The step-by-step login guide will appear here shortly.',
      })),
    h('div', { class: 'why-login-copy' },
      h(standalone ? 'h2' : 'h3', { id: 'student-video-heading', class: 'why-login-lead' }, loginCfg.videoLead),
      h('p', { class: 'why-login-body' }, loginCfg.videoBody),
      cfg.brand.adobeExpressUrl
        ? h('div', { class: 'why-login-actions' },
          h('a', {
            class: 'btn btn-primary btn-pill',
            href: cfg.brand.adobeExpressUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            onClick: () => trackEvent('adobe_login_click', { location: 'student_login', section: 'student' }),
          }, loginCfg.ctaLabel || 'Go to Adobe Express Login', icon('external', { size: 16 })))
        : null)));

  /* --------------------------------------------------------------------------
   * 3. STEP-BY-STEP CREDENTIAL LOOKUP FLOW (only when credentials.enabled)
   * ----------------------------------------------------------------------- */
  let credentialsSection = null;

  if (credsEnabled) {
    let step = 1; // 1 = School, 2 = Class, 3 = Student search
    let selectedDistrict = '';
    let selectedSchool = null;
    let selectedClass = null;
    let searchMode = 'name'; // 'name' | 'roll'
    let searchReqSeq = 0;

    const stepLabels = copy.steps || ['School', 'Class', 'Find yourself'];
    const stepProgress = h('div', { class: 'step-bar-progress', style: { width: '0%' } });
    const stepNodes = stepLabels.map((label, idx) =>
      h('div', { class: 'step-node', dataset: { step: String(idx + 1) } },
        h('span', { class: 'step-bubble' }, String(idx + 1)),
        h('span', { class: 'step-label' }, label)));

    const stepBar = h('div', { class: 'step-bar', role: 'list', 'aria-label': 'Credential lookup steps' },
      stepProgress,
      ...stepNodes);

    const flowMessage = h('div', { class: 'flow-message', role: 'alert', hidden: true });
    const flowBody = h('div', { class: 'flow-content' });
    const liveStatus = h('div', { class: 'visually-hidden', role: 'status', 'aria-live': 'polite' });

    function showMessage(msg, type = 'error') {
      flowMessage.className = `flow-message is-${type}`;
      flowMessage.replaceChildren(
        icon(type === 'error' ? 'alert-circle' : 'info', { size: 18 }),
        h('span', null, msg),
      );
      flowMessage.hidden = false;
    }

    function clearMessage() {
      flowMessage.hidden = true;
      flowMessage.replaceChildren();
    }

    function syncStepBar() {
      const pct = step === 1 ? '0%' : step === 2 ? 'calc((100% - 72px) / 2)' : 'calc(100% - 72px)';
      stepProgress.style.width = pct;
      stepNodes.forEach((node, idx) => {
        const n = idx + 1;
        node.classList.toggle('is-active', n === step);
        node.classList.toggle('is-complete', n < step);
        const bubble = node.querySelector('.step-bubble');
        if (bubble) {
          if (n < step) bubble.replaceChildren(icon('check', { size: 16 }));
          else bubble.textContent = String(n);
        }
      });
    }

    function startOver() {
      selectedSchool = null;
      selectedClass = null;
      searchMode = 'name';
      step = 1;
      clearMessage();
      renderStep();
    }

    /* ----- Credentials Reveal Modal ----- */
    function openCredentialsModal(creds) {
      let masked = true;
      const maskedDots = '••••••••••••';

      openModal({
        title: copy.modalTitle || 'Your login details',
        badge: copy.modalBadge || '🔑 Login details',
        size: 'md',
        content: (modalApi) => {
          const pwdDisplay = h('div', { class: 'credential-display is-masked' }, maskedDots);

          const toggleBtn = h('button', {
            type: 'button',
            class: 'btn btn-secondary btn-sm',
            'aria-label': t('action.showPassword', 'Show password'),
            'aria-pressed': 'false',
          }, icon('eye', { size: 18 }));

          toggleBtn.addEventListener('click', () => {
            masked = !masked;
            if (masked) {
              pwdDisplay.textContent = maskedDots;
              pwdDisplay.classList.add('is-masked');
              toggleBtn.replaceChildren(icon('eye', { size: 18 }));
              toggleBtn.setAttribute('aria-label', t('action.showPassword', 'Show password'));
              toggleBtn.setAttribute('aria-pressed', 'false');
            } else {
              pwdDisplay.textContent = creds.password;
              pwdDisplay.classList.remove('is-masked');
              toggleBtn.replaceChildren(icon('eye-off', { size: 18 }));
              toggleBtn.setAttribute('aria-label', t('action.hidePassword', 'Hide password'));
              toggleBtn.setAttribute('aria-pressed', 'true');
            }
          });

          const copyIdBtn = h('button', {
            type: 'button',
            class: 'btn btn-secondary btn-sm',
          }, icon('copy', { size: 16 }), t('action.copyId', 'Copy ID'));

          copyIdBtn.addEventListener('click', async () => {
            const ok = await copyText(creds.studentId);
            toast(ok ? t('toast.copiedId', 'Copied!') : t('toast.copyFailed', 'Could not copy'), {
              type: ok ? 'success' : 'error',
            });
          });

          const copyPwdBtn = h('button', {
            type: 'button',
            class: 'btn btn-secondary btn-sm',
          }, icon('copy', { size: 16 }), t('action.copyPassword', 'Copy Password'));

          copyPwdBtn.addEventListener('click', async () => {
            const ok = await copyText(creds.password);
            toast(ok ? t('toast.copiedPassword', 'Copied!') : t('toast.copyFailed', 'Could not copy'), {
              type: ok ? 'success' : 'error',
            });
          });

          const metaParts = [
            creds.schoolName || selectedSchool?.name,
            creds.classLabel || (selectedClass ? `${selectedClass.label}${selectedClass.section ? ` - Section ${selectedClass.section}` : ''}` : ''),
            creds.rollNo ? `Roll No: ${creds.rollNo}` : '',
          ].filter(Boolean);

          return h('div', { class: 'credentials-modal-body' },
            h('div', { class: 'student-name-banner' },
              h('strong', null, creds.name || 'Student'),
              h('span', null, metaParts.join(' • '))),

            h('div', { class: 'credential-field' },
              h('label', { class: 'field-label' }, t('label.studentId', 'Student ID (Login Email)')),
              h('div', { class: 'credential-row' },
                h('div', { class: 'credential-display' }, creds.studentId),
                copyIdBtn)),

            h('div', { class: 'credential-field' },
              h('label', { class: 'field-label' }, t('label.password', 'Password')),
              h('div', { class: 'credential-row' },
                pwdDisplay,
                toggleBtn,
                copyPwdBtn)),

            credsCfg.privacyNote
              ? h('div', { class: 'privacy-note', style: { marginTop: '0.25rem' } },
                icon('lock', { size: 18, cls: 'privacy-note-icon' }),
                h('span', null, credsCfg.privacyNote))
              : null,

            h('div', { class: 'modal-actions-row' },
              cfg.brand.adobeExpressUrl
                ? h('a', {
                  href: cfg.brand.adobeExpressUrl,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  class: 'btn btn-primary btn-pill',
                }, t('action.signIn', 'Sign in to Adobe Express'), icon('external', { size: 16 }))
                : null,
              h('button', {
                type: 'button',
                class: 'btn btn-secondary btn-pill',
                onClick: () => modalApi.close('button'),
              }, t('action.close', 'Close'))));
        },
      });
    }

    async function revealStudentCredentials(student, triggerBtn) {
      clearMessage();
      if (triggerBtn) triggerBtn.disabled = true;
      liveStatus.textContent = copy.fetching || 'Fetching your login details…';

      try {
        const creds = await credentialsService.getCredentials(student.id);
        trackEvent('credential_reveal', { section: 'student' });
        openCredentialsModal(creds);
      } catch (err) {
        showMessage(err?.userMessage || copy.errorMessage || 'Could not load credentials right now.');
      } finally {
        if (triggerBtn) triggerBtn.disabled = false;
      }
    }

    /* ----- Step 1: Select School ----- */
    let activeSchoolSelect = null;
    function renderStep1() {
      if (activeSchoolSelect) {
        activeSchoolSelect.destroy();
        activeSchoolSelect = null;
      }

      const districtWrap = h('div', { class: 'district-filter', hidden: true });
      const schoolSelect = SearchableSelect({
        label: copy.schoolLabel || 'School',
        placeholder: copy.schoolPlaceholder || 'Type your school name or code…',
        hint: copy.schoolHelp || 'Type your school name. Use ↑ ↓ and Enter to choose.',
        emptyText: copy.schoolEmpty || 'No school found.',
        debounceMs: credsCfg.search?.debounceMs ?? 250,
        maxResults: credsCfg.search?.maxResults ?? 50,
        minChars: 0,
        async fetchOptions(query) {
          clearMessage();
          const schools = await credentialsService.getSchools({ query, district: selectedDistrict });
          return schools.map((s) => ({
            value: s.id,
            label: s.name,
            meta: [s.district, s.block, s.code].filter(Boolean).join(' • '),
            data: s,
          }));
        },
        onSelect(option) {
          selectedSchool = option.data;
          selectedClass = null;
          step = 2;
          clearMessage();
          renderStep();
        },
      });
      activeSchoolSelect = schoolSelect;
      cleanups.push(() => schoolSelect.destroy());

      // Populate dynamic district filter chips if schools span multiple districts
      credentialsService.getSchools('').then((allSchools) => {
        const districts = [...new Set(allSchools.map((s) => s.district).filter(Boolean))];
        if (districts.length < 2) return;

        const chipBtns = [];
        const chipRow = h('div', { class: 'district-chips', role: 'group', 'aria-label': copy.districtLabel || 'District' });
        const options = [{ value: '', label: copy.allDistricts || 'All districts' }, ...districts.map((d) => ({ value: d, label: d }))];

        options.forEach((opt) => {
          const btn = h('button', {
            type: 'button',
            class: `district-chip ${selectedDistrict === opt.value ? 'is-active' : ''}`,
            'aria-pressed': String(selectedDistrict === opt.value),
          }, opt.label);
          btn.addEventListener('click', () => {
            selectedDistrict = opt.value;
            chipBtns.forEach((b) => {
              const active = b === btn;
              b.classList.toggle('is-active', active);
              b.setAttribute('aria-pressed', String(active));
            });
            schoolSelect.refresh();
          });
          chipBtns.push(btn);
          chipRow.append(btn);
        });

        districtWrap.replaceChildren(
          h('span', { class: 'field-label' }, copy.districtLabel || 'District'),
          chipRow,
        );
        districtWrap.hidden = false;
      }).catch(() => {});

      const panel = h('div', { class: 'flow-step-panel' },
        h('div', { class: 'flow-step-header' },
          h('h3', { class: 'flow-step-title' }, copy.schoolTitle || 'Select your school'),
          h('p', { class: 'flow-step-help' }, copy.schoolHelp || '')),
        districtWrap,
        schoolSelect.el);

      flowBody.replaceChildren(panel);
    }

    /* ----- Step 2: Select Class & Section ----- */
    async function renderStep2() {
      const breadcrumb = h('div', { class: 'selected-breadcrumb' },
        icon('school', { size: 15 }),
        h('span', null, selectedSchool.name));

      const gridHost = h('div', null, Skeleton({ variant: 'row', count: 3, label: 'Loading classes…' }));

      const controls = h('div', { class: 'flow-controls' },
        h('button', {
          type: 'button',
          class: 'btn btn-secondary btn-pill',
          onClick: () => { step = 1; clearMessage(); renderStep(); },
        }, icon('arrow-left', { size: 16 }), t('action.back', 'Back')),
        h('button', {
          type: 'button',
          class: 'btn btn-ghost btn-pill',
          onClick: startOver,
        }, icon('rotate-ccw', { size: 16 }), t('action.startOver', 'Start over')));

      const panel = h('div', { class: 'flow-step-panel' },
        breadcrumb,
        h('div', { class: 'flow-step-header' },
          h('h3', { class: 'flow-step-title' }, copy.classTitle || 'Select your class'),
          h('p', { class: 'flow-step-help' }, copy.classHelp || '')),
        gridHost,
        controls);

      flowBody.replaceChildren(panel);

      try {
        const classes = await credentialsService.getClasses(selectedSchool.id);
        if (step !== 2) return;

        if (!classes.length) {
          gridHost.replaceChildren(
            h('div', { class: 'empty-state' },
              icon('info', { size: 24 }),
              h('p', null, copy.classEmpty || 'No classes found for this school.')));
          return;
        }

        const grid = h('div', { class: 'class-grid' },
          ...classes.map((cls) => h('button', {
            type: 'button',
            class: 'class-btn',
            onClick: () => {
              selectedClass = cls;
              step = 3;
              clearMessage();
              renderStep();
            },
          },
          h('span', null, cls.label),
          cls.section ? h('small', null, `Section ${cls.section}`) : null)));

        gridHost.replaceChildren(grid);
        liveStatus.textContent = `${classes.length} classes available.`;
      } catch (err) {
        if (step !== 2) return;
        showMessage(err?.userMessage || copy.errorMessage || 'Could not load classes.');
        gridHost.replaceChildren();
      }
    }

    /* ----- Step 3: Find Yourself (Type-Ahead Name or Roll / Admission No) ----- */
    function renderStep3() {
      const classText = `${selectedClass.label}${selectedClass.section ? ` - Section ${selectedClass.section}` : ''}`;
      const breadcrumb = h('div', { class: 'selected-breadcrumb' },
        icon('school', { size: 15 }),
        h('span', null, `${selectedSchool.name} • ${classText}`));

      const nameTabBtn = h('button', {
        type: 'button',
        role: 'tab',
        class: `search-tab-btn ${searchMode === 'name' ? 'is-active' : ''}`,
        'aria-selected': String(searchMode === 'name'),
      }, copy.nameTab || 'Search by name');

      const rollTabBtn = h('button', {
        type: 'button',
        role: 'tab',
        class: `search-tab-btn ${searchMode === 'roll' ? 'is-active' : ''}`,
        'aria-selected': String(searchMode === 'roll'),
      }, copy.rollTab || 'Roll / Admission No');

      const tabs = h('div', { class: 'search-tabs', role: 'tablist' }, nameTabBtn, rollTabBtn);
      const searchPanelHost = h('div', { class: 'search-mode-host' });
      const resultsHost = h('div', { class: 'student-results-host', 'aria-live': 'polite' });

      const minChars = credsCfg.search?.minNameChars ?? 2;
      const debounceMs = credsCfg.search?.debounceMs ?? 250;

      function renderStudentList(students) {
        if (!students.length) {
          resultsHost.replaceChildren(
            h('div', { class: 'empty-state' },
              icon('search', { size: 22 }),
              h('p', null, copy.studentEmpty || 'No student found.')));
          return;
        }

        const listEl = h('div', { class: 'student-results-list' },
          ...students.map((stu) => {
            const btn = h('button', {
              type: 'button',
              class: 'student-item',
            },
            h('span', { class: 'student-item-info' },
              h('span', { class: 'student-item-name' }, stu.name),
              h('span', { class: 'student-item-meta' },
                [stu.rollNo ? `Roll No: ${stu.rollNo}` : '', stu.admissionNo ? `Admission No: ${stu.admissionNo}` : '']
                  .filter(Boolean).join(' • '))),
            h('span', { class: 'student-item-cta' },
              t('label.viewLogin', 'View login'),
              icon('arrow-right', { size: 16 })));

            btn.addEventListener('click', () => revealStudentCredentials(stu, btn));
            return btn;
          }));

        resultsHost.replaceChildren(listEl);
        liveStatus.textContent = `${students.length} matching student${students.length === 1 ? '' : 's'} found.`;
      }

      async function executeStudentSearch(query) {
        const mySeq = ++searchReqSeq;
        clearMessage();
        resultsHost.replaceChildren(Skeleton({ variant: 'row', count: 3, label: 'Searching students…' }));
        try {
          const students = await credentialsService.getStudents(selectedSchool.id, selectedClass.id, query);
          if (mySeq !== searchReqSeq || step !== 3) return;
          renderStudentList(students);
        } catch (err) {
          if (mySeq !== searchReqSeq || step !== 3) return;
          resultsHost.replaceChildren();
          showMessage(err?.userMessage || copy.errorMessage || 'Could not search students.');
        }
      }

      const debouncedNameSearch = debounce((q) => executeStudentSearch(q), debounceMs);
      cleanups.push(() => debouncedNameSearch.cancel());

      function renderSearchMode() {
        clearMessage();
        resultsHost.replaceChildren();
        nameTabBtn.classList.toggle('is-active', searchMode === 'name');
        nameTabBtn.setAttribute('aria-selected', String(searchMode === 'name'));
        rollTabBtn.classList.toggle('is-active', searchMode === 'roll');
        rollTabBtn.setAttribute('aria-selected', String(searchMode === 'roll'));

        if (searchMode === 'name') {
          const nameInput = h('input', {
            id: 'student-name-search',
            type: 'text',
            class: 'ss-input',
            placeholder: copy.namePlaceholder || 'Start typing your name…',
            autocomplete: 'off',
            spellcheck: 'false',
          });
          const clearBtn = h('button', {
            type: 'button',
            class: 'ss-clear',
            'aria-label': 'Clear name search',
            hidden: true,
          }, icon('x', { size: 18 }));

          nameInput.addEventListener('input', () => {
            const q = nameInput.value.trim();
            clearBtn.hidden = !nameInput.value;
            clearMessage();
            if (q.length < minChars) {
              debouncedNameSearch.cancel();
              resultsHost.replaceChildren(
                q.length > 0
                  ? h('p', { class: 'field-hint' }, copy.nameMinChars || `Type at least ${minChars} letters.`)
                  : null,
              );
              return;
            }
            resultsHost.replaceChildren(Skeleton({ variant: 'row', count: 2, label: 'Searching students…' }));
            debouncedNameSearch(q);
          });

          clearBtn.addEventListener('click', () => {
            nameInput.value = '';
            clearBtn.hidden = true;
            debouncedNameSearch.cancel();
            resultsHost.replaceChildren();
            nameInput.focus();
          });

          searchPanelHost.replaceChildren(
            h('label', { class: 'field-label', for: 'student-name-search' }, copy.nameLabel || 'Your name'),
            h('div', { class: 'ss-control' }, icon('user', { size: 20, cls: 'ss-icon' }), nameInput, clearBtn),
            h('p', { class: 'field-hint' }, copy.nameMinChars || `Type at least ${minChars} letters of your name.`));

          requestAnimationFrame(() => nameInput.focus({ preventScroll: true }));
        } else {
          const rollInput = h('input', {
            id: 'student-roll-search',
            type: 'text',
            class: 'ss-input',
            placeholder: copy.rollPlaceholder || 'e.g. 1 or SCH1-6A-01',
            autocomplete: 'off',
            spellcheck: 'false',
          });

          const doRollSearch = () => {
            const q = rollInput.value.trim();
            if (!q) {
              showMessage(copy.rollRequired || 'Please enter your Roll No or Admission No.');
              rollInput.focus();
              return;
            }
            executeStudentSearch(q);
          };

          rollInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              doRollSearch();
            }
          });
          rollInput.addEventListener('input', clearMessage);

          const findBtn = h('button', {
            type: 'button',
            class: 'btn btn-primary btn-pill',
            onClick: doRollSearch,
          }, icon('search', { size: 16 }), copy.findButton || 'Find me');

          searchPanelHost.replaceChildren(
            h('label', { class: 'field-label', for: 'student-roll-search' }, copy.rollLabel || 'Roll No or Admission No'),
            h('div', { class: 'roll-search-row' },
              h('div', { class: 'ss-control' }, icon('key', { size: 18, cls: 'ss-icon' }), rollInput),
              findBtn));

          requestAnimationFrame(() => rollInput.focus({ preventScroll: true }));
        }
      }

      nameTabBtn.addEventListener('click', () => {
        if (searchMode !== 'name') { searchMode = 'name'; renderSearchMode(); }
      });
      rollTabBtn.addEventListener('click', () => {
        if (searchMode !== 'roll') { searchMode = 'roll'; renderSearchMode(); }
      });

      const controls = h('div', { class: 'flow-controls' },
        h('button', {
          type: 'button',
          class: 'btn btn-secondary btn-pill',
          onClick: () => { step = 2; clearMessage(); renderStep(); },
        }, icon('arrow-left', { size: 16 }), t('action.back', 'Back')),
        h('button', {
          type: 'button',
          class: 'btn btn-ghost btn-pill',
          onClick: startOver,
        }, icon('rotate-ccw', { size: 16 }), t('action.startOver', 'Start over')));

      const panel = h('div', { class: 'flow-step-panel' },
        breadcrumb,
        h('div', { class: 'flow-step-header' },
          h('h3', { class: 'flow-step-title' }, copy.findTitle || 'Find yourself'),
          h('p', { class: 'flow-step-help' }, copy.findHelp || '')),
        tabs,
        searchPanelHost,
        resultsHost,
        controls);

      flowBody.replaceChildren(panel);
      renderSearchMode();
    }

    function renderStep() {
      syncStepBar();
      if (step === 1) renderStep1();
      else if (step === 2) renderStep2();
      else renderStep3();
    }

    renderStep();

    credentialsSection = h('section', { class: 'credentials-flow', 'aria-labelledby': 'creds-heading' },
      h('div', { class: 'credentials-card' },
        h('div', { class: 'credentials-card-head' },
          h('h2', { id: 'creds-heading', class: 'section-title' }, copy.heading || 'Get your login details'),
          copy.sub ? h('p', { class: 'section-desc', style: { marginBottom: 0 } }, copy.sub) : null),
        stepBar,
        flowMessage,
        flowBody,
        liveStatus,
        credsCfg.privacyNote
          ? h('div', { class: 'privacy-note' },
            icon('lock', { size: 18, cls: 'privacy-note-icon' }),
            h('span', null, credsCfg.privacyNote))
          : null));
  }

  /* --------------------------------------------------------------------------
   * 4. EDITABLE "STEPS TO LOG IN" LIST (standalone page, or when no video URL)
   * ----------------------------------------------------------------------- */
  const steps = Array.isArray(cfg.loginSteps?.student) ? cfg.loginSteps.student : [];
  const showSteps = steps.length > 0 && (standalone || !cfg.videos?.studentLogin);
  const stepsSection = showSteps
    ? h('section', { class: 'section-card', 'aria-labelledby': 'student-steps-heading' },
      h('div', { class: 'section-heading-wrap', style: { marginBottom: '1rem' } },
        h('h2', { id: 'student-steps-heading', class: 'section-title' }, loginCfg.stepsHeading || 'Steps to log in'),
        loginCfg.stepsSub ? h('p', { class: 'section-desc', style: { marginBottom: 0 } }, loginCfg.stepsSub) : null),
      h('ol', { class: 'steps-list' },
        ...steps.map((st, idx) =>
          h('li', { class: 'step-item' },
            h('span', { class: 'step-num', 'aria-hidden': 'true' }, String(idx + 1)),
            h('div', null,
              h('strong', null, st.title),
              h('p', null, st.text))))))
    : null;

  const el = h('div', { class: `student-login-view ${standalone ? '' : 'is-embedded'}`.trim() },
    pageHeader,
    videoSection,
    credentialsSection,
    stepsSection);

  return {
    el,
    destroy() {
      cleanups.forEach((fn) => { try { fn(); } catch {} });
    },
  };
}
