/* ==========================================================================
   actions.js - Zombie special abilities (scream, alerts), specialist skills, feeding, scouting, diplomacy, intel panel.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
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
