// Mokka Boca Go v3 — Storybook 2.5D Gouache Diorama Renderer
// Combines hand-illustrated 1-point perspective room interiors, bespoke matching Bedroom & Café
// perspective architecture, 3/4 oblique 3D-extruded volumetric furniture with soft floor AO
// shadows, delicate warm sepia ink (#7b5a4a), volumetric sunbeams, and matte paper grain.

import {
  WORLD_W, WORLD_H,
  ROOF_PEAK_Y, ROOF_EAVE_Y, FLOOR_1_TOP, FLOOR_1_Y, FLOOR_0_TOP, FLOOR_0_Y, STREET_Y,
  VILLA_LEFT, VILLA_RIGHT, GARDEN_RIGHT, CAFE_LEFT, CAFE_RIGHT,
  VILLA_STAIR_BOT_X, VILLA_STAIR_TOP_X, CAFE_STAIR_BOT_X, CAFE_STAIR_TOP_X,
  ROOMS, STATIONS, STATION_BY_ID, PROP_BY_KIND,
  WALL_THEME_BY_ID, ROOF_THEME_BY_ID,
  getSkyPalette
} from './world.js';
import { getRoomImage, getPaperGrainPattern } from './assets.js';

const INK = '#7a5948';       // Warm delicate storybook sepia-brown hairline ink
const INK_DEEP = '#5a3f34';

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

export function renderWorld(ctx, state, viewW, viewH, nowSec, camera, dragInfo = null, remotePeers = []) {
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
    for (let i = 0; i < 60; i++) {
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

  // 2. Parallax distant storybook neighbourhood skyline
  ctx.save();
  const parX = (camera.cx - WORLD_W / 2) * vp.scale * 0.22;
  ctx.translate(vp.offsetX + parX, vp.offsetY);
  ctx.scale(vp.scale, vp.scale);
  drawCelestialsAndClouds(ctx, state, sky, nowSec);
  drawDistantNeighbourhood(ctx, sky);
  ctx.restore();

  // 3. Main World Camera Layer
  ctx.save();
  ctx.translate(vp.offsetX, vp.offsetY);
  ctx.scale(vp.scale, vp.scale);

  drawGroundAndStreet(ctx, sky);
  drawGardenBackdrop(ctx, state, sky, nowSec);
  drawVillaStructure(ctx, state, sky, nowSec);
  drawCafeStructure(ctx, state, sky, nowSec);

  // Back layer interactive furniture (3/4 volumetric extruded!)
  for (const st of STATIONS) {
    drawStation3D(ctx, st, state, nowSec);
  }

  if (dragInfo) drawDropHints(ctx, state, dragInfo, nowSec);

  // Characters & Mochi sorted by Y depth
  const charsOrdered = [...state.characters].sort((a, b) => {
    if (dragInfo?.type === 'char' && dragInfo.id === a.id) return 1;
    if (dragInfo?.type === 'char' && dragInfo.id === b.id) return -1;
    return a.y - b.y;
  });
  for (const c of charsOrdered) drawCharacter(ctx, c, state, nowSec);

  // Foreground overlays (plush duvet blanket, bathtub porcelain shell & foam)
  drawStationOverlays(ctx, state, nowSec);

  // Portable props (clean tactile miniature style — no clunky white sticker rings!)
  const propsOrdered = [...state.props].sort((a, b) => (a.isDragged ? 1 : 0) - (b.isDragged ? 1 : 0));
  for (const p of propsOrdered) drawProp(ctx, p, nowSec);

  // Foreground street life
  drawStreetForeground(ctx, state, sky, nowSec);

  // Volumetric lighting: dusk wash, bedroom lamp cone, streetlamp halos, café glow
  drawLightingOverlay(ctx, state, sky, nowSec);

  // Bubbles & Sims plumbob
  for (const c of charsOrdered) {
    if (c.bubble) drawBubble(ctx, c, nowSec);
    if (state.selectedId === c.id) drawPlumbob(ctx, c, nowSec);
  }

  // Live co-op guest cursors (when Margot, Manon, or Dad are in the same house!)
  if (remotePeers && remotePeers.length > 0) {
    drawRemotePeers(ctx, remotePeers, nowSec);
  }

  drawParticles(ctx, state.particles);
  ctx.restore();

  // 4. Subtle matte gouache / construction-paper grain unifying the entire canvas!
  const grain = getPaperGrainPattern(ctx);
  if (grain) {
    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  return vp;
}

// =========================================================================
// SKY, PARALLAX TOWN, STREET & GARDEN
// =========================================================================
function drawCelestialsAndClouds(ctx, state, sky, nowSec) {
  const hour = state.timeHours;
  const isDay = hour >= 6 && hour <= 19;
  const arcT = isDay ? (hour - 6) / 13 : ((hour >= 19 ? hour - 19 : hour + 5) / 11);
  const cx = 180 + arcT * (WORLD_W - 360);
  const cy = 148 - Math.sin(arcT * Math.PI) * 96;

  ctx.save();
  if (isDay) {
    const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 92);
    glow.addColorStop(0, 'rgba(255, 245, 170, 0.96)');
    glow.addColorStop(0.5, 'rgba(255, 224, 125, 0.34)');
    glow.addColorStop(1, 'rgba(255, 224, 125, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe57f';
    ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill();
  } else {
    const mg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 64);
    mg.addColorStop(0, 'rgba(255, 246, 200, 0.45)');
    mg.addColorStop(1, 'rgba(255, 246, 200, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff5cc';
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sky.top;
    ctx.beginPath(); ctx.arc(cx + 10, cy - 6, 22, 0, Math.PI * 2); ctx.fill();
  }

  // Soft gouache clouds
  ctx.fillStyle = sky.star > 0.5 ? 'rgba(180, 192, 240, 0.18)' : 'rgba(255, 252, 246, 0.88)';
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

  // Drifting birds
  ctx.strokeStyle = sky.star > 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(122, 89, 72, 0.5)';
  ctx.lineWidth = 2; ctx.lineCap = 'round';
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

function drawDistantNeighbourhood(ctx, sky) {
  ctx.save();
  // Soft layered hills
  ctx.fillStyle = sky.star > 0.5 ? '#2c4855' : '#a4dfb0';
  ctx.beginPath();
  ctx.moveTo(-400, 740);
  ctx.quadraticCurveTo(240, 520, 760, 645);
  ctx.quadraticCurveTo(1320, 495, 1860, 625);
  ctx.quadraticCurveTo(2220, 560, 2500, 740);
  ctx.lineTo(2500, 960); ctx.lineTo(-400, 960); ctx.closePath(); ctx.fill();

  const cottages = [
    { x: -100, w: 120, h: 150, wall: '#f6e1e4', roof: '#d48d98' },
    { x: 1120, w: 112, h: 168, wall: '#e8effa', roof: '#8ab0d4' },
    { x: 1244, w: 96,  h: 142, wall: '#fbf0db', roof: '#dca579' },
    { x: 1955, w: 126, h: 172, wall: '#ede5f9', roof: '#a592d1' },
    { x: 2092, w: 112, h: 148, wall: '#e4f5ee', roof: '#7ebda6' },
  ];
  for (const h of cottages) {
    const baseY = 738;
    ctx.fillStyle = sky.star > 0.5 ? '#353e66' : h.wall;
    roundRect(ctx, h.x, baseY - h.h, h.w, h.h, 6); ctx.fill();
    ctx.fillStyle = sky.star > 0.5 ? '#262d4e' : h.roof;
    ctx.beginPath();
    ctx.moveTo(h.x - 10, baseY - h.h + 4);
    ctx.lineTo(h.x + h.w / 2, baseY - h.h - 46);
    ctx.lineTo(h.x + h.w + 10, baseY - h.h + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = sky.star > 0.25 ? '#ffe79e' : 'rgba(255,255,255,0.72)';
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        roundRect(ctx, h.x + 22 + c * (h.w - 64), baseY - h.h + 26 + r * 44, 18, 22, 4);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawGroundAndStreet(ctx, sky) {
  // Soft lawn strip
  const grassGrad = ctx.createLinearGradient(0, FLOOR_0_Y - 12, 0, FLOOR_0_Y + 38);
  grassGrad.addColorStop(0, sky.star > 0.5 ? '#366558' : '#96df8a');
  grassGrad.addColorStop(1, sky.star > 0.5 ? '#294e45' : '#71c36c');
  ctx.fillStyle = grassGrad;
  ctx.fillRect(-500, FLOOR_0_Y - 8, WORLD_W + 1000, 56);

  // Cream sandstone pavement with subtle paving joints & 3D kerb lip
  ctx.fillStyle = sky.star > 0.5 ? '#717289' : '#f1e7d7';
  ctx.fillRect(-500, FLOOR_0_Y + 26, WORLD_W + 1000, 44);
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.14)'; ctx.lineWidth = 1.5;
  for (let x = -200; x < WORLD_W + 200; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR_0_Y + 26); ctx.lineTo(x - 10, FLOOR_0_Y + 68); ctx.stroke();
  }
  ctx.fillStyle = sky.star > 0.5 ? '#55566c' : '#d6c8b4';
  ctx.fillRect(-500, FLOOR_0_Y + 66, WORLD_W + 1000, 10);

  // Cobbled European street
  const roadGrad = ctx.createLinearGradient(0, FLOOR_0_Y + 76, 0, WORLD_H + 60);
  roadGrad.addColorStop(0, sky.star > 0.5 ? '#3a3e57' : '#9c9cab');
  roadGrad.addColorStop(1, sky.star > 0.5 ? '#292c40' : '#7f8092');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(-500, FLOOR_0_Y + 76, WORLD_W + 1000, 260);

  ctx.fillStyle = sky.star > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.16)';
  for (let row = 0; row < 3; row++) {
    const cy = FLOOR_0_Y + 86 + row * 24;
    for (let x = -200; x < WORLD_W + 200; x += 58) {
      roundRect(ctx, x + (row % 2) * 28, cy, 42, 13, 5); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255, 246, 205, 0.55)';
  for (let x = -120; x < WORLD_W + 180; x += 110) {
    roundRect(ctx, x, STREET_Y + 34, 58, 7, 3.5); ctx.fill();
  }
}

function drawGardenBackdrop(ctx, state, sky, nowSec) {
  ctx.save();
  // Soft white timber picket fence (delicate hairline ink)
  ctx.fillStyle = '#fffaf2';
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.45)'; ctx.lineWidth = 1.4;
  ctx.fillRect(VILLA_RIGHT, FLOOR_0_Y - 58, GARDEN_RIGHT - VILLA_RIGHT, 9);
  ctx.fillRect(VILLA_RIGHT, FLOOR_0_Y - 26, GARDEN_RIGHT - VILLA_RIGHT, 9);
  for (let x = VILLA_RIGHT + 14; x < GARDEN_RIGHT - 10; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_0_Y + 6); ctx.lineTo(x, FLOOR_0_Y - 68);
    ctx.lineTo(x + 8, FLOOR_0_Y - 82); ctx.lineTo(x + 16, FLOOR_0_Y - 68);
    ctx.lineTo(x + 16, FLOOR_0_Y + 6); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Painterly garden tree with sunlit leaf depth
  ctx.fillStyle = '#a87656'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  roundRect(ctx, 1362, 412, 32, FLOOR_0_Y - 404, 14); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.strokeStyle = '#a87656';
  ctx.beginPath(); ctx.moveTo(1374, 480); ctx.quadraticCurveTo(1332, 472, 1288, 486); ctx.stroke();

  const leafShadow = sky.star > 0.5 ? '#265949' : '#4ca666';
  const leafMid    = sky.star > 0.5 ? '#316f5c' : '#65c47b';
  const leafHi     = sky.star > 0.5 ? '#438c74' : '#8ae096';
  ctx.fillStyle = leafShadow;
  [[1378, 404, 64], [1316, 430, 52], [1406, 438, 44], [1274, 450, 36]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = leafMid;
  [[1376, 394, 58], [1314, 420, 46], [1402, 430, 38], [1276, 442, 30]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = leafHi;
  [[1362, 380, 34], [1304, 408, 26]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });

  // Fairy lights draped across courtyard
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.45)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(VILLA_RIGHT + 4, 494); ctx.quadraticCurveTo(1245, 548, CAFE_LEFT - 4, 494); ctx.stroke();
  const bulbCols = ['#ffd166', '#ff85b3', '#7ce2c3', '#89c8ff', '#fff0a6'];
  for (let i = 1; i <= 8; i++) {
    const t = i / 9;
    const bx = (1 - t) * (1 - t) * (VILLA_RIGHT + 4) + 2 * (1 - t) * t * 1245 + t * t * (CAFE_LEFT - 4);
    const by = (1 - t) * (1 - t) * 494 + 2 * (1 - t) * t * 548 + t * t * 494;
    const glow = 0.72 + 0.28 * Math.sin(nowSec * 3.2 + i);
    ctx.fillStyle = bulbCols[i % bulbCols.length];
    ctx.globalAlpha = glow;
    ctx.beginPath(); ctx.arc(bx, by + 5, 5.5, 0, Math.PI * 2); ctx.fill();
    if (sky.star > 0.2) {
      ctx.globalAlpha = glow * 0.36;
      ctx.beginPath(); ctx.arc(bx, by + 5, 16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// =========================================================================
// 1-POINT PERSPECTIVE STORYBOOK ROOM INTERIORS (GENERATED + BESPOKE)
// =========================================================================
function drawRoomBackdrop(ctx, room, state, sky, nowSec) {
  const x1 = room.x1, y1 = room.y1, w = room.x2 - room.x1, h = room.y2 - room.y1;
  const customId = state.worldFlags.roomThemes?.[room.id];
  const img = getRoomImage(room.id);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x1, y1, w, h);
  ctx.clip();

  if (img) {
    // Draw hand-illustrated 1-point perspective gouache plate edge-to-edge!
    ctx.drawImage(img, x1, y1, w, h);
  } else if (room.id === 'bedroom') {
    drawBespokeBedroom1Point(ctx, x1, y1, w, h, state, sky, nowSec);
  } else if (room.id === 'cafe') {
    drawBespokeCafe1Point(ctx, x1, y1, w, h, state, sky, nowSec);
  } else {
    // Hallway / Stairwell landing in matching 1-point warm cream architecture
    drawStairwellBackdrop(ctx, x1, y1, w, h);
  }

  // If the user repainted this room to a non-default wallpaper theme, apply a soft glaze over the walls!
  const defaults = { bedroom: 'strawberry', bath: 'mint', kitchen: 'butter', living: 'peach', cafe: 'butter' };
  if (customId && customId !== defaults[room.id]) {
    const theme = WALL_THEME_BY_ID[customId];
    if (theme) {
      const wallH = h * 0.72;
      if (customId === 'starry') {
        ctx.fillStyle = 'rgba(32, 36, 86, 0.56)';
        ctx.fillRect(x1, y1, w, wallH);
        ctx.fillStyle = 'rgba(255, 232, 145, 0.85)';
        for (let i = 0; i < 18; i++) {
          const sx = x1 + 26 + ((i * 73) % Math.max(40, w - 52));
          const sy = y1 + 26 + ((i * 41) % Math.max(40, wallH - 52));
          ctx.beginPath(); ctx.arc(sx, sy, 2 + (i % 2) * 1.1, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = theme.stripe;
        ctx.fillRect(x1, y1, w, wallH);
        ctx.restore();
      }
    }
  }

  // Soft interior shadow vignette along top ceiling lip & corners for 3D depth
  const ceilShadow = ctx.createLinearGradient(0, y1, 0, y1 + 26);
  ceilShadow.addColorStop(0, 'rgba(72, 46, 36, 0.16)');
  ceilShadow.addColorStop(1, 'rgba(72, 46, 36, 0)');
  ctx.fillStyle = ceilShadow;
  ctx.fillRect(x1, y1, w, 26);

  // Subtle room pill tag
  if (room.id !== 'stairs0' && room.id !== 'stairs1') {
    const ly = y1 + (room.floor === 1 ? 26 : 10);
    ctx.fillStyle = 'rgba(255, 250, 242, 0.72)';
    roundRect(ctx, x1 + 12, ly, 92, 21, 10.5); ctx.fill();
    ctx.fillStyle = '#6c4d41';
    ctx.font = '600 11.5px Fredoka, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(room.name, x1 + 58, ly + 14.5);
  }

  ctx.restore();
}

// Bespoke 1-Point Perspective Storybook Bedroom (matches bath/kitchen/living plates!)
function drawBespokeBedroom1Point(ctx, x, y, w, h, state, sky, nowSec) {
  const insetX = w * 0.11;
  const ceilY = y + h * 0.055;
  const floorY = y + h * 0.72;
  const wainscotY = y + h * 0.50;

  // Ceiling + Back Wall + Left/Right Perspective Side Walls
  ctx.fillStyle = '#fff5f2'; ctx.fillRect(x, y, w, h);
  // Back wall blush-pink gouache wash
  const bwGrad = ctx.createLinearGradient(0, ceilY, 0, floorY);
  bwGrad.addColorStop(0, '#ffeef3'); bwGrad.addColorStop(1, '#fce0e9');
  ctx.fillStyle = bwGrad;
  ctx.fillRect(x + insetX, ceilY, w - insetX * 2, floorY - ceilY);

  // Left & Right perspective walls (slightly warmer shaded)
  ctx.fillStyle = '#f5d7e0';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + insetX, ceilY); ctx.lineTo(x + insetX, floorY); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w - insetX, ceilY); ctx.lineTo(x + w - insetX, floorY); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();

  // Cream wainscoting panels on back & side walls
  ctx.fillStyle = '#fff4e8';
  ctx.fillRect(x + insetX, wainscotY, w - insetX * 2, floorY - wainscotY);
  ctx.fillStyle = '#f3e3d2';
  ctx.beginPath(); ctx.moveTo(x, wainscotY + 14); ctx.lineTo(x + insetX, wainscotY); ctx.lineTo(x + insetX, floorY); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w, wainscotY + 14); ctx.lineTo(x + w - insetX, wainscotY); ctx.lineTo(x + w - insetX, floorY); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();

  // Moulding rails & recessed wainscot boxes
  ctx.strokeStyle = 'rgba(138, 102, 86, 0.45)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + insetX, wainscotY); ctx.lineTo(x + w - insetX, wainscotY);
  ctx.moveTo(x, wainscotY + 14); ctx.lineTo(x + insetX, wainscotY);
  ctx.moveTo(x + w, wainscotY + 14); ctx.lineTo(x + w - insetX, wainscotY);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const px = x + insetX + 18 + i * ((w - insetX * 2 - 36) / 4);
    const pw = (w - insetX * 2 - 36) / 4 - 12;
    roundRect(ctx, px, wainscotY + 10, pw, floorY - wainscotY - 22, 3);
    ctx.stroke();
  }

  // Deep 1-point perspective honey-oak wood plank floor!
  const flGrad = ctx.createLinearGradient(0, floorY, 0, y + h);
  flGrad.addColorStop(0, '#e3bc91'); flGrad.addColorStop(1, '#f0cfa6');
  ctx.fillStyle = flGrad;
  ctx.beginPath(); ctx.moveTo(x + insetX, floorY); ctx.lineTo(x + w - insetX, floorY); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();

  // Receding perspective floorboards
  ctx.strokeStyle = 'rgba(138, 102, 86, 0.28)'; ctx.lineWidth = 1.2;
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    const tx = x + insetX + (w - insetX * 2) * t;
    const bx = x + w * t;
    ctx.beginPath(); ctx.moveTo(tx, floorY); ctx.lineTo(bx, y + h); ctx.stroke();
  }
  for (let r = 1; r <= 3; r++) {
    const ry = floorY + (y + h - floorY) * (r / 4);
    ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + w, ry); ctx.stroke();
  }

  // Plush round woven cream-and-coral rug in perspective on floor!
  ctx.save();
  ctx.fillStyle = '#fff3e2'; ctx.strokeStyle = '#e89ba8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x + w * 0.5, floorY + (y + h - floorY) * 0.52, w * 0.27, (y + h - floorY) * 0.32, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x + w * 0.5, floorY + (y + h - floorY) * 0.52, w * 0.21, (y + h - floorY) * 0.24, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Corner & ceiling structural sepia hairlines
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.45)'; ctx.lineWidth = 1.4;
  ctx.strokeRect(x + insetX, ceilY, w - insetX * 2, floorY - ceilY);
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + insetX, ceilY);
  ctx.moveTo(x + w, y); ctx.lineTo(x + w - insetX, ceilY);
  ctx.moveTo(x, y + h); ctx.lineTo(x + insetX, floorY);
  ctx.moveTo(x + w, y + h); ctx.lineTo(x + w - insetX, floorY);
  ctx.stroke();

  // Arched Sunlit Window with draped curtains + diagonal golden sunbeam onto floor!
  const wx = x + w * 0.46, wy = y + h * 0.16, ww = 86, wh = 86;
  drawStorybookWindow(ctx, wx, wy, ww, wh, sky, state.worldFlags.curtainsClosed, '#f59ab0');

  if (!state.worldFlags.curtainsClosed && sky.star < 0.4) {
    ctx.save();
    const beam = ctx.createLinearGradient(wx, wy + 20, wx + 80, y + h);
    beam.addColorStop(0, 'rgba(255, 245, 195, 0.30)');
    beam.addColorStop(1, 'rgba(255, 245, 195, 0.02)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(wx - 34, wy + wh); ctx.lineTo(wx + 34, wy + wh);
    ctx.lineTo(wx + 120, y + h); ctx.lineTo(wx + 12, y + h);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Paper star garland & fairy string across upper wall
  ctx.strokeStyle = 'rgba(138, 102, 86, 0.45)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(x + insetX + 8, ceilY + 20); ctx.quadraticCurveTo(x + w * 0.5, ceilY + 46, x + w - insetX - 8, ceilY + 20); ctx.stroke();
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const gx = x + insetX + 8 + (w - insetX * 2 - 16) * t;
    const gy = ceilY + 20 + Math.sin(t * Math.PI) * 14;
    ctx.fillStyle = i % 2 === 0 ? '#ffd166' : '#ff9ec4';
    ctx.beginPath(); ctx.arc(gx, gy + 5, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  // Floating wall shelf + tiny potted plant + framed art on left & right walls!
  ctx.fillStyle = '#d9aa7d'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  roundRect(ctx, x + insetX + 14, y + h * 0.34, 72, 7, 3); ctx.fill(); ctx.stroke();
  // Little books & plant pot on shelf
  ctx.fillStyle = '#7ce2c3'; roundRect(ctx, x + insetX + 20, y + h * 0.34 - 18, 9, 18, 2); ctx.fill();
  ctx.fillStyle = '#ffd166'; roundRect(ctx, x + insetX + 30, y + h * 0.34 - 15, 8, 15, 2); ctx.fill();
  ctx.fillStyle = '#e08e6d'; roundRect(ctx, x + insetX + 54, y + h * 0.34 - 14, 16, 14, 4); ctx.fill();
  ctx.fillStyle = '#6ec27e'; ctx.beginPath(); ctx.arc(x + insetX + 62, y + h * 0.34 - 18, 9, 0, Math.PI * 2); ctx.fill();

  drawFramedPrint(ctx, x + w - insetX - 72, y + h * 0.22, 42, 48, '#f4ecff', '🌙');
}

// Bespoke 1-Point Perspective Mokka Café Interior!
function drawBespokeCafe1Point(ctx, x, y, w, h, state, sky, nowSec) {
  const insetX = w * 0.10;
  const ceilY = y + h * 0.05;
  const floorY = y + h * 0.72;
  const wainscotY = y + h * 0.48;

  ctx.fillStyle = '#fff5e6'; ctx.fillRect(x, y, w, h);
  const bwGrad = ctx.createLinearGradient(0, ceilY, 0, floorY);
  bwGrad.addColorStop(0, '#fff4e0'); bwGrad.addColorStop(1, '#fce5c8');
  ctx.fillStyle = bwGrad;
  ctx.fillRect(x + insetX, ceilY, w - insetX * 2, floorY - ceilY);

  // Shaded side walls
  ctx.fillStyle = '#f2d9ba';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + insetX, ceilY); ctx.lineTo(x + insetX, floorY); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w - insetX, ceilY); ctx.lineTo(x + w - insetX, floorY); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();

  // Warm terracotta subway tiles along lower café wall
  ctx.fillStyle = '#f7e5d2';
  ctx.fillRect(x + insetX, wainscotY, w - insetX * 2, floorY - wainscotY);
  ctx.strokeStyle = 'rgba(165, 118, 90, 0.22)'; ctx.lineWidth = 1;
  for (let ty = wainscotY; ty < floorY; ty += 14) {
    ctx.beginPath(); ctx.moveTo(x + insetX, ty); ctx.lineTo(x + w - insetX, ty); ctx.stroke();
    const off = ((ty - wainscotY) / 14) % 2 === 0 ? 0 : 14;
    for (let tx = x + insetX + off; tx < x + w - insetX; tx += 28) {
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, Math.min(floorY, ty + 14)); ctx.stroke();
    }
  }

  // Deep 1-point perspective warm herringbone timber café floor!
  const flGrad = ctx.createLinearGradient(0, floorY, 0, y + h);
  flGrad.addColorStop(0, '#d2a173'); flGrad.addColorStop(1, '#e4ba8f');
  ctx.fillStyle = flGrad;
  ctx.beginPath(); ctx.moveTo(x + insetX, floorY); ctx.lineTo(x + w - insetX, floorY); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(112, 76, 52, 0.25)'; ctx.lineWidth = 1.2;
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    ctx.beginPath(); ctx.moveTo(x + insetX + (w - insetX * 2) * t, floorY); ctx.lineTo(x + w * t, y + h); ctx.stroke();
  }
  for (let r = 1; r <= 3; r++) {
    const ry = floorY + (y + h - floorY) * (r / 4);
    ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + w, ry); ctx.stroke();
  }

  // Structural hairline room corners
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.45)'; ctx.lineWidth = 1.4;
  ctx.strokeRect(x + insetX, ceilY, w - insetX * 2, floorY - ceilY);
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + insetX, ceilY);
  ctx.moveTo(x + w, y); ctx.lineTo(x + w - insetX, ceilY);
  ctx.moveTo(x, y + h); ctx.lineTo(x + insetX, floorY);
  ctx.moveTo(x + w, y + h); ctx.lineTo(x + w - insetX, floorY);
  ctx.stroke();

  // Warm bakery floating shelves loaded with jars & mugs on left
  ctx.fillStyle = '#c89464'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  roundRect(ctx, x + insetX + 16, y + h * 0.28, 108, 7, 3); ctx.fill(); ctx.stroke();
  ctx.font = '16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🥖 🫙 ☕ 🫖', x + insetX + 70, y + h * 0.28 - 6);

  // Dark sage framed Café Chalkboard Menu
  ctx.fillStyle = '#384b44';
  roundRect(ctx, x + insetX + 142, y + h * 0.16, 106, 68, 8); ctx.fill();
  ctx.strokeStyle = '#c89464'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#fff8e7'; ctx.font = '700 11.5px Fredoka, sans-serif';
  ctx.fillText('☕ MOKKA CAFÉ', x + insetX + 195, y + h * 0.16 + 20);
  ctx.fillStyle = '#ffd166'; ctx.font = '500 10.5px Fredoka, sans-serif';
  ctx.fillText('Latte · Cupcake', x + insetX + 195, y + h * 0.16 + 38);
  ctx.fillText('Boba · Croissant', x + insetX + 195, y + h * 0.16 + 53);

  // Sunny arched café window
  drawStorybookWindow(ctx, x + w * 0.72, y + h * 0.16, 94, 86, sky, false, '#7ce2c3');

  // Three glowing warm amber Edison globe pendant lamps!
  for (let i = 0; i < 3; i++) {
    const px = x + insetX + 72 + i * 145;
    ctx.strokeStyle = '#7a5948'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + 36); ctx.stroke();
    const g = ctx.createRadialGradient(px, y + 42, 3, px, y + 42, 32);
    g.addColorStop(0, 'rgba(255, 232, 150, 0.72)');
    g.addColorStop(1, 'rgba(255, 232, 150, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px, y + 42, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff1b8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(px, y + 42, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

function drawStairwellBackdrop(ctx, x, y, w, h) {
  const floorY = y + h * 0.72;
  ctx.fillStyle = '#fdf4e4'; ctx.fillRect(x, y, w, floorY - y);
  ctx.fillStyle = '#f5e7ce';
  for (let sx = x + 8; sx < x + w; sx += 24) ctx.fillRect(sx, y, 10, floorY - y);
  ctx.fillStyle = '#dfb585'; ctx.fillRect(x, floorY, w, y + h - floorY);
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.25)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x + w, floorY); ctx.stroke();
}

function drawStorybookWindow(ctx, x, y, w, h, sky, closed, curtainColor) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, sky.top); g.addColorStop(1, sky.bot);
  ctx.fillStyle = g;
  roundRect(ctx, x - w / 2, y, w, h, 36); ctx.fill();
  // Cute bushes visible outside
  ctx.fillStyle = sky.star > 0.5 ? '#2d574c' : '#a8dfa0';
  ctx.beginPath(); ctx.arc(x - 16, y + h - 8, 18, 0, Math.PI * 2); ctx.arc(x + 14, y + h - 4, 20, 0, Math.PI * 2); ctx.fill();

  // Mullions
  ctx.strokeStyle = '#fff9ee'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x, y + h - 2); ctx.moveTo(x - w / 2 + 2, y + h * 0.52); ctx.lineTo(x + w / 2 - 2, y + h * 0.52); ctx.stroke();
  ctx.strokeStyle = '#d4a679'; ctx.lineWidth = 5;
  roundRect(ctx, x - w / 2, y, w, h, 36); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
  roundRect(ctx, x - w / 2 - 2, y - 2, w + 4, h + 4, 38); ctx.stroke();

  // Soft linen curtains
  ctx.fillStyle = curtainColor; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  const cw = closed ? w / 2 - 1 : 17;
  roundRect(ctx, x - w / 2 - 3, y - 2, cw, h + 6, 7); ctx.fill(); ctx.stroke();
  roundRect(ctx, x + w / 2 - cw + 3, y - 2, cw, h + 6, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawFramedPrint(ctx, x, y, w, h, bg, emoji) {
  ctx.save();
  ctx.fillStyle = bg; ctx.strokeStyle = '#c89b6e'; ctx.lineWidth = 3.5;
  roundRect(ctx, x, y, w, h, 5); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1;
  roundRect(ctx, x - 1.5, y - 1.5, w + 3, h + 3, 6); ctx.stroke();
  ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(emoji, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

// =========================================================================
// 2.5D VILLA & MOKKA CAFÉ ARCHITECTURAL SHELLS
// =========================================================================
function drawVillaStructure(ctx, state, sky, nowSec) {
  const roofTheme = ROOF_THEME_BY_ID[state.worldFlags.roofTheme] || ROOF_THEME_BY_ID.coral;

  // Soft ground contact shadow under Villa
  ctx.fillStyle = 'rgba(42, 28, 22, 0.22)';
  roundRect(ctx, VILLA_LEFT - 26, FLOOR_0_Y + 8, VILLA_RIGHT - VILLA_LEFT + 44, 22, 11); ctx.fill();

  // Extruded 3D left stucco side wall
  ctx.fillStyle = '#e7d5be'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VILLA_LEFT - 14, FLOOR_1_TOP - 4); ctx.lineTo(VILLA_LEFT - 34, FLOOR_1_TOP + 10);
  ctx.lineTo(VILLA_LEFT - 34, FLOOR_0_Y + 12);  ctx.lineTo(VILLA_LEFT - 14, FLOOR_0_Y + 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Chimney + curling soft smoke
  ctx.fillStyle = '#cb7262';
  roundRect(ctx, 182, 102, 48, 86, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e89987';
  roundRect(ctx, 174, 98, 64, 15, 5); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const phase = (nowSec * 0.42 + i * 0.33) % 1;
    ctx.fillStyle = `rgba(255,255,255,${(1 - phase) * 0.52})`;
    ctx.beginPath();
    ctx.arc(206 + Math.sin(phase * 5 + i) * 14, 88 - phase * 48, 8 + phase * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cream cutaway timber shell
  ctx.fillStyle = '#fff8ec';
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, VILLA_RIGHT - VILLA_LEFT + 28, FLOOR_0_Y - FLOOR_1_TOP + 26, 16);
  ctx.fill();

  // Render all 1-point perspective Villa rooms!
  for (const room of ROOMS) {
    if (room.building === 'villa') drawRoomBackdrop(ctx, room, state, sky, nowSec);
  }

  // Thick structural cutaway floor beam
  ctx.fillStyle = '#ead9c2';
  ctx.fillRect(VILLA_LEFT - 12, FLOOR_1_Y + 4, 536 - VILLA_LEFT + 12, 20);
  ctx.fillRect(642, FLOOR_1_Y + 4, VILLA_RIGHT - 642 + 12, 20);
  ctx.fillStyle = '#ccb699';
  ctx.fillRect(VILLA_LEFT - 12, FLOOR_1_Y + 20, 536 - VILLA_LEFT + 12, 4);
  ctx.fillRect(642, FLOOR_1_Y + 20, VILLA_RIGHT - 642 + 12, 4);

  // Subtle vertical room partition beams
  ctx.fillStyle = '#ead8c0';
  ctx.fillRect(531, FLOOR_1_TOP, 8, FLOOR_0_Y - FLOOR_1_TOP + 12);
  ctx.fillRect(637, FLOOR_1_TOP, 8, FLOOR_0_Y - FLOOR_1_TOP + 12);

  // Central wooden staircase
  drawStaircase(ctx, VILLA_STAIR_BOT_X, FLOOR_0_Y, VILLA_STAIR_TOP_X, FLOOR_1_Y);

  // Outer warm sepia architectural frame
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, VILLA_RIGHT - VILLA_LEFT + 28, FLOOR_0_Y - FLOOR_1_TOP + 26, 16);
  ctx.stroke();

  // Scalloped Pitched Roof with subtle shading gradient
  ctx.save();
  const rGrad = ctx.createLinearGradient(0, ROOF_PEAK_Y, 0, ROOF_EAVE_Y + 8);
  rGrad.addColorStop(0, roofTheme.main); rGrad.addColorStop(1, roofTheme.shade);
  ctx.beginPath();
  ctx.moveTo(VILLA_LEFT - 48, ROOF_EAVE_Y + 4);
  ctx.lineTo((VILLA_LEFT + VILLA_RIGHT) / 2, ROOF_PEAK_Y);
  ctx.lineTo(VILLA_RIGHT + 48, ROOF_EAVE_Y + 4);
  ctx.closePath();
  ctx.fillStyle = rGrad; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();

  ctx.fillStyle = roofTheme.shade;
  for (let x = VILLA_LEFT - 32; x < VILLA_RIGHT + 24; x += 40) {
    ctx.beginPath(); ctx.arc(x + 20, ROOF_EAVE_Y + 2, 20, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(90, 63, 52, 0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
  }

  // Attic heart window
  const midX = (VILLA_LEFT + VILLA_RIGHT) / 2;
  ctx.fillStyle = '#fff9ee';
  ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 66, 28, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = sky.star > 0.5 ? '#ffe79e' : '#c6ebff';
  ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 66, 21, 0, Math.PI * 2); ctx.fill();
  ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('💛', midX, ROOF_PEAK_Y + 67);
  ctx.restore();
}

function drawCafeStructure(ctx, state, sky, nowSec) {
  ctx.save();
  ctx.fillStyle = 'rgba(42, 28, 22, 0.22)';
  roundRect(ctx, CAFE_LEFT - 10, FLOOR_0_Y + 8, CAFE_RIGHT - CAFE_LEFT + 38, 22, 11); ctx.fill();

  // Extruded right side wall
  ctx.fillStyle = '#e5cdb2'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CAFE_RIGHT + 12, FLOOR_0_TOP - 8); ctx.lineTo(CAFE_RIGHT + 32, FLOOR_0_TOP + 8);
  ctx.lineTo(CAFE_RIGHT + 32, FLOOR_0_Y + 12);  ctx.lineTo(CAFE_RIGHT + 12, FLOOR_0_Y + 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#fff7ea';
  roundRect(ctx, CAFE_LEFT - 12, FLOOR_0_TOP - 10, CAFE_RIGHT - CAFE_LEFT + 24, FLOOR_0_Y - FLOOR_0_TOP + 30, 14);
  ctx.fill();

  const cafeRoom = ROOMS.find(r => r.id === 'cafe');
  drawRoomBackdrop(ctx, cafeRoom, state, sky, nowSec);

  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  roundRect(ctx, CAFE_LEFT - 12, FLOOR_0_TOP - 10, CAFE_RIGHT - CAFE_LEFT + 24, FLOOR_0_Y - FLOOR_0_TOP + 30, 14);
  ctx.stroke();

  drawStaircase(ctx, CAFE_STAIR_BOT_X, FLOOR_0_Y, CAFE_STAIR_TOP_X, FLOOR_1_Y);

  // Upstairs Sky Terrace Deck
  ctx.fillStyle = '#d9ab80'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  roundRect(ctx, CAFE_LEFT - 16, FLOOR_1_Y - 12, CAFE_RIGHT - CAFE_LEFT + 32, 24, 8);
  ctx.fill(); ctx.stroke();

  // Striped Café Awning with cast shadow underneath!
  ctx.fillStyle = 'rgba(62, 38, 28, 0.14)';
  ctx.fillRect(CAFE_LEFT - 8, FLOOR_1_Y + 34, CAFE_RIGHT - CAFE_LEFT + 16, 18);
  const stripes = 11;
  const sw = (CAFE_RIGHT - CAFE_LEFT + 24) / stripes;
  for (let i = 0; i < stripes; i++) {
    const sx = CAFE_LEFT - 12 + i * sw;
    ctx.fillStyle = i % 2 === 0 ? '#f07c6e' : '#fff8ec';
    ctx.beginPath();
    ctx.moveTo(sx, FLOOR_1_Y + 10); ctx.lineTo(sx + sw, FLOOR_1_Y + 10);
    ctx.lineTo(sx + sw, FLOOR_1_Y + 36); ctx.arc(sx + sw / 2, FLOOR_1_Y + 36, sw / 2, 0, Math.PI);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(122, 89, 72, 0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
  }

  // Timber Pergola & Balustrade
  ctx.fillStyle = '#bd895c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  roundRect(ctx, CAFE_LEFT + 4, FLOOR_1_Y - 154, 14, 146, 5); ctx.fill(); ctx.stroke();
  roundRect(ctx, CAFE_RIGHT - 18, FLOOR_1_Y - 154, 14, 146, 5); ctx.fill(); ctx.stroke();
  roundRect(ctx, CAFE_LEFT - 10, FLOOR_1_Y - 164, CAFE_RIGHT - CAFE_LEFT + 20, 16, 6); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#a6744c'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(CAFE_LEFT + 12, FLOOR_1_Y - 46); ctx.lineTo(CAFE_RIGHT - 12, FLOOR_1_Y - 46); ctx.stroke();
  for (let x = CAFE_LEFT + 32; x < CAFE_RIGHT - 20; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR_1_Y - 46); ctx.lineTo(x, FLOOR_1_Y - 12); ctx.stroke();
  }

  // Rooftop Wooden Café Signboard
  ctx.fillStyle = '#47332e';
  roundRect(ctx, CAFE_LEFT + 130, FLOOR_1_Y - 196, 224, 38, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff5d6';
  ctx.font = '700 18px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('☕  MOKKA CAFÉ  🥐', CAFE_LEFT + 242, FLOOR_1_Y - 177);
  ctx.restore();
}

function drawStaircase(ctx, botX, botY, topX, topY) {
  const steps = 11;
  ctx.save();
  ctx.strokeStyle = '#ba8858'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(botX - 20, botY - 4); ctx.lineTo(topX - 18, topY + 6);
  ctx.moveTo(botX + 20, botY - 4); ctx.lineTo(topX + 18, topY + 6);
  ctx.stroke();

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sx = botX + (topX - botX) * t;
    const sy = botY - (botY - topY) * t;
    ctx.fillStyle = '#f0c492';
    roundRect(ctx, sx - 25, sy - 6, 50, 10, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(122, 89, 72, 0.55)'; ctx.lineWidth = 1.3; ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// 3/4 OBLIQUE VOLUMETRIC 3D FURNITURE (TOP + FRONT + SIDE + SOFT AO SHADOW!)
// =========================================================================
function drawBox3D(ctx, x, y, w, h, d, topCol, frontCol, sideCol, r = 8) {
  // Draws a warm rounded 3/4 oblique 3D block:
  // (x, y) is bottom-left front corner; extends right by w, up by h, back-right by (d, -d*0.65)
  const dx = d * 0.65, dy = -d * 0.52;
  ctx.save();
  // Soft floor contact shadow
  ctx.fillStyle = 'rgba(72, 48, 36, 0.16)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.52 + dx * 0.3, y + 3, w * 0.56, 7 + d * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(122, 89, 72, 0.58)';
  ctx.lineWidth = 1.4;

  // Top face
  ctx.fillStyle = topCol;
  ctx.beginPath();
  ctx.moveTo(x + r * 0.4, y - h);
  ctx.lineTo(x + dx + r * 0.4, y - h + dy);
  ctx.lineTo(x + w + dx - r * 0.4, y - h + dy);
  ctx.lineTo(x + w - r * 0.4, y - h);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Right side face
  ctx.fillStyle = sideCol;
  ctx.beginPath();
  ctx.moveTo(x + w, y - h + r * 0.3);
  ctx.lineTo(x + w + dx, y - h + dy + r * 0.3);
  ctx.lineTo(x + w + dx, y + dy);
  ctx.lineTo(x + w, y);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Front face with subtle soft vertical gouache gradient
  ctx.fillStyle = frontCol;
  roundRect(ctx, x, y - h, w, h, r); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawSoftShadow(ctx, x, y, rx, ry) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, rx * 0.2, x, y, rx);
  g.addColorStop(0, 'rgba(72, 48, 36, 0.22)');
  g.addColorStop(1, 'rgba(72, 48, 36, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawStation3D(ctx, st, state, nowSec) {
  ctx.save();
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.62)';
  ctx.lineWidth = 1.5;
  const x = st.x, y = st.y;

  switch (st.id) {
    case 'bed': {
      drawSoftShadow(ctx, x + 4, y + 2, 92, 13);
      // 3/4 Headboard & wooden bed base
      drawBox3D(ctx, x - 82, y - 4, 22, 78, 16, '#dfb389', '#c9986d', '#ad7e55', 6);
      drawBox3D(ctx, x - 72, y - 4, 146, 22, 24, '#e6be96', '#d6a67a', '#b8885e', 6);
      // Plush 3/4 mattress top + front
      drawBox3D(ctx, x - 68, y - 20, 138, 22, 22, '#fff9fc', '#f7eaf0', '#e5d4dc', 9);
      // Fluffy plump pillows with highlight
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x - 64, y - 58, 42, 24, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe0ee';
      roundRect(ctx, x - 52, y - 54, 34, 18, 9); ctx.fill(); ctx.stroke();
      break;
    }
    case 'lamp': {
      drawSoftShadow(ctx, x, y + 2, 18, 5);
      // Cute mid-century mushroom/fabric lamp
      ctx.fillStyle = '#d9aa7d';
      roundRect(ctx, x - 14, y - 10, 28, 10, 5); ctx.fill(); ctx.stroke();
      ctx.fillRect(x - 3, y - 68, 6, 58);
      const sg = ctx.createLinearGradient(x - 20, y - 92, x + 20, y - 62);
      sg.addColorStop(0, state.worldFlags.lampOn ? '#fff7c2' : '#ffe3ec');
      sg.addColorStop(1, state.worldFlags.lampOn ? '#ffe17d' : '#f7bfd2');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(x - 23, y - 62); ctx.lineTo(x - 14, y - 94);
      ctx.lineTo(x + 14, y - 94); ctx.lineTo(x + 23, y - 62);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'wardrobe': {
      drawBox3D(ctx, x - 38, y - 2, 76, 128, 18, '#ffe6f0', '#f9cedf', '#e0afc2', 11);
      if (state.worldFlags.wardrobeOpen) {
        ctx.fillStyle = '#6c4f5d';
        roundRect(ctx, x - 30, y - 120, 60, 108, 7); ctx.fill();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(x - 26, y - 106); ctx.lineTo(x + 26, y - 106); ctx.stroke();
        ['#ff85b3', '#7ce2c3', '#ffd166', '#89c8ff'].forEach((col, i) => {
          ctx.fillStyle = col;
          roundRect(ctx, x - 23 + i * 12, y - 102, 10, 34, 4); ctx.fill();
        });
        ctx.font = '17px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('👑 🎀', x, y - 32);
      } else {
        const mg = ctx.createLinearGradient(x - 18, y - 110, x + 18, y - 34);
        mg.addColorStop(0, '#eefaff'); mg.addColorStop(1, '#cdecf7');
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.ellipse(x, y - 72, 21, 39, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ebc05b'; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x - 8, y - 92); ctx.lineTo(x - 2, y - 74); ctx.stroke();
      }
      break;
    }
    case 'bookshelf': {
      drawBox3D(ctx, x - 34, y - 2, 68, 120, 16, '#e6be94', '#d6a678', '#b8885c', 9);
      for (let row = 0; row < 3; row++) {
        const ry = y - 112 + row * 34;
        ctx.fillStyle = '#996a44';
        roundRect(ctx, x - 27, ry, 54, 26, 4); ctx.fill();
        const cols = ['#ff85b3', '#7ce2c3', '#ffd166', '#89c8ff', '#b392ff'];
        for (let b = 0; b < 5; b++) {
          ctx.fillStyle = cols[(row * 2 + b) % cols.length];
          roundRect(ctx, x - 23 + b * 10, ry + 5, 8.5, 20, 2); ctx.fill();
        }
      }
      break;
    }
    case 'easel': {
      drawSoftShadow(ctx, x, y + 2, 34, 7);
      ctx.strokeStyle = '#b48054'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 24, y - 2); ctx.lineTo(x, y - 124);
      ctx.moveTo(x + 24, y - 2); ctx.lineTo(x, y - 124);
      ctx.moveTo(x + 8, y - 8);  ctx.lineTo(x, y - 118); // 3rd back leg for 3D!
      ctx.stroke();
      const cx = x - 29, cy = y - 112, cw = 58, ch = 62;
      ctx.fillStyle = '#fffdf8';
      roundRect(ctx, cx, cy, cw, ch, 6); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.save();
      ctx.beginPath(); roundRect(ctx, cx + 2, cy + 2, cw - 4, ch - 4, 4); ctx.clip();
      for (const s of state.worldFlags.easelStrokes || []) {
        ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(cx + s.x * cw, cy + s.y * ch, s.r * 0.76, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = '#d4a373';
      roundRect(ctx, x - 33, y - 50, 66, 8, 4); ctx.fill(); ctx.stroke();
      break;
    }
    case 'sink': {
      // Round brass mirror + 3D vanity cabinet
      const mg = ctx.createLinearGradient(x - 22, y - 118, x + 22, y - 72);
      mg.addColorStop(0, '#eefaff'); mg.addColorStop(1, '#c8ebf7');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(x, y - 96, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e0b85c'; ctx.lineWidth = 3.2; ctx.stroke();
      drawBox3D(ctx, x - 28, y - 2, 56, 52, 16, '#fffdf9', '#f2f7f6', '#d6e3e0', 8);
      ctx.fillStyle = '#a5ecf2';
      ctx.beginPath(); ctx.ellipse(x + 3, y - 56, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
      if (state.worldFlags.sinkRunning > 0) {
        ctx.fillStyle = '#7ce5ff';
        ctx.fillRect(x + 5, y - 68, 4.5, 14 + Math.sin(nowSec * 18) * 2);
      }
      ctx.strokeStyle = '#deb452'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 2, y - 58); ctx.lineTo(x + 2, y - 70); ctx.lineTo(x + 9, y - 70); ctx.stroke();
      break;
    }
    case 'toilet': {
      drawBox3D(ctx, x - 16, y - 32, 32, 32, 10, '#ffffff', '#f5f8f9', '#dce5e7', 6);
      drawSoftShadow(ctx, x, y + 2, 22, 6);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x + 2, y - 28, 22, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, x - 12, y - 20, 24, 20, 6); ctx.fill(); ctx.stroke();
      break;
    }
    case 'bath': {
      drawSoftShadow(ctx, x + 4, y + 2, 82, 14);
      // 3/4 tub interior back rim
      ctx.fillStyle = '#e7f2f4';
      roundRect(ctx, x - 72, y - 64, 144, 54, 26); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#dfb554'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 62, y - 54); ctx.lineTo(x + 62, y - 82); ctx.lineTo(x + 46, y - 82); ctx.stroke();
      if (state.worldFlags.bathFull) {
        const wg = ctx.createLinearGradient(0, y - 56, 0, y - 26);
        wg.addColorStop(0, '#9ef0f7'); wg.addColorStop(1, '#71d9e6');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.ellipse(x, y - 46, 62, 13, 0, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'fridge': {
      // 3/4 Retro SMEG-style Mint Fridge!
      drawBox3D(ctx, x - 40, y - 2, 80, 148, 20, '#b3f0df', '#90e3cc', '#6bc7ae', 16);
      if (state.worldFlags.fridgeOpen) {
        ctx.fillStyle = '#fff9d6';
        roundRect(ctx, x - 32, y - 140, 64, 128, 9); ctx.fill();
        ctx.strokeStyle = '#a3dfd0'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x - 30, y - 98); ctx.lineTo(x + 30, y - 98);
        ctx.moveTo(x - 30, y - 58); ctx.lineTo(x + 30, y - 58);
        ctx.stroke();
        ctx.font = '19px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🍓🧁', x, y - 109);
        ctx.fillText('🧋🥐', x, y - 69);
        ctx.fillText('🥛🧀', x, y - 28);
        // Swung-open 3D door panel
        drawBox3D(ctx, x + 40, y - 6, 16, 138, 8, '#a0ebd6', '#7bd6bc', '#5cb89e', 5);
      } else {
        ctx.strokeStyle = 'rgba(72, 152, 130, 0.45)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - 38, y - 92); ctx.lineTo(x + 38, y - 92); ctx.stroke();
        ctx.fillStyle = '#fff';
        roundRect(ctx, x + 21, y - 128, 6, 22, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, x + 21, y - 78, 6, 32, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff85b3'; ctx.beginPath(); ctx.arc(x - 16, y - 116, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + 2, y - 109, 4.8, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'stove': {
      drawBox3D(ctx, x - 44, y - 2, 88, 84, 22, '#ffd5c2', '#ffb89c', '#e59a7d', 10);
      ctx.fillStyle = '#4e3f4c';
      roundRect(ctx, x - 31, y - 54, 62, 38, 7); ctx.fill();
      ctx.fillStyle = '#ffdf8e';
      ctx.globalAlpha = 0.38 + 0.15 * Math.sin(nowSec * 4);
      roundRect(ctx, x - 25, y - 48, 50, 26, 5); ctx.fill();
      ctx.globalAlpha = 1;
      for (let k = -1; k <= 1; k++) {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + k * 20, y - 70, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // 3D Frying pan on stovetop
      ctx.fillStyle = '#4c4559';
      ctx.beginPath(); ctx.ellipse(x, y - 94, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x + 18, y - 96, 18, 4.5);
      break;
    }
    case 'toaster': {
      drawBox3D(ctx, x - 24, y - 2, 48, 62, 18, '#fff4e3', '#f2dfC4', '#d8bfa0', 7);
      drawBox3D(ctx, x - 16, y - 64, 32, 22, 10, '#ffe494', '#ffd166', '#e0b044', 7);
      if (state.worldFlags.toasterPop > 0) {
        ctx.fillStyle = '#e59a42';
        roundRect(ctx, x - 10, y - 98, 20, 14, 4); ctx.fill(); ctx.stroke();
      }
      break;
    }
    case 'table': {
      drawSoftShadow(ctx, x, y + 3, 74, 12);
      // Chairs tucked left & right
      drawBox3D(ctx, x - 64, y - 16, 22, 48, 10, '#ffe394', '#ffd166', '#e3b344', 6);
      drawBox3D(ctx, x + 42, y - 16, 22, 48, 10, '#ffe394', '#ffd166', '#e3b344', 6);
      // Table pedestal & 3/4 oval tabletop
      ctx.fillStyle = '#b98253';
      ctx.fillRect(x - 6, y - 48, 12, 46);
      ctx.beginPath(); ctx.ellipse(x, y - 2, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d19e6c';
      ctx.beginPath(); ctx.ellipse(x, y - 45, 58, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efc596';
      ctx.beginPath(); ctx.ellipse(x, y - 50, 58, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'sofa': {
      drawSoftShadow(ctx, x + 4, y + 3, 92, 14);
      // 3/4 Plush Sectional Sofa!
      drawBox3D(ctx, x - 78, y - 26, 156, 48, 18, '#ffb8a9', '#f79683', '#dd7d6b', 16);
      drawBox3D(ctx, x - 70, y - 4, 140, 30, 22, '#ffc9bc', '#fba997', '#e08b7a', 11);
      // Rounded armrests + yellow accent cushion
      drawBox3D(ctx, x - 84, y - 4, 20, 44, 20, '#f7a696', '#eb8472', '#cf6c5b', 9);
      drawBox3D(ctx, x + 64, y - 4, 20, 44, 20, '#f7a696', '#eb8472', '#cf6c5b', 9);
      ctx.fillStyle = '#ffd670';
      roundRect(ctx, x - 52, y - 62, 30, 25, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9be8d3';
      roundRect(ctx, x + 24, y - 60, 26, 22, 8); ctx.fill(); ctx.stroke();
      break;
    }
    case 'tv': {
      drawBox3D(ctx, x - 32, y - 2, 64, 40, 16, '#e6be94', '#d4a373', '#b58458', 7);
      drawBox3D(ctx, x - 34, y - 42, 68, 50, 14, '#9fd9ed', '#7ec8e3', '#5fa9c4', 12);
      ctx.beginPath(); ctx.moveTo(x - 6, y - 92); ctx.lineTo(x - 16, y - 108); ctx.moveTo(x + 6, y - 92); ctx.lineTo(x + 16, y - 108); ctx.stroke();
      ctx.fillStyle = state.worldFlags.tvOn ? ['#23295e', '#ffe6f2', '#fff4cc'][state.worldFlags.tvChannel % 3] : '#3a3c4a';
      roundRect(ctx, x - 26, y - 84, 52, 34, 7); ctx.fill();
      if (state.worldFlags.tvOn) {
        const ch = state.worldFlags.tvChannel % 3;
        ctx.font = '19px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(['🚀', '🐱', '🧁'][ch], x + Math.cos(nowSec * 2.5) * 7, y - 67 + Math.sin(nowSec * 5) * 3.5);
      }
      break;
    }
    case 'radio': {
      drawBox3D(ctx, x - 26, y - 2, 52, 50, 16, '#f0cc9e', '#e3b888', '#c49664', 8);
      const beat = state.worldFlags.radioOn ? Math.abs(Math.sin(nowSec * 6.5)) * 2.5 : 0;
      ctx.save(); ctx.translate(x, y - 68 - beat);
      drawBox3D(ctx, -25, 16, 50, 32, 10, state.worldFlags.radioOn ? '#80e8cd' : '#a4c4d4', state.worldFlags.radioOn ? '#5cd6b8' : '#85a9bd', '#5f8699', 8);
      ctx.fillStyle = '#363b4d';
      ctx.beginPath(); ctx.arc(-11, 0, 8, 0, Math.PI * 2); ctx.arc(11, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = state.worldFlags.radioOn ? '#ffd166' : '#8da2b5';
      ctx.beginPath(); ctx.arc(-11, 0, 3.6, 0, Math.PI * 2); ctx.arc(11, 0, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
    case 'catTree': {
      drawSoftShadow(ctx, x, y + 2, 34, 7);
      drawBox3D(ctx, x - 28, y - 2, 56, 12, 16, '#fff2df', '#ebd4b6', '#cfb392', 6);
      ctx.fillStyle = '#d6b282'; roundRect(ctx, x - 8, y - 70, 16, 58, 6); ctx.fill(); ctx.stroke();
      drawBox3D(ctx, x - 30, y - 64, 60, 14, 16, '#fff0f6', '#ffdce9', '#e3b8c9', 8);
      break;
    }
    case 'mailbox': {
      drawSoftShadow(ctx, x, y + 2, 16, 5);
      ctx.fillStyle = '#a67452'; roundRect(ctx, x - 5, y - 62, 10, 62, 4); ctx.fill(); ctx.stroke();
      drawBox3D(ctx, x - 18, y - 58, 36, 26, 12, '#ffa3c8', '#ff7eb6', '#e05f96', 10);
      if (state.worldFlags.mailboxFlag) {
        ctx.fillStyle = '#ffd166'; roundRect(ctx, x + 16, y - 100, 6, 22, 3); ctx.fill();
        ctx.fillStyle = '#ff5c77'; roundRect(ctx, x + 18, y - 102, 14, 10, 3); ctx.fill();
      }
      break;
    }
    case 'flowers': {
      drawBox3D(ctx, x - 46, y - 2, 92, 22, 14, '#d99e6c', '#c48658', '#a36b42', 7);
      const bloom = Math.max(0.28, state.worldFlags.flowerBloom || 0.55);
      const colors = ['#ff85b3', '#ffd166', '#b392ff', '#ff9a76', '#6ec6ff'];
      for (let i = 0; i < 5; i++) {
        const fx = x - 34 + i * 17;
        const h = 16 + bloom * 34 + (i % 2) * 8;
        const sway = Math.sin(nowSec * 2.2 + i) * 3;
        ctx.strokeStyle = '#4aad64'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(fx, y - 22); ctx.quadraticCurveTo(fx + sway, y - 22 - h / 2, fx + sway, y - 22 - h); ctx.stroke();
        const r = 6 + bloom * 5;
        ctx.fillStyle = colors[i];
        ctx.beginPath(); ctx.arc(fx + sway, y - 22 - h, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff6bf';
        ctx.beginPath(); ctx.arc(fx + sway, y - 22 - h, r * 0.44, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'swing': {
      const swinger = state.characters.find(c => c.state === 'acting' && c.targetStationId === 'swing');
      const angle = swinger ? Math.sin(nowSec * 3.4) * 0.28 : Math.sin(nowSec * 0.9) * 0.04;
      ctx.save(); ctx.translate(x, 480); ctx.rotate(angle);
      const ropeLen = FLOOR_0_Y - 480 - 28;
      ctx.strokeStyle = '#c8a472'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-21, 0); ctx.lineTo(-21, ropeLen); ctx.moveTo(21, 0); ctx.lineTo(21, ropeLen); ctx.stroke();
      drawBox3D(ctx, -28, ropeLen + 6, 56, 10, 10, '#ffb596', '#ff9a76', '#df7b59', 5);
      ctx.restore();
      break;
    }
    case 'espresso': {
      drawBox3D(ctx, x - 54, y - 2, 108, 60, 22, '#fff9ee', '#d9a777', '#ba885b', 8);
      drawBox3D(ctx, x - 32, y - 62, 52, 46, 14, '#ff9c8f', '#f2786a', '#d15a4d', 9);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(x - 6, y - 92, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#473633';
      roundRect(ctx, x - 22, y - 76, 32, 11, 4); ctx.fill();
      break;
    }
    case 'bakery': {
      drawBox3D(ctx, x - 52, y - 2, 104, 54, 22, '#f7d8b5', '#e3b688', '#c49668', 8);
      drawBox3D(ctx, x - 48, y - 56, 96, 44, 18, 'rgba(235, 250, 255, 0.72)', 'rgba(218, 245, 255, 0.65)', 'rgba(186, 225, 240, 0.58)', 10);
      ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🧁 🥐 🍩', x, y - 70);
      break;
    }
    case 'bistro': {
      drawSoftShadow(ctx, x, y + 3, 70, 11);
      drawBox3D(ctx, x - 62, y - 16, 22, 46, 10, '#a6f0d8', '#7ce2c3', '#59c2a2', 6);
      drawBox3D(ctx, x + 40, y - 16, 22, 46, 10, '#a6f0d8', '#7ce2c3', '#59c2a2', 6);
      ctx.fillStyle = '#7c5d4e'; ctx.fillRect(x - 5, y - 46, 10, 44);
      ctx.fillStyle = '#e0d0bd'; ctx.beginPath(); ctx.ellipse(x, y - 45, 56, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff7ea'; ctx.beginPath(); ctx.ellipse(x, y - 49, 56, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'telescope': {
      drawSoftShadow(ctx, x, y + 2, 26, 6);
      ctx.strokeStyle = '#996b47'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 20, y - 2); ctx.lineTo(x, y - 74);
      ctx.moveTo(x + 20, y - 2); ctx.lineTo(x, y - 74);
      ctx.moveTo(x, y - 2);      ctx.lineTo(x, y - 74);
      ctx.stroke();
      ctx.save(); ctx.translate(x, y - 78); ctx.rotate(-0.42);
      ctx.fillStyle = '#ffd670'; roundRect(ctx, -30, -10, 66, 20, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#89c8ff'; roundRect(ctx, 28, -12, 12, 24, 5); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'lounger': {
      drawSoftShadow(ctx, x, y + 2, 74, 10);
      ctx.strokeStyle = '#ba8556'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(x + 48, y - 4); ctx.lineTo(x + 48, y - 118); ctx.stroke();
      ctx.fillStyle = '#ff8bb8';
      ctx.beginPath(); ctx.arc(x + 48, y - 102, 54, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff8ec';
      ctx.beginPath(); ctx.moveTo(x + 48, y - 156); ctx.lineTo(x + 24, y - 102); ctx.lineTo(x + 72, y - 102); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawBox3D(ctx, x - 62, y - 6, 120, 26, 18, '#a4f0d8', '#7ce2c3', '#5ac4a3', 12);
      ctx.fillStyle = '#ffd670'; roundRect(ctx, x - 52, y - 50, 30, 18, 8); ctx.fill(); ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function drawStationOverlays(ctx, state, nowSec) {
  // Plush quilted 3/4 duvet blanket
  const bed = STATION_BY_ID.bed;
  ctx.save();
  const dg = ctx.createLinearGradient(bed.x - 36, bed.y - 52, bed.x + 80, bed.y - 14);
  dg.addColorStop(0, '#d8c8ff'); dg.addColorStop(1, '#bca5fa');
  ctx.fillStyle = dg; ctx.strokeStyle = 'rgba(122, 89, 72, 0.55)'; ctx.lineWidth = 1.5;
  roundRect(ctx, bed.x - 34, bed.y - 50, 114, 36, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb8d8';
  roundRect(ctx, bed.x - 34, bed.y - 50, 26, 36, 10); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Clawfoot bathtub porcelain shell & frothy soap bubbles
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
  const tg = ctx.createLinearGradient(0, bath.y - 44, 0, bath.y - 6);
  tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#e8f1f3');
  ctx.fillStyle = tg; ctx.strokeStyle = 'rgba(122, 89, 72, 0.55)'; ctx.lineWidth = 1.6;
  roundRect(ctx, bath.x - 72, bath.y - 44, 144, 38, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e5b84b';
  ctx.beginPath(); ctx.arc(bath.x - 48, bath.y - 4, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(bath.x + 48, bath.y - 4, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawStreetForeground(ctx, state, sky, nowSec) {
  ctx.save();
  const lampXs = [48, 1185, 1982];
  for (const lx of lampXs) {
    ctx.fillStyle = '#554d5c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    roundRect(ctx, lx - 4.5, FLOOR_0_Y - 122, 9, 152, 4); ctx.fill(); ctx.stroke();
    roundRect(ctx, lx - 13, FLOOR_0_Y + 20, 26, 11, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sky.star > 0.2 ? '#fff0a6' : '#f2f7f8';
    ctx.beginPath(); ctx.arc(lx, FLOOR_0_Y - 128, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  const amb = state.ambient;
  if (amb && amb.scooterCooldown <= 0) {
    ctx.save();
    ctx.translate(amb.scooterX, STREET_Y + 12 + Math.sin(nowSec * 18) * 1.5);
    ctx.scale(amb.scooterDir, 1);
    drawSoftShadow(ctx, 0, 8, 36, 7);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.fillStyle = '#473d4a';
    ctx.beginPath(); ctx.arc(-22, 0, 11, 0, Math.PI * 2); ctx.arc(22, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7ce2c3'; roundRect(ctx, -30, -24, 58, 22, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166'; roundRect(ctx, -34, -44, 24, 22, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff85b3'; roundRect(ctx, 14, -40, 12, 22, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.arc(2, -46, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawDropHints(ctx, state, dragInfo, nowSec) {
  const pulse = 0.65 + 0.35 * Math.sin(nowSec * 6);
  ctx.save();
  ctx.setLineDash([7, 6]); ctx.lineWidth = 3;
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

// =========================================================================
// SOFT-SHADED STORYBOOK TOCA CHARACTERS & MOCHI THE CAT
// =========================================================================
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
    drawSoftShadow(ctx, drawX, c.y + 1, 24, 7.5);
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
    ctx.strokeStyle = '#5c4952'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, -20); ctx.lineTo(-7 + legSwing, -4);
    ctx.moveTo(7, -20);  ctx.lineTo(7 - legSwing, -4);
    ctx.stroke();
    ctx.fillStyle = outfitColor; ctx.strokeStyle = 'rgba(105, 72, 58, 0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(-7 + legSwing, -3, 6.8, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7 - legSwing, -3, 6.8, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Arms (soft outline)
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(105, 72, 58, 0.5)'; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-15, -36); ctx.lineTo(-22, -24 + armSwing * 0.7);
  ctx.moveTo(15, -36);  ctx.lineTo(22, -24 - armSwing * 0.7);
  ctx.stroke();
  ctx.strokeStyle = skin; ctx.lineWidth = 7.6;
  ctx.stroke();

  // Volumetric Toca torso with soft top highlight
  ctx.fillStyle = pose.bathing ? skin : outfitColor;
  ctx.strokeStyle = 'rgba(105, 72, 58, 0.52)'; ctx.lineWidth = 1.5;
  roundRect(ctx, -16, -46, 32, 30, 13); ctx.fill(); ctx.stroke();
  if (!pose.bathing) {
    // Soft shadow under chin & garment highlight
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(ctx, -13, -44, 14, 22, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath(); ctx.arc(0, -45, 6, 0, Math.PI); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath(); ctx.arc(0, -31, 4.2, 0, Math.PI * 2); ctx.fill();
  }

  // Back hair layer
  ctx.fillStyle = hairColor; ctx.strokeStyle = 'rgba(90, 60, 48, 0.45)'; ctx.lineWidth = 1.4;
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

  // Big round head with soft volumetric spherical lighting!
  ctx.fillStyle = skin; ctx.strokeStyle = 'rgba(105, 72, 58, 0.48)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, -65, 21.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const hg = ctx.createRadialGradient(-7, -72, 3, 0, -65, 22);
  hg.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
  hg.addColorStop(0.7, 'rgba(255, 255, 255, 0)');
  hg.addColorStop(1, 'rgba(120, 70, 50, 0.14)');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.arc(0, -65, 21.5, 0, Math.PI * 2); ctx.fill();

  // Front bangs + glossy hair shine arc!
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
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, -67, 16, Math.PI * 1.18, Math.PI * 1.52); ctx.stroke();

  // Warm rosy gouache cheeks
  ctx.fillStyle = 'rgba(255, 115, 145, 0.42)';
  ctx.beginPath(); ctx.ellipse(-11 + f * 2, -58, 4.8, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(11 + f * 2, -58, 4.8, 3, 0, 0, Math.PI * 2); ctx.fill();

  // Expressive eyes
  const ex1 = -7 + f * 2, ex2 = 7 + f * 2, ey = -63;
  ctx.strokeStyle = INK_DEEP; ctx.fillStyle = INK_DEEP; ctx.lineWidth = 2.2;
  if (pose.sleeping || c.isBlinking) {
    ctx.beginPath(); ctx.arc(ex1, ey + 1, 3.5, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex2, ey + 1, 3.5, 0.15, Math.PI - 0.15); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(ex1, ey, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex2, ey, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex1 - 1, ey - 1, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex2 - 1, ey - 1, 1.2, 0, Math.PI * 2); ctx.fill();
  }

  if (glasses) {
    ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(ex1, ey, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex2, ey, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex1 + 6, ey); ctx.lineTo(ex2 - 6, ey); ctx.stroke();
  }

  // Mouth
  const mx = f * 2, my = -55;
  ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 2;
  if (pose.dangling) {
    ctx.fillStyle = '#e85d92'; ctx.beginPath(); ctx.ellipse(mx, my + 1, 3.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (pose.chatting || pose.dancing) {
    ctx.fillStyle = '#e85d92'; ctx.beginPath(); ctx.arc(mx, my - 1, 4.5, 0, Math.PI); ctx.fill();
  } else if (pose.sleeping) {
    ctx.beginPath(); ctx.arc(mx, my + 1, 2.2, 0, Math.PI * 2); ctx.stroke();
  } else if (c.mood === 'hungry' || c.mood === 'sleepy') {
    ctx.beginPath(); ctx.moveTo(mx - 4, my + 1); ctx.quadraticCurveTo(mx, my - 1, mx + 4, my + 1); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(mx, my - 2, 4.5, 0.2, Math.PI - 0.2); ctx.stroke();
  }

  drawHat(ctx, hat);
}

function drawHat(ctx, hat) {
  if (!hat || hat === 'none') return;
  ctx.save(); ctx.strokeStyle = 'rgba(105, 72, 58, 0.52)'; ctx.lineWidth = 1.4;
  if (hat === 'bow') {
    ctx.fillStyle = '#ff69a3';
    ctx.beginPath(); ctx.ellipse(-7, -84, 8, 5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7, -84, 8, 5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(0, -84, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (hat === 'crown') {
    ctx.fillStyle = '#ffd670';
    ctx.beginPath();
    ctx.moveTo(-12, -81); ctx.lineTo(-14, -96); ctx.lineTo(-5, -88);
    ctx.lineTo(0, -98); ctx.lineTo(5, -88); ctx.lineTo(14, -96); ctx.lineTo(12, -81);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (hat === 'beanie') {
    ctx.fillStyle = '#ff85b3';
    ctx.beginPath(); ctx.arc(0, -77, 18.5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, -96, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (hat === 'catEars') {
    ctx.fillStyle = '#4f3b3e';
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
  if (c.state !== 'dangling') drawSoftShadow(ctx, drawX, drawY + 1, 20, 6);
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
  ctx.strokeStyle = coat; ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.moveTo(-f * 14, -14); ctx.quadraticCurveTo(-f * 26, -24 + wag, -f * 22, -34 + wag); ctx.stroke();

  ctx.fillStyle = coat; ctx.strokeStyle = 'rgba(122, 89, 72, 0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(0, -14, 17, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = stripe; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-4, -24); ctx.lineTo(-4, -17); ctx.moveTo(3, -24); ctx.lineTo(3, -17); ctx.stroke();

  ctx.fillStyle = collar;
  roundRect(ctx, f * 4 - 9, -22, 18, 5.2, 2.5); ctx.fill();

  const hx = f * 10, hy = -28;
  ctx.fillStyle = coat; ctx.strokeStyle = 'rgba(122, 89, 72, 0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(hx, hy, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 10, hy - 6); ctx.lineTo(hx - 8, hy - 20); ctx.lineTo(hx - 1, hy - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 10, hy - 6); ctx.lineTo(hx + 8, hy - 20); ctx.lineTo(hx + 1, hy - 10); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = INK_DEEP; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.8;
  if (sleepy || c.isBlinking) {
    ctx.beginPath(); ctx.arc(hx - 4, hy, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx + 4, hy, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(hx - 4, hy - 1, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(hx + 4, hy - 1, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = nose;
  ctx.beginPath(); ctx.arc(hx, hy + 3, 2.2, 0, Math.PI * 2); ctx.fill();
}

// Clean tactile miniature props — NO white sticker circles!
function drawProp(ctx, p, nowSec) {
  const def = PROP_BY_KIND[p.kind];
  if (!def) return;
  ctx.save();
  const hover = p.isDragged ? 1.28 : 1.04;
  const lift = p.isDragged ? -8 : 0;

  if (!p.heldBy && !p.isDragged) {
    drawSoftShadow(ctx, p.x, p.y + 8, 13, 4.5);
  }
  ctx.translate(p.x, p.y + lift);
  ctx.scale(hover, hover);

  if (p.isDragged) {
    ctx.fillStyle = 'rgba(255, 240, 175, 0.48)';
    ctx.beginPath(); ctx.arc(0, -4, 21, 0, Math.PI * 2); ctx.fill();
  }
  if (p.kind === 'disco') {
    ctx.fillStyle = `rgba(255, 230, 140, ${0.32 + 0.28 * Math.sin(nowSec * 7)})`;
    ctx.beginPath(); ctx.arc(0, -4, 24, 0, Math.PI * 2); ctx.fill();
  }

  ctx.shadowColor = 'rgba(62, 40, 32, 0.26)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.font = '25px "Apple Color Emoji", "Segoe UI Emoji", Fredoka, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.emoji, 0, -4);
  ctx.restore();
}

function drawLightingOverlay(ctx, state, sky, nowSec) {
  if (sky.nightShade > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(22, 24, 60, ${sky.nightShade})`;
    ctx.fillRect(-500, -300, WORLD_W + 1000, WORLD_H + 600);
    ctx.restore();
  }
  if (state.worldFlags.lampOn) {
    const lamp = STATION_BY_ID.lamp;
    const g = ctx.createRadialGradient(lamp.x + 12, lamp.y - 72, 10, lamp.x + 42, lamp.y - 52, 240);
    g.addColorStop(0, 'rgba(255, 234, 148, 0.45)');
    g.addColorStop(0.6, 'rgba(255, 214, 120, 0.16)');
    g.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lamp.x + 42, lamp.y - 52, 240, 0, Math.PI * 2); ctx.fill();
  }
  if (sky.star > 0.2) {
    for (const lx of [48, 1185, 1982]) {
      const g = ctx.createRadialGradient(lx, FLOOR_0_Y - 128, 6, lx, FLOOR_0_Y - 96, 138);
      g.addColorStop(0, 'rgba(255, 236, 160, 0.5)');
      g.addColorStop(1, 'rgba(255, 236, 160, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx, FLOOR_0_Y - 96, 138, 0, Math.PI * 2); ctx.fill();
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
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.55)'; ctx.lineWidth = 1.6;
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
  ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(9.5, 0); ctx.lineTo(0, 15); ctx.lineTo(-9.5, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(4, 0); ctx.lineTo(0, 15); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawRemotePeers(ctx, peers, nowSec) {
  for (const p of peers) {
    if (typeof p.cursorX !== 'number' || typeof p.cursorY !== 'number') continue;
    const bob = Math.sin(nowSec * 5) * 2.5;
    ctx.save();
    ctx.translate(p.cursorX, p.cursorY + bob);
    // Floating cute hand/pointer pill
    ctx.fillStyle = p.color || '#9b82e3';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    roundRect(ctx, -38, -28, 76, 26, 13); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px Fredoka, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${p.dragging ? '✋' : '👆'} ${String(p.player || 'Friend').slice(0, 7)}`, 0, -15);
    ctx.restore();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    if (p.kind === 'bubble') {
      ctx.strokeStyle = '#99f0ff'; ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.8;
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
