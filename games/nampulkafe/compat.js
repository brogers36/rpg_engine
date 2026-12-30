/* ============================================================
   Ñampulkafe on Nodnarb · compat: the games' own names, written on top of the engine
   The three games say kyMap, kyAsk3, nmBuild, kfOverlay, kyTimeTravel, MAPS, maxHP, setTileFlag. With these few lines
   saying what each of them is in Nodnarb, story.js, caves.js and maps.js are the game's own text, unchanged, except for:
     nmOpening   its first statement (hide the title, load the map) is the engine's job now
     the rukas   MAPS.l_ruka1 (Kewün's first ruka, the template they copy) -> KY_RUKA, the same settings
   Not carried over yet (the engine has no such thing): fog, seated people, people at work (weaving, chopping), the
   foes' own walking frames, the era tint, the ring pictures, the caves' own drawn rock and floor, name suggestions
   when naming the dog.
   ============================================================ */
const MAPS={},KYROWS={},SPMAX=3,HPQ=4;
const SONGS=NB.songs,PALS=NB.palettes,SONGSET={},REGLV={},ET={},BG={},NMF={};   // the games' tables: songs and palettes are the engine's own; ET is turned into foes in foes.js
/* functions of the games' own engine that the copied files wrap. Here each is a stand-in that does nothing by itself; the
   copied wrappers go round it, and port.js calls the result from the engine's hooks */
/* for the end (src/namfin.js). KYV and KYEP: what the engine does when a foe that is read falls, or straightens (port.js sets them
   and the games' victory and enemyPhase, which the copied code calls, run them). GR: the games' change of grafemario, not carried
   (the text stays in Unificado). fzShout, CHK, chOut: of the last battle through time and the chase, which this pack does not have */
let KYV=null,KYEP=null,kyEnemyPost=function(){};
const nmRg=()=>false,nmRv=()=>false;   // the games' painted rings (src/namthings.js NMRG) are not carried: the copied code then draws its rings of light itself
const GR=s=>s,CHK=()=>null,chOut=()=>{};let fzShout=cb=>cb();
/* the lectern and the seats on the road of the years are things of the games' NMCOSAS: pictures of this pack, art/things/cz_<name> */
const NMCOSAS=1,CZI={};for(const k of ['atril','fuego','banqueta','piso'])Object.defineProperty(CZI,k,{enumerable:true,get(){const f=NB.art.file(['art','things','cz_'+k].join('/'));return f&&okIm(f)?{im:f.im,w:f.im.naturalWidth*f.k,h:f.im.naturalHeight*f.k}:undefined}});
/* for the last battle through time (src/namepic.js). Its art tables are the games' (GEMI and GEMI2 of the first two games, NMEPART,
   NMHIT, NMCHB and NMTUM of this one); here each is a window onto pictures of this pack, art/epic/<kind>/<name>, asked for when first
   looked at. What the falls do not draw with is left empty */
const KYEPF=(g,k)=>{const f=NB.art.file(['art','epic',g,k].join('/'));return f?f.im:undefined},KYEPT=(g,L)=>new Proxy({},{get(o,k){return typeof k==='string'&&(!L||L.includes(k))?KYEPF(g,k):undefined}});
const KYTUM={},KYNZ={},GEMI={en:new Proxy({},{get(o,k){return typeof k!=='string'?undefined:/^tt_tunnel_/.test(k)?KYEPF('tunnel',k.slice(10)):KYEPF('en',k)}}),
  idl:new Proxy({},{get(o,k){if(typeof k!=='string')return undefined;let m=/^tumble_(millaray|ayelen|llanka|kallfurungi|lienkura|liwen|kuku)$/.exec(k);if(m)return KYTUM[k]||(KYTUM[k]=Array.from({length:12},(_,i)=>KYEPF('tumble',m[1]+'_'+i)));
    if(/^nz\d$/.test(k)){const s=NB.art.set('foes',k);return s&&s.battle?(KYNZ[k]||(KYNZ[k]=s.battle.map(f=>f.im))):undefined}return undefined}}),ng:{},ch:{},mp:{},mm:{}},GEMI2={en:{},idl:{}};
const NMEPART=KYEPT('throw',['ice','slab','page','page2','iron','mask','arm','hand','fist','ink','wave','void']),NMCHB=KYEPT('place',['ulk','nut','kim','win','win_ataque','tuk','kom']),NMFINB={},NMLOF=[],KYHBI={},NMPEO={},DSEQ={};
const NMHIT=new Proxy({},{get(o,k){if(typeof k!=='string')return undefined;if(k==='page2')k='page';if(!['ice','slab','page','iron','mask'].includes(k))return undefined;return o[k]||(o[k]=[0,1,2,3].map(i=>KYEPF('hit',k+'_'+i)))}});
/* Kallfütrewa tumbling: each frame as it is and turned round, made when its picture has come (as src/namdef.js does) */
const NMTUM=Array.from({length:12},(_,i)=>{const o={a:null,b:null,get n(){this.mk_();return this.a},get f(){this.mk_();return this.b},mk_(){if(this.a)return;const im=KYEPF('dog',''+i);if(!im||!im.complete||!im.naturalWidth)return;const A=mk(im.naturalWidth,im.naturalHeight),B=mk(im.naturalWidth,im.naturalHeight);A[1].drawImage(im,0,0);B[1].translate(im.naturalWidth,0);B[1].scale(-1,1);B[1].drawImage(im,0,0);this.a=A[0];this.b=B[0]}};return o});
/* the hero's look by the games' name for it; a person's small picture; a foe's; and things of the parts not ported (the chase's
   places: chN, chEnter, which goes straight on to the page; the recorded cues; the party panel; the opening ring) */
let KYFF0=null;const heroLook=()=>S.hero,chN=k=>null,chEnter=k=>KYFF0(),nmCue=()=>{},kyHidePanel=()=>{},nmRgOpen=()=>false,
  ctCharSprite=(look,dir)=>{const s=NB.art.set('people',look),f=s&&(s[dir||'down']||s.down);return f&&f[0]&&f[0].im&&f[0].im.complete?f[0].im:mk(16,24)[0]},enemyCanvas=()=>mk(8,8)[0];
let KYBB=0;let drawMainMarks=function(c,cx,cy){},kyEraTint=function(c){},wxKey=function(){return null},wxSpawn=function(){},buildBG=function(){if(!KYBB)return null;const cv=document.createElement('canvas');cv.width=LW;cv.height=LH;return cv},   /* the games' fight backdrop: nothing, except when port.js asks a chapter that paints its own (Viña under the sea) */
  
    openAtlas=function(back){if(back)back()},guideHint=function(){return null},kyEnemyAct=function(){return false};
const CAM={get x(){return camX},get y(){return camY}},VY=0;Object.defineProperty(window,'VH',{get:()=>LH});   // the games' camera and the top and height of their map view
/* the same, for the caves' own file and for the school: what the games walk on, what they write over the map at the
   end of a frame, their drawn-art tables (empty: the code that looks in them falls back to drawing by itself), their looks */
const WALK=new Set(['.',',','"','=','_','P','m','g','p','S','q','k','A','b','@','j','i',':']),DYN=new Set(),OV=[];
const walk=(x,y)=>inB(x,y)&&walkable(x,y)&&!entAt(x,y);
/* the painted houses and shops (the game's NMTI): pictures of this pack, art/town/<name> */
/* the picture of an ending (the games' nmPicOn, src/namthings.js): over the whole screen while the last lines are said; port.js draws it */
/* the looks the games fall back to while a painted sheet loads (src/namd24.js): the copied chapters add to it */
const NMPFB={};
/* a chapter's own paintings (the games' NMTEMB and the like): pictures of this pack, art/bg/nm_<name> */
const nmIok=im=>!!(im&&im.complete&&im.naturalWidth),kyBgs=()=>new Proxy({},{get(_,k){const f=NB.art.file(['art','bg','nm_'+String(k)].join('/'));return f?f.im:undefined}}),NMTEMB=kyBgs(),NMFUB=kyBgs();
/* what the games draw last, over everything, is the engine's own drawHUD: the chapters wrap it for the picture of an ending.
   dseqOK: the painted frames in which a guardian comes apart are not carried, so it is never ready */
const dseqOK=()=>false,dseqStart=()=>{};
/* which face a painted person wears (the games' nmMood): the faces are not carried, so nothing asks; the chapters wrap it */
let nmMood=k=>0;
/* the games' doubled ground (src/kuyhd.js hdGround): Nodnarb paints its own ground, so by itself this gives nothing; the flying
   city wraps it to paint its deck with the forest going by below, and port.js draws what it gives */
let hdGround=function(){return null};
let NMPO=null;function nmPicOn(k){NMPO={k,t:performance.now(),q:0}}
let KY_TOWNWAIT=0;
const NMTC={},NMTI=new Proxy({},{get(_,k){const f=NB.art.file(['art','town',String(k)].join('/'));if(!f)return undefined;if(okIm(f))return f.im;
  if(!f.im._ky){f.im._ky=1;KY_TOWNWAIT++;f.im.addEventListener('load',()=>{if(--KY_TOWNWAIT===0&&mode==='map'&&M)buildLayers()},{once:true})}   // a house still loading is drawn by code for now, and again as its picture when it arrives
  return undefined}});
const KCAI={o:{},t:{},s:{},d:{}},KCA_ROCK={},KDG_CAVE={},KDGI={},NMDG={t:{},o:{},d:{}},LOOKS={walker:{}},NMW3={};
/* the painted floors the copied chapters draw with themselves (the games' KCAI.t.<skin>[0]: the deck of the flying city, the
   planks of the pier, the bottom of the sea behind its fights): pictures of this pack, art/tiles/<skin>_0 */
for(const k of ['cub','mue','mar','anc'])Object.defineProperty(KCAI.t,k,{enumerable:true,get(){const f=NB.art.file(['art','tiles',k+'_0'].join('/'));return f&&okIm(f)?[f.im]:undefined}});
let kySparkles=function(c,cx,cy){},drawChar=function(){},drawObj=function(){},victory=function(){if(KYV){const g=KYV;KYV=KYEP=null;g()}},enemyPhase=function(){if(KYEP){const g=KYEP;KYV=KYEP=null;g()}},kyBossQ=function(){return null},grace=0,DCMV=false,KYC=null;
function nmwFrame(){return null}
function epos(e){return {x:e.x||0,y:(e.y||0)-30}}
function spark(){}
function txt(t,x,y,col,size,align){const c=KYC;if(!c)return;c.save();c.font='bold '+Math.max(6,Math.round((size||10)*.62))+'px ui-monospace,Menlo,monospace';c.textAlign=align||'left';c.textBaseline='middle';
  c.lineWidth=2;c.strokeStyle='rgba(10,8,24,.85)';c.strokeText(t,x,y);c.fillStyle=col||'#fff';c.fillText(t,x,y);c.restore()}
function dynCanvas(k,v){if(k==='i')return M&&M.kc&&M.kc.skin!=='pire'?obj('kyNoIce',16,16,c=>{},null):obj('kyIce',16,16,c=>NB.tiles.i.paint(c,0,0,0,0),null);   // the games' drawn tiles: ice, and a stone of the echo (dark or lit)
  return obj('kyEcho'+(v?1:0),16,16,c=>{ell(c,8,9,6,6,v?'#b8a8f0':'#5c5878');ell(c,8,8,5,5,v?'#e8e0ff':'#6a6688');R(c,6,5,4,1,v?'#ffffff':'#8a86a8');if(v){R(c,7,7,2,4,'#fff8c0');R(c,5,9,6,1,'#fff8c0')}},'#14121e')}
const repaintSmall=cv=>cv;   // the games soften small drawings; not carried
function pop(x,y,t,col){if(B)B.float(B.hero.x,B.hero.y-48,t,col)}
{const q=document.createElement('div');q.id='qbox';q.style.display='none';$('mbtn').parentElement.appendChild(q)}   // the games' task box: the Mapu button is put beside it
/* the games name a fight's backdrop by the kind of land; these are the drawn ones the engine shows for each */
const KY_BGS={mount:'k_snow_mount',field:'k_spring_field',forest:'k_forest_autumn',pampa:'k_pampa_summer',waria:'future',cave:'k_cave'};
{const _e=startBattle;startBattle=function(p,o){if(o&&o.ent&&o.ent.post&&!o.then)o=Object.assign({},o,{then:o.ent.post});   /* a fight the story starts itself, with what happens after it */
  if(o&&o.bg&&KY_BGS[o.bg])o=Object.assign({},o,{bg:KY_BGS[o.bg]});return _e.call(this,p,o)}}   // MAPS holds the maps as the games write them; port.js turns them into Nodnarb maps
const maxHP=()=>NB.stat.maxHP();
const kyShuf=shuf,kyAsk3=pickWord,nmBuild=buildWord;
/* map templates: src/kuyworld.js KYOUT and KYD, and src/maps.js l_ruka1 */
/* src/kuyworld.js, as it is */
function kyMap(id,def){def.region=def.region||'pukem';def.rows=KYROWS[id];def.w=def.rows[0].length;def.h=def.rows.length;MAPS[id]=def}
const KYOUT={floor:'.',bg:'mount',pal:'pewenche',wxk:'pukem',trees:'pewen',era:'past'};
const KYD={floor:'_',bg:'cave',song:'pewCave',pal:'wilcave',dungeon:1,era:'past'};
const KY_RUKA={floor:'_',bg:'coast',song:'lof',pal:'rukain',wall:'ruka',interior:1};
/* the texts follow the dog's name (src/namd24.js does this for every text on screen) */
{const _s=say;say=function(lines,cb){return _s(Array.isArray(lines)?lines.map(dogL):lines,cb)}}
/* naming him (src/namd24.js dogName, without its name suggestions) */
function dogName(done){askText({en:"Everyone who has met him, in every time, calls him Kallfütrewa: \"blue dog\". What will you call him?",es:"Todos los que lo han conocido, en todos los tiempos, le dicen Kallfütrewa: «perro azul». ¿Y tú, cómo le vas a decir?"},DOGK,v=>{S.dogName=v===DOGK?null:v;follow('kallfutrewa');persist();setTimeout(()=>done&&done(),60)},14)}
NB.addFollowers({kallfutrewa:{pic:'kallfutrewa',cycle:1,glow:'90,170,255',talk:()=>nmDogTalk()}});
/* a tile opened for good (src/maplogic.js setTileFlag) */
function setTileFlag(x,y){changeTile(x,y,M.floor,true)}
/* what is in a chest (src/scripts.js) */
const KY_CHEST={piwke:{run:()=>gainPiwke([N('Dentro del cofre brilla algo rojo...','Something red glows inside the chest...')])},murke2:{run:()=>kyMurkeChest()},lawen1:{run:()=>{giveItem('lawen',1);persist();say([L('','Lawen!','Encontraste un lawen (remedio).','You found a lawen (medicine).')])}}};
/* the loom and the pot (src/maplogic.js for what is said; the engine has no picture of them, so they are drawn here) */
NB.tile('Z',{walk:false,paint(c,px,py){c.fillStyle='rgba(0,10,20,.3)';c.fillRect(px+1,py+14,14,2);c.fillStyle='#5a3a1c';c.fillRect(px+1,py-6,2,21);c.fillRect(px+13,py-6,2,21);c.fillRect(px+1,py-6,14,2);c.fillRect(px+1,py+10,14,2);
    for(let i=0;i<5;i++){c.fillStyle=['#b02a2a','#1a1418','#e8e0d0','#1a1418','#b02a2a'][i];c.fillRect(px+3,py-3+i*2,10,2)}c.fillStyle='#d8d0c0';for(let i=0;i<5;i++)c.fillRect(px+4+i*2,py+7,1,3)},
  act(){say([L('','Witral','Un witral, el telar mapuche. El tejido muestra figuras escalonadas en rojo, negro y blanco.','A witral, the Mapuche loom. The weaving shows stepped figures in red, black and white.')]);}});
NB.tile('U',{walk:false,paint(c,px,py){c.fillStyle='rgba(0,10,20,.3)';c.fillRect(px+3,py+13,10,2);c.fillStyle='#2a2422';c.fillRect(px+3,py+5,10,8);c.fillRect(px+4,py+13,8,1);c.fillStyle='#4a423e';c.fillRect(px+2,py+4,12,2);c.fillStyle='#6a625c';c.fillRect(px+4,py+7,1,4);
    c.fillStyle='rgba(230,230,240,.5)';c.fillRect(px+6+Math.round(Math.sin(frame/20)*1.5),py-1-(frame>>3)%4,2,2)},
  act(){say([L('','Iyael','La olla hierve sobre el fuego. Huele a comida.','The pot simmers over the fire. It smells like food.')]);}});
/* falling through the years: the tunnel between the times (the games draw theirs in src/kuyfinale.js and
   src/kuytime.js; this one is the engine's own, simpler) */
function nmTunnel(n,col,then){NB.overlay({n,skip:true,draw(c,t){const cx=LW/2,cy=LH/2,k=t/n;c.fillStyle='#07051a';c.fillRect(0,0,LW,LH);
    for(let i=0;i<150;i++){const a=i*2.399+t*.05,r=((i*7+t*1.6)%190)*(1.15-k*.25),s=1+r/70;c.fillStyle='rgba('+col[i%col.length]+','+Math.min(1,r/90).toFixed(2)+')';c.fillRect(Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r*.72),Math.ceil(s),Math.ceil(s))}
    for(let j=0;j<5;j++){const r=((t*2.2+j*38)%190);c.strokeStyle='rgba(190,160,255,'+(.5*(1-r/190)).toFixed(2)+')';c.lineWidth=1;c.beginPath();c.ellipse(cx,cy,r,r*.72,0,0,Math.PI*2);c.stroke()}
    const g=c.createRadialGradient(cx,cy,2,cx,cy,34);g.addColorStop(0,'rgba(255,240,200,.9)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.fillRect(cx-34,cy-34,68,68);
    const f=k<.12?1-k/.12:k>.88?(k-.88)/.12:0;if(f>0){c.fillStyle='rgba(0,0,0,'+f.toFixed(2)+')';c.fillRect(0,0,LW,LH)}}},then)}
function kfOverlay(kind,done){sfx('swirl');nmTunnel(300,['255,214,120','200,170,255','150,200,255'],done)}
function kyTimeTravel(done){sfx('swirl');nmTunnel(170,['200,170,255','255,255,255','120,150,255'],done)}
NB.on('newGame',()=>nmOpening());
