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
  site: {}, priv: {kept: [], sign: ''}, names: {}, urls: {},
  route: {v: '', mid: null}, cur: {}, form: null, wPhoto: '', lb: null,
};
const admin = () => S.isOwner || S.canEdit;
const mayWrite = () => !!S.db && S.canWrite !== false;
const mayEditMem = m => !!m && (admin() || (!!S.uid && m.by === S.uid));
const curMem = () => S.route.v === 'mem' ? S.mems.get(S.route.mid) : null;
const mayRemove = vk => vk === S.vkey || admin() || (!!S.uid && !!curMem() && curMem().by === S.uid);
const short = m => m.known || m.name;
const poss = n => n + '’s';
const blobUrl = id => S.urls[id] || '/_blob/' + id;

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
  if (p && p.av && /^(data:image\/|https:\/\/|\/)/.test(p.av)) return `<img class="av" src="${esc(p.av)}" alt="">`;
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
  try { const d = JSON.parse(localStorage.getItem('eg-priv') || '{}'); S.priv = {kept: Array.isArray(d.kept) ? d.kept.filter(okMid).slice(0, 500) : [], sign: str(d.sign, 80)}; } catch (e) {}
}
const privPath = () => 'data/users/' + S.uid + '/me';
async function savePriv(){
  try { localStorage.setItem('eg-priv', JSON.stringify(S.priv)); } catch (e) {}
  if (S.db && S.uid) { const p = privPath(); try { await wq(p, () => S.db.doc(p).set({kept: S.priv.kept.slice(0, 500), sign: S.priv.sign})); } catch (e) {} }
}
function rememberSign(sign){ if (sign !== S.priv.sign) { S.priv.sign = sign; savePriv(); } }

async function connect(){
  const c = window.claude;
  if (!c || typeof c.use !== 'function') { S.ready = true; S.assetsKnown = true; refresh(); return; }
  const use = n => Promise.resolve().then(() => c.use(n)).catch(() => null);
  const [db, user] = await Promise.all([use('db'), use('user')]);
  S.db = db; S.user = user;
  if (user) {
    try { const me = await user.me(); S.uid = okKey(me.id) ? me.id : null; S.isOwner = !!me.isOwner; S.canEdit = !!me.canEdit; S.meName = str(me.name, 80); if (S.uid) S.names[S.uid] = {name: S.meName, av: str(me.avatarUrl, 100000)}; } catch (e) {}
    try { const w = await user.can('data.write'); S.canWrite = w === true ? true : w === false ? false : null; } catch (e) {}
  }
  S.vkey = S.uid || guestKey();
  S.ready = true;
  if (db) subscribeAll();
  if (db && S.route.v === 'mem' && S.cur.mid && !S.cur.unV) subMem(S.cur);
  refresh();
  use('assets').then(a => { S.assets = a; S.assetsKnown = true; applyAccess(); });
  use('room').then(r => { S.room = r; if (r && S.route.v === 'mem' && S.cur.mid) joinRoom(S.cur); });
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
    }, err => { clearTimeout(timer); S.memsLoaded = true; S.memsErr = (err && err.code) || 'unavailable'; refresh(); });
  } catch (e) { S.memsLoaded = true; S.memsErr = 'unavailable'; }
  try {
    db.doc('site/config').onSnapshot(s => { const d = (s.exists && s.data()) || {}; S.site = {title: str(d.title, 60), intro: str(d.intro, 300)}; applySite(); }, () => {});
  } catch (e) {}
  if (S.uid) {
    try {
      db.doc(privPath()).onSnapshot(s => {
        if (!s.exists) return;
        const d = s.data() || {};
        S.priv = {kept: Array.isArray(d.kept) ? d.kept.filter(okMid).slice(0, 500) : [], sign: str(d.sign, 80)};
        if (S.route.v === 'home') renderHome(); else if (S.route.v === 'mem') renderActions();
      }, () => {});
    } catch (e) {}
  }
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
  const can = mayWrite();
  $('#nav-new').hidden = S.ready && !can;
  $('#empty-new').hidden = !can;
  $('#keeper').hidden = !admin() || !S.db;
  $('#foot-ex').hidden = ![...S.mems.values()].some(m => m.example);
  for (const id of ['act-candle', 'act-flower', 'act-words']) $('#' + id).disabled = S.ready && !can;
  $('#ro-note').hidden = !(S.db && S.canWrite === false);
  $('#w-form').hidden = !can;
  $('#w-ro').hidden = can || !S.db;
  $('#w-photo-l').hidden = !S.assets;
  if (S.form) {
    $('#f-photo-box').hidden = !S.assets;
    $('#f-photo-off').hidden = !!S.assets || !S.assetsKnown;
    $('#f-gal-set').hidden = !S.assets && !S.form.gallery.length;
  }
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
  const yl = yearsLine(m);
  return `<li class="stone"><a class="stone-a" href="#m-${esc(m.id)}"><div class="arch">${portrait(m)}${tags ? `<div class="tags">${tags}</div>` : ''}</div><div class="stone-b"><h3>${esc(m.name)}</h3>${yl ? `<p class="yrs">${esc(yl)}</p>` : ''}${m.headline ? `<p class="hl">${esc(m.headline)}</p>` : ''}<p class="tally">${tallyHTML(m.c, m.f, m.w)}</p></div></a></li>`;
}
function sorter(k){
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
  const items = vis.filter(m => (!keptOnly || kept.has(m.id)) && (!q || norm([m.name, m.known, m.headline, m.bornPlace, m.diedPlace].join(' ')).includes(q)));
  items.sort(sorter($('#sort').value));

  const loading = !S.memsLoaded && (!S.ready || !!S.db) && !S.memsStale;
  const grid = $('#grid');
  grid.setAttribute('aria-busy', loading ? 'true' : 'false');
  grid.innerHTML = loading ? '<li class="ghost-card"><div class="arch"></div><div class="bar"></div><div class="bar"></div></li>'.repeat(4) : items.map(card).join('');

  let note = '';
  if (S.ready && !S.db) note = 'Memorials can’t be shown here. Open this garden on claude.ai, signed in, to visit.';
  else if (S.memsErr) note = 'The garden can’t be reached right now. Please try again later.';
  else if (S.memsStale) note = S.memsLoaded ? 'The garden may be out of date. It will update by itself once the connection is back.' : 'The garden is taking a while to load. It will appear here by itself.';
  const nt = $('#home-note');
  nt.textContent = note;
  nt.hidden = !note;

  const empty = $('#empty');
  if (S.memsLoaded && !S.memsErr && !vis.length) {
    empty.hidden = false;
    $('#empty-h').textContent = 'The garden is waiting';
    $('#empty-p').textContent = mayWrite() ? 'No one has been remembered here yet. Create a memorial page for someone you love, then share its link with family and friends.' : 'No one has been remembered here yet.';
  } else if (S.memsLoaded && vis.length && !items.length) {
    empty.hidden = false;
    $('#empty-h').textContent = keptOnly && !q ? 'No one kept close yet' : 'No one by that name';
    $('#empty-p').textContent = keptOnly && !q ? 'Use Keep close on a memorial to find it here quickly.' : 'Try another spelling, or clear the search.';
  } else empty.hidden = true;
}

/* ---------- one memorial ---------- */
function enterMem(mid){
  const c = {mid, offs: [], words: [], showAll: false, recentAll: false, others: 0, vLoaded: false, wLoaded: false, justLit: 0};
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
    $('#miss-p').textContent = noDb ? 'Open this garden on claude.ai, signed in, to visit.' : loading ? 'One moment.' : S.memsLoaded ? 'It may have been removed, or the link may be incomplete.' : 'Please try again a little later.';
    return;
  }
  main.hidden = false;
  miss.hidden = true;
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
  renderMemDynamic();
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
    if (ch && curMem()) { renderRecent(); renderWords(); renderFacts(); renderGallery(); }
  });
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
    : mayWrite() ? `No candles yet. Light the first one for ${short(m)}.` : 'No candles yet.';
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
  const sig = `${W}x${H}|${S.cur.justLit}|${mayWrite()}|` + offs.map(o => o.vk + o.at + o.k + o.f).join(',');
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
    body += `<g class="unlit"><title>${mayWrite() ? 'Light this candle' : 'An unlit candle'}</title><ellipse cx="${fx(x + 3 * k)}" cy="${fx(y)}" rx="${fx(w * .75)}" ry="${fx(2.4 * k)}" class="sh"/><rect x="${fx(x - w / 2)}" y="${fx(top)}" width="${fx(w)}" height="${fx(h)}" rx="${fx(1.6 * k)}" fill="url(#g-wax)"/><ellipse cx="${fx(x)}" cy="${fx(top)}" rx="${fx(w / 2)}" ry="${fx(2 * k)}" class="cd-top"/><path d="M${fx(x)} ${fx(top)}v${fx(-4 * k)}" class="wick" stroke-width="${fx(1.2 * k)}"/></g>`;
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
  if (e.target.closest('.unlit') && mayWrite()) openCandle();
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
  if (!m || !mayWrite()) return;
  const text = ta.value.trim().slice(0, 4000);
  if (!text) { err.textContent = 'Write a few words first.'; ta.setAttribute('aria-invalid', 'true'); ta.focus(); return; }
  err.textContent = '';
  ta.removeAttribute('aria-invalid');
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
  const url = BASE_URL ? BASE_URL + '#m-' + m.id : '';
  $('#dl-url').value = url || '#m-' + m.id;
  setText('#dl-p', url ? `This link opens straight to ${poss(short(m))} page.` : `Open Share at the top of this page to copy its link. It opens straight to ${poss(short(m))} page.`);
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
    say(c === 'too_large' ? 'That photo is too large. Choose one under 20 MB.' : c === 'unsupported_type' ? 'That file type can’t be used. Try a JPEG or PNG.' : c === 'quota_or_state' ? 'The garden’s photo storage is full.' : c === 'rate_limited' ? 'Too many uploads at once. Try again in a moment.' : 'The photo couldn’t be uploaded. Please try again.');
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
  S.form = {mid: mid || null, photo: '', flower: 'lily', gallery: [], newAssets: [], filled: false, saved: false, busy: false, orig: null};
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
  let msg = '';
  if (S.ready && !S.db) msg = 'Memorials can’t be created here. Open this garden on claude.ai, signed in.';
  else if (S.ready && S.canWrite === false) msg = 'Creating and changing memorials needs contributor access to this garden. Ask whoever shared it with you.';
  else if (F.mid) {
    const m = S.mems.get(F.mid);
    if (m && !mayEditMem(m)) msg = 'Only the person who created this memorial, or the garden’s keeper, can change it.';
    else if (!m) msg = S.memsLoaded ? 'This memorial isn’t here. It may have been removed.' : 'Loading the memorial…';
  }
  const blk = $('#f-block');
  blk.textContent = msg;
  blk.hidden = !msg;
  $('#mform').hidden = !!msg;
  applyAccess();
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
  renderPreview();
  renderGalleryEdit();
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
  };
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
  return null;
}
async function saveForm(e){
  e.preventDefault();
  const F = S.form;
  if (!F || F.busy) return;
  const d = collect(), bad = validate(d), err = $('#f-err');
  $$('#mform [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  if (bad) { const el = $('#' + bad[0]); err.textContent = bad[1]; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } return; }
  if (!mayWrite()) { err.textContent = 'This garden can’t be changed from here.'; return; }
  err.textContent = '';
  F.busy = true;
  const btn = $('#f-save'), label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Saving…';
  try {
    let mid = F.mid;
    if (mid) {
      const p = 'memorials/' + mid;
      await wq(p, () => S.db.doc(p).update(Object.assign({}, d, {upd: Date.now()})));
      const o = F.orig, keep = new Set([d.photo, ...d.gallery.map(g => g.id)].filter(Boolean));
      if (o && S.assets) for (const id of [o.photo, ...o.gallery.map(g => g.id)]) if (id && !keep.has(id)) S.assets.delete(id).catch(() => {});
    } else {
      mid = newMid(d.name);
      const now = Date.now(), p = 'memorials/' + mid;
      await wq(p, () => S.db.doc(p).set(Object.assign({}, d, {by: S.uid, at: now, upd: now, example: false, tally: {}})));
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
  const [v, w] = await Promise.all([S.db.collection(base + '/visits').limit(1000).get(), S.db.collection(base + '/words').limit(1000).get()]);
  const photos = [];
  for (const d of w.docs) { const x = d.data(); if (x && okAsset(x.photo)) photos.push(x.photo); }
  for (const d of v.docs) await retry1(() => S.db.doc(base + '/visits/' + d.id).delete());
  for (const d of w.docs) await retry1(() => S.db.doc(base + '/words/' + d.id).delete());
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
  $('#sort').addEventListener('change', () => { try { localStorage.setItem('eg-sort', $('#sort').value); } catch (e) {} renderHome(); });
  $('#kept-only').addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); renderHome(); });
  $('#act-candle').addEventListener('click', openCandle);
  $('#act-flower').addEventListener('click', openFlower);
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
  $('#w-prev').addEventListener('click', e => { if (e.target.closest('button')) resetWordPhoto(true); });
  $('#dc-form').addEventListener('submit', submitCandle);
  $('#df-form').addEventListener('submit', submitFlower);
  $('#do-rm').addEventListener('click', () => { const o = S.cur.offSel; $('#dlg-off').close(); removeOfferingAsk(o); });
  $('#dl-copy').addEventListener('click', copyLink);
  $('#dlg-link').addEventListener('close', () => setText('#dl-hint', 'Only people who can open this garden can visit the page. Its keeper invites people from the Share menu at the top of the garden.'));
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
  $('#f-delete').addEventListener('click', deleteMem);
  document.addEventListener('error', onImgError, true);
  document.addEventListener('focusin', e => { if (e.target.matches && e.target.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=file])')) document.body.classList.add('typing'); });
  document.addEventListener('focusout', () => document.body.classList.remove('typing'));
  const ledgeRO = new ResizeObserver(() => drawLedge());
  ledgeRO.observe($('#ledge'));
}

try { const s = localStorage.getItem('eg-sort'); if (s && $(`#sort option[value="${s}"]`)) $('#sort').value = s; } catch (e) {}
loadPrivLocal();
$('.empty-art').innerHTML = candleArt(false);
drawHills(0);
bind();
route();
connect();
}
