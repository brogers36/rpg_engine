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
  B={opts,foes:party.map((id,i)=>{const d=NB.foes[id];if(!d)throw new Error('Nodnarb: no foe "'+id+'"');
      return{id,def:d,hp:d.hp,max:d.hp,st:{},flash:0,shake:0,dead:false,i,x:0,y:0,ox:0,oy:0,alpha:1,sq:1}}),
    rules:NB.rulesets[opts.rules||(M&&M.rules)||NB.cfg.rules],t:0,timers:[],floats:[],fx:[],tw:[],quake:0,over:false,turn:0,prevSong:AU.name,
    hero:{pose:'idle',poseT:0,ox:0,oy:0,flash:0,alpha:1},
    alive(){return this.foes.filter(f=>!f.dead)},
    wait(fr,cb){this.timers.push([this.t+fr,cb])},
    /* wait until every animation in flight has ended (a foe leaving, a word in the air), then a little more */
    settle(fr,cb){const chk=()=>{if(this.fx.some(e=>e.hold)||this.tw.length||this.foes.some(f=>f.dying))this.wait(4,chk);else this.wait(fr,cb)};chk()},
    msg(lines,cb){say(lines,cb)},
    float(x,y,txt,col){this.floats.push({x,y,txt:String(txt),col:col||'#fff',t:0,vy:-2.2,vx:(Math.random()-.5)*.8})},
    /* move a value over some frames: B.tween(foe,'ox',-40,12,'out',then) */
    tween(o,k,to,fr,ease,cb){this.tw.push({o,k,a:o[k],b:to,t:0,n:Math.max(1,fr),ease:ease||'io',cb})},
    hitFoe(f,d){d=Math.max(0,Math.round(d));f.hp=Math.max(0,f.hp-d);f.flash=14;f.shake=10;this.float(f.x,f.y-(f.def.size||28),d,'#ffe48a');sfx('hit');
      f.ox=-5;this.tween(f,'ox',0,10,'out');hitSparks(this,f.x,f.y-(f.def.size||28)/2,'#fff0b0',8);if(d>=f.max*.3)this.quake=10;
      if(f.hp<=0)foeDefeat(this,f)},
    hitHero(d){d=Math.max(0,Math.round(d));S.hp=Math.max(0,S.hp-d);const h=this.hero;h.flash=14;h.pose='hurt';h.poseT=26;h.ox=6;this.tween(h,'ox',0,14,'out');
      this.float(this.hx,this.hy-48,d,'#ff8a8a');hitSparks(this,this.hx-4,this.hy-26,'#ff9a8a',7);sfx('hurt');if(d>=NB.stat.maxHP()*.25)this.quake=10},
    healHero(d){S.hp=Math.min(NB.stat.maxHP(),S.hp+d);this.float(this.hx,this.hy-48,'+'+d,'#a0f0b8');sfx('heal');
      for(let i=0;i<10;i++)this.fx.push({t:0,n:34+i*2,x:this.hx-12+Math.random()*24,y:this.hy-4,draw(c){const y=this.y-this.t*.9;c.fillStyle='rgba(160,240,184,'+(1-this.t/this.n).toFixed(2)+')';c.fillRect(Math.round(this.x),Math.round(y),1,3);c.fillRect(Math.round(this.x)-1,Math.round(y)+1,3,1)}})},
    /* the hero speaks a word at some foes: it flies to each of them; hit(foe) runs as it lands, then done() */
    speak(word,targets,hit,done){speakWord(this,word,targets,hit,done)},
    /* a foe strikes the hero: it draws back, rushes in, lands the blow (dmg) and returns */
    strike(f,dmg,done){foeStrike(this,f,dmg,done)},
    /* play a drawn effect (art/vfx/<name>/fx_<n>.png) over a point, or the engine's sparks if there is none */
    vfx(name,x,y,col){const set=name&&NB.art.set('vfx',name);if(set&&set.fx&&okIm(set.fx[0]))this.fx.push({t:0,n:set.fx.length*5,x,y,draw(c){const fr=set.fx[Math.min(set.fx.length-1,Math.floor(this.t/5))];if(okIm(fr)){const w=fr.im.naturalWidth*fr.k,h=fr.im.naturalHeight*fr.k;c.drawImage(fr.im,Math.round(this.x-w/2),Math.round(this.y-h/2),w,h)}}});
      else hitSparks(this,x,y,col||'#a8c8f8',14)}};
  if(!B.rules)throw new Error('Nodnarb: no battle rules "'+(opts.rules||NB.cfg.rules)+'"');
  for(const k in held)held[k]=0;
  /* the way in: the map is caught as a picture and spun away, as the world is pulled into the fight */
  B.snap=mk(LO.width,LO.height)[0];B.snap.getContext('2d').drawImage(LO,0,0);B.intro=34;
  mode='battle';$('mbtn').style.display='none';banner.style.display='none';sfx('swirl');
  playSong(opts.song||(opts.boss&&NB.cfg.bossSong)||(M&&M.battleSong)||NB.cfg.battleSong||AU.name);
  NB.emit('battleStart',B);
  const go=()=>B.rules.intro?B.rules.intro(B,playerTurn):playerTurn();
  B.wait(34+30,go)}
function playerTurn(){if(battleEnd())return;B.turn++;B.phase='player';B.rules.playerTurn(B,()=>B.settle(14,foesTurn))}
function foesTurn(){
  if(battleEnd())return;B.phase='foes';const q=B.alive();
  const next=()=>{if(battleEnd())return;const f=q.shift();if(!f)return B.wait(10,playerTurn);if(f.dead)return next();
    if(f.st.sleep>0){f.st.sleep--;return B.wait(26,next)}
    if(B.rules.foeTurn)B.rules.foeTurn(B,f,()=>B.settle(12,next));else foeAttack(f,()=>B.settle(12,next))};
  next()}
function foeAttack(f,done){let a=f.def.atk||3;if(f.st.weak>0){f.st.weak--;a=Math.ceil(a/2)}
  B.strike(f,Math.max(1,a+rnd(2)-NB.stat.def()-(B.guard?2:0)),done)}
function battleEnd(){
  if(!B||B.over)return true;
  if(S.hp<=0){B.over=true;B.hero.pose='hurt';B.hero.poseT=9999;B.tween(B.hero,'alpha',.35,40,'io');B.wait(50,()=>{if(B.rules.lost)B.rules.lost(B);const after=()=>{endBattle();if(NB.emit('defeat')!==true)defeat()};say(TL('lose'),after)});return true}
  if(!B.alive().length){B.over=true;B.settle(20,()=>{
      let xp=0,gold=0;for(const f of B.foes)if(!f.fled){xp+=f.def.xp||0;gold+=f.def.gold||0}
      S.gold+=gold;const up=gainXP(xp);sfx(up?'lvl':'ok');B.hero.pose='win';B.hero.poseT=9999;
      for(let i=0;i<16;i++)B.fx.push({t:-i*3,n:50,x:B.hx-22+Math.random()*44,y:B.hy-60+Math.random()*20,draw(c){if(this.t<0)return;const a=1-this.t/this.n,y=this.y+this.t*.5;c.fillStyle='rgba(255,236,150,'+a.toFixed(2)+')';c.fillRect(Math.round(this.x),Math.round(y)-1,1,3);c.fillRect(Math.round(this.x)-1,Math.round(y),3,1)}});
      const lines=[TL('win',xp,gold,NB.cfg.currency.m||G(NB.cfg.currency))];if(up)lines.push(TL('lvl',S.lvl));
      if(B.rules.won){const more=B.rules.won(B);if(more)lines.push(...more)}
      B.wait(30,()=>say(lines,()=>{const e=B.opts.ent;if(e){e.gone=true;if(e.boss)setFlag(e.fid)}const o=B.opts;endBattle();persist();NB.emit('battleWon',o);if(o.then)o.then()}))});return true}
  return false}
function runAway(){B.over=true;sfx('door');B.hero.flip=true;B.tween(B.hero,'ox',LW,26,'in');B.wait(28,()=>say(TL('ran'),()=>{const e=B.opts.ent;if(e){e.wait=180}endBattle();S.safe=120}))}
function endBattle(){const s=B.prevSong;B=null;mode='map';fade=1;$('mbtn').style.display='block';menu.style.display='none';if(M&&M.song)playSong(M.song);else if(s)playSong(s)}
function defeat(){S.hp=NB.stat.maxHP();loadMap(S.save.map,S.save.x,S.save.y);persist();say(TL('wake'))}

const EASE={io:x=>x*x*(3-2*x),out:x=>1-(1-x)*(1-x),'in':x=>x*x,lin:x=>x};
function updateBattle(){
  B.t++;if(B.intro>0)B.intro--;
  for(let i=B.timers.length-1;i>=0;i--)if(B.timers[i][0]<=B.t){const cb=B.timers[i][1];B.timers.splice(i,1);cb();if(!B)return}
  for(let i=B.tw.length-1;i>=0;i--){const w=B.tw[i];w.t++;const x=Math.min(1,w.t/w.n);w.o[w.k]=w.a+(w.b-w.a)*EASE[w.ease](x);if(x>=1){B.tw.splice(i,1);if(w.cb){w.cb();if(!B)return}}}
  for(const f of B.foes){if(f.flash>0)f.flash--;if(f.shake>0)f.shake--;if(f.frags)stepFrags(f)}
  const h=B.hero;if(h.flash>0)h.flash--;if(h.poseT>0&&--h.poseT===0)h.pose='idle';
  if(B.quake>0)B.quake--;
  for(const e of B.fx){e.t++;if(e.step)e.step()}B.fx=B.fx.filter(e=>e.t<e.n);
  for(const fl of B.floats){fl.t++;fl.x+=fl.vx;fl.y+=fl.vy;fl.vy=Math.min(1.2,fl.vy+.16)}B.floats=B.floats.filter(fl=>fl.t<46)}
function drawBattle(c){
  const gy=118;
  if(B.intro>0){   // the map spins away into the dark
    const k=1-B.intro/34,z=1+k*k*2.4;c.fillStyle='#000';c.fillRect(0,0,LW,LH);c.save();c.translate(LW/2,LH/2);c.rotate(k*k*5);c.scale(z,z);c.globalAlpha=1-k*k;
    c.drawImage(B.snap,-LW/2,-LH/2,LW,LH);c.restore();c.globalAlpha=1;
    if(B.intro<6){c.fillStyle='rgba(255,255,255,'+((6-B.intro)/6).toFixed(2)+')';c.fillRect(0,0,LW,LH)}return}
  c.save();if(B.quake>0)c.translate(B.quake%4<2?2:-2,B.quake%3?1:-1);
  if(!(NB.cfg.battleBg&&NB.cfg.battleBg(c,B,gy)===true)){
    const bg=M&&M.battle&&M.battle.bg&&NB.art.file('art/bg/'+M.battle.bg);
    if(bg&&okIm(bg)){const iw=bg.im.naturalWidth,ih=bg.im.naturalHeight,sw=Math.min(iw,LW*ih/LH);c.drawImage(bg.im,(iw-sw)/2,0,sw,ih,0,0,LW,LH)}   // a painted backdrop, cut to the screen's width
    else c.drawImage(battleBackdrop(gy),0,0)}
  /* stage positions: foes on the left, the hero on the right */
  B.foes.forEach((f,i)=>{f.x=Math.round(LW*.14+(i%3)*(LW*.17)+(Math.floor(i/3)*18));f.y=gy+8+(i%3)*7+Math.floor(i/3)*14+(i%2?5:0)});
  B.hx=Math.round(LW*.8);B.hy=gy+18;
  const order=B.foes.slice().sort((a,b)=>a.y-b.y);
  for(const f of order){const sz=f.def.size||28;
    if(f.frags){drawFrags(c,f);continue}
    if(f.gone)continue;
    const sx=(f.shake>0?(f.shake%4<2?2:-2):0)+f.ox,bob=(f.def.fly?Math.round(Math.sin((B.t+f.i*20)/14)*3)-10:0)+f.oy,asleep=f.st.sleep>0&&!f.dead;
    c.save();c.globalAlpha=f.alpha;
    ell(c,f.x+f.ox,f.y,sz*.4,3.6,'rgba(0,10,20,.32)');
    if(asleep)c.filter='brightness(.72) saturate(.7)';
    drawFoe(c,f,f.x+sx,f.y+bob,f.flip);c.restore();
    if(asleep&&B.t%34===0)B.fx.push({t:0,n:50,x:f.x+sz*.2,y:f.y-sz,draw(c2){const a=1-this.t/this.n,x=this.x+Math.sin(this.t/8)*3+this.t*.2,y=this.y-this.t*.5;c2.font='bold '+(6+Math.floor(this.t/16))+'px ui-monospace,Menlo,monospace';c2.fillStyle='rgba(20,20,60,'+a.toFixed(2)+')';c2.fillText('z',x+1,y+1);c2.fillStyle='rgba(200,224,255,'+a.toFixed(2)+')';c2.fillText('z',x,y)}});
    if(!f.dead){const w=28,hp=f.hp/f.max;c.fillStyle='#000';c.fillRect(f.x-w/2-1,f.y+6,w+2,4);c.fillStyle='#4a2030';c.fillRect(f.x-w/2,f.y+7,w,2);c.fillStyle=hp>.5?'#58d868':hp>.25?'#f8d848':'#e83848';c.fillRect(f.x-w/2,f.y+7,Math.round(w*hp),2);
      if(f.st.weak>0){c.fillStyle='#a8c8f8';c.fillRect(f.x+w/2+3,f.y+6,3,1);c.fillRect(f.x+w/2+4,f.y+7,1,3);c.fillRect(f.x+w/2+3,f.y+8,3,1);c.fillRect(f.x+w/2+4,f.y+10,1,1)}
      if(B.target===f&&frame%20<12){c.fillStyle='#ffe48a';c.fillRect(f.x-2,f.y-sz-12+bob,4,4);c.fillRect(f.x-1,f.y-sz-8+bob,2,2)}}}
  drawBattleHero(c);
  for(const e of B.fx)if(e.t>=0)e.draw(c);
  c.font='bold 8px ui-monospace,Menlo,monospace';c.textAlign='center';c.textBaseline='alphabetic';
  /* names: repeats of the same foe share one label with ×2/×3, as in the games */
  const seen={};for(const f of B.alive()){(seen[f.id]=seen[f.id]||[]).push(f)}
  let ly=12;for(const id in seen){const l=seen[id],nm=(l[0].def.m||G(l[0].def))+(l.length>1?' ×'+l.length:'');c.fillStyle='#000';c.fillText(nm,LW*.3+1,ly+1);c.fillStyle='#fff';c.fillText(nm,LW*.3,ly);ly+=10}
  c.font='bold 9px ui-monospace,Menlo,monospace';
  for(const fl of B.floats){c.globalAlpha=fl.t>32?(46-fl.t)/14:1;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1]]){c.fillStyle='#000';c.fillText(fl.txt,fl.x+dx,fl.y+dy)}c.fillStyle=fl.col;c.fillText(fl.txt,fl.x,fl.y)}
  c.globalAlpha=1;c.textAlign='left';
  if(M&&!M.indoor){const w=wxNow();if(w&&w!=='sun')drawWeather(c,w,0,0,LW,LH)}
  c.restore();
  if(B.t<34+14){c.fillStyle='rgba(255,255,255,'+Math.max(0,(48-B.t)/14).toFixed(2)+')';c.fillRect(0,0,LW,LH)}
  NB.emit('battleDraw',c,B)}
/* the hero on the stage. With four drawn battle frames they are the poses ready, speaking, victory, hurt (the
   order the games' sheets use); with fewer, or none, the first frame or the engine's own figure stands in. */
const POSE={idle:0,cast:1,win:2,hurt:3};
function drawBattleHero(c){
  const h=B.hero,hd=NB.cfg.heroes[S.hero],set=hd.pic&&NB.art.set('people',hd.pic),x=B.hx+h.ox,y=B.hy+h.oy;
  if(h.flash>0&&h.flash%4<2&&h.pose!=='win')return;
  const breathe=h.pose==='idle'&&Math.floor(B.t/26)%2?1:0;
  c.save();c.globalAlpha=h.alpha;ell(c,x,B.hy,13,3.6,'rgba(0,10,20,.32)');
  const fr=set&&set.battle&&(set.battle.length>=4?set.battle[POSE[h.pose]]:set.battle[0]);
  if(okIm(fr)){const hop=h.pose==='win'?-Math.abs(Math.round(Math.sin(B.t/7)*4)):0;drawFrame(c,fr,!!h.flip,x,y+1+breathe+hop)}
  else{const he={look:hd.look,sheet:hd.sheet,pic:hd.pic,dir:h.flip?'right':'left',moving:h.pose==='win',ghost:1};c.translate(x+(h.pose==='cast'?-3:0),y+breathe);c.scale(2,2);drawActor(c,he,-8,-16)}
  c.restore()}
function drawFoe(c,f,x,y,flip){
  const d=f.def,sz=d.size||28,white=f.flash>0&&f.flash%4<2;
  if(d.draw){d.draw(c,x,y,B.t,f);return}
  const set=d.pic&&NB.art.set('foes',d.pic);
  if(set&&set.battle){let fr=set.battle[Math.floor((B.t+f.i*7)/14)%set.battle.length]||set.battle[0];
    if(f.defK!==undefined&&set.defeat)fr=set.defeat[Math.floor(f.defK)]||fr;
    flip=(d.faces||'left')==='left'?!flip:!!flip;   // drawn foes face left on their sheets; on the stage they face the hero
    if(okIm(fr)){const k=sz/(fr.im.naturalHeight*fr.k),w=fr.im.naturalWidth*fr.k*k,X=Math.round(x-w/2),Y=Math.round(y-sz+2),src=white?whiteOf(fr.im):fr.im;   // drawn sz pixels high, feet on the ground
      if(flip){c.save();c.translate(X+w,Y);c.scale(-1,1);c.drawImage(src,0,0,w,sz);c.restore()}else c.drawImage(src,X,Y,w,sz);return}}
  if(d.sheet&&NB.art.sheets[d.sheet]&&NB.art.ready(NB.art.sheets[d.sheet].src)){const sh=NB.art.sheets[d.sheet],im=NB.art.img(sh.src),fr=Math.floor(B.t/10)%sh.frames,w=sh.fw*sh.scale,h=sh.fh*sh.scale;
    if(!white)c.drawImage(im,fr*sh.fw,0,sh.fw,sh.fh,Math.round(x-w/2),Math.round(y-h),w,h);return}
  /* no art: the engine's shadow creature in the foe's colour, so a game can be played before it is drawn */
  const cv2=foeCanvas(d.color||'#5a3a7a',sz,d.eye,Math.floor((B.t+f.i*9)/14)%2,white);
  if(flip){c.save();c.translate(Math.round(x+sz/2),Math.round(y-sz));c.scale(-1,1);c.drawImage(cv2,0,0);c.restore()}else c.drawImage(cv2,Math.round(x-sz/2),Math.round(y-sz))}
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
