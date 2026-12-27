/* ============================================================
   NODNARB · game systems
   What a full game needs around the map and the fights, each one fed by the pack:
     shops        openShop({who:'Name', items:[ids], gear:[ids]})        (the games' src/scripts.js shop)
     gear         NB.addGear({id:{m,es,en,p:price,atk:1,def:1,hp:4}})    things worn: they add to the hero's numbers
     the book     NB.addBook({id:{m,es,en,req:'flag',lines:[...]}})      (the games' chillka, src/pause.js BOOK)
     breakdown ÷  NB.addBreakdown({word:{p:[parts],r:[es,en],m:[[es,en],...],ok:1}})   (the games' src/desglose.js)
     tasks        NB.addQuests([{id,t:'title',es,en,from:'flag',done:'flag',at:['map',x,y]}])   (the games' küdaw)
     warps        NB.addWarps([{m,es,en,to:['map',x,y],req:'flag'}])     and the tile 'w' that opens the list
     save slots   cfg.slots (default 3): the title screen lets the player keep several games
   Every word the player reads comes from engine/strings.js and can be replaced by the pack, in the game's own
   language too: NB.text({shopHello:{m:'...',es:'...',en:'...'}}).
   ============================================================ */
NB.gear={};NB.addGear=o=>Object.assign(NB.gear,o);
NB.book={};NB.addBook=o=>Object.assign(NB.book,o);
NB.desg={};NB.addBreakdown=o=>Object.assign(NB.desg,o);
NB.quests=[];NB.addQuests=a=>NB.quests.push(...a);
NB.warps=[];NB.addWarps=a=>NB.warps.push(...a);
/* gear adds to the hero's numbers */
const gearSum=k=>{let n=0;for(const id in S.gear)if(S.gear[id]&&NB.gear[id])n+=(NB.gear[id][k]||0)*S.gear[id];return n};
NB.stat.maxHP=()=>S.baseMax+gearSum('hp');NB.stat.atk=()=>S.baseAtk+gearSum('atk');NB.stat.def=()=>S.baseDef+gearSum('def');
const cur=()=>NB.cfg.currency.m||G(NB.cfg.currency);
const numW=n=>NB.cfg.numWord?NB.cfg.numWord(n):String(n);   // a pack can count in its own language

/* ---------- shop ---------- */
function openShop(o){
  const who=o.who||'',line=(k,...a)=>{const l=TL(k,...a);l.who=who;return l};
  const list=()=>{const opts=[];
    for(const k of o.items||[]){const it=NB.items[k];if(it)opts.push({m:(it.m||k)+'  ·  '+it.p,g:G(it),v:'i:'+k})}
    for(const k of o.gear||[]){const it=NB.gear[k];if(!it)continue;const own=S.gear[k]&&!it.many;opts.push({m:(it.m||k)+'  ·  '+it.p,g:own?TX('shopOwned'):G(it),v:'g:'+k,dis:!!own})}
    const bye=TL('shopLeave');opts.push({m:bye.m||G(bye),g:bye.m?G(bye):'',v:'x'});
    choose(TL('shopHave',S.gold,cur()),opts,v=>{
      if(v===null||v==='x')return say([line('shopBye')],o.then);
      const [t,k]=v.split(':'),it=t==='i'?NB.items[k]:NB.gear[k];
      if(S.gold<it.p){sfx('bad');return say([TL('shopPoor',it.p-S.gold,cur())],list)}
      const no=TL('shopNo'),yes=TL('shopYes');
      if(t==='i'){   // things that are used up: how many?
        const most=Math.floor(S.gold/it.p),qs=[1,2,3,4,5,10].filter(n=>n<=most);if(most>5&&!qs.includes(most))qs.push(most);
        const qo=qs.map(n=>({m:numW(n),g:n+' × '+(it.m||k)+' = '+(n*it.p)+' '+cur(),v:n}));qo.push({m:no.m||G(no),g:no.m?G(no):'',v:0});
        return choose(L('',(it.m||k)+' · '+it.p+' '+cur(),...NB.cfg.langs.map(l=>(NB.strings.shopHowMany[l]||'').replace('{0}',S.items[k]||0))),qo,n=>{
          if(!n)return list();S.gold-=it.p*n;giveItem(k,n);persist();sfx('pick');say([line('shopThanks')],list)},true,false)}
      choose(L('',(it.m||k)+' · '+it.p+' '+cur(),...NB.cfg.langs.map(l=>NB.strings.shopAsk[l]||'')),[{m:yes.m||G(yes),g:yes.m?G(yes):'',v:1},{m:no.m||G(no),g:no.m?G(no):'',v:0}],y=>{
        if(!y)return list();S.gold-=it.p;S.gear[k]=(S.gear[k]||0)+1;if(it.hp)S.hp+=it.hp;persist();sfx('pick');NB.emit('bought',k);say([line('shopThanks')],list)},true,false)},true,false)};
  say([line('shopHello')],list)}

/* ---------- the book ---------- */
const bookKeys=()=>Object.keys(NB.book).filter(k=>!NB.book[k].req||flag(NB.book[k].req));
function openBook(back){const h=TL('bookHead');
  choose(h,bookKeys().map(k=>({m:NB.book[k].m,g:G(NB.book[k]),v:k})).concat([{m:TX('close'),v:'x'}]),k=>{
    if(!k||k==='x')return back&&back();
    const b=NB.book[k];say(typeof b.lines==='function'?b.lines():b.lines,()=>openBook(back))},true)}

/* ---------- word breakdown (÷) ----------
   A line in the game's language can be opened into its words' parts. Only entries marked ok:1 (checked by a
   person) are shown to players; the rest are shown in the master copy only, with a warning, as in the games. */
function desgWords(m){if(!m)return[];const out=[],seen=new Set();
  for(const t of String(m).split(/\s+/)){const k=t.toLowerCase().replace(/^[^\p{L}']+|[^\p{L}']+$/gu,''),d=NB.desg[k];
    if(!d||seen.has(k)||d.p.length<2||!(d.ok||window.NB_MASTER))continue;seen.add(k);out.push([t.replace(/[¡!¿?.,;:«»"“”()…]/g,''),d])}return out}
function desgOpen(list){const pn=$('desgp'),li=Math.max(0,NB.cfg.langs.indexOf(S&&S.gloss||LANG)),h=[];
  for(const [w,d] of list){const gl=[d.r[li]||d.r[0]].concat(d.m.map(x=>x[li]||x[0]));
    h.push('<div class="dw"><b>'+esc(w)+(d.ok?'':' <span class="dwarn">⚠</span>')+'</b><div class="dilg">'+d.p.map((p,i)=>'<span><em>'+(i?'-':'')+esc(p)+'</em><i>'+esc(gl[i]||'')+'</i></span>').join('')+'</div></div>')}
  if(list.some(x=>!x[1].ok))h.push('<div class="dnote">⚠ '+esc(TX('desgUnchecked'))+'</div>');
  pn.innerHTML=h.join('');pn.style.display='block';sfx('move');
  const prev=active,close=()=>{if(pn.style.display==='none')return;pn.style.display='none';active=prev};
  active={kind:'desg',a:close,b:close};pn.onclick=e=>{e.stopPropagation();close()};
  pn.onpointerup=e=>{e.stopPropagation();e.preventDefault();close()}}
NB.on('line',l=>{   // the ÷ button on the dialogue box
  let ds=dlg.querySelector('.ds');if(!ds){ds=document.createElement('button');ds.className='ds';ds.textContent='÷';dlg.appendChild(ds)}
  const dw=desgWords(l.m);ds.style.display=dw.length?'':'none';dlg.classList.toggle('hasds',dw.length>0);
  ds.onclick=e=>{e.stopPropagation();const pn=$('desgp');if(pn.style.display!=='none'&&active&&active.kind==='desg'){active.a();return}desgOpen(dw)}});

/* ---------- tasks ----------
   A task is open from its 'from' flag (or from the start) until its 'done' flag; both may be functions.
   The first open task is shown small at the top of the map, and all of them in the pause menu. */
const qOn=(q,k)=>{const v=q[k];return v===undefined?k==='from':typeof v==='function'?!!v():flag(v)};
/* a pack whose tasks are worked out as the story goes gives a function instead: NB.addQuestSource(F=>[{t,done,es,en,at}]) */
NB.questSources=[];NB.addQuestSource=f=>NB.questSources.push(f);
const questList=()=>NB.quests.filter(q=>qOn(q,'from')).map(q=>({q,done:qOn(q,'done')})).concat(...NB.questSources.map(f=>(f(S.flags)||[]).map(q=>({q,done:!!q.done}))));
function openQuests(back){const ls=questList().sort((a,b)=>a.done-b.done).map(({q,done})=>L('',(done?'■ ':'▶ ')+(q.t||''),...NB.cfg.langs.map(l=>(done?(NB.strings.questDone[l]||'')+' ':'')+(q[l]||''))));
  say(ls.length?ls:[TL('questNone')],back)}
NB.on('mapDraw',c=>{if(!(NB.quests.length||NB.questSources.length)||active)return;const cur2=questList().find(x=>!x.done);if(!cur2)return;
  const t='▶ '+(cur2.q.t||G(cur2.q));c.font='bold 7px ui-monospace,Menlo,monospace';const w=Math.ceil(c.measureText(t).width)+10,x=Math.round(LW/2-w/2);
  c.fillStyle='rgba(17,14,48,.78)';c.fillRect(x,3,w,11);c.fillStyle='#e2c27a';c.fillRect(x,3,w,1);c.fillRect(x,13,w,1);c.fillStyle='#ffe9b0';c.textBaseline='top';c.fillText(t,x+5,5);
  /* a small arrow at the edge of the screen toward the task's place, when it is on this map */
  const at=cur2.q.at;if(at&&at[0]===CUR){const px=at[1]*T+8-camX,py=at[2]*T+8-camY;if(px<0||py<0||px>LW||py>LH){const ax=clamp(px,10,LW-10),ay=clamp(py,22,LH-10);if(frame%40<28){c.fillStyle='#000';c.fillRect(ax-3,ay-3,7,7);c.fillStyle='#ffe48a';c.fillRect(ax-2,ay-2,5,5)}}
    else if(frame%40<28){c.fillStyle='#ffe48a';c.fillRect(Math.round(px)-1,Math.round(py)-22-(frame%20<10?1:0),3,3);c.fillRect(Math.round(px),Math.round(py)-19-(frame%20<10?1:0),1,2)}}});

/* ---------- warps ---------- */
function warpMenu(){const opts=NB.warps.filter(w=>(!w.req||flag(w.req))&&!(w.to[0]===CUR&&Math.abs(w.to[1]-P.x)+Math.abs(w.to[2]-P.y)<3)).map(w=>({m:w.m||G(w),g:w.m?G(w):'',v:w.to}));
  const stay=TL('warpStay');opts.push({m:stay.m||G(stay),g:stay.m?G(stay):'',v:'x'});
  choose(TL('warpAsk'),opts,v=>{if(!v||v==='x')return;sfx('cast');loadMap(v[0],v[1],v[2])},true,true)}
NB.tile('w',{walk:false,paint(c,px,py){ell(c,px+8,py+12,7,3.4,'rgba(120,220,255,.22)')},light:20,
  prop(x,y,f){const t=Math.floor(f/8)%4;return obj('warp'+t,16,22,c=>{   // a ring of standing stones with a light that turns
    for(const [a,b,h] of [[2,14,7],[6,16,8],[11,16,8],[14,14,7]]){R(c,a-1,b-h,3,h,'#8e8e98');R(c,a-1,b-h,3,1,'#c8c8d4');R(c,a+1,b-h+1,1,h-1,'#5a5a66')}
    const q=[[4,8],[8,5],[12,8],[8,10]][t];R(c,q[0],q[1],2,2,'#c8f4ff');R(c,[8,12,8,4][t],[10,8,5,8][t],1,1,'#78dcff')},'#22222a')},pdy:-6,
  act(){warpMenu()}});

/* ---------- save slots ---------- */
function slotInfo(n){const s=loadSave(n);if(!s)return null;const m=NB.maps[s.map],h=NB.cfg.heroes[s.hero]||{};
  return {s,label:(h.name||s.name||'')+' · '+TX('pHead',s.lvl),where:m&&m.name?(m.name.m||G(m.name)):s.map}}
function slotMenu(kind,cb){   // kind 'new' or 'load'; cb(slot) or cb(null)
  const n=NB.cfg.slots||1,opts=[];
  for(let i=1;i<=n;i++){const inf=slotInfo(i);if(kind==='load'&&!inf)continue;opts.push({m:i+' · '+(inf?inf.label:TX('slotEmpty')),g:inf?inf.where:'',v:i})}
  opts.push({m:TX('back'),v:0});
  choose(TL(kind==='new'?'slotNew':'slotLoad'),opts,v=>cb(v||null),true,true)}
