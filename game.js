const c=document.getElementById("c"),ctx=c.getContext("2d"),b=24,g=17;
let sn=[],pr=[],dir="RIGHT",q=[],fd,bn,bT=0,sT=0,pt=[],sc=0,lv=3,lTs=0,acc=0,over=1,anim,muted=0,actx,bgm=0,nIdx=0;
let p1,p2,tpCd=0,cmb=1,cT=0,rot=0,rocks=[],skin="blue",mode="day",tx=0,ty=0,hi=+localStorage.getItem("snHi")||0;
const notes=[220,261.6,293.7,329.6,392,440,392,329.6,293.7,261.6];
document.getElementById("hi").textContent=hi;

document.querySelectorAll("#skins .chip").forEach(el=>el.onclick=()=>{
  document.querySelectorAll("#skins .chip").forEach(x=>x.classList.remove("act"));
  el.classList.add("act");skin=el.dataset.s;
});
document.querySelectorAll("#modes .chip").forEach(el=>el.onclick=()=>{
  document.querySelectorAll("#modes .chip").forEach(x=>x.classList.remove("act"));
  el.classList.add("act");mode=el.dataset.m;
});

function initAudio(){
  if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();
  if(actx.state==="suspended")actx.resume();
  if(!bgm){bgm=1;setInterval(()=>{
    if(muted||over||!actx||actx.state!=="running")return;
    const t=actx.currentTime,o=actx.createOscillator(),gn=actx.createGain();
    o.frequency.setValueAtTime(notes[nIdx++%notes.length],t);
    gn.gain.setValueAtTime(.001,t);gn.gain.linearRampToValueAtTime(.045,t+.4);gn.gain.exponentialRampToValueAtTime(.0008,t+2.2);
    o.connect(gn);gn.connect(actx.destination);o.start(t);o.stop(t+2.25);
  },1400)}
}

function snd(tp){
  if(muted)return;initAudio();
  const t=actx.currentTime,o=actx.createOscillator(),gn=actx.createGain();
  o.connect(gn);gn.connect(actx.destination);
  if(tp==="e"){o.frequency.setValueAtTime(480+cmb*40,t);o.frequency.exponentialRampToValueAtTime(840+cmb*50,t+.09);gn.gain.setValueAtTime(.14,t);gn.gain.exponentialRampToValueAtTime(.001,t+.09);o.start(t);o.stop(t+.09)}
  if(tp==="b"){o.type="triangle";o.frequency.setValueAtTime(587,t);o.frequency.setValueAtTime(1046,t+.1);gn.gain.setValueAtTime(.16,t);gn.gain.exponentialRampToValueAtTime(.001,t+.22);o.start(t);o.stop(t+.22)}
  if(tp==="p"){o.type="sine";o.frequency.setValueAtTime(300,t);o.frequency.exponentialRampToValueAtTime(900,t+.18);gn.gain.setValueAtTime(.15,t);gn.gain.exponentialRampToValueAtTime(.001,t+.18);o.start(t);o.stop(t+.18)}
  if(tp==="h"){o.type="sawtooth";o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(55,t+.2);gn.gain.setValueAtTime(.16,t);gn.gain.exponentialRampToValueAtTime(.001,t+.2);o.start(t);o.stop(t+.2)}
  if(tp==="o"){o.type="sawtooth";o.frequency.setValueAtTime(200,t);o.frequency.setValueAtTime(130,t+.2);gn.gain.setValueAtTime(.16,t);gn.gain.exponentialRampToValueAtTime(.001,t+.4);o.start(t);o.stop(t+.4)}
}

document.getElementById("mb").onclick=()=>{muted=!muted;document.getElementById("mb").textContent=muted?"🔇":"🔊";if(!muted)initAudio()};
document.getElementById("startBtn").onclick=init;
document.getElementById("rb").onclick=init;
document.getElementById("toMenu").onclick=()=>{document.getElementById("ov").classList.remove("on");document.getElementById("menu").classList.add("on")};

function cell(){
  while(1){
    const p={x:Math.floor(Math.random()*g)*b,y:Math.floor(Math.random()*g)*b};
    if(!sn.some(s=>s.x===p.x&&s.y===p.y)&&(!fd||fd.x!==p.x||fd.y!==p.y)&&(!bn||bn.x!==p.x||bn.y!==p.y)&&(!p1||p1.x!==p.x||p1.y!==p.y)&&(!p2||p2.x!==p.x||p2.y!==p.y)&&!rocks.some(r=>r.x===p.x&&r.y===p.y))return p;
  }
}

function makePortals(){p1=null;p2=null;p1=cell();p2=cell()}
function boom(x,y,col){for(let i=0;i<10;i++){const a=Math.PI*2*i/10,sp=2+Math.random()*2;pt.push({x:x+12,y:y+12,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1,col})}}

function init(){
  if(!muted)initAudio();
  sn=[{x:8*b,y:8*b},{x:7*b,y:8*b},{x:6*b,y:8*b}];
  pr=sn.map(p=>({...p}));dir="RIGHT";q=[];sc=0;lv=3;bn=null;bT=0;sT=0;pt=[];over=0;lTs=0;acc=0;cmb=1;cT=0;tpCd=0;rocks=[];
  document.getElementById("sc").textContent=0;document.getElementById("cm").textContent=1;
  document.getElementById("lv").textContent="❤️❤️❤️";
  document.getElementById("menu").classList.remove("on");document.getElementById("ov").classList.remove("on");
  if(mode==="rocks")for(let i=0;i<3;i++)rocks.push(cell());
  fd=cell();makePortals();
  if(!anim)anim=requestAnimationFrame(loop);
}

function setDir(d){
  const l=q.length?q[q.length-1]:dir;
  if(d==="LEFT"&&l!=="RIGHT"&&l!=="LEFT")q.push("LEFT");
  if(d==="UP"&&l!=="DOWN"&&l!=="UP")q.push("UP");
  if(d==="RIGHT"&&l!=="LEFT"&&l!=="RIGHT")q.push("RIGHT");
  if(d==="DOWN"&&l!=="UP"&&l!=="DOWN")q.push("DOWN");
}

document.addEventListener("keydown",e=>{
  if(!muted)initAudio();
  if(over&&(e.code==="Space"||e.code==="Enter")&&!document.getElementById("menu").classList.contains("on"))return init();
  if(e.code==="KeyA"||e.code==="ArrowLeft")setDir("LEFT");
  if(e.code==="KeyW"||e.code==="ArrowUp")setDir("UP");
  if(e.code==="KeyD"||e.code==="ArrowRight")setDir("RIGHT");
  if(e.code==="KeyS"||e.code==="ArrowDown")setDir("DOWN");
});

c.addEventListener("touchstart",e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
c.addEventListener("touchend",e=>{
  const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
  if(Math.abs(dx)>Math.abs(dy)){if(dx>20)setDir("RIGHT");else if(dx<-20)setDir("LEFT")}
  else{if(dy>20)setDir("DOWN");else if(dy<-20)setDir("UP")}
},{passive:true});

function addSc(n){
  sc+=n*cmb;document.getElementById("sc").textContent=sc;
  if(sc>hi){hi=sc;localStorage.setItem("snHi",hi);document.getElementById("hi").textContent=hi}
}

function step(){
  if(q.length)dir=q.shift();
  pr=sn.map(p=>({...p}));
  const h={x:sn[0].x,y:sn[0].y};
  if(dir==="LEFT")h.x-=b;if(dir==="RIGHT")h.x+=b;if(dir==="UP")h.y-=b;if(dir==="DOWN")h.y+=b;

  let jumped=0;
  if(tpCd<=0&&p1&&p2){
    if(h.x===p1.x&&h.y===p1.y){h.x=p2.x;h.y=p2.y;jumped=1}
    else if(h.x===p2.x&&h.y===p2.y){h.x=p1.x;h.y=p1.y;jumped=1}
    if(jumped){snd("p");boom(h.x,h.y,"#00e5ff");tpCd=2;makePortals()}
  }else if(tpCd>0)tpCd--;

  const hitRock=sT<=0&&rocks.some(r=>r.x===h.x&&r.y===h.y);
  if(h.x<0||h.y<0||h.x>=c.width||h.y>=c.height||hitRock||(sT<=0&&sn.some(p=>p.x===h.x&&p.y===h.y))){
    lv--;cmb=1;cT=0;document.getElementById("cm").textContent=1;
    document.getElementById("lv").textContent="❤️".repeat(lv)+"🖤".repeat(3-lv);
    boom(sn[0].x,sn[0].y,"#ff5252");
    if(lv<=0){snd("o");over=1;document.getElementById("fs").textContent=sc;document.getElementById("fh").textContent=hi;document.getElementById("ov").classList.add("on");return}
    snd("h");sn=Array.from({length:Math.max(sn.length,3)},(_,i)=>({x:(8-i)*b,y:8*b}));
    pr=sn.map(p=>({...p}));dir="RIGHT";q=[];sT=2000;return;
  }

  sn.unshift(h);if(jumped)pr[0]={...h};let grow=0;
  if(h.x===fd.x&&h.y===fd.y){
    cmb=cT>0?Math.min(5,cmb+1):1;cT=4200;document.getElementById("cm").textContent=cmb;
    snd("e");addSc(1);boom(fd.x,fd.y,"#ff5252");fd=cell();grow=1;
    if(mode==="rocks"&&rocks.length<12&&sc%5===0)rocks.push(cell());
    if(!bn&&Math.random()<.3){bn=cell();bT=6000}
  }
  if(bn&&h.x===bn.x&&h.y===bn.y){snd("b");addSc(3);boom(bn.x,bn.y,"#ffd600");sT=4000;bn=null;grow=1;cT=4200}
  if(grow)pr.push({...pr[pr.length-1]});else sn.pop();
}

function getCol(i){
  if(sT>0)return i?"#ffd740":"#ffab00";
  if(skin==="fire")return i===0?"#ff3d00":(i%2?"#ff9100":"#ffc400");
  if(skin==="rainbow")return`hsl(${(i*25+rot*40)%360},85%,55%)`;
  if(skin==="ghost")return i===0?"#00e5ff":"rgba(0,229,255,0.55)";
  return i?"#487ef8":"#2e67f8";
}

function loop(ts){
  if(!lTs)lTs=ts;const dt=ts-lTs;lTs=ts;rot+=dt*.006;
  const iv=Math.max(75,125-Math.floor(sc/8)*3);
  if(!over){
    acc+=dt;if(acc>=iv){step();acc%=iv}
    if(bn){bT-=dt;if(bT<=0)bn=null}
    if(sT>0)sT-=dt;
    if(cT>0){cT-=dt;if(cT<=0){cmb=1;document.getElementById("cm").textContent=1}}
  }
  document.getElementById("cf").style.width=(cT>0?cT/42:0)+"%";
  const pg=over?1:Math.min(acc/iv,1);

  for(let r=0;r<g;r++)for(let col=0;col<g;col++){ctx.fillStyle=(r+col)%2===0?"#a2d149":"#aad751";ctx.fillRect(col*b,r*b,b,b)}
  rocks.forEach(r=>{ctx.fillStyle="#546e7a";ctx.beginPath();ctx.roundRect(r.x+2,r.y+2,20,20,6);ctx.fill();ctx.fillStyle="#78909c";ctx.beginPath();ctx.arc(r.x+9,r.y+9,4,0,Math.PI*2);ctx.fill()});
  [p1,p2].forEach((p,idx)=>{if(!p)return;ctx.save();ctx.translate(p.x+12,p.y+12);ctx.rotate(idx?-rot:rot);ctx.strokeStyle=idx?"#ff6d00":"#00b0ff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*1.5);ctx.stroke();ctx.beginPath();ctx.arc(0,0,5,Math.PI,Math.PI*2.5);ctx.stroke();ctx.restore()});
  [fd,bn].forEach((it,idx)=>{if(!it)return;ctx.fillStyle=idx?"#ffd600":"#e53935";ctx.beginPath();ctx.arc(it.x+12,it.y+13,9,0,Math.PI*2);ctx.fill();ctx.fillStyle="#388e3c";ctx.beginPath();ctx.ellipse(it.x+14,it.y+4,4,2,.7,0,Math.PI*2);ctx.fill();if(idx){ctx.fillStyle="#ffab00";ctx.fillRect(it.x+2,it.y-4,20*Math.max(0,bT/6000),3)}});

  let hx=204,hy=204;
  sn.forEach((p,i)=>{
    const pv=pr[i]||p,dx=Math.abs(p.x-pv.x)>b?p.x:pv.x+(p.x-pv.x)*pg,dy=Math.abs(p.y-pv.y)>b?p.y:pv.y+(p.y-pv.y)*pg;
    if(!i){hx=dx+12;hy=dy+12}
    ctx.fillStyle=getCol(i);ctx.beginPath();ctx.roundRect(dx+1,dy+1,22,22,8);ctx.fill();
    if(!i){
      ctx.fillStyle="#fff";
      const e1x=dir==="RIGHT"?dx+17:dx+7,e1y=dir==="DOWN"?dy+17:dy+7,e2x=dir==="LEFT"?dx+7:dx+17,e2y=dir==="UP"?dy+7:dy+17;
      ctx.beginPath();ctx.arc(e1x,e1y,3,0,Math.PI*2);ctx.arc(e2x,e2y,3,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#000";ctx.beginPath();ctx.arc(e1x,e1y,1.5,0,Math.PI*2);ctx.arc(e2x,e2y,1.5,0,Math.PI*2);ctx.fill();
    }
  });

  if(mode==="night"&&!over){const grd=ctx.createRadialGradient(hx,hy,28,hx,hy,115);grd.addColorStop(0,"rgba(0,0,0,0)");grd.addColorStop(1,"rgba(5,12,5,0.94)");ctx.fillStyle=grd;ctx.fillRect(0,0,c.width,c.height)}
  for(let i=pt.length-1;i>=0;i--){const p=pt[i];p.x+=p.vx*dt/16.67;p.y+=p.vy*dt/16.67;p.l-=dt/450;if(p.l<=0){pt.splice(i,1);continue}ctx.globalAlpha=p.l;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,3.5*p.l,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}
  anim=requestAnimationFrame(loop);
}
