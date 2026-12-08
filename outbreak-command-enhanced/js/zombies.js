/* ==========================================================================
   zombies.js - Zombie navigation (zgo, hordeMove) and horde spawning.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
function bump(z,dx,dy,dt){const d=Math.hypot(dx,dy)||1,c=((z.y+dy/d*15)/CS|0)*GW+((z.x+dx/d*15)/CS|0),b=BAR[c];
 if(b){b.hp-=6*dt*(z.kd==2&&!z.ty?4:1);if(b.hp<=0){delete BAR[c];bl[c]=false;say((b.k==='w'?'Wall':'Barricade')+' was breached!');sfx('thud',z);}return true;}return false;}
function zstuck(z,dt,sp){const m=Math.hypot(z.x-(z.lx??z.x),z.y-(z.ly??z.y));z.lx=z.x;z.ly=z.y;
 if(m<sp*dt*.25){z.sk=(z.sk||0)+dt;if(z.sk>.6){z.sk=0;z.rt=0;const a=Math.random()*6.283;mv(z,Math.cos(a)*10,Math.sin(a)*10);}}else z.sk=0;}
/* zombie navigation: straight line only when the way is clear, otherwise follow a road path; bash barricades only when no path exists */
function zgo(z,tx,ty,sp,dt){const d=Math.hypot(tx-z.x,ty-z.y);
 if(d<90&&los(z,{x:tx,y:ty})){z.pa=null;step(z,tx,ty,sp,dt);zstuck(z,dt,sp);return;}
 z.rt=(z.rt||0)-dt;const far=!z.pt||Math.abs(z.pt.x-tx)+Math.abs(z.pt.y-ty)>70;
 if((z.rt<=0||(far&&!(z.pa&&z.pa.length)))&&PB>0){PB--;z.rt=.9+Math.random()*.8;z.pt={x:tx,y:ty};z.pa=path(z.x,z.y,tx,ty);}
 if(z.pa&&z.pa.length){const w=z.pa[0];if(step(z,w.x,w.y,sp,dt)<8)z.pa.shift();}
 else if(!bump(z,tx-z.x,ty-z.y,dt))step(z,tx,ty,sp,dt);
 zstuck(z,dt,sp);}
function hordeMove(z,dt){const s=nearSh(z);if(dist(z,s)<14)return false;zgo(z,s.x,s.y,44*zsp(z),dt);return true;}
function horde(){wave++;const side=hSide,n=Math.min(16+wave*8,60);hSide=3;let c=0;
 for(let i=0;i<500&&c<n;i++){let x,y;if(side<2){x=rnd(10,WW-10);y=side?rnd(WH-70,WH-10):rnd(10,70);}else{y=rnd(10,WH-10);x=side==2?rnd(10,70):rnd(WW-70,WW-10);}
  if(free(x,y,8)&&!park(x/CS|0,y/CS|0)&&dist({x,y},ENTRY)>150&&dist({x,y},SV)>430){const z=zb(x,y);z.h=1;Z.push(z);c++;}}
 say('MASSIVE HORDE from the '+['north','south','west','east'][side]+'! '+c+' zombies are heading for your base.');msgT=7;sfx('horde');}
function repathAll(){for(const u of U)if(u.path.length){const e=u.path[u.path.length-1];u.path=path(u.x,u.y,e.x,e.y);}
 for(const p of P)if(p.path.length)p.path=path(p.x,p.y,p.tx,p.ty);}
