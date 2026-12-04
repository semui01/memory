{
'use strict';

/* ---------- small helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const ESC = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC[c]);
const str = (x, n) => typeof x === 'string' ? x.slice(0, n || 500) : '';
const num = x => typeof x === 'number' && isFinite(x) ? x : 0;
const okAsset = x => typeof x === 'string' && /^[A-Za-z0-9_-]{8,80}$/.test(x);
const okMid = x => typeof x === 'string' && /^[a-z0-9][a-z0-9-]{1,45}$/.test(x);
const okKey = x => typeof x === 'string' && /^[A-Za-z0-9_:@+~-][A-Za-z0-9_.:@+~-]{0,119}$/.test(x);
const nf = new Intl.NumberFormat();
const pl = (n, one, many) => nf.format(n) + ' ' + (n === 1 ? one : many);
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fx = n => Math.round(n * 100) / 100;
const norm = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const BASE_URL = 'https://claude.ai/artifact/SNudiHMwJWVH8SEUz5gC9o';
const DEFAULT_TITLE = 'Evergreen';
const DEFAULT_INTRO = $('#site-intro').textContent;
// Firebase settings, used when the page runs outside Claude (GitHub Pages or any static host)
const FB = window.EVERGREEN_FIREBASE && typeof window.EVERGREEN_FIREBASE === 'object' ? window.EVERGREEN_FIREBASE : null;
const LEAFLET = {js: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', jsI: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=', css: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', cssI: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='};
const MILES = /^en-(US|GB|LR)\b|^my\b/i.test(navigator.language || '');
const nf1 = new Intl.NumberFormat(undefined, {maximumFractionDigits: 1});
const RKIND = {grave: 'Grave', niche: 'Urn or niche', scattered: 'Ashes scattered', memorial: 'Memorial'};
const SITES = [
  [/(^|\.)(facebook|fb)\.com$/, 'Facebook'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)(x|twitter)\.com$/, 'X'], [/(^|\.)threads\.(net|com)$/, 'Threads'],
  [/(^|\.)bsky\.app$/, 'Bluesky'], [/(^|\.)tiktok\.com$/, 'TikTok'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'], [/(^|\.)linkedin\.com$/, 'LinkedIn'],
  [/(^|\.)spotify\.com$/, 'Spotify'], [/(^|\.)soundcloud\.com$/, 'SoundCloud'], [/(^|\.)vimeo\.com$/, 'Vimeo'], [/(^|\.)flickr\.com$/, 'Flickr'],
  [/(^|\.)pinterest\.[a-z.]+$/, 'Pinterest'], [/(^|\.)reddit\.com$/, 'Reddit'], [/(^|\.)medium\.com$/, 'Medium'], [/(^|\.)substack\.com$/, 'Substack'],
  [/(^|\.)gofundme\.com$/, 'GoFundMe'], [/(^|\.)justgiving\.com$/, 'JustGiving'], [/(^|\.)findagrave\.com$/, 'Find a Grave'], [/(^|\.)legacy\.com$/, 'Legacy.com'],
  [/(^|\.)wikipedia\.org$/, 'Wikipedia'], [/(^|\.)weibo\.com$/, 'Weibo'], [/(^|\.)line\.me$/, 'LINE'], [/(^|\.)vk\.com$/, 'VK'], [/(^|\.)twitch\.tv$/, 'Twitch'],
];

function hash(t){ let h = 2166136261; for (const ch of String(t)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 2147483646 + 1; }
function rng(seed){ let s = typeof seed === 'number' ? seed % 2147483646 + 1 : hash(seed); return () => (s = s * 16807 % 2147483647) / 2147483647; }

/* ---------- flowers, candles: drawn, never images ---------- */
const FLOWERS = [
  ['lily', 'Lily', 'a lily'], ['rose', 'Rose', 'a rose'], ['chrysanthemum', 'Chrysanthemum', 'a chrysanthemum'], ['sunflower', 'Sunflower', 'a sunflower'],
  ['forget', 'Forget-me-not', 'forget-me-nots'], ['lavender', 'Lavender', 'lavender'], ['lotus', 'Lotus', 'a lotus flower'], ['daisy', 'Daisy', 'a daisy'],
];
const FL = {}; for (const [k, n, a] of FLOWERS) FL[k] = {n, a};

function petal(L, W){ return `M0 0C${fx(W)} ${fx(-L * .3)} ${fx(W * .85)} ${fx(-L * .82)} 0 ${fx(-L)}C${fx(-W * .85)} ${fx(-L * .82)} ${fx(-W)} ${fx(-L * .3)} 0 0Z`; }
function ring(n, L, W, a, b, rot, extra){ const d = petal(L, W); let s = ''; for (let i = 0; i < n; i++) s += `<path d="${d}" transform="rotate(${fx((rot || 0) + i * 360 / n)})" fill="${i % 2 ? b : a}"${extra || ''}/>`; return s; }
function bloom(kind, r){
  const thin = ` stroke="#c9cdbb" stroke-width="${fx(Math.max(.4, r * .035))}"`;
  switch (kind) {
    case 'lily': {
      let st = '';
      for (let i = 0; i < 6; i++) { const an = (i * 60 + 30) * Math.PI / 180, x = Math.cos(an) * r * .5, y = Math.sin(an) * r * .5; st += `<path d="M0 0L${fx(x)} ${fx(y)}" stroke="#8f9d5c" stroke-width="${fx(r * .04)}"/><circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(r * .075)}" fill="#c4692a"/>`; }
      return ring(6, r, r * .36, '#fdfdf6', '#f0f2e4', 0, thin) + ring(6, r * .62, r * .07, '#d5e3b5', '#d5e3b5') + st;
    }
    case 'rose':
      return `<circle r="${fx(r)}" fill="#b02436"/><circle cx="${fx(r * .06)}" cy="${fx(-r * .05)}" r="${fx(r * .8)}" fill="#cd3a4a"/><circle cx="${fx(-r * .07)}" cy="${fx(r * .03)}" r="${fx(r * .6)}" fill="#a81f31"/><circle cx="${fx(r * .05)}" cy="${fx(-r * .03)}" r="${fx(r * .42)}" fill="#d24556"/><circle cx="${fx(-r * .03)}" cy="${fx(r * .02)}" r="${fx(r * .22)}" fill="#921a2a"/>`;
    case 'chrysanthemum':
      return ring(20, r, r * .15, '#f3c22f', '#e5ad1c') + ring(14, r * .66, r * .15, '#f8d453', '#eec33b', 12) + `<circle r="${fx(r * .2)}" fill="#d4921b"/>`;
    case 'sunflower':
      return ring(16, r, r * .25, '#f6b81d', '#e9a313') + `<circle r="${fx(r * .48)}" fill="#5a391b"/><circle r="${fx(r * .32)}" fill="#6f4824"/>`;
    case 'forget': {
      const one = (x, y, q) => { let t = ''; for (let i = 0; i < 5; i++) { const an = (i * 72 - 90) * Math.PI / 180; t += `<circle cx="${fx(x + Math.cos(an) * q * .56)}" cy="${fx(y + Math.sin(an) * q * .56)}" r="${fx(q * .5)}" fill="${i % 2 ? '#6c9ae2' : '#80abee'}"/>`; } return t + `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q * .3)}" fill="#fff"/><circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q * .16)}" fill="#f2c94c"/>`; };
      return one(-r * .42, r * .12, r * .56) + one(r * .44, -r * .08, r * .56) + one(-r * .02, -r * .56, r * .5) + one(r * .12, r * .58, r * .46);
    }
    case 'lavender': {
      let t = `<path d="M0 ${fx(r * .95)}V${fx(-r * 1.05)}" stroke="#6f8c5d" stroke-width="${fx(r * .08)}" stroke-linecap="round"/>`;
      for (let i = 0; i < 7; i++) { const y = r * .45 - i * r * .24, q = r * (.21 - i * .014); t += `<ellipse cx="${fx(-q * .65)}" cy="${fx(y)}" rx="${fx(q)}" ry="${fx(q * .78)}" fill="#8c76c6"/><ellipse cx="${fx(q * .65)}" cy="${fx(y - q * .35)}" rx="${fx(q)}" ry="${fx(q * .78)}" fill="#a38fd9"/>`; }
      return t;
    }
    case 'lotus': {
      const base = `translate(0 ${fx(r * .42)})`;
      let t = '';
      [-66, -33, 33, 66].forEach((a, i) => { t += `<path d="${petal(r * 1.02, r * .34)}" transform="${base} rotate(${a})" fill="${i === 1 || i === 2 ? '#f3bfd0' : '#e8a0b8'}"/>`; });
      t += `<path d="${petal(r * 1.1, r * .36)}" transform="${base}" fill="#f8d6e1"/>`;
      [-20, 20].forEach(a => { t += `<path d="${petal(r * .8, r * .3)}" transform="${base} rotate(${a})" fill="#fbe4eb"/>`; });
      return t + `<ellipse cy="${fx(r * .46)}" rx="${fx(r * .5)}" ry="${fx(r * .13)}" fill="#7aa069"/>`;
    }
    default:
      return ring(14, r, r * .17, '#ffffff', '#f3f3ec', 0, thin) + `<circle r="${fx(r * .27)}" fill="#f1bf2c"/><circle r="${fx(r * .14)}" fill="#e2a71e"/>`;
  }
}
function emblem(kind){
  const k = FL[kind] ? kind : 'lily';
  const leaf = (x, y, a, s) => `<path d="M0 0C${fx(s * .5)} ${fx(-s * .32)} ${fx(s * .95)} ${fx(-s * .2)} ${fx(s * 1.2)} 0C${fx(s * .9)} ${fx(s * .22)} ${fx(s * .45)} ${fx(s * .28)} 0 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="#7f9f73"/>`;
  const lav = k === 'lavender';
  const stem = lav ? '<path d="M100 192V262" stroke="#7f9f73" stroke-width="3" stroke-linecap="round"/>' + leaf(100, 222, -32, 34)
    : '<path d="M100 132C97 170 104 205 99 262" fill="none" stroke="#7f9f73" stroke-width="3" stroke-linecap="round"/>' + leaf(100, 186, -28, 40) + leaf(100, 214, 200, 36);
  return `<svg class="emb" viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="250" class="emb-bg"/>${stem}<g transform="translate(100 ${lav ? 124 : 100})">${bloom(k, lav ? 68 : 50)}</g></svg>`;
}
const flamePath = (cx, by, w, h) => `M${fx(cx)} ${fx(by - h)}C${fx(cx + w * .95)} ${fx(by - h * .42)} ${fx(cx + w * .8)} ${fx(by)} ${fx(cx)} ${fx(by)}C${fx(cx - w * .8)} ${fx(by)} ${fx(cx - w * .95)} ${fx(by - h * .42)} ${fx(cx)} ${fx(by - h)}Z`;
function candleArt(lit){
  return `<ellipse cx="60" cy="161" rx="34" ry="5" class="sh"/><rect x="38" y="72" width="44" height="89" rx="4" fill="url(#g-wax)"/><ellipse cx="60" cy="72" rx="22" ry="5" fill="#f6edd6"/><path d="M60 72v-9" class="wick" stroke-width="2.2"/><g class="big-fl${lit ? ' on' : ''}"><circle cx="60" cy="42" r="36" fill="url(#g-glow)"/><path d="${flamePath(60, 62, 10, 30)}" fill="url(#g-flame)"/><ellipse cx="60" cy="53" rx="3.6" ry="7" fill="#fffbea"/></g>`;
}

/* ---------- dates ---------- */
function parseD(s){
  s = str(s, 10);
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) { const y = +m[1], mo = +m[2], d = +m[3]; return mo >= 1 && mo <= 12 && d >= 1 && d <= 31 ? {y, m: mo, d, full: true} : null; }
  m = /^(\d{4})$/.exec(s);
  return m ? {y: +m[1], full: false} : null;
}
const fmtLong = new Intl.DateTimeFormat(undefined, {day: 'numeric', month: 'long', year: 'numeric'});
const fmtDM = new Intl.DateTimeFormat(undefined, {day: 'numeric', month: 'long'});
const fmtWk = new Intl.DateTimeFormat(undefined, {weekday: 'short', day: 'numeric', month: 'short'});
const toDate = p => new Date(p.y, p.m - 1, p.d);
const fmtD = p => !p ? '' : p.full ? fmtLong.format(toDate(p)) : String(p.y);
function today(){ const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
const dayNo = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
function nextOcc(p){
  if (!p || !p.full) return null;
  const t = today(); let y = t.getFullYear();
  const at = yy => { const d = new Date(yy, p.m - 1, p.d); return d.getMonth() === p.m - 1 ? d : new Date(yy, p.m - 1, 28); };
  let d = at(y);
  if (dayNo(d) < dayNo(t)) d = at(++y);
  return {date: d, days: dayNo(d) - dayNo(t), years: y - p.y};
}
function ageOf(b, d){
  if (!b || !d) return null;
  let a = d.y - b.y;
  const exact = b.full && d.full;
  if (exact && (d.m < b.m || (d.m === b.m && d.d < b.d))) a--;
  return a >= 0 ? {a, exact} : null;
}
function ago(ms){
  if (!ms) return '';
  const s = (Date.now() - ms) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return pl(Math.floor(s / 60), 'minute', 'minutes') + ' ago';
  if (s < 86400) return pl(Math.floor(s / 3600), 'hour', 'hours') + ' ago';
  const d = dayNo(today()) - dayNo(new Date(ms));
  if (d <= 1) return 'yesterday';
  if (d < 7) return d + ' days ago';
  return 'on ' + fmtLong.format(new Date(ms));
}
const dayLabel = (n, d) => n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : fmtWk.format(d);
const inDays = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + pl(n, 'day', 'days');

/* ---------- state ---------- */
const S = {
  db: null, user: null, assets: null, room: null, ready: false, assetsKnown: false,
  uid: null, vkey: '', isOwner: false, canEdit: false, canWrite: null, meName: '',
  mems: new Map(), memsLoaded: false, memsCached: false, memsStale: false, memsErr: '',
  site: {}, priv: {kept: [], sign: '', mail: true}, names: {}, urls: {}, meEmail: '',
  route: {v: '', mid: null}, cur: {}, form: null, wPhoto: '', lb: null,
  // where the garden runs: 'claude', 'firebase' or '' (not connected yet)
  platform: window.claude && typeof window.claude.use === 'function' ? 'claude' : FB && FB.apiKey && FB.projectId ? 'firebase' : '',
  auth: null, assetUrl: null, backendErr: '', unPriv: null, pend: null, here: null, prevSort: 'visit',
};
const admin = () => S.isOwner || S.canEdit;
const mayWrite = () => !!S.db && S.canWrite !== false && (S.platform !== 'firebase' || !!S.uid);
// On Firebase, signed-out visitors are offered every action and asked to sign in first.
const canSignIn = () => S.platform === 'firebase' && !!S.auth && !S.uid;
const mayAct = () => mayWrite() || canSignIn();
// Map tiles, place search and the visitor's location are blocked inside Claude, so they only run elsewhere.
const mapsOn = () => S.platform !== 'claude';
const mayEditMem = m => !!m && (admin() || (!!S.uid && m.by === S.uid));
const curMem = () => S.route.v === 'mem' ? S.mems.get(S.route.mid) : null;
const mayRemove = vk => vk === S.vkey || admin() || (!!S.uid && !!curMem() && curMem().by === S.uid);
const short = m => m.known || m.name;
const poss = n => n + '’s';
const blobUrl = id => S.urls[id] || (S.assetUrl ? S.assetUrl(id) : '/_blob/' + id);

/* ---------- resting places and links ---------- */
function safeUrl(s){
  if (typeof s !== 'string' || !s || s.length > 500) return '';
  let u;
  try { u = new URL(s.trim()); } catch (e) { return ''; }
  return u.protocol === 'https:' && u.hostname.includes('.') && !u.username && !u.password ? u.href : '';
}
function normLinks(a){
  if (!Array.isArray(a)) return [];
  const out = [];
  for (const x of a.slice(0, 12)) { const u = safeUrl(x && x.u); if (u && out.length < 8) out.push({u, l: str(x.l, 60).trim()}); }
  return out;
}
function normRest(r){
  if (!r || typeof r !== 'object') return null;
  const o = {kind: RKIND[r.kind] ? r.kind : '', name: str(r.name, 120).trim(), plot: str(r.plot, 120).trim(), addr: str(r.addr, 200).trim(), note: str(r.note, 300).trim(), lat: null, lng: null};
  if (typeof r.lat === 'number' && typeof r.lng === 'number' && isFinite(r.lat) && isFinite(r.lng) && Math.abs(r.lat) <= 90 && Math.abs(r.lng) <= 180) { o.lat = r.lat; o.lng = r.lng; }
  return o.name || o.addr || o.plot || o.note || o.lat !== null ? o : null;
}
const hasPin = m => !!(m && m.rest && m.rest.lat !== null);
function distKm(a, b){
  const t = x => x * Math.PI / 180, dLa = t(b.lat - a.lat), dLo = t(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLo / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
function fmtDist(km){
  if (MILES) { const mi = km * .621371; if (mi < .3) return nf.format(Math.round(km * 1093.6 / 10) * 10) + ' yards'; const v = mi < 10 ? Math.round(mi * 10) / 10 : Math.round(mi); return nf1.format(v) + (v === 1 ? ' mile' : ' miles'); }
  if (km < 1) return nf.format(Math.round(km * 100) * 10) + ' m';
  return nf1.format(km < 10 ? Math.round(km * 10) / 10 : Math.round(km)) + ' km';
}
const distTo = m => hasPin(m) && S.here ? distKm(S.here, m.rest) : null;
function siteOf(u){
  let h = '';
  try { h = new URL(u).hostname.replace(/^(www|m|mobile)\./, ''); } catch (e) { return ''; }
  for (const [re, n] of SITES) if (re.test(h)) return n;
  return '';
}
function prettyUrl(u){
  try { const x = new URL(u), p = (x.hostname.replace(/^www\./, '') + decodeURI(x.pathname)).replace(/\/$/, ''); return p.length > 46 ? p.slice(0, 44) + '…' : p; } catch (e) { return u; }
}

function normMem(id, d){
  if (!d || typeof d !== 'object') return null;
  const chapters = Array.isArray(d.chapters) ? d.chapters.slice(0, 60).map(c => ({y: str(c && c.y, 12), t: str(c && c.t, 300)})).filter(c => c.y || c.t) : [];
  const gallery = Array.isArray(d.gallery) ? d.gallery.slice(0, 60).filter(g => g && okAsset(g.id)).map(g => ({id: g.id, cap: str(g.cap, 200)})) : [];
  const tally = {};
  let c = 0, f = 0, w = 0, last = num(d.at);
  if (d.tally && typeof d.tally === 'object') for (const [k, v] of Object.entries(d.tally)) {
    if (!v || typeof v !== 'object') continue;
    const e = {c: Math.max(0, num(v.c)), f: Math.max(0, num(v.f)), w: Math.max(0, num(v.w)), t: num(v.t)};
    tally[k] = e; c += e.c; f += e.f; w += e.w; if (e.t > last) last = e.t;
  }
  return {
    id, name: str(d.name, 120) || 'Unnamed', known: str(d.known, 60), headline: str(d.headline, 160), epitaph: str(d.epitaph, 240),
    born: parseD(d.born), died: parseD(d.died), bornPlace: str(d.bornPlace, 120), diedPlace: str(d.diedPlace, 120),
    story: str(d.story, 12000), chapters, gallery, photo: okAsset(d.photo) ? d.photo : '', flower: FL[d.flower] ? d.flower : 'lily',
    unlisted: d.unlisted === true, example: d.example === true, by: str(d.by, 120) || null, at: num(d.at), tally, c, f, w, last,
    rest: d.restPrivate === true ? null : normRest(d.rest), restPrivate: d.restPrivate === true, links: normLinks(d.links),
  };
}
function flatVisits(docs){
  const out = [];
  for (const v of docs) {
    if (!okKey(v.id)) continue;
    const d = v.data();
    if (!d || !Array.isArray(d.list)) continue;
    const by = str(d.by, 120) || null;
    for (const it of d.list.slice(0, 3000)) {
      if (!it || (it.k !== 'c' && it.k !== 'f')) continue;
      out.push({vk: v.id, by, k: it.k, f: FL[it.f] ? it.f : 'rose', at: num(it.at), note: str(it.note, 200), sign: str(it.sign, 80)});
    }
  }
  return out.sort((a, b) => b.at - a.at);
}
function normWord(doc){
  const d = doc.data();
  if (!d || !okKey(doc.id)) return null;
  const text = str(d.text, 4000).trim();
  if (!text) return null;
  return {id: doc.id, vk: str(d.vk, 120), by: str(d.by, 120) || null, sign: str(d.sign, 80), rel: str(d.rel, 60), text, photo: okAsset(d.photo) ? d.photo : '', at: num(d.at)};
}

/* ---------- people ---------- */
async function resolveNames(ids){
  ids = [...new Set(ids.filter(x => typeof x === 'string' && x))];
  if (!S.user || !ids.length) return false;
  let ps;
  try { ps = await S.user.profiles(ids); } catch (e) { return false; }
  let changed = false;
  for (const id of ids) {
    const p = ps && ps[id];
    if (!p) continue;
    const n = {name: str(p.name, 80), av: str(p.avatarUrl, 100000)};
    const o = S.names[id];
    if (!o || o.name !== n.name || o.av !== n.av) { S.names[id] = n; changed = true; }
  }
  return changed;
}
const who = (by, sign) => sign || (by && S.names[by] && S.names[by].name) || (by && by === S.uid ? (S.meName || 'You') : 'Someone');
function avatar(by, sign){
  const p = by && S.names[by];
  // A message signed with another name keeps that name's initial rather than the account's photo.
  if (p && p.av && (!sign || sign === p.name) && /^(data:image\/|https:\/\/|\/)/.test(p.av)) return `<img class="av" src="${esc(p.av)}" alt="" referrerpolicy="no-referrer">`;
  return `<span class="av av-i" aria-hidden="true">${esc(Array.from(who(by, sign))[0] || '')}</span>`;
}

/* ---------- feedback and writing ---------- */
let toastT = 0;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4600); }
const Q = new Map();
async function retry1(fn){
  try { return await fn(); }
  catch (e) { if (e && e.code === 'unavailable') { await sleep(400 + Math.random() * 600); return fn(); } throw e; }
}
function wq(path, fn){ const p = (Q.get(path) || Promise.resolve()).catch(() => {}).then(() => retry1(fn)); Q.set(path, p); return p; }
function writeErr(e){
  const c = e && e.code;
  if (c === 'unauthenticated') { if (canSignIn()) gate('change', null); else toast('Please sign in first.'); return; }
  if (c === 'permission_denied') { toast('That change isn’t allowed. If you look after this garden, check its database rules.'); if (window.console) console.warn('Evergreen: refused by the rules', e); return; }
  if (c === 'daily_limit') { toast('The garden has reached its limit for today. Please try again tomorrow.'); return; }
  if (c === 'invalid_argument' && S.canWrite !== true) { S.canWrite = false; applyAccess(); toast('You can visit and read here. Adding to this garden needs contributor access.'); return; }
  if (c === 'quota_exceeded') { toast('The garden has no room for new entries right now. Its keeper can remove some to make space.'); return; }
  if (c === 'resource_exhausted') { toast('That was a lot at once. Please try again in a moment.'); return; }
  if (c === 'revoked') { toast('This page can no longer save changes.'); return; }
  toast('That could not be saved. Please try again.');
  if (window.console) console.warn('Evergreen: write failed', e);
}
function tallyUpdate(mid, vk, patch, bump){
  if (!S.db || !okKey(vk)) return Promise.resolve();
  const body = Object.assign({}, patch);
  if (bump) body.t = Date.now();
  const p = 'memorials/' + mid;
  return wq(p, () => S.db.doc(p).update({tally: {[vk]: body}})).catch(e => { if (window.console) console.warn('Evergreen: tally', e); });
}

/* ---------- connecting to the shared garden ---------- */
function guestKey(){
  let k = '';
  try { k = localStorage.getItem('eg-guest') || ''; } catch (e) {}
  if (!/^g-[a-z0-9]{8,16}$/.test(k)) { k = 'g-' + Math.random().toString(36).slice(2, 12).padEnd(10, '0'); try { localStorage.setItem('eg-guest', k); } catch (e) {} }
  return k;
}
function loadPrivLocal(){
  try { const d = JSON.parse(localStorage.getItem('eg-priv') || '{}'); S.priv = privOf(d); } catch (e) {}
}
const privPath = () => 'data/users/' + S.uid + '/me';
function privOf(d){ return {kept: Array.isArray(d.kept) ? d.kept.filter(okMid).slice(0, 500) : [], sign: str(d.sign, 80), mail: d.mail !== false}; }
async function savePriv(){
  try { localStorage.setItem('eg-priv', JSON.stringify(S.priv)); } catch (e) {}
  if (S.db && S.uid) { const p = privPath(); try { await wq(p, () => S.db.doc(p).set({kept: S.priv.kept.slice(0, 500), sign: S.priv.sign, mail: S.priv.mail !== false})); } catch (e) {} }
}
function rememberSign(sign){ if (sign !== S.priv.sign) { S.priv.sign = sign; savePriv(); } }

async function connect(){
  let c = null;
  if (S.platform === 'claude') c = window.claude;
  else if (S.platform === 'firebase') {
    try {
      const mod = await import('./backend-firebase.js');
      c = await mod.connect(FB);
      S.auth = c.auth || null;
      S.assetUrl = c.assetUrl || null;
    } catch (e) { if (window.console) console.warn('Evergreen: Firebase could not be reached', e); c = null; S.backendErr = 'unreachable'; }
  }
  if (!c) { S.ready = true; S.assetsKnown = true; refresh(); return; }
  const use = n => Promise.resolve().then(() => c.use(n)).catch(() => null);
  const [db, user] = await Promise.all([use('db'), use('user')]);
  S.db = db; S.user = user;
  await loadIdentity();
  S.ready = true;
  if (db) subscribeAll();
  if (db && S.route.v === 'mem' && S.cur.mid && !S.cur.unV) subMem(S.cur);
  refresh();
  if (S.auth) S.auth.onChange(onIdentity);
  use('assets').then(a => { S.assets = a; S.assetsKnown = true; applyAccess(); });
  use('room').then(r => { S.room = r; if (r && S.route.v === 'mem' && S.cur.mid) joinRoom(S.cur); });
}
async function loadIdentity(){
  const user = S.user;
  let uid = null, isOwner = false, canEdit = false, meName = '', canWrite = null, av = '', meEmail = '';
  if (user) {
    try { const me = await user.me(); uid = okKey(me.id) ? me.id : null; isOwner = !!me.isOwner; canEdit = !!me.canEdit; meName = str(me.name, 80); av = str(me.avatarUrl, 100000); meEmail = str(me.email, 200); } catch (e) {}
    try { const w = await user.can('data.write'); canWrite = w === true ? true : w === false ? false : null; } catch (e) {}
  }
  Object.assign(S, {uid, isOwner, canEdit, meName, canWrite, meEmail});
  if (uid) S.names[uid] = {name: meName, av};
  S.vkey = uid || guestKey();
}
// Someone signed in or out (Firebase only): reload who they are and redraw.
async function onIdentity(){
  const was = S.uid;
  await loadIdentity();
  if (S.uid !== was) { subscribePriv(); if (S.route.v === 'mem') S.cur.privOn = undefined; }
  refresh();
  syncAskSubs();
}
function subscribeAll(){
  const db = S.db;
  const timer = setTimeout(() => { if (!S.memsLoaded || S.memsCached) { S.memsStale = true; refresh(); } }, 10000);
  try {
    db.collection('memorials').limit(1000).onSnapshot(snap => {
      const m = new Map();
      for (const d of snap.docs) { if (!okMid(d.id)) continue; const v = normMem(d.id, d.data()); if (v) m.set(d.id, v); }
      S.mems = m; S.memsLoaded = true; S.memsErr = '';
      S.memsCached = !!(snap.metadata && snap.metadata.fromCache);
      if (!S.memsCached) { clearTimeout(timer); S.memsStale = false; }
      refresh();
      syncAskSubs();
    }, err => { clearTimeout(timer); S.memsLoaded = true; S.memsErr = (err && err.code) || 'unavailable'; refresh(); });
  } catch (e) { S.memsLoaded = true; S.memsErr = 'unavailable'; }
  try {
    db.doc('site/config').onSnapshot(s => { const d = (s.exists && s.data()) || {}; S.site = {title: str(d.title, 60), intro: str(d.intro, 300)}; applySite(); }, () => {});
  } catch (e) {}
  subscribePriv();
}
function subscribePriv(){
  if (S.unPriv) { S.unPriv(); S.unPriv = null; }
  if (!S.db || !S.uid) return;
  try {
    S.unPriv = S.db.doc(privPath()).onSnapshot(s => {
      if (!s.exists) return;
      const d = s.data() || {};
      S.priv = privOf(d);
      if (S.route.v === 'home') renderHome(); else if (S.route.v === 'mem') renderActions();
    }, () => {});
  } catch (e) {}
}
function refresh(){
  applyAccess();
  if (S.route.v === 'home') renderHome();
  else if (S.route.v === 'mem') renderMem();
  else if (S.route.v === 'form') formSync();
}
function applySite(){
  const t = S.site.title || DEFAULT_TITLE;
  $('#site-title').textContent = t;
  $('#brand-name').textContent = t;
  $('#site-intro').textContent = S.site.intro || DEFAULT_INTRO;
}
function applyAccess(){
  const act = mayAct();
  $('#nav-new').hidden = S.ready && !act;
  $('#empty-new').hidden = !act;
  $('#keeper').hidden = !admin() || !S.db;
  $('#foot-ex').hidden = ![...S.mems.values()].some(m => m.example);
  for (const id of ['act-candle', 'act-flower', 'act-words']) $('#' + id).disabled = S.ready && !act;
  $('#ro-note').hidden = !(S.db && S.canWrite === false && !canSignIn());
  $('#w-form').hidden = !act;
  $('#w-ro').hidden = act || !S.db;
  $('#w-photo-l').hidden = !S.assets;
  const fb = S.platform === 'firebase' && !!S.auth;
  $('#nav-signin').hidden = !fb || !!S.uid;
  $('#nav-acct').hidden = !fb || !S.uid;
  if (fb && S.uid) renderAcct();
  $('#foot-read').textContent = S.platform === 'firebase' ? 'Everything left here can be read by anyone who visits. Adding to the garden needs a Google sign-in.' : 'Everything left here can be read by everyone who can open this garden.';
  if (S.form) {
    $('#f-photo-box').hidden = !S.assets;
    $('#f-photo-off').hidden = !!S.assets || !S.assetsKnown;
    $('#f-gal-set').hidden = !S.assets && !S.form.gallery.length;
  }
}
// Why nothing can be shown: inside Claude without access, or a copy whose database isn't set up.
function offlineMsg(form){
  if (S.platform === 'claude') return form ? 'Memorials can’t be created here. Open this garden on claude.ai, signed in.' : 'Open this garden on claude.ai, signed in, to visit.';
  if (S.backendErr) return 'The garden can’t be reached right now. Please check your connection and try again.';
  return 'This garden isn’t connected to its database yet. If you look after it, follow the setup steps in its README.';
}

/* ---------- signing in (Firebase) ---------- */
const GATE = {candle: 'light a candle', flower: 'leave a flower', words: 'write in the book', photo: 'add a photo', create: 'create a memorial', ask: 'ask to see it', join: 'take part', change: 'continue'};
// Returns true when the action has to wait: the visitor is asked to sign in, and `then` runs once they have.
function gate(what, then){
  if (mayWrite()) return false;
  if (!canSignIn()) return true;
  S.pend = then || null;
  setText('#ds-h', 'Sign in to ' + (GATE[what] || 'continue'));
  setText('#ds-err', '');
  $('#ds-go').disabled = false;
  if (!$('#dlg-signin').open) $('#dlg-signin').showModal();
  return true;
}
async function doSignIn(){
  const go = $('#ds-go');
  if (go.disabled || !S.auth) return;
  go.disabled = true;
  setText('#ds-err', '');
  try {
    await S.auth.signIn();
    await onIdentity();
    $('#dlg-signin').close();
    const f = S.pend;
    S.pend = null;
    toast(S.meName ? `Signed in as ${S.meName}.` : 'You’re signed in.');
    if (f && mayWrite()) f();
  } catch (e) {
    const c = e && e.code;
    setText('#ds-err', c === 'cancelled' ? '' : c === 'popup_blocked' ? 'Your browser blocked the sign-in window. Allow pop-ups for this site, then try again.'
      : c === 'unauthorized_domain' ? 'This web address isn’t allowed to sign in yet. The garden’s keeper needs to add it in Firebase.'
      : c === 'not_enabled' ? 'Google sign-in isn’t turned on for this garden yet.' : c === 'offline' ? 'You seem to be offline. Please try again.' : 'Signing in didn’t work. Please try again.');
  } finally { go.disabled = false; }
}
function renderAcct(){
  const b = $('#nav-acct'), n = S.names[S.uid] || {}, k = (n.av || '') + '|' + S.meName;
  if (b.dataset.k === k) return;
  b.dataset.k = k;
  b.innerHTML = avatar(S.uid, '');
  b.setAttribute('aria-label', S.meName ? 'Your account, ' + S.meName : 'Your account');
}
function openAcct(){
  if (!S.uid) return;
  setText('#da-p', S.meName ? `You’re signed in as ${S.meName}.` : 'You’re signed in.');
  $('#da-id').value = S.uid;
  const ks = S.auth && S.auth.keepers ? S.auth.keepers : [];
  setText('#da-hint', !ks.length ? 'No keeper is set up yet. To look after this garden, put this id in keepers in firebase-config.js and in firestore.rules, then publish the rules.'
    : admin() ? 'You’re a keeper of this garden.' : 'A keeper can add this id to make you a keeper too.');
  $('#da-mail-l').hidden = !emailsOn();
  $('#da-mail').checked = S.priv.mail !== false;
  setText('#da-mail-t', `Email me${S.meEmail ? ' at ' + S.meEmail : ''} when someone asks to see a resting place I’ve shared`);
  $('#dlg-acct').showModal();
}
const emailsOn = () => S.platform === 'firebase' && !!(FB && FB.emails);
function setMail(on){
  S.priv.mail = on;
  savePriv();
  toast(on ? 'You’ll get an email when someone asks to see a resting place you’ve shared.' : 'Emails about requests are off. You’ll still see requests in the garden.');
  if (S.route.v === 'mem') renderShare();
}
async function signOutNow(){
  if (!S.auth) return;
  try { await S.auth.signOut(); await onIdentity(); $('#dlg-acct').close(); toast('You’re signed out.'); } catch (e) { toast('Signing out didn’t work. Please try again.'); }
}
function copyText(text, done){
  const ok = () => toast(done), no = () => toast('Copying isn’t allowed here. Select the text and copy it yourself.');
  try { navigator.clipboard.writeText(text).then(ok, no); } catch (e) { no(); }
}

/* ---------- routing ---------- */
function parseHash(){
  let h = '';
  try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  if (h === 'new') return {v: 'form', mid: null};
  let m = /^edit-([a-z0-9-]+)$/.exec(h);
  if (m && okMid(m[1])) return {v: 'form', mid: m[1]};
  m = /^m-([a-z0-9-]+)$/.exec(h);
  if (m && okMid(m[1])) return {v: 'mem', mid: m[1]};
  return {v: 'home', mid: null};
}
function route(){
  const r = parseHash(), p = S.route;
  if (p.v === r.v && p.mid === r.mid) return;
  if (p.v === 'mem') leaveMem();
  if (p.v === 'form') leaveForm();
  S.route = r;
  document.body.dataset.view = r.v;
  $('#v-home').hidden = r.v !== 'home';
  $('#v-mem').hidden = r.v !== 'mem';
  $('#v-form').hidden = r.v !== 'form';
  if (r.v === 'home') renderHome();
  else if (r.v === 'mem') enterMem(r.mid);
  else enterForm(r.mid);
  window.scrollTo(0, 0);
}

/* ---------- the garden ---------- */
let hillsN = -1;
function drawHills(n){
  n = Math.min(Math.max(0, n | 0), 280);
  if (n === hillsN) return;
  hillsN = n;
  const W = 1600, H = 300;
  const far = x => 132 + 20 * Math.sin(x / 190 + .5) + 11 * Math.sin(x / 83 + 1.3);
  const mid = x => 186 + 24 * Math.sin(x / 260 + 2.1) + 9 * Math.sin(x / 71);
  const near = x => 246 + 15 * Math.sin(x / 340 + 4) + 6 * Math.sin(x / 57 + .7);
  const path = (f, cls) => { let d = `M0 ${H}L0 ${fx(f(0))}`; for (let x = 16; x <= W; x += 16) d += `L${x} ${fx(f(x))}`; return `<path class="${cls}" d="${d}L${W} ${H}Z"/>`; };
  const r = rng(7);
  let stars = '';
  for (let i = 0; i < 46; i++) stars += `<circle class="star" cx="${fx(r() * W)}" cy="${fx(r() * 96)}" r="${fx(.4 + r() * .9)}" opacity="${fx(.2 + r() * .5)}"/>`;
  let bush = '';
  for (let i = 0; i < 22; i++) { const x = r() * W, s = 9 + r() * 12; bush += `<circle cx="${fx(x)}" cy="${fx(far(x) + s * .35)}" r="${fx(s)}"/>`; }
  let trees = '';
  for (let i = 0; i < 30; i++) { const x = r() * W, h = 40 + r() * 66, w = 8 + r() * 7, y = mid(x) + 8; trees += `<path d="M${fx(x)} ${fx(y - h)}C${fx(x + w)} ${fx(y - h * .62)} ${fx(x + w * .8)} ${fx(y)} ${fx(x)} ${fx(y)}C${fx(x - w * .8)} ${fx(y)} ${fx(x - w)} ${fx(y - h * .62)} ${fx(x)} ${fx(y - h)}Z"/>`; }
  const lr = rng(11);
  let lm = '', ln = '', placed = 0, tries = 0;
  while (placed < n && tries < n * 4 + 20) {
    tries++;
    const x = 24 + lr() * (W - 48), onNear = lr() < .5, t = lr(), d = lr();
    const top = onNear ? near(x) + 8 : mid(x) + 8, bot = onNear ? H - 10 : near(x) - 5;
    if (bot - top < 4) continue;
    const y = top + t * (bot - top);
    const g = `<g class="tw" style="animation-delay:${fx(-d * 6)}s"><circle cx="${fx(x)}" cy="${fx(y)}" r="9" fill="url(#g-lamp)"/><circle class="lc" cx="${fx(x)}" cy="${fx(y)}" r="1.6"/></g>`;
    if (onNear) ln += g; else lm += g;
    placed++;
  }
  $('#hills').innerHTML = `<defs><mask id="moon-m"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="1311" cy="52" r="17" fill="#000"/></mask></defs>${stars}<circle class="moon" cx="1300" cy="58" r="18" mask="url(#moon-m)"/>${path(far, 'hl1')}<g class="bu">${bush}</g>${path(mid, 'hl2')}<g class="tr">${trees}</g>${lm}${path(near, 'hl3')}${ln}`;
}
function listed(){ return [...S.mems.values()].filter(m => !m.unlisted || mayEditMem(m)); }
function weekItems(list){
  const out = [];
  for (const m of list) {
    const b = nextOcc(m.born), d = nextOcc(m.died);
    if (b && b.days <= 6 && b.years > 0) out.push({m, days: b.days, date: b.date, text: m.died ? `${short(m)} would have turned ${b.years}` : `${poss(short(m))} birthday`});
    if (d && d.days <= 6 && d.years >= 1) out.push({m, days: d.days, date: d.date, text: `${pl(d.years, 'year', 'years')} since ${short(m)} passed`});
  }
  return out.sort((a, b) => a.days - b.days).slice(0, 8);
}
function yearsLine(m){
  const b = m.born ? m.born.y : '', d = m.died ? m.died.y : '';
  return b && d ? `${b} – ${d}` : d ? `Passed ${d}` : b ? `Born ${b}` : '';
}
function datesLine(m){
  const b = fmtD(m.born), d = fmtD(m.died);
  return b && d ? `${b} – ${d}` : d ? `Passed ${d}` : b ? `Born ${b}` : '';
}
function portrait(m){ return m.photo ? `<img src="${esc(blobUrl(m.photo))}" alt="${esc(m.name)}" loading="lazy" data-fb="${esc(m.flower)}">` : emblem(m.flower); }
function tallyHTML(c, f, w){
  return `<span class="c"><svg aria-hidden="true"><use href="#i-candle"/></svg>${nf.format(c)}<span class="sr"> ${c === 1 ? 'candle' : 'candles'}</span></span>`
    + `<span><svg aria-hidden="true"><use href="#i-flower"/></svg>${nf.format(f)}<span class="sr"> ${f === 1 ? 'flower' : 'flowers'}</span></span>`
    + `<span><svg aria-hidden="true"><use href="#i-words"/></svg>${nf.format(w)}<span class="sr"> ${w === 1 ? 'message' : 'messages'}</span></span>`;
}
function card(m){
  const tags = (m.example ? '<span class="tag">Example</span>' : '') + (m.unlisted ? '<span class="tag">Not listed</span>' : '');
  const yl = yearsLine(m), d = distTo(m);
  const dist = d === null ? '' : `<p class="dist"><svg aria-hidden="true"><use href="#i-pin"/></svg>${esc(fmtDist(d))} away</p>`;
  return `<li class="stone"><a class="stone-a" href="#m-${esc(m.id)}"><div class="arch">${portrait(m)}${tags ? `<div class="tags">${tags}</div>` : ''}</div><div class="stone-b"><h3>${esc(m.name)}</h3>${yl ? `<p class="yrs">${esc(yl)}</p>` : ''}${m.headline ? `<p class="hl">${esc(m.headline)}</p>` : ''}${dist}<p class="tally">${tallyHTML(m.c, m.f, m.w)}</p></div></a></li>`;
}
function sorter(k){
  if (k === 'near') { const d = m => { const x = distTo(m); return x === null ? Infinity : x; }; return (a, b) => d(a) - d(b) || b.last - a.last; }
  if (k === 'name') return (a, b) => a.name.localeCompare(b.name);
  if (k === 'new') return (a, b) => b.at - a.at;
  if (k === 'candles') return (a, b) => b.c - a.c || b.last - a.last;
  return (a, b) => b.last - a.last;
}
function renderHome(){
  applySite();
  const all = [...S.mems.values()], vis = listed();
  let c = 0, w = 0;
  for (const m of all) { c += m.c; w += m.w; }
  const figs = $('#home-figs');
  if (S.memsLoaded && vis.length) figs.innerHTML = `<b>${esc(pl(c, 'candle', 'candles'))}</b> burning for ${esc(pl(vis.length, 'loved one', 'loved ones'))}${w ? ` · ${esc(pl(w, 'message', 'messages'))} in their books` : ''}`;
  else figs.textContent = '';
  drawHills(c);

  const wk = S.memsLoaded ? weekItems(vis) : [];
  $('#week').hidden = !wk.length;
  $('#week-list').innerHTML = wk.map(x => `<li><a href="#m-${esc(x.m.id)}"><span class="wk-d">${esc(dayLabel(x.days, x.date))}</span><span class="wk-t">${esc(x.text)}</span></a></li>`).join('');

  const kb = $('#kept-only');
  const keptOnly = kb.getAttribute('aria-pressed') === 'true';
  const kept = new Set(S.priv.kept);
  kb.hidden = !keptOnly && !vis.some(m => kept.has(m.id));
  const q = norm($('#q').value.trim());
  const items = vis.filter(m => (!keptOnly || kept.has(m.id)) && (!q || norm([m.name, m.known, m.headline, m.bornPlace, m.diedPlace, m.rest && m.rest.name, m.rest && m.rest.addr].join(' ')).includes(q)));
  items.sort(sorter($('#sort').value));

  const loading = !S.memsLoaded && (!S.ready || !!S.db) && !S.memsStale;
  const grid = $('#grid');
  grid.setAttribute('aria-busy', loading ? 'true' : 'false');
  grid.innerHTML = loading ? '<li class="ghost-card"><div class="arch"></div><div class="bar"></div><div class="bar"></div></li>'.repeat(4) : items.map(card).join('');

  let note = '';
  if (S.ready && !S.db) note = S.platform === 'claude' ? 'Memorials can’t be shown here. ' + offlineMsg(false) : offlineMsg(false);
  else if (S.locating) note = 'Finding where you are…';
  else if (S.memsErr) note = 'The garden can’t be reached right now. Please try again later.';
  else if (S.memsStale) note = S.memsLoaded ? 'The garden may be out of date. It will update by itself once the connection is back.' : 'The garden is taking a while to load. It will appear here by itself.';
  const nt = $('#home-note');
  nt.textContent = note;
  nt.hidden = !note;

  const empty = $('#empty');
  if (S.memsLoaded && !S.memsErr && !vis.length) {
    empty.hidden = false;
    $('#empty-h').textContent = 'The garden is waiting';
    $('#empty-p').textContent = mayAct() ? 'No one has been remembered here yet. Create a memorial page for someone you love, then share its link with family and friends.' : 'No one has been remembered here yet.';
  } else if (S.memsLoaded && vis.length && !items.length) {
    empty.hidden = false;
    $('#empty-h').textContent = keptOnly && !q ? 'No one kept close yet' : 'No one by that name';
    $('#empty-p').textContent = keptOnly && !q ? 'Use Keep close on a memorial to find it here quickly.' : 'Try another spelling, or clear the search.';
  } else empty.hidden = true;
}

/* ---------- one memorial ---------- */
function enterMem(mid){
  const c = {mid, offs: [], words: [], showAll: false, recentAll: false, others: 0, vLoaded: false, wLoaded: false, justLit: 0, place: null, placeState: '', ask: null, asks: [], privOn: undefined};
  S.cur = c;
  $('#w-text').value = '';
  $('#w-err').textContent = '';
  resetWordPhoto(false);
  $('#ledge')._sig = '';
  $('#mem-gallery')._k = null;
  renderMem();
  if (S.db) subMem(c);
  if (S.room) joinRoom(c);
}
function subMem(c){
  const base = 'memorials/' + c.mid;
  try {
    c.unV = S.db.collection(base + '/visits').limit(1000).onSnapshot(s => { if (S.cur !== c) return; c.offs = flatVisits(s.docs); c.vLoaded = true; renderMemDynamic(); }, () => { if (S.cur === c) { c.vLoaded = true; renderMemDynamic(); } });
  } catch (e) {}
  try {
    c.unW = S.db.collection(base + '/words').limit(1000).onSnapshot(s => { if (S.cur !== c) return; c.words = s.docs.map(normWord).filter(Boolean).sort((a, b) => b.at - a.at); c.wLoaded = true; renderMemDynamic(); }, () => { if (S.cur === c) { c.wLoaded = true; renderMemDynamic(); } });
  } catch (e) {}
}
function leaveMem(){
  const c = S.cur;
  if (c.unV) c.unV();
  if (c.unW) c.unW();
  if (c.unR) c.unR();
  for (const k of ['unP', 'unA', 'unAs']) if (c[k]) c[k]();
  if (c.rm) c.rm.leave().catch(() => {});
  if (S.wPhoto && S.assets) S.assets.delete(S.wPhoto).catch(() => {});
  S.wPhoto = '';
  S.cur = {};
  $$('dialog[open]').forEach(d => d.close());
}
async function joinRoom(c){
  if (!S.room || c.rm || c.joining || S.cur !== c) return;
  c.joining = true;
  let r;
  try { r = await S.room.join(('m-' + c.mid).slice(0, 48)); } catch (e) { c.joining = false; return; }
  c.joining = false;
  if (S.cur !== c) { r.leave().catch(() => {}); return; }
  c.rm = r;
  r.presence({here: true}).catch(() => {});
  try {
    c.unR = r.onPeers(ch => {
      if (S.cur !== c) return;
      const ids = new Set();
      for (const p of ch.peers) if (p && !p.isMe && p.kind === 'viewer') ids.add(p.by || p.peer);
      c.others = ids.size;
      renderPresence();
    }, () => {});
  } catch (e) {}
}
function setText(sel, t){ const el = $(sel); el.textContent = t; }
function paras(t){ return t.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join(''); }
function renderMem(){
  const m = curMem();
  const main = $('#mem-main'), miss = $('#mem-missing');
  if (!m) {
    main.hidden = true;
    miss.hidden = false;
    const noDb = S.ready && !S.db;
    const loading = !noDb && !S.memsLoaded && !S.memsStale;
    $('#miss-h').textContent = noDb ? 'This memorial can’t be shown here' : loading ? 'Finding this memorial' : S.memsLoaded ? 'This memorial isn’t here' : 'This memorial can’t be reached right now';
    $('#miss-p').textContent = noDb ? offlineMsg(false) : loading ? 'One moment.' : S.memsLoaded ? 'It may have been removed, or the link may be incomplete.' : 'Please try again a little later.';
    return;
  }
  main.hidden = false;
  miss.hidden = true;
  const privOn = !!(S.db && m.restPrivate && S.platform === 'firebase');
  if (S.db && S.cur.privOn !== privOn) { S.cur.privOn = privOn; subPlace(S.cur); }
  const pe = $('#mem-portrait'), pk = m.photo + '|' + m.flower;
  if (pe.dataset.k !== pk) { pe.innerHTML = portrait(m); pe.dataset.k = pk; }
  setText('#mem-name', m.name);
  setText('#mem-dates', datesLine(m));
  setText('#mem-hl', m.headline);
  setText('#mem-epi', m.epitaph ? '“' + m.epitaph + '”' : '');
  $('#mem-example').hidden = !m.example;
  const st = $('#mem-story');
  if (st._k !== m.story) { st._k = m.story; st.innerHTML = m.story ? paras(m.story) : '<p class="muted">No story has been written yet. Use Edit to tell people about their life.</p>'; st.classList.toggle('dc', m.story.split(/\n\s*\n/)[0].trim().length >= 200); }
  $('#story-sec').hidden = !m.story && !mayEditMem(m);
  $('#chap-sec').hidden = !m.chapters.length;
  $('#mem-chapters').innerHTML = m.chapters.map(c => `<li><span class="yr">${esc(c.y)}</span><p>${esc(c.t)}</p></li>`).join('');
  const ed = $('#act-edit');
  ed.hidden = !mayEditMem(m);
  ed.href = '#edit-' + m.id;
  setText('#book-sub', `Memories and messages for ${short(m)}, kept here for family and friends to read.`);
  renderRest();
  renderLinks();
  renderMemDynamic();
}
function restTitle(m, r){ const n = short(m); return r.kind === 'scattered' ? `Where ${poss(n)} ashes were scattered` : r.kind === 'memorial' ? `${poss(n)} memorial` : `Where ${n} rests`; }
function restPlace(r){ return r.name || (r.addr ? r.addr.split(',')[0].trim() : ''); }
function dirLinks(r){
  // Directions need a pin or an address: a name alone ("her apple tree") could send people anywhere.
  const ll = r.lat !== null ? `${r.lat},${r.lng}` : '', q = r.addr ? [r.name, r.addr].filter(Boolean).join(', ') : '';
  if (!ll && !q) return null;
  return {
    google: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(ll || q),
    apple: 'https://maps.apple.com/?daddr=' + encodeURIComponent(ll || q),
    osm: ll ? `https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lng}#map=17/${r.lat}/${r.lng}` : 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(q),
  };
}
function curRest(){
  const m = curMem(), c = S.cur;
  if (!m) return null;
  return m.restPrivate ? (S.platform === 'firebase' && c.placeState === 'open' && c.place ? c.place.rest : null) : m.rest;
}
function renderRest(){
  const m = curMem(), c = S.cur;
  const priv = !!(m && m.restPrivate && S.platform === 'firebase');
  const r = curRest(), show = !!m && (priv || !!r);
  $('#rest-sec').hidden = !show;
  $('#mem-rest-line').hidden = !show;
  if (!show) return;
  const mgr = mayEditMem(m), st = priv ? c.placeState || 'loading' : 'open';
  const place = r ? restPlace(r) : '', verb = r && r.kind === 'scattered' ? 'Ashes scattered at' : r && r.kind === 'memorial' ? 'Remembered at' : 'Resting at';
  const asking = priv && mgr ? c.asks.length : 0;
  $('#mem-rest-ic').innerHTML = `<use href="#i-${r ? 'pin' : 'lock'}"/>`;
  setText('#mem-rest-t', (r ? (place ? `${verb} ${place}` : 'Where to visit') : 'Resting place shared with family and friends') + (asking ? ` · ${pl(asking, 'person', 'people')} asking to see it` : ''));
  setText('#rest-h', r ? restTitle(m, r) : `Where ${short(m)} rests`);
  $('#rest-info').hidden = !r;
  $('#rest-lock').hidden = !!r;
  $('#rest-share').hidden = !(priv && mgr && st === 'open');
  if (r) {
    setText('#rest-kind', (RKIND[r.kind] || '') + (priv ? (RKIND[r.kind] ? ' · ' : '') + 'Shared with family and friends' : ''));
    setText('#rest-name', place || 'Their resting place');
    setText('#rest-plot', r.plot);
    setText('#rest-addr', r.addr && r.addr !== place ? r.addr : '');
    setText('#rest-note', r.note);
    const L = dirLinks(r);
    $('#rest-dir').hidden = !L;
    $('#rest-alt').hidden = !L;
    if (L) { $('#rest-dir').href = L.google; $('#rest-apple').href = L.apple; $('#rest-osm').href = L.osm; }
    $('#rest-copy').hidden = !r.addr;
    $('#rest-near').hidden = !(mapsOn() && r.lat !== null && 'geolocation' in navigator);
    const cn = m.by && S.names[m.by] && S.names[m.by].name;
    $('#rest-by').hidden = !(priv && !mgr);
    setText('#rest-by', cn ? `${cn} shared this with you.` : 'The family shared this with you.');
  } else renderLock(m, mgr, st);
  renderRestDist();
  const want = !!r && mapsOn() && r.lat !== null;
  $('#rest-map').hidden = !want;
  if (want) showMemMap(r);
  renderShare();
}
function renderLock(m, mgr, st){
  const c = S.cur, cn = m.by && S.names[m.by] && S.names[m.by].name;
  const base = `${poss(short(m))} resting place is shared with family and friends.`;
  let p = base, form = false, sent = false, signIn = false;
  if (st === 'loading') p = 'Checking whether you can see where they rest…';
  else if (mgr) p = 'No details of the resting place are saved yet. Use Edit to add them.';
  else if (!S.uid) { p = base + ' Sign in to ask to see it.'; signIn = canSignIn(); }
  else if (c.ask) { sent = true; setText('#ask-sent-t', `You asked ${ago(c.ask.at)}. ${cn || 'The family'} will decide.`); }
  else { p = base + ` If you’re family or a friend, ask ${cn || 'the family'} to see it.`; form = true; }
  setText('#rest-lock-p', p);
  $('#ask-form').hidden = !form;
  $('#ask-sent').hidden = !sent;
  $('#ask-signin').hidden = !signIn;
}
function renderRestDist(){
  const r = curRest(), d = r && r.lat !== null && S.here ? distKm(S.here, r) : null;
  setText('#rest-dist', d === null ? '' : d < .15 ? 'You’re here, or very close by.' : `About ${fmtDist(d)} from you, as the crow flies.`);
  setText('#mem-rest-d', d === null || d < .15 ? '' : ` · ${fmtDist(d)} away`);
}
// Who can see a private resting place: requests, people allowed, and visitors the creator may want to add.
function renderShare(){
  const m = curMem(), c = S.cur, box = $('#rest-share');
  if (!m || box.hidden || !c.place) return;
  const allow = c.place.allow, asking = c.asks.map(a => a.uid);
  const taken = new Set([m.by, ...allow, ...asking]);
  const seen = [];
  for (const id of [...c.offs.map(o => o.by), ...c.words.map(w => w.by)]) if (id && okKey(id) && !taken.has(id) && !seen.includes(id)) seen.push(id);
  const person = (id, extra, btns) => `<li>${avatar(id, '')}<div class="ppl-t"><b>${esc(who(id, ''))}</b>${extra}</div><div class="ppl-b">${btns}</div></li>`;
  setText('#share-p', `Only ${m.by === S.uid ? 'you' : 'the person who created this memorial'}, the garden’s keepers and the people allowed here can see where ${short(m)} rests.`);
  const mailNote = !emailsOn() || m.by !== S.uid ? '' : S.priv.mail !== false ? 'You’ll get an email when someone asks to see it.' : 'Emails about requests are off. You can turn them on in Your account.';
  $('#share-mail').hidden = !mailNote;
  setText('#share-mail', mailNote);
  $('#share-asks-w').hidden = !c.asks.length;
  $('#share-asks').innerHTML = c.asks.map(a => person(a.uid, `${a.note ? `<q>${esc(a.note)}</q>` : ''}<span class="when">Asked ${esc(ago(a.at))}</span>`,
    `<button type="button" class="btn btn-ever sm" data-allow="${esc(a.uid)}">Allow</button><button type="button" class="btn btn-ghost sm" data-decline="${esc(a.uid)}">Decline</button>`)).join('');
  $('#share-list').innerHTML = allow.length ? allow.map(id => person(id, '', `<button type="button" class="lnk sm" data-revoke="${esc(id)}">Remove</button>`)).join('') : '<li class="muted">No one yet.</li>';
  $('#share-vis-w').hidden = !seen.length;
  $('#share-vis').innerHTML = seen.slice(0, 8).map(id => person(id, '', `<button type="button" class="btn btn-ghost sm" data-allow="${esc(id)}">Allow</button>`)).join('');
  resolveNames([...allow, ...asking, ...seen.slice(0, 8)]).then(ch => { if (ch && S.cur === c) renderShare(); });
}
function subPlace(c){
  for (const k of ['unP', 'unA', 'unAs']) if (c[k]) { c[k](); c[k] = null; }
  c.place = null; c.ask = null; c.asks = [];
  const m = S.mems.get(c.mid);
  if (!S.db || !m || !m.restPrivate || S.platform !== 'firebase') { c.placeState = ''; return; }
  if (!S.uid) { c.placeState = 'locked'; renderRest(); return; }
  c.placeState = 'loading';
  const base = 'memorials/' + c.mid;
  try {
    c.unP = S.db.doc(base + '/private/place').onSnapshot(sn => {
      if (S.cur !== c) return;
      const d = sn.exists ? sn.data() : null;
      c.place = d ? {rest: normRest(d.rest), allow: Array.isArray(d.allow) ? d.allow.filter(okKey).slice(0, 200) : []} : null;
      c.placeState = 'open';
      renderRest();
    }, () => { if (S.cur !== c) return; c.placeState = 'locked'; renderRest(); });
  } catch (e) { c.placeState = 'locked'; }
  if (mayEditMem(m)) {
    try {
      c.unAs = S.db.collection(base + '/asks').limit(200).onSnapshot(sn => {
        if (S.cur !== c) return;
        c.asks = sn.docs.map(d => { const x = d.data() || {}; return {uid: d.id, at: num(x.at), note: str(x.note, 300)}; }).filter(a => okKey(a.uid)).sort((a, b) => a.at - b.at);
        renderRest();
      }, () => {});
    } catch (e) {}
  } else {
    try {
      c.unA = S.db.doc(base + '/asks/' + S.uid).onSnapshot(sn => {
        if (S.cur !== c) return;
        const had = !!c.ask, x = sn.exists ? sn.data() || {} : null;
        c.ask = x ? {at: num(x.at), note: str(x.note, 300)} : null;
        // The family decided: look again, the place may be open to them now.
        if (had && !c.ask && c.placeState === 'locked') { subPlace(c); return; }
        renderRest();
      }, () => {});
    } catch (e) {}
  }
  renderRest();
}
async function askAccess(e){
  e.preventDefault();
  const m = curMem(), c = S.cur;
  if (!m) return;
  if (gate('ask', () => $('#ask-form').requestSubmit())) return;
  if (c.placeState === 'open' || c.ask) return;
  const go = $('#ask-go');
  if (go.disabled) return;
  go.disabled = true;
  const path = `memorials/${m.id}/asks/${S.uid}`;
  try {
    await wq(path, () => S.db.doc(path).set({at: Date.now(), note: $('#ask-note').value.trim().slice(0, 300)}));
    $('#ask-note').value = '';
    toast('Your request was sent. The family will decide.');
  } catch (er) { writeErr(er); }
  finally { go.disabled = false; }
}
async function withdrawAsk(){
  const m = curMem();
  if (!m || !S.uid) return;
  const path = `memorials/${m.id}/asks/${S.uid}`;
  try { await wq(path, () => S.db.doc(path).delete()); toast('Your request was withdrawn.'); } catch (er) { writeErr(er); }
}
async function setAccess(id, on){
  const m = curMem(), c = S.cur;
  if (!m || !okKey(id)) return;
  const pp = `memorials/${m.id}/private/place`, ap = `memorials/${m.id}/asks/${id}`;
  try {
    await wq(pp, async () => {
      const sn = await S.db.doc(pp).get();
      if (!sn.exists) throw {code: 'invalid_argument', message: 'no private place'};
      const d = sn.data() || {}, list = new Set(Array.isArray(d.allow) ? d.allow.filter(okKey) : []);
      if (on) list.add(id); else list.delete(id);
      await S.db.doc(pp).set({rest: d.rest || null, allow: [...list].slice(0, 200)});
    });
    if (c.asks.some(a => a.uid === id)) await wq(ap, () => S.db.doc(ap).delete());
    toast(on ? `${who(id, '')} can now see where ${short(m)} rests.` : `${who(id, '')} can no longer see where ${short(m)} rests.`);
  } catch (er) { writeErr(er); }
}
async function declineAsk(id){
  const m = curMem();
  if (!m || !okKey(id)) return;
  const ap = `memorials/${m.id}/asks/${id}`;
  try { await wq(ap, () => S.db.doc(ap).delete()); toast('The request was declined.'); } catch (er) { writeErr(er); }
}
async function revokeAccess(id){
  const m = curMem();
  if (!m || !await ask(`Stop sharing with ${who(id, '')}?`, `They will no longer see where ${short(m)} rests. You can allow them again later.`, 'Stop sharing')) return;
  setAccess(id, false);
}
/* creators hear about requests on the garden page too */
const askSubs = new Map();
function syncAskSubs(){
  const want = new Set();
  if (S.db && S.uid && S.platform === 'firebase') for (const m of S.mems.values()) if (m.restPrivate && m.by === S.uid && want.size < 12) want.add(m.id);
  for (const [mid, x] of askSubs) if (!want.has(mid)) { x.un(); askSubs.delete(mid); }
  for (const mid of want) if (!askSubs.has(mid)) {
    const x = {n: 0, un: () => {}};
    askSubs.set(mid, x);
    try { x.un = S.db.collection(`memorials/${mid}/asks`).limit(50).onSnapshot(sn => { x.n = sn.size; renderAsksHome(); }, () => {}); } catch (e) {}
  }
  renderAsksHome();
}
function renderAsksHome(){
  const items = [...askSubs].filter(([mid, x]) => x.n && S.mems.has(mid));
  $('#asks-home').hidden = !items.length;
  $('#asks-home-list').innerHTML = items.map(([mid, x]) => { const m = S.mems.get(mid); return `<li><a href="#m-${esc(mid)}"><svg aria-hidden="true"><use href="#i-lock"/></svg><span>${esc(x.n === 1 ? `1 person is asking to see where ${short(m)} rests` : `${nf.format(x.n)} people are asking to see where ${short(m)} rests`)}</span></a></li>`; }).join('');
}
function renderLinks(){
  const m = curMem(), ls = m ? m.links : [];
  $('#links-sec').hidden = !ls.length;
  $('#mem-links').innerHTML = ls.map(l => {
    const site = siteOf(l.u), main = l.l || site || prettyUrl(l.u), sub = prettyUrl(l.u);
    return `<li><a href="${esc(l.u)}" target="_blank" rel="noopener noreferrer nofollow ugc"><svg aria-hidden="true"><use href="#i-globe"/></svg><span><b>${esc(main)}</b>${sub !== main ? `<small>${esc(sub)}</small>` : ''}</span></a></li>`;
  }).join('');
}

/* maps: Leaflet with OpenStreetMap tiles, loaded only when a map is shown outside Claude */
let leafP = null;
const MAPS = {};
function ensureLeaflet(){
  if (window.L && window.L.map) return Promise.resolve(window.L);
  if (!leafP) leafP = new Promise((res, rej) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = LEAFLET.css; css.integrity = LEAFLET.cssI; css.crossOrigin = 'anonymous';
    document.head.appendChild(css);
    const s = document.createElement('script');
    s.src = LEAFLET.js; s.integrity = LEAFLET.jsI; s.crossOrigin = 'anonymous'; s.async = true;
    s.onload = () => window.L && window.L.map ? res(window.L) : rej(new Error('leaflet'));
    s.onerror = () => { leafP = null; s.remove(); rej(new Error('leaflet')); };
    document.head.appendChild(s);
  });
  return leafP;
}
const tiles = L => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'});
const pinIcon = L => L.divIcon({className: 'eg-pin', iconSize: [32, 44], iconAnchor: [16, 43],
  html: '<svg viewBox="0 0 32 44" aria-hidden="true"><path class="pb" d="M16 43S2.5 27.2 2.5 16a13.5 13.5 0 0 1 27 0C29.5 27.2 16 43 16 43z"/><circle class="pc" cx="16" cy="16" r="7.4"/><path class="pf" d="M16 10.2c1.7 1.9 2.4 3.2 2.4 4.2a2.4 2.4 0 0 1-4.8 0c0-1 .7-2.3 2.4-4.2z"/></svg>'});
function makeMap(key, el, L, opts){
  const map = L.map(el, Object.assign({scrollWheelZoom: false, zoomControl: true}, opts));
  tiles(L).addTo(map);
  const M = {map, marker: null, key: ''};
  M.ro = new ResizeObserver(() => map.invalidateSize());
  M.ro.observe(el);
  MAPS[key] = M;
  return M;
}
async function showMemMap(r){
  let L;
  try { L = await ensureLeaflet(); } catch (e) { $('#rest-map').hidden = true; return; }
  const cr = curRest();
  if (!cr || cr.lat !== r.lat || cr.lng !== r.lng) return;
  const M = MAPS.mem || makeMap('mem', $('#rest-map'), L, {dragging: !L.Browser.mobile});
  const key = r.lat + ',' + r.lng;
  if (M.key === key) return;
  M.key = key;
  M.map.setView([r.lat, r.lng], 16, {animate: false});
  if (M.marker) M.marker.setLatLng([r.lat, r.lng]);
  else M.marker = L.marker([r.lat, r.lng], {icon: pinIcon(L), keyboard: false, interactive: false}).addTo(M.map);
}

/* where the visitor is: asked for only when they press a button */
function locate(precise){
  return new Promise((res, rej) => {
    if (!('geolocation' in navigator)) { rej(new Error('none')); return; }
    navigator.geolocation.getCurrentPosition(p => res({lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy}), rej, {enableHighAccuracy: !!precise, timeout: 15000, maximumAge: precise ? 30000 : 300000});
  });
}
async function howFar(){
  const b = $('#rest-near');
  if (b.disabled) return;
  b.disabled = true;
  setText('#rest-dist', 'Finding where you are…');
  try { S.here = await locate(false); renderRestDist(); }
  catch (e) { setText('#rest-dist', 'Your location isn’t available. Check that this site is allowed to use it.'); }
  finally { b.disabled = false; }
}
async function onSort(){
  const sel = $('#sort'), v = sel.value;
  if (v === 'near' && !S.here) {
    S.locating = true;
    renderHome();
    try { S.here = await locate(false); }
    catch (e) { sel.value = S.prevSort; toast('Your location isn’t available, so the garden keeps its usual order.'); }
    S.locating = false;
  }
  if (sel.value !== 'near') { S.prevSort = sel.value; try { localStorage.setItem('eg-sort', sel.value); } catch (e) {} }
  renderHome();
}
function renderMemDynamic(){
  if (!curMem()) return;
  drawLedge();
  renderLedgeSum();
  renderFacts();
  renderRecent();
  renderActions();
  renderBanner();
  renderPresence();
  renderWords();
  renderGallery();
  const m = curMem();
  resolveNames([m.by, ...S.cur.offs.map(o => o.by), ...S.cur.words.map(w => w.by)]).then(ch => {
    if (ch && curMem()) { renderRecent(); renderWords(); renderFacts(); renderGallery(); renderRest(); }
  });
  renderShare();
}
function renderBanner(){
  const m = curMem(), el = $('#mem-banner');
  let t = '';
  if (m) {
    const b = nextOcc(m.born), d = nextOcc(m.died);
    if (b && b.days === 0 && b.years > 0) t = m.died ? `Today ${short(m)} would have turned ${b.years}` : `Today is ${poss(short(m))} birthday`;
    else if (d && d.days === 0 && d.years >= 1) t = `Today marks ${pl(d.years, 'year', 'years')} since ${short(m)} passed`;
  }
  el.textContent = t;
  el.hidden = !t;
}
function renderPresence(){
  const el = $('#mem-presence'), m = curMem(), n = S.cur.others || 0;
  el.hidden = !n || !m;
  if (n && m) el.textContent = n === 1 ? `1 other person is here with ${short(m)} right now` : `${nf.format(n)} others are here with ${short(m)} right now`;
}
function renderLedgeSum(){
  const m = curMem(), o = S.cur.offs, el = $('#ledge-sum');
  if (!m) return;
  if (S.db && !S.cur.vLoaded) { el.textContent = ''; return; }
  const c = o.filter(x => x.k === 'c').length, f = o.length - c, ppl = new Set(o.map(x => x.vk)).size;
  const parts = [c && pl(c, 'candle', 'candles'), f && pl(f, 'flower', 'flowers')].filter(Boolean).join(' and ');
  el.textContent = o.length
    ? `${parts}, left by ${pl(ppl, 'visitor', 'visitors')}${S.cur.hidden ? `. The newest ${nf.format(S.cur.shown)} candles stand on the ledge.` : ''}`
    : mayAct() ? `No candles yet. Light the first one for ${short(m)}.` : 'No candles yet.';
  $('#ledge').setAttribute('aria-label', o.length ? `${parts} on the ledge for ${short(m)}` : 'An unlit candle waiting on the ledge');
}
const mineToday = k => { const t0 = +today(); return S.cur.offs.some(o => o.vk === S.vkey && o.k === k && o.at >= t0); };
function setAct(sel, long, shortT, done){ const b = $(sel); $('.t-l', b).textContent = long; $('.t-s', b).textContent = shortT; b.classList.toggle('done', done); }
function renderActions(){
  const m = curMem();
  if (!m) return;
  const lc = mineToday('c'), lf = mineToday('f');
  setAct('#act-candle', lc ? 'Your candle is lit today' : 'Light a candle', lc ? 'Lit today' : 'Candle', lc);
  setAct('#act-flower', lf ? 'Your flower is on the ledge' : 'Leave a flower', lf ? 'Left today' : 'Flower', lf);
  const kept = S.priv.kept.includes(m.id), kb = $('#act-keep');
  kb.setAttribute('aria-pressed', kept ? 'true' : 'false');
  $('.t', kb).textContent = kept ? 'Kept close' : 'Keep close';
}
function renderFacts(){
  const m = curMem();
  if (!m) return;
  const rows = [];
  if (m.born) rows.push(['Born', fmtD(m.born), m.bornPlace]); else if (m.bornPlace) rows.push(['Born in', m.bornPlace, '']);
  if (m.died) rows.push(['Passed', fmtD(m.died), m.diedPlace]); else if (m.diedPlace) rows.push(['Passed in', m.diedPlace, '']);
  const a = ageOf(m.born, m.died);
  if (a) rows.push(['Aged', a.a === 0 ? 'Under a year' : (a.exact ? '' : 'About ') + a.a, '']);
  const b = nextOcc(m.born);
  if (b) rows.push(['Birthday', fmtDM.format(b.date), cap(inDays(b.days))]);
  const d = nextOcc(m.died);
  if (d && d.years >= 1) rows.push(['Anniversary', fmtDM.format(d.date), cap(inDays(d.days))]);
  $('#mem-facts').innerHTML = rows.map(([k, v, s]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}${s ? `<span>${esc(s)}</span>` : ''}</dd></div>`).join('');
  const o = S.cur.offs, c = o.filter(x => x.k === 'c').length, f = o.length - c, w = S.cur.words.length;
  $('#mem-counts').innerHTML = `<div><b>${nf.format(c)}</b><span>${c === 1 ? 'candle' : 'candles'}</span></div><div><b>${nf.format(f)}</b><span>${f === 1 ? 'flower' : 'flowers'}</span></div><div><b>${nf.format(w)}</b><span>${w === 1 ? 'message' : 'messages'}</span></div>`;
  setText('#mem-by', m.example ? 'Example memorial, added with the garden.' : m.by ? `Memorial created by ${who(m.by, '')}${m.at ? ' on ' + fmtLong.format(new Date(m.at)) : ''}.` : '');
}
function recentItem(o){
  const idx = S.cur.offs.indexOf(o);
  const ic = o.k === 'c' ? '<svg class="ic-c" aria-hidden="true"><use href="#i-candle"/></svg>' : `<svg viewBox="-12 -12 24 24" aria-hidden="true">${bloom(o.f, 10)}</svg>`;
  const rm = mayRemove(o.vk) ? `<button type="button" class="lnk sm" data-rmo="${idx}">Remove</button>` : '';
  return `<li><span class="ic">${ic}</span><div><p><b>${esc(who(o.by, o.sign))}</b> ${o.k === 'c' ? 'lit a candle' : 'left ' + esc(FL[o.f].a)}</p>${o.note ? `<p class="note-q">“${esc(o.note)}”</p>` : ''}<p class="when"><time>${esc(cap(ago(o.at)))}</time>${rm}</p></div></li>`;
}
function renderRecent(){
  const all = S.cur.offs, el = $('#mem-recent'), n = S.cur.recentAll ? all.length : 6;
  el.innerHTML = all.length ? all.slice(0, n).map(recentItem).join('') : `<li class="muted">${S.cur.vLoaded || !S.db ? 'No visits yet.' : 'Loading visits…'}</li>`;
  const btn = $('#recent-all');
  btn.hidden = all.length <= 6;
  btn.textContent = S.cur.recentAll ? 'Show fewer' : `Show all ${nf.format(all.length)} visits`;
}
function wordItem(w){
  const name = who(w.by, w.sign);
  const rm = mayRemove(w.vk) ? `<button type="button" class="lnk sm" data-rmw="${esc(w.id)}">Remove</button>` : '';
  const ph = w.photo ? `<button type="button" class="w-ph" data-ph="${esc(w.photo)}"><img src="${esc(blobUrl(w.photo))}" alt="Photo shared by ${esc(name)}" loading="lazy" data-fb="hide"></button>` : '';
  return `<li class="word"><div class="w-text">${paras(w.text)}</div>${ph}<div class="w-foot">${avatar(w.by, w.sign)}<p><span class="w-sign">${esc(name)}</span>${w.rel ? `<span class="w-rel">${esc(w.rel)}</span>` : ''}</p><time>${esc(cap(ago(w.at)))}</time>${rm}</div></li>`;
}
function renderWords(){
  const ws = S.cur.words, n = S.cur.showAll ? ws.length : Math.min(ws.length, 12);
  $('#mem-words').innerHTML = ws.length ? ws.slice(0, n).map(wordItem).join('') : `<li class="w-empty">${S.cur.wLoaded || !S.db ? 'No one has written in the book yet.' : 'Opening the book…'}</li>`;
  const more = $('#words-more');
  more.hidden = ws.length <= 12 || S.cur.showAll;
  more.textContent = `Show all ${nf.format(ws.length)} messages`;
}
function galleryItems(){
  const m = curMem();
  if (!m) return [];
  const a = m.gallery.map(g => ({id: g.id, cap: g.cap}));
  for (const w of S.cur.words) if (w.photo) a.push({id: w.photo, cap: 'Shared by ' + who(w.by, w.sign)});
  return a;
}
function renderGallery(){
  const items = galleryItems(), el = $('#mem-gallery');
  $('#gal-sec').hidden = !items.length;
  const k = items.map(g => g.id + '|' + g.cap).join('/');
  if (el._k === k) return;
  el._k = k;
  el.innerHTML = items.map((g, i) => `<button type="button" class="ph" data-gi="${i}"><img src="${esc(blobUrl(g.id))}" alt="${esc(g.cap || 'Photo')}" loading="lazy" data-fb="hide">${g.cap ? `<span>${esc(g.cap)}</span>` : ''}</button>`).join('');
}
function pageGallery(dir){ const g = $('#mem-gallery'); g.scrollBy({left: dir * g.clientWidth * .9, behavior: smooth()}); }

/* the ledge: every candle and flower a visitor has left */
function drawLedge(){
  const s = $('#ledge');
  if (S.route.v !== 'mem' || !curMem()) return;
  const W = Math.round(s.clientWidth), H = Math.round(s.clientHeight);
  if (!W || !H) return;
  const offs = S.cur.offs || [];
  const sig = `${W}x${H}|${S.cur.justLit}|${mayAct()}|` + offs.map(o => o.vk + o.at + o.k + o.f).join(',');
  if (s._sig === sig) return;
  s._sig = sig;
  const narrow = W < 600;
  const yB = H - (narrow ? 74 : 94), yF = H - (narrow ? 30 : 38);
  const rows = [{y: yB + 7, k: narrow ? .6 : .72}, {y: yB + (yF - yB) * .48 + 2, k: narrow ? .72 : .86}, {y: yF - 3, k: narrow ? .84 : 1}];
  const slots = [];
  for (let ri = 2; ri >= 0; ri--) {
    const R = rows[ri], gap = 26 * R.k + (narrow ? 4 : 9);
    const cols = Math.max(1, Math.floor((W - 28) / gap)), off = ri === 1 ? gap / 2 : 0;
    const xs = [];
    for (let i = 0; i < cols; i++) xs.push(W / 2 + (i - (cols - 1) / 2) * gap + off);
    xs.sort((a, b) => Math.abs(a - W / 2) - Math.abs(b - W / 2));
    for (const x of xs) if (x > 12 && x < W - 12) slots.push({x, y: R.y, k: R.k, r: ri});
  }
  const candles = offs.filter(o => o.k === 'c'), flowers = offs.filter(o => o.k === 'f');
  const shown = candles.slice(0, slots.length);
  S.cur.hidden = candles.length - shown.length;
  S.cur.shown = shown.length;
  let glow = '', body = '';
  shown.map((o, i) => Object.assign({o}, slots[i])).sort((a, b) => a.r - b.r || a.x - b.x).forEach(p => {
    const R = rng(p.o.vk + '|' + p.o.at), k = p.k;
    const w = (12 + R() * 5) * k, h = (24 + R() * 30) * k, top = p.y - h;
    const fh = (13 + R() * 4) * k, fw = 4.6 * k, fb = top - 2.6 * k, x = p.x + (R() - .5) * 4 * k;
    const isNew = p.o.vk === S.vkey && p.o.at === S.cur.justLit;
    glow += `<circle cx="${fx(x)}" cy="${fx(fb - fh * .45)}" r="${fx(30 * k)}" fill="url(#g-glow)"/>`;
    body += `<g class="cd" data-o="${offs.indexOf(p.o)}"><ellipse cx="${fx(x + 3 * k)}" cy="${fx(p.y)}" rx="${fx(w * .75)}" ry="${fx(2.4 * k)}" class="sh"/><rect x="${fx(x - w / 2)}" y="${fx(top)}" width="${fx(w)}" height="${fx(h)}" rx="${fx(1.6 * k)}" fill="url(#g-wax)"/><ellipse cx="${fx(x)}" cy="${fx(top)}" rx="${fx(w / 2)}" ry="${fx(2 * k)}" class="cd-top"/><path d="M${fx(x)} ${fx(top)}v${fx(-3.2 * k)}" class="wick" stroke-width="${fx(1.1 * k)}"/><g class="fl${isNew ? ' new' : ''}" style="animation-delay:${fx(-R() * 3)}s"><path d="${flamePath(x, fb, fw, fh)}" fill="url(#g-flame)"/><ellipse cx="${fx(x)}" cy="${fx(fb - fh * .3)}" rx="${fx(fw * .34)}" ry="${fx(fh * .24)}" fill="#fffbea"/></g></g>`;
  });
  if (!candles.length) {
    const k = rows[2].k * 1.2, x = W / 2, y = rows[2].y, w = 15 * k, h = 46 * k, top = y - h;
    body += `<g class="unlit"><title>${mayAct() ? 'Light this candle' : 'An unlit candle'}</title><ellipse cx="${fx(x + 3 * k)}" cy="${fx(y)}" rx="${fx(w * .75)}" ry="${fx(2.4 * k)}" class="sh"/><rect x="${fx(x - w / 2)}" y="${fx(top)}" width="${fx(w)}" height="${fx(h)}" rx="${fx(1.6 * k)}" fill="url(#g-wax)"/><ellipse cx="${fx(x)}" cy="${fx(top)}" rx="${fx(w / 2)}" ry="${fx(2 * k)}" class="cd-top"/><path d="M${fx(x)} ${fx(top)}v${fx(-4 * k)}" class="wick" stroke-width="${fx(1.2 * k)}"/></g>`;
  }
  const fk = narrow ? .82 : 1, fg = narrow ? 25 : 31;
  const fcols = Math.max(1, Math.floor((W - 30) / fg)), fxs = [];
  for (let i = 0; i < fcols; i++) fxs.push(W / 2 + (i - (fcols - 1) / 2) * fg);
  fxs.sort((a, b) => Math.abs(a - W / 2) - Math.abs(b - W / 2));
  const fslots = [];
  for (const x of fxs) fslots.push({x, y: yF + 4});
  for (const x of fxs) fslots.push({x: x + fg / 2, y: yF - 9});
  let fl = '';
  flowers.slice(0, fslots.length).map((o, i) => Object.assign({o}, fslots[i])).sort((a, b) => a.y - b.y).forEach(p => {
    const R = rng(p.o.vk + '/' + p.o.at), a = R() * 70 - 35, len = (20 + R() * 10) * fk, r = (8.5 + R() * 2) * fk;
    fl += `<g class="fw" data-o="${offs.indexOf(p.o)}" transform="translate(${fx(p.x + (R() - .5) * 8)} ${fx(p.y + (R() - .5) * 4)}) rotate(${fx(a)})"><path d="M0 0q${fx(4 * fk)} ${fx(len * .5)} ${fx(-1.5 * fk)} ${fx(len)}" class="stem" stroke-width="${fx(1.6 * fk)}"/><path d="M${fx(.8 * fk)} ${fx(len * .5)}q${fx(7 * fk)} ${fx(-3 * fk)} ${fx(10 * fk)} ${fx(2 * fk)}q${fx(-5 * fk)} ${fx(4 * fk)} ${fx(-10 * fk)} ${fx(-2 * fk)}Z" class="leaf"/>${bloom(p.o.f, r)}</g>`;
  });
  const slab = `<rect x="0" y="${fx(yB)}" width="${W}" height="${fx(yF - yB)}" fill="url(#g-slabt)"/><rect x="0" y="${fx(yF)}" width="${W}" height="${fx(H - yF)}" fill="url(#g-slabf)"/><path d="M0 ${fx(yB + .5)}H${W}" class="edge2"/><path d="M0 ${fx(yF + .6)}H${W}" class="edge"/>`;
  s.innerHTML = slab + glow + body + fl;
}
function onLedge(e){
  const g = e.target.closest('[data-o]');
  if (g) { openOff(+g.dataset.o); return; }
  if (e.target.closest('.unlit') && mayAct() && !gate('candle', openCandle)) openCandle();
}

/* ---------- leaving candles, flowers and words ---------- */
async function addOffering(item){
  const mid = S.cur.mid, vk = S.vkey, path = `memorials/${mid}/visits/${vk}`;
  const at = await wq(path, async () => {
    const snap = await S.db.doc(path).get();
    const d = snap.exists ? snap.data() : null;
    const list = d && Array.isArray(d.list) ? d.list.slice() : [];
    const it = {k: item.k, at: Date.now(), note: item.note, sign: item.sign};
    if (item.k === 'f') it.f = item.f;
    list.push(it);
    await S.db.doc(path).set({by: S.uid, list});
    tallyUpdate(mid, vk, {c: list.filter(x => x && x.k === 'c').length, f: list.filter(x => x && x.k === 'f').length}, true);
    return it.at;
  });
  return at;
}
async function removeOffering(o){
  const mid = S.cur.mid, path = `memorials/${mid}/visits/${o.vk}`;
  await wq(path, async () => {
    const snap = await S.db.doc(path).get();
    if (!snap.exists) return;
    const d = snap.data() || {};
    const list = (Array.isArray(d.list) ? d.list : []).filter(x => !(x && x.k === o.k && x.at === o.at));
    if (list.length) await S.db.doc(path).set({by: d.by || null, list});
    else await S.db.doc(path).delete();
    tallyUpdate(mid, o.vk, {c: list.filter(x => x && x.k === 'c').length, f: list.filter(x => x && x.k === 'f').length}, false);
  });
}
async function removeOfferingAsk(o){
  if (!o) return;
  const ok = await ask(o.k === 'c' ? 'Remove this candle?' : 'Remove this flower?', 'It will be taken off the ledge for everyone.', 'Remove');
  if (!ok) return;
  try { await removeOffering(o); toast(o.k === 'c' ? 'The candle was removed.' : 'The flower was removed.'); } catch (e) { writeErr(e); }
}
function openCandle(){
  const m = curMem();
  if (!m || !mayWrite()) return;
  if (mineToday('c')) { toast(`You lit a candle for ${short(m)} today. You can light another tomorrow.`); return; }
  setText('#dc-sub', 'for ' + m.name);
  $('#dc-art').innerHTML = candleArt(false);
  $('#dc-note').value = '';
  $('#dc-sign').value = S.priv.sign || '';
  $('#dc-sign').placeholder = S.meName ? 'Your name: ' + S.meName : 'Your name';
  $('#dc-go').disabled = false;
  $('#dlg-candle').showModal();
}
async function submitCandle(e){
  e.preventDefault();
  const go = $('#dc-go');
  if (go.disabled) return;
  go.disabled = true;
  const note = $('#dc-note').value.trim().slice(0, 200), sign = $('#dc-sign').value.trim().slice(0, 80);
  const fl = $('#dc-art .big-fl');
  if (fl) fl.classList.add('on');
  const c = S.cur;
  try {
    const at = await addOffering({k: 'c', note, sign});
    rememberSign(sign);
    await sleep(650);
    $('#dlg-candle').close();
    if (S.cur !== c) return;
    c.justLit = at;
    drawLedge();
    setTimeout(() => { if (c.justLit === at) { c.justLit = 0; drawLedge(); } }, 2400);
    const m = curMem();
    toast(m ? `Your candle is lit for ${short(m)}.` : 'Your candle is lit.');
  } catch (err) { if (fl) fl.classList.remove('on'); writeErr(err); }
  finally { go.disabled = false; }
}
function flowerPicker(sel, name, val){
  $(sel).innerHTML = FLOWERS.map(([k, n]) => `<label class="fl-opt"><input type="radio" name="${name}" value="${k}"${k === val ? ' checked' : ''}><svg viewBox="-24 -24 48 48" aria-hidden="true">${bloom(k, 18)}</svg><span>${esc(n)}</span></label>`).join('');
}
function openFlower(){
  const m = curMem();
  if (!m || !mayWrite()) return;
  if (mineToday('f')) { toast(`Your flower for ${short(m)} is on the ledge today. You can leave another tomorrow.`); return; }
  setText('#df-sub', 'for ' + m.name);
  flowerPicker('#df-flowers', 'df-f', m.flower);
  $('#df-note').value = '';
  $('#df-sign').value = S.priv.sign || '';
  $('#df-sign').placeholder = S.meName ? 'Your name: ' + S.meName : 'Your name';
  $('#df-go').disabled = false;
  $('#dlg-flower').showModal();
}
async function submitFlower(e){
  e.preventDefault();
  const go = $('#df-go');
  if (go.disabled) return;
  const pick = $('#df-flowers input:checked');
  const f = pick && FL[pick.value] ? pick.value : 'rose';
  go.disabled = true;
  const note = $('#df-note').value.trim().slice(0, 200), sign = $('#df-sign').value.trim().slice(0, 80);
  try {
    await addOffering({k: 'f', f, note, sign});
    rememberSign(sign);
    $('#dlg-flower').close();
    const m = curMem();
    toast(m ? `Your ${FL[f].n.toLowerCase()} is on the ledge for ${short(m)}.` : 'Your flower is on the ledge.');
  } catch (err) { writeErr(err); }
  finally { go.disabled = false; }
}
function openOff(i){
  const o = S.cur.offs[i];
  if (!o) return;
  S.cur.offSel = o;
  const name = who(o.by, o.sign);
  $('#do-art').innerHTML = o.k === 'c' ? `<svg viewBox="0 0 120 170" aria-hidden="true">${candleArt(true)}</svg>` : `<svg viewBox="-30 -30 60 60" aria-hidden="true">${bloom(o.f, 24)}</svg>`;
  setText('#do-h', o.k === 'c' ? `A candle from ${name}` : `${FL[o.f].n} from ${name}`);
  setText('#do-when', (o.k === 'c' ? 'Lit ' : 'Left ') + ago(o.at));
  setText('#do-note', o.note ? '“' + o.note + '”' : '');
  $('#do-rm').hidden = !mayRemove(o.vk);
  $('#dlg-off').showModal();
}
function resetWordPhoto(del){
  if (del && S.wPhoto && S.assets) S.assets.delete(S.wPhoto).catch(() => {});
  S.wPhoto = '';
  $('#w-prev').hidden = true;
  $('#w-prev').innerHTML = '';
  setText('#w-photo-t', 'Add a photo');
}
async function onWordPhoto(e){
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const t = $('#w-photo-t');
  const id = await uploadImage(file, msg => { t.textContent = msg; });
  if (!id) { setTimeout(() => { if (!S.wPhoto) t.textContent = 'Add a photo'; }, 4000); return; }
  if (S.wPhoto && S.assets) S.assets.delete(S.wPhoto).catch(() => {});
  S.wPhoto = id;
  t.textContent = 'Change photo';
  const pv = $('#w-prev');
  pv.innerHTML = `<img src="${esc(blobUrl(id))}" alt="Photo to add" data-fb="hide"><button type="button" class="ibtn" aria-label="Remove the photo"><svg aria-hidden="true"><use href="#i-close"/></svg></button>`;
  pv.hidden = false;
}
async function submitWords(e){
  e.preventDefault();
  const m = curMem(), ta = $('#w-text'), err = $('#w-err');
  if (!m) return;
  const text = ta.value.trim().slice(0, 4000);
  if (!text) { err.textContent = 'Write a few words first.'; ta.setAttribute('aria-invalid', 'true'); ta.focus(); return; }
  err.textContent = '';
  ta.removeAttribute('aria-invalid');
  if (gate('words', () => $('#w-form').requestSubmit())) return;
  const go = $('#w-go');
  if (go.disabled) return;
  go.disabled = true;
  const sign = $('#w-sign').value.trim().slice(0, 80), rel = $('#w-rel').value.trim().slice(0, 60);
  const wid = 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const path = `memorials/${m.id}/words/${wid}`, c = S.cur, vk = S.vkey;
  try {
    await wq(path, () => S.db.doc(path).set({vk, by: S.uid, sign, rel, text, photo: S.wPhoto || '', at: Date.now()}));
    S.wPhoto = '';
    resetWordPhoto(false);
    ta.value = '';
    rememberSign(sign);
    const mine = new Set(c.words.filter(x => x.vk === vk).map(x => x.id));
    mine.add(wid);
    tallyUpdate(m.id, vk, {w: mine.size}, true);
    toast('Your words are in the book.');
  } catch (er) { writeErr(er); }
  finally { go.disabled = false; }
}
async function onWordsClick(e){
  const ph = e.target.closest('[data-ph]');
  if (ph) { const list = galleryItems(); const i = list.findIndex(g => g.id === ph.dataset.ph); openPhoto(list, Math.max(0, i)); return; }
  const rmb = e.target.closest('[data-rmw]');
  if (!rmb) return;
  const c = S.cur, w = c.words.find(x => x.id === rmb.dataset.rmw);
  if (!w) return;
  if (!await ask('Remove these words?', 'They will be taken out of the book for everyone.', 'Remove')) return;
  const path = `memorials/${c.mid}/words/${w.id}`;
  try {
    await wq(path, () => S.db.doc(path).delete());
    if (w.vk) tallyUpdate(c.mid, w.vk, {w: c.words.filter(x => x.vk === w.vk && x.id !== w.id).length}, false);
    if (w.photo && w.vk === S.vkey && S.assets) S.assets.delete(w.photo).catch(() => {});
    toast('The words were removed.');
  } catch (er) { writeErr(er); }
}
function toggleKeep(){
  const m = curMem();
  if (!m) return;
  const k = new Set(S.priv.kept);
  const on = !k.has(m.id);
  if (on) k.add(m.id); else k.delete(m.id);
  S.priv.kept = [...k];
  renderActions();
  savePriv();
  toast(on ? `${short(m)} is kept close. Find them with Kept close in the garden.` : 'Removed from Kept close.');
}
function openShare(){
  const m = curMem();
  if (!m) return;
  const base = S.platform === 'claude' ? BASE_URL : /^https?:$/.test(location.protocol) ? location.href.split('#')[0] : '';
  const url = base ? base + '#m-' + m.id : '';
  $('#dl-url').value = url || '#m-' + m.id;
  setText('#dl-p', url ? `This link opens straight to ${poss(short(m))} page.` : `Open Share at the top of this page to copy its link. It opens straight to ${poss(short(m))} page.`);
  setText('#dl-hint', S.platform === 'claude' ? 'Only people who can open this garden can visit the page. Its keeper invites people from the Share menu at the top of the garden.' : 'Anyone with this link can visit the page and read everything on it.');
  $('#dl-copy').hidden = !url;
  $('#dlg-link').showModal();
}
function copyLink(){
  const u = $('#dl-url').value;
  const fail = () => { $('#dl-url').select(); setText('#dl-hint', 'Copying isn’t allowed here. The link is selected, so you can copy it yourself.'); };
  try { navigator.clipboard.writeText(u).then(() => { $('#dlg-link').close(); toast('Link copied. Send it to family and friends.'); }, fail); } catch (e) { fail(); }
}
function openPhoto(list, i){
  if (!list.length) return;
  S.lb = {list, i: Math.min(Math.max(0, i), list.length - 1)};
  showPhoto();
  $('#dlg-photo').showModal();
}
function showPhoto(){
  const {list, i} = S.lb, g = list[i], img = $('#dp-img');
  img.style.visibility = '';
  img.src = blobUrl(g.id);
  img.alt = g.cap || 'Photo';
  setText('#dp-cap', g.cap || '');
  $('#dp-prev').hidden = $('#dp-next').hidden = list.length < 2;
}
function stepPhoto(d){ if (!S.lb) return; const n = S.lb.list.length; S.lb.i = (S.lb.i + d + n) % n; showPhoto(); }
function ask(title, text, okLabel){
  return new Promise(res => {
    const d = $('#dlg-confirm'), ok = $('#dq-ok');
    setText('#dq-h', title);
    setText('#dq-p', text);
    ok.textContent = okLabel;
    d.returnValue = '';
    const onClose = () => { d.removeEventListener('close', onClose); ok.onclick = null; res(d.returnValue === 'ok'); };
    ok.onclick = () => d.close('ok');
    d.addEventListener('close', onClose);
    d.showModal();
  });
}

/* ---------- photos ---------- */
async function shrink(file){
  const max = 1600;
  let src = null;
  try { src = await createImageBitmap(file); } catch (e) { src = null; }
  if (!src) src = await new Promise(res => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => res(im); im.onerror = () => { URL.revokeObjectURL(u); res(null); }; im.src = u; });
  const plain = /^image\/(png|jpeg|gif|webp)$/.test(file.type);
  if (!src) { if (plain) return file; throw new Error('decode'); }
  const sw = src.width || src.naturalWidth, sh = src.height || src.naturalHeight;
  const k = Math.min(1, max / Math.max(sw, sh, 1));
  if (k === 1 && /^image\/(jpeg|webp|gif)$/.test(file.type) && file.size < 3e6) return file;
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(sw * k));
  cv.height = Math.max(1, Math.round(sh * k));
  const g = cv.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(src, 0, 0, cv.width, cv.height);
  const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .86));
  if (b) return b;
  if (plain) return file;
  throw new Error('encode');
}
async function uploadImage(file, say){
  if (!S.assets) { say('Photos can’t be added here.'); return null; }
  if (!/^image\//.test(file.type) && !/\.(jpe?g|png|gif|webp|heic|heif|avif)$/i.test(file.name)) { say('Please choose a photo.'); return null; }
  say('Preparing photo…');
  let blob;
  try { blob = await shrink(file); } catch (e) { say('This photo format can’t be used. Try a JPEG or PNG.'); return null; }
  say('Uploading…');
  try {
    const r = await S.assets.upload(blob, {type: blob.type && /^image\/(png|jpeg|gif|webp)$/.test(blob.type) ? blob.type : 'image/jpeg'});
    if (!r || !okAsset(r.id)) { say('The photo couldn’t be uploaded.'); return null; }
    if (typeof r.url === 'string' && r.url) S.urls[r.id] = r.url;
    return r.id;
  } catch (e) {
    const c = e && e.code;
    if (c === 'unauthenticated') { say('Add a photo'); gate('photo', null); return null; }
    say(c === 'too_large' ? 'That photo is too large. Choose one under 20 MB.' : c === 'unsupported_type' ? 'That file type can’t be used. Try a JPEG or PNG.' : c === 'quota_or_state' ? 'The garden’s photo storage is full.' : c === 'rate_limited' ? 'Too many uploads at once. Try again in a moment.' : c === 'not_allowed' ? 'This photo wasn’t accepted. Try a JPEG or PNG under 4 MB.' : 'The photo couldn’t be uploaded. Please try again.');
    return null;
  }
}
function onImgError(e){
  const t = e.target;
  if (!(t instanceof HTMLImageElement) || !t.dataset.fb) return;
  const fb = t.dataset.fb;
  if (fb === 'hide') {
    if (t.id === 'dp-img') { t.style.visibility = 'hidden'; setText('#dp-cap', 'This photo can’t be shown here.'); return; }
    const b = t.closest('.ph,.w-ph');
    if (b) b.hidden = true; else t.style.visibility = 'hidden';
    return;
  }
  const s = document.createElement('span');
  s.className = 'fbk';
  s.innerHTML = emblem(fb);
  t.replaceWith(s);
}

/* ---------- create and edit ---------- */
function slug(name){
  const s = norm(name).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32).replace(/-+$/, '');
  return s.length >= 2 ? s : 'memorial';
}
function newMid(name){
  let id;
  do { id = slug(name) + '-' + Math.random().toString(36).slice(2, 7).padEnd(5, '0'); } while (S.mems.has(id));
  return id;
}
function enterForm(mid){
  S.form = {mid: mid || null, photo: '', flower: 'lily', gallery: [], newAssets: [], filled: false, saved: false, busy: false, orig: null, pin: null, pinFrom: '', found: []};
  $('#f-err').textContent = '';
  $$('#mform [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  setText('#form-h', mid ? 'Edit memorial' : 'Create a memorial');
  setText('#form-lead', mid ? 'Changes show for everyone as soon as you save.' : 'Only a name is needed to begin. Everything can be added to or changed later.');
  setText('#f-save', mid ? 'Save changes' : 'Create memorial');
  $('#f-delete').hidden = !mid;
  const back = mid ? '#m-' + mid : '#garden';
  $('#f-back').href = back;
  $('#f-cancel').href = back;
  setText('#f-back-t', mid ? 'Back to the memorial' : 'The garden');
  if (!mid) { fillForm(null); S.form.filled = true; }
  formSync();
}
function formSync(){
  const F = S.form;
  if (!F) return;
  if (F.mid && !F.filled) { const m = S.mems.get(F.mid); if (m) { fillForm(m); F.filled = true; } }
  let msg = '', signIn = false;
  if (S.ready && !S.db) msg = offlineMsg(true);
  else if (canSignIn()) { msg = 'Please sign in to create or change a memorial. Asking everyone to sign in keeps the garden safe from strangers.'; signIn = true; }
  else if (S.ready && S.canWrite === false) msg = 'Creating and changing memorials needs contributor access to this garden. Ask whoever shared it with you.';
  else if (F.mid) {
    const m = S.mems.get(F.mid);
    if (m && !mayEditMem(m)) msg = 'Only the person who created this memorial, or the garden’s keeper, can change it.';
    else if (!m) msg = S.memsLoaded ? 'This memorial isn’t here. It may have been removed.' : 'Loading the memorial…';
  }
  const blk = $('#f-block');
  blk.textContent = msg;
  blk.hidden = !msg;
  $('#f-signin').hidden = !signIn;
  $('#mform').hidden = !!msg;
  applyAccess();
  if (!msg) showFormMap();
}
function setDate(which, p){
  const yo = $(`#f-${which}-yo`), d = $(`#f-${which}`), y = $(`#f-${which}-y`), yearOnly = !!(p && !p.full);
  yo.checked = yearOnly;
  d.hidden = yearOnly;
  y.hidden = !yearOnly;
  d.value = p && p.full ? `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}` : '';
  y.value = p ? String(p.y) : '';
}
function toggleYear(which){
  const yo = $(`#f-${which}-yo`), d = $(`#f-${which}`), y = $(`#f-${which}-y`);
  if (yo.checked) { if (/^\d{4}/.test(d.value)) y.value = d.value.slice(0, 4); d.hidden = true; y.hidden = false; y.focus(); }
  else { d.hidden = false; y.hidden = true; d.focus(); }
}
function chapterRow(c){ return `<li><input class="ch-y" maxlength="12" value="${esc(c.y)}" placeholder="Year" aria-label="Year"><input class="ch-t" maxlength="300" value="${esc(c.t)}" placeholder="What happened" aria-label="What happened"><button type="button" class="ibtn ch-rm" aria-label="Remove this chapter"><svg aria-hidden="true"><use href="#i-close"/></svg></button></li>`; }
function fillForm(m){
  const F = S.form, v = (id, x) => { $('#' + id).value = x || ''; };
  v('f-name', m && m.name); v('f-known', m && m.known); v('f-hl', m && m.headline);
  setDate('born', m && m.born); setDate('died', m && m.died);
  v('f-bplace', m && m.bornPlace); v('f-dplace', m && m.diedPlace);
  v('f-story', m && m.story); v('f-epi', m && m.epitaph);
  $('#f-unlisted').checked = !!(m && m.unlisted);
  F.photo = m ? m.photo : '';
  F.flower = m ? m.flower : 'lily';
  F.gallery = m ? m.gallery.map(g => ({id: g.id, cap: g.cap})) : [];
  F.orig = m;
  const ch = m && m.chapters.length ? m.chapters : [{y: '', t: ''}, {y: '', t: ''}];
  $('#f-chapters').innerHTML = ch.map(chapterRow).join('');
  flowerPicker('#f-flowers', 'f-flower', F.flower);
  const fbase = S.platform === 'firebase';
  $('#f-rvis-box').hidden = !fbase;
  $('#f-rvis-all').hidden = fbase;
  const vis = m && !m.restPrivate && m.rest ? 'public' : 'private';
  $$('input[name="f-rvis"]').forEach(x => { x.checked = x.value === vis; });
  $('#f-rq').value = '';
  $('#f-rq-res').hidden = true;
  F.restWait = false;
  fillRest(m && m.rest);
  if (m && m.restPrivate && fbase) loadPrivRest(F);
  $('#f-links').innerHTML = (m && m.links.length ? m.links : [{u: '', l: ''}]).map(linkRow).join('');
  syncLinkAdd();
  renderPreview();
  renderGalleryEdit();
}
function fillRest(r){
  const F = S.form, v = (id, x) => { $('#' + id).value = x || ''; };
  $('#f-rkind').value = r ? r.kind : '';
  v('f-rname', r && r.name); v('f-rplot', r && r.plot); v('f-raddr', r && r.addr); v('f-rnote', r && r.note);
  F.pin = r && r.lat !== null ? {lat: r.lat, lng: r.lng} : null;
  F.pinFrom = 'fill';
  $('#f-rll').value = F.pin ? `${F.pin.lat}, ${F.pin.lng}` : '';
  $('#f-rll').removeAttribute('aria-invalid');
  renderPinUI();
}
// A private resting place lives in its own document; the form waits for it before it can be saved.
async function loadPrivRest(F){
  F.restWait = true;
  $('#f-rest-set').classList.add('loading');
  setText('#f-rll-hint', 'Loading the resting place…');
  try {
    const sn = await S.db.doc(`memorials/${F.mid}/private/place`).get();
    if (S.form !== F) return;
    F.restWait = false;
    fillRest(sn.exists ? normRest((sn.data() || {}).rest) : null);
  } catch (e) {
    if (S.form !== F) return;
    F.restWait = 'error';
    setText('#f-rll-hint', 'The resting place couldn’t be loaded, so saving will leave it as it was.');
  } finally { if (S.form === F) $('#f-rest-set').classList.remove('loading'); }
}
function linkRow(l){ return `<li><input class="lk-u" type="url" inputmode="url" maxlength="500" value="${esc(l.u)}" placeholder="https://" aria-label="Web address" autocomplete="off"><input class="lk-l" maxlength="60" value="${esc(l.l)}" placeholder="Label, if you like" aria-label="Label for this link" autocomplete="off"><button type="button" class="ibtn lk-rm" aria-label="Remove this link"><svg aria-hidden="true"><use href="#i-close"/></svg></button></li>`; }
function syncLinkAdd(){ $('#f-link-add').hidden = $$('#f-links li').length >= 8; }
function readLink(li){
  const raw = $('.lk-u', li).value.trim().replace(/^http:\/\//i, 'https://');
  if (!raw) return '';
  return safeUrl(raw) || (/^[a-z][a-z0-9+.-]*:/i.test(raw) ? '' : safeUrl('https://' + raw));
}

/* the pin for the resting place */
function parseLL(t){
  let s = String(t || '').trim();
  if (!s) return null;
  try { s = decodeURIComponent(s); } catch (e) {}
  const pair = (a, b) => { const la = parseFloat(a), lo = parseFloat(b); return isFinite(la) && isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180 && (la || lo) ? {lat: la, lng: lo} : null; };
  const N = '(-?\\d{1,3}(?:\\.\\d+)?)';
  let m;
  if ((m = new RegExp('!3d' + N + '!4d' + N).exec(s))) return pair(m[1], m[2]);
  if ((m = new RegExp('[?&]mlat=' + N + '&(?:amp;)?mlon=' + N).exec(s))) return pair(m[1], m[2]);
  if ((m = new RegExp('[?&](?:q|query|ll|sll|daddr|destination|center|coordinates)=' + N + '\\s*,\\s*' + N).exec(s))) return pair(m[1], m[2]);
  if ((m = new RegExp('@' + N + ',' + N).exec(s))) return pair(m[1], m[2]);
  if ((m = new RegExp('#map=\\d+/' + N + '/' + N).exec(s))) return pair(m[1], m[2]);
  const dms = /(\d{1,3})°\s*(\d{1,2})['′]\s*(\d{1,2}(?:\.\d+)?)["″]?\s*([NS])[\s,]+(\d{1,3})°\s*(\d{1,2})['′]\s*(\d{1,2}(?:\.\d+)?)["″]?\s*([EW])/i.exec(s);
  if (dms) { const dd = (d, mi, se, h) => (+d + mi / 60 + se / 3600) * (/[SW]/i.test(h) ? -1 : 1); return pair(dd(dms[1], dms[2], dms[3], dms[4]), dd(dms[5], dms[6], dms[7], dms[8])); }
  if ((m = /^(\d{1,3}(?:\.\d+)?)\s*°?\s*([NS])[\s,]+(\d{1,3}(?:\.\d+)?)\s*°?\s*([EW])$/i.exec(s))) return pair((/s/i.test(m[2]) ? -1 : 1) * m[1], (/w/i.test(m[4]) ? -1 : 1) * m[3]);
  if ((m = /^(-?\d{1,3}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)$/.exec(s))) return pair(m[1], m[2]);
  return null;
}
function setPin(lat, lng, from){
  const F = S.form;
  if (!F) return;
  if (lat === null) { F.pin = null; $('#f-rll').value = ''; }
  else {
    lat = Math.round(lat * 1e6) / 1e6;
    lng = Math.round((((lng + 180) % 360 + 360) % 360 - 180) * 1e6) / 1e6;
    F.pin = {lat, lng};
    if (from !== 'text') $('#f-rll').value = `${lat}, ${lng}`;
  }
  F.pinFrom = from;
  $('#f-rll').removeAttribute('aria-invalid');
  renderPinUI();
}
function renderPinUI(){
  const F = S.form;
  if (!F) return;
  const on = mapsOn();
  $('#f-rpin-tools').hidden = !on;
  $('#f-rpin-rm').hidden = !F.pin;
  setText('#f-rll-hint', F.pin ? (on ? 'The pin is set. Drag it, or tap the map, to move it.' : `The pin is at ${F.pin.lat}, ${F.pin.lng}.`)
    : on ? 'Search for the place, use where you are, or paste coordinates or a map link.' : 'Paste coordinates, or a link from Google Maps or OpenStreetMap.');
  showFormMap();
}
async function showFormMap(){
  const F = S.form, el = $('#f-rmap');
  const want = !!(F && F.pin && mapsOn()) && !$('#mform').hidden;
  el.hidden = !want;
  if (!want) return;
  let L;
  try { L = await ensureLeaflet(); } catch (e) { el.hidden = true; return; }
  if (S.form !== F || !F.pin) return;
  let M = MAPS.form;
  if (!M) {
    M = makeMap('form', el, L, {});
    M.map.setView([F.pin.lat, F.pin.lng], 16, {animate: false});
    M.marker = L.marker([F.pin.lat, F.pin.lng], {icon: pinIcon(L), draggable: true, keyboard: false, autoPan: true, title: 'Drag to move the pin'}).addTo(M.map);
    M.marker.on('dragend', () => { const p = M.marker.getLatLng(); setPin(p.lat, p.lng, 'drag'); });
    M.map.on('click', e => setPin(e.latlng.lat, e.latlng.lng, 'tap'));
  }
  const key = F.pin.lat + ',' + F.pin.lng;
  if (M.key === key) return;
  M.key = key;
  M.marker.setLatLng([F.pin.lat, F.pin.lng]);
  if (F.pinFrom !== 'drag' && F.pinFrom !== 'tap') M.map.setView([F.pin.lat, F.pin.lng], Math.max(M.map.getZoom() || 0, 15), {animate: false});
}
function onRll(){
  const t = $('#f-rll').value.trim();
  if (!t) { setPin(null, null, 'text'); return; }
  const p = parseLL(t);
  if (p) { setPin(p.lat, p.lng, 'paste'); return; }
  $('#f-rll').setAttribute('aria-invalid', 'true');
  setText('#f-rll-hint', /goo\.gl|maps\.app/i.test(t) ? 'Short map links can’t be read here. Open the link, then copy the full address from the address bar, or the coordinates.' : 'Those coordinates couldn’t be read. Try a pair like 53.8431, -1.5844, or a full map link.');
}
async function searchPlace(){
  const F = S.form, q = $('#f-rq').value.trim(), out = $('#f-rq-res'), btn = $('#f-rq-go');
  if (!F || !q || btn.disabled) return;
  btn.disabled = true;
  out.hidden = false;
  out.innerHTML = '<li class="muted">Searching…</li>';
  // OpenStreetMap's search allows one request a second, and only on purpose: no search-as-you-type.
  const wait = 1100 - (Date.now() - (S.lastSearch || 0));
  if (wait > 0) await sleep(wait);
  S.lastSearch = Date.now();
  try {
    const lang = (navigator.language || 'en').split(',')[0];
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=' + encodeURIComponent(q) + '&accept-language=' + encodeURIComponent(lang), {headers: {Accept: 'application/json'}});
    if (!r.ok) throw new Error('search ' + r.status);
    const list = await r.json();
    if (S.form !== F) return;
    F.found = (Array.isArray(list) ? list : []).filter(x => x && isFinite(+x.lat) && isFinite(+x.lon)).slice(0, 5)
      .map(x => ({lat: +x.lat, lng: +x.lon, name: str(x.name, 120), label: str(x.display_name, 300)}));
    out.innerHTML = F.found.length ? F.found.map((x, i) => `<li><button type="button" data-ri="${i}"><b>${esc(x.name || x.label.split(',')[0])}</b><span>${esc(x.label)}</span></button></li>`).join('') + '<li class="rq-by">Search by OpenStreetMap</li>'
      : '<li class="muted">No places found. Try adding the town, or paste coordinates below.</li>';
  } catch (e) {
    if (S.form === F) out.innerHTML = '<li class="muted">The search isn’t available right now. You can paste coordinates or a map link below.</li>';
  } finally { btn.disabled = false; }
}
function pickPlace(i){
  const F = S.form, x = F && F.found[i];
  if (!x) return;
  if (!$('#f-rname').value.trim() && x.name) $('#f-rname').value = x.name.slice(0, 120);
  if (!$('#f-raddr').value.trim()) $('#f-raddr').value = x.label.slice(0, 200);
  $('#f-rq-res').hidden = true;
  setPin(x.lat, x.lng, 'search');
}
async function pinHere(){
  const b = $('#f-rhere');
  if (b.disabled) return;
  b.disabled = true;
  setText('#f-rll-hint', 'Finding where you are…');
  try {
    const p = await locate(true);
    setPin(p.lat, p.lng, 'here');
    if (p.acc) setText('#f-rll-hint', `Pinned where you are, to within about ${fmtDist(p.acc / 1000)}. Drag the pin if it needs moving.`);
  } catch (e) { setText('#f-rll-hint', 'Your location isn’t available. Check that this site is allowed to use it.'); }
  finally { b.disabled = false; }
}
function renderPreview(){
  const F = S.form;
  $('#f-preview').innerHTML = F.photo ? `<img src="${esc(blobUrl(F.photo))}" alt="Portrait" data-fb="${esc(F.flower)}">` : emblem(F.flower);
  $('#f-photo-rm').hidden = !F.photo;
  setText('#f-photo-t', F.photo ? 'Change photo' : 'Choose a photo');
}
function renderGalleryEdit(){
  $('#f-gallery').innerHTML = S.form.gallery.map((g, i) => `<div class="g-item" data-i="${i}"><img src="${esc(blobUrl(g.id))}" alt="" data-fb="hide"><input class="g-cap" maxlength="200" value="${esc(g.cap)}" placeholder="Caption" aria-label="Caption for photo ${i + 1}"><button type="button" class="lnk sm g-rm">Remove</button></div>`).join('');
  applyAccess();
}
function syncCaps(){ $$('#f-gallery .g-item').forEach(el => { const g = S.form.gallery[+el.dataset.i]; if (g) g.cap = $('.g-cap', el).value.trim().slice(0, 200); }); }
async function onFormPhoto(e){
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const hint = $('#f-photo-hint'), F = S.form;
  const id = await uploadImage(file, msg => { hint.textContent = msg; });
  if (!id || S.form !== F) return;
  F.photo = id;
  F.newAssets.push(id);
  hint.textContent = 'A portrait shows at the top of the page and in the garden.';
  renderPreview();
}
async function onGalleryAdd(e){
  const files = Array.from(e.target.files || []);
  e.target.value = '';
  const F = S.form, t = $('#f-gal-t');
  for (const file of files) {
    if (S.form !== F || F.gallery.length >= 40) break;
    const id = await uploadImage(file, msg => { t.textContent = msg; });
    if (!id || S.form !== F) continue;
    syncCaps();
    F.gallery.push({id, cap: ''});
    F.newAssets.push(id);
    renderGalleryEdit();
  }
  t.textContent = 'Add photos';
}
function readDate(which){
  if ($(`#f-${which}-yo`).checked) { const y = $(`#f-${which}-y`).value.trim(); return /^\d{4}$/.test(y) ? y : ''; }
  const d = $(`#f-${which}`).value;
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '';
}
function collect(){
  syncCaps();
  const v = id => $('#' + id).value.trim();
  const chapters = $$('#f-chapters li').map(li => ({y: $('.ch-y', li).value.trim().slice(0, 12), t: $('.ch-t', li).value.trim().slice(0, 300)})).filter(c => c.y || c.t);
  chapters.sort((a, b) => (parseInt(a.y, 10) || 1e9) - (parseInt(b.y, 10) || 1e9));
  return {
    name: v('f-name').slice(0, 120), known: v('f-known').slice(0, 60), headline: v('f-hl').slice(0, 140),
    born: readDate('born'), bornPlace: v('f-bplace').slice(0, 120), died: readDate('died'), diedPlace: v('f-dplace').slice(0, 120),
    story: $('#f-story').value.trim().slice(0, 12000), epitaph: v('f-epi').slice(0, 200), chapters: chapters.slice(0, 60),
    photo: S.form.photo || '', gallery: S.form.gallery.slice(0, 40).map(g => ({id: g.id, cap: g.cap})), flower: S.form.flower, unlisted: $('#f-unlisted').checked,
    rest: collectRest(), links: $$('#f-links li').map(li => ({u: readLink(li), l: $('.lk-l', li).value.trim().slice(0, 60)})).filter(l => l.u).slice(0, 8),
  };
}
function collectRest(){
  const v = id => $('#' + id).value.trim(), pin = S.form.pin, k = $('#f-rkind').value;
  const r = {kind: RKIND[k] ? k : '', name: v('f-rname').slice(0, 120), plot: v('f-rplot').slice(0, 120), addr: v('f-raddr').slice(0, 200), note: v('f-rnote').slice(0, 300), lat: pin ? pin.lat : null, lng: pin ? pin.lng : null};
  return r.name || r.plot || r.addr || r.note || r.lat !== null ? r : null;
}
function validate(d){
  if (!d.name) return ['f-name', 'Please add their name.'];
  for (const w of ['born', 'died']) {
    if ($(`#f-${w}-yo`).checked && $(`#f-${w}-y`).value.trim() && !d[w]) return [`f-${w}-y`, 'Enter the year as four digits, like 1938.'];
  }
  const b = parseD(d.born), x = parseD(d.died), t = today();
  const asDate = p => p.full ? toDate(p) : new Date(p.y, 0, 1);
  const fld = (w, p) => p.full ? 'f-' + w : 'f-' + w + '-y';
  if (b && asDate(b) > t) return [fld('born', b), 'The date of birth is in the future.'];
  if (x && asDate(x) > t) return [fld('died', x), 'The date of passing is in the future.'];
  if (b && x && (b.y > x.y || (b.full && x.full && toDate(b) > toDate(x)))) return [fld('died', x), 'The date of passing is before the date of birth.'];
  const ll = $('#f-rll').value.trim();
  if (ll && !parseLL(ll)) return ['f-rll', 'Those coordinates couldn’t be read. Try a pair like 53.8431, -1.5844, or a full map link.'];
  for (const li of $$('#f-links li')) if ($('.lk-u', li).value.trim() && !readLink(li)) return [$('.lk-u', li), 'Links need to be full web addresses, like https://www.instagram.com/their.name'];
  return null;
}
async function saveForm(e){
  e.preventDefault();
  const F = S.form;
  if (!F || F.busy) return;
  const d = collect(), bad = validate(d), err = $('#f-err');
  $$('#mform [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  if (bad) { const el = typeof bad[0] === 'string' ? $('#' + bad[0]) : bad[0]; err.textContent = bad[1]; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } return; }
  if (!mayWrite()) { if (!gate('create', () => $('#mform').requestSubmit())) err.textContent = 'This garden can’t be changed from here.'; return; }
  if (F.restWait === true) { err.textContent = 'One moment: the resting place is still loading.'; return; }
  err.textContent = '';
  const fbase = S.platform === 'firebase', keepRest = F.restWait === 'error';
  const visEl = $('input[name="f-rvis"]:checked');
  const priv = fbase && !!d.rest && (!visEl || visEl.value !== 'public');
  const body = Object.assign({}, d, {rest: priv ? null : d.rest, restPrivate: priv});
  if (keepRest) { delete body.rest; delete body.restPrivate; }
  F.busy = true;
  const btn = $('#f-save'), label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Saving…';
  try {
    let mid = F.mid;
    if (mid) {
      const p = 'memorials/' + mid;
      await wq(p, () => S.db.doc(p).update(Object.assign({}, body, {upd: Date.now()})));
      const o = F.orig, keep = new Set([d.photo, ...d.gallery.map(g => g.id)].filter(Boolean));
      if (o && S.assets) for (const id of [o.photo, ...o.gallery.map(g => g.id)]) if (id && !keep.has(id)) S.assets.delete(id).catch(() => {});
    } else {
      mid = newMid(d.name);
      const now = Date.now(), p = 'memorials/' + mid;
      await wq(p, () => S.db.doc(p).set(Object.assign({}, body, {by: S.uid, at: now, upd: now, example: false, tally: {}})));
    }
    if (fbase && !keepRest) {
      const pp = `memorials/${mid}/private/place`;
      if (priv) await wq(pp, async () => {
        let allow = [];
        if (F.mid) { try { const sn = await S.db.doc(pp).get(); const x = sn.exists ? sn.data() : null; if (x && Array.isArray(x.allow)) allow = x.allow.filter(okKey).slice(0, 200); } catch (e) {} }
        await S.db.doc(pp).set({rest: d.rest, allow});
      });
      else if (F.orig && F.orig.restPrivate) await wq(pp, () => S.db.doc(pp).delete()).catch(() => {});
    }
    const used = new Set([d.photo, ...d.gallery.map(g => g.id)]);
    if (S.assets) for (const id of F.newAssets) if (!used.has(id)) S.assets.delete(id).catch(() => {});
    F.newAssets = [];
    F.saved = true;
    location.hash = 'm-' + mid;
    toast(F.mid ? 'Your changes are saved.' : 'The memorial is ready. Share its link so family and friends can visit.');
  } catch (er) { writeErr(er); }
  finally { F.busy = false; btn.disabled = false; btn.textContent = label; }
}
function cleanupForm(){
  const F = S.form;
  if (F && !F.saved && S.assets) for (const id of F.newAssets) S.assets.delete(id).catch(() => {});
  if (F) F.newAssets = [];
}
function cancelForm(){ cleanupForm(); }
function leaveForm(){ cleanupForm(); S.form = null; }
async function removeMemorial(m, withAssets){
  const base = 'memorials/' + m.id;
  const [v, w, a] = await Promise.all([S.db.collection(base + '/visits').limit(1000).get(), S.db.collection(base + '/words').limit(1000).get(), S.db.collection(base + '/asks').limit(1000).get().catch(() => ({docs: []}))]);
  const photos = [];
  for (const d of w.docs) { const x = d.data(); if (x && okAsset(x.photo)) photos.push(x.photo); }
  for (const d of v.docs) await retry1(() => S.db.doc(base + '/visits/' + d.id).delete());
  for (const d of w.docs) await retry1(() => S.db.doc(base + '/words/' + d.id).delete());
  for (const d of a.docs) await retry1(() => S.db.doc(base + '/asks/' + d.id).delete());
  if (m.restPrivate) await retry1(() => S.db.doc(base + '/private/place').delete());
  await retry1(() => S.db.doc(base).delete());
  if (withAssets && S.assets) for (const id of [m.photo, ...m.gallery.map(g => g.id), ...photos]) if (okAsset(id)) S.assets.delete(id).catch(() => {});
}
async function deleteMem(){
  const F = S.form, m = F && F.mid && S.mems.get(F.mid);
  if (!m) return;
  if (!await ask(`Delete ${poss(short(m))} memorial?`, 'The page, its candles and flowers, and every message in its book will be removed for everyone. This can’t be undone.', 'Delete memorial')) return;
  const btn = $('#f-delete');
  btn.disabled = true;
  btn.textContent = 'Deleting…';
  try { await removeMemorial(m, true); F.saved = true; location.hash = 'garden'; toast('The memorial was deleted.'); }
  catch (e) { writeErr(e); }
  finally { btn.disabled = false; btn.textContent = 'Delete memorial'; }
}

/* ---------- keeper settings ---------- */
function openKeeper(){
  $('#dk-title').value = S.site.title || '';
  $('#dk-intro').value = S.site.intro || '';
  $('#dk-intro').placeholder = DEFAULT_INTRO;
  setText('#dk-err', '');
  const ex = [...S.mems.values()].filter(m => m.example);
  $('#dk-ex').hidden = !ex.length;
  setText('#dk-ex-p', ex.length === 1 ? '1 example memorial is in the garden.' : `${nf.format(ex.length)} example memorials are in the garden.`);
  $('#dlg-keeper').showModal();
}
async function saveKeeper(e){
  e.preventDefault();
  const go = $('#dk-go');
  if (go.disabled || !S.db) return;
  go.disabled = true;
  const body = {title: $('#dk-title').value.trim().slice(0, 60), intro: $('#dk-intro').value.trim().slice(0, 300)};
  try { await wq('site/config', () => S.db.doc('site/config').set(body)); $('#dlg-keeper').close(); toast('The garden settings are saved.'); }
  catch (er) { setText('#dk-err', er && er.code === 'invalid_argument' ? 'Only the garden’s keeper can change these.' : 'The settings could not be saved. Please try again.'); }
  finally { go.disabled = false; }
}
async function removeExamples(){
  const ex = [...S.mems.values()].filter(m => m.example);
  if (!ex.length) return;
  if (!await ask('Remove the example memorials?', `${ex.map(m => m.name).join(', ')} will be removed, with their candles, flowers and books.`, 'Remove examples')) return;
  const b = $('#dk-ex-rm');
  b.disabled = true;
  b.textContent = 'Removing…';
  try { for (const m of ex) await removeMemorial(m, false); $('#dk-ex').hidden = true; toast('The example memorials were removed.'); }
  catch (er) { setText('#dk-err', 'Some examples could not be removed. Please try again.'); }
  finally { b.disabled = false; b.textContent = 'Remove example memorials'; }
}

/* ---------- start ---------- */
function bind(){
  window.addEventListener('hashchange', route);
  $('#q').addEventListener('input', renderHome);
  $('#sort').addEventListener('change', onSort);
  $('#kept-only').addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); renderHome(); });
  $('#act-candle').addEventListener('click', () => { if (!gate('candle', openCandle)) openCandle(); });
  $('#act-flower').addEventListener('click', () => { if (!gate('flower', openFlower)) openFlower(); });
  $('#act-words').addEventListener('click', () => {
    const ta = $('#w-text');
    if ($('#w-form').hidden) { $('#book').scrollIntoView({behavior: smooth()}); return; }
    ta.scrollIntoView({behavior: smooth(), block: 'center'});
    setTimeout(() => ta.focus({preventScroll: true}), 380);
  });
  $('#act-keep').addEventListener('click', toggleKeep);
  $('#act-share').addEventListener('click', openShare);
  $('#ledge').addEventListener('click', onLedge);
  $('#recent-all').addEventListener('click', () => { S.cur.recentAll = !S.cur.recentAll; renderRecent(); });
  $('#mem-recent').addEventListener('click', e => { const b = e.target.closest('[data-rmo]'); if (b) removeOfferingAsk(S.cur.offs[+b.dataset.rmo]); });
  $('#mem-words').addEventListener('click', onWordsClick);
  $('#words-more').addEventListener('click', () => { S.cur.showAll = true; renderWords(); });
  $('#mem-gallery').addEventListener('click', e => { const b = e.target.closest('[data-gi]'); if (b) openPhoto(galleryItems(), +b.dataset.gi); });
  $('#gal-prev').addEventListener('click', () => pageGallery(-1));
  $('#gal-next').addEventListener('click', () => pageGallery(1));
  $('#w-form').addEventListener('submit', submitWords);
  $('#w-text').addEventListener('input', () => { if ($('#w-err').textContent) { setText('#w-err', ''); $('#w-text').removeAttribute('aria-invalid'); } });
  $('#w-photo').addEventListener('change', onWordPhoto);
  $('#w-photo').addEventListener('click', e => { if (!mayWrite() && canSignIn()) { e.preventDefault(); gate('photo', null); } });
  $('#w-prev').addEventListener('click', e => { if (e.target.closest('button')) resetWordPhoto(true); });
  $('#dc-form').addEventListener('submit', submitCandle);
  $('#df-form').addEventListener('submit', submitFlower);
  $('#do-rm').addEventListener('click', () => { const o = S.cur.offSel; $('#dlg-off').close(); removeOfferingAsk(o); });
  $('#dl-copy').addEventListener('click', copyLink);
  $('#dp-prev').addEventListener('click', () => stepPhoto(-1));
  $('#dp-next').addEventListener('click', () => stepPhoto(1));
  $('#dlg-photo').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') stepPhoto(-1); else if (e.key === 'ArrowRight') stepPhoto(1); });
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  document.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) { const d = c.closest('dialog'); if (d) d.close(); } });
  $('#k-open').addEventListener('click', openKeeper);
  $('#dk-form').addEventListener('submit', saveKeeper);
  $('#dk-ex-rm').addEventListener('click', removeExamples);
  $('#mform').addEventListener('submit', saveForm);
  $('#mform').addEventListener('input', e => { if (e.target.hasAttribute && e.target.hasAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); setText('#f-err', ''); } });
  ['born', 'died'].forEach(w => $(`#f-${w}-yo`).addEventListener('change', () => toggleYear(w)));
  $('#f-photo').addEventListener('change', onFormPhoto);
  $('#f-photo-rm').addEventListener('click', () => { S.form.photo = ''; renderPreview(); });
  $('#f-flowers').addEventListener('change', e => { if (e.target.name === 'f-flower' && FL[e.target.value]) { S.form.flower = e.target.value; renderPreview(); } });
  $('#f-chap-add').addEventListener('click', () => { $('#f-chapters').insertAdjacentHTML('beforeend', chapterRow({y: '', t: ''})); $('#f-chapters li:last-child .ch-y').focus(); });
  $('#f-chapters').addEventListener('click', e => {
    const b = e.target.closest('.ch-rm');
    if (!b) return;
    const li = b.closest('li'), next = li.nextElementSibling || li.previousElementSibling;
    li.remove();
    if (next) $('.ch-y', next).focus(); else $('#f-chap-add').focus();
  });
  $('#f-gal-add').addEventListener('change', onGalleryAdd);
  $('#f-gallery').addEventListener('click', e => { const b = e.target.closest('.g-rm'); if (!b) return; syncCaps(); S.form.gallery.splice(+b.closest('.g-item').dataset.i, 1); renderGalleryEdit(); });
  $('#f-cancel').addEventListener('click', cancelForm);
  // signing in
  $('#nav-signin').addEventListener('click', () => gate('join', null));
  $('#ds-go').addEventListener('click', doSignIn);
  $('#dlg-signin').addEventListener('close', () => { if (!S.uid) S.pend = null; });
  $('#nav-acct').addEventListener('click', openAcct);
  $('#da-out').addEventListener('click', signOutNow);
  $('#da-mail').addEventListener('change', e => setMail(e.target.checked));
  $('#da-copy').addEventListener('click', () => copyText($('#da-id').value, 'Your account id is copied.'));
  $('#f-signin').addEventListener('click', () => gate('create', formSync));
  // the resting place
  $('#mem-rest-line').addEventListener('click', () => $('#rest-sec').scrollIntoView({behavior: smooth(), block: 'start'}));
  $('#rest-near').addEventListener('click', howFar);
  $('#rest-copy').addEventListener('click', () => { const r = curRest(); if (r) copyText([r.name, r.plot, r.addr].filter(Boolean).join(', '), 'The address is copied.'); });
  $('#ask-form').addEventListener('submit', askAccess);
  $('#ask-cancel').addEventListener('click', withdrawAsk);
  $('#ask-signin').addEventListener('click', () => gate('ask', null));
  $('#rest-share').addEventListener('click', e => {
    const a = e.target.closest('[data-allow]'), d = e.target.closest('[data-decline]'), r = e.target.closest('[data-revoke]');
    if (a) setAccess(a.dataset.allow, true); else if (d) declineAsk(d.dataset.decline); else if (r) revokeAccess(r.dataset.revoke);
  });
  $('#f-rll').addEventListener('change', onRll);
  $('#f-rq').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); searchPlace(); } });
  $('#f-rq-go').addEventListener('click', searchPlace);
  $('#f-rq-res').addEventListener('click', e => { const b = e.target.closest('[data-ri]'); if (b) pickPlace(+b.dataset.ri); });
  $('#f-rhere').addEventListener('click', pinHere);
  $('#f-rpin-rm').addEventListener('click', () => setPin(null, null, 'text'));
  // links
  $('#f-link-add').addEventListener('click', () => {
    if ($$('#f-links li').length >= 8) return;
    $('#f-links').insertAdjacentHTML('beforeend', linkRow({u: '', l: ''}));
    syncLinkAdd();
    $('#f-links li:last-child .lk-u').focus();
  });
  $('#f-links').addEventListener('click', e => {
    const b = e.target.closest('.lk-rm');
    if (!b) return;
    b.closest('li').remove();
    if (!$$('#f-links li').length) $('#f-links').insertAdjacentHTML('beforeend', linkRow({u: '', l: ''}));
    syncLinkAdd();
  });
  $('#f-delete').addEventListener('click', deleteMem);
  document.addEventListener('error', onImgError, true);
  document.addEventListener('focusin', e => { if (e.target.matches && e.target.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=file])')) document.body.classList.add('typing'); });
  document.addEventListener('focusout', () => document.body.classList.remove('typing'));
  const ledgeRO = new ResizeObserver(() => drawLedge());
  ledgeRO.observe($('#ledge'));
}

if (mapsOn() && 'geolocation' in navigator) $('#sort').insertAdjacentHTML('beforeend', '<option value="near">Nearest to me</option>');
try { const s = localStorage.getItem('eg-sort'); if (s && s !== 'near' && $(`#sort option[value="${s}"]`)) $('#sort').value = s; } catch (e) {}
S.prevSort = $('#sort').value;
loadPrivLocal();
$('.empty-art').innerHTML = candleArt(false);
drawHills(0);
bind();
route();
connect();
}
