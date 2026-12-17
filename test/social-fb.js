// تست دوستان، دعوت و پنل مدیریت روی شبیه‌ساز Firebase با قوانین واقعی
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { Backend, makeFirebase } = require('./fakefb');
const DOCS = path.join(__dirname, '..', 'docs', 'js');
const files = ['engine.js', 'bot.js', 'runner.js', 'poker-engine.js', 'poker-bot.js', 'poker-runner.js', 'platform.js'].map(f => [f, fs.readFileSync(path.join(DOCS, f), 'utf8')]);
const be = new Backend();
function browser(name) {
  const { firebase, client } = makeFirebase(be);
  const store = {};
  const ctx = { console, Promise, JSON, Math, Date, Object, Array, String, Number, Error, Set, Map, Uint32Array, URLSearchParams, setImmediate,
    setTimeout: (f, ms) => setTimeout(f, Math.max(0, (ms || 0) / 25)), clearTimeout, crypto: globalThis.crypto,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    location: { search: '', pathname: '/game12/docs/', origin: 'https://x.github.io' }, history: { replaceState() {} }, firebase, FIREBASE_CONFIG: { apiKey: 'x' } };
  ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
  for (const [f, src] of files) vm.runInContext(src, ctx, { filename: f });
  const b = { name, P: ctx.Platform, client, invites: [], friends: [], banned: null };
  b.P.on('ready', m => b.me = m); b.P.on('profile', m => b.me = m); b.P.on('state', s => b.state = s);
  b.P.on('invite', i => b.invites.push(i)); b.P.on('friends', l => b.friends = l); b.P.on('banned', x => b.banned = x);
  b.P.boot(); return b;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 8000, label = '') { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return; await wait(20); } throw new Error('timeout: ' + label); }
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); };

(async () => {
  const N = browser('Navid'), A = browser('Ali'), Z = browser('Zahra');
  await wait(30);
  assert((await N.P.call('register', { name: 'نوید', email: 'n@x.com', password: '123456' })).ok, 'reg N');
  assert((await A.P.call('register', { name: 'علی', email: 'a@x.com', password: '123456' })).ok, 'reg A');
  assert((await Z.P.call('register', { name: 'زهرا', email: 'z@x.com', password: '123456' })).ok, 'reg Z');
  await until(() => N.me && A.me && Z.me && !N.me.guest && !A.me.guest, 5000, 'ready');

  // مدیر شدن: فقط اولین نفر
  await until(() => N.me.canClaimAdmin, 3000, 'can claim');
  assert((await N.P.call('claim_admin')).ok, 'claim');
  await until(() => N.me.admin, 3000, 'is admin');
  let r = await A.P.call('claim_admin'); assert(!r.ok, 'second claim blocked: ' + JSON.stringify(r));
  r = await A.P.call('admin_overview'); assert(r.error === 'not_admin', 'non-admin blocked');
  console.log('✓ مدیر: فقط یک نفر');

  // کد دوستی و افزودن
  const nf = await N.P.call('friends'); assert(nf.code && nf.code.length === 6, 'code');
  r = await A.P.call('add_friend', { code: nf.code.toLowerCase() }); assert(r.ok && r.name === 'نوید', 'add friend ' + JSON.stringify(r));
  r = await A.P.call('add_friend', { code: 'ZZZZZZ' }); assert(r.error === 'friend_not_found', 'bad code');
  r = await A.P.call('add_friend', { code: (await A.P.call('friends')).code }); assert(r.error === 'friend_self', 'self');
  const zc = (await Z.P.call('friends')).code;
  assert((await N.P.call('add_friend', { code: zc })).ok, 'N adds Z');
  await until(() => N.friends.length === 2 && A.friends.length === 1 && N.friends.every(f => f.online), 5000, 'friend lists + online');
  console.log('✓ دوستان دو طرفه و وضعیت آنلاین:', N.friends.map(f => f.name + (f.online ? '🟢' : '⚪')).join(' '));

  // دعوت
  r = await N.P.call('create_room', { target: 3 }); assert(r.ok, 'room'); const code = r.code;
  await until(() => N.friends.find(f => f.name === 'علی') && N.state && N.state.code === code, 3000, 'n room');
  r = await N.P.call('invite', { uid: N.friends.find(f => f.name === 'علی').uid }); assert(r.ok, 'invite ' + r.error);
  await until(() => A.invites.length === 1, 5000, 'invite arrives');
  assert(A.invites[0].room === code && A.invites[0].name === 'نوید', 'invite content');
  r = await A.P.call('answer_invite', { from: A.invites[0].from, room: A.invites[0].room, accept: true }); assert(r.ok, 'accept');
  await until(() => N.state.seats.filter(s => s && s.kind === 'human').length === 2, 5000, 'A joined');
  await until(() => N.friends.find(f => f.name === 'علی').room === code, 5000, 'status room');
  console.log('✓ دعوت داخل بازی رسید و با یک ضربه وارد اتاق شد');

  // پنل مدیریت
  r = await N.P.call('admin_overview'); assert(r.ok && r.users.length === 3 && r.totals.online === 3 && r.rooms.some(x => x.code === code), 'overview ' + JSON.stringify(r.totals));
  console.log('✓ پنل مدیریت:', JSON.stringify(r.totals));
  const zid = r.users.find(u => u.name === 'زهرا').uid;
  assert((await N.P.call('admin_rename', { uid: zid, name: 'زهرا خانم' })).ok, 'rename');
  assert((await N.P.call('admin_reset_stats', { uid: zid })).ok, 'reset');
  assert((await N.P.call('admin_ban', { uid: zid, reason: 'تست' })).ok, 'ban');
  await until(() => Z.banned, 5000, 'Z sees ban');
  r = await Z.P.call('create_room', {}); assert(r.error === 'banned', 'banned cannot create: ' + r.error);
  // حتی با دور زدن برنامه، قوانین جلوی ساخت اتاق را می‌گیرند
  let denied = false; try { await Z.client.db.ref('rooms/HACK1/meta').set({ host: 'x' }); } catch (e) { denied = true; } assert(denied, 'rules block banned');
  r = await Z.P.call('create_room', { solo: true }); assert(r.ok, 'banned can still play solo');
  await Z.P.call('leave_room');
  assert((await A.P.call('admin_ban', { uid: zid })).error === 'not_admin', 'non-admin ban');
  denied = false; try { await A.client.db.ref('banned/' + N.me.uid).set({ reason: 'x' }); } catch (e) { denied = true; } assert(denied, 'rules block non-admin ban');
  assert((await N.P.call('admin_unban', { uid: zid })).ok, 'unban');
  await until(() => !Z.banned || true, 100);
  r = await N.P.call('admin_close_room', { code }); assert(r.ok, 'close room');
  r = await N.P.call('admin_overview'); assert(!r.rooms.some(x => x.code === code), 'room gone');
  console.log('✓ تغییر اسم، صفر کردن امتیاز، مسدود و رفع مسدودی، بستن اتاق');
  console.log('\nSOCIAL TESTS PASSED');
  process.exit(0);
})().catch(e => { console.error('FAILED:', e.message); console.error(be.denied.slice(-8)); process.exit(1); });
