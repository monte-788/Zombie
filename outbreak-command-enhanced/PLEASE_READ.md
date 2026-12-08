# Outbreak Command - please read first

A top-down zombie-survival / base-defence game that runs in the browser. No build step, no
server, no packages: **open `index.html`** and play. All code is plain JavaScript that shares
one global scope.

---------------------------------------------------------------------------------------------

## 1. The game in two minutes

* You run a shelter in a ruined city. Zombies roam, and a **horde** attacks from one side on a
  timer (the HORDE countdown at the top).
* You **call backup** (trucks with soldiers or police) with supplies/radio calls, **rescue
  civilians** and bring them to the shelter, and **clear every building** (each building is a
  small interior mini-game with sleeping zombies and loot crates).
* Civilians do **jobs** (farm = supplies, workshop = ammo, clinic = healing, repair = fixing
  buildings). They eat **rations**; if supplies run out they starve/leave.
* In the north-east there is a hostile **survivors compound**. It shoots at anything in range.
  Winning = every building cleared **and** the compound destroyed.
* You lose if the shelter is overrun (contamination 100%) or every soldier is dead.

### Top bar (top left)
| Bar | Meaning |
|---|---|
| **Safety** | Drops while zombies are inside the base, recovers slowly. Under 50% civilians work 50% slower (stress). |
| **Food** | Is there enough supplies for the coming rations? Enough / LOW / NOT ENOUGH. |
| **Soldiers** | Squad condition. Flashes faster and turns red the more soldiers are hurt or lost. Beeps when only one soldier is left. |

The **⋮ menu** (top right) holds the soldier list and the sound switch.

### Command center and Commander
Build a **Command center** (BUILD tab, one allowed) and hire a **Commander** (CMD tab, 20
supplies). While he sits in his office he:

1. makes every soldier or officer **under 50% health Retreat** to the shelter,
2. sends all soldiers to **defend the shelter** when zombies are inside / at the gap,
3. sends the closest soldier to **back up** anyone losing health fast (or pulls them out when
   it is too dangerous, e.g. near the survivors compound),
4. with 5+ soldiers and a calm shelter: sends two-soldier **rescue** teams and squads that
   **clear buildings in the background** (no interior screen),
5. sends soldiers that were idle for 20 s to stand in a **guard line in front of the shelter** (they only go *inside* the shelter to heal when under 50% health).

"Send out" takes him outside under your control; if he is idle and not fighting for ~3 s he
walks back to his office. Anything *you* order a unit to do overrides the Commander.

### Controls
Mouse/touch: tap = select/move, double-tap civilian = rescue, drag = pan, wheel/pinch = zoom,
Shift+drag = box select.
Keyboard: `1` truck, `2` police, `Space` select all, `F` attack, `G` guard, `T` patrol,
`E` rescue, `R` retreat, `Q` **defence line** (selected soldiers, or everyone healthy, line up in front of the shelter on guard + radio voice), `B` barricade, `W` `A` `S` `D` / arrow keys pan, `Esc` cancel, `M` radio, `H` help. A full-screen button sits under the zoom buttons and in the ⋮ menu.

---------------------------------------------------------------------------------------------

## 2. Files and folders

```
index.html            page layout, HUD, radio panel, help text, <script> list (load order!)
style.css             all styling
map-data.js           the city map (roads, buildings). Edit it with editor.html
editor.html           visual map editor - exports a new map-data.js
sprites.js            GENERATED sprite images (base64). Do not edit by hand
assets/sprites/*.png  the sprite sources (transparent, facing DOWN; the new looks are 128x128, the old ones 80x80)
tools/build_sprites.py  regenerates sprites.js from assets/sprites/
voices.js             GENERATED voice lines (base64 MP3). Do not edit by hand
assets/audio/*.mp3    the voice line sources (defence.mp3 = the Q key call-out)
tools/build_audio.py  regenerates voices.js from assets/audio/
menu-bg.png           main-menu background
js/                   the game code (see below)
```

### The code modules (`js/`)
They are listed in **load order** (see the bottom of `index.html`).

| File | What is inside |
|---|---|
| `looks.js` | Turns `sprites.js` into images and hands out random looks (`pickLook`, `unitImg`, `zomImg`, `civImg`). |
| `world.js` | Canvas, grid constants, map loading, background/city painting. |
| `state.js` | Collision helpers, camera, **global game state**, unit stats (`LIM`), costs (`COST`), civilian **jobs**. |
| `core.js` | `say()` messages, build mode, **pathfinding** (`path`), movement (`mv`, `step`), `reset()`, unit/zombie factories `mk()` / `zb()`, truck calls. |
| `update.js` | **`update(dt)`** - one simulation step. Start here to understand the game. |
| `render.js` | `draw()` - renders the world and the HUD text each frame. |
| `input.js` | Quick-bar buttons, taps/clicks on the map, selection, rescue orders, zoom, radio tabs. |
| `zombies.js` | Zombie navigation (`zgo`, `hordeMove`) and `horde()` spawning. |
| `orders.js` | Placing buildings/barricades, radio panel text (`ui()`), soldier roster, **unit behaviour `modes()`**, movement orders. |
| `audio.js` | Synth sound effects (`sfx`), engine/siren loop, `radioVoice(name)` (plays a voice line from `voices.js`). |
| `ui.js` | Tutorial quests, help window, **keyboard controls**, selection box. |
| `placement.js` | Build placement validity (`gcheck`) and the ghost preview. |
| `survivors.js` | The survivors compound (towers, siege zombies, `enterOrder`). |
| `interiors.js` | Building interiors: `genInterior`, the interior simulation `iupdate`, drawing, `checkWin`. |
| `actions.js` | Zombie specials (scream), specialists, feeding, scouting, diplomacy, intel. |
| `menu.js` | Main menu, difficulty, music, full-screen toggle. |
| `safety.js` | Safety/stress, the 3 stat bars, `separate()` (units/zombies cannot stand on each other). |
| `commander.js` | Command center + Commander AI + background building clears. |
| `main.js` | Start-up. **Must load last.** |

### Important: how the split works
All `js/*.js` files are classic scripts sharing **one global scope**, exactly like one big
file. Top-level `const`/`let`/`function` in one file can be used by all the others **at run
time** (inside functions). But code that runs **while a file loads** can only use things from
files loaded *earlier*. A function declared in a later file is not available yet. Example that
breaks: `$('x').onclick = laterFunction;` - write `$('x').onclick = () => laterFunction();`
instead. When you add a file, add its `<script>` tag in `index.html` in the right place.

---------------------------------------------------------------------------------------------

## 3. Main data (all globals, defined in `state.js` / `core.js`)

| Name | What |
|---|---|
| `U` | your units. `u.k` = `'s'` soldier, `'p'` police, `'m'` Commander. Fields: `hp, x, y, path[], mode, auto, sel, task, carry, look, cm` |
| `Z` | zombies: `hp, big, kd (2=boss), ty ('r' runner, 'p' spitter, 'm' screamer), h (horde), look` |
| `C` | civilians: `saved, dead, f (escort), look, bite` |
| `S` | shelters (usually one). `F` facilities (`k`: `h` hospital, `d` depot, `t` tower, `r` radio, `q` command center) |
| `P` | incoming trucks. `BD` buildings (`done`, `in` units inside, `I` interior, `bg` squad clearing) |
| `SVS`, `SVT`, `SV` | survivors, their towers, compound position |
| `INT` | set while *you* are inside a building. The outside world is frozen then |
| `CMD` | Commander state (`on`, `in` office, `u` his unit, `dcool` defence timer, `st` status text) |
| `sup`, `ammo`, `saved`, `time`, `nextH`, `SAF` | supplies, ammo, civilians saved, game seconds, next horde time, safety % |
| `LIM` | per-unit-kind stats `{hp, sp (speed), rg (range), dm (damage), cd (cooldown)}`; `COST` building prices |

### The loop
`loop()` (audio.js) calls `update(dt)` then `draw()`. `update` order, roughly: spawn zombies and
hordes -> your units (`modes()`, shooting) -> zombies (target choice, `zgo`) -> `separate()` ->
survivors -> facilities -> `cmdTick` (Commander) -> shelter contamination -> `safetyTick` ->
jobs -> civilians -> background squads (`bgSquads`).

---------------------------------------------------------------------------------------------

## 4. Common edits

**Add or change looks (sprites).** Put a 80x80 transparent PNG (character facing down) in
`assets/sprites/` named `soldier_NN.png`, `police_NN.png`, `zombie_NN.png` or `civilian_NN.png`,
then run `python3 tools/build_sprites.py`. Any size works (they are drawn at ~26-32 px), but use 128x128 or bigger so they stay sharp on high-DPI screens. It joins the random pool automatically (the
`_00` files are the original game looks). Delete a PNG and re-run to remove a look. `brute.png`,
`boss.png` and `survivor.png` are single designs.

**Change a balance number.** Unit stats: `LIM` in `state.js`. Prices: `COST` in `state.js`.
Civilian spawn rate / cap: `civTick` in `state.js` and `MAXCIV`. Horde timing: `nextH` in
`core.js`/`update.js`. Safety drain/recovery: `safetyTick` in `safety.js`. Commander cost:
`COMMANDER_COST` in `state.js`.

**New building type.** Add a price to `COST`, a button in `index.html`, a `startBuild` kind,
the sprite in `render.js` (look for `f.k==='q'`), and the preview colour in `placement.js`.
Use `isBF(f)` if zombies should attack it.

**New Commander behaviour.** All decisions are in `cmdThink()` (twice a second, only while he
is in his office). Per-unit orders live in `u.cm = {t:'def'|'bk'|'clr'|'home'|'resc'|'rtn'}` and
are executed by `cmdUnit()`, which `modes()` calls every frame. Release with `cmdFree(u)`,
send home with `cmdHome(u)`. Squads that clear buildings run inside `bgTick()` and reuse the
normal interior simulation `iupdate(dt, building)`.

**Add a voice line.** Put `name.mp3` in `assets/audio/`, run `python3 tools/build_audio.py`, then call `radioVoice('name')`.

**Edit the map.** Open `editor.html`, edit, download `map-data.js`, replace the old one.

---------------------------------------------------------------------------------------------

## 5. Why do units walk back to the shelter on their own?

That is the Commander. While he is in his office he sends a soldier home ("H" in the roster)
when: it has been idle (no order, no mode, not selected) for 20 s; a backup/rescue/clear order
finished or was cancelled or the shelter attack is over. Those soldiers stand in a guard line in
front of the shelter (`frontLine()` in `orders.js`, same formation as the Q key). Only soldiers
under 50% health are sent *into* the shelter (Retreat) until they are healed. Orders you give (move, Attack, Guard, Patrol, Rescue...) always cancel his order
for that unit. Units on Guard/Attack/Patrol are left alone except in emergencies.

---------------------------------------------------------------------------------------------

## 6. Testing without playing

Open the page in a browser (or Playwright). After pressing Start, run in the console:

```js
menuOpen = true;                 // stops the real-time loop
for (let i = 0; i < 200; i++) update(0.05);   // simulate 10 seconds
```
Everything is global, so you can create units (`U.push(mk('s', 200, 560))`), zombies
(`Z.push(zb(300, 600, false))`) or set `sup = 100` and inspect `CMD`, `Z`, `U` directly.
