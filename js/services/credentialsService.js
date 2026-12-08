/**
 * ============================================================================
 *  Credentials Service
 * ============================================================================
 *  Single entry point for the student credential lookup flow.
 *  - Isolates adapter selection (`mock` vs `sheets`) from all views
 *  - Enforces client-side sliding-window rate limits on searches and reveals
 *  - Guarantees `getStudents()` never exposes login passwords
 * ============================================================================
 */

import { getActiveConfig } from '../config-loader.js';
import { mockAdapter } from './adapters/mockAdapter.js';
import { sheetsAdapter } from './adapters/sheetsAdapter.js';
import { template, formatDuration } from '../utils/dom.js';

const STORAGE_KEY_CREDS = 'edu_portal_rate_creds';
const STORAGE_KEY_SEARCH = 'edu_portal_rate_search';

function getAdapter() {
  const source = getActiveConfig().credentials?.dataSource || 'mock';
  return source === 'sheets' ? sheetsAdapter : mockAdapter;
}

function checkRateLimit(type) {
  const rl = getActiveConfig().credentials?.rateLimit;
  if (!rl) return;

  const isCreds = type === 'credentials';
  const max = isCreds ? (rl.max ?? 10) : (rl.searchMax ?? 60);
  const windowMinutes = isCreds ? (rl.windowMinutes ?? 10) : (rl.searchWindowMinutes ?? 10);
  const storageKey = isCreds ? STORAGE_KEY_CREDS : STORAGE_KEY_SEARCH;
  const now = Date.now();
  const windowMs = windowMinutes * 60 * 1000;

  let history = [];
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) history = JSON.parse(raw);
  } catch {
    history = [];
  }

  history = Array.isArray(history) ? history.filter((ts) => now - ts < windowMs) : [];

  if (history.length >= max) {
    const earliest = history[0];
    const retryAfterMs = Math.max(1000, windowMs - (now - earliest));
    const retryStr = formatDuration(retryAfterMs);
    const tpl = isCreds
      ? (rl.message || 'Too many credential lookups ({max} per {window} min). Try again in {retry}.')
      : (rl.searchMessage || 'Too many searches. Please wait {retry} and try again.');

    const err = new Error('Rate limit exceeded');
    err.isRateLimited = true;
    err.userMessage = template(tpl, { max, window: windowMinutes, retry: retryStr });
    err.retryAfterMs = retryAfterMs;
    throw err;
  }

  history.push(now);
  try {
    localStorage.setItem(storageKey, JSON.stringify(history));
  } catch {
    // Continue gracefully if storage is restricted
  }
}

export const credentialsService = {
  /**
   * Fetch schools matching an optional query and/or district filter.
   * @param {string|{ query?: string, district?: string }} [queryOrFilter]
   * @returns {Promise<Array<{ id: string, code?: string, name: string, district?: string, block?: string }>>}
   */
  async getSchools(queryOrFilter = '') {
    return getAdapter().getSchools(queryOrFilter);
  },

  /**
   * Fetch classes (and sections) available for a school.
   * @param {string} schoolId
   * @returns {Promise<Array<{ id: string, label: string, section?: string, grade?: number }>>}
   */
  async getClasses(schoolId) {
    return getAdapter().getClasses(schoolId);
  },

  /**
   * Search students for a school and class.
   * SECURITY: Strips any credential fields so passwords are NEVER returned here.
   * @param {string} schoolId
   * @param {string} classId
   * @param {string} [query]
   * @returns {Promise<Array<{ id: string, name: string, rollNo: string, admissionNo?: string }>>}
   */
  async getStudents(schoolId, classId, query = '') {
    if (String(query || '').trim().length > 0) {
      checkRateLimit('search');
    }
    const list = await getAdapter().getStudents(schoolId, classId, query);
    return (Array.isArray(list) ? list : []).map(({ id, name, rollNo, admissionNo, schoolId: sId, classId: cId }) => ({
      id,
      name,
      rollNo,
      admissionNo,
      schoolId: sId,
      classId: cId,
    }));
  },

  /**
   * Fetch credentials for ONE student on demand only.
   * Subject to client-side rate limiting.
   * @param {string} studentId
   * @returns {Promise<{ id: string, studentId: string, password: string, name: string, rollNo: string, schoolName?: string, classLabel?: string }>}
   */
  async getCredentials(studentId) {
    checkRateLimit('credentials');
    return getAdapter().getCredentials(studentId);
  },

  /** Clear client-side rate limit counters (useful during testing). */
  resetRateLimits() {
    try {
      localStorage.removeItem(STORAGE_KEY_CREDS);
      localStorage.removeItem(STORAGE_KEY_SEARCH);
    } catch {
      // ignore
    }
  },
};
