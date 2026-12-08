/* ==========================================================================
   update.js - The main simulation step update(dt): spawns, zombies, units, shooting, civilians, game end. Calls into most other modules.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
function update(dt){
 const ENT=[];PB=4;time+=dt;questTick(dt);rcd=Math.max(0,rcd-dt);msgT-=dt;rg+=dt;if(rg>=rInt()){rg=0;calls++;say('Radio: +1 backup call ready.');}
 foodT-=dt;if(foodT<=0){foodT=90;feed();}
 if(time>=nextH-60&&!intel){intel=true;scout();}
 if(time>=nextH-10&&!warned){warned=1;say('WARNING: massive horde arriving in 10 seconds!');msgT=6;sfx('alarm');}
 if(time>=nextH){horde();nextH+=180;warned=0;intel=false;}
 for(const p of P){if(p.path.length){const w=p.path[0];if(step(p,w.x,w.y,130,dt)<6)p.path.shift();
   for(const z of Z)if(z.hp>0&&Math.hypot(z.x-p.x,z.y-p.y)<20){z.hp=0;kills++;sfx('thud',p);}}
  else if(p.k==='c'){const q=campSpot();C.push({look:pickLook('civilian'),x:q.x,y:q.y,f:null,saved:true,dead:false,bite:0,h:0});saved++;sup++;say('A civilian arrived in the shelter. +1 supply.');sfx('radio');p.done=1;}
  else{const o=[[-12,0],[12,0]];for(let i=0;i<p.n;i++){const[ox,oy]=free(p.x+o[i][0],p.y,6)?o[i]:[0,0];U.push(mk(p.k,p.x+ox,p.y+oy));}p.done=1;say('Units deployed. Ready for orders.');sfx('radio');}}
 P=P.filter(p=>!p.done);
 zt-=dt;if(zt<=0&&Z.length<150&&!won){zt=Math.max(2.5,7-time/50);const p=randRoad(320);Z.push(zb(p.x,p.y));}
 for(const u of U){const L=ust(u);u.cd-=dt;
  if(u.task){const c=u.task;const team=c.tk?(Array.isArray(c.tk)?c.tk:[c.tk]):[];if(c.dead||c.saved||(c.f&&c.f!==u)||!team.includes(u)){const esc=!u.mis&&!c.dead&&!c.saved&&c.f&&c.f!==u&&team.includes(u);if(u.mis)u.mis.q++;u.task=null;if(esc){const sh=nearSh(u);u.path=path(u.x,u.y,sh.x,sh.y);}}else if(!u.carry&&!c.f&&dist(u,c)<18){u.carry=c;c.f=u;const sh=nearSh(u);u.path=path(u.x,u.y,sh.x,sh.y);u.task=null;}}
  if(u.carry&&u.carry.dead){u.carry=null;if(u.mis)u.mis.q++;}
  if(u.mis&&!u.task&&!u.carry)rescueNext(u);
  if(u.task&&!u.path.length&&dist(u,u.task)>=18){u.rp=(u.rp||0)-dt;if(u.rp<=0){u.rp=1;u.path=path(u.x,u.y,u.task.x,u.task.y);}}
  if(u.carry){const s=nearSh(u);if(dist(u,s)<s.r-12){const c=u.carry;c.saved=true;c.f=null;c.x=s.x+rnd(-s.r*.6,s.r*.6);c.y=s.y+rnd(-s.r*.6,s.r*.6);u.carry=null;u.path=[];c.tk=null;saved++;sup++;say('Civilian safe! +1 supply. Supplies: '+sup);}}
  modes(u,dt);
  if(u.path.length){const w=u.path[0],ox=u.x,oy=u.y,dd=step(u,w.x,w.y,L.sp,dt);if(dd<5)u.path.shift();
   else if(Math.hypot(u.x-ox,u.y-oy)<L.sp*dt*.2){u.sk=(u.sk||0)+dt;if(u.sk>.6&&dd<30){u.path.shift();u.sk=0;}else if(u.sk>1.4){const e=u.path[u.path.length-1];u.path=path(u.x,u.y,e.x,e.y);u.sk=0;}}else u.sk=0;}
  if(u.enter){const d=dist(u,u.enter.door);if(d<16)ENT.push(u);else if(!u.path.length){u.rp2=(u.rp2||0)-dt;if(u.rp2<=0){u.rp2=1;u.path=path(u.x,u.y,u.enter.door.x,u.enter.door.y);}}}
  if(u.auto&&u.cd<=0&&(ammo>0||u.k==='s')){let b=null,bd=L.rg;for(const z of Z){const d=dist(u,z);if(d<bd&&los(u,z)){bd=d;b=z}}
   if(dip==='war'){for(const v of SVS){if(v.hp<=0)continue;const d=dist(u,v);if(d<bd&&los(u,v)){bd=d;b=v}}
   for(const t of SVT){if(t.hp<=0)continue;const d=dist(u,t);if(d<bd&&los(u,t)){bd=d;b=t}}}
   if(b){u.cd=L.cd*(ammo>0?1:2);ammo=Math.max(0,ammo-.2);if(ammo<=0&&!dry){dry=true;say('OUT OF AMMO! Soldiers keep firing, but slower. Police stop. Buy ammo in BUILD.');msgT=7;sfx('alarm');}sfx(u.k=='s'?'rifle':'pistol',u);u.ang=Math.atan2(b.y-u.y,b.x-u.x);T.push({x1:u.x,y1:u.y,x2:b.x,y2:b.y,t:.08});if(Math.random()<.85){b.hp-=L.dm;if(b.hp<=0&&!b.vs){kills++;kxp(u);}}}}}
 if(ENT.length){const bd=ENT[0].enter;
  if(!bd||bd.done||bd.bg){for(const u of ENT)u.enter=null;}
  else{const grp=U.filter(u=>u.enter===bd&&u.hp>0&&!u.carry&&(ENT.includes(u)||dist(u,bd.door)<170)).sort((a,b)=>dist(a,bd.door)-dist(b,bd.door)).slice(0,6);
   for(const u of U)if(u.enter===bd&&!grp.includes(u)){u.enter=null;u.path=[];}
   enterInterior(bd,grp);return;}}
 for(const u of U){if(u.sp==='md'){for(const o of U)if(o!==u&&o.hp>0&&dist(o,u)<85)o.hp=Math.min(LIM[o.k].hp,o.hp+6*dt);}
  if(u.sp==='en'){for(const k in BAR){const b=BAR[k];if(b.hp<b.mx&&Math.hypot((k%GW)*CS+20-u.x,((k/GW)|0)*CS+20-u.y)<75)b.hp=Math.min(b.mx,b.hp+12*dt);}
   for(const f of F)if(isBF(f)&&f.hp<f.mx&&dist(f,u)<75)f.hp=Math.min(f.mx,f.hp+14*dt);}}
 Z=Z.filter(z=>z.hp>0);while(kills>=nk){nk+=30;sup++;say('30 zombies killed: +1 supply. Supplies: '+sup);}
 for(const c of C){if(c.saved||c.dead)continue;if(c.f){if(c.f.hp<=0)c.f=null;else if(dist(c,c.f)>24)step(c,c.f.x,c.f.y,80,dt);}}
 for(const c of C){if(c.saved||c.dead||c.f)continue;let fx=0,fy=0;for(const z of Z){if(z.hp<=0)continue;const d=dist(z,c);if(d<140){const w=(140-d)/140;fx+=(c.x-z.x)/(d||1)*w;fy+=(c.y-z.y)/(d||1)*w;}}
  const m=Math.hypot(fx,fy);if(m>.01){c.ang=Math.atan2(fy,fx);mv(c,fx/m*34*dt,fy/m*34*dt);}}
 for(const z of Z){let tg=null,bd=220;if(z.al>0)z.al-=dt;
  for(const u of U){const d=dist(z,u);if(d<bd){bd=d;tg=u}}
  for(const c of C){if(c.saved||c.dead)continue;const d=dist(z,c);if(d<bd){bd=d;tg=c}}
  if(!z.h)for(const v of SVS){if(v.hp<=0)continue;const d=dist(z,v);if(d<bd){bd=d;tg=v}}
  for(const f of F){if(!isBF(f)||f.hp<=0)continue;const d=dist(z,f);if(d<bd){bd=d;tg=f}}
  if(z.ty==='m'&&tg){z.sc=(z.sc||0)-dt;if(z.sc<=0){z.sc=7;scream(z);}}
  if(z.ty==='p'&&tg&&tg.k&&bd<165&&los(z,tg)){z.cd=(z.cd||0)-dt;z.ang=Math.atan2(tg.y-z.y,tg.x-z.x);if(z.cd<=0){z.cd=1.8;tg.hp-=isBF(tg)?12:7;T.push({x1:z.x,y1:z.y,x2:tg.x,y2:tg.y,t:.18,c:'#9f3'});sfx('thud',z);}}
  else if(tg){if(bd>(isBF(tg)?32:16)){zgo(z,tg.x,tg.y,40*zsp(z),dt);}else if(tg.k)tg.hp-=(isBF(tg)?3:10)*dt;else{tg.bite+=dt;if(tg.bite>1.5){tg.dead=true;Z.push(zb(tg.x,tg.y,false));say('A civilian was infected!');}}}
  else if(z.h&&hordeMove(z,dt)){}else if(z.sg&&sgMove(z,dt)){}else if(z.al>0&&alertMove(z,dt)){}else{z.t-=dt;if(z.t<=0){z.t=rnd(1,3);z.a=rnd(0,6.28);}z.ang=z.a;const wx=Math.cos(z.a)*14*dt,wy=Math.sin(z.a)*14*dt;if(free(z.x+wx*7,z.y+wy*7))mv(z,wx,wy);else z.t=0;}
   }
  separate(Z,zRad,dt);separate(Z,zRad,dt);separate(U,uRad,dt);
  vTick(dt);facilityTick(dt);cmdTick(dt);Z=Z.filter(z=>z.hp>0);
  shelterCheck(dt);safetyTick(dt);jobsTick(dt);civTick(dt);bgSquads(dt);
 for(const u of U)if(u.hp<=0){if(u.mis){if(u.task||u.carry)u.mis.q++;u.mis.m--;u.mis=null;}if(u.carry)u.carry.f=null;u.carry=null;u.task=null;}
 const before=U.length;U=U.filter(u=>u.hp>0);if(U.length<before){say('A unit has been lost!');gclean();}
 T=T.filter(t=>(t.t-=dt)>0);RG=RG.filter(r=>(r.t-=dt)>0);
 const ns=U.filter(u=>u.k=='s').length+P.filter(p=>p.k=='s').length+BD.reduce((a,b)=>a+b.in.filter(u=>u.k=='s').length,0);
 if(!ns)return fin(false);
 checkWin();}
function fin(m){over=true;$('ec').style.display='none';$('et').textContent=m||'All soldiers lost';
 $('ed').textContent='Civilians saved: '+saved+' | Zombies killed: '+kills+' | Time: '+Math.round(time)+'s | Difficulty: '+DN[DIFF];$('end').style.display='flex';}
