/* ============================================================
   NODNARB · rules "verbs"
   The battle system the trilogy shares: a command is a verb root plus an ending, and the ending must agree with
   how many foes it is spoken to. The language is not in the engine: the pack gives its roots (NB.addRoots) and,
   in cfg.verbs, its endings and how a root and an ending join:
     cfg.verbs={ endings:[{m:'-x',n:1,es:'a uno',en:'to one'},{m:'-y',n:2,...},{m:'-z',n:3,...}],   n:3 means "three or more"
                 form:(root,ending)=>'the spoken command' }
   A root: {m:'root-',es,en,pow:1}  pow multiplies the damage; fx:'sleep'|'weak' with turns:N adds a state;
   vfx:'name' plays the drawn effect art/vfx/<name>/ over each foe (default: the root's own id); color tints the
   engine's sparks when there is no drawn effect.
   The player knows the roots in S.roots. A wrong ending for the number of foes loses the turn.
   ============================================================ */
NB.rules('verbs',{
  playerTurn(B,done){
    const V=NB.cfg.verbs,again=()=>this.playerTurn(B,done);B.guard=false;B.target=null;
    const top=S.roots.map(id=>{const r=NB.roots[id];return{m:r.m,g:G(r),v:['root',id],hideG:true}});
    const hasItems=Object.keys(S.items).some(k=>S.items[k]>0&&NB.items[k]&&(NB.items[k].heal||NB.items[k].use));
    top.push({m:TX('bItems'),v:['items'],dis:!hasItems});
    top.push({m:TX('bRun'),v:['run'],dis:!!B.opts.boss});
    choose(TL('bPrompt'),top,pick=>{
      if(pick[0]==='run'){if(Math.random()<.7)return runAway();return say(TL('ranFail'),done)}
      if(pick[0]==='items')return battleItems(B,done,again);
      const root=NB.roots[pick[1]],alive=B.alive();
      const ends=V.endings.map((e,i)=>({m:V.form(root,e),g:G(e),v:i,hideG:false}));
      choose(L('',root.m,...NB.cfg.langs.map(l=>root[l])),ends,ei=>{
        if(ei===null)return again();
        const e=V.endings[ei],spoken=V.form(root,e);
        const speak=targets=>{
          B.target=null;
          const fits=e.n>=3?alive.length>=3:alive.length>=e.n&&targets.length===e.n;
          if(!fits)return B.speak(spoken,[],null,()=>say(TL('bMiss',spoken),done));   // the word falls apart in the air
          B.speak(spoken,targets,f=>{   // as the word reaches each foe
            const sz=f.def.size||28,pw=root.pow===undefined?1:root.pow;
            B.vfx(root.vfx||pick[1],f.x,f.y-sz/2,root.color);
            if(root.fx==='sleep')f.st.sleep=root.turns||2;else if(root.fx==='weak')f.st.weak=root.turns||2;
            if(pw>0)B.hitFoe(f,Math.max(1,NB.stat.atk()*pw*(.85+Math.random()*.3)-(f.def.def||0))*(targets.length>1?.8:1));
            else{f.flash=10;sfx(root.fx==='sleep'?'sleep':'block')}
          },()=>{NB.emit('spoken',root,e,targets);done()})};
        if(e.n===1&&alive.length>1){   // one foe among several: point at it
          const opts=alive.map((f,i)=>({m:(f.def.m||G(f.def))+' '+(i+1),v:i}));
          choose(L('',spoken,...NB.cfg.langs.map(l=>NB.strings.bWho[l])),opts,ti=>{if(ti===null){B.target=null;return again()}speak([alive[ti]])},true,false,(i)=>{B.target=alive[i]})}
        else speak(e.n===1?[alive[0]]:alive.slice(0,e.n>=3?alive.length:e.n))},true,true)},false,false)}
});
function battleItems(B,done,back){
  const opts=Object.keys(S.items).filter(k=>S.items[k]>0&&NB.items[k]&&(NB.items[k].heal||NB.items[k].use)).map(k=>({m:(NB.items[k].m||k)+' ×'+S.items[k],g:G(NB.items[k]),v:k}));
  choose(TL('bItems'),opts,k=>{if(k===null)return back();useItem(k);B.wait(20,done)},true,true)}
function useItem(k){const it=NB.items[k];S.items[k]--;
  if(it.use)return it.use();
  if(it.heal){if(B)B.healHero(it.heal);else{S.hp=Math.min(NB.stat.maxHP(),S.hp+it.heal);sfx('heal')}}}
