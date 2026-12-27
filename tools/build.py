#!/usr/bin/env python3
"""Nodnarb: build a game.

  python3 tools/build.py games/demo             -> games/demo/www/   the player version: index.html (code) + a/ (pictures)
                                                   games/demo/build/player.html   the same in one page (for sharing as one file)
  python3 tools/build.py games/demo --master    -> games/demo/master/index.html   testing copy (jump to any map), one page
  python3 tools/build.py games/demo --out www   -> the player version somewhere else

A game folder holds game.json ({"id","title","files":[...]}), the files it lists (JavaScript, in order) and art/
(png, webp, jpg, gif). The engine's files come first, in ORDER, then the game's, then engine/boot.js.
"""
import os,sys,json,base64,hashlib,subprocess,time,re,shutil,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));ENG=os.path.join(os.path.dirname(HERE),'engine')
ORDER=['core','audio','ui','input','pixel','people','props','ground','art','tiles','sky','map','battle','battlefx','rules_verbs','pause','strings','systems','main']
MIME={'.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif'}
def read(p):return open(p,encoding='utf-8').read()
def main():
    args=[a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:sys.exit(__doc__)
    game=os.path.abspath(args[0]);master='--master' in sys.argv
    out=os.path.join(game,'www')
    if '--out' in sys.argv:out=os.path.abspath(sys.argv[sys.argv.index('--out')+1])
    cfg=json.load(open(os.path.join(game,'game.json'),encoding='utf-8'))
    try:build=subprocess.run(['git','rev-parse','--short','HEAD'],cwd=game,capture_output=True,text=True).stdout.strip()
    except Exception:build=''
    build=(build or 'dev')+'-'+time.strftime('%Y%m%d%H%M')
    # ---- code
    parts=[read(os.path.join(ENG,f+'.js')) for f in ORDER]+[read(os.path.join(game,f)) for f in cfg['files']]
    if master:parts=['window.NB_MASTER=1;']+parts+[read(os.path.join(ENG,'master.js'))]
    js='\n'.join(parts)
    with tempfile.NamedTemporaryFile('w',suffix='.js',delete=False,encoding='utf-8') as t:t.write('const ART={};function __art(){}\n'+js+'\n')
    r=subprocess.run(['node','--check',t.name],capture_output=True,text=True);os.unlink(t.name)
    if r.returncode:sys.exit('build stopped, the code does not parse:\n'+r.stderr[:2000])
    # ---- pictures: every file under art/ becomes a data URL, packed into files named after their contents
    art={};ad=os.path.join(game,'art')
    for root,_,fs in os.walk(ad):
        for f in sorted(fs):
            ext=os.path.splitext(f)[1].lower()
            if ext in MIME:
                p=os.path.join(root,f);name='art/'+os.path.relpath(p,ad).replace(os.sep,'/')
                art[name]='data:'+MIME[ext]+';base64,'+base64.b64encode(open(p,'rb').read()).decode()
    used=list(art);unused=[]   # every picture in art/ is packed: the engine finds people, foes, land and backdrops by their names
    gamejs='\n'.join(read(os.path.join(game,f)) for f in cfg['files'])
    missing=sorted(set(re.findall(r"""['"](art/[^'"]+)['"]""",gamejs))-set(art))
    if missing:sys.exit('build stopped, the code names pictures that are not in art/: '+', '.join(missing))
    chunks=[{}];size=0
    for n in sorted(used):
        chunks[-1][n]=art[n];size+=len(art[n])
        if size>900000:chunks.append({});size=0
    chunks=[c for c in chunks if c]
    bodies=['__art('+json.dumps(c,separators=(',',':'))+');\n' for c in chunks]
    names=[hashlib.md5(b.encode()).hexdigest()[:12] for b in bodies]
    head=read(os.path.join(ENG,'shell.html')).replace('NB_BUILD_ID',build).replace('NB_TITLE',cfg['title']+(' · MASTER' if master else '')).replace('NB_HTML_LANG',cfg.get('lang','es')).replace('<!--NB_SEARCH-->','<meta name="claude:search" content="%s">'%cfg['search'].replace('"','&quot;') if cfg.get('search') else '')
    tail=read(os.path.join(ENG,'boot.js'))
    def page(tags,pwa):
        h=head
        if not pwa:
            i0=h.find('<!--PWA-->');i1=h.find('<!--/PWA-->');h=h[:i0]+'<link rel="icon" href="data:,">'+h[i1+len('<!--/PWA-->'):]   # one page with no files beside it: no icon to ask for
        return h.replace('<!--NB_ART-->',tags)+js+'\n'+tail
    inline=''.join('<script>'+b+'</script>\n' for b in bodies)
    if master:
        d=os.path.join(game,'master');os.makedirs(d,exist_ok=True)
        open(os.path.join(d,'index.html'),'w',encoding='utf-8').write(page(inline,False))
        print('master copy: %s (%.0f kB)'%(os.path.join(d,'index.html'),os.path.getsize(os.path.join(d,'index.html'))/1e3));return
    os.makedirs(os.path.join(out,'a'),exist_ok=True)
    for b,h in zip(bodies,names):
        p=os.path.join(out,'a',h+'.js')
        if not os.path.exists(p):open(p,'w',encoding='utf-8').write(b)
    for f in os.listdir(os.path.join(out,'a')):
        if f.endswith('.js') and f[:-3] not in names:os.remove(os.path.join(out,'a',f))
    open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(page(''.join('<script src="a/%s.js"></script>\n'%h for h in names),True))
    open(os.path.join(out,'version.txt'),'w').write(build+'\n')
    open(os.path.join(out,'sw.js'),'w',encoding='utf-8').write(read(os.path.join(ENG,'sw.js')).replace('NB_GAME_ID','nb-'+cfg['id']))
    json.dump({'name':cfg['title'],'short_name':cfg.get('short',cfg['title'])[:12],'start_url':'./','scope':'./','display':'fullscreen','orientation':'landscape',
        'background_color':'#0d0b10','theme_color':'#0d0b10','icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png'},{'src':'icon-512.png','sizes':'512x512','type':'image/png'}]},
        open(os.path.join(out,'manifest.webmanifest'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    for n in (192,512):
        src=os.path.join(game,'icon-%d.png'%n);dst=os.path.join(out,'icon-%d.png'%n)
        if os.path.exists(src):shutil.copy(src,dst)
        elif not os.path.exists(dst):
            try:
                from PIL import Image,ImageDraw
                im=Image.new('RGB',(n,n),'#1a1648');d=ImageDraw.Draw(im);k=n//8
                d.rectangle([k,k,n-k,n-k],outline='#e2c27a',width=max(2,n//32));d.rectangle([3*k,3*k,5*k,5*k],fill='#ffe48a');im.save(dst)
            except Exception:pass
    bd=os.path.join(game,'build');os.makedirs(bd,exist_ok=True)
    open(os.path.join(bd,'player.html'),'w',encoding='utf-8').write(page(inline,False))
    print('%s  build %s'%(cfg['title'],build))
    print('code %.0f kB (engine %.0f kB, game %.0f kB); pictures: %d in %d file(s), %.0f kB'%(len(js.encode())/1e3,sum(len(p.encode()) for p in parts[:len(ORDER)])/1e3,
        sum(len(p.encode()) for p in parts[len(ORDER):])/1e3,len(used),len(names),sum(map(len,bodies))/1e3))
    if unused:print('not used by the code (left out): '+', '.join(unused))
    print('player version: '+out)
if __name__=='__main__':main()
