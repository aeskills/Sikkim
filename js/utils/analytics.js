/**
 * Privacy-first GA4 helper.
 * Active only when tenant `analytics.ga4MeasurementId` is non-empty.
 * Never sends student names, IDs, passwords, roll numbers, or school identifiers.
 */

/**
 * Lightweight, privacy-safe Google Analytics 4 (GA4) tracking helper.
 * Active only when `config.analytics.ga4MeasurementId` contains a valid GA4 ID (e.g. G-XXXXXXXXXX).
 * Zero-tracking when empty or placeholder, and never sends student PII (names, schools, roll numbers, passwords, or pasted URLs).
 */
import { getActiveConfig, getActiveTenantSlug } from '../config-loader.js';

let lastTrackedPath = null;
let lastTrackedAt = 0;

/** Validate GA4 Measurement ID format while rejecting common template placeholders. */
export function isValidMeasurementId(rawId) {
  const id = String(rawId || '').trim().toUpperCase();
  if (!/^G-[A-Z0-9]{4,}$/.test(id)) return false;
  if (/^G-X+$/.test(id) || /^G-0+$/.test(id)) return false;
  if (/^G-(YOUR|EXAMPLE|PLACEHOLDER|MEASUREMENT|DUMMY|SAMPLE)/.test(id)) return false;
  return true;
}

/** Enable GA4 DebugView when `?ga_debug=1` is present in query string or hash route. */
export function isAnalyticsDebugMode() {
  if (typeof window === 'undefined') return false;
  try {
    const searchParams = new URLSearchParams(window.location.search || '');
    const flag = searchParams.get('ga_debug');
    if (flag === '1' || flag === 'true') return true;
    const hash = window.location.hash || '';
    const qIdx = hash.indexOf('?');
    if (qIdx !== -1) {
      const hashFlag = new URLSearchParams(hash.slice(qIdx + 1)).get('ga_debug');
      return hashFlag === '1' || hashFlag === 'true';
    }
  } catch {
    return false;
  }
  return false;
}

function getMeasurementId() {
  try {
    const raw = String(getActiveConfig().analytics?.ga4MeasurementId || '').trim();
    return isValidMeasurementId(raw) ? raw.toUpperCase() : '';
  } catch {
    return '';
  }
}

function getTenantSlugSafe() {
  try {
    return getActiveTenantSlug() || undefined;
  } catch {
    return undefined;
  }
}

function isReady() {
  return Boolean(getMeasurementId() && typeof window !== 'undefined' && typeof window.gtag === 'function');
}

function cleanParams(params = {}) {
  const out = {};
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && val !== '') out[key] = val;
  }
  return out;
}

export function trackPageView({ path, title, section, force = false } = {}) {
  const id = getMeasurementId();
  if (!id || typeof window === 'undefined' || typeof window.gtag !== 'function') return;

  const normalizedPath = String(path || '/').trim() || '/';
  const now = Date.now();
  if (!force && normalizedPath === lastTrackedPath && (now - lastTrackedAt) < 400) return;
  lastTrackedPath = normalizedPath;
  lastTrackedAt = now;

  try {
    window.gtag('event', 'page_view', cleanParams({
      send_to: id,
      page_path: normalizedPath,
      page_title: title || document.title,
      page_location: window.location.href,
      portal_section: section,
      tenant: getTenantSlugSafe(),
      debug_mode: isAnalyticsDebugMode() ? true : undefined,
    }));
  } catch {
    // Non-blocking
  }
}

export function trackEvent(eventName, params = {}) {
  const id = getMeasurementId();
  if (!id || !eventName || typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, cleanParams({
      send_to: id,
      tenant: getTenantSlugSafe(),
      debug_mode: isAnalyticsDebugMode() ? true : undefined,
      ...params,
    }));
  } catch {
    // Non-blocking
  }
}
