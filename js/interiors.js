/* ==========================================================================
   interiors.js - Building interiors: generation, the interior combat/loot simulation (iupdate), drawing, win check.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
/* ---------- building interiors (the outside world is frozen while INT is set) ---------- */
let INT=null,IT=[],IPB=0;
const IC=32,IFLOOR={house:['#6e5a45','#79644d'],apt:['#5f6670','#69717c'],shop:['#7a7f86','#848a92'],wh:['#58554d','#625f56'],gas:['#4d5258','#565c63'],clinic:['#8fa4a8','#9bb0b4'],police:['#4e5a6e','#586579'],school:['#7c7458','#877e61'],office:['#59606b','#636b77'],mall:['#7a766f','#85817a']};
const iWall=(I,x,y)=>{const cx=Math.floor(x/IC),cy=Math.floor(y/IC);return cx<0||cy<0||cx>=I.w||cy>=I.h||I.s[cy*I.w+cx]===1;};
const iSolid=(I,x,y)=>{const cx=Math.floor(x/IC),cy=Math.floor(y/IC);return cx<0||cy<0||cx>=I.w||cy>=I.h||I.s[cy*I.w+cx]!==0;};
const iFree=(I,x,y,r=6)=>!(iSolid(I,x-r,y-r)||iSolid(I,x+r,y-r)||iSolid(I,x-r,y+r)||iSolid(I,x+r,y+r));
function iStep(I,e,tx,ty,sp,dt){const d=Math.hypot(tx-e.x,ty-e.y);if(d>1){e.ang=Math.atan2(ty-e.y,tx-e.x);const dx=(tx-e.x)/d*sp*dt,dy=(ty-e.y)/d*sp*dt;if(iFree(I,e.x+dx,e.y+dy)){e.x+=dx;e.y+=dy;}else if(iFree(I,e.x+dx,e.y))e.x+=dx;else if(iFree(I,e.x,e.y+dy))e.y+=dy;}return d;}
function iLos(I,a,b){const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/8);for(let i=1;i<n;i++)if(iWall(I,a.x+dx*i/n,a.y+dy*i/n))return false;return true;}
function iPath(I,sx,sy,tx,ty){const w=I.w,h=I.h,cl=(v,m)=>Math.max(0,Math.min(m-1,v));
 const s0=cl(Math.floor(sy/IC),h)*w+cl(Math.floor(sx/IC),w);let t=cl(Math.floor(ty/IC),h)*w+cl(Math.floor(tx/IC),w);
 if(I.s[t]){let best=-1,bd=1e9;for(let i=0;i<I.s.length;i++)if(!I.s[i]){const d=Math.hypot(i%w-t%w,(i/w|0)-(t/w|0));if(d<bd){bd=d;best=i;}}if(best<0)return[];t=best;}
 const pv=new Int16Array(w*h).fill(-2);pv[s0]=-1;const q=[s0];
 for(let i=0;i<q.length;i++){const c=q[i];if(c===t)break;const cx=c%w,cy=(c/w)|0;
  for(const[dx,dy]of D){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const n=ny*w+nx;if(pv[n]!==-2||I.s[n])continue;if(dx&&dy&&(I.s[cy*w+nx]||I.s[ny*w+cx]))continue;pv[n]=c;q.push(n);}}
 if(pv[t]===-2)return[];const p=[];for(let c=t;c!==s0;c=pv[c])p.push({x:(c%w)*IC+IC/2,y:((c/w)|0)*IC+IC/2});p.reverse();
 if(p.length&&iFree(I,tx,ty)&&Math.floor(ty/IC)*w+Math.floor(tx/IC)===t)p[p.length-1]={x:tx,y:ty};return p;}
function iReach(I,s0){const w=I.w,h=I.h,seen=new Uint8Array(w*h),q=[s0];seen[s0]=1;let n=0;
 while(q.length){const c=q.pop();n++;const x=c%w,y=(c/w)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const m=ny*w+nx;if(seen[m]||I.s[m])continue;seen[m]=1;q.push(m);}}return n;}
function genInterior(bd){
 let rn=0;const rr=()=>noise(bd.seed+(++rn)*13.1,rn*2.3,9.1);
 const d=BT[bd.t],w=Math.max(14,Math.min(30,bd.cw*5+4)),h=Math.max(11,Math.min(20,bd.ch*4+6));
 const I={w,h,s:new Uint8Array(w*h),zs:[],boxes:[]};
 for(let x=0;x<w;x++){I.s[x]=1;I.s[(h-1)*w+x]=1;}for(let y=0;y<h;y++){I.s[y*w]=1;I.s[y*w+w-1]=1;}
 const dx=Math.floor(w/2);I.s[(h-1)*w+dx]=0;I.dx=dx;I.door={x:(dx+.5)*IC,y:(h-.5)*IC};I.spawn={x:(dx+.5)*IC,y:(h-2.5)*IC};
 const sc0=(h-3)*w+dx,vc=w>=22?2:w>=16?1:0;
 for(let k=1;k<=vc;k++){const px=Math.round(w*k/(vc+1)),g1=2+Math.floor(rr()*(h-7));for(let y=1;y<h-2;y++){if(y>=g1&&y<g1+2)continue;I.s[y*w+px]=1;}}
 if(h>=14){const py=Math.round(h*.42),gx=2+Math.floor(rr()*(w-6));for(let x=1;x<w-1;x++){if(x>=gx&&x<gx+2)continue;if(I.s[py*w+x]===0)I.s[py*w+x]=1;}}
 const openCount=()=>{let n=0;for(let i=0;i<I.s.length;i++)if(!I.s[i])n++;return n;};
 for(let guard=0;guard<80;guard++){const tot=openCount(),r=iReach(I,sc0);if(r>=tot)break;
  const seen=new Uint8Array(w*h),q=[sc0];seen[sc0]=1;while(q.length){const c=q.pop(),x=c%w,y=(c/w)|0;for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+ax,ny=y+ay;if(nx<0||ny<0||nx>=w||ny>=h)continue;const m=ny*w+nx;if(seen[m]||I.s[m])continue;seen[m]=1;q.push(m);}}
  let carved=false;for(let y=1;y<h-1&&!carved;y++)for(let x=1;x<w-1&&!carved;x++){const c=y*w+x;if(I.s[c]!==1)continue;
   for(const[ax,ay]of[[1,0],[0,1]]){const a=(y-ay)*w+(x-ax),b=(y+ay)*w+(x+ax);if(!I.s[a]&&!I.s[b]&&seen[a]!==seen[b]){I.s[c]=0;carved=true;break;}}}
  if(!carved)break;}
 const place=(cx,cy,v)=>{const i=cy*w+cx;if(I.s[i])return false;if(Math.abs(cx-dx)<=1&&cy>=h-3)return false;I.s[i]=v;if(iReach(I,sc0)!==openCount()){I.s[i]=0;return false;}return true;};
 const nf=Math.round(w*h/20);for(let k=0,t=0;k<nf&&t<400;t++){const cx=1+Math.floor(rr()*(w-2)),cy=1+Math.floor(rr()*(h-2));if(place(cx,cy,2))k++;}
 const N=Math.max(2,Math.min(6,Math.round(bd.T/4)));
 for(let k=0,t=0;k<N&&t<600;t++){const cx=1+Math.floor(rr()*(w-2)),cy=1+Math.floor(rr()*(h-2));if(I.s[cy*w+cx])continue;
  if(Math.hypot((cx+.5)*IC-I.spawn.x,(cy+.5)*IC-I.spawn.y)<IC*4)continue;
  const nearWall=[[1,0],[-1,0],[0,1],[0,-1]].some(([ax,ay])=>I.s[(cy+ay)*w+cx+ax]===1);if(!nearWall)continue;
  if(place(cx,cy,3)){I.boxes.push({cx,cy,x:(cx+.5)*IC,y:(cy+.5)*IC,need:Math.max(2.5,bd.T/N*.55),prog:0,done:false,l:{s:0,a:0,med:0,call:0}});k++;}}
 if(!I.boxes.length){for(let i=0;i<I.s.length&&!I.boxes.length;i++){const cx=i%w,cy=(i/w)|0;if(cy>2&&place(cx,cy,3))I.boxes.push({cx,cy,x:(cx+.5)*IC,y:(cy+.5)*IC,need:3,prog:0,done:false,l:{s:0,a:0,med:0,call:0}});}}
 const ri=a=>Math.floor(rnd(a[0],a[1]+1)),B=I.boxes;
 if(B.length){let sp=ri(d.sup);while(sp-->0)B[Math.floor(Math.random()*B.length)].l.s++;
  const am=ri(d.am);if(am>0){const per=Math.floor(am/B.length);B.forEach(b=>b.l.a=per);B[Math.floor(Math.random()*B.length)].l.a+=am-per*B.length;}
  if(Math.random()<(d.med||0))B[Math.floor(Math.random()*B.length)].l.med=d.med>=1?60:40;
  if(Math.random()<(d.call||0))B[Math.floor(Math.random()*B.length)].l.call=1;}
 const n=bd.zin+Math.floor(time/300),cells=[];
 for(let min of[IC*6,IC*3,0]){cells.length=0;for(let i=0;i<I.s.length;i++){if(I.s[i])continue;const cx=i%w,cy=(i/w)|0;if(Math.hypot((cx+.5)*IC-I.spawn.x,(cy+.5)*IC-I.spawn.y)>min)cells.push(i);}if(cells.length>=n)break;}
 for(let i=cells.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
 for(let k=0;k<n&&cells.length;k++){const c=cells[k%cells.length],big=Math.random()<.15,mx=ZH()*(big?1.6:1);I.zs.push({look:pickLook('zombie'),x:(c%w+.5)*IC+rnd(-6,6),y:((c/w|0)+.5)*IC+rnd(-6,6),hp:mx,mx,big,aw:0,cd:0,pa:[],rt:0,ang:rnd(0,6.28),t:0,a:0});}
 return I;}
function enterInterior(bd,us){
 if(!us.length)return;if(!bd.I)bd.I=genInterior(bd);const I=bd.I;
 for(const u of us){const i=U.indexOf(u);if(i>=0)U.splice(i,1);}
 const sc0=Math.floor(I.spawn.y/IC)*I.w+I.dx,seen=new Set([sc0]),q=[sc0],spots=[];
 while(q.length&&spots.length<us.length){const c=q.shift();spots.push({x:(c%I.w+.5)*IC,y:((c/I.w|0)+.5)*IC});for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=c%I.w+ax,ny=(c/I.w|0)+ay;if(nx<0||ny<0||nx>=I.w||ny>=I.h)continue;const m=ny*I.w+nx;if(seen.has(m)||I.s[m])continue;seen.add(m);q.push(m);}}
 us.forEach((u,i)=>{const sp=spots[i]||spots[0];u.x=sp.x;u.y=sp.y;u.path=[];u.sel=true;u.enter=null;u.mode=null;u.fl=null;u.g=null;u.sq=null;u.task=null;u.cd=0;});
 bd.in=us;bd.seen=true;INT={bd,exitT:0,ox:0,oy:0,sc:1};IT=[];
 order=null;build=false;buildKind=null;callK=null;wk=null;gpend=null;
 document.body.classList.add('inside');
 const zl=I.zs.reduce((n,z)=>n+(z.hp>0?1:0),0);say('Inside the '+bd.name+': '+(zl?zl+' zombie'+(zl>1?'s':'')+' in here. ':'it looks quiet. ')+'Tap a crate to search it.');msgT=6;}
function exitInterior(){if(!INT)return;const bd=INT.bd;INT=null;document.body.classList.remove('inside');
 const n=bd.in.length;for(const u of bd.in){u.sq=null;u.sel=false;}bldOut(bd);
 cam.x=bd.door.x-innerWidth/cam.s/2;cam.y=bd.door.y-innerHeight/cam.s/2;clampCam();
 say(n?'Back outside with '+n+' unit'+(n>1?'s':'')+'.':'Nobody came out of the '+bd.name+'...');msgT=5;}
function openBox(b,us0,who){b.done=true;const l=b.l,parts=[];
 if(l.s>0){sup+=l.s;parts.push('+'+l.s+(l.s>1?' supplies':' supply'));}
 if(l.a>0){ammo=Math.min(300,ammo+l.a);dry=false;parts.push('+'+l.a+' ammo');}
 if(l.med){for(const u of (us0||INT.bd.in))u.hp=Math.min(LIM[u.k].hp,u.hp+l.med);parts.push('medkit (+'+l.med+' HP)');}
 if(l.call){calls++;parts.push('+1 backup call');}
 if(!parts.length)parts.push('nothing useful');say((who?who+' searched a crate: ':'Searched a crate: ')+parts.join(', ')+'.');msgT=5;if(!who)sfx('radio');}
function iupdate(dt,B){const bg=!!B,bd=B||INT.bd,I=bd.I,us=bd.in;if(!bg)msgT-=dt;IPB=4;
 if(ammo>0)dry=false;
 for(const u of us){const L=ust(u);u.cd-=dt;
  if(u.sq&&!u.sq.done&&!u.path.length&&Math.hypot(u.sq.x-u.x,u.sq.y-u.y)>=IC*1.2){u.rp=(u.rp||0)-dt;if(u.rp<=0){u.rp=.6;u.path=iPath(I,u.x,u.y,u.sq.x,u.sq.y);}}
  if(u.path.length){const w=u.path[0];if(iStep(I,u,w.x,w.y,L.sp,dt)<5)u.path.shift();}
  if(u.auto&&u.cd<=0&&(ammo>0||u.k==='s')){let b=null,bd2=L.rg;for(const z of I.zs){if(z.hp<=0)continue;const d=dist(u,z);if(d<bd2&&iLos(I,u,z)){bd2=d;b=z;}}
   if(b){u.cd=L.cd*(ammo>0?1:2);ammo=Math.max(0,ammo-.2);if(ammo<=0&&!dry){dry=true;say('OUT OF AMMO! Soldiers keep firing, but slower. Police stop.');msgT=7;sfx('alarm');}
    if(!bg){sfx(u.k=='s'?'rifle':'pistol');IT.push({x1:u.x,y1:u.y,x2:b.x,y2:b.y,t:.08});}u.ang=Math.atan2(b.y-u.y,b.x-u.x);
    for(const z of I.zs)if(z.hp>0&&dist(z,u)<330)z.aw=1;
    if(Math.random()<.85){b.hp-=L.dm;if(b.hp<=0){kills++;kxp(u);}}}}
  if(u.sp==='md')for(const o of us)if(o!==u&&o.hp>0&&dist(o,u)<85)o.hp=Math.min(LIM[o.k].hp,o.hp+6*dt);}
 for(const b of I.boxes){if(b.done)continue;let n=0;for(const u of us)if(u.sq===b&&Math.hypot(b.x-u.x,b.y-u.y)<IC*1.25)n++;
  if(n){b.prog+=dt*Math.pow(n,.6);if(b.prog>=b.need){openBox(b,us,bg?'The squad':'');for(const u of us)if(u.sq===b)u.sq=null;}}}
 const zs=I.zs.filter(z=>z.hp>0);
 for(const z of zs){let tg=null,bd2=1e9;for(const u of us){if(u.hp<=0)continue;const d=dist(z,u);if(d<bd2){bd2=d;tg=u;}}if(!tg)break;
  if(!z.aw&&((bd2<240&&iLos(I,z,tg))||bd2<48))z.aw=1;
  if(!z.aw){z.t-=dt;if(z.t<=0){z.t=rnd(1.5,3.5);z.a=rnd(0,6.28);}z.ang=z.a;iStep(I,z,z.x+Math.cos(z.a)*20,z.y+Math.sin(z.a)*20,10,dt);continue;}
  const sp=z.big?32:40;
  if(bd2<15){tg.hp-=(z.big?14:10)*dt;z.ang=Math.atan2(tg.y-z.y,tg.x-z.x);continue;}
  if(bd2<70&&iLos(I,z,tg)){iStep(I,z,tg.x,tg.y,sp,dt);z.pa=[];}
  else{z.rt-=dt;if(z.rt<=0&&IPB>0){IPB--;z.rt=.6+Math.random()*.4;z.pa=iPath(I,z.x,z.y,tg.x,tg.y);}
   if(z.pa.length){const w=z.pa[0];if(iStep(I,z,w.x,w.y,sp,dt)<6)z.pa.shift();}else iStep(I,z,tg.x,tg.y,sp,dt);}}
 for(let i=0;i<zs.length;i++)for(let j=i+1;j<zs.length;j++){const a=zs[i],b=zs[j],d=dist(a,b);if(d<11&&d>.01){const k=30*dt/d,px=(a.x-b.x)*k,py=(a.y-b.y)*k;if(iFree(I,a.x+px,a.y+py))a.x+=px,a.y+=py;if(iFree(I,b.x-px,b.y-py))b.x-=px,b.y-=py;}}
 if(!bg)IT=IT.filter(t=>(t.t-=dt)>0);
 const dead=us.filter(u=>u.hp<=0);
 if(dead.length){bd.in=us.filter(u=>u.hp>0);say(dead.length+' unit'+(dead.length>1?'s':'')+' lost inside the '+bd.name+'!');msgT=6;if(!bg)sfx('alarm');if(!bd.in.length){if(bg)bgDone(bd,'wiped');else exitInterior();return;}}
 if(!bd.done&&!I.zs.some(z=>z.hp>0)&&!I.boxes.some(b=>!b.done)){bd.done=true;if(bg){bgDone(bd,'cleared');return;}INT.exitT=2.2;say('The '+bd.name+' is cleared! Heading back out...');msgT=5;sfx('radio');}
 if(!bg&&INT.exitT>0){INT.exitT-=dt;if(INT.exitT<=0)exitInterior();}}
function itap(sx,sy){const bd=INT.bd,I=bd.I,x=(sx-INT.ox)/INT.sc,y=(sy-INT.oy)/INT.sc;
 let hit=null,bdist=24;for(const u of bd.in){const d=dist(u,{x,y});if(d<bdist){bdist=d;hit=u;}}
 if(hit){hit.sel=!hit.sel;return;}
 const cx=Math.floor(x/IC),cy=Math.floor(y/IC),sel=bd.in.filter(u=>u.sel);
 if(cx===I.dx&&cy===I.h-1){exitInterior();return;}
 const box=I.boxes.find(b=>b.cx===cx&&b.cy===cy);
 if(!sel.length)return say('Select units first: tap a unit, or press Select all.');
 if(box){if(box.done)return say('That crate is already searched.');for(const u of sel){u.sq=box;u.path=iPath(I,u.x,u.y,box.x,box.y);}say('Searching the crate...');return;}
 sel.forEach((u,i)=>{u.sq=null;const tx=x+(i%3-1)*18,ty=y+Math.floor(i/3)*18,ok=iFree(I,tx,ty);u.path=iPath(I,u.x,u.y,ok?tx:x,ok?ty:y);});}
function ispr(im,x,y,a,sz){if(!im.complete)return;g.save();g.translate(x,y);g.rotate((a??1.5708)-1.5708);g.drawImage(im,-sz/2,-sz/2,sz,sz);g.restore();}
function drawInt(){const bd=INT.bd,I=bd.I,W=cv.width,H=cv.height;
 g.fillStyle='#07090b';g.fillRect(0,0,W,H);
 const top=Math.max(HB,56),bot=92,ah=H-top-bot,aw=W-16,sc=Math.max(.3,Math.min(aw/(I.w*IC),ah/(I.h*IC),2.2)),ox=(W-I.w*IC*sc)/2,oy=top+(ah-I.h*IC*sc)/2;INT.ox=ox;INT.oy=oy;INT.sc=sc;
 g.save();g.translate(ox,oy);g.scale(sc,sc);
 const fl=IFLOOR[bd.t]||IFLOOR.house;
 for(let y=0;y<I.h;y++)for(let x=0;x<I.w;x++){const v=I.s[y*I.w+x],px=x*IC,py=y*IC;
  if(v===1){g.fillStyle='#262a2e';g.fillRect(px,py,IC,IC);g.fillStyle='#3a4046';g.fillRect(px,py,IC,5);g.fillStyle='#14171a';g.fillRect(px,py+IC-4,IC,4);continue;}
  g.fillStyle=fl[(x+y)&1];g.fillRect(px,py,IC,IC);
  if(v===2){g.fillStyle='#00000040';g.fillRect(px+3,py+5,IC-4,IC-4);const c=(x*7+y*13)%3;g.fillStyle=c==0?'#6b4d2f':c==1?'#4f5d6b':'#6a5f4f';g.fillRect(px+3,py+3,IC-6,IC-8);g.fillStyle='#ffffff22';g.fillRect(px+3,py+3,IC-6,4);}}
 g.fillStyle='#ffd866';g.fillRect(I.dx*IC+3,(I.h-1)*IC+6,IC-6,IC-12);g.fillStyle='#000';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('EXIT',I.door.x,I.door.y+3);
 for(const b of I.boxes){const px=b.cx*IC,py=b.cy*IC;g.fillStyle='#00000055';g.fillRect(px+3,py+6,IC-4,IC-4);
  g.fillStyle=b.done?'#58595a':'#b8893d';g.fillRect(px+3,py+3,IC-6,IC-8);g.fillStyle=b.done?'#444':'#8a6226';g.fillRect(px+3,py+IC/2-3,IC-6,4);g.fillStyle=b.done?'#666':'#d6ad63';g.fillRect(px+3,py+3,IC-6,4);
  if(!b.done){g.strokeStyle='rgba(255,216,102,'+(.5+.4*Math.sin(performance.now()/250))+')';g.lineWidth=2;g.strokeRect(px+1.5,py+1.5,IC-3,IC-5);}
  if(b.prog>0&&!b.done){g.fillStyle='#000';g.fillRect(px,py-8,IC,6);g.fillStyle='#4c8';g.fillRect(px+1,py-7,(IC-2)*b.prog/b.need,4);}}
 for(const z of I.zs){if(z.hp<=0)continue;const vis=z.aw||bd.in.some(u=>dist(u,z)<380&&iLos(I,u,z));if(!vis)continue;
  ispr(zomImg(z),z.x,z.y,z.ang,z.big?38:28);if(z.hp<z.mx){g.fillStyle='#000';g.fillRect(z.x-12,z.y-22,24,5);g.fillStyle='#e55';g.fillRect(z.x-11,z.y-21,22*z.hp/z.mx,3);}}
 g.lineWidth=2;for(const t of IT){g.strokeStyle='#ffe38a';g.beginPath();g.moveTo(t.x1,t.y1);g.lineTo(t.x2,t.y2);g.stroke();}
 for(const u of bd.in){ispr(unitImg(u),u.x,u.y,u.ang,32);
  if(u.sel){g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(u.x,u.y,16,0,7);g.stroke();}
  const pc=Math.max(0,u.hp/LIM[u.k].hp);g.fillStyle='#000';g.fillRect(u.x-14,u.y-24,28,6);g.fillStyle=pc>.6?'#4f4':pc>.3?'#fc3':'#f33';g.fillRect(u.x-13,u.y-23,26*pc,4);
  if(u.rk){g.fillStyle='#ffd866';g.font='bold 9px sans-serif';g.fillText('\u2605'.repeat(u.rk),u.x,u.y+30);}}
 g.textAlign='left';g.restore();
 const vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.65)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 const zl=I.zs.reduce((n,z)=>n+(z.hp>0?1:0),0),bl=I.boxes.reduce((n,b)=>n+(b.done?0:1),0);
 TX('ibi').textContent=bd.name.toUpperCase()+'  |  Zombies: '+zl+'  |  Crates left: '+bl+'  |  Units: '+bd.in.length;
 TX('msg').textContent=msgT>0?msgS:'';}
function checkWin(){const alive=SVS.some(v=>v.hp>0),cleared=BD.every(b=>b.done);
 if(!allMsg&&cleared){allMsg=true;if(alive){say('Every building is cleared! Now destroy the survivors compound.');msgT=8;}}
 if(!cmpMsg&&!alive){cmpMsg=true;if(!cleared){say('The survivors are destroyed! Clear every building to win.');msgT=8;}}
 if(won||alive||!cleared)return;
 won=true;winOpen=true;$('et').textContent='VICTORY';$('ed').textContent='Every building is cleared and the survivors are gone. Zombies now only come in waves. Civilians saved: '+saved+' | Zombies killed: '+kills+' | Time: '+Math.round(time)+'s';
 $('ec').style.display='';$('end').style.display='flex';sfx('radio');}
$('ibx').onclick=()=>{if(INT)exitInterior();};$('ibl').onclick=()=>{if(INT)INT.bd.in.forEach(u=>u.sel=true);};
$('ec').onclick=()=>{winOpen=false;$('end').style.display='none';$('ec').style.display='none';say('Keep going. Zombies only come in waves now.');msgT=6;};
function drawBld(){const vw=innerWidth/cam.s,vh=innerHeight/cam.s;
 g.textAlign='center';g.lineJoin='round';
 for(const t of TS){if(t.bought)continue;g.fillStyle='#ffd866';g.font='bold 9px sans-serif';g.lineWidth=3;g.strokeStyle='#000c';g.strokeText('TOWER',t.x,t.y-26);g.fillText('TOWER',t.x,t.y-26);g.strokeText('('+COST.tower+')',t.x,t.y-16);g.fillText('('+COST.tower+')',t.x,t.y-16);}
 for(const p of POSTS){g.strokeStyle='#000a';g.lineWidth=7;g.beginPath();g.moveTo(p.x-11,p.y-11);g.lineTo(p.x+11,p.y+11);g.moveTo(p.x+11,p.y-11);g.lineTo(p.x-11,p.y+11);g.stroke();g.strokeStyle='#4cd04c';g.lineWidth=4;g.beginPath();g.moveTo(p.x-11,p.y-11);g.lineTo(p.x+11,p.y+11);g.moveTo(p.x+11,p.y-11);g.lineTo(p.x-11,p.y+11);g.stroke();}
 g.font='bold 11px sans-serif';g.lineWidth=3;g.strokeStyle='#000c';g.fillStyle='#e8f4d8';g.strokeText('SHELTER',SHELTER.x,SHELTER.y-92);g.fillText('SHELTER',SHELTER.x,SHELTER.y-92);
 g.textAlign='left';
 for(const bd of BD){if(bd.x>cam.x+vw||bd.x+bd.w<cam.x||bd.y>cam.y+vh||bd.y+bd.h<cam.y)continue;
  const cx=bd.x+bd.w/2,cy=bd.y+bd.h/2,act=!!bd.bg;
  g.fillStyle=bd.done?'#8a8a80':'#ffd866';g.beginPath();g.arc(bd.door.x,bd.door.y,4+(bd.done?0:Math.sin(time*4)*1.2),0,7);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke();
  g.textAlign='center';g.font='bold 9px sans-serif';g.lineWidth=3;g.strokeStyle='#000c';g.fillStyle=bd.done?'#a8a89c':'#fff3c8';
  g.strokeText(bd.name,cx,cy-2);g.fillText(bd.name,cx,cy-2);
  const zl=bd.I?bd.I.zs.reduce((n,z)=>n+(z.hp>0?1:0),0):0,bl2=bd.I?bd.I.boxes.reduce((n,b)=>n+(b.done?0:1),0):0,sub=bd.done?'CLEARED':bd.I?(zl+' zombies, '+bl2+' crates'):'unexplored';
  g.font='8px sans-serif';g.fillStyle=bd.done?'#9fe8a8':bd.I&&zl>0?'#ff9a8a':'#d8d0b8';g.strokeText(sub,cx,cy+9);g.fillText(sub,cx,cy+9);
  if(act){g.fillStyle='#ffd866';g.font='bold 9px sans-serif';g.fillText('\u2605 SQUAD '+bd.in.length,cx,cy-13);}}
 g.textAlign='left';}
