# Wren and the Tide-Lamp

[![Make the best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bookingcoconut168/best-point-and-click-game-v3/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bookingcoconut168/best-point-and-click-game-v3/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click game for the [best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Wren, a young bookshop keeper on Tide Street, must light the shop's brass tide-lamp beacon before dawn so the ferry out on the black water can find the pier. The lamp is dry and dark, the map drawer is locked, and only Miso the cat knows where the brass key went. Feed the cat, find the key, open the drawer, oil the lamp, strike the flint — and bring the ferry home.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server). No network needed: every script, image and sound is a file under `game/` or painted/synthesised in code.

- **Click a hotspot** to use it — the harbour window, the tide-lamp, the bookshelf, the fish jar, the candle, the map drawer, Miso the cat.
- **Click an object in the satchel strip**, then click where to use it.
- **Keyboard:** `1–4` select an object · `Tab` cycles hotspots · `Enter` uses the focused one · `Esc` puts an object away · `R` restarts · `M` mutes.
- **Screenshots:** open `game/index.html?shot=cover|fish|drawer|finale` to stage the game at each story beat.

## The puzzle chain

1. Take the dried fish from the jar on the counter and feed it to Miso. She remembers being fed, and bats the brass key off the shelf.
2. Take the brass key and unlock the map drawer: inside are lamp oil and a flint striker.
3. Oil the lamp, strike the flint, light the beacon — the ferry turns for home.

## Layout

- `game/index.html` — the page
- `game/style.css` — page chrome
- `game/src/main.js` — boot, render loop, mouse and keyboard input
- `game/src/scene.js` — the painted bookshop scene
- `game/src/puzzles.js` — the puzzle chain, a small state machine
- `game/src/dialogue.js` — every spoken line, and what Miso remembers
- `game/src/inventory.js` — the satchel strip and its canvas-drawn icons
- `game/src/audio.js` — all sounds, synthesized with the Web Audio API
- `game/src/shots.js` — `?shot=` staging for the screenshots
- `screenshots/` — 4 real renders of the game in a browser (cover first)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the output dir and writes `dossier.json` with `buildDossier`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

All art is painted in code on canvas and all sounds are synthesized live with the Web Audio API — no borrowed images or sound files. MIT licensed.
