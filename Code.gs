/****************************************************************
 *  CULFEST PASS SYSTEM  (Google Apps Script) — 100% FREE
 *  Registrations come from the faculty's Google Form. You paste/import
 *  the form responses into the "Form Data" tab of THIS spreadsheet.
 *
 *  • Pass portal: type a student's email → see their details + events → email them ONE QR.
 *  • Scanner: volunteers pick Category → Event; a scan is green if the student registered for that event.
 *
 *  Create this Sheet + script with your COLLEGE Google account (1,500 emails/day).
 *  After ANY change: Deploy → Manage deployments → ✏️ → Version: New version → Deploy
 ****************************************************************/

/******************** SETTINGS ********************/
const FEST_NAME   = 'Culfest 2026 - समन्वय';
const PASS_PREFIX = 'CU';            // ticket codes look like CU-1001
const ADMIN_PIN   = '482913';        // PIN for the portal + scanner. CHANGE IT.
const MAX_EVENTS  = 3;               // students with more events than this are flagged
const SCANS_PER_EVENT = 1;           // how many times one QR can enter the same event
const WEBSITE_URL = 'https://pixelgokhale.github.io/CULFEST-2026/';

/* Column names in "Form Data" are found automatically (email, name, phone, department, event…).
   Only if the portal's "Check data" shows a wrong column, type the exact heading here: */
const COLUMN_OVERRIDES = { email: '', name: '', phone: '', department: '', events: [] };
const CACHE_SECONDS = 900;
/* The form spells some events differently in its 1st/2nd/3rd event lists. Each spelling on the left
   is counted as the event on the right (the name used on the website and in the scanner). */
const EVENT_ALIASES = {
  'Mehendi': 'Mehndi',
  'Jugalbandhi (instruemntal)': 'Jugalbandhi (Instrumental)',
  'Jugalbandhi dance (east meets west)': 'Jugalbandhi Dance (East meets West)'
};
/**************************************************/

const VERSION    = 11;
const FORM_SHEET = 'Form Data';
const PASS_SHEET = 'Passes';
const PASS_HEAD  = ['Ticket Code', 'Full Name', 'Department', 'Email', 'Phone', 'Events', 'No. of Events', 'QR Sent On', 'Token'];
const P = { TICKET: 1, NAME: 2, DEPT: 3, EMAIL: 4, PHONE: 5, EVENTS: 6, COUNT: 7, SENT: 8, TOKEN: 9 };
const SCAN_SHEET = 'Scans';
const SCAN_HEAD  = ['Time', 'Ticket Code', 'Full Name', 'Email', 'Category', 'Event', 'Scanned By', 'Venue'];
const ABSENT_SHEET = "Didn't Come";
const ABSENT_HEAD  = ['Time', 'Ticket Code', 'Full Name', 'Department', 'Email', 'Category', 'Event', 'Marked By'];

/** Run once from the editor (and again after pasting a new version) */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(FORM_SHEET)) {
    const f = ss.insertSheet(FORM_SHEET, 0);
    f.getRange(1, 1).setValue('Paste the Google Form responses here (including the heading row).');
  }
  passSheet_(); scanSheet_(); absentSheet_();
  const aliases = GmailApp.getAliases();   // asks for Gmail permission once, so you can send from an alias
  UrlFetchApp.fetch('https://api.qrserver.com/v1/create-qr-code/?size=50x50&data=test');
  CacheService.getScriptCache().removeAll(['stu_n', 'pm_n']);
  Logger.log('Ready (version ' + VERSION + '). Sending from: ' + (sender_().from || Session.getEffectiveUser().getEmail()) +
             ' | Other addresses you can send from: ' + (aliases.join(', ') || 'none') +
             ' | Emails left today: ' + MailApp.getRemainingDailyQuota() + ' | Sheet: ' + ss.getUrl());
}

function doGet(e)  { return respond_(e.parameter || {}); }
function doPost(e) {
  let p = {};
  try { p = JSON.parse(e.postData.contents); } catch (err) { p = e.parameter || {}; }
  return respond_(p);
}

function respond_(p) {
  let out;
  try {
    if (p.action && p.action !== 'info') requirePin_(p.pin);
    switch (p.action) {
      case 'info':     out = { ok: true, version: VERSION, now: Date.now() }; break;
      case 'lookup':   out = lookup_(p);   break;
      case 'issue':    out = issue_(p);    break;
      case 'issueAll': out = issueAll_(p); break;
      case 'students': out = studentList_(p); break;
      case 'issueMany': out = issueMany_(p); break;
      case 'upload':   out = upload_(p);   break;
      case 'check':    out = check_(p);    break;
      case 'checkin':  out = checkIn_(p);  break;
      case 'undo':     out = undo_(p);     break;
      case 'list':     out = list_(p);     break;
      case 'absent':   out = absent_(p);   break;
      case 'groups':   out = groups_(p);   break;
      case 'senders':  out = senders_(p);  break;
      case 'setSender': out = setSender_(p); break;
      default:         out = { ok: true, message: FEST_NAME + ' API is running.' };
    }
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ======================= Reading the form data ======================= */

/** Works out which column is which, from the heading row */
function columns_(head) {
  const H = head.map(h => String(h).trim()), low = H.map(h => h.toLowerCase());
  const byName = name => { const i = H.findIndex(h => h.toLowerCase() === String(name).toLowerCase()); return i; };
  const pick = (over, test, avoid) => {
    if (over) return byName(over);
    let i = low.findIndex(h => test.test(h) && !(avoid && avoid.test(h)));
    return i;
  };
  const c = {
    email: pick(COLUMN_OVERRIDES.email, /e-?mail/),
    name: pick(COLUMN_OVERRIDES.name, /\bname\b/, /(college|institute|university|department|dept|event|team|father|mother|guardian|parent|school|leader)/),
    phone: pick(COLUMN_OVERRIDES.phone, /(phone|mobile|contact|whats ?app|number)/, /(roll|enrol|id|reg)/),
    department: pick(COLUMN_OVERRIDES.department, /(department|dept|branch|course|stream|program|class)/)
  };
  c.events = (COLUMN_OVERRIDES.events && COLUMN_OVERRIDES.events.length)
    ? COLUMN_OVERRIDES.events.map(byName).filter(i => i >= 0)
    : low.map((h, i) => /(event|competition|participat)/.test(h) && !/(team|member|leader|size|number|count|category|type|date|time|venue|fee|payment)/.test(h)
                         && !(/name/.test(h) && !/event|competition/.test(h)) ? i : -1).filter(i => i >= 0);
  c.heads = H;
  return c;
}

/** All students from "Form Data", one entry per email, with their events (no duplicates) */
function students_(fresh) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FORM_SHEET);
  if (!sh || sh.getLastRow() < 2) return { cols: null, map: {}, rows: 0 };
  const tag = String(sh.getLastRow()) + 'x' + sh.getLastColumn();
  const hit = fresh ? null : bigGet_('stu', tag);
  if (hit) return JSON.parse(hit);
  const data = sh.getDataRange().getValues();
  const cols = columns_(data[0]);
  const map = {};
  if (cols.email >= 0) {
    for (let r = 1; r < data.length; r++) {
      const row = data[r], email = normEmail_(row[cols.email]);
      if (!email) continue;
      const s = map[email] || (map[email] = { email, name: '', department: '', phone: '', events: [], rows: 0 });
      s.rows++;
      if (cols.name >= 0 && String(row[cols.name]).trim()) s.name = String(row[cols.name]).trim().replace(/\s+/g, ' ');
      if (cols.department >= 0 && String(row[cols.department]).trim()) s.department = String(row[cols.department]).trim();
      if (cols.phone >= 0 && String(row[cols.phone]).trim()) s.phone = String(row[cols.phone]).replace(/[^\d+]/g, '');
      cols.events.forEach(ci => String(row[ci] || '').split(/[,;\n]+/).map(x => canonEvent_(x.trim())).filter(Boolean).forEach(ev => {
        if (!s.events.some(x => normEvent_(x) === normEvent_(ev))) s.events.push(ev);
      }));
    }
  }
  const out = { cols, map, rows: data.length - 1 };
  bigPut_('stu', tag, JSON.stringify(out));
  return out;
}

/* ======================= Pass portal ======================= */

function lookup_(p) {
  const email = normEmail_(p.email);
  if (!email) throw new Error('Type a valid email address.');
  const st = students_(!!p.fresh), s = st.map[email];
  const pass = passByEmail_(email);
  if (!s && !pass) return { ok: true, found: false, email };
  return { ok: true, found: true, student: s || null, pass: pass ? publicPass_(pass) : null, max: MAX_EVENTS };
}

/** Creates (or updates) the student's single QR pass and emails it */
function issue_(p) {
  const email = normEmail_(p.email);
  const res = issueOne_(email, true, !!p.resend);
  return { ok: true, pass: publicPass_(res.pass), emailed: res.emailed, created: res.created };
}

function issueOne_(email, sendMail, forceSend, resendBefore) {
  const s = students_().map[email];
  if (!s) throw new Error('This email is not in the form data.');
  if (!s.events.length) throw new Error('This student has no event in the form data.');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  let pass, created = false;
  try {
    pass = passByEmail_(email, true);
    const sh = passSheet_();
    const evs = s.events.join(', ');
    if (!pass) {
      const row = sh.getLastRow() + 1;
      pass = { row, ticket: PASS_PREFIX + '-' + (1000 + row - 1), token: 'Q' + Utilities.getUuid().replace(/-/g, ''),
               email, name: s.name, department: s.department, phone: s.phone, events: s.events, sentOn: '' };
      sh.getRange(row, 1, 1, PASS_HEAD.length).setValues([[pass.ticket, pass.name, pass.department, email, "'" + pass.phone, evs, s.events.length, '', pass.token]]);
      created = true;
      CacheService.getScriptCache().remove('pm_n');
    } else if (pass.events.join(', ') !== evs || pass.name !== s.name) {   // form data changed → update the pass
      sh.getRange(pass.row, P.NAME, 1, 6).setValues([[s.name, s.department, email, "'" + s.phone, evs, s.events.length]]);
      Object.assign(pass, { name: s.name, department: s.department, phone: s.phone, events: s.events });
    }
    cachePut_('pe_' + email, pass); cachePut_('tk_' + pass.token, pass);
  } finally { lock.releaseLock(); }
  let emailed = false;
  const already = !!pass.sentOn;
  let tried = false;
  if (sendMail && (forceSend || !pass.sentOn || (resendBefore && (pass.sentAt || 0) < resendBefore))) {
    tried = true;
    emailed = sendPassEmail_(pass);
    if (emailed) {
      const now = new Date();
      pass.sentOn = fmt_(now); pass.sentAt = now.getTime();
      passSheet_().getRange(pass.row, P.SENT).setValue(now);
      cachePut_('pe_' + email, pass); cachePut_('tk_' + pass.token, pass);
    }
  }
  return { pass, emailed, created, already, tried };
}

/** Every student in the form data + their pass status, for the portal's list */
function studentList_(p) {
  const st = students_(!!p.fresh), byEmail = {};
  readPasses_().forEach(x => byEmail[x.email] = x);
  const list = Object.values(st.map).map(s => {
    const x = byEmail[s.email];
    return { email: s.email, name: s.name, department: s.department, phone: s.phone, events: s.events,
             ticket: x ? x.ticket : '', sentOn: x ? x.sentOn : '', sentAt: x ? x.sentAt : 0,
             changed: !!(x && x.events.join('|') !== s.events.join('|')) };
  });
  return { ok: true, version: VERSION, students: list, max: MAX_EVENTS, rows: st.rows, emailsLeftToday: MailApp.getRemainingDailyQuota() };
}

/** Emails the QR to exactly the emails given. Safe to repeat: a student is only emailed if
 *  they have not been sent one yet, or (for re-sends) not since this sending run started. */
function issueMany_(p) {
  const started = Date.now(), runStart = Number(p.runStart) || 0, resend = !!p.resend;
  const emails = (p.emails || []).slice(0, 60), results = [];
  for (const raw of emails) {
    const email = normEmail_(raw);
    if (Date.now() - started > 240000) { results.push({ email: raw, status: 'later' }); continue; }   // page sends these again
    if (!email) { results.push({ email: raw, status: 'failed', error: 'Not a valid email address' }); continue; }
    if (MailApp.getRemainingDailyQuota() < 1) { results.push({ email, status: 'failed', error: 'Daily email limit reached (try again tomorrow)' }); continue; }
    try {
      const r = issueOne_(email, true, false, resend ? (runStart || started) : 0);
      if (r.emailed) results.push({ email, status: 'sent', ticket: r.pass.ticket, sentOn: r.pass.sentOn, sentAt: r.pass.sentAt });
      else if (!r.tried && r.pass.sentOn) results.push({ email, status: 'skipped', ticket: r.pass.ticket, sentOn: r.pass.sentOn, sentAt: r.pass.sentAt });
      else results.push({ email, status: 'failed', ticket: r.pass.ticket, error: 'Email could not be sent' });
    } catch (e) { results.push({ email, status: 'failed', error: String(e.message || e) }); }
  }
  return { ok: true, results, emailsLeftToday: MailApp.getRemainingDailyQuota() };
}

/** Writes an uploaded Excel/CSV sheet into "Form Data". The page sends it in parts. */
function upload_(p) {
  const head = (p.headers || []).map(h => String(h == null ? '' : h).trim());
  const rows = (p.rows || []).map(r => head.map((_, i) => safeCell_(r[i])));
  if (!head.length || !head.some(Boolean)) throw new Error('The file has no heading row.');
  if (head.length > 60 || rows.length > 2000) throw new Error('Too much data in one part.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    let sh = ss.getSheetByName(FORM_SHEET) || ss.insertSheet(FORM_SHEET, 0);
    if (p.first && p.mode !== 'append') {
      sh.clear();
      sh.getRange(1, 1, 1, head.length).setValues([head.map(safeCell_)]).setFontWeight('bold');
      sh.setFrozenRows(1);
    } else if (p.first) {   // adding to what is already there: headings must match
      const old = sh.getLastRow() ? sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(h => String(h).trim()) : [];
      if (old.length && old.some(Boolean)) {
        const missing = head.filter(h => h && !old.includes(h));
        if (missing.length) throw new Error('These columns are not in the current Form Data: ' + missing.join(', ') + '. Use "Replace" instead.');
      } else sh.getRange(1, 1, 1, head.length).setValues([head.map(safeCell_)]).setFontWeight('bold');
    }
    // put every value under the matching heading of the sheet
    const sheetHead = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(h => String(h).trim());
    const idx = head.map(h => sheetHead.indexOf(h));
    const out = rows.map(r => { const o = sheetHead.map(() => ''); idx.forEach((j, i) => { if (j >= 0) o[j] = r[i]; }); return o; });
    if (out.length) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, out.length, sheetHead.length).setNumberFormat('@').setValues(out);
    }
    SpreadsheetApp.flush();
    CacheService.getScriptCache().remove('stu_n');
    return { ok: true, added: out.length, rowsInSheet: sh.getLastRow() - 1 };
  } finally { lock.releaseLock(); }
}
function safeCell_(v) {
  let s = String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, 1000);
  if (/^[=+@]/.test(s) || /^-[^\d]/.test(s)) s = "'" + s;   // never let a cell become a formula
  return s;
}

/** Sends QR passes to everyone in the form data who doesn't have one yet — in batches (the page calls it again until done) */
function issueAll_(p) {
  const started = Date.now(), batch = Math.min(Number(p.batch) || 40, 60);
  const st = students_(), sentEmails = {};
  readPasses_().forEach(x => { if (x.sentOn) sentEmails[x.email] = true; });
  const pending = Object.keys(st.map).filter(e => !sentEmails[e] && st.map[e].events.length);
  let sent = 0, failed = [];
  for (const email of pending.slice(0, batch)) {
    if (Date.now() - started > 240000) break;   // stay well inside Google's 6-minute limit
    if (MailApp.getRemainingDailyQuota() < 1) { failed.push({ email, error: 'Daily email limit reached' }); break; }
    try { if (issueOne_(email, true, false).emailed) sent++; else failed.push({ email, error: 'Email not sent' }); }
    catch (e) { failed.push({ email, error: String(e.message || e) }); }
  }
  return { ok: true, sent, failed, remaining: Math.max(0, pending.length - sent - failed.length), total: Object.keys(st.map).length,
           emailsLeftToday: MailApp.getRemainingDailyQuota() };
}

/** What the system understood from "Form Data" */
function check_(p) {
  const st = students_(!!p.fresh);   // "Reload form data" button reads the sheet again
  if (!st.cols) return { ok: true, empty: true, version: VERSION };
  const known = (p.events || []);   // [{name, category}] from config.js
  const counts = {}, unknown = {};
  let over = [];
  Object.values(st.map).forEach(s => {
    s.events.forEach(ev => { counts[ev] = (counts[ev] || 0) + 1; if (known.length && !known.some(k => matchEvent_(k.name, [ev], k.category))) unknown[ev] = (unknown[ev] || 0) + 1; });
    if (s.events.length > MAX_EVENTS) over.push({ email: s.email, name: s.name, events: s.events });
  });
  const c = st.cols, name = i => i >= 0 ? c.heads[i] : '— not found —';
  const passes = readPasses_();
  return { ok: true, version: VERSION, rows: st.rows, students: Object.keys(st.map).length,
           columns: { email: name(c.email), name: name(c.name), phone: name(c.phone), department: name(c.department),
                      events: c.events.length ? c.events.map(i => c.heads[i]) : ['— not found —'] },
           headings: c.heads, eventCounts: counts, unknownEvents: unknown, overLimit: over, max: MAX_EVENTS,
           passesMade: passes.length, passesSent: passes.filter(x => x.sentOn).length, emailsLeftToday: MailApp.getRemainingDailyQuota() };
}

/* ======================= Pass email ======================= */

/** Which address the QR emails come from (chosen in the pass portal) */
function sender_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('SENDER') || '{}'); } catch (_) { return {}; }
}
function account_() { return String(Session.getEffectiveUser().getEmail() || '').toLowerCase(); }
function aliases_() { return GmailApp.getAliases().map(a => String(a).toLowerCase()); }

/** Sends one email from the chosen address (the script owner's own address, or one of its Gmail "Send mail as" addresses) */
function sendMail_(to, subject, htmlBody, inlineImages, attachments) {
  const s = sender_(), opts = { htmlBody, name: s.name || FEST_NAME };
  if (s.replyTo) opts.replyTo = s.replyTo;
  if (inlineImages) opts.inlineImages = inlineImages;
  if (attachments) opts.attachments = attachments;
  if (s.from && s.from !== account_()) {
    opts.from = s.from;
    GmailApp.sendEmail(to, subject, 'Please open this email in an app that shows HTML.', opts);
  } else {
    MailApp.sendEmail(Object.assign({ to, subject }, opts));
  }
}

function senders_(p) {
  const account = account_(), s = sender_();
  let aliases = [], aliasError = '';
  try { aliases = aliases_(); } catch (e) { aliasError = 'Run "setup" once in the Apps Script editor to allow sending from other addresses.'; }
  return { ok: true, version: VERSION, account, aliases, aliasError, from: s.from || account, name: s.name || FEST_NAME,
           replyTo: s.replyTo || '', emailsLeftToday: MailApp.getRemainingDailyQuota() };
}

function setSender_(p) {
  const account = account_(), from = normEmail_(p.from) || account;
  if (from !== account && !aliases_().includes(from))
    throw new Error(from + ' is not set up in Gmail for ' + account + '. Add it in Gmail → Settings → Accounts → "Send mail as" first.');
  const replyTo = String(p.replyTo || '').trim() ? normEmail_(p.replyTo) : '';
  if (String(p.replyTo || '').trim() && !replyTo) throw new Error('The reply-to address is not a valid email.');
  const name = String(p.name || '').replace(/[<>"\r\n]/g, '').trim().slice(0, 80) || FEST_NAME;
  PropertiesService.getScriptProperties().setProperty('SENDER', JSON.stringify({ from, name, replyTo }));
  let test = '';
  if (p.testTo) {
    const to = normEmail_(p.testTo);
    if (!to) throw new Error('The test address is not a valid email.');
    sendMail_(to, 'Test email – ' + FEST_NAME,
      '<div style="font-family:Arial,sans-serif;padding:16px;border:3px solid #c9a15a;border-radius:12px;max-width:420px">' +
      '<b style="color:#7a1c1f">' + esc_(FEST_NAME) + '</b><p>This is a test. QR passes will be sent from <b>' + esc_(from) +
      '</b> with the name <b>' + esc_(name) + '</b>' + (replyTo ? ', and replies will go to <b>' + esc_(replyTo) + '</b>' : '') + '.</p></div>');
    test = to;
  }
  return Object.assign(senders_(p), { saved: true, testSentTo: test });
}

/** Subject + HTML of the pass email. The QR picture is attached as cid:qr */
function passEmail_(pass) {
  const list = pass.events.map(e => '<li style="margin:3px 0">' + esc_(e) + '</li>').join('');
  return {
    subject: 'Your ' + FEST_NAME + ' entry pass (' + pass.ticket + ')',
    html:
      '<div style="font-family:Arial,sans-serif;max-width:460px;margin:auto;text-align:center;border:3px solid #c9a15a;border-radius:16px;overflow:hidden">' +
      '<div style="background:#7a1c1f;color:#ecd49a;padding:18px;font-size:22px;font-weight:bold">' + esc_(FEST_NAME) + '</div>' +
      '<div style="padding:20px;background:#fffaf1;color:#3a1012">' +
      '<p style="margin:0 0 6px">Hi ' + esc_(pass.name || 'participant') + ', here is your entry pass 🎉</p>' +
      '<img src="cid:qr" width="250" height="250" alt="QR pass" style="margin:10px auto;display:block">' +
      '<div style="font-family:monospace;font-size:22px;font-weight:bold;color:#7a1c1f">' + pass.ticket + '</div>' +
      '<p style="margin:14px 0 6px;font-weight:bold">This one QR is valid for your ' + pass.events.length + ' event' + (pass.events.length === 1 ? '' : 's') + ':</p>' +
      '<ul style="display:inline-block;text-align:left;margin:0;padding-left:20px">' + list + '</ul>' +
      '<p style="color:#7d5a46;font-size:13px;margin-top:16px">Show this QR at each event venue. Do not share it.<br>' +
      'Event details: <a href="' + WEBSITE_URL + '">' + WEBSITE_URL + '</a></p></div></div>'
  };
}

function sendPassEmail_(pass) {
  try {
    if (MailApp.getRemainingDailyQuota() < 1) return false;
    const qr = UrlFetchApp.fetch('https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=16&data=' +
                                 encodeURIComponent(pass.token)).getBlob().setName(pass.ticket + '.png');
    const m = passEmail_(pass);
    sendMail_(pass.email, m.subject, m.html, { qr: qr }, [qr]);
    return true;
  } catch (err) {
    console.error('Pass email failed: ' + err);
    return false;
  }
}


/* ======================= Scanning ======================= */

function checkIn_(p) {
  const code = String(p.code || '').trim(), event = String(p.event || '').trim(), cat = String(p.category || '').trim();
  if (!code) throw new Error('Nothing scanned.');
  if (!event) throw new Error('Choose which event you are scanning for (tap "change" and log in again).');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ps = passByCode_(code);
    if (!ps) return { ok: true, status: 'invalid' };
    const person = { ticket: ps.ticket, email: ps.email, name: ps.name, department: ps.department, events: ps.events };
    const mine = scansOf_(ps.email).filter(s => normEvent_(s.event) === normEvent_(event));
    person.history = mine.map(s => s.by + ' · ' + (s.venue ? s.venue + ' · ' : '') + s.time);
    if (!matchEvent_(event, ps.events, cat)) return { ok: true, status: 'not_registered', person, event };
    if (mine.length >= SCANS_PER_EVENT) return { ok: true, status: 'already', person, event, count: mine.length };
    const now = p.at ? new Date(Number(p.at)) : new Date(), by = clean_(p.gate) || 'Volunteer', venue = clean_(p.venue);
    const sh = scanSheet_(), row = sh.getLastRow() + 1;
    sh.getRange(row, 1, 1, SCAN_HEAD.length).setValues([[now, ps.ticket, ps.name, ps.email, cat, event, by, venue]]);
    const all = scansOf_(ps.email); all.push({ row, time: fmt_(now), ticket: ps.ticket, email: ps.email, category: cat, event, by, venue });
    cachePut_('sc_' + ps.email, all);
    clearAbsent_(ps.email, event);   // they came after all
    SpreadsheetApp.flush();
    return { ok: true, status: 'admitted', person, event, count: mine.length + 1 };
  } finally { lock.releaseLock(); }
}

/** Removes the most recent scan for this student + event */
function undo_(p) {
  const email = normEmail_(p.email), ev = normEvent_(p.event);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const mine = scansOf_(email, true).filter(s => normEvent_(s.event) === ev);
    if (!mine.length) throw new Error('No scans to undo.');
    scanSheet_().deleteRow(mine[mine.length - 1].row);
    CacheService.getScriptCache().remove('sc_' + email);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function list_(p) {
  const passes = readPasses_(), count = {}, by = {}, abs = absentMap_();
  readScans_().forEach(s => { const k = s.email + '|' + normEvent_(s.event); count[k] = (count[k] || 0) + 1; (by[k] = by[k] || []).push(s.by + ' · ' + (s.venue ? s.venue + ' · ' : '') + s.time); });
  const rows = passes.map(x => ({
    ticket: x.ticket, name: x.name, department: x.department, email: x.email, phone: x.phone, sentOn: x.sentOn,
    events: x.events.map(ev => { const k = x.email + '|' + normEvent_(ev), n = count[k] || 0;
      return { event: ev, scans: n, history: by[k] || [], absent: n ? '' : (abs[k] || '') }; })
  }));
  return { ok: true, version: VERSION, rows, pm: passMap_(passes), emailsLeftToday: MailApp.getRemainingDailyQuota(),
           sheetUrl: SpreadsheetApp.getActiveSpreadsheet().getUrl() };
}

/* ======================= Didn't come + group events ======================= */

function absentSheet_() { return sheet_(ABSENT_SHEET, ABSENT_HEAD, false); }
function readAbsent_() {
  return values_(absentSheet_(), ABSENT_HEAD.length).map((v, i) => ({ row: i + 2, time: v[0] ? fmt_(v[0]) : '', ticket: String(v[1]),
    email: String(v[4]).toLowerCase().trim(), event: String(v[6]), by: String(v[7] || '') }));
}
/** email|event → "marked by · time" */
function absentMap_() { const m = {}; readAbsent_().forEach(a => m[a.email + '|' + normEvent_(a.event)] = a.by + ' · ' + a.time); return m; }
function clearAbsent_(email, event) {
  const sh = ss_().getSheetByName(ABSENT_SHEET); if (!sh || sh.getLastRow() < 2) return 0;
  const rows = readAbsent_().filter(a => a.email === email && normEvent_(a.event) === normEvent_(event)).map(a => a.row).sort((a, b) => b - a);
  rows.forEach(r => sh.deleteRow(r));
  return rows.length;
}
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }

/** Marks (or un-marks) students as "didn't come" for one event */
function absent_(p) {
  const event = String(p.event || '').trim(), cat = String(p.category || '').trim(), undo = !!p.undo;
  if (!event) throw new Error('No event chosen.');
  const emails = [...new Set((p.emails || []).map(normEmail_).filter(Boolean))];
  if (!emails.length) throw new Error('Nobody selected.');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const results = [], already = absentMap_(), sh = absentSheet_(), add = [];
    for (const email of emails) {
      if (undo) { results.push({ email, status: clearAbsent_(email, event) ? 'cleared' : 'not_marked' }); continue; }
      const ps = passByEmail_(email, true);
      if (!ps) { results.push({ email, status: 'no_pass' }); continue; }
      if (!matchEvent_(event, ps.events, cat)) { results.push({ email, status: 'not_registered' }); continue; }
      if (scansOf_(email, true).some(s => normEvent_(s.event) === normEvent_(event))) { results.push({ email, status: 'came' }); continue; }
      if (already[email + '|' + normEvent_(event)]) { results.push({ email, status: 'marked' }); continue; }
      add.push([new Date(), ps.ticket, ps.name, ps.department, ps.email, cat, event, clean_(p.gate) || 'Volunteer']);
      results.push({ email, status: 'marked' });
    }
    if (add.length) sh.getRange(sh.getLastRow() + 1, 1, add.length, ABSENT_HEAD.length).setValues(add);
    SpreadsheetApp.flush();
    return { ok: true, results };
  } finally { lock.releaseLock(); }
}

/** Group events: registered / came / didn't come per department, checked against min–max team size */
function groups_(p) {
  const groups = (p.groups || []).filter(g => g && g.event);
  const st = students_(!!p.fresh), passes = {}, scanned = {}, abs = absentMap_();
  readPasses_().forEach(x => passes[x.email] = x);
  readScans_().forEach(s => { const k = s.email + '|' + normEvent_(s.event); scanned[k] = scanned[k] || (s.by + ' · ' + s.time); });
  const studs = Object.values(st.map);
  const out = groups.map(g => {
    const ev = String(g.event), cat = String(g.category || ''), min = Number(g.min) || 0, max = Number(g.max) || 0, depts = {};
    studs.forEach(s => {
      const hit = s.events.find(e => matchEvent_(ev, [e], cat));
      if (!hit) return;
      const pass = passes[s.email], k = s.email + '|' + normEvent_(hit);
      const status = scanned[k] ? 'came' : abs[k] ? 'absent' : 'pending';
      const d = s.department || '(no department)';
      (depts[d] = depts[d] || []).push({ name: s.name, email: s.email, phone: s.phone, ticket: pass ? pass.ticket : '', status, note: scanned[k] || abs[k] || '' });
    });
    const list = Object.keys(depts).sort().map(d => {
      const m = depts[d].sort((a, b) => a.name.localeCompare(b.name)), n = m.length;
      return { department: d, members: m, registered: n, came: m.filter(x => x.status === 'came').length,
               absent: m.filter(x => x.status === 'absent').length, pending: m.filter(x => x.status === 'pending').length,
               flag: min && n < min ? 'under' : max && n > max ? 'over' : '' };
    });
    return { event: ev, category: cat, min, max, departments: list };
  });
  return { ok: true, version: VERSION, groups: out };
}

/** Short fingerprints of QR codes → email, so the scanner phone can decide instantly (codes themselves are not sent) */
function passMap_(passes) {
  const tag = String(passes.length), hit = bigGet_('pm', tag);
  if (hit) return JSON.parse(hit);
  const out = passes.map(x => [hash_(x.token).slice(0, 16), x.email]);
  bigPut_('pm', tag, JSON.stringify(out));
  return out;
}

/* ======================= Sheets + fast lookups ======================= */

function sheet_(name, head, hideTokenCol) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#f3e2b8');
    sh.setFrozenRows(1);
    if (hideTokenCol) sh.hideColumns(head.length);   // the QR code column stays hidden
  }
  return sh;
}
function passSheet_() { return sheet_(PASS_SHEET, PASS_HEAD, true); }
function scanSheet_() { return sheet_(SCAN_SHEET, SCAN_HEAD, false); }
function values_(sh, cols) { const n = sh.getLastRow() - 1; return n < 1 ? [] : sh.getRange(2, 1, n, cols).getValues(); }

function passRow_(v, row) {
  return { row, ticket: String(v[0]), name: String(v[1]), department: String(v[2]), email: String(v[3]).toLowerCase().trim(),
           phone: String(v[4]).replace(/[^\d+]/g, ''), events: String(v[5]).split(',').map(x => x.trim()).filter(Boolean),
           sentOn: v[7] ? fmt_(v[7]) : '', sentAt: v[7] instanceof Date ? v[7].getTime() : 0, token: String(v[8]) };
}
function scanRow_(v, row) {
  return { row, time: v[0] ? fmt_(v[0]) : '', ticket: String(v[1]), name: String(v[2]), email: String(v[3]).toLowerCase().trim(),
           category: String(v[4]), event: String(v[5]), by: String(v[6] || ''), venue: String(v[7] || '') };
}
function readPasses_() { return values_(passSheet_(), PASS_HEAD.length).map((v, i) => passRow_(v, i + 2)).filter(x => x.email); }
function readScans_()  { return values_(scanSheet_(), SCAN_HEAD.length).map((v, i) => scanRow_(v, i + 2)); }
function publicPass_(x) { return { ticket: x.ticket, name: x.name, department: x.department, email: x.email, phone: x.phone, events: x.events, sentOn: x.sentOn, token: x.token }; }

function findRow_(sh, col, value) {
  const n = sh.getLastRow() - 1; if (n < 1 || !value) return 0;
  const c = sh.getRange(2, col, n, 1).createTextFinder(value).matchEntireCell(true).findNext();
  return c ? c.getRow() : 0;
}
function passByEmail_(email, fresh) {
  if (!fresh) { const hit = cacheGet_('pe_' + email); if (hit) return hit; }
  const sh = passSheet_(), row = findRow_(sh, P.EMAIL, email);
  if (!row) return null;
  const ps = passRow_(sh.getRange(row, 1, 1, PASS_HEAD.length).getValues()[0], row);
  cachePut_('pe_' + email, ps); return ps;
}
/** Finds a pass by QR code, ticket code or email */
function passByCode_(code) {
  const hit = cacheGet_('tk_' + code); if (hit) return hit;
  const sh = passSheet_();
  const row = findRow_(sh, P.TOKEN, code) || findRow_(sh, P.TICKET, code.toUpperCase()) || (code.includes('@') ? findRow_(sh, P.EMAIL, code.toLowerCase()) : 0);
  if (!row) return null;
  const ps = passRow_(sh.getRange(row, 1, 1, PASS_HEAD.length).getValues()[0], row);
  cachePut_('tk_' + code, ps); return ps;
}
function scansOf_(email, fresh) {
  if (!fresh) { const hit = cacheGet_('sc_' + email); if (hit) return hit; }
  const sh = scanSheet_(), n = sh.getLastRow() - 1;
  if (n < 1) { cachePut_('sc_' + email, []); return []; }
  const cells = sh.getRange(2, 4, n, 1).createTextFinder(email).matchEntireCell(true).findAll();
  const out = cells.map(c => scanRow_(sh.getRange(c.getRow(), 1, 1, SCAN_HEAD.length).getValues()[0], c.getRow()))
                   .filter(x => x.email === email).sort((a, b) => a.row - b.row);
  cachePut_('sc_' + email, out); return out;
}

function cacheGet_(k) { try { const v = CacheService.getScriptCache().get(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
function cachePut_(k, v) { try { CacheService.getScriptCache().put(k, JSON.stringify(v), CACHE_SECONDS); } catch (e) {} }
function bigPut_(key, tag, str) {
  const parts = Math.max(1, Math.ceil(str.length / 90000)), o = {};
  for (let i = 0; i < parts; i++) o[key + '_' + i] = str.slice(i * 90000, (i + 1) * 90000);
  o[key + '_n'] = tag + ':' + parts;
  try { CacheService.getScriptCache().putAll(o, CACHE_SECONDS); } catch (e) {}
}
function bigGet_(key, tag) {
  const c = CacheService.getScriptCache(), head = c.get(key + '_n');
  if (!head || head.split(':')[0] !== tag) return null;
  const n = Number(head.split(':')[1]), keys = Array.from({ length: n }, (_, i) => key + '_' + i), got = c.getAll(keys);
  let s = ''; for (const k of keys) { if (got[k] == null) return null; s += got[k]; } return s;
}

/* ======================= Helpers ======================= */

function requirePin_(pin) { if (String(pin || '') !== ADMIN_PIN) throw new Error('Wrong admin PIN.'); }
function normEmail_(v) {
  const e = String(v || '').trim().toLowerCase();
  return /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/.test(e) && e.length <= 120 ? e : '';
}
function canonEvent_(ev) {
  const n = normEvent_(ev);
  for (const k in EVENT_ALIASES) if (normEvent_(k) === n) return EVENT_ALIASES[k];
  return ev;
}
function normEvent_(s) { return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim(); }
/** Does this event match one of the student's events? Ignores case, spaces and dashes,
 *  and also accepts the form writing it with its category, e.g. "Dance - Jugalbandi". */
function matchEvent_(ev, list, cat) {
  const want = [normEvent_(ev)]; if (cat) want.push(normEvent_(cat + ' ' + ev));
  return (list || []).some(x => want.includes(normEvent_(x)));
}
function clean_(v) {
  let s = String(v == null ? '' : v).trim().slice(0, 120);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
function esc_(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s)
    .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
function fmt_(d) {
  return d instanceof Date ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'dd MMM, hh:mm a') : String(d);
}
