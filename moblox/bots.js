// Moblox — Lively AI Roblox Server Players (Obby + Tower of Hell climbing, Plaza dance, OOF shatter, Big Head, chat!)
import { buildRobloxAvatar, animateAvatar, spawnOofRagdoll } from './avatar.js';
import { rnd, pick } from './state.js';

const BOT_PROFILES = [
  {
    name: 'xX_PixelCat_Xx',
    role: 'plaza',
    rebirths: 2,
    style: { shirt: '#ff6ab5', pants: '#274c9c', hair: '#ffd873', skin: '#ffe0c4' },
    eq: { hat: 'ears', pet: 'axolotl', wings: 'fairy', gear: 'speed' },
    home: { x: -7.2, y: 0.08, z: 4.4 },
  },
  {
    name: 'WaffleWizard99',
    role: 'plaza',
    rebirths: 1,
    style: { shirt: '#ffb830', pants: '#341c54', hair: '#5a3826', skin: '#f0c8a4' },
    eq: { hat: 'witch', pet: 'capybara', wings: 'none', gear: 'cola' },
    home: { x: 4.2, y: 0.0, z: 5.5 },
  },
  {
    name: 'BobaBear_26',
    role: 'runner',
    rebirths: 1,
    startStage: 1,
    style: { shirt: '#1ed2c5', pants: '#1f3566', hair: '#1d1828', skin: '#f7d5b8' },
    eq: { hat: 'crown', pet: 'boba', wings: 'none', gear: 'grapple' },
  },
  {
    name: 'NeonNinja',
    role: 'runner',
    rebirths: 3,
    startStage: 4,
    style: { shirt: '#5e60ce', pants: '#171224', hair: '#78e8ff', skin: '#ffe0c4' },
    eq: { hat: 'none', pet: 'kitsune', wings: 'angel', gear: 'gravity' },
  },
  {
    name: 'MidnightMochi',
    role: 'runner',
    rebirths: 0,
    startStage: 8,
    style: { shirt: '#341c54', pants: '#171224', hair: '#ff85d8', skin: '#f5e1d5' },
    eq: { hat: 'halo', pet: 'penguin', wings: 'bat', gear: 'balloons' },
  },
  {
    name: 'StarSkater',
    role: 'runner',
    rebirths: 2,
    startStage: 13,
    style: { shirt: '#32d583', pants: '#274c9c', hair: '#d9534f', skin: '#e0ac80' },
    eq: { hat: 'crown', pet: 'phoenix', wings: 'dragon', gear: 'speed' },
  },
];

const BOT_CHAT_LINES = [
  'wait for me!!',
  'i just hatched a capybara 🦫!!',
  'speed coil go brrr ⚡',
  'anyone playing Tower of Hell? 🗼',
  'oof i slipped lol 💀',
  'grapple hook is SO OP 🪝',
  'who pressed the admin button?! 🎪',
  'gg!!',
  'omg rainbow balloons 🎈',
  'my head is HUGE lol',
  'gravity coil is OP 🌀',
  'watch out for the boulders!!',
];

const PLAZA_SPOTS = [
  { x: -7.2, y: 0.08, z: 4.4, emote: 'dance' },
  { x: -5.8, y: 0.08, z: 3.4, emote: 'dance' },
  { x: 7.6,  y: 0.45, z: 4.4, bounce: true },
  { x: 2.2,  y: 0.0,  z: 6.4, emote: 'wave' },
  { x: -2.4, y: 0.0,  z: 6.0, emote: 'cheer' },
  { x: 0.2,  y: 0.0,  z: -2.5, emote: 'wave' },
];

export function createBotManager(scene, waypoints, onBotChat) {
  const bots = [];
  let globalChatCooldown = 5.5;

  for (const prof of BOT_PROFILES) {
    const av = buildRobloxAvatar(prof.style, prof.eq, {
      name: prof.name,
      rebirths: prof.rebirths,
      showNametag: true,
    });
    scene.add(av.root);

    const startWp = prof.role === 'runner'
      ? waypoints[Math.min(prof.startStage || 1, waypoints.length - 1)]
      : prof.home;

    const bot = {
      name: prof.name,
      role: prof.role,
      style: prof.style,
      eq: prof.eq,
      rebirths: prof.rebirths,
      av,
      stage: prof.role === 'runner' ? (prof.startStage || 1) : 0,
      x: startWp.x, y: startWp.y, z: startWp.z,
      towerIdx: 0,
      towerProg: 0,
      towerWait: rnd(0.2, 2.0),
      facing: Math.PI,
      walkPh: rnd(0, 6),
      emote: prof.role === 'plaza' ? 'dance' : null,
      emoteT: 0,
      waitT: rnd(1, 3.5),
      targetSpot: null,
      progress: 0,
      hopH: 0,
      respawnT: 0,
      moving: false,
      onGround: true,
    };
    av.root.position.set(bot.x, bot.y, bot.z);
    bots.push(bot);
  }

  function resetForTower(towerTargets) {
    bots.forEach((b, i) => {
      b.towerIdx = Math.min(i, Math.max(0, towerTargets.length - 2));
      b.towerProg = 0;
      b.towerWait = rnd(0.3, 1.8);
      b.respawnT = 0;
      b.av.root.visible = true;
      const wp = towerTargets[b.towerIdx] || { x: 0, y: 0.2, z: 3 };
      b.x = wp.x + rnd(-0.9, 0.9);
      b.y = wp.y;
      b.z = wp.z + rnd(-0.9, 0.9);
      b.av.root.position.set(b.x, b.y, b.z);
    });
  }

  function restoreToObby() {
    bots.forEach((b, i) => {
      b.respawnT = 0;
      b.av.root.visible = true;
      const wp = b.role === 'runner'
        ? waypoints[Math.min(b.stage, waypoints.length - 1)]
        : PLAZA_SPOTS[i % PLAZA_SPOTS.length];
      b.x = wp.x; b.y = wp.y; b.z = wp.z;
      b.av.root.position.set(b.x, b.y, b.z);
    });
  }

  function update(dt, clock, playerPos, opts = {}) {
    const mode = opts.mode || 'obby';
    const bigHead = !!opts.bigHead;
    const towerTargets = opts.towerTargets || [];

    globalChatCooldown -= dt;
    if (globalChatCooldown <= 0) {
      globalChatCooldown = rnd(11, 19);
      const speaker = pick(bots.filter(b => b.respawnT <= 0));
      if (speaker) {
        const line = pick(BOT_CHAT_LINES);
        speaker.av.setSpeech(line, 4.5);
        if (onBotChat) onBotChat(speaker.name, line, speaker.rebirths);
      }
    }

    for (const b of bots) {
      if (mode === 'tower' && towerTargets.length > 1) {
        if (b.respawnT > 0) {
          b.respawnT -= dt;
          if (b.respawnT <= 0) {
            b.towerIdx = Math.max(0, b.towerIdx - 3);
            b.towerProg = 0;
            const wp = towerTargets[b.towerIdx];
            b.x = wp.x; b.y = wp.y; b.z = wp.z;
            b.av.root.visible = true;
            b.av.setSpeech('nooo i fell!!', 2.6);
          }
          continue;
        }
        if (b.towerWait > 0) {
          b.towerWait -= dt;
          b.moving = false;
          b.onGround = true;
          if (b.emote) b.emoteT += dt;
        } else {
          const from = towerTargets[Math.min(b.towerIdx, towerTargets.length - 1)];
          const nextIdx = Math.min(b.towerIdx + 1, towerTargets.length - 1);
          const to = towerTargets[nextIdx];
          if (nextIdx === b.towerIdx) {
            b.emote = 'cheer';
            b.emoteT += dt;
            b.moving = false;
          } else {
            const dist = Math.max(1.2, Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z));
            const spd = b.eq.gear === 'speed' ? 5.8 : 4.6;
            b.towerProg += (spd / dist) * dt;
            if (b.towerProg > 0.4 && b.towerIdx > 2 && Math.random() < dt * 0.045) {
              spawnOofRagdoll(scene, b.x, b.y, b.z, b.facing, b.style);
              b.av.root.visible = false;
              b.respawnT = 1.6;
              continue;
            }
            if (b.towerProg >= 1) {
              b.towerIdx = nextIdx;
              b.towerProg = 0;
              b.x = to.x; b.y = to.y; b.z = to.z;
              b.towerWait = nextIdx === towerTargets.length - 1 ? 8.0 : rnd(0.25, 0.9);
              b.emote = nextIdx === towerTargets.length - 1 ? 'cheer' : null;
              b.moving = false;
              b.onGround = true;
            } else {
              const t = b.towerProg;
              const px = b.x, pz = b.z;
              b.x = from.x + (to.x - from.x) * t;
              b.z = from.z + (to.z - from.z) * t;
              const arc = Math.sin(t * Math.PI) * 1.4;
              b.y = from.y + (to.y - from.y) * t + arc;
              b.facing = Math.atan2(-(b.x - px), -(b.z - pz));
              b.walkPh += dt * 12;
              b.moving = true;
              b.onGround = arc < 0.2;
            }
          }
        }
        b.av.root.position.set(b.x, b.y, b.z);
        b.av.root.rotation.y = b.facing;
        animateAvatar(b.av, {
          onGround: b.onGround, moving: b.moving, walkPh: b.walkPh,
          emote: b.emote, emoteT: b.emoteT, bigHead,
          balloonActive: b.eq.gear === 'balloons' && !b.onGround,
        }, dt, clock);
        continue;
      }

      // OBBY MODE
      if (b.respawnT > 0) {
        b.respawnT -= dt;
        if (b.respawnT <= 0) {
          const wp = waypoints[Math.min(b.stage, waypoints.length - 1)];
          b.x = wp.x + rnd(-1.4, 1.4); b.y = wp.y; b.z = wp.z + rnd(-1.4, 1.4);
          b.progress = 0;
          b.av.root.visible = true;
          b.av.setSpeech('oof! back again', 2.8);
        }
        continue;
      }

      if (b.role === 'plaza') {
        if (b.waitT > 0) {
          b.waitT -= dt;
          b.moving = false;
          if (b.targetSpot?.bounce) {
            b.hopH = Math.abs(Math.sin(clock * 4.5 + b.walkPh)) * 4.2;
            b.y = b.targetSpot.y + b.hopH;
            b.onGround = b.hopH < 0.2;
            b.emote = null;
          } else {
            b.onGround = true;
            if (b.emote) b.emoteT += dt;
            if (playerPos && Math.hypot(playerPos.x - b.x, playerPos.z - b.z) < 8) {
              b.facing = Math.atan2(-(playerPos.x - b.x), -(playerPos.z - b.z));
            }
          }
          if (b.waitT <= 0) {
            b.targetSpot = pick(PLAZA_SPOTS);
            b.emote = null;
            b.y = 0;
          }
        } else if (b.targetSpot) {
          const dx = b.targetSpot.x - b.x, dz = b.targetSpot.z - b.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.45) {
            b.waitT = rnd(4.5, 9.0);
            b.emote = b.targetSpot.emote || null;
            b.emoteT = 0;
            b.moving = false;
          } else {
            const spd = 4.6;
            b.x += (dx / dist) * spd * dt;
            b.z += (dz / dist) * spd * dt;
            b.y = 0;
            b.facing = Math.atan2(-dx, -dz);
            b.walkPh += dt * 11;
            b.moving = true;
            b.onGround = true;
          }
        }
      } else {
        if (b.waitT > 0) {
          b.waitT -= dt;
          b.moving = false;
          b.onGround = true;
          if (b.emote) b.emoteT += dt;
          if (b.waitT <= 0) {
            b.emote = null;
            if (b.stage >= waypoints.length - 1) {
              b.rebirths++;
              b.stage = 0;
              b.av.setNametag(b.name, b.rebirths, false);
              b.av.setSpeech('👑 REBIRTH!!', 4.0);
              if (onBotChat) onBotChat(b.name, `just reached Rebirth #${b.rebirths}! 👑`, b.rebirths);
              const s0 = waypoints[0];
              b.x = s0.x + rnd(-2, 2); b.y = s0.y; b.z = s0.z + rnd(-2, 2);
            }
          }
        } else {
          const from = waypoints[b.stage];
          const nextIdx = Math.min(b.stage + 1, waypoints.length - 1);
          const to = waypoints[nextIdx];
          const totalDist = Math.max(1, Math.hypot(to.x - from.x, to.z - from.z));
          const spd = b.eq.gear === 'speed' ? 8.2 : 6.4;
          b.progress += (spd / totalDist) * dt;

          if (b.progress > 0.35 && b.progress < 0.72 && Math.random() < dt * 0.055) {
            spawnOofRagdoll(scene, b.x, b.y, b.z, b.facing, b.style);
            b.av.root.visible = false;
            b.respawnT = 1.6;
            b.progress = 0;
            continue;
          }

          if (b.progress >= 1) {
            b.stage = nextIdx;
            b.progress = 0;
            b.x = to.x + rnd(-1.6, 1.6); b.y = to.y; b.z = to.z + rnd(-1.6, 1.6);
            b.waitT = nextIdx === waypoints.length - 1 ? 6.0 : rnd(1.5, 3.8);
            b.emote = Math.random() < 0.45 ? pick(['cheer', 'dance', 'wave']) : null;
            b.emoteT = 0;
            b.moving = false;
            b.onGround = true;
          } else {
            const t = b.progress;
            const prevX = b.x, prevZ = b.z;
            b.x = from.x + (to.x - from.x) * t + Math.sin(t * Math.PI * 3) * 1.1;
            b.z = from.z + (to.z - from.z) * t;
            const arc = Math.abs(Math.sin(t * Math.PI * 5)) * 1.95;
            b.y = from.y + (to.y - from.y) * t + arc;
            b.facing = Math.atan2(-(b.x - prevX), -(b.z - prevZ));
            b.walkPh += dt * 12;
            b.moving = true;
            b.onGround = arc < 0.25;
          }
        }
      }

      b.av.root.position.set(b.x, b.y, b.z);
      b.av.root.rotation.y = b.facing;
      animateAvatar(b.av, {
        onGround: b.onGround, moving: b.moving, walkPh: b.walkPh,
        emote: b.emote, emoteT: b.emoteT, bigHead,
        carpetActive: b.eq.gear === 'carpet' && !b.onGround,
        balloonActive: b.eq.gear === 'balloons' && !b.onGround,
      }, dt, clock);
    }
  }

  function getLeaderboardRows() {
    return bots.map(b => ({
      id: 'bot_' + b.name,
      name: b.name,
      stage: b.stage + 1,
      rebirths: b.rebirths,
      kind: 'bot',
    }));
  }

  function getTowerMarkers(summitY) {
    return bots.map(b => ({
      name: b.name,
      pct: Math.max(0, Math.min(1, b.y / Math.max(1, summitY))),
      kind: 'bot',
    }));
  }

  return { bots, update, resetForTower, restoreToObby, getLeaderboardRows, getTowerMarkers };
}
