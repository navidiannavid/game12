'use strict';
const { PokerGame, bestHand, CAT } = require('../docs/js/poker-engine.js');
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); };
const C = s => s.split(' ').map(x => ({ r: { A: 14, K: 13, Q: 12, J: 11, T: 10 }[x[0]] || +x[0], s: x[1], id: x[1] + x[0] }));
// ---- ارزیابی دست ----
const cat = s => bestHand(C(s)).cat;
assert(cat('AS KS QS JS TS 2H 3D') === 'straight_flush', 'royal');
assert(cat('AS 2D 3C 4H 5S 9H KD') === 'straight', 'wheel');
assert(cat('AS AD AC 4H 4S 9H KD') === 'full_house', 'fh');
assert(cat('2S 2D 2C 2H 5S 9H KD') === 'quads', 'quads');
assert(cat('2S 7S 9S JS 5S 9H KD') === 'flush', 'flush');
assert(cat('2S 2D 9C 9H 5S 5H KD') === 'two_pair', '2p');
assert(bestHand(C('AS 2D 3C 4H 5S 9H KD')).score < bestHand(C('2S 3D 4C 5H 6S 9H KD')).score, 'wheel < 6-high');
assert(bestHand(C('AS AD KC 4H 7S 9H 2D')).score > bestHand(C('AS AD QC 4H 7S 9H 2D')).score, 'kicker');
assert(bestHand(C('9S 9D 5C 5H KS 2H 3D')).score === bestHand(C('9C 9H 5S 5D KD 2C 3H')).score, 'tie');
console.log('✓ ارزیابی دست');

// ---- پات فرعی دقیق ----
{
  const g = new PokerGame({ seats: 3, stack: 1000 }); g.startMatch();
  g.seats[0].stack = 100; g.seats[1].stack = 500; g.seats[2].stack = 1000;
  g.button = 2; g.handNo = 0; g.startHand(); // دیلر 0, sb 1, bb 2
  assert(g.button === 0 && g.sbSeat === 1 && g.bbSeat === 2, 'positions ' + [g.button, g.sbSeat, g.bbSeat]);
  // مرتب‌سازی کارت‌ها: 0 بهترین، 1 دوم، 2 بدترین
  g.seats[0].hole = C('AS AD'); g.seats[1].hole = C('KS KD'); g.seats[2].hole = C('2C 7H');
  g.deck = C('3H 4D 8C 9S JH QD 2S 6C 5H TS JD QC').concat(g.deck.filter(c => !['AS','AD','KS','KD','2C','7H'].includes(c.s + c.r)));
  // میز: هیچ کمکی به کسی نکند
  g.act(0, 'allin'); g.act(1, 'allin'); g.act(2, 'call');
  let guard = 0; while (g.phase === 'street_done' && guard++ < 10) g.nextStreet();
  assert(g.phase === 'hand_over', 'hand over ' + g.phase);
  const tot = g.seats.reduce((a, s) => a + s.stack, 0);
  assert(tot === 1600, 'conservation ' + tot);
  const r = g.result;
  console.log('  پات‌ها:', r.pots.map(p => p.amount + '→' + p.winners).join(' | '), ' میز:', g.board.map(c => c.id).join(' '));
}
// ---- شبیه‌سازی تصادفی گسترده ----
let hands = 0, matches = 0, sidepots = 0, splits = 0;
for (let m = 0; m < 3000; m++) {
  const n = 2 + (m % 5);
  const g = new PokerGame({ seats: 6, stack: 1000 });
  const active = [0, 1, 2, 3, 4, 5].map(i => i < n);
  g.startMatch(active);
  const total = n * 1000;
  let steps = 0;
  while (g.phase !== 'match_over') {
    if (++steps > 200000) throw new Error('infinite');
    if (g.phase === 'between' || g.phase === 'hand_over') {
      if (g.result) { if (g.result.pots.length > 1) sidepots++; if (g.result.pots.some(p => p.winners.length > 1)) splits++; }
      g.startHand(); if (g.phase !== 'match_over') hands++; continue;
    }
    if (g.phase === 'street_done') { g.nextStreet(); continue; }
    assert(g.phase === 'betting', 'phase ' + g.phase);
    const i = g.toAct; const L = g.legal(i); assert(L, 'legal for toAct ' + i);
    assert(!g.seats[i].folded && !g.seats[i].allIn && !g.seats[i].out, 'acting seat valid');
    const x = Math.random();
    if (x < 0.12 && !L.canCheck) g.act(i, 'fold');
    else if (x < 0.55) g.act(i, L.canCheck ? 'check' : 'call');
    else if (x < 0.9 && L.canRaise) g.act(i, 'raise', L.minRaiseTo + Math.floor(Math.random() * (L.maxRaiseTo - L.minRaiseTo + 1) * (Math.random() < .5 ? .2 : 1)));
    else if (L.canRaise) g.act(i, 'allin');
    else g.act(i, L.canCheck ? 'check' : 'call');
    const sum = g.seats.reduce((a, s) => a + s.stack + s.total, 0);
    if (g.phase !== 'hand_over') assert(sum === total, 'chips ' + sum + ' vs ' + total);
    assert(g.seats.every(s => s.stack >= 0), 'neg stack');
    // ذخیره و بازیابی
    if (Math.random() < 0.01) { const h = PokerGame.fromJSON(JSON.parse(JSON.stringify(g))); Object.assign(g, h); }
  }
  const fin = g.seats.reduce((a, s) => a + s.stack, 0);
  assert(fin === total, 'final chips ' + fin);
  assert(g.seats[g.matchWinner].stack === total, 'winner has all');
  matches++;
}
console.log(`✓ ${matches} مسابقه، ${hands} دست، ${sidepots} پات فرعی، ${splits} تقسیم پات — ژتون‌ها همیشه درست`);
