/* ============================================================
   NODNARB · tiles
   A map is rows of characters; each character is a tile kind registered here. The engine ships a default set
   that keeps the letters the games already use. A pack adds its own or changes these with NB.tile(ch,{...}):
     walk   can be stepped on
     g      the ground under it, painted by ground.js: 'g' grass, 't' tall grass, 'p' path, 's' sand, 'w' water,
            'r' rock, 'f' floor, 'x' indoor wall (none: the map's floor)
     paint(c,px,py,x,y)   drawn once onto the ground (flat things: a plate, stairs, a shadow)
     prop(x,y,frame)      a canvas that stands on the tile and is drawn in depth order with the people
                          (a tree, a chest, a block); may change with the frame (fire)
     act(x,y)   the player presses A facing it      step(x,y)  the player lands on it
     bump(x,y,dx,dy)  the player walks into it (return true if the engine should do nothing more)
     img    a picture from the pack instead: {src:'art/tiles.png',sx,sy} (16x16, drawn onto the ground)
   Default letters:  . grass   , tall grass   = path   : sand   ~ water   # rock   T tree   _ floor   W indoor wall
     o boulder   " bush   R ruka (a block of R with its door D in the middle of the bottom row)   F fire   C chest   I sign
     B block   O plate   G gate   L locked door   S stairs   k key
   ============================================================ */
NB.tile=(ch,o)=>{NB.tiles[ch]=Object.assign(NB.tiles[ch]||{},o);if(o.live)NB.liveTiles=true};
const tileAt=(x,y)=>inB(x,y)?NB.tiles[grid[y][x]]||NB.tiles['?']:null;
/* a small object drawn once and kept: obj('name',w,h,c=>{...},outlineColour) */
function obj(key,w,h,fn,ol,shade){if(PCACHE[key])return PCACHE[key];const [cv,c]=mk(w,h);fn(c);if(shade)cel(cv,shade);if(ol)outline(cv,ol);return PCACHE[key]=cv}
(function(){
  const shadow=(c,px,py,rx,ry)=>ell(c,px+8,py+14,rx||7,ry||2.5,'rgba(0,10,20,.28)');
  NB.tile('?',{walk:false,paint(c,px,py){R(c,px,py,16,16,'#f0f')}});
  NB.tile('.',{walk:true,g:'g'});NB.tile(',',{walk:true,g:'t'});NB.tile('=',{walk:true,g:'p'});NB.tile(':',{walk:true,g:'s'});
  NB.tile('~',{walk:false,g:'w'});NB.tile('#',{walk:false,g:'r'});NB.tile('_',{walk:true,g:'f'});NB.tile('W',{walk:false,g:'x'});
  NB.tile('T',{walk:false,g:'g',paint(c,px,py){ell(c,px+8,py+21,11,4,'rgba(0,10,20,.3)')},
    prop(x,y){const v=Math.floor(h2(x,y,40)*3),z=zoneAt(x,y),zt=z&&z.tree,st=(typeof zt==='function'?zt(x,y):zt)||M.tree||'lafken';return landPic('tree_'+st+'_'+v,x,y)||treeCanvas(v,st)},drop:10});
  NB.tile('o',{walk:false,paint(c,px,py){ell(c,px+8,py+14,8,3,'rgba(0,10,20,.3)')},prop(x,y){const v=Math.floor(h2(x,y,41)*2);return landPic('rock_'+v,x,y)||rockCanvas(v)},drop:1});
  NB.tile('"',{walk:false,g:'g',paint(c,px,py){ell(c,px+8,py+14,8,3,'rgba(0,10,20,.26)')},prop(x,y){const v=Math.floor(h2(x,y,42)*2);return landPic('bush_'+v)||obj('bush'+v,18,16,c=>{ell(c,9,10,8,5.5,'#1a4a1e');ell(c,8,8.5,6.6,4.6,'#286a26');ell(c,6.5,7,3.6,2.6,'#3e8a30');
      for(let i=0;i<9;i++)R(c,2+Math.floor(h2(i,v,61)*14),4+Math.floor(h2(i,v,62)*8),1,1,h2(i,v,63)<.5?'#68ae42':'#0e2e14');if(v)for(const [a,b] of [[5,7],[11,9],[8,5]])R(c,a,b,2,2,'#5a2a7a')},'#0c200c')},drop:1});
  const door=(x,y)=>{const d=M.doors&&M.doors[x+','+y];if(!d)return false;if(d.req&&!flag(d.req)){if(!P.bump){P.bump=1;say(d.reqMsg)}return true}sfx('door');loadMap(d.to,d.x,d.y,d.dir);return true};
  NB.enterDoor=door;   // any solid tile listed in the map's doors is a way in
  NB.tile('R',{walk:false,g:'g',bump:door});   // a ruka tile listed in the map's doors is its way in, as in the games
  NB.tile('D',{walk:false,g:'g',bump:door});
  NB.tile('F',{walk:false,paint(c,px,py){ell(c,px+8,py+11,9,5,'rgba(255,170,60,.16)');shadow(c,px,py,7,3)},
    prop(x,y,f){const t=Math.floor(f/7)%3;return obj('fire'+t,16,20,c=>{
      ell(c,8,15,7,3.4,'#5a5a66');ell(c,8,14.4,6,2.6,'#2a2228');for(const [a,b] of [[2,15],[5,17],[9,17.4],[13,15.6],[3,13],[12,13]])ell(c,a,b,1.8,1.3,'#8e8e98');
      R(c,4,13,8,2,'#5a3a1c');R(c,5,12,6,1,'#7a5230');
      const hgt=[9,11,8][t],lean=[0,-1,1][t];ell(c,8+lean*.5,13-hgt/2,3.6,hgt/2,'#e84818');ell(c,8+lean,13.5-hgt*.4,2.6,hgt*.38,'#ff9a28');ell(c,8+lean,13.6-hgt*.25,1.5,hgt*.22,'#ffe890');
      R(c,6+t,3+t,1,1,'#ffb040');R(c,10-t,5-t,1,1,'#ff7a20')},null)},
    pdy:-4,light:34,act(){savePoint()}});
  const chest=open=>obj('chest'+open,16,16,c=>{
      R(c,2,7,12,8,'#7a4c1c');R(c,2,13,12,2,'#5a3410');R(c,2,7,1,8,'#9a6a2c');
      if(open){R(c,3,7,10,3,'#140a04');R(c,2,2,12,4,'#8a5c24');R(c,2,2,12,1,'#b8843c');R(c,2,5,12,1,'#e2c27a')}
      else{R(c,2,3,12,5,'#8a5c24');R(c,2,3,12,1,'#b8843c');R(c,2,8,12,1,'#e2c27a');R(c,7,7,2,3,'#ffe48a');R(c,7,9,2,1,'#8a6a20')}
      R(c,4,4,1,10,'#e2c27a');R(c,11,4,1,10,'#c8a040')},'#1a0e04');
  NB.tile('C',{walk:false,paint:shadow,prop:()=>chest(0),act(x,y){openChest(x,y)}});
  NB.tile('c',{walk:false,paint:shadow,prop:()=>chest(1),act(){say(TL('chestEmpty'))}});
  NB.tile('I',{walk:false,paint(c,px,py){shadow(c,px,py,5,2)},
    prop:()=>obj('sign',16,18,c=>{R(c,7,9,2,8,'#6a4424');R(c,8,9,1,8,'#4a2c14');R(c,1,2,14,8,'#c89860');R(c,1,2,14,1,'#e8c088');R(c,1,9,14,1,'#8a6238');R(c,1,2,1,8,'#e0b478');
      R(c,3,4,10,1,'#6a4424');R(c,3,6,7,1,'#6a4424');R(c,12,6,1,1,'#6a4424')},'#24140a'),pdy:-2,
    act(x,y){const s=M.signs&&M.signs[x+','+y];if(typeof s==='function')s();else if(s)say(s)}});
  const block=()=>obj('block',16,20,c=>{   // a stone block seen from the front and a little above
      R(c,1,1,14,7,'#b6b6c0');R(c,1,1,14,1,'#d8d8e2');R(c,1,1,1,7,'#cacad4');R(c,3,3,10,3,'#a4a4b0');R(c,4,4,3,1,'#c4c4ce');
      R(c,1,8,14,11,'#7c7c88');R(c,1,8,14,1,'#9a9aa6');R(c,1,17,14,2,'#56565f');R(c,14,8,1,11,'#5e5e68');R(c,5,11,6,4,'#6a6a76');R(c,5,11,6,1,'#5a5a64');R(c,3,10,1,2,'#8c8c98')},'#22222a');
  NB.tile('B',{walk:false,paint:shadow,prop:block,pdy:-5,bump(x,y,dx,dy){pushBlock(x,y,dx,dy);return true},act(x,y){pullBlock(x,y)}});
  const plate=(c,px,py,down)=>{R(c,px+2,py+3,12,11,'#2a2a32');R(c,px+3,py+4,10,9,down?'#4a4a54':'#6a6a76');R(c,px+3,py+4,10,1,down?'#3a3a44':'#8e8e9a');R(c,px+3,py+12,10,1,'#3a3a44');R(c,px+6,py+6,4,5,down?'#a88a40':'#e2c27a');R(c,px+7,py+7,2,3,down?'#8a6a20':'#fff0b0')};
  NB.tile('O',{walk:true,paint:(c,px,py)=>plate(c,px,py,0)});
  NB.tile('Q',{walk:false,under:'O',paint(c,px,py){plate(c,px,py,1);shadow(c,px,py)},prop:block,pdy:-5,bump(x,y,dx,dy){pushBlock(x,y,dx,dy);return true}});
  NB.tile('G',{walk:false,prop:()=>obj('gate',16,22,c=>{R(c,0,2,16,2,'#6a6a76');R(c,0,2,16,1,'#9a9aa6');R(c,0,16,16,2,'#4a4a54');
      for(let i=0;i<4;i++){R(c,1+i*4,0,2,21,'#5a5a66');R(c,1+i*4,0,1,21,'#8e8e9a');R(c,1+i*4,0,2,1,'#c0c0cc')}},'#16161c'),pdy:-6,
    bump(){if(!P.bump){P.bump=1;sfx('bad');say(TL('gate'))}return true}});
  NB.tile('L',{walk:false,prop:()=>obj('lock',16,22,c=>{R(c,1,1,14,20,'#6a4418');R(c,1,1,14,1,'#9a6a2c');for(let i=0;i<3;i++)R(c,5+i*4,2,1,19,'#4a2c10');
      R(c,1,6,14,2,'#3a3a44');R(c,1,15,14,2,'#3a3a44');R(c,6,9,4,5,'#e2c27a');R(c,7,10,2,2,'#1a1410');R(c,7,12,1,1,'#1a1410')},'#1a0e04'),pdy:-6,
    bump(x,y){if(S.keys>0){S.keys--;changeTile(x,y,M.floor,true);sfx('door');persist();say(TL('unlock'))}else if(!P.bump){P.bump=1;sfx('bad');say(TL('locked'))}return true}});
  /* ice: a step onto it keeps going until something stops the player (slide); those who wander keep off it (keepOff) */
  NB.tile('i',{walk:true,slide:1,keepOff:1,paint(c,px,py,x,y){R(c,px,py,16,16,'#8fc4e8');R(c,px,py,16,1,'#d8f0ff');R(c,px,py,1,16,'#c0e4fa');R(c,px,py+15,16,1,'#6aa4d0');R(c,px+15,py,1,16,'#74acd6');
      const v=Math.floor(h2(x||0,y||0,77)*5);R(c,px+3+v,py+4,4,1,'#eaf8ff');R(c,px+4+v,py+5,2,1,'#eaf8ff');R(c,px+9-v,py+10,3,1,'#b4dcf6');if(v===2)R(c,px+6,py+12,1,2,'#6aa4d0')}});
  NB.tile('S',{walk:true,paint(c,px,py){R(c,px,py,16,16,'#0a0a0e');for(let i=0;i<4;i++){R(c,px+1+i,py+2+i*3.5,14-i*2,3,rgb(lerp3(PL.C3,PL.C0,i/3.5)));R(c,px+1+i,py+2+i*3.5,14-i*2,1,rgb(lerp3([255,255,255],PL.C2,.5+i*.14)))}},
    step(x,y){const s=M.stairs&&M.stairs[x+','+y];if(!s)return;if(s.req&&!flag(s.req)){say(s.reqMsg);return}sfx('door');loadMap(s.to,s.x,s.y,s.dir)}});
  NB.tile('k',{walk:true,paint(c,px,py){shadow(c,px,py,4,1.6);c.drawImage(obj('key',10,14,c2=>{R(c2,2,1,5,5,'#e2c27a');R(c2,3,2,3,3,'#00000000');c2.clearRect(4,2,1,3);c2.clearRect(3,3,3,1);R(c2,4,6,2,7,'#e2c27a');R(c2,6,9,2,1,'#e2c27a');R(c2,6,11,2,1,'#e2c27a');R(c2,2,1,1,5,'#fff0b0');R(c2,4,6,1,7,'#fff0b0')},'#3a2a08'),px+3,py)},
    step(x,y){changeTile(x,y,M.floor,true);S.keys++;sfx('pick');persist();say(TL('key'))}});
})();
