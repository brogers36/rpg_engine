/* ============================================================
   NODNARB · tiles
   A map is rows of characters; each character is a tile kind registered here. The engine ships a small default
   set that keeps the letters the games already use ('.' grass, '=' path, '~' water, 'T' tree, 'F' kütral,
   'C' chest, 'I' sign, 'B' block, 'O' plate, 'G' gate, 'L' locked door, 'S' stairs, 'k' key). A pack adds its
   own or repaints these with NB.tile(ch,{...}):
     walk   can be stepped on
     paint(g,px,py,x,y)   drawn once into the map's ground picture
     top(g,px,py,x,y)     drawn once into the picture that goes over the people (tree crowns, roofs)
     anim(c,px,py,f,x,y)  drawn every frame (water, fire)
     under  the tile painted beneath this one (default: the map's floor)
     act(x,y)   the player presses A facing it      step(x,y)  the player lands on it
     bump(x,y,dx,dy)  the player walks into it (return true if the engine should do nothing more)
     img    a picture from the pack instead of paint: {src:'art/tiles.png',sx,sy} (16x16)
   ============================================================ */
NB.tile=(ch,o)=>{NB.tiles[ch]=Object.assign(NB.tiles[ch]||{},o)};
const tileAt=(x,y)=>inB(x,y)?NB.tiles[grid[y][x]]||NB.tiles['?']:null;
(function(){
  const R=(g,col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const speck=(g,px,py,x,y,cols,n,seed)=>{for(let i=0;i<n;i++){const a=Math.floor(h2(x*31+i,y*17,seed)*16),b=Math.floor(h2(x*13,y*29+i,seed+1)*16);R(g,cols[i%cols.length],px+a,py+b,1,1)}};
  const pal=()=>Object.assign({g1:'#307c34',g2:'#48a048',g3:'#80c868',d1:'#a87848',d2:'#c89860',d3:'#e0bc80',w1:'#2c4c9c',w2:'#4068b8',w3:'#6890d8',wf:'#a8c8f8',
    r1:'#3c2c20',r2:'#5a4430',r3:'#78604a',f1:'#54381c',f2:'#74542e',f3:'#8a6a44'},(typeof M!=='undefined'&&M&&M.pal)||{});
  NB.pal=pal;
  NB.tile('?',{walk:false,paint(g,px,py){R(g,'#f0f',px,py,16,16)}});
  NB.tile('.',{walk:true,paint(g,px,py,x,y){const p=pal();R(g,p.g2,px,py,16,16);speck(g,px,py,x,y,[p.g1,p.g3,p.g1],9,3)}});
  NB.tile(',',{walk:true,under:'.',paint(g,px,py,x,y){const p=pal();for(let i=0;i<4;i++){const a=2+Math.floor(h2(x+i,y,5)*11),b=3+Math.floor(h2(x,y+i,6)*10);R(g,p.g1,px+a,py+b,1,3);R(g,p.g3,px+a+1,py+b-1,1,3)}
    if(h2(x,y,7)<.35){const a=3+Math.floor(h2(x,y,8)*9),b=3+Math.floor(h2(x,y,9)*9);R(g,h2(x,y,10)<.5?'#f8d848':'#f8f8f8',px+a,py+b,2,2)}}});
  NB.tile('=',{walk:true,paint(g,px,py,x,y){const p=pal();R(g,p.d2,px,py,16,16);speck(g,px,py,x,y,[p.d1,p.d3,p.d3],8,11)}});
  NB.tile('~',{walk:false,paint(g,px,py){R(g,pal().w2,px,py,16,16)},anim(c,px,py,f,x,y){const p=pal(),t=Math.floor(f/20);
    for(let i=0;i<3;i++){const a=Math.floor(h2(x+i,y,20+(t+i)%4)*12),b=2+i*5+Math.floor(h2(x,y+i,21)*2);R(c,i%2?p.w3:p.wf,px+a,py+b,4,1)}R(c,p.w1,px+((t+x*3)%16),py+15,3,1)}});
  NB.tile('#',{walk:false,paint(g,px,py,x,y){const p=pal();R(g,p.r2,px,py,16,16);R(g,p.r3,px+1,py+1,14,6);R(g,p.r1,px,py+15,16,1);R(g,p.r1,px+Math.floor(h2(x,y,30)*10)+2,py+8,1,6);speck(g,px,py,x,y,[p.r1,p.r3],5,31)}});
  NB.tile('T',{walk:false,under:'.',paint(g,px,py){R(g,'rgba(0,0,0,.25)',px+2,py+12,12,3);R(g,'#5a3a1c',px+6,py+6,4,9);R(g,'#3c2410',px+6,py+6,1,9)},
    top(g,px,py,x,y){const p=pal(),R2=(c,a,b,w,h)=>R(g,c,px+a,py+b,w,h);R2(p.g1,1,-6,14,14);R2(p.g2,2,-8,12,13);R2(p.g3,4,-7,6,4);R2(p.g1,3,3,3,2);if(h2(x,y,40)<.3)R2('#e85868',9,-2,2,2)}});
  NB.tile('_',{walk:true,paint(g,px,py,x,y){const p=pal();R(g,p.f2,px,py,16,16);R(g,p.f1,px,py+7,16,1);R(g,p.f1,px,py+15,16,1);R(g,p.f1,px+(y%2?4:12),py,1,7);R(g,p.f1,px+(y%2?12:4),py+8,1,7);speck(g,px,py,x,y,[p.f3],3,50)}});
  NB.tile('W',{walk:false,paint(g,px,py){const p=pal();R(g,p.r1,px,py,16,16);R(g,p.r2,px,py+2,16,10);R(g,p.r3,px,py+2,16,1)}});
  NB.tile('R',{walk:false,paint(g,px,py,x,y){R(g,'#b89040',px,py,16,16);for(let i=0;i<4;i++)R(g,i%2?'#8a6a28':'#d8b060',px,py+i*4+(x%2),16,1);R(g,'#6a4a18',px+((x*5)%13),py,1,16)}});
  NB.tile('D',{walk:false,under:'R',paint(g,px,py){R(g,'#2a1808',px+3,py+2,10,14);R(g,'#4a2c10',px+4,py+3,8,13);R(g,'#1a0e04',px+5,py+5,6,11)},
    bump(x,y,dx,dy){const d=M.doors&&M.doors[x+','+y];if(!d)return false;if(d.req&&!flag(d.req)){if(!P.bump){P.bump=1;say(d.reqMsg)}return true}sfx('door');loadMap(d.to,d.x,d.y,d.dir);return true}});
  NB.tile('F',{walk:false,paint(g,px,py){R(g,'#4a4a4a',px+2,py+11,12,4);R(g,'#2a2a2a',px+3,py+12,10,2);R(g,'#5a3a1c',px+3,py+9,10,2)},
    anim(c,px,py,f){const t=Math.floor(f/6)%3;R(c,'#f86018',px+5,py+3+t,6,7-t);R(c,'#ffb040',px+6,py+5+(t%2),4,5);R(c,'#fff0a0',px+7,py+7,2,3)},
    act(){savePoint()}});
  NB.tile('C',{walk:false,paint(g,px,py){R(g,'#6a4418',px+2,py+5,12,10);R(g,'#8a5c24',px+2,py+5,12,4);R(g,'#e2c27a',px+2,py+9,12,1);R(g,'#e2c27a',px+7,py+8,2,3);R(g,'#2a1808',px+2,py+14,12,1)},
    act(x,y){openChest(x,y)}});
  NB.tile('c',{walk:false,paint(g,px,py){R(g,'#6a4418',px+2,py+8,12,7);R(g,'#1a0e04',px+3,py+8,10,3);R(g,'#8a5c24',px+2,py+3,12,3);R(g,'#2a1808',px+2,py+14,12,1)},
    act(){say(TL('chestEmpty'))}});
  NB.tile('I',{walk:false,paint(g,px,py){R(g,'#5a3a1c',px+7,py+8,2,7);R(g,'#c89860',px+2,py+2,12,7);R(g,'#5a3a1c',px+2,py+2,12,1);R(g,'#5a3a1c',px+2,py+8,12,1);R(g,'#7a5a30',px+4,py+4,8,1);R(g,'#7a5a30',px+4,py+6,6,1)},
    act(x,y){const s=M.signs&&M.signs[x+','+y];if(typeof s==='function')s();else if(s)say(s)}});
  const block=(g,px,py)=>{R(g,'#8e8e98',px+1,py+1,14,14);R(g,'#b2b2ba',px+1,py+1,14,3);R(g,'#5a5a66',px+1,py+12,14,3);R(g,'#3a3a44',px+1,py+15,14,1);R(g,'#73737e',px+5,py+6,6,4)};
  NB.tile('B',{walk:false,paint:block,bump(x,y,dx,dy){pushBlock(x,y,dx,dy);return true},act(x,y){pullBlock(x,y)}});
  NB.tile('O',{walk:true,paint(g,px,py){R(g,'#3a3a44',px+2,py+2,12,12);R(g,'#5a5a66',px+3,py+3,10,10);R(g,'#e2c27a',px+6,py+6,4,4)}});
  NB.tile('Q',{walk:false,under:'O',paint:block,bump(x,y,dx,dy){pushBlock(x,y,dx,dy);return true}});
  NB.tile('G',{walk:false,paint(g,px,py){for(let i=0;i<4;i++)R(g,'#3a3a44',px+1+i*4,py,2,16);R(g,'#5a5a66',px,py+3,16,2);R(g,'#5a5a66',px,py+11,16,2)},
    bump(){if(!P.bump){P.bump=1;sfx('bad');say(TL('gate'))}return true}});
  NB.tile('L',{walk:false,paint(g,px,py){R(g,'#4a2c10',px+2,py+1,12,15);R(g,'#6a4418',px+3,py+2,10,14);R(g,'#e2c27a',px+7,py+8,2,3)},
    bump(x,y){if(S.keys>0){S.keys--;changeTile(x,y,M.floor,true);sfx('door');persist();say(TL('unlock'))}else if(!P.bump){P.bump=1;sfx('bad');say(TL('locked'))}return true}});
  NB.tile('S',{walk:true,paint(g,px,py){for(let i=0;i<4;i++){R(g,i%2?'#3a3a44':'#5a5a66',px+1,py+i*4,14,4)}R(g,'#14161c',px+1,py+12,14,4)},
    step(x,y){const s=M.stairs&&M.stairs[x+','+y];if(!s)return;if(s.req&&!flag(s.req)){say(s.reqMsg);return}sfx('door');loadMap(s.to,s.x,s.y,s.dir)}});
  NB.tile('k',{walk:true,paint(g,px,py){R(g,'#e2c27a',px+5,py+4,4,4);R(g,'#1a1410',px+6,py+5,2,2);R(g,'#e2c27a',px+7,py+8,2,6);R(g,'#e2c27a',px+9,py+11,2,1);R(g,'#e2c27a',px+9,py+13,2,1)},
    step(x,y){changeTile(x,y,M.floor,true);S.keys++;sfx('pick');persist();say(TL('key'))}});
})();
