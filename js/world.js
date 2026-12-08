/* ==========================================================================
   world.js - Canvas, map grid, road/wall data, loading map-data.js and painting the city + base background art.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
const cv=document.getElementById('c'),g=cv.getContext('2d'),$=id=>document.getElementById(id);
const CS=40,GW=40,GH=30,WW=GW*CS,WH=GH*CS,ENTRY={x:WW-20,y:WH-20};
const RC=new Uint8Array(GW*GH);for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)RC[y*GW+x]=(x%6<2||y%6<2)?1:0;
const roadCell=(x,y)=>RC[y*GW+x]===1;
const bl=new Array(GW*GH).fill(false);
const park=(x,y)=>!roadCell(x,y);
const base=bl.slice(),BG=document.createElement('canvas');BG.width=WW;BG.height=WH;
const noise=(x,y,n=0)=>{const v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v);};
function drawCracks(b,x,y,w,h,seed,count=2){
 b.save();b.globalAlpha=.48;b.strokeStyle='#171d1c';b.lineWidth=1.2;
 for(let n=0;n<count;n++){
  let px=x+noise(seed,n,1)*w,py=y+noise(seed,n,2)*h,dx=0,dy=0;
  b.beginPath();b.moveTo(px,py);
  for(let i=0;i<5;i++){const a=noise(seed+n,i,3)*Math.PI*2;dx+=Math.cos(a)*3;dy+=Math.sin(a)*3;b.lineTo(px+dx,py+dy);}
  b.stroke();
 }
 b.restore();
}
function drawWeeds(b,x,y,seed,size=1){
 b.save();b.lineCap='round';b.lineWidth=1.4*size;
 for(let i=0;i<4;i++){
  const sx=x+(noise(seed,i,1)-.5)*8*size,sy=y+(noise(seed,i,2)-.5)*5*size;
  b.strokeStyle=i%2?'#546b3d':'#788253';b.beginPath();b.moveTo(sx,sy);b.quadraticCurveTo(sx+(noise(seed,i,3)-.5)*7*size,sy-7*size,sx+(noise(seed,i,4)-.5)*9*size,sy-11*size);b.stroke();
 }
 b.restore();
}
function drawTree(b,cx,cy,r,seed,dead=false){
 b.save();b.fillStyle='rgba(15,20,17,.38)';b.beginPath();b.ellipse(cx+4,cy+6,r*1.05,r*.8,-.2,0,7);b.fill();
 if(dead){
  b.strokeStyle='#352f27';b.lineWidth=3;b.lineCap='round';b.beginPath();b.moveTo(cx,cy+5);b.lineTo(cx-3,cy-2);b.lineTo(cx-12,cy-10);b.moveTo(cx-3,cy-2);b.lineTo(cx+5,cy-12);b.moveTo(cx+5,cy-12);b.lineTo(cx+12,cy-17);b.moveTo(cx+4,cy-11);b.lineTo(cx+1,cy-20);b.moveTo(cx-10,cy-9);b.lineTo(cx-18,cy-8);b.stroke();
 }else{
  const shades=['#354e32','#45613a','#5a7442','#71834b'];
  b.fillStyle='#354c32';b.beginPath();b.ellipse(cx,cy-2,r*.94,r*.66,-.12,0,7);b.fill();
  for(let i=0;i<7;i++){
   const ox=(noise(seed,i,1)-.5)*r*1.05,oy=(noise(seed,i,2)-.5)*r*.8,rr=r*(.5+noise(seed,i,3)*.18);
   b.fillStyle=shades[i%shades.length];b.beginPath();b.ellipse(cx+ox,cy+oy,rr,rr*.72,noise(seed,i,4),0,7);b.fill();
  }
  b.fillStyle='#4b3829';b.beginPath();b.arc(cx,cy+2,Math.max(3,r*.16),0,7);b.fill();
  b.strokeStyle='rgba(184,178,116,.4)';b.lineWidth=1.5;b.beginPath();b.arc(cx-2,cy-2,r*.7,3.5,5.5);b.stroke();
 }
 b.restore();
}
function drawRubble(b,cx,cy,r,seed){
 const colors=['#524d43','#686154','#393b39','#857965','#4a4035'];
 for(let i=0;i<13;i++){
  const a=noise(seed,i,1)*6.28,d=noise(seed,i,2)*r,sz=2+noise(seed,i,3)*5;
  b.fillStyle=colors[i%colors.length];b.beginPath();b.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);
  b.lineTo(cx+Math.cos(a+.9)*(d+sz),cy+Math.sin(a+.9)*(d+sz));
  b.lineTo(cx+Math.cos(a+2.1)*(d+sz*.7),cy+Math.sin(a+2.1)*(d+sz*.7));b.closePath();b.fill();
 }
}
function drawWreck(b,cx,cy,angle,seed){
 b.save();b.translate(cx,cy);b.rotate(angle);
 b.fillStyle='rgba(12,15,15,.6)';b.beginPath();b.ellipse(2,3,19,11,0,0,7);b.fill();
 b.fillStyle=noise(seed,1,2)>.5?'#74634b':'#5f5d51';b.beginPath();b.roundRect(-17,-8,34,16,4);b.fill();
 b.strokeStyle='#242827';b.lineWidth=2;b.stroke();
 b.fillStyle='#20292a';b.beginPath();b.roundRect(-8,-6,14,12,3);b.fill();
 b.fillStyle='#70624b';b.fillRect(-15,-6,5,3);b.fillRect(11,3,4,3);
 b.fillStyle='#181c1b';b.fillRect(-12,-10,7,3);b.fillRect(7,-10,7,3);b.fillRect(-12,7,7,3);b.fillRect(7,7,7,3);
 b.strokeStyle='#a18b61';b.lineWidth=1;b.beginPath();b.moveTo(-8,-5);b.lineTo(4,5);b.moveTo(-3,5);b.lineTo(9,-4);b.stroke();
 b.restore();
}
/* ---------- fixed map: loaded from map-data.js (edit it with editor.html) ---------- */
const WALLX=8,TSL=[{cx:8,cy:10},{cx:8,cy:19}],POSTS=[{x:400,y:470},{x:400,y:730}],SHELTER={x:160,y:600};
let BD=[],OB=new Uint8Array(GW*GH),BCELL=new Uint8Array(GW*GH),TH=new Uint8Array(GW*GH),TS=[];
const BT={
 house:{n:'House',T:8,z:[0,2],sup:[0,1],am:[8,18],med:.12,civ:.12},
 apt:{n:'Apartments',T:14,z:[2,5],sup:[1,2],am:[8,22],med:.2,civ:.3},
 shop:{n:'Store',T:9,z:[1,3],sup:[1,3],am:[0,8],med:.1,civ:0},
 wh:{n:'Warehouse',T:16,z:[3,6],sup:[1,2],am:[30,60],med:0,civ:0},
 gas:{n:'Gas Station',T:8,z:[0,2],sup:[0,1],am:[15,30],med:0,civ:0},
 clinic:{n:'Clinic',T:10,z:[2,4],sup:[0,1],am:[0,0],med:1,civ:.15},
 police:{n:'Police Station',T:12,z:[1,3],sup:[0,1],am:[50,80],med:0,civ:0,call:.3},
 school:{n:'School',T:18,z:[4,7],sup:[1,2],am:[8,20],med:0,civ:.45},
 office:{n:'Office',T:18,z:[3,6],sup:[1,3],am:[15,30],med:0,civ:.2},
 mall:{n:'Mall',T:24,z:[5,8],sup:[3,5],am:[30,60],med:.3,civ:.3}
};
function loadMap(){
 const D=MAPDATA;RC.fill(0);TH.fill(0);OB.fill(0);BCELL.fill(0);base.fill(false);BD=[];
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const c=y*GW+x;RC[c]=D.road[y][x]==='1'?1:0;TH[c]=+D.theme[y][x]||0;OB[c]=+D.obs[y][x]||0;if(OB[c])base[c]=true;}
 for(let y=0;y<GH;y++)if(y<=9||y>=20)base[y*GW+WALLX]=true;
 for(const t of TSL)base[t.cy*GW+t.cx]=true;
 for(const o of D.bld){const d=BT[o.t];if(!d)continue;
  for(let yy=o.y;yy<o.y+o.h;yy++)for(let xx=o.x;xx<o.x+o.w;xx++){base[yy*GW+xx]=true;BCELL[yy*GW+xx]=1;}
  const z=Math.round(d.z[0]+Math.random()*(d.z[1]-d.z[0]));
  BD.push({id:BD.length,t:o.t,name:d.n,cx:o.x,cy:o.y,cw:o.w,ch:o.h,x:o.x*CS,y:o.y*CS,w:o.w*CS,h:o.h*CS,door:null,canopy:o.cn||null,dside:o.d||null,T:d.T,zin:z,zhp:z*ZH(),seen:false,init:0,prog:0,in:[],done:false,rest:0,mul:1,seed:(o.x*31+o.y*17)%9973});}
 ringSV();
 const fr=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH&&!base[y*GW+x];
 for(const bd of BD){let best=null,bs=1e9;const mx=bd.cx+bd.cw/2,my=bd.cy+bd.ch/2;
  const consider=(cx,cy,side)=>{if(!fr(cx,cy))return;let sc=Math.hypot(cx+.5-mx,cy+.5-my)+(RC[cy*GW+cx]?0:1000)-(bd.dside===side?5000:0);if(sc<bs){bs=sc;best={cx,cy,side};}};
  if(bd.canopy){const k=bd.canopy;for(let yy=k.y;yy<k.y+k.h;yy++)for(let xx=k.x;xx<k.x+k.w;xx++){const side=yy>=bd.cy+bd.ch?'s':xx>=bd.cx+bd.cw?'e':yy<bd.cy?'n':xx<bd.cx?'w':null;if(side&&((yy>=bd.cy&&yy<bd.cy+bd.ch)||(xx>=bd.cx&&xx<bd.cx+bd.cw)))consider(xx,yy,side);}}
  else{for(let xx=bd.cx;xx<bd.cx+bd.cw;xx++){consider(xx,bd.cy-1,'n');consider(xx,bd.cy+bd.ch,'s');}for(let yy=bd.cy;yy<bd.cy+bd.ch;yy++){consider(bd.cx-1,yy,'w');consider(bd.cx+bd.cw,yy,'e');}}
  if(best){best.x=best.cx*CS+20;best.y=best.cy*CS+20;bd.door=best;}}
 BD=BD.filter(b=>b.door);
 TS=TSL.map(t=>({cx:t.cx,cy:t.cy,x:t.cx*CS+20,y:t.cy*CS+20,bought:false}));
 for(let i=0;i<bl.length;i++)bl[i]=base[i];
 paintBG();}
const genMap=loadMap;
function mapOK(){let total=0;for(let i=0;i<base.length;i++)if(!base[i])total++;const seen=new Uint8Array(GW*GH),q=[0];seen[0]=1;let n=0;
 while(q.length){const c=q.pop();n++;const x=c%GW,y=c/GW|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const m=ny*GW+nx;if(seen[m]||base[m])continue;seen[m]=1;q.push(m);}}
 return n===total&&BD.every(b=>b.door);}
function paintBG(){
 const b=BG.getContext('2d');b.clearRect(0,0,WW,WH);b.fillStyle='#303632';b.fillRect(0,0,WW,WH);
 const MS=7,nz=(a,c,d=0)=>noise(a+MS*.0137,c,d),ring=(x,y)=>x>=32&&x<=35&&y>=2&&y<=5;
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const c=y*GW+x,px=x*CS,py=y*CS,sd=x*37+y*71;
  if(RC[c]){b.fillStyle='#383e3b';b.fillRect(px,py,CS,CS);
   for(let i=0;i<5;i++){b.fillStyle=nz(sd,i,1)>.5?'rgba(164,157,128,.08)':'rgba(5,9,9,.07)';b.fillRect(px+nz(sd,i,2)*CS,py+nz(sd,i,3)*CS,2+nz(sd,i,4)*8,1+nz(sd,i,5)*4);}
   if(nz(sd,2,5)>.75)drawCracks(b,px+5,py+5,CS-10,CS-10,sd,2);
   if(nz(sd,4,8)>.96){b.fillStyle='#202624';b.beginPath();b.ellipse(px+nz(sd,5,2)*CS,py+nz(sd,5,3)*CS,7,4,nz(sd,5,4),0,7);b.fill();b.strokeStyle='#4b4c42';b.lineWidth=1;b.stroke();}
  }else if(x<=WALLX){b.fillStyle='#4a4a43';b.fillRect(px,py,CS,CS);
   for(let i=0;i<4;i++){b.fillStyle=nz(sd,i,1)>.5?'rgba(190,180,150,.09)':'rgba(0,0,0,.09)';b.fillRect(px+nz(sd,i,2)*CS,py+nz(sd,i,3)*CS,3+nz(sd,i,4)*9,2+nz(sd,i,5)*5);}
   if(x<2&&nz(sd,6,1)>.4){b.fillStyle='rgba(80,110,60,.28)';b.beginPath();b.ellipse(px+nz(sd,6,2)*CS,py+nz(sd,6,3)*CS,10,6,0,0,7);b.fill();}
   if(nz(sd,2,5)>.82)drawCracks(b,px+4,py+4,CS-8,CS-8,sd+MS,1);
  }else{const th=TH[c];b.fillStyle=['#40523c','#5b5c55','#42464a','#5d5a50','#3f5a3a','#454a47'][th];b.fillRect(px,py,CS,CS);
   if(th===0||th===4){for(let i=0;i<3;i++){b.fillStyle=nz(sd,i,1)>.5?'rgba(136,151,81,.16)':'rgba(10,30,10,.13)';b.beginPath();b.ellipse(px+nz(sd,i,2)*CS,py+nz(sd,i,3)*CS,9,5,nz(sd,i,4)*3,0,7);b.fill();}}
   else{b.fillStyle=nz(sd,1,1)>.5?'rgba(190,180,150,.06)':'rgba(0,0,0,.07)';b.fillRect(px,py,CS,CS);if(nz(sd,2,5)>.72)drawCracks(b,px+4,py+4,CS-8,CS-8,sd+MS,1);}}}
 // sidewalks
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const c=y*GW+x;if(RC[c]||ring(x,y)||x<=WALLX)continue;const px=x*CS,py=y*CS;
  const rd=(xx,yy)=>xx>=0&&yy>=0&&xx<GW&&yy<GH&&RC[yy*GW+xx];
  b.fillStyle='#6d6f69';if(rd(x,y-1))b.fillRect(px,py,CS,6);if(rd(x,y+1))b.fillRect(px,py+CS-6,CS,6);if(rd(x-1,y))b.fillRect(px,py,6,CS);if(rd(x+1,y))b.fillRect(px+CS-6,py,6,CS);
  b.fillStyle='rgba(0,0,0,.28)';if(rd(x,y-1))b.fillRect(px,py+6,CS,1);if(rd(x,y+1))b.fillRect(px,py+CS-7,CS,1);if(rd(x-1,y))b.fillRect(px+6,py,1,CS);if(rd(x+1,y))b.fillRect(px+CS-7,py,1,CS);}
 // open-cell decoration + obstacles
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const c=y*GW+x;if(RC[c]||BCELL[c]||ring(x,y)||x<=WALLX)continue;const px=x*CS,py=y*CS,sd=x*37+y*71+MS,th=TH[c];
  if(OB[c]){const k=OB[c];
   if(k===1){const cols=['#8a4b38','#35607a','#7a7a3a','#5a5f66'],col=cols[(nz(sd,1,1)*4)|0];b.fillStyle='rgba(0,0,0,.4)';b.fillRect(px+5,py+9,32,24);b.fillStyle=col;b.fillRect(px+3,py+6,32,24);b.strokeStyle='rgba(0,0,0,.35)';b.lineWidth=1;for(let i=1;i<7;i++){b.beginPath();b.moveTo(px+3+i*4.5,py+6);b.lineTo(px+3+i*4.5,py+30);b.stroke();}}
   else if(k===2){b.fillStyle='rgba(0,0,0,.4)';b.fillRect(px+3,py+10,36,22);b.fillStyle='#7d6a2a';b.fillRect(px+1,py+7,36,22);b.fillStyle='#252b2c';for(let i=0;i<5;i++)b.fillRect(px+4+i*6,py+10,4,6);b.fillStyle='#b9b08a';b.fillRect(px+1,py+19,36,2);}
   else if(k===3)drawRubble(b,px+20,py+22,17,sd);
   else if(k===4){b.fillStyle='#2b4a58';b.beginPath();b.ellipse(px+20,py+20,19,15,0,0,7);b.fill();b.strokeStyle='#7d8a6a';b.lineWidth=2;b.stroke();b.fillStyle='rgba(150,200,220,.25)';b.beginPath();b.ellipse(px+14,py+15,6,3,0,0,7);b.fill();}
   else{b.fillStyle='rgba(0,0,0,.4)';b.fillRect(px+8,py+13,28,20);b.fillStyle='#2f5a3b';b.fillRect(px+6,py+10,28,20);b.fillStyle='#1d3b27';b.fillRect(px+6,py+10,28,5);}
   continue;}
  if(th===0||th===4){if(nz(sd,3,1)>(th===4?.62:.74))drawTree(b,px+14+nz(sd,3,2)*12,py+16+nz(sd,3,3)*8,12+nz(sd,3,4)*6,sd,nz(sd,3,5)>.9);else if(nz(sd,4,1)>.6)drawWeeds(b,px+10+nz(sd,4,2)*20,py+26,sd,.8);
   if(th===4&&(x+y)%5===0){b.fillStyle='rgba(150,130,90,.35)';b.fillRect(px,py+16,CS,8);}}
  else if(th===1){const q=nz(sd,5,1);if(q>.9){b.fillStyle='#2f5a3b';b.fillRect(px+8,py+10,24,16);b.fillStyle='#1d3b27';b.fillRect(px+8,py+10,24,4);}else if(q>.8)drawRubble(b,px+20,py+20,11,sd);else if(q>.74){b.fillStyle='#6a4e33';b.fillRect(px+8,py+16,24,6);b.fillStyle='#222';b.fillRect(px+8,py+22,3,5);b.fillRect(px+29,py+22,3,5);}}
  else if(th===2||th===5){b.strokeStyle='rgba(225,225,205,.36)';b.lineWidth=1.5;b.beginPath();b.moveTo(px+3,py+6);b.lineTo(px+3,py+34);b.moveTo(px+CS-3,py+6);b.lineTo(px+CS-3,py+34);b.stroke();
   if(nz(sd,6,1)>(th===5?.55:.68))drawWreck(b,px+20,py+20,Math.PI/2+(nz(sd,6,2)-.5)*.3,sd);}
  else if(th===3){const q=nz(sd,7,1);if(q>.78){b.fillStyle='#7a6038';b.fillRect(px+7,py+9,12,12);b.fillRect(px+21,py+19,12,12);b.strokeStyle='#4b3a22';b.lineWidth=1;b.strokeRect(px+7,py+9,12,12);b.strokeRect(px+21,py+19,12,12);}else if(q>.66){b.fillStyle='rgba(8,8,8,.35)';b.beginPath();b.ellipse(px+20,py+22,14,8,.3,0,7);b.fill();}}}
 // buildings
 for(const bd of BD){b.fillStyle='rgba(8,10,10,.4)';b.fillRect(bd.x+5,bd.y+7,bd.w,bd.h);
  if(bd.canopy){const k=bd.canopy;b.fillStyle='rgba(8,10,10,.3)';b.fillRect(k.x*CS+6,k.y*CS+8,k.w*CS,k.h*CS);}}
 const P_=['#7a4a3c','#5a4a40','#4b5560','#6a6a50','#5d3f3a','#44505a'];
 for(const bd of BD){const sd=bd.seed,x=bd.x+2,y=bd.y+2,w=bd.w-4,h=bd.h-4,t=bd.t,hz=w>=h;
  const base_=(col)=>{b.fillStyle='#161a1a';b.fillRect(x-1,y-1,w+2,h+2);b.fillStyle=col;b.fillRect(x,y,w,h);};
  if(t==='house'){base_(P_[sd%P_.length]);
   b.fillStyle='rgba(255,255,255,.09)';b.fillStyle='rgba(255,255,255,.1)';hz?b.fillRect(x,y,w,h/2):b.fillRect(x,y,w/2,h);b.fillStyle='rgba(0,0,0,.2)';hz?b.fillRect(x,y+h/2,w,h/2):b.fillRect(x+w/2,y,w/2,h);
   b.strokeStyle='rgba(0,0,0,.4)';b.lineWidth=2;b.beginPath();hz?(b.moveTo(x,y+h/2),b.lineTo(x+w,y+h/2)):(b.moveTo(x+w/2,y),b.lineTo(x+w/2,y+h));b.stroke();
   b.strokeStyle='rgba(0,0,0,.14)';b.lineWidth=1;for(let i=1;i<(hz?w:h)/7;i++){b.beginPath();hz?(b.moveTo(x+i*7,y),b.lineTo(x+i*7,y+h)):(b.moveTo(x,y+i*7),b.lineTo(x+w,y+i*7));b.stroke();}
   b.fillStyle='#2b2724';b.fillRect(x+w*.2,y+h*.18,9,9);}
  else if(t==='apt'){base_('#5a5f60');b.strokeStyle='rgba(255,255,255,.14)';b.lineWidth=3;b.strokeRect(x+3,y+3,w-6,h-6);
   for(let i=0;i<Math.max(3,(w*h/900)|0);i++){const ax=x+10+nz(sd,i,1)*(w-34),ay=y+10+nz(sd,i,2)*(h-30);b.fillStyle='#2a302f';b.fillRect(ax,ay,14,10);b.fillStyle='#8a8d83';b.fillRect(ax+3,ay+3,8,2);}
   b.fillStyle='#3a403f';b.fillRect(x+w-26,y+8,18,16);b.fillStyle='rgba(0,0,0,.25)';b.beginPath();b.arc(x+14,y+h-14,7,0,7);b.fill();}
  else if(t==='shop'){base_(['#6a5d4e','#5c6460','#665a5a'][sd%3]);b.strokeStyle='rgba(255,255,255,.12)';b.lineWidth=2;b.strokeRect(x+3,y+3,w-6,h-6);
   b.fillStyle='#2a302f';b.fillRect(x+10,y+10,12,9);b.fillRect(x+w-26,y+h-20,14,10);}
  else if(t==='wh'){base_(['#586068','#6a5a4a','#4c5a58'][sd%3]);b.strokeStyle='rgba(0,0,0,.22)';b.lineWidth=1;for(let i=1;i<w/5;i++){b.beginPath();b.moveTo(x+i*5,y);b.lineTo(x+i*5,y+h);b.stroke();}
   b.fillStyle='rgba(190,215,225,.28)';for(let i=0;i<3;i++)b.fillRect(x+12+i*(w-30)/3,y+h*.3,22,h*.3);
   b.fillStyle='#1c2020';for(let i=0;i<Math.max(2,(w/38)|0);i++)b.fillRect(x+8+i*34,y+h-4,22,5);}
  else if(t==='gas'){base_('#a63a30');b.fillStyle='#e8e0cc';for(let i=0;i<w/8;i++)if(i%2)b.fillRect(x+i*8,y,8,h);b.strokeStyle='rgba(0,0,0,.35)';b.lineWidth=2;b.strokeRect(x+1,y+1,w-2,h-2);
   const k=bd.canopy;if(k){const cx=k.x*CS+4,cy=k.y*CS+4,cw=k.w*CS-8,ch=k.h*CS-8;b.fillStyle='#8c8f8a';b.fillRect(cx,cy,cw,ch);b.fillStyle='#c8372b';b.fillRect(cx,cy,cw,5);b.fillRect(cx,cy+ch-5,cw,5);b.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<2;i++)b.fillRect(cx+cw*(.3+i*.4)-4,cy+ch/2-8,8,16);}}
  else if(t==='clinic'){base_('#9aa09c');b.strokeStyle='rgba(255,255,255,.3)';b.lineWidth=2;b.strokeRect(x+3,y+3,w-6,h-6);const cx=x+w/2,cy=y+h/2,s=Math.min(w,h)*.28;b.fillStyle='#c8362f';b.fillRect(cx-s,cy-s/3,s*2,s*2/3);b.fillRect(cx-s/3,cy-s,s*2/3,s*2);}
  else if(t==='police'){base_('#2f3b52');b.strokeStyle='rgba(255,255,255,.2)';b.lineWidth=2;b.strokeRect(x+3,y+3,w-6,h-6);b.fillStyle='#d9dde6';b.fillRect(x+w/2-16,y+h/2-7,32,14);b.fillStyle='#2f3b52';b.font='bold 8px sans-serif';b.textAlign='center';b.fillText('POLICE',x+w/2,y+h/2+3);b.textAlign='left';b.fillStyle='#3b6bff';b.fillRect(x+8,y+8,10,5);b.fillStyle='#ff3b3b';b.fillRect(x+18,y+8,10,5);}
  else if(t==='school'){base_('#7d735c');b.fillStyle='#8a8f78';b.fillRect(x+w*.2,y+h*.28,w*.6,h*.44);b.strokeStyle='rgba(255,255,255,.35)';b.lineWidth=1.5;b.strokeRect(x+w*.2,y+h*.28,w*.6,h*.44);b.beginPath();b.moveTo(x+w/2,y+h*.28);b.lineTo(x+w/2,y+h*.72);b.stroke();
   b.fillStyle='#aa3a2c';b.fillRect(x+w-18,y+6,3,16);b.fillRect(x+w-15,y+6,10,6);}
  else if(t==='office'){base_('#4c5d6a');b.strokeStyle='rgba(160,200,220,.28)';b.lineWidth=1;for(let i=1;i<w/10;i++){b.beginPath();b.moveTo(x+i*10,y);b.lineTo(x+i*10,y+h);b.stroke();}for(let i=1;i<h/10;i++){b.beginPath();b.moveTo(x,y+i*10);b.lineTo(x+w,y+i*10);b.stroke();}
   b.fillStyle='#2a343c';b.fillRect(x+w/2-12,y+h/2-12,24,24);b.strokeStyle='#d8c860';b.lineWidth=2;b.beginPath();b.arc(x+w/2,y+h/2,8,0,7);b.stroke();}
  else if(t==='mall'){base_('#6a6860');b.fillStyle='rgba(190,215,225,.3)';for(let i=0;i<4;i++)b.fillRect(x+12+i*(w-30)/4,y+h*.25,(w-40)/4,h*.5);b.fillStyle='#b8402f';b.fillRect(x+w/2-22,y+6,44,10);b.strokeStyle='rgba(255,255,255,.15)';b.lineWidth=2;b.strokeRect(x+3,y+3,w-6,h-6);}
  drawCracks(b,x+4,y+4,w-8,h-8,sd+MS,2);
  // door pad + mark
  const d=bd.door;b.fillStyle='rgba(190,185,160,.38)';b.fillRect(d.cx*CS+10,d.cy*CS+10,20,20);b.fillStyle='#d8c58a';
  const ex=d.side==='e'?bd.x+bd.w-3:d.side==='w'?bd.x+1:d.x-8,ey=d.side==='s'?bd.y+bd.h-3:d.side==='n'?bd.y+1:d.y-8,ew=(d.side==='e'||d.side==='w')?3:16,eh=(d.side==='e'||d.side==='w')?16:3;
  b.fillStyle='#e6d38c';b.fillRect(ex,ey,ew,eh);
  if(t==='shop'||t==='mall'){const aw=['#b8402f','#3f6aa5','#3f8a5a','#c9a23a'][sd%4];b.fillStyle=aw;const sx=d.side==='e'?bd.x+bd.w:d.side==='w'?bd.x-8:d.x-18,sy=d.side==='s'?bd.y+bd.h:d.side==='n'?bd.y-8:d.y-18,sw=(d.side==='e'||d.side==='w')?8:36,sh=(d.side==='e'||d.side==='w')?36:8;b.fillRect(sx,sy,sw,sh);b.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<4;i++){(d.side==='e'||d.side==='w')?b.fillRect(sx,sy+i*9,sw,4.5):b.fillRect(sx+i*9,sy,4.5,sh);}}
 }
 paintBase(b);
 // wrecks and rubble (no road markings)
 b.save();b.lineWidth=1.7;
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const c=y*GW+x;if(!RC[c])continue;const px=x*CS,py=y*CS,sd=x*53+y*29+MS;
  if(!(x%6<2&&y%6<2)&&nz(sd,9,1)>.93){const vert=x%6<2;drawWreck(b,px+10+nz(sd,9,2)*20,py+10+nz(sd,9,3)*20,(vert?Math.PI/2:0)+(nz(sd,9,4)-.5)*.5,sd);}
  else if(!(x%6<2&&y%6<2)&&nz(sd,10,1)>.95){drawRubble(b,px+20,py+20,10,sd);}}
 b.restore();}

function paintBase(b){
 const WX=WALLX*CS;
 // wall
 for(let y=0;y<GH;y++){if(!base[y*GW+WALLX])continue;const py=y*CS;
  b.fillStyle='rgba(8,10,10,.4)';b.fillRect(WX+5,py+5,CS,CS);
  b.fillStyle='#8d8c84';b.fillRect(WX,py,CS,CS);b.fillStyle='#a5a49b';b.fillRect(WX+3,py,CS-6,CS);b.fillStyle='rgba(0,0,0,.18)';b.fillRect(WX+CS/2-1,py,2,CS);
  b.strokeStyle='rgba(0,0,0,.35)';b.lineWidth=1;b.strokeRect(WX+.5,py+.5,CS-1,CS-1);}
 // tower pads
 for(const t of TSL){const px=t.cx*CS,py=t.cy*CS;b.fillStyle='#55554e';b.fillRect(px-4,py-4,CS+8,CS+8);b.strokeStyle='#d8c58a';b.lineWidth=2;b.setLineDash([5,4]);b.strokeRect(px-1,py-1,CS+2,CS+2);b.setLineDash([]);
  b.fillStyle='#3d3d38';b.beginPath();b.arc(px+20,py+20,14,0,7);b.fill();b.strokeStyle='#777';b.lineWidth=2;b.stroke();}
 // sandbags lining the gap
 b.fillStyle='#8c7d57';for(const row of[11,18]){for(let i=0;i<6;i++){b.beginPath();b.roundRect(WX-34-i*0,row*CS+(row===11?2:CS-12),30,10,4);b.fill();break;}}
 for(const [rx,ry] of[[WX-40,11*CS+4],[WX-40,18*CS+26],[WX-70,11*CS+4],[WX-70,18*CS+26]]){b.fillStyle='#8c7d57';b.fillRect(rx,ry,30,10);b.strokeStyle='rgba(0,0,0,.35)';b.lineWidth=1;b.strokeRect(rx+.5,ry+.5,29,9);}
 // survivor camp (the big shelter)
 const sx=SHELTER.x,sy=SHELTER.y;
 b.fillStyle='rgba(8,10,10,.35)';b.fillRect(sx-96,sy-78,200,170);
 b.fillStyle='#5f5e55';b.fillRect(sx-100,sy-84,200,168);b.strokeStyle='#8b8a7a';b.lineWidth=3;b.strokeRect(sx-98,sy-82,196,164);
 b.fillStyle='rgba(255,255,255,.05)';b.fillRect(sx-92,sy-76,184,24);
 const tents=[[-78,-66],[-28,-66],[22,-66],[-78,18],[-28,18],[22,18]];
 tents.forEach(([tx,ty],i)=>{const cx=sx+tx,cy=sy+ty,w=44,h=50;b.fillStyle='#2a3226';b.fillRect(cx+4,cy+5,w,h);b.fillStyle=['#5a6a4a','#6a6a52','#4f5f58'][i%3];b.fillRect(cx,cy,w,h);b.fillStyle='rgba(255,255,255,.12)';b.fillRect(cx,cy,w/2,h);b.strokeStyle='rgba(0,0,0,.4)';b.lineWidth=2;b.beginPath();b.moveTo(cx+w/2,cy);b.lineTo(cx+w/2,cy+h);b.stroke();});
 b.fillStyle='#9aa09c';b.fillRect(sx-30,sy-18,60,36);b.fillStyle='#c8362f';b.fillRect(sx-14,sy-4,28,8);b.fillRect(sx-4,sy-14,8,28);
 b.fillStyle='#7a6038';for(const [cx,cy] of[[sx+70,sy-10],[sx+70,sy+6],[sx-90,sy-4]]){b.fillRect(cx,cy,14,12);b.strokeStyle='#4b3a22';b.lineWidth=1;b.strokeRect(cx,cy,14,12);}
 // job areas
 for(const j of JOBS){const w=j.x1-j.x0,h=j.y1-j.y0;b.fillStyle='rgba(8,10,10,.3)';b.fillRect(j.x0+4,j.y0+5,w,h);
  b.fillStyle=j.id==='farm'?'#4d5a2c':j.id==='clinic'?'#5c6a6a':j.id==='repair'?'#5d553a':'#4a5260';b.fillRect(j.x0,j.y0,w,h);b.strokeStyle=j.c;b.lineWidth=2;b.setLineDash([6,4]);b.strokeRect(j.x0+1,j.y0+1,w-2,h-2);b.setLineDash([]);
  if(j.id==='farm'){b.strokeStyle='#8fb04a';b.lineWidth=3;for(let y=j.y0+18;y<j.y1-8;y+=20){b.beginPath();b.moveTo(j.x0+10,y);b.lineTo(j.x1-10,y);b.stroke();}}
  else if(j.id==='clinic'){b.fillStyle='#e8eeee';b.fillRect(j.x1-34,j.y0+10,22,22);b.fillStyle='#c8362f';b.fillRect(j.x1-29,j.y0+14,12,4);b.fillRect(j.x1-25,j.y0+10+3,4,16);b.fillStyle='#bcc8c8';for(let i=0;i<3;i++)b.fillRect(j.x0+12+i*34,j.y0+34,26,40);}
  else if(j.id==='repair'){b.fillStyle='#7a6038';for(let i=0;i<4;i++)b.fillRect(j.x1-40,j.y0+8+i*0,0,0);b.fillStyle='#8b6b3a';b.fillRect(j.x0+10,j.y0+10,60,10);b.fillRect(j.x0+10,j.y0+24,44,8);b.fillStyle='#98989a';b.fillRect(j.x1-60,j.y0+12,48,22);}
  else{b.fillStyle='#6d7a8c';b.fillRect(j.x0+12,j.y0+12,64,28);b.fillStyle='#2e3640';b.fillRect(j.x0+20,j.y0+18,48,6);b.fillStyle='#8f7a3a';for(let i=0;i<5;i++)b.fillRect(j.x1-70+i*12,j.y0+16,9,14);}}
 // vehicles inside base
 drawWreck(b,sx+10,sy+100,.1,3);drawWreck(b,sx-60,sy+102,-.05,5);
}
