# White-Label Adobe Express for Education Portal Template

A generic, config-driven, single-page web application built with **vanilla HTML, CSS, and ES modules** — zero build step, zero runtime dependencies, and ready for GitHub Pages.

Create a brand-new deployment for any state, region, school district, or organisation by adding one tenant config file and one asset folder.

---

## Folder Structure

```text
/index.html                         App shell & runtime-synced meta tags
/manifest.webmanifest               Default PWA manifest (overridden per tenant at runtime)
/sw.js                              App-shell-only service worker (never caches credentials)
/config/
  active.js                         One-line active tenant selector (`ACTIVE_TENANT`)
  tenants/
    _template.js                    Fully commented blueprint of every config option
    sample.js                       Neutral default tenant ("Your Region X Adobe Express for Education")
/css/
  theme.css                         All design tokens (CSS custom properties) & reset
  components.css                    Buttons, badges, cards, modals, toasts, skeletons, combobox
  app.css                           Shell, navbar, drawer, bottom tab bar, hero, views, responsive rules
/js/
  main.js                           Entry point (loads tenant, mounts chrome, registers routes)
  config-loader.js                  Tenant resolution (?tenant= override), theme & meta sync, GA4 injection
  router.js                         Hash router with automatic disabled-route redirection & 404
  components/                       Navbar, Footer, HeroBanner, Modal, VideoPlayer, ContentCard,
                                    AppDownload, SearchableSelect, Toast, Skeleton
  views/                            studentHome, studentLogin, studentActivities, appDownload,
                                    educatorHome, educatorLogin, educatorCpd, notFound
  services/
    credentialsService.js           Data isolation & sliding-window client rate limiting
    adapters/mockAdapter.js         Reads /data/mock/*.json
    adapters/sheetsAdapter.js       Google Sheets / Apps Script Web App adapter
  utils/                            dom, icons (inline SVG), brand, clipboard, analytics
/data/mock/
  schools.json                      Sample schools & classes
  students.json                     Sample student records (credentials fetched on demand only)
/assets/
  shared/                           Generic fallback artwork
  tenants/sample/                   Sample tenant logo, favicon, thumbnails, hero art, QR codes, OG image
```

---

## Running Locally

Because ES modules require HTTP(S), start any static file server from the project root:

```bash
# Using Python 3
python -m http.server 8080

# Or using Node.js
npx serve .
```

Open `http://localhost:8080/` in your browser. To preview a specific tenant without editing `config/active.js`, add `?tenant=<slug>` to the URL (e.g., `http://localhost:8080/?tenant=sample`).

---

## Step-by-Step Deployment Guide

### 1. Create a New Deployment from `_template.js`

1. Copy `config/tenants/_template.js` to `config/tenants/<slug>.js` (use lowercase letters, numbers, hyphens, or underscores — e.g. `config/tenants/north-district.js`).
2. Update `brand.appName`, `brand.shortName`, `brand.tagline`, `brand.regionName`, `brand.footerText`, and optional `brand.supportEmail` / `brand.supportPhone`.
   - Tip: include `" X "` in `brand.appName` (e.g. `"North District X Adobe Express for Education"`) to automatically highlight the `X` in your primary colour.
3. Point `config/active.js` to your new tenant:
   ```js
   export const ACTIVE_TENANT = 'north-district';
   ```
4. Unknown or missing slugs automatically fall back to `sample` with a console warning.

---

### 2. Add Tenant Assets under `/assets/tenants/<slug>/`

Create a folder `/assets/tenants/<slug>/` and place only that tenant's visual files inside it:

| Asset | Config Key | Recommended Size / Format |
| :--- | :--- | :--- |
| Logo | `brand.logo` | Square SVG or PNG (`128×128`+) |
| Favicon | `brand.favicon` | Square SVG or PNG (`64×64`+) |
| Apple Touch Icon | `brand.appleTouchIcon` | `180×180` PNG (or SVG) |
| Social / Open Graph Image | `brand.ogImage` | `1200×630` PNG/JPG/SVG |
| Hero Illustration / Map | `brand.heroImage` | Transparent SVG or PNG (`~460×400`) |
| Ambient Background (optional) | `brand.backgroundImage` | Soft wide photo (`1600×900` JPG/WebP) or leave `''` for the default pastel wash |
| Video Posters (optional) | `videos.studentLoginPoster`, `videos.educatorLoginPoster` | `16:9` (`1280×720` SVG/JPG/WebP) |
| Portal Card Thumbnails | `portals.studentActivities[].thumbnail`, `portals.educatorCpd[].thumbnail` | `16:9` (`640×360`+) |
| App Store QR Codes | `appDownload.<audience>.qrAndroid.src`, `qrIos.src` | Square SVG or PNG (`512×512`) |

---

### 3. Switch Sections and Nav Items On / Off

Every section (`student`, `educator`) and individual navigation item can be toggled in `sections`:

```js
sections: {
  student: {
    enabled: true,
    label: 'Student',
    groupLabel: 'For Students',
    nav: {
      login:      { enabled: true,  label: 'How to Login',       short: 'Login' },
      activities: { enabled: true,  label: 'Student Activities', short: 'Activities' },
      app:        { enabled: false, label: 'Download the App',   short: 'Get App' },
    },
  },
  educator: {
    enabled: false, // Hides the Educator switch, drawer group, footer links & redirects #/educator/*
    label: 'Educator',
    groupLabel: 'For Educators',
    nav: {
      login: { enabled: true, label: 'Teacher Login',          short: 'Login' },
      cpd:   { enabled: true, label: 'Teacher Training / CPD', short: 'CPD' },
      app:   { enabled: true, label: 'Download the App',       short: 'Get App' },
    },
  },
}
```

What updates automatically:
- Desktop navbar links, Student/Educator segmented switch (hidden automatically when only one section is enabled), mobile drawer groups, mobile bottom tab bar, home quick-action cards, footer links, and router redirects.
- To hide only the **student credential lookup** while keeping the Student Login page's video and login steps, set `credentials.enabled = false`.

---

### 4. Add Portal Cards, Videos, QR Codes & Store Links

#### Portal Cards (`portals.studentActivities` & `portals.educatorCpd`)
Add any number of cards (1 card renders as a wide featured showcase; 2+ cards render in a responsive grid). Query strings in URLs are fully preserved:

```js
portals: {
  studentActivities: [
    {
      title: 'Creative Challenge Hub',
      description: 'Weekly posters, comic strips and video projects on Adobe Express.',
      thumbnail: 'assets/tenants/north-district/thumb-hub.png',
      thumbnailAlt: 'Creative Challenge Hub preview',
      link: 'https://portal.example.org/activities?region=north&cohort=2026',
      buttonLabel: 'Open Portal',
      badge: 'Featured',
      badgeVariant: 'red', // 'red' | 'blue' | 'teal' | 'amber'
      tags: ['⭐ Weekly Tasks', '🏆 Certificates'],
    },
  ],
  educatorCpd: [ /* ... */ ],
}
```

#### Videos (`videos`)
Paste a URL to auto-render a responsive 16:9 player, or leave `''` to show the polished **"Tutorial video coming soon"** slot:
- **YouTube**: `https://www.youtube.com/watch?v=...`, `https://youtu.be/...`, `/shorts/...`, or `/embed/...` (embedded via `youtube-nocookie.com`)
- **Google Drive**: `https://drive.google.com/file/d/<FILE_ID>/view`
- **Vimeo**: `https://vimeo.com/<VIDEO_ID>`
- **Direct file**: `https://example.org/tutorial.mp4` (or `.webm`)

#### Store Links & QR Codes (`appDownload.student` & `appDownload.educator`)
Configure `playStoreUrl`, `appStoreUrl`, `qrAndroid`, `qrIos`, `loginHelpText`, and `loginHelpVideo` independently for each audience. Clicking either QR tile opens an enlarged scan modal with a direct store link fallback.

---

### 5. Change Theme Colours Safely

Leave `theme: {}` empty to keep the exact default palette. To rebrand a tenant, override only the tokens you want in `config/tenants/<slug>.js`:

```js
theme: {
  primary: '#0f766e',      // Main CTA buttons, active tabs, brand X, focus ring
  accent: '#4f46e5',       // Pill badges, step highlights, focus borders
  bgMain: '#f8fafc',       // Base page background
  surface: '#ffffff',      // Card & modal surface
  radiusMd: '10px',        // Buttons & inputs
  radiusLg: '16px',        // Cards
  radiusXl: '24px',        // Hero & panels
  fontHeading: "'Inter', sans-serif",
  fontBody: "'Inter', sans-serif",
}
```

**Safety tips:**
- When you override `primary` or `accent` with a 6-digit hex colour, `config-loader.js` automatically derives matching hover, deep, soft tint, border, and shadow tokens.
- Keep **WCAG AA contrast (>= 4.5:1)** between `primary` and white button text `#ffffff`, and between `textPrimary` and `surface`.

---

### 6. Connect Real Student Data

The credential flow is isolated behind `js/services/credentialsService.js` with two adapters:
- `mock` (`js/services/adapters/mockAdapter.js`) — reads `/data/mock/schools.json` and `/data/mock/students.json`
- `sheets` (`js/services/adapters/sheetsAdapter.js`) — calls a Google Apps Script Web App backed by Google Sheets

#### Mock JSON Shapes

`data/mock/schools.json`:
```json
[
  {
    "id": "sch-001",
    "code": "SCH-1001",
    "name": "Sample Government High School, Central",
    "district": "Central Zone",
    "block": "Block A",
    "classes": [
      { "id": "cls-6a", "label": "Class 6", "section": "A", "grade": 6 }
    ]
  }
]
```

`data/mock/students.json`:
```json
[
  {
    "id": "stu-1-6a-01",
    "schoolId": "sch-001",
    "classId": "cls-6a",
    "name": "Aarav Sharma",
    "rollNo": "1",
    "admissionNo": "SCH1-6A-01",
    "studentId": "aarav.6a01@sample-edu.org",
    "password": "Learn2026#01"
  }
]
```

#### Google Sheets Columns

Create a Google Sheet with two tabs:

1. **`Schools` tab columns**: `id` | `code` | `name` | `district` | `block`
2. **`Students` tab columns**: `id` | `schoolId` | `classId` | `classLabel` | `section` | `grade` | `name` | `rollNo` | `admissionNo` | `studentId` | `password`

#### Apps Script Web App Contract

Deploy a Google Apps Script Web App (`Execute as: Me`, `Who has access: Anyone`) implementing `doGet(e)` with four actions:

| Query Parameters | Required JSON Response |
| :--- | :--- |
| `?action=getSchools&query=...&district=...` | `[{ "id", "code", "name", "district", "block" }]` |
| `?action=getClasses&schoolId=...` | `[{ "id", "label", "section", "grade" }]` |
| `?action=getStudents&schoolId=...&classId=...&query=...` | `[{ "id", "name", "rollNo", "admissionNo" }]` (**NEVER include `studentId` or `password`!**) |
| `?action=getCredentials&studentId=...` | `{ "id", "studentId", "password", "name", "rollNo", "schoolName", "classLabel" }` |

Then enable the live sheet in your tenant config:

```js
credentials: {
  enabled: true,
  dataSource: 'sheets',
  sheetsEndpoint: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  rateLimit: { max: 10, windowMinutes: 10 },
  privacyNote: 'Your login details are for your personal school use only.',
}
```

> **Security Note:** The service worker (`sw.js`) explicitly excludes `/data/`, `script.google.com`, and all `action=get*` credential requests from caching. Always enforce server-side rate limiting in Apps Script as well.

#### Student Activity Responses & Certificate Tracking Sheet

If using `student.activityStudio` to collect activity links and certificate completions:

1. Create a Google Sheet with columns **A–J**:
   `Timestamp` | `Name of the Student` | `Name of the School` | `Grade / Class` | `Section` | `Activity 1: Comic Strip Link` | `Activity 2: Generated Image Link` | `Activity 3: Animated Character Link` | `Agreed for Certificate` | `Certificate Downloaded`
2. Open **Extensions → Apps Script** in that sheet and paste the contents of [`apps-script/student-activity-responses.gs`](apps-script/student-activity-responses.gs).
3. Run `setupSheet` once (if starting from an empty sheet), then click **Deploy → New deployment → Web app** (`Execute as: Me`, `Who has access: Anyone`).
4. Paste the Web App `/exec` URL into `student.activityStudio.sheetsEndpoint` in your tenant config (`config/tenants/<slug>.js`).

---

### 7. Deploy to GitHub Pages

No build step is needed — push the repository directly to GitHub.

#### Option A: One Repository per Tenant (Recommended for Production)
1. Fork or clone this template into a new repository (e.g. `my-org/north-district-portal`).
2. Add `config/tenants/north-district.js` and `assets/tenants/north-district/`.
3. Set `export const ACTIVE_TENANT = 'north-district';` in `config/active.js`.
4. (Optional) Update the static `<title>`, `<meta name="description">`, and `og:image` in `index.html` for non-JS social link crawlers.
5. In GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)`**.
6. Your portal goes live at `https://<org>.github.io/<repo>/`.

#### Option B: Single Multi-Tenant Repository (`?tenant=<slug>`)
1. Add multiple files under `config/tenants/` (e.g. `region-a.js`, `region-b.js`) and matching asset folders under `assets/tenants/`.
2. Enable GitHub Pages on the single repository.
3. Share tenant-specific URLs:
   - `https://<org>.github.io/<repo>/?tenant=region-a#/student`
   - `https://<org>.github.io/<repo>/?tenant=region-b#/student`
4. Both options support optional GA4 per tenant via `analytics.ga4MeasurementId`.

### 8. Google Analytics 4 (GA4) Setup & Privacy
GA4 is pre-wired for runtime injection (`js/config-loader.js` + `js/utils/analytics.js`) with zero hard-coded tracking tags:

1. Open `config/tenants/<slug>.js` (for Sikkim: `config/tenants/sikkim.js`).
2. Locate the `analytics` block at the bottom and set `ga4MeasurementId` to your GA4 Web Stream Measurement ID:
   ```js
   analytics: {
     ga4MeasurementId: 'G-XXXXXXXXXX',
   },
   ```
3. **Zero-tracking when empty:** If `ga4MeasurementId` is empty (`''`) or a placeholder (`G-XXXXXXXXXX`), `gtag.js` is not loaded and no analytics beacons are sent.
4. **DebugView support:** Append `?ga_debug=1` to the URL (e.g. `https://aeskills.github.io/Sikkim/?ga_debug=1#/student`) to verify events live in GA4 **Admin → DebugView**.
5. **Privacy safeguards:** `allow_google_signals` and `allow_ad_personalization_signals` are disabled. Tracked events never include student names, school names, roll numbers, passwords, or pasted Adobe Express URLs.
6. **Tracked events:** `page_view`, `section_switch`, `hero_cta_click`, `adobe_login_click`, `youtube_click`, `youtube_subscribe_click`, `portal_card_click`, `portal_click`, `video_play`, `idea_copy`, `demo_enlarge`, `activity_cta_click`, `activity_link_invalid`, `activity_link_submit`, `certificate_claim`, `certificate_download`, `qr_enlarge`, `app_download_click`, and `credential_reveal`.
