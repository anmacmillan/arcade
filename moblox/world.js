// Moblox — Interactive Pet Plaza & 20-Stage Classic Roblox Sky Obby World Builder
import * as THREE from './three.module.js';
import { rnd, SAVE } from './state.js';
import { makeRoundedBlockGeo } from './geom.js';

function makeStudTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 128, 128);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(1, '#e8eef8');
  g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 6; g.strokeRect(5, 5, 118, 118);
  g.strokeStyle = 'rgba(20,30,60,0.16)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 125, 125);
  for (const [x, y] of [[34, 34], [94, 34], [34, 94], [94, 94]]) {
    g.fillStyle = 'rgba(20,30,60,0.14)';
    g.beginPath(); g.arc(x + 2, y + 3, 15, 0, Math.PI * 2); g.fill();
    const sg = g.createRadialGradient(x - 4, y - 4, 2, x, y, 16);
    sg.addColorStop(0, 'rgba(255,255,255,0.82)');
    sg.addColorStop(1, 'rgba(220,230,248,0.35)');
    g.fillStyle = sg;
    g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBoostTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#0ea5e9'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#e0faff'; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const y of [40, 92]) {
    g.beginPath(); g.moveTo(24, y + 20); g.lineTo(64, y - 16); g.lineTo(104, y + 20); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeBounceTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#3ef572'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#d4ffe0'; g.lineWidth = 8;
  g.beginPath(); g.arc(64, 64, 44, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(64, 64, 22, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeConveyorTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#262b38'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#ffd44d';
  g.fillRect(0, 0, 128, 10); g.fillRect(0, 118, 128, 10);
  g.strokeStyle = '#ffdf4d'; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const x of [36, 92]) {
    g.beginPath(); g.moveTo(x - 16, 30); g.lineTo(x + 14, 64); g.lineTo(x - 16, 98); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeLavaTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 128, 128);
  gr.addColorStop(0, '#ff3b1f');
  gr.addColorStop(0.5, '#ff7315');
  gr.addColorStop(1, '#e6192e');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#ffe047';
  for (const [x, y, r] of [[24, 30, 14], [88, 28, 12], [58, 74, 18], [104, 96, 14], [22, 104, 10]]) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeTrussTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#4c5568'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#252b38'; g.fillRect(14, 14, 100, 100);
  g.strokeStyle = '#9aa6bf'; g.lineWidth = 12;
  g.strokeRect(8, 8, 112, 112);
  g.beginPath(); g.moveTo(10, 10); g.lineTo(118, 118); g.moveTo(118, 10); g.lineTo(10, 118); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeSignTex(title, sub, bg = '#151c38', border = '#5ef3a0') {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.strokeStyle = border; g.lineWidth = 10;
  g.beginPath(); g.roundRect(8, 8, 368, 144, 24); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.font = 'bold 34px "Avenir Next", sans-serif'; g.textAlign = 'center';
  g.fillText(title, 192, 68);
  g.fillStyle = '#ffe26a'; g.font = 'bold 30px "Avenir Next", sans-serif';
  g.fillText(sub, 192, 118);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);

  const STUD_TEX = makeStudTex();
  const BOOST_TEX = makeBoostTex();
  const BOUNCE_TEX = makeBounceTex();
  const CONVEYOR_TEX = makeConveyorTex();
  const LAVA_TEX = makeLavaTex();
  const TRUSS_TEX = makeTrussTex();

  // Nano Banana painted lush meadow grass texture for Pet Plaza!
  const loader = new THREE.TextureLoader();
  const GRASS_TEX = loader.load('./assets/tex_grass.jpg');
  GRASS_TEX.wrapS = GRASS_TEX.wrapT = THREE.RepeatWrapping;
  GRASS_TEX.colorSpace = THREE.SRGBColorSpace;
  GRASS_TEX.repeat.set(4, 3.5);

  const platforms = [];
  const hazards = [];
  const coins = [];
  const chests = [];
  const trusses = [];
  const pads = [];
  const checkpoints = [];
  const discoTiles = [];
  const animatedTextures = [CONVEYOR_TEX, LAVA_TEX];

  function makeBlockMat(hex, opts = {}) {
    const isBoost = opts.type === 'boost';
    const isBounce = opts.type === 'bounce';
    const isConv = opts.type === 'conveyor';
    const isLava = opts.type === 'lava';
    const isGrass = !!opts.grass;
    let tex = null;
    if (isGrass) {
      tex = GRASS_TEX;
    } else if (!opts.noStud) {
      if (isBoost) tex = BOOST_TEX;
      else if (isBounce) tex = BOUNCE_TEX;
      else if (isConv) {
        tex = CONVEYOR_TEX.clone();
        tex.needsUpdate = true;
        tex.repeat.set(Math.max(1, Math.round((opts.w || 4) * 0.45)), Math.max(1, Math.round((opts.d || 4) * 0.45)));
        animatedTextures.push(tex);
      } else if (isLava) {
        tex = LAVA_TEX.clone();
        tex.needsUpdate = true;
        tex.repeat.set(Math.max(1, Math.round((opts.w || 4) * 0.3)), Math.max(1, Math.round((opts.d || 4) * 0.3)));
        animatedTextures.push(tex);
      } else {
        tex = STUD_TEX.clone();
        tex.needsUpdate = true;
        tex.repeat.set(Math.max(1, Math.round((opts.w || 2) * 0.5)), Math.max(1, Math.round((opts.d || 2) * 0.5)));
      }
    }
    return new THREE.MeshStandardMaterial({
      color: (isBoost || isBounce || isConv || isLava || isGrass) ? 0xffffff : hex,
      map: tex,
      roughness: opts.transparent ? 0.14 : isLava ? 0.25 : isGrass ? 0.65 : 0.26,
      metalness: opts.transparent ? 0.12 : 0.08,
      emissive: isLava ? 0xff3b00 : (opts.emissive || 0x000000),
      emissiveIntensity: isLava ? 0.65 : (opts.emissiveIntensity || 0),
      transparent: !!opts.transparent,
      opacity: opts.opacity ?? 1,
    });
  }

  // Sculpted floating fantasy island underside (faceted warm rock/amethyst cone + orbiting pebbles!)
  function addIslandBase(x, yTop, z, w, d, gothic = false) {
    const r = Math.max(w, d) * 0.56;
    const h = Math.min(7.5, Math.max(2.6, r * 0.68));
    const rockMat = new THREE.MeshStandardMaterial({
      color: gothic ? 0x2c1b47 : 0xc48b60,
      roughness: 0.78,
      flatShading: true,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rockMat);
    cone.rotation.x = Math.PI;
    cone.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    cone.position.set(x, yTop - 0.5 - h / 2, z);
    world.add(cone);
    // Decorative floating pebble rocks underneath
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.5;
      const peb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 + (i % 2) * 0.2, 0), rockMat);
      peb.position.set(x + Math.cos(a) * (r * 0.85), yTop - 1.6 - i * 0.6, z + Math.sin(a) * (r * 0.85));
      world.add(peb);
    }
  }

  function addPlat(x, y, z, w, h, d, color, extra = {}) {
    const mat = makeBlockMat(color, { w, d, ...extra });
    const useRounded = extra.type !== 'fakeGlass' && extra.type !== 'lava';
    const geo = useRounded ? makeRoundedBlockGeo(w, h, d, Math.min(0.45, Math.min(w, d) * 0.16)) : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = useRounded && !extra.transparent;
    world.add(mesh);
    const p = {
      mesh, x, y, z, w, h, d,
      baseX: x, baseY: y, baseZ: z,
      prevX: x, prevY: y, prevZ: z,
      type: extra.type || 'solid',
      ...extra,
      state: 'idle',
      timer: 0,
    };
    platforms.push(p);
    return p;
  }

  // Cute 3D pastel flower tufts & glowing floating crystals for lush Pet Plaza & Sky Islands
  function addFlowerCluster(x, y, z, petalCol = 0xff85c8) {
    const g = new THREE.Group();
    const stemM = new THREE.MeshStandardMaterial({ color: 0x2ecc71, roughness: 0.6 });
    const petM = new THREE.MeshStandardMaterial({ color: petalCol, emissive: petalCol, emissiveIntensity: 0.15, roughness: 0.3 });
    const cenM = new THREE.MeshBasicMaterial({ color: 0xffe46b });
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1;
      const fx = Math.cos(a) * 0.32, fz = Math.sin(a) * 0.32;
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.32, 6), stemM);
      st.position.set(fx, 0.16, fz); g.add(st);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), petM);
      fl.scale.set(1.2, 0.45, 1.2); fl.position.set(fx, 0.34, fz); g.add(fl);
      const ce = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), cenM);
      ce.position.set(fx, 0.38, fz); g.add(ce);
    }
    g.position.set(x, y, z);
    world.add(g);
  }

  function addFloatingCrystal(x, y, z, col = 0x82e6ff) {
    const m = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.9 })
    );
    m.scale.set(0.75, 1.65, 0.75);
    m.position.set(x, y, z);
    world.add(m);
    return m;
  }

  function addTruss(x, yBottom, z, height = 5.0, width = 1.6, depth = 0.7) {
    const tex = TRUSS_TEX.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1, Math.max(2, Math.round(height * 0.75)));
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.25 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
    mesh.position.set(x, yBottom + height / 2, z);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({ color: 0xd9e4ff, transparent: true, opacity: 0.6 })
    );
    mesh.add(edges);
    world.add(mesh);
    const t = { mesh, x, yMin: yBottom, yMax: yBottom + height, z, w: width, d: depth };
    trusses.push(t);
    return t;
  }

  function addDecorTree(x, y, z, leafCol = 0xff9ad5) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.42, 2.5, 10),
      new THREE.MeshStandardMaterial({ color: 0x8b5a3c, roughness: 0.8 })
    );
    trunk.position.y = 1.25; g.add(trunk);
    const lm = new THREE.MeshStandardMaterial({ color: leafCol, roughness: 0.42 });
    const puffs = [
      [0, 2.9, 0, 1.35],
      [0.85, 2.6, 0.35, 0.95],
      [-0.8, 2.65, -0.25, 0.98],
      [0.15, 3.65, -0.2, 0.92],
      [-0.3, 2.45, 0.78, 0.82],
    ];
    for (const [px, py, pz, pr] of puffs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 10), lm);
      puff.position.set(px, py, pz);
      puff.castShadow = true; puff.receiveShadow = true;
      g.add(puff);
    }
    trunk.castShadow = true; trunk.receiveShadow = true;
    g.position.set(x, y, z);
    world.add(g);
  }

  function addCoin(x, y, z, value = 5, respawnSecs = 40) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14),
      new THREE.MeshBasicMaterial({ color: 0xffd740 })
    );
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(x, y, z);
    world.add(mesh);
    coins.push({ mesh, x, y, z, value, taken: false, respawn: 0, respawnSecs, ph: rnd(0, 6) });
  }

  function addSecretChest(id, x, y, z, reward = 25) {
    const grp = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72, 0.92), new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.5 }));
    base.position.y = 0.36; grp.add(base);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.34, 0.96), new THREE.MeshStandardMaterial({ color: 0xffc83c, roughness: 0.3, metalness: 0.3 }));
    lid.position.y = 0.86; grp.add(lid);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.16), new THREE.MeshBasicMaterial({ color: 0xfff59d }));
    lock.position.set(0, 0.68, 0.48); grp.add(lock);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 8, 20), new THREE.MeshBasicMaterial({ color: 0xffe46b, transparent: true, opacity: 0.8 }));
    halo.rotation.x = Math.PI / 2; halo.position.y = 0.18; grp.add(halo);
    grp.position.set(x, y, z);
    world.add(grp);
    const opened = SAVE.chestsFound.includes(id);
    if (opened) lid.rotation.x = -0.9;
    chests.push({ id, grp, lid, halo, x, y, z, reward, opened });
  }

  function addCheckpoint(stageIdx, name, x, y, z, gothic = false) {
    const base = stageIdx === 0 ? null : addPlat(x, y - 0.5, z, 8.2, 1, 8.2, gothic ? 0x3b2459 : 0xffffff);
    if (stageIdx > 0) addIslandBase(x, y, z, 8.2, 8.2, gothic);
    const reached = stageIdx <= SAVE.maxStage;
    const padMat = new THREE.MeshStandardMaterial({
      color: stageIdx === 0 || reached ? 0x32e088 : 0xffd44d,
      emissive: stageIdx === 0 || reached ? 0x107040 : 0x664400,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    const padMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.18, 24), padMat);
    padMesh.position.set(x, y + 0.09, z);
    padMesh.receiveShadow = true;
    world.add(padMesh);

    const ringMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.11, 8, 24),
      new THREE.MeshBasicMaterial({ color: gothic ? 0xc278ff : 0xffe478 })
    );
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.set(x, y + 0.65, z);
    world.add(ringMesh);

    const sign = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeSignTex(`Stage ${stageIdx + 1}`, name, gothic ? '#24103a' : '#182448', gothic ? '#c278ff' : '#ffd44d'),
      transparent: true,
    }));
    const sideX = stageIdx === 0 ? -5.4 : (stageIdx % 2 === 0 ? -4.5 : 4.5);
    sign.position.set(x + sideX, y + (stageIdx === 0 ? 3.2 : 2.7), z - (stageIdx === 0 ? 7.2 : 1.2));
    sign.scale.set(3.2, 1.34, 1);
    world.add(sign);

    if (gothic) {
      for (const sx of [-3.3, 3.3]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 2.7, 10), new THREE.MeshStandardMaterial({ color: 0x241936, metalness: 0.4, roughness: 0.4 }));
        post.position.set(x + sx, y + 1.35, z + 3.0);
        post.castShadow = true;
        world.add(post);
        const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), new THREE.MeshStandardMaterial({ color: 0xffc857, emissive: 0xff9922, emissiveIntensity: 0.85, roughness: 0.15 }));
        lamp.position.set(x + sx, y + 2.85, z + 3.0);
        world.add(lamp);
      }
    }

    checkpoints.push({ stage: stageIdx, name, x, y: y + 0.2, z, padMesh, ringMesh, reached, gothic });
    return base;
  }

  function addSpinner(x, y, z, len = 7.4, speed = 1.65, blades = 1) {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.7, 10), new THREE.MeshLambertMaterial({ color: 0x26293d }));
    grp.add(hub);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xff3b52 });
    for (let i = 0; i < blades; i++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(len, 0.36, 0.36), beamMat);
      beam.rotation.y = (i * Math.PI) / blades;
      beam.position.y = 0.2;
      grp.add(beam);
    }
    world.add(grp);
    hazards.push({ type: 'spinner', grp, x, y: y + 0.2, z, halfLen: len / 2, speed, blades, angle: rnd(0, 6) });
  }

  // Smooth spooky billowing rounded Ghost Hazard (no cubes!)
  function addGhostHazard(x, y, z, span = 2.6, speed = 2.1) {
    const grp = new THREE.Group();
    const gMat = new THREE.MeshStandardMaterial({
      color: 0xeaf8ff, emissive: 0x6ecbff, emissiveIntensity: 0.45,
      transparent: true, opacity: 0.88, roughness: 0.18,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 12), gMat);
    dome.position.y = 1.18; grp.add(dome);
    const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.72, 0.95, 16), gMat);
    cloak.position.y = 0.72; grp.add(cloak);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), gMat);
      puff.position.set(Math.cos(a) * 0.52, 0.28, Math.sin(a) * 0.52);
      grp.add(puff);
    }
    const eyeM = new THREE.MeshBasicMaterial({ color: 0xff3b52 });
    const shineM = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (const ex of [-0.2, 0.2]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), eyeM);
      eye.position.set(ex, 1.22, 0.48); grp.add(eye);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), shineM);
      sh.position.set(ex - 0.03, 1.26, 0.56); grp.add(sh);
    }
    const aura = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 8, 22), new THREE.MeshBasicMaterial({ color: 0xc278ff, transparent: true, opacity: 0.6 }));
    aura.rotation.x = Math.PI / 2; aura.position.y = 0.18; grp.add(aura);
    grp.position.set(x, y, z);
    world.add(grp);
    hazards.push({ type: 'ghost', grp, baseX: x, x, y, z, span, speed, ph: rnd(0, 6) });
  }

  function addBoulder(x, y, zStart, zEnd, speed = 9.0, radius = 0.95, ph = 0) {
    const mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(radius, 1),
      new THREE.MeshStandardMaterial({ color: 0xff3b52, emissive: 0x7a0c1b, emissiveIntensity: 0.45, roughness: 0.4 })
    );
    mesh.position.set(x, y + radius, zStart);
    world.add(mesh);
    hazards.push({ type: 'boulder', mesh, x, y: y + radius, z: zStart, zStart, zEnd, speed, radius, ph });
  }

  function addTycoonPad(x, y, z, cat, itemId, label, price) {
    const pad = new THREE.Mesh(
      makeRoundedBlockGeo(2.5, 0.18, 2.5, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x2de87c, emissive: 0x106834, emissiveIntensity: 0.35, roughness: 0.25 })
    );
    pad.position.set(x, y + 0.09, z);
    pad.receiveShadow = true;
    world.add(pad);
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeSignTex(label, `🪙 ${price}`, '#10261e', '#4bff9b'),
      transparent: true,
    }));
    sign.position.set(x, y + 2.0, z);
    sign.scale.set(3.0, 1.25, 1);
    world.add(sign);
    pads.push({ x, y, z, cat, itemId, label, price, pad, sign, cool: 0 });
  }

  /* ================== STAGE 1: INTERACTIVE PET PLAZA ================== */
  addPlat(0, -0.5, 2, 22, 1, 18, 0x5be082, { grass: true });
  addIslandBase(0, 0, 2, 22, 18, false);
  addCheckpoint(0, 'Pet Plaza', 0, 0, 2, false);

  addDecorTree(-9.2, 0, 9.2, 0xff9ad5);
  addDecorTree(9.2, 0, 9.2, 0x7ef2c2);
  addDecorTree(-9.2, 0, -5.2, 0xc39bff);
  addDecorTree(9.2, 0, -5.2, 0xffe46b);

  // 3D pastel flower clusters & floating decorative crystals around Pet Plaza
  [
    [-8.6, 7.2, 0xff85c8], [8.5, 7.0, 0xffe46b], [-4.4, -5.8, 0x82e6ff], [4.4, -5.8, 0xff9ad5],
    [-9.4, -2.8, 0xc39bff], [9.4, -2.8, 0x7ef2c2], [-2.5, 9.6, 0xff85c8], [2.5, 9.6, 0xffe46b],
  ].forEach(([fx, fz, fc]) => addFlowerCluster(fx, 0, fz, fc));
  addFloatingCrystal(-11.4, 2.8, 2.0, 0xff85d8);
  addFloatingCrystal(11.4, 3.0, 2.0, 0x6ef3ff);
  addFloatingCrystal(-11.0, 2.4, -5.5, 0xffe46b);
  addFloatingCrystal(11.0, 2.6, -5.5, 0xc39bff);

  // Rainbow Welcome Arch
  [0xff6b8b, 0xffd44d, 0x62f295, 0x6ecbff].forEach((col, i) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(4.6 - i * 0.28, 0.16, 8, 24, Math.PI), new THREE.MeshBasicMaterial({ color: col }));
    arc.position.set(0, 0.2, -6.2);
    world.add(arc);
  });

  // Rainbow Disco Dance Floor (3x3 colour-cycling tiles on left of Plaza)
  const discoCols = [0xff5fa2, 0xffd44d, 0x4dff9b, 0x4dc8ff, 0xc06bff];
  for (let gx = -1; gx <= 1; gx++) {
    for (let gz = -1; gz <= 1; gz++) {
      const mat = new THREE.MeshBasicMaterial({ color: discoCols[(gx + gz + 4) % discoCols.length] });
      const tile = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 1.65), mat);
      tile.position.set(-7.2 + gx * 1.75, 0.06, 4.4 + gz * 1.75);
      world.add(tile);
      discoTiles.push({ mesh: tile, mat, idx: (gx + 1) * 3 + (gz + 1) });
    }
  }
  const discoSign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex('💃 Disco Floor', 'Step to Dance!', '#261248', '#ff78d4'),
    transparent: true,
  }));
  discoSign.position.set(-7.2, 2.35, 4.4);
  discoSign.scale.set(2.9, 1.2, 1);
  world.add(discoSign);

  // Giant Plaza Trampoline (on right of Plaza) with bonus sky coins!
  addPlat(7.6, 0.2, 4.4, 4.2, 0.45, 4.2, 0x4dff79, { type: 'bounce', emissive: 0x1b7c32, emissiveIntensity: 0.45 });
  for (const [cx, cz] of [[7.6, 4.4], [6.4, 4.4], [8.8, 4.4], [7.6, 3.2]]) {
    addCoin(cx, 5.4, cz, 3, 25);
  }

  // Plaza Coin Fountain (at back of Plaza)
  const fRim = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.55, 16), new THREE.MeshStandardMaterial({ color: 0xe2ecff, roughness: 0.35 }));
  fRim.position.set(0, 0.28, 8.0); world.add(fRim);
  const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.82, 0.58, 16), new THREE.MeshBasicMaterial({ color: 0x45d8ff, transparent: true, opacity: 0.85 }));
  fWater.position.set(0, 0.3, 8.0); world.add(fWater);
  const fPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.7, 10), new THREE.MeshStandardMaterial({ color: 0xffd44d, roughness: 0.3 }));
  fPillar.position.set(0, 1.0, 8.0); world.add(fPillar);
  const fountainCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshBasicMaterial({ color: 0xfff07a }));
  fountainCrown.position.set(0, 2.25, 8.0); world.add(fountainCrown);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + 0.4;
    addCoin(Math.cos(ang) * 2.5, 1.15, 8.0 + Math.sin(ang) * 2.5, 3, 18);
  }

  // 6 Neon Green Tycoon Step-to-Buy Pads right on the Plaza
  addTycoonPad(-7.2, 0, -1.8, 'gear',  'speed',    '⚡ Speed Coil',   40);
  addTycoonPad(7.2,  0, -1.8, 'gear',  'gravity',  '🌀 Gravity Coil', 50);
  addTycoonPad(-3.4, 0, -3.8, 'gear',  'grapple',  '🪝 Grapple Hook', 65);
  addTycoonPad(3.4,  0, -3.8, 'gear',  'balloons', '🎈 Balloons',     85);
  addTycoonPad(-5.6, 0, 8.4,  'wings', 'fairy',    '🦋 Fairy Wings',  45);
  addTycoonPad(5.6,  0, 8.4,  'gear',  'carpet',   '🪄 Magic Carpet', 75);

  // 🗼 Tower of Hell Portal (left Plaza edge)
  const tpGrp = new THREE.Group();
  tpGrp.position.set(-9.6, 0, 0.8);
  const tpRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.22, 10, 24), new THREE.MeshBasicMaterial({ color: 0xff5fa2 }));
  tpRing.position.y = 2.0; tpRing.rotation.y = Math.PI / 2; tpGrp.add(tpRing);
  const tpCore = new THREE.Mesh(new THREE.CircleGeometry(1.55, 20), new THREE.MeshBasicMaterial({ color: 0x38d6ff, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
  tpCore.position.y = 2.0; tpCore.rotation.y = Math.PI / 2; tpGrp.add(tpCore);
  const tpSign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex('🗼 TOWER OF HELL', 'Step In to Climb!', '#261046', '#ff78d4'),
    transparent: true,
  }));
  tpSign.position.set(0, 4.4, 0); tpSign.scale.set(3.4, 1.4, 1); tpGrp.add(tpSign);
  world.add(tpGrp);
  const towerPortal = { x: -9.6, y: 0, z: 0.8, ring: tpRing, cool: 0 };

  // 🥚 Mystery Pet Egg Hatchery Stand (right Plaza edge)
  const eggGrp = new THREE.Group();
  eggGrp.position.set(9.6, 0, 0.8);
  const eggBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.75, 0.45, 16), new THREE.MeshStandardMaterial({ color: 0xffd44d, roughness: 0.3 }));
  eggBase.position.y = 0.22; eggGrp.add(eggBase);
  const eggMesh = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 12), new THREE.MeshStandardMaterial({ color: 0xff9ef0, roughness: 0.22, metalness: 0.15 }));
  eggMesh.scale.set(0.86, 1.18, 0.86); eggMesh.position.y = 1.65; eggGrp.add(eggMesh);
  const eggSign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex('🥚 PET EGGS!', 'Hatch Rare Pets!', '#24143e', '#ffe46b'),
    transparent: true,
  }));
  eggSign.position.set(0, 3.65, 0); eggSign.scale.set(3.3, 1.38, 1); eggGrp.add(eggSign);
  world.add(eggGrp);
  const eggStand = { x: 9.6, y: 0, z: 0.8, mesh: eggMesh, cool: 0 };

  // 🎪 Giant Red Admin Abuse Event Button (beside Coin Fountain, clear of spawn camera)
  const abPed = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.15, 0.32, 16), new THREE.MeshStandardMaterial({ color: 0x262d48 }));
  abPed.position.set(-4.6, 0.16, 7.2); world.add(abPed);
  const abBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.28, 16), new THREE.MeshBasicMaterial({ color: 0xff2b44 }));
  abBtn.position.set(-4.6, 0.42, 7.2); world.add(abBtn);
  const abSign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex('🎪 ADMIN BUTTON', 'Trigger Chaos Event!', '#3b0b18', '#ff6b8b'),
    transparent: true,
  }));
  abSign.position.set(-4.6, 2.05, 7.2); abSign.scale.set(2.9, 1.18, 1); world.add(abSign);
  const adminBtn = { x: -4.6, y: 0, z: 7.2, cool: 0 };

  // 👗 Fashion Show ("Dress to Impress") Portal on right side of Pet Plaza!
  const fpGrp = new THREE.Group();
  fpGrp.position.set(9.6, 0, -4.6);
  const fpRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.22, 10, 24), new THREE.MeshBasicMaterial({ color: 0xffd44d }));
  fpRing.position.y = 2.0; fpRing.rotation.y = Math.PI / 2; fpGrp.add(fpRing);
  const fpCore = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), new THREE.MeshBasicMaterial({ color: 0xff6ab5, transparent: true, opacity: 0.78, side: THREE.DoubleSide }));
  fpCore.position.y = 2.0; fpCore.rotation.y = Math.PI / 2; fpGrp.add(fpCore);
  const fpSign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex('👗 FASHION SHOW', 'Dress to Impress!', '#3b0c3d', '#ffd44d'),
    transparent: true,
  }));
  fpSign.position.set(0, 4.35, 0); fpSign.scale.set(3.4, 1.4, 1); fpGrp.add(fpSign);
  world.add(fpGrp);
  const fashionPortal = { x: 9.6, y: 0, z: -4.6, ring: fpRing, cool: 0 };

  addCoin(0, 1.2, -5.0); addCoin(0, 1.2, -7.2);

  /* ================== STAGE 2: PASTEL STONES (generous kid-friendly gaps!) ================== */
  const pastel = [0xff8cc8, 0xffe46b, 0x7ef2c2, 0x7ec8ff, 0xc39bff];
  addPlat(-0.9, 0.0,  -10.4, 4.6, 0.9, 4.6, pastel[0]); addCoin(-0.9, 1.4, -10.4);
  addPlat(1.0,  0.35, -15.4, 4.6, 0.9, 4.6, pastel[1]); addCoin(1.0,  1.8, -15.4);
  addPlat(-0.9, 0.7,  -20.4, 4.6, 0.9, 4.6, pastel[2]); addCoin(-0.9, 2.2, -20.4);
  addCheckpoint(1, 'Pastel Stones', 0, 1.1, -26.8, false);

  /* ================== STAGE 3: SLIME SPRINGS ================== */
  addPlat(0, 1.0, -34.0, 5.6, 0.8, 5.6, 0x52ff6e, { type: 'bounce', emissive: 0x1f8030, emissiveIntensity: 0.4 });
  addCoin(0, 4.7, -39.0); addCoin(0, 5.5, -41.8);
  addPlat(0, 3.2, -44.6, 5.6, 0.8, 5.6, 0x52ff6e, { type: 'bounce', emissive: 0x1f8030, emissiveIntensity: 0.4 });
  addCoin(0, 7.2, -49.8);
  addCheckpoint(2, 'Slime Springs', 0, 5.2, -55.0, false);

  /* ================== STAGE 4: LAVA SWEEPERS ================== */
  addPlat(0, 5.0, -69.0, 9.6, 1.0, 15.0, 0xffd166);
  addSpinner(0, 5.8, -65.5, 8.2, 1.15, 1);
  addSpinner(0, 5.8, -72.8, 8.2, -1.25, 1);
  addCoin(-2.4, 6.6, -69.0); addCoin(2.4, 6.6, -69.0);
  addCheckpoint(3, 'Lava Sweepers', 0, 5.5, -83, false);

  /* ================== STAGE 5: CONVEYOR RUSH (NEW!) ================== */
  addPlat(0, 5.2, -91.0, 7.2, 0.8, 4.8, 0x262b38, { type: 'conveyor', convX: 2.6, convZ: 0 });
  addCoin(-1.6, 6.6, -91.0);
  addPlat(0, 5.4, -97.8, 7.2, 0.8, 4.8, 0x262b38, { type: 'conveyor', convX: -2.6, convZ: 0 });
  addCoin(1.6, 6.8, -97.8);
  addPlat(0, 5.6, -104.8, 5.6, 0.8, 5.4, 0x262b38, { type: 'conveyor', convX: 0, convZ: 2.4 });
  addCoin(0, 7.0, -104.8);
  addCheckpoint(4, 'Conveyor Rush', 0, 5.8, -113, false);

  /* ================== STAGE 6: SKY FERRIES ================== */
  addPlat(0, 5.4, -121.5, 5.2, 0.8, 5.2, 0x70d6ff, { type: 'moveX', amp: 2.8, speed: 1.05, ph: 0 });
  addCoin(0, 6.8, -121.5);
  addPlat(0, 5.7, -130.5, 5.2, 0.8, 5.2, 0xff99c8, { type: 'moveZ', amp: 2.4, speed: 1.0, ph: 1.2 });
  addCoin(0, 7.1, -130.5);
  addCheckpoint(5, 'Sky Ferries', 0, 6.0, -143, false);

  /* ================== STAGE 7: GLASS BRIDGE + SECRET CHEST #1 ================== */
  const safeSide = [1, -1, 1, -1];
  for (let i = 0; i < 4; i++) {
    const gz = -150 - i * 5.2;
    for (const side of [-1, 1]) {
      const ok = side === safeSide[i];
      addPlat(side * 2.1, 5.6, gz, 3.4, 0.45, 3.8, ok ? 0x9ef0ff : 0xa5e6ff, {
        type: ok ? 'solid' : 'fakeGlass',
        transparent: true,
        opacity: ok ? 0.74 : 0.62,
        emissive: ok ? 0x267488 : 0x164455,
        emissiveIntensity: ok ? 0.35 : 0.12,
      });
      if (ok) addCoin(side * 2.1, 6.8, gz);
    }
  }
  // Secret side path to Secret Coin Chest #1
  addPlat(-5.6, 5.8, -155.2, 2.4, 0.6, 2.4, 0xffe46b);
  addPlat(-8.8, 6.0, -158.0, 3.4, 0.8, 3.4, 0xffd44d, { emissive: 0x664400, emissiveIntensity: 0.35 });
  addSecretChest('chest_glass', -8.8, 6.4, -158.0, 25);
  addCheckpoint(6, 'Glass Bridge', 0, 6.0, -174, false);

  /* ================== STAGE 8: LAVA FLOOR BEAMS (NEW!) ================== */
  addPlat(0, 5.1, -190.5, 11.5, 0.6, 17.5, 0xff3b1f, { type: 'lava' });
  addPlat(-1.8, 5.95, -184.0, 3.2, 0.55, 4.4, 0xe8eef8); addCoin(-1.8, 7.1, -184.0);
  addPlat(1.4,  6.15, -189.2, 3.2, 0.55, 4.2, 0xe8eef8); addCoin(1.4,  7.3, -189.2);
  addPlat(-1.3, 6.15, -194.4, 3.2, 0.55, 4.2, 0xe8eef8); addCoin(-1.3, 7.3, -194.4);
  addPlat(0.2,  6.0,  -198.6, 3.6, 0.55, 3.2, 0xe8eef8);
  addCheckpoint(7, 'Lava Floor', 0, 6.2, -206, false);

  /* ================== STAGE 9: TURBO RUNWAY ================== */
  addPlat(0, 5.7, -214, 4.6, 0.8, 6.5, 0x2de2ff, { type: 'boost', emissive: 0x0a7ea4, emissiveIntensity: 0.55 });
  addCoin(0, 7.6, -221); addCoin(0, 7.9, -224.5);
  addPlat(0, 5.7, -228.5, 4.6, 0.8, 5.5, 0x2de2ff, { type: 'boost', emissive: 0x0a7ea4, emissiveIntensity: 0.55 });
  addCoin(0, 7.6, -235.5);
  addCheckpoint(8, 'Turbo Runway', 0, 6.2, -241, false);

  /* ================== STAGE 10: TRUSS SKYSCRAPER (NEW!) ================== */
  addPlat(0, 5.8, -249.5, 5.2, 0.8, 4.8, 0x82e6ff);
  addTruss(0, 6.2, -252.2, 4.6, 2.0, 0.8);
  addCoin(0, 8.8, -251.4);
  addPlat(0, 10.3, -256.2, 5.6, 0.9, 6.6, 0xffd44d);
  addCoin(-1.5, 11.7, -256.2); addCoin(1.5, 11.7, -256.2);
  addTruss(0, 10.7, -259.8, 4.6, 2.0, 0.8);
  addCoin(0, 13.4, -259.0);
  addPlat(0, 14.6, -263.0, 5.0, 0.8, 4.8, 0x7ef2c2);
  addCheckpoint(9, 'Truss Tower', 0, 15.0, -270, false);

  /* ================== STAGE 11: RAINBOW FADE ================== */
  const rb = [0xff6b8b, 0xffb347, 0xfff05a, 0x62f295, 0x5cc4ff, 0xc07eff];
  for (let i = 0; i < 6; i++) {
    const tx = i % 2 === 0 ? -1.4 : 1.4;
    const tz = -277.2 - i * 3.8;
    addPlat(tx, 14.6, tz, 3.4, 0.6, 3.4, rb[i], { type: 'fade' });
    addCoin(tx, 16.0, tz);
  }
  addCheckpoint(10, 'Rainbow Fade', 0, 15.0, -304, false);

  /* ================== STAGE 12: ROLLING BOULDERS (NEW!) ================== */
  addPlat(0, 14.5, -322.5, 8.6, 1.0, 22.0, 0xffa652);
  addBoulder(-2.6, 15.0, -333, -311.5, 7.8, 0.76, 0.0);
  addBoulder(0.0,  15.0, -333, -311.5, 8.5, 0.76, 1.5);
  addBoulder(2.6,  15.0, -333, -311.5, 7.4, 0.76, 3.0);
  addCoin(0, 16.4, -317); addCoin(0, 16.4, -323); addCoin(0, 16.4, -329);
  addCheckpoint(11, 'Boulder Run', 0, 15.0, -340, false);

  /* ================== STAGE 13: LASER CAROUSEL + SECRET CHEST #2 ================== */
  addPlat(0, 14.7, -356, 10.5, 1.0, 14.0, 0xc39bff);
  addSpinner(0, 15.5, -356, 9.6, 1.48, 2);
  for (const [cx, cz] of [[-3.1, -352.5], [3.1, -352.5], [-3.1, -359.5], [3.1, -359.5]]) addCoin(cx, 16.3, cz);
  // Secret side platform for Chest #2
  addPlat(8.4, 15.6, -356, 3.4, 0.8, 3.4, 0xffd44d, { emissive: 0x664400, emissiveIntensity: 0.35 });
  addSecretChest('chest_carousel', 8.4, 16.0, -356, 25);
  addCheckpoint(12, 'Laser Carousel', 0, 15.2, -372, false);

  /* ================== STAGE 14: TWILIGHT GATE (GOTHIC MIDNIGHT!) ================== */
  addPlat(0, 14.8, -384, 5.2, 0.9, 7.5, 0x5f389c);
  addCoin(0, 16.2, -384, 10);
  addCheckpoint(13, 'Twilight Gate', 0, 15.4, -396, true);

  /* ================== STAGE 15: HAUNTED TOMBS ================== */
  for (let i = 0; i < 4; i++) {
    const tx = i % 2 === 0 ? -2.0 : 2.0;
    const tz = -403.5 - i * 4.8;
    addPlat(tx, 15.4 + i * 0.4, tz, 3.6, 1.0, 3.6, 0x35254d, { emissive: 0x1a0c30, emissiveIntensity: 0.4 });
    addCoin(tx, 16.9 + i * 0.4, tz, 10);
  }
  addCheckpoint(14, 'Haunted Tombs', 0, 17.2, -430, true);

  /* ================== STAGE 16: GHOST BRIDGE ================== */
  addPlat(0, 16.7, -447, 6.2, 1.0, 19.0, 0x2c2040);
  addGhostHazard(0, 17.3, -442, 2.5, 2.2);
  addGhostHazard(0, 17.3, -451, 2.5, -2.5);
  addCoin(0, 18.3, -446, 10); addCoin(0, 18.3, -453, 10);
  addCheckpoint(15, 'Ghost Bridge', 0, 17.2, -464, true);

  /* ================== STAGE 17: CHECKERBOARD PULSE (NEW!) ================== */
  for (let row = 0; row < 4; row++) {
    const rz = -472.5 - row * 4.6;
    for (let col = -1; col <= 1; col++) {
      const alt = (row + col + 4) % 2;
      addPlat(col * 3.1, 16.9, rz, 2.8, 0.55, 3.4, alt === 0 ? 0x8b45ff : 0x2cd4c4, {
        type: 'pulse',
        pulseGroup: alt,
        emissive: alt === 0 ? 0x3d1285 : 0x0a5952,
        emissiveIntensity: 0.4,
      });
    }
    addCoin(0, 18.2, rz, 10);
  }
  addCheckpoint(16, 'Neon Checkers', 0, 17.4, -497, true);

  /* ================== STAGE 18: CRUMBLING CRYPT + SECRET CHEST #3 ================== */
  for (let i = 0; i < 5; i++) {
    const tx = i % 2 === 0 ? 1.6 : -1.6;
    const tz = -504.5 - i * 4.2;
    addPlat(tx, 17.2, tz, 3.4, 0.7, 3.4, 0x452b69, { type: 'fade', emissive: 0x1b0b33, emissiveIntensity: 0.45 });
    addCoin(tx, 18.5, tz, 10);
  }
  addPlat(-6.4, 17.4, -514.5, 3.4, 0.8, 3.4, 0xffd44d, { emissive: 0x664400, emissiveIntensity: 0.35 });
  addSecretChest('chest_crypt', -6.4, 17.8, -514.5, 25);
  addCheckpoint(17, 'Crumbling Crypt', 0, 17.6, -532, true);

  /* ================== STAGE 19: BAT BELFRY ================== */
  addPlat(0, 17.3, -540, 5.4, 0.8, 5.4, 0x8a3cff, { type: 'bounce', bounceV: 18.2, emissive: 0x4c17a8, emissiveIntensity: 0.65 });
  addCoin(0, 21.0, -544.5, 10);
  addPlat(0, 19.9, -549.5, 5.4, 0.8, 5.4, 0x8a3cff, { type: 'bounce', bounceV: 18.2, emissive: 0x4c17a8, emissiveIntensity: 0.65 });
  addCoin(0, 23.8, -554.5, 10);
  addPlat(0, 22.7, -559, 5.4, 0.8, 5.2, 0x5f389c);
  addCheckpoint(18, 'Bat Belfry', 0, 23.2, -567, true);

  /* ================== STAGE 20: CROWN SUMMIT & REBIRTH PORTAL ================== */
  addPlat(0, 22.7, -584, 18, 1.2, 18, 0x3b225e);
  addCheckpoint(19, 'Crown Summit!', 0, 23.3, -579.5, true);

  for (const [tx, tz] of [[-7.6, -591.6], [7.6, -591.6], [-7.6, -576.4], [7.6, -576.4]]) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 8.2, 16), new THREE.MeshStandardMaterial({ color: 0x2c184a, roughness: 0.45 }));
    tower.position.set(tx, 27.1, tz); tower.castShadow = true; world.add(tower);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.18, 8, 18), new THREE.MeshStandardMaterial({ color: 0xffd44d, metalness: 0.45, roughness: 0.25 }));
    rim.rotation.x = Math.PI / 2; rim.position.set(tx, 31.1, tz); world.add(rim);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.6, 16), new THREE.MeshStandardMaterial({ color: 0xffc83c, metalness: 0.4, roughness: 0.25 }));
    roof.position.set(tx, 32.9, tz); world.add(roof);
  }

  const summitTrophy = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.3, 10, 22),
    new THREE.MeshBasicMaterial({ color: 0xffdf4d })
  );
  summitTrophy.position.set(0, 30.8, -589.5);
  world.add(summitTrophy);

  // Swirling Glowing Rebirth Portal at the back of Crown Summit
  const portalGrp = new THREE.Group();
  portalGrp.position.set(0, 23.3, -589.5);
  const pOuter = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.24, 10, 28), new THREE.MeshBasicMaterial({ color: 0xff78e8 }));
  pOuter.position.y = 2.3; portalGrp.add(pOuter);
  const pInner = new THREE.Mesh(new THREE.CircleGeometry(1.88, 24), new THREE.MeshBasicMaterial({ color: 0x7a3bff, transparent: true, opacity: 0.78, side: THREE.DoubleSide }));
  pInner.position.y = 2.3; portalGrp.add(pInner);
  const pPad = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.2, 0.22, 20), new THREE.MeshBasicMaterial({ color: 0xffd44d }));
  pPad.position.y = 0.11; portalGrp.add(pPad);
  const pSign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex('👑 REBIRTH PORTAL', '+50% Coins Forever!', '#2b0d4c', '#ff9ef0'),
    transparent: true,
  }));
  pSign.position.set(0, 5.2, 0);
  pSign.scale.set(3.8, 1.55, 1);
  portalGrp.add(pSign);
  world.add(portalGrp);

  const rebirthPortal = { x: 0, y: 23.3, z: -589.5, grp: portalGrp, ring: pOuter, cool: 0 };

  // Waypoints for AI server players (derived cleanly from checkpoint positions)
  const botWaypoints = checkpoints.map(cp => ({ x: cp.x, y: cp.y, z: cp.z, stage: cp.stage }));

  return {
    world,
    platforms,
    hazards,
    coins,
    chests,
    trusses,
    pads,
    checkpoints,
    discoTiles,
    fountainCrown,
    summitTrophy,
    rebirthPortal,
    towerPortal,
    fashionPortal,
    eggStand,
    adminBtn,
    animatedTextures,
    botWaypoints,
    gothicStartZ: -380,
  };
}
