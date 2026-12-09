import { getActiveConfig } from '../config-loader.js';

const inFlightBySubmission = new Map();

function getEndpoint() {
  const cfg = getActiveConfig();
  return String(
    cfg.student?.activityStudio?.sheetsEndpoint
    || cfg.student?.activityStudio?.submissionEndpoint
    || '',
  ).trim();
}

async function postToSheets(endpoint, payload, timeoutMs = 15000) {
  const body = JSON.stringify(payload);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // `text/plain;charset=utf-8` avoids CORS preflight OPTIONS requests on Google Apps Script
    const res = await fetch(endpoint, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      keepalive: true,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { ok: false, status: res.status };
    }
    try {
      return await res.json();
    } catch {
      return { ok: true };
    }
  } catch (err) {
    clearTimeout(timer);
    if (err?.name === 'AbortError') return { ok: false, timedOut: true };

    // Fallback for strict redirect/CORS environments (idempotent via submissionId cache in Apps Script)
    try {
      await fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body,
        keepalive: true,
      });
      return { ok: true, opaque: true };
    } catch (fallbackErr) {
      return { ok: false, error: String(fallbackErr?.message || fallbackErr) };
    }
  }
}

/**
 * Submit a completed student activity response row to the configured Google Sheet Apps Script.
 * Columns written (A–J):
 * Timestamp | Name of the Student | Name of the School | Grade / Class | Section |
 * Activity 1: Comic Strip Link | Activity 2: Generated Image Link |
 * Activity 3: Animated Character Link | Agreed for Certificate | Certificate Downloaded
 */
export function submitActivityResponse({
  submissionId,
  name,
  school,
  grade,
  section,
  link1,
  link2,
  link3,
  agreed = true,
  certificateDownloaded = false,
} = {}) {
  const endpoint = getEndpoint();
  if (!endpoint) {
    return Promise.resolve({ skipped: true });
  }

  const payload = {
    action: 'submitActivity',
    submissionId,
    timestamp: new Date().toISOString(),
    name,
    school,
    grade,
    section: section || '',
    link1,
    link2,
    link3,
    agreedForCertificate: agreed ? 'Yes' : 'No',
    certificateDownloaded: certificateDownloaded ? 'Yes' : 'No',
  };

  const promise = postToSheets(endpoint, payload);
  if (submissionId) {
    inFlightBySubmission.set(submissionId, promise);
    promise.finally(() => {
      setTimeout(() => inFlightBySubmission.delete(submissionId), 30000);
    });
  }
  return promise;
}

/**
 * Update Column J (`Certificate Downloaded` -> "Yes") after the student downloads or prints
 * their certificate inside the preview modal.
 */
export async function markCertificateDownloaded({
  submissionId,
  name,
  school,
  link1,
  downloadType = 'PNG',
} = {}) {
  const endpoint = getEndpoint();
  if (!endpoint) {
    return { skipped: true };
  }

  const pending = submissionId ? inFlightBySubmission.get(submissionId) : null;
  if (pending) {
    try { await pending; } catch {}
  }

  return postToSheets(endpoint, {
    action: 'markDownloaded',
    submissionId,
    downloadType,
    name,
    school,
    link1,
  });
}
