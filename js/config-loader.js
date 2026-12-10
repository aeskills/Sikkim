/**
 * ============================================================================
 *  Tenant Config Loader
 * ============================================================================
 *  Resolves the active tenant from `?tenant=<slug>` (preview override) or
 *  `/config/active.js`, merges with safe defaults, applies optional CSS theme
 *  overrides, syncs document meta/favicon/OG/PWA manifest, and injects GA4 if
 *  `analytics.ga4MeasurementId` is configured.
 * ============================================================================
 */

import { ACTIVE_TENANT } from '../config/active.js';
import baseTemplate from '../config/tenants/_template.js';
import { deepMerge } from './utils/dom.js';
import { isValidMeasurementId, isAnalyticsDebugMode } from './utils/analytics.js';

let activeConfig = null;
let activeTenantSlug = 'sample';
let manifestBlobUrl = null;

/** Sanitize tenant slug to safe characters only. */
function sanitizeSlug(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (!s || !/^[a-z0-9][a-z0-9_-]{0,48}$/.test(s) || s === '_template') return null;
  return s;
}

/** Resolve requested slug (?tenant=<slug> overrides ACTIVE_TENANT). */
export function resolveRequestedTenantSlug() {
  const params = new URLSearchParams(window.location.search);
  const queryTenant = params.get('tenant');
  if (queryTenant !== null && queryTenant.trim() !== '') {
    return { slug: sanitizeSlug(queryTenant), raw: queryTenant, fromQuery: true };
  }
  return { slug: sanitizeSlug(ACTIVE_TENANT) || 'sample', raw: ACTIVE_TENANT, fromQuery: false };
}

/** Convert 3/6-char hex color to RGB tuple, or null if not hex. */
function hexToRgb(hex) {
  const clean = String(hex || '').trim().replace(/^#/, '');
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(clean)) return null;
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function adjustHex(hex, factor) {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const out = rgb.map((c) => (factor >= 0 ? clamp(c + (255 - c) * factor) : clamp(c * (1 + factor))));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Map friendly tenant `theme` keys onto CSS custom properties. */
const THEME_MAP = {
  primary: '--color-primary',
  primaryHover: '--color-primary-hover',
  primaryDeep: '--color-primary-deep',
  primaryDarker: '--color-primary-darker',
  accent: '--color-accent',
  accentHover: '--color-accent-hover',
  accentActive: '--color-accent-active',
  accentDeep: '--color-accent-deep',
  accentSoft: '--color-accent-soft',
  accentInk: '--color-accent-ink',
  teal: '--color-teal',
  amber: '--color-amber',
  bgMain: '--color-bg-main',
  surface: '--color-surface',
  surfaceElevated: '--color-surface-elevated',
  surfaceMuted: '--color-surface-muted',
  surfaceSunken: '--color-surface-sunken',
  textPrimary: '--color-text-primary',
  textStrong: '--color-text-strong',
  textSecondary: '--color-text-secondary',
  textMuted: '--color-text-muted',
  border: '--color-border',
  radiusSm: '--radius-sm',
  radiusMd: '--radius-md',
  radiusLg: '--radius-lg',
  radiusXl: '--radius-xl',
  fontHeading: '--font-heading',
  fontBody: '--font-body',
  fontMono: '--font-mono',
};

function applyThemeOverrides(theme = {}) {
  const rootEl = document.documentElement;
  const rootStyle = rootEl.style;
  if (!theme || typeof theme !== 'object') {
    delete rootEl.dataset.themePreset;
    return;
  }

  if (theme.preset) rootEl.dataset.themePreset = String(theme.preset);
  else delete rootEl.dataset.themePreset;

  for (const [key, value] of Object.entries(theme)) {
    if (key === 'preset' || value == null || value === '') continue;
    const cssVar = key.startsWith('--') ? key : THEME_MAP[key];
    if (cssVar) rootStyle.setProperty(cssVar, String(value));
  }

  // Auto-derive companion shades when primary or accent is overridden without explicit sub-shades
  if (theme.primary) {
    const rgb = hexToRgb(theme.primary);
    if (rgb) {
      const [r, g, b] = rgb;
      if (!theme.primaryHover) rootStyle.setProperty('--color-primary-hover', adjustHex(theme.primary, 0.14));
      if (!theme.primaryDeep) rootStyle.setProperty('--color-primary-deep', adjustHex(theme.primary, -0.18));
      if (!theme.primaryDarker) rootStyle.setProperty('--color-primary-darker', adjustHex(theme.primary, -0.26));
      rootStyle.setProperty('--color-primary-light', `rgba(${r}, ${g}, ${b}, 0.06)`);
      rootStyle.setProperty('--color-primary-soft', `rgba(${r}, ${g}, ${b}, 0.12)`);
      rootStyle.setProperty('--color-primary-border', `rgba(${r}, ${g}, ${b}, 0.24)`);
      rootStyle.setProperty('--shadow-toggle-active', `0 2px 10px rgba(${r}, ${g}, ${b}, 0.38)`);
      rootStyle.setProperty('--shadow-btn-primary', `0 4px 12px rgba(${r}, ${g}, ${b}, 0.25)`);
      rootStyle.setProperty('--shadow-btn-primary-hover', `0 6px 16px rgba(${r}, ${g}, ${b}, 0.35)`);
    }
  }

  if (theme.accent) {
    const rgb = hexToRgb(theme.accent);
    if (rgb) {
      const [r, g, b] = rgb;
      if (!theme.accentHover) rootStyle.setProperty('--color-accent-hover', adjustHex(theme.accent, -0.12));
      if (!theme.accentActive) rootStyle.setProperty('--color-accent-active', adjustHex(theme.accent, -0.22));
      if (!theme.accentDeep) rootStyle.setProperty('--color-accent-deep', adjustHex(theme.accent, -0.25));
      if (!theme.accentSoft) rootStyle.setProperty('--color-accent-soft', `rgba(${r}, ${g}, ${b}, 0.12)`);
      if (!theme.accentInk) rootStyle.setProperty('--color-accent-ink', adjustHex(theme.accent, -0.25));
      rootStyle.setProperty('--color-accent-tint', `rgba(${r}, ${g}, ${b}, 0.06)`);
      rootStyle.setProperty('--color-accent-border', `rgba(${r}, ${g}, ${b}, 0.25)`);
      rootStyle.setProperty('--color-accent-hover-border', `rgba(${r}, ${g}, ${b}, 0.45)`);
      rootStyle.setProperty('--shadow-input-focus', `0 6px 22px rgba(${r}, ${g}, ${b}, 0.22)`);
      rootStyle.setProperty('--shadow-badge', `0 2px 10px rgba(${r}, ${g}, ${b}, 0.1)`);
    }
  }
}

/** Sync page meta tags, favicon, Open Graph, ambient background and dynamic PWA manifest. */
function applyBrandAndMeta(cfg) {
  const { brand, pwa } = cfg;
  const setAttr = (selector, attr, val) => {
    if (!val) return;
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };

  document.title = brand.appName;
  setAttr('meta[name="description"]', 'content', brand.description);
  setAttr('meta[name="application-name"]', 'content', brand.appName);
  setAttr('meta[name="apple-mobile-web-app-title"]', 'content', brand.shortName || brand.appName);
  setAttr('meta[name="theme-color"]', 'content', pwa?.themeColor || '#ffffff');

  const absOgImage = brand.ogImage ? new URL(brand.ogImage, window.location.href).href : '';
  setAttr('meta[property="og:title"]', 'content', brand.appName);
  setAttr('meta[property="og:site_name"]', 'content', brand.appName);
  setAttr('meta[property="og:description"]', 'content', brand.description);
  setAttr('meta[property="og:image"]', 'content', absOgImage);
  setAttr('meta[name="twitter:title"]', 'content', brand.appName);
  setAttr('meta[name="twitter:description"]', 'content', brand.description);
  setAttr('meta[name="twitter:image"]', 'content', absOgImage);

  // Favicon & Apple touch icon
  if (brand.favicon) {
    const fav = document.getElementById('favicon-link') || document.querySelector('link[rel="icon"]');
    if (fav) {
      fav.setAttribute('href', brand.favicon);
      fav.setAttribute('type', brand.favicon.endsWith('.png') ? 'image/png' : 'image/svg+xml');
    }
  }
  const appleIcon = document.getElementById('apple-icon-link');
  if (appleIcon && (brand.appleTouchIcon || brand.favicon)) {
    appleIcon.setAttribute('href', brand.appleTouchIcon || brand.favicon);
  }

  // Optional ambient scenic background image
  const bgEl = document.getElementById('site-bg-image');
  if (bgEl) {
    if (brand.backgroundImage) {
      bgEl.style.backgroundImage = `url('${brand.backgroundImage.replace(/'/g, "\\'")}')`;
      bgEl.classList.add('has-bg-image');
    } else {
      bgEl.style.backgroundImage = '';
      bgEl.classList.remove('has-bg-image');
    }
  }

  // Tenant-driven dynamic PWA manifest via Blob URL
  try {
    const manifestLink = document.getElementById('manifest-link');
    if (manifestLink) {
      if (manifestBlobUrl) URL.revokeObjectURL(manifestBlobUrl);
      const base = window.location.href.split('#')[0].split('?')[0];
      const baseDir = base.endsWith('/') ? base : base.slice(0, base.lastIndexOf('/') + 1);
      const iconHref = new URL(brand.favicon || 'assets/tenants/sample/favicon.svg', baseDir).href;
      const firstRoute = getFirstEnabledRoute(cfg);
      const manifestData = {
        name: brand.appName,
        short_name: brand.shortName || brand.appName,
        description: brand.description,
        start_url: `${baseDir}#${firstRoute}`,
        scope: baseDir,
        display: 'standalone',
        orientation: 'portrait-primary',
        theme_color: pwa?.themeColor || cfg.theme?.surface || '#ffffff',
        background_color: pwa?.backgroundColor || cfg.theme?.bgMain || '#f8fafc',
        icons: [
          {
            src: iconHref,
            sizes: 'any',
            type: iconHref.endsWith('.png') ? 'image/png' : 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      };
      const blob = new Blob([JSON.stringify(manifestData, null, 2)], { type: 'application/manifest+json' });
      manifestBlobUrl = URL.createObjectURL(blob);
      manifestLink.setAttribute('href', manifestBlobUrl);
    }
  } catch {
    // Keep static manifest.webmanifest fallback
  }
}

/** Inject GA4 gtag script at runtime ONLY when measurementId is set and valid. */
function initRuntimeAnalytics(cfg) {
  const rawId = String(cfg.analytics?.ga4MeasurementId || '').trim();
  if (!rawId) return;
  if (!isValidMeasurementId(rawId)) {
    console.warn(`[analytics] Ignoring invalid or placeholder GA4 Measurement ID: "${rawId}"`);
    return;
  }
  const id = rawId.toUpperCase();
  if (document.querySelector(`script[data-ga4-id="${id}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
  window.gtag('js', new Date());
  const configOpts = {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    transport_type: 'beacon',
  };
  if (isAnalyticsDebugMode()) {
    configOpts.debug_mode = true;
  }
  window.gtag('config', id, configOpts);

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  script.dataset.ga4Id = id;
  document.head.appendChild(script);
}

/** Load and activate the tenant configuration. */
export async function loadTenantConfig() {
  const { slug, raw } = resolveRequestedTenantSlug();
  let mod = null;
  let loadedSlug = slug;

  if (slug) {
    try {
      mod = await import(`../config/tenants/${slug}.js`);
    } catch (err) {
      console.warn(`[config-loader] Unknown or invalid tenant "${raw}". Falling back to "sample".`, err);
      loadedSlug = 'sample';
    }
  } else {
    console.warn(`[config-loader] Invalid tenant slug "${raw}". Falling back to "sample".`);
    loadedSlug = 'sample';
  }

  if (!mod) {
    mod = await import('../config/tenants/sample.js');
    loadedSlug = 'sample';
  }

  const rawTenant = mod.default || mod;
  const merged = deepMerge(baseTemplate, rawTenant);

  // Preserve exact tenant portals arrays (do not partially merge array indices)
  if (rawTenant.portals?.studentActivities) {
    merged.portals.studentActivities = rawTenant.portals.studentActivities;
  }
  if (rawTenant.portals?.educatorCpd) {
    merged.portals.educatorCpd = rawTenant.portals.educatorCpd;
  }
  if (rawTenant.loginSteps?.student) {
    merged.loginSteps.student = rawTenant.loginSteps.student;
  }
  if (rawTenant.loginSteps?.educator) {
    merged.loginSteps.educator = rawTenant.loginSteps.educator;
  }
  // Keep raw theme object cleanly so empty theme = reference defaults
  merged.theme = rawTenant.theme ? { ...rawTenant.theme } : {};
  merged._tenantSlug = loadedSlug;

  activeConfig = merged;
  activeTenantSlug = loadedSlug;

  applyThemeOverrides(merged.theme);
  applyBrandAndMeta(merged);
  initRuntimeAnalytics(merged);

  return merged;
}

export function getActiveConfig() {
  if (!activeConfig) {
    throw new Error('Tenant config accessed before loadTenantConfig() completed.');
  }
  return activeConfig;
}

export function getActiveTenantSlug() {
  return activeTenantSlug;
}

/* ----------------------------------------------------------------------------
 * SECTION / NAV / ROUTE ADAPTATION HELPERS
 * ------------------------------------------------------------------------- */

const NAV_DEFINITIONS = {
  student: [
    { key: 'login', route: '/student/login', icon: 'log-in', defaultLabel: 'How to Login', defaultShort: 'Login' },
    { key: 'activities', route: '/student/activities', icon: 'sparkles', defaultLabel: 'Student Activities', defaultShort: 'Activities' },
    { key: 'app', route: '/student/app', icon: 'smartphone', defaultLabel: 'Download the App', defaultShort: 'Get App' },
  ],
  educator: [
    { key: 'login', route: '/educator/login', icon: 'log-in', defaultLabel: 'Teacher Login', defaultShort: 'Login' },
    { key: 'cpd', route: '/educator/cpd', icon: 'presentation', defaultLabel: 'Teacher Training / CPD', defaultShort: 'CPD' },
    { key: 'app', route: '/educator/app', icon: 'smartphone', defaultLabel: 'Download the App', defaultShort: 'Get App' },
  ],
};

/** Return array of enabled section keys: subset of ['student', 'educator']. */
export function getEnabledSections(cfg = activeConfig) {
  const list = [];
  if (cfg?.sections?.student?.enabled !== false) list.push('student');
  if (cfg?.sections?.educator?.enabled !== false) list.push('educator');
  return list.length ? list : ['student'];
}

/** Return array of enabled nav item descriptors for a section. */
export function getEnabledNavItems(section, cfg = activeConfig) {
  const secCfg = cfg?.sections?.[section];
  if (!secCfg || secCfg.enabled === false) return [];
  const defs = NAV_DEFINITIONS[section] || [];
  return defs
    .filter((d) => secCfg.nav?.[d.key]?.enabled !== false)
    .map((d) => {
      const itemCfg = secCfg.nav?.[d.key] || {};
      return {
        key: d.key,
        route: d.route,
        icon: d.icon,
        label: itemCfg.label || d.defaultLabel,
        short: itemCfg.short || d.defaultShort,
      };
    });
}

/** Return first enabled home route (e.g. '/student' or '/educator'). */
export function getFirstEnabledRoute(cfg = activeConfig) {
  const enabled = getEnabledSections(cfg);
  return `/${enabled[0]}`;
}

/** Check whether a route is currently enabled by the tenant config. */
export function isRouteEnabled(path, cfg = activeConfig) {
  if (path === '/student') return cfg?.sections?.student?.enabled !== false;
  if (path === '/educator') return cfg?.sections?.educator?.enabled !== false;
  for (const sec of ['student', 'educator']) {
    if (cfg?.sections?.[sec]?.enabled === false) continue;
    const items = getEnabledNavItems(sec, cfg);
    if (items.some((i) => i.route === path)) return true;
  }
  return false;
}

/** Resolve human page title for document.title (`<Page> | <brand.appName>`). */
export function getPageTitleForRoute(path, cfg = activeConfig) {
  if (path === '/getCredentials') return cfg.credentialsPortal?.pageTitle || 'Get Credentials';
  if (path === '/student') return `${cfg.sections.student.label || 'Student'} Home`;
  if (path === '/educator') return `${cfg.sections.educator.label || 'Educator'} Home`;
  for (const sec of ['student', 'educator']) {
    const items = getEnabledNavItems(sec, cfg);
    const hit = items.find((i) => i.route === path);
    if (hit) return hit.label;
  }
  return cfg.notFound?.title || 'Page Not Found';
}

/** Simple i18n lookup with fallback. */
export function t(key, fallback = '') {
  const cfg = activeConfig;
  const locale = cfg?.i18n?.defaultLocale || 'en';
  const dict = cfg?.i18n?.locales?.[locale] || cfg?.i18n?.locales?.en || {};
  return dict[key] ?? fallback;
}
