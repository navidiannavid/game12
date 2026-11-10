// نسخه‌ی تکی بدون سرور: همان منطق سرور، داخل مرورگر
(function () {
  const { HokmGame } = window.__mods.engine;
  const bot = window.__mods.bot;
  const BOT_NAMES = ['آرش', 'سارا', 'کاوه', 'مینا', 'بهرام', 'نگار', 'رستم', 'پریا', 'داریوش', 'لیلا'];
  const rnd = n => Math.floor(Math.random() * n);
  const listeners = {};
  const fire = (ev, d) => setTimeout(() => (listeners[ev] || []).forEach(f => f(d)), 0);
  const me = { name: 'مهمان', avatar: '🦁' };
  let room = null;
  const TURN = 30;

  function view() {
    return {
      code: 'SOLO', game: 'hokm', status: room.status, isPublic: false, target: room.target, isHost: true, you: 0,
      seats: room.seats.map((s, i) => ({ kind: s.kind, name: s.name, avatar: s.avatar, connected: true, isHost: i === 0, autoplay: !!s.autoplay, seat: i })),
      spectators: 0, deadline: room.deadline, now: Date.now(), turnSeconds: TURN,
      game_state: room.engine ? JSON.parse(JSON.stringify(room.engine.viewFor(0))) : null,
    };
  }
  const broadcast = () => room && fire('state', view());
  function schedule() {
    clearTimeout(room.timer); room.deadline = null;
    const g = room.engine; if (!g || room.status !== 'playing') return;
    const later = (ms, fn) => { room.timer = setTimeout(() => { fn(); broadcast(); schedule(); }, ms); };
    if (g.phase === 'pick_hakem') return later(Math.min(2200 + g.hakemReveal.length * 160, 7000), () => g.startHand());
    if (g.phase === 'trick_done') return later(1400, () => g.collectTrick());
    if (g.phase === 'hand_over') return later(5000, () => g.startHand());
    if (g.phase === 'match_over') { room.status = 'finished'; return; }
    const seat = g.phase === 'choose_trump' ? g.hakem : g.turn;
    const s = room.seats[seat];
    const auto = () => {
      if (g.phase === 'choose_trump') g.chooseTrump(seat, bot.chooseTrump(g.hands[seat]));
      else g.play(seat, bot.chooseCard(g, seat));
    };
    if (s.kind === 'bot') return later(g.phase === 'choose_trump' ? 1400 : 650 + rnd(700), auto);
    if (s.autoplay) return later(900, auto);
    room.deadline = Date.now() + TURN * 1000;
    later(TURN * 1000, () => { s.missed = (s.missed || 0) + 1; if (s.missed >= 2) s.autoplay = true; auto(); });
  }
  function start() {
    room.engine = new HokmGame({ target: room.target }); room.engine.startMatch(); room.status = 'playing';
    broadcast(); schedule();
  }
  const handlers = {
    profile: d => { if (d.name) me.name = String(d.name).slice(0, 18); if (d.avatar) me.avatar = d.avatar; if (room) { room.seats[0].name = me.name; room.seats[0].avatar = me.avatar; broadcast(); } return { name: me.name }; },
    create_room: d => {
      const names = BOT_NAMES.slice().sort(() => Math.random() - .5);
      room = { target: [3, 5, 7, 10].includes(+d.target) ? +d.target : 7, status: 'waiting', timer: null, deadline: null,
        seats: [{ kind: 'human', name: me.name, avatar: me.avatar }, ...names.slice(0, 3).map(n => ({ kind: 'bot', name: n, avatar: '🤖' }))] };
      start(); return { code: 'SOLO' };
    },
    start: () => { start(); return {}; },
    leave_room: () => { if (room) clearTimeout(room.timer); room = null; return {}; },
    public_rooms: () => ({ rooms: [] }),
    choose_trump: d => { room.engine.chooseTrump(0, d.suit); room.seats[0].missed = 0; broadcast(); schedule(); return {}; },
    play: d => { room.engine.play(0, String(d.card)); room.seats[0].missed = 0; broadcast(); schedule(); return {}; },
    autoplay: d => { room.seats[0].autoplay = !!d.value; broadcast(); schedule(); return {}; },
    chat: d => { fire('chat', { name: me.name, avatar: me.avatar, seat: 0, t: Date.now(), emote: d.emote, text: d.emote ? undefined : String(d.text).slice(0, 200) }); return {}; },
  };
  function emit(ev, data, cb) {
    let r;
    try { r = handlers[ev] ? { ok: true, ...(handlers[ev](data || {}) || {}) } : { ok: false, error: 'offline' }; }
    catch (e) { r = { ok: false, error: e.message }; }
    setTimeout(() => cb && cb(r), 0);
  }
  window.io = function () {
    const sock = {
      auth: {},
      on(ev, f) { (listeners[ev] = listeners[ev] || []).push(f); return sock; },
      emit,
      timeout() { return { emit: (ev, d, cb) => emit(ev, d, r => cb(null, r)) }; },
    };
    fire('connect'); fire('hello', { pid: 'local', name: me.name, avatar: me.avatar, room: null });
    return sock;
  };
})();
