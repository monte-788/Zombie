/* ==========================================================================
   audio.js - Sound effects and the sound switch.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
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
const FINE=matchMedia('(any-hover:hover) and (any-pointer:fine)').matches,K=x=>FINE?' (key '+x+')':'';


/* ---- Voice lines (voices.js) ----------------------------------------------------------------
   radioVoice('defence') plays VOICE_DATA.defence as-is (the MP3 already has the radio effect).
   A plain <audio> element is used so the whole clip always plays to the end. */
const VA={};
function radioVoice(name){
 if(MUTE||!VOICE_DATA[name])return;
 try{let a=VA[name];if(!a){a=VA[name]=new Audio(VOICE_DATA[name]);a.preload='auto';}
  a.pause();a.currentTime=0;a.volume=1;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
