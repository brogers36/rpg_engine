/* ============================================================
   NODNARB · main
   The title screen and the loop. The game's logic runs 60 times a second whatever the screen's refresh rate
   (the four games stepped once per screen refresh, so they ran fast on 120 Hz phones).
   ============================================================ */
let HERO=null;
function titleSetup(){
  const c=NB.cfg;HERO=HERO||Object.keys(c.heroes)[0];
  document.title=c.title+(window.NB_MASTER?' · MASTER':'');document.documentElement.lang=LANG;
  $('tName').textContent=c.title;$('tSub').textContent=G(c.subtitle);$('tNote').textContent=G(c.note);
  $('tVer').textContent='Nodnarb '+NB.version+' · '+(window.NB_BUILD||'dev');
  $('bNew').textContent=TX('tNew');$('bCont').textContent=TX('tCont');$('bLang').textContent=TX('tLang');$('bMus').textContent=TX(AU.muted?'tMusOff':'tMusOn');
  $('bCont').style.display=anySave()?'':'none';$('bLang').style.display=c.langs.length>1?'':'none';
  const hr=$('tHeroes');hr.innerHTML='';const ids=Object.keys(c.heroes);
  if(ids.length>1)for(const id of ids){const b=document.createElement('button');b.className='opt hero'+(id===HERO?' sel':'');
    const cvs=document.createElement('canvas');cvs.width=40;cvs.height=68;const g=cvs.getContext('2d');g.imageSmoothingEnabled=false;
    const he={look:c.heroes[id].look,sheet:c.heroes[id].sheet,pic:c.heroes[id].pic,dir:'down',moving:id===HERO};g.setTransform(2,0,0,2,0,0);b._draw=()=>{g.clearRect(0,0,20,34);drawActor(g,he,2,17)};b._draw();
    const s=document.createElement('span');s.className='om';s.textContent=c.heroes[id].name;b.appendChild(cvs);b.appendChild(s);
    b.onclick=()=>{HERO=id;sfx('move');titleSetup()};hr.appendChild(b)}}
function toTitle(){mode='title';active=null;dlg.style.display='none';menu.style.display='none';$('mbtn').style.display='none';banner.style.display='none';$('title').classList.remove('pick');$('title').style.display='flex';titleSetup();if(NB.cfg.titleSong)playSong(NB.cfg.titleSong)}
function startGame(s){S=s;LANG=S.gloss||LANG;$('title').classList.remove('pick');$('title').style.display='none';loadMap(S.map,S.x,S.y,S.dir);NB.emit(S.time?'continue':'newGame');persist()}
const anySave=()=>{for(let i=1;i<=(NB.cfg.slots||1);i++)if(loadSave(i))return true;return false};
$('bNew').onclick=()=>{auInit();const go=()=>startGame(newState(HERO)),n=NB.cfg.slots||1;
  const over=()=>choose(TL(n>1?'slotOver':'tOver'),[{m:TX('no'),v:0},{m:TX('yes'),v:1}],v=>{if(v)go();else toTitle()},false,true);
  $('title').classList.add('pick');
  if(n<=1){SLOT=1;return loadSave(1)?over():go()}
  slotMenu('new',sl=>{if(!sl)return toTitle();SLOT=sl;if(loadSave(sl))over();else go()})};
$('bCont').onclick=()=>{auInit();const n=NB.cfg.slots||1,have=[];for(let i=1;i<=n;i++)if(loadSave(i))have.push(i);
  if(have.length===1){SLOT=have[0];return startGame(loadSave(SLOT))}
  $('title').classList.add('pick');slotMenu('load',sl=>{if(!sl)return toTitle();SLOT=sl;startGame(loadSave(sl))})};
$('bLang').onclick=()=>{const ls=NB.cfg.langs;LANG=ls[(ls.indexOf(LANG)+1)%ls.length];titleSetup()};
$('bMus').onclick=()=>{toggleMute();titleSetup()};
$('title').addEventListener('pointerdown',()=>{auInit();if(!AU.name&&NB.cfg.titleSong)playSong(NB.cfg.titleSong)});
function musLabel(){if(mode==='title')$('bMus').textContent=TX(AU.muted?'tMusOff':'tMusOn')}

/* an overlay: something drawn over the whole screen for a while, during which nothing else moves (a fall through time,
   a flash of memory). NB.overlay({n:frames, draw(c,t,n), skip:true}, then) */
let OVL=null;
NB.overlay=(o,done)=>{const prev=active;OVL={o,t:0,done,prev};active={kind:'overlay',a(){if(o.skip&&OVL&&OVL.t>20)OVL.t=o.n},b(){this.a()}}};
function update(){
  frame++;if(fade>0)fade=Math.max(0,fade-.08);
  if(OVL){OVL.t++;if(OVL.t>=OVL.o.n){const q=OVL;OVL=null;active=null;if(q.done)q.done()}return}
  if(mode==='map')updateMap();else if(mode==='battle')updateBattle();else if(NB.scenes[mode]&&NB.scenes[mode].update)NB.scenes[mode].update();
  if(mode==='title'&&frame%8===0)document.querySelectorAll('#tHeroes .hero').forEach(b=>b._draw&&b._draw())}
/* HD: with cfg.hd:2 the frame is drawn at twice the resolution under a 2x transform, so every coordinate stays in
   game pixels and the engine's own art looks the same, while pictures from the pack that carry twice the detail
   (a sheet with scale:.5) show it. This is the games' 2x overworld (src/kuyhd.js), for every scene. */
function setHD(k){k=k===2?2:1;if(k!==HDK||LO.width!==LW*k){HDK=k;LO.width=LW*k;LO.height=LH*k;lx.imageSmoothingEnabled=false;upKfit()}}
let VIG=null;
function vignette(c){if(!VIG||VIG.width!==LW){VIG=mk(LW,LH)[0];const g=VIG.getContext('2d'),gr=g.createRadialGradient(LW/2,LH/2,LH*.42,LW/2,LH/2,LW*.72);
    gr.addColorStop(0,'rgba(0,0,16,0)');gr.addColorStop(1,'rgba(0,0,16,.34)');g.fillStyle=gr;g.fillRect(0,0,LW,LH)}c.drawImage(VIG,0,0)}
function draw(){
  const c=lx;setHD(NB.cfg.hd||1);c.setTransform(HDK,0,0,HDK,0,0);c.imageSmoothingEnabled=false;
  if(mode==='map'){drawMap(c);if(NB.cfg.vignette!==false)vignette(c);drawHUD(c)}
  else if(mode==='battle'&&B){drawBattle(c);if(NB.cfg.vignette!==false)vignette(c);drawHUD(c)}
  else if(NB.scenes[mode]&&NB.scenes[mode].draw)NB.scenes[mode].draw(c);
  else{c.fillStyle='#0d0b10';c.fillRect(0,0,LW,LH)}
  if(OVL)OVL.o.draw(c,OVL.t,OVL.o.n);
  if(fade>0){c.fillStyle='rgba(0,0,0,'+fade.toFixed(2)+')';c.fillRect(0,0,LW,LH)}
  present()}
let _last=0,_acc=0;const STEP=1000/60;
function loop(t){
  if(!_last)_last=t;_acc+=Math.min(100,t-_last);_last=t;
  let n=0;if(NB.manual)_acc=0;while(_acc>=STEP&&n<5){update();_acc-=STEP;n++}if(n===5)_acc=0;
  draw();requestAnimationFrame(loop)}
/* NB.start() is the last line of a built game (engine/boot.js) */
NB.start=()=>{
  if(!NB.cfg)throw new Error('Nodnarb: the game pack did not call NB.game({...})');
  if(!NB.cfg.start.map||!NB.maps[NB.cfg.start.map])throw new Error('Nodnarb: cfg.start.map is not a registered map');
  /* check the pack before the player finds out: rows of one length, known letters, exits that lead somewhere */
  const bad=[];for(const id in NB.maps){const m=NB.maps[id],w=m.rows[0].length;
    m.rows.forEach((r,y)=>{if(r.length!==w)bad.push(id+': row '+y+' is '+r.length+' wide, not '+w);for(const ch of r)if(!NB.tiles[ch]&&bad.length<20)bad.push(id+': row '+y+' has the unknown letter "'+ch+'"')});
    const to=[];for(const k of ['edges','doors','stairs'])for(const q in m[k]||{})to.push(m[k][q].to);
    for(const t of to)if(!NB.maps[t])bad.push(id+': an exit leads to "'+t+'", which is not a map');
    for(const f of m.foes||[])for(const q of f.party)if(!NB.foes[q])bad.push(id+': unknown foe "'+q+'"');
    for(const q of ((m.encounters||{}).parties||[]).flat())if(!NB.foes[q])bad.push(id+': unknown foe "'+q+'"')}
  if(bad.length){const msg='Nodnarb: the game pack has mistakes:\n'+bad.join('\n');console.error(msg);$('tNote').textContent=msg;$('tNote').style.whiteSpace='pre-wrap';$('tNote').style.color='#ff9a8a'}
  addEventListener('resize',fit);fit();toTitle();requestAnimationFrame(loop);NB.emit('ready')};
/* for tests: NB.manual=true stops the clock; NB.tick(n) then runs the game's logic n steps */
NB.tick=n=>{for(let i=0;i<(n||1);i++)update();draw()};
