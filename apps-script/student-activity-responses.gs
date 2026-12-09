/**
 * ============================================================================
 *  GOOGLE APPS SCRIPT — Student Activity Responses & Certificate Tracker
 * ============================================================================
 *  Matches Sheet Columns A–J:
 *    A: Timestamp
 *    B: Name of the Student
 *    C: Name of the School
 *    D: Grade / Class
 *    E: Section
 *    F: Activity 1: Comic Strip Link
 *    G: Activity 2: Generated Image Link
 *    H: Activity 3: Animated Character Link
 *    I: Agreed for Certificate
 *    J: Certificate Downloaded
 *
 *  SETUP STEPS:
 *    1. Open your Google Sheet -> Extensions -> Apps Script.
 *    2. Delete any code in Code.gs and paste this entire script.
 *    3. Update CONFIG.SHEET_NAME below if your tab is not the first sheet
 *       (leave '' to use the first tab automatically).
 *    4. Click Run -> select `setupSheet` (verifies/formats headers A1:J1).
 *    5. Click Deploy -> New deployment -> Select type: Web app:
 *         - Execute as: Me
 *         - Who has access: Anyone
 *    6. Copy the Web App URL (`https://script.google.com/macros/s/.../exec`)
 *       and paste it into `student.activityStudio.sheetsEndpoint` inside
 *       `/config/tenants/sikkim.js`.
 * ============================================================================
 */

var CONFIG = {
  // Tab name in your Google Sheet ('' uses the first tab automatically)
  SHEET_NAME: '',
  // Allowed Adobe Express prefixes (must match your tenant config)
  VALIDATE_ADOBE_LINKS: true,
  ALLOWED_LINK_PREFIXES: [
    'https://go.adobe.com/',
    'https://new.express.adobe.com/',
    'https://express.adobe.com/',
  ],
  // Prevents accidental double-clicks within this window (seconds)
  DEDUPE_WINDOW_SECONDS: 90,
  // How long submission IDs remain cached for marking "Certificate Downloaded" = "Yes"
  CACHE_TTL_SECONDS: 21600, // 6 hours (Apps Script max)
};

var HEADERS = [
  'Timestamp',
  'Name of the Student',
  'Name of the School',
  'Grade / Class',
  'Section',
  'Activity 1: Comic Strip Link',
  'Activity 2: Generated Image Link',
  'Activity 3: Animated Character Link',
  'Agreed for Certificate',
  'Certificate Downloaded',
];

var HEADER_BG = '#110a2a';
var HEADER_FG = '#ffffff';

/**
 * Optional manual runner to create & style Row 1 headers (A1:J1).
 */
function setupSheet() {
  var sheet = getTargetSheet_();
  ensureHeaders_(sheet);
  return 'Ready on sheet: ' + sheet.getName();
}

/**
 * Health check endpoint (visit the /exec URL in a browser to verify deployment).
 */
function doGet() {
  try {
    var sheet = getTargetSheet_();
    ensureHeaders_(sheet);
    return jsonOut_({
      ok: true,
      service: 'Student Activity Responses API',
      sheet: sheet.getName(),
      responsesCount: Math.max(0, sheet.getLastRow() - 1),
      columns: HEADERS,
    });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/**
 * Receives student activity submissions (`submitActivity`) and certificate download
 * updates (`markDownloaded`) from the portal frontend.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;

  try {
    var data = parsePayload_(e);
    var action = String(data.action || 'submitActivity').trim();

    if (!lock.tryLock(15000)) {
      return jsonOut_({ ok: false, error: 'Server busy. Please try again in a moment.' });
    }
    locked = true;

    var sheet = getTargetSheet_();
    ensureHeaders_(sheet);

    if (action === 'markDownloaded') {
      return jsonOut_(handleMarkDownloaded_(sheet, data));
    }

    return jsonOut_(handleSubmitActivity_(sheet, data));
  } catch (err) {
    return jsonOut_({
      ok: false,
      error: String(err && err.message ? err.message : err),
    });
  } finally {
    if (locked) {
      lock.releaseLock();
    }
  }
}

function handleSubmitActivity_(sheet, data) {
  var name = sanitizeCellText_(data.name);
  var school = sanitizeCellText_(data.school);
  var grade = sanitizeCellText_(data.grade);
  var section = sanitizeCellText_(data.section);
  var link1 = String(data.link1 || '').trim();
  var link2 = String(data.link2 || '').trim();
  var link3 = String(data.link3 || '').trim();
  var agreed = normalizeYesNo_(data.agreedForCertificate !== undefined ? data.agreedForCertificate : data.agreed, true);
  var downloaded = normalizeYesNo_(data.certificateDownloaded, false);
  var submissionId = String(data.submissionId || Utilities.getUuid()).trim();

  if (!name || !school || !grade) {
    return { ok: false, error: 'Missing required student details (Name, School, or Grade / Class).' };
  }
  if (!agreed) {
    return { ok: false, error: 'Certificate agreement is required.' };
  }
  if (!link1 || !link2 || !link3) {
    return { ok: false, error: 'All three activity links are required.' };
  }

  if (CONFIG.VALIDATE_ADOBE_LINKS) {
    if (!isValidAdobeUrl_(link1) || !isValidAdobeUrl_(link2) || !isValidAdobeUrl_(link3)) {
      return { ok: false, error: 'One or more activity links do not match an allowed Adobe Express prefix.' };
    }
  }

  var cache = CacheService.getScriptCache();

  // Idempotency guard: never insert the same submissionId twice
  var existingById = cache.get('row_' + submissionId);
  if (existingById) {
    return { ok: true, duplicate: true, row: Number(existingById), submissionId: submissionId };
  }

  // Accidental double-click dedupe guard
  var sigHash = digestKey_([name.toLowerCase(), school.toLowerCase(), grade.toLowerCase(), link1, link2, link3].join('|'));
  var existingBySig = cache.get('sig_' + sigHash);
  if (existingBySig) {
    cache.put('row_' + submissionId, existingBySig, CONFIG.CACHE_TTL_SECONDS);
    return { ok: true, deduplicated: true, row: Number(existingBySig), submissionId: submissionId };
  }

  var targetRow = sheet.getLastRow() + 1;
  var timestamp = data.timestamp ? new Date(data.timestamp) : new Date();
  if (isNaN(timestamp.getTime())) timestamp = new Date();

  var rowValues = [[
    timestamp,
    name,
    school,
    grade,
    section,
    link1,
    link2,
    link3,
    'Yes',
    downloaded ? 'Yes' : 'No',
  ]];

  var rowRange = sheet.getRange(targetRow, 1, 1, HEADERS.length);
  rowRange.setValues(rowValues);

  // Format data row cleanly so dark header styling does not bleed into Row 2
  rowRange
    .setBackground('#ffffff')
    .setFontColor('#0f172a')
    .setFontWeight('normal')
    .setVerticalAlignment('middle');

  sheet.getRange(targetRow, 1).setNumberFormat('dd mmm yyyy, hh:mm:ss am/pm');
  sheet.getRange(targetRow, 4, 1, 2).setHorizontalAlignment('center');
  sheet.getRange(targetRow, 9, 1, 2).setHorizontalAlignment('center');

  SpreadsheetApp.flush();

  cache.put('row_' + submissionId, String(targetRow), CONFIG.CACHE_TTL_SECONDS);
  cache.put('sig_' + sigHash, String(targetRow), CONFIG.DEDUPE_WINDOW_SECONDS);

  return {
    ok: true,
    row: targetRow,
    submissionId: submissionId,
    certificateDownloaded: downloaded ? 'Yes' : 'No',
  };
}

function handleMarkDownloaded_(sheet, data) {
  var submissionId = String(data.submissionId || '').trim();
  var name = sanitizeCellText_(data.name);
  var school = sanitizeCellText_(data.school);
  var link1 = String(data.link1 || '').trim();
  var cache = CacheService.getScriptCache();

  var targetRow = 0;
  if (submissionId) {
    var cachedRow = cache.get('row_' + submissionId);
    if (cachedRow) {
      var candidate = Number(cachedRow);
      if (candidate >= 2 && candidate <= sheet.getLastRow()) {
        var rowName = String(sheet.getRange(candidate, 2).getValue() || '').trim();
        var rowSchool = String(sheet.getRange(candidate, 3).getValue() || '').trim();
        if ((!name || rowName === name) && (!school || rowSchool === school)) {
          targetRow = candidate;
        }
      }
    }
  }

  // Fallback scan of the most recent 50 rows if cache expired
  if (!targetRow && name && school) {
    var lastRow = sheet.getLastRow();
    if (lastRow >= 2) {
      var startRow = Math.max(2, lastRow - 49);
      var count = lastRow - startRow + 1;
      var block = sheet.getRange(startRow, 1, count, HEADERS.length).getValues();
      for (var i = block.length - 1; i >= 0; i--) {
        var rName = String(block[i][1] || '').trim();
        var rSchool = String(block[i][2] || '').trim();
        var rLink1 = String(block[i][5] || '').trim();
        if (rName === name && rSchool === school && (!link1 || rLink1 === link1)) {
          targetRow = startRow + i;
          break;
        }
      }
    }
  }

  if (!targetRow) {
    return { ok: false, error: 'Matching submission row not found yet.' };
  }

  sheet.getRange(targetRow, 10).setValue('Yes');
  SpreadsheetApp.flush();

  return {
    ok: true,
    updatedRow: targetRow,
    certificateDownloaded: 'Yes',
  };
}

/* --------------------------------------------------------------------------
 *  INTERNAL HELPERS
 * ----------------------------------------------------------------------- */

function getTargetSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Script must be bound to a Google Sheet.');
  if (CONFIG.SHEET_NAME) {
    var named = ss.getSheetByName(CONFIG.SHEET_NAME);
    if (named) return named;
    return ss.insertSheet(CONFIG.SHEET_NAME);
  }
  return ss.getSheets()[0];
}

function ensureHeaders_(sheet) {
  if (sheet.getLastRow() > 0) return;

  var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange.setValues([HEADERS]);
  headerRange
    .setBackground(HEADER_BG)
    .setFontColor(HEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 38);
  sheet.setFrozenRows(1);

  var widths = [180, 210, 230, 130, 100, 290, 290, 290, 165, 175];
  for (var i = 0; i < widths.length; i++) {
    sheet.setColumnWidth(i + 1, widths[i]);
  }
}

function parsePayload_(e) {
  if (e && e.postData && e.postData.contents) {
    var raw = String(e.postData.contents).trim();
    if (raw.charAt(0) === '{') {
      return JSON.parse(raw);
    }
  }
  if (e && e.parameter) {
    if (e.parameter.payload) return JSON.parse(e.parameter.payload);
    return e.parameter;
  }
  throw new Error('Empty request payload.');
}

function isValidAdobeUrl_(url) {
  var s = String(url || '').trim();
  if (!s || /\s/.test(s)) return false;
  var lower = s.toLowerCase();
  for (var i = 0; i < CONFIG.ALLOWED_LINK_PREFIXES.length; i++) {
    var prefix = String(CONFIG.ALLOWED_LINK_PREFIXES[i] || '').toLowerCase();
    if (prefix && lower.indexOf(prefix) === 0 && lower.length > prefix.length) {
      var rest = lower.slice(prefix.length).replace(/\/+$/, '');
      if (rest && rest !== '...' && rest !== '....') {
        return true;
      }
    }
  }
  return false;
}

function sanitizeCellText_(val) {
  var s = String(val || '').replace(/[\r\n\t]+/g, ' ').trim();
  // Guard against spreadsheet formula injection
  if (/^[=+\-@]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function normalizeYesNo_(val, defaultVal) {
  if (val === undefined || val === null || val === '') return Boolean(defaultVal);
  if (typeof val === 'boolean') return val;
  var s = String(val).trim().toLowerCase();
  return s === 'true' || s === 'yes' || s === '1';
}

function digestKey_(input) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, input);
  return Utilities.base64EncodeWebSafe(raw);
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
