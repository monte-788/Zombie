/* ==========================================================================
   ui.js - Tutorial quests, HUD toggles, help window, keyboard controls, selection box.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
const QUESTS=[
 {t:'Call for backup',d:'Tap Truck on the quick bar'+K('1')+', then tap the map where the truck should go.',ok:()=>used>=1},
 {t:'Select a unit',d:'Tap one of your soldiers on the map, or tap All on the quick bar'+K('Space')+' to pick everyone.',ok:()=>U.some(u=>u.sel)},
 {t:'Give an order',d:'Tap Attack'+K('F')+' so units fight nearby zombies, or Guard'+K('G')+' and then tap the map.',ok:()=>U.some(u=>u.mode)},
 {t:'Rescue a civilian',d:'Tap Rescue'+K('E')+': two free soldiers fetch a civilian. You can also double-tap a civilian.',ok:()=>saved>=1,p:()=>'Saved '+saved+'/1'},
 {t:'Buy a watchtower',d:'Open BUILD and tap Buy tower, or tap an empty tower pad by the wall. Towers cover the gap.',ok:()=>TS.some(t=>t.bought)},
 {t:'Build a barricade',d:'Open the BUILD tab, tap Barricade'+K('B')+', then tap the map. Barricades slow zombies.',ok:()=>Object.keys(BAR).length>0},
 {t:'Build a facility',d:'Open BUILD and buy a watchtower. Saving civilians earns supplies.',ok:()=>F.length>0},
 {t:'Survive the first horde',d:'A huge horde attacks every 3 minutes. Send units to the green X posts by the towers, or set them to Guard or Attack.',ok:()=>wave>=1&&time>=nextH-120,p:()=>wave<1?'Horde in '+fm(nextH-time):'Hold out '+fm(nextH-120-time)}
];
let qi=0,qw=0,qm=0,qa=0;
function qEl(){return $('qst');}
function questShow(){const q=QUESTS[qi],e=qEl();qa=0;qm=12;qw=0;
 $('qn').textContent='QUEST '+(qi+1)+'/'+QUESTS.length;$('qp').textContent='';$('qt').textContent=q.t;$('qd').textContent=q.d;
 e.classList.remove('done','min');e.classList.add('show');sfx('radio');}
function questReset(){qi=0;questShow();}
function questTick(dt){const e=qEl();
 if(qi>=QUESTS.length){if(qw>0){qw-=dt;if(qw<=0)e.classList.remove('show');}return;}
 const q=QUESTS[qi];
 if(qw>0){qw-=dt;if(qw<=0){qi++;if(qi<QUESTS.length)questShow();else{$('qn').textContent='ALL QUESTS DONE';$('qp').textContent='';$('qt').textContent='You know the basics!';$('qd').textContent='Keep everyone alive and save as many civilians as you can.';e.classList.remove('min');e.classList.add('show','done');qw=7;sfx('radio');}}return;}
 qa+=dt;if(qm>0){qm-=dt;if(qm<=0)e.classList.add('min');}
 if(q.p){const t=q.p();if($('qp').textContent!==t)$('qp').textContent=t;}
 if(qa>2&&q.ok()){sup++;qw=3.5;$('qn').textContent='QUEST COMPLETE';$('qp').textContent='+1 supply';$('qt').textContent=q.t;$('qd').textContent='Nice work!';e.classList.remove('min');e.classList.add('show','done');sfx('radio');}}
qEl().onclick=()=>qEl().classList.toggle('min');
function setHB(){const b=Math.round($('top').getBoundingClientRect().bottom)+8;if(b!==HB){HB=b;document.documentElement.style.setProperty('--hb',b+'px');}}
$('hud').onclick=()=>{$('hud').classList.toggle('open');HS='';setHB();};
$('dots').onclick=e=>{e.stopPropagation();const on=$('dm').classList.toggle('show');$('dots').classList.toggle('on',on);rT=0;if(on)roster();};
cv.addEventListener('pointerdown',()=>{if($('dm').classList.contains('show')){$('dm').classList.remove('show');$('dots').classList.remove('on');}});
function helpOpen(){return $('help').classList.contains('show');}
function helpToggle(f){const h=$('help'),on=f===undefined?!h.classList.contains('show'):f;h.classList.toggle('show',on);}
$('hp').onclick=()=>helpToggle(true);$('hx').onclick=()=>helpToggle(false);$('help').onclick=e=>{if(e.target===$('help'))helpToggle(false);};
function selAll(){if(!U.length)return say('No units yet. Call backup first.');const all=U.every(u=>u.sel);U.forEach(u=>u.sel=!all);}
function needAny(){if(U.some(u=>u.sel))return true;if(!U.length){say('No units yet. Call backup first.');return false;}U.forEach(u=>u.sel=true);return true;}
function cancelAll(){const a=order||build||callK||wk||gpend;order=null;build=false;buildKind=null;callK=null;wk=null;gpend=null;if(a)say('Cancelled.');}
const QK={k1:()=>call('s'),k2:()=>call('p'),k3:selAll,k4:()=>{if(needAny())$('bk').onclick();},k5:()=>{if(needAny())$('bg').onclick();},k6:()=>$('bq').onclick(),k7:()=>$('br').onclick()};
for(const id in QK)$(id).onclick=()=>{if(!over)QK[id]();};
let armedPrev=false;
function qkUpdate(sel){const armed=!!(order||callK||build||wk);if(armed&&!armedPrev&&innerHeight<=520&&!$('radio').classList.contains('min'))$('mn').onclick();armedPrev=armed;
 const cd=rcd>0?' '+Math.ceil(rcd):'';TX('k1').textContent='Truck'+cd;TX('k2').textContent='Police'+cd;TX('k3').textContent=U.length&&U.every(u=>u.sel)?'None':'All';
 $('k1').classList.toggle('act',callK=='s');$('k2').classList.toggle('act',callK=='p');$('k1').classList.toggle('off',calls<=0&&callK!='s');$('k2').classList.toggle('off',calls<=0&&callK!='p');
 $('k4').classList.toggle('act',sel.length>0&&sel.every(u=>u.mode=='attack'));$('k5').classList.toggle('act',order=='guard');}
const KD=new Set(),KM={'1':QK.k1,'2':QK.k2,' ':selAll,'f':QK.k4,'g':QK.k5,'t':()=>{if(needAny())$('bt').onclick();},'r':QK.k7,'q':()=>defenceFormation(),'e':QK.k6,'b':()=>$('b1').onclick(),'Escape':cancelAll,'m':()=>$('mn').onclick(),'h':()=>helpToggle(),'?':()=>helpToggle(),'+':()=>setZoom(zf*1.2),'=':()=>setZoom(zf*1.2),'-':()=>setZoom(zf/1.2)};
addEventListener('keydown',e=>{if(menuOpen)return;if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.length>1?e.key:e.key.toLowerCase();aud();
 if(helpOpen()){if(k==='Escape'||k==='h'||k==='?'||k===' '||k==='Enter')helpToggle(false);e.preventDefault();return;}
 if(INT){if(k==='Escape'||k==='x'||k==='e')exitInterior();else if(k===' ')INT.bd.in.forEach(u=>u.sel=true);else if(k==='h'||k==='?')helpToggle();e.preventDefault();return;}
 if((k.length===1&&'wasd'.includes(k))||k.startsWith('Arrow')){KD.add(k);e.preventDefault();return;}
 const f=KM[k];if(f&&!over){e.preventDefault();f();}});
addEventListener('keyup',e=>{KD.delete(e.key.length>1?e.key:e.key.toLowerCase());});addEventListener('blur',()=>KD.clear());
function keyPan(dt){if(!KD.size)return;let dx=0,dy=0;if(KD.has('a')||KD.has('ArrowLeft'))dx--;if(KD.has('d')||KD.has('ArrowRight'))dx++;if(KD.has('w')||KD.has('ArrowUp'))dy--;if(KD.has('s')||KD.has('ArrowDown'))dy++;
 if(dx||dy){const sp=650*dt/cam.s;cam.x+=dx*sp;cam.y+=dy*sp;clampCam();}}
cv.addEventListener('wheel',e=>{e.preventDefault();setZoom(zf*(e.deltaY<0?1.12:1/1.12));},{passive:false});
cv.addEventListener('contextmenu',e=>{e.preventDefault();cancelAll();});
function sbDraw(){const x=Math.min(sb.x,sb.x2),y=Math.min(sb.y,sb.y2);$('sb').style.cssText='display:block;left:'+x+'px;top:'+y+'px;width:'+Math.abs(sb.x2-sb.x)+'px;height:'+Math.abs(sb.y2-sb.y)+'px';}
function sbEnd(){const b=sb;sb=null;$('sb').style.display='none';if(Math.abs(b.x2-b.x)<8&&Math.abs(b.y2-b.y)<8)return;
 const x1=Math.min(b.x,b.x2)/cam.s+cam.x,x2=Math.max(b.x,b.x2)/cam.s+cam.x,y1=Math.min(b.y,b.y2)/cam.s+cam.y,y2=Math.max(b.y,b.y2)/cam.s+cam.y;
 U.forEach(u=>u.sel=false);for(const u of U)if(u.x>=x1&&u.x<=x2&&u.y>=y1&&u.y<=y2)gm(u).forEach(v=>v.sel=true);
 const n=U.filter(u=>u.sel).length;say(n?n+' unit'+(n>1?'s':'')+' selected.':'No units in that box.');}
if(innerHeight<=520){$('radio').classList.add('min');$('mn').innerHTML='&#9652;';document.body.classList.add('rmin');}
try{if(!localStorage.getItem('oc_help')){helpToggle(true);localStorage.setItem('oc_help','1');}}catch(e){}
