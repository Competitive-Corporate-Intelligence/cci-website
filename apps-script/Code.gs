/**
 * Backend for the contact form on cc-int.eu (src/pages/Contact.astro).
 *
 * Deploy as a web app with:
 *   Execute as: Me (the CCI execution account, see README.md)
 *   Who has access: Anyone
 *
 * See README.md in this directory for the full one-time setup.
 */

var SHEET_ID = '1ppWy8VkemIYQHFns_IKIp-15g_tuOXhvEf5LY8_nbW0';
var SHEET_NAME = 'Enquiries';

// Who is told about each new enquiry. Replies go straight to the sender
// (the notification's Reply-To is the address they entered).
var NOTIFICATION_RECIPIENTS = ['info@cc-int.eu'];

// Send the person a short "we received your enquiry" email. It is sent from
// the account the web app executes as, so that account should be
// info@cc-int.eu (see README.md, step 0).
var SEND_CONFIRMATION = true;
var CONFIRMATION_FROM_NAME = 'CCI – Competitive Corporate Intelligence';
var CONFIRMATION_SUBJECT = 'We received your enquiry – CCI';
function confirmationBody_(name) {
  return (name ? 'Dear ' + name + ',\n\n' : 'Hello,\n\n') +
    'Thank you for contacting CCI – Competitive Corporate Intelligence Ltd. ' +
    'We have received your enquiry and will reply to this email address.\n\n' +
    'Please do not send confidential documents or personal information relating ' +
    'to an investigation until we have agreed an appropriate communication channel.\n\n' +
    'CCI – Competitive Corporate Intelligence Ltd.\n' +
    '7 Sofia Street, 9000 Varna, Bulgaria\n' +
    'Mobile: +359 878 806 495\n' +
    'https://cc-int.eu';
}

// Field length limits (characters).
var LIMITS = { name: 200, email: 254, subject: 300, message: 10000, page: 200 };

function doPost(e) {
  Logger.log('doPost: received request');

  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    Logger.log('doPost: failed to parse body: ' + err);
    return jsonResponse_({ ok: false, error: 'Invalid request body' });
  }

  try {
    if (body.action === 'submitContact') {
      return jsonResponse_(submitContact_(body));
    }
    Logger.log('doPost: unknown action ' + body.action);
    return jsonResponse_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    Logger.log('doPost: caught error: ' + err);
    return jsonResponse_({ ok: false, error: 'Server error' });
  }
}

function submitContact_(body) {
  // Honeypot: the real client never sends a non-empty "company" field.
  // Silently accept without writing anything.
  if (body.company) {
    Logger.log('submitContact_: honeypot triggered, skipping write');
    return { ok: true };
  }

  var data = {
    name: clean_(body.name, LIMITS.name),
    email: clean_(body.email, LIMITS.email),
    subject: clean_(body.subject, LIMITS.subject),
    message: clean_(body.message, LIMITS.message),
    page: clean_(body.page, LIMITS.page),
  };

  if (!data.name || !isEmail_(data.email)) {
    return { ok: false, error: 'Name and a valid email address are required.' };
  }

  var sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  sheet.appendRow([
    new Date(),
    sheetSafe_(data.name),
    sheetSafe_(data.email),
    sheetSafe_(data.subject),
    sheetSafe_(data.message),
    sheetSafe_(data.page),
  ]);
  Logger.log('submitContact_: row appended');

  notifyTeam_(data);
  notifySubmitter_(data);

  return { ok: true };
}

function clean_(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

function isEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Stop values such as "=HYPERLINK(...)" from being treated as formulas.
function sheetSafe_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// A name of exactly "test" (any case) skips both emails, so QA submissions
// only land in the Sheet. Email failures are logged, never thrown: a mail
// problem must not make a saved enquiry look failed.
function isTest_(name) {
  return String(name || '').trim().toLowerCase() === 'test';
}

function notifyTeam_(data) {
  if (isTest_(data.name)) {
    Logger.log('notifyTeam_: skipping, name is "test"');
    return;
  }
  try {
    MailApp.sendEmail({
      to: NOTIFICATION_RECIPIENTS.join(','),
      replyTo: data.email,
      subject: 'Website enquiry – ' + (data.subject || data.name),
      body: [
        'New enquiry from the cc-int.eu contact form:',
        '',
        'Name: ' + data.name,
        'Email: ' + data.email,
        'Subject: ' + data.subject,
        '',
        data.message,
        '',
        '—',
        'Reply to this email to answer the sender directly.',
      ].join('\n'),
    });
    Logger.log('notifyTeam_: notification sent');
  } catch (err) {
    Logger.log('notifyTeam_: failed to send notification: ' + err);
  }
}

function notifySubmitter_(data) {
  if (!SEND_CONFIRMATION || isTest_(data.name)) {
    Logger.log('notifySubmitter_: skipped');
    return;
  }
  try {
    GmailApp.sendEmail(data.email, CONFIRMATION_SUBJECT, confirmationBody_(data.name), {
      name: CONFIRMATION_FROM_NAME,
    });
    Logger.log('notifySubmitter_: confirmation sent');
  } catch (err) {
    Logger.log('notifySubmitter_: failed to send confirmation: ' + err);
  }
}

// Run once from the editor (select it in the function dropdown, click Run)
// as the execution account, to grant all scopes before the first real
// submission. Sends two test emails to the notification recipients.
function debugAuthorize() {
  var sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  Logger.log('debugAuthorize: got sheet=' + (sheet ? sheet.getName() : 'null — run initHeaders first'));

  MailApp.sendEmail({
    to: NOTIFICATION_RECIPIENTS.join(','),
    subject: 'debugAuthorize: MailApp test (CCI contact form)',
    body: 'If you received this, team notifications will work.',
  });
  GmailApp.sendEmail(NOTIFICATION_RECIPIENTS[0], 'debugAuthorize: GmailApp test (CCI contact form)',
    'If you received this, confirmation emails will work. Check the From address: it is what enquirers will see.',
    { name: CONFIRMATION_FROM_NAME });

  Logger.log('debugAuthorize: all checks passed');
}

// Creates the "Enquiries" tab (if missing) with its header row. Leaves a tab
// that already has any content untouched.
function initHeaders() {
  var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  } else if (sheet.getLastRow() > 0) {
    Logger.log('initHeaders: "' + SHEET_NAME + '" already has content, leaving it untouched');
    return;
  }
  sheet.appendRow(['Timestamp', 'Name', 'Email', 'Subject', 'Message', 'Page']);
  sheet.setFrozenRows(1);
  Logger.log('initHeaders: header row created on "' + SHEET_NAME + '"');
}
