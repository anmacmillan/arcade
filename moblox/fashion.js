// Moblox — "Dress to Impress" show logic: themes, scoring, runway walkers & podium. Scenery lives in salon.js.
import * as THREE from './three.module.js';
import { pick, rnd, SFX, CATALOG } from './state.js';
import { buildRobloxAvatar, animateAvatar, disposeAvatar } from './avatar.js';
import { makeRoundedBlockGeo } from './geom.js';
import { goldMat, softMat } from './couture.js';
import { buildSalon, ROOM, RUNWAY, DAIS } from './salon.js';

export { ROOM, RUNWAY, DAIS };
export const DRESS_SECONDS = 180; // plenty of time to try everything on

// `looks` feeds the Surprise Me button with outfits that suit the theme
export const FASHION_THEMES = [
  { id: 'princess', name: '🌸 Pastel Princess',   hint: 'Soft pinks, a floaty dress and a crown', colors: ['#ff6ab5', '#ff85a2', '#ffe46b'], outfits: ['ballgown', 'skirt'], wings: ['fairy', 'angel', 'butterfly'], hats: ['crown', 'flowers', 'halo'], looks: { fabric: ['satin', 'floral', 'sequins'], hair: ['#ffd873', '#ff85d8', '#6b4228'], hairstyle: ['bun', 'wavy', 'ponytails'], pet: ['unicorn', 'kitty'] } },
  { id: 'gothic',   name: '🦇 Midnight Gothic',   hint: 'Dark violet, a sweeping cape and bat wings', colors: ['#4a1c78', '#341c54', '#1d1f2b'], outfits: ['cape', 'ballgown'], wings: ['bat', 'dragon'], hats: ['witch', 'crown'], looks: { fabric: ['satin', 'galaxy', 'brocade'], hair: ['#1d1828', '#d9534f'], hairstyle: ['wavy', 'bob'], pet: ['bat', 'ghost'] } },
  { id: 'ocean',    name: '🌊 Ocean Mermaid',     hint: 'Sea teal, long waves and shimmer', colors: ['#1ed2c5', '#5e60ce', '#78e8ff'], outfits: ['ballgown', 'skirt'], wings: ['fairy', 'butterfly'], hats: ['flowers', 'crown'], looks: { fabric: ['sequins', 'satin'], hair: ['#78e8ff', '#d9534f', '#ff85d8'], hairstyle: ['wavy'], pet: ['axolotl', 'penguin'] } },
  { id: 'royal',    name: '👑 Royal Ball',        hint: 'Gold or navy, a grand ballgown and a crown', colors: ['#ffb830', '#1f3566', '#5e60ce'], outfits: ['ballgown', 'cape'], wings: ['angel', 'fairy'], hats: ['crown', 'halo'], looks: { fabric: ['brocade', 'satin'], hair: ['#6b4228', '#ffd873', '#1d1828'], hairstyle: ['bun', 'wavy'], pet: ['unicorn', 'corgi'] } },
  { id: 'galaxy',   name: '✨ Galaxy Starlight',  hint: 'Deep violet, starry fabric and a halo', colors: ['#5e60ce', '#4a1c78', '#1ed2c5'], outfits: ['cape', 'ballgown', 'skirt'], wings: ['butterfly', 'fairy', 'angel'], hats: ['halo', 'crown'], looks: { fabric: ['galaxy', 'sequins'], hair: ['#78e8ff', '#ff85d8', '#1d1828'], hairstyle: ['wavy', 'bun'], pet: ['kitsune', 'ghost'] } },
  { id: 'kawaii',   name: '🍓 Kawaii Candy',      hint: 'Candy pink, twin tails and a cute pet', colors: ['#ff6ab5', '#ff4d6d', '#ffb830'], outfits: ['skirt', 'hoodie'], wings: ['fairy', 'butterfly'], hats: ['ears', 'flowers'], looks: { fabric: ['floral', 'satin', 'sequins'], hair: ['#ff85d8', '#ffd873'], hairstyle: ['ponytails', 'bob'], pet: ['kitty', 'boba', 'axolotl'] } },
  { id: 'dragon',   name: '🐉 Dragon Fantasy',    hint: 'Bold red or gold, a cape and dragon wings', colors: ['#ff4d6d', '#ffb830', '#4a1c78'], outfits: ['cape', 'ballgown'], wings: ['dragon', 'bat'], hats: ['crown', 'witch'], looks: { fabric: ['brocade', 'satin'], hair: ['#d9534f', '#1d1828'], hairstyle: ['wavy', 'ponytails'], pet: ['kitty', 'ghost'] } },
  { id: 'rainbow',  name: '🌈 Rainbow Unicorn',   hint: 'Every colour at once and monarch wings', colors: ['#ff6ab5', '#1ed2c5', '#ffb830', '#32d583'], outfits: ['skirt', 'ballgown'], wings: ['butterfly', 'fairy'], hats: ['flowers', 'halo'], looks: { fabric: ['rainbow'], hair: ['#ff85d8', '#78e8ff', '#ffd873'], hairstyle: ['ponytails', 'wavy'], pet: ['unicorn'] } },
  { id: 'witch',    name: '🧙 Enchanted Witch',   hint: 'Purple cape, long waves and a witch hat', colors: ['#4a1c78', '#341c54', '#5e60ce'], outfits: ['cape', 'ballgown'], wings: ['bat', 'fairy'], hats: ['witch'], looks: { fabric: ['galaxy', 'satin'], hair: ['#1d1828', '#d9534f', '#ff85d8'], hairstyle: ['wavy', 'bob'], pet: ['bat', 'ghost'] } },
  { id: 'popstar',  name: '🎸 Pop Star Concert',  hint: 'Hoodie or skirt, glitter and a star pose', colors: ['#ff4d6d', '#ff6ab5', '#1ed2c5'], outfits: ['hoodie', 'skirt'], wings: ['butterfly', 'fairy'], hats: ['ears', 'crown'], looks: { fabric: ['sequins', 'rainbow'], hair: ['#ff85d8', '#78e8ff', '#1d1828'], hairstyle: ['ponytails', 'bob'], pet: ['corgi', 'boba'] } },
  { id: 'cozy',     name: '🐾 Cosy Pet Lover',    hint: 'A comfy hoodie, a bob and your best pet', colors: ['#32d583', '#ff6ab5', '#ffb830'], outfits: ['hoodie', 'skirt'], wings: ['fairy', 'none'], hats: ['ears', 'flowers'], looks: { fabric: ['satin', 'floral'], hair: ['#6b4228', '#ffd873'], hairstyle: ['bob', 'ponytails'], pet: ['corgi', 'capybara', 'kitty'] } },
  { id: 'winter',   name: '❄️ Winter Wonderland', hint: 'Icy blue or white, angel wings and a halo', colors: ['#78e8ff', '#1ed2c5', '#f4f4f8'], outfits: ['ballgown', 'cape'], wings: ['angel', 'fairy'], hats: ['halo', 'crown'], looks: { fabric: ['sequins', 'satin'], hair: ['#78e8ff', '#ffd873', '#1d1828'], hairstyle: ['bun', 'wavy'], pet: ['penguin', 'ghost'] } },
];

const AI_MODELS = [
  { name: 'xX_PixelCat_Xx', skin: '#ffe0c4' },
  { name: 'MidnightMochi',  skin: '#f5e1d5' },
  { name: 'StarSkater',     skin: '#e0ac80' },
];

/** Which parts of a look suit the theme. Drives both the live checklist and the judges' score. */
export function themeMatch(style, eq, theme) {
  const printed = style.fabric === 'rainbow' && theme.id === 'rainbow';
  return {
    colour: printed || theme.colors.includes(style.shirt),
    outfit: theme.outfits.includes(style.outfit || 'skirt'),
    wings: theme.wings.includes(eq.wings),
    crown: theme.hats.includes(eq.hat),
    pet: !!eq.pet && eq.pet !== 'none',
  };
}

/** Pets anyone may borrow for the show, plus any rarer ones she has hatched. */
export function showPets(owned = []) {
  return CATALOG.pets.filter((p, i) => i < 9 || owned.includes(p.id));
}

/** A curated look for the theme (Surprise Me). */
export function themedLook(theme) {
  const L = theme.looks;
  return {
    style: { shirt: pick(theme.colors), outfit: pick(theme.outfits), fabric: pick(L.fabric), hair: pick(L.hair), hairstyle: pick(L.hairstyle) },
    eq: { wings: pick(theme.wings), hat: pick(theme.hats), pet: pick(L.pet) },
  };
}

export function createFashionManager(scene, callbacks = {}) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const salon = buildSalon(root);
  // Invisible physics: floor, catwalk and round styling dais
  const solid = (x, y, z, w, h, d) => ({ mesh: root, x, y, z, w, h, d, prevX: x, prevY: y, prevZ: z, type: 'solid', state: 'idle' });
  const rl = RUNWAY.z1 - RUNWAY.z0;
  const platforms = [
    solid(DAIS.x, RUNWAY.top - 0.16, DAIS.z, 5.0, 0.32, 5.0),
    solid(0, RUNWAY.top - 0.16, (RUNWAY.z0 + RUNWAY.z1) / 2, RUNWAY.halfW * 2 - 0.9, 0.32, rl),
    solid(0, -0.4, (ROOM.back + ROOM.front) / 2, ROOM.hx * 2, 0.8, ROOM.front - ROOM.back),
  ];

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
    coins: [],
    trusses: [],
    stations: salon.stations,
    colliders: salon.colliders,
    phase: 'dress', // 'dress' | 'runway' | 'podium'
    theme: FASHION_THEMES[0],
    timer: DRESS_SECONDS,
    contestants: [],
    walkIdx: 0,
    walkT: 0,
    podiumModels: [],
    podiumZ: PODIUM_Z,
    sign: salon.sign,
    myPosesCount: 0,
    ranked: [],
    walker: { x: 0, y: RUNWAY.top, z: RUNWAY.z0 }, // where the runway camera should look
  };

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
    if (m.pet) pts += 0.25;
    pts += Math.min(0.6, posesCount * 0.22);
    return Math.min(5.0, +pts.toFixed(1));
  }

  function syncPlayerLook(playerName, playerStyle, playerEq) {
    if (state.contestants[0]) {
      state.contestants[0].name = playerName;
      state.contestants[0].style = { ...playerStyle };
      state.contestants[0].eq = { ...playerEq, gear: 'none' };
    }
  }

  function startNewRound(playerName, playerStyle, playerEq) {
    clearContestantModels();
    podiumGrp.visible = false;
    const last = state.theme;
    state.theme = pick(FASHION_THEMES.filter(t => t !== last || !state.contestants.length));
    state.phase = 'dress';
    state.timer = DRESS_SECONDS;
    state.walkIdx = 0;
    state.walkT = 0;
    state.myPosesCount = 0;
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
    if (state.phase !== 'dress') return;
    syncPlayerLook(playerName, playerStyle, playerEq);
    state.phase = 'runway';
    state.walkIdx = 0;
    state.myPosesCount = 0;
    spawnCurrentWalker();
    SFX.checkpoint();
    callbacks.onPhaseChange?.(state);
  }

  function spawnCurrentWalker() {
    clearContestantModels();
    const c = state.contestants[state.walkIdx];
    if (!c) return;
    state.walkT = 0;
    Object.assign(state.walker, { x: 0, y: RUNWAY.top, z: RUNWAY.z0 });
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
      cur.score = scoreOutfitForTheme(cur.style, cur.eq, state.theme, state.myPosesCount);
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
    callbacks.onPodium?.({ ranked, myPlace, theme: state.theme });
    callbacks.onPhaseChange?.(state);
  }

  function update(dt, clock, player, spawnBurst) {
    if (!root.visible) return;
    salon.animate(dt, clock, { excited: state.phase !== 'dress' });
    salon.pool.visible = state.phase === 'runway';

    if (state.phase === 'dress') {
      state.timer -= dt;
      for (const st of state.stations) {
        // Re-arms only after you walk off the rug, so closing the wardrobe never traps you
        const d = Math.hypot(player.x - st.x, player.z - st.z);
        if (d > 2.6) st.armed = true;
        else if (st.armed && d < 1.5) { st.armed = false; callbacks.onEnterStation?.(st); }
      }
      if (state.timer <= 0) callbacks.onTimeUp?.();
      return;
    }

    if (state.phase === 'runway') {
      state.walkT += dt;
      const cur = state.contestants[state.walkIdx];
      const walkDur = cur?.isMe ? 17.0 : 10.0;

      if (!cur?.isMe && cur?.avatar) {
        const strutT = 5.0, p = Math.min(1, state.walkT / strutT);
        const wz = RUNWAY.z0 + p * (DAIS.z - RUNWAY.z0), walking = p < 1;
        cur.avatar.root.position.set(0, RUNWAY.top, wz);
        cur.avatar.root.rotation.y = Math.PI + (walking ? 0 : Math.sin((state.walkT - strutT) * 1.5) * 0.5);
        Object.assign(state.walker, { x: 0, y: RUNWAY.top, z: wz });
        animateAvatar(cur.avatar, {
          onGround: true, moving: walking, strut: true, walkPh: state.walkT * 9,
          emote: walking ? null : 'starPose', emoteT: state.walkT,
        }, dt, clock);
        if (!walking && Math.random() < dt * 1.6 && spawnBurst) spawnBurst(rnd(-1.4, 1.4), rnd(1.6, 3.0), wz, [0xffe2a0, 0xff9fc4, 0xffffff], 4, 3.4);
      } else if (cur?.isMe) {
        Object.assign(state.walker, { x: player.x, y: player.y, z: player.z });
      }
      salon.pool.position.set(state.walker.x, RUNWAY.top + 0.03, state.walker.z);
      if (Math.random() < dt * 5) { salon.flash(); if (Math.random() < 0.35) SFX.cameraFlash(); }
      if (state.walkT >= walkDur) advanceWalker();
      return;
    }

    // PODIUM PHASE
    state.podiumModels.forEach((av, idx) => {
      animateAvatar(av, { onGround: true, moving: false, emote: ['cheer', 'wave', 'dance'][idx], emoteT: clock }, dt, clock + idx * 0.7);
    });
    if (Math.random() < dt * 3) salon.flash();
    if (Math.random() < dt * 3.5 && spawnBurst) {
      spawnBurst(rnd(-3.8, 3.8), rnd(3.4, 5.2), PODIUM_Z + rnd(-0.5, 0.8), [0xf6c25c, 0xff7fb0, 0xffffff, 0xc79bff], 8, 5.0);
    }
  }

  return {
    state,
    syncPlayerLook,
    startNewRound,
    beginRunway,
    rateCurrentContestant,
    advanceWalker,
    update,
    clearModels: clearContestantModels,
    recordMyPose() { state.myPosesCount++; },
    setVisible(on) { root.visible = on; },
  };
}
