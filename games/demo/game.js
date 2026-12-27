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
  maki:{m:'maki',es:'maqui: +8 de vida',en:'maqui berries: +8 health',heal:8,p:5},
  kofke:{m:'kofke',es:'pan: +16 de vida',en:'bread: +16 health',heal:16,p:10}
});
/* things worn: sold in the shop, they add to the hero's numbers (names and prices as in Kewün Newen) */
NB.addGear({
  makun:{m:'makuñ',es:'poncho: defensa +2',en:'poncho: defense +2',p:30,def:2},
  futrawino:{m:'fütra wiño',es:'wiño grande: fuerza +3',en:'big palin stick: strength +3',p:50,atk:3}
});
/* the engine's shop, warp and book texts, said in the game's language (all of them lines from Kewün Newen) */
NB.text({
  shopHello:{m:'Mari mari! Chem ngillayaimi?',es:'¡Hola! ¿Qué vas a comprar?',en:'Hello! What will you buy?'},
  shopBye:{m:'Pewkayal!',es:'¡Hasta luego!',en:'See you later!'},
  shopLeave:{m:'Pewkayal',es:'Hasta luego (salir)',en:'See you later (leave)'},
  shopThanks:{m:'Chaltu may!',es:'¡Gracias!',en:'Thank you!'},
  shopYes:{m:'Ngillayafiñ',es:'Lo voy a comprar',en:'I will buy it'},
  shopNo:{m:'Ngillalayafiñ',es:'No lo voy a comprar (volver)',en:'I will not buy it (back)'},
  warpAsk:{m:'Chew amuaimi?',es:'¿A dónde vas?',en:'Where will you go?'},
  warpStay:{m:'Mülekayan faw',es:'Quedarme aquí',en:'Stay here'},
  pBook:{m:'Chillka',es:'Tu libro de palabras',en:'Your book of words'},
  bookHead:{m:'Chillka',es:'Tu libro de palabras. ¿Qué quieres consultar?',en:'Your book of words. What do you want to look up?'}
});
/* the book: two pages copied from Kewün Newen's chillka; the second opens once the kuku has explained the endings */
NB.addBook({
  pers:{m:'Iñche, eymi, fey...',es:'Personas (sin otra marca)',en:'Persons (no other mark)',lines:[
    N('Ejemplo con pe- ("ver"), que termina en vocal:','Example with pe- ("see"), which ends in a vowel:'),
    L('','iñche pen · eymi peimi · fey pey','yo vi · tú viste · él/ella vio','I saw · you saw · he/she saw'),
    L('','iñchiw peyu · eymu peimu · feyengu peingu','nosotros dos vimos · ustedes dos vieron · ellos dos vieron','we two saw · you two saw · they two saw'),
    L('','iñchiñ peiñ · eymün peimün · feyengün peingün','nosotros vimos · ustedes vieron · ellos vieron','we saw · you all saw · they saw')]},
  imp:{m:'-nge, -mu, -mün',es:'Órdenes: a uno, a dos, a tres o más',en:'Commands: to one, to two, to three or more',req:'kuku_taught',lines:[
    L('','Kiñe: amutunge.','A uno solo: amutu-nge.','To just one: amutu-nge.'),
    L('','Epu: amutumu.','A los dos juntos: amutu-mu.','To both together: amutu-mu.')]}
});
/* word breakdown (÷): entries copied as they are from the games' desglose.js. None of them has been checked yet
   (ok:0), so players do not see them; the master copy shows them with a warning, as in the games. */
NB.addBreakdown({
  'amutunge':{p:['amu','tu','nge'],r:['irse','irse'],m:[['regreso / direccional','return/directional'],['sujeto (persona, cuando sigue un marcador de número)','imperative, 2nd person singular']],ok:0},
  'amutumu':{p:['amu','tu','mu'],r:['irse','irse'],m:[['regreso / direccional','return/directional'],['sujeto (persona, cuando sigue un marcador de número)','imperative, 2nd person dual']],ok:0},
  'ngillayaimi':{p:['ngilla','ya','i','mi'],r:['comprar','comprar'],m:[['no realizado','non.realized'],['sujeto (persona, cuando sigue un marcador de número)','subject (person)'],['número / terminación final de sujeto','number / final subject ending']],ok:0},
  'küpan':{p:['küpa','n'],r:['venir','venir'],m:[['número / terminación final de sujeto','final subject ending']],ok:0},
  'müley':{p:['müle','y'],r:['estar','estar'],m:[['número / terminación final de sujeto','final subject ending']],ok:0}
});
/* tasks: open from their 'from' flag until their 'done' flag; 'at' is where the guide points */
NB.addQuests([
  {id:'kuku',t:'Kuku',es:'Tu kuku te espera en la ruka de la izquierda.',en:'Your kuku is waiting in the ruka on the left.',done:'kuku_taught',at:['lof',4,4]},
  {id:'lolo',t:'Lolo',es:'Al este, al final del camino, hay una cueva. Abre su reja.',en:'To the east, at the end of the road, there is a cave. Open its gate.',from:'kuku_taught',done:'gate:lolo',at:['rupu',27,5]},
  {id:'boss',t:'Fütra kura wekufü',es:'Algo grande espera detrás de la puerta con cerradura.',en:'Something big waits behind the locked door.',from:'gate:lolo',done:'foe:lolo:boss',at:['lolo',10,8]}
]);
NB.addWarps([
  {m:'Lof',es:'La comunidad',en:'The community',to:['lof',21,8]},
  {m:'Lolo',es:'La entrada de la cueva',en:'The cave entrance',to:['rupu',25,7],req:'lolo_seen'}
]);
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
