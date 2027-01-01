// Moblox — "Dress to Impress" show logic: themes, scoring, stars, houses, runway walkers & podium. Scenery: salon.js + stagefx.js.
import * as THREE from './three.module.js';
import { pick, rnd, SFX, CATALOG, SAVE } from './state.js';
import { buildRobloxAvatar, animateAvatar, disposeAvatar } from './avatar.js';
import { POSE_DUR, isMove } from './poses.js';
import { makeRoundedBlockGeo } from './geom.js';
import { goldMat, softMat } from './couture.js';
import { buildSalon, wingAt, ROOM, RUNWAY, DAIS } from './salon.js';
import { createStageFx, THEME_FX } from './stagefx.js';

export { ROOM, RUNWAY, DAIS, wingAt };
export const DRESS_SECONDS = 180; // plenty of time to try everything on

// `looks` feeds the Surprise Me button with outfits that suit the theme
export const FASHION_THEMES = [
  { id: 'princess', name: '🌸 Pastel Princess',   hint: 'Soft pinks, a floaty dress and a crown', colors: ['#ff6ab5', '#ff85a2', '#ffe46b'], outfits: ['ballgown', 'skirt'], wings: ['fairy', 'angel', 'butterfly'], hats: ['crown', 'flowers', 'halo'], looks: { fabric: ['satin', 'floral', 'sequins'], hair: ['#ffd873', '#ff85d8', '#6b4228'], hairstyle: ['bun', 'wavy', 'ponytails'], pet: ['unicorn', 'kitty'] } },
  { id: 'gothic',   name: '🦇 Midnight Gothic',   hint: 'Dark violet, a sweeping cape and bat wings', colors: ['#4a1c78', '#341c54', '#1d1f2b'], outfits: ['cape', 'ballgown'], wings: ['bat', 'dragon'], hats: ['witch', 'crown'], looks: { fabric: ['satin', 'galaxy', 'brocade'], hair: ['#1d1828', '#d9534f'], hairstyle: ['wavy', 'bob'], pet: ['bat', 'ghost'] } },
  { id: 'ocean',    name: '🧜‍♀️ Mermaid Lagoon', hint: 'Sea teal, long waves and shimmer', colors: ['#1ed2c5', '#5e60ce', '#78e8ff'], outfits: ['ballgown', 'skirt'], wings: ['fairy', 'butterfly'], hats: ['flowers', 'crown'], looks: { fabric: ['sequins', 'satin'], hair: ['#78e8ff', '#d9534f', '#ff85d8'], hairstyle: ['wavy'], pet: ['axolotl', 'penguin'] } },
  { id: 'royal',    name: '👑 Royal Ball',        hint: 'Gold or navy, a grand ballgown and a crown', colors: ['#ffb830', '#1f3566', '#5e60ce'], outfits: ['ballgown', 'cape'], wings: ['angel', 'fairy'], hats: ['crown', 'halo'], looks: { fabric: ['brocade', 'satin'], hair: ['#6b4228', '#ffd873', '#1d1828'], hairstyle: ['bun', 'wavy'], pet: ['unicorn', 'corgi'] } },
  { id: 'galaxy',   name: '✨ Cosmic Fairy', hint: 'Deep violet, starry fabric and a halo', colors: ['#5e60ce', '#4a1c78', '#1ed2c5'], outfits: ['cape', 'ballgown', 'skirt'], wings: ['butterfly', 'fairy', 'angel'], hats: ['halo', 'crown'], looks: { fabric: ['galaxy', 'sequins'], hair: ['#78e8ff', '#ff85d8', '#1d1828'], hairstyle: ['wavy', 'bun'], pet: ['kitsune', 'ghost'] } },
  { id: 'kawaii',   name: '🍓 Kawaii Candy',      hint: 'Candy pink, twin tails and a cute pet', colors: ['#ff6ab5', '#ff4d6d', '#ffb830'], outfits: ['skirt', 'hoodie'], wings: ['fairy', 'butterfly'], hats: ['ears', 'flowers'], looks: { fabric: ['floral', 'satin', 'sequins'], hair: ['#ff85d8', '#ffd873'], hairstyle: ['ponytails', 'bob'], pet: ['kitty', 'boba', 'axolotl'] } },
  { id: 'dragon',   name: '🐉 Dragon Fantasy',    hint: 'Bold red or gold, a cape and dragon wings', colors: ['#ff4d6d', '#ffb830', '#4a1c78'], outfits: ['cape', 'ballgown'], wings: ['dragon', 'bat'], hats: ['crown', 'witch'], looks: { fabric: ['brocade', 'satin'], hair: ['#d9534f', '#1d1828'], hairstyle: ['wavy', 'ponytails'], pet: ['kitty', 'ghost'] } },
  { id: 'rainbow',  name: '🌈 Rainbow Unicorn',   hint: 'Every colour at once and monarch wings', colors: ['#ff6ab5', '#1ed2c5', '#ffb830', '#32d583'], outfits: ['skirt', 'ballgown'], wings: ['butterfly', 'fairy'], hats: ['flowers', 'halo'], looks: { fabric: ['rainbow'], hair: ['#ff85d8', '#78e8ff', '#ffd873'], hairstyle: ['ponytails', 'wavy'], pet: ['unicorn'] } },
  { id: 'witch',    name: '🧙 Enchanted Witch',   hint: 'Purple cape, long waves and a witch hat', colors: ['#4a1c78', '#341c54', '#5e60ce'], outfits: ['cape', 'ballgown'], wings: ['bat', 'fairy'], hats: ['witch'], looks: { fabric: ['galaxy', 'satin'], hair: ['#1d1828', '#d9534f', '#ff85d8'], hairstyle: ['wavy', 'bob'], pet: ['bat', 'ghost'] } },
  { id: 'popstar',  name: '🎸 Pop Star Concert',  hint: 'Hoodie or skirt, glitter and a star pose', colors: ['#ff4d6d', '#ff6ab5', '#1ed2c5'], outfits: ['hoodie', 'skirt'], wings: ['butterfly', 'fairy'], hats: ['ears', 'crown'], looks: { fabric: ['sequins', 'rainbow'], hair: ['#ff85d8', '#78e8ff', '#1d1828'], hairstyle: ['ponytails', 'bob'], pet: ['corgi', 'boba'] } },
  { id: 'cozy',     name: '🐾 Cosy Pet Lover',    hint: 'A comfy hoodie, a bob and your best pet', colors: ['#32d583', '#ff6ab5', '#ffb830'], outfits: ['hoodie', 'skirt'], wings: ['fairy', 'none'], hats: ['ears', 'flowers'], looks: { fabric: ['satin', 'floral'], hair: ['#6b4228', '#ffd873'], hairstyle: ['bob', 'ponytails'], pet: ['corgi', 'capybara', 'kitty'] } },
  { id: 'winter',   name: '❄️ Winter Wonderland', hint: 'Icy blue or white, angel wings and a halo', colors: ['#78e8ff', '#1ed2c5', '#f4f4f8'], outfits: ['ballgown', 'cape'], wings: ['angel', 'fairy'], hats: ['halo', 'crown'], looks: { fabric: ['sequins', 'satin'], hair: ['#78e8ff', '#ffd873', '#1d1828'], hairstyle: ['bun', 'wavy'], pet: ['penguin', 'ghost'] } },
  { id: 'summer',   name: '🌻 Summer Garden',     hint: 'Sunny yellow or green, florals and butterfly wings', colors: ['#ffe46b', '#32d583', '#ff85a2', '#ffb830'], outfits: ['skirt', 'ballgown'], wings: ['butterfly', 'fairy'], hats: ['flowers', 'ears'], looks: { fabric: ['floral', 'satin'], hair: ['#ffd873', '#d9534f', '#6b4228'], hairstyle: ['ponytails', 'wavy', 'bun'], pet: ['corgi', 'kitty', 'capybara'] } },
];
// Makeup and nails the stylist reaches for
const GLAM = {
  princess: [['rose'], ['pink', 'french']], gothic: [['berry'], ['ruby', 'lavender']], ocean: [['shimmer'], ['lavender', 'pink']], royal: [['ruby', 'rose'], ['gold']], galaxy: [['shimmer'], ['lavender', 'rainbow']],
  kawaii: [['rose', 'coral'], ['pink', 'rainbow']], dragon: [['ruby', 'berry'], ['gold', 'ruby']], rainbow: [['coral', 'shimmer'], ['rainbow']], witch: [['berry'], ['lavender']], popstar: [['shimmer', 'ruby'], ['rainbow', 'gold']],
  cozy: [['rose'], ['french']], winter: [['shimmer', 'rose'], ['french', 'lavender']], summer: [['coral'], ['rainbow', 'pink']],
};

const AI_MODELS = [
  { name: 'xX_PixelCat_Xx', skin: '#ffe0c4' },
  { name: 'MidnightMochi',  skin: '#f5e1d5' },
  { name: 'StarSkater',     skin: '#e0ac80' },
];

const on = v => !!v && v !== 'none';
const isVip = (cat, id) => !!CATALOG[cat].find(i => i.id === id)?.vip;

/** Which parts of a look suit the theme. Drives both the live checklist and the judges' score. */
export function themeMatch(style, eq, theme) {
  const printed = style.fabric === 'rainbow' && theme.id === 'rainbow';
  return {
    colour: printed || theme.colors.includes(style.shirt),
    outfit: theme.outfits.includes(style.outfit || 'skirt'),
    wings: theme.wings.includes(eq.wings) || isVip('wings', eq.wings), // VIP couture suits every theme
    crown: theme.hats.includes(eq.hat) || isVip('hats', eq.hat),
    beauty: on(style.makeup) || on(style.nails),
    pet: on(eq.pet),
  };
}

/** Pets anyone may borrow for the show, plus any rarer ones she has hatched. */
export function showPets(owned = []) {
  return CATALOG.pets.filter((p, i) => i < 9 || owned.includes(p.id));
}

/** A curated look for the theme (Surprise Me). */
export function themedLook(theme) {
  const L = theme.looks, [makeup, nails] = GLAM[theme.id];
  return {
    style: { makeup: pick(makeup), nails: pick(nails), lashes: pick(['soft', 'flutter', 'sparkle']), shirt: pick(theme.colors), outfit: pick(theme.outfits), fabric: pick(L.fabric), hair: pick(L.hair), hairstyle: pick(L.hairstyle) },
    eq: { wings: pick(theme.wings), hat: pick(theme.hats), pet: pick(L.pet) },
  };
}

export function createFashionManager(scene, callbacks = {}) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  // The house itself is built on first visit, and swapped whole when she travels
  let salon = null, houseGrp = null;
  const fx = createStageFx();
  root.add(fx.root);

  // Invisible physics: floor, catwalk and round styling dais
  const solid = (x, y, z, w, h, d) => ({ mesh: root, x, y, z, w, h, d, prevX: x, prevY: y, prevZ: z, type: 'solid', state: 'idle' });
  const rl = RUNWAY.z1 - RUNWAY.z0;
  const platforms = [
    solid(DAIS.x, RUNWAY.top - 0.16, DAIS.z, 5.0, 0.32, 5.0),
    solid(0, RUNWAY.top - 0.16, (RUNWAY.z0 + RUNWAY.z1) / 2, RUNWAY.halfW * 2 - 0.9, 0.32, rl),
    solid(0, -0.4, (ROOM.back + ROOM.front) / 2, ROOM.hx * 2, 0.8, ROOM.front - ROOM.back),
  ];

  // Style gems hidden round the wings: a reason to explore
  const gemGeo = new THREE.OctahedronGeometry(0.24), gemCols = [0xff5fa2, 0x5cd6ff, 0xffd24a, 0xa583ff];
  const gems = [[-17.6, -13.4], [17.9, -4.9], [-18.2, 5.9], [18.2, 5.6], [-11.2, 17.2], [11.2, 17.3], [-7.6, 9.4], [7.6, -9.2]].map(([x, z], i) => {
    const mesh = new THREE.Mesh(gemGeo, new THREE.MeshStandardMaterial({ color: gemCols[i % 4], emissive: gemCols[i % 4], emissiveIntensity: 0.45, roughness: 0.08, flatShading: true, envMapIntensity: 1.6 }));
    mesh.scale.y = 1.35; mesh.position.set(x, 1.1, z); root.add(mesh);
    return { mesh, x, y: 1.1, z, ph: i, value: 3, taken: false, respawn: 0, respawnSecs: 1e9 };
  });

  // Winner's podium
  const PODIUM_Z = 1.6;
  const podiumGrp = new THREE.Group();
  podiumGrp.position.set(0, RUNWAY.top, PODIUM_Z);
  podiumGrp.visible = false;
  const spots = [{ x: 0, h: 1.15, col: 0xf6c25c }, { x: -2.55, h: 0.75, col: 0xe9dfe6 }, { x: 2.55, h: 0.5, col: 0xe2a183 }];
  for (const pd of spots) {
    const block = new THREE.Mesh(makeRoundedBlockGeo(2.35, pd.h, 2.1, 0.35), softMat(0xf6e6d8, { roughness: 0.6 }));
    block.position.set(pd.x, pd.h / 2, 0); block.receiveShadow = true; podiumGrp.add(block);
    const lid = new THREE.Mesh(makeRoundedBlockGeo(2.45, 0.12, 2.2, 0.35), pd.x === 0 ? goldMat() : softMat(pd.col, { metalness: 0.3, roughness: 0.35, envMapIntensity: 0.9 }));
    lid.position.set(pd.x, pd.h, 0); lid.receiveShadow = true; podiumGrp.add(lid);
  }
  root.add(podiumGrp);

  const state = {
    root,
    platforms,
    hazards: [],
    coins: gems,
    trusses: [],
    stations: [],
    colliders: [],
    houseId: null,      // which Fashion House is standing
    preview: false,     // wandering round a house she has not unlocked yet
    freeRoam: false,    // clock stopped: explore as long as you like
    hold: false,        // a full-screen panel is open
    wing: null,
    eye: null,          // camera position, so nobody stands in front of the lens
    phase: 'dress', // 'dress' | 'runway' | 'podium'
    theme: FASHION_THEMES[0],
    timer: DRESS_SECONDS,
    contestants: [],
    walkIdx: 0,
    walkT: 0,
    podiumModels: [],
    podiumZ: PODIUM_Z,
    sign: null,
    myPoses: new Set(),
    ranked: [],
    walker: { x: 0, y: RUNWAY.top, z: RUNWAY.z0, emote: null, emoteT: 0 }, // who the cameras follow, and what she is doing
  };

  /** Travel to a house. Returns true if it had to be built. */
  function setHouse(id) {
    if (state.houseId === id && salon) return false;
    if (salon) { root.remove(houseGrp); salon.dispose(); }
    houseGrp = new THREE.Group(); root.add(houseGrp); salon = buildSalon(houseGrp, id);
    Object.assign(state, { houseId: id, house: salon.house, stations: salon.stations, colliders: salon.colliders, sign: salon.sign, wing: null });
    fx.apply(state.theme, salon);
    return true;
  }

  function clearContestantModels() {
    for (const c of state.contestants) if (c.avatar) { root.remove(c.avatar.root); disposeAvatar(c.avatar); c.avatar = null; }
    for (const av of state.podiumModels) { root.remove(av.root); disposeAvatar(av); }
    state.podiumModels = [];
  }

  function makeAiContestantOutfit(ai, theme) {
    const look = themedLook(Math.random() < 0.78 ? theme : pick(FASHION_THEMES));
    return {
      style: { name: ai.name, skin: ai.skin, pants: pick(['#6847b8', '#274c9c', '#171224', '#ff85a2', '#f4f4f8']), ...look.style },
      eq: { gear: 'none', trail: 'none', ...look.eq },
    };
  }

  function scoreOutfitForTheme(style, eq, theme, posesCount = 0) {
    const m = themeMatch(style, eq, theme);
    let pts = 1.9 + Math.random() * 0.7;
    if (m.colour) pts += 0.6;
    if (m.outfit) pts += 0.55;
    if (m.wings) pts += 0.45;
    if (m.crown) pts += 0.45;
    if (m.pet) pts += 0.2;
    if (m.beauty) pts += 0.25;
    pts += Math.min(0.66, posesCount * 0.22); // every different pose counts
    return Math.min(5.0, +pts.toFixed(1));
  }

  function syncPlayerLook(playerName, playerStyle, playerEq) {
    if (state.contestants[0]) {
      state.contestants[0].name = playerName;
      state.contestants[0].style = { ...playerStyle };
      state.contestants[0].eq = { ...playerEq, gear: 'none' };
    }
  }

  let gemsDone = false;
  function startNewRound(playerName, playerStyle, playerEq) {
    clearContestantModels();
    podiumGrp.visible = false;
    const last = state.theme;
    state.theme = pick(FASHION_THEMES.filter(t => t !== last || !state.contestants.length));
    state.phase = 'dress';
    state.timer = DRESS_SECONDS;
    state.walkIdx = 0;
    state.walkT = 0;
    state.myPoses.clear();
    for (const g of gems) { g.taken = false; g.mesh.visible = true; }
    gemsDone = false;
    if (salon) fx.apply(state.theme, salon);
    state.contestants = [
      {
        name: playerName, isMe: true,
        style: { ...playerStyle }, eq: { ...playerEq, gear: 'none' },
        avatar: null, score: 0, voted: true,
      },
      ...AI_MODELS.map(ai => {
        const look = makeAiContestantOutfit(ai, state.theme);
        return { name: ai.name, isMe: false, style: look.style, eq: look.eq, avatar: null, score: 0, voted: false };
      }),
    ];
    callbacks.onPhaseChange?.(state);
  }

  function beginRunway(playerName, playerStyle, playerEq) {
    if (state.phase !== 'dress' || state.preview) return;
    syncPlayerLook(playerName, playerStyle, playerEq);
    state.phase = 'runway';
    state.walkIdx = 0;
    state.myPoses.clear();
    state.myWalkDur = 17.0;
    spawnCurrentWalker();
    SFX.checkpoint();
    callbacks.onPhaseChange?.(state);
  }

  function spawnCurrentWalker() {
    clearContestantModels();
    const c = state.contestants[state.walkIdx];
    if (!c) return;
    state.walkT = 0;
    Object.assign(state.walker, { x: 0, y: RUNWAY.top, z: RUNWAY.z0, emote: null, emoteT: 0 });
    if (!c.isMe) {
      c.avatar = buildRobloxAvatar(c.style, c.eq, { name: c.name, showNametag: false });
      c.avatar.root.position.set(0, RUNWAY.top, RUNWAY.z0);
      c.avatar.root.rotation.y = Math.PI;
      root.add(c.avatar.root);
    }
  }

  function rateCurrentContestant(stars) {
    const c = state.contestants[state.walkIdx];
    if (!c || c.isMe || state.phase !== 'runway') return;
    const baseAi = scoreOutfitForTheme(c.style, c.eq, state.theme, 1);
    c.score = +((stars * 0.65 + baseAi * 0.35)).toFixed(1);
    c.voted = true;
    SFX.coin();
    advanceWalker();
  }

  function advanceWalker() {
    if (state.phase !== 'runway') return;
    const cur = state.contestants[state.walkIdx];
    if (cur && cur.isMe) {
      cur.score = scoreOutfitForTheme(cur.style, cur.eq, state.theme, state.myPoses.size);
    } else if (cur && !cur.voted) {
      cur.score = scoreOutfitForTheme(cur.style, cur.eq, state.theme, 1);
      cur.voted = true;
    }
    state.walkIdx++;
    if (state.walkIdx >= state.contestants.length) {
      enterPodium();
    } else {
      spawnCurrentWalker();
      callbacks.onPhaseChange?.(state);
    }
  }

  function enterPodium() {
    clearContestantModels();
    state.phase = 'podium';
    podiumGrp.visible = true;
    const ranked = [...state.contestants].sort((a, b) => b.score - a.score);
    state.ranked = ranked;
    ranked.slice(0, 3).forEach((c, idx) => {
      const av = buildRobloxAvatar(c.style, c.eq, { name: `${['🥇', '🥈', '🥉'][idx]} ${c.name}`, boutique: true });
      av.root.position.set(spots[idx].x, RUNWAY.top + spots[idx].h + 0.06, PODIUM_Z);
      av.root.rotation.y = Math.PI - spots[idx].x * 0.07;
      root.add(av.root);
      state.podiumModels.push(av);
    });

    const myPlace = ranked.findIndex(c => c.isMe) + 1;
    SFX.podium();
    const me = state.contestants[0], matched = Object.values(themeMatch(me.style, me.eq, state.theme)).filter(Boolean).length;
    const stars = { show: 3, place: [4, 3, 2, 1][Math.min(myPlace - 1, 3)], theme: Math.floor(matched / 2) };
    callbacks.onPodium?.({ ranked, myPlace, theme: state.theme, stars, matched });
    callbacks.onPhaseChange?.(state);
  }

  function update(dt, clock, player, spawnBurst) {
    if (!root.visible || !salon) return;
    const show = state.phase !== 'dress';
    salon.animate(dt, clock, { excited: show, who: show ? state.walker : player, me: show ? null : player, eye: show ? null : state.eye, vanity: show ? null : state.vanity ?? null });
    fx.update(dt, clock, show);
    salon.pool.visible = state.phase === 'runway';

    if (state.phase === 'dress') {
      if (!state.freeRoam && !state.preview && !state.hold) state.timer -= dt;
      for (const st of state.stations) {
        // Re-arms only after you walk off the mark, so closing a panel never traps you
        const d = Math.hypot(player.x - st.x, player.z - st.z);
        if (d > 1.9) st.armed = true;
        else if (st.armed && d < 1.0) { st.armed = false; callbacks.onEnterStation?.(st); }
      }
      const wing = wingAt(player.x, player.z), id = wing?.[0] || null;
      if (id !== state.wing) { state.wing = id; if (wing) callbacks.onWing?.(wing); }
      if (!gemsDone && gems.every(g => g.taken)) { gemsDone = true; callbacks.onAllGems?.(); }
      if (state.timer <= 0) callbacks.onTimeUp?.();
      return;
    }

    if (state.phase === 'runway') {
      state.walkT += dt;
      const cur = state.contestants[state.walkIdx], W = state.walker;
      const walkDur = cur?.isMe ? (state.myWalkDur || 17.0) : 11.0;

      if (!cur?.isMe && cur?.avatar) {
        // Rivals strut the length of the catwalk, hit their signature move, then hold a star pose
        const strutT = 4.9, p = Math.min(1, state.walkT / strutT), walking = p < 1;
        const signature = ['dance', 'twirl', 'flip', 'wave'][state.walkIdx % 4], poseT = Math.max(0, state.walkT - strutT), first = poseT < POSE_DUR[signature];
        const was = W.emote, wz = RUNWAY.z0 + p * (DAIS.z - RUNWAY.z0);
        W.emote = walking ? null : first ? signature : 'starPose'; W.emoteT = walking ? 0 : first ? poseT : poseT - POSE_DUR[signature];
        if (W.emote && W.emote !== was) { callbacks.onPose?.(W.emote, false); volley(W.emote === 'starPose' ? 3 : 4); }
        W.x = 0; W.y = RUNWAY.top; W.z = wz;
        cur.avatar.root.position.set(0, RUNWAY.top, wz); cur.avatar.root.rotation.y = Math.PI;
        animateAvatar(cur.avatar, { onGround: true, moving: walking, strut: true, walkPh: state.walkT * 9, emote: W.emote, emoteT: W.emoteT }, dt, clock);
        if (!walking && Math.random() < dt * 1.6 && spawnBurst) spawnBurst(rnd(-1.4, 1.4), rnd(1.6, 3.0), wz, [0xffe2a0, 0xff9fc4, 0xffffff], 4, 3.4);
      } else if (cur?.isMe) Object.assign(W, { x: player.x, y: player.y, z: player.z, emote: player.emote, emoteT: player.emoteT });

      salon.pool.position.set(W.x, RUNWAY.top + 0.03, W.z);
      // Press pit: a steady patter as she walks, a volley on every pose
      if (shots.n > 0 && (shots.t -= dt) <= 0) { shots.n--; shots.t = 0.16 + Math.random() * 0.12; snap(1 + (shots.n % 2)); }
      else if (Math.random() < dt * (W.emote ? 2.4 : 1.1)) snap(1);
      if (state.walkT >= walkDur) advanceWalker();
      return;
    }

    // Podium
    Object.assign(state.walker, { x: 0, y: RUNWAY.top, z: PODIUM_Z, emote: null });
    state.podiumModels.forEach((av, idx) => {
      const t = clock + idx * 1.3, id = ['cheer', 'wave', 'dance'][idx];
      animateAvatar(av, { onGround: true, moving: false, emote: id, emoteT: id === 'cheer' ? t : t % POSE_DUR[id] }, dt, t);
    });
    if (Math.random() < dt * 2.2) snap(1);
    if (Math.random() < dt * 3.5 && spawnBurst) spawnBurst(rnd(-3.8, 3.8), rnd(3.4, 5.2), PODIUM_Z + rnd(-0.5, 0.8), [0xf6c25c, 0xff7fb0, 0xffffff, 0xc79bff], 8, 5.0);
  }

  const shots = { n: 0, t: 0 };
  let brightAt = 0;
  /** Flashguns may patter quickly, but the whole-scene pulse is capped at under two a second (photosensitivity). */
  function snap(n) {
    const now = performance.now(), bright = now - brightAt > 560;
    if (bright) brightAt = now;
    salon.flash(n, state.walker, bright); callbacks.onFlash?.(n, bright);
  }
  /** A burst of flashguns over the next second. */
  function volley(n = 5) { shots.n = Math.max(shots.n, n); shots.t = 0; }

  return {
    state,
    syncPlayerLook,
    startNewRound,
    beginRunway,
    rateCurrentContestant,
    advanceWalker,
    update,
    clearModels: clearContestantModels,
    setHouse,
    volley,
    snap(n) { if (salon) snap(n); },
    /** Accent colour and music of tonight's theme. */
    get accent() { return fx.accent; },
    get vibe() { return THEME_FX[state.theme.id].vibe; },
    /** Returns true the first time each pose is struck. */
    recordMyPose(id) { const fresh = !state.myPoses.has(id); state.myPoses.add(id); volley(isMove(id) ? 6 : 5); return fresh; },
    extendMyTurnIfNeeded() {
      if (state.phase === 'runway' && state.contestants[state.walkIdx]?.isMe) {
        state.myWalkDur = Math.min(26.0, Math.max(state.myWalkDur || 17.0, state.walkT + 4.3));
      }
    },
    setVisible(on) { if (on) setHouse(SAVE.fashionHouse); root.visible = on; },
  };
}
