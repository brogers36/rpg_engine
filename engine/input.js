/* ============================================================
   NODNARB · input
   Keyboard: arrows or WASD move; Z, Space or Enter = A (talk, confirm); X, Escape or Backspace = B (back);
   M = menu; N = mute. Touch (the scheme the games settled on, no on-screen buttons): tap = A; hold a finger
   down and drag to walk (lift to stop); two-finger tap = B; long-press = pause menu.
   ============================================================ */
const held={up:0,down:0,left:0,right:0};
const DK={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'};
const DV={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},OPP={up:'down',down:'up',left:'right',right:'left'};
function heldDir(){for(const d of ['up','down','left','right'])if(held[d])return d;return null}
function pressA(){if(active)active.a();else if(mode==='map')interact();else if(NB.scenes[mode]&&NB.scenes[mode].a)NB.scenes[mode].a()}
function pressB(){if(active){active.b&&active.b()}else if(mode==='map')openPause();else if(NB.scenes[mode]&&NB.scenes[mode].b)NB.scenes[mode].b()}
function pressDir(d){if(active&&active.mv)active.mv(d==='up'||d==='left'?-1:1)}
NB.press=k=>{k==='A'?pressA():k==='B'?pressB():pressDir(k)};   // for tests and for packs
addEventListener('keydown',e=>{
  if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'))return;
  auInit();const d=DK[e.key];
  if(d){e.preventDefault();held[d]=1;if(!e.repeat||frame%3===0)pressDir(d);return}
  if(e.repeat)return;
  if(['z','Z','Enter',' '].includes(e.key)){e.preventDefault();pressA()}
  else if(['x','X','Escape','Backspace'].includes(e.key)){e.preventDefault();pressB()}
  else if(e.key==='m'||e.key==='M'){if(mode==='map'&&!active)openPause()}
  else if(e.key==='n'||e.key==='N')toggleMute()});
addEventListener('keyup',e=>{const d=DK[e.key];if(d)held[d]=0});
addEventListener('blur',()=>{for(const k in held)held[k]=0});
addEventListener('pointerdown',()=>auInit(),{capture:true});
(function(){
  const sc=$('screen'),pts=new Map();let t0=0,sx=0,sy=0,moved=false,walked=false,two=false,lp=null;
  const stop=()=>{for(const k in held)held[k]=0};
  const onUI=e=>e.target.closest&&e.target.closest('button,input,#dlg,#menu,#title,#master,#ask,#desgp');
  sc.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||onUI(e))return;
    pts.set(e.pointerId,1);
    if(pts.size===2){two=true;clearTimeout(lp);stop();return}
    t0=performance.now();sx=e.clientX;sy=e.clientY;moved=false;walked=false;two=false;
    clearTimeout(lp);lp=setTimeout(()=>{if(!moved&&pts.size===1&&mode==='map'&&!active){walked=true;openPause()}},650)});
  sc.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||two)return;
    const dx=e.clientX-sx,dy=e.clientY-sy,dead=14;
    if(Math.abs(dx)<dead&&Math.abs(dy)<dead){if(walked)stop();return}
    moved=true;clearTimeout(lp);stop();
    if(mode==='map'&&!active){walked=true;held[Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')]=1}});
  const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);clearTimeout(lp);stop();
    if(two){if(pts.size===0){two=false;pressB()}return}
    if(!walked&&!moved&&performance.now()-t0<400)pressA()};
  sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);clearTimeout(lp);stop();two=false});
  sc.addEventListener('contextmenu',e=>e.preventDefault());
  $('mbtn').addEventListener('click',e=>{e.stopPropagation();if(mode==='map'&&!active)openPause()});
})();
