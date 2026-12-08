/* ==========================================================================
   looks.js - sprite images and random "looks"
   Turns the data in ../sprites.js into Image objects (IM) and groups them
   into look pools (LK). Every soldier, officer, civilian and zombie gets a
   random look index when it is created (the `look` property).
   To add or remove looks: change the PNGs in assets/sprites/ and run
   `python3 tools/build_sprites.py` (see README.md).
   ========================================================================== */
const IM={},LK={};
for(const[name,src]of Object.entries(SPRITE_DATA)){const im=new Image();im.src=src;IM[name]=im;}
for(const[group,names]of Object.entries(SPRITE_LOOKS))LK[group]=names.map(n=>IM[n]);
IM.sv=IM.survivor;                       /* survivors compound (single design, not random) */
const pickLook=group=>Math.floor(Math.random()*LK[group].length);   /* random index into a look pool */
const lookImg=(group,i)=>LK[group][i]||LK[group][0];
const civImg=c=>lookImg('civilian',c.look);
/* brutes (kd 2 = boss, big = brute) keep their own single design; every other zombie uses its random look */
const zomImg=z=>z.kd==2?IM.boss:z.big?IM.brute:lookImg('zombie',z.look);
/* soldiers and the Commander ('m', always look 0) use the soldier pool, police officers the police pool */
const unitImg=u=>lookImg(u.k==='p'?'police':'soldier',u.look);
