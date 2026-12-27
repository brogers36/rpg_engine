/* ============================================================
   Ñampulkafe on Nodnarb · compat: the games' own names, written on top of the engine
   The three games say kyMap, kyAsk3, nmBuild, kfOverlay, kyTimeTravel, MAPS, maxHP. With these few lines saying what
   each of them is in Nodnarb, story.js and maps.js are the game's own text, unchanged, except for:
     nmOpening   its first statement (hide the title, load the map) is the engine's job now
     nmDogTalk   a map's name is {m,es,en} in Nodnarb: mp.name -> mp.name.m
     the rukas   MAPS.l_ruka1 (Kewün's first ruka, the template they copy) -> KY_RUKA, the same settings
   Not carried over yet (the engine has no such thing): fog, seated people, people at work (weaving, chopping), the
   foes' own walking frames, the era tint, the ring pictures, name suggestions when naming the dog.
   ============================================================ */
const MAPS=NB.maps,KYROWS={},SPMAX=3,HPQ=4;
const maxHP=()=>NB.stat.maxHP();
const kyShuf=shuf,kyAsk3=pickWord,nmBuild=buildWord;
/* map templates: src/kuyworld.js KYOUT and src/maps.js l_ruka1 */
const KYOUT={floor:'.',bg:'mount',pal:'pewenche',wxk:'pukem',trees:'pewen',era:'past'};
const KY_RUKA={floor:'_',bg:'coast',song:'lof',pal:'rukain',wall:'ruka',interior:1};
/* the texts follow the dog's name (src/namd24.js does this for every text on screen) */
{const _s=say;say=function(lines,cb){return _s((lines||[]).map(dogL),cb)}}
/* naming him (src/namd24.js dogName, without its name suggestions) */
function dogName(done){askText({en:"Everyone who has met him, in every time, calls him Kallfütrewa: \"blue dog\". What will you call him?",es:"Todos los que lo han conocido, en todos los tiempos, le dicen Kallfütrewa: «perro azul». ¿Y tú, cómo le vas a decir?"},DOGK,v=>{S.dogName=v===DOGK?null:v;follow('kallfutrewa');persist();setTimeout(()=>done&&done(),60)},14)}
NB.addFollowers({kallfutrewa:{pic:'kallfutrewa',cycle:1,glow:'90,170,255',talk:()=>nmDogTalk()}});
/* what is in a chest (src/scripts.js) */
const KY_CHEST={piwke:{run:()=>gainPiwke([N('Dentro del cofre brilla algo rojo...','Something red glows inside the chest...')])},lawen1:{run:()=>{giveItem('lawen',1);persist();say([L('','Lawen!','Encontraste un lawen (remedio).','You found a lawen (medicine).')])}}};
/* drawn people: a few of the game's looks borrow another's frames (src/nammove.js NMPFB, src/namd24.js) */
const KY_PIC={pewenray:'gatherer',rayenp:'childf',dog:'trewa'};
/* the cave is the second part of this port */
const NM_PART2=[N('Aquí baja la cueva de la nieve. Esa parte (Pire lolo, los dos guardianes y el juramento) todavía no está pasada a Nodnarb.','The snow cave goes down from here. That part (Pire lolo, the two guardians and the oath) has not been carried over to Nodnarb yet.')];
/* a map in the games' format -> a Nodnarb map */
function kyMap(id,d){
  const inside=!!(d.interior||d.dungeon),snow=!inside&&d.wxk==='pukem';
  /* the letters that differ: tall grass (" there, , here), the indoor wall (% there, W here), a loose rock (# there, o here) */
  const rows=(d.rows||KYROWS[id]).map(r=>{r=r.replace(/"/g,',').replace(/%/g,'W');return inside?r:r.replace(/#/g,'o')});
  const m={name:{m:d.name,es:d.g&&d.g.es,en:d.g&&d.g.en},rows,floor:d.floor||'.',song:d.song,pal:d.pal,tree:d.trees,indoor:d.interior?1:0,
    edges:d.edges||{},doors:d.doors||{},signs:d.signs||{},chests:{},stairs:{},npcs:[],foes:[],things:[]};
  if(snow)Object.assign(m,{snow:1,variant:'pukem',sky:'nm1',weather:[['snow',3],['cloud',2]],battle:{bg:'k_snow_mount'}});
  for(const k in d.chests||{})m.chests[k]=KY_CHEST[d.chests[k]]||{};
  for(const e of d.ents||[]){
    if(e.kind==='enemy')m.foes.push({x:e.x,y:e.y,party:e.party,pic:e.party[0],wander:e.fixed?0:2,id:e.id,flag:e.flag,mini:e.mini,boss:e.boss,pre:e.pre,song:e.song,then:e.post});
    else{const n=Object.assign({},e,{name:'',pic:KY_PIC[e.look]||e.look});delete n.look;delete n.kind;delete n.flag;
      if(e.look==='dog'||e.look==='kallfutrewa')n.cycle=1;if(e.look==='kallfutrewa')n.glow='90,170,255';
      if(e.flag)n.show=()=>!flag(e.flag);m.npcs.push(n)}}
  if(d.stairs)rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='S'){
    if(MAPS[d.stairs.to]||KYROWS[d.stairs.to])m.stairs[x+','+y]=d.stairs;
    else m.things.push({x,y,draw(){},touch:()=>say(NM_PART2),act:()=>say(NM_PART2)})}});
  NB.addMaps({[id]:m})}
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
