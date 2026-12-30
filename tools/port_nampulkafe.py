#!/usr/bin/env python3
"""Nodnarb: copy Ñampulkafe's prologue and chapter 1 out of the game's source into the pack games/nampulkafe.
   python3 tools/port_nampulkafe.py /path/to/nampulkafe/src
Writes story.js, caves.js, maps.js, foedata.js, songs.js, worlddata.js, world.js, kachilla.js and kim.js. Every story function, map definition, floor plan and song
is copied character for character; nothing is retyped. The other files of the pack (game.js, compat.js, port.js,
foes.js) are written by hand for Nodnarb and are not touched. The game's repository is only read."""
import re,json,os,subprocess,sys
if len(sys.argv)<2:raise SystemExit(__doc__)
SRC=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'games','nampulkafe')
rd=lambda f:open(os.path.join(SRC,f),encoding='utf-8').read()
def grab(s,i,kind):
    """the balanced piece of JavaScript that starts at s[i]: kind 'fn'/'block' ends at the } that closes it, 'call' at the )"""
    close='}' if kind in('fn','block') else ']' if kind=='list' else ')';d=0;j=i;n=len(s)
    while j<n:
        c=s[j]
        if c in '\'"`':
            q=c;j+=1
            while s[j]!=q:
                j+=2 if s[j]=='\\' else 1
        elif c=='/' and s[j+1]=='*':j=s.index('*/',j)+1
        elif c=='/' and s[j+1]=='/' and s[j-1]!=':':j=s.index('\n',j)
        elif c in '([{':d+=1
        elif c in ')]}':
            d-=1
            if d==0 and c==close:
                j+=1
                if s[j:j+1]==';':j+=1
                return s[i:j]
        j+=1
    raise SystemExit('unbalanced at %d'%i)
def at(s,marker,kind):
    i=s.index(marker);assert s.count(marker)==1 or kind=='fn',marker
    return grab(s,i,kind)
def fn(s,name):
    m=re.search(r'^function '+name+r'\(',s,re.M);assert m,name;return grab(s,m.start(),'fn')
def lines(s,a,b):
    i=s.index(a);j=s.index(b,i);return s[i:j].rstrip()
pro=rd('nampro.js');ch1=rd('namch1.js');d24=rd('namd24.js');ml=rd('maplogic.js');sc=rd('scripts.js');mus=rd('nammusic.js')
commit=subprocess.run(['git','rev-parse','--short','HEAD'],cwd=SRC,capture_output=True,text=True).stdout.strip()
HEAD='/* Copied character for character from Ñampulkafe (brogers36/nampulkafe, commit %s) by a script; the few places\n   where a line had to change for Nodnarb are listed at the top of compat.js. No Mapudungun here is new. */\n'%commit

# ---------------- story.js ----------------
S=[]
S.append('/* ============================================================\n   Ñampulkafe on Nodnarb · the story: the frame of the game, the prologue and chapter 1 (Kiñe lof, pire mew)\n   From src/nampro.js, src/namch1.js, src/namd24.js and src/maplogic.js.\n   ============================================================ */\n'+HEAD)
S.append('/* ---- nampro.js: the oaths ---- */\n'+lines(pro,'const NM_OATHS=[','\n/* ---------- a new game starts'))
op=fn(pro,'nmOpening')
pre="$('title').style.display='none';mode='map';loadMap('nm_rupu',4,7,true);P.dir='right';S.save={map:'nm_rupu',x:4,y:7};persist();"
assert pre in op;op=op.replace(pre,"P.dir='right';S.save={map:'nm_rupu',x:4,y:7};persist();")
S.append('/* ---- nampro.js: the opening ---- */\n'+op+'\n'+fn(pro,'nmWake'))
S.append('/* ---- namd24.js: the dog may be given another name; the texts follow it ---- */\n'+lines(d24,"const DOGK='Kallfütrewa'",'\n{const _s=say'if '\n{const _s=say' in d24 else '\nconst dogLines'))
S.append('/* ---- nampro.js: the road of the years ---- */\n'+fn(pro,'nmDogMeet')+'\n'+fn(pro,'nmRingState')+'\n'+fn(pro,'nmRing')+'\n'+fn(pro,'nmDrawRing'))
dt=fn(pro,'nmDogTalk')
S.append(dt+'\n'+fn(pro,'nmGainHalf'))
S.append('/* ---- maplogic.js: a piece of piwke ---- */\n'+fn(ml,'gainPiwke'))
S.append('/* ---- nampro.js: the tasks and the guide of this game ---- */\nconst NM_TASKS=[];   // each chapter pushes a function F=>[ [title, done, es, en], ... ]\nconst NM_GUIDE=[];   // each chapter pushes a function F=>target or null')
q1=re.search(r"^  if\(!F\.nm_dog\)Q\(.*$",pro,re.M).group(0);q2=re.search(r"^  if\(F\.nm_dog\)Q\('Juramentos.*$",pro,re.M).group(0)
S.append("NB.addQuestSource(F=>{const out=[],Q=(t,done,es,en)=>out.push({t,done:!!done,es,en});\n"+q1+"\n  for(const f of NM_TASKS)for(const t of f(F))Q.apply(null,t);\n"+q2+"\n  return out});")
g1=re.search(r"^  if\(!F\.nm_dog\)return\{map:'nm_rupu'.*$",pro,re.M).group(0)
S.append("function guideTarget(){const F=S.flags;\n"+g1+"\n  for(const f of NM_GUIDE){const g=f(F);if(g!==undefined)return g}\n  return null}")
S.append('/* ---- namch1.js: chapter 1 ---- */\n'+re.search(r"^const NMO1=.*$",ch1,re.M).group(0)+'\n'+re.search(r"^const NM1_NOTYET=.*$",ch1,re.M).group(0))
S.append(fn(ch1,'nmC1Arrive'))
S.append('/* the ring back to the road of the years, at the west end of the slope */\n'+at(ch1,'{const _ed=edge;','block'))
for f in ['n1Lonko','n1Pewenray','n1Rayen','n1Son','n1Papay','n1Kids','n1Weaver','n1Kona','n1Cook','n1BossWon','n1Final']:S.append(fn(ch1,f))
S.append('/* ---- namch1.js: the task list and the guide ---- */\n'+at(ch1,'NM_TASKS.push(','call'))
i=ch1.index('NM_GUIDE.push(');g_a=grab(ch1,i,'call');j=ch1.index('NM_GUIDE.push(',i+10);g_b=grab(ch1,j,'call');S.append(g_a+'\n'+g_b)
open(os.path.join(OUT,'story.js'),'w',encoding='utf-8').write('\n'.join(S)+'\n')

# ---------------- maps.js ----------------
M=['/* ============================================================\n   Ñampulkafe on Nodnarb · the maps of the prologue and of chapter 1, in the game\'s own format\n   (kyMap, read by compat.js). From src/nampro.js, src/namch1.js and src/namrows.js.\n   ============================================================ */\n'+HEAD]
M.append(lines(pro,'KYROWS.nm_rupu=[','\nfunction nmDogMeet'))
rows=rd('namrows.js');i=rows.index('Object.assign(KYROWS,')+len('Object.assign(KYROWS,');R=json.JSONDecoder().raw_decode(rows[i:])[0]
ids=['n1_winkul','n1_lof','n1_ruka1','n1_ruka2','n1_ruka3','n1_kura','n1_lolo1','n1_lolo2','n1_den']
M.append('/* ---- namrows.js ---- */\n'+'\n'.join('KYROWS.%s=[\n%s];'%(k,',\n'.join("  '%s'"%r for r in R[k])) for k in ids))
M.append('/* ---- namch1.js ---- */\n'+re.search(r"^const NM1OUT=.*$",ch1,re.M).group(0)+'\n'+re.search(r"^const NM1D=.*$",ch1,re.M).group(0))
for k in ids:
    t=at(ch1,"kyMap('%s',"%k,'call');t=t.replace('MAPS.l_ruka1','KY_RUKA');M.append(t)
cd=rd('namcavedata.js');m=re.search(r'NMC_SPEC\s*=\s*',cd);SP=json.JSONDecoder().raw_decode(cd[m.end():])[0]
M.append('/* ---- namcavedata.js: the plans of the floors of Pire lolo, of the cellars under the school, of the terminal, of the wardrobe, of the cave of the wind, of the shaft of the messages, of the archive, of the engine and of the drowned streets (the game makes them with tools/nam_floors.py) ---- */\nconst NMC_SPEC='+json.dumps({k:SP[k] for k in ['n1_lolo1','n1_lolo2','ki_d1','ki_d2','nc_t1','nc_t2','tk_d1','tk_d2','pu_d1','pu_d2','tm_d1','tm_d2','fu_d1','fu_d2','co_d1','co_d2','vi_d1','vi_d2']},ensure_ascii=False).replace('"], "','"],\n "').replace('", "','",\n  "')+';')
M.append('/* ---- namch1.js: the floors are built, and the den takes its shape ---- */\n'+'\n'.join(re.search(p_,ch1,re.M).group(0) for p_ in [r"^for\(const id of \['n1_lolo1','n1_lolo2'\]\)kcBuild.*$",r"^MAPS\.n1_den\.kc=.*$",r"^MAPS\.n1_den\.rows=.*$"]))
_mr=rd('maprows.js');_MR=json.JSONDecoder().raw_decode(_mr[_mr.index('MAPROWS=')+8:])[0]
M.append('/* ---- maprows.js: the rows of the lof where the first game began (the end comes home to it) ---- */\nMAPS.lof={rows:[\n%s]};'%',\n'.join("  '%s'"%r for r in _MR['lof']))
open(os.path.join(OUT,'maps.js'),'w',encoding='utf-8').write('\n'.join(M)+'\n')

# ---------------- songs.js ----------------
i=mus.index('(function(){');j=mus.index('\n})();',i)+len('\n})();')
open(os.path.join(OUT,'songs.js'),'w',encoding='utf-8').write('/* ============================================================\n   Ñampulkafe on Nodnarb · the music of the road of the years and of chapter 1 (src/nammusic.js)\n   ============================================================ */\n'+HEAD+mus[i:j]+'\n')


# ---------------- caves.js ----------------
kc=rd('kuycaves.js');ui=rd('ui.js');ks=rd('kuystage.js')
C=['/* ============================================================\n   Ñampulkafe on Nodnarb · the floors of the caves, as the games build them (src/kuycaves.js), and what goes with them\n   The games\' cave file whole: the builder, and all eight kinds of puzzle with what they say and how they are drawn.\n   port.js gives each of its tiles (the table TILEX) to the engine. Ice is the engine\'s own tile.\n   ============================================================ */\n'+HEAD]
C.append('/* ---- ui.js ---- */\n'+re.search(r"^const PRAISE=.*$",ui,re.M).group(0)+'\n'+re.search(r"^let praiseI=.*$",ui,re.M).group(0))
C.append('/* ---- kuycaves.js: the whole file from its first line of code (the Kuyfi caves it would build are not in this pack, and it\n   skips them by itself) ---- */\n'+kc[kc.index('const KC_CH='):].rstrip())
C.append('/* ---- kuycavepaint.js: a painted floor tile, mirrored into a square that repeats without a seam (the deck of the flying city uses it) ---- */\n'+fn(rd('kuycavepaint.js'),'kcaSuper'))
sc=rd('scripts.js')
C.append('/* ---- scripts.js: the stones that are lit in order, and the carved door they open ---- */\n'+re.search(r"^let PZ=.*$",sc,re.M).group(0)+'\n'+'\n'.join(fn(sc,f) for f in ['pzSolved','pzOpen','pzTouch']))
nmv=rd('nammove.js')
C.append('/* ---- nammove.js: the skins of this game\'s own floors ---- */\n'+re.search(r"^KC_SKIN\.term=.*$",nmv,re.M).group(0)+'\nKC_SKIN.pire=KC_SKIN.ifun;')
C.append('/* ---- scripts.js: a konew door ---- */\n'+fn(rd('scripts.js'),'konew'))
C.append('/* ---- kuystage.js: mürke, and the chest that holds it ---- */\nconst KY_MURKE='+re.search(r"^ITEMS\.murke=(\{.*?\});",ks,re.M).group(1)+';\nfunction kyMurkeChest(){S.items.murke=(S.items.murke||0)+2;S.gold+=25;persist();sfx(\'pick\');return '+at(ks,"say([L('','Mürke','Dos bolsitas",'call')+'}')
mv=rd('nammove.js')
C.append('/* ---- nammove.js: the terminal\'s floor: its things for rocks, its stops and its boarding gates ---- */\n'+re.search(r"^KCA_ROCK\.pire=.*$",mv,re.M).group(0)+'\n'+at(mv,"{const _t=TILEX['τ'].draw",'block'))
C.append("/* ---- not from the game: the floor one slides on is the engine's tile here; this gives the chapters that dress it (src/nampue.js) something to wrap ---- */\nTILEX['i']={draw(){}};")
open(os.path.join(OUT,'caves.js'),'w',encoding='utf-8').write('\n'.join(C)+'\n')

# ---------------- foedata.js ----------------
STR=r"'((?:[^'\\]|\\.)*)'"
L=ch1.split('\n')
def strs(*keys):
    out=[]
    for k in keys:
        l=[x for x in L if k in x];assert len(l)==1,k
        out+=[m.group(0) for m in re.finditer(STR,l[0]) if len(m.group(1))>14]
    return out
FW={'n1kam':strs("if(t==='n1kam')"),'n1thi':strs("if(t==='n1thi')","if(e.nk%4===0&&e.hp<e.max){const h=Math.min(7"),
    'open':strs("if(t==='n1oat'&&e.hp>0&&e.hp<=e.max*.5)"),'n1oat2':strs("if(t==='n1oat2'){if(e.nk%4===0)","if(e.nk%3===1&&(S.sp||0)<SPMAX){S.sp=(S.sp||0)+1;fx.push('Un canto pasa"),
    'n1oat':strs("if(e.nk%3===0){if((S.sp||0)>0)S.sp--;hitP(e,1.15","if(e.nk%5===0&&e.hp<e.max){const h=Math.min(10")}
F=['/* ============================================================\n   Ñampulkafe on Nodnarb · the words of the cave\'s three fights (src/namch1.js), for foes.js\n   ============================================================ */\n'+HEAD]
F.append('/* what the two guardians and the oath say as they act, in the order the game has them (es, en, es, en...) */\nconst NM_FW={\n'+',\n'.join("  %s:[%s]"%(k,',\n    '.join(v)) for k,v in FW.items())+'};')
F.append('/* the words in the cage come back */\nconst NM_CAGE='+at(ch1,"N('La jaula se abre al caer",'call')+';')
F.append('/* the oath\'s question is the oath itself (the game\'s kyBossQ) */\nconst NM_OATHQ='+at(ch1,"[{q:{m:'___',es:'Pewenray juró",'list')+';')
F.append(fn(ch1,'nmToll'))
open(os.path.join(OUT,'foedata.js'),'w',encoding='utf-8').write('\n'.join(F)+'\n')

# ---------------- the open world ----------------
open(os.path.join(OUT,'worlddata.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · the three maps of the open world, its zones and its places (src/namworldrows.js, as it is;\n   the game makes it with tools/nam_world.py) */\n'+rd('namworldrows.js'))
nw=rd('namworld.js');ms=rd('mapstate.js');ub=rd('urban.js')
a_='/* ---------- building it: no picture of the whole map';b_='/* ---------- the light of each time ---------- */'
i=nw.index(a_);j=nw.index(b_)
W=['/* ============================================================\n   Ñampulkafe on Nodnarb · the open world (src/namworld.js)\n   The whole file, as it is, except its own renderer (the part from "building it" to "the light of each time": the\n   ground painted in squares, the trees and houses of each zone and time), which is the engine\'s work here: port.js\n   says the same things to Nodnarb as zones. The places where this file wraps one of the game\'s functions wrap the\n   stand-ins that compat.js gives them.\n   ============================================================ */\n'+HEAD]
W.append('/* ---- mapstate.js: the palettes of the south, the pampa and the salt flat ---- */\nObject.assign(PALS,{'+',\n  '.join(re.search(k+r":\{[^}]*\}",ms).group(0) for k in ['williche','puelmapu','salar','nagche','stgo','metro','deptoin'])+'});')
W.append('/* ---- urban.js: the houses and lamps of the cities ---- */\n'+re.search(r"^const UPAL=.*?\};",ub,re.M|re.S).group(0)+'\nconst UCACHE={};\n'+fn(ub,'shade')+'\n'+(fn(ub,'facadeShade')+'\n' if re.search(r'^function facadeShade',ub,re.M) else '')+fn(ub,'buildingCanvas')+'\n'+fn(ub,'lampCanvas'))
W.append('/* ---- urban.js: what stands in a street (bench, parked cars, bus shelter) ---- */\n'+'\n'.join(fn(ub,f) for f in ['benchCanvas','railCanvas','vehicleCanvas','shelterCanvas']))
mv=rd('nammove.js')
W.append('/* ---- nammove.js: the painted town (the houses and shops are pictures, found in art/town by compat.js) ---- */\n'+at(mv,'{const _b=buildingCanvas;','block'))
W.append('/* ---- state.js: kofke ---- */\nconst KY_KOFKE='+re.search(r"kofke:(\{[^}]*\})",rd('state.js')).group(1)+';')
W.append('/* ---- namworld.js ---- */\n'+nw[nw.index('const NWE='):i].rstrip()+'\n\n'+nw[j:].rstrip())
open(os.path.join(OUT,'world.js'),'w',encoding='utf-8').write('\n'.join(W)+'\n')

# ---------------- chapter 2: Kachilla lelfün ----------------
open(os.path.join(OUT,'kachilla.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · Kachilla lelfün, the first half of Nütramkalayay (src/namkach.js, the whole file as it is) */\n'+HEAD+rd('namkach.js'))

# ---------------- the last battle through time: the falls between the pages ----------------
_eb=rd('namepicb.js');_i=_eb.index('{const _ff=fnFight;fnFight=function(){');_j=_eb.index('\n{const _fl=fnLast',_i)
open(os.path.join(OUT,'epic.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · the last battle through time, its first layer: the fall before every page.\n   src/kuyvortex.js (the stream of time and the tumbling, from Kuyfi Mapu), src/namepic.js and src/namepmus.js, each whole as it is; and from\n   src/namepicb.js only the piece that puts the fall before each page. The rest of namepicb.js (the summons, the calls, Kom) is not ported */\n'+HEAD
  +'/* ---- kuyvortex.js ---- */\n'+rd('kuyvortex.js')+'\n/* ---- namepic.js ---- */\n'+rd('namepic.js')+'\n/* ---- namepmus.js ---- */\n'+rd('namepmus.js')
  +'\n/* the pack\'s line: the pages as src/namfin.js starts them, for the place the chase would have gone through (compat.js chEnter) */\nKYFF0=fnFight;\n/* ---- namepicb.js: the pages, now with the fall before each ---- */\n'+_eb[_i:_j]+'\n')

# ---------------- the end: the kimün chillka, the five readings, the way home ----------------
open(os.path.join(OUT,'fin.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · the end (src/namfin.js, the whole file as it is) */\n'+HEAD+rd('namfin.js'))

# ---------------- the tenth half: Viña over the water, very far ahead ----------------
open(os.path.join(OUT,'vi.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · Viña over the water, the second half of Tukulpalayay (src/namvi.js, the whole file as it is) */\n'+HEAD+rd('namvi.js'))

# ---------------- the ninth half: Concepción in the air, very far ahead ----------------
open(os.path.join(OUT,'co.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · Concepción in the air, the second half of Wiñolayay (src/namco.js, the whole file as it is) */\n'+HEAD+rd('namco.js'))

# ---------------- the eighth half: the school of the machines, very far ahead ----------------
open(os.path.join(OUT,'fu.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · the school of the machines, the second half of Kimlayay (src/namfu.js, the whole file as it is) */\n'+HEAD+rd('namfu.js'))

# ---------------- the seventh half: the tower of Temuko, in the days to come ----------------
open(os.path.join(OUT,'tem.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · the tower of Temuko, the second half of Nütramkalayay (src/namtem.js, the whole file as it is) */\n'+HEAD+rd('namtem.js'))

# ---------------- the sixth half: the house in Puel mapu, now ----------------
open(os.path.join(OUT,'pue.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · the house in Puel mapu, the second half of Ülkantulayay (src/nampue.js, the whole file as it is) */\n'+HEAD+rd('nampue.js'))

# ---------------- the fifth half: the quiet house, now ----------------
open(os.path.join(OUT,'tuk.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · the quiet house, the first half of Tukulpalayay (src/namtuk.js, the whole file as it is) */\n'+HEAD+rd('namtuk.js'))

# ---------------- the fourth half: Concepción, now ----------------
open(os.path.join(OUT,'conce.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · Concepción, the first half of Wiñolayay (src/namconce.js, the whole file as it is) */\n'+HEAD+rd('namconce.js'))

# ---------------- the third half: the school, long ago ----------------
open(os.path.join(OUT,'kim.js'),'w',encoding='utf-8').write('/* Ñampulkafe on Nodnarb · Chillkatuwe ruka, the first half of Kimlayay (src/namkim.js, the whole file as it is) */\n'+HEAD+rd('namkim.js'))
print('written to',OUT,'from commit',commit)
