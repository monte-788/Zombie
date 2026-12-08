/* ==========================================================================
   placement.js - Build placement checks (gcheck) and the green/red ghost preview.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
/* ---------- placement preview ---------- */
let GP=null,GT=null,LPT='mouse';
const CF=()=>LPT==='mouse'?'':' Tap again to confirm.';
cv.addEventListener('pointermove',e=>{LPT=e.pointerType;if(e.pointerType==='mouse')GP={x:e.clientX,y:e.clientY};});
cv.addEventListener('pointerdown',e=>{LPT=e.pointerType;if(e.pointerType==='mouse')GP={x:e.clientX,y:e.clientY};});
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')GP=null;});
const inSV=(x,y)=>x>=1280&&x<1440&&y>=80&&y<240;
const los=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/10),ca=(a.y/CS|0)*GW+(a.x/CS|0),cb=(b.y/CS|0)*GW+(b.x/CS|0);for(let i=1;i<n;i++){const x=a.x+dx*i/n,y=a.y+dy*i/n,c=(y/CS|0)*GW+(x/CS|0);if(c!==ca&&c!==cb&&bl[c]&&!inSV(x,y))return false;}return true;};
function gcheck(x,y){
 if(wk){if(x<0||y<0||x>=WW||y>=WH)return null;const c=(y/CS|0)*GW+(x/CS|0),cx=(c%GW)*CS+20,cy=(c/GW|0)*CS+20;
  if(wk=='x'){const ok=!!(F.find(q=>q.cell===c)||BAR[c]);return{k:'c'+c,sh:'cell',x:cx,y:cy,ok,rm:1,msg:ok?'Remove':'Nothing to remove'};}
  const cost=wk=='w'?2:1;let m='';
  if(inSV(cx,cy))m='Survivors\' compound';else if(BAR[c])m='Already built here';else if(bl[c])m='Cannot build on a building';else if(c%GW>=GW-2&&(c/GW|0)>=GH-2)m='Keep the entry road clear';else if(sup<cost)m='Need '+cost+' supplies';else if([...U,...Z,...C,...P].some(e=>!e.saved&&!e.dead&&Math.hypot(e.x-cx,e.y-cy)<32))m='Something is in the way';
  return{k:'c'+c,sh:'cell',x:cx,y:cy,ok:!m,msg:m||(wk=='w'?'Wall':'Barricade')+' (-'+cost+')'};}
 if(!build)return null;
 if(buildKind==='base'){const s=S.filter(q=>q.type!=='base').sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0];
  if(!s||dist(s,{x,y})>Math.max(42,s.r*.65))return{k:'p',sh:'ring',x,y,r:100,ok:false,msg:'Tap a shelter to upgrade'};
  const m=sup<COST.base?'Need '+COST.base+' supplies':'';return{k:'s'+S.indexOf(s),sh:'ring',x:s.x,y:s.y,r:100,ok:!m,msg:m||'Upgrade to base (-'+COST.base+')'};}
 if(buildKind==='shelter'){const cost=S.length?COST.shelter:0;let m='';
  if(S.length>=4)m='Shelter limit reached';else if(sup<cost)m='Need '+cost+' supplies';else if(inSV(x,y)||!free(x,y,30)||S.some(s=>dist(s,{x,y})<140)||F.some(f=>dist(f,{x,y})<48))m='Needs a clear site away from others';
  return{k:'p',sh:'ring',x,y,r:65,ok:!m,msg:m||'Shelter (-'+cost+')'};}
 if(x<0||y<0||x>=WW||y>=WH)return null;
 const c=(y/CS|0)*GW+(x/CS|0),cx=(c%GW)*CS+20,cy=(c/GW|0)*CS+20,cost=COST[buildKind];let m='';
 if(buildKind==='command'&&F.some(f=>f.k==='q'))m='Command center already built';else if(cx>=WALLX*CS)m='Inside your base only';else if(inSV(cx,cy))m='Survivors\' compound';else if(!park(c%GW,c/GW|0))m='Use an open lot, not a road';else if(bl[c]||BAR[c]||!free(cx,cy,17))m='Choose an empty lot';else if(F.some(f=>dist(f,{x:cx,y:cy})<52)||S.some(s=>dist(s,{x:cx,y:cy})<45)||onPlot(cx,cy))m='Leave space around others';else if([...U,...Z,...C].some(e=>!e.saved&&!e.dead&&dist(e,{x:cx,y:cy})<25))m='Clear the area first';else if(sup<cost)m='Need '+cost+' supplies';
 return{k:'c'+c,sh:'fac',x:cx,y:cy,fk:buildKind,ok:!m,msg:m||buildKind[0].toUpperCase()+buildKind.slice(1)+' (-'+cost+')'};}
function confirmTap(x,y){const q=gcheck(x,y);if(!q)return false;const kind=wk||buildKind;
 if(GT&&GT.kind===kind&&GT.k===q.k&&(q.k!=='p'||dist(GT,{x,y})<40)){GT=null;return true;}
 GT={x,y,k:q.k,kind};say(q.ok?'Preview shown. Tap the same spot again to confirm.':q.msg);return false;}
function drawGhost(){if(!(wk||build)){GT=null;return;}
 const p=LPT==='mouse'?(GP?{x:GP.x/cam.s+cam.x,y:GP.y/cam.s+cam.y}:null):GT;if(!p)return;const q=gcheck(p.x,p.y);if(!q)return;
 const fill=q.rm?'rgba(255,170,60,.35)':q.ok?'rgba(80,220,120,.35)':'rgba(235,70,70,.35)',st=q.rm?'#ffb347':q.ok?'#7dff9a':'#ff6b6b';
 g.save();g.lineWidth=2;g.fillStyle=fill;g.strokeStyle=st;let ty;
 if(q.sh==='cell'){g.fillRect(q.x-20,q.y-20,40,40);g.setLineDash([5,3]);g.strokeRect(q.x-20,q.y-20,40,40);g.setLineDash([]);
  if(!q.rm&&q.ok){g.globalAlpha=.85;if(wk=='w'){g.fillStyle='#8d8f88';g.fillRect(q.x-18,q.y-9,36,18);g.strokeStyle='#4d504b';g.strokeRect(q.x-18,q.y-9,36,18);}else{g.strokeStyle='#d9b873';g.lineWidth=3;g.beginPath();g.moveTo(q.x-16,q.y+8);g.lineTo(q.x+16,q.y-8);g.moveTo(q.x-16,q.y-8);g.lineTo(q.x+16,q.y+8);g.stroke();}}
  ty=q.y-26;}
 else if(q.sh==='fac'){const col={hospital:'#d96a6a',depot:'#e2bc58',tower:'#8fb2c9',radio:'#9a7ad6',command:'#e2d36a'}[q.fk]||'#ccc';
  if(q.fk==='tower'){g.setLineDash([6,5]);g.beginPath();g.arc(q.x,q.y,220,0,7);g.stroke();g.setLineDash([]);g.fillStyle='rgba(143,178,201,.08)';g.fill();g.fillStyle=fill;}
  g.fillRect(q.x-20,q.y-20,40,40);g.setLineDash([5,3]);g.strokeRect(q.x-20,q.y-20,40,40);g.setLineDash([]);
  g.globalAlpha=q.ok?.9:.5;g.fillStyle=col;g.fillRect(q.x-14,q.y-14,28,28);g.fillStyle='#111';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText({hospital:'MED',depot:'SUP',tower:'TWR',radio:'RAD',command:'HQ'}[q.fk]||'',q.x,q.y+3);ty=q.y-26;}
 else{g.beginPath();g.arc(q.x,q.y,q.r,0,7);g.fill();g.setLineDash([6,4]);g.stroke();g.setLineDash([]);ty=q.y-q.r-8;}
 g.globalAlpha=1;g.textAlign='center';g.font='bold 11px sans-serif';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle=q.rm?'#ffd9a0':q.ok?'#caffd6':'#ffc2c2';g.strokeText(q.msg,q.x,ty);g.fillText(q.msg,q.x,ty);
 if(LPT!=='mouse'&&q.ok){g.font='10px sans-serif';g.fillStyle='#fff';g.strokeText('Tap again to confirm',q.x,ty-13);g.fillText('Tap again to confirm',q.x,ty-13);}
 g.restore();}
