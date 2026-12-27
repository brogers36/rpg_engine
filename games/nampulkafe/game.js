/* ============================================================
   Ñampulkafe on Nodnarb · the game pack (a port in progress, master copy only)
   The prologue (the road of the years, Kallfütrewa) and chapter 1 (Pire winkul, Pire lof, its three rukas, Kura
   lelfün, Pire lolo and the oath), carried from the game brogers36/nampulkafe onto the engine. The game itself is not touched.
   What is here and what is not: docs/PORTING.md. Files:
     game.js    this file: settings, the roots, items
     compat.js  the games' own names (kyMap, kyAsk3, nmBuild, kfOverlay...) written on top of Nodnarb, so that the
                story and the maps could be copied as they are
     story.js, caves.js, maps.js, foedata.js, songs.js   copied from the game's source by tools/port_nampulkafe.py,
                character for character
     foes.js    the wekufü of the chapter, with what each does in its turn
     port.js    the maps turned into Nodnarb maps; rings, cave tiles and hooks
   ============================================================ */
NB.game({
  id:'nampulkafe',title:'Ñampulkafe',langs:['es','en'],
  subtitle:{es:'Prólogo y capítulo 1, sobre el motor Nodnarb (copia de prueba)',en:'Prologue and chapter 1, on the Nodnarb engine (test copy)'},
  note:{es:'Flechas o WASD: caminar · Z/Enter: hablar · X: volver · M: menú. En el teléfono: toca para hablar, mantén y arrastra para caminar, dos dedos para volver.',
        en:'Arrows or WASD: walk · Z/Enter: talk · X: back · M: menu. On a phone: tap to talk, hold and drag to walk, two fingers to go back.'},
  currency:{m:'ngülliw'},
  /* the five heroes of the trilogy (src/state.js HEROES), with their drawn frames */
  heroes:{millaray:{name:'Millaray',pic:'millaray',look:{t:'F',fixedSkin:1}},ayelen:{name:'Ayelen',pic:'ayelen',look:{t:'F',fixedSkin:1}},
          llanka:{name:'Llanka',pic:'llanka',look:{t:'M',fixedSkin:1}},kallfurungi:{name:'Kallfürüngi',pic:'kallfurungi',look:{t:'M',fixedSkin:1}},
          lienkura:{name:'Lienkura',pic:'lienkura',look:{t:'F',fixedSkin:1}}},
  hd:2,
  start:{map:'nm_rupu',x:4,y:7},
  titleSong:'nmHub',battleSong:'nmBattle',bossSong:'nmOath',
  rules:'verbs',
  /* the command endings are Kewün Newen's (src/state.js ENDS), as in the demo */
  verbs:{endings:[{m:'-nge',n:1,es:'a uno',en:'to one'},{m:'-mu',n:2,es:'a dos',en:'to two'},{m:'-mün',n:3,es:'a tres o más',en:'to three or more'}],
         form:(root,e,neg)=>root.m.replace(/-$/,'')+(neg?'kil':'')+e.m.replace(/^-/,''),
         neg:{m:'-kil-'},all:{m:'Kom',es:'todos juntos',en:'all together'},again:{m:'Ka rupa',es:'otra vez',en:'once more'},variety:2,spMax:3},
  /* a new game starts in the road of the years; the hero has lived Kewün and Kuyfi, and the orders players already know
     come with them (src/nampro.js, newState) */
  newState:()=>({roots:['amutu','küpa','nagtu','tripa','umawtu','wüñotreka','lef','trana','trafo','kutrantu'],lvl:2,baseMax:28,hp:28,baseAtk:6,
    piwke:0,items:{lawen:0},flags:{nm_game:1,intro:1},specials:['lawen'],save:{map:'nm_rupu',x:4,y:7}})
});
/* the ten roots: meanings from src/state.js ROOTS and src/kuycore.js, what each command says from VG, the strength of
   the six that strike from KC_DMG. Their effects are Nodnarb's nearest to the game's (KC_FX): tripa- brings a foe out of
   the fog in the game, and fog is not in the engine yet, so here it does nothing. */
NB.addRoots({
  "amutu":{m:"amutu-",es:"irse (de aquí)",en:"go away (from here)",pow:1,
    g:{es:["¡Vete!", "¡Váyanse (ustedes dos)!", "¡Váyanse (todos)!"],en:["Go away!", "Go away, you two!", "Go away, all of you!"]}},
  "küpa":{m:"küpa-",es:"venir",en:"come",fx:'near',neg:{fx:'hold',es:'no venir: no te ataca este turno',en:'not come: it does not attack you this turn'},
    g:{es:["¡Ven!", "¡Vengan (ustedes dos)!", "¡Vengan (todos)!"],en:["Come!", "Come, you two!", "Come, all of you!"]},
    ng:{es:["¡No vengas!", "¡No vengan (ustedes dos)!", "¡No vengan (todos)!"],en:["Don't come!", "Don't come, you two!", "Don't come, all of you!"]}},
  "nagtu":{m:"nagtu-",es:"bajar",en:"come down",fx:'down',turns:3,
    g:{es:["¡Baja!", "¡Bajen (ustedes dos)!", "¡Bajen (todos)!"],en:["Come down!", "Come down, you two!", "Come down, all of you!"]}},
  "tripa":{m:"tripa-",es:"salir",en:"come out",
    g:{es:["¡Sal!", "¡Salgan (ustedes dos)!", "¡Salgan (todos)!"],en:["Come out!", "Come out, you two!", "Come out, all of you!"]}},
  "umawtu":{m:"umawtu-",es:"dormir",en:"sleep",fx:'sleep',turns:2,
    g:{es:["¡Duerme!", "¡Duerman (ustedes dos)!", "¡Duerman (todos)!"],en:["Sleep!", "Sleep, you two!", "Sleep, all of you!"]}},
  "wüñotreka":{m:"wüñotreka-",es:"volver atrás, retroceder",en:"step back",pow:0.6,fx:'back',
    g:{es:["¡Vuelve atrás!", "¡Vuelvan atrás (ustedes dos)!", "¡Vuelvan atrás (todos)!"],en:["Go back!", "Go back, you two!", "Go back, all of you!"]}},
  "lef":{m:"lef-",es:"correr, huir",en:"run away",pow:0.6,fx:'flee',
    g:{es:["¡Corre!", "¡Corran (ustedes dos)!", "¡Corran (todos)!"],en:["Run!", "Run, you two!", "Run, all of you!"]}},
  "trana":{m:"trana-",es:"caerse",en:"fall down",pow:0.5,fx:'stun',turns:1,
    g:{es:["¡Cáete!", "¡Cáiganse (ustedes dos)!", "¡Cáiganse (todos)!"],en:["Fall down!", "Fall down, you two!", "Fall down, all of you!"]}},
  "trafo":{m:"trafo-",es:"quebrarse, romperse",en:"break",pow:0.5,fx:'break',
    g:{es:["¡Quiébrate!", "¡Quiébrense (ustedes dos)!", "¡Quiébrense (todos)!"],en:["Break!", "Break, you two!", "Break, all of you!"]}},
  "kutrantu":{m:"kutrantu-",es:"enfermarse",en:"get sick",pow:0.35,fx:'dot',turns:3,
    g:{es:["¡Enférmate!", "¡Enférmense (ustedes dos)!", "¡Enférmense (todos)!"],en:["Get sick!", "Get sick, you two!", "Get sick, all of you!"]}}
});
/* Lawentun as in Kewün Newen (and the demo); what the hero has of these at this point of the trilogy is not ported */
NB.addSpecials({lawen:{m:'Lawentun',cost:2,es:'Sanar: +8 de vida a todos',en:'Heal: +8 health to everyone',heal:8}});
/* src/state.js ITEMS */
NB.addItems({lawen:{m:'lawen',es:'remedio: quita la maldición, +4 newen',en:'medicine: lifts the curse, +4 newen',heal:4,p:20}});
NB.text({bNewen:{m:'Newen',es:'Palabras de poder',en:'Words of power'}});
/* hearts: four pieces of piwke make one more (src/state.js maxHP, without the parts that belong to Kewün) */
NB.stat.maxHP=()=>S.baseMax+Math.floor((S.piwke||0)/4)*4;
/* palettes from src/mapstate.js */
NB.addPalettes({
  pewenche:{G0:'#1e3a2a',G1:'#2e5a3e',G2:'#4a7a54',G3:'#7aa880',GY:'#5a8a62',GL:'#9ac0a0',GM:'#6a9a72',S0:'#8a98b0',S1:'#c4d0e2',S2:'#e6edf6',S3:'#ffffff',D1:'#7a6a5a',D2:'#948472',D3:'#b0a08c',FR:'#f0f0ff',FY:'#ffe0a0',FW:'#ffffff'},
  ash:{G0:'#2a2a24',G1:'#4a4a3a',G2:'#62624e',G3:'#8a8a70',GY:'#6a6a54',GL:'#9a9a80',GM:'#7a7a62',S0:'#3a3434',S1:'#5a5252',S2:'#6e6464',S3:'#8a8080',D1:'#4a3a32',D2:'#5a4a40',D3:'#74645a',FR:'#f86018',FY:'#ffb040',FW:'#d0c0b0'},
  rukain:{C0:'#1a0e06',C1:'#38220e',C2:'#54381c',C3:'#74542e',CD:'#2a180a'},
  /* Pire lolo: the game paints this cave with its own drawn rock and floor (skin 'pire', the ice cave's). Those are not
     carried over; this palette gives the engine's cave the same cold, from the three blues of the game's icicles */
  nmcave:{C0:'#0e1a2a',C1:'#1c3046',C2:'#2a4660',C3:'#3e6484',CD:'#16283a',S0:'#16283c',S1:'#2c4a68',S2:'#4a78a0',S3:'#8fc4e8'}
});
