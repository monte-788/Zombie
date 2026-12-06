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

const PV=new Int16Array(GW*GH),PQ=new Int16Array(GW*GH);let BS=1,UI=1,HB=0,zf=1,zT=0,HS='',RS='',lastSfx=0,PB=4;
const TC={};function TX(id){return TC[id]||(TC[id]={set textContent(v){const e=$(id);if(e._t!==v){e._t=v;e.textContent=v;}}})}
const solid=(x,y)=>x<0||y<0||x>=WW||y>=WH||bl[(y/CS|0)*GW+(x/CS|0)];
const free=(x,y,r=6)=>!(solid(x-r,y-r)||solid(x+r,y-r)||solid(x-r,y+r)||solid(x+r,y+r));
const D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),rnd=(a,b)=>a+Math.random()*(b-a);
const IM={};for(const[k,v]of Object.entries({b:'data:image/png;base64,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',c:'data:image/png;base64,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',s:'data:image/png;base64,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',z:'data:image/png;base64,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',p:'data:image/png;base64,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'})){IM[k]=new Image();IM[k].src=v;}
IM.t=new Image();IM.t.src='data:image/png;base64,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';
IM.sv=new Image();IM.sv.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAnbElEQVR42u19d7hlZXnv732/b5XdzznTYQrD0JEqTUQRROxRKWK5Xku8sWFMrnqTaCI3JtEnGo3xmpDw2FERHyQgSPEKiDQp0obO0IYyfc7Ze5+99yrf9773j7X2mTPDgAzMMDO5fM/s55w5ZZ+13v7+3rKAl85L56Xz0nnpvHReOtvl0E50nTTtep/punXaR532/5cY8DyIzSUB/Qt8P1O+n+yITKEd6Dq4/PxpBB/DWNM13SxVnQVg1BKNClGNRCoACES5Eg3gfZuAtQ5YY4xZ2W63x5+BIZjGkP+vGWA2Q/S41Wrtx6qHK3AYiPYnxa5KOkagCgGGmAvKqQJEIAVACi3JKaoDAtYpsFyhD5LobUJ0fafTuQvA4A/8/f/yDBhK+9RNN5vNMVV9pSE6iZmPAWF3KHh4caUtcgp41ZLMRBtsfvElKpQBzEQMhZWhgBOh/L1lUL1ZVS/OvL+i1+ut3oQZL7pW0HaQ+CnC1+v1YyzzB0F0IhPNJyJQQUyngHeAOgJ7AKCCHyxCUIAYIGKoKlS1uBECHBEIUFKFUVUG1ILUAFaJ7PBvi+oKhVwquT+73ev9ZnsxgrYD4YNWq/VBAj5IwOFEZBhQIko9gESVHUARM9UBjOWe5jqPBQoaU2Cu88Q6Je+YUggAKRNWMelaJjzOpKsY6FqjPcNIVdUqNFBVW2hFKACpKkT1eoicOdHt/gxAtjlh2VkZMN3c0Eij8V425lNEdBiggGgKQFMm9sRUB2hR7mlx7mkfr7TECY2qwALoA1hHhBWGNWFCj0hXkYIV2EWJAihaXjFDhMZUUQHgAHSI8Kg1epdlvd+QrrCsk8wwqhqqChd2K1QAKnKnqp453ul8D0D6YmgDvRhS36q1TiCLLxqmV4AIrEidAgmBGUp7OaVDc0/7555280oNKDoA7mbSB0Krj8WBrgB0rQoyQ8gV8N4XPhgE5uIVAghUMabAXCXaJ/O0b+5pd++pDqANwnJDek9g9LaAdZk1mhNQUYgBVICoNE+3QeRz453OZdtaG2hbSn2lUtklDIMvMfi/ExOxaiIA95l5RBUHZZ6OTB3v44RGoBAAjzLjutDIHaHRxxiaiMLnDsg8AsOwTGhUIgTWQKFgZjAxBkmK8W4PTgSwASiwqFYjxKqYk+Z0VC50VC68qxSuuQPCw5b1d5HVm0IjHQIqomJURZljFBpxpgc+X4az20QbtjYDhsmTtlqtUxn4BjPvAtUUCvSZTEWBYzLPJ6Q57eqVTHk/DxjWKyuB3BWHutrlyHoJQiLMGWlgjwWz6cgD96CjD9qTanGEXWa20KzFVNh/AhGhM9nX5avW48Hlq/SB5U/h4cdW6BW3PqSDNAVFISq1GDMUOCpxfFzqeBcpGA4onmDWX8dWrw+NTBJQG36LKBSRB1Xk0xPd7kXT6KU7IgOGahqMtlrfIKKPa/HFJCOyOYBDc09vS3LeyyklAAIAE0S4JLZyVWylp4q8l2BGrYJjDt2LTj3xSD7mwD1owdwxoBIXRkIBeA/IJjRgAqwFmAGfA+NrcOXN9+n51yzVG+5+TO97bI2mCkSNCmaC6LjJhE9IHMXlRVegeMiwXlgJ5NbQKqkiFHVCFCsUKvKViU7nr0ot4PLjDsMAA8DX6/WZgTXnGDYneJHUqFLfMM8R4NR+Zo7MPEnp3WoArg2Nnl8NZKVlzdo9jFUrOOXEI/gjJx9PB+2/G8EaIM2B3MF7mbpaKuL9KTGkMhVQaJmbEQwBiBhwCdxEG1ff+YieffmtcsE1d2knyxE1Ktg9F3pf4ni/3FEHhAhAAMWNYaDnVIxfQYS6qhRRMIci8ksB3jfNJPkdgQEGgG82m3sY0Pls+ABVHQAI+kQ4Mvfm/f2cxkQwvEkP4JzIyG8aFXFZBhmkeMfxh9HnPvxHfMABSwhZDhlkUFUwFybm+RxfhDYw6oFAgaSHm+9ermddeIOc/atb1dRi1KzBm7oJvyV17EDIATShWEeEc2Prr40DjaAgUUfMsYrc4YGT2u32w1uDCbQ1iD9aqx0Aay8l5l0hkgiR9cw4pZ/xWxLHDkBSSv0EkX6rauW+OFBp97Fg7hj906ffzW9/3REEUfh+AirS2a3q6rwqKB+A2QEG+I9zfyuf/fdfilOFxiGOGOT04cSZWItrjQDEAH4dW/lxJRSvAqvqUDBhuTj31ole784XygTzQonfaDT2JubL2Zj5rJo4ZmuJcfpkal6bOe6XUtUA8DhD/7EZ+xVxSMn6Dr3tNYfST79yujnisH1Iun2oczCGn7fEP2t0QADZEB4WmnkcfvBudNwBu9H1Sx/DurUdrGzEeMhaPSzzHJfZWAZgP+dpoRO6OSDNybBVzZR5BjG9vRqEFw+ybE1JC30xGcAApNFozDDMlzPzEgIGjiiwAP50MjUvzz11SgWrAHicCV+thTJhGXl3wH/5wTfzmX/zIW7WY7jJPowx24TwT2cEgYMYLlMsnD9KJx29D//+gaf0oUdXoVOv4H5DeljmOCopmoCwQJQOdkL3RIFOGOJQNQPxqABvqBtzXj/PO9MiwG3OgGGcH1fj+EI2fDgp+o4oNAR8qpuag5ynLggMIATQI+Cr9UjWGqZBu4e/+9hJ/Dd//i6SfgLNHYwxeHGPgq2Fd4xGNcBpr9mfl6+c0NvvXY61kcEyQF/plIeFiRTALAUdmHu6PWBtE9iqZiCaLcxHJmn64xdTA2zpdM80zCepal+IwwDAn05mU8Q300TiG/VIlscWeWeAL37sJP7L008hNzEJBsDM2w0LZ2MgsDA+w9tfdxC3J3q4/tZlur5RQU6Ew3OhIR6RAhhTpSXO0+/iQD0RM5CR4d3jMJqZpOnFJW1kWzKgcLrN5rsN8z+IyICJwowJH+tn5ogynBt6pToU58ehXFePJJ+YpNPfdQJ98X+9l9zEJCzxi2Jy/qA6M0NhIIMeXnfUPnTVbQ/rk0+tx/JmVVtOsLf3lJb3lAKYo6DdPejG0KioMqnmzHRUHIYPJGl655b6A7OFdl9HRkYWEXAhgMAQU98wnTzI+fWp4yHxBUAVivut1R82Iul3Juk1L9+Xvvf3H2EdpEWNkHacaijZAKoEwx4vX7Ir/eSqOxUiuMuyvizzNENBriRACmCxCMWiuCk0GhMRiKCg4+JK/LMkSSa2xB9sKQMkDoLvMPPLGcj6ROZAp/TH/dwMSoerU/An4cx6JKtVUbOGfvaPHzdzZo8CWb5dzc4z+oQghOsPMG/+KMUKXHLjfapxgLUAjs6F/TTnlwDYxwutNUYfCg1CUU+MporslqTpT7eEAbyFdv/1zOZkBTJhtjUA7+5l7EtO1qGoQtECcHHA8mDAKoMUZ/zJ23nfA5bATQ52QOJvQHdMrQU/meKTpx7Dxxy4mGSQYWkl0FsCo1XolHEnABkI7+rnZrbzSKAGioyZ3zZSrx9bGgG7tRhgSmi9wsA/gSAMRUqEdySe9xchBtBhwsWRlbMrodxpSH8bGfH9FAfutRAfe+drSbr97RDtbBkHyFjARKDQ4gvveQ0750AKXB4ZycqobgMDgFFVvL2XmxKWUioyyC9gQzcHvVATNIXx1CqVXzDzEaqSQ4sy4Z5OaFKB82IrF9RjuSEwusyy3hwazY3BZLeHL3/iJD7k0H3ID1IY3vHbkNgYSG8Suy2YRdfe8bA+uHwVOrUYi3JPi0QoA02ZohzAQlG6PQ50PYGsqiPmPaIwHEnS9DJs3Mu0xQxgAFKr1WYHxlxmjHkFFdCYATOsCu62rNcFrA8aQmYYs4jB4gHDGCQZDtxzPr726fca4z24BNB2Ag5AvQOx4LAlu9BPf3OnpgooE47MhN0Q/Cvhiocs6/+NrJAquPiWY8OvjKJg3yTN/vP5miAGIK1WazS0fBEzH0qqg4zZzAahBoDYIGCGsQZ7eaEPdhP+YiexewnIMcM7j0+c8lqOR+sQ53cO4pe+gCt1+MRh3/0X0vtOPIyzfor7AqPLGRpiQ3eXgeKa0EoXAhZFH4ArOjIGhu1poyPNb0+Dr+m5MmCoNhVSPY/IHEEqgx5zsJ9T+ptOYmfknvqqGFXgE5O5+ULPmdflwjOdQw2EzAvmzRzBiUftzxhkw4aGnYgDBrAhNHd4z3EHUiMKMEHA0sBqAN0IBh9VJSaCAHjPwPF8ECVMAasmhs0HRlqtM0t/YJ4rA4pkq9X4J2PM8aQ6mAQFe6Q5/Vl3YIwCHSZNVXB0P+PjspyAottpLREeIyDtD3DAHrvS/PmzIVkOpp2JASVhggiUOuy/2xxaNKtJeerwaGR1OuzpQdgvcxQ6j8QazADRZzqJmSmgBLDqJTHEHx1pNk8vAxnzhxhgALhms3kikfk4VNOcOZgjio/1c44V6DIBxiAwBiERJochUgk1rzGkkqY49pA9CVEAEcXOeJQNnPOIR2p41YGL4bMcyw2hSwQ7DSNa5JXmeaEcwO2Rlbki+J+dhGsilAMG0NwY8/Vms3nE5jSBN810a7XaHCZ8G6peAIqI8KmBM3MUlAOYIGgbCgsCiBCX8b8HcFPAmohHGIQ4bL/dCV5AOyX1AWYDKnOWo1+2mANmrCXoU0walD82zPgXkIESsB6KcRAWidL7+zl7JiIiIaLAEH+zxCY3qsPwJrZfAmu/yMQLoJr3VPnkyZT3dJ565Q/VRSnMHVLnkInHU4b159VI/ner4i+JrQSimDHaxOJdZgHO7VCQw5aCvkQEOI+9F8xEPQ6RgrDS8EZgDwGYJyBDwBr1mhAwCeAVTugdiec+kYFISoQjW43G6aUW8KYMKOx+vX4MEX2IgTQxbA/JhV6bOe5OA9hmKhBrEYJdGbB8oRH58ypW7jNQZoJ4xZyxFs8eaxKc30kZUDT9ggjwgjkjdWrEAefe83pDOiS/FGxC6BzUeXQVGChQBzAJwlsGOe/uPA2gTIAzxnx+JI4XTYuMphhQ9Bcz/y0B1gOoEeO01DNN43YExe/iQPtRgIAIa6zBWhXMzxz+qJ/zXCU4JnjvsRPMRvxhHSACRDCjWUWrGsF5gU4L6WooOjtSKAJVZIbxr/XQP2hZbfm9k/o5l53EnonHEEV/OaT3kAGmjPmPJebjoZr1CebYJOcl3tNgqqql+G0c6ncake8TUCHCUU7pT3u5+fxkZj+S5LzAK6UiqMchbBhM9W3unNTnIhzVMuwkAhNhheWpSOjqyMgZrYq/uFmVzFjMJcIgCvWcRiyMIi84xHk6OhfqERgqnoD3NZvNJUNTNB0w+ggBcKrSdMrHDxyn0/APAeH60Ig4j3f0Mn61E54pCluig+tAWMOADnIsmD2iQTWG9JKtXFzfXt4AYGZVFTgQVwDcbFm/WQ/lECE6pZ/xahW8OfV0dwV6TsVKF4QqAAfCiYnj34eRCjRnopqI/DGAz6HoYoIfGRlZBNU3sqpPDZtXOeVdVJBh41awvnOYk+V0SuZ5higSYCoMDQFUnQBE6A5SiHOgnZr2CkzTYFUp/oloBsJCL3RgrtQB9OAkp08kjuepUuQdDVSwvoyWBgCWeE8H50IDZmaCMvOpKJouHAOAiLyFiVoeyGrEdHTuyZWg07TLATNjYI22y8xv+lwRAzCqoMDiqTVt5L0UZBg7rRVSLTrxQEXDlyipKkZFIADGFPh8NzF7554+O7PufhGH4kEYyT3yLEe6ERJHOCbJ2aiyKHIm2mOs1TpmygkT8HomICWiJbmnBa6ohU6XfgvFIjDWBBbnxsabTcANhqIJMFsDr9A0d8BOHIKiaEcErMHq8Z6ubffUWEbTF2Y3Q9H49fHJxJzUy8xPAipgemOQW8PT3ykBsK8Tmp87DFSk4K++FQC4VqvNJuBQAqkDeEnuqQaF2yTWFQBHJzmPesWvI6OXRkaqwEZFil1FEVqLNeNdPLFmXGHNzumICYC4QgMsY+X6LiaTHKG1GAORYMPQQwbCfklOIh4/Co2c2Yj0EGUsUKWhCfclcnpY7tkBXE4BHQsgZGY+jIjmiWoeqfLtIetyJoyWJZ0h8tcHYQ/nad8kIybCVZGV8WllHwUw2ytCZrQn+3hw+SogsDtvJORyiCpgDO56dBX6uUeNGQu8wGHjweV7LGsaWPxnxcoxvZQ+0xlwoIVvROkfK1BEbGDYkBatxXu1Wq39mFUPAMAKaEiEJ63Rv6+H7qLQyHomjUqooVHGvU4EKgJHhJQ2+IkchLleUPOC1Dvccs8jWtjPndP/wudTVe57HlstwoQxBWaKktukMrbUFp3yC4TwntRTtUxUG1BEANYR9LuRlYtqkVSJSECOmCsQOdgq8x5l0kFegbTTR48UP6pX5TITYHfnaUGWUzP3GAB4LGC1RBgTpREtTNWwOjRLlHbxQivCQG+591FFku2YVTCiMsIpp/021VLxUO/A1iBp93HD3Y+BA4N5maeWFpHNsD89gGIeMe4jYCAOtxjSliommLEmtPpwwHo/qY4D0G4PcRggCIyqKohoX8tEC6wxGO/28KG3vopOOOZA/taPLpely57QJ7odPB4YDaNAOWR4EdSJQcyYlQtCKPpltKRlpvyyXOjuaqQ33/2ILr3vUT3gZbuT9JMdpBhPhV1P+4BLSvtQBYJ4Y+a4BOIdTKOKG66/V29b9pSG1Qj79DIym4GT54uSYaMpM/6tbjzK0FyY4XMPzRyQ53j1YfvQynUdfWL1OKIwgELmMIAWMcHlHvNntejU006g35z1F+bSb33afP4Db+Kj95hPM42BSXLETmCISgREn+a3HAgvyxzVFFjX7uLsS65XWLtjhKJEhWPtrQfSbvG5OGDQBly2IWITAfJBcUdE+MX192rqBS0AL8sL2Jk2Z7KIEFiLbJBhstOH6yWIs5wOXjiHTz/5OL7wG39mrvjhGeZtrz6Yu/0Exhgoc8PSEJ8mIMkc/MQkNBcceejedOQR+9HfTQ7w2Iq1WL5mQrvdPj7ypR/49iABVDbKFIb2cIEXWpjmNF6N9LIblsrfjXc4DAOoyPYF5lQKYosvzM4zMSkbQJ0Dhxbjq8ZxyY33S1iLsZcTmqdC6Sb50dR7K5A7wafe83rec/E8LBhr0q6zR7HXorkUNuuAF4AZgTVljqEgoGWHzpqMgbUWxjAcAdIboAgCGIsWzMGiJfMJaY753/4Fnlz2ONrEU9EANsLHgVdnnu9rRH7Z42twwW9u1dPecSz5dg/G0PaT/kG3GF2aTnxVwIbFqyQKsj68KGw1xo9+fp08snI94lYVr2gP2JR6v3GCSlhrWHPnMKMS4XPvfxO3Fs4BBmkR62Q5fKcYHgxHm8PfpnLwhlkV61QUhAJOnrJtzDBlPiFZDteZhEIxe6xJpMC44SlnNN0eDgAc4oR2VSJvmb/yw0s17fRA2y0noGLmPk82IX4hkag0p0l/H+JzcBxixeOr8c/nXSMUB1ic5nRILjTYTAnRA1gDQLyg1aiCiODWteEm+5BBClWFMQzDDCLAGgaIhlst2kzQ+1UVTIQHlq9SOPe0Gi4TFXNZUYj5s0dI8xx9a7RH9LROVA+gqYq39DOOqzHufuhJ/ODCa5TrlWLOa/uUtwrcUWWDpNsIqI6WcBgVfiDrQ5XAcYgvnX2lX756AlFo8YZBMS8gm3HACYC1DGiaYdG8GdQYqcMAsMYU41XToW3v8ejKdWKYpVixQCsZqksVQGAZ9z36lKaTA7Dhp0mrFpzAoXsvIvUeKTMmDSlv5qIGILwidbRXmoOqEc74j//Uh+5fDlurQGR7MIGBaguIG0BcB6ojxYttmWkKMOjAOw/TrOKK396lP7j89xo1qzgoyelIJ9TfRPq1xPvXMmEisKrOYZ9Fc4niEH4zdXBmgmYOT6xcD8MEKco6y1jZ3yGq/UoUmoeeXI2Hl69ShMHTIhcmAnKHow5YgtFmHW3xuNOy2mltGhsBdwDe1cuoEVhdNznAR7/0fXHOQZm3gykq4/2oVryCaHr4AiQdiMvBlQhPPbkOH/76z8UT0BDl0wbOyDPkahaKRyxr3zACG+Dw/RZvNvNUVZC1WLN6HPc/vkrjKDRanKXcbvfvhepD1rDt9FK55vYHFaEt0vBN/BjSHHssnEtL5s+BzxzuC1izzUQFQwBqTy/01m7CQaOCK2+6B18+60I1I3W47dUpMTQ/umGNDdIuNBsUsIko3v+lc/yTa9rKcYh39XJaIIoUm++qUgBLIyvOC2aMNHDk/rsX3d+bmHARhUYWN9/ziK5Y20YU2kCBVd77OxhAqqpXiCrCwMi5V9yivvf0xImI4J1HNNrAsYfuzZJkeDS0eIKL0VPdjCmaBOHNqadDexkFIzX8w3d+od8860INRhtFeW97JghEQNKFDCahbMFhgNO/fr6/+vZHNGzVcFw/p+NyT5Obcbxa4jsriHGfZfWDFIfsvYh2220eaZpttghFRLj4mtslz3Mp1/Lc0uv1VjEA5N5/1zmfNKoVe+3tD8glV9+q3KzCOf+0N9Hc4dQTDqNWNUbHi94QWbHPUgF2AD6UOFrkCaZexae/do7+y1kXiB1rFosXXmxtoDJvH7Th+5PgMADHAT7+jz/z377kJo1G69gnc/TeQW42F/UMGRADuNmSrFOBSzL80asOJGzG/osqKAqw5ok1uOzGe7RRjeGdJ1H96VBQudfrLQX4MiKy1rB8/szzpbe+A44CuHIrydCWQRQL586gMDBg73FvYLSPZ+5xzAE0VPHZXs4LiRG1qvjsP/9Uvvwv54qpFK3gL1p0RFyEpL1xuH4Ppl5BJ8nwnr/+vj/r4hs1alawW+roE93MEJ552IsBdAHcFFkNiaCkeHTF2uGyqY3DVC/gWgVnnneVPL56QipxFHjVlUr0S5QFeQaAIAweAfCByFo8+tQatLt9vPnEI5mNBZWRC4cWFAX4q38+x99w50OIqhW0vNCrM8/PBq07EOoqOCzN6YHQ6kQt1l9dfbs+tWqdHnvk/lxp1eCTrEhrtkW2PHzPrAffK7JhM9rA/Q+v1Hd94Wy59Kb7NRypY1Hq6LO9zDS0yOqfTfqXWdbLqqGEUBAxHlu5Tj/ylldyEIdTzci58wjHmrjh2jv0E1/5sdQqoSeiQEW+OdFuXwLADsN4k2XZ41EQBER0fK0SZzfe8ygve/AJXTB3jFq1mIw1WN3p42++/hP/f352hc5o1ZAaxtsHOe/lPG3OGW/KhJoqDs88rTOsq1tV/P7Oh3DJ1bfp4nkzaM+9FxEFFj7Ly7Yc2jqEJyqw/f4ENO3D1GOQtfjuBdfrB798ri5bsZ4qY3U6fODwyX5uqs9C/A21MiBU0E2hkb4qQmuwtt1Du9vHG193BDGK4T8z2sCjDz2pp/7Fv8p4p+fDMIi9yL1g/lCSJDkAnb4IlQHoaLN5gbH2rQQMxrs9E1nDi+fPRqtRoxWrx/WJNeMYqcZoq+Iop/TJydRkz5Eew7mdAMDPYyMX1yLpD1KETnDqiYfTR955Ar/i5fsQRKCDFF6KBHGLOiuGjFNA8gSSDmAlAyohAMK1tz+kX/3JVXrRDfeiUY1grMUbBzlOLlcq5PjDY0NSYv0/rYTys8jIiBbJ3ninh0++83j68/e/2cB5XHL9UvnGj3+lT64d99UoJOe9OpFXd7vdG4eINm3CXACojYyMfJcJpxZbSNSlmfPeC4LQchxYGqhiL6f0mW5iCBsK9M+11oESM7rNkp5Xi+QxazTp9lALA3rn64/ij538Gjp0v8VAHAFZBqQ5vJch6FhuS6FpV03l8j4phit8DiM5wAJEATDIcO1dj+m3zr9Of3Hd3Uhzh7F6BV0oTus7Oi0XmtiECM+paknAv9Zjf4cljbwHmNHpDXRmqw5ixsq1E1qvxj6OwlhEyIl8qN1ufw/T9kvQM2gYWvX6HxPRx4j5ZcwcldsJFVCfEmNvL/TZbmYUz2/jxxC4Swi4Lg7k4mooE95xr5egUavoYfsuwpuOPpDe8MqDaJ/d5hIq0VSrILwALt8ALYgr3lEdMCz4JRnue3yt/uqWB/T8a+7CLfc9gdwLanGAILCQ3GFCRU8ZODotV57Elo2MaqnNOQFnNGO/Cqph2byVe2+ICIE1JKIQkTVQ/eR4p3MuNlnuQc/A3Clhrdfr+wVEi0U1IGO+wsxLjKqbIOIP9zJ+Q+a5g+c3cj/UnBEobrYGX6sFEhuDLM+10xuoimL2zBEctOdCOnDP+bT3wrm0x/zZmNWIaG6dC4i7DGUfX9vWTj/FsifX6T3LV+PWZU/p3Y+s1nWdPgwpVSOLuFKh0RkzMDY2xssfeURWD/pyYir8PxLHk3juI6PTc4FHDOlXG5F3w0KbQAAdL7tZVqvq5Wme/8tgMHgSm9msYp/FShgAfnJy8h4A9wDASLNZY6IfiQIVVVxasXJ47rmqz3EkcDPhnJQIqiNSGAPvPRrNJlWrNSRJXweDFL+99T698pZ7FaoIrEGtEmGkXoEXmSqGjE8OkGU5ktwVDo2AyBqMNSJUqjXUG00aGRmhuFqhLE3h8hxMzPNUCHh+ekwAzo2MdIlQU/UKigTyt977b4lI0O/3V02LZje71ubZZlk9Nl6kTROdzjljrdZHwXxMIJquYDIXxYF8YJBNTck/n2NA6EHhVGGcx8xZs2hkZIS73a4O+n0d9PuapalmeQbnHJxzWLW+U+Ymxf0F1iIODKpRgCiOEccRBWFEtXqN6vUGMTNEBOI9XJ4jz3MoESrPIxuXslHhitDq3aHVuqoIEKjIk8aYr7fb7c5Gt/csS8jtc9A0Lf+mASDi6a+Z9DcCoCaKX8dW9s89Heo89af1km6pJOUARETJMJkSsKvVatRoNEhV4ZxDlmWa5znyLFOi6cPoxaqyMAzJBkHx0doic1eFiMC5opfBWosszzXLnZrQUk0VugXSPzQ9K5lxXiXwEQEiKkTMHnpGe/36ThnouWmC/IzHbgGdPAAzMTlx9UirdZYh/hOCJgS1Z9cjv3snsTXR5xTGbe621lijSkA1rqBaq9EQtnblkAczo1qtEopWGNr8u2jZ0qkQ7zc0lhFNMQMA1AuIWasgnePVuGcwQDLNVE7DTkFQfL8a+Y4hxF68MsXe+yvaxcJXU8rTczbDW6p9bKz9jEAeVOY4VMgaAs6qhZ6w5aujis4xwtqitkBxHNN0IHB6QiYi8KUJ2tzLOw+REuQrib65hC7LUhUijDJjpBy92txC0GL1wsYPHqhDcW4lkNsC1oqoKpGBaFuAj+J57BXlLRZVgNatW9f1ou8VkZ4HqCqitwdGv1cNfDhcaL6F5mcdAfAiNgx1urRuDlV8ttdzOWmaag5Fw3mqqiKEogbdSHgMgHMroV4ZsDZKI9WE4pI4lMsroTQKaguIrPf+Q51OZxk2LHfdZgwYmiLb6XRuFtVPESEQIt9UxZWx1QviUBrlYgt9Dtw0KPY7ryFSFkEYhdusck9EEBHkaQplxgwnaEFxQTWSMxsVn9AwSVT8qhLIebVQf9Cs4KJKiJAIF4RWflixEhULv3MiiryTf2tPTp5fmvMtXt73fAMXAWDTNP19FIbzjTFHCJBFAN8dB1oB4YDcUTbVnP3MDIgBPGBZrwqNhgBmzZ7NYRhS2Tm21ZkgIlizeo1kXjBLhJYGRi+rhfqAZcRe8Wrv6XeG9bvVwDdBxhLR0tDgd1GAG0NGWIS+jpgq4v01E93Of9vEZbwoDJgS4CRNLwrDcG9mPlhVU6tq7oisdlVxiPOkoGfMEYb7Fq4LjS4NWFtRRLPnzeNNbf9WqwwzYzAY6JrVa9RC8ZRlPBJaxLlHqIrVlnW2KP0gtr6tSvBe2RiyIHQgGhY9tDkxxSr+Dqf6pizLutMRhOdRrX5BDBAAmGi33+eduwBEFVXNQy/4RWTlrFrolTYsa90sngLgqcAqA4gqcbHSZhtUyoYalaUZvHgwM0IFKl7RGhsjBtAl4GuN2I8HBqEqZs6ZQwBJ7pw3ChHVhIkiFbknyfI3dbvddXiBa4xfaMPmkFJ+otN5j4hcSsQVBdwIgKsroX69Gfm1XEQPgo2fM2UAjBPwEEONF1SqNSLath3Vvd6kqng47xBGMS1cvNjstvtiMzI6yup9MQXvFSOjY5QMBsiyVAEqbD5T7EXuTrLs9YPB4Knn43S3pgnatAkiT9L0vDgKd2fiQwTqYgFWGMINgdUxBS3xQigXuWKa/f9VSBqIYvbcudvU/hfRVaENo6NjvGDhQlOpVkhEEAQhOp22qioUijzPkSYJmI0C6g1zRby/Jvf+zf1+fwW20u7orbXCapijuCRNzw8Cy8x8PIgoUHUZE90cB7rKsC50QrNUKQUhhOLaKNB7LGvNBpgzb57ZVvZ/GNpWKhUaHRvjZrNJRATxvticqErr1q4VKZlf7K3m4eLuyHv/k4lu9515nrexFbenb+0dYgSA0yy7KgjDe5n5RCKqk2pmAVpmCTcGxRDzEq8UlWDWOihmz5jBI2NjJNu4iXcITQwzbWMMjDFYt3adjI+P67Adk4gcgAhE7EU+3+l2/7yEF7Ya8bcFA6ag8jRNl7IxFxumg5h5d4FqKOpzIr4lCvThgPXJsihDUMydN4+jKNpm5mdTZ2ytLX1CT5984nFZv25d0RtL8AQiIopUdZlXfW+n0/n+JojEVpXYbXWGNpJHms2/YuYzQAggyJiAAYFdCWtbZuyx9962Uqk8TUJfKDM2PHaswJOICC7PMTk5qWvXrJHu5KRCFWyMQFXL4pOq6r971b/udDrryyTLbZPkENv2TKlrq9U6lFU/R8wnl384hSqUyBARoiiierNBtVqdKpUKBUGwEZq5KUH/kL3fFJ5wuUOaJjoxMaGddlvSbKrfTYrOcI4UgHr9jYo7Y2Jy8rfPhuPvLAwANnly3mij8UYwn0HMR5bxfq6AUxEjIsxEiKIY1XqNqtUqVWs1CsOQirX2z23dcQHaeWR5pmmaar/X106nrXmeQ4oqmpZ7fAhEIYpy6/0C/9V2e/I70wi/zR/o9mJOTPD0SmSrXj+FmT8KomOIOSwDqZQKApKIEDORMRbWWrAxFIYhiIjCKII15QjstBw0TROICLI00zzP1ZWjpuWT9oZEVyIKUAz2Q1VuEe//vT05eQ6Kx5U97VGL/1UYgM2pdKtafTlZ+25ifhsT7UFlMRWAU6gvhkkKhuiwsXDq4XkbOWyd5mSVmIc/oETEBIRT9QBgLVR/6VV/0ul0fv2Hyob/1Rgw3SxNV/Faq9V6A6u+DURHEdHuRMVQ4tSTU4vdo16L9gwZinZBXxBUhyWJDRn1BqI/AZGbPPDrPM8vGgwGT2wiFNvl8bY7whAvY8NE//BUWq3WPgAOIdUDFNiLCQsAmg2gBSKLqUdCbqh2qaoHdJJAE0q0SlUfJdXbxPubOAx/Pz4+3t5MCL5dnyu8I01RP+tDnQGYer0+RkRjRNQgoqaIxMaYgLx3uWrbWukmiaxPkmQ9gN4zMHuoebKj3PSOeGgThjxfgplpUPEO8QTtnYUBz3at9CzXPh1s3fmX1r10XjovnZfOS+el89LZduf/AUPi+A1jhlSsAAAAAElFTkSuQmCC';
function spr(im,x,y,a,s){if(!im.complete||x<cam.x-40||y<cam.y-40||x>cam.x+innerWidth/cam.s+40||y>cam.y+innerHeight/cam.s+40)return;g.save();g.translate(x,y);g.rotate((a??1.5708)-1.5708);g.drawImage(im,-s/2,-s/2,s,s);g.restore();}
let cam={x:0,y:0,s:1},U,Z,C,S,F,P,T,calls,rcd,sup,saved,kills,time,zt,over,build,buildKind=null,msgT,msgS='',callK=null,fp=false,ct=0,order=null,form=0,uid=0,wave=0,nextH=180,warned=0,BAR={},wk=null,nk=30,used=0,rg=0,gid=0,gpend=null,pend=null,rq=1;
const CAP={s:10,p:8},LIM={s:{hp:70,sp:80,rg:230,dm:2,cd:.35,dl:12},p:{hp:40,sp:70,rg:150,dm:1,cd:.6,dl:7}};
const gm=u=>u.g?U.filter(v=>v.g==u.g):[u],rInt=()=>used>=8?600:(DIFF==='hard'?240:180),QL=[1,2,3,4,5,6,8,10];
const civilianCapacity=()=>S.length?40:0;
const civOk=c=>!c.saved&&!c.dead&&!c.f&&!(c.tk&&((Array.isArray(c.tk)?c.tk:[c.tk]).some(u=>U.includes(u))));
const COST={shelter:3,base:5,hospital:6,depot:4,tower:6,radio:4,command:8},COMMANDER_COST=20;
const BASE_X=WALLX*CS,inBase=e=>e.x>=0&&e.x<BASE_X-8,isBF=f=>f.k==='t'||f.k==='d'||f.k==='q';
const JOBS=[{id:'farm',n:'Farm',x0:50,y0:190,x1:270,y1:330,c:'#6f9a3c',d:'+1 supply / 75s each'},
 {id:'clinic',n:'Clinic',x0:50,y0:380,x1:270,y1:480,c:'#d8e8e8',d:'faster healing in base'},
 {id:'repair',n:'Repair',x0:50,y0:790,x1:270,y1:890,c:'#c9a24a',d:'fixes walls and towers'},
 {id:'work',n:'Workshop',x0:50,y0:950,x1:270,y1:1090,c:'#8aa0b8',d:'+0.25 ammo / s each'}];
const JMAX=8;let JN={farm:0,clinic:0,repair:0,work:0},JT=0;
const onPlot=(x,y,m=25)=>JOBS.some(j=>x>j.x0-m&&x<j.x1+m&&y>j.y0-m&&y<j.y1+m);
const jobCount=id=>C.reduce((n,c)=>n+(c.saved&&!c.dead&&c.job===id?1:0),0);
const idleCiv=()=>C.filter(c=>c.saved&&!c.dead&&!c.job);
function jobSpot(j){return{x:rnd(j.x0+16,j.x1-16),y:rnd(j.y0+22,j.y1-14)};}
function campSpot(){const s=S[0]||SHELTER;return{x:s.x+rnd(-65,65),y:s.y+rnd(-55,55)};}
function assignJob(id,d){const j=JOBS.find(q=>q.id===id);if(!j)return;
 if(d>0){const n=jobCount(id);if(n>=JMAX)return say(j.n+' is full ('+JMAX+').');const c=idleCiv()[0];if(!c)return say('No idle civilians. Rescue more.');c.job=id;Object.assign(c,jobSpot(j));c.ang=rnd(0,6.28);sfx('click');}
 else{const c=C.find(q=>q.saved&&!q.dead&&q.job===id);if(!c)return;c.job=null;Object.assign(c,campSpot());sfx('click');}
 jobsUI();}
function jobsUI(){if(!C)return;let idle=0;for(const j of JOBS){const n=jobCount(j.id);JN[j.id]=n;const e=$('jl_'+j.id);if(e){const t=j.n+' '+n+'/'+JMAX;if(e.textContent!==t)e.textContent=t;}}
 idle=idleCiv().length;const e=$('jidle');if(e){const t='Idle: '+idle;if(e.textContent!==t)e.textContent=t;}}
function jobsTick(dt){
 for(const j of JOBS)JN[j.id]=jobCount(j.id);
 const pl=id=>JOBS.find(q=>q.id===id);
 JT+=dt;
 if(JN.farm){farmT+=JN.farm*dt*stressF();if(farmT>=75){farmT-=75;sup++;const p=pl('farm');RG.push({x:(p.x0+p.x1)/2,y:(p.y0+p.y1)/2,t:1.2,c:'#9f3'});}}
 if(JN.work){ammo=Math.min(300,ammo+JN.work*.25*dt*stressF());}
 if(ammo>0)dry=false;
 if(JN.repair){let best=null,bp=1;for(const k in BAR){const b=BAR[k],p=b.hp/b.mx;if(p<bp){bp=p;best=b;}}
  for(const f of F){if(f.mx&&f.hp<f.mx){const p=f.hp/f.mx;if(p<bp){bp=p;best=f;}}}
  if(best)best.hp=Math.min(best.mx,best.hp+JN.repair*3*dt*stressF());}
 if(JT>=1){JT=0;jobsUI();}}
let farmT=0,civLock=false,radioT=120,civRdy=false;const MAXCIV=5;let civT=0,won=false,winOpen=false,allMsg=false,cmpMsg=false;
function civTick(dt){let alive=0;for(const c of C)if(!c.dead)alive++;
 if(alive>=MAXCIV){civT=0;return;}
 civT+=dt;if(civT>=12){civT=0;const q=randRoad(260);C.push({x:q.x,y:q.y,f:null,saved:false,dead:false,bite:0,h:0});say('Radio: a new civilian has been spotted in the city.');msgT=5;sfx('radio');}}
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
function randRoad(minD,from){for(let i=0;i<200;i++){const x=rnd(10,WW-10),y=rnd(10,WH-10);
 if(x>WALLX*CS+60&&free(x,y,8)&&!park(x/CS|0,y/CS|0)&&S.every(s=>dist({x,y},s)>minD)&&dist({x,y},ENTRY)>150)return{x,y};}return{x:900,y:600};}
function reset(){
 genMap();
 U=[];Z=[];C=[];S=[{x:SHELTER.x,y:SHELTER.y,r:110,type:'shelter',c:0,cd:0,big:true}];F=[];P=[];T=[];calls=1;used=0;rg=0;gpend=null;pend=null;rcd=0;sup=0;saved=0;civLock=false;radioT=120;civRdy=false;civT=0;won=false;winOpen=false;allMsg=false;cmpMsg=false;INT=null;document.body.classList.remove('inside');kills=0;time=0;zt=3;over=false;build=false;buildKind=null;msgT=0;callK=null;fp=true;ct=5;order=null;uid=0;for(let i=0;i<bl.length;i++)bl[i]=base[i];BAR={};JN={farm:0,clinic:0,repair:0,work:0};farmT=0;wave=0;nextH=180;warned=0;wk=null;nk=30;questReset();initSurv();cmdReset();SAF=100;saf0=false;ammo=100;dry=false;foodT=90;intel=false;RG=[];hSide=3;
 for(let i=0;i<3;i++)U.push(mk('s',250,570+i*30));
 for(let i=0;i<MAXCIV;i++){const p=randRoad(260);C.push({x:p.x,y:p.y,f:null,saved:false,dead:false,bite:0,h:rnd(0,6)});}
 for(let i=0;i<30;i++){const p=randRoad(380);Z.push(zb(p.x,p.y));}
 cam.x=300-innerWidth/cam.s/2;cam.y=600-innerHeight/cam.s/2;clampCam();$('end').style.display='none';$('ec').style.display='none';
 say('You start with 0 supplies. Saving civilians and killing zombies earns them. Then buy your two watchtowers and hold the gap.');}
const mk=(k,x,y)=>({k,x,y,hp:LIM[k].hp,path:[],auto:true,cd:0,sel:false,task:null,carry:null,id:++uid,mode:null,rt:0,g:null,mis:null});
const zTy=()=>{const w=Math.max(wave,Math.floor(time/180)),r=Math.random();if(w>=1&&r<.12)return'r';if(w>=2&&r>=.12&&r<.22)return'p';if(w>=3&&r>=.22&&r<.28)return'm';return null;};
let DIFF='easy';const hpMod=h=>DIFF==='hard'?h*4:DIFF==='medium'?h*3:h*2,ZH=()=>hpMod(5);
const zb=(x,y,b)=>{const r=b===false?1:Math.random(),ty=b===false?null:zTy();let kd=r<.10?2:r<.25?1:0;if(ty)kd=0;return{x,y,hp:hpMod(ty==='r'?2:ty?4:[3,6,9][kd]),big:kd==1,kd,ty,a:rnd(0,6.28),t:0};};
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
function update(dt){
 const ENT=[];PB=4;time+=dt;questTick(dt);rcd=Math.max(0,rcd-dt);msgT-=dt;rg+=dt;if(rg>=rInt()){rg=0;calls++;say('Radio: +1 backup call ready.');}
 foodT-=dt;if(foodT<=0){foodT=90;feed();}
 if(time>=nextH-60&&!intel){intel=true;scout();}
 if(time>=nextH-10&&!warned){warned=1;say('WARNING: massive horde arriving in 10 seconds!');msgT=6;sfx('alarm');}
 if(time>=nextH){horde();nextH+=180;warned=0;intel=false;}
 for(const p of P){if(p.path.length){const w=p.path[0];if(step(p,w.x,w.y,130,dt)<6)p.path.shift();
   for(const z of Z)if(z.hp>0&&Math.hypot(z.x-p.x,z.y-p.y)<20){z.hp=0;kills++;sfx('thud',p);}}
  else if(p.k==='c'){const q=campSpot();C.push({x:q.x,y:q.y,f:null,saved:true,dead:false,bite:0,h:0});saved++;sup++;say('A civilian arrived in the shelter. +1 supply.');sfx('radio');p.done=1;}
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
function clampCam(){const vw=innerWidth/cam.s,vh=innerHeight/cam.s,M=220,cl=(v,lo,hi)=>hi<lo?(lo+hi)/2:Math.max(lo,Math.min(hi,v));cam.x=cl(cam.x,-M,WW-vw+M);cam.y=cl(cam.y,-M,WH-vh+M);}
function draw(){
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
 for(const c of C){if(c.dead)continue;spr(IM.c,c.x,c.y,c.ang,26);
  if(c.bite>0){g.fillStyle='#c33';g.fillRect(c.x-7,c.y-17,14*c.bite/1.5,3);}}
 for(const z of Z){spr(z.kd==2?IM.t:z.big?IM.b:IM.z,z.x,z.y,z.ang,z.ty==='r'?24:z.kd==2?40:z.big?38:28);
  if(z.ty||z.kd==2){const c=z.ty==='r'?'#ff5a3c':z.ty==='p'?'#9f3':z.ty==='m'?'#c8f':'#fa3';g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(z.x,z.y,z.kd==2?22:13,0,7);g.stroke();g.fillStyle=c;g.font='bold 9px sans-serif';g.fillText(z.ty==='r'?'R':z.ty==='p'?'S':z.ty==='m'?'!':'B',z.x-3,z.y-(z.kd==2?25:16));}}
 for(const p of P){g.strokeStyle='#ffd866';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.arc(p.tx,p.ty,14+Math.sin(time*6)*2,0,7);g.stroke();g.setLineDash([]);
  g.save();g.translate(p.x,p.y);g.rotate(p.ang);const s=p.k=='s';g.fillStyle='#000';g.fillRect(-20,-12,40,24);
  g.fillStyle=s?'#5d6b2e':p.k=='c'?'#d9a441':'#f4f4f4';g.fillRect(-18,-10,36,20);g.fillStyle=s?'#46521f':p.k=='c'?'#8a5a1a':'#2a4fb0';g.fillRect(-5,-10,12,20);g.fillStyle='#8fc4e8';g.fillRect(9,-8,6,16);
  if(!s){const on=Math.floor(time*6)%2;g.fillStyle=on?'#ff3b3b':'#3b6bff';g.fillRect(-3,-8,5,7);g.fillStyle=on?'#3b6bff':'#ff3b3b';g.fillRect(-3,1,5,7);}
  g.restore();}
 for(const r of RG){g.globalAlpha=Math.min(1,r.t);g.strokeStyle=r.c;g.lineWidth=3;g.beginPath();g.arc(r.x,r.y,10+(1.2-r.t)*140,0,7);g.stroke();}g.globalAlpha=1;
 g.lineWidth=2;for(const t of T){g.strokeStyle=t.c||'#ffe38a';g.beginPath();g.moveTo(t.x1,t.y1);g.lineTo(t.x2,t.y2);g.stroke();}
 for(const u of U){spr(IM[u.k],u.x,u.y,u.ang,32);if(u.k==='m'){g.strokeStyle='#ffd866';g.lineWidth=2;g.beginPath();g.arc(u.x,u.y,13,0,7);g.stroke();g.fillStyle='#ffd866';g.font='bold 11px sans-serif';g.fillText('\u2605',u.x-4,u.y-28);}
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
$('bp').onclick=()=>call('p');$('bs').onclick=()=>call('s');$('bam').onclick=buyAmmo;$('bsn').onclick=()=>spec('sn');$('bmd').onclick=()=>spec('md');$('ben').onclick=()=>spec('en');
$('bb').onclick=()=>buyTower(0);
$('b6').onclick=()=>buyTower(1);
$('ba').onclick=()=>{const s=U.filter(u=>u.sel);const on=!s.every(u=>u.auto);s.forEach(u=>u.auto=on);if(!s.length)say('Select units first.');};
$('bu').onclick=()=>{const s=U.filter(u=>u.sel&&u.g);if(!s.length)return say('Select grouped units first.');s.forEach(u=>u.g=null);gclean();say('Group dissolved.');};
$('bn').onclick=()=>{rq=(rq+1)%QL.length;};
$('bq').onclick=()=>{let s=U.filter(u=>u.sel&&u.k=='s'&&!u.carry&&!u.task);if(s.length<2)s=U.filter(u=>u.k=='s'&&!u.carry&&!u.task);if(s.length<2)return say('Two free soldiers are needed to rescue a civilian.');const civs=C.filter(civOk).slice(0,Math.min(QL[rq],Math.floor(s.length/2)));if(!civs.length)return say('No free civilians to rescue.');s.sort((a,b)=>dist(a,civs[0])-dist(b,civs[0]));for(let i=0;i<civs.length;i++)sendRescue(s[i*2],civs[i],s[i*2+1]);s.forEach(u=>u.sel=false);order=null;say('Two-soldier teams dispatched for '+civs.length+' civilian'+(civs.length>1?'s':'')+'.');};
$('bx').onclick=()=>{let s=U.filter(u=>u.sel&&u.mis);if(!s.length)s=U.filter(u=>u.mis);if(!s.length)return say('No rescue team is active.');
 s.forEach(u=>{clr(u);if(!u.carry)u.path=[];});say('Rescue cancelled.');};
$('bl').onclick=()=>U.forEach(u=>u.sel=true);$('bd').onclick=()=>U.forEach(u=>u.sel=false);$('er').onclick=reset;
function tap(sx,sy){if(over)return;if(INT)return itap(sx,sy);const x=sx/cam.s+cam.x,y=sy/cam.s+cam.y,m={x,y},tg=pickT(m);
 if(pend&&!(tg.t&&pend.t===tg.t&&!(wk||order||callK||build)))flushPend();
 if((wk||build)&&LPT!=='mouse'&&!confirmTap(x,y))return;
 if(wk){placeBar(x,y);return;}if(order){setOrder(x,y);return;}if(callK){dispatch(callK,x,y);return;}if(build){placeConstruction(buildKind,x,y);return;}
 if(tg.t){if(pend){clearTimeout(pend.h);pend=null;dbl(tg);return;}
  pend={t:tg.t,f:()=>single(tg,m),h:setTimeout(flushPend,260)};return;}
 single(tg,m);}
function flushPend(){if(!pend)return;clearTimeout(pend.h);const f=pend.f;pend=null;f();}
function pickT(m){let hit=null,bd=22;for(const u of U){const d=dist(u,m);if(d<bd){bd=d;hit=u}}
 let civ=null;if(!hit){bd=24;for(const c of C){if(c.saved||c.dead||c.f)continue;const d=dist(c,m);if(d<bd){bd=d;civ=c}}}
 return{hit,civ,t:hit||civ};}
function single(tg,m){
 if(tg.hit){const on=!tg.hit.sel;gm(tg.hit).forEach(v=>v.sel=on);return;}
 if(!tg.civ){const ti=TS.findIndex(t=>!t.bought&&dist(t,m)<34);if(ti>=0)return buyTower(ti);
  const pi=POSTS.findIndex(p=>dist(p,m)<30);if(pi>=0){const s1=U.filter(u=>u.sel);if(s1.length)return stationPost(s1,POSTS[pi]);}}
 {const bd0=tg.civ?null:bldAt(m.x,m.y);if(bd0){const s0=U.filter(u=>u.sel);
  if(!s0.length)return say(bd0.name+(bd0.done?' (cleared).':': select units, then tap it to go inside.'));
  return enterOrder(s0,bd0);}}
 const sel=U.filter(u=>u.sel);
 {const hq=HQ();if(hq&&CMD.on&&dist(hq,m)<30&&!sel.length){if(CMD.in)cmdOut();else cmdBack();return;}}
 if(!sel.length)return;
 if(tg.civ){const ss=sel.filter(u=>u.k=='s'&&!u.carry&&!u.task);if(ss.length<2)return say('Select two free soldiers to rescue a civilian.');ss.sort((a,b)=>dist(a,tg.civ)-dist(b,tg.civ));sendRescue(ss[0],tg.civ,ss[1]);ss[0].sel=false;ss[1].sel=false;say('Two soldiers are going to rescue the civilian.');return;}
 moveSel(sel,m.x,m.y);}
function clr(u){u.enter=null;u.cm=null;u.po=time;if(u.mis){if(u.task)u.mis.q++;u.mis.m--;u.mis=null;}u.task=null;}
function sendRescue(u,c,partner=null){const team=partner?[u,partner]:[u];c.tk=team;for(const v of team){clr(v);v.mode=null;v.fl=null;v.task=c;v.path=path(v.x,v.y,c.x,c.y);}}
function rescueNext(u){const m=u.mis;
 if(m.q>0){let b=null,bd=1e9;for(const c of C){if(!civOk(c))continue;const d=dist(u,c);if(d<bd){bd=d;b=c;}}
  if(b){m.q--;const mate=U.find(v=>v!==u&&v.mis===m&&!v.task&&!v.carry);if(mate){sendRescue(u,b,mate);return;}b.tk=[u];u.task=b;u.mode=null;u.fl=null;u.path=path(u.x,u.y,b.x,b.y);return;}
  if(!m.warn){m.warn=1;say('No free civilians left to rescue.');}}
 u.mis=null;m.m--;if(m.m<=0&&!m.warn)say('Rescue orders finished.');}
function dbl(tg){if(tg.hit)dblUnit(tg.hit);else if(tg.civ)dblCiv(tg.civ);}
function dblCiv(c){let pool=U.filter(u=>u.k=='s'&&!u.carry&&!u.task);if(pool.length<2)pool=U.filter(u=>u.k=='s'&&!u.carry);
 if(pool.length<2)return say('Two soldiers are needed to rescue a civilian.');
 pool.sort((a,b)=>dist(a,c)-dist(b,c));sendRescue(pool[0],c,pool[1]);say('Two soldiers are bringing the civilian to safety.');}
function syncSet(a,v){if(v===a)return;v.auto=a.auto;v.mode=a.mode;v.gp=a.gp?{x:a.gp.x,y:a.gp.y}:null;v.pp=a.pp?{i:a.pp.i,pts:a.pp.pts}:null;
 if(a.path.length&&!v.carry&&!v.task){const e=a.path[a.path.length-1];v.path=path(v.x,v.y,e.x,e.y);}}
function gclean(){const n={};for(const u of U)if(u.g)n[u.g]=(n[u.g]||0)+1;for(const u of U)if(u.g&&n[u.g]<2)u.g=null;}
function dblUnit(u){const a=gpend;
 if(!a||!U.includes(a)){gpend=u;say('Group: double tap another unit to team up with it'+(u.g?' (or this one again to leave its group).':'.'));return;}
 gpend=null;
 if(a===u){if(u.g){u.g=null;gclean();say('Unit left its group.');}else say('Grouping cancelled.');return;}
 if(a.g&&a.g===u.g)return say('Already in the same group.');
 const id=a.g||u.g||++gid,old=[a.g,u.g].filter(Boolean);
 for(const v of U)if(v===a||v===u||old.includes(v.g))v.g=id;
 const grp=U.filter(v=>v.g===id);grp.forEach(v=>{syncSet(a,v);v.sel=true;});
 say('Group of '+grp.length+' formed. Orders now go to all of them.');}
function setZoom(z,keep){z=Math.max(.5,Math.min(2,z));const cx=cam.x+innerWidth/cam.s/2,cy=cam.y+innerHeight/cam.s/2;zf=z;cam.s=BS*zf;cam.x=cx-innerWidth/cam.s/2;cam.y=cy-innerHeight/cam.s/2;clampCam();if(!keep)zT=performance.now();}
$('zi').onclick=()=>setZoom(zf*1.35);$('zo').onclick=()=>setZoom(zf/1.35);
let dn=null,pinch=null,sb=null;const PT=new Map();
cv.addEventListener('pointerdown',e=>{if(e.shiftKey&&e.pointerType==='mouse'){sb={x:e.clientX,y:e.clientY,x2:e.clientX,y2:e.clientY};sbDraw();return;}PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(PT.size==2){const[p,q]=[...PT.values()];pinch={d:Math.hypot(p.x-q.x,p.y-q.y)||1,z:zf};dn=null;}
 else if(PT.size==1)dn={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,mv:false};});
cv.addEventListener('pointermove',e=>{if(sb){sb.x2=e.clientX;sb.y2=e.clientY;sbDraw();return;}if(PT.has(e.pointerId))PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&PT.size==2){const[p,q]=[...PT.values()];setZoom(pinch.z*Math.hypot(p.x-q.x,p.y-q.y)/pinch.d);return;}
 if(!dn||INT)return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y;if(Math.hypot(dx,dy)>10)dn.mv=true;if(dn.mv){cam.x=dn.cx-dx/cam.s;cam.y=dn.cy-dy/cam.s;clampCam();}});
cv.addEventListener('pointerup',e=>{if(sb){sbEnd();return;}PT.delete(e.pointerId);if(pinch){if(PT.size<2)pinch=null;dn=null;return;}if(dn&&!dn.mv)tap(e.clientX,e.clientY);dn=null;});
cv.addEventListener('pointercancel',e=>{PT.delete(e.pointerId);pinch=null;dn=null;});
const CHN=['BACKUP','SQUAD','ORDERS','BUILD','RESCUE','JOBS','COMMAND'];let ch=0;
function setCh(n){ch=(n+7)%7;jobsUI();document.querySelectorAll('.pg').forEach((e,i)=>e.style.display=i==ch?'flex':'none');document.querySelectorAll('.tb').forEach((e,i)=>e.classList.toggle('on',i==ch));$('knob').style.transform='rotate('+(ch*22-65)+'deg)';}
function go(n){$('radio').classList.remove('min');document.body.classList.remove('rmin');$('mn').innerHTML='&#9662;';setCh(n);sfx('click');}
document.querySelectorAll('.tb').forEach((e,i)=>e.onclick=()=>go(i));$('knob').onclick=()=>go(ch+1);$('cr').onclick=()=>go(ch+1);$('cl').onclick=()=>go(ch-1);
document.querySelectorAll('#radio .jb').forEach(b=>b.onclick=()=>assignJob(b.dataset.j,+b.dataset.d));
$('mn').onclick=()=>{const m=$('radio').classList.toggle('min');document.body.classList.toggle('rmin',m);$('mn').innerHTML=m?'&#9652;':'&#9662;';};
 function defenseShot(o,dt,range,interval,damage,hostile){
  o.cd=(o.cd||0)-dt;if(o.cd>0)return;
  let target=null,bd=range;for(const z of Z){const d=dist(o,z);if(z.hp>0&&d<bd&&los(o,z)){bd=d;target=z;}}
  if(hostile){for(const v of SVS){if(v.hp<=0)continue;const d=dist(o,v);if(d<bd&&los(o,v)){bd=d;target=v;}}for(const t of SVT){if(t.hp<=0)continue;const d=dist(o,t);if(d<bd&&los(o,t)){bd=d;target=t;}}}
  if(!target)return;o.cd=interval;target.hp-=damage;T.push({x1:o.x,y1:o.y,x2:target.x,y2:target.y,t:.11});
  if(target.hp<=0&&!target.vs)kills++;
 }
 function facilityTick(dt){
  for(const s of S)if(s.type==='base')defenseShot(s,dt,175,.85,2);
  for(const f of F){
   if(f.k==='h')for(const u of U)if(dist(f,u)<82)u.hp=Math.min(LIM[u.k].hp,u.hp+5*dt);
   if(f.k==='d'){f.timer-=dt;if(f.timer<=0){f.timer=180;sup++;say('Supply depot delivered +1 supply.');}}
   if(f.k==='t'&&f.hp>0)defenseShot(f,dt,260,.5,2.2,dip==='war');
  }
  if(F.some(f=>f.hp<=0)){const dd=F.filter(f=>f.hp<=0);for(const f of dd){bl[f.cell]=base[f.cell];if(f.slot!==undefined&&TS[f.slot])TS[f.slot].bought=false;}F=F.filter(f=>!(f.hp<=0));repathAll();say('A '+(dd[0].k==='d'?'supply depot':dd[0].k==='q'?'command center':'watchtower')+' was destroyed!');msgT=5;sfx('alarm');}
 }
 function shelterCheck(dt){for(const s of S){let n=0;for(const z of Z)if(z.hp>0&&inBase(z))n++;
   if(n){if(!s.w){s.w=1;say('Zombies are inside the shelter!');msgT=5;sfx('alarm');}s.c=Math.min(100,(s.c||0)+2.5*n*dt);}
   else{s.c=Math.max(0,(s.c||0)-12*dt);if(!s.c)s.w=0;}}
 for(const s of S)if(s.c>=100){S=S.filter(q=>q!=s);let k=0;
  for(const c of C)if(c.saved&&!c.dead){c.dead=true;Z.push(zb(c.x,c.y,false));saved--;k++;}
   say('The shelter was contaminated and lost!'+(k?' '+k+' civilian(s) were infected.':''));msgT=6;
   if(!S.length)fin('The shelter was overrun');}}
const fm=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0');};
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
function placeConstruction(kind,x,y){
 if(kind==='base'){
  const s=S.filter(q=>q.type!=='base').sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0];
  if(!s||dist(s,{x,y})>Math.max(42,s.r*.65))return say('Tap an existing shelter to upgrade it.');
  if(sup<COST.base)return say('Need '+COST.base+' supplies to upgrade the shelter.');
  s.type='base';s.r=100;s.c=0;s.cd=0;sup-=COST.base;build=false;buildKind=null;
  say('Military base established. Its garrison attacks nearby zombies.');sfx('radio');return;
 }
 if(kind==='shelter'){
  if(S.length>=4)return say('Shelter limit reached.');
  const cost=S.length?COST.shelter:0;if(sup<cost)return say('Need '+cost+' supplies to build a shelter.');
  if(!free(x,y,30)||S.some(s=>dist(s,{x,y})<140)||F.some(f=>dist(f,{x,y})<48))return say('Choose a clear site away from other facilities.');
  S.push({x,y,r:65,c:0,type:'shelter',cd:0});sup-=cost;build=false;buildKind=null;
  say('Safe shelter established.');sfx('radio');return;
 }
 const c=(y/CS|0)*GW+(x/CS|0),cx=(c%GW)*CS+20,cy=(c/GW|0)*CS+20;
 if(cx>=WALLX*CS)return say('Facilities can only be built inside your base, left of the wall.');
 if(inSV(cx,cy))return say('That is the survivors\' compound.');
 if(!park(c%GW,c/GW|0))return say('Build facilities in an open lot, not on a road.');
 if(bl[c]||BAR[c]||!free(cx,cy,17))return say('Choose an empty lot for the facility.');
 if(F.some(f=>dist(f,{x:cx,y:cy})<52)||S.some(s=>dist(s,{x:cx,y:cy})<45)||onPlot(cx,cy))return say('Leave space around other facilities and the job areas.');
 if([...U,...Z,...C].some(e=>!e.saved&&!e.dead&&dist(e,{x:cx,y:cy})<25))return say('Clear the area before building.');
 if(kind==='command'&&F.some(f=>f.k==='q'))return say('You already have a command center.');
 const cost=COST[kind];if(sup<cost)return say('Need '+cost+' supplies to build a '+kind+'.');
 F.push({k:kind==='command'?'q':kind==='hospital'?'h':kind==='depot'?'d':kind==='radio'?'r':'t',x:cx,y:cy,cell:c,timer:kind==='depot'?180:120,cd:0,hp:kind==='depot'?300:kind==='command'?500:600,mx:kind==='depot'?300:kind==='command'?500:600});
 sup-=cost;bl[c]=true;build=false;buildKind=null;repathAll();
 say(kind==='command'?'Command center built. Open the CMD tab to hire a commander ('+COMMANDER_COST+' supplies).':kind==='hospital'?'Field hospital built. Nearby units will recover.':kind==='depot'?'Supply depot built. It delivers supplies over time.':kind==='radio'?'Radio tower built. It will bring in stranded civilians for you to rescue.':'Watchtower built. It automatically fires on nearby zombies.');
 sfx('thud',{x:cx,y:cy});
}
function placeBar(x,y){if(x<0||y<0||x>=WW||y>=WH)return;const c=(y/CS|0)*GW+(x/CS|0),cx=(c%GW)*CS+20,cy=(c/GW|0)*CS+20;
 if(wk=='x'){const f=F.find(q=>q.cell===c);if(f){F=F.filter(q=>q!==f);bl[c]=base[c];say('Facility removed.');repathAll();return;}if(!BAR[c])return say('Tap a wall, barricade, or facility to remove it.');delete BAR[c];bl[c]=base[c];say('Removed.');repathAll();return;}
 const cost=wk=='w'?2:1;
 if(inSV(cx,cy))return say('That is the survivors\' compound.');
 if(BAR[c])return say('Already built here.');if(bl[c])return say('Cannot build on a building.');
 if(c%GW>=GW-2&&(c/GW|0)>=GH-2)return say('Keep the entry road clear.');
 if(sup<cost)return say('Need '+cost+' supplies (rescue civilians and kill zombies to earn them).');
 if([...U,...Z,...C,...P].some(e=>!e.saved&&!e.dead&&Math.hypot(e.x-cx,e.y-cy)<32))return say('Something is in the way.');
 sup-=cost;BAR[c]={hp:wk=='w'?450:150,mx:wk=='w'?450:150,k:wk};bl[c]=true;repathAll();sfx('thud',{x:cx,y:cy});}
$('b1').onclick=()=>{wk=wk=='b'?null:'b';build=false;callK=null;order=null;};
$('b2').onclick=()=>{wk=wk=='w'?null:'w';build=false;callK=null;order=null;};
$('b3').onclick=()=>{wk=wk=='x'?null:'x';build=false;callK=null;order=null;};
const FN=['Free','Line','Circle','Follow'];
function ui(sel){qkUpdate(sel);TX('l1').textContent=(sel.length?sel.length+' SELECTED':'NO UNIT SELECTED')+' | '+CHN[ch]+' TAB';$('lcd').classList.toggle('al',msgT>0&&/HORDE|WARNING|infect|lost|contaminat/i.test(msgS));TX('bf').textContent='Form: '+FN[form];$('bg').classList.toggle('act',order=='guard');$('bt').classList.toggle('act',order=='patrol');
  $('bk').classList.toggle('act',sel.length>0&&sel.every(u=>u.mode=='attack'));$('bb').classList.toggle('act',build&&buildKind==='shelter');$('b6').classList.toggle('act',build&&buildKind==='tower');$('b1').classList.toggle('act',wk=='b');$('b2').classList.toggle('act',wk=='w');$('b3').classList.toggle('act',wk=='x');$('bp').classList.toggle('act',callK=='p');$('bs').classList.toggle('act',callK=='s');}
let rT=0;const CMT={def:'D',bk:'B',clr:'C',home:'H',resc:'R',rtn:'<'};function roster(){if(!$('dm').classList.contains('show'))return;const n=performance.now();if(n-rT<250)return;rT=n;
 const h=U.map(u=>{const pc=u.hp/LIM[u.k].hp,m=u.mode?u.mode[0].toUpperCase():(u.fl?'F':(u.mis||u.task||u.carry?'R':(u.cm?(CMT[u.cm.t]||''):'')));
  return '<div class="ch'+(pc<.35?' lo':'')+(u.sel?' on':'')+'" data-id="'+u.id+'"'+(u.g?' style="border-left:5px solid hsl('+(u.g*67%360)+',85%,60%)"':'')+'><span style="width:'+Math.round(pc*100)+'%;background:'+(pc>.6?'#3a7':pc>.3?'#ca3':'#c33')+'"></span><b>'+(u.k=='s'?'S':u.k=='m'?'CMD':'P')+(u.rk?'\u2605'.repeat(u.rk):'')+(u.sp?u.sp[0].toUpperCase():'')+(m?' '+m:'')+' '+Math.ceil(u.hp)+'</b></div>';}).join('');if(h!==RS){RS=h;$('ros').innerHTML=h;}}
$('ros').addEventListener('pointerdown',e=>{const c=e.target.closest('.ch');if(!c)return;e.stopPropagation();const u=U.find(u=>u.id==c.dataset.id);
 if(u){const on=!u.sel;gm(u).forEach(v=>v.sel=on);if(on){cam.x=u.x-innerWidth/cam.s/2;cam.y=u.y-innerHeight/cam.s/2;clampCam();}}});
function modes(u,dt){const mx=LIM[u.k].hp,L=ust(u);
 if(S.length&&inBase(u))u.hp=Math.min(mx,u.hp+(4+1.2*JN.clinic*stressF())*dt);
 if(u.carry){if(!u.path.length){const s=nearSh(u);u.path=path(u.x,u.y,s.x,s.y);}return;}u.rt-=dt;
 if(u.cm&&cmdUnit(u,dt))return;
 if(u.fl){const l=u.fl;if(l.hp<=0||!U.includes(l)){u.fl=null;return;}
  const a=l.ang??1.5708,fx=Math.cos(a),fy=Math.sin(a),tp={x:l.x-fx*u.fo[0]-fy*u.fo[1],y:l.y-fy*u.fo[0]+fx*u.fo[1]};
  if(dist(u,tp)>18&&u.rt<=0){u.rt=.5;u.path=path(u.x,u.y,tp.x,tp.y);}return;}
 if(u.mode=='retreat'){const s=nearSh(u);if(dist(u,s)<s.r-14){u.path=[];if(u.hp>=mx)u.mode=null;}else if(!u.path.length)u.path=path(u.x,u.y,s.x,s.y);return;}
 if(u.mode=='guard'){if(!u.path.length&&dist(u,u.gp)>28)u.path=path(u.x,u.y,u.gp.x,u.gp.y);return;}
 if(u.mode=='patrol'){if(!u.path.length){const q=u.pp.pts[u.pp.i];u.pp.i=(u.pp.i+1)%u.pp.pts.length;u.path=path(u.x,u.y,q.x,q.y);}return;}
 if(u.mode=='attack'){let b=null,bd=300;for(const z of Z){const d=dist(u,z);if(d<bd){bd=d;b=z}}
  if(dip==='war'){for(const v of SVS){if(v.hp<=0)continue;const d=dist(u,v);if(d<bd){bd=d;b=v}}
  for(const t of SVT){if(t.hp<=0)continue;const d=dist(u,t);if(d<bd){bd=d;b=t}}}
  if(b){if(bd>L.rg*.7){if(u.rt<=0||!u.path.length){u.rt=.4;u.path=path(u.x,u.y,b.x,b.y);}}else u.path=[];}}}
function moveSel(sel,x,y){const n=sel.length,f=FN[form];let cx=0,cy=0;sel.forEach(u=>{cx+=u.x;cy+=u.y});cx/=n;cy/=n;
 let ang=Math.atan2(y-cy,x-cx);if(n==1||Math.hypot(x-cx,y-cy)<30)ang=0;
 sel.forEach((u,i)=>{clr(u);u.mode=null;u.fl=null;let tx,ty;
  if(f=='Line'){const o=(i-(n-1)/2)*30;tx=x-Math.sin(ang)*o;ty=y+Math.cos(ang)*o;}
  else if(f=='Circle'){const r=n>1?Math.max(28,n*8):0,a=i/n*6.283;tx=x+Math.cos(a)*r;ty=y+Math.sin(a)*r;u.mode='guard';u.gp={x:tx,y:ty};u.auto=true;}
  else if(f=='Follow'){if(i==0){tx=x;ty=y;}else{u.fl=sel[0];const j=i-1;u.fo=[26*(1+(j>>1)),(j%2?1:-1)*20];tx=u.x;ty=u.y;}}
  else{tx=x+(i%3-1)*22;ty=y+(i/3|0)*22;}
  u.path=(u.fl?[]:path(u.x,u.y,tx,ty));});}
function setOrder(x,y){const sel=U.filter(u=>u.sel),o=order;order=null;if(!sel.length)return;
 sel.forEach((u,i)=>{clr(u);u.fl=null;u.path=[];u.auto=true;
  if(o=='guard'){const tx=x+(i%3-1)*26,ty=y+(i/3|0)*26;u.mode='guard';u.gp={x:tx,y:ty};u.path=path(u.x,u.y,tx,ty);}
  else{u.mode='patrol';const R=90;u.pp={i:i%4,pts:[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>({x:x+a*R,y:y+b*R}))};}});
 say(o=='guard'?'Guarding the selected location.':'Patrolling the selected area.');}
const needSel=()=>{if(U.some(u=>u.sel))return true;say('Select units first.');return false;};
$('bf').onclick=()=>{form=(form+1)%4;say('Formation: '+FN[form]+(form==2?' (units hold the ring and defend)':form==3?' (squad follows the first selected unit)':''));};
$('bg').onclick=()=>{if(!needSel())return;order=order=='guard'?null:'guard';build=false;callK=null;wk=null;};
$('bt').onclick=()=>{if(!needSel())return;order=order=='patrol'?null:'patrol';build=false;callK=null;wk=null;};
$('bk').onclick=()=>{if(!needSel())return;const s=U.filter(u=>u.sel),off=s.every(u=>u.mode=='attack');order=null;
 s.forEach(u=>{u.fl=null;clr(u);if(off){u.mode=null;u.path=[];}else{u.mode='attack';u.auto=true;}});say(off?'Attack mode off.':'Attack mode: engaging nearby zombies.');};
$('br').onclick=()=>{let s=U.filter(u=>u.sel);if(!s.length)s=U.filter(u=>u.hp/LIM[u.k].hp<.5);if(!s.length)return say('No endangered units.');order=null;
 s.forEach(u=>{u.mode='retreat';clr(u);u.fl=null;const h=nearSh(u);u.path=path(u.x,u.y,h.x,h.y);});say(s.length+' unit(s) retreating to a shelter to heal.');};
let AC=null,NB=null,MUTE=false,eng=null,sir=null,lastSh=0;
function aud(){if(AC){if(AC.state=='suspended')AC.resume();return;}if(MUTE)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*.4;NB=AC.createBuffer(1,n,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const mk2=(type,f,cut)=>{const o=AC.createOscillator(),gn=AC.createGain(),fl=AC.createBiquadFilter();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=cut;gn.gain.value=0;o.connect(fl);fl.connect(gn);gn.connect(AC.destination);o.start();return{o,gn};};
 eng=mk2('sawtooth',65,420);sir=mk2('triangle',800,1800);}catch(e){}}
addEventListener('pointerdown',aud);
const vl=p=>{if(!p)return 1;const cx=cam.x+innerWidth/cam.s/2,cy=cam.y+innerHeight/cam.s/2;return Math.max(0,1-Math.hypot(p.x-cx,p.y-cy)/800);};
function tone(ty,f1,f2,du,vo,at){const o=AC.createOscillator(),gn=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f1,at);o.frequency.exponentialRampToValueAtTime(f2,at+du);gn.gain.setValueAtTime(vo,at);gn.gain.exponentialRampToValueAtTime(.001,at+du);o.connect(gn);gn.connect(AC.destination);o.start(at);o.stop(at+du+.02);}
function sfx(k,pos){if(!AC||MUTE)return;lastSfx=performance.now();if(AC.state=='suspended')AC.resume();const v=vl(pos);if(v<=.02)return;const now=AC.currentTime;
 if(k=='rifle'||k=='pistol'){if(now-lastSh<.035)return;lastSh=now;const r=k=='rifle';
  const s=AC.createBufferSource();s.buffer=NB;const f=AC.createBiquadFilter(),gn=AC.createGain();f.type='bandpass';f.frequency.value=r?900:1500;f.Q.value=.7;
  gn.gain.setValueAtTime((r?.4:.28)*v,now);gn.gain.exponentialRampToValueAtTime(.001,now+(r?.16:.1));
  s.connect(f);f.connect(gn);gn.connect(AC.destination);s.start(now,Math.random()*.2,.2);tone('triangle',r?180:260,40,.1,.3*v,now);}
 else if(k=='click')tone('square',1800,1400,.04,.05,now);
 else if(k=='beep')tone('square',1650,1550,.14,.11,now);
 else if(k=='thud')tone('sine',110,30,.18,.5*v,now);
 else if(k=='alarm'){for(let i=0;i<5;i++)tone('sawtooth',500,900,.4,.1,now+i*.45);}
 else if(k=='horde'){tone('sawtooth',90,40,1.8,.35,now);tone('sawtooth',70,35,2,.3,now+.1);}
 else if(k=='radio'){tone('square',1200,1180,.06,.06,now);tone('square',900,880,.08,.06,now+.1);}}
function sndLoop(){if(!AC)return;const mv2=!MUTE&&P.some(p=>p.path.length);if(mv2){lastSfx=performance.now();if(AC.state=='suspended')AC.resume();}else if(AC.state=='running'&&performance.now()-lastSfx>1500){AC.suspend();return;}if(AC.state!='running')return;const t=AC.currentTime;let ev=0,sv=0;for(const p of P)if(p.path.length){const v=vl(p);ev=Math.max(ev,v);if(p.k=='p')sv=Math.max(sv,v);}
 if(MUTE)ev=sv=0;eng.gn.gain.setTargetAtTime(.14*ev,t,.1);eng.o.frequency.setTargetAtTime(62+ev*10+Math.sin(t*3)*4,t,.1);
 sir.gn.gain.setTargetAtTime(.05*sv,t,.05);sir.o.frequency.setValueAtTime(700+250*(Math.floor(t*2.5)%2),t);}
$('bm').onclick=()=>{MUTE=!MUTE;$('bm').textContent='Sound: '+(MUTE?'OFF':'ON');aud();};
setCh(0);
let last=performance.now();
let lastF=0;function loop(n){requestAnimationFrame(loop);if(n-lastF<14||(over&&n-lastF<250))return;lastF=n;if(zf!==1&&performance.now()-zT>5000)setZoom(Math.abs(zf-1)<.02?1:zf+(1-zf)*.12,true);const dt=Math.min(.05,(n-last)/1000);last=n;keyPan(dt);if(!over&&!helpOpen()&&!dipOpen&&!menuOpen&&!winOpen){if(INT)iupdate(dt);else update(dt);}draw();sndLoop();}
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches,K=x=>FINE?' (key '+x+')':'';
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
const KD=new Set(),KM={'1':QK.k1,'2':QK.k2,' ':selAll,'f':QK.k4,'g':QK.k5,'t':()=>{if(needAny())$('bt').onclick();},'r':QK.k7,'e':QK.k6,'b':()=>$('b1').onclick(),'Escape':cancelAll,'m':()=>$('mn').onclick(),'h':()=>helpToggle(),'?':()=>helpToggle(),'+':()=>setZoom(zf*1.2),'=':()=>setZoom(zf*1.2),'-':()=>setZoom(zf/1.2)};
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
 for(let k=0;k<n&&cells.length;k++){const c=cells[k%cells.length],big=Math.random()<.15,mx=ZH()*(big?1.6:1);I.zs.push({x:(c%w+.5)*IC+rnd(-6,6),y:((c/w|0)+.5)*IC+rnd(-6,6),hp:mx,mx,big,aw:0,cd:0,pa:[],rt:0,ang:rnd(0,6.28),t:0,a:0});}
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
  ispr(z.big?IM.b:IM.z,z.x,z.y,z.ang,z.big?38:28);if(z.hp<z.mx){g.fillStyle='#000';g.fillRect(z.x-12,z.y-22,24,5);g.fillStyle='#e55';g.fillRect(z.x-11,z.y-21,22*z.hp/z.mx,3);}}
 g.lineWidth=2;for(const t of IT){g.strokeStyle='#ffe38a';g.beginPath();g.moveTo(t.x1,t.y1);g.lineTo(t.x2,t.y2);g.stroke();}
 for(const u of bd.in){ispr(IM[u.k],u.x,u.y,u.ang,32);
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
const HN=['north','south','west','east'],RK=['Rookie','Veteran','Elite'],SPN={sn:'Sniper',md:'Medic',en:'Engineer'};
const zsp=z=>z.ty==='r'?2.1:(z.kd==2&&!z.ty)?.8:1;
function scream(z){RG.push({x:z.x,y:z.y,t:1.2,c:'#c8f'});sfx('alarm',z);for(const o of Z)if(o!==z&&o.hp>0&&!o.h&&dist(o,z)<450){o.al=9;o.ax=z.x;o.ay=z.y;o.pa=null;}say('A screamer is calling the horde!');msgT=3;}
function alertMove(z,dt){zgo(z,z.ax,z.ay,44*zsp(z),dt);
 if(dist(z,{x:z.ax,y:z.ay})<40)z.al=0;return true;}
function ust(u){return u.Ls||LIM[u.k];}
function refL(u){const b=LIM[u.k];let dm=b.dm*[1,1.25,1.5][u.rk||0],rg=b.rg,cd=b.cd;if(u.sp==='sn'){dm*=2.2;rg*=1.5;cd*=1.9;}if(u.sp==='md')dm*=.5;u.Ls={...b,dm,rg,cd};}
function kxp(u){u.xp=(u.xp||0)+1;const r=u.xp>=25?2:u.xp>=8?1:0;if(r>(u.rk||0)){u.rk=r;refL(u);say((u.k=='s'?'Soldier':u.k=='m'?'Commander':'Police officer')+' promoted to '+RK[r]+(r==1?'! Select Veterans and pick a specialty in SQUAD.':'!'));msgT=5;}}
function spec(sp){const s=U.filter(u=>u.sel);if(!s.length)return say('Select a unit first.');let k=0;for(const u of s){if((u.rk||0)<1||u.sp)continue;u.sp=sp;refL(u);k++;}
 if(!k)return say('Only selected Veterans without a specialty can specialize (8 kills to rank up).');say(k+' unit'+(k>1?'s':'')+' trained as '+SPN[sp]+'.');}
function feed(){const need=Math.ceil(saved/4);if(!need)return;if(sup>=need){sup-=need;say('Rations: civilians ate '+need+' suppl'+(need>1?'ies':'y')+'.');msgT=4;}
 else{const short=need-sup;sup=0;let k=0;const pool=C.filter(c=>c.saved&&!c.dead).sort((a,b)=>(a.job?1:0)-(b.job?1:0));for(const c of pool){if(k>=short)break;c.dead=true;saved--;k++;}say('Not enough rations! '+k+' civilian'+(k==1?'':'s')+' left the shelter.');msgT=6;sfx('alarm');}}
function scout(){const w=wave+1,n=Math.min(16+w*8,60),t=['brutes'];if(w>=1)t.push('runners');if(w>=2)t.push('spitters');if(w>=3)t.push('screamers');say('Scouts: about '+n+' zombies will hit from the '+HN[hSide]+' in 60s, including '+t.join(', ')+'.');msgT=8;}
function buyAmmo(){if(sup<1)return say('Need 1 supply for ammo.');if(ammo>=300)return say('Ammo is full.');sup--;const n=dip==='trade'?80:30;ammo=Math.min(300,ammo+n);dry=false;say('+'+n+' ammo. Ammo: '+Math.floor(ammo));}
function openDip(){dipOpen=true;$('dip').style.display='flex';}
function setDip(m){dip=m;dipOpen=false;$('dip').style.display='none';giftT=120;say(m==='ally'?'Alliance formed. They will share supplies and ammo and will not fire on you.':m==='trade'?'Truce and trade. Ammo now costs 1 supply per 80 rounds.':'You chose war. Destroy every survivor to seize their stockpile.');msgT=7;}
function drawIntel(){const hz=nextH-time,w=innerWidth,h=innerHeight,ax=[WW/2,WW/2,0,WW][hSide],ay=[0,WH,WH/2,WH/2][hSide];
 const sx=(ax-cam.x)*cam.s,sy=(ay-cam.y)*cam.s,ang=Math.atan2(sy-h*.4,sx-w/2),px=Math.max(34,Math.min(w-34,sx)),py=Math.max(78,Math.min(h-240,sy)),hot=hz<60,on=px===sx&&py===sy;
 g.save();g.translate(px,py);g.globalAlpha=hot?1:.6;
 if(!on){g.rotate(ang);g.fillStyle=hot?'#ff4a3a':'#d98b3a';g.beginPath();g.moveTo(16,0);g.lineTo(-10,-11);g.lineTo(-10,11);g.closePath();g.fill();g.rotate(-ang);}
 g.fillStyle='#000a';g.fillRect(-46,on?-10:14,92,18);g.fillStyle=hot?'#ff8a7a':'#ffd9a0';g.font='bold 11px sans-serif';g.textAlign='center';g.fillText('HORDE '+HN[hSide][0].toUpperCase()+' '+fm(hz),0,on?3:27);
 g.restore();g.textAlign='left';}

/* ===== Main menu, difficulty, menu music ===== */
let menuOpen=true,MUSIC=true,MU=null;
const DN={easy:'Easy',medium:'Medium',hard:'Hard'};
try{const d=localStorage.getItem('oc_diff');if(DN[d])DIFF=d;if(localStorage.getItem('oc_music')==='0')MUSIC=false;}catch(e){}
const MCH=[{b:45,p:[57,60,64],a:[69,72,76,81]},{b:41,p:[53,57,60],a:[65,69,72,77]},{b:38,p:[50,53,57],a:[62,65,69,74]},{b:40,p:[52,56,59],a:[64,68,71,76]}];
const mf=m=>440*Math.pow(2,(m-69)/12);
function musicStart(){
 if(!MUSIC)return;
 if(MU){if(MU.ctx.state==='suspended')MU.ctx.resume();return;}
 let ctx;try{ctx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
 const master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const dl=ctx.createDelay(1.5),fb=ctx.createGain(),lp=ctx.createBiquadFilter(),send=ctx.createGain();
 dl.delayTime.value=.66;fb.gain.value=.5;lp.type='lowpass';lp.frequency.value=1500;send.gain.value=.6;
 send.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(master);
 const nb=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 const beat=60/62;let step=0,next=ctx.currentTime+.15;
 const note=(type,f,t,dur,vol,att,cut,wet)=>{const o=ctx.createOscillator(),gn=ctx.createGain(),fl=ctx.createBiquadFilter();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=cut;
  gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(vol,t+att);gn.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(fl);fl.connect(gn);gn.connect(master);if(wet)gn.connect(send);o.start(t);o.stop(t+dur+.05);};
 const thump=(t,v)=>{const o=ctx.createOscillator(),gn=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(38,t+.22);
  gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(gn);gn.connect(master);o.start(t);o.stop(t+.32);};
 const wind=(t,dur)=>{const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),gn=ctx.createGain();s.buffer=nb;fl.type='bandpass';fl.Q.value=1.2;
  fl.frequency.setValueAtTime(300,t);fl.frequency.linearRampToValueAtTime(900,t+dur*.6);fl.frequency.linearRampToValueAtTime(250,t+dur);
  gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.05,t+dur*.5);gn.gain.linearRampToValueAtTime(0,t+dur);s.connect(fl);fl.connect(gn);gn.connect(master);s.start(t);s.stop(t+dur);};
 const ARP=[0,-1,2,-1,1,-1,3,2];
 const sched=(n,t)=>{const c=MCH[((n/8)|0)%4],pos=n%8,len=beat*4;
  if(pos===0){c.p.forEach((m,i)=>{note('triangle',mf(m)*(i%2?1.004:.996),t,len+.8,.05,1.4,900,true);note('sine',mf(m),t,len+.8,.04,1.8,700,false);});
   note('sawtooth',mf(c.b),t,len,.07,.25,180,false);note('sine',mf(c.b-12),t,len,.1,.1,120,false);wind(t,len);}
  if(pos===0||pos===4){thump(t,.34);thump(t+.2,.2);}
  const a=ARP[pos];if(a>=0&&Math.random()>.2)note('triangle',mf(c.a[a]),t,1.6,.04,.02,2400,true);};
 const tick=()=>{while(next<ctx.currentTime+.6){sched(step,next);next+=beat/2;step++;}};
 const timer=setInterval(tick,150);tick();
 master.gain.setTargetAtTime(.55,ctx.currentTime,1.2);
 MU={ctx,master,timer};
}
function musicStop(){
 if(!MU)return;const m=MU;MU=null;clearInterval(m.timer);
 try{m.master.gain.cancelScheduledValues(m.ctx.currentTime);m.master.gain.setTargetAtTime(0,m.ctx.currentTime,.25);}catch(e){}
 setTimeout(()=>{try{m.ctx.close();}catch(e){}},1500);
}
function paintMenu(){document.querySelectorAll('#menu .df').forEach(b=>b.classList.toggle('on',b.dataset.d===DIFF));$('mmu').textContent='Music: '+(MUSIC?'ON':'OFF');}
document.querySelectorAll('#menu .df').forEach(b=>b.onclick=()=>{DIFF=b.dataset.d;try{localStorage.setItem('oc_diff',DIFF);}catch(e){}paintMenu();});
function openMenu(){menuOpen=true;$('menu').style.display='flex';$('end').style.display='none';helpToggle(false);paintMenu();musicStart();}
function startGame(){menuOpen=false;$('menu').style.display='none';musicStop();reset();}
$('mgo').onclick=startGame;
$('mmu').onclick=()=>{MUSIC=!MUSIC;try{localStorage.setItem('oc_music',MUSIC?'1':'0');}catch(e){}paintMenu();if(MUSIC)musicStart();else musicStop();};
$('em').onclick=openMenu;
$('hm').onclick=()=>{if(confirm('Quit to the main menu? Current progress will be lost.'))openMenu();};
addEventListener('pointerdown',()=>{if(menuOpen)musicStart();});
addEventListener('keydown',()=>{if(menuOpen)musicStart();});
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

/* ================= COMMAND CENTER + COMMANDER ================= */
LIM.m={hp:60,sp:75,rg:200,dm:1.6,cd:.45,dl:9};IM.m=IM.s;
let CMD={on:false};
function cmdReset(){CMD={on:false,in:true,hp:LIM.m.hp,u:null,t:0,dcool:0,defend:false,st:'',say:-99,lastLoss:-99,warn:-999};}
const HQ=()=>F.find(f=>f.k==='q'&&f.hp>0);
const SVon=()=>dip==='war'&&(SVS.some(v=>v.hp>0)||SVT.some(t=>t.hp>0));
const nearSV=p=>SVon()&&dist(p,SV)<430;
function pathSafe(pa){if(!SVon())return true;for(const w of pa)if(dist(w,SV)<400)return false;return true;}
function csay(t,gap=4){if(time-CMD.say<gap)return;CMD.say=time;say('Commander: '+t);msgT=5;}
function threatAt(p,r){let t=0;for(const z of Z){if(z.hp<=0||dist(z,p)>=r)continue;t+=z.kd==2&&!z.ty?3:z.big?2:z.ty==='r'?1.3:z.ty==='p'?1.6:z.ty==='m'?1.4:1;}
 if(dip==='war'){for(const v of SVS)if(v.hp>0&&dist(v,p)<330)t+=3;for(const w of SVT)if(w.hp>0&&dist(w,p)<300)t+=4;}return t;}
function cmdUI(){const q=HQ();
 TX('cst').textContent=!q?'No command center':!CMD.on?'No commander yet':(CMD.in?'Commander: in office':'Commander: outside')+(CMD.in&&CMD.st?' - '+CMD.st:'');
 TX('cds').textContent=!q?'Build a Command center in BUILD, then hire a Commander ('+COMMANDER_COST+' supplies). He runs the soldiers from his office.':!CMD.on?'Hire a Commander ('+COMMANDER_COST+' supplies). He defends the shelter, backs up soldiers in trouble, rescues civilians and clears buildings.':CMD.in?'Send him out to fight if you like. Idle for a few seconds outside and he walks back to his desk.':'Tap the map to move him. He goes back to his office when he is not fighting.';
 TX('chire').textContent=CMD.on?'Commander hired':'Hire commander ('+COMMANDER_COST+')';
 TX('bcc').textContent=q?'Command center (built)':'Command center ('+COST.command+')';
 $('bcc').classList.toggle('act',build&&buildKind==='command');
 $('chire').classList.toggle('off',CMD.on||!q||sup<COMMANDER_COST);$('cgo').classList.toggle('off',!CMD.on||!CMD.in);$('crc').classList.toggle('off',!CMD.on||CMD.in);}
function cmdHire(){const q=HQ();if(!q)return say('Build a command center first (BUILD tab).');if(CMD.on)return say('You already have a commander.');
 if(sup<COMMANDER_COST)return say('Need '+COMMANDER_COST+' supplies to hire a commander.');
 sup-=COMMANDER_COST;cmdReset();CMD.on=true;say('Commander hired! He sits in the command center and runs the soldiers.');msgT=6;sfx('radio');}
function cmdDoor(q){for(const[a,b]of[[0,32],[0,-32],[32,0],[-32,0]])if(free(q.x+a,q.y+b,8))return{x:q.x+a,y:q.y+b};return{x:q.x,y:q.y+32};}
function cmdOut(){const q=HQ();if(!CMD.on||!q)return say('Hire a commander first.');if(!CMD.in)return say('The commander is already outside.');
 const d=cmdDoor(q),u=mk('m',d.x,d.y);u.hp=CMD.hp;u.auto=true;u.sel=true;u.still=-2;U.push(u);CMD.in=false;CMD.u=u;CMD.st='';
 say('Commander is outside. Tap the map to move him. When he is idle and not fighting he walks back to his office.');msgT=6;}
function cmdReturn(u){const q=HQ();if(!q)return;const d=cmdDoor(q);clr(u);u.mode=null;u.fl=null;u.sel=false;u.cm={t:'rtn',door:d};u.path=path(u.x,u.y,d.x,d.y);}
function cmdBack(){const u=CMD.u;if(!CMD.on||CMD.in||!u)return say('The commander is already in his office.');cmdReturn(u);say('Commander is heading back to his office.');}
function cmdFree(u){const c=u.task;if(c){const team=c.tk?(Array.isArray(c.tk)?c.tk:[c.tk]):[];for(const v of team)if(v.task===c)v.task=null;c.tk=null;u.task=null;}u.cm=null;}
function cmdHome(u){const s=nearSh(u),a=(u.id*2.399)%6.283,r=42+(u.id%3)*15;
 u.gp={x:s.x+Math.cos(a)*r,y:s.y+Math.sin(a)*r};u.mode='guard';u.auto=true;u.fl=null;u.cm={t:'home'};u.path=path(u.x,u.y,u.gp.x,u.gp.y);}
function cmdReleaseAll(){for(const b of BD)if(b.bg)bgDone(b,'recalled');for(const u of U)if(u.cm&&u.k==='s')u.cm=null;}
function cmdDismiss(msg){CMD.on=false;if(CMD.u)U=U.filter(x=>x!==CMD.u);CMD.u=null;CMD.in=true;cmdReleaseAll();say(msg);msgT=7;sfx('alarm');}
function cmdTick(dt){
 let inside=0,near=0;for(const z of Z){if(z.hp<=0)continue;if(inBase(z))inside++;else if(z.x<BASE_X+150&&z.y>380&&z.y<820)near++;}
 if(inside>0||near>=7)CMD.dcool=6;else CMD.dcool=Math.max(0,CMD.dcool-dt);
 if(!CMD.on)return;
 const q=HQ();if(!q){cmdDismiss('The command center was destroyed and the commander is lost. Rebuild it and hire again.');return;}
 const u=CMD.u;
 if(CMD.in){CMD.hp=Math.min(LIM.m.hp,CMD.hp+8*dt);CMD.t-=dt;if(CMD.t<=0){CMD.t=.5;cmdThink();}return;}
 if(!u||u.hp<=0||!U.includes(u)){CMD.on=false;CMD.u=null;CMD.in=true;cmdReleaseAll();say('The commander was killed! Hire a new one in the CMD tab.');msgT=7;sfx('alarm');return;}
 if(u.cm&&u.cm.t==='rtn'){const c=u.cm;
  if(dist(u,q)<38){CMD.hp=u.hp;U=U.filter(x=>x!==u);CMD.in=true;CMD.u=null;CMD.t=0;csay('Back at my desk.',0);return;}
  if(!u.path.length&&time-(c.rp||0)>1){c.rp=time;u.path=path(u.x,u.y,c.door.x,c.door.y);}return;}
 const fight=Z.some(z=>z.hp>0&&dist(z,u)<190)||(dip==='war'&&SVS.some(v=>v.hp>0&&dist(v,u)<290));
 if(fight||u.path.length)u.still=0;else u.still=(u.still||0)+dt;
 if(u.still>3||u.hp<LIM.m.hp*.3)cmdReturn(u);}
/* what the commander decides, twice a second, while he sits in his office */
function cmdThink(){
 const sol=U.filter(u=>u.k==='s'&&u.hp>0),sq=BD.filter(b=>b.bg),total=sol.length+sq.reduce((a,b)=>a+b.in.length,0);
 for(const u of sol){const h=u.hh||(u.hh=[]);h.push({t:time,hp:u.hp});while(h.length>1&&time-h[0].t>3.2)h.shift();}
 // 1) the shelter is under attack: everybody defends it
 if(CMD.dcool>0){
  if(!CMD.defend){CMD.defend=true;csay('The shelter is under attack! All soldiers, defend!',0);}
  for(const b of sq)bgDone(b,'recalled');
  for(const u of U){if(u.k!=='s'||u.hp<=0||u.carry||u.mode==='retreat'||(u.cm&&u.cm.t==='def'))continue;
   cmdFree(u);u.fl=null;u.mode=null;u.auto=true;u.enter=null;u.path=[];const s=nearSh(u),a=(u.id*2.399)%6.283,r=35+(u.id%3)*16;
   u.cm={t:'def',gp:{x:s.x+Math.cos(a)*r,y:s.y+Math.sin(a)*r}};}
  CMD.st='Defending the shelter';return;}
 if(CMD.defend){CMD.defend=false;csay('Shelter secured. Back to normal.',0);}
 // 2) soldiers losing health fast: back them up, or pull them out if it is too dangerous
 for(const e of sol){if(inBase(e)||e.mode==='retreat'||time-(e.bkAt||-99)<6)continue;
  const h=e.hh,drop=h&&h.length?h[0].hp-e.hp:0,pc=e.hp/LIM.s.hp,danger=drop>=LIM.s.hp*.28||(pc<.4&&drop>=LIM.s.hp*.12);
  if(!danger&&pc>=.22)continue;
  e.bkAt=time;
  const thr=threatAt(e,230),helpers=sol.filter(v=>v!==e&&!v.carry&&!v.task&&v.hp>=LIM.s.hp*.5&&!(v.cm&&(v.cm.t==='bk'||v.cm.t==='clr'))&&!nearSV(v)&&dist(v,e)<600).sort((a,b)=>dist(a,e)-dist(b,e));
  const close=helpers.filter(v=>dist(v,e)<350).length;
  if(!e.carry&&(nearSV(e)||helpers.length===0||(thr>=7&&close<2))){
   cmdFree(e);e.mode='retreat';e.fl=null;const s=nearSh(e);e.path=path(e.x,e.y,s.x,s.y);
   csay(nearSV(e)?'Pulling a soldier out of the survivors\' range.':'Too hot out there. Pulling a soldier back.',3);
  }else if(helpers.length){
   for(const v of helpers.slice(0,thr>=4?2:1)){cmdFree(v);v.fl=null;v.mode=null;v.auto=true;v.cm={t:'bk',to:e,t0:time,q:0};v.path=path(v.x,v.y,e.x,e.y);}
   csay('Sending backup to a soldier under fire.',3);}}
 // 3) tidy up: finished rescuers, idle soldiers come home
 const idle=u=>!u.cm&&!u.mode&&!u.path.length&&!u.task&&!u.carry&&!u.enter&&!u.fl&&!u.sel&&time-(u.po??-99)>20;
 for(const u of sol){if(u.cm&&u.cm.t==='resc'&&!u.task&&!u.carry)u.cm=null;if(idle(u))cmdHome(u);}
 // 4) squads that are gathering at a building door
 const grp=new Map();for(const u of sol)if(u.cm&&u.cm.t==='clr'){const l=grp.get(u.cm.bd);if(l)l.push(u);else grp.set(u.cm.bd,[u]);}
 for(const[bd,us]of grp){const t0=Math.min(...us.map(u=>u.cm.t0));
  if(bd.done||bd.bg||us.length<2||time-t0>110||CMD.dcool>0){us.forEach(cmdHome);continue;}
  const arr=us.filter(u=>dist(u,bd.door)<30);
  if(arr.length===us.length||(arr.length>=3&&time-t0>45)){for(const u of us)if(!arr.includes(u))cmdHome(u);bgEnter(bd,arr);}}
 // 5) missions: only with enough soldiers, a calm shelter and ammo
 const calm=nextH-time>45&&Z.filter(z=>z.h&&z.hp>0).length<6&&ammo>=25;
 const squadsOut=BD.filter(b=>b.bg),clrNow=sol.some(u=>u.cm&&u.cm.t==='clr');
 if(total<5){CMD.st='Holding the shelter (too few soldiers)';if(time-CMD.warn>150&&time>30){CMD.warn=time;csay('Not enough soldiers. I am keeping everyone at the shelter.',0);}return;}
 if(!calm){CMD.st='Holding the shelter (threat nearby)';}
 else{
  const reserve=2+(time-CMD.lastLoss<120?1:0);
  let home=sol.filter(u=>u.cm&&u.cm.t==='home'&&u.hp>=LIM.s.hp*.7).sort((a,b)=>b.hp-a.hp);
  let pool=home.slice(0,Math.max(0,home.length-reserve));
  if(!sol.some(u=>u.cm&&u.cm.t==='resc')&&pool.length>=2){const used=cmdRescue(pool);if(used)pool=pool.filter(u=>!used.includes(u));}
  if(!clrNow&&!squadsOut.length&&pool.length>=3)cmdClear(pool);
  CMD.st=squadsOut.length?'Squad clearing the '+squadsOut[0].name:clrNow?'Squad heading out':sol.some(u=>u.cm&&u.cm.t==='resc')?'Rescuing a civilian':'Standing by';}}
function cmdRescue(pool){
 const sd=S[0]||SHELTER,civs=C.filter(civOk).filter(c=>!nearSV(c)&&threatAt(c,170)<4).sort((a,b)=>dist(a,sd)-dist(b,sd));
 for(const c of civs){const two=pool.slice().sort((a,b)=>dist(a,c)-dist(b,c)).slice(0,2);if(two.length<2)return null;
  const pa=path(two[0].x,two[0].y,c.x,c.y);if(!pa.length||!pathSafe(pa))continue;
  sendRescue(two[0],c,two[1]);for(const v of two){v.cm={t:'resc'};v.po=-99;}csay('Sending two soldiers to rescue a civilian.',3);return two;}
 return null;}
function cmdClear(pool){const sd=S[0]||SHELTER;
 const cands=BD.filter(b=>!b.done&&!b.bg&&!b.in.length&&!nearSV(b.door)&&!U.some(u=>u.enter===b)).map(b=>{const zl=b.I?b.I.zs.reduce((n,z)=>n+(z.hp>0?1:0),0):b.zin+Math.floor(time/300);return{b,zl,need:Math.min(6,Math.ceil(zl/2)+2+(b.cf||0))};})
  .filter(o=>o.need<=pool.length).sort((a,b)=>a.zl-b.zl||dist(a.b.door,sd)-dist(b.b.door,sd));
 for(const o of cands){const sq=pool.slice().sort((a,b)=>dist(a,o.b.door)-dist(b,o.b.door)).slice(0,o.need);
  const pa=path(sq[0].x,sq[0].y,o.b.door.x,o.b.door.y);if(!pa.length||!pathSafe(pa))continue;
  for(const v of sq){cmdFree(v);v.cm={t:'clr',bd:o.b,t0:time};v.mode=null;v.fl=null;v.auto=true;v.path=path(v.x,v.y,o.b.door.x,o.b.door.y);}
  csay('Squad of '+sq.length+' is going to clear the '+o.b.name+'.',3);return true;}
 return false;}
/* per-frame behaviour of units that carry a commander order */
function cmdUnit(u,dt){const c=u.cm,L=ust(u);
 if(c.t==='def'){
  if(CMD.dcool<=0||!CMD.on){cmdHome(u);return false;}
  c.rt=(c.rt||0)-dt;let b=null,bd=380;
  for(const z of Z){if(z.hp<=0)continue;if(!(inBase(z)||z.x<BASE_X+170))continue;const d=dist(u,z);if(d<bd){bd=d;b=z;}}
  if(b){if(bd>L.rg*.7){if(c.rt<=0||!u.path.length){c.rt=.4;u.path=path(u.x,u.y,b.x,b.y);}}else u.path=[];}
  else if(!u.path.length&&dist(u,c.gp)>30)u.path=path(u.x,u.y,c.gp.x,c.gp.y);
  return true;}
 if(c.t==='bk'){const e=c.to;
  if(!e||e.hp<=0||!U.includes(e)||time-c.t0>30||(inBase(e)&&dist(u,e)<120)||(nearSV(e)&&!nearSV(u))){cmdHome(u);return false;}
  if(!Z.some(z=>z.hp>0&&dist(z,e)<240)){c.q+=dt;if(c.q>3.5){cmdHome(u);return false;}}else c.q=0;
  c.rt=(c.rt||0)-dt;
  if(dist(u,e)>70){if(c.rt<=0||!u.path.length){c.rt=.6;u.path=path(u.x,u.y,e.x,e.y);}}else u.path=[];
  return true;}
 if(c.t==='clr'){const bd=c.bd;
  if(bd.done||bd.bg){cmdHome(u);return false;}
  c.rt=(c.rt||0)-dt;if(dist(u,bd.door)>26){if(!u.path.length&&c.rt<=0){c.rt=1;u.path=path(u.x,u.y,bd.door.x,bd.door.y);}}else u.path=[];
  return true;}
 return false;}
/* squads clear buildings in the background, so the player is not pulled into the interior view */
function bgEnter(bd,us){if(!bd.I)bd.I=genInterior(bd);const I=bd.I;
 for(const u of us){const i=U.indexOf(u);if(i>=0)U.splice(i,1);}
 const sc0=Math.floor(I.spawn.y/IC)*I.w+I.dx,seen=new Set([sc0]),q=[sc0],spots=[];
 while(q.length&&spots.length<us.length){const c=q.shift();spots.push({x:(c%I.w+.5)*IC,y:((c/I.w|0)+.5)*IC});for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=c%I.w+ax,ny=(c/I.w|0)+ay;if(nx<0||ny<0||nx>=I.w||ny>=I.h)continue;const m=ny*I.w+nx;if(seen.has(m)||I.s[m])continue;seen.add(m);q.push(m);}}
 us.forEach((u,i)=>{const sp=spots[i]||spots[0];u.x=sp.x;u.y=sp.y;u.path=[];u.sel=false;u.enter=null;u.mode=null;u.fl=null;u.g=null;u.sq=null;u.task=null;u.cd=0;u.cm={t:'in'};});
 bd.in=us;bd.seen=true;bd.bg=true;bd.bt=0;bd.ai=0;bd.awT=0;gclean();
 csay('Squad is going into the '+bd.name+'.',0);}
function bgDone(bd,why){const us=bd.in.filter(u=>u.hp>0);bd.bg=false;
 if(!us.length){bd.in=[];CMD.lastLoss=time;bd.cf=(bd.cf||0)+2;csay('We lost the whole squad in the '+bd.name+'...',0);msgT=7;return;}
 bd.in=us;bldOut(bd);
 for(const u of us){u.sq=null;u.sel=false;u.cm=null;cmdHome(u);}
 csay(why==='cleared'?'The '+bd.name+' is cleared!':why==='retreat'?'Squad pulled out of the '+bd.name+' to recover.':'Squad called back from the '+bd.name+'.',0);msgT=5;}
function bgSquads(dt){for(const bd of BD)if(bd.bg)bgTick(bd,dt);}
function bgTick(bd,dt){const I=bd.I,us=bd.in;bd.bt+=dt;
 let hp=0;for(const u of us)hp+=u.hp;const avg=us.length?hp/(us.length*LIM.s.hp):0;
 if(avg<.4||(ammo<=0&&bd.bt>8)){bd.cf=(bd.cf||0)+1;bgDone(bd,'retreat');return;}
 bd.ai-=dt;
 if(bd.ai<=0){bd.ai=.5;const awake=I.zs.some(z=>z.hp>0&&z.aw);bd.awT=awake?bd.awT+.5:0;
  for(const u of us){const L=ust(u);
   if(awake&&bd.awT<20){u.sq=null;u.path=[];continue;}
   const box=I.boxes.filter(b=>!b.done).sort((a,b)=>dist(u,a)-dist(u,b))[0];
   if(box){if(u.sq!==box){u.sq=box;u.path=iPath(I,u.x,u.y,box.x,box.y);}continue;}
   let t=null,bd2=1e9;for(const z of I.zs){if(z.hp<=0)continue;const d=dist(u,z);if(d<bd2){bd2=d;t=z;}}
   if(t){if(bd2<L.rg*.7&&iLos(I,u,t))u.path=[];else u.path=iPath(I,u.x,u.y,t.x,t.y);}}}
 iupdate(dt,bd);}
$('bcc').onclick=()=>startBuild('command');$('chire').onclick=cmdHire;$('cgo').onclick=cmdOut;$('crc').onclick=cmdBack;
paintMenu();musicStart();
rs();reset();requestAnimationFrame(loop);
