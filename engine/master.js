/* ============================================================
   NODNARB · master copy (python3 tools/build.py <game> --master)
   The testing copy every game has had: jump to any map, heal, get coins and keys, learn every root, see and
   change flags. Its saves are kept apart from the player copy's.
   ============================================================ */
(function(){
  const box=document.createElement('div');box.id='master';document.body.appendChild(box);
  const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=e=>{e.stopPropagation();f();b.blur()};box.appendChild(b);return b};
  const sel=document.createElement('select');box.appendChild(sel);
  const fill=()=>{sel.innerHTML='<option value="">map…</option>'+Object.keys(NB.maps).map(k=>'<option>'+k+'</option>').join('')};
  NB.on('ready',fill);
  const need=()=>{if(!S){startGame(newState(HERO))}};
  sel.onchange=()=>{const id=sel.value;sel.value='';sel.blur();if(!id)return;need();active=null;dlg.style.display='none';menu.style.display='none';
    const m=NB.maps[id];let x=1,y=1;if(m.masterAt){[x,y]=m.masterAt}else{loadMap(id,0,0);out:for(y=0;y<M.h;y++)for(x=0;x<M.w;x++)if(walkable(x,y)&&!entAt(x,y))break out}
    loadMap(id,x,y)};
  btn('♥',()=>{need();S.hp=NB.stat.maxHP()});
  btn('+100',()=>{need();S.gold+=100});
  btn('🗝',()=>{need();S.keys++});
  btn('words',()=>{need();S.roots=Object.keys(NB.roots)});
  btn('lvl+',()=>{need();NB.stat.levelUp()});
  btn('flags',()=>{need();const t=prompt('flags (JSON)',JSON.stringify(S.flags));if(t){try{S.flags=JSON.parse(t);loadMap(CUR,P.x,P.y)}catch(e){alert(e)}}});
  btn('wipe',()=>{if(confirm('Delete the master saves?')){for(let i=1;i<=(NB.cfg.slots||1);i++)localStorage.removeItem(slotKey(i));location.reload()}});
})();
