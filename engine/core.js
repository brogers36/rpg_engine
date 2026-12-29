/* ============================================================
   NODNARB · core
   Screen, state, saves, languages, helpers, and the registry that game packs fill in.
   Drawn from the engine that grew inside Kewün Newen, Kuyfi Mapu and Ñampulkafe (src/core1.js, state.js).
   Rule of the engine: nothing in engine/ names a place, a person, a word or an enemy of any game.
   ============================================================ */
const NB={version:'0.19.0',cfg:null,maps:{},roots:{},foes:{},items:{},songs:{},strings:{},rulesets:{},hooks:{},tiles:{}};
const T=16,LH=224;let LW=256,W=512,H=448;
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
/* the low-resolution frame every scene draws into; present() blows it up by a whole number, then fits it once
   ("sharp bilinear"), so every game pixel comes out the same size on any screen */
const LO=document.createElement('canvas');LO.width=LW;LO.height=LH;const lx=LO.getContext('2d');lx.imageSmoothingEnabled=false;
let UPK=2,HDK=1;const UP=document.createElement('canvas'),upx=UP.getContext('2d');
function setBacking(si){const dpr=Math.min(2,window.devicePixelRatio||1),bw=Math.max(W,Math.round(LW*si*dpr)),bh=Math.max(H,Math.round(LH*si*dpr));
  if(cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh}upKfit()}
function upKfit(){UPK=Math.max(1,Math.floor(cv.width/LO.width+1e-6));const uw=LO.width*UPK,uh=LO.height*UPK;if(UP.width!==uw||UP.height!==uh){UP.width=uw;UP.height=uh}upx.imageSmoothingEnabled=false}
function present(){
  if(UP.width!==LO.width*UPK||UP.height!==LO.height*UPK||UP.width>cv.width)upKfit();
  ctx.setTransform(1,0,0,1,0,0);
  if(cv.width===UP.width&&cv.height===UP.height){ctx.imageSmoothingEnabled=false;ctx.drawImage(LO,0,0,cv.width,cv.height)}
  else if(UPK===1){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';ctx.drawImage(LO,0,0,cv.width,cv.height)}
  else{upx.imageSmoothingEnabled=false;upx.drawImage(LO,0,0,UP.width,UP.height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';ctx.drawImage(UP,0,0,cv.width,cv.height)}
}
/* the view is always 224 game pixels tall; its width follows the screen's shape (256 to 400) */
function setView(lw){
  lw=Math.max(256,Math.min(400,Math.round(lw/2)*2));if(lw===LW)return false;
  LW=lw;W=LW*2;LO.width=LW*HDK;LO.height=LH*HDK;lx.imageSmoothingEnabled=false;
  $('screen').style.setProperty('--lw',LW);return true}
function fit(){
  const pad=matchMedia('(hover:hover) and (pointer:fine)').matches?60:14;
  const aw=innerWidth-12,ah=Math.max(1,innerHeight-pad);
  setView(Math.round(224*aw/ah));
  const s=Math.max(1,Math.min(aw/LW,ah/224)),si=s>=2?Math.floor(s*2)/2:s;
  $('screen').style.setProperty('--s',si);setBacking(si)}

/* ---------- small helpers ---------- */
const rnd=n=>Math.floor(Math.random()*n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const h2=(x,y,s)=>{let n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul((s|0)+7,982451653))|0;n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return (n>>>0)/4294967296};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g]};

/* ---------- running state ---------- */
let S=null;            // the saved game (plain JSON)
let mode='title';      // 'title' | 'map' | 'battle' | a mode a pack registers with NB.scene()
let active=null;       // the dialogue or menu that has the controls: {a(),b(),mv(d)}
let frame=0,fade=0;
NB.scenes={};          // extra modes: NB.scene('name',{update(),draw(c)})
NB.scene=(name,o)=>{NB.scenes[name]=o};

/* ---------- languages ----------
   Every line has the game's language (m) and one gloss per help language. The order of the help languages is the
   game's cfg.langs, so L(who,m,es,en) and N(es,en) read exactly as they do in the four games. */
let LANG='es';
const L=(who,m,...g)=>{const o={who,m};(NB.cfg?NB.cfg.langs:['es','en']).forEach((l,i)=>{if(g[i]!==undefined)o[l]=g[i]});return o};
const N=(...g)=>L('','',...g);
function G(o){if(!o)return'';if(typeof o==='string')return o;const l=S&&S.gloss||LANG;if(o[l]!==undefined)return o[l];for(const k of NB.cfg.langs)if(o[k]!==undefined)return o[k];return''}
/* engine texts (menus, system messages): packs may replace or translate any of them with NB.text({...}) */
NB.text=o=>{for(const k in o)NB.strings[k]=Object.assign(NB.strings[k]||{},o[k])};
const TX=(k,...a)=>{let s=G(NB.strings[k])||k;a.forEach((v,i)=>{s=s.replace('{'+i+'}',v)});return s};
/* a pack may give an engine text in the game's own language too: {m:'...',es:'...',en:'...'} */
const TL=(k,...a)=>{const o={who:'',m:''},e=NB.strings[k]||{};for(const l in e){let s=e[l];a.forEach((v,i)=>{s=s.replace('{'+i+'}',v)});o[l]=s}return o};

/* ---------- registry: what a game pack gives the engine ---------- */
NB.game=cfg=>{NB.cfg=Object.assign({id:'game',title:'Game',langs:['es','en'],slots:3,currency:{m:'',es:'monedas',en:'coins'},hpPerHeart:4,
  heroes:{hero:{name:'Hero',look:{}}},start:{map:null,x:1,y:1},rules:'verbs',slots:3},cfg);LANG=NB.cfg.langs[0]};
NB.addMaps=o=>Object.assign(NB.maps,o);
NB.addRoots=o=>Object.assign(NB.roots,o);
NB.addFoes=o=>Object.assign(NB.foes,o);
NB.addItems=o=>Object.assign(NB.items,o);
NB.addSongs=o=>{for(const k in o)NB.songs[k]=mkSong(o[k])};
NB.rules=(name,o)=>{NB.rulesets[name]=o};
/* hooks: a pack can listen to engine events without patching engine functions (the games did that by wrapping
   functions in later files; here it is a list). NB.on('mapLoaded',fn), NB.on('battleWon',fn), ... */
NB.on=(ev,fn)=>{(NB.hooks[ev]=NB.hooks[ev]||[]).push(fn)};
NB.emit=(ev,...a)=>{let r;for(const f of NB.hooks[ev]||[]){const v=f(...a);if(v!==undefined)r=v}return r};

/* ---------- the saved game ---------- */
const saveKey=()=>'nb_'+NB.cfg.id+'_v1'+(window.NB_MASTER?'_master':'');
let SLOT=1;
const slotKey=n=>saveKey()+(n>1?'_s'+n:'');
function newState(hero){const c=NB.cfg,h=c.heroes[hero]?hero:Object.keys(c.heroes)[0];
  const s={v:1,hero:h,name:c.heroes[h].name,gloss:LANG,map:c.start.map,x:c.start.x,y:c.start.y,dir:'down',
    hp:24,baseMax:24,baseAtk:5,baseDef:1,lvl:1,xp:0,gold:0,items:{},gear:{},roots:[],flags:{},keys:0,party:[],sp:0,specials:[],follow:[],
    save:{map:c.start.map,x:c.start.x,y:c.start.y},time:0};
  if(c.newState)Object.assign(s,c.newState(s)||{});return s}
function persist(){try{if(typeof M!=='undefined'&&M&&mode==='map'){S.map=CUR;S.x=P.x;S.y=P.y;S.dir=P.dir}localStorage.setItem(slotKey(SLOT),JSON.stringify(S))}catch(e){}}
function loadSave(n){try{const t=localStorage.getItem(slotKey(n||SLOT));return t?JSON.parse(t):null}catch(e){return null}}
const flag=k=>!!(S&&S.flags[k]);
const setFlag=(k,v)=>{S.flags[k]=v===undefined?1:v};
/* stats: a pack may replace any of these (NB.stat.maxHP=()=>...) */
NB.stat={maxHP:()=>S.baseMax,atk:()=>S.baseAtk,def:()=>S.baseDef,xpNeed:()=>10+S.lvl*10,
  levelUp(){S.lvl++;S.baseMax+=NB.cfg.hpPerHeart;S.baseAtk+=1;if(S.lvl%2===0)S.baseDef+=1;S.hp=NB.stat.maxHP()}};
function gainXP(n){S.xp+=n;let up=0;while(S.xp>=NB.stat.xpNeed()){S.xp-=NB.stat.xpNeed();NB.stat.levelUp();up++}return up}
function giveItem(id,n){S.items[id]=(S.items[id]||0)+(n||1)}
