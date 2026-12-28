/* ============================================================
   Ñampulkafe on Nodnarb · what the game does by replacing its engine's functions, done the engine's way
   (the games wrap interact, tryMove, drawMainMarks, loadMap, onStep, victory; here the same things are map data,
   tiles and hooks). This file comes last: by now MAPS holds every map as the game wrote it, floors built.
   ============================================================ */
/* drawn people: a few of the game's looks borrow another's frames (src/nammove.js NMPFB, src/namd24.js) */
const KY_PIC={pewenray:'gatherer',rayenp:'childf',dog:'trewa',nuke:'elder2',antuman:'fisher',payllalef:'kona',
  kimadre:'gatherer',kilikan:'childf',kilemu:'child',kinino:'child',kinina:'childf',kiprofe:'walker',kichaw:'walker',kilam:'kilam'};
/* a map in the games' format -> a Nodnarb map. The letters that differ:
     outdoors   tall grass (" there, , here) and a loose rock (# there, o here)
     indoors    the wall of a ruka (% there, W here); the wall of a cave (% there, # here: rock) and its rough floor (‚)
     the open world   grass (, there, . here), bare earth (. there, : here), wheat (W there, y here)
   In the games bare earth under the snow palette is the snow; here snow is said outright (snow:1), and under the snow
   of the old cordillera bare earth is left as plain ground, so that the white is one piece. */
const KY_WORLD={',':'.','.':':','"':',','#':'o','W':'y'};
function kyConvert(id,d){
  const cave=!!d.dungeon,inside=!!(d.interior||cave),snow=!inside&&d.wxk==='pukem';
  const grassy=d.world||d.floor===',';   // the maps whose ground is grass (,) with bare earth (.) on it
  const rows=d.rows.map((r,y)=>grassy?r.replace(/[,."#W]/g,(ch,x)=>ch==='.'&&d.world==='k'&&nwZone(x,y,'k')==='c'?'.':KY_WORLD[ch]):cave?r.replace(/%/g,'#'):inside?r.replace(/%/g,'W'):r.replace(/"/g,',').replace(/#/g,'o'));
  const m={name:{m:d.name,es:d.g&&d.g.es,en:d.g&&d.g.en},rows,floor:grassy?'.':d.floor||'.',song:d.song,pal:cave&&d.kc&&d.kc.skin==='pire'?'nmcave':d.pal,tree:d.trees,indoor:inside?1:0,
    edges:d.edges||{},doors:d.doors||{},signs:d.signs||{},chests:{},stairs:{},npcs:[],foes:[],things:[],kc:d.kc,konew:d.konew,
    region:d.region,stealth:d.stealth,dungeon:d.dungeon,interior:d.interior,bld:d.bld};   // the copied code asks the map these
  if(snow)Object.assign(m,{snow:1,variant:'pukem',sky:'nm1',weather:[['snow',3],['cloud',2]],battle:{bg:'k_snow_mount'}});
  if(cave)m.battle={bg:'k_cave'};
  if(d.world)Object.assign(m,{world:d.world,enter:d.enter,zone:(x,y)=>nwZone(x,y,d.world),zones:nwZones(d.world)});
  for(const k in d.chests||{}){const [x,y]=k.split(',').map(Number),what=d.chests[k];m.chests[k]=KY_CHEST[what]||{run:()=>openChest(x,y,what)}}   // a chest the copied code knows how to open
  for(const e of d.ents||[]){
    if(e.kind==='enemy')m.foes.push({x:e.x,y:e.y,party:e.party,pic:e.party[0],wander:e.fixed?0:2,id:e.id,flag:e.flag,mini:e.mini,boss:e.boss,pre:e.pre,song:e.song,then:e.post});
    else{const n=Object.assign({},e,{name:'',pic:KY_PIC[e.look]||e.look});delete n.look;delete n.kind;delete n.flag;
      if(e.obj)n.draw=kyThing(String(e.obj).replace(/^nm:/,''));   // a thing, not a person: its picture stands on the tile
      if(e.look==='dog'||e.look==='kallfutrewa')n.cycle=1;if(e.look==='kallfutrewa')n.glow='90,170,255';
      if(e.flag||e.when)n.show=()=>(!e.flag||!flag(e.flag))&&(!e.when||e.when());m.npcs.push(n)}}
  if(d.stairs)rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='S')m.stairs[x+','+y]=d.stairs});
  return m}
/* a thing on a map (the games' obj:'nm:<name>'), drawn as the game draws it: its picture standing on the tile, with a shadow */
function kyThing(k){return (c,px,py)=>{const f=NB.art.file(['art','things',k].join('/'));if(!f||!okIm(f))return;const w=f.im.naturalWidth*f.k,h=f.im.naturalHeight*f.k;
  ell(c,px+8,py+15,w*.42,3,'rgba(0,0,0,.3)');c.drawImage(f.im,Math.round(px+8-w/2),Math.round(py+17-h),w,h)}}
/* the open world: what is different in each kind of land, in each time (the game's NWPAL and nwTree, said as zones).
   l the lowlands, n the dry north, c the cordillera, p the pampa, w the wet south, u a city */
function nwZones(e){const Z={};
  for(const z of 'lncpwu')Z[z]={pal:NWPAL[e][z]||undefined,snow:e==='k'&&z==='c'?1:0,variant:e==='k'&&z==='c'?'pukem':e==='z'?'future':'',
    tree(x,y){let st=z==='c'?'pewen':z==='w'?(h2(x,y,3)<.6?'mawida':'koyam'):z==='n'?'koyam':(h2(x,y,3)<.55?'koyam':'lafken');
      if(e==='f'&&z==='l'&&vnoise(x*16,y*16,120,9)>.55)st='mawida';   // the pine plantations of now, all of one kind
      if(e==='z'&&st!=='pewen')st='koyam';return st}};
  return Z}
for(const id in MAPS)NB.addMaps({[id]:kyConvert(id,MAPS[id])});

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
for(const k of ['page','pageink','chidoor','chi0','chi1','chi2','desk'])Object.defineProperty(KCAI.o,k,{enumerable:true,get(){const f=NB.art.file(['art','things',k].join('/'));return f&&okIm(f)?{im:f.im,w:f.im.naturalWidth*f.k,h:f.im.naturalHeight*f.k}:undefined}});
/* a rock of a floor whose skin has drawn things for rocks (KCA_ROCK, as in src/kuycavepaint.js): one of them, standing there */
function kyRock(c,X,Y,x,y){const L=M.kc&&KCA_ROCK[M.kc.skin];if(!L)return false;const q=KCAI.o[L[(x*7+y*13)%L.length]];if(!q)return false;
  ell(c,X+8,Y+15,q.w*.42,3,'rgba(0,0,0,.3)');c.drawImage(q.im,Math.round(X+8-q.w/2),Math.round(Y+17-q.h),q.w,q.h);return true}
for(const ch in TILEX)NB.tile(ch,{walk:WALK.has(ch),keepOff:'αβθϑτψδλ'.includes(ch)?1:0,
  live:(c,X,Y,x,y)=>{const t=TILEX[ch];if(ch==='✱'&&kyRock(c,X,Y,x,y))return;if(t.draw)t.draw(c,X,Y,x,y)},act:TILEX[ch].act?(x,y)=>TILEX[ch].act(x,y):undefined});
/* a konew door (the game's K): it asks, and opens to the right answer */
{const ask=(x,y)=>{const k=M.konew&&M.konew[x+','+y];if(k)konew(x,y,k)};
NB.tile('K',{walk:false,prop:()=>obj('nmKonew',16,22,c=>{kcDoorPic(c,0,4);R(c,4,6,2,2,'#1c1a28');R(c,10,6,2,2,'#1c1a28');R(c,5,12,6,2,'#1c1a28');R(c,6,11,4,1,'#1c1a28')}),pdy:-6,
  act:ask,bump(x,y){if(!P.bump){P.bump=1;ask(x,y)}return true}})}
/* mürke (src/kuystage.js): in the game it is shared with Liwen; here it is the hero's part of it, +4 */
NB.addItems({murke:Object.assign({heal:4},KY_MURKE)});

/* ---------- the open world ---------- */
/* what the game draws over its map (the cracks, the ways in and their names, the arrow to what the dog is after, the
   closing silence of the wheat fields) and the light of each time */
NB.on('mapDraw',(c,ox,oy)=>{KYC=c;for(const e of ents){e.fx=e.moving?e.ox+(e.x-e.ox)*e.t:e.x;e.fy=e.moving?e.oy+(e.y-e.oy)*e.t:e.y}   // where each one is this frame, as the games keep it
  drawMainMarks(c,-ox,-oy);kySparkles(c,-ox,-oy);kyEraTint(c);for(const f of OV.splice(0))f();if(grace>0)grace--});
/* the map of the three times is the game's own screen; the engine only needs to know that it is open */
{const _m=nwMapOpen;nwMapOpen=function(back){_m.apply(this,arguments);if(active&&active.kind==='nwmap'){active.a=()=>{};active.b=()=>{}}}}
/* the land of the world: wheat, the houses of the cities (one building for each block of h), street lamps, bridges */
NB.tile('y',{walk:false,g:'g',paint(c,px,py,x,y){R(c,px,py,16,16,'#c8a03c');for(let i=0;i<16;i+=2){const h=3+Math.floor(h2(x*16+i,y,61)*4);R(c,px+i,py+((i*5+y*3)%6),1,16,'#e2be50');R(c,px+i,py+((i*7+x)%9),1,h,'#f4dc78');R(c,px+i+1,py+((i*3+x*5)%11),1,2,'#a07c28')}}});
NB.tile('h',{walk:false,block:(x,y,bw,bh)=>{const o=M.bld&&M.bld[x+','+y];return buildingCanvas(bw,bh,x*17+y*5+7,o&&o.door!==undefined?{door:o.door}:{})},drop:2});
NB.tile('l',{walk:false,paint(c,px,py){ell(c,px+8,py+15,4,2,'rgba(0,10,20,.3)')},prop:()=>lampCanvas(),pdy:-18});
NB.tile('b',{walk:true,g:'w',paint(c,px,py){R(c,px,py,16,16,'#7a4e26');for(let i=0;i<16;i+=4){R(c,px,py+i,16,1,'#5a3818');R(c,px,py+i+1,16,1,'#a06a34')}R(c,px,py,1,16,'#4a2e14');R(c,px+15,py,1,16,'#4a2e14')}});
/* kofke (src/state.js), which the world's hidden places and the wheat fields give */
NB.addItems({kofke:Object.assign({heal:16},KY_KOFKE)});
