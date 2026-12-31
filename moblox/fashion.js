// Moblox — Walkable 3D "Dress to Impress" Boutique Salon & Glamour Catwalk Runway!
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
  { id: 'galaxy',   name: '✨ Galaxy Starlight',   hint: 'Violet/cyan sparkle, Starry Night fabric & halo!', colors: ['#5e60ce', '#4a1c78', '#1ed2c5'], outfits: ['cape', 'ballgown', 'skirt'], wings: ['butterfly', 'fairy', 'angel'], hats: ['halo', 'crown'] },
  { id: 'kawaii',   name: '🍓 Kawaii Candy Pop',   hint: 'Bright pink, twin tails, pleated skirt & cute pet!', colors: ['#ff6ab5', '#ff4d6d', '#ffb830'], outfits: ['skirt', 'hoodie'], wings: ['fairy', 'butterfly'], hats: ['ears', 'flowers'] },
  { id: 'dragon',   name: '🐉 Dragon Fantasy',     hint: 'Bold red/gold/violet, cape, dragon wings & pet!', colors: ['#ff4d6d', '#ffb830', '#4a1c78'], outfits: ['cape', 'ballgown'], wings: ['dragon', 'bat'], hats: ['crown', 'witch'] },
  { id: 'rainbow',  name: '🌈 Rainbow Unicorn',    hint: 'Rainbow Silk fabric, Rainbow Monarch wings!', colors: ['#ff6ab5', '#1ed2c5', '#ffb830', '#32d583'], outfits: ['skirt', 'ballgown'], wings: ['butterfly', 'fairy'], hats: ['flowers', 'halo'] },
  { id: 'witch',    name: '🧙 Enchanted Witch',    hint: 'Purple cape, wavy hair, witch hat & spooky pet!', colors: ['#4a1c78', '#341c54', '#5e60ce'], outfits: ['cape', 'ballgown'], wings: ['bat', 'fairy'], hats: ['witch'] },
  { id: 'popstar',  name: '🎸 Pop Star Concert',   hint: 'Sporty hoodie or skirt, glitter lace & star pose!', colors: ['#ff4d6d', '#ff6ab5', '#1ed2c5'], outfits: ['hoodie', 'skirt'], wings: ['butterfly', 'fairy'], hats: ['ears', 'crown'] },
  { id: 'cozy',     name: '🐾 Cozy Pet Lover',     hint: 'Comfy hoodie, cute bob & your favourite pet!', colors: ['#32d583', '#ff6ab5', '#ffb830'], outfits: ['hoodie', 'skirt'], wings: ['fairy', 'none'], hats: ['ears', 'flowers'] },
  { id: 'winter',   name: '❄️ Winter Wonderland',  hint: 'Icy teal/white, angel wings, halo & penguin!', colors: ['#1ed2c5', '#5e60ce', '#f4f4f8'], outfits: ['ballgown', 'cape'], wings: ['angel', 'fairy'], hats: ['halo', 'crown'] },
];

const AI_MODELS = [
  { name: 'xX_PixelCat_Xx', skin: '#ffe0c4' },
  { name: 'MidnightMochi',  skin: '#f5e1d5' },
  { name: 'StarSkater',     skin: '#e0ac80' },
];

function makeMarbleTileTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      const alt = (x + y) % 2 === 0;
      g.fillStyle = alt ? '#fff5fa' : '#f7dce9';
      g.fillRect(x * 128, y * 128, 128, 128);
      g.strokeStyle = 'rgba(235, 195, 130, 0.45)';
      g.lineWidth = 3;
      g.strokeRect(x * 128 + 1.5, y * 128 + 1.5, 125, 125);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 9);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeRunwayCarpetTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, '#ff68b4');
  gr.addColorStop(0.15, '#ff98cf');
  gr.addColorStop(0.5, '#ffb8e2');
  gr.addColorStop(0.85, '#ff98cf');
  gr.addColorStop(1, '#ff68b4');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  // Subtle golden sparkle stars down the carpet
  g.fillStyle = 'rgba(255, 240, 150, 0.75)';
  for (let i = 0; i < 16; i++) {
    const x = 36 + ((i * 53) % 184), y = (i * 41) % 256;
    g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 5);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createFashionManager(scene, callbacks = {}) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const platforms = []; // real walkable platforms so player runs & jumps naturally everywhere!
  const stations = [];  // interactive 3D boutique styling stations (walk up to use!)

  const marbleTex = makeMarbleTileTex();
  const carpetTex = makeRunwayCarpetTex();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd559, metalness: 0.55, roughness: 0.2 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xffebf4, roughness: 0.45 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xff8ec8, roughness: 0.3 });

  function addWalkPlat(x, y, z, w, h, d, mat) {
    const mesh = new THREE.Mesh(makeRoundedBlockGeo(w, h, d, 0.45), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    root.add(mesh);
    platforms.push({ mesh, x, y, z, w, h, d, prevX: x, prevY: y, prevZ: z, type: 'solid', state: 'idle' });
    return mesh;
  }

  // 1. Bright Cream-and-Blush Marble Boutique Salon Floor (28 x 30 walkable!)
  addWalkPlat(0, -0.4, 0, 28, 0.8, 30, new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.28, metalness: 0.08 }));

  // 2. Raised Pink-Gold Glamour Catwalk Runway down the middle (z = -6 to +12)
  addWalkPlat(0, 0.16, 3.0, 5.8, 0.32, 18.0, new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.22, metalness: 0.12 }));

  // Boutique Interior Walls (pastel rose + gold wainscot + arched mirror alcoves — NO dark empty void!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, 8.5, 0.6), wallMat);
  backWall.position.set(0, 4.2, -14.8); backWall.receiveShadow = true; root.add(backWall);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 8.5, 30), wallMat);
  leftWall.position.set(-13.8, 4.2, 0); leftWall.receiveShadow = true; root.add(leftWall);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 8.5, 30), wallMat);
  rightWall.position.set(13.8, 4.2, 0); rightWall.receiveShadow = true; root.add(rightWall);

  // Decorative gold molding rails & glowing vanity light bulbs along boutique walls
  for (const wy of [1.2, 7.6]) {
    const mBack = new THREE.Mesh(new THREE.BoxGeometry(27.6, 0.22, 0.72), goldMat);
    mBack.position.set(0, wy, -14.7); root.add(mBack);
  }
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff6cc });
  for (let bx = -11; bx <= 11; bx += 2.75) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), bulbMat);
    b.position.set(bx, 7.2, -14.3); root.add(b);
  }

  // Sparkling Hanging Crystal Chandelier in centre of the Boutique ceiling!
  const chand = new THREE.Group();
  chand.position.set(0, 7.8, -5.0);
  const cRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.08, 8, 24), goldMat);
  cRing1.rotation.x = Math.PI / 2; chand.add(cRing1);
  const cRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 8, 20), goldMat);
  cRing2.rotation.x = Math.PI / 2; cRing2.position.y = -0.65; chand.add(cRing2);
  const crysMat = new THREE.MeshStandardMaterial({ color: 0xd8f8ff, emissive: 0x82e6ff, emissiveIntensity: 0.55, roughness: 0.1 });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), crysMat);
    drop.scale.set(0.7, 1.5, 0.7);
    drop.position.set(Math.cos(a) * 2.1, -0.35, Math.sin(a) * 2.1);
    chand.add(drop);
  }
  root.add(chand);

  // Grand Glamour Backstage Archway leading onto the Runway
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.24, 10, 28, Math.PI), goldMat);
  arch.position.set(0, 0.32, -6.0);
  root.add(arch);
  const studioSign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex('👗 DRESS TO IMPRESS', 'Walk to Racks & Strut!', '#5c144e', '#ffd44d'),
    transparent: true,
  }));
  studioSign.position.set(0, 5.2, -6.0);
  studioSign.scale.set(4.8, 1.9, 1);
  root.add(studioSign);

  // Runway Velvet Rope Stanchions (set wide off the runway edge so you never snag on them!)
  for (const sx of [-4.4, 4.4]) {
    for (let z = -4; z <= 11; z += 3.75) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.15, 10), goldMat);
      post.position.set(sx, 0.58, z); root.add(post);
      const topOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), bulbMat);
      topOrb.position.set(sx, 1.2, z); root.add(topOrb);
    }
  }

  // Volumetric Glamorous Stage Spotlight Cone that follows the active runway walker!
  const spotCone = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 10.5, 22, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffd6ee, transparent: true, opacity: 0.075,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
    })
  );
  spotCone.position.set(0, 5.4, 2.0);
  root.add(spotCone);

  // Interactive 3D Boutique Styling Stations you can actually WALK UP TO!
  function addBoutiqueStation(id, x, z, title, sub, colHex, propBuilder) {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.85, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: colHex, emissive: colHex, emissiveIntensity: 0.28, roughness: 0.22 })
    );
    pad.position.set(x, 0.07, z); pad.receiveShadow = true; root.add(pad);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.07, 8, 28), goldMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.16, z); root.add(ring);
    if (propBuilder) {
      const prop = propBuilder();
      prop.position.set(x, 0.14, z);
      root.add(prop);
    }
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeSignTex(title, sub, '#3d1042', '#ffd44d'),
      transparent: true,
    }));
    sign.position.set(x, 3.4, z); sign.scale.set(3.2, 1.32, 1); root.add(sign);
    stations.push({ id, x, z, cool: 0, ring });
  }

  // Station 1: 👗 Couture Dress & Fabric Rack (Left-Back)
  addBoutiqueStation('dress', -8.2, -9.2, '👗 Dress & Fabric', 'Step to Style!', 0xff85c8, () => {
    const g = new THREE.Group();
    const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), goldMat);
    rackBar.rotation.z = Math.PI / 2; rackBar.position.set(0, 2.2, -0.8); g.add(rackBar);
    for (const dx of [-1.0, 0, 1.0]) {
      const col = dx < 0 ? 0xff6ab5 : dx === 0 ? 0x7a3bff : 0xffd44d;
      const gown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.48, 1.25, 14), new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 }));
      gown.position.set(dx, 1.35, -0.8); gown.castShadow = true; g.add(gown);
    }
    return g;
  });

  // Station 2: 💇 Hair & Crown Vanity Mirror (Right-Back)
  addBoutiqueStation('hair', 8.2, -9.2, '💇 Hair & Crowns', 'Step to Style!', 0x82e6ff, () => {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 0.18), goldMat);
    frame.position.set(0, 1.5, -0.9); g.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.25, 0.2), new THREE.MeshStandardMaterial({ color: 0xe6f8ff, metalness: 0.6, roughness: 0.08 }));
    glass.position.set(0, 1.5, -0.88); g.add(glass);
    return g;
  });

  // Station 3: 🦋 Wings & Sparkle Stand (Left-Mid)
  addBoutiqueStation('wings', -8.6, -1.8, '🦋 Wings & Flair', 'Step to Style!', 0xc478ff, () => {
    const g = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.1, 14), trimMat);
    ped.position.set(-0.6, 0.55, 0); g.add(ped);
    for (const sx of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), new THREE.MeshStandardMaterial({ color: 0xff9ef0, emissive: 0xff5fa2, emissiveIntensity: 0.35, transparent: true, opacity: 0.88 }));
      w.scale.set(1.4, 0.72, 0.12); w.position.set(-0.6 + sx * 0.52, 1.6, 0); g.add(w);
    }
    return g;
  });

  // Station 4: 🐾 Pet Boutique Cushion (Right-Mid)
  addBoutiqueStation('pet', 8.6, -1.8, '🐾 Runway Pets', 'Step to Pick!', 0x7ef2c2, () => {
    const g = new THREE.Group();
    const bed = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.32, 18), new THREE.MeshStandardMaterial({ color: 0xff78b8, roughness: 0.6 }));
    bed.position.set(0.6, 0.16, 0); g.add(bed);
    return g;
  });

  // 3D Winner's Podium at far end of Runway (rises cleanly during podium phase!)
  const podiumGrp = new THREE.Group();
  podiumGrp.position.set(0, 0.32, 7.2);
  podiumGrp.visible = false;
  for (const pd of [
    { x: 0, h: 1.65, col: 0xffd44d },
    { x: -2.4, h: 1.1, col: 0xdce6f7 },
    { x: 2.4, h: 0.75, col: 0xe6955a },
  ]) {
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
    platforms,
    hazards: [],
    coins: [],
    trusses: [],
    stations,
    phase: 'dress', // 'dress' | 'runway' | 'podium'
    theme: FASHION_THEMES[0],
    timer: 65,
    contestants: [],
    walkIdx: 0,
    walkT: 0,
    podiumModels: [],
    myPosesCount: 0,
    activeStationTab: 'dress',
    autoWalkMe: false,
    ranked: [],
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

    return {
      style: {
        name: ai.name, skin: ai.skin,
        shirt: onTheme ? pick(theme.colors) : pick(allCols),
        pants: pick(['#6847b8', '#274c9c', '#171224', '#ff85a2', '#f4f4f8']),
        hair: pick(hairCols),
        hairstyle: pick(allHairs),
        outfit: onTheme ? pick(theme.outfits) : pick(allOutfits),
        fabric: pick(['satin', 'sequins', 'galaxy', 'floral', 'brocade', 'rainbow']),
      },
      eq: {
        gear: 'none',
        wings: onTheme ? pick(theme.wings) : pick(allWings),
        hat: onTheme ? pick(theme.hats) : pick(allHats),
        pet: pick(allPets),
        trail: 'none',
      },
    };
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
    state.theme = pick(FASHION_THEMES);
    state.phase = 'dress';
    state.timer = 65;
    state.walkIdx = 0;
    state.walkT = 0;
    state.myPosesCount = 0;
    state.autoWalkMe = false;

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
    state.walkT = 0;
    state.myPosesCount = 0;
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
      c.avatar.root.position.set(0, 0.34, -5.5);
      c.avatar.root.rotation.y = Math.PI;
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
      { x: 0,    y: 0.32 + 1.65, z: 7.2 },
      { x: -2.4, y: 0.32 + 1.1,  z: 7.2 },
      { x: 2.4,  y: 0.32 + 0.75, z: 7.2 },
    ];
    ranked.slice(0, 3).forEach((c, idx) => {
      const av = buildRobloxAvatar(c.style, c.eq, { name: `${['🥇', '🥈', '🥉'][idx]} ${c.name}`, showNametag: true });
      const sp = podiumSpots[idx];
      av.root.position.set(sp.x, sp.y, sp.z);
      av.root.rotation.y = Math.PI;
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

    chand.rotation.y = clock * 0.4;

    if (state.phase === 'dress') {
      state.timer -= dt;
      spotCone.position.set(player.x, 5.3, player.z);
      // Check if player walked onto any of the 4 glowing 3D Boutique Stations!
      for (const st of stations) {
        st.ring.rotation.z = clock * 1.4;
        if (st.cool > 0) st.cool -= dt;
        if (st.cool <= 0 && Math.hypot(player.x - st.x, player.z - st.z) < 2.0) {
          st.cool = 3.0;
          state.activeStationTab = st.id;
          callbacks.onEnterStation?.(st.id);
        }
      }
      if (state.timer <= 0) {
        beginRunway(state.contestants[0].name, state.contestants[0].style, state.contestants[0].eq);
      }
      return;
    }

    if (state.phase === 'runway') {
      state.walkT += dt;
      const cur = state.contestants[state.walkIdx];
      const walkDur = cur?.isMe ? 11.0 : 6.8;

      if (!cur?.isMe && cur?.avatar) {
        const moveP = Math.min(1, state.walkT / 2.8);
        const wz = -5.5 + moveP * 14.5;
        const walking = moveP < 1;
        cur.avatar.root.position.set(0, 0.34, wz);
        spotCone.position.set(0, 5.4, wz);
        cur.avatar.root.rotation.y = Math.PI + (walking ? 0 : Math.sin(clock * 2.2) * 0.45);
        animateAvatar(cur.avatar, {
          onGround: true, moving: walking, walkPh: clock * 11,
          emote: walking ? null : 'starPose', emoteT: state.walkT,
        }, dt, clock);
        if (!walking && Math.random() < dt * 2.2 && spawnBurst) {
          SFX.cameraFlash();
          spawnBurst(rnd(-1.5, 1.5), rnd(1.5, 3.2), wz, [0xffffff, 0xffe46b, 0xff78d4], 6, 4.5);
        }
      } else if (cur?.isMe) {
        spotCone.position.set(player.x, 5.4, player.z);
        if (Math.random() < dt * 1.8 && spawnBurst) {
          spawnBurst(player.x + rnd(-1.2, 1.2), player.y + rnd(1.4, 2.8), player.z, [0xffffff, 0xffe46b, 0xff78d4], 5, 4.0);
        }
      }

      if (state.walkT >= walkDur) {
        advanceWalker();
      }
      return;
    }

    // PODIUM PHASE
    spotCone.position.set(0, 6.0, 7.2);
    state.podiumModels.forEach((av, idx) => {
      animateAvatar(av, {
        onGround: true, moving: false,
        emote: idx === 0 ? 'cheer' : 'dance', emoteT: clock,
      }, dt, clock);
    });
    if (Math.random() < dt * 3.5 && spawnBurst) {
      spawnBurst(rnd(-3.5, 3.5), rnd(3.2, 5.5), 7.2, [0xffd44d, 0xff6ab5, 0x62f295, 0x82e6ff], 12, 7.0);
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
    recordMyPose() { state.myPosesCount++; },
    setVisible(on) { root.visible = on; },
  };
}
