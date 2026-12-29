/* ============================================================
   Ñampulkafe on Nodnarb · the wekufü of chapter 1 (src/namch1.js ET and kyEnemyAct; art: src/namfoe.js)
     n1nuk  ñüküf wekufü      a mask of frost asking for silence: takes newen
     n1ul   trangliñ ül       a stolen song caught in ice: it cries out and hurts; broken, it gives the song back
     n1chi  chillka üñüm      a school copybook folded into a bird: pecks harder if you repeat your last word
     n1wem  trangliñ wemul    a huemul of ice: lowers its horns one turn, charges the next
   Their numbers (hp, atk, xp, gold) and the words of each move are the game's. The moves are written again on the
   engine's battle, whose blow is not the game's formula: this is a port of what they do, not of every number.
     n1kam  Fütra kampana     the school bell: tolls every third turn
     n1thi  Ül weñefe         the song thief: steals newen into its cage, and drops it all when it falls
     n1oat  Ülkantulayay      the first oath; under half, its ribs open (n1oat2) and the songs begin to get out
   ============================================================ */
(function(){
const W=NM_FW;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const tell=(f,es,en,then)=>say([N(cap(f.def.m)+' '+es,cap(f.def.m)+' '+en)],then);
/* a blow with its own words, `mult` times the foe's strength */
function blow(B,f,mult,es,en,done){let a=f.def.atk;if(f.st.weak>0){f.st.weak--;a=Math.ceil(a/2)}const up=B.up(),t=up[rnd(up.length)];
  if(f.st.back){f.st.back=0;return B.strike(f,0,done,t,true)}
  const d=Math.max(1,Math.round(a*mult)+rnd(2)-t.def);
  B.strike(f,d,()=>say([N(cap(f.def.m)+es+' (−'+d+').',cap(f.def.m)+en+' (−'+d+').')],done),t)}
NB.addFoes({
  n1nuk:{m:'ñüküf wekufü',pic:'n1nuk',hp:15,atk:4,def:0,xp:12,gold:[6,9],size:52,fly:1,color:'#b8d0f0',
    turn(B,f,done){if(f.n%3===2&&(S.sp||0)>0){S.sp--;sfx('bad');B.float(B.hero.x,B.hero.y-48,'−✦','#c0b8ff');tell(f,"se lleva el dedo de hielo a la cara, y el aire se queda sin sonido: una palabra se te apaga (−✦).","lifts its finger of ice to its face, and the air goes soundless: one of your words goes out (−✦).",done);return true}}},
  n1ul:{m:'trangliñ ül',pic:'n1ul',hp:13,atk:4,def:0,xp:11,gold:[5,8],size:48,color:'#a0c8f0',
    turn(B,f,done){if(f.n%2===0){B.quake=5;blow(B,f,1.25," grita la misma nota, atrapada en el hielo, y te retumba adentro"," cries the same note, caught in the ice, and it booms inside you",done);return true}}},
  n1chi:{m:'chillka üñüm',pic:'n1chi',hp:12,atk:4,def:0,xp:11,gold:[6,9],size:46,fly:1,color:'#e8e0c8',
    turn(B,f,done){const r=B.last&&B.last.root;if(r&&f.lr===r){blow(B,f,1.5," te corrige a picotazos: «¡otra vez lo mismo!»"," corrects you with its beak: \"the same thing again!\"",done);f.lr=r;return true}f.lr=r}},
  n1wem:{m:'trangliñ wemul',pic:'n1wem',hp:28,atk:5,def:0,xp:22,gold:[12,16],size:70,color:'#c0d8f0',
    turn(B,f,done){if(f.wind){f.wind=0;B.quake=10;blow(B,f,1.9," embiste con los cuernos"," charges with its horns",done);return true}
      if(f.n%3===1){f.wind=1;tell(f,"baja la cabeza y rasca la nieve: va a embestir. Detenlo, o cúbrete.","lowers its head and paws the snow: it is going to charge. Stop it, or cover yourself.",done);return true}}}
,
  /* the two guardians of the cave */
  n1kam:{m:'Fütra kampana',pic:'n1kam',hp:54,atk:5,def:0,xp:70,gold:[36,40],size:84,color:'#c8a050',
    turn(B,f,done){if(f.n%3===0){const had=(S.sp||0)>0,t=had?' (−✦)':'';if(had)S.sp--;B.quake=14;nmToll();blow(B,f,1.3,W.n1kam[0]+t,W.n1kam[1]+t,done);return true}}},
  n1thi:{m:'Ül weñefe',pic:'n1thi',hp:58,atk:5,def:0,xp:80,gold:[40,44],size:86,color:'#c0d8f0',
    turn(B,f,done){if(f.n%3===2&&(S.sp||0)>0){S.sp--;f.cage=(f.cage||0)+1;sfx('bad');B.float(B.hero.x,B.hero.y-48,'−✦','#c0b8ff');tell(f,W.n1thi[0],W.n1thi[1],done);return true}
      if(f.n%4===0&&f.hp<f.max){const h=Math.min(7,f.max-f.hp);f.hp+=h;B.float(f.x,f.y-86,'+'+h,'#bfe6ff');tell(f,W.n1thi[2]+h+').',W.n1thi[3]+h+').',done);return true}}},
  /* the oath itself: under half its strength its ribs open (it becomes n1oat2) and the songs begin to get out */
  n1oat:{m:'Ülkantulayay',pic:'n1oat',hp:70,atk:5,def:0,xp:180,gold:[100,100],size:124,boss:1,quiz:'n1oat',color:'#b8d8f8',
    turn(B,f,done){
      if(f.hp>0&&f.hp<=f.max*.5){f.id='n1oat2';f.def=NB.foes.n1oat2;f.n=0;if((S.sp||0)<SPMAX)S.sp=(S.sp||0)+1;B.quake=14;f.flash=16;sfx('cast');playSong('nmOath2');say([N(W.open[0],W.open[1])],done);return true}
      if(f.n%3===0){if((S.sp||0)>0)S.sp--;blow(B,f,1.15,W.n1oat[0],W.n1oat[1],done);return true}
      if(f.n%5===0&&f.hp<f.max){const h=Math.min(10,f.max-f.hp);f.hp+=h;B.float(f.x,f.y-124,'+'+h,'#bfe6ff');tell(f,W.n1oat[2]+h+').',W.n1oat[3]+h+').',done);return true}}},
  n1oat2:{m:'Ülkantulayay',pic:'n1oat2',hp:70,atk:5,def:0,xp:180,gold:[100,100],size:124,boss:1,quiz:'n1oat',color:'#ffd870',
    turn(B,f,done){
      if(f.n%4===0){B.quake=9;blow(B,f,1.2,W.n1oat2[0],W.n1oat2[1],done);return true}
      if(f.n%3===1&&(S.sp||0)<SPMAX){S.sp=(S.sp||0)+1;sfx('heal');B.float(B.hero.x,B.hero.y-48,'+✦','#ffe080');say([N(W.n1oat2[2],W.n1oat2[3])],()=>foeAttack(f,done));return true}}}
});
/* every other foe in the games' table ET (the four of the open world): its turn is decided by the game's own kyEnemyAct,
   copied with its chapter. That function says what happens (a blow of some strength with its words, or only words);
   this gives it the engine's battle to say it to */
function kyTurn(Bt,f,done){f.t=f.id;f.label=cap(f.def.m);Bt.en=Bt.foes;Bt.foes.forEach(q=>{if(!q.t)q.t=q.id;if(!q.label)q.label=cap(q.def.m)});   // the games keep those in the fight in B.en
  const fx=[],fxe=[],hf=[];let hit=null;
  const took=kyEnemyAct(f,fx,fxe,hf,(e,m,o)=>{hit={m,o}});
  if(f.t!==f.id&&NB.foes[f.t]){f.id=f.t;f.def=NB.foes[f.t]}   // it has become its other body
  hf.forEach(h=>{try{h()}catch(err){}});if(Bt.shake){Bt.quake=Bt.shake;Bt.shake=0}
  const ls=fx.map((t,i)=>N(t,fxe[i]||t));
  if(hit){const go=()=>blow(Bt,f,hit.m,hit.o.es,hit.o.en,done);if(ls.length)say(ls,go);else go();return true}
  if(ls.length){say(ls,took?done:()=>foeAttack(f,done));return true}
  if(took===true){done();return true}}
/* a boss's question: the games' kyBossQ gives it by looking at who is in the fight; it is asked here once for each boss,
   with a fight made up for the asking, and its (two) answers become the engine's pool of questions */
function kyQuiz(id){const keep=B,out=[];try{B={en:[{t:id}],kyQlast:null};const a=kyBossQ();if(a){out.push(a);B.kyQlast=a.q.es;const b=kyBossQ();if(b&&b!==a)out.push(b)}}catch(err){}B=keep;
  return out.map(q=>({m:q.q.m,es:q.q.es,en:q.q.en,o:q.o,a:q.o.indexOf(q.a)}))}
for(const id in ET)if(!NB.foes[id]){const E=ET[id],qz=E.boss?kyQuiz(id):[];if(qz.length)NB.addQuiz(id,qz);
  NB.addFoes({[id]:{m:E.name,pic:id,hp:E.hp,atk:E.atk,def:0,xp:E.xp,gold:E.gold,size:E.bs,fly:E.fly?1:0,boss:E.boss?1:0,quiz:qz.length?id:undefined,turn:kyTurn}})}
/* the question that finishes the oath: the two the game asks, in the engine's form */
NB.addQuiz('n1oat',NM_OATHQ.map(q=>({m:q.q.m,es:q.q.es,en:q.q.en,o:q.o,a:q.o.indexOf(q.a)})));
/* what they give back when they fall: the song in the ice, the words in the cage */
let last=null;NB.on('battleStart',B=>{last=B});
/* what the copied chapters do when a fight is won (their wrappers of the games' victory: money a foe took is given back),
   told who was in the fight the way the games keep it (B.en, each with its kind in t) */
NB.on('battleWon',()=>{if(!last)return;const keep=B;try{B={en:last.foes.map(f=>{f.t=f.id;return f}),kyQok:last.foes.some(f=>f.quizOK)?1:0};victory();persist()}catch(err){}B=keep});
NB.on('battleWon',()=>{const fs=last?last.foes:[],n=fs.filter(f=>f.id==='n1ul'&&!f.fled).length,cg=fs.reduce((q,f)=>q+(f.cage||0),0);last=null;if(!n&&!cg)return;
  const ls=[];if(n){const h=3*n;S.hp=Math.min(maxHP(),S.hp+h);ls.push(N('El hielo se quiebra y el canto sale volando. Al pasar te deja su calor (+'+h+').','The ice cracks and the song flies out. As it goes by it leaves you its warmth (+'+h+').'))}
  if(cg){S.sp=Math.min(SPMAX,(S.sp||0)+cg);ls.push(NM_CAGE)}
  sfx('heal');persist();say(ls)});
})();
