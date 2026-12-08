/* ==========================================================================
   render.js - Drawing the whole world every frame (draw) plus the top HUD text.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
function clampCam(){const vw=innerWidth/cam.s,vh=innerHeight/cam.s,M=220,cl=(v,lo,hi)=>hi<lo?(lo+hi)/2:Math.max(lo,Math.min(hi,v));cam.x=cl(cam.x,-M,WW-vw+M);cam.y=cl(cam.y,-M,WH-vh+M);}
function draw(){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 if(INT){drawInt();}else{
 g.fillStyle='#12151a';g.fillRect(0,0,cv.width,cv.height);g.save();g.scale(cam.s,cam.s);g.translate(-cam.x,-cam.y);
 g.drawImage(BG,0,0);drawBld();
 for(const k in BAR){const b=BAR[k],x=(k%GW)*CS,y=(k/GW|0)*CS,w=b.k=='w';
  g.fillStyle='#181d1d';g.fillRect(x+2,y+2,CS-4,CS-4);
  if(w){
   g.fillStyle='#777c73';g.fillRect(x+4,y+5,CS-8,CS-10);g.fillStyle='#a1a292';g.fillRect(x+5,y+6,CS-10,5);
   g.strokeStyle='#555a53';g.lineWidth=1;for(let i=0;i<3;i++){g.beginPath();g.moveTo(x+8+i*9,y+12);g.lineTo(x+8+i*9,y+CS-8);g.stroke();}
  }else{
   g.fillStyle='#795b3b';g.fillRect(x+4,y+4,CS-8,CS-8);g.fillStyle='#a27b4b';
   for(let i=0;i<3;i++)g.fillRect(x+5,y+7+i*10,CS-10,5);
   g.strokeStyle='#453727';g.lineWidth=2;g.beginPath();g.moveTo(x+7,y+7);g.lineTo(x+CS-7,y+CS-7);g.moveTo(x+CS-7,y+7);g.lineTo(x+7,y+CS-7);g.stroke();
  }
  if(b.hp<b.mx){g.fillStyle='#000';g.fillRect(x+4,y-3,CS-8,4);g.fillStyle='#e55';g.fillRect(x+5,y-2,(CS-10)*b.hp/b.mx,2);}}
 
 for(const f of F){
  const x=f.x,y=f.y;g.save();g.translate(x,y);
  if(f.k==='h'){
   g.fillStyle='#262b29';g.fillRect(-18,-17,36,34);g.fillStyle='#9b9b87';g.fillRect(-15,-15,30,28);g.fillStyle='#6b6d61';g.fillRect(-12,-12,24,22);
   g.fillStyle='#d7d1bd';g.fillRect(-8,-8,16,16);g.fillStyle='#b84538';g.fillRect(-3,-7,6,14);g.fillRect(-7,-3,14,6);
  }else if(f.k==='d'){
   g.fillStyle='#272a26';g.fillRect(-18,-17,36,34);g.fillStyle='#725737';g.fillRect(-15,-14,30,28);
   g.fillStyle='#98744a';g.fillRect(-12,-11,11,10);g.fillRect(2,-11,10,10);g.fillRect(-12,2,11,10);g.fillRect(2,2,10,10);
   g.strokeStyle='#c3a66b';g.lineWidth=1;g.strokeRect(-12,-11,11,10);g.strokeRect(2,-11,10,10);g.strokeRect(-12,2,11,10);g.strokeRect(2,2,10,10);
  }else if(f.k==='r'){
   g.fillStyle='#262b29';g.fillRect(-18,-17,36,34);g.fillStyle='#4a5a66';g.fillRect(-15,-15,30,28);g.fillStyle='#2f3b44';g.fillRect(-12,-12,24,22);
   g.strokeStyle='#c9d4da';g.lineWidth=2;g.beginPath();g.moveTo(-8,9);g.lineTo(0,-10);g.lineTo(8,9);g.moveTo(-5,3);g.lineTo(5,3);g.stroke();
   g.strokeStyle='#e2bc58';g.lineWidth=1.5;g.beginPath();g.arc(0,-10,5,-2.4,-.74);g.stroke();g.beginPath();g.arc(0,-10,9,-2.4,-.74);g.stroke();
   g.fillStyle=Math.floor(time*2)%2?'#e55':'#733';g.beginPath();g.arc(0,-10,2,0,7);g.fill();
  }else if(f.k==='q'){
   g.fillStyle='#1d222b';g.fillRect(-19,-18,38,36);g.fillStyle='#3d4a63';g.fillRect(-16,-15,32,30);g.fillStyle='#27324a';g.fillRect(-13,-12,26,10);
   g.fillStyle=CMD.on&&CMD.in?'#ffd866':'#4a5266';g.fillRect(-9,-10,6,6);g.fillRect(3,-10,6,6);
   g.fillStyle='#161a22';g.fillRect(-4,4,8,11);g.fillStyle='#ffd866';g.beginPath();for(let i=0;i<10;i++){const a=-1.5708+i*.6283,r=i%2?2.6:6;g.lineTo(Math.cos(a)*r,-4+Math.sin(a)*r);}g.closePath();g.fill();
   g.strokeStyle='#ddd';g.lineWidth=1.5;g.beginPath();g.moveTo(13,-15);g.lineTo(13,-26);g.stroke();g.fillStyle=CMD.on?'#4c8':'#a44';g.fillRect(13,-26,8,5);
  }else{
   g.fillStyle='#262b28';g.beginPath();g.arc(0,0,18,0,7);g.fill();g.fillStyle='#777b6d';g.beginPath();g.arc(0,0,14,0,7);g.fill();
   g.fillStyle='#424842';g.fillRect(-6,-6,12,12);g.strokeStyle='#c4b887';g.lineWidth=2;g.beginPath();g.moveTo(-15,0);g.lineTo(15,0);g.moveTo(0,-15);g.lineTo(0,15);g.stroke();
   g.fillStyle='#e2bc58';g.beginPath();g.arc(0,0,3,0,7);g.fill();
  }
  g.restore();if(isBF(f)&&f.hp<f.mx){const pc=f.hp/f.mx;g.fillStyle='#000';g.fillRect(x-14,y-26,28,6);g.fillStyle=pc>.6?'#4f4':pc>.3?'#fc3':'#f33';g.fillRect(x-13,y-25,26*pc,4);}
  g.fillStyle='#eee3c8';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText(f.k==='h'?'MED':f.k==='d'?'SUP':f.k==='r'?'RAD':f.k==='q'?'HQ':'TWR',x,y+25);g.textAlign='left';
 }
 for(const s of S){const c=s.c||0,bad=c>0;g.fillStyle=bad?'rgba(112,127,38,.18)':'rgba(42,95,138,.13)';g.strokeStyle=bad?(Math.floor(time*4)%2?'#9f3':'#fd3'):'#7cc4ff';g.lineWidth=3;g.fillRect(0,0,BASE_X,WH);g.setLineDash([14,8]);g.strokeRect(1.5,1.5,BASE_X-3,WH-3);g.setLineDash([]);
  if(bad){g.fillStyle='#000';g.fillRect(s.x-52,50,104,10);g.fillStyle='#9f3';g.fillRect(s.x-51,51,102*c/100,8);g.fillStyle='#cf6';g.font='bold 11px sans-serif';g.textAlign='center';g.fillText('SHELTER UNDER ATTACK',s.x,44);g.textAlign='left';}}
 for(const j of JOBS){const n=JN[j.id]||0;g.fillStyle='#000c';g.fillRect(j.x0+4,j.y0-16,j.x1-j.x0-8,15);g.fillStyle=j.c;g.font='bold 10px sans-serif';g.textAlign='center';g.fillText(j.n.toUpperCase()+'  '+n+'/'+JMAX,(j.x0+j.x1)/2,j.y0-5);g.textAlign='left';}
 drawSVBase();
 for(const c of C){if(c.dead)continue;spr(civImg(c),c.x,c.y,c.ang,26);
  if(c.bite>0){g.fillStyle='#c33';g.fillRect(c.x-7,c.y-17,14*c.bite/1.5,3);}}
 for(const z of Z){spr(zomImg(z),z.x,z.y,z.ang,z.ty==='r'?24:z.kd==2?40:z.big?38:28);
  if(z.ty||z.kd==2){const c=z.ty==='r'?'#ff5a3c':z.ty==='p'?'#9f3':z.ty==='m'?'#c8f':'#fa3';g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(z.x,z.y,z.kd==2?22:13,0,7);g.stroke();g.fillStyle=c;g.font='bold 9px sans-serif';g.fillText(z.ty==='r'?'R':z.ty==='p'?'S':z.ty==='m'?'!':'B',z.x-3,z.y-(z.kd==2?25:16));}}
 for(const p of P){g.strokeStyle='#ffd866';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.arc(p.tx,p.ty,14+Math.sin(time*6)*2,0,7);g.stroke();g.setLineDash([]);
  g.save();g.translate(p.x,p.y);g.rotate(p.ang);const s=p.k=='s';g.fillStyle='#000';g.fillRect(-20,-12,40,24);
  g.fillStyle=s?'#5d6b2e':p.k=='c'?'#d9a441':'#f4f4f4';g.fillRect(-18,-10,36,20);g.fillStyle=s?'#46521f':p.k=='c'?'#8a5a1a':'#2a4fb0';g.fillRect(-5,-10,12,20);g.fillStyle='#8fc4e8';g.fillRect(9,-8,6,16);
  if(!s){const on=Math.floor(time*6)%2;g.fillStyle=on?'#ff3b3b':'#3b6bff';g.fillRect(-3,-8,5,7);g.fillStyle=on?'#3b6bff':'#ff3b3b';g.fillRect(-3,1,5,7);}
  g.restore();}
 for(const r of RG){g.globalAlpha=Math.min(1,r.t);g.strokeStyle=r.c;g.lineWidth=3;g.beginPath();g.arc(r.x,r.y,10+(1.2-r.t)*140,0,7);g.stroke();}g.globalAlpha=1;
 g.lineWidth=2;for(const t of T){g.strokeStyle=t.c||'#ffe38a';g.beginPath();g.moveTo(t.x1,t.y1);g.lineTo(t.x2,t.y2);g.stroke();}
 for(const u of U){spr(unitImg(u),u.x,u.y,u.ang,32);if(u.k==='m'){g.strokeStyle='#ffd866';g.lineWidth=2;g.beginPath();g.arc(u.x,u.y,13,0,7);g.stroke();g.fillStyle='#ffd866';g.font='bold 11px sans-serif';g.fillText('\u2605',u.x-4,u.y-28);}
  if(u.sel){g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(u.x,u.y,16,0,7);g.stroke();}
  const pc=u.hp/LIM[u.k].hp;g.fillStyle='#000';g.fillRect(u.x-14,u.y-24,28,6);g.fillStyle=pc>.6?'#4f4':pc>.3?'#fc3':'#f33';g.fillRect(u.x-13,u.y-23,26*pc,4);
  if(pc<.35){g.strokeStyle=Math.floor(time*5)%2?'#f33':'#fff';g.lineWidth=2.5;g.beginPath();g.arc(u.x,u.y,18,0,7);g.stroke();g.fillStyle='#f33';g.font='bold 13px sans-serif';g.fillText('!',u.x-3,u.y-28);}
  if(u.auto){g.fillStyle='#ffd866';g.fillRect(u.x-2,u.y+18,4,4);}
  if(u.rk){g.fillStyle='#ffd866';g.font='bold 9px sans-serif';g.fillText('\u2605'.repeat(u.rk),u.x-8,u.y+33);}
  if(u.sp){g.fillStyle=u.sp==='sn'?'#f66':u.sp==='md'?'#6f8':'#6cf';g.font='bold 9px sans-serif';g.fillText(u.sp==='sn'?'SN':u.sp==='md'?'MD':'EN',u.x-18,u.y-28);}
  if(u.g){g.fillStyle='hsl('+(u.g*67%360)+',85%,60%)';g.beginPath();g.arc(u.x-14,u.y+20,4,0,7);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke();}
  if(u===gpend){g.strokeStyle='#7cffb0';g.lineWidth=2;g.setLineDash([3,3]);g.beginPath();g.arc(u.x,u.y,21,0,7);g.stroke();g.setLineDash([]);}
  {const mc=u.mode?u.mode[0].toUpperCase():(u.mis||u.task||u.carry)?'R':(u.cm?(CMT[u.cm.t]||''):'');if(mc){g.fillStyle='#fff';g.font='bold 9px sans-serif';g.fillText(mc,u.x+5,u.y+26);}}
  if(u.fl){g.strokeStyle='#7cc4ff88';g.lineWidth=1;g.beginPath();g.moveTo(u.x,u.y);g.lineTo(u.fl.x,u.fl.y);g.stroke();}
  if(u.sel){g.strokeStyle='#ffd866aa';g.lineWidth=1.5;g.setLineDash([4,4]);if(u.mode=='guard'&&u.gp){g.beginPath();g.arc(u.gp.x,u.gp.y,12,0,7);g.stroke();}
   if(u.mode=='patrol'&&u.pp){g.beginPath();u.pp.pts.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();g.stroke();}g.setLineDash([]);}
  if(u.carry){g.strokeStyle='#f2d03b';g.lineWidth=1;g.beginPath();g.moveTo(u.x,u.y);g.lineTo(u.carry.x,u.carry.y);g.stroke();}}
 if(nextH-time<60){const a=.1+.08*Math.sin(time*5);g.fillStyle='rgba(255,40,30,'+a+')';if(hSide==0)g.fillRect(0,0,WW,70);else if(hSide==1)g.fillRect(0,WH-70,WW,70);else if(hSide==2)g.fillRect(0,0,70,WH);else g.fillRect(WW-70,0,70,WH);}
 drawSurv();drawGhost();
 g.restore();drawIntel();}
 const ns=U.filter(u=>u.k=='s').length,np=U.filter(u=>u.k=='p').length,left=C.filter(c=>!c.saved&&!c.dead).length;
 const bases=S.filter(s=>s.type==='base').length,hospitals=F.filter(f=>f.k==='h').length,depots=F.filter(f=>f.k==='d').length,towers=F.filter(f=>f.k==='t').length,radios=F.filter(f=>f.k==='r').length;
 const inb=P.map(p=>{let d=0,a={x:p.x,y:p.y};for(const w of p.path){d+=dist(a,w);a=w;}return(p.k=='s'?'Truck ':p.k=='c'?'Civ ':'Car ')+Math.ceil(d/130)+'s';}).join(' ');
 const hz=nextH-time,hi=(l,v,c)=>'<span class="hi'+(c?' '+c:'')+'"><i>'+l+'</i><b>'+v+'</b></span>';
const hs=hi('Supplies',sup)+hi('Ammo',Math.floor(ammo),ammo<25?'bad':'')+hi('Saved',saved+'/'+MAXCIV)+hi('Cleared',BD.filter(b=>b.done).length+'/'+BD.length,BD.every(b=>b.done)?'ok':'')+hi('Backup',calls>0?calls+' ready':'in '+fm(rInt()-rg),calls>0?'ok':'')+hi('Horde',fm(hz),hz<30?'bad':'')+(inb?hi('Inbound',inb):'')+'<span class="mr">'+($('hud').classList.contains('open')?'Less ▴':'More ▾')+'</span><div class="hd"><span>Soldiers '+ns+'/'+CAP.s+'</span><span>Police '+np+'/'+CAP.p+'</span><span>Civilians left '+left+'</span><span>Zombies '+Z.length+'</span><span>Towers '+towers+'</span><span>Radio towers '+radios+'</span><span>Rations -'+Math.ceil(saved/4)+' in '+fm(foodT)+'</span><span>Survivors: '+(SVS.some(v=>v.hp>0)?'hostile':'destroyed')+'</span></div>';
if(hs!==HS){HS=hs;$('hud').innerHTML=hs;setHB();}
 statBars();
 const nsel=U.reduce((a,u)=>a+(u.sel?1:0),0),idleHint=!U.length?'Call backup with Truck or Police, then tap the map.':nsel?'Tap the map to move '+nsel+' unit'+(nsel>1?'s':'')+'. Use Attack, Guard or Retreat.':'Tap a unit to select it, or press All. Drag to move the view.';
 TX('msg').textContent=msgT>0?msgS:'';
 TX('l2').textContent=msgT>0?msgS:(wk?(wk=='x'?'Tap a wall, barricade, or facility to remove it.'+CF():'Tap a cell to build ('+sup+' supplies).'+CF()):order?'Tap the map to set the '+order+' location':build?(buildKind==='base'?'Tap a shelter to upgrade it.'+CF():buildKind==='shelter'?'Tap an open lot to build a shelter.'+CF():'Tap an open lot to build a '+buildKind+'.'+CF()):callK?'Tap the map: where should the '+(callK=='s'?'soldier truck':'police car')+' go?':gpend?'Double tap another unit to group it with the marked one':idleHint);
 TX('bp').textContent=(callK=='p'?'Cancel call':'Call Police')+(rcd>0?' ('+Math.ceil(rcd)+')':'');TX('bs').textContent=(callK=='s'?'Cancel call':'Call Soldier')+(rcd>0?' ('+Math.ceil(rcd)+')':'');
 TX('bb').textContent=TS[0]&&TS[0].bought?'Tower 1 (built)':'Buy tower 1 ('+COST.tower+')';TX('b6').textContent=TS[1]&&TS[1].bought?'Tower 2 (built)':'Buy tower 2 ('+COST.tower+')';TX('bn').textContent='Qty: '+QL[rq];TX('bam').textContent='Ammo +'+(dip==='trade'?80:30)+' (1)';
 const sel=U.filter(u=>u.sel);TX('ba').textContent='Fire: '+(sel.length&&sel.every(u=>u.auto)?'ON':'OFF')+' ('+sel.length+')';ui(sel);roster();}
