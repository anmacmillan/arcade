// Moblox — Live Roblox "Admin Abuse" Crazy Server Events Engine
// Coin Rain, Big Head Mode, Moon Gravity, Admin Disco Party, and Floor Is Lava!
import * as THREE from './three.module.js';
import { rnd, pick, SFX } from './state.js';

export const CRAZY_EVENTS = [
  { id: 'coinRain',   name: '🌮 IT’S RAINING GOLD COINS!!',   duration: 18, color: '#ffd44d' },
  { id: 'bigHead',    name: '🎈 ADMIN ABUSE: BIG HEAD MODE!!', duration: 20, color: '#ff78d4' },
  { id: 'moonGrav',   name: '🌙 SPACE EVENT: MOON GRAVITY!!',  duration: 20, color: '#64e8ff' },
  { id: 'discoParty', name: '🪩 ADMIN DISCO PARTY! (+40% SPD)',duration: 18, color: '#c478ff' },
  { id: 'lavaSurge',  name: '🔥 FLOOR IS LAVA! JUMP HIGH!!',   duration: 16, color: '#ff5232' },
];

export function createEventManager(scene, callbacks = {}) {
  const rainCoins = [];
  let active = null; // { id, name, color, timeLeft, total }
  let nextAutoIn = 46;
  let manualCooldown = 0;
  let rainSpawnT = 0;

  // Rising lava sheet for Plaza/Obby Floor Is Lava event
  const lavaSheet = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.35, 36),
    new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: 0.85 })
  );
  lavaSheet.visible = false;
  scene.add(lavaSheet);
  let lavaBaseY = 0;

  function clearRainCoins() {
    while (rainCoins.length) {
      const rc = rainCoins.pop();
      scene.remove(rc.mesh);
      rc.mesh.geometry.dispose();
      rc.mesh.material.dispose();
    }
  }

  function triggerEvent(forceId = null, mode = 'obby', playerPos = null) {
    let pool = CRAZY_EVENTS;
    if (mode === 'tower') pool = CRAZY_EVENTS.filter(e => e.id !== 'lavaSurge');
    if (mode === 'fashion') pool = CRAZY_EVENTS.filter(e => e.id !== 'lavaSurge' && e.id !== 'moonGrav');
    const chosen = forceId ? (pool.find(e => e.id === forceId) || pool[0]) : pick(pool);
    active = {
      id: chosen.id,
      name: chosen.name,
      color: chosen.color,
      timeLeft: chosen.duration,
      total: chosen.duration,
    };
    manualCooldown = 8;
    nextAutoIn = 58;
    rainSpawnT = 0;
    clearRainCoins();
    lavaSheet.visible = false;

    if (chosen.id === 'lavaSurge' && playerPos) {
      lavaBaseY = Math.max(-1, Math.floor(playerPos.y) - 0.15);
      lavaSheet.position.set(playerPos.x, lavaBaseY - 1.5, playerPos.z);
    }

    SFX.eventAlarm();
    callbacks.onEventStart?.(active);
    return active;
  }

  function update(dt, clock, mode, playerPos, onCollectRainCoin, onLavaHit) {
    if (manualCooldown > 0) manualCooldown = Math.max(0, manualCooldown - dt);

    if (!active) {
      if (mode !== 'fashion') nextAutoIn -= dt; // no surprise chaos while she is getting dressed
      if (nextAutoIn <= 0 && playerPos) {
        triggerEvent(null, mode, playerPos);
      }
    } else {
      active.timeLeft -= dt;
      const elapsed = active.total - active.timeLeft;

      // Coin Rain spawning
      if (active.id === 'coinRain' && playerPos) {
        rainSpawnT -= dt;
        if (rainSpawnT <= 0 && rainCoins.length < 28) {
          rainSpawnT = 0.42;
          const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.45, 0.16, 12),
            new THREE.MeshBasicMaterial({ color: 0xffe047 })
          );
          mesh.rotation.z = Math.PI / 2;
          const cx = playerPos.x + rnd(-7.5, 7.5);
          const cz = playerPos.z + rnd(-7.5, 7.5);
          const cy = playerPos.y + rnd(10, 15);
          mesh.position.set(cx, cy, cz);
          scene.add(mesh);
          rainCoins.push({ mesh, x: cx, y: cy, z: cz, targetY: playerPos.y + 0.9, life: 11 });
        }
      }

      // Floor Is Lava surge (4s warning -> rises for 8s -> drains)
      if (active.id === 'lavaSurge' && mode === 'obby' && playerPos) {
        if (elapsed >= 4.0 && elapsed <= 13.0) {
          lavaSheet.visible = true;
          const targetY = lavaBaseY + 0.42;
          lavaSheet.position.y += (targetY - lavaSheet.position.y) * Math.min(1, dt * 3.5);
          lavaSheet.position.x = playerPos.x;
          lavaSheet.position.z = playerPos.z;
          lavaSheet.material.color.setHex(Math.sin(clock * 12) > 0 ? 0xff3b1f : 0xff6e1f);
          if (playerPos.y < lavaSheet.position.y + 0.2 && elapsed > 4.6) {
            onLavaHit?.();
          }
        } else {
          lavaSheet.visible = false;
        }
      } else {
        lavaSheet.visible = false;
      }

      if (active.timeLeft <= 0) {
        const ended = active;
        active = null;
        lavaSheet.visible = false;
        callbacks.onEventEnd?.(ended);
      }
    }

    // Update falling/pickup rain coins
    for (let i = rainCoins.length - 1; i >= 0; i--) {
      const rc = rainCoins[i];
      rc.life -= dt;
      if (rc.y > rc.targetY) rc.y = Math.max(rc.targetY, rc.y - 7.5 * dt);
      rc.mesh.position.set(rc.x, rc.y + Math.sin(clock * 4 + i) * 0.12, rc.z);
      rc.mesh.rotation.y = clock * 4.2 + i;
      if (playerPos && Math.hypot(playerPos.x - rc.x, (playerPos.y + 0.9) - rc.y, playerPos.z - rc.z) < 1.5) {
        scene.remove(rc.mesh);
        rc.mesh.geometry.dispose();
        rc.mesh.material.dispose();
        rainCoins.splice(i, 1);
        onCollectRainCoin?.(rc.x, rc.y, rc.z);
        continue;
      }
      if (rc.life <= 0) {
        scene.remove(rc.mesh);
        rc.mesh.geometry.dispose();
        rc.mesh.material.dispose();
        rainCoins.splice(i, 1);
      }
    }
  }

  return {
    triggerEvent,
    update,
    getActive() { return active; },
    getManualCooldown() { return manualCooldown; },
    isBigHead() { return active?.id === 'bigHead'; },
    isMoonGrav() { return active?.id === 'moonGrav'; },
    isDisco() { return active?.id === 'discoParty'; },
    clearAll() { active = null; lavaSheet.visible = false; clearRainCoins(); },
  };
}
