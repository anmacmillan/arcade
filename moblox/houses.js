// Moblox — the four Fashion Houses: palettes, light and hand-painted textures. salon.js builds the architecture from these.
import * as THREE from './three.module.js';

const TAU = Math.PI * 2;
export const SERIF = '"Didot", "Bodoni 72", "Bodoni MT", Georgia, serif';

export const HOUSES = [
  {
    id: 'maison', rank: 1, name: 'Maison Moblox', city: 'Paris', emoji: '🥐', blurb: 'Blush damask, velvet curtains and a gilt chandelier',
    stone: 0xf6e6d8, cream: 0xfff3e6, trim: 0xf6c25c, velvet: 0xcf4078, soft: 0xe0708f, soft2: 0xf2c4b8, panel: 0xf4c3c8, post: 0xf6e6d8,
    leaf: 0x5b9563, blooms: ['#e8507e', '#ff9fb8', '#fff0e8', '#f27a9c'], pot: 0xfff3e6, bulb: 0xffedc4, halo: 0xffb765,
    rug: ['#f7dcd6', '#e59aa8'], dais: ['#d0587f', '#c23a68'], ink: '#5a1f3f', plaque: ['#fff6ea', '#f7dfd0', '#c8923f'],
    pillar: 'fluted', arch: 'round', window: 'arch', light: 'chandelier', floorRough: 0.6, floorEnv: 0.34,
    look: { sun: 0xffe3cb, sunI: 1.0, hemi: 0xffefe4, ground: 0xc98a7c, hemiI: 0.95, rim: 0xffb8f0, rimI: 0.7, bg: 0xe9b9ae, fog: 0xf0c4b4, near: 40, far: 130, key: 0xffe0c8, keyI: 1.5,
      env: [[0.44, 0.30, 0.28], [5.2, 4.4, 3.5], [3.0, 2.2, 1.9], [2.4, 1.5, 1.8], [0.55, 0.32, 0.20]] },
    motes: { kind: 'sparkle', cols: ['#ffe2a8', '#ffc9d8', '#fff6e0'] },
  },
  {
    id: 'starlight', rank: 2, name: 'Starlight Studio', city: 'Tokyo', emoji: '🌃', blurb: 'Neon arches, a holographic glass catwalk and mirror balls',
    stone: 0x3a2a78, cream: 0x6a52b8, trim: 0xb9a4ff, velvet: 0x5a2bd0, soft: 0xff5fc8, soft2: 0x35cfe8, panel: 0x4b3796, post: 0x2c1f63,
    leaf: 0xff8fd6, blooms: ['#fff0fb', '#8dfbff', '#ff4fc3', '#ffe66b'], pot: 0x33246e, bulb: 0x9ff6ff, halo: 0xff62d2,
    rug: ['#3d2b8c', '#ff5fc8'], dais: ['#35208a', '#1d1250'], ink: '#ffffff', plaque: ['#3a1f8f', '#7a2bd8', '#5cf0ff'],
    pillar: 'neon', arch: 'neon', window: 'rect', light: 'disco', floorRough: 0.16, floorEnv: 0.85,
    look: { sun: 0xfff2f6, sunI: 1.15, hemi: 0xe6dcff, ground: 0x8a4ac8, hemiI: 1.1, rim: 0xff6adf, rimI: 1.1, bg: 0x1a1040, fog: 0x2a1860, near: 40, far: 140, key: 0xe8dcff, keyI: 1.5,
      env: [[0.16, 0.10, 0.36], [3.4, 2.8, 5.0], [4.2, 0.9, 3.2], [0.7, 3.4, 4.2], [0.22, 0.10, 0.48]] },
    motes: { kind: 'star', cols: ['#7df6ff', '#ff7ad9', '#fff2a0'] },
  },
  {
    id: 'chateau', rank: 3, name: 'Château Lumière', city: 'Royal Palace', emoji: '🏰', blurb: 'Moonlit marble, crystal pillars and a starry vault',
    stone: 0xd9dff6, cream: 0xf4f6ff, trim: 0xf2c55e, velvet: 0x2d4fb8, soft: 0x5f86e6, soft2: 0xcfdcff, panel: 0xc9d6fa, post: 0xe8edff,
    leaf: 0xbfd9f2, blooms: ['#ffffff', '#8fc4ff', '#dfe9ff', '#b8a6ff'], pot: 0xf5f7ff, bulb: 0xf2f6ff, halo: 0xa8c8ff,
    rug: ['#e6ecff', '#6f8fe0'], dais: ['#4a6fd0', '#2a479c'], ink: '#22356f', plaque: ['#ffffff', '#dbe5ff', '#d8bd72'],
    pillar: 'crystal', arch: 'ogee', window: 'gothic', light: 'chandelier', floorRough: 0.2, floorEnv: 0.6,
    look: { sun: 0xe6ebff, sunI: 0.95, hemi: 0xc6d2ff, ground: 0x6474c4, hemiI: 0.72, rim: 0xa8c4ff, rimI: 1.0, bg: 0x25336e, fog: 0x5a6cb0, near: 40, far: 140, key: 0xf2f0ff, keyI: 1.45,
      env: [[0.30, 0.34, 0.56], [4.6, 4.8, 5.6], [2.0, 2.6, 4.0], [3.2, 2.8, 2.0], [0.40, 0.44, 0.66]] },
    motes: { kind: 'sparkle', cols: ['#ffffff', '#bcd8ff', '#ffe9b0'] },
  },
  {
    id: 'sol', rank: 4, name: 'Atelier Sol', city: 'Milan', emoji: '🌇', blurb: 'A rooftop terrace, bougainvillea and golden-hour sun',
    stone: 0xeab98c, cream: 0xffe6c4, trim: 0xe8a53c, velvet: 0xf26b4e, soft: 0xf08a5c, soft2: 0xffd9a8, panel: 0xf5c597, post: 0xe8a878,
    leaf: 0x6f9a4c, blooms: ['#e83e8c', '#ff5fa2', '#c0308f', '#ff9ac4'], pot: 0xc9693f, bulb: 0xffe2a0, halo: 0xffa040,
    rug: ['#ffe9cc', '#e88b5c'], dais: ['#f6dcb4', '#d98d54'], ink: '#7a3218', plaque: ['#fff4df', '#ffd9a8', '#c9702f'],
    pillar: 'stone', arch: 'round', window: 'arcade', light: 'lanterns', floorRough: 0.7, floorEnv: 0.3,
    look: { sun: 0xffb25e, sunI: 1.55, hemi: 0xffd2c0, ground: 0xc8704c, hemiI: 0.72, rim: 0xff8a6a, rimI: 0.9, bg: 0xffb27a, fog: 0xffc08a, near: 60, far: 200, key: 0xffdca8, keyI: 1.2,
      env: [[0.62, 0.42, 0.30], [4.8, 3.6, 2.4], [5.2, 2.8, 1.2], [2.2, 1.4, 1.6], [0.62, 0.38, 0.22]] },
    motes: { kind: 'petal', cols: ['#ff5fa2', '#ffb0c8', '#ffd08a'] },
  },
];
export const houseById = id => HOUSES.find(h => h.id === id) || HOUSES[0];

/* -------- Painting helpers -------- */
export function canvasTex(w, h, draw, { rx = 0, ry = 0 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || rx); }
  return t;
}
export const vGrad = (g, y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([t, c]) => l.addColorStop(t, c)); return l; };
export const glowAt = (g, x, y, r, rgb, a = 1) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
};
export const starAt = (g, x, y, r, col, n = 5, inner = 0.42, turn = -Math.PI / 2) => {
  g.fillStyle = col; g.beginPath();
  for (let k = 0; k < n * 2; k++) { const q = k % 2 ? r * inner : r, a = turn + (k * Math.PI) / n; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.fill();
};
const dots = (g, n, w, h, col, r = 1.6) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.arc((i * 89.3) % w, (i * 61.7) % h, r * (0.6 + (i % 4) * 0.3), 0, TAU); g.fill(); } };

/* -------- Floors -------- */
const FLOORS = {
  maison: () => canvasTex(512, 512, g => {
    // Herringbone parquet: plank = 128 x 32 px laid at right angles; the pattern tiles every 256 px
    const tones = ['#c98f63', '#d39c6f', '#bd8258', '#dba77b', '#c78a60', '#d2976c'];
    g.fillStyle = '#a56f49'; g.fillRect(0, 0, 512, 512);
    const plank = (x, y, w, h, i) => {
      g.fillStyle = tones[((i * 7) % 6 + 6) % 6];
      g.fillRect(x + 1, y + 1, w - 2, h - 2);
      g.strokeStyle = 'rgba(110, 62, 36, 0.20)'; g.lineWidth = 1;
      for (let k = 1; k < 4; k++) {
        g.beginPath();
        if (w > h) { const yy = y + (h * k) / 4 + ((i * k) % 3) - 1; g.moveTo(x + 4, yy); g.bezierCurveTo(x + w * 0.3, yy - 3, x + w * 0.6, yy + 3, x + w - 4, yy); }
        else { const xx = x + (w * k) / 4 + ((i * k) % 3) - 1; g.moveTo(xx, y + 4); g.bezierCurveTo(xx - 3, y + h * 0.3, xx + 3, y + h * 0.6, xx, y + h - 4); }
        g.stroke();
      }
      g.fillStyle = 'rgba(255, 236, 214, 0.16)';
      g.fillRect(x + 1, y + 1, w > h ? w - 2 : 2, w > h ? 2 : h - 2);
    };
    for (let d = -16; d < 32; d++) for (let k = -4; k < 8; k++) {
      const x = d * 32 + k * 256 - 256, y = d * 32;
      for (const oy of [-512, 0, 512]) { plank(x, y + oy, 128, 32, d + k * 3); plank(x + 128, y + oy - 96, 32, 128, d * 2 + k + 5); }
    }
  }, { rx: 9.5, ry: 8.2 }),
  starlight: () => canvasTex(512, 512, g => {
    g.fillStyle = '#2a1a5e'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const q = (x * 5 + y * 3) % 7;
      g.fillStyle = q === 0 ? '#5a2f9e' : q === 3 ? '#2b3f94' : q % 2 ? '#2f1f6c' : '#261856'; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
      g.strokeStyle = 'rgba(190,160,255,0.22)'; g.lineWidth = 2; g.strokeRect(x * 128 + 12, y * 128 + 12, 104, 104);
    }
    for (const [w, a] of [[10, 0.20], [3, 0.9]]) { g.strokeStyle = `rgba(255,98,210,${a})`; g.lineWidth = w; g.strokeRect(0, 0, 512, 512); g.strokeStyle = `rgba(92,240,255,${a * 0.8})`; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke(); }
    dots(g, 40, 512, 512, 'rgba(255,255,255,0.55)', 1.3);
  }, { rx: 5, ry: 4.25 }),
  chateau: () => canvasTex(512, 512, g => {
    // Ivory & sapphire marble on the diagonal
    g.fillStyle = '#dfe3f4'; g.fillRect(0, 0, 512, 512);
    const vein = (x, y, col) => { g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y + 18, x + 30, y + 58, x + 88, y + 84); g.stroke(); };
    for (let i = 0; i < 26; i++) vein((i * 97) % 512 - 40, (i * 151) % 512 - 30, 'rgba(150,160,205,0.35)');
    for (const [cx, cy] of [[128, 128], [384, 384]]) {
      g.save(); g.beginPath(); g.moveTo(cx, cy - 128); g.lineTo(cx + 128, cy); g.lineTo(cx, cy + 128); g.lineTo(cx - 128, cy); g.closePath(); g.clip();
      g.fillStyle = '#3f60b8'; g.fillRect(cx - 128, cy - 128, 256, 256);
      for (let i = 0; i < 9; i++) vein(cx - 130 + (i * 53) % 220, cy - 120 + (i * 71) % 200, 'rgba(215,228,255,0.45)');
      g.restore();
      g.strokeStyle = '#e0b348'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy - 126); g.lineTo(cx + 126, cy); g.lineTo(cx, cy + 126); g.lineTo(cx - 126, cy); g.closePath(); g.stroke();
      starAt(g, cx, cy, 44, '#f1dfa4', 8, 0.4);
    }
  }, { rx: 7, ry: 6 }),
  sol: () => canvasTex(512, 512, g => {
    // Travertine flags with terracotta and azulejo insets
    g.fillStyle = '#d8b48a'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const t = (x * 7 + y * 5) % 5; g.fillStyle = ['#f0d8b4', '#ead0a8', '#f5e0c0', '#e6c79c', '#efd5ae'][t]; g.fillRect(x * 128 + 2, y * 128 + 2, 124, 124);
      g.fillStyle = 'rgba(176,128,84,0.22)'; for (let i = 0; i < 9; i++) g.fillRect(x * 128 + 10 + (i * 41 + t * 13) % 96, y * 128 + 10 + (i * 29) % 104, 16 + (i % 3) * 8, 2);
    }
    for (let y = 0; y <= 4; y += 2) for (let x = 0; x <= 4; x += 2) {
      const X = x * 128, Y = y * 128; g.fillStyle = '#c9693f'; g.beginPath(); g.moveTo(X, Y - 40); g.lineTo(X + 40, Y); g.lineTo(X, Y + 40); g.lineTo(X - 40, Y); g.fill(); starAt(g, X, Y, 24, '#fff0d6', 4, 0.45); starAt(g, X, Y, 12, '#2f8f9c', 4, 0.5);
    }
  }, { rx: 7, ry: 6 }),
};
export const floorTex = id => FLOORS[id]();

/* -------- Walls -------- */
const WALLS = {
  maison: () => canvasTex(256, 256, g => {
    g.fillStyle = '#e6aca6'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255, 236, 226, 0.26)'; g.strokeStyle = 'rgba(255, 236, 226, 0.34)'; g.lineWidth = 3;
    for (const [x, y] of [[64, 64], [192, 192]]) {
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(x, y + 40); g.bezierCurveTo(x + s * 46, y + 18, x + s * 34, y - 22, x + s * 6, y - 8); g.bezierCurveTo(x + s * 26, y - 6, x + s * 22, y + 16, x, y + 40); g.fill();
        g.beginPath(); g.arc(x + s * 26, y - 22, 10, 0, TAU); g.stroke();
      }
      g.beginPath(); g.ellipse(x, y - 34, 9, 20, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(x, y + 52, 5, 9, 0, 0, TAU); g.fill();
    }
  }, { rx: 15, ry: 4 }),
  starlight: () => canvasTex(256, 512, g => {
    g.fillStyle = vGrad(g, 0, 512, [[0, '#2a1768'], [0.55, '#43249a'], [1, '#6a2fae']]); g.fillRect(0, 0, 256, 512);
    g.strokeStyle = 'rgba(180,150,255,0.18)'; g.lineWidth = 2; for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.strokeRect(0, 0, 128, 512);
    for (const [x, y, r, c] of [[60, 120, 16, '#7df6ff'], [190, 210, 11, '#ff7ad9'], [100, 330, 9, '#fff2a0'], [210, 60, 8, '#ffffff'], [30, 230, 7, '#ff7ad9'], [160, 400, 13, '#7df6ff']]) { glowAt(g, x, y, r * 2.6, '190,140,255', 0.4); starAt(g, x, y, r, c); }
  }, { rx: 8, ry: 1 }),
  chateau: () => canvasTex(256, 256, g => {
    g.fillStyle = '#9fb2ea'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,255,255,0.42)';
    for (const [x, y] of [[64, 64], [192, 192]]) { // fleur-de-lys
      g.beginPath(); g.ellipse(x, y - 14, 9, 30, 0, 0, TAU); g.fill();
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 4, y + 14); g.bezierCurveTo(x + s * 16, y - 30, x + s * 42, y - 26, x + s * 34, y + 2); g.bezierCurveTo(x + s * 26, y - 10, x + s * 18, y, x + s * 4, y + 14); g.fill(); }
      g.fillRect(x - 18, y + 14, 36, 7); g.beginPath(); g.moveTo(x - 9, y + 22); g.lineTo(x + 9, y + 22); g.lineTo(x, y + 44); g.fill();
    }
    g.fillStyle = 'rgba(232,212,150,0.55)'; for (const [x, y] of [[192, 64], [64, 192]]) starAt(g, x, y, 12, 'rgba(236,216,156,0.8)', 4, 0.3);
  }, { rx: 15, ry: 4 }),
  sol: () => canvasTex(256, 256, g => {
    g.fillStyle = '#eeb98a'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? 'rgba(255,226,186,0.16)' : 'rgba(196,112,70,0.10)'; const x = (i * 83) % 256, y = (i * 47) % 256; g.beginPath(); g.ellipse(x, y, 34, 12, (i % 7) * 0.4, 0, TAU); g.fill(); }
  }, { rx: 7, ry: 2 }),
};
export const wallTex = id => WALLS[id]();

/* -------- Catwalk runners (one 5 m square, repeated down the runway) -------- */
const RUNNERS = {
  maison: g => {
    g.fillStyle = '#c23a68'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(255, 170, 200, 0.10)' : 'rgba(90, 0, 40, 0.10)'; g.fillRect((i * 197) % 512, (i * 331) % 512, 3, 7); }
    g.strokeStyle = 'rgba(120, 12, 58, 0.30)'; g.lineWidth = 3;
    for (let k = -4; k < 8; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128 + 512, 512); g.moveTo(k * 128 + 512, 0); g.lineTo(k * 128, 512); g.stroke(); }
    g.fillStyle = '#ffd98a'; for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) for (const o of [0, 64]) { g.beginPath(); g.arc(x * 128 + o, y * 128 + o, 4.5, 0, TAU); g.fill(); }
    return ['#f3dcc4', '#d8a24c'];
  },
  starlight: g => {
    const l = g.createLinearGradient(0, 0, 512, 512); [['#48e8ff', 0], ['#7a6bff', 0.3], ['#ff6ad6', 0.6], ['#ffd66b', 0.82], ['#48e8ff', 1]].forEach(([c, t]) => l.addColorStop(t, c));
    g.fillStyle = '#1b1150'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.globalAlpha = 0.24 + 0.4 * Math.abs(Math.sin(x * 2.1 + y * 5.3)); g.fillStyle = l; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); }
    g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { g.strokeRect(k * 64, -4, 64, 520); g.strokeRect(-4, k * 64, 520, 64); }
    return ['#2d1b78', '#5cf0ff'];
  },
  chateau: g => {
    g.fillStyle = '#2f4fae'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(170,196,255,0.5)'; g.lineWidth = 4;
    for (const [x, y] of [[256, 128], [128, 384], [384, 384]]) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.ellipse(x + Math.cos(a) * 34, y + Math.sin(a) * 34, 28, 11, a, 0, TAU); g.stroke(); } starAt(g, x, y, 22, '#f6e4ac', 8, 0.4); }
    dots(g, 60, 512, 512, 'rgba(255,255,255,0.6)', 1.8);
    return ['#f4f6ff', '#d9c07a'];
  },
  sol: g => {
    g.fillStyle = '#f4dfbd'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(190,140,90,0.18)'; g.fillRect((i * 97) % 480, (i * 53) % 512, 30 + (i % 4) * 14, 3); }
    g.strokeStyle = 'rgba(200,146,80,0.6)'; g.lineWidth = 3; for (const y of [0, 256]) g.strokeRect(40, y, 432, 256);
    for (const y of [128, 384]) { for (let k = 0; k < 16; k++) { const a = k * TAU / 16; g.fillStyle = k % 2 ? '#e9a23c' : '#f7c866'; g.beginPath(); g.moveTo(256 + Math.cos(a - 0.12) * 44, y + Math.sin(a - 0.12) * 44); g.lineTo(256 + Math.cos(a) * 88, y + Math.sin(a) * 88); g.lineTo(256 + Math.cos(a + 0.12) * 44, y + Math.sin(a + 0.12) * 44); g.fill(); } g.fillStyle = '#f0b04a'; g.beginPath(); g.arc(256, y, 40, 0, TAU); g.fill(); }
    return ['#c9693f', '#e3a548'];
  },
};
export const runnerTex = (id, dye = null) => canvasTex(512, 512, g => {
  let [edge, line] = RUNNERS[id](g);
  if (dye && id === 'sol') { g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.55; g.fillStyle = dye; g.fillRect(0, 0, 512, 512); edge = dye; }
  else if (dye) { g.globalCompositeOperation = 'color'; g.globalAlpha = id === 'starlight' ? 0.6 : 0.92; g.fillStyle = dye; g.fillRect(0, 0, 512, 512); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  for (const s of [0, 1]) {
    const X = (v, w) => (s ? 512 - v - w : v);
    g.fillStyle = edge; g.fillRect(X(0, 40), 0, 40, 512); g.fillStyle = line; g.fillRect(X(40, 10), 0, 10, 512); g.fillRect(X(0, 8), 0, 8, 512);
  }
}, { rx: 1, ry: 4 });

export const discTex = ([inner, mid], H) => canvasTex(512, 512, g => {
  const hex = c => `#${new THREE.Color(c).getHexString()}`, line = hex(H.trim), ring = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(256, 256, r, 0, TAU); g.fill(); };
  g.fillStyle = line; g.fillRect(0, 0, 512, 512); ring(248, hex(H.cream)); ring(216, line); ring(207, mid); ring(120, inner);
  g.strokeStyle = line; g.lineWidth = 5; g.beginPath();
  for (let i = 0; i <= 160; i++) { const a = (i / 160) * TAU, r = 164 + 26 * Math.cos(a * 8); g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); }
  g.stroke(); g.beginPath(); g.arc(256, 256, 120, 0, TAU); g.stroke();
  starAt(g, 256, 256, 92, line, 8, 0.3, 0);
});

/* -------- The view from each house (also used on the House Tour doors and picker cards) -------- */
const VIEWS = {
  maison(g) { // Paris at blue hour
    g.fillStyle = vGrad(g, 0, 896, [[0, '#5d5aa8'], [0.35, '#a678bd'], [0.62, '#f3a3a8'], [0.82, '#ffd2a0'], [1, '#ffe2bd']]); g.fillRect(0, 0, 512, 896);
    dots(g, 34, 512, 330, 'rgba(255,248,230,0.8)');
    g.fillStyle = '#6b4a7e'; g.strokeStyle = '#6b4a7e';
    g.beginPath(); g.moveTo(256, 300); g.quadraticCurveTo(262, 560, 338, 776); g.lineTo(302, 776); g.quadraticCurveTo(256, 690, 210, 776); g.lineTo(174, 776); g.quadraticCurveTo(250, 560, 256, 300); g.fill();
    g.fillRect(222, 610, 68, 10); g.fillRect(238, 500, 36, 8); g.lineWidth = 4; g.beginPath(); g.moveTo(256, 266); g.lineTo(256, 310); g.stroke();
    g.fillStyle = '#ffe9a8'; for (let i = 0; i < 26; i++) { const t = i / 26; g.beginPath(); g.arc(256 + Math.sin(i * 2.4) * (4 + t * 40), 340 + t * 400, 2.4, 0, TAU); g.fill(); }
    for (let i = 0; i < 9; i++) {
      const x = i * 62 - 20, h = 70 + ((i * 37) % 60);
      g.fillStyle = i % 2 ? '#574071' : '#4a3563';
      g.beginPath(); g.moveTo(x, 896); g.lineTo(x, 896 - h); g.lineTo(x + 9, 870 - h); g.lineTo(x + 58, 870 - h); g.lineTo(x + 67, 896 - h); g.lineTo(x + 67, 896); g.fill();
      g.fillStyle = '#ffd98c'; for (let k = 0; k < 6; k++) if ((i + k) % 3) g.fillRect(x + 12 + (k % 2) * 26, 910 - h + Math.floor(k / 2) * 30, 11, 16);
    }
  },
  starlight(g) { // Tokyo after dark
    g.fillStyle = vGrad(g, 0, 896, [[0, '#0d0830'], [0.45, '#3a1580'], [0.75, '#c02fa8'], [1, '#ff7ac0']]); g.fillRect(0, 0, 512, 896);
    dots(g, 60, 512, 420, 'rgba(255,255,255,0.85)'); glowAt(g, 390, 170, 130, '255,240,200', 0.5); g.fillStyle = '#fff4cf'; g.beginPath(); g.arc(390, 170, 44, 0, TAU); g.fill();
    g.strokeStyle = '#ff5b4a'; g.lineWidth = 9; g.beginPath(); g.moveTo(150, 270); g.quadraticCurveTo(154, 560, 86, 800); g.moveTo(150, 270); g.quadraticCurveTo(146, 560, 214, 800); g.stroke();
    g.fillStyle = '#fff'; for (const [y, w] of [[430, 26], [560, 50], [660, 80]]) { g.fillStyle = '#ffe3d6'; g.fillRect(150 - w / 2, y, w, 12); }
    const neon = ['#5cf0ff', '#ff62d2', '#ffe66b', '#8f7bff'];
    for (let i = 0; i < 9; i++) {
      const x = i * 60 - 12, h = 190 + ((i * 97) % 230); g.fillStyle = i % 2 ? '#1d1150' : '#271664'; g.fillRect(x, 896 - h, 56, h);
      for (let k = 0; k < 14; k++) if ((i * 3 + k) % 4) { g.fillStyle = (i + k) % 5 ? 'rgba(255,224,150,0.85)' : neon[(i + k) % 4]; g.fillRect(x + 8 + (k % 3) * 15, 908 - h + Math.floor(k / 3) * 30, 9, 14); }
      g.fillStyle = neon[i % 4]; g.fillRect(x + (i % 2 ? 44 : 2), 920 - h, 9, 96);
    }
  },
  chateau(g) { // Moon over the palace gardens
    g.fillStyle = vGrad(g, 0, 896, [[0, '#0d1a4a'], [0.5, '#2c4796'], [0.8, '#8aa8ea'], [1, '#d5e2ff']]); g.fillRect(0, 0, 512, 896);
    dots(g, 90, 512, 560, 'rgba(255,255,255,0.9)'); glowAt(g, 256, 250, 220, '214,228,255', 0.75); g.fillStyle = '#fbfbff'; g.beginPath(); g.arc(256, 250, 84, 0, TAU); g.fill();
    g.fillStyle = 'rgba(190,206,240,0.55)'; for (const [x, y, r] of [[230, 230, 16], [285, 275, 22], [262, 205, 9]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    const tower = (x, y, w, h) => { g.fillStyle = '#4a66b8'; g.fillRect(x - w / 2, y, w, h); g.fillStyle = '#7b9ae8'; g.beginPath(); g.moveTo(x - w * 0.7, y); g.lineTo(x, y - w * 1.9); g.lineTo(x + w * 0.7, y); g.fill(); g.fillStyle = '#ffe9a8'; g.fillRect(x - 4, y + 18, 8, 16); };
    tower(256, 520, 60, 300); tower(180, 590, 46, 240); tower(332, 590, 46, 240); tower(110, 650, 40, 200); tower(402, 650, 40, 200);
    g.fillStyle = '#3f5aa8'; g.fillRect(80, 690, 352, 206); g.fillStyle = '#ffe9a8'; for (let i = 0; i < 9; i++) g.fillRect(98 + i * 38, 720, 10, 22);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#dfe9ff' : '#b7ccf8'; g.beginPath(); g.ellipse(i * 74, 900, 60, 46 + (i % 3) * 16, 0, 0, TAU); g.fill(); }
  },
  sol(g) { // Milan at golden hour
    g.fillStyle = vGrad(g, 0, 896, [[0, '#ff9f6b'], [0.35, '#ffb86b'], [0.62, '#ffd98a'], [0.8, '#ffe9b8'], [1, '#f7c08a']]); g.fillRect(0, 0, 512, 896);
    glowAt(g, 340, 560, 330, '255,250,220', 0.95); g.fillStyle = '#fffbe2'; g.beginPath(); g.arc(340, 560, 58, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,236,214,0.6)'; for (const [x, y, w] of [[110, 260, 120], [380, 190, 150], [220, 380, 170]]) { g.beginPath(); g.ellipse(x, y, w, 14, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#d98f7a'; g.beginPath(); g.moveTo(0, 720); g.quadraticCurveTo(130, 620, 270, 710); g.quadraticCurveTo(400, 640, 512, 700); g.lineTo(512, 896); g.lineTo(0, 896); g.fill();
    g.fillStyle = '#a65a4e'; g.fillRect(96, 640, 92, 170); g.beginPath(); g.ellipse(142, 640, 50, 58, 0, Math.PI, 0); g.fill(); g.fillRect(138, 556, 8, 34);
    for (let i = 0; i < 8; i++) { const x = i * 68 - 12, h = 100 + (i * 43) % 60; g.fillStyle = i % 2 ? '#c4704e' : '#b5604a'; g.fillRect(x, 896 - h, 64, h); g.fillStyle = '#e08a58'; g.beginPath(); g.moveTo(x - 6, 896 - h); g.lineTo(x + 32, 872 - h); g.lineTo(x + 70, 896 - h); g.fill(); g.fillStyle = '#ffe6a8'; g.fillRect(x + 14, 916 - h, 10, 16); g.fillRect(x + 40, 916 - h, 10, 16); }
    for (const x of [30, 472]) { g.fillStyle = '#5f7a44'; g.beginPath(); g.ellipse(x, 760, 17, 110, 0, 0, TAU); g.fill(); }
  },
};
export const viewTex = id => canvasTex(512, 896, VIEWS[id]);
const viewUrls = new Map();
/** The same painting as a picture for the Houses picker. */
export function viewUrl(id) {
  if (!viewUrls.has(id)) { const c = document.createElement('canvas'); c.width = 512; c.height = 896; VIEWS[id](c.getContext('2d')); viewUrls.set(id, c.toDataURL('image/jpeg', 0.85)); }
  return viewUrls.get(id);
}

/** Wrap-around sunset for the open-air terrace: city roofs and hills right round the horizon. */
export const sunsetDome = () => canvasTex(4096, 2048, g => {
  g.scale(2, 2); g.fillStyle = vGrad(g, 0, 1024, [[0, '#a04a9a'], [0.18, '#e85f8e'], [0.33, '#ff8f5a'], [0.44, '#ffc15a'], [0.505, '#ffeaa6'], [0.52, '#f0a878'], [1, '#c9815c']]); g.fillRect(0, 0, 2048, 1024);
  for (const X of [300, 1330]) { glowAt(g, X, 440, 300, '255,250,216', 0.95); g.fillStyle = '#fffbe4'; g.beginPath(); g.arc(X, 440, 46, 0, TAU); g.fill(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(255,214,190,0.5)' : 'rgba(255,240,214,0.45)'; g.beginPath(); g.ellipse((i * 331) % 2048, 150 + (i * 67) % 250, 90 + (i % 5) * 34, 8 + (i % 4) * 4, 0, 0, TAU); g.fill(); }
  for (const [base, amp, col] of [[500, 34, '#e8a48c'], [520, 22, '#cf8272']]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * TAU / 512 + amp)) - amp * 0.4 * Math.sin(x * TAU / 228)); g.lineTo(2048, 1024); g.fill(); }
  for (let i = 0; i < 64; i++) {
    const x = i * 32, h = 26 + (i * 43) % 34, y = 560 - h; g.fillStyle = i % 2 ? '#c4704e' : '#b5604a'; g.fillRect(x, y, 33, 1024);
    g.fillStyle = '#e08a58'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 16, y - 11); g.lineTo(x + 36, y); g.fill(); g.fillStyle = '#ffe6a8'; g.fillRect(x + 7, y + 9, 5, 8); g.fillRect(x + 20, y + 9, 5, 8);
    if (i % 9 === 4) { g.fillStyle = '#a65a4e'; g.beginPath(); g.ellipse(x + 16, y, 22, 28, 0, Math.PI, 0); g.fill(); g.fillRect(x + 14, y - 42, 4, 16); }
    if (i % 5 === 2) { g.fillStyle = '#6a7f45'; g.beginPath(); g.ellipse(x + 30, y + 4, 6, 34, 0, 0, TAU); g.fill(); }
  }
});

export const starryCeiling = () => canvasTex(1024, 1024, g => {
  g.fillStyle = '#152456'; g.fillRect(0, 0, 1024, 1024);
  for (const [x, y, r, c] of [[260, 300, 330, '96,120,220'], [780, 700, 360, '130,100,210'], [700, 200, 240, '70,130,220']]) glowAt(g, x, y, r, c, 0.5);
  dots(g, 420, 1024, 1024, 'rgba(255,255,255,0.9)', 1.5);
  for (let i = 0; i < 26; i++) { const x = (i * 193) % 1000, y = (i * 311) % 1000; glowAt(g, x, y, 22, '255,240,200', 0.6); starAt(g, x, y, 11, '#fff3c4', 4, 0.22); }
});

export const plaqueTex = (title, H, big = false) => canvasTex(big ? 1024 : 768, big ? 200 : 148, (g, w, h) => {
  const [a, b, line] = H.plaque;
  g.fillStyle = line; g.fillRect(0, 0, w, h);
  g.fillStyle = vGrad(g, 0, h, [[0, a], [1, b]]); g.fillRect(8, 8, w - 16, h - 16);
  g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(17, 17, w - 34, h - 34);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 700 ${big ? 108 : 74}px ${SERIF}`;
  if (H.id === 'starlight') { g.shadowColor = '#ff62d2'; g.shadowBlur = 22; }
  g.fillStyle = H.ink; g.fillText(title, w / 2, h / 2 + 4, w - 64);
});

export const mirrorTex = H => canvasTex(256, 384, g => {
  const c = new THREE.Color(H.panel), tone = k => `#${c.clone().lerp(new THREE.Color(0xffffff), k).getHexString()}`, b = g.createLinearGradient(0, 0, 256, 384);
  b.addColorStop(0, tone(0.7)); b.addColorStop(0.5, tone(0.2)); b.addColorStop(1, tone(0.55));
  g.fillStyle = b; g.fillRect(0, 0, 256, 384);
  g.fillStyle = 'rgba(255,255,255,0.42)';
  for (const [x, w] of [[30, 34], [92, 12], [178, 48]]) { g.beginPath(); g.moveTo(x, 384); g.lineTo(x + w, 384); g.lineTo(x + w + 110, 0); g.lineTo(x + 110, 0); g.fill(); }
});

export const softDot = () => canvasTex(64, 64, g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});

/** Studio reflections: tinted walls, an overhead softbox, two coloured side panels and floor bounce. One per house. */
export function buildHouseEnv(renderer, H) {
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), [wall, top, left, right, floor] = H.look.env, made = [];
  const mk = (geo, rgb, x = 0, y = 0, z = 0, side = THREE.FrontSide) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side }));
    m.material.color.setRGB(...rgb); m.position.set(x, y, z); s.add(m); made.push(m);
  };
  mk(new THREE.SphereGeometry(20, 20, 14), wall, 0, 0, 0, THREE.BackSide);
  mk(new THREE.BoxGeometry(12, 0.5, 6), top, 0, 12, 3);
  mk(new THREE.BoxGeometry(0.5, 9, 5), left, -13, 3, 4);
  mk(new THREE.BoxGeometry(0.5, 9, 3), right, 13, 3, -4);
  mk(new THREE.BoxGeometry(24, 0.5, 24), floor, 0, -9, 0);
  const tex = pm.fromScene(s, 0.035).texture;
  pm.dispose(); made.forEach(m => { m.geometry.dispose(); m.material.dispose(); });
  return tex;
}
