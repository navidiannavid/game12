// اجرای یک میز حکم: قوانین، نوبت‌ها، ربات‌ها و تایمر.
// در بازی تکی روی دستگاه خود بازیکن اجرا می‌شود و در بازی آنلاین روی دستگاه میزبان اتاق.
(function (root) {
'use strict';
const E = (typeof module !== 'undefined' && module.exports) ? require('./engine.js') : root.HokmEngine;
const BOT = (typeof module !== 'undefined' && module.exports) ? require('./bot.js') : root.HokmBot;
const { HokmGame } = E;

const TURN_SECONDS = 30;
const rnd = n => Math.floor(Math.random() * n);

class Runner {
  // opts: { seats, target, now(), onChange(), timers }
  constructor(opts) {
    this.seats = opts.seats;           // [{kind:'human'|'bot', uid, name, avatar, connected, autoplay, missed}]
    this.target = opts.target || 7;
    this.now = opts.now || (() => Date.now());
    this.onChange = opts.onChange || (() => {});
    this.timers = opts.timers || { set: (f, ms) => setTimeout(f, ms), clear: t => clearTimeout(t) };
    this.engine = null;
    this.timer = null;
    this.deadline = null;
    this.stopped = false;
  }

  start() {
    for (const s of this.seats) if (s.kind === 'human') { s.missed = 0; s.autoplay = false; }
    this.engine = new HokmGame({ target: this.target });
    this.engine.startMatch();
    this.changed();
  }

  // ادامه‌ی بازی ذخیره‌شده (وقتی میزبان عوض می‌شود)
  restore(engineJSON, deadline) {
    this.engine = HokmGame.fromJSON(engineJSON);
    this.deadline = deadline || null;
    this.changed(true);
  }

  stop() { this.stopped = true; this.timers.clear(this.timer); this.timer = null; }

  seatOfUid(uid) { return this.seats.findIndex(s => s && s.kind === 'human' && s.uid === uid); }

  // حرکت بازیکن انسانی
  act(seat, type, data) {
    const g = this.engine;
    if (!g) throw new Error('no_game');
    if (seat < 0) throw new Error('no_seat');
    const s = this.seats[seat];
    if (type === 'choose_trump') g.chooseTrump(seat, data.suit);
    else if (type === 'play') g.play(seat, String(data.card));
    else if (type === 'autoplay') { s.autoplay = !!data.value; s.missed = 0; this.changed(); return; }
    else throw new Error('bad_action');
    s.missed = 0;
    this.changed();
  }

  setConnected(seat, connected) {
    const s = this.seats[seat];
    if (!s || s.kind !== 'human' || s.connected === connected) return;
    s.connected = connected;
    if (connected) { s.autoplay = false; s.missed = 0; }
    this.changed();
  }

  changed(keepDeadline) {
    if (this.stopped) return;
    this.schedule(keepDeadline);
    this.onChange();
  }

  schedule(keepDeadline) {
    this.timers.clear(this.timer); this.timer = null;
    const prevDeadline = this.deadline;
    this.deadline = null;
    this.nextAt = null;
    const g = this.engine;
    if (!g || this.stopped) return;
    const later = (ms, fn) => {
      this.nextAt = this.now() + Math.max(0, ms);
      this.timer = this.timers.set(() => {
        this.timer = null;
        try { fn(); } catch (e) { console.error(e); }
        this.changed();
      }, Math.max(0, ms));
    };
    switch (g.phase) {
      case 'pick_hakem': return later(Math.min(2200 + (g.hakemReveal ? g.hakemReveal.length : 0) * 160, 7000), () => g.startHand());
      case 'trick_done': return later(1400, () => g.collectTrick());
      case 'hand_over': return later(3800, () => g.startHand());
      case 'match_over': return;
    }
    const seat = g.phase === 'choose_trump' ? g.hakem : g.turn;
    const s = this.seats[seat];
    const auto = () => this.botMove(seat);
    if (!s || s.kind === 'bot') return later(g.phase === 'choose_trump' ? 1400 : 650 + rnd(700), auto);
    if (!s.connected || s.autoplay) return later(1200, auto);
    this.deadline = keepDeadline && prevDeadline ? prevDeadline : this.now() + TURN_SECONDS * 1000;
    later(this.deadline - this.now(), () => {
      s.missed = (s.missed || 0) + 1;
      if (s.missed >= 2) s.autoplay = true;
      auto();
    });
  }

  botMove(seat) {
    const g = this.engine;
    if (g.phase === 'choose_trump' && g.hakem === seat) g.chooseTrump(seat, BOT.chooseTrump(g.hands[seat]));
    else if (g.phase === 'play' && g.turn === seat) g.play(seat, BOT.chooseCard(g, seat));
  }

  // نمای عمومی بازی، بدون کارت‌های دست کسی
  publicView() {
    const g = this.engine;
    if (!g) return null;
    const v = g.viewFor(-1);
    delete v.hand; delete v.legal;
    v.deadline = this.deadline;
    return JSON.parse(JSON.stringify(v));
  }
  handOf(seat) { return this.engine ? this.engine.hands[seat].slice() : []; }
}

// کارت‌های مجاز، فقط از روی اطلاعاتی که بازیکن می‌بیند
function legalFor(pub, hand, seat) {
  if (!pub || pub.phase !== 'play' || pub.turn !== seat) return [];
  if (!pub.trick || !pub.trick.length) return hand.map(c => c.id);
  const led = pub.trick[0].card.s;
  const f = hand.filter(c => c.s === led);
  return (f.length ? f : hand).map(c => c.id);
}

const api = { Runner, legalFor, TURN_SECONDS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HokmRunner = api;
})(typeof self !== 'undefined' ? self : this);
