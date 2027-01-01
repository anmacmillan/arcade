// Moblox — Beauty counter: makeup painted onto the face decal, nail polish on real fingertips, VIP jewels & Couture Glow.
import * as THREE from './three.module.js';
import { MAKEUP, NAILS, JEWELS } from './state.js';
import { mergeGeos, place, taperTube } from './geom.js';
import { sharedGeo, softMat, goldMat, tint, ball, bowGeo, FINGERS } from './couture.js';

const TAU = Math.PI * 2;

/* ================= Face ================= */
// 512x512 transparent kawaii decal (open + blinking), laid over the lit 3D head. `look` = MAKEUP entry, `lash` = LASHES id
function paintFace(blink, look, lash) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d'), lip = look.lip, big = lash === 'flutter';
  const star4 = (x, y, r, col) => {
    g.fillStyle = col; g.beginPath();
    for (let k = 0; k < 8; k++) { const q = k % 2 ? r * 0.28 : r, a = (k * Math.PI) / 4; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.fill();
  };
  const heart = (x, y, r, col) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(x, y + r);
    g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.45);
    g.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); g.fill();
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.translate(256, 262); g.scale(1.15, 1.15); g.translate(-256, -262);
  for (const s of [-1, 1]) {
    const cx = 256 + s * 92, cy = 252, ck = look.cheek || '255, 92, 130';
    const bx = 256 + s * 138, bg = g.createRadialGradient(bx, 326, 3, bx, 326, 44);
    bg.addColorStop(0, `rgba(${ck}, ${lip ? 0.70 : 0.50})`);
    bg.addColorStop(1, `rgba(${ck}, 0)`);
    g.fillStyle = bg;
    g.beginPath(); g.ellipse(bx, 326, 44, 28, 0, 0, TAU); g.fill();
    if (lash === 'hearts') heart(bx - s * 8, 326, 16, `rgba(${ck}, 0.95)`);
    // Eyeshadow: a soft wing of colour from the lid up to the brow
    if (look.lid) {
      const lg = g.createLinearGradient(0, 158, 0, 250);
      lg.addColorStop(0, look.lid + '00'); lg.addColorStop(0.45, look.lid + 'c0'); lg.addColorStop(1, look.lid + 'e8');
      g.fillStyle = lg; g.beginPath(); g.moveTo(cx - s * 50, 236);
      g.quadraticCurveTo(cx - s * 20, 164, cx + s * 34, 174); g.quadraticCurveTo(cx + s * 72, 190, cx + s * 78, 224);
      g.quadraticCurveTo(cx + s * 60, 250, cx + s * 46, 262); g.lineTo(cx, 214); g.closePath(); g.fill();
    }
    // Brow
    g.strokeStyle = 'rgba(74, 40, 58, 0.85)'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(cx - s * 26, 176); g.quadraticCurveTo(cx + s * 10, 158, cx + s * 42, 178); g.stroke();
    if (look.glitter || lash === 'sparkle') {
      const gc = look.glitter || '#fff6cf';
      for (const [dx, dy, r] of [[62, -50, 11], [78, -24, 8], [42, -68, 7], [74, 20, 6]]) star4(cx + s * dx, cy + dy, r, gc);
      if (lash === 'sparkle') for (const [dx, dy, r] of [[54, 52, 10], [32, 68, 7], [72, 42, 6]]) star4(cx + s * dx, cy + dy, r, '#ffffff');
    }
    if (look.gems) for (const [dx, dy, r] of [[56, 64, 8], [40, 77, 6.5], [68, 47, 6.5]]) {
      g.fillStyle = '#e9fbff'; g.strokeStyle = '#38bdf8'; g.lineWidth = 3;
      g.beginPath(); g.arc(cx + s * dx, cy + dy, r, 0, TAU); g.fill(); g.stroke();
    }
    if (blink) {
      g.strokeStyle = '#2a1430'; g.lineWidth = 11;
      g.beginPath(); g.arc(cx, 240, 40, 0.14 * Math.PI, 0.86 * Math.PI); g.stroke();
      if (big) {
        g.lineWidth = 7;
        for (const a of [0.2, 0.36, 0.52, 0.68, 0.84]) { const p = Math.cos(a * Math.PI), q = Math.sin(a * Math.PI); g.beginPath(); g.moveTo(cx + p * 42, 240 + q * 42); g.lineTo(cx + p * 60, 240 + q * 62); g.stroke(); }
      }
      continue;
    }
    // Eye white with the iris clipped inside, so the lid sits naturally over it
    g.save();
    g.beginPath(); g.ellipse(cx, cy, 45, 55, 0, 0, TAU);
    g.fillStyle = '#fffdfb'; g.fill(); g.clip();
    const ig = g.createLinearGradient(0, 200, 0, 306);
    ig.addColorStop(0, '#24123f'); ig.addColorStop(0.45, '#5b34b0');
    ig.addColorStop(0.8, '#a274ff'); ig.addColorStop(1, '#eac8ff');
    g.fillStyle = ig;
    g.beginPath(); g.ellipse(cx - s * 4, cy + 4, 37, 48, 0, 0, TAU); g.fill();
    g.fillStyle = '#160b28';
    g.beginPath(); g.ellipse(cx - s * 4, cy, 18, 25, 0, 0, TAU); g.fill();
    const sh = g.createLinearGradient(0, 196, 0, 236);
    sh.addColorStop(0, 'rgba(40, 16, 56, 0.55)'); sh.addColorStop(1, 'rgba(40, 16, 56, 0)');
    g.fillStyle = sh; g.fillRect(cx - 50, 190, 100, 50);
    g.restore();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(cx - 15, 232, 13, 16, 0.3, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx + 13, 279, 7.5, 0, TAU); g.fill();
    // Lash line + flicked lashes
    g.strokeStyle = '#2a1430'; g.lineWidth = 13;
    g.beginPath(); g.ellipse(cx, cy, 47, 56, 0, Math.PI * 1.10, Math.PI * 1.90); g.stroke();
    g.lineWidth = 8;
    for (const [a, l] of big ? [[0.08, 34], [0.17, 38], [0.26, 36], [0.35, 29], [0.44, 21]] : [[0.14, 24], [0.24, 22], [0.33, 16]]) {
      const an = -a * Math.PI, ex = cx + s * Math.cos(an) * 49, ey = cy + Math.sin(an) * 58;
      g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex + s * l * 0.7, ey - 2, ex + s * l, ey - l * 0.62); g.stroke();
    }
  }
  if (lip) {
    // Glossy smile: a cupid's bow, a plump lower lip and a wet highlight
    g.fillStyle = lip; g.beginPath(); g.moveTo(214, 342);
    g.quadraticCurveTo(236, 336, 246, 344); g.quadraticCurveTo(256, 350, 266, 344); g.quadraticCurveTo(276, 336, 298, 342);
    g.quadraticCurveTo(284, 380, 256, 382); g.quadraticCurveTo(228, 380, 214, 342); g.fill();
    g.strokeStyle = 'rgba(70, 8, 36, 0.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(219, 346); g.quadraticCurveTo(256, 372, 293, 346); g.stroke();
    g.strokeStyle = 'rgba(255, 255, 255, 0.85)'; g.lineWidth = 5.5; g.beginPath(); g.moveTo(243, 371); g.quadraticCurveTo(256, 376, 268, 370); g.stroke();
    if (look.glitter) { star4(236, 362, 6, '#ffffff'); star4(279, 359, 5, '#ffffff'); }
  } else {
    g.strokeStyle = '#b8375f'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(222, 344); g.quadraticCurveTo(256, 374, 290, 344); g.stroke();
    g.strokeStyle = 'rgba(255, 130, 160, 0.65)'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(244, 374); g.quadraticCurveTo(256, 379, 268, 374); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
const FACES = new Map();
/** Cached per look, so blinking and revisiting a shade never repaints. Old shades are freed (three re-uploads on demand). */
export function getFaceTex(blink = false, style = null) {
  const look = MAKEUP.find(m => m.id === style?.makeup) || MAKEUP[0], lash = style?.lashes || 'soft';
  const k = `${blink ? 'blink' : 'open'}|${look.id}|${lash}`;
  if (!FACES.has(k)) {
    if (FACES.size > 28) { const old = [...FACES.keys()].find(q => !q.endsWith('|none|soft')); FACES.get(old).dispose(); FACES.delete(old); }
    FACES.set(k, paintFace(blink, look, lash));
  }
  return FACES.get(k);
}

/* ================= Nails ================= */
const polishMat = p => softMat(0xffffff, {
  vertexColors: true, roughness: p.chrome ? 0.10 : 0.16, metalness: p.chrome ? 0.6 : p.glitter ? 0.35 : 0.03, envMapIntensity: p.chrome ? 1.7 : 1.05,
});
/** Long glossy nails for one hand, or null when bare. Vertex colours carry French tips, rainbow sets & gold flecks. */
export function buildNails(id) {
  const p = NAILS.find(n => n.id === id);
  if (!p || id === 'none') return null;
  return new THREE.Mesh(sharedGeo(`nails_${id}`, () => mergeGeos(FINGERS.flatMap((f, i) => {
    const [x, y, z] = f.tip, col = p.cols[i % p.cols.length];
    const nail = (h, k, c) => [place(new THREE.SphereGeometry(1, 8, 6), x + Math.sin(f.rz) * h, y - Math.cos(f.rz) * h, z, f.rx, 0, f.rz, 0.0215 * k, 0.042 * k, 0.0185 * k), c];
    return p.tip ? [nail(0, 1, col), nail(0.020, 0.82, p.tip)] : p.glitter ? [nail(0, 1.04, col), nail(0.018, 0.74, '#fff3c0')] : [nail(0, 1.04, col)];
  }), true)), polishMat(p));
}

/** A big pretty hand for the Nail Bar's close-up card: five long nails towards you, a satin bow and a ring. */
export function buildManicureHand(style) {
  const grp = new THREE.Group(), p = NAILS.find(n => n.id === style.nails) || NAILS[0], tone = style.skin || '#ffe0c4';
  const skin = softMat(tone, { roughness: 0.55, envMapIntensity: 0.3, emissive: tint(tone, '#ff8f7a', 0.35), emissiveIntensity: 0.14 });
  const parts = [ball(0.40, 0, 0, 0, 1.0, 1.02, 0.42, 26), place(new THREE.CapsuleGeometry(0.235, 0.55, 6, 18), 0, -0.55, 0, 0, 0, 0, 1, 1, 0.72)], nails = [];
  const finger = (x, y, len, tilt, r, i) => {
    const dx = -Math.sin(tilt), dy = Math.cos(tilt), nx = x + dx * (len + r * 0.75), ny = y + dy * (len + r * 0.75), col = p.cols[i % p.cols.length];
    parts.push(place(new THREE.CapsuleGeometry(r, len, 6, 16), x + dx * len / 2, y + dy * len / 2, 0.02, 0, 0, tilt));
    const nail = (d, w, h, z, c) => [place(new THREE.SphereGeometry(1, 20, 14), nx + dx * d, ny + dy * d, z, 0, 0, tilt, w, h, 0.045), c];
    nails.push(nail(0, r * 0.80, r * 1.75, r * 0.74, col));
    if (p.tip) nails.push(nail(r * 0.95, r * 0.66, r * 0.85, r * 0.80, p.tip));
    if (p.glitter) for (let k = 0; k < 9; k++) nails.push([place(new THREE.OctahedronGeometry(0.015), nx + Math.sin(k * 2.4 + i) * r * 0.5, ny + Math.cos(k * 1.7) * r * 1.2, r * 0.74 + 0.044), k % 2 ? '#fffbe0' : '#ffe58a']);
  };
  [[-0.30, 0.20, 0.44, 0.22], [-0.105, 0.27, 0.56, 0.07], [0.10, 0.26, 0.52, -0.07], [0.29, 0.18, 0.38, -0.22], [-0.32, -0.12, 0.36, 0.95]].forEach(([x, y, l, a], i) => finger(x, y, l, a, 0.10, i));
  grp.add(new THREE.Mesh(mergeGeos(parts), skin), new THREE.Mesh(mergeGeos(nails, true), polishMat(p)));
  const cuff = new THREE.Mesh(bowGeo(false), softMat(style.shirt || '#ff6ab5', { roughness: 0.4 })); cuff.position.set(0, -0.60, 0.22); cuff.scale.setScalar(0.9);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.022, 8, 24).rotateX(Math.PI / 2), goldMat()); ring.position.set(0.113, 0.43, 0.02); ring.rotation.z = -0.07;
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.05), softMat(0xff5fa2, { roughness: 0.05, envMapIntensity: 1.6, emissive: 0x7a1040, emissiveIntensity: 0.4 })); gem.position.set(0.113, 0.43, 0.14);
  grp.add(cuff, ring, gem);
  return grp;
}

/* ================= Jewels ================= */
/** Matching drop earrings (head space) and pendant (body space). */
export function buildJewels(id, outfit = 'skirt') {
  const j = JEWELS.find(q => q.id === id);
  if (!j || id === 'none') return null;
  const gem = softMat(j.gem, { roughness: 0.06, envMapIntensity: 1.6, emissive: j.gem, emissiveIntensity: id === 'pearl' ? 0.12 : 0.5 });
  const metal = softMat(j.metal, { metalness: 0.5, roughness: 0.22, envMapIntensity: 1.1, emissive: j.metal, emissiveIntensity: 0.15 });
  const round = id === 'pearl' || id === 'sun', stone = r => (round ? new THREE.SphereGeometry(r, 10, 8) : new THREE.OctahedronGeometry(r));
  const ears = new THREE.Group(), neck = new THREE.Group();
  ears.add(
    new THREE.Mesh(sharedGeo(`jewel_ear_${round}`, () => mergeGeos([-1, 1].flatMap(s => [place(stone(0.050), s * 0.385, -0.245, -0.085, 0, 0, 0, 0.85, 1.35, 0.85), place(stone(0.026), s * 0.375, -0.150, -0.085)]))), gem),
    new THREE.Mesh(sharedGeo('jewel_ear_ring', () => mergeGeos([-1, 1].map(s => place(new THREE.TorusGeometry(0.034, 0.010, 5, 12), s * 0.378, -0.185, -0.085, 0, Math.PI / 2)))), metal));
  const rays = id === 'sun' ? 10 : id === 'star' ? 5 : 0;
  neck.add(
    new THREE.Mesh(sharedGeo(`jewel_neck_${round}`, () => place(stone(0.050), 0, 0, 0, 0, 0, 0, 1, 1.15, 0.6)), gem),
    new THREE.Mesh(sharedGeo(`jewel_set_${rays}`, () => mergeGeos([
      place(new THREE.TorusGeometry(0.056, 0.012, 6, 18), 0, 0, 0),
      ...Array.from({ length: rays }, (_, i) => { const a = (i * TAU) / rays + Math.PI / 2; return place(new THREE.ConeGeometry(0.017, 0.055, 5), Math.cos(a) * 0.088, Math.sin(a) * 0.088, 0, 0, 0, a - Math.PI / 2); }),
      ...[-1, 1].map(s => taperTube([[s * 0.03, 0.05, 0.004], [s * 0.10, 0.12, 0.05], [s * 0.155, 0.185, 0.14]], 0.009, () => 1, { seg: 8, rad: 5 })),
    ])), metal));
  neck.position.set(0, 1.335, outfit === 'hoodie' ? -0.335 : -0.262);
  return { ears, neck };
}

/* ================= Couture Glow ================= */
let auraTex = null;
/** VIP: golden sparks orbiting the gown. */
export function buildAura() {
  if (!auraTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    r.addColorStop(0, '#fff'); r.addColorStop(0.2, 'rgba(255,236,170,0.9)'); r.addColorStop(1, 'rgba(255,180,60,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    auraTex = new THREE.CanvasTexture(c);
  }
  const pts = [];
  for (let i = 0; i < 44; i++) { const a = i * 2.4, y = 0.12 + (i / 44) * 2.5, r = 1.0 - 0.12 * y + 0.14 * Math.sin(i * 5.1); pts.push(Math.sin(a) * r, y, Math.cos(a) * r); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ map: auraTex, color: 0xffd36b, size: 0.17, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.frustumCulled = false;
  return p;
}
