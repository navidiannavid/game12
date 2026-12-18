// موتور پوکر تگزاس هولدم (بدون محدودیت) — قوانین کامل، پات فرعی، ارزیابی دست
(function (root) {
'use strict';

const randInt = n => {
  const c = (typeof globalThis !== 'undefined' && globalThis.crypto) || null;
  if (c && c.getRandomValues) { const a = new Uint32Array(1); c.getRandomValues(a); return a[0] % n; }
  return Math.floor(Math.random() * n);
};
const SUITS = ['S', 'H', 'D', 'C'];
const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
function makeDeck() { const d = []; for (const s of SUITS) for (const r of RANKS) d.push({ s, r, id: s + r }); return d; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- ارزیابی دست ----------
// خروجی: عدد قابل مقایسه (بزرگ‌تر = بهتر)؛ دسته‌ها: 8 استریت فلاش ... 0 کارت بالا
const CAT = ['high', 'pair', 'two_pair', 'trips', 'straight', 'flush', 'full_house', 'quads', 'straight_flush'];
function score5(cs) {
  const rs = cs.map(c => c.r).sort((a, b) => b - a);
  const flush = cs.every(c => c.s === cs[0].s);
  let straightHigh = 0;
  const uniq = [...new Set(rs)];
  if (uniq.length === 5) {
    if (rs[0] - rs[4] === 4) straightHigh = rs[0];
    else if (rs[0] === 14 && rs[1] === 5) straightHigh = 5; // A-2-3-4-5
  }
  const cnt = {}; for (const r of rs) cnt[r] = (cnt[r] || 0) + 1;
  const groups = Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a] || b - a);
  const shape = groups.map(g => cnt[g]).join('');
  let cat, kick;
  if (straightHigh && flush) { cat = 8; kick = [straightHigh]; }
  else if (shape === '41') { cat = 7; kick = groups; }
  else if (shape === '32') { cat = 6; kick = groups; }
  else if (flush) { cat = 5; kick = rs; }
  else if (straightHigh) { cat = 4; kick = [straightHigh]; }
  else if (shape === '311') { cat = 3; kick = groups; }
  else if (shape === '221') { cat = 2; kick = groups; }
  else if (shape === '2111') { cat = 1; kick = groups; }
  else { cat = 0; kick = rs; }
  let v = cat;
  for (let i = 0; i < 5; i++) v = v * 15 + (kick[i] || 0);
  return v;
}
const COMBOS = (() => { const out = []; for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) { const idx = []; for (let i = 0; i < 7; i++) if (i !== a && i !== b) idx.push(i); out.push(idx); } return out; })();
// بهترین ۵ کارت از بین ۵ تا ۷ کارت
function bestHand(cards) {
  if (cards.length < 5) return null;
  let best = -1, bestCards = null;
  if (cards.length === 5) return { score: score5(cards), cards: cards.slice(), cat: CAT[Math.floor(score5(cards) / 759375)] };
  const n = cards.length;
  const combos = n === 7 ? COMBOS : (() => { const o = []; for (let a = 0; a < 6; a++) { const idx = []; for (let i = 0; i < 6; i++) if (i !== a) idx.push(i); o.push(idx); } return o; })();
  for (const idx of combos) {
    const cs = idx.map(i => cards[i]);
    const v = score5(cs);
    if (v > best) { best = v; bestCards = cs; }
  }
  return { score: best, cards: bestCards, cat: CAT[Math.floor(best / 759375)] }; // 15^5
}

// ---------- جدول افزایش بلایند ----------
const LEVELS = [[10, 20], [15, 30], [25, 50], [50, 100], [75, 150], [100, 200], [150, 300], [200, 400], [300, 600], [500, 1000], [800, 1600], [1000, 2000], [2000, 4000]];
const HANDS_PER_LEVEL = 8;

class PokerGame {
  constructor(opts = {}) {
    this.n = opts.seats || 6;
    this.startStack = opts.stack || 1000;
    this.handsPerLevel = opts.handsPerLevel || HANDS_PER_LEVEL;
    this.scale = opts.scale || 1; // ضریب بلایند برای میزهای گران‌تر
    this.seats = [];
    this.phase = 'idle';
    this.handNo = 0;
    this.button = -1;
    this.board = [];
    this.result = null;
    this.ranking = []; // ترتیب حذف شدن (اولین حذف‌شده اول)
    this.matchWinner = null;
  }

  // active: آرایه‌ای از true/false برای جایگاه‌های پر
  startMatch(active) {
    this.seats = [];
    for (let i = 0; i < this.n; i++) {
      const on = active ? !!active[i] : true;
      this.seats.push({ stack: on ? this.startStack : 0, out: !on, empty: !on, hole: [], bet: 0, total: 0, folded: false, allIn: false, inHand: false, acted: false, actedAt: 0, last: null });
    }
    this.handNo = 0; this.ranking = []; this.matchWinner = null;
    this.button = -1;
    this.phase = 'between';
    this.result = null;
  }

  get level() { return Math.min(LEVELS.length - 1, Math.floor(Math.max(0, this.handNo - 1) / this.handsPerLevel)); }
  get blinds() { const sc = this.scale || 1; return LEVELS[this.level].map(x => x * sc); }

  nextSeat(from, pred) {
    for (let k = 1; k <= this.n; k++) { const i = (from + k) % this.n; if (pred(this.seats[i], i)) return i; }
    return -1;
  }
  alive() { return this.seats.map((s, i) => i).filter(i => !this.seats[i].out); }

  startHand() {
    // حذف بازیکنانِ بدون ژتون
    for (let i = 0; i < this.n; i++) {
      const s = this.seats[i];
      if (!s.out && s.stack <= 0) { s.out = true; this.ranking.push(i); }
    }
    const alive = this.alive();
    if (alive.length <= 1) {
      this.phase = 'match_over';
      this.matchWinner = alive.length ? alive[0] : null;
      this.toAct = null;
      return;
    }
    this.handNo++;
    this.deck = shuffle(makeDeck());
    this.board = [];
    this.result = null;
    this.street = 0;
    for (const s of this.seats) {
      Object.assign(s, { hole: [], bet: 0, total: 0, folded: false, allIn: false, acted: false, actedAt: 0, inHand: !s.out, last: null });
    }
    this.button = this.nextSeat(this.button < 0 ? randInt(this.n) : this.button, s => !s.out);
    const [sb, bb] = this.blinds;
    if (alive.length === 2) { this.sbSeat = this.button; this.bbSeat = this.nextSeat(this.button, s => !s.out); }
    else { this.sbSeat = this.nextSeat(this.button, s => !s.out); this.bbSeat = this.nextSeat(this.sbSeat, s => !s.out); }
    this.post(this.sbSeat, sb, 'sb');
    this.post(this.bbSeat, bb, 'bb');
    // پخش دو کارت، از نفر بعد از دیلر
    for (let round = 0; round < 2; round++) {
      let i = this.button;
      for (let k = 0; k < alive.length; k++) { i = this.nextSeat(i, s => s.inHand); this.seats[i].hole.push(this.deck.pop()); }
    }
    this.currentBet = bb;
    this.minRaise = bb;
    this.fullRaiseAt = bb; // سطح شرطی که آخرین «افزایش کامل» در آن رخ داد
    this.lastAggressor = this.bbSeat;
    this.phase = 'betting';
    this.toAct = this.nextSeat(this.bbSeat, s => s.inHand && !s.folded && !s.allIn);
    this.checkRoundEnd();
  }

  post(i, amt, tag) {
    const s = this.seats[i];
    const a = Math.min(amt, s.stack);
    s.stack -= a; s.bet += a; s.total += a;
    if (s.stack === 0) s.allIn = true;
    s.last = { type: tag, amount: a };
  }

  pot() { return this.seats.reduce((a, s) => a + s.total, 0); }
  inHandSeats() { return this.seats.map((s, i) => i).filter(i => this.seats[i].inHand && !this.seats[i].folded); }

  // حرکت‌های مجاز برای بازیکن نوبت‌دار
  legal(i) {
    if (this.phase !== 'betting' || this.toAct !== i) return null;
    const s = this.seats[i];
    const toCall = Math.min(this.currentBet - s.bet, s.stack);
    const maxTo = s.bet + s.stack;
    // اجازه‌ی افزایش: اگر هنوز بازی نکرده یا بعد از حرکتش یک افزایش کامل شده
    const reopened = !s.acted || this.fullRaiseAt > s.actedAt;
    const othersCanAct = this.seats.some((o, j) => j !== i && o.inHand && !o.folded && !o.allIn);
    const canRaise = reopened && maxTo > this.currentBet && othersCanAct;
    const minTo = Math.min(maxTo, this.currentBet + this.minRaise);
    return { canCheck: toCall === 0, toCall, canRaise, minRaiseTo: minTo, maxRaiseTo: maxTo, currentBet: this.currentBet, bet: s.bet, stack: s.stack };
  }

  // type: fold | check | call | raise (amount = مقدار کل شرط این دور) | allin
  act(i, type, amount) {
    const L = this.legal(i);
    if (!L) throw new Error('not_your_turn');
    const s = this.seats[i];
    if (type === 'allin') {
      if (L.canRaise || s.bet + s.stack <= this.currentBet) type = s.bet + s.stack > this.currentBet ? 'raise' : 'call';
      else type = 'call';
      amount = s.bet + s.stack;
    }
    if (type === 'fold') {
      s.folded = true; s.last = { type: 'fold' };
    } else if (type === 'check') {
      if (!L.canCheck) throw new Error('cannot_check');
      s.last = { type: 'check' };
    } else if (type === 'call') {
      if (L.toCall === 0) { s.last = { type: 'check' }; }
      else {
        const a = L.toCall;
        s.stack -= a; s.bet += a; s.total += a;
        if (s.stack === 0) s.allIn = true;
        s.last = { type: s.allIn ? 'allin' : 'call', amount: s.bet };
      }
    } else if (type === 'raise') {
      if (!L.canRaise) throw new Error('cannot_raise');
      let to = Math.floor(Number(amount));
      if (!(to > 0)) throw new Error('bad_amount');
      to = Math.min(to, L.maxRaiseTo);
      if (to < L.minRaiseTo && to < L.maxRaiseTo) throw new Error('raise_too_small');
      const add = to - s.bet;
      s.stack -= add; s.bet = to; s.total += add;
      if (s.stack === 0) s.allIn = true;
      const raiseSize = to - this.currentBet;
      if (raiseSize >= this.minRaise) { this.minRaise = raiseSize; this.fullRaiseAt = to; }
      this.currentBet = Math.max(this.currentBet, to);
      this.lastAggressor = i;
      s.last = { type: s.allIn ? 'allin' : (L.currentBet > 0 ? 'raise' : 'bet'), amount: to };
    } else throw new Error('bad_action');
    s.acted = true; s.actedAt = this.currentBet;
    this.advance(i);
  }

  advance(from) {
    const live = this.inHandSeats();
    if (live.length === 1) return this.finishUncontested(live[0]);
    if (this.roundComplete()) return this.endRound();
    this.toAct = this.nextSeat(from, s => s.inHand && !s.folded && !s.allIn);
  }
  roundComplete() {
    const canAct = this.seats.filter(s => s.inHand && !s.folded && !s.allIn);
    if (canAct.length === 0) return true;
    if (canAct.length === 1 && canAct[0].bet >= this.currentBet) {
      // تنها بازیکنِ باقی‌مانده یا حرکت کرده یا کسی شرطی بالاتر ندارد
      const others = this.seats.filter(s => s.inHand && !s.folded && s !== canAct[0]);
      if (canAct[0].acted || others.every(o => o.bet <= canAct[0].bet)) return true;
    }
    return canAct.every(s => s.acted && s.bet === this.currentBet);
  }
  checkRoundEnd() {
    if (this.toAct === -1 || this.roundComplete()) this.endRound();
  }
  endRound() {
    for (const s of this.seats) { s.bet = 0; s.acted = false; s.actedAt = 0; }
    this.currentBet = 0; this.minRaise = this.blinds[1]; this.fullRaiseAt = 0;
    this.toAct = null;
    if (this.street === 3) return this.showdown();
    this.phase = 'street_done'; // مکث کوتاه قبل از کارت‌های بعدی
  }
  // کارت‌های بعدی میز
  nextStreet() {
    if (this.phase !== 'street_done') return;
    this.deck.pop(); // سوزاندن
    if (this.street === 0) this.board.push(this.deck.pop(), this.deck.pop(), this.deck.pop());
    else this.board.push(this.deck.pop());
    this.street++;
    for (const s of this.seats) if (s.inHand && !s.folded && !s.allIn) s.last = null;
    const canAct = this.seats.filter(s => s.inHand && !s.folded && !s.allIn);
    if (canAct.length <= 1) {
      // همه All-in هستند: بقیه‌ی کارت‌ها خودکار باز می‌شوند
      if (this.street === 3) return this.showdown();
      this.phase = 'street_done';
      this.runout = true;
      return;
    }
    this.phase = 'betting';
    this.toAct = this.nextSeat(this.button, s => s.inHand && !s.folded && !s.allIn);
  }

  finishUncontested(w) {
    const amount = this.pot();
    this.seats[w].stack += amount;
    this.result = { uncontested: true, pots: [{ amount, winners: [w], share: amount }], shown: {} };
    for (const s of this.seats) s.total = 0;
    this.toAct = null;
    this.phase = 'hand_over';
  }

  showdown() {
    while (this.board.length < 5) { this.deck.pop(); this.board.push(this.deck.pop()); }
    const live = this.inHandSeats();
    const evals = {};
    for (const i of live) evals[i] = bestHand(this.seats[i].hole.concat(this.board));
    // ساخت پات‌ها از روی مقدار کل شرط هر نفر
    const levels = [...new Set(this.seats.filter(s => s.total > 0).map(s => s.total))].sort((a, b) => a - b);
    const pots = [];
    let prev = 0;
    for (const lv of levels) {
      let amount = 0;
      for (const s of this.seats) amount += Math.max(0, Math.min(s.total, lv) - prev);
      const elig = live.filter(i => this.seats[i].total >= lv);
      if (amount > 0) {
        if (elig.length) pots.push({ amount, elig });
        else if (pots.length) pots[pots.length - 1].amount += amount;
      }
      prev = lv;
    }
    // ادغام پات‌هایی که بازیکنان واجد شرایطشان یکی است
    const merged = [];
    for (const p of pots) {
      const last = merged[merged.length - 1];
      if (last && last.elig.join() === p.elig.join()) last.amount += p.amount; else merged.push({ amount: p.amount, elig: p.elig.slice() });
    }
    const results = [];
    for (const p of merged) {
      const best = Math.max(...p.elig.map(i => evals[i].score));
      const winners = p.elig.filter(i => evals[i].score === best);
      const share = Math.floor(p.amount / winners.length);
      let rem = p.amount - share * winners.length;
      // ژتون اضافه به اولین برنده بعد از دیلر
      const order = winners.slice().sort((a, b) => ((a - this.button + this.n) % this.n) - ((b - this.button + this.n) % this.n));
      for (const w of order) { this.seats[w].stack += share + (rem > 0 ? 1 : 0); if (rem > 0) rem--; }
      results.push({ amount: p.amount, winners, share, elig: p.elig, cat: evals[winners[0]].cat, cards: evals[winners[0]].cards.map(c => c.id) });
    }
    const shown = {};
    for (const i of live) shown[i] = { hole: this.seats[i].hole.slice(), cat: evals[i].cat };
    this.result = { uncontested: false, pots: results, shown };
    for (const s of this.seats) s.total = 0;
    this.toAct = null;
    this.phase = 'hand_over';
  }

  // نمای عمومی (بدون کارت‌های بسته‌ی بازیکنان)
  viewFor(seat) {
    const showAll = this.phase === 'hand_over' && this.result && !this.result.uncontested;
    return {
      game: 'poker', phase: this.phase, street: this.street, handNo: this.handNo, level: this.level, blinds: this.blinds,
      button: this.button, sbSeat: this.sbSeat, bbSeat: this.bbSeat, toAct: this.phase === 'betting' ? this.toAct : null,
      board: this.board.slice(), pot: this.pot(), currentBet: this.currentBet || 0,
      seats: this.seats.map((s, i) => ({
        stack: s.stack, bet: s.bet, folded: s.folded, allIn: s.allIn, inHand: s.inHand, out: s.out, empty: !!s.empty,
        cards: s.inHand && !s.folded ? s.hole.length : 0, last: s.last,
        shown: showAll && this.result.shown[i] ? this.result.shown[i].hole : null,
      })),
      result: this.result, ranking: this.ranking.slice(), matchWinner: this.matchWinner,
      hole: seat != null && seat >= 0 && this.seats[seat] ? this.seats[seat].hole.slice() : [],
      legal: seat != null && seat >= 0 ? this.legal(seat) : null,
    };
  }
}
PokerGame.prototype.toJSON = function () { return Object.assign({}, this); };
// Firebase آرایه‌های خالی را حذف می‌کند؛ اینجا دوباره ساخته می‌شوند
PokerGame.fromJSON = function (o) {
  const g = new PokerGame(); Object.assign(g, JSON.parse(JSON.stringify(o)));
  const arr = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : []);
  g.board = arr(g.board); g.deck = arr(g.deck); g.ranking = arr(g.ranking);
  g.seats = arr(g.seats).map(s => Object.assign({ stack: 0, hole: [], bet: 0, total: 0, folded: false, allIn: false, inHand: false, out: true, acted: false, actedAt: 0, last: null }, s, { hole: arr(s && s.hole) }));
  while (g.seats.length < g.n) g.seats.push({ stack: 0, hole: [], bet: 0, total: 0, folded: false, allIn: false, inHand: false, out: true, empty: true, acted: false, actedAt: 0, last: null });
  return g;
};

const api = { PokerGame, bestHand, score5, makeDeck, shuffle, CAT, LEVELS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PokerEngine = api;
})(typeof self !== 'undefined' ? self : this);
