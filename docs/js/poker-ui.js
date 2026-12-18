/* میز پوکر تگزاس هولدم */
(() => {
'use strict';
const D = window.DH;
const { S, $, t, esc, act, cardHTML, avHTML, sfx, toast, openOverlay, closeOverlay } = D;

const TXT = {
  fa: {
    blinds: 'بلایند', level: 'سطح', hand_no: 'دست', pot: 'پات', side_pot: 'پات فرعی', main_pot: 'پات اصلی',
    fold: 'فولد', check: 'چک', call: 'کال', bet: 'بت', raise: 'رِیز', allin: 'آل‌این', sb: 'بلایند کوچک', bb: 'بلایند بزرگ',
    raise_to: 'رِیز تا', bet_to: 'بت', min: 'حداقل', half: '½ پات', three_q: '¾ پات', full: 'پات', back: 'برگشت',
    pre_checkfold: 'چک/فولد', pre_callany: 'کال هر مقدار', pre_check: 'چک',
    your_hand: 'دست شما', wins: '{name} برد', wins_with: '{name} با {hand} برد', split: 'پات تقسیم شد',
    busted: 'باخت', sitting: 'نشسته', next_level: 'افزایش بلایند در {n} دست',
    winner_title: 'برنده‌ی میز', place: 'نفر {n}', you: 'شما', your_turn: 'نوبت شما',
    rematch: 'یک دور دیگر', back_room: 'برگشت به اتاق', leave: 'خروج', out_title: 'ژتون‌های شما تمام شد',
    out_sub: 'می‌توانید بازی بقیه را تماشا کنید.',
    cats: { high: 'کارت بالا', pair: 'یک جفت', two_pair: 'دو جفت', trips: 'سه‌تایی', straight: 'استریت', flush: 'فلاش', full_house: 'فول هاوس', quads: 'چهارتایی', straight_flush: 'استریت فلاش', royal: 'رویال فلاش' },
  },
  en: {
    blinds: 'Blinds', level: 'Level', hand_no: 'Hand', pot: 'Pot', side_pot: 'Side pot', main_pot: 'Main pot',
    fold: 'Fold', check: 'Check', call: 'Call', bet: 'Bet', raise: 'Raise', allin: 'All-in', sb: 'Small blind', bb: 'Big blind',
    raise_to: 'Raise to', bet_to: 'Bet', min: 'Min', half: '½ Pot', three_q: '¾ Pot', full: 'Pot', back: 'Back',
    pre_checkfold: 'Check/Fold', pre_callany: 'Call any', pre_check: 'Check',
    your_hand: 'Your hand', wins: '{name} wins', wins_with: '{name} wins with {hand}', split: 'Split pot',
    busted: 'Out', sitting: 'Sitting', next_level: 'Blinds up in {n} hands',
    winner_title: 'Table winner', place: '#{n}', you: 'You', your_turn: 'Your turn',
    rematch: 'Play again', back_room: 'Back to room', leave: 'Leave', out_title: 'You are out of chips',
    out_sub: 'You can keep watching the table.',
    cats: { high: 'High card', pair: 'One pair', two_pair: 'Two pair', trips: 'Three of a kind', straight: 'Straight', flush: 'Flush', full_house: 'Full house', quads: 'Four of a kind', straight_flush: 'Straight flush', royal: 'Royal flush' },
  },
};
const T = (k, p = {}) => { let s = TXT.en[k] ?? k; for (const [a, b] of Object.entries(p)) s = s.replace('{' + a + '}', b); return s; };
const catName = (cat, cards) => {
  const c = TXT.en.cats;
  if (cat === 'straight_flush' && cards && cards.some(id => /14$/.test(id)) && cards.some(id => /13$/.test(id))) return c.royal;
  return c[cat] || cat;
};
const fmt = n => Number(n || 0).toLocaleString('en-US');
const chip = n => `<span class="chip-ic" aria-hidden="true"></span>${fmt(n)}`;
// ستون ژتون‌های رنگی بر اساس مقدار (مثل ژتون‌های واقعی کازینو)
const DENOMS = [[10000, 'c10k'], [1000, 'c1k'], [500, 'c500'], [100, 'c100'], [25, 'c25'], [5, 'c5'], [1, 'c1']];
function chipStack(amount, max = 7) {
  let left = Math.max(0, Math.round(amount)), discs = [];
  for (const [v, cls] of DENOMS) { let n = Math.floor(left / v); left -= n * v; while (n-- > 0 && discs.length < 40) discs.push(cls); }
  // ستون‌های کوتاه: حداکثر چند ژتون در هر ستون، حداکثر ۳ ستون
  const cols = [];
  for (const d of discs) { let c = cols[cols.length - 1]; if (!c || c.length >= max || c[0] !== d && c.length >= 3) { if (cols.length >= 3) { cols[cols.length - 1].push(d); continue; } c = []; cols.push(c); } c.push(d); }
  return `<span class="chips">${cols.map(c => `<span class="col">${c.slice(0, max).map((d, i) => `<i class="disc ${d}" style="--i:${i}"></i>`).join('')}</span>`).join('')}</span>`;
}
const betHTML = (n, cls = '') => `<span class="betbox ${cls}">${chipStack(n)}<b>${fmt(n)}</b></span>`;
const E = window.PokerEngine;

let pre = null;      // پیش‌حرکت: checkfold | callany | check
let raiseOpen = false, raiseVal = 0;
let lastKey = '';

function seatName(st, i) { const s = st.seats[i]; return s ? (st.you === i ? T('you') : s.name) : ''; }
const relN = i => { const st = S.st; const n = 6; const you = st.you >= 0 ? st.you : 0; return (i - you + n) % n; };

// ---------------- رندر اصلی ----------------
function render(st, prev) {
  const g = st.game_state; if (!g) return;
  const pg = prev && prev.game_state;
  renderInfo(st, g);
  renderSeats(st, g, pg);
  renderCenter(st, g, pg);
  renderMe(st, g);
  renderActions(st, g, pg);
  renderOverlays(st, g, pg);
  sounds(g, pg);
}

function renderInfo(st, g) {
  const b = g.blinds || [10, 20];
  const left = 8 - ((Math.max(1, g.handNo) - 1) % 8);
  $('pkInfo').innerHTML = `<span class="pk-bl">${T('blinds')} <b>${fmt(b[0])}/${fmt(b[1])}</b></span><span class="pk-sub">${T('hand_no')} ${g.handNo || 0} · ${T('next_level', { n: left })}</span>`;
}

function seatHTML(st, g, i) {
  const s = st.seats[i];
  const ps = g.seats[i] || {};
  const r = relN(i);
  if (!s || ps.empty) return '';
  const turn = g.phase === 'betting' && g.toAct === i;
  const res = g.phase === 'hand_over' && g.result;
  const winner = res && res.pots.some(p => p.winners.includes(i));
  const won = res ? res.pots.filter(p => p.winners.includes(i)).reduce((a, p) => a + Math.floor(p.amount / p.winners.length), 0) : 0;
  const isMe = st.you === i;
  let cards = '';
  if (isMe) cards = '';
  else if (ps.shown && ps.shown.length) cards = ps.shown.map(c => cardHTML(c, 'sm' + (winCards(g).has(c.id) ? ' wcard' : ''))).join('');
  else if (!isMe && ps.cards) cards = '<div class="card back sm"></div><div class="card back sm"></div>';
  const last = ps.last && !(g.phase === 'hand_over') ? ps.last : null;
  const lastTxt = last ? (T(last.type) + (last.amount && ['call', 'bet', 'raise', 'allin'].includes(last.type) ? '' : '')) : '';
  const cls = ['pk-seat', 'r' + r, turn ? 'is-turn' : '', ps.folded ? 'folded' : '', ps.out ? 'out' : '', winner ? 'winner' : '', isMe ? 'me' : ''].join(' ');
  const badge = g.button === i ? '<span class="pk-btn d" title="Dealer">D</span>' : '';
  const shownCat = ps.shown && res && res.shown && res.shown[i] ? `<span class="pk-cat">${esc(catName(res.shown[i].cat))}</span>` : '';
  return `<div class="${cls}" data-seat="${i}">
    <div class="pk-hole">${cards}</div>
    <div class="av pk-av ${turn ? 'turn' : ''} ${s.connected === false ? 'off' : ''}">${avHTML(s)}</div>
    <div class="pk-plate"><span class="nm">${esc(isMe ? T('you') : s.name)}</span><b class="stk">${ps.out ? T('busted') : ps.allIn ? T('allin') : fmt(ps.stack)}</b></div>
    ${lastTxt ? `<span class="pk-last t-${last.type}">${esc(lastTxt)}</span>` : ''}
    ${shownCat}
    ${badge}
    ${ps.bet ? `<span class="pk-bet">${betHTML(ps.bet)}</span>` : ''}
    ${winner && won ? `<span class="pk-won">+${fmt(won)}</span>` : ''}
  </div>`;
}
function winCards(g) {
  const set = new Set();
  if (g.phase === 'hand_over' && g.result && !g.result.uncontested) (g.result.pots[0].cards || []).forEach(id => set.add(id));
  return set;
}
function renderSeats(st, g) {
  $('pkSeats').innerHTML = st.seats.map((_, i) => seatHTML(st, g, i)).join('');
}
function renderCenter(st, g, pg) {
  const res = g.phase === 'hand_over' && g.result;
  // پات
  let potHTML = '';
  const bets = g.seats.reduce((a, s) => a + (s.bet || 0), 0);
  if (res && res.pots.length > 1) potHTML = res.pots.map((p, k) => `<span class="pot-pill">${chipStack(p.amount, 5)}<span>${k === 0 ? T('main_pot') : T('side_pot')}</span> <b>${fmt(p.amount)}</b></span>`).join('');
  else {
    const middle = res ? res.pots.reduce((a, p) => a + p.amount, 0) : (g.pot || 0) - bets;
    if (g.pot) potHTML = (middle > 0 ? `<span class="pot-chips">${chipStack(middle, 8)}</span>` : '') + `<span class="pot-pill"><span>${T('pot')}</span> <b>${fmt(res ? middle : g.pot)}</b></span>`;
  }
  $('pkPot').innerHTML = potHTML;
  // کارت‌های میز
  const wc = winCards(g);
  const prevN = pg && pg.board ? pg.board.length : 0;
  let html = '';
  for (let k = 0; k < 5; k++) {
    const c = g.board[k];
    if (c) html += cardHTML(c, 'bd' + (k >= prevN ? ' deal' : '') + (wc.size ? (wc.has(c.id) ? ' wcard' : ' dimc') : ''));
    else html += '<div class="card slot"></div>';
  }
  $('pkBoard').innerHTML = html;
  // پیام نتیجه
  let msg = '';
  if (res) {
    const p0 = res.pots[0];
    const names = p0.winners.map(w => `<bdi>${esc(seatName(st, w))}</bdi>`).join(', ');
    if (res.uncontested) msg = T('wins', { name: names });
    else if (p0.winners.length > 1) msg = T('split') + ' · ' + esc(catName(p0.cat, p0.cards));
    else msg = T('wins_with', { name: names, hand: esc(catName(p0.cat, p0.cards)) });
  }
  $('pkMsg').innerHTML = msg;
  $('pkMsg').classList.toggle('hidden', !msg);
}
function renderMe(st, g) {
  const el = $('pkMe');
  if (st.you < 0) { el.innerHTML = ''; return; }
  const ps = g.seats[st.you] || {};
  const hole = g.hole || [];
  let handName = '';
  if (hole.length === 2 && g.board.length >= 3 && !ps.folded) {
    const b = E.bestHand(hole.concat(g.board));
    handName = catName(b.cat, b.cards.map(c => c.id));
  } else if (hole.length === 2 && !ps.folded && hole[0].r === hole[1].r) handName = catName('pair');
  const wc = winCards(g);
  el.innerHTML = `<div class="pk-mycards ${ps.folded ? 'folded' : ''}">${hole.map(c => cardHTML(c, 'my' + (wc.size ? (wc.has(c.id) ? ' wcard' : ' dimc') : ''))).join('')}</div>
    ${handName ? `<div class="pk-myhand">${esc(handName)}</div>` : ''}`;
}

// ---------------- دکمه‌ها ----------------
function renderActions(st, g, pg) {
  const el = $('pkActions');
  const L = g.legal;
  const me = st.you >= 0 ? g.seats[st.you] : null;
  const key = [g.handNo, g.street, g.toAct, g.currentBet].join(':');
  if (key !== lastKey) { if (!L) raiseOpen = false; lastKey = key; }
  // پیش‌حرکت‌ها
  if (L && pre) {
    const p = pre; pre = null;
    if (p === 'checkfold') return send(L.canCheck ? 'check' : 'fold');
    if (p === 'check' && L.canCheck) return send('check');
    if (p === 'callany') return send(L.canCheck ? 'check' : 'call');
  }
  if (L) {
    const callTxt = L.canCheck ? T('check') : `${T('call')} ${fmt(L.toCall)}`;
    if (raiseOpen && L.canRaise) {
      const potAfter = g.pot + L.toCall;
      const clamp = v => Math.max(L.minRaiseTo, Math.min(L.maxRaiseTo, Math.round(v)));
      if (!raiseVal || raiseVal < L.minRaiseTo || raiseVal > L.maxRaiseTo) raiseVal = L.minRaiseTo;
      const step = Math.max(1, Math.round((g.blinds ? g.blinds[1] : 20)));
      const presets = [['min', L.minRaiseTo], ['half', clamp(L.currentBet + potAfter / 2)], ['three_q', clamp(L.currentBet + potAfter * 0.75)], ['full', clamp(L.currentBet + potAfter)], ['allin', L.maxRaiseTo]];
      el.innerHTML = `<div class="rz">
        <div class="rz-top"><button class="btn small" id="rzBack">✕ ${T('back')}</button><span class="rz-val" dir="ltr">${chipStack(raiseVal, 6)}<input id="rzNum" type="number" inputmode="numeric" min="${L.minRaiseTo}" max="${L.maxRaiseTo}" step="${step}" value="${raiseVal}" aria-label="Amount"></span></div>
        <div class="rz-presets">${presets.map(([k, v]) => `<button class="btn small ${raiseVal === v ? 'on' : ''}" data-v="${v}">${T(k)}</button>`).join('')}</div>
        <div class="rz-slide"><button class="btn small" id="rzMinus">−</button><input type="range" id="rzRange" min="${L.minRaiseTo}" max="${L.maxRaiseTo}" step="${step}" value="${raiseVal}" dir="ltr" aria-label="${T('raise')}"><button class="btn small" id="rzPlus">+</button></div>
        <button class="btn primary wide" id="rzGo">${raiseVal >= L.maxRaiseTo ? T('allin') : (L.currentBet ? T('raise_to') : T('bet_to'))} ${fmt(raiseVal)}</button>
      </div>`;
      const setV = v => { raiseVal = clamp(v); renderActions(st, g); };
      $('rzBack').onclick = () => { raiseOpen = false; renderActions(st, g); };
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => setV(+b.dataset.v));
      const live = v => {
        raiseVal = clamp(v);
        $('rzRange').value = raiseVal; $('rzNum').value = raiseVal;
        el.querySelector('.rz-val .chips').outerHTML = chipStack(raiseVal, 6);
        $('rzGo').textContent = `${raiseVal >= L.maxRaiseTo ? T('allin') : (L.currentBet ? T('raise_to') : T('bet_to'))} ${fmt(raiseVal)}`;
        el.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', +b.dataset.v === raiseVal));
      };
      $('rzRange').oninput = e => live(+e.target.value);
      $('rzNum').onchange = e => live(+e.target.value);
      // نگه داشتن دکمه‌ی + یا − مقدار را پشت‌سرهم تغییر می‌دهد
      const hold = (btn, d) => {
        let t1, t2;
        const stop = () => { clearTimeout(t1); clearInterval(t2); };
        btn.onpointerdown = e => { e.preventDefault(); live(raiseVal + d); t1 = setTimeout(() => { t2 = setInterval(() => live(raiseVal + d), 90); }, 380); };
        btn.onpointerup = btn.onpointerleave = btn.onpointercancel = stop;
      };
      hold($('rzMinus'), -step); hold($('rzPlus'), step);
      $('rzGo').onclick = () => { raiseOpen = false; raiseVal >= L.maxRaiseTo ? send('allin') : send('raise', raiseVal); };
      return;
    }
    el.innerHTML = `<div class="pk-turn">${T('your_turn')}</div><div class="pk-btns">
      <button class="pk-b fold" id="aFold">${T('fold')}</button>
      <button class="pk-b call" id="aCall">${callTxt}</button>
      ${L.canRaise ? `<button class="pk-b raise" id="aRaise">${L.currentBet ? T('raise') : T('bet')}</button>` : (L.toCall < L.stack ? '' : '')}
    </div>`;
    $('aFold').onclick = () => send('fold');
    $('aCall').onclick = () => send(L.canCheck ? 'check' : 'call');
    if ($('aRaise')) $('aRaise').onclick = () => { raiseOpen = true; raiseVal = L.minRaiseTo; renderActions(st, g); };
    return;
  }
  // نوبت دیگری است: پیش‌حرکت‌ها
  if (me && g.phase === 'betting' && me.inHand && !me.folded && !me.allIn) {
    const facing = g.currentBet > (me.bet || 0);
    const opts = facing ? [['checkfold', T('fold')], ['callany', T('pre_callany')]] : [['checkfold', T('pre_checkfold')], ['check', T('pre_check')], ['callany', T('pre_callany')]];
    el.innerHTML = `<div class="pk-pre">${opts.map(([k, l]) => `<label class="pre ${pre === k ? 'on' : ''}"><input type="checkbox" data-pre="${k}" ${pre === k ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
    el.querySelectorAll('[data-pre]').forEach(c => c.onchange = () => { pre = c.checked ? c.dataset.pre : null; renderActions(st, g); });
  } else el.innerHTML = '';
}
async function send(move, amount) {
  $('pkActions').innerHTML = '';
  const r = await act('poker', { move, amount });
  if (!r.ok && S.st) renderActions(S.st, S.st.game_state);
}

// ---------------- پنجره‌ها ----------------
function renderOverlays(st, g, pg) {
  if (g.phase === 'match_over') {
    if (S.overlayKind !== 'match') openMatchOver(st, g);
    return;
  }
  if (S.overlayKind === 'match') closeOverlay();
  const me = st.you >= 0 ? g.seats[st.you] : null;
  if (me && me.out && pg && pg.seats && pg.seats[st.you] && !pg.seats[st.you].out) {
    openOverlay(`<div class="center"><h3>${T('out_title')}</h3><p class="muted">${T('out_sub')}</p></div>
      <div class="row"><button class="btn" id="pkOutLeave">${T('leave')}</button><button class="btn primary" id="pkOutWatch">Close</button></div>`, 'menu');
    $('pkOutLeave').onclick = () => D.leave();
    $('pkOutWatch').onclick = closeOverlay;
  }
}
function openMatchOver(st, g) {
  const order = [g.matchWinner].concat((g.ranking || []).slice().reverse()).filter(i => i != null && st.seats[i]);
  const won = g.matchWinner === st.you;
  won ? sfx.win() : sfx.lose();
  const host = st.isHost;
  openOverlay(`<div class="center"><div class="big-result">${won ? '🏆 ' : ''}${T('winner_title')}</div></div>
    <div class="hist">${order.map((i, k) => `<div class="h-row ${i === st.you ? 'me' : ''}"><b>${k === 0 ? '🥇' : k === 1 ? '🥈' : k === 2 ? '🥉' : T('place', { n: k + 1 })}</b><span class="lb-name"><span class="f-av sm">${avHTML(st.seats[i])}</span> ${esc(seatName(st, i))}</span><span></span></div>`).join('')}</div>
    <div class="row">${host ? `<button class="btn primary" id="pkRe">${T('rematch')}</button>` : ''}${host && st.code !== 'SOLO' ? `<button class="btn" id="pkBack">${T('back_room')}</button>` : ''}<button class="btn" id="pkLeave">${T('leave')}</button></div>`, 'match');
  $('pkRe')?.addEventListener('click', () => act('start'));
  $('pkBack')?.addEventListener('click', () => act('back_to_lobby'));
  $('pkLeave').onclick = () => D.leave();
}

// ---------------- صدا ----------------
function sounds(g, pg) {
  if (!pg) return;
  if (g.board.length > (pg.board || []).length) sfx.card();
  const betNow = g.seats.reduce((a, s) => a + (s.bet || 0), 0), betPrev = (pg.seats || []).reduce((a, s) => a + (s.bet || 0), 0);
  if (betNow > betPrev) sfx.trick();
  if (g.legal && !pg.legal) { sfx.turn(); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} }
  if (g.phase === 'hand_over' && pg.phase !== 'hand_over' && g.result && g.result.pots.some(p => p.winners.includes(S.st.you))) sfx.win();
}

// حباب گفتگو کنار بازیکن
function bubble(seat, text, emo) {
  const el = document.querySelector(`.pk-seat[data-seat="${seat}"]`); if (!el) return;
  el.querySelector('.bubble')?.remove();
  const b = document.createElement('div'); b.className = 'bubble' + (emo ? ' emo' : ''); b.textContent = text;
  el.appendChild(b); setTimeout(() => b.remove(), 3200);
}

$('pkMenu').onclick = () => D.openMenu();
$('pkChat').onclick = () => $('chatBtn').click();
window.PokerUI = { render, bubble };
})();
