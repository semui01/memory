// Evergreen on Firebase: serves the same calls the app makes on Claude (db, user, assets)
// from Firestore, Firebase Authentication and, when photos are turned on, Cloud Storage.
// Loaded only when the page is not running on Claude and firebase-config.js is filled in.

const SDK = 'https://www.gstatic.com/firebasejs/13.4.0/';

const CODES = {
  'permission-denied': 'permission_denied', unauthenticated: 'unauthenticated',
  'not-found': 'invalid_argument', 'invalid-argument': 'invalid_argument', 'failed-precondition': 'invalid_argument',
  'out-of-range': 'invalid_argument', 'already-exists': 'invalid_argument', 'resource-exhausted': 'daily_limit',
};
const fail = e => ({code: CODES[e && e.code] || 'unavailable', message: (e && e.message) || String(e)});
const rand = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join(''); };
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

export async function connect(cfg){
  const [App, F, A] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js'), import(SDK + 'firebase-auth.js')]);
  const app = App.initializeApp({apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId, storageBucket: cfg.storageBucket, appId: cfg.appId});
  const fs = F.initializeFirestore(app, {ignoreUndefinedProperties: true});
  const auth = A.getAuth(app);
  const host = cfg.emulatorHost || '127.0.0.1';
  if (cfg.emulator) {
    F.connectFirestoreEmulator(fs, host, 8080);
    A.connectAuthEmulator(auth, `http://${host}:9099`, {disableWarnings: true});
  }
  await auth.authStateReady();
  const keepers = Array.isArray(cfg.keepers) ? cfg.keepers.filter(k => typeof k === 'string' && k) : [];

  /* ---- db: documents and collections ---- */
  const snap = s => {
    const ex = s.exists();
    return {id: s.id, exists: ex, data: () => ex ? s.data() : undefined, metadata: {fromCache: s.metadata.fromCache, hasPendingWrites: s.metadata.hasPendingWrites}};
  };
  const qsnap = q => {
    const docs = q.docs.map(snap);
    return {docs, size: q.size, empty: q.empty, metadata: {fromCache: q.metadata.fromCache, hasPendingWrites: q.metadata.hasPendingWrites},
      docChanges: () => q.docChanges().map(c => ({type: c.type, doc: snap(c.doc), oldIndex: c.oldIndex, newIndex: c.newIndex}))};
  };
  // Nested objects merge field by field, as update() does on Claude; arrays and values replace.
  const flat = (o, pre, out) => {
    for (const [k, v] of Object.entries(o)) {
      const p = pre.concat(k);
      if (plain(v) && Object.keys(v).length) flat(v, p, out); else out.push(new F.FieldPath(...p), v);
    }
    return out;
  };
  const docRef = path => {
    const r = F.doc(fs, path);
    return {
      id: r.id, path,
      get: () => F.getDoc(r).then(snap, e => { throw fail(e); }),
      set: data => F.setDoc(r, data).catch(e => { throw fail(e); }),
      update: data => { const pairs = flat(data, [], []); return (pairs.length ? F.updateDoc(r, ...pairs) : Promise.resolve()).catch(e => { throw fail(e); }); },
      delete: () => F.deleteDoc(r).catch(e => { throw fail(e); }),
      onSnapshot: (next, err) => F.onSnapshot(r, s => next(snap(s)), e => { if (err) err(fail(e)); }),
      collection: sub => colRef(path + '/' + sub),
    };
  };
  const colRef = path => {
    const c = F.collection(fs, path);
    const q = parts => ({
      path,
      where: (f, op, v) => q(parts.concat(F.where(f, op, v))),
      orderBy: (f, dir) => q(parts.concat(F.orderBy(f, dir || 'asc'))),
      limit: n => q(parts.concat(F.limit(n))),
      get: () => F.getDocs(F.query(c, ...parts)).then(qsnap, e => { throw fail(e); }),
      onSnapshot: (next, err) => F.onSnapshot(F.query(c, ...parts), s => next(qsnap(s)), e => { if (err) err(fail(e)); }),
    });
    return Object.assign(q([]), {
      doc: id => docRef(path + '/' + (id || F.doc(c).id)),
      add: async data => { const r = F.doc(c); await F.setDoc(r, data).catch(e => { throw fail(e); }); return docRef(path + '/' + r.id); },
    });
  };
  const db = Object.freeze({doc: docRef, collection: colRef});

  /* ---- user: who is here, and the names of people who left something ---- */
  // Each signed-in person keeps a public profiles/<id> document with the name and photo
  // shown beside what they leave; the sign-in dialog tells them so.
  const cache = new Map();
  const okId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{6,128}$/.test(id) && !/^(ex|g)-/.test(id);
  const readProfile = id => {
    let e = cache.get(id);
    if (!e || Date.now() - e.at > 300000) {
      e = {at: Date.now(), p: okId(id) ? F.getDoc(F.doc(fs, 'profiles', id)).then(s => s.exists() ? s.data() : null, () => null) : Promise.resolve(null)};
      cache.set(id, e);
    }
    return e.p;
  };
  async function saveProfile(u){
    const body = {name: (u.displayName || '').slice(0, 80), avatar: /^https:\/\//.test(u.photoURL || '') ? u.photoURL.slice(0, 1000) : ''};
    try {
      const s = await F.getDoc(F.doc(fs, 'profiles', u.uid));
      const d = s.exists() ? s.data() : null;
      if (!d || d.name !== body.name || d.avatar !== body.avatar) await F.setDoc(F.doc(fs, 'profiles', u.uid), Object.assign(body, {at: Date.now()}));
      cache.delete(u.uid);
    } catch (e) { /* the page still works without it */ }
  }
  const me = () => {
    const u = auth.currentUser, k = !!u && keepers.includes(u.uid);
    return {id: u ? u.uid : null, name: u ? (u.displayName || '') : '', avatarUrl: u && /^https:\/\//.test(u.photoURL || '') ? u.photoURL : '', color: '#2e5946', email: u && u.email ? u.email : null, isOwner: k, canEdit: k};
  };
  const user = Object.freeze({
    me: async () => me(),
    id: async () => me().id,
    isOwner: async () => me().isOwner,
    canEdit: async () => me().canEdit,
    can: async name => name === 'data.write' ? !!auth.currentUser : false,
    profiles: async ids => {
      const list = [...new Set([].concat(ids).filter(x => typeof x === 'string' && x))];
      const out = {}, uid = auth.currentUser ? auth.currentUser.uid : null;
      await Promise.all(list.map(async id => {
        const d = await readProfile(id);
        out[id] = {id, name: d && typeof d.name === 'string' ? d.name.slice(0, 80) : '', avatarUrl: d && typeof d.avatar === 'string' && /^https:\/\//.test(d.avatar) ? d.avatar : '',
          color: '#2e5946', email: null, isMe: id === uid, guest: false, roles: null};
      }));
      return out;
    },
  });

  /* ---- signing in ---- */
  let last = auth.currentUser ? auth.currentUser.uid : null;
  if (auth.currentUser) saveProfile(auth.currentUser);
  const signIn = async () => {
    try {
      if (cfg.emulator && cfg.testUser) {
        await A.signInWithCredential(auth, A.GoogleAuthProvider.credential(JSON.stringify(Object.assign({email_verified: true}, cfg.testUser))));
      } else {
        const p = new A.GoogleAuthProvider();
        p.setCustomParameters({prompt: 'select_account'});
        await A.signInWithPopup(auth, p);
      }
    } catch (e) {
      const c = e && e.code;
      throw {code: c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' ? 'cancelled' : c === 'auth/popup-blocked' ? 'popup_blocked'
        : c === 'auth/unauthorized-domain' ? 'unauthorized_domain' : c === 'auth/operation-not-allowed' ? 'not_enabled' : c === 'auth/network-request-failed' ? 'offline' : 'failed', message: e && e.message};
    }
    if (auth.currentUser) await saveProfile(auth.currentUser);
  };
  const authApi = Object.freeze({
    signIn,
    signOut: () => A.signOut(auth),
    onChange: fn => A.onAuthStateChanged(auth, u => { const id = u ? u.uid : null; if (id !== last) { last = id; fn(); } }),
    keepers: keepers.slice(),
  });

  /* ---- photos, in Cloud Storage, readable by anyone with the page ---- */
  let assets = null, assetUrl = null;
  if (cfg.photos && cfg.storageBucket) {
    const bucket = cfg.storageBucket;
    const base = cfg.emulator ? `http://${host}:9199` : 'https://firebasestorage.googleapis.com';
    assetUrl = id => `${base}/v0/b/${bucket}/o/${encodeURIComponent('photos/' + id)}?alt=media`;
    let st = null;
    const storage = async () => {
      if (!st) {
        const Sg = await import(SDK + 'firebase-storage.js');
        const s = Sg.getStorage(app);
        if (cfg.emulator) Sg.connectStorageEmulator(s, host, 9199);
        st = {Sg, s};
      }
      return st;
    };
    assets = Object.freeze({
      upload: async (blob, opt) => {
        const u = auth.currentUser;
        if (!u) throw {code: 'unauthenticated', message: 'Sign in first'};
        const {Sg, s} = await storage();
        const id = 'p' + rand(22);
        try {
          await Sg.uploadBytes(Sg.ref(s, 'photos/' + id), blob, {contentType: (opt && opt.type) || blob.type || 'image/jpeg', customMetadata: {by: u.uid}});
        } catch (e) {
          const c = e && e.code;
          throw {code: c === 'storage/quota-exceeded' ? 'quota_or_state' : c === 'storage/unauthorized' ? 'not_allowed' : 'upload_failed', message: e && e.message};
        }
        return {id, url: assetUrl(id)};
      },
      delete: async id => { const {Sg, s} = await storage(); await Sg.deleteObject(Sg.ref(s, 'photos/' + id)); },
    });
  }

  const caps = {db, user, assets, room: null};
  return Object.freeze({use: async name => caps[name] || null, auth: authApi, assetUrl});
}
