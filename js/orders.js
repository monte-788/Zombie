/* ==========================================================================
   orders.js - Placing buildings/barricades, radio panel text (ui), the soldier roster, unit behaviour modes and movement orders.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
function placeConstruction(kind,x,y){
 if(kind==='base'){
  const s=S.filter(q=>q.type!=='base').sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0];
  if(!s||dist(s,{x,y})>Math.max(42,s.r*.65))return say('Tap an existing shelter to upgrade it.');
  if(sup<COST.base)return say('Need '+COST.base+' supplies to upgrade the shelter.');
  s.type='base';s.r=100;s.c=0;s.cd=0;sup-=COST.base;build=false;buildKind=null;
  say('Military base established. Its garrison attacks nearby zombies.');sfx('radio');return;
 }
 if(kind==='shelter'){
  if(S.length>=4)return say('Shelter limit reached.');
  const cost=S.length?COST.shelter:0;if(sup<cost)return say('Need '+cost+' supplies to build a shelter.');
  if(!free(x,y,30)||S.some(s=>dist(s,{x,y})<140)||F.some(f=>dist(f,{x,y})<48))return say('Choose a clear site away from other facilities.');
  S.push({x,y,r:65,c:0,type:'shelter',cd:0});sup-=cost;build=false;buildKind=null;
  say('Safe shelter established.');sfx('radio');return;
 }
 const c=(y/CS|0)*GW+(x/CS|0),cx=(c%GW)*CS+20,cy=(c/GW|0)*CS+20;
 if(cx>=WALLX*CS)return say('Facilities can only be built inside your base, left of the wall.');
 if(inSV(cx,cy))return say('That is the survivors\' compound.');
 if(!park(c%GW,c/GW|0))return say('Build facilities in an open lot, not on a road.');
 if(bl[c]||BAR[c]||!free(cx,cy,17))return say('Choose an empty lot for the facility.');
 if(F.some(f=>dist(f,{x:cx,y:cy})<52)||S.some(s=>dist(s,{x:cx,y:cy})<45)||onPlot(cx,cy))return say('Leave space around other facilities and the job areas.');
 if([...U,...Z,...C].some(e=>!e.saved&&!e.dead&&dist(e,{x:cx,y:cy})<25))return say('Clear the area before building.');
 if(kind==='command'&&F.some(f=>f.k==='q'))return say('You already have a command center.');
 const cost=COST[kind];if(sup<cost)return say('Need '+cost+' supplies to build a '+kind+'.');
 F.push({k:kind==='command'?'q':kind==='hospital'?'h':kind==='depot'?'d':kind==='radio'?'r':'t',x:cx,y:cy,cell:c,timer:kind==='depot'?180:120,cd:0,hp:kind==='depot'?300:kind==='command'?500:600,mx:kind==='depot'?300:kind==='command'?500:600});
 sup-=cost;bl[c]=true;build=false;buildKind=null;repathAll();
 say(kind==='command'?'Command center built. Open the CMD tab to hire a commander ('+COMMANDER_COST+' supplies).':kind==='hospital'?'Field hospital built. Nearby units will recover.':kind==='depot'?'Supply depot built. It delivers supplies over time.':kind==='radio'?'Radio tower built. It will bring in stranded civilians for you to rescue.':'Watchtower built. It automatically fires on nearby zombies.');
 sfx('thud',{x:cx,y:cy});
}
function placeBar(x,y){if(x<0||y<0||x>=WW||y>=WH)return;const c=(y/CS|0)*GW+(x/CS|0),cx=(c%GW)*CS+20,cy=(c/GW|0)*CS+20;
 if(wk=='x'){const f=F.find(q=>q.cell===c);if(f){F=F.filter(q=>q!==f);bl[c]=base[c];say('Facility removed.');repathAll();return;}if(!BAR[c])return say('Tap a wall, barricade, or facility to remove it.');delete BAR[c];bl[c]=base[c];say('Removed.');repathAll();return;}
 const cost=wk=='w'?2:1;
 if(inSV(cx,cy))return say('That is the survivors\' compound.');
 if(BAR[c])return say('Already built here.');if(bl[c])return say('Cannot build on a building.');
 if(c%GW>=GW-2&&(c/GW|0)>=GH-2)return say('Keep the entry road clear.');
 if(sup<cost)return say('Need '+cost+' supplies (rescue civilians and kill zombies to earn them).');
 if([...U,...Z,...C,...P].some(e=>!e.saved&&!e.dead&&Math.hypot(e.x-cx,e.y-cy)<32))return say('Something is in the way.');
 sup-=cost;BAR[c]={hp:wk=='w'?450:150,mx:wk=='w'?450:150,k:wk};bl[c]=true;repathAll();sfx('thud',{x:cx,y:cy});}
$('b1').onclick=()=>{wk=wk=='b'?null:'b';build=false;callK=null;order=null;};
$('b2').onclick=()=>{wk=wk=='w'?null:'w';build=false;callK=null;order=null;};
$('b3').onclick=()=>{wk=wk=='x'?null:'x';build=false;callK=null;order=null;};
const FN=['Free','Line','Circle','Follow'];
function ui(sel){qkUpdate(sel);TX('l1').textContent=(sel.length?sel.length+' SELECTED':'NO UNIT SELECTED')+' | '+CHN[ch]+' TAB';$('lcd').classList.toggle('al',msgT>0&&/HORDE|WARNING|infect|lost|contaminat/i.test(msgS));TX('bf').textContent='Form: '+FN[form];$('bg').classList.toggle('act',order=='guard');$('bt').classList.toggle('act',order=='patrol');
  $('bk').classList.toggle('act',sel.length>0&&sel.every(u=>u.mode=='attack'));$('bb').classList.toggle('act',build&&buildKind==='shelter');$('b6').classList.toggle('act',build&&buildKind==='tower');$('b1').classList.toggle('act',wk=='b');$('b2').classList.toggle('act',wk=='w');$('b3').classList.toggle('act',wk=='x');$('bp').classList.toggle('act',callK=='p');$('bs').classList.toggle('act',callK=='s');}
let rT=0;const CMT={def:'D',bk:'B',clr:'C',home:'H',resc:'R',rtn:'<'};function roster(){if(!$('dm').classList.contains('show'))return;const n=performance.now();if(n-rT<250)return;rT=n;
 const h=U.map(u=>{const pc=u.hp/LIM[u.k].hp,m=u.mode?u.mode[0].toUpperCase():(u.fl?'F':(u.mis||u.task||u.carry?'R':(u.cm?(CMT[u.cm.t]||''):'')));
  return '<div class="ch'+(pc<.35?' lo':'')+(u.sel?' on':'')+'" data-id="'+u.id+'"'+(u.g?' style="border-left:5px solid hsl('+(u.g*67%360)+',85%,60%)"':'')+'><span style="width:'+Math.round(pc*100)+'%;background:'+(pc>.6?'#3a7':pc>.3?'#ca3':'#c33')+'"></span><b>'+(u.k=='s'?'S':u.k=='m'?'CMD':'P')+(u.rk?'\u2605'.repeat(u.rk):'')+(u.sp?u.sp[0].toUpperCase():'')+(m?' '+m:'')+' '+Math.ceil(u.hp)+'</b></div>';}).join('');if(h!==RS){RS=h;$('ros').innerHTML=h;}}
$('ros').addEventListener('pointerdown',e=>{const c=e.target.closest('.ch');if(!c)return;e.stopPropagation();const u=U.find(u=>u.id==c.dataset.id);
 if(u){const on=!u.sel;gm(u).forEach(v=>v.sel=on);if(on){cam.x=u.x-innerWidth/cam.s/2;cam.y=u.y-innerHeight/cam.s/2;clampCam();}}});
function modes(u,dt){const mx=LIM[u.k].hp,L=ust(u);
 if(S.length&&inBase(u))u.hp=Math.min(mx,u.hp+(4+1.2*JN.clinic*stressF())*dt);
 if(u.carry){if(!u.path.length){const s=nearSh(u);u.path=path(u.x,u.y,s.x,s.y);}return;}u.rt-=dt;
 if(u.cm&&cmdUnit(u,dt))return;
 if(u.fl){const l=u.fl;if(l.hp<=0||!U.includes(l)){u.fl=null;return;}
  const a=l.ang??1.5708,fx=Math.cos(a),fy=Math.sin(a),tp={x:l.x-fx*u.fo[0]-fy*u.fo[1],y:l.y-fy*u.fo[0]+fx*u.fo[1]};
  if(dist(u,tp)>18&&u.rt<=0){u.rt=.5;u.path=path(u.x,u.y,tp.x,tp.y);}return;}
 if(u.mode=='retreat'){const s=nearSh(u);if(dist(u,s)<s.r-14){u.path=[];if(u.hp>=mx)u.mode=null;}else if(!u.path.length)u.path=path(u.x,u.y,s.x,s.y);return;}
 if(u.mode=='guard'){if(!u.path.length&&dist(u,u.gp)>28)u.path=path(u.x,u.y,u.gp.x,u.gp.y);return;}
 if(u.mode=='patrol'){if(!u.path.length){const q=u.pp.pts[u.pp.i];u.pp.i=(u.pp.i+1)%u.pp.pts.length;u.path=path(u.x,u.y,q.x,q.y);}return;}
 if(u.mode=='attack'){let b=null,bd=300;for(const z of Z){const d=dist(u,z);if(d<bd){bd=d;b=z}}
  if(dip==='war'){for(const v of SVS){if(v.hp<=0)continue;const d=dist(u,v);if(d<bd){bd=d;b=v}}
  for(const t of SVT){if(t.hp<=0)continue;const d=dist(u,t);if(d<bd){bd=d;b=t}}}
  if(b){if(bd>L.rg*.7){if(u.rt<=0||!u.path.length){u.rt=.4;u.path=path(u.x,u.y,b.x,b.y);}}else u.path=[];}}}
function moveSel(sel,x,y){const n=sel.length,f=FN[form];let cx=0,cy=0;sel.forEach(u=>{cx+=u.x;cy+=u.y});cx/=n;cy/=n;
 let ang=Math.atan2(y-cy,x-cx);if(n==1||Math.hypot(x-cx,y-cy)<30)ang=0;
 sel.forEach((u,i)=>{clr(u);u.mode=null;u.fl=null;let tx,ty;
  if(f=='Line'){const o=(i-(n-1)/2)*30;tx=x-Math.sin(ang)*o;ty=y+Math.cos(ang)*o;}
  else if(f=='Circle'){const r=n>1?Math.max(28,n*8):0,a=i/n*6.283;tx=x+Math.cos(a)*r;ty=y+Math.sin(a)*r;u.mode='guard';u.gp={x:tx,y:ty};u.auto=true;}
  else if(f=='Follow'){if(i==0){tx=x;ty=y;}else{u.fl=sel[0];const j=i-1;u.fo=[26*(1+(j>>1)),(j%2?1:-1)*20];tx=u.x;ty=u.y;}}
  else{tx=x+(i%3-1)*22;ty=y+(i/3|0)*22;}
  u.path=(u.fl?[]:path(u.x,u.y,tx,ty));});}
function setOrder(x,y){const sel=U.filter(u=>u.sel),o=order;order=null;if(!sel.length)return;
 sel.forEach((u,i)=>{clr(u);u.fl=null;u.path=[];u.auto=true;
  if(o=='guard'){const tx=x+(i%3-1)*26,ty=y+(i/3|0)*26;u.mode='guard';u.gp={x:tx,y:ty};u.path=path(u.x,u.y,tx,ty);}
  else{u.mode='patrol';const R=90;u.pp={i:i%4,pts:[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>({x:x+a*R,y:y+b*R}))};}});
 say(o=='guard'?'Guarding the selected location.':'Patrolling the selected area.');}
const needSel=()=>{if(U.some(u=>u.sel))return true;say('Select units first.');return false;};
$('bf').onclick=()=>{form=(form+1)%4;say('Formation: '+FN[form]+(form==2?' (units hold the ring and defend)':form==3?' (squad follows the first selected unit)':''));};
$('bg').onclick=()=>{if(!needSel())return;order=order=='guard'?null:'guard';build=false;callK=null;wk=null;};
$('bt').onclick=()=>{if(!needSel())return;order=order=='patrol'?null:'patrol';build=false;callK=null;wk=null;};
$('bk').onclick=()=>{if(!needSel())return;const s=U.filter(u=>u.sel),off=s.every(u=>u.mode=='attack');order=null;
 s.forEach(u=>{u.fl=null;clr(u);if(off){u.mode=null;u.path=[];}else{u.mode='attack';u.auto=true;}});say(off?'Attack mode off.':'Attack mode: engaging nearby zombies.');};
$('br').onclick=()=>{let s=U.filter(u=>u.sel);if(!s.length)s=U.filter(u=>u.hp/LIM[u.k].hp<.5);if(!s.length)return say('No endangered units.');order=null;
 s.forEach(u=>{u.mode='retreat';clr(u);u.fl=null;const h=nearSh(u);u.path=path(u.x,u.y,h.x,h.y);});say(s.length+' unit(s) retreating to a shelter to heal.');};


/* ---- Defence line: soldiers stand in a column in front of the shelter (east side, facing the gap) ----
   frontLine(list) gives every unit in `list` a guard post in that column (12 per column, extra columns behind).
   It does not touch u.cm - callers decide whether the Commander owns the unit. */
function frontLine(list){
 const n=list.length,cx=BASE_X-40,cy=SHELTER.y;
 list.forEach((u,i)=>{const col=i/12|0,row=i%12,m=Math.min(12,n-col*12);
  u.gp={x:cx-col*26,y:cy+(row-(m-1)/2)*24};u.mode='guard';u.auto=true;u.fl=null;u.enter=null;u.sel=false;
  u.path=path(u.x,u.y,u.gp.x,u.gp.y);});}
function defenceFormation(){
 if(INT)return;
 let l=U.filter(u=>u.sel&&(u.k==='s'||u.k==='p')&&u.hp>0&&!u.carry);
 if(!l.length)l=U.filter(u=>(u.k==='s'||u.k==='p')&&u.hp>0&&!u.carry&&u.hp>=LIM[u.k].hp*.5);
 if(!l.length){say('No soldiers available for a defence line.');return;}
 l.forEach(u=>{cmdFree(u);clr(u);});
 l.sort((a,b)=>a.y-b.y);frontLine(l);
 say('Defence formation! Soldiers are lining up in front of the shelter.');msgT=4;radioVoice('defence');}
$('bdf').onclick=()=>defenceFormation();
