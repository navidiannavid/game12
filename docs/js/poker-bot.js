// ربات پوکر: شانس برد با شبیه‌سازی مونت‌کارلو + نسبت پات + کمی بلوف
(function (root) {
'use strict';
const E = (typeof module !== 'undefined' && module.exports) ? require('./poker-engine.js') : root.PokerEngine;
const { bestHand, makeDeck } = E;

function equity(hole, board, nOpp, iters = 220) {
  if (nOpp < 1) return 1;
  const used = new Set(hole.concat(board).map(c => c.id));
  const rest = makeDeck().filter(c => !used.has(c.id));
  let win = 0;
  for (let it = 0; it < iters; it++) {
    // بُر جزئی
    const need = nOpp * 2 + (5 - board.length);
    for (let k = 0; k < need; k++) { const j = k + Math.floor(Math.random() * (rest.length - k)); const t = rest[k]; rest[k] = rest[j]; rest[j] = t; }
    let p = 0;
    const b = board.concat(rest.slice(nOpp * 2, need));
    const mine = bestHand(hole.concat(b)).score;
    let best = 0, tie = 1, lost = false;
    for (let o = 0; o < nOpp; o++) {
      const s = bestHand([rest[p++], rest[p++]].concat(b)).score;
      if (s > mine) { lost = true; break; }
      if (s === mine) tie++;
      if (s > best) best = s;
    }
    if (!lost) win += 1 / tie;
  }
  return win / iters;
}

// شخصیت هر ربات کمی فرق دارد (بر اساس شماره‌ی جایگاه)
function chooseAction(g, seat) {
  const L = g.legal(seat);
  if (!L) return null;
  const s = g.seats[seat];
  const live = g.seats.filter(x => x.inHand && !x.folded).length;
  const nOpp = Math.max(1, live - 1);
  const eq = equity(s.hole, g.board, nOpp, g.board.length ? 260 : 200);
  const pot = g.pot();
  const toCall = L.toCall;
  const potOdds = toCall / (pot + toCall || 1);
  const aggr = [0.9, 1.1, 1.0, 1.25, 0.8, 1.05][seat % 6];
  const fair = 1 / (nOpp + 1); // سهم «معمولی» از پات
  const strength = eq / fair; // >1 یعنی بهتر از میانگین
  const bb = g.blinds[1];
  const raiseTo = mult => {
    const target = Math.round((g.currentBet + Math.max(L.minRaiseTo - g.currentBet, (pot + toCall) * mult)) / 5) * 5;
    return Math.max(L.minRaiseTo, Math.min(L.maxRaiseTo, target));
  };
  const r = Math.random();

  // دست خیلی قوی
  if (strength > 1.9 * aggr || eq > 0.8) {
    if (L.canRaise) {
      if (L.maxRaiseTo <= L.minRaiseTo * 1.2 || (eq > 0.85 && r < 0.3)) return { type: 'allin' };
      return { type: 'raise', amount: raiseTo(0.6 + r * 0.6) };
    }
    return { type: L.canCheck ? 'check' : 'call' };
  }
  // دست خوب
  if (strength > 1.3 * aggr) {
    if (L.canRaise && (toCall === 0 ? r < 0.6 : r < 0.3)) return { type: 'raise', amount: raiseTo(0.45 + r * 0.3) };
    if (toCall === 0) return { type: 'check' };
    if (eq > potOdds * 0.9 || toCall <= bb) return { type: 'call' };
    return { type: 'fold' };
  }
  // دست متوسط یا ضعیف
  if (toCall === 0) {
    if (L.canRaise && r < 0.08 * aggr) return { type: 'raise', amount: raiseTo(0.5) }; // بلوف
    return { type: 'check' };
  }
  if (eq > potOdds + 0.05 || (toCall <= bb && eq > potOdds * 0.7)) return { type: 'call' };
  return { type: 'fold' };
}

const api = { chooseAction, equity };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PokerBot = api;
})(typeof self !== 'undefined' ? self : this);
