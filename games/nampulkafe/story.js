/* ============================================================
   Ñampulkafe on Nodnarb · the story: the frame of the game, the prologue and chapter 1 (Kiñe lof, pire mew)
   From src/nampro.js, src/namch1.js, src/namd24.js and src/maplogic.js.
   ============================================================ */
/* Copied character for character from Ñampulkafe (brogers36/nampulkafe, commit 068464d) by a script; the few places
   where a line had to change for Nodnarb are listed at the top of compat.js. No Mapudungun here is new. */

/* ---- nampro.js: the oaths ---- */
const NM_OATHS=[
  {k:'ulk',o:'Ülkantulayay',a:'Ülkantupe',v:'ülkantu',es:'no cantarán',en:'they will not sing',place:['Kiñe lof, pire mew','un lof, en la nieve','a lof, in the snow']},
  {k:'nut',o:'Nütramkalayay',a:'Nütramkape',v:'nütramka',es:'no conversarán',en:'they will not talk together',place:['Kiñe kachilla lelfün mew','un trigal','a wheat field']},
  {k:'kim',o:'Kimlayay',a:'Kimpe',v:'kim',es:'no sabrán',en:'they will not know',place:['Kiñe chillkatuwe ruka mew','una escuela','a school']},
  {k:'win',o:'Wiñolayay',a:'Wiñope',v:'wiño',es:'no volverán',en:'they will not come back',place:['Waria mew','la ciudad','the city']},
  {k:'tuk',o:'Tukulpalayay',a:'Tukulpape',v:'tukulpa',es:'no recordarán',en:'they will not remember',place:['Kiñe ñüküf ruka mew','una casa callada','a quiet house']}];
const nmHalfLine=(O,h)=>h===1?O.o+' tañi pu püñeñ.':O.o+', ka ñi pu püñeñ ñi pu püñeñ.';
const nmHalfAns=(O,h)=>h===1?O.a+' tañi pu püñeñ.':O.a+', ka ñi pu püñeñ ñi pu püñeñ.';
const nmHas=(k,h)=>!!(S&&S.flags&&S.flags['nm_h_'+k+'_'+h]);
const nmHalves=()=>NM_OATHS.reduce((n,O)=>n+(nmHas(O.k,1)?1:0)+(nmHas(O.k,2)?1:0),0);
const nmOn=()=>!!(S&&S.flags&&S.flags.nm_game);
/* the kuku, singing from the hollow crown in future Santiago: her voice arrives as a song, from far */
const KUKU=(m,es,en)=>L('Kuku',m,es,en);
const DOGN=(es,en)=>N(es,en);
/* ---- nampro.js: the opening ---- */
function nmOpening(){P.dir='right';S.save={map:'nm_rupu',x:4,y:7};persist();
  const lines1=[N('Kallfüray abrió una puerta para una sola persona, y tú la cruzaste. Tu kuku se quedó en la corona hueca, en un Santiago de otro tiempo, cantando.','Kallfüray opened a door for one person, and you went through it. Your kuku stayed in the hollow crown, in a Santiago of another time, singing.'),
    KUKU('Ülkantuan. Allkütuaen.','Voy a cantar. Me vas a escuchar.','I will sing. You will listen to me.'),
    N('Caes por el túnel de los años, hacia un lof en la nieve.','You fall down the tunnel of the years, toward a lof in the snow.')];
  const lines2=[N('A mitad de la caída algo delgado y frío cruza el túnel, como un hilo de humo que corta una tela. La espiral se rompe.','Halfway down, something thin and cold crosses the tunnel, like a thread of smoke cutting through cloth. The spiral breaks.'),
    N('Por la rotura ves los cinco juramentos que nombró Kallfüray, cada uno en su ventana de luz... y ves cómo una mano de niebla los parte en dos, uno por uno, y avienta las mitades lejos, a otros años.','Through the tear you see the five oaths Kallfüray named, each in its window of light... and you see a hand of fog split them in two, one by one, and fling the halves far off, into other years.'),
    N('Después, nada. Caes de lado, fuera del túnel.','Then nothing. You fall sideways, out of the tunnel.')];
  say(lines1,()=>{const go=()=>{say(lines2,()=>{mode='map';nmWake()})};
    if(typeof kfOverlay==='function')kfOverlay('spiral',go);else go()})}
function nmWake(){setTimeout(()=>say([N('Despiertas sobre una tierra gris que no es de ningún año. El aire zumba bajito. Más allá, en fila, flotan cinco anillos de luz.','You wake on a grey ground that belongs to no year. The air hums softly. Further on, in a row, five rings of light are floating.'),
  KUKU('Allküfiñ...','Los oigo...','I hear them...'),
  N('Es la voz de tu kuku, muy lejos, cantando. «Estás en el camino de los años. Los juramentos ya no están enteros: los partieron en dos. Las primeras mitades las sigo oyendo donde dijo Kallfüray. Las otras... todavía no.»','It is your kuku\'s voice, far away, singing. "You are on the road of the years. The oaths are not whole any more: they were split in two. I can still hear the first halves where Kallfüray said. The others... not yet."'),
  N('Algo se mueve junto a las piedras: una luz azul, baja, que respira.','Something moves by the stones: a blue light, low to the ground, breathing.')]),500)}
/* ---- namd24.js: the dog may be given another name; the texts follow it ---- */
const DOGK='Kallfütrewa',dogNm=()=>S&&S.dogName||DOGK,dogR=s=>typeof s==='string'&&S&&S.dogName&&S.dogName!==DOGK&&s.indexOf(DOGK)>=0?s.split(DOGK).join(S.dogName):s;
const dogL=l=>{if(!l||typeof l!=='object'||!(S&&S.dogName)||S.dogName===DOGK)return l;if(l.who&&typeof l.m==='string'&&l.m.indexOf(DOGK)>=0)return l;let o=null;for(const k of ['m','es','en','who','g','mh'])if(typeof l[k]==='string'&&l[k].indexOf(DOGK)>=0){o=o||Object.assign({},l);o[k]=dogR(l[k])}return o||l};
/* ---- nampro.js: the road of the years ---- */
function nmDogMeet(){const F=S.flags;if(F.nm_dog)return;
  say([N('Un perro grande, oscuro como la noche, con una llama azul que le sale del lomo y de la cola. No quema: alumbra. Te huele las manos, despacio, y después te mira.','A big dog, dark as night, with a blue flame rising from his back and tail. It does not burn: it gives light. He smells your hands, slowly, and then looks at you.'),
    KUKU('Kallfütrewa...','Kallfütrewa...','Kallfütrewa...'),
    N('«Kallfütrewa», canta tu kuku desde lejos, como quien saluda a alguien conocido. «Camina entre los tiempos como tú caminas entre las rukas. Huele lo que el olvido esconde. Él va a encontrar las mitades.»','"Kallfütrewa," your kuku sings from far off, as one greets someone known. "He walks between the times as you walk between the rukas. He smells what the forgetting hides. He will find the halves."'),
    N('El perro da una vuelta alrededor de ti y se sienta a tu lado, mirando los anillos. Ya no se va a ir.','The dog circles you once and sits at your side, looking at the rings. He is not going to leave now.')],
    ()=>{F.nm_dog=1;const i=ents.findIndex(e=>e.id==='nm_dog0');if(i>=0)ents.splice(i,1);persist();sfx('lvl');
      dogName(()=>say([L('','Kallfütrewa','Kallfütrewa camina contigo. Cuando haya una mitad de juramento cerca, la va a oler. Puedes hablarle (A) para que te muestre por dónde.','Kallfütrewa walks with you. When a half of an oath is near, he will smell it. You can talk to him (A) to have him show you the way.'),
        N('Kallfütrewa pasea frente a los cinco anillos y vuelve: todos huelen a algo. Cruza el que quieras; el orden lo pones tú.','Kallfütrewa walks past the five rings and comes back: they all smell of something. Go through whichever you like; the order is yours.')]))})}
function nmRingState(i){const O=NM_OATHS[i];return {h1:nmHas(O.k,1),h2:nmHas(O.k,2),open:i===0&&S.flags.nm_dog}}
function nmRing(i){const O=NM_OATHS[i],st=nmRingState(i),F=S.flags;
  if(!F.nm_dog)return say([N('El anillo zumba, pero la luz no te deja pasar. Algo cerca de las piedras respira.','The ring hums, but its light will not let you through. Something near the stones is breathing.')]);
  if(i>0)return say([N('Ves adentro, borroso: '+O.place[1]+'. Tu kuku canta bajito, buscando, pero todavía no encuentra el camino a ese año.','You see inside, blurred: '+O.place[2]+'. Your kuku sings softly, searching, but she has not found the way to that year yet.'),
    L('',O.o,'«'+O.es+'». (Este capítulo todavía no está hecho.)','"'+O.en+'". (This chapter is not built yet.)')]);
  if(st.h1)return say([N('El primer anillo ya está tranquilo: su mitad la llevas tú. La otra mitad, «ka ñi pu püñeñ ñi pu püñeñ», está en otro año. Tu kuku todavía la busca.','The first ring is calm now: you carry its half. The other half, "ka ñi pu püñeñ ñi pu püñeñ", is in another year. Your kuku is still searching for it.')],()=>choose(N('¿Vuelves al lof de Pewenray?','Do you go back to Pewenray\'s lof?'),
      [{m:'Mülekayan faw',g:S.gloss==='en'?'I will stay here':'me quedo aquí',v:0},{m:'Amuayu',g:S.gloss==='en'?'let\'s go, the two of us':'vamos los dos',v:1}],v=>{
      if(!v)return;const go=()=>loadMap('n1_winkul',2,8);if(typeof kyTimeTravel==='function')kyTimeTravel(go);else go()},true));
  choose(L('',O.place[0],'Detrás del anillo: '+O.place[1]+'. ¿Cruzas?','Beyond the ring: '+O.place[2]+'. Do you go through?'),
    [{m:'Mülekayan faw',g:S.gloss==='en'?'I will stay here':'me quedo aquí',v:0},{m:'Amuayu',g:S.gloss==='en'?'let\'s go, the two of us (you and Kallfütrewa)':'vamos los dos (tú y Kallfütrewa)',v:1}],v=>{
      if(!v)return;F.nm_c1_in=1;persist();const go=()=>{loadMap('n1_winkul',2,8);if(!F.nm_c1_arr)setTimeout(nmC1Arrive,600)};
      if(typeof kyTimeTravel==='function')kyTimeTravel(go);else go()},true)}
function nmDrawRing(c,X,Y,i){const st=nmRingState(i),t=frame/18+i,pulse=.5+.5*Math.sin(t);if(typeof nmRingArt==='function'&&nmRingArt(c,X,Y,i,st))return;
  const col=st.h1&&st.h2?'255,230,140':st.h1?'200,170,255':st.open?'255,214,120':'150,130,190';
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(X,Y,2,X,Y,22);g.addColorStop(0,'rgba('+col+','+(.45+.2*pulse).toFixed(2)+')');g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.fillRect(X-22,Y-22,44,44);c.restore();
  c.save();c.strokeStyle='rgba('+col+','+(st.open||st.h1?1:.6)+')';c.lineWidth=2;
  if(st.h1&&!st.h2){c.beginPath();c.ellipse(X,Y,7,11,0,Math.PI*.5,Math.PI*1.5);c.stroke();c.setLineDash([2,2]);c.strokeStyle='rgba(150,130,190,.5)';c.beginPath();c.ellipse(X,Y,7,11,0,-Math.PI*.5,Math.PI*.5);c.stroke()}
  else{c.beginPath();c.ellipse(X,Y,7,11,0,0,Math.PI*2);c.stroke()}
  c.restore();c.fillStyle='rgba('+col+','+(.12+.08*pulse).toFixed(2)+')';c.beginPath();c.ellipse(X,Y,5,8,0,0,Math.PI*2);c.fill()}
function nmDogTalk(){const g=guideTarget(),en=S.gloss==='en';
  if(!g)return say([DOGN('Kallfütrewa se echa a tus pies y cierra los ojos. Por ahora no huele nada.','Kallfütrewa lies down at your feet and closes his eyes. For now he smells nothing.')]);
  const here=g.map===CUR,mp=MAPS[g.map],nm=mp&&mp.name&&mp.name.m||g.q;
  say([DOGN(here?'Kallfütrewa levanta el hocico y da una vuelta en el sitio: es aquí, cerca. '+g.es:'Kallfütrewa olfatea el aire y mira hacia '+nm+'. '+g.es,
    here?'Kallfütrewa lifts his nose and turns on the spot: it is here, close by. '+g.en:'Kallfütrewa sniffs the air and looks toward '+nm+'. '+g.en)])}
function nmGainHalf(O,h,then){const F=S.flags;F['nm_h_'+O.k+'_'+h]=1;persist();sfx('lvl');
  const n=nmHalves();
  say([N('La frase se despega del aire como una hoja de hielo, todavía con su respuesta pegada, y cae en tus manos. Pesa poco y está tibia.','The sentence comes loose from the air like a leaf of ice, its answer still stuck to it, and falls into your hands. It weighs little and it is warm.'),
    L('',nmHalfLine(O,h),'Mitad de juramento · '+n+'/10. Con su respuesta: «'+nmHalfAns(O,h)+'»','Half of an oath · '+n+'/10. With its answer: "'+nmHalfAns(O,h)+'"'),
    KUKU('Kiñe trokiñ.','Un pedazo.','One piece.')],then)}
/* ---- maplogic.js: a piece of piwke ---- */
function gainPiwke(pre){
  S.piwke++;const full=S.piwke%4===0;sfx(full?'lvl':'pick');
  if(full)S.hp=Math.min(maxHP(),S.hp+HPQ);
  persist();
  say(pre.concat([L('','Piwke!',full?'¡Juntaste cuatro pedazos de piwke! Ganas un corazón nuevo.':'Encontraste un pedazo de piwke ('+(S.piwke%4)+'/4). Con cuatro ganas un corazón.',
    full?'You gathered four piwke pieces! You gain a new heart.':'You found a piwke piece ('+(S.piwke%4)+'/4). Four make a new heart.')]));
}
/* ---- nampro.js: the tasks and the guide of this game ---- */
const NM_TASKS=[];   // each chapter pushes a function F=>[ [title, done, es, en], ... ]
const NM_GUIDE=[];   // each chapter pushes a function F=>target or null
NB.addQuestSource(F=>{const out=[],Q=(t,done,es,en)=>out.push({t,done:!!done,es,en});
  if(!F.nm_dog)Q('Tripantu rüpü',0,'Algo respira junto a las piedras del camino de los años.','Something is breathing by the stones of the road of the years.');
  for(const f of NM_TASKS)for(const t of f(F))Q.apply(null,t);
  if(F.nm_dog)Q('Juramentos · '+nmHalves()+'/10',nmHalves()>=10,'Cinco juramentos, cada uno partido en dos y repartido por el tiempo: '+NM_OATHS.map(O=>O.o+' '+(nmHas(O.k,1)?'■':'□')+(nmHas(O.k,2)?'■':'□')).join(' · ')+'.','Five oaths, each split in two and scattered through time: '+NM_OATHS.map(O=>O.o+' '+(nmHas(O.k,1)?'■':'□')+(nmHas(O.k,2)?'■':'□')).join(' · ')+'.');
  return out});
function guideTarget(){const F=S.flags;
  if(!F.nm_dog)return{map:'nm_rupu',q:'Tripantu rüpü',es:'Algo respira junto a las piedras.',en:'Something is breathing by the stones.'};
  for(const f of NM_GUIDE){const g=f(F);if(g!==undefined)return g}
  return null}
/* ---- namch1.js: chapter 1 ---- */
const NMO1=NM_OATHS[0];
const NM1_NOTYET=[N('Al norte, entre las rocas, está la boca de una cueva. Kallfütrewa se planta delante y no te deja pasar: primero, la gente del lof.','To the north, among the rocks, is the mouth of a cave. Kallfütrewa plants himself in front of you and will not let you pass: first, the people of the lof.')];
function nmC1Arrive(){const F=S.flags;if(F.nm_c1_arr)return;F.nm_c1_arr=1;persist();
  say([N('Nieve hasta las rodillas, pewen negros contra el cielo blanco, y abajo, al este, humo de fogones. Hace mucho frío.','Snow up to your knees, black pewen against a white sky, and below, to the east, hearth smoke. It is very cold.'),
    KUKU('Kiñe lof, pire mew.','Un lof, en la nieve.','A lof, in the snow.'),
    N('«Es aquí», canta tu kuku, lejos. «Es otro tiempo: los años en que llegaron las escuelas a los valles. Ten cuidado con lo que dices, y con quién.»','"It is here," your kuku sings, far away. "It is another time: the years when the schools came to the valleys. Be careful what you say, and to whom."'),
    DOGN('Kallfütrewa levanta el hocico hacia el humo y suelta un gemido bajo: huele algo frío en el lof.','Kallfütrewa lifts his nose toward the smoke and lets out a low whine: he smells something cold in the lof.')])}
/* the ring back to the road of the years, at the west end of the slope */
{const _ed=edge;edge=function(d){if(CUR==='n1_winkul'&&d==='left'&&nmOn()){if(active)return;
    return choose({m:'Tripantu rüpü',es:'El anillo por el que llegaste. ¿Vuelves al camino de los años?',en:'The ring you came through. Do you go back to the road of the years?'},
      [{m:'Mülekayan faw',g:S.gloss==='en'?'I will stay here':'me quedo aquí',v:0},{m:'Wiñotuan',g:S.gloss==='en'?'I will go back':'voy a volver',v:1}],v=>{
        if(!v)return;const go=()=>loadMap('nm_rupu',8,5);if(typeof kyTimeTravel==='function')kyTimeTravel(go);else go()},true)}
  return _ed.apply(this,arguments)}}
function n1Lonko(){const F=S.flags;
  if(F.nm_c1_done)return say([L('Lonko','Fewla ülkantukeiñ.','Ahora cantamos.','Now we sing.'),N('El lonko se ríe, y por primera vez se le ve la cara entera.','The lonko laughs, and for the first time you can see his whole face.')]);
  if(F.nm_c1_lonko)return say([L('Lonko','Pewenray ñi ruka...','La ruka de Pewenray...','Pewenray\'s ruka...'),N('«Habla con ella. Su ruka es la de la esquina, junto al telar. Y si quieres saber de los cantos, la papay los guardaba todos.»','"Talk to her. Hers is the ruka in the corner, by the loom. And if you want to know about the songs, the papay used to keep them all."')]);
  F.nm_c1_lonko=1;persist();
  say([L('Lonko','Mari mari. Iney am eymi?','Hola. ¿Y tú quién eres?','Hello. And who are you?'),
    N('Un hombre mayor, abrigado con un makuñ gris. Mira a Kallfütrewa largo rato, y no pregunta nada sobre él.','An older man, wrapped in a grey makuñ. He looks at Kallfütrewa for a long time, and asks nothing about him.'),
    N('«En este lof se cantaba todo el invierno: al hilar, al moler, al dormir a los niños. Ya nadie canta. Desde el otoño.»','"In this lof we used to sing all winter long: spinning, grinding, putting the children to sleep. Nobody sings now. Not since autumn."'),
    L('Lonko','Fewla ülkantukelaiñ.','Ahora no cantamos.','Now we do not sing.'),
    N('«El hijo de Pewenray volvió de la escuela de la misión castigado por cantar en nuestra lengua. Esa noche ella juró algo en voz alta, sobre sus hijos. Desde entonces se calló su ruka... y después el lof entero.»','"Pewenray\'s son came back from the mission school punished for singing in our language. That night she swore something out loud, over her children. Since then her ruka has gone quiet... and then the whole lof."'),
    N('«Y ahora es peor: de noche algo blanco y flaco baja por la nieve, y en la mañana a la papay se le olvidan las palabras de los cantos. Se los está llevando.»','"And now it is worse: at night something thin and white comes down through the snow, and in the morning the papay has forgotten the words of the songs. It is taking them."'),
    DOGN('Kallfütrewa mira hacia la ruka de la esquina y mueve la cola, despacio.','Kallfütrewa looks toward the corner ruka and wags his tail, slowly.')])}
function n1Pewenray(){const F=S.flags;
  if(F.nm_c1_done)return say([L('Pewenray','Ülkantuaiñ.','Vamos a cantar.','We will sing.'),N('Pewenray teje junto al fuego. Tararea.','Pewenray is weaving by the fire. She is humming.')]);
  if(F.nm_c1_boss&&F.nm_c1_rayen)return n1Final();
  if(F.nm_c1_boss)return say([N('Pewenray oye el canto que vuelve al lof. Se le humedecen los ojos, pero aprieta la boca.','Pewenray hears the song coming back to the lof. Her eyes fill, but she presses her lips together.'),
    N('Rayen, junto al fuego, te mira. Quiere decir algo y no se atreve.','Rayen, by the fire, is looking at you. She wants to say something and does not dare.')]);
  if(F.nm_c1_pew)return say([L('Pewenray',nmHalfLine(NMO1,1),'Mis hijos no cantarán.','My children will not sing.'),N('Lo dice otra vez, bajito, como quien se lo repite para no olvidarlo.','She says it again, quietly, as one repeats something so as not to forget it.')]);
  F.nm_c1_pew=1;persist();
  say([N('Una mujer joven teje junto al fuego, rápido, sin mirar el tejido. Cuando entras se pone de pie entre tú y su hija.','A young woman is weaving by the fire, fast, without looking at the cloth. When you come in she stands up between you and her daughter.'),
    L('Pewenray','Chem am ayüimi?','¿Qué quieres?','What do you want?'),
    N('Le cuentas que vienes a buscar los cantos del lof. Ella niega con la cabeza.','You tell her you have come for the songs of the lof. She shakes her head.'),
    N('«A mi hijo lo dejaron afuera, en la nieve, todo el día, por cantar. Volvió con las manos que no sentía. Esa noche lo dije, y lo dije en serio:»','"They left my son outside, in the snow, all day, for singing. He came back with hands he could not feel. That night I said it, and I meant it:"'),
    L('Pewenray',nmHalfLine(NMO1,1),'Mis hijos no cantarán.','My children will not sing.'),
    N('Lo dice como una oración. En el aire de la ruka algo queda colgando, frío, como escarcha que no cae.','She says it like a prayer. Something stays hanging in the air of the ruka, cold, like frost that does not fall.'),
    DOGN('Kallfütrewa gruñe muy bajo, mirando ese frío. Es aquí: la mitad del juramento está en esta casa.','Kallfütrewa growls very low, looking at that cold. It is here: the half of the oath is in this house.'),
    KUKU('Fey tati.','Es ese.','That is the one.'),
    N('«No se deshace desde afuera», canta tu kuku. «Solo ella puede contestarlo. Y no lo va a hacer mientras tenga miedo.»','"It is not undone from outside," your kuku sings. "Only she can answer it. And she will not, while she is afraid."')])}
function n1Rayen(){const F=S.flags;
  if(F.nm_c1_done)return say([L('Rayen','Ülkantuan!','¡Voy a cantar!','I will sing!'),N('Y canta. Desafina un poco.','And she sings. A little off-key.')]);
  if(!F.nm_c1_pew)return say([N('Una niña de unos siete años, sentada junto al fuego. Mueve la boca como si cantara, sin sonido. Cuando la miras, se calla del todo.','A girl of about seven, sitting by the fire. She moves her mouth as if she were singing, without sound. When you look at her, she goes completely still.')]);
  if(F.nm_c1_rayen)return say([N('Rayen te mira y se tapa la boca con las dos manos, riéndose. Es un secreto entre los dos.','Rayen looks at you and covers her mouth with both hands, laughing. It is a secret between the two of you.')]);
  say([N('Rayen se te acerca cuando su madre mira el fuego. Te dice al oído, en castellano: «Yo me sé un canto. Lo voy a cantar cuando vuelva... pero no sé cómo se dice eso».','Rayen comes close while her mother looks at the fire. She whispers in your ear, in Spanish: "I know a song. I am going to sing it when it comes back... but I don\'t know how to say that."'),
    N('Ayúdala a decirlo: «yo cantaré».','Help her say it: "I will sing".')],
    ()=>nmBuild({m:'___',es:'Rayen quiere decir: «yo cantaré».',en:'Rayen wants to say: "I will sing".'},
      [['ülkantu','cantar','sing'],['nütramka','conversar','talk together'],['umawtu','dormir','sleep']],
      [['an','yo, lo que haré (-a- + -n)','I, what I will do (-a- + -n)'],['ay','él o ella, lo que hará','he or she, what he or she will do'],['lan','yo no (lo que no hago)','I do not']],'ülkantuan',
      {ülkantuay:['-ay es «ella cantará»: así hablaría de otra persona. Rayen habla de sí misma.','-ay is "she will sing": that would be about someone else. Rayen is talking about herself.'],
       ülkantulan:['-la- es «no». Rayen quiere decir que sí va a cantar.','-la- is "not". Rayen wants to say she will sing.'],
       nütramka:['nütramka- es conversar. Rayen quiere cantar: ülkantu-.','nütramka- is to talk together. Rayen wants to sing: ülkantu-.'],umawtu:['umawtu- es dormir. Rayen quiere cantar: ülkantu-.','umawtu- is to sleep. Rayen wants to sing: ülkantu-.'],
       _:['Piénsalo otra vez: cantar, y yo, en el futuro.','Think again: sing, and I, in the future.']},
      ()=>{F.nm_c1_rayen=1;persist();sfx('lvl');
        say([L('Rayen','Ülkantuan.','Cantaré.','I will sing.'),N('Lo dice bajito, muy seria, y después se ríe tapándose la boca.','She says it softly, very serious, and then laughs behind her hand.')])}))}
function n1Son(){const F=S.flags;
  if(F.nm_c1_done)return say([N('Kallfükura tararea, mirando la nieve. No canta todavía, pero tararea.','Kallfükura is humming, looking at the snow. He does not sing yet, but he hums.')]);
  say([N('Un niño de unos diez años, sentado contra la pared de la ruka, con las manos metidas en las mangas. Se llama Kallfükura. No te contesta.','A boy of about ten, sitting against the wall of the ruka, his hands pulled into his sleeves. His name is Kallfükura. He does not answer you.'),
    DOGN('Kallfütrewa se echa a su lado. El niño, sin mirarlo, le pone una mano en el lomo, en la llama azul. No se quema.','Kallfütrewa lies down beside him. The boy, without looking at him, puts a hand on his back, on the blue flame. It does not burn him.')])}
function n1Papay(){const F=S.flags;
  if(F.nm_c1_done)return say([L('Papay','Ülkantukeiñ.','Solemos cantar.','We usually sing.'),N('La papay canta un canto de moler, y en la ruka de al lado alguien le contesta.','The papay sings a grinding song, and in the next ruka someone sings back.')]);
  if(F.nm_c1_boss)return say([N('La papay canta. La voz le sale rota al principio, y después entera. Afuera, el lof se queda quieto para escucharla.','The papay sings. Her voice comes out broken at first, and then whole. Outside, the lof goes still to listen.'),
    N('«Ahora ve donde Pewenray», te dice. «Los cantos volvieron. Ahora falta que vuelva ella.»','"Now go to Pewenray," she tells you. "The songs have come back. Now she has to come back too."')]);
  if(!F.nm_c1_pew)return say([N('Una anciana sentada junto al fuego, con los ojos cerrados. Mueve los labios, buscando algo. No te oye entrar.','An old woman sitting by the fire, her eyes closed. Her lips move, searching for something. She does not hear you come in.')]);
  if(F.nm_c1_papay)return say([N('«Al norte, por el campo de piedras, está la cueva. Tráelos de vuelta.»','"To the north, across the field of stones, is the cave. Bring them back."')]);
  F.nm_c1_papay=1;persist();
  say([N('La anciana abre los ojos cuando Kallfütrewa le huele las manos.','The old woman opens her eyes when Kallfütrewa sniffs her hands.'),
    L('Papay','Kallfütrewa...','Kallfütrewa...','Kallfütrewa...'),
    N('«Mi abuela contaba de un perro azul que camina entre los tiempos. Pensé que era un epew.» Te mira a ti. «Si él te trajo, tú vienes por los cantos.»','"My grandmother told of a blue dog who walks between the times. I thought it was an epew." She looks at you. "If he brought you, you have come for the songs."'),
    N('«Cada noche se me va uno. Lo siento salir, como un hilo que alguien tira desde afuera. Se los lleva al norte, por el campo de piedras, a la cueva de la nieve.»','"Every night one of them leaves me. I feel it go, like a thread someone pulls from outside. It takes them north, across the field of stones, to the snow cave."'),
    N('«Tráelos. Y cuando vuelvan... alguien tiene que hablar con Pewenray. Yo no puedo: yo también tengo miedo.»','"Bring them. And when they come back... someone has to talk to Pewenray. I cannot: I am afraid too."'),
    L('','Pire lolo','El camino al norte del lof está abierto.','The way north of the lof is open.')])}
function n1Kids(){const F=S.flags;
  if(F.nm_c1_kids)return say([L('Pichikeche',F.nm_c1_boss?'Ülkantuaiñ!':'Awkantuaiñ!',F.nm_c1_boss?'¡Cantemos!':'¡Juguemos!',F.nm_c1_boss?'Let\'s sing!':'Let\'s play!')]);
  if(!F.nm_c1_lonko)return say([N('Dos niños juegan en la nieve, sin hacer ruido. Juegan a algo que antes se jugaba cantando.','Two children are playing in the snow, without a sound. They are playing something that used to be played singing.')]);
  say([N('Dos niños juegan en la nieve, en silencio. Les preguntas por qué no cantan, y se encogen de hombros: nadie canta.','Two children play in the snow, in silence. You ask them why they do not sing, and they shrug: nobody sings.'),
    N('Invítalos a cantar todos juntos: tú, ellos dos, y Kallfütrewa si quiere.','Invite them to sing all together: you, the two of them, and Kallfütrewa if he likes.')],
    ()=>nmBuild({m:'___!',es:'A los dos niños: «¡cantemos todos!» (tú, ellos y el perro).',en:'To the two children: "let\'s all sing!" (you, them and the dog).'},
      [['ülkantu','cantar','sing'],['awkantu','jugar','play'],['amutu','irse','go away']],
      [['aiñ','todos nosotros, lo que haremos','all of us, what we will do'],['ayu','tú y yo, los dos','you and I, the two of us'],['mün','ustedes (una orden)','you all (an order)']],'ülkantuaiñ',
      {ülkantuayu:['-ayu es de dos: tú y yo. Aquí son tres o más.','-ayu is for two: you and I. Here there are three or more.'],ülkantumün:['-mün les manda a ellos, y tú no cantas. Tú también cantas: -aiñ.','-mün orders them, and you do not sing. You sing too: -aiñ.'],
       awkantu:['awkantu- es jugar. Ya están jugando: tú quieres que canten.','awkantu- is to play. They are already playing: you want them to sing.'],amutu:['amutu- es irse. No los quieres echar.','amutu- is to go away. You do not want to send them off.'],
       _:['Piénsalo otra vez: cantar, todos nosotros.','Think again: sing, all of us.']},
      ()=>{F.nm_c1_kids=1;persist();
        gainPiwke([L(S.name,'Ülkantuaiñ!','¡Cantemos todos!','Let\'s all sing!'),
          N('Los niños abren la boca para cantar... y se miran. No les sale nada. No es miedo: no se acuerdan de la letra. «Se la llevó», dice el más chico, y apunta al norte.','The children open their mouths to sing... and look at each other. Nothing comes out. It is not fear: they do not remember the words. "It took them," says the smaller one, and points north.'),
          N('Te dan algo que encontraron en la nieve, en las huellas de esa cosa: un pedazo de piwke.','They give you something they found in the snow, in that thing\'s tracks: a piece of piwke.')])}))}
function n1Weaver(){const F=S.flags;
  if(F.nm_c1_weave)return say([N(F.nm_c1_boss?'La tejedora canta al ritmo del telar. El tejido le sale más parejo.':'La tejedora teje en silencio. El golpe del telar suena muy fuerte sin canto.',F.nm_c1_boss?'The weaver sings to the rhythm of the loom. The weave comes out more even.':'The weaver weaves in silence. The beat of the loom sounds very loud without a song.')]);
  say([N('Una tejedora trabaja al aire libre, en el witral, golpeando la trama sin ganas. «Antes se tejía cantando», dice. «El canto lleva la cuenta de los hilos.»','A weaver works outdoors, at the witral, beating the weft without heart. "We used to weave singing," she says. "The song keeps count of the threads."'),
    N('«Dilo tú, para que no se me olvide: "en el telar, solemos cantar".»','"You say it, so I don\'t forget: \'at the loom, we usually sing\'."')],
    ()=>nmBuild({m:'Witral mew, ___.',es:'«En el telar, solemos cantar» (nosotros, de costumbre).',en:'"At the loom, we usually sing" (we, as a habit).'},
      [['ülkantu','cantar','sing'],['ngüreka','tejer','weave'],['umawtu','dormir','sleep']],
      [['keiñ','nosotros, de costumbre (-ke- + -iñ)','we, as a habit (-ke- + -iñ)'],['key','él o ella, de costumbre','he or she, as a habit'],['aiñ','nosotros, lo que haremos','we, what we will do']],'ülkantukeiñ',
      {ülkantukey:['-key es «él o ella suele». Ella habla de todos: -keiñ.','-key is "he or she usually". She means everyone: -keiñ.'],ülkantuaiñ:['-a- es lo que haremos. Ella habla de la costumbre: -ke-.','-a- is what we will do. She means the habit: -ke-.'],
       ngüreka:['ngüreka- es tejer, y eso ya lo hacen. Lo que se hacía al tejer era cantar.','ngüreka- is to weave, and they are doing that. What went with the weaving was singing.'],umawtu:['umawtu- es dormir. Nadie duerme en el telar.','umawtu- is to sleep. Nobody sleeps at the loom.'],
       _:['Piénsalo otra vez: cantar, nosotros, de costumbre.','Think again: sing, we, as a habit.']},
      ()=>{F.nm_c1_weave=1;S.items.lawen=(S.items.lawen||0)+2;persist();sfx('lvl');
        say([L(S.name,'Witral mew, ülkantukeiñ.','En el telar, solemos cantar.','At the loom, we usually sing.'),N('La tejedora repite la frase moviendo la cabeza al ritmo del telar. Te da dos lawen envueltos en lana.','The weaver repeats the sentence, nodding to the rhythm of the loom. She gives you two lawen wrapped in wool.')])}))}
function n1Kona(){say([L('Kona','Wütreley!','¡Hace frío!','It is cold!'),N(S.flags.nm_c1_boss?'El kona parte leña silbando un canto. Se le enredan las notas, pero sigue.':'El kona parte leña. Golpe, golpe, golpe. Antes los golpes iban con un canto; ahora van solos.',S.flags.nm_c1_boss?'The kona splits wood, whistling a song. The notes tangle, but he goes on.':'The kona splits wood. Thud, thud, thud. The strokes used to go with a song; now they go alone.')])}
function n1Cook(){say([L('Domo','Iyael!','¡Comida!','Food!'),N('Una mujer cuida una olla en el kütral grande. Te sirve muday caliente.','A woman tends a pot on the big kütral. She serves you hot muday.')],()=>{if(S.hp<maxHP()){S.hp=maxHP();sfx('heal');persist()}})}
function n1BossWon(){const F=S.flags;F.nm_c1_boss=1;persist();
  say([N('El cuerpo de hielo se viene abajo. Lo que había adentro, Ngoymalchefe, se estira hacia arriba, cada vez más delgado, hasta que es solo un hilo de niebla que se mete en una grieta del hielo... y se va, a lo largo de los años. No se muere: se va a otra parte.','The body of ice comes down. What was inside it, Ngoymalchefe, stretches upward, thinner and thinner, until it is only a thread of fog slipping into a crack in the ice... and it goes, along the years. It does not die: it goes somewhere else.'),
    KUKU('Ka kiñe tripantu mew...','A otro año...','To another year...'),
    N('«Se fue a buscar la otra mitad», canta tu kuku. «Ya sabe que estás aquí.»','"It went to look for the other half," your kuku sings. "It knows you are here now."'),
    N('Los carámbanos del techo se rajan uno por uno. De cada uno sale un canto, como un pájaro que se suelta, y todos vuelan hacia la boca de la cueva, hacia el lof.','The icicles on the ceiling crack one by one. Out of each comes a song, like a bird set loose, and they all fly toward the cave mouth, toward the lof.'),
    L('','Ül','Los cantos vuelven al lof. Vuelve con ellos.','The songs are going back to the lof. Go back with them.')])}
function n1Final(){const F=S.flags;
  say([N('En la ruka están todos: Pewenray, Rayen, Kallfükura en la puerta, la papay que vino apoyada en la tejedora. Afuera, en el lof, alguien canta.','Everyone is in the ruka: Pewenray, Rayen, Kallfükura in the doorway, the papay who came leaning on the weaver. Outside, in the lof, someone is singing.'),
    N('Rayen se pone de pie frente a su madre.','Rayen stands up in front of her mother.'),
    L('Rayen','Ñuke... ülkantuan.','Mamá... voy a cantar.','Mother... I will sing.')],()=>{playSong('nmUl');say([
    N('Y canta, el canto de la papay, con la voz que tiene, desafinando un poco. Pewenray no la hace callar. Se tapa la cara con las manos.','And she sings, the papay\'s song, with the voice she has, a little off-key. Pewenray does not hush her. She covers her face with her hands.'),
    N('El frío que colgaba en el aire de la ruka tiembla. Pewenray te mira, como pidiendo las palabras.','The cold that hung in the air of the ruka trembles. Pewenray looks at you, as if asking for the words.')],
    ()=>kyAsk3({m:'___ tañi pu püñeñ.',es:'Con el mismo amor con que lo juró: ¿qué les dice ahora a sus hijos?',en:'With the same love she swore it with: what does she say to her children now?'},
      [['Ülkantupe','que canten','let them sing'],['Ülkantulayay','no cantarán','they will not sing'],['Ülkantuan','cantaré (yo)','I will sing']],'Ülkantupe',
      {Ülkantulayay:['Eso es el juramento mismo. Lo que lo contesta va en -pe: «que canten».','That is the oath itself. What answers it goes in -pe: "let them sing".'],Ülkantuan:['-an es «yo cantaré»: eso es de Rayen. Pewenray les habla a sus hijos, y ellos son los que cantan: -pe.','-an is "I will sing": that is Rayen\'s. Pewenray is speaking about her children, and they are the ones who sing: -pe.'],_:['Piénsalo otra vez.','Think again.']},
      ()=>say([L('Pewenray',nmHalfAns(NMO1,1),'Que canten mis hijos.','Let my children sing.'),
          N('Lo dice despacio, con la misma voz con que lo juró. Kallfükura, en la puerta, suelta el aire como si lo hubiera tenido guardado desde el otoño. Y tararea.','She says it slowly, in the same voice she swore it with. Kallfükura, in the doorway, lets out his breath as if he had been holding it since autumn. And he hums.'),
          DOGN('Kallfütrewa salta y atrapa algo en el aire con la boca, con mucho cuidado, como quien agarra un pájaro. Te lo trae.','Kallfütrewa leaps and catches something in the air with his mouth, very carefully, as one catches a bird. He brings it to you.')],
        ()=>nmGainHalf(NMO1,1,()=>{F.nm_c1_done=1;persist();
          say([N('«La otra mitad», canta tu kuku, «"ka ñi pu püñeñ ñi pu püñeñ", los hijos de los hijos... está en otro año, más adelante. Ngoymalchefe se fue detrás de ella. Ya la voy a oír.»','"The other half," your kuku sings, "\'ka ñi pu püñeñ ñi pu püñeñ\', the children\'s children... is in another year, further on. Ngoymalchefe went after it. I will hear it soon."'),
            N('Afuera, al oeste de la loma, el mapu sigue abierto. Las otras mitades esperan, en el orden que tú quieras.','Outside, west of the slope, the land is still open. The other halves are waiting, in whatever order you like.'),
            L('','Ülkantupe tañi pu püñeñ.','Una mitad respondida.','One half answered.')])}))))})}
/* ---- namch1.js: the task list and the guide ---- */
NM_TASKS.push(F=>{if(!F.nm_c1_in)return [];const T=[];
  if(!F.nm_c1_lonko)T.push(['Pire lof',0,'Baja al lof de la nieve, al este de la loma. Busca a alguien que te explique qué pasa.','Go down to the lof in the snow, east of the slope. Find someone who can tell you what is wrong.']);
  else if(!F.nm_c1_pew)T.push(['Pewenray',0,'La ruka de la esquina, junto al telar.','The corner ruka, by the loom.']);
  else if(!F.nm_c1_papay)T.push(['Papay',0,'La papay que guardaba los cantos, en la ruka de al lado de Pewenray.','The papay who used to keep the songs, in the ruka next to Pewenray\'s.']);
  else if(!F.nm_c1_boss)T.push(['Pire lolo',0,'Al norte del lof, por el campo de piedras: la cueva de la nieve. Trae los cantos de vuelta.','North of the lof, across the field of stones: the snow cave. Bring the songs back.']);
  else if(!F.nm_c1_done)T.push(['Pewenray',0,F.nm_c1_rayen?'Los cantos volvieron. Vuelve a la ruka de Pewenray.':'Los cantos volvieron. Rayen quería decirte algo, en la ruka de Pewenray.',F.nm_c1_rayen?'The songs are back. Go back to Pewenray\'s ruka.':'The songs are back. Rayen wanted to tell you something, in Pewenray\'s ruka.']);
  if(F.nm_c1_pew)T.push(['Rayen',F.nm_c1_rayen,'La hija de Pewenray quiere decir que va a cantar, y no sabe cómo.','Pewenray\'s daughter wants to say she will sing, and does not know how.']);
  if(F.nm_c1_lonko)T.push(['Pichikeche',F.nm_c1_kids,'Los dos niños que juegan en silencio, abajo en el lof.','The two children playing in silence, at the bottom of the lof.']);
  if(F.nm_c1_lonko)T.push(['Witral',F.nm_c1_weave,'La tejedora que teje en silencio, junto a la ruka de Pewenray.','The weaver weaving in silence, by Pewenray\'s ruka.']);
  return T});
NM_GUIDE.push(F=>{if(!F.nm_c1_in||F.nm_c1_done)return undefined;
  if(!F.nm_c1_lonko)return{map:'n1_lof',q:'Pire lof',es:'El lonko camina por el lof.',en:'The lonko is walking through the lof.'};
  if(!F.nm_c1_pew)return{map:'n1_ruka1',q:'Pewenray',es:'La ruka de la esquina.',en:'The corner ruka.'};
  if(!F.nm_c1_papay)return{map:'n1_ruka2',q:'Papay',es:'La ruka de la papay.',en:'The papay\'s ruka.'};
  if(!F.nm_c1_boss){if(/^n1_lolo|^n1_den/.test(CUR))return{map:'n1_den',q:'Pire lolo',es:'Abajo, en el fondo de la cueva.',en:'Down, at the bottom of the cave.'};
    if(CUR==='n1_kura')return{map:'n1_lolo1',q:'Pire lolo',es:'La boca de la cueva, entre las rocas.',en:'The cave mouth, among the rocks.'};return{map:'n1_kura',q:'Pire lolo',es:'Al norte del lof.',en:'North of the lof.'}}
  return{map:'n1_ruka1',q:'Pewenray',es:'La ruka de Pewenray.',en:'Pewenray\'s ruka.'}});
NM_GUIDE.push(F=>F.nm_c1_done?(CUR==='nm_rupu'?null:{map:'n1_winkul',q:'Tripantu rüpü',es:'El anillo de la loma, al oeste.',en:'The ring on the slope, to the west.'}):undefined);
