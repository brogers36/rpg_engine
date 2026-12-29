/* ============================================================
   Ñampulkafe on Nodnarb · what the game does by replacing its engine's functions, done the engine's way
   (the games wrap interact, tryMove, drawMainMarks, loadMap, onStep, victory; here the same things are map data,
   tiles and hooks). This file comes last: by now MAPS holds every map as the game wrote it, floors built.
   ============================================================ */
/* drawn people: the people of the stories have their own painted frames (art/people/<look>, from the game's NMPEO);
   the stray dog borrows the engine's dog, and the lantern bearer is the game's small picture */
const KY_PIC={dog:'trewa',kilam:'kilam',puauk:'h_auk'};   // Aukan wears one of the game's walking sheets (TKSUB, src/nampue.js)
/* a map in the games' format -> a Nodnarb map. The letters that differ:
     outdoors   tall grass (" there, , here) and a loose rock (# there, o here)
     indoors    the wall of a ruka (% there, W here); the wall of a cave (% there, # here: rock) and its rough floor (‚)
     the open world   grass (, there, . here), bare earth (. there, : here), wheat (W there, y here)
   In the games bare earth under the snow palette is the snow; here snow is said outright (snow:1), and under the snow
   of the old cordillera bare earth is left as plain ground, so that the white is one piece. */
const KY_WORLD={',':'.','.':':','"':',','#':'o','W':'y'};
/* a city street (the games' urban maps): sidewalk, asphalt, fenced lawn, bench, parked cars, bus shelter */
/* where the fights happen under the ground, by chapter: the game's painted backdrops (src/namthings.js, its key()) */
const KY_NM24={nm1:'nm_hielo',nm2:'nm_terminal',nm4:'nm_escuela',nm5:'nm_ropero',nm6:'nm_cueva',nm7:'nm_pozo',nm8:'nm_archivo',nm10:'nm_motor'};   // nm7: the chapter's own painting (src/namtem.js)
const KY_URBAN={',':'ς','=':'ä','Y':'ÿ','z':'ž','c':'ć','o':'ó','w':'ŵ'};
const KY_DECK={co_waria:1,vi_muelle:1};   // places whose ground is a picture their chapter paints: the deck in the air, the pier over the sea
function kyConvert(id,d){
  const cave=!!d.dungeon,inside=!!(d.interior||cave),snow=!inside&&d.wxk==='pukem';
  const grassy=!d.urban&&(d.world||d.floor===',');   // the maps whose ground is grass (,) with bare earth (.) on it
  const KW=Math.max(...d.rows.map(r=>[...r].length)),rows=d.rows.map(r=>r+(d.floor||'.').repeat(KW-[...r].length)).map((r,y)=>KY_DECK[id]?r.replace(/[~_]/g,ch=>ch==='~'?'å':'đ'):id==='fn_lof'?r.replace(/[YV]/g,ch=>ch==='Y'?'ý':'ŷ'):d.urban?r.replace(/[,=Yzcow]/g,ch=>KY_URBAN[ch]):grassy?r.replace(/[,."#W]/g,(ch,x)=>ch==='.'&&d.world==='k'&&nwZone(x,y,'k')==='c'?'.':KY_WORLD[ch]):cave?r.replace(/%/g,'#'):inside?r.replace(/%/g,'W'):r.replace(/"/g,',').replace(/#/g,'o'));
  const m={name:{m:d.name,es:d.g&&d.g.es,en:d.g&&d.g.en},rows,floor:KY_DECK[id]?'đ':d.urban?'ς':grassy?'.':d.floor||'.',song:d.song,pal:cave&&d.kc&&d.kc.skin==='pire'?'nmcave':d.pal,tree:d.trees,indoor:inside?1:0,
    edges:d.edges||{},doors:d.doors||{},signs:d.signs||{},chests:{},stairs:{},npcs:[],foes:[],things:[],kc:d.kc,konew:d.konew,
    region:d.region,stealth:d.stealth,dungeon:d.dungeon,interior:d.interior,bld:d.bld,pz:d.pz,nmtown:d.nmtown,urban:d.urban,seed:d.seed};
  /* a way out to a place this pack does not have yet is left out: the edge of the map is then only its edge */
  for(const T_ of [m.edges,m.doors]){for(const k in T_)if(T_[k]&&T_[k].to&&!MAPS[T_[k].to]){if(T_===m.edges||!Object.isFrozen(T_)){const c=Object.assign({},T_);delete c[k];if(T_===m.edges)m.edges=c;else m.doors=c}}}   // the copied code asks the map these
  if(snow)Object.assign(m,{snow:1,variant:'pukem',sky:'nm1',weather:[['snow',3],['cloud',2]],battle:{bg:'k_snow_mount'}});
  if(cave)m.battle={bg:id==='co_den'?'nm_rueda':KY_NM24[d.region]||'k_cave'};   // where the wheel turns has its own painting (src/namthings.js)
  if(d.world)Object.assign(m,{world:d.world,enter:d.enter,zone:(x,y)=>nwZone(x,y,d.world),zones:nwZones(d.world)});
  for(const k in d.chests||{}){const [x,y]=k.split(',').map(Number),what=d.chests[k];m.chests[k]=KY_CHEST[what]||{run:()=>openChest(x,y,what)}}   // a chest the copied code knows how to open
  for(const e of d.ents||[]){
    if(e.kind==='enemy')m.foes.push({x:e.x,y:e.y,party:e.party,pic:e.party[0],wander:e.fixed?0:2,id:e.id,flag:e.flag,mini:e.mini,boss:e.boss,pre:e.pre,song:e.song,then:e.post});
    else{const n=Object.assign({},e,{name:'',pic:KY_PIC[e.look]||e.look});delete n.look;delete n.kind;delete n.flag;if(e.look&&/^(tm_|fu)/.test(e.look))n.look=e.look;   // Temuko changes a person's look as the story goes (with and without the device): kept, and followed below
      if(e.obj)n.draw=kyThing(String(e.obj).replace(/^nm:/,'').replace(/^cz:/,'cz_'));   // a thing, not a person: its picture stands on the tile
      if(e.look==='dog'||e.look==='kallfutrewa')n.cycle=1;if(e.look==='kallfutrewa')n.glow='90,170,255';
      if(e.flag||e.when)n.show=()=>(!e.flag||!flag(e.flag))&&(!e.when||e.when());m.npcs.push(n)}}
  if(d.stairs)rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='S')m.stairs[x+','+y]=d.stairs});
  return m}
/* a thing on a map (the games' obj:'nm:<name>'), drawn as the game draws it: its picture standing on the tile, with a shadow */
function kyThing(k){return (c,px,py)=>{const f=NB.art.file(['art','things',k].join('/'));
  if(!f){const o=KCAI.o[k];if(o&&o.im){ell(c,px+8,py+15,o.w*.42,3,'rgba(0,0,0,.3)');c.drawImage(o.im,Math.round(px+8-o.w/2),Math.round(py+17-o.h),o.w,o.h)}return}   // a thing a chapter draws by code
  if(!okIm(f))return;const w=f.im.naturalWidth*f.k,h=f.im.naturalHeight*f.k;
  ell(c,px+8,py+15,w*.42,3,'rgba(0,0,0,.3)');c.drawImage(f.im,Math.round(px+8-w/2),Math.round(py+17-h),w,h);
  if(k==='tk_cartel'){c.save();c.fillStyle='#b03828';c.font='bold 9px monospace';c.textAlign='center';c.fillText('SE',px+8,py+17-h+h*.30);c.fillText('VENDE',px+8,py+17-h+h*.49);c.restore()}}}   // the two words on the board of the quiet house, written as src/namthings.js writes them
/* the open world: what is different in each kind of land, in each time (the game's NWPAL and nwTree, said as zones).
   l the lowlands, n the dry north, c the cordillera, p the pampa, w the wet south, u a city */
function nwZones(e){const Z={};
  for(const z of 'lncpwu')Z[z]={pal:NWPAL[e][z]||undefined,snow:e==='k'&&z==='c'?1:0,variant:e==='k'&&z==='c'?'pukem':e==='z'?'future':'',
    tree(x,y){let st=z==='c'?'pewen':z==='w'?(h2(x,y,3)<.6?'mawida':'koyam'):z==='n'?'koyam':(h2(x,y,3)<.55?'koyam':'lafken');
      if(e==='f'&&z==='l'&&vnoise(x*16,y*16,120,9)>.55)st='mawida';   // the pine plantations of now, all of one kind
      if(e==='z'&&st!=='pewen')st='koyam';return st}};
  return Z}
for(const id in MAPS)if(id!=='lof')NB.addMaps({[id]:kyConvert(id,MAPS[id])});   // 'lof' is only the rows of the first game's lof, which the end's own map (fn_lof) is made from

/* the five rings of the road of the years: things with their own drawing; walking into one, or speaking to it, asks */
NB.maps.nm_rupu.things=NM_RING.map((r,i)=>({x:r[0],y:r[1],draw:(c,px,py)=>nmDrawRing(c,px+8,py+6,i),touch:()=>nmRing(i),act:()=>nmRing(i)}));
/* the road of the years is not of any colour: a violet cast over the grey (nmTint) */
NB.maps.nm_rupu.filter='sepia(.5) hue-rotate(215deg) saturate(1.6) brightness(.95)';
/* the lof is silent until the songs come back (the game's loadMap wrapper) */
NB.on('mapLoaded',id=>{if(id==='n1_lof'||/^n1_ruka/.test(id)){const s=flag('nm_c1_boss')?'nmLof':'nmLofG';if(M.song!==s){M.song=s;playSong(s)}}});

/* ---------- the caves ---------- */
/* arriving on a floor: what was solved stays solved (kcApply); and the hero is never set down on something solid
   (the den's way in, 8,10, is its brazier in the game's rows) */
NB.on('mapLoaded',()=>{if(!M.kc)return;
  if(!walkable(P.x,P.y))for(const [dx,dy] of [[0,-1],[-1,0],[1,0],[0,1]])if(inB(P.x+dx,P.y+dy)&&walkable(P.x+dx,P.y+dy)){P.x=P.ox=P.fx=P.x+dx;P.y=P.oy=P.fy=P.y+dy;trailReset();break}
  buildLayers()});
/* the caves' own tiles: every entry of the games' table TILEX becomes a tile of the engine that draws itself each frame
   with the game's drawing, is walked on if the games walk on it, and does what the game does when spoken to */
/* the things this pack has pictures of are also what the games' drawn-cave table (KCAI.o) would hold: the copied code that
   looks there (pages, ink, the slate door) finds them */
for(const k of ['page','pageink','chidoor','chi0','chi1','chi2','desk','term0','term1','term2','term3','stop','nodoor','oven','chair','shelf','arm0','arm1','arm2','tk_tela','tk_radio','tk_marco0','tk_marco1','tk_ropero','tk_silla','tk_mesa','sp_boat','bar0','bar1','bar2','cbl0','cbl1','cbl2','tm_pillar','tm_smile','arc0','arc1','arc2','fu_cuna','maq0','maq1','maq2','maq3','maq4','co_belt','vi_caracol','mar0','mar1','mar2','mar3','mar4','fn_abierto','fn_niebla','fn_libro'])Object.defineProperty(KCAI.o,k,{enumerable:true,get(){const f=NB.art.file(['art','things',k].join('/'));return f&&okIm(f)?{im:f.im,w:f.im.naturalWidth*f.k,h:f.im.naturalHeight*f.k}:undefined}});
/* a rock of a floor whose skin has drawn things for rocks (KCA_ROCK, as in src/kuycavepaint.js): one of them, standing there */
function kyRock(c,X,Y,x,y){const L=M.kc&&KCA_ROCK[M.kc.skin];if(!L)return false;const q=KCAI.o[L[(x*7+y*13)%L.length]];if(!q)return false;
  ell(c,X+8,Y+15,q.w*.42,3,'rgba(0,0,0,.3)');c.drawImage(q.im,Math.round(X+8-q.w/2),Math.round(Y+17-q.h),q.w,q.h);return true}
for(const ch in TILEX)if(ch!=='i')NB.tile(ch,{walk:WALK.has(ch),keepOff:'αβθϑτψδλ'.includes(ch)?1:0,
  live:(c,X,Y,x,y)=>{const t=TILEX[ch];if(ch==='✱'&&kyRock(c,X,Y,x,y))return;if(t.draw)t.draw(c,X,Y,x,y)},act:TILEX[ch].act?(x,y)=>TILEX[ch].act(x,y):undefined});
/* the stones lit in order (the games' N) and the carved door they open (E): src/scripts.js, src/maplogic.js, src/mapstate.js */
NB.tile('N',{walk:false,live(c,X,Y,x,y){const k=x+','+y,t=M.pz&&M.pz.tiles[k];if(!t)return;ell(c,X+8,Y+15,6,2,'rgba(0,0,0,.28)');c.drawImage(dynCanvas('N',PZ.lit.has(k)?1:0),X,Y);
    if(Math.abs(x-P.x)+Math.abs(y-P.y)<7)OV.push(()=>txt(t.lab,X+8,Y-2,'#e0f4ff',12,'center'))},
  act(x,y){if(M.pz&&M.pz.tiles[x+','+y]){pzTouch(x,y);buildLayers()}}});
{const KY_E=[N('Una puerta de piedra tallada. No se mueve: algo cerca debe abrirla.','A carved stone door. It will not move: something nearby must open it.')];   // the game's line (src/maplogic.js)
NB.tile('E',{walk:false,prop:()=>obj('kyE',16,22,c=>{kcDoorPic(c,0,4)}),pdy:-6,act(){say(KY_E)},bump(){if(!P.bump){P.bump=1;say(KY_E)}return true}})}
NB.on('mapLoaded',id=>{PZ.n=0;PZ.lit.clear();if(!M.pz)return;if(S.flags['pz:'+id]){for(const k in M.pz.tiles)PZ.lit.add(k);pzOpen();buildLayers()}});
/* a piece of piwke lying on a floor (the games' P, src/maplogic.js): stepped on, it is taken. The small heart is this pack's drawing */
NB.tile('P',{walk:true,keepOff:1,live(c,X,Y,x,y){const b=Math.round(Math.sin(performance.now()/300+x)*1.5);ell(c,X+8,Y+14,4,1.5,'rgba(0,0,0,.3)');R(c,X+4,Y+5+b,3,3,'#e8506a');R(c,X+9,Y+5+b,3,3,'#e8506a');R(c,X+4,Y+7+b,8,3,'#e8506a');R(c,X+5,Y+10+b,6,1,'#c83a56');R(c,X+6,Y+11+b,4,1,'#c83a56');R(c,X+7,Y+12+b,2,1,'#a82a44');R(c,X+5,Y+6+b,1,1,'#ffc0cc')},
  step(x,y){setTileFlag(x,y);gainPiwke([])}});
/* a konew door (the game's K): it asks, and opens to the right answer */
{const ask=(x,y)=>{const k=M.konew&&M.konew[x+','+y];if(k)konew(x,y,k)};
NB.tile('K',{walk:false,prop:()=>obj('nmKonew',16,22,c=>{kcDoorPic(c,0,4);R(c,4,6,2,2,'#1c1a28');R(c,10,6,2,2,'#1c1a28');R(c,5,12,6,2,'#1c1a28');R(c,6,11,4,1,'#1c1a28')}),pdy:-6,
  act:ask,bump(x,y){if(!P.bump){P.bump=1;ask(x,y)}return true}})}
/* mürke (src/kuystage.js): in the game it is shared with Liwen; here it is the hero's part of it, +4 */
NB.addItems({murke:Object.assign({heal:4},KY_MURKE)});

/* ---------- the open world ---------- */
/* what the game draws over its map (the cracks, the ways in and their names, the arrow to what the dog is after, the
   closing silence of the wheat fields) and the light of each time */
NB.on('mapDraw',(c,ox,oy)=>{KYC=c;for(const e of ents){if(e.look&&e.pic!==e.look&&/^tm_/.test(e.look))e.pic=e.look;e.fx=e.moving?e.ox+(e.x-e.ox)*e.t:e.x;e.fy=e.moving?e.oy+(e.y-e.oy)*e.t:e.y}   // where each one is this frame, as the games keep it
  drawMainMarks(c,-ox,-oy);kySparkles(c,-ox,-oy);kyEraTint(c);for(const f of OV.splice(0))f();if(grace>0)grace--;KYF++;});
/* the map of the three times is the game's own screen; the engine only needs to know that it is open */
{const _m=nwMapOpen;nwMapOpen=function(back){_m.apply(this,arguments);if(active&&active.kind==='nwmap'){active.a=()=>{};active.b=()=>{}}}}
/* the land of the world: wheat, the houses of the cities (one building for each block of h), street lamps, bridges */
NB.tile('y',{walk:false,g:'g',paint(c,px,py,x,y){R(c,px,py,16,16,'#c8a03c');for(let i=0;i<16;i+=2){const h=3+Math.floor(h2(x*16+i,y,61)*4);R(c,px+i,py+((i*5+y*3)%6),1,16,'#e2be50');R(c,px+i,py+((i*7+x)%9),1,h,'#f4dc78');R(c,px+i+1,py+((i*3+x*5)%11),1,2,'#a07c28')}}});
NB.tile('h',{walk:false,block:(x,y,bw,bh)=>{const o=M.bld&&M.bld[x+','+y];return buildingCanvas(bw,bh,x*17+y*5+(M.seed||7),o?{door:o.door,mural:o.mural}:{})},drop:2});
NB.tile('l',{walk:false,paint(c,px,py){ell(c,px+8,py+15,4,2,'rgba(0,10,20,.3)')},prop:()=>lampCanvas(),pdy:-18});
NB.tile('b',{walk:true,g:'w',paint(c,px,py){R(c,px,py,16,16,'#7a4e26');for(let i=0;i<16;i+=4){R(c,px,py+i,16,1,'#5a3818');R(c,px,py+i+1,16,1,'#a06a34')}R(c,px,py,1,16,'#4a2e14');R(c,px+15,py,1,16,'#4a2e14')}});
/* kofke (src/state.js), which the world's hidden places and the wheat fields give */
NB.addItems({kofke:Object.assign({heal:16},KY_KOFKE)});
/* the streets of a city (src/urban.js): the slabs of the sidewalk, asphalt with its curb, a fenced lawn, and what stands there */
NB.tile('ς',{walk:true,g:'f'});
NB.tile('ä',{walk:true,paint(c,px,py,x,y){R(c,px,py,16,16,'#3c3c46');for(let i=0;i<22;i++){const a=Math.floor(h2(x*16+i,y,71)*16),b=Math.floor(h2(x,y*16+i,72)*16);R(c,px+a,py+b,1,1,i%3?'#4a4a56':'#30303a')}
  const up=grid[y-1]&&grid[y-1][x],dn=grid[y+1]&&grid[y+1][x];if(up!==undefined&&up!=='ä'&&up!=='ć'){R(c,px,py,16,2,'#9a9aa4');R(c,px,py+2,16,1,'#26262e')}if(dn!==undefined&&dn!=='ä'&&dn!=='ć')R(c,px,py+14,16,2,'#8a8a94')}});
NB.tile('ÿ',{walk:false,g:'g',paint(c,px,py,x,y){const q=(dx,dy)=>{const r=grid[y+dy],ch=r&&r[x+dx];return ch==='ÿ'||ch==='T'};
  if(!q(0,-1))R(c,px,py+1,16,1,'#3a3c44');if(!q(0,1)){R(c,px,py+13,16,1,'#3a3c44');for(let i=1;i<16;i+=4)R(c,px+i,py+10,1,5,'#2a2c34')}if(!q(-1,0))R(c,px+1,py,1,16,'#3a3c44');if(!q(1,0))R(c,px+14,py,1,16,'#3a3c44')}});
NB.tile('ž',{walk:false,paint(c,px,py){ell(c,px+8,py+15,8,2,'rgba(0,10,20,.3)')},prop:()=>benchCanvas(),pdy:4});
NB.tile('ć',{walk:false,under:'ä',block:(x,y,bw)=>vehicleCanvas(bw,x*31+y*7),drop:0});
NB.tile('ó',{walk:false,block:()=>shelterCanvas(),drop:0});
NB.tile('ŵ',{walk:false,prop:()=>railCanvas(),pdy:3});
/* the picture of an ending, over the whole screen while the last lines are said, then fading (src/namthings.js, drawHUD) */
NB.on('mapDraw',c=>{if(!NMPO)return;const f=NB.art.file(['art','bg','nm_'+NMPO.k].join('/'));if(!f||!okIm(f))return;const im=f.im,n=performance.now();
  if(!active&&!NMPO.q&&n-NMPO.t>900)NMPO.q=n;const o=NMPO.q?1-(n-NMPO.q)/600:1;if(o<=0){NMPO=null;return}
  const t=Math.min(1,(n-NMPO.t)/900),k=Math.max(LW/im.naturalWidth,LH/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,q=Math.max(0,Math.min(1,(n-NMPO.t-3800)/3200)),u=q*q*(3-2*q);
  c.save();c.setTransform(c.getTransform().a,0,0,c.getTransform().d,0,0);c.globalAlpha=Math.max(0,Math.min(t,o));c.fillStyle='#0c0a14';c.fillRect(0,0,LW,LH);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,(LW-w)/2,-u*h*.28,w,h);c.restore()});
/* a fence (the games' f, src/mapstate.js): a post, and rails toward the fence beside it */
NB.tile('f',{walk:false,paint(c,X,Y,x,y){const q=(dx,dy)=>{const r=grid[y+dy];return !!r&&r[x+dx]==='f'},L=q(-1,0),Rr=q(1,0),U=q(0,-1),D=q(0,1);
  R(c,X+6,Y+3,4,12,'#181018');R(c,X+7,Y+4,2,10,'#8a5a30');R(c,X+7,Y+4,1,10,'#b07a40');
  if(L||Rr){const x0=L?X:X+7,x1=Rr?X+16:X+9;R(c,x0,Y+5,x1-x0,3,'#181018');R(c,x0,Y+6,x1-x0,1,'#a86c38');R(c,x0,Y+10,x1-x0,3,'#181018');R(c,x0,Y+11,x1-x0,1,'#a86c38')}
  if(U)R(c,X+7,Y,2,4,'#8a5a30');if(D)R(c,X+7,Y+14,2,2,'#8a5a30')}});
/* a map whose song the game works out as it goes (a getter on MAPS[id].song): asked again each time the map is loaded */
NB.on('mapLoaded',id=>{const d=MAPS[id],g=d&&Object.getOwnPropertyDescriptor(d,'song');if(g&&g.get){const s=d.song;M.song=s;playSong(s)}});
/* the floor one slides on: ice in the snow (the engine's tile); in the other chapters the same floor, bare, with what each chapter
   draws over it (the wind of src/nampue.js, the light of src/namfu.js) */
{const _p=NB.tiles.i.paint;NB.tile('i',{paint(c,px,py,x,y){if(M&&M.kc&&M.kc.skin!=='pire')return;return _p.apply(this,arguments)},live(c,X,Y,x,y){TILEX['i'].draw(c,X,Y,x,y)}})}
/* the deck of the flying city (src/namco.js): the air around it and its floor are two tiles of this pack. Whichever of them is
   drawn first in a frame paints the whole picture the chapter makes (its deck of painted floor, with the forest going by below),
   in place of the engine's ground; the hatch is then put back on top */
let KYF=0,KYDK=-1;
function kyDeck(c,X,Y,x,y){if(KYDK===KYF)return;KYDK=KYF;let g=null;try{g=hdGround()}catch(err){}if(!g)return;const mx=X-x*16,my=Y-y*16;c.drawImage(g,mx,my,g.width/2,g.height/2);
  for(const k in M.stairs||{}){const [sx,sy]=k.split(',').map(Number);NB.tiles.S.paint(c,mx+sx*16,my+sy*16,sx,sy)}}
NB.tile('å',{walk:false,paint(c,px,py){R(c,px,py,16,16,'#23482c')},live:kyDeck});
NB.tile('đ',{walk:true,g:'f',live:kyDeck});
/* a door of a place the copied code draws from the games' KDGI: a picture of this pack */
Object.defineProperty(KDGI,'mar_doorK',{enumerable:true,get(){const f=NB.art.file(['art','things','mar_doorK'].join('/'));return f&&okIm(f)?{im:f.im,w:f.im.naturalWidth*f.k,h:f.im.naturalHeight*f.k}:undefined}});
/* under the sea of Viña the place where the fights happen is painted by the chapter's own code (src/namvi.js wraps buildBG):
   the engine asks for it here and draws it in place of a backdrop picture */
{const _bb=NB.cfg.battleBg;NB.cfg.battleBg=function(c,B_,gy){if(M&&(M.region==='nm9'&&M.dungeon||M.region==='nmf')){let cv=null;KYBB=1;try{cv=buildBG()}catch(err){}KYBB=0;const hd=cv&&cv._hd2&&cv._hd2();if(hd){c.drawImage(hd,0,0,LW,LH);return true}}return _bb?_bb.apply(this,arguments):false}}
NB.on('mapLoaded',()=>{if(M&&M.region==='nm9'&&M.dungeon){KCAI.t.mar;KCAI.t.anc}});   // ask for the two floor pictures on the way in, so that they are there by the first fight
/* the end (src/namfin.js): Fütra Ngoymalchefe does not fall when his strength runs out. He is read: which oath he is wearing,
   and its answer. The game's fnRead asks; right, it calls the games' victory, and wrong, their enemyPhase: compat.js turns those
   two into what the engine does next */
for(let i=0;i<5;i++){const d=NB.foes['nz'+i];if(d)d.finish=(Bt,f,right,wrong)=>{Bt.en=Bt.foes;Bt.foes.forEach(q=>{if(!q.t)q.t=q.id});f.t=f.id;KYV=right;KYEP=wrong;fnRead(f)}}
/* the palin field of the lof where the first game began (its letter Y, which no map of this pack had before): bare trodden
   ground, not walked on, as in the game. The painting is this pack's, not the game's */
NB.tile('ý',{walk:false,paint(c,px,py,x,y){R(c,px,py,16,16,'#b89a62');if((x*7+y*3)%4===0)R(c,px+3+(x*5+y)%8,py+4+(y*3+x)%8,3,1,'#a08450');if((x+y*5)%5===0)R(c,px+2+(x*3)%10,py+10,2,1,'#cdb07a')}});
/* and its board with words (its letter V): a small board on two legs, standing on the grass. Also this pack's painting */
NB.tile('ŷ',{walk:false,g:'g',pdy:-6,prop:()=>obj('nmLofBoard',16,22,c=>{ell(c,8,20,8,2,'rgba(0,0,0,.28)');R(c,2,11,1,10,'#6a4a2a');R(c,13,11,1,10,'#6a4a2a');R(c,0,1,16,11,'#7a5630');R(c,1,2,14,9,'#2e4a3a');R(c,3,4,7,1,'#e8f0e0');R(c,3,7,9,1,'#e8f0e0')},null)});
