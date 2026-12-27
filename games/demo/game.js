/* ============================================================
   Nodnarb demo · the game pack
   A very small game that uses every part of the engine once: a lof with people on set paths and a dog drawn from
   a picture sheet, two rukas, a road with random and visible fights, and a cave with a block puzzle, a key, a
   locked door and a boss. Its Mapudungun is copied from lines already in the games (nothing new was written), and
   its drawn art was brought from Ñampulkafe with tools/import_art.py.
   ============================================================ */
NB.game({
  id:'demo',title:'Nodnarb · demo',langs:['es','en'],
  subtitle:{es:'Un juego mínimo hecho con el motor',en:'A minimal game built on the engine'},
  note:{es:'Flechas o WASD: caminar · Z/Enter: hablar · X: volver · M: menú. En el teléfono: toca para hablar, mantén y arrastra para caminar, dos dedos para volver.',
        en:'Arrows or WASD: walk · Z/Enter: talk · X: back · M: menu. On a phone: tap to talk, hold and drag to walk, two fingers to go back.'},
  currency:{m:'ngülliw'},
  /* looks are in the games' format (engine/people.js) */
  heroes:{millaray:{name:'Millaray',pic:'millaray',look:{t:'F',r:'#2a64c8',c:'#8a2458',fixedSkin:1}},     // pic: the drawn frames in art/people/millaray/
          llanka:{name:'Llanka',pic:'llanka',look:{t:'M',fixedSkin:1}}},                                   // look: what the engine draws if they are missing
  hd:2,   // draw at twice the resolution, so pictures with 2x detail (the dog) show it
  start:{map:'lof',x:10,y:6},
  titleSong:'intro',battleSong:'battle',bossSong:'boss',
  rules:'verbs',
  /* how this game's language joins a root and an ending, and what each ending means (rules "verbs") */
  verbs:{endings:[{m:'-nge',n:1,es:'le hablas a uno',en:'you speak to one'},{m:'-mu',n:2,es:'les hablas a dos',en:'you speak to two'},{m:'-mün',n:3,es:'les hablas a tres o más',en:'you speak to three or more'}],
         form:(root,e)=>root.m.replace(/-$/,'')+e.m.replace(/^-/,'')},
  newState:()=>({roots:['amutu'],items:{maki:2}})
});
NB.addRoots({
  amutu:{m:'amutu-',es:'irse (de aquí)',en:'go away (from here)',pow:1},
  umawtu:{m:'umawtu-',es:'dormir',en:'sleep',pow:0,fx:'sleep',turns:2},
  'llüka':{m:'llüka-',es:'tener miedo',en:'be afraid',pow:.5,fx:'weak',turns:3}
});
NB.addItems({
  maki:{m:'maki',es:'maqui: +8 de vida',en:'maqui berries: +8 health',heal:8},
  kofke:{m:'kofke',es:'pan: +16 de vida',en:'bread: +16 health',heal:16}
});
/* pic: the drawn battle frames in art/foes/<pic>/ ; size: how tall the foe stands in battle, in game pixels */
NB.addFoes({
  kolokolo:{m:'kolokolo',pic:'kolokolo',hp:12,atk:3,def:0,xp:6,gold:3,color:'#b8742a',size:42},
  kura:{m:'kura wekufü',pic:'kura',hp:18,atk:4,def:1,xp:9,gold:6,color:'#6a6a76',size:44},
  futrakura:{m:'fütra kura wekufü',pic:'kura',hp:40,atk:6,def:1,xp:40,gold:30,color:'#6a6a76',size:68}
});
/* a picture from art/: a walking sheet (4 rows: down, left, right, up; 4 steps each) */
NB.art.sheet('trewa',{src:'art/trewa.png',fw:32,fh:32,frames:4,scale:.5});   // drawn at 2x detail, shown at half size
NB.addPalettes({
  cave:{C0:'#14161c',C1:'#2c3038',C2:'#3c424c',C3:'#5a626e',CD:'#22262e'}
});
