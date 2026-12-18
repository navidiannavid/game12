// لایه‌ی ارتباط: حساب کاربری، ذخیره‌سازی، اتاق‌های آنلاین (Firebase) و بازی تکی.
// app.js فقط با Platform.call(...) و Platform.on(...) کار می‌کند.
(function () {
'use strict';
const { Runner, legalFor, TURN_SECONDS } = window.HokmRunner;
const { PokerRunner, TURN_SECONDS: POKER_TURN } = window.PokerRunnerLib || {};
const BOT_NAMES = ['آرش', 'سارا', 'کاوه', 'مینا', 'بهرام', 'نگار', 'رستم', 'پریا', 'داریوش', 'لیلا', 'سهراب', 'شیرین'];
const AVATARS = ['🦁', '🐯', '🦊', '🐼', '🐨', '🐸', '🦉', '🐺', '🦄', '🐙', '🐬', '🦅'];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rnd = n => Math.floor(Math.random() * n);
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clean = (s, n = 18) => String(s || '').replace(/[<>\n\r\t]/g, '').trim().slice(0, n);
const err = code => { const e = new Error(code); e.code = code; return e; };

// ---------- رویدادها ----------
const listeners = {};
function emit(ev, data) { (listeners[ev] || []).slice().forEach(f => { try { f(data); } catch (e) { console.error(e); } }); }

function botSeat(taken) {
  const used = new Set(taken.filter(Boolean).map(s => s.name));
  const free = BOT_NAMES.filter(n => !used.has(n));
  return { kind: 'bot', name: free[rnd(free.length)] || 'ربات', avatar: '🤖' };
}
const range = n => Array.from({ length: n }, (_, i) => i);
const seatsArr = (obj, n = 4) => range(n).map(i => (obj && obj[i]) || null);

// ---------- بازی‌ها ----------
// هر بازی: تعداد جایگاه، پر کردن با ربات، سازنده‌ی Runner، نمای بازی برای هر بازیکن، نتیجه
const GAMES = {
  hokm: {
    seats: 4, fillBots: true, minPlayers: 1, turnSeconds: TURN_SECONDS,
    runner: o => new Runner(o),
    state: (pub, hand, you) => {
      const g = Object.assign({ trick: [], scores: [0, 0], tricksWon: [0, 0], counts: [0, 0, 0, 0] }, pub);
      g.trick = g.trick || []; g.hand = you >= 0 ? (hand || []) : [];
      g.legal = legalFor(g, g.hand, you);
      return g;
    },
    info: (pub, seats, you) => {
      const team = you % 2, partner = seats[(you + 2) % 4];
      return { won: pub.matchWinner === team, us: pub.scores[team], them: pub.scores[1 - team], target: pub.target, kots: 0, partner: partner ? partner.name : '' };
    },
  },
  poker: {
    seats: 6, fillBots: false, minPlayers: 2, turnSeconds: POKER_TURN || 25,
    runner: o => { const st = STAKES[o.stakes] || STAKES.low; return new PokerRunner(Object.assign({}, o, { stack: st.buyIn, scale: st.scale })); },
    state: (pub, hand, you) => {
      const g = Object.assign({ board: [], seats: [] }, pub);
      g.board = g.board || [];
      g.seats = range(6).map(i => Object.assign({ stack: 0, bet: 0, cards: 0 }, (pub.seats || [])[i] || { empty: true, out: true }));
      g.hole = you >= 0 ? (hand || []) : [];
      g.legal = pub.phase === 'betting' && pub.toAct === you && you >= 0 ? pub.actLegal : null;
      g.ranking = g.ranking || [];
      return g;
    },
    info: (pub, seats, you) => {
      const players = seats.filter(Boolean).length;
      const place = pub.matchWinner === you ? 1 : players - (pub.ranking || []).indexOf(you);
      return { won: pub.matchWinner === you, place, players, us: place, them: players, kots: 0 };
    },
  },
};
const gameOf = name => GAMES[name] || GAMES.hokm;
// سطح میزهای پوکر: ورودی (از موجودی کم می‌شود) و ضریب بلایند
const STAKES = { low: { buyIn: 1000, scale: 1 }, mid: { buyIn: 5000, scale: 5 }, high: { buyIn: 20000, scale: 20 } };
const START_CHIPS = 10000, BONUS = 2000, BONUS_GAP = 20 * 3600 * 1000;
const HOKM_WIN = 500, HOKM_PLAY = 100;

// ---------- Firebase ----------
let fb = null, auth = null, db = null, serverOffset = 0;
const hasFirebase = () => !!(window.firebase && window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey);
function initFirebase() {
  if (fb || !hasFirebase()) return;
  fb = firebase.initializeApp(window.FIREBASE_CONFIG);
  auth = firebase.auth();
  db = firebase.database();
  db.ref('.info/serverTimeOffset').on('value', s => { serverOffset = s.val() || 0; });
  db.ref('.info/connected').on('value', s => emit(s.val() ? 'connect' : 'disconnect'));
}
const serverNow = () => Date.now() + serverOffset;

// ---------- کاربر ----------
const me = { uid: null, name: '', avatar: AVATARS[rnd(AVATARS.length)], email: '', guest: true, stats: null };

function guestProfile() {
  const w = localWallet(); me.chips = w.chips; me.bonusAt = w.bonusAt || 0;
  try { const p = JSON.parse(localStorage.getItem('dh_guest') || '{}'); if (p.name) me.name = p.name; if (p.avatar) me.avatar = p.avatar; if (p.photo) me.photo = p.photo; } catch (e) {}
}
function saveGuest() { try { localStorage.setItem('dh_guest', JSON.stringify({ name: me.name, avatar: me.avatar, photo: me.photo || null })); } catch (e) {} }

async function loadUser(user) {
  me.uid = user.uid; me.email = user.email || ''; me.guest = false;
  const ref = db.ref('users/' + user.uid);
  const snap = await ref.once('value');
  let u = snap.val();
  if (!u || !u.name) {
    u = Object.assign({ name: clean(user.displayName) || (user.email || 'بازیکن').split('@')[0].slice(0, 18), avatar: me.avatar, createdAt: firebase.database.ServerValue.TIMESTAMP,
      stats: { played: 0, won: 0, lost: 0, kots: 0, points: 0 } }, u || {});
    await ref.update(u);
  }
  me.name = u.name; me.avatar = u.avatar || me.avatar; me.stats = u.stats || null;
  me.photo = u.photo || null;
  // عکس حساب Google به‌عنوان عکس پیش‌فرض
  if (!me.photo && user.photoURL && /^https:\/\//.test(user.photoURL)) { me.photo = user.photoURL; ref.child('photo').set(me.photo).catch(() => {}); }
  ref.child('stats').on('value', s => { me.stats = s.val(); emit('profile', profileView()); });
  ref.child('games').on('value', s => { me.games = s.val() || {}; emit('profile', profileView()); });
  if (!u.wallet) await ref.child('wallet').set({ chips: START_CHIPS, bonusAt: 0 }).catch(() => {});
  ref.child('wallet').on('value', s => { const w = s.val() || {}; me.chips = w.chips || 0; me.bonusAt = w.bonusAt || 0; emit('profile', profileView()); });
  return u;
}
const profileView = () => ({ uid: me.uid, name: me.name, avatar: me.avatar, photo: me.photo || null, email: me.email, guest: me.guest, stats: me.stats,
  chips: me.chips || 0, bonusAt: me.bonusAt || 0, bonusReady: Date.now() + serverOffset - (me.bonusAt || 0) >= BONUS_GAP, games: me.games || {}, stakes: STAKES, online: hasFirebase(), code: me.code || null, admin: !!(typeof social !== 'undefined' && social.admin), canClaimAdmin: !!(typeof social !== 'undefined' && !me.guest && !social.adminsExist) });

// ---------- کیف ژتون ----------
// ژتون‌ها مجازی‌اند. هر ورودی/برداشت با شناسه‌ی مسابقه ثبت می‌شود تا دو بار حساب نشود.
const trimLedger = o => { const k = Object.keys(o || {}); if (k.length > 30) k.slice(0, k.length - 30).forEach(x => delete o[x]); return o; };
function localWallet() { try { return JSON.parse(localStorage.getItem('dh_wallet') || 'null') || { chips: START_CHIPS, bonusAt: 0 }; } catch (e) { return { chips: START_CHIPS, bonusAt: 0 }; } }
function saveLocalWallet(w) { try { localStorage.setItem('dh_wallet', JSON.stringify(w)); } catch (e) {} }
// fn(w) => w تغییریافته یا undefined برای لغو
async function walletTx(fn) {
  if (me.guest || !db) {
    const w = localWallet(); const r = fn(w);
    if (r === undefined) return { committed: false, w };
    saveLocalWallet(r); me.chips = r.chips; me.bonusAt = r.bonusAt || 0; emit('profile', profileView());
    return { committed: true, w: r };
  }
  const res = await db.ref('users/' + me.uid + '/wallet').transaction(w => {
    w = w || { chips: START_CHIPS, bonusAt: 0 };
    return fn(w);
  });
  return { committed: res.committed, w: res.snapshot.val() };
}
async function buyIn(matchId, amount) {
  let short = false;
  const r = await walletTx(w => {
    w.in = w.in || {};
    if (w.in[matchId] !== undefined) return;
    if ((w.chips || 0) < amount) { short = true; return; }
    w.chips = (w.chips || 0) - amount; w.in[matchId] = amount; trimLedger(w.in);
    return w;
  });
  if (short) throw err('not_enough_chips');
  return r.committed;
}
async function payOut(matchId, amount) {
  return (await walletTx(w => {
    w.out = w.out || {};
    if (w.out[matchId] !== undefined) return;
    w.chips = (w.chips || 0) + amount; w.out[matchId] = amount; trimLedger(w.out);
    return w;
  })).committed;
}
// تسویه‌ی پایان مسابقه: جایزه/برداشت ژتون + آمار و تاریخچه
const settled = new Set();
async function settleMatch(matchId, info, chipsBack) {
  if (!matchId || settled.has(matchId)) return;
  settled.add(matchId);
  const delta = info.game === 'poker' ? (chipsBack || 0) : (info.won ? HOKM_WIN : HOKM_PLAY);
  if (delta > 0) await payOut(matchId, delta).catch(e => console.warn('payout', e.message));
  info.chips = info.game === 'poker' ? delta - (info.buyIn || 0) : delta;
  await recordMatch(matchId, info).catch(e => console.warn('record', e.message));
}

// ثبت نتیجه‌ی مسابقه در پروفایل (هر مسابقه فقط یک بار)
async function recordMatch(matchId, info) {
  if (me.guest || !db || !matchId) return;
  const h = db.ref('history/' + me.uid + '/' + matchId);
  const res = await h.transaction(cur => (cur ? undefined : Object.assign({ at: firebase.database.ServerValue.TIMESTAMP }, info)));
  if (!res.committed) return;
  await db.ref('users/' + me.uid + '/stats').transaction(s => {
    s = s || { played: 0, won: 0, lost: 0, kots: 0, points: 0 };
    s.played = (s.played || 0) + 1;
    if (info.won) s.won = (s.won || 0) + 1; else s.lost = (s.lost || 0) + 1;
    s.kots = (s.kots || 0) + (info.kots || 0);
    s.points = (s.points || 0) + (info.won ? 10 : 2) + (info.kots || 0) * 2;
    return s;
  });
  // آمار جداگانه‌ی هر بازی
  await db.ref('users/' + me.uid + '/games/' + (info.game || 'hokm')).transaction(g => {
    g = g || { played: 0, won: 0, best: 0 };
    g.played = (g.played || 0) + 1; if (info.won) g.won = (g.won || 0) + 1;
    if ((info.chips || 0) > (g.best || 0)) g.best = info.chips;
    return g;
  });
}

// ---------- اتاق فعلی ----------
let room = null; // SoloRoom | OnlineRoom

function baseView(r, extra) {
  return Object.assign({
    code: r.code, game: r.game || 'hokm', status: r.status, isPublic: !!r.isPublic, target: r.target,
    isHost: r.isHost(), you: r.you(), spectators: 0, now: serverNow(), turnSeconds: gameOf(r.game).turnSeconds,
  }, extra);
}
function gameState(pub, hand, you, game) {
  if (!pub) return null;
  return gameOf(game).state(pub, hand, you);
}
function matchInfo(pub, seats, you, game) { return Object.assign(gameOf(game).info(pub, seats, you), { game: game || 'hokm', mode: '' }); }
// شمارش کُت‌ها فقط در حکم
function trackKots(r, p, you) {
  if (r.game !== 'hokm' || !p.lastHand) return;
  if (p.handNo !== r.lastHandNo && p.phase !== 'play') {
    r.lastHandNo = p.handNo;
    if (p.lastHand.winTeam === you % 2 && p.lastHand.kind !== 'normal') r.kots++;
  }
}

// ===================== بازی تکی =====================
class SoloRoom {
  constructor(target, game, stakes) {
    this.code = 'SOLO'; this.target = target; this.isPublic = false; this.status = 'playing'; this.game = GAMES[game] ? game : 'hokm';
    this.stakes = STAKES[stakes] ? stakes : 'low';
    this.matchId = 'solo-' + newId();
    const G = gameOf(this.game);
    const taken = [{ kind: 'human', uid: me.uid || 'me', name: me.name || 'شما', avatar: me.avatar, photo: me.photo || null, connected: true }];
    for (let i = 1; i < G.seats; i++) taken.push(botSeat(taken));
    this.runner = G.runner({ seats: taken, target, stakes: this.stakes, now: serverNow, onChange: () => this.changed() });
    this.kots = 0; this.lastHandNo = 0;
  }
  get buyIn() { return this.game === 'poker' ? STAKES[this.stakes].buyIn : 0; }
  isHost() { return true; }
  you() { return 0; }
  async start() {
    const mid = 'solo-' + newId();
    if (this.buyIn) await buyIn(mid, this.buyIn);
    this.status = 'playing'; this.matchId = mid; this.kots = 0; this.runner.stopped = false; this.runner.start();
  }
  changed() {
    const pub = this.runner.publicView();
    trackKots(this, pub, 0);
    if (pub.phase === 'match_over') {
      this.status = 'finished';
      const info = matchInfo(pub, this.runner.seats, 0, this.game); info.mode = 'solo'; info.kots = this.kots; info.buyIn = this.buyIn;
      const back = this.game === 'poker' && pub.seats && pub.seats[0] ? pub.seats[0].stack : 0;
      settleMatch(this.matchId, info, back).catch(console.error);
    }
    emit('state', this.view());
  }
  view() {
    return baseView(this, {
      stakes: this.stakes, buyIn: this.buyIn,
      seats: this.runner.seats.map((s, i) => s && ({ kind: s.kind, name: s.name, avatar: s.avatar, photo: s.photo || null, connected: true, isHost: i === 0, autoplay: !!s.autoplay, seat: i })),
      deadline: this.runner.deadline,
      game_state: gameState(this.runner.publicView(), this.runner.handOf(0), 0, this.game),
    });
  }
  async act(type, data) { this.runner.act(0, type, data); }
  leave() { this.runner.stop(); }
}

// ===================== اتاق آنلاین =====================
class OnlineRoom {
  constructor(code) {
    this.code = code; this.ref = db.ref('rooms/' + code);
    this.meta = null; this.seats = seatsArr(null, 6); this.presence = {}; this.pub = null; this.hand = [];
    this.runner = null; this.offs = []; this.hostWatch = null; this.recorded = new Set(); this.paid = new Set();
    this.kots = 0; this.lastHandNo = 0; this.chatReady = false;
  }
  get status() { return this.meta ? this.meta.status : 'waiting'; }
  get target() { return this.meta ? this.meta.target : 7; }
  get isPublic() { return this.meta ? !!this.meta.isPublic : false; }
  get game() { return this.meta && GAMES[this.meta.game] ? this.meta.game : 'hokm'; }
  get nSeats() { return gameOf(this.game).seats; }
  get stakes() { return this.meta && STAKES[this.meta.stakes] ? this.meta.stakes : 'low'; }
  get buyIn() { return this.game === 'poker' ? STAKES[this.stakes].buyIn : 0; }
  isHost() { return !!(this.meta && this.meta.host === me.uid); }
  you() { return this.seats.findIndex(s => s && s.kind === 'human' && s.uid === me.uid); }

  listen(path, fn, ev = 'value') {
    const r = path ? this.ref.child(path) : this.ref;
    r.on(ev, fn, e => console.warn('read', path, e.message));
    this.offs.push(() => r.off(ev, fn));
  }

  async enter() {
    const pres = this.ref.child('presence/' + me.uid);
    await this.ref.child('members/' + me.uid).set({ name: me.name, avatar: me.avatar, t: firebase.database.ServerValue.TIMESTAMP });
    await pres.onDisconnect().set(false);
    await pres.set(true);
    // اگر اتصال قطع و وصل شد، حضور دوباره ثبت شود
    const conn = db.ref('.info/connected');
    const onConn = s => { if (s.val()) { pres.onDisconnect().set(false); pres.set(true); } };
    conn.on('value', onConn); this.offs.push(() => conn.off('value', onConn));
    await db.ref('users/' + me.uid + '/room').set(this.code);
    db.ref('status/' + me.uid + '/room').set(this.code).catch(() => {});

    this.listen('meta', s => {
      const m = s.val();
      if (!m && this.meta && room === this) { room = null; this.close(); db.ref('users/' + me.uid + '/room').remove(); emit('room_closed', this.code); return; }
      this.meta = m; this.hostCheck(); this.render();
    });
    this.listen('seats', s => { this.seats = seatsArr(s.val(), this.nSeats); this.syncRunnerSeats(); this.render(); });
    this.listen('presence', s => { this.presence = s.val() || {}; this.syncPresence(); this.render(); });
    this.listen('pub', s => { this.pub = s.val(); this.afterPub(); this.render(); });
    this.listen('hands/' + me.uid, s => { this.hand = s.val() || []; this.render(); });
    this.listen('errors/' + me.uid, s => { const e = s.val(); if (e && e.t > this.enteredAt) emit('notice', e.code); });
    this.enteredAt = Date.now() - 1000;
    const chat = this.ref.child('chat').limitToLast(50);
    const onChat = s => {
      const m = s.val(); if (!m) return;
      m.seat = this.seats.findIndex(x => x && x.uid === m.uid);
      if (this.chatReady) emit('chat', m); else this.chatBuf.push(m);
    };
    this.chatBuf = [];
    chat.on('child_added', onChat); this.offs.push(() => chat.off('child_added', onChat));
    await chat.once('value');
    this.chatReady = true; emit('chat_history', this.chatBuf);
  }

  render() { if (room === this) emit('state', this.view()); }
  view() {
    const you = this.you();
    return baseView(this, {
      stakes: this.stakes, buyIn: this.buyIn,
      seats: this.seats.map((s, i) => s && {
        kind: s.kind, name: s.name, avatar: s.avatar, photo: s.photo || null, seat: i,
        connected: s.kind === 'bot' ? true : this.presence[s.uid] === true,
        isHost: s.kind === 'human' && this.meta && s.uid === this.meta.host, autoplay: !!s.autoplay,
      }),
      spectators: Object.keys(this.presence).filter(u => this.presence[u] && !this.seats.some(s => s && s.uid === u)).length,
      deadline: this.pub ? this.pub.deadline : null,
      game_state: this.status === 'waiting' ? null : gameState(this.pub, this.hand, you, this.game),
    });
  }

  // ---- کارهای بازیکن ----
  async takeSeat(seat) {
    if (this.buyIn && (me.chips || 0) < this.buyIn && this.you() < 0) throw err('not_enough_chips');
    const i = this.you();
    const r = await this.ref.child('seats/' + seat).transaction(cur => {
      if (cur && !(this.status !== 'waiting' && cur.vacated)) return; // پر است
      return { kind: 'human', uid: me.uid, name: me.name, avatar: me.avatar, photo: me.photo || null };
    });
    if (!r.committed) throw err('seat_taken');
    this.seats[seat] = r.snapshot.val();
    if (i >= 0 && i !== seat) { await this.ref.child('seats/' + i).remove(); this.seats[i] = null; }
  }
  async autoSeat() {
    if (this.you() >= 0) return;
    const all = range(this.nSeats);
    const order = this.status === 'waiting' ? all.filter(i => !this.seats[i]) : all.filter(i => this.seats[i] && this.seats[i].vacated);
    for (const i of order) { try { await this.takeSeat(i); return; } catch (e) { /* بعدی */ } }
  }
  async act(type, data) {
    if (this.you() < 0) throw err('no_seat');
    if (type === 'play') { const g = gameState(this.pub, this.hand, this.you(), this.game); if (!g.legal.includes(data.card)) throw err('illegal_card'); }
    await this.ref.child('actions').push({ uid: me.uid, type, data: data || {}, t: firebase.database.ServerValue.TIMESTAMP });
  }
  async leave() {
    const i = this.you();
    try {
      if (i >= 0) {
        if (this.status === 'waiting') await this.ref.child('seats/' + i).remove();
        else await this.ref.child('seats/' + i).set(Object.assign(botSeat(this.seats), { vacated: true }));
      }
      if (this.isHost()) {
        const next = this.seats.find(s => s && s.kind === 'human' && s.uid !== me.uid && this.presence[s.uid]);
        if (next) await this.ref.child('meta/host').set(next.uid);
      }
      await this.ref.child('members/' + me.uid).remove();
      await this.ref.child('presence/' + me.uid).onDisconnect().cancel();
      await this.ref.child('presence/' + me.uid).remove();
      await db.ref('users/' + me.uid + '/room').remove();
      db.ref('status/' + me.uid + '/room').remove().catch(() => {});
    } catch (e) { console.warn(e); }
    this.close();
  }
  close() { this.offs.forEach(f => f()); this.offs = []; if (this.runner) this.runner.stop(); this.runner = null; clearTimeout(this.hostWatch); }

  // ---- ثبت نتیجه ----
  afterPub() {
    const p = this.pub; if (!p) return;
    const you = this.you(); if (you < 0) return;
    trackKots(this, p, you);
    const mid = this.meta && this.meta.matchId;
    // ورودی پوکر وقتی بازی شروع می‌شود
    if (this.buyIn && mid && this.status === 'playing' && !this.paid.has(mid)) {
      this.paid.add(mid);
      buyIn(mid, this.buyIn).catch(e => { if (e.code === 'not_enough_chips') emit('notice', 'not_enough_chips'); });
    }
    if (p.phase === 'match_over' && mid && !this.recorded.has(mid)) {
      this.recorded.add(mid);
      const info = matchInfo(p, this.seats, you, this.game); info.mode = 'online'; info.kots = this.kots; info.room = this.code; info.buyIn = this.buyIn;
      const back = this.game === 'poker' && p.seats && p.seats[you] ? p.seats[you].stack || 0 : 0;
      settleMatch(mid, info, back).catch(console.error);
      this.kots = 0;
    }
  }

  // ===== وظایف میزبان =====
  hostCheck() {
    if (!this.meta) return;
    if (this.isHost()) this.becomeHostIfNeeded();
    else if (this.runner) { this.runner.stop(); this.runner = null; this.stopActions(); }
    this.watchHost();
  }
  // اگر میزبان قطع شد، اولین بازیکنِ وصل جای او را می‌گیرد
  watchHost() {
    clearTimeout(this.hostWatch);
    if (!this.meta || this.isHost() || this.you() < 0) return;
    const hostGone = this.presence[this.meta.host] !== true;
    const stalled = this.status === 'playing' && this.meta.stallAt && serverNow() > this.meta.stallAt;
    const wait = hostGone ? 6000 : stalled ? 500 : (this.status === 'playing' && this.meta.stallAt ? Math.max(500, this.meta.stallAt - serverNow() + 300) : 0);
    if (!wait) return;
    this.hostWatch = setTimeout(async () => {
      if (!this.meta || this.isHost()) return;
      const gone = this.presence[this.meta.host] !== true;
      const stuck = this.status === 'playing' && this.meta.stallAt && serverNow() > this.meta.stallAt;
      if (!gone && !stuck) return this.watchHost();
      const first = this.seats.find(s => s && s.kind === 'human' && this.presence[s.uid] === true && s.uid !== this.meta.host);
      if (first && first.uid === me.uid) {
        try { await this.ref.child('meta/host').set(me.uid); } catch (e) { console.warn('host claim', e.message); setTimeout(() => this.watchHost(), 3000); }
      } else setTimeout(() => this.watchHost(), 4000);
    }, wait);
  }
  // وقتی میزبان صفحه را کوچک می‌کند، میزبانی به بازیکن دیگری داده می‌شود تا بازی گیر نکند
  handOffIfHidden() {
    if (!this.isHost() || this.status !== 'playing') return;
    const next = this.seats.find(s => s && s.kind === 'human' && s.uid !== me.uid && this.presence[s.uid] === true);
    if (next) this.ref.child('meta/host').set(next.uid).catch(e => console.warn('handoff', e.message));
  }
  async becomeHostIfNeeded() {
    if (this.status === 'playing' && !this.runner && !this.restoring) {
      this.restoring = true;
      try {
        const sec = (await this.ref.child('secret').once('value')).val();
        if (!this.isHost() || this.runner) return;
        this.makeRunner();
        if (sec && sec.engine) {
          (sec.seatState || []).forEach((st, i) => { if (st && this.runner.seats[i]) Object.assign(this.runner.seats[i], st); });
          this.runner.restore(sec.engine, sec.deadline);
        } else this.runner.start();
        this.startActions();
      } finally { this.restoring = false; }
    }
    this.updateLobby();
  }
  makeRunner() {
    const G = gameOf(this.game);
    const seats = this.seats.map(s => s ? Object.assign({}, s, { connected: s.kind === 'bot' || this.presence[s.uid] === true }) : (G.fillBots ? botSeat(this.seats) : null));
    this.runner = G.runner({ seats, target: this.target, stakes: this.stakes, now: serverNow, onChange: () => this.publish() });
  }
  syncRunnerSeats() {
    if (!this.runner) return;
    let changed = false;
    this.seats.forEach((s, i) => {
      const r = this.runner.seats[i]; if (!s || !r) return;
      if (r.kind !== s.kind || r.uid !== s.uid || r.name !== s.name) {
        Object.assign(r, { kind: s.kind, uid: s.uid, name: s.name, avatar: s.avatar, connected: s.kind === 'bot' || this.presence[s.uid] === true, autoplay: false, missed: 0 });
        changed = true;
      }
    });
    if (changed) this.runner.changed(true);
  }
  syncPresence() {
    this.watchHost();
    if (!this.runner) return;
    this.runner.seats.forEach((s, i) => { if (s && s.kind === 'human') this.runner.setConnected(i, this.presence[s.uid] === true); });
  }
  startActions() {
    this.stopActions();
    const ref = this.ref.child('actions');
    const fn = s => {
      const a = s.val(); s.ref.remove();
      if (!a || !this.runner) return;
      try { this.runner.act(this.runner.seatOfUid(a.uid), a.type, a.data || {}); }
      catch (e) { this.ref.child('errors/' + a.uid).set({ code: e.message, t: Date.now() }); }
    };
    ref.on('child_added', fn);
    this.actOff = () => ref.off('child_added', fn);
  }
  stopActions() { if (this.actOff) this.actOff(); this.actOff = null; }

  publish() {
    if (!this.runner || !this.isHost()) return;
    const r = this.runner;
    const pub = r.publicView();
    if (r.target) pub.target = r.target;
    const up = { pub, secret: { engine: JSON.parse(JSON.stringify(r.engine.toJSON())), deadline: r.deadline, seatState: r.seats.map(s => (s ? { autoplay: !!s.autoplay, missed: s.missed || 0 } : null)) } };
    r.seats.forEach((s, i) => {
      if (!s) return;
      if (s.kind === 'human' && s.uid) up['hands/' + s.uid] = r.handOf(i);
      // نشان «بازی خودکار» در جایگاه‌ها
      if (this.seats[i] && !!this.seats[i].autoplay !== !!s.autoplay) up['seats/' + i + '/autoplay'] = !!s.autoplay;
    });
    if (pub.phase === 'match_over') up['meta/status'] = 'finished';
    // اگر بازی تا این زمان جلو نرفت، بازیکن دیگری میزبان می‌شود
    up['meta/stallAt'] = r.nextAt ? r.nextAt + 12000 : null;
    this.ref.update(up).catch(e => console.warn('publish', e.message));
  }

  updateLobby() {
    if (!this.isHost()) return;
    const l = db.ref('lobby/' + this.code);
    if (this.isPublic && this.status === 'waiting' && this.seats.some(s => !s)) {
      l.set({ game: this.game, stakes: this.game === 'poker' ? this.stakes : null, names: this.seats.filter(s => s && s.kind === 'human').map(s => s.name), free: this.seats.filter(s => !s).length, t: firebase.database.ServerValue.TIMESTAMP });
      l.onDisconnect().remove();
    } else l.remove();
  }

  // ---- فرمان‌های میزبان ----
  async startGame() {
    if (!this.isHost()) throw err('not_host');
    if (this.status === 'playing') throw err('already');
    const seats = this.seats.slice();
    const up = {};
    const G = gameOf(this.game);
    for (let i = 0; i < G.seats; i++) {
      if (seats[i] && seats[i].vacated) { seats[i] = botSeat(seats); up['seats/' + i] = seats[i]; }
      else if (!seats[i] && G.fillBots) { seats[i] = botSeat(seats); up['seats/' + i] = seats[i]; }
    }
    if (seats.filter(Boolean).length < G.minPlayers) throw err('need_players');
    // همه‌ی بازیکنان باید ژتون کافی برای ورودی داشته باشند
    if (this.buyIn) {
      for (const st of seats) if (st && st.kind === 'human') {
        const c = (await db.ref('users/' + st.uid + '/wallet/chips').once('value')).val();
        if ((c == null ? START_CHIPS : c) < this.buyIn) { const e = err('not_enough_chips_of'); e.name2 = st.name; throw e; }
      }
    }
    for (let i = 0; i < G.seats; i++) if (seats[i] && seats[i].kind === 'human') up['seats/' + i + '/autoplay'] = false;
    Object.assign(up, { 'meta/status': 'playing', 'meta/matchId': newId(), secret: null, pub: null, actions: null, errors: null });
    if (this.runner) { this.runner.stop(); this.runner = null; }
    this.kots = 0; this.lastHandNo = 0;
    await this.ref.update(up);
    db.ref('lobby/' + this.code).remove();
    this.ref.child('chat').push({ sys: true, key: 'game_started', t: firebase.database.ServerValue.TIMESTAMP });
  }
}

// ---------- ساخت و پیوستن ----------
async function createRoomCode(opts) {
  for (let k = 0; k < 8; k++) {
    const code = Array.from({ length: 5 }, () => CODE_CHARS[rnd(CODE_CHARS.length)]).join('');
    const r = await db.ref('rooms/' + code + '/meta').transaction(cur => cur ? undefined : {
      host: me.uid, game: GAMES[opts.game] ? opts.game : 'hokm', stakes: STAKES[opts.stakes] ? opts.stakes : 'low', status: 'waiting', target: opts.target, isPublic: !!opts.isPublic, createdAt: firebase.database.ServerValue.TIMESTAMP,
    });
    if (r.committed) return code;
  }
  throw err('try_again');
}
async function openRoom(code) {
  if (room) { await room.leave(); room = null; }
  const meta = (await db.ref('rooms/' + code + '/meta').once('value')).val();
  if (!meta) throw err('room_not_found');
  const r = new OnlineRoom(code);
  r.meta = meta;
  room = r;
  await r.enter();
  // صبر برای رسیدن جایگاه‌ها
  await r.ref.child('seats').once('value').then(s => { r.seats = seatsArr(s.val(), r.nSeats); });
  await r.autoSeat();
  r.render();
  return r;
}
const needOnline = () => { if (!db) throw err('offline'); if (me.guest) throw err('login_required'); if (social.banned) throw err('banned'); };

// ---------- فرمان‌ها ----------
const handlers = {
  async profile({ name, avatar, photo }) {
    if (name !== undefined) me.name = clean(name) || me.name;
    if (AVATARS.includes(avatar)) { me.avatar = avatar; }
    if (photo !== undefined) {
      if (photo === null) me.photo = null;
      else if (typeof photo === 'string' && /^(data:image\/(jpeg|png|webp);base64,|https:\/\/)/.test(photo) && photo.length < 40000) me.photo = photo;
      else throw err('bad_photo');
    }
    if (me.guest) saveGuest();
    else {
      await db.ref('users/' + me.uid).update({ name: me.name, avatar: me.avatar, photo: me.photo || null });
      // اسم و عکس تازه در لیست دوستان دیگران هم عوض شود
      const up = {};
      Object.keys(social.friends || {}).forEach(fid => {
        const b = 'friends/' + fid + '/' + me.uid + '/';
        up[b + 'name'] = me.name; up[b + 'avatar'] = me.avatar; up[b + 'photo'] = me.photo || null;
      });
      if (Object.keys(up).length) db.ref().update(up).catch(e => console.warn(e.message));
    }
    if (room instanceof OnlineRoom) {
      const i = room.you();
      if (i >= 0) await room.ref.child('seats/' + i).update({ name: me.name, avatar: me.avatar, photo: me.photo || null });
    }
    if (room instanceof SoloRoom) { const s0 = room.runner.seats[0]; Object.assign(s0, { name: me.name, avatar: me.avatar, photo: me.photo || null }); room.changed(); }
    emit('profile', profileView());
    return profileView();
  },
  async create_room({ solo, isPublic, target, game, stakes }) {
    target = [3, 5, 7, 10].includes(+target) ? +target : 7;
    game = GAMES[game] ? game : 'hokm';
    if (solo) {
      if (room) { await room.leave(); }
      const r = new SoloRoom(target, game, stakes);
      await r.start();
      room = r; r.changed();
      return { code: 'SOLO' };
    }
    needOnline();
    if (game === 'poker' && (me.chips || 0) < (STAKES[stakes] || STAKES.low).buyIn) throw err('not_enough_chips');
    const code = await createRoomCode({ target, isPublic, game, stakes });
    await openRoom(code);
    return { code };
  },
  async join_room({ code }) { needOnline(); code = clean(code, 8).toUpperCase(); await openRoom(code); return { code }; },
  async quick_match({ game }) {
    needOnline();
    game = GAMES[game] ? game : 'hokm';
    const list = (await db.ref('lobby').orderByChild('t').limitToLast(20).once('value')).val() || {};
    for (const code of Object.keys(list).reverse()) {
      if ((list[code].game || 'hokm') !== game) continue;
      try { const r = await openRoom(code); if (r.you() >= 0) return { code }; } catch (e) { /* بعدی */ }
    }
    return handlers.create_room({ isPublic: true, target: 7, game });
  },
  async public_rooms() {
    if (!db || me.guest) return { rooms: [] };
    const list = (await db.ref('lobby').orderByChild('t').limitToLast(20).once('value')).val() || {};
    return { rooms: Object.keys(list).map(code => ({ code, game: list[code].game || 'hokm', stakes: list[code].stakes || null, players: list[code].names || [], free: list[code].free || 0 })) };
  },
  async leave_room() { if (room) { const r = room; room = null; await r.leave(); } return {}; },
  async take_seat({ seat }) { if (!(room instanceof OnlineRoom) || room.status !== 'waiting') throw err('bad_state'); await room.takeSeat(+seat); return {}; },
  async add_bot({ seat }) {
    if (!(room instanceof OnlineRoom) || !room.isHost()) throw err('not_host');
    const r = await room.ref.child('seats/' + seat).transaction(cur => cur ? undefined : botSeat(room.seats));
    if (!r.committed) throw err('seat_taken');
    return {};
  },
  async clear_seat({ seat }) {
    if (!(room instanceof OnlineRoom) || !room.isHost()) throw err('not_host');
    const s = room.seats[+seat]; if (s && s.uid === me.uid) throw err('self');
    await room.ref.child('seats/' + seat).remove(); return {};
  },
  async settings({ target, isPublic, stakes }) {
    if (!(room instanceof OnlineRoom) || !room.isHost()) throw err('not_host');
    const up = {};
    if ([3, 5, 7, 10].includes(+target)) up.target = +target;
    if (typeof isPublic === 'boolean') up.isPublic = isPublic;
    if (STAKES[stakes]) up.stakes = stakes;
    await room.ref.child('meta').update(up);
    setTimeout(() => room && room.updateLobby && room.updateLobby(), 300);
    return {};
  },
  async start() {
    if (room instanceof SoloRoom) { await room.start(); return {}; }
    if (!room) throw err('no_room');
    await room.startGame(); return {};
  },
  async back_to_lobby() {
    if (!(room instanceof OnlineRoom) || !room.isHost()) throw err('not_host');
    await room.ref.update({ 'meta/status': 'waiting', pub: null, secret: null });
    setTimeout(() => room && room.updateLobby && room.updateLobby(), 300);
    return {};
  },
  async poker({ move, amount }) { if (!room) throw err('no_room'); await room.act('poker', { move, amount }); return {}; },
  async choose_trump({ suit }) { if (!room) throw err('no_room'); await room.act('choose_trump', { suit }); return {}; },
  async play({ card }) { if (!room) throw err('no_room'); await room.act('play', { card }); return {}; },
  async autoplay({ value }) { if (!room) throw err('no_room'); await room.act('autoplay', { value: !!value }); return {}; },
  async chat({ text, emote }) {
    if (!room) throw err('no_room');
    const now = Date.now(); if (now - (handlers._lastChat || 0) < 700) throw err('slow'); handlers._lastChat = now;
    const m = { uid: me.uid || 'me', name: me.name, avatar: me.avatar };
    if (emote) m.emote = clean(emote, 8); else m.text = clean(text, 200);
    if (!m.text && !m.emote) throw err('empty');
    if (room instanceof SoloRoom) { m.seat = 0; m.t = now; emit('chat', m); return {}; }
    m.t = firebase.database.ServerValue.TIMESTAMP;
    await room.ref.child('chat').push(m); return {};
  },

  // ---- حساب کاربری ----
  async register({ name, email, password }) {
    if (!auth) throw err('offline');
    name = clean(name);
    if (!name) throw err('name_required');
    const cred = await auth.createUserWithEmailAndPassword(String(email).trim(), String(password));
    await cred.user.updateProfile({ displayName: name });
    await db.ref('users/' + cred.user.uid).update({ name, avatar: me.avatar, createdAt: firebase.database.ServerValue.TIMESTAMP, stats: { played: 0, won: 0, lost: 0, kots: 0, points: 0 } });
    return {};
  },
  async login({ email, password }) { if (!auth) throw err('offline'); await auth.signInWithEmailAndPassword(String(email).trim(), String(password)); return {}; },
  async google() {
    if (!auth) throw err('offline');
    const p = new firebase.auth.GoogleAuthProvider();
    try { await auth.signInWithPopup(p); }
    catch (e) { if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') await auth.signInWithRedirect(p); else throw e; }
    return {};
  },
  async reset_password({ email }) { if (!auth) throw err('offline'); await auth.sendPasswordResetEmail(String(email).trim()); return {}; },
  async logout() { if (room) await handlers.leave_room(); if (db && me.uid) await db.ref('status/' + me.uid).set({ online: false, t: firebase.database.ServerValue.TIMESTAMP }).catch(() => {}); if (auth) await auth.signOut(); return {}; },
  async guest() { me.guest = true; me.uid = null; guestProfile(); emit('ready', profileView()); return {}; },

  async leaderboard() {
    if (!db || me.guest) return { list: [] };
    const v = (await db.ref('users').orderByChild('stats/points').limitToLast(20).once('value')).val() || {};
    const list = Object.keys(v).map(uid => ({ uid, name: v[uid].name, avatar: v[uid].avatar, photo: v[uid].photo || null, stats: v[uid].stats || {}, chips: v[uid].wallet ? v[uid].wallet.chips || 0 : 0 }))
      .sort((a, b) => (b.stats.points || 0) - (a.stats.points || 0));
    return { list };
  },
  async history() {
    if (!db || me.guest) return { list: [] };
    const v = (await db.ref('history/' + me.uid).orderByChild('at').limitToLast(20).once('value')).val() || {};
    return { list: Object.values(v).sort((a, b) => (b.at || 0) - (a.at || 0)) };
  },
};

// ===================== دوستان، دعوت و مدیریت =====================
const social = { offs: [], friends: {}, status: {}, admin: false, adminsExist: true, banned: null };
function socialOff() { social.offs.forEach(f => f()); social.offs = []; social.friends = {}; social.status = {}; social.admin = false; social.banned = null; }
function sOn(ref, ev, fn) { ref.on(ev, fn, e => console.warn('social', e.message)); social.offs.push(() => ref.off(ev, fn)); }
const friendsView = () => Object.keys(social.friends).map(uid => {
  const f = social.friends[uid] || {}, st = social.status[uid] || {};
  return { uid, name: f.name, avatar: f.avatar, photo: f.photo || null, online: !!st.online, room: st.room || null, lastSeen: st.t || 0 };
}).sort((a, b) => (b.online - a.online) || String(a.name).localeCompare(String(b.name)));

async function ensureCode() {
  const ref = db.ref('users/' + me.uid + '/code');
  const cur = (await ref.once('value')).val();
  if (cur) { me.code = cur; return cur; }
  for (let k = 0; k < 10; k++) {
    const code = Array.from({ length: 6 }, () => CODE_CHARS[rnd(CODE_CHARS.length)]).join('');
    const r = await db.ref('codes/' + code).transaction(c => (c ? undefined : me.uid));
    if (r.committed) { await ref.set(code); me.code = code; return code; }
  }
  return null;
}
function setStatus(extra) {
  if (me.guest || !db) return;
  const ref = db.ref('status/' + me.uid);
  ref.onDisconnect().set({ online: false, t: firebase.database.ServerValue.TIMESTAMP });
  ref.set(Object.assign({ online: true, t: firebase.database.ServerValue.TIMESTAMP, room: (room instanceof OnlineRoom) ? room.code : null }, extra || {}));
}
async function startSocial() {
  socialOff();
  social.banned = (await db.ref('banned/' + me.uid).once('value')).val();
  if (social.banned) { emit('banned', social.banned); return; }
  await ensureCode().catch(e => console.warn('code', e.message));
  setStatus();
  const conn = db.ref('.info/connected');
  sOn(conn, 'value', s => { if (s.val()) setStatus(); });
  sOn(db.ref('banned/' + me.uid), 'value', s => { social.banned = s.val(); if (social.banned) emit('banned', social.banned); });
  // دوستان
  const watchStatus = uid => {
    if (social.status[uid] !== undefined) return;
    social.status[uid] = {};
    sOn(db.ref('status/' + uid), 'value', s => { social.status[uid] = s.val() || {}; emit('friends', friendsView()); });
  };
  sOn(db.ref('friends/' + me.uid), 'value', s => {
    social.friends = s.val() || {};
    Object.keys(social.friends).forEach(watchStatus);
    emit('friends', friendsView());
  });
  // دعوت‌های رسیده
  sOn(db.ref('invites/' + me.uid), 'child_added', s => {
    const inv = s.val(); if (!inv) return;
    if (!inv.t || Date.now() + serverOffset - inv.t > 5 * 60 * 1000) { s.ref.remove(); return; }
    if (room instanceof OnlineRoom && room.code === inv.room) { s.ref.remove(); return; }
    emit('invite', Object.assign({ from: s.key }, inv));
  });
  // مدیر
  sOn(db.ref('admins'), 'value', s => {
    const a = s.val() || {};
    social.adminsExist = Object.keys(a).length > 0;
    social.admin = a[me.uid] === true;
    emit('profile', profileView());
  });
}
const needAdmin = () => { if (!social.admin) throw err('not_admin'); };

Object.assign(handlers, {
  async friends() { if (me.guest || !db) return { list: [], code: null }; return { list: friendsView(), code: me.code || await ensureCode() }; },
  async add_friend({ code }) {
    needOnline();
    code = clean(code, 8).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const uid = (await db.ref('codes/' + code).once('value')).val();
    if (!uid) throw err('friend_not_found');
    if (uid === me.uid) throw err('friend_self');
    const u = (await db.ref('users/' + uid).once('value')).val() || {};
    const now = firebase.database.ServerValue.TIMESTAMP;
    await db.ref().update({
      ['friends/' + me.uid + '/' + uid]: { name: u.name || '?', avatar: u.avatar || '🙂', photo: u.photo || null, t: now },
      ['friends/' + uid + '/' + me.uid]: { name: me.name, avatar: me.avatar, photo: me.photo || null, t: now },
    });
    return { name: u.name };
  },
  async remove_friend({ uid }) {
    needOnline();
    await db.ref().update({ ['friends/' + me.uid + '/' + uid]: null, ['friends/' + uid + '/' + me.uid]: null });
    return {};
  },
  async invite({ uid }) {
    needOnline();
    if (!(room instanceof OnlineRoom)) throw err('no_room');
    await db.ref('invites/' + uid + '/' + me.uid).set({ name: me.name, avatar: me.avatar, photo: me.photo || null, room: room.code, game: room.game, t: firebase.database.ServerValue.TIMESTAMP });
    return {};
  },
  // دعوت یک‌ضربه‌ای: اگر میزِ این بازی را نداریم، می‌سازیم و بعد دعوت می‌فرستیم
  async invite_to({ uid, game, stakes }) {
    needOnline();
    game = GAMES[game] ? game : 'hokm';
    if (!(room instanceof OnlineRoom) || room.game !== game || room.status === 'playing') {
      await handlers.create_room({ game, stakes, isPublic: false, target: 7 });
    }
    await handlers.invite({ uid });
    return { code: room.code };
  },
  async answer_invite({ from, room: code, accept }) {
    needOnline();
    await db.ref('invites/' + me.uid + '/' + from).remove();
    if (accept) { await openRoom(String(code).toUpperCase()); return { code }; }
    return {};
  },

  // ---- کیف ژتون ----
  async daily_bonus() {
    const now = Date.now() + serverOffset;
    let wait = 0;
    const r = await walletTx(w => {
      if (now - (w.bonusAt || 0) < BONUS_GAP) { wait = BONUS_GAP - (now - (w.bonusAt || 0)); return; }
      w.chips = (w.chips || 0) + BONUS; w.bonusAt = now; return w;
    });
    if (!r.committed) { const e = err('bonus_wait'); e.name2 = Math.ceil(wait / 3600000); throw e; }
    return { chips: BONUS };
  },
  async admin_chips({ uid, delta }) {
    needAdmin();
    delta = Math.round(Number(delta) || 0);
    if (!delta) throw err('bad_amount');
    await db.ref('users/' + uid + '/wallet/chips').transaction(c => Math.max(0, (c == null ? START_CHIPS : c) + delta));
    return {};
  },

  // ---- مدیریت ----
  async claim_admin() {
    needOnline();
    if (social.adminsExist) throw err('not_admin');
    await db.ref('admins/' + me.uid).set(true);
    return {};
  },
  async admin_overview() {
    needAdmin();
    const [users, status, banned, rooms] = await Promise.all(['users', 'status', 'banned', 'rooms'].map(p => db.ref(p).once('value').then(s => s.val() || {})));
    const list = Object.keys(users).map(uid => {
      const u = users[uid] || {}, st = status[uid] || {};
      return { uid, name: u.name, avatar: u.avatar, photo: u.photo || null, code: u.code, chips: u.wallet ? u.wallet.chips || 0 : START_CHIPS, createdAt: u.createdAt || 0, stats: u.stats || {}, online: !!st.online, lastSeen: st.t || 0, banned: !!banned[uid], admin: uid === me.uid };
    }).sort((a, b) => (b.online - a.online) || (b.lastSeen - a.lastSeen));
    const roomList = Object.keys(rooms).map(code => {
      const r = rooms[code] || {}, m = r.meta || {}, seats = seatsArr(r.seats, 6), pres = r.presence || {};
      return { code, status: m.status || '?', createdAt: m.createdAt || 0, players: seats.filter(x => x && x.kind === 'human').map(x => x.name), online: Object.values(pres).filter(Boolean).length };
    }).sort((a, b) => (b.online - a.online) || (b.createdAt - a.createdAt));
    return {
      users: list, rooms: roomList,
      totals: { users: list.length, online: list.filter(u => u.online).length, games: list.reduce((a, u) => a + (u.stats.played || 0), 0), rooms: roomList.filter(r => r.online > 0).length },
    };
  },
  async admin_ban({ uid, reason }) { needAdmin(); if (uid === me.uid) throw err('self'); await db.ref('banned/' + uid).set({ reason: clean(reason, 80) || '-', by: me.uid, t: firebase.database.ServerValue.TIMESTAMP }); return {}; },
  async admin_unban({ uid }) { needAdmin(); await db.ref('banned/' + uid).remove(); return {}; },
  async admin_reset_stats({ uid }) {
    needAdmin();
    await db.ref().update({ ['users/' + uid + '/stats']: { played: 0, won: 0, lost: 0, kots: 0, points: 0 }, ['history/' + uid]: null });
    return {};
  },
  async admin_rename({ uid, name }) { needAdmin(); name = clean(name); if (!name) throw err('name_required'); await db.ref('users/' + uid + '/name').set(name); return {}; },
  async admin_close_room({ code }) {
    needAdmin();
    await db.ref().update({ ['rooms/' + code]: null, ['lobby/' + code]: null });
    return {};
  },
});

async function call(ev, data) {
  try {
    if (!handlers[ev]) throw err('unknown');
    const r = await handlers[ev](data || {});
    return Object.assign({ ok: true }, r);
  } catch (e) {
    const code = e.code || e.message || 'error';
    return { ok: false, error: String(code).replace(/^auth\//, 'auth_').replace(/-/g, '_'), detail: e.name2 || null };
  }
}

// ---------- راه‌اندازی ----------
function boot() {
  guestProfile();
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
    if (document.hidden && room instanceof OnlineRoom) room.handOffIfHidden();
  });
  if (!hasFirebase()) { emit('ready', profileView()); return; }
  try { initFirebase(); } catch (e) { console.error(e); emit('ready', profileView()); return; }
  auth.onAuthStateChanged(async user => {
    if (room instanceof OnlineRoom) { const r = room; room = null; r.close(); }
    if (!user) { socialOff(); me.uid = null; me.guest = true; me.stats = null; me.code = null; emit('signed_out', profileView()); return; }
    try {
      const u = await loadUser(user);
      await startSocial();
      emit('ready', profileView());
      if (social.banned) return;
      // برگشت خودکار به اتاقی که در آن بودیم
      const params = new URLSearchParams(location.search);
      const invite = params.get('room');
      if (invite) { history.replaceState(null, '', location.pathname); await openRoom(invite.toUpperCase()); }
      else if (u.room) { try { await openRoom(u.room); } catch (e) { db.ref('users/' + me.uid + '/room').remove(); } }
    } catch (e) { console.error(e); emit('error', { error: e.code || e.message }); }
  });
}

window.Platform = {
  call, on: (ev, f) => { (listeners[ev] = listeners[ev] || []).push(f); }, boot, me: profileView, AVATARS,
  hasOnline: hasFirebase,
};
})();
