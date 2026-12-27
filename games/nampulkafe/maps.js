/* ============================================================
   Ñampulkafe on Nodnarb · the maps of the prologue and of chapter 1, in the game's own format
   (kyMap, read by compat.js). From src/nampro.js, src/namch1.js and src/namrows.js.
   ============================================================ */
/* Copied character for character from Ñampulkafe (brogers36/nampulkafe, commit 068464d) by a script; the few places
   where a line had to change for Nodnarb are listed at the top of compat.js. No Mapudungun here is new. */

KYROWS.nm_rupu=[
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T....."..........................T',
  'T..#..........."......."......#..T',
  'T................................T',
  'T................................T',
  'T....=========================...T',
  'T....=...........................T',
  'T....=.............."............T',
  'T....=...........#...............T',
  'T..F.=...........................T',
  'T....=.....".............#.......T',
  'T....=...........................T',
  'T.#..=.........#..........."...#.T',
  'T...............................T.',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'];
KYROWS.nm_rupu[13]='T................................T';
const NM_RING=[[8,4],[13,4],[18,4],[23,4],[28,4]];   // the five windows, one per oath, above the path
kyMap('nm_rupu',{floor:'.',bg:'field',fog:1,pal:'ash',wxk:'deep',trees:'koyam',era:'stream',region:'nmhub',song:'deep',noFollow:1,
  name:'Tripantu rüpü',g:{es:'El camino de los años: no es de ningún tiempo',en:'The road of the years: it belongs to no time'},
  edges:{},doors:{},signs:{},chests:{},
  ents:[{id:'nm_dog0',kind:'npc',look:'kallfutrewa',x:16,y:9,dir:'left',fixed:1,flag:'nm_dog',talk:()=>nmDogMeet(),bub:['...']}]});
/* ---- namrows.js ---- */
KYROWS.n1_winkul=[
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T.....TTT.......".....TTTT...C.T',
  'T.TTT.TTT..........#..TTTT.....T',
  'T.TTT........."........."......T',
  'T.TTT.#..TTT.........TTT.......T',
  'T........TTT...#.....TTT..#....T',
  'T..".....TTT.........TT".......T',
  'T..............................T',
  '..==============================',
  'T...........#.............."...T',
  'T..TTTT..........TTTT..........T',
  'T..TTTT..."......TTTT....#.....T',
  'T..TTTT..........TTTT......C...T',
  'T.........#..........."........T',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'];
KYROWS.n1_lof=[
  'TTTTTTTTTTTTTTTT..TTTTTTTTTTTTTTTT',
  'T...............==...............T',
  'T.RRR...RRR.....==...RRR..RRR....T',
  'T.RRR.Z.RRR.....==...RRR..RRR....T',
  'T...............==...............T',
  'T............F..==............#..T',
  'T.........".....==...."..........T',
  'T...............==...............T',
  '=================================T',
  'T.....".........=................T',
  'T..RRR..........=.....RRR...."TTTT',
  'T..RRR..........=.....RRR.....TTTT',
  'TT.....#........=...........#.TTTT',
  'TT.."...........=.......".....TTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'];
KYROWS.n1_ruka1=[
  '%%%%%%%%%%%%%%',
  '%____________%',
  '%__Z_________%',
  '%______F_____%',
  '%____________%',
  '%___U________%',
  '%____________%',
  '%____________%',
  '%%%%%%__%%%%%%'];
KYROWS.n1_ruka2=[
  '%%%%%%%%%%%%%%',
  '%____________%',
  '%__________C_%',
  '%______F_____%',
  '%____________%',
  '%___U________%',
  '%____________%',
  '%____________%',
  '%%%%%%__%%%%%%'];
KYROWS.n1_ruka3=[
  '%%%%%%%%%%%%%%',
  '%____________%',
  '%__Z_________%',
  '%______F_____%',
  '%____________%',
  '%____________%',
  '%____________%',
  '%____________%',
  '%%%%%%__%%%%%%'];
KYROWS.n1_kura=[
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T...........########...........T',
  'T.TTTT......###S.###....TTTTTC.T',
  'T.TTTT...#......==......TTTTT..T',
  'T.TTTT..........==......TTTTT..T',
  'T...............==.............T',
  'T."...."........==...#....."...T',
  'T...............==.............T',
  'T..TTTT...#.....==.....TTTT....T',
  'T..TTTT.........==.....TTTT..#.T',
  'T..TTTT....."...==..#..TTTT....T',
  'T.......#.......==.............T',
  'TTTTTTTTTTTTTTTT..TTTTTTTTTTTTTT'];
KYROWS.n1_lolo1=[
  '%%%%%%%%%%%%%%%%%%%%%%',
  '%________%%_______%S%%',
  '%______O_%%_______%_%%',
  '%________%%_____C___%%',
  '%__B__B__%%_________%%',
  '_________GG_________%%',
  '%________%%_________%%',
  '%_O______%%__~~_____%%',
  '%________%%__~~_____%%',
  '%F_______%%_________%%',
  '%%%%%%%%%%%%%%%%%%%%%%'];
KYROWS.n1_lolo2=[
  '%%%%%%%%%%%%%%%%%%%%%%',
  '%_________%_______%S%%',
  '%_C_______%_______%_%%',
  '%_________%__________%',
  '%____~~___%_______~~_%',
  '%_________E__________%',
  '%____~~___%_______~~_%',
  '%_________%__________%',
  '%%________%_______C__%',
  '%%S%______%__________%',
  '%%%%%%%%%%%%%%%%%%%%%%'];
KYROWS.n1_den=[
  '%%%%%%%%%%%%%%%%%%',
  '%%%%%%%%%%%%%%%%%%',
  '%%%%%______%%%%%%%',
  '%%%%__________%%%%',
  '%%%____________%%%',
  '%%%____________%%%',
  '%%%%__________%%%%',
  '%%%%%%______%%%%%%',
  '%%%%%%%____%%%%%%%',
  '%%%%%%%____%%%%%%%',
  '%%%%%%%_F__%%%%%%%',
  '%%%%%%%_S_%%%%%%%%',
  '%%%%%%%%%%%%%%%%%%'];
/* ---- namch1.js ---- */
const NM1OUT=Object.assign({},KYOUT,{region:'nm1',era:'past'});
const NM1D=Object.assign({},KYD,{region:'nm1',pal:'pewcave',song:'nmLolo'});
kyMap('n1_winkul',Object.assign({},NM1OUT,{name:'Pire winkul',g:{es:'La loma nevada donde te dejó el anillo',en:'The snowy slope where the ring set you down'},song:'nmPire',
  edges:{right:{to:'n1_lof',x:1,y:8}},chests:{'29,1':'piwke','27,12':'lawen1'},
  ents:[{kind:'enemy',x:12,y:7,party:['n1ul','n1ul']},{kind:'enemy',x:20,y:3,party:['n1chi','n1chi']},{kind:'enemy',x:24,y:10,party:['n1nuk','n1ul']}]}));
kyMap('n1_lof',Object.assign({},NM1OUT,{name:'Pire lof',g:{es:'Un lof en la nieve, en los años de las escuelas',en:'A lof in the snow, in the years of the schools'},song:'nmLofG',
  doors:{'3,3':{to:'n1_ruka1',x:6,y:7},'9,3':{to:'n1_ruka2',x:6,y:7},'27,3':{to:'n1_ruka3',x:6,y:7}},
  edges:{left:{to:'n1_winkul',x:30,y:8},up:{to:'n1_kura',x:16,y:11,req:'nm_c1_papay',reqMsg:NM1_NOTYET}},
  ents:[
    {id:'n1_lonko',kind:'npc',look:'lonko',x:24,y:6,path:[[20,6],[28,6]],pause:150,talk:()=>n1Lonko(),bub:['Mari mari...']},
    {id:'n1_son',kind:'npc',look:'child',x:5,y:4,dir:'down',fixed:1,talk:()=>n1Son(),bub:['...']},
    {id:'n1_kid1',kind:'npc',look:'childf',fem:1,x:19,y:11,path:[[18,11],[21,11]],pause:60,talk:()=>n1Kids(),bub:['Awkantuaiñ!']},
    {id:'n1_kid2',kind:'npc',look:'child',x:20,y:12,path:[[19,12],[21,12],[21,13],[19,13]],pause:40,talk:()=>n1Kids(),bub:['Pire!']},
    {id:'n1_weaver',kind:'npc',look:'weaver',fem:1,x:6,y:4,dir:'up',act:'weave',fixed:1,talk:()=>n1Weaver(),bub:['...']},
    {id:'n1_kona',kind:'npc',look:'kona',x:9,y:9,path:[[8,9],[13,9]],pause:120,act:'wood',talk:()=>n1Kona(),bub:['Wütreley!']},
    {id:'n1_cook',kind:'npc',look:'cook',fem:1,x:14,y:6,dir:'left',fixed:1,act:'cook',talk:()=>n1Cook(),bub:['Iyael!']},
    {id:'n1_dog',kind:'npc',look:'dog',x:26,y:12,path:[[23,12],[27,12]],pause:50,talk:()=>say([N('Un perro del lof le gruñe a Kallfütrewa... y después se echa panza arriba.','A dog of the lof growls at Kallfütrewa... and then rolls over onto its back.')])}]}));
kyMap('n1_ruka1',Object.assign({},KY_RUKA,{region:'nm1',era:'past',rows:KYROWS.n1_ruka1,w:KYROWS.n1_ruka1[0].length,h:KYROWS.n1_ruka1.length,name:'Pewenray ñi ruka',g:{es:'La ruka de Pewenray',en:'Pewenray\'s ruka'},chests:{},edges:{down:{to:'n1_lof',x:3,y:4}},
  ents:[{id:'n1_pew',kind:'npc',look:'pewenray',fem:1,x:9,y:3,dir:'left',fixed:1,talk:()=>n1Pewenray(),bub:['...']},
    {id:'n1_rayen',kind:'npc',look:'rayenp',fem:1,x:4,y:5,dir:'right',fixed:1,talk:()=>n1Rayen(),bub:['♪ ...']}]}));
kyMap('n1_ruka2',Object.assign({},KY_RUKA,{region:'nm1',era:'past',rows:KYROWS.n1_ruka2,w:KYROWS.n1_ruka2[0].length,h:KYROWS.n1_ruka2.length,name:'Papay ñi ruka',g:{es:'La ruka de la papay que guarda los cantos',en:'The ruka of the papay who keeps the songs'},chests:{'11,2':'lawen1'},edges:{down:{to:'n1_lof',x:9,y:4}},
  ents:[{id:'n1_papay',kind:'npc',look:'kuku',fem:1,x:8,y:3,dir:'down',fixed:1,seated:1,talk:()=>n1Papay(),bub:['...']}]}));
kyMap('n1_ruka3',Object.assign({},KY_RUKA,{region:'nm1',era:'past',rows:KYROWS.n1_ruka3,w:KYROWS.n1_ruka3[0].length,h:KYROWS.n1_ruka3.length,name:'Ngürekafe ñi ruka',g:{es:'La ruka de la tejedora',en:'The weaver\'s ruka'},chests:{},edges:{down:{to:'n1_lof',x:27,y:4}},
  ents:[{id:'n1_weav_g',kind:'npc',look:'kuku',fem:1,x:9,y:4,dir:'left',fixed:1,seated:1,talk:()=>say([N('La madre de la tejedora, muy vieja, hila junto al fuego. Mueve los labios sin sonido: se sabe un canto de hilar, pero no lo canta.','The weaver\'s mother, very old, spins by the fire. Her lips move without sound: she knows a spinning song, but she does not sing it.')]),bub:['...']}]}));
kyMap('n1_kura',Object.assign({},NM1OUT,{name:'Kura lelfün',g:{es:'El campo de piedras al norte del lof',en:'The field of stones north of the lof'},song:'nmPire',
  edges:{down:{to:'n1_lof',x:16,y:1}},stairs:{to:'n1_lolo1',x:1,y:5},chests:{'29,2':'piwke'},
  ents:[{kind:'enemy',x:9,y:6,party:['n1wem']},{kind:'enemy',x:22,y:5,party:['n1chi','n1nuk','n1chi']},{kind:'enemy',x:12,y:10,party:['n1nuk','n1nuk']}]}));
kyMap('n1_lolo1',Object.assign({},NM1D,{name:'Pire lolo',g:{es:'La cueva de nieve: arriba',en:'The snow cave: upper floor'},
  edges:{left:{to:'n1_kura',x:15,y:3}},stairs:{to:'n1_lolo2',x:1,y:5},
  ents:[{kind:'enemy',x:14,y:5,party:['n1ul','n1nuk','n1ul']},{kind:'enemy',x:15,y:8,party:['n1chi','n1ul']},
    {id:'n1_m1',kind:'enemy',x:19,y:2,party:['n1kam'],fixed:1,mini:1,song:'nmMini',flag:'nm_c1_m1',
      pre:[N('Delante de la bajada cuelga una campana sin campanario. Es la de la escuela, la que tocaba para que los niños se callaran. Nadie la tira de la cuerda, y suena.','In front of the way down hangs a bell with no belfry. It is the one from the school, the one that rang for the children to be quiet. No one is pulling the rope, and it rings.')]}]}));
kyMap('n1_lolo2',Object.assign({},NM1D,{name:'Pire lolo',g:{es:'La cueva de nieve: abajo',en:'The snow cave: lower floor'},
  edges:{left:{to:'n1_lolo1',x:13,y:15}},stairs:{to:'n1_den',x:8,y:10},
  konew:{door:{q:L('Kura','Ülkantulayaimi.','Una puerta de piedra con una boca tallada habla con la voz de Pewenray: «No cantarás.» Contéstale lo contrario, de ti.','A stone door with a carved mouth speaks in Pewenray\'s voice: "You will not sing." Answer it with the opposite, about yourself.'),
    opts:[{m:'Ülkantuan.',es:'Cantaré (yo).',en:'I will sing.',ok:1},{m:'Ülkantulayan.',es:'No cantaré (yo).',en:'I will not sing.'},{m:'Ülkantuaimi.',es:'Cantarás (tú).',en:'You will sing.'}]}},
  ents:[{kind:'enemy',x:15,y:3,party:['n1wem','n1nuk']},{kind:'enemy',x:5,y:7,party:['n1chi','n1chi','n1ul']},
    {id:'n1_m2',kind:'enemy',x:2,y:8,party:['n1thi'],fixed:1,mini:1,song:'nmMini',flag:'nm_c1_m2',
      pre:[N('Alguien encorvado, cubierto de nieve, baja la escalera con un saco al hombro. En la mano lleva una jaula de hielo, y adentro de la jaula hay un canto encendido.','Someone hunched, caked in snow, is going down the stairs with a sack on one shoulder. In its hand it carries a cage of ice, and inside the cage a song is burning.')]}]}));
kyMap('n1_den',Object.assign({},NM1D,{name:'Ül ñi ruka',g:{es:'Donde el olvido guarda los cantos',en:'Where the forgetting keeps the songs'},
  stairs:{to:'n1_lolo2',x:2,y:8},
  ents:[{id:'n1_boss',kind:'enemy',x:8,y:4,party:['n1oat'],fixed:1,boss:1,flag:'nm_c1_boss',
    pre:[N('Al fondo, colgados del hielo como carámbanos, hay cantos: se oyen bajito, cada uno atrapado en su pedazo de hielo. Debajo se levanta algo alto y flaco, con cuernos de hielo y las costillas cerradas como una jaula.','At the back, hanging from the ice like icicles, are songs: you can hear them faintly, each caught in its piece of ice. Beneath them something tall and thin is standing up, with horns of ice and its ribs shut like a cage.'),
      N('Lo conoces, aunque no con este cuerpo. Es Ngoymalchefe, que se ha vestido con el juramento: aquí se llama como lo que dijo Pewenray. Se lleva un dedo a donde tendría la boca.','You know it, though not in this body. It is Ngoymalchefe, dressed in the oath: here its name is what Pewenray said. It lifts a finger to where its mouth would be.'),
      L('Ülkantulayay','Ülkantulayay.','No cantarán.','They will not sing.'),
      N('Habla con la voz de Pewenray.','It speaks with Pewenray\'s voice.')],
    post:()=>n1BossWon()}]}));
/* ---- namcavedata.js: the plans of the two floors of Pire lolo (the game makes them with tools/nam_floors.py) ---- */
const NMC_SPEC={"n1_lolo1": {"skin": "pire",
  "entry": [1, 6], "chests": ["piwke",
  "lawen1"],
 "signs": [["En el hielo no se frena: resbalas hasta que algo te detiene. Mira dónde hay una piedra antes de dar el paso.",
  "On the ice you cannot stop: you slide until something holds you. Look for a rock before you take the step."]], "rows": ["################################",
  "#.....####iiiiiiiiii*.#####.C.##",
  "#.....####iiiiiii*iik.#####...##",
  "#.,...####*iii*iiiiii.#####...##",
  "#..I..####iiii*iiiii*.#####...##",
  "#.....####iii*iiiiiii.#######G##",
  ".<......e.iiiiiii*iii..L......##",
  "#.....####i**iiiiiiii.##.B..B.##",
  "#F....####iiiiiiiii*i.##......##",
  "#.....####i*iii**iiii.##..OO..##",
  "####.###################..e...##",
  "####.#######*...*#######......##",
  "#......####...,...#####*......##",
  "#..e...####.........M.....###.##",
  "#.,....####...e...#####*..,...##",
  "#C.....####..^>...#####...e...##",
  "#*....*####*.....*#####*.....*##",
  "################################"]}, "n1_lolo2": {"skin": "pire",
  "entry": [1, 5], "chests": ["lawen1",
  "piwke",
  "murke2"],
 "konew": ["door"],
 "echo": [[["ülkantu-",
  "cantar",
  "sing"], ["ngüma-",
  "llorar",
  "cry"], ["ayekan",
  "alegría",
  "merriment"]]], "signs": [["Tres piedras guardan lo que oyó la piedra grande. Tócalas al revés: lo último que se cantó, primero.",
  "Three stones keep what the big stone heard. Touch them backwards: the last thing sung comes first."]], "rows": ["################################",
  "#*....*###C..*#########**iiii*##",
  "#......###....#########iiii**i##",
  "#..,...###..,.#########*iiiiiiC#",
  "#......###....#########iiiiiii##",
  ".<..........e...K..e....ii**i.##",
  "#......####..,.########*iiii*i##",
  "#F.....####....#######**i*iiii##",
  "#......#####.###########.#######",
  "#####.######.###########.#######",
  "#####.######...######*.....*####",
  "#..,...#####*..######.p.s.q.####",
  "#......##############.......####",
  "#..e...##############..I.r..####",
  "#......###############.#########",
  "#*.C..*###*......*####D#########",
  "##########..^>..,.M.......######",
  "##########*......*#####..*######",
  "################################"]}};
/* ---- namch1.js: the floors are built, and the den takes its shape ---- */
for(const id of ['n1_lolo1','n1_lolo2'])kcBuild(id,NMC_SPEC[id]);   // the floors: tools/nam_floors.py
MAPS.n1_den.kc={skin:'pire',smoke:0,warps:{},wcol:{},arch:{},boards:[],bOf:{},echo:[],vents:[],jars:0,alias:{},entry:[8,10],up:[8,10],den:1};
MAPS.n1_den.rows=MAPS.n1_den.rows.map((r,y)=>({2:'%%%%%✱____✱%%%%%%%',3:'%%%%__________%%%%',4:'%%%✱__________✱%%%',5:'%%%____________%%%',6:'%%%%✱________✱%%%%'})[y]||r);
