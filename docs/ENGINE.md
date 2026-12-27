# Writing a game on Nodnarb

A game is a folder with a `game.json`, the JavaScript files it lists, and an `art/` folder.

```
games/mygame/
  game.json     {"id":"mygame","title":"My game","lang":"es","files":["game.js","songs.js","maps.js"]}
  game.js       NB.game({...}), roots, items, foes, pictures
  maps.js       NB.addMaps({...})
  art/          png, webp, jpg, gif
```

`python3 tools/build.py games/mygame` puts the engine's files first, then the game's files in the order of `game.json`, then starts the game. The build stops if the code does not parse or names a picture that is not in `art/`.

## 1. The game

```js
NB.game({
  id:'mygame', title:'My game',
  langs:['es','en'],                       // help languages, in the order L() and N() take them
  subtitle:{es:'...',en:'...'}, note:{es:'...',en:'...'},     // title screen
  currency:{m:'ngülliw'},                  // or {es:'monedas',en:'coins'}
  heroes:{ id:{name:'Name', look:{skin,hair,top,bottom,trim,band,long:1,dress:1}} },   // or sheet:'id'
  start:{map:'lof',x:10,y:6},
  titleSong:'intro', battleSong:'battle', bossSong:'boss',
  rules:'verbs',                           // the battle rule set
  verbs:{ endings:[{m:'-nge',n:1,es:'...',en:'...'}, ...], form:(root,ending)=>'spoken command' },
  newState:()=>({roots:['amutu'],items:{maki:2}}),            // added to a new saved game
  battleBg(c,B,groundY){ ...; return true }                   // optional: paint the battle backdrop yourself
});
```

## 2. Lines of text

`L(who, m, es, en)` is a spoken line: `who` is the speaker's name, `m` the line in the game's language, then one gloss per help language. `N(es, en)` is narration with no line in the game's language. This is the same as in the four games, so their scripts port without rewriting.

```js
say([L('Kuku','Mari mari.','Hola.','Hello.'), N('Narración.','Narration.')], () => { /* afterwards */ });
choose(promptLine, [{m:'option', g:'note', v:value}], v => {...}, canCancel, oneColumn);
quiz(questionLine, [{m:'antü',es:'sol',en:'sun',ok:1}, {m:'küyen',es:'luna',en:'moon'}], correct => {...});
showBanner('Lof','La comunidad');
```

A line in the game's language that the player has seen three times stops showing its gloss; a «?» button reveals it. The player can also turn glosses off in Settings. Both come from the games' playtests.

## 3. Maps

One character per tile. The default letters (`engine/tiles.js`):

| | | | |
|---|---|---|---|
| `.` grass | `,` tall grass | `=` path | `~` water |
| `T` tree | `#` rock | `_` indoor floor | `W` indoor wall |
| `R` ruka wall | `D` door | `S` stairs | `F` fire (rest and save) |
| `C` chest | `I` sign | `B` block | `O` plate |
| `G` gate | `L` locked door | `k` key | |

```js
NB.addMaps({ lof:{
  name:{m:'Lof',es:'La comunidad',en:'The community'}, song:'lof', floor:'.',
  rows:['TTTT','T..T','TTTT'],
  pal:{g2:'#48a048'},                          // recolour the default tiles for this map
  edges:{right:{to:'rupu',x:0,y:5, req:'flag', reqMsg:[lines]}},
  doors:{'4,3':{to:'ruka1',x:4,y:4,dir:'up'}},  stairs:{'27,5':{to:'lolo',x:1,y:9}},
  signs:{'3,7':[lines]},                        // or a function
  chests:{'19,8':{item:'kofke',n:1}},           // or {gold:50} {key:1} {root:'umawtu'}
  npcs:[{x:6,y:6,name:'Kuku',look:{...},lines:[...]},              // lines, lines:()=>[...], or talk(e){...}
        {x:10,y:8,look:{...},path:[[10,8],[10,6],[16,6]],pause:50}, // walks a set path
        {x:13,y:9,sheet:'trewa',wander:3}],                         // wanders within 3 tiles of home
  foes:[{x:20,y:8,party:['wekufu','wekufu'],wander:2},              // visible; fought on touch
        {x:10,y:8,party:['futra'],boss:1,id:'boss'}],               // a boss stays beaten
  encounters:{rate:.12,on:',',parties:[['wekufu'],['wekufu','wekufu']]},
  battle:{sky:['#07080c','#22262e'],g1:'#14161c',g2:'#2c3038',g3:'#3c424c'},
  onEnter(){ ... }
}});
```

Pushing the last block onto the last plate opens every gate on the map and sets the flag `gate:<map>`. Opened chests, unlocked doors and taken keys are kept in the save. Blocks go back to their places when the map is entered again, so a puzzle can always be retried; a block can also be pulled with A.

New tile kinds: `NB.tile('x',{walk:true, paint(g,px,py,x,y){...}, top(...){...}, anim(c,px,py,frame,x,y){...}, act(x,y){...}, step(x,y){...}, bump(x,y,dx,dy){...}, img:{src:'art/tiles.png',sx:0,sy:0}})`.

## 4. Pictures

Without art the engine draws people as a 16×24 pixel figure from a `look`, and foes as a plain creature in their colour, so a game can be played before it is drawn.

```js
NB.art.sheet('trewa',{src:'art/trewa.png',fw:16,fh:16,frames:4,rows:['down','left','right','up'],scale:1});
```

Use `sheet:'trewa'` on a hero, a person or a foe. Any entity can also have its own `draw(c,px,py,e)`.

## 5. Words, items, foes, songs

```js
NB.addRoots({ amutu:{m:'amutu-',es:'irse',en:'go away',pow:1}, umawtu:{m:'umawtu-',es:'dormir',en:'sleep',pow:0,fx:'sleep',turns:2} });
NB.addItems({ maki:{m:'maki',es:'+8 de vida',en:'+8 health',heal:8} });      // or use(){...}
NB.addFoes({ wekufu:{m:'wekufü',hp:12,atk:4,def:0,xp:6,gold:3,color:'#5a3a7a',size:26,fly:0} });
NB.addSongs({ lof:{bpm:96,loop:1,ch:[{w:'square',v:.12,t:'C4 - E4 . | G4 - - -'},{d:1,v:.5,t:'k . h . s . h .'}]} });
```

Song format is the games' own (`engine/audio.js` explains it), so their songs copy over as they are.

## 6. Battle rules

The engine provides the stage; a rule set says what a turn is.

```js
NB.rules('weupin',{
  intro(B,done){ say([...],done) },
  playerTurn(B,done){ choose(..., v => { B.hitFoe(B.alive()[0], 5); done() }) },
  foeTurn(B,foe,done){ B.hitHero(2); done() },      // optional; default is an attack
  won(B){ return [extra lines] }
});
```

`B` gives `foes`, `alive()`, `hitFoe(f,n)`, `hitHero(n)`, `healHero(n)`, `float(x,y,text,colour)`, `wait(frames,fn)`, `opts`, `turn`. A game sets its default with `cfg.rules`; a map (`rules:'name'`) or a single fight (`startBattle(party,{rules:'name'})`) can use another. This is how Petu Mongeleiñ's words of power and the trilogy's verb commands can live on one engine.

## 7. State, flags, hooks

`S` is the saved game (plain JSON): `hp, lvl, xp, gold, keys, items, roots, flags, gloss, map, x, y, save`. Use `flag('k')`, `setFlag('k')`, `giveItem('id',n)`, `persist()`. Replace stat rules with `NB.stat.maxHP=()=>...` (also `atk`, `def`, `xpNeed`, `levelUp`).

Instead of wrapping engine functions in later files (which the games did, and which is why their file order is so long), a pack listens:

```js
NB.on('mapLoaded', id => {...});   NB.on('battleWon', opts => {...});   NB.on('step', (x,y) => {...});
NB.on('defeat', () => {...; return true});     // return true to replace the engine's own behaviour
```

Events: `ready, newGame, continue, mapLoaded, mapUpdate, mapDraw, step, speed, rest, gateOpen, line, battleStart, battleDraw, spoken, battleWon, defeat`.

Other scenes (a minigame, a cutscene): `NB.scene('palin',{update(){...},draw(c){...},a(){...},b(){...}})`, then set `mode='palin'`.

Engine texts: `NB.text({saved:{es:'...',en:'...'}})` replaces or translates any key in `engine/strings.js`.
