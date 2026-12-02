const APP_NAME='Parkside';
const DEFAULT_APPS=[
 ['YouTube','https://www.youtube.com','#e62117'],['Netflix','https://www.netflix.com','#b20710'],
 ['Instagram','https://www.instagram.com','#c13584'],['Disney+','https://www.disneyplus.com','#113ccf'],
 ['Hulu','https://www.hulu.com','#1ce783'],['Max','https://play.max.com','#002be7'],
 ['Prime Video','https://www.primevideo.com','#00a8e1'],['Peacock','https://www.peacocktv.com','#222'],
 ['Paramount+','https://www.paramountplus.com','#0064ff'],['Twitch','https://www.twitch.tv','#9146ff'],
 ['Spotify','https://open.spotify.com','#1db954'],['Pluto TV','https://pluto.tv','#2b2b2b'],
 ['Tubi','https://tubitv.com','#7408ff'],['TikTok','https://www.tiktok.com','#111'],
 ['YT Podcasts','https://www.youtube.com/podcasts','#ff3d00'],['YouTube Music','https://music.youtube.com','#cc0000'],['Apple TV+','https://tv.apple.com','#333']
].map(([name,url,color])=>({id:name.toLowerCase().replace(/\W/g,''),name,url,color}));
const PROJECTS=[
 {name:'Foodie',tag:'Swipe, discover and plan food spots',img:'img/foodie.jpg',site:'https://foodie-fvvd.onrender.com',grok:'Continue working on my Foodie app'},
 {name:'Ripple Gear',tag:'Snap-on haptic puck that turns sound into touch',img:'img/ripple.jpg',site:'https://ripple-gear-bpmolina-0b08.wix-site-host.com',grok:'Continue working on Ripple Gear'},
 {name:'Grok',tag:'Ask, create, and build anything',img:'img/grok.jpg',site:'https://grok.com',grok:'Pick up where I left off'}
];
const grokUrl=q=>'https://grok.com/?q='+encodeURIComponent(q);
const KEY='parkside.v1';
let state=JSON.parse(localStorage.getItem(KEY)||'null')||{apps:DEFAULT_APPS,favs:['youtube','netflix','instagram'],toured:false,safety:false};
if(!state.apps.some(a=>a.id==='ytpodcasts')){state.apps.splice(1,0,DEFAULT_APPS.find(a=>a.id==='ytpodcasts'))}
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
const $=s=>document.querySelector(s);
document.title=APP_NAME;$('#appName').textContent=APP_NAME;

function fsUrl(u){return 'https://www.youtube.com/redirect?q='+encodeURIComponent(u)}
function open(app){
  if(!state.safety){startTour(5);return}
  location.href = app.id==='youtube'? fsUrl(app.url) : app.url;
}
function tile(app){
  const a=document.createElement('div');a.className='tile';a.style.background=`linear-gradient(145deg,${app.color},#0b0d12 140%)`;
  const fav=state.favs.includes(app.id);
  a.innerHTML=`<span class="ini">${app.name.slice(0,2)}</span><span>${app.name}</span>
   <button class="star" aria-label="favorite">${fav?'★':'☆'}</button>
   <span class="ctrl"><button data-m="-1">◀</button><button data-m="1">▶</button>${app.custom?'<button data-del>✕</button>':''}</span>`;
  a.onclick=e=>{const b=e.target.closest('button');
    if(!b)return open(app);e.stopPropagation();
    if(b.classList.contains('star')){state.favs=fav?state.favs.filter(x=>x!==app.id):[...state.favs,app.id]}
    else if(b.dataset.del!==undefined){state.apps=state.apps.filter(x=>x.id!==app.id);state.favs=state.favs.filter(x=>x!==app.id)}
    else if(b.dataset.m){const arr=fav?state.favs:state.apps.map(x=>x.id);const list=fav?state.favs:null;
      if(fav){const i=state.favs.indexOf(app.id),j=i+ +b.dataset.m;if(j>=0&&j<state.favs.length){[state.favs[i],state.favs[j]]=[state.favs[j],state.favs[i]]}}
      else{const i=state.apps.findIndex(x=>x.id===app.id),j=i+ +b.dataset.m;if(j>=0&&j<state.apps.length){[state.apps[i],state.apps[j]]=[state.apps[j],state.apps[i]]}}}
    save();render()};
  return a}
function renderProjects(){$('#projGrid').innerHTML=PROJECTS.map(p=>`<div class="proj"><img src="${p.img}" alt="${p.name} screenshot"><div class="body"><h4>${p.name}</h4><p>${p.tag}</p><div class="links"><a class="go" href="${grokUrl(p.grok)}">Continue in Grok</a><a href="${p.site}">Open site</a></div></div></div>`).join('')}
function render(){renderProjects();
  const fg=$('#favGrid'),ag=$('#allGrid');fg.innerHTML='';ag.innerHTML='';
  const favApps=state.favs.map(id=>state.apps.find(a=>a.id===id)).filter(Boolean);
  favApps.length?favApps.forEach(a=>fg.append(tile(a))):fg.innerHTML='<div class="empty">Tap ☆ on any app to pin it here.</div>';
  state.apps.filter(a=>!state.favs.includes(a.id)).forEach(a=>ag.append(tile(a)));
}
$('#editBtn').onclick=()=>{document.body.classList.toggle('editing');$('#editBtn').textContent=document.body.classList.contains('editing')?'Done':'Edit'};
$('#addBtn').onclick=()=>$('#addDlg').showModal();
$('#addForm').onsubmit=e=>{if(e.submitter?.value!=='ok')return;let u=$('#addUrl').value.trim();if(!/^https?:\/\//.test(u))u='https://'+u;
  const n=$('#addName').value.trim();state.apps.push({id:'c'+Date.now(),name:n,url:u,color:'#3a4466',custom:true});save();render();e.target.reset()};
$('#ytForm').onsubmit=e=>{e.preventDefault();if(!state.safety)return startTour(5);let v=$('#ytInput').value.trim();
  if(v&&!/^https?:\/\//.test(v))v='https://'+v;
  location.href=fsUrl(v&&/youtu\.?be/.test(v)?v:'https://www.youtube.com')};
setInterval(()=>$('#clock').textContent=new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}),1000);

// Guided onboarding
const picks=new Set(state.favs);
const STEPS=[
 {e:'👋',t:`Welcome to ${APP_NAME}`,p:'Your big-button home screen for watching and scrolling in the car browser.'},
 {e:'🤔',t:'The problem it solves',p:'Typing URLs on a car screen is a pain. Here, YouTube, Netflix, Instagram and more are one big tap away.'},
 {e:'🧭',t:'Where things live',p:'Favorites sit up top, every app is below, and the YouTube bar makes videos fill the whole screen.',spot:'#ytHelper'},
 {e:'⭐',t:'Pick your favorites',p:'Tap the apps you use most. You can change this anytime with the ☆ on a tile.',pick:true},
 {e:'✏️',t:'Make it yours',p:'Tap Edit to reorder tiles, or ＋ Add site to pin any website you like.',spot:'.actions'},
 {e:'🅿️',t:'Safety first',p:'Video is for when you’re parked, or for passengers. Your car pauses video while driving, and Parkside respects that.',safety:true},
 {e:'🔖',t:'Last thing: bookmark it',p:'Tap the star in your car browser’s address bar so Parkside is always one tap away. Enjoy!'}
];
let step=0;
function startTour(at=0){step=at;$('#tour').classList.remove('hidden');drawStep()}
function endTour(){$('#tour').classList.add('hidden');document.querySelectorAll('.spot').forEach(x=>x.classList.remove('spot'));state.toured=true;save();render()}
function drawStep(){
  const s=STEPS[step];document.querySelectorAll('.spot').forEach(x=>x.classList.remove('spot'));if(s.spot)$(s.spot).classList.add('spot');
  let extra='';
  if(s.pick)extra=`<div class="pick">${state.apps.slice(0,12).map(a=>`<button data-id="${a.id}" class="${picks.has(a.id)?'sel':''}">${a.name}</button>`).join('')}</div>`;
  if(s.safety)extra=`<label class="chk"><input type="checkbox" id="safeChk" ${state.safety?'checked':''}> I’ll only watch while parked or as a passenger</label>`;
  $('#tourCard').innerHTML=`<div class="emoji">${s.e}</div><h2>${s.t}</h2><p>${s.p}</p>${extra}
   <div class="dots">${STEPS.map((_,i)=>`<i class="${i===step?'on':''}"></i>`).join('')}</div>
   <div class="row">${step?'<button class="ghost" id="back">Back</button>':'<button class="ghost" id="skip">Skip</button>'}
   <button class="primary" id="next">${step===STEPS.length-1?'Let’s go!':'Next'}</button></div>`;
  $('#tourCard').querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{picks.has(b.dataset.id)?picks.delete(b.dataset.id):picks.add(b.dataset.id);b.classList.toggle('sel')});
  $('#back')&&($('#back').onclick=()=>{step--;drawStep()});
  $('#skip')&&($('#skip').onclick=()=>{step=5;drawStep()});
  $('#next').onclick=()=>{
    if(s.pick){state.favs=[...picks];save()}
    if(s.safety){const c=$('#safeChk');if(!c.checked){c.parentElement.animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:300});return}state.safety=true;save()}
    if(step===STEPS.length-1)return endTour();step++;drawStep()};
}
$('#tourBtn').onclick=()=>startTour(0);
render();if(!state.toured||!state.safety)startTour(state.toured?5:0);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
