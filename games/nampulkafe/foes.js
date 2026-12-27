/* ============================================================
   Ñampulkafe on Nodnarb · the wekufü of chapter 1 above ground (src/namch1.js ET and kyEnemyAct; art: src/namfoe.js)
     n1nuk  ñüküf wekufü      a mask of frost asking for silence: takes newen
     n1ul   trangliñ ül       a stolen song caught in ice: it cries out and hurts; broken, it gives the song back
     n1chi  chillka üñüm      a school copybook folded into a bird: pecks harder if you repeat your last word
     n1wem  trangliñ wemul    a huemul of ice: lowers its horns one turn, charges the next
   Their numbers (hp, atk, xp, gold) and the words of each move are the game's. The moves are written again on the
   engine's battle, whose blow is not the game's formula: this is a port of what they do, not of every number.
   The two minibosses and the oath belong to the cave (part 2).
   ============================================================ */
(function(){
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
});
/* what they give back when they fall: the song in the ice */
let last=null;NB.on('battleStart',B=>{last=B});
NB.on('battleWon',()=>{const n=last?last.foes.filter(f=>f.id==='n1ul'&&!f.fled).length:0;last=null;if(!n)return;
  const h=3*n;S.hp=Math.min(maxHP(),S.hp+h);sfx('heal');persist();say([N('El hielo se quiebra y el canto sale volando. Al pasar te deja su calor (+'+h+').','The ice cracks and the song flies out. As it goes by it leaves you its warmth (+'+h+').')])});
})();
