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
