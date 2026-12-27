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
  $('bCont').style.display=loadSave(SLOT)?'':'none';$('bLang').style.display=c.langs.length>1?'':'none';
  const hr=$('tHeroes');hr.innerHTML='';const ids=Object.keys(c.heroes);
  if(ids.length>1)for(const id of ids){const b=document.createElement('button');b.className='opt hero'+(id===HERO?' sel':'');
    const cvs=document.createElement('canvas');cvs.width=16;cvs.height=24;const g=cvs.getContext('2d');g.imageSmoothingEnabled=false;
    const he={look:c.heroes[id].look,sheet:c.heroes[id].sheet,dir:'down',moving:id===HERO};b._draw=()=>{g.clearRect(0,0,16,24);drawActor(g,he,0,8)};b._draw();
    const s=document.createElement('span');s.className='om';s.textContent=c.heroes[id].name;b.appendChild(cvs);b.appendChild(s);
    b.onclick=()=>{HERO=id;sfx('move');titleSetup()};hr.appendChild(b)}}
function toTitle(){mode='title';active=null;dlg.style.display='none';menu.style.display='none';$('mbtn').style.display='none';$('title').style.display='flex';titleSetup();if(NB.cfg.titleSong)playSong(NB.cfg.titleSong)}
function startGame(s){S=s;LANG=S.gloss||LANG;$('title').style.display='none';loadMap(S.map,S.x,S.y,S.dir);NB.emit(S.time?'continue':'newGame');persist()}
$('bNew').onclick=()=>{auInit();const go=()=>startGame(newState(HERO));
  if(!loadSave(SLOT))return go();
  $('title').style.display='none';choose(TL('tOver'),[{m:TX('no'),v:0},{m:TX('yes'),v:1}],v=>{if(v)go();else toTitle()},false,true)};
$('bCont').onclick=()=>{auInit();const s=loadSave(SLOT);if(s)startGame(s)};
$('bLang').onclick=()=>{const ls=NB.cfg.langs;LANG=ls[(ls.indexOf(LANG)+1)%ls.length];titleSetup()};
$('bMus').onclick=()=>{toggleMute();titleSetup()};
$('title').addEventListener('pointerdown',()=>{auInit();if(!AU.name&&NB.cfg.titleSong)playSong(NB.cfg.titleSong)});
function musLabel(){if(mode==='title')$('bMus').textContent=TX(AU.muted?'tMusOff':'tMusOn')}

function update(){
  frame++;if(fade>0)fade=Math.max(0,fade-.08);
  if(mode==='map')updateMap();else if(mode==='battle')updateBattle();else if(NB.scenes[mode]&&NB.scenes[mode].update)NB.scenes[mode].update();
  if(mode==='title'&&frame%8===0)document.querySelectorAll('#tHeroes .hero').forEach(b=>b._draw&&b._draw())}
function draw(){
  const c=lx;c.setTransform(1,0,0,1,0,0);
  if(mode==='map')drawMap(c);else if(mode==='battle'&&B)drawBattle(c);else if(NB.scenes[mode]&&NB.scenes[mode].draw)NB.scenes[mode].draw(c);
  else{c.fillStyle='#0d0b10';c.fillRect(0,0,LW,LH)}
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
  addEventListener('resize',fit);fit();toTitle();requestAnimationFrame(loop);NB.emit('ready')};
/* for tests: NB.manual=true stops the clock; NB.tick(n) then runs the game's logic n steps */
NB.tick=n=>{for(let i=0;i<(n||1);i++)update();draw()};
