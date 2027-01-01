// Moblox — Couture workshop: fabrics, sculpted hair, hats, painted wings & garments.
// Every geometry is built once and shared, so dressing up never leaks GPU memory on an iPad.
import * as THREE from './three.module.js';
import { mergeGeos, place, taperTube, pleatedLathe, weldNormals } from './geom.js';

const GEO = new Map();
/** Build-once geometry cache. Anything stored here is flagged as shared and never disposed. */
export function sharedGeo(key, make) {
  let g = GEO.get(key);
  if (!g) { g = make(); g.userData.shared = true; GEO.set(key, g); }
  return g;
}
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
export const ball = (r, x, y, z, sx = 1, sy = sx, sz = sx, seg = 14) =>
  place(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), x, y, z, 0, 0, 0, sx, sy, sz);

export const tint = (hex, toward, k) => new THREE.Color(hex).lerp(new THREE.Color(toward), k);
/** Soft, matte-satin material. Low envMapIntensity keeps skin and fabric colour true instead of bleaching. */
export const softMat = (color, o = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0, envMapIntensity: 0.42, ...o });
export const goldMat = () =>
  new THREE.MeshStandardMaterial({ color: 0xf6c25c, metalness: 0.45, roughness: 0.28, emissive: 0x7a4a10, emissiveIntensity: 0.32, envMapIntensity: 0.9 });

/* ================= Fabrics ================= */
// One canvas paints both the 3D dress and the wardrobe swatch, so the preview is the real cloth
const fabricCanvases = new Map();
export function makeFabricCanvas(id, baseHex = '#ff6ab5') {
  const key = `${id}_${id === 'rainbow' || id === 'galaxy' ? '' : baseHex}`;
  if (fabricCanvases.has(key)) return fabricCanvases.get(key);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const tile = (x, y, draw) => { for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) draw(x + ox, y + oy); };
  const sheen = (x, w, a) => {
    const gr = g.createLinearGradient(x - w, 0, x + w, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(x - w, 0, w * 2, 256);
  };
  g.fillStyle = baseHex; g.fillRect(0, 0, 256, 256);

  if (id === 'satin') {
    sheen(48, 40, 0.45); sheen(150, 26, 0.28); sheen(214, 34, 0.38);
  } else if (id === 'rainbow') {
    const gr = g.createLinearGradient(0, 0, 0, 256), k = ['#ff5fa8', '#ff9d5c', '#ffdc5e', '#6fe3a1', '#5cc0ff', '#a97bff'];
    k.forEach((h, i) => gr.addColorStop(i / (k.length - 1), h));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    sheen(60, 34, 0.3); sheen(190, 34, 0.3);
  } else if (id === 'galaxy') {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#1b1150'); gr.addColorStop(0.5, '#4b2196'); gr.addColorStop(1, '#1b1150');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (const [x, y, r, k] of [[70, 90, 70, '255,90,200'], [180, 170, 72, '70,170,255']]) {
      const n = g.createRadialGradient(x, y, 4, x, y, r);
      n.addColorStop(0, `rgba(${k},0.45)`); n.addColorStop(1, `rgba(${k},0)`);
      g.fillStyle = n; g.fillRect(0, 0, 256, 256);
    }
    for (let i = 0; i < 46; i++) {
      const x = (i * 53 + 11) % 256, y = (i * 97 + 29) % 256;
      g.fillStyle = i % 3 === 0 ? '#ffe9a0' : i % 3 === 1 ? '#a8f4ff' : '#ffffff';
      g.beginPath(); g.arc(x, y, i % 5 === 0 ? 3 : 1.7, 0, TAU); g.fill();
      if (i % 9 === 0) {
        g.beginPath();
        for (let k = 0; k < 8; k++) { const r = k % 2 ? 2.4 : 12, a = (k * Math.PI) / 4; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
        g.fill();
      }
    }
  } else if (id === 'sequins') {
    for (let row = 0; row < 16; row++) for (let i = 0; i < 16; i++) {
      const h = Math.abs(Math.sin(i * 12.9 + row * 78.2));
      tile(i * 16 + (row % 2 ? 8 : 0), row * 16 + 8, (x, y) => {
        g.fillStyle = h > 0.8 ? 'rgba(255,255,255,0.88)' : h > 0.45 ? 'rgba(255,255,255,0.32)' : 'rgba(60,10,50,0.16)';
        g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.2; g.stroke();
      });
    }
  } else if (id === 'floral') {
    const fCols = ['#ffffff', '#ffe27a', '#ffd0e6', '#c9f5df'];
    for (let i = 0; i < 15; i++) {
      const k = 0.8 + (i % 3) * 0.28;
      tile((i * 75 + 26) % 256, (i * 107 + 30) % 256, (x, y) => {
        g.fillStyle = 'rgba(46, 140, 98, 0.85)';
        g.beginPath(); g.ellipse(x + 15 * k, y + 13 * k, 9 * k, 4.4 * k, 0.8, 0, TAU); g.fill();
        g.fillStyle = fCols[i % fCols.length];
        for (let p = 0; p < 5; p++) {
          const a = (p * TAU) / 5 + i;
          g.beginPath(); g.arc(x + Math.cos(a) * 9 * k, y + Math.sin(a) * 9 * k, 7.6 * k, 0, TAU); g.fill();
        }
        g.fillStyle = '#f2a72e';
        g.beginPath(); g.arc(x, y, 5 * k, 0, TAU); g.fill();
      });
    }
  } else if (id === 'crystal') {
    // Frosted facets with white frost flowers
    const tri = (a, col) => { g.fillStyle = col; g.beginPath(); a.forEach(q => g.lineTo(...q)); g.fill(); };
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const X = x * 32, Y = y * 32, h = Math.abs(Math.sin(x * 7.7 + y * 31.3));
      tri([[X, Y], [X + 32, Y], [X + 16, Y + 16]], `rgba(255,255,255,${0.12 + h * 0.42})`);
      tri([[X + 32, Y], [X + 32, Y + 32], [X + 16, Y + 16]], `rgba(190,236,255,${0.16 + (1 - h) * 0.4})`);
      tri([[X, Y + 32], [X + 32, Y + 32], [X + 16, Y + 16]], 'rgba(40,70,160,0.10)');
    }
    g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    for (const [fx, fy, r] of [[64, 60, 26], [192, 124, 30], [70, 196, 24]]) for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6, at = (b, q) => [fx + Math.cos(b) * r * q, fy + Math.sin(b) * r * q];
      g.lineWidth = 4; g.beginPath(); g.moveTo(fx, fy); g.lineTo(...at(a, 1)); g.stroke(); g.lineWidth = 3;
      for (const d of [-0.5, 0.5]) { g.beginPath(); g.moveTo(...at(a, 0.55)); g.lineTo(...at(a + d, 0.85)); g.stroke(); }
    }
  } else if (id === 'brocade') {
    g.strokeStyle = '#f7cf6b'; g.fillStyle = '#f7cf6b'; g.lineWidth = 3;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const cx = x * 64 + 32, cy = y * 64 + 32;
      g.beginPath(); g.moveTo(cx, cy - 31);
      g.quadraticCurveTo(cx + 5, cy - 5, cx + 31, cy); g.quadraticCurveTo(cx + 5, cy + 5, cx, cy + 31);
      g.quadraticCurveTo(cx - 5, cy + 5, cx - 31, cy); g.quadraticCurveTo(cx - 5, cy - 5, cx, cy - 31); g.stroke();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        g.beginPath(); g.ellipse(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 7, 3.4, a, 0, TAU); g.fill();
      }
    }
    const gr = g.createLinearGradient(0, 226, 0, 256);
    gr.addColorStop(0, '#fff0b4'); gr.addColorStop(0.5, '#f0bd4c'); gr.addColorStop(1, '#c98a24');
    g.fillStyle = gr; g.fillRect(0, 230, 256, 26);
  }
  fabricCanvases.set(key, c);
  return c;
}
const fabricTexes = new Map();
function makeFabricTex(id, baseHex) {
  if (!id || id === 'satin') return null; // satin gets its sheen from real lighting
  const key = `${id}_${baseHex}`;
  if (!fabricTexes.has(key)) {
    const tex = new THREE.CanvasTexture(makeFabricCanvas(id, baseHex));
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    fabricTexes.set(key, tex);
  }
  return fabricTexes.get(key);
}
export function clothMat(fabric, hex, o = {}) {
  const map = makeFabricTex(fabric, hex);
  const glitz = fabric === 'sequins' || fabric === 'brocade' || fabric === 'crystal';
  return softMat(map ? 0xffffff : hex, {
    map,
    roughness: glitz ? 0.32 : fabric === 'satin' || !fabric ? 0.4 : 0.55,
    metalness: glitz ? 0.18 : 0,
    envMapIntensity: glitz ? 0.8 : 0.5,
    ...(fabric === 'galaxy' ? { emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.4 } : {}),
    ...o,
  });
}

/* ================= Hair ================= */
// Head-local space: head radius ~0.35, face looks down -Z.
// The mesh rows are fitted to the hairline itself, so the fringe edge is a clean moulded lip rather than a jagged cut.
function hairCap(kind) {
  const COLS = 80, ROWS = 17, NAPE = -0.78;
  const hairline = az => {
    const a = Math.abs(az);
    const l = kind === 'part'
      ? 0.60 - 1.10 * Math.pow(a / 1.16, 1.9)
      : a < 0.86 ? 0.17 + 0.085 * Math.abs(Math.sin(az * 3.65 + Math.PI / 2)) : 0.25 - 1.55 * Math.pow((a - 0.86) / 0.5, 1.4);
    return a > 1.9 ? NAPE : Math.max(NAPE, l);
  };
  const P = [], C = [], I = [];
  const lip = [[0.03, -0.012], [0.065, -0.045], [0.06, -0.12]]; // [drop below hairline, radius change] tucks the edge under
  for (let c = 0; c <= COLS; c++) {
    const az = Math.PI - (c / COLS) * TAU, a = Math.abs(az), line = hairline(az);
    for (let r = 0; r < ROWS + lip.length; r++) {
      const t = Math.min(1, r / (ROWS - 1));
      let el = Math.PI / 2 + (line - Math.PI / 2) * (1 - Math.pow(1 - t, 1.25)), rad = 0.402;
      const front = sstep(1.9, 1.2, a);
      rad += 0.007 * Math.sin(az * 14) * Math.cos(el);
      rad += 0.020 * front * Math.exp(-Math.pow((el - line - 0.12) / 0.16, 2));
      const sx = Math.cos(el) * Math.sin(az);
      if (kind === 'part' && a < 1.6) rad -= 0.022 * Math.exp(-Math.pow(sx / 0.05, 2)) * sstep(1.5, 1.1, el);
      rad -= 0.085 * sstep(-0.30, -1.0, el);
      if (r >= ROWS) { const [d, k] = lip[r - ROWS]; el -= d; rad += k; }
      P.push(sx * rad * 1.04, Math.sin(el) * rad + 0.014, -Math.cos(el) * Math.cos(az) * rad + 0.012);
      const ring = 0.20 * Math.exp(-Math.pow((el - 0.80 - 0.05 * Math.sin(az * 9)) / 0.12, 2));
      const b = (0.84 + 0.07 * Math.sin(az * 14) + ring - 0.12 * sstep(-0.1, -0.9, el)) * (r >= ROWS ? 0.86 : 1);
      C.push(b, b, b);
    }
  }
  const N = ROWS + lip.length;
  for (let c = 0; c < COLS; c++) for (let r = 0; r < N - 1; r++) {
    const p = c * N + r;
    I.push(p, p + 1, p + N, p + 1, p + N + 1, p + N);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  geo.setIndex(I);
  geo.computeVertexNormals();
  return weldNormals(geo);
}
const lockShade = t => 0.80 + 0.26 * t;
const lock = (pts, r, { start = 0.2, ...o } = {}) => taperTube(pts, r, t => (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.08))) * (1 - sstep(0.72, 1, t) * 0.88) * (start + (1 - start) * sstep(0, 0.2, t)), { seg: 14, rad: 8, shade: lockShade, ...o });

function backWaves(y0, y1, r, n, spread) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1, a = u * spread, s = Math.sin(a), c = Math.cos(a), w = i % 2 ? 1 : -1;
    const P = (rad, t, sway) => [s * rad + sway, y0 + (y1 - y0) * t, c * rad + 0.02];
    const len = 1 - 0.14 * u * u;
    out.push(lock([P(0.27, 0, 0), P(0.395, 0.25 * len, 0.03 * w), P(0.40, 0.5 * len, -0.03 * w), P(0.43, 0.75 * len, 0.035 * w), P(0.40, len, -0.02 * w)], r, { start: 0.7 }));
  }
  return out;
}

/** Returns { still, sway: [{geo, pivot}] }: sway pieces bounce when she walks. */
export function hairParts(style) {
  const k = style || 'ponytails';
  const still = sharedGeo(`hair_${k}`, () => {
    if (k === 'wavy') {
      const parts = [hairCap('part'), ...backWaves(0.20, -0.72, 0.112, 9, 1.32)];
      for (const s of [-1, 1]) {
        parts.push(lock([[s * 0.27, 0.24, -0.17], [s * 0.392, 0.03, -0.165], [s * 0.375, -0.20, -0.20], [s * 0.43, -0.40, -0.21], [s * 0.36, -0.60, -0.25]], 0.085));
      }
      return mergeGeos(parts, true);
    }
    if (k === 'bob') {
      const parts = [hairCap('fringe')];
      // One smooth, rounded bob that swells out of the crown, curls under at the jaw and rolls in at the cheeks
      const prof = new THREE.SplineCurve([[0.012, 0.434], [0.17, 0.402], [0.30, 0.305], [0.392, 0.16], [0.436, -0.02], [0.452, -0.18], [0.434, -0.30], [0.372, -0.378], [0.29, -0.35]].map(q => new THREE.Vector2(...q))).getPoints(24);
      const COLS = 90, N = prof.length, P = [], K = [], I = [];
      for (let c = 0; c <= COLS; c++) {
        const u = (c / COLS) * 2 - 1, a = u * 2.06, edge = sstep(1, 0.86, Math.abs(u));
        prof.forEach((q, r) => {
          const v = r / (N - 1), strand = Math.sin(a * 15) * 0.008 * sstep(0.15, 0.5, v);
          const rad = q.x * (0.80 + 0.20 * edge) + strand;
          P.push(Math.sin(a) * rad, q.y - 0.018 * Math.cos(a * 15) * sstep(0.65, 0.85, v), Math.cos(a) * rad + 0.012);
          const b = 0.84 + 0.07 * Math.sin(a * 15) + 0.16 * Math.exp(-Math.pow((v - 0.40) / 0.08, 2)) - 0.16 * sstep(0.75, 1, v);
          K.push(b, b, b);
          if (c < COLS && r < N - 1) { const p = c * N + r; I.push(p, p + 1, p + N, p + 1, p + N + 1, p + N); }
        });
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
      geo.setIndex(I); geo.computeVertexNormals();
      parts.push(geo);
      return mergeGeos(parts, true);
    }
    if (k === 'bun') {
      const parts = [hairCap('part')];
      // Smooth ballet bun with combed strands, wrapped in a plaited ring
      const bun = new THREE.SphereGeometry(0.185, 36, 14), p = bun.attributes.position, col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getX(i), p.getZ(i)), e = p.getY(i) / 0.185, w = Math.sin(a * 9 + e * 2.4), q = 1 + 0.022 * w * Math.sqrt(Math.max(0, 1 - e * e));
        p.setXYZ(i, p.getX(i) * q, p.getY(i) * 0.86, p.getZ(i) * q);
        col.fill(0.92 + 0.08 * w + 0.12 * Math.exp(-Math.pow((e - 0.45) / 0.18, 2)), i * 3, i * 3 + 3);
      }
      bun.setAttribute('color', new THREE.BufferAttribute(col, 3));
      bun.computeVertexNormals();
      parts.push(place(weldNormals(bun), 0, 0.475, 0.155, 0.35));
      for (let i = 0; i < 14; i++) {
        const a = (i * TAU) / 14;
        parts.push(place(new THREE.SphereGeometry(0.058, 10, 8), Math.sin(a) * 0.175, 0.375 - Math.cos(a) * 0.055, 0.125 + Math.cos(a) * 0.165, 0, a, 0.7, 1.2, 0.75, 0.75));
      }
      for (const s of [-1, 1]) {
        parts.push(lock([[s * 0.31, 0.16, -0.20], [s * 0.385, -0.02, -0.18], [s * 0.35, -0.20, -0.20], [s * 0.39, -0.36, -0.20]], 0.042));
      }
      return mergeGeos(parts, true);
    }
    return hairCap('fringe');
  });
  const sway = [];
  if (k === 'ponytails') {
    for (const s of [-1, 1]) {
      sway.push({
        side: s, pivot: [s * 0.36, 0.20, 0.06],
        geo: sharedGeo(`hair_tail_${s}`, () => mergeGeos([
          taperTube([[0, 0, 0], [s * 0.15, 0.06, 0.03], [s * 0.27, -0.10, 0.05], [s * 0.25, -0.34, 0.03], [s * 0.33, -0.56, 0.0], [s * 0.27, -0.72, -0.02]],
            0.150, t => (0.42 + 0.72 * Math.sin(Math.PI * Math.pow(t, 0.7))) * (1 - sstep(0.84, 1, t) * 0.8), { seg: 26, rad: 12, shade: lockShade }),
          taperTube([[s * 0.10, 0.02, -0.02], [s * 0.20, -0.14, -0.07], [s * 0.16, -0.36, -0.08], [s * 0.21, -0.54, -0.08]],
            0.072, t => (0.6 + 0.5 * Math.sin(Math.PI * t)) * (1 - sstep(0.75, 1, t) * 0.85), { shade: t => 0.9 + 0.2 * t }),
        ], true)),
      });
    }
  }
  return { still, sway };
}

/** Plump ribbon bow, about 0.5 wide at size 1. */
export const bowGeo = (tails = true) => sharedGeo(`bow_${tails}`, () => {
  const parts = [ball(0.07, 0, 0, 0, 1, 1.05, 0.9)];
  for (const s of [-1, 1]) {
    const loop = new THREE.SphereGeometry(0.15, 14, 9), p = loop.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = (p.getX(i) * s) / 0.15 * 0.5 + 0.5; // 0 at the knot, 1 at the outer edge
      p.setXYZ(i, p.getX(i) * 1.05 + s * 0.155, p.getY(i) * (0.35 + 0.72 * t), p.getZ(i) * (0.3 + 0.28 * t));
    }
    loop.computeVertexNormals();
    parts.push(place(loop, 0, 0.01, 0, 0, 0, s * 0.14));
    if (tails) parts.push(taperTube([[s * 0.02, -0.02, 0], [s * 0.09, -0.17, 0.025], [s * 0.12, -0.36, 0.02]], 0.055, t => 0.6 + 0.5 * t, { seg: 8, rad: 8, flatZ: 0.35 }));
  }
  return mergeGeos(parts);
});

/* ================= Hats ================= */
const FLOWER_COLS = [0xff7fb0, 0xfff4e8, 0xffc45e, 0xc79bff, 0xff9d8a, 0x9fd8ff];
function flowerGeo(hex, size) {
  const parts = [[ball(0.32, 0, 0, 0.14, 1, 1, 0.7, 6), 0xffc93c]];
  for (let p = 0; p < 5; p++) {
    const a = (p * TAU) / 5;
    parts.push([place(new THREE.SphereGeometry(0.42, 6, 4), Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0, 0, 0, a, 1.05, 0.82, 0.34), hex]);
  }
  return place(mergeGeos(parts, true), 0, 0, 0, 0, 0, 0, size);
}
export function buildHat(id, hairHex = '#ffd873') {
  const grp = new THREE.Group();
  if (!id || id === 'none') return grp;
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); grp.add(m); return m; };
  if (id === 'crown') {
    const band = sharedGeo('hat_crown', () => {
      const g = new THREE.CylinderGeometry(0.255, 0.215, 0.24, 56, 4, true), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const t = (p.getY(i) + 0.12) / 0.24, a = Math.atan2(p.getX(i), p.getZ(i));
        const peak = 0.42 + 0.58 * Math.pow(Math.abs(Math.cos(a * 3.5)), 1.5);
        p.setY(i, t * 0.24 * peak);
      }
      g.computeVertexNormals();
      const parts = [weldNormals(g), place(new THREE.TorusGeometry(0.218, 0.024, 8, 40), 0, 0.012, 0, Math.PI / 2)];
      for (let i = 0; i < 7; i++) { const a = (i * TAU) / 7; parts.push(ball(0.031, Math.sin(a) * 0.258, 0.258, Math.cos(a) * 0.258, 1, 1, 1, 10)); }
      return mergeGeos(parts);
    });
    const m = goldMat(); m.side = THREE.DoubleSide;
    add(band, m);
    add(sharedGeo('hat_crown_gems', () => mergeGeos(Array.from({ length: 7 }, (_, i) => {
      const a = ((i + 0.5) * TAU) / 7;
      return [place(new THREE.OctahedronGeometry(0.036), Math.sin(a) * 0.236, 0.065, Math.cos(a) * 0.236, 0, a, 0, 1, 1.25, 0.6), i % 2 ? 0x58d6ff : 0xff3d86];
    }), true)), softMat(0xffffff, { vertexColors: true, roughness: 0.12, envMapIntensity: 1.2, emissive: 0x401028, emissiveIntensity: 0.5 }));
    grp.position.set(0, 0.345, -0.03); grp.rotation.x = -0.05;
  } else if (id === 'tiara') {
    // Crystal tiara: a silver arc of ice drops that rises to a point over the brow
    const N = 11, U = i => (i / (N - 1)) * 2 - 1, high = i => 0.05 + 0.17 * Math.pow(Math.cos(U(i) * 1.35), 2) * (i % 2 ? 0.62 : 1);
    const at = u => [Math.sin(u * 1.45) * 0.352, 0.02 - 0.05 * u * u, -Math.cos(u * 1.45) * 0.352];
    add(sharedGeo('hat_tiara', () => mergeGeos([taperTube([-1, -0.6, -0.2, 0.2, 0.6, 1].map(at), 0.019, () => 1, { seg: 26, rad: 7 }),
      ...Array.from({ length: N }, (_, i) => { const h = high(i), [x, y, z] = at(U(i)); return taperTube([[x, y, z], [x * 1.01, y + h * 0.5, z * 1.01], [x * 1.02, y + h, z * 1.02]], 0.012, t => 1 - 0.5 * t, { seg: 4, rad: 5 }); })])),
    softMat(0xeaf4ff, { metalness: 0.7, roughness: 0.16, envMapIntensity: 1.5, emissive: 0x88aaff, emissiveIntensity: 0.18 }));
    add(sharedGeo('hat_tiara_gems', () => mergeGeos(Array.from({ length: N }, (_, i) => {
      const [x, y, z] = at(U(i));
      return [place(new THREE.OctahedronGeometry(i === 5 ? 0.056 : 0.032), x * 1.03, y + 0.01 + high(i), z * 1.03, 0, -U(i) * 1.45, 0, 0.8, 1.4, 0.6), i % 2 ? 0xd8f4ff : 0x59b8ff];
    }), true)), softMat(0xffffff, { vertexColors: true, roughness: 0.06, envMapIntensity: 1.8, emissive: 0x3f7dff, emissiveIntensity: 0.35 }));
    grp.position.set(0, 0.245, -0.075); grp.rotation.x = 0.16;
  } else if (id === 'witch') {
    const felt = softMat(0x3a1c66, { roughness: 0.85, side: THREE.DoubleSide });
    add(sharedGeo('hat_witch', () => {
      const lathe = new THREE.LatheGeometry(new THREE.SplineCurve([[0.60, -0.02], [0.45, 0.03], [0.315, 0.05], [0.27, 0.18], [0.19, 0.42], [0.10, 0.66], [0.02, 0.86]].map(p => new THREE.Vector2(...p))).getPoints(26), 40);
      const p = lathe.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), bend = Math.pow(Math.max(0, y - 0.25), 1.8);
        p.setXYZ(i, p.getX(i) + bend * 0.42, y + (y < 0.05 ? 0.035 * Math.sin(a * 3) : 0) - bend * 0.16, p.getZ(i) + bend * 0.25);
      }
      lathe.computeVertexNormals();
      return weldNormals(lathe);
    }), felt);
    add(sharedGeo('hat_witch_trim', () => mergeGeos([
      place(new THREE.CylinderGeometry(0.283, 0.312, 0.085, 32, 1, true), 0, 0.11, 0),
    ])), softMat(0xff7ac8, { side: THREE.DoubleSide }));
    add(sharedGeo('hat_witch_gold', () => mergeGeos([
      place(new THREE.TorusGeometry(0.052, 0.014, 6, 4), 0, 0.115, -0.31, 0, 0, Math.PI / 4),
      place(new THREE.OctahedronGeometry(0.05), 0.172, 0.785, 0.10),
    ])), goldMat());
    grp.position.set(0, 0.24, 0.02); grp.rotation.x = 0.10;
  } else if (id === 'ears') {
    const ear = (r, h) => { const g = new THREE.ConeGeometry(r, h, 22, 5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + h / 2) / h; const b = 1 + 0.35 * Math.sin(Math.PI * t); p.setXYZ(i, p.getX(i) * b, p.getY(i), p.getZ(i) * b * 0.5); } g.computeVertexNormals(); return g; };
    add(sharedGeo('hat_ears', () => mergeGeos([-1, 1].map(s => place(ear(0.12, 0.27), s * 0.235, 0.43, 0, 0, 0, -s * 0.30)))), softMat(hairHex));
    add(sharedGeo('hat_ears_in', () => mergeGeos([-1, 1].map(s => place(ear(0.072, 0.18), s * 0.232, 0.41, -0.036, 0, 0, -s * 0.30)))), softMat(0xff9ec4));
    const bow = add(bowGeo(false), softMat(0xff5f9e, { roughness: 0.4 }));
    bow.scale.setScalar(0.42); bow.position.set(0.31, 0.29, -0.12); bow.rotation.set(-0.2, -0.5, -0.5);
  } else if (id === 'flowers') {
    add(sharedGeo('hat_flowers', () => {
      const parts = [];
      const N = 13;
      for (let i = 0; i < N; i++) {
        const a = (i * TAU) / N, big = i % 2 === 0;
        const s = Math.sin(a), c = Math.cos(a), y = 0.215 - c * -0.05;
        parts.push(place(flowerGeo(FLOWER_COLS[i % 6], big ? 0.098 : 0.066), s * 0.405, y, c * 0.395, -0.32, a, 0));
        parts.push([place(new THREE.SphereGeometry(0.07, 6, 4), Math.sin(a + 0.2) * 0.395, y - 0.025 + (i % 3) * 0.02, Math.cos(a + 0.2) * 0.385, 0, a, 0.7, 1.15, 0.42, 0.3), 0x5dac6b]);
      }
      return mergeGeos(parts.map(p => (Array.isArray(p) ? p : p)), true);
    }), softMat(0xffffff, { vertexColors: true, roughness: 0.7 }));
  } else if (id === 'halo') {
    const h = add(sharedGeo('hat_halo', () => place(new THREE.TorusGeometry(0.255, 0.030, 12, 44), 0, 0, 0, Math.PI / 2)),
      softMat(0xffdf80, { emissive: 0xffc23a, emissiveIntensity: 0.95, roughness: 0.3 }));
    h.position.set(0, 0.60, 0.03); h.rotation.x = 0.16;
  }
  return grp;
}

/* ================= Wings ================= */
const wingTex = new Map();
function paintWing(type) {
  if (wingTex.has(type)) return wingTex.get(type);
  const c = document.createElement('canvas');
  c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.lineCap = 'round'; g.lineJoin = 'round';
  const upper = () => { g.beginPath(); g.moveTo(8, 332); g.bezierCurveTo(50, 110, 250, -20, 420, 26); g.bezierCurveTo(536, 62, 500, 262, 372, 332); g.bezierCurveTo(270, 388, 110, 384, 8, 340); g.closePath(); };
  const lower = () => { g.beginPath(); g.moveTo(8, 344); g.bezierCurveTo(120, 366, 300, 366, 356, 440); g.bezierCurveTo(398, 530, 306, 632, 214, 610); g.bezierCurveTo(118, 580, 44, 450, 8, 352); g.closePath(); };

  if (type === 'fairy' || type === 'butterfly' || type === 'starlight') {
    const mon = type === 'butterfly', neon = type === 'starlight';
    for (const [lobe, stops] of [
      [upper, mon ? ['#ff4f9a', '#ff9a3d', '#ffdf4f'] : neon ? ['#2b1a78', '#7a2bff', '#ff4fd0'] : ['#ffb3de', '#d9b3ff', '#a6ecff']],
      [lower, mon ? ['#3ddc9c', '#35b8ff', '#9a6bff'] : neon ? ['#1b2a8c', '#1f8bff', '#38f0ff'] : ['#ffc6e8', '#c9b6ff', '#b4f5ec']],
    ]) {
      g.save(); lobe(); g.clip();
      const gr = g.createRadialGradient(8, 338, 20, 8, 338, 520);
      stops.forEach((k, i) => gr.addColorStop(0.12 + i * 0.38, k));
      g.globalAlpha = mon || neon ? 0.97 : 0.80; g.fillStyle = gr; g.fillRect(0, 0, 512, 640); g.globalAlpha = 1;
      // Veins fan out from the root
      g.strokeStyle = mon ? 'rgba(46, 16, 60, 0.85)' : 'rgba(255,255,255,0.85)'; g.lineWidth = mon ? 7 : 4;
      const top = lobe === upper;
      for (let i = 0; i < 6; i++) {
        const a = top ? -1.12 + i * 0.22 : 0.16 + i * 0.2;
        g.beginPath(); g.moveTo(8, 338); g.quadraticCurveTo(8 + Math.cos(a) * 240, 338 + Math.sin(a) * 240 + (top ? -26 : 26), 8 + Math.cos(a) * 520, 338 + Math.sin(a) * 520); g.stroke();
      }
      g.restore();
      lobe();
      g.lineWidth = mon ? 30 : neon ? 20 : 12; g.strokeStyle = mon ? '#2e103c' : neon ? '#8dfbff' : 'rgba(255,255,255,0.95)';
      g.save(); g.clip(); g.stroke(); g.restore();
    }
    const dots = [[418, 52], [458, 108], [468, 170], [446, 232], [404, 290], [352, 44], [286, 40], [352, 470], [346, 530], [300, 584], [236, 596]];
    for (const [x, y] of dots) { g.fillStyle = mon ? '#fff8e6' : 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x - 6, y + 4, mon ? 7 : 6, 0, TAU); g.fill(); }
    if (neon) for (const [x, y, r] of [[300, 130, 30], [200, 210, 20], [400, 180, 22], [330, 250, 16], [240, 470, 24], [170, 420, 14], [290, 540, 16], [110, 280, 12]]) {
      g.fillStyle = '#fffbe0'; g.beginPath();
      for (let k = 0; k < 10; k++) { const q = k % 2 ? r * 0.42 : r, a = (k * TAU) / 10 - Math.PI / 2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      g.fill();
    }
  } else if (type === 'angel') {
    // Three tiers of overlapping feathers, longest at the back
    const feather = (x, y, len, w, a, k) => {
      g.save(); g.translate(x, y); g.rotate(a);
      const gr = g.createLinearGradient(0, 0, len, 0);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, k ? '#fdf3f6' : '#f3f0ff'); gr.addColorStop(1, k ? '#f4d6e2' : '#cfd3f6');
      g.fillStyle = gr; g.strokeStyle = 'rgba(176, 164, 214, 0.75)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, -w * 0.5); g.quadraticCurveTo(len * 0.7, -w * 0.8, len, 0); g.quadraticCurveTo(len * 0.7, w * 0.8, 0, w * 0.5); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(len * 0.2, 0); g.lineTo(len * 0.86, 0); g.lineWidth = 2; g.stroke();
      g.restore();
    };
    for (let i = 0; i < 10; i++) { const t = i / 9; feather(60 + 250 * (1 - t), 330 - 190 * (1 - t), 270 - 70 * t, 54, -0.62 + t * 1.85, 0); }
    for (let i = 0; i < 9; i++) { const t = i / 8; feather(44 + 210 * (1 - t), 326 - 180 * (1 - t), 190 - 50 * t, 48, -0.66 + t * 1.75, 1); }
    for (let i = 0; i < 8; i++) { const t = i / 7; feather(26 + 190 * (1 - t), 330 - 170 * (1 - t), 120 - 24 * t, 44, -0.74 + t * 1.6, 0); }
    g.strokeStyle = '#ffffff'; g.lineWidth = 42; g.beginPath(); g.moveTo(24, 332); g.quadraticCurveTo(110, 190, 262, 128); g.stroke();
  } else {
    // Bat & dragon: scalloped membrane stretched between finger bones
    const drg = type === 'dragon', tips = [[500, 176], [468, 372], [336, 506], [176, 548]];
    g.beginPath(); g.moveTo(8, 306); g.quadraticCurveTo(110, 110, 318, 34); g.quadraticCurveTo(410, 88, 500, 176);
    g.quadraticCurveTo(424, 268, 468, 372); g.quadraticCurveTo(352, 388, 336, 506); g.quadraticCurveTo(238, 450, 176, 548); g.quadraticCurveTo(126, 430, 8, 366); g.closePath();
    const gr = g.createLinearGradient(60, 80, 420, 520);
    (drg ? ['#7a1230', '#e8432e', '#ffb03a'] : ['#2a1152', '#6a2aa8', '#c65cd6']).forEach((k, i) => gr.addColorStop(i / 2, k));
    g.fillStyle = gr; g.fill();
    g.strokeStyle = drg ? '#ffcf5a' : '#1b0a38'; g.lineWidth = 9; g.stroke();
    g.lineWidth = 15;
    for (const [x, y] of tips) { g.beginPath(); g.moveTo(236, 96); g.quadraticCurveTo((236 + x) / 2 + 24, (96 + y) / 2 - 14, x - 6, y); g.stroke(); }
    g.lineWidth = 24; g.beginPath(); g.moveTo(12, 330); g.quadraticCurveTo(100, 160, 318, 40); g.stroke();
    if (!drg) { g.fillStyle = '#ffe28a'; for (const [x, y] of [[330, 230], [250, 330], [390, 300], [170, 400], [300, 150]]) { g.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 3 : 12, a = (k * Math.PI) / 4; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  wingTex.set(type, tex);
  return tex;
}
/** Painted, gently curved wings. Returns { l, r } hinge groups ready to flap around Y. */
export function buildWings(type) {
  const map = paintWing(type), sheer = type === 'fairy';
  const mat = softMat(0xffffff, {
    map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: sheer ? 0.42 : type === 'starlight' ? 0.75 : 0.26, side: THREE.DoubleSide,
    transparent: sheer, depthWrite: !sheer, alphaTest: sheer ? 0.05 : 0.5, roughness: 0.4,
  });
  const mk = s => {
    const p = new THREE.Group();
    p.add(new THREE.Mesh(sharedGeo(`wing_${s}`, () => {
      const g = new THREE.PlaneGeometry(1.22, 1.525, 10, 10).translate(0.61, 0.02, 0), v = g.attributes.position;
      for (let i = 0; i < v.count; i++) { const t = v.getX(i) / 1.22; v.setXYZ(i, v.getX(i) * s, v.getY(i), 0.20 * t * t); }
      g.computeVertexNormals();
      return g;
    }), mat));
    p.rotation.z = s * 0.10;
    return p;
  };
  return { l: mk(-1), r: mk(1) };
}

/* ================= Garments ================= */
const G = {
  torso: () => sharedGeo('g_torso', () => pleatedLathe([[0.20, 0.86], [0.222, 1.00], [0.245, 1.16], [0.262, 1.30], [0.250, 1.42], [0.175, 1.515], [0.092, 1.57], [0.086, 1.68]], { seg: 32, flatZ: 0.84 })),
  bodice: () => sharedGeo('g_bodice', () => pleatedLathe([[0.236, 0.98], [0.242, 1.05], [0.262, 1.18], [0.280, 1.30], [0.272, 1.40]], { seg: 40, su: 2, sv: 0.5, flatZ: 0.85 })),
  topFull: () => sharedGeo('g_top', () => pleatedLathe([[0.238, 0.96], [0.245, 1.05], [0.264, 1.18], [0.280, 1.31], [0.262, 1.43], [0.185, 1.53], [0.110, 1.585]], { seg: 40, su: 2, sv: 0.6, flatZ: 0.86 })),
  gown: () => sharedGeo('g_gown', () => pleatedLathe([[0.80, 0.05], [0.775, 0.16], [0.70, 0.36], [0.595, 0.58], [0.46, 0.79], [0.31, 0.95], [0.240, 1.02]], { folds: 14, amp: t => 0.055 * Math.pow(1 - t, 0.8), seg: 112, hem: 0.05, su: 4 })),
  overskirt: () => sharedGeo('g_over', () => pleatedLathe([[0.655, 0.50], [0.625, 0.60], [0.53, 0.76], [0.37, 0.93], [0.250, 1.025]], { folds: 7, amp: t => 0.05 * (1 - t), seg: 84, hem: 0.16, su: 4, sv: 0.6 })),
  petticoat: () => sharedGeo('g_petti', () => pleatedLathe([[0.785, 0.012], [0.755, 0.10], [0.67, 0.30]], { folds: 14, amp: t => 0.055 * Math.pow(1 - t * 0.3, 0.8), seg: 98 })),
  skirt: () => sharedGeo('g_skirt', () => pleatedLathe([[0.545, 0.60], [0.515, 0.68], [0.42, 0.83], [0.30, 0.955], [0.246, 1.00]], { folds: 16, amp: t => 0.075 * Math.pow(1 - t, 0.7), seg: 96, sharp: true, su: 4, sv: 0.6 })),
  frill: () => sharedGeo('g_frill', () => pleatedLathe([[0.575, 0.545], [0.535, 0.60], [0.45, 0.72]], { folds: 26, amp: t => 0.05 * (1 - t), seg: 78 })),
  hoodie: () => sharedGeo('g_hoodie', () => pleatedLathe([[0.292, 0.76], [0.325, 0.82], [0.338, 0.95], [0.326, 1.14], [0.305, 1.31], [0.250, 1.45], [0.160, 1.55], [0.120, 1.60]], { seg: 44, su: 2, sv: 1, flatZ: 0.88 })),
  hoodieRib: () => sharedGeo('g_rib', () => pleatedLathe([[0.284, 0.715], [0.300, 0.74], [0.296, 0.80]], { folds: 32, amp: () => 0.012, seg: 96, flatZ: 0.88 })),
};

// Four little fingers and a thumb; `tip` marks where the polish goes (see beauty.js)
export const FINGERS = [
  ...[-1.5, -0.5, 0.5, 1.5].map(i => ({ x: i * 0.034, y: -0.650 + Math.abs(i) * 0.008, z: -0.074, r: 0.0195, l: 0.045, rx: 0.10, rz: i * 0.13, tip: [i * 0.0395, -0.692 + Math.abs(i) * 0.009, -0.078] })),
  { x: 0, y: -0.585, z: -0.128, r: 0.021, l: 0.03, rx: 0.75, rz: 0, tip: [0, -0.606, -0.150] },
];

const armGeo = kind => sharedGeo(`arm_${kind}`, () => {
  const path = [[0, 0.02, 0], [0, -0.20, 0.012], [0, -0.36, -0.004], [0, -0.53, -0.055]];
  if (kind === 'skin') {
    return mergeGeos([
      taperTube(path, 0.078, t => 1 - 0.28 * t, { rad: 10, seg: 10 }),
      ball(0.074, 0, -0.580, -0.066, 0.98, 1.0, 0.80, 12), ball(0.078, 0, 0.02, 0, 1, 1, 1, 10),
      ...FINGERS.map(q => place(new THREE.CapsuleGeometry(q.r, q.l, 2, 6), q.x, q.y, q.z, q.rx, 0, q.rz)),
    ]);
  }
  if (kind === 'puff') {
    const s = new THREE.SphereGeometry(0.155, 24, 13), p = s.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), t = 1 - Math.abs(p.getY(i)) / 0.155, k = 1 + 0.05 * Math.cos(a * 9) * t; p.setXYZ(i, p.getX(i) * k, p.getY(i) * 0.9, p.getZ(i) * k); }
    s.computeVertexNormals();
    return place(weldNormals(s), 0, -0.05, 0);
  }
  if (kind === 'puffCuff') return place(new THREE.TorusGeometry(0.090, 0.022, 8, 22), 0, -0.178, 0.01, Math.PI / 2);
  if (kind === 'long') return mergeGeos([ball(0.115, 0, -0.02, 0), taperTube(path, 0.098, t => 1.08 - 0.22 * t, { rad: 12 })]);
  if (kind === 'longCuff') return place(new THREE.CylinderGeometry(0.078, 0.112, 0.10, 20, 1, false), 0, -0.505, -0.045, 0.2);
  if (kind === 'baggy') return mergeGeos([ball(0.140, 0, -0.02, 0), taperTube(path, 0.128, t => 1.02 - 0.04 * t + 0.14 * sstep(0.5, 0.85, t), { rad: 14 })]);
  return place(new THREE.TorusGeometry(0.088, 0.034, 10, 22), 0, -0.525, -0.052, Math.PI / 2 - 0.25); // ribbed hoodie cuff
});

const legGeo = kind => sharedGeo(`leg_${kind}`, () => {
  const shoe = (w, h, l, y) => {
    const s = new THREE.SphereGeometry(1, 16, 11), p = s.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), -0.42));
    s.computeVertexNormals();
    return place(s, 0, y, -0.052, 0, 0, 0, w, h, l);
  };
  if (kind === 'skin') return taperTube([[0, 0.04, 0], [0, -0.25, 0.004], [0, -0.45, 0.01], [0, -0.70, 0]], 0.108, t => 1 - 0.36 * t, { rad: 14 });
  if (kind === 'sock') return mergeGeos([taperTube([[0, -0.40, 0.008], [0, -0.55, 0.008], [0, -0.71, 0]], 0.092, t => 1.0 - 0.16 * t, { rad: 14, seg: 8 }), place(new THREE.TorusGeometry(0.088, 0.018, 8, 20), 0, -0.40, 0.008, Math.PI / 2)]);
  if (kind === 'maryjane') return mergeGeos([shoe(0.098, 0.088, 0.165, -0.735), place(new THREE.TorusGeometry(0.082, 0.015, 6, 20), 0, -0.665, -0.03, Math.PI / 2 - 0.5)]);
  if (kind === 'legging') return taperTube([[0, 0.05, 0], [0, -0.25, 0.004], [0, -0.45, 0.01], [0, -0.70, 0]], 0.128, t => 1 - 0.28 * t, { rad: 14 });
  if (kind === 'boot') return mergeGeos([taperTube([[0, -0.30, 0.008], [0, -0.52, 0.008], [0, -0.72, 0]], 0.104, t => 1.06 - 0.16 * t, { rad: 14, seg: 8 }), place(new THREE.TorusGeometry(0.108, 0.020, 8, 20), 0, -0.30, 0.008, Math.PI / 2), shoe(0.108, 0.10, 0.17, -0.736)]);
  if (kind === 'trainer') return shoe(0.122, 0.112, 0.185, -0.728);
  const sole = new THREE.CylinderGeometry(1, 1, 1, 24); // chunky sole
  return place(sole, 0, -0.762, -0.052, 0, 0, 0, 0.126, 0.036, 0.19);
});

const capeGeo = () => sharedGeo('g_cape', () => {
  const g = new THREE.PlaneGeometry(1, 1, 48, 10), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = 0.5 - p.getY(i);
    const a = u * 1.42, r = 0.255 + 0.46 * Math.pow(v, 1.15) + 0.045 * v * Math.cos(a * 8);
    p.setXYZ(i, -Math.sin(a) * r * 1.06, 1.49 - 1.42 * v, Math.cos(a) * r * 0.95 + 0.03 + 0.10 * v);
    uv.setXY(i, uv.getX(i) * 1.6, uv.getY(i));
  }
  g.computeVertexNormals();
  return g;
});

const heartGeo = () => sharedGeo('g_heart', () => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9); s.bezierCurveTo(-1.5, 0.1, -0.9, 1.1, 0, 0.45); s.bezierCurveTo(0.9, 1.1, 1.5, 0.1, 0, -0.9);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 10 });
  g.center();
  return g;
});

/**
 * Dress the body. Returns the arm rest angle, limb builders and any piece that moves on its own.
 * `accent` (the "pants" colour) becomes shoes, bows and trims on dresses and leggings under the hoodie.
 */
export function buildGarment(body, style) {
  const outfit = style.outfit || 'skirt', shirt = style.shirt || '#ff6ab5', accent = style.pants || '#6847b8';
  const cloth = clothMat(style.fabric, shirt);
  const skin = softMat(style.skin || '#ffe0c4', { roughness: 0.62, envMapIntensity: 0.25, emissive: tint(style.skin || '#ffe0c4', '#ff8f7a', 0.35), emissiveIntensity: 0.16 });
  const white = softMat(0xfff6f0, { roughness: 0.75 });
  const trim = softMat(accent, { roughness: 0.42 });
  const gold = goldMat();
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); body.add(m); return m; };
  const bow = (mat, x, y, z, s, ry = 0, tails = true) => { const m = add(bowGeo(tails), mat, x, y, z); m.scale.setScalar(s); m.rotation.y = ry; return m; };
  add(G.torso(), skin);
  let cape = null;
  let arms, legs, armOut;

  if (outfit === 'ballgown') {
    add(G.bodice(), cloth);
    add(G.gown(), cloth);
    add(G.overskirt(), clothMat(style.fabric, shirt, style.fabric && style.fabric !== 'satin' ? {} : { color: tint(shirt, '#ffffff', 0.34) }));
    const pet = white.clone(); pet.side = THREE.DoubleSide;
    add(G.petticoat(), pet);
    add(sharedGeo('g_gown_gold', () => mergeGeos([
      place(new THREE.TorusGeometry(0.250, 0.026, 8, 40), 0, 1.015, 0, Math.PI / 2, 0, 0, 1, 0.88, 1),
      ball(0.036, 0, 1.315, -0.245, 1, 1.3, 0.6),
    ])), gold);
    add(sharedGeo('g_necklace', () => {
      const pearls = [];
      for (let i = 0; i < 13; i++) { const a = ((i / 12) * 2 - 1) * 1.35; pearls.push(ball(0.017, Math.sin(a) * 0.145, 1.492 - 0.055 * Math.cos(a) * Math.cos(a), -Math.cos(a) * 0.150, 1, 1, 1, 7)); }
      return mergeGeos(pearls);
    }), white);
    bow(trim, 0, 1.03, 0.27, 1.15, Math.PI);
    arms = [['skin', skin], ['puff', cloth], ['puffCuff', gold]];
    legs = [['skin', skin], ['maryjane', trim]];
    armOut = 0.44;
  } else if (outfit === 'hoodie') {
    add(G.hoodie(), cloth);
    const rib = softMat(tint(shirt, '#2a1038', 0.16), { roughness: 0.8 });
    add(G.hoodieRib(), rib);
    add(sharedGeo('g_hood', () => {
      const h = new THREE.TorusGeometry(0.165, 0.082, 14, 30), p = h.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) * 1.35);
      h.computeVertexNormals();
      return place(h, 0, 1.545, 0.055, Math.PI / 2 - 0.35);
    }), cloth);
    add(sharedGeo('g_pocket', () => {
      const p = new THREE.LatheGeometry([[0.340, 0.835], [0.352, 0.87], [0.350, 0.98], [0.334, 1.015]].map(q => new THREE.Vector2(...q)), 18, Math.PI - 0.62, 1.24);
      return place(p, 0, 0, 0, 0, 0, 0, 1, 1, 0.885);
    }), rib);
    add(sharedGeo('g_strings', () => mergeGeos([-1, 1].flatMap(s => [
      taperTube([[s * 0.075, 1.50, -0.20], [s * 0.082, 1.40, -0.262], [s * 0.074, 1.28, -0.282]], 0.012, () => 1, { seg: 8, rad: 6 }), ball(0.020, s * 0.074, 1.27, -0.283, 1, 1.3, 1, 8)]))), white);
    const heart = add(heartGeo(), white, 0, 1.13, -0.292); heart.scale.setScalar(0.062); heart.rotation.x = 0.06;
    arms = [['skin', skin], ['baggy', cloth], ['hoodieCuff', rib]];
    legs = [['legging', trim], ['trainer', white], ['sole', cloth]];
    armOut = 0.24;
  } else if (outfit === 'cape') {
    const dress = softMat(tint(accent, '#ffffff', 0.06), { roughness: 0.5 });
    add(G.topFull(), dress);
    add(G.skirt(), dress);
    cape = new THREE.Group(); body.add(cape);
    const outer = clothMat(style.fabric, shirt, { side: THREE.BackSide });
    const lining = softMat(tint(shirt, '#ffd9a0', 0.55), { side: THREE.FrontSide, roughness: 0.6 });
    cape.position.set(0, 1.49, 0.10); // hinged at the shoulders
    cape.add(new THREE.Mesh(capeGeo(), outer), new THREE.Mesh(capeGeo(), lining));
    cape.children.forEach(m => m.position.set(0, -1.49, -0.10));
    const fur = new THREE.Mesh(sharedGeo('g_fur', () => {
      const puffs = [];
      for (let i = 0; i < 15; i++) { const a = ((i / 14) * 2 - 1) * 2.75; puffs.push(ball(0.072 + 0.008 * (i % 2), Math.sin(a) * 0.200, 1.515 - 0.03 * (1 - Math.cos(a)), Math.cos(a) * 0.170 + 0.012, 1, 0.92, 1, 10)); }
      return mergeGeos(puffs);
    }), softMat(0xfff8f2, { roughness: 1 }));
    body.add(fur);
    add(sharedGeo('g_cape_gold', () => mergeGeos([
      ball(0.044, 0, 1.445, -0.232, 1, 1.15, 0.6),
      place(new THREE.TorusGeometry(0.250, 0.024, 8, 40), 0, 1.0, 0, Math.PI / 2, 0, 0, 1, 0.88, 1),
      place(new THREE.TorusGeometry(0.555, 0.014, 6, 60), 0, 0.612, 0, Math.PI / 2),
    ])), gold);
    arms = [['skin', skin], ['long', dress], ['longCuff', gold]];
    legs = [['skin', skin], ['boot', softMat(tint(accent, '#1a0c26', 0.35), { roughness: 0.4 })]];
    armOut = 0.36;
  } else {
    add(G.topFull(), cloth);
    add(G.skirt(), cloth);
    const fr = white.clone(); fr.side = THREE.DoubleSide;
    add(G.frill(), fr);
    // Peter Pan collar
    add(sharedGeo('g_collar', () => mergeGeos([-1, 1].map(s => place(new THREE.SphereGeometry(0.115, 16, 10), s * 0.088, 1.508, -0.112, 0.62, 0, s * 0.30, 1, 0.26, 0.92)))), white);
    bow(trim, 0, 1.455, -0.232, 0.42, 0);
    add(sharedGeo('g_belt', () => place(new THREE.TorusGeometry(0.250, 0.024, 8, 40), 0, 0.99, 0, Math.PI / 2, 0, 0, 1, 0.90, 1)), white);
    bow(trim, 0, 1.0, 0.255, 0.9, Math.PI);
    arms = [['skin', skin], ['puff', cloth], ['puffCuff', white]];
    legs = [['skin', skin], ['sock', white], ['maryjane', trim]];
    armOut = 0.36;
  }

  const limb = (parts, make, x, y) => side => {
    const p = new THREE.Group();
    for (const [kind, mat] of parts) p.add(new THREE.Mesh(make(kind), mat));
    p.position.set(side * x, y, 0);
    body.add(p);
    return p;
  };
  const mkArm = limb(arms, armGeo, 0.268, 1.435), mkLeg = limb(legs, legGeo, 0.118, 0.78);
  const hem = outfit === 'ballgown' ? { r: 0.85, y: 0.012 } : null; // how far a tilted hem reaches, so poses can keep it off the floor
  return { skin, cape, armOut, hem, lArm: mkArm(-1), rArm: mkArm(1), lLeg: mkLeg(-1), rLeg: mkLeg(1) };
}
