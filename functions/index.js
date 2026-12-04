// Evergreen's one server function: when someone asks to see a private resting place,
// email the memorial's creator so the request isn't left waiting.
//
// The creator's address comes from their Google sign-in, read here on the server.
// It is never stored in the database or shown to anyone else.

const {onDocumentCreated} = require('firebase-functions/v2/firestore');
const {defineSecret, defineString, defineInt} = require('firebase-functions/params');
const {logger} = require('firebase-functions');
const {initializeApp} = require('firebase-admin/app');
const {getFirestore} = require('firebase-admin/firestore');
const {getAuth} = require('firebase-admin/auth');
const nodemailer = require('nodemailer');

initializeApp();

// The account that sends the emails. With Gmail, SMTP_PASSWORD is an app password.
const SMTP_PASSWORD = defineSecret('SMTP_PASSWORD');
const SMTP_USER = defineString('SMTP_USER', {description: 'Email account that sends the notices, for example our.garden.notices@gmail.com'});
const SMTP_HOST = defineString('SMTP_HOST', {default: 'smtp.gmail.com', description: 'Its outgoing mail server'});
const SMTP_PORT = defineInt('SMTP_PORT', {default: 465, description: 'Its port: 465 for a secure connection, 587 to start one'});
const SITE_URL = defineString('SITE_URL', {description: 'The garden’s address, for example https://semui01.github.io/memory/'});

// Keep the function near the database. For a database outside the US multi-region,
// use its region instead, or europe-west4 for the European multi-region.
const REGION = 'us-central1';

const DAY = 24 * 60 * 60 * 1000;
const PER_DAY = 20;            // emails a creator can get in a day
const ESC = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
// Names and notes are other people's words: plain text, one line where a header needs it.
const clean = (v, n, lines) => typeof v === 'string' ? v.replace(lines ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n) : '';
const poss = n => n + '’s';

exports.emailAccessRequest = onDocumentCreated({document: 'memorials/{mid}/asks/{who}', region: REGION, secrets: [SMTP_PASSWORD], maxInstances: 2}, async event => {
  const {mid, who} = event.params;
  const ask = event.data ? event.data.data() : null;
  if (!ask) return;
  const db = getFirestore();

  const mem = await db.doc(`memorials/${mid}`).get();
  const m = mem.exists ? mem.data() : null;
  if (!m || m.restPrivate !== true || typeof m.by !== 'string' || !m.by || m.by === who) return;

  const [prefs, profile, site] = await Promise.all([db.doc(`data/users/${m.by}/me`).get(), db.doc(`profiles/${who}`).get(), db.doc('site/config').get()]);
  if (prefs.exists && prefs.get('mail') === false) return;

  let creator;
  try { creator = await getAuth().getUser(m.by); } catch (e) { logger.warn('No account for the memorial’s creator', {mid}); return; }
  if (!creator.email || creator.emailVerified === false || creator.disabled) return;

  // One email per person asking, per memorial, per day, and no more than PER_DAY in all,
  // so asking, withdrawing and asking again can't fill someone's inbox.
  const pair = `${mid}|${who}`;
  const go = await db.runTransaction(async tx => {
    const ref = db.doc(`mailLog/${m.by}`);
    const s = await tx.get(ref);
    const d = s.exists ? s.data() : {}, now = Date.now(), day = new Date(now).toISOString().slice(0, 10);
    const count = d.day === day ? d.count || 0 : 0;
    const last = {};
    for (const [k, t] of Object.entries(d.last || {})) if (now - t < DAY) last[k] = t;
    if (count >= PER_DAY || last[pair]) return false;
    last[pair] = now;
    tx.set(ref, {day, count: count + 1, last});
    return true;
  });
  if (!go) { logger.info('Request email held back by the daily limit', {mid}); return; }

  const name = clean(m.known, 60) || clean(m.name, 120) || 'your loved one';
  const asker = clean(profile.exists ? profile.get('name') : '', 80) || 'Someone';
  const garden = clean(site.exists ? site.get('title') : '', 60) || 'Evergreen';
  const note = clean(ask.note, 300, true);
  const base = clean(SITE_URL.value(), 500).replace(/#.*$/, '');
  const link = /^https?:\/\//.test(base) ? `${base}#m-${mid}` : '';

  const subject = `${asker} is asking to see where ${name} rests`;
  const text = [
    `${asker} has asked to see where ${name} rests, on ${poss(name)} memorial in ${garden}.`,
    note ? `\nTheir note: “${note}”` : '',
    link ? `\nOpen the memorial to allow or decline:\n${link}` : `\nSign in to ${garden} and open ${poss(name)} memorial to allow or decline.`,
    `\nOnly the people you allow can see the resting place, and nothing changes until you decide.`,
    `\nYou are getting this email because you created ${poss(name)} memorial. To stop these emails, sign in to the garden, open Your account and turn them off.`,
  ].join('\n');
  const p = 'margin:0 0 14px;font:16px/1.6 Arial,Helvetica,sans-serif;color:#15221b';
  const small = 'margin:0;font:13px/1.6 Arial,Helvetica,sans-serif;color:#55665c';
  const html = `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#eff4f0">
<div style="max-width:540px;margin:0 auto;background:#ffffff;border-radius:16px;padding:28px">
<p style="margin:0 0 8px;font:500 14px/1.4 Arial,Helvetica,sans-serif;color:#24604a">${esc(garden)}</p>
<h1 style="margin:0 0 18px;font:600 26px/1.2 Georgia,'Times New Roman',serif;color:#15221b">${esc(subject)}</h1>
<p style="${p}">${esc(asker)} has asked to see where ${esc(name)} rests, on ${esc(poss(name))} memorial.</p>
${note ? `<p style="margin:0 0 18px;padding:12px 16px;border-radius:12px;background:#eff4f0;font:italic 18px/1.5 Georgia,'Times New Roman',serif;color:#15221b">“${esc(note)}”</p>` : ''}
${link ? `<p style="margin:0 0 20px"><a href="${esc(link)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#1a3a2e;color:#ffffff;text-decoration:none;font:500 16px Arial,Helvetica,sans-serif">Open the memorial to decide</a></p>`
    : `<p style="${p}">Sign in to ${esc(garden)} and open ${esc(poss(name))} memorial to allow or decline.</p>`}
<p style="${p};font-size:14px;color:#55665c">Only the people you allow can see the resting place, and nothing changes until you decide.</p>
<p style="${small}">You are getting this email because you created ${esc(poss(name))} memorial. To stop these emails, sign in to the garden, open Your account and turn them off.</p>
</div></body></html>`;

  const port = SMTP_PORT.value();
  const mailer = nodemailer.createTransport({host: SMTP_HOST.value(), port, secure: port === 465, auth: {user: SMTP_USER.value(), pass: SMTP_PASSWORD.value()}});
  try {
    await mailer.sendMail({from: {name: garden, address: SMTP_USER.value()}, to: creator.email, subject, text, html});
    logger.info('Request email sent', {mid});
  } catch (e) {
    logger.error('Request email could not be sent', {mid, error: e && e.message});
  }
});
