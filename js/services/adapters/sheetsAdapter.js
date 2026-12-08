/**
 * ============================================================================
 *  Google Sheets / Apps Script Adapter (Stubbed for Real Backend Connection)
 * ============================================================================
 *  To connect a real Google Sheet for a tenant:
 *    1. Create a Google Sheet with `Schools` and `Students` tabs (see README).
 *    2. Deploy a Google Apps Script Web App exposing the 4 GET actions below.
 *    3. In /config/tenants/<slug>.js set:
 *         credentials: {
 *           enabled: true,
 *           dataSource: 'sheets',
 *           sheetsEndpoint: 'https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec',
 *         }
 *
 *  REQUIRED APPS SCRIPT API CONTRACT:
 *  - GET ?action=getSchools&query=<q>&district=<d>
 *      -> [{ "id": "sch-001", "code": "SCH-1001", "name": "...", "district": "...", "block": "..." }]
 *
 *  - GET ?action=getClasses&schoolId=<schoolId>
 *      -> [{ "id": "cls-6a", "label": "Class 6", "section": "A", "grade": 6 }]
 *
 *  - GET ?action=getStudents&schoolId=<schoolId>&classId=<classId>&query=<q>
 *      -> [{ "id": "stu-001", "name": "...", "rollNo": "1", "admissionNo": "..." }]
 *      SECURITY: NEVER include `studentId` (login email) or `password` in this response!
 *
 *  - GET ?action=getCredentials&studentId=<recordId>
 *      -> { "id": "stu-001", "studentId": "student@school.edu", "password": "...", "name": "...", "rollNo": "1", "schoolName": "...", "classLabel": "Class 6 - Section A" }
 *      NOTE: Enforce server-side rate limiting inside Apps Script CacheService too.
 * ============================================================================
 */

import { getActiveConfig } from '../../config-loader.js';

async function callSheetsApi(action, params = {}) {
  const credsCfg = getActiveConfig().credentials || {};
  const endpoint = String(credsCfg.sheetsEndpoint || '').trim();

  if (!endpoint) {
    const err = new Error('Google Sheets endpoint is not configured.');
    err.userMessage = 'Student credential lookup is not connected to a live sheet yet. Set credentials.sheetsEndpoint in your tenant config.';
    throw err;
  }

  const url = new URL(endpoint);
  url.searchParams.set('action', action);
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== '') url.searchParams.set(k, String(v));
  }

  const timeoutMs = credsCfg.timeoutMs || 15000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Sheets endpoint returned HTTP ${res.status}`);
    }

    const payload = await res.json();
    if (payload && payload.error) {
      const err = new Error(payload.error);
      err.userMessage = payload.userMessage || payload.error;
      throw err;
    }
    return payload;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('Request timed out');
      timeoutErr.userMessage = 'The server took too long to respond. Please check your connection and try again.';
      throw timeoutErr;
    }
    throw err;
  }
}

export const sheetsAdapter = {
  /**
   * TODO: Verify your Apps Script `doGet` handles `action=getSchools`
   * with optional `query` and `district` parameters.
   */
  async getSchools(queryOrFilter = '') {
    const params = typeof queryOrFilter === 'object' && queryOrFilter !== null
      ? { query: queryOrFilter.query || '', district: queryOrFilter.district || '' }
      : { query: String(queryOrFilter || '') };
    return callSheetsApi('getSchools', params);
  },

  /**
   * TODO: Verify your Apps Script `doGet` handles `action=getClasses`
   * returning distinct classes & sections for the given `schoolId`.
   */
  async getClasses(schoolId) {
    return callSheetsApi('getClasses', { schoolId });
  },

  /**
   * TODO: Verify your Apps Script `doGet` handles `action=getStudents`
   * and strictly excludes credential columns from the JSON output.
   */
  async getStudents(schoolId, classId, query = '') {
    return callSheetsApi('getStudents', { schoolId, classId, query });
  },

  /**
   * TODO: Verify your Apps Script `doGet` handles `action=getCredentials`
   * for a single `studentId` record with server-side rate limiting.
   */
  async getCredentials(studentId) {
    return callSheetsApi('getCredentials', { studentId });
  },
};
