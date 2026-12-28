/* ============================================================
   NODNARB · ground
   The ground is not drawn tile by tile: every pixel is computed from the kind of ground under it and the kinds
   around it, the way the games do it (src/mapstate.js, gpix): grass in dithered ramps with tufts and flowers,
   paths and sand that meet the grass along a ragged line, water with a dark rim, foam, depth and moving
   glints, cliffs lit from above, slab floors. So a map of plain letters comes out without square edges.

   Colours come from a palette with the games' own keys, so their palettes port as they are:
     G0-G3 grass (dark to light)   S0-S3 sand   W0-W3, WF water and foam   D1-D3 path   C0-C3, CD stone and floor
     X0-X4 indoor wall (base, light, mid, dark, darkest)   FW, FY, FR flowers
   NB.addPalettes({name:{G1:'#...'}}); a map takes one with pal:'name' (or pal:{...} directly).

   A tile kind says which ground lies under it with g: 'g' grass, 't' tall grass, 'p' path, 's' sand, 'w' water,
   'r' rock, 'f' floor, 'x' indoor wall. A tile without g stands on the map's floor.
   ============================================================ */
const PL0={G0:'#18481c',G1:'#307c34',G2:'#48a048',G3:'#80c868',S0:'#b08848',S1:'#d8b878',S2:'#ecd498',S3:'#f8ecc0',
  W0:'#182060',W1:'#2c4c9c',W2:'#4068b8',W3:'#6890d8',WF:'#a8c8f8',D1:'#a87848',D2:'#c89860',D3:'#e0bc80',
  C0:'#201810',C1:'#3c2c20',C2:'#5a4430',C3:'#78604a',CD:'#4a3828',X0:'#6a4a26',X1:'#9a7444',X2:'#84603a',X3:'#3a2812',X4:'#140c04',
  FW:'#f8f8f8',FY:'#f8d848',FR:'#e85868'};
let PL={};NB.palettes={};NB.addPalettes=o=>Object.assign(NB.palettes,o);
function applyPal(m){const p=m&&(typeof m.pal==='string'?NB.palettes[m.pal]:m.pal)||{};PL={};for(const k in PL0)PL[k]=hexRGB(p[k]||PL0[k])}
applyPal(null);
const rgb=a=>'rgb('+Math.round(a[0])+','+Math.round(a[1])+','+Math.round(a[2])+')';
let GT=null,WD=null,GROUND=null,WATERF=[];
const gAt=(x,y)=>(x<0||y<0||x>=M.w||y>=M.h)?null:GT[y][x];
function edgeDist(tx,ty,lx,ly,pred){let d=99;const E=15.5;
  if(pred(gAt(tx-1,ty)))d=Math.min(d,lx+.5);if(pred(gAt(tx+1,ty)))d=Math.min(d,E-lx);
  if(pred(gAt(tx,ty-1)))d=Math.min(d,ly+.5);if(pred(gAt(tx,ty+1)))d=Math.min(d,E-ly);
  if(d<99)return d;
  if(pred(gAt(tx-1,ty-1)))d=Math.min(d,Math.hypot(lx+.5,ly+.5));if(pred(gAt(tx+1,ty-1)))d=Math.min(d,Math.hypot(E-lx,ly+.5));
  if(pred(gAt(tx-1,ty+1)))d=Math.min(d,Math.hypot(lx+.5,E-ly));if(pred(gAt(tx+1,ty+1)))d=Math.min(d,Math.hypot(E-lx,E-ly));
  return d}
const isLand=g=>g!==null&&g!=='w',isWater=g=>g==='w',isGrassy=g=>g==='g'||g==='t',isOpen=g=>g!==null&&g!=='r'&&g!=='x';
/* grass: a six-step ramp chosen by two layers of noise and dithered; tufts; now and then a flower (the games' ctGrass) */
let SNOWG=false;
/* snow where a map says snow:1: a cold white in soft drifts, blue in the hollows, a glint here and there, dry stalks */
function snowPix(gx,gy){let n=vnoise(gx,gy,40,105)*.7+vnoise(gx,gy,12,106)*.3;n=Math.max(0,Math.min(1,(n-.2)/.6));
  const ramp=[[176,196,226],[202,216,238],[224,232,246],[240,244,252],[252,253,255]];let col=ditherRamp(ramp,n,gx,gy);
  const d=vnoise(gx,gy*2.2,26,107);if(d>.56&&d<.6)col=lerp3(col,[150,174,214],.55);                       // the shadowed lip of a drift
  if(h2(gx,gy,108)<.006)return[255,255,255];
  if(h2(gx>>3,gy>>3,109)<.05){const lx=gx&7,ly=gy&7;if(lx===3&&ly>2&&ly<7)return[122,104,72];if((lx===2||lx===4)&&ly===3)return[150,130,92]}
  return col}
function ctGrass(gx,gy){
  if(SNOWG)return snowPix(gx,gy);
  let n=vnoise(gx,gy,44,5)*.75+vnoise(gx,gy,14,6)*.25;n=Math.max(0,Math.min(1,(n-.22)/.56));
  const ramp=[lerp3(PL.G0,PL.G1,.35),PL.G1,lerp3(PL.G1,PL.G2,.5),PL.G2,lerp3(PL.G2,PL.G3,.4),lerp3(PL.G2,PL.G3,.7)];
  let col=ditherRamp(ramp,n,gx,gy);
  const cx=gx>>2,cy=gy>>2;if(h2(cx,cy,41)<.16){const lx=gx&3,ly=gy&3;if((lx===1&&ly<3)||(lx===2&&ly===1))col=lerp3(col,PL.G3,.6);else if(lx===1&&ly===3)col=lerp3(col,PL.G0,.5)}
  if(h2(gx>>4,gy>>4,11)<.07){const fx=3+Math.floor(h2(gx>>4,gy>>4,12)*10),fy=3+Math.floor(h2(gx>>4,gy>>4,13)*10),dx=(gx&15)-fx,dy=(gy&15)-fy;if(dx===0&&dy===0)return PL.FY;if(Math.abs(dx)+Math.abs(dy)===1)return PL.FW}
  return col}
/* tall grass: blades four pixels high with light tips, thinning out toward its edge */
function tallGrass(gx,gy,tx,ty,lx,ly){
  const base=ctGrass(gx,gy),de=edgeDist(tx,ty,lx,ly,g=>g!==null&&g!=='t');
  if(SNOWG||de<1.5+vnoise(gx,gy,6,72)*3)return base;
  const row=Math.floor((gy+((gx>>1)%2)*2)/5),v=(gy+((gx>>1)%2)*2)%5,b=h2(gx,row,71);
  if(b<.62){if(v===0)return lerp3(PL.G3,b<.08?PL.FY:[255,255,255],b<.08?.5:.22);if(v<4)return b<.3?PL.G1:lerp3(PL.G0,PL.G1,.3)}
  return lerp3(base,PL.G0,.5)}
function wdep(gx,gy){const fx=(gx-8)/16,fy=(gy-8)/16,x0=Math.floor(fx),y0=Math.floor(fy),ax=fx-x0,ay=fy-y0;
  const Wv=(x,y)=>{x=Math.max(0,Math.min(M.w-1,x));y=Math.max(0,Math.min(M.h-1,y));return WD[y][x]};
  return ((Wv(x0,y0)*(1-ax)+Wv(x0+1,y0)*ax)*(1-ay)+(Wv(x0,y0+1)*(1-ax)+Wv(x0+1,y0+1)*ax)*ay)*16-8}
/* the colour of ground pixel (gx,gy) at water frame f */
function gpix(gx,gy,f,gov){
  const tx=gx>>4,ty=gy>>4,lx=gx&15,ly=gy&15,g=gov||GT[ty][tx];
  if(g==='w'){
    let dl=edgeDist(tx,ty,lx,ly,isLand);
    if(dl<12)dl-=.4+vnoise(gx,gy,9,93)*2.6;                     // a ragged shore instead of a ruler-straight one
    if(dl<0){let lg=null,bd=99;const E=15.5;                     // the land reaches into the water tile, never the other way
      for(const [dx,dy,d] of [[-1,0,lx+.5],[1,0,E-lx],[0,-1,ly+.5],[0,1,E-ly],[-1,-1,Math.hypot(lx+.5,ly+.5)],[1,-1,Math.hypot(E-lx,ly+.5)],[-1,1,Math.hypot(lx+.5,E-ly)],[1,1,Math.hypot(E-lx,E-ly)]]){
        const q=gAt(tx+dx,ty+dy);if(isLand(q)&&d<bd){bd=d;lg=q}}
      if(lg&&dl>-1.3&&(lg==='g'||lg==='t'||lg==='p'))return PL.S1;
      return gpix(gx,gy,f,lg==='g'||lg==='t'||lg==='s'||lg==='p'?(lg==='t'?'g':lg):'g')}
    if(dl<1)return PL.W0;
    if(dl<2.2+(((gx>>1)+f)%3===0?1:0))return PL.WF;
    if(dl<3.6)return PL.W3;
    let dep=dl<90?dl:wdep(gx,gy);dep+=Math.sin(gx*.09+gy*.05)*1.6+Math.sin(gx*.031-gy*.07)*2;
    const T=[lerp3(PL.W3,PL.WF,.2),PL.W3,lerp3(PL.W3,PL.W2,.6),PL.W2,lerp3(PL.W2,PL.W1,.6),PL.W1];
    let ti=dep<6?0:dep<10?1:dep<16?2:dep<24?3:dep<34?4:5;
    const nb=[6,10,16,24,34][ti];if(ti<5&&nb-dep<1.4&&((gx+gy)&1)===0)ti++;
    let col=T[ti];
    const ph=f*2.094,w1=Math.sin(gx*.21+gy*.62+ph)+Math.sin(gx*.07-gy*.33+ph*.5+1.3);
    if(w1>1.62)col=lerp3(col,PL.WF,.6);else if(w1>1.45&&(gx&1))col=lerp3(col,PL.WF,.35);else if(w1<-1.6)col=lerp3(col,PL.W0,.35);
    const u=(gx+f*3+((gy>>3)%2)*6)%14,v=gy%9;
    if(ti<=2&&((v===3&&(u===0||u===3))||(v===4&&(u===1||u===2))))col=lerp3(col,[220,236,255],.6);
    if(h2(gx>>2,gy,f+50)<.012)return[236,246,255];
    return col}
  /* broad dappled light over open ground, as under passing clouds */
  const dp=vnoise(gx,gy,38,81)*.7+vnoise(gx,gy,13,82)*.3,dap=M.indoor?0:dp>.62?.1:dp>.56&&((gx+gy)&1)?.05:dp<.3?-.06:0;
  const AO=c=>dap?[c[0]*(1-dap),c[1]*(1-dap)*.99,Math.min(255,c[2]*(1-dap)*1.04)]:c;
  if(g==='g')return AO(ctGrass(gx,gy));
  if(g==='t')return AO(tallGrass(gx,gy,tx,ty,lx,ly));
  if(g==='p'||g==='s'){
    const dg=gov?99:edgeDist(tx,ty,lx,ly,isGrassy),thr=-1.5+vnoise(gx,gy,11,95)*5.5+vnoise(gx,gy,4,96)*1.5+1;
    if(dg<thr-1)return AO(ctGrass(gx,gy));if(dg<thr)return AO(PL.G0);
    if(dg<thr+5&&h2(gx,gy,97)<.035)return AO(h2(gx,gy,98)<.5?PL.G1:PL.G2);          // stray tufts
    const dw=gov?99:edgeDist(tx,ty,lx,ly,isWater);
    if(g==='s'){if(dw<2+vnoise(gx,gy,15,93)*3)return AO(PL.S1);
      return AO(ditherRamp([PL.S1,lerp3(PL.S1,PL.S2,.5),PL.S2,lerp3(PL.S2,PL.S3,.5)],vnoise(gx,gy,14,21)*.6+vnoise(gx,gy,5,22)*.4,gx,gy))}
    if(dw<2)return AO(lerp3(PL.D1,PL.C1,.3));
    if(h2(gx>>1,gy>>1,8)<.035)return AO((gy&1)?PL.D1:lerp3(PL.D3,[255,255,255],.25));    // pebbles
    return AO(ditherRamp([PL.D1,lerp3(PL.D1,PL.D2,.5),PL.D2,lerp3(PL.D2,PL.D3,.5),PL.D3],vnoise(gx,gy,12,31)*.7+vnoise(gx,gy,4,32)*.3,gx,gy))}
  if(g==='r'){   // rock: a lit top where open ground lies above, a dark face where it lies below, cracks between
    const up=isOpen(gAt(tx,ty-1)),dn=isOpen(gAt(tx,ty+1)),lf=isOpen(gAt(tx-1,ty)),rt=isOpen(gAt(tx+1,ty));
    const n=vnoise(gx,gy,9,51)*.6+vnoise(gx,gy,3,52)*.4;
    let col=ditherRamp([PL.C1,lerp3(PL.C1,PL.C2,.5),PL.C2,lerp3(PL.C2,PL.C3,.5),PL.C3],n,gx,gy);
    const rag=Math.floor(vnoise(gx,gy,5,53)*3);
    if(dn&&ly>=9-rag){col=lerp3(PL.C0,PL.C1,ly>=14?.1:.6);if((gx+Math.floor(h2(gx>>2,ty,54)*3))%5===0&&ly<14)col=PL.C0}
    else if(up&&ly<=1+rag)col=lerp3(PL.C3,[255,255,255],ly===0?.28:.12);
    else if(h2(gx>>3,gy>>3,55)<.3){const u=gx&7,v=gy&7;if(u===v||(u+v===6&&h2(gx>>3,gy>>3,56)<.5))col=PL.C1}
    if((lf&&lx===0)||(rt&&lx===15))col=lerp3(col,PL.C0,rt?.6:.25);
    if(h2(gx,gy,57)<.012)col=PL.C3;
    return col}
  if(g==='f'){   // slab floor (the games' '_'): joints, a light and a dark edge on every slab, a shadow under a wall
    const u=gx%8,v=gy%8;
    let col=(u===7||v===7)?PL.C1:(u===0||v===0)?PL.C3:(h2(gx>>3,gy>>3,4)<.25?PL.CD:PL.C2);
    const a=gAt(tx,ty-1);if((a==='x'||a==='r')&&ly<5)col=lerp3(col,[10,6,4],ly<3?.45:.22);
    return col}
  if(g==='x'){   // indoor wall: a dark top, and a face of posts and boards where the room lies below
    const face=gAt(tx,ty+1)==='f',up=gAt(tx,ty-1);
    if(!face)return ((gx>>2)+(gy>>2))%2&&(gx%4===0||gy%4===0)?PL.X3:PL.X4;
    if(ly<2)return ly===0?PL.X1:PL.X2;
    if(ly>13)return PL.X3;
    if(gx%8===0)return PL.X3;if(gx%8===1)return PL.X1;
    return (ly%4===0)?PL.X3:((gx>>3)+(ly>>2))%2?PL.X0:PL.X2}
  return [0,0,0]}
/* paint the whole ground once per map; water gets three frames */
/* zones while painting: the palette and the snow of the pixel about to be painted */
let ZP=null,ZMIX=null,PLM=null,SNM=false;
function zset(x,y){let tx=x>>4,ty=y>>4;if(ZMIX[ty][tx]){tx=clamp(Math.floor((x+(vnoise(x,y,26,83)-.5)*30)/16),0,M.w-1);ty=clamp(Math.floor((y+(vnoise(x,y,26,84)-.5)*30)/16),0,M.h-1)}
  const q=ZP[M._zt[ty][tx]];if(q){PL=q.PL;SNOWG=q.snow}else{PL=PLM;SNOWG=SNM}}
/* ---------- squares: the ground of a big map, painted a piece at a time ----------
   A map of 2500 tiles or more (or one that says squares:true) has no picture of its whole ground. It is cut into squares
   of 8 by 8 tiles. A square that comes into view is first sketched (one colour for every 4 by 4 pixels, at once), then
   painted properly a few rows at a time, a few thousandths of a second each frame, nearest the player first; after
   those, the squares just out of view, so that walking does not show sketches. The furthest are forgotten. */
let CHUNKS=null;const CSZ=8,CPX=CSZ*16;
function chunkAt(cx,cy){const k=cx+','+cy;let q=CHUNKS.get(k);if(q)return q;
  const x0=cx*CPX,y0=cy*CPX,W=Math.min(CPX,M.w*16-x0),H=Math.min(CPX,M.h*16-y0),[gr,gc]=mk(CPX,CPX),[cv]=mk(CPX,CPX);
  q={cx,cy,x0,y0,W,H,gr,gc,cv,w:[null,null],row:0,fine:false,flat:false,water:false,id:null,wid:null,seen:0};
  for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4){const X=x0+x+1,Y=y0+y+1;if(ZP)zset(X,Y);const col=gpix(X,Y,0);gc.fillStyle='rgb('+col[0]+','+col[1]+','+col[2]+')';gc.fillRect(x,y,4,4)}
  PL=PLM;SNOWG=SNM;
  for(let ty=cy*CSZ;ty<Math.min(M.h,cy*CSZ+CSZ)&&!q.water;ty++)for(let tx=cx*CSZ;tx<Math.min(M.w,cx*CSZ+CSZ);tx++)if(GT[ty][tx]==='w'){q.water=true;break}
  CHUNKS.set(k,q);return q}
/* paint more rows of a square's proper picture, until the time is up; true when it is finished */
function chunkFine(q,until){const {x0,y0,W,H}=q;
  if(!q.id){q.id=q.gc.createImageData(W,H);if(q.water)q.wid=[q.gc.createImageData(W,H),q.gc.createImageData(W,H)]}
  const d=q.id.data;
  while(q.row<H){const y=q.row,Y=y0+y,gr=GT[Y>>4];
    for(let x=0;x<W;x++){const X=x0+x,i=(y*W+x)*4;if(ZP)zset(X,Y);const col=gpix(X,Y,0);d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255;
      if(q.water&&gr[X>>4]==='w')for(let f=1;f<3;f++){const c2=gpix(X,Y,f),wd=q.wid[f-1].data;wd[i]=c2[0];wd[i+1]=c2[1];wd[i+2]=c2[2];wd[i+3]=255}}
    q.row++;if(performance.now()>=until)break}
  PL=PLM;SNOWG=SNM;
  if(q.row<H)return false;
  q.gc.putImageData(q.id,0,0);if(q.water)q.w=q.wid.map(im=>{const [wc,wx]=mk(CPX,CPX);wx.putImageData(im,0,0);return wc});
  q.id=q.wid=null;q.fine=true;q.flat=false;return true}
function buildGround(){
  applyPal(M);SNOWG=!!M.snow;const w=M.w*T,h=M.h*T;
  GT=grid.map(r=>r.map(ch=>{const t=NB.tiles[ch]||{};if(t.g)return t.g;const u=NB.tiles[t.under||M.floor]||{};return u.g||(NB.tiles[M.floor]||{}).g||'g'}));
  /* how far each water tile is from land, in tiles: the depth of lakes and sea */
  WD=GT.map(r=>r.map(g=>g==='w'?99:0));
  for(let pass=0;pass<12;pass++){let ch=false;for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){if(WD[y][x]===0)continue;let m=99;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=M.w||yy>=M.h)continue;m=Math.min(m,WD[yy][xx]+1)}
      if(m<WD[y][x]){WD[y][x]=m;ch=true}}if(!ch)break}
  for(const r of WD)for(let i=0;i<r.length;i++)if(r[i]===99)r[i]=6;
  /* zones: each has its palette and may be under snow. Where two meet, the border follows a slow noise, not the tiles */
  let zp=null;PLM=PL;SNM=SNOWG;ZMIX=null;
  if(M.zone&&M.zones){zp={};for(const k in M.zones){const z=M.zones[k];if(z.pal){applyPal({pal:z.pal});zp[k]={PL,snow:!!z.snow}}else zp[k]={PL:PLM,snow:!!z.snow}}PL=PLM;
    const ZT=grid.map((r,y)=>r.map((q,x)=>M.zone(x,y)));M._zt=ZT;
    ZMIX=ZT.map((r,y)=>r.map((z,x)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const q=(ZT[y+j]||[])[x+i];if(q!==undefined&&q!==z)return true}return false}))}
  ZP=zp;CHUNKS=null;
  /* a big map is not painted whole: it is painted in squares as the player comes near (see the squares below) */
  if(M.squares!==undefined?M.squares:M.w*M.h>=2500){CHUNKS=new Map();GROUND=null;WATERF=[];return}
  const [cv,c]=mk(w,h),id=c.createImageData(w,h),d=id.data;let water=false;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(ZP)zset(x,y);const col=gpix(x,y,0),i=(y*w+x)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255;if(!water&&GT[y>>4][x>>4]==='w')water=true}
  c.putImageData(id,0,0);GROUND=cv;WATERF=[];
  if(water)for(let f=1;f<3;f++){const [wc,wx]=mk(w,h),wi=wx.createImageData(w,h),wd=wi.data;
    for(let ty=0;ty<M.h;ty++)for(let tx=0;tx<M.w;tx++){if(GT[ty][tx]!=='w')continue;
      for(let y=ty*16;y<ty*16+16;y++)for(let x=tx*16;x<tx*16+16;x++){if(ZP)zset(x,y);const col=gpix(x,y,f),i=(y*w+x)*4;wd[i]=col[0];wd[i+1]=col[1];wd[i+2]=col[2];wd[i+3]=255}}
    wx.putImageData(wi,0,0);WATERF.push(wc)}
  PL=PLM;SNOWG=SNM}
