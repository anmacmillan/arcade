// Mokka Boca Go v2 — 2.5D Diorama Toca Boca × Sim-World Canvas Renderer
// Features: camera zoom/pan transform, parallax neighbourhood skyline, 3D perspective
// room interiors (recessed walls + trapezoid depth floors + cast shadows), warm espresso
// Toca outlines, Mokka Café & Rooftop Observatory, cobbled street life & micro-details.

import {
  WORLD_W, WORLD_H,
  ROOF_PEAK_Y, ROOF_EAVE_Y, FLOOR_1_TOP, FLOOR_1_Y, FLOOR_0_TOP, FLOOR_0_Y, STREET_Y,
  VILLA_LEFT, VILLA_RIGHT, GARDEN_RIGHT, CAFE_LEFT, CAFE_RIGHT,
  VILLA_STAIR_BOT_X, VILLA_STAIR_TOP_X, CAFE_STAIR_BOT_X, CAFE_STAIR_TOP_X,
  ROOMS, STATIONS, STATION_BY_ID, PROP_BY_KIND,
  WALL_THEME_BY_ID, ROOF_THEME_BY_ID,
  getSkyPalette
} from './world.js';

const INK = '#3d2b2e'; // Authentic Toca Boca warm espresso outline

export function computeCameraTransform(viewW, viewH, camera) {
  const baseScale = Math.min(viewW / WORLD_W, (viewH - 40) / WORLD_H);
  const scale = baseScale * camera.zoom;
  const offsetX = viewW / 2 - camera.cx * scale;
  const offsetY = viewH / 2 - camera.cy * scale + 18;
  return { scale, offsetX, offsetY, baseScale };
}

export function screenToWorld(sx, sy, vp) {
  return {
    x: (sx - vp.offsetX) / vp.scale,
    y: (sy - vp.offsetY) / vp.scale,
  };
}

export function renderWorld(ctx, state, viewW, viewH, nowSec, camera, dragInfo = null) {
  const sky = getSkyPalette(state.timeHours);

  // 1. Full-bleed sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  skyGrad.addColorStop(0, sky.top);
  skyGrad.addColorStop(1, sky.bot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Twinkling stars
  if (sky.star > 0.04) {
    ctx.save();
    for (let i = 0; i < 55; i++) {
      const sx = ((i * 211.7) % 1000) / 1000 * viewW;
      const sy = ((i * 89.3) % 520) / 1000 * viewH;
      const tw = 0.45 + 0.55 * Math.sin(nowSec * 2.4 + i * 1.9);
      ctx.globalAlpha = sky.star * (0.35 + 0.65 * tw);
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath(); ctx.arc(sx, sy, 1.4 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  const vp = computeCameraTransform(viewW, viewH, camera);

  // 2. Subtle parallax distant town silhouette (moves slightly slower than camera for 3D depth!)
  ctx.save();
  const parX = (camera.cx - WORLD_W / 2) * vp.scale * 0.22;
  ctx.translate(vp.offsetX + parX, vp.offsetY);
  ctx.scale(vp.scale, vp.scale);
  drawCelestialsAndClouds(ctx, state, sky, nowSec);
  drawDistantNeighbourhood(ctx, sky, nowSec);
  ctx.restore();

  // 3. Main World Camera Layer
  ctx.save();
  ctx.translate(vp.offsetX, vp.offsetY);
  ctx.scale(vp.scale, vp.scale);

  // Rolling ground, front lawn, cobbled street lane
  drawGroundAndStreet(ctx, state, sky, nowSec);

  // Garden tree, picket fence & fairy lights connecting Villa -> Café
  drawGardenBackdrop(ctx, state, sky, nowSec);

  // 2.5D Villa (2 floors + roof + attic) AND 2.5D Mokka Café + Sky Observatory Terrace!
  drawVillaStructure(ctx, state, sky, nowSec);
  drawCafeStructure(ctx, state, sky, nowSec);

  // Furniture & Interactive Stations (back layer)
  for (const st of STATIONS) {
    drawStationBack(ctx, st, state, nowSec);
  }

  // Drop hints when dragging
  if (dragInfo) drawDropHints(ctx, state, dragInfo, nowSec);

  // Characters & Mochi sorted by Y (dragged always on top)
  const charsOrdered = [...state.characters].sort((a, b) => {
    if (dragInfo?.type === 'char' && dragInfo.id === a.id) return 1;
    if (dragInfo?.type === 'char' && dragInfo.id === b.id) return -1;
    return a.y - b.y;
  });
  for (const c of charsOrdered) drawCharacter(ctx, c, state, nowSec);

  // Foreground furniture overlays (bed duvet, clawfoot bath front + bubbles, café counter rim)
  drawStationOverlays(ctx, state, nowSec);

  // Portable Toca props
  const propsOrdered = [...state.props].sort((a, b) => (a.isDragged ? 1 : 0) - (b.isDragged ? 1 : 0));
  for (const p of propsOrdered) drawProp(ctx, p, nowSec);

  // Foreground street life: parked Vespa, delivery scooter, glowing streetlamps!
  drawStreetForeground(ctx, state, sky, nowSec);

  // Night ambience + warm lamp / lantern / streetlamp / café glow cones
  drawLightingOverlay(ctx, state, sky, nowSec);

  // Crisp thought/speech bubbles & Sims plumbob
  for (const c of charsOrdered) {
    if (c.bubble) drawBubble(ctx, c, nowSec);
    if (state.selectedId === c.id) drawPlumbob(ctx, c, nowSec);
  }

  // Particles
  drawParticles(ctx, state.particles);

  ctx.restore();
  return vp;
}

function drawCelestialsAndClouds(ctx, state, sky, nowSec) {
  const hour = state.timeHours;
  const isDay = hour >= 6 && hour <= 19;
  const arcT = isDay ? (hour - 6) / 13 : ((hour >= 19 ? hour - 19 : hour + 5) / 11);
  const cx = 180 + arcT * (WORLD_W - 360);
  const cy = 148 - Math.sin(arcT * Math.PI) * 96;

  ctx.save();
  if (isDay) {
    const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 78);
    glow.addColorStop(0, 'rgba(255, 242, 150, 0.95)');
    glow.addColorStop(0.5, 'rgba(255, 224, 110, 0.32)');
    glow.addColorStop(1, 'rgba(255, 224, 110, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#fff5cc';
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sky.top;
    ctx.beginPath(); ctx.arc(cx + 10, cy - 6, 22, 0, Math.PI * 2); ctx.fill();
  }

  // Fluffy parallax clouds
  ctx.fillStyle = sky.star > 0.5 ? 'rgba(180, 192, 240, 0.2)' : 'rgba(255, 255, 255, 0.85)';
  const clouds = [
    { x: 160, y: 92, s: 1.15, spd: 8 },
    { x: 640, y: 66, s: 0.95, spd: 6 },
    { x: 1180, y: 100, s: 1.25, spd: 7.5 },
    { x: 1720, y: 76, s: 1.0, spd: 6.5 },
  ];
  for (const cl of clouds) {
    const x = ((cl.x + nowSec * cl.spd) % (WORLD_W + 320)) - 160;
    ctx.beginPath();
    ctx.arc(x, cl.y, 24 * cl.s, 0, Math.PI * 2);
    ctx.arc(x + 24 * cl.s, cl.y - 9 * cl.s, 29 * cl.s, 0, Math.PI * 2);
    ctx.arc(x + 54 * cl.s, cl.y, 22 * cl.s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny animated town birds
  ctx.strokeStyle = sky.star > 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(61, 43, 46, 0.45)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (const b of state.ambient?.birds || []) {
    const flap = Math.sin(b.phase) * 5;
    ctx.beginPath();
    ctx.moveTo(b.x - 9, b.y + flap);
    ctx.quadraticCurveTo(b.x - 4, b.y - 5, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 4, b.y - 5, b.x + 9, b.y + flap);
    ctx.stroke();
  }
  ctx.restore();
}

// Sim-World Neighbourhood Skyline (gives strong depth & sense of living town!)
function drawDistantNeighbourhood(ctx, sky, nowSec) {
  ctx.save();
  // Distant hills
  ctx.fillStyle = sky.star > 0.5 ? '#2c4c57' : '#96d9a6';
  ctx.beginPath();
  ctx.moveTo(-400, 740);
  ctx.quadraticCurveTo(220, 520, 760, 650);
  ctx.quadraticCurveTo(1340, 490, 1860, 630);
  ctx.quadraticCurveTo(2220, 560, 2500, 740);
  ctx.lineTo(2500, 960); ctx.lineTo(-400, 960); ctx.closePath();
  ctx.fill();

  // Distant pastel storybook neighbourhood houses along the horizon
  const cottages = [
    { x: -100, w: 120, h: 150, wall: '#f2d8dc', roof: '#c87d8a' },
    { x: 1120, w: 110, h: 165, wall: '#e2ecfa', roof: '#7aa2cc' },
    { x: 1240, w: 96,  h: 140, wall: '#f8ebd2', roof: '#d49a6a' },
    { x: 1955, w: 125, h: 170, wall: '#e6dcf7', roof: '#9882c8' },
    { x: 2090, w: 110, h: 145, wall: '#ddf3ea', roof: '#6eb39a' },
  ];
  for (const h of cottages) {
    const baseY = 738;
    ctx.fillStyle = sky.star > 0.5 ? '#353e66' : h.wall;
    roundRect(ctx, h.x, baseY - h.h, h.w, h.h, 6); ctx.fill();
    // Pitched roof
    ctx.fillStyle = sky.star > 0.5 ? '#262d4e' : h.roof;
    ctx.beginPath();
    ctx.moveTo(h.x - 10, baseY - h.h + 4);
    ctx.lineTo(h.x + h.w / 2, baseY - h.h - 46);
    ctx.lineTo(h.x + h.w + 10, baseY - h.h + 4);
    ctx.closePath(); ctx.fill();
    // Glowing tiny windows at dusk/night
    ctx.fillStyle = sky.star > 0.25 ? '#ffe79e' : 'rgba(255,255,255,0.68)';
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        roundRect(ctx, h.x + 22 + c * (h.w - 64), baseY - h.h + 26 + r * 44, 18, 22, 4);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawGroundAndStreet(ctx, state, sky, nowSec) {
  // Lush lawn band behind the pavement
  ctx.fillStyle = sky.star > 0.5 ? '#2a5147' : '#74c970';
  ctx.fillRect(-500, FLOOR_0_Y - 4, WORLD_W + 1000, 90);
  ctx.fillStyle = sky.star > 0.5 ? '#346355' : '#8bdd82';
  ctx.fillRect(-500, FLOOR_0_Y - 4, WORLD_W + 1000, 20);

  // Cream European pavement sidewalk with 3D stone kerb!
  ctx.fillStyle = sky.star > 0.5 ? '#75758a' : '#ede4d5';
  ctx.fillRect(-500, FLOOR_0_Y + 26, WORLD_W + 1000, 44);
  ctx.fillStyle = sky.star > 0.5 ? '#56576c' : '#d2c5b2';
  ctx.fillRect(-500, FLOOR_0_Y + 66, WORLD_W + 1000, 10); // 3D kerb lip

  // Cobbled Town Street foreground
  ctx.fillStyle = sky.star > 0.5 ? '#3b3e54' : '#9696a6';
  ctx.fillRect(-500, FLOOR_0_Y + 76, WORLD_W + 1000, 260);

  // Cobblestone perspective blocks + dashed centre line
  ctx.fillStyle = sky.star > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.16)';
  for (let row = 0; row < 3; row++) {
    const cy = FLOOR_0_Y + 86 + row * 24;
    for (let x = -200; x < WORLD_W + 200; x += 56) {
      roundRect(ctx, x + (row % 2) * 26, cy, 40, 13, 5);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255, 246, 205, 0.55)';
  for (let x = -120; x < WORLD_W + 180; x += 110) {
    roundRect(ctx, x, STREET_Y + 34, 58, 7, 3.5);
    ctx.fill();
  }
}

function drawGardenBackdrop(ctx, state, sky, nowSec) {
  // White picket fence between Villa and Café
  ctx.save();
  ctx.fillStyle = '#fff9f0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(VILLA_RIGHT, FLOOR_0_Y - 58, GARDEN_RIGHT - VILLA_RIGHT, 9);
  ctx.fillRect(VILLA_RIGHT, FLOOR_0_Y - 26, GARDEN_RIGHT - VILLA_RIGHT, 9);
  for (let x = VILLA_RIGHT + 14; x < GARDEN_RIGHT - 10; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_0_Y + 6);
    ctx.lineTo(x, FLOOR_0_Y - 68);
    ctx.lineTo(x + 8, FLOOR_0_Y - 82);
    ctx.lineTo(x + 16, FLOOR_0_Y - 68);
    ctx.lineTo(x + 16, FLOOR_0_Y + 6);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Big garden tree holding the wooden swing
  ctx.fillStyle = '#9c6848';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  roundRect(ctx, 1362, 412, 32, FLOOR_0_Y - 404, 14);
  ctx.fill(); ctx.stroke();

  ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.strokeStyle = '#9c6848';
  ctx.beginPath(); ctx.moveTo(1374, 480); ctx.quadraticCurveTo(1332, 472, 1288, 486); ctx.stroke();

  const leafCol = sky.star > 0.5 ? '#2d6a58' : '#55bc70';
  const leafHi  = sky.star > 0.5 ? '#3d826b' : '#76d688';
  ctx.fillStyle = leafCol;
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  [[1378, 396, 62], [1316, 424, 52], [1406, 434, 44], [1274, 446, 36]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });
  ctx.fillStyle = leafHi;
  [[1364, 384, 38], [1306, 414, 30]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });

  // Fairy lights draped across courtyard from Villa to Café!
  ctx.strokeStyle = 'rgba(61, 43, 46, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(VILLA_RIGHT + 4, 494);
  ctx.quadraticCurveTo(1245, 548, CAFE_LEFT - 4, 494);
  ctx.stroke();

  const bulbCols = ['#ffd166', '#ff85b3', '#7ce2c3', '#89c8ff', '#fff0a6'];
  for (let i = 1; i <= 8; i++) {
    const t = i / 9;
    const bx = (1 - t) * (1 - t) * (VILLA_RIGHT + 4) + 2 * (1 - t) * t * 1245 + t * t * (CAFE_LEFT - 4);
    const by = (1 - t) * (1 - t) * 494 + 2 * (1 - t) * t * 548 + t * t * 494;
    const glow = 0.7 + 0.3 * Math.sin(nowSec * 3.2 + i);
    ctx.fillStyle = bulbCols[i % bulbCols.length];
    ctx.globalAlpha = glow;
    ctx.beginPath(); ctx.arc(bx, by + 5, 5.5, 0, Math.PI * 2); ctx.fill();
    if (sky.star > 0.25) {
      ctx.globalAlpha = glow * 0.35;
      ctx.beginPath(); ctx.arc(bx, by + 5, 14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Helper: draws a 2.5D Shadow-Box Room Interior (perspective side walls, ceiling shadow, depth floor planks!)
function drawRoom25D(ctx, room, state) {
  const customId = state.worldFlags.roomThemes?.[room.id];
  const theme = customId ? WALL_THEME_BY_ID[customId] : null;
  const wallCol = theme ? theme.wall : room.wall;
  const stripeCol = theme ? theme.stripe : room.stripe;

  const x1 = room.x1, x2 = room.x2, y1 = room.y1, y2 = room.y2;
  const floorTop = room.floor === 1 ? FLOOR_1_Y - 26 : FLOOR_0_Y - 26;
  const depthInset = 18; // 3D box recess

  ctx.save();
  ctx.beginPath();
  ctx.rect(x1, y1, x2 - x1, y2 - y1);
  ctx.clip();

  // Back recessed wall
  ctx.fillStyle = wallCol;
  ctx.fillRect(x1, y1, x2 - x1, y2 - y1);

  // Wallpaper stripes or bath tiles
  ctx.fillStyle = stripeCol;
  if (room.id === 'bath') {
    for (let x = x1; x < x2; x += 28) ctx.fillRect(x, y1, 2, floorTop - y1);
    for (let y = y1; y < floorTop; y += 28) ctx.fillRect(x1, y, x2 - x1, 2);
  } else {
    for (let x = x1; x < x2; x += 38) ctx.fillRect(x, y1, 17, floorTop - y1);
  }

  // Starlight wallpaper sparkles
  if (customId === 'starry') {
    ctx.fillStyle = 'rgba(255, 224, 120, 0.72)';
    for (let i = 0; i < 16; i++) {
      const sx = x1 + 24 + ((i * 73) % Math.max(40, x2 - x1 - 48));
      const sy = y1 + 32 + ((i * 49) % Math.max(40, floorTop - y1 - 48));
      ctx.beginPath(); ctx.arc(sx, sy, 2.4 + (i % 2), 0, Math.PI * 2); ctx.fill();
    }
  }

  // 3D Ceiling Soffit Shadow (gives authentic diorama box depth!)
  const ceilGrad = ctx.createLinearGradient(0, y1, 0, y1 + 34);
  ceilGrad.addColorStop(0, 'rgba(61, 43, 46, 0.16)');
  ceilGrad.addColorStop(1, 'rgba(61, 43, 46, 0)');
  ctx.fillStyle = ceilGrad;
  ctx.fillRect(x1, y1, x2 - x1, 34);

  // 3D Angled Side Wall Bevels (left & right shadow edges)
  ctx.fillStyle = 'rgba(61, 43, 46, 0.08)';
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x1 + depthInset, y1 + 14);
  ctx.lineTo(x1 + depthInset, floorTop); ctx.lineTo(x1, y2);
  ctx.closePath(); ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x2, y1); ctx.lineTo(x2 - depthInset, y1 + 14);
  ctx.lineTo(x2 - depthInset, floorTop); ctx.lineTo(x2, y2);
  ctx.closePath(); ctx.fill();

  // Baseboard moulding along back wall
  ctx.fillStyle = 'rgba(255, 252, 245, 0.85)';
  ctx.fillRect(x1, floorTop - 9, x2 - x1, 9);
  ctx.fillStyle = 'rgba(61, 43, 46, 0.14)';
  ctx.fillRect(x1, floorTop - 9, x2 - x1, 2);

  // 2.5D Perspective Floor Plane (trapezoid depth floor with receding wood planks / tiles!)
  ctx.fillStyle = room.floorColor;
  ctx.fillRect(x1, floorTop, x2 - x1, y2 - floorTop);
  const fGrad = ctx.createLinearGradient(0, floorTop, 0, y2);
  fGrad.addColorStop(0, 'rgba(61, 43, 46, 0.13)');
  fGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.04)');
  fGrad.addColorStop(1, 'rgba(255, 255, 255, 0.14)');
  ctx.fillStyle = fGrad;
  ctx.fillRect(x1, floorTop, x2 - x1, y2 - floorTop);

  // Perspective floor plank lines receding towards back wall!
  ctx.strokeStyle = 'rgba(61, 43, 46, 0.12)';
  ctx.lineWidth = 1.5;
  const cx = (x1 + x2) / 2;
  for (let px = x1 + 30; px < x2; px += 46) {
    const topX = cx + (px - cx) * 0.91;
    ctx.beginPath();
    ctx.moveTo(topX, floorTop);
    ctx.lineTo(px, y2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x1, floorTop + 14); ctx.lineTo(x2, floorTop + 14);
  ctx.stroke();

  // Subtle room label pill (skip narrow stair column)
  if (room.id !== 'stairs0' && room.id !== 'stairs1') {
    const ly = y1 + (room.floor === 1 ? 26 : 12);
    ctx.fillStyle = customId === 'starry' ? 'rgba(255,255,255,0.22)' : 'rgba(61, 43, 46, 0.09)';
    roundRect(ctx, x1 + 14, ly, 102, 22, 11); ctx.fill();
    ctx.fillStyle = customId === 'starry' ? 'rgba(255,250,240,0.9)' : 'rgba(61, 43, 46, 0.6)';
    ctx.font = '600 12px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(room.name, x1 + 65, ly + 15);
  }
  ctx.restore();
}

function drawVillaStructure(ctx, state, sky, nowSec) {
  const roofTheme = ROOF_THEME_BY_ID[state.worldFlags.roofTheme] || ROOF_THEME_BY_ID.coral;

  // 3D Ground Drop Shadow + Left Exterior Side Facade (gives true 3D thickness!)
  ctx.fillStyle = 'rgba(30, 24, 38, 0.22)';
  roundRect(ctx, VILLA_LEFT - 26, FLOOR_0_Y + 8, VILLA_RIGHT - VILLA_LEFT + 44, 22, 11);
  ctx.fill();

  // Extruded 3D left wall face
  ctx.fillStyle = '#e7d7c2';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(VILLA_LEFT - 14, FLOOR_1_TOP - 4);
  ctx.lineTo(VILLA_LEFT - 34, FLOOR_1_TOP + 10);
  ctx.lineTo(VILLA_LEFT - 34, FLOOR_0_Y + 12);
  ctx.lineTo(VILLA_LEFT - 14, FLOOR_0_Y + 18);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Brick Chimney + smoke puffs
  ctx.fillStyle = '#c86c5c';
  roundRect(ctx, 182, 102, 48, 86, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e89583';
  roundRect(ctx, 174, 98, 64, 15, 5); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const phase = (nowSec * 0.42 + i * 0.33) % 1;
    ctx.fillStyle = `rgba(255,255,255,${(1 - phase) * 0.55})`;
    ctx.beginPath();
    ctx.arc(206 + Math.sin(phase * 5 + i) * 14, 88 - phase * 48, 8 + phase * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Thick cream cutaway shell
  ctx.fillStyle = '#fff8ec';
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, VILLA_RIGHT - VILLA_LEFT + 28, FLOOR_0_Y - FLOOR_1_TOP + 26, 16);
  ctx.fill();

  // 2.5D Room interiors
  for (const room of ROOMS) {
    if (room.building === 'villa') drawRoom25D(ctx, room, state);
  }

  // Sunlit arched windows (with toggleable curtains on Bedroom window!)
  drawWindow(ctx, 284, 262, 82, 78, sky, state.worldFlags.curtainsClosed);
  drawWindow(ctx, 908, 262, 76, 74, sky, false);
  drawWindow(ctx, 324, 536, 78, 72, sky, false);
  drawWindow(ctx, 760, 536, 102, 78, sky, false);

  // Cute framed wall art in Living Room & Bedroom
  drawWallPicture(ctx, 682, 548, 36, 42, '#ffd166', '🌻');
  drawWallPicture(ctx, 166, 276, 36, 40, '#c9b6ff', '🌙');

  // Middle floor structural slab (thick 3D cutaway beam)
  ctx.fillStyle = '#e6d4bc';
  ctx.fillRect(VILLA_LEFT - 12, FLOOR_1_Y + 4, 536 - VILLA_LEFT + 12, 20);
  ctx.fillRect(642, FLOOR_1_Y + 4, VILLA_RIGHT - 642 + 12, 20);
  ctx.fillStyle = '#cbb498';
  ctx.fillRect(VILLA_LEFT - 12, FLOOR_1_Y + 20, 536 - VILLA_LEFT + 12, 4);
  ctx.fillRect(642, FLOOR_1_Y + 20, VILLA_RIGHT - 642 + 12, 4);

  // Interior walls above arched doorways
  drawInteriorWall(ctx, 534, FLOOR_1_TOP, FLOOR_0_TOP);
  drawInteriorWall(ctx, 640, FLOOR_1_TOP, FLOOR_0_TOP);
  drawInteriorWall(ctx, 534, FLOOR_0_TOP, FLOOR_0_Y);
  drawInteriorWall(ctx, 640, FLOOR_0_TOP, FLOOR_0_Y);

  // Central Villa Staircase
  drawStaircase(ctx, VILLA_STAIR_BOT_X, FLOOR_0_Y, VILLA_STAIR_TOP_X, FLOOR_1_Y);

  // Outer Espresso Ink Frame
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, VILLA_RIGHT - VILLA_LEFT + 28, FLOOR_0_Y - FLOOR_1_TOP + 26, 16);
  ctx.stroke();

  // Pitched 2.5D Scalloped Roof
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(VILLA_LEFT - 48, ROOF_EAVE_Y + 4);
  ctx.lineTo((VILLA_LEFT + VILLA_RIGHT) / 2, ROOF_PEAK_Y);
  ctx.lineTo(VILLA_RIGHT + 48, ROOF_EAVE_Y + 4);
  ctx.closePath();
  ctx.fillStyle = roofTheme.main;
  ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();

  // Scalloped eaves
  ctx.fillStyle = roofTheme.shade;
  for (let x = VILLA_LEFT - 32; x < VILLA_RIGHT + 24; x += 40) {
    ctx.beginPath(); ctx.arc(x + 20, ROOF_EAVE_Y + 2, 20, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  }

  // Attic circular heart window
  const midX = (VILLA_LEFT + VILLA_RIGHT) / 2;
  ctx.fillStyle = '#fff9ee';
  ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 66, 28, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.fillStyle = sky.star > 0.5 ? '#ffe79e' : '#bde6ff';
  ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 66, 21, 0, Math.PI * 2); ctx.fill();
  ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('💛', midX, ROOF_PEAK_Y + 67);
  ctx.restore();
}

// 2.5D Mokka Café + Upstairs Sky Observatory Terrace!
function drawCafeStructure(ctx, state, sky, nowSec) {
  ctx.save();
  // Ground shadow + 3D right side wall
  ctx.fillStyle = 'rgba(30, 24, 38, 0.22)';
  roundRect(ctx, CAFE_LEFT - 10, FLOOR_0_Y + 8, CAFE_RIGHT - CAFE_LEFT + 38, 22, 11);
  ctx.fill();

  ctx.fillStyle = '#e5cdb2';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(CAFE_RIGHT + 12, FLOOR_0_TOP - 8);
  ctx.lineTo(CAFE_RIGHT + 32, FLOOR_0_TOP + 8);
  ctx.lineTo(CAFE_RIGHT + 32, FLOOR_0_Y + 12);
  ctx.lineTo(CAFE_RIGHT + 12, FLOOR_0_Y + 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Cream Café building shell (ground floor)
  ctx.fillStyle = '#fff7ea';
  roundRect(ctx, CAFE_LEFT - 12, FLOOR_0_TOP - 10, CAFE_RIGHT - CAFE_LEFT + 24, FLOOR_0_Y - FLOOR_0_TOP + 30, 14);
  ctx.fill();

  // 2.5D Café interior
  const cafeRoom = ROOMS.find(r => r.id === 'cafe');
  drawRoom25D(ctx, cafeRoom, state);

  // Big sunny arched café window + chalkboard menu!
  drawWindow(ctx, 1742, 538, 108, 86, sky, false);
  // Café Menu Chalkboard
  ctx.fillStyle = '#3b4a42';
  roundRect(ctx, 1528, 536, 98, 64, 8); ctx.fill();
  ctx.strokeStyle = '#c89b6e'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#fff8e7';
  ctx.font = '700 11px Fredoka, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('☕ MOKKA CAFÉ', 1577, 554);
  ctx.font = '500 10px Fredoka, sans-serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('Latte · Cupcake', 1577, 571);
  ctx.fillText('Boba · Croissant', 1577, 586);

  // Café outer outline
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  roundRect(ctx, CAFE_LEFT - 12, FLOOR_0_TOP - 10, CAFE_RIGHT - CAFE_LEFT + 24, FLOOR_0_Y - FLOOR_0_TOP + 30, 14);
  ctx.stroke();

  // Café Timber Stairs leading up to Sky Observatory Terrace!
  drawStaircase(ctx, CAFE_STAIR_BOT_X, FLOOR_0_Y, CAFE_STAIR_TOP_X, FLOOR_1_Y);

  // Upstairs Sky Terrace Deck + Wooden Balustrade Railing + Pergola!
  ctx.fillStyle = '#d7a87e';
  roundRect(ctx, CAFE_LEFT - 16, FLOOR_1_Y - 12, CAFE_RIGHT - CAFE_LEFT + 32, 24, 8);
  ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();

  // Striped Café Awning over the front fascia
  const stripes = 11;
  const sw = (CAFE_RIGHT - CAFE_LEFT + 24) / stripes;
  for (let i = 0; i < stripes; i++) {
    const sx = CAFE_LEFT - 12 + i * sw;
    ctx.fillStyle = i % 2 === 0 ? '#ff7a6b' : '#fff8ec';
    ctx.beginPath();
    ctx.moveTo(sx, FLOOR_1_Y + 10);
    ctx.lineTo(sx + sw, FLOOR_1_Y + 10);
    ctx.lineTo(sx + sw, FLOOR_1_Y + 38);
    ctx.arc(sx + sw / 2, FLOOR_1_Y + 38, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }

  // Wooden terrace posts + pergola beam + glowing "MOKKA CAFÉ" roof sign!
  ctx.fillStyle = '#b98355';
  ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
  roundRect(ctx, CAFE_LEFT + 4, FLOOR_1_Y - 154, 14, 146, 5); ctx.fill(); ctx.stroke();
  roundRect(ctx, CAFE_RIGHT - 18, FLOOR_1_Y - 154, 14, 146, 5); ctx.fill(); ctx.stroke();
  roundRect(ctx, CAFE_LEFT - 10, FLOOR_1_Y - 164, CAFE_RIGHT - CAFE_LEFT + 20, 16, 6); ctx.fill(); ctx.stroke();

  // Terrace railing spindles (back rail)
  ctx.strokeStyle = '#9c6844'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(CAFE_LEFT + 12, FLOOR_1_Y - 46); ctx.lineTo(CAFE_RIGHT - 12, FLOOR_1_Y - 46); ctx.stroke();
  for (let x = CAFE_LEFT + 32; x < CAFE_RIGHT - 20; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR_1_Y - 46); ctx.lineTo(x, FLOOR_1_Y - 12); ctx.stroke();
  }

  // Glowing Café Rooftop Signboard
  ctx.fillStyle = '#3d2b2e';
  roundRect(ctx, CAFE_LEFT + 130, FLOOR_1_Y - 196, 224, 38, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff5d6';
  ctx.font = '700 18px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('☕  MOKKA CAFÉ  🥐', CAFE_LEFT + 242, FLOOR_1_Y - 177);

  ctx.restore();
}

function drawWallPicture(ctx, x, y, w, h, bg, emoji) {
  ctx.save();
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#8b5e3c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(emoji, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

function drawInteriorWall(ctx, x, y1, y2) {
  ctx.fillStyle = '#e7d6be';
  ctx.fillRect(x - 5, y1, 10, 74);
  ctx.fillStyle = '#cbb597';
  ctx.fillRect(x - 5, y1 + 72, 10, 5);
}

function drawWindow(ctx, x, y, w, h, sky, curtainsClosed = false) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, sky.top); g.addColorStop(1, sky.bot);
  ctx.fillStyle = g;
  roundRect(ctx, x - w / 2, y, w, h, 14); ctx.fill();

  // Glass reflection
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 10, y + h - 8); ctx.lineTo(x - w / 2 + 26, y + 8);
  ctx.lineTo(x - w / 2 + 40, y + 8); ctx.lineTo(x - w / 2 + 24, y + h - 8);
  ctx.closePath(); ctx.fill();

  // Curtains!
  ctx.fillStyle = '#ff9ec4';
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  const cw = curtainsClosed ? w / 2 - 2 : 16;
  roundRect(ctx, x - w / 2 + 2, y + 2, cw, h - 4, 6); ctx.fill(); ctx.stroke();
  roundRect(ctx, x + w / 2 - cw - 2, y + 2, cw, h - 4, 6); ctx.fill(); ctx.stroke();

  // Frame & mullions
  ctx.strokeStyle = '#fff9ee'; ctx.lineWidth = 5;
  roundRect(ctx, x - w / 2, y, w, h, 14); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  roundRect(ctx, x - w / 2 - 2, y - 2, w + 4, h + 4, 15); ctx.stroke();
  if (!curtainsClosed) {
    ctx.strokeStyle = '#fff9ee'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x, y + 2); ctx.lineTo(x, y + h - 2);
    ctx.moveTo(x - w / 2 + 2, y + h / 2); ctx.lineTo(x + w / 2 - 2, y + h / 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8d4b8';
  roundRect(ctx, x - w / 2 - 8, y + h - 2, w + 16, 10, 4); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

function drawStaircase(ctx, botX, botY, topX, topY) {
  const steps = 11;
  ctx.save();
  ctx.strokeStyle = '#b48252'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(botX - 20, botY - 4); ctx.lineTo(topX - 18, topY + 6);
  ctx.moveTo(botX + 20, botY - 4); ctx.lineTo(topX + 18, topY + 6);
  ctx.stroke();

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sx = botX + (topX - botX) * t;
    const sy = botY - (botY - topY) * t;
    ctx.fillStyle = '#eab984';
    roundRect(ctx, sx - 25, sy - 6, 50, 11, 4);
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  }
  ctx.restore();
}

function drawStationBack(ctx, st, state, nowSec) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  const x = st.x, y = st.y;

  switch (st.id) {
    case 'bed': {
      // 3D floor drop shadow
      ctx.fillStyle = 'rgba(61,43,46,0.14)';
      ctx.beginPath(); ctx.ellipse(x, y - 1, 86, 10, 0, 0, Math.PI * 2); ctx.fill();
      // Headboard & footboard
      ctx.fillStyle = '#c4956a';
      roundRect(ctx, x - 84, y - 90, 26, 86, 10); ctx.fill(); ctx.stroke();
      roundRect(ctx, x + 64, y - 56, 20, 52, 8); ctx.fill(); ctx.stroke();
      // Mattress + fluffy pillows
      ctx.fillStyle = '#fff5fa';
      roundRect(ctx, x - 74, y - 46, 148, 36, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      roundRect(ctx, x - 66, y - 62, 42, 24, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd9ec';
      roundRect(ctx, x - 56, y - 56, 34, 17, 8); ctx.fill();
      ctx.fillStyle = '#d9ab7e';
      roundRect(ctx, x - 78, y - 18, 156, 16, 6); ctx.fill(); ctx.stroke();
      break;
    }
    case 'lamp': {
      ctx.fillStyle = '#d4a373';
      roundRect(ctx, x - 15, y - 10, 30, 10, 5); ctx.fill(); ctx.stroke();
      ctx.fillRect(x - 3.5, y - 68, 7, 58); ctx.strokeRect(x - 3.5, y - 68, 7, 58);
      ctx.fillStyle = state.worldFlags.lampOn ? '#fff2a6' : '#ffd1dc';
      ctx.beginPath();
      ctx.moveTo(x - 23, y - 62); ctx.lineTo(x - 14, y - 96);
      ctx.lineTo(x + 14, y - 96); ctx.lineTo(x + 23, y - 62);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'wardrobe': {
      ctx.fillStyle = '#ffd5e5';
      roundRect(ctx, x - 40, y - 136, 80, 134, 14); ctx.fill(); ctx.stroke();
      if (state.worldFlags.wardrobeOpen) {
        // Open wardrobe interior with cute hanging outfits!
        ctx.fillStyle = '#755466';
        roundRect(ctx, x - 32, y - 126, 64, 114, 8); ctx.fill();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 28, y - 110); ctx.lineTo(x + 28, y - 110); ctx.stroke();
        const hang = ['#ff7eb6', '#7ce2c3', '#ffd166', '#89c8ff'];
        hang.forEach((col, i) => {
          ctx.fillStyle = col;
          roundRect(ctx, x - 24 + i * 13, y - 106, 11, 36, 4); ctx.fill();
        });
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('👑 🎀', x, y - 34);
      } else {
        ctx.fillStyle = '#dff6ff';
        ctx.beginPath(); ctx.ellipse(x, y - 76, 22, 40, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 9, y - 96); ctx.lineTo(x - 3, y - 78); ctx.stroke();
      }
      break;
    }
    case 'bookshelf': {
      ctx.fillStyle = '#d8a675';
      roundRect(ctx, x - 36, y - 128, 72, 126, 10); ctx.fill(); ctx.stroke();
      for (let row = 0; row < 3; row++) {
        const ry = y - 118 + row * 36;
        ctx.fillStyle = '#9f6e44';
        roundRect(ctx, x - 29, ry, 58, 28, 4); ctx.fill();
        const cols = ['#ff7eb6', '#7ce2c3', '#ffd166', '#89c8ff', '#b392ff'];
        for (let b = 0; b < 5; b++) {
          ctx.fillStyle = cols[(row * 2 + b) % cols.length];
          roundRect(ctx, x - 25 + b * 10.5, ry + 5, 9, 22, 2); ctx.fill();
        }
      }
      break;
    }
    case 'easel': {
      ctx.strokeStyle = '#a87448'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 26, y - 2); ctx.lineTo(x, y - 128);
      ctx.moveTo(x + 26, y - 2); ctx.lineTo(x, y - 128);
      ctx.stroke();
      const cx = x - 30, cy = y - 116, cw = 60, ch = 64;
      ctx.fillStyle = '#fffdf8';
      roundRect(ctx, cx, cy, cw, ch, 6); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.save();
      ctx.beginPath(); roundRect(ctx, cx + 2, cy + 2, cw - 4, ch - 4, 4); ctx.clip();
      for (const s of state.worldFlags.easelStrokes || []) {
        ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(cx + s.x * cw, cy + s.y * ch, s.r * 0.76, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = '#d4a373';
      roundRect(ctx, x - 34, y - 52, 68, 9, 4); ctx.fill(); ctx.stroke();
      break;
    }
    case 'sink': {
      ctx.fillStyle = '#dff6ff';
      ctx.beginPath(); ctx.arc(x, y - 96, 25, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6ad4b6'; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x - 30, y - 56, 60, 54, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#aeeef2';
      roundRect(ctx, x - 24, y - 60, 48, 13, 6); ctx.fill(); ctx.stroke();
      // Animated water stream if running!
      if (state.worldFlags.sinkRunning > 0) {
        ctx.fillStyle = '#7ce5ff';
        ctx.fillRect(x + 4, y - 68, 5, 16 + Math.sin(nowSec * 18) * 2);
      }
      ctx.strokeStyle = '#e5b84b'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - 58); ctx.lineTo(x, y - 70); ctx.lineTo(x + 8, y - 70); ctx.stroke();
      break;
    }
    case 'toilet': {
      // Cute Toca mini loo!
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x - 18, y - 66, 36, 34, 8); ctx.fill(); ctx.stroke();
      roundRect(ctx, x - 22, y - 34, 44, 22, 11); ctx.fill(); ctx.stroke();
      roundRect(ctx, x - 13, y - 16, 26, 16, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(x + 12, y - 58, 3.5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'bath': {
      ctx.fillStyle = '#e5f2f4';
      roundRect(ctx, x - 72, y - 60, 144, 52, 24); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e5b84b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 62, y - 54); ctx.lineTo(x + 62, y - 82); ctx.lineTo(x + 46, y - 82); ctx.stroke();
      if (state.worldFlags.bathFull) {
        ctx.fillStyle = '#82e4f0';
        roundRect(ctx, x - 64, y - 52, 128, 28, 12); ctx.fill();
      }
      break;
    }
    case 'fridge': {
      // 3D Retro Mint Fridge with openable swinging door!
      ctx.fillStyle = '#8ee4cc';
      roundRect(ctx, x - 42, y - 156, 84, 154, 18); ctx.fill(); ctx.stroke();
      if (state.worldFlags.fridgeOpen) {
        // Illuminated interior shelves
        ctx.fillStyle = '#fff9d6';
        roundRect(ctx, x - 34, y - 146, 68, 134, 10); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#a3dfd0'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - 32, y - 102); ctx.lineTo(x + 32, y - 102);
        ctx.moveTo(x - 32, y - 60);  ctx.lineTo(x + 32, y - 60);
        ctx.stroke();
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🍓🧁', x, y - 114);
        ctx.fillText('🧋🥐', x, y - 72);
        ctx.fillText('🥛🧀', x, y - 30);
        // Swung-open side door edge
        ctx.fillStyle = '#75d4ba'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
        roundRect(ctx, x + 38, y - 150, 18, 142, 6); ctx.fill(); ctx.stroke();
      } else {
        ctx.strokeStyle = '#5bb89e'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x - 40, y - 96); ctx.lineTo(x + 40, y - 96); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        roundRect(ctx, x + 22, y - 134, 7, 24, 3.5); ctx.fill(); ctx.stroke();
        roundRect(ctx, x + 22, y - 80, 7, 34, 3.5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.arc(x - 16, y - 122, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + 2, y - 114, 5, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'stove': {
      ctx.fillStyle = '#ffb89c';
      roundRect(ctx, x - 48, y - 92, 96, 90, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4e3f4c';
      roundRect(ctx, x - 33, y - 58, 66, 42, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffdf8e';
      ctx.globalAlpha = 0.35 + 0.15 * Math.sin(nowSec * 4);
      roundRect(ctx, x - 27, y - 52, 54, 30, 5); ctx.fill();
      ctx.globalAlpha = 1;
      for (let k = -1; k <= 1; k++) {
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x + k * 22, y - 76, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#443e52';
      roundRect(ctx, x - 28, y - 102, 46, 11, 4); ctx.fill(); ctx.stroke();
      ctx.fillRect(x + 16, y - 99, 20, 5);
      break;
    }
    case 'toaster': {
      // Counter cabinet + pastel pop-up toaster!
      ctx.fillStyle = '#f5e4cb';
      roundRect(ctx, x - 26, y - 66, 52, 64, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      roundRect(ctx, x - 18, y - 92, 36, 26, 9); ctx.fill(); ctx.stroke();
      if (state.worldFlags.toasterPop > 0) {
        ctx.fillStyle = '#e59a42';
        roundRect(ctx, x - 11, y - 104, 22, 14, 4); ctx.fill(); ctx.stroke();
      }
      break;
    }
    case 'table': {
      ctx.fillStyle = '#ffd166';
      roundRect(ctx, x - 66, y - 68, 25, 50, 8); ctx.fill(); ctx.stroke();
      roundRect(ctx, x + 41, y - 68, 25, 50, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b98253';
      ctx.fillRect(x - 6, y - 48, 12, 46); ctx.strokeRect(x - 6, y - 48, 12, 46);
      roundRect(ctx, x - 26, y - 7, 52, 8, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e7b985';
      roundRect(ctx, x - 60, y - 54, 120, 15, 7); ctx.fill(); ctx.stroke();
      break;
    }
    case 'sofa': {
      ctx.fillStyle = 'rgba(61,43,46,0.14)';
      ctx.beginPath(); ctx.ellipse(x, y - 1, 86, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9885';
      roundRect(ctx, x - 82, y - 78, 164, 56, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb5a5';
      roundRect(ctx, x - 70, y - 44, 140, 32, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f28270';
      roundRect(ctx, x - 86, y - 54, 22, 46, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f28270';
      roundRect(ctx, x + 64, y - 54, 22, 46, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      roundRect(ctx, x - 54, y - 62, 30, 26, 8); ctx.fill(); ctx.stroke();
      break;
    }
    case 'tv': {
      // Cute retro TV on wooden stand with animated shows!
      ctx.fillStyle = '#d4a373';
      roundRect(ctx, x - 34, y - 44, 68, 42, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7ec8e3';
      roundRect(ctx, x - 36, y - 96, 72, 54, 14); ctx.fill(); ctx.stroke();
      // Antenna
      ctx.beginPath(); ctx.moveTo(x - 8, y - 96); ctx.lineTo(x - 18, y - 112); ctx.moveTo(x + 8, y - 96); ctx.lineTo(x + 18, y - 112); ctx.stroke();
      // Screen
      ctx.fillStyle = state.worldFlags.tvOn ? ['#23295e', '#ffe6f2', '#fff4cc'][state.worldFlags.tvChannel % 3] : '#3a3c4a';
      roundRect(ctx, x - 28, y - 88, 56, 38, 8); ctx.fill(); ctx.stroke();
      if (state.worldFlags.tvOn) {
        const ch = state.worldFlags.tvChannel % 3;
        const bob = Math.sin(nowSec * 5) * 4;
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(['🚀', '🐱', '🧁'][ch], x + Math.cos(nowSec * 2.5) * 8, y - 69 + bob);
      }
      break;
    }
    case 'radio': {
      ctx.fillStyle = '#e3b888';
      roundRect(ctx, x - 28, y - 54, 56, 52, 10); ctx.fill(); ctx.stroke();
      const beat = state.worldFlags.radioOn ? Math.abs(Math.sin(nowSec * 6.5)) * 3 : 0;
      ctx.save();
      ctx.translate(x, y - 72 - beat);
      ctx.fillStyle = state.worldFlags.radioOn ? '#5cd6b8' : '#85a9bd';
      roundRect(ctx, -27, -18, 54, 36, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2d3748';
      ctx.beginPath(); ctx.arc(-12, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(12, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = state.worldFlags.radioOn ? '#ffd166' : '#8da2b5';
      ctx.beginPath(); ctx.arc(-12, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(12, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
    case 'catTree': {
      ctx.fillStyle = '#f2dec2';
      roundRect(ctx, x - 30, y - 14, 60, 14, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d6b282';
      roundRect(ctx, x - 8, y - 70, 16, 58, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe5f0';
      roundRect(ctx, x - 34, y - 82, 68, 19, 9); ctx.fill(); ctx.stroke();
      break;
    }
    case 'mailbox': {
      ctx.fillStyle = '#9c6848';
      roundRect(ctx, x - 5, y - 62, 10, 62, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff7eb6';
      roundRect(ctx, x - 20, y - 86, 40, 28, 12); ctx.fill(); ctx.stroke();
      // Little red mail flag up when new postcard arrived!
      if (state.worldFlags.mailboxFlag) {
        ctx.fillStyle = '#ffd166';
        roundRect(ctx, x + 16, y - 102, 7, 22, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff5c77';
        roundRect(ctx, x + 18, y - 104, 14, 10, 3); ctx.fill(); ctx.stroke();
      }
      break;
    }
    case 'flowers': {
      ctx.fillStyle = '#c48658';
      roundRect(ctx, x - 48, y - 24, 96, 24, 8); ctx.fill(); ctx.stroke();
      const bloom = Math.max(0.28, state.worldFlags.flowerBloom || 0.55);
      const colors = ['#ff7eb6', '#ffd166', '#b392ff', '#ff9a76', '#6ec6ff'];
      for (let i = 0; i < 5; i++) {
        const fx = x - 34 + i * 17;
        const h = 16 + bloom * 34 + (i % 2) * 8;
        const sway = Math.sin(nowSec * 2.2 + i) * 3;
        ctx.strokeStyle = '#3ea158'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(fx, y - 22); ctx.quadraticCurveTo(fx + sway, y - 22 - h / 2, fx + sway, y - 22 - h); ctx.stroke();
        const r = 6 + bloom * 5;
        ctx.fillStyle = colors[i]; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(fx + sway, y - 22 - h, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff5b8';
        ctx.beginPath(); ctx.arc(fx + sway, y - 22 - h, r * 0.42, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'swing': {
      const swinger = state.characters.find(c => c.state === 'acting' && c.targetStationId === 'swing');
      const angle = swinger ? Math.sin(nowSec * 3.4) * 0.28 : Math.sin(nowSec * 0.9) * 0.04;
      ctx.save();
      ctx.translate(x, 480);
      ctx.rotate(angle);
      const ropeLen = FLOOR_0_Y - 480 - 28;
      ctx.strokeStyle = '#c8a472'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-21, 0); ctx.lineTo(-21, ropeLen); ctx.moveTo(21, 0); ctx.lineTo(21, ropeLen); ctx.stroke();
      ctx.fillStyle = '#ff9a76'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      roundRect(ctx, -30, ropeLen - 5, 60, 13, 6); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'espresso': {
      // Mokka Café Espresso Counter & shiny brass espresso machine!
      ctx.fillStyle = '#d8a675';
      roundRect(ctx, x - 56, y - 62, 112, 60, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff9ee';
      roundRect(ctx, x - 60, y - 68, 120, 12, 5); ctx.fill(); ctx.stroke();
      // Retro cream/red Espresso Machine
      ctx.fillStyle = '#ff7a6b';
      roundRect(ctx, x - 34, y - 114, 54, 48, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(x - 7, y - 96, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3d2b2e';
      roundRect(ctx, x - 24, y - 80, 34, 12, 4); ctx.fill();
      break;
    }
    case 'bakery': {
      // Glass Pastry Display Case packed with colourful treats!
      ctx.fillStyle = '#e7be90';
      roundRect(ctx, x - 54, y - 56, 108, 54, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(220, 248, 255, 0.72)';
      roundRect(ctx, x - 50, y - 102, 100, 50, 12); ctx.fill(); ctx.stroke();
      ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🧁 🥐 🍩', x, y - 72);
      break;
    }
    case 'bistro': {
      ctx.fillStyle = '#7ce2c3';
      roundRect(ctx, x - 64, y - 64, 24, 48, 8); ctx.fill(); ctx.stroke();
      roundRect(ctx, x + 40, y - 64, 24, 48, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6e5245';
      ctx.fillRect(x - 5, y - 48, 10, 46);
      roundRect(ctx, x - 24, y - 7, 48, 8, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff5e4';
      roundRect(ctx, x - 58, y - 52, 116, 14, 7); ctx.fill(); ctx.stroke();
      break;
    }
    case 'telescope': {
      // Brass Rooftop Stargazing Telescope on tripod!
      ctx.strokeStyle = '#8b5e3c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 20, y - 2); ctx.lineTo(x, y - 74);
      ctx.moveTo(x + 20, y - 2); ctx.lineTo(x, y - 74);
      ctx.moveTo(x, y - 2);      ctx.lineTo(x, y - 74);
      ctx.stroke();
      ctx.save();
      ctx.translate(x, y - 78);
      ctx.rotate(-0.42);
      ctx.fillStyle = '#ffd166'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      roundRect(ctx, -30, -10, 66, 20, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#89c8ff';
      roundRect(ctx, 28, -12, 12, 24, 5); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'lounger': {
      // Striped rooftop sun umbrella + cosy daybed lounger!
      ctx.strokeStyle = '#b98355'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x + 48, y - 4); ctx.lineTo(x + 48, y - 118); ctx.stroke();
      ctx.fillStyle = '#ff85b3'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x + 48, y - 102, 54, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff8ec';
      ctx.beginPath(); ctx.moveTo(x + 48, y - 156); ctx.lineTo(x + 24, y - 102); ctx.lineTo(x + 72, y - 102); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Lounger sofa
      ctx.fillStyle = '#7ce2c3';
      roundRect(ctx, x - 64, y - 42, 124, 30, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      roundRect(ctx, x - 54, y - 56, 32, 20, 9); ctx.fill(); ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function drawStationOverlays(ctx, state, nowSec) {
  // Bed patchwork duvet
  const bed = STATION_BY_ID.bed;
  ctx.save();
  ctx.fillStyle = '#c8b6ff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  roundRect(ctx, bed.x - 36, bed.y - 48, 114, 36, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffafd2';
  roundRect(ctx, bed.x - 36, bed.y - 48, 26, 36, 10); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Bathtub front porcelain shell + bubbly foam
  const bath = STATION_BY_ID.bath;
  ctx.save();
  if (state.worldFlags.bathFull) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    for (let i = 0; i < 8; i++) {
      const bx = bath.x - 54 + i * 15.5;
      const by = bath.y - 46 + Math.sin(nowSec * 3 + i * 1.1) * 2.5;
      ctx.beginPath(); ctx.arc(bx, by, 10 + (i % 3) * 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  roundRect(ctx, bath.x - 72, bath.y - 44, 144, 38, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e5b84b';
  ctx.beginPath(); ctx.arc(bath.x - 48, bath.y - 4, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(bath.x + 48, bath.y - 4, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawStreetForeground(ctx, state, sky, nowSec) {
  ctx.save();
  // Vintage glowing streetlamps along the cobbled pavement!
  const lampXs = [48, 1185, 1982];
  for (const lx of lampXs) {
    ctx.fillStyle = '#474354'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    roundRect(ctx, lx - 5, FLOOR_0_Y - 122, 10, 152, 4); ctx.fill(); ctx.stroke();
    roundRect(ctx, lx - 14, FLOOR_0_Y + 20, 28, 12, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sky.star > 0.2 ? '#fff0a6' : '#e6f2f5';
    ctx.beginPath(); ctx.arc(lx, FLOOR_0_Y - 128, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Animated pastel Vespa Delivery Scooter cruising the street!
  const amb = state.ambient;
  if (amb && amb.scooterCooldown <= 0) {
    ctx.save();
    ctx.translate(amb.scooterX, STREET_Y + 12 + Math.sin(nowSec * 18) * 1.5);
    ctx.scale(amb.scooterDir, 1);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    // Wheels
    ctx.fillStyle = '#3d2b2e';
    ctx.beginPath(); ctx.arc(-22, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(22, 0, 11, 0, Math.PI * 2); ctx.fill();
    // Mint scooter body + bakery delivery box
    ctx.fillStyle = '#7ce2c3';
    roundRect(ctx, -30, -24, 58, 22, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    roundRect(ctx, -34, -44, 24, 22, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff85b3';
    roundRect(ctx, 14, -40, 12, 22, 5); ctx.fill(); ctx.stroke();
    // Little helmeted courier
    ctx.fillStyle = '#ff7eb6';
    ctx.beginPath(); ctx.arc(2, -46, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawDropHints(ctx, state, dragInfo, nowSec) {
  const pulse = 0.65 + 0.35 * Math.sin(nowSec * 6);
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 3.2;

  if (dragInfo.type === 'char') {
    const c = state.characters.find(x => x.id === dragInfo.id);
    for (const st of STATIONS) {
      if (!st.action || st.capacity === 0) continue;
      if (st.petOnly && !c?.isPet) continue;
      if (c?.isPet && !st.petFriendly) continue;
      ctx.strokeStyle = `rgba(255, 209, 102, ${pulse})`;
      ctx.beginPath(); ctx.arc(st.x, st.y - 38, 38, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (dragInfo.type === 'prop') {
    for (const c of state.characters) {
      ctx.strokeStyle = `rgba(255, 126, 182, ${pulse})`;
      ctx.beginPath(); ctx.arc(c.x, c.y - 40, 40, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCharacter(ctx, c, state, nowSec) {
  if (c.isPet) { drawCat(ctx, c, nowSec); return; }

  const st = c.targetStationId ? STATION_BY_ID[c.targetStationId] : null;
  let drawX = c.x, drawY = c.y, rot = 0, scaleX = 1, scaleY = 1;

  const isSleeping = c.state === 'acting' && st?.id === 'bed';
  const isBathing  = c.state === 'acting' && st?.id === 'bath';
  const isSwinging = c.state === 'acting' && st?.id === 'swing';
  const isDancing  = c.state === 'acting' && st?.id === 'radio';
  const isSitting  = c.state === 'acting' && (st?.id === 'sofa' || st?.id === 'table' || st?.id === 'bistro' || st?.id === 'lounger' || st?.id === 'toilet');

  if (c.state === 'dangling') { rot = c.dangleAngle; scaleY = 1.07; scaleX = 0.94; }
  else if (isSleeping) { drawX = st.x - 16; drawY = st.y - 30; rot = Math.PI * 0.48; }
  else if (isBathing)  { drawX = st.x; drawY = st.y - 10; }
  else if (isSwinging) {
    const swAngle = Math.sin(nowSec * 3.4) * 0.28;
    const ropeLen = FLOOR_0_Y - 480 - 28;
    drawX = st.x - Math.sin(swAngle) * ropeLen;
    drawY = 480 + Math.cos(swAngle) * ropeLen + 8;
    rot = swAngle * 0.8;
  } else if (isSitting) { drawY = c.y - 10; }
  else if (isDancing) {
    drawY = c.y - Math.abs(Math.sin(nowSec * 8.5 + c.animPhase)) * 12;
    rot = Math.sin(nowSec * 8.5) * 0.14;
  } else if (c.state === 'walking' || c.state === 'stairs') {
    drawY = c.y - Math.abs(Math.sin(c.animPhase)) * 6;
  }

  ctx.save();
  if (!isSleeping && !isBathing && c.state !== 'dangling') {
    ctx.fillStyle = 'rgba(30, 20, 45, 0.2)';
    ctx.beginPath(); ctx.ellipse(drawX, c.y - 1, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.translate(drawX, drawY);
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);

  drawTocaFigure(ctx, c, {
    walking: c.state === 'walking' || c.state === 'stairs',
    dangling: c.state === 'dangling',
    sleeping: isSleeping,
    dancing: isDancing,
    chatting: c.state === 'chatting',
    bathing: isBathing,
    phase: c.animPhase,
    nowSec,
  });
  ctx.restore();
}

export function drawCharacterPortrait(ctx, char, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h - 18);
  ctx.scale(2.05, 2.05);
  if (char.isPet) drawCatBody(ctx, char, performance.now() / 1000, false);
  else drawTocaFigure(ctx, char, { phase: 0, nowSec: performance.now() / 1000 });
  ctx.restore();
}

function drawTocaFigure(ctx, c, pose) {
  const { skin, hairColor, hairStyle, outfitColor, hat, glasses } = c.look;
  const f = c.facing || 1;
  const legSwing = pose.dangling ? Math.sin(pose.nowSec * 14) * 8 : (pose.walking ? Math.sin(pose.phase) * 7 : 0);
  const armSwing = pose.dancing ? Math.sin(pose.nowSec * 10) * 14 : (pose.dangling ? -14 : (pose.walking ? -legSwing : 0));

  // Legs
  if (!pose.bathing) {
    ctx.strokeStyle = INK; ctx.lineWidth = 8.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, -20); ctx.lineTo(-7 + legSwing, -4);
    ctx.moveTo(7, -20);  ctx.lineTo(7 - legSwing, -4);
    ctx.stroke();
    ctx.fillStyle = outfitColor; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-7 + legSwing, -3, 6.8, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7 - legSwing, -3, 6.8, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Arms (outlined!)
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 11.5;
  ctx.beginPath();
  ctx.moveTo(-15, -36); ctx.lineTo(-22, -24 + armSwing * 0.7);
  ctx.moveTo(15, -36);  ctx.lineTo(22, -24 - armSwing * 0.7);
  ctx.stroke();
  ctx.strokeStyle = skin; ctx.lineWidth = 7.5;
  ctx.stroke();

  // Chunky Toca torso with espresso outline
  ctx.fillStyle = pose.bathing ? skin : outfitColor;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  roundRect(ctx, -16, -46, 32, 30, 13); ctx.fill(); ctx.stroke();
  if (!pose.bathing) {
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath(); ctx.arc(0, -45, 6, 0, Math.PI); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.arc(0, -31, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  // Back hair layer
  ctx.fillStyle = hairColor; ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
  if (hairStyle === 'long') {
    roundRect(ctx, -23, -74, 46, 38, 16); ctx.fill(); ctx.stroke();
  } else if (hairStyle === 'pigtails') {
    ctx.beginPath(); ctx.arc(-25, -63, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(25, -63, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (hairStyle === 'curly') {
    for (let a = 0; a < 7; a++) {
      const ang = Math.PI + (a / 6) * Math.PI;
      ctx.beginPath(); ctx.arc(Math.cos(ang) * 21, -65 + Math.sin(ang) * 18, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (hairStyle === 'bun') {
    ctx.beginPath(); ctx.arc(0, -90, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Big round head with crisp Toca outline
  ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, -65, 21.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Front bangs
  ctx.fillStyle = hairColor;
  if (hairStyle === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-20, -69); ctx.lineTo(-14, -90); ctx.lineTo(-5, -81);
    ctx.lineTo(2, -93); ctx.lineTo(10, -81); ctx.lineTo(18, -88); ctx.lineTo(20, -69);
    ctx.arc(0, -65, 21.5, -0.2, Math.PI + 0.2, true);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -68, 21.5, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(10, -73, 0, -76);
    ctx.quadraticCurveTo(-10, -73, -20, -70);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 115, 150, 0.42)';
  ctx.beginPath(); ctx.ellipse(-11 + f * 2, -58, 4.6, 2.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(11 + f * 2, -58, 4.6, 2.8, 0, 0, Math.PI * 2); ctx.fill();

  // Eyes
  const ex1 = -7 + f * 2, ex2 = 7 + f * 2, ey = -63;
  ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = 2.4;
  if (pose.sleeping || c.isBlinking) {
    ctx.beginPath(); ctx.arc(ex1, ey + 1, 3.5, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex2, ey + 1, 3.5, 0.15, Math.PI - 0.15); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(ex1, ey, 3.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex2, ey, 3.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex1 - 1, ey - 1, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex2 - 1, ey - 1, 1.2, 0, Math.PI * 2); ctx.fill();
  }

  if (glasses) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ex1, ey, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex2, ey, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex1 + 6, ey); ctx.lineTo(ex2 - 6, ey); ctx.stroke();
  }

  // Mouth
  const mx = f * 2, my = -55;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  if (pose.dangling) {
    ctx.fillStyle = '#e85d92'; ctx.beginPath(); ctx.ellipse(mx, my + 1, 3.5, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (pose.chatting || pose.dancing) {
    ctx.fillStyle = '#e85d92'; ctx.beginPath(); ctx.arc(mx, my - 1, 4.5, 0, Math.PI); ctx.fill(); ctx.stroke();
  } else if (pose.sleeping) {
    ctx.beginPath(); ctx.arc(mx, my + 1, 2.2, 0, Math.PI * 2); ctx.stroke();
  } else if (c.mood === 'hungry' || c.mood === 'sleepy') {
    ctx.beginPath(); ctx.moveTo(mx - 4, my + 1); ctx.quadraticCurveTo(mx, my - 1, mx + 4, my + 1); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(mx, my - 2, 4.6, 0.2, Math.PI - 0.2); ctx.stroke();
  }

  drawHat(ctx, hat);
}

function drawHat(ctx, hat) {
  if (!hat || hat === 'none') return;
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 2;
  if (hat === 'bow') {
    ctx.fillStyle = '#ff5e9c';
    ctx.beginPath(); ctx.ellipse(-7, -84, 8, 5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7, -84, 8, 5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(0, -84, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (hat === 'crown') {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(-12, -81); ctx.lineTo(-14, -96); ctx.lineTo(-5, -88);
    ctx.lineTo(0, -98); ctx.lineTo(5, -88); ctx.lineTo(14, -96); ctx.lineTo(12, -81);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (hat === 'beanie') {
    ctx.fillStyle = '#ff7eb6';
    ctx.beginPath(); ctx.arc(0, -77, 18.5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, -96, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (hat === 'catEars') {
    ctx.fillStyle = '#3d2b2e';
    ctx.beginPath(); ctx.moveTo(-15, -79); ctx.lineTo(-10, -96); ctx.lineTo(-3, -82); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(15, -79); ctx.lineTo(10, -96); ctx.lineTo(3, -82); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff9ec4';
    ctx.beginPath(); ctx.moveTo(-12, -82); ctx.lineTo(-10, -91); ctx.lineTo(-6, -83); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -82); ctx.lineTo(10, -91); ctx.lineTo(6, -83); ctx.closePath(); ctx.fill();
  } else if (hat === 'flower') {
    ctx.fillStyle = '#ff85b3';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(13 + Math.cos(a) * 5, -81 + Math.sin(a) * 5, 4.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(13, -81, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawCat(ctx, c, nowSec) {
  const st = c.targetStationId ? STATION_BY_ID[c.targetStationId] : null;
  let drawX = c.x, drawY = c.y;
  if (c.state === 'acting' && st?.seatOffset) {
    drawX = st.x + (st.seatOffset.x || 0);
    drawY = st.y + (st.seatOffset.y || 0);
  } else if (c.state === 'walking' || c.state === 'stairs') {
    drawY = c.y - Math.abs(Math.sin(c.animPhase)) * 4;
  }
  ctx.save();
  if (c.state !== 'dangling') {
    ctx.fillStyle = 'rgba(30, 20, 45, 0.18)';
    ctx.beginPath(); ctx.ellipse(drawX, drawY - 1, 18, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.translate(drawX, drawY);
  if (c.state === 'dangling') ctx.rotate(c.dangleAngle);
  drawCatBody(ctx, c, nowSec, c.state === 'acting' && (st?.id === 'catTree' || st?.id === 'bed'));
  ctx.restore();
}

function drawCatBody(ctx, c, nowSec, sleepy) {
  const f = c.facing || 1;
  const { coat, stripe, nose, collar } = c.look;
  const wag = Math.sin(nowSec * 4.5) * 6;
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-f * 14, -14); ctx.quadraticCurveTo(-f * 26, -24 + wag, -f * 22, -34 + wag); ctx.stroke();
  ctx.strokeStyle = coat; ctx.lineWidth = 6; ctx.stroke();

  ctx.fillStyle = coat; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(0, -14, 17, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = stripe; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-4, -24); ctx.lineTo(-4, -17); ctx.moveTo(3, -24); ctx.lineTo(3, -17); ctx.stroke();

  ctx.fillStyle = collar; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  roundRect(ctx, f * 4 - 9, -22, 18, 5.5, 2.5); ctx.fill(); ctx.stroke();

  const hx = f * 10, hy = -28;
  ctx.fillStyle = coat; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(hx, hy, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 10, hy - 6); ctx.lineTo(hx - 8, hy - 20); ctx.lineTo(hx - 1, hy - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 10, hy - 6); ctx.lineTo(hx + 8, hy - 20); ctx.lineTo(hx + 1, hy - 10); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  if (sleepy || c.isBlinking) {
    ctx.beginPath(); ctx.arc(hx - 4, hy, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx + 4, hy, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(hx - 4, hy - 1, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(hx + 4, hy - 1, 2.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = nose;
  ctx.beginPath(); ctx.arc(hx, hy + 3, 2.3, 0, Math.PI * 2); ctx.fill();
}

function drawProp(ctx, p, nowSec) {
  const def = PROP_BY_KIND[p.kind];
  if (!def) return;
  ctx.save();
  const hover = p.isDragged ? 1.25 : 1.0;
  const lift = p.isDragged ? -7 : 0;

  if (!p.heldBy && !p.isDragged) {
    ctx.fillStyle = 'rgba(30, 20, 45, 0.18)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 8, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.translate(p.x, p.y + lift);
  ctx.scale(hover, hover);

  ctx.fillStyle = p.isDragged ? 'rgba(255, 246, 200, 0.96)' : 'rgba(255, 250, 240, 0.92)';
  ctx.beginPath(); ctx.arc(0, -4, 17.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();

  if (p.kind === 'disco') {
    ctx.fillStyle = `rgba(255, 230, 140, ${0.32 + 0.28 * Math.sin(nowSec * 7)})`;
    ctx.beginPath(); ctx.arc(0, -4, 24, 0, Math.PI * 2); ctx.fill();
  }
  ctx.font = '22px "Apple Color Emoji", "Segoe UI Emoji", Fredoka, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.emoji, 0, -3);
  ctx.restore();
}

function drawLightingOverlay(ctx, state, sky, nowSec) {
  if (sky.nightShade > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(20, 22, 58, ${sky.nightShade})`;
    ctx.fillRect(-500, -300, WORLD_W + 1000, WORLD_H + 600);
    ctx.restore();
  }
  if (state.worldFlags.lampOn) {
    const lamp = STATION_BY_ID.lamp;
    const g = ctx.createRadialGradient(lamp.x + 12, lamp.y - 72, 10, lamp.x + 42, lamp.y - 52, 235);
    g.addColorStop(0, 'rgba(255, 234, 148, 0.45)');
    g.addColorStop(0.6, 'rgba(255, 214, 120, 0.16)');
    g.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lamp.x + 42, lamp.y - 52, 235, 0, Math.PI * 2); ctx.fill();
  }
  // Streetlamps & Mokka Café warm glow at dusk/night!
  if (sky.star > 0.2) {
    for (const lx of [48, 1185, 1982]) {
      const g = ctx.createRadialGradient(lx, FLOOR_0_Y - 128, 6, lx, FLOOR_0_Y - 96, 130);
      g.addColorStop(0, 'rgba(255, 236, 160, 0.48)');
      g.addColorStop(1, 'rgba(255, 236, 160, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx, FLOOR_0_Y - 96, 130, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const p of state.props) {
    if (p.kind === 'lantern') {
      const g = ctx.createRadialGradient(p.x, p.y - 6, 4, p.x, p.y - 6, 95);
      g.addColorStop(0, `rgba(255, 200, 120, ${0.34 + 0.08 * Math.sin(nowSec * 4)})`);
      g.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y - 6, 95, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawBubble(ctx, c, nowSec) {
  const b = c.bubble;
  const alpha = Math.min(1, b.timer * 2.5, (b.maxTimer - b.timer) * 6 + 0.2);
  const bx = c.x + (c.facing || 1) * 18;
  const by = c.y - (c.isPet ? 66 : 114) + Math.sin(nowSec * 4) * 2.5;
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = b.kind === 'heart' ? '#fff0f7' : '#ffffff';
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  if (b.kind === 'thought') {
    ctx.beginPath(); ctx.arc(bx - 10, by + 24, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx - 6, by + 16, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(bx - 6, by + 15); ctx.lineTo(bx - 14, by + 25); ctx.lineTo(bx + 2, by + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  roundRect(ctx, bx - 22, by - 18, 44, 36, 18); ctx.fill(); ctx.stroke();
  ctx.font = '20px "Apple Color Emoji", "Segoe UI Emoji", Fredoka, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b.emoji, bx, by + 1);
  ctx.restore();
}

function drawPlumbob(ctx, c, nowSec) {
  const avg = (c.needs.hunger + c.needs.energy + c.needs.fun + c.needs.hygiene + c.needs.social) / 5;
  const col = avg > 60 ? '#3ee09e' : (avg > 38 ? '#ffd166' : '#ff8599');
  const px = c.x;
  const py = c.y - (c.isPet ? 60 : 112) + Math.sin(nowSec * 4.5) * 4;
  ctx.save();
  ctx.translate(px, py);
  ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(9.5, 0); ctx.lineTo(0, 15); ctx.lineTo(-9.5, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(4, 0); ctx.lineTo(0, 15); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    if (p.kind === 'bubble') {
      ctx.strokeStyle = '#99f0ff'; ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (p.kind === 'heart') {
      ctx.font = `${Math.round(p.size + 4)}px sans-serif`; ctx.fillText('💕', p.x, p.y);
    } else if (p.kind === 'note') {
      ctx.fillStyle = p.color; ctx.font = `700 ${Math.round(p.size + 6)}px Fredoka, sans-serif`; ctx.fillText('♪', p.x, p.y);
    } else if (p.kind === 'zzz') {
      ctx.fillStyle = p.color; ctx.font = `700 ${Math.round(p.size + 4)}px Fredoka, sans-serif`; ctx.fillText('Z', p.x, p.y);
    } else if (p.kind === 'stink') {
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.35, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
