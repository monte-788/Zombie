/* ==========================================================================
   core.js - Messages, buying towers/posts, build mode start, pathfinding (A*-style BFS), movement, resetting the game, unit and zombie factories (mk, zb), truck calls.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
function say(t){msgS=t;msgT=4;}
function buyTower(i){const t=TS[i];if(!t)return;if(t.bought)return say('Tower '+(i+1)+' is already standing.');if(sup<COST.tower)return say('Need '+COST.tower+' supplies for a tower.');
 sup-=COST.tower;t.bought=true;F.push({k:'t',x:t.x,y:t.y,cell:t.cy*GW+t.cx,slot:i,timer:0,cd:0,hp:1200,mx:1200});say('Watchtower '+(i+1)+' built.');sfx('thud',t);}
function stationPost(sel,p){const n=sel.length;sel.forEach((u,i)=>{clr(u);u.fl=null;u.mode='guard';u.auto=true;const a=i/n*6.283,r=n>1?Math.max(22,n*7):0;u.gp={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};u.path=path(u.x,u.y,u.gp.x,u.gp.y);});say('Units are holding the post.');}
function startBuild(kind){
 if(kind==='command'&&F.some(f=>f.k==='q')){build=false;buildKind=null;return say('You already have a command center.');}
 if(kind==='hospital'||kind==='depot'){build=false;buildKind=null;return say('Hospitals and supply depots can no longer be built.');}
 if(kind==='radio'){build=false;buildKind=null;return say('Radio towers are no longer needed. There are only 5 civilians, and a new one appears only when one dies.');}
 if(kind==='shelter'||kind==='base'){build=false;buildKind=null;return say('There is only one shelter: the whole base behind the wall.');}
 if(build&&buildKind===kind){build=false;buildKind=null;return;}
 if(kind==='shelter'&&S.length>=4){build=false;buildKind=null;return say('Shelter limit reached.');}
 if(kind==='base'&&!S.some(s=>s.type!=='base')){build=false;buildKind=null;return say('No shelter is available to upgrade.');}
 const cost=kind==='shelter'&&!S.length?0:COST[kind];
 if(sup<cost){build=false;buildKind=null;return say('Need '+cost+' supplies to build '+kind+'.');}
 build=true;buildKind=kind;callK=null;order=null;wk=null;
}
function rs(){cv.width=innerWidth;cv.height=innerHeight;UI=Math.max(1,Math.min(1.6,innerWidth/640,innerHeight/640));BS=innerWidth<700?Math.max(.6,innerWidth/700):UI;document.documentElement.style.setProperty('--ui',UI.toFixed(3));cam.s=BS*zf;setHB();}
addEventListener('resize',rs);
function path(sx,sy,tx,ty){
 const cl=(v,m)=>Math.max(0,Math.min(m-1,v));
 let s=cl(sy/CS|0,GH)*GW+cl(sx/CS|0,GW),t=cl(ty/CS|0,GH)*GW+cl(tx/CS|0,GW);
 if(bl[t]){let best=-1,bd=1e9;for(let i=0;i<bl.length;i++)if(!bl[i]){const d=Math.hypot(i%GW-t%GW,(i/GW|0)-(t/GW|0));if(d<bd){bd=d;best=i}}t=best;}
 const pv=PV.fill(-2);pv[s]=-1;const q=PQ;let qn=1;q[0]=s;
 for(let i=0;i<qn;i++){const c=q[i];if(c==t)break;const cx=c%GW,cy=c/GW|0;
  for(const[dx,dy]of D){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;
   if(pv[n]!=-2||bl[n])continue;if(dx&&dy&&(bl[cy*GW+nx]||bl[ny*GW+cx]))continue;pv[n]=c;q[qn++]=n;}}
 if(pv[t]==-2)return[];const p=[];for(let c=t;c!=s;c=pv[c])p.push({x:c%GW*CS+20,y:(c/GW|0)*CS+20});p.reverse();
 if(p.length&&free(tx,ty)&&(ty/CS|0)*GW+(tx/CS|0)==t)p[p.length-1]={x:tx,y:ty};return p;}
function mv(e,dx,dy){if(free(e.x+dx,e.y+dy))e.x+=dx,e.y+=dy;else if(free(e.x+dx,e.y))e.x+=dx;else if(free(e.x,e.y+dy))e.y+=dy;}
function step(e,tx,ty,sp,dt){const d=Math.hypot(tx-e.x,ty-e.y);if(d>1){e.ang=Math.atan2(ty-e.y,tx-e.x);mv(e,(tx-e.x)/d*sp*dt,(ty-e.y)/d*sp*dt);}return d;}
const nearSh=e=>(S.reduce((a,b)=>!a||dist(e,b)<dist(e,a)?b:a,null)||{x:SHELTER.x,y:SHELTER.y,r:0});
function civRoad(){let p;for(let i=0;i<60;i++){p=randRoad(260);if(dist(p,SV)>480)return p;}return p;}
function randRoad(minD,from){for(let i=0;i<200;i++){const x=rnd(10,WW-10),y=rnd(10,WH-10);
 if(x>WALLX*CS+60&&free(x,y,8)&&!park(x/CS|0,y/CS|0)&&S.every(s=>dist({x,y},s)>minD)&&dist({x,y},ENTRY)>150)return{x,y};}return{x:900,y:600};}
function reset(){
 genMap();
 U=[];Z=[];C=[];S=[{x:SHELTER.x,y:SHELTER.y,r:110,type:'shelter',c:0,cd:0,big:true}];F=[];P=[];T=[];calls=1;used=0;rg=0;gpend=null;pend=null;rcd=0;sup=0;saved=0;civLock=false;radioT=120;civRdy=false;civT=0;won=false;winOpen=false;allMsg=false;cmpMsg=false;INT=null;document.body.classList.remove('inside');kills=0;time=0;zt=3;over=false;build=false;buildKind=null;msgT=0;callK=null;fp=true;ct=5;order=null;uid=0;for(let i=0;i<bl.length;i++)bl[i]=base[i];BAR={};JN={farm:0,clinic:0,repair:0,work:0};farmT=0;wave=0;nextH=180;warned=0;wk=null;nk=30;questReset();initSurv();cmdReset();SAF=100;saf0=false;ammo=100;dry=false;foodT=90;intel=false;RG=[];hSide=3;
 for(let i=0;i<3;i++)U.push(mk('s',250,570+i*30));
 for(let i=0;i<STARTCIV;i++){const p=civRoad();C.push({look:pickLook('civilian'),x:p.x,y:p.y,f:null,saved:false,dead:false,bite:0,h:rnd(0,6)});}
 for(let i=0;i<30;i++){const p=randRoad(380);Z.push(zb(p.x,p.y));}
 cam.x=300-innerWidth/cam.s/2;cam.y=600-innerHeight/cam.s/2;clampCam();$('end').style.display='none';$('ec').style.display='none';
 say('You start with 0 supplies. Saving civilians and killing zombies earns them. Then buy your two watchtowers and hold the gap.');}
const mk=(k,x,y)=>({look:k==='m'?0:pickLook(k==='s'?'soldier':'police'),k,x,y,hp:LIM[k].hp,path:[],auto:true,cd:0,sel:false,task:null,carry:null,id:++uid,mode:null,rt:0,g:null,mis:null});
const zTy=()=>{const w=Math.max(wave,Math.floor(time/180)),r=Math.random();if(w>=1&&r<.12)return'r';if(w>=2&&r>=.12&&r<.22)return'p';if(w>=3&&r>=.22&&r<.28)return'm';return null;};
let DIFF='easy';const hpMod=h=>DIFF==='hard'?h*4:DIFF==='medium'?h*3:h*2,ZH=()=>hpMod(5);
const zb=(x,y,b)=>{const r=b===false?1:Math.random(),ty=b===false?null:zTy();let kd=r<.10?2:r<.25?1:0;if(ty)kd=0;return{look:pickLook('zombie'),x,y,hp:hpMod(ty==='r'?2:ty?4:[3,6,9][kd]),big:kd==1,kd,ty,a:rnd(0,6.28),t:0};};
const cnt=k=>U.filter(u=>u.k==k).length+P.filter(p=>p.k==k).reduce((a,p)=>a+p.n,0);
function call(k){
 if(over)return;if(callK==k){callK=null;return;}
 if(calls<=0)return say('No radio calls left. Next one in '+fm(rInt()-rg)+'.');
 if(rcd>0)return say('Radio recharging...');
 if(cnt(k)>=CAP[k])return say('Maximum '+(k=='s'?'soldiers':'police')+' reached ('+CAP[k]+').');
 callK=k;build=false;buildKind=null;order=null;wk=null;}
function dispatch(k,x,y){
 const p=path(ENTRY.x,ENTRY.y,x,y);if(!p.length)return say('No road route to that spot.');
 const n=Math.min(2,CAP[k]-cnt(k)),e=p[p.length-1];calls--;used++;rcd=4;callK=null;
 P.push({k,x:ENTRY.x,y:ENTRY.y,path:p,tx:e.x,ty:e.y,n,ang:0});sfx('radio');
 say((k=='s'?'Soldier truck':'Police car')+' dispatched with '+n+' unit'+(n>1?'s':'')+'.'+(used==8?' Radio is worn out: one call every 10 min from now on.':''));}
