#!/usr/bin/env python3
"""Nodnarb: play the Ñampulkafe port (games/nampulkafe, master copy) through its prologue and chapter 1 above ground in a
headless browser, checking each step.   python3 tools/test_port.py [folder for screenshots]"""
import sys,os,subprocess,threading,http.server,socketserver,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SHOTS=sys.argv[1] if len(sys.argv)>1 else '/tmp/nb_port';os.makedirs(SHOTS,exist_ok=True)
GAME=os.path.join(ROOT,'games','nampulkafe')
subprocess.run([sys.executable,os.path.join(ROOT,'tools','build.py'),GAME,'--master'],check=True,capture_output=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.join(GAME,'master')));port=srv.server_address[1];threading.Thread(target=srv.serve_forever,daemon=True).start()
errors=[];checks=[]
def ok(name,cond,info=''):
    checks.append((name,bool(cond)));print(('  ok   ' if cond else '  FAIL ')+name+(' '+str(info) if info and not cond else ''))
with sync_playwright() as pw:
    br=pw.chromium.launch(channel='chrome',args=['--no-sandbox'])
    pg=br.new_page(viewport={'width':1100,'height':700})
    pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    pg.goto('http://127.0.0.1:%d/index.html'%port);pg.wait_for_timeout(500)
    ev=pg.evaluate;shot=lambda n:pg.screenshot(path=os.path.join(SHOTS,n+'.png'))
    def menu_click(text):
        pg.wait_for_timeout(430)
        r=ev('''(t=>{const b=[...document.querySelectorAll('#menu .opt')].find(b=>b.querySelector('.om').textContent.indexOf(t)===0&&!b.disabled);if(!b)return false;b._pd=performance.now();b.onclick();return true})''',text)
        ev('NB.tick(2)');return r
    def pos():return tuple(ev('[P.x,P.y]'))
    def A():ev('NB.press("A");NB.tick(2)')
    kind=lambda:ev('active?active.kind:""')
    def text():return (pg.inner_text('#dlg') or '')
    def clear(n=40):
        seen=''
        for _ in range(n):
            if kind()=='say':seen+=text()+'\n';pg.wait_for_timeout(30);A()
            else:break
        return seen
    def go(d,n=1):
        x0,y0=pos();dx,dy={'up':(0,-1),'down':(0,1),'left':(-1,0),'right':(1,0)}[d];tx,ty=x0+dx*n,y0+dy*n;m=ev('CUR')
        for _ in range(600*n):
            if pos()==(tx,ty) or ev('CUR')!=m or ev('mode')!='map' or ev('!!active'):break
            ev('held.%s=1;NB.tick(1);held.%s=0'%(d,d))
        ev('NB.tick(9)')
    def face(d):ev('held.%s=1;NB.tick(1);held.%s=0;NB.tick(9)'%(d,d))
    def nofoes():ev('ents.forEach(e=>{if(e.kind==="foe")e.gone=true})')
    def talk(i):
        """stand beside the person with this id, facing them, and speak"""
        r=ev('''(id=>{const e=ents.find(e=>e.id===id);if(!e)return false;e.path=null;e.wander=0;e.moving=false;e.wait=1e9;
          for(const [d,dx,dy] of [['up',0,1],['down',0,-1],['left',1,0],['right',-1,0]]){const x=e.x+dx,y=e.y+dy;if(inB(x,y)&&walkable(x,y)&&!entAt(x,y)){P.x=P.ox=P.fx=x;P.y=P.oy=P.fy=y;P.moving=false;P.dir=d;return true}}return false})''',i)
        ev('NB.tick(3)');A();return r
    def build(root,end):return menu_click(root+'-') and menu_click('-'+end)
    ok('the page loads at the title with no errors',ev('mode')=='title' and not errors,errors[:2]);shot('01_title')
    ok('the engine finds no fault in the pack',not ev('(NB.problems||[]).length'),ev('NB.problems||[]'))
    # ---------------- the prologue
    ev('NB.manual=true');pg.click('#bNew');pg.wait_for_timeout(100);menu_click('1 ·')
    ok('a new game starts on the road of the years with the opening',ev('CUR')=='nm_rupu' and kind()=='say' and 'Kallfüray' in text(),[ev('CUR'),kind()])
    ok('the hero starts as in the game: level 2, 28 health, ten roots',ev('[S.lvl,S.hp,S.roots.length]')==[2,28,10])
    t=clear();ok('the kuku sings before the fall','Ülkantuan. Allkütuaen.' in t)
    ok('the fall through the years is shown',kind()=='overlay');ev('NB.tick(120)');shot('02_tunnel');ev('NB.tick(200)')
    t=clear();ok('the spiral breaks and the oaths are torn','La espiral se rompe' in t or 'The spiral breaks' in t,t[:80])
    pg.wait_for_timeout(650);ev('NB.tick(2)');t=clear();ok('the hero wakes and hears the kuku','Allküfiñ...' in t,t[:80])
    ev('NB.tick(40)');shot('03_hub')
    ok('the hub has its violet cast and five rings',ev('cv.style.filter.indexOf("hue-rotate")>=0') and ev('ents.filter(e=>e.kind==="thing").length')==5)
    go('up',2);go('right',4);face('up');t=clear()
    ok('before the dog, a ring does not let the hero through','no te deja pasar' in t or 'will not let you' in t,t[:80])
    go('down',2);go('right',7);go('down',2);face('right')
    ok('the dog waits by the stones',pos()==(15,9) and ev('!!ents.find(e=>e.id==="nm_dog0")'),pos());shot('04_dog');A()
    t=clear();ok('meeting Kallfütrewa','Kallfütrewa...' in t)
    ok('the game asks for his name',kind()=='ask' and 'Kallfütrewa' in pg.inner_text('#ask .p'));shot('05_name')
    pg.fill('#ask input','Pun');pg.click('#ask button');pg.wait_for_timeout(120);ev('NB.tick(2)')
    t=clear();ok('the name is kept and the texts follow it',ev('S.dogName')=='Pun' and 'Pun camina contigo' in t,[ev('S.dogName'),t[:60]])
    ok('he follows from now on, and the waiting dog is gone',ev('S.follow')==['kallfutrewa'] and ev('S.flags.nm_dog')==1 and not ev('!!ents.find(e=>e.id==="nm_dog0")'))
    go('up',4);go('left',2);ev('NB.tick(20)');shot('06_follow')
    ok('he walks one step behind',ev('TRAIL[0]')==[14,5],ev('TRAIL[0]'))
    face('up');t=clear();ok('a ring whose chapter is not built says so','no está hecho' in t or 'not built' in t,t[:120])
    go('right');ev('P.dir="left"');A();t=clear();ok('spoken to before any ring is crossed, he smells nothing yet','no huele nada' in t,t[:100])
    ok('the task list follows the story',[q['q']['t'] for q in ev('questList().map(x=>({q:{t:x.q.t}}))')][0].startswith('Juramentos'),ev('questList().map(x=>x.q.t)'))
    go('left',6);face('up')
    ok('the first ring asks whether to cross',pos()==(8,5) and kind()=='menu' and 'Kiñe lof, pire mew' in pg.inner_text('#menu .p'),[pos(),kind()]);shot('07_ring')
    menu_click('Amuayu');ok('crossing shows the tunnel between the times',kind()=='overlay');ev('NB.tick(200)')
    ok('the ring sets the hero down on the snowy slope',ev('CUR')=='n1_winkul' and pos()==(2,8),[ev('CUR'),pos()])
    pg.wait_for_timeout(700);ev('NB.tick(2)');t=clear();ok('arriving in chapter 1','Kiñe lof, pire mew.' in t,t[:80])
    # ---------------- chapter 1
    ev('NB.tick(60)');shot('08_winkul');ok('the slope is under snow, with winter trees',ev('!!M.snow')and ev('M.variant')=='pukem' and ev('ents.filter(e=>e.kind==="foe").length')==3)
    ev('loadMap("n1_winkul",27,11);NB.tick(5)');nofoes();face('down');A();t=clear()
    ok('a chest gives a lawen',ev('S.items.lawen')==1 and 'Lawen!' in t,t[:60])
    ev('loadMap("n1_winkul",29,2);NB.tick(5)');nofoes();face('up');A();t=clear()
    ok('a chest gives a piece of piwke',ev('S.piwke')==1 and 'Piwke!' in t,t[:60])
    ev('loadMap("n1_winkul",28,8);NB.tick(5)');nofoes();go('right',4)
    ok('east of the slope is the lof',ev('CUR')=='n1_lof' and pos()==(1,8),[ev('CUR'),pos()]);ev('NB.tick(60)');shot('09_lof')
    ok('the lof has its eight people',ev('ents.filter(e=>e.kind==="npc").length')==8,ev('ents.filter(e=>e.kind==="npc").length'))
    ev('loadMap("n1_lof",16,2);NB.tick(5)');go('up',3);t=clear()
    ok('the way north is closed until the papay has spoken',ev('CUR')=='n1_lof' and ('primero, la gente del lof' in t or 'first, the people of the lof' in t),t[:80])
    talk('n1_kid1');t=clear();ok('before the lonko, the children only play','sin hacer ruido' in t or 'without a sound' in t,t[:60])
    talk('n1_lonko');t=clear();ok('the lonko tells what happened',ev('S.flags.nm_c1_lonko')==1 and 'Fewla ülkantukelaiñ.' in t)
    talk('n1_kid1');clear();ok('the children ask for a word to be built: first the root',kind()=='menu' and 'Primero la raíz' in pg.inner_text('#menu .p'),pg.inner_text('#menu .p'));shot('10_build')
    build('awkantu','aiñ');t=clear();ok('a wrong root is explained and asked again','awkantu- es jugar' in t and kind()=='menu',t[:80])
    build('ülkantu','ayu');t=clear();ok('a wrong ending is explained and asked again','-ayu es de dos' in t and kind()=='menu',t[:80])
    build('ülkantu','aiñ');t=clear();ok('ülkantuaiñ: the children give a piece of piwke',ev('S.flags.nm_c1_kids')==1 and ev('S.piwke')==2 and 'Ülkantuaiñ!' in t,t[:60])
    talk('n1_weaver');clear();build('ülkantu','keiñ');t=clear();ok('ülkantukeiñ: the weaver gives two lawen',ev('S.flags.nm_c1_weave')==1 and ev('S.items.lawen')==3,ev('S.items.lawen'))
    ev('S.hp=5');talk('n1_cook');t=clear();ok('the cook serves muday and heals',ev('S.hp')==ev('NB.stat.maxHP()') and 'Iyael!' in t)
    talk('n1_kona');t=clear();ok('the kona speaks','Wütreley!' in t)
    talk('n1_son');t=clear();ok('Kallfükura does not answer','Kallfükura' in t)
    ev('loadMap("n1_lof",7,3);NB.tick(5);P.dir="left"');A();t=clear();ok('the loom outside speaks','Witral' in t,t[:40])
    ev('loadMap("n1_lof",10,6);NB.tick(5)');go('right');ev('P.dir="left"');A();t=clear();ok('in the chapter, the dog points to what matters next','Pewenray' in t or 'lonko' in t,t[:120])
    ev('loadMap("n1_lof",3,5);NB.tick(5)');go('up',2)
    ok('the corner ruka opens',ev('CUR')=='n1_ruka1' and pos()==(6,7),[ev('CUR'),pos()]);ev('NB.tick(40)');shot('11_ruka')
    talk('n1_rayen');t=clear();ok('before her mother has spoken, Rayen goes quiet','se calla del todo' in t or 'goes completely quiet' in t or 'siete' in t,t[:80])
    talk('n1_pew');t=clear();ok('Pewenray says the oath',ev('S.flags.nm_c1_pew')==1 and 'Ülkantulayay tañi pu püñeñ.' in t and 'Fey tati.' in t)
    talk('n1_rayen');clear();build('ülkantu','ay');t=clear();ok('ülkantuay is explained','ella cantará' in t,t[:60])
    build('ülkantu','an');t=clear();ok('ülkantuan: Rayen says it',ev('S.flags.nm_c1_rayen')==1 and 'Ülkantuan.' in t)
    ev('loadMap("n1_ruka1",6,7);NB.tick(5)');go('down',2);ok('leaving the ruka returns to its door',ev('CUR')=='n1_lof',[ev('CUR'),pos()])
    ev('loadMap("n1_lof",9,5);NB.tick(5)');go('up',2);ok('the papay\'s ruka opens',ev('CUR')=='n1_ruka2')
    talk('n1_papay');t=clear();ok('the papay opens the way north',ev('S.flags.nm_c1_papay')==1 and 'Pire lolo' in t)
    names=ev('questList().filter(x=>!x.done).map(x=>x.q.t)');ok('the open task is now the snow cave','Pire lolo' in names,names)
    ev('loadMap("n1_lof",16,2);NB.tick(5)');go('up',3);ok('north of the lof is the field of stones',ev('CUR')=='n1_kura' and pos()==(16,11),[ev('CUR'),pos()]);ev('NB.tick(40)');shot('12_kura')
    ev('loadMap("n1_kura",15,4);NB.tick(5)');nofoes();go('up',2);t=clear();ok('the cave mouth says it is not carried over yet','todavía no está pasada' in t or 'not been carried over' in t,t[:80])
    # ---------------- the wekufü
    ev('loadMap("n1_winkul",5,8);NB.tick(5)');nofoes();ev('S.hp=NB.stat.maxHP();S.sp=2;startBattle(["n1nuk","n1wem"],{});NB.tick(100)')
    ok('a fight starts on the snow',ev('mode')=='battle' and kind()=='menu');shot('13_battle')
    r=ev('(()=>{const f=B.foes[0];f.n=1;let d=0;const took=NB.rulesets.verbs.foeTurn(B,f,()=>{d=1});return [S.sp,active&&active.kind]})()')
    ok('ñüküf wekufü takes a word of newen on its second turn',r==[1,'say'],r);t=clear();ok('and the game\'s line says so','una palabra se te apaga' in t,t[:80]);ev('NB.tick(30)')
    r=ev('(()=>{const f=B.foes[1];f.n=0;NB.rulesets.verbs.foeTurn(B,f,()=>{});return [f.wind,active&&active.kind]})()')
    ok('trangliñ wemul lowers its head first',r==[1,'say'],r);t=clear();ok('with its warning','va a embestir' in t);ev('NB.tick(30)')
    hp=ev('S.hp');ev('NB.rulesets.verbs.foeTurn(B,B.foes[1],()=>{});NB.tick(90)');t=clear()
    ok('and charges on the next turn',ev('S.hp')<hp and 'embiste con los cuernos' in t and not ev('B.foes[1].wind'),[hp,ev('S.hp'),t[:60]])
    ev('B.over=true;endBattle();NB.tick(5);S.hp=NB.stat.maxHP();startBattle(["n1ul"],{});NB.tick(100)')
    menu_click('★ amutu-');opts=ev("[...document.querySelectorAll('#menu .opt .om')].map(e=>e.textContent)")
    ev('B.foes[0].hp=1');
    for _ in range(400):
        if ev('mode')!='battle':break
        k=kind()
        if k=='say':
            if 'canto sale volando' in text():break
            pg.wait_for_timeout(30);A()
        elif k=='menu':
            o=ev("[...document.querySelectorAll('#menu .opt:not(:disabled) .om')].map(e=>e.textContent)")
            menu_click('-nge' if '-nge' in o else '★ amutu-' if '★ amutu-' in o else o[0])
        ev('NB.tick(12)')
    seen=''
    for _ in range(40):
        if kind()=='say':seen+=text();pg.wait_for_timeout(30);A();ev('NB.tick(6)')
        elif ev('mode')=='battle':ev('NB.tick(12)')
        else:break
    ok('a broken trangliñ ül gives its song back',ev('mode')=='map' and 'canto sale volando' in seen,[ev('mode'),seen[-120:]])
    # ---------------- back through the ring, and the save
    ev('loadMap("n1_winkul",1,8);NB.tick(5)');nofoes();go('left',2)
    ok('the west end of the slope offers the way back',kind()=='menu' and 'Tripantu rüpü' in pg.inner_text('#menu .p'),[kind(),pos()])
    menu_click('Wiñotuan');ev('NB.tick(200)');ok('and returns to the road of the years',ev('CUR')=='nm_rupu' and pos()==(8,5),[ev('CUR'),pos()])
    ev('persist()');pg.reload();pg.wait_for_timeout(500);ev('NB.manual=true');pg.click('#bCont');pg.wait_for_timeout(150)
    if ev('active&&active.kind')=='menu':menu_click('1 ·')
    ev('NB.tick(5)');ok('the save keeps the place, the dog and his name',ev('CUR')=='nm_rupu' and ev('S.follow')==['kallfutrewa'] and ev('S.dogName')=='Pun' and ev('S.piwke')==2,[ev('CUR'),ev('S.dogName')])
    ok('no errors in the browser console',not errors,errors[:3])
    br.close()
bad=[n for n,c in checks if not c]
print('%d of %d checks passed'%(len(checks)-len(bad),len(checks)))
sys.exit(1 if bad else 0)
