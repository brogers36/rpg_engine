/* ============================================================
   Ñampulkafe on Nodnarb · the floors of the caves, as the games build them (src/kuycaves.js), and what goes with them
   Only what Pire lolo uses is here: the builder itself (whole), the echo stones, the slab they move, the konew door.
   Ice is the engine's own tile. Ash, the flood, arches, flames and jars, smoke and threads come with their caves.
   ============================================================ */
/* Copied character for character from Ñampulkafe (brogers36/nampulkafe, commit 068464d) by a script; the few places
   where a line had to change for Nodnarb are listed at the top of compat.js. No Mapudungun here is new. */

/* ---- ui.js ---- */
const PRAISE=[{m:'Kümey!',es:'¡Bien!',en:'Good!'},{m:'Tuteley!',es:'¡Muy bien hecho!',en:'Well done!'}];
let praiseI=0;const praise=()=>{const p=PRAISE[praiseI++%2];return L('',p.m,p.es,p.en)};
/* ---- kuycaves.js: the builder ---- */
const KC_CH={'#':'%',' ':'%','.':'_','<':'_','^':'_','>':'S','e':'_','M':'_','b':'_',',':'‚','*':'✱','a':'α','w':'ω','l':'λ','T':'π','f':'φ','j':'ψ','v':'ν','t':'θ','x':'ϑ','s':'ε','p':'η','q':'η','r':'η','u':'η','D':'Δ','W':'Ŵ'};
let KCS={last:null,board:-1,from:null,echo:[]};
function kcBuild(id,sp){const m=MAPS[id];if(!m)return;
  const old={chests:m.chests||{},signs:m.signs||{},konew:m.konew||{},stones:m.stones||{},pz:m.pz,ents:m.ents||[]};
  const roam=old.ents.filter(e=>e.kind==='enemy'&&!e.fixed&&!e.mini&&!e.boss),mini=old.ents.find(e=>e.kind==='enemy'&&e.mini),ents=old.ents.filter(e=>e.kind!=='enemy');
  const kc={skin:sp.skin,smoke:sp.smoke?1:0,warps:{},wcol:{},arch:{},boards:[],bOf:{},echo:[],vents:[],jars:0,alias:{}},rows=[],ch={},sg={},kn={},st={},pzt={};
  let ci=0,si=0,ki=0,hi=0,ei=0;const wp={},ash=[],dd=[],spk=[],wst=[],ar=[],backs=[];
  sp.rows.forEach((r,y)=>{let o='';for(let x=0;x<r.length;x++){const c=r[x],k=x+','+y;let t=KC_CH[c]||c;
    if(c==='<')kc.entry=[x,y];else if(c==='^')kc.up=[x,y];
    else if(c==='C'){const v=sp.chests[ci++];ch[k]=old.chests[v]||v;if(old.chests[v]&&v!==k)kc.alias[k]=v}
    else if(c==='I'){const v=sp.signs[si++];sg[k]=typeof v==='string'?old.signs[v]:[N(v[0],v[1])]}
    else if(c==='K')kn[k]=old.konew[sp.konew[ki++]];
    else if(c==='H')st[k]=old.stones[sp.stones[hi++]];
    else if(c>='1'&&c<='9'){if(sp.pz){pzt[k]=Object.assign({},old.pz.tiles[sp.pz[+c-1]]);t=old.pz.kind}else{(wp[c]=wp[c]||[]).push([x,y]);t='τ'}}
    else if(c==='e'){ents.push({kind:'enemy',x,y,party:roam[ei%roam.length].party.slice()});ei++}
    else if(c==='M'){if(mini)ents.push(Object.assign({},mini,{x,y}))}
    else if(c==='a')ash.push([x,y]);else if(c==='D')dd.push([x,y]);else if(c==='s')spk.push([x,y]);
    else if('pqru'.includes(c))wst.push([x,y,'pqru'.indexOf(c)]);else if(c==='t'||c==='x')ar.push([x,y,c==='t']);else if(c==='b')backs.push([x,y]);
    else if(c==='v')kc.vents.push(k);else if(c==='j')kc.jars++;
    else if(c==='W'&&typeof KQ_WALLS!=='undefined'){const w=KQ_WALLS.find(w=>w.map===id);if(w){w.x=x;w.y=y}}
    o+=t}rows.push(o)});
  const md=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
  for(const d in wp){const [a,b]=wp[d];kc.warps[a[0]+','+a[1]]=b;kc.warps[b[0]+','+b[1]]=a;kc.wcol[a[0]+','+a[1]]=kc.wcol[b[0]+','+b[1]]=KC_THREAD[+d]}
  for(const a of ash){const k=a[0]+','+a[1];if(k in kc.bOf)continue;const b={tiles:[],doors:[]},q=[a];kc.bOf[k]=kc.boards.length;
    while(q.length){const c=q.pop();b.tiles.push(c);for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]){const n=[c[0]+dx,c[1]+dy],nk=n[0]+','+n[1];if(!(nk in kc.bOf)&&ash.some(t=>t[0]===n[0]&&t[1]===n[1])){kc.bOf[nk]=kc.boards.length;q.push(n)}}}
    kc.boards.push(b)}
  spk.forEach((s,i)=>kc.echo.push({sp:s,stones:[],doors:[],words:sp.echo[i]}));
  for(const w of wst){let b=0;spk.forEach((s,i)=>{if(md(w,s)<md(w,spk[b]))b=i});kc.echo[b].stones.push(w)}
  for(const d of dd){let best=null,bd=1e9;kc.boards.forEach(b=>{const v=Math.min(...b.tiles.map(t=>md(d,t)));if(v<bd){bd=v;best=b}});kc.echo.forEach(e=>{const v=md(d,e.sp);if(v<bd){bd=v;best=e}});if(best)best.doors.push(d)}
  {ar.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);let g=-1,k=0,last=null;for(const a of ar){if(!last||last[1]!==a[1]||a[0]-last[0]>2){g++;k=0}const cl=sp.arch[g][k++];
    let bk=kc.entry;if(backs.length){bk=backs[0];for(const b of backs)if(md(a,b)<md(a,bk))bk=b}
    kc.arch[a[0]+','+a[1]]={m:cl[0],es:cl[1],en:cl[2],ok:a[2],back:bk};last=a}}
  for(const k in kc.alias){const [ox,oy]=kc.alias[k].split(',').map(Number),t=rows[oy]&&rows[oy][ox];if(t&&'PCKkLx'.includes(t))delete kc.alias[k]}   // the lists of secrets look for a chest by its old place
  m.rows=rows;m.w=rows[0].length;m.h=rows.length;m.chests=ch;m.signs=sg;m.konew=kn;m.stones=st;m.ents=ents;m.kc=kc;
  if(sp.pz)m.pz=Object.assign({},old.pz,{tiles:pzt});else m.pz=undefined;
  for(const k in MAPS){const n=MAPS[k];if(n===m)continue;const below=!!(m.stairs&&m.stairs.to===k);
    const fix=o=>{if(o&&o.to===id){const p=below?kc.up:kc.entry;o.x=p[0];o.y=p[1]}};
    for(const f of ['edges','doors'])if(n[f])for(const d in n[f])fix(n[f][d]);fix(n.stairs)}}
/* ---- kuycaves.js: state ---- */
const kcKey=(x,y)=>'kc:'+CUR+':'+x+','+y;
function kcWater(){const dr=!!S.flags['kc:'+CUR+':w'];for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const r=M.rows[y][x];if(r==='ω')grid[y][x]=dr?'δ':'ω';else if(r==='λ')grid[y][x]=dr?'γ':'λ'}}
function kcOpen(doors){for(const d of doors)if(grid[d[1]][d[0]]==='Δ')grid[d[1]][d[0]]=M.floor}
function kcApply(){const k=M.kc,F=S.flags;if(!k)return;
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const c=grid[y][x];if((c==='φ'||c==='ψ')&&F[kcKey(x,y)])grid[y][x]=M.floor}
  k.boards.forEach((b,i)=>{if(F['kc:'+CUR+':b'+i]){for(const t of b.tiles)grid[t[1]][t[0]]=M.floor;kcOpen(b.doors)}});
  k.echo.forEach((e,i)=>{if(F['kc:'+CUR+':e'+i])kcOpen(e.doors)});
  kcWater();KCS={last:[P.x,P.y],board:-1,from:null,echo:k.echo.map(()=>({n:0,lit:{}}))}}
/* ---- kuycaves.js: the echo stones and the slab ---- */
function kcEchoOf(tx,ty){const k=M.kc;for(let i=0;i<k.echo.length;i++){const e=k.echo[i];if(e.sp[0]===tx&&e.sp[1]===ty)return [i,e,-1];const j=e.stones.findIndex(s=>s[0]===tx&&s[1]===ty);if(j>=0)return [i,e,e.stones[j][2]]}return null}
function kcGl(w){return S.gloss==='en'?w[2]:w[1]}
const TILEX={};
TILEX['ε']={act(tx,ty){const q=kcEchoOf(tx,ty);if(!q)return;const [i,e]=q;
    if(S.flags['kc:'+CUR+':e'+i])return say([L('Kura',e.words.map(w=>w[0]).join('... ')+'...','La piedra repite sus palabras, tranquila.','The stone repeats its words, at peace.')]);
    KCS.echo[i]={n:0,lit:{}};
    say([L('Kura',e.words.map(w=>w[0]).join('... ')+'...','La piedra dice '+e.words.length+' palabras, despacio.','The stone says '+e.words.length+' words, slowly.'),
      N('Y el eco las devuelve al revés: la última primero. Toca las piedras de alrededor en el orden del eco.','And the echo gives them back the other way round: the last one first. Touch the stones around it in the order of the echo.')])}};
TILEX['η']={act(tx,ty){const q=kcEchoOf(tx,ty);if(!q)return;const [i,e,j]=q,st=KCS.echo[i],w=e.words[j];
    if(S.flags['kc:'+CUR+':e'+i])return say([L('',w[0],kcGl(w)+'.',kcGl(w)+'.')]);
    if(st.lit[j])return;
    if(j===e.words.length-1-st.n){st.lit[j]=1;st.n++;sfx('ok');
      if(st.n>=e.words.length){S.flags['kc:'+CUR+':e'+i]=1;kcOpen(e.doors);sfx('lvl');persist();
        return say([L('',w[0]+'!','«'+w[0]+'»: '+w[1]+'. El eco se queda callado, y una piedra se corre.','"'+w[0]+'": '+w[2]+'. The echo falls silent, and a stone slides away.'),praise()])}
      return say([L('',w[0],'«'+w[0]+'»: '+w[1]+'. La piedra se enciende.','"'+w[0]+'": '+w[2]+'. The stone lights up.')])}
    KCS.echo[i]={n:0,lit:{}};sfx('bad');
    say([N('Las piedras se apagan. Ese no era el orden del eco.','The stones go dark. That was not the order of the echo.'),N('Pista: escucha otra vez la piedra que habla. El eco empieza por la última palabra.','Hint: listen again to the stone that speaks. The echo begins with the last word.')])}};
TILEX['Δ']={act(){say([N('Una losa de piedra cierra el paso. No tiene cerradura ni figura: algo cerca la tiene que mover.','A stone slab closes the way. It has no lock and no carving: something nearby must move it.')])}};
function kcDoorPic(c,X,Y){R(c,X+1,Y-4,14,19,'#3a3a40');R(c,X+2,Y-3,12,17,'#5a5a64');R(c,X+2,Y-3,12,2,'#7a7a86');R(c,X+4,Y+1,8,1,'#44444c');R(c,X+4,Y+6,8,1,'#44444c');R(c,X+7,Y-1,2,13,'#44444c')}
/* ---- kuycaves.js KC_SKIN.ifun (Pire lolo wears it: src/nammove.js): its rocks are icicles ---- */
function kcIceRock(c,X,Y,v){for(const [a,b,h,col] of [[3,6,9,'#8fc4e8'],[8,3,12,'#b8e0f8'],[11,7,7,'#6aa4d0']]){c.fillStyle=col;c.beginPath();c.moveTo(X+a,Y+15);c.lineTo(X+a+2,Y+15-h);c.lineTo(X+a+4,Y+15);c.fill()}R(c,X+9,Y+5,1,6,'#f0fbff');R(c,X+4,Y+9,1,3,'#e0f4ff')}
/* ---- scripts.js: a konew door ---- */
function konew(x,y,K){
  say([K.q],()=>ask());
  function ask(){
    const opts=K.opts.map((o,k)=>({m:o.m,g:G(o),v:k}));
    for(let a=opts.length-1;a>0;a--){const b=rnd(a+1);[opts[a],opts[b]]=[opts[b],opts[a]]}
    choose(L('','Chem am ta tatey?','¿Qué será?','What could it be?'),opts,v=>{
      if(v===null)return;
      if(K.opts[v].ok){setTileFlag(x,y);sfx('door');const ls=[praise(),N('La puerta del konew se abre.','The konew door opens.')];
        if(K.reward==='piwke')return gainPiwke(ls);
        persist();say(ls)}
      else{sfx('bad');say([N('La puerta no se mueve. Piensa otra vez.','The door does not move. Think again.')],ask)}
    },true,true);
  }
}
/* ---- kuystage.js: mürke, and the chest that holds it ---- */
const KY_MURKE={m:'mürke',es:'harina tostada: Liwen recupera 10 de newen (tú, 4)',en:'toasted flour: Liwen recovers 10 newen (you, 4)',p:12};
function kyMurkeChest(){S.items.murke=(S.items.murke||0)+2;S.gold+=25;persist();sfx('pick');return say([L('','Mürke','Dos bolsitas de mürke y epu mari kechu (25) ngülliw.','Two little bags of mürke and epu mari kechu (25) ngülliw.')])}
