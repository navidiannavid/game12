// شبیه‌ساز ساده‌ی Firebase (Auth + Realtime Database) برای تست، همراه با بررسی قوانین امنیتی
'use strict';
const fs = require('fs');
const path = require('path');

const RULES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'database.rules.json'), 'utf8')).rules;
const TS = { '.sv': 'timestamp' };

const split = p => String(p || '').split('/').filter(Boolean);
const clone = v => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
function getAt(tree, parts) { let n = tree; for (const k of parts) { if (n == null || typeof n !== 'object') return null; n = n[k]; } return n === undefined ? null : n; }
function prune(v) {
  if (v === null || v === undefined) return null;
  if (Array.isArray(v)) { const o = {}; v.forEach((x, i) => { const y = prune(x); if (y !== null) o[i] = y; }); return Object.keys(o).length ? o : null; }
  if (typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) { const y = prune(v[k]); if (y !== null) o[k] = y; } return Object.keys(o).length ? o : null; }
  return v;
}
// مثل Firebase: آبجکت‌هایی با کلیدهای عددی پشت‌سرهم به آرایه تبدیل می‌شوند
function toVal(v) {
  if (v === null || typeof v !== 'object') return v;
  const keys = Object.keys(v);
  const o = {}; for (const k of keys) o[k] = toVal(v[k]);
  if (keys.length && keys.every(k => /^\d+$/.test(k))) {
    const max = Math.max(...keys.map(Number));
    if (max < keys.length * 2) { const a = []; for (let i = 0; i <= max; i++) a.push(o[i] === undefined ? null : o[i]); return a; }
  }
  return o;
}
function setAt(tree, parts, value) {
  if (!parts.length) return prune(value) || {};
  const root = tree || {};
  let n = root;
  for (let i = 0; i < parts.length - 1; i++) { if (n[parts[i]] == null || typeof n[parts[i]] !== 'object') n[parts[i]] = {}; n = n[parts[i]]; }
  const v = prune(value);
  if (v === null) delete n[parts[parts.length - 1]]; else n[parts[parts.length - 1]] = v;
  return prune(root) || {};
}
function resolveTS(v, now) {
  if (v && typeof v === 'object') {
    if (v['.sv'] === 'timestamp') return now;
    const o = Array.isArray(v) ? [] : {};
    for (const k of Object.keys(v)) o[k] = resolveTS(v[k], now);
    return o;
  }
  return v;
}

// ---------- قوانین ----------
class RuleSnap {
  constructor(tree, parts) { this.tree = tree; this.parts = parts; }
  val() { const v = getAt(this.tree, this.parts); return v && typeof v === 'object' ? toVal(v) : v; }
  exists() { return getAt(this.tree, this.parts) !== null; }
  child(p) { return new RuleSnap(this.tree, this.parts.concat(split(p))); }
  parent() { return new RuleSnap(this.tree, this.parts.slice(0, -1)); }
  hasChild(p) { return this.child(p).exists(); }
  isString() { return typeof getAt(this.tree, this.parts) === 'string'; }
  isNumber() { return typeof getAt(this.tree, this.parts) === 'number'; }
}
const compiled = new Map();
function evalRule(expr, ctx) {
  if (typeof expr === 'boolean') return expr;
  let fn = compiled.get(expr);
  if (!fn) {
    const js = expr.replace(/\.beginsWith\(/g, '.startsWith(').replace(/\.endsWith\(/g, '.endsWith(').replace(/([^=!])==([^=])/g, '$1===$2').replace(/!=([^=])/g, '!==$1');
    fn = new Function('auth', 'data', 'newData', 'root', 'newRoot', 'vars', 'now', 'with (vars) { return (' + js + '); }');
    compiled.set(expr, fn);
  }
  try { return !!fn(ctx.auth, ctx.data, ctx.newData, ctx.root, ctx.newRoot, ctx.vars, ctx.now); } catch (e) { return false; }
}
// پیمودن مسیر قوانین؛ برای هر گره، کلید ثابت یا متغیر $
function ruleWalk(parts, cb) {
  let node = RULES; const vars = {};
  if (cb(node, 0, vars)) return true;
  for (let i = 0; i < parts.length; i++) {
    if (!node) return false;
    const k = parts[i];
    if (node[k] !== undefined) node = node[k];
    else { const v = Object.keys(node).find(x => x[0] === '$'); if (!v) return false; vars[v] = k; node = node[v]; }
    if (cb(node, i + 1, Object.assign({}, vars))) return true;
  }
  return false;
}
function canRead(tree, uid, parts) {
  const auth = uid ? { uid } : null;
  return ruleWalk(parts, (node, depth, vars) => node && node['.read'] !== undefined &&
    evalRule(node['.read'], { auth, data: new RuleSnap(tree, parts.slice(0, depth)), root: new RuleSnap(tree, []), vars, now: Date.now() }));
}
function canWrite(oldTree, newTree, uid, parts) {
  const auth = uid ? { uid } : null;
  return ruleWalk(parts, (node, depth, vars) => node && node['.write'] !== undefined &&
    evalRule(node['.write'], { auth, data: new RuleSnap(oldTree, parts.slice(0, depth)), newData: new RuleSnap(newTree, parts.slice(0, depth)),
      root: new RuleSnap(oldTree, []), newRoot: new RuleSnap(newTree, []), vars, now: Date.now() }));
}
// قانون‌های .validate روی داده‌ی جدید زیر مسیر نوشته‌شده
function validate(oldTree, newTree, uid, parts) {
  const auth = uid ? { uid } : null;
  let ok = true;
  function walk(node, p, vars) {
    if (!ok || !node) return;
    const nd = getAt(newTree, p);
    if (nd === null) return;
    if (node['.validate'] !== undefined && !evalRule(node['.validate'], { auth, data: new RuleSnap(oldTree, p), newData: new RuleSnap(newTree, p), root: new RuleSnap(oldTree, []), newRoot: new RuleSnap(newTree, []), vars, now: Date.now() })) { ok = false; return; }
    if (typeof nd !== 'object') return;
    for (const k of Object.keys(nd)) {
      if (node[k] !== undefined) walk(node[k], p.concat(k), vars);
      else { const v = Object.keys(node).find(x => x[0] === '$'); if (v) walk(node[v], p.concat(k), Object.assign({}, vars, { [v]: k })); }
    }
  }
  // پیدا کردن گره قانون برای مسیر و اجرا از آنجا
  let node = RULES; const vars = {}; const p = [];
  for (const k of parts) {
    if (!node) break;
    if (node[k] !== undefined) node = node[k]; else { const v = Object.keys(node).find(x => x[0] === '$'); if (!v) { node = null; break; } vars[v] = k; node = node[v]; }
    p.push(k);
  }
  if (node) walk(node, p, vars);
  return ok;
}

// ---------- پایگاه داده مشترک ----------
class Backend {
  constructor() { this.tree = {}; this.listeners = new Set(); this.users = {}; this.nextUid = 1; this.log = []; this.denied = []; }
  now() { return Date.now(); }
  // writes: [{parts, value}] — یک‌جا و اتمی
  apply(uid, writes, label) {
    const old = this.tree;
    let next = clone(old) || {};
    const now = this.now();
    for (const w of writes) next = setAt(next, w.parts, resolveTS(clone(w.value), now));
    for (const w of writes) {
      if (!canWrite(old, next, uid, w.parts) || !validate(old, next, uid, w.parts)) {
        const e = new Error('PERMISSION_DENIED: ' + label + ' /' + w.parts.join('/')); e.code = 'PERMISSION_DENIED';
        this.denied.push(e.message);
        return Promise.reject(e);
      }
    }
    this.tree = next;
    this.notify();
    return Promise.resolve();
  }
  notify() {
    for (const l of Array.from(this.listeners)) setImmediate(() => { if (this.listeners.has(l)) l.check(); });
  }
}

class Snapshot {
  constructor(ref, v) { this.ref = ref; this._v = v; this.key = ref.key; }
  val() { return this._v && typeof this._v === 'object' ? toVal(clone(this._v)) : (this._v === undefined ? null : this._v); }
  exists() { return this._v !== null && this._v !== undefined; }
  child(p) { return new Snapshot(this.ref.child(p), getAt(this._v, split(p))); }
  forEach(f) { if (this._v && typeof this._v === 'object') for (const k of Object.keys(this._v)) if (f(this.child(k)) === true) return true; return false; }
}

class Ref {
  constructor(client, parts, query) { this.client = client; this.parts = parts; this.query = query || null; }
  get key() { return this.parts.length ? this.parts[this.parts.length - 1] : null; }
  get be() { return this.client.be; }
  child(p) { return new Ref(this.client, this.parts.concat(split(p))); }
  parent() { return new Ref(this.client, this.parts.slice(0, -1)); }
  get ref() { return this; }
  orderByChild(c) { return new Ref(this.client, this.parts, Object.assign({}, this.query, { orderBy: c })); }
  limitToLast(n) { return new Ref(this.client, this.parts, Object.assign({}, this.query, { last: n })); }
  _special() {
    const p = this.parts.join('/');
    if (p === '.info/serverTimeOffset') return 0;
    if (p === '.info/connected') return this.client.connected;
    return undefined;
  }
  _raw() {
    const sp = this._special(); if (sp !== undefined) return sp;
    let v = getAt(this.be.tree, this.parts);
    if (v && this.query && typeof v === 'object') {
      let keys = Object.keys(v);
      if (this.query.orderBy) { const ob = split(this.query.orderBy); keys.sort((a, b) => { const x = getAt(v[a], ob), y = getAt(v[b], ob); return (x == null ? -Infinity : x) - (y == null ? -Infinity : y) || (a < b ? -1 : 1); }); }
      if (this.query.last) keys = keys.slice(-this.query.last);
      const o = {}; for (const k of keys) o[k] = v[k]; v = o;
    }
    return clone(v);
  }
  _checkRead() {
    if (this._special() !== undefined) return;
    if (!canRead(this.be.tree, this.client.uid, this.parts)) { const e = new Error('PERMISSION_DENIED read /' + this.parts.join('/')); e.code = 'PERMISSION_DENIED'; this.be.denied.push(e.message); throw e; }
  }
  once() {
    return new Promise((res, rej) => setImmediate(() => { try { this._checkRead(); res(new Snapshot(this, this._raw())); } catch (e) { rej(e); } }));
  }
  on(ev, fn, onErr) {
    const self = this;
    const l = {
      ref: self, ev, fn, last: undefined, keys: new Set(), dead: false,
      check() {
        if (this.dead) return;
        try { self._checkRead(); } catch (e) { this.dead = true; self.be.listeners.delete(this); if (onErr) onErr(e); else console.warn(e.message); return; }
        const v = self._raw();
        if (ev === 'value') { const j = JSON.stringify(v); if (j !== this.last) { this.last = j; fn(new Snapshot(self, v)); } }
        else if (ev === 'child_added') {
          const obj = v && typeof v === 'object' ? v : {};
          for (const k of Object.keys(obj)) if (!this.keys.has(k)) { this.keys.add(k); fn(new Snapshot(self.child(k), obj[k])); }
          for (const k of Array.from(this.keys)) if (!(k in obj)) this.keys.delete(k);
        }
      },
    };
    this.client.listeners.push(l);
    this.be.listeners.add(l);
    setImmediate(() => l.check());
    return fn;
  }
  off(ev, fn) {
    for (const l of this.client.listeners) if (l.ref.parts.join('/') === this.parts.join('/') && (!ev || l.ev === ev) && (!fn || l.fn === fn)) { l.dead = true; this.be.listeners.delete(l); }
  }
  _w(writes, label) { if (!this.client.connected) return new Promise(() => {}); return this.be.apply(this.client.uid, writes, label); }
  set(v) { return this._w([{ parts: this.parts, value: v }], 'set'); }
  remove() { return this.set(null); }
  update(obj) { return this._w(Object.keys(obj).map(k => ({ parts: this.parts.concat(split(k)), value: obj[k] })), 'update'); }
  push(v) {
    const key = '-' + Date.now().toString(36) + (++this.client.pushN).toString(36).padStart(4, '0') + this.client.uid;
    const r = this.child(key);
    if (v === undefined) return r;
    const p = r.set(v); p.key = key; p.ref = r; return p;
  }
  async transaction(fn) {
    await new Promise(r => setImmediate(r));
    const cur = clone(getAt(this.be.tree, this.parts));
    const nv = fn(cur && typeof cur === 'object' ? toVal(cur) : cur);
    if (nv === undefined) return { committed: false, snapshot: new Snapshot(this, cur) };
    await this.set(nv);
    return { committed: true, snapshot: new Snapshot(this, getAt(this.be.tree, this.parts)) };
  }
  onDisconnect() {
    const self = this, c = this.client;
    const key = this.parts.join('/');
    return {
      set(v) { c.onDisc[key] = { parts: self.parts, value: v }; return Promise.resolve(); },
      remove() { c.onDisc[key] = { parts: self.parts, value: null }; return Promise.resolve(); },
      cancel() { delete c.onDisc[key]; return Promise.resolve(); },
    };
  }
}

// ---------- کلاینت (یک مرورگر) ----------
function makeFirebase(be) {
  const client = { be, uid: null, connected: true, listeners: [], onDisc: {}, pushN: 0, authCbs: [], user: null };
  const db = { ref: p => new Ref(client, split(p)) };
  client.db = db;
  function setUser(u) { client.user = u; client.uid = u ? u.uid : null; setImmediate(() => client.authCbs.forEach(f => f(u))); }
  const authObj = {
    onAuthStateChanged(f) { client.authCbs.push(f); setImmediate(() => f(client.user)); },
    async createUserWithEmailAndPassword(email, pw) {
      if (!/^\S+@\S+\.\S+$/.test(email)) throw Object.assign(new Error('bad'), { code: 'auth/invalid-email' });
      if (pw.length < 6) throw Object.assign(new Error('weak'), { code: 'auth/weak-password' });
      if (be.users[email]) throw Object.assign(new Error('exists'), { code: 'auth/email-already-in-use' });
      const u = { uid: 'u' + (be.nextUid++), email, displayName: null, pw, updateProfile: async p => { u.displayName = p.displayName; } };
      be.users[email] = u; setUser(u); return { user: u };
    },
    async signInWithEmailAndPassword(email, pw) {
      const u = be.users[email];
      if (!u || u.pw !== pw) throw Object.assign(new Error('bad'), { code: 'auth/invalid-credential' });
      setUser(u); return { user: u };
    },
    async signOut() { setUser(null); },
    async sendPasswordResetEmail() {},
  };
  const firebase = {
    initializeApp: () => ({}),
    auth: Object.assign(() => authObj, { GoogleAuthProvider: function () {} }),
    database: Object.assign(() => db, { ServerValue: { TIMESTAMP: TS } }),
  };
  // قطع اتصال: اجرای onDisconnect ها
  client.disconnect = async () => {
    client.connected = false;
    const writes = Object.values(client.onDisc); client.onDisc = {};
    for (const w of writes) await be.apply(client.uid, [w], 'onDisconnect').catch(e => console.warn(e.message));
    client.listeners.forEach(l => { l.dead = true; be.listeners.delete(l); });
  };
  return { firebase, client };
}

module.exports = { Backend, makeFirebase, canRead, canWrite, RuleSnap };
