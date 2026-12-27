/* ============================================================
   NODNARB · battle
   The battle screen and its turn loop. What a turn IS belongs to a rule set, because each game fights its own
   way (Kewün builds commands from verb roots; Petu uses words of power and never strikes anyone). The engine
   gives the stage, the foes, the bars, the timing, the rewards and the way back to the map; a rule set gives:
     NB.rules('name',{
       intro(B,done)            optional: before the first turn
       playerTurn(B,done)       show menus (choose/say), change B, then call done()
       foeTurn(B,foe,done)      optional: what one foe does (default: it attacks)
       won(B) / lost(B)         optional: extra lines or effects
     })
   A game picks its rule set with cfg.rules, a map or a single fight can override it (opts.rules).
   A foe (NB.addFoes({id:{...}})): {m:'name',es,en,hp,atk,def,xp,gold,color,size,sheet|draw(c,x,y,f,foe),fly:1}
   ============================================================ */
let B=null;
function startBattle(party,opts){
  opts=opts||{};if(mode==='battle')return;
  const n=party.length;
  B={opts,foes:party.map((id,i)=>{const d=NB.foes[id];if(!d)throw new Error('Nodnarb: no foe "'+id+'"');
      return{id,def:d,hp:d.hp,max:d.hp,st:{},flash:0,shake:0,dead:false,i,x:0,y:0}}),
    rules:NB.rulesets[opts.rules||(M&&M.rules)||NB.cfg.rules],t:0,timers:[],floats:[],heroShake:0,heroFlash:0,over:false,turn:0,prevSong:AU.name,
    alive(){return this.foes.filter(f=>!f.dead)},
    wait(fr,cb){this.timers.push([this.t+fr,cb])},
    msg(lines,cb){say(lines,cb)},
    float(x,y,txt,col){this.floats.push({x,y,txt:String(txt),col:col||'#fff',t:0})},
    hitFoe(f,d){d=Math.max(0,Math.round(d));f.hp=Math.max(0,f.hp-d);f.flash=14;f.shake=10;this.float(f.x,f.y-(f.def.size||28),d,'#ffe48a');sfx('hit');if(f.hp<=0){f.dead=true;f.fade=30}},
    hitHero(d){d=Math.max(0,Math.round(d));S.hp=Math.max(0,S.hp-d);this.heroShake=10;this.heroFlash=14;this.float(this.hx,this.hy-30,d,'#ff8a8a');sfx('hurt')},
    healHero(d){S.hp=Math.min(NB.stat.maxHP(),S.hp+d);this.float(this.hx,this.hy-30,'+'+d,'#a0f0b8');sfx('heal')}};
  if(!B.rules)throw new Error('Nodnarb: no battle rules "'+(opts.rules||NB.cfg.rules)+'"');
  for(const k in held)held[k]=0;
  mode='battle';fade=1;$('mbtn').style.display='none';banner.style.display='none';sfx('enc');
  playSong(opts.song||(opts.boss&&NB.cfg.bossSong)||(M&&M.battleSong)||NB.cfg.battleSong||AU.name);
  NB.emit('battleStart',B);
  const go=()=>B.rules.intro?B.rules.intro(B,playerTurn):playerTurn();
  B.wait(40,go)}
function playerTurn(){if(battleEnd())return;B.turn++;B.phase='player';B.rules.playerTurn(B,()=>B.wait(26,foesTurn))}
function foesTurn(){
  if(battleEnd())return;B.phase='foes';const q=B.alive();
  const next=()=>{if(battleEnd())return;const f=q.shift();if(!f)return B.wait(10,playerTurn);if(f.dead)return next();
    if(f.st.sleep>0){f.st.sleep--;B.float(f.x,f.y-(f.def.size||28),'z z',"#a8c8f8");return B.wait(30,next)}
    if(B.rules.foeTurn)B.rules.foeTurn(B,f,()=>B.wait(24,next));else{foeAttack(f);B.wait(40,next)}};
  next()}
function foeAttack(f){let a=f.def.atk||3;if(f.st.weak>0){f.st.weak--;a=Math.ceil(a/2)}
  f.lunge=12;B.hitHero(Math.max(1,a+rnd(2)-NB.stat.def()-(B.guard?2:0)))}
function battleEnd(){
  if(!B||B.over)return true;
  if(S.hp<=0){B.over=true;B.wait(40,()=>{if(B.rules.lost)B.rules.lost(B);const after=()=>{endBattle();if(NB.emit('defeat')!==true)defeat()};say(TL('lose'),after)});return true}
  if(!B.alive().length){B.over=true;B.wait(45,()=>{
      let xp=0,gold=0;for(const f of B.foes)if(!f.fled){xp+=f.def.xp||0;gold+=f.def.gold||0}
      S.gold+=gold;const up=gainXP(xp);sfx(up?'lvl':'ok');
      const lines=[TL('win',xp,gold,NB.cfg.currency.m||G(NB.cfg.currency))];if(up)lines.push(TL('lvl',S.lvl));
      if(B.rules.won){const more=B.rules.won(B);if(more)lines.push(...more)}
      say(lines,()=>{const e=B.opts.ent;if(e){e.gone=true;if(e.boss)setFlag(e.fid)}const o=B.opts;endBattle();persist();NB.emit('battleWon',o);if(o.then)o.then()})});return true}
  return false}
function runAway(){B.over=true;sfx('door');say(TL('ran'),()=>{const e=B.opts.ent;if(e){e.wait=180}endBattle();S.safe=120})}
function endBattle(){const s=B.prevSong;B=null;mode='map';fade=1;$('mbtn').style.display='block';menu.style.display='none';if(M&&M.song)playSong(M.song);else if(s)playSong(s)}
function defeat(){S.hp=NB.stat.maxHP();loadMap(S.save.map,S.save.x,S.save.y);persist();say(TL('wake'))}

function updateBattle(){
  B.t++;
  for(let i=B.timers.length-1;i>=0;i--)if(B.timers[i][0]<=B.t){const cb=B.timers[i][1];B.timers.splice(i,1);cb();if(!B)return}
  for(const f of B.foes){if(f.flash>0)f.flash--;if(f.shake>0)f.shake--;if(f.lunge>0)f.lunge--;if(f.dead&&f.fade>0)f.fade--}
  if(B.heroShake>0)B.heroShake--;if(B.heroFlash>0)B.heroFlash--;
  for(const fl of B.floats)fl.t++;B.floats=B.floats.filter(fl=>fl.t<50)}
function drawBattle(c){
  const gy=118;
  if(!(NB.cfg.battleBg&&NB.cfg.battleBg(c,B,gy)===true)){
    const bg=M&&M.battle&&M.battle.bg&&NB.art.file('art/bg/'+M.battle.bg);
    if(bg&&okIm(bg)){const iw=bg.im.naturalWidth,ih=bg.im.naturalHeight,sw=Math.min(iw,LW*ih/LH);c.drawImage(bg.im,(iw-sw)/2,0,sw,ih,0,0,LW,LH)}   // a painted backdrop, cut to the screen's width
    else c.drawImage(battleBackdrop(gy),0,0)}
  /* stage positions: foes on the left, the hero on the right */
  const n=B.foes.length;
  B.foes.forEach((f,i)=>{f.x=Math.round(LW*.14+(i%3)*(LW*.17)+(Math.floor(i/3)*18));f.y=gy+8+(i%3)*7+Math.floor(i/3)*14+(i%2?5:0)});
  B.hx=Math.round(LW*.8);B.hy=gy+18;
  const order=B.foes.slice().sort((a,b)=>a.y-b.y);
  for(const f of order){if(f.dead&&!(f.fade>0))continue;
    const sx=(f.shake>0?(f.shake%4<2?2:-2):0)+(f.lunge>0?Math.round(Math.sin(f.lunge/12*Math.PI)*14):0),bob=f.def.fly?Math.round(Math.sin((B.t+f.i*20)/14)*3)-10:0;
    c.save();if(f.dead)c.globalAlpha=f.fade/30;
    c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(f.x,f.y,(f.def.size||28)*.45,4,0,0,6.283);c.fill();
    drawFoe(c,f,f.x+sx,f.y+bob);c.restore();
    if(!f.dead){const w=28,hp=f.hp/f.max;c.fillStyle='#000';c.fillRect(f.x-w/2-1,f.y+6,w+2,4);c.fillStyle='#4a2030';c.fillRect(f.x-w/2,f.y+7,w,2);c.fillStyle=hp>.5?'#58d868':hp>.25?'#f8d848':'#e83848';c.fillRect(f.x-w/2,f.y+7,Math.round(w*hp),2);
      if(B.target===f&&frame%20<12){c.fillStyle='#ffe48a';c.fillRect(f.x-2,f.y-(f.def.size||28)-12+bob,4,4);c.fillRect(f.x-1,f.y-(f.def.size||28)-8+bob,2,2)}}}
  const hs=B.heroShake>0?(B.heroShake%4<2?2:-2):0,hd=NB.cfg.heroes[S.hero],hset=hd.pic&&NB.art.set('people',hd.pic);
  if(!(B.heroFlash>0&&B.heroFlash%4<2)){
    ell(c,B.hx+hs,B.hy,13,3.6,'rgba(0,10,20,.32)');
    const bf=hset&&hset.battle&&hset.battle[Math.floor(B.t/12)%hset.battle.length];
    if(okIm(bf))drawFrame(c,bf,false,B.hx+hs,B.hy+1);                                    // the hero's own battle pose
    else{const he={look:hd.look,sheet:hd.sheet,pic:hd.pic,dir:'left',moving:false,ghost:1};c.save();c.translate(B.hx+hs,B.hy);c.scale(2,2);drawActor(c,he,-8,-16);c.restore()}}
  if(M&&!M.indoor){const w=wxNow();if(w&&w!=='sun')drawWeather(c,w,0,0,LW,LH)}
  c.font='bold 8px ui-monospace,Menlo,monospace';c.textAlign='center';c.textBaseline='alphabetic';
  /* names: repeats of the same foe share one label with ×2/×3, as in the games */
  const seen={};for(const f of B.alive()){(seen[f.id]=seen[f.id]||[]).push(f)}
  let ly=12;for(const id in seen){const l=seen[id],nm=(l[0].def.m||G(l[0].def))+(l.length>1?' ×'+l.length:'');c.fillStyle='#000';c.fillText(nm,LW*.3+1,ly+1);c.fillStyle='#fff';c.fillText(nm,LW*.3,ly);ly+=10}
  for(const fl of B.floats){const y=fl.y-fl.t*.5;c.globalAlpha=fl.t>35?(50-fl.t)/15:1;c.fillStyle='#000';c.fillText(fl.txt,fl.x+1,y+1);c.fillStyle=fl.col;c.fillText(fl.txt,fl.x,y)}
  c.globalAlpha=1;c.textAlign='left';
  NB.emit('battleDraw',c,B)}
function drawFoe(c,f,x,y){
  const d=f.def,sz=d.size||28,white=f.flash>0&&f.flash%4<2;
  if(d.draw){d.draw(c,x,y,B.t,f);return}
  const set=d.pic&&NB.art.set('foes',d.pic);
  if(set&&set.battle){const fr=set.battle[Math.floor((B.t+f.i*7)/14)%set.battle.length]||set.battle[0];
    if(okIm(fr)){const k=sz/(fr.im.naturalHeight*fr.k),w=fr.im.naturalWidth*fr.k*k,X=Math.round(x-w/2),Y=Math.round(y-sz+2);   // drawn sz pixels high, feet on the ground
      c.drawImage(white?whiteOf(fr.im):fr.im,X,Y,w,sz);return}}
  if(d.sheet&&NB.art.sheets[d.sheet]&&NB.art.ready(NB.art.sheets[d.sheet].src)){const sh=NB.art.sheets[d.sheet],im=NB.art.img(sh.src),fr=Math.floor(B.t/10)%sh.frames,w=sh.fw*sh.scale,h=sh.fh*sh.scale;
    if(!white)c.drawImage(im,fr*sh.fw,0,sh.fw,sh.fh,Math.round(x-w/2),Math.round(y-h),w,h);return}
  /* no art: the engine's shadow creature in the foe's colour, so a game can be played before it is drawn */
  const cv2=foeCanvas(d.color||'#5a3a7a',sz,d.eye,Math.floor((B.t+f.i*9)/14)%2,white);c.drawImage(cv2,Math.round(x-sz/2),Math.round(y-sz))}
/* the backdrop when the pack paints none: painted once per map and screen width, from the map's palette.
   Outdoors: a dithered sky with clouds, far hills, a line of the map's trees, grass. Indoors or underground
   (a map whose floor is slab floor): a rock wall and the slab floor. A map can set battle:{sky:[top,bottom]}. */
function battleBackdrop(gy){
  const key='bb'+CUR+LW;if(PCACHE[key])return PCACHE[key];
  for(const k in PCACHE)if(k.indexOf('bb')===0)delete PCACHE[k];
  applyPal(M);const [cv2,c]=mk(LW,LH),id=c.createImageData(LW,LH),d=id.data,inside=(NB.tiles[M.floor]||{}).g==='f'||M.indoor;
  const sk=((M.battle||{}).sky||['#3a56a8','#a8c4ec']).map(hexRGB),hill=lerp3(PL.G1,sk[1],.55),hill2=lerp3(PL.G0,sk[1],.35);
  for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){let col;
    if(inside){
      if(y<gy){const n=vnoise(x,y,11,51)*.6+vnoise(x,y,4,52)*.4,k=.45+.55*y/gy;col=ditherRamp([PL.C0,PL.C1,lerp3(PL.C1,PL.C2,.5),PL.C2],n*k,x,y);
        if(h2(x>>3,y>>3,55)<.25){const u=x&7,v=y&7;if(u===v)col=PL.C0}if(y>gy-3)col=PL.C0}
      else{const yy=Math.floor((y-gy)*1.6),u=(x+((yy>>4)%2)*8)%16,v=yy%16;col=(u===15||v===15)?PL.C1:(u===0||v===0)?PL.C3:(h2((x+((yy>>4)%2)*8)>>4,yy>>4,4)<.25?PL.CD:PL.C2);
        if(y<gy+6)col=lerp3(col,[8,5,4],(gy+6-y)/6*.5)}}
    else if(y<gy){
      const h1=gy-18-vnoise(x,0,46,7)*30-vnoise(x,0,13,8)*7,h2b=gy-8-vnoise(x,3,30,9)*18-vnoise(x,3,9,10)*4;
      if(y>h2b)col=ditherRamp([hill2,lerp3(hill2,PL.G0,.5)],(y-h2b)/20,x,y);
      else if(y>h1)col=ditherRamp([hill,lerp3(hill,hill2,.6)],(y-h1)/30,x,y);
      else{col=ditherRamp([sk[0],lerp3(sk[0],sk[1],.33),lerp3(sk[0],sk[1],.66),sk[1]],y/gy,x,y);
        const cl=vnoise(x,y*2.6,34,61)*.65+vnoise(x,y*2.6,11,62)*.35;if(cl>.6&&y<gy*.62)col=lerp3(col,[255,255,255],cl>.68?.8:((x+y)&1)?.6:.3)}}
    else{const g2=ctGrass(x,y+900),k=1-.16*(y-gy)/(LH-gy);col=[g2[0]*k,g2[1]*k,g2[2]*k];if(y<gy+2)col=lerp3(col,PL.G0,.6)}
    const i=(y*LW+x)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255}
  c.putImageData(id,0,0);
  if(!inside)for(let x=-6;x<LW+20;x+=17+Math.floor(h2(x,1,70)*9)){const t=treeCanvas(Math.floor(h2(x,2,71)*3),M.tree||'lafken');c.drawImage(t,x-t.width/2,gy+3-t.height+Math.floor(h2(x,3,72)*4))}
  return PCACHE[key]=cv2}
