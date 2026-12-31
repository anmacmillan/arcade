# Moblox Classic Roblox Upgrade — Design Spec

Date: 2026-12-31
Target directory: `/Users/alexandermacmillan/Projects/arcade/moblox/`

## 1. Goal & Audience
Upgrade Moblox (a 3D Three.js Sky Obby & Pet Plaza played on iPad Safari and Mac, including offline on the Eurostar) so it feels genuinely fun and unmistakably like classic Roblox for Margot (9) and live co-op with Manon.

## 2. Architecture & Module Boundaries
Zero build step; native ES modules in `moblox/` all precached in `sw.js` (`CACHE = 'moblox-v4'`).

1. **`state.js`** — Persistent state, catalogue, audio & music
   - Backwards-compatible `loadSave()` / `persist()` on `moblox.save.v1` adding:
     - `username` (default `'Margot_Star'`, editable on portal or shop)
     - `rebirths` (int, default `0`; coin multiplier `1 + rebirths * 0.5`)
     - `owned.gear` (array, default `['cola']` so player has 1 fun toy immediately on hotbar; `speed`, `gravity`, `carpet` purchasable with coins or Plaza pads)
     - `eq.gear` (string or `'none'`)
     - `musicOn` (boolean, default `true`)
     - `shiftLock` (boolean, default `false`)
   - `PRESETS`, `CATALOG` (`pets`, `wings`, `hats`, `trails`, `gear`), `EMOTES` (`dance`, `wave`, `cheer`, `sit`, `flip`), `QUICK_CHATS`.
   - `SFX` (jump, dblJump, bounce, boost, coin, chest, buy, checkpoint, glass, oof, win, rebirth, cola, coil, climb, emote) + toggleable procedural WebAudio upbeat Roblox-style pentatonic synth loop (`toggleMusic`, `startMusicIfEnabled`).

2. **`avatar.js`** — Blocky R6 Rig, Gear Visuals, Emotes, Overhead UI & OOF Shatter
   - `buildRobloxAvatar(style, eq, opts)`: builds classic R6 blocky rig (head with smile/eyes, torso, arms, legs, hair, hat, wings, floating pet) PLUS:
     - **Visible 3D Gear**:
       - `speed`: glowing red helical coil around right arm
       - `gravity`: glowing cyan/blue helical coil around right arm
       - `cola`: red/gold Bloxy Cola can held in right hand
       - `carpet`: colourful hovering magic carpet mesh under feet (visible while gliding or equipped)
     - **Overhead 3D Nametag Sprite**: shows username + rebirth crown icon (`👑2`) when `rebirths > 0`, and optional small stage tag.
     - **Overhead 3D Speech Bubble Sprite**: `setAvatarSpeech(av, text, ttl)` shows a crisp rounded Roblox chat bubble above the nametag and auto-fades after `ttl` seconds.
   - `animateAvatar(av, state, dt, clock)`: handles walk swing, jump pose, truss-climb alternating arms/legs, wing flap, pet bob, cola sip animation, and all 5 emotes (`dance`, `wave`, `cheer`, `sit`, `flip`).
   - `spawnOofRagdoll(scene, x, y, z, facing, style)`: spawns 6 detached blocky limbs (head, torso, 2 arms, 2 legs) with outward velocity, spin, and gravity that tumble and scatter for ~1.1s before cleaning up cleanly.

3. **`world.js`** — Interactive Pet Plaza & 20-Stage Sky Obby
   - Builds all platforms, hazards, coins, secret chests, truss ladders, plaza props, checkpoints, and summit rebirth portal into a `world` Three.js group, returning structured arrays (`platforms`, `hazards`, `coins`, `chests`, `trusses`, `pads`, `checkpoints`, `discoTiles`, `fountainCoins`, `rebirthPortal`, `summitTrophy`, `botWaypoints`).
   - **New textures**: scrolling `CONVEYOR_TEX` (yellow/black animated arrows), `LAVA_TEX` (glowing molten neon lava), `TRUSS_TEX` (classic grey X-brace Roblox truss ladder).
   - **Interactive Pet Plaza (Stage 1)**:
     - Expanded pastel plaza with rainbow arch, stylized trees, **Rainbow Disco Dance Floor** (3x3 colour-cycling tiles; stepping on it plays celebratory chime & triggers optional dance prompt), **Giant Green Trampoline**, **Coin Fountain** (periodically pops 3 collectible +3 coins around its rim), and **6 Tycoon Step-to-Buy Pads** (`👻 Ghost Pet 30`, `⚡ Speed Coil 40`, `🌀 Gravity Coil 50`, `👑 Crown 40`, `🦋 Fairy Wings 45`, `🪄 Magic Carpet 75`).
   - **20-Stage Course**:
     1. Pet Plaza (Start)
     2. Pastel Stones (classic stepping stones)
     3. Slime Springs (bouncy green pads)
     4. Lava Sweepers (spinning red laser bars)
     5. Conveyor Rush (scrolling conveyor belts pushing sideways/backward)
     6. Sky Ferries (moving X & Z platforms)
     7. Glass Bridge (real vs fake shattering glass + Secret Coin Chest #1 off to left)
     8. Lava Floor Beams (glowing kill-brick lava pool with narrow safe stepping beams & trusses)
     9. Turbo Runway (blue speed boost pads)
     10. Truss Skyscraper (classic Roblox grey truss ladder vertical climb!)
     11. Rainbow Fade (fading rainbow tiles)
     12. Rolling Boulders (bridge with rolling neon-red boulders to jump over)
     13. Laser Carousel (twin rotating laser bars + Secret Coin Chest #2)
     14. Twilight Gate (transitions sky to Gothic Midnight + lanterns)
     15. Haunted Tombs (diagonal gothic jumps + coin line)
     16. Ghost Bridge (patrolling spooky ghosts)
     17. Checkerboard Memory (alternating disappearing checkerboard tiles)
     18. Crumbling Crypt (fading gothic steps + Secret Coin Chest #3)
     19. Bat Belfry (double purple bounce climb + truss finial)
     20. Crown Summit & Rebirth Portal (gothic castle, spinning Giant Crown, fireworks, and a glowing violet **Rebirth Portal** pad that awards Rebirth +1, +150 coins, and warps to Stage 1).
   - **3 Secret Coin Chests**: glowing golden chests tucked on optional side platforms (+25 coins × rebirth multiplier, fireworks, banner callout).

4. **`bots.js`** — Lively AI Roblox Server Players
   - Spawns 6 blocky AI server players (`xX_PixelCat_Xx`, `WaffleWizard99`, `BobaBear_26`, `NeonNinja`, `MidnightMochi`, `StarSkater`), each with distinct preset colours, hats, pets/wings, and a home behaviour:
     - 2 bots hang out around Pet Plaza (bouncing on the trampoline, dancing on the disco floor, waving).
     - 4 bots actively progress through the 20-stage obby waypoints, jumping across gaps, climbing trusses, occasionally mistiming a jump and bursting into an OOF ragdoll with an `"oof!"` bubble before respawning at their stage!
   - Bots emit friendly Roblox-style chat lines every 12–22s (throttled so chat never spams) into both the Roblox Chat Box and their 3D overhead speech bubbles, and report their live `stage` & `rebirths` to the Leaderboard.

5. **`coop.js`** — Two-Sister Live Firebase RTDB Co-op
   - Preserves the Eurostar-resilient EventSource + exponential backoff + offline tolerance.
   - Publishes and ingests: `{ x, y, z, f, name, stage, rebirths, style, eq, emote, chat, chatId, t }`.
   - When a sister sends a chat message (new `chatId`), renders it in both the Roblox Chat Box and her 3D overhead speech bubble, and shows her live row in the Leaderboard.

6. **`ui.js`** — Classic Roblox HUD, Leaderboard, Chat, Hotbar, Emotes & Shop
   - **Portal Screen**: Lets Margot type/edit her Roblox username (saved automatically), pick an avatar preset, and tap `PLAY OBBY ▶`.
   - **Top-Right Collapsible Roblox Leaderboard**: Sleek translucent dark Roblox table (`Player | Stage | 👑`), defaults open on tablet/desktop and compact/collapsible on narrow screens. Highlights local player and live sister.
   - **Top-Left Collapsible Roblox Chat**: Toggle button (`💬`) opens a compact chat log + 6 one-tap Quick-Chat pills + optional text input.
   - **Bottom-Centre Roblox Backpack Hotbar**: 4 square classic Roblox slots (`1 ⚡ Speed`, `2 🌀 Gravity`, `3 🥤 Bloxy Cola`, `4 🪄 Carpet`), showing lock/price if unowned (tapping buys if affordable or opens Gear shop), green glowing border when equipped.
   - **Emote Popover (`💃`)**: Quick buttons for `Dance`, `Wave`, `Cheer`, `Sit`, `Backflip`, plus `💀 Reset` (triggers OOF shatter back to current stage).
   - **Camera Controls**: `🔍` zoom preset toggle, `🔒` Shift-Lock toggle (faces avatar away from camera for precision obby jumps like real Roblox!), plus music toggle `🎵` and SFX mute `🔊`.
   - **Upgraded Shop Modal**: Tabs for `⚡ Gear`, `🐾 Pets`, `🦋 Wings`, `👑 Hats`, `🌈 Trails`, `🎨 Colours`, `🌀 Stages`.

7. **`moblox.js`** — Main Physics, Camera, Gear Mechanics & Game Loop
   - Integrates all modules cleanly.
   - **Gear Mechanics**:
     - `speed`: 1.45× run speed + red spark trail.
     - `gravity`: 0.62× gravity + higher jump (14.6 impulse) + cyan float glow.
     - `cola`: tapping Use/Jump or tapping slot triggers a 4-second Bloxy Cola sip speed burst (`+45%` speed + fizz particles, 6s cooldown).
     - `carpet`: while airborne, holding Jump or double-jumping engages a 2.5s hover-glide (very slow descent + faster horizontal glide + colourful carpet glow beneath feet).
   - **First-Person & Shift-Lock**:
     - Pinching camera closer than `2.4m` enters Roblox First-Person (`P.avatar.body.visible = false`, camera sits at head height).
     - Shift-Lock aligns avatar facing with camera yaw and shifts camera slightly over the right shoulder (`+0.85m`) for classic precision obby platforming.
   - **Truss Climbing**: colliding horizontally with any `truss` volume lets the player climb smoothly upward when holding forward/jump.
   - **Conveyors, Lava, Boulders, Chests, Fountain, Disco Floor, Rebirth Portal**: all simulated deterministically at clamped `dt <= 0.05`.

## 3. Service Worker & Offline Safety
Update `sw.js` to `CACHE = 'moblox-v4'` and list all modules:
`['./', './index.html', './moblox.js', './state.js', './avatar.js', './world.js', './bots.js', './coop.js', './ui.js', './three.module.js']`.

## 4. Verification Criteria
- Serve `/Users/alexandermacmillan/Projects/arcade` locally and test in headless Playwright:
  - Zero console errors or uncaught page errors.
  - All ES modules load with HTTP 200; `sw.js` lists every module.
  - Start game, verify 20 checkpoints, 6 AI bots, leaderboard rows, chat box + 3D speech bubble, all 4 hotbar gear slots, all 5 emotes, Shift-Lock toggle, OOF ragdoll respawn, Stage 20 rebirth flow, and secret chest collection.
  - Test iPad landscape & portrait viewports to verify zero HUD overlaps with joystick or jump button.
