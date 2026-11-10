const fs=require('fs'),P=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const mod=(name,src)=>`(function(){const module={exports:{}};const require=(n)=>n==='crypto'?{randomInt:(a,b)=>b===undefined?Math.floor(Math.random()*a):a+Math.floor(Math.random()*(b-a))}:window.__mods[n.includes('engine')?'engine':n];\n${src}\nwindow.__mods['${name}']=module.exports;})();`;
const html=P('public/index.html');
const body=html.slice(html.indexOf('<div id="app">'),html.indexOf('<script'));
const extra=`
:root{color-scheme:dark}
body{background:var(--lapis)}
#createBtn,#quickBtn,#joinForm,#publicRooms,#mInvite,#backRoomBtn,#chatBtn{display:none!important}
.offline-note{margin-top:12px;font-size:.88rem;color:#d4ecef;background:rgba(10,40,48,.45);padding:10px 12px;border-radius:12px}`;
const out=`<title>دورهمی حکم</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lalezar&family=Vazirmatn:wght@400;500;700;800&display=swap" rel="stylesheet">
<style>${P('public/style.css')}${extra}</style>
${body.replace('<div class="public-rooms" id="publicRooms"></div>','<div class="public-rooms" id="publicRooms"></div><p class="offline-note">این نسخه‌ی تکی است: شما و ۳ ربات. بازی آنلاین با دوستان بعد از راه‌اندازی سرور فعال می‌شود.</p>')}
<script>window.__mods={};
${mod('engine',P('server/games/hokm/engine.js'))}
${mod('bot',P('server/games/hokm/bot.js'))}
${P('offline/local-server.js')}
${P('public/app.js')}
</script>`;
fs.writeFileSync(__dirname+'/../../dorehami-solo.html',out);console.log('ok',out.length);
