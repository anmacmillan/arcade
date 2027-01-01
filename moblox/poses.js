// Moblox — runway choreography: star pose, dance, twirl, wave & star-flip, for every outfit and hairstyle.
// The avatar looks down -Z. Arms are aimed at a direction rather than given raw angles, so a raised hand
// always passes in FRONT of hair, and `ground()` keeps the lowest shoe or hem exactly on the floor.
import * as THREE from './three.module.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;

/** How long each pose plays before she carries on. */
export const POSE_DUR = { starPose: 3.9, dance: 4.0, twirl: 1.75, wave: 3.2, flip: 1.5 };
/** The moment worth photographing. */
export const POSE_PEAK = { starPose: 0.42, dance: 0.55, twirl: 1.42, wave: 0.7, flip: 0.70 };
/** One-shot moves that finish by themselves and cannot be cancelled half-way (nobody lands on her head). */
export const isMove = id => id === 'flip' || id === 'twirl';

const FLIP = { crouch: 0.24, land: 1.16, high: 1.5, waist: 1.2 };
const flipPhase = et => clamp((et - FLIP.crouch) / (FLIP.land - FLIP.crouch), 0, 1);
/** Height of her waist above the floor during a flip: the camera follows this to keep her dead centre. */
export const flipWaist = et => FLIP.waist + Math.sin(flipPhase(et) * Math.PI) * FLIP.high;

/** Point an arm along (x, y, z). `stretch` gives raised arms a little cartoon reach past that big kawaii head. */
function aim(arm, x, y, z, stretch = 1) {
  const l = Math.hypot(x, y, z) || 1;
  arm.rotation.set(Math.atan2(-z / l, -y / l), 0, Math.asin(clamp(x / l, -1, 1)));
  arm.scale.y = stretch;
}
const both = (av, x, y, z, s) => { aim(av.lArm, -x, y, z, s); aim(av.rArm, x, y, z, s); };

const V = new THREE.Vector3(), E = new THREE.Euler(), SOLE = [[-0.078, 0.13], [0.078, 0.13], [-0.078, -0.225], [0.078, -0.225], [0, -0.25]];
/** Stand her on the floor: squash & stretch, then lift so that neither shoes nor a tilted ballgown hem dip under. */
export function ground(av, lift = 0, squash = 1) {
  const { body } = av, w = 1 / Math.sqrt(squash);
  av.stance = { lift, squash };
  body.scale.set(w, squash, w);
  let low = 9;
  for (const [leg, side] of [[av.lLeg, -1], [av.rLeg, 1]]) for (const [x, z] of SOLE) {
    V.set(x, -0.78, z).applyEuler(E.copy(leg.rotation)).add(leg.position).multiply(body.scale).applyEuler(body.rotation);
    low = Math.min(low, V.y);
  }
  if (av.hem) {
    const up = Math.cos(body.rotation.x) * Math.cos(body.rotation.z) - Math.sin(body.rotation.x) * Math.sin(body.rotation.y) * Math.sin(body.rotation.z);
    low = Math.min(low, av.hem.y * squash * up - av.hem.r * w * Math.sqrt(Math.max(0, 1 - up * up)));
  }
  body.position.y = lift - low;
}

const legs = (av, lx, lz, rx, rz) => { av.lLeg.rotation.set(lx, 0, -lz); av.rLeg.rotation.set(rx, 0, rz); };

/* Each pose returns { wing, hair }: how excited the wings are and how far the hair flies. */
const POSES = {
  /** Three editorial strikes on a slow count: a jump into a five-point star, flower face, point to the lens. */
  starPose(av, t) {
    const beat = 1.3, k = Math.floor(t / beat) % 3, u = t % beat, pop = Math.exp(-u * 8), hold = Math.sin(t * 3.2) * 0.03;
    const { body, headGrp } = av;
    if (k === 0) {
      const hop = Math.sin(clamp(u / 0.34, 0, 1) * Math.PI), open = smooth(0, 0.16, u);
      body.rotation.set(0, hold, 0.05);
      headGrp.rotation.set(-0.07, 0, -0.10 + hold);
      both(av, 0.84, mix(-0.3, 0.60, open) + hold, -0.40, 1.34);
      legs(av, 0.02, 0.36 * open, 0.02, 0.36 * open);
      ground(av, 0.20 * hop, 1 - 0.07 * (1 - hop) * Math.exp(-Math.max(0, u - 0.34) * 9) * open);
      return { wing: 0.6 + pop, hair: 0.4 * hop };
    } else if (k === 1) {
      body.rotation.set(0.03, hold * 2, -0.05);
      headGrp.rotation.set(-0.03, 0, 0.15 + hold);
      both(av, 0.40, 0.58, -0.70, 1.0);
      legs(av, -0.42, 0.04, 0, 0.03);
    } else {
      body.rotation.set(0, 0.26 + hold, -0.075);
      headGrp.rotation.set(-0.04, -0.22, 0.13);
      aim(av.lArm, -0.62, 0.74 + hold, -0.50, 1.34); aim(av.rArm, 0.30, 0.10, -0.95, 1.12);
      legs(av, 0.10, 0.27, 0, 0.02);
    }
    ground(av, 0, 1 - pop * 0.09);
    return { wing: 0.5 + pop, hair: 0.25 * pop };
  },

  /** Eight-count pop routine: disco points, overhead sways, a pirouette and a ta-da. */
  dance(av, t) {
    const c = t % 4.0, beat = t * TAU / 0.8, { body, headGrp } = av;
    const bounce = Math.abs(Math.sin(beat)), sway = Math.sin(beat / 2 * 1);
    if (c < 1.6) {
      const s = Math.floor(c / 0.4) % 2 ? -1 : 1, up = s > 0 ? av.rArm : av.lArm, dn = s > 0 ? av.lArm : av.rArm, hit = smooth(0, 0.16, c % 0.4);
      body.position.x = s * 0.13 * hit;
      body.rotation.set(0, -s * 0.26 * hit, s * 0.10 * hit);
      headGrp.rotation.set(-0.05, s * 0.16, -s * 0.14 * hit);
      aim(up, s * 0.66, mix(0.1, 0.72, hit), -0.52, 1.0 + 0.36 * hit); aim(dn, -s * 0.72, -0.62, -0.28, 1.05);
      s > 0 ? legs(av, 0.05, 0.02, 0.16, 0.24) : legs(av, 0.16, 0.24, 0.05, 0.02);
      ground(av, bounce * 0.09, 1 - 0.06 * bounce);
      return { wing: 0.7, hair: 0.25 };
    }
    if (c < 2.6) {
      const w = Math.sin((c - 1.6) * TAU / 0.5 * 0.5 + 0.3);
      body.position.x = w * 0.15;
      body.rotation.set(0, w * 0.18, -w * 0.13);
      headGrp.rotation.set(-0.06, 0, w * 0.17);
      aim(av.lArm, -0.52 + w * 0.34, 0.78, -0.56, 1.34); aim(av.rArm, 0.52 + w * 0.34, 0.78, -0.56, 1.34);
      legs(av, 0.04, 0.10 + 0.12 * Math.max(0, -w), 0.04, 0.10 + 0.12 * Math.max(0, w));
      ground(av, bounce * 0.12, 1 - 0.05 * bounce);
      return { wing: 0.8, hair: 0.3 };
    }
    if (c < 3.35) {
      const p = (c - 2.6) / 0.75, rise = Math.sin(p * Math.PI);
      body.rotation.set(0, smooth(0, 1, p) * TAU, 0);
      headGrp.rotation.set(-0.08 * rise, 0, 0);
      both(av, mix(0.7, 0.44, rise), mix(0.4, 0.80, rise), -0.52, 1.34);
      legs(av, 0, 0.02, 0.62 * rise, 0.10 * rise);
      ground(av, 0.20 * rise, 1 + 0.05 * rise);
      return { wing: 1, hair: 0.55 * rise };
    }
    const q = smooth(0, 0.18, c - 3.35), hop = Math.sin(clamp((c - 3.35) / 0.3, 0, 1) * Math.PI);
    body.rotation.set(0, 0, 0);
    headGrp.rotation.set(-0.07, 0, sway * 0.10);
    both(av, 0.78, mix(0.2, 0.56, q), -0.42, 1.28);
    legs(av, 0.04, 0.20 * q, 0.04, 0.20 * q);
    ground(av, 0.16 * hop, 1 - 0.07 * (1 - hop) * (1 - smooth(0.3, 0.55, c - 3.35)));
    return { wing: 1, hair: 0.35 * hop };
  },

  /** Princess double-twirl, then a held curtsy with the skirt swept out. */
  twirl(av, t) {
    const spin = 1.08, { body, headGrp } = av;
    if (t < spin) {
      const p = t / spin, e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, rise = Math.sin(p * Math.PI);
      body.rotation.set(0, e * TAU * 2, 0.05 * Math.sin(p * TAU));
      headGrp.rotation.set(-0.08 * rise, 0, 0.08 * Math.sin(p * TAU));
      both(av, 0.86, mix(-0.35, 0.52, rise), -0.34, 1 + 0.25 * rise);
      legs(av, 0, 0.03, 0.50 * rise, 0.12 * rise);
      ground(av, 0.17 * rise, 1 + 0.05 * rise);
      return { wing: 1, hair: 0.62 * rise };
    }
    const q = smooth(0, 0.26, t - spin), up = smooth(POSE_DUR.twirl - 0.16, POSE_DUR.twirl, t), d = q * (1 - up);
    body.rotation.set(-0.10 * d, 0.10 * d, 0);
    headGrp.rotation.set(-0.10 * d, -0.08 * d, -0.14 * d);
    both(av, 0.80, mix(-0.35, -0.50, d), -0.34, 1.12);
    legs(av, 0.10 * d, 0.02, -0.34 * d, -0.10 * d);
    ground(av, 0, 1 - 0.11 * d);
    return { wing: 0.6, hair: 0.18 * (1 - q) };
  },

  /** Big pageant wave, then she blows a kiss to the judges. */
  wave(av, t) {
    const c = t % 3.2, { body, headGrp } = av, sw = Math.sin(t * 2.6);
    aim(av.lArm, -0.80, -0.55, -0.16, 1.05);
    if (c < 1.95) {
      const w = Math.sin(t * 12.5);
      body.rotation.set(0, -0.10 + sw * 0.05, 0.07);
      headGrp.rotation.set(-0.04, 0.08, -0.13 + sw * 0.04);
      aim(av.rArm, 0.64 + w * 0.26, 0.72, -0.54, 1.30);
      legs(av, 0, 0.02, 0.08, 0.20);
      ground(av, 0.03 + 0.03 * Math.sin(t * 6.2));
    } else {
      const blow = smooth(2.42, 2.62, c), back = smooth(3.02, 3.2, c);
      body.rotation.set(mix(0.05, -0.10, blow) * (1 - back), 0, 0.04);
      headGrp.rotation.set(-0.05 * blow, 0, mix(0.10, -0.10, blow));
      const out = blow * (1 - back);
      aim(av.rArm, mix(-0.24, 0.42, blow), mix(0.44, 0.34 + 0.4 * back, blow), -0.88, mix(1.02, 1.25, out));
      if (blow < 0.5) aim(av.lArm, -0.45, -0.75, -0.3);
      legs(av, -0.45 * (1 - back), 0.04, 0, 0.03);
      ground(av, 0);
    }
    return { wing: 0.5, hair: 0.05 };
  },

  /** Star-flip: spring, an aerial cartwheel that keeps her face to the cameras, cushioned landing, ta-da! */
  flip(av, t) {
    const { body, headGrp } = av;
    if (t < FLIP.crouch) {
      const c = Math.sin((t / FLIP.crouch) * Math.PI / 2);
      both(av, 0.62, -0.60, 0.55 * c, 1);
      legs(av, 0.02, 0.10 * c, 0.02, 0.10 * c);
      headGrp.rotation.set(-0.10 * c, 0, 0);
      ground(av, 0, 1 - 0.20 * c);
      return { wing: 0.8, hair: 0 };
    }
    if (t < FLIP.land) {
      const f = flipPhase(t), e = mix(f, f * f * (3 - 2 * f), 0.7), th = e * TAU, star = Math.sin(f * Math.PI), w = FLIP.waist;
      body.scale.set(1, 1, 1);
      body.rotation.set(0, 0, th);
      body.position.set(w * Math.sin(th), flipWaist(t) - w * Math.cos(th), 0);
      both(av, 0.80, mix(0.75, 0.42, star), -0.40, 1.28);
      legs(av, 0.10 * star, 0.10 + 0.42 * star, 0.10 * star, 0.10 + 0.42 * star);
      headGrp.rotation.set(-0.06, 0, 0);
      return { wing: 1.2, hair: 0.65 * star };
    }
    const l = (t - FLIP.land) / (POSE_DUR.flip - FLIP.land), dip = Math.sin(clamp(l * 1.8, 0, 1) * Math.PI), up = smooth(0.12, 0.6, l);
    both(av, 0.70, mix(0.2, 0.74, up), -0.46, 1.34);
    legs(av, 0.04, 0.12, 0.04, 0.12);
    headGrp.rotation.set(-0.10 * up, 0, 0);
    ground(av, 0, 1 - 0.18 * dip + 0.03 * up);
    return { wing: 1.1, hair: 0.25 * dip };
  },

  cheer(av, t) {
    const hop = Math.abs(Math.sin(t * 5.6)), alt = Math.sin(t * 5.6);
    av.body.rotation.set(0, alt * 0.12, 0);
    av.headGrp.rotation.set(-0.08 * hop, 0, -alt * 0.10);
    both(av, 0.60 - 0.12 * hop, 0.62 + 0.2 * hop, -0.50, 1.3);
    legs(av, 0.16 * hop, 0.05 + 0.18 * hop, 0.16 * hop, 0.05 + 0.18 * hop);
    ground(av, hop * 0.36, 1 - 0.10 * Math.pow(1 - hop, 4));
    return { wing: 0.9, hair: 0.3 * hop };
  },

  /** Nail Bar: both hands up beside her cheeks, fingers fluttering. */
  showNails(av, t) {
    const f = Math.sin(t * 2.4) * 0.03;
    av.body.rotation.set(0, f, 0);
    av.headGrp.rotation.set(-0.02, 0, Math.sin(t * 1.3) * 0.05);
    aim(av.lArm, -0.40 - f, 0.44, -0.62, 1.0); aim(av.rArm, 0.40 - f, 0.44, -0.62, 1.0);
    legs(av, 0, 0, 0, 0);
    ground(av, 0);
    return { wing: 0.2, hair: 0 };
  },
};

/** Apply a named pose. Returns null when the emote has no choreography here. */
export function applyPose(av, id, t) {
  av.stance = null;
  return POSES[id] ? POSES[id](av, Math.max(0, t)) : null;
}

/** Ease limbs from wherever they were into the new pose, so tapping buttons quickly never snaps. */
export function blendLimbs(av, active, dt) {
  const parts = [av.lArm, av.rArm, av.lLeg, av.rLeg, av.headGrp];
  av.blendT = active ? 0.22 : Math.max(0, (av.blendT || 0) - dt);
  const k = active || av.blendT > 0 ? 1 - Math.exp(-dt * 24) : 1;
  av.limbQ ||= parts.map(p => p.quaternion.clone());
  parts.forEach((p, i) => {
    if (k < 1) p.quaternion.slerpQuaternions(av.limbQ[i], p.quaternion.clone(), k);
    av.limbQ[i].copy(p.quaternion);
  });
  if (av.stance) ground(av, av.stance.lift, av.stance.squash); // legs may still be easing into place
}
