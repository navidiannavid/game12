// پوکر آنلاین: ۳ بازیکن + ۱ ربات، تا پایان مسابقه، با قوانین امنیتی
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { Backend, makeFirebase } = require('./fakefb');
const DOCS = path.join(__dirname, '..', 'docs', 'js');
const files = ['engine.js', 'bot.js', 'runner.js', 'poker-engine.js', 'poker-bot.js', 'poker-runner.js', 'platform.js'].map(f => [f, fs.readFileSync(path.join(DOCS, f), 'utf8')]);
const be = new Backend();
const SPEED = 30;
function browser(name) {
  const { firebase, client } = makeFirebase(be);
  const store = {};
  const ctx = { console, Promise, JSON, Math, Date, Object, Array, String, Number, Error, Set, Map, Uint32Array, URLSearchParams, setImmediate,
    setTimeout: (f, ms) => setTimeout(f, Math.max(0, (ms || 0) / SPEED)), clearTimeout, crypto: globalThis.crypto,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    location: { search: '', pathname: '/', origin: 'https://x' }, history: { replaceState() {} }, firebase, FIREBASE_CONFIG: { apiKey: 'x' } };
  ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
  for (const [f, src] of files) vm.runInContext(src, ctx, { filename: f });
  const b = { name, P: ctx.Platform, client };
  b.P.on('ready', m => b.me = m); b.P.on('profile', m => b.me = m); b.P.on('state', s => b.state = s);
  b.P.boot(); return b;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 8000, label = '') { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return; await wait(20); } throw new Error('timeout: ' + label); }
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); };
function autoplay(b) {
  let busy = false;
  b.timer = setInterval(async () => {
    const g = b.state && b.state.game_state; if (!g || busy || !g.legal) return;
    busy = true;
    const L = g.legal, x = Math.random();
    let r;
    if (x < 0.15 && !L.canCheck) r = await b.P.call('poker', { move: 'fold' });
    else if (x < 0.75 || !L.canRaise) r = await b.P.call('poker', { move: L.canCheck ? 'check' : 'call' });
    else if (x < 0.93) r = await b.P.call('poker', { move: 'raise', amount: L.minRaiseTo });
    else r = await b.P.call('poker', { move: 'allin' });
    b.moves = (b.moves || 0) + 1;
    await wait(40); busy = false;
  }, 10);
}
(async () => {
  const A = browser('A'), B = browser('B'), C = browser('C');
  await wait(30);
  for (const [b, n] of [[A, 'نوید'], [B, 'علی'], [C, 'سارا']]) assert((await b.P.call('register', { name: n, email: n + '@x.com', password: '123456' })).ok, 'reg');
  await until(() => A.me && B.me && C.me && !C.me.guest, 5000, 'ready');
  // عکس پروفایل
  const png = 'data:image/jpeg;base64,' + 'A'.repeat(3000);
  assert((await A.P.call('profile', { photo: png })).ok, 'photo');
  let r = await A.P.call('profile', { photo: 'javascript:alert(1)' }); assert(!r.ok, 'bad photo rejected');
  r = await A.P.call('create_room', { game: 'poker', isPublic: true }); assert(r.ok, 'create poker'); const code = r.code;
  await until(() => A.state && A.state.game === 'poker' && A.state.seats.length === 6, 5000, 'poker room 6 seats');
  assert(A.state.seats[0].photo === png, 'photo in seat');
  r = await A.P.call('start'); assert(r.error === 'need_players', 'need 2 players: ' + r.error);
  assert((await B.P.call('quick_match', { game: 'poker' })).code === code, 'quick match poker');
  assert((await C.P.call('join_room', { code })).ok, 'join C');
  assert((await A.P.call('add_bot', { seat: 4 })).ok, 'add bot');
  await until(() => A.state.seats.filter(Boolean).length === 4, 5000, '4 seats');
  r = await A.P.call('start'); assert(r.ok, 'start ' + r.error);
  await until(() => B.state.game_state && B.state.game_state.hole && B.state.game_state.hole.length === 2, 15000, 'hole cards');
  const tryRead = async (b, p) => { try { await b.client.db.ref(p).once('value'); return true; } catch (e) { return false; } };
  assert(!(await tryRead(B, 'rooms/' + code + '/hands/' + A.me.uid)), 'private hole cards');
  assert(!JSON.stringify(B.state.game_state.seats).includes('"hole"'), 'no hole in seats');
  console.log('✓ اتاق پوکر ۶ نفره، عکس پروفایل، کارت‌های مخفی');
  [A, B, C].forEach(autoplay);
  let sawShowdown = false, sawSidepot = false, sawBoard5 = false;
  const watch = setInterval(() => {
    const g = B.state && B.state.game_state; if (!g) return;
    if (g.board && g.board.length === 5) sawBoard5 = true;
    if (g.phase === 'hand_over' && g.result && !g.result.uncontested) { sawShowdown = true; if (g.result.pots.length > 1) sawSidepot = true; }
    const total = (g.seats || []).reduce((a, s) => a + (s.stack || 0), 0) + (g.phase === 'hand_over' ? 0 : g.pot || 0);
    if (g.seats && g.phase !== 'hand_over' && total !== 4000) { console.error('CHIPS', total, g.phase); process.exit(1); }
  }, 5);
  // میزبان وسط بازی قطع می‌شود
  const dbg = setInterval(() => { const g = B.state.game_state; console.log('DBG', g.phase, 'hand', g.handNo, 'toAct', g.toAct, 'you', B.state.you, A.state.you, C.state.you, 'legalB', !!g.legal, 'moves', A.moves, B.moves, C.moves); }, 3000);
  await until(() => (B.state.game_state.handNo || 0) >= 3, 120000, 'some hands');
  clearInterval(dbg);
  clearInterval(A.timer); await A.client.disconnect();
  await until(() => B.state.isHost || C.state.isHost, 20000, 'host migrate');
  console.log('✓ میزبان قطع شد و بازی پوکر با میزبان جدید ادامه یافت');
  await until(() => B.state.game_state.phase === 'match_over', 600000, 'match over');
  clearInterval(watch);
  const g = B.state.game_state;
  console.log('✓ مسابقه تمام شد؛ برنده جایگاه', g.matchWinner, '· دست‌ها', g.handNo, '· showdown', sawShowdown, '· پات فرعی', sawSidepot, '· ۵ کارت', sawBoard5);
  await until(() => B.me.stats && B.me.stats.played === 1, 5000, 'stats saved');
  for (const X of [B, C]) {
    const you = X.state.you, fin = g.seats[you].stack;
    await until(() => X.me.chips === 9000 + fin, 5000, 'wallet ' + X.name + ' ' + X.me.chips + ' vs ' + (9000 + fin));
  }
  console.log('✓ کیف ژتون: ورودی ۱۰۰۰ کم شد و ژتون‌های پایان بازی برگشت —', B.name, B.me.chips, '·', C.name, C.me.chips);
  let r2 = await B.P.call('daily_bonus'); assert(r2.ok, 'bonus');
  r2 = await B.P.call('daily_bonus'); assert(r2.error === 'bonus_wait', 'bonus once');
  console.log('✓ هدیه‌ی روزانه فقط یک بار');
  const h = await B.P.call('history'); assert(h.list[0].game === 'poker', 'history game');
  console.log('✓ نتیجه در پروفایل ذخیره شد', JSON.stringify(B.me.stats), 'رتبه', h.list[0].place, 'از', h.list[0].players);
  console.log('رد شده توسط قوانین:', be.denied.filter(m => !m.includes('read')).length ? be.denied : 'هیچ');
  console.log('\nPOKER ONLINE TESTS PASSED'); process.exit(0);
})().catch(e => { console.error('FAILED:', e.message); console.error(be.denied.slice(-6)); process.exit(1); });
