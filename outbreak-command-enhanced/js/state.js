/* ==========================================================================
   state.js - Collision helpers, camera, global game state, unit limits (LIM/CAP), building costs, civilian jobs (farm, clinic, workshop, repair).
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
const PV=new Int16Array(GW*GH),PQ=new Int16Array(GW*GH);let BS=1,UI=1,HB=0,zf=1,zT=0,HS='',RS='',lastSfx=0,PB=4;
const TC={};function TX(id){return TC[id]||(TC[id]={set textContent(v){const e=$(id);if(e._t!==v){e._t=v;e.textContent=v;}}})}
const solid=(x,y)=>x<0||y<0||x>=WW||y>=WH||bl[(y/CS|0)*GW+(x/CS|0)];
const free=(x,y,r=6)=>!(solid(x-r,y-r)||solid(x+r,y-r)||solid(x-r,y+r)||solid(x+r,y+r));
const D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),rnd=(a,b)=>a+Math.random()*(b-a);
function spr(im,x,y,a,s){if(!im.complete||x<cam.x-40||y<cam.y-40||x>cam.x+innerWidth/cam.s+40||y>cam.y+innerHeight/cam.s+40)return;g.save();g.translate(x,y);g.rotate((a??1.5708)-1.5708);g.drawImage(im,-s/2,-s/2,s,s);g.restore();}
let cam={x:0,y:0,s:1},U,Z,C,S,F,P,T,calls,rcd,sup,saved,kills,time,zt,over,build,buildKind=null,msgT,msgS='',callK=null,fp=false,ct=0,order=null,form=0,uid=0,wave=0,nextH=180,warned=0,BAR={},wk=null,nk=30,used=0,rg=0,gid=0,gpend=null,pend=null,rq=1;
const CAP={s:10,p:8},LIM={s:{hp:70,sp:80,rg:230,dm:2,cd:.35,dl:12},p:{hp:40,sp:70,rg:150,dm:1,cd:.6,dl:7}};
const gm=u=>u.g?U.filter(v=>v.g==u.g):[u],rInt=()=>used>=8?600:(DIFF==='hard'?240:180),QL=[1,2,3,4,5,6,8,10];
const civilianCapacity=()=>S.length?40:0;
const civOk=c=>!c.saved&&!c.dead&&!c.f&&!(c.tk&&((Array.isArray(c.tk)?c.tk:[c.tk]).some(u=>U.includes(u))));
const COST={shelter:3,base:5,hospital:6,depot:4,tower:6,radio:4,command:8},COMMANDER_COST=20;
const BASE_X=WALLX*CS,inBase=e=>e.x>=0&&e.x<BASE_X-8,isBF=f=>f.k==='t'||f.k==='d'||f.k==='q';
const JOBS=[{id:'farm',n:'Farm',x0:50,y0:190,x1:270,y1:330,c:'#6f9a3c',d:'+1 supply / 75s each'},
 {id:'clinic',n:'Clinic',x0:50,y0:380,x1:270,y1:480,c:'#d8e8e8',d:'faster healing in base'},
 {id:'repair',n:'Repair',x0:50,y0:790,x1:270,y1:890,c:'#c9a24a',d:'fixes walls and towers'},
 {id:'work',n:'Workshop',x0:50,y0:950,x1:270,y1:1090,c:'#8aa0b8',d:'+0.25 ammo / s each'}];
const JMAX=8;let JN={farm:0,clinic:0,repair:0,work:0},JT=0;
const onPlot=(x,y,m=25)=>JOBS.some(j=>x>j.x0-m&&x<j.x1+m&&y>j.y0-m&&y<j.y1+m);
const jobCount=id=>C.reduce((n,c)=>n+(c.saved&&!c.dead&&c.job===id?1:0),0);
const idleCiv=()=>C.filter(c=>c.saved&&!c.dead&&!c.job);
function jobSpot(j){return{x:rnd(j.x0+16,j.x1-16),y:rnd(j.y0+22,j.y1-14)};}
function campSpot(){const s=S[0]||SHELTER;return{x:s.x+rnd(-65,65),y:s.y+rnd(-55,55)};}
function assignJob(id,d){const j=JOBS.find(q=>q.id===id);if(!j)return;
 if(d>0){const n=jobCount(id);if(n>=JMAX)return say(j.n+' is full ('+JMAX+').');const c=idleCiv()[0];if(!c)return say('No idle civilians. Rescue more.');c.job=id;Object.assign(c,jobSpot(j));c.ang=rnd(0,6.28);sfx('click');}
 else{const c=C.find(q=>q.saved&&!q.dead&&q.job===id);if(!c)return;c.job=null;Object.assign(c,campSpot());sfx('click');}
 jobsUI();}
function jobsUI(){if(!C)return;let idle=0;for(const j of JOBS){const n=jobCount(j.id);JN[j.id]=n;const e=$('jl_'+j.id);if(e){const t=j.n+' '+n+'/'+JMAX;if(e.textContent!==t)e.textContent=t;}}
 idle=idleCiv().length;const e=$('jidle');if(e){const t='Idle: '+idle;if(e.textContent!==t)e.textContent=t;}}
function jobsTick(dt){
 for(const j of JOBS)JN[j.id]=jobCount(j.id);
 const pl=id=>JOBS.find(q=>q.id===id);
 JT+=dt;
 if(JN.farm){farmT+=JN.farm*dt*stressF();if(farmT>=75){farmT-=75;sup++;const p=pl('farm');RG.push({x:(p.x0+p.x1)/2,y:(p.y0+p.y1)/2,t:1.2,c:'#9f3'});}}
 if(JN.work){ammo=Math.min(300,ammo+JN.work*.25*dt*stressF());}
 if(ammo>0)dry=false;
 if(JN.repair){let best=null,bp=1;for(const k in BAR){const b=BAR[k],p=b.hp/b.mx;if(p<bp){bp=p;best=b;}}
  for(const f of F){if(f.mx&&f.hp<f.mx){const p=f.hp/f.mx;if(p<bp){bp=p;best=f;}}}
  if(best)best.hp=Math.min(best.mx,best.hp+JN.repair*3*dt*stressF());}
 if(JT>=1){JT=0;jobsUI();}}
let farmT=0,civLock=false,radioT=120,civRdy=false;const MAXCIV=32,STARTCIV=5;let civT=0,won=false,winOpen=false,allMsg=false,cmpMsg=false;
function civTick(dt){let alive=0;for(const c of C)if(!c.dead)alive++;
 if(alive>=MAXCIV){civT=0;return;}
 civT+=dt;if(civT>=(alive<5?12:alive<10?60:120)){civT=0;const q=civRoad();C.push({look:pickLook('civilian'),x:q.x,y:q.y,f:null,saved:false,dead:false,bite:0,h:0});say('Radio: a new civilian has been spotted in the city.');msgT=5;sfx('radio');}}
