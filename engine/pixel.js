/* ============================================================
   NODNARB · pixel helpers
   The small drawing tools the games' art is made with (from src/retro.js and src/mapstate.js): pixel ellipses,
   a one-pixel outline, three-tone cel shading, value noise, and ramps dithered on a 4x4 Bayer grid.
   ============================================================ */
const hexRGB=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const PCACHE={},CCACHE={};
function R(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function ell(c,cx,cy,rx,ry,col){if(rx<=0||ry<=0)return;c.fillStyle=col;for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++){const dy=(y+.5-cy)/ry;if(Math.abs(dy)>1)continue;const hw=rx*Math.sqrt(1-dy*dy);const x0=Math.round(cx-hw),x1=Math.round(cx+hw);if(x1>x0)c.fillRect(x0,y,x1-x0,1)}}
function outline(cvs,col){const x=cvs.getContext('2d'),w=cvs.width,h=cvs.height,d=x.getImageData(0,0,w,h),a=d.data,o=new Uint8ClampedArray(a);const [r,g,b]=hexRGB(col);
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=(y*w+X)*4;if(a[i+3]>40)continue;
    if((X+1<w&&a[i+7]>200)||(X>0&&a[i-1]>200)||(y+1<h&&a[i+w*4+3]>200)||(y>0&&a[i-w*4+3]>200)){o[i]=r;o[i+1]=g;o[i+2]=b;o[i+3]=255}}
  d.data.set(o);x.putImageData(d,0,0);return cvs}
function mirror(src){const [c,x]=mk(src.width,src.height);x.translate(src.width,0);x.scale(-1,1);x.drawImage(src,0,0);return c}
/* cel shading: three flat tones (highlight / base / shadow), light from the top-left */
function cel(cvs,str){
  const x=cvs.getContext('2d'),w=cvs.width,h=cvs.height,d=x.getImageData(0,0,w,h),a=d.data,o=new Uint8ClampedArray(a);
  const op=(X,Y)=>X>=0&&Y>=0&&X<w&&Y<h&&a[(Y*w+X)*4+3]>128;let minY=h,maxY=0;
  for(let y=0;y<h;y++)for(let X=0;X<w;X++)if(a[(y*w+X)*4+3]>128){if(y<minY)minY=y;if(y>maxY)maxY=y}
  const span=Math.max(1,maxY-minY),k=Math.max(1,Math.round(w/24));
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=(y*w+X)*4;if(a[i+3]<=128)continue;
    let l=(.4-(y-minY)/span)*.5;if(!op(X-k,y-k))l+=.5;if(!op(X+k,y+k)||!op(X+2*k,y+2*k))l-=.5;l*=str||1;
    if(l>.25)for(let c=0;c<3;c++)o[i+c]=a[i+c]+(255-a[i+c])*.3;
    else if(l<-.2){o[i]=a[i]*.68;o[i+1]=a[i+1]*.68;o[i+2]=Math.min(255,a[i+2]*.78)}}
  d.data.set(o);x.putImageData(d,0,0);return cvs}
const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function ctShade(hex,t){const [r,g,b]=hexRGB(hex);const f=v=>Math.max(0,Math.min(255,Math.round(t<0?v*(1+t):v+(255-v)*t)));return 'rgb('+f(r)+','+f(g)+','+f(b)+')'}
function vnoise(x,y,s,k){const gx=Math.floor(x/s),gy=Math.floor(y/s),fx=x/s-gx,fy=y/s-gy,a=h2(gx,gy,k),b=h2(gx+1,gy,k),c=h2(gx,gy+1,k),d=h2(gx+1,gy+1,k),u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
const GFN=v=>Math.floor(v);
function ditherRamp(ramp,n,gx,gy){const t=Math.max(0,Math.min(.999,n))*(ramp.length-1),i=Math.floor(t),f=t-i;return ramp[Math.min(ramp.length-1,f>(BAYER[GFN(gy)&3][GFN(gx)&3]+.5)/16?i+1:i)]}
