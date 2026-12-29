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
    party:battleParty(),
    alive(){return this.foes.filter(f=>!f.dead)},
    up(){return this.party.filter(m=>m.hp>0)},
    wait(fr,cb){this.timers.push([this.t+fr,cb])},
    /* wait until every animation in flight has ended (a foe leaving, a word in the air), then a little more */
    settle(fr,cb){const chk=()=>{if(this.fx.some(e=>e.hold)||this.tw.length||this.foes.some(f=>f.dying))this.wait(4,chk);else this.wait(fr,cb)};chk()},
    msg(lines,cb){say(lines,cb)},
    float(x,y,txt,col){this.floats.push({x,y,txt:String(txt),col:col||'#fff',t:0,vy:-2.2,vx:(Math.random()-.5)*.8})},
    /* move a value over some frames: B.tween(foe,'ox',-40,12,'out',then) */
    tween(o,k,to,fr,ease,cb){this.tw.push({o,k,a:o[k],b:to,t:0,n:Math.max(1,fr),ease:ease||'io',cb})},
    hitFoe(f,d){d=Math.max(0,Math.round(d));f.hp=Math.max(0,f.hp-d);f.flash=14;f.shake=10;this.float(f.x,f.y-(f.def.size||28),d,'#ffe48a');sfx('hit');
      f.ox=-5;this.tween(f,'ox',0,10,'out');hitSparks(this,f.x,f.y-(f.def.size||28)/2,'#fff0b0',8);if(d>=f.max*.3)this.quake=10;
      if(f.hp<=0){if((f.def.finish||f.def.quiz&&NB.quizzes[f.def.quiz])&&!f.quizOK){f.stag=true;sfx('block')}else foeDefeat(this,f)}},   // a boss with a question staggers instead of falling
    /* blows on the hero's side: hitHero strikes the hero, hitMember any of the party */
    hitHero(d){this.hitMember(this.party[0],d)},
    hitMember(m,d){d=Math.max(0,Math.round(d));m.hp=Math.max(0,m.hp-d);m.flash=14;m.pose='hurt';m.poseT=26;m.ox=6;this.tween(m,'ox',0,14,'out');
      this.float(m.x,m.y-48,d,'#ff8a8a');hitSparks(this,m.x-4,m.y-26,'#ff9a8a',7);sfx('hurt');if(d>=m.max*.25)this.quake=10;
      if(m.hp<=0){m.pose='hurt';m.poseT=99999;this.tween(m,'alpha',.4,30,'io')}},
    healHero(d){this.healMember(this.party[0],d)},
    healMember(m,d){const was=m.hp<=0;m.hp=Math.min(m.max,m.hp+d);if(was){m.pose='idle';m.poseT=0;m.alpha=1}this.float(m.x,m.y-48,'+'+d,'#a0f0b8');sfx('heal');const B2=this;
      for(let i=0;i<10;i++)this.fx.push({t:0,n:34+i*2,x:m.x-12+Math.random()*24,y:m.y-4,draw(c){const y=this.y-this.t*.9;c.fillStyle='rgba(160,240,184,'+(1-this.t/this.n).toFixed(2)+')';c.fillRect(Math.round(this.x),Math.round(y),1,3);c.fillRect(Math.round(this.x)-1,Math.round(y)+1,3,1)}})},
    /* add a foe in the middle of a fight (one called by another) */
    addFoe(id){const d=NB.foes[id];if(!d||this.alive().length>=5)return null;const f={id,def:d,hp:d.hp,max:d.hp,st:{},flash:0,shake:0,dead:false,i:this.foes.length,x:0,y:0,ox:-60,oy:0,alpha:1};this.foes.push(f);this.tween(f,'ox',0,24,'out');return f},
    /* someone of the party (the hero if not said) speaks a word at some foes: it flies to each of them; hit(foe) runs as it
       lands, then done() */
    speak(word,targets,hit,done,who){speakWord(this,word,targets,hit,done,who||this.actor||this.party[0])},
    /* a foe strikes someone of the party (the hero if not said): it draws back, rushes in, lands the blow and returns;
       dmg 0 with miss:true is a blow that does not land */
    strike(f,dmg,done,who,miss){foeStrike(this,f,dmg,done,who||this.party[0],miss)},
    /* play a drawn effect (art/vfx/<name>/fx_<n>.png) over a point, or the engine's sparks if there is none */
    vfx(name,x,y,col){const set=name&&NB.art.set('vfx',name);if(set&&set.fx&&okIm(set.fx[0]))this.fx.push({t:0,n:set.fx.length*5,x,y,draw(c){const fr=set.fx[Math.min(set.fx.length-1,Math.floor(this.t/5))];if(okIm(fr)){const w=fr.im.naturalWidth*fr.k,h=fr.im.naturalHeight*fr.k;c.drawImage(fr.im,Math.round(this.x-w/2),Math.round(this.y-h/2),w,h)}}});
      else hitSparks(this,x,y,col||'#a8c8f8',14)}};
  B.hero=B.party[0];
  if(!B.rules)throw new Error('Nodnarb: no battle rules "'+(opts.rules||NB.cfg.rules)+'"');
  for(const k in held)held[k]=0;
  /* the way in: the map is caught as a picture and spun away, as the world is pulled into the fight */
  B.snap=mk(LO.width,LO.height)[0];B.snap.getContext('2d').drawImage(LO,0,0);B.intro=34;
  mode='battle';$('mbtn').style.display='none';banner.style.display='none';sfx('swirl');
  playSong(opts.song||(opts.boss&&NB.cfg.bossSong)||(M&&M.battleSong)||NB.cfg.battleSong||AU.name);
  NB.emit('battleStart',B);
  const go=()=>B.rules.intro?B.rules.intro(B,playerTurn):playerTurn();
  B.wait(34+30,go)}
function playerTurn(){if(battleEnd())return;B.turn++;B.phase='player';B.rules.playerTurn(B,()=>B.settle(14,()=>stagCheck(foesTurn)))}
function foesTurn(){
  if(battleEnd())return;B.phase='foes';const q=B.alive();
  const next=()=>{if(battleEnd())return;const f=q.shift();if(!f)return B.wait(10,playerTurn);if(f.dead||f.stag)return next();
    if(f.st.sleep>0){f.st.sleep--;return B.wait(26,next)}
    if(B.rules.foeTurn)B.rules.foeTurn(B,f,()=>B.settle(12,next));else foeAttack(f,()=>B.settle(12,next))};
  next()}
function foeAttack(f,done){let a=f.def.atk||3;if(f.st.weak>0){f.st.weak--;a=Math.ceil(a/2)}
  const up=B.up(),m=up[rnd(up.length)];B.strike(f,Math.max(1,a+rnd(2)-m.def),done,m)}
/* a boss that has a question (foe.quiz:'pool', NB.addQuiz) does not fall when its strength runs out: it staggers, time
   stops, and one review question decides it. Right: it falls. Wrong: it straightens and regains 30% (the games' rule). */
NB.quizzes={};NB.addQuiz=(pool,list)=>{NB.quizzes[pool]=(NB.quizzes[pool]||[]).concat(list)};
function stagCheck(next){const f=B&&B.foes.find(x=>x.stag&&!x.dead);if(!f||B.over)return next();
  /* a foe with a way of its own to be finished (foe.finish(B,foe,right,wrong)): the game decides; right, it falls; wrong, the fight goes on */
  if(f.def.finish)return f.def.finish(B,f,()=>{f.quizOK=true;f.stag=false;foeDefeat(B,f);B.settle(6,next)},()=>{f.stag=false;next()});
  const pool=NB.quizzes[f.def.quiz],Q=pool[rnd(pool.length)],name=f.def.m||G(f.def),li=Math.max(0,NB.cfg.langs.indexOf(S.gloss||LANG));
  const txt=o=>Array.isArray(o)?(o[li]||o[0]):o;
  say([TL('quizIntro',name),TL('quizAsk')],()=>{
    const opts=Q.o.map((o,i)=>({m:txt(o),v:i}));for(let a=opts.length-1;a>0;a--){const b=rnd(a+1);[opts[a],opts[b]]=[opts[b],opts[a]]}
    choose(L('','«'+Q.m+'»',...NB.cfg.langs.map(l=>Q[l]||'')),opts,v=>{NB.emit('quizAnswered',Q,v===Q.a);
      if(v===Q.a){sfx('lvl');B.quake=12;f.quizOK=true;f.stag=false;foeDefeat(B,f);say([TL('quizRight',name)],()=>B.settle(6,next))}
      else{sfx('bad');f.stag=false;const rg=Math.max(4,Math.round(f.max*.3));f.hp=Math.min(f.max,rg);B.float(f.x,f.y-(f.def.size||28),'+'+rg,'#a0f0b8');
        say([TL('quizWrong',name,rg,txt(Q.o[Q.a]))],next)}},false,true)})}
function battleEnd(){
  if(!B||B.over)return true;
  if(!B.up().length){B.over=true;B.wait(50,()=>{if(B.rules.lost)B.rules.lost(B);const after=()=>{endBattle();if(NB.emit('defeat')!==true)defeat()};say(TL('lose'),after)});return true}
  if(!B.alive().length){B.over=true;B.settle(20,()=>{
      let xp=0,gold=0;for(const f of B.foes)if(!f.fled){xp+=f.def.xp||0;const g=f.def.gold||0;gold+=Array.isArray(g)?g[0]+rnd(g[1]-g[0]+1):g}   // gold: a number, or [least, most]
      S.gold+=gold;const up=gainXP(xp);sfx(up?'lvl':'ok');for(const m of B.up()){m.pose='win';m.poseT=99999}
      for(const m of B.party)if(m.hp<=0&&!m.hero){m.hp=1}   // a companion who fell gets back up after a win
      for(let i=0;i<16;i++)B.fx.push({t:-i*3,n:50,x:B.hx-22+Math.random()*44,y:B.hy-60+Math.random()*20,draw(c){if(this.t<0)return;const a=1-this.t/this.n,y=this.y+this.t*.5;c.fillStyle='rgba(255,236,150,'+a.toFixed(2)+')';c.fillRect(Math.round(this.x),Math.round(y)-1,1,3);c.fillRect(Math.round(this.x)-1,Math.round(y),3,1)}});
      const lines=[TL('win',xp,gold,NB.cfg.currency.m||G(NB.cfg.currency))];if(up)lines.push(TL('lvl',S.lvl));
      if(B.rules.won){const more=B.rules.won(B);if(more)lines.push(...more)}
      B.wait(30,()=>say(lines,()=>{const e=B.opts.ent;if(e){e.gone=true;if(e.boss||e.mini||e.flag)setFlag(e.fid)}const o=B.opts;endBattle();persist();NB.emit('battleWon',o);if(o.then)o.then()}))});return true}
  return false}
function runAway(){B.over=true;sfx('door');for(const m of B.party){m.flip=true;B.tween(m,'ox',LW,26,'in')}B.wait(28,()=>say(TL('ran'),()=>{const e=B.opts.ent;if(e){e.wait=180}endBattle();S.safe=120}))}
function endBattle(){const s=B.prevSong;B=null;mode='map';fade=1;$('mbtn').style.display='block';menu.style.display='none';if(M&&M.song)playSong(M.song);else if(s)playSong(s)}
function defeat(){S.hp=NB.stat.maxHP();for(const q of S.party||[])q.hp=(NB.members[q.id]||{}).max||q.hp;loadMap(S.save.map,S.save.x,S.save.y);persist();say(TL('wake'))}

const EASE={io:x=>x*x*(3-2*x),out:x=>1-(1-x)*(1-x),'in':x=>x*x,lin:x=>x};
function updateBattle(){
  B.t++;if(B.intro>0)B.intro--;
  for(let i=B.timers.length-1;i>=0;i--)if(B.timers[i][0]<=B.t){const cb=B.timers[i][1];B.timers.splice(i,1);cb();if(!B)return}
  for(let i=B.tw.length-1;i>=0;i--){const w=B.tw[i];w.t++;const x=Math.min(1,w.t/w.n);w.o[w.k]=w.a+(w.b-w.a)*EASE[w.ease](x);if(x>=1){B.tw.splice(i,1);if(w.cb){w.cb();if(!B)return}}}
  for(const f of B.foes){if(f.flash>0)f.flash--;if(f.shake>0)f.shake--;if(f.frags)stepFrags(f)}
  for(const h of B.party){if(h.flash>0)h.flash--;if(h.poseT>0&&--h.poseT===0)h.pose='idle'}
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
    const zb=zoneAt(P.x,P.y),bn=B.opts.bg||(zb&&zb.battle&&zb.battle.bg)||(M&&M.battle&&M.battle.bg),bg=bn&&NB.art.file('art/bg/'+bn);   // the fight's own backdrop, or the zone's, or the map's
    if(bg&&okIm(bg)){const iw=bg.im.naturalWidth,ih=bg.im.naturalHeight,sw=Math.min(iw,LW*ih/LH);c.drawImage(bg.im,(iw-sw)/2,0,sw,ih,0,0,LW,LH)}   // a painted backdrop, cut to the screen's width
    else c.drawImage(battleBackdrop(gy),0,0)}
  /* stage positions: foes on the left, the hero on the right */
  B.foes.forEach((f,i)=>{f.x=Math.round(LW*.14+(i%3)*(LW*.17)+(Math.floor(i/3)*18));f.y=gy+8+(i%3)*7+Math.floor(i/3)*14+(i%2?5:0)});
  B.party.forEach((m,i)=>{m.x=Math.round(LW*.8)+[0,18,10,26][i%4];m.y=gy+18+[0,-14,15,2][i%4]});B.hx=B.party[0].x;B.hy=B.party[0].y;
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
  for(const m of B.party.slice().sort((a,b)=>a.y-b.y))drawBattleActor(c,m);
  for(const e of B.fx)if(e.t>=0)e.draw(c);
  c.font='bold 8px ui-monospace,Menlo,monospace';c.textAlign='center';c.textBaseline='alphabetic';
  /* names: repeats of the same foe share one label with ×2/×3, as in the games */
  const seen={};for(const f of B.alive()){(seen[f.id]=seen[f.id]||[]).push(f)}
  let ly=12;for(const id in seen){const l=seen[id],nm=(l[0].def.m||G(l[0].def))+(l.length>1?' ×'+l.length:'');c.fillStyle='#000';c.fillText(nm,LW*.5+1,ly+1);c.fillStyle='#fff';c.fillText(nm,LW*.5,ly);ly+=10}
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
function drawBattleActor(c,h){
  const set=h.pic&&NB.art.set('people',h.pic),x=h.x+h.ox,y=h.y+h.oy;
  if(!(h.flash>0&&h.flash%4<2&&h.pose!=='win')){
    const breathe=h.pose==='idle'&&Math.floor((B.t+h.i*9)/26)%2?1:0;
    c.save();c.globalAlpha=h.alpha;ell(c,x,h.y,13,3.6,'rgba(0,10,20,.32)');
    const fr=set&&set.battle&&(set.battle.length>=4?set.battle[POSE[h.pose]]:set.battle[0]);
    if(okIm(fr)){const hop=h.pose==='win'?-Math.abs(Math.round(Math.sin((B.t+h.i*5)/7)*4)):0;drawFrame(c,fr,!!h.flip,x,y+1+breathe+hop)}
    else{const he={look:h.look,sheet:h.sheet,pic:h.pic,dir:h.flip?'right':'left',moving:h.pose==='win',ghost:1};c.translate(x+(h.pose==='cast'?-3:0),y+breathe);c.scale(2,2);drawActor(c,he,-8,-16)}
    c.restore()}
  if(B.actor===h&&B.phase==='player'&&frame%24<16){c.fillStyle='#ffe48a';c.fillRect(x-2,y-64,5,3);c.fillRect(x-1,y-61,3,2);c.fillRect(x,y-59,1,1)}   // whose turn it is
  if(B.party.length>1){const w=26,hp=Math.max(0,h.hp)/h.max;   // with companions, everyone's strength is shown at their feet
    c.fillStyle='#000';c.fillRect(h.x-w/2-1,h.y+5,w+2,4);c.fillStyle='#4a2030';c.fillRect(h.x-w/2,h.y+6,w,2);c.fillStyle=hp>.5?'#58d868':hp>.25?'#f8d848':'#e83848';c.fillRect(h.x-w/2,h.y+6,Math.round(w*hp),2)}}
/* the hero's side on the stage: the hero first, then the companions travelling with them (S.party) */
NB.members={};NB.addMembers=o=>Object.assign(NB.members,o);
function joinParty(id){S.party=S.party||[];if(!NB.members[id]||S.party.some(q=>q.id===id))return;S.party.push({id,hp:NB.members[id].max||16});persist();NB.emit('joined',id)}
function leaveParty(id){S.party=(S.party||[]).filter(q=>q.id!==id);persist()}
function battleParty(){const hd=NB.cfg.heroes[S.hero],base={pose:'idle',poseT:0,ox:0,oy:0,flash:0,alpha:1,x:0,y:0};
  /* strength is read from and written to the saved game, so what happens in the fight stays after it */
  const list=[{...base,i:0,hero:true,id:S.hero,name:S.name,pic:hd.pic,look:hd.look,sheet:hd.sheet,get hp(){return S.hp},set hp(v){S.hp=v},get max(){return NB.stat.maxHP()},get atk(){return NB.stat.atk()},get def(){return NB.stat.def()},get roots(){return S.roots}}];
  (S.party||[]).forEach((q,k)=>{const d=NB.members[q.id];if(!d)return;
    list.push({...base,i:k+1,id:q.id,name:d.name,pic:d.pic,look:d.look,sheet:d.sheet,get hp(){return q.hp},set hp(v){q.hp=v},max:d.max||16,
      get atk(){return (d.atk||3)+Math.floor(S.lvl/2)},get def(){return d.def||0},roots:d.roots||[],alpha:q.hp>0?1:.4,pose:q.hp>0?'idle':'hurt',poseT:q.hp>0?0:99999})});
  return list}
function drawFoe(c,f,x,y,flip){
  const d=f.def,sz=d.size||28,white=(f.flash>0&&f.flash%4<2)||(f.stag&&B.t%10<4);if(f.stag)x+=B.t%4<2?1:-1;
  if(d.draw){d.draw(c,x,y,B.t,f);return}
  const set=d.pic&&NB.art.set('foes',d.pic);
  if(set&&set.battle){let fr=set.battle[Math.floor((B.t+f.i*7)/14)%set.battle.length]||set.battle[0];
    if(f.rush&&set.attack&&okIm(set.attack[0]))fr=set.attack[0];   // attack_<n>: the picture it rushes in with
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
  applyPal(M);SNOWG=!!M.snow;const [cv2,c]=mk(LW,LH),id=c.createImageData(LW,LH),d=id.data,inside=(NB.tiles[M.floor]||{}).g==='f'||M.indoor;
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
