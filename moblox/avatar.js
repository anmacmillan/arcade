// Moblox — Sculpted kawaii avatar assembly & animation, 12 plump Adopt-Me pets, 6 gears & OOF ragdoll
import * as THREE from './three.module.js';
import { rnd } from './state.js';
import { mergeGeos, place } from './geom.js';
import { sharedGeo, softMat, getFaceTex, hairParts, bowGeo, buildHat, buildWings, buildGarment } from './couture.js';

function makeNametagTex(name, rebirths = 0, isSister = false, boutique = false) {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 84;
  const g = c.getContext('2d');
  const label = (rebirths > 0 ? `👑${rebirths} ` : '') + (name || 'Player');
  g.font = '900 32px "Avenir Next", "Trebuchet MS", sans-serif';
  const tw = Math.min(340, g.measureText(label).width + 36);
  const rx = (384 - tw) / 2;
  g.fillStyle = isSister ? 'rgba(20, 92, 76, 0.84)' : 'rgba(14, 18, 34, 0.76)';
  g.strokeStyle = rebirths > 0 ? '#ffd44d' : isSister ? '#5ef3a0' : 'rgba(255,255,255,0.35)';
  g.lineWidth = 4;
  g.beginPath(); g.roundRect(rx, 14, tw, 56, 20); g.fill(); g.stroke();
  g.fillStyle = rebirths > 0 ? '#ffe87c' : '#ffffff';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, 192, 43, tw - 20);
  if (boutique) { // ivory place card for the winners' podium
    g.fillStyle = '#fff7ec'; g.strokeStyle = '#d3a04e';
    g.beginPath(); g.roundRect(rx, 14, tw, 56, 20); g.fill(); g.stroke();
    g.fillStyle = '#5a1f3f'; g.fillText(label, 192, 43, tw - 20);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSpeechTex(text) {
  const c = document.createElement('canvas');
  c.width = 440; c.height = 128;
  const g = c.getContext('2d');
  const clean = String(text || '').slice(0, 38);
  g.font = '800 28px "Avenir Next", "Trebuchet MS", sans-serif';
  const tw = Math.max(120, Math.min(416, g.measureText(clean).width + 44));
  const rx = (440 - tw) / 2;
  g.fillStyle = 'rgba(255, 255, 255, 0.96)';
  g.strokeStyle = '#1d243b'; g.lineWidth = 5;
  g.beginPath(); g.roundRect(rx, 10, tw, 76, 22); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(206, 84); g.lineTo(220, 110); g.lineTo(234, 84); g.closePath(); g.fill();
  g.strokeStyle = '#1d243b'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(206, 86); g.lineTo(220, 110); g.lineTo(234, 86); g.stroke();
  g.fillStyle = '#15192d'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(clean, 220, 49, tw - 26);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCoilMesh(hex) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.65, roughness: 0.2 });
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.036, 8, 20), mat);
    ring.rotation.x = Math.PI / 2 + 0.14;
    ring.position.y = -0.14 - i * 0.11;
    grp.add(ring);
  }
  return grp;
}

function makeColaMesh() {
  const grp = new THREE.Group();
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 14), new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.25, metalness: 0.25 }));
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.09, 14), new THREE.MeshBasicMaterial({ color: 0xffd44d }));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 14), new THREE.MeshStandardMaterial({ color: 0xe8eef8, metalness: 0.6, roughness: 0.2 }));
  top.position.y = 0.15;
  grp.add(can, band, top);
  grp.position.set(0, -0.62, -0.14);
  grp.rotation.x = 0.35;
  return grp;
}

function makeCarpetMesh() {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 2.08), new THREE.MeshStandardMaterial({ color: 0x9b30ff, emissive: 0x3b0a75, emissiveIntensity: 0.4, roughness: 0.35 }));
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 1.78), new THREE.MeshBasicMaterial({ color: 0xffd44d }));
  const inner = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.11, 1.44), new THREE.MeshBasicMaterial({ color: 0xff5fa2 }));
  grp.add(base, trim, inner);
  // Corner tassels
  const tMat = new THREE.MeshBasicMaterial({ color: 0xffe46b });
  for (const [tx, tz] of [[-0.72, -1.02], [0.72, -1.02], [-0.72, 1.02], [0.72, 1.02]]) {
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), tMat);
    t.position.set(tx, 0, tz); grp.add(t);
  }
  grp.position.set(0, 0.06, 0);
  return grp;
}

function makeGrappleMesh() {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 6, 10), new THREE.MeshStandardMaterial({ color: 0x2f3b58, metalness: 0.4, roughness: 0.3 }));
  body.rotation.x = Math.PI / 2;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 8), new THREE.MeshBasicMaterial({ color: 0x5ef3a0 }));
  tip.rotation.x = -Math.PI / 2;
  tip.position.z = -0.32;
  grp.add(body, tip);
  grp.position.set(0, -0.62, -0.18);
  return grp;
}

function makeBalloonsMesh() {
  const grp = new THREE.Group();
  const cols = [0xff5fa2, 0xffd44d, 0x4dc8ff];
  const offs = [[-0.28, 1.35, -0.05], [0.0, 1.6, 0.1], [0.28, 1.35, -0.05]];
  const stringMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  offs.forEach(([bx, by, bz], i) => {
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, by, 4), stringMat);
    str.position.set(bx * 0.5, by * 0.5, bz * 0.5);
    grp.add(str);
    const bal = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 14, 12),
      new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.14, metalness: 0.12 })
    );
    bal.scale.set(0.92, 1.14, 0.92);
    bal.position.set(bx, by + 0.22, bz);
    grp.add(bal);
  });
  grp.position.set(0.56, 1.35, 0.0);
  return grp;
}

/* -------- Smooth Plump Adopt-Me-Style 3D Pets (12 Pets!) -------- */
export function buildPetMesh(petId) {
  const petGrp = new THREE.Group();
  const eyeM = new THREE.MeshBasicMaterial({ color: 0x161426 });
  const shineM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushM = new THREE.MeshBasicMaterial({ color: 0xff85b3, transparent: true, opacity: 0.65 });

  const addCuteFace = (dx = 0.12, y = 0.05, z = -0.27, eyeCol = null) => {
    const mat = eyeCol ? new THREE.MeshBasicMaterial({ color: eyeCol }) : eyeM;
    for (const sx of [-dx, dx]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mat);
      e.position.set(sx, y, z); petGrp.add(e);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), shineM);
      sh.position.set(sx - 0.016, y + 0.022, z - 0.04); petGrp.add(sh);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), blushM);
      bl.scale.set(1.2, 0.65, 0.4);
      bl.position.set(sx + (sx < 0 ? -0.05 : 0.05), y - 0.065, z + 0.02); petGrp.add(bl);
    }
  };

  if (petId === 'ghost') {
    const gMat = new THREE.MeshStandardMaterial({ color: 0xebfaff, emissive: 0x70d6ff, emissiveIntensity: 0.25, transparent: true, opacity: 0.9, roughness: 0.2 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.22, 8, 14), gMat);
    petGrp.add(body);
    addCuteFace(0.11, 0.08, -0.24, 0x16243d);
  } else if (petId === 'bat') {
    const bMat = new THREE.MeshStandardMaterial({ color: 0x452070, roughness: 0.35 });
    petGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), bMat));
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 8), bMat);
      ear.position.set(sx * 0.14, 0.26, 0); ear.rotation.z = -sx * 0.22; petGrp.add(ear);
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), bMat);
      w.scale.set(1.3, 0.55, 0.18); w.position.set(sx * 0.36, 0.04, 0.04); petGrp.add(w);
    }
    addCuteFace(0.1, 0.05, -0.24, 0xff5232);
  } else if (petId === 'kitty') {
    const kMat = new THREE.MeshStandardMaterial({ color: 0xffb8dc, roughness: 0.32 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), kMat);
    body.scale.set(1.05, 0.94, 1.08); petGrp.add(body);
    for (const sx of [-0.15, 0.15]) {
      const ke = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 8), kMat);
      ke.position.set(sx, 0.26, -0.02); ke.rotation.z = -sx * 1.1; petGrp.add(ke);
    }
    addCuteFace(0.11, 0.04, -0.27);
  } else if (petId === 'corgi') {
    const fur = new THREE.MeshStandardMaterial({ color: 0xf4a259, roughness: 0.38 });
    const white = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.26, 8, 12), fur);
    body.rotation.x = Math.PI / 2; petGrp.add(body);
    const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), white);
    ruff.position.set(0, -0.06, -0.18); petGrp.add(ruff);
    for (const sx of [-0.15, 0.15]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 8), fur);
      ear.position.set(sx, 0.26, -0.14); ear.rotation.z = -sx * 0.9; petGrp.add(ear);
    }
    addCuteFace(0.11, 0.07, -0.34);
  } else if (petId === 'capybara') {
    const cMat = new THREE.MeshStandardMaterial({ color: 0xa67346, roughness: 0.42 });
    const snoutM = new THREE.MeshStandardMaterial({ color: 0x7a502f, roughness: 0.42 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.3, 8, 14), cMat);
    body.rotation.x = Math.PI / 2; petGrp.add(body);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), snoutM);
    snout.scale.set(1.05, 0.78, 0.9); snout.position.set(0, -0.03, -0.34); petGrp.add(snout);
    const orange = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshStandardMaterial({ color: 0xff9f1c, roughness: 0.25 }));
    orange.position.set(0, 0.32, -0.06); petGrp.add(orange);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0x2ec4b6 }));
    leaf.scale.set(1.4, 0.4, 0.8); leaf.position.set(0.07, 0.43, -0.06); petGrp.add(leaf);
    addCuteFace(0.13, 0.08, -0.34);
  } else if (petId === 'axolotl') {
    const aMat = new THREE.MeshStandardMaterial({ color: 0xffb8df, roughness: 0.28 });
    const gillM = new THREE.MeshStandardMaterial({ color: 0xff4d94, emissive: 0x7a0d3c, emissiveIntensity: 0.3, roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), aMat);
    body.scale.set(1.12, 0.92, 1.15); petGrp.add(body);
    for (const sx of [-1, 1]) {
      for (const gy of [-0.08, 0.05, 0.17]) {
        const gill = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.18, 6, 8), gillM);
        gill.rotation.z = Math.PI / 2 + sx * gy * 1.4;
        gill.position.set(sx * 0.34, gy, -0.04); petGrp.add(gill);
      }
    }
    addCuteFace(0.13, 0.04, -0.3);
  } else if (petId === 'boba') {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.52, 16), new THREE.MeshStandardMaterial({ color: 0xf0cfa0, roughness: 0.2, transparent: true, opacity: 0.94 }));
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xff78b8, roughness: 0.2 }));
    lid.position.y = 0.24;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 10), new THREE.MeshBasicMaterial({ color: 0x38d6ff }));
    straw.position.set(0.05, 0.42, 0); straw.rotation.z = -0.18;
    petGrp.add(cup, lid, straw);
    for (const [px, pz] of [[-0.08, -0.14], [0.09, -0.14], [0, -0.16]]) {
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), eyeM);
      pearl.position.set(px, -0.17, pz); petGrp.add(pearl);
    }
    addCuteFace(0.09, 0.06, -0.23);
  } else if (petId === 'penguin') {
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a3960, roughness: 0.3 });
    const belly = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.22, 8, 14), dark);
    petGrp.add(body);
    const bel = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), belly);
    bel.scale.set(0.85, 1.05, 0.5); bel.position.set(0, -0.05, -0.18); petGrp.add(bel);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 8), new THREE.MeshBasicMaterial({ color: 0xffa62b }));
    beak.rotation.x = -Math.PI / 2; beak.position.set(0, 0.05, -0.29); petGrp.add(beak);
    addCuteFace(0.11, 0.12, -0.24);
  } else if (petId === 'unicorn') {
    const uMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.24 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), uMat);
    body.scale.set(0.98, 0.96, 1.15); petGrp.add(body);
    const mane = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff85d8 }));
    mane.position.set(0, 0.22, 0.12); petGrp.add(mane);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.36, 10), new THREE.MeshStandardMaterial({ color: 0xffd740, emissive: 0xaa7700, emissiveIntensity: 0.4, metalness: 0.4, roughness: 0.2 }));
    horn.position.set(0, 0.34, -0.16); horn.rotation.x = -0.35; petGrp.add(horn);
    addCuteFace(0.12, 0.05, -0.3);
  } else if (petId === 'dragon') {
    const dMat = new THREE.MeshStandardMaterial({ color: 0x6b3cff, roughness: 0.28 });
    const wingM = new THREE.MeshStandardMaterial({ color: 0xff6e40, emissive: 0x802000, emissiveIntensity: 0.3, roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), dMat);
    body.scale.set(1.0, 0.94, 1.16); petGrp.add(body);
    for (const sx of [-1, 1]) {
      const dw = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), wingM);
      dw.scale.set(1.35, 0.55, 0.16); dw.position.set(sx * 0.4, 0.1, 0.06); petGrp.add(dw);
    }
    addCuteFace(0.12, 0.06, -0.3, 0xffe46b);
  } else if (petId === 'kitsune') {
    const kMat = new THREE.MeshStandardMaterial({ color: 0xfff2fa, roughness: 0.25 });
    const tipM = new THREE.MeshStandardMaterial({ color: 0xff4da6, emissive: 0x801050, emissiveIntensity: 0.4, roughness: 0.25 });
    petGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), kMat));
    for (const sx of [-0.15, 0.15]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 8), tipM);
      ear.position.set(sx, 0.32, -0.04); ear.rotation.z = -sx * 0.8; petGrp.add(ear);
    }
    for (const tx of [-0.2, 0, 0.2]) {
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.28, 6, 8), tx === 0 ? tipM : kMat);
      tail.position.set(tx, 0.12, 0.34); tail.rotation.x = 0.55; petGrp.add(tail);
    }
    addCuteFace(0.11, 0.05, -0.26, 0x38d6ff);
  } else if (petId === 'phoenix') {
    const pMat = new THREE.MeshStandardMaterial({ color: 0xff6a2b, emissive: 0xaa2800, emissiveIntensity: 0.45, roughness: 0.22 });
    petGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), pMat));
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 8), new THREE.MeshBasicMaterial({ color: 0xffe44d }));
    crest.position.set(0, 0.36, -0.04); petGrp.add(crest);
    const wCols = [0xff4da6, 0xffd44d, 0x4dff9b, 0x4dc8ff];
    for (const sx of [-1, 1]) {
      const w1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({ color: wCols[sx > 0 ? 0 : 2] }));
      w1.scale.set(1.4, 0.45, 0.14); w1.position.set(sx * 0.44, 0.12, 0.04); petGrp.add(w1);
      const w2 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: wCols[sx > 0 ? 1 : 3] }));
      w2.scale.set(1.3, 0.38, 0.12); w2.position.set(sx * 0.38, -0.08, 0.06); petGrp.add(w2);
    }
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfff59d }));
    halo.rotation.x = Math.PI / 2; halo.position.y = 0.52; petGrp.add(halo);
    addCuteFace(0.11, 0.06, -0.26, 0xffffff);
  }
  petGrp.position.set(1.18, 1.92, 0.25);
  return petGrp;
}

/* -------- Sculpted character builder: big kawaii head, tapered limbs, real garments -------- */
const HEAD_SCALE = 1.16; // chibi proportions
export function buildRobloxAvatar(style, eq = {}, opts = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Clothes, arms & legs
  const { skin, cape, armOut, lArm, rArm, lLeg, rLeg } = buildGarment(body, style);

  // Visible 3D Gears
  const speedCoil = makeCoilMesh(0xff3048); speedCoil.visible = eq.gear === 'speed'; rArm.add(speedCoil);
  const gravCoil = makeCoilMesh(0x38d6ff); gravCoil.visible = eq.gear === 'gravity'; rArm.add(gravCoil);
  const colaCan = makeColaMesh(); colaCan.visible = eq.gear === 'cola'; rArm.add(colaCan);
  const grappleGun = makeGrappleMesh(); grappleGun.visible = eq.gear === 'grapple'; rArm.add(grappleGun);
  const carpetMesh = makeCarpetMesh(); carpetMesh.visible = eq.gear === 'carpet'; body.add(carpetMesh);
  const balloonsMesh = makeBalloonsMesh(); balloonsMesh.visible = eq.gear === 'balloons'; body.add(balloonsMesh);

  // Head
  const headGrp = new THREE.Group();
  headGrp.position.y = 1.98; headGrp.scale.setScalar(HEAD_SCALE); body.add(headGrp);
  const head = new THREE.Mesh(sharedGeo('head', () => mergeGeos([
    place(new THREE.SphereGeometry(0.35, 40, 28), 0, 0, 0, 0, 0, 0, 1.04, 1.02, 0.98),
    place(new THREE.SphereGeometry(0.030, 14, 10), 0, -0.085, -0.325, 0, 0, 0, 1.1, 0.7, 0.9),
  ])), skin);
  headGrp.add(head);
  const faceMat = softMat(0xffffff, { map: getFaceTex(), transparent: true, roughness: 0.35, depthWrite: false, envMapIntensity: 0.2 });
  headGrp.add(new THREE.Mesh(sharedGeo('face', () => place(
    new THREE.SphereGeometry(0.356, 28, 20, Math.PI * 1.18, Math.PI * 0.64, Math.PI * 0.34, Math.PI * 0.48),
    0, 0, 0, 0, 0, 0, 1.04, 1.02, 0.98)), faceMat));

  // Hair (twin tails hang on their own pivots so they bounce)
  const hairMat = softMat(style.hair || '#ffd873', { vertexColors: true, roughness: 0.46, envMapIntensity: 0.5 });
  const hair = hairParts(style.hairstyle);
  headGrp.add(new THREE.Mesh(hair.still, hairMat));
  const tails = hair.sway.map(t => {
    const p = new THREE.Group();
    p.position.set(...t.pivot); p.userData.side = t.side;
    p.add(new THREE.Mesh(t.geo, hairMat));
    const bow = new THREE.Mesh(bowGeo(false), softMat(style.shirt || '#ff6ab5', { roughness: 0.4 }));
    bow.scale.setScalar(0.56); bow.position.set(t.side * 0.065, 0.05, -0.165); bow.rotation.set(0.1, -t.side * 0.72, t.side * 0.2);
    p.add(bow); headGrp.add(p);
    return p;
  });
  const hatGrp = buildHat(eq.hat, style.hair || '#ffd873');
  headGrp.add(hatGrp);

  // Painted wings
  let lWing = null, rWing = null;
  if (eq.wings && eq.wings !== 'none') {
    const w = buildWings(eq.wings);
    lWing = w.l; rWing = w.r;
    const back = cape ? 0.40 : 0.21;
    lWing.position.set(-0.07, 1.34, back); rWing.position.set(0.07, 1.34, back);
    body.add(lWing, rWing);
  }

  let petGrp = null;
  if (eq.pet && eq.pet !== 'none') {
    petGrp = buildPetMesh(eq.pet);
    root.add(petGrp);
  }

  let nametagSprite = null;
  if (opts.showNametag !== false) {
    const ntTex = makeNametagTex(opts.name || style.name || 'Player', opts.rebirths || 0, !!opts.isSister, !!opts.boutique);
    nametagSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: ntTex, transparent: true, depthTest: false }));
    nametagSprite.position.set(0, eq.hat === 'witch' ? 3.52 : 3.02, 0);
    nametagSprite.scale.set(1.9, 0.42, 1);
    nametagSprite.renderOrder = 5;
    root.add(nametagSprite);
  }

  const speechSprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
  speechSprite.visible = false;
  speechSprite.position.set(0, 3.84, 0);
  speechSprite.scale.set(3.4, 0.98, 1);
  speechSprite.renderOrder = 6;
  root.add(speechSprite);

  const av = {
    root, body, headGrp, lLeg, rLeg, lArm, rArm, lWing, rWing, petGrp,
    cape, tails, faceMat, armOut, blinkSeed: Math.random() * 4,
    gearMeshes: { speed: speedCoil, gravity: gravCoil, cola: colaCan, carpet: carpetMesh, grapple: grappleGun, balloons: balloonsMesh },
    nametagSprite,
    speechSprite,
    speechTimer: 0,
    setNametag(name, rebirths = 0, isSister = !!opts.isSister) {
      if (!nametagSprite) return;
      nametagSprite.material.map?.dispose();
      nametagSprite.material.map = makeNametagTex(name, rebirths, isSister);
      nametagSprite.material.needsUpdate = true;
    },
    setSpeech(text, secs = 4.2) {
      if (!text) {
        speechSprite.visible = false;
        av.speechTimer = 0;
        return;
      }
      speechSprite.material.map?.dispose();
      speechSprite.material.map = makeSpeechTex(text);
      speechSprite.material.needsUpdate = true;
      speechSprite.visible = true;
      av.speechTimer = secs;
    },
  };

  // Crisp real-time shadows on every solid part
  body.traverse(obj => {
    if (obj.isMesh && !obj.material?.transparent) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return av;
}

/** Free the per-avatar GPU buffers (pets, gears, name tags). Sculpted parts are shared and stay cached. */
export function disposeAvatar(av) {
  if (!av) return;
  av.root.traverse(o => { if (o.isMesh && !o.geometry.userData.shared) o.geometry.dispose(); });
  av.nametagSprite?.material.map?.dispose();
  av.speechSprite.material.map?.dispose();
}

export function animateAvatar(av, st, dt, clock) {
  if (!av) return;
  const { body, headGrp, lLeg, rLeg, lArm, rArm, lWing, rWing, petGrp, gearMeshes, armOut, cape, tails } = av;

  if (av.speechTimer > 0) {
    av.speechTimer -= dt;
    if (av.speechTimer <= 0) av.speechSprite.visible = false;
  }

  const targetHead = HEAD_SCALE * (st.bigHead ? 2.0 : 1.0);
  const curS = headGrp.scale.x + (targetHead - headGrp.scale.x) * Math.min(1, dt * 8);
  headGrp.scale.set(curS, curS, curS);
  headGrp.position.y = 1.98 + (curS - HEAD_SCALE) * 0.32;
  headGrp.rotation.set(0, 0, 0);
  const blink = (clock + av.blinkSeed) % 3.6 < 0.13;
  if (av.blinking !== blink) { av.blinking = blink; av.faceMat.map = getFaceTex(blink); }

  body.position.y = 0;
  body.rotation.set(0, 0, 0);

  if (st.emote === 'dance') {
    const b = Math.sin(clock * 9), b2 = Math.cos(clock * 9);
    body.position.y = Math.abs(b) * 0.22;
    body.rotation.z = b * 0.16;
    lArm.rotation.set(-1.6 + b * 0.8, 0, -0.4);
    rArm.rotation.set(-1.6 - b * 0.8, 0, 0.4);
    lLeg.rotation.set(b2 * 0.45, 0, 0);
    rLeg.rotation.set(-b2 * 0.45, 0, 0);
  } else if (st.emote === 'wave') {
    lArm.rotation.set(0, 0, 0);
    rArm.rotation.set(-2.6, 0, 0.25 + Math.sin(clock * 12) * 0.42);
    lLeg.rotation.set(0, 0, 0);
    rLeg.rotation.set(0, 0, 0);
  } else if (st.emote === 'cheer') {
    const hop = Math.abs(Math.sin(clock * 10));
    body.position.y = hop * 0.38;
    lArm.rotation.set(-2.85, 0, -0.25);
    rArm.rotation.set(-2.85, 0, 0.25);
    lLeg.rotation.set(0.2 * hop, 0, 0);
    rLeg.rotation.set(-0.2 * hop, 0, 0);
  } else if (st.emote === 'starPose') {
    // Glamorous Dress-to-Impress runway pose (hip tilt, one arm raised sparkling!)
    body.rotation.z = 0.08 * Math.sin(clock * 3);
    body.rotation.y = Math.sin(clock * 2.5) * 0.22;
    lArm.rotation.set(-0.15, 0, -0.95);
    rArm.rotation.set(-0.25, 0, 2.55 + Math.sin(clock * 5) * 0.08);
    headGrp.rotation.set(0, 0, -0.10);
    lLeg.rotation.set(0.18, 0, -0.14);
    rLeg.rotation.set(-0.14, 0, 0.14);
  } else if (st.emote === 'sit') {
    body.position.y = -0.34;
    lLeg.rotation.set(-1.45, 0, -0.12);
    rLeg.rotation.set(-1.45, 0, 0.12);
    lArm.rotation.set(-0.35, 0, -0.18);
    rArm.rotation.set(-0.35, 0, 0.18);
  } else if (st.emote === 'flip') {
    const p = Math.min(1, (st.emoteT || 0) / 0.72);
    body.position.y = Math.sin(p * Math.PI) * 1.15;
    body.rotation.x = -p * Math.PI * 2;
    lArm.rotation.set(-2.2, 0, 0);
    rArm.rotation.set(-2.2, 0, 0);
    lLeg.rotation.set(0.4, 0, 0);
    rLeg.rotation.set(0.4, 0, 0);
  } else if (st.climbing) {
    const cl = Math.sin(clock * 14);
    lArm.rotation.set(-2.2 + cl * 0.7, 0, 0);
    rArm.rotation.set(-2.2 - cl * 0.7, 0, 0);
    lLeg.rotation.set(-cl * 0.6, 0, 0);
    rLeg.rotation.set(cl * 0.6, 0, 0);
  } else {
    const sw = st.onGround && st.moving ? Math.sin(st.walkPh || 0) * 0.72 : 0;
    lLeg.rotation.set(sw, 0, 0);
    rLeg.rotation.set(-sw, 0, 0);
    if (st.carpetActive) {
      lArm.rotation.set(-0.35, 0, -0.55);
      rArm.rotation.set(-0.35, 0, 0.55);
      body.position.y = 0.12 + Math.sin(clock * 7) * 0.08;
    } else if (st.balloonActive) {
      lArm.rotation.set(-0.5, 0, -0.35);
      rArm.rotation.set(-2.7, 0, 0.12);
    } else if (!st.onGround) {
      lArm.rotation.set(-2.35, 0, 0);
      rArm.rotation.set(-2.35, 0, 0);
    } else {
      const sway = Math.sin(clock * 2.1) * 0.025;
      lArm.rotation.set(-sw * 0.8, 0, -armOut - sway);
      rArm.rotation.set(sw * 0.8, 0, armOut + sway);
      if (st.strut && st.moving) {
        // Catwalk strut: hip sway, one hand swinging, chin up
        const h = Math.sin(st.walkPh || 0);
        body.rotation.z = h * 0.055;
        body.rotation.y = h * 0.13;
        headGrp.rotation.set(0.04, -h * 0.10, -h * 0.05);
      } else if (!st.moving) {
        // Breathing idle with a soft head tilt
        body.position.y = Math.sin(clock * 2.1) * 0.010;
        headGrp.rotation.set(0, Math.sin(clock * 0.7) * 0.06, Math.sin(clock * 0.9) * 0.045);
      }
    }
  }
  if (cape) cape.rotation.x = st.moving ? 0.16 + Math.sin((st.walkPh || 0) * 2) * 0.05 : Math.sin(clock * 1.6) * 0.018;
  if (tails) for (const t of tails) {
    const s = t.userData.side;
    t.rotation.z = s * (st.moving ? 0.16 + Math.sin((st.walkPh || 0) * 2 + 0.6) * 0.13 : Math.sin(clock * 1.8 + s) * 0.03);
    t.rotation.x = st.moving ? 0.14 : 0;
  }

  if (st.colaSipT > 0) rArm.rotation.set(-2.15, -0.4, 0);

  if (gearMeshes?.carpet) {
    gearMeshes.carpet.position.y = st.carpetActive ? 0.04 + Math.sin(clock * 10) * 0.06 : 0.02;
    gearMeshes.carpet.rotation.z = st.carpetActive ? Math.sin(clock * 6) * 0.08 : 0;
  }
  if (gearMeshes?.balloons?.visible) {
    gearMeshes.balloons.position.y = 1.35 + Math.sin(clock * 5) * 0.1;
    gearMeshes.balloons.rotation.z = Math.sin(clock * 3.2) * 0.08;
  }

  if (lWing && rWing) {
    const flap = Math.sin(clock * (st.onGround ? 2.6 : 15)) * (st.onGround ? 0.14 : 0.55);
    lWing.rotation.y = 0.24 + flap;
    rWing.rotation.y = -0.24 - flap;
  }

  if (petGrp) {
    petGrp.position.y = 1.94 + Math.sin(clock * 4.2) * 0.22;
    petGrp.rotation.y = Math.sin(clock * 1.6) * 0.35;
  }
}

/* -------- Smooth Stylized "OOF!" Ragdoll Physics -------- */
const ragdollChunks = [];

export function spawnOofRagdoll(scene, x, y, z, facing, style) {
  const s = style || {};
  const parts = [
    { geo: () => new THREE.SphereGeometry(0.35, 12, 10), col: s.skin || '#ffe0c4', off: [0, 1.98, 0] },
    { geo: () => new THREE.CylinderGeometry(0.32, 0.38, 0.72, 10), col: s.shirt || '#ff6ab5', off: [0, 1.22, 0] },
    { geo: () => new THREE.CapsuleGeometry(0.11, 0.45, 5, 8), col: s.skin || '#ffe0c4', off: [-0.48, 1.24, 0] },
    { geo: () => new THREE.CapsuleGeometry(0.11, 0.45, 5, 8), col: s.skin || '#ffe0c4', off: [0.48, 1.24, 0] },
    { geo: () => new THREE.CapsuleGeometry(0.13, 0.45, 5, 8), col: s.pants || '#6847b8', off: [-0.2, 0.4, 0] },
    { geo: () => new THREE.CapsuleGeometry(0.13, 0.45, 5, 8), col: s.pants || '#6847b8', off: [0.2, 0.4, 0] },
  ];
  const cos = Math.cos(facing), sin = Math.sin(facing);
  for (const p of parts) {
    const geo = p.geo();
    const mat = new THREE.MeshStandardMaterial({ color: p.col, roughness: 0.35, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    const ox = p.off[0] * cos + p.off[2] * sin;
    const oz = -p.off[0] * sin + p.off[2] * cos;
    mesh.position.set(x + ox, y + p.off[1], z + oz);
    mesh.rotation.y = facing;
    scene.add(mesh);
    ragdollChunks.push({
      mesh,
      vx: ox * 4.5 + rnd(-3.4, 3.4),
      vy: rnd(4.5, 9.2),
      vz: oz * 4.5 + rnd(-3.4, 3.4),
      rx: rnd(-8, 8), ry: rnd(-8, 8), rz: rnd(-8, 8),
      life: 1.05, max: 1.05,
    });
  }
}

export function updateOofRagdolls(scene, dt) {
  for (let i = ragdollChunks.length - 1; i >= 0; i--) {
    const c = ragdollChunks[i];
    c.life -= dt;
    c.vy -= 26 * dt;
    c.mesh.position.x += c.vx * dt;
    c.mesh.position.y += c.vy * dt;
    c.mesh.position.z += c.vz * dt;
    c.mesh.rotation.x += c.rx * dt;
    c.mesh.rotation.y += c.ry * dt;
    c.mesh.rotation.z += c.rz * dt;
    c.mesh.material.opacity = Math.max(0, c.life / c.max);
    if (c.life <= 0) {
      scene.remove(c.mesh);
      c.mesh.geometry.dispose();
      c.mesh.material.dispose();
      ragdollChunks.splice(i, 1);
    }
  }
}
