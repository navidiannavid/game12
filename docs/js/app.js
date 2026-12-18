/* دورهمی — کلاینت */
(() => {
'use strict';

// ---------------- ترجمه ----------------
const I18N = {
  fa: {
    brand: 'دورهمی', your_name: 'اسم شما', hokm: 'حکم',
    hokm_desc: 'چهار نفره، دو تیم. هر دست که تیمی ۷ برگ ببرد تمام می‌شود؛ اولین تیمی که به امتیاز هدف برسد برنده است.',
    play_bots: 'بازی با ربات‌ها', create_room: 'ساخت میز با دوستان', quick_match: 'بازی آنلاین سریع',
    room_code: 'کد میز', join: 'ورود', more_games: 'بازی‌های بعدی', footer: 'دورهمی · نسخه‌ی ۲',
    waiting_room: 'اتاق انتظار', room_code_label: 'کد اتاق — برای دوستانت بفرست', copy_link: 'کپی لینک دعوت',
    start: 'شروع بازی', start_hint: 'جاهای خالی با ربات پر می‌شوند.', wait_host: 'منتظر شروع بازی توسط میزبان…',
    chat: 'گفتگو', send: 'بفرست', reconnecting: 'در حال اتصال دوباره…',
    soon: 'به‌زودی', shelem: 'شلم', poker: 'پوکر', backgammon: 'تخته نرد', crossword: 'جدول', kids: 'بازی‌های کودکان', strategy: 'استراتژی',
    shelem_d: 'کارتی ۴ نفره', poker_d: 'تگزاس هولدم', backgammon_d: 'دو نفره', crossword_d: 'جدول فارسی', kids_d: 'پازل و ساختنی', strategy_d: 'جنگ و فتح',
    sit_here: 'بنشین', add_bot: '+ ربات', remove: 'حذف', host: 'میزبان', bot: 'ربات', you: 'شما',
    team1: 'تیم ۱', team2: 'تیم ۲', team_note: 'روبه‌رویی‌ها یار هم هستند',
    target_label: 'امتیاز برد', visibility: 'نمایش اتاق', public: 'عمومی', private: 'خصوصی',
    us: 'ما', them: 'حریف', to: 'تا', tricks: 'دست',
    picking_hakem: 'تعیین حاکم… اولین آس حاکم است', hakem_is: '{name} حاکم شد 👑',
    choose_trump_title: 'حکم را انتخاب کن', choose_trump_hint: '',
    hakem_choosing: '{name} دارد حکم را انتخاب می‌کند…', your_turn: 'نوبت شما', turn_of: 'نوبت {name}',
    S: 'پیک', H: 'دل', D: 'خشت', C: 'گشنیز',
    hand_won_us: 'این دست مال ما شد', hand_won_them: 'این دست را باختیم',
    kot: 'کُت! (+۲)', hakem_kot: 'حاکم کُت! (+۳)', plus1: '+۱ امتیاز',
    match_won: 'برنده شدید! 🏆', match_lost: 'این دور را باختید', rematch: 'یک دور دیگر', leave: 'خروج', back_room: 'برگشت به اتاق',
    menu: 'منو', autoplay_on: 'بازی خودکار: روشن', autoplay_off: 'بازی خودکار: خاموش', sound_on: 'صدا: روشن', sound_off: 'صدا: خاموش', language: 'English',
    close: 'بستن', confirm_leave: 'از بازی خارج شوی؟ جای تو را ربات می‌گیرد.', yes_leave: 'بله، خروج',
    link_copied: 'لینک دعوت کپی شد', joined: '{name} وارد شد', left: '{name} رفت', game_started: 'بازی شروع شد',
    room_not_found: 'اتاقی با این کد پیدا نشد. کد را دوباره بررسی کن.', seat_taken: 'این جا پر است', not_host: 'فقط میزبان می‌تواند این کار را بکند',
    illegal_card: 'باید از همان خال بازی کنی', not_your_turn: 'نوبت تو نیست', error: 'خطا: {e}', slow: 'کمی آهسته‌تر',
    spectating: 'تماشاگر هستی', open_rooms: 'اتاق‌های باز', free_seats: '{n} جای خالی', last_trick: 'دست قبل',
    invite_text: 'بیا حکم بازی کنیم! کد اتاق: {code}', autoplay_badge: 'خودکار',

    login_title: 'ورود به دورهمی', login_sub: 'برای بازی آنلاین و ذخیره‌ی امتیازها وارد شو یا ثبت‌نام کن.',
    tab_login: 'ورود', tab_register: 'ثبت‌نام', email: 'ایمیل', password: 'رمز عبور (حداقل ۶ حرف)', display_name: 'اسم نمایشی',
    do_login: 'ورود', do_register: 'ساخت حساب', with_google: 'ورود با Google', forgot: 'رمز را فراموش کردم',
    as_guest: 'فعلاً بدون حساب (فقط بازی با ربات)', reset_sent: 'لینک تغییر رمز به ایمیلت فرستاده شد.',
    login_required: 'برای بازی آنلاین اول وارد شو یا ثبت‌نام کن.', login_btn: 'ورود / ثبت‌نام', logout: 'خروج از حساب',
    my_profile: 'پروفایل من', stats_played: 'بازی', stats_won: 'برد', stats_lost: 'باخت', stats_kots: 'کُت', stats_points: 'امتیاز',
    leaderboard: 'جدول برترین‌ها', history_title: 'بازی‌های اخیر', no_history: 'هنوز بازی‌ای ثبت نشده. یک دور بازی کن!',
    won_short: 'برد', lost_short: 'باخت', mode_solo: 'با ربات‌ها', mode_online: 'آنلاین', guest_note: 'مهمان هستی؛ امتیازها ذخیره نمی‌شوند.',
    offline: 'قطع', name_required: 'اسم نمایشی را بنویس.', saved: 'ذخیره شد',
    auth_email_already_in_use: 'با این ایمیل قبلاً ثبت‌نام شده. از «ورود» استفاده کن.',
    auth_invalid_email: 'ایمیل درست نیست.', auth_weak_password: 'رمز باید حداقل ۶ حرف باشد.',
    auth_invalid_credential: 'ایمیل یا رمز اشتباه است.', auth_wrong_password: 'ایمیل یا رمز اشتباه است.', auth_user_not_found: 'حسابی با این ایمیل پیدا نشد.',
    auth_too_many_requests: 'تلاش زیاد شد؛ چند دقیقه بعد دوباره امتحان کن.', auth_popup_closed_by_user: 'پنجره‌ی Google بسته شد.',
    auth_unauthorized_domain: 'ورود با Google هنوز برای این سایت فعال نشده.', auth_operation_not_allowed: 'این روش ورود هنوز در Firebase روشن نشده.',
    auth_network_request_failed: 'اینترنت قطع است.', PERMISSION_DENIED: 'دسترسی رد شد.', try_again: 'دوباره امتحان کن.',
    bar_your_turn: 'نوبت توست — یک کارت بزن', bar_your_lead: 'نوبت توست — هر کارتی می‌توانی بزنی', bar_follow: 'نوبت توست — باید {suit} بزنی',
    bar_waiting: 'نوبت {name}…', bar_choose: 'نوبت توست — خال حکم را انتخاب کن', bar_hakem: '{name} دارد حکم را انتخاب می‌کند…',
    bar_trick: '{name} این دست را برد', bar_next_hand: 'دست بعدی چند لحظه دیگر شروع می‌شود…', bar_hakem_pick: 'دارد حاکم تعیین می‌شود…',

    friends: 'دوستان', my_code: 'کد دوستی من', my_code_hint: 'این کد را به دوستانت بده تا تو را اضافه کنند.', add_friend: 'افزودن', friend_code: 'کد دوستی دوستت',
    no_friends: 'هنوز دوستی اضافه نکرده‌ای. کد دوستت را بالا بنویس.', online_now: 'آنلاین', offline_since: 'آفلاین', in_game: 'در بازی',
    invite: 'دعوت', invited: 'دعوت فرستاده شد ✓', invite_friends: 'دعوت دوستان', friend_added: '{name} به دوستانت اضافه شد',
    friend_not_found: 'کسی با این کد پیدا نشد.', friend_self: 'این کد خودت است!', invite_title: '{name} تو را به بازی دعوت کرد',
    join_game: 'ورود به بازی', later: 'بعداً', share_code: 'فرستادن کد', share_code_text: 'من را در «دورهمی» اضافه کن! کد دوستی من: {code}',
    banned: 'حساب شما مسدود شده است.', banned_reason: 'دلیل: {r}', not_admin: 'فقط مدیر می‌تواند این کار را بکند.',
    admin: 'مدیریت', claim_admin: 'من مدیر این بازی هستم', claim_done: 'شما مدیر شدید ✓', a_users: 'کاربران', a_rooms: 'اتاق‌ها',
    a_total: 'کاربر', a_online: 'آنلاین', a_games: 'بازی', a_active_rooms: 'اتاق فعال', a_ban: 'مسدود', a_unban: 'رفع مسدودی',
    a_reset: 'صفر کردن امتیاز', a_rename: 'تغییر اسم', a_close: 'بستن اتاق', a_search: 'جستجوی اسم یا کد…', a_banned_tag: 'مسدود',
    a_confirm_ban: '{name} مسدود شود؟', a_confirm_reset: 'امتیاز و تاریخچه‌ی {name} صفر شود؟', a_confirm_close: 'اتاق {code} بسته شود؟ بازیکنانش بیرون می‌روند.',
    a_new_name: 'اسم جدید', a_reason: 'دلیل (اختیاری)', confirm: 'تأیید', cancel: 'انصراف', done_ok: 'انجام شد ✓', a_no_rooms: 'اتاقی نیست.',
    a_joined: 'عضویت', a_last: 'آخرین بازدید', a_chips_msg: 'ژتون {name}: {n} — چقدر اضافه یا کم شود؟ (برای کم کردن منفی بنویس)', a_chips_ph: 'مثلاً 5000 یا -2000', room_closed: 'این اتاق بسته شد.',

    poker: 'پوکر', poker_desc: 'تگزاس هولدم، تا ۶ نفر. ژتون‌ها را جمع کن؛ آخرین نفری که ژتون دارد برنده است.', hokm_short: 'حکم ♠',
    pick_game: 'انتخاب بازی', photo_pick: '📷 عکس خودم', photo_remove: 'حذف عکس', photo_saved: 'عکس پروفایل ذخیره شد', bad_photo: 'این فایل عکس نیست.',
    need_players: 'برای شروع پوکر حداقل ۲ نفر لازم است. یک ربات اضافه کن یا منتظر دوستت بمان.', poker_invite_text: 'بیا پوکر بازی کنیم! کد اتاق: {code}',

    guest_banner: 'با یک حساب، ژتون‌ها و امتیازهایت ذخیره می‌شود و می‌توانی با دوستانت آنلاین بازی کنی.', stay_signed: 'روی این دستگاه وارد می‌مانی؛ مرورگر هم می‌تواند ایمیل و رمز را ذخیره کند.',
    open_tables: 'میزهای باز', no_tables: 'الان میز بازی نیست. یک میز بساز و دوستانت را دعوت کن.', add_friend_btn: '+ افزودن دوست',
    hello: 'سلام {name} 👋', chips: 'ژتون', my_account: 'حساب من', change_photo: 'تغییر عکس', save_name: 'ذخیره', name_saved: 'اسم ذخیره شد',
    daily_bonus: 'هدیه‌ی روزانه', bonus_got: '+{n} ژتون هدیه گرفتی 🎁', bonus_wait: 'هدیه‌ی بعدی تا {n} ساعت دیگر', bonus_ready: 'بگیر',
    not_enough_chips: 'ژتون کافی نداری. هدیه‌ی روزانه را بگیر یا یک میز ارزان‌تر انتخاب کن.', not_enough_chips_of: 'ژتون‌های {name} برای ورودی این میز کافی نیست.',
    buy_in: 'ورودی', blinds_lbl: 'بلایند', stakes_low: 'ارزان', stakes_mid: 'متوسط', stakes_high: 'گران', stakes_label: 'سطح میز',
    invite_hokm: '♠ حکم', invite_poker: '🂡 پوکر', invite_sent_to: 'دعوت برای {name} فرستاده شد', invite_offline: 'آفلاین',
    my_friend_code: 'کد دوستی من', game_stats: 'آمار بازی‌ها', st_played: 'بازی', st_won: 'برد', st_rate: 'درصد برد', st_best: 'بیشترین برد',
    choose_avatar: 'یا یک شکلک انتخاب کن', no_friends_lobby: 'هنوز دوستی نداری. با «افزودن دوست» کد دوستت را وارد کن.', players_n: '{n} بازیکن',
    seats_free: '{n} جای خالی', table_of: 'میز {name}', leave_forfeit: 'اگر وسط پوکر خارج شوی، ورودی‌ات را از دست می‌دهی.',
    must_follow: 'باید از خال {suit} بازی کنی', wait_turn: 'صبر کن، نوبت {name} است', turn_label: 'نوبت', tap_close: 'برای بستن بزن',
  },
  en: {
    brand: 'Dorehami', your_name: 'Your name', hokm: 'Hokm',
    hokm_desc: 'Four players, two teams. A hand ends when a team takes 7 tricks; first team to reach the target wins.',
    play_bots: 'Play vs bots', create_room: 'Create table for friends', quick_match: 'Quick online match',
    room_code: 'Room code', join: 'Join', more_games: 'Coming next', footer: 'Dorehami · v2',
    waiting_room: 'Waiting room', room_code_label: 'Room code — send it to friends', copy_link: 'Copy invite link',
    start: 'Start game', start_hint: 'Empty seats are filled with bots.', wait_host: 'Waiting for the host to start…',
    chat: 'Chat', send: 'Send', reconnecting: 'Reconnecting…',
    soon: 'Soon', shelem: 'Shelem', poker: 'Poker', backgammon: 'Backgammon', crossword: 'Crossword', kids: 'Kids games', strategy: 'Strategy',
    shelem_d: '4-player cards', poker_d: "Texas Hold'em", backgammon_d: '2 players', crossword_d: 'Persian crossword', kids_d: 'Puzzles & building', strategy_d: 'Conquer the map',
    sit_here: 'Sit', add_bot: '+ Bot', remove: 'Remove', host: 'Host', bot: 'Bot', you: 'You',
    team1: 'Team 1', team2: 'Team 2', team_note: 'Opposite seats are partners',
    target_label: 'Winning score', visibility: 'Room visibility', public: 'Public', private: 'Private',
    us: 'Us', them: 'Them', to: 'to', tricks: 'tricks',
    picking_hakem: 'Choosing the Hakem… first ace wins', hakem_is: '{name} is the Hakem 👑',
    choose_trump_title: 'Choose trump', choose_trump_hint: '',
    hakem_choosing: '{name} is choosing trump…', your_turn: 'Your turn', turn_of: "{name}'s turn",
    S: 'Spades', H: 'Hearts', D: 'Diamonds', C: 'Clubs',
    hand_won_us: 'We won this hand', hand_won_them: 'We lost this hand',
    kot: 'Kot! (+2)', hakem_kot: 'Hakem Kot! (+3)', plus1: '+1 point',
    match_won: 'You won! 🏆', match_lost: 'You lost this round', rematch: 'Play again', leave: 'Leave', back_room: 'Back to room',
    menu: 'Menu', autoplay_on: 'Autoplay: on', autoplay_off: 'Autoplay: off', sound_on: 'Sound: on', sound_off: 'Sound: off', language: 'فارسی',
    close: 'Close', confirm_leave: 'Leave the game? A bot will take your seat.', yes_leave: 'Yes, leave',
    link_copied: 'Invite link copied', joined: '{name} joined', left: '{name} left', game_started: 'Game started',
    room_not_found: 'No room with that code. Check the code and try again.', seat_taken: 'That seat is taken', not_host: 'Only the host can do that',
    illegal_card: 'You must follow the led suit', not_your_turn: 'Not your turn', error: 'Error: {e}', slow: 'Slow down a little',
    spectating: 'You are watching', open_rooms: 'Open rooms', free_seats: '{n} seats free', last_trick: 'Last trick',
    invite_text: "Let's play Hokm! Room code: {code}", autoplay_badge: 'auto',

    login_title: 'Sign in to Dorehami', login_sub: 'Sign in or create an account to play online and keep your scores.',
    tab_login: 'Sign in', tab_register: 'Register', email: 'Email', password: 'Password (6+ characters)', display_name: 'Display name',
    do_login: 'Sign in', do_register: 'Create account', with_google: 'Continue with Google', forgot: 'Forgot password',
    as_guest: 'Continue without an account (bots only)', reset_sent: 'A password reset link was sent to your email.',
    login_required: 'Sign in or register to play online.', login_btn: 'Sign in / Register', logout: 'Sign out',
    my_profile: 'My profile', stats_played: 'Played', stats_won: 'Won', stats_lost: 'Lost', stats_kots: 'Kots', stats_points: 'Points',
    leaderboard: 'Leaderboard', history_title: 'Recent games', no_history: 'No games yet. Play a round!',
    won_short: 'Won', lost_short: 'Lost', mode_solo: 'vs bots', mode_online: 'Online', guest_note: 'You are a guest; scores are not saved.',
    offline: 'offline', name_required: 'Enter a display name.', saved: 'Saved',
    auth_email_already_in_use: 'This email is already registered. Use Sign in.',
    auth_invalid_email: 'That email is not valid.', auth_weak_password: 'Password needs at least 6 characters.',
    auth_invalid_credential: 'Wrong email or password.', auth_wrong_password: 'Wrong email or password.', auth_user_not_found: 'No account with this email.',
    auth_too_many_requests: 'Too many attempts; try again in a few minutes.', auth_popup_closed_by_user: 'The Google window was closed.',
    auth_unauthorized_domain: 'Google sign-in is not enabled for this site yet.', auth_operation_not_allowed: 'This sign-in method is not enabled in Firebase yet.',
    auth_network_request_failed: 'No internet connection.', PERMISSION_DENIED: 'Permission denied.', try_again: 'Try again.',
    bar_your_turn: 'Your turn — play a card', bar_your_lead: 'Your turn — you can play any card', bar_follow: 'Your turn — you must play {suit}',
    bar_waiting: "{name}'s turn…", bar_choose: 'Your turn — choose the trump suit', bar_hakem: '{name} is choosing trump…',
    bar_trick: '{name} took this trick', bar_next_hand: 'Next hand starts in a moment…', bar_hakem_pick: 'Choosing the Hakem…',

    friends: 'Friends', my_code: 'My friend code', my_code_hint: 'Give this code to friends so they can add you.', add_friend: 'Add', friend_code: "Friend's code",
    no_friends: "No friends yet. Enter a friend's code above.", online_now: 'Online', offline_since: 'Offline', in_game: 'In a game',
    invite: 'Invite', invited: 'Invite sent ✓', invite_friends: 'Invite friends', friend_added: '{name} added to your friends',
    friend_not_found: 'No one has this code.', friend_self: "That's your own code!", invite_title: '{name} invited you to play',
    join_game: 'Join game', later: 'Later', share_code: 'Share code', share_code_text: 'Add me on Dorehami! My friend code: {code}',
    banned: 'Your account is blocked.', banned_reason: 'Reason: {r}', not_admin: 'Only the admin can do that.',
    admin: 'Admin', claim_admin: 'I am the admin of this game', claim_done: 'You are now the admin ✓', a_users: 'Users', a_rooms: 'Rooms',
    a_total: 'users', a_online: 'online', a_games: 'games', a_active_rooms: 'active rooms', a_ban: 'Block', a_unban: 'Unblock',
    a_reset: 'Reset score', a_rename: 'Rename', a_close: 'Close room', a_search: 'Search name or code…', a_banned_tag: 'Blocked',
    a_confirm_ban: 'Block {name}?', a_confirm_reset: "Reset {name}'s score and history?", a_confirm_close: 'Close room {code}? Its players will be removed.',
    a_new_name: 'New name', a_reason: 'Reason (optional)', confirm: 'Confirm', cancel: 'Cancel', done_ok: 'Done ✓', a_no_rooms: 'No rooms.',
    a_joined: 'Joined', a_last: 'Last seen', a_chips_msg: "{name}'s chips: {n} — how many to add or remove? (negative to remove)", a_chips_ph: 'e.g. 5000 or -2000', room_closed: 'This room was closed.',

    poker: 'Poker', poker_desc: "Texas Hold'em, up to 6 players. Win the chips; last player with chips wins.", hokm_short: 'Hokm ♠',
    pick_game: 'Choose a game', photo_pick: '📷 My photo', photo_remove: 'Remove photo', photo_saved: 'Profile photo saved', bad_photo: 'That file is not a picture.',
    need_players: 'Poker needs at least 2 players. Add a bot or wait for a friend.', poker_invite_text: "Let's play poker! Room code: {code}",

    guest_banner: 'With an account your chips and scores are saved and you can play online with friends.', stay_signed: 'You stay signed in on this device; your browser can also save your email and password.',
    open_tables: 'Open tables', no_tables: 'No open tables right now. Create one and invite your friends.', add_friend_btn: '+ Add friend',
    hello: 'Hi {name} 👋', chips: 'chips', my_account: 'My account', change_photo: 'Change photo', save_name: 'Save', name_saved: 'Name saved',
    daily_bonus: 'Daily bonus', bonus_got: '+{n} free chips 🎁', bonus_wait: 'Next bonus in {n}h', bonus_ready: 'Claim',
    not_enough_chips: 'Not enough chips. Claim your daily bonus or pick a cheaper table.', not_enough_chips_of: "{name} doesn't have enough chips for this table.",
    buy_in: 'Buy-in', blinds_lbl: 'Blinds', stakes_low: 'Low', stakes_mid: 'Mid', stakes_high: 'High', stakes_label: 'Table stakes',
    invite_hokm: '♠ Hokm', invite_poker: '🂡 Poker', invite_sent_to: 'Invite sent to {name}', invite_offline: 'Offline',
    my_friend_code: 'My friend code', game_stats: 'Game stats', st_played: 'Played', st_won: 'Won', st_rate: 'Win rate', st_best: 'Best win',
    choose_avatar: 'Or pick an emoji', no_friends_lobby: 'No friends yet. Tap “Add friend” and enter their code.', players_n: '{n} players',
    seats_free: '{n} seats free', table_of: "{name}'s table", leave_forfeit: 'Leaving a poker game mid-way forfeits your buy-in.',
    must_follow: 'You must play {suit}', wait_turn: "Wait, it's {name}'s turn", turn_label: 'Turn', tap_close: 'Tap to close',
  },
};
const AVATARS = ['🦁', '🐯', '🦊', '🐼', '🐨', '🐸', '🦉', '🐺', '🦄', '🐙', '🐬', '🦅'];
const SUIT_SYM = { S: '♠', H: '♥', D: '♦', C: '♣' };
const RANK = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const EMOTES = ['👍', '😂', '😮', '😡', '👏', '🔥'];

const store = {
  get: (k, d) => { try { const v = localStorage.getItem('dh_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('dh_' + k, JSON.stringify(v)); } catch {} },
};
const S = {
  lang: store.get('lang', 'fa'), sound: store.get('sound', true),
  name: store.get('name', ''), avatar: store.get('avatar', AVATARS[Math.floor(Math.random() * AVATARS.length)]),
  st: null, prev: null, offset: 0, chat: [], unread: 0, sel: null, overlayKind: null,
};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// عکس پروفایل یا ایموجی
function avHTML(o) {
  if (o && o.photo) return `<img class="av-img" src="${esc(o.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer">`;
  return esc((o && o.avatar) || '🙂');
}
function t(k, p = {}) {
  let s = (I18N[S.lang] && I18N[S.lang][k]) ?? I18N.fa[k] ?? k;
  for (const [a, b] of Object.entries(p)) s = s.replace('{' + a + '}', b);
  return s;
}
const num = n => S.lang === 'fa' ? Number(n).toLocaleString('fa-IR') : String(n);
const touch = matchMedia('(hover: none)').matches;

// ---------------- صدا ----------------
let actx;
function beep(freqs, dur = .09, type = 'sine', vol = .08) {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t0 = actx.currentTime;
    for (const f of [].concat(freqs)) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur); t0 += dur * .8;
    }
  } catch {}
}
const sfx = {
  card: () => beep(320 + Math.random() * 60, .05, 'triangle', .06),
  turn: () => beep([660, 880], .1),
  win: () => beep([523, 659, 784, 1046], .14, 'triangle'),
  lose: () => beep([392, 330, 262], .16, 'triangle'),
  trick: () => beep(540, .07, 'sine', .05),
};

// ---------------- اتصال ----------------
const P = window.Platform;
const call = (ev, data = {}) => P.call(ev, data);
const errText = (e, d) => (I18N.fa[e] ? t(e, { name: d || '', n: d || '' }) : t('error', { e }));
async function act(ev, data) {
  const r = await call(ev, data);
  if (!r.ok) { if (r.error === 'login_required') openAuth(); else toast(errText(r.error, r.detail)); }
  return r;
}
S.me = null;
P.on('connect', () => $('conn').classList.add('hidden'));
P.on('disconnect', () => { if (S.me && !S.me.guest) $('conn').classList.remove('hidden'); });
P.on('ready', me => {
  S.me = me; S.name = me.name; S.avatar = me.avatar;
  $('avatarBtn').innerHTML = avHTML(me);
  $('auth').classList.add('hidden');
  renderAccount();
  if (!S.st) { showScreen('home'); loadPublic(); }
});
P.on('profile', me => { S.me = me; renderAccount(); renderStakes(); });
P.on('signed_out', me => {
  S.me = me; S.st = null; closeOverlay();
  if (store.get('guest', false)) { call('guest'); return; }
  showScreen('home'); openAuth();
});
P.on('state', st => {
  S.prev = S.st; S.st = st; S.offset = st.now - Date.now();
  render();
});
P.on('chat_history', list => { S.chat = list.slice(); renderChat(); });
P.on('room_closed', () => { S.st = null; S.chat = []; closeOverlay(); showScreen('home'); loadPublic(); toast(t('room_closed')); });
P.on('notice', code => { if (code && code !== 'not_choose_phase') toast(errText(code)); if (S.st) renderHand(S.st.game_state || {}); });
P.on('chat', m => {
  S.chat.push(m); if (S.chat.length > 80) S.chat.shift();
  renderChat();
  if ($('chatDrawer').classList.contains('hidden') && !m.sys && !m.emote) { S.unread++; badge(); }
  if (m.seat != null && m.seat >= 0) showBubble(m.seat, m.emote || m.text, !!m.emote);
});

// ---------------- حساب کاربری ----------------
let authMode = 'login';
function openAuth() {
  $('auth').classList.remove('hidden');
  if (!P.hasOnline()) { $('authForm').classList.add('hidden'); }
  setAuthMode(authMode);
}
function setAuthMode(m) {
  authMode = m;
  document.querySelectorAll('#authTabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  $('regNameRow').classList.toggle('hidden', m !== 'register');
  $('authSubmit').textContent = t(m === 'register' ? 'do_register' : 'do_login');
  $('authPass').autocomplete = m === 'register' ? 'new-password' : 'current-password';
  $('authErr').textContent = '';
}
async function authCall(ev, data) {
  $('authErr').textContent = '';
  document.querySelectorAll('#auth button').forEach(b => b.disabled = true);
  const r = await call(ev, data);
  document.querySelectorAll('#auth button').forEach(b => b.disabled = false);
  if (!r.ok) $('authErr').textContent = errText(r.error);
  return r;
}
$('authTabs').onclick = e => { const m = e.target.closest('button')?.dataset.mode; if (m) setAuthMode(m); };
$('authForm').onsubmit = async e => {
  e.preventDefault();
  const email = $('authEmail').value, password = $('authPass').value;
  store.set('guest', false);
  if (authMode === 'register') await authCall('register', { name: $('authName').value, email, password });
  else await authCall('login', { email, password });
};
$('googleBtn').onclick = () => { store.set('guest', false); authCall('google'); };
$('forgotBtn').onclick = async () => {
  const r = await authCall('reset_password', { email: $('authEmail').value });
  if (r.ok) $('authErr').textContent = t('reset_sent');
};
$('guestBtn').onclick = () => { store.set('guest', true); $('auth').classList.add('hidden'); call('guest'); };

const fmtC = n => Number(n || 0).toLocaleString('en-US');
function renderAccount() {
  const me = S.me; if (!me) return;
  $('avatarBtn').innerHTML = avHTML(me);
  $('chipsVal').textContent = fmtC(me.chips);
  $('bonusDot').classList.toggle('hidden', !me.bonusReady);
  $('guestBanner').classList.toggle('hidden', !me.guest || !me.online);
  $('hello').innerHTML = me.guest ? '' : t('hello', { name: esc(me.name) });
  $('friendsSec').classList.toggle('hidden', !!me.guest);
  $('lobbyLinks').innerHTML = me.guest ? '' : `<button class="btn small" id="boardBtn">🏆 ${t('leaderboard')}</button>${me.admin ? `<button class="btn small" id="adminBtn">⚙️ ${t('admin')}</button>` : ''}`;
  $('adminBtn')?.addEventListener('click', openAdmin);
  $('boardBtn')?.addEventListener('click', openBoard);
  renderLobbyFriends();
  if (S.overlayKind === 'account') renderAccountSheet();
}
// صفحه‌ی «حساب من»
function openAccount() {
  if (!S.me) return;
  openOverlay('<div id="accBody"></div>', 'account');
  renderAccountSheet();
  loadHistory();
}
function renderAccountSheet() {
  const me = S.me, el = $('accBody'); if (!el) return;
  const g = me.games || {}, hk = g.hokm || {}, pk = g.poker || {};
  const rate = x => x.played ? Math.round(100 * (x.won || 0) / x.played) + '%' : '—';
  const hoursLeft = Math.max(1, Math.ceil((20 * 3600e3 - (Date.now() - (me.bonusAt || 0))) / 3600e3));
  el.innerHTML = `
    <div class="acc-head">
      <button class="acc-photo" id="accPhoto" aria-label="${t('change_photo')}">${avHTML(me)}<span class="cam">📷</span></button>
      <div class="acc-id">
        ${me.guest ? `<b>${esc(me.name || t('you'))}</b>` : `<form class="acc-name" id="accNameForm"><input id="accName" maxlength="18" value="${esc(me.name)}" autocomplete="nickname"><button class="btn small">${t('save_name')}</button></form>`}
        <span class="muted small">${esc(me.email || t('guest_note'))}</span>
        ${me.code ? `<span class="muted small">${t('my_friend_code')}: <b dir="ltr" class="code-inline">${esc(me.code)}</b></span>` : ''}
      </div>
    </div>
    <div class="acc-photo-actions"><button class="btn small" id="accPick">📷 ${t('change_photo')}</button>${me.photo ? `<button class="btn small" id="accNoPhoto">${t('photo_remove')}</button>` : ''}</div>
    <div class="emoji-row" id="accEmoji">${AVATARS.map(a => `<button class="${!me.photo && a === me.avatar ? 'on' : ''}" data-a="${a}" aria-label="${a}">${a}</button>`).join('')}</div>
    <div class="wallet-card">
      <div><span class="muted small">${t('chips')}</span><b class="wallet-val" dir="ltr"><span class="chip-ic big"></span>${fmtC(me.chips)}</b></div>
      <button class="btn ${me.bonusReady ? 'primary' : ''}" id="accBonus" ${me.bonusReady ? '' : 'disabled'}>🎁 ${me.bonusReady ? t('daily_bonus') : t('bonus_wait', { n: hoursLeft })}</button>
    </div>
    <h4>${t('game_stats')}</h4>
    <div class="game-stats">
      <div class="gs"><b>♠ ${t('hokm')}</b><span>${t('st_played')} <i>${fmtC(hk.played)}</i></span><span>${t('st_won')} <i>${fmtC(hk.won)}</i></span><span>${t('st_rate')} <i>${rate(hk)}</i></span></div>
      <div class="gs"><b>🂡 ${t('poker')}</b><span>${t('st_played')} <i>${fmtC(pk.played)}</i></span><span>${t('st_won')} <i>${fmtC(pk.won)}</i></span><span>${t('st_best')} <i dir="ltr">${fmtC(pk.best || 0)}</i></span></div>
    </div>
    <h4>${t('history_title')}</h4><div class="hist" id="histList"><p class="muted">…</p></div>
    <div class="acc-prefs"><button class="btn small" id="accLang">🌐 ${t('language')}</button><button class="btn small" id="accSound">${S.sound ? t('sound_on') : t('sound_off')}</button></div>
    ${me.canClaimAdmin ? `<button class="link" id="claimBtn">${t('claim_admin')}</button>` : ''}
    <div class="row">${me.guest ? `<button class="btn" id="accLogin">${t('login_btn')}</button>` : `<button class="btn" id="logoutBtn">${t('logout')}</button>`}<button class="btn primary" id="pClose">${t('close')}</button></div>`;
  $('pClose').onclick = closeOverlay;
  $('accPhoto').onclick = $('accPick').onclick = () => $('photoInput').click();
  $('accNoPhoto')?.addEventListener('click', () => act('profile', { photo: null }));
  $('accEmoji').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) { S.avatar = a; call('profile', { avatar: a, photo: null }); } };
  $('accNameForm')?.addEventListener('submit', async e => { e.preventDefault(); const r = await act('profile', { name: $('accName').value }); if (r.ok) toast(t('name_saved')); });
  $('accBonus').onclick = claimBonus;
  $('accLang').onclick = () => { $('langBtn').click(); renderAccountSheet(); };
  $('accSound').onclick = () => { $('soundBtn').click(); renderAccountSheet(); };
  $('accLogin')?.addEventListener('click', () => { closeOverlay(); openAuth(); });
  $('claimBtn')?.addEventListener('click', async () => { const r = await act('claim_admin'); if (r.ok) { toast(t('claim_done')); } });
  $('logoutBtn')?.addEventListener('click', async () => { closeOverlay(); store.set('guest', false); await call('logout'); });
  if (S.histHTML) $('histList').innerHTML = S.histHTML;
}
async function loadHistory() {
  const r = await call('history');
  S.histHTML = r.ok && r.list.length ? r.list.map(h => {
    const d = h.at ? new Date(h.at).toLocaleDateString(S.lang === 'fa' ? 'fa-IR' : 'en-GB') : '';
    const gname = t(h.game === 'poker' ? 'poker' : 'hokm');
    const res = h.game === 'poker' ? `#${h.place || '?'}/${h.players || '?'}` : `${num(h.us || 0)} – ${num(h.them || 0)}`;
    const chips = h.chips ? `<span class="${h.chips > 0 ? 'pos' : 'neg'}" dir="ltr">${h.chips > 0 ? '+' : ''}${fmtC(h.chips)}</span>` : '';
    return `<div class="h-row ${h.won ? 'w' : 'l'}"><b>${h.won ? t('won_short') : t('lost_short')}</b><span>${gname} · ${res} ${chips}</span><span class="muted">${t(h.mode === 'solo' ? 'mode_solo' : 'mode_online')} · ${d}</span></div>`;
  }).join('') : `<p class="muted">${t('no_history')}</p>`;
  if ($('histList')) $('histList').innerHTML = S.histHTML;
}
async function claimBonus() {
  const r = await call('daily_bonus');
  if (r.ok) { toast(t('bonus_got', { n: fmtC(r.chips) })); sfx.win(); }
  else if (r.error === 'bonus_wait') toast(t('bonus_wait', { n: r.detail }));
  else toast(errText(r.error));
}
// دوستان در لابی، با دعوت یک‌ضربه‌ای به هر بازی
function renderLobbyFriends() {
  const el = $('lobbyFriends'); if (!el || !S.me || S.me.guest) return;
  if (!S.friends.length) { el.innerHTML = `<p class="muted small">${t('no_friends_lobby')}</p>`; return; }
  el.innerHTML = S.friends.map(f => `<div class="lf ${f.online ? 'on' : ''}">
      <span class="f-av">${avHTML(f)}<i class="st ${f.online ? 'on' : ''}"></i></span>
      <span class="f-name">${esc(f.name)}<small>${f.online ? (f.room ? t('in_game') : t('online_now')) : t('invite_offline')}</small></span>
      <span class="lf-acts">${f.online ? `<button class="btn small" data-inv="${f.uid}" data-g="hokm">${t('invite_hokm')}</button><button class="btn small" data-inv="${f.uid}" data-g="poker">${t('invite_poker')}</button>` : ''}</span>
    </div>`).join('');
}
$('lobbyFriends').onclick = async e => {
  const b = e.target.closest('[data-inv]'); if (!b) return;
  b.disabled = true;
  const f = S.friends.find(x => x.uid === b.dataset.inv);
  const r = await act('invite_to', { uid: b.dataset.inv, game: b.dataset.g, stakes: S.stakes });
  b.disabled = false;
  if (r.ok) toast(t('invite_sent_to', { name: f ? f.name : '' }));
};
$('addFriendBtn').onclick = () => openFriends();
$('avatarBtn').onclick = () => openAccount();
$('chipsBtn').onclick = () => (S.me && S.me.bonusReady ? claimBonus() : openAccount());
$('loginBtn').onclick = () => openAuth();
$('tablesRefresh').onclick = () => loadPublic();
async function openBoard() {
  openOverlay(`<h3>🏆 ${t('leaderboard')}</h3><div class="hist" id="boardList"><p class="muted">…</p></div><div class="row"><button class="btn primary" id="bClose">${t('close')}</button></div>`, 'menu');
  $('bClose').onclick = closeOverlay;
  const r = await call('leaderboard');
  const el = $('boardList'); if (!el) return;
  el.innerHTML = r.ok && r.list.length ? r.list.map((u, i) => `<div class="h-row ${u.uid === S.me.uid ? 'me' : ''}"><b>${num(i + 1)}</b><span class="lb-name"><span class="f-av sm">${avHTML(u)}</span> ${esc(u.name)}</span><span>${num(u.stats.points || 0)} · ${num(u.stats.won || 0)} ${t('stats_won')}</span></div>`).join('') : `<p class="muted">${t('no_history')}</p>`;
}

// ---------------- ابزار ----------------
let toastT;
function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hidden'), 2600); }
function showScreen(id) { for (const s of ['home', 'room', 'game', 'poker']) $(s).classList.toggle('hidden', s !== id); }
function applyLang() {
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'fa' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('[data-tp]').forEach(el => { el.placeholder = t(el.dataset.tp); });
  $('langBtn').textContent = S.lang === 'fa' ? 'EN' : 'فا';
  $('soundBtn').textContent = S.sound ? '🔊' : '🔇';
  document.title = t('brand');
  renderGamePick();
  renderCatalog(); render();
}
function cardHTML(c, cls = '') {
  if (!c) return `<div class="card back ${cls}"></div>`;
  const r = RANK[c.r] || c.r, sym = SUIT_SYM[c.s];
  const trump = S.st?.game_state?.trump === c.s ? ' trumpcard' : '';
  return `<div class="card s-${c.s}${c.r > 10 ? ' face' : ''}${trump} ${cls}" data-id="${c.id}"><b>${r}</b><i>${sym}</i><span class="pip">${sym}</span></div>`;
}
const nSeats = () => (S.st && S.st.seats ? S.st.seats.length : 4);
const rel = seat => { const n = nSeats(); const you = S.st && S.st.you >= 0 ? S.st.you : 0; return (seat - you + n) % n; };
const myTeam = () => (S.st && S.st.you >= 0 ? S.st.you : 0) % 2;
const seatName = i => { const s = S.st?.seats[i]; return s ? (S.st.you === i ? t('you') : s.name) : '?'; };


// ---------------- دوستان و دعوت ----------------
S.friends = [];
P.on('friends', list => { S.friends = list; renderLobbyFriends(); if (S.overlayKind === 'friends') renderFriendList(); });

async function openFriends() {
  if (!S.me || S.me.guest) return openAuth();
  const inRoom = S.st && S.st.code && S.st.code !== 'SOLO';
  openOverlay(`<h3>👥 ${t(inRoom ? 'invite_friends' : 'friends')}</h3>
    <div class="code-card"><span class="muted">${t('my_code')}</span><b id="myCode" dir="ltr">…</b>
      <div class="row tight"><button class="btn small" id="copyCode">📋</button><button class="btn small" id="shareCode">${t('share_code')}</button></div></div>
    <form class="add-friend" id="addFriendForm"><input id="friendCode" maxlength="6" dir="ltr" autocomplete="off" autocapitalize="characters" placeholder="${t('friend_code')}"><button class="btn primary">${t('add_friend')}</button></form>
    <div class="hist" id="friendList"></div>
    <div class="row"><button class="btn" id="fClose">${t('close')}</button></div>`, 'friends');
  $('fClose').onclick = closeOverlay;
  const r = await call('friends');
  const code = r.ok ? r.code : '';
  if ($('myCode')) $('myCode').textContent = code || '—';
  $('copyCode').onclick = async () => { try { await navigator.clipboard.writeText(code); toast(code + ' ✓'); } catch { toast(code); } };
  $('shareCode').onclick = async () => {
    const text = t('share_code_text', { code }) + '\n' + location.origin + location.pathname;
    if (navigator.share) { try { await navigator.share({ text }); return; } catch {} }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  };
  $('addFriendForm').onsubmit = async e => {
    e.preventDefault();
    const v = $('friendCode').value.trim(); if (!v) return;
    const res = await act('add_friend', { code: v });
    if (res.ok) { toast(t('friend_added', { name: res.name || '' })); $('friendCode').value = ''; }
  };
  renderFriendList();
}
function renderFriendList() {
  const el = $('friendList'); if (!el) return;
  const inRoom = S.st && S.st.code && S.st.code !== 'SOLO' && S.st.status !== 'finished';
  const inSeat = new Set((S.st?.seats || []).filter(Boolean).map(s => s.name));
  el.innerHTML = S.friends.length ? S.friends.map(f => {
    const here = inRoom && f.room === S.st.code;
    const state = f.online ? (f.room ? t('in_game') : t('online_now')) : t('offline_since');
    return `<div class="f-row"><span class="f-av">${avHTML(f)}<i class="st ${f.online ? 'on' : ''}"></i></span>
      <span class="f-name">${esc(f.name)}<small>${state}</small></span>
      ${inRoom && !here ? `<button class="btn small primary" data-inv="${f.uid}">${t('invite')}</button>` : here ? '<span class="muted">✓</span>' : ''}
      <button class="x" data-rm="${f.uid}" aria-label="remove">×</button></div>`;
  }).join('') : `<p class="muted">${t('no_friends')}</p>`;
  el.onclick = async e => {
    const inv = e.target.closest('[data-inv]'), rm = e.target.closest('[data-rm]');
    if (inv) { const r = await act('invite', { uid: inv.dataset.inv }); if (r.ok) { inv.textContent = t('invited'); inv.disabled = true; } }
    if (rm) { rm.disabled = true; await act('remove_friend', { uid: rm.dataset.rm }); }
  };
}
P.on('invite', inv => {
  sfx.turn(); try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch {}
  const prevKind = S.overlayKind;
  if (['trump', 'match'].includes(prevKind)) return; // وسط کار مهم مزاحم نشویم
  openOverlay(`<div class="center invite-card"><div class="inv-av f-av big">${avHTML(inv)}</div><h3>${t('invite_title', { name: esc(inv.name) })}</h3><p class="muted">${t(inv.game === 'poker' ? 'poker' : 'hokm')} · ${esc(inv.room)}</p></div>
    <div class="row"><button class="btn" id="invNo">${t('later')}</button><button class="btn primary" id="invYes">${t('join_game')}</button></div>`, 'invite');
  $('invNo').onclick = () => { closeOverlay(); call('answer_invite', { from: inv.from, accept: false }); };
  $('invYes').onclick = async () => { closeOverlay(); await act('answer_invite', { from: inv.from, room: inv.room, accept: true }); };
});
P.on('banned', b => {
  S.st = null; showScreen('home');
  openOverlay(`<div class="center"><h3>⛔ ${t('banned')}</h3>${b && b.reason && b.reason !== '-' ? `<p class="muted">${t('banned_reason', { r: esc(b.reason) })}</p>` : ''}</div>
    <div class="row"><button class="btn" id="bOut">${t('logout')}</button></div>`, 'banned');
  $('bOut').onclick = async () => { closeOverlay(); await call('logout'); };
});

// ---------------- پنل مدیریت ----------------
let adminTab = 'users', adminData = null, adminQ = '';
async function openAdmin() {
  openOverlay(`<h3>⚙️ ${t('admin')}</h3><div id="adminBody"><p class="muted">…</p></div>`, 'admin');
  $('sheet').classList.add('wide');
  await loadAdmin();
}
async function loadAdmin() {
  const r = await act('admin_overview'); if (!r.ok) return;
  adminData = r; renderAdmin();
}
function fmtDate(ts) { return ts ? new Date(ts).toLocaleDateString(S.lang === 'fa' ? 'fa-IR' : 'en-GB') : '—'; }
function renderAdmin() {
  const el = $('adminBody'); if (!el || !adminData) return;
  const d = adminData, T = d.totals;
  const tiles = [['a_total', T.users], ['a_online', T.online], ['a_games', T.games], ['a_active_rooms', T.rooms]]
    .map(([k, v]) => `<div><b>${num(v)}</b><span>${t(k)}</span></div>`).join('');
  const q = adminQ.toLowerCase();
  const users = d.users.filter(u => !q || String(u.name || '').toLowerCase().includes(q) || String(u.code || '').toLowerCase().includes(q));
  const body = adminTab === 'users'
    ? `<input class="a-search" id="aSearch" value="${esc(adminQ)}" placeholder="${t('a_search')}">
       <div class="a-list">${users.map(u => `
        <div class="a-row ${u.banned ? 'banned' : ''}">
          <span class="f-av">${avHTML(u)}<i class="st ${u.online ? 'on' : ''}"></i></span>
          <span class="f-name">${esc(u.name || '?')} ${u.banned ? `<em>${t('a_banned_tag')}</em>` : ''}<small>🪙 <bdi dir="ltr">${fmtC(u.chips)}</bdi> · ${num(u.stats.played || 0)} ${t('a_games')} · <bdi dir="ltr">${esc(u.code || '')}</bdi></small>
            <small>${t('a_joined')}: ${fmtDate(u.createdAt)} · ${t('a_last')}: ${u.online ? t('online_now') : fmtDate(u.lastSeen)}</small></span>
          ${u.admin ? '<span class="muted">👑</span>' : `<span class="a-acts">
            <button class="btn small" data-a="chips" data-u="${u.uid}">🪙</button>
            <button class="btn small" data-a="rename" data-u="${u.uid}">✏️</button>
            <button class="btn small" data-a="reset" data-u="${u.uid}">↺</button>
            ${u.banned ? `<button class="btn small" data-a="unban" data-u="${u.uid}">${t('a_unban')}</button>` : `<button class="btn small danger" data-a="ban" data-u="${u.uid}">${t('a_ban')}</button>`}</span>`}
        </div>`).join('')}</div>`
    : `<div class="a-list">${d.rooms.length ? d.rooms.map(r => `
        <div class="a-row"><span class="f-av">🃏${r.online ? '<i class="st on"></i>' : ''}</span>
          <span class="f-name" dir="auto"><b dir="ltr">${esc(r.code)}</b> · ${esc(r.status)}<small>${esc(r.players.join('، ') || '—')} · ${fmtDate(r.createdAt)}</small></span>
          <span class="a-acts"><button class="btn small danger" data-a="close" data-c="${esc(r.code)}">${t('a_close')}</button></span></div>`).join('') : `<p class="muted">${t('a_no_rooms')}</p>`}</div>`;
  el.innerHTML = `<div class="stats-grid four">${tiles}</div>
    <div class="seg tabs"><button data-tab="users" class="${adminTab === 'users' ? 'on' : ''}">${t('a_users')} (${num(d.users.length)})</button><button data-tab="rooms" class="${adminTab === 'rooms' ? 'on' : ''}">${t('a_rooms')} (${num(d.rooms.length)})</button></div>
    ${body}
    <div class="a-confirm hidden" id="aConfirm"></div>
    <div class="row"><button class="btn" id="aRefresh">↻</button><button class="btn primary" id="aClose">${t('close')}</button></div>`;
  $('aClose').onclick = () => { $('sheet').classList.remove('wide'); closeOverlay(); };
  $('aRefresh').onclick = loadAdmin;
  const s = $('aSearch'); if (s) s.oninput = () => { adminQ = s.value; const pos = s.selectionStart; renderAdmin(); const n = $('aSearch'); n.focus(); n.setSelectionRange(pos, pos); };
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { adminTab = b.dataset.tab; renderAdmin(); });
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => adminAction(b.dataset.a, b.dataset.u, b.dataset.c));
}
// تأیید داخل خود صفحه (بدون پنجره‌ی مرورگر)
function adminAction(kind, uid, code) {
  const u = adminData.users.find(x => x.uid === uid) || {};
  const box = $('aConfirm');
  const field = kind === 'chips' ? `<input id="aInput" type="number" inputmode="numeric" placeholder="${t('a_chips_ph')}">` : kind === 'rename' ? `<input id="aInput" value="${esc(u.name || '')}" maxlength="18" placeholder="${t('a_new_name')}">` : kind === 'ban' ? `<input id="aInput" maxlength="80" placeholder="${t('a_reason')}">` : '';
  const msg = kind === 'chips' ? t('a_chips_msg', { name: esc(u.name), n: fmtC(u.chips) }) : kind === 'ban' ? t('a_confirm_ban', { name: esc(u.name) }) : kind === 'reset' ? t('a_confirm_reset', { name: esc(u.name) }) : kind === 'close' ? t('a_confirm_close', { code: esc(code) }) : kind === 'rename' ? t('a_rename') + ': ' + esc(u.name) : esc(u.name);
  box.innerHTML = `<p>${msg}</p>${field}<div class="row tight"><button class="btn small" id="aNo">${t('cancel')}</button><button class="btn small primary" id="aYes">${t('confirm')}</button></div>`;
  box.classList.remove('hidden'); box.scrollIntoView({ block: 'nearest' });
  $('aNo').onclick = () => box.classList.add('hidden');
  $('aYes').onclick = async () => {
    const v = $('aInput') ? $('aInput').value : '';
    const map = { ban: ['admin_ban', { uid, reason: v }], unban: ['admin_unban', { uid }], reset: ['admin_reset_stats', { uid }], rename: ['admin_rename', { uid, name: v }], close: ['admin_close_room', { code }], chips: ['admin_chips', { uid, delta: v }] };
    const r = await act(...map[kind]);
    if (r.ok) { toast(t('done_ok')); await loadAdmin(); }
  };
  if (kind === 'unban') $('aYes').click();
}

// ---------------- خانه ----------------
S.game = store.get('game', 'hokm');
S.stakes = store.get('stakes', 'low');
function renderStakes() {
  const el = $('stakesPick'), me = S.me;
  el.classList.toggle('hidden', S.game !== 'poker' || !me || !me.stakes);
  if (S.game !== 'poker' || !me || !me.stakes) return;
  el.innerHTML = Object.keys(me.stakes).map(k => {
    const st = me.stakes[k], bb = 20 * st.scale;
    return `<button class="sk ${S.stakes === k ? 'on' : ''}" data-stakes="${k}" role="radio" aria-checked="${S.stakes === k}"><b>${t('stakes_' + k)}</b><span dir="ltr">${fmtC(st.buyIn)}</span><small dir="ltr">${fmtC(bb / 2)}/${fmtC(bb)}</small></button>`;
  }).join('');
}
function renderGamePick() {
  const el = $('gamePick'); if (!el) return;
  renderStakes();
  el.innerHTML = [['hokm', '♠', 'hokm'], ['poker', '🂡', 'poker']].map(([k, ic, lbl]) =>
    `<button class="gp ${S.game === k ? 'on' : ''}" data-game="${k}" role="tab" aria-selected="${S.game === k}"><span>${ic}</span>${t(lbl)}</button>`).join('');
  $('heroTitle').textContent = t(S.game);
  $('heroDesc').textContent = t(S.game + '_desc');
  $('heroArt').classList.toggle('poker', S.game === 'poker');
}
function renderCatalog() {
  const games = [['shelem', '🃏'], ['backgammon', '🎲'], ['crossword', '🔤'], ['kids', '🧩'], ['strategy', '🏰']];
  $('catalog').innerHTML = games.map(([k, ic]) =>
    `<div class="game-tile"><div class="ic">${ic}</div><b>${t(k)}</b><small>${t(k + '_d')} · ${t('soon')}</small></div>`).join('');
}
async function saveProfile() {}
async function loadPublic() {
  const r = await call('public_rooms');
  const el = $('publicRooms');
  if (!r.ok || !r.rooms.length) { el.innerHTML = `<p class="muted small">${t('no_tables')}</p>`; return; }
  el.innerHTML = r.rooms.slice().reverse().map(x => {
    const poker = x.game === 'poker';
    const st = poker && S.me && S.me.stakes ? S.me.stakes[x.stakes || 'low'] : null;
    return `<div class="tb">
      <span class="tb-ic ${poker ? 'pk' : ''}">${poker ? '🂡' : '♠'}</span>
      <span class="tb-main"><b>${t(poker ? 'poker' : 'hokm')}${st ? ` · <span dir="ltr">${fmtC(st.buyIn)}</span>` : ''}</b><small>${esc(x.players.join('، ') || x.code)} · ${t('seats_free', { n: num(x.free) })}</small></span>
      <button class="btn small primary" data-join="${x.code}">${t('join')}</button></div>`;
  }).join('');
}


// عکس: برش مربعی، کوچک‌سازی و فشرده‌سازی روی خود دستگاه
$('photoInput').onchange = async e => {
  const f = e.target.files && e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (!/^image\//.test(f.type)) return toast(t('bad_photo'));
  try {
    const url = URL.createObjectURL(f);
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const size = 160, c = document.createElement('canvas'); c.width = c.height = size;
    const k = Math.min(img.naturalWidth, img.naturalHeight);
    c.getContext('2d').drawImage(img, (img.naturalWidth - k) / 2, (img.naturalHeight - k) / 2, k, k, 0, 0, size, size);
    URL.revokeObjectURL(url);
    let q = 0.82, data = c.toDataURL('image/jpeg', q);
    while (data.length > 36000 && q > 0.3) { q -= 0.12; data = c.toDataURL('image/jpeg', q); }
    const r = await act('profile', { photo: data });
    if (r.ok) toast(t('photo_saved'));
  } catch (err) { toast(t('bad_photo')); }
};
$('langBtn').onclick = () => { S.lang = S.lang === 'fa' ? 'en' : 'fa'; store.set('lang', S.lang); applyLang(); };
$('soundBtn').onclick = () => { S.sound = !S.sound; store.set('sound', S.sound); applyLang(); };
$('stakesPick').onclick = e => { const b = e.target.closest('[data-stakes]'); if (!b) return; S.stakes = b.dataset.stakes; store.set('stakes', S.stakes); renderStakes(); };
$('gamePick').onclick = e => { const b = e.target.closest('[data-game]'); if (!b) return; S.game = b.dataset.game; store.set('game', S.game); renderGamePick(); };
$('soloBtn').onclick = () => act('create_room', { solo: true, target: store.get('target', 7), game: S.game, stakes: S.stakes });
$('createBtn').onclick = () => act('create_room', { target: store.get('target', 7), game: S.game, stakes: S.stakes });
$('quickBtn').onclick = () => act('quick_match', { game: S.game });
$('joinForm').onsubmit = e => { e.preventDefault(); const c = $('codeInput').value.trim(); if (c) act('join_room', { code: c }); };
$('publicRooms').onclick = async e => { const c = e.target.closest('[data-join]')?.dataset.join; if (c) act('join_room', { code: c }); };

// ---------------- اتاق انتظار ----------------
function inviteLink() { return location.origin + location.pathname + '?room=' + S.st.code; }
function renderRoom() {
  const st = S.st;
  $('roomCode').textContent = st.code;
  $('waLink').href = 'https://wa.me/?text=' + encodeURIComponent(t(st.game === 'poker' ? 'poker_invite_text' : 'invite_text', { code: st.code }) + '\n' + inviteLink());
  $('roomTitle').textContent = t(st.game === 'poker' ? 'poker' : 'hokm') + ' · ' + t('waiting_room');
  const slot = i => {
    const s = st.seats[i];
    const teamCls = st.game === 'poker' ? 'team-us' : i % 2 === 0 ? 'team-us' : '';
    if (!s) {
      const hostBtns = st.isHost ? `<div class="tiny"><button data-bot="${i}">${t('add_bot')}</button></div>` : '';
      return `<div class="slot s${rel(i)}"><button class="empty" data-sit="${i}" aria-label="${t('sit_here')}">＋</button><span class="nm">${t('sit_here')}</span>${hostBtns}</div>`;
    }
    const tag = s.kind === 'bot' ? t('bot') : s.isHost ? t('host') : '';
    const canRemove = st.isHost && st.you !== i;
    return `<div class="slot s${rel(i)}"><div class="av ${teamCls} ${s.connected ? '' : 'off'}">${avHTML(s)}</div>
      <span class="nm">${esc(st.you === i ? t('you') : s.name)}</span>
      <div class="tiny">${tag ? `<span class="cnt">${tag}</span>` : ''}${canRemove ? `<button data-clear="${i}">${t('remove')}</button>` : ''}</div></div>`;
  };
  const poker = st.game === 'poker';
  $('seatGrid').classList.toggle('six', poker);
  $('seatGrid').innerHTML = st.seats.map((_, i) => slot(i)).join('') + (poker ? '' : `<div class="teams">${t('team_note')}</div>`);
  const tg = [3, 5, 7, 10].map(n => `<button class="${st.target === n ? 'on' : ''}" data-target="${n}" ${st.isHost ? '' : 'disabled'}>${num(n)}</button>`).join('');
  const vis = st.isHost ? `<div class="seg"><span>${t('visibility')}</span><button class="${!st.isPublic ? 'on' : ''}" data-pub="0">${t('private')}</button><button class="${st.isPublic ? 'on' : ''}" data-pub="1">${t('public')}</button></div>` : '';
  const stk = poker && S.me && S.me.stakes ? `<div class="seg"><span>${t('stakes_label')}</span>${Object.keys(S.me.stakes).map(k => `<button class="${st.stakes === k ? 'on' : ''}" data-stk="${k}" ${st.isHost ? '' : 'disabled'}>${t('stakes_' + k)} · <span dir="ltr">${fmtC(S.me.stakes[k].buyIn)}</span></button>`).join('')}</div>` : '';
  $('roomSettings').innerHTML = (poker ? stk : `<div class="seg"><span>${t('target_label')}</span>${tg}</div>`) + vis;
  $('startBtn').classList.toggle('hidden', !st.isHost);
  $('startHint').textContent = st.isHost ? t('start_hint') : t('wait_host');
}
$('seatGrid').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.sit) act('take_seat', { seat: +b.dataset.sit });
  else if (b.dataset.bot) act('add_bot', { seat: +b.dataset.bot });
  else if (b.dataset.clear) act('clear_seat', { seat: +b.dataset.clear });
};
$('roomSettings').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.target) { store.set('target', +b.dataset.target); act('settings', { target: +b.dataset.target }); }
  if (b.dataset.pub) act('settings', { isPublic: b.dataset.pub === '1' });
  if (b.dataset.stk) act('settings', { stakes: b.dataset.stk });
};
$('startBtn').onclick = () => act('start');
$('inviteFriendsBtn').onclick = () => openFriends();
$('roomLeave').onclick = () => leave();
$('copyLink').onclick = async () => {
  const link = inviteLink();
  if (navigator.share && touch) { try { await navigator.share({ title: t('brand'), text: t('invite_text', { code: S.st.code }), url: link }); return; } catch {} }
  try { await navigator.clipboard.writeText(link); toast(t('link_copied')); } catch { toast(link); }
};
async function leave() { await call('leave_room'); S.st = null; S.chat = []; closeOverlay(); showScreen('home'); loadPublic(); renderAccount(); }

// ---------------- میز بازی ----------------
function renderScore(g) {
  const us = myTeam(), them = 1 - us;
  const st = S.st;
  const team = tm => [0, 1, 2, 3].filter(i => i % 2 === tm).map(i => st.seats[i] ? `<span class="mini-av">${avHTML(st.seats[i])}</span>` : '');
  const pips = (n, cls) => Array.from({ length: 7 }, (_, i) => `<i class="pip-dot ${i < n ? 'on ' + cls : ''}"></i>`).join('');
  const showTricks = g.phase !== 'pick_hakem' && g.phase !== 'choose_trump';
  const trump = g.trump ? `<span class="sb-trump ${'HD'.includes(g.trump) ? 'red' : ''}" title="${t(g.trump)}">${SUIT_SYM[g.trump]}</span>` : `<span class="sb-trump empty">?</span>`;
  const block = (tm, cls, label) => `
    <div class="sb-team ${cls}">
      <div class="sb-top"><span class="sb-avs">${team(tm).join('')}</span><span class="sb-label">${label}</span><b class="sb-score">${g.scores[tm]}</b></div>
      <div class="sb-pips" aria-label="${num(g.tricksWon[tm])} ${t('tricks')}">${showTricks ? pips(g.tricksWon[tm], cls) : ''}</div>
    </div>`;
  $('scoreboard').innerHTML = block(us, 'us', t('us')) +
    `<div class="sb-mid">${trump}<span class="sb-target">${t('to')} ${g.target}</span></div>` +
    block(them, 'them', t('them'));
  // امتیاز تازه
  const prevG = S.prev?.game_state;
  if (prevG && prevG.scores) [us, them].forEach((tm, k) => {
    if (g.scores[tm] > prevG.scores[tm]) $('scoreboard').querySelectorAll('.sb-score')[k].classList.add('bump');
  });
}
function renderSeats(g) {
  const st = S.st;
  for (let i = 0; i < 4; i++) {
    const s = st.seats[i]; const r = rel(i); const el = $('seat' + r);
    if (!s) { el.innerHTML = ''; continue; }
    const isTurn = g && (g.phase === 'play' ? g.turn === i : g.phase === 'choose_trump' && g.hakem === i);
    const crown = g && g.hakem === i && g.phase !== 'pick_hakem' ? '<span class="crown">👑</span>' : '';
    const team = i % 2 === myTeam() ? 'team-us' : '';
    const extra = s.autoplay ? ` · ${t('autoplay_badge')}` : !s.connected ? ` · ${t('offline')}` : '';
    const cnt = r !== 0 && g && g.counts && g.counts[i] ? `<span class="cnt">${num(g.counts[i])} 🂠${extra}</span>` : extra ? `<span class="cnt">${extra}</span>` : '';
    const bubble = el.querySelector('.bubble');
    el.classList.toggle('is-turn', !!isTurn);
    el.innerHTML = `<div class="av ${team} ${s.connected ? '' : 'off'} ${isTurn ? 'turn' : ''}" data-seat="${i}">${avHTML(s)}${crown}${isTurn ? `<span class="turn-tag">${t('turn_label')}</span>` : ''}</div><span class="nm">${esc(r === 0 && st.you === i ? t('you') : s.name)}</span>${cnt}`;
    if (bubble) el.appendChild(bubble);
  }
}
let revealTimer = null, collectTimer = null;
function renderCenter(g) {
  const medal = $('trumpMedal');
  if (g.trump) { medal.textContent = SUIT_SYM[g.trump]; medal.className = 'trump-medal' + ('HD'.includes(g.trump) ? ' red' : ''); medal.title = t(g.trump); }
  else medal.className = 'trump-medal hidden';

  const trickEl = $('trick');
  const prevG = S.prev?.game_state;
  clearTimeout(collectTimer);
  if (g.phase === 'pick_hakem' && g.hakemReveal) {
    if (prevG?.phase !== 'pick_hakem') runReveal(g);
    return;
  }
  clearInterval(revealTimer); revealTimer = null;
  trickEl.className = 'trick';
  const prevIds = new Set((prevG?.trick || []).map(x => x.card.id));
  const done = g.phase === 'trick_done';
  trickEl.classList.toggle('decided', done);
  trickEl.innerHTML = g.trick.map(x => cardHTML(x.card, 'p' + rel(x.seat) + (prevIds.has(x.card.id) ? '' : ' enter') + (done ? (x.seat === g.trickWinner ? ' win' : ' lose') : ''))).join('');
  if (done && prevG?.phase !== 'trick_done') showTrickWin(g.trickWinner);
  if (g.trick.length > (prevG?.trick?.length || 0) || (prevG && prevG.trick.length && !g.trick.length)) sfx.card();
  if (done) collectTimer = setTimeout(() => trickEl.classList.add('go-' + rel(g.trickWinner)), 1000);

  $('centerMsg').innerHTML = g.phase === 'choose_trump' && g.hakem !== S.st.you ? `👑 ${esc(seatName(g.hakem))}` : '';
}
// نشان برنده‌ی دست کنار بازیکن
function showTrickWin(seat) {
  const el = $('seat' + rel(seat)); if (!el) return;
  el.querySelector('.trick-win')?.remove();
  const b = document.createElement('div');
  b.className = 'trick-win ' + (seat % 2 === myTeam() ? 'us' : 'them');
  b.textContent = '+1';
  el.appendChild(b);
  setTimeout(() => b.remove(), 1500);
  sfx.trick();
}
function runReveal(g) {
  const trickEl = $('trick'); trickEl.className = 'trick'; trickEl.innerHTML = '';
  $('centerMsg').textContent = t('picking_hakem');
  clearInterval(revealTimer);
  let k = 0; const list = g.hakemReveal;
  const piles = {};
  revealTimer = setInterval(() => {
    if (k >= list.length) {
      clearInterval(revealTimer); revealTimer = null;
      $('centerMsg').textContent = t('hakem_is', { name: seatName(g.hakem) });
      return;
    }
    const { seat, card } = list[k++];
    piles[rel(seat)] = card;
    trickEl.innerHTML = Object.entries(piles).map(([r, c]) => cardHTML(c, 'p' + r + (c.r === 14 ? ' win' : ''))).join('');
    sfx.card();
  }, 150);
}
function renderHand(g) {
  const st = S.st, handEl = $('hand');
  if (st.you < 0) { handEl.innerHTML = `<p class="muted">${t('spectating')}</p>`; return; }
  const hand = g.phase === 'choose_trump' && g.hakem !== st.you ? [] : g.hand;
  const legal = new Set(g.legal);
  const myTurn = g.phase === 'play' && g.turn === st.you;
  handEl.classList.toggle('myturn', myTurn);
  if (S.sel && !legal.has(S.sel)) S.sel = null;
  handEl.innerHTML = hand.map((c, i) => {
    const gap = '';
    const cls = myTurn ? (legal.has(c.id) ? 'legal' : 'dim') : '';
    return cardHTML(c, cls + gap + (S.sel === c.id ? ' sel' : ''));
  }).join('');
  // کارت‌ها همیشه در عرض صفحه جا شوند
  const first = handEl.querySelector('.card');
  if (first && hand.length > 1) {
    const cw = first.getBoundingClientRect().width, avail = handEl.clientWidth - 16;
    const ov = Math.min(-cw * 0.28, (avail - cw) / (hand.length - 1) - cw);
    handEl.style.setProperty('--ov', ov + 'px');
  }
  const prevG = S.prev?.game_state;
  if (myTurn && !(prevG && prevG.phase === 'play' && prevG.turn === st.you)) {
    sfx.turn();
    try { if (navigator.vibrate) navigator.vibrate(60); } catch {}
  }
  renderTurnBar(g);
}
function renderTurnBar(g) {
  const st = S.st, bar = $('turnBar'); if (!bar) return;
  const mine = (g.phase === 'play' && g.turn === st.you) || (g.phase === 'choose_trump' && g.hakem === st.you);
  bar.textContent = mine ? t('your_turn') : '';
  bar.classList.toggle('mine', mine);
  bar.classList.toggle('hidden', !mine);
}
let playing = false;
$('hand').addEventListener('click', async e => {
  const el = e.target.closest('.card'); if (!el || !S.st) return;
  const g = S.st.game_state; if (!g) return;
  if (g.phase !== 'play' || g.turn !== S.st.you || !el.classList.contains('legal')) return shake(el);
  if (playing) return;
  playing = true;
  el.classList.add('playing');
  const r = await act('play', { card: el.dataset.id });
  playing = false;
  if (!r.ok) { el.classList.remove('playing'); renderHand(S.st.game_state); }
});
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); try { navigator.vibrate && navigator.vibrate(30); } catch {} }

function renderOverlays(g) {
  const st = S.st, prevG = S.prev?.game_state;
  if (g.phase === 'choose_trump' && g.hakem === st.you) {
    const key = g.handNo + ':' + g.hand.map(c => c.id).join(',');
    if (S.trumpSent === g.handNo) return;
    if (S.overlayKind !== 'trump' || S.trumpKey !== key) { S.trumpKey = key; openTrump(g); }
    return;
  }
  if (g.phase === 'hand_over' && prevG?.phase !== 'hand_over') { openHandOver(g); return; }
  if (g.phase === 'match_over') { if (S.overlayKind !== 'match') openMatchOver(g); return; }
  if (['trump', 'hand', 'match'].includes(S.overlayKind)) closeOverlay();
}
function openOverlay(html, kind) { S.overlayKind = kind; $('sheet').classList.toggle('wide', kind === 'admin' || kind === 'account'); $('sheet').innerHTML = html; $('overlay').classList.remove('hidden'); }
function closeOverlay() { S.overlayKind = null; $('overlay').classList.add('hidden'); }
$('overlay').addEventListener('click', e => {
  if (S.overlayKind === 'hand' || (e.target.id === 'overlay' && ['menu', 'friends', 'account'].includes(S.overlayKind))) closeOverlay();
});

function openTrump(g) {
  const five = g.hand.length ? g.hand.map(c => cardHTML(c)).join('') : '<p class="muted">…</p>';
  const btns = ['S', 'H', 'D', 'C'].map(s => `<button class="${'HD'.includes(s) ? 'red' : ''}" data-suit="${s}">${SUIT_SYM[s]}<span>${t(s)}</span></button>`).join('');
  openOverlay(`<h3>${t('choose_trump_title')} 👑</h3><div class="five">${five}</div><div class="suit-grid">${btns}</div>`, 'trump');
  $('sheet').querySelector('.suit-grid').onclick = async e => {
    const b = e.target.closest('button'); if (!b || S.trumpSent === g.handNo) return;
    S.trumpSent = g.handNo;
    $('sheet').querySelectorAll('.suit-grid button').forEach(x => { x.disabled = true; x.classList.toggle('picked', x === b); });
    const r = await act('choose_trump', { suit: b.dataset.suit });
    if (r.ok) closeOverlay(); else { S.trumpSent = null; S.trumpKey = null; renderOverlays(S.st.game_state); }
  };
}
function openHandOver(g) {
  const h = g.lastHand; if (!h) return;
  const won = h.winTeam === myTeam();
  const kind = h.kind === 'hakem_kot' ? t('hakem_kot') : h.kind === 'kot' ? t('kot') : t('plus1');
  won ? sfx.win() : sfx.lose();
  const us = myTeam();
  openOverlay(`<div class="center"><h3>${won ? t('hand_won_us') : t('hand_won_them')}</h3>
    <div class="big-result">${kind}</div>
    <div class="score-line"><span>${t('us')} <b>${num(g.scores[us])}</b></span><span>${t('them')} <b>${num(g.scores[1 - us])}</b></span></div>
    <p class="muted">${t('to')} ${num(g.target)}</p></div>`, 'hand');
}
function openMatchOver(g) {
  const won = g.matchWinner === myTeam();
  won ? sfx.win() : sfx.lose();
  const us = myTeam();
  const host = S.st.isHost;
  openOverlay(`<div class="center"><div class="big-result">${won ? t('match_won') : t('match_lost')}</div>
    <div class="score-line"><span>${t('us')} <b>${num(g.scores[us])}</b></span><span>${t('them')} <b>${num(g.scores[1 - us])}</b></span></div></div>
    <div class="row">${host ? `<button class="btn primary" id="rematchBtn">${t('rematch')}</button>` : ''}
    ${host && S.st.code !== 'SOLO' ? `<button class="btn" id="backRoomBtn">${t('back_room')}</button>` : ''}
    <button class="btn" id="leaveBtn2">${t('leave')}</button></div>`, 'match');
  $('rematchBtn')?.addEventListener('click', () => act('start'));
  $('backRoomBtn')?.addEventListener('click', () => act('back_to_lobby'));
  $('leaveBtn2').onclick = () => leave();
}
function openMenu() {
  const me = S.st.seats[S.st.you];
  const auto = me?.autoplay;
  openOverlay(`<h3>${t('menu')}</h3><div class="menu">
    <button class="btn" id="mAuto">${auto ? t('autoplay_on') : t('autoplay_off')}</button>
    <button class="btn" id="mSound">${S.sound ? t('sound_on') : t('sound_off')}</button>
    <button class="btn" id="mLang">${t('language')}</button>
    ${S.st.code === 'SOLO' ? '' : `<button class="btn" id="mFriends">👥 ${t('invite_friends')}</button><button class="btn" id="mInvite">${t('copy_link')} · ${S.st.code}</button>`}
    <button class="btn" id="mLeave">${t('leave')}</button>
    <button class="btn primary" id="mClose">${t('close')}</button></div>`, 'menu');
  $('mAuto').onclick = async () => { await act('autoplay', { value: !auto }); closeOverlay(); };
  $('mSound').onclick = () => { S.sound = !S.sound; store.set('sound', S.sound); applyLang(); openMenu(); };
  $('mLang').onclick = () => { S.lang = S.lang === 'fa' ? 'en' : 'fa'; store.set('lang', S.lang); applyLang(); openMenu(); };
  if ($('mInvite')) $('mInvite').onclick = () => $('copyLink').click();
  if ($('mFriends')) $('mFriends').onclick = () => openFriends();
  $('mLeave').onclick = () => {
    openOverlay(`<h3>${t('confirm_leave')}</h3>${S.st && S.st.game === 'poker' && S.st.code !== 'SOLO' ? `<p class="muted">${t('leave_forfeit')}</p>` : ''}<div class="row"><button class="btn primary" id="yl">${t('yes_leave')}</button><button class="btn" id="nl">${t('close')}</button></div>`, 'menu');
    $('yl').onclick = () => leave();
    $('nl').onclick = closeOverlay;
  };
  $('mClose').onclick = closeOverlay;
}
$('menuBtn').onclick = openMenu;

// تایمر نوبت
setInterval(() => {
  const st = S.st; if (!st || !st.deadline) return;
  const left = Math.max(0, st.deadline - (Date.now() + S.offset));
  const p = left / (st.turnSeconds * 1000);
  document.querySelectorAll('.av.turn').forEach(el => el.style.setProperty('--p', p.toFixed(3)));
}, 200);

// ---------------- گفتگو ----------------
function badge() { const b = $('chatBadge'); b.textContent = num(S.unread); b.classList.toggle('hidden', !S.unread); }
function renderChat() {
  const log = $('chatLog');
  log.innerHTML = S.chat.map(m => m.sys
    ? `<div class="sys">${esc(t(m.key, m.params || {}))}</div>`
    : `<div class="m"><b>${m.photo ? '' : esc(m.avatar || '')} ${esc(m.name)}</b>${esc(m.emote || m.text)}</div>`).join('');
  log.scrollTop = log.scrollHeight;
}
function showBubble(seat, text, emo) {
  if (!S.st || S.st.status === 'waiting') return;
  if (S.st.game === 'poker') return window.PokerUI && window.PokerUI.bubble(seat, text, emo);
  const el = $('seat' + rel(seat)); if (!el) return;
  el.querySelector('.bubble')?.remove();
  const b = document.createElement('div'); b.className = 'bubble' + (emo ? ' emo' : ''); b.textContent = text;
  el.appendChild(b); setTimeout(() => b.remove(), 3200);
}
$('chatBtn').onclick = () => { $('chatDrawer').classList.remove('hidden'); S.unread = 0; badge(); renderChat(); setTimeout(() => $('chatInput').focus(), 50); };
$('chatClose').onclick = () => $('chatDrawer').classList.add('hidden');
$('chatForm').onsubmit = e => { e.preventDefault(); const v = $('chatInput').value.trim(); if (!v) return; $('chatInput').value = ''; act('chat', { text: v }); };
$('emotes').innerHTML = EMOTES.map(e => `<button data-e="${e}">${e}</button>`).join('');
$('emotes').onclick = e => { const v = e.target.dataset.e; if (v) act('chat', { emote: v }); };

// ---------------- رندر اصلی ----------------
function render() {
  const st = S.st;
  if (!st) return;
  if (st.status === 'waiting') { closeOverlayIfGame(); showScreen('room'); renderRoom(); return; }
  if (st.game === 'poker') { showScreen('poker'); if (st.game_state) window.PokerUI.render(st, S.prev && S.prev.game === 'poker' ? S.prev : null); return; }
  showScreen('game');
  const g = st.game_state; if (!g) return;
  renderScore(g); renderSeats(g); renderCenter(g); renderHand(g); renderOverlays(g);
}
function closeOverlayIfGame() { if (['trump', 'hand', 'match'].includes(S.overlayKind)) closeOverlay(); }

window.addEventListener('resize', () => { if (S.st?.game_state && S.st.game !== 'poker') renderHand(S.st.game_state); });
// ابزارهای مشترک برای میز پوکر
window.DH = { S, $, t, num, esc, act, call, cardHTML, avHTML, sfx, toast, openOverlay, closeOverlay, openMenu, openFriends, leave, rel, store, I18N };
applyLang();
P.boot();
})();
