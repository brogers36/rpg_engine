/* ============================================================
   NODNARB · battle animation
   What moves in a fight: the spoken word that flies from the hero to the foes, drawn effects over the foes
   (the games' src/kuyvfx.js frames), a foe rushing in to strike, and the ways a foe goes down:
     defeat:'leave'    it turns and runs off the stage (the default: the word told it to go)
     defeat:'fade'     it thins out and rises (spirits, mist)
     defeat:'shatter'  it cracks and breaks into pieces that fall, bounce and settle (the default for a boss);
                       the pieces are a Voronoi fracture of its own picture, as in the games' src/defeat.js
     drawn frames      if the pack has art/foes/<id>/defeat_<n>.png, those frames play instead (the games'
                       painted boss sequences: struck, cracking, breaking apart, what is left)
   A rule set calls B.speak(), B.strike(), B.vfx(); B.hitFoe() starts a defeat when a foe's strength runs out.
   ============================================================ */
function hitSparks(B,x,y,col,n){const ps=[];for(let i=0;i<n;i++){const a=Math.random()*6.283,v=1+Math.random()*2.2;ps.push([Math.cos(a)*v,Math.sin(a)*v-.6])}
  B.fx.push({t:0,n:16,draw(c){const k=this.t/this.n;c.fillStyle=col;c.globalAlpha=1-k;for(const [vx,vy] of ps){const px=x+vx*this.t,py=y+vy*this.t+.12*this.t*this.t;c.fillRect(Math.round(px),Math.round(py),k<.4?2:1,k<.4?2:1)}
    if(this.t<4){c.fillStyle='#fff';c.globalAlpha=.8-this.t*.2;for(let q=0;q<4;q++){const a=q*1.5708+.6;c.fillRect(Math.round(x+Math.cos(a)*(3+this.t*3))-1,Math.round(y+Math.sin(a)*(3+this.t*3))-1,3,3)}}c.globalAlpha=1}})}
function wordText(c,word,x,y,a,col){c.font='bold 10px ui-monospace,Menlo,monospace';c.textAlign='center';c.textBaseline='middle';c.globalAlpha=a;
  c.fillStyle='#1a1030';for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1]])c.fillText(word,x+dx,y+dy);c.fillStyle=col;c.fillText(word,x,y);c.globalAlpha=1;c.textAlign='left';c.textBaseline='alphabetic'}
/* the spoken word in the air: it leaves the hero's hand and arcs to each foe it is said to */
function speakWord(B,word,targets,hit,done,h){
  h.pose='cast';h.poseT=34;sfx('cast');const x0=h.x-20,y0=h.y-34;let last=0;
  const fly=(x1,y1,n,i,land)=>{B.fx.push({t:-i*4,n,hold:1,
    draw(c){const k=EASE.io(this.t/this.n),x=x0+(x1-x0)*k,y=y0+(y1-y0)*k-Math.sin(k*Math.PI)*18;
      for(let q=3;q>0;q--){const kq=Math.max(0,k-q*.05),xq=x0+(x1-x0)*kq,yq=y0+(y1-y0)*kq-Math.sin(kq*Math.PI)*18;wordText(c,word,Math.round(xq),Math.round(yq),.16*(4-q)/3,'#a8c8f8')}
      glow(c,x,y,14,.5);wordText(c,word,Math.round(x),Math.round(y),1,B.t%6<3?'#ffe9b0':'#ffffff')},
    step(){if(this.t===this.n-1)land()}})};
  if(targets.length){targets.forEach((f,i)=>{const n=22;last=Math.max(last,n+i*4);fly(f.x,f.y-(f.def.size||28)/2,n,i,()=>hit(f))});B.wait(last+2,done)}
  else{   // a word that fits no one: it reaches the middle of the stage, loses its light and falls apart
    const fs=B.alive(),x1=fs.reduce((a,f)=>a+f.x,0)/Math.max(1,fs.length)+18,y1=h.y-40;
    fly(x1,y1,22,0,()=>{sfx('bad');const cs=[...word].map((ch,i)=>({ch,x:x1+(i-word.length/2)*6,y:y1,vx:(Math.random()-.5)*1.4,vy:-Math.random()*1.5,a:0,va:(Math.random()-.5)*.3}));
      B.fx.push({t:0,n:44,hold:1,draw(c){c.font='bold 10px ui-monospace,Menlo,monospace';c.globalAlpha=1-this.t/this.n;for(const q of cs){c.save();c.translate(Math.round(q.x),Math.round(q.y));c.rotate(q.a);c.fillStyle='#1a1030';c.fillText(q.ch,1,1);c.fillStyle='#9a9ab0';c.fillText(q.ch,0,0);c.restore()}c.globalAlpha=1},
        step(){for(const q of cs){q.x+=q.vx;q.y+=q.vy;q.vy+=.18;q.a+=q.va;if(q.y>h.y+4){q.y=h.y+4;q.vy*=-.3;q.vx*=.6}}}})});
    B.wait(22+46,done)}}
/* a foe draws back, rushes at the hero, lands its blow and returns to its place */
function foeStrike(B,f,dmg,done,m,miss){
  const reach=m.x-26-f.x,up=f.def.fly&&!(f.st.down>0)?-14:-6,off=()=>f.dead||B.over;   // a foe beaten in mid-rush does not land its blow
  B.tween(f,'ox',-7,8,'out',()=>{if(off())return done&&done();sfx('step');f.rush=1;B.tween(f,'oy',up+(m.y-f.y)*.6,6,'out',()=>{if(!f.dead)B.tween(f,'oy',0,12,'in')});
    B.tween(f,'ox',miss?reach-22:reach,12,'in',()=>{if(off())return done&&done();
      if(miss){B.float(m.x,m.y-48,'…','#a8c8f8');sfx('move')}
      else{B.hitMember(m,dmg);
        B.fx.push({t:0,n:10,draw(c){const k=this.t/this.n;c.strokeStyle='rgba(255,255,255,'+(1-k).toFixed(2)+')';c.lineWidth=2;c.beginPath();c.moveTo(m.x-18+k*6,m.y-44+k*8);c.lineTo(m.x+6-k*4,m.y-10-k*6);c.stroke();c.lineWidth=1}})}
      B.wait(6,()=>{f.rush=0;if(f.dead)return done&&done();B.tween(f,'ox',0,16,'io',done)})})})}
/* the foe's picture as it stands on the stage, on a canvas (for breaking it apart) */
function foeImage(f){const d=f.def,sz=d.size||28,set=d.pic&&NB.art.set('foes',d.pic),fr=set&&set.battle&&set.battle[0];
  if(okIm(fr)){const k=sz/(fr.im.naturalHeight*fr.k),w=Math.round(fr.im.naturalWidth*fr.k*k),[cv2,c]=mk(w,sz);if((d.faces||'left')==='left'){c.translate(w,0);c.scale(-1,1)}c.drawImage(fr.im,0,0,w,sz);return cv2}
  const src=foeCanvas(d.color||'#5a3a7a',sz,d.eye,0,false),[cv2,c]=mk(sz,sz);c.drawImage(src,0,0);return cv2}
/* a Voronoi fracture (after the games' dFrac): n seeds on the picture; every pixel goes to its nearest seed, with a little
   noise so the edges come out jagged like real breaks */
function fracture(cv2,n){const W=cv2.width,H=cv2.height,px=cv2.getContext('2d').getImageData(0,0,W,H).data,pts=[];
  for(let j=0;j<W*H;j++)if(px[j*4+3]>10)pts.push(j);if(!pts.length)return [];
  const seeds=[];for(let i=0;i<n;i++){const j=pts[Math.floor(Math.random()*pts.length)];seeds.push([j%W,(j/W)|0])}
  const own=new Int16Array(pts.length),bb=seeds.map(()=>[1e9,1e9,-1,-1,0,0,0]);
  for(let q=0;q<pts.length;q++){const j=pts[q],x=j%W,y=(j/W)|0,nz=((x*73856093^y*19349663)>>>0)%100/100*6;let bi=0,bd=1e18;
    for(let s=0;s<seeds.length;s++){const dx=x-seeds[s][0],dy=y-seeds[s][1],d2=dx*dx+dy*dy,dd=d2+nz*Math.sqrt(d2);if(dd<bd){bd=dd;bi=s}}
    own[q]=bi;const b=bb[bi];if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(x>b[2])b[2]=x;if(y>b[3])b[3]=y;b[4]+=x;b[5]+=y;b[6]++}
  const fr=bb.map(b=>{if(!b[6])return null;const w=b[2]-b[0]+1,h=b[3]-b[1]+1,[k,g]=mk(w,h);return {cv:k,g,im:g.createImageData(w,h),ox:b[0],oy:b[1],w,h,cx:b[4]/b[6],cy:b[5]/b[6]}});
  for(let q=0;q<pts.length;q++){const p=fr[own[q]],j=pts[q],x=j%W,y=(j/W)|0,i=j*4,o=((y-p.oy)*p.w+(x-p.ox))*4;p.im.data[o]=px[i];p.im.data[o+1]=px[i+1];p.im.data[o+2]=px[i+2];p.im.data[o+3]=px[i+3]}
  return fr.filter(Boolean).map(p=>{p.g.putImageData(p.im,0,0);delete p.im;delete p.g;return p})}
function foeDefeat(B,f){
  f.dead=true;f.dying=true;const d=f.def,sz=d.size||28,set=d.pic&&NB.art.set('foes',d.pic);
  const end=()=>{f.gone=true;f.dying=false};
  if(set&&set.defeat&&okIm(set.defeat[0])){f.defK=0;B.tween(f,'defK',set.defeat.length-.01,set.defeat.length*24,'lin',()=>B.tween(f,'alpha',0,40,'io',end));return}
  const style=d.defeat||(B.opts.boss?'shatter':'leave');
  if(style==='shatter'){const cv2=foeImage(f),left=f.x-cv2.width/2,top=f.y-sz+2;sfx('shatter');B.quake=16;
    f.frags={t:0,cv:cv2,left,top,gy:f.y+2,list:fracture(cv2,Math.max(8,Math.min(26,Math.round(sz*cv2.width/160)))).map(p=>({p,x:left+p.cx,y:top+p.cy,vx:(p.cx-cv2.width/2)*.07+(Math.random()-.5)*1.6,vy:-1.2-Math.random()*2.6-(sz-p.cy)*.02,a:0,va:(Math.random()-.5)*.3,rest:0}))};
    f.fragEnd=end;return}
  if(style==='fade'){B.tween(f,'oy',-14,40,'out');B.tween(f,'alpha',0,40,'io',end);return}
  /* leave: a start, a turn, and away */
  B.tween(f,'oy',-6,6,'out',()=>B.tween(f,'oy',0,6,'in',()=>{f.flip=true;
    const dust=()=>{if(!f.gone&&B){B.fx.push({t:0,n:18,x:f.x+f.ox+8,y:f.y,draw(c){const k=this.t/this.n;c.fillStyle='rgba(226,214,190,'+(.5*(1-k)).toFixed(2)+')';ell(c,this.x+k*6,this.y-k*5,2+k*4,1.5+k*2.5,c.fillStyle)}});B.wait(5,dust)}};dust();
    B.tween(f,'ox',-(f.x+sz+10),30,'in',end)}))}
function stepFrags(f){const F=f.frags;F.t++;
  if(F.t>10)for(const q of F.list){if(q.rest)continue;q.x+=q.vx;q.y+=q.vy;q.vy+=.24;q.a+=q.va;
    if(q.y>F.gy){q.y=F.gy;if(Math.abs(q.vy)<1.2){q.rest=1;q.a=Math.round(q.a/1.5708)*1.5708}else{q.vy*=-.34;q.vx*=.6;q.va*=.5;if(F.t%3===0)sfx('step')}}}
  if(F.t>130){f.frags=null;if(f.fragEnd)f.fragEnd()}}
function drawFrags(c,f){const F=f.frags;
  if(F.t<=10){c.drawImage(F.t%4<2?whiteCanvas(F.cv):F.cv,Math.round(F.left+(F.t%2?1:-1)),Math.round(F.top));return}   // struck: it flashes and trembles before it gives way
  c.globalAlpha=F.t>95?Math.max(0,(130-F.t)/35):1;
  for(const q of F.list){c.save();c.translate(Math.round(q.x),Math.round(q.y));c.rotate(q.a);c.drawImage(q.p.cv,-q.p.w/2,-q.p.h/2);c.restore()}
  if(F.t<34){const k=(F.t-10)/24;c.fillStyle='rgba(226,214,190,'+(.4*(1-k)).toFixed(2)+')';for(let i=0;i<5;i++)ell(c,F.left+F.cv.width*(i+.5)/5,F.gy-k*10,5+k*8,3+k*4,c.fillStyle)}
  c.globalAlpha=1}
const WCV=new Map();
function whiteCanvas(cv2){let w=WCV.get(cv2);if(!w){const [a,g]=mk(cv2.width,cv2.height);g.drawImage(cv2,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#fff';g.fillRect(0,0,a.width,a.height);WCV.set(cv2,w=a)}return w}
