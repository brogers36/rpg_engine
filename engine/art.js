/* ============================================================
   NODNARB · art
   Pictures come from the game pack. In the source a pack names a file ('art/dog.png'); the build puts every
   picture into content-named files under www/a/ (so an update downloads only what changed) and the engine looks
   the name up here. Without any art a game still runs: people are drawn as small pixel figures from a "look".
   ============================================================ */
/* ART (name -> data URL) and __art() are defined by the page before this code: see tools/build.py */
NB.art={imgs:{},sheets:{},
  img(name){let im=this.imgs[name];if(!im){im=this.imgs[name]=new Image();im.src=ART[name]||name}return im},
  ready(name){const im=this.img(name);return im.complete&&im.naturalWidth>0},
  /* a walking sheet: rows are directions, columns are steps.
     NB.art.sheet('dog',{src:'art/dog.png',fw:16,fh:16,rows:['down','left','right','up'],frames:4,scale:1}) */
  sheet(id,o){this.sheets[id]=Object.assign({fw:16,fh:24,rows:['down','left','right','up'],frames:4,scale:1},o);this.img(o.src)}};
/* ---------- pictures by convention ----------
   The games keep their drawn art as loose frames, not sheets. A pack does the same: it drops files into art/ and
   the engine finds them by name, with nothing to register.
     art/people/<id>/<dir>_<n>.png     a person's frames: dir is down, up, left (right is left mirrored unless given),
                                       battle (the battle pose), stand<dir> (standing still, if not step 0).
     art/foes/<id>/attack_<n>.png      a foe's picture while it rushes at someone (battle_<n> are its idle frames)
                                       Used by pic:'<id>' on a hero or a person.
     art/foes/<id>/battle_<n>.png      a foe's battle frames (one is enough); <dir>_<n> for walking on the map
     art/land/<key>.png                things on the land: tree_<style>_<0-2>, rock_<0-1>, ruka_<w>x<h>, bush_<n>;
                                       <key>@<variant> is used on maps with variant:'<variant>' (a season, an era)
     art/bg/<name>.webp                a battle backdrop (400x224): map.battle.bg:'<name>'
   A file name ending in @2x (down_0@2x.png) is art drawn at twice the detail: it is shown at half its size, and
   with hd:2 in the game's settings every pixel of it is seen. tools/import_art.py fills these folders from a
   game's own art data. */
const EXT=['.png','.webp','.jpg','.gif'];
NB.art.file=function(base){for(const hi of ['@2x','']){for(const e of EXT){const n=base+hi+e;if(ART[n])return {im:this.img(n),k:hi?.5:1}}}return null};
NB.art.sets={};
NB.art.set=function(kind,id){const key=kind+'/'+id;if(key in this.sets)return this.sets[key];
  const pre='art/'+key+'/',out={};let any=false;
  for(const n in ART){if(n.indexOf(pre)!==0)continue;const m=/^([a-z]+)_(\d+)(@2x)?\.[a-z]+$/.exec(n.slice(pre.length));if(!m)continue;
    (out[m[1]]=out[m[1]]||[])[+m[2]]={im:this.img(n),k:m[3]?.5:1};any=true}
  return this.sets[key]=any?out:null};
const okIm=f=>f&&f.im.complete&&f.im.naturalWidth>0;
/* one frame of a set for a direction and a step; right falls back to left mirrored */
function setFrame(set,dir,step,still,cycle){let d=dir||'down',flip=false;
  if(still){const a='stand'+d,b=d==='right'?'standleft':d==='left'?'standright':null;   // stand<dir>_<n>: the frame for standing still, if it is not the first step
    if(set[a]&&okIm(set[a][0]))return{f:set[a][0],flip:false};if(b&&set[b]&&okIm(set[b][0]))return{f:set[b][0],flip:true}}
  if(cycle&&set[d]&&set[d].length){const f=set[d][step%set[d].length];if(okIm(f))return{f,flip:false}}
  if(cycle&&d==='right'&&set.left){const f=set.left[step%set.left.length];if(okIm(f))return{f,flip:true}}if(!set[d]){if(d==='right'&&set.left){d='left';flip=true}else if(d==='left'&&set.right){d='right';flip=true}else d=set.down?'down':null}
  if(!d)return null;const fr=set[d],n=fr.length,i=n>=4?[0,1,0,3][step%4]:step%n,f=fr[i]||fr[0];return okIm(f)?{f,flip}:null}
function drawFrame(c,f,flip,cx,by,k2){const k=f.k*(k2||1),w=f.im.naturalWidth*k,h=f.im.naturalHeight*k,X=Math.round((cx-w/2)*2)/2,Y=Math.round((by-h)*2)/2;
  if(flip){c.save();c.translate(X+w,Y);c.scale(-1,1);c.drawImage(f.im,0,0,w,h);c.restore()}else c.drawImage(f.im,X,Y,w,h);return h}
/* a white copy of a picture, for the flash when a foe is hit */
const WHITE=new Map();
function whiteOf(im){let cv2=WHITE.get(im);if(!cv2){const [a,g]=mk(im.naturalWidth,im.naturalHeight);g.drawImage(im,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#fff';g.fillRect(0,0,a.width,a.height);WHITE.set(im,cv2=a)}return cv2}
/* draw a person or creature standing on tile (px,py) */
function drawActor(c,e,px,py){
  const step=e.moving?Math.floor(frame/8):0;px=Math.round(px);py=Math.round(py);
  const set=e.pic&&NB.art.set(e.kind==='foe'?'foes':'people',e.pic);
  if(set){const q=setFrame(set,e.dir,step,!e.moving,e.cycle);   // cycle:1 on a person: its frames are a full cycle, played in order
    if(q){if(!e.ghost)ell(c,px+8.5,py+15.5,8,2.6,'rgba(0,10,20,.32)');drawFrame(c,q.f,q.flip,px+8,py+16);return}
    if(set.battle&&okIm(set.battle[0])){   // a foe with only its battle picture: shown small on the map, as the games do
      const f=set.battle[Math.floor(frame/16)%set.battle.length]||set.battle[0],hgt=e.boss?30:22,d=NB.foes[e.party&&e.party[0]]||{};
      if(!e.ghost)ell(c,px+8.5,py+15.5,e.boss?10:8,2.6,'rgba(0,10,20,.32)');
      drawFrame(c,f,e.dir==='right',px+8,py+16+(d.fly?-5+Math.round(Math.sin(frame/14)*2):0),hgt/(f.im.naturalHeight*f.k));return}}
  const sh=e.sheet&&NB.art.sheets[e.sheet];
  if(sh&&NB.art.ready(sh.src)){const im=NB.art.img(sh.src),r=Math.max(0,sh.rows.indexOf(e.dir||'down')),f=step%sh.frames,w=sh.fw*sh.scale,h=sh.fh*sh.scale;
    if(!e.ghost)ell(c,px+8,py+15,Math.min(8,w*.4),2.4,'rgba(0,10,20,.3)');
    c.drawImage(im,f*sh.fw,r*sh.fh,sh.fw,sh.fh,Math.round(px+8-w/2),Math.round(py+16-h),w,h);return}
  if(e.kind==='foe'&&!e.look){   // a foe with no picture: the engine's shadow creature in its colour
    const d=NB.foes[e.party[0]]||{},sz=e.boss?26:18,cv2=foeCanvas(d.color||'#5a3a7a',sz,d.eye,Math.floor(frame/10)%2,false);
    ell(c,px+8,py+15,sz*.38,2.4,'rgba(0,10,20,.3)');c.drawImage(cv2,px+8-sz/2,py+15-sz+(d.fly?-5+Math.round(Math.sin(frame/14)*2):0));return}
  const s2=personSprite(e.look,e.dir||'down',e.moving?step%4:0,false,e.tn,e.ey,e.hr);
  if(!e.ghost)ell(c,px+9,py+15,7,2.4,'rgba(0,10,20,.3)');c.drawImage(s2,px-1,py+16-s2.height)}
/* a picture of something on the land, if the pack has one (else null and the engine draws its own) */
/* zones: a big map can be several kinds of land. M.zone(x,y) names the zone of a tile and M.zones[name] says what is
   different there: {pal:'palette', snow:1, variant:'pukem', tree:'pewen' or (x,y)=>'style', battle:{bg:'name'}} */
const zoneAt=(x,y)=>(M&&M.zone&&M.zones&&M.zones[M.zone(x,y)])||null;
function landPic(key,x,y){const z=x===undefined?null:zoneAt(x,y),v=z&&z.variant!==undefined?z.variant:M&&M.variant;return (v&&NB.art.file('art/land/'+key+'@'+v))||NB.art.file('art/land/'+key)}
/* the engine's stand-in foe, any size: a hooded shadow with ragged hem, cel-shaded and outlined */
function foeCanvas(col,sz,eye,fr,white){
  const key='foe'+col+sz+(eye||'')+fr+(white?'w':'');if(PCACHE[key])return PCACHE[key];
  const [cv2,c]=mk(sz,sz),w=sz,h=sz,cx=w/2;
  ell(c,cx,h*.4,w*.4,h*.36,col);R(c,cx-w*.4,h*.4,w*.8,h*.42,col);
  ell(c,cx-w*.24,h*.12,w*.1,h*.12,col);ell(c,cx+w*.24,h*.12,w*.1,h*.12,col);              // two tufts
  const n=Math.max(3,Math.round(w/6));for(let i=0;i<n;i++){const x0=cx-w*.4+i*(w*.8/n),len=h*.1+((i+fr)%2)*h*.07;R(c,x0+1,h*.8,Math.max(1,w*.8/n-1),len,col)}   // ragged hem
  cel(cv2,1.1);
  const ex=Math.max(2,Math.round(w*.12)),ey=Math.round(h*.36),eh=Math.max(2,Math.round(h*.1));
  R(c,cx-w*.2-ex/2,ey,ex,eh,'#ffffff');R(c,cx+w*.2-ex/2,ey,ex,eh,'#ffffff');R(c,cx-w*.2,ey+eh/2,Math.max(1,ex/2),Math.max(1,eh/2),eye||'#e83848');R(c,cx+w*.2,ey+eh/2,Math.max(1,ex/2),Math.max(1,eh/2),eye||'#e83848');
  if(sz>=24)R(c,cx-w*.1,h*.58,w*.2,Math.max(1,h*.04),'#140e18');
  outline(cv2,'#140e18');
  if(white){c.globalCompositeOperation='source-atop';c.fillStyle='#fff';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'}
  return PCACHE[key]=cv2}
