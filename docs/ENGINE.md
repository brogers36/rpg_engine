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
  heroes:{ id:{name:'Name', look:{t:'F',c:'#8a2458',r:'#2a64c8'}} },   // a look (section 4), or sheet:'id'
  hd:2,                                    // draw at twice the resolution (for pictures with 2x detail)
  vignette:false,                          // turn off the soft darkening of the screen's corners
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
| `.` grass | `,` tall grass | `=` path | `:` sand |
| `~` water | `#` rock | `T` tree | `_` floor |
| `W` indoor wall | `R` ruka | `D` its door | `S` stairs |
| `F` fire (rest and save) | `C` chest | `I` sign | `B` block |
| `O` plate | `G` gate | `L` locked door | `k` key |
| `o` boulder | `"` bush | `w` warp point | |

The ground is not drawn tile by tile. `engine/ground.js` computes every pixel from the kind of ground under it and around it, as the games do: grass in dithered ramps, paths and sand that meet the grass along a ragged line, water with a rim, foam, depth and moving glints, cliffs lit from above. A block of `R` tiles with a `D` in the middle of its bottom row becomes one thatched ruka. Trees, chests, blocks and the like stand in depth order with the people, and the player stays faintly visible behind a tree crown.

```js
NB.addMaps({ lof:{
  name:{m:'Lof',es:'La comunidad',en:'The community'}, song:'lof', floor:'.',
  rows:['TTTT','T..T','TTTT'],
  pal:'cave',                                  // a palette (below), or pal:{G1:'#...'} directly
  tree:'pewen',                                // lafken (default), koyam, mawida, chacay, kelp, koyam2, lawal, pewen, mawida2
  indoor:1,                                    // no cloud shade on the ground; battles get a wall and floor backdrop
  weather:[['sun',5],['cloud',3],['rain',2],['wind',1]],   // the skies this map can have (also 'snow') and how often
  sky:'lafken',                                // maps with the same sky share their weather
  hour:'night', day:false,                     // fix the hour, or stop day and night on this map
  variant:'pukem',                             // use art/land/<key>@pukem pictures where they exist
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
  battle:{bg:'k_cave'},                         // a painted backdrop from art/bg/; or {sky:[top,bottom]} for the engine's own
  onEnter(){ ... }
}});
```

Pushing the last block onto the last plate opens every gate on the map and sets the flag `gate:<map>`. Opened chests, unlocked doors and taken keys are kept in the save. Blocks go back to their places when the map is entered again, so a puzzle can always be retried; a block can also be pulled with A.

Palettes use the games' keys, so their region palettes copy over as they are: `G0`-`G3` grass, `S0`-`S3` sand, `W0`-`W3` and `WF` water, `D1`-`D3` path, `C0`-`C3` and `CD` stone and floor, `X0`-`X4` indoor wall, `FW` `FY` `FR` flowers.

```js
NB.addPalettes({ cave:{C0:'#14161c',C1:'#2c3038',C2:'#3c424c',C3:'#5a626e',CD:'#22262e'} });
```

New tile kinds: `NB.tile('x',{walk:true, g:'g', paint(c,px,py,x,y){...}, prop(x,y,frame){return canvas}, act(x,y){...}, step(x,y){...}, bump(x,y,dx,dy){...}, img:{src:'art/tiles.png',sx:0,sy:0}})`. `g` is the ground under the tile (`g` grass, `t` tall grass, `p` path, `s` sand, `w` water, `r` rock, `f` floor, `x` indoor wall); `paint` draws something flat on it; `prop` returns a canvas that stands on the tile.

## 4. Pictures

Without art the engine draws people with the games' classic figure generator (18×32) from a `look`, in the games' own format, and foes as a shaded shadow creature in their colour. So a game can be played before it is drawn.

```js
look:{ t:'F',              // 'F' woman (küpam, long hair, trapelakucha) or 'M' man (makuñ, trarilonko)
       c:'#8a2458', C:'#5a1838',     // dress and its shade (women);  p, P: poncho and its shade (men)
       r:'#2a64c8',                  // belt;  b, B: headband and its marks;  w: belt pattern
       s:'#e8a878', S:'#c07850',     // skin and its shade;  h, H: hair and its light
       small:1 }                     // a child
// an NPC can vary a shared look: tn (0-4 skin tone), ey (0-5 eyes), hr (0-4 hair)
```

Pictures drawn for the game replace all of this, and the engine finds them by file name. Nothing is registered: drop the files in and name the id.

| Folder | Files | Used by |
|---|---|---|
| `art/people/<id>/` | `down_0.png` … `up_3.png`, `left_0.png` … (right is left mirrored unless given), `battle_0.png` … | `pic:'<id>'` on a hero or a person |
| `art/foes/<id>/` | `battle_0.png` … (one is enough); `down_0.png` … to walk on the map | `pic:'<id>'` on a foe (and on the map entry that shows it) |
| `art/land/` | `tree_<style>_0.png` … `_2`, `rock_0.png`, `rock_1.png`, `bush_0.png`, `ruka_3x2.png` | trees, boulders, bushes and rukas on every map |
| `art/land/` | `<key>@<variant>.png` | the same, on maps with `variant:'<variant>'` (a season, an era) |
| `art/bg/` | `<name>.webp` (400×224) | `battle:{bg:'<name>'}` on a map |
| `art/vfx/<name>/` | `fx_0.png` … | the effect over a foe when the root `<name>` is spoken (or a root with `vfx:'<name>'`) |
| `art/foes/<id>/` | `defeat_0.png` … | played when that foe is beaten, instead of the engine's own defeat |

A file name ending in `@2x` (`down_0@2x.png`) is art drawn at twice the detail. It is shown at half its size, and with `hd:2` in the game's settings every pixel of it is seen. A missing picture is never an error: the engine draws its own figure, tree or backdrop instead.

`tools/import_art.py` fills these folders from the art data your games already have (`--list` shows every id it finds):

```
python3 tools/import_art.py ../Nampulkafe/src games/mygame --people millaray,kuku --foes kolokolo --land tree_lafken,ruka_3x2 --bg k_cave --vfx amutu,trafo
```

A single sheet (one row per direction, one column per step) also works:

```js
NB.art.sheet('trewa',{src:'art/trewa.png',fw:32,fh:32,frames:4,rows:['down','left','right','up'],scale:.5});
```

Use `sheet:'trewa'` on a hero, a person or a foe. Any entity can also have its own `draw(c,px,py,e)`.

## 5. Items, foes, songs

```js
NB.addItems({ maki:{m:'maki',es:'+8 de vida',en:'+8 health',heal:8,p:5} });      // or use(){...}; p is the shop price
NB.addFoes({ kolokolo:{m:'kolokolo',pic:'kolokolo',hp:12,atk:3,def:0,xp:6,gold:3,size:42} });
NB.addSongs({ lof:{bpm:96,loop:1,ch:[{w:'square',v:.12,t:'C4 - E4 . | G4 - - -'},{d:1,v:.5,t:'k . h . s . h .'}]} });
```

Song format is the games' own (`engine/audio.js` explains it), so their songs copy over as they are.

## 6. Battles

The engine provides the stage; a rule set says what a turn is. The engine ships one, `verbs`, which is the trilogy's system as data.

### The "verbs" rules

A command is a root, said to one foe or to all of them together, with an ending that agrees with how many are spoken to. The player chooses the root, then who, then the ending; a wrong ending makes the word fall apart in the air and loses the turn.

```js
// in NB.game({...}): how this game's language builds a command
verbs:{ endings:[{m:'-nge',n:1,es:'a uno',en:'to one'},{m:'-mu',n:2,...},{m:'-mün',n:3,...}],     // n:3 is "three or more"
        form:(root,ending,neg)=>root.m.replace(/-$/,'')+(neg?'kil':'')+ending.m.replace(/^-/,''),
        neg:{m:'-kil-'}, all:{m:'Kom',es:'todos juntos',en:'all together'}, again:{m:'Ka rupa',es:'otra vez',en:'once more'},
        variety:2, spMax:3 }

NB.addRoots({
  amutu:{m:'amutu-',es:'irse',en:'go away',pow:1,                                  // pow: a blow (marked ★ in the menu)
         g:{es:['¡Vete!','¡Váyanse (ustedes dos)!','¡Váyanse (todos)!'],en:[...]}},   // what the command says, by ending
  'küpa':{m:'küpa-',es:'venir',en:'come',fx:'near',                                // fx: what it does to the foe
          ng:{es:['¡No vengas!',...],en:[...]}, neg:{fx:'hold',es:'...',en:'...'}},   // neg: the negative is its own word
  nagtu:{m:'nagtu-',es:'bajar',en:'come down',fx:'down',turns:3}
});
```

| `fx` | What happens to the foe |
|---|---|
| `sleep` | sleeps for `turns`; a blow wakes it |
| `weak` | its blows are halved for `turns` |
| `stun` | loses `turns` turns |
| `near` | comes close: the next blow on it is half again as strong |
| `back` | steps back: its next blow misses |
| `down` | a flier comes down for `turns` |
| `break` | its armour breaks for the rest of the fight |
| `hold` | does not attack this turn (a boss hits half as hard) |
| `dot` | is hurt a little at each of its turns, for `turns` |
| `flee` | may run away (no reward), likelier when hurt |

A root can also be impersonal, like the games' weather words: `imp:1, form:neg=>'nagpe llüfke', cool:3` has no ending, falls on all the foes, and rests three turns.

- **Variety.** A word not said in the last two turns adds `variety` to its blow.
- **Ka rupa.** The last command can be repeated with one tap.
- **Newen.** Every command that fits earns one point, up to `spMax`. Special words spend them: `NB.addSpecials({lawen:{m:'Lawentun',cost:2,es,en,heal:8}})`; also `all:1.5` (a blow on everyone), `one:3`, `twice:1` (two commands in one turn), or `run(B,actor,done)`. The player knows the ones in `S.specials`.

Foes can have traits and their own moves:

```js
NB.addFoes({ futrakura:{m:'fütra kura wekufü',pic:'kura',hp:40,atk:5,size:68,
  fly:1,          // blows do not reach it until a 'down' word
  armor:1,        // blows do a third until a 'break' word
  boss:1,         // does not sleep, lose turns or flee
  block:.2,       // chance to block a blow
  quiz:'ngen',    // the question that finishes it
  moves:[{w:3,kind:'hit'},{w:1,kind:'big',pow:1.7,tell:[lines]},{w:1,kind:'heal',n:8},{w:1,kind:'call',who:'kolokolo'}] } });
```

The first time a blow fails against a flier, armour or a block, one line says why.

### The question that finishes a boss

A boss with `quiz:'pool'` does not fall when its strength runs out. It staggers, time stops, and one question from the pool is asked. Right: it falls. Wrong: it straightens with 30% of its strength, and the answer is shown.

A foe can instead be finished in a way of the game's own: `finish(B, foe, right, wrong)` in its definition. When its strength runs out it staggers and the engine calls `finish`; the game asks whatever it asks and then calls `right()` (the foe falls) or `wrong()` (the fight goes on; the game sets the strength it comes back with). `finish` takes the place of `quiz` when a foe has both.

```js
NB.addQuiz('ngen',[ {m:'Amuimi.',es:'¿Quién fue?',en:'Who went?',o:['iñche','eymi','fey'],a:1},
                    {m:'Amuan.',es:'¿Qué dice?',en:'What does it say?',o:[['voy a ir','I will go'],['fui','I went']],a:0} ]);
```

### Companions

```js
NB.addMembers({ kuku:{name:'Kuku',pic:'kuku',look:{...},max:16,atk:3,def:1,roots:['umawtu','llüka']} });
joinParty('kuku');   leaveParty('kuku');
```

Each companion stands with the hero, has their own strength (shown at their feet) and speaks in turn with their own roots; foes strike any of them. Newen is shared. The fight is lost when everyone is down; a companion who fell gets back up after a win, and fires restore everyone.

### Writing another rule set

```js
NB.rules('weupin',{
  intro(B,done){ say([...],done) },
  playerTurn(B,done){ choose(..., v => { B.hitFoe(B.alive()[0], 5); done() }) },
  foeTurn(B,foe,done){ B.hitHero(2); done() },      // optional; default is an attack
  won(B){ return [extra lines] }
});
```

`B` gives `foes`, `alive()`, `party`, `up()` (members still standing), `actor`, `hitFoe(f,n)`, `hitHero(n)`, `hitMember(m,n)`, `healMember(m,n)`, `addFoe(id)`, `float(x,y,text,colour)`, `wait(frames,fn)`, `opts`, `turn`, and the animation calls:

```js
B.speak('amutunge', [foe], f => B.hitFoe(f,5), done, who);   // the word flies from a member to each foe; with [] it falls apart
B.strike(foe, 3, done, who);                            // the foe draws back, rushes in, lands 3 damage on a member, returns
B.vfx('amutu', x, y);                                   // a drawn effect from art/vfx/amutu/, or sparks if there is none
B.tween(foe,'ox',-40,12,'out',then);                    // move any value over 12 frames (ease: io, in, out, lin)
B.settle(10, then);                                     // wait until nothing is moving, then 10 frames more
```

With four drawn battle frames, a member's are the poses ready, speaking, victory and hurt (the order of the games' sheets). A foe goes down by its `defeat`: `'leave'` (it turns and runs off; the default), `'fade'`, or `'shatter'` (it breaks into pieces that fall and settle; the default for a boss), or by its own `defeat_<n>` frames. Drawn foes are taken to face left on their sheets and are mirrored to face the hero; say `faces:'right'` for one drawn the other way.

A game sets its default rule set with `rules:'name'`; a map (`rules:'name'`) or a single fight (`startBattle(party,{rules:'name'})`) can use another. This is how Petu Mongeleiñ's words of power and the trilogy's verb commands can live on one engine.

## 7. Shops, the book, breakdown, tasks, warps, slots

```js
// things worn: they add to the hero's numbers (atk, def, hp); many:1 lets one be bought again
NB.addGear({ makun:{m:'makuñ',es:'poncho: defensa +2',en:'poncho: defense +2',p:30,def:2} });
// items are sold at their price p:  maki:{m:'maki',...,heal:8,p:5}
openShop({who:'Ngillakafe', items:['maki','kofke'], gear:['makun'], then(){...}});      // from an NPC's talk()

// the book: pages open when their flag is set; it appears in the pause menu
NB.addBook({ imp:{m:'-nge, -mu, -mün',es:'Órdenes',en:'Commands',req:'kuku_taught',lines:[L(...),N(...)]} });

// word breakdown (÷ on the dialogue box), in the format of the games' desglose.js
NB.addBreakdown({ amutunge:{p:['amu','tu','nge'],r:['irse','go away'],m:[['direccional','directional'],['imperativo 2sg','imperative 2sg']],ok:1} });

// tasks: open from 'from' (a flag or a function; from the start if absent) until 'done'; 'at' is where the guide points
NB.addQuests([ {id:'lolo',t:'Lolo',es:'Abre la reja de la cueva.',en:'Open the cave gate.',from:'kuku_taught',done:'gate:lolo',at:['rupu',27,5]} ]);

// warp points: the tile 'w' on a map opens this list (or call warpMenu())
NB.addWarps([ {m:'Lolo',es:'La entrada de la cueva',en:'The cave entrance',to:['rupu',25,7],req:'lolo_seen'} ]);
```

- **Breakdown and review.** An entry is shown to players only when it is marked `ok:1`, meaning a person has checked it. Unchecked entries appear in the master copy only, with a warning. This is the games' own rule: nothing the parser guessed reaches a learner unreviewed.
- **Tasks.** The first open task is shown small at the top of the map, with a marker over its place (or at the screen's edge toward it); all of them are in the pause menu.
- **Save slots.** `slots:3` in the game's settings (the default) lets the player keep three games; `slots:1` keeps the single save.
- **The game's own words.** The shop, warp and book texts are engine texts, so a pack can say them in the game's language: `NB.text({shopYes:{m:'Ngillayafiñ',es:'Lo voy a comprar',en:'I will buy it'}})`. A pack can also count in its language with `numWord:n=>...` in the game's settings.

## 7b. Teaching, followers, things, overlays (0.7.0)

```js
// choose the word that fits: a wrong choice gets its own explanation and the question comes back
pickWord({m:'___ tañi pu püñeñ.',es:'...',en:'...'}, [['Ülkantupe','que canten','let them sing'],['Ülkantuan','cantaré','I will sing']],
         'Ülkantupe', {Ülkantuan:['-an es «yo»...','-an is "I"...'], _:['Piénsalo otra vez.','Think again.']}, word=>{...});
// build the word: first the root, then the ending; `why` explains a wrong whole word, or a wrong root, or anything else (_)
buildWord({m:'___!',es:'...',en:'...'}, [['ülkantu','cantar','sing'],...], [['aiñ','todos nosotros','all of us'],...], 'ülkantuaiñ', why, word=>{...});
// a few typed letters (a name); the default comes back when it is left empty
askText({es:'¿Cómo le vas a decir?',en:'What will you call him?'}, 'Kallfütrewa', name=>{...}, 14);

// followers walk behind the player, one step each; they block nothing and can be spoken to
NB.addFollowers({ kallfutrewa:{pic:'kallfutrewa',cycle:1,glow:'90,170,255',talk(){...}} });
follow('kallfutrewa');   unfollow('kallfutrewa');     // kept in the save (S.follow); a map with noFollow:1 leaves them out

// something drawn over the whole screen while everything else waits (a fall through time)
NB.overlay({n:300, skip:true, draw(c,t,n){...}}, then);

// tasks worked out as the story goes
NB.addQuestSource(F => [{t:'Papay', done:F.nm_c1_papay, es:'...', en:'...'}]);
```

On a map: `things:[{x,y,draw(c,px,py,e),touch(e),act(e),solid:false}]` for anything with its own drawing (a ring of light); people may have `bub:['...']` (a small bubble over their head when the player is near), `touch(e)`, `fixed:1` (they do not turn to the player) and `cycle:1` (their frames are a full cycle, played in order); `snow:1` paints the grass as snow; `filter:'css filter'` puts a colour cast over the screen on that map; a ruka tile (`R`) listed in `doors` is its way in; a chest may be `{run(){...}}`; a foe on the map may have `pre:[lines]` (said before the fight), `then()` (after it is won), `song`, `mini:1` and `flag:'name'` (beaten for good under that flag). A foe's definition may have `turn(B,foe,done)`: its own way of fighting, tried before its listed moves (return `true` once it has taken the turn and will call `done`; `foe.n` counts its turns), and `gold:[least,most]`. A person's picture set may have `stand<dir>_<n>` frames for standing still.

Ice (0.8.0): the tile `i` is walked on, and a step onto it goes on in the same direction until something is in the way. Any tile may say `slide:1` for the same, and `keepOff:1` so that people and foes who wander stay off it. A foe on the map with `mini:1` or `flag:'name'` is remembered as beaten, like a boss.

Zones (0.9.0): one big map can be several kinds of land. Give the map `zone:(x,y)=>'name'` and `zones:{name:{pal:'palette', snow:1, variant:'pukem', tree:'pewen' or (x,y)=>'style', battle:{bg:'name'}}}`. The ground of each zone is painted in its palette (and as snow where it says so), trees, rocks and rukas take the zone's art, and a fight uses the zone's backdrop; where two zones meet the border follows a slow noise instead of the tiles. A tile may have `block(x,y,w,h)`: the whole rectangle of that letter is then one object, standing on its bottom edge (a house). `startBattle(party,{bg:'name'})` names the backdrop of one fight. A foe's art may include `attack_<n>`, shown while it rushes at someone. 

Big maps (0.10.0): a map of 2500 tiles or more has no picture of its whole ground. It is painted in squares of 8 by 8 tiles: a square that comes into view is sketched at once (one colour for every 4 by 4 pixels) and then painted properly a few rows each frame, nearest the player first, followed by the squares just out of view; the furthest are forgotten (about 90 are kept). `squares:true` or `squares:false` on a map overrides the size rule, and `paintMs` in `NB.game` is the time spent painting each frame (4 thousandths of a second unless said).

Live tiles and doors (0.11.0): a tile may say `live(c,px,py,x,y)` to draw itself every frame, flat on the ground, after the ground and before people (embers, moving ink, a stone that lights up). A solid tile whose place is listed in the map's `doors` is entered by walking into it, whatever its letter. In a fight a foe's own `turn` may change its body by setting `f.id` and `f.def` to another foe's (the Ñampulkafe pack does this for an oath's second body).

## 8. State, flags, hooks

`S` is the saved game (plain JSON): `hp, lvl, xp, gold, keys, items, roots, flags, gloss, map, x, y, save`. Use `flag('k')`, `setFlag('k')`, `giveItem('id',n)`, `persist()`. Replace stat rules with `NB.stat.maxHP=()=>...` (also `atk`, `def`, `xpNeed`, `levelUp`).

Instead of wrapping engine functions in later files (which the games did, and which is why their file order is so long), a pack listens:

```js
NB.on('mapLoaded', id => {...});   NB.on('battleWon', opts => {...});   NB.on('step', (x,y) => {...});
NB.on('defeat', () => {...; return true});     // return true to replace the engine's own behaviour
```

Events: `ready, newGame, continue, mapLoaded, mapUpdate, mapDraw, step, speed, rest, gateOpen, line, weather, bought, joined, answered, quizAnswered, battleStart, battleDraw, spoken, battleWon, defeat`.

Outdoor maps pass through day, dusk, night and dawn over twelve minutes of play (`day:false` in the game's settings turns it off). Fires, and the doorways of rukas you can enter, glow in the dark. When the weather changes the engine calls `NB.on('weather',(kind,mapId)=>{...})`, so the pack can name it in its own language; `NB.setWeather('rain')` sets it for a story moment.

When a game starts, the engine checks the pack (rows of one length, known letters, exits and foes that exist) and lists any mistake on the title screen.

Other scenes (a minigame, a cutscene): `NB.scene('palin',{update(){...},draw(c){...},a(){...},b(){...}})`, then set `mode='palin'`.

Engine texts: `NB.text({saved:{es:'...',en:'...'}})` replaces or translates any key in `engine/strings.js`.
