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
    def menu_is(text):
        pg.wait_for_timeout(430)
        r=ev('''(t=>{const b=[...document.querySelectorAll('#menu .opt')].find(b=>b.querySelector('.om').textContent===t&&!b.disabled);if(!b)return false;b._pd=performance.now();b.onclick();return true})''',text)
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
    def tp(x,y):ev('P.x=P.ox=P.fx=%d;P.y=P.oy=P.fy=%d;P.moving=false;NB.tick(2)'%(x,y))   # stand somewhere else on this map, without loading it again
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
    face('up');ok('the second ring names its oath, its place and its time',kind()=='menu' and 'Nütramkalayay' in pg.inner_text('#menu .p') and 'hace mucho tiempo' in pg.inner_text('#menu .p'),pg.inner_text('#menu .p')[:90]);menu_click('Mülekayan faw')
    go('right');ev('P.dir="left"');A();t=clear();ok('spoken to before any ring is crossed, he smells nothing yet','no huele nada' in t,t[:100])
    names=ev('questList().map(x=>x.q.t)');ok('the task list follows the story','Wallmapu' in names and any(n.startswith('Juramentos') for n in names),names)
    go('left',6);face('up')
    ok('the first ring asks whether to cross',pos()==(8,5) and kind()=='menu' and 'Ülkantulayay' in pg.inner_text('#menu .p'),[pos(),kind()]);shot('07_ring')
    menu_click('Amuayu');ok('crossing shows the tunnel between the times',kind()=='overlay');ev('NB.tick(200)')
    # ---------------- the open world
    ok('the ring lets the hero out in Wallmapu, long ago, by the crack near the pewen',ev('CUR')=='nw_k' and pos()==(49,36) and ev('M.world')=='k',[ev('CUR'),pos()])
    ok('the land is a hundred by ninety-two, in zones',ev('[M.w,M.h]')==[100,92] and ev('Object.keys(M.zones).length')==6 and ev('M.zone(53,33)')=='c')
    pg.wait_for_timeout(800);ev('NB.tick(2)');t=clear();ok('the kuku says what this land is','Fill püle amuaimi.' in t and ev('S.flags.nw_in')==1,t[:80])
    ok('a map this big is painted in squares, not whole',ev('!!CHUNKS&&!BGL&&!GROUND') and ev('CHUNKS.size')>=12 and ev('CHUNKS.size')<40,ev('CHUNKS&&CHUNKS.size'))
    ev('NB.tick(60)');shot('08_world_k')
    ok('the squares in view, and those just out of view, end up properly painted',ev('[...CHUNKS.values()].every(q=>q.fine)') and ev('[...CHUNKS.values()].filter(q=>q.flat).length')>=12,ev('[...CHUNKS.values()].filter(q=>q.fine).length'))
    r=ev('(()=>{const t=performance.now();loadMap("nw_f",8,40);const ms=performance.now()-t;NB.tick(40);const w=[...CHUNKS.values()].filter(q=>q.w[0]).length;loadMap("nw_k",49,36);NB.tick(40);return [Math.round(ms),w]})()')
    ok('entering another time takes a fraction of a second, and the sea has its moving water',r[0]<400 and r[1]>0,r)
    ok('the Mapu button is on the screen',ev('getComputedStyle($("nwbtn")).display')=='block')
    go('right',1);clear();ok('coming near a place puts it on the map',ev('S.flags.nw_p_pew')==1 and ev('S.nwAt')=='pew',[ev('S.flags.nw_p_pew'),ev('S.nwAt')])
    go('left',1);t=clear()
    ok('stepping on the crack: the dog shows what it is, and it asks which time',kind()=='menu' and 'pone una pata en la grieta' in t and 'La grieta zumba' in pg.inner_text('#menu .p'),[kind(),t[:60]]);shot('09_crack')
    menu_click('Fantepu');pg.wait_for_timeout(1500);ev('NB.tick(30)')
    ok('the same place, nowadays',ev('CUR')=='nw_f' and pos()==(49,36) and ev('S.flags.nw_shift')==1 and not ev('!!active'),[ev('CUR'),pos(),ev('active&&active.kind')]);shot('10_world_f')
    go('right',1);ev('P.dir="left"');A();t=clear();ok('in the world the dog says which way, and in which time','busca «Ülkantulayay»' in t and 'Kuyfi' in t,t[:120])
    pg.keyboard.press('v');pg.wait_for_timeout(200)
    ok('V opens the map of the three times',ev('!!$("nwmap")') and ev('document.querySelectorAll("#nwmap .nwt button").length')==4 and kind()=='nwmap',ev('!!$("nwmap")'));shot('11_map')
    ok('with the ten halves to choose from',ev('document.querySelectorAll("#nwmap .nwl button").length')==10,ev('document.querySelectorAll("#nwmap .nwl button").length'))
    pg.keyboard.press('Escape');pg.wait_for_timeout(100);ok('and closes again',not ev('!!$("nwmap")') and not ev('!!active'))
    tp(49,36);ev('onStep()');menu_click('Kuyfi');pg.wait_for_timeout(1500);ev('NB.tick(30)');ok('and back to long ago',ev('CUR')=='nw_k')
    ev('loadMap("nw_k",18,38);NB.tick(5)');nofoes();ev('P.dir="left"');A();t=clear()
    ok('a place hidden in time gives what it kept','Lugares escondidos en el tiempo: 1 de 8' in t and ev('S.items.lawen')==3 and ev('walkable(17,38)'),[t[:80],ev('S.items.lawen')]);ev('S.items.lawen=0')
    ev('loadMap("nw_k",53,35);NB.tick(5)');nofoes();go('up',1)
    ok('a small map is still painted whole',ev('!CHUNKS&&!!BGL'))
    ok('the way in to Pire lof leads to the snowy slope',ev('CUR')=='n1_winkul' and pos()==(2,8) and ev('S.flags.nm_c1_in')==1,[ev('CUR'),pos()])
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
    # ---------------- the cave
    def win(mark=None):
        """fight on with amutu- until the fight is over (or a line with `mark` is on screen), answering the oath's question"""
        seen=''
        for _ in range(500):
            if ev('mode')!='battle':break
            k=kind()
            if k=='say':
                seen+=text()
                if mark and mark in text():break
                pg.wait_for_timeout(30);A()
            elif k=='menu':
                o=ev("[...document.querySelectorAll('#menu .opt:not(:disabled) .om')].map(e=>e.textContent)");pr=pg.inner_text('#menu .p')
                if any(x.startswith('Ülkantu') for x in o):menu_click('Ülkantulayay tañi' if 'dijo' in pr or 'did she say' in pr else 'Ülkantupe tañi')
                else:menu_click('-nge' if '-nge' in o else '★ amutu-' if '★ amutu-' in o else o[0])
            ev('NB.tick(12)')
        for _ in range(60):
            if kind()=='say':seen+=text();pg.wait_for_timeout(30);A();ev('NB.tick(6)')
            elif ev('mode')=='battle':ev('NB.tick(12)')
            else:break
        return seen
    def push(d):ev('held.%s=1;NB.tick(1);held.%s=0;NB.tick(4)'%(d,d))
    def again(d):ev('B.over=true;endBattle();NB.tick(5);S.hp=NB.stat.maxHP()');push(d);clear();ev('NB.tick(100)')   # leave the fight and walk into the foe again
    ev('loadMap("n1_kura",15,4);NB.tick(5)');nofoes();go('up',2)
    ok('the cave mouth leads down to Pire lolo',ev('CUR')=='n1_lolo1' and pos()==(1,6),[ev('CUR'),pos()]);ev('NB.tick(40)');shot('14_lolo1');nofoes()
    ok('the floor is the game\'s plan: 32 by 18, with its ice',ev('[M.w,M.h]')==[32,18] and ev('grid.flat().filter(c=>c==="i").length')>60,ev('[M.w,M.h]'))
    ev('loadMap("n1_lolo1",3,5);NB.tick(5)');nofoes();ev('P.dir="up"');A();t=clear();ok('the sign warns about the ice','En el hielo no se frena' in t,t[:60])
    ev('loadMap("n1_lolo1",9,6);NB.tick(5)');nofoes();go('right',1);ev('NB.tick(80)')
    ok('a step onto the ice slides until a rock stops it',pos()==(16,6),pos())
    r=ev("""(()=>{const key=(x,y)=>x+','+y,seen=new Set(),q=[[9,6]];seen.add(key(9,6));
      while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]){let nx=x+dx,ny=y+dy;if(!inB(nx,ny)||!walkable(nx,ny))continue;
        while(grid[ny][nx]==='i'){const ax=nx+dx,ay=ny+dy;if(!inB(ax,ay)||!walkable(ax,ay))break;nx=ax;ny=ay}
        if(!seen.has(key(nx,ny))){seen.add(key(nx,ny));q.push([nx,ny])}}}
      return [seen.has('20,2'),seen.has('22,6')]})()""")
    ok('by sliding, the key and the far side can both be reached',r==[True,True],r)
    ev('loadMap("n1_lolo1",21,2);NB.tick(5)');nofoes();go('left',1);clear();ok('the key on the ice is picked up',ev('S.keys')==1 and pos()==(20,2),[ev('S.keys'),pos()])
    ev('loadMap("n1_lolo1",22,6);NB.tick(5)');nofoes();push('right');clear();ok('the key opens the locked door',ev('S.keys')==0 and ev('walkable(23,6)'))
    ev('loadMap("n1_lolo1",25,6);NB.tick(5)');nofoes();push('down');go('down',1);push('down');tp(24,9);push('right');clear()
    ok('a block pushed onto its plate stays there',ev('grid[9][26]')=='Q',ev('grid[9].join("")'))
    tp(28,6);push('down');go('down',1);push('down');tp(29,9);push('left');t=clear()
    ok('both plates covered, the gate opens',ev('walkable(29,5)') and ev('!!S.flags["gate:n1_lolo1"]'),ev('grid[5].join("")'));ev('NB.tick(20)');shot('15_gate')
    ev('loadMap("n1_lolo1",22,13);NB.tick(5)');ev('ents.forEach(e=>{if(e.kind==="foe"&&!e.mini)e.gone=true})');go('left',1);push('left');t=clear()
    ok('the bell hangs in front of the way down, and it rings','campana sin campanario' in t and ev('mode')=='battle',[t[:60],ev('mode')]);ev('NB.tick(100)');shot('16_bell')
    ok('the guardians have their own music',ev('AU.name')=='nmMini',ev('AU.name'))
    r=ev('(()=>{const f=B.foes[0];f.n=2;S.sp=2;const hp=S.hp;NB.rulesets.verbs.foeTurn(B,f,()=>{});NB.tick(90);return [S.sp,S.hp<hp]})()');t=clear()
    ok('Fütra kampana tolls every third turn: a blow, and a word of newen',r==[1,True] and 'toca, y la orden de callar' in t,[r,t[:60]])
    again('left');ev('B.foes[0].hp=1');win()
    ok('the bell falls for good',ev('mode')=='map' and ev('S.flags.nm_c1_m1')==1,[ev('mode'),ev('S.flags.nm_c1_m1')])
    ev('loadMap("n1_lolo1",13,15);NB.tick(5)');nofoes();go('right',1)
    ok('the stairs go down to the lower floor',ev('CUR')=='n1_lolo2' and pos()==(1,5),[ev('CUR'),pos()]);nofoes()
    ev('loadMap("n1_lolo2",15,5);NB.tick(5)');nofoes();push('right');t=clear()
    ok('the stone door speaks with Pewenray\'s voice and asks',kind()=='menu' and 'Ülkantulayaimi.' in t and 'Chem am ta tatey?' in pg.inner_text('#menu .p'),[kind(),t[:60]]);shot('17_konew')
    menu_click('Ülkantulayan.');t=clear();ok('a wrong answer leaves it shut','La puerta no se mueve' in t and kind()=='menu' and not ev('walkable(16,5)'),t[:60])
    menu_click('Ülkantuan.');t=clear();ok('Ülkantuan. opens it','La puerta del konew se abre' in t and ev('walkable(16,5)'),t[:80])
    ev('loadMap("n1_lolo2",23,12);NB.tick(5);P.dir="down"');A();t=clear();ok('the sign by the stones gives the rule','Tócalas al revés' in t,t[:60])
    ev('loadMap("n1_lolo2",24,12);NB.tick(5);P.dir="up"');A();t=clear();ok('the big stone says its three words','ülkantu-... ngüma-... ayekan...' in t,t[:60])
    ev('loadMap("n1_lolo2",22,12);NB.tick(5);P.dir="up"');A();t=clear();ok('touched in the order spoken, the stones go dark','Las piedras se apagan' in t,t[:60])
    ev('loadMap("n1_lolo2",25,12);NB.tick(5);P.dir="down"');A();t=clear();ok('the last word first: ayekan lights up','ayekan' in t and 'se enciende' in t,t[:60])
    ev('loadMap("n1_lolo2",26,12);NB.tick(5);P.dir="up"');A();clear();ev('NB.tick(10)');shot('18_echo')
    ev('loadMap("n1_lolo2",22,12);NB.tick(5);P.dir="up"');ev('KCS.echo[0]={n:2,lit:{2:1,1:1}}');A();t=clear()
    ok('the echo answered backwards, the slab slides away','una piedra se corre' in t and ev('!!S.flags["kc:n1_lolo2:e0"]') and ev('walkable(22,15)'),t[:80])
    ev('loadMap("n1_lolo2",1,5);NB.tick(5)');ok('what was solved stays solved on coming back',ev('walkable(22,15)') and ev('walkable(16,5)'))
    ev('loadMap("n1_lolo2",16,16);NB.tick(5)');ev('ents.forEach(e=>{if(e.kind==="foe"&&!e.mini)e.gone=true})');go('right',1);push('right');t=clear()
    ok('the song thief is on the stairs','jaula de hielo' in t and ev('mode')=='battle',[t[:60],ev('mode')]);ev('NB.tick(100)');shot('19_thief')
    r=ev('(()=>{const f=B.foes[0];f.n=1;S.sp=2;NB.rulesets.verbs.foeTurn(B,f,()=>{});return [S.sp,f.cage]})()');t=clear()
    ok('Ül weñefe puts a word in its cage',r==[1,1] and 'mete tu palabra en la jaula' in t,[r,t[:60]])
    again('right');ev('B.foes[0].hp=1;B.foes[0].cage=1;S.sp=1');t=win()
    ok('when it falls the cage opens and the word comes back',ev('S.sp')>=2 and 'La jaula se abre al caer' in t and ev('S.flags.nm_c1_m2')==1,[ev('S.sp'),t[-80:]])
    ev('loadMap("n1_lolo2",12,16);NB.tick(5)');nofoes();go('right',1)
    ok('the last stairs lead to the den, beside its brazier',ev('CUR')=='n1_den' and ev('walkable(P.x,P.y)'),[ev('CUR'),pos()]);ev('NB.tick(40)');shot('20_den')
    x,y=pos();ev('loadMap("n1_den",8,6);NB.tick(5)');go('up',1);push('up');t=clear()
    ok('the oath stands up, and speaks with Pewenray\'s voice','Ngoymalchefe' in t and 'Ülkantulayay.' in t and ev('mode')=='battle',[t[:60],ev('mode')]);ev('NB.tick(100)');shot('21_oath')
    r=ev('(()=>{const f=B.foes[0];f.hp=Math.floor(f.max/2);S.sp=1;NB.rulesets.verbs.foeTurn(B,f,()=>{});return [f.id,f.def.pic,S.sp,AU.name]})()');t=clear()
    ok('under half its strength its ribs open: another body, another music, a word back',r==['n1oat2','n1oat2',2,'nmOath2'] and 'Las costillas' in t,[r,t[:60]]);ev('NB.tick(60)');shot('22_oath2')
    again('up');ev('B.foes[0].hp=1');t=win()
    ok('it does not fall until its question is answered, with the oath itself','Ngoymalchefe' in t and 'Los cantos vuelven al lof' in t and ev('S.flags.nm_c1_boss')==1 and ev('mode')=='map',[t[-120:],ev('S.flags.nm_c1_boss')])
    ev('loadMap("n1_lof",10,6);NB.tick(5)');ok('the songs are back in the lof: its music changes',ev('AU.name')=='nmLof',ev('AU.name'))
    ev('loadMap("n1_ruka1",6,7);NB.tick(5)');talk('n1_pew');t=clear()
    ok('in Pewenray\'s ruka Rayen sings, and Pewenray is asked for the words','Ñuke... ülkantuan.' in t and kind()=='menu' and '___ tañi pu püñeñ.' in pg.inner_text('#menu .p'),[t[:60],kind()])
    menu_click('Ülkantulayay');t=clear();ok('the oath itself is not the answer','Eso es el juramento mismo' in t and kind()=='menu',t[:60])
    menu_click('Ülkantupe');t=clear(60)
    ok('Ülkantupe tañi pu püñeñ: the first half of an oath is answered, and the chapter ends',ev('S.flags.nm_c1_done')==1 and ev('S.flags.nm_h_ulk_1')==1 and 'Una mitad respondida' in t,[ev('S.flags.nm_c1_done'),t[-80:]])
    names=ev('questList().map(x=>x.q.t)');ok('the task list counts it',any('1/10' in n for n in names),names)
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
    # ---------------- chapter 2: Kachilla lelfün
    ev('loadMap("n1_winkul",1,8);NB.tick(5)');nofoes();go('left',2)
    ok('the west end of the slope opens onto the world',ev('CUR')=='nw_k' and pos()==(53,35),[ev('CUR'),pos()]);nofoes()
    ev('startBattle(["n2esp","n2tim"],{});NB.tick(100)')
    ok('out in the dry north a fight has that land behind it',ev('mode')=='battle' and ev('B.opts.bg')=='k_snow_mount',ev('B.opts.bg'))
    r=ev('(()=>{const f=B.foes[0],hp=S.hp;f.nk=2;NB.rulesets.verbs.foeTurn(B,f,()=>{});NB.tick(90);return [f.nk,S.hp<hp]})()');t=clear()
    ok('kachuche, by the game\'s own rule: every third turn, all it cannot say',r==[3,True] and 'suelta de golpe todo lo que no puede decir' in t,[r,t[:60]]);ev('NB.tick(30)')
    r=ev('(()=>{const f=B.foes[1];f.nk=1;S.sp=2;NB.rulesets.verbs.foeTurn(B,f,()=>{});NB.tick(90);return S.sp})()');t=clear()
    ok('papel wekufü stamps its NO, and a word of newen goes',r==1 and 'estampa un «NO» en la frente (−✦)' in t,[r,t[:60]]);shot('23_worldfoes')
    ev('B.over=true;endBattle();NB.tick(5);S.hp=NB.stat.maxHP()')
    ev('loadMap("nw_k",41,39);NB.tick(5)');nofoes();ev('onStep()');t=clear()
    ok('near the wheat the dog finds an oath with no body','Hay trigo maduro' in t and 'Dungu müten.' in t,t[:80]);ev('NB.tick(40)');shot('24_wheat')
    talk('nk_ant');t=clear();ok('before the mother has spoken, her son does not answer','No contesta el saludo' in t,t[:60])
    ev('loadMap("nw_k",41,39);NB.tick(5)');nofoes();talk('nk_nuke');t=clear()
    ok('the mother gives her words to carry, and the game explains reportative pi',ev('S.flags.nk_1')==1 and 'Küpape.' in t and 'Este pi es reportativo' in t,[ev('S.flags.nk_1'),t[:60]])
    talk('nk_ant');clear();ok('Antümañ is told what she said',kind()=='menu' and 'Tami ñuke: «Küpape.»' in pg.inner_text('#menu .p'),pg.inner_text('#menu .p')[:60])
    menu_click('«Küpan» pi tami ñuke.');t=clear();ok('her words must be hers','Ella no vino' in t and kind()=='menu',t[:80])
    menu_click('«Küpape» pi tami ñuke.');t=clear();ok('«Küpape» pi tami ñuke.',ev('S.flags.nk_2')==1 and 'Amuan.' in t)
    talk('nk_pay');clear();menu_click('«Amuay» pi tami peñi.');t=clear();ok('his words are given as he said them, not turned round','amuan, «iré»' in t and kind()=='menu',t[:80])
    menu_click('«Amuan» pi tami peñi.');t=clear();ok('«Amuan» pi tami peñi: both brothers set off',ev('S.flags.nk_3')==1 and ev('!!ents.find(e=>e.id==="nk_ant2")') and not ev('!!ents.find(e=>e.id==="nk_ant")'),ev('S.flags.nk_3'))
    nofoes();talk('nk_nuke');clear();ok('the gathering begins, and the silence closes in',ev('!!NKQ') and kind()=='menu' and 'Chumleimün?' in pg.inner_text('#menu .p'),[ev('!!NKQ'),kind()]);ev('NB.tick(60)');shot('25_gather')
    menu_is('Kümelen.');t=clear();ok('an answer that shuts the door is explained','cierra la puerta' in t and kind()=='menu',t[:60])
    menu_click('Kümelen. Eymi kay?');clear();menu_click('Chem pimi?');clear();menu_click('Ka chem?');clear()
    ok('the mother undoes the oath',kind()=='menu' and '___ tañi pu püñeñ.' in pg.inner_text('#menu .p'),[kind()])
    menu_click('Nütramkape');t=clear(60)
    ok('Nütramkape tañi pu püñeñ: the second half answered',ev('S.flags.nm_h_nut_1')==1 and ev('S.flags.nk_done')==1 and ev('S.items.kofke')==3 and not ev('!!NKQ') and 'Feymew nütramkakey pu che.' in t,[ev('S.flags.nk_done'),t[-80:]])
    names=ev('questList().map(x=>x.q.t)');ok('two halves of ten',any('2/10' in n for n in names) and 'Kachilla lelfün' in names,names)
    # ---------------- back to the road of the years, and the save
    ev('loadMap("nw_k",48,36);NB.tick(5)');nofoes();go('right',1);ok('the crack also leads back to the road of the years',kind()=='menu');menu_click('Tripantu rüpü');pg.wait_for_timeout(1500);ev('NB.tick(30)')
    ok('and returns there',ev('CUR')=='nm_rupu' and pos()==(16,8),[ev('CUR'),pos()])
    ev('persist()');pg.reload();pg.wait_for_timeout(500);ev('NB.manual=true');pg.click('#bCont');pg.wait_for_timeout(150)
    if ev('active&&active.kind')=='menu':menu_click('1 ·')
    ev('NB.tick(5)');ok('the save keeps the place, the dog and his name',ev('CUR')=='nm_rupu' and ev('S.follow')==['kallfutrewa'] and ev('S.dogName')=='Pun' and ev('S.flags.nk_done')==1,[ev('CUR'),ev('S.dogName')])
    ok('no errors in the browser console',not errors,errors[:3])
    br.close()
bad=[n for n,c in checks if not c]
print('%d of %d checks passed'%(len(checks)-len(bad),len(checks)))
sys.exit(1 if bad else 0)
