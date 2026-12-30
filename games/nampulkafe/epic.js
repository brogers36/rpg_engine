/* Ñampulkafe on Nodnarb · the last battle through time, its first layer: the fall before every page.
   src/kuyvortex.js (the stream of time and the tumbling, from Kuyfi Mapu), src/namepic.js and src/namepmus.js, each whole as it is; and from
   src/namepicb.js only the piece that puts the fall before each page. The rest of namepicb.js (the summons, the calls, Kom) is not ported */
/* Copied character for character from Ñampulkafe (brogers36/nampulkafe, commit 068464d) by a script; the few places
   where a line had to change for Nodnarb are listed at the top of compat.js. No Mapudungun here is new. */
/* ---- kuyvortex.js ---- */
/* ============================================================
   THE TUNNEL OF TIME, redrawn (Dec 12, later). Brandon: the time-travel animations "need a lot of work to look more
   dynamic and realistic". Until now the tunnel was a picture drawn three times at growing sizes, with rings over it.
   This is a real tunnel: every pixel of the screen is given an angle around the eye and a depth down the tube, once,
   and each frame the walls are looked up in a texture that slides toward you and twists. So the walls stream past,
   the far end stays far, the eye can wander and the whole tube can turn, at any speed.
   - the walls' texture is cut from Gemini's own tunnel pictures when they have loaded (unrolled around their eye, so
     the rings of words become bands that rush by), over veined light made here; without the art, the veins alone
   - kyVortex(c,W,H,o) draws it; o: z (how far you have fallen), rot, twist, ex/ey (where the eye is, off centre),
     a and b (two textures) with mix between them, glow (the colour of the far end), eye (how big the far end is), blur
   - kvStreaks: light tearing past; kvBolt: a crack of lightning along the wall; kvCard: a picture of some year flung past
   Used by the journey to the past (src/kuytime.js), the pull and the passage (src/kuyfinale.js) and the ending.
   ============================================================ */
const KV={W:0,H:0,ang:null,dep:null,fog:null,buf:null,bc:null,img:null,tex:{},art:{}};
function kvInit(W,H){if(KV.W===W&&KV.H===H)return;KV.W=W;KV.H=H;const w2=W*2,h2=H*2;
  KV.ang=new Uint16Array(w2*h2);KV.dep=new Float32Array(w2*h2);KV.fog=new Uint8Array(w2*h2);
  const R=Math.hypot(W,H)*.62;
  for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){const dx=x-W,dy=(y-H)/.84,r=Math.hypot(dx,dy),i=y*w2+x;
    KV.ang[i]=Math.round((Math.atan2(dy,dx)/6.2832+.5)*1024)&1023;KV.dep[i]=2600/(r+5);KV.fog[i]=Math.min(255,Math.round(r/R*255))}
  const [b,bc]=mk(W,H);KV.buf=b;KV.bc=bc;KV.img=bc.createImageData(W,H)}
const KV_PAL={cold:[[4,8,34],[36,96,210],[214,244,255]],warm:[[30,13,5],[196,112,38],[255,238,196]],violet:[[12,6,30],[112,58,196],[242,224,255]],pale:[[34,34,64],[150,152,204],[255,250,236]],snow:[[20,30,52],[120,160,214],[250,252,255]]};
/* veined light, the same at both ends of the texture so it never shows a seam */
function kvProc(pal){const P=KV_PAL[pal]||KV_PAL.violet,t=new Uint8Array(1024*256*3);
  const lat=(gu,gv,s)=>{const g=new Float32Array(gu*gv);for(let i=0;i<g.length;i++){let h=(i*374761393+s*668265263)|0;h=(h^(h>>>13))*1274126177|0;g[i]=((h^(h>>>16))>>>0)/4294967296}
    return(u,v)=>{const fu=u*gu/1024,fv=v*gv/256,u0=Math.floor(fu),v0=Math.floor(fv),a=fu-u0,b=fv-v0,sa=a*a*(3-2*a),sb=b*b*(3-2*b),A=(x,y)=>g[((y%gv+gv)%gv)*gu+((x%gu+gu)%gu)];
      return (A(u0,v0)*(1-sa)+A(u0+1,v0)*sa)*(1-sb)+(A(u0,v0+1)*(1-sa)+A(u0+1,v0+1)*sa)*sb}};
  const n1=lat(8,3,1),n2=lat(24,5,2),n3=lat(64,12,3),n4=lat(14,2,4);
  for(let v=0;v<256;v++)for(let u=0;u<1024;u++){const base=n1(u,v)*.55+n2(u,v)*.3+n3(u,v)*.15,vein=Math.pow(1-Math.abs(2*n4(u+n2(u,v)*120,v)-1),9),ring=(v%64)<2?.3:0;
    let k=Math.min(1,base*.8+vein*.55+ring);k=k*k*(3-2*k);const i=(v*1024+u)*3,a=k<.5?P[0]:P[1],b=k<.5?P[1]:P[2],f=k<.5?k*2:k*2-1;
    t[i]=a[0]+(b[0]-a[0])*f;t[i+1]=a[1]+(b[1]-a[1])*f;t[i+2]=a[2]+(b[2]-a[2])*f}
  return t}
/* a tunnel picture unrolled around its eye: across is the way round, down is the way out from the eye */
function kvFromArt(im,ex,ey,r0,r1,under,w){const S2=640,[cv,c]=mk(S2,S2);c.imageSmoothingEnabled=true;c.drawImage(im,0,0,S2,S2);let d;try{d=c.getImageData(0,0,S2,S2).data}catch(e){return under}
  const t=new Uint8Array(1024*256*3);
  for(let v=0;v<256;v++){const rr=(r0+(r1-r0)*v/255)*S2;for(let u=0;u<1024;u++){const a=(u/1024-.5)*6.2832,x=Math.round(ex*S2+Math.cos(a)*rr),y=Math.round(ey*S2+Math.sin(a)*rr),i=(v*1024+u)*3;
      if(x<0||y<0||x>=S2||y>=S2){t[i]=under[i];t[i+1]=under[i+1];t[i+2]=under[i+2];continue}const j=(y*S2+x)*4;
      t[i]=Math.min(255,d[j]*w+under[i]*(1-w)*1.1);t[i+1]=Math.min(255,d[j+1]*w+under[i+1]*(1-w)*1.1);t[i+2]=Math.min(255,d[j+2]*w+under[i+2]*(1-w)*1.1)}}
  return t}
function kvTex(key){const ok=i=>i&&i.complete&&i.naturalWidth>0,G=typeof GEMI!=='undefined'?GEMI:null;
  if(!KV.tex[key])KV.tex[key]=kvProc(key==='passage'?'pale':key);
  if(!KV.art[key]){let im=null,p=null;
    if(key==='cold'&&G&&G.en&&ok(G.en.tt_tunnel_cold)){im=G.en.tt_tunnel_cold;p=[.5,.5,.03,.5,.62]}
    else if(key==='warm'&&G&&G.en&&ok(G.en.tt_tunnel_warm)){im=G.en.tt_tunnel_warm;p=[.5,.5,.03,.5,.62]}
    else if(key==='passage'&&typeof PBGI!=='undefined'&&ok(PBGI.passage)){im=PBGI.passage;p=[.765,.44,.04,.42,.6]}
    if(im){KV.art[key]=1;KV.tex[key]=kvFromArt(im,p[0],p[1],p[2],p[3],KV.tex[key],p[4])}}
  return KV.tex[key]}
function kyVortex(c,W,H,o){kvInit(W,H);const A=kvTex(o.a||'violet'),Bt=o.b?kvTex(o.b):null,m=Bt?Math.max(0,Math.min(1,o.mix||0)):0,mi=Math.round(m*256),d=KV.img.data,w2=W*2;
  const ox=Math.max(0,Math.min(W,Math.round(W/2-(o.ex||0)))),oy=Math.max(0,Math.min(H,Math.round(H/2-(o.ey||0))));
  const rotU=Math.round((o.rot||0)*1024/6.2832),z=o.z||0,tw=o.twist||0,g=o.glow||[255,255,255],eye=Math.max(8,Math.round((o.eye||.2)*255)),dk=o.dark==null?1:o.dark;
  const ang=KV.ang,dep=KV.dep,fog=KV.fog;let p=0;
  for(let y=0;y<H;y++){let i=(y+oy)*w2+ox;for(let x=0;x<W;x++,i++,p+=4){const dv=dep[i];let v=(dv+z)&511;if(v>255)v=511-v;const u=(ang[i]+rotU+(dv*tw*4|0))&1023,t=((v<<10)|u)*3;
      let r=A[t],gg=A[t+1],b=A[t+2];if(mi){r+=(Bt[t]-r)*mi>>8;gg+=(Bt[t+1]-gg)*mi>>8;b+=(Bt[t+2]-b)*mi>>8}
      const f=fog[i];if(f<eye){const k=(f*256/eye)|0,k2=k*k>>8;r=g[0]+((r-g[0])*k2>>8);gg=g[1]+((gg-g[1])*k2>>8);b=g[2]+((b-g[2])*k2>>8)}
      else if(f>150){const k=256-(((f-150)*dk)|0);r=r*k>>8;gg=gg*k>>8;b=b*k>>8}                         // the rim falls into shadow
      d[p]=r;d[p+1]=gg;d[p+2]=b;d[p+3]=255}}
  KV.bc.putImageData(KV.img,0,0);c.drawImage(KV.buf,0,0);
  const bl=o.blur==null?.5:o.blur;if(bl>0){const ex=W/2+(o.ex||0),ey=H/2+(o.ey||0);c.save();c.globalCompositeOperation='lighter';
    for(const [s,a] of [[1.05,.13],[1.12,.08],[1.22,.05]]){c.globalAlpha=a*bl;c.drawImage(KV.buf,ex-ex*s,ey-ey*s,W*s,H*s)}c.restore()}}   // the picture smeared outward from the eye: speed
function kvStreaks(c,W,H,ex,ey,t,spd,col,n){const cx=W/2+ex,cy=H/2+ey;c.save();c.lineWidth=1;c.globalCompositeOperation='lighter';
  for(let i=0;i<(n||70);i++){const a=i*2.39996+Math.sin(i*12.9898)*.7,ph=((t*spd*.012*(1+(i%5)*.22)+i*.137)%1),r0=8+ph*ph*Math.max(W,H)*.75,len=4+ph*ph*46*spd,al=Math.sin(ph*Math.PI)*.45;
    c.strokeStyle='rgba('+col+','+al+')';c.beginPath();c.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*.84);c.lineTo(cx+Math.cos(a)*(r0+len),cy+Math.sin(a)*(r0+len)*.84);c.stroke()}
  c.restore()}
function kvBolt(c,W,H,ex,ey,seed,life,col){const cx=W/2+ex,cy=H/2+ey,rn=k=>{let h=(seed*374761393+k*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
  let a=rn(1)*6.283,r=14+rn(2)*20;c.save();c.globalCompositeOperation='lighter';
  for(const [lw,al] of [[5,.18],[2.5,.45],[1,1]]){c.strokeStyle='rgba('+col+','+al*life+')';c.lineWidth=lw;c.beginPath();let aa=a,rr=r;c.moveTo(cx+Math.cos(aa)*rr,cy+Math.sin(aa)*rr*.84);
    for(let k=0;k<11;k++){aa+=(rn(10+k)-.5)*.5;rr+=10+rn(30+k)*18;c.lineTo(cx+Math.cos(aa)*rr,cy+Math.sin(aa)*rr*.84)}c.stroke()}
  c.restore()}
/* a picture of some year, flung out of the eye and past you, turning */
function kvCard(c,W,H,ex,ey,im,ph,ang,w0){if(!im||!(im.width||im.naturalWidth))return;const cx=W/2+ex,cy=H/2+ey,k=ph*ph,r=6+k*Math.max(W,H)*.7,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,w=(w0||70)*(.08+k*1.5),h=w*ih/iw;
  c.save();c.translate(cx+Math.cos(ang)*r,cy+Math.sin(ang)*r*.84);c.rotate(Math.sin(ph*5+ang)*.5+ph*1.2);c.globalAlpha=Math.sin(Math.min(1,ph*1.15)*Math.PI)*.92;
  c.fillStyle='rgba(255,255,255,.85)';c.fillRect(-w/2-1,-h/2-1,w+2,h+2);c.drawImage(im,-w/2,-h/2,w,h);c.restore()}
/* ---- the hero falling through time (Dec 13). Brandon: "the player animation while time traveling looks really rigid. It
   needs to be animated with moving limbs and facial expressions."  Until now the tunnels played the fall sheet's top row,
   which is one standing pose turned four ways, so nothing on the body moved.
   kyTumbleSet(): Gemini's tumble sheet when it has come (tumble_<hero>, docs/Kuyfi_Mapu_viaje_tumble_Gemini.docx: three looping rows
   of four, panic / spinning / steadying, the limbs and the face changing frame to frame); until then the fall sheet's
   middle row (arms up, the face going from a shout to wide eyes to steadier to eyes shut), played as a swing.
   kyTumble(c,x,y,t,o): draws it with the body's own motion on top: the row picked by o.phase (0 panic, 1 spin, 2 steady),
   a sway, a squash and stretch, and the clothes and hair fluttering upward in the wind of the fall (the picture drawn in
   thin strips, each pushed sideways a little, more toward the top). o: s scale, rot, a alpha, flut (flutter, 0-1). ---- */
function kyTumbleSet(){const G=typeof GEMI!=='undefined'?GEMI:null,ok=i=>i&&i.complete&&i.naturalWidth>0,h=typeof heroLook==='function'?heroLook():'';
  const T=G&&G.idl&&G.idl['tumble_'+h];if(T&&T.length>=12&&T.every(ok))return {k:'tumble',f:T};
  const F=G&&G.idl&&G.idl['fall_'+h];if(F&&F.length>=8&&F.slice(4,8).every(ok))return {k:'fall',f:F};
  return null}
const KT_SEQ=[[4,5,4,5,5,4],[5,6,5,7,6],[6,7,7,6]],KT_SP=[6,8,11];
function kyTumbleImg(set,t,phase){const r=Math.max(0,Math.min(2,Math.round(phase||0)));
  if(set.k==='tumble')return set.f[r*4+Math.floor(t/[5,6,8][r])%4];
  const q=KT_SEQ[r];return set.f[q[Math.floor(t/KT_SP[r])%q.length]]}
function kyTumble(c,x,y,t,o){o=o||{};const set=o.set||kyTumbleSet();if(!set)return false;const im=o.im||kyTumbleImg(set,t,o.phase);if(!im)return false;
  const r=Math.max(0,Math.min(2,Math.round(o.phase||0))),s=o.s==null?1:o.s,sw=[.22,.12,.06][r],sq=[.07,.05,.03][r];
  let rot=(o.rot||0)+Math.sin(t*[.16,.09,.05][r])*sw;const k=Math.sin(t*[.34,.22,.14][r]);
  if(set.k==='tumble'){   // the tumble art is drawn facing the viewer, hair streaming up: only the spinning row turns all the way round;
    // panic and steadying lean (a fifth of the scene's turn) and stay the right way up, and the turn is eased so a change of row never snaps
    const wr=v=>{v%=2*Math.PI;return v>Math.PI?v-2*Math.PI:v<-Math.PI?v+2*Math.PI:v},want=r===1?rot:wr(rot)*.2+Math.sin(t*[.16,.09,.05][r])*sw;
    const K=kyTumble.K||(kyTumble.K={a:want,t:t});if(Math.abs(t-K.t)>30)K.a=want;K.t=t;K.a+=wr(want-K.a)*.1;rot=K.a}
  const w=im.width,h=im.height,flut=(o.flut==null?(set.k==='tumble'?0:1):o.flut)*[2.2,1.6,1][r];   // the tumble art has its own streaming hair and clothes
  c.save();c.globalAlpha=o.a==null?1:o.a;c.translate(x,y);c.rotate(rot);c.scale(s*(1+sq*k),s*(1-sq*k));
  if(flut>.2&&h>8){const st=2;for(let yy=0;yy<h;yy+=st){const up=1-yy/h,dx=Math.sin(t*.45+yy*.35)*flut*up*up;c.drawImage(im,0,yy,w,Math.min(st,h-yy),-w/2+dx,-h/2+yy,w,Math.min(st,h-yy))}}
  else c.drawImage(im,-w/2,-h/2);
  c.restore();return true}
/* ---- Dec 18 (Brandon): Liwen and the kuku fall through time too, not as stiff little figures. kyTumbleWho(c,who,x,y,t,o):
   their own Gemini sheet when it has come (tumble_liwen / tumble_kuku, docs/Kuyfi_Mapu_Liwen_kuku_tumble_Gemini.docx: same
   three rows as the heroes'), else a stand-in from their 2x battle sheets with the same sway, squash and flutter: the hurt
   pose for the panic and spin (arms flung, hair streaming), the arms-up pose (Liwen) or the singing pose (the kuku) for the
   steady glide. Returns false when there is no art yet (the caller then draws the small figure). ---- */
function kyTumbleWho(c,who,x,y,t,o){o=o||{};const ok=i=>i&&i.complete&&i.naturalWidth>0,G=typeof GEMI!=='undefined'?GEMI:null;
  const T=G&&G.idl&&G.idl['tumble_'+who];
  if(T&&T.length>=12&&T.every(ok)){const K0=kyTumble.K;kyTumble.K=kyTumbleWho['K'+who];const r=kyTumble(c,x,y,t,Object.assign({},o,{set:{k:'tumble',f:T}}));kyTumbleWho['K'+who]=kyTumble.K;kyTumble.K=K0;return r}
  if(typeof kyHbOk!=='function'||!kyHbOk('h2',who))return false;
  const ph=Math.round(o.phase||0),im=KYHBI.h2[who][o.pose!=null?o.pose:(ph>=2?2:3)];if(!ok(im))return false;
  return kyTumble(c,x,y,t,Object.assign({},o,{set:{k:'fall',f:[]},im,s:(o.s==null?1:o.s)*.66,flut:o.flut==null?1:o.flut}))}

/* ---- namepic.js ---- */
/* ============================================================
   ÑAMPULKAFE · THE LAST BATTLE, THROUGH TIME (Dec 23, Brandon: "This is the culminating battle of the trilogy. It needs to be epic. It should be a
   multistage battle through time, with dodge sequences in the time stream, appearances of old allies from previous games, old enemies summoned to
   try and hinder us, epic music etc. It has to top the tower climb from kuyfi.")
   What was there (src/namfin.js) stays: five pages, in the order the player wrote them; he falls only when the oath and its answer are read. Around it:
     the fall      before every page he tears the road open and you fall through the years to the next ring (fzFall). Each fall is his oath as a storm:
                     ulk  spears of ice                              nut  walls of cracked stone; Kallfütrewa on the other side, mirroring you
                     kim  the light goes out; burning pages, a blade of ink   win  his arms turn like spokes, broken iron, a wind that carries you off
                     tuk  black water comes up, and faces are forgotten on their way to you.   In all of them, his hand comes for you
                   Pieces of words come down the stream. Build the answer (ülkantu- + -pe), then the promise (ülkantu- + -aiñ), and he is hit by it.
                   Old wekufü cross the stream; an old friend falls beside you for a while. You cannot be thrown out: at none, the round starts again.
     he remembers  in every page he calls back two of those you had already beaten, one from Kewün ñi Newen and one from Kuyfi Mapu ...
     you call      ... and somebody is knocking on the ring. Call them by their number: Küpange (one), Küpamu (two), Küpamün (more).
     Kom           after the fifth page he puts on everything at once. One more fall, through all five storms, with everybody around you; and a sixth form,
                   nz5, who wears each oath in turn. Each time, the answer brings down on him a whole group: the ngen, the heroes, the lof, the ten, and
                   at the end Liwen, who is a girl, and the kuku, who is the same person.
   Flags: fn_fell (falls done), fz_k (1 he has put on everything, 2 the last fall is over, 3 won). Music: src/namepmus.js.
   ============================================================ */
const FZE=()=>S.gloss==='en',FZIM=i=>!!i&&((i.complete===undefined)||(i.complete&&i.naturalWidth>0)),FZW=i=>i.naturalWidth||i.width,FZH=i=>i.naturalHeight||i.height;
const FZG={   /* page: [ [enemy, its name for the call, the memory, who comes] x2 ] */
  ulk:[{t:'witranalwe',es:'¿Te acuerdas de este?», pregunta. Y de la nieve sale el Witranalwe, sin caballo, igual que la noche en que lo venciste.',en:'Do you remember this one?" it asks. And out of the snow comes the Witranalwe, without his horse, just as he was the night you beat him.',a:'pewen'},
       {t:'awkin',es:'Y este, que repetía todo lo que le decían.» El Weda Awkiñ abre la boca, y de adentro no sale ni el eco.',en:'And this one, who repeated everything he was told." The Weda Awkiñ opens its mouth, and not even the echo comes out.',a:'inst'}],
  nut:[{t:'walichu',es:'Este vivía solo en la pampa. No hablaba con nadie. Qué tranquilidad.» Entre las espigas se levanta el Walichu.',en:'This one lived alone on the plains. He spoke to nobody. So peaceful." Among the ears of wheat the Walichu rises.',a:'lelfun'},
       {t:'ifunche',es:'Y a este lo sentaron de cara a la pared.» El Ifünche sale rengueando de la herida.',en:'And this one they sat facing the wall." The Ifünche comes limping out of the wound.',a:'liwnaw'}],
  kim:[{t:'cherrufe',es:'Los libros se queman tan bien», dice, y deja entrar al Cherufe.',en:'Books burn so well," it says, and lets the Cherufe in.',a:'mawida'},
       {t:'mangin',es:'Y lo que no se quema, se moja.» El Mangiñ entra al galope por la ventana de la sala.',en:'And what does not burn gets wet." The Mangiñ gallops in through the classroom window.',a:'lof'}],
  win:[{t:'kaleuche',es:'Tantos que se fueron en este», dice con cariño. Y entre los edificios, sin agua, navega el Kaleuche.',en:'So many of them left on this," it says fondly. And in between the buildings, with no water, the Kaleuche comes sailing.',a:'kuruf'},
       {t:'ktrapial',es:'Y este cuidaba que nadie volviera de noche.» El Kurü trapial baja de una azotea sin hacer ruido.',en:'And this one saw to it that nobody came back by night." The Kurü trapial drops from a rooftop without a sound.',a:'her1'}],
  tuk:[{t:'trelke',es:'Lo que se hunde no se acuerda.» Bajo la marea se abre el Trelke-wekufü, como un cuero que respira.',en:'What sinks does not remember." Under the tide the Trelke-wekufü spreads open, like a hide that breathes.',a:'lafken'},
       {t:'ftromu',es:'Y este soy casi yo.» Del agua negra se levanta la Fütra tromü.',en:'And this one is nearly me." Out of the black water rises the Fütra tromü.',a:'her2'}]};
const FZHS=()=>['millaray','ayelen','llanka','kallfurungi','lienkura'].filter(h=>h!==heroLook()),FZHN={millaray:'Millaray',ayelen:'Ayelen',llanka:'Llanka',kallfurungi:'Kallfürüngi',lienkura:'Lienkura'};
const FZNG={pewen:['Ngen-pewen','Ngen-pewen'],lelfun:['Ngen-lelfün','Ngen-lelfün'],mawida:['Ngen-mawida','Ngen-mawida'],kuruf:['Ngen-kürüf','Ngen-kürüf'],lafken:['Ngen-lafken','Ngen-lafken']};
/* who they are: how many, their names, what is heard on the other side of the ring, what they do */
const FZA={
  pewen:{n:1,es:'Huele a resina. Es alguien muy viejo, con raíces.',en:'There is a smell of resin. It is someone very old, with roots.',do:['El pewen más viejo del mundo pone una sola mano sobre el Witranalwe. Con eso basta.','The oldest pewen in the world lays a single hand on the Witranalwe. That is enough.']},
  lelfun:{n:1,es:'El trigo se inclina entero hacia el anillo. Viene alguien, con una corona de espigas.',en:'All the wheat leans toward the ring. Someone is coming, with a crown of grain.',do:['La pampa entera se acuesta de un lado, y el Walichu con ella.','The whole plain lies down to one side, and the Walichu with it.']},
  mawida:{n:1,es:'Se oye crecer algo. Alguien, con hojas en el pelo, golpea con los nudillos.',en:'You can hear something growing. Someone with leaves for hair is rapping with their knuckles.',do:['El monte le crece encima al Cherufe. Cuando se apaga, ya hay helechos.','The forest grows over the Cherufe. By the time he goes out, there are ferns.']},
  kuruf:{n:1,es:'El anillo silba. Alguien, del otro lado, está tomando aire.',en:'The ring is whistling. Someone on the other side is taking a breath.',do:['El viento sopla una vez, y el Kaleuche se va por donde vino, con las velas al revés.','The wind blows once, and the Kaleuche goes back the way it came, with its sails inside out.']},
  lafken:{n:1,es:'Una ola toca la puerta, y espera. Es alguien grande.',en:'A wave is knocking on the door, and waiting. It is someone big.',do:['El mar recoge el cuero, lo dobla, y se lo lleva. Era suyo.','The sea picks up the hide, folds it, and takes it away. It was hers.']},
  inst:{n:8,es:'Un kultrun, una pifilka, una trutruka... Son los ocho, y vienen afinando.',en:'A kultrun, a pifilka, a trutruka... It is the eight of them, and they are tuning up.',do:['Tocan los ocho a la vez. El Weda Awkiñ trata de repetirlo, y se le rompe la boca de tanta música.','All eight play at once. The Weda Awkiñ tries to repeat it, and its mouth breaks from so much music.']},
  liwnaw:{n:2,es:'Dos personas discuten del otro lado sobre quién golpea. Las conoces: Liwen y Nawel.',en:'Two people on the other side are arguing about who gets to knock. You know them: Liwen and Nawel.',do:['Nawel lo agarra de un brazo y Liwen del otro, sin dejar de discutir. El Ifünche se va para no seguir oyéndolos.','Nawel takes one arm and Liwen the other, without a pause in the argument. The Ifünche leaves so as not to have to hear any more of it.']},
  lof:{n:5,es:'Son muchos, y traen comida. Es la gente de tu lof: el lonko, la ñimife, la que cocina, los pescadores.',en:'There are a lot of them, and they have brought food. It is the people of your lof: the lonko, the weaver, the cook, the fishers.',do:['Hacen una fila y se pasan baldes, como la vez de la inundación. Al Mangiñ lo devuelven al río, balde por balde.','They form a line and pass buckets, as they did the time of the flood. They return the Mangiñ to the river, one bucket at a time.']},
  her1:{n:2,do:['Uno por la izquierda, otro por la derecha. El Kurü trapial no sabe a quién mirar, y se queda sin noche.','One from the left, one from the right. The Kurü trapial does not know which of them to look at, and runs out of night.']},
  her2:{n:2,do:['Le entran corriendo por un lado y le salen por el otro. La Fütra tromü se queda mirándose el hoyo.','They run into it on one side and out of it on the other. The Fütra tromü stands there looking at the hole.']}};
function fzWho(a){const h=FZHS();if(a==='her1'||a==='her2'){const [p,q]=a==='her1'?[h[0],h[1]]:[h[2],h[3]];return Object.assign({},FZA[a],{nm:FZHN[p]+' ka '+FZHN[q],es:'Golpean dos veces, con dos manos distintas. Son '+FZHN[p]+' y '+FZHN[q]+', que también '+'hicieron este viaje.',en:'Two knocks, from two different hands. It is '+FZHN[p]+' and '+FZHN[q]+', who made this journey too.'})}
  return Object.assign({nm:FZNG[a]?FZNG[a][0]:{inst:'Pu ayekawe',liwnaw:'Liwen ka Nawel',lof:'Kom lof'}[a]},FZA[a])}
/* their pictures: [image, height on a stage 224 high] */
function fzCast(a){const E=GEMI.en,out=[],p=(im,h,o)=>{if(FZIM(im))out.push(Object.assign({im,h},o||{}))},hb=(n,k)=>typeof KYHBI!=='undefined'&&KYHBI.h2&&KYHBI.h2[n]&&KYHBI.h2[n][k];
  const ng=k=>{const n=GEMI.ng&&GEMI.ng[k];p(n&&n.f&&n.f[0],138,{glow:1})},her=(k,ps)=>p(hb(k,ps==null?1:ps),92),g=(L,h)=>L.forEach(k=>p(GEMI.ch[k]&&GEMI.ch[k][0],h));
  const naw=()=>p((GEMI.idl.nawel_battle&&GEMI.idl.nawel_battle[1])||E.nawel_battle,84),hs=FZHS();
  if(FZNG[a])ng(a);else if(a==='ngen')Object.keys(FZNG).forEach(ng);
  else if(a==='inst')for(const k of ['kultrun','pifilka','trutruka','kaskawilla','trompe','kullkull','wada','nolkin'])p(E['pullu_'+k],46,{glow:1});
  else if(a==='liwnaw'){her('liwen');naw()}else if(a==='her1'){her(hs[0]);her(hs[1])}else if(a==='her2'){her(hs[2]);her(hs[3])}
  else if(a==='heroes'){hs.forEach(h=>her(h));naw()}else if(a==='lof'){for(let i=0;i<5;i++)p(NMLOF[i],NMLOF[i].nmh||82,{im2:FZIM(NMLOF[i+5])?NMLOF[i+5]:null})}
  else if(a==='ten'){for(const O of NM_OATHS)for(const [lk] of FNH[O.k]){const q=NMPEO[lk],i=q&&q.left&&q.left[0];p(fzImg(i)||ctCharSprite(lk,'left',0),62)}}
  else if(a==='two'){p(hb('liwen',2),104);p(hb('kuku',2),104)}return out}
const FZIC={};function fzImg(u){if(!u)return null;if(typeof u!=='string')return u;if(!FZIC[u]){const i=new Image();i.src=u;FZIC[u]=i}return FZIC[u].complete&&FZIC[u].naturalWidth?FZIC[u]:null}
function fzWarm(){try{for(const O of NM_OATHS)for(const [lk] of FNH[O.k]){const q=NMPEO[lk];if(q&&q.left)fzImg(q.left[0])}}catch(e){}}

/* ---------- a stage of its own over the game ---------- */
function fzOv(step,o){o=o||{};const g=document.getElementById('cv'),W=LW,H=LH,ov=document.createElement('canvas');ov.width=W*2;ov.height=H*2;ov.id='fzov';ov.style.cssText='position:fixed;image-rendering:pixelated;z-index:9000;touch-action:none';document.body.appendChild(ov);
  const c=ov.getContext('2d'),fit=()=>{const r=g.getBoundingClientRect();ov.style.left=r.left+'px';ov.style.top=r.top+'px';ov.style.width=r.width+'px';ov.style.height=r.height+'px'};fit();c.scale(2,2);c.imageSmoothingEnabled=false;
  const pm=mode,X={W,H,c,ov,t:0,fin:false,a:null,drag:null};if(o.mode!==0)mode='kfpass';if(typeof kyHidePanel==='function'&&pm==='map')kyHidePanel();
  const act={kind:'fz',a:()=>X.a&&X.a(),b:()=>{}};active=act;for(const k in held)held[k]=0;
  X.end=(...r)=>{if(X.fin)return;X.fin=true;ov.remove();sk&&sk.remove();if(o.mode!==0)mode=pm==='kfpass'?'map':pm;for(const k in held)held[k]=0;if(active===act)active=null;o.done&&o.done(...r)};
  let sk=null;if(o.skip){sk=document.createElement('button');sk.textContent=FZE()?'Skip ▶':'Saltar ▶';sk.style.cssText='position:fixed;right:14px;top:14px;z-index:9001;padding:8px 14px;font:600 14px sans-serif;color:#f3ead2;background:rgba(0,0,0,.55);border:1px solid rgba(243,234,210,.5);border-radius:6px;opacity:.6';sk.onclick=e=>{e.stopPropagation();X.end({skip:1})};document.body.appendChild(sk)}
  /* a finger pulls the hero along from wherever it is put down, so it never covers them; a short touch is the A button */
  let q=null;const pt=e=>{const b=ov.getBoundingClientRect();return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
  ov.addEventListener('pointerdown',e=>{e.preventDefault();q={p:pt(e),d:0,t:performance.now()};try{ov.setPointerCapture(e.pointerId)}catch(x){}});ov.addEventListener('pointermove',e=>{if(!q)return;const p=pt(e),dx=p[0]-q.p[0],dy=p[1]-q.p[1];q.p=p;q.d+=Math.abs(dx)+Math.abs(dy);X.drag&&X.drag(dx,dy)});
  const pu=()=>{if(q&&q.d<7&&performance.now()-q.t<350&&X.a)X.a();q=null};ov.addEventListener('pointerup',pu);ov.addEventListener('pointercancel',()=>q=null);
  let last=performance.now(),acc=0,n=0;const loop=now=>{if(X.fin)return;acc+=Math.min(80,now-last);last=now;if(++n%30===0)fit();let k=0;while(acc>=16.6&&k<4&&!X.fin){acc-=16.6;k++;X.t++;o.tick&&o.tick(X)}if(X.fin)return;if(k)step(X);requestAnimationFrame(loop)};requestAnimationFrame(loop);return X}
const fzTx=(c,s,x,y,sz,col,o)=>{o=o||{};c.save();c.font=(o.w||'bold')+' '+sz+'px '+(o.f||'Georgia,serif');c.textAlign=o.al||'center';c.textBaseline='middle';c.globalAlpha=o.a==null?1:Math.max(0,o.a);let z=sz;while(o.max&&c.measureText(s).width>o.max&&z>6){z-=.5;c.font=(o.w||'bold')+' '+z+'px '+(o.f||'Georgia,serif')}c.lineJoin='round';c.lineWidth=Math.max(2,z*.2);c.strokeStyle=o.st||'rgba(12,6,26,.9)';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);c.restore()};
const fzSp=(c,im,x,y,h,o)=>{if(!FZIM(im))return;o=o||{};const k=h/FZH(im),w=FZW(im)*k;c.save();c.globalAlpha*=o.a==null?1:Math.max(0,Math.min(1,o.a));c.translate(x,y);if(o.r)c.rotate(o.r);c.scale(o.fl?-1:1,1);if(o.wh){c.globalCompositeOperation='lighter'}c.drawImage(im,-w/2,o.b?-h:-h/2,w,h);c.restore()};
const fzGl=(c,x,y,r,col,a)=>{if(a<=0||r<=1)return;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
const FZCOL={ulk:'150,215,255',nut:'255,214,120',kim:'255,230,170',win:'255,160,110',tuk:'130,240,220',kom:'230,190,255'};
const fzBoss=k=>{const q=(typeof GEMI2!=='undefined'&&GEMI2.idl&&GEMI2.idl['nz'+k])||[];return q.length&&FZIM(q[0])?q:GEMI.idl['nz'+k]||[]};

/* ---------- somebody arrives: the picture of the blow ---------- */
function fzSplash(a,o,done){const cast=fzCast(a),w=o.nm||'',col=o.col||FZCOL.kom,foe=o.foe,cue=nmCue(a);if(!cue)sfx('trut');let hit=0,parts=[];const n=cast.length,D=o.long?285:262,df=o.t&&!o.keep&&dseqOK(o.t)?DSEQ[o.t]:null,fcv=df?enemyCanvas(o.t,ET[o.t].bs,0):null;   /* Dec 24: a sampled orchestra (src/namcue.js); the one he called back dies in its own painted frames; and both of them look at those who arrive */
  const X=fzOv(X=>{const {c,W,H,t}=X;c.clearRect(0,0,W,H);const inn=Math.min(1,t/12),out=Math.max(0,(t-D+16)/16);c.save();c.globalAlpha=(1-out);c.fillStyle='rgba(8,4,20,'+.72*inn+')';c.fillRect(0,0,W,H);
    const y0=H*.18,y1=H*.8;c.save();c.beginPath();const sl=26;c.moveTo(W-(W+60)*inn,y0+sl);c.lineTo(W,y0);c.lineTo(W,y1);c.lineTo(W-(W+60)*inn,y1+sl);c.closePath();c.clip();const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba('+col+',.10)');g.addColorStop(.5,'rgba('+col+',.42)');g.addColorStop(1,'rgba('+col+',.10)');c.fillStyle='#160c2c';c.fillRect(0,0,W,H);c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let i=0;i<34;i++){const y=y0+((i*37)%100)/100*(y1-y0+sl),s=7+i%5*3,x=W+60-((t*s+i*97)%(W+200));c.fillStyle='rgba(255,255,255,'+(.05+.12*(i%4)/4)+')';c.fillRect(x,y,30+i%6*16,i%3?1:2)}c.restore();
    const ST=44,strike=Math.max(0,Math.min(1,(t-ST)/9)),fx=W*.17,fy=H*.52;if(FZIM(foe)&&(t<ST+9||o.keep))fzSp(c,foe,fx+(t>ST?Math.sin(t*3)*Math.max(o.keep?0:4,7-(t-ST)*.09):0),fy,Math.min(o.keep?150:120,FZH(foe)*1.05),{a:inn,fl:1});
    if(df&&t>=ST+9){const h0=Math.min(120,FZH(foe)*1.05),z=h0/fcv.height,s=t-ST-9,k=s<26?0:s<58?1:s<92?2:3,F=df[k].im,q=F._hd2&&F._hd2()||F,sn=s-[0,26,58,92][k],al=Math.min(1,(D-26-t)/24),w1=F.width*z,h1=F.height*z,x=fx-fcv.width*z/2+df[k].dx*z+(s%26<7&&k<3?(s%2?2:-2):0),y=k===3?fy+h0/2-h1:fy-h0/2+df[k].dy*z;if(al>0){c.save();c.globalAlpha*=al;c.drawImage(q,x,y,w1,h1);if(sn<7){c.globalCompositeOperation='lighter';c.globalAlpha*=1-sn/7;c.drawImage(q,x,y,w1,h1)}c.restore()}if(k===2&&sn<14)fzGl(c,fx,fy,110,col,1-sn/14)}
    const sp=n>1?Math.min(74,W*.62/n):0,cx=W*.66,rn=t<5?0:t<9?1:t<13?2:t<17?3:t<27?4:t<ST+8?5:t<ST+14?6:t<ST+20?7:-1,rg=rn<0?1:nmRgOpen(c,rn,col,cx,H*.5,H*.27);   /* they come out of a ring of their own (Dec 24, his painted sheet) */
    cast.forEach((q,i)=>{const e=1-Math.pow(1-Math.max(0,Math.min(1,(t-(rg?13:6)-i*(rg?Math.min(3,14/n):3))/16)),3),row=n>6?i%2:0,x=cx+(i-(n-1)/2)*sp*(rg?e:1)+(rg?0:(1-e)*W*.8)-strike*(1-Math.max(0,Math.min(1,(t-ST-16)/26)))*W*.2,y=H*.78+(row?6:-6)*(n>6?1:0)+Math.sin(t*.12+i)*1.5;if(rg&&e<=0)return;const z=rg?.3+.7*e:1;if(q.glow)fzGl(c,x,y-q.h*.5,q.h*.8,col,.35*e);{const w2=q.im2&&t>=ST-6;fzSp(c,w2?q.im2:q.im,x,rg?H*.6+(y-H*.6)*e:y,(w2?q.im2.nmh:q.h*(n>5?.86:1))*z,{b:1,fl:q.fl,a:rg?Math.min(1,e*2):1})}});
    if(t>=ST&&t<ST+26){const k=(t-ST)/26;c.save();c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){c.strokeStyle='rgba('+col+','+(1-k)+')';c.lineWidth=(14-i*2.5)*(1-k);c.beginPath();c.moveTo(cx-20,H*(.4+.05*i));c.quadraticCurveTo(W*.4,H*(.3+.12*i)+Math.sin(t+i)*6,fx,fy);c.stroke()}c.restore();fzGl(c,fx,fy,150*(.4+k),'255,250,230',(1-k))}
    for(const p of parts){const k=(t-ST-6)/40;if(k<0||k>1)continue;c.save();c.globalAlpha*=1-k;c.translate(p.x+p.vx*k*70,p.y+p.vy*k*70+k*k*50);c.rotate(p.r*k*4);c.scale(-1,1);c.drawImage(foe,p.sx,p.sy,p.sw,p.sh,-p.w/2,-p.h/2,p.w,p.h);c.restore()}
    if(t>16){const e=Math.min(1,(t-16)/10);fzTx(c,w,W*.5,H*.1,13,'#fff4d8',{a:e*(1-out),max:W*.9})}if(t>26&&o.m){const e=Math.min(1,(t-26)/8);fzTx(c,GR(o.m),W*.5,H*.9-(S.hints!==0?5:0),17+6*(1-e),'#ffe08a',{a:e*(1-out),max:W*.94});if(o.g)fzTx(c,o.g,W*.5,H*.9+11,8.5,'#e4dcf4',{a:e*(1-out),w:'normal',f:'sans-serif',max:W*.94})}
    if(t>=ST&&t<ST+6){c.fillStyle='rgba(255,255,255,'+(.8-(t-ST)*.13)+')';c.fillRect(0,0,W,H)}c.restore()},{mode:0,done,tick:X=>{if(X.t===44&&!hit){hit=1;sfx('beam');if(o.keep)setTimeout(()=>sfx('shatter'),90);else if(df){setTimeout(()=>sfx('hit'),160);setTimeout(()=>sfx('shatter'),1150)}else if(FZIM(foe)){const h=Math.min(120,FZH(foe)*1.05),k=h/FZH(foe),w2=FZW(foe)*k,nx=7,ny=7;for(let i=0;i<nx;i++)for(let l=0;l<ny;l++){const x=X.W*.17-w2/2+(i+.5)*w2/nx,y=X.H*.52-h/2+(l+.5)*h/ny,an=Math.atan2(l-3,i-3)+Math.random();parts.push({sx:(nx-1-i)*FZW(foe)/nx,sy:l*FZH(foe)/ny,sw:FZW(foe)/nx,sh:FZH(foe)/ny,w:w2/nx,h:h/ny,x,y,vx:Math.cos(an)*(.5+Math.random()),vy:Math.sin(an)*(.5+Math.random())-.5,r:Math.random()-.5})}setTimeout(()=>sfx('shatter'),90)}}if(X.t>=D)X.end()}});X.a=()=>{if(X.t>90)X.t=Math.max(X.t,D-16)};return X}

/* ============================================================ the fall through the years ============================================================ */
const FZT={ulk:{a:'cold',b:'snow',glow:[214,236,255],es:'La nieve',en:'The snow'},nut:{a:'warm',glow:[255,236,180],es:'El trigo',en:'The wheat'},kim:{a:'violet',glow:[255,232,190],es:'La escuela',en:'The school'},win:{a:'warm',b:'violet',glow:[255,190,140],es:'La ciudad',en:'The city'},tuk:{a:'cold',b:'violet',glow:[190,255,240],es:'La casa callada',en:'The quiet house'}};
const FZX={ulk:[['chonchon',52],['piwuchen',84]],nut:[['kuruf',54],['witranalwe',96]],kim:[['kilkil',40],['awkin',96]],win:[['kaleuche',118],['chonchon',52]],tuk:[['llufu5',118],['trelke',88]]};
const FZPR={ulk:'aiñ',nut:'yaiñ',kim:'aiñ',win:'aiñ',tuk:'yaiñ'},FZPE={ulk:['¡Cantaremos!','We will sing!'],nut:['¡Conversaremos!','We will talk together!'],kim:['¡Sabremos!','We will know!'],win:['¡Volveremos!','We will come back!'],tuk:['¡Recordaremos!','We will remember!']};
const FZKX={ulk:'mekey',nut:'mekey',kim:'mekey',win:'mekey',tuk:'mekey'},FZPT=k=>'ulk kim tuk'.includes(k)?0:1;   // Brandon, Dec 24: to keep on doing something is hard to say, so all of them take -meke- (in the middle of doing it) and petu, which can stand before or after
const FZKE={ulk:['¡Siguen cantando!','They keep on singing!'],nut:['¡Siguen conversando!','They keep on talking!'],kim:['¡Siguen sabiendo!','They still know!'],win:['¡Siguen volviendo!','They keep on coming back!'],tuk:['¡Siguen recordando!','They keep on remembering!']};
const FZB={};   /* small pictures of what he throws, drawn once at twice the size */
/* an impact: his painted bursts, four frames */
function fzHit(c,k,x,y,s,q,a){const L=NMHIT[k];if(!L)return;fzSp(c,L[Math.max(0,Math.min(3,Math.floor(q*4)))],x,y,s,{a:a==null?1:a})}
function fzArt(k){const i=typeof NMEPART!=='undefined'&&NMEPART[k];if(FZIM(i))return i;if(FZB[k])return FZB[k];const [o,c]=mk(40,40);c.fillStyle='#1a1020';c.beginPath();c.arc(20,20,18,0,6.3);c.fill();c.strokeStyle='#c02a28';c.lineWidth=3;c.stroke();return FZB[k]=o}   // what he throws: tools/nam_ngoy.py (throws), until the painted sheets come
/* o: {seq:[oath keys], st, last} */
function fzFall(o,done){const en=FZE(),hints=S.hints!==0,F=S.flags,L=!!o.last,ks=o.seq,K0=ks[0],st=o.st,mh=maxHP();let k=K0,ri=0,rd=0,got=0,hits=0,phase='in',pt=0;
  const hz=[],pcs=[],fx=[],pops=[],waves=[],bars=[];let px=LW/2,py=LH*.62,inv=80,shk=0,fls=0,bark=1,wave=null,spin=null,grab=null,nextG=o.last?300:st>0?420:760,wind=0,wT=0,big='',bigT=0,bigG='',rec=0,atk=0,nextP=o.last?60:230,nextH=60,nextS=300,nextX=520,KZ=0,xi=0,ally=null,friends=[],dark=0,bolt=0,msg='',msgT=0,down=0,rel=0;
  if(S.hp<mh*.5)S.hp=mh;const dogOn=!!F.nm_dog,TS=kyTumbleSet(),liw=()=>GEMI.idl.tumble_liwen,HY=()=>X.H-26;
  const rounds=()=>{const r=[];for(const q of ks){const O=fnO(q);r.push({k:q,t:[O.v,'pe'],w:O.a+'!',g:FNES[q]});if(!L)r.push({k:q,t:[O.v,FZKX[q]],w:FZPT(q)?O.v[0].toUpperCase()+O.v.slice(1)+FZKX[q]+' petu!':'Petu '+O.v+FZKX[q]+'!',g:FZKE[q]});if(!L)r.push({k:q,t:[O.v,FZPR[q]],w:O.v[0].toUpperCase()+O.v.slice(1)+FZPR[q]+'!',g:FZPE[q]})}return r},RD=rounds();
  const bosI=()=>L?5:FNN[k];
  const say2=(m,g,n)=>{msg=m;big=big;msgT=n||170;msg2=g||''};let msg2='';
  const eye=t=>[Math.sin(t*.013)*15+Math.sin(t*.0047+2)*9,Math.cos(t*.0097)*8-14];
  const add=h=>hz.push(Object.assign({z:1,v:.0115+.0012*st,r:11,s:1,rot:0,vr:0,a:1},h));
  const inP=(x,y)=>[Math.max(14,Math.min(LW-14,x)),Math.max(16,Math.min(HY()-6,y))];
  const aim=(art,h)=>{const j=Math.random()<.55?0:46,[x,y]=inP(px+(Math.random()-.5)*2*j,py+(Math.random()-.5)*2*j);add(Object.assign({x,y,art},h));atk=16};
  /* the storms */
  const ST={
    ulk:()=>{nextH=Math.max(20,44-st*3)-rd*4;aim('ice',{r:9,rot:Math.random()-.5,v:.0135+.0012*st});if(Math.random()<.16){const n=9,gp=Math.floor(Math.random()*n);for(let i=0;i<n;i++)if(i!==gp&&i!==gp+1)add({x:LW*(i+.5)/n,y:py,art:'ice',r:9,v:.0095+.0008*st});nextH=66}},
    nut:()=>{nextH=Math.max(74,118-st*6);const nx=6,ny=3,cw=LW/nx,ch=HY()/ny,gx=Math.floor(Math.random()*3),gy=Math.floor(Math.random()*ny),g2=Math.random()<.5?[Math.floor(Math.random()*3),Math.floor(Math.random()*ny)]:[gx,gy];for(let i=0;i<nx;i++)for(let l=0;l<ny;l++){const mx=Math.min(i,nx-1-i);if((mx===gx&&l===gy)||(mx===g2[0]&&l===g2[1]))continue;add({x:(i+.5)*cw,y:(l+.5)*ch,art:'slab',box:[cw*.5-7,ch*.5-7],sw:cw*.94,sh:ch*.88,v:.0088+.0008*st,noR:1})}atk=20},
    kim:()=>{nextH=Math.max(24,50-st*3);aim(Math.random()<.5?'page':'page2',{r:12,vr:.05,v:.0115+.001*st});if(!bars.length&&Math.random()<.2){const v=Math.random()<.5,gw=62,gp=v?HY():LW;bars.push({v,d:Math.random()<.5?1:-1,p:0,w:46,g:gw/2+14+Math.random()*(gp-gw-28),gw});atk=20;nextH=90}},
    win:()=>{nextH=Math.max(34,62-st*3);aim('iron',{r:13,vr:.055,v:.0095+.001*st});if(!spin&&Math.random()<.4){spin={t:0,a:Math.random()*6.3,d:Math.random()<.5?1:-1,n:3};atk=24}if(Math.random()<.35){wind=(Math.random()<.5?-1:1)*(.42+.06*st);wT=150}},
    tuk:()=>{nextH=Math.max(30,54-st*3);aim('mask',{r:13,rot:(Math.random()-.5)*.5,v:.0102+.001*st,fog:1});if(!wave&&Math.random()<.34){const s=Math.random();wave={t:0,x0:s<.4?0:s<.8?LW*.4:0,w:s<.8?LW*.6:LW,h:s<.8?HY()*.72:HY()*.42};atk=22}}};
  const piece=()=>{const R=RD[ri];if(!R||got>=2)return;const need=R.t[got],have=pcs.some(p=>p.m===need),dec=got===0?NM_OATHS.filter(q=>q.k!==R.k).map(q=>q.v):['layay','kilpe',...['pe','key','lay'].filter(q=>q!==R.t[1]&&q!=='key')],m=!have&&Math.random()<.68?need:dec[Math.floor(Math.random()*dec.length)];nextP=L?72:92;if(pcs.length>4||pcs.some(p=>p.m===m))return nextP=30;
    let x,y,n=0;do{x=34+Math.random()*(LW-68);y=30+Math.random()*(HY()-62)}while(++n<14&&(pcs.some(p=>Math.hypot(p.x-x,p.y-y)<52)||Math.hypot(px-x,py-y)<40));pcs.push({m,sf:got,x,y,z:1,l:L?300:340,ph:Math.random()*6})};
  const hurt=(w,q)=>{if(inv>0||phase!=='go'||rel>0)return false;hits++;inv=66;shk=14;fls=8;const d=Math.max(1,Math.round(mh*(q||.1)));S.hp=Math.max(0,S.hp-d);pops.push({x:px,y:py-20,s:'−'+d,l:44,c:'#ff7a6a'});sfx('hurt');if(S.hp<=0){down=150;hz.length=pcs.length=bars.length=0;nextP=60;wave=spin=grab=null;wind=0;got=0;sfx('shatter')}return true};
  const take=p=>{const R=RD[ri],ok=p.m===R.t[got];p.l=0;if(!ok){const lay=/layay|kilpe/.test(p.m);inv=0;hurt('w',.08);say2(got===0?p.m+'-: '+(en?'another house':'esa es de otra casa'):'-'+p.m+(lay?(en?': that is his':': ese es de él'):(en?': not this one':': ese no')),'',120);return}
    got++;nextP=L?20:70;for(const q of pcs)if(q!==p)q.l=Math.min(q.l,14);sfx('pick');fzRing(p.x,p.y,'255,230,140');bark=Math.min(1,bark+.34);if(got>=2){rel=130;hz.length=0;bars.length=0;wave=spin=grab=null;wind=0;pcs.length=0;big=R.w;bigG=R.g[en?1:0];bigT=130;sfx('cast');setTimeout(()=>sfx('beam'),260);if(dogOn)bark=1}};
  const fzRing=(x,y,col)=>waves.push({x,y,r:6,v:3.4,m:60,col});
  const doBark=()=>{if(phase!=='go'||down||bark<1||!dogOn)return;bark=0;waves.push({x:px,y:py,r:10,v:4.6,m:128,col:'110,200,255',b:1});sfx('charge');shk=6;for(const h of hz)if(Math.hypot(h.x-px,h.y-py)<118&&h.z<.75){h.dead=1;fx.push({x:h.x,y:h.y,l:18});if(h.art)fx.push({x:h.x,y:h.y,l:16,art:h.art,s:56,a:1})}if(wave)wave.t=Math.max(wave.t,170);if(grab&&grab.t<70&&Math.hypot(grab.x-px,grab.y-py)<120){fx.push({x:grab.x,y:grab.y,l:18});grab=null}if(hits||ri)return};
  const cross=()=>{const L2=L?FZX[k]:FZX[K0],[t,h]=L2[xi++%L2.length],im=(GEMI2.en&&GEMI2.en[t]&&FZIM(GEMI2.en[t])?GEMI2.en[t]:GEMI.en[t]);if(!FZIM(im))return;const d=Math.random()<.5?1:-1;hz.push({X:1,im,h,y:Math.max(h*.4,Math.min(HY()-h*.35,py)),x:d>0?-h:LW+h,d,t:0,nm:ET[t]?ET[t].name:''});sfx('enc')};
  const next=()=>{rel=0;got=0;ri++;rec=0;if(ri>=RD.length){phase='out';pt=0;sfx('swirl');return}if(L){k=RD[ri].k;const G=['ngen','heroes','lof','ten','two'][ri-1];friends.push(...fzCast(G).slice(0,G==='ten'?6:5).map((q,i)=>Object.assign({},q,{an:(ri*1.7+i*1.25)%6.28,R:0})));S.hp=Math.min(mh,S.hp+Math.ceil(mh*.4));say2({ngen:'Pu ngen: «Faw müleiñ!»',heroes:'«Faw müleiñ!»',lof:'Kom lof: «Faw müleiñ!»',ten:'Mari che: «Faw müleiñ!»',two:''}[G]||'',en?'we are here!':'¡aquí estamos!',150);sfx('heal')}
    else{rd=ri;if(ri===1)ally={t:0};else{bark=1;say2('Kallfütrewa',en?'gets his breath back':'recobra el aliento',110)}}nextH=60;nextP=L?20:170};
  /* a friend from before falls beside you, and holds out a hand */
  const AL=[['liwen','Liwen'],[0],[1],[2],[3]][st%5],hs=FZHS(),alK=AL[0]==='liwen'?'liwen':hs[AL[0]],alN=alK==='liwen'?'Liwen':FZHN[alK];
  const tick=X=>{const t=X.t;pt++;if(shk>0)shk--;if(fls>0)fls--;if(inv>0)inv--;if(bigT>0)bigT--;if(msgT>0)msgT--;if(atk>0)atk--;if(rec>0)rec--;
    if(phase==='in'){if(pt>=(L?150:120)){phase='go';pt=0}return}if(phase==='out'){if(pt===1)for(const q of waves)q.r=999;if(pt>=110)X.end({hits});return}
    if(down>0){if(--down===0){S.hp=mh;inv=90;nextH=70;nextP=20;px=LW/2;py=HY()*.62}return}
    if(rel>0){rel--;if(rel===92){rec=60;shk=22;fls=10;sfx('shatter')}if(rel===0)next()}
    const sp=2.05,dx=(held.right?1:0)-(held.left?1:0),dy=(held.down?1:0)-(held.up?1:0),n=dx&&dy?.72:1;px+=dx*sp*n;py+=dy*sp*n;
    if(wT>0&&rel<=0){wT--;px+=wind*Math.min(1,wT/20)}[px,py]=inP(px,py);if(bark<1)bark=Math.min(1,bark+1/520);
    if(rel<=0){if(--nextH<=0)ST[k]();if(--nextP<=0)piece();if(--nextX<=0){cross();nextX=430-st*22}if(--nextG<=0&&!grab){const [x,y]=inP(px,py);grab={x,y,t:0,fl:x<LW/2};nextG=470-st*26;sfx('charge');say2(en?'His hand!':'¡Su mano!','',70)}}if(grab){const G=grab;G.t++;if(G.t<44){G.x+=(px-G.x)*.045;G.y+=(py-G.y)*.045}if(G.t===70){shk=20;sfx('shatter');if(Math.hypot(px-G.x,(py-G.y)*1.1)<38)hurt('g',.18)}if(G.t>70&&G.t<96&&Math.hypot(px-G.x,py-G.y)<26)hurt('g',.12);if(G.t>126)grab=null}
    const mir=k==='nut'&&dogOn?LW-px:null;
    for(const h of hz){if(h.dead)continue;if(h.X){h.t++;if(h.t>52){h.x+=h.d*(4.6+st*.25);if(Math.abs(h.x-px)<h.h*.34&&Math.abs(h.y-py)<h.h*.34&&hurt('x',.14));if(h.x<-h.h*1.4||h.x>LW+h.h*1.4)h.dead=1}continue}
      const z0=h.z;h.z-=h.v;h.rot+=h.vr;if(z0>.02&&h.z<=.02){const T=(x,y)=>h.box?Math.abs(x-h.x)<h.box[0]&&Math.abs(y-h.y)<h.box[1]:Math.hypot(x-h.x,y-h.y)<h.r+6;if(T(px,py)&&hurt('h'))h.dead=1;else if(mir!=null&&Math.abs(mir-px)>30&&T(mir,py)&&!h.box&&hurt('h'))h.dead=1}if(z0>0&&h.z<=0&&NMHIT[h.art]){h.dead=1;fx.push({x:h.x,y:h.y,l:16,art:h.art,s:h.box?h.box[0]*2.3:62,a:h.box?.8:1})}if(h.z<-.35)h.dead=1}
    for(const b of bars){b.p++;const len=b.v?LW:HY(),q=b.p<50?-1:(b.p-50)*(1.5+st*.1),pos=b.d>0?q:len-q;b.pos=q<0?null:pos;if(b.pos!=null){const a=b.v?px:py,g=b.v?py:px;if(Math.abs(a-pos)<7&&Math.abs(g-b.g)>b.gw/2-5)hurt('b',.12)}if(q>len+10)b.dead=1}
    if(spin){spin.t++;if(spin.t>60)spin.a+=spin.d*(.0105+.0012*st);if(spin.t>70&&spin.t<330){const cx=LW/2,cy=HY()/2,dx=px-cx,dy=py-cy,r=Math.hypot(dx,dy);if(r>20)for(let i=0;i<spin.n;i++){const a=spin.a+i*6.2832/spin.n;const al=dx*Math.cos(a)+dy*Math.sin(a),pe=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(al>0&&pe<8)hurt('s',.12)}}if(spin.t>350)spin=null}
    if(wave){wave.t++;const u=wave.t<62?0:wave.t<92?(wave.t-62)/30:wave.t<150?1:Math.max(0,1-(wave.t-150)/30);wave.u=u;if(u>.15&&px>wave.x0&&px<wave.x0+wave.w&&py>HY()-wave.h*u*wvF(wave,px)+6)hurt('w',.12);if(wave.t>182)wave=null}
    for(const p of pcs){if(p.z>0)p.z=Math.max(0,p.z-.0125);else{p.l--;if(rel<=0&&p.l>0&&Math.hypot((p.x-px)*.75,p.y-py)<21){take(p);if(rel>0||down)break}}}
    for(const w of waves)w.r+=w.v;for(const f of fx)f.l--;for(const p of pops){p.l--;p.y-=.45}
    for(const A of [hz,bars])for(let i=A.length-1;i>=0;i--)if(A[i].dead)A.splice(i,1);for(let i=pcs.length-1;i>=0;i--)if(pcs[i].l<=0)pcs.splice(i,1);for(let i=waves.length-1;i>=0;i--)if(waves[i].r>waves[i].m)waves.splice(i,1);for(let i=fx.length-1;i>=0;i--)if(fx[i].l<=0)fx.splice(i,1);for(let i=pops.length-1;i>=0;i--)if(pops[i].l<=0)pops.splice(i,1);
    if(ally){ally.t++;const a=ally;a.x=-30+(LW+60)*Math.min(1,a.t/330);a.y=HY()*.42+Math.sin(a.t*.02)*30;if(!a.got&&Math.hypot(a.x-px,a.y-py)<34){a.got=1;const h=Math.ceil(mh*.35);S.hp=Math.min(mh,S.hp+h);bark=1;inv=Math.max(inv,120);sfx('heal');pops.push({x:px,y:py-22,s:'+'+h,l:50,c:'#a0f0a0'});fzRing(px,py,'255,220,150')}if(a.t>332)ally=null}
    dark+=(((k==='kim'&&rel<=0)?.93:0)-dark)*.04;if(k==='kim'&&t%230===0)bolt=22;if(bolt>0)bolt--;
    friends.forEach((f,i)=>{f.R=Math.min(1,f.R+.012);const w=i*6.2832/friends.length;f.an+=(w-f.an)*.03})};
  const wvF=(v,x)=>{const l=v.x0<=0?1e3:x-v.x0,q=v.x0+v.w>=LW-1?1e3:v.x0+v.w-x,d=Math.max(0,Math.min(1,Math.min(l,q)/44));return Math.sin(d*1.5708)};
  const pos=(h,ex,ey)=>{const q=h.z>=0?Math.pow(1-h.z,2.1):1-h.z*1.5;return [ex+(h.x-ex)*q,ey+(h.y-ey)*q,.06+.94*q]};
  const X=fzOv(X=>{const {c,W,H,t}=X,TT=FZT[k],hy=HY();c.save();if(shk)c.translate((Math.random()-.5)*shk*.7,(Math.random()-.5)*shk*.7);const [e0,e1]=eye(t),ex=W/2+e0,ey=H/2+e1,fast=phase==='in'?.8:phase==='out'?3+pt*.04:rel>0?2.6:1.35+st*.12;KZ+=1.4*fast;
    kyVortex(c,W,H,{a:TT.a,b:TT.b,mix:TT.b?.5+.35*Math.sin(t*.01):0,z:KZ,rot:t*.004+Math.sin(t*.01)*.2,twist:.12,ex:e0,ey:e1,glow:TT.glow,eye:phase==='out'?.16+pt*.004:.14,blur:.45,dark:1.25});kvStreaks(c,W,H,e0,e1,t,.9+fast*.4,FZCOL[k],44);{const bs=Math.floor(t/90),bl=1-(t%90)/12;if(bl>0&&bs%2)kvBolt(c,W,H,e0,e1,bs+7,bl,FZCOL[k])}
    c.save();c.globalCompositeOperation='multiply';c.fillStyle=k==='ulk'||k==='tuk'?'#5a6488':'#7a4a5a';c.fillRect(-20,-20,W+40,H+40);c.restore();c.fillStyle='rgba(6,2,14,.30)';c.fillRect(-20,-20,W+40,H+40);{const g=c.createRadialGradient(ex,ey,H*.28,ex,ey,W*.62);g.addColorStop(0,'rgba(4,1,10,0)');g.addColorStop(1,'rgba(4,1,10,.82)');c.fillStyle=g;c.fillRect(-20,-20,W+40,H+40)}{const b0=Math.floor(t/137),l=1-(t%137)/15;if(l>0&&phase!=='out'){c.fillStyle='rgba(190,20,34,'+l*.20+')';c.fillRect(-20,-20,W+40,H+40);kvBolt(c,W,H,e0,e1,b0*3+1,l,'255,70,70');kvBolt(c,W,H,e0,e1,b0*3+2,l*.7,'255,120,110')}}for(let i=0;i<34;i++){const a=i*2.4+t*.002,q=((i*.137+t*.0045*(1+i%3*.4))%1),R_=q*q*W*.7;c.fillStyle=i%4?'rgba(120,110,130,'+q*.7+')':'rgba(255,90,50,'+q*.8+')';c.fillRect(ex+Math.cos(a)*R_,ey+Math.sin(a)*R_*.8,1+q*2,1+q*2)}
    /* he hangs at the end of the tunnel */
    {const fr=fzBoss(bosI()),im=fr[atk>0&&fr[3]?3:Math.floor(t/16)%4===3?1:Math.floor(t/16)%3]||fr[0],gr=phase==='in'?Math.min(1,pt/70):phase==='out'?Math.max(0,1-pt/30):1,sz=(L?204:140+st*9)*(.4+.6*gr)*(rec>0?.86:1);fzGl(c,ex,ey,sz*.8,'190,24,40',.42+.12*Math.sin(t*.09));fzSp(c,im,ex+(rec>0?Math.sin(t*2.4)*5:0),ey+Math.sin(t*.05)*4,sz,{a:gr*(rec>0&&t%4<2?.5:1)})}
    /* the big things first */
    if(wave){const u=wave.u||0,x0=wave.x0,w=wave.w;if(wave.t<62){c.fillStyle='rgba(120,250,225,'+(.12+.10*Math.sin(t*.4))+')';c.beginPath();c.moveTo(x0,hy);for(let i=0;i<=20;i++)c.lineTo(x0+w*i/20,hy-wave.h*wvF(wave,x0+w*i/20));c.lineTo(x0+w,hy);c.fill();c.fillStyle='rgba(200,255,240,.7)';for(let i=0;i<w;i+=10)c.fillRect(x0+i,hy-wave.h*wvF(wave,x0+i),5,1)}else{const top=x=>hy-wave.h*u*wvF(wave,x),n=30;c.save();c.globalAlpha=.9;for(let q=0;q<4;q++){c.fillStyle=['#02060c','#06141e','#0a2430','#103a44'][q];c.beginPath();c.moveTo(x0-6,H);for(let i=0;i<=n;i++){const x=x0+w*i/n;c.lineTo(x,Math.min(H,top(x)+q*13+Math.sin(i*.55+t*.12+q)*4))}c.lineTo(x0+w+6,H);c.fill()}c.restore();for(let i=0;i<w/6;i++){const x=x0+i*6,y=top(x)+Math.sin(i*.2*n/ (w/6)*2.7+t*.12)*4;c.fillStyle=i%3?'#9fc4c4':'#4f8088';c.fillRect(x+Math.sin(i*1.7+t*.1)*2,y-3-(i%4),5,2);if(i%5===0){c.fillRect(x+3,y-10-6*Math.abs(Math.sin(t*.15+i)),2,2)}}{const cr=fzArt('wave'),st_=40;for(let x=x0+18;x<x0+w-8;x+=st_)fzSp(c,cr,x+Math.sin(t*.09+x)*4,top(x)+8+Math.sin(t*.12+x*.1)*3,42*Math.max(.3,wvF(wave,x)),{fl:x>px})}}}
    if(spin){const vd=fzArt('void'),cx=W/2,cy=hy/2,on=spin.t>70&&spin.t<330,a=on?1:spin.t<=70?.25+.2*Math.sin(t*.5):Math.max(0,1-(spin.t-330)/20);c.save();c.translate(cx,cy);c.globalAlpha=a;const am=fzArt('arm');for(let i=0;i<spin.n;i++){c.save();c.rotate(spin.a+i*6.2832/spin.n);if(on){const Ln=W*.56,wd=Ln*FZW(am)/FZH(am)*.62,re=8+Math.sin(t*.2+i)*4;c.rotate(-Math.PI/2);c.fillStyle='rgba(6,2,12,.5)';c.fillRect(-9,14,18,Ln*.7);c.drawImage(am,-wd/2,re,wd,Ln)}else{c.fillStyle='#ff5a48';for(let q=20;q<W;q+=12)c.fillRect(q,-1,6,2)}c.restore()}fzGl(c,0,0,46,'220,40,40',.6*a);c.rotate(t*.03);fzSp(c,vd,0,0,44+Math.sin(t*.2)*3,{});c.restore()}
    /* what is thrown, from far to near */
    const S1=hz.filter(h=>!h.X).sort((a,b)=>b.z-a.z);for(const h of S1){if(h.z<.72&&h.z>0&&!(h.fog&&h.z<.5)){const q=1-h.z/.72;if(h.box){c.strokeStyle='rgba(255,120,110,'+q*.5+')';c.lineWidth=1;c.strokeRect(h.x-h.box[0],h.y-h.box[1],h.box[0]*2,h.box[1]*2)}else{c.strokeStyle='rgba(255,120,100,'+(.2+q*.7)+')';c.lineWidth=1.5;c.beginPath();c.ellipse(h.x,h.y,h.r+4+(1-q)*16,(h.r+4+(1-q)*16)*.8,0,0,6.3);c.stroke()}}}
    const dr=h=>{const [x,y,s]=pos(h,ex,ey),im=fzArt(h.art);let a=h.z<0?Math.max(0,h.box?.7+h.z*7:1+h.z*3.2):Math.min(1,(1-h.z)*6);if(h.fog&&h.z<.62&&h.z>.2)a*=.08+.92*Math.abs((h.z-.41)/.21);c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(h.rot);const w=(h.sw||FZW(im)/2*1.12)*s,q=(h.sh||FZH(im)/2*1.12)*s;c.drawImage(im,-w/2,-q/2,w,q);c.restore()};
    for(const h of S1)if(h.z>0)dr(h);
    for(const b of bars){const len=b.v?W:hy;c.save();if(b.pos==null){const p=b.d>0?0:len;c.fillStyle='rgba(150,130,255,'+(.4+.3*Math.sin(t*.5))+')';b.v?c.fillRect(p-4,0,8,hy):c.fillRect(0,p-4,W,8);c.fillStyle='rgba(140,255,170,.7)';b.v?c.fillRect(p-5,b.g-b.gw/2,10,b.gw):c.fillRect(b.g-b.gw/2,p-5,b.gw,10)}else{const seg=(a0,a1)=>{if(a1<=a0)return;const R=(q,w,col)=>{c.fillStyle=col;b.v?c.fillRect(b.pos-w/2,a0,w,a1-a0):c.fillRect(a0,b.pos-w/2,a1-a0,w)};R(0,17,'rgba(30,16,60,.6)');R(0,11,'#04030a');R(0,5,'#1c1640');R(0,1.5,'#9c90ff');for(let z=a0;z<a1;z+=9){const l=6+7*Math.abs(Math.sin(z*.37+t*.13));c.fillStyle='#04030a';b.v?c.fillRect(b.pos-b.d*l-1,z,l,4):c.fillRect(z,b.pos-b.d*l-1,4,l)}};{const ik=fzArt('ink'),iw=46;for(let z=0;z<(b.v?hy:W);z+=34){if(z+34>b.g-b.gw/2&&z<b.g+b.gw/2+4)continue;c.save();b.v?c.translate(b.pos,z+17):c.translate(z+17,b.pos);c.rotate((b.v?1.57:0)-.38);c.scale(1,(b.v?-b.d:b.d));c.drawImage(ik,-iw/2,-iw*.34,iw,iw*FZH(ik)/FZW(ik));c.restore()}}const all=b.v?hy:W;seg(-4,b.g-b.gw/2);seg(b.g+b.gw/2,all+4);fzGl(c,b.v?b.pos:b.g,b.v?b.g:b.pos,40,'255,220,150',.35)}c.restore()}
    if(grab){const G=grab,q=Math.min(1,G.t/70);if(G.t<70){fzGl(c,G.x,G.y,64,'200,20,30',.25+.2*Math.sin(t*.6));c.strokeStyle='rgba(255,70,60,'+(.5+.5*Math.sin(t*.6))+')';c.lineWidth=2;c.beginPath();c.ellipse(G.x,G.y,38+(1-q)*46,(38+(1-q)*46)*.85,0,0,6.3);c.stroke()}}
    /* the friends who came: they fall around you */
    friends.forEach((f,i)=>{const n=friends.length,a=f.an+t*.0035,R=(1.5-.5*f.R),x=W/2+Math.cos(a)*W*.44*R,y=hy*.52+Math.sin(a)*hy*.42*R;fzGl(c,x,y,26,'255,226,160',.28);fzSp(c,f.im,x,y+Math.sin(t*.07+i)*3,Math.min(46,f.h*.42),{a:.9*f.R,fl:x<W/2,r:Math.sin(t*.04+i)*.14})});
    if(ally){const a=ally;fzGl(c,a.x,a.y,40,'255,226,150',.45);kyTumbleWho(c,'liwen',-999,-999,t,{s:.1});const set=GEMI.idl['tumble_'+alK],im=set&&set.length>=12?set[8+Math.floor(t/9)%4]:null;fzSp(c,im,a.x,a.y,54,{r:Math.sin(t*.05)*.15})}
    /* the word pieces */
    for(const p of pcs){const q=Math.pow(1-p.z,1.6),x=ex+(p.x-ex)*q,y=ey+(p.y-ey)*q+(p.z<=0?Math.sin(t*.07+p.ph)*2:0),s=.2+.8*q,a=p.l<50?p.l/50*(t%8<4?1:.6):1;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);const m=p.sf?'-'+p.m:p.m+'-';c.font='bold 11px Georgia,serif';const w=c.measureText(GR(m)).width+16;fzGl(c,0,0,w*.7,'255,226,130',.4);c.fillStyle='#1a1030';c.beginPath();c.moveTo(-w/2-6,0);c.lineTo(-w/2+3,-11);c.lineTo(w/2-3,-11);c.lineTo(w/2+6,0);c.lineTo(w/2-3,11);c.lineTo(-w/2+3,11);c.fill();c.strokeStyle='#ffdc7c';c.lineWidth=1.5;c.stroke();c.fillStyle='#fff6d8';c.textAlign='center';c.textBaseline='middle';c.fillText(GR(m),0,.5);c.restore()}
    /* the two of you */
    const hero=(x,y,al)=>{const g=c.createRadialGradient(x,y,4,x,y,34);g.addColorStop(0,'rgba(8,4,18,.6)');g.addColorStop(1,'rgba(8,4,18,0)');c.fillStyle=g;c.fillRect(x-34,y-34,68,68);if(!kyTumble(c,x,y,t,{phase:phase==='in'?0:inv>30?0:2,s:.56,a:al,rot:Math.sin(t/50)*.12}))fzSp(c,ctCharSprite(heroLook(),'down',0),x,y,40,{a:al})};
    const dog=(x,y)=>{if(!dogOn)return;const q=typeof NMTUM!=='undefined'&&NMTUM[4+Math.floor(t/5)%4],im=q&&(x>px?q.n:q.f);fzGl(c,x,y,24,'90,180,255',.4);fzSp(c,im,x,y,26,{})};
    if(phase!=='out'||pt<60){const q=phase==='out'?Math.max(0,1-pt/60):1,xx=W/2+(px-W/2)*q+(phase==='in'?0:0),yy=phase==='in'?-30+(py+30)*Math.min(1,pt/60):hy*.5+(py-hy*.5)*q;c.save();if(phase==='out'){c.translate(xx,yy);c.scale(q,q);c.translate(-xx,-yy)}if(k==='nut'&&dogOn&&phase==='go'){c.fillStyle='rgba(255,220,150,.10)';c.fillRect(W/2-.5,0,1,hy);dog(W-xx,yy)}else dog(xx+Math.cos(t*.045)*26,yy+10+Math.sin(t*.045)*7);hero(xx,yy,down?.4:inv%10>5?.45:1);c.restore()}
    for(const h of S1)if(h.z<=0)dr(h);
    for(const h of hz)if(h.X){if(h.t<=52){c.fillStyle='rgba(255,90,80,'+(.12+.12*Math.sin(t*.5))+')';c.fillRect(0,h.y-h.h*.36,W,h.h*.72);fzTx(c,h.nm,h.d>0?46:W-46,h.y,9,'#ffc8b8',{max:84});fzTx(c,h.d>0?'▶':'◀',h.d>0?12:W-12,h.y,13,'#ff8a78')}else{for(let i=1;i<4;i++)fzSp(c,h.im,h.x-h.d*i*13,h.y,h.h,{a:.16,fl:h.d<0});fzSp(c,h.im,h.x,h.y+Math.sin(t*.2)*2,h.h,{fl:h.d<0})}}
    if(grab&&grab.t>52){const G=grab,q=G.t<70?Math.pow((G.t-52)/18,2):G.t<100?1:Math.max(0,1-(G.t-100)/26),im=fzArt(G.t<72?'hand':'fist'),h=H*(G.t<72?.72:.6)*(.25+.75*q),w=h*FZW(im)/FZH(im),x=ex+(G.x-ex)*q,y=ey+(G.y-ey)*q,sq=G.t>=70&&G.t<82?1.06:1;c.save();c.globalAlpha=Math.min(1,q*1.6);c.translate(x,y);c.scale(G.fl?-1:1,1);c.rotate(3.14-.16);c.drawImage(im,-w*.5*sq,-h*.42,w*sq,h);c.restore();if(G.t>=70&&G.t<80)fzGl(c,G.x,G.y,90,'255,60,50',1-(G.t-70)/10)}
    if(wT>0&&rel<=0){const d=Math.sign(wind);for(let i=0;i<26;i++){const y=(i*53)%hy,x=(((i*71+t*d*(5+i%4))%(W+60))+W+60)%(W+60)-30;c.fillStyle='rgba(255,220,190,.35)';c.fillRect(x,y,22,1)}}
    if(dark>.02){const D=fzOv.dk||(fzOv.dk=mk(W,H));if(D[0].width!==W||D[0].height!==H){fzOv.dk=mk(W,H)}const [dk,g]=fzOv.dk;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.fillStyle='rgba(5,3,14,'+dark*(bolt>0?.35:1)+')';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';const lt=(x,y,r,a)=>{const q=g.createRadialGradient(x,y,r*.35,x,y,r);q.addColorStop(0,'rgba(0,0,0,'+a+')');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};lt(px,py,74,1);lt(ex,ey,46,.6);for(const p of pcs)if(p.z<.4)lt(p.x,p.y,40,.95);for(const h of S1)if(h.z<.6&&h.z>-.05)lt(...pos(h,ex,ey).slice(0,2),26,.55);for(const h of hz)if(h.X){if(h.t<=52){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,h.y-h.h*.36,W,h.h*.72)}else lt(h.x,h.y,h.h*.8,.9)}for(const b of bars)if(b.pos!=null)lt(b.v?b.pos:b.g,b.v?b.g:b.pos,56,.9);else for(const q of [-20,0,20])lt(b.v?(b.d>0?0:W):b.g+q,b.v?b.g+q:(b.d>0?0:hy),36,.9);c.drawImage(dk,0,0)}
    for(const w of waves){const a=1-w.r/w.m;c.strokeStyle='rgba('+w.col+','+a+')';c.lineWidth=w.b?5*a+1:2;c.beginPath();c.arc(w.x,w.y,w.r,0,6.3);c.stroke();if(w.b)fzGl(c,w.x,w.y,w.r,w.col,.3*a)}for(const f of fx)f.art?fzHit(c,f.art,f.x,f.y,f.s,1-f.l/16,f.a):fzGl(c,f.x,f.y,22*(1.4-f.l/18),'190,230,255',f.l/18);
    if(rel>0&&rel<118&&rel>78){const q=1-Math.abs(rel-98)/20;c.save();c.globalCompositeOperation='lighter';for(const [w,a] of [[22,.25],[11,.5],[4,1]]){c.strokeStyle='rgba(255,236,170,'+a*q+')';c.lineWidth=w;c.beginPath();c.moveTo(px,py-8);c.lineTo(ex,ey);c.stroke()}c.restore();fzGl(c,ex,ey,120*q,'255,240,200',q)}
    if(phase==='out'){const q=Math.min(1,pt/100),R=6+q*q*W*.9,im=FZIM(NMCHB[k])?NMCHB[k]:NMFINB[k];c.save();c.beginPath();c.ellipse(ex,ey,R*.82,R,0,0,6.3);c.clip();c.fillStyle='#fff';c.fillRect(0,0,W,H);if(FZIM(im)&&!L){const z=1.9-.9*q;c.drawImage(im,W/2-W*z*.5,H/2-H*z*.5,W*z,H*z)}c.restore();if(!nmRg(c,k,ex,ey,R*1.12,1)){c.strokeStyle='rgba(255,236,170,.95)';c.lineWidth=5;c.beginPath();c.ellipse(ex,ey,R*.82,R,0,0,6.3);c.stroke()}if(q>.72){c.fillStyle='rgba(255,252,240,'+(q-.72)/.28+')';c.fillRect(0,0,W,H)}}
    c.restore();
    for(const p of pops)fzTx(c,p.s,p.x,p.y,11,p.c,{a:p.l/20,f:'sans-serif'});if(fls>0){c.fillStyle='rgba(255,240,230,'+fls*.05+')';c.fillRect(0,0,W,H)}
    /* what to say, and how you are */
    if(phase==='in'){const a=Math.min(1,pt/20)*Math.min(1,((L?150:120)-pt)/20);if(L){fzTx(c,'Kom',W/2,H*.3,34,'#ffe08a',{a});fzTx(c,en?'all of them':'todos',W/2,H*.3+25,10,'#e4dcf4',{a,w:'normal',f:'sans-serif'})}else{fzTx(c,(st+1)+' / 5',W/2,H*.2,12,'#e4dcf4',{a});fzTx(c,GR(fnO(k).o),W/2,H*.31,24,'#ffe08a',{a,max:W*.9});fzTx(c,TT[en?'en':'es'],W/2,H*.31+20,10,'#e4dcf4',{a,w:'normal',f:'sans-serif'})}}
    c.fillStyle='rgba(8,4,20,.82)';c.fillRect(0,H-26,W,26);c.fillStyle='rgba(255,220,130,.5)';c.fillRect(0,H-26,W,1);
    const R=RD[Math.min(ri,RD.length-1)],g=R.g[en?1:0],w0=got>0?R.t[0]:'___',w1=got>1?R.t[1]:'___';if(phase==='go'&&!down){const tx=msgT>0&&msg?msg:(GR(w0)+' + '+GR(w1));fzTx(c,(msgT>0&&msg?'':g+'   ')+tx,W/2,H-(msgT>0&&msg&&msg2?17:13),msgT>0&&msg?10.5:11,msgT>0&&msg?'#ffd0b0':'#fff4d8',{max:W-128});if(msgT>0&&msg&&msg2)fzTx(c,msg2,W/2,H-6,7.5,'#d4cce8',{w:'normal',f:'sans-serif',max:W-128})}
    else if(phase==='in')fzTx(c,en?'Move: arrows, or drag. Catch the pieces of the word.':'Muévete: flechas, o arrastra. Atrapa los pedazos de la palabra.',W/2,H-13,9,'#fff4d8',{w:'normal',f:'sans-serif',max:W-128});
    {const f=Math.max(0,S.hp/mh);c.fillStyle='#000';c.fillRect(5,H-19,56,7);c.fillStyle='#4a1820';c.fillRect(6,H-18,54,5);c.fillStyle=f>.4?'#60d080':f>.2?'#e0c050':'#f05a50';c.fillRect(6,H-18,Math.round(54*f),5);fzTx(c,S.hp+'/'+mh,33,H-7,6.5,'#fff4d8',{w:'normal',f:'sans-serif'})}
    if(dogOn){const x=W-61;c.fillStyle='#000';c.fillRect(x,H-19,56,7);c.fillStyle='#152a4a';c.fillRect(x+1,H-18,54,5);c.fillStyle=bark>=1?(t%30<20?'#a8f0ff':'#ffffff'):'#4a90e0';c.fillRect(x+1,H-18,Math.round(54*bark),5);fzTx(c,bark>=1?(en?'Bark: A / tap':'Ladrido: A / toca'):'Kallfütrewa',x+28,H-7,6.5,bark>=1?'#d8f8ff':'#8aa8d0',{w:'normal',f:'sans-serif',max:60})}
    if(bigT>0&&big){const e=Math.min(1,(130-bigT)/9),a=Math.min(1,bigT/24);fzTx(c,GR(big),W/2,H*.3,30+26*(1-e),'#ffe690',{a,max:W*.92});fzTx(c,bigG,W/2,H*.3+24,10.5,'#f4ecff',{a,w:'normal',f:'sans-serif'})}
    if(ally&&ally.t<200&&phase==='go'&&!bigT){const a=Math.min(1,ally.t/14)*Math.min(1,(200-ally.t)/20);fzTx(c,alN+': «'+(alK==='liwen'?'Ka pewiyu!':'Faw mülen!')+'»',W/2,H*.12,13,'#ffe9b0',{a,max:W*.9});fzTx(c,(alK==='liwen'?(en?'we have seen each other again':'nos volvimos a ver'):(en?'I am here!':'¡aquí estoy!'))+(en?'  (reach for the hand)':'  (alcánzale la mano)'),W/2,H*.12+14,8.5,'#e4dcf4',{a,w:'normal',f:'sans-serif',max:W*.9})}
    if(down>0){c.fillStyle='rgba(30,0,14,'+Math.min(.72,down/60)+')';c.fillRect(0,0,W,H-26);fzTx(c,'Kuku: «Allkütuaen.»',W/2,H*.4,15,'#ffe08a');fzTx(c,en?'Her song catches you. Once more, from the first piece.':'Su canto te ataja. Otra vez, desde el primer pedazo.',W/2,H*.4+20,9.5,'#f4ecff',{w:'normal',f:'sans-serif',max:W*.92})}},
   {tick,skip:hitsSkip(),done});
  X.drag=(dx,dy)=>{if(phase!=='go'||down)return;px+=dx*1.35;py+=dy*1.35;[px,py]=inP(px,py)};X.a=doBark;window.FZ_T={get s(){return {px,py,k,ri,got,rel,down,phase,hits,hp:S.hp,bark,hz:hz.map(h=>h.X?{X:1,x:h.x,y:h.y,h:h.h,d:h.d,t:h.t}:{x:h.x,y:h.y,z:h.z,v:h.v,r:h.r,box:h.box}),pcs:pcs.map(p=>({m:p.m,x:p.x,y:p.y,z:p.z,l:p.l})),need:RD[Math.min(ri,RD.length-1)].t[Math.min(got,1)],bars:bars.map(b=>({v:b.v,pos:b.pos,g:b.g,gw:b.gw,d:b.d})),grab:grab&&{x:grab.x,y:grab.y,t:grab.t},spin:spin&&{a:spin.a,n:spin.n,t:spin.t,d:spin.d},wave:wave&&{x0:wave.x0,w:wave.w,h:wave.h,t:wave.t},W:LW,HY:HY()}}};
  try{playSong(L?'nmEpS5':'nmEpS'+st)}catch(e){}return X}
const hitsSkip=()=>true;

/* ---- namepmus.js ---- */
/* ============================================================
   ÑAMPULKAFE · THE MUSIC OF THE LAST BATTLE (Dec 23, Brandon: "the music needs to be more intense and gloomy")
   Voices added to the little synth: strings, a choir, a piano, a great drum, a crash; an organ, a bell, a low growling brass; and a dark hall for them to
   sound in (one reverb, shared). Songs:
     nmEpG     the road, once he is standing on it: a bell, a heart, two notes a half step apart
     nmEpS0-5  the falls: a machine that does not stop, a siren in the strings. Each one a half step higher; 5 is the last fall
     nmEpB0-4  the pages. C phrygian: the riff turns around the flat second and the tritone. Each page puts another weight on it:
               0 riff, brass, choir · 1 bell and low piano · 2 organ · 3 the choir in two voices · 4 the riff doubled at the tritone, strings screaming
     nmEpR     he puts on everything
     nmEpF     the last form: his riff in D; ngoyFinal (Game 1); kyBoss (Game 2); and the kuku's tune as a funeral march. It never resolves
     nmEpW     only after Liwen and the kuku have struck him: the same tune, in the major, by everybody. The first light in the whole battle
     nmEpD     Dunguaiñ
   ============================================================ */
/* one dark hall, made once: noise that dies away in two and a half seconds, with the top taken off */
let EPH=null;function epHall(){if(!AU.c||!AU.mus)return null;if(EPH&&EPH.c===AU.c&&EPH.m===AU.mus)return EPH.i;try{const c=AU.c,n=Math.floor(c.sampleRate*2.4),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let y=0;for(let i=0;i<n;i++){const k=i/n;y+=((Math.random()*2-1)-y)*(.5-.38*k);d[i]=y*Math.pow(1-k,2.6)*(i<400?i/400:1)}const v=c.createConvolver();v.buffer=b;const i=c.createGain(),o=c.createGain();i.gain.value=1;o.gain.value=.55;i.connect(v);v.connect(o);o.connect(AU.mus);EPH={c,m:AU.mus,i};return i}catch(e){return null}}
{const _pn=playNote;playNote=function(ch,e,t,sd){const w=ch.w;
  if(ch.d&&(e.n==='T'||e.n==='Y')){const c=AU.c;
    if(e.n==='T'){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(92,t);o.frequency.exponentialRampToValueAtTime(34,t+.34);g.gain.setValueAtTime(ch.v*1.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.62);o.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+.64)}
    const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),y=e.n==='Y',D=y?1.5:.09;s.buffer=AU.noise;s.loop=y;f.type=y?'highpass':'lowpass';f.frequency.value=y?3600:900;g.gain.setValueAtTime(ch.v*(y?.5:.9),t);g.gain.exponentialRampToValueAtTime(.001,t+D);s.connect(f);f.connect(g);g.connect(AU.mus);s.start(t,Math.random()*.4);s.stop(t+D+.02);return}
  if(!/^(str|cho|pno|org|bel|brs)$/.test(w))return _pn.apply(this,arguments);
  const c=AU.c,dur=Math.max(.05,e.len*sd),fq=nf(e.n),g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';g.connect(AU.mus);lp.connect(g);if(w!=='pno'){const h=epHall();if(h)g.connect(h)}
  if(w==='bel'){const D=3.4;for(const [m,v,d] of [[.5,.5,1],[1,1,.8],[1.19,.6,.6],[1.5,.35,.5],[2,.5,.45],[2.74,.3,.25],[3.76,.16,.16]]){const o=c.createOscillator(),q=c.createGain();o.type='sine';o.frequency.value=fq*m;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(ch.v*v,t+.004);q.gain.exponentialRampToValueAtTime(.0006,t+D*d);o.connect(q);q.connect(g);o.start(t);o.stop(t+D*d+.02)}return}
  if(w==='org'){const E=dur+.06;lp.frequency.value=2400;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ch.v,t+.03);g.gain.setValueAtTime(ch.v,t+dur*.92);g.gain.linearRampToValueAtTime(0,t+E);for(const [m,v,ty] of [[.5,.6,'sine'],[1,.7,'square'],[2,.34,'triangle'],[3,.2,'sine'],[4,.16,'sine']]){const o=c.createOscillator(),q=c.createGain();o.type=ty;o.frequency.value=fq*m;o.detune.value=(m*3)%5-2;q.gain.value=v;o.connect(q);q.connect(lp);o.start(t);o.stop(t+E)}return}
  if(w==='brs'){const E=dur+.05;lp.Q.value=2.5;lp.frequency.setValueAtTime(220,t);lp.frequency.linearRampToValueAtTime(Math.min(2600,700+fq*4),t+Math.min(.16,dur*.4));lp.frequency.linearRampToValueAtTime(420,t+E);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ch.v,t+Math.min(.05,dur*.3));g.gain.setValueAtTime(ch.v*.8,t+dur*.75);g.gain.linearRampToValueAtTime(0,t+E);for(const [m,d] of [[1,-11],[1,9],[.5,0]]){const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(fq*m*.965,t);o.frequency.exponentialRampToValueAtTime(fq*m,t+.07);o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+E)}return}
  const osc=(ty,f,det,v,end)=>{const o=c.createOscillator();o.type=ty;o.frequency.value=f;o.detune.value=det;if(v===1)o.connect(lp);else{const q=c.createGain();q.gain.value=v;o.connect(q);q.connect(lp)}o.start(t);o.stop(t+end);return o};
  if(w==='pno'){const D=Math.min(1.6,dur+.5);lp.frequency.setValueAtTime(4200,t);lp.frequency.exponentialRampToValueAtTime(700,t+D);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ch.v,t+.004);g.gain.exponentialRampToValueAtTime(ch.v*.35,t+.16);g.gain.exponentialRampToValueAtTime(.0008,t+D);osc('triangle',fq,0,1,D);osc('sine',fq*2,3,.35,D);osc('square',fq,-4,.06,D);return}
  if(w==='str'){const at=Math.min(.09,dur*.3);lp.frequency.value=Math.min(5200,900+fq*3.2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ch.v,t+at);g.gain.setValueAtTime(ch.v*.85,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur+.05);const E=dur+.07,a=osc('sawtooth',fq,-7,1,E),b=osc('sawtooth',fq,8,1,E);
    if(dur>.32){const l=c.createOscillator(),q=c.createGain();l.frequency.value=5.6;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(11,t+.3);l.connect(q);q.connect(a.detune);q.connect(b.detune);l.start(t);l.stop(t+E)}return}
  /* the choir: an open "a", two formants */
  lp.frequency.value=2600;const at=Math.min(.16,dur*.35),E=dur+.14;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ch.v,t+at);g.gain.setValueAtTime(ch.v*.9,t+dur*.85);g.gain.linearRampToValueAtTime(0,t+E);
  const src=c.createGain();for(const [det,ty] of [[-9,'sawtooth'],[10,'sawtooth']]){const o=c.createOscillator();o.type=ty;o.frequency.value=fq;o.detune.value=det;o.connect(src);o.start(t);o.stop(t+E)}
  for(const [f,q,v] of [[760,6,1.5],[1180,7,.9],[2500,8,.3]]){const b=c.createBiquadFilter(),k=c.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;k.gain.value=v;src.connect(b);b.connect(k);k.connect(lp)}}}
(function(){const j=a=>a.join(' | '),NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL={Db:1,Eb:3,Gb:6,Ab:8,Bb:10,Cb:-1};
  const up=(s,k)=>k?s.replace(/([A-G][#b]?)(\d)/g,(m,n,o)=>{let v=(n in FL?FL[n]:NN.indexOf(n))+k+12*(+o);return NN[((v%12)+12)%12]+Math.floor(v/12)}):s,R=(s,n)=>up(s,12*n),q='. . . . . . . .',n8=(x,n)=>Array(n).fill(x),hold=x=>x+' - - - - - - -',half=(a,b)=>a+' - - - '+b+' - - -';
  /* ---- the road ---- */
  SONGS.nmEpG=mkSong({bpm:132,loop:1,ch:[{w:'bel',v:.16,t:j([hold('C3'),q,q,q,hold('C3'),q,hold('F#2'),q])},{w:'cho',v:.075,t:j(['C3','C3','Db3','Db3','C3','C3','B2','B2'].map(hold))},{w:'cho',v:.055,t:j(['G3','G3','G3','Ab3','G3','G3','F#3','F3'].map(hold))},{w:'str',v:.022,t:j([hold('G5'),hold('Ab5'),hold('G5'),hold('Gb5'),hold('G5'),hold('Ab5'),hold('A5'),hold('Ab5')])},{w:'brs',v:.05,t:j([q,q,q,'C2 - - - Db2 - - -',q,q,q,'F#2 - - - C2 - - -'])},{w:'triangle',v:.34,t:j(['C2','C2','Db2','Db2','C2','C2','F#2','F#2'].map(hold))},{d:1,v:.5,t:'T . T . . . . .'}]});
  /* ---- the falls ---- */
  const fr=['C2','C2','Db2','Db2','C2','C2','F#2','F2','Ab2','Ab2','G2','G2','Gb2','Gb2','F2','F#2'],eng=r=>[r,r,R(r,1),r,r,up(R(r,1),1),r,R(r,1)].join(' ');
  const siren=['G5 Ab5 G5 Ab5 G5 Ab5 G5 Ab5','G5 Ab5 G5 Ab5 A5 Ab5 G5 Gb5','Ab5 A5 Ab5 A5 Ab5 A5 Ab5 A5','Ab5 A5 Ab5 G5 F5 E5 F5 Gb5'],lam=['C4 - - - - - Db4 -','C4 - - - G3 - - -','F4 - - - - - E4 -','Db4 - - - - - - -','C4 - - - - - Eb4 -','D4 - - - Ab3 - - -','F#4 - - - F4 - E4 -','Db4 - - - B3 - - -'];
  for(let k=0;k<6;k++){const T=s=>up(s,k),L=[
      {w:'sawtooth',v:.062,dist:1,t:T(j(fr.map(eng)))},{w:'brs',v:.095,t:T(j([...lam,...lam.map(x=>up(x,-4))]))},{w:'str',v:.026,t:T(j([...n8(q,4),...siren,...siren,...siren.map(x=>up(x,1))]))},
      {w:'cho',v:.075,t:T(j(fr.map((r,i)=>i%2?q:R(r,1)+' - - - - - - -')))},{w:'cho',v:.06,t:T(j(fr.map((r,i)=>i%4===3?up(R(r,2),6)+' - - - '+up(R(r,2),5)+' - - -':q)))},{w:'triangle',v:.42,t:T(j(fr.map(r=>r+' . '+r+' '+r+' . '+r+' '+r+' .')))},
      {d:1,v:.62,t:j([...n8('T . K T . K T .',7),'T T T T K K K K',...n8('T K T K T K T K',7),'T T T T T T Y .'])},{d:1,v:.42,t:'. . . . s . . .'},{d:1,v:.17,t:'h h h h h h h h'}];if(k>=2)L.push({w:'bel',v:.07,t:T(j(fr.map((r,i)=>i%4?q:hold('C4'))))});if(k>=4)L.push({w:'org',v:.035,t:T(j(fr.map(r=>hold(R(r,2)))))});SONGS['nmEpS'+k]=mkSong({bpm:344+k*7,loop:1,ch:L})}
  /* ---- the pages ---- */
  const rif=['C2 C2 . C2 Db2 . C2 .','C2 C2 . Eb2 - D2 Db2 .','C2 C2 . C2 Db2 . C2 .','F#2 - F2 - Eb2 - Db2 -'],A=[...rif,...rif];
  const dr=['C2','B1','Bb1','A1','Ab1','G1','F#1','G1'],drn=r=>[r,r,'.',r,r,'.',R(r,1),r].join(' '),wail=['Eb4 - - - - - D4 -','D4 - - - F4 - - -','Db4 - - - - - F4 -','E4 - - - Eb4 - - -','C4 - - - - - Eb4 -','D4 - - - B3 - - -','C4 - - - A3 - - -','B3 - - - D4 - F4 -'];
  const dm=['C2','C2','Db2','Db2','C2','C2','F#2','F#2'],slow=r=>r+' - - - '+r+' . '+up(r,1)+' -';
  for(let k=0;k<5;k++){const ky=[0,0,1,2,3][k],T=s=>up(s,ky),L=[
      {w:'sawtooth',v:.09,dist:1,t:T(j([...A,...dr.map(drn),...dm.map(slow)]))},{w:'sawtooth',v:.05,dist:1,t:T(j([...A.map(x=>up(x,7)),...dr.map(r=>drn(up(r,7))),...dm.map(r=>slow(up(r,7)))]))},
      {w:'brs',v:.1,t:T(j([...A.map((x,i)=>i<4?q:['C3 - - - - - Db3 -','C3 - - - G2 - - -','C3 - - - - - Eb3 -','F#3 - - - F3 - - -'][i-4]),...wail.map(x=>up(x,-12)),...dm.map((r,i)=>i%2?half(R(r,1),up(R(r,1),1)):q)]))},
      {w:'cho',v:.09,t:T(j([...['C3','C3','Db3','F#3','C3','C3','Db3','F#3'].map(hold),...wail,...['G3','Ab3','Ab3','A3','G3','Ab3','A3','C4'].map(hold)]))},{w:'triangle',v:.44,t:T(j([...A,...dr.map(drn).map(x=>R(x,1)),...dm.map(slow)]))},
      {w:'str',v:.03,t:T(j([...n8(q,4),...['G5 Ab5 G5 Ab5 G5 Ab5 G5 Ab5','G5 Ab5 G5 Ab5 G5 Gb5 F5 Gb5','G5 Ab5 G5 Ab5 G5 Ab5 G5 Ab5','C6 B5 C6 B5 Bb5 A5 Ab5 Gb5'],...wail.map(x=>R(x,1)),...n8(q,4),...['C5 Db5 C5 Db5 C5 Db5 C5 Db5','Eb5 E5 Eb5 E5 Eb5 E5 Eb5 E5','F#5 G5 F#5 G5 F#5 G5 F#5 G5','A5 Bb5 A5 Bb5 B5 C6 B5 C6']]))},
      {d:1,v:.7,t:j([...n8('T T . T K . T .',3),'T . T . K K K K',...n8('T T . T K . T T',3),'K K T T K K Y .',...n8('T T T T K T T T',7),'K K K K K K K K',...n8('T . . . K . . .',4),...n8('T . T . K . T .',2),'T T T T K K K K','K K K K T T Y .'])},{d:1,v:.5,t:'. . . . s . . .'},{d:1,v:.16,t:j([...n8('h h h h h h h h',16),...n8('h . . . h . . .',8)])}];
    if(k>=1){L.push({w:'bel',v:.12,t:T(j([hold('C3'),q,q,hold('F#3'),hold('C3'),q,q,hold('F#3'),...n8(q,8),...dm.map((r,i)=>i%2?q:hold('C3'))]))});L.push({w:'pno',v:.13,t:T(j([...A.map(x=>R(x,1)),...dr.map(r=>[R(r,2),'.',up(R(r,2),3),'.',up(R(r,2),6),'.',up(R(r,2),3),'.'].join(' ')),...dm.map(r=>half(R(r,2),up(R(r,2),1)))]))})}
    if(k>=2)L.push({w:'org',v:.042,t:T(j([...['C4','C4','Db4','C4','C4','C4','Db4','C4'].map(hold),...dr.map(r=>hold(R(r,2))),...['Eb4','F4','F4','E4','Eb4','F4','Eb4','F#4'].map(hold)]))});
    if(k>=3)L.push({w:'cho',v:.07,t:T(j([...['Eb4','D4','F4','C4','Eb4','D4','F4','C4'].map(hold),...wail.map(x=>up(x,-5)),...['Eb4','F4','F4','Eb4','Eb4','F4','Eb4','F#4'].map(hold)]))});
    if(k>=4)L.push({w:'sawtooth',v:.045,dist:1,t:T(j([...A.map(x=>up(x,6)),...dr.map(r=>drn(up(r,6))),...dm.map(r=>slow(up(r,6)))]))});
    SONGS['nmEpB'+k]=mkSong({bpm:300+k*9,loop:1,ch:L})}
  /* ---- he puts on everything ---- */
  SONGS.nmEpR=mkSong({bpm:168,loop:1,ch:[{w:'cho',v:.11,t:j(['C3','Db3','D3','Eb3','E3','F3','F#3','F#3'].map(hold))},{w:'cho',v:.09,t:j(['G3','Ab3','A3','Bb3','B3','C4','C4','C4'].map(hold))},{w:'org',v:.05,t:j(['C3','Db3','D3','Eb3','E3','F3','F#3','F#3'].map(hold))},{w:'brs',v:.12,t:j([q,'C2 - - - - - - -',q,'Eb2 - - - - - - -',q,'F2 - - - - - - -','F#2 - - - - - - -','F#2 - - - C2 - - -'])},{w:'str',v:.03,t:j(['C5 Db5 C5 Db5 C5 Db5 C5 Db5','Db5 D5 Db5 D5 Db5 D5 Db5 D5','D5 Eb5 D5 Eb5 D5 Eb5 D5 Eb5','Eb5 E5 Eb5 E5 Eb5 E5 Eb5 E5','E5 F5 E5 F5 E5 F5 E5 F5','F5 F#5 F5 F#5 F5 F#5 F5 F#5','F#5 G5 F#5 G5 F#5 G5 F#5 G5','C6 C6 C6 C6 C6 C6 C6 C6'])},{w:'bel',v:.16,t:j(n8(hold('C3'),8))},{d:1,v:.75,t:j(['T . . . . . . .','T . . . T . . .','T . . . T . . .','T . T . T . T .','T . T . T . T .','T T T T T T T T','T T T T T T T T','K K K K K K K Y'])}]});
  /* ---- the last form ---- */
  const D1=A.map(x=>up(x,2)),g1=['B4 - E5 - G5 - F#5 E5','D5 - - C5 B4 - - -','A4 - C5 - E5 - G5 F#5','F#5 - - - B4 - - -','G5 - - - F#5 - - -','E5 - - - D5 - - -','C5 - B4 - A4 - B4 -','B4 - - - - - - -'],h1=['E2','D2','A1','B1','E2','C2','A1','B1'];
  const kb=SONGS.kyBoss&&SONGS.kyBoss.ch[0]&&SONGS.kyBoss.ch[0].t?SONGS.kyBoss.ch[0].t.split('|').map(x=>x.trim()).filter(Boolean):[],kq=kb.length>=8&&kb.slice(0,8).every(x=>x.split(/\s+/).length===8)?kb.slice(0,8):n8(q,8),h2=['E2','E2','A1','D2','E2','G1','C2','B1'];
  const fun=['A3 - D4 - E4 - F4 -','E4 - D4 - Bb3 - - -','A3 - Bb3 - D4 - E4 -','F4 - - - E4 - - -','A4 - F4 - D4 - E4 -','F4 - E4 - D4 - Bb3 -','A3 - D4 - E4 - C#4 -','D4 - - - Eb4 - - -'],h3=['D2','Bb1','G1','A1','D2','Bb1','A1','D2'],pw=r=>[r,r,'.',r,r,'.',r,up(r,1)].join(' '),H4=[...h1,...h2];
  SONGS.nmEpF=mkSong({bpm:344,loop:1,ch:[
    {w:'sawtooth',v:.09,dist:1,t:j([...D1,...H4.map(pw),...h3.map(slow)])},{w:'sawtooth',v:.05,dist:1,t:j([...D1.map(x=>up(x,7)),...H4.map(r=>pw(up(r,7))),...h3.map(r=>slow(up(r,7)))])},
    {w:'str',v:.05,t:j([...n8(q,4),...['A5 Bb5 A5 Bb5 A5 Bb5 A5 Bb5','A5 Bb5 A5 Bb5 A5 Ab5 G5 Ab5','A5 Bb5 A5 Bb5 A5 Bb5 A5 Bb5','D6 C#6 D6 C#6 C6 B5 Bb5 Ab5'],...g1,...kq,...fun.map(x=>R(x,1))])},{w:'brs',v:.105,t:j([...['D3 - - - - - Eb3 -','D3 - - - A2 - - -','D3 - - - - - F3 -','Ab3 - - - G3 - - -','D3 - - - - - Eb3 -','D3 - - - A2 - - -','D3 - - - - - F3 -','Ab3 - - - G3 - - -'],...H4.map(r=>half(R(r,1),up(R(r,1),7))),...fun])},
    {w:'cho',v:.1,t:j([...['D3','D3','Eb3','Ab3','D3','D3','Eb3','Ab3'].map(hold),...g1.map(x=>R(x,-1)),...H4.slice(8).map(r=>hold(R(r,2))),...fun])},{w:'cho',v:.07,t:j([...['A3','A3','Bb3','D4','A3','A3','Bb3','D4'].map(hold),...H4.map(r=>hold(up(R(r,2),7))),...fun.map(x=>up(x,-5))])},
    {w:'org',v:.045,t:j([...n8(hold('D4'),8),...H4.map(r=>hold(R(r,2))),...h3.map(r=>hold(R(r,2)))])},{w:'bel',v:.12,t:j([hold('D3'),q,q,hold('Ab3'),hold('D3'),q,q,hold('Ab3'),...n8(q,16),...h3.map(r=>hold('D3'))])},{w:'triangle',v:.44,t:j([...D1,...H4.map(pw),...h3.map(slow)])},
    {d:1,v:.72,t:j([...n8('T T . T K . T T',3),'K K T T K K K K',...n8('T T . T K . T T',3),'K K K K T T Y .',...n8('T T T T K T T T',7),'K K K K K K K K',...n8('T K T K K T T K',7),'T T T T T T Y .',...n8('T . . T K . . .',4),...n8('T . T T K . T .',3),'K K K K K K K Y'])},{d:1,v:.5,t:'. . . . s . . .'},{d:1,v:.16,t:'h h h h h h h h'}]});
  /* ---- the light, at last: D major ---- */
  const M=['A4 - D5 - E5 - F#5 -','E5 - D5 - B4 - - -','A4 - B4 - D5 - E5 -','F#5 - - - E5 - - -','A5 - F#5 - D5 - E5 -','F#5 - E5 - D5 - B4 -','A4 - D5 - E5 - C#5 -','D5 - - - - - - -','B4 - D5 - G5 - F#5 -','E5 - D5 - B4 - D5 -','A4 - D5 - F#5 - A5 -','E5 - - - - - - -','B5 - A5 - F#5 - D5 -','G5 - F#5 - E5 - B4 -','A4 - D5 - E5 - C#5 -','D5 - - - - - - -'],Mc=['F#5 - F#5 - A5 - A5 -','B5 - B5 - G5 - - -','F#5 - F#5 - B5 - B5 -','D6 - - - C#6 - - -','F#6 - D6 - A5 - A5 -','D6 - B5 - B5 - G5 -','E5 - A5 - C#6 - A5 -','F#5 - - - A5 - - -','G5 - B5 - D6 - D6 -','B5 - B5 - G5 - B5 -','F#5 - A5 - D6 - F#6 -','C#6 - - - A5 - - -','D6 - D6 - D6 - B5 -','B5 - D6 - B5 - G5 -','E5 - A5 - C#6 - A5 -','A5 - - - F#5 - - -'];
  const X={D:['D3','A3','F#4'],G:['G2','D3','B3'],b:['B2','F#3','D4'],A:['A2','E3','C#4'],e:['E3','B3','G4']},Mh=['D','G','b','A','D','G','A','D','G','e','D','A','b','G','A','D'].map(z=>X[z]),pn=([r,f,t])=>[R(r,1),t,R(f,1),t,R(r,2),R(f,1),R(t,1),R(f,1)].join(' ');
  SONGS.nmEpW=mkSong({bpm:330,loop:1,ch:[{w:'sawtooth',v:.07,dist:1,t:j(Mh.map(([r,f])=>half(R(r,-1),R(f,-1))))},{w:'str',v:.06,t:j(M)},{w:'str',v:.05,t:j(Mc)},{w:'brs',v:.09,t:j(M.map(x=>R(x,-1)))},{w:'cho',v:.1,t:j(M)},{w:'org',v:.035,t:j(Mh.map(z=>hold(R(z[0],1))))},{w:'pno',v:.1,t:j(Mh.map(pn))},{w:'triangle',v:.44,t:j(Mh.map(([r])=>{const o=R(r,-1);return o+' . '+o+' '+o+' . '+o+' '+r+' '+o}))},{d:1,v:.66,t:j([...n8('T K K K T K K K',7),'T . T . K K Y .',...n8('T K K K T K K K',7),'T . . . Y . . .'])},{d:1,v:.4,t:'. . s . . . s .'},{d:1,v:.17,t:'h h h h h h h h'}]});
  SONGS.nmEpD=mkSong({bpm:264,loop:1,ch:[{w:'cho',v:.11,t:j(M)},{w:'str',v:.055,t:j(Mc)},{w:'trut',v:.07,t:j(M.map(x=>R(x,-1)))},{w:'pno',v:.11,t:j(Mh.map(pn))},{w:'triangle',v:.44,t:j(Mh.map(([r,f])=>R(r,-1)+' - - - '+r+' - '+f+' -'))},{d:1,v:.5,t:j([...n8('T . . K T . K .',7),'T . T . K K Y .'])},{d:1,v:.26,t:'. . j . . . j .'}]})})();

/* the pack's line: the pages as src/namfin.js starts them, for the place the chase would have gone through (compat.js chEnter) */
KYFF0=fnFight;
/* ---- namepicb.js: the pages, now with the fall before each ---- */
{const _ff=fnFight;fnFight=function(){const F=S.flags,st=F.fn_st||0,k0=st<5&&fnOrd()[st],go=()=>CUR==='ch_'+k0&&chN(k0)==null?_ff.call(this):chEnter(k0);if(st>=5)return fnLast();   /* after the fall, his place: src/namchase.js */if((F.fn_fell||0)>st)return go();const O=fnO(fnOrd()[st]);
  const L0=[['Fütra Ngoymalchefe mete los dedos en la página y la rasga. Debajo no hay papel: hay años. El suelo se va, y ustedes con él.','Fütra Ngoymalchefe puts its fingers into the page and tears it. There is no paper underneath: there are years. The ground goes, and you go with it.'],['Rasga la que sigue. Esta vez ya sabes caer.','It tears the next one. By now you know how to fall.'],['Tira del camino como de un mantel. Los años se te vienen encima.','It pulls the road out like a tablecloth. The years come down on top of you.'],['Ya no rasga: muerde. La página grita con la voz de alguien.','It no longer tears: it bites. The page cries out in somebody\'s voice.'],['La última la abre con cuidado, como quien no quiere despertar a un niño. Es la que más hondo cae.','It opens the last one carefully, like someone trying not to wake a child. It is the one that falls the deepest.']][st];
  say([N(...L0),...(st===0?[DOGN('Kallfütrewa salta detrás de ti sin pensarlo. (Atrapa los pedazos de la palabra en orden: primero la raíz, después el final. A, o tocar: Kallfütrewa ladra y lo rompe todo a su alrededor.)','Kallfütrewa leaps after you without a second thought. (Catch the pieces of the word in order: first the root, then the ending. A, or a tap: Kallfütrewa barks, and breaks everything around him.)')]:[])],()=>fzFall({seq:[O.k],st},()=>{F.fn_fell=st+1;persist();go()}))}}
