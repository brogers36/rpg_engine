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

## What Nodnarb 0.6.0 has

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

## What it does not have yet

Each of these exists in one or more of the games and has to be lifted, generalized and tested before that game can run on Nodnarb:

1. Parts of the drawn-art pipeline: seated people, enemies' walking frames on the map (`walkdata.js`), animals (`animdata.js`, `kuyanimdata.js`), cutscene bodies and busts, 2x ground, and the special ground kinds (snow, lava, city).
2. Boss stages (several forms, seals, barriers), each game's scripted boss defeats, the battle tutorial, level scaling by region, and the play statistics the games keep (`track`).
3. Companions walking behind the hero on the map, summoned animals, Kuyfi Mapu's joint words, Petu Mongeleiñ's own rule set.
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
5. **Move Ñampulkafe onto Nodnarb**, chapter by chapter, behind a master copy, keeping the current build live until the Nodnarb build passes a full playthrough. Remove the Kewün Newen content it still carries as part of the move.
6. **Kuyfi Mapu**, which shares 95% of its code with Ñampulkafe.
7. **Kewün Newen** only after its release, since it is in beta testing and a port risks regressions that testers would hit.
8. **Petu Mongeleiñ** last; with its own rule set it may share only the lower layers.

Until a game is moved, a fix still has to be made in that game's own repository. The engine pays off from the first *new* game, which can start on it today, and for each existing game from the day it is moved.
