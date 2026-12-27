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
     chests     {'x,y':{item:'id',n:1} | {gold:10} | {key:1} | {root:'id'} | {say:[lines]}}   (tile 'C')
     npcs       [{x,y,name,look|sheet,dir,path:[[x,y],...],wander:2,lines:[...] or talk(e),show:fn}]
     foes       [{x,y,party:['id',...],look|sheet,wander:3,boss:1,id:'key',show:fn}]   visible, fought on touch
     encounters {rate:.06,parties:[['id'],['id','id']],on:',.'}  random fights while walking those tiles
     onEnter()  runs when the map has loaded
   ============================================================ */
let CUR=null,M=null,grid=null,ents=[],BGL=null,FGL=null,ANIM=[];
const P={x:1,y:1,ox:1,oy:1,fx:1,fy:1,t:0,moving:false,dir:'down',spd:.125,bump:0};
const inB=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h;
const walkable=(x,y)=>{const t=tileAt(x,y);return !!(t&&t.walk)};
const entAt=(x,y,skip)=>ents.find(e=>e!==skip&&!e.gone&&((e.x===x&&e.y===y)||(e.moving&&e.ox===x&&e.oy===y)));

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
  (d.foes||[]).forEach((n,i)=>{const fid='foe:'+id+':'+(n.id||i);if((n.boss&&flag(fid))||(n.show&&!n.show()))return;
    ents.push(Object.assign({kind:'foe',dir:'down',wait:rnd(60),pi:0},n,{ox:n.x,oy:n.y,hx:n.x,hy:n.y,t:0,moving:false,fid,def:n}))});
  buildLayers();mode='map';fade=1;$('mbtn').style.display='block';
  if(d.song)playSong(d.song);
  if(d.name)showBanner(d.name.m||G(d.name),d.name.m?G(d.name):'');
  if(d.onEnter)d.onEnter();NB.emit('mapLoaded',id)}

function buildLayers(){
  const w=M.w*T,h=M.h*T;if(!BGL||BGL.width!==w||BGL.height!==h){BGL=mk(w,h)[0];FGL=mk(w,h)[0]}
  const g=BGL.getContext('2d'),f=FGL.getContext('2d');g.clearRect(0,0,w,h);f.clearRect(0,0,w,h);ANIM=[];
  const paint=(t,x,y)=>{if(!t)return;if(t.img&&NB.art.ready(t.img.src))g.drawImage(NB.art.img(t.img.src),t.img.sx||0,t.img.sy||0,T,T,x*T,y*T,T,T);else if(t.paint)t.paint(g,x*T,y*T,x,y)};
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const ch=grid[y][x],t=NB.tiles[ch]||NB.tiles['?'];
    if(ch!==M.floor&&t.under!==null){const u=NB.tiles[t.under||M.floor];if(u&&u.under)paint(NB.tiles[u.under],x,y);paint(u,x,y)}
    paint(t,x,y);if(t.anim)ANIM.push([x,y,t])}
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const t=NB.tiles[grid[y][x]];if(t&&t.top)t.top(f,x*T,y*T,x,y)}
  /* tile pictures that had not finished loading: paint again when they have */
  for(const k in NB.tiles){const t=NB.tiles[k];if(t.img&&!NB.art.ready(t.img.src)){const im=NB.art.img(t.img.src);if(!im._nb){im._nb=1;im.addEventListener('load',()=>{if(M)buildLayers()})}}}}
/* change one tile; keep=true makes the change permanent (saved) */
function changeTile(x,y,ch,keep){grid[y][x]=ch;if(keep)S.flags['t:'+CUR+':'+x+','+y]=ch;buildLayers()}

/* ---------- moving ---------- */
function tryMove(d){
  P.dir=d;const [dx,dy]=DV[d],nx=P.x+dx,ny=P.y+dy;
  if(!inB(nx,ny))return edge(d);
  const e=entAt(nx,ny);
  if(e){if(e.kind==='foe')engage(e);return}
  const t=tileAt(nx,ny);
  if(t.bump&&t.bump(nx,ny,dx,dy))return;
  P.bump=0;
  if(!t.walk)return;
  P.ox=P.x;P.oy=P.y;P.x=nx;P.y=ny;P.t=0;P.moving=true;P.spd=NB.emit('speed')||.125}
function edge(d){const E=M.edges&&M.edges[d];if(!E)return;
  if(E.req&&!flag(E.req)){if(!P.bump){P.bump=1;say(E.reqMsg)}return}
  loadMap(E.to,E.x===undefined?(d==='left'?NB.maps[E.to].rows[0].length-1:d==='right'?0:P.x):E.x,E.y===undefined?(d==='up'?NB.maps[E.to].rows.length-1:d==='down'?0:P.y):E.y)}
function onStep(){
  P.bump=0;if(NB.emit('step',P.x,P.y)===true)return;
  const t=tileAt(P.x,P.y);if(t.step){t.step(P.x,P.y);if(active||mode!=='map')return}
  const en=M.encounters;
  if(en&&(!en.on||en.on.indexOf(grid[P.y][P.x])>=0)&&Math.random()<en.rate&&!(S.safe>0))startBattle(en.parties[rnd(en.parties.length)],{})}
function interact(){
  const [dx,dy]=DV[P.dir],tx=P.x+dx,ty=P.y+dy,e=entAt(tx,ty);
  if(e){if(e.kind==='npc'){e.dir=OPP[P.dir];e.wait=Math.max(e.wait,90);sfx('ok');TALKER=e;if(e.talk)e.talk(e);else if(e.lines)say(typeof e.lines==='function'?e.lines(e):e.lines)}else engage(e);return}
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
  let lines;
  if(c.gold){S.gold+=c.gold;lines=[TL('gotGold',c.gold,NB.cfg.currency.m||G(NB.cfg.currency))]}
  else if(c.key){S.keys+=c.key;lines=[TL('key')]}
  else if(c.root){if(S.roots.indexOf(c.root)<0)S.roots.push(c.root);const r=NB.roots[c.root];lines=[L('',r.m,...NB.cfg.langs.map(l=>(NB.strings.gotRoot[l]||'')+' '+(r[l]||'')))]}
  else if(c.item){giveItem(c.item,c.n||1);const it=NB.items[c.item]||{};lines=[L('',it.m||c.item,...NB.cfg.langs.map(l=>(NB.strings.gotItem[l]||'')+' '+(it[l]||'')))]}
  else lines=[TL('chestEmpty')];
  persist();say((c.say||[]).concat(lines),c.then)}
function savePoint(){S.hp=NB.stat.maxHP();S.save={map:CUR,x:P.x,y:P.y};sfx('heal');persist();if(NB.emit('rest')!==true)say(TL('saved'))}
function engage(e){startBattle(e.party,{ent:e,boss:!!e.boss})}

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
    if(!inB(nx,ny)||!walkable(nx,ny)||entAt(nx,ny,e)||(e.wander&&(Math.abs(nx-e.hx)>e.wander||Math.abs(ny-e.hy)>e.wander))){if(e.path)e.wait=20;continue}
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
  c.fillStyle='#000';c.fillRect(0,0,LW,LH);c.drawImage(BGL,ox,oy);
  for(const [x,y,t] of ANIM){const px=x*T+ox,py=y*T+oy;if(px>-T&&py>-T&&px<LW&&py<LH)t.anim(c,px,py,frame,x,y)}
  const list=ents.filter(e=>!e.gone).map(e=>({e,fx:e.moving?e.ox+(e.x-e.ox)*e.t:e.x,fy:e.moving?e.oy+(e.y-e.oy)*e.t:e.y}));
  list.push({e:{look:NB.cfg.heroes[S.hero].look,sheet:NB.cfg.heroes[S.hero].sheet,dir:P.pull?P.dir:P.dir,moving:P.moving},fx:P.fx,fy:P.fy});
  list.sort((a,b)=>a.fy-b.fy);
  for(const o of list){if(o.e.draw)o.e.draw(c,o.fx*T+ox,o.fy*T+oy,o.e);else drawActor(c,o.e,o.fx*T+ox,o.fy*T+oy)}
  c.drawImage(FGL,ox,oy);
  NB.emit('mapDraw',c,ox,oy);drawHUD(c)}
function drawHUD(c){
  const q=NB.cfg.hpPerHeart,n=Math.ceil(NB.stat.maxHP()/q);
  for(let i=0;i<n;i++){const v=clamp(S.hp-i*q,0,q)/q,x=6+(i%12)*10,y=6+Math.floor(i/12)*10;
    c.fillStyle='#000';c.fillRect(x,y+1,9,6);c.fillRect(x+1,y,3,8);c.fillRect(x+5,y,3,8);c.fillRect(x+2,y+7,5,1);c.fillRect(x+3,y+8,3,1);
    c.fillStyle='#4a2030';c.fillRect(x+1,y+1,7,5);c.fillRect(x+2,y+6,5,1);c.fillRect(x+3,y+7,3,1);
    if(v>0){c.fillStyle='#e83848';const w=Math.round(7*v);c.fillRect(x+1,y+1,w,5);c.fillRect(x+2,y+6,Math.max(0,Math.min(5,w-1)),1);c.fillRect(x+3,y+7,Math.max(0,Math.min(3,w-2)),1);c.fillStyle='#ff9aa8';c.fillRect(x+2,y+2,1,1)}}
  c.font='bold 8px ui-monospace,Menlo,monospace';c.textBaseline='top';const txt=(NB.cfg.currency.m||G(NB.cfg.currency))+' '+S.gold+(S.keys?'  🗝'+S.keys:'');
  c.fillStyle='#000';c.fillText(txt,7,8+Math.ceil(n/12)*10+1);c.fillStyle='#ffe48a';c.fillText(txt,6,8+Math.ceil(n/12)*10)}
