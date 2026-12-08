/**
 * ============================================================================
 *  Sikkim Tenant — "Sikkim X Adobe Express for Education"
 * ============================================================================
 */

import templateConfig from './_template.js';

export default {
  ...templateConfig,

  brand: {
    ...templateConfig.brand,
    appName: 'Sikkim X Adobe Express for Education',
    shortName: 'Sikkim X Adobe Express',
    tagline: 'Empowering Sikkim’s academic community with next-gen digital creativity.',
    description:
      'Help for students and teachers in Sikkim: sign in to Adobe Express, complete creative activities, train with CPD and download the app.',
    logo: 'assets/tenants/sikkim/logo.svg',
    logoLabel: 'Sikkim X Adobe Express for Education logo',
    showHeaderLogo: false,
    showFooterLogo: false,
    favicon: 'assets/tenants/sikkim/favicon.svg',
    appleTouchIcon: 'assets/tenants/sikkim/favicon.svg',
    ogImage: 'assets/tenants/sikkim/og-image.svg',
    regionName: 'SIKKIM, INDIA',
    regionMeta: '27.5330° N, 88.5122° E',
    showRegionPill: false,
    heroImage: '',
    heroBackdropImage: 'assets/tenants/sikkim/Gemini_Generated_Image_ssdpksssdpksssdp.png',
    heroImageAlt: 'Sikkim classroom and state map illustration featuring Mt. Kanchenjunga, Mangan, Gyalshing, Soreng, Namchi and Pakyong',
    heroMapLabels: [],
    footerText: 'Bringing Adobe Express creativity to every student and teacher in Sikkim.',
    legalText: 'Adobe and Adobe Express are trademarks of Adobe.',
    supportEmail: '',
    supportPhone: '',
  },

  theme: {
    preset: 'antigravity-light',
  },

  layout: {
    mode: 'scroller',
  },

  navbar: {
    showDesktopLinks: false,
  },

  footer: {
    minimal: true,
  },

  sections: {
    ...templateConfig.sections,
    educator: {
      ...templateConfig.sections.educator,
      nav: {
        ...templateConfig.sections.educator.nav,
        login: { enabled: true, label: 'How to Sign Up', short: 'Sign Up' },
      },
    },
  },

  youtubePromo: {
    enabled: true,
    showArrivalModal: true,
    delayMs: 450,
    calloutDurationMs: 4000,
    channelUrl: 'https://www.youtube.com/@createjoyhappiness',
    channelName: 'Create Joy Happiness',
    channelHandle: '@createjoyhappiness',
    buttonLabel: 'YouTube Tutorials',
    calloutText: 'Subscribe on YouTube to explore Adobe Express independently.',
    pillLabel: 'YOUTUBE CHANNEL',
    heading: 'Explore Adobe Express Independently!',
    description:
      'Subscribe to our YouTube channel for Adobe Express tutorials, AI design tips, and live learning sessions for students & teachers.',
    chips: ['🎬 Quick Tutorials', '✨ AI Creativity Tips', '📡 Live Sessions'],
    subscribeLabel: 'Subscribe on YouTube',
    skipLabel: 'Continue to Portal →',
  },

  videos: {
    studentLogin: 'https://www.youtube.com/watch?v=y7da9oY5HbE',
    studentLoginPoster: 'assets/tenants/sikkim/thumb-student-login.svg',
    studentApp: '',
    educatorLogin: '',
    educatorLoginPoster: 'assets/tenants/sikkim/thumb-educator-login.svg',
    educatorCpd: '',
    educatorApp: '',
  },

  student: {
    ...templateConfig.student,
    home: {
      ...templateConfig.student.home,
      badge: '🎓 For Students',
      title: '',
      subtitle: 'Empowering Sikkim’s academic community with next-gen digital creativity.',
      heroButtons: [
        {
          label: 'Student Activities',
          icon: 'award',
          route: '/student/activities',
          navKey: 'activities',
          primary: true,
        },
      ],
      bottomLoginLabel: 'Login to Adobe Express →',
    },
    login: {
      ...templateConfig.student.login,
      badge: 'Step-by-step guide',
      title: 'How to Login',
      videoLead: 'Sign in to Adobe Express in under two minutes using your school Student ID.',
      videoBody:
        'Watch this quick walkthrough for beginners to see how to sign in to Adobe Express on your school computer, Chromebook, tablet, or phone. Get your Adobe Express official Student ID and password from your School Teacher.',
      videoTitle: 'How to Login to Adobe Express — Sikkim Student Guide',
      ctaLabel: 'Go to Adobe Express Login',
    },
    activities: {
      ...templateConfig.student.activities,
      description:
        'Explore curated creative challenges, weekly design projects and digital storytelling portals for students across Sikkim.',
    },

    /* Interactive 3-activity certificate studio + AIM portal capsule (editable once PDF details arrive) */
    activityStudio: {
      enabled: true,
      titlePrefix: 'Earn Your ',
      titleAccent: 'Creativity Certificate',
      subtitle:
        'Hello, young creators of Sikkim! Complete all three Adobe Express activities, add each creation link in its activity box, and submit to download your certificate.',
      validityLabel: 'Valid: Dates Coming Soon',
      certificateKicker: 'CERTIFICATE OF COMPLETION',
      certificateSummary:
        'For successfully completing all three Sikkim X Adobe Express for Education creative activities.',
      certificateButtonLabel: 'Get Certificate',

      studentDetails: {
        heading: 'Sikkim X Adobe Express for Education — Student Details',
        sub: 'Enter your details carefully — your name and school will be printed on your completion certificate.',
        namePlaceholder: 'Enter your full name (for certificate)',
        schoolPlaceholder: 'e.g. Tashi Namgyal Academy, Gangtok',
        gradePlaceholder: 'Select Grade / Class...',
        sectionPlaceholder: 'e.g. A, B, C (optional)',
        consentText: 'I agree that my name will be used for my completion certificate.',
      },

      activities: [
        {
          id: 'comic-strip',
          number: 1,
          title: 'Activity 1: Make a Comic Strip',
          skills: ['Creative thinking', 'Storytelling', 'Visual communication', 'Digital design'],
          description:
            'Imagine you are a comic book author! Think of a short story set in Sikkim and create your own characters. Then type your story into the Adobe Express Comic Maker. Add fun dialogues and bright pictures to bring it to life.',
          ideasHeading: 'Story ideas from Sikkim (pick one or write your own):',
          ideas: [
            {
              title: 'The Red Panda Rescue',
              text: 'Two friends near Singba Rhododendron Sanctuary spot a shy red panda looking for bamboo shoots and team up with forest rangers to protect its trail.',
            },
            {
              title: 'Clean Mountain Stream Challenge',
              text: 'A student in Gangtok notices plastic wrappers along a hillside stream after a festival and organises classmates to clean it up and design eco-posters.',
            },
            {
              title: 'Losoong Festival Story',
              text: 'A young artist in Namchi visits her grandmother to learn how colourful masks and prayer flags are made for Losoong, sharing the celebration with her class.',
            },
          ],
          ctaLabel: 'Make Your Comic Strip on Adobe Express',
          ctaUrl: 'https://new.express.adobe.com/',
          tutorialButtonLabel: 'Watch Video Tutorial',
          tutorialVideoUrl: '',
          demo: {
            type: 'image',
            badge: '✨ Demo Creation',
            src: 'assets/tenants/sikkim/demo-comic-strip.svg',
            alt: 'The Himalayan Book Express — Sikkim demo comic strip',
            captionLabel: 'Prompt used for this demo: ',
            caption:
              'Two friends in a Sikkim mountain village build a book backpack to share storybooks across the Teesta bridge with schools in the hills.',
          },
          submitEmoji: '🎨',
          submitLabel: 'Paste Your Activity 1: Comic Strip Adobe Express Link',
          submitPlaceholder: 'https://new.express.adobe.com/...',
        },
        {
          id: 'generate-image',
          number: 2,
          title: 'Activity 2: Generate an Image of Sikkim',
          skills: ['Imagination', 'Prompt writing', 'Observation', 'Visual design'],
          description:
            'Think of a place, festival or moment in Sikkim that you love. Go to the Adobe Express homepage and click Generate Image. Describe your picture in words: who or what is in it, where it is, and what style you want. Not happy with the result? Add more details and try again!',
          ideasHeading: 'Prompt ideas from Sikkim (pick one or write your own):',
          ideas: [
            {
              title: 'MG Marg, Gangtok',
              text: 'A colourful evening walk along MG Marg in Gangtok with glowing street lamps, blooming rhododendrons, and snow-capped Mt. Kanchenjunga in the distance, watercolour style.',
            },
            {
              title: 'Tsomgo Lake & Prayer Flags',
              text: 'Crystal-clear Tsomgo Lake surrounded by misty Himalayan peaks and colourful fluttering prayer flags in golden morning sunlight, bright and realistic.',
            },
            {
              title: 'Temi Tea Gardens',
              text: 'Rolling emerald terraces of Temi Tea Garden in Namchi with soft morning clouds, blooming red rhododendrons, and warm cottages in the valley, storybook illustration style.',
            },
          ],
          ctaLabel: 'Generate Your Image on Adobe Express',
          ctaUrl: 'https://new.express.adobe.com/',
          demo: {
            type: 'collage',
            badge: '🖼️ 4-Image Demo Collage',
            images: [
              { src: 'assets/tenants/sikkim/demo-collage-1.svg', alt: 'Mt. Kanchenjunga sunrise over Sikkim' },
              { src: 'assets/tenants/sikkim/demo-collage-2.svg', alt: 'Tsomgo Lake and Himalayan prayer flags' },
              { src: 'assets/tenants/sikkim/demo-collage-3.svg', alt: 'Temi Tea Garden terraces and rhododendrons' },
              { src: 'assets/tenants/sikkim/demo-collage-4.svg', alt: 'MG Marg Gangtok glowing evening promenade' },
            ],
            captionLabel: 'Prompt used for this demo: ',
            caption:
              'Sunrise over snow-capped Mt. Kanchenjunga, Tsomgo Lake prayer flags, emerald Temi tea hills, and warm evening lights of MG Marg in Sikkim.',
          },
          submitEmoji: '🖼️',
          submitLabel: 'Paste Your Activity 2: Generated Image Adobe Express Link',
          submitPlaceholder: 'https://new.express.adobe.com/...',
        },
        {
          id: 'animate-character',
          number: 3,
          title: 'Activity 3: Animate a Character',
          skills: ['Public speaking', 'Scriptwriting', 'Confidence', 'Digital storytelling'],
          description:
            'Pick a cartoon character and give it your voice! Write a short script about Sikkim, record it in your own voice, and watch your character speak. Keep it under 30 seconds, and speak slowly and clearly.',
          ideasHeading: 'Script ideas from Sikkim (pick one or write your own):',
          ideas: [
            {
              title: 'Protecting Sikkim’s Red Pandas',
              text: '“Namaste! I am Tenzin from Gangtok. Our Himalayan forests are home to rare red pandas and orchids. Let’s keep our mountain trails plastic-free so wildlife can thrive!”',
            },
            {
              title: 'Organic Sikkim Pride',
              text: '“Hello friends! I am Pemba from Namchi. Sikkim is proud to be an organic state where farmers grow cardamom, ginger, and tea naturally to keep our hills green and healthy!”',
            },
            {
              title: 'Save Our Himalayan Rivers',
              text: '“Hi everyone! Our sparkling rivers begin as pure mountain snow. Saving water and planting native trees helps keep Sikkim’s valleys fresh for future generations!”',
            },
          ],
          ctaLabel: 'Animate Your Character on Adobe Express',
          ctaUrl: 'https://new.express.adobe.com/',
          demo: {
            type: 'video',
            badge: '🎬 Demo Video',
            videoUrl: '',
            poster: 'assets/tenants/sikkim/demo-animate-character.svg',
            captionLabel: 'Script used for this demo: ',
            caption: 'Protecting Sikkim’s Himalayan forests and red pandas (script 1).',
          },
          submitEmoji: '🎬',
          submitLabel: 'Paste Your Activity 3: Animated Character Adobe Express Link',
          submitPlaceholder: 'https://new.express.adobe.com/...',
        },
      ],

      aimCapsule: {
        prefix: 'To Explore ',
        highlightRed: 'more activities, ',
        highlightPurple: 'Visit AIM',
        pillLabel: 'MORE STUDENT ACTIVITIES',
        subtitle: 'AIM — Activity Implementation Plan Portal',
        buttonLabel: 'Click Here',
        url: 'https://aeskills.github.io/AIM/',
      },
    },
  },

  educator: {
    ...templateConfig.educator,
    home: {
      ...templateConfig.educator.home,
      badge: '👩‍🏫 For Educators',
      title: '',
      subtitle: 'Empowering Sikkim’s academic community with next-gen digital creativity.',
      heroButtons: [
        {
          label: 'Sign Up',
          icon: 'user-plus',
          href: 'https://www.adobe.com/education/express/',
          primary: true,
        },
        {
          label: 'Sign In',
          icon: 'log-in',
          href: 'https://new.express.adobe.com/',
          primary: false,
        },
      ],
      showBottomLoginLink: false,
    },
    login: {
      ...templateConfig.educator.login,
      badge: 'For Teachers',
      title: 'How to Sign Up',
      videoLead: 'Watch how to sign up for your free Adobe Express for Education teacher account.',
      videoBody:
        'Follow this quick step-by-step video tutorial to complete your educator sign-up with Adobe Express for Education. Learn how to register using your school email, activate your free account, and unlock ready-to-use classroom templates, lesson activities, and classroom-safe generative AI tools for Sikkim schools.',
      videoTitle: 'How to Sign Up to Adobe Express — Sikkim Educator Guide',
      showCta: false,
      helpNote: '',
      hideStepsInScroller: true,
    },
    cpd: {
      ...templateConfig.educator.cpd,
      badge: 'Professional Development',
      title: 'Teacher Training / CPD',
      hideDescInScroller: true,
    },
  },

  portals: {
    studentActivities: [
      {
        title: 'AIM — Activity Implementation Plan',
        description:
          'A creative learning hub for students in Sikkim with weekly Adobe Express activities, grade-wise creative tracks and digital certification.',
        thumbnail: 'assets/tenants/sikkim/thumb-activities.svg',
        thumbnailAlt: 'Sikkim Student Activities portal preview',
        link: 'https://aeskills.github.io/AIM/',
        buttonLabel: 'Open AIM Portal',
        badge: 'Activity Plan',
        badgeVariant: 'red',
        tags: [
          '⭐ Activity of the Month',
          '💻 ICT Activities (Grades 3–5)',
          '🎨 Creative AI Projects (Grades 6–9)',
          '🏆 Earn Completion Certificate',
        ],
      },
    ],
    educatorCpd: [
      {
        title: 'Elevate your teaching practice in Sikkim with structured, certified learning.',
        description:
          'The CPD Foundation Program is a structured professional development course designed to help Sikkim educators bring digital creativity into their teaching through guided lessons, interactive assessments, and applied projects.',
        thumbnail: 'assets/tenants/sikkim/thumb-cpd.svg',
        thumbnailAlt: 'Sikkim Educator CPD Portal preview',
        link: 'https://aeskills.github.io/CPD/?/sikkim',
        buttonLabel: 'Open CPD Portal',
        badge: '',
        badgeVariant: 'blue',
        tags: [
          '🛡️ Official CPD Certification',
          '⚡ Interactive Digital Pedagogy',
          '📜 CPD Certificate on Completion',
        ],
      },
    ],
  },

  appDownload: {
    student: {
      ...templateConfig.appDownload.student,
      loginHelpTitle: '',
      loginHelpText: '',
      loginHelpButton: '',
      qrAndroid: {
        label: 'Android QR',
        src: 'assets/tenants/sikkim/android-app-download.png',
        alt: 'QR code to download Adobe Express on Google Play',
      },
      qrIos: {
        label: 'iOS QR',
        src: 'assets/tenants/sikkim/ios-app-download.png',
        alt: 'QR code to download Adobe Express on the App Store',
      },
    },
    educator: {
      ...templateConfig.appDownload.educator,
      badge: 'Empowering Digital Creativity',
      heading: 'Create Beautiful Classroom Work With Adobe Express',
      paragraph:
        'Adobe Express for Education gives students and teachers access to powerful generative AI tools, ready-to-use school presentation templates, poster designs, video editing features, and classroom worksheets. Download the app today and unleash your imagination.',
      loginHelpTitle: '',
      loginHelpText: '',
      loginHelpButton: '',
      qrAndroid: {
        label: 'Android QR',
        src: 'assets/tenants/sikkim/android-app-download.png',
        alt: 'QR code to download Adobe Express on Google Play',
      },
      qrIos: {
        label: 'iOS QR',
        src: 'assets/tenants/sikkim/ios-app-download.png',
        alt: 'QR code to download Adobe Express on the App Store',
      },
    },
  },

  credentials: {
    ...templateConfig.credentials,
    enabled: false,
  },
};
