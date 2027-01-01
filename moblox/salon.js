// Moblox — builds a Fashion House: catwalk hall in the middle, three walk-in wings either side (scenery only; show logic is in fashion.js).
// Hall runs back(-15, stage curtain) .. front(19, judges & windows). The catwalk runs towards +Z.
import * as THREE from './three.module.js';
import { makeRoundedBlockGeo, mergeGeos, place, taperTube, pleatedLathe } from './geom.js';
import { buildPetMesh } from './avatar.js';
import { buildWings, buildHat, clothMat, goldMat, softMat, bowGeo, sharedGeo } from './couture.js';
import { HOUSES, houseById, SERIF, canvasTex, vGrad, glowAt, starAt, floorTex, wallTex, runnerTex, discTex, viewTex, sunsetDome, starryCeiling, plaqueTex, mirrorTex, softDot } from './houses.js';
import { makeCloud } from './stagefx.js';

const TAU = Math.PI * 2, HALF = Math.PI / 2;
export const ROOM = { hx: 20, back: -15, front: 19, h: 9 };
export const RUNWAY = { z0: -12.4, z1: 5.6, top: 0.32, halfW: 2.5 };
export const DAIS = { x: 0, z: 5.6 };
const COL_X = 9.2;           // the colonnade between hall and wings
const SPLIT = [-3.6, 7.2];   // wing dividers
const ZC = { a: -9.3, b: 1.8, c: 13.1 };
const WALL = 19.6;           // wing groups sit on the side wall, local +z faces the hall

/** Name shown as you wander in. */
export function wingAt(x, z) {
  if (Math.abs(x) < COL_X + 0.6) return null;
  const k = z < SPLIT[0] ? 'a' : z < SPLIT[1] ? 'b' : 'c';
  return { left: { a: ['atelier', '👗 Dress Atelier'], b: ['booth', '📸 Selfie Photo Booth'], c: ['jewels', '👑 Wings, Crowns & VIP Jewels'] }, right: { a: ['beauty', '💅 Hair, Makeup & Nail Bar'], b: ['pets', '🐾 Pet Grooming Lounge'], c: ['tour', '🏛️ House Tour'] } }[x < 0 ? 'left' : 'right'][k];
}

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r, rb, h, seg = 14, open = false) => new THREE.CylinderGeometry(r, rb, h, seg, 1, open);
const orb = (r, a = 12, b = 8) => new THREE.SphereGeometry(r, a, b);
const ringGeo = (R, r, seg = 26, rad = 6) => new THREE.TorusGeometry(R, r, rad, seg).rotateX(HALF);
const facet = geo => { const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); return g; };

/** Collects small props and pours them into one vertex-coloured mesh per material: a whole wing costs four draw calls. */
function batch() {
  const bins = {};
  const b = {
    add(key, col, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
      const g = place(geo, x, y, z, rx, ry, rz, sx, sy, sz);
      if (sx * sy * sz < 0 && g.index) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }
      (bins[key] ||= []).push([g, col]); return b;
    },
    box: (key, col, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => b.add(key, col, box(w, h, d), x, y, z, rx, ry, rz),
    slab: (key, col, x, y, z, w, h, d, r = 0.14) => b.add(key, col, makeRoundedBlockGeo(w, h, d, r).clone(), x, y, z),
    cyl: (key, col, x, y, z, r, rb, h, seg = 14) => b.add(key, col, cyl(r, rb, h, seg), x, y, z),
    orb: (key, col, x, y, z, r, sy = 1, a = 12) => b.add(key, col, orb(r, a, Math.round(a * 0.7)), x, y, z, 0, 0, 0, 1, sy, 1),
    ring: (key, col, x, y, z, R, r = 0.03, rx = 0, seg = 26) => b.add(key, col, ringGeo(R, r, seg), x, y, z, rx),
    pour(parent, mats, cast = false, cut = null) {
      const halves = Object.entries(bins).flatMap(([key, parts]) => (cut === null ? [[key, parts]] : [parts.filter(([g]) => (g.computeBoundingBox(), g.boundingBox.min.z <= cut)), parts.filter(([g]) => g.boundingBox.min.z > cut)].filter(p => p.length).map(p => [key, p])));
      for (const [key, parts] of halves) {
        const m = new THREE.Mesh(mergeGeos(parts, true), mats[key]); parts.forEach(p => p[0].dispose());
        m.receiveShadow = key !== 'glow'; m.castShadow = cast && key !== 'glow'; parent.add(m);
      }
    },
  };
  return b;
}

/** Five cupped petals facing along `dir`: reads as a real flower at a third of the cost of a ball. */
function petals(r, dir, spin = 0, points = 5, sharp = false) {
  const P = [0, 0, 0], N = [0, 0, 1], I = [], wd = sharp ? 0.2 : 0.46, tipW = sharp ? 0.03 : 0.27;
  for (let i = 0; i < points; i++) {
    const a = spin + (i / points) * TAU, c = Math.cos(a), d = Math.sin(a), q = 1 + i * 4;
    for (const [l, w, z] of (sharp ? [[0.5, -wd, 0.1], [1, -tipW, 0.16], [1, tipW, 0.16], [0.5, wd, 0.1]] : [[0.62, -wd, 0.17], [1, -tipW, -0.06], [1, tipW, -0.06], [0.62, wd, 0.17]])) { P.push((c * l - d * w) * r, (d * l + c * w) * r, z * r); const nx = c * 0.55 - d * w * 0.9, ny = d * 0.55 + c * w * 0.9, L = Math.hypot(nx, ny, 1); N.push(nx / L, ny / L, 1 / L); }
    I.push(0, q, q + 1, 0, q + 1, q + 2, 0, q + 2, q + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...dir).normalize()));
}
/** The same ball or capsule with about half the triangles: these pets are seen from across the room. */
function lean(g) {
  const q = g.parameters || {};
  if (g.type === 'SphereGeometry') return new THREE.SphereGeometry(q.radius, Math.max(6, Math.round(q.widthSegments * 0.72)), Math.max(4, Math.round(q.heightSegments * 0.72)), q.phiStart, q.phiLength, q.thetaStart, q.thetaLength);
  if (g.type === 'CapsuleGeometry') return new THREE.CapsuleGeometry(q.radius, q.length, Math.min(4, q.capSegments), Math.min(10, q.radialSegments));
  return g.clone();
}
/** Squash a many-piece pet into one vertex-coloured geometry, so a whole audience stays cheap. */
const bakedPet = id => sharedGeo(`baked_pet_${id}`, () => {
  const grp = buildPetMesh(id), parts = []; grp.position.set(0, 0, 0); grp.rotation.set(0, 0, 0); grp.scale.setScalar(1); grp.updateMatrixWorld(true); // off her shoulder
  grp.traverse(m => { if (m.isMesh) parts.push([lean(m.geometry).applyMatrix4(m.matrixWorld), `#${m.material.color.getHexString()}`]); });
  return mergeGeos(parts, true);
});

/** Outline of a window / doorway: straight sides then a round, pointed or square head. */
function headPts(w, y0, y1, kind, n = 14) {
  const pts = [[-w, y0], [-w, y1]];
  if (kind === 'rect') pts.push([-w + 0.25, y1 + 1.1], [w - 0.25, y1 + 1.1]);
  else for (let i = 1; i < n; i++) {
    const u = i / n, a = Math.PI * (1 - u);
    if (kind === 'gothic') { const s = u < 0.5 ? -1 : 1, t = u < 0.5 ? u * 2 : 2 - u * 2; pts.push([s * w * Math.cos(t * HALF * 0.98) ** 0.8, y1 + w * 1.45 * Math.sin(t * HALF) ** 1.25]); }
    else pts.push([Math.cos(a) * w, y1 + Math.sin(a) * w]);
  }
  pts.push([w, y1], [w, y0]);
  return pts;
}
const shapeOf = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
/** Flat pane with UVs 0..1 across its bounding box. */
function pane(pts) {
  const g = new THREE.ShapeGeometry(shapeOf(pts)); g.computeBoundingBox();
  const { min, max } = g.boundingBox, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, (p.getX(i) - min.x) / (max.x - min.x), (p.getY(i) - min.y) / (max.y - min.y));
  return g;
}
const tubeAlong = (pts, r, rad = 5) => taperTube(pts.map(p => [p[0], p[1], p[2] || 0]), r, () => 1, { seg: Math.max(16, pts.length * 2), rad });

function drapeGeo(w, ht, folds, edge, depth, rows = 11) {
  const g = new THREE.PlaneGeometry(1, 1, folds * 6, rows), p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), width = edge(v), f = Math.sin(u * folds * TAU);
    p.setXYZ(i, u * width, -v * ht, f * depth * (0.6 + (0.4 * width) / w)); col.fill(0.62 + 0.38 * (0.5 + 0.5 * f), i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
// Tied-back curtain: full at the rail, gathered at the tie, then flaring out again
const tied = (full, tie, vt) => v => (v < vt ? full - (full - tie) * Math.pow(v / vt, 2.1) : tie + (full * 0.62 - tie) * Math.pow((v - vt) / (1 - vt), 0.7));

/* ---------------- The house ---------------- */
export function buildSalon(root, houseId = 'maison') {
  const H = houseById(houseId), open = H.window === 'arcade', neon = H.id === 'starlight';
  const { hx, back, front, h } = ROOM, len = front - back, midZ = (front + back) / 2, top = open ? 7.0 : h;
  const hex = c => `#${new THREE.Color(c).getHexString()}`;
  const textures = [], T = t => { textures.push(t); return t; };
  const mats = {
    matte: softMat(0xffffff, { vertexColors: true, roughness: 0.86, side: THREE.DoubleSide }),
    satin: softMat(0xffffff, { vertexColors: true, roughness: 0.34, envMapIntensity: 0.9 }),
    gold: (() => { const m = goldMat().clone(); m.color.set(H.trim); m.vertexColors = false; return m; })(),
    crystal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.06, metalness: 0.15, emissive: new THREE.Color(H.halo).multiplyScalar(0.22), envMapIntensity: 1.7 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: !(neon || open) }),
    velvet: softMat(H.velvet, { vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }),
  };
  const toy = softMat(0xffffff, { vertexColors: true, roughness: 0.42 });
  const dot = T(softDot());
  const colliders = [], halos = [], anim = { sway: [], wings: [], pets: [], spin: [] };
  const wall = (x0, z0, x1, z1, r = 0.55) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (r * 1.3)); for (let i = 0; i <= n; i++) colliders.push([x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r]); };
  const mesh = (geo, mat, x = 0, y = 0, z = 0, parent = root, cast = false) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const flat = (tex, col = 0xffffff, o = {}) => new THREE.MeshBasicMaterial({ map: T(tex), color: col, ...o });
  const hall = batch();
  const bulb = (b, x, y, z, r = 0.075, at = null) => { b.add('glow', H.bulb, orb(r, 6, 4), x, y, z); halos.push(at ? at(x, y, z) : [x, y, z]); };

  /* Pillars, trees and garlands share one recipe per house */
  const pillar = (b, x, z, ht, r = 0.42) => {
    if (H.pillar === 'neon') {
      b.box('satin', H.post, x, ht / 2, z, r * 1.7, ht, r * 1.7); b.box('satin', H.cream, x, 0.2, z, r * 2.4, 0.4, r * 2.4);
      for (const [dx, dz, c] of [[1, 1, 0xff62d2], [-1, 1, 0x5cf0ff], [1, -1, 0x5cf0ff], [-1, -1, 0xff62d2]]) b.box('glow', c, x + dx * r * 0.87, ht / 2 + 0.2, z + dz * r * 0.87, 0.08, ht - 0.5, 0.08);
      return;
    }
    if (H.pillar === 'crystal') {
      b.add('crystal', 0xd8e6ff, facet(cyl(r * 0.86, r, ht - 0.9, 8)), x, ht / 2, z); for (let y = 1.6; y < ht - 1; y += 1.7) b.add('gold', 0xffffff, ringGeo(r * 0.98, 0.04, 16, 5), x, y, z);
    } else if (H.pillar === 'stone') b.add('matte', H.stone, cyl(r * 0.82, r, ht - 0.8, 12), x, ht / 2, z);
    else b.add('matte', H.stone, pleatedLathe([[r, 0.4], [r * 0.86, ht - 0.4]], { folds: 10, amp: () => 0.05, seg: 40 }), x, 0, z);
    b.box('matte', H.cream, x, 0.22, z, r * 2.6, 0.44, r * 2.6); b.box('gold', 0xffffff, x, 0.48, z, r * 2.35, 0.1, r * 2.35);
    b.box('matte', H.cream, x, ht - 0.2, z, r * 2.7, 0.4, r * 2.7); b.box('gold', 0xffffff, x, ht - 0.45, z, r * 2.4, 0.12, r * 2.4);
  };
  const flower = (b, col, x, y, z, dir, r, spin = 0, key = 'matte') => {
    b.add(key, col, petals(r, dir, spin), x, y, z); const L = Math.hypot(...dir) || 1, o = (r * 0.12) / L;
    b.add('matte', neon ? 0xffffff : 0xffd76a, new THREE.ConeGeometry(r * 0.2, r * 0.22, 5, 1, true).rotateX(HALF).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...dir).normalize())), x + dir[0] * o, y + dir[1] * o, z + dir[2] * o);
  };
  const bloomBall = (b, x, y, z, r, n, seed = 0) => {
    b.add('matte', H.leaf, new THREE.IcosahedronGeometry(r, 1), x, y, z);
    for (let i = 0; i < n; i++) { const t = Math.acos(1 - (2 * (i + 0.5)) / n), a = i * 2.4 + seed, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; flower(b, H.blooms[(i + seed) % 4], x + d[0] * r * 0.97, y + d[1] * r * 0.97, z + d[2] * r * 0.97, d, r * (0.33 + (i % 3) * 0.05), i, neon && i % 3 === 0 ? 'glow' : 'matte'); }
  };
  const tree = (b, x, z, k = 1, at = null) => {
    b.cyl('matte', H.pot, x, 0.3 * k, z, 0.46 * k, 0.32 * k, 0.6 * k, 14); b.ring('gold', 0xffffff, x, 0.6 * k, z, 0.46 * k, 0.035 * k, 0, 18); b.cyl('matte', neon ? 0x7a4bd0 : 0x8a5a3c, x, 1.3 * k, z, 0.06 * k, 0.08 * k, 1.5 * k, 7);
    if (H.id === 'chateau') for (const [y, r, hh] of [[1.25, 0.75, 1.1], [1.95, 0.58, 0.95], [2.55, 0.40, 0.85]]) { b.add('matte', H.leaf, facet(new THREE.ConeGeometry(r * k, hh * k, 10)), x, y * k, z); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + y; b.add('crystal', i % 2 ? 0xffffff : 0xf3dc9a, facet(new THREE.OctahedronGeometry(0.075 * k)), x + Math.cos(a) * r * 0.9 * k, (y - hh * 0.42) * k, z + Math.sin(a) * r * 0.9 * k); } }
    else if (H.id === 'sol') { bloomBall(b, x, 2.2 * k, z, 0.78 * k, 14, 1); }
    else { bloomBall(b, x, 2.35 * k, z, 0.72 * k, 18); bloomBall(b, x, 1.35 * k, z, 0.42 * k, 9, 2); }
    const w = at ? at(x, 0, z) : [x, 0, z]; colliders.push([w[0], w[2], 0.75 * k]);
  };
  const vine = (b, pts, k = 1) => pts.forEach(([x, y, z], i) => {
    b.add('matte', H.leaf, orb(0.2 * k, 6, 4), x, y, z);
    for (let q = 0; q < 8; q++) {
      const t = Math.acos(1 - (2 * (q + 0.5)) / 8), a = q * 2.4 + i * 1.3, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)], R0 = (q % 2 ? 0.25 : 0.18) * k, p = [x + d[0] * R0, y + d[1] * R0, z + d[2] * R0];
      if (q % 2) flower(b, H.blooms[(i + q) % 4], ...p, d, (0.15 + (q % 3) * 0.025) * k, q); else b.add('matte', H.leaf, petals(0.3 * k, d, q, 5, true), ...p);
    }
  });

  /* Shell */
  mesh(new THREE.PlaneGeometry(hx * 2, len).rotateX(-HALF), new THREE.MeshStandardMaterial({ map: T(floorTex(H.id)), roughness: H.floorRough, metalness: 0, envMapIntensity: H.floorEnv }), 0, 0, midZ);
  const view = T(viewTex(H.id));
  if (open) {
    const dome = mesh(new THREE.SphereGeometry(70, 32, 16), new THREE.MeshBasicMaterial({ map: T(sunsetDome()), side: THREE.BackSide, fog: false, toneMapped: false }), 0, 2, midZ); dome.receiveShadow = false;
    // Plaster arcade above a balustrade: warm sky through every arch
    const arcade = (L, n) => {
      const s = shapeOf([[-L / 2, 0], [L / 2, 0], [L / 2, top], [-L / 2, top]]), w = L / n;
      for (let i = 0; i < n; i++) { const cx = -L / 2 + w * (i + 0.5), hw = w * 0.37; const p = new THREE.Path(); headPts(hw, 1.15, 5.75 - hw, 'arch', 12).forEach(([x, y], k) => (k ? p.lineTo(cx + x, y) : p.moveTo(cx + x, y))); p.closePath(); s.holes.push(p); }
      return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false });
    };
    const plaster = new THREE.MeshStandardMaterial({ map: T(wallTex('sol')), roughness: 0.92, envMapIntensity: 0.3 }); plaster.map.repeat.set(0.16, 0.16);
    mesh(arcade(len, 8), plaster, -hx - 0.5, 0, midZ).rotation.y = HALF; mesh(arcade(len, 8), plaster, hx + 0.5, 0, midZ).rotation.y = -HALF;
    mesh(arcade(hx * 2, 9), plaster, 0, 0, back - 0.5); mesh(arcade(hx * 2, 9), plaster, 0, 0, front + 0.5).rotation.y = Math.PI;
    for (const s of [-1, 1]) { hall.box('matte', H.cream, s * (hx - 0.02), 1.12, midZ, 0.7, 0.14, len); hall.box('matte', H.cream, s * hx, top, midZ, 0.8, 0.24, len); for (let z = back + 3.4; z < front; z += 8.5) vine(hall, [[s * (hx - 0.3), top - 0.15, z], [s * (hx - 0.35), top - 0.7, z + 0.35], [s * (hx - 0.3), top - 0.1, z + 0.8]], 1.5); }
    for (const z of [back, front]) { hall.box('matte', H.cream, 0, 1.12, z, hx * 2, 0.14, 0.7); hall.box('matte', H.cream, 0, top, z, hx * 2, 0.24, 0.8); }
    // Pergola over the wings
    for (const s of [-1, 1]) for (let z = back + 1.6; z < front - 0.5; z += 3.1) { hall.box('matte', 0xa8683f, s * 14.6, top + 0.12, z, 11.2, 0.2, 0.26); vine(hall, [[s * (11 + ((z * 7) % 3 + 3) % 3 * 2.6), top + 0.05, z]], 1.9); }
  } else {
    if (H.id === 'chateau') mesh(new THREE.PlaneGeometry(hx * 2, len).rotateX(HALF), flat(starryCeiling(), 0xffffff, { fog: false, toneMapped: false }), 0, h, midZ);
    else mesh(new THREE.PlaneGeometry(hx * 2, len).rotateX(HALF), softMat(neon ? 0x2a1a62 : 0xfaead9, { roughness: 0.9 }), 0, h, midZ);
    const side = new THREE.MeshStandardMaterial({ map: T(wallTex(H.id)), roughness: neon ? 0.4 : 0.85, envMapIntensity: 0.4 });
    if (neon) { side.emissive.set(0xffffff); side.emissiveMap = side.map; side.emissiveIntensity = 0.22; }
    mesh(new THREE.PlaneGeometry(len, h), side, -hx, h / 2, midZ).rotation.y = HALF; mesh(new THREE.PlaneGeometry(len, h), side, hx, h / 2, midZ).rotation.y = -HALF;
    mesh(new THREE.PlaneGeometry(hx * 2, h), side, 0, h / 2, back); mesh(new THREE.PlaneGeometry(hx * 2, h), side, 0, h / 2, front).rotation.y = Math.PI;
    // Wainscot, dado rail and cornice all the way round
    const wain = neon ? 0x35207e : H.stone;
    for (const s of [-1, 1]) {
      hall.box('matte', wain, s * (hx - 0.05), 1.0, midZ, 0.14, 2.0, len); hall.box('matte', wain, s * (hx - 0.12), 0.2, midZ, 0.24, 0.4, len); hall.box('matte', wain, s * (hx - 0.2), h - 0.25, midZ, 0.4, 0.5, len);
      hall.box(neon ? 'glow' : 'gold', neon ? 0xff62d2 : 0xffffff, s * (hx - 0.13), 2.04, midZ, 0.12, 0.09, len); hall.box(neon ? 'glow' : 'gold', neon ? 0x5cf0ff : 0xffffff, s * (hx - 0.3), h - 0.54, midZ, 0.08, 0.08, len);
      const z = s < 0 ? back : front, d = -s;
      hall.box('matte', wain, 0, 1.0, z + d * 0.05, hx * 2, 2.0, 0.14); hall.box('matte', wain, 0, 0.2, z + d * 0.12, hx * 2, 0.4, 0.24); hall.box('matte', wain, 0, h - 0.25, z + d * 0.2, hx * 2, 0.5, 0.4);
      hall.box(neon ? 'glow' : 'gold', neon ? 0xff62d2 : 0xffffff, 0, 2.04, z + d * 0.13, hx * 2, 0.09, 0.12); hall.box(neon ? 'glow' : 'gold', neon ? 0x5cf0ff : 0xffffff, 0, h - 0.54, z + d * 0.3, hx * 2, 0.08, 0.08);
    }
    // Tall windows: front wall behind the judges, and one lighting each front/back corner
    const kind = H.window, w = 1.55, pts = headPts(w, -2.6, kind === 'gothic' ? 0.9 : kind === 'rect' ? 1.7 : 1.35, kind);
    const glass = new THREE.MeshBasicMaterial({ map: view, toneMapped: false }), paneG = pane(pts);
    const wDrape = drapeGeo(1.35, 5.5, 4, tied(1.35, 0.42, 0.62), 0.09, 7);
    const windowAt = (x, z, ry) => {
      const c = Math.cos(ry), at = (dx, dz) => [x + dx * c, z + dz * c];
      mesh(paneG, glass, x, 4.95, z).rotation.y = ry;
      const fr = (key, col, geo, dx, y, dz = 0.05) => { const [X, Z] = at(dx, dz); hall.add(key, col, geo, X, 4.95 + y, Z, 0, ry, 0); };
      fr(neon ? 'glow' : 'gold', x > 0 ? 0xff62d2 : 0x5cf0ff, tubeAlong(pts, neon ? 0.06 : 0.1), 0, 0); fr('matte', H.cream, box(3.7, 0.18, 0.4), 0, -2.7, 0.1);
      for (const [dx, y, bw, bh] of [[0, -0.5, 0.07, 4.2], [0, 1.2, 3.1, 0.07], [0, -0.7, 3.1, 0.05]]) fr('gold', 0xffffff, box(bw, bh, 0.08), dx, y);
      if (neon) return;
      for (const s of [-1, 1]) { const [X, Z] = at(s * 2.15, 0.24); hall.add('velvet', 0xffffff, wDrape.clone(), X, 8.05, Z, 0, ry, 0, -s, 1, 1); fr('gold', 0xffffff, ringGeo(0.24, 0.045, 14, 5), s * 1.95, -0.32, 0.26); }
      fr('gold', 0xffffff, cyl(0.055, 0.055, 4.9, 8).rotateZ(HALF), 0, 3.15, 0.26);
    };
    for (const x of [-14.4, -6, 0, 6, 14.4]) windowAt(x, front - 0.1, Math.PI);
    for (const x of [-14.2, 14.2]) windowAt(x, back + 0.1, 0);
    if (H.id === 'chateau') for (const z of [-3.95, -3.25, 6.85, 7.55]) hall.add( /* twin ribs spring from the pillars, clear of the wing signs */'gold', 0xffffff, tubeAlong(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12); return [Math.cos(a) * 9.1, 6.9 + Math.sin(a) * 2.05, 0]; }), 0.11), 0, 0, z);
    if (neon) for (const x of [-6.2, 6.2]) for (const [d, c] of [[0, 0xff62d2], [0.5, 0x5cf0ff]]) hall.box('glow', c, x + Math.sign(x) * d, h - 0.05, midZ, 0.09, 0.06, len);
  }

  /* The colonnade: grand archways into six wings */
  const span = [[back, SPLIT[0]], [SPLIT[0], SPLIT[1]], [SPLIT[1], front]];
  const names = { '-1': ['Dress Atelier', 'Photo Booth', 'Wings & Jewels'], 1: ['Beauty & Nail Bar', 'Pet Lounge', 'House Tour'] };
  const archPts = w => {
    const a = w / 2 - 0.55, n = 18, out = [];
    if (H.arch === 'neon') return [[-a, 0.4], [-a, 4.6], [-a + 1.5, 6.2], [a - 1.5, 6.2], [a, 4.6], [a, 0.4]];
    for (let i = 0; i <= n; i++) { const u = i / n, x = -a + 2 * a * u, e = Math.sqrt(Math.max(0, 1 - (x / a) ** 2)); out.push([x, H.arch === 'ogee' ? 3.9 + 2.0 * e + 0.75 * Math.pow(1 - Math.abs(x / a), 2.2) : 3.7 + 2.5 * e]); }
    return out;
  };
  for (const s of [-1, 1]) {
    for (const z of SPLIT) { pillar(hall, s * COL_X, z, open ? top : 7.4, 0.5); colliders.push([s * COL_X, z, 0.85]); }
    for (const z of [back + 0.35, front - 0.35]) pillar(hall, s * COL_X, z, open ? top : 7.4, 0.42);
    span.forEach(([z0, z1], i) => {
      const w = z1 - z0, zc = (z0 + z1) / 2, pts = archPts(w), first = pts[0], last = pts[pts.length - 1];
      const s0 = shapeOf([[-w / 2, first[1]], ...pts, [w / 2, last[1]], [w / 2, top], [-w / 2, top]]);
      const g = new THREE.ExtrudeGeometry(s0, { depth: 0.44, bevelEnabled: false }); g.translate(0, 0, -0.22);
      hall.add('matte', neon ? 0x3b2688 : H.stone, g, s * COL_X, 0, zc, 0, -s * HALF, 0);
      if (neon) for (const [k, c] of [[0, 0xff62d2], [0.22, 0x5cf0ff]]) hall.add('glow', c, mergeGeos(pts.slice(1).map((p, q) => { const o = pts[q], L = Math.hypot(p[0] - o[0], p[1] - o[1]); return place(box(L + 0.1, 0.1, 0.1), (p[0] + o[0]) / 2, (p[1] + o[1]) / 2 + k, 0.26, 0, 0, Math.atan2(p[1] - o[1], p[0] - o[0])); })), s * COL_X, 0, zc, 0, -s * HALF, 0);
      else hall.add('gold', 0xffffff, tubeAlong(pts, 0.085), s * (COL_X - 0.24), 0, zc, 0, -s * HALF, 0);
      if (H.id === 'sol' || H.id === 'maison') vine(hall, pts.filter(([x], q) => Math.abs(x) > 2.3 && (H.id === 'sol' ? q % 2 === 0 : q === 0 || q === 1 || q >= pts.length - 2)).map(([x, y]) => [s * (COL_X - 0.3), y + 0.1, zc + s * x]), H.id === 'sol' ? 1.35 : 1.1);
      const p = mesh(new THREE.PlaneGeometry(3.7, 0.72), flat(plaqueTex(names[s][i], H), neon ? 0xffffff : 0xf1e8de), s * (COL_X - 0.34), open ? 6.62 : 7.05, zc); p.rotation.y = -s * HALF;
      const p2 = p.clone(); p2.position.x = s * (COL_X + 0.34); p2.rotation.y = s * HALF; root.add(p2);
    });
    // Low planters divide the wings but never the view
    for (const z of SPLIT) { hall.slab('matte', H.cream, s * 17.3, 0.42, z, 4.8, 0.84, 0.7); hall.box('gold', 0xffffff, s * 17.3, 0.84, z, 4.7, 0.05, 0.74); vine(hall, [15.3, 16.1, 16.9, 17.7, 18.5, 19.3].map((x, i) => [s * x, 1.0 + (i % 2) * 0.08, z]), 1.35); wall(s * 15.2, z, s * 19.4, z, 0.6); }
  }

  /* Stage: proscenium, velvet curtains, swagged valance. stagefx.js paints the scene behind the curtain. */
  const backdrop = mesh(new THREE.PlaneGeometry(13, 7.4), new THREE.MeshBasicMaterial({ color: 0xf2f2f2, toneMapped: false }), 0, 3.7, back + 0.55);
  hall.box('matte', H.velvet, 0, 3.7, back + 0.3, 13.6, 7.4, 0.3);
  const sd = drapeGeo(6.5, 7.3, 11, tied(6.5, 2.7, 0.6), 0.2, 13);
  for (const s of [-1, 1]) {
    const d = mesh(sd, mats.velvet, s * 6.6, 7.3, back + 0.95); d.scale.x = -s;
    hall.add('gold', 0xffffff, ringGeo(0.42, 0.075, 18), s * 5.2, 2.95, back + 1.0, 0, 0, 0, 3.0, 1, 0.8);
    pillar(hall, s * 6.95, back + 1.2, 7.3, 0.46); for (let y = 0.95; y < 6.9; y += 0.72) bulb(hall, s * 6.95, y, back + 1.76, 0.085);
    colliders.push([s * 6.95, back + 1.2, 0.9]);
  }
  const swag = (() => {
    const g = new THREE.PlaneGeometry(1, 1, 16, 10), p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = 0.5 - p.getY(i), sag = 1 - u * u, f = Math.sin(v * 3.5 * TAU); p.setXYZ(i, u * 1.42, -v * (0.42 + 1.15 * sag), 0.16 * sag * Math.sin(v * Math.PI) + f * 0.05 * (0.4 + sag)); col.fill(0.66 + 0.34 * (0.5 + 0.5 * f), i * 3, i * 3 + 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  })();
  for (let i = -2; i <= 2; i++) { hall.add('velvet', 0xffffff, swag.clone(), i * 2.6, 7.35, back + 1.25); for (let k = -8; k <= 8; k++) { const u = k / 8; hall.add(neon ? 'glow' : 'gold', 0x7df6ff, new THREE.OctahedronGeometry(0.06), i * 2.6 + u * 1.42, 7.35 - (0.42 + 1.15 * (1 - u * u)) - 0.05, back + 1.3, 0, 0, 0, 1, 1.5, 1); } }
  hall.box('matte', neon ? 0x35207e : H.stone, 0, 7.85, back + 1.1, 15.6, 1.2, 1.3);
  for (const y of [7.28, 8.42]) hall.box(neon ? 'glow' : 'gold', y < 8 ? 0xff62d2 : 0x5cf0ff, 0, y, back + 1.12, 15.8, 0.12, 1.42);
  for (let x = -7.4; x <= 7.41; x += 0.74) if (Math.abs(x) > 2.75) bulb(hall, x, 7.85, back + 1.8, 0.085);
  const sign = mesh(new THREE.PlaneGeometry(4.7, 0.92), flat(plaqueTex(H.name, H, true), 0xf6ece2, { transparent: true }), 0, 7.85, back + 1.79);

  /* Catwalk */
  const run = T(runnerTex(H.id)), runMat = new THREE.MeshStandardMaterial({ map: run, roughness: { maison: 0.88, starlight: 0.12, chateau: 0.5, sol: 0.6 }[H.id], envMapIntensity: neon ? 0.9 : 0.35 });
  if (neon) { runMat.emissive.set(0xffffff); runMat.emissiveMap = run; runMat.emissiveIntensity = 0.5; }
  const rl = RUNWAY.z1 - RUNWAY.z0, rz = (RUNWAY.z0 + RUNWAY.z1) / 2, rw = RUNWAY.halfW * 2;
  hall.box('gold', 0xffffff, 0, 0.15, rz, rw + 0.16, 0.30, rl); hall.cyl('gold', 0xffffff, DAIS.x, 0.15, DAIS.z, 3.45, 3.55, 0.30, 44);
  mesh(new THREE.PlaneGeometry(rw, rl).rotateX(-HALF), runMat, 0, RUNWAY.top - 0.004, rz);
  const daisMat = new THREE.MeshStandardMaterial({ map: T(discTex(H.dais, H)), roughness: neon ? 0.2 : 0.8, envMapIntensity: 0.4 });
  if (neon) { daisMat.emissive.set(0xffffff); daisMat.emissiveMap = daisMat.map; daisMat.emissiveIntensity = 0.3; }
  mesh(new THREE.CircleGeometry(3.4, 48).rotateX(-HALF), daisMat, DAIS.x, RUNWAY.top + 0.002, DAIS.z);
  /** Tonight's colours: curtains, runner and dais are re-dyed for every theme. */
  const loom = {};
  const dress = (drape, pale) => {
    mats.velvet.color.set(drape);
    for (const [k, mat, draw] of [['run', runMat, () => runnerTex(H.id, drape)], ['dais', daisMat, () => discTex([pale, drape], H)]]) { loom[k]?.dispose(); mat.map = loom[k] = draw(); if (neon) mat.emissiveMap = mat.map; mat.needsUpdate = true; }
  };
  // Footlights & LED edge: tinted by the theme
  const foot = [];
  for (let z = RUNWAY.z0 + 0.6; z < 2.6; z += 0.8) for (const s of [-1, 1]) foot.push([s * (RUNWAY.halfW + 0.13), 0.2, z]);
  for (let i = 0; i < 24; i++) { const a = -0.95 + (i / 23) * (Math.PI + 1.9); foot.push([Math.cos(a) * 3.6, 0.2, DAIS.z + Math.sin(a) * 3.6]); }
  const footMat = new THREE.MeshBasicMaterial({ color: H.bulb });
  mesh(mergeGeos([...foot.map((p, i) => place(i >= foot.length - 24 ? orb(0.065, 10, 6) : orb(0.065, 6, 4), ...p)), ...[-1, 1].map(s => place(box(0.06, 0.05, rl - 2.6), s * (RUNWAY.halfW + 0.1), 0.32, rz - 1.3))]), footMat);
  const footHaloG = new THREE.BufferGeometry(); footHaloG.setAttribute('position', new THREE.Float32BufferAttribute(foot.flat(), 3));
  const footHalo = new THREE.Points(footHaloG, new THREE.PointsMaterial({ map: dot, color: H.halo, size: 0.9, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); footHalo.frustumCulled = false; root.add(footHalo);

  /* ---------------- Wings ---------------- */
  const stations = [], displays = [];
  const wing = (s, zc, build) => {
    const g = new THREE.Group(); g.position.set(s * WALL, 0, zc); g.rotation.y = -s * HALF; root.add(g);
    const at = (x, y, z) => [s * (WALL - z), y, zc + s * x], b = batch();
    const api = {
      g, b, at, s,
      hit: (x, z, r) => { const w = at(x, 0, z); colliders.push([w[0], w[2], r]); },
      light: (x, y, z, r = 0.08) => bulb(b, x, y, z, r, at),
      station: (id, x, z, extra = {}) => { const w = at(x, 0, z); stations.push({ id, x: w[0], z: w[2], yaw: -s * HALF + (extra.turn || 0), armed: true, ...extra }); },
      rug: (x, z, r, k = 0.8) => { const m = mesh(new THREE.CircleGeometry(r, 36).rotateX(-HALF), rugMat, x, 0.012, z, g); m.scale.z = k; },
    };
    build(api); b.pour(g, mats, true);
    return api;
  };
  const rugMat = new THREE.MeshStandardMaterial({ map: T(discTex(H.rug, H)), roughness: 0.95, envMapIntensity: 0.25 });
  const mirror = new THREE.MeshBasicMaterial({ map: T(mirrorTex(H)), color: neon ? 0xd8ccff : 0xeae0e4 });
  const headK = H.window === 'gothic' ? 'gothic' : neon ? 'rect' : 'arch';
  /** Hollywood mirror: glowing bulbs all round an arched frame. */
  const vanityMirror = (w, x, y, z, k = 1) => {
    const o = headPts(1.18 * k, 0, 1.5 * k, headK, 12), n = headPts(0.94 * k, 0.14, 1.46 * k, headK, 12);
    w.b.add('gold', 0xffffff, new THREE.ExtrudeGeometry(shapeOf(o), { depth: 0.14, bevelEnabled: false }), x, y, z); mesh(pane(n), mirror, x, y, z + 0.155, w.g);
    const rim = headPts(1.06 * k, 0.12, 1.48 * k, headK, 9); const L = [rim[0], [rim[0][0], 0.6 * k], [rim[0][0], 1.05 * k], ...rim.slice(1, -1), [rim.at(-1)[0], 1.05 * k], [rim.at(-1)[0], 0.6 * k], rim.at(-1)];
    L.forEach(([dx, dy]) => w.light(x + dx, y + dy, z + 0.2, 0.075));
  };
  const plate = (w, text, x, y, z, wd = 1.5, rx = 0) => { const m = mesh(new THREE.PlaneGeometry(wd, wd * 0.193), flat(plaqueTex(text, H), neon ? 0xffffff : 0xf1e8de), x, y, z, w.g); m.rotation.x = rx; return m; };
  const flowerVase = (w, x, y, z, k = 1) => { w.b.cyl('satin', H.cream, x, y + 0.17 * k, z, 0.14 * k, 0.09 * k, 0.34 * k, 12); bloomBall(w.b, x, y + 0.5 * k, z, 0.26 * k, 10, 1); };

  /* 1 · Dress Atelier */
  const gown = () => sharedGeo('salon_gown2', () => pleatedLathe([[0.40, 0], [0.33, 0.45], [0.16, 1.08], [0.17, 1.38], [0.18, 1.56]], { folds: 8, amp: t => 0.09 * Math.max(0, 1 - t * 1.5), seg: 48, hem: 0.05, flatZ: 0.72 }));
  const bust = () => sharedGeo('salon_bust2', () => pleatedLathe([[0.20, 0], [0.215, 0.36], [0.26, 0.70], [0.10, 1.0], [0.07, 1.12]], { seg: 18, flatZ: 0.8 }));
  const FAB = H.id === 'starlight' ? [['sequins', '#ff5fc8'], ['galaxy', '#5e60ce'], ['sequins', '#3fd8ff'], ['rainbow', '#ffffff'], ['satin', '#8f6bff']] : H.id === 'chateau' ? [['brocade', '#5c7ff0'], ['satin', '#eef2ff'], ['sequins', '#9fc4ff'], ['galaxy', '#4a5fd0'], ['satin', '#e9d28a']] : H.id === 'sol' ? [['floral', '#ff8a5c'], ['satin', '#ffd06b'], ['brocade', '#e8553f'], ['floral', '#ff7fb4'], ['satin', '#fff0d8']] : [['floral', '#ff7fb4'], ['galaxy', '#5e60ce'], ['brocade', '#1ea99a'], ['satin', '#f5b942'], ['sequins', '#e8446f']];
  wing(-1, ZC.a, w => {
    const { b, g } = w; w.rug(0, 5.2, 4.6);
    // Couture rail
    for (const x of [-4.9, -0.9]) { b.cyl('gold', 0, x, 1.6, 1.5, 0.055, 0.055, 3.1, 10); b.orb('gold', 0, x, 3.22, 1.5, 0.12); b.box('gold', 0, x, 0.05, 1.5, 0.16, 0.1, 1.2); }
    b.add('gold', 0, cyl(0.05, 0.05, 4.0, 8).rotateZ(HALF), -2.9, 3.06, 1.5); b.box('matte', H.cream, -2.9, 0.42, 1.5, 4.0, 0.08, 0.8);
    FAB.forEach(([f, col], i) => { const d = new THREE.Group(); d.position.set(-4.3 + i * 0.7, 1.12, 1.5); d.rotation.y = 0.5 + (i % 2) * 0.25; g.add(d); mesh(gown(), clothMat(f, col), 0, 0, 0, d, true); b.add('gold', 0, tubeAlong([[-0.22, 1.62], [-0.1, 1.7], [0, 1.78], [0.1, 1.7], [0.22, 1.62]], 0.022, 5), d.position.x, 1.12, 1.5, 0, d.rotation.y); anim.sway.push(d); });
    const hatBox = (x, y, z, r, hh, c) => { b.cyl('satin', c, x, y + hh / 2, z, r, r, hh, 20); b.cyl('matte', H.cream, x, y + hh, z, r + 0.03, r + 0.03, 0.08, 20); b.add('satin', H.velvet, orb(0.09, 8, 6), x, y + hh + 0.1, z, 0, 0, 0, 2, 0.8, 0.9); };
    hatBox(-4.1, 0.46, 1.5, 0.34, 0.34, H.soft2); hatBox(-1.7, 0.46, 1.5, 0.32, 0.3, H.soft); hatBox(-5.3, 0, 2.7, 0.44, 0.44, H.soft); hatBox(-5.3, 0.5, 2.7, 0.32, 0.3, H.soft2);
    vanityMirror(w, -2.9, 3.3, 0.2, 0.85);
    // Mannequins modelling this season's looks
    [[0.35, 1.6, FAB[4]], [5.1, 3.5, FAB[0]]].forEach(([x, z, [f, col]], i) => { b.cyl('gold', 0, x, 0.05, z, 0.42, 0.46, 0.08, 20); b.cyl('gold', 0, x, 0.55, z, 0.04, 0.04, 1.0, 8); const m = mesh(gown(), clothMat(f, col), x, 0.62, z, g, true); m.scale.set(1.35, 0.98, 1.35); mesh(bust(), softMat(neon ? 0xe7c9ff : H.stone, { roughness: 0.7 }), x, 1.62, z, g, true); b.orb('gold', 0, x, 2.8, z, 0.09); const bow = mesh(bowGeo(false), softMat(H.cream), x, 1.72, z + 0.26, g); bow.scale.setScalar(0.5); w.hit(x, z, 0.6); });
    // Wall of fabric bolts & cutting table
    b.box('matte', H.panel, 2.9, 2.35, 0.35, 3.7, 3.5, 0.12);
    for (let r = 0; r < 4; r++) { b.box('gold', 0, 2.9, 0.86 + r * 0.86, 0.62, 3.7, 0.06, 0.7); for (let k = 0; k < 6; k++) { const col = ['#ff6ab5', '#1ed2c5', '#ffb830', '#8f6bff', '#ff4d6d', '#78e8ff', '#32d583', '#fff0d8', '#5e60ce'][(r * 4 + k * 5) % 9]; if (r < 3 || k % 2) { b.add('satin', col, cyl(0.24, 0.24, 0.66, 12).rotateX(HALF), 1.4 + k * 0.6, 1.14 + r * 0.86, 0.66); b.add('matte', H.cream, cyl(0.07, 0.07, 0.68, 8).rotateX(HALF), 1.4 + k * 0.6, 1.14 + r * 0.86, 0.67); } } }
    b.slab('matte', H.cream, 2.9, 1.06, 2.1, 2.9, 0.14, 1.2); for (const x of [1.7, 4.1]) for (const z of [1.65, 2.55]) b.cyl('gold', 0, x, 0.5, z, 0.06, 0.04, 1.0, 8);
    const cloth = mesh(drapeGeo(1.2, 1.0, 4, () => 1.2, 0.07, 6), clothMat(FAB[2][0], FAB[2][1], { side: THREE.DoubleSide }), 2.0, 1.16, 2.78, g); cloth.rotation.x = 0.05; b.box('satin', FAB[2][1], 2.6, 1.15, 2.2, 1.2, 0.05, 1.1);
    b.slab('satin', H.velvet, 3.9, 1.2, 2.1, 0.66, 0.12, 0.34); b.box('satin', H.velvet, 4.12, 1.42, 2.1, 0.16, 0.36, 0.2); b.slab('satin', H.velvet, 3.92, 1.6, 2.1, 0.62, 0.16, 0.2); b.cyl('gold', 0, 3.68, 1.42, 2.1, 0.03, 0.02, 0.26, 6); b.add('gold', 0, cyl(0.1, 0.1, 0.05, 12).rotateZ(HALF), 4.27, 1.58, 2.1); // little sewing machine
    w.hit(-4.4, 1.5, 1.0); w.hit(-2.9, 1.5, 1.0); w.hit(-1.4, 1.5, 1.0); w.hit(1.9, 1.7, 1.0); w.hit(2.9, 1.7, 1.1); w.hit(3.9, 1.7, 1.0);
    tree(b, -5.0, 8.9, 0.85, w.at);
    w.station('style', -2.5, 5.6, { label: 'Dresses' }); w.station('fabric', 2.6, 5.4, { label: 'Fabrics' });
  });

  /* 2 · Hair, Makeup & Nail Bar */
  const POLISH = ['#ff9cc4', '#d9284f', '#f7c04a', '#b49cff', '#5fd6d0', '#ff7a4d', '#fff0f4', '#8a3fd0', '#ff5fa8', '#7fc4ff'];
  wing(1, ZC.a, w => {
    const { b, g } = w; w.rug(0, 5.2, 4.6);
    const chair = (x, z, col) => { b.cyl('gold', 0, x, 0.05, z, 0.42, 0.46, 0.08, 20); b.cyl('gold', 0, x, 0.3, z, 0.07, 0.07, 0.5, 10); b.slab('matte', col, x, 0.66, z, 0.95, 0.24, 0.9, 0.2); b.add('matte', col, makeRoundedBlockGeo(0.95, 0.22, 1.0, 0.24).clone(), x, 1.22, z + 0.46, HALF - 0.12); for (const s of [-1, 1]) b.slab('satin', H.cream, x + s * 0.5, 0.92, z, 0.13, 0.1, 0.7, 0.05); b.ring('gold', 0, x, 0.24, z - 0.42, 0.18, 0.03, 0, 14); };
    // Two vanities under Hollywood mirrors
    for (const [x, col] of [[-3.6, H.soft], [0.1, H.soft2]]) {
      vanityMirror(w, x, 1.32, 0.45, 1.05);
      b.slab('satin', H.cream, x, 1.22, 0.95, 2.9, 0.14, 1.0, 0.18); for (const s of [-1, 1]) { b.slab('matte', H.panel, x + s * 1.0, 0.62, 0.9, 0.8, 1.1, 0.86, 0.1); for (const y of [0.36, 0.66, 0.96]) { b.box('satin', H.cream, x + s * 1.0, y, 1.34, 0.66, 0.23, 0.04); b.orb('gold', 0, x + s * 1.0, y, 1.38, 0.04, 1, 8); } }
      chair(x, 2.3, col); w.hit(x - 0.8, 0.9, 0.95); w.hit(x + 0.8, 0.9, 0.95); w.hit(x, 2.4, 0.62);
    }
    // Hair corner: dryer hood, brushes, rollers. Makeup: palettes, lipsticks, perfume
    b.cyl('gold', 0, -5.35, 1.3, 1.6, 0.05, 0.05, 2.6, 8); b.cyl('gold', 0, -5.35, 0.05, 1.6, 0.4, 0.44, 0.08, 16); b.add('satin', H.soft, new THREE.SphereGeometry(0.52, 16, 8, 0, TAU, 0, HALF * 1.2), -5.05, 2.3, 1.9, 0.25); b.ring('gold', 0, -5.05, 2.18, 1.92, 0.5, 0.04, 0.25, 20); w.hit(-5.3, 1.7, 0.6);
    for (let i = 0; i < 5; i++) b.add('satin', ['#ff9cc4', '#8fe0d6', '#ffd36b', '#b49cff', '#ff8a6b'][i], cyl(0.07, 0.07, 0.24, 9).rotateZ(HALF), -4.6 + (i % 3) * 0.28, 1.36 + (i > 2 ? 0.13 : 0), 1.15 + (i > 2 ? 0 : 0.02));
    b.slab('satin', H.velvet, -2.8, 1.35, 1.1, 0.5, 0.07, 0.2, 0.05); b.cyl('satin', H.soft, -2.55, 1.46, 0.85, 0.1, 0.08, 0.3, 10); for (let i = 0; i < 4; i++) b.cyl('gold', 0, -2.55 + Math.cos(i * 1.6) * 0.05, 1.68, 0.85 + Math.sin(i * 1.6) * 0.05, 0.015, 0.015, 0.3, 5);
    b.slab('satin', 0x4a2840, -0.75, 1.32, 1.12, 0.62, 0.05, 0.36, 0.04); ['#ff8fae', '#d9506f', '#e8a07a', '#f7d9a0', '#b87ad8', '#f0c0d0'].forEach((c, i) => b.cyl('satin', c, -0.95 + (i % 3) * 0.2, 1.355, 1.04 + Math.floor(i / 3) * 0.17, 0.07, 0.07, 0.02, 10));
    ['#d9284f', '#ff6a8f', '#b8327a'].forEach((c, i) => { b.cyl('gold', 0, 0.85 + i * 0.16, 1.4, 1.15 - i * 0.05, 0.05, 0.05, 0.18, 9); b.cyl('satin', c, 0.85 + i * 0.16, 1.53, 1.15 - i * 0.05, 0.02, 0.038, 0.12, 9); });
    for (const [x, c, k] of [[1.2, 0xf08aa8, 1], [-1.15, 0x9b7be0, 0.85]]) { b.orb('satin', c, x, 1.43, 0.75, 0.14 * k); b.cyl('gold', 0, x, 1.6, 0.75, 0.04, 0.05, 0.12, 8); b.orb('gold', 0, x, 1.69, 0.75, 0.05, 1, 8); }
    // Nail Bar: counter, rainbow wall of polish and one enormous bottle
    b.box('satin', H.cream, 3.75, 2.7, 0.32, 2.9, 2.7, 0.14); b.box('gold', 0, 3.75, 4.08, 0.34, 3.0, 0.08, 0.2);
    for (let r = 0; r < 4; r++) { b.box('gold', 0, 3.75, 1.62 + r * 0.6, 0.55, 2.7, 0.04, 0.34); for (let k = 0; k < 9; k++) { const c = POLISH[(k + r * 3) % 10], x = 2.6 + k * 0.285; b.cyl('satin', c, x, 1.76 + r * 0.6, 0.56, 0.085, 0.095, 0.22, 8); b.cyl(r % 2 ? 'gold' : 'matte', 0x4a2840, x, 1.95 + r * 0.6, 0.56, 0.035, 0.045, 0.17, 6); } }
    b.slab('matte', H.soft, 3.75, 0.58, 1.9, 2.9, 1.1, 0.8, 0.2); b.slab('satin', H.cream, 3.75, 1.17, 1.9, 3.1, 0.12, 1.05, 0.2); for (let i = 0; i < 5; i++) b.box('gold', 0, 2.75 + i * 0.5, 0.58, 2.31, 0.04, 0.84, 0.02);
    b.slab('matte', H.velvet, 3.5, 1.29, 2.05, 0.62, 0.14, 0.34, 0.12); b.cyl('gold', 0, 4.4, 1.3, 1.8, 0.14, 0.16, 0.05, 12); b.add('gold', 0, tubeAlong([[4.4, 1.3, 1.8], [4.42, 1.75, 1.75], [4.2, 1.95, 1.9]], 0.02), 0, 0, 0); b.add('glow', H.bulb, orb(0.13, 10, 6), 4.15, 1.9, 1.95, 0, 0, 0, 1.3, 0.5, 0.8); halos.push(w.at(4.15, 1.88, 1.95));
    POLISH.slice(0, 5).forEach((c, i) => { b.cyl('satin', c, 2.5 + i * 0.17, 1.33, 1.75 + (i % 2) * 0.12, 0.06, 0.065, 0.15, 8); b.cyl('matte', 0x4a2840, 2.5 + i * 0.17, 1.46, 1.75 + (i % 2) * 0.12, 0.024, 0.03, 0.12, 6); });
    b.slab('satin', '#ff5fa8', 4.95, 1.60, 1.85, 0.66, 0.74, 0.5, 0.2); b.cyl('matte', neon ? 0x8f6bff : 0x5a2a50, 4.95, 2.28, 1.85, 0.12, 0.17, 0.62, 12); b.ring('gold', 0, 4.95, 1.98, 1.85, 0.17, 0.035, 0, 14);
    plate(w, '💅 Nail Bar', 3.75, 4.5, 0.42, 2.4);
    w.hit(2.7, 1.6, 0.9); w.hit(3.75, 1.6, 0.95); w.hit(4.8, 1.6, 0.95);
    tree(b, 5.1, 9.2, 0.8, w.at);
    w.station('hair', -3.6, 5.6, { label: 'Hair' }); w.station('makeup', -0.1, 5.6, { label: 'Makeup' }); w.station('nails', 3.5, 5.4, { label: 'Nails' });
  });

  /* 3 · Selfie Photo Booth */
  const booth = wing(-1, ZC.b, w => {
    const { b, g } = w; w.rug(0, 5.0, 4.3);
    const bg = canvasTex(1024, 800, (c, W, HH) => {
      c.fillStyle = vGrad(c, 0, HH, { maison: [[0, '#ff9fc0'], [0.6, '#ffd0c4'], [1, '#ffe7cf']], starlight: [[0, '#2b1aa0'], [0.55, '#c02fc8'], [1, '#ff8fd0']], chateau: [[0, '#1d2f86'], [0.6, '#6f92ee'], [1, '#e2ebff']], sol: [[0, '#ff7a5c'], [0.55, '#ffb45c'], [1, '#ffe6ae']] }[H.id]); c.fillRect(0, 0, W, HH);
      for (let i = 0; i < 34; i++) { const x = (i * 211) % W, y = (i * 137) % HH; glowAt(c, x, y, 26 + (i % 5) * 16, '255,255,255', 0.4); }
      for (let i = 0; i < 30; i++) starAt(c, (i * 173 + 40) % W, (i * 97 + 30) % HH, 10 + (i % 4) * 7, ['#fff6d0', '#ffffff', hex(H.trim)][i % 3], i % 2 ? 5 : 4, i % 2 ? 0.45 : 0.25);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(60,10,60,0.35)'; c.shadowBlur = 14; c.fillStyle = '#ffffff'; c.font = `italic 700 118px ${SERIF}`; c.fillText('Moblox', W / 2, 322);
    });
    const pts = headPts(3.1, 0.05, 2.7, 'arch', 18); mesh(pane(pts), flat(bg, 0xffffff, { toneMapped: false }), 0, 0, 0.55, g);
    b.add('matte', H.cream, new THREE.ExtrudeGeometry(shapeOf(headPts(3.3, 0, 2.7, 'arch', 18)), { depth: 0.2, bevelEnabled: false }), 0, 0, 0.3);
    if (neon) for (const [k, c] of [[3.25, 0xff62d2], [3.5, 0x5cf0ff]]) b.add('glow', c, tubeAlong(headPts(k, 0.1, 2.7, 'arch', 18), 0.06), 0, 0, 0.62); else b.add('gold', 0, tubeAlong(headPts(3.25, 0.05, 2.7, 'arch', 18), 0.12), 0, 0, 0.56);
    headPts(neon ? 3.75 : 3.25, 0.4, 2.7, 'arch', 16).forEach(([x, y]) => w.light(x, y, 0.72, 0.1)); for (const s of [-1, 1]) for (const y of [1.1, 1.9]) w.light(s * (neon ? 3.75 : 3.25), y, 0.72, 0.1);
    // Balloon clouds
    for (const s of [-1, 1]) [[0, 0.4, 0.42], [0.55, 0.42, 0.36], [0.2, 1.02, 0.38], [0.72, 1.0, 0.3], [0.35, 1.58, 0.33], [-0.1, 1.5, 0.22], [0.62, 1.95, 0.26], [0.3, 2.3, 0.22]].forEach(([x, y, r], i) => b.add('satin', [H.soft, H.soft2, H.trim, H.cream][(i + (s > 0)) % 4], orb(r, 12, 8), s * (3.5 + x), y, 1.15 + (i % 3) * 0.16, 0, 0, 0, 1, 1.1, 1));
    // Softboxes and a tripod camera aimed at the mark
    for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) { const a = k * TAU / 3; b.add('gold', 0, tubeAlong([[0, 1.0, 0], [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5]], 0.025, 4), s * 4.3, 0, 6.7); } b.cyl('gold', 0, s * 4.3, 1.55, 6.7, 0.03, 0.03, 1.2, 6); b.add('satin', H.soft, new THREE.SphereGeometry(0.62, 14, 5, 0, TAU, 0, HALF * 0.9).rotateX(HALF), s * 4.3, 2.3, 6.62, 0, s * -0.55, 0, 1, 1, 0.62); b.add('glow', 0xfff8ee, new THREE.CircleGeometry(0.6, 18).rotateY(Math.PI), s * 4.3 - s * 0.05, 2.3, 6.68, 0, s * -0.55, 0); w.hit(s * 4.3, 6.7, 0.55); }
    const ring = mesh(new THREE.TorusGeometry(1.45, 0.05, 6, 44).rotateX(HALF), new THREE.MeshBasicMaterial({ color: neon ? 0x5cf0ff : H.trim }), 0, 0.05, 4.7, g); anim.spin.push(ring);
    w.hit(-3.8, 1.1, 1.0); w.hit(3.8, 1.1, 1.0); w.hit(-2, 0.4, 1.0); w.hit(0, 0.4, 1.0); w.hit(2, 0.4, 1.0);
    w.station('booth', 0, 4.7, { label: 'Selfies' });
  });

  /* 4 · Pet Grooming Lounge */
  wing(1, ZC.b, w => {
    const { b, g } = w; w.rug(0, 5.2, 4.3);
    const pet = (id, x, y, z, k, ry) => { const p = mesh(bakedPet(id), toy, x, y, z, g, true); p.scale.setScalar(k); p.rotation.y = ry; anim.pets.push({ p, y, ph: x * 5, lounge: true }); };
    // Big scalloped day bed with a padded headboard
    b.add('matte', H.soft2, pleatedLathe([[1.4, 0], [1.5, 0.28], [1.36, 0.5]], { folds: 14, amp: () => 0.02, seg: 56 }), 0, 0, 1.9); b.add('matte', H.cream, ringGeo(1.24, 0.28, 30, 8), 0, 0.56, 1.9); b.cyl('matte', H.soft, 0, 0.5, 1.9, 1.12, 1.12, 0.2, 28);
    const hb = []; for (let i = 0; i <= 32; i++) { const u = -1 + i / 16; hb.push([u * 1.6, 1.3 + 0.8 * Math.sqrt(Math.max(0, 1 - u * u)) + 0.13 * Math.abs(Math.cos(u * 5 * HALF))]); }
    b.add('matte', H.soft, new THREE.ExtrudeGeometry(shapeOf([[-1.6, 0], ...hb, [1.6, 0]]), { depth: 0.22, bevelEnabled: false }), 0, 0.2, 0.3); b.add('gold', 0, tubeAlong(hb, 0.05), 0, 0.2, 0.54); for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) b.orb('gold', 0, (k + (r % 2) * 0.5) * 0.5, 1.15 + r * 0.42, 0.55, 0.045, 1, 7);
    pet('capybara', -0.42, 1.0, 2.0, 1.35, 2.9); pet('kitty', 0.52, 0.98, 2.15, 1.15, 3.4);
    // Bubble bath
    b.add('satin', H.cream, new THREE.SphereGeometry(0.85, 20, 8, 0, TAU, HALF, HALF), -3.6, 1.0, 1.7, 0, 0, 0, 1.2, 0.85, 0.85); b.add('gold', 0, ringGeo(0.85, 0.05, 28), -3.6, 1.0, 1.7, 0, 0, 0, 1.2, 1, 0.85); for (const x of [-4.2, -3.0]) b.orb('gold', 0, x, 0.16, 1.9, 0.14);
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.72 * Math.sqrt(i / 22); b.add('satin', i % 4 ? 0xffffff : 0xd6f2ff, orb(0.16 + (i % 3) * 0.05, 8, 6), -3.6 + Math.cos(a) * r * 1.15, 1.02 + (i % 3) * 0.05, 1.7 + Math.sin(a) * r * 0.8); }
    pet('axolotl', -3.6, 1.32, 1.75, 1.1, 2.8); b.cyl('gold', 0, -4.75, 1.25, 1.6, 0.035, 0.035, 1.0, 6); b.orb('satin', '#ffd36b', -2.95, 1.2, 1.95, 0.12);
    // Climbing tower & basket
    b.cyl('matte', H.cream, 3.7, 0.08, 1.5, 1.0, 1.05, 0.16, 24); for (const [x, y, z, r] of [[3.3, 1.05, 1.4, 0.62], [4.1, 1.9, 1.5, 0.58], [3.5, 2.75, 1.3, 0.55]]) { b.cyl('matte', H.soft, x, y, z, r, r, 0.14, 22); b.add('matte', H.cream, ringGeo(r, 0.08, 22, 6), x, y + 0.08, z); b.cyl('matte', 0xe6cfa8, x, y / 2, z, 0.12, 0.12, y, 10); }
    pet('kitsune', 3.3, 1.42, 1.45, 1.05, 3.4); pet('penguin', 4.1, 2.28, 1.5, 1.0, 3.5); pet('boba', 3.5, 3.12, 1.35, 0.95, 3.2);
    for (const [x, id, c] of [[-1.9, 'corgi', H.soft], [2.05, 'dragon', H.soft2]]) { b.add('matte', c, ringGeo(0.55, 0.2, 24, 8), x, 0.2, 3.2); b.cyl('matte', H.cream, x, 0.14, 3.2, 0.5, 0.5, 0.2, 20); pet(id, x, 0.58, 3.2, 1.0, Math.PI + x * 0.15); w.hit(x, 3.2, 0.75); }
    // Biscuits, bowl and ball
    b.cyl('satin', H.cream, -5.2, 0.3, 2.8, 0.34, 0.28, 0.6, 18); for (let i = 0; i < 5; i++) b.add('matte', i % 2 ? 0xe9b872 : 0xd8995a, new THREE.CapsuleGeometry(0.06, 0.24, 3, 6), -5.2 + (i - 2) * 0.1, 0.66, 2.8 + (i % 2) * 0.1, 0, 0, (i - 2) * 0.4); b.orb('satin', '#5fd6d0', 5.1, 0.27, 3.6, 0.27); b.ring('matte', H.cream, 5.1, 0.27, 3.6, 0.27, 0.03, 0, 20);
    w.hit(0, 1.7, 1.75); w.hit(-3.6, 1.6, 1.2); w.hit(3.7, 1.5, 1.15); w.hit(-5.2, 2.8, 0.5);
    w.station('pet', 0, 6.1, { label: 'Pets' });
  });

  /* 5 · Wings, Crowns & VIP Jewels: lit velvet pedestals */
  wing(-1, ZC.c, w => {
    const { b, g } = w; w.rug(0, 5.2, 4.6);
    b.box('matte', H.panel, 0, 2.6, 0.18, 11, 4.9, 0.1); for (const x of [-5.5, -1.85, 1.85, 5.5]) b.box('gold', 0, x, 2.6, 0.26, 0.09, 4.9, 0.09); for (const y of [0.2, 5.05]) b.box('gold', 0, 0, y, 0.26, 11, 0.09, 0.09);
    { const em = canvasTex(1024, 456, (c, W, HH) => { c.fillStyle = vGrad(c, 0, HH, neon ? [[0, '#5a2fd0'], [1, '#b03ad0']] : H.id === 'chateau' ? [[0, '#3f5fc0'], [1, '#8ea6ee']] : H.id === 'sol' ? [[0, '#e8785a'], [1, '#ffc27a']] : [[0, '#c9466f'], [1, '#f090a4']]); c.fillRect(0, 0, W, HH); for (const x of [170, 512, 854]) { glowAt(c, x, 250, 210, '255,240,214', 0.55); } for (let i = 0; i < 40; i++) starAt(c, (i * 197 + 30) % W, (i * 89 + 20) % HH, 5 + (i % 3) * 4, 'rgba(255,240,200,0.75)', 4, 0.3); });
      mesh(new THREE.PlaneGeometry(10.9, 4.8), flat(em, 0xffffff, { toneMapped: false }), 0, 2.62, 0.24, g); }
    const stand = (x, z, ht, r, vip) => {
      b.add('matte', H.velvet, cyl(r, r * 1.12, ht, 20), x, ht / 2, z); b.add('gold', 0, ringGeo(r + 0.02, 0.04, 22), x, ht, z); b.add('gold', 0, ringGeo(r * 1.14, 0.05, 22), x, 0.06, z); b.add('glow', vip ? 0xfff2b8 : H.bulb, cyl(r * 0.9, r * 0.9, 0.03, 20), x, ht + 0.01, z); halos.push(w.at(x, ht + 0.1, z), w.at(x, ht + 0.35, z)); w.hit(x, z, r + 0.35);
      if (vip) { const m = mesh(new THREE.PlaneGeometry(0.62, 0.3), flat(canvasTex(256, 124, c => { c.fillStyle = '#4a2140'; c.beginPath(); c.roundRect(0, 0, 256, 124, 40); c.fill(); c.fillStyle = '#ffe9a8'; c.font = `700 64px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(vip, 128, 66); }), 0xffffff, { transparent: true }), x, ht * 0.55, z + r * 1.12 + 0.03, g); m.rotation.x = -0.05; }
    };
    const onBust = (id, x, z, k, vip) => {
      const up = 1.25; stand(x, z, up, 0.52, vip); const m = new THREE.Group(); m.position.set(x, up, z); m.scale.setScalar(k); g.add(m); mesh(bust(), softMat(neon ? 0xe7c9ff : H.stone, { roughness: 0.7 }), 0, 0.3, 0, m, true); b.cyl('gold', 0, x, up + 0.15, z, 0.04, 0.04, 0.4, 8); b.orb('gold', 0, x, up + 1.46 * k, z, 0.08);
      const ws = buildWings(id); ws.l.position.set(-0.05, 1.0, -0.2); ws.r.position.set(0.05, 1.0, -0.2); ws.l.scale.setScalar(1.15); ws.r.scale.setScalar(1.15); m.add(ws.l, ws.r); anim.wings.push(ws);
    };
    onBust('butterfly', 0.9, 1.7, 1.05); onBust('starlight', 3.1, 1.5, 1.3, '10 ★'); onBust('angel', 5.2, 1.8, 1.05);
    const hatOn = (id, x, z, ht, vip, k = 1.5) => { stand(x, z, ht, 0.42, vip); b.slab('matte', H.cream, x, ht + 0.1, z, 0.6, 0.16, 0.6, 0.2); const t = buildHat(id), box3 = new THREE.Box3().setFromObject(t); t.scale.setScalar(k); t.position.set(x, ht + 0.2 - box3.min.y * k, z); g.add(t); displays.push(t); };
    hatOn('crown', -4.9, 1.8, 1.75, null, 1.9); hatOn('tiara', -3.3, 1.4, 2.15, '24 ★', 2.2); hatOn('halo', -1.7, 1.8, 1.75, null, 1.9);
    // Jewel counter
    b.slab('satin', H.cream, -3.3, 0.5, 3.1, 1.8, 0.9, 0.66, 0.16); b.slab('matte', H.velvet, -3.3, 1.0, 3.1, 1.6, 0.1, 0.5, 0.1);
    [['#fff8f0', 0.075], ['#5c8cff', 0.085], ['#ffcf4a', 0.095]].forEach(([c, r], i) => { for (let k = 0; k < 7; k++) { const a = (k / 6) * Math.PI; b.add('crystal', c, facet(new THREE.OctahedronGeometry(k === 3 ? r : r * 0.55)), -3.85 + i * 0.55 + Math.cos(a) * 0.17, 1.1, 3.05 + Math.sin(a) * 0.2); } }); w.hit(-3.8, 3.1, 0.6); w.hit(-2.8, 3.1, 0.6);
    tree(b, -5.3, 9.0, 0.8, w.at);
    w.station('wings', 2.8, 5.4, { label: 'Wings' }); w.station('crown', -2.9, 6.0, { label: 'Crowns & Jewels' });
  });

  /* 6 · House Tour: four doorways, each painted with the view from that house */
  wing(1, ZC.c, w => {
    const { b, g } = w; w.rug(0, 5.2, 4.6);
    b.box('matte', H.panel, 0, 2.9, 0.18, 11.4, 5.6, 0.1);
    HOUSES.forEach((o, i) => {
      const x = -4.2 + i * 2.8, pts = headPts(1.02, 0.1, 2.5, o.window === 'gothic' ? 'gothic' : o.window === 'rect' ? 'rect' : 'arch', 12);
      mesh(pane(pts), o.id === H.id ? new THREE.MeshBasicMaterial({ map: view, toneMapped: false }) : flat(viewTex(o.id), 0xffffff, { toneMapped: false }), x, 0, 0.32, g); b.add('gold', 0, tubeAlong(pts, 0.09), x, 0, 0.34); b.box('matte', H.cream, x, 0.06, 0.7, 2.3, 0.12, 0.9);
      plate(w, o.name, x, 4.45, 0.36, 2.35); for (let k = 0; k < i + 1; k++) b.add('glow', 0xffd76a, facet(new THREE.OctahedronGeometry(0.1)), x + (k - i / 2) * 0.27, 4.86, 0.4, 0, 0, 0, 1, 1.2, 0.5);
      w.light(x - 1.25, 2.6, 0.5, 0.09); if (i === 3) w.light(x + 1.25, 2.6, 0.5, 0.09); w.hit(x, 0.6, 1.0);
    });
    tree(b, 5.0, 9.0, 0.85, w.at);
    w.station('houses', 0, 5.2, { label: 'House Tour' });
  });

  /* Styling marks: a soft gold ring you step onto */
  const markMat = new THREE.MeshBasicMaterial({ color: neon ? 0x7df6ff : 0xffcf7a, transparent: true, opacity: 0.85 }), markG = new THREE.TorusGeometry(1.12, 0.035, 6, 40).rotateX(HALF);
  const markGlow = new THREE.MeshBasicMaterial({ map: dot, color: H.halo, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }), glowG = new THREE.CircleGeometry(1.5, 24).rotateX(-HALF);
  for (const st of stations) { if (st.id !== 'booth') st.ring = mesh(markG, markMat, st.x, 0.05, st.z); mesh(glowG, markGlow, st.x, 0.03, st.z); }

  /* ---------------- Front row, press pit & judges ---------------- */
  const pouffe = () => pleatedLathe([[0.5, 0], [0.55, 0.36], [0.02, 0.58]], { folds: 10, amp: t => 0.04 * (1 - t), seg: 20 });
  [['corgi', -1, -3.2], ['boba', -1, -4.5], ['penguin', 1, -3.2], ['kitsune', 1, -4.5], ['ghost', -1, 1.7], ['dragon', 1, 1.7]].forEach(([id, s, z], i) => {
    const x = s * 4.6; hall.add('matte', i % 2 ? H.soft2 : H.soft, pouffe(), x, 0, z); hall.ring('gold', 0, x, 0.05, z, 0.52, 0.04, 0, 20);
    const p = mesh(bakedPet(id), toy, x, 0.9, z, root, true); p.scale.setScalar(1.25); p.rotation.y = s * 2.25; anim.pets.push({ p, y: 0.9, ph: i * 1.7, hop: true }); colliders.push([x, z, 0.65]);
  });
  // Velvet ropes
  for (const s of [-1, 1]) {
    const zs = [-10.6, -8.4, -6.2, -4.0, -1.8, 0.4, 2.4];
    zs.forEach((z, i) => { hall.cyl('gold', 0, s * 3.6, 0.5, z, 0.035, 0.035, 1.0, 7); hall.cyl('gold', 0, s * 3.6, 0.03, z, 0.17, 0.2, 0.06, 14); hall.orb('gold', 0, s * 3.6, 1.04, z, 0.075, 1, 8); if (i) { const z0 = zs[i - 1]; hall.add('matte', H.velvet, tubeAlong([[s * 3.6, 0.94, z0], [s * 3.6, 0.74, z0 + (z - z0) * 0.3], [s * 3.6, 0.70, (z0 + z) / 2], [s * 3.6, 0.74, z0 + (z - z0) * 0.7], [s * 3.6, 0.94, z]], 0.045), 0, 0, 0); } });
    wall(s * 3.6, -10.6, s * 3.6, 2.4, 0.42);
  }
  // Paparazzi: little toy photographers, each with a proper flashgun
  const snapper = v => sharedGeo(`salon_press_${v}`, () => {
    const p = [], skin = ['#ffd9b8', '#c98d62', '#f0c39a', '#8a5a3c'][v], coat = ['#3d4a8c', '#c9486f', '#2f8f86', '#e0953a'][v], hat = ['#d9436b', '#f7c04a', '#3a2a5c', '#7a4bd0'][v], add = (geo, c, ...a) => p.push([place(geo, ...a), c]);
    for (const s of [-1, 1]) { add(new THREE.CapsuleGeometry(0.11, 0.34, 2, 7), '#3a3048', s * 0.14, 0.3, 0); add(orb(0.13, 8, 6), '#f4f0f4', s * 0.14, 0.08, -0.05, 0, 0, 0, 1, 0.7, 1.4); }
    add(pleatedLathe([[0.30, 0], [0.32, 0.3], [0.13, 0.68]], { seg: 14 }), coat, 0, 0.5, 0); add(orb(0.27, 12, 8), skin, 0, 1.42, 0);
    if (v % 2) { add(cyl(0.29, 0.29, 0.13, 14), hat, 0, 1.62, 0); add(cyl(0.16, 0.2, 0.05, 12), hat, 0, 1.58, -0.24); } else add(orb(0.31, 12, 7), hat, 0.05, 1.63, 0.02, 0, 0, -0.18, 1, 0.42, 1);
    for (const s of [-1, 1]) { add(new THREE.CapsuleGeometry(0.075, 0.34, 2, 6), coat, s * 0.27, 1.08, -0.2, -1.05, 0, -s * 0.45); add(orb(0.085, 8, 6), skin, s * 0.17, 1.27, -0.42); add(orb(0.035, 6, 5), '#ff8fa8', s * 0.17, 1.34, -0.215); }
    add(box(0.42, 0.27, 0.17), '#2b2536', 0, 1.36, -0.42); add(cyl(0.10, 0.115, 0.22, 12).rotateX(HALF), '#4a4258', 0, 1.35, -0.58); add(cyl(0.075, 0.075, 0.02, 12).rotateX(HALF), '#9fd8ff', 0, 1.35, -0.70); add(box(0.24, 0.17, 0.10), '#e8e2f0', 0, 1.60, -0.43); add(box(0.08, 0.05, 0.05), '#ff4d6d', 0.14, 1.51, -0.4);
    return mergeGeos(p, true);
  });
  const press = [];
  [[-4.75, -9.4], [-4.75, -7.0], [-4.85, -1.2], [-4.75, 0.3], [4.75, -9.4], [4.75, -7.0], [4.85, -1.2], [4.75, 0.3]].forEach(([x, z], i) => {
    const m = mesh(snapper(i % 4), toy, x, 0, z, root, true); m.scale.setScalar(1.12 + (i % 3) * 0.07);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); f.visible = false; root.add(f);
    press.push({ m, f, x, z, ph: i * 1.3, k: m.scale.x }); colliders.push([x, z, 0.55]);
  });
  // Judges
  const deskZ = 15;
  hall.slab('matte', H.stone, 0, 0.55, deskZ, 6.4, 1.05, 1.2, 0.4); hall.slab('satin', H.cream, 0, 1.13, deskZ, 6.7, 0.14, 1.5, 0.45); for (const x of [-2, 0, 2]) { hall.box('gold', 0, x, 0.86, deskZ - 0.62, 1.6, 0.05, 0.05); hall.box('gold', 0, x, 0.26, deskZ - 0.62, 1.6, 0.05, 0.05); for (const s of [-1, 1]) hall.box('gold', 0, x + s * 0.8, 0.56, deskZ - 0.62, 0.05, 0.65, 0.05); }
  [['axolotl', -2, '10'], ['capybara', 0, '10'], ['unicorn', 2, '9']].forEach(([id, x, n], i) => {
    hall.add('matte', H.soft, pouffe(), x, 0, deskZ + 1.35, 0, 0, 0, 1.1, 1.6, 1.1);
    const p = mesh(bakedPet(id), toy, x, 1.62, deskZ + 0.75, root, true); p.scale.setScalar(1.7); anim.pets.push({ p, y: 1.62, ph: i * 2.1, hop: true });
    const m = mesh(new THREE.CircleGeometry(0.30, 24), flat(canvasTex(128, 128, c => { c.fillStyle = hex(H.trim); c.beginPath(); c.arc(64, 64, 64, 0, TAU); c.fill(); c.fillStyle = '#fff6ea'; c.beginPath(); c.arc(64, 64, 55, 0, TAU); c.fill(); c.fillStyle = '#5a1f3f'; c.font = `700 62px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 64, 68); }), 0xf0e6dc, { side: THREE.DoubleSide }), x + 0.78, 1.72, deskZ - 0.25); m.rotation.y = Math.PI; hall.cyl('gold', 0, x + 0.78, 1.35, deskZ - 0.23, 0.03, 0.03, 0.5, 6);
  });
  colliders.push([-2.4, deskZ, 1.3], [0, deskZ, 1.3], [2.4, deskZ, 1.3]);
  for (const s of [-1, 1]) { tree(hall, s * 8.3, back + 2.3, 1.05); tree(hall, s * 5.1, 16.9, 1.05); }

  /* ---------------- Overhead ---------------- */
  const CH = { y: 7.3, z: 0.4 }, ch = new THREE.Group(); ch.position.set(0, CH.y, CH.z); root.add(ch);
  const garland = (z, sag, half, y) => { for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12, p = [s * (0.6 + t * (half - 0.6)), y - 4 * sag * t * (1 - t) - 0.5 * t, z]; pts.push(p); if (i) bulb(hall, ...p, 0.06); } hall.add('gold', 0, tubeAlong(pts, 0.014, 3)); } };
  if (H.light === 'chandelier') {
    const c = batch(); c.cyl('gold', 0, 0, 1.0, 0, 0.04, 0.04, 2.0, 6); c.orb('gold', 0, 0, 0.15, 0, 0.22); c.orb('gold', 0, 0, -0.55, 0, 0.15); c.ring('gold', 0, 0, -0.05, 0, 1.55, 0.05, 0, 36); c.ring('gold', 0, 0, 0.55, 0, 0.85, 0.045, 0, 28);
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12, x = Math.cos(a), z = Math.sin(a), at = (u, y, v) => [u, CH.y + y, CH.z + v];
      c.add('gold', 0, taperTube([[0, -0.4, 0], [x * 0.7, -0.62, z * 0.7], [x * 1.3, -0.4, z * 1.3], [x * 1.55, -0.02, z * 1.55]], 0.032, () => 1, { seg: 9, rad: 5 }));
      c.cyl('matte', H.cream, x * 1.55, 0.14, z * 1.55, 0.055, 0.055, 0.3, 7); bulb(c, x * 1.55, 0.38, z * 1.55, 0.085, at); if (i % 2) { c.cyl('matte', H.cream, x * 0.85, 0.66, z * 0.85, 0.05, 0.05, 0.2, 7); bulb(c, x * 0.85, 0.82, z * 0.85, 0.075, at); }
      for (let k = 0; k < 3; k++) { const q = a + (k / 3) * (TAU / 12); c.add('crystal', 0xffeef4, facet(new THREE.OctahedronGeometry(0.06)), Math.cos(q) * 1.55, -0.26 - 0.12 * Math.sin((k / 3) * Math.PI), Math.sin(q) * 1.55, 0, 0, 0, 1, 2, 1); }
      c.add('crystal', 0xffffff, facet(new THREE.OctahedronGeometry(0.06)), x * 0.85, 0.32, z * 0.85, 0, 0, 0, 1, 2.2, 1); c.add('crystal', 0xffffff, facet(new THREE.OctahedronGeometry(0.06)), x * 0.4, -0.74, z * 0.4, 0, 0, 0, 1, 2, 1);
    }
    c.pour(ch, mats); if (H.id === 'maison') for (const [z, sag] of [[-9.5, 1.0], [-3.6, 0.9], [7.2, 1.0]]) garland(z, sag, 9, 8.55);
  } else if (H.light === 'disco') {
    const tile = facet(new THREE.SphereGeometry(0.95, 20, 13)), ball = new THREE.MeshStandardMaterial({ color: 0xdfe6ff, metalness: 0.85, roughness: 0.14, envMapIntensity: 2.2, emissive: 0x6a4bd0, emissiveIntensity: 0.25 });
    mesh(tile, ball, 0, 0.2, 0, ch); hall.cyl('gold', 0, 0, 8.6, CH.z, 0.03, 0.03, 1.0, 6); for (const [x, y, z, k] of [[-5.4, 6.9, -7, 0.55], [5.4, 7.1, -4, 0.45], [-5, 7.2, 8, 0.45], [5.2, 6.8, 9, 0.55]]) { const m = mesh(tile, ball, x, y, z); m.scale.setScalar(k); anim.spin.push(m); hall.cyl('gold', 0, x, (y + h) / 2, z, 0.015, 0.015, h - y, 4); }
    // Floating neon stars
    [[-6.6, 5.4, -11, 0.7, 0xff62d2], [6.6, 5.7, -10.4, 0.6, 0x5cf0ff], [-5.4, 7.5, 4, 0.5, 0xffe66b], [5.4, 7.3, 5, 0.5, 0xff62d2], [-6.4, 6.4, 13, 0.6, 0x5cf0ff], [6.4, 6.2, 13.4, 0.55, 0xffe66b]].forEach(([x, y, z, r, c], i) => { const pts = []; for (let k = 0; k <= 10; k++) { const q = k % 2 ? r * 0.45 : r, a = -HALF + (k * Math.PI) / 5; pts.push([Math.cos(a) * q, -Math.sin(a) * q]); } const m = mesh(mergeGeos(pts.slice(1).map((p, k) => { const o = pts[k]; return place(cyl(0.045, 0.045, Math.hypot(p[0] - o[0], p[1] - o[1]) + 0.05, 5), (p[0] + o[0]) / 2, (p[1] + o[1]) / 2, 0, 0, 0, Math.atan2(p[1] - o[1], p[0] - o[0]) - HALF); })), new THREE.MeshBasicMaterial({ color: c }), x, y, z); m.userData.float = [y, i]; anim.spin.push(m); halos.push([x, y, z]); });
  } else {
    for (const [z, sag] of [[-9, 0.8], [-3.6, 0.8], [1.8, 0.8], [7.2, 0.8], [12.5, 0.8]]) garland(z, sag, 9.1, 8.3);
    for (const [x, y, z, r, c] of [[-3.4, 6.2, -6.5, 0.42, '#ffb36b'], [3.4, 6.4, -4, 0.36, '#ff8f7a'], [-3.6, 6.3, 4.5, 0.36, '#ffd98a'], [3.2, 6.1, 9.5, 0.42, '#ff9fb0'], [0, 6.5, 11, 0.38, '#ffc27a']]) { hall.add('glow', c, orb(r, 12, 8), x, y, z, 0, 0, 0, 1, 0.86, 1); hall.cyl('gold', 0, x, y + r * 0.86, z, r * 0.4, r * 0.4, 0.05, 10); hall.cyl('gold', 0, x, y + 0.75, z, 0.008, 0.008, 0.8, 4); halos.push([x, y, z]); }
  }
  hall.pour(root, mats, false, 10.6);

  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.Float32BufferAttribute(halos.flat(), 3));
  const halo = new THREE.Points(gGeo, new THREE.PointsMaterial({ map: dot, color: H.halo, size: 0.62, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); halo.frustumCulled = false; root.add(halo);
  const motes = makeCloud(H.motes.kind, H.motes.cols, open ? 90 : 70, { x: 18, y0: 0.6, y1: 7.6, z0: back + 1, z1: front - 1 }, { size: 0.16, opacity: 0.75 }); root.add(motes.points); T(motes.tex);

  /* Theatrical light: a key on the catwalk plus a pool in each run of wings */
  const L = H.look, key = new THREE.SpotLight(L.key, L.keyI, 0, 0.62, 0.85, 0); key.position.set(0, 8.6, 12); key.target.position.set(0, 0.6, 1.5); root.add(key, key.target);
  const lamps = [-1, 1].map(s => { const p = new THREE.PointLight(neon ? (s < 0 ? 0xff8fe0 : 0x8fe6ff) : H.halo, 34, 22, 1.5); p.position.set(s * 12.6, 5.4, -1); p.userData = { x: s * 12.6, col: p.color.getHex() }; root.add(p); return p; });
  const pool = mesh(new THREE.CircleGeometry(2.3, 32).rotateX(-HALF), new THREE.MeshBasicMaterial({ map: dot, color: 0xffc9a0, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0.36, 0);

  /** Everything that breathes. `who` is whoever the room is looking at, `me` the player. */
  let pulse = 0;
  function animate(dt, clock, { excited = false, who = null, me = null, eye = null, vanity = null } = {}) {
    ch.rotation.y = clock * 0.08;
    lamps.forEach((p, i) => {
      const on = vanity !== null && me && (me.x < 0) === (i === 0), u = p.userData; // flattering front light while she dresses
      if (on) p.position.set(me.x + Math.sin(vanity) * 4.2 - Math.cos(vanity) * 1.3, 3.3, me.z + Math.cos(vanity) * 4.2 + Math.sin(vanity) * 1.3); else p.position.set(u.x, 5.4, -1);
      u.vanity = on; if (on) p.color.set(0xfff0e2); p.intensity = on ? 17 : 34;
    });
    halo.material.opacity = 0.44 + Math.sin(clock * 2.3) * 0.07;
    anim.sway.forEach((d, i) => { d.rotation.z = Math.sin(clock * 0.9 + i) * 0.018; });
    anim.wings.forEach((r, i) => { const f = Math.sin(clock * 1.3 + i * 2) * 0.10; r.l.rotation.y = -0.24 - f; r.r.rotation.y = 0.24 + f; });
    anim.spin.forEach((m, i) => { m.rotation.y = clock * 0.5 + i; if (m.userData.float) m.position.y = m.userData.float[0] + Math.sin(clock * 0.9 + m.userData.float[1]) * 0.16; });
    displays.forEach((t, i) => { t.rotation.y = clock * 0.6 + i; });
    const near = me && me.x > 11 && me.z > SPLIT[0] && me.z < SPLIT[1];
    anim.pets.forEach(({ p, y, ph, hop, lounge }) => { const joy = (excited && hop) || (near && lounge); p.position.y = y + (joy ? Math.abs(Math.sin(clock * 6 + ph)) * 0.24 : Math.sin(clock * 1.8 + ph) * 0.018); p.rotation.z = Math.sin(clock * (joy ? 7 : 1.4) + ph) * (joy ? 0.10 : 0.04); });
    for (const p of press) {
      p.m.visible = !eye || Math.hypot(eye.x - p.x, eye.z - p.z) > 6; // never block the explorer's view
      const tx = who ? who.x : 0, tz = who ? who.z : -6, want = Math.atan2(-(tx - p.x), -(tz - p.z)), d = want - p.m.rotation.y;
      p.m.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 5); p.m.position.y = excited ? Math.abs(Math.sin(clock * 3.4 + p.ph)) * 0.05 : 0; p.m.rotation.z = Math.sin(clock * 1.5 + p.ph) * 0.03;
      if (p.f.visible) { p.f.material.opacity -= dt * 5.5; if (p.f.material.opacity <= 0.02) p.f.visible = false; }
    }
    const k = 1 + Math.sin(clock * 2.4) * 0.025; for (const st of stations) if (st.ring) st.ring.scale.set(k, 1, k);
    markMat.opacity = 0.62 + Math.sin(clock * 2.4) * 0.25;
    motes.update(dt, clock);
    pulse = Math.max(0, pulse - dt * 6); key.intensity = L.keyI * (1 + pulse * 0.6);
  }
  /** Fire `n` flashguns. Returns nothing; the viewport veil and shutter sound are the caller's job. */
  function flash(n = 1, who = null, bright = true) {
    const near = who ? [...press].sort((a, b) => Math.abs(a.z - who.z) - Math.abs(b.z - who.z)).slice(0, 5) : press;
    for (let i = 0; i < n; i++) {
      const p = near[Math.floor(Math.random() * near.length)], a = p.m.rotation.y;
      p.f.position.set(p.x - Math.sin(a) * 0.62 * p.k, 1.62 * p.k, p.z - Math.cos(a) * 0.62 * p.k); p.f.scale.setScalar(2.0 + Math.random() * 1.1); p.f.material.opacity = 1; p.f.visible = true;
    }
    if (bright) pulse = 1;
  }
  function dispose() { root.traverse(o => { if (o.isMesh || o.isPoints) o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); }); [...textures, ...Object.values(loom)].forEach(t => t.dispose()); }
  return { house: H, stations, colliders, pool, sign, backdrop, footMat, footHalo, key, lamps, press, booth, animate, flash, dress, dispose };
}
