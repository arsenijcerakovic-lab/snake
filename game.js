const c=document.getElementById("c"),ctx=c.getContext("2d"),b=24,g=17;
let sn=[],pr=[],dir="RIGHT",q=[],fd,bn,bT=0,sT=0,pt=[],sc=0,lv=3,lTs=0,acc=0,over=1,anim,muted=0,actx,bgm=0,nIdx=0;
let p1,p2,tpCd=0,cmb=1,cT=0,rot=0,rocks=[],skin="blue",skin2="fire",mode="day",tx=0,ty=0,slide=0,tpCnt=0;
let boss=null,orb=null,lasers=[],missiles=[],bossStep=0,toastTimer=null,coin=null,boost=0,freezeT=0,iceItem=null,hole=null;
let sn2=[],pr2=[],dir2="LEFT",q2=[],sc2=0,lv2=3,sT2=0,rdy1=0,rdy2=0,inLobby=0;
let lb=JSON.parse(localStorage.getItem("snLb2")||"[]"),achs=JSON.parse(localStorage.getItem("snAch4")||"{}");
let coins=+localStorage.getItem("snCoins4")||0,upg=JSON.parse(localStorage.getItem("snUpg4")||'{"shd":0,"mag":0,"hp":0,"turbo":0}');
let hi=lb.length?lb[0].s:(+localStorage.getItem("snHi")||0);
const notes=[220,261.6,293.7,329.6,392,440,392,329.6,293.7,261.6];
const skinList=[{k:"blue",n:"🔵 Синяя"},{k:"fire",n:"🔥 Огонь"},{k:"rainbow",n:"🌈 Радуга"},{k:"ghost",n:"👻 Неон"},{k:"toxic",n:"🟢 Токсик"},{k:"gold",n:"👑 Золото"},{k:"space",n:"🔮 Космос"},{k:"melon",n:"🍉 Арбуз"}];

function syncCoins(){localStorage.setItem("snCoins4",coins);document.getElementById("cn").textContent=coins;document.getElementById("menuCoins").textContent=coins;document.getElementById("shopCoins").textContent=coins;if(coins>=20)unlock("rich")}
document.getElementById("hi").textContent=hi;syncCoins();

const achDefs=[{id:"sc10",t:"🍎 Первая кровь",d:"Набрать 10 очков"},{id:"cmb5",t:"🔥 Комбо-мастер",d:"Набить комбо x5"},{id:"tp5",t:"🌀 Прыгун",d:"Прыгнуть в портал 5 раз"},{id:"gold",t:"⭐ Золотая лихорадка",d:"Съесть золотое яблоко"},{id:"boss",t:"👾 Убийца Босса",d:"Победить Змея-Робота"},{id:"duo",t:"🏟️ Чемпион Лобби",d:"Сыграть матч 1 на 1 в лобби"},{id:"rich",t:"🪙 Богач",d:"Накопить 20 монет"},{id:"sc50",t:"👑 Легенда",d:"Набрать 50 очков"}];
function unlock(id){if(achs[id])return;achs[id]=1;localStorage.setItem("snAch4",JSON.stringify(achs));const item=achDefs.find(x=>x.id===id);if(item){snd("ach");const el=document.getElementById("toast");el.textContent="🎖️ Ачивка: "+item.t;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),5000)}}

document.querySelectorAll("#skins .chip").forEach(el=>el.onclick=()=>{document.querySelectorAll("#skins .chip").forEach(x=>x.classList.remove("act"));el.classList.add("act");skin=el.dataset.s});
document.querySelectorAll("#modes .chip").forEach(el=>el.onclick=()=>{document.querySelectorAll("#modes .chip").forEach(x=>x.classList.remove("act"));el.classList.add("act");mode=el.dataset.m});

function updLobby(){
  document.getElementById("p1SkinBtn").textContent=skinList.find(x=>x.k===skin).n;
  document.getElementById("p2SkinBtn").textContent=skinList.find(x=>x.k===skin2).n;
  document.getElementById("card1").classList.toggle("rdy",!!rdy1);
  document.getElementById("card2").classList.toggle("rdy",!!rdy2);
  document.getElementById("p1RdyBtn").textContent=rdy1?"✅ ГОТОВ!":"Не готов (W)";
  document.getElementById("p2RdyBtn").textContent=rdy2?"✅ ГОТОВ!":"Не готов (⬆️)";
  if(rdy1&&rdy2){
    inLobby=0;document.getElementById("lobbyScreen").classList.remove("on");
    let cnt=3;const box=document.getElementById("cntBox");box.style.display="flex";box.textContent=cnt;snd("p");
    const tmr=setInterval(()=>{cnt--;if(cnt>0){box.textContent=cnt;snd("p")}else{clearInterval(tmr);box.style.display="none";mode="duo";init()}},700);
  }
}

document.getElementById("lobbyBtn").onclick=()=>{rdy1=0;rdy2=0;inLobby=1;updLobby();document.getElementById("menu").classList.remove("on");document.getElementById("lobbyScreen").classList.add("on")};
document.getElementById("closeLobby").onclick=()=>{inLobby=0;document.getElementById("lobbyScreen").classList.remove("on");document.getElementById("menu").classList.add("on")};
document.getElementById("p1SkinBtn").onclick=()=>{const i=(skinList.findIndex(x=>x.k===skin)+1)%skinList.length;skin=skinList[i].k;snd("c");updLobby()};
document.getElementById("p2SkinBtn").onclick=()=>{const i=(skinList.findIndex(x=>x.k===skin2)+1)%skinList.length;skin2=skinList[i].k;snd("c");updLobby()};
document.getElementById("p1RdyBtn").onclick=()=>{rdy1=!rdy1;snd("e");updLobby()};
document.getElementById("p2RdyBtn").onclick=()=>{rdy2=!rdy2;snd("e");updLobby()};

const shopItems=[{k:"shd",t:"🛡️ Стартовый щит",d:"Щит на 5 сек в начале игры",cost:10},{k:"mag",t:"🧲 Супер-магнит",d:"Притягивает яблоки и монеты",cost:15},{k:"hp",t:"❤️ Запасное сердце",d:"+1 жизнь на старте (4 сердца)",cost:20},{k:"turbo",t:"⚡ Усиленный Турбо",d:"Турбо-буст даёт x3 очки!",cost:18}];
function renderShop(){syncCoins();document.getElementById("shopList").innerHTML=shopItems.map(it=>{const own=upg[it.k];return `<div><span><b>${it.t}</b><br><small style="color:#9ebf9e">${it.d}</small></span>${own?'<span style="color:#a2d149">КУПЛЕНО</span>':`<button class="chip act" onclick="buyUpg('${it.k}',${it.cost})">${it.cost} 🪙</button>`}</div>`}).join("")}
window.buyUpg=(k,cost)=>{if(coins<cost||upg[k])return;coins-=cost;upg[k]=1;localStorage.setItem("snUpg4",JSON.stringify(upg));snd("b");renderShop()};

function renderLb(){const box=document.getElementById("lbList");box.innerHTML=lb.length?lb.map((x,i)=>`<div><span>${i+1}. ${x.n}</span><b style="color:#ffd54f">${x.s}</b></div>`).join(""):"<div style='justify-content:center;color:#9ebf9e'>Пока пусто!</div>"}
function renderAch(){document.getElementById("achList").innerHTML=achDefs.map(a=>`<div><span><b>${a.t}</b><br><small style="color:#9ebf9e">${a.d}</small></span><span style="font-size:18px">${achs[a.id]?"✅":"🔒"}</span></div>`).join("")}

const openScr=(id,fn)=>{if(fn)fn();document.getElementById("menu").classList.remove("on");document.getElementById(id).classList.add("on")};
const closeScr=(id)=>{document.getElementById(id).classList.remove("on");document.getElementById("menu").classList.add("on")};
document.getElementById("shopBtn").onclick=()=>openScr("shopScreen",renderShop);document.getElementById("closeShop").onclick=()=>closeScr("shopScreen");
document.getElementById("lbBtn").onclick=()=>openScr("lbScreen",renderLb);document.getElementById("closeLb").onclick=()=>closeScr("lbScreen");
document.getElementById("achBtn").onclick=()=>openScr("achScreen",renderAch);document.getElementById("closeAch").onclick=()=>closeScr("achScreen");
document.getElementById("saveRec").onclick=()=>{const n=(document.getElementById("pName").value.trim()||"Игрок").slice(0,12);lb.push({n,s:sc});lb.sort((a,b)=>b.s-a.s);lb=lb.slice(0,5);localStorage.setItem("snLb2",JSON.stringify(lb));hi=lb[0].s;document.getElementById("hi").textContent=hi;document.getElementById("newRecBox").style.display="none"};

function initAudio(){if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();if(actx.state==="suspended")actx.resume();if(!bgm){bgm=1;setInterval(()=>{if(muted||over||!actx||actx.state!=="running")return;const t=actx.currentTime,o=actx.createOscillator(),gn=actx.createGain();o.frequency.setValueAtTime(notes[nIdx++%notes.length],t);gn.gain.setValueAtTime(.001,t);gn.gain.linearRampToValueAtTime(.045,t+.4);gn.gain.exponentialRampToValueAtTime(.0008,t+2.2);o.connect(gn);gn.connect(actx.destination);o.start(t);o.stop(t+2.25)},1400)}}
function snd(tp){if(muted)return;initAudio();const t=actx.currentTime,o=actx.createOscillator(),gn=actx.createGain();o.connect(gn);gn.connect(actx.destination);if(tp==="e"){o.frequency.setValueAtTime(480+cmb*40,t);o.frequency.exponentialRampToValueAtTime(840+cmb*50,t+.09);gn.gain.setValueAtTime(.14,t);gn.gain.exponentialRampToValueAtTime(.001,t+.09);o.start(t);o.stop(t+.09)}if(tp==="c"){o.type="sine";o.frequency.setValueAtTime(987,t);o.frequency.setValueAtTime(1318,t+.06);gn.gain.setValueAtTime(.15,t);gn.gain.exponentialRampToValueAtTime(.001,t+.18);o.start(t);o.stop(t+.18)}if(tp==="b"||tp==="ach"){o.type="triangle";o.frequency.setValueAtTime(587,t);o.frequency.setValueAtTime(880,t+.08);o.frequency.setValueAtTime(1174,t+.16);gn.gain.setValueAtTime(.18,t);gn.gain.exponentialRampToValueAtTime(.001,t+.3);o.start(t);o.stop(t+.3)}if(tp==="p"){o.type="sine";o.frequency.setValueAtTime(300,t);o.frequency.exponentialRampToValueAtTime(900,t+.18);gn.gain.setValueAtTime(.15,t);gn.gain.exponentialRampToValueAtTime(.001,t+.18);o.start(t);o.stop(t+.18)}if(tp==="h"){o.type="sawtooth";o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(55,t+.2);gn.gain.setValueAtTime(.16,t);gn.gain.exponentialRampToValueAtTime(.001,t+.2);o.start(t);o.stop(t+.2)}if(tp==="o"){o.type="sawtooth";o.frequency.setValueAtTime(200,t);o.frequency.setValueAtTime(130,t+.2);gn.gain.setValueAtTime(.16,t);gn.gain.exponentialRampToValueAtTime(.001,t+.4);o.start(t);o.stop(t+.4)}}

document.getElementById("mb").onclick=()=>{muted=!muted;document.getElementById("mb").textContent=muted?"🔇":"🔊";if(!muted)initAudio()};
document.getElementById("startBtn").onclick=()=>{if(mode==="duo")mode="day";init()};
document.getElementById("rb").onclick=()=>{if(mode==="duo"){document.getElementById("ov").classList.remove("on");rdy1=0;rdy2=0;inLobby=1;updLobby();document.getElementById("lobbyScreen").classList.add("on")}else init()};
document.getElementById("toMenu").onclick=()=>{document.getElementById("ov").classList.remove("on");document.getElementById("menu").classList.add("on")};
function renderLb(){const box=document.getElementById("lbList");box.innerHTML=lb.length?lb.map((x,i)=>`<div><span>${i+1}. ${x.n}</span><b style="color:#ffd54f">${x.s}</b></div>`).join(""):"<div style='justify-content:center;color:#9ebf9e'>Пока пусто!</div>"}
function renderAch(){document.getElementById("achList").innerHTML=achDefs.map(a=>`<div><span><b>${a.t}</b><br><small style="color:#9ebf9e">${a.d}</small></span><span style="font-size:18px">${achs[a.id]?"✅":"🔒"}</span></div>`).join("")}

const openScr=(id,fn)=>{if(fn)fn();document.getElementById("menu").classList.remove("on");document.getElementById(id).classList.add("on")};
const closeScr=(id)=>{document.getElementById(id).classList.remove("on");document.getElementById("menu").classList.add("on")};
document.getElementById("shopBtn").onclick=()=>openScr("shopScreen",renderShop);document.getElementById("closeShop").onclick=()=>closeScr("shopScreen");
document.getElementById("lbBtn").onclick=()=>openScr("lbScreen",renderLb);document.getElementById("closeLb").onclick=()=>closeScr("lbScreen");
document.getElementById("achBtn").onclick=()=>openScr("achScreen",renderAch);document.getElementById("closeAch").onclick=()=>closeScr("achScreen");
document.getElementById("saveRec").onclick=()=>{const n=(document.getElementById("pName").value.trim()||"Игрок").slice(0,12);lb.push({n,s:sc});lb.sort((a,b)=>b.s-a.s);lb=lb.slice(0,5);localStorage.setItem("snLb2",JSON.stringify(lb));hi=lb[0].s;document.getElementById("hi").textContent=hi;document.getElementById("newRecBox").style.display="none"};

function initAudio(){if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();if(actx.state==="suspended")actx.resume();if(!bgm){bgm=1;setInterval(()=>{if(muted||over||!actx||actx.state!=="running")return;const t=actx.currentTime,o=actx.createOscillator(),gn=actx.createGain();o.frequency.setValueAtTime(notes[nIdx++%notes.length],t);gn.gain.setValueAtTime(.001,t);gn.gain.linearRampToValueAtTime(.045,t+.4);gn.gain.exponentialRampToValueAtTime(.0008,t+2.2);o.connect(gn);gn.connect(actx.destination);o.start(t);o.stop(t+2.25)},1400)}}
function snd(tp){if(muted)return;initAudio();const t=actx.currentTime,o=actx.createOscillator(),gn=actx.createGain();o.connect(gn);gn.connect(actx.destination);if(tp==="e"){o.frequency.setValueAtTime(480+cmb*40,t);o.frequency.exponentialRampToValueAtTime(840+cmb*50,t+.09);gn.gain.setValueAtTime(.14,t);gn.gain.exponentialRampToValueAtTime(.001,t+.09);o.start(t);o.stop(t+.09)}if(tp==="c"){o.type="sine";o.frequency.setValueAtTime(987,t);o.frequency.setValueAtTime(1318,t+.06);gn.gain.setValueAtTime(.15,t);gn.gain.exponentialRampToValueAtTime(.001,t+.18);o.start(t);o.stop(t+.18)}if(tp==="b"||tp==="ach"){o.type="triangle";o.frequency.setValueAtTime(587,t);o.frequency.setValueAtTime(880,t+.08);o.frequency.setValueAtTime(1174,t+.16);gn.gain.setValueAtTime(.18,t);gn.gain.exponentialRampToValueAtTime(.001,t+.3);o.start(t);o.stop(t+.3)}if(tp==="p"){o.type="sine";o.frequency.setValueAtTime(300,t);o.frequency.exponentialRampToValueAtTime(900,t+.18);gn.gain.setValueAtTime(.15,t);gn.gain.exponentialRampToValueAtTime(.001,t+.18);o.start(t);o.stop(t+.18)}if(tp==="h"){o.type="sawtooth";o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(55,t+.2);gn.gain.setValueAtTime(.16,t);gn.gain.exponentialRampToValueAtTime(.001,t+.2);o.start(t);o.stop(t+.2)}if(tp==="o"){o.type="sawtooth";o.frequency.setValueAtTime(200,t);o.frequency.setValueAtTime(130,t+.2);gn.gain.setValueAtTime(.16,t);gn.gain.exponentialRampToValueAtTime(.001,t+.4);o.start(t);o.stop(t+.4)}}

document.getElementById("mb").onclick=()=>{muted=!muted;document.getElementById("mb").textContent=muted?"🔇":"🔊";if(!muted)initAudio()};
document.getElementById("startBtn").onclick=()=>{if(mode==="duo")mode="day";init()};
document.getElementById("rb").onclick=()=>{if(mode==="duo"){document.getElementById("ov").classList.remove("on");rdy1=0;rdy2=0;inLobby=1;updLobby();document.getElementById("lobbyScreen").classList.add("on")}else init()};
document.getElementById("toMenu").onclick=()=>{document.getElementById("ov").classList.remove("on");document.getElementById("menu").classList.add("on")};

function cell(){while(1){const p={x:Math.floor(Math.random()*g)*b,y:Math.floor(Math.random()*g)*b};if(!sn.some(s=>s.x===p.x&&s.y===p.y)&&!sn2.some(s=>s.x===p.x&&s.y===p.y)&&(!fd||fd.x!==p.x||fd.y!==p.y)&&(!bn||bn.x!==p.x||bn.y!==p.y)&&(!coin||coin.x!==p.x||coin.y!==p.y)&&(!p1||p1.x!==p.x||p1.y!==p.y)&&(!p2||p2.x!==p.x||p2.y!==p.y)&&!rocks.some(r=>r.x===p.x&&r.y===p.y)&&(!orb||orb.x!==p.x||orb.y!==p.y))return p}}
function makePortals(){p1=null;p2=null;p1=cell();p2=cell()}
function boom(x,y,col){for(let i=0;i<14;i++){const a=Math.PI*2*i/14,sp=2+Math.random()*3;pt.push({x:x+12,y:y+12,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1,col})}}
function spawnBoss(){boss={body:[{x:2*b,y:2*b},{x:1*b,y:2*b},{x:0,y:2*b}],hp:5,maxHp:5,dir:"RIGHT"};lasers=[];orb=cell()}
function updateDuoHud(){document.getElementById("sc1").textContent=sc;document.getElementById("sc2").textContent=sc2;document.getElementById("lv1").textContent="❤️".repeat(lv)+"🖤".repeat(3-lv);document.getElementById("lv2").textContent="❤️".repeat(lv2)+"🖤".repeat(3-lv2)}

function init(){
  if(!muted)initAudio();sn=[{x:4*b,y:12*b},{x:3*b,y:12*b},{x:2*b,y:12*b}];pr=sn.map(p=>({...p}));dir="RIGHT";q=[];sc=0;lv=(upg.hp&&mode!=="duo")?4:3;bn=null;bT=0;sT=(upg.shd&&mode!=="duo")?5000:0;pt=[];over=0;lTs=0;acc=0;cmb=1;cT=0;tpCd=0;rocks=[];slide=0;tpCnt=0;boss=null;orb=null;lasers=[];missiles=[];bossStep=0;sn2=[];pr2=[];q2=[];sc2=0;lv2=3;sT2=0;boost=0;freezeT=0;iceItem=null;hole=null;
  const isDuo=mode==="duo";document.getElementById("hud1").style.display=isDuo?"none":"flex";document.getElementById("hud2").style.display=isDuo?"flex":"none";
  if(isDuo){sn2=[{x:12*b,y:4*b},{x:13*b,y:4*b},{x:14*b,y:4*b}];pr2=sn2.map(p=>({...p}));dir2="LEFT";updateDuoHud();unlock("duo")}else{document.getElementById("sc").textContent=0;document.getElementById("cm").textContent=1;document.getElementById("lv").textContent="❤️".repeat(lv);syncCoins()}
  document.getElementById("menu").classList.remove("on");document.getElementById("ov").classList.remove("on");
  if(mode==="rocks")for(let i=0;i<3;i++)rocks.push(cell());
  if(mode==="boss")spawnBoss();
  fd=cell();coin=cell();makePortals();if(!anim)anim=requestAnimationFrame(loop);
}

function pushDir(arr,cur,d){const l=arr.length?arr[arr.length-1]:cur;if(d==="LEFT"&&l!=="RIGHT"&&l!=="LEFT")arr.push("LEFT");if(d==="UP"&&l!=="DOWN"&&l!=="UP")arr.push("UP");if(d==="RIGHT"&&l!=="LEFT"&&l!=="RIGHT")arr.push("RIGHT");if(d==="DOWN"&&l!=="UP"&&l!=="DOWN")arr.push("DOWN")}
const bst=document.getElementById("boostBtn");bst.onmousedown=bst.ontouchstart=()=>{boost=1;bst.classList.add("on")};bst.onmouseup=bst.onmouseleave=bst.ontouchend=()=>{boost=0;bst.classList.remove("on")};

document.addEventListener("keydown",e=>{
  if(!muted)initAudio();if(document.activeElement===document.getElementById("pName"))return;
  if(inLobby){if(e.code==="KeyW"){rdy1=!rdy1;snd("e");updLobby()}if(e.code==="ArrowUp"){rdy2=!rdy2;snd("e");updLobby()}return}
  if(over&&e.code==="Enter"&&!document.querySelector(".o.on"))return init();
  if(e.code==="Space"){boost=1;bst.classList.add("on")}
  if(mode==="duo"){if(e.code==="KeyA")pushDir(q,dir,"LEFT");if(e.code==="KeyW")pushDir(q,dir,"UP");if(e.code==="KeyD")pushDir(q,dir,"RIGHT");if(e.code==="KeyS")pushDir(q,dir,"DOWN");if(e.code==="ArrowLeft")pushDir(q2,dir2,"LEFT");if(e.code==="ArrowUp")pushDir(q2,dir2,"UP");if(e.code==="ArrowRight")pushDir(q2,dir2,"RIGHT");if(e.code==="ArrowDown")pushDir(q2,dir2,"DOWN")}
  else{if(e.code==="KeyA"||e.code==="ArrowLeft")pushDir(q,dir,"LEFT");if(e.code==="KeyW"||e.code==="ArrowUp")pushDir(q,dir,"UP");if(e.code==="KeyD"||e.code==="ArrowRight")pushDir(q,dir,"RIGHT");if(e.code==="KeyS"||e.code==="ArrowDown")pushDir(q,dir,"DOWN")}
});
document.addEventListener("keyup",e=>{if(e.code==="Space"){boost=0;bst.classList.remove("on")}});
c.addEventListener("touchstart",e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
c.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.abs(dx)>Math.abs(dy)){if(dx>20)pushDir(q,dir,"RIGHT");else if(dx<-20)pushDir(q,dir,"LEFT")}else{if(dy>20)pushDir(q,dir,"DOWN");else if(dy<-20)pushDir(q,dir,"UP")}},{passive:true});

function addSc(n){const mult=boost?(upg.turbo?3:2):1;sc+=n*cmb*mult;document.getElementById("sc").textContent=sc;if(sc>=10)unlock("sc10");if(sc>=50)unlock("sc50");if(sc>hi){hi=sc;document.getElementById("hi").textContent=hi}}
function endGame(title,sub,canRecord){snd("o");over=1;boost=0;bst.classList.remove("on");document.getElementById("ovTitle").textContent=title;document.getElementById("ovSub").innerHTML=sub;document.getElementById("newRecBox").style.display=(canRecord&&sc>0&&(lb.length<5||sc>lb[lb.length-1].s))?"flex":"none";document.getElementById("ov").classList.add("on")}

function step(){
  if(mode==="ice"&&slide>0)slide--;else if(q.length){const nd=q.shift();if(nd!==dir&&mode==="ice")slide=1;dir=nd}
  if(q2.length)dir2=q2.shift();
  pr=sn.map(p=>({...p}));const h={x:sn[0].x,y:sn[0].y};
  if(dir==="LEFT")h.x-=b;if(dir==="RIGHT")h.x+=b;if(dir==="UP")h.y-=b;if(dir==="DOWN")h.y+=b;

  if(upg.mag&&mode!=="duo"){[fd,coin].forEach(it=>{if(it&&Math.hypot(it.x-h.x,it.y-h.y)<=b*2.5){it.x=h.x;it.y=h.y}})}
  if(hole){[fd,coin,bn].forEach(it=>{if(it&&Math.hypot(it.x-hole.x,it.y-hole.y)<=b*3){it.x=hole.x;it.y=hole.y}})}

  let jumped=0;if(mode==="wrap"){if(h.x<0){h.x=c.width-b;jumped=1}else if(h.x>=c.width){h.x=0;jumped=1}if(h.y<0){h.y=c.height-b;jumped=1}else if(h.y>=c.height){h.y=0;jumped=1}}
  if(tpCd<=0&&p1&&p2){if(h.x===p1.x&&h.y===p1.y){h.x=p2.x;h.y=p2.y;jumped=1}else if(h.x===p2.x&&h.y===p2.y){h.x=p1.x;h.y=p1.y;jumped=1}if(jumped&&!(mode==="wrap"&&(h.x===0||h.y===0||h.x===c.width-b||h.y===c.height-b))){snd("p");boom(h.x,h.y,"#00e5ff");tpCd=2;makePortals();tpCnt++;if(tpCnt>=5)unlock("tp5")}}else if(tpCd>0)tpCd--;

  if(boss&&freezeT<=0){bossStep++;if(bossStep%2===0){const bh={...boss.body[0]};if(Math.random()<0.35){const dirs=["LEFT","RIGHT","UP","DOWN"].filter(d=>!(d==="LEFT"&&boss.dir==="RIGHT")&&!(d==="RIGHT"&&boss.dir==="LEFT")&&!(d==="UP"&&boss.dir==="DOWN")&&!(d==="DOWN"&&boss.dir==="UP"));boss.dir=dirs[Math.floor(Math.random()*dirs.length)]}if(boss.dir==="LEFT")bh.x-=b;if(boss.dir==="RIGHT")bh.x+=b;if(boss.dir==="UP")bh.y-=b;if(boss.dir==="DOWN")bh.y+=b;if(bh.x<0){bh.x=0;boss.dir="RIGHT"}if(bh.x>=c.width){bh.x=c.width-b;boss.dir="LEFT"}if(bh.y<0){bh.y=0;boss.dir="DOWN"}if(bh.y>=c.height){bh.y=c.height-b;boss.dir="UP"}boss.body.unshift(bh);const tail=boss.body.pop();lasers.push({x:tail.x,y:tail.y,t:4500})}}

  const hit1=(mode!=="wrap"&&(h.x<0||h.y<0||h.x>=c.width||h.y>=c.height))||(sT<=0&&rocks.some(r=>r.x===h.x&&r.y===h.y))||(sT<=0&&boss&&boss.body.some(p=>p.x===h.x&&p.y===h.y))||(sT<=0&&lasers.some(l=>l.x===h.x&&l.y===h.y))||(sT<=0&&sn.some(p=>p.x===h.x&&p.y===h.y))||(mode==="duo"&&sT<=0&&sn2.some(p=>p.x===h.x&&p.y===h.y));
  if(hit1){
    lv--;cmb=1;cT=0;boom(sn[0].x,sn[0].y,"#ff5252");
    if(mode==="duo"){updateDuoHud();if(lv<=0)return endGame("Победил Игрок 2!","Выжил последним!",0);snd("h");sn=[{x:4*b,y:12*b},{x:3*b,y:12*b},{x:2*b,y:12*b}];pr=sn.map(p=>({...p}));dir="RIGHT";q=[];sT=2000}
    else{document.getElementById("cm").textContent=1;document.getElementById("lv").textContent="❤️".repeat(lv)+"🖤".repeat(Math.max(0,3-lv));if(lv<=0)return endGame("Игра окончена",`Счёт: <b>${sc}</b> | Лучший: <b>${hi}</b>`,1);snd("h");sn=Array.from({length:Math.max(sn.length,3)},(_,i)=>({x:(8-i)*b,y:12*b}));pr=sn.map(p=>({...p}));dir="RIGHT";q=[];sT=2000;slide=0;lasers=[];return}
  }else{
    sn.unshift(h);if(jumped)pr[0]={...h};let grow=0;
    if(h.x===fd.x&&h.y===fd.y){
      if(mode==="duo"){sc++;updateDuoHud();if(sc>=15){coins+=10;syncCoins();return endGame("Победил Игрок 1!","Первым собрал 15 яблок (+10 🪙)!",0)}}
      else{cmb=cT>0?Math.min(5,cmb+1):1;cT=4200;document.getElementById("cm").textContent=cmb;if(cmb>=5)unlock("cmb5");addSc(1)}
      snd("e");boom(fd.x,fd.y,"#ff5252");fd=cell();grow=1;
      if(mode==="rocks"&&rocks.length<12&&sc%5===0)rocks.push(cell());
      if(!bn&&Math.random()<.3){bn=cell();bT=6000}
      if(!coin&&Math.random()<.4)coin=cell();
      if(!iceItem&&Math.random()<.2)iceItem=cell();
      if(!hole&&Math.random()<.2)hole={...cell(),t:7000};
    }
    if(coin&&h.x===coin.x&&h.y===coin.y){snd("c");boom(coin.x,coin.y,"#ffe57f");coins++;syncCoins();coin=null}
    if(iceItem&&h.x===iceItem.x&&h.y===iceItem.y){snd("p");boom(iceItem.x,iceItem.y,"#80d8ff");freezeT=5000;iceItem=null}
    if(bn&&h.x===bn.x&&h.y===bn.y){if(mode==="duo"){sc+=3;updateDuoHud();if(sc>=15){coins+=10;syncCoins();return endGame("Победил Игрок 1!","Первым собрал 15 яблок (+10 🪙)!",0)}}else{addSc(3);cT=4200;unlock("gold")}snd("b");boom(bn.x,bn.y,"#ffd600");sT=4000;bn=null;grow=1}
    if(orb&&h.x===orb.x&&h.y===orb.y){snd("p");boom(orb.x,orb.y,"#00e5ff");orb=cell();if(boss)missiles.push({x:h.x+12,y:h.y+12})}
    if(grow)pr.push({...pr[pr.length-1]});else sn.pop();
  }

  if(mode==="duo"){
    pr2=sn2.map(p=>({...p}));const h2={x:sn2[0].x,y:sn2[0].y};
    if(dir2==="LEFT")h2.x-=b;if(dir2==="RIGHT")h2.x+=b;if(dir2==="UP")h2.y-=b;if(dir2==="DOWN")h2.y+=b;
    let j2=0;if(p1&&p2){if(h2.x===p1.x&&h2.y===p1.y){h2.x=p2.x;h2.y=p2.y;j2=1}else if(h2.x===p2.x&&h2.y===p2.y){h2.x=p1.x;h2.y=p1.y;j2=1}if(j2){snd("p");boom(h2.x,h2.y,"#00e5ff");makePortals()}}
    const hit2=(h2.x<0||h2.y<0||h2.x>=c.width||h2.y>=c.height)||(sT2<=0&&sn2.some(p=>p.x===h2.x&&p.y===h2.y))||(sT2<=0&&sn.some(p=>p.x===h2.x&&p.y===h2.y));
    if(hit2){lv2--;updateDuoHud();boom(sn2[0].x,sn2[0].y,"#ff9800");if(lv2<=0)return endGame("Победил Игрок 1!","Выжил последним!",0);snd("h");sn2=[{x:12*b,y:4*b},{x:13*b,y:4*b},{x:14*b,y:4*b}];pr2=sn2.map(p=>({...p}));dir2="LEFT";q2=[];sT2=2000}
    else{sn2.unshift(h2);if(j2)pr2[0]={...h2};let g2=0;if(h2.x===fd.x&&h2.y===fd.y){sc2++;updateDuoHud();if(sc2>=15){coins+=10;syncCoins();return endGame("Победил Игрок 2!","Первым собрал 15 яблок (+10 🪙)!",0)}snd("e");boom(fd.x,fd.y,"#ff5252");fd=cell();g2=1}if(bn&&h2.x===bn.x&&h2.y===bn.y){sc2+=3;updateDuoHud();if(sc2>=15){coins+=10;syncCoins();return endGame("Победил Игрок 2!","Первым собрал 15 яблок (+10 🪙)!",0)}snd("b");boom(bn.x,bn.y,"#ffd600");sT2=4000;bn=null;g2=1}if(g2)pr2.push({...pr2[pr2.length-1]});else sn2.pop()}
  }
}

function getCol(i,sk,shd){
  if(shd>0)return["#fff59d","#f9a825"];
  if(boost&&sk===skin)return["#84ffff","#00b8d4"];
  if(sk==="fire")return i===0?["#ff6e40","#d50000"]:(i%2?["#ffab40","#ff6d00"]:["#ffd740","#ffab00"]);
  if(sk==="rainbow")return[`hsl(${(i*25+rot*40)%360},90%,62%)`,`hsl(${(i*25+rot*40)%360},85%,38%)`];
  if(sk==="ghost")return["rgba(132,255,255,0.85)","rgba(0,184,212,0.45)"];
  if(sk==="toxic")return i===0?["#69f0ae","#00c853"]:(i%2?["#b2ff59","#64dd17"]:["#ccff90","#76ff03"]);
  if(sk==="gold")return i===0?["#ffff8d","#ffd600"]:(i%2?["#ffe57f","#ffab00"]:["#ffd740","#ff8f00"]);
  if(sk==="space")return i===0?["#ea80fc","#aa00ff"]:(i%2?["#7c4dff","#311b92"]:["#536dfe","#1a237e"]);
  if(sk==="melon")return i===0?["#ff5252","#b71c1c"]:(i%2?["#69f0ae","#1b5e20"]:["#ff8a80","#d50000"]);
  return i?["#64b5f6","#1565c0"]:["#448aff","#0d47a1"];
}

function drawSnake(arr,prevArr,d,pg,sk,shd){
  arr.forEach((p,i)=>{
    const pv=prevArr[i]||p,dx=Math.abs(p.x-pv.x)>b?p.x:pv.x+(p.x-pv.x)*pg,dy=Math.abs(p.y-pv.y)>b?p.y:pv.y+(p.y-pv.y)*pg;
    ctx.fillStyle="rgba(0,0,0,0.32)";ctx.beginPath();ctx.roundRect(dx+3,dy+4,21,21,9);ctx.fill();
    const cols=getCol(i,sk,shd),gr=ctx.createRadialGradient(dx+8,dy+8,2,dx+12,dy+12,14);
    gr.addColorStop(0,cols[0]);gr.addColorStop(1,cols[1]);
    ctx.fillStyle=gr;ctx.beginPath();ctx.roundRect(dx+1,dy+1,22,22,9);ctx.fill();
    ctx.fillStyle="rgba(255,255,255,0.28)";ctx.beginPath();ctx.ellipse(dx+8,dy+6,5,2.5,-0.4,0,Math.PI*2);ctx.fill();
    if(i>0){ctx.strokeStyle="rgba(0,0,0,0.12)";ctx.lineWidth=1;ctx.beginPath();ctx.arc(dx+12,dy+12,6,0,Math.PI);ctx.stroke()}
    if(!i){
      const tLen=Math.sin(rot*8)*3+4;ctx.strokeStyle="#ff1744";ctx.lineWidth=2;ctx.beginPath();
      if(d==="RIGHT"){ctx.moveTo(dx+23,dy+12);ctx.lineTo(dx+23+tLen,dy+12)}
      if(d==="LEFT"){ctx.moveTo(dx+1,dy+12);ctx.lineTo(dx+1-tLen,dy+12)}
      if(d==="DOWN"){ctx.moveTo(dx+12,dy+23);ctx.lineTo(dx+12,dy+23+tLen)}
      if(d==="UP"){ctx.moveTo(dx+12,dy+1);ctx.lineTo(dx+12,dy+1-tLen)}
      ctx.stroke();
      ctx.fillStyle="#fff";const e1x=d==="RIGHT"?dx+16:dx+8,e1y=d==="DOWN"?dy+16:dy+8,e2x=d==="LEFT"?dx+8:dx+16,e2y=d==="UP"?dy+8:dy+16;
      ctx.beginPath();ctx.arc(e1x,e1y,3.6,0,Math.PI*2);ctx.arc(e2x,e2y,3.6,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#111";ctx.beginPath();ctx.arc(e1x+(d==="RIGHT"?1:d==="LEFT"?-1:0),e1y+(d==="DOWN"?1:d==="UP"?-1:0),1.8,0,Math.PI*2);ctx.arc(e2x+(d==="RIGHT"?1:d==="LEFT"?-1:0),e2y+(d==="DOWN"?1:d==="UP"?-1:0),1.8,0,Math.PI*2);ctx.fill();
    }
  });
}
function loop(ts){
  if(!lTs)lTs=ts;const dt=ts-lTs;lTs=ts;const baseIv=Math.max(75,125-Math.floor(sc/8)*3),iv=boost?baseIv*0.52:baseIv;
  if(!over){
    rot+=dt*.006;acc+=dt;if(acc>=iv){step();acc%=iv}
    if(bn&&freezeT<=0){bT-=dt;if(bT<=0)bn=null}if(hole){hole.t-=dt;if(hole.t<=0)hole=null}
    if(freezeT>0)freezeT-=dt;if(sT>0)sT-=dt;if(sT2>0)sT2-=dt;if(cT>0&&freezeT<=0){cT-=dt;if(cT<=0){cmb=1;document.getElementById("cm").textContent=1}}
    for(let i=lasers.length-1;i>=0;i--){if(freezeT<=0)lasers[i].t-=dt;if(lasers[i].t<=0)lasers.splice(i,1)}
    for(let i=missiles.length-1;i>=0;i--){const m=missiles[i];if(!boss){missiles.splice(i,1);continue}const tx=boss.body[0].x+12,ty=boss.body[0].y+12,ang=Math.atan2(ty-m.y,tx-m.x);m.x+=Math.cos(ang)*7*(dt/16.67);m.y+=Math.sin(ang)*7*(dt/16.67);if(Math.hypot(tx-m.x,ty-m.y)<14){missiles.splice(i,1);boss.hp--;snd("h");boom(tx-12,ty-12,"#ff1744");if(boss.hp<=0){unlock("boss");addSc(25);coins+=5;syncCoins();boom(tx-12,ty-12,"#ffd600");lasers=[];setTimeout(()=>{if(mode==="boss"&&!over)spawnBoss()},2500);boss=null;orb=null}}}
  }
  document.getElementById("cf").style.width=(cT>0&&mode!=="duo"?cT/42:0)+"%";const pg=over?1:Math.min(acc/iv,1);
  const c1=freezeT>0?"#b2ebf2":(mode==="ice"?"#81d4fa":(mode==="wrap"?"#263238":(mode==="boss"?"#1c262b":"#9ccc65")));
  const c2=freezeT>0?"#e0f7fa":(mode==="ice"?"#b3e5fc":(mode==="wrap"?"#37474f":(mode==="boss"?"#263238":"#aed581")));
  for(let r=0;r<g;r++)for(let col=0;col<g;col++){ctx.fillStyle=(r+col)%2===0?c1:c2;ctx.fillRect(col*b,r*b,b,b);if(mode==="day"&&(r*7+col*13)%5===0){ctx.fillStyle="rgba(51,105,30,0.16)";ctx.fillRect(col*b+8,r*b+14,2,5);ctx.fillRect(col*b+12,r*b+12,2,6)}}
  if(hole){const hg=ctx.createRadialGradient(hole.x+12,hole.y+12,2,hole.x+12,hole.y+12,14);hg.addColorStop(0,"#000");hg.addColorStop(0.7,"#4a148c");hg.addColorStop(1,"rgba(170,0,255,0)");ctx.fillStyle=hg;ctx.beginPath();ctx.arc(hole.x+12,hole.y+12,14+Math.sin(rot*5)*2,0,Math.PI*2);ctx.fill()}
  lasers.forEach(l=>{ctx.fillStyle="rgba(255,23,68,0.5)";ctx.beginPath();ctx.roundRect(l.x+3,l.y+3,18,18,4);ctx.fill()});
  rocks.forEach(r=>{ctx.fillStyle="rgba(0,0,0,0.32)";ctx.beginPath();ctx.roundRect(r.x+4,r.y+5,20,20,7);ctx.fill();const rg=ctx.createRadialGradient(r.x+8,r.y+8,2,r.x+12,r.y+12,14);rg.addColorStop(0,"#90a4ae");rg.addColorStop(1,"#37474f");ctx.fillStyle=rg;ctx.beginPath();ctx.roundRect(r.x+2,r.y+2,20,20,7);ctx.fill()});
  [p1,p2].forEach((p,idx)=>{if(!p)return;ctx.save();ctx.translate(p.x+12,p.y+12);ctx.rotate(idx?-rot:rot);ctx.shadowBlur=12;ctx.shadowColor=idx?"#ff6d00":"#00e5ff";ctx.strokeStyle=idx?"#ff9100":"#00e5ff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*1.5);ctx.stroke();ctx.beginPath();ctx.arc(0,0,5,Math.PI,Math.PI*2.5);ctx.stroke();ctx.restore()});
  [fd,bn].forEach((it,idx)=>{if(!it)return;ctx.fillStyle="rgba(0,0,0,0.3)";ctx.beginPath();ctx.ellipse(it.x+13,it.y+20,8,4,0,0,Math.PI*2);ctx.fill();const ag=ctx.createRadialGradient(it.x+9,it.y+9,2,it.x+12,it.y+13,10);ag.addColorStop(0,idx?"#ffff8d":"#ff8a80");ag.addColorStop(1,idx?"#ff8f00":"#b71c1c");ctx.fillStyle=ag;ctx.beginPath();ctx.arc(it.x+12,it.y+13,9.5,0,Math.PI*2);ctx.fill();ctx.fillStyle="rgba(255,255,255,0.65)";ctx.beginPath();ctx.ellipse(it.x+9,it.y+9,3.2,1.6,-0.5,0,Math.PI*2);ctx.fill();ctx.fillStyle="#2e7d32";ctx.beginPath();ctx.ellipse(it.x+15,it.y+4,4.5,2.2,.6,0,Math.PI*2);ctx.fill();if(idx){ctx.fillStyle="#ffab00";ctx.fillRect(it.x+2,it.y-4,20*Math.max(0,bT/6000),3)}});
  if(coin){const w=Math.max(2,Math.abs(Math.cos(rot*3))*8);ctx.fillStyle="rgba(0,0,0,0.28)";ctx.beginPath();ctx.ellipse(coin.x+12,coin.y+21,w,3,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#ffd740";ctx.beginPath();ctx.ellipse(coin.x+12,coin.y+12,w,8,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#ff6f00";ctx.lineWidth=1.5;ctx.stroke()}
  if(iceItem){ctx.fillStyle="#40c4ff";ctx.beginPath();ctx.arc(iceItem.x+12,iceItem.y+12,8,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.fillRect(iceItem.x+10,iceItem.y+7,4,10);ctx.fillRect(iceItem.x+7,iceItem.y+10,10,4)}
  if(orb){ctx.save();ctx.shadowBlur=12;ctx.shadowColor="#00e5ff";ctx.fillStyle="#00e5ff";ctx.beginPath();ctx.arc(orb.x+12,orb.y+12,8+Math.sin(rot*3)*2,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(orb.x+12,orb.y+12,4,0,Math.PI*2);ctx.fill();ctx.restore()}
  if(boss){boss.body.forEach((bp,i)=>{const bg=ctx.createRadialGradient(bp.x+8,bp.y+8,2,bp.x+12,bp.y+12,14);bg.addColorStop(0,i===0?"#ff5252":"#ff8a80");bg.addColorStop(1,"#b71c1c");ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(bp.x,bp.y,24,24,7);ctx.fill();if(i===0){ctx.fillStyle="#ffea00";ctx.fillRect(bp.x+4,bp.y+6,5,5);ctx.fillRect(bp.x+15,bp.y+6,5,5)}});ctx.fillStyle="#000";ctx.fillRect(boss.body[0].x-4,boss.body[0].y-8,32,4);ctx.fillStyle="#00e676";ctx.fillRect(boss.body[0].x-4,boss.body[0].y-8,32*(boss.hp/boss.maxHp),4)}
  missiles.forEach(m=>{ctx.fillStyle="#00e5ff";ctx.beginPath();ctx.arc(m.x,m.y,6,0,Math.PI*2);ctx.fill()});
  drawSnake(sn,pr,dir,pg,skin,sT);if(mode==="duo")drawSnake(sn2,pr2,dir2,pg,skin2,sT2);
  if(mode==="night"&&!over&&sn.length){const hx=sn[0].x+12,hy=sn[0].y+12,grd=ctx.createRadialGradient(hx,hy,28,hx,hy,120);grd.addColorStop(0,"rgba(0,0,0,0)");grd.addColorStop(1,"rgba(4,10,4,0.95)");ctx.fillStyle=grd;ctx.fillRect(0,0,c.width,c.height)}
  for(let i=pt.length-1;i>=0;i--){const p=pt[i];p.x+=p.vx*dt/16.67;p.y+=p.vy*dt/16.67;p.l-=dt/450;if(p.l<=0){pt.splice(i,1);continue}ctx.globalAlpha=p.l;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,3.5*p.l,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}
  const vig=ctx.createRadialGradient(204,204,150,204,204,290);vig.addColorStop(0,"rgba(0,0,0,0)");vig.addColorStop(1,"rgba(0,0,0,0.22)");ctx.fillStyle=vig;ctx.fillRect(0,0,c.width,c.height);
  anim=requestAnimationFrame(loop);
}
anim=requestAnimationFrame(loop);
