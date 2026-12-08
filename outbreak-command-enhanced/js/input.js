/* ==========================================================================
   input.js - Quick-bar buttons, taps and clicks on the map, selection, rescue orders, zoom, radio tabs.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
$('bp').onclick=()=>call('p');$('bs').onclick=()=>call('s');$('bam').onclick=()=>buyAmmo();$('bsn').onclick=()=>spec('sn');$('bmd').onclick=()=>spec('md');$('ben').onclick=()=>spec('en');
$('bb').onclick=()=>buyTower(0);
$('b6').onclick=()=>buyTower(1);
$('ba').onclick=()=>{const s=U.filter(u=>u.sel);const on=!s.every(u=>u.auto);s.forEach(u=>u.auto=on);if(!s.length)say('Select units first.');};
$('bu').onclick=()=>{const s=U.filter(u=>u.sel&&u.g);if(!s.length)return say('Select grouped units first.');s.forEach(u=>u.g=null);gclean();say('Group dissolved.');};
$('bn').onclick=()=>{rq=(rq+1)%QL.length;};
$('bq').onclick=()=>{let s=U.filter(u=>u.sel&&u.k=='s'&&!u.carry&&!u.task);if(s.length<2)s=U.filter(u=>u.k=='s'&&!u.carry&&!u.task);if(s.length<2)return say('Two free soldiers are needed to rescue a civilian.');const civs=C.filter(civOk).slice(0,Math.min(QL[rq],Math.floor(s.length/2)));if(!civs.length)return say('No free civilians to rescue.');s.sort((a,b)=>dist(a,civs[0])-dist(b,civs[0]));for(let i=0;i<civs.length;i++)sendRescue(s[i*2],civs[i],s[i*2+1]);s.forEach(u=>u.sel=false);order=null;say('Two-soldier teams dispatched for '+civs.length+' civilian'+(civs.length>1?'s':'')+'.');};
$('bx').onclick=()=>{let s=U.filter(u=>u.sel&&u.mis);if(!s.length)s=U.filter(u=>u.mis);if(!s.length)return say('No rescue team is active.');
 s.forEach(u=>{clr(u);if(!u.carry)u.path=[];});say('Rescue cancelled.');};
$('bl').onclick=()=>U.forEach(u=>u.sel=true);$('bd').onclick=()=>U.forEach(u=>u.sel=false);$('er').onclick=reset;
function tap(sx,sy){if(over)return;if(INT)return itap(sx,sy);const x=sx/cam.s+cam.x,y=sy/cam.s+cam.y,m={x,y},tg=pickT(m);
 if(pend&&!(tg.t&&pend.t===tg.t&&!(wk||order||callK||build)))flushPend();
 if((wk||build)&&LPT!=='mouse'&&!confirmTap(x,y))return;
 if(wk){placeBar(x,y);return;}if(order){setOrder(x,y);return;}if(callK){dispatch(callK,x,y);return;}if(build){placeConstruction(buildKind,x,y);return;}
 if(tg.t){if(pend){clearTimeout(pend.h);pend=null;dbl(tg);return;}
  pend={t:tg.t,f:()=>single(tg,m),h:setTimeout(flushPend,260)};return;}
 single(tg,m);}
function flushPend(){if(!pend)return;clearTimeout(pend.h);const f=pend.f;pend=null;f();}
function pickT(m){let hit=null,bd=22;for(const u of U){const d=dist(u,m);if(d<bd){bd=d;hit=u}}
 let civ=null;if(!hit){bd=24;for(const c of C){if(c.saved||c.dead||c.f)continue;const d=dist(c,m);if(d<bd){bd=d;civ=c}}}
 return{hit,civ,t:hit||civ};}
function single(tg,m){
 if(tg.hit){const on=!tg.hit.sel;gm(tg.hit).forEach(v=>v.sel=on);return;}
 if(!tg.civ){const ti=TS.findIndex(t=>!t.bought&&dist(t,m)<34);if(ti>=0)return buyTower(ti);
  const pi=POSTS.findIndex(p=>dist(p,m)<30);if(pi>=0){const s1=U.filter(u=>u.sel);if(s1.length)return stationPost(s1,POSTS[pi]);}}
 {const bd0=tg.civ?null:bldAt(m.x,m.y);if(bd0){const s0=U.filter(u=>u.sel);
  if(!s0.length)return say(bd0.name+(bd0.done?' (cleared).':': select units, then tap it to go inside.'));
  return enterOrder(s0,bd0);}}
 const sel=U.filter(u=>u.sel);
 {const hq=HQ();if(hq&&CMD.on&&dist(hq,m)<30&&!sel.length){if(CMD.in)cmdOut();else cmdBack();return;}}
 if(!sel.length)return;
 if(tg.civ){const ss=sel.filter(u=>u.k=='s'&&!u.carry&&!u.task);if(ss.length<2)return say('Select two free soldiers to rescue a civilian.');ss.sort((a,b)=>dist(a,tg.civ)-dist(b,tg.civ));sendRescue(ss[0],tg.civ,ss[1]);ss[0].sel=false;ss[1].sel=false;say('Two soldiers are going to rescue the civilian.');return;}
 moveSel(sel,m.x,m.y);}
function clr(u){u.enter=null;u.cm=null;u.po=time;if(u.mis){if(u.task)u.mis.q++;u.mis.m--;u.mis=null;}u.task=null;}
function sendRescue(u,c,partner=null){const team=partner?[u,partner]:[u];c.tk=team;for(const v of team){clr(v);v.mode=null;v.fl=null;v.task=c;v.path=path(v.x,v.y,c.x,c.y);}}
function rescueNext(u){const m=u.mis;
 if(m.q>0){let b=null,bd=1e9;for(const c of C){if(!civOk(c))continue;const d=dist(u,c);if(d<bd){bd=d;b=c;}}
  if(b){m.q--;const mate=U.find(v=>v!==u&&v.mis===m&&!v.task&&!v.carry);if(mate){sendRescue(u,b,mate);return;}b.tk=[u];u.task=b;u.mode=null;u.fl=null;u.path=path(u.x,u.y,b.x,b.y);return;}
  if(!m.warn){m.warn=1;say('No free civilians left to rescue.');}}
 u.mis=null;m.m--;if(m.m<=0&&!m.warn)say('Rescue orders finished.');}
function dbl(tg){if(tg.hit)dblUnit(tg.hit);else if(tg.civ)dblCiv(tg.civ);}
function dblCiv(c){let pool=U.filter(u=>u.k=='s'&&!u.carry&&!u.task);if(pool.length<2)pool=U.filter(u=>u.k=='s'&&!u.carry);
 if(pool.length<2)return say('Two soldiers are needed to rescue a civilian.');
 pool.sort((a,b)=>dist(a,c)-dist(b,c));sendRescue(pool[0],c,pool[1]);say('Two soldiers are bringing the civilian to safety.');}
function syncSet(a,v){if(v===a)return;v.auto=a.auto;v.mode=a.mode;v.gp=a.gp?{x:a.gp.x,y:a.gp.y}:null;v.pp=a.pp?{i:a.pp.i,pts:a.pp.pts}:null;
 if(a.path.length&&!v.carry&&!v.task){const e=a.path[a.path.length-1];v.path=path(v.x,v.y,e.x,e.y);}}
function gclean(){const n={};for(const u of U)if(u.g)n[u.g]=(n[u.g]||0)+1;for(const u of U)if(u.g&&n[u.g]<2)u.g=null;}
function dblUnit(u){const a=gpend;
 if(!a||!U.includes(a)){gpend=u;say('Group: double tap another unit to team up with it'+(u.g?' (or this one again to leave its group).':'.'));return;}
 gpend=null;
 if(a===u){if(u.g){u.g=null;gclean();say('Unit left its group.');}else say('Grouping cancelled.');return;}
 if(a.g&&a.g===u.g)return say('Already in the same group.');
 const id=a.g||u.g||++gid,old=[a.g,u.g].filter(Boolean);
 for(const v of U)if(v===a||v===u||old.includes(v.g))v.g=id;
 const grp=U.filter(v=>v.g===id);grp.forEach(v=>{syncSet(a,v);v.sel=true;});
 say('Group of '+grp.length+' formed. Orders now go to all of them.');}
function setZoom(z,keep){z=Math.max(.5,Math.min(2,z));const cx=cam.x+innerWidth/cam.s/2,cy=cam.y+innerHeight/cam.s/2;zf=z;cam.s=BS*zf;cam.x=cx-innerWidth/cam.s/2;cam.y=cy-innerHeight/cam.s/2;clampCam();if(!keep)zT=performance.now();}
$('zi').onclick=()=>setZoom(zf*1.35);$('zo').onclick=()=>setZoom(zf/1.35);
let dn=null,pinch=null,sb=null;const PT=new Map();
cv.addEventListener('pointerdown',e=>{if(e.shiftKey&&e.pointerType==='mouse'){sb={x:e.clientX,y:e.clientY,x2:e.clientX,y2:e.clientY};sbDraw();return;}PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(PT.size==2){const[p,q]=[...PT.values()];pinch={d:Math.hypot(p.x-q.x,p.y-q.y)||1,z:zf};dn=null;}
 else if(PT.size==1)dn={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,mv:false};});
cv.addEventListener('pointermove',e=>{if(sb){sb.x2=e.clientX;sb.y2=e.clientY;sbDraw();return;}if(PT.has(e.pointerId))PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&PT.size==2){const[p,q]=[...PT.values()];setZoom(pinch.z*Math.hypot(p.x-q.x,p.y-q.y)/pinch.d);return;}
 if(!dn||INT)return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y;if(Math.hypot(dx,dy)>10)dn.mv=true;if(dn.mv){cam.x=dn.cx-dx/cam.s;cam.y=dn.cy-dy/cam.s;clampCam();}});
cv.addEventListener('pointerup',e=>{if(sb){sbEnd();return;}PT.delete(e.pointerId);if(pinch){if(PT.size<2)pinch=null;dn=null;return;}if(dn&&!dn.mv)tap(e.clientX,e.clientY);dn=null;});
cv.addEventListener('pointercancel',e=>{PT.delete(e.pointerId);pinch=null;dn=null;});
const CHN=['BACKUP','SQUAD','ORDERS','BUILD','RESCUE','JOBS','COMMAND'];let ch=0;
function setCh(n){ch=(n+7)%7;jobsUI();document.querySelectorAll('.pg').forEach((e,i)=>e.style.display=i==ch?'flex':'none');document.querySelectorAll('.tb').forEach((e,i)=>e.classList.toggle('on',i==ch));$('knob').style.transform='rotate('+(ch*22-65)+'deg)';}
function go(n){$('radio').classList.remove('min');document.body.classList.remove('rmin');$('mn').innerHTML='&#9662;';setCh(n);sfx('click');}
document.querySelectorAll('.tb').forEach((e,i)=>e.onclick=()=>go(i));$('knob').onclick=()=>go(ch+1);$('cr').onclick=()=>go(ch+1);$('cl').onclick=()=>go(ch-1);
document.querySelectorAll('#radio .jb').forEach(b=>b.onclick=()=>assignJob(b.dataset.j,+b.dataset.d));
$('mn').onclick=()=>{const m=$('radio').classList.toggle('min');document.body.classList.toggle('rmin',m);$('mn').innerHTML=m?'&#9652;':'&#9662;';};
 function defenseShot(o,dt,range,interval,damage,hostile){
  o.cd=(o.cd||0)-dt;if(o.cd>0)return;
  let target=null,bd=range;for(const z of Z){const d=dist(o,z);if(z.hp>0&&d<bd&&los(o,z)){bd=d;target=z;}}
  if(hostile){for(const v of SVS){if(v.hp<=0)continue;const d=dist(o,v);if(d<bd&&los(o,v)){bd=d;target=v;}}for(const t of SVT){if(t.hp<=0)continue;const d=dist(o,t);if(d<bd&&los(o,t)){bd=d;target=t;}}}
  if(!target)return;o.cd=interval;target.hp-=damage;T.push({x1:o.x,y1:o.y,x2:target.x,y2:target.y,t:.11});
  if(target.hp<=0&&!target.vs)kills++;
 }
 function facilityTick(dt){
  for(const s of S)if(s.type==='base')defenseShot(s,dt,175,.85,2);
  for(const f of F){
   if(f.k==='h')for(const u of U)if(dist(f,u)<82)u.hp=Math.min(LIM[u.k].hp,u.hp+5*dt);
   if(f.k==='d'){f.timer-=dt;if(f.timer<=0){f.timer=180;sup++;say('Supply depot delivered +1 supply.');}}
   if(f.k==='t'&&f.hp>0)defenseShot(f,dt,260,.5,2.2,dip==='war');
  }
  if(F.some(f=>f.hp<=0)){const dd=F.filter(f=>f.hp<=0);for(const f of dd){bl[f.cell]=base[f.cell];if(f.slot!==undefined&&TS[f.slot])TS[f.slot].bought=false;}F=F.filter(f=>!(f.hp<=0));repathAll();say('A '+(dd[0].k==='d'?'supply depot':dd[0].k==='q'?'command center':'watchtower')+' was destroyed!');msgT=5;sfx('alarm');}
 }
 function shelterCheck(dt){for(const s of S){let n=0;for(const z of Z)if(z.hp>0&&inBase(z))n++;
   if(n){if(!s.w){s.w=1;say('Zombies are inside the shelter!');msgT=5;sfx('alarm');}s.c=Math.min(100,(s.c||0)+2.5*n*dt);}
   else{s.c=Math.max(0,(s.c||0)-12*dt);if(!s.c)s.w=0;}}
 for(const s of S)if(s.c>=100){S=S.filter(q=>q!=s);let k=0;
  for(const c of C)if(c.saved&&!c.dead){c.dead=true;Z.push(zb(c.x,c.y,false));saved--;k++;}
   say('The shelter was contaminated and lost!'+(k?' '+k+' civilian(s) were infected.':''));msgT=6;
   if(!S.length)fin('The shelter was overrun');}}
const fm=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0');};
