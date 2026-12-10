/**
 * ============================================================================
 *  TENANT CONFIGURATION TEMPLATE
 * ============================================================================
 *  How to create a new deployment:
 *    1. Copy this file to /config/tenants/<your-slug>.js
 *    2. Add your images/QR codes/logo under /assets/tenants/<your-slug>/
 *    3. Replace every placeholder value below with your region or org details
 *    4. Set `export const ACTIVE_TENANT = '<your-slug>';` in /config/active.js
 *       (or preview live via ?tenant=<your-slug> in the URL).
 *
 *  All UI text, links, thumbnails, videos, QR codes, theme overrides,
 *  section visibility and credential settings are driven from this file.
 * ============================================================================
 */

export default {
  /* --------------------------------------------------------------------------
   * 1. BRAND & METADATA
   * ----------------------------------------------------------------------- */
  brand: {
    /** Full portal title used in navbar, drawer, footer, <title>, and OG tags.
     *  Tip: Include " X " to highlight the X in the primary brand colour. */
    appName: 'Your Region X Adobe Express for Education',

    /** Shorter label for PWA home screen and tight spaces. */
    shortName: 'Your Region X Adobe Express',

    /** Short tagline displayed in the hero banner. */
    tagline: 'Empowering students and educators with next-generation digital creativity.',

    /** Meta description for search engines and link previews. */
    description:
      'Help for students and teachers: find your Adobe Express login, explore creative activities, train with CPD and download the app.',

    /** Path to brand logo shown beside the name in the navbar and footer. */
    logo: 'assets/tenants/sample/logo.svg',
    logoLabel: 'Portal logo',
    /** Set false to display text-only brand wordmark in the sticky navbar. */
    showHeaderLogo: true,
    /** Set false to hide the logo icon in the footer. */
    showFooterLogo: true,

    /** Path to browser tab favicon (SVG or PNG). */
    favicon: 'assets/tenants/sample/favicon.svg',

    /** Path to Apple touch icon (optional; falls back to favicon). */
    appleTouchIcon: 'assets/tenants/sample/favicon.svg',

    /** Path to Open Graph / social preview image (1200x630 recommended). */
    ogImage: 'assets/tenants/sample/og-image.svg',

    /** Region or organisation name shown in hero pills and copy. */
    regionName: 'Your Region',

    /** Optional sub-caption or coordinates shown in the hero region pill. */
    regionMeta: 'Education Portal',

    /** Set false to hide the dark location/coordinates capsule inside the hero banner. */
    showRegionPill: true,

    /** Optional right-column hero artwork/illustration (leave '' if using heroBackdropImage). */
    heroImage: 'assets/tenants/sample/hero-artwork.svg',
    heroImageAlt: 'Creative education portal illustration',
    /** Optional full-bleed wide hero banner backdrop image (e.g. 16:9 illustration). */
    heroBackdropImage: '',
    /** Optional floating callout labels pinned around a regional map heroImage. */
    heroMapLabels: [],

    /** Optional soft ambient page background image (leave '' for default pastel wash). */
    backgroundImage: '',

    /** Primary Adobe Express web app sign-in link used on login buttons. */
    adobeExpressUrl: 'https://new.express.adobe.com/',

    /** Footer tagline shown above the legal line. */
    footerText: 'Bringing Adobe Express creativity to every student and teacher in Your Region.',

    /** Optional trademark / legal footnote in footer. */
    legalText: 'Adobe and Adobe Express are trademarks of Adobe.',

    /** Optional support contact links shown in the footer (leave '' to hide). */
    supportEmail: '',
    supportPhone: '',
  },

  /* --------------------------------------------------------------------------
   * 2. THEME OVERRIDES (OPTIONAL)
   *    Leave empty `{}` to use the exact default reference design tokens.
   *    Any key set here overrides the corresponding CSS custom property on :root.
   * ----------------------------------------------------------------------- */
  theme: {
    // preset: 'antigravity-light', // Optional: enables Airy Antigravity glassmorphism, Space Grotesk/JetBrains Mono, 12px hover lift & parallax
    // primary: '#eb1000',          // --color-primary (also auto-derives hover/deep/soft shades)
    // primaryHover: '#ff3b30',     // --color-primary-hover
    // primaryDeep: '#c40d00',      // --color-primary-deep
    // accent: '#5448ff',           // --color-accent (also auto-derives hover/soft shades)
    // accentHover: '#4336e6',      // --color-accent-hover
    // bgMain: '#f8fafc',           // --color-bg-main
    // surface: '#ffffff',          // --color-surface
    // surfaceSunken: '#f1f5f9',    // --color-surface-sunken
    // textPrimary: '#0f172a',      // --color-text-primary
    // textSecondary: '#334155',    // --color-text-secondary
    // radiusMd: '10px',            // --radius-md
    // radiusLg: '16px',            // --radius-lg
    // radiusXl: '24px',            // --radius-xl
    // fontHeading: "'Inter', sans-serif", // --font-heading
    // fontBody: "'Inter', sans-serif",    // --font-body
  },

  /* --------------------------------------------------------------------------
   * 3. SECTIONS, NAVBAR & OPTIONAL YOUTUBE PROMO
   *    Turn entire audiences (student / educator) or individual nav items on/off.
   *    Navbar, hero CTAs, home cards, mobile drawer, bottom tab bar and router
   *    all adapt automatically; visiting a disabled route redirects cleanly.
   * ----------------------------------------------------------------------- */
  layout: {
    /** 'pages' = multi-page view with quick-action cards; 'scroller' = continuous vertical scroller per audience. */
    mode: 'pages',
  },

  navbar: {
    /** Set false to hide desktop nav link buttons (keep brand + YouTube + Student/Educator switch). */
    showDesktopLinks: true,
  },

  footer: {
    /** Set true for a compact single-line brand-only footer (no tagline, links, or legal footnote). */
    minimal: false,
  },

  youtubePromo: {
    /** Set true to display the navbar YouTube button, timed arrival tooltip, and arrival spotlight modal. */
    enabled: false,
    showArrivalModal: true,
    delayMs: 450,
    calloutDurationMs: 4000,
    channelUrl: '',
    channelName: '',
    channelHandle: '',
    buttonLabel: 'YouTube Tutorials',
    calloutText: 'Subscribe on YouTube to explore Adobe Express independently.',
    pillLabel: 'YOUTUBE CHANNEL',
    heading: 'Explore Adobe Express Independently!',
    description: 'Subscribe to our YouTube channel for Adobe Express tutorials, AI design tips, and live learning sessions for students & teachers.',
    chips: ['🎬 Quick Tutorials', '✨ AI Creativity Tips', '📡 Live Sessions'],
    subscribeLabel: 'Subscribe on YouTube',
    skipLabel: 'Continue to Portal →',
  },

  sections: {
    student: {
      enabled: true,
      label: 'Student',
      groupLabel: 'For Students',
      nav: {
        login: { enabled: true, label: 'How to Login', short: 'Login' },
        activities: { enabled: true, label: 'Student Activities', short: 'Activities' },
        app: { enabled: true, label: 'Download the App', short: 'Get App' },
      },
    },
    educator: {
      enabled: true,
      label: 'Educator',
      groupLabel: 'For Educators',
      nav: {
        login: { enabled: true, label: 'Teacher Login', short: 'Login' },
        cpd: { enabled: true, label: 'Teacher Training / CPD', short: 'CPD' },
        app: { enabled: true, label: 'Download the App', short: 'Get App' },
      },
    },
  },

  /* --------------------------------------------------------------------------
   * 4. VIDEO URLS
   *    Leave '' to display the polished "Tutorial video coming soon" slot.
   *    Supported URLs:
   *      - YouTube (watch?v=, youtu.be/, shorts/, embed/)
   *      - Google Drive (drive.google.com/file/d/<id>/view)
   *      - Vimeo (vimeo.com/<id>)
   *      - Direct video files (.mp4, .webm, .ogg)
   * ----------------------------------------------------------------------- */
  videos: {
    studentLogin: '',
    studentLoginPoster: 'assets/tenants/sample/thumb-student-login.svg',
    studentApp: '',      // '' falls back to studentLogin
    educatorLogin: '',
    educatorLoginPoster: 'assets/tenants/sample/thumb-educator-login.svg',
    educatorCpd: '',
    educatorApp: '',     // '' falls back to educatorLogin
  },

  /* --------------------------------------------------------------------------
   * 5. STUDENT COPY BLOCKS
   * ----------------------------------------------------------------------- */
  student: {
    home: {
      badge: '🎓 For Students',
      /** Leave '' to inherit brand.appName automatically. */
      title: '',
      subtitle:
        'Design posters, make videos and build presentations with Adobe Express. Find your login details, explore creative activities and get the app, all in one place.',
      /** Leave '' to use the first / second enabled nav item labels automatically. */
      primaryCtaLabel: '',
      secondaryCtaLabel: '',
      bottomLoginLabel: 'Login to Adobe Express →',
      quickTitle: 'What would you like to do?',
      quickSubtitle: 'Pick a starting point below to begin creating with Adobe Express.',
      quickActions: {
        login: {
          emoji: '🔑',
          /** Leave title '' to use sections.student.nav.login.label automatically. */
          title: '',
          description: 'Watch the tutorial and look up your Student ID and password.',
          accent: 'red',
          cta: 'Get started',
        },
        activities: {
          emoji: '🎨',
          title: '',
          description: 'Explore creative activities, learning challenges and guided tasks.',
          accent: 'indigo',
          cta: 'Explore',
        },
        app: {
          emoji: '📲',
          title: '',
          description: 'Get Adobe Express on your Android phone or iPhone.',
          accent: 'teal',
          cta: 'Get the app',
        },
      },
    },

    login: {
      badge: 'Step-by-step guide',
      title: 'How to Login',
      description: 'Watch the quick walkthrough, review the login steps, or look up your school Student ID and password below.',
      videoLead: 'Sign in to Adobe Express in under two minutes using your school Student ID.',
      videoBody:
        'Watch this quick walkthrough to see how to sign in to Adobe Express on your school computer, Chromebook, tablet or phone.',
      videoTitle: 'Student Login Tutorial — Adobe Express for Education',
      videoPlaceholderTitle: 'Tutorial video coming soon',
      videoPlaceholderSub: 'The step-by-step student login walkthrough will appear here shortly.',
      ctaLabel: 'Go to Adobe Express Login',
      stepsHeading: 'Steps to log in',
      stepsSub: 'Follow these quick steps on any browser or mobile device.',
    },

    activities: {
      badge: 'Learn by creating',
      title: 'Student Activities',
      description: 'Explore curated creative challenges, weekly design projects and digital storytelling portals built for Adobe Express.',
      emptyMessage: 'Activities are being updated. Please check back soon!',
    },

    app: {
      pageTitle: 'Download the App',
    },
  },

  /* --------------------------------------------------------------------------
   * 6. EDUCATOR COPY BLOCKS
   * ----------------------------------------------------------------------- */
  educator: {
    home: {
      badge: '👩‍🏫 For Educators',
      /** Leave '' to inherit brand.appName automatically. */
      title: '',
      subtitle:
        'Everything teachers need to sign in, build skills with CPD training and bring Adobe Express creativity into every classroom.',
      /** Leave '' to use the first / second enabled nav item labels automatically. */
      primaryCtaLabel: '',
      secondaryCtaLabel: '',
      bottomLoginLabel: 'Open Adobe Express Web →',
      quickTitle: 'Get started',
      quickSubtitle: 'Access educator guides, certified CPD modules and mobile downloads.',
      quickActions: {
        login: {
          emoji: '🔐',
          title: '',
          description: 'Watch the sign-in guide and follow the step-by-step instructions.',
          accent: 'red',
          cta: 'Sign in help',
        },
        cpd: {
          emoji: '📚',
          title: '',
          description: 'Build digital pedagogy skills and earn professional development recognition.',
          accent: 'indigo',
          cta: 'Start training',
        },
        app: {
          emoji: '📲',
          title: '',
          description: 'Get Adobe Express on your Android phone or iPhone.',
          accent: 'teal',
          cta: 'Get the app',
        },
      },
    },

    login: {
      badge: 'For teachers',
      title: 'Teacher Login',
      description: 'Watch the quick walkthrough and follow the steps to sign in to your Adobe Express for Education account.',
      videoLead: 'Bring creative digital learning into every classroom.',
      videoBody:
        'Follow this quick walkthrough to sign in with your official school educator account and unlock ready-to-use lesson templates, classroom activities and classroom-safe generative AI tools.',
      videoTitle: 'Teacher Login Tutorial — Adobe Express for Education',
      videoPlaceholderTitle: 'Tutorial video coming soon',
      videoPlaceholderSub: 'The step-by-step teacher sign-in video will appear here shortly.',
      ctaLabel: 'Go to Adobe Express Login',
      stepsHeading: 'Steps to log in',
      stepsSub: 'Takes about two minutes.',
      helpNote: 'Trouble signing in? Contact your school coordinator or programme help desk.',
    },

    cpd: {
      badge: 'Professional development',
      title: 'Teacher Training / CPD',
      description: 'Build your digital creativity skills through self-paced courses, guided lessons and certified teacher training portals.',
      videoHeading: 'Teacher tutorial',
      videoSub: 'An introduction to teaching with Adobe Express.',
      videoTitle: 'Teacher CPD Overview Video',
      videoLabel: '🎬 Educator Overview',
      videoBadge: 'Must Watch',
      videoPlaceholderTitle: 'Tutorial video coming soon',
      videoPlaceholderSub: 'An educator training walkthrough will appear here shortly.',
      cardsHeading: 'CPD & Training Portals',
      cardsSub: 'Self-paced courses and teacher resources you can access anytime.',
      emptyMessage: 'Training portals will be published here soon.',
    },

    app: {
      pageTitle: 'Download the App',
    },
  },

  /* --------------------------------------------------------------------------
   * 7. PORTALS (ContentCard arrays per section)
   *    Add any number of cards with any titles, links (query strings allowed),
   *    thumbnails, badges ('red' | 'blue' | 'teal' | 'amber') and tags.
   * ----------------------------------------------------------------------- */
  portals: {
    studentActivities: [
      {
        title: 'Activity Implementation Plan Portal',
        description:
          'Explore self-paced weekly creative challenges, grade-wise design activities and project guides built for Adobe Express.',
        thumbnail: 'assets/tenants/sample/thumb-activities.svg',
        thumbnailAlt: 'Student creative activities portal preview',
        link: 'https://express.adobe.com/education?source=sample-activities',
        buttonLabel: 'Open Activities Portal',
        badge: 'Featured Portal',
        badgeVariant: 'red',
        tags: [
          '⭐ Weekly Challenges',
          '🎨 Posters & Infographics',
          '🎬 Digital Storytelling',
        ],
      },
    ],
    educatorCpd: [
      {
        title: 'Educator CPD Foundation Program',
        description:
          'A structured, self-paced professional development programme helping teachers integrate digital creativity into classrooms with guided modules and certification.',
        thumbnail: 'assets/tenants/sample/thumb-cpd.svg',
        thumbnailAlt: 'Educator CPD portal preview',
        link: 'https://express.adobe.com/education?source=sample-cpd',
        buttonLabel: 'Open CPD Portal',
        badge: 'For Teachers',
        badgeVariant: 'blue',
        tags: [
          '🛡️ Official CPD Track',
          '⚡ Digital Pedagogy',
          '📜 Certificate on Completion',
        ],
      },
    ],
  },

  /* --------------------------------------------------------------------------
   * 8. DOWNLOAD THE APP (per audience — one shared AppDownload component)
   * ----------------------------------------------------------------------- */
  appDownload: {
    student: {
      badge: 'Empowering Digital Creativity',
      heading: 'Create Amazing School Work With Adobe Express',
      paragraph:
        'Adobe Express for Education gives students access to classroom-safe creative tools, poster and presentation templates, video editing and design worksheets. Download the app to create anywhere.',
      playStoreUrl: 'https://play.google.com/store/apps/details?id=com.adobe.spark.post',
      appStoreUrl: 'https://apps.apple.com/app/adobe-express-ai-photo-video/id1051937863',
      playStorePrefix: 'Get it on',
      playStoreLabel: 'Google Play',
      appStorePrefix: 'Download on the',
      appStoreLabel: 'App Store',
      qrTitle: 'Scan to Download App',
      qrText: 'Point your phone camera at a code to open the store.',
      qrHint: 'Tap a code to enlarge it',
      qrAndroid: {
        label: 'Android QR',
        src: 'assets/tenants/sample/qr-android.svg',
        alt: 'QR code to download Adobe Express on Google Play',
      },
      qrIos: {
        label: 'iOS QR',
        src: 'assets/tenants/sample/qr-ios.svg',
        alt: 'QR code to download Adobe Express on the App Store',
      },
      loginHelpTitle: 'Need login help?',
      loginHelpText: 'Watch our step-by-step video guide to sign in easily with your Student ID.',
      loginHelpButton: 'Watch Login Tutorial Video',
      loginHelpModalTitle: 'Student login tutorial',
      loginHelpVideo: '', // '' automatically reuses videos.studentApp || videos.studentLogin
    },

    educator: {
      badge: 'Create & Teach Anywhere',
      heading: 'Create Beautiful Classroom Work With Adobe Express',
      paragraph:
        'Adobe Express for Education gives teachers ready-to-use lesson templates, classroom worksheets, infographics, videos and classroom-safe AI tools right on mobile and tablet.',
      playStoreUrl: 'https://play.google.com/store/apps/details?id=com.adobe.spark.post',
      appStoreUrl: 'https://apps.apple.com/app/adobe-express-ai-photo-video/id1051937863',
      playStorePrefix: 'Get it on',
      playStoreLabel: 'Google Play',
      appStorePrefix: 'Download on the',
      appStoreLabel: 'App Store',
      qrTitle: 'Scan to Download App',
      qrText: 'Point your phone camera at a code to open the store.',
      qrHint: 'Tap a code to enlarge it',
      qrAndroid: {
        label: 'Android QR',
        src: 'assets/tenants/sample/qr-android.svg',
        alt: 'QR code to download Adobe Express on Google Play',
      },
      qrIos: {
        label: 'iOS QR',
        src: 'assets/tenants/sample/qr-ios.svg',
        alt: 'QR code to download Adobe Express on the App Store',
      },
      loginHelpTitle: 'Need teacher login help?',
      loginHelpText: 'Watch our quick guide to sign in with your educator account.',
      loginHelpButton: 'Watch Login Tutorial Video',
      loginHelpModalTitle: 'Teacher login tutorial',
      loginHelpVideo: '', // '' automatically reuses videos.educatorApp || videos.educatorLogin
    },
  },

  /* --------------------------------------------------------------------------
   * 9. EDITABLE "STEPS TO LOG IN" LISTS (per audience)
   * ----------------------------------------------------------------------- */
  loginSteps: {
    student: [
      {
        title: 'Find your Student ID & password',
        text: 'Use the credential lookup below or ask your class teacher for your official school login details.',
      },
      {
        title: 'Open Adobe Express',
        text: 'Visit new.express.adobe.com in your browser, or open the Adobe Express app on your phone or tablet.',
      },
      {
        title: 'Select “Log in”',
        text: 'Tap Log in and enter your full Student ID email address.',
      },
      {
        title: 'Pick School Account',
        text: 'If prompted, choose “Company or School Account” instead of “Personal Account”.',
      },
      {
        title: 'Enter your password',
        text: 'Type or paste your student password carefully, then tap Continue.',
      },
      {
        title: 'Start creating',
        text: 'You are in! Choose a template or open your assigned classroom activity.',
      },
    ],
    educator: [
      {
        title: 'Open Adobe Express',
        text: 'Go to new.express.adobe.com in your browser, or open the Adobe Express app on your device.',
      },
      {
        title: 'Tap “Log in”',
        text: 'Choose Log in, then select “Continue with email”.',
      },
      {
        title: 'Enter your school email',
        text: 'Use the official teacher email ID registered for your school or programme.',
      },
      {
        title: 'Choose your school account',
        text: 'If asked, pick “Company or School Account” rather than “Personal Account”.',
      },
      {
        title: 'Enter your password',
        text: 'Use the password provided by your school coordinator. Update it if prompted on first login.',
      },
      {
        title: 'Start creating',
        text: 'You are in! Explore education templates and set up your first classroom activity.',
      },
    ],
  },

  /* --------------------------------------------------------------------------
   * 10. CREDENTIAL LOOKUP SETTINGS
   *     Set `enabled: false` to hide the credential lookup completely
   *     (the Student Login page will show only the tutorial video and steps).
   * ----------------------------------------------------------------------- */
  credentials: {
    enabled: true,
    /** 'mock' reads /data/mock/*.json; 'sheets' calls your Apps Script endpoint. */
    dataSource: 'mock',
    mockUrls: {
      schools: 'data/mock/schools.json',
      students: 'data/mock/students.json',
      latencyMs: [120, 280],
    },
    /** Paste your deployed Google Apps Script Web App /exec URL when dataSource === 'sheets'. */
    sheetsEndpoint: '',
    timeoutMs: 15000,
    rateLimit: {
      max: 10,
      windowMinutes: 10,
      searchMax: 60,
      searchWindowMinutes: 10,
      message:
        'For your safety, login details can only be looked up {max} times in {window} minutes. Please try again in {retry}.',
      searchMessage: 'Too many searches in a short time. Please wait {retry} and try again.',
    },
    search: {
      debounceMs: 250,
      minNameChars: 2,
      maxResults: 50,
    },
    privacyNote: 'Your login details are strictly for your personal school use. Do not share your password with anyone.',
    copy: {
      heading: 'Get your login details',
      sub: 'Find your Student ID and password in three quick steps.',
      steps: ['School', 'Class', 'Find yourself'],
      districtLabel: 'District / Zone',
      allDistricts: 'All districts',
      schoolTitle: 'Select your school',
      schoolLabel: 'School',
      schoolPlaceholder: 'Type your school name, town or code (e.g. Sample High School)…',
      schoolHelp: 'Type your school name or code. Use ↑ ↓ and Enter to choose.',
      schoolEmpty: 'No school found. Check the spelling or try a shorter word.',
      classTitle: 'Select your class',
      classHelp: 'Choose your class and section.',
      classEmpty: 'No classes found for this school. Please contact your teacher.',
      findTitle: 'Find yourself',
      findHelp: 'Search by your name, or enter your Roll No / Admission No.',
      nameTab: 'Search by name',
      rollTab: 'Roll / Admission No',
      nameLabel: 'Your name',
      namePlaceholder: 'Start typing your name…',
      nameMinChars: 'Type at least 2 letters of your name.',
      rollLabel: 'Roll No or Admission No',
      rollPlaceholder: 'e.g. 1 or SCH1-06A-01',
      rollRequired: 'Please enter your Roll No or Admission No.',
      findButton: 'Find me',
      studentEmpty: 'No student found. Check the spelling or contact your teacher.',
      fetching: 'Fetching your login details…',
      modalBadge: '🔑 Login details',
      modalTitle: 'Your login details',
      errorMessage: "We couldn't load this right now. Please check your internet connection and try again.",
    },
  },

  /* --------------------------------------------------------------------------
   * 10b. DEDICATED TEACHER / ADMIN CREDENTIALS PORTAL (/getCredentials)
   *     Standalone page (no navigation back) for school-wide student CSV dump
   *     and single teacher ID/password lookup by Teacher Number.
   * ----------------------------------------------------------------------- */
  credentialsPortal: {
    enabled: false,
    route: '/getCredentials',
    dataUrl: '',
    regionLabel: 'Your Region',
    pageTitle: 'Get Credentials',
    studentSection: {
      titlePrefix: 'Student ',
      titleAccent: 'Credentials',
      eyebrow: 'CHOOSE SCHOOL',
      schoolLabel: 'Select School',
      schoolPlaceholder: 'Choose a School...',
      downloadLabel: 'Download Student Credentials',
      helperText:
        'Select a school to download the complete list of Student IDs and Passwords (2 fields only: Student ID & Password).',
    },
    dividerLabel: 'FOR EDUCATORS',
    teacherSection: {
      titlePrefix: 'Teacher ',
      titleAccent: 'Credentials',
      eyebrow: 'CHOOSE SCHOOL & TEACHER NUMBER',
      schoolLabel: 'Select School',
      schoolPlaceholder: 'Choose a School...',
      numberLabel: 'Enter Teacher Number',
      numberPrefix: 'Teacher',
      numberPlaceholder: 'e.g. 1, 2, 3...',
      buttonLabel: 'Get Credentials',
      emptyRangeHint: 'Select a School first to see the available Teacher number range.',
      rangeHintTemplate: 'Available Teacher numbers for this school: {min} – {max} ({count} teachers)',
    },
  },

  /* --------------------------------------------------------------------------
   * 11. ANALYTICS (OPTIONAL)
   *     Leave ga4MeasurementId empty '' to disable analytics completely.
   *     When set (e.g. 'G-XXXXXXXXXX'), GA4 is injected at runtime with
   *     privacy-first settings (no Google signals, no ad personalization, no PII).
   * ----------------------------------------------------------------------- */
  analytics: {
    ga4MeasurementId: '',
  },

  /* --------------------------------------------------------------------------
   * 12. PWA SETTINGS
   * ----------------------------------------------------------------------- */
  pwa: {
    enabled: true,
    registerOnLocalhost: false,
    themeColor: '#ffffff',
    backgroundColor: '#f8fafc',
  },

  /* --------------------------------------------------------------------------
   * 13. NOT FOUND (404)
   * ----------------------------------------------------------------------- */
  notFound: {
    emoji: '🧭',
    title: 'Page not found',
    text: "We couldn't find that page. It may have moved, or the link may be incomplete.",
    button: 'Go home',
  },

  /* --------------------------------------------------------------------------
   * 14. I18N (OPTIONAL)
   *     Key -> string maps for translating common UI chrome without changing code.
   * ----------------------------------------------------------------------- */
  i18n: {
    defaultLocale: 'en',
    locales: {
      en: {
        'nav.skip': 'Skip to main content',
        'nav.openMenu': 'Open menu',
        'nav.closeMenu': 'Close menu',
        'nav.homeShort': 'Home',
        'action.back': 'Back',
        'action.startOver': 'Start over',
        'action.close': 'Close',
        'action.copyId': 'Copy ID',
        'action.copyPassword': 'Copy Password',
        'action.showPassword': 'Show password',
        'action.hidePassword': 'Hide password',
        'action.signIn': 'Sign in to Adobe Express',
        'toast.copiedId': 'Copied!',
        'toast.copiedPassword': 'Copied!',
        'toast.copyFailed': 'Could not copy',
        'label.studentId': 'Student ID (Login Email)',
        'label.password': 'Password',
        'label.viewLogin': 'View login',
      },
    },
  },
};
