/* ============================================================
   NODNARB · people
   The engine's built-in people: the 18x32 figure generator of the games' classic graphics (src/retro.js,
   ctCharSpriteRaw), lifted as it is. A person is described by a "look", in the games' own format:
     {t:'F'|'M',            woman (küpam, long hair, trapelakucha) or man (makuñ, trarilonko)
      c,C   dress and its shade (women)        p,P   poncho or shirt and its shade (men)
      r     belt / band          b,B   headband and its marks        w  pattern on the belt
      s,S,q skin, its shade, cheek              h,H   hair and its light        l,L,f  legs, feet
      small:1  a child,  fixedSkin:1  do not apply the tn/ey/hr variations}
   An NPC may also give tn (0-4 skin tone), ey (0-5 eyes), hr (0-4 hair) to vary a shared look.
   A pack that has drawn its people uses picture sheets instead (NB.art.sheet).
   ============================================================ */
const SKINT=[['#ecb88c','#c48a5c'],['#e0a474','#b67a4a'],['#cc8c5a','#9e663a'],['#b0713e','#845026'],['#8f5730','#663c1e']];
const EYET=['#1c120e','#32200f','#4c3014','#6b4a1e','#3f4f2e','#3e6490'];
const HAIRT=[['#201820','#584860'],['#241a14','#5a4638'],['#33241a','#6e5440'],['#4a3524','#8a6a4c'],['#45261c','#7e4a38']];
const BASEP={o:'#181018',s:'#e8a878',S:'#c07850',h:'#201820',H:'#584860',b:'#d83030',B:'#f8d050',p:'#3050b0',P:'#203878',w:'#f0e8d0',r:'#d83030',l:'#5a4430',L:'#3a2a1c',f:'#6a3a1a',e:'#201018',W:'#ffffff',m:'#a04838',q:'#f09878',x:'#e0e0f0',X:'#9898b0',k:'#282438',K:'#14121e',c:'#8a2458',C:'#5a1838'};
const LOOKK=new Map();function lookKey(l){let k=LOOKK.get(l);if(!k){k=JSON.stringify(l||{});LOOKK.set(l,k)}return k}
function personSprite(look,dir,fr,seated,tn,ey,hr){
  const key='ct'+lookKey(look)+dir+fr+(seated?'z':'')+':'+(tn==null?'-':tn)+(ey==null?'-':ey)+(hr==null?'-':hr);if(CCACHE[key])return CCACHE[key];
  if(dir==='left')return CCACHE[key]=mirror(personSprite(look,'right',fr,seated,tn,ey,hr));
  const L0=look||{},pal=Object.assign({},BASEP,L0),F=L0.t==='F',small=!!L0.small;
  if(!L0.fixedSkin){if(tn!=null){pal.s=SKINT[tn][0];pal.S=SKINT[tn][1];pal.q=ctShade(SKINT[tn][0],.1)}if(ey!=null)pal.e=EYET[ey];if(hr!=null&&!L0.h){pal.h=HAIRT[hr][0];pal.H=HAIRT[hr][1]}}
  const W=18,H=small?26:32,g=[...Array(H)].map(()=>Array(W).fill(null));
  const P=(x,y,m)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)g[y][x]=m};
  const E=(cx,cy,rx,ry,m)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)g[y][x]=m};
  const Rr=(x,y,w,h,m)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)P(xx,yy,m)};
  const st=[0,1,0,2][fr%4];               // 0 stand, 1 left step, 2 right step
  const tY=14,tH=small?6:9,lY=tY+tH,lH=small?4:7;   // torso top/height, legs top/height
  const R=dir==='right',U=dir==='up';
  // ---- legs / feet ----
  if(seated){
    // folded legs: a lap in front, feet tucked at the sides
    const lc=F?'c':'l';
    if(R){Rr(6,lY,8,2,lc);Rr(12,lY+1,2,1,'f')}
    else{Rr(4,lY,10,2,lc);P(4,lY+2,'f');P(5,lY+2,'f');P(12,lY+2,'f');P(13,lY+2,'f')}
  } else if(!F||U||R){
    if(R){const a=st===1?-1:st===2?1:0;Rr(7+a,lY,3,lH-1,'l');Rr(9-a,lY,3,lH-1,'L');Rr(6+a*2,lY+lH-1,4,1,'f');Rr(9-a*2,lY+lH-1,4,1,'f')}
    else{const a=st===1?1:0,b=st===2?1:0;Rr(5,lY,3,lH-1-a,'l');Rr(10,lY,3,lH-1-b,'l');Rr(4,lY+lH-1-a,4,1,'f');Rr(10,lY+lH-1-b,4,1,'f')}
  } else {Rr(5,lY+lH-2,3,2,'f');Rr(10,lY+lH-2,3,2,'f')}
  // ---- torso ----
  const tc=F?'c':'p';
  if(R){Rr(6,tY,7,tH,tc);if(F&&!seated)for(let y=0;y<lH-1;y++)Rr(6-(y>>1),lY+y,7+(y>>1)+(y>>2),1,tc)}
  else{E(9,tY+2,5.2,2.6,tc);Rr(4,tY+1,10,tH-1,tc);if(F&&!seated)for(let y=0;y<lH-1;y++)Rr(4-(y>>2),lY+y,10+((y>>2)*2),1,tc)}
  // pattern band / belt
  const by=tY+tH-3;
  if(!U||F){if(R)Rr(6,by,7,1,'r');else Rr(4,by,10,1,'r');for(let x=(R?6:4);x<(R?13:14);x+=2)P(x,by+1,'w')}
  if(F&&!U){Rr(7,tY+1,4,1,'x');P(8,tY+2,'x');P(9,tY+2,'X')}   // trapelakucha
  // ---- arms & hands ----
  if(R){const a=st===1?-1:st===2?1:0;Rr(9+a,tY+1,2,tH-2,tc==='c'?'C':'P');Rr(9+a*2,tY+tH-1,2,2,'s')}
  else{const a=st===1?-1:st===2?1:0;Rr(2,tY+1+a,2,tH-2,tc==='c'?'C':'P');Rr(14,tY+1-a,2,tH-2,tc==='c'?'C':'P');Rr(2,tY+tH-1+a,2,2,'s');Rr(14,tY+tH-1-a,2,2,'s')}
  // ---- head ----
  const hx=R?8:9;
  if(U){E(9,7.4,7.4,7,'h');if(F){E(9,15,6.2,8,'h')}else E(9,12,5,2.6,'h')}
  else if(R){
    if(F)E(hx-2,14,4.2,7,'h');
    E(hx-.5,7.4,7,6.8,'h');E(hx+2.6,10.2,4.4,4.6,'s');P(hx+7,11,'s');P(hx+7,10,'s');
    Rr(hx,4,6,2,'h');Rr(hx+1,6,5,1,'h');P(hx+6,6,'h');P(hx+3,7,'h');
    Rr(hx-1,8,2,6,'h');P(hx+1,10,'S');P(hx+1,11,'S');
  } else {
    if(F){Rr(2,8,3,11,'h');Rr(13,8,3,11,'h');P(2,19,'.');P(15,19,'.')}
    E(9,7.4,7.4,6.8,'h');E(9,10.4,5.4,5,'s');
    for(let x=4;x<14;x++){const fy=6+(x%3===1?2:x%3===2?1:0);for(let y=4;y<=fy;y++)P(x,y,'h')}
    Rr(3,8,2,5,'h');Rr(13,8,2,5,'h');
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]==='.')g[y][x]=null;
  // headband (trarilonko) for men, band for women
  if(!small){if(!F){if(R)Rr(hx-6,5,13,1,'b');else if(!U)Rr(2,5,14,1,'b');else Rr(2,6,14,1,'b');for(let x=(R?hx-5:3);x<(R?hx+6:15);x+=3)P(x,U?6:5,'B')}
    else if(!U)Rr(R?hx-4:3,4,R?9:12,1,'b')}
  // ---- face ----
  if(!U){
    if(R){P(hx+4,8,'h');P(hx+5,8,'h');P(hx+4,9,'e');P(hx+5,9,'e');P(hx+4,10,'e');P(hx+5,10,'W');P(hx+4,11,'e');P(hx+5,11,'e');P(hx+6,13,'m');P(hx+3,12,'q')}
    else{P(6,8,'h');P(7,8,'h');P(11,8,'h');P(12,8,'h');
      for(const ex of [6,11]){P(ex,9,'e');P(ex+1,9,'e');P(ex,10,'e');P(ex+1,10,'e');P(ex,11,'e');P(ex+1,11,'e')}
      P(7,9,'W');P(12,9,'W');P(9,12,'S');P(8,13,'m');P(9,13,'m');P(5,12,'q');P(13,12,'q')}
  }
  // ---- render with shading + selective outline ----
  const [cvs,c]=mk(W,H),lit=(x,y,m)=>{const n=(xx,yy)=>xx<0||yy<0||xx>=W||yy>=H?null:g[yy][xx];return [n(x-1,y)!==m||n(x,y-1)!==m,n(x+1,y)!==m||n(x,y+1)!==m]};
  const base=m=>({h:pal.h,s:pal.s,S:pal.S,p:pal.p,P:pal.P,c:pal.c,C:pal.C,b:pal.b,B:pal.B,r:pal.r,w:pal.w,l:pal.l,L:pal.L,f:pal.f,e:pal.e,W:'#ffffff',m:pal.m,q:pal.q,x:pal.x,X:pal.X})[m]||'#ff00ff';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const m=g[y][x];if(!m)continue;let col=base(m);
    if('hspPcCl'.includes(m)){const [tl,br]=lit(x,y,m);if(tl&&!br)col=ctShade(col,.22);else if(br&&!tl)col=ctShade(col,-.3);else if(br&&tl)col=ctShade(col,-.1)}
    if(m==='h'&&!U&&((x+y)%5===0)&&y<6)col=ctShade(pal.H||pal.h,.15);
    if(m==='h'&&y>=1&&y<=3&&x>=(R?hx-3:6)&&x<=(R?hx+1:10)&&(x+y)%2===0)col=ctShade(pal.H||pal.h,.25);
    if(m==='s'&&x>(R?hx+3:11)&&y>11)col=ctShade(pal.S,0);
    c.fillStyle=col;c.fillRect(x,y,1,1)}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(g[y][x])continue;let nb=null;for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<W&&yy<H&&g[yy][xx]){nb=g[yy][xx];break}}
    if(nb){c.fillStyle=ctShade(base(nb),-.72);c.fillRect(x,y,1,1)}}
  if(seated){const hh=lY+4,[cv2,c2]=mk(W,hh);c2.drawImage(cvs,0,0,W,hh,0,0,W,hh);return CCACHE[key]=cv2}
  return CCACHE[key]=cvs;
}
