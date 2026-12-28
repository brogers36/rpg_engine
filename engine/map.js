/* ============================================================
   NODNARB · map
   Loading a map, the player's movement, people and creatures on the map, blocks, chests, doors, the camera and
   the HUD. From the games' src/mapstate.js, maplogic.js and render.js, with the game content taken out.

   A map (NB.addMaps({id:{...}})):
     rows       ['....','.T..',...]  one character per tile (see tiles.js)
     name       {m:'',es:'',en:''}   shown on arrival          floor  the walkable tile under things (default '.')
     song       name of a registered song                      pal    colour overrides for the default tiles
     edges      {right:{to:'map2',x:1,y:9,req:'flag',reqMsg:[lines]}}   walking off that side
     doors      {'x,y':{to,x,y}}  (tile 'D')     stairs {'x,y':{to,x,y}}  (tile 'S')
     signs      {'x,y':[lines] or function}   (tile 'I')
     chests     {'x,y':{item:'id',n:1} | {gold:10} | {key:1} | {root:'id'} | {say:[lines]} | {run(){}}}   (tile 'C')
     npcs       [{x,y,name,look|sheet|pic,dir,path:[[x,y],...],wander:2,lines:[...] or talk(e),show:fn,
                  bub:['...'] (what floats over their head when the player is near), touch(e) (walked into)}]
     things     [{x,y,draw(c,px,py,e),act(e),touch(e),solid:false}]   anything with its own drawing (a ring of light, a door that speaks)
     foes       [{x,y,party:['id',...],look|sheet|pic,wander:3,boss:1,mini:1,id:'key',flag:'name',show:fn,
                  pre:[lines] (said before the fight), then() (after it is won), song:'name'}]   visible, fought on touch
     snow:1     the grass of this map is snow          variant:'pukem'   use art/land/<key>@pukem
     filter:'css filter'   a colour cast over the whole screen on this map (a place outside of time)
     noFollow:1  followers stay out of this map
     encounters {rate:.06,parties:[['id'],['id','id']],on:',.'}  random fights while walking those tiles
     onEnter()  runs when the map has loaded
   ============================================================ */
let CUR=null,M=null,grid=null,ents=[],BGL=null;
const P={x:1,y:1,ox:1,oy:1,fx:1,fy:1,t:0,moving:false,dir:'down',spd:.125,bump:0};
const inB=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h;
const walkable=(x,y)=>{const t=tileAt(x,y);return !!(t&&t.walk)};
let entAt=(x,y,skip)=>ents.find(e=>e!==skip&&!e.gone&&((e.x===x&&e.y===y)||(e.moving&&e.ox===x&&e.oy===y)));

function loadMap(id,x,y,dir){
  const d=NB.maps[id];if(!d){console.error('Nodnarb: no map "'+id+'"');return}
  CUR=id;M=d;M.h=d.rows.length;M.w=d.rows[0].length;M.floor=d.floor||'.';
  grid=d.rows.map(r=>r.split(''));
  /* what the player changed for good on this map (opened chests, unlocked doors, taken keys) */
  const pre='t:'+id+':';for(const k in S.flags)if(k.indexOf(pre)===0){const [tx,ty]=k.slice(pre.length).split(',').map(Number);if(inB(tx,ty))grid[ty][tx]=S.flags[k]}
  if(flag('gate:'+id))for(const r of grid)for(let i=0;i<r.length;i++)if(r[i]==='G')r[i]=M.floor;
  if(x!==undefined&&x!==null){P.x=x;P.y=y}
  P.ox=P.fx=P.x;P.oy=P.fy=P.y;P.t=0;P.moving=false;P.bump=0;if(dir)P.dir=dir;
  ents=[];
  (d.npcs||[]).forEach((n,i)=>{if(n.show&&!n.show())return;ents.push(Object.assign({kind:'npc',dir:'down',wait:rnd(60),pi:0},n,{ox:n.x,oy:n.y,hx:n.x,hy:n.y,t:0,moving:false,def:n}))});
  (d.things||[]).forEach(n=>{if(n.show&&!n.show())return;ents.push(Object.assign({kind:'thing',solid:true},n,{ox:n.x,oy:n.y,hx:n.x,hy:n.y,t:0,moving:false,wait:1e9,def:n}))});
  (d.foes||[]).forEach((n,i)=>{const fid=n.flag||('foe:'+id+':'+(n.id||i));if(((n.boss||n.mini||n.flag)&&flag(fid))||(n.show&&!n.show()))return;
    ents.push(Object.assign({kind:'foe',dir:'down',wait:rnd(60),pi:0},n,{ox:n.x,oy:n.y,hx:n.x,hy:n.y,t:0,moving:false,fid,def:n}))});
  buildGround();buildLayers();mode='map';fade=1;$('mbtn').style.display='block';cv.style.filter=d.filter||'';trailReset();
  if(d.song)playSong(d.song);
  if(d.name)showBanner(d.name.m||G(d.name),d.name.m?G(d.name):'');
  if(d.onEnter)d.onEnter();NB.emit('mapLoaded',id)}

/* the map's picture: the painted ground (ground.js, once per map), the flat things on it, and the list of
   things that stand up (trees, rukas, chests, blocks...), which are drawn in depth order with the people */
let PROPS=[];
/* the ground of a big map: draw the squares in view, and spend a little time painting (see ground.js) */
function drawSquares(c,ox,oy,wf){
  const nx=Math.ceil(M.w/CSZ),ny=Math.ceil(M.h/CSZ),a0=clamp(Math.floor(-ox/CPX),0,nx-1),a1=clamp(Math.floor((-ox+LW-1)/CPX),0,nx-1),b0=clamp(Math.floor(-oy/CPX),0,ny-1),b1=clamp(Math.floor((-oy+LH-1)/CPX),0,ny-1);
  const todo=[],pcx=(P.fx*T+8)/CPX-.5,pcy=(P.fy*T+8)/CPX-.5;
  for(let cy=b0;cy<=b1;cy++)for(let cx=a0;cx<=a1;cx++){const q=chunkAt(cx,cy);if(!q.flat)chunkFlat(q);q.seen=frame;
    c.drawImage(q.cv,q.x0+ox,q.y0+oy);if(wf&&q.w[wf-1])c.drawImage(q.w[wf-1],q.x0+ox,q.y0+oy);
    if(!q.fine)todo.push([Math.abs(cx-pcx)+Math.abs(cy-pcy),cx,cy])}
  for(let cy=Math.max(0,b0-1);cy<=Math.min(ny-1,b1+1);cy++)for(let cx=Math.max(0,a0-1);cx<=Math.min(nx-1,a1+1);cx++){if(cx>=a0&&cx<=a1&&cy>=b0&&cy<=b1)continue;
    const q=CHUNKS.get(cx+','+cy);if(q)q.seen=frame;if(!q||!q.fine)todo.push([100+Math.abs(cx-pcx)+Math.abs(cy-pcy),cx,cy])}
  if(todo.length){todo.sort((a,b)=>a[0]-b[0]);const until=performance.now()+(NB.manual?30:NB.cfg.paintMs||4);
    for(const t of todo){if(performance.now()>=until)break;chunkFine(chunkAt(t[1],t[2]),until)}}
  if(CHUNKS.size>110){const old=[...CHUNKS.entries()].sort((a,b)=>a[1].seen-b[1].seen);for(let i=0;i<old.length-90;i++)CHUNKS.delete(old[i][0])}}
/* what a tile paints flat on the ground */
function flatTile(g,t,x,y){if(!t)return;if(t.img&&NB.art.ready(t.img.src))g.drawImage(NB.art.img(t.img.src),t.img.sx||0,t.img.sy||0,T,T,x*T,y*T,T,T);else if(t.paint)t.paint(g,x*T,y*T,x,y)}
/* a square of a big map: its ground with the flat things of its tiles on top. The tiles one step outside it are painted
   too, since a shadow may reach over the edge */
let SHADE=[];
function chunkFlat(q){const c=q.cv.getContext('2d');c.clearRect(0,0,CPX,CPX);c.drawImage(q.gr,0,0);c.save();c.translate(-q.x0,-q.y0);
  for(let y=q.cy*CSZ-1;y<=q.cy*CSZ+CSZ;y++)for(let x=q.cx*CSZ-1;x<=q.cx*CSZ+CSZ;x++){if(!inB(x,y))continue;const t=NB.tiles[grid[y][x]]||NB.tiles['?'];if(t.under)flatTile(c,NB.tiles[t.under],x,y);flatTile(c,t,x,y)}
  c.fillStyle='rgba(0,10,20,.28)';for(const r of SHADE)if(r[0]<q.x0+CPX&&r[0]+r[2]>q.x0&&r[1]<q.y0+CPX&&r[1]+r[3]>q.y0)c.fillRect(r[0],r[1],r[2],r[3]);
  c.restore();q.flat=true}
function buildLayers(){
  const w=M.w*T,h=M.h*T,big=!!CHUNKS;let g=null;PROPS=[];SHADE=[];
  if(big){BGL=null;for(const q of CHUNKS.values())q.flat=false}
  else{if(!BGL||BGL.width!==w||BGL.height!==h)BGL=mk(w,h)[0];g=BGL.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(GROUND,0,0)}
  const flat=(t,x,y)=>{if(g)flatTile(g,t,x,y)};
  const seen={};
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const ch=grid[y][x],t=NB.tiles[ch]||NB.tiles['?'];
    if(t.under)flat(NB.tiles[t.under],x,y);
    flat(t,x,y);
    if(t.prop)PROPS.push({x,y,t,base:y*T+15});
    if(t.block&&!seen[x+','+y]){   // block(x,y,w,h): the whole rectangle of this letter is one object, standing on its bottom edge
      let bw=1,bh=1;while(inB(x+bw,y)&&grid[y][x+bw]===ch)bw++;while(inB(x,y+bh)&&grid[y+bh][x]===ch)bh++;
      for(let b=0;b<bh;b++)for(let a=0;a<bw;a++)seen[(x+a)+','+(y+b)]=1;
      const cb=t.block(x,y,bw,bh);if(cb)PROPS.push({cv:cb,px:x*T+bw*8-cb.width/2,py:(y+bh)*T-cb.height+(t.drop||0),base:(y+bh)*T-2})}
    if((ch==='R'||ch==='D')&&!seen[x+','+y]){   // a ruka: the whole block of R and D tiles is one building
      let bw=1,bh=1;const isR=(a,b)=>inB(a,b)&&(grid[b][a]==='R'||grid[b][a]==='D');
      while(isR(x+bw,y))bw++;while(isR(x,y+bh))bh++;
      for(let b=0;b<bh;b++)for(let a=0;a<bw;a++)seen[(x+a)+','+(y+b)]=1;
      const rk=rukaCanvas(bw,bh),pic=landPic('ruka_'+bw+'x'+bh,x,y);if(g){g.fillStyle='rgba(0,10,20,.28)';g.fillRect(x*T+2,(y+bh)*T-3,bw*T-2,4)}else SHADE.push([x*T+2,(y+bh)*T-3,bw*T-2,4]);
      PROPS.push({cv:pic||rk.cvs,px:x*T-rk.ox,py:y*T-rk.oy,base:(y+bh)*T-2,smoke:[x*T+rk.smoke[0],y*T+rk.smoke[1]],lit:!!(M.doors&&Object.keys(M.doors).some(k=>{const [dx,dy]=k.split(',').map(Number);return dx>=x&&dx<x+bw&&dy>=y&&dy<y+bh}))})}}
  for(const k in NB.tiles){const t=NB.tiles[k];if(t.img&&!NB.art.ready(t.img.src)){const im=NB.art.img(t.img.src);if(!im._nb){im._nb=1;im.addEventListener('load',()=>{if(M)buildLayers()})}}}}
/* change one tile; keep=true makes the change permanent (saved) */
function changeTile(x,y,ch,keep){grid[y][x]=ch;if(keep)S.flags['t:'+CUR+':'+x+','+y]=ch;buildLayers()}

/* ---------- moving ---------- */
function tryMove(d){
  P.dir=d;const [dx,dy]=DV[d],nx=P.x+dx,ny=P.y+dy;
  if(!inB(nx,ny))return edge(d);
  const e=entAt(nx,ny);
  if(e&&(e.solid!==false||e.touch)){if(e.kind==='foe')engage(e);else if(e.touch&&!P.bump){P.bump=1;e.touch(e)}if(e.solid!==false)return}
  const t=tileAt(nx,ny);
  if(t.bump&&t.bump(nx,ny,dx,dy))return;
  if(!t.walk&&!t.bump&&NB.enterDoor(nx,ny))return;
  P.bump=0;
  if(!t.walk)return;
  TRAIL.unshift([P.x,P.y]);TRAIL.length=Math.min(TRAIL.length,8);
  P.ox=P.x;P.oy=P.y;P.x=nx;P.y=ny;P.t=0;P.moving=true;P.spd=NB.emit('speed')||.125}
function edge(d){const E=M.edges&&M.edges[d];if(!E)return;
  if(E.req&&!flag(E.req)){if(!P.bump){P.bump=1;say(E.reqMsg)}return}
  loadMap(E.to,E.x===undefined?(d==='left'?NB.maps[E.to].rows[0].length-1:d==='right'?0:P.x):E.x,E.y===undefined?(d==='up'?NB.maps[E.to].rows.length-1:d==='down'?0:P.y):E.y)}
function onStep(){
  P.bump=0;if(NB.emit('step',P.x,P.y)===true)return;
  const t=tileAt(P.x,P.y);if(t.step){t.step(P.x,P.y);if(active||mode!=='map')return}
  if(t.slide){const [dx,dy]=DV[P.dir],nx=P.x+dx,ny=P.y+dy;   // ice: the step goes on, faster, until something is in the way
    if(inB(nx,ny)&&walkable(nx,ny)&&!entAt(nx,ny)){TRAIL.unshift([P.x,P.y]);TRAIL.length=Math.min(TRAIL.length,8);P.ox=P.x;P.oy=P.y;P.x=nx;P.y=ny;P.t=0;P.moving=true;P.spd=.3;return}}
  const en=M.encounters;
  if(en&&(!en.on||en.on.indexOf(grid[P.y][P.x])>=0)&&Math.random()<en.rate&&!(S.safe>0))startBattle(en.parties[rnd(en.parties.length)],{})}
function interact(){
  const [dx,dy]=DV[P.dir],tx=P.x+dx,ty=P.y+dy,e=entAt(tx,ty);
  if(e){if(e.kind==='npc'){if(!e.fixed)e.dir=OPP[P.dir];e.wait=Math.max(e.wait,90);sfx('ok');TALKER=e;if(e.talk)e.talk(e);else if(e.lines)say(typeof e.lines==='function'?e.lines(e):e.lines)}
    else if(e.kind==='thing'){if(e.act)e.act(e);else if(e.touch)e.touch(e)}else engage(e);return}
  const fo=followers().find((f,k)=>{const q=TRAIL[k]||[P.x,P.y];return q[0]===tx&&q[1]===ty});
  if(fo&&fo.def.talk){sfx('ok');return fo.def.talk()}
  if(!inB(tx,ty))return;const t=tileAt(tx,ty);if(t.act)t.act(tx,ty)}
function pushBlock(bx,by,dx,dy){
  const tx=bx+dx,ty=by+dy;if(!inB(tx,ty)||entAt(tx,ty))return;const t=grid[ty][tx];
  if(!(t===M.floor||t==='O'))return;
  grid[by][bx]=grid[by][bx]==='Q'?'O':M.floor;grid[ty][tx]=t==='O'?'Q':'B';sfx('drag');
  if(t==='O'){sfx('door');let left=0;for(const r of grid)for(const ch of r)if(ch==='O')left++;
    if(!left){setFlag('gate:'+CUR);for(const r of grid)for(let i=0;i<r.length;i++)if(r[i]==='G')r[i]=M.floor;sfx('lvl');persist();buildLayers();say(TL('gateOpen'));NB.emit('gateOpen',CUR);return}
    buildLayers();say(TL('plate'));return}
  buildLayers()}
/* pull a block toward you with A, when there is room behind you (so a puzzle can be undone in place) */
function pullBlock(bx,by){const [dx,dy]=DV[P.dir],px2=P.x-dx,py2=P.y-dy;
  if(!inB(px2,py2)||!walkable(px2,py2)||entAt(px2,py2)||grid[P.y][P.x]!==M.floor)return say(TL('blockHelp'));
  grid[by][bx]=M.floor;grid[P.y][P.x]='B';sfx('drag');buildLayers();
  P.ox=P.x;P.oy=P.y;P.x=px2;P.y=py2;P.t=0;P.moving=true;P.spd=.125;P.pull=1}
function openChest(x,y){const c=(M.chests&&M.chests[x+','+y])||{};changeTile(x,y,'c',true);sfx('pick');
  if(c.run){persist();return c.run()}   // a chest that does its own thing
  let lines;
  if(c.gold){S.gold+=c.gold;lines=[TL('gotGold',c.gold,NB.cfg.currency.m||G(NB.cfg.currency))]}
  else if(c.key){S.keys+=c.key;lines=[TL('key')]}
  else if(c.root){if(S.roots.indexOf(c.root)<0)S.roots.push(c.root);const r=NB.roots[c.root];lines=[L('',r.m,...NB.cfg.langs.map(l=>(NB.strings.gotRoot[l]||'')+' '+(r[l]||'')))]}
  else if(c.item){giveItem(c.item,c.n||1);const it=NB.items[c.item]||{};lines=[L('',it.m||c.item,...NB.cfg.langs.map(l=>(NB.strings.gotItem[l]||'')+' '+(it[l]||'')))]}
  else lines=[TL('chestEmpty')];
  persist();say((c.say||[]).concat(lines),c.then)}
function savePoint(){S.hp=NB.stat.maxHP();for(const q of S.party||[])q.hp=(NB.members[q.id]||{}).max||q.hp;S.save={map:CUR,x:P.x,y:P.y};sfx('heal');persist();if(NB.emit('rest')!==true)say(TL('saved'))}
function engage(e){const go=()=>startBattle(e.party,{ent:e,boss:!!(e.boss||e.mini),song:e.song,then:e.then});
  if(e.pre&&!e.preSeen){e.preSeen=1;return say(e.pre,go)}go()}
/* ---------- followers: those who walk behind the player, one step each (a dog, a companion) ----------
   NB.addFollowers({id:{pic|sheet|look|draw(c,px,py,e), talk(), glow:'r,g,b'}}); the ones in S.follow are with the player.
   They block nothing: the player can turn round and walk through them. */
NB.followers={};NB.addFollowers=o=>Object.assign(NB.followers,o);
let TRAIL=[];
function trailReset(){TRAIL=[];for(let i=0;i<8;i++)TRAIL.push([P.x,P.y])}
function followers(){if(!S||!M||M.noFollow)return[];const out=[];for(const id of S.follow||[]){const d=NB.followers[id];if(d)out.push({id,def:d})}return out}
function follow(id){S.follow=S.follow||[];if(S.follow.indexOf(id)<0)S.follow.push(id);persist()}
function unfollow(id){S.follow=(S.follow||[]).filter(q=>q!==id);persist()}

function stepEnts(){
  for(const e of ents){if(e.gone)continue;
    if(e.moving){e.t+=.06;if(e.t>=1){e.t=0;e.moving=false}continue}
    if(e.wait>0){e.wait--;continue}
    if(active)continue;
    let nx=e.x,ny=e.y,d=null;
    if(e.path&&e.path.length){const [tx,ty]=e.path[e.pi%e.path.length];
      if(e.x===tx&&e.y===ty){e.pi=(e.pi+1)%e.path.length;e.wait=e.pause===undefined?40:e.pause;continue}
      d=Math.abs(tx-e.x)>=Math.abs(ty-e.y)&&tx!==e.x?(tx>e.x?'right':'left'):(ty>e.y?'down':'up')}
    else if(e.wander){d=['up','down','left','right'][rnd(4)];e.wait=30+rnd(90)}
    else continue;
    nx=e.x+DV[d][0];ny=e.y+DV[d][1];e.dir=d;
    if(!inB(nx,ny)||!walkable(nx,ny)||tileAt(nx,ny).keepOff||entAt(nx,ny,e)||(e.wander&&(Math.abs(nx-e.hx)>e.wander||Math.abs(ny-e.hy)>e.wander))){if(e.path)e.wait=20;continue}
    if(nx===P.x&&ny===P.y){if(e.kind==='foe')engage(e);else e.wait=20;continue}
    e.ox=e.x;e.oy=e.y;e.x=nx;e.y=ny;e.t=0;e.moving=true}}
function updateMap(){
  S.time++;if(S.safe>0)S.safe--;
  if(P.moving){P.t+=P.spd;if(P.t>=1){P.t=0;P.moving=false;P.pull=0;P.fx=P.x;P.fy=P.y;onStep()}else{P.fx=P.ox+(P.x-P.ox)*P.t;P.fy=P.oy+(P.y-P.oy)*P.t}}
  if(!P.moving&&!active&&mode==='map'){const d=heldDir();if(d)tryMove(d)}
  stepEnts();NB.emit('mapUpdate')}

/* ---------- drawing ---------- */
let camX=0,camY=0;
function drawMap(c){
  const mw=M.w*T,mh=M.h*T;
  camX=mw<=LW?-(LW-mw)/2:clamp(P.fx*T+8-LW/2,0,mw-LW);camY=mh<=LH?-(LH-mh)/2:clamp(P.fy*T+8-LH/2,0,mh-LH);
  const ox=-Math.round(camX),oy=-Math.round(camY);
  c.fillStyle='#000';c.fillRect(0,0,LW,LH);
  const wf=Math.floor(frame/24)%3;
  if(CHUNKS)drawSquares(c,ox,oy,wf);
  else{c.drawImage(BGL,ox,oy);if(wf&&WATERF.length)c.drawImage(WATERF[wf-1],ox,oy)}   // moving water (water tiles only)
  if(NB.liveTiles){   // live(c,px,py,x,y): a tile that draws itself every frame, flat on the ground (embers, moving ink, a stone that lights up)
    const x0=Math.max(0,Math.floor(-ox/T)),x1=Math.min(M.w-1,Math.floor((LW-ox)/T)),y0=Math.max(0,Math.floor(-oy/T)-1),y1=Math.min(M.h-1,Math.floor((LH-oy)/T)+1);
    for(let y=y0;y<=y1;y++){const r=grid[y];for(let x=x0;x<=x1;x++){const t=NB.tiles[r[x]];if(t&&t.live)t.live(c,x*T+ox,y*T+oy,x,y)}}}
  const list=[];
  for(const e of ents){if(e.gone)continue;const fx=e.moving?e.ox+(e.x-e.ox)*e.t:e.x,fy=e.moving?e.oy+(e.y-e.oy)*e.t:e.y;list.push({e,px:fx*T+ox,py:fy*T+oy,base:fy*T+15})}
  const hd=NB.cfg.heroes[S.hero];list.push({e:{look:hd.look,sheet:hd.sheet,pic:hd.pic,dir:P.dir,moving:P.moving},px:P.fx*T+ox,py:P.fy*T+oy,base:P.fy*T+15.5});
  followers().forEach((f,k)=>{const to=TRAIL[k]||[P.x,P.y],fr=TRAIL[k+1]||to,t=P.moving?P.t:1,a=P.moving?fr:to,fx=a[0]+(to[0]-a[0])*t,fy=a[1]+(to[1]-a[1])*t,dx=to[0]-fr[0],dy=to[1]-fr[1];
    f.def._dir=dx||dy?(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')):(f.def._dir||P.dir);
    if(!P.moving&&to[0]===P.x&&to[1]===P.y)return;   // still standing on the player's own tile (just arrived): not drawn until there is room
    list.push({e:Object.assign({},f.def,{kind:'npc',dir:f.def._dir,moving:P.moving&&(dx||dy)}),px:fx*T+ox,py:fy*T+oy,base:fy*T+15.2})});
  for(const p of PROPS){const cvp=p.cv||p.t.prop(p.x,p.y,frame);if(!cvp)continue;
    const pic=cvp.im?cvp:null;if(pic&&!okIm(pic))continue;
    const w=pic?pic.im.naturalWidth*pic.k:cvp.width,h=pic?pic.im.naturalHeight*pic.k:cvp.height;
    const px=p.cv?p.px+ox:p.x*T+ox+8-w/2,py=p.cv?p.py+oy:p.y*T+oy+(p.t.pdy===undefined?16-h+(p.t.drop||0):p.t.pdy);
    if(px>LW||py>LH||px+w<0||py+h<0)continue;list.push({cv:pic?pic.im:cvp,px:Math.round(px*2)/2,py:Math.round(py*2)/2,w,h,base:p.base,smoke:p.smoke,ox,oy})}
  list.sort((a,b)=>a.base-b.base);
  for(const o of list){if(o.cv){c.drawImage(o.cv,o.px,o.py,o.w,o.h);if(o.smoke)smoke(c,o.smoke[0]+o.ox,o.smoke[1]+o.oy)}else if(o.e.draw)o.e.draw(c,o.px,o.py,o.e);
    else{if(o.e.glow){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(o.px+8,o.py+8,1,o.px+8,o.py+8,14);g.addColorStop(0,'rgba('+o.e.glow+',.18)');g.addColorStop(1,'rgba('+o.e.glow+',0)');c.fillStyle=g;c.fillRect(o.px-6,o.py-6,28,28);c.restore()}
      drawActor(c,o.e,o.px,o.py)}}
  /* what people say to themselves: a small bubble over anyone near enough who has one */
  if(!active)for(const e of ents){if(e.gone||!e.bub||Math.abs(e.x-P.x)+Math.abs(e.y-P.y)>5)continue;const ph=Math.floor((frame+e.hx*37+e.hy*91)/150);if((frame+e.hx*37+e.hy*91)%150>95)continue;
    const t=e.bub[ph%e.bub.length],fx=(e.moving?e.ox+(e.x-e.ox)*e.t:e.x)*T+ox+8,fy=(e.moving?e.oy+(e.y-e.oy)*e.t:e.y)*T+oy-20;c.font='bold 6px ui-monospace,Menlo,monospace';const w=Math.ceil(c.measureText(t).width)+6;
    c.fillStyle='#1a1648';c.fillRect(Math.round(fx-w/2)-1,fy-1,w+2,11);c.fillStyle='#f4ecd8';c.fillRect(Math.round(fx-w/2),fy,w,9);c.fillRect(Math.round(fx)-1,fy+9,3,2);c.fillStyle='#1a1648';c.textBaseline='top';c.fillText(t,Math.round(fx-w/2)+3,fy+2)}
  /* the player never disappears behind a tree crown or a roof: drawn once more, faintly, over everything */
  c.globalAlpha=.38;drawActor(c,{look:hd.look,sheet:hd.sheet,pic:hd.pic,dir:P.dir,moving:P.moving,ghost:1},P.fx*T+ox,P.fy*T+oy);c.globalAlpha=1;
  drawSky(c,ox,oy);
  NB.emit('mapDraw',c,ox,oy)}
/* smoke rising from a ruka's roof */
function smoke(c,x,y){for(let i=0;i<5;i++){const t=(frame/3+i*17)%60,a=.34*(1-t/60);if(a<=0)continue;c.fillStyle='rgba(226,226,236,'+a.toFixed(2)+')';const r=1+Math.floor(t/20);c.fillRect(Math.round(x+Math.sin((frame+i*40)/26)*(2+t/10))-r+1,Math.round(y-t*.42)-r,r*2,r*2)}}
function drawHUD(c){
  const q=NB.cfg.hpPerHeart,n=Math.ceil(NB.stat.maxHP()/q);
  for(let i=0;i<n;i++){const v=clamp(S.hp-i*q,0,q)/q,x=6+(i%12)*10,y=6+Math.floor(i/12)*10;
    c.fillStyle='#000';c.fillRect(x,y+1,9,6);c.fillRect(x+1,y,3,8);c.fillRect(x+5,y,3,8);c.fillRect(x+2,y+7,5,1);c.fillRect(x+3,y+8,3,1);
    c.fillStyle='#4a2030';c.fillRect(x+1,y+1,7,5);c.fillRect(x+2,y+6,5,1);c.fillRect(x+3,y+7,3,1);
    if(v>0){c.fillStyle='#e83848';const w=Math.round(7*v);c.fillRect(x+1,y+1,w,5);c.fillRect(x+2,y+6,Math.max(0,Math.min(5,w-1)),1);c.fillRect(x+3,y+7,Math.max(0,Math.min(3,w-2)),1);c.fillStyle='#ff9aa8';c.fillRect(x+2,y+2,1,1)}}
  c.font='bold 8px ui-monospace,Menlo,monospace';c.textBaseline='top';const txt=(NB.cfg.currency.m||G(NB.cfg.currency))+' '+S.gold+(S.keys?'  🗝'+S.keys:'');
  c.fillStyle='#000';c.fillText(txt,7,8+Math.ceil(n/12)*10+1);c.fillStyle='#ffe48a';c.fillText(txt,6,8+Math.ceil(n/12)*10)}
