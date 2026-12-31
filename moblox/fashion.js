// Moblox — 👗 Dress to Impress Fashion Show Mode (12 Themes, 3D Mirror Dress-Up, Catwalk Runway, Voting & Podium!)
import * as THREE from './three.module.js';
import { pick, rnd, SFX } from './state.js';
import { buildRobloxAvatar, animateAvatar } from './avatar.js';
import { makeRoundedBlockGeo } from './geom.js';
import { makeSignTex } from './world.js';

export const FASHION_THEMES = [
  { id: 'princess', name: '🌸 Pastel Princess',    hint: 'Pink, ballgown/skirt, fairy wings & crown!', colors: ['#ff6ab5', '#ff85a2', '#ffe46b'], outfits: ['ballgown', 'skirt'], wings: ['fairy', 'angel', 'butterfly'], hats: ['crown', 'flowers', 'halo'] },
  { id: 'gothic',   name: '🦇 Midnight Gothic',    hint: 'Dark violet, royal cape, bat wings & witch hat!', colors: ['#4a1c78', '#341c54', '#1d1f2b'], outfits: ['cape', 'ballgown'], wings: ['bat', 'dragon'], hats: ['witch', 'crown'] },
  { id: 'ocean',    name: '🌊 Ocean Mermaid',      hint: 'Electric teal, wavy hair, fairy wings & axolotl!', colors: ['#1ed2c5', '#5e60ce', '#78e8ff'], outfits: ['ballgown', 'skirt'], wings: ['fairy', 'butterfly'], hats: ['flowers', 'crown'] },
  { id: 'royal',    name: '👑 Royal Ball',         hint: 'Gold/navy ballgown, royal bun, angel wings & crown!', colors: ['#ffb830', '#1f3566', '#5e60ce'], outfits: ['ballgown', 'cape'], wings: ['angel', 'fairy'], hats: ['crown', 'halo'] },
  { id: 'galaxy',   name: '✨ Galaxy Starlight',   hint: 'Violet/cyan sparkle, wings, halo & mythic pet!', colors: ['#5e60ce', '#4a1c78', '#1ed2c5'], outfits: ['cape', 'ballgown', 'skirt'], wings: ['butterfly', 'fairy', 'angel'], hats: ['halo', 'crown'] },
  { id: 'kawaii',   name: '🍓 Kawaii Candy Pop',   hint: 'Bright pink, twin tails, pleated skirt & cute pet!', colors: ['#ff6ab5', '#ff4d6d', '#ffb830'], outfits: ['skirt', 'hoodie'], wings: ['fairy', 'butterfly'], hats: ['ears', 'flowers'] },
  { id: 'dragon',   name: '🐉 Dragon Fantasy',     hint: 'Bold red/gold/violet, cape, dragon wings & pet!', colors: ['#ff4d6d', '#ffb830', '#4a1c78'], outfits: ['cape', 'ballgown'], wings: ['dragon', 'bat'], hats: ['crown', 'witch'] },
  { id: 'rainbow',  name: '🌈 Rainbow Unicorn',    hint: 'Bright pastel colours, Rainbow Monarch wings!', colors: ['#ff6ab5', '#1ed2c5', '#ffb830', '#32d583'], outfits: ['skirt', 'ballgown'], wings: ['butterfly', 'fairy'], hats: ['flowers', 'halo'] },
  { id: 'witch',    name: '🧙 Enchanted Witch',    hint: 'Purple cape, wavy hair, witch hat & spooky pet!', colors: ['#4a1c78', '#341c54', '#5e60ce'], outfits: ['cape', 'ballgown'], wings: ['bat', 'fairy'], hats: ['witch'] },
  { id: 'popstar',  name: '🎸 Pop Star Concert',   hint: 'Sporty hoodie or skirt, bold hair & star pose!', colors: ['#ff4d6d', '#ff6ab5', '#1ed2c5'], outfits: ['hoodie', 'skirt'], wings: ['butterfly', 'fairy'], hats: ['ears', 'crown'] },
  { id: 'cozy',     name: '🐾 Cozy Pet Lover',     hint: 'Comfy hoodie, cute bob & your favourite pet!', colors: ['#32d583', '#ff6ab5', '#ffb830'], outfits: ['hoodie', 'skirt'], wings: ['fairy', 'none'], hats: ['ears', 'flowers'] },
  { id: 'winter',   name: '❄️ Winter Wonderland',  hint: 'Icy teal/white, angel wings, halo & penguin!', colors: ['#1ed2c5', '#5e60ce', '#f4f4f8'], outfits: ['ballgown', 'cape'], wings: ['angel', 'fairy'], hats: ['halo', 'crown'] },
];

const AI_MODELS = [
  { name: 'xX_PixelCat_Xx', skin: '#ffe0c4' },
  { name: 'MidnightMochi',  skin: '#f5e1d5' },
  { name: 'StarSkater',     skin: '#e0ac80' },
];

export function createFashionManager(scene, callbacks = {}) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  // Build Glamorous Rose-Gold & Velvet Runway Studio
  const floor = new THREE.Mesh(
    makeRoundedBlockGeo(26, 0.8, 30, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x26153f, roughness: 0.3, metalness: 0.15 })
  );
  floor.position.set(0, -0.4, 0);
  floor.receiveShadow = true;
  root.add(floor);

  // Sparkling Pink-Gold Catwalk Runway!
  const runway = new THREE.Mesh(
    makeRoundedBlockGeo(6.4, 0.52, 23, 0.55),
    new THREE.MeshStandardMaterial({ color: 0xff78c8, emissive: 0x52103c, emissiveIntensity: 0.3, roughness: 0.18, metalness: 0.25 })
  );
  runway.position.set(0, 0.26, 0.5);
  runway.receiveShadow = true;
  root.add(runway);

  // Glowing gold side strips along the catwalk
  const goldStripMat = new THREE.MeshBasicMaterial({ color: 0xffe46b });
  for (const sx of [-3.1, 3.1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 22.4), goldStripMat);
    strip.position.set(sx, 0.54, 0.5);
    root.add(strip);
    for (let z = -8; z <= 10; z += 4.5) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 4.4, 10), new THREE.MeshStandardMaterial({ color: 0xffd44d, metalness: 0.5, roughness: 0.22 }));
      pillar.position.set(sx * 1.35, 2.2, z);
      root.add(pillar);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshBasicMaterial({ color: z % 9 === 0 ? 0xff9ef0 : 0x7efaff }));
      orb.position.set(sx * 1.35, 4.55, z);
      root.add(orb);
    }
  }

  // Grand Glamour Backstage Arch
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(4.4, 0.26, 10, 32, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xffd44d, emissive: 0x7a5500, emissiveIntensity: 0.4, metalness: 0.5, roughness: 0.2 })
  );
  arch.position.set(0, 0.5, -9.8);
  root.add(arch);

  const studioSign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex('👗 MOBLOX RUNWAY', 'Dress to Impress!', '#3b0c3d', '#ffd44d'),
    transparent: true,
  }));
  studioSign.position.set(0, 5.9, -9.8);
  studioSign.scale.set(5.4, 2.1, 1);
  root.add(studioSign);

  // 3D Winner's Podium (hidden until podium phase!)
  const podiumGrp = new THREE.Group();
  podiumGrp.position.set(0, 0.5, 4.5);
  podiumGrp.visible = false;
  const podiumDefs = [
    { place: 1, x: 0,    h: 1.75, col: 0xffd44d },
    { place: 2, x: -2.4, h: 1.15, col: 0xd8e2f5 },
    { place: 3, x: 2.4,  h: 0.78, col: 0xe6955a },
  ];
  for (const pd of podiumDefs) {
    const block = new THREE.Mesh(
      makeRoundedBlockGeo(2.1, pd.h, 2.1, 0.3),
      new THREE.MeshStandardMaterial({ color: pd.col, metalness: 0.35, roughness: 0.22 })
    );
    block.position.set(pd.x, pd.h / 2, 0);
    podiumGrp.add(block);
  }
  root.add(podiumGrp);

  const state = {
    root,
    phase: 'dress', // 'dress' | 'runway' | 'podium'
    theme: FASHION_THEMES[0],
    timer: 60,
    contestants: [], // { name, isMe, style, eq, avatar, score, voted, poses }
    walkIdx: 0,
    walkT: 0,
    podiumModels: [],
    myPosesCount: 0,
    roundNum: 1,
    spinYaw: 0,
  };

  function clearContestantModels() {
    for (const c of state.contestants) {
      if (c.avatar) { root.remove(c.avatar.root); c.avatar = null; }
    }
    for (const av of state.podiumModels) root.remove(av.root);
    state.podiumModels = [];
  }

  function makeAiContestantOutfit(ai, theme) {
    const onTheme = Math.random() < 0.78;
    const allCols = ['#ff6ab5', '#1ed2c5', '#4a1c78', '#ffb830', '#ff4d6d', '#5e60ce', '#32d583'];
    const allOutfits = ['skirt', 'ballgown', 'hoodie', 'cape'];
    const allHairs = ['ponytails', 'wavy', 'bob', 'bun'];
    const allWings = ['fairy', 'bat', 'angel', 'butterfly', 'dragon'];
    const allHats = ['crown', 'flowers', 'ears', 'witch', 'halo', 'none'];
    const allPets = ['axolotl', 'capybara', 'kitty', 'unicorn', 'kitsune', 'phoenix', 'boba', 'penguin'];
    const hairCols = ['#ffd873', '#6b4228', '#1d1828', '#ff85d8', '#78e8ff', '#d9534f'];

    const style = {
      name: ai.name,
      skin: ai.skin,
      shirt: onTheme ? pick(theme.colors) : pick(allCols),
      pants: pick(['#6847b8', '#274c9c', '#171224', '#ff85a2', '#f4f4f8']),
      hair: pick(hairCols),
      hairstyle: pick(allHairs),
      outfit: onTheme ? pick(theme.outfits) : pick(allOutfits),
      fabric: pick(['satin', 'sequins', 'galaxy', 'floral', 'brocade', 'rainbow']),
    };
    const eq = {
      gear: 'none',
      wings: onTheme ? pick(theme.wings) : pick(allWings),
      hat: onTheme ? pick(theme.hats) : pick(allHats),
      pet: pick(allPets),
      trail: 'none',
    };
    return { style, eq };
  }

  function scoreOutfitForTheme(style, eq, theme, posesCount = 0) {
    let pts = 2.6 + Math.random() * 0.7;
    if (theme.colors.includes(style.shirt)) pts += 0.6;
    if (theme.outfits.includes(style.outfit)) pts += 0.55;
    if (theme.wings.includes(eq.wings)) pts += 0.45;
    if (theme.hats.includes(eq.hat)) pts += 0.45;
    if (eq.pet && eq.pet !== 'none') pts += 0.25;
    pts += Math.min(0.6, posesCount * 0.22);
    return Math.min(5.0, +pts.toFixed(1));
  }

  function startNewRound(playerName, playerStyle, playerEq) {
    clearContestantModels();
    podiumGrp.visible = false;
    state.theme = pick(FASHION_THEMES);
    state.phase = 'dress';
    state.timer = 60;
    state.walkIdx = 0;
    state.walkT = 0;
    state.myPosesCount = 0;
    state.spinYaw = 0;

    state.contestants = [
      {
        name: playerName,
        isMe: true,
        style: { ...playerStyle },
        eq: { ...playerEq, gear: 'none' },
        avatar: null,
        score: 0,
        voted: true,
      },
      ...AI_MODELS.map(ai => {
        const look = makeAiContestantOutfit(ai, state.theme);
        return {
          name: ai.name,
          isMe: false,
          style: look.style,
          eq: look.eq,
          avatar: null,
          score: 0,
          voted: false,
        };
      }),
    ];
    callbacks.onPhaseChange?.(state);
  }

  function beginRunway(playerName, playerStyle, playerEq) {
    if (state.phase !== 'dress') return;
    state.phase = 'runway';
    state.walkIdx = 0;
    state.walkT = 0;
    state.myPosesCount = 0;
    state.contestants[0].name = playerName;
    state.contestants[0].style = { ...playerStyle };
    state.contestants[0].eq = { ...playerEq, gear: 'none' };
    spawnCurrentWalker();
    SFX.checkpoint();
    callbacks.onPhaseChange?.(state);
  }

  function spawnCurrentWalker() {
    clearContestantModels();
    const c = state.contestants[state.walkIdx];
    if (!c) return;
    if (!c.isMe) {
      c.avatar = buildRobloxAvatar(c.style, c.eq, { name: c.name, showNametag: true });
      c.avatar.root.position.set(0, 0.52, -8.5);
      c.avatar.root.rotation.y = Math.PI; // face forward down the runway toward audience & camera!
      root.add(c.avatar.root);
    }
    state.walkT = 0;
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

    const podiumSpots = [
      { x: 0,    y: 0.5 + 1.75, z: 4.5 },
      { x: -2.4, y: 0.5 + 1.15, z: 4.5 },
      { x: 2.4,  y: 0.5 + 0.78, z: 4.5 },
    ];
    ranked.slice(0, 3).forEach((c, idx) => {
      const av = buildRobloxAvatar(c.style, c.eq, { name: `${['🥇','🥈','🥉'][idx]} ${c.name}`, showNametag: true });
      const sp = podiumSpots[idx];
      av.root.position.set(sp.x, sp.y, sp.z);
      av.root.rotation.y = Math.PI; // face the cheering camera!
      root.add(av.root);
      state.podiumModels.push(av);
    });

    const myPlace = ranked.findIndex(c => c.isMe) + 1;
    SFX.podium();
    callbacks.onPodium?.({ ranked, myPlace, theme: state.theme });
    callbacks.onPhaseChange?.(state);
  }

  function update(dt, clock, player, spawnBurst) {
    if (!root.visible) return null;

    if (state.phase === 'dress') {
      state.timer -= dt;
      // Stand at the backlit dressing mirror facing the camera (drag spin supported!)
      player.x = 0; player.y = 0.52; player.z = -5.0;
      player.vx = player.vy = player.vz = 0;
      player.facing = Math.PI + state.spinYaw;
      if (state.timer <= 0) {
        beginRunway(state.contestants[0].name, state.contestants[0].style, state.contestants[0].eq);
      }
      return {
        camPos: new THREE.Vector3(0, 2.35, -0.5),
        camLook: new THREE.Vector3(0, 1.72, -5.0),
      };
    }

    if (state.phase === 'runway') {
      state.walkT += dt;
      const cur = state.contestants[state.walkIdx];
      const walkDur = cur?.isMe ? 7.5 : 6.5;

      // Walk smoothly from z=-8.5 to z=+7.5 (2.8s), then pose & sparkle!
      const moveP = Math.min(1, state.walkT / 2.7);
      const wz = -8.5 + moveP * 16.0;
      const walking = moveP < 1;

      if (cur?.isMe) {
        player.x = 0; player.y = 0.52; player.z = wz;
        player.facing = Math.PI; // facing straight down runway at the camera!
        player.onGround = true;
        player.walkPh = clock * 11;
        if (!walking && !player.emote) player.emote = 'starPose';
      } else if (cur?.avatar) {
        // Hide player backstage while AI model struts
        player.x = 0; player.y = 0.52; player.z = -12;
        cur.avatar.root.position.set(0, 0.52, wz);
        cur.avatar.root.rotation.y = Math.PI + (walking ? 0 : Math.sin(clock * 2.2) * 0.45);
        animateAvatar(cur.avatar, {
          onGround: true,
          moving: walking,
          walkPh: clock * 11,
          emote: walking ? null : 'starPose',
          emoteT: state.walkT,
        }, dt, clock);
      }

      if (!walking && Math.random() < dt * 2.4 && spawnBurst) {
        SFX.cameraFlash();
        spawnBurst(rnd(-1.5, 1.5), rnd(1.5, 3.2), wz, [0xffffff, 0xffe46b, 0xff78d4], 6, 4.5);
      }

      if (state.walkT >= walkDur) {
        advanceWalker();
      }

      return {
        camPos: new THREE.Vector3(Math.sin(clock * 0.4) * 1.4, 2.7, wz + 5.6),
        camLook: new THREE.Vector3(0, 1.85, wz),
      };
    }

    // PODIUM PHASE
    player.x = 0; player.y = -20; player.z = 0; // hide player avatar since podium avatar shows her!
    state.podiumModels.forEach((av, idx) => {
      animateAvatar(av, {
        onGround: true,
        moving: false,
        emote: idx === 0 ? 'cheer' : 'dance',
        emoteT: clock,
      }, dt, clock);
    });
    if (Math.random() < dt * 3.5 && spawnBurst) {
      spawnBurst(rnd(-3.5, 3.5), rnd(3.2, 5.5), 4.5, [0xffd44d, 0xff6ab5, 0x62f295, 0x82e6ff], 12, 7.0);
    }
    return {
      camPos: new THREE.Vector3(Math.sin(clock * 0.35) * 1.8, 4.1, 15.6),
      camLook: new THREE.Vector3(0, 2.75, 4.5),
    };
  }

  return {
    state,
    startNewRound,
    beginRunway,
    rateCurrentContestant,
    advanceWalker,
    update,
    recordMyPose() { state.myPosesCount++; },
    setVisible(on) { root.visible = on; },
  };
}
