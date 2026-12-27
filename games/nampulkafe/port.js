/* ============================================================
   Ñampulkafe on Nodnarb · what the game does by replacing its engine's functions, done the engine's way
   (src/nampro.js wraps interact, tryMove, drawMainMarks and loadMap; here the same things are map data and hooks)
   ============================================================ */
/* the five rings of the road of the years: things with their own drawing; walking into one, or speaking to it, asks */
NB.maps.nm_rupu.things=NM_RING.map((r,i)=>({x:r[0],y:r[1],draw:(c,px,py)=>nmDrawRing(c,px+8,py+6,i),touch:()=>nmRing(i),act:()=>nmRing(i)}));
/* the road of the years is not of any colour: a violet cast over the grey (nmTint) */
NB.maps.nm_rupu.filter='sepia(.5) hue-rotate(215deg) saturate(1.6) brightness(.95)';
/* the lof is silent until the songs come back (the game's loadMap wrapper) */
NB.on('mapLoaded',id=>{if(id==='n1_lof'||/^n1_ruka/.test(id)){const s=flag('nm_c1_boss')?'nmLof':'nmLofG';if(M.song!==s){M.song=s;playSong(s)}}});
