#!/usr/bin/env python3
"""Nodnarb: play the demo from start to finish in a headless browser and check every engine part on the way.
   python3 tools/test.py            (needs: pip install playwright, and Chrome)
Screenshots go to /tmp/nb_shots (or the folder given as the first argument)."""
import sys,os,subprocess,time,threading,http.server,socketserver,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SHOTS=sys.argv[1] if len(sys.argv)>1 else '/tmp/nb_shots';os.makedirs(SHOTS,exist_ok=True)
subprocess.run([sys.executable,os.path.join(ROOT,'tools','build.py'),os.path.join(ROOT,'games','demo'),'--out',os.path.join(ROOT,'www')],check=True,capture_output=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
H=functools.partial(Q,directory=os.path.join(ROOT,'www'))
srv=socketserver.TCPServer(('127.0.0.1',0),H);port=srv.server_address[1];threading.Thread(target=srv.serve_forever,daemon=True).start()
errors=[];checks=[]
def ok(name,cond,info=''):
    checks.append((name,bool(cond)));print(('  ok   ' if cond else '  FAIL ')+name+(' '+str(info) if info and not cond else ''))
with sync_playwright() as pw:
    br=pw.chromium.launch(channel='chrome',args=['--no-sandbox'])
    pg=br.new_page(viewport={'width':1100,'height':700})
    pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    pg.goto('http://127.0.0.1:%d/index.html'%port);pg.wait_for_timeout(400)
    ev=pg.evaluate;shot=lambda n:pg.screenshot(path=os.path.join(SHOTS,n+'.png'))
    ok('page loads at the title',ev('mode')=='title');shot('01_title')
    ev=pg.evaluate
    def menu_click(text):
        pg.wait_for_timeout(430)
        r=ev('''(t=>{const b=[...document.querySelectorAll('#menu .opt')].find(b=>b.querySelector('.om').textContent.indexOf(t)===0&&!b.disabled);if(!b)return false;b._pd=performance.now();b.onclick();return true})''',text)
        ev('NB.tick(2)');return r
    ev('NB.manual=true');pg.click('#bNew');pg.wait_for_timeout(100)
    ok('a new game asks which slot to use',ev('active&&active.kind')=='menu' and len(ev("[...document.querySelectorAll('#menu .opt')].map(b=>b.textContent)"))==4)
    ok('new game starts on the first map',menu_click('1 ·') and ev('mode+":"+CUR')=='map:lof')
    ev('NB.tick(30)');shot('02_lof')
    def pos():return tuple(ev('[P.x,P.y]'))
    def A():ev('NB.press("A");NB.tick(2)')
    def clear():   # tap through any dialogue
        for _ in range(12):
            if ev('!!active&&active.kind==="say"'):pg.wait_for_timeout(30);A()
            else:break
    def go(d,n=1):
        """walk n tiles in direction d (waiting for people who are in the way)"""
        x0,y0=pos();dx,dy={'up':(0,-1),'down':(0,1),'left':(-1,0),'right':(1,0)}[d];tx,ty=x0+dx*n,y0+dy*n;m=ev('CUR')
        for _ in range(600*n):
            if pos()==(tx,ty) or ev('CUR')!=m or ev('mode')!='map' or ev('!!active'):break
            ev('held.%s=1;NB.tick(1);held.%s=0'%(d,d))
        ev('NB.tick(9)')
    def face(d):ev('held.%s=1;NB.tick(1);held.%s=0;NB.tick(9)'%(d,d))
    # --- sign, chest, doors, a quiz
    go('down');go('left',6);face('left');A()
    ok('a sign speaks',ev('active&&active.kind')=='say' and 'Nodnarb' in pg.inner_text('#dlg .g'));shot('03_sign');clear()
    go('right',14);go('down');face('right');A()
    ok('a chest gives its item',ev('S.items.kofke')==1 and ev('grid[8][19]')=='c');clear()
    go('up',4);go('right');go('up')
    ok('a door leads inside',ev('CUR')=='ruka2',ev('CUR+" "+P.x+","+P.y'));ev('NB.tick(30)');shot('04_ruka')
    go('up');go('left');face('up');A();pg.wait_for_timeout(200);A()
    ok('a quiz opens after the greeting',ev('active&&active.kind')=='menu');shot('05_quiz')
    ok('answering it right gives the reward',menu_click('antü') and ev('S.items.kofke')==2 and ev('!!S.flags.konew1'));clear()
    go('right');go('down',3)
    ok('walking out returns to the door',ev('CUR')=='lof' and pos()==(19,4),str(pos()))
    go('down');go('right',5)
    ok('the edge of a map leads to the next',ev('CUR')=='rupu' and pos()==(0,5),ev('CUR'))
    ev('NB.tick(30)');shot('06_rupu');ev('loadMap("lof",12,8);NB.tick(140)');shot('06b_lof_close');ev('loadMap("rupu",3,8);NB.tick(140)');shot('06c_tall');ev('loadMap("rupu",0,5);NB.tick(5)')
    # --- a battle with two foes: the ending has to agree with their number
    def fight(root='amutu',wrong_first=False):
        first=True
        for _ in range(400):
            if ev('mode')!='battle':return
            k=ev('active?active.kind:""')
            if k=='say':pg.wait_for_timeout(30);A()
            elif k=='menu':
                n=ev('B.alive().length');opts=ev("[...document.querySelectorAll('#menu .opt .om')].map(e=>e.textContent)")
                if any(o.startswith(root+'-') for o in opts):menu_click(root+'-')
                elif any(o.startswith(root+'nge') for o in opts):
                    e='nge' if n==1 else 'mu' if n==2 else 'mün'
                    if wrong_first and first:e='mün' if n<3 else 'mu';first=False
                    menu_click(root+e)
                else:menu_click(opts[0])
            ev('NB.tick(12)')
    ev('startBattle(["kolokolo","kolokolo"],{});NB.tick(90)')
    ok('a battle starts and asks for a command',ev('mode')=='battle' and ev('active&&active.kind')=='menu');shot('07_battle')
    hp=ev('B.foes.map(f=>f.hp)');menu_click('amutu-');shot('08_endings');menu_click('amutumün');ev('NB.tick(100)')
    ok('a wrong ending loses the turn',ev('B.foes.map(f=>f.hp)')==hp and 'amutumün' in (pg.inner_text('#dlg .g') or ''));clear()
    ev('S.hp=NB.stat.maxHP()');g0=ev('S.gold');fight()
    ok('the right ending wins the fight',ev('mode')=='map' and ev('S.gold')==g0+6 and ev('S.xp+S.lvl*100')>100,ev('[mode,S.gold,S.xp]'))
    ev('S.hp=NB.stat.maxHP()')
    # --- the cave: stairs, blocks, plates, gate, key, locked door, boss
    go('right',27)
    ok('stairs lead to the cave',ev('CUR')=='lolo' and pos()==(1,9),ev('CUR+" "+P.x+","+P.y'));clear();ev('NB.tick(30)');shot('09_lolo')
    go('up',4);go('right',2);go('up',2);clear()
    ok('a block pushed onto a plate stays there',ev('grid[2][3]')=='Q',ev('grid.map(r=>r.join("")).join("|")'))
    go('right',2);go('down',2);go('left',1)
    ok('a block is pushed along the floor',ev('grid[6][3]')=='B' and pos()==(4,6),str(pos()))
    go('up');go('left');go('down',1);clear()
    ok('the last plate opens the gate',ev('!!S.flags["gate:lolo"]') and ev('grid[3][7]')=='_');shot('10_gate')
    go('up',2);go('right',7);go('down');clear()
    ok('a key is picked up',ev('S.keys')==1 and pos()==(10,4),str(pos()))
    go('up');go('right');face('up');A();clear()
    ok('a chest gives two maki',ev('S.items.maki')==4)
    go('down',3);clear()
    ok('the key opens the locked door',ev('S.keys')==0 and ev('grid[6][11]')=='_')
    go('down',2);go('left');go('down');ev('NB.tick(90)')
    ok('touching the boss starts its fight',ev('mode')=='battle' and ev('!!B.opts.boss'));shot('11_boss')
    ev('S.hp=3');fight()
    ok('losing sends the player back to the last fire',ev('mode')=='map' and ev('CUR')=='lof' and ev('S.hp')==ev('NB.stat.maxHP()'),ev('[mode,CUR,S.hp]'));clear()
    ok('the boss is still there',not ev('!!S.flags["foe:lolo:boss"]'))
    ev('S.baseAtk=40;loadMap("lolo",10,7);NB.tick(5)');clear();go('down');ev('NB.tick(90)');fight()
    ok('beating the boss removes it for good',ev('mode')=='map' and ev('!!S.flags["foe:lolo:boss"]') and ev('S.lvl')>1,ev('[mode,S.lvl]'))
    ev('loadMap("lolo",10,7);NB.tick(5)');ok('and it does not come back',ev('ents.length')==0)
    # --- words, pause menu, saving and continuing
    ev('loadMap("rupu",26,4);NB.tick(5)');face('up');A();clear()
    ok('a chest can teach a root',ev('S.roots.indexOf("umawtu")')>=0)
    ev('startBattle(["kolokolo"],{});NB.tick(90)');menu_click('umawtu-');menu_click('umawtunge');ev('NB.tick(40)')
    ok('a root can put a foe to sleep',ev('mode')=='battle' and (ev('B.foes[0].st.sleep||0')>=1 or ev('B.turn')>1));fight()
    ev('NB.press("B");NB.tick(2)');ok('the pause menu opens',ev('active&&active.kind')=='menu');shot('12_pause')
    ev('NB.press("B");NB.tick(2)')
    ev('loadMap("lof",12,3);NB.tick(5)');face('up');A()
    ok('the fire saves the game',ev('S.save.map')=='lof' and ev('JSON.parse(localStorage.getItem(slotKey(1))).keys')==0);clear()
    st=ev('JSON.stringify([S.lvl,S.gold,S.roots,S.items,S.flags])')
    pg.reload();pg.wait_for_timeout(400)
    ok('Continue is offered after a reload',pg.is_visible('#bCont'));pg.click('#bCont');pg.wait_for_timeout(200)
    ok('the saved game comes back as it was',ev('JSON.stringify([S.lvl,S.gold,S.roots,S.items,S.flags])')==st and ev('CUR')=='lof' and pos()==(12,3))
    ok('the opened chest stays open',ev('grid[8][19]')=='c')
    # --- languages and screen shapes
    ev('NB.manual=true;S.gloss="en";LANG="en";loadMap("ruka1",5,2);NB.tick(5)');face('right');A()
    ok('glosses follow the help language',pg.inner_text('#dlg .m')=='Kiñe: amutunge.' and 'speaking to just one' in pg.inner_text('#dlg .g'));shot('13_english');clear()
    pg.set_viewport_size({'width':844,'height':390});pg.wait_for_timeout(300);ev('NB.tick(3)')
    ok('a phone in landscape gets a wider view',ev('LW')>300,ev('LW'));shot('14_phone')
    # --- pictures, weather, night
    ev('NB.manual=true;loadMap("lof",12,8);NB.tick(5)')
    ok('drawn people are found by name',ev('!!NB.art.set("people","millaray")&&NB.art.set("people","millaray").down.length')==4 and ev('okIm(NB.art.set("people","kuku").left[0])'))
    ok('drawn foes, land and backdrops are found',ev('okIm(NB.art.set("foes","kolokolo").battle[0])') and ev('okIm(landPic("tree_lafken_0"))') and ev('okIm(landPic("ruka_3x2"))') and ev('okIm(NB.art.file("art/bg/k_cave"))'))
    pg.set_viewport_size({'width':1100,'height':700});pg.wait_for_timeout(300)
    ev('NB.setWeather("sun");NB.tick(3)');shot('15_art_day')
    ev('NB.setWeather("rain");NB.tick(40)');ok('the weather can change',ev('wxNow()')=='rain');shot('16_rain')
    ev('NB.setWeather("sun");S.time=Math.floor(DAYCYC*.8);NB.tick(3)');ok('night falls',ev('dayPhase().name')=='night');shot('17_night')
    ev('S.time=0;S.baseAtk=5;S.hp=NB.stat.maxHP();loadMap("rupu",18,6);NB.tick(3);startBattle(["kolokolo","kolokolo","kura"],{});NB.tick(12)');shot('18a_spin');ev('NB.tick(90)');pg.wait_for_timeout(450);shot('18_battle_art')
    menu_click('amutu-');menu_click('amutumün');ev('NB.tick(14)');shot('19_word');ok('the spoken word flies to the foes',ev('B.hero.pose')=='cast' and ev('B.fx.some(e=>e.hold)'))
    ev('NB.tick(20)');shot('20_impact');ok('a drawn effect plays as it lands',ev('!!NB.art.set("vfx","amutu")') and ev('B.foes.every(f=>f.hp<f.max)'))
    ev('NB.tick(30);B.hitFoe(B.foes[0],99);NB.tick(22)');shot('21_leave');ok('a beaten foe turns and leaves',ev('B.foes[0].dying&&B.foes[0].ox<0'));ev('NB.tick(40)');ok('and is gone',ev('!!B.foes[0].gone'))
    ev('B.foes[2].def=Object.assign({},B.foes[2].def,{defeat:"shatter"});B.hitFoe(B.foes[2],99);NB.tick(26)');shot('22_shatter');ok('a foe can break into pieces',ev('B.foes[2].frags&&B.foes[2].frags.list.length')>=6)
    ev('NB.tick(70);B.strike(B.foes[1],2,()=>{});NB.tick(21)');shot('23_strike');ok('a foe rushes in to strike',ev('B.foes[1].ox')>40 or ev('B.hero.pose')=='hurt',ev('[B.foes[1].ox,B.hero.pose]'))
    ev('S.hp=NB.stat.maxHP();NB.tick(60);B.hitFoe(B.foes[1],99);menu.style.display="none";active=null;battleEnd();NB.tick(150)');pg.wait_for_timeout(100);shot('24_win');ok('the hero celebrates a win',ev('B&&B.hero.pose')=='win')
    # --- game systems: tasks, shop, gear, book, breakdown, warps, slots
    ev('NB.tick(200)');clear();ev('menu.style.display="none";active=null;if(B)endBattle();S.flags={};S.gold=100;S.gear={};S.hp=NB.stat.maxHP();loadMap("lof",15,5);NB.tick(5)');clear()
    ok('the first task is open',ev('questList().filter(x=>!x.done).map(x=>x.q.id).join()')=='kuku')
    ok('a book page waits for its flag',ev('bookKeys().join()')=='pers')
    ev('setFlag("kuku_taught")');ok('a finished task opens the next and the page',ev('questList().filter(x=>!x.done).map(x=>x.q.id).join()')=='lolo' and ev('bookKeys().join()')=='pers,imp')
    shot('25_task');go('up');face('up');A();pg.wait_for_timeout(200)
    ok('the shopkeeper greets in the game language',pg.inner_text('#dlg .m')=='Mari mari! Chem ngillayaimi?');A()
    ok('the shop lists its goods',ev('active&&active.kind')=='menu' and any('makuñ' in t for t in ev("[...document.querySelectorAll('#menu .opt .om')].map(e=>e.textContent)")));shot('26_shop')
    d0=ev('NB.stat.def()');menu_click('makuñ');menu_click('Ngillayafiñ');clear()
    ok('buying gear costs coins and raises a number',ev('S.gold')==70 and ev('NB.stat.def()')==d0+2 and ev('S.gear.makun')==1)
    menu_click('kofke');menu_click('2');clear()
    ok('items are bought by the number',ev('S.gold')==50 and ev('S.items.kofke')>=2)
    menu_click('futrawino' if False else 'fütra wiño');menu_click('Ngillalayafiñ');ok('saying no buys nothing',ev('S.gold')==50);menu_click('Pewkayal');clear()
    ev('NB.press("B");NB.tick(2)');menu_click('Chillka');shot('27_book');ok('the book opens from the pause menu',any(t.startswith('-nge') for t in ev("[...document.querySelectorAll('#menu .opt .om')].map(e=>e.textContent)")))
    ev('NB.press("B");NB.tick(2);NB.press("B");NB.tick(2)')
    ev('loadMap("ruka1",5,2);NB.tick(5)');face('right');A();pg.wait_for_timeout(100)
    ok('unchecked breakdowns are hidden from players',not pg.is_visible('#dlg .ds'));clear()
    ev('window.NB_MASTER=1');face('right');A();pg.wait_for_timeout(100)
    ok('and shown in the master copy',pg.is_visible('#dlg .ds'));pg.click('#dlg .ds');shot('28_breakdown')
    ok('the breakdown shows the parts with a warning','amu' in pg.inner_text('#desgp') and '⚠' in pg.inner_text('#desgp'));ev('NB.press("A");NB.tick(2);window.NB_MASTER=0');clear()
    ev('loadMap("lof",21,8);NB.tick(5)');face('up');A()
    ok('a warp point lists only the places reached',ev('active&&active.kind')=='menu' and ev("[...document.querySelectorAll('#menu .opt .om')].map(e=>e.textContent).join('|')")=='Mülekayan faw')
    ev('NB.press("B");NB.tick(2);setFlag("lolo_seen")');A();shot('29_warp');menu_click('Lolo');ev('NB.tick(5)')
    ok('warping carries the player there',ev('CUR')=='rupu' and pos()==(25,7),ev('CUR+" "+P.x+","+P.y'))
    ev('persist();toTitle()');pg.wait_for_timeout(100);pg.click('#bNew');pg.wait_for_timeout(100);menu_click('2 ·');ev('NB.tick(5);persist();toTitle()');pg.wait_for_timeout(100)
    pg.click('#bCont');pg.wait_for_timeout(100);shot('30_slots')
    ok('two games can be kept side by side',len(ev("[...document.querySelectorAll('#menu .opt')].map(b=>b.textContent)"))==3 and menu_click('1 ·') and ev('S.gear.makun')==1 and ev('CUR')=='rupu')
    ok('no errors in the console',not errors,errors[:5])
    br.close()
srv.shutdown()
bad=[n for n,c in checks if not c]
print('\n%d of %d checks passed'%(len(checks)-len(bad),len(checks)))
sys.exit(1 if bad else 0)
