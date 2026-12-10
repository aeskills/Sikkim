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

    /* Interactive 3-activity DCAIS certificate studio + AIM portal capsule (from Sikkim PDF) */
    activityStudio: {
      enabled: true,
      titlePrefix: 'Earn Your ',
      titleAccent: 'DCAIS Certificate',
      subtitle:
        'Hello, young creators of Sikkim! Sikkim is full of stories: our rivers, forests, farms, towns and people. Complete all three Adobe Express activities, add each creation link in its activity box, and submit to download your certificate.',
      validityLabel: 'Sikkim DCAIS Challenge • Complete All 3 Activities',
      certificateKicker: 'Adobe Express for Education',
      certificateProgramSubtitle: 'Creative Activity',
      certificateTitle: 'Certificate of Participation',
      certificateIntroLine: 'This is presented to',
      certificateBodyLine1: 'for actively participating in the Adobe Express for Education Creative Activity',
      certificateBodyLine2: 'and demonstrating creativity and innovative use of the platform.',
      certificateButtonLabel: 'Get Certificate',
      /** Live Google Apps Script Web App (/exec) URL logging Columns A–J to Google Sheets. */
      sheetsEndpoint: 'https://script.google.com/macros/s/AKfycbyvVP7cFbU4SegY9Emul-lKPbXGJ6ywkJgMLpJ4BDfgwnR-FTyDVu-H2lyAUgFZq926/exec',
      allowedLinkPrefixes: [
        'https://go.adobe.com/',
        'https://new.express.adobe.com/',
        'https://express.adobe.com/',
      ],
      invalidLinkMessage:
        'Only Adobe Express links starting with https://go.adobe.com/, https://new.express.adobe.com/, or https://express.adobe.com/ are allowed.',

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
            'Imagine you are a comic book author! Think of a short story set in Sikkim and create your own characters. Then type your story into the Adobe Express Comic Strip maker. Add fun dialogues and bright pictures to bring it to life.',
          ideasHeading: 'Story ideas from Sikkim (pick one or write your own):',
          ideas: [
            {
              title: 'The red panda trees',
              text: 'On a school nature walk at Fambong Lho Wildlife Sanctuary near Gangtok, two friends learn from a forest guard that red pandas live high up in the old trees there. Back at school, they make a poster asking visitors to keep quiet so the shy animals are not disturbed.',
            },
            {
              title: 'No bottles in Lachen',
              text: 'A girl in Lachen sees a visitor carrying plastic bottles towards Gurudongmar Lake. She and her class show visitors the bamboo bottles sold in their village, and soon every car arrives plastic-free.',
            },
            {
              title: 'My tree friend',
              text: 'A boy in Namchi wants to protect the big old tree near his home. His family helps him make the tree his "mit", or friend, under Sikkim’s tree friendship rules, so it can never be cut down. He visits his tree friend every Sunday.',
            },
            {
              title: 'The vegetable van',
              text: 'Every Sunday, Bina’s family drives organic vegetables from their farm in Pakyong to Lal Bazaar in Gangtok. One morning the van gets a flat tyre, and the children of the colony help carry the crates so the stall opens on time.',
            },
            {
              title: 'Annual Day practice',
              text: 'A shy boy in Rangpo is chosen to perform a folk dance at his school’s Annual Day. He is scared to dance on stage, but his friends help him practise every evening.',
            },
            {
              title: 'The rhododendron valley',
              text: 'Two cousins visit Yumthang Valley in April and find whole hillsides covered in red, pink and purple flowers. A forest guard tells them these are rhododendrons, Sikkim’s state tree, and that the Shingba Rhododendron Sanctuary protects more than 20 kinds of them.',
            },
            {
              title: 'Harvest maths',
              text: 'A girl in Dzongu helps her family during the large cardamom harvest. She learns how the pods are picked from under the shady alder trees and dried in a bhatti, a kiln heated by a wood fire, and she keeps count of how many kilograms they pick each day.',
            },
            {
              title: 'Map from the sky',
              text: 'Three school friends ride the Gangtok ropeway and look down at the roads, roofs and markets of their town. Back in class, they draw a map of Gangtok from what they saw and mark their favourite places on it.',
            },
          ],
          ctaLabel: 'Make Your Comic Strip on Adobe Express',
          ctaUrl: 'https://express.adobe.com/comic-strip?source=bts-task-row',
          tutorialButtonLabel: 'Watch Video Tutorial',
          tutorialVideoUrl: 'https://youtu.be/yo18LrVT1jk',
          demo: {
            type: 'image',
            badge: '✨ Demo Creation',
            src: 'assets/tenants/sikkim/Comic%20Strip.jpeg',
            alt: 'Sky-High Mapmakers — Gangtok ropeway demo comic strip',
            captionLabel: 'Prompt used for this demo: ',
            caption:
              'Map from the sky: Three school friends ride the Gangtok ropeway and look down at the roads, roofs and markets of their town. Back in class, they draw a map of Gangtok from what they saw and mark their favourite places on it.',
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
            'Think of a place, festival or moment in Sikkim that you love. Go to the Adobe Express homepage and click Generate image. Describe your picture in words: who or what is in it, where it is, and what style you want. Not happy with the result? Add more details and try again!',
          ideasHeading: 'Prompt ideas from Sikkim (pick one or write your own):',
          ideas: [
            {
              title: 'MG Marg',
              text: 'MG Marg in Gangtok in the evening, a clean car-free street lined with shops, Victorian-style street lamps glowing and families sitting on the benches down the middle, watercolour style.',
            },
            {
              title: 'Classroom with a view',
              text: 'A bright classroom in Pelling with students working on a science project, and the snowy Khangchendzonga range visible through the big window on a clear morning, bright and realistic.',
            },
            {
              title: 'The vegetable van',
              text: 'A small van parked at Lal Bazaar in Gangtok on a Sunday morning, children helping a family carry crates of fresh cabbages, beans and peas, cartoon style.',
            },
            {
              title: 'Noble orchid',
              text: 'A close-up of noble orchids, Sikkim’s state flower, with white petals turning pink and purple at the tips, growing on a mossy tree branch, raindrops on the leaves, detailed and realistic.',
            },
            {
              title: 'School kitchen garden',
              text: 'Students tending their school’s organic kitchen garden on a terraced hillside, watering vegetable beds next to a compost pit, mist on the hills, oil painting style.',
            },
            {
              title: 'Temi Tea Garden',
              text: 'Students on a field trip walking between rows of bright green tea bushes at Temi Tea Garden in November, a guide showing them fresh tea leaves, pink cherry blossom trees along the path, soft warm colours.',
            },
            {
              title: 'Red panda',
              text: 'A fluffy red panda resting on a mossy oak branch in a misty Himalayan forest, bamboo and rhododendron leaves around it, calm and peaceful, 3D cartoon style.',
            },
            {
              title: 'Organic harvest',
              text: 'A wooden table with baskets of Sikkim’s organic crops: fresh ginger, turmeric, buckwheat, large cardamom pods and Sikkim mandarin oranges, top view, bright and realistic.',
            },
          ],
          ctaLabel: 'Generate Your Image on Adobe Express',
          ctaUrl: 'https://express.adobe.com/',
          demo: {
            type: 'collage',
            badge: '🖼️ 4-Image Demo Collage',
            images: [
              { src: 'assets/tenants/sikkim/GenImg1.jpeg', alt: 'MG Marg in Gangtok — watercolour demo image 1' },
              { src: 'assets/tenants/sikkim/GenImg2.jpeg', alt: 'MG Marg in Gangtok — watercolour demo image 2' },
              { src: 'assets/tenants/sikkim/GenImg3.jpeg', alt: 'MG Marg in Gangtok — watercolour demo image 3' },
              { src: 'assets/tenants/sikkim/GenImg4.jpeg', alt: 'MG Marg in Gangtok — watercolour demo image 4' },
            ],
            captionLabel: 'Prompt used for this demo: ',
            caption:
              'MG Marg: MG Marg in Gangtok in the evening, a clean car-free street lined with shops, Victorian-style street lamps glowing and families sitting on the benches down the middle, watercolour style.',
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
              title: 'Our shy red panda',
              text: '“Khamri! I am Pema from Gangtok. The red panda is the state animal of Sikkim. It is about the size of a big cat, loves bamboo leaves, and is very, very shy. It lives in the trees of our cool mountain forests, often in the hollows of old oak trees. Please don’t cut trees or make loud noise in the forest, so the red panda can stay safe!”',
            },
            {
              title: 'My tree friend',
              text: '“Hello friends! I am Rohan from Namchi. Near my home there is a big old tree, and it is my mit, my tree friend! In Sikkim, anyone can make a tree their friend, brother or sister under the state’s tree friendship rules. Once a tree is protected this way, nobody is allowed to cut it down. Find a tree you love and look after it!”',
            },
            {
              title: 'The vegetable van',
              text: '“Namaste! I am Bina, and my family grows vegetables on our farm in Pakyong. Every Sunday we take them to Lal Bazaar in Gangtok. Our cabbages, beans and peas are grown without chemical fertilisers, just like all farms in Sikkim. Next time you visit the market, come and say hello!”',
            },
            {
              title: 'My trip to Khangchendzonga National Park',
              text: '“Hello! I am Sneha. Last spring I visited Yuksom, the starting point for treks into Khangchendzonga National Park. The park is named after Mount Khangchendzonga, the highest mountain in India and the third highest in the world, at 8,586 metres! In 2016, the park became India’s first mixed World Heritage Site, for both its nature and its culture. If you visit, stay on the trail and take only photographs!”',
            },
            {
              title: 'Plastic-free Lachen',
              text: '“Hi! I am Tenzing from Lachen. Our village is the gateway to Gurudongmar Lake, one of the highest lakes in India. To keep it clean, nobody can bring plastic water bottles into Lachen. We use bamboo bottles made by local artisans instead! Did you know Sikkim was the first state in India to ban plastic bags, way back in 1998? Please say no to plastic!”',
            },
            {
              title: 'Cardamom season',
              text: '“Hello! I am Dawa, and I help my family grow large cardamom on our farm in Dzongu. The plants grow in the cool shade of alder trees. From August onwards, we pick the pods and dry them in a bhatti, a kiln heated by a wood fire. Sikkim is India’s first fully organic state, so we use no chemical fertilisers or pesticides. Next time you taste cardamom, think of where it came from!”',
            },
            {
              title: 'My street, MG Marg',
              text: '“Tashi Delek! I am Yangchen, and I live in Gangtok. In 2008, our MG Marg became the first place in India to be declared a spit-free, litter-free and smoke-free zone. No cars are allowed, so families can walk, shop and sit on the benches in peace. Please help keep our town clean. Use the dustbins!”',
            },
            {
              title: 'Welcome to my town',
              text: '“Hello! My name is ___ and I live in ___. In my town we have ___. My favourite thing to do here is ___ because ___. Come and visit Sikkim!”',
            },
          ],
          ctaLabel: 'Animate Your Character on Adobe Express',
          ctaUrl: 'https://express.adobe.com/home/tools/animate-from-audio?playlist=playlist%2Fexpress%2Fguided-activities&colorScheme=light',
          demo: {
            type: 'video',
            badge: '🎬 Demo Video',
            videoUrl: 'assets/tenants/sikkim/Animate%20a%20Charactor.mp4',
            poster: 'assets/tenants/sikkim/demo-animate-poster.jpg',
            captionLabel: 'Script used for this demo: ',
            caption:
              '“Hello friends! Today I want to tell you about Sikkim, a small and beautiful state in the mountains of India. Sikkim was the first state in India where every farm became organic, so farmers grow food without chemicals. Its state animal is the red panda, a shy, fluffy animal that lives high up in the trees. The people of Sikkim work hard to keep their towns clean and green. Let’s learn from Sikkim and take care of nature too!”',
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
        thumbnail: 'assets/tenants/sikkim/thumb-cpd.jpg',
        thumbnailAlt: 'Sikkim Educator CPD Portal preview',
        thumbnailWidth: 1024,
        thumbnailHeight: 526,
        thumbnailAspect: '1024 / 526',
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

  credentialsPortal: {
    ...templateConfig.credentialsPortal,
    enabled: true,
    route: '/getCredentials',
    dataUrl: 'data/tenants/sikkim/credentials.json',
    regionLabel: 'Sikkim',
    pageTitle: 'Get Credentials',
    studentSection: {
      ...templateConfig.credentialsPortal.studentSection,
      helperText:
        'Select a Sikkim school to download all student IDs and passwords together (2 fields only: Student ID & Password).',
    },
    dividerLabel: 'FOR EDUCATORS',
    teacherSection: {
      ...templateConfig.credentialsPortal.teacherSection,
    },
  },

  analytics: {
    /**
     * Google Analytics 4 Measurement ID (e.g. 'G-XXXXXXXXXX').
     * Leave empty ('') until ready to enable GA4 tracking, then paste your ID and deploy.
     */
    ga4MeasurementId: 'G-C9EDK5HHY4',
  },
};
