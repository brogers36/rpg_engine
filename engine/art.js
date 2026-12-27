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
/* draw a person or creature standing on tile (px,py) */
function drawActor(c,e,px,py){
  const sh=e.sheet&&NB.art.sheets[e.sheet],step=e.moving?Math.floor(frame/8):0;px=Math.round(px);py=Math.round(py);
  if(sh&&NB.art.ready(sh.src)){const im=NB.art.img(sh.src),r=Math.max(0,sh.rows.indexOf(e.dir||'down')),f=step%sh.frames,w=sh.fw*sh.scale,h=sh.fh*sh.scale;
    if(!e.ghost)ell(c,px+8,py+15,Math.min(8,w*.4),2.4,'rgba(0,10,20,.3)');
    c.drawImage(im,f*sh.fw,r*sh.fh,sh.fw,sh.fh,Math.round(px+8-w/2),Math.round(py+16-h),w,h);return}
  if(e.kind==='foe'&&!e.look){   // a foe with no picture: the engine's shadow creature in its colour
    const d=NB.foes[e.party[0]]||{},sz=e.boss?26:18,cv2=foeCanvas(d.color||'#5a3a7a',sz,d.eye,Math.floor(frame/10)%2,false);
    ell(c,px+8,py+15,sz*.38,2.4,'rgba(0,10,20,.3)');c.drawImage(cv2,px+8-sz/2,py+15-sz+(d.fly?-5+Math.round(Math.sin(frame/14)*2):0));return}
  const s=personSprite(e.look,e.dir||'down',e.moving?step%4:0,false,e.tn,e.ey,e.hr);
  if(!e.ghost)ell(c,px+9,py+15,7,2.4,'rgba(0,10,20,.3)');c.drawImage(s,px-1,py+16-s.height)}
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
