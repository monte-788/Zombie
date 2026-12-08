/* ==========================================================================
   safety.js - Safety/stress system, the three stat bars (safety, food, soldiers) and unit separation (no stacking).
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
/* ================= SAFETY, STAT BARS, SEPARATION ================= */
let SAF=100,saf0=false,beepT=0;
const stressF=()=>SAF<50?.5:1;
function safetyTick(dt){let n=0;for(const z of Z)if(z.hp>0&&inBase(z))n++;
 if(n)SAF=Math.max(0,SAF-(2+1.5*Math.min(n,8))*dt);else SAF=Math.min(100,SAF+1.5*dt);
 if(SAF<50&&!saf0){saf0=true;say('Safety is low! Civilians are stressed and work 50% slower.');msgT=6;sfx('alarm');}
 else if(saf0&&SAF>=58){saf0=false;say('The shelter feels safe again. Civilians work normally.');}}
const SBC={},hsl=(c,l=44)=>'hsl('+Math.round(120*Math.max(0,Math.min(1,c)))+',72%,'+l+'%)';
function sbSet(id,pc,txt,col,fl){const c=SBC[id]||(SBC[id]={}),f=$('bar_'+id+'_f'),t=$('bar_'+id+'_t'),b=$('bar_'+id);
 const w=Math.round(Math.max(0,Math.min(1,pc))*100)+'%';if(c.w!==w){c.w=w;f.style.width=w;}
 if(c.c!==col){c.c=col;f.style.backgroundColor=col;}
 if(c.t!==txt){c.t=txt;t.textContent=txt;}
 const fk=fl?fl.toFixed(2):'';if(c.f!==fk){c.f=fk;if(fl){b.style.setProperty('--fd',fk+'s');b.classList.add('flash');}else b.classList.remove('flash');}}
function statBars(){
 // 1) safety
 sbSet('saf',SAF/100,'SAFETY '+Math.round(SAF)+'%'+(SAF<50?' · STRESSED':''),hsl(Math.min(1,SAF/100*1.15)),SAF<50?.9-.65*(1-SAF/50):0);
 // 2) food: is there enough for the time being?
 const need=Math.ceil(saved/4),r=need?Math.floor(sup/need):9;let ft,fp,fc,ff=0;
 if(!need){ft='FOOD · nobody to feed yet';fp=1;fc='hsl(120,60%,36%)';}
 else if(r<1){ft='FOOD · NOT ENOUGH ('+sup+'/'+need+')';fp=.12;fc='hsl(0,72%,44%)';ff=.4;}
 else{ft='FOOD · '+(r>=2?'Enough':'LOW')+' for '+fm(foodT+(r-1)*90);fp=Math.min(1,r/4);fc=r>=3?'hsl(120,60%,36%)':r===2?'hsl(70,65%,40%)':'hsl(32,85%,46%)';ff=r<2?1:0;}
 sbSet('food',fp,ft,fc,ff);
 // 3) soldiers: health and numbers
 let n=0,hp=0;for(const u of U)if(u.k==='s'&&u.hp>0){n++;hp+=u.hp;}for(const b of BD)for(const u of b.in)if(u.k==='s'&&u.hp>0){n++;hp+=u.hp;}
 const c=n?hp/(n*LIM.s.hp)*Math.min(1,(n+1)/4):0;let fl=c<.8?.9-.65*(1-c)/.8:0;if(n===1)fl=Math.min(fl||1,.35);
 sbSet('sol',c,'SOLDIERS '+n+' · '+Math.round(c*100)+'%'+(n===1?' · LAST ONE!':n===0?' · NONE':''),hsl(c),n<=1?Math.max(.2,fl):fl);
 if(n===1&&!over&&!menuOpen&&!helpOpen()&&!dipOpen&&!winOpen){const now=performance.now();if(now-beepT>800){beepT=now;sfx('beep');}}
 cmdUI();}
const zRad=z=>z.kd==2&&!z.ty?10:z.big?8:7,uRad=()=>7;
function separate(arr,rf,dt){const n=arr.length;if(n<2)return;const G=new Map();
 for(let i=0;i<n;i++){const e=arr[i];e._i=i;if(e.hp<=0)continue;const k=(e.x/32|0)*1000+(e.y/32|0);let b=G.get(k);if(!b)G.set(k,b=[]);b.push(e);}
 const kf=Math.min(1,dt*28);
 for(let i=0;i<n;i++){const a=arr[i];if(a.hp<=0)continue;const cx=a.x/32|0,cy=a.y/32|0;
  for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const b=G.get((cx+ox)*1000+(cy+oy));if(!b)continue;
   for(const o of b){if(o._i<=i)continue;const dx=o.x-a.x,dy=o.y-a.y,r=rf(a)+rf(o),d2=dx*dx+dy*dy;if(d2>=r*r)continue;
    let d=Math.sqrt(d2),nx,ny;if(d<.01){const t=Math.random()*6.283;nx=Math.cos(t);ny=Math.sin(t);d=0;}else{nx=dx/d;ny=dy/d;}
    const p=(r-d)*.5*kf;mv(a,-nx*p,-ny*p);mv(o,nx*p,ny*p);}}}}
