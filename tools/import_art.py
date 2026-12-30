#!/usr/bin/env python3
"""Nodnarb: bring a game's drawn art into a pack's art/ folders, named the way the engine looks for it.

  python3 tools/import_art.py <game repo>/src <pack folder> [--people a,b] [--foes x,y] [--land key,key] [--bg name,name] [--vfx name,name] [--list]

It reads the art data the four games keep in their source (src/gemini.js GEMD, kuyowart.js KYOW, kuyland.js KYLAND,
kuybgs.js KYBG, kuyart2x.js KYART2) and writes:
  people   art/people/<id>/<dir>_<n>@2x.png   from KYOW (2x walk frames); else <dir>_<n>.png from GEMD.pc / GEMD.npc
           art/people/<id>/battle_<n>@2x.png  from KYHB.h2 (ready, speaking, victory, hurt); else battle_<n>.png from GEMD.pc
  foes     art/foes/<id>/battle_<n>@2x.png    from KYART2.idl / KYART2.en; else battle_<n>.png from GEMA.idle or GEMD.en
  vfx      art/vfx/<name>/fx_<n>@2x.png       from RMVFX (the effect drawn over a foe when a root is spoken)
  land     art/land/<key>@2x.png              from KYLAND; a name matches itself, its numbered kinds (tree_lafken ->
                                              tree_lafken_0..2) and their variants (tree_koyam_0@rimu)
  bg       art/bg/<name>.webp                 from KYBG
  --nmfoes a,b   art/foes/<id>/battle_<n>.png  from Ñampulkafe's own foes (namfoe.js NMFOE.idl, or NMFOE.en)
  --nmdog id     art/people/<id>/...@2x.png    Ñampulkafe's spirit dog (namart.js NMDOG): down, up, left (its running
                                              frames) and standleft (the frame it stands in)
  --d24foes a,b  art/foes/<id>/battle_<n>@2x, attack_0@2x   Ñampulkafe's painted foes of Dec 24 (namd24data.js)
  --things=file.js=a,b   art/things/<name>.png      things that stand on a map (Q.o in one of the game's data files)
  --nmpeople a,b art/people/<id>/<dir>_<n>@2x  Ñampulkafe's painted people (nampeople.js, namppldata.js, namlastdata.js)
  --qpeople=file.js=a,b  --qbg=file.js=a,b   a chapter's own people and paintings (its data file's tables p and b)
  --qtile=file.js=cub:0   art/tiles/<skin>_<n>    a painted floor or wall of a place (a data file's table t)
  --epic a,b     art/epic/<kind>/<name>      what the last battle's falls draw with; a,b: the old wekufü that cross
  --cosas a,b    art/things/cz_<name>        things from namcosasdata.js (the old classroom and the country)
  --nm24 a,b     art/bg/nm_<name>            Ñampulkafe's painted backdrops and ending pictures (namthingsdata.js)
  --town all     art/town/<name>@2x          Ñampulkafe's painted houses and shops (namdgart.js NMTOWN)
  --nmmap foe=person     art/people/<person>/down_0@2x.png   a foe's small map picture, as a person
  --anim a=b     art/people/<b>/...@2x.png     an animal from kuyanimdata.js KYAN (L, D, U walking; I standing): --anim dog=trewa
--list prints every id each source holds, and writes nothing."""
import re
import sys,os,re,json,base64,glob
def load(src,fname,var):
    p=os.path.join(src,fname)
    if not os.path.exists(p):return {}
    s=open(p,encoding='utf-8').read();m=re.search(r'(?:const|let|var)\s+'+var+r'\s*=\s*',s)
    if not m:return {}
    try:return json.JSONDecoder().raw_decode(s[m.end():])[0]
    except Exception:return {}
def put(path,url):
    os.makedirs(os.path.dirname(path),exist_ok=True)
    head,b64=url.split(',',1);ext='.webp' if 'webp' in head else '.jpg' if 'jpeg' in head else '.png'
    path=os.path.splitext(path)[0]+ext;open(path,'wb').write(base64.b64decode(b64));return path
def main():
    a=sys.argv[1:]
    if len(a)<2:sys.exit(__doc__)
    src,pack=a[0],a[1];opt=lambda k:[x for x in (a[a.index(k)+1].split(',') if k in a else []) if x]
    G=load(src,'gemini.js','GEMD');OW=load(src,'kuyowart.js','KYOW');LAND=load(src,'kuyland.js','KYLAND');BG=load(src,'kuybgs.js','KYBG');A2=load(src,'kuyart2x.js','KYART2');HB=load(src,'kuyherob_data.js','KYHB');GA=load(src,'gemanim.js','GEMA');VF=load(src,'kuyvfx.js','RMVFX')
    if '--list' in a:
        print('people (2x walk):',', '.join(OW));print('people (1x):',', '.join(list(G.get('pc',{}))+list(G.get('npc',{}))))
        print('foes:',', '.join(G.get('en',{})));print('foes (2x):',', '.join(A2.get('en',{})));print('land:',', '.join(LAND));print('bg:',', '.join(BG));print('vfx:',', '.join(VF));return
    n=0;miss=[]
    for pid in opt('--people'):
        d=os.path.join(pack,'art','people',pid);got=False
        one=dict(G.get('npc',{}).get(pid,{}));one.update(G.get('pc',{}).get(pid,{}))
        for dr in ('down','up','left','right'):
            fr=OW.get(pid,{}).get(dr);hi=bool(fr)
            if not fr:fr=one.get(dr)
            for i,u in enumerate(fr or []):put(os.path.join(d,'%s_%d%s.png'%(dr,i,'@2x' if hi else '')),u);n+=1;got=True
        hb=HB.get('h2',{}).get(pid)
        for i,u in enumerate(hb or one.get('battle') or []):put(os.path.join(d,'battle_%d%s.png'%(i,'@2x' if hb else '')),u);n+=1;got=True
        if not got:miss.append('people:'+pid)
    for fid in opt('--foes'):
        d=os.path.join(pack,'art','foes',fid);fr=A2.get('idl',{}).get(fid) or ([A2['en'][fid]] if fid in A2.get('en',{}) else None)
        if fr:
            for i,u in enumerate(fr):put(os.path.join(d,'battle_%d@2x.png'%i),u);n+=1
        elif fid in GA.get('idle',{}):
            for i,u in enumerate(GA['idle'][fid]):put(os.path.join(d,'battle_%d.png'%i),u);n+=1
        elif fid in G.get('en',{}):put(os.path.join(d,'battle_0.png'),G['en'][fid]);n+=1
        else:miss.append('foes:'+fid)
    for key in opt('--land'):
        ks=[k for k in LAND if k==key or k.split('@')[0]==key or re.fullmatch(re.escape(key)+r'_\d+(@.*)?',k)]
        if not ks:miss.append('land:'+key)
        for k in ks:put(os.path.join(pack,'art','land',k+'@2x.png'),LAND[k]);n+=1
    for name in opt('--vfx'):
        if name in VF:
            for i,u in enumerate(VF[name]):put(os.path.join(pack,'art','vfx',name,'fx_%d@2x.png'%i),u);n+=1
        else:miss.append('vfx:'+name)
    # Ñampulkafe's painted sheets of Dec 24 (namd24data.js NMD24: its top keys are not quoted)
    def nmd24():
        pth=os.path.join(src,'namd24data.js')
        if not os.path.exists(pth):return {}
        t=open(pth,encoding='utf-8').read();i=t.index('const NMD24=')+13;D={};dec=json.JSONDecoder()
        while True:
            m=re.match(r'\s*(\w+):',t[i:]);k=m.group(1);i+=m.end();v,e=dec.raw_decode(t[i:]);D[k]=v;i+=e
            if t[i]=='}':break
            i+=1
        return D
    if opt('--d24foes'):
        E=nmd24().get('E',{})
        for fid in opt('--d24foes'):
            fr=E.get('idl2',{}).get(fid)
            if not fr:miss.append('d24foes:'+fid);continue
            for i,u in enumerate(fr):put(os.path.join(pack,'art','foes',fid,('attack_0@2x.png' if i==3 and len(fr)==4 else 'battle_%d@2x.png'%i)),u);n+=1
    # things that stand on a map: --things file.js=a,b,c reads Q.o[name]=[picture,width,height] from one of the game's data files
    for spec in sys.argv[1:]:
        if not spec.startswith('--things='):continue
        fname,names=spec[len('--things='):].split('=');pth=os.path.join(src,fname);t=open(pth,encoding='utf-8').read();Q=json.JSONDecoder().raw_decode(t[t.index('const Q=')+8:])[0]
        for k in names.split(','):
            v=Q.get('o',{}).get(k) or Q.get('d',{}).get(k)   # a thing, or a door of a place (table d)
            if not v:miss.append('things:'+k);continue
            try:   # drawn at twice its size on the map? (needs Pillow; without it, taken as twice)
                from PIL import Image;import io,base64;two=Image.open(io.BytesIO(base64.b64decode(v[0].split(',',1)[1]))).size[0]>v[1]*1.5
            except ImportError:two=True
            put(os.path.join(pack,'art','things',k+('@2x' if two else '')+'.png'),v[0]);n+=1
    # Ñampulkafe's painted people (nampeople.js, namppldata.js NMPEO): down, up, left, four walking frames each (the first is standing)
    if opt('--nmpeople'):
        PE={}
        for fname in ('nampeople.js','namppldata.js','namlastdata.js'):
            t=open(os.path.join(src,fname),encoding='utf-8').read()
            for m in re.finditer(r'NMPEO\s*=\s*|Object\.assign\(NMPEO,\s*',t):PE.update(json.JSONDecoder().raw_decode(t[m.end():])[0])
        for pid in opt('--nmpeople'):
            Q=PE.get(pid)
            if not Q:miss.append('nmpeople:'+pid);continue
            for dr in ('down','up','left'):
                for i,u in enumerate(Q.get(dr) or []):put(os.path.join(pack,'art','people',pid,'%s_%d@2x.png'%(dr,i)),u);n+=1
    # Ñampulkafe's painted houses and shops (namdgart.js NMTOWN), drawn at twice their size: --town all
    if opt('--town'):
        t=open(os.path.join(src,'namdgart.js'),encoding='utf-8').read();TW=json.JSONDecoder().raw_decode(t[t.index('NMTOWN=')+7:])[0]
        for k,u in TW.items():put(os.path.join(pack,'art','town',k+'@2x.png'),u);n+=1
    # a foe's small map picture as a person's single frame: --nmmap foe=person
    for pair in opt('--nmmap'):
        a_,b_=pair.split('=');u=load(src,'namfoe.js','NMFOE').get('mp',{}).get(a_)
        if not u:miss.append('nmmap:'+a_);continue
        put(os.path.join(pack,'art','people',b_,'down_0@2x.png'),u);n+=1
    NF=load(src,'namfoe.js','NMFOE');_t=open(os.path.join(src,'namfoe.js'),encoding='utf-8').read() if os.path.exists(os.path.join(src,'namfoe.js')) else '';_m=re.search(r'NMFOE2\s*=\s*',_t);NF2=json.JSONDecoder().raw_decode(_t[_m.end():])[0] if _m else {}
    for fid in opt('--nmfoes'):
        fr=NF.get('idl',{}).get(fid) or ([NF['en'][fid]] if fid in NF.get('en',{}) else None)
        if not fr:miss.append('nmfoes:'+fid);continue
        fr2=NF2.get('idl',{}).get(fid) or ([NF2['en'][fid]] if fid in NF2.get('en',{}) else None)   # the same frames at twice the size (NMFOE2), when the game has them
        hd='@2x' if fr2 and len(fr2)==len(fr) else ''
        if hd:
            for f in glob.glob(os.path.join(pack,'art','foes',fid,'*')):
                if '@2x' not in f and re.match(r'(battle_\d|attack_0)\.',os.path.basename(f)):os.remove(f)
        for i,u in enumerate(fr2 if hd else fr):   # the game's fourth frame is the lunge, not an idle frame (src/render.js)
            put(os.path.join(pack,'art','foes',fid,('attack_0%s.png'%hd if i==3 and len(fr)==4 else 'battle_%d%s.png'%(i,hd))),u);n+=1
    for pid in opt('--nmdog'):
        D=load(src,'namart.js','NMDOG')
        if not D:miss.append('nmdog');continue
        for key,name in (('D','down'),('U','up'),('R','left')):
            for i,u in enumerate(D.get(key,[])):put(os.path.join(pack,'art','people',pid,'%s_%d@2x.png'%(name,i)),u);n+=1
        if D.get('L'):put(os.path.join(pack,'art','people',pid,'standleft_0@2x.png'),D['L'][0]);n+=1
    AN=load(src,'kuyanimdata.js','KYAN')
    for pair in opt('--anim'):
        a,b=(pair.split('=')+[pair])[:2]
        if a not in AN:miss.append('anim:'+a);continue
        for key,name in (('D','down'),('U','up'),('L','left')):
            for i,u in enumerate(AN[a].get(key,[])):
                if u:put(os.path.join(pack,'art','people',b,'%s_%d@2x.png'%(name,i)),u);n+=1
        for i,u in enumerate(AN[a].get('I',[])[:1]):put(os.path.join(pack,'art','people',b,'standleft_%d@2x.png'%i),u);n+=1
    # a chapter's own data file (made by tools/nam_<chapter>.py: const Q={t,o,d,w,p,b,x}): its people and its paintings
    #   --qpeople=file.js=a,b -> art/people/<id>/<dir>_<n>@2x     --qbg=file.js=a,b -> art/bg/nm_<name>
    for qa in sys.argv:
        for key in ('--qpeople=','--qbg='):
            if not qa.startswith(key):continue
            fname,names=qa[len(key):].split('=',1);t=open(os.path.join(src,fname),encoding='utf-8').read();Q=json.JSONDecoder().raw_decode(t[t.index('const Q=')+8:])[0]
            for name in names.split(','):
                if key=='--qbg=':
                    if name in Q.get('b',{}):put(os.path.join(pack,'art','bg','nm_'+name+'.webp'),Q['b'][name]);n+=1
                    else:miss.append('qbg:'+name)
                else:
                    P_=Q.get('p',{}).get(name)
                    if not P_:miss.append('qpeople:'+name);continue
                    for dr in ('down','up','left'):
                        for i,u in enumerate(P_.get(dr) or []):put(os.path.join(pack,'art','people',name,'%s_%d@2x.png'%(dr,i)),u);n+=1
    # the last battle through time (src/namepic.js): what the falls draw with -> art/epic/<kind>/<name>
    #   tumble/<who>_<n>  the heroes, Liwen and the kuku tumbling (kuyart.js KYART.idl tumble_<who>, 12 frames)
    #   en/<foe>          old wekufü that cross the stream (kuyart2x.js KYART2.en, else gemini.js GEMD.en)
    #   tunnel/<cold|warm>  the walls of the stream (KYART.en tt_tunnel_*)      dog/<n>  Kallfütrewa tumbling (namdef.js NMTUMB)
    #   throw/<name>, hit/<name>_<n>, place/<oath>   what he throws, its bursts, and where each fall ends (namchart.js Q.t, Q.g, Q.b)
    if opt('--epic') is not None:
        J=json.JSONDecoder();rdv=lambda f,v:(lambda t:J.raw_decode(t[t.index(v+'=')+len(v)+1:])[0])(open(os.path.join(src,f),encoding='utf-8').read())
        KA=rdv('kuyart.js','KYART');K2=rdv('kuyart2x.js','KYART2');t=open(os.path.join(src,'gemini.js'),encoding='utf-8').read();GD=J.raw_decode(t[re.search(r'GEMD\s*=\s*',t).end():])[0]
        E=lambda *p:os.path.join(pack,'art','epic',*p)
        for who in ('millaray','ayelen','llanka','kallfurungi','lienkura','liwen','kuku'):
            for i,u in enumerate(KA['idl'].get('tumble_'+who) or []):put(E('tumble','%s_%d.png'%(who,i)),u);n+=1
        for k in opt('--epic') or []:
            u=K2['en'].get(k) or KA['en'].get(k) or GD.get('en',{}).get(k)
            if u:put(E('en',k+'.png'),u);n+=1
            else:miss.append('epic en:'+k)
        for k in ('cold','warm'):put(E('tunnel',k+'.png'),KA['en']['tt_tunnel_'+k]);n+=1
        for i,u in enumerate(rdv('namdef.js','NMTUMB')):put(E('dog','%d.png'%i),u);n+=1
        t=open(os.path.join(src,'namchart.js'),encoding='utf-8').read();Q=J.raw_decode(t[t.index('const Q=')+8:])[0]
        for k,u in Q['t'].items():put(E('throw',k+'.png'),u);n+=1
        for k,L in Q['g'].items():
            for i,u in enumerate(L):put(E('hit','%s_%d.png'%(k,i)),u);n+=1
        for k,u in Q['b'].items():put(E('place',k+'.png'),u);n+=1
    # things of the old classroom and the country (namcosasdata.js NMCOSAS: [picture, w, h]): --cosas atril,fuego -> art/things/cz_<name>
    if opt('--cosas'):
        t=open(os.path.join(src,'namcosasdata.js'),encoding='utf-8').read();CZ=json.JSONDecoder().raw_decode(t[t.index('NMCOSAS=')+8:])[0]
        for k in opt('--cosas'):
            v=CZ.get(k)
            if not v:miss.append('cosas:'+k);continue
            try:
                from PIL import Image;import io,base64;two=Image.open(io.BytesIO(base64.b64decode(v[0].split(',',1)[1]))).size[0]>v[1]*1.5
            except ImportError:two=True
            put(os.path.join(pack,'art','things','cz_'+k+('@2x' if two else '')+'.png'),v[0]);n+=1
    # a painted floor or wall of a place (a data file's table t: [floor, wall, top]): --qtile=file.js=cub:0 -> art/tiles/cub_0
    for qa in sys.argv:
        if qa.startswith('--qtile='):
            fname,names=qa[8:].split('=',1);t=open(os.path.join(src,fname),encoding='utf-8').read();Q=json.JSONDecoder().raw_decode(t[t.index('const Q=')+8:])[0]
            for name in names.split(','):
                k,i=name.split(':');u=(Q.get('t',{}).get(k) or [None]*9)[int(i)]
                if u:put(os.path.join(pack,'art','tiles','%s_%s.webp'%(k,i)),u);n+=1
                else:miss.append('qtile:'+name)
    # Ñampulkafe's painted backdrops and ending pictures (namthingsdata.js, its table b): --nm24 hielo,mesa -> art/bg/nm_<name>
    if opt('--nm24'):
        t=open(os.path.join(src,'namthingsdata.js'),encoding='utf-8').read();Qb=json.JSONDecoder().raw_decode(t[t.index('const Q=')+8:])[0]['b']
        for name in opt('--nm24'):
            if name in Qb:put(os.path.join(pack,'art','bg','nm_'+name+'.webp'),Qb[name]);n+=1
            else:miss.append('nm24:'+name)
    for name in opt('--bg'):
        if name in BG:put(os.path.join(pack,'art','bg',name+'.webp'),BG[name]);n+=1
        else:miss.append('bg:'+name)
    print('%d pictures written under %s'%(n,os.path.join(pack,'art')))
    if miss:print('not found: '+', '.join(miss))
if __name__=='__main__':main()
