// Moblox — "Maison Moblox": the Parisian boutique salon & velvet catwalk (scenery only; show logic lives in fashion.js)
// Room: x -14.5..14.5, z -15 (stage curtain) .. 18 (judges & windows), ceiling y 9. The catwalk runs towards +Z.
import * as THREE from './three.module.js';
import { makeRoundedBlockGeo, mergeGeos, place, taperTube, pleatedLathe } from './geom.js';
import { buildPetMesh } from './avatar.js';
import { buildWings, buildHat, clothMat, goldMat, softMat, bowGeo, sharedGeo, makeFabricCanvas } from './couture.js';

const TAU = Math.PI * 2;
export const ROOM = { hx: 14.5, back: -15, front: 18, h: 9 };
export const RUNWAY = { z0: -12.4, z1: 5.6, top: 0.32, halfW: 2.5 };
export const DAIS = { x: 0, z: 5.6 };

const C = {
  ivory: 0xf6e6d8, blush: 0xe8b4ae, rose: 0xc9486f, wine: 0x8e1f45, gold: '#c8923f', plum: '#5a1f3f',
};

/* -------- Painted textures -------- */
function canvasTex(w, h, draw, { rx = 0, ry = 0 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || rx); }
  return t;
}

const herringboneTex = () => canvasTex(512, 512, (g) => {
  // Plank = 128 x 32 px laid at right angles; the pattern tiles every 256 px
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
  const L = 128, W = 32;
  for (let d = -16; d < 32; d++) for (let k = -4; k < 8; k++) {
    const x = d * W + k * L * 2 - 256, y = d * W;
    for (const oy of [-512, 0, 512]) {
      plank(x, y + oy, L, W, d + k * 3);
      plank(x + L, y + oy - L + W, W, L, d * 2 + k + 5);
    }
  }
}, { rx: 7, ry: 8 });

const damaskTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#e6aca6'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255, 236, 226, 0.26)'; g.strokeStyle = 'rgba(255, 236, 226, 0.34)'; g.lineWidth = 3;
  const motif = (x, y) => {
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(x, y + 40); g.bezierCurveTo(x + s * 46, y + 18, x + s * 34, y - 22, x + s * 6, y - 8); g.bezierCurveTo(x + s * 26, y - 6, x + s * 22, y + 16, x, y + 40); g.fill();
      g.beginPath(); g.arc(x + s * 26, y - 22, 10, 0, TAU); g.stroke();
    }
    g.beginPath(); g.ellipse(x, y - 34, 9, 20, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(x, y + 52, 5, 9, 0, 0, TAU); g.fill();
  };
  motif(64, 64); motif(192, 192);
}, { rx: 15, ry: 4 });

const carpetTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = '#c23a68'; g.fillRect(0, 0, 512, 512);
  // Velvet nap
  for (let i = 0; i < 2600; i++) {
    const x = (i * 197) % 512, y = (i * 331) % 512;
    g.fillStyle = i % 2 ? 'rgba(255, 170, 200, 0.10)' : 'rgba(90, 0, 40, 0.10)';
    g.fillRect(x, y, 3, 7);
  }
  // Quilted diamonds with tiny gold studs
  g.strokeStyle = 'rgba(120, 12, 58, 0.30)'; g.lineWidth = 3;
  for (let k = -4; k < 8; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128 + 512, 512); g.moveTo(k * 128 + 512, 0); g.lineTo(k * 128, 512); g.stroke(); }
  g.fillStyle = '#ffd98a';
  for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) for (const o of [0, 64]) { g.beginPath(); g.arc(x * 128 + o, y * 128 + o, 4.5, 0, TAU); g.fill(); }
  // Ivory & gold borders
  for (const s of [0, 1]) {
    const X = v => (s ? 512 - v : v);
    g.fillStyle = '#f3dcc4'; g.fillRect(Math.min(X(0), X(40)), 0, 40, 512);
    g.fillStyle = '#d8a24c'; g.fillRect(Math.min(X(40), X(50)), 0, 10, 512); g.fillRect(Math.min(X(0), X(8)), 0, 8, 512);
  }
});

const discTex = (inner, mid) => canvasTex(512, 512, (g) => {
  const ring = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(256, 256, r, 0, TAU); g.fill(); };
  g.fillStyle = '#d8a24c'; g.fillRect(0, 0, 512, 512); ring(248, '#f3dcc4'); ring(216, '#d8a24c'); ring(207, mid); ring(120, inner);
  g.strokeStyle = '#ffdc98'; g.lineWidth = 4;
  g.beginPath();
  for (let i = 0; i <= 160; i++) { const a = (i / 160) * TAU, r = 164 + 26 * Math.cos(a * 8); g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); }
  g.stroke();
  g.beginPath(); g.arc(256, 256, 120, 0, TAU); g.stroke();
  g.fillStyle = '#ffdc98';
  g.beginPath(); for (let k = 0; k < 16; k++) { const r = k % 2 ? 28 : 92, a = (k * Math.PI) / 8; g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.fill();
});

const windowTex = () => canvasTex(512, 896, (g) => {
  // Paris at blue hour through tall French windows
  const sky = g.createLinearGradient(0, 0, 0, 896);
  sky.addColorStop(0, '#5d5aa8'); sky.addColorStop(0.35, '#a678bd'); sky.addColorStop(0.62, '#f3a3a8'); sky.addColorStop(0.82, '#ffd2a0'); sky.addColorStop(1, '#ffe2bd');
  g.fillStyle = sky; g.fillRect(0, 0, 512, 896);
  for (let i = 0; i < 34; i++) { g.fillStyle = `rgba(255,248,230,${0.4 + (i % 5) * 0.12})`; g.beginPath(); g.arc((i * 89) % 512, (i * 61) % 330, 1.4 + (i % 3) * 0.7, 0, TAU); g.fill(); }
  for (const [x, y, r] of [[110, 470, 90], [380, 420, 110], [250, 560, 120]]) {
    const cl = g.createRadialGradient(x, y, 5, x, y, r); cl.addColorStop(0, 'rgba(255,226,220,0.55)'); cl.addColorStop(1, 'rgba(255,226,220,0)');
    g.fillStyle = cl; g.beginPath(); g.ellipse(x, y, r, r * 0.35, 0, 0, TAU); g.fill();
  }
  // Eiffel Tower
  g.fillStyle = '#6b4a7e'; g.strokeStyle = '#6b4a7e';
  g.beginPath(); g.moveTo(256, 300); g.quadraticCurveTo(262, 560, 338, 776); g.lineTo(302, 776); g.quadraticCurveTo(256, 690, 210, 776); g.lineTo(174, 776); g.quadraticCurveTo(250, 560, 256, 300); g.fill();
  g.fillRect(222, 610, 68, 10); g.fillRect(238, 500, 36, 8); g.lineWidth = 4; g.beginPath(); g.moveTo(256, 266); g.lineTo(256, 310); g.stroke();
  g.fillStyle = '#ffe9a8'; for (let i = 0; i < 26; i++) { const t = i / 26; g.beginPath(); g.arc(256 + Math.sin(i * 2.4) * (4 + t * 40), 340 + t * 400, 2.4, 0, TAU); g.fill(); }
  // Mansard rooftops with lit windows
  for (let i = 0; i < 9; i++) {
    const x = i * 62 - 20, h = 70 + ((i * 37) % 60);
    g.fillStyle = i % 2 ? '#574071' : '#4a3563';
    g.beginPath(); g.moveTo(x, 896); g.lineTo(x, 896 - h); g.lineTo(x + 9, 896 - h - 26); g.lineTo(x + 58, 896 - h - 26); g.lineTo(x + 67, 896 - h); g.lineTo(x + 67, 896); g.fill();
    g.fillStyle = '#ffd98c'; for (let k = 0; k < 6; k++) if ((i + k) % 3) g.fillRect(x + 12 + (k % 2) * 26, 896 - h + 14 + Math.floor(k / 2) * 30, 11, 16);
  }
});

const mirrorTex = () => canvasTex(256, 384, (g) => {
  const b = g.createLinearGradient(0, 0, 256, 384);
  b.addColorStop(0, '#fbe9ee'); b.addColorStop(0.5, '#dcb9cb'); b.addColorStop(1, '#f3d6d2');
  g.fillStyle = b; g.fillRect(0, 0, 256, 384);
  g.fillStyle = 'rgba(255,255,255,0.42)';
  for (const [x, w] of [[30, 34], [92, 12], [178, 48]]) { g.beginPath(); g.moveTo(x, 384); g.lineTo(x + w, 384); g.lineTo(x + w + 110, 0); g.lineTo(x + 110, 0); g.fill(); }
});

const SERIF = '"Didot", "Bodoni 72", "Bodoni MT", Georgia, serif';
const plaqueTex = (title, big = false) => canvasTex(big ? 1024 : 512, big ? 200 : 112, (g, w, h) => {
  const b = g.createLinearGradient(0, 0, 0, h);
  b.addColorStop(0, '#fff6ea'); b.addColorStop(1, '#f7dfd0');
  g.fillStyle = '#c8923f'; g.fillRect(0, 0, w, h);
  g.fillStyle = b; g.fillRect(8, 8, w - 16, h - 16);
  g.strokeStyle = '#d8a95c'; g.lineWidth = 2.5; g.strokeRect(16, 16, w - 32, h - 32);
  g.fillStyle = C.plum; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${big ? 'italic 700 108px' : 'italic 700 50px'} ${SERIF}`;
  g.fillText(title, w / 2, h / 2 + (big ? 4 : 2), w - 60);
});

const glowTex = () => canvasTex(64, 64, (g) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});

/** Warm studio reflections: rose walls, a big overhead softbox and honey floor bounce. Makes gold look like gold. */
export function buildSalonEnv(renderer) {
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene();
  const mk = (geo, r, g, b, x = 0, y = 0, z = 0, side = THREE.FrontSide) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side }));
    m.material.color.setRGB(r, g, b); m.position.set(x, y, z); s.add(m); return m;
  };
  mk(new THREE.SphereGeometry(20, 20, 14), 0.44, 0.30, 0.28, 0, 0, 0, THREE.BackSide);
  mk(new THREE.BoxGeometry(12, 0.5, 6), 5.2, 4.4, 3.5, 0, 12, 3);
  mk(new THREE.BoxGeometry(0.5, 9, 5), 3.0, 2.2, 1.9, -13, 3, 4);
  mk(new THREE.BoxGeometry(0.5, 9, 3), 2.4, 1.5, 1.8, 13, 3, -4);
  mk(new THREE.BoxGeometry(24, 0.5, 24), 0.55, 0.32, 0.20, 0, -9, 0);
  const tex = pm.fromScene(s, 0.035).texture;
  pm.dispose();
  return tex;
}

/* -------- The salon -------- */
export function buildSalon(root) {
  const { hx, back, front, h } = ROOM, len = front - back, midZ = (front + back) / 2;
  const gold = goldMat();
  const ivory = softMat(C.ivory, { roughness: 0.7 });
  const cream = softMat(0xfff3e6, { roughness: 0.6 });
  const velvet = softMat(0xcf4078, { roughness: 0.9, side: THREE.DoubleSide, vertexColors: true });
  const roseVelvet = softMat(0xe0708f, { roughness: 0.92 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffedc4 });
  const anim = { sway: [], rings: [], pets: [], chandelier: null };
  const colliders = []; // [x, z, r]
  const glow = []; // [x, y, z]

  const mesh = (geo, mat, x = 0, y = 0, z = 0, parent = root, cast = false) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  };
  const inst = (geo, mat, list, parent = root) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    list.forEach(([x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0], i) => {
      q.setFromEuler(e.set(rx, ry, rz));
      m.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz)));
    });
    m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m;
  };
  const box = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 12, 9);
  const goldBoxes = [], ivoryBoxes = [], bulbs = [], goldBalls = [];
  const light = (x, y, z, r = 0.075) => { bulbs.push([x, y, z, r]); glow.push([x, y, z]); };
  /** Gilt picture-frame moulding on a wall. axis 'x' = back/front wall, 'z' = side wall */
  const moulding = (axis, at, u, y, w, ht, t = 0.07) => {
    for (const s of [-1, 1]) {
      const hv = [[u, y + (s * ht) / 2, w + t, t], [u + (s * w) / 2, y, t, ht]];
      for (const [uu, yy, ww, hh] of hv) goldBoxes.push(axis === 'x' ? [uu, yy, at, ww, hh, 0.05] : [at, yy, uu, 0.05, hh, ww]);
    }
  };

  /* Shell */
  const floorMat = new THREE.MeshStandardMaterial({ map: herringboneTex(), roughness: 0.6, metalness: 0, envMapIntensity: 0.34 });
  mesh(new THREE.PlaneGeometry(hx * 2, len).rotateX(-Math.PI / 2), floorMat, 0, 0.0, midZ);
  mesh(new THREE.PlaneGeometry(hx * 2, len).rotateX(Math.PI / 2), softMat(0xfaead9, { roughness: 0.9 }), 0, h, midZ);
  const paper = new THREE.MeshStandardMaterial({ map: damaskTex(), roughness: 0.85, envMapIntensity: 0.35 });
  mesh(new THREE.PlaneGeometry(len, h), paper, -hx, h / 2, midZ).rotation.y = Math.PI / 2;
  mesh(new THREE.PlaneGeometry(len, h), paper, hx, h / 2, midZ).rotation.y = -Math.PI / 2;
  mesh(new THREE.PlaneGeometry(hx * 2, h), paper, 0, h / 2, back);
  mesh(new THREE.PlaneGeometry(hx * 2, h), paper, 0, h / 2, front).rotation.y = Math.PI;

  // Wainscot, dado rail, skirting & cornice all the way round
  for (const s of [-1, 1]) {
    ivoryBoxes.push([s * (hx - 0.05), 1.2, midZ, 0.14, 2.4, len], [s * (hx - 0.12), 0.2, midZ, 0.24, 0.4, len], [s * (hx - 0.15), h - 0.3, midZ, 0.3, 0.6, len], [s * (hx - 0.3), h - 0.12, midZ, 0.6, 0.24, len]);
    goldBoxes.push([s * (hx - 0.13), 2.44, midZ, 0.14, 0.10, len], [s * (hx - 0.28), h - 0.62, midZ, 0.08, 0.08, len]);
    for (const z of [back, front]) { const d = z === back ? 1 : -1; if (s > 0) {
      ivoryBoxes.push([0, 1.2, z + d * 0.05, hx * 2, 2.4, 0.14], [0, 0.2, z + d * 0.12, hx * 2, 0.4, 0.24], [0, h - 0.3, z + d * 0.15, hx * 2, 0.6, 0.3]);
      goldBoxes.push([0, 2.44, z + d * 0.13, hx * 2, 0.10, 0.14], [0, h - 0.62, z + d * 0.28, hx * 2, 0.08, 0.08]);
    } }
    // Pilasters with gilt capitals & candle sconces
    for (const z of [-12, -4, 4, 12]) {
      ivoryBoxes.push([s * (hx - 0.18), h / 2, z, 0.36, h, 0.9]);
      goldBoxes.push([s * (hx - 0.2), 7.7, z, 0.5, 0.22, 1.1], [s * (hx - 0.2), 0.45, z, 0.46, 0.14, 1.04], [s * (hx - 0.42), 4.5, z, 0.1, 0.7, 0.12]);
      for (const dz of [-0.28, 0.28]) { goldBalls.push([s * (hx - 0.66), 4.62, z + dz, 0.09]); ivoryBoxes.push([s * (hx - 0.66), 4.82, z + dz, 0.09, 0.32, 0.09]); light(s * (hx - 0.66), 5.06, z + dz, 0.085); }
    }
    // Panel mouldings, lower & upper
    for (const [z, w] of [[-13.5, 2], [-8, 6.6], [0, 6.6], [8, 6.6], [15, 4.6]]) {
      if (w > 5) for (const k of [-1, 0, 1]) moulding('z', s * (hx - 0.13), z + (k * w) / 3.05, 1.3, w / 3.5, 1.5, 0.05);
      else moulding('z', s * (hx - 0.13), z, 1.3, w * 0.8, 1.5, 0.05);
      if (z !== 8) moulding('z', s * (hx - 0.03), z, 5.05, w * 0.92, 4.3);
    }
  }
  for (const s of [-1, 1]) for (const z of [back, front]) {
    const d = z === back ? 1 : -1;
    if (z === back) moulding('x', z + d * 0.03, s * 11.1, 5.05, 4.6, 4.3);
    for (const x of [9.6, 11.1, 12.6]) moulding('x', z + d * 0.14, s * x, 1.3, 1.2, 1.5, 0.05);
  }

  /* French windows on Paris at dusk */
  const winMat = new THREE.MeshBasicMaterial({ map: windowTex(), color: 0xe9e2ea });
  const archWin = () => sharedGeo('salon_window', () => {
    const w = 1.6, y0 = -2.7, y1 = 1.4, s = new THREE.Shape();
    s.moveTo(-w, y0); s.lineTo(w, y0); s.lineTo(w, y1); s.absarc(0, y1, w, 0, Math.PI, false); s.lineTo(-w, y0);
    const g = new THREE.ShapeGeometry(s, 24), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w) / (2 * w), (p.getY(i) - y0) / (y1 + w - y0));
    return g;
  });
  const winFrame = () => sharedGeo('salon_window_frame', () => {
    const b = (x, y, w, hh, d = 0.12) => place(new THREE.BoxGeometry(1, 1, 1), x, y, 0.05, 0, 0, 0, w, hh, d);
    return mergeGeos([b(-1.66, -0.65, 0.16, 4.2, 0.2), b(1.66, -0.65, 0.16, 4.2, 0.2), b(0, -2.76, 3.7, 0.18, 0.4), b(0, -0.65, 0.08, 4.1), b(0, 1.4, 3.3, 0.09), b(0, -0.7, 3.2, 0.05), b(-0.8, -0.65, 0.04, 4.1), b(0.8, -0.65, 0.04, 4.1),
      place(new THREE.TorusGeometry(1.66, 0.09, 8, 30, Math.PI), 0, 1.4, 0.06),
      ...[0.25, 0.5, 0.75].map(k => place(new THREE.BoxGeometry(1, 1, 1), Math.cos(k * Math.PI) * 0.8, 1.4 + Math.sin(k * Math.PI) * 0.8, 0.05, 0, 0, k * Math.PI, 1.6, 0.04, 0.08))]);
  });
  const drape = (w, ht, folds, edge = null, depth = 0.14) => {
    const g = new THREE.PlaneGeometry(1, 1, folds * 8, 18), p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), width = edge ? edge(v) : w, f = Math.sin(u * folds * TAU), pinch = width / w;
      p.setXYZ(i, u * width, -v * ht, f * depth * (0.6 + 0.4 * pinch));
      col.fill(0.62 + 0.38 * (0.5 + 0.5 * f), i * 3, i * 3 + 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    return g;
  };
  // Tied-back side curtain: full at the rail, gathered at the tie, then flaring out
  const tied = (full, tie, vt) => v => (v < vt ? full - (full - tie) * Math.pow(v / vt, 2.1) : tie + (full * 0.62 - tie) * Math.pow((v - vt) / (1 - vt), 0.7));
  const winDrape = drape(1.35, 5.6, 4, tied(1.35, 0.42, 0.62), 0.09);
  const window3 = (x, y, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; root.add(g);
    g.add(new THREE.Mesh(archWin(), winMat)); mesh(winFrame(), gold, 0, 0, 0, g);
    for (const s of [-1, 1]) { const d = mesh(winDrape, velvet, s * 2.15, 3.15, 0.24, g); d.scale.x = -s; mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 16), gold, s * 1.95, -0.32, 0.26, g).rotation.x = Math.PI / 2; }
    mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.9, 10).rotateZ(Math.PI / 2), gold, 0, 3.2, 0.26, g);
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.12, 12, 10), gold, s * 2.5, 3.2, 0.26, g);
  };
  window3(-hx + 0.1, 4.95, 8, Math.PI / 2); window3(hx - 0.1, 4.95, 8, -Math.PI / 2);
  for (const x of [-8.2, 0, 8.2]) window3(x, 4.95, front - 0.1, Math.PI);

  /* Stage: proscenium, velvet curtains, swagged valance */
  const glowBack = canvasTex(1024, 584, (g) => {
    const r = g.createRadialGradient(512, 360, 20, 512, 360, 420);
    r.addColorStop(0, '#ffd9ae'); r.addColorStop(0.35, '#f08aa2'); r.addColorStop(1, '#7c1c46');
    g.fillStyle = r; g.fillRect(0, 0, 1024, 584);
    // Strings of warm fairy lights hanging behind the curtain
    for (let i = 0; i < 17; i++) for (let k = 0; k < 9; k++) {
      const x = 224 + i * 36, y = 24 + k * 64 + (i % 2) * 32, b = g.createRadialGradient(x, y, 0, x, y, 13);
      b.addColorStop(0, 'rgba(255,250,226,1)'); b.addColorStop(0.24, 'rgba(255,236,186,0.95)'); b.addColorStop(0.32, 'rgba(255,214,150,0.38)'); b.addColorStop(1, 'rgba(255,200,140,0)');
      g.fillStyle = b; g.fillRect(x - 13, y - 13, 26, 26);
    }
  });
  mesh(new THREE.PlaneGeometry(13, 7.4), new THREE.MeshBasicMaterial({ map: glowBack, color: 0xf0dede }), 0, 3.7, back + 0.2);
  const stageDrape = drape(6.5, 7.3, 11, tied(6.5, 3.1, 0.60), 0.2);
  for (const s of [-1, 1]) {
    const d = mesh(stageDrape, velvet, s * 6.5, 7.3, back + 0.85); d.scale.x = -s; anim.sway.push(d);
    mesh(new THREE.TorusGeometry(0.42, 0.075, 8, 18).rotateX(Math.PI / 2), gold, s * 4.95, 2.95, back + 0.9).scale.set(3.4, 1, 0.8);
  }
  const swag = (() => {
    const g = new THREE.PlaneGeometry(1, 1, 24, 14), p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2, v = 0.5 - p.getY(i), sag = 1 - u * u, f = Math.sin(v * 4.5 * TAU);
      p.setXYZ(i, u * 1.42, -v * (0.42 + 1.15 * sag), 0.16 * sag * Math.sin(v * Math.PI) + f * 0.05 * (0.4 + sag));
      col.fill(0.66 + 0.34 * (0.5 + 0.5 * f), i * 3, i * 3 + 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  })();
  for (let i = -2; i <= 2; i++) {
    mesh(swag, velvet, i * 2.6, 7.35, back + 1.2);
    for (let k = -12; k <= 12; k++) { const u = k / 12; goldBalls.push([i * 2.6 + u * 1.42, 7.35 - (0.42 + 1.15 * (1 - u * u)) - 0.05, back + 1.24, 0.048, 0.085, 0.048]); }
  }
  for (const s of [-1, 1]) {
    mesh(sharedGeo('salon_column', () => pleatedLathe([[0.46, 0.5], [0.44, 3.6], [0.40, 7.0]], { folds: 14, amp: () => 0.045, seg: 112 })), ivory, s * 6.95, 0, back + 1.15);
    ivoryBoxes.push([s * 6.95, 0.25, back + 1.15, 1.25, 0.5, 1.25]);
    goldBoxes.push([s * 6.95, 0.54, back + 1.15, 1.12, 0.1, 1.12], [s * 6.95, 7.12, back + 1.15, 1.25, 0.3, 1.25]);
    for (let y = 0.95; y < 6.9; y += 0.62) light(s * 6.95, y, back + 1.68, 0.085);
  }
  ivoryBoxes.push([0, 7.85, back + 1.1, 15.6, 1.2, 1.3]);
  goldBoxes.push([0, 7.28, back + 1.12, 15.8, 0.12, 1.42], [0, 8.42, back + 1.12, 15.8, 0.12, 1.42]);
  for (let x = -7.4; x <= 7.41; x += 0.74) if (Math.abs(x) > 2.75) light(x, 7.85, back + 1.8, 0.085);
  const sign = mesh(new THREE.PlaneGeometry(4.7, 0.92), new THREE.MeshBasicMaterial({ map: plaqueTex('Maison Moblox', true), color: 0xf2e6dc, transparent: true }), 0, 7.85, back + 1.78);

  /* Catwalk */
  const cTex = carpetTex(); cTex.wrapS = cTex.wrapT = THREE.RepeatWrapping; cTex.repeat.set(1, 4);
  const cMat = new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.88, envMapIntensity: 0.3 });
  const rl = RUNWAY.z1 - RUNWAY.z0, rz = (RUNWAY.z0 + RUNWAY.z1) / 2, rw = RUNWAY.halfW * 2;
  goldBoxes.push([0, 0.15, rz, rw + 0.16, 0.30, rl]);
  mesh(new THREE.PlaneGeometry(rw, rl).rotateX(-Math.PI / 2), cMat, 0, RUNWAY.top - 0.004, rz);
  mesh(new THREE.CylinderGeometry(3.45, 3.55, 0.30, 64), gold, DAIS.x, 0.15, DAIS.z);
  mesh(new THREE.CircleGeometry(3.4, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: discTex('#d0587f', '#c23a68'), roughness: 0.85, envMapIntensity: 0.3 }), DAIS.x, RUNWAY.top + 0.002, DAIS.z);
  for (let z = RUNWAY.z0 + 0.6; z < 2.6; z += 0.72) for (const s of [-1, 1]) light(s * (RUNWAY.halfW + 0.13), 0.2, z, 0.06);
  for (let i = 0; i < 26; i++) { const a = -0.95 + (i / 25) * (Math.PI + 1.9); light(Math.cos(a) * 3.6, 0.2, DAIS.z + Math.sin(a) * 3.6, 0.06); }

  /* Plaques above each station */
  const sideGroup = (s, z, turn = 0.10) => { const g = new THREE.Group(); g.position.set(s * 12.4, 0, z); g.rotation.y = -s * (Math.PI / 2 - turn); root.add(g); return g; };
  const plaque = (s, z, text) => {
    const m = mesh(new THREE.PlaneGeometry(2.7, 0.59), new THREE.MeshBasicMaterial({ map: plaqueTex(text), color: 0xeaded4 }), s * (hx - 0.12), 5.6, z);
    m.rotation.y = -s * Math.PI / 2;
  };
  const shadowed = g => g.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });

  /* 1 · Gown rail */
  {
    const g = sideGroup(-1, -8); plaque(-1, -8, 'Gowns & Fabrics');
    const post = [];
    for (const s of [-1, 1]) {
      post.push(place(new THREE.CylinderGeometry(0.055, 0.055, 3.1, 14), s * 1.95, 1.6, 0), place(new THREE.SphereGeometry(0.12, 14, 12), s * 1.95, 3.24, 0),
        place(new THREE.CapsuleGeometry(0.06, 1.0, 6, 10), s * 1.95, 0.09, 0, Math.PI / 2), place(new THREE.TorusGeometry(0.20, 0.03, 8, 18), s * 1.72, 2.9, 0));
    }
    post.push(place(new THREE.CylinderGeometry(0.05, 0.05, 3.95, 12), 0, 3.08, 0, 0, 0, Math.PI / 2), place(new THREE.BoxGeometry(3.9, 0.06, 0.8), 0, 0.42, 0));
    mesh(mergeGeos(post), gold, 0, 0, 0, g);
    const gown = sharedGeo('salon_gown', () => pleatedLathe([[0.40, 0], [0.37, 0.25], [0.28, 0.72], [0.17, 1.05], [0.135, 1.18], [0.17, 1.38], [0.18, 1.56]], { folds: 10, amp: t => 0.09 * Math.max(0, 1 - t * 1.5), seg: 90, hem: 0.05, flatZ: 0.72 }));
    const hanger = sharedGeo('salon_hanger', () => mergeGeos([
      taperTube([[-0.22, 1.62, 0], [-0.10, 1.70, 0], [0, 1.75, 0], [0.10, 1.70, 0], [0.22, 1.62, 0]], 0.022, () => 1, { seg: 14, rad: 7 }),
      place(new THREE.TorusGeometry(0.055, 0.014, 6, 14, Math.PI * 1.5), 0, 1.86, 0, 0, Math.PI / 2, -0.6), place(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), 0, 1.78, 0)]));
    [['floral', '#ff7fb4'], ['galaxy', '#5e60ce'], ['brocade', '#1ea99a'], ['satin', '#f5b942'], ['rainbow', '#ffffff'], ['sequins', '#e8446f']].forEach(([f, col], i) => {
      const x = -1.42 + i * 0.57, d = new THREE.Group(); d.position.set(x, 1.13, 0); d.rotation.y = 0.55 + (i % 2) * 0.22; g.add(d);
      mesh(gown, clothMat(f, col), 0, 0, 0, d); mesh(hanger, gold, 0, 0, 0, d);
      const b = mesh(bowGeo(false), cream, 0, 1.18, -0.13, d); b.scale.setScalar(0.42);
      anim.sway.push(d); d.userData.base = d.rotation.z;
    });
    // Hat boxes & slippers on the shelf
    const hatBox = (x, y, z, r, hh, col) => {
      mesh(new THREE.CylinderGeometry(r, r, hh, 28), softMat(col, { roughness: 0.7 }), x, y + hh / 2, z, g);
      mesh(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.09, 28), cream, x, y + hh, z, g);
      const b = mesh(bowGeo(true), softMat(0xc9486f), x, y + hh + 0.12, z, g); b.scale.setScalar(r * 1.25); b.rotation.x = -0.9;
    };
    hatBox(-1.2, 0.45, 0, 0.36, 0.36, 0xf3b6c4); hatBox(1.25, 0.45, 0, 0.34, 0.30, 0xbfe0d2); hatBox(2.75, 0, 0.35, 0.46, 0.46, 0xe98aa6); hatBox(2.75, 0.55, 0.35, 0.33, 0.30, 0xf6dba6);
    shadowed(g); colliders.push([-12.4, -8, 1.5], [-12.4, -6.3, 1.0], [-12.4, -9.7, 1.0]);
  }

  /* 2 · Hollywood vanity */
  {
    const g = sideGroup(1, -8); plaque(1, -8, 'Hair & Crowns');
    mesh(makeRoundedBlockGeo(3.4, 0.16, 1.15, 0.2), cream, 0, 1.24, 0, g);
    for (const s of [-1, 1]) { mesh(makeRoundedBlockGeo(0.95, 1.0, 0.98, 0.12), softMat(0xf4c3c8, { roughness: 0.6 }), s * 1.12, 0.66, 0, g); for (const y of [0.42, 0.72, 1.0]) { mesh(new THREE.BoxGeometry(0.78, 0.25, 0.04), cream, s * 1.12, y - 0.06, 0.5, g); mesh(new THREE.SphereGeometry(0.045, 10, 8), gold, s * 1.12, y - 0.06, 0.55, g); } }
    const legs = []; for (const x of [-1.5, -0.75, 0.75, 1.5]) for (const z of [-0.4, 0.4]) legs.push(place(new THREE.CylinderGeometry(0.05, 0.03, 0.2, 8), x, 0.1, z)); mesh(mergeGeos(legs), gold, 0, 0, 0, g);
    const arch = (w, hh, r) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, hh); s.absarc(0, hh, r, 0, Math.PI, false); s.lineTo(-w, 0); return s; };
    mesh(new THREE.ExtrudeGeometry(arch(1.28, 1.35, 1.28), { depth: 0.12, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 28 }), gold, 0, 1.32, -0.42, g);
    const glass = new THREE.ShapeGeometry(arch(1.02, 1.30, 1.02), 28), gp = glass.attributes.position;
    for (let i = 0; i < gp.count; i++) glass.attributes.uv.setXY(i, (gp.getX(i) + 1.02) / 2.04, gp.getY(i) / 2.32);
    mesh(glass, new THREE.MeshBasicMaterial({ map: mirrorTex(), color: 0xe4d8dc }), 0, 1.44, -0.24, g);
    const rim = [];
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) rim.push([s * 1.15, 1.62 + i * 0.36]);
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; rim.push([Math.cos(a) * 1.15, 2.72 + Math.sin(a) * 1.15]); }
    g.updateMatrixWorld(true);
    for (const [x, y] of rim) { const w = g.localToWorld(new THREE.Vector3(x, y, -0.18)); light(w.x, w.y, w.z, 0.085); }
    // Perfume, brush, flowers, and a crown on show
    const bottle = (x, z, col, s) => { mesh(new THREE.SphereGeometry(0.13 * s, 16, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.12, metalness: 0.1, envMapIntensity: 1.2 }), x, 1.43, z, g); mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.1, 10), gold, x, 1.45 + 0.13 * s, z, g); mesh(new THREE.SphereGeometry(0.05, 10, 8), gold, x, 1.54 + 0.13 * s, z, g); };
    bottle(-1.25, 0.1, 0xf08aa8, 1); bottle(-0.98, 0.28, 0x9b7be0, 0.8); bottle(-1.42, 0.34, 0x7ccfc4, 0.75);
    mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.32, 18), cream, 1.35, 1.48, 0.05, g);
    const bloom = buildHat('flowers'); bloom.scale.set(0.62, 0.62, 0.62); bloom.position.set(1.35, 1.58, 0.05); g.add(bloom);
    mesh(new THREE.SphereGeometry(0.2, 14, 10), softMat(0x5f9d68, { roughness: 0.9 }), 1.35, 1.68, 0.05, g);
    mesh(makeRoundedBlockGeo(0.56, 0.16, 0.56, 0.2), roseVelvet, 0.42, 1.4, 0.2, g);
    const crown = buildHat('crown'); crown.position.set(0.42, 1.5, 0.2); crown.rotation.set(0, 0, 0.08); g.add(crown);
    mesh(pleatedLathe([[0.40, 0], [0.44, 0.10], [0.42, 0.42]], { folds: 22, amp: () => 0.03, seg: 132 }), roseVelvet, 0, 0.12, 1.35, g);
    mesh(new THREE.SphereGeometry(0.46, 24, 14), roseVelvet, 0, 0.58, 1.35, g).scale.y = 0.34;
    shadowed(g); colliders.push([12.4, -8, 1.5], [12.4, -6.9, 1.0], [12.4, -9.1, 1.0], [11.1, -8, 0.6]);
  }

  /* 3 · Wing atelier */
  {
    const g = sideGroup(-1, 0); plaque(-1, 0, 'Wings');
    const bust = sharedGeo('salon_bust', () => pleatedLathe([[0.20, 0], [0.25, 0.14], [0.205, 0.36], [0.27, 0.66], [0.25, 0.84], [0.12, 0.97], [0.085, 1.06], [0.07, 1.12]], { seg: 36, flatZ: 0.8 }));
    const stand = sharedGeo('salon_stand', () => mergeGeos([place(new THREE.CylinderGeometry(0.045, 0.045, 1.3, 12), 0, 0.68, 0), place(new THREE.CylinderGeometry(0.42, 0.46, 0.07, 30), 0, 0.05, 0), place(new THREE.SphereGeometry(0.08, 12, 10), 0, 2.47, 0), place(new THREE.TorusGeometry(0.17, 0.03, 8, 20), 0, 1.33, 0, Math.PI / 2)]));
    [['butterfly', -1.55, 0, C.ivory, 1], ['angel', 1.55, 0, 0xf2b8c4, 1]].forEach(([w, x, z, col, k]) => {
      const m = new THREE.Group(); m.position.set(x, 0, z); m.scale.setScalar(k); g.add(m);
      mesh(stand, gold, 0, 0, 0, m); mesh(bust, softMat(col, { roughness: 0.75 }), 0, 1.33, 0, m);
      const ws = buildWings(w); ws.l.position.set(-0.05, 2.02, -0.2); ws.r.position.set(0.05, 2.02, -0.2); ws.l.rotation.y = -0.22; ws.r.rotation.y = 0.22; ws.l.scale.setScalar(1.12); ws.r.scale.setScalar(1.12); m.add(ws.l, ws.r);
      anim.rings.push({ wings: ws });
    });
    // Tiered display with a halo, cat ears & feathers
    [[0.62, 0.5, 0.52], [0.44, 1.0, 0.5], [0.28, 1.45, 0.42]].forEach(([r, y, hh]) => mesh(new THREE.CylinderGeometry(r, r + 0.03, hh, 34), cream, 0, y - hh / 2 + 0.02, 0.15, g));
    for (const [r, y] of [[0.64, 0.5], [0.46, 1.0], [0.30, 1.45]]) mesh(new THREE.TorusGeometry(r, 0.025, 8, 36).rotateX(Math.PI / 2), gold, 0, y, 0.15, g);
    const fw = buildWings('fairy'); fw.l.position.set(-0.03, 2.05, 0.15); fw.r.position.set(0.03, 2.05, 0.15); fw.l.scale.setScalar(0.62); fw.r.scale.setScalar(0.62); fw.l.rotation.y = -0.3; fw.r.rotation.y = 0.3; g.add(fw.l, fw.r); anim.rings.push({ wings: fw });
    mesh(new THREE.CapsuleGeometry(0.06, 0.42, 6, 12), gold, 0, 1.92, 0.15, g);
    shadowed(g); colliders.push([-12.4, 0, 1.3], [-12.4, 1.6, 0.9], [-12.4, -1.6, 0.9]);
  }

  /* 4 · Pet lounge */
  {
    const g = sideGroup(1, 0); plaque(1, 0, 'Pet Lounge');
    mesh(pleatedLathe([[1.40, 0], [1.52, 0.14], [1.48, 0.42], [1.36, 0.50]], { folds: 26, amp: () => 0.018, seg: 156 }), softMat(0xf0a5b8, { roughness: 0.95 }), 0, 0, 0, g);
    mesh(new THREE.TorusGeometry(1.24, 0.30, 16, 48).rotateX(Math.PI / 2), softMat(0xfff0e2, { roughness: 1 }), 0, 0.58, 0, g);
    mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.2, 40), roseVelvet, 0, 0.5, 0, g);
    const back2 = new THREE.Shape(); back2.moveTo(-1.5, 0); back2.lineTo(1.5, 0); back2.lineTo(1.5, 1.2); for (let i = 0; i <= 40; i++) { const u = 1 - i / 20; back2.lineTo(u * 1.5, 1.2 + 0.75 * Math.sqrt(1 - u * u) + 0.12 * Math.abs(Math.cos(u * 5 * Math.PI / 2))); } back2.lineTo(-1.5, 0);
    mesh(new THREE.ExtrudeGeometry(back2, { depth: 0.18, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3 }), softMat(0xe0708f, { roughness: 0.92 }), 0, 0.4, -1.42, g);
    const tufts = []; for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) tufts.push([(k + (r % 2) * 0.5) * 0.5, 1.15 + r * 0.42, -1.13, 0.045]); inst(sph, gold, tufts, g);
    for (const [id, x, y, z, k, ry] of [['capybara', -0.42, 1.0, 0.1, 1.35, 2.7], ['kitty', 0.52, 0.98, 0.25, 1.15, 3.4], ['axolotl', 0.10, 0.86, 0.72, 0.85, 3.0]]) {
      const p = buildPetMesh(id); p.position.set(x, y, z); p.scale.setScalar(k); p.rotation.y = ry; g.add(p); anim.pets.push({ p, y, ph: x * 5 });
    }
    // Heart cushion, toy ball & biscuit jar
    mesh(new THREE.SphereGeometry(0.24, 18, 14), softMat(0x7fcfc0), 1.75, 0.24, 0.75, g); mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 24), cream, 1.75, 0.24, 0.75, g);
    mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.5, 24), cream, -1.85, 0.25, 0.6, g); mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 26).rotateX(Math.PI / 2), gold, -1.85, 0.5, 0.6, g);
    for (let i = 0; i < 4; i++) mesh(new THREE.CapsuleGeometry(0.055, 0.22, 4, 8), softMat(i % 2 ? 0xe9b872 : 0xd8995a), -1.85 + (i - 1.5) * 0.1, 0.56, 0.6 + (i % 2) * 0.1, g).rotation.z = (i - 1.5) * 0.4;
    shadowed(g); colliders.push([12.4, 0, 1.7]);
  }

  /* Styling marks: rugs with a soft gold ring you step onto */
  const stations = [
    { id: 'style', x: -8.6, z: -8 }, { id: 'hair', x: 8.6, z: -8 }, { id: 'wings', x: -8.6, z: 0 }, { id: 'pet', x: 8.6, z: 0 },
  ];
  const rugMat = new THREE.MeshStandardMaterial({ map: discTex('#f7dcd6', '#e59aa8'), roughness: 0.95, envMapIntensity: 0.25 });
  for (const st of stations) {
    mesh(new THREE.CylinderGeometry(1.75, 1.78, 0.03, 48), rugMat, st.x, 0.017, st.z);
    st.ring = mesh(new THREE.TorusGeometry(1.86, 0.035, 8, 60).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffcf7a, transparent: true, opacity: 0.8 }), st.x, 0.06, st.z);
    st.yaw = st.x < 0 ? Math.PI / 2 - 0.30 : -Math.PI / 2 + 0.30; // camera looks from the catwalk towards the wall
    st.armed = true;
  }

  /* Pampered front row on velvet pouffes, plus the judges */
  const pouffe = sharedGeo('salon_pouffe', () => pleatedLathe([[0.46, 0], [0.55, 0.12], [0.55, 0.42], [0.42, 0.56], [0.02, 0.58]], { folds: 14, amp: t => 0.04 * (1 - t), seg: 112 }));
  const guests = [['corgi', -1, -3.4], ['boba', -1, -4.7], ['penguin', 1, -3.4], ['kitsune', 1, -4.7], ['ghost', -1, 2.4], ['dragon', 1, 2.4]];
  guests.forEach(([id, s, z], i) => {
    const x = s * 4.35; mesh(pouffe, i % 2 ? softMat(0xf2c4b8, { roughness: 0.95 }) : roseVelvet, x, 0, z, root, true);
    goldBalls.push([x, 0.04, z, 0.5, 0.05, 0.5]);
    const p = buildPetMesh(id); p.position.set(x, 0.90, z); p.scale.setScalar(1.25); p.rotation.y = s * 2.25; root.add(p); anim.pets.push({ p, y: 0.90, ph: i * 1.7, hop: true });
    colliders.push([x, z, 0.65]);
  });
  const deskZ = 14.9;
  mesh(makeRoundedBlockGeo(6.4, 1.05, 1.2, 0.4), ivory, 0, 0.55, deskZ, root, true); mesh(makeRoundedBlockGeo(6.7, 0.14, 1.5, 0.45), cream, 0, 1.13, deskZ, root, true);
  for (const x of [-2, 0, 2]) moulding('x', deskZ - 0.63, x, 0.55, 1.6, 0.66, 0.05);
  [['axolotl', -2, '10'], ['capybara', 0, '10'], ['unicorn', 2, '9']].forEach(([id, x, n], i) => {
    mesh(pouffe, roseVelvet, x, 0, deskZ + 1.35).scale.set(1.1, 1.6, 1.1);
    const p = buildPetMesh(id); p.position.set(x, 1.62, deskZ + 0.75); p.scale.setScalar(1.7); p.rotation.y = 0; root.add(p); anim.pets.push({ p, y: 1.62, ph: i * 2.1, hop: true });
    const card = canvasTex(128, 128, (g) => { g.fillStyle = '#c8923f'; g.beginPath(); g.arc(64, 64, 64, 0, TAU); g.fill(); g.fillStyle = '#fff6ea'; g.beginPath(); g.arc(64, 64, 55, 0, TAU); g.fill(); g.fillStyle = C.plum; g.font = `700 62px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 64, 68); });
    const m = mesh(new THREE.CircleGeometry(0.30, 30), new THREE.MeshBasicMaterial({ map: card, side: THREE.DoubleSide, color: 0xe8dcd2 }), x + 0.78, 1.72, deskZ - 0.25); m.rotation.y = Math.PI;
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), gold, x + 0.78, 1.35, deskZ - 0.23);
  });
  colliders.push([-2.4, deskZ, 1.3], [0, deskZ, 1.3], [2.4, deskZ, 1.3]);

  /* Rose trees */
  const leaf = [], rose = [], trunk = [], pot = [];
  const tree = (x, z, k = 1) => {
    trunk.push([x, 1.35 * k, z, 0.07 * k, 1.5 * k, 0.07 * k]); pot.push([x, 0, z, k]);
    for (const [y, r] of [[2.35, 0.72], [1.35, 0.42]]) {
      leaf.push([x, y * k, z, r * k]);
      for (let i = 0; i < (r > 0.5 ? 20 : 9); i++) { const t = Math.acos(1 - (2 * (i + 0.5)) / (r > 0.5 ? 20 : 9)), a = i * 2.4; rose.push([x + Math.sin(t) * Math.cos(a) * r * k * 0.98, y * k + Math.cos(t) * r * k * 0.98, z + Math.sin(t) * Math.sin(a) * r * k * 0.98, (0.115 + (i % 3) * 0.022) * k]); }
    }
    colliders.push([x, z, 0.8 * k]);
  };
  for (const s of [-1, 1]) { tree(s * 8.7, back + 1.6, 1.25); tree(s * 13.2, -4, 0.9); tree(s * 13.2, 4, 0.9); tree(s * 13.2, 12, 1.05); tree(s * 5.2, 16.6, 1.05); tree(s * 13.2, back + 1.7, 1.05); }
  inst(new THREE.IcosahedronGeometry(1, 2), softMat(0x5b9563, { roughness: 1, flatShading: true }), leaf).castShadow = true;
  const roseGeo = mergeGeos([[new THREE.SphereGeometry(1, 10, 8), '#ffffff'], [place(new THREE.SphereGeometry(0.62, 8, 6), 0, 0.42, 0.42), '#ffd9e4']], true);
  const roses = inst(roseGeo, softMat(0xffffff, { vertexColors: true, roughness: 0.8 }), rose), rc = new THREE.Color();
  rose.forEach((_, i) => roses.setColorAt(i, rc.set(['#e8507e', '#ff9fb8', '#fff0e8', '#f27a9c'][i % 4])));
  inst(new THREE.CylinderGeometry(1, 1, 1, 8), softMat(0x8a5a3c, { roughness: 1 }), trunk);
  const potGeo = pleatedLathe([[0.30, 0], [0.40, 0.18], [0.45, 0.48], [0.47, 0.60], [0.42, 0.62], [0.02, 0.60]], { folds: 14, amp: t => 0.03 * (1 - t), seg: 84 });
  inst(potGeo, cream, pot);
  pot.forEach(([x, , z, k]) => goldBalls.push([x, 0.60 * k, z, 0.48 * k, 0.035 * k, 0.48 * k]));

  /* Chandelier */
  const CH = { y: 7.3, z: 0.4 };
  const ch = new THREE.Group(); ch.position.set(0, CH.y, CH.z); root.add(ch); anim.chandelier = ch;
  const chGold = [place(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 8), 0, 1.0, 0), place(new THREE.SphereGeometry(0.22, 16, 12), 0, 0.15, 0), place(new THREE.SphereGeometry(0.15, 14, 10), 0, -0.55, 0), place(new THREE.TorusGeometry(1.55, 0.05, 8, 48), 0, -0.05, 0, Math.PI / 2), place(new THREE.TorusGeometry(0.85, 0.045, 8, 36), 0, 0.55, 0, Math.PI / 2)];
  const drops = [], candles = [], flames = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12, cx = Math.cos(a), cz = Math.sin(a);
    chGold.push(taperTube([[0, -0.4, 0], [cx * 0.7, -0.62, cz * 0.7], [cx * 1.3, -0.4, cz * 1.3], [cx * 1.55, -0.02, cz * 1.55]], 0.032, () => 1, { seg: 14, rad: 6 }));
    candles.push([cx * 1.55, 0.14, cz * 1.55, 0.055, 0.30, 0.055]); flames.push([cx * 1.55, 0.37, cz * 1.55, 0.075, 0.11, 0.075]); glow.push([cx * 1.55, CH.y + 0.37, CH.z + cz * 1.55]);
    if (i % 2) { flames.push([cx * 0.85, 0.80, cz * 0.85, 0.065, 0.10, 0.065]); candles.push([cx * 0.85, 0.66, cz * 0.85, 0.05, 0.2, 0.05]); glow.push([cx * 0.85, CH.y + 0.8, CH.z + cz * 0.85]); }
    for (let k = 0; k < 3; k++) { const t = k / 3, b = a + t * (TAU / 12); drops.push([Math.cos(b) * 1.55, -0.24 - 0.12 * Math.sin(t * Math.PI), Math.sin(b) * 1.55, 0.05, 0.10, 0.05]); }
    drops.push([cx * 0.85, 0.32, cz * 0.85, 0.055, 0.12, 0.055], [cx * 0.4, -0.72, cz * 0.4, 0.05, 0.11, 0.05]);
  }
  mesh(mergeGeos(chGold), gold, 0, 0, 0, ch); inst(new THREE.CylinderGeometry(1, 1, 1, 10), cream, candles, ch); inst(sph, bulbMat, flames, ch);
  inst(new THREE.OctahedronGeometry(1), new THREE.MeshStandardMaterial({ color: 0xffe9ee, roughness: 0.05, metalness: 0.1, emissive: 0xff9fc0, emissiveIntensity: 0.28, envMapIntensity: 1.6 }), drops, ch);

  /* Fairy-light garlands swagged across the ceiling */
  const wire = [];
  for (const [z, sag] of [[-9.5, 1.0], [-3.2, 0.9], [3.2, 1.0], [9.5, 1.1]]) for (const s of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, x = s * (0.6 + t * 13.4), y = 8.55 - 4 * sag * t * (1 - t) - 0.5 * t; pts.push([x, y, z + Math.sin(t * Math.PI) * s * 0.4]); if (i % 2 === 0 && i) light(...pts[i], 0.055); }
    wire.push(taperTube(pts, 0.014, () => 1, { seg: 24, rad: 4 }));
  }
  mesh(mergeGeos(wire), gold);

  inst(box, gold, goldBoxes); inst(box, ivory, ivoryBoxes); inst(sph, gold, goldBalls); inst(sph, bulbMat, bulbs);
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.Float32BufferAttribute(glow.flat(), 3));
  const softDot = glowTex();
  const halo = new THREE.Points(gGeo, new THREE.PointsMaterial({ map: softDot, color: 0xffb765, size: 0.62, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.frustumCulled = false; root.add(halo); anim.halo = halo;

  /* Theatrical light: warm pink key on the catwalk plus two boutique pools */
  const key = new THREE.SpotLight(0xffe0c8, 1.5, 0, 0.62, 0.85, 0); key.position.set(0, 8.6, 12); key.target.position.set(0, 0.6, 1.5); root.add(key, key.target);
  for (const s of [-1, 1]) { const p = new THREE.PointLight(0xffb99a, 26, 15, 1.7); p.position.set(s * 8.4, 5.2, -4); root.add(p); }
  // Gentle pool of light that follows whoever is modelling
  const pool = mesh(new THREE.CircleGeometry(2.3, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: softDot, color: 0xffc9a0, transparent: true, opacity: 0.30, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0.36, 0);
  // Paparazzi flashes
  const flashes = Array.from({ length: 5 }, () => { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); f.scale.setScalar(1.6); root.add(f); return f; });

  /** Everything that breathes: called every frame while the salon is visible. */
  function animate(dt, clock, { excited = false } = {}) {
    ch.rotation.y = clock * 0.08;
    halo.material.opacity = 0.44 + Math.sin(clock * 2.3) * 0.07;
    anim.sway.forEach((d, i) => { if (d.userData.base !== undefined) d.rotation.z = Math.sin(clock * 0.9 + i) * 0.018; });
    anim.rings.forEach((r, i) => { const f = Math.sin(clock * 1.3 + i * 2) * 0.10; r.wings.l.rotation.y = -0.24 - f; r.wings.r.rotation.y = 0.24 + f; });
    anim.pets.forEach(({ p, y, ph, hop }) => { p.position.y = y + (excited && hop ? Math.abs(Math.sin(clock * 6 + ph)) * 0.22 : Math.sin(clock * 1.8 + ph) * 0.018); p.rotation.z = Math.sin(clock * 1.4 + ph) * 0.04; });
    for (const st of stations) { const k = 1 + Math.sin(clock * 2.4 + st.z) * 0.02; st.ring.scale.set(k, 1, k); st.ring.material.opacity = 0.62 + Math.sin(clock * 2.4 + st.z) * 0.25; }
    for (const f of flashes) f.material.opacity = Math.max(0, f.material.opacity - dt * 5);
  }
  function flash() {
    const f = flashes[Math.floor(Math.random() * flashes.length)], s = Math.random() < 0.5 ? -1 : 1;
    f.position.set(s * (4 + Math.random() * 1.6), 1.2 + Math.random() * 1.4, -5 + Math.random() * 9); f.material.opacity = 0.9;
  }
  return { stations, colliders, pool, sign, animate, flash };
}
