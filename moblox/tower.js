// Moblox — Procedural Tower of Hell Mode (6 Random Stacked Neon Floors, Mutators, Timer & Halo Summit)
import * as THREE from './three.module.js';
import { rnd } from './state.js';
import { makeSignTex } from './world.js';
import { makeRoundedBlockGeo } from './geom.js';

export const TOWER_MUTATORS = [
  { id: 'lowGrav',    label: '🌙 Low Grav',   price: 25 },
  { id: 'highSpeed',  label: '⚡ Fast Mode',  price: 25 },
  { id: 'invincible', label: '🛡️ Shield',     price: 35 },
  { id: 'fogDisco',   label: '🪩 Disco Fog',  price: 15 },
  { id: 'extraTime',  label: '⏱️ +60s',       price: 20 },
];

const SECTION_COLORS = [
  0xff5fa2, // Hot Pink
  0xffa93b, // Neon Orange
  0xffe44d, // Sun Yellow
  0x3ef58a, // Mint Green
  0x38d6ff, // Electric Cyan
  0xb26bff, // Neon Violet
  0xff4d6d, // Cherry Red
  0x60f0d4, // Aqua
];

function makeTowerStudTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 6; g.strokeRect(5, 5, 118, 118);
  g.strokeStyle = 'rgba(15,20,40,0.18)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 125, 125);
  for (const [x, y] of [[34, 34], [94, 34], [34, 94], [94, 94]]) {
    g.fillStyle = 'rgba(15,20,40,0.14)';
    g.beginPath(); g.arc(x + 2, y + 3, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.72)';
    g.beginPath(); g.arc(x, y, 13, 0, Math.PI * 2); g.fill();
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

export function createTowerManager(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const STUD_TEX = makeTowerStudTex();
  const TRUSS_TEX = makeTrussTex();

  const state = {
    root,
    platforms: [],
    hazards: [],
    coins: [],
    trusses: [],
    floorH: 9.0,
    numFloors: 6,
    summitY: 54.0,
    timeLeft: 150,
    wonThisRound: false,
    resetDelay: 0,
    roundNum: 1,
    mutators: { lowGrav: false, highSpeed: false, invincible: false, fogDisco: false },
    sectionNames: [],
    haloMesh: null,
    winPad: null,
    botTargets: [], // vertical waypoints for bots climbing the tower
  };

  function clearTower() {
    while (root.children.length) {
      const obj = root.children[0];
      root.remove(obj);
      obj.traverse?.(child => {
        if (child.geometry) child.geometry.dispose?.();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach(m => m.dispose?.());
          else child.material.dispose?.();
        }
      });
    }
    state.platforms = [];
    state.hazards = [];
    state.coins = [];
    state.trusses = [];
    state.botTargets = [];
  }

  function addPlat(x, y, z, w, h, d, color, extra = {}) {
    const tex = extra.noStud ? null : STUD_TEX.clone();
    if (tex) {
      tex.needsUpdate = true;
      tex.repeat.set(Math.max(1, Math.round(w * 0.45)), Math.max(1, Math.round(d * 0.45)));
    }
    const isLava = extra.type === 'lava';
    const mat = new THREE.MeshStandardMaterial({
      color: isLava ? 0xff2b44 : color,
      map: isLava ? null : tex,
      roughness: isLava ? 0.25 : 0.36,
      metalness: 0.08,
      emissive: isLava ? 0xff1e38 : (extra.emissive || 0x000000),
      emissiveIntensity: isLava ? 0.72 : (extra.emissiveIntensity || 0),
      transparent: !!extra.transparent,
      opacity: extra.opacity ?? 1,
    });
    const geo = isLava ? new THREE.BoxGeometry(w, h, d) : makeRoundedBlockGeo(w, h, d, Math.min(0.4, Math.min(w, d) * 0.16));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = !isLava && !extra.transparent;
    root.add(mesh);
    const p = {
      mesh, x, y, z, w, h, d,
      baseX: x, baseY: y, baseZ: z,
      prevX: x, prevY: y, prevZ: z,
      type: extra.type || 'solid',
      ...extra,
      state: 'idle',
      timer: 0,
    };
    state.platforms.push(p);
    return p;
  }

  function addTruss(x, yBottom, z, height = 5.0, width = 1.8, depth = 0.8) {
    const tex = TRUSS_TEX.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1, Math.max(2, Math.round(height * 0.7)));
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.25 })
    );
    mesh.position.set(x, yBottom + height / 2, z);
    root.add(mesh);
    const t = { mesh, x, yMin: yBottom, yMax: yBottom + height, z, w: width, d: depth };
    state.trusses.push(t);
    return t;
  }

  function addSpinner(x, y, z, len = 8.4, speed = 1.65, blades = 1) {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.6, 10), new THREE.MeshLambertMaterial({ color: 0x20253a }));
    grp.add(hub);
    const bMat = new THREE.MeshBasicMaterial({ color: 0xff2b44 });
    for (let i = 0; i < blades; i++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(len, 0.34, 0.34), bMat);
      beam.rotation.y = (i * Math.PI) / blades;
      beam.position.y = 0.18;
      grp.add(beam);
    }
    root.add(grp);
    state.hazards.push({ type: 'spinner', grp, x, y: y + 0.18, z, halfLen: len / 2, speed, blades, angle: rnd(0, 6) });
  }

  function addCoin(x, y, z, value = 8) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14),
      new THREE.MeshBasicMaterial({ color: 0xffd740 })
    );
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(x, y, z);
    root.add(mesh);
    state.coins.push({ mesh, x, y, z, value, taken: false, respawn: 0, respawnSecs: 999, ph: rnd(0, 6) });
  }

  // Translucent neon frame ring per floor so camera NEVER clips behind opaque walls!
  function addFloorShell(baseY, col) {
    const R = 8.8;
    const h = state.floorH;
    const pillMat = new THREE.MeshBasicMaterial({ color: col });
    const glassMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false });
    for (const [cx, cz] of [[-R, -R], [R, -R], [-R, R], [R, R]]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, h, 0.55), pillMat);
      p.position.set(cx, baseY + h / 2, cz);
      root.add(p);
    }
    // Thin neon floor collar ring
    const ringMat = new THREE.MeshBasicMaterial({ color: col });
    for (const [px, pz, w, d] of [[0, -R, R * 2, 0.3], [0, R, R * 2, 0.3], [-R, 0, 0.3, R * 2], [R, 0, 0.3, R * 2]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.32, d), ringMat);
      b.position.set(px, baseY + h, pz);
      root.add(b);
    }
    // Subtle glowing translucent panels on 2 sides
    const wallN = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, h), glassMat);
    wallN.position.set(0, baseY + h / 2, -R); root.add(wallN);
    const wallE = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, h), glassMat);
    wallE.rotation.y = Math.PI / 2;
    wallE.position.set(R, baseY + h / 2, 0); root.add(wallE);
  }

  // Helper: rotate local floor coordinates by 90-degree increments around Y so floors connect seamlessly!
  function rotPt(x, z, rotIdx) {
    const r = ((rotIdx % 4) + 4) % 4;
    if (r === 0) return [x, z];
    if (r === 1) return [-z, x];
    if (r === 2) return [-x, -z];
    return [z, -x];
  }

  // 8 classic Tower of Hell floor templates, each climbing from entry (0, baseY, 5.5) -> exit (0, baseY + 9, 5.5) rotated!
  const TEMPLATES = [
    {
      name: 'Neon Spiral',
      build(baseY, col, rot) {
        const steps = [
          [0, 0.6, 5.5], [4.6, 2.0, 4.2], [5.4, 3.5, -0.4],
          [3.6, 5.0, -4.8], [-1.2, 6.4, -5.2], [-4.8, 7.7, -1.6], [-3.8, 8.6, 3.4],
        ];
        steps.forEach(([sx, dy, sz], i) => {
          const [rx, rz] = rotPt(sx, sz, rot);
          addPlat(rx, baseY + dy, rz, 3.4, 0.7, 3.4, col);
          if (i % 2 === 1) addCoin(rx, baseY + dy + 1.3, rz, 8);
          state.botTargets.push({ x: rx, y: baseY + dy + 0.4, z: rz });
        });
      },
    },
    {
      name: 'Bouncy Shaft',
      build(baseY, col, rot) {
        const pts = [
          { x: 0, dy: 0.5, z: 5.4, w: 3.8, d: 3.8, type: 'solid' },
          { x: 3.6, dy: 1.0, z: 1.2, w: 4.2, d: 4.2, type: 'bounce', bounceV: 18.0 },
          { x: 2.0, dy: 4.8, z: -4.2, w: 4.4, d: 4.4, type: 'solid' },
          { x: -3.2, dy: 5.0, z: -1.2, w: 4.2, d: 4.2, type: 'bounce', bounceV: 17.5 },
          { x: -2.2, dy: 8.6, z: 3.8, w: 4.2, d: 4.2, type: 'solid' },
        ];
        pts.forEach((pt, i) => {
          const [rx, rz] = rotPt(pt.x, pt.z, rot);
          addPlat(rx, baseY + pt.dy, rz, pt.w, 0.75, pt.d, pt.type === 'bounce' ? 0x4dff79 : col, {
            type: pt.type,
            bounceV: pt.bounceV,
            emissive: pt.type === 'bounce' ? 0x1b7c32 : 0,
            emissiveIntensity: pt.type === 'bounce' ? 0.45 : 0,
          });
          if (i === 2) addCoin(rx, baseY + pt.dy + 1.3, rz, 10);
          state.botTargets.push({ x: rx, y: baseY + pt.dy + 0.4, z: rz });
        });
      },
    },
    {
      name: 'Laser Deck',
      build(baseY, col, rot) {
        const [sx, sz] = rotPt(0, 5.4, rot);
        addPlat(sx, baseY + 0.6, sz, 3.8, 0.7, 3.8, col);
        const [mx, mz] = rotPt(0, 0, rot);
        addPlat(mx, baseY + 2.4, mz, 9.2, 0.8, 9.2, col);
        addSpinner(mx, baseY + 3.1, mz, 8.6, 1.55, 1);
        addCoin(mx + 2.8, baseY + 3.8, mz, 8);
        addCoin(mx - 2.8, baseY + 3.8, mz, 8);
        state.botTargets.push({ x: mx, y: baseY + 2.9, z: mz });
        const climb = [[4.6, 4.2, -2.4], [1.4, 5.8, -5.0], [-3.2, 7.2, -3.2], [-3.6, 8.6, 1.8]];
        climb.forEach(([cx, dy, cz]) => {
          const [rx, rz] = rotPt(cx, cz, rot);
          addPlat(rx, baseY + dy, rz, 3.5, 0.7, 3.5, col);
          state.botTargets.push({ x: rx, y: baseY + dy + 0.4, z: rz });
        });
      },
    },
    {
      name: 'Truss Climb',
      build(baseY, col, rot) {
        const [s1x, s1z] = rotPt(0, 5.2, rot);
        addPlat(s1x, baseY + 0.5, s1z, 4.2, 0.7, 4.2, col);
        const [t1x, t1z] = rotPt(4.8, 2.4, rot);
        addPlat(t1x, baseY + 1.2, t1z, 3.8, 0.7, 3.8, col);
        const [tr1x, tr1z] = rotPt(6.0, 0.5, rot);
        addTruss(tr1x, baseY + 1.2, tr1z, 4.6, 1.8, 1.8);
        const [midx, midz] = rotPt(3.8, -2.6, rot);
        addPlat(midx, baseY + 5.2, midz, 4.8, 0.8, 4.8, col);
        addCoin(midx, baseY + 6.6, midz, 10);
        const [tr2x, tr2z] = rotPt(-0.8, -4.4, rot);
        addPlat(tr2x, baseY + 5.6, tr2z, 3.6, 0.7, 3.6, col);
        const [tr2bx, tr2bz] = rotPt(-3.2, -3.0, rot);
        addTruss(tr2bx, baseY + 5.6, tr2bz, 4.0, 1.8, 1.8);
        const [topx, topz] = rotPt(-2.4, 2.4, rot);
        addPlat(topx, baseY + 8.6, topz, 4.4, 0.8, 4.4, col);
        state.botTargets.push({ x: t1x, y: baseY + 1.6, z: t1z }, { x: midx, y: baseY + 5.7, z: midz }, { x: topx, y: baseY + 9.0, z: topz });
      },
    },
    {
      name: 'Fading Neon',
      build(baseY, col, rot) {
        const steps = [
          [0, 0.6, 5.4, 'solid'], [4.2, 2.0, 3.6, 'fade'], [5.2, 3.5, -0.8, 'fade'],
          [2.8, 5.0, -4.8, 'fade'], [-2.0, 6.4, -4.6, 'fade'], [-5.0, 7.7, -1.0, 'fade'], [-3.6, 8.6, 2.2, 'solid'],
        ];
        steps.forEach(([sx, dy, sz, ty], i) => {
          const [rx, rz] = rotPt(sx, sz, rot);
          addPlat(rx, baseY + dy, rz, 3.5, 0.65, 3.5, col, { type: ty });
          if (i === 3) addCoin(rx, baseY + dy + 1.3, rz, 10);
          state.botTargets.push({ x: rx, y: baseY + dy + 0.4, z: rz });
        });
      },
    },
    {
      name: 'Sky Elevators',
      build(baseY, col, rot) {
        const [p0x, p0z] = rotPt(0, 5.2, rot);
        addPlat(p0x, baseY + 0.6, p0z, 4.0, 0.7, 4.0, col);
        const [m1x, m1z] = rotPt(3.2, 0.8, rot);
        addPlat(m1x, baseY + 2.4, m1z, 4.2, 0.75, 4.2, col, { type: 'moveX', amp: 2.2, speed: 1.5, ph: 0 });
        const [midx, midz] = rotPt(0, -4.2, rot);
        addPlat(midx, baseY + 4.4, midz, 4.8, 0.8, 4.2, col);
        addCoin(midx, baseY + 5.8, midz, 10);
        const [m2x, m2z] = rotPt(-3.2, -0.4, rot);
        addPlat(m2x, baseY + 6.4, m2z, 4.2, 0.75, 4.2, col, { type: 'moveZ', amp: 2.2, speed: 1.4, ph: 1.2 });
        const [topx, topz] = rotPt(-1.2, 4.0, rot);
        addPlat(topx, baseY + 8.6, topz, 4.4, 0.75, 4.4, col);
        state.botTargets.push({ x: m1x, y: baseY + 2.8, z: m1z }, { x: midx, y: baseY + 4.8, z: midz }, { x: topx, y: baseY + 9.0, z: topz });
      },
    },
    {
      name: 'Kill-Brick Beams',
      build(baseY, col, rot) {
        const [p0x, p0z] = rotPt(0, 5.2, rot);
        addPlat(p0x, baseY + 0.6, p0z, 4.0, 0.7, 4.0, col);
        const [b1x, b1z] = rotPt(4.2, 0.0, rot);
        addPlat(b1x, baseY + 2.2, b1z, 3.6, 0.7, 7.2, col);
        // Red kill-brick stripe in middle of beam to jump over!
        addPlat(b1x, baseY + 2.7, b1z, 3.5, 0.35, 0.85, 0xff2b44, { type: 'lava' });
        const [p2x, p2z] = rotPt(0, -5.0, rot);
        addPlat(p2x, baseY + 4.2, p2z, 5.0, 0.8, 3.6, col);
        addCoin(p2x, baseY + 5.6, p2z, 10);
        const [b2x, b2z] = rotPt(-4.2, 0.0, rot);
        addPlat(b2x, baseY + 6.2, b2z, 3.6, 0.7, 7.2, col);
        addPlat(b2x, baseY + 6.7, b2z, 3.5, 0.35, 0.85, 0xff2b44, { type: 'lava' });
        const [topx, topz] = rotPt(-1.4, 4.6, rot);
        addPlat(topx, baseY + 8.6, topz, 4.4, 0.75, 4.0, col);
        state.botTargets.push({ x: b1x, y: baseY + 2.7, z: b1z }, { x: p2x, y: baseY + 4.7, z: p2z }, { x: topx, y: baseY + 9.0, z: topz });
      },
    },
    {
      name: 'Pulse Rings',
      build(baseY, col, rot) {
        const steps = [
          [0, 0.6, 5.4, 0], [4.2, 2.2, 3.2, 0], [4.8, 3.8, -1.6, 1],
          [1.2, 5.4, -5.0, 0], [-3.8, 6.8, -2.8, 1], [-3.6, 8.2, 2.2, 0],
        ];
        steps.forEach(([sx, dy, sz, grp], i) => {
          const [rx, rz] = rotPt(sx, sz, rot);
          addPlat(rx, baseY + dy, rz, 3.6, 0.65, 3.6, i === 0 ? col : (grp === 0 ? col : 0x38d6ff), {
            type: i === 0 ? 'solid' : 'pulse',
            pulseGroup: grp,
          });
          if (i === 3) addCoin(rx, baseY + dy + 1.3, rz, 10);
          state.botTargets.push({ x: rx, y: baseY + dy + 0.4, z: rz });
        });
      },
    },
  ];

  function generateNewTower(resetMutators = true) {
    clearTower();
    state.timeLeft = 150;
    state.wonThisRound = false;
    state.resetDelay = 0;
    if (resetMutators) {
      state.mutators = { lowGrav: false, highSpeed: false, invincible: false, fogDisco: false };
    }

    // Lobby Base Floor (y = 0)
    addPlat(0, -0.5, 0, 17.5, 1.0, 17.5, 0x262e4d);
    const lobbySign = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeSignTex(`🗼 TOWER #${state.roundNum}`, 'Reach the Golden Halo!', '#1b1038', '#ff78e8'),
      transparent: true,
    }));
    lobbySign.position.set(0, 4.0, -6.5);
    lobbySign.scale.set(4.6, 1.9, 1);
    root.add(lobbySign);

    // Shuffle 6 distinct templates and 6 distinct bright colours!
    const pool = [...TEMPLATES].sort(() => Math.random() - 0.5).slice(0, state.numFloors);
    const cols = [...SECTION_COLORS].sort(() => Math.random() - 0.5);
    state.sectionNames = pool.map(t => t.name);

    for (let i = 0; i < state.numFloors; i++) {
      const baseY = i * state.floorH;
      const col = cols[i % cols.length];
      addFloorShell(baseY, col);
      // Connecting landing pad at start of each floor (except floor 0 which uses lobby)
      if (i > 0) {
        const [ex, ez] = rotPt(0, 5.4, i);
        addPlat(ex, baseY, ez, 4.6, 0.75, 4.6, col);
      }
      pool[i].build(baseY, col, i);
    }

    // Golden Halo Vault Summit (y = 54)
    const topY = state.numFloors * state.floorH;
    state.summitY = topY;
    addPlat(0, topY - 0.5, 0, 17.5, 1.0, 17.5, 0xffd44d, { emissive: 0x664400, emissiveIntensity: 0.3 });
    const winPad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.8, 0.24, 24),
      new THREE.MeshBasicMaterial({ color: 0x5ef3a0 })
    );
    winPad.position.set(0, topY + 0.12, 0);
    root.add(winPad);
    state.winPad = { x: 0, y: topY, z: 0, mesh: winPad };

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.32, 12, 28),
      new THREE.MeshBasicMaterial({ color: 0xfff08a })
    );
    halo.position.set(0, topY + 3.6, 0);
    root.add(halo);
    state.haloMesh = halo;

    const winSign = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeSignTex('🏆 TOWER SUMMIT!', 'Touch Pad for +120 🪙', '#26143c', '#ffd44d'),
      transparent: true,
    }));
    winSign.position.set(0, topY + 6.4, 0);
    winSign.scale.set(4.8, 1.9, 1);
    root.add(winSign);

    state.botTargets.push({ x: 0, y: topY + 0.3, z: 0 });

    // Glowing floating directional neon chevrons pointing along the climb path so you always know the next jump!
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffe878, transparent: true, opacity: 0.85 });
    for (let i = 0; i < state.botTargets.length - 1; i += 2) {
      const a = state.botTargets[i], b = state.botTargets[i + 1];
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 6), arrowMat);
      cone.position.set((a.x + b.x) * 0.5, (a.y + b.y) * 0.5 + 1.15, (a.z + b.z) * 0.5);
      const dir = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z).normalize();
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      root.add(cone);
    }
  }

  generateNewTower(true);

  return {
    state,
    generateNewTower,
    setVisible(on) { root.visible = on; },
  };
}
