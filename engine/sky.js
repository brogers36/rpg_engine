/* ============================================================
   NODNARB · sky
   Day and night, weather, and firelight, drawn over the map (from the games' src/core1.js dayTint and
   src/weather.js, with the game's own names and texts taken out).

   Day and night: outdoor maps pass through day, dusk, night and dawn over twelve minutes of play.
   Turn it off for a game with cfg.day:false, or for a map with day:false; a map can also fix the hour with
   hour:'night' (or 'dusk', 'dawn', 'day'). Fires and the doorways of rukas you can enter glow in the dark.

   Weather: a map names the skies it can have and how often, and the engine changes between them every few
   minutes:  weather:[['sun',4],['cloud',3],['rain',2],['wind',1]]   (also 'snow'). Maps that share a sky
   give the same sky:'name'. The engine tells the pack when it changes (NB.on('weather',(kind,mapId)=>...)),
   so the pack can name it in its own language, change the music, or bring out a foe.
   ============================================================ */
const DAYCYC=43200;   // frames in a full day: 12 minutes of play
function dayPhase(){
  const fix=M&&M.hour;if(fix)return fix==='night'?{name:'night',dark:.34,warm:0}:fix==='dusk'?{name:'dusk',dark:.14,warm:.14}:fix==='dawn'?{name:'dawn',dark:.1,warm:.1}:{name:'day',dark:0,warm:0};
  const t=(((S&&S.time)||0)%DAYCYC)/DAYCYC,ramp=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  let dark=0,warm=0,name='day';
  if(t<.60){name='day'}
  else if(t<.70){name='dusk';warm=.14*ramp(.60,.66);dark=.34*ramp(.63,.70)}
  else if(t<.92){name='night';dark=.34}
  else{name='dawn';dark=.34*(1-ramp(.92,.97));warm=.12*(1-ramp(.95,1))}
  return {name,dark,warm,t}}
const skyOn=()=>M&&!M.indoor&&NB.cfg.day!==false&&M.day!==false;
/* ---------- weather ---------- */
const WX={last:null,key:null};
function wxNow(){if(!M||M.indoor||!M.weather)return null;const key=M.sky||CUR;S.wx=S.wx||{};let w=S.wx[key];const now=Date.now();
  if(!w||now>w.u||!M.weather.some(e=>e[0]===w.k)){const tot=M.weather.reduce((a,b)=>a+b[1],0);let r=Math.random()*tot,k=M.weather[0][0];for(const [n,pp] of M.weather){if((r-=pp)<0){k=n;break}}
    w={k,u:now+(180+Math.random()*240)*1000};S.wx[key]=w}
  if(key!==WX.key||w.k!==WX.last){WX.key=key;WX.last=w.k;NB.emit('weather',w.k,CUR)}
  return w.k}
NB.setWeather=k=>{if(!M)return;S.wx=S.wx||{};S.wx[M.sky||CUR]={k,u:Date.now()+600000};wxNow()};   // for packs (a story moment) and tests
function drawWeather(c,w,ox,oy,Wd,Hd){
  const wrapX=x=>((x%Wd)+Wd)%Wd,wrapY=y=>((y%Hd)+Hd)%Hd,P2=(n,fn)=>{for(let k=0;k<n;k++)fn(k,((k*9301+49297)%233280)/233280)};
  if(w==='rain'){c.fillStyle='rgba(190,210,235,.38)';P2(70,(k,r)=>{const x=wrapX(r*Wd*9-frame*1.2-ox),y=wrapY(frame*4.2+k*37-oy);c.fillRect(Math.round(x),Math.round(y),1,4)});
    P2(16,(k,r)=>{const t=(frame+k*23)%40;if(t<10){const x=wrapX(r*Wd*5-ox),y=wrapY(k*61-oy);c.fillStyle='rgba(210,225,245,'+(.6-t*.05)+')';c.fillRect(Math.round(x)-Math.floor(t/3),Math.round(y),1+Math.floor(t/3)*2,1)}})}
  else if(w==='snow'){P2(56,(k,r)=>{const x=wrapX(r*Wd*7+Math.sin(frame/50+k)*14-ox),y=wrapY(frame*(.35+r*.4)+k*31-oy);c.fillStyle='rgba(90,110,150,.45)';c.fillRect(Math.round(x)+1,Math.round(y)+1,1,1);c.fillStyle=r>.6?'#ffffff':'rgba(240,246,255,.9)';c.fillRect(Math.round(x),Math.round(y),r>.8?2:1,r>.8?2:1)})}
  else if(w==='wind'){P2(26,(k,r)=>{const x=wrapX(frame*(2.6+r*2)+r*Wd*6-ox),y=wrapY(k*29+Math.sin(frame/14+k)*4-oy);c.fillStyle='rgba(235,240,250,.32)';c.fillRect(Math.round(x),Math.round(y),8+Math.round(r*10),1)});
    P2(9,(k,r)=>{const x=wrapX(frame*(3+r*2)+r*Wd*4-ox),y=wrapY(k*53+Math.sin(frame/7+k)*6-oy);c.fillStyle=k%2?'#9a7a30':'#6a9a40';c.fillRect(Math.round(x),Math.round(y),2,1);c.fillRect(Math.round(x)+1,Math.round(y)-((frame>>2)+k)%2,1,1)})}
  else if(w==='cloud'){for(let k=0;k<3;k++){const cx=wrapX(frame*.18+k*Wd/3-ox*.6)-20,cy=40+k*55-((oy*.6)%60);   // slow shadows of clouds crossing the land
      c.fillStyle='rgba(20,24,40,.07)';for(const [rx,ry] of [[70,26],[52,19],[34,12]]){c.beginPath();c.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,6.283);c.fill()}}}
  if(w==='rain'||w==='cloud'){c.fillStyle=w==='rain'?'rgba(30,40,60,.10)':'rgba(30,36,52,.06)';c.fillRect(0,0,Wd,Hd)}
  if(w==='snow'){c.fillStyle='rgba(220,230,250,.06)';c.fillRect(0,0,Wd,Hd)}}
/* ---------- firelight: a warm dithered pool, cached by radius ---------- */
function glow(c,x,y,r,a){const k='glow'+r;let g=PCACHE[k];
  if(!g){const [cv2,gx]=mk(r*2,r*2),id=gx.createImageData(r*2,r*2),d=id.data;
    for(let v=0;v<r*2;v++)for(let u=0;u<r*2;u++){const t=1-Math.hypot(u+.5-r,(v+.5-r)*1.25)/r;if(t<=0)continue;const q=Math.floor(t*5+(BAYER[v&3][u&3]+.5)/16)/5,i=(v*r*2+u)*4;d[i]=255;d[i+1]=190;d[i+2]=96;d[i+3]=Math.min(255,q*150)}
    gx.putImageData(id,0,0);g=PCACHE[k]=cv2}
  c.globalAlpha=a;c.globalCompositeOperation='lighter';c.drawImage(g,Math.round(x-r),Math.round(y-r));c.globalCompositeOperation='source-over';c.globalAlpha=1}
/* everything the sky adds to the map picture, in order: the hour's tint, firelight, the weather */
function drawSky(c,ox,oy){
  if(M.indoor){for(const p of PROPS)if(p.t&&p.t.light)glow(c,p.x*T+ox+8,p.y*T+oy+8,p.t.light,.3+.04*Math.sin(frame/7));return}
  const d=skyOn()?dayPhase():{dark:0,warm:0};
  if(d.warm){c.fillStyle='rgba(255,150,70,'+d.warm.toFixed(3)+')';c.fillRect(0,0,LW,LH)}
  if(d.dark){c.fillStyle='rgba(8,14,42,'+d.dark.toFixed(3)+')';c.fillRect(0,0,LW,LH);c.fillStyle='rgba(4,6,24,'+(d.dark*.5).toFixed(3)+')';c.fillRect(0,0,LW,34)}
  const lit=d.dark/.34;
  for(const p of PROPS){
    if(p.t&&p.t.light)glow(c,p.x*T+ox+8,p.y*T+oy+8,p.t.light,(.16+.5*lit)*(1+.08*Math.sin(frame/7+p.x)));
    else if(p.lit&&lit>0)glow(c,p.px+ox+(p.cv.im?p.cv.im.naturalWidth*p.cv.k:p.cv.width)/2,p.base+oy-4,22,.55*lit)}
  const w=wxNow();if(w&&w!=='sun')drawWeather(c,w,ox,oy,LW,LH)}
