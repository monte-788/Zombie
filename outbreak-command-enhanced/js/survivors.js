/* ==========================================================================
   survivors.js - The hostile survivors compound: towers, siege zombies, enter-building orders.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
/* ---------- survivors' compound (far north-east) ---------- */
const SV={x:1360,y:160};let SVS=[],SVT=[],vTold=false,vHot=false,dip=null,dipOpen=false,giftT=120,looted=false,ammo=100,dry=false,foodT=90,intel=false,hSide=0,RG=[];
function ringSV(){for(let cy=2;cy<=5;cy++)for(let cx=32;cx<=35;cx++){const ring=cx==32||cx==35||cy==2||cy==5,gate=cy==5&&(cx==33||cx==34);if(ring&&!gate){bl[cy*GW+cx]=true;base[cy*GW+cx]=true;}}}
const SVC=document.createElement('canvas');SVC.width=160;SVC.height=160;
(function(){const c=SVC.getContext('2d');
 c.fillStyle='#5d5f55';c.fillRect(0,0,160,160);
 for(let i=0;i<70;i++){c.fillStyle=noise(i,3)>.5?'#6a6c60':'#50524a';c.fillRect(noise(i,1)*156,noise(i,2)*156,3+noise(i,4)*6,2+noise(i,5)*4);}
 c.fillStyle='#2f3431';c.fillRect(0,0,160,40);c.fillRect(0,0,40,160);c.fillRect(120,0,40,160);c.fillRect(0,120,40,40);c.fillRect(120,120,40,40);
 c.fillStyle='#454c47';c.fillRect(3,3,154,34);c.fillRect(3,3,34,154);c.fillRect(123,3,34,154);c.fillRect(3,123,34,34);c.fillRect(123,123,34,34);
 c.strokeStyle='#1b1e1c';c.lineWidth=2;c.strokeRect(1,1,158,158);
 c.fillStyle='#1b1e1c';for(let i=0;i<9;i++){c.fillRect(8+i*17,7,9,6);c.fillRect(8+i*17,147,i>=4&&i<=5?0:9,0);c.fillRect(7,8+i*17,6,9);c.fillRect(147,8+i*17,6,9);}
 c.fillStyle='#454c47';c.fillRect(40,120,80,40);c.fillStyle='#5d5f55';c.fillRect(40,120,80,40);
 for(let i=0;i<5;i++){c.fillStyle='#a58f5c';c.fillRect(42+i*0,124+i*7,10,6);c.fillRect(108,124+i*7,10,6);}
 c.fillStyle='rgba(255,200,60,.5)';c.fillRect(44,156,72,3);
 const tw=[[20,20],[140,20],[20,140],[140,140]];for(const[x,y]of tw){c.fillStyle='#262a27';c.fillRect(x-15,y-15,30,30);c.fillStyle='#c9822b';c.fillRect(x-11,y-11,22,22);c.fillStyle='#262a27';c.beginPath();c.arc(x,y,7,0,7);c.fill();c.fillStyle='#e2b45d';c.beginPath();c.arc(x,y,3,0,7);c.fill();}
 c.fillStyle='#8a4b38';c.fillRect(46,56,28,13);c.fillStyle='#35607a';c.fillRect(88,86,28,13);c.fillStyle='#00000040';c.fillRect(46,66,28,3);c.fillRect(88,96,28,3);
 c.fillStyle='#2b2b27';c.beginPath();c.arc(84,62,5,0,7);c.fill();c.fillStyle='#ff9a3c';c.beginPath();c.arc(84,62,2.5,0,7);c.fill();
 c.strokeStyle='#ddd';c.lineWidth=2;c.beginPath();c.moveTo(80,47);c.lineTo(80,36);c.stroke();c.fillStyle='#ff9a3c';c.fillRect(80,36,10,6);})();
function initSurv(){vTold=false;vHot=false;dip='war';dipOpen=false;giftT=120;looted=false;siegeT=6;SVS=[];for(let i=0;i<6;i++)SVS.push({k:'v',x:SV.x-24+(i%3)*24,y:SV.y-6+(i/3|0)*26,tx:SV.x,ty:SV.y,hp:300,mx:300,vs:1,cd:rnd(0,.3),ang:rnd(0,6.28),w:rnd(0,3),rs:0,dead:0});
 SVT=[[1300,100],[1420,100],[1300,220],[1420,220]].map(([x,y])=>({x,y,hp:200,mx:200,vs:1,cd:rnd(0,.4),ang:0}));}
let siegeT=6;
function siege(dt){if(won||!SVS.some(v=>v.hp>0))return;siegeT-=dt;if(siegeT>0)return;siegeT=rnd(8,13);
 if(Z.length>=150||Z.filter(z=>dist(z,SV)<480).length>=5+Math.floor(time/90))return;
 const n=1+Math.min(5,Math.floor(time/100));
 for(let i=0;i<n;i++)for(let k=0;k<60;k++){const a=rnd(0,6.28),d=rnd(260,420),x=SV.x+Math.cos(a)*d,y=SV.y+Math.sin(a)*d;if(x<10||y<10||x>WW-10||y>WH-10)continue;if(free(x,y,8)&&!park(x/CS|0,y/CS|0)){const z=zb(x,y);z.sg=1;Z.push(z);break;}}}
function sgMove(z,dt){const gx=SV.x,gy=SV.y+66;if(dist(z,{x:gx,y:gy})<30){z.sg=0;return false;}zgo(z,gx,gy,40*zsp(z),dt);return true;}
function vTick(dt){siege(dt);
 if(dip==='ally'&&SVS.some(v=>v.hp>0)){giftT-=dt;if(giftT<=0){giftT=120;sup++;ammo=Math.min(300,ammo+30);dry=false;say('Allied survivors shared 1 supply and 30 ammo.');msgT=5;}}
 if(dip==='war'&&!looted&&!SVS.some(v=>v.hp>0)){looted=true;sup+=10;ammo=Math.min(300,ammo+150);dry=false;for(const t of SVT)t.hp=0;say('Compound taken! Loot: +10 supplies, +150 ammo.');msgT=8;sfx('radio');}
 if(!vTold&&time>12){vTold=true;say('Radio: a HOSTILE survivor compound holds the north-east. They shoot your units on sight. Destroy them and clear every building to win.');}
 for(const v of SVS){
  if(v.hp<=0){if(!v.dead){v.dead=1;say('A survivor has fallen.');}continue;}
  v.w-=dt;if(v.w<=0){v.w=rnd(2,5);v.tx=SV.x+rnd(-26,26);v.ty=SV.y+rnd(-26,32);}
  const d=Math.hypot(v.tx-v.x,v.ty-v.y);if(d>3){v.x+=(v.tx-v.x)/d*22*dt;v.y+=(v.ty-v.y)/d*22*dt;}
  v.cd-=dt;let b=null,bd=280;for(const z of Z){if(z.hp<=0)continue;const d2=dist(v,z);if(d2<bd&&los(v,z)){bd=d2;b=z;}}
  if(dip==='war'){for(const u of U){if(u.hp<=0)continue;const d2=dist(v,u);if(d2<bd&&los(v,u)){bd=d2;b=u;}}
  for(const f of F){if(f.k!=='t'||f.hp<=0)continue;const d2=dist(v,f);if(d2<bd&&los(v,f)){bd=d2;b=f;}}}
  if(b){v.ang=Math.atan2(b.y-v.y,b.x-v.x);if(v.cd<=0){v.cd=.28;sfx('rifle',v);T.push({x1:v.x,y1:v.y,x2:b.x,y2:b.y,t:.08});if(Math.random()<.95)b.hp-=b.k==='t'?1:b.k?1.5:3;if((b.k==='s'||b.k==='p')&&!vHot){vHot=true;say('The survivors are shooting at your units!');}}}
  else if(d>3)v.ang=Math.atan2(v.ty-v.y,v.tx-v.x);}
 for(const t of SVT){if(t.hp<=0)continue;t.cd-=dt;if(t.cd>0)continue;let b=null,bd=270;for(const z of Z){if(z.hp<=0)continue;const d=dist(t,z);if(d<bd&&los(t,z)){bd=d;b=z;}}
  if(dip==='war'){for(const u of U){if(u.hp<=0)continue;const d=dist(t,u);if(d<bd&&los(t,u)){bd=d;b=u;}}
  for(const f of F){if(f.k!=='t'||f.hp<=0)continue;const d=dist(t,f);if(d<bd&&los(t,f)){bd=d;b=f;}}}
  if(b){t.cd=.45;t.ang=Math.atan2(b.y-t.y,b.x-t.x);b.hp-=b.k==='t'?1:b.k?1.5:2.5;if((b.k==='s'||b.k==='p')&&!vHot){vHot=true;say('The survivors are shooting at your units!');}T.push({x1:t.x,y1:t.y,x2:b.x,y2:b.y,t:.1});}}}
function drawSVBase(){if(SV.x<cam.x-140||SV.x>cam.x+innerWidth/cam.s+140||SV.y<cam.y-160||SV.y>cam.y+innerHeight/cam.s+140)return;
 g.drawImage(SVC,SV.x-80,SV.y-80);
 g.fillStyle='#000';g.fillRect(SV.x-40,SV.y-97,80,13);g.fillStyle='#ffb347';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('SURVIVORS',SV.x,SV.y-87);g.textAlign='left';}
function drawSurv(){
 for(const t of SVT){if(t.hp<=0)continue;g.save();g.translate(t.x,t.y);g.rotate(t.ang);g.fillStyle='#111';g.fillRect(0,-2,15,4);g.restore();if(t.hp<t.mx){const pc=t.hp/t.mx;g.fillStyle='#000';g.fillRect(t.x-14,t.y-24,28,6);g.fillStyle=pc>.6?'#4f4':pc>.3?'#fc3':'#f33';g.fillRect(t.x-13,t.y-23,26*pc,4);}}
 for(const v of SVS){if(v.hp<=0)continue;spr(IM.sv,v.x,v.y,v.ang,30);
  if(v.hp<v.mx){const pc=v.hp/v.mx;g.fillStyle='#000';g.fillRect(v.x-14,v.y-26,28,6);g.fillStyle=pc>.6?'#4f4':pc>.3?'#fc3':'#f33';g.fillRect(v.x-13,v.y-25,26*pc,4);}}}
function bldAt(x,y){for(const bd of BD)if(x>=bd.x&&x<bd.x+bd.w&&y>=bd.y&&y<bd.y+bd.h)return bd;return null;}
function enterOrder(sel,bd){if(bd.done)return say(bd.name+' is already cleared.');
 if(bd.bg)return say('The commander\'s squad is already clearing the '+bd.name+'.');
 const us=sel.filter(u=>!u.carry&&u.k!=='m');if(!us.length)return say('Those units cannot go inside.');
 for(const u of us){clr(u);u.mode=null;u.fl=null;u.enter=bd;u.path=path(u.x,u.y,bd.door.x,bd.door.y);}
 say('Heading into the '+bd.name+' with '+us.length+' unit'+(us.length>1?'s':'')+'. The outside freezes while you are in there.');}
function bldOut(bd){for(const u of bd.in){u.x=bd.door.x+rnd(-9,9);u.y=bd.door.y+rnd(-9,9);if(!free(u.x,u.y))u.x=bd.door.x,u.y=bd.door.y;u.path=[];u.cd=0;U.push(u);}bd.in=[];}
