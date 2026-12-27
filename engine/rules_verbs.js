/* ============================================================
   NODNARB · rules "verbs"
   The battle system the trilogy shares, as data. A command is a verb root, said to one foe or to all of them
   together, with an ending that must agree with how many are spoken to. The language is the pack's:

   cfg.verbs = {
     endings:[{m:'-nge',n:1,es:'a uno',en:'to one'},{m:'-mu',n:2,...},{m:'-mün',n:3,...}],     n:3 is "three or more"
     form:(root,ending,neg)=>'the spoken command',
     neg:{m:'-kil-'},              how the negative is shown in the menu (roots with a neg use it)
     all:{m:'Kom',es:'todos juntos',en:'all together'},     the choice "speak to all of them"
     again:{m:'Ka rupa',es:'otra vez',en:'once more'},      repeat the last command
     variety:2,                    a word not said in the last two turns adds this much to a blow
     spMax:3 }                     how much newen (points for special words) can be held; one is earned per command

   A root (NB.addRoots):
     {m:'amutu-',es,en,            the root and its meaning
      g:{es:[one,two,many],en:[...]},  ng:{...}     what the command says, and its negative (shown as it is spoken)
      pow:1,                       a blow: this many times the speaker's strength (roots with pow are marked ★)
      fx:'sleep'|'weak'|'stun'|'near'|'back'|'down'|'break'|'flee'|'dot', turns:N        what it does to the foe:
          sleep  it sleeps N turns (a blow wakes it)        weak   its blows are halved for N turns
          stun   it loses N turns                           near   it comes close: the next blow on it is half again as strong
          back   it steps back: its next blow misses        down   a flier comes down for N turns
          break  armour breaks for the rest of the fight    flee   it may run away (no reward); likelier when hurt
          dot    it is hurt a little at each of its turns for N turns
      neg:{fx:'hold',...},         the negative command is its own word in the menu with its own effect
          hold   it does not attack this turn (a boss only hits half as hard)
      imp:1, form:neg=>'...', cool:3,     an impersonal command (the games' weather words): no ending, it falls on
                                          all of them, and cannot be said again for 'cool' turns
      vfx:'name', color:'#...'}    the drawn effect (art/vfx/<name>/, default the root's id), or the sparks' colour

   A foe (NB.addFoes) may have: fly:1 (blows do not reach it until it is brought down), armor:1 (blows do a third
   until it is broken), boss:1 (does not sleep, lose turns or flee), block:.2 (chance to block a blow),
   quiz:'pool' (the question that finishes it), turn(B,foe,done) (its own way of fighting: return true once it has
   taken its turn and will call done), and moves:[{w:3,kind:'hit'},{w:1,kind:'big',pow:1.8,tell:[lines]},
   {w:1,kind:'heal',n:8},{w:1,kind:'call',who:'id'}].

   Special words cost newen: NB.addSpecials({id:{m,es,en,cost:2, heal:8 | all:1.5 | one:3 | twice:1 | run(B,actor,done)}}).
   The player knows the ones in S.specials. With companions (S.party), each speaks in turn with their own roots.
   ============================================================ */
NB.specials={};NB.addSpecials=o=>Object.assign(NB.specials,o);
const VB={
  label(f){const same=B.alive().filter(x=>x.id===f.id);return (f.def.m||G(f.def))+(same.length>1?' '+(same.indexOf(f)+1):'')},
  endFor(n){const E=NB.cfg.verbs.endings;let i=E.findIndex(e=>e.n===n);if(i<0)i=E.findIndex(e=>e.n>=3);return i},
  gl(root,neg,ei){const g=neg?root.ng:root.g,o={who:'',m:''};for(const l of NB.cfg.langs)o[l]=g&&g[l]?(g[l][ei]||g[l][0]):(root[l]||'');return o},
  note(f,txt,col){B.float(f.x,f.y-(f.def.size||28)-6,txt,col||'#a8c8f8')},
  /* what one command does to one foe as the word lands */
  land(actor,root,neg,f,coll,bonus){
    const sz=f.def.size||28,E=neg?(root.neg||{}):root,boss=!!f.def.boss;
    B.vfx(E.vfx||root.vfx||root.id,f.x,f.y-sz/2,E.color||root.color);
    const pw=E.pow||0;
    if(pw>0){
      if(f.def.fly&&!(f.st.down>0)){VB.note(f,'↑');B.tip='bFly';sfx('move');return}
      if(f.def.block&&!f.stag&&Math.random()<f.def.block&&!(f.st.sleep>0)){VB.note(f,'■','#ffe48a');sfx('block');B.tip='bBlocked';return}
      let d=Math.max(1,actor.atk*pw*(.85+Math.random()*.3)-(f.st.broken?0:(f.def.def||0)));
      if(f.def.armor&&!f.st.broken){d*=.34;B.tip='bArmor'}
      if(coll)d*=.8;d+=bonus;
      if(f.st.near>0){d*=1.5;f.st.near=0}
      if(f.st.sleep>0)f.st.sleep=0;
      B.hitFoe(f,d)}
    const fx=E.fx,n=E.turns||2;
    if(!fx||f.dead){if(!pw&&!fx)f.flash=8;return}
    if((fx==='sleep'||fx==='stun'||fx==='flee')&&boss){VB.note(f,'✕','#ff9a8a');B.tip='bImmune';sfx('bad');return}
    if(fx==='sleep'){f.st.sleep=n;sfx('sleep')}
    else if(fx==='weak'){f.st.weak=n;VB.note(f,'↓')}
    else if(fx==='stun'){f.st.stun=n;VB.note(f,'✶','#ffe48a');B.tween(f,'oy',4,6,'out')}
    else if(fx==='near'){f.st.near=1;VB.note(f,'››','#ffe48a');B.tween(f,'ox',18,10,'out',()=>{f.home=18})}
    else if(fx==='back'){f.st.back=1;VB.note(f,'‹‹');B.tween(f,'ox',-12,10,'out',()=>B.tween(f,'ox',0,14,'io'))}
    else if(fx==='down'){if(f.def.fly){f.st.down=n;VB.note(f,'▼','#ffe48a')}}
    else if(fx==='break'){if(!f.st.broken){f.st.broken=1;VB.note(f,'✕','#ffe48a');B.quake=8;sfx('shatter')}}
    else if(fx==='hold'){f.st.held=1;VB.note(f,'■')}
    else if(fx==='dot'){f.st.dot={n,d:Math.max(1,Math.round(actor.atk*.4))};VB.note(f,'●','#b8e06a')}
    else if(fx==='flee'){if(Math.random()<.3+.6*(1-f.hp/f.max)){f.fled=true;f.hp=0;foeDefeat(B,f)}else{VB.note(f,'✕','#ff9a8a');sfx('bad')}}
    if(E.fn)E.fn(B,f,actor)}
};
NB.rules('verbs',{
  playerTurn(B,done){
    const order=B.up();let k=0;
    const next=()=>{if(battleEnd())return;const a=order[k++];if(!a){B.actor=null;return done()}
      if(a.hp<=0)return next();B.actor=a;this.command(B,a,()=>B.settle(8,()=>stagCheck(()=>{if(B.tip){const t=B.tip;B.tip=null;B.seenTip=B.seenTip||{};if(!B.seenTip[t]){B.seenTip[t]=1;return say([TL(t)],next)}}next()})))};
    next()},
  /* one member's command: root -> who (one of them, or all) -> ending */
  command(B,actor,done){
    const V=NB.cfg.verbs,E=V.endings,again=()=>this.command(B,actor,done);B.target=null;
    for(const k in B.cool||{})if(B.cool[k]<=0)delete B.cool[k];
    const top=[];
    for(const id of actor.roots){const r=NB.roots[id];if(!r)continue;r.id=id;const cd=B.cool&&B.cool[id];
      top.push({m:(r.pow?'★ ':'')+r.m,g:cd?TX('bCool',cd):G(r),v:['root',id,0],dis:!!cd,hideG:true});
      if(r.neg)top.push({m:(r.neg.pow?'★ ':'')+r.m.replace(/-$/,'')+(V.neg?V.neg.m.replace(/^-/,''):''),g:G(r.neg)||G(r),v:['root',id,1],hideG:true})}
    const L0=B.last;if(L0&&L0.actor===actor.id&&V.again&&(L0.all?B.alive().length===L0.n:L0.f&&!L0.f.dead))top.unshift({m:V.again.m+' · '+L0.form,g:G(V.again),v:['again']});
    const sp=(actor.hero?S.specials:[]).filter(id=>NB.specials[id]);
    if(sp.length){const n=TL('bNewen');top.push({m:(n.m||G(n))+' '+'◆'.repeat(S.sp||0)+'◇'.repeat(Math.max(0,(V.spMax||3)-(S.sp||0))),g:n.m?G(n):'',v:['sp']})}
    const hasItems=Object.keys(S.items).some(q=>S.items[q]>0&&NB.items[q]&&(NB.items[q].heal||NB.items[q].use));
    top.push({m:TX('bItems'),v:['items'],dis:!hasItems});
    if(actor===B.up()[0]&&!B.twice)top.push({m:TX('bRun'),v:['run'],dis:!!B.opts.boss});
    const pr=TL('bPrompt');if(B.party.length>1)pr.who=actor.name;
    choose(B.party.length>1?L('',actor.name,...NB.cfg.langs.map(l=>pr[l])):pr,top,pick=>{
      if(pick[0]==='run'){if(Math.random()<.7)return runAway();return say(TL('ranFail'),done)}
      if(pick[0]==='items')return battleItems(B,done,again,actor);
      if(pick[0]==='sp')return this.special(B,actor,done,again);
      if(pick[0]==='again'){const l=B.last;return this.resolve(B,actor,NB.roots[l.root],l.neg,l.all?B.alive():[l.f],l.all,l.ei,done)}
      const root=NB.roots[pick[1]],neg=!!pick[2],alive=B.alive(),base=root.m.replace(/-$/,'')+(neg&&V.neg?V.neg.m.replace(/^-|-$/g,''):'');
      if(root.imp)return this.resolve(B,actor,root,neg,alive,true,-1,done);
      const ending=(targets,all)=>{
        const who=all?TL('bHowMany'):TL('bOne',VB.label(targets[0]));let mh='';
        if(B.hintEnd){B.hintEnd=0;const n=targets.length;mh=' ('+(all&&V.all?V.all.m+' · ':'')+n+' → '+E[VB.endFor(n)].m+')'}
        choose(L('',base+'-___'+mh,...NB.cfg.langs.map(l=>who[l])),E.map((e,i)=>({m:e.m,g:S.hints===0?'':G(e),v:i})).concat([{m:'‹ '+TX('back'),v:'back'}]),ei=>{
          if(ei===null||ei==='back'){B.target=null;return alive.length>1?target():again()}
          this.resolve(B,actor,root,neg,targets,all,ei,done)},true,false)};
      const target=()=>{
        const opts=alive.map((f,i)=>({m:VB.label(f),v:i}));if(V.all)opts.push({m:V.all.m,g:G(V.all),v:'all'});
        choose(L('',base+'-',...NB.cfg.langs.map(l=>NB.strings.bWho[l])),opts,ti=>{
          if(ti===null){B.target=null;return again()}B.target=null;if(ti==='all')ending(alive,true);else{B.target=alive[ti];ending([alive[ti]],false)}},true,false,(i,o)=>{B.target=o&&o.v!=='all'?alive[o.v]:null})};
      if(alive.length>1)target();else{B.target=alive[0];ending([alive[0]],false)}},false,false)},
  /* say it: the ending has to fit; then the word flies and lands */
  resolve(B,actor,root,neg,targets,all,ei,done){
    const V=NB.cfg.verbs,E=V.endings,n=targets.length,need=root.imp?-1:VB.endFor(all?n:1);B.target=null;
    const form=root.imp?(root.form?root.form(neg):root.m):V.form(root,E[ei],neg);
    if(!root.imp&&ei!==need){B.hintEnd=1;NB.emit('answered','ending',false);
      return B.speak(form,[],null,()=>say([all?TL('bWrongAll',n,E[need].m):TL('bWrongOne',VB.label(targets[0]),E[need].m)],done),actor)}
    NB.emit('answered','ending',true);
    const gl=VB.gl(root,neg,Math.max(0,ei));showBanner(form+'!',G(gl));
    S.sp=Math.min(V.spMax||3,(S.sp||0)+1);
    if(root.imp&&root.cool){B.cool=B.cool||{};B.cool[root.id]=root.cool+1}
    const E2=neg?(root.neg||{}):root,fresh=(E2.pow||0)>0&&B.prev1!==root.id&&B.prev2!==root.id&&B.prev1!==undefined;
    let bonus=fresh?(V.variety===undefined?2:V.variety):0;if(B.twice===1&&B.first&&B.first!==root.id&&E2.pow)bonus+=Math.round(actor.atk*.5);
    B.prev2=B.prev1;B.prev1=root.id;B.first=B.first||root.id;
    B.last={actor:actor.id,root:root.id,neg,all,ei,form,n,f:all?null:targets[0]};
    if(fresh)B.float(actor.x,actor.y-62,'+'+(V.variety===undefined?2:V.variety),'#ffe48a');
    B.speak(form,targets,f=>VB.land(actor,root,neg,f,all&&n>1,bonus),()=>{NB.emit('spoken',root,E[ei],targets,neg);
      if(B.twice===2){B.twice=1;return B.settle(8,()=>stagCheck(()=>B.alive().length?this.command(B,actor,done):done()))}
      B.twice=0;B.first=null;done()},actor)},
  special(B,actor,done,back){
    const V=NB.cfg.verbs,opts=S.specials.filter(id=>NB.specials[id]).map(id=>{const s=NB.specials[id];return{m:s.m+'  ·  '+s.cost,g:G(s),v:id,dis:(S.sp||0)<s.cost||(s.twice&&B.usedTwice)}});
    choose(TL('bNewen'),opts,id=>{if(id===null)return back();const s=NB.specials[id];S.sp-=s.cost;showBanner(s.m,G(s));
      if(s.run)return s.run(B,actor,done);
      if(s.twice){B.twice=2;B.usedTwice=1;B.first=null;return this.command(B,actor,done)}
      if(s.heal){actor.pose='cast';actor.poseT=30;for(const m of B.party)if(m.hp>0||s.revive)B.healMember(m,s.heal);return B.wait(30,done)}
      const ts=s.all?B.alive():[B.alive()[0]],pw=s.all||s.one||1;
      B.speak(s.m,ts,f=>{B.vfx(s.vfx||id,f.x,f.y-(f.def.size||28)/2,s.color);if(s.down&&f.def.fly)f.st.down=3;B.hitFoe(f,Math.max(1,actor.atk*pw-(f.def.def||0)))},done,actor)},true,true)},
  /* a foe's turn: what was put on it first, then one of its moves */
  foeTurn(B,f,done){
    const st=f.st;
    if(st.dot){B.hitFoe(f,st.dot.d);if(--st.dot.n<=0)st.dot=null;if(f.dead||f.stag)return B.wait(20,done)}
    if(st.down>0)st.down--;
    if(st.stun>0){st.stun--;VB.note(f,'✶','#ffe48a');return B.wait(24,()=>{if(!st.stun)B.tween(f,'oy',0,6,'out');done()})}
    if(st.held&&!f.def.boss){st.held=0;VB.note(f,'■');return B.wait(24,done)}
    f.n=(f.n||0)+1;   // f.n: how many turns this foe has taken
    if(f.def.turn&&f.def.turn(B,f,done)===true)return;   // the foe's own way of fighting (it must call done)
    const mv=f.def.moves||[{w:1,kind:'hit'}],tot=mv.reduce((a,m)=>a+(m.w||1),0);let r=Math.random()*tot,m=mv[0];for(const q of mv){if((r-=(q.w||1))<0){m=q;break}}
    if(m.kind==='heal'&&f.hp<f.max*.7){const n=m.n||Math.round(f.max*.15);f.hp=Math.min(f.max,f.hp+n);B.float(f.x,f.y-(f.def.size||28),'+'+n,'#a0f0b8');sfx('heal');return B.wait(30,done)}
    if(m.kind==='call'&&NB.foes[m.who]&&B.alive().length<4){sfx('enc');B.addFoe(m.who);return B.wait(34,done)}
    let a=f.def.atk||3;if(st.weak>0){st.weak--;a=Math.ceil(a/2)}if(st.held){st.held=0;a=Math.ceil(a/2)}
    const go=()=>{const up=B.up(),t=up[rnd(up.length)];
      if(st.back){st.back=0;return B.strike(f,0,done,t,true)}
      B.strike(f,Math.max(1,Math.round(a*(m.kind==='big'?(m.pow||1.8):1))+rnd(2)-t.def),done,t)};
    if(m.kind==='big'&&m.tell)return say(m.tell,go);
    go()}
});
function battleItems(B,done,back,actor){
  const opts=Object.keys(S.items).filter(k=>S.items[k]>0&&NB.items[k]&&(NB.items[k].heal||NB.items[k].use)).map(k=>({m:(NB.items[k].m||k)+' ×'+S.items[k],g:G(NB.items[k]),v:k}));
  choose(TL('bItems'),opts,k=>{if(k===null)return back();const it=NB.items[k];
    if(it.heal&&B.party.length>1){   // with companions: who is it for?
      return choose(L('',it.m||k,...NB.cfg.langs.map(l=>NB.strings.bWho[l])),B.party.map((m,i)=>({m:m.name,g:Math.max(0,m.hp)+'/'+m.max,v:i})),i=>{if(i===null)return back();S.items[k]--;B.healMember(B.party[i],it.heal);B.wait(20,done)},true,true)}
    useItem(k);B.wait(20,done)},true,true)}
function useItem(k){const it=NB.items[k];S.items[k]--;
  if(it.use)return it.use();
  if(it.heal){if(B)B.healHero(it.heal);else{S.hp=Math.min(NB.stat.maxHP(),S.hp+it.heal);sfx('heal')}}}
