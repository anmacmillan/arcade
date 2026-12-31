// Moblox — Classic Blocky R6 Roblox Avatar, 3D Gear Visuals, Emotes, Overhead Nametags/Speech & OOF Ragdoll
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
  g.textAlign = 'center';
  g.textBaseline = 'middle';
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
  // Classic crisp white Roblox bubble with speech tail
  g.fillStyle = 'rgba(255, 255, 255, 0.96)';
  g.strokeStyle = '#1d243b';
  g.lineWidth = 5;
  g.beginPath(); g.roundRect(rx, 10, tw, 76, 22); g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(206, 84); g.lineTo(220, 110); g.lineTo(234, 84);
  g.closePath(); g.fill();
  g.strokeStyle = '#1d243b'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(206, 86); g.lineTo(220, 110); g.lineTo(234, 86); g.stroke();
  g.fillStyle = '#15192d';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(clean, 220, 49, tw - 26);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCoilMesh(hex) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: hex });
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 6, 16), mat);
    ring.rotation.x = Math.PI / 2 + 0.14;
    ring.position.y = -0.14 - i * 0.12;
    grp.add(ring);
  }
  return grp;
}

function makeColaMesh() {
  const grp = new THREE.Group();
  const can = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.3, 12),
    new THREE.MeshLambertMaterial({ color: 0xe63946 })
  );
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.1, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd44d })
  );
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12),
    new THREE.MeshBasicMaterial({ color: 0xdce4f0 })
  );
  top.position.y = 0.16;
  grp.add(can, band, top);
  grp.position.set(0, -0.68, -0.16);
  grp.rotation.x = 0.35;
  return grp;
}

function makeCarpetMesh() {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.09, 2.05),
    new THREE.MeshBasicMaterial({ color: 0x9b30ff })
  );
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.11, 1.75),
    new THREE.MeshBasicMaterial({ color: 0xffd44d })
  );
  const inner = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.12, 1.42),
    new THREE.MeshBasicMaterial({ color: 0xff5fa2 })
  );
  grp.add(base, trim, inner);
  grp.position.set(0, 0.06, 0);
  return grp;
}

export function buildRobloxAvatar(style, eq = {}, opts = {}) {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshLambertMaterial({ color: style.skin || '#ffe0c4' });
  const shirtMat = new THREE.MeshLambertMaterial({ color: style.shirt || '#ff6ab5' });
  const pantsMat = new THREE.MeshLambertMaterial({ color: style.pants || '#6847b8' });
  const hairMat = new THREE.MeshLambertMaterial({ color: style.hair || '#ffd873' });

  const body = new THREE.Group();
  root.add(body);

  const makeLimb = (w, h, d, mat, py) => {
    const p = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.y = py;
    p.add(m);
    return p;
  };

  // Legs (pivoted at hip y = 0.78)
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

  // Visible 3D Gear attached to avatar
  const speedCoil = makeCoilMesh(0xff3048);
  speedCoil.visible = eq.gear === 'speed';
  rArm.add(speedCoil);

  const gravCoil = makeCoilMesh(0x38d6ff);
  gravCoil.visible = eq.gear === 'gravity';
  rArm.add(gravCoil);

  const colaCan = makeColaMesh();
  colaCan.visible = eq.gear === 'cola';
  rArm.add(colaCan);

  const carpetMesh = makeCarpetMesh();
  carpetMesh.visible = eq.gear === 'carpet';
  body.add(carpetMesh);

  // Head + cute Roblox cartoon face (facing -Z forward)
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

  // Hats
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

  // Wings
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

  // Floating Pet orbiting the shoulder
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

  // Overhead 3D Nametag
  let nametagSprite = null;
  if (opts.showNametag !== false) {
    const ntTex = makeNametagTex(opts.name || style.name || 'Player', opts.rebirths || 0, !!opts.isSister);
    nametagSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: ntTex, transparent: true, depthTest: false }));
    nametagSprite.position.set(0, 2.95, 0);
    nametagSprite.scale.set(2.8, 0.62, 1);
    nametagSprite.renderOrder = 5;
    root.add(nametagSprite);
  }

  // Overhead 3D Speech Bubble (hidden until setSpeech is called)
  const speechSprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
  speechSprite.visible = false;
  speechSprite.position.set(0, 3.8, 0);
  speechSprite.scale.set(3.4, 0.98, 1);
  speechSprite.renderOrder = 6;
  root.add(speechSprite);

  const av = {
    root, body, headGrp, lLeg, rLeg, lArm, rArm, lWing, rWing, petGrp,
    gearMeshes: { speed: speedCoil, gravity: gravCoil, cola: colaCan, carpet: carpetMesh },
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

  return av;
}

export function animateAvatar(av, st, dt, clock) {
  if (!av) return;
  const { body, lLeg, rLeg, lArm, rArm, lWing, rWing, petGrp, gearMeshes } = av;

  // Speech bubble countdown
  if (av.speechTimer > 0) {
    av.speechTimer -= dt;
    if (av.speechTimer <= 0) av.speechSprite.visible = false;
  }

  // Reset body emote transforms
  body.position.y = 0;
  body.rotation.set(0, 0, 0);

  if (st.emote === 'dance') {
    const b = Math.sin(clock * 9);
    const b2 = Math.cos(clock * 9);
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
    } else if (!st.onGround) {
      lArm.rotation.set(-2.35, 0, 0);
      rArm.rotation.set(-2.35, 0, 0);
    } else {
      lArm.rotation.set(-sw * 0.85, 0, 0);
      rArm.rotation.set(sw * 0.85, 0, 0);
    }
  }

  // Cola sip overrides right arm briefly
  if (st.colaSipT > 0) {
    rArm.rotation.set(-2.15, -0.4, 0);
  }

  // Carpet hovers beneath feet when equipped
  if (gearMeshes?.carpet) {
    gearMeshes.carpet.position.y = st.carpetActive ? 0.04 + Math.sin(clock * 10) * 0.06 : 0.02;
    gearMeshes.carpet.rotation.z = st.carpetActive ? Math.sin(clock * 6) * 0.08 : 0;
  }

  if (lWing && rWing) {
    const flap = Math.sin(clock * (st.onGround ? 4.5 : 15)) * (st.onGround ? 0.2 : 0.55);
    lWing.rotation.y = 0.25 + flap;
    rWing.rotation.y = -0.25 - flap;
  }

  if (petGrp) {
    petGrp.position.y = 1.92 + Math.sin(clock * 4.2) * 0.22;
    petGrp.rotation.y = Math.sin(clock * 1.6) * 0.35;
  }
}

/* -------- Classic Roblox Block-Shatter "OOF!" Ragdoll Physics -------- */
const ragdollChunks = [];

export function spawnOofRagdoll(scene, x, y, z, facing, style) {
  const parts = [
    { dims: [0.62, 0.58, 0.58], col: style.skin || '#ffe0c4', off: [0, 1.94, 0] },
    { dims: [0.82, 0.84, 0.44], col: style.shirt || '#ff6ab5', off: [0, 1.2, 0] },
    { dims: [0.3, 0.78, 0.32],  col: style.skin || '#ffe0c4', off: [-0.58, 1.22, 0] },
    { dims: [0.3, 0.78, 0.32],  col: style.skin || '#ffe0c4', off: [0.58, 1.22, 0] },
    { dims: [0.36, 0.78, 0.36], col: style.pants || '#6847b8', off: [-0.2, 0.39, 0] },
    { dims: [0.36, 0.78, 0.36], col: style.pants || '#6847b8', off: [0.2, 0.39, 0] },
  ];
  const cos = Math.cos(facing), sin = Math.sin(facing);
  for (const p of parts) {
    const geo = new THREE.BoxGeometry(p.dims[0], p.dims[1], p.dims[2]);
    const mat = new THREE.MeshLambertMaterial({ color: p.col, transparent: true, opacity: 1 });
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
      rx: rnd(-8, 8),
      ry: rnd(-8, 8),
      rz: rnd(-8, 8),
      life: 1.05,
      max: 1.05,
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
