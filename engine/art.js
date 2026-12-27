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
/* draw a person or creature with its feet on the bottom middle of tile (px,py) */
function drawActor(c,e,px,py){
  const sh=e.sheet&&NB.art.sheets[e.sheet],step=e.moving?Math.floor(frame/8):0;
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(px+8,py+15,6,2.5,0,0,6.283);c.fill();
  if(sh&&NB.art.ready(sh.src)){const im=NB.art.img(sh.src),r=Math.max(0,sh.rows.indexOf(e.dir||'down')),f=step%sh.frames,w=sh.fw*sh.scale,h=sh.fh*sh.scale;
    c.drawImage(im,f*sh.fw,r*sh.fh,sh.fw,sh.fh,Math.round(px+8-w/2),Math.round(py+16-h),w,h);return}
  if(e.kind==='foe'&&!e.look){   // a foe with no picture: a small shadow creature in its colour
    const d=NB.foes[e.party[0]]||{},big=e.boss?4:0,X=Math.round(px)+2-big/2,Y=Math.round(py)+2-big+(d.fly?-6:0)+(Math.floor(frame/12)%2),w=12+big,h=12+big;
    c.fillStyle='#140e18';c.fillRect(X-1,Y+2,w+2,h-2);c.fillRect(X+1,Y-1,w-2,h);c.fillStyle=d.color||'#5a3a7a';c.fillRect(X,Y+2,w,h-3);c.fillRect(X+2,Y,w-4,h-1);
    c.fillStyle='#fff';c.fillRect(X+3,Y+4,2,2);c.fillRect(X+w-5,Y+4,2,2);c.fillStyle=d.eye||'#e83848';c.fillRect(X+4,Y+5,1,1);c.fillRect(X+w-4,Y+5,1,1);return}
  drawFigure(c,Math.round(px),Math.round(py-8),e.look||{},e.dir||'down',step)}
/* the built-in 16x24 pixel figure. look: {skin,hair,top,bottom,trim,band,long:1 (long hair),dress:1} */
const FIGC={};
function drawFigure(c,x,y,look,dir,step){
  const key=JSON.stringify(look)+dir+(step%4);let cvs=FIGC[key];
  if(!cvs){const [cv2,g]=mk(16,24);cvs=FIGC[key]=cv2;
    const sk=look.skin||'#c98a5a',hr=look.hair||'#1c1410',tp=look.top||'#3a5a9a',bt=look.bottom||'#2a2a3a',tr=look.trim||'#e8d49a',bd=look.band,R=(col,a,b,w,h)=>{g.fillStyle=col;g.fillRect(a,b,w,h)};
    const s=step%4,bob=s===1||s===3?1:0,side=dir==='left'||dir==='right',back=dir==='up';
    // legs
    const lf=s===1?1:0,rf=s===3?1:0;
    if(look.dress){R(bt,4,15+bob,8,6);R('#00000033',4,20+bob,8,1);R(sk,5,21,2,2-lf);R(sk,9,21,2,2-rf)}
    else{R(bt,5,16+bob,2,6-lf-bob);R(bt,9,16+bob,2,6-rf-bob);R('#1a1410',5,22-lf,2,1);R('#1a1410',9,22-rf,2,1)}
    // body
    R(tp,4,9+bob,8,7);R(tr,4,15+bob,8,1);R('#00000022',4,9+bob,1,7);
    // arms
    if(side){R(tp,7,10+bob,2,5);R(sk,7,15+bob,2,1)}else{R(tp,3,10+bob,1,5-(s===1?1:0));R(tp,12,10+bob,1,5-(s===3?1:0));R(sk,3,14+bob,1,1);R(sk,12,14+bob,1,1)}
    // head
    R(sk,5,2+bob,6,7);R(hr,4,1+bob,8,3);
    if(back){R(hr,4,1+bob,8,7)}else if(side){const fx=dir==='left'?4:9;R(hr,dir==='left'?7:4,3+bob,5,4);R('#1a1410',fx+(dir==='left'?1:0),5+bob,1,1)}
    else{R(hr,4,3+bob,1,3);R(hr,11,3+bob,1,3);R('#1a1410',6,5+bob,1,1);R('#1a1410',9,5+bob,1,1)}
    if(look.long)R(hr,back?4:(dir==='left'?9:4),4+bob,back?8:(side?3:1),7),!side&&!back&&R(hr,11,4+bob,1,7);
    if(bd)R(bd,4,3+bob,8,1);
    // outline: one dark pixel around the whole figure, as the games' sprites have
    const id=g.getImageData(0,0,16,24),d=id.data,o=new Uint8ClampedArray(d),A=(px,py)=>px<0||py<0||px>15||py>23?0:o[(py*16+px)*4+3];
    for(let py=0;py<24;py++)for(let px=0;px<16;px++){const i=(py*16+px)*4;if(!o[i+3]&&(A(px-1,py)||A(px+1,py)||A(px,py-1)||A(px,py+1))){d[i]=20;d[i+1]=14;d[i+2]=24;d[i+3]=255}}
    g.putImageData(id,0,0)}
  c.drawImage(cvs,x,y)}
