/* ============================================================
   Ñampulkafe on Nodnarb · the music of the road of the years and of chapter 1 (src/nammusic.js)
   ============================================================ */
/* Copied character for character from Ñampulkafe (brogers36/nampulkafe, commit 068464d) by a script; the few places
   where a line had to change for Nodnarb are listed at the top of compat.js. No Mapudungun here is new. */
const SONGS=NB.songs,SONGSET={};   // the games' names for the song table and the per-region sets
(function(){
  const j=a=>a.join(' | '),rep=(s,n)=>Array(n).fill(s).join(' | '),S=o=>mkSong(o);
  /* the papay's song: 16 bars of six, E minor pentatonic with one low turn */
  const UL=['E5 - G5 A5 - B5','A5 - G5 E5 - -','D5 - E5 G5 - A5','B5 - - - - -','D6 - B5 A5 - G5','A5 - B5 G5 - E5','D5 - E5 G5 - D5','E5 - - - - -',
            'B5 - B5 D6 - E6','D6 - B5 A5 - -','G5 - A5 B5 - A5','G5 - E5 D5 - -','E5 - G5 A5 - B5','D6 - B5 A5 - G5','E5 - D5 E5 - G5','E5 - - - - .'];
  const V2=['B4 - E5 E5 - G5','E5 - D5 B4 - -','A4 - B4 D5 - E5','G5 - - - - -','B5 - G5 E5 - D5','E5 - G5 D5 - B4','A4 - B4 D5 - A4','B4 - - - - -',
            'G5 - G5 B5 - B5','B5 - G5 E5 - -','D5 - E5 G5 - E5','D5 - B4 A4 - -','B4 - E5 E5 - G5','B5 - G5 E5 - D5','B4 - A4 B4 - D5','B4 - - - - .'];
  const R=['E','A','G','E','B','A','D','E','E','G','C','D','E','B','D','E'],TH={E:['E3','B3','G4'],A:['A2','E3','C4'],G:['G2','D3','B3'],B:['B2','F#3','D4'],D:['D3','A3','F#4'],C:['C3','G3','E4']};
  const low=k=>TH[k][0]+' - - '+TH[k][1]+' - -',arp=k=>TH[k].concat([TH[k][1]]).slice(0,3).join(' ')+' '+TH[k][2]+' '+TH[k][1]+' '+TH[k][2];
  SONGS.nmUl=S({bpm:88,loop:1,ch:[{w:'triangle',v:.62,t:j(UL)},{w:'sine',v:.10,t:j(UL).replace(/([A-G]#?)(\d)/g,(m,a,b)=>a+(+b+1))},{w:'triangle',v:.2,t:j(R.map(k=>TH[k][0]+' - - - - -'))},{d:1,v:.16,t:'u . . . . .'}]});
  SONGS.nmLof=S({bpm:112,loop:1,ch:[{w:'square',v:.1,t:j(UL)},{w:'triangle',v:.26,t:j(V2)},{w:'triangle',v:.42,t:j(R.map(low))},{w:'square',v:.03,t:j(R.map(arp))},{d:1,v:.42,t:'K . u K . u'},{d:1,v:.34,t:'. . . j . .'},{d:1,v:.4,t:rep('. . . . . .',7)+' | . . . p . p'}]});
  const hole=['E5 - - - - -','. . . . . .','. . . . . .','. . . . . .','D6 - - . . .','. . . . . .','. . . . . .','E4 - - - - -','B4 - - - - -','. . . . . .','. . . . . .','. . . . . .','E5 - G5 - - -','. . . . . .','. . . . . .','. . . . . .'];
  SONGS.nmLofG=S({bpm:72,loop:1,ch:[{w:'triangle',v:.34,t:j(hole)},{w:'triangle',v:.36,t:j(R.map(k=>TH[k][0]+' - - - - -'))},{w:'square',v:.026,t:j(R.map((k,i)=>i%4===3?'. . . . . .':arp(k)))},{d:1,v:.14,t:rep('. . . . . .',3)+' | u . . . . .'}]});
  /* the road of the years: fives */
  const h5=['E5 - - G5 -','A5 - - - -','G5 - - E5 -','B4 - - - -','D5 - - E5 -','G5 - - - -','A5 - G5 E5 -','E5 - - - -','B5 - - A5 -','G5 - - - -','A5 - - B5 -','D6 - - - -','B5 - - A5 -','E5 - - - -','D5 - - B4 -','E5 - - - .'];
  const hr=['E','E','C','C','G','G','D','D','E','C','A','B','C','A','D','E'];
  const h=k=>({E:'E4 B4 G4 F#5 B4',C:'C4 G4 E4 F#5 B4',G:'G3 D4 B4 A4 F#5',D:'D4 A4 F#4 E5 A4',A:'A3 E4 B4 C5 E5',B:'B3 F#4 D4 A4 E5'})[k];
  SONGS.nmHub=S({bpm:74,loop:1,ch:[{w:'sine',v:.34,t:j(h5)},{w:'triangle',v:.17,t:j(hr.map(h))},{w:'triangle',v:.4,t:j(hr.map(k=>k+(k==='C'||k==='D'||k==='E'?'3':'2')+' - - - -'))},{w:'sine',v:.05,t:j(['. . . B6 -','. . . . .','. F#6 - . .','. . . . .'])},{d:1,v:.14,t:rep('. . . . .',3)+' | . . . j .'}]});
  /* the snow outside */
  const pi=['F#5 - - - D5 - E5 -','F#5 - A5 - F#5 - - -','E5 - - - D5 - B4 -','C#5 - - - - - - -','D5 - - - E5 - F#5 -','A5 - B5 - A5 - F#5 -','E5 - F#5 - D5 - C#5 -','B4 - - - - - - -',
            'B5 - - - A5 - F#5 -','A5 - - - E5 - - -','G5 - - - F#5 - D5 -','E5 - - - - - . .','D5 - E5 - F#5 - A5 -','G5 - F#5 - E5 - D5 -','C#5 - - - F#4 - A#4 -','B4 - - - - - . .'];
  const pb=['B2','D3','G2','F#2','B2','D3','E2','B2','G2','A2','E2','A2','B2','G2','F#2','B2'];
  const chd={B:'F#4 B4 D5 B4',D:'F#4 A4 D5 A4',G:'G4 B4 D5 B4',F:'F#4 A#4 C#5 A#4',E:'G4 B4 E5 B4',A:'E4 A4 C#5 A4'};
  SONGS.nmPire=S({bpm:92,loop:1,ch:[{w:'triangle',v:.5,t:j(pi)},{w:'square',v:.032,t:j(pb.map(n=>{const c=chd[n[0]];return c+' '+c}))},{w:'triangle',v:.4,t:j(pb.map(n=>n+' - - - '+n+' - . '+n))},{w:'trut',v:.04,t:j([rep('. . . . . . . .',7),'B3 - - - F#4 - - -',rep('. . . . . . . .',3),'A3 - - - E4 - - -',rep('. . . . . . . .',3),'B3 - - - - - - -'])},{d:1,v:.34,t:'K . . u K . u .'},{d:1,v:.16,t:'. . h . . . h h'}]});
  /* the cave: sevens */
  const ic=['E6 . B5 . G5 . .','. . F6 . . B5 .','E6 . . C6 . . .','. A5 . . D#6 . .','E6 . B5 . G5 . .','. F6 . . E6 . .','. . C6 . B5 . .','. . . . . . .'];
  SONGS.nmLolo=S({bpm:80,loop:1,ch:[{w:'sine',v:.2,t:j(ic)},{w:'triangle',v:.1,t:j(['. . . '+'E6 . B5 .','. . . . . F6 .'].concat(ic.slice(2,8).map(b=>'. . '+b.split(' ').slice(0,5).join(' '))))},{w:'triangle',v:.5,t:j(['E2 - - - - - -','F2 - - - - - -','C2 - - - - - -','B1 - - - - - -','E2 - - - - - -','F2 - - - - - -','A2 - - - - - -','B1 - - - - - -'])},{w:'sine',v:.17,t:j([rep('. . . . . . .',2),'E4 - - G4 - - -',rep('. . . . . . .',3),'E4 - - G4 - - -','. . . . . . .'])},{d:1,v:.26,t:j(['K . . . . u .','. . . . . . .','K . . u . . .','. . . . . u u'])}]});
  /* the ordinary fight: sevens, 2+2+3 */
  const bl=['B5 - F#5 - D5 E5 F#5','A5 - F#5 - E5 - D5','G5 - D5 - B4 C#5 D5','F#5 - E5 - C#5 - -','B5 - F#5 - D5 E5 F#5','D6 - B5 - A5 - F#5','G5 - B5 - A5 G5 E5','F#5 - A#5 - C#6 - -',
            'D6 - D6 C#6 B5 - A5','B5 - F#5 - F#5 - -','G5 - G5 A5 B5 - G5','A5 - E5 - E5 - -','B5 - A5 - F#5 E5 D5','E5 - F#5 - G5 - B5','A#5 - F#5 - C#5 - A#4','B4 - B5 - B5 . .'];
  const br=['B2','D3','G2','F#2','B2','D3','E2','F#2','G2','B2','E2','A2','B2','E2','F#2','B2'];
  const up=n=>n.replace(/\d/,d=>+d+1);
  SONGS.nmBattle=S({bpm:166,loop:1,ch:[{w:'square',v:.105,t:j(bl)},{w:'triangle',v:.5,t:j(br.map(n=>n+' '+up(n)+' '+n+' '+up(n)+' '+n+' '+n+' '+up(n)))},{w:'square',v:.03,t:j(br.map(n=>{const c=chd[n[0]].split(' ');return c.concat(c).slice(0,7).join(' ')}))},{w:'trut',v:.06,t:j(br.map((n,i)=>i%4===0?up(n)+' - - - - - -':'. . . . . . .'))},{d:1,v:.5,t:j([rep('K . u . K u u',3),'K . u . K K K'])},{d:1,v:.42,t:'k . s . k . s'},{d:1,v:.3,t:rep('. . . . . . .',7)+' | . . . . p . p'}]});
  /* the minibosses: the bell on every bar */
  const ml=['C5 - - - Eb5 - D5 -','C5 - G4 - Ab4 - - -','F4 - Ab4 - C5 - Eb5 -','D5 - - - B4 - - -','C5 - - - G5 - F5 -','Eb5 - D5 - C5 - Ab4 -','G4 - Ab4 - B4 - D5 -','C5 - - - - - . .'];
  const mb=['C2','Ab1','F2','G1','C2','Ab1','G1','C2'];
  SONGS.nmMini=S({bpm:132,loop:1,ch:[{w:'square',v:.105,t:j(ml)},{w:'sawtooth',v:.065,t:j(mb.map(n=>[n,n,'.',n,n,'.',n,up(n)].join(' ')))},{w:'triangle',v:.42,t:j(mb.map(n=>up(n)+' - - - '+up(n)+' - - -'))},{w:'sine',v:.2,t:'G5 - - - - - - -'},{w:'sine',v:.1,t:'Db7 - - - - . . .'},{w:'triangle',v:.09,t:'Bb6 - - . . . . .'},{d:1,v:.56,t:j([rep('K . . u K . u .',3),'K . K . K u K u'])},{d:1,v:.3,t:'. . . . s . . .'}]});
  /* the oath */
  const ob=['E2','E2','F2','E2','D2','E2','F2','B1','E2','G2','F2','E2','A1','C2','F2','B1'];
  const oh=['E4 - - - - - D4 -','C4 - - - D4 - - -','F4 - - - E4 - C4 -','B3 - - - - - - -','A3 - - - C4 - E4 -','D4 - - - C4 - E4 -','F4 - - - E4 - F4 -','B3 - - - F#4 - - -','E4 - - - - - D4 -','G4 - - - F4 - E4 -','F4 - - - - - C4 -','E4 - - - - - - -','A3 - - - E4 - - -','C4 - - - G4 - - -','F4 - - - E4 - D4 -','B3 - - - - - - -'];
  const ol=['E5 F5 E5 - B4 - E5 -','G5 - F5 E5 F5 - E5 -','F5 G5 A5 - F5 - C5 -','E5 - - - . . . .','D5 E5 F5 - A5 - F5 -','E5 - G5 - B5 - G5 -','A5 - F5 - C6 - A5 -','B5 - - - F#5 - D#5 -','E5 F5 E5 - B5 - A5 -','B5 - G5 - D5 - G5 -','A5 G5 F5 - A5 - C6 -','B5 - - - E5 - - -','C6 - B5 - A5 - E5 -','G5 - E5 - C5 - E5 -','F5 - A5 - C6 - F6 -','D#6 - B5 - F#5 - D#5 -'];
  const kd=j([rep('K . u K u . K u',3),'K u K u K K u u']),ks=j([rep('k . . k s . k .',3),'k k s . s k s s']);
  const base=()=>[{w:'sawtooth',v:.06,dist:1,t:j(ob.map(n=>[n,n,up(n),n,n,up(n),n,n].join(' ')))},{w:'triangle',v:.44,t:j(ob.map(n=>up(n)+' - - - '+up(n)+' - - -'))},{d:1,v:.55,t:kd},{d:1,v:.5,t:ks},{d:1,v:.16,t:'h . h h h . h .'}];
  SONGS.nmOath=S({bpm:164,loop:1,ch:[{w:'square',v:.095,t:j(ol)},{w:'trut',v:.085,t:j(oh)}].concat(base())});
  /* the tune in fours, over the fight */
  const t4=UL.map(b=>{const q=b.split(' ');return [q[0],'-',q[1]==='-'?'-':q[1],q[2],q[3],'-','-',q[5]].map((x,i)=>x).join(' ')});
  const o2=['E2','A2','G2','E2','B1','A2','D2','E2','E2','G2','C2','D2','E2','B1','D2','E2'];
  const b2=base();b2[0].t=j(o2.map(n=>[n,n,up(n),n,n,up(n),n,n].join(' ')));b2[1].t=j(o2.map(n=>up(n)+' - - - '+up(n)+' - - -'));
  SONGS.nmOath2=S({bpm:170,loop:1,ch:[{w:'square',v:.115,t:j(t4)},{w:'triangle',v:.3,t:j(t4)},{w:'square',v:.032,t:j(R.map(k=>{const a=TH[k];return [a[1],a[2],a[1],a[2],a[1],a[2],a[1],a[2]].map(up).join(' ')}))},{w:'trut',v:.06,t:j(R.map((k,i)=>i%2?'. . . . . . . .':up(TH[k][0])+' - - - - - - -'))}].concat(b2,[{d:1,v:.34,t:'j . . . j . . .'}])});
  SONGSET.nm1=Object.assign({},SONGSET.nm1||{},{battle:'nmBattle',boss:'nmOath'});SONGSET.nmhub=Object.assign({},SONGSET.nmhub||{},{battle:'nmBattle',boss:'nmOath'});
  if(typeof MAPS!=='undefined'&&MAPS.nm_rupu)MAPS.nm_rupu.song='nmHub';
})();
