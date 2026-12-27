/* ============================================================
   Ñampulkafe on Nodnarb · what the game does by replacing its engine's functions, done the engine's way
   (the games wrap interact, tryMove, drawMainMarks, loadMap, onStep, victory; here the same things are map data,
   tiles and hooks). This file comes last: by now MAPS holds every map as the game wrote it, floors built.
   ============================================================ */
/* drawn people: a few of the game's looks borrow another's frames (src/nammove.js NMPFB, src/namd24.js) */
const KY_PIC={pewenray:'gatherer',rayenp:'childf',dog:'trewa'};
/* a map in the games' format -> a Nodnarb map. The letters that differ: tall grass (" there, , here), a loose rock outdoors
   (# there, o here), the wall of a ruka (% there, W here), the wall of a cave (% there, # here: rock), a cave's rough floor (‚) */
function kyConvert(id,d){
  const cave=!!d.dungeon,inside=!!(d.interior||cave),snow=!inside&&d.wxk==='pukem';
  const rows=d.rows.map(r=>{r=r.replace(/"/g,',');return cave?r.replace(/%/g,'#').replace(/‚/g,'_'):inside?r.replace(/%/g,'W'):r.replace(/#/g,'o')});
  const m={name:{m:d.name,es:d.g&&d.g.es,en:d.g&&d.g.en},rows,floor:d.floor||'.',song:d.song,pal:cave?'nmcave':d.pal,tree:d.trees,indoor:inside?1:0,
    edges:d.edges||{},doors:d.doors||{},signs:d.signs||{},chests:{},stairs:{},npcs:[],foes:[],things:[],kc:d.kc,konew:d.konew};
  if(snow)Object.assign(m,{snow:1,variant:'pukem',sky:'nm1',weather:[['snow',3],['cloud',2]],battle:{bg:'k_snow_mount'}});
  if(cave)m.battle={bg:'k_cave'};
  for(const k in d.chests||{})m.chests[k]=KY_CHEST[d.chests[k]]||{};
  for(const e of d.ents||[]){
    if(e.kind==='enemy')m.foes.push({x:e.x,y:e.y,party:e.party,pic:e.party[0],wander:e.fixed?0:2,id:e.id,flag:e.flag,mini:e.mini,boss:e.boss,pre:e.pre,song:e.song,then:e.post});
    else{const n=Object.assign({},e,{name:'',pic:KY_PIC[e.look]||e.look});delete n.look;delete n.kind;delete n.flag;
      if(e.look==='dog'||e.look==='kallfutrewa')n.cycle=1;if(e.look==='kallfutrewa')n.glow='90,170,255';
      if(e.flag)n.show=()=>!flag(e.flag);m.npcs.push(n)}}
  if(d.stairs)rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='S')m.stairs[x+','+y]=d.stairs});
  return m}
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
  kcApply();buildLayers()});
/* the solid things of Pire lolo. Their drawings: the icicles and the slab are the game's (kcIceRock, kcDoorPic); the
   stones are redrawn here from the game's colours, without the speaking stone's moving mouth */
NB.tile('✱',{walk:false,paint(c,px,py,x,y){ell(c,px+8,py+15,7,2,'rgba(0,0,0,.3)');kcIceRock(c,px,py,((x||0)*7+(y||0)*13)%17)}});
NB.tile('ε',{walk:false,prop:()=>obj('nmEchoS',16,22,c=>{R(c,3,1,10,18,'#4a4660');R(c,4,0,8,2,'#6a6688');R(c,4,2,8,16,'#5c5878');R(c,5,5,2,2,'#1c1a28');R(c,9,5,2,2,'#1c1a28');ell(c,8,12,2,2,'#1c1a28')},'#14121e'),pdy:-6,
  act(x,y){TILEX['ε'].act(x,y)}});
NB.tile('η',{walk:false,pdy:-4,
  prop(x,y){const q=kcEchoOf(x,y),lit=q&&(S.flags['kc:'+CUR+':e'+q[0]]||(KCS.echo[q[0]]&&KCS.echo[q[0]].lit[q[2]]))?1:0;
    return obj('nmEchoN'+lit,16,20,c=>{ell(c,8,13,6,6,lit?'#b8a8f0':'#5c5878');ell(c,8,12,5,5,lit?'#e8e0ff':'#6a6688');R(c,6,9,4,1,lit?'#ffffff':'#8a86a8');if(lit){R(c,7,11,2,4,'#fff8c0');R(c,5,13,6,1,'#fff8c0')}},'#14121e')},
  act(x,y){TILEX['η'].act(x,y);buildLayers()}});
NB.tile('Δ',{walk:false,prop:()=>obj('nmSlab',16,22,c=>kcDoorPic(c,0,4)),pdy:-6,act(){TILEX['Δ'].act()}});
/* a konew door (the game's K): it asks, and opens to the right answer */
{const ask=(x,y)=>{const k=M.konew&&M.konew[x+','+y];if(k)konew(x,y,k)};
NB.tile('K',{walk:false,prop:()=>obj('nmKonew',16,22,c=>{kcDoorPic(c,0,4);R(c,4,6,2,2,'#1c1a28');R(c,10,6,2,2,'#1c1a28');R(c,5,12,6,2,'#1c1a28');R(c,6,11,4,1,'#1c1a28')}),pdy:-6,
  act:ask,bump(x,y){if(!P.bump){P.bump=1;ask(x,y)}return true}})}
/* mürke (src/kuystage.js): in the game it is shared with Liwen; here it is the hero's part of it, +4 */
NB.addItems({murke:Object.assign({heal:4},KY_MURKE)});
