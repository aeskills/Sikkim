/**
 * ============================================================================
 *  Default Sample Tenant — "Your Region X Adobe Express for Education"
 * ============================================================================
 *  Neutral out-of-the-box configuration demonstrating every portal feature.
 *  To deploy for a real region or organisation, copy _template.js to
 *  /config/tenants/<slug>.js and point /config/active.js to '<slug>'.
 * ============================================================================
 */

import templateConfig from './_template.js';

export default {
  ...templateConfig,
  brand: {
    ...templateConfig.brand,
    appName: 'Your Region X Adobe Express for Education',
    shortName: 'Your Region X Adobe Express',
    tagline: 'Empowering Your Region’s academic community with next-gen digital creativity.',
    regionName: 'Your Region',
    regionMeta: 'Education Portal',
    footerText: 'Bringing Adobe Express creativity to every student and teacher in Your Region.',
    supportEmail: 'support@example.edu',
  },
  portals: {
    studentActivities: [
      {
        title: 'Activity Implementation Plan Portal',
        description:
          'A creative learning hub for students across Your Region with weekly Adobe Express challenges, grade-wise projects and digital portfolio tracks.',
        thumbnail: 'assets/tenants/sample/thumb-activities.svg',
        thumbnailAlt: 'Student creative activities portal preview',
        link: 'https://express.adobe.com/education?region=sample&track=activities',
        buttonLabel: 'Open Activities Portal',
        badge: 'Activity Plan',
        badgeVariant: 'red',
        tags: [
          '⭐ Activity of the Month',
          '💻 Digital Literacy (Grades 3–5)',
          '🎨 Creative AI Projects (Grades 6–9)',
          '🏆 Earn Completion Certificate',
        ],
      },
    ],
    educatorCpd: [
      {
        title: 'Elevate your teaching practice with structured, certified learning.',
        description:
          'The CPD Foundation Program is a self-paced professional development course designed to help educators bring digital creativity into classrooms through guided lessons, assessments and applied projects.',
        thumbnail: 'assets/tenants/sample/thumb-cpd.svg',
        thumbnailAlt: 'Educator CPD Portal interface preview',
        link: 'https://express.adobe.com/education?region=sample&track=cpd',
        buttonLabel: 'Open CPD Portal',
        badge: 'For Teachers',
        badgeVariant: 'blue',
        tags: [
          '🛡️ Official CPD Certification',
          '⚡ Interactive Digital Pedagogy',
          '📜 CPD Certificate on Completion',
        ],
      },
    ],
  },
};
