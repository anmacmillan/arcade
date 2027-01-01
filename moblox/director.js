// Moblox — the fashion show's broadcast director: one lens for the whole house, cutting between crane, hero, close-up and judges' shots.
import * as THREE from './three.module.js';
import { clamp } from './state.js';
import { flipWaist, isMove } from './poses.js';
import { ROOM, RUNWAY } from './salon.js';

export const CAM_MODES = [['auto', 'Auto'], ['hero', 'Hero'], ['crane', 'Crane'], ['close', 'Close-Up'], ['judges', 'Judges']];
const { degToRad, radToDeg } = THREE.MathUtils, ease = t => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;

export function createDirector(camera, { P, fashion, studio, booth, ui, look }) {
  const cam = { look: new THREE.Vector3(0, 1.5, 0), ox: 0, oy: 0, t: 0, mode: 'auto', shot: '', shotT: 0, lingerT: 0, side: 1 };
  const want = new THREE.Vector3(), at = new THREE.Vector3(), signPt = new THREE.Vector3();
  const top = RUNWAY.top;

  /** Ease towards `want`/`at`. `rect` is the clear part of the screen: a lens shift keeps the subject centred in it. */
  function glide(dt, rate, fov, rect, cut = false) {
    const k = cut ? 1 : 1 - Math.exp(-dt * rate), w = window.innerWidth, h = window.innerHeight;
    camera.position.lerp(want, k); cam.look.lerp(at, k);
    camera.fov += (fov - camera.fov) * k;
    cam.ox += (w / 2 - (rect ? (rect.l + rect.r) / 2 : w / 2) - cam.ox) * k;
    cam.oy += (h / 2 - (rect ? (rect.t + rect.b) / 2 : h / 2) - cam.oy) * k;
    camera.setViewOffset(w, h, cam.ox, cam.oy, w, h);
    camera.lookAt(cam.look);
  }
  /** Distance at which `wide` x `tall` units just fill the clear rectangle; if the room is too small, widen the lens instead. */
  function fit(fov, rect, wide, tall, maxD) {
    const span = f => (2 * Math.tan(degToRad(f / 2))) / window.innerHeight;
    const d = Math.max(tall / (span(fov) * Math.max(120, rect.b - rect.t)), wide / (span(fov) * Math.max(120, rect.r - rect.l)));
    return d <= maxD ? { d, fov } : { d: maxD, fov: Math.min(72, radToDeg(Math.atan(Math.tan(degToRad(fov / 2)) * (d / maxD))) * 2) };
  }
  /** Lens that frames wide x tall from a fixed distance (telephoto from the judges' seats). */
  function lensFor(rect, wide, tall, d) {
    const need = Math.max((tall * window.innerHeight) / Math.max(120, rect.b - rect.t), (wide * window.innerHeight) / Math.max(120, rect.r - rect.l));
    return clamp(radToDeg(Math.atan(need / 2 / d)) * 2, 10, 64);
  }

  /** Which shot is live. Auto: crane establish, hero track, orbit on every pose, then the judges' view. */
  function choose(dt, f) {
    const w = f.walker, mine = !!f.contestants[f.walkIdx]?.isMe, end = (mine ? f.myWalkDur || 17 : 11) - f.walkT;
    cam.lingerT = w.emote ? 0.5 : Math.max(0, cam.lingerT - dt);
    const posing = w.emote || cam.lingerT > 0;
    if (cam.mode === 'hero' || cam.mode === 'crane' || cam.mode === 'judges') return cam.mode;
    if (cam.mode === 'close') return isMove(w.emote) ? 'pose' : 'close';
    if (posing) return 'pose';
    if (end < 2.0 && f.walkT > 4) return 'judges';
    if (f.walkT < 2.5) return mine || f.walkIdx % 2 ? 'crane' : 'judges';
    return 'hero';
  }

  function runway(dt, clock, f) {
    const rect = ui.getStageRect(), w = f.walker, shot = choose(dt, f), fresh = shot !== cam.shot, witch = look().hat === 'witch' ? 0.35 : 0;
    if (fresh) { cam.shotT = 0; if (shot === 'pose') cam.side = -cam.side; }
    const was = cam.shot; cam.shot = shot; cam.shotT += dt;
    const t = cam.shotT, flip = w.emote === 'flip', room = 13.2 - w.z;
    let rate = 5, fov = 36;
    if (shot === 'crane') { // high over the front row, swooping down as the curtains frame her entrance
      const u = ease(cam.mode === 'crane' ? 0.5 + 0.5 * Math.sin(clock * 0.45) : f.walkT / 3.0);
      want.set(mix(4.9, -2.4, u), mix(5.9, 3.3, u), Math.min(w.z + mix(12.5, 7.6, u), 12.5)); at.set(w.x, top + mix(2.1, 1.5, u), w.z); fov = clamp(mix(44, 40, u) * Math.max(1, (window.innerHeight * 0.62) / (rect.b - rect.t)), 30, 64); rate = 7;
    } else if (shot === 'judges') { // over the judges' heads, long lens
      const d = 18.1 - w.z; want.set(1.3 + Math.sin(clock * 0.4) * 0.5, 3.15, 18.1); at.set(w.x, top + (flip ? flipWaist(w.emoteT) : 1.45), w.z); fov = lensFor(rect, 3.9, flip ? 4.6 : 4.0 + witch, d);
    } else if (shot === 'close') {
      const l = fit(28, rect, 1.9, 1.75 + witch, room); want.set(w.x + Math.sin(clock * 0.6) * 0.5, top + 2.0, w.z + l.d); at.set(w.x, top + 1.93 + witch * 0.5, w.z); fov = l.fov; rate = 8;
    } else if (shot === 'pose') { // whip in and orbit; on a flip the lens rides at her waist so she stays dead-centre
      const a = cam.side * mix(0.42, -0.30, ease(t / 3.4)), l = fit(33, rect, flip ? 4.1 : 3.3, flip ? 4.5 : 3.75 + witch, Math.min(room, 9.5)), y = flip ? flipWaist(w.emoteT) : 1.46 + witch * 0.5;
      want.set(w.x + Math.sin(a) * l.d, top + (flip ? 1.35 + (y - 1.2) * 0.35 : 1.15), w.z + Math.cos(a) * l.d); at.set(w.x, top + y, w.z); fov = l.fov; rate = t < 0.9 ? 8 : 10;
    } else { // hero: waist height, looking up a touch, backing away in front of her
      const l = fit(35, rect, 3.3, 3.85 + witch, room); want.set(w.x * 0.4 + Math.sin(clock * 0.55) * 0.95, top + 0.9, w.z + l.d); at.set(w.x, top + 1.5 + witch * 0.5, w.z); fov = l.fov;
    }
    // Cuts are hard, like live television; only the move into a pose is a whip
    const cut = (fresh && !(shot === 'pose' && was === 'hero')) || cam.t < dt * 1.5;
    glide(dt, rate, fov, rect, cut);
  }

  function podium(dt, clock, f) {
    const rect = ui.getStageRect(), l = fit(38, rect, 9.0, 4.9, 13.2 - f.podiumZ), u = ease(cam.t / 3.4), a = mix(-0.75, Math.sin(clock * 0.32) * 0.34, u), d = l.d * mix(1.12, 1, u);
    want.set(Math.sin(a) * d, mix(5.8, 2.7, u), f.podiumZ + Math.cos(a) * d); at.set(0, 2.05, f.podiumZ);
    glide(dt, 6, l.fov, rect, cam.t < dt * 1.5);
  }

  /** Portrait lens for the wardrobe and the photo booth: looks along `yaw`, backs up until she fits. */
  function portrait(dt, clock) {
    const rect = ui.getStageRect(), L = look(), witch = L.hat === 'witch', yaw = studio.open ? studio.yaw : booth.yaw + Math.sin(clock * 0.5) * 0.10;
    const sx = Math.sin(yaw), sz = Math.cos(yaw);
    const maxD = clamp(Math.min((ROOM.hx - 0.8 - Math.sign(sx) * P.x) / Math.max(0.001, Math.abs(sx)), sz > 0 ? (13.4 - P.z) / Math.max(0.001, sz) : (P.z - ROOM.back - 2.4) / Math.max(0.001, -sz)), 3.4, 10.5);
    let tall, mid, wide, lens = 30, pet = 0;
    if (studio.open && studio.tab === 'beauty') { tall = studio.part === 'nails' ? 1.55 : 1.42; mid = studio.part === 'nails' ? 1.90 : 1.98; wide = 1.5; lens = 26; }
    else if (studio.open && (studio.tab === 'hair' || studio.tab === 'crown')) { tall = witch ? 2.7 : 2.15; mid = witch ? 2.30 : 2.05; wide = 2.0; }
    else if (studio.open) { pet = L.pet && L.pet !== 'none' ? 0.3 : 0; tall = witch ? 3.75 : 3.25; mid = witch ? 1.72 : 1.48; wide = pet ? 3.3 : 2.75; }
    else { const flip = P.emote === 'flip'; tall = flip ? 4.4 : witch ? 4.1 : 3.7; mid = flip ? flipWaist(P.emoteT) : 1.5; wide = flip ? 4.2 : 3.4; }
    const l = fit(lens, rect, wide, tall, maxD), d = Math.min(maxD, l.d * (studio.open ? studio.zoom : 1));
    want.set(P.x + sx * d - sz * pet, P.y + (studio.open ? mid + 0.24 : 1.5), P.z + sz * d + sx * pet); at.set(P.x - sz * pet, P.y + mid, P.z + sx * pet);
    glide(dt, cam.t < 1.4 ? 3.2 : 7, l.fov, rect);
  }

  function walk(dt) {
    const c = Math.cos(P.camPitch) * P.camDist;
    want.set(clamp(P.x + Math.sin(P.camYaw) * c, -ROOM.hx + 0.7, ROOM.hx - 0.7), Math.min(P.y + 1.9 + Math.sin(P.camPitch) * P.camDist, ROOM.h - 1.6), clamp(P.z + Math.cos(P.camYaw) * c, ROOM.back + 1.9, ROOM.front - 0.7));
    at.set(P.x, P.y + 1.9, P.z);
    glide(dt, 3 + 10 * Math.min(1, cam.t / 1.1), window.innerWidth < window.innerHeight ? 74 : 58, { l: 0, r: window.innerWidth, t: 110, b: window.innerHeight });
  }

  return {
    cam,
    update(dt, clock) {
      const f = fashion.state; cam.t += dt;
      if (f.phase === 'podium') podium(dt, clock, f);
      else if (f.phase === 'runway') runway(dt, clock, f);
      else if (studio.open || booth.open) portrait(dt, clock);
      else walk(dt);
      // The shop sign bows out whenever it would sit behind the HUD
      if (!f.sign) return;
      camera.updateMatrixWorld();
      signPt.set(0, f.sign.position.y + 0.5, f.sign.position.z).project(camera);
      const clear = (1 - signPt.y) * 0.5 * window.innerHeight > ui.getThemeBottom() + 2;
      f.sign.material.opacity += ((clear ? 1 : 0) - f.sign.material.opacity) * Math.min(1, dt * 9);
    },
    /** Something changed on stage: next frame is a fresh shot. */
    cue() { cam.t = 0; cam.shot = ''; cam.lingerT = 0; },
    cycle() { const i = CAM_MODES.findIndex(m => m[0] === cam.mode); cam.mode = CAM_MODES[(i + 1) % CAM_MODES.length][0]; return cam.mode; },
    setMode(id) { cam.mode = id; },
    /** Hand the lens back to the other game modes. */
    release() { cam.ox = cam.oy = 0; camera.clearViewOffset(); },
  };
}
