// Moblox — Sky Obby & Pet Plaza
// Third-person 3D Roblox-inspired obstacle course, tycoon pet plaza, dress-up studio,
// and live two-sister Firebase co-op.
import * as THREE from './three.module.js';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const SAVE_KEY = 'moblox.save.v1';
const COOP_DB = 'https://wizard-chess-manon-default-rtdb.europe-west1.firebasedatabase.app/owlq/ARCADE2026/moblox/players';

/* -------- Shop Catalogue & Presets -------- */
const PRESETS = {
  pink: { name: 'Starlight', shirt: '#ff6ab5', pants: '#6847b8', hair: '#ffd873', skin: '#ffe0c4' },
  teal: { name: 'Ocean',     shirt: '#1ed2c5', pants: '#274c9c', hair: '#5a3826', skin: '#f7d5b8' },
  goth: { name: 'Midnight',  shirt: '#341c54', pants: '#171224', hair: '#1d1828', skin: '#f5e1d5' },
  gold: { name: 'Royal',     shirt: '#ffb830', pants: '#1f3566', hair: '#784624', skin: '#f0c8a4' },
};

const CATALOG = {
  pets: [
    { id: 'none',    name: 'No Pet',      emoji: '✖️', price: 0 },
    { id: 'ghost',   name: 'Ghost Pet',   emoji: '👻', price: 30 },
    { id: 'kitty',   name: 'Kitty Pet',   emoji: '🐱', price: 35 },
    { id: 'bat',     name: 'Bat Pet',     emoji: '🦇', price: 40 },
    { id: 'unicorn', name: 'Unicorn',     emoji: '🦄', price: 65 },
    { id: 'dragon',  name: 'Baby Dragon', emoji: '🐉', price: 80 },
  ],
  wings: [
    { id: 'none',   name: 'No Wings',     emoji: '✖️', price: 0 },
    { id: 'fairy',  name: 'Fairy Wings',  emoji: '🦋', price: 45 },
    { id: 'bat',    name: 'Bat Wings',    emoji: '🦇', price: 50 },
    { id: 'angel',  name: 'Angel Wings',  emoji: '🪽', price: 60 },
    { id: 'dragon', name: 'Dragon Wings', emoji: '🔥', price: 75 },
  ],
  hats: [
    { id: 'none',  name: 'No Hat',    emoji: '✖️', price: 0 },
    { id: 'ears',  name: 'Cat Ears',  emoji: '🐱', price: 25 },
    { id: 'witch', name: 'Witch Hat', emoji: '🧙', price: 35 },
    { id: 'crown', name: 'Crown',     emoji: '👑', price: 40 },
    { id: 'halo',  name: 'Halo',      emoji: '😇', price: 45 },
  ],
  trails: [
    { id: 'none',    name: 'No Trail',     emoji: '✖️', price: 0 },
    { id: 'stars',   name: 'Starlight',    emoji: '✨', price: 40 },
    { id: 'rainbow', name: 'Rainbow',      emoji: '🌈', price: 55 },
    { id: 'fire',    name: 'Gothic Flame', emoji: '🔮', price: 65 },
  ],
};

/* -------- Save State -------- */
function loadSave() {
  const def = {
    coins: 35,
    maxStage: 0,
    preset: 'pink',
    style: { ...PRESETS.pink },
    owned: { pets: ['none'], wings: ['none'], hats: ['none'], trails: ['none'] },
    eq: { pet: 'none', wings: 'none', hat: 'none', trail: 'none' },
    summits: 0,
    bestTime: null,
  };
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return {
      ...def,
      ...raw,
      style: { ...def.style, ...(raw.style || {}) },
      owned: {
        pets: [...new Set(['none', ...(raw.owned?.pets || [])])],
        wings: [...new Set(['none', ...(raw.owned?.wings || [])])],
        hats: [...new Set(['none', ...(raw.owned?.hats || [])])],
        trails: [...new Set(['none', ...(raw.owned?.trails || [])])],
      },
      eq: { ...def.eq, ...(raw.eq || {}) },
    };
  } catch {
    return def;
  }
}

const SAVE = loadSave();
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch { /* ignore */ }
}

/* -------- Web Audio SFX -------- */
let AC = null, muted = false;
function audio() {
  if (muted) return null;
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (AC.state === 'suspended') AC.resume?.().catch(() => {});
  return AC;
}
function tone(f, v, d, ty = 'triangle', delay = 0, to = null) {
  const ctx = audio(); if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
  o.type = ty; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + d + 0.03);
}
const SFX = {
  jump() { tone(290, 0.14, 0.14, 'triangle', 0, 560); },
  dblJump() { tone(440, 0.15, 0.16, 'sine', 0, 880); },
  bounce() { tone(220, 0.2, 0.28, 'sine', 0, 780); tone(330, 0.1, 0.22, 'triangle', 0.04, 960); },
  boost() { tone(360, 0.16, 0.26, 'sawtooth', 0, 920); },
  coin() { tone(880, 0.12, 0.09, 'sine', 0); tone(1318, 0.13, 0.18, 'sine', 0.06); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.15, 0.22, 'triangle', i * 0.065)); },
  checkpoint() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.14, 0.3, 'triangle', i * 0.06)); },
  glass() { tone(1600, 0.14, 0.12, 'sawtooth', 0, 500); tone(1200, 0.1, 0.15, 'square', 0.04, 340); },
  oof() { tone(260, 0.18, 0.22, 'sawtooth', 0, 105); tone(165, 0.14, 0.24, 'triangle', 0.06, 75); },
  win() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.18, 0.45, 'triangle', i * 0.085)); },
};

/* -------- Three.js Renderer & Scene -------- */
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = false;

const scene = new THREE.Scene();
const DAY_SKY = new THREE.Color(0x74d4ff);
const NIGHT_SKY = new THREE.Color(0x160e30);
scene.background = DAY_SKY.clone();
scene.fog = new THREE.Fog(DAY_SKY.clone(), 55, 165);

const makeFov = () => (window.innerWidth < window.innerHeight ? 78 : 64);
const camera = new THREE.PerspectiveCamera(makeFov(), window.innerWidth / window.innerHeight, 0.1, 260);

const hemiLight = new THREE.HemisphereLight(0xfffdf5, 0x6274c4, 1.15);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xfff6dd, 1.35);
sunLight.position.set(34, 62, 26);
scene.add(sunLight);
const rimLight = new THREE.DirectionalLight(0x9edcff, 0.45);
rimLight.position.set(-28, 22, -32);
scene.add(rimLight);

// Painted gradient sky dome (bright Roblox horizon glow -> starry gothic twilight)
function makeSkyDome(topCol, midCol, botCol) {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, topCol);
  gr.addColorStop(0.55, midCol);
  gr.addColorStop(1, botCol);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const daySkyMat = new THREE.MeshBasicMaterial({ map: makeSkyDome('#2d8cff', '#7ad9ff', '#ffe9d6'), side: THREE.BackSide, fog: false });
const nightSkyMat = new THREE.MeshBasicMaterial({ map: makeSkyDome('#08061a', '#1b1140', '#3d1c5a'), side: THREE.BackSide, fog: false, transparent: true, opacity: 0 });
const skyDomeDay = new THREE.Mesh(new THREE.SphereGeometry(190, 20, 14), daySkyMat);
const skyDomeNight = new THREE.Mesh(new THREE.SphereGeometry(186, 20, 14), nightSkyMat);
scene.add(skyDomeDay, skyDomeNight);

// Crisp glossy bevelled Roblox block top texture (soft shaded studs + clean glossy rim)
function makeStudTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 128, 128);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(1, '#e8eef8');
  g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
  // Crisp bright bevel + soft outer seam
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
const STUD_TEX = makeStudTex();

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
const BOOST_TEX = makeBoostTex();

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
const BOUNCE_TEX = makeBounceTex();

function makeSignTex(title, sub, bg = '#151c38', border = '#5ef3a0') {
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

// Fluffy floating clouds + starry night field
const clouds = [];
const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 });
for (let i = 0; i < 34; i++) {
  const grp = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(rnd(4, 9), rnd(1.5, 2.8), rnd(3.5, 7)), cloudMat);
    m.position.set(rnd(-3, 3), rnd(-0.5, 0.9), rnd(-2, 2));
    grp.add(m);
  }
  grp.position.set(rnd(-70, 70), rnd(-12, 34), rnd(12, -310));
  scene.add(grp);
  clouds.push(grp);
}

const starPos = [];
for (let i = 0; i < 320; i++) {
  starPos.push(rnd(-120, 120), rnd(18, 95), rnd(20, -340));
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xfff3c4, size: 1.3, transparent: true, opacity: 0, fog: false });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

/* -------- Blocky Roblox-Style R6 Avatar + Wings + Hat + Floating Pet -------- */
function buildRobloxAvatar(style, eq) {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshLambertMaterial({ color: style.skin || '#ffe0c4' });
  const shirtMat = new THREE.MeshLambertMaterial({ color: style.shirt || '#ff6ab5' });
  const pantsMat = new THREE.MeshLambertMaterial({ color: style.pants || '#6847b8' });
  const hairMat = new THREE.MeshLambertMaterial({ color: style.hair || '#ffd873' });

  const body = new THREE.Group();
  root.add(body);

  // Legs (pivoted at hip y = 0.78)
  const makeLimb = (w, h, d, mat, py) => {
    const p = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.y = py;
    p.add(m);
    return p;
  };
  const lLeg = makeLimb(0.36, 0.78, 0.36, pantsMat, -0.39);
  lLeg.position.set(-0.2, 0.78, 0); body.add(lLeg);
  const rLeg = makeLimb(0.36, 0.78, 0.36, pantsMat, -0.39);
  rLeg.position.set(0.2, 0.78, 0); body.add(rLeg);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.84, 0.44), shirtMat);
  torso.position.y = 1.2; body.add(torso);

  // Arms (pivoted at shoulder y = 1.56)
  const lArm = makeLimb(0.3, 0.78, 0.32, skinMat, -0.34);
  lArm.position.set(-0.58, 1.56, 0); body.add(lArm);
  const rArm = makeLimb(0.3, 0.78, 0.32, skinMat, -0.34);
  rArm.position.set(0.58, 1.56, 0); body.add(rArm);

  // Head + cute cartoon face (facing -Z forward!)
  const headGrp = new THREE.Group();
  headGrp.position.y = 1.94; body.add(headGrp);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.58, 0.58), skinMat);
  headGrp.add(head);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161224 });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const ex of [-0.14, 0.14]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.04), eyeMat);
    eye.position.set(ex, 0.04, -0.29); headGrp.add(eye);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, 0.045), shineMat);
    sh.position.set(ex - 0.02, 0.07, -0.295); headGrp.add(sh);
  }
  const smile = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.045, 0.04), new THREE.MeshBasicMaterial({ color: 0xc94a6a }));
  smile.position.set(0, -0.11, -0.29); headGrp.add(smile);

  // Hair cap + back hair
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.2, 0.64), hairMat);
  hairTop.position.set(0, 0.25, 0.02); headGrp.add(hairTop);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.65, 0.18), hairMat);
  hairBack.position.set(0, -0.05, 0.26); headGrp.add(hairBack);

  // Accessories: Hats
  if (eq.hat === 'crown') {
    const gMat = new THREE.MeshBasicMaterial({ color: 0xffd740 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.54), gMat);
    base.position.y = 0.42; headGrp.add(base);
    for (const [cx, cz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2], [0, -0.22]]) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), gMat);
      sp.position.set(cx, 0.58, cz); headGrp.add(sp);
    }
  } else if (eq.hat === 'witch') {
    const wMat = new THREE.MeshLambertMaterial({ color: 0x261240 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.07, 12), wMat);
    brim.position.y = 0.36; headGrp.add(brim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.72, 10), wMat);
    cone.position.set(0, 0.72, 0.05); cone.rotation.x = 0.14; headGrp.add(cone);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.34, 0.1, 10), new THREE.MeshBasicMaterial({ color: 0xffc83c }));
    band.position.y = 0.43; headGrp.add(band);
  } else if (eq.hat === 'ears') {
    for (const ex of [-0.22, 0.22]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 4), hairMat);
      ear.position.set(ex, 0.46, 0); headGrp.add(ear);
    }
  } else if (eq.hat === 'halo') {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfff08a }));
    halo.rotation.x = Math.PI / 2; halo.position.y = 0.62; headGrp.add(halo);
  }

  // Accessories: Wings (pivoted on back so they flap!)
  let lWing = null, rWing = null;
  if (eq.wings && eq.wings !== 'none') {
    const wCol = { fairy: 0xff9ef0, bat: 0x2c1444, angel: 0xffffff, dragon: 0xff5a2b }[eq.wings] || 0xffffff;
    const wMat = new THREE.MeshBasicMaterial({ color: wCol, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
    const mkWing = side => {
      const p = new THREE.Group();
      p.position.set(side * 0.16, 1.38, 0.25);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.06), wMat);
      blade.position.set(side * 0.48, 0.08, 0);
      p.add(blade);
      const low = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.05), wMat);
      low.position.set(side * 0.35, -0.34, 0);
      p.add(low);
      body.add(p);
      return p;
    };
    lWing = mkWing(-1);
    rWing = mkWing(1);
  }

  // Floating Pet orbiting the shoulder!
  let petGrp = null;
  if (eq.pet && eq.pet !== 'none') {
    petGrp = new THREE.Group();
    if (eq.pet === 'ghost') {
      const gMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.9 });
      petGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.46), gMat));
      for (const ex of [-0.11, 0.11]) {
        const pe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.05), new THREE.MeshBasicMaterial({ color: 0x16243d }));
        pe.position.set(ex, 0.06, -0.23); petGrp.add(pe);
      }
    } else if (eq.pet === 'bat') {
      const bMat = new THREE.MeshLambertMaterial({ color: 0x3b1b5e });
      petGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), bMat));
      for (const sx of [-1, 1]) {
        const bw = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.2, 0.06), bMat);
        bw.position.set(sx * 0.36, 0.04, 0); petGrp.add(bw);
        const be = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.05), new THREE.MeshBasicMaterial({ color: 0xff5232 }));
        be.position.set(sx * 0.09, 0.05, -0.2); petGrp.add(be);
      }
    } else if (eq.pet === 'kitty') {
      const kMat = new THREE.MeshLambertMaterial({ color: 0xffb3d6 });
      petGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), kMat));
      for (const sx of [-0.15, 0.15]) {
        const ke = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 4), kMat);
        ke.position.set(sx, 0.3, 0); petGrp.add(ke);
      }
    } else if (eq.pet === 'unicorn') {
      const uMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      petGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.52), uMat));
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.36, 6), new THREE.MeshBasicMaterial({ color: 0xffd740 }));
      horn.position.set(0, 0.36, -0.14); horn.rotation.x = -0.35; petGrp.add(horn);
    } else if (eq.pet === 'dragon') {
      const dMat = new THREE.MeshLambertMaterial({ color: 0x6236ff });
      petGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.54), dMat));
      for (const sx of [-1, 1]) {
        const dw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.06), new THREE.MeshBasicMaterial({ color: 0xff6e40 }));
        dw.position.set(sx * 0.42, 0.08, 0.05); petGrp.add(dw);
      }
    }
    petGrp.position.set(1.15, 1.9, 0.3);
    root.add(petGrp);
  }

  return { root, body, lLeg, rLeg, lArm, rArm, lWing, rWing, petGrp };
}

/* -------- 15-Stage Sky Obby Course Builder -------- */
const world = new THREE.Group();
scene.add(world);

const platforms = []; // { mesh, x, y, z, w, h, d, type, ... }
const hazards = [];   // spinning lasers + patrolling ghosts
const coins = [];     // collectible spinning gold coins
const pads = [];      // step-to-buy tycoon plaza pads
const checkpoints = []; // { stage, x, y, z, padMesh, ringMesh, reached }
const particles = [];

function makeBlockMat(hex, opts = {}) {
  const isBoost = opts.type === 'boost';
  const isBounce = opts.type === 'bounce';
  const tex = isBoost ? BOOST_TEX : isBounce ? BOUNCE_TEX : STUD_TEX.clone();
  if (!isBoost && !isBounce) {
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, Math.round((opts.w || 2) * 0.5)), Math.max(1, Math.round((opts.d || 2) * 0.5)));
  }
  return new THREE.MeshStandardMaterial({
    color: isBoost || isBounce ? 0xffffff : hex,
    map: opts.noStud ? null : tex,
    roughness: opts.transparent ? 0.15 : 0.38,
    metalness: opts.transparent ? 0.12 : 0.08,
    emissive: opts.emissive || 0x000000,
    emissiveIntensity: opts.emissiveIntensity || 0,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
  });
}

function addPlat(x, y, z, w, h, d, color, extra = {}) {
  const mat = makeBlockMat(color, { w, d, ...extra });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  // Crisp neon/white edge trim around special & pastel platforms so geometry pops cleanly
  if (extra.type !== 'fakeGlass') {
    const edgeCol = extra.type === 'bounce' ? 0xd0ffdc : extra.type === 'boost' ? 0xb8f4ff : extra.emissive ? 0xc278ff : 0xffffff;
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({ color: edgeCol, transparent: true, opacity: extra.transparent ? 0.75 : 0.36 })
    );
    mesh.add(edges);
  }
  world.add(mesh);
  const p = {
    mesh, x, y, z, w, h, d,
    baseX: x, baseY: y, baseZ: z,
    prevX: x, prevY: y, prevZ: z,
    type: extra.type || 'solid',
    ...extra,
    state: 'idle', timer: 0,
  };
  platforms.push(p);
  return p;
}

function addDecorTree(x, y, z, leafCol = 0xff9ad5) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.2, 7), new THREE.MeshStandardMaterial({ color: 0x7c5032, roughness: 0.85 }));
  trunk.position.y = 1.1; g.add(trunk);
  const lm = new THREE.MeshStandardMaterial({ color: leafCol, roughness: 0.55 });
  const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), lm);
  c1.position.y = 2.6; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), lm);
  c2.position.set(0.65, 3.1, 0.25); g.add(c2);
  g.position.set(x, y, z);
  world.add(g);
}

function addCoin(x, y, z, value = 5) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14),
    new THREE.MeshBasicMaterial({ color: 0xffd740 })
  );
  mesh.rotation.z = Math.PI / 2;
  mesh.position.set(x, y, z);
  world.add(mesh);
  coins.push({ mesh, x, y, z, value, taken: false, respawn: 0, ph: rnd(0, 6) });
}

function addCheckpoint(stageIdx, name, x, y, z, gothic = false) {
  const base = stageIdx === 0 ? null : addPlat(x, y - 0.5, z, 7.5, 1, 7.5, gothic ? 0x3b2459 : 0xffffff);
  const padMat = new THREE.MeshBasicMaterial({ color: stageIdx === 0 ? 0x32e088 : 0xffd44d });
  const padMesh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 3.2), padMat);
  padMesh.position.set(x, y + 0.09, z);
  world.add(padMesh);

  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.11, 8, 24),
    new THREE.MeshBasicMaterial({ color: gothic ? 0xc278ff : 0xffe478 })
  );
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.set(x, y + 0.65, z);
  world.add(ringMesh);

  // Floating stage sign placed off to the side so the view straight ahead stays completely clear
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex(`Stage ${stageIdx + 1}`, name, gothic ? '#24103a' : '#182448', gothic ? '#c278ff' : '#ffd44d'),
    transparent: true,
  }));
  const sideX = stageIdx === 0 ? 0 : (stageIdx % 2 === 0 ? -4.2 : 4.2);
  sign.position.set(x + sideX, y + (stageIdx === 0 ? 4.4 : 2.6), z - (stageIdx === 0 ? 4.8 : 1.2));
  sign.scale.set(3.2, 1.35, 1);
  world.add(sign);

  // Decorative glowing gothic lanterns on Stages 10..15!
  if (gothic) {
    for (const sx of [-3.2, 3.2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.6, 0.26), new THREE.MeshLambertMaterial({ color: 0x1c1428 }));
      post.position.set(x + sx, y + 1.3, z + 3.0);
      world.add(post);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshBasicMaterial({ color: 0xffaa33 }));
      lamp.position.set(x + sx, y + 2.75, z + 3.0);
      world.add(lamp);
    }
  }

  checkpoints.push({ stage: stageIdx, name, x, y: y + 0.2, z, padMesh, ringMesh, reached: stageIdx <= SAVE.maxStage, gothic });
  return base;
}

function addSpinner(x, y, z, len = 6.8, speed = 1.65, blades = 1) {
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

function addGhostHazard(x, y, z, span = 3.8, speed = 2.0) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 0.9), new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.9 }));
  body.position.y = 0.85; grp.add(body);
  for (const ex of [-0.22, 0.22]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.08), new THREE.MeshBasicMaterial({ color: 0xff3b2f }));
    eye.position.set(ex, 1.05, 0.46); grp.add(eye);
  }
  grp.position.set(x, y, z);
  world.add(grp);
  hazards.push({ type: 'ghost', grp, baseX: x, x, y, z, span, speed, ph: rnd(0, 6) });
}

function addTycoonPad(x, y, z, cat, itemId, label, price) {
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.16, 2.6),
    new THREE.MeshBasicMaterial({ color: 0x2de87c })
  );
  pad.position.set(x, y + 0.08, z);
  world.add(pad);
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSignTex(label, `🪙 ${price}`, '#10261e', '#4bff9b'),
    transparent: true,
  }));
  sign.position.set(x, y + 2.05, z);
  sign.scale.set(3.2, 1.35, 1);
  world.add(sign);
  pads.push({ x, y, z, cat, itemId, label, price, pad, sign, cool: 0 });
}

function buildCourse() {
  // ---- Stage 1 (z = 0): Pet Plaza & Start Island ----
  addPlat(0, -0.5, 2, 16, 1, 14, 0x5be082);
  addCheckpoint(0, 'Pet Plaza', 0, 0, 2, false);
  // Stylized pastel plaza trees & welcome rainbow arch!
  addDecorTree(-6.8, 0, 7.6, 0xff9ad5);
  addDecorTree(6.8, 0, 7.6, 0x7ef2c2);
  addDecorTree(-6.8, 0, -3.6, 0xc39bff);
  addDecorTree(6.8, 0, -3.6, 0xffe46b);
  const archCols = [0xff6b8b, 0xffd44d, 0x62f295, 0x6ecbff];
  archCols.forEach((col, i) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(4.4 - i * 0.28, 0.16, 8, 24, Math.PI), new THREE.MeshBasicMaterial({ color: col }));
    arc.position.set(0, 0.2, -4.6);
    world.add(arc);
  });
  // 4 Neon Green Tycoon Step-to-Buy Pads right on the Start Plaza!
  addTycoonPad(-5.6, 0, 5.2, 'pets', 'ghost', '👻 Ghost Pet', 30);
  addTycoonPad(5.6, 0, 5.2, 'wings', 'bat', '🦇 Bat Wings', 50);
  addTycoonPad(-5.6, 0, -1.2, 'hats', 'crown', '👑 Crown', 40);
  addTycoonPad(5.6, 0, -1.2, 'trails', 'rainbow', '🌈 Trail', 55);
  // Welcome rainbow arch + starter coin line
  addCoin(0, 1.2, -3.5); addCoin(0, 1.2, -5.5);

  // ---- Stage 2 (z = -8..-26): Pastel Stepping Stones ----
  const pastel = [0xff8cc8, 0xffe46b, 0x7ef2c2, 0x7ec8ff, 0xc39bff];
  addPlat(-1.5, 0, -9.5, 3.6, 0.9, 3.6, pastel[0]); addCoin(-1.5, 1.4, -9.5);
  addPlat(1.6, 0.5, -14.5, 3.6, 0.9, 3.6, pastel[1]); addCoin(1.6, 1.9, -14.5);
  addPlat(-1.2, 1.0, -19.5, 3.6, 0.9, 3.6, pastel[2]); addCoin(-1.2, 2.4, -19.5);
  addCheckpoint(1, 'Pastel Stones', 0, 1.5, -26, false);

  // ---- Stage 3 (z = -31..-50): Bouncy Slime Pads ----
  addPlat(0, 1.2, -33, 4.4, 0.8, 4.4, 0x52ff6e, { type: 'bounce', emissive: 0x1f8030, emissiveIntensity: 0.4 });
  addCoin(0, 4.6, -37.5); addCoin(0, 5.5, -40.5);
  addPlat(0, 3.4, -43.5, 4.4, 0.8, 4.4, 0x52ff6e, { type: 'bounce', emissive: 0x1f8030, emissiveIntensity: 0.4 });
  addCoin(0, 7.2, -48);
  addCheckpoint(2, 'Slime Springs', 0, 5.5, -54, false);

  // ---- Stage 4 (z = -60..-76): Lava Sweepers ----
  addPlat(0, 5.0, -66, 8.5, 1, 14, 0xffd166);
  addSpinner(0, 5.8, -62.5, 7.8, 1.55, 1);
  addSpinner(0, 5.8, -69.5, 7.8, -1.75, 1);
  addCoin(-2.2, 6.6, -66); addCoin(2.2, 6.6, -66);
  addCheckpoint(3, 'Lava Sweepers', 0, 5.5, -79, false);

  // ---- Stage 5 (z = -85..-106): Moving Sky Ferries ----
  addPlat(0, 5.0, -87.5, 4.4, 0.8, 4.4, 0x70d6ff, { type: 'moveX', amp: 3.4, speed: 1.5, ph: 0 });
  addCoin(0, 6.4, -87.5);
  addPlat(0, 5.4, -95.5, 4.4, 0.8, 4.4, 0xff99c8, { type: 'moveZ', amp: 3.0, speed: 1.4, ph: 1.2 });
  addCoin(0, 6.8, -95.5);
  addCheckpoint(4, 'Sky Ferries', 0, 5.8, -106, false);

  // ---- Stage 6 (z = -112..-134): Glass Bridge! ----
  const safeSide = [1, -1, 1, -1];
  for (let i = 0; i < 4; i++) {
    const gz = -113 - i * 5.2;
    for (const side of [-1, 1]) {
      const ok = side === safeSide[i];
      addPlat(side * 2.1, 5.4, gz, 3.4, 0.45, 3.8, ok ? 0x9ef0ff : 0xa5e6ff, {
        type: ok ? 'solid' : 'fakeGlass',
        transparent: true,
        opacity: ok ? 0.72 : 0.62,
        emissive: ok ? 0x267488 : 0x164455,
        emissiveIntensity: ok ? 0.35 : 0.12,
      });
      if (ok) addCoin(side * 2.1, 6.6, gz);
    }
  }
  addCheckpoint(5, 'Glass Bridge', 0, 5.8, -136, false);

  // ---- Stage 7 (z = -142..-165): Turbo Boost Pads ----
  addPlat(0, 5.3, -144, 4.6, 0.8, 6.5, 0x2de2ff, { type: 'boost', emissive: 0x0a7ea4, emissiveIntensity: 0.55 });
  addCoin(0, 7.2, -151); addCoin(0, 7.5, -155);
  addPlat(0, 5.3, -159, 4.6, 0.8, 5.5, 0x2de2ff, { type: 'boost', emissive: 0x0a7ea4, emissiveIntensity: 0.55 });
  addCoin(0, 7.2, -166);
  addCheckpoint(6, 'Turbo Runway', 0, 5.8, -172, false);

  // ---- Stage 8 (z = -178..-198): Fading Rainbow Tiles ----
  const rb = [0xff6b8b, 0xffb347, 0xfff05a, 0x62f295, 0x5cc4ff, 0xc07eff];
  for (let i = 0; i < 6; i++) {
    const tx = (i % 2 === 0 ? -1.4 : 1.4);
    const tz = -178.5 - i * 3.8;
    addPlat(tx, 5.5, tz, 3.3, 0.6, 3.3, rb[i], { type: 'fade' });
    addCoin(tx, 6.8, tz);
  }
  addCheckpoint(7, 'Rainbow Fade', 0, 5.8, -204, false);

  // ---- Stage 9 (z = -210..-228): Twin Laser Carousel ----
  addPlat(0, 5.3, -217, 10, 1, 13, 0xc39bff);
  addSpinner(0, 6.1, -217, 9.2, 1.45, 2);
  for (const [cx, cz] of [[-3, -214], [3, -214], [-3, -220], [3, -220]]) addCoin(cx, 6.9, cz);
  addCheckpoint(8, 'Laser Carousel', 0, 5.8, -230, false);

  // ---- Stage 10 (z = -236): Twilight Gate — ENTERS GOTHIC MIDNIGHT! ----
  addPlat(0, 5.4, -239, 5, 0.9, 6, 0x5f389c);
  addCoin(0, 6.8, -239);
  addCheckpoint(9, 'Twilight Gate', 0, 6.0, -248, true);

  // ---- Stage 11 (z = -254..-272): Haunted Tombstones ----
  for (let i = 0; i < 4; i++) {
    const tx = i % 2 === 0 ? -2.0 : 2.0;
    const tz = -255 - i * 4.8;
    addPlat(tx, 6.0 + i * 0.4, tz, 3.4, 1.0, 3.6, 0x35254d, { emissive: 0x1a0c30, emissiveIntensity: 0.4 });
    addCoin(tx, 7.5 + i * 0.4, tz, 10);
  }
  addCheckpoint(10, 'Haunted Tombs', 0, 7.8, -278, true);

  // ---- Stage 12 (z = -284..-306): Ghost Sweeper Bridge ----
  addPlat(0, 7.3, -295, 5.8, 1, 18, 0x2c2040);
  addGhostHazard(0, 7.9, -290, 2.5, 2.2);
  addGhostHazard(0, 7.9, -298, 2.5, -2.5);
  addCoin(0, 8.9, -294, 10); addCoin(0, 8.9, -301, 10);
  addCheckpoint(11, 'Ghost Bridge', 0, 7.8, -310, true);

  // ---- Stage 13 (z = -316..-338): Crumbling Crypt Steps ----
  for (let i = 0; i < 5; i++) {
    const tx = (i % 2 === 0 ? 1.5 : -1.5);
    const tz = -317 - i * 4.2;
    addPlat(tx, 7.6, tz, 3.2, 0.7, 3.2, 0x452b69, { type: 'fade', emissive: 0x1b0b33, emissiveIntensity: 0.45 });
    addCoin(tx, 8.9, tz, 10);
  }
  addCheckpoint(12, 'Crumbling Crypt', 0, 7.8, -342, true);

  // ---- Stage 14 (z = -348..-366): Bouncy Bat Belfry Climb! ----
  addPlat(0, 7.5, -349.5, 4.4, 0.8, 4.4, 0x8a3cff, { type: 'bounce', emissive: 0x4c17a8, emissiveIntensity: 0.65 });
  addCoin(0, 11.5, -354, 10);
  addPlat(0, 10.2, -358, 4.4, 0.8, 4.4, 0x8a3cff, { type: 'bounce', emissive: 0x4c17a8, emissiveIntensity: 0.65 });
  addCoin(0, 14.5, -363, 10);
  addCheckpoint(13, 'Bat Belfry', 0, 13.0, -369, true);

  // ---- Stage 15 (z = -384): MIDNIGHT CROWN SUMMIT! ----
  addPlat(0, 12.5, -384, 16, 1.2, 16, 0x3b225e);
  addCheckpoint(14, 'Crown Summit!', 0, 13.1, -382, true);
  // Four gothic castle corner towers + giant spinning Golden Crown trophy!
  for (const [tx, tz] of [[-6.8, -390.8], [6.8, -390.8], [-6.8, -377.2], [6.8, -377.2]]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.4, 7.5, 2.4), new THREE.MeshLambertMaterial({ color: 0x25143d }));
    tower.position.set(tx, 16.5, tz); world.add(tower);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 3.2, 4), new THREE.MeshLambertMaterial({ color: 0xffc83c }));
    roof.position.set(tx, 21.8, tz); roof.rotation.y = Math.PI / 4; world.add(roof);
  }
  const trophy = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.32, 10, 20), new THREE.MeshBasicMaterial({ color: 0xffdf4d }));
  trophy.position.set(0, 16.5, -387);
  world.add(trophy);
  window.__summitTrophy = trophy;
}

buildCourse();

/* -------- Particle Bursts (Confetti, Coin Sparkles, Footstep Trails, Fireworks) -------- */
const pGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
function spawnBurst(x, y, z, colors, count = 14, speed = 6.5) {
  while (particles.length > 140) {
    const old = particles.shift();
    scene.remove(old.m); old.m.material.dispose();
  }
  for (let i = 0; i < count; i++) {
    const col = Array.isArray(colors) ? colors[i % colors.length] : colors;
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 }));
    m.position.set(x + rnd(-0.3, 0.3), y + rnd(-0.2, 0.4), z + rnd(-0.3, 0.3));
    scene.add(m);
    particles.push({
      m, vx: rnd(-speed, speed), vy: rnd(2.2, speed * 1.15), vz: rnd(-speed, speed),
      life: rnd(0.45, 0.95), max: 0.95,
    });
  }
}

/* -------- Player State & Avatar Mounting -------- */
const P = {
  started: false,
  stage: Math.min(SAVE.maxStage, checkpoints.length - 1),
  x: 0, y: 0.5, z: 2,
  vx: 0, vy: 0, vz: 0,
  facing: 0,
  camYaw: 0,
  camPitch: 0.36,
  camDist: window.innerWidth < 540 ? 12.2 : 9.2,
  onGround: false,
  coyote: 0,
  jumpBuf: 0,
  jumpsUsed: 0,
  boostT: 0,
  respawnT: 0,
  walkPh: 0,
  trailT: 0,
  runStart: 0,
  summitWon: false,
  avatar: null,
};

// Ground contact shadow right under the player so every jump landing reads cleanly!
const dropShadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.62, 18),
  new THREE.MeshBasicMaterial({ color: 0x0b1024, transparent: true, opacity: 0.42, depthWrite: false })
);
dropShadow.rotation.x = -Math.PI / 2;
scene.add(dropShadow);

function rebuildMyAvatar() {
  if (P.avatar) scene.remove(P.avatar.root);
  P.avatar = buildRobloxAvatar(SAVE.style, SAVE.eq);
  P.avatar.root.position.set(P.x, P.y, P.z);
  scene.add(P.avatar.root);
  $('jumpSub').textContent = SAVE.eq.wings !== 'none' ? 'wings ×2!' : 'double!';
}

function warpToStage(idx, announce = true) {
  const cp = checkpoints[clamp(idx, 0, checkpoints.length - 1)];
  P.stage = cp.stage;
  P.x = cp.x; P.y = cp.y + 0.6; P.z = cp.z;
  P.vx = P.vy = P.vz = 0;
  P.jumpsUsed = 0; P.boostT = 0;
  if (announce) showBanner(`Stage ${cp.stage + 1}: ${cp.name}`);
  updateHud();
}

function triggerRespawn() {
  if (P.respawnT > 0) return;
  SFX.oof();
  spawnBurst(P.x, P.y + 1, P.z, [0xff6b8b, 0xffe46b, 0x82e6ff], 14, 6);
  popText('Oops!', true);
  P.respawnT = 0.28;
}

/* -------- UI Helpers -------- */
let bannerTimer = 0;
function showBanner(text, secs = 2.6) {
  const b = $('stageBanner');
  b.textContent = text;
  b.classList.add('on');
  bannerTimer = secs;
}

function popText(msg, bad = false) {
  const d = document.createElement('div');
  d.className = 'pop' + (bad ? ' bad' : '');
  d.textContent = msg;
  $('hud').appendChild(d);
  setTimeout(() => d.remove(), 1020);
}

function updateHud() {
  $('stagePill').textContent = `Stage ${P.stage + 1} / ${checkpoints.length}`;
  $('coinPill').textContent = `🪙 ${SAVE.coins}`;
  const sc = $('shopCoins');
  if (sc) sc.textContent = `🪙 ${SAVE.coins}`;
}

/* -------- Shop & Dress-Up Modal -------- */
let activeTab = 'pets';
function buyOrEquip(cat, itemId) {
  const list = CATALOG[cat];
  const item = list.find(x => x.id === itemId);
  if (!item) return false;
  const eqKey = cat === 'pets' ? 'pet' : cat === 'hats' ? 'hat' : cat === 'trails' ? 'trail' : 'wings';
  const owned = SAVE.owned[cat].includes(itemId);
  if (!owned) {
    if (SAVE.coins < item.price) {
      SFX.oof();
      popText(`Need ${item.price} 🪙`, true);
      return false;
    }
    SAVE.coins -= item.price;
    SAVE.owned[cat].push(itemId);
    SFX.buy();
    spawnBurst(P.x, P.y + 1.4, P.z, [0xffd44d, 0x5ef3a0, 0xff78b8], 20, 7.5);
    popText(`Unlocked ${item.name}!`);
  } else {
    SFX.coin();
  }
  SAVE.eq[eqKey] = itemId;
  persist();
  rebuildMyAvatar();
  updateHud();
  renderShop();
  return true;
}

function renderShop() {
  const body = $('shopBody');
  $('shopCoins').textContent = `🪙 ${SAVE.coins}`;
  if (activeTab === 'style') {
    const makeSwatches = (label, key, cols) => `
      <div style="font-weight:800;margin:6px 0 4px;color:#dfe7ff">${label}</div>
      <div class="swatchRow">${cols.map(c => `<button class="swatch ${SAVE.style[key] === c ? 'on' : ''}" style="background:${c}" data-k="${key}" data-c="${c}" type="button"></button>`).join('')}</div>`;
    body.innerHTML =
      makeSwatches('Outfit Top', 'shirt', ['#ff6ab5', '#1ed2c5', '#341c54', '#ffb830', '#ff4d6d', '#5e60ce', '#32d583', '#1d1f2b']) +
      makeSwatches('Pants', 'pants', ['#6847b8', '#274c9c', '#171224', '#1f3566', '#ff85a2', '#2b9348', '#f4f4f8']) +
      makeSwatches('Hair', 'hair', ['#ffd873', '#5a3826', '#1d1828', '#d9534f', '#ff85d8', '#78e8ff', '#f5f5f5']) +
      makeSwatches('Skin', 'skin', ['#ffe0c4', '#f7d5b8', '#e0ac80', '#b87d52', '#7d4f32']);
    body.querySelectorAll('.swatch').forEach(btn => {
      btn.onclick = () => {
        SAVE.style[btn.dataset.k] = btn.dataset.c;
        persist(); rebuildMyAvatar(); renderShop(); SFX.coin();
      };
    });
    return;
  }
  if (activeTab === 'warp') {
    body.innerHTML = `<div class="shopGrid">${checkpoints.map(cp => {
      const unlocked = cp.stage <= SAVE.maxStage || cp.stage === 0;
      return `<button class="itemCard ${P.stage === cp.stage ? 'eq' : unlocked ? 'owned' : ''}" data-warp="${cp.stage}" ${unlocked ? '' : 'style="opacity:.45"'} type="button">
        <span class="itemEmoji">${cp.gothic ? '🦇' : '⭐'}</span>
        <span class="itemTitle">Stage ${cp.stage + 1}</span>
        <span class="itemPrice">${unlocked ? cp.name : '🔒 Reach first'}</span>
      </button>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-warp]').forEach(btn => {
      btn.onclick = () => {
        const s = Number(btn.dataset.warp);
        if (s > SAVE.maxStage && s !== 0) return;
        warpToStage(s, true);
        $('shopModal').classList.add('hidden');
      };
    });
    return;
  }
  const eqKey = activeTab === 'pets' ? 'pet' : activeTab === 'hats' ? 'hat' : activeTab === 'trails' ? 'trail' : 'wings';
  body.innerHTML = `<div class="shopGrid">${CATALOG[activeTab].map(it => {
    const owned = SAVE.owned[activeTab].includes(it.id);
    const eq = SAVE.eq[eqKey] === it.id;
    return `<button class="itemCard ${eq ? 'eq' : owned ? 'owned' : ''}" data-item="${it.id}" type="button">
      <span class="itemEmoji">${it.emoji}</span>
      <span class="itemTitle">${it.name}</span>
      <span class="itemPrice">${eq ? '✓ Equipped' : owned ? 'Equip' : `🪙 ${it.price}`}</span>
    </button>`;
  }).join('')}</div>`;
  body.querySelectorAll('[data-item]').forEach(btn => {
    btn.onclick = () => buyOrEquip(activeTab, btn.dataset.item);
  });
}

$('shopTabs').querySelectorAll('.tabBtn').forEach(btn => {
  btn.onclick = () => {
    $('shopTabs').querySelectorAll('.tabBtn').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    activeTab = btn.dataset.tab;
    renderShop();
  };
});
$('shopBtn').onclick = () => { renderShop(); $('shopModal').classList.remove('hidden'); };
$('closeShop').onclick = () => $('shopModal').classList.add('hidden');
$('plazaBtn').onclick = () => warpToStage(0, true);
$('muteBtn').onclick = () => { muted = !muted; $('muteBtn').textContent = muted ? '🔇' : '🔊'; };
const zoomLevels = [7.5, 11.5, 16.5];
let zoomIdx = window.innerWidth < 540 ? 1 : 0;
$('zoomBtn').onclick = () => {
  zoomIdx = (zoomIdx + 1) % zoomLevels.length;
  P.camDist = zoomLevels[zoomIdx];
  showBanner(['Camera: Close', 'Camera: Wide', 'Camera: Far View'][zoomIdx], 1.3);
};

/* -------- Live Two-Sister Co-op (Eurostar-resilient Firebase RTDB) -------- */
const myId = localStorage.getItem('moblox.cid') || (() => {
  const id = 'p_' + Math.random().toString(36).slice(2, 9);
  try { localStorage.setItem('moblox.cid', id); } catch {}
  return id;
})();
const peers = new Map(); // id -> { avatar, tx, ty, tz, tf, eqSig, t }
let lastSyncSent = 0;
let coopEs = null;
let coopBackoffUntil = 0;
let coopFailCount = 0;
let coopReconnectTimer = null;

function openCoopStream() {
  if (coopEs) { try { coopEs.close(); } catch {} coopEs = null; }
  if (navigator.onLine === false) return;
  try {
    const es = new EventSource(`${COOP_DB}.json`);
    coopEs = es;
    const ingest = (id, data) => {
      if (!data || id === myId || Date.now() - (data.t || 0) > 20000) return;
      const eqSig = JSON.stringify([data.style, data.eq]);
      let peer = peers.get(id);
      if (!peer || peer.eqSig !== eqSig) {
        if (peer) scene.remove(peer.avatar.root);
        const av = buildRobloxAvatar(data.style || PRESETS.teal, data.eq || {});
        scene.add(av.root);
        peer = { avatar: av, tx: data.x, ty: data.y, tz: data.z, tf: data.f || 0, eqSig, t: data.t };
        av.root.position.set(data.x, data.y, data.z);
        peers.set(id, peer);
      } else {
        peer.tx = data.x; peer.ty = data.y; peer.tz = data.z; peer.tf = data.f || 0; peer.t = data.t;
      }
      $('sisterBtn').style.display = 'inline-flex';
    };
    es.addEventListener('open', () => {
      coopFailCount = 0;
      coopBackoffUntil = 0;
    });
    es.addEventListener('put', e => {
      try {
        const { path, data } = JSON.parse(e.data);
        if (!data) return;
        const parts = path.split('/').filter(Boolean);
        if (!parts.length) Object.entries(data).forEach(([k, v]) => ingest(k, v));
        else ingest(parts[0], data);
      } catch { /* ignore malformed frame */ }
    });
    es.onerror = () => {
      // On dodgy train Wi-Fi, close quietly and retry with backoff rather than spamming
      try { es.close(); } catch {}
      if (coopEs === es) coopEs = null;
      coopFailCount = Math.min(coopFailCount + 1, 5);
      const waitMs = Math.min(30000, 4000 * coopFailCount);
      coopBackoffUntil = Date.now() + waitMs;
      clearTimeout(coopReconnectTimer);
      coopReconnectTimer = setTimeout(() => { if (P.started) openCoopStream(); }, waitMs);
    };
  } catch { /* offline solo play works fine */ }
}

function startCoop() {
  openCoopStream();
  window.addEventListener('online', () => {
    coopFailCount = 0;
    coopBackoffUntil = 0;
    if (P.started) openCoopStream();
  });
}

function pushCoopPos() {
  if (navigator.onLine === false) return;
  const now = Date.now();
  if (now < coopBackoffUntil || now - lastSyncSent < 260) return;
  lastSyncSent = now;
  fetch(`${COOP_DB}/${myId}.json`, {
    method: 'PUT',
    body: JSON.stringify({ x: +P.x.toFixed(2), y: +P.y.toFixed(2), z: +P.z.toFixed(2), f: +P.facing.toFixed(2), style: SAVE.style, eq: SAVE.eq, t: now }),
    cache: 'no-store',
  }).then(r => {
    if (r.ok) { coopFailCount = 0; coopBackoffUntil = 0; if (!coopEs) openCoopStream(); }
  }).catch(() => {
    coopFailCount = Math.min(coopFailCount + 1, 5);
    coopBackoffUntil = Date.now() + Math.min(30000, 5000 * coopFailCount);
  });
}

$('sisterBtn').onclick = () => {
  const active = [...peers.values()].find(p => Date.now() - p.t < 15000);
  if (!active) return;
  P.x = active.tx; P.y = active.ty + 1.5; P.z = active.tz + 1.2;
  P.vx = P.vy = P.vz = 0;
  showBanner('👯 Teleported to Sister!');
  SFX.checkpoint();
};

/* -------- Touch + Keyboard Controls -------- */
const keys = {};
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space' && P.started) { e.preventDefault(); P.jumpBuf = 0.14; }
  if (e.code === 'KeyR' && P.started) warpToStage(P.stage, false);
});
addEventListener('keyup', e => { keys[e.code] = false; });

const joy = { id: null, dx: 0, dy: 0 };
const joyBase = $('joyBase'), joyKnob = $('joyKnob');
function moveJoy(e) {
  const r = joyBase.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const maxR = r.width * 0.36;
  let vx = e.clientX - cx, vy = e.clientY - cy;
  const d = Math.hypot(vx, vy) || 1;
  if (d > maxR) { vx = vx / d * maxR; vy = vy / d * maxR; }
  joy.dx = vx / maxR; joy.dy = vy / maxR;
  joyKnob.style.transform = `translate(${vx}px, ${vy}px)`;
}
joyBase.addEventListener('pointerdown', e => {
  e.stopPropagation(); audio();
  joy.id = e.pointerId; joyBase.setPointerCapture?.(e.pointerId); moveJoy(e);
});
joyBase.addEventListener('pointermove', e => { if (joy.id === e.pointerId) moveJoy(e); });
const endJoy = e => {
  if (joy.id !== e.pointerId) return;
  joy.id = null; joy.dx = joy.dy = 0; joyKnob.style.transform = 'translate(0,0)';
};
joyBase.addEventListener('pointerup', endJoy);
joyBase.addEventListener('pointercancel', endJoy);

$('jumpBtn').addEventListener('pointerdown', e => { e.stopPropagation(); audio(); P.jumpBuf = 0.14; });

// Orbit camera (1 finger drag) + Roblox-style two-finger pinch zoom (in & out!)
const camPointers = new Map();
let pinchPrevDist = 0;

function getPinchDist() {
  const pts = [...camPointers.values()];
  if (pts.length < 2) return 0;
  return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}

canvas.addEventListener('pointerdown', e => {
  if (!P.started) return;
  audio();
  camPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (camPointers.size === 2) {
    pinchPrevDist = getPinchDist();
  }
});
addEventListener('pointermove', e => {
  const prev = camPointers.get(e.pointerId);
  if (!prev) return;
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
  prev.x = e.clientX; prev.y = e.clientY;
  if (camPointers.size >= 2) {
    const curDist = getPinchDist();
    if (pinchPrevDist > 10 && curDist > 10) {
      // Pinch fingers together -> zoom OUT (larger camDist); spread apart -> zoom IN
      const ratio = pinchPrevDist / curDist;
      P.camDist = clamp(P.camDist * ratio, 3.6, 22);
    }
    pinchPrevDist = curDist;
  } else if (camPointers.size === 1) {
    P.camYaw -= dx * 0.006;
    P.camPitch = clamp(P.camPitch + dy * 0.0045, 0.12, 1.05);
  }
});
const endCam = e => {
  if (!camPointers.has(e.pointerId)) return;
  camPointers.delete(e.pointerId);
  pinchPrevDist = camPointers.size === 2 ? getPinchDist() : 0;
};
addEventListener('pointerup', endCam);
addEventListener('pointercancel', endCam);

// Prevent iOS Safari native pinch-zoom from stealing two-finger gestures on the canvas
document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
canvas.addEventListener('touchmove', e => { if (e.touches.length >= 2) e.preventDefault(); }, { passive: false });

// Mouse wheel / trackpad zoom on Mac
canvas.addEventListener('wheel', e => {
  if (!P.started) return;
  e.preventDefault();
  P.camDist = clamp(P.camDist + Math.sign(e.deltaY) * 1.1, 3.6, 22);
}, { passive: false });

/* -------- Portal Start -------- */
$('pickGrid').querySelectorAll('.pickCard').forEach(btn => {
  btn.onclick = () => {
    $('pickGrid').querySelectorAll('.pickCard').forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
    const pre = btn.dataset.preset;
    SAVE.preset = pre;
    SAVE.style = { ...PRESETS[pre] };
    persist();
    rebuildMyAvatar();
  };
});

$('playBtn').onclick = () => {
  audio();
  P.started = true;
  P.runStart = performance.now();
  $('portal').classList.add('hidden');
  $('hud').classList.add('on');
  $('touchWrap').classList.add('on');
  rebuildMyAvatar();
  warpToStage(0, true);
  startCoop();
};

addEventListener('resize', () => {
  camera.fov = makeFov();
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* -------- Main Loop -------- */
let clock = 0, lastMs = 0, fireworkT = 0;

function stepGame(dt) {
  // Update moving, fading, and fakeGlass platforms
  for (const p of platforms) {
    p.prevX = p.x; p.prevY = p.y; p.prevZ = p.z;
    if (p.type === 'moveX') {
      p.x = p.baseX + Math.sin(clock * p.speed + p.ph) * p.amp;
      p.mesh.position.x = p.x;
    } else if (p.type === 'moveZ') {
      p.z = p.baseZ + Math.sin(clock * p.speed + p.ph) * p.amp;
      p.mesh.position.z = p.z;
    } else if (p.type === 'fade' || p.type === 'fakeGlass') {
      if (p.state === 'shaking') {
        p.timer -= dt;
        p.mesh.position.x = p.baseX + Math.sin(clock * 55) * 0.1;
        if (p.timer <= 0) {
          p.state = 'gone';
          p.timer = p.type === 'fakeGlass' ? 7.0 : 3.2;
          p.mesh.visible = false;
          if (p.type === 'fakeGlass') SFX.glass();
          spawnBurst(p.x, p.y, p.z, p.type === 'fakeGlass' ? 0x9ef0ff : 0xffdf70, 10, 4.5);
        }
      } else if (p.state === 'gone') {
        p.timer -= dt;
        if (p.timer <= 0) {
          p.state = 'idle';
          p.mesh.position.x = p.baseX;
          p.mesh.visible = true;
        }
      }
    }
  }

  // Update hazards (spinners + patrolling ghosts)
  for (const h of hazards) {
    if (h.type === 'spinner') {
      h.angle += h.speed * dt;
      h.grp.rotation.y = h.angle;
    } else if (h.type === 'ghost') {
      h.x = h.baseX + Math.sin(clock * h.speed + h.ph) * h.span;
      h.grp.position.set(h.x, h.y + Math.sin(clock * 4 + h.ph) * 0.2, h.z);
    }
  }

  // Spinning coins
  for (const c of coins) {
    if (c.taken) {
      c.respawn -= dt;
      if (c.respawn <= 0) { c.taken = false; c.mesh.visible = true; }
      continue;
    }
    c.mesh.rotation.y = clock * 3.2 + c.ph;
    c.mesh.position.y = c.y + Math.sin(clock * 3.5 + c.ph) * 0.14;
    if (Math.hypot(P.x - c.x, (P.y + 0.9) - c.y, P.z - c.z) < 1.25) {
      c.taken = true; c.respawn = 45; c.mesh.visible = false;
      SAVE.coins += c.value; persist();
      SFX.coin();
      spawnBurst(c.x, c.y, c.z, 0xffd740, 7, 4.2);
      updateHud();
    }
  }

  // Tycoon green step-to-buy plaza pads
  for (const tp of pads) {
    if (tp.cool > 0) tp.cool -= dt;
    const owned = SAVE.owned[tp.cat].includes(tp.itemId);
    tp.pad.material.color.setHex(owned ? 0x6ba6ff : SAVE.coins >= tp.price ? 0x2de87c : 0x5c6878);
    if (tp.cool <= 0 && Math.hypot(P.x - tp.x, P.z - tp.z) < 1.4 && Math.abs(P.y - tp.y) < 1.0) {
      tp.cool = 1.6;
      buyOrEquip(tp.cat, tp.itemId);
    }
  }

  // Respawn freeze window
  if (P.respawnT > 0) {
    P.respawnT -= dt;
    if (P.respawnT <= 0) warpToStage(P.stage, false);
    return;
  }

  // Camera-relative movement input
  let ix = joy.dx, iz = joy.dy;
  if (keys.KeyW || keys.ArrowUp) iz -= 1;
  if (keys.KeyS || keys.ArrowDown) iz += 1;
  if (keys.KeyA || keys.ArrowLeft) ix -= 1;
  if (keys.KeyD || keys.ArrowRight) ix += 1;
  const mag = Math.hypot(ix, iz);
  if (mag > 1) { ix /= mag; iz /= mag; }

  const sinY = Math.sin(P.camYaw), cosY = Math.cos(P.camYaw);
  const moveSpeed = P.boostT > 0 ? 17.5 : 9.8;
  if (P.boostT > 0) P.boostT -= dt;

  const targetVx = (ix * cosY + iz * sinY) * moveSpeed;
  const targetVz = (-ix * sinY + iz * cosY) * moveSpeed;
  P.vx += (targetVx - P.vx) * Math.min(1, dt * 14);
  P.vz += (targetVz - P.vz) * Math.min(1, dt * 14);

  if (mag > 0.08) {
    const wantFace = Math.atan2(-targetVx, -targetVz);
    let diff = wantFace - P.facing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    P.facing += diff * Math.min(1, dt * 15);
    P.walkPh += dt * (P.boostT > 0 ? 18 : 12);
  }

  // Coyote time + Jump buffer + Double jump!
  if (P.onGround) P.coyote = 0.15; else P.coyote = Math.max(0, P.coyote - dt);
  if (P.jumpBuf > 0) P.jumpBuf = Math.max(0, P.jumpBuf - dt);

  if (P.jumpBuf > 0) {
    if (P.coyote > 0) {
      P.vy = 13.0;
      P.onGround = false; P.coyote = 0; P.jumpBuf = 0; P.jumpsUsed = 1;
      SFX.jump();
    } else if (P.jumpsUsed < 2) {
      P.vy = SAVE.eq.wings !== 'none' ? 13.6 : 11.8;
      P.jumpBuf = 0; P.jumpsUsed = 2;
      SFX.dblJump();
      spawnBurst(P.x, P.y + 0.3, P.z, SAVE.eq.wings !== 'none' ? [0xff9ef0, 0xffe478, 0x82e6ff] : 0xffffff, 10, 4.5);
    }
  }

  // Gravity & integration
  const prevY = P.y;
  P.vy -= 31.5 * dt;
  P.x += P.vx * dt;
  P.y += P.vy * dt;
  P.z += P.vz * dt;

  // Platform landing collision
  P.onGround = false;
  const R = 0.44;
  for (const p of platforms) {
    if (p.state === 'gone') continue;
    const top = p.y + p.h / 2;
    const withinXZ = Math.abs(P.x - p.x) <= p.w / 2 + R && Math.abs(P.z - p.z) <= p.d / 2 + R;
    if (!withinXZ) continue;
    if (P.vy <= 0 && prevY >= top - 0.45 && P.y <= top + 0.12) {
      P.y = top;
      P.vy = 0;
      P.onGround = true;
      P.jumpsUsed = 0;
      // Ride moving platforms cleanly!
      P.x += (p.x - p.prevX);
      P.z += (p.z - p.prevZ);

      if (p.type === 'bounce') {
        P.vy = 20.8;
        P.onGround = false;
        P.jumpsUsed = 1;
        SFX.bounce();
        spawnBurst(P.x, P.y, P.z, 0x62ff88, 12, 6.0);
      } else if (p.type === 'boost') {
        P.boostT = 0.65;
        P.vz = -18.5;
        SFX.boost();
      } else if ((p.type === 'fade' || p.type === 'fakeGlass') && p.state === 'idle') {
        p.state = 'shaking';
        p.timer = p.type === 'fakeGlass' ? 0.14 : 0.65;
      }
      break;
    }
  }

  // Footstep sparkles for equipped Trails
  if (SAVE.eq.trail !== 'none' && P.onGround && mag > 0.15) {
    P.trailT -= dt;
    if (P.trailT <= 0) {
      P.trailT = 0.08;
      const cols = SAVE.eq.trail === 'rainbow' ? [0xff6b8b, 0xffd44d, 0x62f295, 0x6ecbff, 0xc07eff]
                 : SAVE.eq.trail === 'fire' ? [0xc255ff, 0xff6e40, 0xffe066]
                 : [0xfff5b8, 0xffffff];
      spawnBurst(P.x, P.y + 0.12, P.z, cols[Math.floor(clock * 8) % cols.length], 2, 1.4);
    }
  }

  // Hazard checks (spinners + ghosts)
  for (const h of hazards) {
    if (h.type === 'spinner') {
      if (Math.abs(P.y - h.y) < 0.72) {
        const dx = P.x - h.x, dz = P.z - h.z;
        const dist = Math.hypot(dx, dz);
        if (dist < h.halfLen + 0.25) {
          for (let b = 0; b < h.blades; b++) {
            const ang = h.angle + (b * Math.PI) / h.blades;
            const c = Math.cos(ang), s = Math.sin(ang);
            const perp = Math.abs(-s * dx + c * dz);
            if (perp < 0.44) { triggerRespawn(); return; }
          }
        }
      }
    } else if (h.type === 'ghost') {
      if (Math.hypot(P.x - h.x, (P.y + 0.8) - (h.y + 0.9), P.z - h.z) < 1.1) {
        triggerRespawn();
        return;
      }
    }
  }

  // Checkpoints + Summit Victory!
  for (const cp of checkpoints) {
    cp.ringMesh.rotation.z = clock * 2.2;
    if (cp.stage > P.stage && Math.hypot(P.x - cp.x, P.z - cp.z) < 2.2 && Math.abs(P.y - cp.y) < 1.8) {
      P.stage = cp.stage;
      if (!cp.reached) {
        cp.reached = true;
        cp.padMesh.material.color.setHex(0x32e088);
        SAVE.maxStage = Math.max(SAVE.maxStage, cp.stage);
        SAVE.coins += 15;
        persist();
      }
      SFX.checkpoint();
      spawnBurst(cp.x, cp.y + 1.2, cp.z, [0xffd44d, 0xff78b8, 0x5ef3a0, 0x82e6ff], 24, 7.5);
      showBanner(`⭐ Stage ${cp.stage + 1}: ${cp.name}! (+15 🪙)`);
      updateHud();

      if (cp.stage === checkpoints.length - 1 && !P.summitWon) {
        P.summitWon = true;
        SAVE.coins += 150;
        SAVE.summits++;
        const secs = Math.max(1, Math.round((performance.now() - P.runStart) / 1000));
        if (!SAVE.bestTime || secs < SAVE.bestTime) SAVE.bestTime = secs;
        persist();
        SFX.win();
        showBanner(`👑 CROWN SUMMIT REACHED in ${secs}s! +150 🪙`, 6.5);
        popText('👑 VICTORY! +150 🪙');
        updateHud();
      }
    }
  }

  // Summit fireworks
  if (P.stage === checkpoints.length - 1) {
    fireworkT -= dt;
    if (fireworkT <= 0) {
      fireworkT = 0.9;
      spawnBurst(rnd(-6, 6), rnd(17, 22), rnd(-390, -378), [0xffd44d, 0xff6ab5, 0x62f295, 0x82e6ff, 0xc278ff], 22, 8.5);
    }
  }

  // Fall into sky void -> instant respawn!
  if (P.y < -10) {
    triggerRespawn();
    return;
  }

  // Animate my Roblox avatar
  if (P.avatar) {
    const av = P.avatar;
    av.root.position.set(P.x, P.y, P.z);
    av.root.rotation.y = P.facing;
    const sw = P.onGround && mag > 0.08 ? Math.sin(P.walkPh) * 0.72 : 0;
    av.lLeg.rotation.x = sw;
    av.rLeg.rotation.x = -sw;
    av.lArm.rotation.x = !P.onGround ? -2.35 : -sw * 0.85;
    av.rArm.rotation.x = !P.onGround ? -2.35 : sw * 0.85;
    if (av.lWing && av.rWing) {
      const flap = Math.sin(clock * (P.onGround ? 4.5 : 15)) * (P.onGround ? 0.2 : 0.55);
      av.lWing.rotation.y = 0.25 + flap;
      av.rWing.rotation.y = -0.25 - flap;
    }
    if (av.petGrp) {
      av.petGrp.position.y = 1.92 + Math.sin(clock * 4.2) * 0.22;
      av.petGrp.rotation.y = Math.sin(clock * 1.6) * 0.35;
    }
  }

  // Update landing shadow directly onto the nearest platform beneath the player
  let shadowY = null;
  for (const p of platforms) {
    if (p.state === 'gone') continue;
    const top = p.y + p.h / 2;
    if (top <= P.y + 0.15 && Math.abs(P.x - p.x) <= p.w / 2 + 0.4 && Math.abs(P.z - p.z) <= p.d / 2 + 0.4) {
      if (shadowY === null || top > shadowY) shadowY = top;
    }
  }
  if (shadowY !== null) {
    dropShadow.visible = true;
    const hDiff = Math.max(0, P.y - shadowY);
    const sc = clamp(1 - hDiff * 0.08, 0.35, 1.0);
    dropShadow.position.set(P.x, shadowY + 0.03, P.z);
    dropShadow.scale.set(sc, sc, 1);
    dropShadow.material.opacity = clamp(0.46 - hDiff * 0.04, 0.1, 0.46);
  } else {
    dropShadow.visible = false;
  }

  // Smooth Day -> Gothic Midnight sky transition past Stage 10 (z < -238)
  const nightMix = clamp((-P.z - 228) / 30, 0, 1);
  scene.background.lerpColors(DAY_SKY, NIGHT_SKY, nightMix);
  scene.fog.color.copy(scene.background);
  nightSkyMat.opacity = nightMix;
  skyDomeDay.position.set(P.x, P.y, P.z);
  skyDomeNight.position.set(P.x, P.y, P.z);
  starMat.opacity = nightMix * 0.95;
  sunLight.intensity = 1.35 - nightMix * 0.65;
  hemiLight.intensity = 1.15 - nightMix * 0.38;

  if (bannerTimer > 0) {
    bannerTimer -= dt;
    if (bannerTimer <= 0) $('stageBanner').classList.remove('on');
  }

  pushCoopPos();
}

function animate(ms) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (ms - (lastMs || ms)) / 1000);
  lastMs = ms;
  clock += dt;

  if (P.started) {
    stepGame(dt);
    // Smooth third-person Roblox camera behind player (pinchable 3.6m..22m)
    const dist = P.camDist;
    const cx = P.x + Math.sin(P.camYaw) * Math.cos(P.camPitch) * dist;
    const cy = P.y + 1.9 + Math.sin(P.camPitch) * dist;
    const cz = P.z + Math.cos(P.camYaw) * Math.cos(P.camPitch) * dist;
    camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 12));
    camera.lookAt(P.x, P.y + 1.45, P.z);
  } else {
    // Cheerful orbiting preview of Pet Plaza behind start screen
    camera.position.set(Math.sin(clock * 0.3) * 14, 7.5, 2 + Math.cos(clock * 0.3) * 14);
    camera.lookAt(0, 1.2, -6);
  }

  // Animate co-op sister avatars
  for (const [id, peer] of peers.entries()) {
    if (Date.now() - peer.t > 20000) {
      scene.remove(peer.avatar.root);
      peers.delete(id);
      continue;
    }
    const r = peer.avatar.root;
    const moved = Math.hypot(peer.tx - r.position.x, peer.tz - r.position.z);
    r.position.x += (peer.tx - r.position.x) * Math.min(1, dt * 10);
    r.position.y += (peer.ty - r.position.y) * Math.min(1, dt * 10);
    r.position.z += (peer.tz - r.position.z) * Math.min(1, dt * 10);
    r.rotation.y = peer.tf;
    const sw = moved > 0.05 ? Math.sin(clock * 12) * 0.65 : 0;
    peer.avatar.lLeg.rotation.x = sw; peer.avatar.rLeg.rotation.x = -sw;
    if (peer.avatar.petGrp) peer.avatar.petGrp.position.y = 1.92 + Math.sin(clock * 4 + 1) * 0.22;
  }

  // Summit crown rotation + particles
  if (window.__summitTrophy) window.__summitTrophy.rotation.y = clock * 1.4;
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.life -= dt;
    pt.vy -= 14 * dt;
    pt.m.position.x += pt.vx * dt;
    pt.m.position.y += pt.vy * dt;
    pt.m.position.z += pt.vz * dt;
    pt.m.rotation.x += 5 * dt;
    pt.m.material.opacity = Math.max(0, pt.life / pt.max);
    if (pt.life <= 0) {
      scene.remove(pt.m); pt.m.material.dispose();
      particles.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}

rebuildMyAvatar();
updateHud();
requestAnimationFrame(animate);

window.__moblox = { P, SAVE, checkpoints, warpToStage, buyOrEquip };
