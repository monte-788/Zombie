/* ==========================================================================
   commander.js - Command center + Commander AI: hiring, defence, backup, retreat, rescue and building-clearing squads.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
/* ================= COMMAND CENTER + COMMANDER ================= */
LIM.m={hp:60,sp:75,rg:200,dm:1.6,cd:.45,dl:9};
let CMD={on:false};
function cmdReset(){CMD={on:false,in:true,hp:LIM.m.hp,u:null,t:0,dcool:0,defend:false,st:'',say:-99,lastLoss:-99,warn:-999};}
const HQ=()=>F.find(f=>f.k==='q'&&f.hp>0);
const SVon=()=>dip==='war'&&(SVS.some(v=>v.hp>0)||SVT.some(t=>t.hp>0));
const nearSV=p=>SVon()&&dist(p,SV)<430;
function pathSafe(pa){if(!SVon())return true;for(const w of pa)if(dist(w,SV)<400)return false;return true;}
function csay(t,gap=4){if(time-CMD.say<gap)return;CMD.say=time;say('Commander: '+t);msgT=5;}
function threatAt(p,r){let t=0;for(const z of Z){if(z.hp<=0||dist(z,p)>=r)continue;t+=z.kd==2&&!z.ty?3:z.big?2:z.ty==='r'?1.3:z.ty==='p'?1.6:z.ty==='m'?1.4:1;}
 if(dip==='war'){for(const v of SVS)if(v.hp>0&&dist(v,p)<330)t+=3;for(const w of SVT)if(w.hp>0&&dist(w,p)<300)t+=4;}return t;}
function cmdUI(){const q=HQ();
 TX('cst').textContent=!q?'No command center':!CMD.on?'No commander yet':(CMD.in?'Commander: in office':'Commander: outside')+(CMD.in&&CMD.st?' - '+CMD.st:'');
 TX('cds').textContent=!q?'Build a Command center in BUILD, then hire a Commander ('+COMMANDER_COST+' supplies). He runs the soldiers from his office.':!CMD.on?'Hire a Commander ('+COMMANDER_COST+' supplies). He defends the shelter, backs up soldiers in trouble, rescues civilians and clears buildings.':CMD.in?'Send him out to fight if you like. Idle for a few seconds outside and he walks back to his desk.':'Tap the map to move him. He goes back to his office when he is not fighting.';
 TX('chire').textContent=CMD.on?'Commander hired':'Hire commander ('+COMMANDER_COST+')';
 TX('bcc').textContent=q?'Command center (built)':'Command center ('+COST.command+')';
 $('bcc').classList.toggle('act',build&&buildKind==='command');
 $('chire').classList.toggle('off',CMD.on||!q||sup<COMMANDER_COST);$('cgo').classList.toggle('off',!CMD.on||!CMD.in);$('crc').classList.toggle('off',!CMD.on||CMD.in);}
function cmdHire(){const q=HQ();if(!q)return say('Build a command center first (BUILD tab).');if(CMD.on)return say('You already have a commander.');
 if(sup<COMMANDER_COST)return say('Need '+COMMANDER_COST+' supplies to hire a commander.');
 sup-=COMMANDER_COST;cmdReset();CMD.on=true;say('Commander hired! He sits in the command center and runs the soldiers.');msgT=6;sfx('radio');}
function cmdDoor(q){for(const[a,b]of[[0,32],[0,-32],[32,0],[-32,0]])if(free(q.x+a,q.y+b,8))return{x:q.x+a,y:q.y+b};return{x:q.x,y:q.y+32};}
function cmdOut(){const q=HQ();if(!CMD.on||!q)return say('Hire a commander first.');if(!CMD.in)return say('The commander is already outside.');
 const d=cmdDoor(q),u=mk('m',d.x,d.y);u.hp=CMD.hp;u.auto=true;u.sel=true;u.still=-2;U.push(u);CMD.in=false;CMD.u=u;CMD.st='';
 say('Commander is outside. Tap the map to move him. When he is idle and not fighting he walks back to his office.');msgT=6;}
function cmdReturn(u){const q=HQ();if(!q)return;const d=cmdDoor(q);clr(u);u.mode=null;u.fl=null;u.sel=false;u.cm={t:'rtn',door:d};u.path=path(u.x,u.y,d.x,d.y);}
function cmdBack(){const u=CMD.u;if(!CMD.on||CMD.in||!u)return say('The commander is already in his office.');cmdReturn(u);say('Commander is heading back to his office.');}
function cmdFree(u){const c=u.task;if(c){const team=c.tk?(Array.isArray(c.tk)?c.tk:[c.tk]):[];for(const v of team)if(v.task===c)v.task=null;c.tk=null;u.task=null;}u.cm=null;}
// Idle / finished soldiers stand in a guard line in front of the shelter (they only go INSIDE to heal, see the <50% rule).
function cmdHome(u){const g=U.filter(v=>v!==u&&v.hp>0&&v.cm&&v.cm.t==='home');g.push(u);g.sort((a,b)=>a.y-b.y);frontLine(g);u.cm={t:'home'};}
function cmdReleaseAll(){for(const b of BD)if(b.bg)bgDone(b,'recalled');for(const u of U)if(u.cm&&u.k==='s')u.cm=null;}
function cmdDismiss(msg){CMD.on=false;if(CMD.u)U=U.filter(x=>x!==CMD.u);CMD.u=null;CMD.in=true;cmdReleaseAll();say(msg);msgT=7;sfx('alarm');}
function cmdTick(dt){
 let inside=0,near=0;for(const z of Z){if(z.hp<=0)continue;if(inBase(z))inside++;else if(z.x<BASE_X+150&&z.y>380&&z.y<820)near++;}
 if(inside>0||near>=7)CMD.dcool=6;else CMD.dcool=Math.max(0,CMD.dcool-dt);
 if(!CMD.on)return;
 const q=HQ();if(!q){cmdDismiss('The command center was destroyed and the commander is lost. Rebuild it and hire again.');return;}
 const u=CMD.u;
 if(CMD.in){CMD.hp=Math.min(LIM.m.hp,CMD.hp+8*dt);CMD.t-=dt;if(CMD.t<=0){CMD.t=.5;cmdThink();}return;}
 if(!u||u.hp<=0||!U.includes(u)){CMD.on=false;CMD.u=null;CMD.in=true;cmdReleaseAll();say('The commander was killed! Hire a new one in the CMD tab.');msgT=7;sfx('alarm');return;}
 if(u.cm&&u.cm.t==='rtn'){const c=u.cm;
  if(dist(u,q)<38){CMD.hp=u.hp;U=U.filter(x=>x!==u);CMD.in=true;CMD.u=null;CMD.t=0;csay('Back at my desk.',0);return;}
  if(!u.path.length&&time-(c.rp||0)>1){c.rp=time;u.path=path(u.x,u.y,c.door.x,c.door.y);}return;}
 const fight=Z.some(z=>z.hp>0&&dist(z,u)<190)||(dip==='war'&&SVS.some(v=>v.hp>0&&dist(v,u)<290));
 if(fight||u.path.length)u.still=0;else u.still=(u.still||0)+dt;
 if(u.still>3||u.hp<LIM.m.hp*.3)cmdReturn(u);}
/* what the commander decides, twice a second, while he sits in his office */
function cmdThink(){
 const sol=U.filter(u=>u.k==='s'&&u.hp>0),sq=BD.filter(b=>b.bg),total=sol.length+sq.reduce((a,b)=>a+b.in.length,0);
 for(const u of sol){const h=u.hh||(u.hh=[]);h.push({t:time,hp:u.hp});while(h.length>1&&time-h[0].t>3.2)h.shift();}
 // 0) any soldier or officer under 50% health must retreat (heal at the shelter)
 let pulled=0;
 for(const u of U){if((u.k!=='s'&&u.k!=='p')||u.hp<=0||u.carry||u.mode==='retreat'||u.hp>=LIM[u.k].hp*.5)continue;
  cmdFree(u);u.fl=null;u.enter=null;u.mode='retreat';const s=nearSh(u);u.path=path(u.x,u.y,s.x,s.y);pulled++;}
 if(pulled)csay('Wounded '+(pulled>1?'units are':'unit is')+' falling back to the shelter to heal.',3);
 // 1) the shelter is under attack: everybody defends it
 if(CMD.dcool>0){
  if(!CMD.defend){CMD.defend=true;csay('The shelter is under attack! All soldiers, defend!',0);}
  for(const b of sq)bgDone(b,'recalled');
  for(const u of U){if(u.k!=='s'||u.hp<=0||u.carry||u.mode==='retreat'||(u.cm&&u.cm.t==='def'))continue;
   cmdFree(u);u.fl=null;u.mode=null;u.auto=true;u.enter=null;u.path=[];const s=nearSh(u),a=(u.id*2.399)%6.283,r=35+(u.id%3)*16;
   u.cm={t:'def',gp:{x:s.x+Math.cos(a)*r,y:s.y+Math.sin(a)*r}};}
  CMD.st='Defending the shelter';return;}
 if(CMD.defend){CMD.defend=false;csay('Shelter secured. Back to normal.',0);}
 // 2b) soldiers losing health fast: back them up, or pull them out if it is too dangerous
 for(const e of sol){if(inBase(e)||e.mode==='retreat'||time-(e.bkAt||-99)<6)continue;
  const h=e.hh,drop=h&&h.length?h[0].hp-e.hp:0,pc=e.hp/LIM.s.hp,danger=drop>=LIM.s.hp*.28||(pc<.4&&drop>=LIM.s.hp*.12);
  if(!danger&&pc>=.22)continue;
  e.bkAt=time;
  const thr=threatAt(e,230),helpers=sol.filter(v=>v!==e&&!v.carry&&!v.task&&v.hp>=LIM.s.hp*.5&&!(v.cm&&(v.cm.t==='bk'||v.cm.t==='clr'))&&!nearSV(v)&&dist(v,e)<600).sort((a,b)=>dist(a,e)-dist(b,e));
  const close=helpers.filter(v=>dist(v,e)<350).length;
  if(!e.carry&&(nearSV(e)||helpers.length===0||(thr>=7&&close<2))){
   cmdFree(e);e.mode='retreat';e.fl=null;const s=nearSh(e);e.path=path(e.x,e.y,s.x,s.y);
   csay(nearSV(e)?'Pulling a soldier out of the survivors\' range.':'Too hot out there. Pulling a soldier back.',3);
  }else if(helpers.length){
   for(const v of helpers.slice(0,thr>=4?2:1)){cmdFree(v);v.fl=null;v.mode=null;v.auto=true;v.cm={t:'bk',to:e,t0:time,q:0};v.path=path(v.x,v.y,e.x,e.y);}
   csay('Sending backup to a soldier under fire.',3);}}
 // 3) tidy up: finished rescuers, idle soldiers come home
 const idle=u=>!u.cm&&!u.mode&&!u.path.length&&!u.task&&!u.carry&&!u.enter&&!u.fl&&!u.sel&&time-(u.po??-99)>20;
 for(const u of sol){if(u.cm&&u.cm.t==='resc'&&!u.task&&!u.carry)u.cm=null;if(idle(u))cmdHome(u);}
 // 4) squads that are gathering at a building door
 const grp=new Map();for(const u of sol)if(u.cm&&u.cm.t==='clr'){const l=grp.get(u.cm.bd);if(l)l.push(u);else grp.set(u.cm.bd,[u]);}
 for(const[bd,us]of grp){const t0=Math.min(...us.map(u=>u.cm.t0));
  if(bd.done||bd.bg||us.length<2||time-t0>110||CMD.dcool>0){us.forEach(cmdHome);continue;}
  const arr=us.filter(u=>dist(u,bd.door)<30);
  if(arr.length===us.length||(arr.length>=3&&time-t0>45)){for(const u of us)if(!arr.includes(u))cmdHome(u);bgEnter(bd,arr);}}
 // 5) missions: only with enough soldiers, a calm shelter and ammo
 const calm=nextH-time>45&&Z.filter(z=>z.h&&z.hp>0).length<6&&ammo>=25;
 const squadsOut=BD.filter(b=>b.bg),clrNow=sol.some(u=>u.cm&&u.cm.t==='clr');
 if(total<5){CMD.st='Holding the shelter (too few soldiers)';if(time-CMD.warn>150&&time>30){CMD.warn=time;csay('Not enough soldiers. I am keeping everyone at the shelter.',0);}return;}
 if(!calm){CMD.st='Holding the shelter (threat nearby)';}
 else{
  const reserve=2+(time-CMD.lastLoss<120?1:0);
  let home=sol.filter(u=>u.cm&&u.cm.t==='home'&&u.hp>=LIM.s.hp*.7).sort((a,b)=>b.hp-a.hp);
  let pool=home.slice(0,Math.max(0,home.length-reserve));
  if(!sol.some(u=>u.cm&&u.cm.t==='resc')&&pool.length>=2){const used=cmdRescue(pool);if(used)pool=pool.filter(u=>!used.includes(u));}
  if(!clrNow&&!squadsOut.length&&pool.length>=3)cmdClear(pool);
  CMD.st=squadsOut.length?'Squad clearing the '+squadsOut[0].name:clrNow?'Squad heading out':sol.some(u=>u.cm&&u.cm.t==='resc')?'Rescuing a civilian':'Standing by';}}
function cmdRescue(pool){
 const sd=S[0]||SHELTER,civs=C.filter(civOk).filter(c=>!nearSV(c)&&threatAt(c,170)<4).sort((a,b)=>dist(a,sd)-dist(b,sd));
 for(const c of civs){const two=pool.slice().sort((a,b)=>dist(a,c)-dist(b,c)).slice(0,2);if(two.length<2)return null;
  const pa=path(two[0].x,two[0].y,c.x,c.y);if(!pa.length||!pathSafe(pa))continue;
  sendRescue(two[0],c,two[1]);for(const v of two){v.cm={t:'resc'};v.po=-99;}csay('Sending two soldiers to rescue a civilian.',3);return two;}
 return null;}
function cmdClear(pool){const sd=S[0]||SHELTER;
 const cands=BD.filter(b=>!b.done&&!b.bg&&!b.in.length&&!nearSV(b.door)&&!U.some(u=>u.enter===b)).map(b=>{const zl=b.I?b.I.zs.reduce((n,z)=>n+(z.hp>0?1:0),0):b.zin+Math.floor(time/300);return{b,zl,need:Math.min(6,Math.ceil(zl/2)+2+(b.cf||0))};})
  .filter(o=>o.need<=pool.length).sort((a,b)=>a.zl-b.zl||dist(a.b.door,sd)-dist(b.b.door,sd));
 for(const o of cands){const sq=pool.slice().sort((a,b)=>dist(a,o.b.door)-dist(b,o.b.door)).slice(0,o.need);
  const pa=path(sq[0].x,sq[0].y,o.b.door.x,o.b.door.y);if(!pa.length||!pathSafe(pa))continue;
  for(const v of sq){cmdFree(v);v.cm={t:'clr',bd:o.b,t0:time};v.mode=null;v.fl=null;v.auto=true;v.path=path(v.x,v.y,o.b.door.x,o.b.door.y);}
  csay('Squad of '+sq.length+' is going to clear the '+o.b.name+'.',3);return true;}
 return false;}
/* per-frame behaviour of units that carry a commander order */
function cmdUnit(u,dt){const c=u.cm,L=ust(u);
 if(c.t==='def'){
  if(CMD.dcool<=0||!CMD.on){cmdHome(u);return false;}
  c.rt=(c.rt||0)-dt;let b=null,bd=380;
  for(const z of Z){if(z.hp<=0)continue;if(!(inBase(z)||z.x<BASE_X+170))continue;const d=dist(u,z);if(d<bd){bd=d;b=z;}}
  if(b){if(bd>L.rg*.7){if(c.rt<=0||!u.path.length){c.rt=.4;u.path=path(u.x,u.y,b.x,b.y);}}else u.path=[];}
  else if(!u.path.length&&dist(u,c.gp)>30)u.path=path(u.x,u.y,c.gp.x,c.gp.y);
  return true;}
 if(c.t==='bk'){const e=c.to;
  if(!e||e.hp<=0||!U.includes(e)||time-c.t0>30||(inBase(e)&&dist(u,e)<120)||(nearSV(e)&&!nearSV(u))){cmdHome(u);return false;}
  if(!Z.some(z=>z.hp>0&&dist(z,e)<240)){c.q+=dt;if(c.q>3.5){cmdHome(u);return false;}}else c.q=0;
  c.rt=(c.rt||0)-dt;
  if(dist(u,e)>70){if(c.rt<=0||!u.path.length){c.rt=.6;u.path=path(u.x,u.y,e.x,e.y);}}else u.path=[];
  return true;}
 if(c.t==='clr'){const bd=c.bd;
  if(bd.done||bd.bg){cmdHome(u);return false;}
  c.rt=(c.rt||0)-dt;if(dist(u,bd.door)>26){if(!u.path.length&&c.rt<=0){c.rt=1;u.path=path(u.x,u.y,bd.door.x,bd.door.y);}}else u.path=[];
  return true;}
 return false;}
/* squads clear buildings in the background, so the player is not pulled into the interior view */
function bgEnter(bd,us){if(!bd.I)bd.I=genInterior(bd);const I=bd.I;
 for(const u of us){const i=U.indexOf(u);if(i>=0)U.splice(i,1);}
 const sc0=Math.floor(I.spawn.y/IC)*I.w+I.dx,seen=new Set([sc0]),q=[sc0],spots=[];
 while(q.length&&spots.length<us.length){const c=q.shift();spots.push({x:(c%I.w+.5)*IC,y:((c/I.w|0)+.5)*IC});for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=c%I.w+ax,ny=(c/I.w|0)+ay;if(nx<0||ny<0||nx>=I.w||ny>=I.h)continue;const m=ny*I.w+nx;if(seen.has(m)||I.s[m])continue;seen.add(m);q.push(m);}}
 us.forEach((u,i)=>{const sp=spots[i]||spots[0];u.x=sp.x;u.y=sp.y;u.path=[];u.sel=false;u.enter=null;u.mode=null;u.fl=null;u.g=null;u.sq=null;u.task=null;u.cd=0;u.cm={t:'in'};});
 bd.in=us;bd.seen=true;bd.bg=true;bd.bt=0;bd.ai=0;bd.awT=0;gclean();
 csay('Squad is going into the '+bd.name+'.',0);}
function bgDone(bd,why){const us=bd.in.filter(u=>u.hp>0);bd.bg=false;
 if(!us.length){bd.in=[];CMD.lastLoss=time;bd.cf=(bd.cf||0)+2;csay('We lost the whole squad in the '+bd.name+'...',0);msgT=7;return;}
 bd.in=us;bldOut(bd);
 for(const u of us){u.sq=null;u.sel=false;u.cm=null;cmdHome(u);}
 csay(why==='cleared'?'The '+bd.name+' is cleared!':why==='retreat'?'Squad pulled out of the '+bd.name+' to recover.':'Squad called back from the '+bd.name+'.',0);msgT=5;}
function bgSquads(dt){for(const bd of BD)if(bd.bg)bgTick(bd,dt);}
function bgTick(bd,dt){const I=bd.I,us=bd.in;bd.bt+=dt;
 let hp=0;for(const u of us)hp+=u.hp;const avg=us.length?hp/(us.length*LIM.s.hp):0;
 if(avg<.4||(ammo<=0&&bd.bt>8)){bd.cf=(bd.cf||0)+1;bgDone(bd,'retreat');return;}
 bd.ai-=dt;
 if(bd.ai<=0){bd.ai=.5;const awake=I.zs.some(z=>z.hp>0&&z.aw);bd.awT=awake?bd.awT+.5:0;
  for(const u of us){const L=ust(u);
   if(awake&&bd.awT<20){u.sq=null;u.path=[];continue;}
   const box=I.boxes.filter(b=>!b.done).sort((a,b)=>dist(u,a)-dist(u,b))[0];
   if(box){if(u.sq!==box){u.sq=box;u.path=iPath(I,u.x,u.y,box.x,box.y);}continue;}
   let t=null,bd2=1e9;for(const z of I.zs){if(z.hp<=0)continue;const d=dist(u,z);if(d<bd2){bd2=d;t=z;}}
   if(t){if(bd2<L.rg*.7&&iLos(I,u,t))u.path=[];else u.path=iPath(I,u.x,u.y,t.x,t.y);}}}
 iupdate(dt,bd);}
$('bcc').onclick=()=>startBuild('command');$('chire').onclick=cmdHire;$('cgo').onclick=cmdOut;$('crc').onclick=cmdBack;
