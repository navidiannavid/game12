// اجرای میز پوکر: نوبت‌ها، ربات‌ها، تایمر — همان رابطِ Runner حکم
(function (root) {
'use strict';
const isNode = typeof module !== 'undefined' && module.exports;
const E = isNode ? require('./poker-engine.js') : root.PokerEngine;
const BOT = isNode ? require('./poker-bot.js') : root.PokerBot;
const { PokerGame } = E;
const TURN_SECONDS = 25;
const rnd = n => Math.floor(Math.random() * n);

class PokerRunner {
  constructor(opts) {
    this.seats = opts.seats; // آرایه‌ی ۶تایی؛ جای خالی = null
    this.now = opts.now || (() => Date.now());
    this.onChange = opts.onChange || (() => {});
    this.timers = opts.timers || { set: (f, ms) => setTimeout(f, ms), clear: t => clearTimeout(t) };
    this.engine = null; this.timer = null; this.deadline = null; this.nextAt = null; this.stopped = false;
    this.stack = opts.stack || 1000;
    this.scale = opts.scale || 1;
  }
  start() {
    for (const s of this.seats) if (s && s.kind === 'human') { s.missed = 0; s.autoplay = false; }
    this.engine = new PokerGame({ seats: this.seats.length, stack: this.stack, scale: this.scale });
    this.engine.startMatch(this.seats.map(s => !!s));
    this.changed();
  }
  restore(json, deadline) { this.engine = PokerGame.fromJSON(json); this.deadline = deadline || null; this.changed(true); }
  stop() { this.stopped = true; this.timers.clear(this.timer); this.timer = null; }
  seatOfUid(uid) { return this.seats.findIndex(s => s && s.kind === 'human' && s.uid === uid); }

  act(seat, type, data) {
    const g = this.engine;
    if (!g) throw new Error('no_game');
    if (seat < 0) throw new Error('no_seat');
    const s = this.seats[seat];
    if (type === 'autoplay') { s.autoplay = !!data.value; s.missed = 0; this.changed(); return; }
    if (type !== 'poker') throw new Error('bad_action');
    g.act(seat, data.move, data.amount);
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
  changed(keepDeadline) { if (this.stopped) return; this.schedule(keepDeadline); this.onChange(); }

  schedule(keepDeadline) {
    this.timers.clear(this.timer); this.timer = null;
    const prev = this.deadline;
    this.deadline = null; this.nextAt = null;
    const g = this.engine;
    if (!g || this.stopped) return;
    const later = (ms, fn) => {
      this.nextAt = this.now() + Math.max(0, ms);
      this.timer = this.timers.set(() => { this.timer = null; try { fn(); } catch (e) { console.error(e); } this.changed(); }, Math.max(0, ms));
    };
    switch (g.phase) {
      case 'between': return later(700, () => g.startHand());
      case 'street_done': return later(g.runout ? 1500 : 900, () => g.nextStreet());
      case 'hand_over': return later(g.result && g.result.uncontested ? 2600 : 5200, () => { g.runout = false; g.startHand(); });
      case 'match_over': return;
    }
    if (g.phase !== 'betting') return;
    const seat = g.toAct;
    const s = this.seats[seat];
    const auto = () => this.botMove(seat);
    if (!s || s.kind === 'bot') return later(650 + rnd(900), auto);
    if (!s.connected || s.autoplay) return later(900, () => this.passiveMove(seat));
    this.deadline = keepDeadline && prev ? prev : this.now() + TURN_SECONDS * 1000;
    later(this.deadline - this.now(), () => {
      s.missed = (s.missed || 0) + 1;
      if (s.missed >= 2) s.autoplay = true;
      this.passiveMove(seat);
    });
  }
  botMove(seat) {
    const g = this.engine;
    if (g.phase !== 'betting' || g.toAct !== seat) return;
    const a = BOT.chooseAction(g, seat);
    try { g.act(seat, a.type, a.amount); } catch (e) { this.passiveMove(seat); }
  }
  // بازیکنِ غایب: اگر بشود «چک» وگرنه «فولد»
  passiveMove(seat) {
    const g = this.engine;
    if (g.phase !== 'betting' || g.toAct !== seat) return;
    const L = g.legal(seat);
    g.act(seat, L && L.canCheck ? 'check' : 'fold');
  }
  publicView() {
    const g = this.engine; if (!g) return null;
    const v = g.viewFor(-1);
    delete v.hole; delete v.legal;
    v.actLegal = g.phase === 'betting' && g.toAct != null ? g.legal(g.toAct) : null;
    v.deadline = this.deadline;
    return JSON.parse(JSON.stringify(v));
  }
  handOf(seat) { return this.engine && this.engine.seats[seat] ? this.engine.seats[seat].hole.slice() : []; }
}

const api = { PokerRunner, TURN_SECONDS };
if (isNode) module.exports = api; else root.PokerRunnerLib = api;
})(typeof self !== 'undefined' ? self : this);
