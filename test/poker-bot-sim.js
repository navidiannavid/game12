'use strict';
const { PokerGame } = require('../docs/js/poker-engine.js');
const bot = require('../docs/js/poker-bot.js');
const { PokerRunner } = require('../docs/js/poker-runner.js');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); };
// ربات‌ها در برابر بازیکن تصادفی
let botWins = 0, N = 60, t0 = Date.now(), decisions = 0;
for (let m = 0; m < N; m++) {
  const g = new PokerGame({ seats: 6, stack: 1000 }); g.startMatch();
  while (g.phase !== 'match_over') {
    if (g.phase === 'between' || g.phase === 'hand_over') { g.startHand(); continue; }
    if (g.phase === 'street_done') { g.nextStreet(); continue; }
    const i = g.toAct;
    if (i % 2 === 0) { const a = bot.chooseAction(g, i); g.act(i, a.type, a.amount); decisions++; }
    else { const L = g.legal(i); const x = Math.random(); if (x < .25 && !L.canCheck) g.act(i, 'fold'); else if (x < .75 || !L.canRaise) g.act(i, L.canCheck ? 'check' : 'call'); else g.act(i, 'raise', L.minRaiseTo); }
  }
  if (g.matchWinner % 2 === 0) botWins++;
}
const ms = (Date.now() - t0) / decisions;
console.log(`✓ ربات‌ها ${Math.round(100 * botWins / N)}٪ مسابقه‌ها را در برابر بازیکن تصادفی بردند؛ هر تصمیم ${ms.toFixed(1)} میلی‌ثانیه`);
assert(botWins / N > 0.6, 'bots should beat random');
// Runner با تایمر سریع
(async () => {
  const seats = [{ kind: 'human', uid: 'me', connected: true }, { kind: 'bot' }, null, { kind: 'bot' }, { kind: 'bot' }, null];
  let changes = 0;
  const r = new PokerRunner({ seats, timers: { set: (f, ms) => setTimeout(f, ms / 200), clear: clearTimeout }, onChange: () => changes++ });
  r.start();
  const iv = setInterval(() => {
    const g = r.engine;
    if (g.phase === 'betting' && g.toAct === 0) { const L = g.legal(0); r.act(0, 'poker', { move: L.canCheck ? 'check' : 'call' }); }
  }, 2);
  const t = Date.now();
  while (r.engine.phase !== 'match_over' && Date.now() - t < 120000) await new Promise(x => setTimeout(x, 20));
  clearInterval(iv);
  assert(r.engine.phase === 'match_over', 'runner finished');
  const pv = r.publicView();
  assert(pv.seats[2].empty && pv.seats[5].empty, 'empty seats');
  assert(!JSON.stringify(pv.seats).includes('"hole"') && !('hole' in pv), 'no hole in public view');
  console.log('✓ اجرای کامل میز با ربات‌ها، برنده: جایگاه', pv.matchWinner, ' دست‌ها:', pv.handNo, ' به‌روزرسانی:', changes);
})();
