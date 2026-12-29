# From four games to one engine

## What was measured (26 December 2026)

Counts are from each repository's `src/` at its current `main`, with lines of embedded art left out (script: line-level comparison of every `.js` and `.html` file; "distinct lines" are code lines longer than 25 characters).

| Game | Source files | Code lines |
|---|---|---|
| Kewün Newen | 85 | 14,323 |
| Kuyfi Mapu | 169 | 23,081 |
| Ñampulkafe | 215 | 27,539 |
| Petu Mongeleiñ | 67 | 9,699 |

- The same 22 file names are in all four (`core1`, `audio`, `ui`, `state`, `maps`, `mapstate`, `maplogic`, `render`, `battle`, `pause`, `scripts`, `boot`, and others).
- 95% of Kuyfi Mapu's distinct lines are also in Ñampulkafe; 115 of their 152 same-named files are identical.
- 68% of Kewün Newen's distinct lines are also in Kuyfi Mapu, 67% in Ñampulkafe.
- Petu Mongeleiñ has drifted: 20% of its distinct lines are in each trilogy game.
- 1,669 distinct lines are in all four games; 8,224 are in all three trilogy games.
- The sequels carry the first game's content: `scripts.js` has 1,915 code lines and `maps.js` 671 in both Kuyfi Mapu and Ñampulkafe, almost all of it Kewün Newen's.
- Ñampulkafe's build joins 213 files in a fixed order. Many later files change earlier ones by wrapping their functions (for example `kuytouch.js` wraps `buildLayers` and `gpix`), so the order is load-bearing and nothing can be taken out alone.

## What Nodnarb 0.18.0 has

Engine: 1887 lines of JavaScript in 22 files, plus the page shell. Taken from the games with the game content removed:

| Part | From | State |
|---|---|---|
| Screen scaling (whole-number blow-up, 256 to 400 wide view) | `core1.js` | ported |
| 2x drawing for pictures with twice the detail | `kuyhd.js` | ported as `hd:2`, for every scene; the games' 2x ground is not (the ground is painted at 1x) |
| Ground painted pixel by pixel (grass, paths, sand, shores, water, rock, floors) | `mapstate.js` (`gpix`, `ctGrass`) | ported and simplified: no lava, city ground, snow, or rounded lake corners |
| Palettes with the games' keys | `mapstate.js` (`PL`, `PALS`) | the mechanism is ported; the games' region palettes are not copied in (they belong in packs) |
| People from a look (classic 18x32 figures) | `retro.js` (`ctCharSpriteRaw`) | ported as is, without the painted filter and seated poses in use |
| Trees (nine styles), rocks, rukas | `retro.js` | ported as is |
| Outline, cel shading, noise, dithered ramps | `retro.js`, `mapstate.js` | ported as is |
| Drawn people at 2x (walk frames per direction, right mirrored) | `kuyhd.js`, `kuyowart.js` | ported; found by file name; seated poses and the re-dyed Liwen are not |
| Drawn land objects at 2x (trees, rocks, rukas, seasonal variants) | `kuyhd.js`, `kuyland.js` | ported for trees, rocks, bushes and rukas; the city objects are not |
| Drawn foes in battle and on the map | `gemini.js`, `gemanim.js`, `kuyart2x.js` | ported: idle frames, white flash and recoil when hit |
| Hero battle poses at 2x (ready, speaking, victory, hurt) | `kuyherob.js` | ported |
| Drawn effects over foes when a root is spoken | `kuyvfx.js`, `kuycore.js` | ported |
| Foes breaking into pieces (Voronoi fracture with falling pieces) | `defeat.js` | the fracture and the fall are ported as one general defeat; the four Santiago bosses' own scripted sequences are not |
| Painted defeat frames for bosses | `defseq.js` | the frames play if a pack has them; the ngen waking before them is game content |
| The word flying to the foes, foes rushing in to strike, leaving, the spin into battle, victory pose | (new) | new in the engine |
| Painted battle backdrops | `kuybgs.js` | ported |
| Day and night, weather, firelight, smoke | `core1.js`, `weather.js` | ported; the weather's Mapudungun names, sounds and weather foes stay in the pack (hook `weather`) |
| Importing a game's art into a pack | (new) | `tools/import_art.py` reads GEMD, KYOW, KYLAND, KYBG, KYART2 |
| Music sequencer, instruments, sound effects | `audio.js` | ported as is (songs are now data in the pack) |
| Dialogue, menus, fading glosses, «?», accidental-tap guard | `ui.js` | ported |
| Keyboard and the no-buttons touch scheme | `maplogic.js`, README | rewritten to the same scheme |
| Save slots, flags, languages (es/en/pt by position) | `core1.js`, `state.js` | ported; one slot is used by the title screen so far |
| Maps as letter grids, edges, doors, stairs, signs, chests, keys | `mapstate.js`, `maplogic.js` | ported |
| Push and pull blocks, plates, gates | `maplogic.js` | ported |
| People on set paths and wandering; visible foes; random fights | `maplogic.js` | ported, simpler |
| Battle stage, turn loop, rewards, levels, defeat | `battle.js` | rewritten as stage plus rule sets |
| Commands: root, who (one or all), ending that agrees; the hint after a wrong ending; Ka rupa | `battle.js` (`pickTarget`, `pickEnd`, `resolve`) | ported as data in rule set "verbs" |
| The negative (-kil-) as its own command | `battle.js` | ported |
| What words do: sleep, fear, fall, come close, step back, come down, break, hold, flee; fliers and armour | `battle.js` (`resolve`) | ported as ten general effects; each game's special cases (seals, dreaming, hidden foes, the weather fights) are not |
| Variety bonus, impersonal words with a rest between uses | `battle.js` | ported |
| Newen and special words (heal, a blow on all, two commands in a turn) | `battle.js` (`SPECIALS`) | ported as data; the wiño and kürüf specials are for the pack to define |
| The question that finishes a boss | `battle.js` (`ngenQuiz`) | ported, with the 30% rule |
| Companions with their own turn and words, strength bars for all | Kuyfi Mapu's party battles | ported in general form; Kuyfi's joint Trawün words and Petu's rules are not |
| Foes with moves (a big blow with a warning, healing, calling another) | `battle.js` (`enemyPhase`) | ported in general form |
| Pause menu, settings | `pause.js` | basic |
| Shop with quantities, gear that changes the hero's numbers | `scripts.js` (`shop`), `state.js` (`GEAR`) | ported; the shop's words come from the pack |
| The book (chillka) with pages gated by flags | `pause.js` (`BOOK`) | ported |
| Word breakdown (÷), unchecked entries only in the master copy | `ui.js`, `desglose.js` | ported, same data format |
| Tasks (küdaw) with a pill and a guide to the place | `kuyquest.js` | ported as data (from/done flags) instead of a hand-written function |
| Warp points | `scripts.js` (`WARPS`) | ported |
| Three save slots | `core1.js`, `boot.js` | ported |
| Master copy | `master.js` | ported |
| Art in content-named files, offline service worker | `build.py`, `www/sw.js` | ported; updates apply on next launch |

New in the engine (not in the games): the pack registry, hooks in place of function wrapping, battle rule sets, a fixed 60-steps-a-second clock (the games step once per screen refresh, so they run faster on 120 Hz screens), a build that checks the code parses and every named picture exists, and an automated playthrough.

## The first port: Ñampulkafe's prologue, open world and chapters 1 and 2 (0.7.0 to 0.9.0, 27 December 2026)

`games/nampulkafe/` is the first piece of a real game running on Nodnarb: all ten halves of the oaths can be played to their end, on the open world, as in the game. It is a master copy only (`python3 tools/build.py games/nampulkafe --master`); the game's own repository was read, never written to, and its live build is unchanged. It was taken from `brogers36/nampulkafe` at commit `068464d`.

**What is in it.** The opening (the fall through the years, the torn oaths), the road of the years with its five rings, meeting and naming Kallfütrewa, the dog walking behind the hero and pointing the way. The open world: Wallmapu, 100 by 92 tiles, walked in three times (Kuyfi, Fantepu, Küpakalechi antü), with its eight cracks in time, its nine places, its eight hidden places, the wekufü of each kind of land, the dog's sense of where each half is, the map of the three times (the Mapu button or V) and the choice of which half he looks for. Chapter 1, all of it: Pire winkul, Pire lof with its eight people, the three rukas, Kura lelfün, the two floors of Pire lolo, the two guardians, the den and the oath Ülkantulayay, and the ending in Pewenray's ruka. Chapter 2, all of it: Kachilla lelfün, the mother and her two sons, the words carried across the land with reportative pi, and the gathering where the talk has to be kept open. All dialogue, every word the player builds or chooses with every explanation of a wrong answer, the task list, the chests, the music, and eleven wekufü with what each does in its turn.

The first half of Kimlayay, all of it (0.11.0): the school yard by day and by night, the kitchen, the classroom, the corridor with its three lanterns that must not see the hero, the lesson in the attic (-l-, to make it happen), the two cellars with their pages stepped on once, their slates with endings, the ink that is drained and filled, the two guardians, Kimlayay and its second body, the ending in the kitchen, and the three things to do on the way (the father's makuñ, the teacher, the five loose pages).

The first half of Wiñolayay, all of it (0.12.0): the streets of Concepción with the game's painted houses and shops, the bakery, the green house without its door, the two floors of the terminal (stops that lead to the stop of the same colour, shutters that ask for -tu-, boarding gates of which one in each group tells the truth, boards lit in order kiñe, epu, küla), the turnstile, the bus, Wiñolayay and its second body, the ending at the green door, and the three things to do on the way (the father at the bus stop, the radio host, the weaver).

The first half of Tukulpalayay, all of it (0.13.0): the yard by the lake, the room with its five sheets, the same room as it was (five visits, each with its grammar: -ke-fu-, -we-ke-la-, petu), the six chairs to be given their names, the two floors inside the wardrobe (sleeves that lead elsewhere, a radio and four frames that answer backwards, mirrors of which one remembers well, a covered chair to push, doors that ask for -kefuy and -wekelay), Ellkafe, Katrütufe, Tukulpalayay and its second body, the ending with the picture of the full table, and the three things to do on the way (Nekul's fish, the buyer, the five photographs).

The second half of Ülkantulayay, all of it (0.14.0): the yard in Puel mapu and its six tasks (bread, firewood, grass, potatoes, the three cows pushed into the corral, the loom), each giving back a line of the song and a voice of the music, with the grammar the game asks at each turn (the noun inside the verb, its order, -fi- with something in particular, once and done without -ke-); the song sung all together, the wind that takes it, the two floors of the cave of the wind (the floor that carries you, whirlwinds, a rock with a voice, doors that ask for -mamüllken and -fiñ), Katrükürüfe, Ellkaülfe, Ülkantulayay on this side and its second body, the ending with the picture of the kitchen, and the three things to do on the way (the mate that goes round, the guitar's strings, the neighbour).

The second half of Nütramkalayay, all of it (0.15.0): the square of Temuko in the days to come, the tower with its lift and four flats, the four messages carried from one to the next (what arrived is shown in the air; the player finds what the machine did to it, puts back what was said, and reports it with pienew, pieymew, pifiñ and at last pieyu), people who lose the device and get their own face back, the two floors of the shaft of the messages (screens with a claim, a smiling pillar that says four words, shafts of light, doors that ask for pienew and pieymew), Dungulelfe, Allkütufe, Nütramkalayay in its suit and its second body, the ending with the picture of dinner at seven, and the two things to do on the way (the three boxes that answer for people, the five sacks of seed sown in front of the tower).

The second half of Kimlayay, all of it (0.16.0): the yard under the forest, the door that reads its visitor, the machine's lesson to six empty benches and its board of five things that are not there, the four proofs brought from outside (each with its grammar: ngerkey for what is only just found out, ngey for what you saw yourself, mülerkey for what you were told and for how an epew begins), the four children found in the bushes, the children sitting down and Kimürkelan, the school going dark, the room where the machine sleeps and its hatch, the two floors of the archive (a floor where everything slides to its place, pages with a claim, a cradle that says four words, doors that ask for -rkey and -ürkelan), Rakife, Wirife, Kimlayay with its globe and its second body, the ending with Kimelaeyu and the picture of the first lesson outdoors, and the two things to do on the way (the five pages of Likan's copybook, the four kaskawilla).

The second half of Wiñolayay, all of it (0.17.0): the shadow over the towers and the basket up from the open world, the deck of Concepción in the air with its houses, towers, propellers and people, the wheelhouse and Ayinray, the chart of five stretches got from five people (each with its grammar: -me- for going and coming back, -pa- for coming here, -pu- for there), the wheel turned four ways in the chart's order, the storm, the hatch, the two floors of the engine (belts that carry the hero, the machine that is answered backwards, the shutters that read a translation, two konew, the two minibosses), Wiñolayay at the wheel with the second half of the oath, the landing, the green door and Zoila's board, and the side tasks (three suitcases, five saplings, the board, the map, the old man who counts). `tools/port_nampulkafe.py` copies `src/namco.js` whole into `co.js`. The deck is the chapter's own drawing: it wraps the games' `hdGround` to paint its floor with the forest going by below; `compat.js` gives a do-nothing `hdGround` and the floor picture (`art/tiles/cub_0`), and `port.js` draws what the wrapper returns from two tiles of the pack (the air `å`, not walked on, and the deck floor `đ`). The fights of the engine use the game's paintings `motor` and `rueda`; the ending shows `llegada`. Not carried: the engine floors' painted floor and wall tiles (the engine's are used), faces, the foes' walking frames. One correction to `tools/import_art.py`: since 0.15.0 a loop reused the name of the argument list, so `--nm24` and `--bg` given in the same run as any other option were silently skipped; nothing shipped was affected (the earlier runs that needed them predate it or used `--qbg`), and it was found here because the three paintings were missing after the first import.

The second half of Tukulpalayay, all of it (0.18.0): the smell of bread with mint on the open world and the way onto the pier, Viña over the water with its six empty chairs, Suyai who counts them, the six habits and who taught them (each with its grammar: kimeleymew, kimelenew, kimeleyew, eluenew, pienew, kimelfiñ) and whose they were (-ke-fu-), the names lit on the chairs, Kayungefuingün, the tide going out, the trapdoor, the two floors of the drowned streets (whirlpools, the conch answered backwards, the curtains of shells that read a translation, two konew, the two minibosses), Tukulpalayay the diver with the second half of the oath, the sea coming back, Tukulpape and Tukulpaeyu, the seventh chair, and the side tasks (the flower clock, five bottles, the plinth). `tools/port_nampulkafe.py` copies `src/namvi.js` whole into `vi.js`. The pier is the chapter's own drawing, as the deck of the flying city is: its three seas (as it is, with the tide out, at the end) come from its wrapper of `hdGround`, over the planks picture `art/tiles/mue_0`. The place of the fights under the sea is also the chapter's own painting (its wrapper of `buildBG`, over `art/tiles/mar_0` and `anc_0`): `compat.js` gives it an empty canvas to start from when `port.js` asks, and `port.js` draws the result through the engine's `cfg.battleBg`. The ending shows `fiesta`. `tools/import_art.py` now reads `namlastdata.js` for painted people, and takes a place's door (table `d`) with `--things`. Not carried: the glints on the water around the pier (the chapter looks for the letter `~` in the map, which the port has replaced), the pushed blocks drawn as shells (the engine's block is shown), the trapdoor's own look (the engine's stairs tile is shown), the floors' painted floor and wall tiles, faces, the foes' walking frames.

**What the game has after the ten halves, not ported:** the end (`namfin.js`: the kimün chillka, the five readings, the way home), the chase (`namchase.js`) and the last battle through time (`namepic.js`, `namepicb.js`); and beside the main road: the other languages and San Pedro de la Paz (`namka.js`, `namsp.js`), Candelaria and Carmen Lienkura's house (`namcand.js`), the neighbours (`namvec.js`), the kutama (`namkutama.js`), companions of the road (`namguest.js`), Kallfütrewa in battle and crossing time (`namdog.js`, `namjump.js`), the things of the old classroom and the country (`namcosas.js`). On the master copy, answering the tenth half leaves the player on the open world with nothing further to do.

**How it was carried.** Nodnarb kept the games' text helpers (`say`, `choose`, `L`, `N`, `S.flags`, `persist`), so the story did not have to be rewritten. `tools/port_nampulkafe.py` copies out of the game's source, character for character: the story functions and map definitions of the prologue and chapter 1 (story.js 240 lines, maps.js 249), `src/kuycaves.js` whole from its floor builder on, with the games' own drawings of its floor tiles (caves.js 220), `src/namkim.js` whole (kim.js 327), `src/namconce.js` whole (conce.js 203), `src/namtuk.js` whole (tuk.js 344), `src/nampue.js` whole (pue.js 286), `src/namtem.js` whole (tem.js 286), `src/namfu.js` whole (fu.js 285), the stones lit in order from `src/scripts.js`, and the terminal's stops, gates and painted-town code from `src/nammove.js`, the world's three maps (worlddata.js), `src/namworld.js` whole except its own renderer (world.js 280), `src/namkach.js` whole (kachilla.js 147), the words of chapter 1's bosses (foedata.js 30) and the music (songs.js 57). No line of Mapudungun was typed again. `compat.js` (86 lines) says what the games' own names are on Nodnarb, and gives a stand-in for each function of the games' engine that the copied files wrap (`drawMainMarks`, `kyEraTint`, `kyEnemyAct`, `openAtlas` and others), so the wrappers are copied as they are. `port.js` (83 lines) turns the games' maps into Nodnarb maps, says the world's kinds of land to the engine as zones, and calls the wrapped functions from the engine's hooks. `foes.js` (69 lines) and `game.js` (78 lines) are written for Nodnarb, with their words and numbers taken from the game; the four wekufü of the open world take their turns from the game's own `kyEnemyAct`, through an adapter. The pack has 345 pictures, brought by `tools/import_art.py`.

**What the port needed from the engine** (all general, documented in `docs/ENGINE.md` section 7b): word building and word choice with explanations, typed names, followers, things with their own drawing, speech bubbles, overlays, snow ground and season variants of land art, a colour cast per map, ruka doors, chests that run code, lines before a map fight, a foe's own turn, tasks from a function (0.7.0); ice that is slid on and that wanderers keep off, and guardians remembered as beaten under their own flag (0.8.0); zones inside one map (palette, snow, kinds of tree, season art and battle backdrop by kind of land, with borders that follow a slow noise), a rectangle of one letter drawn as a single object (the houses), a backdrop named by the fight, and a foe's own picture for its rush (0.9.0); tiles that draw themselves every frame, and any solid tile as a door (0.11.0); the ground of a big map painted in squares as the player comes near (0.10.0), which took entering the world from about a second to a few hundredths (measured in headless Chrome on two cores: 1247, 923 and 1019 ms for the three times before, 41 ms after, with the squares in view sketched at once and properly painted over the next frames). The echo stones, the slab and the konew door stayed in the pack, as tiles the pack defines.

**What is different from the game, or missing.** These are known and deliberate, and each is a line of future work:

- The game's drawn water, wheat and bushes of the open world are not carried (the engine paints its own), the houses of the days to come do not have their violet windows, the fights there do not have their violet night, and there is no weather out in the world.
- Backdrops of fights in the world: the game names them by kind of land; the port shows the drawn backdrop I judged nearest for each (`KY_BGS` in compat.js: cordillera, field, forest, pampa, city). These are my choices, not the game's.
- The city's ground (sidewalk, asphalt, fenced lawn) is painted by the pack in a simple way, not by the game's street painter; benches, cars, the bus shelter and lamps are the game's drawing code, and the houses are its painted pictures (also now in the school yard and in the towns of the open world). The street south out of Concepción leads to a visit that is not carried (`src/namsp.js`), so here it is only the edge of the map.
- In Puel mapu the cows stand still and move a step at a time when pushed; the game's walking cows (`NMCOW`) are not carried. The floor that carries you in the cave of the wind is the engine's sliding tile with the chapter's own wind drawn over it.
- Temuko's square is drawn by day, with the same simple street as Concepción; the game's neon night (`cyber`) is not carried. The fights that could catch you near Temuko on the world still use my picked backdrop, not the chapter's painting of the square.
- The foes of chapters 1 and 2 and of Temuko are now the game's larger frames (`NMFOE2`), where before 0.15.0 the port used the smaller ones of the same drawings.
- A foe's armour (crossed arms, a straight ruler) is said but does not lessen blows, because the engine's battle has no armour.
- The other two halves, and the seven visits to other languages (`src/namka.js`), are not carried. Where the dog finds one of those halves the game's own line says that its story is not built yet; in the game most of them are.
- The people of the stories (48 so far, 55 picture sets: Pewenray, Rayen, the mother and her sons, the school's children, mother, teacher and father, Zoila, Pamela, Anselmo, the old man and the radio host, the twelve of the quiet house, the six of Puel mapu the seven of Temuko, each with and without the device, and the six of the school of the machines) are the game's painted people (`NMPEO`), walking in three directions. Until 0.12.0 the port showed them with the looks the game only falls back to while a picture loads (`NMPFB`); that was my misreading of the source, now corrected. Their faces do not change while they speak (the game's `em` frames are not carried).
- Battles run on Nodnarb's verb rules, not on Kuyfi Mapu's battle (Trawün, Wewpin, Kimün, the weather words). The eleven wekufü keep their health, strength, rewards and the words of their moves, but a blow's size follows the engine's rule, and their habits (`KY_HABIT`) are not in. `tripa-` does nothing, because fog is not in the engine. The hero's special words are a stand-in (Lawentun only). The oath's question comes when its strength runs out (the engine's boss question), with the game's two questions; its Wewpin exchange and its resistance to special words are not in.
- Under the ground the special tiles (pages, ink, slates, levers, echo stones, icicles, mirrors, frames) are the game's own drawing code, run as it is; the floor and walls are still the engine's, in the map's palette (the game's painted floors and walls of each place, its table `t`, are not carried), and the ice is the engine's tile. Fights under the ground use the game's painted backdrop of each chapter (ice, school, terminal, wardrobe, cave of the wind, and Temuko's shaft and the archive from each chapter's own data: `src/namthings.js`). Until 0.13.0 the port used an older cave backdrop for all of them, and the code-painted cellar backdrop of `src/namkim.js`, which the game itself replaces, was wrongly listed as missing. Above ground the world's fights still use backdrops I picked. The piece of piwke lying on a floor is this pack's small drawing.
- In the school the lantern bearer is the game's small drawing. The night in the yard and corridor is the game's own code. The game's hint line for this half (`guideHint`) is not shown.
- Mürke heals the hero by 4, its share in the game; the part that goes to Liwen has no one to go to.
- The two tunnels through the years are simpler drawings than the game's; the kuku's four beats during the fall are not shown.
- Not drawn: fog on the road of the years, seated people, people at work (weaving, chopping wood), the foes' own walking frames (they show their battle picture small, as the engine does for any foe), the cold tint of the snow years, the ring pictures (the rings are the game's own drawn-by-code fallback).
- Naming the dog has no list of suggested names.
- Level scaling by region, play statistics (`track`), hints on or off, and the hero's hard mode are not in.

**Five things seen in the game's source while porting** (the game was not changed):

- `n1Door` and the two wrappers around it in `src/namch1.js` look for a stone door at 10,5 of the lower floor. Since the floors were redrawn that place is plain floor, and the door the player meets is the konew at 16,5, so `n1Door` and its explanations of the wrong answers are never shown. The port follows what the game does (the konew).
- `src/namconce.js` names three songs, `nmWaria`, `nmTerm` and `nmOathW`, that no file of the game defines (searched in every file of `src/`); `src/namsp.js` also names `nmWaria`. `playSong` of a name that is not there plays nothing, so the city, the terminal and the fight with Wiñolayay are silent in the game, and they are silent here too.
- In `src/namtuk.js`, `tkKuy` looks at Nekul's fish before it looks at whether Küyenray has been greeted: a player who talks to Nekul first is given her lines about the fish before her first «Mari mari. Anünge.»
- In `src/namtem.js` the sixteenth row of the square (`tm_plaza`, the one with the fountain) is 35 letters long where the others are 36; the port fills it out with one tile of floor.
- The den's way in (`entry` and `up`, 8,10) is the tile of its brazier in `KYROWS.n1_den`. The port sets the hero down on the nearest free tile instead.

**How it is checked.** `python3 tools/test_port.py` plays it in headless Chrome: 675 checks, from the title through the open world, chapter 1 with its cave, chapter 2, the school, Concepción, the quiet house, Puel mapu, Temuko, the school of the machines, Concepción in the air and Viña over the water, to a saved game back on the road of the years. One of them searches the ice of the upper floor with the engine's sliding rule and confirms that the key and the far side can both be reached.

## What it does not have yet

Each of these exists in one or more of the games and has to be lifted, generalized and tested before that game can run on Nodnarb:

1. Parts of the drawn-art pipeline: seated people, enemies' walking frames on the map (`walkdata.js`), cutscene bodies and busts, 2x ground, and the special ground kinds other than snow (lava, city). Animals with their own frames came in 0.7.0 (`--anim`, `--nmdog`).
2. Boss stages (several forms, seals, barriers), each game's scripted boss defeats, the battle tutorial, level scaling by region, and the play statistics the games keep (`track`).
3. Summoned animals, Kuyfi Mapu's joint words, Petu Mongeleiñ's own rule set.
4. Cutscenes and films, the opening, end credits.
5. Ambience sounds (waves, rain, wind).
6. The atlas, the arena, the nemülwe and trawün rukas, special gear effects (the trutruka's stun, the lafkenkura's recovery).
7. The update banner inside a running game, online sync.
8. Android APK and desktop (Steam) wrappers, GoatCounter, the website and manual tooling, the review-spreadsheet tools.
9. Minigames and special scenes (palin, the tower climb, the time stream, the metro).

Items 9 and most of 4 are game content and should stay in their packs; the engine only needs to give them a scene to run in (`NB.scene`).

## Order of work

1. **Now (done):** core engine, demo, tests.
2. **Graphics layer:** done through 0.3.0 for the map and for still battle art. Battle animation came in 0.4.0. Left: seated people, animals, enemies walking on the map, 2x ground.
3. **Battle layer:** done in general form through 0.6.0 (animation, the verb rules, companions, the boss question). What is left is each game's own special cases, which are best lifted while porting that game.
4. **Systems:** shops, gear, book, breakdown, tasks, warps and slots are in (0.5.0). Left: update banner, APK and desktop wrappers.
5. **Move Ñampulkafe onto Nodnarb** (the prologue, the open world and all ten halves are done, 0.18.0; what the game has after them is not ported: the end `namfin.js`, the chase `namchase.js`, the last battle `namepic.js` and `namepicb.js`, and the extras listed above), chapter by chapter, behind a master copy, keeping the current build live until the Nodnarb build passes a full playthrough. Remove the Kewün Newen content it still carries as part of the move.
6. **Kuyfi Mapu**, which shares 95% of its code with Ñampulkafe.
7. **Kewün Newen** only after its release, since it is in beta testing and a port risks regressions that testers would hit.
8. **Petu Mongeleiñ** last; with its own rule set it may share only the lower layers.

Until a game is moved, a fix still has to be made in that game's own repository. The engine pays off from the first *new* game, which can start on it today, and for each existing game from the day it is moved.
