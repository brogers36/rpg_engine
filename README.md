# Nodnarb

Nodnarb is a small 2D engine for top-down RPGs that run in a browser, as an installable web app, with or without a connection. It is drawn from the engine that grew inside four games: *Kewün Newen*, *Kuyfi Mapu*, *Ñampulkafe* and *Petu Mongeleiñ*. Its purpose is to be the one shared base for future games, so that a fix or a feature is written once.

**Version 0.20.0 (28 December 2026).** The core every game needs; the games' own base art (per-pixel ground, classic figures, trees, rocks, rukas); and now their drawn art too: people, foes, land objects and battle backdrops are found by file name in a pack's `art/` folder, at twice the detail where the art has it, with day and night, weather, firelight and smoke over the map. Battles are animated: the spoken word flies to the foes, drawn effects play as it lands, foes rush in to strike, and a beaten foe leaves, fades or breaks into pieces. Around them are the systems of a full game: shops and gear, the book, word breakdown (÷), tasks with a guide, warp points, and three save slots. The trilogy's battle rules are in as data: who is spoken to, the ending that agrees, the negative, fliers and armour, special words paid with newen, companions who speak in their turn, and the question that finishes a boss. `tools/import_art.py` brings a game's existing art into a pack. Proven by a small demo game and an automated playthrough (83 checks).

The first piece of a real game now runs on it: `games/nampulkafe/` holds Ñampulkafe's prologue, its open world in three times and its first two chapters, copied from the game's source by a script (`tools/port_nampulkafe.py`) and built as a master copy only (the game itself is untouched).

It does not yet do everything the four games do; `docs/PORTING.md` lists what is in, what is not, and the order of work.

## The one rule

Nothing in `engine/` names a place, a person, a word or an enemy of any game. A game is a *pack*: a folder of data and scripts that registers its maps, people, words, foes, songs and pictures with the engine. The four games had no such line (in Kuyfi Mapu and Ñampulkafe, about 1,900 lines of Kewün Newen's `scripts.js` are still inside the build), and that is what made every fix a four-times job.

## Try it

```
python3 tools/build.py games/demo --out www     # builds the demo into www/
python3 tools/build.py games/demo --master      # testing copy: jump to any map
python3 tools/test.py                           # plays the demo start to finish in headless Chrome (83 checks)
python3 tools/build.py games/nampulkafe --master   # the Ñampulkafe port (prologue and chapter 1), testing copy
python3 tools/port_nampulkafe.py <nampulkafe>/src  # copies the port's story, maps, floors and music out of the game again
python3 tools/test_port.py                      # plays the port in headless Chrome (781 or 782 checks: one depends on which pages the game happens to offer in a reading)
python3 tools/import_art.py <game>/src games/mygame --people millaray --foes kolokolo --land tree_lafken --bg k_cave --vfx amutu
```

Open `www/index.html` in a browser. Arrows or WASD walk; Z, Space or Enter is A (talk, confirm); X or Escape is B (back); M opens the menu; N mutes. On a phone there are no on-screen buttons: tap to talk, hold and drag to walk, two-finger tap to go back, long-press for the menu.

To put the demo online, turn on GitHub Pages for this repository (Settings → Pages → Deploy from a branch → `main`, `/ (root)`); the demo is then at `https://brogers36.github.io/rpg_engine/www/`.

## Layout

```
engine/            the engine (edit these to change every game)
  shell.html       page shell: styles, title screen, dialogue and menu boxes
  core.js          screen and scaling, saved state, languages, the registry packs fill in, hooks
  audio.js         chiptune sequencer and sound effects (all synthesized; no audio files)
  ui.js            dialogue (say), menus (choose), quizzes, banner
  input.js         keyboard and touch
  pixel.js         drawing tools from the games: pixel ellipses, outline, cel shading, noise, dithered ramps
  people.js        the built-in people: the games' classic 18x32 figure generator, driven by a "look"
  props.js         trees (nine styles), rocks and rukas, from the games
  ground.js        the ground painter: every pixel computed from the ground around it; palettes
  art.js           pictures from a pack (sheets, 2x detail); the stand-in foe
  tiles.js         tile kinds and the default tile set (objects are shaded, outlined, and stand in depth order)
  sky.js           day and night, weather (sun, cloud, rain, snow, wind), firelight
  map.js           maps, movement, people on paths, blocks, chests, doors, camera, HUD
  battle.js        the battle stage and turn loop; what a turn is comes from a rule set
  battlefx.js      battle animation: the flying word, drawn effects, strikes, and the ways a foe goes down
  rules_verbs.js   rule set "verbs": the trilogy's battle system as data (roots, endings, negative, effects, newen, companions)
  pause.js         pause menu and settings
  systems.js       shops, gear, the book, word breakdown (÷), tasks, warp points, save slots
  strings.js       the engine's own texts (es, en, pt)
  main.js          title screen and the 60-steps-a-second loop
  master.js        testing tools, only in a master copy
  sw.js            service worker: offline play and background updates
tools/build.py     builds a game folder into a player version, a one-page copy, or a master copy
tools/test.py      automated playthrough of the demo
tools/import_art.py  copies a game's drawn art (people, foes, land, backdrops) into a pack's art/ folders
games/demo/        the demo pack: game.json, game.js, maps.js, songs.js, art/
games/nampulkafe/  the first port: Ñampulkafe's prologue, open world and chapters 1 and 2 (master copy only; see docs/PORTING.md)
docs/ENGINE.md     how to write a game pack (the engine's API)
docs/PORTING.md    what was measured in the four games, what is and is not ported, and the plan
www/               the built demo
```

## Rights

© 2026 Brandon M. A. Rogers. All rights reserved. Everything in `games/nampulkafe/` (text, music, art) is Ñampulkafe's. The demo's Mapudungun lines, its six songs and its drawn art (`games/demo/art/`, from Ñampulkafe) are copied from the games; nothing in them is new.
