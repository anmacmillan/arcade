// Moblox — Sky Obby, Tower of Hell, Mystery Pet Eggs, 6 Gears & Live Crazy Events
import * as THREE from './three.module.js';
import {
  SAVE, persist, CATALOG, EGGS, SFX, audio, clamp, rnd,
  addCoins, coinMult, getEquippedPetData, rollEgg, addFashionStars, myRank, setMusicVibe,
} from './state.js';
import {
  buildRobloxAvatar, animateAvatar, disposeAvatar, spawnOofRagdoll, updateOofRagdolls,
} from './avatar.js';
import { buildWorld } from './world.js';
import { createTowerManager, TOWER_MUTATORS } from './tower.js';
import { createFashionManager, themedLook, showPets, ROOM, RUNWAY, DAIS } from './fashion.js';
import { HOUSES, houseById, buildHouseEnv } from './houses.js';
import { createDirector, CAM_MODES } from './director.js';
import { POSE_DUR, POSE_PEAK, isMove } from './poses.js';
import { createThumbs } from './thumbs.js';
import { createEventManager } from './events.js';
import { createBotManager } from './bots.js';
import { createCoopManager } from './coop.js';
import { createUI } from './ui.js';

const $ = id => document.getElementById(id);

/* -------- Three.js Renderer & Painted Sky Dome -------- */
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const DAY_SKY = new THREE.Color(0x74d4ff);
const NIGHT_SKY = new THREE.Color(0x160e30);
const TOWER_SKY = new THREE.Color(0x1b123d);
scene.background = DAY_SKY.clone();
scene.fog = new THREE.Fog(DAY_SKY.clone(), 60, 175);

// Real-time procedural pastel-studio environment reflection map (PMREM) for glossy toy-like 3D highlights!
(() => {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x88d4ff);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xbce8ff, side: THREE.BackSide })
  );
  envScene.add(dome);
  const warmSun = new THREE.Mesh(new THREE.SphereGeometry(4.5, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff3cc }));
  warmSun.position.set(10, 12, 8); envScene.add(warmSun);
  const pinkBounce = new THREE.Mesh(new THREE.SphereGeometry(5.5, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffb8e6 }));
  pinkBounce.position.set(-10, -6, -8); envScene.add(pinkBounce);
  const mintBounce = new THREE.Mesh(new THREE.SphereGeometry(5.5, 12, 10), new THREE.MeshBasicMaterial({ color: 0x9ef7d4 }));
  mintBounce.position.set(8, -8, -8); envScene.add(mintBounce);
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();
})();
const SKY_ENV = scene.environment;
const houseEnvs = new Map(); // each Fashion House has its own reflections, built on first visit
const thumbs = createThumbs(renderer, () => houseEnvs.get('maison') || scene.environment);

const makeFov = () => (window.innerWidth < window.innerHeight ? 78 : 64);
const camera = new THREE.PerspectiveCamera(makeFov(), window.innerWidth / window.innerHeight, 0.1, 280);

const hemiLight = new THREE.HemisphereLight(0xfffdf5, 0x5c6ec4, 0.82);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xfff2cc, 1.28);
sunLight.position.set(16, 30, 14);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 4;
sunLight.shadow.camera.far = 90;
const sd = 24;
sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
sunLight.shadow.bias = -0.0008;
scene.add(sunLight);
scene.add(sunLight.target);
const rimLight = new THREE.DirectionalLight(0xffb8f0, 0.55);
rimLight.position.set(-24, 18, -26);
scene.add(rimLight);

function makeSkyDome(topCol, midCol, botCol) {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, topCol);
  gr.addColorStop(0.55, midCol);
  gr.addColorStop(1, botCol);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makePainterlyDaySky() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0.0, '#1e88ff');
  gr.addColorStop(0.32, '#5cc8ff');
  gr.addColorStop(0.58, '#b2ecff');
  gr.addColorStop(0.76, '#ffe5d9');
  gr.addColorStop(1.0, '#ffd1ec');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  // Soft glowing sunlit cumulus horizon puffs
  for (let i = 0; i < 28; i++) {
    const cx = (i * 47) % 512;
    const cy = 110 + Math.sin(i * 1.7) * 28;
    const r = 24 + (i % 4) * 12;
    const cg = g.createRadialGradient(cx, cy - r * 0.2, 2, cx, cy, r);
    cg.addColorStop(0, 'rgba(255,255,255,0.68)');
    cg.addColorStop(0.6, 'rgba(255,244,238,0.28)');
    cg.addColorStop(1, 'rgba(255,240,245,0)');
    g.fillStyle = cg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const daySkyMat = new THREE.MeshBasicMaterial({ map: makePainterlyDaySky(), side: THREE.BackSide, fog: false });
const nightSkyMat = new THREE.MeshBasicMaterial({ map: makeSkyDome('#08061a', '#1b1140', '#3d1c5a'), side: THREE.BackSide, fog: false, transparent: true, opacity: 0 });
const skyDomeDay = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), daySkyMat);
const skyDomeNight = new THREE.Mesh(new THREE.SphereGeometry(196, 20, 14), nightSkyMat);
scene.add(skyDomeDay, skyDomeNight);

// Fluffy rounded cartoon sphere clouds (no boxy cubes!)
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, transparent: true, opacity: 0.9 });
const clouds = new THREE.Group();
scene.add(clouds);
for (let i = 0; i < 42; i++) {
  const grp = new THREE.Group();
  for (let k = 0; k < 4; k++) {
    const r = rnd(1.5, 3.2);
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
    m.scale.set(1.25, 0.72, 1.0);
    m.position.set(rnd(-3.2, 3.2), rnd(-0.4, 0.8), rnd(-1.8, 1.8));
    grp.add(m);
  }
  grp.position.set(rnd(-78, 78), rnd(-6, 46), rnd(22, -610));
  clouds.add(grp);
}

const starPos = [];
for (let i = 0; i < 420; i++) starPos.push(rnd(-130, 130), rnd(20, 115), rnd(20, -630));
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xfff3c4, size: 1.35, transparent: true, opacity: 0, fog: false });
scene.add(new THREE.Points(starGeo, starMat));

/* -------- Build Obby World + Tower of Hell + Fashion Show + Events -------- */
const W = buildWorld(scene);
const tower = createTowerManager(scene);
let fashionTempStyle = null;
let fashionTempEq = null;
let lastPodiumInfo = null;
const fashion = createFashionManager(scene, {
  onPhaseChange(fState) {
    if (fState.phase === 'runway' && fState.contestants[fState.walkIdx]?.isMe) {
      closeStudio(); closeBooth();
      P.x = 0; P.y = RUNWAY.top; P.z = RUNWAY.z0; P.vx = P.vy = P.vz = 0;
      P.facing = Math.PI; P.camYaw = 0; P.emote = null;
      runwayManual = false; autoPose = 0; $('stageBanner').classList.remove('on');
    }
    director.cue();
    setMusicVibe(fashion.vibe, fState.phase === 'runway');
    refreshFashionUI();
  },
  onEnterStation(station) {
    if (studio.open || booth.open) return;
    SFX.coin();
    if (station.id === 'booth') openBooth(station);
    else if (station.id === 'houses') ui.showHouses(true);
    else if (station.id === 'makeup' || station.id === 'nails') openStudio('beauty', station, station.id);
    else openStudio(station.id, station);
    if (station.id === 'pet') SFX.chirp();
  },
  onWing(wing) { if (!studio.open && !booth.open) ui.showWing(wing[1]); if (wing[0] === 'pets') SFX.chirp(); },
  onPose(id) { if (id === 'flip') SFX.dblJump(); else SFX.emote(); },
  onFlash(n, bright) { shutter(bright); },
  onAllGems() {
    ui.popText('💎 All style gems! +2 ★');
    earnStars(2); refreshFashionUI();
  },
  onTimeUp() {
    closeStudio(); closeBooth();
    fashion.beginRunway(SAVE.username, fashionTempStyle || SAVE.style, fashionTempEq || SAVE.eq);
  },
  onPodium(info) {
    const rewards = [80, 55, 35, 20];
    const baseCoin = rewards[Math.min(info.myPlace - 1, 3)] || 20;
    const gained = addCoins(baseCoin * (myRank().n >= 5 ? 2 : 1)); // Top Models earn double
    const total = info.stars.show + info.stars.place + info.stars.theme;
    SAVE.fashionShows++;
    const up = addFashionStars(total);
    lastPodiumInfo = { ...info, gained, total };
    if (up) setTimeout(() => { if (P.mode === 'fashion') { SFX.rankUp(); ui.showRankUp(up); } }, 2600);
    if (info.myPlace === 1) { SAVE.fashionWins++; persist(); }
    const placeTxt = ['🥇 1ST PLACE!', '🥈 2ND PLACE!', '🥉 3RD PLACE!', '🎀 GREAT STYLE!'][Math.min(info.myPlace - 1, 3)];
    ui.popText(`${placeTxt} +${total} ★`);
    ui.appendChat('', `👗 ${SAVE.username} placed #${info.myPlace} in "${info.theme.name}"! (+${gained} 🪙)`, 'sys');
    ui.updateHud(P.stage, W.checkpoints.length, 'fashion', 1);
  },
});

// 3D Neon Grapple Hook Rope Line
const ropeGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const ropeLine = new THREE.Line(ropeGeo, new THREE.LineBasicMaterial({ color: 0x5ef3a0, linewidth: 3 }));
ropeLine.visible = false;
scene.add(ropeLine);

/* -------- Particle Bursts -------- */
const particles = [];
const pGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
const gemGeo = new THREE.OctahedronGeometry(0.085); // dainty sparkles for the salon
function spawnBurst(x, y, z, colors, count = 14, speed = 6.5) {
  while (particles.length > 160) {
    const old = particles.shift();
    scene.remove(old.m); old.m.material.dispose();
  }
  for (let i = 0; i < count; i++) {
    const col = Array.isArray(colors) ? colors[i % colors.length] : colors;
    const m = new THREE.Mesh(P.mode === 'fashion' ? gemGeo : pGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 }));
    m.position.set(x + rnd(-0.3, 0.3), y + rnd(-0.2, 0.4), z + rnd(-0.3, 0.3));
    scene.add(m);
    particles.push({
      m, vx: rnd(-speed, speed), vy: rnd(2.2, speed * 1.15), vz: rnd(-speed, speed),
      life: rnd(0.45, 0.95), max: 0.95,
    });
  }
}

/* -------- Player State -------- */
const P = {
  started: false,
  mode: 'obby', // 'obby' | 'tower' | 'fashion'
  stage: Math.min(SAVE.maxStage, W.checkpoints.length - 1),
  x: 0, y: 0.5, z: 2,
  vx: 0, vy: 0, vz: 0,
  facing: 0,
  camYaw: 0,
  camPitch: 0.36,
  camDist: window.innerWidth < 540 ? 12.2 : 9.2,
  onGround: false,
  climbing: false,
  coyote: 0,
  jumpBuf: 0,
  jumpHeld: false,
  jumpsUsed: 0,
  boostT: 0,
  colaBoostT: 0,
  colaSipT: 0,
  colaCd: 0,
  carpetFuel: 2.6,
  carpetActive: false,
  balloonFuel: 3.2,
  balloonActive: false,
  grappleT: 0,
  grappleCd: 0,
  grappleTarget: null,
  emote: null,
  emoteT: 0,
  poseLockT: 0,
  poseBurstDone: false,
  respawnT: 0,
  walkPh: 0,
  trailT: 0,
  discoCool: 0,
  stageFails: 0,
  runStart: 0,
  summitWon: false,
  avatar: null,
};

// Soft contact shadow: dark under the shoes, feathering to nothing
function makeShadowTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.72)'); r.addColorStop(0.7, 'rgba(255,255,255,0.2)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const dropShadow = new THREE.Group();
const shadowDisc = new THREE.Mesh(
  new THREE.PlaneGeometry(2.1, 2.1),
  new THREE.MeshBasicMaterial({ map: makeShadowTex(), color: 0x0b1024, transparent: true, opacity: 0.42, depthWrite: false })
);
shadowDisc.rotation.x = -Math.PI / 2;
const targetRing = new THREE.Mesh(
  new THREE.RingGeometry(0.56, 0.72, 24),
  new THREE.MeshBasicMaterial({ color: 0x7efaff, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
);
targetRing.rotation.x = -Math.PI / 2;
targetRing.position.y = 0.01;
dropShadow.add(shadowDisc, targetRing);
scene.add(dropShadow);

// Floating ambient golden sky sparkles around the world for magical polish
function makeSparkTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,0.7)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}
const motePos = [];
for (let i = 0; i < 90; i++) motePos.push(rnd(-22, 22), rnd(1, 18), rnd(-22, 22));
const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.Float32BufferAttribute(motePos, 3));
const motePoints = new THREE.Points(
  moteGeo,
  new THREE.PointsMaterial({ map: makeSparkTex(), color: 0xfff5b8, size: 0.32, transparent: true, opacity: 0.75, depthWrite: false })
);
scene.add(motePoints);

/* -------- UI, Events, Bots & Co-op Wiring -------- */
const ui = createUI({
  onStart(initialMode = 'obby') {
    P.started = true;
    P.runStart = performance.now();
    rebuildMyAvatar();
    enterMode(initialMode);
    coop.start();
    ui.appendChat('', `Welcome ${SAVE.username}! Try 🗼 Tower of Hell, 🥚 Mystery Eggs, 🪝 Grapple & 🎪 Chaos Events!`, 'sys');
    refreshLeaderboard();
  },
  onStyleChange() {
    if (P.mode === 'fashion' && fashionTempStyle) fashionTempStyle = { ...SAVE.style };
    rebuildMyAvatar(); refreshLeaderboard();
    if (P.mode === 'fashion') refreshFashionUI();
  },
  onWarp(stageIdx) {
    if (P.mode !== 'obby') enterMode('obby');
    warpToStage(stageIdx, true);
  },
  onSkipStage() {
    if (P.mode !== 'obby') return;
    const next = Math.min(P.stage + 1, W.checkpoints.length - 1);
    P.stageFails = 0;
    ui.setSkipVisible(false);
    SAVE.maxStage = Math.max(SAVE.maxStage, next);
    persist();
    SFX.checkpoint();
    warpToStage(next, true);
    ui.popText('⏭️ FREE STAGE SKIP!');
  },
  onToggleMode() {
    enterMode(P.mode === 'tower' ? 'obby' : 'tower');
  },
  onToggleFashion() {
    enterMode(P.mode === 'fashion' ? 'obby' : 'fashion');
  },
  onFashionPick(kind, val) {
    if (P.mode !== 'fashion' || fashion.state.phase !== 'dress') return;
    if (kind === 'wings' || kind === 'hat' || kind === 'pet') fashionTempEq[kind] = val;
    else {
      fashionTempStyle[kind] = val;
      // Makeup, lashes, nails and jewels are hers to keep: she wears them in every game mode
      if (['makeup', 'lashes', 'nails', 'jewels', 'glow'].includes(kind)) { SAVE.style[kind] = val; persist(); }
    }
    if (kind === 'makeup' || kind === 'lashes' || kind === 'nails') SFX.brush(); else SFX.coin();
    wearFashionLook(kind === 'outfit' || kind === 'wings');
  },
  onFashionSurprise() {
    if (P.mode !== 'fashion' || fashion.state.phase !== 'dress') return;
    const look = themedLook(fashion.state.theme), lend = showPets(SAVE.owned.pets);
    if (!lend.some(p => p.id === look.eq.pet)) look.eq.pet = lend[1 + Math.floor(Math.random() * (lend.length - 1))].id;
    Object.assign(fashionTempStyle, look.style);
    Object.assign(fashionTempEq, look.eq);
    SFX.buy();
    wearFashionLook(true);
    spawnBurst(P.x, P.y + 1.5, P.z, [0xffd98a, 0xff8fbd, 0xffffff, 0xc9a6ff], 18, 3.6);
  },
  onWardrobe(open, tab) { if (open) openStudio(tab); else closeStudio(); },
  onStudioSpin() { studio.twirl += Math.PI * 2; SFX.emote(); },
  onStudioTab(tab, part = 'makeup') { studio.tab = tab; studio.part = part; P.emote = tab === 'beauty' && part === 'nails' ? 'showNails' : null; P.emoteT = 0; studio.spin = studio.vel = studio.twirl = 0; },
  thumb: (key, spec, cb) => thumbs.get(key, spec, cb),
  clearThumbs: () => thumbs.clearQueue(),
  onFashionWalk() {
    if (fashion.state.preview) return;
    fashion.beginRunway(SAVE.username, fashionTempStyle || SAVE.style, fashionTempEq || SAVE.eq);
  },
  onFashionNextWalker() {
    fashion.advanceWalker();
  },
  onFashionPose(emoteId) { strikePose(emoteId); },
  onFreeRoam() {
    const f = fashion.state; f.freeRoam = !f.freeRoam; SFX.coin();
    ui.showBanner(f.freeRoam ? '🕊️ Free Roam: the clock has stopped. Explore every wing!' : '⏱️ The clock is running again', 2.4);
    refreshFashionUI();
  },
  onLeaveBooth() { closeBooth(); },
  onCamMode() { const id = director.cycle(); SFX.coin(); return CAM_MODES.find(m => m[0] === id)[1]; },
  camMode: () => CAM_MODES.find(m => m[0] === director.cam.mode)[1],
  onVisitHouse(id) { travelTo(id); },
  onPanel(open) { fashion.state.hold = open; },
  onFashionVote(stars) {
    fashion.rateCurrentContestant(stars);
  },
  onFashionNextRound() { nextRound(); },
  onBuyOrEquip(cat, itemId) { buyOrEquip(cat, itemId); },
  onHotbarPress(gearId) { handleHotbarPress(gearId); },
  onHatchEgg(eggId) { hatchEgg(eggId); },
  onBuyMutator(mutId) { buyTowerMutator(mutId); },
  onNewTower() {
    P.respawnT = 0;
    tower.state.roundNum++;
    tower.generateNewTower(true);
    spawnInTower();
    ui.showBanner(`🗼 Fresh Tower #${tower.state.roundNum} Generated!`, 2.6);
    SFX.checkpoint();
  },
  onTriggerCrazyEvent() {
    if (events.getManualCooldown() > 0) {
      ui.showBanner(`🎪 Chaos button cooling down (${Math.ceil(events.getManualCooldown())}s)`, 1.2);
      return;
    }
    events.triggerEvent(null, P.mode, P);
  },
  onEmote(emoteId) { triggerEmote(emoteId); },
  onReset() { triggerRespawn('OOF! (Reset)'); },
  onPlayerChat(text) {
    SFX.chat();
    ui.appendChat(SAVE.username, text, 'me', SAVE.rebirths);
    P.avatar?.setSpeech(text, 4.6);
    coop.broadcastChat(text);
  },
  onZoomCycle() {
    const zoomLevels = [1.4, 7.5, 11.5, 16.5];
    const labels = ['Camera: First-Person', 'Camera: Close', 'Camera: Wide', 'Camera: Far'];
    let best = 0, bestD = 999;
    zoomLevels.forEach((z, i) => { const d = Math.abs(P.camDist - z); if (d < bestD) { bestD = d; best = i; } });
    const next = (best + 1) % zoomLevels.length;
    P.camDist = zoomLevels[next];
    ui.showBanner(labels[next], 1.4);
  },
  onTeleportSister() {
    if (P.mode === 'fashion' && fashion.state.phase !== 'dress') return; // not in the middle of a show
    const active = coop.getFirstActivePeer();
    if (!active) return;
    P.x = active.tx; P.y = active.ty + 1.5; P.z = active.tz + 1.2;
    P.vx = P.vy = P.vz = 0;
    ui.showBanner(`👯 Teleported to ${active.name}!`);
    SFX.checkpoint();
  },
});

const events = createEventManager(scene, {
  onEventStart(ev) {
    ui.showBanner(ev.name, 3.4);
    ui.popText('🎪 CHAOS EVENT!');
    ui.appendChat('', `🎪 LIVE EVENT: ${ev.name}`, 'sys');
    ui.updateEventBar(ev);
    spawnBurst(P.x, P.y + 2, P.z, [0xffd44d, 0xff5fa2, 0x4dc8ff, 0x5ef3a0], 24, 8);
  },
  onEventEnd() {
    ui.updateEventBar(null);
  },
});

const bots = createBotManager(scene, W.botWaypoints, (name, line, rebirths) => {
  if (P.started) ui.appendChat(name, line, 'bot', rebirths);
});

const coop = createCoopManager(scene, {
  onPeerSeen(on) { ui.setSisterVisible(on); },
  onPeerChat(name, msg, rebirths) {
    SFX.chat();
    ui.appendChat(name, msg, 'sister', rebirths);
  },
});

/** Put the current try-on look on the avatar and refresh the wardrobe + checklist. */
function wearFashionLook(twirl = false) {
  fashion.syncPlayerLook(SAVE.username, fashionTempStyle, fashionTempEq);
  rebuildMyAvatar();
  if (twirl && studio.open && studio.twirl < 0.5) studio.twirl += Math.PI * 2;
  refreshFashionUI();
}
function refreshFashionUI() {
  ui.renderFashionUI(fashion.state, fashionTempStyle || SAVE.style, fashionTempEq || SAVE.eq, lastPodiumInfo);
}

/* -------- Dressing-room studio: front-facing portrait camera with drag-to-spin -------- */
const studio = { open: false, tab: 'style', part: 'makeup', yaw: 0, spin: 0, vel: 0, twirl: 0, zoom: 1 };
const booth = { open: false, yaw: 0, snap: false, shots: [] };
const director = createDirector(camera, { P, fashion, studio, booth, ui, look: () => fashionTempEq || SAVE.eq });
const cam = director.cam;
let runwayManual = false, autoPose = 0;
function openStudio(tab = 'style', station = null, part = 'makeup') {
  if (P.mode !== 'fashion' || fashion.state.phase !== 'dress') return;
  closeBooth();
  if (!studio.open) {
    const m = station || { x: DAIS.x, z: DAIS.z, yaw: 0 };
    P.x = m.x; P.z = m.z; P.y = station ? 0 : RUNWAY.top;
    P.vx = P.vy = P.vz = 0;
    Object.assign(studio, { open: true, yaw: m.yaw, spin: 0, vel: 0, twirl: 0, zoom: 1 });
    cam.t = 0;
  }
  studio.tab = tab; studio.part = part;
  P.emote = tab === 'beauty' && part === 'nails' ? 'showNails' : null; P.emoteT = 0;
  ui.setWardrobe(true, tab, part);
  refreshFashionUI();
}
/** Back to exploring, camera behind her shoulder and looking into the hall. */
function resumeWalk(yaw = P.camYaw) { P.emote = null; P.camYaw = yaw; P.camPitch = 0.20; P.camDist = 7.6; cam.t = 0; }
function closeStudio() {
  if (!studio.open) return;
  studio.open = false;
  resumeWalk(studio.yaw);
  ui.setWardrobe(false);
  refreshFashionUI();
}

/* -------- Selfie Photo Booth -------- */
function openBooth(station) {
  if (booth.open || fashion.state.phase !== 'dress') return;
  P.x = station.x; P.z = station.z; P.y = 0; P.vx = P.vy = P.vz = 0; P.emote = null;
  Object.assign(booth, { open: true, yaw: station.yaw, snap: false }); cam.t = 0;
  ui.setBooth(true); refreshFashionUI();
}
function closeBooth() {
  if (!booth.open) return;
  booth.open = false; resumeWalk(booth.yaw);
  ui.setBooth(false); refreshFashionUI();
}
/** Copy the middle of the finished frame on to a polaroid (must run straight after the render). */
const polaroid = document.createElement('canvas'); polaroid.width = polaroid.height = 220;
function takePolaroid() {
  booth.snap = false;
  const dom = renderer.domElement, k = dom.width / window.innerWidth, r = ui.getStageRect(), side = Math.min(r.r - r.l, r.b - r.t) * k;
  polaroid.getContext('2d').drawImage(dom, ((r.l + r.r) / 2) * k - side / 2, ((r.t + r.b) / 2) * k - side / 2, side, side, 0, 0, 220, 220);
  booth.shots.push(polaroid.toDataURL('image/jpeg', 0.85)); if (booth.shots.length > 4) booth.shots.shift();
  ui.setPolaroids(booth.shots);
}

/* -------- Camera flashes -------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let shutterAt = 0, veilAt = 0;
/** Shutter click for every flashgun; the white veil only for `bright` ones (never more than two a second). */
function shutter(bright) {
  const now = performance.now();
  if (now - shutterAt > 90) { shutterAt = now; SFX.cameraFlash(); }
  if (!bright || calm.matches || now - veilAt < 540) return;
  veilAt = now;
  const v = $('flashOverlay'); v.classList.remove('on'); void v.offsetWidth; v.classList.add('on');
}

const POSE_FX = {
  starPose: ['✨ Slay!', [0xffd44d, 0xff78d4, 0xffffff], 14, 3.8], dance: ['💃 Groove!', [0xff6ab5, 0xffd44d, 0xc79bff, 0xffffff], 16, 4.0], twirl: ['🌀 Twirl!', [0xff9ef0, 0xffe28a, 0xffffff, 0x9ce8ff], 18, 4.2],
  wave: ['👋 Hello!', [0xffe599, 0xffb3d9, 0xffffff], 12, 3.4], flip: ['🤸 Flip!', [0xffd44d, 0xff78d4, 0xffffff], 14, 4.4],
};
/** Strike a pose on the catwalk or in the booth. */
function strikePose(id) {
  const onStage = fashion.state.phase === 'runway' && fashion.state.contestants[fashion.state.walkIdx]?.isMe;
  if (P.mode !== 'fashion' || !(onStage || booth.open) || !POSE_FX[id]) return;
  const [cheer, cols, n, spd] = POSE_FX[id];
  P.emote = id; P.emoteT = 0; P.poseBurstDone = false; P.vx = P.vz = 0;
  P.poseLockT = isMove(id) ? POSE_DUR[id] - 0.1 : 0.45;
  if (onStage) {
    P.facing = Math.PI;
    const fresh = fashion.recordMyPose(id); fashion.extendMyTurnIfNeeded();
    ui.popText(cheer + (fresh ? ' +★' : ''));
  }
  if (id === 'flip') SFX.dblJump(); else if (id === 'wave') SFX.coin(); else SFX.emote();
  spawnBurst(P.x, P.y + (id === 'flip' ? 0.5 : 1.6), P.z, cols, n, spd);
  ui.setActiveFashionPose(id);
}

/* -------- Fashion Houses -------- */
function earnStars(n) { const up = addFashionStars(n); if (up) { SFX.rankUp(); ui.showRankUp(up); } }
function applyHouseLook() {
  const H = fashion.state.house, L = H.look;
  if (!houseEnvs.has(H.id)) houseEnvs.set(H.id, buildHouseEnv(renderer, H));
  scene.environment = houseEnvs.get(H.id);
  sunLight.color.setHex(L.sun); sunLight.intensity = L.sunI; hemiLight.color.setHex(L.hemi); hemiLight.groundColor.setHex(L.ground); hemiLight.intensity = L.hemiI; rimLight.color.setHex(L.rim); rimLight.intensity = L.rimI;
}
/** Start of a visit: on the dais, looking down the hall towards the stage. */
function toFoyer() {
  closeStudio(); closeBooth();
  P.x = DAIS.x; P.y = RUNWAY.top; P.z = DAIS.z + 1.2; P.vx = P.vy = P.vz = 0; P.facing = 0; P.emote = null;
  P.camYaw = 0; P.camPitch = 0.16; P.camDist = 7.6; cam.t = 0;
}
let travelling = false;
function travelTo(id) {
  const f = fashion.state, H = houseById(id);
  if (travelling || P.mode !== 'fashion' || f.phase === 'runway' || f.houseId === id) return;
  travelling = true; $('travelVeil').textContent = `${H.emoji} ${H.name}`; $('travelVeil').classList.add('on'); SFX.checkpoint();
  setTimeout(() => {
    const open = myRank().n >= H.rank, podium = f.phase === 'podium';
    f.preview = !open;
    if (open) { SAVE.fashionHouse = id; persist(); }
    fashion.setHouse(id); applyHouseLook();
    if (podium) nextRound(); else { toFoyer(); refreshFashionUI(); }
    camera.position.set(0, 4.4, 13.8); cam.look.set(0, 3, -8);
    setTimeout(() => {
      travelling = false; $('travelVeil').classList.remove('on');
      ui.showBanner(open ? `${H.emoji} Welcome to ${H.name}, ${H.city}!` : `👀 Previewing ${H.name}: wander as long as you like`, 3.2);
    }, 260);
  }, 320);
}
function nextRound() {
  lastPodiumInfo = null;
  fashionTempStyle = { ...SAVE.style };
  fashionTempEq = { ...SAVE.eq, gear: 'none' };
  fashion.startNewRound(SAVE.username, fashionTempStyle, fashionTempEq);
  rebuildMyAvatar(fashionTempStyle, fashionTempEq);
  toFoyer();
}

function rebuildMyAvatar(overrideStyle = null, overrideEq = null) {
  if (P.avatar) { scene.remove(P.avatar.root); disposeAvatar(P.avatar); }
  if (P.mode === 'fashion') { overrideStyle ||= fashionTempStyle; overrideEq ||= fashionTempEq; }
  P.avatar = buildRobloxAvatar(overrideStyle || SAVE.style, overrideEq || SAVE.eq, {
    name: SAVE.username,
    rebirths: SAVE.rebirths,
    showNametag: true,
  });
  P.avatar.root.position.set(P.x, P.y, P.z);
  scene.add(P.avatar.root);
  updateJumpLabel();
}

function updateJumpLabel() {
  const sub = $('jumpSub');
  if (!sub) return;
  if (SAVE.eq.gear === 'balloons') sub.textContent = 'hold float!';
  else if (SAVE.eq.gear === 'carpet') sub.textContent = 'hold glide!';
  else if (SAVE.eq.gear === 'gravity') sub.textContent = 'low grav!';
  else if (SAVE.eq.wings !== 'none') sub.textContent = 'wings ×2!';
  else sub.textContent = 'double!';
}

function currentTowerFloor() {
  return clamp(Math.floor(P.y / tower.state.floorH) + 1, 1, tower.state.numFloors);
}

function spawnInTower() {
  P.x = 0; P.y = 0.6; P.z = 5.4;
  P.vx = P.vy = P.vz = 0;
  P.facing = 0; P.camYaw = 0;
  P.jumpsUsed = 0; P.boostT = 0;
  P.carpetActive = false; P.balloonActive = false;
  P.grappleT = 0; ropeLine.visible = false;
  P.climbing = false;
  if (P.avatar) P.avatar.root.visible = true;
  bots.resetForTower(tower.state.botTargets);
  ui.updateHud(P.stage, W.checkpoints.length, 'tower', 1);
}

/** Sky, reflections and base light for each world. */
function applyModeLook(mode) {
  const salon = mode === 'fashion';
  clouds.visible = skyDomeDay.visible = skyDomeNight.visible = motePoints.visible = !salon;
  if (salon) { applyHouseLook(); return; }
  scene.environment = SKY_ENV;
  sunLight.color.setHex(0xfff2cc); sunLight.intensity = 1.35;
  hemiLight.color.setHex(0xfffdf5); hemiLight.groundColor.setHex(0x5c6ec4); hemiLight.intensity = 1.15;
  rimLight.color.setHex(0xffb8f0); rimLight.intensity = 0.55;
  studio.open = booth.open = false;
  ui.setWardrobe(false); ui.setBooth(false); ui.showHouses(false);
  fashion.clearModels(); fashion.state.preview = false;
  setMusicVibe(null);
  director.release();
  camera.fov = makeFov();
  camera.updateProjectionMatrix();
}

function enterMode(mode) {
  const wasFashion = P.mode === 'fashion';
  P.mode = mode;
  if (mode === 'fashion') fashion.setVisible(true);
  if (wasFashion || mode === 'fashion') applyModeLook(mode);
  if (wasFashion && mode !== 'fashion') { P.camPitch = 0.36; P.camDist = 9.2; P.emote = null; }
  P.grappleT = 0;
  ropeLine.visible = false;
  if (mode === 'tower') {
    W.world.visible = false;
    fashion.setVisible(false);
    tower.setVisible(true);
    rebuildMyAvatar();
    spawnInTower();
    ui.showBanner(`🗼 TOWER OF HELL #${tower.state.roundNum} — Reach the Golden Halo!`, 3.4);
    SFX.checkpoint();
  } else if (mode === 'fashion') {
    W.world.visible = false;
    tower.setVisible(false);
    $('chatBox').classList.add('hidden'); // the salon is for looking, not reading
    bots.bots.forEach(b => { b.av.root.visible = false; });
    lastPodiumInfo = null;
    fashionTempStyle = { ...SAVE.style };
    fashionTempEq = { ...SAVE.eq, gear: 'none' };
    P.vx = P.vy = P.vz = 0;
    P.boostT = 0; P.climbing = false; P.emote = null;
    studio.open = false;
    ui.updateHud(P.stage, W.checkpoints.length, 'fashion', 1);
    fashion.startNewRound(SAVE.username, fashionTempStyle, fashionTempEq);
    rebuildMyAvatar();
    // Wide establishing shot of the house, then the camera glides in behind her: free to explore
    toFoyer();
    camera.position.set(0, 5.0, 14.4);
    cam.look.set(0, 3.2, -10);
    refreshFashionUI();
    ui.showBanner('👗 Explore the wings, dress up, then walk the runway!', 3.6);
    SFX.checkpoint();
  } else {
    tower.setVisible(false);
    fashion.setVisible(false);
    W.world.visible = true;
    bots.restoreToObby();
    rebuildMyAvatar();
    warpToStage(P.stage, true);
  }
  refreshLeaderboard();
}

function warpToStage(idx, announce = true) {
  const cp = W.checkpoints[clamp(idx, 0, W.checkpoints.length - 1)];
  P.stage = cp.stage;
  P.x = cp.x; P.y = cp.y + 0.6; P.z = cp.z;
  P.vx = P.vy = P.vz = 0;
  P.jumpsUsed = 0; P.boostT = 0;
  P.carpetActive = false; P.carpetFuel = 2.6;
  P.balloonActive = false; P.balloonFuel = 3.2;
  P.grappleT = 0; ropeLine.visible = false;
  P.climbing = false;
  if (P.avatar) P.avatar.root.visible = true;
  if (announce) {
    P.stageFails = 0;
    ui.setSkipVisible(false);
    ui.showBanner(`Stage ${cp.stage + 1}: ${cp.name}`);
  }
  ui.updateHud(P.stage, W.checkpoints.length, P.mode, currentTowerFloor());
  refreshLeaderboard();
}

function triggerRespawn(label = 'OOF!') {
  if (P.respawnT > 0) return;
  if (P.mode === 'fashion') { // nobody goes splat in couture: just hop back to the styling dais
    if (fashion.state.phase === 'dress') { P.x = DAIS.x; P.y = RUNWAY.top; P.z = DAIS.z; P.vx = P.vy = P.vz = 0; }
    return;
  }
  SFX.oof();
  spawnOofRagdoll(scene, P.x, P.y, P.z, P.facing, SAVE.style);
  spawnBurst(P.x, P.y + 1, P.z, [0xff6b8b, 0xffe46b, 0x82e6ff], 14, 6);
  if (P.avatar) P.avatar.root.visible = false;
  ropeLine.visible = false;
  P.grappleT = 0;
  if (P.mode === 'obby' && P.stage < W.checkpoints.length - 1) {
    P.stageFails++;
    if (P.stageFails >= 2) ui.setSkipVisible(true);
  }
  ui.popText(label, true);
  P.respawnT = 0.72;
}

function triggerEmote(emoteId) {
  P.emote = emoteId;
  P.emoteT = 0;
  // Turn avatar to face the camera during social emotes so you see her cute kawaii face & outfit!
  if (emoteId === 'wave' || emoteId === 'dance' || emoteId === 'cheer' || emoteId === 'starPose') {
    P.facing = P.camYaw + Math.PI;
  }
  SFX.emote();
  const labels = { dance: '💃 Dancing!', wave: '👋 Hello!', cheer: '🎉 Woohoo!', starPose: '✨ Slay!', sit: '🪑 Chilling', flip: '🤸 Flip!' };
  P.avatar?.setSpeech(labels[emoteId] || '✨', 2.4);
}

/** Shop buys & hatched pets made mid-show go straight on, without losing the rest of the outfit. */
function tryOnInSalon(eqKey, id) {
  if (P.mode !== 'fashion' || fashion.state.phase !== 'dress' || !['wings', 'hat', 'pet'].includes(eqKey)) return;
  fashionTempEq[eqKey] = id;
  fashion.syncPlayerLook(SAVE.username, fashionTempStyle, fashionTempEq);
  refreshFashionUI();
}

/* -------- Mystery Egg Hatching -------- */
function hatchEgg(eggId) {
  const egg = EGGS.find(e => e.id === eggId);
  if (!egg) return false;
  if (SAVE.coins < egg.price) {
    SFX.oof();
    ui.popText(`Need ${egg.price} 🪙`, true);
    return false;
  }
  SAVE.coins -= egg.price;
  const pet = rollEgg(eggId);
  const wasDup = SAVE.owned.pets.includes(pet.id);
  const refund = wasDup ? Math.round(egg.price * 0.55) : 0;
  if (wasDup) {
    SAVE.coins += refund;
  } else {
    SAVE.owned.pets.push(pet.id);
  }
  SAVE.eq.pet = pet.id;
  persist();
  tryOnInSalon('pet', pet.id);
  rebuildMyAvatar();
  ui.updateHud(P.stage, W.checkpoints.length, P.mode, currentTowerFloor());
  ui.renderShop(W.checkpoints, P.stage);
  ui.showEggHatchOverlay(egg, pet, wasDup, refund);
  spawnBurst(P.x, P.y + 1.8, P.z, [0xffd44d, 0xff6ab5, 0x62f295, 0x82e6ff, 0xc278ff], 30, 8.5);
  if (pet.rarity === 'Legendary' || pet.rarity === 'Mythic') {
    ui.appendChat('', `✨ ${SAVE.username} hatched a ${pet.rarity.toUpperCase()} ${pet.name} ${pet.emoji}!`, 'sys');
  }
  return true;
}

/* -------- Tower Mutator Purchase -------- */
function buyTowerMutator(mutId) {
  const mut = TOWER_MUTATORS.find(m => m.id === mutId);
  if (!mut) return false;
  if (mutId !== 'extraTime' && tower.state.mutators[mutId]) {
    ui.showBanner(`${mut.label} is already active!`, 1.2);
    return false;
  }
  if (SAVE.coins < mut.price) {
    SFX.oof();
    ui.popText(`Need ${mut.price} 🪙`, true);
    return false;
  }
  SAVE.coins -= mut.price;
  persist();
  SFX.buy();
  if (mutId === 'extraTime') {
    tower.state.timeLeft += 60;
    ui.popText('⏱️ +60 SECONDS!');
  } else {
    tower.state.mutators[mutId] = true;
    ui.popText(`${mut.label} ON!`);
  }
  ui.appendChat('', `🗼 ${SAVE.username} activated ${mut.label} in Tower of Hell!`, 'sys');
  ui.updateHud(P.stage, W.checkpoints.length, P.mode, currentTowerFloor());
  return true;
}

/* -------- Shop & Gear Actions -------- */
function buyOrEquip(cat, itemId) {
  const list = CATALOG[cat];
  const item = list?.find(x => x.id === itemId);
  if (!item) return false;
  const eqKey = cat === 'pets' ? 'pet' : cat === 'hats' ? 'hat' : cat === 'trails' ? 'trail' : cat === 'gear' ? 'gear' : 'wings';
  const owned = SAVE.owned[cat].includes(itemId);
  if (!owned) {
    if (SAVE.coins < item.price) {
      SFX.oof();
      ui.popText(`Need ${item.price} 🪙`, true);
      return false;
    }
    SAVE.coins -= item.price;
    SAVE.owned[cat].push(itemId);
    SFX.buy();
    spawnBurst(P.x, P.y + 1.4, P.z, [0xffd44d, 0x5ef3a0, 0xff78b8], 22, 7.5);
    ui.popText(`Unlocked ${item.name}!`);
  } else {
    if (cat === 'gear') {
      if (SAVE.eq.gear === itemId && itemId !== 'cola' && itemId !== 'grapple') {
        SAVE.eq.gear = 'none';
        persist();
        rebuildMyAvatar();
        ui.updateHud(P.stage, W.checkpoints.length, P.mode, currentTowerFloor());
        ui.renderShop(W.checkpoints, P.stage);
        SFX.coin();
        return true;
      }
      if (itemId === 'speed' || itemId === 'gravity') SFX.coil();
      else if (itemId === 'carpet') SFX.carpet();
      else if (itemId === 'balloons') SFX.balloon();
      else SFX.coin();
    } else {
      SFX.coin();
    }
  }
  SAVE.eq[eqKey] = itemId;
  persist();
  tryOnInSalon(eqKey, itemId);
  rebuildMyAvatar();
  ui.updateHud(P.stage, W.checkpoints.length, P.mode, currentTowerFloor());
  ui.renderShop(W.checkpoints, P.stage);
  return true;
}

function sipBloxyCola() {
  if (P.respawnT > 0) return;
  if (P.colaCd > 0) { ui.showBanner(`🥤 Cola ready in ${Math.ceil(P.colaCd)}s`, 1.0); return; }
  P.colaBoostT = 4.0;
  P.colaSipT = 0.65;
  P.colaCd = 6.0;
  SFX.cola();
  spawnBurst(P.x, P.y + 1.5, P.z, [0xff4d6d, 0xffd44d, 0xffffff], 14, 5.5);
  ui.popText('🥤 BLOXY BOOST!');
  P.avatar?.setSpeech('🥤 *slurp* SPEEEED!', 2.2);
}

function fireGrappleHook() {
  if (P.respawnT > 0) return;
  if (P.grappleCd > 0) { ui.showBanner(`🪝 Grapple ready in ${P.grappleCd.toFixed(1)}s`, 0.9); return; }
  const activeWorld = P.mode === 'tower' ? tower.state : W;
  const fwdX = -Math.sin(P.camYaw);
  const fwdZ = -Math.cos(P.camYaw);
  let best = null, bestScore = -1e9;
  for (const p of (activeWorld.platforms || [])) {
    if (p.state === 'gone' || p.type === 'lava' || p.type === 'fakeGlass') continue;
    const dx = p.x - P.x, dy = (p.y + p.h / 2) - P.y, dz = p.z - P.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 2.2 || dist > (P.mode === 'tower' ? 13.5 : 22)) continue;
    if (P.mode === 'tower' && dy > 9.5) continue;
    const hDist = Math.hypot(dx, dz) || 1;
    const align = (dx * fwdX + dz * fwdZ) / hDist;
    if (align < 0.35 && dy < 1.5) continue;
    const score = align * 14 + (P.mode === 'tower' ? dy * 1.4 : dy * 0.5) - dist * 0.35;
    if (score > bestScore) {
      bestScore = score;
      best = { x: p.x, y: p.y + p.h / 2 + 0.9, z: p.z };
    }
  }
  P.grappleCd = 1.8;
  SFX.grapple();
  if (best) {
    P.grappleTarget = best;
    P.grappleT = 0.32;
    P.onGround = false;
    P.jumpsUsed = 1;
    spawnBurst(best.x, best.y, best.z, [0x5ef3a0, 0x82e6ff], 12, 5.5);
    ui.popText('🪝 ZIP!!');
  } else {
    // Fallback grappling zip-dash forward & upward so it always feels great!
    P.vx = fwdX * 15;
    P.vz = fwdZ * 15;
    P.vy = 13.5;
    P.onGround = false;
    spawnBurst(P.x, P.y + 1, P.z, 0x5ef3a0, 10, 5);
  }
}

function handleHotbarPress(gearId) {
  const owned = SAVE.owned.gear.includes(gearId);
  if (!owned) {
    const ok = buyOrEquip('gear', gearId);
    if (!ok) ui.openShopTab('gear', W.checkpoints, P.stage);
    return;
  }
  if (gearId === 'cola') {
    if (SAVE.eq.gear !== 'cola') {
      SAVE.eq.gear = 'cola'; persist(); rebuildMyAvatar();
      ui.updateHud(P.stage, W.checkpoints.length, P.mode, currentTowerFloor());
    }
    sipBloxyCola();
    return;
  }
  if (gearId === 'grapple') {
    if (SAVE.eq.gear !== 'grapple') {
      SAVE.eq.gear = 'grapple'; persist(); rebuildMyAvatar();
      ui.updateHud(P.stage, W.checkpoints.length, P.mode, currentTowerFloor());
    }
    fireGrappleHook();
    return;
  }
  buyOrEquip('gear', gearId);
}

function triggerRebirth() {
  SAVE.rebirths++;
  SAVE.maxStage = 0;
  const bonus = addCoins(150);
  persist();
  P.summitWon = false;
  P.runStart = performance.now();
  SFX.rebirth();
  spawnBurst(P.x, P.y + 1.5, P.z, [0xffd44d, 0xff78e8, 0x5ef3a0, 0x82e6ff], 36, 9.5);
  rebuildMyAvatar();
  warpToStage(0, false);
  ui.showBanner(`👑 REBIRTH #${SAVE.rebirths}! Coins now ×${coinMult().toFixed(1)} (+${bonus} 🪙)`, 5.2);
  ui.popText(`👑 REBIRTH #${SAVE.rebirths}!`);
  ui.appendChat('', `👑 ${SAVE.username} reached Rebirth #${SAVE.rebirths}!`, 'sys');
  P.avatar?.setSpeech(`👑 REBIRTH #${SAVE.rebirths}!!`, 4.5);
  refreshLeaderboard();
}

function refreshLeaderboard() {
  const rows = [
    { id: 'me', name: SAVE.username, stage: P.mode === 'tower' ? currentTowerFloor() : (P.stage + 1), rebirths: SAVE.rebirths, kind: 'me' },
    ...coop.getLeaderboardRows(),
    ...bots.getLeaderboardRows(),
  ];
  ui.renderLeaderboard(rows);
}

/* -------- Touch + Keyboard Controls -------- */
const keys = {};
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (!P.started) return;
  if (e.code === 'Space') { e.preventDefault(); P.jumpBuf = 0.14; P.jumpHeld = true; }
  if (e.code === 'KeyR') triggerRespawn('OOF! (Reset)');
  if (P.mode === 'fashion') {
    if (e.code === 'Escape') { closeStudio(); closeBooth(); ui.showHouses(false); }
    if (e.code === 'KeyC' && !studio.open) P.camYaw = P.facing;
    const pose = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
    if (pose >= 0 && !e.repeat) strikePose(['starPose', 'dance', 'twirl', 'wave', 'flip'][pose]);
    return; // gear hotbar is packed away in the salon
  }
  if (e.code === 'KeyC') { P.camYaw = P.facing; ui.showBanner('🎯 Camera Centered', 0.9); }
  if (e.code === 'KeyG' && SAVE.owned.gear.includes('grapple')) handleHotbarPress('grapple');
  if (e.code === 'Digit1') handleHotbarPress('speed');
  if (e.code === 'Digit2') handleHotbarPress('gravity');
  if (e.code === 'Digit3') handleHotbarPress('cola');
  if (e.code === 'Digit4') handleHotbarPress('carpet');
  if (e.code === 'Digit5') handleHotbarPress('grapple');
  if (e.code === 'Digit6') handleHotbarPress('balloons');
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    SAVE.shiftLock = !SAVE.shiftLock; persist();
    const b = $('shiftBtn');
    if (b) { b.classList.toggle('active', SAVE.shiftLock); b.textContent = SAVE.shiftLock ? '🔒' : '🔓'; }
  }
});
addEventListener('keyup', e => {
  keys[e.code] = false;
  if (e.code === 'Space') P.jumpHeld = false;
});

const joy = { id: null, dx: 0, dy: 0 };
const joyBase = $('joyBase'), joyKnob = $('joyKnob');
function moveJoy(e) {
  const r = joyBase.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const maxR = r.width * 0.36;
  let vx = e.clientX - cx, vy = e.clientY - cy;
  const d = Math.hypot(vx, vy) || 1;
  if (d > maxR) { vx = (vx / d) * maxR; vy = (vy / d) * maxR; }
  joy.dx = vx / maxR; joy.dy = vy / maxR;
  joyKnob.style.transform = `translate(${vx}px, ${vy}px)`;
}
joyBase.addEventListener('pointerdown', e => {
  e.stopPropagation(); audio();
  joy.id = e.pointerId; joyBase.setPointerCapture?.(e.pointerId); moveJoy(e);
});
joyBase.addEventListener('pointermove', e => { if (joy.id === e.pointerId) moveJoy(e); });
const endJoy = e => {
  if (joy.id !== e.pointerId) return;
  joy.id = null; joy.dx = joy.dy = 0; joyKnob.style.transform = 'translate(0,0)';
};
joyBase.addEventListener('pointerup', endJoy);
joyBase.addEventListener('pointercancel', endJoy);

const jumpBtn = $('jumpBtn');
jumpBtn.addEventListener('pointerdown', e => {
  e.stopPropagation(); audio();
  P.jumpBuf = 0.14; P.jumpHeld = true;
});
const releaseJump = () => { P.jumpHeld = false; };
jumpBtn.addEventListener('pointerup', releaseJump);
jumpBtn.addEventListener('pointercancel', releaseJump);

const camPointers = new Map();
let pinchPrevDist = 0;
const camMin = () => (P.mode === 'fashion' ? 3.4 : 1.2);
function getPinchDist() {
  const pts = [...camPointers.values()];
  if (pts.length < 2) return 0;
  return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}
canvas.addEventListener('pointerdown', e => {
  if (!P.started) return;
  audio();
  camPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (camPointers.size === 2) pinchPrevDist = getPinchDist();
});
addEventListener('pointermove', e => {
  const prev = camPointers.get(e.pointerId);
  if (!prev) return;
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
  prev.x = e.clientX; prev.y = e.clientY;
  if (camPointers.size >= 2) {
    const curDist = getPinchDist();
    if (pinchPrevDist > 10 && curDist > 10) {
      if (studio.open) studio.zoom = clamp(studio.zoom * (pinchPrevDist / curDist), 0.55, 1.2);
      else P.camDist = clamp(P.camDist * (pinchPrevDist / curDist), camMin(), 22);
    }
    pinchPrevDist = curDist;
  } else if (studio.open) {
    studio.spin += dx * 0.011;
    studio.vel = clamp(dx * 0.35, -9, 9); // flick to keep twirling
    studio.twirl = 0;
  } else if (camPointers.size === 1) {
    P.camYaw -= dx * 0.006;
    P.camPitch = clamp(P.camPitch + dy * 0.0045, 0.08, 1.05);
  }
});
const endCam = e => {
  if (!camPointers.has(e.pointerId)) return;
  camPointers.delete(e.pointerId);
  pinchPrevDist = camPointers.size === 2 ? getPinchDist() : 0;
};
addEventListener('pointerup', endCam);
addEventListener('pointercancel', endCam);

document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
canvas.addEventListener('touchmove', e => { if (e.touches.length >= 2) e.preventDefault(); }, { passive: false });
canvas.addEventListener('wheel', e => {
  if (!P.started) return;
  e.preventDefault();
  if (studio.open) { studio.zoom = clamp(studio.zoom + Math.sign(e.deltaY) * 0.05, 0.55, 1.2); return; }
  P.camDist = clamp(P.camDist + Math.sign(e.deltaY) * 1.1, camMin(), 22);
}, { passive: false });

addEventListener('resize', () => {
  if (P.mode !== 'fashion') camera.fov = makeFov();
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* -------- Main Physics & Game Loop -------- */
let clock = 0, lastMs = 0, fireworkT = 0, lbRefreshT = 0;

function stepGame(dt) {
  const inTower = P.mode === 'tower';
  const inFashion = P.mode === 'fashion';
  const activeWorld = inTower ? tower.state : inFashion ? fashion.state : W;
  const petData = getEquippedPetData();

  // Animate Obby Plaza props when in Obby mode
  if (!inTower && !inFashion) {
    for (const tex of W.animatedTextures) tex.offset.x -= dt * 0.9;
    const discoCols = [0xff5fa2, 0xffd44d, 0x4dff9b, 0x4dc8ff, 0xc06bff];
    const stepIdx = Math.floor(clock * 2.4);
    for (const tile of W.discoTiles) tile.mat.color.setHex(discoCols[(tile.idx + stepIdx) % discoCols.length]);
    if (W.fountainCrown) {
      W.fountainCrown.rotation.y = clock * 2.5;
      W.fountainCrown.position.y = 2.25 + Math.sin(clock * 4) * 0.14;
    }
    if (W.rebirthPortal) {
      W.rebirthPortal.ring.rotation.z = clock * 2.1;
      if (W.rebirthPortal.cool > 0) W.rebirthPortal.cool -= dt;
    }
    if (W.towerPortal) {
      W.towerPortal.ring.rotation.x = clock * 2.2;
      if (W.towerPortal.cool > 0) W.towerPortal.cool -= dt;
    }
    if (W.fashionPortal) {
      W.fashionPortal.ring.rotation.x = -clock * 2.1;
      if (W.fashionPortal.cool > 0) W.fashionPortal.cool -= dt;
    }
    if (W.eggStand) {
      W.eggStand.mesh.rotation.y = clock * 1.6;
      W.eggStand.mesh.position.y = 1.65 + Math.sin(clock * 3.5) * 0.15;
      if (W.eggStand.cool > 0) W.eggStand.cool -= dt;
    }
    if (W.adminBtn && W.adminBtn.cool > 0) W.adminBtn.cool -= dt;
  } else if (inFashion) {
    fashion.update(dt, clock, P, spawnBurst);
    if (fashion.state.phase === 'dress') fashion.state.hold = ui.panelOpen();
    ui.updateFashionTimer(fashion.state);
  } else {
    // Tower of Hell timer, Halo spin, Win pad & round cycling
    if (tower.state.haloMesh) tower.state.haloMesh.rotation.y = clock * 2.0;
    if (tower.state.resetDelay > 0) {
      tower.state.resetDelay -= dt;
      if (tower.state.resetDelay <= 0) {
        tower.state.roundNum++;
        tower.generateNewTower(true);
        spawnInTower();
        ui.showBanner(`🗼 NEW TOWER #${tower.state.roundNum}! GO!!`, 2.6);
      }
    } else {
      tower.state.timeLeft -= dt;
      if (tower.state.timeLeft <= 0) {
        tower.state.roundNum++;
        tower.generateNewTower(true);
        spawnInTower();
        ui.showBanner(`⏱️ Time's Up! Welcome to Tower #${tower.state.roundNum}!`, 3.0);
        SFX.checkpoint();
      }
    }
  }

  // Update active world's platforms (moving, pulsing, fading, fakeGlass)
  for (const p of activeWorld.platforms) {
    p.prevX = p.x; p.prevY = p.y; p.prevZ = p.z;
    if (p.type === 'moveX') {
      p.x = p.baseX + Math.sin(clock * p.speed + p.ph) * p.amp;
      p.mesh.position.x = p.x;
    } else if (p.type === 'moveZ') {
      p.z = p.baseZ + Math.sin(clock * p.speed + p.ph) * p.amp;
      p.mesh.position.z = p.z;
    } else if (p.type === 'pulse') {
      const cyc = ((clock * 0.28) + p.pulseGroup * 0.5) % 1;
      if (cyc > 0.72) {
        p.state = 'gone'; p.mesh.visible = false;
      } else {
        p.state = 'idle'; p.mesh.visible = true;
        p.mesh.material.opacity = cyc > 0.54 ? (Math.sin(clock * 28) > 0 ? 0.95 : 0.32) : 1.0;
        p.mesh.material.transparent = cyc > 0.54;
      }
    } else if (p.type === 'fade' || p.type === 'fakeGlass') {
      if (p.state === 'shaking') {
        p.timer -= dt;
        p.mesh.position.x = p.baseX + Math.sin(clock * 55) * 0.1;
        if (p.timer <= 0) {
          p.state = 'gone';
          p.timer = p.type === 'fakeGlass' ? 7.0 : 3.2;
          p.mesh.visible = false;
          if (p.type === 'fakeGlass') SFX.glass();
          spawnBurst(p.x, p.y, p.z, p.type === 'fakeGlass' ? 0x9ef0ff : 0xffdf70, 10, 4.5);
        }
      } else if (p.state === 'gone') {
        p.timer -= dt;
        if (p.timer <= 0) { p.state = 'idle'; p.mesh.position.x = p.baseX; p.mesh.visible = true; }
      }
    }
  }

  // Update hazards
  for (const h of activeWorld.hazards) {
    if (h.type === 'spinner') {
      h.angle += h.speed * dt;
      h.grp.rotation.y = h.angle;
    } else if (h.type === 'ghost') {
      h.x = h.baseX + Math.sin(clock * h.speed + h.ph) * h.span;
      h.grp.position.set(h.x, h.y + Math.sin(clock * 4 + h.ph) * 0.2, h.z);
    } else if (h.type === 'boulder') {
      const span = h.zEnd - h.zStart;
      h.z = h.zStart + ((clock * h.speed + h.ph * 6) % span);
      h.mesh.position.set(h.x, h.y, h.z);
      h.mesh.rotation.x += dt * h.speed * 1.1;
    }
  }

  // Collect coins
  for (const c of activeWorld.coins) {
    if (c.taken) {
      c.respawn -= dt;
      if (c.respawn <= 0) { c.taken = false; c.mesh.visible = true; }
      continue;
    }
    c.mesh.rotation.y = clock * 3.2 + c.ph;
    c.mesh.position.y = c.y + Math.sin(clock * 3.5 + c.ph) * 0.14;
    if (Math.hypot(P.x - c.x, (P.y + 0.9) - c.y, P.z - c.z) < 1.32) {
      c.taken = true; c.respawn = c.respawnSecs || 40; c.mesh.visible = false;
      addCoins(c.value);
      SFX.coin();
      spawnBurst(c.x, c.y, c.z, 0xffd740, 7, 4.2);
      ui.updateHud(P.stage, W.checkpoints.length, P.mode, currentTowerFloor());
    }
  }

  // Obby-only interactables (Secret Chests, Plaza Tycoon Pads, Tower Portal, Egg Stand, Admin Button)
  if (!inTower && !inFashion) {
    for (const ch of W.chests) {
      ch.halo.rotation.z = clock * 2.4;
      if (!ch.opened && Math.hypot(P.x - ch.x, (P.y + 0.6) - ch.y, P.z - ch.z) < 1.75) {
        ch.opened = true; ch.lid.rotation.x = -0.9;
        if (!SAVE.chestsFound.includes(ch.id)) { SAVE.chestsFound.push(ch.id); persist(); }
        const gained = addCoins(ch.reward);
        SFX.chest();
        spawnBurst(ch.x, ch.y + 1.0, ch.z, [0xffd44d, 0xff78b8, 0x5ef3a0, 0x82e6ff], 28, 8.0);
        ui.popText(`🎁 SECRET CHEST! +${gained} 🪙`);
        ui.showBanner(`🎁 Secret Chest Found! (${SAVE.chestsFound.length}/3)`, 3.2);
        ui.updateHud(P.stage, W.checkpoints.length, P.mode, 1);
      }
    }
    for (const tp of W.pads) {
      if (tp.cool > 0) tp.cool -= dt;
      const owned = SAVE.owned[tp.cat].includes(tp.itemId);
      tp.pad.material.color.setHex(owned ? 0x6ba6ff : SAVE.coins >= tp.price ? 0x2de87c : 0x5c6878);
      if (tp.cool <= 0 && Math.hypot(P.x - tp.x, P.z - tp.z) < 1.38 && Math.abs(P.y - tp.y) < 1.0) {
        tp.cool = 1.8;
        buyOrEquip(tp.cat, tp.itemId);
      }
    }
    // Plaza Tower Portal
    if (W.towerPortal && W.towerPortal.cool <= 0 && Math.hypot(P.x - W.towerPortal.x, P.z - W.towerPortal.z) < 1.75 && Math.abs(P.y) < 1.6) {
      W.towerPortal.cool = 3.0;
      enterMode('tower');
      return;
    }
    // Plaza Fashion Show Portal
    if (W.fashionPortal && W.fashionPortal.cool <= 0 && Math.hypot(P.x - W.fashionPortal.x, P.z - W.fashionPortal.z) < 1.75 && Math.abs(P.y) < 1.6) {
      W.fashionPortal.cool = 3.0;
      enterMode('fashion');
      return;
    }
    // Plaza Egg Stand
    if (W.eggStand && W.eggStand.cool <= 0 && Math.hypot(P.x - W.eggStand.x, P.z - W.eggStand.z) < 2.0 && Math.abs(P.y) < 1.6) {
      W.eggStand.cool = 3.5;
      ui.openShopTab('pets', W.checkpoints, P.stage);
    }
    // Plaza Admin Chaos Button
    if (W.adminBtn && W.adminBtn.cool <= 0 && Math.hypot(P.x - W.adminBtn.x, P.z - W.adminBtn.z) < 1.4 && Math.abs(P.y) < 1.2) {
      W.adminBtn.cool = 9.0;
      events.triggerEvent(null, 'obby', P);
    }
  }

  // Update Live Crazy Events
  events.update(
    dt, clock, P.mode, P,
    (cx, cy, cz) => {
      addCoins(5);
      SFX.coin();
      spawnBurst(cx, cy, cz, 0xffe047, 8, 4.5);
      ui.updateHud(P.stage, W.checkpoints.length, P.mode, currentTowerFloor());
    },
    () => triggerRespawn('🔥 FLOOR IS LAVA! OOF!')
  );
  ui.updateEventBar(events.getActive());

  // Respawn OOF freeze window
  if (P.respawnT > 0) {
    P.respawnT -= dt;
    if (P.respawnT <= 0) {
      if (inTower) {
        P.x = 0; P.y = 0.6; P.z = 5.4; P.vx = P.vy = P.vz = 0;
        if (P.avatar) P.avatar.root.visible = true;
      } else {
        warpToStage(P.stage, false);
      }
    }
    return;
  }

  // Cooldowns
  if (P.colaBoostT > 0) P.colaBoostT -= dt;
  if (P.colaSipT > 0) P.colaSipT -= dt;
  if (P.colaCd > 0) P.colaCd -= dt;
  if (P.grappleCd > 0) P.grappleCd -= dt;
  if (P.discoCool > 0) P.discoCool -= dt;

  // Grapple Hook active zip flight!
  if (P.grappleT > 0 && P.grappleTarget) {
    P.grappleT -= dt;
    const t = P.grappleTarget;
    P.x += (t.x - P.x) * Math.min(1, dt * 11);
    P.y += (t.y - P.y) * Math.min(1, dt * 11);
    P.z += (t.z - P.z) * Math.min(1, dt * 11);
    P.vx = P.vy = P.vz = 0;
    ropeLine.visible = true;
    ropeGeo.setFromPoints([new THREE.Vector3(P.x, P.y + 1.3, P.z), new THREE.Vector3(t.x, t.y - 0.5, t.z)]);
    if (P.grappleT <= 0 || Math.hypot(t.x - P.x, t.y - P.y, t.z - P.z) < 0.9) {
      P.grappleT = 0;
      P.grappleTarget = null;
      ropeLine.visible = false;
      P.vy = 4.5;
    }
  } else {
    ropeLine.visible = false;
  }

  // Laptop-friendly Q/E (and ,/.) smooth camera turning so you can play 100% keyboard-only!
  const camTurn = ((keys.KeyQ || keys.Comma) ? 1 : 0) - ((keys.KeyE || keys.Period) ? 1 : 0);
  if (camTurn !== 0) P.camYaw += camTurn * dt * 2.15;

  // Movement input (no forced auto-follow on A/D/S so you naturally see your 3D character's side & smiling front!)
  let ix = joy.dx, iz = joy.dy;
  if (keys.KeyW || keys.ArrowUp) iz -= 1;
  if (keys.KeyS || keys.ArrowDown) iz += 1;
  if (keys.KeyA || keys.ArrowLeft) ix -= 1;
  if (keys.KeyD || keys.ArrowRight) ix += 1;
  let mag = Math.hypot(ix, iz);
  if (mag > 1) { ix /= mag; iz /= mag; }
  const myTurn = inFashion && fashion.state.phase === 'runway' && !!fashion.state.contestants[fashion.state.walkIdx]?.isMe;
  if (inFashion) {
    if (studio.open) {
      // A/D, arrows, Q/E or the flick of a finger all spin her on the spot
      const turn = ix || camTurn;
      if (turn) studio.vel = turn * 2.8;
      const step = Math.min(studio.twirl, dt * (2.2 + studio.twirl * 2.4));
      studio.twirl -= step;
      studio.spin += step + studio.vel * dt;
      studio.vel *= Math.exp(-dt * 3.2);
      ix = iz = mag = 0; P.jumpBuf = 0;
    } else if (myTurn) {
      // The camera is out front, so "up" struts towards it. Left alone she walks the catwalk herself.
      P.camYaw = 0;
      if (P.emote && P.emoteT >= POSE_DUR[P.emote]) { P.emote = null; ui.setActiveFashionPose(null); }
      if (mag > 0.15 && P.poseLockT <= 0) { runwayManual = true; iz = -iz; }
      else if (P.poseLockT > 0) { ix = iz = mag = 0; }
      else if (!runwayManual && P.z < DAIS.z - 0.08) {
        if (!P.emote) { iz = 1; ix = clamp(-P.x, -0.4, 0.4); mag = 1; }
      } else if (!P.emote && P.onGround && !runwayManual) {
        // Left alone on the dais she keeps the cameras happy by herself
        P.emote = ['starPose', 'wave', 'dance'][autoPose++ % 3]; P.emoteT = 0; P.poseBurstDone = false; ui.setActiveFashionPose(P.emote); fashion.volley(4);
      }
      if (P.emote) {
        // Keep the performer facing the judges/camera during runway poses
        let df = Math.PI - P.facing;
        while (df > Math.PI) df -= Math.PI * 2;
        while (df < -Math.PI) df += Math.PI * 2;
        P.facing += df * Math.min(1, dt * 12);
        // Every photographer fires on the peak of the pose
        if (!P.poseBurstDone && P.emoteT >= (POSE_PEAK[P.emote] || 0.5)) {
          P.poseBurstDone = true;
          fashion.snap(4);
          spawnBurst(P.x, P.y + 1.5, P.z, [0xffd978, 0xff7fc4, 0xffffff, 0x9ce8ff], 20, 4.8);
        }
      }
    } else if (booth.open) {
      if (P.emote && P.emoteT >= POSE_DUR[P.emote]) { P.emote = null; ui.setActiveFashionPose(null); }
      if (P.emote && !P.poseBurstDone && P.emoteT >= (POSE_PEAK[P.emote] || 0.5)) { P.poseBurstDone = true; booth.snap = true; shutter(true); spawnBurst(P.x, P.y + 1.8, P.z, [0xffffff, 0xffe9a8], 8, 3.2); }
      ix = iz = mag = 0; P.jumpBuf = 0;
    } else if (fashion.state.phase !== 'dress' || ui.panelOpen()) { ix = iz = mag = 0; P.jumpBuf = 0; }
  }

  if (P.poseLockT > 0) P.poseLockT = Math.max(0, P.poseLockT - dt);
  if (P.emote) {
    P.emoteT += dt;
    if (isMove(P.emote) && P.emoteT >= POSE_DUR[P.emote]) {
      P.emote = null;
      if (inFashion) ui.setActiveFashionPose?.(null);
    } else if (P.emote && !isMove(P.emote) && mag > 0.25 && P.poseLockT <= 0) {
      P.emote = null;
      if (inFashion) ui.setActiveFashionPose?.(null);
    }
  }

  const sinY = Math.sin(P.camYaw), cosY = Math.cos(P.camYaw);
  const towerFast = inTower && tower.state.mutators.highSpeed ? 1.38 : 1.0;
  const discoFast = events.isDisco() ? 1.38 : 1.0;
  const petSpd = 1 + (petData?.speedBonus || 0);
  const speedMult = (SAVE.eq.gear === 'speed' ? 1.45 : 1.0) * (P.colaBoostT > 0 ? 1.38 : 1.0) * towerFast * discoFast * petSpd;
  const moveSpeed = inFashion ? (myTurn ? 3.7 : 6.4) : (P.boostT > 0 ? 17.8 : 9.8) * speedMult;
  if (P.boostT > 0) P.boostT -= dt;

  if (P.grappleT <= 0) {
    const targetVx = (ix * cosY + iz * sinY) * moveSpeed;
    const targetVz = (-ix * sinY + iz * cosY) * moveSpeed;
    // Snappier braking when letting go of movement so you land & stick cleanly on small stones!
    const accel = mag > 0.08 ? 16 : 24;
    P.vx += (targetVx - P.vx) * Math.min(1, dt * accel);
    P.vz += (targetVz - P.vz) * Math.min(1, dt * accel);

    if (inFashion && (studio.open || booth.open || (myTurn && mag <= 0.08))) {
      const want = studio.open ? studio.yaw + Math.PI + (studio.tab === 'beauty' ? 0.10 : 0.30) + studio.spin : booth.open ? booth.yaw + Math.PI : Math.PI;
      P.facing += Math.atan2(Math.sin(want - P.facing), Math.cos(want - P.facing)) * Math.min(1, dt * (studio.open ? 22 : 8));
    } else if (!inFashion && (SAVE.shiftLock || P.camDist < 2.4)) {
      P.facing = P.camYaw;
    } else if (mag > 0.08) {
      const wantFace = Math.atan2(-targetVx, -targetVz);
      let diff = wantFace - P.facing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      P.facing += diff * Math.min(1, dt * 15);
    }
    if (mag > 0.08) P.walkPh += dt * (inFashion ? (myTurn ? 8.5 : 10.5) : speedMult > 1.2 || P.boostT > 0 ? 17 : 12);

    // Truss climbing
    P.climbing = false;
    for (const tr of activeWorld.trusses) {
      if (
        Math.abs(P.x - tr.x) <= tr.w / 2 + 0.58 &&
        Math.abs(P.z - tr.z) <= tr.d / 2 + 0.65 &&
        P.y >= tr.yMin - 0.5 && P.y <= tr.yMax + 0.35
      ) {
        P.climbing = true;
        P.jumpsUsed = 0;
        P.vy = (mag > 0.12 || P.jumpHeld) ? 7.0 : 0;
        if (P.y >= tr.yMax - 0.25 && (mag > 0.12 || P.jumpHeld)) {
          P.vy = 7.6;
        }
        break;
      }
    }

    // Jump + Double Jump + Gravity Coil + Moon Gravity + Magic Carpet + Rainbow Balloons!
    if (P.onGround) {
      P.coyote = 0.18;
      P.carpetFuel = 2.6; P.carpetActive = false;
      P.balloonFuel = 3.2; P.balloonActive = false;
    } else {
      P.coyote = Math.max(0, P.coyote - dt);
    }
    if (P.jumpBuf > 0) P.jumpBuf = Math.max(0, P.jumpBuf - dt);

    const lowGrav = SAVE.eq.gear === 'gravity' || (inTower && tower.state.mutators.lowGrav) || events.isMoonGrav();
    const hasCarpet = SAVE.eq.gear === 'carpet';
    const hasBalloons = SAVE.eq.gear === 'balloons';
    const petJump = 1 + (petData?.jumpBonus || 0);

    if (P.jumpBuf > 0 && !P.climbing) {
      if (P.coyote > 0) {
        P.vy = (lowGrav ? 15.6 : 14.2) * petJump;
        P.onGround = false; P.coyote = 0; P.jumpBuf = 0; P.jumpsUsed = 1;
        P.emote = null;
        if (lowGrav) SFX.gravJump(); else SFX.jump();
      } else if (P.jumpsUsed < 2) {
        P.vy = (lowGrav ? 14.6 : (SAVE.eq.wings !== 'none' ? 14.6 : 13.0)) * petJump;
        P.jumpBuf = 0; P.jumpsUsed = 2;
        SFX.dblJump();
        spawnBurst(P.x, P.y + 0.3, P.z, lowGrav ? 0x50e8ff : (SAVE.eq.wings !== 'none' ? [0xff9ef0, 0xffe478, 0x82e6ff] : 0xffffff), 10, 4.5);
      }
    }

    // Rainbow Balloons float UP while holding Jump!
    if (hasBalloons && !P.onGround && !P.climbing && P.jumpHeld && P.balloonFuel > 0) {
      P.balloonActive = true;
      P.balloonFuel -= dt;
      P.vy += (6.6 - P.vy) * Math.min(1, dt * 7);
      if (Math.random() < 0.35) spawnBurst(P.x, P.y + 2.4, P.z, [0xff5fa2, 0xffd44d, 0x4dc8ff], 1, 1.4);
    } else {
      P.balloonActive = false;
    }

    // Magic Carpet mid-air hover-glide
    if (hasCarpet && !P.onGround && !P.climbing && P.jumpHeld && P.vy < 0.8 && P.carpetFuel > 0) {
      P.carpetActive = true;
      P.carpetFuel -= dt;
      P.vy = Math.max(P.vy, -1.35);
      P.vx *= 1.015; P.vz *= 1.015;
      if (Math.random() < 0.4) spawnBurst(P.x, P.y, P.z, [0xff5fa2, 0xffd44d, 0x9b30ff], 1, 1.5);
    } else {
      P.carpetActive = false;
    }

    const prevY = P.y;
    if (!P.climbing && !P.balloonActive) {
      const grav = P.carpetActive ? 4.5 : lowGrav ? 17.5 : 28.5;
      P.vy -= grav * dt;
    }
    P.x += P.vx * dt;
    P.y += P.vy * dt;
    P.z += P.vz * dt;
    if (inFashion) {
      if (myTurn) {
        P.x = clamp(P.x, -1.9, 1.9);
        P.z = clamp(P.z, RUNWAY.z0, DAIS.z + 2.2);
      } else {
        P.x = clamp(P.x, -ROOM.hx + 0.8, ROOM.hx - 0.8);
        P.z = clamp(P.z, ROOM.back + 1.7, ROOM.front - 1.0);
        // Furniture is solid: slide round it instead of walking through
        if (!studio.open && !booth.open) for (const [cx, cz, r] of fashion.state.colliders) {
          const dx = P.x - cx, dz = P.z - cz, d = Math.hypot(dx, dz) || 1, min = r + 0.35;
          if (d < min) { P.x = cx + (dx / d) * min; P.z = cz + (dz / d) * min; }
        }
      }
    }

    // Platform collision with generous feet hitbox (0.68m) + Auto Ledge-Mantle / Clamber!
    P.onGround = false;
    const R = 0.68;
    const invincible = inTower && tower.state.mutators.invincible;
    for (const p of activeWorld.platforms) {
      if (p.state === 'gone') continue;
      const top = p.y + p.h / 2;
      const withinXZ = Math.abs(P.x - p.x) <= p.w / 2 + R && Math.abs(P.z - p.z) <= p.d / 2 + R;
      if (!withinXZ) continue;
      const normalLand = P.vy <= 0 && prevY >= top - 0.55 && P.y <= top + 0.16;
      // Smooth auto step-up for low stairs/runway curb (<0.42m) + Auto Ledge-Mantle for obby edges!
      const lowStepUp = p.type !== 'lava' && p.type !== 'fakeGlass' && P.y >= top - 0.42 && P.y < top && P.vy <= 1.0;
      const ledgeMantle = !lowStepUp && p.type !== 'lava' && p.type !== 'fakeGlass'
        && P.y >= top - 1.05 && P.y < top - 0.12 && P.vy <= 4.5
        && (mag > 0.12 || P.jumpHeld);
      if (normalLand || lowStepUp || ledgeMantle) {
        if (p.type === 'lava' && !invincible) {
          triggerRespawn('🔥 OOF! LAVA!');
          return;
        }
        if (ledgeMantle && !normalLand && !lowStepUp) {
          P.y = top + 0.04;
          P.vy = 2.8;
          P.onGround = false;
          P.jumpsUsed = 0;
          // Nudge gently onto the platform surface so you never slip back off the edge
          P.x += clamp(p.x - P.x, -0.42, 0.42);
          P.z += clamp(p.z - P.z, -0.42, 0.42);
          spawnBurst(P.x, top + 0.1, P.z, 0x7efaff, 5, 2.5);
          break;
        }
        P.y = top; P.vy = 0; P.onGround = true; P.jumpsUsed = 0;
        P.carpetActive = false; P.carpetFuel = 2.6;
        P.balloonActive = false; P.balloonFuel = 3.2;
        P.x += (p.x - p.prevX);
        P.z += (p.z - p.prevZ);

        if (p.type === 'conveyor') {
          P.x += (p.convX || 0) * dt;
          P.z += (p.convZ || 0) * dt;
        } else if (p.type === 'bounce') {
          const baseB = p.bounceV || 20.8;
          P.vy = lowGrav ? baseB + 2.0 : baseB;
          P.onGround = false; P.jumpsUsed = 1;
          SFX.bounce();
          spawnBurst(P.x, P.y, P.z, 0x62ff88, 12, 6.0);
        } else if (p.type === 'boost') {
          P.boostT = 0.65; P.vz = -18.5;
          SFX.boost();
        } else if ((p.type === 'fade' || p.type === 'fakeGlass') && p.state === 'idle') {
          p.state = 'shaking';
          p.timer = p.type === 'fakeGlass' ? 0.14 : 0.95;
        }
        break;
      }
    }
  }

  // Plaza Disco Floor auto-dance
  if (!inTower && !inFashion && P.onGround && P.stage === 0 && P.discoCool <= 0 && Math.abs(P.x - (-7.2)) < 2.6 && Math.abs(P.z - 4.4) < 2.6 && mag < 0.1 && P.emote !== 'dance') {
    P.emote = 'dance'; P.emoteT = 0; P.discoCool = 3.0;
    SFX.emote();
    P.avatar?.setSpeech('💃 Disco vibes!', 2.2);
  }

  // Trail / Speed Coil / Disco Party sparkles
  if (P.onGround && mag > 0.15 && (SAVE.eq.trail !== 'none' || (SAVE.eq.gear === 'speed' && !inFashion) || events.isDisco())) {
    P.trailT -= dt;
    if (P.trailT <= 0) {
      P.trailT = 0.08;
      const cols = events.isDisco() ? [0xff5fa2, 0xffd44d, 0x4dff9b, 0x4dc8ff, 0xc06bff]
                 : SAVE.eq.gear === 'speed' ? [0xff3048, 0xffd44d]
                 : SAVE.eq.trail === 'rainbow' ? [0xff6b8b, 0xffd44d, 0x62f295, 0x6ecbff, 0xc07eff]
                 : SAVE.eq.trail === 'fire' ? [0xc255ff, 0xff6e40, 0xffe066]
                 : [0xfff5b8, 0xffffff];
      spawnBurst(P.x, P.y + 0.12, P.z, cols[Math.floor(clock * 8) % cols.length], 2, 1.4);
    }
  }

  // Hazard checks (skipped if Tower Invincible mutator is ON!)
  const invincible = inTower && tower.state.mutators.invincible;
  if (!invincible) {
    for (const h of activeWorld.hazards) {
      if (h.type === 'spinner') {
        if (Math.abs(P.y - h.y) < 0.72) {
          const dx = P.x - h.x, dz = P.z - h.z;
          if (Math.hypot(dx, dz) < h.halfLen + 0.25) {
            for (let b = 0; b < h.blades; b++) {
              const ang = h.angle + (b * Math.PI) / h.blades;
              const perp = Math.abs(-Math.sin(ang) * dx + Math.cos(ang) * dz);
              if (perp < 0.44) { triggerRespawn('OOF!'); return; }
            }
          }
        }
      } else if (h.type === 'ghost') {
        if (Math.hypot(P.x - h.x, (P.y + 0.8) - (h.y + 0.9), P.z - h.z) < 1.1) { triggerRespawn('👻 BOO! OOF!'); return; }
      } else if (h.type === 'boulder') {
        if (Math.hypot(P.x - h.x, (P.y + 0.8) - h.y, P.z - h.z) < h.radius + 0.32) { triggerRespawn('💥 SQUISHED! OOF!'); return; }
      }
    }
  }

  // Tower Win Pad check OR Obby Checkpoints + Rebirth Portal
  if (inTower) {
    const wp = tower.state.winPad;
    if (wp && !tower.state.wonThisRound && Math.hypot(P.x - wp.x, P.z - wp.z) < 2.8 && Math.abs(P.y - wp.y) < 2.5) {
      tower.state.wonThisRound = true;
      tower.state.resetDelay = 4.6;
      SAVE.towerWins++;
      const gained = addCoins(120);
      persist();
      SFX.win();
      ui.popText(`🏆 TOWER BEATEN! +${gained} 🪙`);
      ui.showBanner(`🏆 ${SAVE.username} CONQUERED TOWER #${tower.state.roundNum}! Next tower in 5s...`, 4.6);
      ui.appendChat('', `🏆 ${SAVE.username} beat Tower of Hell #${tower.state.roundNum}! (+${gained} 🪙)`, 'sys');
      ui.updateHud(P.stage, W.checkpoints.length, 'tower', tower.state.numFloors);
      refreshLeaderboard();
    }
    if (tower.state.wonThisRound) {
      fireworkT -= dt;
      if (fireworkT <= 0) {
        fireworkT = 0.65;
        spawnBurst(rnd(-5, 5), tower.state.summitY + rnd(2, 6), rnd(-5, 5), [0xffd44d, 0xff6ab5, 0x62f295, 0x82e6ff], 22, 8.5);
      }
    }
    // Tower floor HUD update
    ui.updateTowerHud(tower.state, P.y, bots.getTowerMarkers(tower.state.summitY));
    $('stagePill').textContent = `🗼 Floor ${currentTowerFloor()} / 6`;
  } else if (!inFashion) {
    for (const cp of W.checkpoints) {
      cp.ringMesh.rotation.z = clock * 2.2;
      if (cp.stage > P.stage && Math.hypot(P.x - cp.x, P.z - cp.z) < 2.2 && Math.abs(P.y - cp.y) < 2.0) {
        P.stage = cp.stage;
        P.stageFails = 0;
        ui.setSkipVisible(false);
        let rewardTxt = '';
        if (!cp.reached) {
          cp.reached = true;
          cp.padMesh.material.color.setHex(0x32e088);
          SAVE.maxStage = Math.max(SAVE.maxStage, cp.stage);
          const gained = addCoins(15);
          rewardTxt = ` (+${gained} 🪙)`;
        }
        SFX.checkpoint();
        spawnBurst(cp.x, cp.y + 1.2, cp.z, [0xffd44d, 0xff78b8, 0x5ef3a0, 0x82e6ff], 24, 7.5);
        ui.showBanner(`⭐ Stage ${cp.stage + 1}: ${cp.name}!${rewardTxt}`);
        ui.updateHud(P.stage, W.checkpoints.length, 'obby', 1);
        refreshLeaderboard();

        if (cp.stage === W.checkpoints.length - 1 && !P.summitWon) {
          P.summitWon = true;
          const winBonus = addCoins(150);
          SAVE.summits++;
          const secs = Math.max(1, Math.round((performance.now() - P.runStart) / 1000));
          if (!SAVE.bestTime || secs < SAVE.bestTime) SAVE.bestTime = secs;
          persist();
          SFX.win();
          ui.showBanner(`👑 CROWN SUMMIT in ${secs}s! +${winBonus} 🪙 — Step into the Rebirth Portal!`, 7.0);
          ui.popText(`👑 VICTORY! +${winBonus} 🪙`);
          ui.appendChat('', `👑 ${SAVE.username} conquered all 20 stages in ${secs}s!`, 'sys');
          ui.updateHud(P.stage, W.checkpoints.length, 'obby', 1);
        }
      }
    }
    if (W.rebirthPortal && W.rebirthPortal.cool <= 0 && Math.hypot(P.x - W.rebirthPortal.x, P.z - W.rebirthPortal.z) < 2.0 && Math.abs(P.y - W.rebirthPortal.y) < 2.4) {
      W.rebirthPortal.cool = 4.0;
      triggerRebirth();
      return;
    }
    if (P.stage === W.checkpoints.length - 1) {
      fireworkT -= dt;
      if (fireworkT <= 0) {
        fireworkT = 0.85;
        spawnBurst(rnd(-7, 7), rnd(27, 32), rnd(-590, -578), [0xffd44d, 0xff6ab5, 0x62f295, 0x82e6ff, 0xc278ff], 22, 8.5);
      }
    }
  }

  // Void fall -> OOF shatter respawn
  if (P.y < -10) { triggerRespawn('OOF!'); return; }

  // Animate avatar
  if (P.avatar) {
    P.avatar.root.position.set(P.x, P.y, P.z);
    P.avatar.root.rotation.y = P.facing;
    const isFP = !inFashion && P.camDist < 2.4;
    P.avatar.body.visible = !isFP;
    if (P.avatar.nametagSprite) P.avatar.nametagSprite.visible = !isFP && !inFashion;
    animateAvatar(P.avatar, {
      onGround: P.onGround, moving: mag > 0.08, walkPh: P.walkPh,
      climbing: P.climbing, emote: P.emote, emoteT: P.emoteT,
      colaSipT: P.colaSipT, carpetActive: P.carpetActive,
      balloonActive: P.balloonActive, bigHead: events.isBigHead(), strut: inFashion,
    }, dt, clock);
  }

  // Landing drop shadow + bright cyan target ring directly below player (crystal-clear 3D depth perception!)
  let shadowY = null;
  for (const p of activeWorld.platforms) {
    if (p.state === 'gone') continue;
    const top = p.y + p.h / 2;
    if (top <= P.y + 0.2 && Math.abs(P.x - p.x) <= p.w / 2 + 0.65 && Math.abs(P.z - p.z) <= p.d / 2 + 0.65) {
      if (shadowY === null || top > shadowY) shadowY = top;
    }
  }
  if (shadowY !== null && P.respawnT <= 0) {
    dropShadow.visible = true;
    const hDiff = Math.max(0, P.y - shadowY);
    const sc = clamp(1 - hDiff * 0.06, 0.42, 1.0);
    dropShadow.position.set(P.x, shadowY + 0.035, P.z);
    dropShadow.scale.set(sc, sc, 1);
    shadowDisc.material.opacity = clamp(0.45 - hDiff * 0.035, 0.12, 0.45) * (inFashion ? 0.85 : 1.25);
    targetRing.visible = !P.onGround && !inFashion;
    targetRing.material.opacity = clamp(0.85 - hDiff * 0.04, 0.25, 0.85);
  } else {
    dropShadow.visible = false;
  }

  // Keep real-time soft sun shadow frustum & floating golden sky motes centered on the player!
  sunLight.position.set(P.x + 14, P.y + 28, P.z + 12);
  sunLight.target.position.set(P.x, P.y, P.z);
  sunLight.target.updateMatrixWorld();
  motePoints.position.set(P.x, P.y + Math.sin(clock * 0.8) * 0.6, P.z);
  motePoints.rotation.y = clock * 0.06;

  // Sparkling water fountain droplets on Pet Plaza!
  if (!inTower && !inFashion && P.stage === 0 && Math.random() < dt * 7) {
    spawnBurst(0, 2.25, 8.0, [0x6ef3ff, 0xffffff, 0xffe46b], 1, 2.6);
  }

  // Sky / Fog transitions (the salon keeps the warm light set in applyModeLook; Day -> Gothic Midnight in Obby; Neon Twilight in Tower)
  if (inFashion) {
    const L = fashion.state.house.look;
    scene.background.setHex(L.bg); scene.fog.color.setHex(L.fog); scene.fog.near = L.near; scene.fog.far = L.far;
    rimLight.color.setHex(L.rim).lerp(fashion.accent, fashion.state.phase === 'runway' ? 0.7 : 0.2); // the theme lights her shoulders
    starMat.opacity = 0;
  } else if (inTower) {
    if (tower.state.mutators.fogDisco || events.isDisco()) {
      scene.background.setHSL((clock * 0.15) % 1, 0.55, 0.22);
      scene.fog.near = 24; scene.fog.far = 85;
    } else {
      scene.background.copy(TOWER_SKY);
      scene.fog.near = 60; scene.fog.far = 175;
    }
    scene.fog.color.copy(scene.background);
    nightSkyMat.opacity = 0.85;
    starMat.opacity = 0.85;
  } else {
    scene.fog.near = 60; scene.fog.far = 175;
    const nightMix = clamp((-P.z - (-W.gothicStartZ)) / 32, 0, 1);
    if (events.isDisco()) {
      scene.background.setHSL((clock * 0.18) % 1, 0.6, 0.35);
    } else {
      scene.background.lerpColors(DAY_SKY, NIGHT_SKY, nightMix);
    }
    scene.fog.color.copy(scene.background);
    nightSkyMat.opacity = nightMix;
    starMat.opacity = nightMix * 0.95;
    sunLight.intensity = 1.35 - nightMix * 0.65;
    hemiLight.intensity = 1.15 - nightMix * 0.38;
  }
  skyDomeDay.position.set(P.x, P.y, P.z);
  skyDomeNight.position.set(P.x, P.y, P.z);

  ui.tickBanner(dt);

  coop.pushState({
    x: P.x, y: P.y, z: P.z, facing: P.facing,
    name: SAVE.username, stage: P.stage, rebirths: SAVE.rebirths,
    emote: P.emote, style: SAVE.style, eq: SAVE.eq,
  });

  lbRefreshT -= dt;
  if (lbRefreshT <= 0) {
    lbRefreshT = 1.5;
    refreshLeaderboard();
  }
}

let themeMood = 0;
/** Who is on screen in the salon, then hand over to the broadcast director. */
function updateFashionCamera(dt) {
  const f = fashion.state, myTurn = f.phase === 'runway' && f.contestants[f.walkIdx]?.isMe;
  f.eye = camera.position; f.vanity = studio.open ? studio.yaw : booth.open ? booth.yaw : null;
  // The whole room takes on the theme's colour, more so once the show starts; true white light at the mirror
  themeMood += ((studio.open ? 0 : f.phase === 'dress' ? 0.2 : 0.36) - themeMood) * Math.min(1, dt * 2.5);
  hemiLight.color.setHex(f.house.look.hemi).lerp(fashion.accent, themeMood);
  if (P.avatar) P.avatar.root.visible = f.phase === 'dress' || !!myTurn;
  if (f.phase !== 'dress' && !myTurn) dropShadow.visible = false;
  director.update(dt, clock);
}

function animate(ms) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (ms - (lastMs || ms)) / 1000);
  lastMs = ms;
  clock += dt;

  if (P.started) {
    stepGame(dt);
    if (P.mode === 'fashion') {
      updateFashionCamera(dt);
      thumbs.tick();
    } else {
      if (P.avatar && P.respawnT <= 0) P.avatar.root.visible = true;
      const dist = P.camDist;
      if (dist < 2.4) {
        camera.position.set(P.x, P.y + 1.98, P.z);
        camera.lookAt(P.x - Math.sin(P.camYaw) * 8, P.y + 1.98 - Math.sin(P.camPitch - 0.25) * 6, P.z - Math.cos(P.camYaw) * 8);
      } else {
        const shOff = SAVE.shiftLock ? 0.85 : 0;
        const rx = Math.cos(P.camYaw) * shOff;
        const rz = -Math.sin(P.camYaw) * shOff;
        const cx = P.x + rx + Math.sin(P.camYaw) * Math.cos(P.camPitch) * dist;
        const cy = P.y + 1.9 + Math.sin(P.camPitch) * dist;
        const cz = P.z + rz + Math.cos(P.camYaw) * Math.cos(P.camPitch) * dist;
        camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 13));
        camera.lookAt(P.x + rx * 0.55, P.y + 1.48, P.z + rz * 0.55);
      }
    }
  } else {
    camera.position.set(Math.sin(clock * 0.28) * 16, 8.2, 2 + Math.cos(clock * 0.28) * 16);
    camera.lookAt(0, 1.4, -3);
  }

  if (P.mode !== 'fashion') {
    bots.update(dt, clock, P.started ? P : null, {
      mode: P.mode,
      bigHead: events.isBigHead(),
      towerTargets: tower.state.botTargets,
    });
  }
  coop.update(dt, clock, P.mode === 'fashion' && fashion.state.phase !== 'dress'); // sisters keep off the catwalk during the show
  updateOofRagdolls(scene, dt);

  if (W.summitTrophy) W.summitTrophy.rotation.y = clock * 1.4;
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.life -= dt;
    pt.vy -= 14 * dt;
    pt.m.position.x += pt.vx * dt;
    pt.m.position.y += pt.vy * dt;
    pt.m.position.z += pt.vz * dt;
    pt.m.rotation.x += 5 * dt;
    pt.m.material.opacity = Math.max(0, pt.life / pt.max);
    if (pt.life <= 0) {
      scene.remove(pt.m); pt.m.material.dispose();
      particles.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
  if (booth.snap) takePolaroid();
}

ui.init(W.checkpoints, () => P.stage);
rebuildMyAvatar();
ui.updateHud(P.stage, W.checkpoints.length, 'obby', 1);
refreshLeaderboard();
requestAnimationFrame(animate);

window.__moblox = {
  P, SAVE, W, tower, fashion, events, bots, studio, thumbs, camera, renderer, openStudio, closeStudio, director, booth, openBooth, closeBooth, strikePose, travelTo, scene,
  enterMode, warpToStage, buyOrEquip, handleHotbarPress,
  hatchEgg, buyTowerMutator, triggerEmote, triggerRespawn, triggerRebirth,
};
