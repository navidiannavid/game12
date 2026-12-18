// تست کامل نسخه‌ی GitHub Pages: ۴ مرورگر مجازی، ثبت‌نام، ساخت اتاق، بازی کامل، قطع میزبان، ذخیره‌ی امتیاز
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { Backend, makeFirebase } = require('./fakefb');

const SPEED = 25; // تایمرها سریع‌تر
const DOCS = path.join(__dirname, '..', 'docs', 'js');
const files = ['engine.js', 'bot.js', 'runner.js', 'poker-engine.js', 'poker-bot.js', 'poker-runner.js', 'platform.js'].map(f => [f, fs.readFileSync(path.join(DOCS, f), 'utf8')]);
const be = new Backend();

function browser(name, search = '') {
  const { firebase, client } = makeFirebase(be);
  const store = {};
  const ctx = {
    console, Promise, JSON, Math, Date, Object, Array, String, Number, Error, Set, Map, Uint32Array, URLSearchParams, setImmediate,
    setTimeout: (f, ms) => setTimeout(f, Math.max(0, (ms || 0) / SPEED)), clearTimeout,
    crypto: globalThis.crypto,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    location: { search, pathname: '/game12/', origin: 'https://x.github.io' },
    history: { replaceState() {} },
    firebase,
    FIREBASE_CONFIG: { apiKey: 'x' },
  };
  ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  for (const [f, src] of files) vm.runInContext(src, ctx, { filename: f });
  const P = ctx.Platform;
  const b = { name, P, client, ctx, state: null, events: [], chat: [] };
  P.on('state', s => { b.state = s; });
  P.on('ready', me => { b.me = me; });
  P.on('profile', me => { b.me = me; });
  P.on('chat', m => b.chat.push(m));
  P.boot();
  return b;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 20000, label = '') {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (fn()) return; await wait(20); }
  throw new Error('timeout: ' + label);
}
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); };

// هر بازیکن انسانی وقتی نوبتش است بازی می‌کند (گاهی حرکت غیرمجاز هم امتحان می‌کند)
function autoplay(b) {
  let busy = false;
  b.timer = setInterval(async () => {
    const st = b.state; if (!st || busy || b.paused) return;
    const g = st.game_state; if (!g) return;
    busy = true;
    try {
      if (g.phase === 'choose_trump' && g.hakem === st.you && g.hand.length === 5) await b.P.call('choose_trump', { suit: g.hand[0].s });
      else if (g.phase === 'play' && g.turn === st.you && g.legal.length) {
        if (Math.random() < 0.1 && g.legal.length < g.hand.length) {
          const bad = g.hand.find(c => !g.legal.includes(c.id));
          const r = await b.P.call('play', { card: bad.id });
          assert(!r.ok, 'illegal move accepted');
        }
        await b.P.call('play', { card: g.legal[Math.floor(Math.random() * g.legal.length)] });
        b.plays = (b.plays || 0) + 1;
      }
    } finally { busy = false; }
  }, 15);
}

(async () => {
  const A = browser('A'), B = browser('B'), C = browser('C');
  await wait(50);
  // ثبت‌نام
  let r = await A.P.call('register', { name: 'نوید', email: 'navid@x.com', password: '123456' });
  assert(r.ok, 'register A ' + r.error);
  r = await B.P.call('register', { name: 'علی', email: 'ali@x.com', password: '123456' }); assert(r.ok, 'reg B');
  r = await C.P.call('register', { name: 'سارا', email: 'sara@x.com', password: '123' }); assert(!r.ok && r.error === 'auth_weak_password', 'weak pw: ' + r.error);
  r = await C.P.call('register', { name: 'سارا', email: 'sara@x.com', password: '123456' }); assert(r.ok, 'reg C');
  r = await C.P.call('register', { name: 'x', email: 'sara@x.com', password: '123456' }); assert(r.error === 'auth_email_already_in_use', 'dup');
  await until(() => A.me && B.me && C.me && !A.me.guest, 5000, 'ready');
  assert(A.me.name === 'نوید', 'name saved');
  console.log('✓ ثبت‌نام و پروفایل');

  // مهمان نمی‌تواند آنلاین بازی کند
  const G = browser('G'); await wait(50); await G.P.call('guest');
  r = await G.P.call('create_room', {}); assert(r.error === 'login_required', 'guest online blocked');
  r = await G.P.call('create_room', { solo: true, target: 3 }); assert(r.ok, 'guest solo');
  await until(() => G.state && G.state.game_state, 3000, 'guest solo state');
  await G.P.call('leave_room');
  console.log('✓ مهمان: فقط بازی تکی');

  // ساخت اتاق و ورود دوستان
  r = await A.P.call('create_room', { target: 3, isPublic: true }); assert(r.ok, 'create ' + r.error);
  const code = r.code;
  await until(() => A.state && A.state.code === code && A.state.you === 0, 5000, 'A seated');
  r = await A.P.call('public_rooms'); assert(r.rooms.some(x => x.code === code), 'lobby lists room');
  r = await B.P.call('join_room', { code: code.toLowerCase() }); assert(r.ok, 'join B ' + r.error);
  r = await C.P.call('quick_match'); assert(r.ok && r.code === code, 'quick match finds room: ' + JSON.stringify(r));
  await until(() => A.state.seats.filter(s => s && s.kind === 'human').length === 3, 5000, '3 humans');
  r = await B.P.call('start'); assert(r.error === 'not_host', 'non-host start blocked');
  r = await B.P.call('join_room', { code: 'ZZZZZ' }); assert(r.error === 'room_not_found', 'bad code');
  r = await B.P.call('join_room', { code }); assert(r.ok, 'rejoin B');
  await A.P.call('chat', { text: 'سلام' });
  await until(() => B.chat.some(m => m.text === 'سلام'), 3000, 'chat');
  console.log('✓ اتاق، دعوت، بازی سریع، گفتگو  (کد ' + code + ')');

  // شروع بازی
  r = await A.P.call('start'); assert(r.ok, 'start ' + r.error);
  await until(() => B.state.game_state && B.state.game_state.phase, 5000, 'game started on B');
  assert(B.state.seats[3].kind === 'bot', 'empty seat filled with bot');
  [A, B, C].forEach(autoplay);

  // بررسی: هیچ‌کس کارت دیگری را نمی‌بیند
  await until(() => B.state.game_state && B.state.game_state.hand.length === 13, 20000, 'deal');
  const tryRead = async (b, p) => { try { await b.client.db.ref(p).once('value'); return true; } catch (e) { return false; } };
  assert(!(await tryRead(B, 'rooms/' + code + '/hands/' + A.me.uid)), 'B cannot read A hand');
  assert(!(await tryRead(B, 'rooms/' + code + '/secret')), 'B cannot read secret');
  assert(await tryRead(A, 'rooms/' + code + '/secret'), 'host reads secret');
  assert(await tryRead(B, 'rooms/' + code + '/hands/' + B.me.uid), 'B reads own hand');
  console.log('✓ کارت‌های هر بازیکن مخفی است');

  // قطع شدن میزبان وسط بازی ← میزبان جدید
  await until(() => (A.plays || 0) + (B.plays || 0) + (C.plays || 0) > 8, 60000, 'some plays');
  clearInterval(A.timer);
  await A.client.disconnect();
  console.log('… میزبان قطع شد');
  await until(() => B.state.isHost || C.state.isHost, 20000, 'host migrated');
  let newHost = B.state.isHost ? 'B' : 'C';
  console.log('✓ میزبانی خودکار منتقل شد به ' + newHost);
  // میزبان جدید «یخ می‌زند» (مثل صفحه‌ی کوچک‌شده) ولی وصل می‌ماند ← بازیکن دیگر باید جای او را بگیرد
  const frozen = newHost === 'B' ? B : C, other = newHost === 'B' ? C : B;
  const realST = frozen.ctx.setTimeout;
  frozen.ctx.setTimeout = () => 0;
  const t0 = Date.now();
  await until(() => other.state.isHost, 70000, 'stall takeover');
  console.log('✓ بازی گیر کرد و ' + other.name + ' بعد از ' + Math.round((Date.now() - t0) / 1000) + ' ثانیه میزبان شد');
  frozen.ctx.setTimeout = realST;
  newHost = other.name;
  // ادامه تا پایان مسابقه
  await until(() => B.state.game_state && B.state.game_state.phase === 'match_over', 180000, 'match over');
  const g = B.state.game_state;
  console.log('✓ مسابقه تمام شد', g.scores, 'برنده تیم', g.matchWinner, ' حرکت‌ها:', (A.plays || 0) + (B.plays || 0) + (C.plays || 0));
  await until(() => B.me.stats && B.me.stats.played === 1 && C.me.stats && C.me.stats.played === 1, 5000, 'stats');
  r = await B.P.call('history'); assert(r.list.length === 1 && r.list[0].mode === 'online', 'history');
  r = await B.P.call('leaderboard'); assert(r.list.length >= 3, 'leaderboard ' + r.list.length);
  console.log('✓ امتیازها و تاریخچه ذخیره شد:', JSON.stringify(B.me.stats));
  await until(() => B.me.chips === 10000 + (B.me.stats.won ? 500 : 100), 5000, 'hokm reward ' + B.me.chips);
  console.log('✓ جایزه‌ی ژتون حکم:', B.me.chips);

  // میزبان قبلی دوباره وارد می‌شود و به اتاق برمی‌گردد
  const A2 = browser('A2');
  await wait(50);
  r = await A2.P.call('login', { email: 'navid@x.com', password: '999999' }); assert(r.error === 'auth_invalid_credential', 'wrong pw');
  r = await A2.P.call('login', { email: 'navid@x.com', password: '123456' }); assert(r.ok, 'login');
  await until(() => A2.state && A2.state.code === code, 5000, 'auto-rejoin');
  assert(A2.state.you === 0, 'A back in seat 0');
  console.log('✓ ورود دوباره و برگشت خودکار به اتاق');

  // دور دوم توسط میزبان جدید
  const H = newHost === 'B' ? B : C;
  r = await H.P.call('start'); assert(r.ok, 'rematch ' + r.error);
  await until(() => A2.state.game_state && A2.state.game_state.phase !== 'match_over' && A2.state.status === 'playing', 10000, 'rematch');
  console.log('✓ دور دوم شروع شد');

  // تست تکی با حساب: امتیاز ذخیره شود
  [A, B, C].forEach(b => clearInterval(b.timer));
  r = await A2.P.call('leave_room'); assert(r.ok, 'leave');
  r = await A2.P.call('create_room', { solo: true, target: 3 }); assert(r.ok, 'solo');
  autoplay(A2);
  await until(() => A2.state.game_state && A2.state.game_state.phase === 'match_over', 180000, 'solo over');
  await until(() => A2.me.stats && A2.me.stats.played === 2, 5000, 'solo stats');
  console.log('✓ بازی تکی با حساب ذخیره شد:', JSON.stringify(A2.me.stats));

  const denied = be.denied.filter(m => !m.includes('read'));
  console.log('رد شده توسط قوانین (نوشتن):', denied.length ? denied : 'هیچ');
  console.log('\nALL TESTS PASSED');
  process.exit(0);
})().catch(e => { console.error('FAILED:', e.message); console.error('denied:', be.denied.slice(-10)); process.exit(1); });
