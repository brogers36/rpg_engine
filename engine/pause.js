/* ============================================================
   NODNARB · pause menu
   Items, the words the player knows, settings (help language, glosses, music), back to the title.
   A pack adds its own entries with NB.pauseEntry({label:()=>'text', run(){...}}).
   ============================================================ */
NB.pauseExtra=[];NB.pauseEntry=o=>NB.pauseExtra.push(o);
function openPause(){
  if(mode!=='map'||active)return;persist();sfx('move');
  const o=[{m:TX('pItems'),v:'items'},{m:TX('pWords'),v:'words',dis:!S.roots.length}];
  if(NB.quests.length||NB.questSources.length)o.push({m:TX('pQuests'),v:'quests'});
  if(bookKeys().length){const b=TL('pBook');o.push({m:b.m||G(b),g:b.m?G(b):'',v:'book'})}
  o.push({m:TX('pStatus'),v:'status'},{m:TX('pSettings'),v:'set'});
  NB.pauseExtra.forEach((e,i)=>o.push({m:e.label(),v:'x'+i}));
  o.push({m:TX('pTitle'),v:'title'});
  choose(L('',S.name,...NB.cfg.langs.map(l=>(NB.strings.pHead[l]||'').replace('{0}',S.lvl))),o,v=>{
    if(v===null)return;
    if(v==='items'){const ks=Object.keys(S.items).filter(k=>S.items[k]>0);
      if(!ks.length)return say(TL('pNoItems'),openPause);
      return choose(TL('pItems'),ks.map(k=>({m:(NB.items[k]&&NB.items[k].m||k)+' ×'+S.items[k],g:G(NB.items[k]),v:k,dis:!(NB.items[k]&&(NB.items[k].heal||NB.items[k].use))})),k=>{if(k!==null)useItem(k);openPause()},true,true)}
    if(v==='words')return choose(TL('pWords'),S.roots.map(id=>({m:NB.roots[id].m,g:G(NB.roots[id]),v:id})),()=>openPause(),true,false);
    if(v==='status'){const g=Object.keys(S.gear).filter(k=>S.gear[k]&&NB.gear[k]).map(k=>(NB.gear[k].m||k)+(S.gear[k]>1?' ×'+S.gear[k]:'')).join(', ');
      return say([TL('pStat',S.lvl,S.hp,NB.stat.maxHP(),NB.stat.atk(),NB.stat.def(),S.xp,NB.stat.xpNeed())].concat(g?[N(...NB.cfg.langs.map(()=>g))]:[]),openPause)}
    if(v==='quests')return openQuests(openPause);
    if(v==='book')return openBook(openPause);
    if(v==='set')return pauseSettings();
    if(v==='title'){persist();return toTitle()}
    if(v[0]==='x')return NB.pauseExtra[+v.slice(1)].run()},true,false)}
function pauseSettings(){
  const ls=NB.cfg.langs;
  choose(TL('pSettings'),[{m:TX('sLang')+': '+S.gloss.toUpperCase(),v:'lang',dis:ls.length<2},{m:TX(S.nogloss?'sGlossOff':'sGlossOn'),v:'gloss'},{m:TX(AU.muted?'sMusOff':'sMusOn'),v:'mus'}],v=>{
    if(v===null)return openPause();
    if(v==='lang'){S.gloss=ls[(ls.indexOf(S.gloss)+1)%ls.length];LANG=S.gloss}
    if(v==='gloss')S.nogloss=S.nogloss?0:1;
    if(v==='mus')toggleMute();
    persist();pauseSettings()},true,true)}
