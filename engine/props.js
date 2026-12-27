/* ============================================================
   NODNARB · props
   Things that stand on the ground and are drawn in depth order with the people: trees, rocks, rukas.
   Lifted from the games' src/retro.js. Tree styles: lafken, koyam, mawida, chacay, kelp (leafy, 36x42) and
   koyam2, lawal, pewen, mawida2 (the older small styles); a map chooses with tree:'style'.
   ============================================================ */
const CTLEAF={kelp:['#063028','#0a4638','#106050','#1a7e66','#2aa080','#48c49a'],chacay:['#2e2c0a','#4c4812','#6a621c','#8a7e2e','#aca046','#d0c468'],lafken:['#0e2e14','#1a4a1e','#286a26','#3e8a30','#68ae42','#9ad060'],koyam:['#2a3208','#46520e','#646e16','#86882a','#acaa40','#d8cc64'],mawida:['#06221a','#0e3426','#184e36','#24684a','#3e8a62','#6ab48a']};
function ctTree(v,style){
  const k='cttree'+style+v;if(PCACHE[k])return PCACHE[k];
  const W=36,Hh=42,[cvs,c]=mk(W,Hh),ramp=CTLEAF[style],tr=['#2a1a0c','#4a2e16','#6a4422','#8a5a30'];
  R(c,15,24,6,17,tr[1]);R(c,15,24,2,17,tr[2]);R(c,19,24,2,17,tr[0]);for(let y=26;y<40;y+=3)R(c,16,y,2,1,tr[3]);R(c,12,39,12,2,tr[1]);R(c,11,40,3,1,tr[0]);R(c,22,40,3,1,tr[0]);
  const cl=[[18,15,12],[9,19,8],[27,19,8],[13,9,8],[23,9,8],[18,5,7],[7,12,5],[29,12,5]].map(([x,y,r])=>[x+(h2(v,x,5)-.5)*2,y+(h2(v,y,6)-.5)*2,r]);
  const id=c.getImageData(0,0,W,Hh),d=id.data,hx=hexRGB;
  for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){let best=null,bl=-9;
    for(const [cx,cy,r] of cl){const dd=Math.hypot(x+.5-cx,y+.5-cy);if(dd<=r){const l=(-(x+.5-cx)*.6-(y+.5-cy)*.8)/r;const e=1-dd/r;const sc=l*1.6+e*.8;if(sc>bl){bl=sc;best=[cx,cy,r,dd,l]}}}
    if(!best)continue;const [cx,cy,r,dd,l]=best;
    let ti=Math.round(2+l*1.8);if(dd>r-1.2)ti=Math.min(ti,1);if(y>cy+r*.45)ti-=1;
    const lx=x%4,ly=y%3,off=((y/3|0)%2)*2,leafc=((x+off)>>2)*5+(y/3|0)*3+v;
    if(ly===0&&((lx+off)%4)===1)ti+=1;else if(ly===2&&((lx+off)%4)===3)ti-=2;else if(leafc%7===0)ti+=1;
    if(l>.5&&h2(x,y,v+91)<.25)ti+=1;
    if(h2(x,y,v+90)<.04)ti=0;
    ti=Math.max(0,Math.min(5,ti));const [rr,gg,bb]=hx(ramp[ti]),i=(y*W+x)*4;d[i]=rr;d[i+1]=gg;d[i+2]=bb;d[i+3]=255}
  c.putImageData(id,0,0);outline(cvs,'#061008');return PCACHE[k]=cvs}
function treeCanvas(v,style){
  style=style||'lafken';if(CTLEAF[style])return ctTree(v,style);const k='tree'+style+v;if(PCACHE[k])return PCACHE[k];
  if(style==='koyam2'){const [cvs,c]=mk(24,30);
    R(c,10,17,4,11,'#5a3a1e');R(c,12,17,2,11,'#3e2612');R(c,9,27,6,1,'#4a2e16');R(c,7,15,4,2,'#5a3a1e');R(c,13,14,4,2,'#5a3a1e');R(c,11,20,1,3,'#7a5230');
    const lobes=[[7,11,5.5,4.5],[16,10,5.5,4.5],[11.5,6,7,5],[12,12,6,3.5],[5+v%2,7,3.5,3],[18-v%2,6,3.5,3]];
    for(const [x,y,rx,ry] of lobes)ell(c,x,y+1,rx,ry,'#4a6a1c');
    for(const [x,y,rx,ry] of lobes)ell(c,x,y,rx-.8,ry-.8,'#6e8e2a');
    for(const [x,y,rx,ry] of lobes)ell(c,x-1,y-1,rx*.5,ry*.5,'#9ab442');
    for(let i=0;i<18;i++){const px=2+Math.floor(h2(i,v,61)*20),py=2+Math.floor(h2(i,v,62)*12);if(h2(i,v,63)<.6)R(c,px,py,1,1,h2(i,v,64)<.5?'#c8d468':'#3a5414')}
    outline(cvs,'#1a2408');return PCACHE[k]=cvs}
  if(style==='lawal'){const [cvs,c]=mk(20,44);
    R(c,8,8,4,34,'#7a3a22');R(c,10,8,2,34,'#5a2414');for(let y=10;y<42;y+=2)R(c,8+(y%4?0:1),y,1,1,'#9a5a3a');R(c,6,41,8,2,'#4a2010');
    for(let i=0;i<7;i++){const y=4+i*4,rx=3+i*.8+(i%2);ell(c,10,y+1,rx+.6,2.2,'#0e2a1c');ell(c,10,y,rx,1.8,'#1c4a30');ell(c,10-rx*.32,y-.4,rx*.46,1.1,'#2e6a44');R(c,10-Math.round(rx)+1,y-1,2,1,'#3a7a52');R(c,10+Math.round(rx)-2,y+1,2,1,'#0e2a1c')}
    ell(c,10,2,2,2,'#1c4a30');
    for(let i=0;i<8;i++){const px=3+Math.floor(h2(i,v,91)*14),py=2+Math.floor(h2(i,v,92)*28);if(h2(i,v,93)<.5)R(c,px,py,1,1,'#5a9a6e')}
    outline(cvs,'#06120a');return PCACHE[k]=cvs}
  if(style==='pewen'){const [cvs,c]=mk(24,40);
    R(c,10,10,4,28,'#6a4a30');R(c,12,10,2,28,'#4a3020');for(let y=12;y<38;y+=3)R(c,10,y,4,1,'#5a3a24');R(c,8,37,8,2,'#4a3020');
    const tiers=[[12,4,11,2.4],[12,8,10,2.2],[12,12,8,2],[12,15,6,1.8]];
    for(const [x,y,rx,ry] of tiers){ell(c,x,y+1,rx,ry,'#16381f');ell(c,x,y,rx-.6,ry-.5,'#2e6a3a');ell(c,x-rx*.34,y-.7,rx*.44,Math.max(.8,ry*.55),'#3f8a4a');ell(c,x-rx*.5,y-1.1,rx*.2,.7,'#59a85e');R(c,x+Math.round(rx*.4),y,Math.max(1,Math.round(rx*.5)),1,'#1c4428');R(c,x-rx,y-2,2,2,'#2e6a3a');R(c,x+rx-2,y-2,2,2,'#1c4428');R(c,x-rx+1,y-3,1,1,'#4a8a52');R(c,x+rx-2,y-3,1,1,'#2e6a3a')}
    ell(c,12,2,5,1.6,'#2e6a3a');ell(c,10.5,1.6,2.4,.9,'#3f8a4a');R(c,9,1,6,1,'#4a8a52');
    for(let i=0;i<10;i++){const px=2+Math.floor(h2(i,v,81)*20),py=1+Math.floor(h2(i,v,82)*15);if(h2(i,v,83)<.5)R(c,px,py,1,1,'#5a9a5e')}
    outline(cvs,'#0a1a10');return PCACHE[k]=cvs}
  if(style==='mawida2'){const [cvs,c]=mk(22,34);
    R(c,9,22,4,10,'#3a2a1a');R(c,11,22,2,10,'#24180e');R(c,8,31,6,1,'#2e2014');R(c,9,25,1,2,'#4a6a3a');R(c,12,28,1,2,'#4a6a3a');
    const tiers=[[11,20,9,4],[11,15,8,4],[11,10,6.5,4],[11,5.5,4.5,3.5],[11,2.5,2.5,2]];
    for(const [x,y,rx,ry] of tiers){ell(c,x,y+1,rx,ry,'#123a2e');ell(c,x-.5,y,rx-.8,ry-.9,'#1e5a44');ell(c,x-2,y-1,rx*.45,ry*.45,'#2e7a5a')}
    for(let i=0;i<12;i++){const px=3+Math.floor(h2(i,v,71)*16),py=3+Math.floor(h2(i,v,72)*20);if(h2(i,v,73)<.5)R(c,px,py,1,1,'#5aa078')}
    outline(cvs,'#06140e');return PCACHE[k]=cvs}
  const [cvs,c]=mk(20,26);
  R(c,8,17,4,7,'#6a4020');R(c,10,17,2,7,'#4a2a12');R(c,7,23,6,1,'#5a3418');
  ell(c,10,9.5,9.5,8.5,'#1c5c24');ell(c,9.5,9,8.2,7.4,'#287828');ell(c,8.5,7.5,6,5,'#40983c');
  for(let i=0;i<14;i++){const an=i/14*Math.PI*2;R(c,9.5+Math.cos(an)*5.6,8.5+Math.sin(an)*4.6,1,1,'#88d070')}
  ell(c,7,5.5,2,1.5,'#a8e088');R(c,12,12,3,1,'#14401c');R(c,4,11,2,1,'#14401c');
  outline(cvs,'#0c200c');return PCACHE[k]=cvs}
function rockCanvas(v){
  const k='rock'+v;if(PCACHE[k])return PCACHE[k];const [cvs,c]=mk(16,14);
  ell(c,8,8,7,5.5,'#686878');ell(c,7,7,5.5,4,'#9898a8');ell(c,5,5,2,1.4,'#d0d0dc');R(c,10,10,3,1,'#484858');R(c,2,9,2,1,'#484858');
  outline(cvs,'#202028');return PCACHE[k]=cvs}
function rukaCanvas(bw,bh){
  const k='ruka'+bw+'x'+bh;if(PCACHE[k])return PCACHE[k];
  const W0=bw*16,H0=bh*16,ox=2,oy=10,[cvs,c]=mk(W0+4,H0+12),cx=ox+W0/2;
  const wallTop=oy+H0-12,wallBot=oy+H0-1;
  for(let x=ox+4;x<ox+W0-4;x++)for(let y=wallTop;y<wallBot;y++)R(c,x,y,1,1,(x%2)?'#8a6a40':'#6e5230');
  R(c,ox+4,wallTop+5,W0-8,1,'#4a3418');R(c,ox+3,wallBot-1,W0-6,2,'#5a3a1e');
  R(c,cx-4,wallTop+1,8,wallBot-wallTop-1,'#140a04');R(c,cx-5,wallTop,1,wallBot-wallTop,'#6a4424');R(c,cx+4,wallTop,1,wallBot-wallTop,'#6a4424');R(c,cx-3,wallTop+1,3,5,'#a07850');
  const top=oy-8,eave=wallTop+2,rw=W0/2+1,dcy=eave-6,dry=dcy-top;
  const TH=['#f0cc78','#d4a850','#b08434','#8a6424'];
  for(let y=top;y<=eave;y++){let half=rw;if(y<dcy){const t=(dcy-y)/dry;half=rw*Math.pow(Math.max(0,1-Math.pow(t,2.2)),1/2.2)}
    const v=(y-top)/(eave-top);
    for(let x=Math.round(cx-half);x<Math.round(cx+half);x++){
      let ti=v<.25?0:v<.55?1:v<.85?2:3;const xr=(x-(cx-half))/(2*half);if(xr>.78&&ti<3)ti++;if(xr<.18&&ti>0&&v<.7)ti--;
      if((y-top+((x>>1)%2))%4===0)ti=Math.min(3,ti+1);
      R(c,x,y,1,1,TH[ti])}}
  for(let x=Math.round(cx-rw);x<Math.round(cx+rw);x++){const len=1+Math.floor(h2(x,9,44)*3);R(c,x,eave,1,len,(x%2)?'#8a6424':'#6a4818')}
  ell(c,cx,top+2,W0*.18,2,'#c89a48');R(c,cx-2,top+1,4,2,'#3a2410');
  outline(cvs,'#2a1808');
  return PCACHE[k]={cvs,ox,oy,smoke:[cx-ox,top-oy+1]};
}
