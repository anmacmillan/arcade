// Moblox — Smooth Modern Stylized Roblox Avatar (Rounded R15-style), Kawaii Faces, 12 Plump Adopt-Me Pets, 6 Gears & OOF Ragdoll
import * as THREE from './three.module.js';
import { rnd } from './state.js';

function makeNametagTex(name, rebirths = 0, isSister = false) {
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

// High-res 512x512 TRANSPARENT glossy kawaii face decal — blends seamlessly onto the lit 3D head with ZERO sticker seam!
function makeKawaiiFaceTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 512);

  const drawEye = (cx, isLeft) => {
    // Soft curved eyebrow
    g.strokeStyle = '#3b2442'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.arc(cx, 198, 42, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    // White sclera
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(cx, 248, 44, 52, 0, 0, Math.PI * 2); g.fill();
    // Rich multi-stop glossy iris
    const ig = g.createLinearGradient(cx, 198, cx, 298);
    ig.addColorStop(0, '#17102a');
    ig.addColorStop(0.52, '#4c2c96');
    ig.addColorStop(0.86, '#9b6bff');
    ig.addColorStop(1, '#e0c0ff');
    g.fillStyle = ig;
    g.beginPath(); g.ellipse(cx, 250, 37, 45, 0, 0, Math.PI * 2); g.fill();
    // Pupil
    g.fillStyle = '#120b24';
    g.beginPath(); g.ellipse(cx, 246, 20, 25, 0, 0, Math.PI * 2); g.fill();
    // Upper lash + cute winged corner
    g.strokeStyle = '#171026'; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.arc(cx, 244, 46, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    const wingX = isLeft ? cx - 49 : cx + 49;
    g.beginPath(); g.moveTo(isLeft ? cx - 40 : cx + 40, 224); g.lineTo(wingX, 208); g.stroke();
    // Sparkling double catchlights
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(cx - 14, 226, 15, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + 14, 266, 8, 0, Math.PI * 2); g.fill();
    // Soft airbrushed rosy blush
    const bx = cx + (isLeft ? -34 : 34);
    const bg = g.createRadialGradient(bx, 314, 4, bx, 314, 44);
    bg.addColorStop(0, 'rgba(255, 100, 155, 0.52)');
    bg.addColorStop(1, 'rgba(255, 100, 155, 0)');
    g.fillStyle = bg;
    g.beginPath(); g.ellipse(bx, 314, 44, 24, 0, 0, Math.PI * 2); g.fill();
  };
  drawEye(168, true);
  drawEye(344, false);

  // Cute glossy smile
  g.strokeStyle = '#c4426b'; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.arc(256, 306, 34, 0.16 * Math.PI, 0.84 * Math.PI); g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
let SHARED_FACE_TEX = null;
function getFaceTex() {
  if (!SHARED_FACE_TEX) SHARED_FACE_TEX = makeKawaiiFaceTex();
  return SHARED_FACE_TEX;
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
function buildPetMesh(petId) {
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

// High-res couture dress fabric textures (Glitter Sequins, Starry Galaxy, Pastel Floral, Royal Gold Brocade, Rainbow Ombre)
const fabricTexCache = new Map();
function makeFabricTex(fabricId, baseHex = '#ff6ab5') {
  if (!fabricId || fabricId === 'satin') return null;
  const key = `${fabricId}_${baseHex}`;
  if (fabricTexCache.has(key)) return fabricTexCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');

  if (fabricId === 'rainbow') {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0.0, '#ff6ab5');
    gr.addColorStop(0.25, '#ffd44d');
    gr.addColorStop(0.5, '#62f295');
    gr.addColorStop(0.75, '#5cc8ff');
    gr.addColorStop(1.0, '#c078ff');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  } else if (fabricId === 'galaxy') {
    const gr = g.createLinearGradient(0, 0, 256, 256);
    gr.addColorStop(0, '#160b36');
    gr.addColorStop(0.5, '#4c1d95');
    gr.addColorStop(1, '#1e3a8a');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 65; i++) {
      const x = (i * 53) % 256, y = (i * 97) % 256;
      g.fillStyle = i % 3 === 0 ? '#ffe87c' : i % 3 === 1 ? '#7efaff' : '#ffffff';
      g.beginPath(); g.arc(x, y, i % 5 === 0 ? 3.5 : 1.8, 0, Math.PI * 2); g.fill();
    }
  } else {
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);
  }

  if (fabricId === 'sequins') {
    for (let y = 10; y < 256; y += 20) {
      for (let x = (y % 40 === 10 ? 10 : 20); x < 256; x += 20) {
        g.fillStyle = 'rgba(255,255,255,0.42)';
        g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,245,180,0.65)';
        g.beginPath(); g.arc(x - 2, y - 2, 2.2, 0, Math.PI * 2); g.fill();
      }
    }
  } else if (fabricId === 'floral') {
    const fCols = ['#fff4fa', '#ffe46b', '#ffc2e2', '#b8f7dc'];
    for (let i = 0; i < 26; i++) {
      const fx = (i * 61 + 18) % 256, fy = (i * 89 + 20) % 256;
      g.fillStyle = fCols[i % fCols.length];
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        g.beginPath(); g.arc(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 5.5, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#ffd44d';
      g.beginPath(); g.arc(fx, fy, 4, 0, Math.PI * 2); g.fill();
    }
  } else if (fabricId === 'brocade') {
    g.strokeStyle = 'rgba(255, 218, 92, 0.78)';
    g.lineWidth = 4;
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        g.beginPath();
        g.moveTo(x + 16, y + 3); g.lineTo(x + 29, y + 16);
        g.lineTo(x + 16, y + 29); g.lineTo(x + 3, y + 16);
        g.closePath(); g.stroke();
      }
    }
    g.fillStyle = 'rgba(255, 224, 110, 0.85)';
    g.fillRect(0, 232, 256, 24);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  fabricTexCache.set(key, tex);
  return tex;
}

// Shared sculpted LatheGeometry silhouettes for fairytale ballgown & flared pleated skirt (no stacked cylinders!)
let BALLGOWN_GEO = null;
let SKIRT_GEO = null;
function getBallgownGeo() {
  if (BALLGOWN_GEO) return BALLGOWN_GEO;
  // Bell-curve couture profile: pinched waist -> flowing hip curve -> wide ruffled bell hem
  const pts = [
    new THREE.Vector2(0.01, 0.08),
    new THREE.Vector2(0.76, 0.10),
    new THREE.Vector2(0.80, 0.18),
    new THREE.Vector2(0.72, 0.34),
    new THREE.Vector2(0.60, 0.56),
    new THREE.Vector2(0.46, 0.78),
    new THREE.Vector2(0.32, 0.94),
    new THREE.Vector2(0.28, 1.02),
  ];
  BALLGOWN_GEO = new THREE.LatheGeometry(pts, 28);
  BALLGOWN_GEO.computeVertexNormals();
  return BALLGOWN_GEO;
}
function getSkirtGeo() {
  if (SKIRT_GEO) return SKIRT_GEO;
  const pts = [
    new THREE.Vector2(0.52, 0.62),
    new THREE.Vector2(0.54, 0.68),
    new THREE.Vector2(0.44, 0.82),
    new THREE.Vector2(0.31, 0.98),
    new THREE.Vector2(0.28, 1.02),
  ];
  SKIRT_GEO = new THREE.LatheGeometry(pts, 24);
  SKIRT_GEO.computeVertexNormals();
  return SKIRT_GEO;
}
const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: 0x381c4a, side: THREE.BackSide });
function addOutline(parent, geo, scale = 1.04, pos = null) {
  const m = new THREE.Mesh(geo, OUTLINE_MAT);
  m.scale.setScalar(scale);
  if (pos) m.position.copy(pos);
  parent.add(m);
  return m;
}

/* -------- Smooth Modern Stylized Roblox Character Builder -------- */
export function buildRobloxAvatar(style, eq = {}, opts = {}) {
  const root = new THREE.Group();
  const skinCol = style.skin || '#ffe0c4';
  const fabricTex = makeFabricTex(style.fabric, style.shirt || '#ff6ab5');
  const skinMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.34, metalness: 0.04 });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: fabricTex ? 0xffffff : (style.shirt || '#ff6ab5'),
    map: fabricTex,
    roughness: style.fabric === 'sequins' || style.fabric === 'brocade' ? 0.16 : 0.28,
    metalness: style.fabric === 'sequins' || style.fabric === 'brocade' ? 0.32 : 0.08,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: style.pants || '#6847b8', roughness: 0.34, metalness: 0.06 });
  const hairMat = new THREE.MeshStandardMaterial({ color: style.hair || '#ffd873', roughness: 0.22, metalness: 0.12 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.08 });

  const body = new THREE.Group();
  root.add(body);

  // Smooth rounded capsule legs + cute chunky sneakers!
  const makeLeg = side => {
    const p = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.42, 6, 12), pantsMat);
    leg.position.y = -0.34; p.add(leg);
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.14, 6, 10), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.68, -0.05); p.add(shoe);
    p.position.set(side * 0.2, 0.78, 0);
    return p;
  };
  const lLeg = makeLeg(-1); body.add(lLeg);
  const rLeg = makeLeg(1); body.add(rLeg);

  // Sleek rounded bodice + selectable multi-tiered 3D Couture Outfit Silhouette!
  const outfit = style.outfit || 'skirt';
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd85a, metalness: 0.55, roughness: 0.22 });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.62, 18), shirtMat);
  torso.position.y = 1.26; body.add(torso);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.2, 12), skinMat);
  neck.position.y = 1.62; body.add(neck);
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), shirtMat);
  shoulders.scale.set(1.25, 0.52, 0.88); shoulders.position.y = 1.52; body.add(shoulders);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.036, 8, 18), shoeMat);
  collar.rotation.x = Math.PI / 2; collar.position.y = 1.57; body.add(collar);
  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), goldMat);
  badge.scale.set(1, 1, 0.35); badge.position.set(0, 1.34, -0.27); body.add(badge);

  if (outfit === 'ballgown') {
    // Sculpted single-piece LatheGeometry fairytale ballgown + subtle cartoon silhouette outline + gold waist bow!
    const gownGeo = getBallgownGeo();
    const gown = new THREE.Mesh(gownGeo, shirtMat);
    body.add(gown);
    addOutline(body, gownGeo, 1.032);
    const hemLace = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.04, 8, 28), goldMat);
    hemLace.rotation.x = Math.PI / 2; hemLace.position.y = 0.14; body.add(hemLace);
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.052, 8, 22), goldMat);
    sash.rotation.x = Math.PI / 2; sash.position.y = 1.0; body.add(sash);
    for (const bz of [-0.31, 0.31]) {
      for (const bx of [-0.09, 0.09]) {
        const bowL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), goldMat);
        bowL.scale.set(1.3, 0.75, 0.55); bowL.position.set(bx, 1.0, bz); body.add(bowL);
      }
    }
  } else if (outfit === 'hoodie') {
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.26, 18), shirtMat);
    hem.position.y = 0.88; body.add(hem);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), shirtMat);
    hood.scale.set(1.15, 0.72, 0.78); hood.position.set(0, 1.56, 0.22); body.add(hood);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.07), shoeMat);
    pocket.position.set(0, 1.0, -0.28); body.add(pocket);
  } else if (outfit === 'cape') {
    const skirt = new THREE.Mesh(getSkirtGeo(), shirtMat);
    body.add(skirt);
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.68, 1.15, 16, 1, true, -1.0, 2.0),
      new THREE.MeshStandardMaterial({ color: style.shirt || '#4a1c78', map: fabricTex, side: THREE.DoubleSide, roughness: 0.3 })
    );
    cape.position.set(0, 1.02, 0.15); cape.rotation.x = 0.18; body.add(cape);
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), goldMat);
    clasp.position.set(0, 1.52, -0.26); body.add(clasp);
  } else {
    // Sculpted LatheGeometry flared pleated skirt + cartoon outline + white ruffle hem!
    const skGeo = getSkirtGeo();
    const skirt = new THREE.Mesh(skGeo, shirtMat);
    body.add(skirt);
    addOutline(body, skGeo, 1.036);
    const ruffle = new THREE.Mesh(new THREE.TorusGeometry(0.515, 0.038, 8, 24), shoeMat);
    ruffle.rotation.x = Math.PI / 2; ruffle.position.y = 0.64; body.add(ruffle);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 20), goldMat);
    belt.rotation.x = Math.PI / 2; belt.position.y = 0.99; body.add(belt);
  }

  // Connected puff-sleeve shoulders & naturally angled arms (tucked neatly into torso — zero floating sausages!)
  const makeArm = side => {
    const p = new THREE.Group();
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), shirtMat);
    puff.position.y = -0.05; p.add(puff);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.18, 6, 10), shirtMat);
    sleeve.position.y = -0.18; p.add(sleeve);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.27, 6, 10), skinMat);
    forearm.position.y = -0.43; p.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.098, 10, 8), skinMat);
    hand.position.y = -0.6; p.add(hand);
    p.position.set(side * 0.34, 1.5, 0);
    p.rotation.z = side * 0.16;
    return p;
  };
  const lArm = makeArm(-1); body.add(lArm);
  const rArm = makeArm(1); body.add(rArm);

  // Visible 3D Gears
  const speedCoil = makeCoilMesh(0xff3048); speedCoil.visible = eq.gear === 'speed'; rArm.add(speedCoil);
  const gravCoil = makeCoilMesh(0x38d6ff); gravCoil.visible = eq.gear === 'gravity'; rArm.add(gravCoil);
  const colaCan = makeColaMesh(); colaCan.visible = eq.gear === 'cola'; rArm.add(colaCan);
  const grappleGun = makeGrappleMesh(); grappleGun.visible = eq.gear === 'grapple'; rArm.add(grappleGun);
  const carpetMesh = makeCarpetMesh(); carpetMesh.visible = eq.gear === 'carpet'; body.add(carpetMesh);
  const balloonsMesh = makeBalloonsMesh(); balloonsMesh.visible = eq.gear === 'balloons'; body.add(balloonsMesh);

  // Smooth Rounded Sculpted Head with Kawaii Roblox Face Texture!
  const headGrp = new THREE.Group();
  headGrp.position.y = 1.98; body.add(headGrp);

  const headGeo = new THREE.SphereGeometry(0.35, 22, 16);
  const headSphere = new THREE.Mesh(headGeo, skinMat);
  headSphere.scale.set(1.04, 1.02, 0.98);
  headGrp.add(headSphere);
  const headOutline = new THREE.Mesh(headGeo, OUTLINE_MAT);
  headOutline.scale.set(1.08, 1.06, 1.02);
  headGrp.add(headOutline);

  // Seamless transparent-backed lit kawaii face overlay (NO unlit skin-tone seam!)
  const faceMat = new THREE.MeshStandardMaterial({
    map: getFaceTex(),
    transparent: true,
    roughness: 0.25,
    metalness: 0.05,
    depthWrite: false,
  });
  const facePatch = new THREE.Mesh(
    new THREE.SphereGeometry(0.358, 18, 12, Math.PI * 1.18, Math.PI * 0.64, Math.PI * 0.34, Math.PI * 0.48),
    faceMat
  );
  facePatch.scale.set(1.04, 1.02, 0.98);
  headGrp.add(facePatch);

  // Sculpted 3D Modern Hairstyles with soft parted forehead bangs!
  const hs = style.hairstyle || 'ponytails';
  const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.382, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), hairMat);
  hairCrown.position.set(0, 0.05, 0.02); headGrp.add(hairCrown);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), hairMat);
  hairBack.scale.set(1.04, 1.08, 0.64); hairBack.position.set(0, -0.04, 0.22); headGrp.add(hairBack);
  // Soft curved swept curtain bangs framing the forehead!
  for (const sx of [-1, 1]) {
    const sweep = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), hairMat);
    sweep.scale.set(1.35, 0.52, 0.72);
    sweep.position.set(sx * 0.16, 0.2, -0.26);
    sweep.rotation.z = -sx * 0.26;
    headGrp.add(sweep);
    const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.24, 6, 8), hairMat);
    bang.position.set(sx * 0.31, -0.04, -0.1); bang.rotation.z = sx * 0.14; headGrp.add(bang);
  }
  if (hs === 'ponytails') {
    // S-curved flowing TubeGeometry twin ponytails (no stiff cylinders!)
    for (const sx of [-1, 1]) {
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.032, 6, 12), new THREE.MeshBasicMaterial({ color: 0xffe46b }));
      tie.position.set(sx * 0.36, 0.14, 0.14); tie.rotation.y = Math.PI / 2; headGrp.add(tie);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.36, 0.14, 0.14),
        new THREE.Vector3(sx * 0.50, -0.02, 0.20),
        new THREE.Vector3(sx * 0.44, -0.24, 0.16),
        new THREE.Vector3(sx * 0.56, -0.44, 0.24),
      ]);
      const tailGeo = new THREE.TubeGeometry(curve, 16, 0.105, 10, false);
      headGrp.add(new THREE.Mesh(tailGeo, hairMat));
      addOutline(headGrp, tailGeo, 1.04);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), hairMat);
      tip.position.set(sx * 0.56, -0.44, 0.24); headGrp.add(tip);
    }
  } else if (hs === 'wavy') {
    // Flowing layered S-curve waves along back & shoulders!
    for (const sx of [-0.26, 0, 0.26]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.14, 0.26),
        new THREE.Vector3(sx * 1.15, -0.10, 0.34),
        new THREE.Vector3(sx * 0.9, -0.34, 0.26),
        new THREE.Vector3(sx * 1.2, -0.56, 0.34),
      ]);
      const lockGeo = new THREE.TubeGeometry(curve, 16, 0.11, 10, false);
      headGrp.add(new THREE.Mesh(lockGeo, hairMat));
    }
    for (const sx of [-1, 1]) {
      const sCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.33, 0.08, 0.04),
        new THREE.Vector3(sx * 0.40, -0.14, 0.06),
        new THREE.Vector3(sx * 0.34, -0.36, 0.0),
      ]);
      headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 12, 0.085, 8, false), hairMat));
    }
  } else if (hs === 'bob') {
    for (const sx of [-1, 1]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), hairMat);
      puff.scale.set(0.82, 1.15, 1.0); puff.position.set(sx * 0.31, -0.08, 0.08); headGrp.add(puff);
    }
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xff85d8 }));
    clip.position.set(0.26, 0.14, -0.24); clip.rotation.z = -0.3; headGrp.add(clip);
  } else if (hs === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), hairMat);
    bun.position.set(0, 0.46, 0.12); headGrp.add(bun);
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.036, 6, 16), new THREE.MeshBasicMaterial({ color: 0xff85c8 }));
    rib.rotation.x = Math.PI / 2; rib.position.set(0, 0.36, 0.12); headGrp.add(rib);
  }

  // Hats
  if (eq.hat === 'crown') {
    const gMat = new THREE.MeshStandardMaterial({ color: 0xffd740, emissive: 0x664400, emissiveIntensity: 0.35, metalness: 0.55, roughness: 0.2 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.14, 14), gMat);
    base.position.y = 0.44; headGrp.add(base);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.2, 6), gMat);
      sp.position.set(Math.cos(a) * 0.22, 0.58, Math.sin(a) * 0.22); headGrp.add(sp);
    }
  } else if (eq.hat === 'witch') {
    const wMat = new THREE.MeshStandardMaterial({ color: 0x2b144a, roughness: 0.4 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 18), wMat);
    brim.position.y = 0.38; headGrp.add(brim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 14), wMat);
    cone.position.set(0, 0.74, 0.05); cone.rotation.x = 0.14; headGrp.add(cone);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 0.09, 14), new THREE.MeshBasicMaterial({ color: 0xffc83c }));
    band.position.y = 0.44; headGrp.add(band);
  } else if (eq.hat === 'ears') {
    const innerM = new THREE.MeshBasicMaterial({ color: 0xff9ec8 });
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 10), hairMat);
      ear.position.set(sx * 0.22, 0.45, -0.02); ear.rotation.z = -sx * 0.25; headGrp.add(ear);
      const inn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 8), innerM);
      inn.position.set(sx * 0.22, 0.43, -0.06); inn.rotation.z = -sx * 0.25; headGrp.add(inn);
    }
  } else if (eq.hat === 'flowers') {
    const fCols = [0xff78b8, 0xffe46b, 0x7ef2c2, 0xc39bff, 0x7ec8ff, 0xff9ec8];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), new THREE.MeshStandardMaterial({ color: fCols[i % fCols.length], roughness: 0.28 }));
      fl.position.set(Math.cos(a) * 0.37, 0.32, Math.sin(a) * 0.37); headGrp.add(fl);
    }
  } else if (eq.hat === 'halo') {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 10, 24), new THREE.MeshBasicMaterial({ color: 0xfff08a }));
    halo.rotation.x = Math.PI / 2; halo.position.y = 0.62; headGrp.add(halo);
  }

  // Smooth Curved Feathered / Butterfly Wings!
  let lWing = null, rWing = null;
  if (eq.wings && eq.wings !== 'none') {
    const isRainbow = eq.wings === 'butterfly';
    const wCol = { fairy: 0xff9ef0, bat: 0x3b1a5e, angel: 0xffffff, dragon: 0xff5a2b, butterfly: 0xff78d4 }[eq.wings] || 0xffffff;
    const wMat = new THREE.MeshStandardMaterial({
      color: wCol, emissive: wCol, emissiveIntensity: 0.32,
      transparent: true, opacity: 0.88, roughness: 0.18,
    });
    const lowMat = isRainbow
      ? new THREE.MeshStandardMaterial({ color: 0x58e0ff, emissive: 0x38d6ff, emissiveIntensity: 0.35, transparent: true, opacity: 0.88, roughness: 0.18 })
      : wMat;
    const mkWing = side => {
      const p = new THREE.Group();
      p.position.set(side * 0.15, 1.38, 0.26);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), wMat);
      upper.scale.set(1.4, 0.74, 0.12);
      upper.position.set(side * 0.54, 0.18, 0);
      upper.rotation.z = side * 0.24;
      p.add(upper);
      const lower = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), lowMat);
      lower.scale.set(1.18, 0.68, 0.1);
      lower.position.set(side * 0.4, -0.26, 0.02);
      lower.rotation.z = -side * 0.2;
      p.add(lower);
      body.add(p);
      return p;
    };
    lWing = mkWing(-1);
    rWing = mkWing(1);
  }

  let petGrp = null;
  if (eq.pet && eq.pet !== 'none') {
    petGrp = buildPetMesh(eq.pet);
    root.add(petGrp);
  }

  let nametagSprite = null;
  if (opts.showNametag !== false) {
    const ntTex = makeNametagTex(opts.name || style.name || 'Player', opts.rebirths || 0, !!opts.isSister);
    nametagSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: ntTex, transparent: true, depthTest: false }));
    nametagSprite.position.set(0, 2.98, 0);
    nametagSprite.scale.set(2.8, 0.62, 1);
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

  // Enable crisp real-time sun shadow casting on all solid character parts
  body.traverse(obj => {
    if (obj.isMesh && !obj.material?.transparent) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return av;
}

export function animateAvatar(av, st, dt, clock) {
  if (!av) return;
  const { body, headGrp, lLeg, rLeg, lArm, rArm, lWing, rWing, petGrp, gearMeshes } = av;

  if (av.speechTimer > 0) {
    av.speechTimer -= dt;
    if (av.speechTimer <= 0) av.speechSprite.visible = false;
  }

  const targetHead = st.bigHead ? 2.25 : 1.0;
  const curS = headGrp.scale.x + (targetHead - headGrp.scale.x) * Math.min(1, dt * 8);
  headGrp.scale.set(curS, curS, curS);
  headGrp.position.y = 1.98 + (curS - 1) * 0.32;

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
    lArm.rotation.set(-0.35, 0, -0.75);
    rArm.rotation.set(-2.55, 0, 0.48);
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
      lArm.rotation.set(-sw * 0.85, 0, -0.16);
      rArm.rotation.set(sw * 0.85, 0, 0.16);
    }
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
    const flap = Math.sin(clock * (st.onGround ? 4.5 : 15)) * (st.onGround ? 0.2 : 0.55);
    lWing.rotation.y = 0.25 + flap;
    rWing.rotation.y = -0.25 - flap;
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
