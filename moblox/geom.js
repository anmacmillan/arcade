// Moblox — Shared Sculpted Bevelled Rounded-Corner 3D Platform Geometry Helper
import * as THREE from './three.module.js';

const geoCache = new Map();

/**
 * Creates a smooth rounded-corner, bevelled pillow/toy-style 3D block centred at (0,0,0)
 * with exact bounding box (w, h, d) and clean top-down UVs in [0..w/2, 0..d/2].
 */
export function makeRoundedBlockGeo(w, h, d, radius = 0.36) {
  const r = Math.min(radius, w * 0.28, d * 0.28);
  const bev = Math.min(0.14, h * 0.24, r * 0.55);
  const key = `${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}_${r.toFixed(2)}_${bev.toFixed(2)}`;
  if (geoCache.has(key)) return geoCache.get(key);

  const hw = Math.max(0.1, w / 2 - bev);
  const hd = Math.max(0.1, d / 2 - bev);
  const rr = Math.min(r, hw * 0.85, hd * 0.85);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + rr, -hd);
  shape.lineTo(hw - rr, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
  shape.lineTo(hw, hd - rr);
  shape.quadraticCurveTo(hw, hd, hw - rr, hd);
  shape.lineTo(-hw + rr, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
  shape.lineTo(-hw, -hd + rr);
  shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);

  const depth = Math.max(0.06, h - bev * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bev,
    bevelSize: bev,
    bevelSegments: 2,
    curveSegments: 4,
  });

  // Rotate so extrusion lies along Y (horizontal platform) and centre at origin
  geo.rotateX(-Math.PI / 2);
  geo.center();

  // Normalize planar UVs across top/bottom so grass, studs, conveyors & lava tile seamlessly!
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  if (pos && uv) {
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const pz = pos.getZ(i);
      uv.setXY(i, (px + w / 2) / w, (pz + d / 2) / d);
    }
    uv.needsUpdate = true;
  }

  geo.computeVertexNormals();
  geoCache.set(key, geo);
  return geo;
}

/* -------- Sculpting helpers (hair locks, pleated gowns, merged one-draw-call props) -------- */

/** Merge geometries into one (position, normal, uv and optional vertex colour). Parts: geo | [geo, hexColour]. */
export function mergeGeos(parts, useColor = false) {
  const P = [], N = [], U = [], C = [], I = [];
  let base = 0;
  const col = new THREE.Color();
  for (const part of parts) {
    const geo = Array.isArray(part) ? part[0] : part;
    if (Array.isArray(part)) col.set(part[1]); else col.setRGB(1, 1, 1);
    const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, c = geo.attributes.color;
    for (let i = 0; i < p.count; i++) {
      P.push(p.getX(i), p.getY(i), p.getZ(i));
      N.push(n.getX(i), n.getY(i), n.getZ(i));
      U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
      if (useColor) C.push(c ? c.getX(i) : col.r, c ? c.getY(i) : col.g, c ? c.getZ(i) : col.b);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) I.push(geo.index.getX(i) + base);
    else for (let i = 0; i < p.count; i++) I.push(i + base);
    base += p.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  if (useColor) out.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  out.setIndex(I);
  return out;
}

/** Average the normals of coincident vertices so sphere / tube / lathe seams disappear. */
export function weldNormals(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, seen = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 5000)).join();
    const e = seen.get(k);
    if (e) { e.x += n.getX(i); e.y += n.getY(i); e.z += n.getZ(i); e.ids.push(i); }
    else seen.set(k, { x: n.getX(i), y: n.getY(i), z: n.getZ(i), ids: [i] });
  }
  for (const e of seen.values()) {
    if (e.ids.length < 2) continue;
    const l = Math.hypot(e.x, e.y, e.z) || 1;
    for (const i of e.ids) n.setXYZ(i, e.x / l, e.y / l, e.z / l);
  }
  return geo;
}

/** Move / rotate / scale a geometry in one call and return it. */
export function place(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  geo.applyMatrix4(new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz)
  ));
  return geo;
}

/**
 * A soft tapered tube through `pts` ([x,y,z] arrays): hair locks, arms, ribbons.
 * `taper(t)` scales the radius along the length; `shade(t)` optionally writes a vertex-colour brightness.
 */
export function taperTube(pts, radius, taper, { seg = 18, rad = 9, flatZ = 1, shade = null } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, seg, radius, rad, false);
  const pos = geo.attributes.position;
  const cols = shade ? new Float32Array(pos.count * 3) : null;
  const c = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, c);
    const k = taper(i / seg);
    for (let j = 0; j <= rad; j++) {
      const id = i * (rad + 1) + j;
      pos.setXYZ(id,
        c.x + (pos.getX(id) - c.x) * k,
        c.y + (pos.getY(id) - c.y) * k,
        c.z + (pos.getZ(id) - c.z) * k * flatZ);
      if (cols) {
        const b = shade(i / seg) * (1 + 0.05 * Math.cos((j / rad) * Math.PI * 6));
        cols[id * 3] = cols[id * 3 + 1] = cols[id * 3 + 2] = b;
      }
    }
  }
  if (cols) geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return weldNormals(geo);
}

/**
 * Lathe with fabric pleats. `profile` is [radius, y] pairs from hem to waist.
 * `amp(t)` = pleat depth (t 0 at hem, 1 at waist); `hem` lifts the hemline into scallops.
 */
export function pleatedLathe(profile, { folds = 12, amp = () => 0, seg = 96, sharp = false, hem = 0, su = 4, sv = 1, flatZ = 1 } = {}) {
  const smooth = new THREE.SplineCurve(profile.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(profile.length * 3);
  const geo = new THREE.LatheGeometry(smooth, seg);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const y0 = profile[0][1], y1 = profile[profile.length - 1][1];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(x, z), t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
    const w = sharp ? Math.asin(Math.sin(folds * a)) / (Math.PI / 2) : Math.cos(folds * a);
    const k = 1 + amp(t) * w;
    pos.setXYZ(i, x * k, y + hem * (1 - t) * (1 - t) * (0.5 - 0.5 * Math.cos(folds * a)), z * k * flatZ);
    uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  }
  geo.computeVertexNormals();
  return weldNormals(geo);
}
