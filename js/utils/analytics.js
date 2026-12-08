/**
 * Privacy-first GA4 helper.
 * Active only when tenant `analytics.ga4MeasurementId` is non-empty.
 * Never sends student names, IDs, passwords, roll numbers, or school identifiers.
 */

import { getActiveConfig } from '../config-loader.js';

let lastTrackedPath = null;

function getMeasurementId() {
  try {
    return String(getActiveConfig().analytics?.ga4MeasurementId || '').trim();
  } catch {
    return '';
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
  if (!isReady()) return;
  const normalizedPath = String(path || '/').trim() || '/';
  if (!force && normalizedPath === lastTrackedPath) return;
  lastTrackedPath = normalizedPath;

  try {
    window.gtag('event', 'page_view', cleanParams({
      send_to: getMeasurementId(),
      page_path: normalizedPath,
      page_title: title || document.title,
      page_location: window.location.href,
      portal_section: section,
    }));
  } catch {
    // Non-blocking
  }
}

export function trackEvent(eventName, params = {}) {
  if (!isReady() || !eventName) return;
  try {
    window.gtag('event', eventName, cleanParams({
      send_to: getMeasurementId(),
      ...params,
    }));
  } catch {
    // Non-blocking
  }
}
