const APP_NAME='Parkside';
const STREAM=[['YouTube','https://www.youtube.com','#e62117',true],['Netflix','https://www.netflix.com','#b20710'],['Instagram','https://www.instagram.com','#c13584'],['Disney+','https://www.disneyplus.com','#113ccf'],['Hulu','https://www.hulu.com','#16a35a'],['Max','https://play.max.com','#002be7'],['Prime Video','https://www.primevideo.com','#0088c2'],['Spotify','https://open.spotify.com','#1aa34a']];
const PROJECTS=[
 {name:'Foodie',img:'img/foodie.jpg',site:'https://foodie-fvvd.onrender.com',grok:'Continue working on my Foodie app'},
 {name:'Ripple Gear',img:'img/ripple.jpg',site:'https://ripple-gear-bpmolina-0b08.wix-site-host.com',grok:'Continue working on Ripple Gear'},
 {name:'Grok',img:'img/grok.jpg',site:'https://grok.com',grok:'Pick up where I left off'}];
const RG='https://ripple-gear-bpmolina-0b08.wix-site-host.com/games/';
const GAMES=[['Apex Run','games/apex-run/index.html','apex-run'],['Spinrush','games/spinrush/index.html','spinrush'],['Ringfall 3D','games/ringfall-3d/index.html','ringfall-3d'],['Frostfall',RG+'frostfall/index.html','frostfall'],['Graveline',RG+'graveline/index.html','graveline'],['Ringfall',RG+'ringfall/index.html','ringfall']];
const KEY='parkside.v2';const st=JSON.parse(localStorage.getItem(KEY)||'{}');const save=()=>localStorage.setItem(KEY,JSON.stringify(st));
const $=s=>document.querySelector(s);document.title=APP_NAME;$('#appName').textContent=APP_NAME;
const fs=u=>'https://www.youtube.com/redirect?q='+encodeURIComponent(u);
const grokUrl=q=>'https://grok.com/?q='+encodeURIComponent(q);
$('#streamRow').innerHTML=STREAM.map(([n,u,c,y])=>`<a class="t s" href="${y?fs(u):u}" style="background:linear-gradient(150deg,${c},#07080c 135%)">${n}</a>`).join('');
$('#projRow').innerHTML=PROJECTS.map(p=>`<div class="t proj shade"><img src="${p.img}" alt="${p.name}"><span class="lbl">${p.name}</span><div class="links"><a class="go" href="${grokUrl(p.grok)}">Grok ↗</a><a href="${p.site}">Open ↗</a></div></div>`).join('');
$('#gameRow').innerHTML=GAMES.map(([n,u,i])=>`<a class="t shade" href="${u}"><img src="img/games/${i}.jpg" alt="${n}"><span class="lbl">${n}</span><span class="play">▶</span></a>`).join('');
$('#podBtn').href=fs('https://www.youtube.com/podcasts');
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!st.safety){e.preventDefault();startTour(STEPS.length-2)}},true);
const tick=()=>$('#clock').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});tick();setInterval(tick,10000);
const STEPS=[
 {e:'👋',t:`Welcome to ${APP_NAME}`,p:'Your one-screen home for shows, your projects, and games.'},
 {e:'📺',t:'Top row: watch',p:'Tap a tile to open the real app. YouTube opens fullscreen.',spot:'#streamRow'},
 {e:'🚀',t:'Middle: your projects',p:'Grok picks up the work. Open jumps to the live site.',spot:'#projRow'},
 {e:'🎮',t:'Bottom: play',p:'Your Ripple games run right in the browser.',spot:'#gameRow'},
 {e:'🎧',t:'Podcasts',p:'YouTube podcasts, one tap away.',spot:'#podBtn'},
 {e:'🅿️',t:'Safety first',p:'Video and games are for parked time or passengers.',safety:true},
 {e:'🔖',t:'Bookmark it',p:'Star it in the car browser so it’s always one tap away.'}];
let step=0;
function startTour(at=0){step=at;$('#tour').classList.remove('hidden');draw()}
function end(){$('#tour').classList.add('hidden');clr();st.toured=true;save()}
function clr(){document.querySelectorAll('.spot').forEach(x=>x.classList.remove('spot'))}
function draw(){const s=STEPS[step];clr();if(s.spot)$(s.spot).classList.add('spot');
 $('#tourCard').innerHTML=`<div class="emoji">${s.e}</div><h2>${s.t}</h2><p>${s.p}</p>${s.safety?`<label class="chk"><input type="checkbox" id="sc" ${st.safety?'checked':''}> Parked or passenger only</label>`:''}
 <div class="dots">${STEPS.map((_,i)=>`<i class="${i===step?'on':''}"></i>`).join('')}</div>
 <div class="row2">${step?'<button id="bk">Back</button>':'<button id="sk">Skip</button>'}<button class="primary" id="nx">${step===STEPS.length-1?'Let’s go!':'Next'}</button></div>`;
 $('#bk')&&($('#bk').onclick=()=>{step--;draw()});$('#sk')&&($('#sk').onclick=()=>{step=STEPS.length-2;draw()});
 $('#nx').onclick=()=>{if(s.safety){if(!$('#sc').checked){$('.chk').animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:300});return}st.safety=true;save()}
  if(step===STEPS.length-1)return end();step++;draw()}}
$('#tourBtn').onclick=()=>startTour(0);
if(!st.toured||!st.safety)startTour(st.toured?STEPS.length-2:0);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
