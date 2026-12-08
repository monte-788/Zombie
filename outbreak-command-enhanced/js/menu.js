/* ==========================================================================
   menu.js - Main menu, difficulty, menu music, starting a game.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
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


/* ---- Full screen (button in the zoom column and in the menu) ---- */
const FSE=document.documentElement,fsOn=()=>document.fullscreenElement||document.webkitFullscreenElement;
const fsOK=!!(FSE.requestFullscreen||FSE.webkitRequestFullscreen);
function fsToggle(){try{if(fsOn())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else(FSE.requestFullscreen||FSE.webkitRequestFullscreen).call(FSE);}catch(e){}}
function fsSync(){const on=!!fsOn();$('fs').innerHTML=on?'&#10005;':'&#9974;';$('bfs').textContent=on?'Exit full screen':'Full screen';}
if(fsOK){$('fs').onclick=fsToggle;$('bfs').onclick=fsToggle;document.addEventListener('fullscreenchange',fsSync);document.addEventListener('webkitfullscreenchange',fsSync);}
else{$('fs').style.display='none';$('bfs').style.display='none';}
