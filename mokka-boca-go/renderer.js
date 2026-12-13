// Mokka Boca Go v5 — Full-Screen 2.5D Storybook Multi-Venue Renderer
// Renders all 5 Island Venues (Villa, School, Hospital, Theme Park, Haunted Mansion),
// true full-screen room zoom, 3/4 volumetric furniture & switchable decor items,
// expanded 10-hair / 8-outfit / 11-hat Character Creator art, and 4 pet species!

import {
  WORLD_W, WORLD_H, WORLD_H_BASEMENT,
  ROOF_PEAK_Y, ROOF_EAVE_Y, FLOOR_1_TOP, FLOOR_1_Y, FLOOR_0_TOP, FLOOR_0_Y, FLOOR_B_TOP, FLOOR_B_Y, STREET_Y,
  VILLA_LEFT, VILLA_RIGHT, GARDEN_RIGHT, CAFE_LEFT, CAFE_RIGHT,
  VILLA_STAIR_BOT_X, VILLA_STAIR_TOP_X, CAFE_STAIR_BOT_X, CAFE_STAIR_TOP_X,
  PROP_BY_KIND, WALL_THEME_BY_ID, ROOF_THEME_BY_ID,
  getSkyPalette, getFloorY
} from './world.js?v=32';
import { getVenueConfig } from './venues.js?v=32';
import { getRoomImage, getSpriteImage, getPaperGrainPattern } from './assets.js?v=32';

const INK = '#7a5948';
const INK_DEEP = '#5a3f34';

export function computeCameraTransform(viewW, viewH, camera, hasBasement = false) {
  const effH = hasBasement ? WORLD_H_BASEMENT : WORLD_H;
  const baseScale = Math.min(viewW / WORLD_W, (viewH - 40) / effH);
  const scale = baseScale * camera.zoom;
  const offsetX = viewW / 2 - camera.cx * scale;
  const offsetY = viewH / 2 - camera.cy * scale + 14;
  return { scale, offsetX, offsetY, baseScale };
}

// Compute exact zoom so a single room fills ~95% of the viewport full-screen!
export function computeRoomFitCamera(rect, viewW, viewH, hasBasement = false) {
  const effH = hasBasement ? WORLD_H_BASEMENT : WORLD_H;
  const baseScale = Math.min(viewW / WORLD_W, (viewH - 40) / effH);
  const roomW = rect.x2 - rect.x1;
  const roomH = rect.y2 - rect.y1;
  const targetScale = Math.min((viewW * 0.96) / roomW, ((viewH - 92) * 0.96) / roomH);
  const zoom = Math.max(1.0, Math.min(4.2, targetScale / baseScale));
  return {
    cx: (rect.x1 + rect.x2) / 2,
    cy: (rect.y1 + rect.y2) / 2,
    zoom,
  };
}

export function screenToWorld(sx, sy, vp) {
  return { x: (sx - vp.offsetX) / vp.scale, y: (sy - vp.offsetY) / vp.scale };
}

export function getRoomBadgeRect(room) {
  const ly = room.y1 + (room.floor === 1 ? 24 : 10);
  return { x: room.x1 + 12, y: ly, w: 124, h: 24 };
}

export function renderWorld(ctx, state, viewW, viewH, nowSec, camera, dragInfo = null, remotePeers = [], activeRoomId = 'town') {
  const sky = getSkyPalette(state.timeHours);
  const venue = getVenueConfig(state.venueType || 'villa');
  const weather = state.worldFlags?.weather || 'sunny';

  // 1. Unified Sky + Weather Atmosphere (single source of truth for clock + weather!)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  if (weather === 'storm') {
    skyGrad.addColorStop(0, sky.star > 0.5 ? '#12182e' : '#3d4c6b');
    skyGrad.addColorStop(1, sky.star > 0.5 ? '#263050' : '#6c7d9c');
  } else if (weather === 'rain') {
    skyGrad.addColorStop(0, sky.star > 0.5 ? '#16203d' : '#6889ad');
    skyGrad.addColorStop(1, sky.star > 0.5 ? '#2b3a60' : '#acc3d9');
  } else if (weather === 'snow') {
    skyGrad.addColorStop(0, sky.star > 0.5 ? '#1b264a' : '#96bad9');
    skyGrad.addColorStop(1, sky.star > 0.5 ? '#344570' : '#e2eff8');
  } else {
    skyGrad.addColorStop(0, sky.top); skyGrad.addColorStop(1, sky.bot);
  }
  ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, viewW, viewH);

  // Rainbow belongs in the SKY BEHIND the buildings (daytime/dusk only — never slashing over roofs!)
  if (weather === 'rainbow' && state.timeHours >= 6 && state.timeHours <= 20.5) {
    ctx.save();
    const cols = ['rgba(255,107,107,0.34)', 'rgba(255,169,77,0.34)', 'rgba(255,224,102,0.34)', 'rgba(105,219,124,0.34)', 'rgba(77,171,247,0.34)', 'rgba(151,117,250,0.34)'];
    const rBase = Math.min(viewW, viewH) * 0.68;
    cols.forEach((col, idx) => {
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(10, rBase * 0.024);
      ctx.beginPath(); ctx.arc(viewW * 0.5, viewH * 0.72, rBase - idx * Math.max(10, rBase * 0.024), Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
    });
    ctx.restore();
  }

  if (sky.star > 0.04 && weather !== 'storm' && weather !== 'rain') {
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

  const vp = computeCameraTransform(viewW, viewH, camera, !!venue.hasBasement);

  // 2. Parallax distant neighbourhood skyline
  ctx.save();
  const parX = (camera.cx - WORLD_W / 2) * vp.scale * 0.22;
  ctx.translate(vp.offsetX + parX, vp.offsetY);
  ctx.scale(vp.scale, vp.scale);
  drawCelestialsAndClouds(ctx, state, sky, nowSec);
  drawDistantNeighbourhood(ctx, sky, weather, venue);
  ctx.restore();

  // 3. Main World Camera Layer
  ctx.save();
  ctx.translate(vp.offsetX, vp.offsetY);
  ctx.scale(vp.scale, vp.scale);

  drawGroundAndStreet(ctx, sky, venue, weather);
  if (venue.layout === 'openPark') {
    drawOpenThemeParkBackdrop(ctx, state, venue, sky, nowSec);
  } else if (venue.layout === 'tower') {
    drawLighthouseTowerStructure(ctx, state, venue, sky, nowSec, activeRoomId);
  } else if (venue.layout === 'loft') {
    drawLoftBuildingStructure(ctx, state, venue, sky, nowSec, activeRoomId);
  } else {
    drawCourtyardBackdrop(ctx, state, venue, sky, nowSec);
    drawMainBuildingStructure(ctx, state, venue, sky, nowSec, activeRoomId);
    drawWingStructure(ctx, state, venue, sky, nowSec, activeRoomId);
  }

  // Animated Swinging Interior Doors on every room divider wall!
  drawInteriorDoors(ctx, state, venue);

  // Dedicated Wall Art, Graffiti, Neon Signs & Floor Rug Layer (renders cleanly ON walls/floors behind furniture & characters!)
  for (const p of state.props) {
    if (p.isDragged || (!PROP_BY_KIND[p.kind]?.wallArt && p.kind !== 'furnRug')) continue;
    drawProp(ctx, p, nowSec, false);
  }

  // Interactive Stations (omitted in Empty-Room Creative Mode so girls design every room from scratch!)
  if (!state.worldFlags?.emptyCanvas) {
    for (const st of venue.stations) {
      drawStation3D(ctx, st, state, nowSec);
    }
  }

  if (dragInfo) drawDropHints(ctx, state, venue, dragInfo, nowSec);

  // True 2.5D Painter's Depth Sort: interleave Characters, Pets & Visible Props by Y-depth!
  const polterActive = (state.venueType === 'haunted' || state.venueType === 'dracula' || state.venueType === 'graveyard') && (state.worldFlags.poltergeistTimer || 0) > 0;
  const charsOrdered = [...state.characters].sort((a, b) => a.y - b.y);
  const isNightTime = state.timeHours >= 20.5 || state.timeHours < 6.0;
  const visibleProps = state.props.filter(p => {
    if (p.isDragged) return true;
    if (PROP_BY_KIND[p.kind]?.wallArt || p.kind === 'furnRug') return false; // Already rendered cleanly on the wall/floor layer behind characters!
    if (p.storedIn === 'fridge' && !state.worldFlags.fridgeOpen) return false;
    if (p.storedIn === 'wardrobe' && !state.worldFlags.wardrobeOpen) return false;
    if ((p.kind === 'honeyBee' || p.kind === 'butterfly') && (isNightTime || weather === 'snow')) return false;
    return true;
  });
  const depthQueue = [
    ...state.characters.map(c => ({ kind: 'char', item: c, sortY: c.y, dragged: dragInfo?.type === 'char' && dragInfo.id === c.id })),
    ...visibleProps.map(p => ({ kind: 'prop', item: p, sortY: p.heldBy ? p.y + 4 : (p.storedIn ? getFloorY(p.floor ?? 0) - 2 : p.y), dragged: !!p.isDragged })),
  ].sort((a, b) => {
    if (a.dragged !== b.dragged) return a.dragged ? 1 : -1;
    return a.sortY - b.sortY;
  });
  for (const entry of depthQueue) {
    if (entry.kind === 'char') drawCharacter(ctx, entry.item, state, venue, nowSec);
    else drawProp(ctx, entry.item, nowSec, polterActive);
  }

  // Foreground overlays (bed duvet, bathtub front wall + bubbles)
  drawStationOverlays(ctx, state, venue, nowSec);

  // Foreground street life (hide road & cars at Lighthouse ocean island and underground basement venues!)
  if (!venue.hasBasement && venue.layout !== 'tower') drawStreetForeground(ctx, state, venue, sky, nowSec);

  // Volumetric lighting: dusk wash, lamps, switchable decor glow cones!
  drawLightingOverlay(ctx, state, venue, sky, nowSec);
  drawWeatherOverlay(ctx, state, venue, nowSec);

  // Bubbles, Clear Care-Cue Pills, Plumbob & Co-Op guest cursors
  for (const c of charsOrdered) {
    if (c.bubble) {
      drawBubble(ctx, c, nowSec);
    } else if ((c.sickTimer || 0) > 0) {
      drawCareCuePill(ctx, c, '🤢 Sick! Tap for Hospital!', '#fef2f2', '#ef4444', '#991b1b', nowSec);
    } else if (!c.isPet && c.state !== 'acting') {
      const n = c.needs || {};
      if ((n.hunger ?? 100) < 34) drawCareCuePill(ctx, c, '🥐 Hungry! Tap to feed', '#fffbeb', '#f59e0b', '#92400e', nowSec);
      else if ((n.energy ?? 100) < 30) drawCareCuePill(ctx, c, '😴 Sleepy! Tap for bed', '#eef2ff', '#6366f1', '#3730a3', nowSec);
      else if ((n.hygiene ?? 100) < 32) drawCareCuePill(ctx, c, '🫧 Messy! Bath time', '#ecfeff', '#06b6d4', '#155e75', nowSec);
    }
    if (state.selectedId === c.id) drawPlumbob(ctx, c, nowSec);
  }
  if (remotePeers && remotePeers.length > 0) drawRemotePeers(ctx, remotePeers, nowSec, camera.zoom);

  drawParticles(ctx, state.particles);
  ctx.restore();

  // Camera Flash burst when someone snaps a Polaroid photo!
  if ((state.worldFlags?.cameraFlash || 0) > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 250, ${Math.min(0.85, state.worldFlags.cameraFlash * 2.1)})`;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  // 4. Tactile matte gouache paper grain pass
  const grain = getPaperGrainPattern(ctx);
  if (grain) {
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }
  return vp;
}

// =========================================================================
// SKY, PARALLAX, STREET & COURTYARD
// =========================================================================
function drawCelestialsAndClouds(ctx, state, sky, nowSec) {
  const hour = state.timeHours;
  const weather = state.worldFlags?.weather || 'sunny';
  const overcast = weather === 'storm' || weather === 'rain';
  const isDay = hour >= 6 && hour <= 19;
  const arcT = isDay ? (hour - 6) / 13 : ((hour >= 19 ? hour - 19 : hour + 5) / 11);
  const cx = 180 + arcT * (WORLD_W - 360), cy = 148 - Math.sin(arcT * Math.PI) * 96;

  ctx.save();
  if (!overcast) {
    if (isDay) {
      const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 92);
      glow.addColorStop(0, 'rgba(255, 245, 170, 0.96)');
      glow.addColorStop(0.5, 'rgba(255, 224, 125, 0.34)');
      glow.addColorStop(1, 'rgba(255, 224, 125, 0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, 92, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe57f'; ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill();
    } else {
      const mg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 68);
      mg.addColorStop(0, 'rgba(255, 246, 200, 0.48)'); mg.addColorStop(1, 'rgba(255, 246, 200, 0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(cx, cy, 68, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff5cc'; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = sky.top; ctx.beginPath(); ctx.arc(cx + 10, cy - 6, 22, 0, Math.PI * 2); ctx.fill();
    }
  }

  ctx.fillStyle = weather === 'storm' ? 'rgba(72, 84, 114, 0.85)' : (weather === 'rain' ? 'rgba(136, 158, 186, 0.82)' : (sky.star > 0.5 ? 'rgba(180, 192, 240, 0.18)' : 'rgba(255, 252, 246, 0.88)'));
  [{ x: 160, y: 92, s: 1.15, spd: 8 }, { x: 640, y: 66, s: 0.95, spd: 6 }, { x: 1180, y: 100, s: 1.25, spd: 7.5 }, { x: 1720, y: 76, s: 1.0, spd: 6.5 }].forEach(cl => {
    const x = ((cl.x + nowSec * cl.spd) % (WORLD_W + 320)) - 160;
    ctx.beginPath();
    ctx.arc(x, cl.y, 24 * cl.s, 0, Math.PI * 2);
    ctx.arc(x + 24 * cl.s, cl.y - 9 * cl.s, 29 * cl.s, 0, Math.PI * 2);
    ctx.arc(x + 54 * cl.s, cl.y, 22 * cl.s, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = sky.star > 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(122, 89, 72, 0.5)';
  ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const b of state.ambient?.birds || []) {
    const flap = Math.sin(b.phase) * 5;
    ctx.beginPath();
    ctx.moveTo(b.x - 9, b.y + flap); ctx.quadraticCurveTo(b.x - 4, b.y - 5, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 4, b.y - 5, b.x + 9, b.y + flap); ctx.stroke();
  }
  ctx.restore();
}

function drawDistantNeighbourhood(ctx, sky, weather = 'sunny', venue = null) {
  ctx.save();
  if (venue?.layout === 'tower') {
    // Open Atlantic oceanic horizon behind Eddystone Lighthouse (NO suburban green hills or houses!)
    const hG = ctx.createLinearGradient(0, 620, 0, 760);
    hG.addColorStop(0, sky.star > 0.5 ? '#1b4764' : '#6cc8e2');
    hG.addColorStop(1, sky.star > 0.5 ? '#153b54' : '#4ab1d2');
    ctx.fillStyle = hG;
    ctx.fillRect(-2600, 650, WORLD_W + 5200, 220);
    // Tiny distant white sailboat gliding peacefully along the far horizon!
    const bx = 260 + ((performance.now() / 1000) * 10) % 440;
    ctx.fillStyle = sky.star > 0.5 ? 'rgba(220, 236, 255, 0.55)' : 'rgba(255, 253, 248, 0.85)';
    ctx.beginPath(); ctx.moveTo(bx, 648); ctx.lineTo(bx + 12, 626); ctx.lineTo(bx + 22, 648); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8b5e3c'; ctx.fillRect(bx - 2, 648, 26, 4);
    ctx.restore();
    return;
  }
  const snowy = weather === 'snow';
  ctx.fillStyle = snowy ? (sky.star > 0.5 ? '#586c8c' : '#e4eff9') : (sky.star > 0.5 ? '#2c4855' : '#a4dfb0');
  ctx.beginPath();
  ctx.moveTo(-2600, 740); ctx.quadraticCurveTo(-800, 560, 240, 580);
  ctx.quadraticCurveTo(760, 645, 1320, 495); ctx.quadraticCurveTo(1860, 625, 2500, 560);
  ctx.lineTo(4600, 740); ctx.lineTo(4600, 1200); ctx.lineTo(-2600, 1200); ctx.closePath(); ctx.fill();

  [
    { x: -100, w: 120, h: 150, wall: '#f6e1e4', roof: '#d48d98' },
    { x: 1120, w: 112, h: 168, wall: '#e8effa', roof: '#8ab0d4' },
    { x: 1244, w: 96,  h: 142, wall: '#fbf0db', roof: '#dca579' },
    { x: 1955, w: 126, h: 172, wall: '#ede5f9', roof: '#a592d1' },
    { x: 2092, w: 112, h: 148, wall: '#e4f5ee', roof: '#7ebda6' },
  ].forEach(h => {
    const baseY = 738;
    ctx.fillStyle = sky.star > 0.5 ? '#353e66' : h.wall;
    roundRect(ctx, h.x, baseY - h.h, h.w, h.h, 6); ctx.fill();
    ctx.fillStyle = sky.star > 0.5 ? '#262d4e' : h.roof;
    ctx.beginPath(); ctx.moveTo(h.x - 10, baseY - h.h + 4); ctx.lineTo(h.x + h.w / 2, baseY - h.h - 46); ctx.lineTo(h.x + h.w + 10, baseY - h.h + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = sky.star > 0.25 ? '#ffe79e' : 'rgba(255,255,255,0.72)';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { roundRect(ctx, h.x + 22 + c * (h.w - 64), baseY - h.h + 26 + r * 44, 18, 22, 4); ctx.fill(); }
  });
  ctx.restore();
}

function drawGroundAndStreet(ctx, sky, venue, weather = 'sunny') {
  if (venue?.layout === 'tower') {
    // Lighthouse sits on an open ocean reef — sparkling Atlantic waves all the way down, NO suburban cobble road!
    const deep = ctx.createLinearGradient(0, FLOOR_0_Y - 30, 0, WORLD_H + 140);
    deep.addColorStop(0, sky.star > 0.5 ? '#1c4f6b' : '#4db4d4');
    deep.addColorStop(0.35, sky.star > 0.5 ? '#143b54' : '#2f8eb2');
    deep.addColorStop(1, sky.star > 0.5 ? '#0d2638' : '#1b6485');
    ctx.fillStyle = deep; ctx.fillRect(-2600, FLOOR_0_Y - 30, WORLD_W + 5200, 720);
    // Sculpted Atlantic granite rock islet plinth directly beneath the lighthouse tower + lapping white sea foam!
    const tSec = performance.now() / 1000;
    ctx.save();
    ctx.fillStyle = sky.star > 0.5 ? '#3c4a59' : '#6c7a89';
    ctx.strokeStyle = 'rgba(42, 52, 64, 0.45)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(570, FLOOR_0_Y + 26);
    ctx.quadraticCurveTo(612, FLOOR_0_Y - 12, 690, FLOOR_0_Y - 6);
    ctx.lineTo(1355, FLOOR_0_Y - 6);
    ctx.quadraticCurveTo(1432, FLOOR_0_Y - 10, 1475, FLOOR_0_Y + 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Lapping white shoreline sea foam around the granite reef
    const foamDrift = Math.sin(tSec * 2.2) * 8;
    ctx.strokeStyle = 'rgba(242, 252, 255, 0.72)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(558 + foamDrift, FLOOR_0_Y + 25);
    ctx.quadraticCurveTo(790, FLOOR_0_Y + 18, 1020 + foamDrift * 0.5, FLOOR_0_Y + 26);
    ctx.quadraticCurveTo(1260, FLOOR_0_Y + 32, 1488 - foamDrift, FLOOR_0_Y + 24);
    ctx.stroke();
    // Sunlit shimmering Atlantic ocean wave bands & golden glitter sparkles!
    for (let row = 0; row < 5; row++) {
      const wy = FLOOR_0_Y + 22 + row * 34;
      const drift = Math.sin(tSec * 1.15 + row * 1.4) * 28;
      ctx.strokeStyle = sky.star > 0.5 ? `rgba(148, 214, 245, ${0.22 - row * 0.028})` : `rgba(232, 252, 255, ${0.42 - row * 0.05})`;
      ctx.lineWidth = 3.2 - row * 0.3;
      ctx.lineCap = 'round';
      for (let wx = -800; wx < WORLD_W + 800; wx += 170) {
        const x0 = wx + drift + (row % 2) * 85;
        ctx.beginPath();
        ctx.moveTo(x0, wy);
        ctx.quadraticCurveTo(x0 + 32, wy - 7, x0 + 64, wy);
        ctx.quadraticCurveTo(x0 + 96, wy + 5, x0 + 122, wy - 1);
        ctx.stroke();
        // Shimmering sunlight diamond flecks
        if (row < 3 && ((wx / 170 + row) % 2 === 0)) {
          ctx.fillStyle = sky.star > 0.5 ? 'rgba(205, 232, 255, 0.25)' : 'rgba(255, 250, 210, 0.42)';
          ctx.beginPath(); ctx.ellipse(x0 + 52, wy - 2, 10, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
    return;
  }
  const isSpooky = venue?.id === 'haunted' || venue?.id === 'dracula';
  const snowy = weather === 'snow' || venue?.id === 'skichalet';
  const g = ctx.createLinearGradient(0, FLOOR_0_Y - 12, 0, FLOOR_0_Y + 38);
  g.addColorStop(0, snowy ? '#f2f8ff' : (isSpooky ? '#3a574d' : (sky.star > 0.5 ? '#366558' : '#96df8a')));
  g.addColorStop(1, snowy ? '#d8eaf8' : (isSpooky ? '#273c38' : (sky.star > 0.5 ? '#294e45' : '#71c36c')));
  ctx.fillStyle = g; ctx.fillRect(-2600, FLOOR_0_Y - 8, WORLD_W + 5200, 56);

  if (venue?.hasBasement) {
    // Rich dark storybook earth cross-section surrounding the Haunted Basement Crypt!
    const earth = ctx.createLinearGradient(0, FLOOR_0_Y + 26, 0, FLOOR_B_Y + 140);
    earth.addColorStop(0, '#3a2d40'); earth.addColorStop(0.5, '#2b2033'); earth.addColorStop(1, '#1d1624');
    ctx.fillStyle = earth; ctx.fillRect(-2600, FLOOR_0_Y + 26, WORLD_W + 5200, 620);
    // Subtle underground pebbles & roots
    ctx.fillStyle = 'rgba(255, 224, 185, 0.06)';
    for (let i = 0; i < 42; i++) {
      const px = -400 + (i * 173) % (WORLD_W + 800);
      const py = FLOOR_B_TOP + 22 + (i * 47) % 210;
      ctx.beginPath(); ctx.ellipse(px, py, 14 + (i % 4) * 6, 7 + (i % 3) * 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }

  ctx.fillStyle = sky.star > 0.5 ? '#717289' : '#f1e7d7';
  ctx.fillRect(-2600, FLOOR_0_Y + 26, WORLD_W + 5200, 44);
  ctx.fillStyle = sky.star > 0.5 ? '#55566c' : '#d6c8b4';
  ctx.fillRect(-2600, FLOOR_0_Y + 66, WORLD_W + 5200, 10);

  const road = ctx.createLinearGradient(0, FLOOR_0_Y + 76, 0, WORLD_H + 60);
  road.addColorStop(0, sky.star > 0.5 ? '#3a3e57' : '#9c9cab'); road.addColorStop(1, sky.star > 0.5 ? '#292c40' : '#7f8092');
  ctx.fillStyle = road; ctx.fillRect(-2600, FLOOR_0_Y + 76, WORLD_W + 5200, 600);
  ctx.fillStyle = sky.star > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.16)';
  for (let row = 0; row < 3; row++) for (let x = -1400; x < WORLD_W + 1400; x += 58) { roundRect(ctx, x + (row % 2) * 28, FLOOR_0_Y + 86 + row * 24, 42, 13, 5); ctx.fill(); }
  ctx.fillStyle = 'rgba(255, 246, 205, 0.55)';
  for (let x = -1400; x < WORLD_W + 1400; x += 110) { roundRect(ctx, x, STREET_Y + 34, 58, 7, 3.5); ctx.fill(); }
}

function drawCourtyardBackdrop(ctx, state, venue, sky, nowSec) {
  ctx.save();
  // Fence (wrought iron for Haunted/Dracula, white picket for others)
  const isHaunted = venue.id === 'haunted' || venue.id === 'dracula' || venue.id === 'graveyard';
  ctx.fillStyle = isHaunted ? '#4e4263' : '#fffaf2';
  ctx.strokeStyle = isHaunted ? '#2f2542' : 'rgba(122, 89, 72, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.fillRect(VILLA_RIGHT, FLOOR_0_Y - 58, GARDEN_RIGHT - VILLA_RIGHT, 8);
  ctx.fillRect(VILLA_RIGHT, FLOOR_0_Y - 26, GARDEN_RIGHT - VILLA_RIGHT, 8);
  for (let x = VILLA_RIGHT + 14; x < GARDEN_RIGHT - 10; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_0_Y + 6); ctx.lineTo(x, FLOOR_0_Y - 68);
    ctx.lineTo(x + 8, FLOOR_0_Y - 82); ctx.lineTo(x + 16, FLOOR_0_Y - 68);
    ctx.lineTo(x + 16, FLOOR_0_Y + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Garden tree (for Villa & School swing — trimmable with Scissors into fun Topiaries & bloomable with Watering Can!)
  if (venue.id === 'villa' || venue.id === 'school') {
    const topiary = state.worldFlags?.topiaryStyle?.garden_tree || null;
    const bloom = state.worldFlags?.plantBloom?.garden_tree || 0;
    ctx.fillStyle = '#a87656'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    roundRect(ctx, 1362, 412, 32, FLOOR_0_Y - 404, 14); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.strokeStyle = '#a87656';
    ctx.beginPath(); ctx.moveTo(1374, 480); ctx.quadraticCurveTo(1332, 472, 1288, 486); ctx.stroke();
    const leafCol = sky.star > 0.5 ? '#316f5c' : '#65c47b';
    const leafHi  = sky.star > 0.5 ? '#438c74' : '#8ae096';
    if (topiary) {
      drawTopiaryCanopy(ctx, 1356, 396, topiary, leafCol, leafHi, 1.25);
    } else {
      ctx.fillStyle = leafCol;
      [[1376, 394, 58], [1314, 420, 46], [1402, 430, 38], [1276, 442, 30]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = leafHi;
      [[1362, 380, 34], [1304, 408, 26]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
    }
    if (bloom > 0) drawPlantBlossoms(ctx, 1356, 398, bloom, nowSec);
  }

  // Courtyard fairy lights / carnival pennants!
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.45)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(VILLA_RIGHT + 4, 494); ctx.quadraticCurveTo(1245, 548, CAFE_LEFT - 4, 494); ctx.stroke();
  const bulbCols = isHaunted ? ['#c78cff', '#ff944d', '#7ce2c3', '#ffd166'] : ['#ffd166', '#ff85b3', '#7ce2c3', '#89c8ff', '#fff0a6'];
  for (let i = 1; i <= 8; i++) {
    const t = i / 9;
    const bx = (1 - t) * (1 - t) * (VILLA_RIGHT + 4) + 2 * (1 - t) * t * 1245 + t * t * (CAFE_LEFT - 4);
    const by = (1 - t) * (1 - t) * 494 + 2 * (1 - t) * t * 548 + t * t * 494;
    ctx.fillStyle = bulbCols[i % bulbCols.length];
    ctx.globalAlpha = 0.72 + 0.28 * Math.sin(nowSec * 3.2 + i);
    ctx.beginPath(); ctx.arc(bx, by + 5, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// =========================================================================
// 1-POINT PERSPECTIVE ROOM INTERIORS (ALL 5 VENUES!)
// =========================================================================
function drawRoomBackdrop(ctx, room, state, sky, nowSec, activeRoomId = 'town') {
  const x1 = room.x1, y1 = room.y1, w = room.x2 - room.x1, h = room.y2 - room.y1;
  const customId = state.worldFlags.roomThemes?.[room.id];
  const isStairs = room.id === 'stairs0' || room.id === 'stairs1' || room.id === 'stairs_b';
  const img = (isStairs || state.worldFlags?.emptyCanvas) ? null : getRoomImage(room.artStyle || room.id);

  ctx.save();
  ctx.beginPath(); ctx.rect(x1, y1, w, h); ctx.clip();

  if (img) {
    ctx.drawImage(img, x1, y1, w, h);
    // Subtle bedroom curtain dim when curtains closed
    if (room.id === 'bedroom' && state.worldFlags.curtainsClosed) {
      ctx.fillStyle = 'rgba(42, 34, 68, 0.24)';
      ctx.fillRect(x1, y1, w, h);
    }
  } else if (isStairs) {
    drawStairwellBackdrop(ctx, x1, y1, w, h, state.venueType === 'haunted' || state.venueType === 'dracula' || state.venueType === 'graveyard');
  } else {
    drawGeneric1PointRoom(ctx, room, x1, y1, w, h, state, sky, nowSec);
  }

  // Optional custom wallpaper tint glaze
  const defaults = { bedroom: 'strawberry', bath: 'mint', kitchen: 'butter', living: 'peach', cafe: 'butter' };
  if (customId && customId !== defaults[room.id]) {
    const theme = WALL_THEME_BY_ID[customId];
    if (theme) {
      const wallH = h * 0.72;
      if (customId === 'starry') {
        ctx.fillStyle = 'rgba(32, 36, 86, 0.56)'; ctx.fillRect(x1, y1, w, wallH);
        ctx.fillStyle = 'rgba(255, 232, 145, 0.85)';
        for (let i = 0; i < 18; i++) {
          ctx.beginPath(); ctx.arc(x1 + 26 + ((i * 73) % Math.max(40, w - 52)), y1 + 26 + ((i * 41) % Math.max(40, wallH - 52)), 2 + (i % 2), 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.34;
        ctx.fillStyle = theme.stripe; ctx.fillRect(x1, y1, w, wallH); ctx.restore();
      }
    }
  }

  // 3D Ceiling lip shadow
  const ceilShadow = ctx.createLinearGradient(0, y1, 0, y1 + 24);
  ceilShadow.addColorStop(0, 'rgba(52, 34, 28, 0.16)'); ceilShadow.addColorStop(1, 'rgba(52, 34, 28, 0)');
  ctx.fillStyle = ceilShadow; ctx.fillRect(x1, y1, w, 24);

  if (room.id !== 'stairs0' && room.id !== 'stairs1' && room.id !== 'stairs_b') {
    const br = getRoomBadgeRect(room);
    const zoomedHere = activeRoomId === room.id;
    const isDarkVenue = state.venueType === 'haunted' || state.venueType === 'dracula' || state.venueType === 'graveyard';
    const labelStr = zoomedHere ? `↙ ${room.name}` : `🔍 ${room.name}`;
    const maxW = Math.min(br.w + 18, (room.x2 - room.x1) - 18);
    let fs = 11.5;
    ctx.font = `700 ${fs}px Fredoka, sans-serif`;
    while (fs > 8.5 && ctx.measureText(labelStr).width > maxW - 14) { fs -= 0.5; ctx.font = `700 ${fs}px Fredoka, sans-serif`; }
    const pillW = Math.min(maxW, Math.max(82, ctx.measureText(labelStr).width + 18));
    ctx.fillStyle = isDarkVenue ? 'rgba(36, 28, 62, 0.86)' : 'rgba(255, 250, 242, 0.92)';
    ctx.strokeStyle = zoomedHere ? '#eab330' : 'rgba(122, 89, 72, 0.28)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, br.x, br.y, pillW, br.h, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDarkVenue ? '#f5eaff' : '#5e4036';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(labelStr, br.x + pillW / 2, br.y + br.h / 2 + 0.5);
  }
  ctx.restore();
}

function drawGeneric1PointRoom(ctx, room, x, y, w, h, state, sky, nowSec) {
  const insetX = w * 0.11, ceilY = y + h * 0.055, floorY = y + h * 0.72, wainscotY = y + h * 0.50;
  const dark = state.venueType === 'haunted' || state.venueType === 'graveyard' || state.venueType === 'dracula';

  // Base walls + perspective side planes
  ctx.fillStyle = room.wall || '#fff4ea'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = room.stripe || '#f5e2d0';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + insetX, ceilY); ctx.lineTo(x + insetX, floorY); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w - insetX, ceilY); ctx.lineTo(x + w - insetX, floorY); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();

  // Lower wainscoting / ceramic dado band
  ctx.fillStyle = dark ? 'rgba(20, 14, 36, 0.25)' : 'rgba(255, 252, 244, 0.62)';
  ctx.fillRect(x + insetX, wainscotY, w - insetX * 2, floorY - wainscotY);
  ctx.strokeStyle = dark ? 'rgba(200, 180, 240, 0.2)' : 'rgba(138, 102, 86, 0.32)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(x + insetX, wainscotY); ctx.lineTo(x + w - insetX, wainscotY);
  ctx.moveTo(x, wainscotY + 14); ctx.lineTo(x + insetX, wainscotY);
  ctx.moveTo(x + w, wainscotY + 14); ctx.lineTo(x + w - insetX, wainscotY);
  ctx.stroke();

  // Deep 1-point perspective floor with receding plank/tile lines!
  ctx.fillStyle = room.floorColor || '#dfb88c';
  ctx.beginPath(); ctx.moveTo(x + insetX, floorY); ctx.lineTo(x + w - insetX, floorY); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.12)' : 'rgba(122, 89, 72, 0.24)';
  ctx.lineWidth = 1.2;
  for (let i = 1; i < 11; i++) {
    const t = i / 11;
    ctx.beginPath(); ctx.moveTo(x + insetX + (w - insetX * 2) * t, floorY); ctx.lineTo(x + w * t, y + h); ctx.stroke();
  }
  for (let r = 1; r <= 3; r++) {
    const ry = floorY + (y + h - floorY) * (r / 4);
    ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + w, ry); ctx.stroke();
  }

  // Perspective woven rug on centre floor!
  ctx.fillStyle = dark ? 'rgba(146, 98, 212, 0.45)' : 'rgba(255, 246, 232, 0.78)';
  ctx.strokeStyle = dark ? '#ffd166' : 'rgba(232, 155, 168, 0.75)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(x + w * 0.5, floorY + (y + h - floorY) * 0.52, w * 0.25, (y + h - floorY) * 0.30, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Corner structural hairlines
  ctx.strokeStyle = dark ? 'rgba(200, 180, 240, 0.25)' : 'rgba(122, 89, 72, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + insetX, ceilY, w - insetX * 2, floorY - ceilY);
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + insetX, ceilY); ctx.moveTo(x + w, y); ctx.lineTo(x + w - insetX, ceilY);
  ctx.moveTo(x, y + h); ctx.lineTo(x + insetX, floorY); ctx.moveTo(x + w, y + h); ctx.lineTo(x + w - insetX, floorY);
  ctx.stroke();

  // Arched sunlit window + golden sunbeam!
  const wx = x + w * (room.id === 'cafe' ? 0.72 : 0.50);
  const wy = y + h * 0.16;
  drawStorybookWindow(ctx, wx, wy, 82, 80, sky, room.id === 'bedroom' && state.worldFlags.curtainsClosed, dark ? '#8e6bd6' : '#f59ab0');

  if (sky.star < 0.4 && !(room.id === 'bedroom' && state.worldFlags.curtainsClosed)) {
    const beam = ctx.createLinearGradient(wx, wy + 20, wx + 80, y + h);
    beam.addColorStop(0, 'rgba(255, 245, 195, 0.28)'); beam.addColorStop(1, 'rgba(255, 245, 195, 0.01)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(wx - 32, wy + 80); ctx.lineTo(wx + 32, wy + 80); ctx.lineTo(wx + 115, y + h); ctx.lineTo(wx + 12, y + h); ctx.closePath(); ctx.fill();
  }

  // Hanging glowing pendant light or bunting garland!
  const px = x + w * 0.28;
  ctx.strokeStyle = dark ? '#9982c7' : INK; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + 32); ctx.stroke();
  ctx.fillStyle = state.worldFlags.ceilingLightsOn !== false ? '#fff1b0' : '#d6d0c8';
  ctx.beginPath(); ctx.arc(px, y + 38, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Room-specific storybook wall decor (shelves, chalk menu, posters!)
  if (room.id === 'cafe') {
    ctx.fillStyle = '#384b44'; roundRect(ctx, x + insetX + 130, y + h * 0.16, 108, 66, 8); ctx.fill();
    ctx.strokeStyle = '#c89464'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff8e7'; ctx.font = '700 11px Fredoka, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('☕ MOKKA CAFÉ', x + insetX + 184, y + h * 0.16 + 20);
    ctx.fillStyle = '#ffd166'; ctx.font = '500 10px Fredoka, sans-serif';
    ctx.fillText('Latte · Cupcake', x + insetX + 184, y + h * 0.16 + 38);
    ctx.fillText('Boba · Croissant', x + insetX + 184, y + h * 0.16 + 52);
  } else {
    // Floating wooden shelf with little curated trinkets
    ctx.fillStyle = dark ? '#5c4970' : '#d6a678'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    roundRect(ctx, x + insetX + 16, y + h * 0.34, 72, 7, 3); ctx.fill(); ctx.stroke();
    ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
    const shelfIcons = {
      bedroom: '🪴 📚 🧸', classroom: '📚 🍎 ✏️', science: '🧪 🔬 🪐',
      clinic: '🩺 💊 🪴', ward: '💐 🧸 ⏰', arcade: '🏆 🕹️ ⭐',
      attic: '🕯️ 🔮 🦇', potion: '🧪 🍄 🕯️', spookylib: '📖 🗝️ 🕯️',
    }[room.artStyle || room.id] || '🪴 📚 ✨';
    ctx.fillText(shelfIcons, x + insetX + 52, y + h * 0.34 - 5);
  }
}

function drawStairwellBackdrop(ctx, x, y, w, h, dark = false) {
  const floorY = y + h * 0.72;
  ctx.fillStyle = dark ? '#342c54' : '#fdf4e4'; ctx.fillRect(x, y, w, floorY - y);
  ctx.fillStyle = dark ? '#3e3563' : '#f5e7ce';
  for (let sx = x + 8; sx < x + w; sx += 24) ctx.fillRect(sx, y, 10, floorY - y);
  ctx.fillStyle = dark ? '#544369' : '#dfb585'; ctx.fillRect(x, floorY, w, y + h - floorY);
}

function drawStorybookWindow(ctx, x, y, w, h, sky, closed, curtainColor) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, sky.top); g.addColorStop(1, sky.bot);
  ctx.fillStyle = g; roundRect(ctx, x - w / 2, y, w, h, 34); ctx.fill();
  ctx.strokeStyle = '#fff9ee'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x, y + h - 2); ctx.moveTo(x - w / 2 + 2, y + h * 0.52); ctx.lineTo(x + w / 2 - 2, y + h * 0.52); ctx.stroke();
  ctx.strokeStyle = '#d4a679'; ctx.lineWidth = 4.5; roundRect(ctx, x - w / 2, y, w, h, 34); ctx.stroke();
  ctx.fillStyle = curtainColor; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  const cw = closed ? w / 2 - 1 : 16;
  roundRect(ctx, x - w / 2 - 3, y - 2, cw, h + 6, 7); ctx.fill(); ctx.stroke();
  roundRect(ctx, x + w / 2 - cw + 3, y - 2, cw, h + 6, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// =========================================================================
// TRUE OPEN-AIR OUTDOOR THEME PARK (ROLLERCOASTER, MIDWAY, CANOPY & SKY!)
// =========================================================================
function getCoasterPoint(t) {
  // Smooth continuous path from x=210 to x=1810 with a thrilling 360° loop around x=1120!
  const u = ((t % 1) + 1) % 1;
  if (u < 0.42) {
    // Climb & wave drop from left (210) to loop entry (1120)
    const p = u / 0.42;
    const x = 210 + p * 910;
    const y = 460 - Math.sin(p * Math.PI * 1.5) * 140 - p * 40;
    return { x, y, rot: -Math.cos(p * Math.PI * 1.5) * 0.35 };
  } else if (u < 0.66) {
    // Full 360° vertical rollercoaster loop centred at (1120, 322), radius 96!
    const p = (u - 0.42) / 0.24;
    const a = Math.PI * 0.5 - p * Math.PI * 2;
    const x = 1120 + Math.cos(a) * 96;
    const y = 322 + Math.sin(a) * 96;
    return { x, y, rot: a - Math.PI * 0.5 };
  } else {
    // Sweeping camelback hills to right (1810) and smooth turnaround
    const p = (u - 0.66) / 0.34;
    if (p < 0.78) {
      const q = p / 0.78;
      const x = 1120 + q * 690;
      const y = 418 - Math.sin(q * Math.PI * 2) * 86;
      return { x, y, rot: -Math.cos(q * Math.PI * 2) * 0.32 };
    } else {
      // Gentle return swoop along lower rear track back to left
      const q = (p - 0.78) / 0.22;
      const x = 1810 - q * 1600;
      const y = 468 + Math.sin(q * Math.PI) * 32;
      return { x, y, rot: 0 };
    }
  }
}

function drawOpenThemeParkBackdrop(ctx, state, venue, sky, nowSec) {
  ctx.save();
  // 1. Sunlit Theme Park cobblestone & pastel plaza ground
  ctx.fillStyle = sky.star > 0.5 ? '#4c576e' : '#f7ead6';
  roundRect(ctx, 46, FLOOR_0_Y - 12, WORLD_W - 92, 42, 16); ctx.fill();

  // 2. GIANT BOLD LOOPING ROLLERCOASTER IN THE SKY (DUAL TUBULAR TRUSS + 4-CAR TRAIN!)
  ctx.save();
  // Steel A-frame support pillars + cross-bracing
  ctx.strokeStyle = 'rgba(104, 92, 134, 0.58)';
  ctx.lineWidth = 8;
  for (let i = 0; i < 18; i++) {
    const pt = getCoasterPoint(i / 22);
    ctx.beginPath(); ctx.moveTo(pt.x, pt.y + 8); ctx.lineTo(pt.x - 10, FLOOR_0_Y - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pt.x, pt.y + 8); ctx.lineTo(pt.x + 10, FLOOR_0_Y - 6); ctx.stroke();
  }
  // Outer dark shadow rail + vibrant coral-magenta dual rail + turquoise cross-ties!
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#5a3654'; ctx.lineWidth = 18;
  ctx.beginPath();
  for (let i = 0; i <= 150; i++) {
    const pt = getCoasterPoint((i / 150) * 0.92);
    if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();
  ctx.strokeStyle = '#ff5e9c'; ctx.lineWidth = 13; ctx.stroke();
  ctx.setLineDash([7, 11]);
  ctx.strokeStyle = '#7ce2c3'; ctx.lineWidth = 9; ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#fff5d6'; ctx.lineWidth = 3.5; ctx.stroke();

  // Animated 4-car rainbow Rollercoaster Train with tiny happy riders zooming through the 360° loop!
  const spd = state.worldFlags.coasterTurbo ? 0.17 : 0.095;
  const baseT = (nowSec * spd) % 1;
  const carCols = ['#ffd166', '#7ce2c3', '#ff7eb6', '#6ec6ff'];
  for (let c = 3; c >= 0; c--) {
    const pt = getCoasterPoint(baseT - c * 0.021);
    ctx.save();
    ctx.translate(pt.x, pt.y - 7);
    ctx.rotate(pt.rot);
    // Cute rider silhouette head raising hands!
    ctx.fillStyle = '#ffe0c4'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, -17, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = carCols[c]; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    roundRect(ctx, -21, -15, 42, 20, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff7d6'; roundRect(ctx, -14, -10, 28, 5, 2.5); ctx.fill();
    ctx.fillStyle = '#3b2e44';
    ctx.beginPath(); ctx.arc(-12, 6, 5, 0, Math.PI * 2); ctx.arc(12, 6, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 3. Festive Welcome Arch at Left Entry!
  ctx.save();
  ctx.strokeStyle = '#ff7eb6'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(290, FLOOR_0_Y - 120, 150, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#423044';
  roundRect(ctx, 146, FLOOR_0_Y - 294, 288, 42, 16); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff6d6'; ctx.font = '700 18px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🎢 MOKKA LAND PARK 🎡', 290, FLOOR_0_Y - 273);
  ctx.restore();

  // 4. Open Striped Fairground Arcade Pavilion Canopy over Claw & Arcade (x=1180..1470)!
  ctx.save();
  ctx.fillStyle = '#d4a373'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  roundRect(ctx, 1188, FLOOR_0_Y - 196, 12, 198, 4); ctx.fill(); ctx.stroke();
  roundRect(ctx, 1456, FLOOR_0_Y - 196, 12, 198, 4); ctx.fill(); ctx.stroke();
  const aw = 296 / 8;
  for (let i = 0; i < 8; i++) {
    const ax = 1178 + i * aw;
    ctx.fillStyle = i % 2 === 0 ? '#9b82e3' : '#fff8ec';
    ctx.beginPath(); ctx.moveTo(ax, FLOOR_0_Y - 210); ctx.lineTo(ax + aw, FLOOR_0_Y - 210);
    ctx.lineTo(ax + aw, FLOOR_0_Y - 178); ctx.arc(ax + aw / 2, FLOOR_0_Y - 178, aw / 2, 0, Math.PI);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // 5. Overhead Carnival Fairy Lights & Pennant Bunting across the whole park!
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.45)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, FLOOR_0_Y - 230); ctx.quadraticCurveTo(640, FLOOR_0_Y - 170, 1180, FLOOR_0_Y - 212);
  ctx.moveTo(1470, FLOOR_0_Y - 212); ctx.quadraticCurveTo(1710, FLOOR_0_Y - 176, 1930, FLOOR_0_Y - 224);
  ctx.stroke();
  const cols = ['#ff7eb6', '#ffd166', '#7ce2c3', '#6ec6ff', '#c78cff'];
  for (let i = 0; i < 16; i++) {
    const bx = 180 + i * 112;
    const by = FLOOR_0_Y - 208 + Math.sin(i * 0.8) * 14;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath(); ctx.moveTo(bx - 10, by); ctx.lineTo(bx + 10, by); ctx.lineTo(bx, by + 18); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// TRUE TAPERED CYLINDRICAL EDDYSTONE LIGHTHOUSE TOWER ARCHITECTURE!
// =========================================================================
function drawLighthouseTowerStructure(ctx, state, venue, sky, nowSec, activeRoomId = 'town') {
  const TL = venue.towerLeft || 640, TR = venue.towerRight || 1400;
  const topL = 700, topR = 1340;
  const midX = (TL + TR) / 2;

  ctx.save();
  // 1. Open Rolling Atlantic Ocean & Rocky Reefs spanning BOTH sides of the lighthouse tower!
  const sea = ctx.createLinearGradient(0, FLOOR_0_Y - 46, 0, FLOOR_0_Y + 40);
  sea.addColorStop(0, sky.star > 0.5 ? '#1c4f6b' : '#4db4d4');
  sea.addColorStop(1, sky.star > 0.5 ? '#12344a' : '#25799e');
  ctx.fillStyle = sea;
  ctx.fillRect(-200, FLOOR_0_Y - 30, WORLD_W + 400, 68);
  // Foaming white Atlantic ocean waves
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const wx = 80 + i * 170 + Math.sin(nowSec * 2.1 + i) * 14;
    const wy = FLOOR_0_Y - 12 + (i % 3) * 11;
    ctx.beginPath(); ctx.moveTo(wx - 22, wy); ctx.quadraticCurveTo(wx, wy - 7, wx + 22, wy); ctx.stroke();
  }
  // Granite sea boulders & rocky headland beneath the tower base
  ctx.fillStyle = '#7f878f'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  [[TL - 85, FLOOR_0_Y + 8, 95, 28], [TL + 20, FLOOR_0_Y + 14, 120, 30], [TR - 20, FLOOR_0_Y + 14, 125, 30], [TR + 95, FLOOR_0_Y + 10, 88, 26]].forEach(([rx, ry, rw, rh]) => {
    ctx.beginPath(); ctx.ellipse(rx, ry, rw, rh, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  });
  // Wooden Keeper's Supply Jetty on the right reef
  ctx.fillStyle = '#a4754d'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  roundRect(ctx, TR - 8, FLOOR_0_Y - 14, 380, 14, 4); ctx.fill(); ctx.stroke();
  for (let px = TR + 26; px <= TR + 340; px += 62) { ctx.fillRect(px, FLOOR_0_Y, 10, 32); }

  // 2. Sweeping Twin Golden Lighthouse Beams high in the sky!
  if (state.worldFlags.lighthouseBeam !== false) {
    const ang = Math.sin(nowSec * 0.85) * 0.28;
    ctx.save();
    ctx.translate(midX, ROOF_PEAK_Y - 26);
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.rotate(dir * ang);
      const bg = ctx.createLinearGradient(0, 0, dir * 680, 0);
      bg.addColorStop(0, 'rgba(255, 242, 148, 0.58)'); bg.addColorStop(1, 'rgba(255, 242, 148, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dir * 680, -92); ctx.lineTo(dir * 680, 92); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 3. Tapered Cylindrical Red-and-White Striped Masonry Tower Shell!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(TL - 42, FLOOR_0_Y + 18);
  ctx.lineTo(topL - 34, ROOF_EAVE_Y + 4);
  ctx.lineTo(topR + 34, ROOF_EAVE_Y + 4);
  ctx.lineTo(TR + 42, FLOOR_0_Y + 18);
  ctx.closePath();
  ctx.clip();
  // Classic horizontal red & white lighthouse bands!
  const bandH = 82;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#d64545' : '#fff8ee';
    ctx.fillRect(TL - 60, ROOF_EAVE_Y + i * bandH, (TR - TL) + 120, bandH);
  }
  ctx.restore();
  // Crisp tapered stone tower outline
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(TL - 42, FLOOR_0_Y + 18);
  ctx.lineTo(topL - 34, ROOF_EAVE_Y + 4);
  ctx.lineTo(topR + 34, ROOF_EAVE_Y + 4);
  ctx.lineTo(TR + 42, FLOOR_0_Y + 18);
  ctx.closePath(); ctx.stroke();

  // 4. Cutaway Interior Rooms inside the Cylindrical Tower!
  for (const rm of venue.rooms) {
    if (!rm.wall) continue;
    drawRoomBackdrop(ctx, rm, state, sky, nowSec, activeRoomId);
  }
  // Curved stone floor divider slab & central wrought-iron spiral staircase!
  ctx.fillStyle = '#9e958a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.fillRect(topL - 10, FLOOR_0_TOP - 8, (topR - topL) + 20, 18); ctx.strokeRect(topL - 10, FLOOR_0_TOP - 8, (topR - topL) + 20, 18);
  drawStaircase(ctx, 1030, FLOOR_1_Y, FLOOR_0_Y, 'lighthouse');

  // 5. Overhanging Cast-Iron Gallery Deck + Flush Diamond-Glass Lantern Cupola + Red Copper Dome (ZERO gap!)
  ctx.fillStyle = '#2d3340'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  roundRect(ctx, topL - 62, ROOF_EAVE_Y - 12, (topR - topL) + 124, 18, 6); ctx.fill(); ctx.stroke();
  ctx.fillRect(topL - 56, ROOF_EAVE_Y - 34, (topR - topL) + 112, 5);
  for (let gx = topL - 48; gx <= topR + 48; gx += 26) ctx.fillRect(gx, ROOF_EAVE_Y - 32, 4, 22);
  // Red watch-wall base flush on gallery deck
  const lanternBaseY = ROOF_EAVE_Y - 52;
  ctx.fillStyle = '#d64545'; roundRect(ctx, midX - 108, lanternBaseY, 216, 42, 6); ctx.fill(); ctx.stroke();
  // Glowing glass Lantern Room Cupola seated directly on red watch-wall base + visible Rotating Fresnel Lens inside!
  const glassTopY = lanternBaseY - 76;
  ctx.fillStyle = state.worldFlags.lighthouseBeam !== false ? '#fff8d4' : '#c8e4f0';
  roundRect(ctx, midX - 92, glassTopY, 184, 78, 6); ctx.fill(); ctx.stroke();
  // Visible golden First-Order Fresnel Prism Core glowing inside the glass cupola!
  const lensGlow = ctx.createRadialGradient(midX, glassTopY + 40, 6, midX, glassTopY + 40, 44);
  lensGlow.addColorStop(0, '#fff7a8'); lensGlow.addColorStop(0.55, 'rgba(255, 214, 92, 0.72)'); lensGlow.addColorStop(1, 'rgba(255, 214, 92, 0)');
  ctx.fillStyle = lensGlow; ctx.beginPath(); ctx.arc(midX, glassTopY + 40, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e6b84c'; ctx.strokeStyle = '#7a5948'; ctx.lineWidth = 1.6;
  roundRect(ctx, midX - 24, glassTopY + 18, 48, 44, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#384052'; ctx.lineWidth = 2;
  for (let lx = midX - 66; lx <= midX + 66; lx += 33) {
    ctx.beginPath(); ctx.moveTo(lx, glassTopY); ctx.lineTo(lx, lanternBaseY + 2); ctx.stroke();
  }
  // Solid granite rock-and-foam plinth lifting the lighthouse base cleanly above the waterline!
  ctx.fillStyle = '#7c858e'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  roundRect(ctx, TL - 58, FLOOR_0_Y + 10, (TR - TL) + 116, 26, 12); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(TL - 68, FLOOR_0_Y + 34); ctx.quadraticCurveTo(midX, FLOOR_0_Y + 28 + Math.sin(nowSec * 3) * 3, TR + 68, FLOOR_0_Y + 34); ctx.stroke();
  // Classic Red Copper Lighthouse Dome seated directly on glass cupola + Brass Finial!
  ctx.fillStyle = '#c83e4d'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(midX, glassTopY + 2, 96, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(midX, glassTopY - 98, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Warm cream/wood plaque
  ctx.fillStyle = '#fff6e4'; roundRect(ctx, midX - 156, ROOF_EAVE_Y - 44, 312, 28, 10); ctx.fill();
  ctx.strokeStyle = '#c9975b'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#4a3326'; ctx.font = '700 13px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🗼 EDDYSTONE LIGHTHOUSE ⚓', midX, ROOF_EAVE_Y - 30);
  ctx.restore();
}

// =========================================================================
// ARCHITECTURAL ICON SHELLS: PALLADIAN VILLA, HUNDERTWASSER, BAUHAUS & LOFT!
// =========================================================================
function drawLoftBuildingStructure(ctx, state, venue, sky, nowSec, activeRoomId = 'town') {
  const roofTheme = ROOF_THEME_BY_ID[state.worldFlags.roofTheme] || ROOF_THEME_BY_ID.lavender;
  const LR = venue.loftRight || 1680;
  const isPalladian = venue.id === 'palladian';
  const isHundert   = venue.id === 'hundertwasser';
  const isBauhaus   = venue.id === 'bauhaus';
  const isPalace    = venue.id === 'palace';
  const isBotanique = venue.id === 'botanique';
  const isChurch    = venue.id === 'church';
  const isPanopticon = venue.id === 'panopticon';
  const isTrinity   = venue.id === 'trinity';
  const isLouvre    = venue.id === 'louvre';
  const isTrianon   = venue.id === 'trianon';
  const isSweetshop = venue.id === 'sweetshop';
  const isLittleShop = venue.id === 'littleshop';
  const isSkiChalet  = venue.id === 'skichalet';
  const isLighthouse = venue.id === 'lighthouse';
  const isNursery    = venue.id === 'nursery';

  // Courtyard Garden Backdrop (Ocean Rocks for Lighthouse, Ski Slopes for St. Anton, River Cam for Trinity!)
  ctx.save();
  if (isLighthouse) {
    // Wave-splashed rocky coastal headland & turquoise Atlantic sea swell!
    const sea = ctx.createLinearGradient(LR, FLOOR_0_Y - 20, CAFE_RIGHT, FLOOR_0_Y + 38);
    sea.addColorStop(0, '#4bb3cc'); sea.addColorStop(1, '#2b86a8');
    ctx.fillStyle = sea; roundRect(ctx, LR + 4, FLOOR_0_Y - 18, CAFE_RIGHT - LR, 48, 16); ctx.fill();
    // Foaming white surf waves
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const wx = LR + 26 + i * 74 + Math.sin(nowSec * 2.2 + i) * 12;
      ctx.beginPath(); ctx.arc(wx, FLOOR_0_Y + (i % 2) * 10, 18, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
    // Coastal granite boulders
    ctx.fillStyle = '#8b8e96'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(LR + 34, FLOOR_0_Y + 6, 36, 20, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(CAFE_RIGHT - 28, FLOOR_0_Y + 8, 32, 18, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  } else if (isSkiChalet) {
    const mtn = ctx.createLinearGradient(LR, FLOOR_1_TOP - 80, CAFE_RIGHT + 60, FLOOR_0_Y + 24);
    mtn.addColorStop(0, '#ffffff'); mtn.addColorStop(0.65, '#e8f5ff'); mtn.addColorStop(1, '#cfe8fa');
    ctx.fillStyle = mtn; ctx.strokeStyle = 'rgba(110, 145, 178, 0.45)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(LR - 6, FLOOR_0_Y + 20);
    ctx.lineTo(LR + 30, FLOOR_0_Y - 12);
    ctx.quadraticCurveTo(LR + 200, FLOOR_0_Y - 90, CAFE_RIGHT + 64, FLOOR_1_TOP + 20);
    ctx.lineTo(CAFE_RIGHT + 64, FLOOR_0_Y + 24);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Snow-laden Alpine Spruce Pines along the piste edge!
    [[LR + 90, FLOOR_0_Y - 68, 0.8], [CAFE_RIGHT - 90, FLOOR_0_Y - 196, 0.9], [CAFE_RIGHT - 12, FLOOR_0_Y - 252, 1.0]].forEach(([px, py, sc]) => {
      ctx.fillStyle = '#6b4c38'; ctx.fillRect(px - 5 * sc, py, 10 * sc, 28 * sc);
      ctx.fillStyle = '#2f6e52';
      ctx.beginPath(); ctx.moveTo(px - 28 * sc, py + 4); ctx.lineTo(px, py - 58 * sc); ctx.lineTo(px + 28 * sc, py + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(px - 15 * sc, py - 24 * sc); ctx.lineTo(px, py - 58 * sc); ctx.lineTo(px + 15 * sc, py - 24 * sc); ctx.closePath(); ctx.fill();
    });
    // Red & Blue Austrian Slalom Piste Flags!
    [[LR + 150, FLOOR_0_Y - 52, '#e54d42'], [LR + 260, FLOOR_0_Y - 118, '#3d85e0'], [LR + 370, FLOOR_0_Y - 192, '#e54d42']].forEach(([fx, fy, col]) => {
      ctx.strokeStyle = '#4a3d52'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(fx, fy + 16); ctx.lineTo(fx, fy - 24); ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(fx, fy - 24); ctx.lineTo(fx + 20, fy - 17); ctx.lineTo(fx, fy - 10); ctx.closePath(); ctx.fill();
    });
    // Gently falling Alpine snowflakes over St. Anton!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    for (let i = 0; i < 36; i++) {
      const sx = VILLA_LEFT - 40 + ((i * 119 + Math.sin(nowSec + i) * 24) % (CAFE_RIGHT - VILLA_LEFT + 140));
      const sy = ((i * 67 + nowSec * (28 + (i % 4) * 9)) % (FLOOR_0_Y + 40));
      ctx.beginPath(); ctx.arc(sx, sy, 2.2 + (i % 3) * 0.9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (isTrinity) {
    // Shimmering River Cam bank + Weeping Willow overhanging the wooden Punt!
    const river = ctx.createLinearGradient(LR, FLOOR_0_Y - 12, CAFE_RIGHT, FLOOR_0_Y + 34);
    river.addColorStop(0, '#5ec2d8'); river.addColorStop(1, '#3ea3bf');
    ctx.fillStyle = river; roundRect(ctx, LR + 8, FLOOR_0_Y - 16, CAFE_RIGHT - LR - 12, 46, 16); ctx.fill();
    // Gentle sunlit river ripples
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const rx = LR + 40 + i * 68 + Math.sin(nowSec * 1.6 + i) * 10;
      ctx.beginPath(); ctx.moveTo(rx, FLOOR_0_Y + (i % 2) * 10); ctx.lineTo(rx + 28, FLOOR_0_Y + (i % 2) * 10); ctx.stroke();
    }
    // Weeping Willow tree overhanging the River Cam Backs!
    const wx = CAFE_RIGHT - 36;
    ctx.fillStyle = '#7c5a44'; ctx.fillRect(wx - 7, FLOOR_0_Y - 110, 14, 112);
    ctx.fillStyle = '#5eb870';
    ctx.beginPath(); ctx.arc(wx - 12, FLOOR_0_Y - 146, 54, 0, Math.PI * 2); ctx.arc(wx - 58, FLOOR_0_Y - 128, 38, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7ed484'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const lx = wx - 84 + i * 16;
      ctx.beginPath(); ctx.moveTo(lx, FLOOR_0_Y - 120); ctx.quadraticCurveTo(lx + Math.sin(nowSec * 1.8 + i) * 6, FLOOR_0_Y - 78, lx - 4, FLOOR_0_Y - 40); ctx.stroke();
    }
  } else if (isPalladian || isBotanique || isLouvre || isTrianon) {
    // Tall slender Cypress / Ornate Conservatory / Tuileries & Versailles Trees framing the Garden!
    [LR + 48, CAFE_RIGHT - 32].forEach(cx => {
      ctx.fillStyle = '#7c5a44'; ctx.fillRect(cx - 5, FLOOR_0_Y - 34, 10, 38);
      ctx.fillStyle = (isBotanique || isTrianon) ? '#3f8a58' : '#477a52'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(cx, FLOOR_0_Y - 120, (isBotanique || isTrianon) ? 30 : 22, (isBotanique || isTrianon) ? 74 : 92, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = (isBotanique || isTrianon) ? '#5cb577' : '#5c9466';
      ctx.beginPath(); ctx.ellipse(cx - 5, FLOOR_0_Y - 134, 12, 48, 0, 0, Math.PI * 2); ctx.fill();
      if (isTrianon) {
        // Blooming pink Versailles garden roses!
        ctx.fillStyle = '#ff85b3';
        [[-14, -108], [10, -126], [-4, -148], [14, -98]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(cx + dx, FLOOR_0_Y + dy, 4.5, 0, Math.PI * 2); ctx.fill(); });
      }
    });
    // Classical cream limestone balustrade / sage iron parterre edging
    ctx.fillStyle = isBotanique ? '#d2e6d6' : '#f5ead6'; ctx.strokeStyle = 'rgba(122, 89, 72, 0.45)'; ctx.lineWidth = 1.4;
    ctx.fillRect(LR, FLOOR_0_Y - 48, CAFE_RIGHT - LR, 8);
    for (let x = LR + 14; x < CAFE_RIGHT - 10; x += 24) {
      roundRect(ctx, x, FLOOR_0_Y - 42, 10, 44, 4); ctx.fill(); ctx.stroke();
    }
  } else if (isPalace || isPanopticon) {
    // Royal Gilded Wrought-Iron Railings!
    ctx.fillStyle = '#38364a'; ctx.fillRect(LR, FLOOR_0_Y - 62, CAFE_RIGHT - LR, 6);
    for (let x = LR + 12; x < CAFE_RIGHT - 8; x += 20) {
      ctx.fillStyle = '#38364a'; ctx.fillRect(x, FLOOR_0_Y - 70, 5, 74);
      ctx.fillStyle = isPalace ? '#ffd166' : '#b8a898';
      ctx.beginPath(); ctx.arc(x + 2.5, FLOOR_0_Y - 74, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = isSweetshop ? '#ffe4ee' : (isBauhaus ? '#eef7fa' : '#fffaf2'); ctx.strokeStyle = 'rgba(122, 89, 72, 0.45)'; ctx.lineWidth = 1.4;
    ctx.fillRect(LR, FLOOR_0_Y - 54, CAFE_RIGHT - LR, 8);
    for (let x = LR + 14; x < CAFE_RIGHT - 10; x += 26) {
      roundRect(ctx, x, FLOOR_0_Y - 68, 14, 72, 4); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();

  // Ambient drop shadow & 3D oblique side cheek
  ctx.fillStyle = 'rgba(42, 28, 22, 0.22)';
  roundRect(ctx, VILLA_LEFT - 26, FLOOR_0_Y + 8, LR - VILLA_LEFT + 52, 22, 11); ctx.fill();
  ctx.fillStyle = isBauhaus ? '#e4ecf0' : (isTrinity ? '#b86852' : (isSweetshop ? '#f5b8cf' : (isHundert ? '#f2b866' : (isBotanique ? '#b8d4c2' : (isPanopticon ? '#d9bfa2' : '#e7d5be')))));
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VILLA_LEFT - 14, FLOOR_1_TOP - 4); ctx.lineTo(VILLA_LEFT - 34, FLOOR_1_TOP + 10);
  ctx.lineTo(VILLA_LEFT - 34, FLOOR_0_Y + 12);  ctx.lineTo(VILLA_LEFT - 14, FLOOR_0_Y + 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Outer Architectural Shell
  ctx.fillStyle = isBauhaus ? '#ffffff' : (isTrinity ? '#f4e6d2' : (isSweetshop ? '#fff0f5' : (isLouvre ? '#faf1e1' : (isTrianon ? '#f6f2e8' : (isBotanique ? '#eef7f0' : (isPalace ? '#fbf0dc' : (isChurch ? '#f6eee0' : (isPanopticon ? '#f2e4d0' : (isPalladian ? '#fbf2e3' : (isHundert ? '#ffeed4' : '#fff9f0'))))))))));
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, LR - VILLA_LEFT + 28, FLOOR_0_Y - FLOOR_1_TOP + 26, isBauhaus ? 4 : 16);
  ctx.fill();

  for (const room of venue.rooms) {
    if (room.building === 'villa') drawRoomBackdrop(ctx, room, state, sky, nowSec, activeRoomId);
  }

  // Floor slabs & upstairs room dividers (downstairs Great Salon stays wide open!)
  const divX = venue.id === 'loft' ? 1176 : 1136;
  ctx.fillStyle = isBauhaus ? '#e0e6eb' : (isHundert ? '#e59a5e' : '#ead9c2');
  ctx.fillRect(VILLA_LEFT - 12, FLOOR_1_Y + 4, 536 - VILLA_LEFT + 12, 20);
  ctx.fillRect(642, FLOOR_1_Y + 4, LR - 642 + 12, 20);
  ctx.fillRect(531, FLOOR_1_TOP, 8, FLOOR_1_Y - FLOOR_1_TOP + 18);
  ctx.fillRect(637, FLOOR_1_TOP, 8, FLOOR_1_Y - FLOOR_1_TOP + 18);
  ctx.fillRect(divX, FLOOR_1_TOP, 8, FLOOR_0_Y - FLOOR_1_TOP + 14);

  // Hundertwasser colourful ceramic mosaic band across the middle floor beam!
  if (isHundert) {
    const mCols = ['#4d88d6', '#ffd166', '#e8685a', '#48c9a8', '#fff5e6', '#9b82e3'];
    for (let mx = VILLA_LEFT - 8, i = 0; mx < LR; mx += 26, i++) {
      ctx.fillStyle = mCols[i % mCols.length];
      roundRect(ctx, mx, FLOOR_1_Y + 6, 22, 16, 4); ctx.fill();
    }
  }
  // Bauhaus primary-colour geometric stripe & slender pilotis accents!
  if (isBauhaus) {
    ctx.fillStyle = '#e54d42'; ctx.fillRect(VILLA_LEFT - 12, FLOOR_1_Y + 10, 120, 8);
    ctx.fillStyle = '#f2c138'; ctx.fillRect(VILLA_LEFT + 108, FLOOR_1_Y + 10, 120, 8);
    ctx.fillStyle = '#2e6bd6'; ctx.fillRect(VILLA_LEFT + 228, FLOOR_1_Y + 10, 120, 8);
  }

  drawStaircase(ctx, VILLA_STAIR_BOT_X, FLOOR_0_Y, VILLA_STAIR_TOP_X, FLOOR_1_Y, venue.id);

  // Rich Cutaway Dollhouse Cross-Section Wall Framing & Cornice Bevel!
  ctx.strokeStyle = 'rgba(74, 52, 42, 0.35)'; ctx.lineWidth = 8;
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, LR - VILLA_LEFT + 28, FLOOR_0_Y - FLOOR_1_TOP + 26, isBauhaus ? 4 : 16);
  ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, LR - VILLA_LEFT + 28, FLOOR_0_Y - FLOOR_1_TOP + 26, isBauhaus ? 4 : 16);
  ctx.stroke();

  // --- ICONIC ARCHITECTURAL ROOFLINES! ---
  const midX = (VILLA_LEFT + LR) / 2;
  ctx.save();
  if (isPalladian) {
    // ANDREA PALLADIO VILLA ROTONDA: Terracotta Saucer Dome + Lantern Cupola + Classical Pediment + Ionic Columns!
    // Main terracotta hip roof cornice
    ctx.fillStyle = '#d97a5b'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(VILLA_LEFT - 34, ROOF_EAVE_Y + 4);
    ctx.lineTo(VILLA_LEFT + 54, ROOF_PEAK_Y + 42);
    ctx.lineTo(LR - 54, ROOF_PEAK_Y + 42);
    ctx.lineTo(LR + 34, ROOF_EAVE_Y + 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Central Rotonda Drum & Terracotta Dome + Golden Lantern!
    ctx.fillStyle = '#fbf0dc';
    roundRect(ctx, midX - 124, ROOF_PEAK_Y - 12, 248, 66, 6); ctx.fill(); ctx.stroke();
    const dome = ctx.createLinearGradient(midX, ROOF_PEAK_Y - 94, midX, ROOF_PEAK_Y - 8);
    dome.addColorStop(0, '#e38564'); dome.addColorStop(1, '#c45e42');
    ctx.fillStyle = dome;
    ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y - 8, 114, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff5df'; roundRect(ctx, midX - 18, ROOF_PEAK_Y - 134, 36, 26, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y - 138, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Grand Classical Triangular Pediment + 6 Fluted Ionic Columns!
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath(); ctx.moveTo(midX - 180, ROOF_EAVE_Y + 4); ctx.lineTo(midX, ROOF_PEAK_Y + 12); ctx.lineTo(midX + 180, ROOF_EAVE_Y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2e0c4';
    ctx.beginPath(); ctx.moveTo(midX - 144, ROOF_EAVE_Y - 4); ctx.lineTo(midX, ROOF_PEAK_Y + 26); ctx.lineTo(midX + 144, ROOF_EAVE_Y - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4e42'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🏛️ VILLA ROTONDA', midX, ROOF_EAVE_Y - 22);
  } else if (isHundert) {
    // FRIEDENSREICH HUNDERTWASSER HOUSE VIENNA: Undulating Mosaic Parapet + Twin Golden Onion Domes + Rooftop Forest!
    const patchCols = ['#e8755d', '#f2c14e', '#589ad6', '#fff5e4', '#5cc49c', '#d978a6'];
    const segW = (LR - VILLA_LEFT + 44) / 12;
    for (let i = 0; i < 12; i++) {
      const px = VILLA_LEFT - 22 + i * segW;
      const ph = 44 + Math.sin(i * 1.4) * 14;
      ctx.fillStyle = patchCols[i % patchCols.length]; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      roundRect(ctx, px, ROOF_EAVE_Y - ph, segW + 2, ph + 8, 12); ctx.fill(); ctx.stroke();
    }
    // Lush Rooftop Tree-Tenants growing right off the roof!
    [VILLA_LEFT + 140, VILLA_LEFT + 460, midX + 260, LR - 140].forEach((tx, idx) => {
      ctx.fillStyle = '#8c6244'; ctx.fillRect(tx - 6, ROOF_EAVE_Y - 94, 12, 48);
      ctx.fillStyle = idx % 2 === 0 ? '#57b86e' : '#73cf7e'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(tx, ROOF_EAVE_Y - 108, 34, 0, Math.PI * 2); ctx.arc(tx - 24, ROOF_EAVE_Y - 94, 22, 0, Math.PI * 2); ctx.arc(tx + 24, ROOF_EAVE_Y - 94, 22, 0, Math.PI * 2); ctx.fill();
    });
    // Iconic Twin Shiny Golden Onion Domes!
    [midX - 110, midX + 86].forEach((dx, idx) => {
      const r = idx === 0 ? 44 : 32;
      const dy = ROOF_EAVE_Y - 68;
      ctx.fillStyle = '#fff5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      roundRect(ctx, dx - r * 0.72, dy, r * 1.44, 34, 6); ctx.fill(); ctx.stroke();
      const gold = ctx.createRadialGradient(dx - 8, dy - r * 0.6, 4, dx, dy - r * 0.3, r * 1.2);
      gold.addColorStop(0, '#fff5a6'); gold.addColorStop(0.5, '#f5c23b'); gold.addColorStop(1, '#c9881c');
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.moveTo(dx, dy - r * 1.85);
      ctx.bezierCurveTo(dx + r * 0.35, dy - r * 1.1, dx + r * 1.15, dy - r * 0.6, dx + r * 0.75, dy + 2);
      ctx.lineTo(dx - r * 0.75, dy + 2);
      ctx.bezierCurveTo(dx - r * 1.15, dy - r * 0.6, dx - r * 0.35, dy - r * 1.1, dx, dy - r * 1.85);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = '#3b2d47'; roundRect(ctx, midX - 145, ROOF_EAVE_Y - 26, 290, 30, 12); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff8df'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌈 HUNDERTWASSER VIENNA 🌳', midX, ROOF_EAVE_Y - 11);
  } else if (isBauhaus) {
    // LE CORBUSIER VILLA SAVOYE / BAUHAUS: Flat Crisp White Roof Deck + Curved Pastel Rooftop Solarium Screen!
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.fillRect(VILLA_LEFT - 24, ROOF_EAVE_Y - 28, LR - VILLA_LEFT + 48, 34);
    ctx.strokeRect(VILLA_LEFT - 24, ROOF_EAVE_Y - 28, LR - VILLA_LEFT + 48, 34);
    // Iconic Villa Savoye Curved Sculptural Rooftop Solarium Screens (Coral-Pink, Cream & Sky Blue!)
    ctx.fillStyle = '#ff998a';
    roundRect(ctx, VILLA_LEFT + 140, ROOF_EAVE_Y - 102, 160, 76, 36); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff9ee';
    roundRect(ctx, VILLA_LEFT + 260, ROOF_EAVE_Y - 86, 220, 60, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7ec8f2';
    roundRect(ctx, midX + 120, ROOF_EAVE_Y - 94, 190, 68, 32); ctx.fill(); ctx.stroke();
    // Primary Bauhaus Geometric Sign!
    ctx.fillStyle = '#242938'; roundRect(ctx, midX - 136, ROOF_EAVE_Y - 26, 272, 28, 4); ctx.fill();
    ctx.fillStyle = '#e54d42'; ctx.fillRect(midX - 130, ROOF_EAVE_Y - 20, 14, 16);
    ctx.fillStyle = '#f2c138'; ctx.beginPath(); ctx.arc(midX - 104, ROOF_EAVE_Y - 12, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e6bd6'; ctx.fillRect(midX + 114, ROOF_EAVE_Y - 20, 14, 16);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('BAUHAUS · VILLA SAVOYE', midX + 6, ROOF_EAVE_Y - 12);
  } else if (isPalace) {
    // BUCKINGHAM ROYAL PALACE: Portland Limestone Balustrade + Grand Royal Pediment + Waving Royal Standard Flag!
    ctx.fillStyle = '#f5ead4'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    roundRect(ctx, VILLA_LEFT - 28, ROOF_EAVE_Y - 46, LR - VILLA_LEFT + 56, 52, 6); ctx.fill(); ctx.stroke();
    // Carved stone balustrade parapet
    ctx.fillStyle = '#fff8eb';
    for (let bx = VILLA_LEFT - 10; bx < LR + 10; bx += 28) {
      roundRect(ctx, bx, ROOF_EAVE_Y - 62, 14, 18, 3); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ebdcbe'; ctx.fillRect(VILLA_LEFT - 24, ROOF_EAVE_Y - 66, LR - VILLA_LEFT + 48, 8); ctx.strokeRect(VILLA_LEFT - 24, ROOF_EAVE_Y - 66, LR - VILLA_LEFT + 48, 8);
    // Central Buckingham Pediment & Royal Crest
    ctx.fillStyle = '#fbf0dc';
    ctx.beginPath(); ctx.moveTo(midX - 188, ROOF_EAVE_Y - 40); ctx.lineTo(midX, ROOF_PEAK_Y - 26); ctx.lineTo(midX + 188, ROOF_EAVE_Y - 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c83e54'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 20, 26, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👑', midX, ROOF_PEAK_Y + 21);
    // Waving Royal Standard Flagpole!
    ctx.strokeStyle = '#d4a352'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y - 26); ctx.lineTo(midX, ROOF_PEAK_Y - 94); ctx.stroke();
    const fl = Math.sin(nowSec * 4.5) * 4;
    ctx.fillStyle = '#c83e54';
    ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y - 92); ctx.lineTo(midX + 54, ROOF_PEAK_Y - 86 + fl); ctx.lineTo(midX + 54, ROOF_PEAK_Y - 60 + fl); ctx.lineTo(midX, ROOF_PEAK_Y - 64); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(midX + 18, ROOF_PEAK_Y - 82 + fl * 0.4, 16, 10);
    // Royal Plaque
    ctx.fillStyle = '#5c1d2e'; roundRect(ctx, midX - 165, ROOF_EAVE_Y - 32, 330, 30, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#fff5d6'; ctx.font = '700 14px Fredoka, sans-serif';
    ctx.fillText('👑 BUCKINGHAM ROYAL PALACE 🇬🇧', midX, ROOF_EAVE_Y - 17);
  } else if (isBotanique) {
    // JARDIN BOTANIQUE DE BRUXELLES (1829): Neoclassical Pale-Sage Iron & Glass Domed Orangerie Conservatory!
    const glassWing = ctx.createLinearGradient(0, ROOF_PEAK_Y + 12, 0, ROOF_EAVE_Y);
    glassWing.addColorStop(0, 'rgba(218, 248, 240, 0.88)'); glassWing.addColorStop(1, 'rgba(166, 224, 212, 0.72)');
    ctx.fillStyle = glassWing; ctx.strokeStyle = '#5e8c72'; ctx.lineWidth = 2.4;
    // Left & Right Curved Arched Glass Conservatory Wings
    ctx.beginPath(); ctx.moveTo(VILLA_LEFT - 26, ROOF_EAVE_Y + 2); ctx.quadraticCurveTo(VILLA_LEFT + 220, ROOF_PEAK_Y + 12, midX - 140, ROOF_EAVE_Y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(midX + 140, ROOF_EAVE_Y + 2); ctx.quadraticCurveTo(LR - 220, ROOF_PEAK_Y + 12, LR + 26, ROOF_EAVE_Y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Fine wrought-iron greenhouse glazing ribs
    ctx.lineWidth = 1.6;
    for (let gx = VILLA_LEFT + 40; gx < LR - 30; gx += 62) {
      ctx.beginPath(); ctx.moveTo(gx, ROOF_EAVE_Y + 2); ctx.lineTo(gx, ROOF_PEAK_Y + 62); ctx.stroke();
    }
    // Iconic Central Le Botanique Neoclassical Glass Rotonda Dome + Sage-Iron Ribs + Cupola!
    ctx.fillStyle = '#eef5ee'; ctx.strokeStyle = '#5e8c72'; ctx.lineWidth = 2.2;
    roundRect(ctx, midX - 154, ROOF_PEAK_Y + 8, 308, 68, 8); ctx.fill(); ctx.stroke();
    const domeG = ctx.createRadialGradient(midX - 24, ROOF_PEAK_Y - 52, 12, midX, ROOF_PEAK_Y - 8, 148);
    domeG.addColorStop(0, 'rgba(240, 255, 250, 0.96)'); domeG.addColorStop(0.6, 'rgba(176, 232, 218, 0.82)'); domeG.addColorStop(1, 'rgba(116, 178, 154, 0.78)');
    ctx.fillStyle = domeG;
    ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 10, 142, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Curved meridian ribs on the glass dome
    [-78, -32, 32, 78].forEach(rx => {
      ctx.beginPath(); ctx.moveTo(midX + rx, ROOF_PEAK_Y + 10); ctx.quadraticCurveTo(midX + rx * 0.55, ROOF_PEAK_Y - 82, midX, ROOF_PEAK_Y - 132); ctx.stroke();
    });
    ctx.fillStyle = '#6ca182'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y - 138, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Brussels Orangerie Plaque
    ctx.fillStyle = '#2d5944'; roundRect(ctx, midX - 178, ROOF_EAVE_Y - 30, 356, 30, 12); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f2fff5'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌿 JARDIN BOTANIQUE · BRUXELLES 🌺', midX, ROOF_EAVE_Y - 15);
  } else if (isChurch) {
    // EUROPEAN VILLAGE PARISH CHURCH: Warm Limestone Pitched Slate Roof + Tall Pointed Bell Steeple + Rose Window!
    ctx.fillStyle = '#6b7e96'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(VILLA_LEFT - 32, ROOF_EAVE_Y + 4); ctx.lineTo(VILLA_LEFT + 70, ROOF_PEAK_Y + 24); ctx.lineTo(LR - 70, ROOF_PEAK_Y + 24); ctx.lineTo(LR + 32, ROOF_EAVE_Y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Central Limestone Bell Tower + Pointed Gothic Spire!
    ctx.fillStyle = '#f5ead6';
    roundRect(ctx, midX - 76, ROOF_PEAK_Y - 46, 152, 134, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5c708a';
    ctx.beginPath(); ctx.moveTo(midX - 88, ROOF_PEAK_Y - 42); ctx.lineTo(midX, ROOF_PEAK_Y - 146); ctx.lineTo(midX + 88, ROOF_PEAK_Y - 42); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Golden Cross / Star Finial atop Spire
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y - 144); ctx.lineTo(midX, ROOF_PEAK_Y - 168); ctx.moveTo(midX - 10, ROOF_PEAK_Y - 158); ctx.lineTo(midX + 10, ROOF_PEAK_Y - 158); ctx.stroke();
    // Rainbow Stained-Glass Rose Window Medallion!
    const roseCols = ['#ff7eb6', '#ffd166', '#7ce2c3', '#6ec6ff', '#c78cff', '#ff9a76'];
    ctx.fillStyle = '#fff9ee'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 18, 34, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2;
      ctx.fillStyle = roseCols[i]; ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y + 18); ctx.arc(midX, ROOF_PEAK_Y + 18, 28, a0, a1); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#fff5b8'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 18, 9, 0, Math.PI * 2); ctx.fill();
    // Sign
    ctx.fillStyle = '#473c52'; roundRect(ctx, midX - 152, ROOF_EAVE_Y - 28, 304, 28, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff8df'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⛪ ST. MOKKA VILLAGE CHURCH 🔔', midX, ROOF_EAVE_Y - 14);
  } else if (isPanopticon) {
    // JEREMY BENTHAM'S PANOPTICON: Curved Brick & Limestone Rotunda + Central Glass Inspection Watchtower Lantern!
    ctx.fillStyle = '#b86e56'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(VILLA_LEFT - 26, ROOF_EAVE_Y + 4); ctx.quadraticCurveTo(midX, ROOF_PEAK_Y - 12, LR + 26, ROOF_EAVE_Y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Radial Clerestory Skylight Arches along the rotunda rim
    ctx.fillStyle = '#fff4d6';
    for (let rx = VILLA_LEFT + 70; rx <= LR - 70; rx += 110) {
      if (Math.abs(rx - midX) < 110) continue;
      ctx.beginPath(); ctx.arc(rx, ROOF_EAVE_Y - 6, 22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // Central Bentham Inspection Watchtower Lantern!
    ctx.fillStyle = '#efe2cc'; roundRect(ctx, midX - 78, ROOF_PEAK_Y - 46, 156, 86, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bce8f7'; roundRect(ctx, midX - 58, ROOF_PEAK_Y - 32, 116, 46, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5f9c88';
    ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y - 44, 78, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y - 126, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#383244'; roundRect(ctx, midX - 156, ROOF_EAVE_Y - 28, 312, 28, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff5d6'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🔭 BENTHAM’S PANOPTICON 🗝️', midX, ROOF_EAVE_Y - 14);
  } else if (isTrinity) {
    // TRINITY COLLEGE CAMBRIDGE: Tudor Red-Brick & Limestone Great Gate + Twin Octagonal Turrets + Clock!
    ctx.fillStyle = '#b96954'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    roundRect(ctx, VILLA_LEFT - 26, ROOF_EAVE_Y - 46, LR - VILLA_LEFT + 52, 52, 6); ctx.fill(); ctx.stroke();
    // Honey limestone crenellations (battlements) along Great Court roofline!
    ctx.fillStyle = '#f5ead6';
    for (let bx = VILLA_LEFT - 18; bx < LR + 14; bx += 34) {
      roundRect(ctx, bx, ROOF_EAVE_Y - 60, 20, 18, 2); ctx.fill(); ctx.stroke();
    }
    // Iconic Central Tudor Great Gate Tower with Twin Corner Turrets!
    ctx.fillStyle = '#c4725a';
    roundRect(ctx, midX - 110, ROOF_PEAK_Y - 38, 220, 128, 8); ctx.fill(); ctx.stroke();
    [midX - 108, midX + 76].forEach(tx => {
      ctx.fillStyle = '#d48268'; roundRect(ctx, tx, ROOF_PEAK_Y - 76, 34, 166, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5ead6'; roundRect(ctx, tx - 3, ROOF_PEAK_Y - 84, 40, 12, 3); ctx.fill(); ctx.stroke();
    });
    // Trinity Great Court Clockface!
    ctx.fillStyle = '#243054'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 8, 28, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
    const hrA = ((state.timeHours % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    const mnA = (state.timeHours % 1) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y + 8); ctx.lineTo(midX + Math.cos(hrA) * 14, ROOF_PEAK_Y + 8 + Math.sin(hrA) * 14);
    ctx.moveTo(midX, ROOF_PEAK_Y + 8); ctx.lineTo(midX + Math.cos(mnA) * 20, ROOF_PEAK_Y + 8 + Math.sin(mnA) * 20); ctx.stroke();
    ctx.fillStyle = '#243054'; roundRect(ctx, midX - 166, ROOF_EAVE_Y - 30, 332, 30, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff5d6'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎓 TRINITY COLLEGE · CAMBRIDGE 🚣', midX, ROOF_EAVE_Y - 15);
  } else if (isLouvre) {
    // PALAIS DU LOUVRE: French Renaissance Slate Mansard Wings + Sparkling I.M. Pei Glass Pyramid!
    ctx.fillStyle = '#5c6b7e'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(VILLA_LEFT - 30, ROOF_EAVE_Y + 4); ctx.lineTo(VILLA_LEFT + 32, ROOF_PEAK_Y + 26); ctx.lineTo(LR - 32, ROOF_PEAK_Y + 26); ctx.lineTo(LR + 30, ROOF_EAVE_Y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Classical Dormer Oeil-de-Boeuf windows along mansard roof
    ctx.fillStyle = '#f5ead6';
    for (let dx = VILLA_LEFT + 90; dx <= LR - 90; dx += 140) {
      if (Math.abs(dx - midX) < 160) continue;
      ctx.beginPath(); ctx.arc(dx, ROOF_EAVE_Y - 26, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // ICONIC I.M. PEI GLASS PYRAMID rising luminous in the centre!
    const pyr = ctx.createLinearGradient(midX, ROOF_PEAK_Y - 96, midX, ROOF_EAVE_Y + 4);
    pyr.addColorStop(0, 'rgba(232, 250, 255, 0.94)'); pyr.addColorStop(1, 'rgba(148, 214, 240, 0.78)');
    ctx.fillStyle = pyr; ctx.strokeStyle = '#4e6b7c'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(midX - 156, ROOF_EAVE_Y + 4); ctx.lineTo(midX, ROOF_PEAK_Y - 96); ctx.lineTo(midX + 156, ROOF_EAVE_Y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Crisp diamond glass lattice lines on the Louvre Pyramid!
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)'; ctx.lineWidth = 1.4;
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const ly = ROOF_PEAK_Y - 96 + (ROOF_EAVE_Y + 4 - (ROOF_PEAK_Y - 96)) * t;
      const hw = 156 * t;
      ctx.beginPath(); ctx.moveTo(midX - hw, ly); ctx.lineTo(midX + hw, ly); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y - 96); ctx.lineTo(midX - 156 + i * 62, ROOF_EAVE_Y + 4); ctx.stroke();
    }
    ctx.fillStyle = '#383044'; roundRect(ctx, midX - 156, ROOF_EAVE_Y - 28, 312, 28, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff8df'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🏛️ PALAIS DU LOUVRE · PARIS 🖼️', midX, ROOF_EAVE_Y - 14);
  } else if (isTrianon) {
    // LE PETIT TRIANON (VERSAILLES): Refined Cream Limestone Neoclassical Balustrade + Sunburst Emblem!
    ctx.fillStyle = '#f6ecd8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    roundRect(ctx, VILLA_LEFT - 24, ROOF_EAVE_Y - 42, LR - VILLA_LEFT + 48, 48, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff9ed';
    for (let bx = VILLA_LEFT - 12; bx < LR + 8; bx += 26) {
      roundRect(ctx, bx, ROOF_EAVE_Y - 62, 12, 22, 3); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ede0c6'; ctx.fillRect(VILLA_LEFT - 24, ROOF_EAVE_Y - 68, LR - VILLA_LEFT + 48, 8); ctx.strokeRect(VILLA_LEFT - 24, ROOF_EAVE_Y - 68, LR - VILLA_LEFT + 48, 8);
    // Versailles Golden Sunburst Medallion
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(midX, ROOF_EAVE_Y - 76, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🌸', midX, ROOF_EAVE_Y - 75);
    ctx.fillStyle = '#3c6e5c'; roundRect(ctx, midX - 160, ROOF_EAVE_Y - 30, 320, 28, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff9ef'; ctx.font = '700 14px Fredoka, sans-serif';
    ctx.fillText('🌸 LE PETIT TRIANON · VERSAILLES 👑', midX, ROOF_EAVE_Y - 16);
  } else if (isSweetshop) {
    // MOKKA SWEET SHOP: Pastel Strawberry & Peppermint Scalloped Roof + Giant Swirling Rainbow Lollipop Sign!
    const segs = 14;
    const totalW = LR - VILLA_LEFT + 52;
    const sw = totalW / segs;
    for (let i = 0; i < segs; i++) {
      const rx = VILLA_LEFT - 26 + i * sw;
      ctx.fillStyle = i % 2 === 0 ? '#ff85b3' : '#fff7fa';
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      roundRect(ctx, rx, ROOF_EAVE_Y - 48, sw + 1, 52, 8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx + sw / 2, ROOF_EAVE_Y + 2, sw / 2, 0, Math.PI); ctx.fill(); ctx.stroke();
    }
    // Giant Swirling Rainbow Lollipop Sign!
    ctx.strokeStyle = '#fff9ee'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(midX, ROOF_EAVE_Y - 44); ctx.lineTo(midX, ROOF_PEAK_Y - 26); ctx.stroke();
    const lCols = ['#ff7eb6', '#ffd166', '#7ce2c3', '#89c8ff', '#c78cff'];
    ctx.fillStyle = '#fff5f8'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y - 28, 42, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a0 = nowSec * 0.8 + (i / 5) * Math.PI * 2, a1 = a0 + Math.PI * 0.36;
      ctx.fillStyle = lCols[i]; ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y - 28); ctx.arc(midX, ROOF_PEAK_Y - 28, 36, a0, a1); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#5c2444'; roundRect(ctx, midX - 154, ROOF_EAVE_Y - 30, 308, 30, 12); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff5fa'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍭 MOKKA SWEET SHOP 🍬', midX, ROOF_EAVE_Y - 15);
  } else if (isLittleShop) {
    // MUSHNIK'S LITTLE SHOP OF HORRORS: Vintage Brick Parapet + Emerald Florist Awning + Glass Greenhouse Skylight!
    ctx.fillStyle = '#a85a4a'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    roundRect(ctx, VILLA_LEFT - 26, ROOF_EAVE_Y - 46, LR - VILLA_LEFT + 52, 52, 6); ctx.fill(); ctx.stroke();
    // Glass greenhouse roof with curling jungle vines!
    const gr = ctx.createLinearGradient(midX, ROOF_PEAK_Y - 34, midX, ROOF_EAVE_Y - 40);
    gr.addColorStop(0, 'rgba(205, 245, 224, 0.92)'); gr.addColorStop(1, 'rgba(138, 210, 174, 0.78)');
    ctx.fillStyle = gr; ctx.strokeStyle = '#386e4c'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(midX - 240, ROOF_EAVE_Y - 42); ctx.lineTo(midX - 180, ROOF_PEAK_Y - 26); ctx.lineTo(midX + 180, ROOF_PEAK_Y - 26); ctx.lineTo(midX + 240, ROOF_EAVE_Y - 42); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Forest-green & cream florist striped valance (sits cleanly above room name badges!)
    const segs = 16, sw = (LR - VILLA_LEFT + 52) / segs;
    for (let i = 0; i < segs; i++) {
      const rx = VILLA_LEFT - 26 + i * sw;
      ctx.fillStyle = i % 2 === 0 ? '#2e7d52' : '#fff8ec';
      ctx.beginPath(); ctx.arc(rx + sw / 2, ROOF_EAVE_Y - 4, sw * 0.34, 0, Math.PI); ctx.fill();
    }
    ctx.fillStyle = '#244734'; roundRect(ctx, midX - 180, ROOF_EAVE_Y - 32, 360, 30, 10); ctx.fill();
    ctx.strokeStyle = '#ff7eb6'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#e8fff0'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🪴 MUSHNIK’S LITTLE SHOP OF HORRORS 🌺', midX, ROOF_EAVE_Y - 17);
  } else if (isSkiChalet) {
    // ST. ANTON / KITZBÜHEL AUSTRIAN TYROLEAN CHALET: Deep Overhanging Snow-Blanketed Timber Gable Roof + Icicles!
    ctx.fillStyle = '#6e4730'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(VILLA_LEFT - 62, ROOF_EAVE_Y + 10);
    ctx.lineTo(midX, ROOF_PEAK_Y - 44);
    ctx.lineTo(LR + 62, ROOF_EAVE_Y + 10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Thick fluffy Alpine snow blanket resting on the chalet eaves!
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#a8cce6'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(VILLA_LEFT - 66, ROOF_EAVE_Y + 2);
    ctx.lineTo(midX, ROOF_PEAK_Y - 52);
    ctx.lineTo(LR + 66, ROOF_EAVE_Y + 2);
    ctx.quadraticCurveTo(LR + 30, ROOF_EAVE_Y + 18, LR - 20, ROOF_EAVE_Y + 6);
    ctx.lineTo(midX, ROOF_PEAK_Y - 22);
    ctx.lineTo(VILLA_LEFT + 20, ROOF_EAVE_Y + 6);
    ctx.quadraticCurveTo(VILLA_LEFT - 30, ROOF_EAVE_Y + 18, VILLA_LEFT - 66, ROOF_EAVE_Y + 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Sparkling hanging icicles along chalet eaves!
    ctx.fillStyle = '#d8f2ff';
    for (let ix = VILLA_LEFT - 42; ix <= LR + 42; ix += 46) {
      const il = 12 + (ix % 13);
      ctx.beginPath(); ctx.moveTo(ix - 4, ROOF_EAVE_Y + 8); ctx.lineTo(ix + 4, ROOF_EAVE_Y + 8); ctx.lineTo(ix, ROOF_EAVE_Y + 8 + il); ctx.closePath(); ctx.fill();
    }
    // Carved Austrian timber signboard + red Tyrolean hearts!
    ctx.fillStyle = '#5c3824'; roundRect(ctx, midX - 188, ROOF_EAVE_Y - 34, 376, 32, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#fff9ee'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⛷️ ST. ANTON · AUSTRIAN SKI CHALET 🏔️', midX, ROOF_EAVE_Y - 18);
  } else if (isLighthouse) {
    // HISTORIC EDDYSTONE / BELL ROCK LIGHTHOUSE: Red-and-White Striped Granite Gallery + Rotating Glass Lantern Dome + Sweeping Golden Beacon!
    const segW = (LR - VILLA_LEFT + 52) / 10;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#d64545' : '#fff8ee';
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.fillRect(VILLA_LEFT - 26 + i * segW, ROOF_EAVE_Y - 40, segW + 1, 44);
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.strokeRect(VILLA_LEFT - 26, ROOF_EAVE_Y - 40, LR - VILLA_LEFT + 52, 44);
    // Cast-iron coastal gallery railing
    ctx.fillStyle = '#2d3340'; ctx.fillRect(VILLA_LEFT - 30, ROOF_EAVE_Y - 56, LR - VILLA_LEFT + 60, 6);
    for (let gx = VILLA_LEFT - 20; gx <= LR + 20; gx += 26) ctx.fillRect(gx, ROOF_EAVE_Y - 54, 4, 16);

    // Sweeping Twin Golden Lighthouse Beams across the sky when lit!
    if (state.worldFlags.lighthouseBeam !== false) {
      const ang = Math.sin(nowSec * 0.9) * 0.35;
      ctx.save();
      ctx.translate(midX, ROOF_PEAK_Y - 20);
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.rotate(dir * ang);
        const bg = ctx.createLinearGradient(0, 0, dir * 560, 0);
        bg.addColorStop(0, 'rgba(255, 240, 145, 0.55)');
        bg.addColorStop(1, 'rgba(255, 240, 145, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dir * 560, -82); ctx.lineTo(dir * 560, 82); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    // Central Diamond-Glass Lantern Cupola + Red Copper Dome + Weathervane!
    ctx.fillStyle = '#d64545'; roundRect(ctx, midX - 88, ROOF_PEAK_Y + 6, 176, 46, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = state.worldFlags.lighthouseBeam !== false ? '#fff5b8' : '#c8e4f0';
    roundRect(ctx, midX - 74, ROOF_PEAK_Y - 54, 148, 62, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#384052'; ctx.lineWidth = 2;
    for (let lx = midX - 50; lx <= midX + 50; lx += 25) { ctx.beginPath(); ctx.moveTo(lx, ROOF_PEAK_Y - 54); ctx.lineTo(lx, ROOF_PEAK_Y + 8); ctx.stroke(); }
    ctx.fillStyle = '#c83e4d';
    ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y - 52, 78, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y - 134, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Plaque
    ctx.fillStyle = '#1f334a'; roundRect(ctx, midX - 176, ROOF_EAVE_Y - 32, 352, 30, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#fff9ee'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🗼 EDDYSTONE HISTORIC LIGHTHOUSE ⚓', midX, ROOF_EAVE_Y - 17);
  } else if (isNursery) {
    // MOKKA BABY NURSERY: Pastel Strawberry-Butter Scalloped Roof, Smiling Crescent Moon, Cloud Dormers & Twinkling Star Mobile!
    const nrGrad = ctx.createLinearGradient(0, ROOF_PEAK_Y + 6, 0, ROOF_EAVE_Y + 6);
    nrGrad.addColorStop(0, '#ff9ec4'); nrGrad.addColorStop(1, '#f472b6');
    ctx.fillStyle = nrGrad; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(VILLA_LEFT - 36, ROOF_EAVE_Y + 4);
    ctx.lineTo(VILLA_LEFT + 64, ROOF_PEAK_Y + 20);
    ctx.lineTo(LR - 64, ROOF_PEAK_Y + 20);
    ctx.lineTo(LR + 36, ROOF_EAVE_Y + 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Pastel scalloped butter-and-mint awning trim neatly ABOVE the upstairs room labels!
    const scN = 20, scW = (LR - VILLA_LEFT + 64) / scN;
    for (let i = 0; i < scN; i++) {
      ctx.fillStyle = ['#fff3b0', '#a7f3d0', '#bae6fd', '#fbcfe8'][i % 4];
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(VILLA_LEFT - 32 + (i + 0.5) * scW, ROOF_EAVE_Y - 12, scW * 0.42, 0, Math.PI); ctx.fill(); ctx.stroke();
    }
    // Fluffy pastel cloud gable behind the central Nursery Mobile (clean dual-pass silhouette!)
    const drawRoofCloud = (cx, cy, sc = 1) => {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(cx - 32 * sc, cy, 24 * sc, 0, Math.PI * 2);
      ctx.arc(cx, cy - 14 * sc, 32 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 32 * sc, cy, 24 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffdf8';
      ctx.beginPath();
      ctx.arc(cx - 32 * sc, cy, 21.8 * sc, 0, Math.PI * 2);
      ctx.arc(cx, cy - 14 * sc, 29.8 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 32 * sc, cy, 21.8 * sc, 0, Math.PI * 2);
      ctx.fill();
    };
    drawRoofCloud(VILLA_LEFT + 220, ROOF_PEAK_Y + 18, 0.85);
    drawRoofCloud(LR - 220, ROOF_PEAK_Y + 18, 0.85);
    drawRoofCloud(midX, ROOF_PEAK_Y - 12, 1.3);
    // Smiling golden crescent moon + gently swinging stars!
    const sway = Math.sin(nowSec * 2.2) * 5;
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y - 30, 22, 0.3, Math.PI * 1.85); ctx.quadraticCurveTo(midX + 6, ROOF_PEAK_Y - 26, midX + 20, ROOF_PEAK_Y - 23); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.font = '16px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⭐', midX - 42 + sway, ROOF_PEAK_Y - 4);
    ctx.fillText('🌟', midX + 42 - sway, ROOF_PEAK_Y - 6);
    // Nursery Plaque
    ctx.fillStyle = '#fff9f2'; roundRect(ctx, midX - 178, ROOF_EAVE_Y - 34, 356, 32, 14); ctx.fill();
    ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#6b3b55'; ctx.font = '800 15px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍼  MOKKA BABY NURSERY  🧸', midX, ROOF_EAVE_Y - 18);
  } else {
    // HOLIDAY GLASS LOFT: Chic Stepped Asymmetric Scandinavian Mansard Roof + Glass Atrium Skylight!
    const rGrad = ctx.createLinearGradient(0, ROOF_PEAK_Y + 10, 0, ROOF_EAVE_Y + 6);
    rGrad.addColorStop(0, roofTheme.main); rGrad.addColorStop(1, roofTheme.shade);
    ctx.fillStyle = rGrad; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(VILLA_LEFT - 36, ROOF_EAVE_Y + 4);
    ctx.lineTo(VILLA_LEFT + 54, ROOF_PEAK_Y + 28);
    ctx.lineTo(1140, ROOF_PEAK_Y + 28);
    ctx.lineTo(1180, ROOF_EAVE_Y + 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    const glass = ctx.createLinearGradient(1180, ROOF_PEAK_Y + 42, 1180, ROOF_EAVE_Y);
    glass.addColorStop(0, 'rgba(215, 246, 255, 0.88)'); glass.addColorStop(1, 'rgba(170, 224, 245, 0.72)');
    ctx.fillStyle = glass; ctx.strokeStyle = '#7a5948'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(1180, ROOF_EAVE_Y + 2); ctx.quadraticCurveTo(1430, ROOF_PEAK_Y + 16, LR + 26, ROOF_EAVE_Y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let gx = 1260; gx <= 1600; gx += 85) { ctx.beginPath(); ctx.moveTo(gx, ROOF_EAVE_Y + 2); ctx.lineTo(gx, ROOF_PEAK_Y + 68); ctx.stroke(); }

    ctx.fillStyle = '#423044'; roundRect(ctx, 480, ROOF_PEAK_Y + 44, 300, 38, 14); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#fff8df'; ctx.font = '700 16px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✨ HOLIDAY GLASS LOFT 🎄', 630, ROOF_PEAK_Y + 63);
  }
  ctx.restore();
}

// =========================================================================
// DISTINCT ARCHITECTURAL BUILDING SHELLS FOR ALL 5 ISLAND VENUES!
// =========================================================================
function drawMainBuildingStructure(ctx, state, venue, sky, nowSec, activeRoomId = 'town') {
  const roofTheme = ROOF_THEME_BY_ID[state.worldFlags.roofTheme] || ROOF_THEME_BY_ID.coral;
  const isDracula = venue.id === 'dracula';
  const isGraveyard = venue.id === 'graveyard';
  const isHaunted = venue.id === 'haunted' || isDracula || isGraveyard;
  const isHospital = venue.id === 'hospital';
  const isSchool = venue.id === 'school';
  const isPark = venue.id === 'park';

  const shellCol = isHaunted ? '#473a61' : (isHospital ? '#f4fbff' : (isSchool ? '#f7e4d0' : '#fff8ec'));
  const sideCol  = isHaunted ? '#51446b' : (isHospital ? '#d7ebf5' : (isSchool ? '#d9a482' : '#e7d5be'));
  const beamCol  = isHaunted ? '#5a4a78' : (isHospital ? '#cde5f0' : (isSchool ? '#d6ae88' : '#ead9c2'));

  const bottomY = venue.hasBasement ? FLOOR_B_Y + 20 : FLOOR_0_Y + 20;

  if (!venue.hasBasement) {
    ctx.fillStyle = 'rgba(42, 28, 22, 0.22)';
    roundRect(ctx, VILLA_LEFT - 26, FLOOR_0_Y + 8, VILLA_RIGHT - VILLA_LEFT + 44, 22, 11); ctx.fill();
  }

  // Left 3D oblique building cheek wall
  ctx.fillStyle = sideCol; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VILLA_LEFT - 14, FLOOR_1_TOP - 4); ctx.lineTo(VILLA_LEFT - 34, FLOOR_1_TOP + 10);
  ctx.lineTo(VILLA_LEFT - 34, FLOOR_0_Y + 12);  ctx.lineTo(VILLA_LEFT - 14, FLOOR_0_Y + 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Main exterior shell (extends underground for Haunted Basement Crypt!)
  ctx.fillStyle = shellCol;
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, VILLA_RIGHT - VILLA_LEFT + 28, bottomY - FLOOR_1_TOP + 6, 16);
  ctx.fill();

  for (const room of venue.rooms) {
    if (room.building === 'villa' || room.building === 'basement') {
      drawRoomBackdrop(ctx, room, state, sky, nowSec, activeRoomId);
    }
  }

  // Floor slabs & central stairwell dividers
  ctx.fillStyle = beamCol;
  ctx.fillRect(VILLA_LEFT - 12, FLOOR_1_Y + 4, 536 - VILLA_LEFT + 12, 20);
  ctx.fillRect(642, FLOOR_1_Y + 4, VILLA_RIGHT - 642 + 12, 20);
  if (venue.hasBasement) {
    // Thick stone foundation slab separating Ground Floor and Underground Crypt!
    ctx.fillStyle = '#4e3f66';
    ctx.fillRect(VILLA_LEFT - 12, FLOOR_0_Y + 4, 536 - VILLA_LEFT + 12, 20);
    ctx.fillRect(642, FLOOR_0_Y + 4, VILLA_RIGHT - 642 + 12, 20);
  }
  ctx.fillRect(531, FLOOR_1_TOP, 8, bottomY - FLOOR_1_TOP - 8);
  ctx.fillRect(637, FLOOR_1_TOP, 8, bottomY - FLOOR_1_TOP - 8);

  drawStaircase(ctx, VILLA_STAIR_BOT_X, FLOOR_0_Y, VILLA_STAIR_TOP_X, FLOOR_1_Y, venue.id);
  if (venue.hasBasement) {
    drawStaircase(ctx, VILLA_STAIR_BOT_X, FLOOR_B_Y, VILLA_STAIR_TOP_X, FLOOR_0_Y, venue.id);
  }

  ctx.strokeStyle = 'rgba(74, 52, 42, 0.32)'; ctx.lineWidth = 8;
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, VILLA_RIGHT - VILLA_LEFT + 28, bottomY - FLOOR_1_TOP + 6, 16);
  ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  roundRect(ctx, VILLA_LEFT - 14, FLOOR_1_TOP - 6, VILLA_RIGHT - VILLA_LEFT + 28, bottomY - FLOOR_1_TOP + 6, 16);
  ctx.stroke();

  // --- DISTINCT ARCHITECTURAL ROOFLINE PER VENUE! ---
  const midX = (VILLA_LEFT + VILLA_RIGHT) / 2;
  ctx.save();
  if (isHaunted) {
    // HAUNTED MANOR: Tall Gothic Mansard Roof + Twin Pointed Witch Turrets + Circling Bats!
    const gRoof = ctx.createLinearGradient(0, ROOF_PEAK_Y - 30, 0, ROOF_EAVE_Y + 8);
    gRoof.addColorStop(0, '#5a3f8c'); gRoof.addColorStop(1, '#312154');
    ctx.fillStyle = gRoof; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(VILLA_LEFT - 42, ROOF_EAVE_Y + 4);
    ctx.lineTo(VILLA_LEFT + 44, ROOF_PEAK_Y + 18);
    ctx.lineTo(VILLA_RIGHT - 44, ROOF_PEAK_Y + 18);
    ctx.lineTo(VILLA_RIGHT + 42, ROOF_EAVE_Y + 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Left & Right Pointed Gothic Turret Spires!
    [VILLA_LEFT + 44, VILLA_RIGHT - 44].forEach(tx => {
      ctx.fillStyle = '#473073';
      ctx.beginPath(); ctx.moveTo(tx - 58, ROOF_EAVE_Y + 4); ctx.lineTo(tx, ROOF_PEAK_Y - 68); ctx.lineTo(tx + 58, ROOF_EAVE_Y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(tx, ROOF_PEAK_Y - 72, 6, 0, Math.PI * 2); ctx.fill();
    });
    // Central Rose Dormer Window + Crescent Moon Spire
    ctx.fillStyle = isDracula ? '#4a1b34' : '#3b2863';
    ctx.beginPath(); ctx.moveTo(midX - 66, ROOF_EAVE_Y + 2); ctx.lineTo(midX, ROOF_PEAK_Y - 46); ctx.lineTo(midX + 66, ROOF_EAVE_Y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDracula ? '#ff99a8' : (isGraveyard ? '#e9d5ff' : '#ffeaa7'); ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 44, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(isDracula ? '🧛' : (isGraveyard ? '🪦' : '👻'), midX, ROOF_PEAK_Y + 45);
    if (isDracula || isGraveyard) {
      ctx.fillStyle = isDracula ? '#381629' : '#261b3d'; roundRect(ctx, midX - 168, ROOF_EAVE_Y - 28, 336, 30, 10); ctx.fill();
      ctx.strokeStyle = isDracula ? '#ff7eb6' : '#c084fc'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = '#f5eaff'; ctx.font = '700 14px Fredoka, sans-serif';
      ctx.fillText(isDracula ? '🧛 CASTLE DRACULA 🦇' : '🪦 SPOOKY MOKKA GRAVEYARD 👻', midX, ROOF_EAVE_Y - 13);
    }
    if (isGraveyard) {
      // Spooky wrought-iron graveyard railing spikes along the roof eaves + glowing full harvest moon!
      ctx.strokeStyle = '#1f1633'; ctx.lineWidth = 2.4;
      for (let rx = VILLA_LEFT - 16; rx <= VILLA_RIGHT + 16; rx += 22) {
        if (Math.abs(rx - midX) < 172) continue;
        ctx.beginPath(); ctx.moveTo(rx, ROOF_EAVE_Y + 2); ctx.lineTo(rx, ROOF_EAVE_Y - 18); ctx.stroke();
        ctx.fillStyle = '#1f1633';
        ctx.beginPath(); ctx.moveTo(rx - 3.5, ROOF_EAVE_Y - 16); ctx.lineTo(rx, ROOF_EAVE_Y - 24); ctx.lineTo(rx + 3.5, ROOF_EAVE_Y - 16); ctx.closePath(); ctx.fill();
      }
    }
    // Tiny animated circling bats around the roof spires!
    ctx.strokeStyle = '#241838'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let b = 0; b < 3; b++) {
      const bx = midX + Math.cos(nowSec * 1.1 + b * 2.1) * (160 + b * 70);
      const by = ROOF_PEAK_Y - 26 + Math.sin(nowSec * 2.3 + b * 1.5) * 18;
      const fl = Math.sin(nowSec * 11 + b) * 5;
      ctx.beginPath(); ctx.moveTo(bx - 9, by + fl); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by); ctx.quadraticCurveTo(bx + 4, by - 5, bx + 9, by + fl); ctx.stroke();
    }
  } else if (isPark) {
    // THEME PARK: Giant Striped Big-Top Circus Tent Roof + Fluttering Flags + Glowing Marquee!
    const segs = 12;
    const totalW = (VILLA_RIGHT + 46) - (VILLA_LEFT - 46);
    const sw = totalW / segs;
    for (let i = 0; i < segs; i++) {
      const x0 = VILLA_LEFT - 46 + i * sw;
      ctx.fillStyle = i % 2 === 0 ? '#ff7eb6' : '#fff7e8';
      ctx.beginPath();
      ctx.moveTo(x0, ROOF_EAVE_Y + 4);
      ctx.quadraticCurveTo(x0 + sw * 0.5, ROOF_PEAK_Y + 34, midX, ROOF_PEAK_Y - 38);
      ctx.quadraticCurveTo(x0 + sw * 0.5 + sw, ROOF_PEAK_Y + 34, x0 + sw, ROOF_EAVE_Y + 4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(122, 89, 72, 0.32)'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    // Scalloped golden circus trim + blinking marquee lights!
    for (let x = VILLA_LEFT - 36; x < VILLA_RIGHT + 26; x += 38) {
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + 19, ROOF_EAVE_Y + 2, 19, 0, Math.PI); ctx.fill();
      ctx.fillStyle = Math.floor(nowSec * 4 + x) % 2 === 0 ? '#fffbe0' : '#ff9ec4';
      ctx.beginPath(); ctx.arc(x + 19, ROOF_EAVE_Y + 8, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    // Big-top pennant flag!
    ctx.strokeStyle = '#d4a373'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y - 36); ctx.lineTo(midX, ROOF_PEAK_Y - 82); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y - 80); ctx.lineTo(midX + 38, ROOF_PEAK_Y - 68 + Math.sin(nowSec * 5) * 4); ctx.lineTo(midX, ROOF_PEAK_Y - 56); ctx.closePath(); ctx.fill();
  } else if (isSchool) {
    // MOKKA ACADEMY: Brick-Trimmed Academy Parapet + Tall Central Clocktower Bell Spire!
    ctx.fillStyle = '#d98862'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    roundRect(ctx, VILLA_LEFT - 26, ROOF_EAVE_Y - 42, VILLA_RIGHT - VILLA_LEFT + 52, 48, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff5df';
    ctx.fillRect(VILLA_LEFT - 20, ROOF_EAVE_Y - 32, VILLA_RIGHT - VILLA_LEFT + 40, 10);
    // Tall Central Clocktower!
    ctx.fillStyle = '#f2c179';
    roundRect(ctx, midX - 64, ROOF_PEAK_Y - 36, 128, 128, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c76450';
    ctx.beginPath(); ctx.moveTo(midX - 78, ROOF_PEAK_Y - 30); ctx.lineTo(midX, ROOF_PEAK_Y - 94); ctx.lineTo(midX + 78, ROOF_PEAK_Y - 30); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Working Academy Clockface!
    ctx.fillStyle = '#fffdf8'; ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 22, 32, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#5a3f34'; ctx.lineWidth = 3; ctx.stroke();
    const hrAng = ((state.timeHours % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    const mnAng = ((state.timeHours % 1)) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(midX, ROOF_PEAK_Y + 22); ctx.lineTo(midX + Math.cos(hrAng) * 16, ROOF_PEAK_Y + 22 + Math.sin(hrAng) * 16);
    ctx.moveTo(midX, ROOF_PEAK_Y + 22); ctx.lineTo(midX + Math.cos(mnAng) * 23, ROOF_PEAK_Y + 22 + Math.sin(mnAng) * 23); ctx.stroke();
    // School sign banner
    ctx.fillStyle = '#385c4a'; roundRect(ctx, midX - 140, ROOF_EAVE_Y - 26, 280, 28, 8); ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff9ee'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🏫 MOKKA ACADEMY', midX, ROOF_EAVE_Y - 12);
  } else if (isHospital) {
    // SUNNY HOSPITAL: Modern Curved White-and-Sky Medical Roof + Glowing Red-Cross Tower!
    const hGrad = ctx.createLinearGradient(0, ROOF_PEAK_Y + 20, 0, ROOF_EAVE_Y + 6);
    hGrad.addColorStop(0, '#ffffff'); hGrad.addColorStop(1, '#d4eefc');
    ctx.fillStyle = hGrad; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    roundRect(ctx, VILLA_LEFT - 26, ROOF_EAVE_Y - 54, VILLA_RIGHT - VILLA_LEFT + 52, 60, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6ec6ff';
    ctx.fillRect(VILLA_LEFT - 22, ROOF_EAVE_Y - 16, VILLA_RIGHT - VILLA_LEFT + 44, 12);
    // Illuminated Hospital Cross Beacon!
    ctx.fillStyle = '#ffffff'; roundRect(ctx, midX - 52, ROOF_PEAK_Y - 28, 104, 82, 18); ctx.fill(); ctx.strokeStyle = '#6ec6ff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ff6b6b';
    roundRect(ctx, midX - 24, ROOF_PEAK_Y + 3, 48, 16, 5); ctx.fill();
    roundRect(ctx, midX - 8, ROOF_PEAK_Y - 13, 16, 48, 5); ctx.fill();
  } else {
    // FAMILY VILLA: Classic Cosy Pitched Scalloped Storybook Roof + Heart Medallion!
    const rGrad = ctx.createLinearGradient(0, ROOF_PEAK_Y, 0, ROOF_EAVE_Y + 8);
    rGrad.addColorStop(0, roofTheme.main); rGrad.addColorStop(1, roofTheme.shade);
    ctx.beginPath();
    ctx.moveTo(VILLA_LEFT - 48, ROOF_EAVE_Y + 4);
    ctx.lineTo(midX, ROOF_PEAK_Y);
    ctx.lineTo(VILLA_RIGHT + 48, ROOF_EAVE_Y + 4);
    ctx.closePath(); ctx.fillStyle = rGrad; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();

    ctx.fillStyle = roofTheme.shade;
    for (let x = VILLA_LEFT - 32; x < VILLA_RIGHT + 24; x += 40) {
      ctx.beginPath(); ctx.arc(x + 20, ROOF_EAVE_Y + 2, 20, 0, Math.PI); ctx.fill();
    }
    ctx.fillStyle = '#fff9ee';
    ctx.beginPath(); ctx.arc(midX, ROOF_PEAK_Y + 66, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('💛', midX, ROOF_PEAK_Y + 67);
  }
  ctx.restore();
}

function drawWingStructure(ctx, state, venue, sky, nowSec, activeRoomId = 'town') {
  const isHaunted = venue.id === 'haunted' || venue.id === 'dracula' || venue.id === 'graveyard';
  ctx.save();
  ctx.fillStyle = 'rgba(42, 28, 22, 0.22)';
  roundRect(ctx, CAFE_LEFT - 10, FLOOR_0_Y + 8, CAFE_RIGHT - CAFE_LEFT + 38, 22, 11); ctx.fill();

  ctx.fillStyle = isHaunted ? '#51446b' : '#e5cdb2'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CAFE_RIGHT + 12, FLOOR_0_TOP - 8); ctx.lineTo(CAFE_RIGHT + 32, FLOOR_0_TOP + 8);
  ctx.lineTo(CAFE_RIGHT + 32, FLOOR_0_Y + 12);  ctx.lineTo(CAFE_RIGHT + 12, FLOOR_0_Y + 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = isHaunted ? '#473a61' : '#fff7ea';
  roundRect(ctx, CAFE_LEFT - 12, FLOOR_0_TOP - 10, CAFE_RIGHT - CAFE_LEFT + 24, FLOOR_0_Y - FLOOR_0_TOP + 30, 14);
  ctx.fill();

  const wingRoom = venue.rooms.find(r => r.building === 'cafe' && r.floor === 0);
  if (wingRoom) drawRoomBackdrop(ctx, wingRoom, state, sky, nowSec, activeRoomId);

  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  roundRect(ctx, CAFE_LEFT - 12, FLOOR_0_TOP - 10, CAFE_RIGHT - CAFE_LEFT + 24, FLOOR_0_Y - FLOOR_0_TOP + 30, 14);
  ctx.stroke();

  drawStaircase(ctx, CAFE_STAIR_BOT_X, FLOOR_0_Y, CAFE_STAIR_TOP_X, FLOOR_1_Y, venue.id);

  // Terrace Deck + Striped Awning + Pergola + Venue Wing Sign!
  ctx.fillStyle = isHaunted ? '#624f7d' : '#d9ab80'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  roundRect(ctx, CAFE_LEFT - 16, FLOOR_1_Y - 12, CAFE_RIGHT - CAFE_LEFT + 32, 24, 8); ctx.fill(); ctx.stroke();

  if (isHaunted) {
    // Dedicated Gothic Purple-Slate Moon Tower Turret Roof & Crescent Finial (NO red café stripes!)
    ctx.fillStyle = '#3d2c5e'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(CAFE_LEFT - 24, FLOOR_1_Y - 150);
    ctx.lineTo((CAFE_LEFT + CAFE_RIGHT) / 2, FLOOR_1_Y - 242);
    ctx.lineTo(CAFE_RIGHT + 24, FLOOR_1_Y - 150);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a4382';
    roundRect(ctx, CAFE_LEFT - 16, FLOOR_1_Y - 164, CAFE_RIGHT - CAFE_LEFT + 32, 16, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🌙', (CAFE_LEFT + CAFE_RIGHT) / 2, FLOOR_1_Y - 252);
    ctx.fillStyle = '#473666'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    roundRect(ctx, CAFE_LEFT + 4, FLOOR_1_Y - 150, 14, 142, 5); ctx.fill(); ctx.stroke();
    roundRect(ctx, CAFE_RIGHT - 18, FLOOR_1_Y - 150, 14, 142, 5); ctx.fill(); ctx.stroke();
  } else {
    const stripeA = { villa: '#f07c6e', school: '#f0b84a', hospital: '#64b2f0', park: '#ff7eb6' }[venue.id] || '#f07c6e';
    const sw = (CAFE_RIGHT - CAFE_LEFT + 24) / 11;
    for (let i = 0; i < 11; i++) {
      const sx = CAFE_LEFT - 12 + i * sw;
      ctx.fillStyle = i % 2 === 0 ? stripeA : '#fff8ec';
      ctx.beginPath(); ctx.moveTo(sx, FLOOR_1_Y + 10); ctx.lineTo(sx + sw, FLOOR_1_Y + 10);
      ctx.lineTo(sx + sw, FLOOR_1_Y + 36); ctx.arc(sx + sw / 2, FLOOR_1_Y + 36, sw / 2, 0, Math.PI);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#bd895c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    roundRect(ctx, CAFE_LEFT + 4, FLOOR_1_Y - 154, 14, 146, 5); ctx.fill(); ctx.stroke();
    roundRect(ctx, CAFE_RIGHT - 18, FLOOR_1_Y - 154, 14, 146, 5); ctx.fill(); ctx.stroke();
    roundRect(ctx, CAFE_LEFT - 10, FLOOR_1_Y - 164, CAFE_RIGHT - CAFE_LEFT + 20, 16, 6); ctx.fill(); ctx.stroke();
  }

  ctx.fillStyle = isHaunted ? '#362252' : '#fff6e4';
  roundRect(ctx, CAFE_LEFT + 110, FLOOR_1_Y - 196, 280, 34, 11); ctx.fill();
  ctx.strokeStyle = isHaunted ? '#c78cff' : '#c9975b'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = isHaunted ? '#f5eaff' : '#4a3326'; ctx.font = '700 15px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(venue.wingSign || '☕ MOKKA CAFÉ 🥐', CAFE_LEFT + 250, FLOOR_1_Y - 179);
  ctx.restore();
}

function drawStaircase(ctx, botX, botY, topX, topY, venueId = 'villa') {
  ctx.save();
  const isOrnateIron = ['botanique', 'palace', 'louvre', 'trianon', 'palladian', 'trinity'].includes(venueId);
  const isStoneSpiral = ['lighthouse', 'dracula', 'haunted', 'graveyard', 'church', 'panopticon'].includes(venueId);
  const isModern = ['bauhaus', 'hundertwasser', 'loft'].includes(venueId);

  if (isStoneSpiral) {
    // Authentic Curved Stone & Cast-Iron Spiral Tower Staircase!
    const midX = (botX + topX) * 0.5;
    ctx.strokeStyle = '#3a3444'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(midX, botY); ctx.lineTo(midX, topY - 4); ctx.stroke();
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const sy = botY - (botY - topY) * t;
      const swing = Math.sin(t * Math.PI * 2.2) * 24;
      ctx.fillStyle = venueId === 'dracula' || venueId === 'haunted' ? '#6d5f80' : '#cfc6b8';
      ctx.strokeStyle = 'rgba(62, 48, 56, 0.6)'; ctx.lineWidth = 1.3;
      roundRect(ctx, midX + swing - 20, sy - 5, 40, 9, 4); ctx.fill(); ctx.stroke();
    }
    // Sweeping spiral iron handrail
    ctx.strokeStyle = '#3b3545'; ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const sx = midX + Math.sin(t * Math.PI * 2.2) * 28;
      const sy = botY - 26 - (botY - topY) * t;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Proper Architectural Banister Staircase (NO raw wooden ladder!)
  const railCol = isOrnateIron ? (venueId === 'botanique' ? '#4a7a60' : '#b88c3a') : (isModern ? '#546070' : '#9c6e46');
  const stepCol = isOrnateIron ? '#f2eadc' : (isModern ? '#e8d2b2' : '#e6be90');
  const carpetCol = venueId === 'palace' || venueId === 'louvre' ? '#c83e54' : (venueId === 'trinity' ? '#2e4a7d' : (venueId === 'botanique' ? '#589974' : null));

  // Solid side carriage stringers
  ctx.strokeStyle = railCol; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(botX - 28, botY); ctx.lineTo(topX - 28, topY + 6);
  ctx.moveTo(botX + 28, botY); ctx.lineTo(topX + 28, topY + 6);
  ctx.stroke();

  // Architectural treads with risers & optional grand carpet runner!
  for (let i = 0; i <= 11; i++) {
    const t = i / 11;
    const sx = botX + (topX - botX) * t, sy = botY - (botY - topY) * t;
    ctx.fillStyle = 'rgba(72, 52, 42, 0.22)';
    ctx.fillRect(sx - 28, sy + 2, 56, 8);
    ctx.fillStyle = stepCol;
    roundRect(ctx, sx - 30, sy - 6, 60, 10, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(95, 70, 56, 0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
    if (carpetCol) {
      ctx.fillStyle = carpetCol;
      ctx.fillRect(sx - 15, sy - 5, 30, 8);
    }
  }

  // Vertical balusters + raised architectural handrail!
  ctx.strokeStyle = railCol; ctx.lineWidth = 1.8;
  for (let i = 0; i <= 11; i += 2) {
    const t = i / 11;
    const sx = botX + (topX - botX) * t, sy = botY - (botY - topY) * t;
    ctx.beginPath();
    ctx.moveTo(sx - 27, sy - 4); ctx.lineTo(sx - 27, sy - 30);
    ctx.moveTo(sx + 27, sy - 4); ctx.lineTo(sx + 27, sy - 30);
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(botX - 27, botY - 30); ctx.lineTo(topX - 27, topY - 24);
  ctx.moveTo(botX + 27, botY - 30); ctx.lineTo(topX + 27, topY - 24);
  ctx.stroke();
  // Brass/wooden newel post finials at top & bottom!
  ctx.fillStyle = isOrnateIron ? '#ffd166' : railCol;
  [[botX - 27, botY - 32], [botX + 27, botY - 32], [topX - 27, topY - 26], [topX + 27, topY - 26]].forEach(([nx, ny]) => {
    ctx.beginPath(); ctx.arc(nx, ny, 4.5, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function drawInteriorDoors(ctx, state, venue) {
  if (venue.layout === 'openPark') return;
  const seen = new Set();
  const isGlass = ['botanique', 'bauhaus', 'loft'].includes(venue.id);
  const isDark  = ['dracula', 'haunted', 'panopticon'].includes(venue.id);
  const frameCol = isGlass ? '#58826b' : (isDark ? '#4a385e' : '#b88558');
  const leafCol  = isGlass ? 'rgba(204, 240, 232, 0.78)' : (isDark ? '#664e7d' : '#f2d8b4');

  ctx.save();
  for (const r of venue.rooms) {
    if (r.building === 'outdoor' || r.id === 'stairs0' || r.id === 'stairs1' || r.id === 'stairs_b') continue;
    for (const bx of [r.x1, r.x2]) {
      if (bx <= VILLA_LEFT + 6 || bx >= CAFE_RIGHT - 6) continue;
      const adj = venue.rooms.some(o => o.id !== r.id && o.floor === r.floor && (Math.abs(o.x1 - bx) < 8 || Math.abs(o.x2 - bx) < 8));
      if (!adj) continue;
      const key = `${r.floor}_${Math.round(bx / 12) * 12}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const fy = getFloorY(r.floor);
      const open = state.doorState?.[key]?.open || 0;
      const doorH = 122;
      const doorW = 14;

      // Arched/panelled architectural doorway cutout opening
      ctx.fillStyle = open > 0.08 ? 'rgba(38, 28, 32, 0.24)' : 'rgba(54, 38, 30, 0.14)';
      roundRect(ctx, bx - 7, fy - doorH, doorW, doorH + 4, 4); ctx.fill();

      // Door casing frame
      ctx.strokeStyle = frameCol; ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(bx - 7, fy + 4); ctx.lineTo(bx - 7, fy - doorH);
      ctx.lineTo(bx + 7, fy - doorH); ctx.lineTo(bx + 7, fy + 4);
      ctx.stroke();

      // Hinged door leaf swinging open in 2.5D perspective as characters pass through!
      const swingW = 4 + open * 36;
      const skewY  = open * 12;
      ctx.fillStyle = leafCol; ctx.strokeStyle = frameCol; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx - 5, fy - doorH + 2);
      ctx.lineTo(bx - 5 + swingW, fy - doorH + 2 + skewY);
      ctx.lineTo(bx - 5 + swingW, fy + 2 + skewY * 0.4);
      ctx.lineTo(bx - 5, fy + 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Brass doorknob!
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(bx - 5 + swingW * 0.78, fy - doorH * 0.46 + skewY * 0.65, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// =========================================================================
// 3/4 OBLIQUE VOLUMETRIC FURNITURE FOR ALL 5 VENUES!
// =========================================================================
function drawBox3D(ctx, x, y, w, h, d, topCol, frontCol, sideCol, r = 8) {
  const dx = d * 0.65, dy = -d * 0.52;
  ctx.save();
  ctx.fillStyle = 'rgba(62, 42, 32, 0.16)';
  ctx.beginPath(); ctx.ellipse(x + w * 0.52 + dx * 0.3, y + 3, w * 0.56, 7 + d * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.56)'; ctx.lineWidth = 1.4;

  ctx.fillStyle = topCol;
  ctx.beginPath(); ctx.moveTo(x + r * 0.4, y - h); ctx.lineTo(x + dx + r * 0.4, y - h + dy);
  ctx.lineTo(x + w + dx - r * 0.4, y - h + dy); ctx.lineTo(x + w - r * 0.4, y - h); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = sideCol;
  ctx.beginPath(); ctx.moveTo(x + w, y - h + r * 0.3); ctx.lineTo(x + w + dx, y - h + dy + r * 0.3);
  ctx.lineTo(x + w + dx, y + dy); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = frontCol;
  roundRect(ctx, x, y - h, w, h, r); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawSoftShadow(ctx, x, y, rx, ry) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, rx * 0.2, x, y, rx);
  g.addColorStop(0, 'rgba(62, 42, 32, 0.22)'); g.addColorStop(1, 'rgba(62, 42, 32, 0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSpriteAtFeet(ctx, img, cx, bottomY, targetH, flipX = 1) {
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const w = targetH * aspect;
  ctx.save();
  ctx.translate(cx, bottomY);
  if (flipX < 0) ctx.scale(-1, 1);
  ctx.drawImage(img, -w / 2, -targetH, w, targetH);
  ctx.restore();
  return { w, h: targetH };
}

function drawStation3D(ctx, st, state, nowSec) {
  ctx.save();
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.62)'; ctx.lineWidth = 1.5;
  const x = st.x, y = st.y, wf = state.worldFlags;

  switch (st.id) {
    // --- VILLA & SHARED FURNITURE ---
    case 'bed':
    case 'examBed': {
      const bedImg = getSpriteImage(st.id === 'examBed' ? 'furn_exam_bed' : 'furn_bed');
      if (bedImg) {
        drawSoftShadow(ctx, x + 2, y + 4, 82, 13);
        drawSpriteAtFeet(ctx, bedImg, x, y + 10, st.id === 'examBed' ? 118 : 128);
      } else {
        drawSoftShadow(ctx, x + 4, y + 2, 88, 13);
        drawBox3D(ctx, x - 80, y - 4, 22, 76, 16, '#dfb389', '#c9986d', '#ad7e55', 6);
        drawBox3D(ctx, x - 70, y - 4, 144, 22, 24, '#e6be96', '#d6a67a', '#b8885e', 6);
        drawBox3D(ctx, x - 66, y - 20, 136, 22, 22, '#fff9fc', st.id === 'examBed' ? '#e6f7ff' : '#f7eaf0', '#dce5ea', 9);
        ctx.fillStyle = '#fff'; roundRect(ctx, x - 62, y - 58, 42, 24, 12); ctx.fill(); ctx.stroke();
      }
      break;
    }
    case 'lamp': {
      const lampImg = getSpriteImage('furn_lamp');
      if (lampImg) {
        drawSoftShadow(ctx, x, y + 3, 20, 6);
        drawSpriteAtFeet(ctx, lampImg, x, y + 6, 114);
        if (wf.lampOn) {
          const lg = ctx.createRadialGradient(x, y - 92, 4, x, y - 82, 48);
          lg.addColorStop(0, 'rgba(255, 240, 160, 0.55)'); lg.addColorStop(1, 'rgba(255, 240, 160, 0)');
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x, y - 82, 48, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        drawSoftShadow(ctx, x, y + 2, 18, 5);
        ctx.fillStyle = '#d9aa7d'; roundRect(ctx, x - 14, y - 10, 28, 10, 5); ctx.fill(); ctx.stroke();
        ctx.fillRect(x - 3, y - 68, 6, 58);
        ctx.fillStyle = wf.lampOn ? '#fff2a6' : '#ffdce8';
        ctx.beginPath(); ctx.moveTo(x - 23, y - 62); ctx.lineTo(x - 14, y - 94); ctx.lineTo(x + 14, y - 94); ctx.lineTo(x + 23, y - 62); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      break;
    }
    case 'wardrobe': {
      const wardImg = getSpriteImage('furn_wardrobe');
      if (wardImg) {
        drawSoftShadow(ctx, x, y + 4, 42, 9);
        drawSpriteAtFeet(ctx, wardImg, x, y + 6, 146);
        if (wf.wardrobeOpen) {
          // Aesthetic-preserving open cupboard recess + shelves + swinging hinged door!
          ctx.fillStyle = '#5c424e'; ctx.strokeStyle = '#d49eb3'; ctx.lineWidth = 2;
          roundRect(ctx, x - 28, y - 118, 56, 98, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d4a373';
          ctx.fillRect(x - 26, y - 86, 52, 4); ctx.fillRect(x - 26, y - 52, 52, 4);
          // Swinging pastel wardrobe door panel on right hinge
          ctx.fillStyle = '#f9cedf'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x + 28, y - 118); ctx.lineTo(x + 56, y - 112);
          ctx.lineTo(x + 56, y - 14);  ctx.lineTo(x + 28, y - 20);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + 50, y - 64, 3, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        drawBox3D(ctx, x - 38, y - 2, 76, 128, 18, '#ffe6f0', '#f9cedf', '#e0afc2', 11);
      }
      break;
    }
    case 'bookshelf':
    case 'bookNook': {
      const shelfImg = getSpriteImage('furn_bookshelf');
      if (shelfImg) {
        drawSoftShadow(ctx, x, y + 4, 42, 9);
        drawSpriteAtFeet(ctx, shelfImg, x, y + 6, 134);
      } else {
        drawBox3D(ctx, x - 40, y - 2, 80, 118, 16, '#e6be94', '#d6a678', '#b8885c', 9);
        for (let row = 0; row < 3; row++) {
          const ry = y - 110 + row * 34;
          ctx.fillStyle = '#996a44'; roundRect(ctx, x - 33, ry, 66, 26, 4); ctx.fill();
          ['#ff85b3', '#7ce2c3', '#ffd166', '#89c8ff', '#b392ff', '#ff9a76'].forEach((col, b) => {
            ctx.fillStyle = col; roundRect(ctx, x - 29 + b * 10, ry + 5, 8.5, 20, 2); ctx.fill();
          });
        }
      }
      break;
    }
    case 'computer': {
      const pcImg = getSpriteImage('furn_pc');
      drawSoftShadow(ctx, x, y + 4, 56, 10);
      if (pcImg) {
        drawSpriteAtFeet(ctx, pcImg, x, y + 8, 118);
        // Live glowing animated computer game screen right inside the pastel cat-ear monitor!
        if (wf.pcOn !== false) {
          const gm = (wf.pcGame || 0) % 4;
          ctx.save();
          ctx.translate(x - 5, y - 92);
          ctx.rotate(-0.11);
          const bgCols = ['#1b2354', '#263859', '#2b1d4a', '#1d3c45'];
          ctx.fillStyle = bgCols[gm];
          roundRect(ctx, -14, -8, 28, 16, 2.5); ctx.fill();
          // Tiny animated game sprites!
          ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const gx = Math.sin(nowSec * 4.2) * 6;
          const gy = Math.cos(nowSec * 5.8) * 2.2;
          ctx.fillText(['👾', '🏎️', '🐉', '🐱'][gm], gx, gy);
          ctx.fillStyle = '#ffd166';
          ctx.beginPath(); ctx.arc(-gx * 0.65, -3, 1.8, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      } else {
        drawBox3D(ctx, x - 44, y - 2, 88, 56, 18, '#f0cc9e', '#d9a675', '#b88658', 7);
        drawBox3D(ctx, x - 24, y - 58, 48, 34, 8, '#ffc8dd', '#ff9ec4', '#d9789f', 6);
      }
      break;
    }
    case 'easel': {
      const easelImg = getSpriteImage('furn_easel');
      if (easelImg) {
        drawSoftShadow(ctx, x, y + 3, 36, 8);
        drawSpriteAtFeet(ctx, easelImg, x, y + 6, 140);
        // Composite live user-painted strokes cleanly onto the easel canvas!
        ctx.save();
        ctx.translate(x - 1, y - 92);
        ctx.rotate(0.06);
        ctx.beginPath(); roundRect(ctx, -18, -26, 36, 48, 3); ctx.clip();
        for (const s of wf.easelStrokes || []) {
          ctx.fillStyle = s.c;
          ctx.beginPath(); ctx.arc(-18 + s.x * 36, -26 + s.y * 48, s.r * 0.56, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      } else {
        drawSoftShadow(ctx, x, y + 2, 34, 7);
        ctx.strokeStyle = '#b48054'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - 24, y - 2); ctx.lineTo(x, y - 124); ctx.moveTo(x + 24, y - 2); ctx.lineTo(x, y - 124); ctx.stroke();
        ctx.fillStyle = '#fffdf8'; roundRect(ctx, x - 29, y - 112, 58, 62, 6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.save(); ctx.beginPath(); roundRect(ctx, x - 27, y - 110, 54, 58, 4); ctx.clip();
        for (const s of wf.easelStrokes || []) { ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(x - 29 + s.x * 58, y - 112 + s.y * 62, s.r * 0.76, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      break;
    }
    case 'sink': {
      const vanImg = getSpriteImage('furn_vanity');
      const running = !!(wf.sinkOn || wf.sinkRunning > 0);
      if (vanImg) {
        drawSoftShadow(ctx, x, y + 3, 34, 7);
        drawSpriteAtFeet(ctx, vanImg, x, y + 6, 134);
      } else {
        ctx.fillStyle = '#dff6ff'; ctx.beginPath(); ctx.arc(x, y - 96, 24, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#e0b85c'; ctx.lineWidth = 3.2; ctx.stroke();
        drawBox3D(ctx, x - 28, y - 2, 56, 52, 16, '#fffdf9', '#f2f7f6', '#d6e3e0', 8);
        ctx.strokeStyle = '#deb452'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 2, y - 58); ctx.lineTo(x + 2, y - 70); ctx.lineTo(x + 9, y - 70); ctx.stroke();
      }
      if (running) {
        // Soft stroke-free translucent faucet stream + pearlescent radial basin shimmer!
        const wg = ctx.createLinearGradient(x, y - 66, x, y - 47);
        wg.addColorStop(0, 'rgba(235, 250, 255, 0.78)'); wg.addColorStop(1, 'rgba(176, 224, 240, 0.32)');
        ctx.fillStyle = wg;
        const wob = Math.sin(nowSec * 18) * 0.7;
        ctx.beginPath();
        ctx.moveTo(x - 1.2, y - 66); ctx.lineTo(x + 1.2, y - 66);
        ctx.lineTo(x + 2.6 + wob, y - 47); ctx.lineTo(x - 2.6 + wob, y - 47);
        ctx.closePath(); ctx.fill();
        const rr = 6 + ((nowSec * 14) % 9);
        const rg = ctx.createRadialGradient(x, y - 47, 1, x, y - 47, rr);
        rg.addColorStop(0, 'rgba(255, 255, 255, 0.55)'); rg.addColorStop(1, 'rgba(176, 224, 240, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.ellipse(x, y - 47, rr, rr * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'toilet': {
      const looImg = getSpriteImage('furn_toilet');
      const flushing = (wf.toiletFlush || 0) > 0;
      const lidOpen = !!wf.toiletLidOpen || flushing;
      if (looImg) {
        drawSoftShadow(ctx, x, y + 3, 28, 7);
        drawSpriteAtFeet(ctx, looImg, x, y + 8, 86);
      } else {
        drawBox3D(ctx, x - 16, y - 32, 32, 32, 10, '#fff', '#f5f8f9', '#dce5e7', 6);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + 2, y - 28, 22, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        roundRect(ctx, x - 12, y - 20, 24, 20, 6); ctx.fill(); ctx.stroke();
      }
      // Clean soft swirling flush strictly clipped INSIDE the porcelain toilet bowl!
      if (lidOpen) {
        ctx.save();
        ctx.beginPath(); ctx.ellipse(x + 2, y - 35, 13, 4.8, 0, 0, Math.PI * 2);
        const bg = ctx.createRadialGradient(x + 2, y - 35, 1, x + 2, y - 35, 13);
        bg.addColorStop(0, 'rgba(210, 244, 252, 0.72)'); bg.addColorStop(1, 'rgba(148, 212, 232, 0.35)');
        ctx.fillStyle = bg; ctx.fill();
        ctx.clip();
        if (flushing) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 1.5;
          for (let s = 0; s < 3; s++) {
            const a = nowSec * 11 + s * 2.1;
            ctx.beginPath(); ctx.arc(x + 2, y - 35, 3 + s * 2.8, a, a + 1.3); ctx.stroke();
          }
        }
        ctx.restore();
      }
      break;
    }
    case 'bath': {
      const bathImg = getSpriteImage('furn_bath');
      const level = typeof wf.bathWaterLevel === 'number' ? wf.bathWaterLevel : (wf.bathFull ? 1 : 0);
      const plugged = wf.bathPlugged !== false;
      const tapOn = !!wf.bathTapOn;
      if (bathImg) {
        drawSoftShadow(ctx, x + 2, y + 4, 72, 12);
        drawSpriteAtFeet(ctx, bathImg, x, y + 10, 114);
      } else {
        drawSoftShadow(ctx, x + 4, y + 2, 76, 13);
        ctx.fillStyle = '#e7f2f4'; roundRect(ctx, x - 68, y - 62, 136, 52, 24); ctx.fill(); ctx.stroke();
      }
      drawBathWaterPlumbing(ctx, x, y, level, plugged, tapOn, nowSec, !!bathImg);
      break;
    }
    case 'shower': {
      // Gleaming Walk-In Glass Rain Shower Cabin (strictly clamped INSIDE room wall, soft mist droplets!)
      const on = !!wf.showerOn;
      const hw = 27;
      drawSoftShadow(ctx, x, y + 3, 30, 7);
      const tileG = ctx.createLinearGradient(x - hw, y - 148, x + hw, y - 6);
      tileG.addColorStop(0, '#e3faf7'); tileG.addColorStop(1, '#c4eee8');
      ctx.fillStyle = tileG; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      roundRect(ctx, x - hw, y - 148, hw * 2, 142, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(110, 175, 170, 0.25)'; ctx.lineWidth = 1;
      for (let ty = y - 134; ty < y - 12; ty += 16) { ctx.beginPath(); ctx.moveTo(x - hw + 2, ty); ctx.lineTo(x + hw - 2, ty); ctx.stroke(); }
      ctx.fillStyle = '#fffdf9'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      roundRect(ctx, x - hw - 2, y - 13, hw * 2 + 4, 13, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9aa8b4'; ctx.beginPath(); ctx.ellipse(x, y - 7, 6, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      // Brass vertical riser pipe + rainfall showerhead INSIDE glass frame!
      ctx.strokeStyle = '#dfb14b'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 16, y - 64); ctx.lineTo(x - 16, y - 138); ctx.lineTo(x + 2, y - 138); ctx.stroke();
      ctx.fillStyle = '#e8bf5a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(x + 2, y - 134, 11, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = on ? '#ff8474' : '#c6d4de';
      ctx.beginPath(); ctx.arc(x - 16, y - 70, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (on) {
        // Volumetric translucent rain-shower mist cone + crisp falling droplets + warm steam puffs!
        ctx.save();
        const mistG = ctx.createLinearGradient(x + 2, y - 130, x + 2, y - 10);
        mistG.addColorStop(0, 'rgba(155, 232, 255, 0.36)');
        mistG.addColorStop(0.65, 'rgba(142, 224, 255, 0.22)');
        mistG.addColorStop(1, 'rgba(180, 242, 255, 0.12)');
        ctx.fillStyle = mistG;
        ctx.beginPath();
        ctx.moveTo(x - 10, y - 132); ctx.lineTo(x + 14, y - 132);
        ctx.lineTo(x + 23, y - 11); ctx.lineTo(x - 19, y - 11);
        ctx.closePath(); ctx.fill();
        for (let i = 0; i < 8; i++) {
          const sx = x - 11 + i * 3.4;
          const phase = ((nowSec * 3.1 + i * 0.23) % 1);
          for (let d = 0; d < 4; d++) {
            const p = (phase + d * 0.25) % 1;
            const sy = (y - 128) + p * 116;
            ctx.fillStyle = `rgba(110, 214, 255, ${(1 - p * 0.45) * 0.72})`;
            ctx.beginPath(); ctx.ellipse(sx, sy, 1.5, 6.2, 0.04, 0, Math.PI * 2); ctx.fill();
          }
        }
        // Soft warm rising steam puffs inside the glass cabin
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        for (let st = 0; st < 3; st++) {
          const sp = ((nowSec * 0.65 + st * 0.33) % 1);
          ctx.globalAlpha = (1 - sp) * 0.42;
          ctx.beginPath(); ctx.arc(x - 8 + st * 9, y - 44 - sp * 78, 7 + sp * 6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(130, 226, 255, 0.38)';
        ctx.beginPath(); ctx.ellipse(x + 2, y - 9, 22, 4.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // Subtle frosted glass highlight + twin brass door hinges on cabin frame
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(x - hw + 6, y - 144); ctx.lineTo(x - hw + 17, y - 144);
      ctx.lineTo(x - hw + 5, y - 40); ctx.lineTo(x - hw + 3, y - 40);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d4a648';
      roundRect(ctx, x + hw - 4, y - 124, 5, 11, 2); ctx.fill();
      roundRect(ctx, x + hw - 4, y - 46, 5, 11, 2); ctx.fill();
      break;
    }
    case 'fridge': {
      const fridgeImg = getSpriteImage('furn_fridge');
      if (fridgeImg) {
        drawSoftShadow(ctx, x + 2, y + 4, 48, 10);
        drawSpriteAtFeet(ctx, fridgeImg, x, y + 6, 158);
        if (wf.fridgeOpen) {
          // Aesthetic-preserving illuminated chilled interior shelves + swinging mint door!
          const fg = ctx.createLinearGradient(x, y - 134, x, y - 16);
          fg.addColorStop(0, '#fffce6'); fg.addColorStop(1, '#dcf6f0');
          ctx.fillStyle = fg; ctx.strokeStyle = '#6bc7ae'; ctx.lineWidth = 2;
          roundRect(ctx, x - 30, y - 132, 60, 114, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(130, 212, 200, 0.65)';
          ctx.fillRect(x - 28, y - 96, 56, 4); ctx.fillRect(x - 28, y - 60, 56, 4);
          // Hinged open mint fridge door
          ctx.fillStyle = '#90e3cc'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x + 30, y - 132); ctx.lineTo(x + 62, y - 124);
          ctx.lineTo(x + 62, y - 10);  ctx.lineTo(x + 30, y - 18);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff'; roundRect(ctx, x + 53, y - 82, 4.5, 24, 2); ctx.fill();
        }
      } else {
        drawBox3D(ctx, x - 40, y - 2, 80, 148, 20, '#b3f0df', '#90e3cc', '#6bc7ae', 16);
      }
      break;
    }
    case 'stove': {
      const stoveImg = getSpriteImage('furn_stove');
      const ovenOn = wf.ovenOn !== false;
      if (stoveImg) {
        drawSoftShadow(ctx, x + 2, y + 4, 48, 10);
        drawSpriteAtFeet(ctx, stoveImg, x, y + 8, 118);
      } else {
        drawBox3D(ctx, x - 44, y - 2, 88, 84, 22, '#ffd5c2', '#ffb89c', '#e59a7d', 10);
        ctx.fillStyle = '#4e3f4c'; roundRect(ctx, x - 31, y - 54, 62, 38, 7); ctx.fill();
        ctx.fillStyle = '#4c4559'; ctx.beginPath(); ctx.ellipse(x, y - 94, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Clear Oven ON / OFF visual state: warm glowing amber window & burner coils vs dark cool glass!
      ctx.save();
      if (ovenOn) {
        const pulse = 0.78 + 0.22 * Math.sin(nowSec * 5.2);
        const og = ctx.createRadialGradient(x, y - 34, 4, x, y - 34, 34);
        og.addColorStop(0, `rgba(255, 228, 118, ${0.88 * pulse})`);
        og.addColorStop(0.6, `rgba(255, 132, 54, ${0.62 * pulse})`);
        og.addColorStop(1, 'rgba(255, 92, 38, 0)');
        ctx.fillStyle = og;
        roundRect(ctx, x - 26, y - 52, 52, 34, 6); ctx.fill();
        // Glowing red-orange stovetop burner coils
        ctx.fillStyle = `rgba(255, 108, 48, ${0.72 * pulse})`;
        ctx.beginPath(); ctx.ellipse(x - 16, y - 76, 11, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 16, y - 76, 11, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        // Rising heat shimmer waves
        ctx.strokeStyle = 'rgba(255, 230, 175, 0.58)'; ctx.lineWidth = 1.6;
        for (let w = 0; w < 3; w++) {
          const wx = x - 16 + w * 16;
          ctx.beginPath();
          ctx.moveTo(wx, y - 82);
          ctx.quadraticCurveTo(wx + Math.sin(nowSec * 6 + w) * 5, y - 94, wx, y - 106);
          ctx.stroke();
        }
        // Bright green ON indicator dot
        ctx.fillStyle = '#4be08a'; ctx.beginPath(); ctx.arc(x + 28, y - 62, 3.6, 0, Math.PI * 2); ctx.fill();
      } else {
        // Cool darkened oven glass + subtle OFF indicator
        ctx.fillStyle = 'rgba(34, 38, 52, 0.62)';
        roundRect(ctx, x - 24, y - 50, 48, 30, 5); ctx.fill();
        ctx.fillStyle = '#9aa0b0'; ctx.beginPath(); ctx.arc(x + 28, y - 62, 3.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      break;
    }
    case 'toaster':
      drawBox3D(ctx, x - 24, y - 2, 48, 62, 18, '#fff4e3', '#f2dfc4', '#d8bfa0', 7);
      drawBox3D(ctx, x - 16, y - 64, 32, 22, 10, '#ffe494', '#ffd166', '#e0b044', 7);
      if (wf.toasterPop > 0) { ctx.fillStyle = '#e59a42'; roundRect(ctx, x - 10, y - 98, 20, 14, 4); ctx.fill(); ctx.stroke(); }
      break;
    case 'microwave': {
      // Interactive Retro Pastel Countertop Microwave (Open -> Drop Food -> Glow & Spin -> DING! Steaming Hot!)
      drawBox3D(ctx, x - 30, y - 2, 60, 56, 18, '#fff4e3', '#efd9bd', '#d4b898', 7);
      drawBox3D(ctx, x - 28, y - 58, 56, 38, 16, '#c8f2e8', '#9ee6d4', '#76c7b4', 8);
      const cooking = (wf.microwaveCooking || 0) > 0;
      // Interior oven window
      ctx.fillStyle = cooking ? '#ffe588' : (wf.microwaveOpen ? '#4a3d4e' : '#3a4254');
      roundRect(ctx, x - 23, y - 90, 34, 26, 5); ctx.fill(); ctx.stroke();
      if (cooking && wf.microwaveItem && PROP_BY_KIND[wf.microwaveItem]) {
        // Spinning dish inside glowing warm microwave!
        ctx.save();
        ctx.translate(x - 6, y - 76);
        ctx.scale(Math.cos(nowSec * 6), 1);
        ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(PROP_BY_KIND[wf.microwaveItem].emoji, 0, 0);
        ctx.restore();
        // Progress bar along top of window
        const pct = Math.max(0, Math.min(1, 1 - wf.microwaveCooking / 3.2));
        ctx.fillStyle = '#ff7eb6'; ctx.fillRect(x - 21, y - 94, 30 * pct, 3.5);
      } else if (wf.microwaveOpen) {
        // Swinging open microwave door on left hinge!
        ctx.fillStyle = 'rgba(204, 240, 232, 0.85)'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x - 23, y - 90); ctx.lineTo(x - 42, y - 84);
        ctx.lineTo(x - 42, y - 58); ctx.lineTo(x - 23, y - 64);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // Control keypad & digital LED readout
      ctx.fillStyle = '#2d3b38'; roundRect(ctx, x + 14, y - 90, 11, 8, 2); ctx.fill();
      ctx.fillStyle = cooking ? '#5ef5a8' : '#94d4c4'; ctx.font = '700 6px monospace'; ctx.textAlign = 'center';
      ctx.fillText(cooking ? Math.ceil(wf.microwaveCooking) + 's' : 'OK', x + 19.5, y - 84);
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + 19.5, y - 72, 3.5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'table':
    case 'bistro':
    case 'schoolDesk': {
      const tblImg = getSpriteImage('furn_table');
      if (tblImg) {
        drawSoftShadow(ctx, x, y + 4, 62, 11);
        drawSpriteAtFeet(ctx, tblImg, x, y + 10, 100);
      } else {
        drawSoftShadow(ctx, x, y + 3, 70, 11);
        drawBox3D(ctx, x - 62, y - 16, 22, 46, 10, '#ffe394', st.id === 'bistro' ? '#7ce2c3' : '#ffd166', '#c8a650', 6);
        drawBox3D(ctx, x + 40, y - 16, 22, 46, 10, '#ffe394', st.id === 'bistro' ? '#7ce2c3' : '#ffd166', '#c8a650', 6);
        ctx.fillStyle = '#b98253'; ctx.fillRect(x - 6, y - 48, 12, 46);
        ctx.fillStyle = '#efc596'; ctx.beginPath(); ctx.ellipse(x, y - 50, 56, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      break;
    }
    case 'sofa': {
      const sofaImg = getSpriteImage('furn_sofa');
      if (sofaImg) {
        drawSoftShadow(ctx, x + 2, y + 4, 82, 13);
        drawSpriteAtFeet(ctx, sofaImg, x, y + 10, 108);
      } else {
        drawSoftShadow(ctx, x + 4, y + 3, 90, 13);
        drawBox3D(ctx, x - 76, y - 26, 152, 48, 18, '#ffb8a9', '#f79683', '#dd7d6b', 16);
        drawBox3D(ctx, x - 68, y - 4, 136, 30, 22, '#ffc9bc', '#fba997', '#e08b7a', 11);
        drawBox3D(ctx, x - 82, y - 4, 20, 44, 20, '#f7a696', '#eb8472', '#cf6c5b', 9);
        drawBox3D(ctx, x + 62, y - 4, 20, 44, 20, '#f7a696', '#eb8472', '#cf6c5b', 9);
        ctx.fillStyle = '#ffd670'; roundRect(ctx, x - 50, y - 62, 28, 24, 9); ctx.fill(); ctx.stroke();
      }
      break;
    }
    case 'tv': {
      const tvImg = getSpriteImage('furn_tv');
      const ch = (wf.tvChannel || 0) % 6;
      const drawLiveChannel = (cx, cy, w, h, rot) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.beginPath(); roundRect(ctx, -w / 2, -h / 2, w, h, 4); ctx.clip();
        if (!wf.tvOn) {
          ctx.fillStyle = '#2d303e'; ctx.fillRect(-w / 2, -h / 2, w, h);
        } else {
          const bgs = ['#181f4d', '#ffe0f0', '#fff0b8', '#1c426e', '#145878', '#2c1f4d'];
          ctx.fillStyle = bgs[ch]; ctx.fillRect(-w / 2, -h / 2, w, h);
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          if (ch === 0) {
            // CH1: Space Quest (orbiting rocket + golden stars)
            ctx.fillStyle = '#fff5a6'; ctx.fillRect(-12, -7, 2, 2); ctx.fillRect(10, -5, 2, 2); ctx.fillRect(-5, 6, 2, 2);
            ctx.font = '13px sans-serif'; ctx.fillText('🚀', Math.cos(nowSec * 3) * 8, Math.sin(nowSec * 4) * 3);
          } else if (ch === 1) {
            // CH2: Kitty Comedy (cat chasing yarn)
            ctx.font = '12px sans-serif'; ctx.fillText('🐱', Math.sin(nowSec * 3.5) * 6 - 3, 1);
            ctx.fillText('🧶', Math.sin(nowSec * 3.5 + 1.2) * 8 + 5, 3);
          } else if (ch === 2) {
            // CH3: Mokka Bake-Off
            ctx.font = '14px sans-serif'; ctx.fillText('🧁', 0, Math.sin(nowSec * 4.5) * 2.5);
            ctx.font = '8px sans-serif'; ctx.fillText('✨', -11, -4); ctx.fillText('✨', 11, -4);
          } else if (ch === 3) {
            // CH4: Mokka Live News (anchor + red scrolling breaking news ticker!)
            ctx.font = '12px sans-serif'; ctx.fillText('👩‍💼', 0, -2);
            ctx.fillStyle = '#e53935'; ctx.fillRect(-w / 2, h / 2 - 7, w, 7);
            ctx.fillStyle = '#fff'; ctx.font = '700 5.5px sans-serif';
            const tx = ((nowSec * 18) % (w + 30)) - (w / 2 + 15);
            ctx.fillText('LIVE MOKKA NEWS', -tx, h / 2 - 3.2);
          } else if (ch === 4) {
            // CH5: Ocean Planet (swimming whale + bubbles)
            ctx.font = '13px sans-serif'; ctx.fillText('🐳', Math.sin(nowSec * 2) * 7, 1);
            ctx.fillStyle = '#99f0ff'; ctx.beginPath(); ctx.arc(8, -5 - ((nowSec * 8) % 6), 1.8, 0, Math.PI * 2); ctx.fill();
          } else {
            // CH6: Ballet & Music
            ctx.font = '13px sans-serif'; ctx.fillText('🩰', Math.sin(nowSec * 3) * 5, 1);
            ctx.fillStyle = '#ff9ec4'; ctx.font = '700 9px sans-serif'; ctx.fillText('♪', -10, -4 + Math.cos(nowSec * 5) * 2);
          }
          // Tiny glowing channel badge
          ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(w / 2 - 13, -h / 2 + 1, 12, 6);
          ctx.fillStyle = '#ffd166'; ctx.font = '700 5px sans-serif'; ctx.fillText(`C${ch + 1}`, w / 2 - 7, -h / 2 + 4.3);
        }
        ctx.restore();
      };
      if (tvImg) {
        drawSoftShadow(ctx, x, y + 4, 52, 10);
        drawSpriteAtFeet(ctx, tvImg, x, y + 8, 114);
        drawLiveChannel(x + 2, y - 78, 36, 24, -0.07);
      } else {
        drawBox3D(ctx, x - 32, y - 2, 64, 40, 16, '#e6be94', '#d4a373', '#b58458', 7);
        drawBox3D(ctx, x - 34, y - 42, 68, 50, 14, '#9fd9ed', '#7ec8e3', '#5fa9c4', 12);
        drawLiveChannel(x, y - 67, 52, 34, 0);
      }
      break;
    }
    case 'radio': {
      const radImg = getSpriteImage('furn_radio');
      if (radImg) {
        drawSoftShadow(ctx, x, y + 3, 34, 7);
        drawSpriteAtFeet(ctx, radImg, x, y + 6, 94);
        if (wf.radioOn) {
          ctx.fillStyle = '#ff7eb6'; ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('♪', x + Math.sin(nowSec * 5) * 14, y - 92 - ((nowSec * 22) % 18));
        }
      } else {
        drawBox3D(ctx, x - 26, y - 2, 52, 50, 16, '#f0cc9e', '#e3b888', '#c49664', 8);
        drawBox3D(ctx, x - 25, y - 52, 50, 32, 10, wf.radioOn ? '#80e8cd' : '#a4c4d4', wf.radioOn ? '#5cd6b8' : '#85a9bd', '#5f8699', 8);
        ctx.fillStyle = '#363b4d'; ctx.beginPath(); ctx.arc(x - 11, y - 68, 7.5, 0, Math.PI * 2); ctx.arc(x + 11, y - 68, 7.5, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'catTree': {
      const catImg = getSpriteImage('furn_cattree');
      if (catImg) {
        drawSoftShadow(ctx, x, y + 3, 38, 8);
        drawSpriteAtFeet(ctx, catImg, x, y + 6, 130);
      } else {
        drawBox3D(ctx, x - 28, y - 2, 56, 12, 16, '#fff2df', '#ebd4b6', '#cfb392', 6);
        ctx.fillStyle = '#d6b282'; roundRect(ctx, x - 8, y - 70, 16, 58, 6); ctx.fill(); ctx.stroke();
        drawBox3D(ctx, x - 30, y - 64, 60, 14, 16, '#fff0f6', '#ffdce9', '#e3b8c9', 8);
      }
      break;
    }
    case 'mailbox':
      ctx.fillStyle = '#a67452'; roundRect(ctx, x - 5, y - 62, 10, 62, 4); ctx.fill(); ctx.stroke();
      drawBox3D(ctx, x - 18, y - 58, 36, 26, 12, '#ffa3c8', '#ff7eb6', '#e05f96', 10);
      if (wf.mailboxFlag) { ctx.fillStyle = '#ff5c77'; roundRect(ctx, x + 16, y - 102, 14, 12, 3); ctx.fill(); }
      break;
    case 'flowers': {
      drawBox3D(ctx, x - 46, y - 2, 92, 22, 14, '#d99e6c', '#c48658', '#a36b42', 7);
      const bloom = Math.max(0.28, wf.flowerBloom || 0.55);
      ['#ff85b3', '#ffd166', '#b392ff', '#ff9a76', '#6ec6ff'].forEach((col, i) => {
        const fx = x - 34 + i * 17, h = 16 + bloom * 34 + (i % 2) * 8, sway = Math.sin(nowSec * 2.2 + i) * 3;
        ctx.strokeStyle = '#4aad64'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(fx, y - 22); ctx.quadraticCurveTo(fx + sway, y - 22 - h / 2, fx + sway, y - 22 - h); ctx.stroke();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(fx + sway, y - 22 - h, 6 + bloom * 5, 0, Math.PI * 2); ctx.fill();
      });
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
    case 'espresso':
    case 'lunchBar':
    case 'reception': {
      const espImg = st.id === 'espresso' ? getSpriteImage('furn_espresso') : null;
      if (espImg) {
        drawSoftShadow(ctx, x + 2, y + 4, 72, 12);
        drawSpriteAtFeet(ctx, espImg, x, y + 10, 120);
      } else {
        drawBox3D(ctx, x - 56, y - 2, 112, 60, 22, '#fff9ee', '#d9a777', '#ba885b', 8);
        if (st.id === 'espresso') {
          drawBox3D(ctx, x - 32, y - 62, 52, 46, 14, '#ff9c8f', '#f2786a', '#d15a4d', 9);
          ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x - 6, y - 92, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(st.id === 'lunchBar' ? '🍱 🍕 🍎' : '💻 📋 🪴', x, y - 72);
        }
      }
      break;
    }
    case 'bakery':
    case 'cottonCandy': {
      const bakImg = getSpriteImage('furn_bakery');
      if (bakImg) {
        drawSoftShadow(ctx, x, y + 4, 56, 10);
        drawSpriteAtFeet(ctx, bakImg, x, y + 8, 118);
      } else {
        drawBox3D(ctx, x - 52, y - 2, 104, 54, 22, '#f7d8b5', st.id === 'cottonCandy' ? '#ffb6d9' : '#e3b688', '#c49668', 8);
        drawBox3D(ctx, x - 48, y - 56, 96, 44, 18, 'rgba(235,250,255,0.72)', 'rgba(218,245,255,0.65)', 'rgba(186,225,240,0.58)', 10);
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(st.id === 'cottonCandy' ? '🍭 🧁 🍦' : '🧁 🥐 🍩', x, y - 70);
      }
      break;
    }
    case 'telescope':
      drawSoftShadow(ctx, x, y + 2, 26, 6);
      ctx.strokeStyle = '#996b47'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(x - 20, y - 2); ctx.lineTo(x, y - 74); ctx.moveTo(x + 20, y - 2); ctx.lineTo(x, y - 74); ctx.stroke();
      ctx.save(); ctx.translate(x, y - 78); ctx.rotate(-0.42);
      ctx.fillStyle = '#ffd670'; roundRect(ctx, -30, -10, 66, 20, 8); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    case 'lounger':
      drawSoftShadow(ctx, x, y + 2, 74, 10);
      if (state.venueType === 'haunted' || state.venueType === 'dracula') {
        // Gothic Velvet Stargazer Chaise + Glowing Wrought-Iron Moon Lantern (NO pink café parasol!)
        ctx.strokeStyle = '#3a2c44'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + 50, y - 4); ctx.lineTo(x + 50, y - 112); ctx.quadraticCurveTo(x + 50, y - 126, x + 36, y - 124); ctx.stroke();
        // Warm golden lantern glow
        const lg = ctx.createRadialGradient(x + 34, y - 108, 3, x + 34, y - 108, 32);
        lg.addColorStop(0, 'rgba(255, 220, 130, 0.55)'); lg.addColorStop(1, 'rgba(255, 220, 130, 0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x + 34, y - 108, 32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe599'; ctx.strokeStyle = '#3a2c44'; ctx.lineWidth = 1.6;
        roundRect(ctx, x + 26, y - 118, 16, 20, 5); ctx.fill(); ctx.stroke();
        // Plum velvet stargazer chaise with carved mahogany frame
        drawBox3D(ctx, x - 62, y - 6, 118, 24, 16, '#7a4576', '#5b3058', '#3c1e3b', 11);
        ctx.fillStyle = '#9c5a8e'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        roundRect(ctx, x - 62, y - 34, 28, 22, 10); ctx.fill(); ctx.stroke();
      } else {
        ctx.strokeStyle = '#ba8556'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(x + 48, y - 4); ctx.lineTo(x + 48, y - 118); ctx.stroke();
        ctx.fillStyle = '#ff8bb8'; ctx.beginPath(); ctx.arc(x + 48, y - 102, 54, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        drawBox3D(ctx, x - 62, y - 6, 120, 26, 18, '#a4f0d8', '#7ce2c3', '#5ac4a3', 12);
      }
      break;

    // --- SCHOOL STATIONS ---
    case 'chalkboard': {
      const cbImg = getSpriteImage('furn_chalkboard');
      const drawChalkContent = (bx, by, bw, bh) => {
        ctx.save();
        ctx.beginPath(); roundRect(ctx, bx, by, bw, bh, 4); ctx.clip();
        ctx.fillStyle = '#2d4d3e'; ctx.fillRect(bx, by, bw, bh);
        // Freehand chalk drawings!
        for (const stroke of (wf.chalkDrawing || [])) {
          if (!Array.isArray(stroke.pts) || stroke.pts.length < 2) continue;
          ctx.strokeStyle = stroke.c || '#ffffff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath();
          stroke.pts.forEach(([px, py], i) => {
            const sx = bx + px * bw, sy = by + py * bh;
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          });
          ctx.stroke();
        }
        // Written chalk text auto-wrapped & auto-fitted strictly inside blackboard width!
        const txt = wf.chalkText || ['2 + 2 = 4 ✨', '🪐 ☀️ 🌍 🌙', '🌈 Art Day!', '🎵 Do Re Mi'][(wf.chalkLesson || 0) % 4];
        if (txt) {
          ctx.fillStyle = '#fff9ee';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const fs = 9.5;
          ctx.font = `700 ${fs}px Fredoka, sans-serif`;
          const words = String(txt).replace(/\n/g, ' \n ').split(' ');
          const wrapped = [];
          let cur = '';
          for (const w of words) {
            if (w === '\n') { if (cur) wrapped.push(cur); cur = ''; continue; }
            const cand = cur ? `${cur} ${w}` : w;
            if (ctx.measureText(cand).width > bw - 10 && cur) { wrapped.push(cur); cur = w; }
            else cur = cand;
          }
          if (cur) wrapped.push(cur);
          const lines = wrapped.slice(0, 3);
          lines.forEach((ln, idx) => {
            ctx.fillText(ln, bx + bw / 2, by + bh / 2 + (idx - (lines.length - 1) / 2) * (fs + 3.5));
          });
        }
        ctx.restore();
      };
      if (cbImg) {
        drawSoftShadow(ctx, x, y + 4, 58, 9);
        drawSpriteAtFeet(ctx, cbImg, x, y + 6, 132);
        drawChalkContent(x - 42, y - 106, 84, 54);
      } else {
        drawBox3D(ctx, x - 66, y - 28, 132, 88, 8, '#d9ab7e', '#385c4a', '#2b4739', 8);
        drawChalkContent(x - 58, y - 108, 116, 72);
      }
      break;
    }
    case 'schoolBell': {
      // Mounted brass bell hanging from timber ceiling bracket with braided pull-rope & tassel (grander in Village Church!)
      const isChurch = state.venueType === 'church';
      const bs = isChurch ? 1.42 : 1.0;
      ctx.save();
      ctx.strokeStyle = '#7c5538'; ctx.lineWidth = isChurch ? 6.5 : 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - 246); ctx.lineTo(x, y - 98); ctx.stroke();
      // Timber beam yoke
      ctx.fillStyle = '#6f482c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      roundRect(ctx, x - 22 * bs, y - 106, 44 * bs, 10, 4); ctx.fill(); ctx.stroke();
      // Braided pull-rope hanging down to reachable height + crimson tassel
      ctx.strokeStyle = '#c89b6e'; ctx.lineWidth = isChurch ? 3.5 : 2.6;
      ctx.beginPath(); ctx.moveTo(x, y - 64); ctx.quadraticCurveTo(x + 4, y - 40, x, y - 20); ctx.stroke();
      ctx.fillStyle = '#d9485f';
      ctx.beginPath(); ctx.arc(x, y - 18, isChurch ? 6 : 4.5, 0, Math.PI * 2); ctx.fill();
      // Gleaming gilded brass bell body + clapper
      ctx.fillStyle = '#d49a36'; ctx.beginPath(); ctx.arc(x, y - 60, 5.5 * bs, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x, y - 82, 16 * bs, Math.PI, 0);
      ctx.lineTo(x + 21 * bs, y - 62);
      ctx.lineTo(x - 21 * bs, y - 62);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'chemLab': {
      const chemImg = getSpriteImage('furn_chemlab');
      if (chemImg) {
        drawSoftShadow(ctx, x, y + 4, 62, 10);
        drawSpriteAtFeet(ctx, chemImg, x, y + 8, 118);
      } else {
        drawBox3D(ctx, x - 60, y - 2, 120, 60, 20, '#eef7fa', '#c5dfe8', '#9ec2cf', 8);
        ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🧪 ⚗️ 🔬', x, y - 72);
      }
      break;
    }
    case 'globe':
      drawSoftShadow(ctx, x, y + 2, 24, 6);
      ctx.fillStyle = '#ba8556'; roundRect(ctx, x - 18, y - 12, 36, 12, 5); ctx.fill();
      ctx.fillStyle = '#6ec6ff'; ctx.beginPath(); ctx.arc(x, y - 52, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6fd48c'; ctx.beginPath(); ctx.arc(x - 7, y - 56, 11, 0, Math.PI * 2); ctx.arc(x + 10, y - 46, 9, 0, Math.PI * 2); ctx.fill();
      break;
    case 'lockers':
      ['#ff85b3', '#ffd166', '#7ce2c3'].forEach((col, i) => {
        drawBox3D(ctx, x - 54 + i * 36, y - 2, 34, 134, 16, col, col, '#8c7a85', 6);
        if (wf.lockersOpen) { ctx.fillStyle = '#3d344a'; roundRect(ctx, x - 50 + i * 36, y - 126, 26, 114, 4); ctx.fill(); }
      });
      break;
    case 'piano': {
      const pnoImg = getSpriteImage('furn_piano');
      if (pnoImg) {
        drawSoftShadow(ctx, x, y + 4, 62, 10);
        drawSpriteAtFeet(ctx, pnoImg, x, y + 8, 124);
      } else {
        drawBox3D(ctx, x - 60, y - 2, 120, 76, 22, '#4e455c', '#3d344a', '#2b2436', 10);
        ctx.fillStyle = '#ffffff'; roundRect(ctx, x - 50, y - 48, 100, 16, 4); ctx.fill();
        ctx.fillStyle = '#2b2436'; for (let k = 0; k < 7; k++) ctx.fillRect(x - 42 + k * 13, y - 48, 6, 10);
      }
      break;
    }
    case 'stageMic':
      drawBox3D(ctx, x - 52, y - 2, 104, 22, 20, '#ffd6e8', '#ff9ec4', '#d9789f', 8);
      ctx.strokeStyle = '#554d5c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.lineTo(x, y - 92); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y - 96, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    case 'hoop':
      ctx.strokeStyle = '#6c7a89'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 140); ctx.stroke();
      ctx.fillStyle = '#fff9ee'; roundRect(ctx, x - 34, y - 156, 68, 46, 6); ctx.fill(); ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = '#ff944d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 16, y - 118); ctx.lineTo(x + 16, y - 118); ctx.stroke();
      break;

    // --- HOSPITAL STATIONS ---
    case 'xray': {
      const xrImg = getSpriteImage('furn_xray');
      if (xrImg) {
        drawSoftShadow(ctx, x, y + 4, 44, 9);
        drawSpriteAtFeet(ctx, xrImg, x, y + 6, 148);
      } else {
        drawBox3D(ctx, x - 56, y - 34, 112, 86, 8, '#dcebf2', '#1f3247', '#162436', 8);
        ctx.fillStyle = '#8ef5ff'; ctx.font = '32px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(['❤️', '🐱', '⭐'][wf.xraySlide % 3], x, y - 78);
      }
      break;
    }
    case 'heartMon':
      drawBox3D(ctx, x - 26, y - 2, 52, 88, 14, '#eef7fa', '#d8eaf0', '#b5ced6', 8);
      ctx.fillStyle = '#1b3834'; roundRect(ctx, x - 20, y - 82, 40, 28, 5); ctx.fill();
      ctx.strokeStyle = '#45f5a8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 16, y - 68); ctx.lineTo(x - 6, y - 68); ctx.lineTo(x, y - 78 + Math.sin(nowSec * 10) * 4); ctx.lineTo(x + 6, y - 60); ctx.lineTo(x + 16, y - 68); ctx.stroke();
      break;
    case 'crib':
    case 'crib2': {
      const cribImg = getSpriteImage('furn_crib');
      if (cribImg) {
        drawSoftShadow(ctx, x, y + 4, 60, 10);
        drawSpriteAtFeet(ctx, cribImg, x, y + 8, 128);
      } else {
        drawBox3D(ctx, x - 58, y - 16, 116, 56, 20, '#fff5fa', '#ffdce9', '#e5b8c9', 10);
      }
      // Revolving overhead Lullaby Star & Moon Baby Mobile!
      ctx.save();
      ctx.strokeStyle = '#d9a47c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 42, y - 82); ctx.quadraticCurveTo(x - 42, y - 134, x, y - 132); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y - 132, 4.5, 0, Math.PI * 2); ctx.fill();
      for (let m = 0; m < 3; m++) {
        const ma = nowSec * 1.6 + m * (Math.PI * 2 / 3);
        const mx = x + Math.cos(ma) * 24;
        const my = y - 114 + Math.sin(ma) * 5;
        ctx.strokeStyle = 'rgba(180, 145, 165, 0.7)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(x, y - 130); ctx.lineTo(mx, my); ctx.stroke();
        ctx.fillStyle = ['#ffd166', '#ff9ec4', '#7ce5ff'][m];
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(mx, my + 4, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'ballPit': {
      // Soft Pastel Octagonal Nursery Ball Pit overflowing with Animated Bouncing Rainbow Balls!
      drawSoftShadow(ctx, x, y + 5, 92, 14);
      ctx.save();
      const bounceBoost = (wf.ballPitBounce || 0) > 0 ? 7.5 : 2.2;
      // Back padded mint-pink rim
      ctx.fillStyle = '#fde6f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      roundRect(ctx, x - 86, y - 62, 172, 54, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dbeafe';
      roundRect(ctx, x - 78, y - 54, 156, 38, 12); ctx.fill();
      // Back layer of colourful bouncy balls!
      const bCols = ['#ff6b9d', '#ffd166', '#4ade80', '#38bdf8', '#c084fc', '#fb923c', '#f472b6'];
      for (let i = 0; i < 16; i++) {
        const bx = x - 68 + (i % 8) * 19 + (Math.floor(i / 8) * 7);
        const by = y - 40 - Math.floor(i / 8) * 9 - Math.abs(Math.sin(nowSec * (bounceBoost > 4 ? 7.5 : 3.2) + i * 1.1)) * bounceBoost;
        ctx.fillStyle = bCols[i % bCols.length]; ctx.strokeStyle = 'rgba(65, 42, 34, 0.55)'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(bx, by, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(bx - 3.2, by - 3.2, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      break;
    }
    case 'rockingHorse': {
      // Adorable Hand-Carved Pastel Nursery Rocking Horse swaying on wooden rockers!
      drawSoftShadow(ctx, x, y + 4, 48, 8);
      ctx.save();
      const rockAmp = (wf.horseRock || 0) > 0 ? 0.22 : 0.05;
      const rockAng = Math.sin(nowSec * ((wf.horseRock || 0) > 0 ? 6.4 : 2.2)) * rockAmp;
      ctx.translate(x, y - 6);
      ctx.rotate(rockAng);
      // Curved wooden rocker bow
      ctx.strokeStyle = '#c88c58'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-46, -6); ctx.quadraticCurveTo(0, 12, 46, -6); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-48, -9); ctx.quadraticCurveTo(0, 8, 48, -9); ctx.stroke();
      // Wooden legs
      ctx.fillStyle = '#fff5e8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      roundRect(ctx, -26, -34, 11, 32, 4); ctx.fill(); ctx.stroke();
      roundRect(ctx, 15, -34, 11, 32, 4); ctx.fill(); ctx.stroke();
      // Cute plump horse body + mint polka-dot saddle
      ctx.fillStyle = '#fff7ee';
      roundRect(ctx, -32, -58, 64, 30, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff9ec4';
      roundRect(ctx, -14, -60, 28, 16, 6); ctx.fill(); ctx.stroke();
      // Fluffy yarn tail
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.ellipse(-36, -46, 9, 13, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Neck & sweet smiling pony head
      ctx.fillStyle = '#fff7ee';
      ctx.beginPath(); ctx.moveTo(16, -54); ctx.lineTo(28, -86); ctx.lineTo(44, -76); ctx.lineTo(36, -60); ctx.lineTo(28, -46); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Yarn mane puffs
      ctx.fillStyle = '#ffd166';
      [[-2, -78], [2, -70], [6, -62]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(20 + dx, dy, 6.2, 0, Math.PI * 2); ctx.fill(); });
      // Pony eye, rosy cheek & tiny ear
      ctx.fillStyle = '#2b2436'; ctx.beginPath(); ctx.arc(32, -76, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 130, 165, 0.55)'; ctx.beginPath(); ctx.arc(33, -71, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
    case 'highchair':
    case 'highchair2': {
      // Tall Pastel Wooden Baby Highchair with Feeding Tray & Berry Purée Bowl!
      drawSoftShadow(ctx, x, y + 3, 30, 7);
      ctx.save();
      const seatCol = st.id === 'highchair2' ? '#fde68a' : '#fbcfe8';
      // Splayed beechwood legs + footrest
      ctx.strokeStyle = '#c8925c'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 18, y - 48); ctx.lineTo(x - 26, y);
      ctx.moveTo(x + 18, y - 48); ctx.lineTo(x + 26, y);
      ctx.moveTo(x - 20, y - 22); ctx.lineTo(x + 20, y - 22);
      ctx.stroke();
      // Backrest & cushioned seat
      ctx.fillStyle = seatCol; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      roundRect(ctx, x - 22, y - 92, 44, 46, 11); ctx.fill(); ctx.stroke();
      // Glossy white clip-on feeding tray + cute purée bowl & spoon!
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x - 29, y - 62, 58, 12, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = st.id === 'highchair2' ? '#fcd34d' : '#ff6b9d';
      ctx.beginPath(); ctx.arc(x - 4, y - 64, 9, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 10, y - 64); ctx.lineTo(x + 19, y - 72); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'changingTable': {
      // Pastel Nursery Nappy Changing Dresser + Plush Mat + Baby Powder + Comical Nappy Puff!
      drawSoftShadow(ctx, x, y + 4, 54, 9);
      ctx.save();
      drawBox3D(ctx, x - 48, y - 2, 96, 68, 16, '#fff8f2', '#ffe8f0', '#e6c8d4', 8);
      // Two tidy drawer fronts with pastel wooden knobs
      ctx.fillStyle = '#fffdf9'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      roundRect(ctx, x - 40, y - 56, 80, 22, 5); ctx.fill(); ctx.stroke();
      roundRect(ctx, x - 40, y - 28, 80, 22, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7ce2c3';
      ctx.beginPath(); ctx.arc(x, y - 45, 4, 0, Math.PI * 2); ctx.arc(x, y - 17, 4, 0, Math.PI * 2); ctx.fill();
      // Cushioned scalloped changing pad on top
      ctx.fillStyle = '#e0f7fa'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      roundRect(ctx, x - 42, y - 82, 56, 14, 7); ctx.fill(); ctx.stroke();
      // Stack of folded white nappies & mint baby-powder bottle
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x + 20, y - 82, 22, 12, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7ce5ff';
      roundRect(ctx, x + 26, y - 102, 12, 20, 4); ctx.fill(); ctx.stroke();
      if ((wf.nappyPuff || 0) > 0) {
        const puBob = Math.sin(nowSec * 5) * 3;
        ctx.fillStyle = 'rgba(163, 230, 53, 0.36)';
        ctx.beginPath(); ctx.arc(x - 10, y - 108 + puBob, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ecfccb'; ctx.strokeStyle = '#65a30d'; ctx.lineWidth = 1.6;
        roundRect(ctx, x - 40, y - 134 + puBob, 60, 20, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3f6212'; ctx.font = '800 10.5px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('P.U.! 🧷', x - 10, y - 124 + puBob);
      }
      ctx.restore();
      break;
    }
    case 'babyPram': {
      // Vintage Scalloped Pastel Baby Carriage with Chrome Handle & Spinning Spoked Wheels!
      drawSoftShadow(ctx, x, y + 4, 54, 9);
      ctx.save();
      const rollOff = (wf.pramRoll || 0) > 0 ? Math.sin(nowSec * 6) * 14 : 0;
      const wRot = (wf.pramRoll || 0) > 0 ? nowSec * 6 : 0;
      ctx.translate(x + rollOff, y);
      // Chrome curved push-handle
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-36, -54); ctx.quadraticCurveTo(-58, -62, -56, -82); ctx.stroke();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-62, -82); ctx.lineTo(-50, -82); ctx.stroke();
      // Scalloped pastel hood
      ctx.fillStyle = '#fbcfe8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(-14, -56, 30, Math.PI, Math.PI * 1.88); ctx.lineTo(-14, -56); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Curved pram cradle body
      ctx.fillStyle = '#ff9ec4';
      ctx.beginPath(); ctx.moveTo(-42, -56); ctx.lineTo(38, -56); ctx.quadraticCurveTo(36, -24, 0, -24); ctx.quadraticCurveTo(-38, -24, -42, -56); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Cream lace ribbon trim
      ctx.strokeStyle = '#fff9f2'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-38, -50); ctx.lineTo(34, -50); ctx.stroke();
      // Twin vintage spoked wheels
      [-24, 24].forEach(wx => {
        ctx.fillStyle = '#fffdf8'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(wx, -16, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 1.4;
        for (let s = 0; s < 4; s++) {
          const a = wRot + s * (Math.PI / 4);
          ctx.beginPath(); ctx.moveTo(wx - Math.cos(a) * 13, -16 - Math.sin(a) * 13); ctx.lineTo(wx + Math.cos(a) * 13, -16 + Math.sin(a) * 13); ctx.stroke();
        }
      });
      ctx.restore();
      break;
    }
    case 'spookyGrave':
    case 'spookyGrave2':
    case 'spookyGrave3': {
      // Mossy Carved Gothic Headstone with Funny Epitaph, Glowing Pumpkin & Pop-Up Giggling Ghost!
      drawSoftShadow(ctx, x, y + 4, 52, 10);
      ctx.save();
      const popT = (wf.gravePop && wf.gravePop[st.id]) || 0;
      // Pop-Up Smiling White Sheet-Ghost rising cheerfully behind the headstone!
      if (popT > 0) {
        const rise = Math.min(1, popT > 5.5 ? (6.5 - popT) * 2.2 : Math.min(1, popT * 1.8));
        const gy = y - 62 - rise * 56 + Math.sin(nowSec * 6) * 5;
        ctx.save();
        const gg = ctx.createRadialGradient(x, gy, 6, x, gy, 44);
        gg.addColorStop(0, 'rgba(216, 180, 254, 0.52)'); gg.addColorStop(1, 'rgba(216, 180, 254, 0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, gy, 44, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(248, 245, 255, 0.96)'; ctx.strokeStyle = '#6d5794'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, gy - 10, 22, Math.PI, 0);
        ctx.lineTo(x + 22, gy + 16);
        ctx.quadraticCurveTo(x + 14, gy + 8, x + 7, gy + 16);
        ctx.quadraticCurveTo(x, gy + 8, x - 7, gy + 16);
        ctx.quadraticCurveTo(x - 14, gy + 8, x - 22, gy + 16);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Cute blushing face + playful waving hands
        ctx.fillStyle = '#2d2240';
        ctx.beginPath(); ctx.arc(x - 7, gy - 12, 3, 0, Math.PI * 2); ctx.arc(x + 7, gy - 12, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff85b3'; ctx.beginPath(); ctx.ellipse(x - 12, gy - 6, 4.2, 2.5, 0, 0, Math.PI * 2); ctx.ellipse(x + 12, gy - 6, 4.2, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e86892'; ctx.beginPath(); ctx.arc(x, gy - 4, 4.5, 0, Math.PI); ctx.fill();
        // Floating "BOO!!" comic tag
        ctx.fillStyle = '#261b3d'; ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 1.6;
        roundRect(ctx, x - 34, gy - 54, 68, 22, 11); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a'; ctx.font = '800 12px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('BOO!! 👻', x, gy - 43);
        ctx.restore();
      }
      // Wrought-iron mini fence rails flanking the stone
      ctx.strokeStyle = '#241c36'; ctx.lineWidth = 2.6;
      [-46, -34, 34, 46].forEach(fx => {
        ctx.beginPath(); ctx.moveTo(x + fx, y - 4); ctx.lineTo(x + fx, y - 52); ctx.stroke();
        ctx.fillStyle = '#241c36';
        ctx.beginPath(); ctx.moveTo(x + fx - 3, y - 50); ctx.lineTo(x + fx, y - 58); ctx.lineTo(x + fx + 3, y - 50); ctx.closePath(); ctx.fill();
      });
      // Arched mossy carved gravestone + plinth
      const gStone = ctx.createLinearGradient(x - 28, y - 96, x + 28, y - 10);
      gStone.addColorStop(0, '#9694a8'); gStone.addColorStop(1, '#68647c');
      ctx.fillStyle = gStone; ctx.strokeStyle = '#241c36'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x - 32, y - 12);
      ctx.lineTo(x - 32, y - 66);
      ctx.arc(x, y - 66, 32, Math.PI, 0);
      ctx.lineTo(x + 32, y - 12);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Carved stone plinth & mossy grass mound
      ctx.fillStyle = '#5a566d'; roundRect(ctx, x - 38, y - 16, 76, 12, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4d8a5e'; ctx.beginPath(); ctx.ellipse(x, y - 3, 46, 10, 0, Math.PI, 0); ctx.fill();
      // Moss patch on shoulder of stone
      ctx.fillStyle = '#6eb577';
      ctx.beginPath(); ctx.arc(x - 22, y - 78, 8, 0, Math.PI * 2); ctx.arc(x - 14, y - 84, 6, 0, Math.PI * 2); ctx.fill();
      // Funny carved epitaph text!
      const epitaph = st.id === 'spookyGrave2' ? ['R.I.P.', 'LADY', 'GIGGLES'] : (st.id === 'spookyGrave3' ? ['R.I.P.', 'COUNT', 'NAP'] : ['R.I.P.', 'BARON', 'SNEEZE']);
      ctx.fillStyle = '#2c253d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '800 11px Fredoka, sans-serif'; ctx.fillText(epitaph[0], x, y - 68);
      ctx.font = '700 9.5px Fredoka, sans-serif'; ctx.fillText(epitaph[1], x, y - 54);
      ctx.fillText(epitaph[2], x, y - 42);
      // Tiny glowing grinning jack-o'-lantern beside the grave!
      ctx.fillStyle = '#ff8c38'; ctx.strokeStyle = '#3b2416'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(x + 36, y - 14, 11, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff59d';
      ctx.beginPath(); ctx.arc(x + 33, y - 15, 2, 0, Math.PI * 2); ctx.arc(x + 39, y - 15, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
    case 'sarcophagus': {
      // Ornate Carved Catacomb Stone Sarcophagus — tap to slide lid aside & reveal a cheerful waving mummy!
      drawSoftShadow(ctx, x, y + 4, 68, 12);
      ctx.save();
      const open = !!wf.sarcophagusOpen;
      // Stone base coffin box
      drawBox3D(ctx, x - 62, y - 2, 124, 52, 22, '#7c7491', '#5c5470', '#413a52', 8);
      // Golden Egyptian-Gothic trim stripe
      ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 56, y - 34, 112, 5);
      if (open) {
        // Dark cosy interior + Cheerful Wrapped Waving Friendly Mummy!
        ctx.fillStyle = '#251c36'; roundRect(ctx, x - 52, y - 52, 104, 18, 6); ctx.fill();
        const wave = Math.sin(nowSec * 7) * 6;
        // Mummy body & bandages
        ctx.fillStyle = '#f5eedc'; ctx.strokeStyle = '#5c5042'; ctx.lineWidth = 1.6;
        roundRect(ctx, x - 16, y - 92, 32, 46, 12); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y - 96, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Bandage lines + glowing happy golden eyes!
        ctx.strokeStyle = '#c4b79c'; ctx.lineWidth = 1.5;
        for (let b = 0; b < 4; b++) { ctx.beginPath(); ctx.moveTo(x - 14, y - 82 + b * 9); ctx.lineTo(x + 14, y - 78 + b * 9); ctx.stroke(); }
        ctx.fillStyle = '#2d2240'; roundRect(ctx, x - 10, y - 102, 20, 9, 4); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x - 4.5, y - 97.5, 2.5, 0, Math.PI * 2); ctx.arc(x + 4.5, y - 97.5, 2.5, 0, Math.PI * 2); ctx.fill();
        // Cheerful waving bandage arm!
        ctx.strokeStyle = '#f5eedc'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + 14, y - 78); ctx.lineTo(x + 28, y - 98 + wave); ctx.stroke();
      }
      // Heavy carved stone lid (slides to the right when opened!)
      const lidShift = open ? 54 : 0;
      ctx.fillStyle = '#9c95b0'; ctx.strokeStyle = '#2b223d'; ctx.lineWidth = 2;
      roundRect(ctx, x - 64 + lidShift, y - 62, 128, 16, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚱️', x + lidShift, y - 50);
      ctx.restore();
      break;
    }
    case 'ambulance': {
      const ambImg = getSpriteImage('furn_ambulance');
      if (ambImg) {
        drawSoftShadow(ctx, x, y + 4, 80, 12);
        drawSpriteAtFeet(ctx, ambImg, x, y + 8, 124);
        if (wf.sirenOn) {
          const fl = Math.floor(nowSec * 7) % 2 === 0;
          const sg = ctx.createRadialGradient(x + 8, y - 108, 3, x + 8, y - 108, 36);
          sg.addColorStop(0, fl ? 'rgba(255, 77, 109, 0.7)' : 'rgba(110, 198, 255, 0.7)');
          sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x + 8, y - 108, 36, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        drawBox3D(ctx, x - 76, y - 14, 152, 74, 24, '#ffffff', '#f5f9fc', '#d5e2eb', 14);
        ctx.fillStyle = '#ff6b6b'; ctx.fillRect(x - 24, y - 64, 34, 10); ctx.fillRect(x - 12, y - 76, 10, 34);
        ctx.fillStyle = wf.sirenOn && Math.floor(nowSec * 6) % 2 === 0 ? '#ff4d6d' : '#6ec6ff';
        roundRect(ctx, x + 20, y - 98, 20, 12, 5); ctx.fill();
        ctx.fillStyle = '#3d344a'; ctx.beginPath(); ctx.arc(x - 42, y - 10, 15, 0, Math.PI * 2); ctx.arc(x + 42, y - 10, 15, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'helipad': {
      ctx.fillStyle = '#758a9e'; ctx.beginPath(); ctx.ellipse(x, y - 4, 76, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.font = '700 18px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('H', x, y + 2);
      const lift = wf.heliSpin > 0 ? Math.sin(nowSec * 8) * 14 - 22 : 0;
      const heliImg = getSpriteImage('furn_helicopter');
      if (heliImg) {
        drawSoftShadow(ctx, x, y - 4, 62 * (wf.heliSpin > 0 ? 0.78 : 1), 10);
        drawSpriteAtFeet(ctx, heliImg, x, y + 2 + lift, 118);
      } else {
        ctx.save(); ctx.translate(x, y - 34 + lift);
        drawBox3D(ctx, -44, 0, 88, 38, 16, '#90e3cc', '#6ec6ff', '#4b9cd9', 16);
        const bladeW = wf.heliSpin > 0 ? 78 * Math.abs(Math.cos(nowSec * 28)) + 16 : 74;
        ctx.strokeStyle = '#3d344a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-bladeW, -48); ctx.lineTo(bladeW, -48); ctx.stroke();
        ctx.restore();
      }
      break;
    }

    // --- THEME PARK STATIONS ---
    case 'claw': {
      const clawImg = getSpriteImage('furn_claw');
      if (clawImg) {
        drawSoftShadow(ctx, x, y + 4, 48, 9);
        drawSpriteAtFeet(ctx, clawImg, x, y + 6, 152);
      } else {
        drawBox3D(ctx, x - 48, y - 2, 96, 52, 20, '#ffb6d9', '#ff7eb6', '#d95c93', 10);
        drawBox3D(ctx, x - 46, y - 54, 92, 74, 18, 'rgba(230,250,255,0.65)', 'rgba(215,244,255,0.58)', 'rgba(180,224,242,0.52)', 10);
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🧸 🐥 🦄', x, y - 66);
      }
      break;
    }
    case 'arcadeCab': {
      const arcImg = getSpriteImage('furn_arcade');
      if (arcImg) {
        drawSoftShadow(ctx, x, y + 4, 44, 9);
        drawSpriteAtFeet(ctx, arcImg, x, y + 6, 142);
      } else {
        drawBox3D(ctx, x - 38, y - 2, 76, 118, 20, '#c9b6ff', '#9b82e3', '#755cc2', 10);
        ctx.fillStyle = '#23295e'; roundRect(ctx, x - 28, y - 104, 56, 40, 6); ctx.fill();
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👾 ⭐', x, y - 80);
      }
      break;
    }
    case 'carousel': {
      const carImg = getSpriteImage('furn_carousel');
      if (carImg) {
        drawSoftShadow(ctx, x, y + 6, 118, 16);
        drawSpriteAtFeet(ctx, carImg, x, y + 10, 246);
      } else {
        drawBox3D(ctx, x - 94, y - 2, 188, 18, 24, '#ffd166', '#ff9ec4', '#d9789f', 8);
        ctx.fillStyle = '#ff7eb6';
        ctx.beginPath(); ctx.moveTo(x - 98, y - 116); ctx.lineTo(x, y - 160); ctx.lineTo(x + 98, y - 116); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (let i = -1; i <= 1; i++) {
          const px = x + i * 54, py = y - 54 + Math.sin(nowSec * 3.5 + i * 2) * 10;
          ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, y - 116); ctx.lineTo(px, y - 18); ctx.stroke();
          ctx.font = '28px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🦄', px, py);
        }
      }
      break;
    }
    case 'ferris': {
      // GIANT ICONIC VIENNA WIENER RIESENRAD FERRIS WHEEL!
      const riesenImg = getSpriteImage('furn_riesenrad');
      if (riesenImg) {
        drawSoftShadow(ctx, x, y + 8, 128, 18);
        drawSpriteAtFeet(ctx, riesenImg, x, y + 14, 376);
        // Sparkling warm Viennese rim fairy lights rotating around the great iron wheel!
        const cy = y - 196, r = 132;
        const spd = wf.ferrisFast !== false ? 0.42 : 0.18;
        for (let i = 0; i < 12; i++) {
          const a = nowSec * spd + (i / 12) * Math.PI * 2;
          const gx = x + Math.cos(a) * r, gy = cy + Math.sin(a) * r;
          ctx.fillStyle = i % 2 === 0 ? '#fff2a6' : '#ff9ec4';
          ctx.globalAlpha = 0.55 + 0.45 * Math.sin(nowSec * 5 + i);
          ctx.beginPath(); ctx.arc(gx, gy, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else {
        const cy = y - 196, r = 132;
        const spd = wf.ferrisFast !== false ? 0.42 : 0.18;
        ctx.strokeStyle = '#5e4b56'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(x - 74, y); ctx.lineTo(x, cy); ctx.lineTo(x + 74, y); ctx.stroke();
        ctx.strokeStyle = '#d4a352'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 10; i++) {
          const a = nowSec * spd + (i / 10) * Math.PI * 2;
          const gx = x + Math.cos(a) * r, gy = cy + Math.sin(a) * r;
          ctx.fillStyle = '#c83e4d'; roundRect(ctx, gx - 16, gy - 10, 32, 24, 6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
        }
      }
      break;
    }
    case 'fireworks':
      drawBox3D(ctx, x - 34, y - 2, 68, 48, 18, '#ff85b3', '#b392ff', '#8764d9', 8);
      ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🎆 🚀', x, y - 58);
      break;
    case 'ticketBooth': {
      const tbImg = getSpriteImage('furn_ticket_booth');
      drawSoftShadow(ctx, x, y + 4, 68, 12);
      if (tbImg) drawSpriteAtFeet(ctx, tbImg, x, y + 8, 162);
      else drawBox3D(ctx, x - 52, y - 2, 104, 120, 20, '#ffd6e8', '#ff9ec4', '#d9789f', 10);
      break;
    }
    case 'icecreamStand': {
      const icImg = getSpriteImage('furn_icecream_stand');
      drawSoftShadow(ctx, x, y + 4, 72, 12);
      if (icImg) drawSpriteAtFeet(ctx, icImg, x, y + 8, 168);
      else drawBox3D(ctx, x - 56, y - 2, 112, 112, 20, '#b3f0df', '#7ce2c3', '#5ac4a3', 10);
      break;
    }
    case 'parkToilet': {
      const ptImg = getSpriteImage('furn_park_toilet');
      drawSoftShadow(ctx, x, y + 4, 66, 11);
      if (ptImg) drawSpriteAtFeet(ctx, ptImg, x, y + 8, 140);
      else drawBox3D(ctx, x - 48, y - 2, 96, 106, 20, '#d6f0ff', '#89c8ff', '#5fa4e0', 10);
      break;
    }
    case 'coaster': {
      // Boarding station arch for the Giant Looping Rollercoaster!
      drawSoftShadow(ctx, x, y + 4, 62, 10);
      ctx.fillStyle = '#423044'; roundRect(ctx, x - 58, y - 102, 116, 30, 12); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = '#fff7d6'; ctx.font = '700 13px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🎢 RIDE ENTRY', x, y - 87);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x - 48, y); ctx.lineTo(x - 48, y - 72); ctx.moveTo(x + 48, y); ctx.lineTo(x + 48, y - 72); ctx.stroke();
      break;
    }
    case 'fireplace': {
      const fpImg = getSpriteImage('furn_fireplace');
      drawSoftShadow(ctx, x, y + 4, 68, 11);
      if (fpImg) {
        drawSpriteAtFeet(ctx, fpImg, x, y + 8, 158);
        if (wf.fireplaceOn !== false) {
          const fg = ctx.createRadialGradient(x, y - 42, 6, x, y - 42, 74);
          fg.addColorStop(0, `rgba(255, 192, 92, ${0.38 + 0.12 * Math.sin(nowSec * 9)})`);
          fg.addColorStop(1, 'rgba(255, 160, 60, 0)');
          ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x, y - 42, 74, 0, Math.PI * 2); ctx.fill();
        }
      }
      break;
    }
    case 'xmasTree': {
      const trImg = getSpriteImage('furn_xmas_tree');
      drawSoftShadow(ctx, x, y + 4, 58, 11);
      if (trImg) {
        drawSpriteAtFeet(ctx, trImg, x, y + 8, 174);
        if (wf.xmasLightsOn !== false) {
          const cols = ['#fff2a6', '#ff85b3', '#7ce2c3', '#ffd166'];
          for (let i = 0; i < 6; i++) {
            ctx.fillStyle = cols[i % cols.length];
            ctx.globalAlpha = 0.45 + 0.55 * Math.sin(nowSec * 4.5 + i * 1.4);
            ctx.beginPath(); ctx.arc(x - 24 + (i % 3) * 24, y - 54 - Math.floor(i / 3) * 44, 4, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }
      break;
    }
    case 'presents': {
      const prImg = getSpriteImage('furn_presents');
      drawSoftShadow(ctx, x, y + 4, 42, 9);
      if (prImg) drawSpriteAtFeet(ctx, prImg, x, y + 8, 108);
      break;
    }
    case 'pool': {
      // PROPER GROUND-EMBEDDED FLUSH 1-POINT PERSPECTIVE INGROUND SWIMMING POOL DECK!
      ctx.save();
      // Travertine limestone patio deck sitting 100% flush with courtyard floor!
      ctx.fillStyle = '#efe3cf'; ctx.strokeStyle = 'rgba(122, 89, 72, 0.5)'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x - 102, y - 42); ctx.lineTo(x + 102, y - 42);
      ctx.lineTo(x + 124, y + 16); ctx.lineTo(x - 124, y + 16);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Recessed turquoise inground pool basin matching 1-point perspective!
      const wg = ctx.createLinearGradient(x, y - 34, x, y + 8);
      wg.addColorStop(0, '#4dd2eb'); wg.addColorStop(0.55, '#6ce6f5'); wg.addColorStop(1, '#36b5d4');
      ctx.fillStyle = wg; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x - 86, y - 34); ctx.lineTo(x + 86, y - 34);
      ctx.lineTo(x + 104, y + 8); ctx.lineTo(x - 104, y + 8);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Inner pool tiled edge shadow at rear wall
      ctx.fillStyle = 'rgba(20, 104, 134, 0.28)';
      ctx.beginPath();
      ctx.moveTo(x - 85, y - 33); ctx.lineTo(x + 85, y - 33);
      ctx.lineTo(x + 88, y - 24); ctx.lineTo(x - 88, y - 24);
      ctx.closePath(); ctx.fill();

      // Shimmering animated water caustics & ripples!
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)'; ctx.lineWidth = 1.8;
      for (let i = 0; i < 4; i++) {
        const rx = x - 58 + i * 38 + Math.sin(nowSec * 2 + i) * 6;
        const ry = y - 16 + (i % 2) * 11;
        ctx.beginPath(); ctx.ellipse(rx, ry, 16, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
      }
      // Chrome pool entry ladder on right coping
      ctx.strokeStyle = '#d4e2ea'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 76, y - 48); ctx.lineTo(x + 76, y - 24);
      ctx.moveTo(x + 88, y - 48); ctx.lineTo(x + 88, y - 24);
      ctx.moveTo(x + 76, y - 40); ctx.lineTo(x + 88, y - 40);
      ctx.stroke();
      // Cute bobbing pastel pink flamingo float ring!
      const fb = Math.sin(nowSec * 2.6) * 2.5;
      ctx.fillStyle = '#ff85b3'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(x + 38, y - 12 + fb, 18, 8.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6ce6f5';
      ctx.beginPath(); ctx.ellipse(x + 38, y - 12 + fb, 7, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
    case 'palladianTable': {
      const ptImg = getSpriteImage('furn_palladian_table');
      drawSoftShadow(ctx, x, y + 4, 76, 12);
      if (ptImg) drawSpriteAtFeet(ctx, ptImg, x, y + 10, 126);
      break;
    }
    case 'harpsichord': {
      const hpImg = getSpriteImage('furn_harpsichord');
      drawSoftShadow(ctx, x, y + 4, 62, 11);
      if (hpImg) drawSpriteAtFeet(ctx, hpImg, x, y + 10, 136);
      break;
    }
    case 'mosaicTub': {
      const mtImg = getSpriteImage('furn_hundertwasser_tub');
      const level = typeof wf.bathWaterLevel === 'number' ? wf.bathWaterLevel : (wf.bathFull ? 1 : 0);
      drawSoftShadow(ctx, x, y + 4, 74, 12);
      if (mtImg) drawSpriteAtFeet(ctx, mtImg, x, y + 10, 134);
      drawBathWaterPlumbing(ctx, x, y - 8, level, wf.bathPlugged !== false, !!wf.bathTapOn, nowSec);
      break;
    }
    case 'bauhausSofa': {
      const bsImg = getSpriteImage('furn_bauhaus_sofa');
      drawSoftShadow(ctx, x, y + 4, 82, 12);
      if (bsImg) drawSpriteAtFeet(ctx, bsImg, x, y + 10, 108);
      break;
    }
    case 'throne': {
      const thImg = getSpriteImage('furn_throne');
      drawSoftShadow(ctx, x, y + 5, 62, 12);
      if (thImg) drawSpriteAtFeet(ctx, thImg, x, y + 10, 160);
      break;
    }
    case 'lectern': {
      // Carved Oak Church Pulpit & Candlelit High Altar for Father Thomas!
      drawSoftShadow(ctx, x, y + 4, 72, 11);
      // Stone altar steps + lace altar cloth
      drawBox3D(ctx, x - 58, y - 2, 116, 48, 16, '#f6efe4', '#e5dac8', '#cbbda8', 6);
      ctx.fillStyle = '#8e2d4a'; ctx.fillRect(x - 16, y - 50, 32, 46);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 4, y - 42, 8, 22); ctx.fillRect(x - 10, y - 36, 20, 6);
      // Brass altar candlesticks + flickering warm flames!
      for (const cx of [x - 44, x + 44]) {
        ctx.fillStyle = '#dfb14b'; ctx.fillRect(cx - 3, y - 74, 6, 26);
        ctx.fillStyle = '#fffaf0'; ctx.fillRect(cx - 2.5, y - 92, 5, 18);
        ctx.fillStyle = '#ffcf56'; ctx.beginPath(); ctx.ellipse(cx, y - 98 + Math.sin(nowSec * 9 + cx) * 1.5, 4, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Carved wooden Pulpit lectern + open golden Bible
      drawBox3D(ctx, x - 20, y - 46, 40, 44, 10, '#8d5b3c', '#73482d', '#583520', 5);
      ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = '#c89b44'; ctx.lineWidth = 1.6;
      roundRect(ctx, x - 16, y - 98, 32, 14, 3); ctx.fill(); ctx.stroke();
      break;
    }
    case 'pewBench':
    case 'pewBench2': {
      // Carved Warm Oak Cathedral Congregation Pew Bench!
      drawSoftShadow(ctx, x, y + 3, 84, 9);
      drawBox3D(ctx, x - 78, y - 44, 156, 30, 12, '#a8764c', '#8f603a', '#70492b', 6);
      drawBox3D(ctx, x - 82, y - 22, 164, 14, 16, '#c28d5e', '#a47248', '#835834', 5);
      // Gothic side pew ends + crimson velvet cushion
      ctx.fillStyle = '#9b3048'; roundRect(ctx, x - 74, y - 28, 148, 8, 4); ctx.fill();
      ctx.fillStyle = '#7c5130'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      roundRect(ctx, x - 84, y - 54, 12, 54, 5); ctx.fill(); ctx.stroke();
      roundRect(ctx, x + 72, y - 54, 12, 54, 5); ctx.fill(); ctx.stroke();
      break;
    }
    case 'altarPews': {
      // Front Carved Oak Nave Pew Row with gold hymnbook rail (so Father Thomas's lectern is the ONE true High Altar!)
      drawSoftShadow(ctx, x, y + 3, 86, 9);
      drawBox3D(ctx, x - 80, y - 46, 160, 32, 12, '#a8764c', '#8f603a', '#70492b', 6);
      drawBox3D(ctx, x - 84, y - 22, 168, 14, 16, '#c28d5e', '#a47248', '#835834', 5);
      // Crimson velvet kneeler cushion + Gothic carved oak pew ends + hymnals
      ctx.fillStyle = '#9b3048'; roundRect(ctx, x - 76, y - 28, 152, 8, 4); ctx.fill();
      ctx.fillStyle = '#7c5130'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      roundRect(ctx, x - 86, y - 56, 12, 56, 5); ctx.fill(); ctx.stroke();
      roundRect(ctx, x + 74, y - 56, 12, 56, 5); ctx.fill(); ctx.stroke();
      // Little burgundy hymnals resting neatly on the front pew shelf
      ctx.fillStyle = '#8b2942';
      roundRect(ctx, x - 48, y - 52, 14, 7, 2); ctx.fill();
      roundRect(ctx, x + 30, y - 52, 14, 7, 2); ctx.fill();
      break;
    }
    case 'watchtower': {
      const wtImg = getSpriteImage('furn_watchtower');
      drawSoftShadow(ctx, x, y + 5, 68, 12);
      if (wf.watchBeam !== false) {
        // Gentle golden Bentham Panopticon inspection beam sweeping across the rotunda!
        const sweep = Math.sin(nowSec * 1.15) * 0.55;
        ctx.save();
        ctx.translate(x, y - 154);
        ctx.rotate(sweep);
        const bg = ctx.createLinearGradient(0, 0, 260, 0);
        bg.addColorStop(0, 'rgba(255, 240, 165, 0.42)');
        bg.addColorStop(1, 'rgba(255, 240, 165, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, -48); ctx.lineTo(260, 48); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      if (wtImg) drawSpriteAtFeet(ctx, wtImg, x, y + 10, 198);
      break;
    }
    case 'victoriaLily': {
      const vlImg = getSpriteImage('furn_victoria_lily');
      drawSoftShadow(ctx, x, y + 6, 114, 16);
      if (vlImg) {
        drawSpriteAtFeet(ctx, vlImg, x, y + 14, 138);
        // Subtle animated botanical pond ripples
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = 1.6;
        const r1 = 14 + ((nowSec * 14) % 24);
        ctx.globalAlpha = 1 - ((r1 - 14) / 24);
        ctx.beginPath(); ctx.ellipse(x + 28, y - 46, r1, r1 * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      break;
    }
    case 'citrusTree': {
      const ctImg = getSpriteImage('furn_citrus_orangerie');
      const tKey = `${state.venueType || 'villa'}_citrusTree_${Math.round(x)}`;
      const topiary = wf.topiaryStyle?.[tKey];
      const bloom = wf.plantBloom?.[tKey] || 0;
      drawSoftShadow(ctx, x, y + 4, 52, 10);
      if (topiary) {
        drawBox3D(ctx, x - 22, y - 2, 44, 38, 12, '#e39b6d', '#cb7c4c', '#a85f36', 6);
        ctx.fillStyle = '#8b5e3c'; ctx.fillRect(x - 6, y - 78, 12, 46);
        drawTopiaryCanopy(ctx, x, y - 108, topiary, '#4eb86b', '#7be08e', 0.92);
      } else if (ctImg) drawSpriteAtFeet(ctx, ctImg, x, y + 10, 164);
      if (bloom > 0) drawPlantBlossoms(ctx, x, y - 104, bloom, nowSec);
      break;
    }
    case 'monsteraPalm': {
      const mpImg = getSpriteImage('furn_monstera_palm');
      const tKey = `${state.venueType || 'villa'}_monsteraPalm_${Math.round(x)}`;
      const topiary = wf.topiaryStyle?.[tKey];
      const bloom = wf.plantBloom?.[tKey] || 0;
      drawSoftShadow(ctx, x, y + 4, 62, 11);
      if (topiary) {
        drawBox3D(ctx, x - 24, y - 2, 48, 36, 12, '#d88c66', '#be704a', '#9c5636', 6);
        ctx.fillStyle = '#7e5538'; ctx.fillRect(x - 6, y - 78, 12, 46);
        drawTopiaryCanopy(ctx, x, y - 106, topiary, '#44b370', '#74e09a', 0.95);
      } else if (mpImg) drawSpriteAtFeet(ctx, mpImg, x, y + 10, 162);
      if (bloom > 0) drawPlantBlossoms(ctx, x, y - 100, bloom, nowSec);
      break;
    }
    case 'orchidCase': {
      const ocImg = getSpriteImage('furn_orchid_terrarium');
      drawSoftShadow(ctx, x, y + 4, 50, 10);
      if (ocImg) drawSpriteAtFeet(ctx, ocImg, x, y + 10, 150);
      break;
    }
    case 'hammock': {
      const hmImg = getSpriteImage('furn_hammock');
      const rocker = state.characters.find(c => c.state === 'acting' && c.targetStationId === 'hammock');
      drawSoftShadow(ctx, x, y + 5, 76, 11);
      if (hmImg) {
        ctx.save();
        ctx.translate(x, y + 8);
        if (rocker) ctx.rotate(Math.sin(nowSec * 2.0) * 0.045);
        drawSpriteAtFeet(ctx, hmImg, 0, 0, 112);
        ctx.restore();
      }
      break;
    }
    case 'punt': {
      const puImg = getSpriteImage('furn_punt');
      const bob = Math.sin(nowSec * 1.9) * 3.5;
      drawSoftShadow(ctx, x, y + 8, 96, 14);
      if (puImg) drawSpriteAtFeet(ctx, puImg, x, y + 16 + bob, 132);
      break;
    }
    case 'monaLisa': {
      const mlImg = getSpriteImage('furn_mona_lisa');
      drawSoftShadow(ctx, x, y + 5, 68, 12);
      // Warm museum gallery spotlight overhead!
      const sp = ctx.createRadialGradient(x, y - 122, 8, x, y - 92, 92);
      sp.addColorStop(0, 'rgba(255, 244, 195, 0.36)'); sp.addColorStop(1, 'rgba(255, 244, 195, 0)');
      ctx.fillStyle = sp; ctx.beginPath(); ctx.arc(x, y - 92, 92, 0, Math.PI * 2); ctx.fill();
      if (mlImg) drawSpriteAtFeet(ctx, mlImg, x, y + 10, 168);
      break;
    }
    case 'candyCounter': {
      const ccImg = getSpriteImage('furn_candy_counter');
      drawSoftShadow(ctx, x, y + 5, 92, 14);
      if (ccImg) drawSpriteAtFeet(ctx, ccImg, x, y + 10, 158);
      break;
    }
    case 'audreyII': {
      const auImg = getSpriteImage('furn_audrey2');
      const growScale = 1 + Math.min(5, wf.audreySize || 0) * 0.095;
      const chomping = (wf.audreyChomp || 0) > 0;
      const pulse = chomping ? (1 + Math.sin(nowSec * 16) * 0.08) : (1 + Math.sin(nowSec * 2.2) * 0.025);
      drawSoftShadow(ctx, x, y + 6, 74 * growScale, 13 * growScale);
      if (auImg) {
        ctx.save();
        ctx.translate(x, y + 12);
        ctx.scale(growScale * pulse, growScale / Math.sqrt(pulse));
        drawSpriteAtFeet(ctx, auImg, 0, 0, 178);
        ctx.restore();
      }
      break;
    }
    case 'venusTrio': {
      const vtImg = getSpriteImage('furn_venus_trio');
      drawSoftShadow(ctx, x, y + 5, 72, 12);
      if (vtImg) drawSpriteAtFeet(ctx, vtImg, x, y + 10, 146);
      break;
    }
    case 'skiSlope': {
      // FULL AUSTRIAN ST. ANTON ALPINE SKI PISTE + MOVING CHAIRLIFT + ANIMATED SKIERS & SNOWBOARDERS!!
      ctx.save();
      const sLeft = x - 186, sRight = x + 204, sBase = y + 6, sTop = y - 348;

      // 0. Soft Watercolour Alpine Mountain Silhouettes behind the piste!
      const mtnG = ctx.createLinearGradient(x, y - 410, x, y - 160);
      mtnG.addColorStop(0, '#c8dff2'); mtnG.addColorStop(1, '#9abbd9');
      ctx.fillStyle = mtnG;
      ctx.beginPath();
      ctx.moveTo(sLeft, y - 80);
      ctx.quadraticCurveTo(sLeft + 90, y - 340, x - 18, y - 280);
      ctx.quadraticCurveTo(x + 86, y - 415, sRight, y - 300);
      ctx.lineTo(sRight, sBase); ctx.lineTo(sLeft, sBase); ctx.closePath(); ctx.fill();
      // Soft snow caps on distant alpine peaks
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.moveTo(x + 32, y - 322); ctx.quadraticCurveTo(x + 86, y - 415, x + 150, y - 332);
      ctx.quadraticCurveTo(x + 90, y - 310, x + 32, y - 322); ctx.closePath(); ctx.fill();

      // 1. Multi-tier sweeping snowy mountain piste with soft watercolour shading!
      const pisteG = ctx.createLinearGradient(sLeft, sTop, sRight, sBase);
      pisteG.addColorStop(0, '#ffffff');
      pisteG.addColorStop(0.55, '#eef7fd');
      pisteG.addColorStop(1, '#d3e8f8');
      ctx.fillStyle = pisteG;
      ctx.beginPath();
      ctx.moveTo(sLeft, sBase);
      ctx.lineTo(sLeft + 10, y - 76);
      ctx.quadraticCurveTo(x - 10, y - 165, sRight - 14, sTop);
      ctx.lineTo(sRight, sTop);
      ctx.lineTo(sRight, sBase);
      ctx.closePath();
      ctx.fill();

      // Subtle groomed snow contour lines & blue-piste snow banks
      ctx.strokeStyle = 'rgba(155, 200, 232, 0.45)'; ctx.lineWidth = 1.6;
      for (let k = 0; k < 4; k++) {
        const off = k * 34;
        ctx.beginPath();
        ctx.moveTo(sLeft + 14 + off * 0.4, sBase - 12);
        ctx.quadraticCurveTo(x + 12 + off * 0.5, y - 122 + off * 0.35, sRight - 10, sTop + 32 + off * 1.1);
        ctx.stroke();
      }

      // Layered painterly snow-dusted alpine spruce trees along ridge!
      [[sRight - 36, sTop + 46, 0.95], [x + 84, y - 228, 0.9], [x + 146, y - 178, 1.05], [sLeft + 26, y - 92, 0.78]].forEach(([tx, ty, ts]) => {
        ctx.fillStyle = '#7a5238'; ctx.fillRect(tx - 4 * ts, ty - 4 * ts, 8 * ts, 10 * ts);
        for (let tier = 0; tier < 3; tier++) {
          const tw = (22 - tier * 4.5) * ts;
          const by = ty - tier * 13 * ts;
          ctx.fillStyle = tier % 2 === 0 ? '#3f7d5d' : '#4e916d';
          ctx.strokeStyle = 'rgba(122, 89, 72, 0.55)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(tx, by - 22 * ts); ctx.quadraticCurveTo(tx - tw * 0.65, by - 6 * ts, tx - tw, by);
          ctx.quadraticCurveTo(tx, by + 5 * ts, tx + tw, by); ctx.quadraticCurveTo(tx + tw * 0.65, by - 6 * ts, tx, by - 22 * ts); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath(); ctx.moveTo(tx, by - 22 * ts); ctx.lineTo(tx - tw * 0.45, by - 11 * ts); ctx.quadraticCurveTo(tx, by - 8 * ts, tx + tw * 0.45, by - 11 * ts); ctx.closePath(); ctx.fill();
        }
      });

      // Red & Blue Alpine Slalom Race Gates + Snow Kicker Jump Ramp!
      [[x + 104, y - 236, '#ff4d6d'], [x + 28, y - 168, '#3b82f6'], [x - 52, y - 104, '#ff4d6d'], [x - 118, y - 54, '#3b82f6']].forEach(([gx, gy, col]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy - 26); ctx.stroke();
        ctx.fillStyle = col; ctx.fillRect(gx, gy - 25, 13, 8);
      });
      // Soft shaded snow jump mound (watercolour soft curve, NO harsh triangle outline!)
      const jmpG = ctx.createLinearGradient(x - 24, y - 142, x + 12, y - 116);
      jmpG.addColorStop(0, '#ffffff'); jmpG.addColorStop(1, '#d6eaf8');
      ctx.fillStyle = jmpG;
      ctx.beginPath(); ctx.moveTo(x - 28, y - 118); ctx.quadraticCurveTo(x - 4, y - 138, x + 14, y - 138); ctx.quadraticCurveTo(x + 18, y - 122, x + 10, y - 116); ctx.closePath(); ctx.fill();

      // 2. Overhead St. Anton Aerial Chairlift Cable + Towers + Animated Moving Red Chairs!
      const p1x = sLeft + 22, p1y = y - 168;
      const p2x = sRight - 22, p2y = sTop + 26;
      // Steel pylon towers
      ctx.strokeStyle = '#627385'; ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(p1x, y - 48); ctx.lineTo(p1x, p1y);
      ctx.moveTo(p2x, sTop + 128); ctx.lineTo(p2x, p2y);
      ctx.stroke();
      // Sheave wheels + haul cable
      ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(p1x, p1y, 7, 0, Math.PI * 2); ctx.arc(p2x, p2y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.stroke();
      // 3 moving overhead chairlift gondolas gliding smoothly uphill!
      for (let ci = 0; ci < 3; ci++) {
        const ct = ((nowSec * 0.14 + ci / 3) % 1);
        const cx = p1x + (p2x - p1x) * ct;
        const cy = p1y + (p2y - p1y) * ct;
        const sway = Math.sin(nowSec * 3 + ci * 2) * 0.08;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(sway);
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16); ctx.stroke();
        ctx.fillStyle = '#e63946'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        roundRect(ctx, -11, 14, 22, 11, 3); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // 3. Lively Separated Skiers & Snowboarders in 3 distinct lanes (never overlapping!)
      const riders = [
        { type: 'skier',     speed: 0.23, offset: 0.04, laneOff: -14, jacket: '#ff5e9c', hat: '#ffd166', board: '#ff5e9c' },
        { type: 'snowboard', speed: 0.23, offset: 0.38, laneOff: 6,   jacket: '#3b82f6', hat: '#ff85b3', board: '#ffd166' },
        { type: 'skier',     speed: 0.23, offset: 0.72, laneOff: 22,  jacket: '#2ec4b6', hat: '#ffffff', board: '#6ec6ff' },
      ];
      for (const r of riders) {
        const t = ((nowSec * r.speed + r.offset) % 1);
        const rx = (sRight - 28) - t * 336;
        const baseRy = (sTop + 54) + t * 280 + (r.laneOff || 0);
        const carve = Math.sin(t * Math.PI * 5) * 18;
        // Catch joyful airtime right over the mid-slope jump kicker (t in 0.44..0.58)!
        const jumpAir = (t > 0.44 && t < 0.58) ? Math.sin(((t - 0.44) / 0.14) * Math.PI) * 28 : 0;
        const ry = baseRy + carve * 0.45 - jumpAir;
        const lean = Math.cos(t * Math.PI * 5) * 0.24;

        // Glittering powder snow spray arc behind edges (when on snow)!
        if (jumpAir < 4) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
          for (let sp = 0; sp < 4; sp++) {
            const sx = rx + 10 + sp * 6 + Math.sin(nowSec * 14 + sp) * 2;
            const sy = ry - 2 - sp * 3.5;
            ctx.beginPath(); ctx.arc(sx, sy, 3.6 - sp * 0.5, 0, Math.PI * 2); ctx.fill();
          }
        }
        // Soft ground shadow (shrinks while airborne!)
        ctx.fillStyle = 'rgba(92, 130, 165, 0.25)';
        ctx.beginPath(); ctx.ellipse(rx, baseRy + carve * 0.45 + 3, 13 - jumpAir * 0.18, 4, 0, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(rx, ry);
        const pScale = 0.78 + t * 0.28;
        ctx.scale(pScale, pScale);
        ctx.rotate(-0.24 + lean + (jumpAir > 4 ? -0.18 : 0));
        if (r.type === 'snowboard') {
          // Twin-tip Snowboard + sideways carving rider!
          ctx.fillStyle = r.board; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
          roundRect(ctx, -18, -2, 36, 7, 3.5); ctx.fill(); ctx.stroke();
          // Legs & jacket (sideways snowboard stance)
          ctx.fillStyle = '#334155'; ctx.fillRect(-7, -14, 5, 12); ctx.fillRect(3, -14, 5, 12);
          ctx.fillStyle = r.jacket; roundRect(ctx, -9, -28, 18, 16, 6); ctx.fill(); ctx.stroke();
          // Arms out for balance!
          ctx.strokeStyle = r.jacket; ctx.lineWidth = 4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-8, -23); ctx.lineTo(-18, -19); ctx.moveTo(8, -23); ctx.lineTo(18, -27); ctx.stroke();
          // Storybook Doll Head, rosy cheeks, bright dot eyes & pom-pom beanie!
          ctx.fillStyle = '#ffd9bf'; ctx.beginPath(); ctx.arc(0, -35, 8.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#2d2438'; ctx.beginPath(); ctx.arc(-3.2, -34.5, 1.4, 0, Math.PI * 2); ctx.arc(1.2, -34.5, 1.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 130, 165, 0.55)'; ctx.beginPath(); ctx.arc(-4.5, -31.8, 2.1, 0, Math.PI * 2); ctx.arc(2.5, -31.8, 2.1, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#38bdf8'; roundRect(ctx, -6, -40, 10, 4, 2); ctx.fill();
          ctx.fillStyle = r.hat; ctx.beginPath(); ctx.arc(0, -40, 8.2, Math.PI, 0); ctx.fill();
          ctx.beginPath(); ctx.arc(0, -48, 3.2, 0, Math.PI * 2); ctx.fill();
        } else {
          // Parallel Carving Skis + Ski Poles + Doll-Faced Skier!
          ctx.strokeStyle = r.board; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(16, 4); ctx.moveTo(-14, 5); ctx.lineTo(20, 7); ctx.stroke();
          ctx.fillStyle = '#334155'; ctx.fillRect(-5, -13, 4.5, 13); ctx.fillRect(1, -13, 4.5, 13);
          ctx.fillStyle = r.jacket; roundRect(ctx, -8, -27, 16, 15, 5); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(-4, -20); ctx.lineTo(18, -6); ctx.moveTo(4, -20); ctx.lineTo(22, -4); ctx.stroke();
          ctx.fillStyle = '#ffd9bf'; ctx.beginPath(); ctx.arc(-1, -34, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#2d2438'; ctx.beginPath(); ctx.arc(-4, -33.5, 1.4, 0, Math.PI * 2); ctx.arc(0.5, -33.5, 1.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 130, 165, 0.55)'; ctx.beginPath(); ctx.arc(-5, -31, 2, 0, Math.PI * 2); ctx.arc(1.8, -31, 2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = r.hat; ctx.beginPath(); ctx.arc(-1, -39, 8, Math.PI, 0); ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
      break;
    }
    case 'fresnelLens': {
      const frImg = getSpriteImage('furn_fresnel');
      drawSoftShadow(ctx, x, y + 5, 58, 11);
      if (wf.lighthouseBeam !== false) {
        // Rotating luminous First-Order Fresnel Beacon sweeping across the Lantern Room!
        const sw = Math.sin(nowSec * 1.4) * 0.25;
        ctx.save();
        ctx.translate(x, y - 118);
        for (const dir of [-1, 1]) {
          ctx.save(); ctx.rotate(dir * sw);
          const bg = ctx.createLinearGradient(0, 0, dir * 240, 0);
          bg.addColorStop(0, 'rgba(255, 242, 150, 0.56)'); bg.addColorStop(1, 'rgba(255, 242, 150, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dir * 240, -44); ctx.lineTo(dir * 240, 44); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
      if (frImg) drawSpriteAtFeet(ctx, frImg, x, y + 10, 184);
      break;
    }

    // --- HAUNTED MANSION & BASEMENT CRYPT STATIONS ---
    case 'cauldron': {
      const caulImg = getSpriteImage('furn_cauldron');
      const brewCol = wf.cauldronColor || '#c78cff';
      const stirring = (wf.cauldronStir || 0) > 0;
      if (caulImg) {
        drawSoftShadow(ctx, x, y + 3, 52, 11);
        const cg = ctx.createRadialGradient(x, y - 78, 8, x, y - 78, (wf.cauldronGlow > 0 || stirring) ? 88 : 48);
        cg.addColorStop(0, brewCol + '99'); cg.addColorStop(1, brewCol + '00');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y - 78, (wf.cauldronGlow > 0 || stirring) ? 88 : 48, 0, Math.PI * 2); ctx.fill();
        drawSpriteAtFeet(ctx, caulImg, x, y + 6, 118);
      } else {
        drawSoftShadow(ctx, x, y + 2, 48, 10);
        ctx.fillStyle = '#3d344a'; ctx.beginPath(); ctx.arc(x, y - 34, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = brewCol; ctx.beginPath(); ctx.ellipse(x, y - 62, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Animated Wooden Stirring Spoon revolving in circles when stirred!
      ctx.save();
      const stirAngle = stirring ? nowSec * 9.5 : 0.4;
      const sx = x + Math.cos(stirAngle) * (stirring ? 20 : 12);
      const sy = y - 78 + Math.sin(stirAngle) * (stirring ? 5 : 2);
      ctx.strokeStyle = '#9c683c'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(stirAngle) * 10 + 10, sy - 38);
      ctx.stroke();
      ctx.strokeStyle = '#d49a62'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sx + 1, sy - 2);
      ctx.lineTo(sx + Math.cos(stirAngle) * 10 + 10, sy - 36);
      ctx.stroke();
      // Swirling vortex rings on top of brew when stirring!
      if (stirring) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        for (let r = 0; r < 2; r++) {
          const a = nowSec * 10 + r * 3.1;
          ctx.beginPath(); ctx.ellipse(x, y - 78, 18 - r * 6, 6 - r * 2, 0, a, a + 2.2); ctx.stroke();
        }
      }
      // Animated colour-matched bubbles rising from cauldron!
      ctx.fillStyle = brewCol;
      const bCount = stirring ? 8 : 4;
      for (let i = 0; i < bCount; i++) {
        const bt = (nowSec * (stirring ? 1.6 : 0.9) + i / bCount) % 1;
        ctx.globalAlpha = 0.88 * (1 - bt);
        ctx.beginPath(); ctx.arc(x - 22 + (i / bCount) * 44 + Math.sin(nowSec * 4 + i) * 6, y - 84 - bt * (stirring ? 56 : 36), 4 + (1 - bt) * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      break;
    }
    case 'secretDoor': {
      const secImg = getSpriteImage('furn_secret_bookcase');
      if (wf.secretOpen) {
        // Hidden golden treasure alcove revealed behind sliding bookcase!
        ctx.fillStyle = '#251a34'; roundRect(ctx, x - 44, y - 134, 88, 132, 10); ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.font = '28px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👑💎🗝️', x, y - 58);
      }
      if (secImg) {
        const shiftX = wf.secretOpen ? 56 : 0;
        drawSoftShadow(ctx, x + shiftX, y + 4, 44, 9);
        drawSpriteAtFeet(ctx, secImg, x + shiftX, y + 6, 152);
      } else if (!wf.secretOpen) {
        drawBox3D(ctx, x - 48, y - 2, 96, 134, 18, '#6e4e6e', '#523852', '#3d283d', 8);
        for (let row = 0; row < 3; row++) for (let b = 0; b < 6; b++) {
          ctx.fillStyle = ['#ff85b3', '#ffd166', '#9b82e3', '#7ce2c3'][b % 4];
          roundRect(ctx, x - 36 + b * 12, y - 114 + row * 34, 9, 24, 2); ctx.fill();
        }
      }
      break;
    }
    case 'organ': {
      const orgImg = getSpriteImage('furn_organ');
      if (orgImg) {
        drawSoftShadow(ctx, x, y + 4, 52, 10);
        drawSpriteAtFeet(ctx, orgImg, x, y + 8, 156);
      } else {
        drawBox3D(ctx, x - 58, y - 2, 116, 78, 22, '#6e4f6e', '#4d354d', '#382438', 9);
        for (let p = 0; p < 7; p++) {
          const ph = 42 + Math.sin(p * 0.9) * 26;
          ctx.fillStyle = '#ffd166'; roundRect(ctx, x - 44 + p * 14, y - 78 - ph, 10, ph, 4); ctx.fill(); ctx.stroke();
        }
      }
      break;
    }
    case 'chandelier': {
      const sway = (wf.poltergeistTimer || 0) > 0 ? Math.sin(nowSec * 9) * 0.28 : Math.sin(nowSec * 1.4) * 0.03;
      ctx.save(); ctx.translate(x, y - 44); ctx.rotate(sway);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 32); ctx.moveTo(-36, 32); ctx.lineTo(36, 32); ctx.stroke();
      if (wf.chandelierOn || (wf.poltergeistTimer || 0) > 0) {
        [-32, 0, 32].forEach(dx => {
          ctx.fillStyle = (wf.poltergeistTimer || 0) > 0 ? '#d8a6ff' : '#fff0a6';
          ctx.beginPath(); ctx.arc(dx, 24, 7, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.restore();
      break;
    }
    case 'pumpkins':
      [-34, 0, 34].forEach((dx, i) => {
        ctx.fillStyle = '#ff944d'; ctx.beginPath(); ctx.arc(x + dx, y - 18 - (i === 1 ? 4 : 0), 18 + (i === 1 ? 4 : 0), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (wf.pumpkinsLit) { ctx.fillStyle = '#fff099'; ctx.beginPath(); ctx.arc(x + dx - 5, y - 21, 3, 0, Math.PI * 2); ctx.arc(x + dx + 5, y - 21, 3, 0, Math.PI * 2); ctx.fill(); }
      });
      break;
    case 'crystal': {
      const cryImg = getSpriteImage('furn_crystal');
      if (cryImg) {
        drawSoftShadow(ctx, x, y + 4, 52, 10);
        drawSpriteAtFeet(ctx, cryImg, x, y + 8, 118);
      } else {
        drawBox3D(ctx, x - 34, y - 2, 68, 46, 18, '#6e528c', '#523b6b', '#3b294f', 10);
        const cg = ctx.createRadialGradient(x - 6, y - 72, 4, x, y - 66, 24);
        cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.5, '#c78cff'); cg.addColorStop(1, '#7149b8');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y - 66, 22, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'treasureChest': {
      const chImg = getSpriteImage('furn_treasure_chest');
      drawSoftShadow(ctx, x, y + 4, 56, 11);
      if (chImg) {
        drawSpriteAtFeet(ctx, chImg, x, y + 8, 112);
        if (wf.chestOpen) {
          const tg = ctx.createRadialGradient(x, y - 58, 6, x, y - 58, 60);
          tg.addColorStop(0, 'rgba(255, 224, 110, 0.52)'); tg.addColorStop(1, 'rgba(255, 224, 110, 0)');
          ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(x, y - 58, 60, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        drawBox3D(ctx, x - 44, y - 2, 88, 56, 20, '#b57c4b', '#8c5a32', '#6b4222', 8);
      }
      break;
    }
    case 'skeletonStage': {
      // Glowing purple-gold stone dance rune rug in the Skeleton Crypt!
      ctx.fillStyle = (wf.skeletonDance || 0) > 0 ? 'rgba(199, 140, 255, 0.36)' : 'rgba(120, 92, 165, 0.24)';
      ctx.strokeStyle = (wf.skeletonDance || 0) > 0 ? '#ffd166' : 'rgba(255, 214, 112, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(x, y - 6, 76, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '18px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText((wf.skeletonDance || 0) > 0 ? '🎵 💀 🎵' : '💀 🦴 💀', x, y - 4);
      break;
    }
    case 'polterBell': {
      drawSoftShadow(ctx, x, y + 3, 24, 6);
      drawBox3D(ctx, x - 20, y - 2, 40, 56, 14, '#5e467d', '#44325e', '#312345', 8);
      const active = (wf.poltergeistTimer || 0) > 0;
      ctx.fillStyle = active ? '#e0b3ff' : '#ffd166';
      ctx.beginPath(); ctx.arc(x, y - 74 + (active ? Math.sin(nowSec * 14) * 3 : 0), 16, Math.PI, 0);
      ctx.lineTo(x + 20, y - 58); ctx.lineTo(x - 20, y - 58); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👻', x, y - 96);
      break;
    }
  }
  ctx.restore();
}

function drawStationOverlays(ctx, state, venue, nowSec) {
  // Note: Sleeping characters tuck naturally into the real painted bed quilt (NO cartoonish purple lozenge!).
  const isEmptyCanvas = !!state.worldFlags?.emptyCanvas;
  // Foreground Rainbow Ball Pit wall & bouncing front balls so babies look genuinely nestled INSIDE the ball pit!
  const ballPitSts = [
    ...(isEmptyCanvas ? [] : venue.stations.filter(s => s.id === 'ballPit')),
    ...state.props.filter(p => p.kind === 'furnBallPit' && !p.isDragged && !p.heldBy).map(p => ({ id: p.id, x: p.x, y: getFloorY(p.floor ?? 0) })),
  ];
  for (const bp of ballPitSts) {
    ctx.save();
    const boost = (state.worldFlags.ballPitBounce || 0) > 0 ? 7.0 : 2.2;
    const bCols = ['#ff6b9d', '#ffd166', '#4ade80', '#38bdf8', '#c084fc', '#fb923c'];
    for (let i = 0; i < 9; i++) {
      const bx = bp.x - 68 + i * 17;
      const by = bp.y - 30 - Math.abs(Math.sin(nowSec * (boost > 4 ? 8.0 : 3.4) + i * 1.3)) * boost;
      ctx.fillStyle = bCols[i % bCols.length]; ctx.strokeStyle = 'rgba(65, 42, 34, 0.55)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(bx - 3, by - 3, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    // Translucent pastel front rim wall of the ball pit!
    const rimG = ctx.createLinearGradient(bp.x - 86, bp.y - 30, bp.x + 86, bp.y);
    rimG.addColorStop(0, '#ff9ec4'); rimG.addColorStop(0.5, '#fde68a'); rimG.addColorStop(1, '#93c5fd');
    ctx.fillStyle = rimG; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    roundRect(ctx, bp.x - 86, bp.y - 30, 172, 28, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    roundRect(ctx, bp.x - 76, bp.y - 26, 152, 6, 3); ctx.fill();
    ctx.restore();
  }
  // Swirling purple atmospheric graveyard ground mist in Spooky Mokka Graveyard!
  if (venue.id === 'graveyard') {
    ctx.save();
    for (let m = 0; m < 8; m++) {
      const mx = 660 + ((m * 165 + nowSec * (12 + (m % 3) * 5)) % 1220);
      const my = FLOOR_0_Y - 6 + Math.sin(nowSec * 1.4 + m) * 5;
      const mg = ctx.createRadialGradient(mx, my, 8, mx, my, 76);
      mg.addColorStop(0, 'rgba(196, 168, 255, 0.24)');
      mg.addColorStop(1, 'rgba(196, 168, 255, 0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(mx, my, 76, 22, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  const bath = isEmptyCanvas ? null : venue.stations.find(s => s.id === 'bath' || s.id === 'mosaicTub');
  if (bath) {
    const hasBathSprite = !!(bath.id === 'mosaicTub' ? getSpriteImage('furn_hundertwasser_tub') : getSpriteImage('furn_bath'));
    const bather = state.characters.find(c => c.state === 'acting' && c.targetStationId === bath.id);
    const level = typeof state.worldFlags.bathWaterLevel === 'number' ? state.worldFlags.bathWaterLevel : (state.worldFlags.bathFull ? 1 : 0);
    if (!hasBathSprite) {
      ctx.save();
      if (level > 0.15) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        for (let i = 0; i < 8; i++) {
          ctx.beginPath(); ctx.arc(bath.x - 50 + i * 14.5, bath.y - 34 - level * 14 + Math.sin(nowSec * 3 + i) * 2.5, (6 + level * 4) + (i % 3) * 2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(122, 89, 72, 0.55)'; ctx.lineWidth = 1.6;
      roundRect(ctx, bath.x - 68, bath.y - 44, 136, 38, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e5b84b'; ctx.beginPath(); ctx.arc(bath.x - 46, bath.y - 4, 7, 0, Math.PI * 2); ctx.arc(bath.x + 46, bath.y - 4, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (bather && bather.bathPhase === 'in_water' && level > 0.15) {
      ctx.save();
      for (let i = 0; i < 7; i++) {
        const bx = bath.x - 38 + i * 13;
        const by = bath.y - 40 - level * 12 + Math.sin(nowSec * 3.5 + i) * 2.5;
        const br = 8.5 + (i % 3) * 2;
        const bg = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, 1, bx, by, br);
        bg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        bg.addColorStop(0.75, 'rgba(232, 249, 255, 0.84)');
        bg.addColorStop(1, 'rgba(165, 224, 245, 0.35)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }
  // Humorous Smelly Bathroom Cloud Animation (strictly ABOVE head hairline so face is 100% clear!)
  if ((state.worldFlags.toiletStink || 0) > 0) {
    const sx = state.worldFlags.toiletStinkX || (venue.stations.find(s => s.id === 'toilet')?.x) || 856;
    const sy = state.worldFlags.toiletStinkY || FLOOR_1_Y;
    const alpha = Math.min(1, state.worldFlags.toiletStink / 2.2);
    ctx.save();
    ctx.globalAlpha = alpha;
    // Soft translucent lime-green smelly cloud floating cleanly above the head!
    const sg = ctx.createRadialGradient(sx, sy - 134, 6, sx, sy - 134, 38);
    sg.addColorStop(0, 'rgba(132, 204, 22, 0.42)');
    sg.addColorStop(0.6, 'rgba(163, 230, 53, 0.22)');
    sg.addColorStop(1, 'rgba(163, 230, 53, 0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy - 134, 38, 0, Math.PI * 2); ctx.fill();
    // 3 wavy rising comic green stink ribbons strictly above the hairline (sy - 108 -> sy - 154)!
    ctx.strokeStyle = 'rgba(101, 163, 13, 0.80)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let w = -1; w <= 1; w++) {
      const ox = sx + w * 13;
      const shift = Math.sin(nowSec * 5 + w * 1.6) * 4.5;
      ctx.beginPath();
      ctx.moveTo(ox, sy - 108);
      ctx.quadraticCurveTo(ox + shift, sy - 122, ox - shift * 0.6, sy - 136);
      ctx.quadraticCurveTo(ox + shift, sy - 146, ox, sy - 154);
      ctx.stroke();
    }
    // Two tiny buzzing winged cartoon flies orbiting high around the stink cloud (never over eyes/hair)!
    for (let f = 0; f < 2; f++) {
      const ang = nowSec * (4.6 + f * 1.3) + f * 3.1;
      const fx = sx + Math.cos(ang) * (28 + f * 7);
      const fy = sy - 136 + Math.sin(ang * 1.4) * 10;
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.ellipse(fx, fy, 2.8, 1.9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath(); ctx.ellipse(fx - 2.4, fy - 2.6, 2.5, 1.3, -0.4, 0, Math.PI * 2); ctx.ellipse(fx + 2.4, fy - 2.6, 2.5, 1.3, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    // Cute comic "P.U.!" stink pill dynamically sized via measureText so it never clips!
    ctx.font = '800 10.5px Fredoka, sans-serif';
    const puText = 'P.U.! 💨';
    const puW = Math.max(50, Math.ceil(ctx.measureText(puText).width) + 16);
    const puBob = Math.sin(nowSec * 4) * 2.5;
    ctx.fillStyle = '#ecfccb'; ctx.strokeStyle = '#65a30d'; ctx.lineWidth = 1.6;
    roundRect(ctx, sx - puW / 2, sy - 174 + puBob, puW, 20, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3f6212'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(puText, sx, sy - 164 + puBob);
    ctx.restore();
  }
  // Foreground pass: Bath/Shower Folding Changing Screen (runs in ANY venue, with or without a tub!)
  const activeBathChar = state.characters.find(c => c.state === 'acting' && (c.bathPhase === 'screen_in' || c.bathPhase === 'towel_wrap'));
  if (activeBathChar) {
    const bst = resolveTargetStation(state, venue, activeBathChar.targetStationId);
    const bstKind = bst ? (bst.baseId || bst.id) : null;
    if (bst && (bstKind === 'bath' || bstKind === 'mosaicTub' || bstKind === 'shower')) {
      const sx = bstKind === 'shower' ? (bst.x - 46) : (bst.x - 56);
      drawFoldingChangingScreen(ctx, sx, bst.y, nowSec, activeBathChar.bathPhase === 'screen_in');
    }
  }
  // Foreground pass for any player-placed Changing Screen when a character is actively changing behind it!
  for (const c of state.characters) {
    if (c.state === 'acting' && c.bathPhase === 'screen_change' && c.targetStationId?.startsWith('propst_')) {
      const pid = c.targetStationId.slice(7);
      const sp = state.props.find(p => p.id === pid && p.kind === 'furnScreen');
      if (sp) drawFoldingChangingScreen(ctx, sp.x, getFloorY(sp.floor ?? 0), nowSec, true);
    }
  }
  // Soft frosted glass shower door anchored cleanly to wall with brass hinge bar + steam clipped INSIDE!
  const shower = isEmptyCanvas ? null : venue.stations.find(s => s.id === 'shower');
  if (shower) {
    ctx.save();
    ctx.fillStyle = state.worldFlags.showerOn ? 'rgba(218, 240, 246, 0.20)' : 'rgba(218, 240, 246, 0.14)';
    ctx.strokeStyle = 'rgba(182, 148, 92, 0.62)'; ctx.lineWidth = 1.6;
    roundRect(ctx, shower.x - 27, shower.y - 146, 36, 134, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d4ab55'; ctx.fillRect(shower.x + 25, shower.y - 146, 3, 134);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(shower.x - 18, shower.y - 124); ctx.lineTo(shower.x - 3, shower.y - 98); ctx.stroke();
    if (state.worldFlags.showerOn) {
      ctx.beginPath(); roundRect(ctx, shower.x - 26, shower.y - 146, 52, 134, 5); ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      for (let i = 0; i < 4; i++) {
        const sy = shower.y - 126 - ((nowSec * 12 + i * 9) % 20);
        ctx.beginPath(); ctx.arc(shower.x - 10 + i * 7, sy, 4.5 + (i % 2) * 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }
}

function drawStreetForeground(ctx, state, venue, sky, nowSec) {
  ctx.save();
  // Only place street lamps OUTSIDE building walls (never stabbing through wide loft interiors!)
  const lampXs = venue.layout === 'loft' ? [48, 1982] : [48, 1185, 1982];
  for (const lx of lampXs) {
    ctx.fillStyle = '#554d5c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    roundRect(ctx, lx - 4.5, FLOOR_0_Y - 122, 9, 152, 4); ctx.fill(); ctx.stroke();
    roundRect(ctx, lx - 13, FLOOR_0_Y + 20, 26, 11, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sky.star > 0.2 ? '#fff0a6' : '#f2f7f8';
    ctx.beginPath(); ctx.arc(lx, FLOOR_0_Y - 128, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  const amb = state.ambient;
  if (amb && Array.isArray(amb.vehicles)) {
    // TRUE-TO-SCALE Illustrated Street Traffic WITH Riders, Cyclists, Drivers & Emergency Vehicles!
    const laneSorted = [...amb.vehicles].sort((a, b) => (a.lane || 0) - (b.lane || 0));
    for (const v of laneSorted) {
      if (v.cooldown > 0) continue;
      const laneY = STREET_Y + (v.lane === 0 ? 18 : 54);
      drawScaledStreetVehicle(ctx, v, laneY, sky, nowSec);
    }
  }
  ctx.restore();
}

function drawScaledStreetVehicle(ctx, v, laneY, sky, nowSec) {
  const dir = v.dir || 1;
  const wheelRot = (v.x * 0.072) * dir;
  const k = v.kind || 'car_mint';
  const isMotor = k !== 'bike';
  // Springy storybook suspension bounce + micro road hum!
  const suspBob = isMotor ? (Math.sin(nowSec * 12 + v.x * 0.035) * 1.15) : (Math.sin(nowSec * 9) * 0.9);

  ctx.save();
  const shadowRx = k === 'bus' ? 116 : (k === 'firetruck' ? 108 : (k === 'ambulance' ? 98 : (k === 'bike' || k === 'scooter' ? 38 : 78)));
  drawSoftShadow(ctx, v.x, laneY + 5, shadowRx, 9);

  // Drifting translucent cartoon exhaust puffs behind moving motor vehicles!
  if (isMotor) {
    for (let ep = 0; ep < 3; ep++) {
      const et = ((nowSec * 1.9 + ep * 0.33 + (v.x * 0.002)) % 1);
      const ex = v.x - dir * (shadowRx * 0.92 + et * 36);
      const ey = laneY - 12 - et * 14 + Math.sin(nowSec * 6 + ep) * 2;
      ctx.fillStyle = `rgba(235, 242, 248, ${(1 - et) * 0.42})`;
      ctx.beginPath(); ctx.arc(ex, ey, 4 + et * 6.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Warm volumetric headlights at dusk/night!
  if (sky.star > 0.22 && isMotor) {
    const hx = v.x + dir * (shadowRx * 0.88), hy = laneY - 28;
    const hg = ctx.createLinearGradient(hx, hy, hx + dir * 168, hy);
    hg.addColorStop(0, 'rgba(255, 244, 175, 0.56)'); hg.addColorStop(1, 'rgba(255, 244, 175, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.moveTo(hx, hy - 8); ctx.lineTo(hx + dir * 168, hy - 30); ctx.lineTo(hx + dir * 168, hy + 24); ctx.lineTo(hx, hy + 8); ctx.closePath(); ctx.fill();
  }

  ctx.translate(v.x, laneY + 2 + suspBob);
  ctx.scale(dir, 1);

  const drawWheel = (wx, wy, r) => {
    // Dark recessed wheel-arch cavity + tyre + chrome rim + 5-spoke spinning alloy!
    ctx.fillStyle = '#242936';
    ctx.beginPath(); ctx.arc(wx, wy - 2, r + 3.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#2b303d'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(wx, wy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(wx, wy, r * 0.78, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e8eef5'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(wx, wy, r * 0.56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let s = 0; s < 5; s++) {
      const a = wheelRot + s * (Math.PI * 2 / 5);
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(a) * r * 0.50, wy + Math.sin(a) * r * 0.50); ctx.stroke();
    }
    ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(wx, wy, r * 0.18, 0, Math.PI * 2); ctx.fill();
  };
  const drawGlassGlare = (gx, gy, gw, gh) => {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.moveTo(gx + gw * 0.22, gy + 2); ctx.lineTo(gx + gw * 0.48, gy + 2);
    ctx.lineTo(gx + gw * 0.28, gy + gh - 2); ctx.lineTo(gx + gw * 0.08, gy + gh - 2);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  const drawMiniFace = (fx, fy, hatCol = '#ff7eb6', skin = '#ffd8be') => {
    ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(fx, fy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(fx + 3, fy - 1, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 130, 165, 0.5)'; ctx.beginPath(); ctx.arc(fx + 1, fy + 2.5, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hatCol; ctx.beginPath(); ctx.arc(fx, fy - 4, 9, Math.PI, 0); ctx.fill();
  };

  if (k === 'bus') {
    // Glossy Illustrated Red London Double-Decker Bus (232 x 128px) with driver, passengers & route display!
    const bg = ctx.createLinearGradient(0, -126, 0, -14);
    bg.addColorStop(0, '#ee4b5a'); bg.addColorStop(0.5, '#d63344'); bg.addColorStop(1, '#b52233');
    ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    roundRect(ctx, -114, -126, 228, 110, 17); ctx.fill(); ctx.stroke();
    // Glossy roof highlight + cream belt stripe + chrome bumpers
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; roundRect(ctx, -104, -122, 208, 6, 3); ctx.fill();
    ctx.fillStyle = '#fff5dc'; ctx.fillRect(-112, -73, 224, 8);
    ctx.fillStyle = '#d4dbe4'; roundRect(ctx, -118, -26, 12, 10, 4); ctx.fill(); roundRect(ctx, 106, -26, 12, 10, 4); ctx.fill();
    // Upper deck windows + waving passengers!
    for (let i = 0; i < 5; i++) {
      const wx = -98 + i * 40;
      ctx.fillStyle = sky.star > 0.25 ? '#ffeaa0' : '#d6f0ff';
      roundRect(ctx, wx, -115, 32, 31, 6); ctx.fill(); ctx.stroke();
      if (i % 2 === 0) drawMiniFace(wx + 16, -94, ['#ffd166', '#7ce2c3', '#c78cff'][i % 3]);
      drawGlassGlare(wx, -115, 32, 31);
    }
    // Lower deck windows + driver cab!
    for (let i = 0; i < 4; i++) {
      const wx = -98 + i * 42;
      ctx.fillStyle = sky.star > 0.25 ? '#ffeaa0' : '#d6f0ff';
      roundRect(ctx, wx, -60, 34, 28, 6); ctx.fill(); ctx.stroke();
      if (i === 1) drawMiniFace(wx + 17, -42, '#ff85b3');
      drawGlassGlare(wx, -60, 34, 28);
    }
    ctx.fillStyle = '#d6f0ff'; roundRect(ctx, 74, -60, 32, 32, 6); ctx.fill(); ctx.stroke();
    drawMiniFace(89, -42, '#2d3748');
    drawGlassGlare(74, -60, 32, 32);
    // Warm chrome-ringed headlight + ruby tail-light
    ctx.fillStyle = '#fff3a6'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(112, -28, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(-112, -32, 4.5, 0, Math.PI * 2); ctx.fill();
    drawWheel(-64, -14, 17); drawWheel(66, -14, 17);
  } else if (k === 'ambulance') {
    // Sleek Illustrated European/UK Emergency Ambulance (196 x 98px) with Battenburg chequers, Red Cross roundel, paramedic & twin flashing LED beacons!
    const ag = ctx.createLinearGradient(0, -92, 0, -14);
    ag.addColorStop(0, '#ffffff'); ag.addColorStop(0.65, '#f5f8fc'); ag.addColorStop(1, '#dce5ef');
    ctx.fillStyle = ag; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    // Aerodynamic rounded ambulance body + smoothly sloped nose & bonnet!
    ctx.beginPath();
    ctx.moveTo(-94, -16);
    ctx.lineTo(-94, -80);
    ctx.quadraticCurveTo(-94, -92, -80, -92);
    ctx.lineTo(44, -92);
    ctx.quadraticCurveTo(56, -92, 66, -78);
    ctx.lineTo(80, -54);
    ctx.quadraticCurveTo(96, -50, 96, -34);
    ctx.lineTo(96, -16);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Soft glossy roof highlight
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; roundRect(ctx, -84, -88, 124, 5, 2.5); ctx.fill();
    // Authentic UK/EU Yellow & Emerald-Green Battenburg Reflective Chequered Side Stripe!
    for (let bi = 0; bi < 15; bi++) {
      const bx = -91 + bi * 12.2;
      ctx.fillStyle = bi % 2 === 0 ? '#e5ff3b' : '#10b981';
      ctx.fillRect(bx, -36, 12.2, 6);
      ctx.fillStyle = bi % 2 === 0 ? '#10b981' : '#e5ff3b';
      ctx.fillRect(bx, -30, 12.2, 6);
    }
    // Side medical bay tinted window + crisp white roundel with bold crimson Medical Cross!
    ctx.fillStyle = '#cfeaff'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6;
    roundRect(ctx, -82, -80, 32, 24, 5); ctx.fill(); ctx.stroke();
    drawGlassGlare(-82, -80, 32, 24);
    // Red Cross inside clean emerald-rimmed roundel
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(-14, -64, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e63946';
    roundRect(ctx, -19.5, -78, 11, 28, 2.5); ctx.fill();
    roundRect(ctx, -28, -69.5, 28, 11, 2.5); ctx.fill();
    // Tidy "AMBULANCE" lettering above Battenburg stripe
    ctx.fillStyle = '#0f766e'; ctx.font = '800 8px Fredoka, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('AMBULANCE', -14, -39.5);
    // Sloped Cab Windscreen + Smiling Uniformed Paramedic Driver + Wing Mirror!
    ctx.fillStyle = '#d4f0ff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(42, -82); ctx.lineTo(60, -82); ctx.lineTo(75, -54); ctx.lineTo(42, -54); ctx.closePath();
    ctx.fill(); ctx.stroke();
    drawMiniFace(54, -64, '#1d4ed8');
    drawGlassGlare(42, -82, 32, 28);
    ctx.fillStyle = '#475569'; roundRect(ctx, 73, -58, 6, 9, 2); ctx.fill();
    // Chrome bumpers, front grille, chrome-ringed headlight + flashing grille strobe!
    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    roundRect(ctx, -98, -24, 10, 9, 3); ctx.fill(); ctx.stroke();
    roundRect(ctx, 88, -24, 12, 9, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff5a6'; ctx.beginPath(); ctx.arc(92, -33, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(-93, -32, 4.5, 0, Math.PI * 2); ctx.fill();
    // Twin Alternating Blue / Red LED Emergency Lightbars with Sweeping Radial Beacon Halos!
    const flash = Math.floor(nowSec * 9) % 2 === 0;
    const drawBeacon = (bx, by, isBlue) => {
      const col = isBlue ? '#38bdf8' : '#ef4444';
      const glow = ctx.createRadialGradient(bx, by, 2, bx, by, 30);
      glow.addColorStop(0, isBlue ? 'rgba(56, 189, 248, 0.72)' : 'rgba(239, 68, 68, 0.72)');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(bx, by, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      roundRect(ctx, bx - 9, by - 5, 18, 10, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bx, by - 1, 2.8, 0, Math.PI * 2); ctx.fill();
    };
    drawBeacon(44, -96, flash);
    drawBeacon(-78, -96, !flash);
    // Front grille strobe glint
    ctx.fillStyle = flash ? '#38bdf8' : '#ef4444';
    ctx.beginPath(); ctx.arc(95, -42, 3.2, 0, Math.PI * 2); ctx.fill();
    drawWheel(-54, -14, 15.5); drawWheel(62, -14, 15.5);
  } else if (k === 'firetruck') {
    // Glossy Cherry-Red Ladder Fire Engine (212 x 104px) with metallic hose lockers, silver ladder, firefighter & pulsing blue beacons!
    const fg = ctx.createLinearGradient(0, -94, 0, -14);
    fg.addColorStop(0, '#f44354'); fg.addColorStop(0.55, '#dc2638'); fg.addColorStop(1, '#b51a2a');
    ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    roundRect(ctx, -104, -88, 158, 72, 11); ctx.fill(); ctx.stroke();
    roundRect(ctx, 48, -94, 56, 78, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; roundRect(ctx, -96, -84, 144, 5, 2.5); ctx.fill();
    // High-vis yellow/white safety stripe & brushed aluminium roller-shutter lockers!
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-102, -34, 204, 8);
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5;
    roundRect(ctx, -88, -74, 48, 34, 4); ctx.fill(); ctx.stroke();
    roundRect(ctx, -30, -74, 48, 34, 4); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(100,116,139,0.4)'; ctx.lineWidth = 1;
    for (let ry = -68; ry < -44; ry += 6) {
      ctx.beginPath(); ctx.moveTo(-86, ry); ctx.lineTo(-42, ry); ctx.moveTo(-28, ry); ctx.lineTo(16, ry); ctx.stroke();
    }
    // Silver Extendable Roof Ladder!
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-98, -94); ctx.lineTo(44, -104); ctx.moveTo(-98, -102); ctx.lineTo(44, -112); ctx.stroke();
    ctx.lineWidth = 2;
    for (let lx = -90; lx <= 36; lx += 16) { ctx.beginPath(); ctx.moveTo(lx, -94 - (lx + 98) * 0.07); ctx.lineTo(lx, -102 - (lx + 98) * 0.07); ctx.stroke(); }
    // Firefighter driver inside cab
    ctx.fillStyle = '#d8f2ff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    roundRect(ctx, 58, -84, 36, 30, 6); ctx.fill(); ctx.stroke();
    drawMiniFace(76, -65, '#f59e0b');
    drawGlassGlare(58, -84, 36, 30);
    // Chrome bumper + bright headlight + pulsing blue beacon!
    ctx.fillStyle = '#cbd5e1'; roundRect(ctx, 96, -24, 12, 9, 3); ctx.fill();
    ctx.fillStyle = '#fff5a6'; ctx.beginPath(); ctx.arc(101, -33, 5.5, 0, Math.PI * 2); ctx.fill();
    const fBlue = Math.floor(nowSec * 9) % 2 === 0;
    const fglow = ctx.createRadialGradient(74, -99, 2, 74, -99, 28);
    fglow.addColorStop(0, fBlue ? 'rgba(56, 189, 248, 0.72)' : 'rgba(59, 130, 246, 0.25)'); fglow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = fglow; ctx.beginPath(); ctx.arc(74, -99, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fBlue ? '#38bdf8' : '#1d4ed8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    roundRect(ctx, 64, -104, 20, 11, 5); ctx.fill(); ctx.stroke();
    drawWheel(-62, -14, 16); drawWheel(72, -14, 16);
  } else if (k === 'bike') {
    // True-to-Scale Pastel Bicycle WITH Cheerful Pedalling Cyclist!!
    const pedal = nowSec * 9;
    drawWheel(-26, -18, 17); drawWheel(26, -18, 17);
    ctx.strokeStyle = '#45b899'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, -18); ctx.lineTo(-4, -38); ctx.lineTo(20, -38); ctx.lineTo(-2, -18); ctx.closePath();
    ctx.moveTo(26, -18); ctx.lineTo(18, -50); ctx.lineTo(26, -52);
    ctx.stroke();
    ctx.fillStyle = '#e0a96d'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    roundRect(ctx, 21, -46, 14, 12, 3); ctx.fill(); ctx.stroke();
    const kneeY = -28 + Math.sin(pedal) * 6;
    ctx.strokeStyle = '#3b4a6b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-8, -44); ctx.lineTo(0, kneeY); ctx.lineTo(-2 + Math.cos(pedal) * 6, -18 + Math.sin(pedal) * 5); ctx.stroke();
    ctx.fillStyle = '#ff7eb6'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    roundRect(ctx, -16, -68, 20, 26, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ff7eb6'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-2, -62); ctx.lineTo(20, -50); ctx.stroke();
    drawMiniFace(-2, -77, '#ffd166', '#ffe0c4');
  } else if (k === 'scooter') {
    // Pastel Vespa Scooter WITH Helmeted Rider!
    drawWheel(-24, -13, 12); drawWheel(24, -13, 12);
    ctx.fillStyle = '#89d4ff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    roundRect(ctx, -34, -38, 36, 22, 10); ctx.fill(); ctx.stroke();
    roundRect(ctx, 12, -52, 14, 38, 6); ctx.fill(); ctx.stroke();
    ctx.fillRect(-10, -22, 26, 8);
    ctx.fillStyle = '#9b82e3'; roundRect(ctx, -18, -64, 20, 26, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#9b82e3'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-4, -56); ctx.lineTo(16, -48); ctx.stroke();
    drawMiniFace(-6, -74, '#ff85b3', '#f5cca8');
  } else {
    // Gorgeous Retro Storybook Pastel Mini/Hatchback (158 x 78px) with metallic shading, chrome trim, roof luggage, driver & passenger!
    const palettes = {
      car_yellow: ['#ffe07d', '#ffd166', '#e6ad3a'],
      car_blue:   ['#99d6ff', '#7cc6fe', '#529ee0'],
      car_pink:   ['#ffb3d1', '#ff85b3', '#df6092'],
      car_mint:   ['#9cf0d4', '#6ee0bb', '#45b894'],
    };
    const [cHi, cMid, cLo] = palettes[k] || palettes.car_mint;
    // Cute wooden roof luggage rack + striped holiday suitcase on yellow/blue cars!
    if (k === 'car_yellow' || k === 'car_blue') {
      ctx.strokeStyle = '#9c6b43'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-26, -77); ctx.lineTo(14, -77); ctx.moveTo(-20, -77); ctx.lineTo(-20, -73); ctx.moveTo(8, -77); ctx.lineTo(8, -73); ctx.stroke();
      ctx.fillStyle = k === 'car_yellow' ? '#ff7eb6' : '#ffd166'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      roundRect(ctx, -22, -91, 30, 14, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff5dc'; ctx.fillRect(-15, -91, 4, 14); ctx.fillRect(-3, -91, 4, 14);
    }
    // Sculpted 3D gradient cabin roof + curved lower hatchback body
    const cg = ctx.createLinearGradient(0, -76, 0, -14);
    cg.addColorStop(0, cHi); cg.addColorStop(0.55, cMid); cg.addColorStop(1, cLo);
    ctx.fillStyle = cg; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-48, -46);
    ctx.bezierCurveTo(-40, -76, -24, -76, -8, -76);
    ctx.lineTo(18, -76);
    ctx.bezierCurveTo(36, -76, 48, -68, 56, -46);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Main curved body with rounded bonnet & rear fender
    ctx.beginPath();
    ctx.moveTo(-76, -24);
    ctx.quadraticCurveTo(-78, -46, -60, -48);
    ctx.lineTo(58, -48);
    ctx.quadraticCurveTo(78, -46, 78, -26);
    ctx.quadraticCurveTo(78, -14, 64, -14);
    ctx.lineTo(-64, -14);
    ctx.quadraticCurveTo(-76, -14, -76, -24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Glossy cream pinstripe & door seam + silver handle + wing mirror
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; roundRect(ctx, -64, -44, 128, 4, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90, 63, 52, 0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, -17); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; roundRect(ctx, 6, -38, 10, 3.5, 1.5); ctx.fill();
    ctx.fillStyle = cLo; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    roundRect(ctx, 48, -51, 7, 6, 2.5); ctx.fill(); ctx.stroke();
    // Tinted cabin windows + diagonal glare + smiling driver + waving passenger!
    ctx.fillStyle = '#dcf4ff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    roundRect(ctx, -36, -70, 32, 22, 7); ctx.fill(); ctx.stroke();
    roundRect(ctx, 3, -70, 38, 22, 7); ctx.fill(); ctx.stroke();
    drawMiniFace(-20, -56, '#c084fc', '#f2c6a0');
    drawMiniFace(22, -56, '#ff7eb6', '#ffe0c4');
    drawGlassGlare(-36, -70, 32, 22);
    drawGlassGlare(3, -70, 38, 22);
    // Chrome front & rear bumpers + chrome-ringed round headlight + ruby tail-light!
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    roundRect(ctx, -80, -24, 11, 8, 3.5); ctx.fill(); ctx.stroke();
    roundRect(ctx, 69, -24, 11, 8, 3.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff5a6'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(73, -34, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff5978'; ctx.beginPath(); ctx.arc(-74, -34, 4.8, 0, Math.PI * 2); ctx.fill();
    drawWheel(-45, -14, 15.5); drawWheel(47, -14, 15.5);
  }
  ctx.restore();
}

function drawDropHints(ctx, state, venue, dragInfo, nowSec) {
  const pulse = 0.65 + 0.35 * Math.sin(nowSec * 6);
  ctx.save(); ctx.setLineDash([7, 6]); ctx.lineWidth = 3;
  if (dragInfo.type === 'char') {
    const c = state.characters.find(x => x.id === dragInfo.id);
    for (const st of venue.stations) {
      if (!st.action || st.capacity === 0) continue;
      if (st.petOnly && !c?.isPet) continue;
      if (c?.isPet && !st.petFriendly) continue;
      ctx.strokeStyle = `rgba(255, 209, 102, ${pulse})`;
      ctx.beginPath(); ctx.arc(st.x, st.y - 38, 38, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (dragInfo.type === 'prop') {
    const dp = state.props.find(x => x.id === dragInfo.id);
    // Illuminate ALL magnetic Wall Shelves & Tabletops so players can place ANY item on shelves & tables!
    for (const rm of venue.rooms) {
      if (rm.building === 'outdoor' || !rm.wall || rm.id === 'stairs0' || rm.id === 'stairs1' || rm.id === 'stairs_b') continue;
      const fy = getFloorY(rm.floor);
      if (rm.x2 - rm.x1 > 120) {
        for (const sy of [fy - 186, fy - 134, fy - 68]) {
          const near = dp && dp.x >= rm.x1 + 14 && dp.x <= rm.x2 - 14 && Math.abs(dp.y - sy) < 34;
          ctx.strokeStyle = near ? 'rgba(255, 209, 102, 0.96)' : `rgba(145, 232, 212, ${0.42 + 0.18 * pulse})`;
          ctx.lineWidth = near ? 4.5 : 2.2;
          ctx.beginPath(); ctx.moveTo(rm.x1 + 26, sy); ctx.lineTo(rm.x2 - 26, sy); ctx.stroke();
        }
      }
    }
    ctx.lineWidth = 3;
    for (const c of state.characters) {
      ctx.strokeStyle = `rgba(255, 126, 182, ${pulse})`;
      ctx.beginPath(); ctx.arc(c.x, c.y - 40, 40, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
}

// =========================================================================
// STUDIO ILLUSTRATED CHARACTERS + EXPANDED CUSTOM TOCA DRESS-UP
// =========================================================================
const STUDIO_CHAR_IDS = new Set(['mokka', 'pippa', 'boba', 'lulu', 'sunny']);

export function getCharacterSpriteKey(c) {
  if (!c || c.isPet) return null;
  if (c.look?.customized) return null;
  if (c.look?.spriteKey) return c.look.spriteKey;
  if (STUDIO_CHAR_IDS.has(c.id)) return 'char_' + c.id;
  return null;
}

function resolveTargetStation(state, venue, targetId) {
  if (!targetId) return null;
  const builtIn = venue.stations.find(s => s.id === targetId);
  if (builtIn) return builtIn;
  if (targetId.startsWith('propst_')) {
    const pid = targetId.slice(7);
    const p = state.props.find(x => x.id === pid);
    if (!p) return null;
    const KIND_TO_BASE = {
      furnBed: 'bed', miniTent: 'bed', furnSofa: 'sofa', furnBauhaus: 'bauhausSofa',
      beanbag: 'sofa', furnThrone: 'throne', furnPiano: 'piano', furnTv: 'tv',
      furnPc: 'desk', furnVanity: 'vanity', furnEasel: 'easel', furnTable: 'table',
      furnClaw: 'claw', furnArcade: 'arcade', furnBookcase: 'bookshelf', furnWardrobe: 'wardrobe',
      furnCauldron: 'cauldron', furnCatTree: 'catTree', furnScreen: 'changingScreen',
      furnStove: 'stove', furnFridge: 'fridge', furnEspresso: 'espresso',
      furnBath: 'bath', furnMosaicTub: 'mosaicTub', furnShower: 'shower',
      furnToilet: 'toilet', furnSink: 'sink', furnOrgan: 'organ',
      furnChalkboard: 'chalkboard', furnCandy: 'candyCounter', furnChemLab: 'chemLab',
      furnCrib: 'crib', furnBallPit: 'ballPit', furnHighchair: 'highchair', furnSpookyGrave: 'spookyGrave',
      hammock: 'hammock', pool: 'pool', fireplace: 'fireplace',
    };
    return { id: targetId, baseId: KIND_TO_BASE[p.kind] || p.kind, x: p.x, y: getFloorY(p.floor ?? 0), floor: p.floor ?? 0 };
  }
  return null;
}

function drawFoldingChangingScreen(ctx, x, y, nowSec, isChanging = false) {
  ctx.save();
  const wiggle = isChanging ? Math.sin(nowSec * 15) * 2.2 : 0;
  ctx.translate(x + wiggle, y);
  drawSoftShadow(ctx, 0, 3, 44, 8);
  const panels = [
    { px: -36, pw: 24, ph: 102, col: '#ffe8f1', skew: -4 },
    { px: -12, pw: 24, ph: 106, col: '#fff7e8', skew: 0  },
    { px:  12, pw: 24, ph: 102, col: '#e6faf4', skew: 4  },
  ];
  for (const pn of panels) {
    // Oak wooden frame + arched scalloped top + pastel linen panel!
    ctx.fillStyle = '#c89b6e'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    roundRect(ctx, pn.px, -pn.ph, pn.pw, pn.ph, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pn.col;
    roundRect(ctx, pn.px + 3, -pn.ph + 4, pn.pw - 6, pn.ph - 10, 5); ctx.fill();
    // Subtle decorative horizontal fabric pleats & tiny embroidered flower
    ctx.strokeStyle = 'rgba(122, 89, 72, 0.16)'; ctx.lineWidth = 1;
    for (let ly = -pn.ph + 22; ly < -14; ly += 16) {
      ctx.beginPath(); ctx.moveTo(pn.px + 5, ly); ctx.lineTo(pn.px + pn.pw - 5, ly); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 133, 179, 0.55)';
    ctx.beginPath(); ctx.arc(pn.px + pn.pw / 2, -pn.ph + 28, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  // Tiny golden brass folding hinges between panels
  ctx.fillStyle = '#e5b84b';
  [-12, 12].forEach(hx => {
    ctx.fillRect(hx - 2, -84, 4, 9);
    ctx.fillRect(hx - 2, -30, 4, 9);
  });
  // Animated Toca Boca comic clothes-change puff above the screen while changing (clean silhouette, no inner rings!)
  if (isChanging) {
    const puffY = -114 - Math.abs(Math.sin(nowSec * 6)) * 8;
    ctx.fillStyle = '#ff85b3';
    ctx.beginPath();
    ctx.arc(-14, puffY, 11.8, 0, Math.PI * 2);
    ctx.arc(0, puffY - 6, 14.8, 0, Math.PI * 2);
    ctx.arc(15, puffY, 11.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
    ctx.beginPath();
    ctx.arc(-14, puffY, 9.6, 0, Math.PI * 2);
    ctx.arc(0, puffY - 6, 12.6, 0, Math.PI * 2);
    ctx.arc(15, puffY, 9.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '14px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(Math.floor(nowSec * 3) % 2 === 0 ? '👕' : '✨', 0, puffY - 3);
  }
  ctx.restore();
}

function drawTowelWrapAndTurban(ctx, c, nowSec, opts = {}) {
  const { inTub = false, inShower = false, wearingTowel = false } = opts;
  const towelCol = c.towelColor || '#ff9ec4';
  const f = c.facing || 1;
  ctx.save();
  // 1. Plush Pastel Bath Towel Sarong Wrap (cleanly draped over torso with soft tapered hem & tucked bow!)
  if (wearingTowel || inShower) {
    ctx.fillStyle = towelCol; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.7; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -45);
    ctx.quadraticCurveTo(0, -48, 16, -45);
    ctx.lineTo(20, -10);
    ctx.quadraticCurveTo(0, -6, -20, -10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Soft white terrycloth cuff trim at top & bottom hem + overlapping wrap fold!
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14.5, -43); ctx.quadraticCurveTo(0, -45.5, 14.5, -43); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, -12); ctx.quadraticCurveTo(0, -9, 18, -12); ctx.stroke();
    ctx.strokeStyle = 'rgba(90, 63, 52, 0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(f * 5, -44); ctx.quadraticCurveTo(f * 2, -28, f * 8, -10); ctx.stroke();
    ctx.fillStyle = towelCol; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(f * 8, -42, 5.2, 3.2, -0.25 * f, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // 2. Fluffy Twisted Spa Head Towel Turban (worn in the bath, towel-dry, & cozy walk-around!)
  if (wearingTowel || inTub) {
    ctx.fillStyle = towelCol; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(0, -88, 22, 13, 0, Math.PI, 0);
    ctx.quadraticCurveTo(23, -84, 17, -77);
    ctx.quadraticCurveTo(0, -83, -17, -77);
    ctx.quadraticCurveTo(-23, -84, -22, -88);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Twisted top swirl dome
    ctx.beginPath(); ctx.ellipse(0, -98, 13, 8, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Soft front twist fold highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath(); ctx.ellipse(0, -86, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // 3. Spa Joy Details: Shampoo Lather Foam + Happy Closed Spa Eyes + Bobbing Rubber Ducky!
  if (inShower) {
    // Frothy shampoo bubbles foaming on top of head!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)'; ctx.strokeStyle = 'rgba(130, 200, 232, 0.6)'; ctx.lineWidth = 1.2;
    [[-14, -90, 7], [-4, -96, 9], [7, -94, 8.5], [15, -88, 6.5], [0, -87, 7]].forEach(([bx, by, br], idx) => {
      const b = Math.sin(nowSec * 5 + idx) * 1.4;
      ctx.beginPath(); ctx.arc(bx, by + b, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  }
  if (inTub) {
    // Cozy soapy foam bubbles across shoulders + bobbing yellow Rubber Ducky right beside them!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'; ctx.strokeStyle = 'rgba(140, 208, 236, 0.55)'; ctx.lineWidth = 1.2;
    [[-22, -32, 8], [-10, -34, 9.5], [4, -33, 9], [18, -31, 8.5]].forEach(([bx, by, br], idx) => {
      ctx.beginPath(); ctx.arc(bx, by + Math.sin(nowSec * 3.5 + idx) * 1.8, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    const dy = -34 + Math.sin(nowSec * 4.2) * 2.5;
    ctx.fillStyle = '#ffd942'; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(24, dy, 8.5, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(28, dy - 7, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.ellipse(33, dy - 6.5, 3, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#251a38'; ctx.beginPath(); ctx.arc(29.5, dy - 8, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  if (inTub || inShower) {
    // Blissful happy shut spa eyes (^ ^) + rosy warm-water blush!
    const skin = c.look?.skin || '#fce0c8';
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(-10 + f * 2, -68, 7.5, 6.2, 0, 0, Math.PI * 2); ctx.ellipse(10 + f * 2, -68, 7.5, 6.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-10 + f * 2, -66, 4.8, Math.PI + 0.3, -0.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(10 + f * 2, -66, 4.8, Math.PI + 0.3, -0.3); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 118, 162, 0.45)';
    ctx.beginPath(); ctx.ellipse(-14 + f * 2, -61, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.ellipse(14 + f * 2, -61, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawCharacter(ctx, c, state, venue, nowSec) {
  if (c.isPet) { drawPet(ctx, c, venue, nowSec); return; }

  const st = resolveTargetStation(state, venue, c.targetStationId);
  const stKind = st ? (st.baseId || st.id) : null;
  let drawX = c.x, drawY = c.y, rot = 0, scaleX = 1, scaleY = 1;

  const isNightNow = state.timeHours >= 21.5 || state.timeHours < 6.5;
  const isSleeping = c.state === 'acting' && (stKind === 'bed' || stKind === 'examBed' || stKind === 'crib' || stKind === 'crib2');
  const isInBallPit = c.state === 'acting' && stKind === 'ballPit';
  const isInHighchair = c.state === 'acting' && (stKind === 'highchair' || stKind === 'highchair2');
  const isRocking = c.state === 'acting' && stKind === 'rockingHorse';
  const isHammock  = c.state === 'acting' && stKind === 'hammock';
  const isNightLounger = isNightNow && c.state === 'acting' && stKind === 'lounger';
  const isDozing   = isSleeping || isHammock || isNightLounger || (isNightNow && c.state === 'acting' && (stKind === 'sofa' || stKind === 'bauhausSofa'));
  const isPunting  = c.state === 'acting' && stKind === 'punt';
  const isSkiing   = c.state === 'acting' && stKind === 'skiSlope';
  const isBehindScreen = c.state === 'acting' && (c.bathPhase === 'screen_in' || c.bathPhase === 'screen_change');
  const isTowelWrapStage = c.state === 'acting' && c.bathPhase === 'towel_wrap';
  const isInTub    = c.state === 'acting' && (stKind === 'bath' || stKind === 'mosaicTub') && c.bathPhase === 'in_water';
  const isInShower = c.state === 'acting' && stKind === 'shower' && c.bathPhase === 'in_water';
  const isBathing  = isInTub || isInShower || (c.state === 'acting' && stKind === 'pool');
  const isShowering = isInShower;
  const isSwimming = c.state === 'acting' && stKind === 'pool';
  const isSwinging = c.state === 'acting' && stKind === 'swing';
  const isFerris   = c.state === 'acting' && stKind === 'ferris';
  const isCoaster  = c.state === 'acting' && stKind === 'coaster';
  const isDancing  = (c.state === 'acting' && (stKind === 'radio' || stKind === 'stageMic' || stKind === 'skeletonStage' || stKind === 'piano'))
    || (c.look?.spriteKey === 'char_skeleton' && (state.worldFlags.skeletonDance || 0) > 0);
  const isSitting  = c.state === 'acting' && (stKind === 'sofa' || stKind === 'bauhausSofa' || stKind === 'throne' || stKind === 'altarPews' || stKind === 'pewBench' || stKind === 'pewBench2' || stKind === 'table' || stKind === 'palladianTable' || stKind === 'bistro' || stKind === 'lounger' || stKind === 'toilet');
  const isEating   = (c.eatingTimer || 0) > 0 || (c.state === 'acting' && (st?.action === 'eat' || st?.action === 'snack' || st?.action === 'pastry' || st?.action === 'cafeChat'));

  if (c.state === 'dangling') { rot = c.dangleAngle; scaleY = 1.07; scaleX = 0.94; }
  else if (isBehindScreen && st) {
    // Stepping behind the folding changing screen — head playfully peeking just over the top edge!
    const sx = stKind === 'changingScreen' ? st.x : (stKind === 'shower' ? st.x - 46 : st.x - 56);
    drawX = sx + Math.sin(nowSec * 9) * 3;
    drawY = st.y - 12 + Math.abs(Math.sin(nowSec * 7)) * 4;
  }
  else if (isTowelWrapStage && st) {
    // Stepping freshly out clear to the side of the changing screen wrapped in a fluffy pastel towel & turban!
    const sx = stKind === 'shower' ? (st.x - 96) : (st.x - 108);
    drawX = sx;
    drawY = st.y - Math.abs(Math.sin(nowSec * 5)) * 3;
  }
  else if (isSleeping) {
    // Cozy head-on-pillow sleep alignment matching the real painted bed quilt or baby crib!
    const breathe = Math.sin(nowSec * 1.9) * 1.6;
    const isCrib = stKind === 'crib' || stKind === 'crib2';
    drawX = st.x - (isCrib ? 4 : 10);
    drawY = st.y - (isCrib ? 38 : 52) + breathe;
    rot = isCrib ? -0.18 : -0.38;
  }
  else if (isInBallPit && st) {
    const idx = Math.abs((c.id || 'a').charCodeAt(c.id.length - 1)) % 3;
    drawX = st.x + (idx - 1) * 34;
    drawY = st.y - 16 - Math.abs(Math.sin(nowSec * 5.2 + idx)) * 8;
    rot = Math.sin(nowSec * 4.5 + idx) * 0.1;
  }
  else if (isInHighchair && st) {
    drawX = st.x;
    drawY = st.y - 34 - Math.abs(Math.sin(nowSec * 8)) * 2.5;
  }
  else if (isRocking && st) {
    const rAng = Math.sin(nowSec * 6.4) * 0.20;
    drawX = st.x + Math.sin(rAng) * 16;
    drawY = st.y - 44;
    rot = rAng;
  }
  else if (isNightLounger) {
    // Reclined stargazing snooze on terrace lounger at night!
    drawX = st.x - 6;
    drawY = st.y - 26 + Math.sin(nowSec * 1.8) * 1.2;
    rot = Math.PI * 0.42;
  }
  else if (isHammock)  {
    const sway = Math.sin(nowSec * 2.0) * 0.12;
    drawX = st.x + Math.sin(nowSec * 2.0) * 6;
    drawY = st.y - 34;
    rot = Math.PI * 0.44 + sway;
  }
  else if (isPunting)  { drawX = st.x - 10; drawY = st.y - 26 + Math.sin(nowSec * 1.9) * 3.5; rot = Math.sin(nowSec * 1.9) * 0.04; }
  else if (isSkiing)   {
    // Carve graceful downhill S-turns & catch air on the St. Anton jump!
    const t = ((nowSec * 0.28 + (c.animPhase || 0) * 0.08) % 1);
    const jumpAir = (t > 0.44 && t < 0.58) ? Math.sin(((t - 0.44) / 0.14) * Math.PI) * 32 : 0;
    drawX = (st.x + 170) - t * 330;
    drawY = (st.y - 265) + t * 255 + Math.sin(t * Math.PI * 5) * 14 - jumpAir;
    rot = -0.22 + Math.cos(t * Math.PI * 5) * 0.16;
  }
  else if (isSwimming) { drawX = st.x + Math.sin(nowSec * 1.5 + c.animPhase) * 38; drawY = st.y - 16 + Math.sin(nowSec * 4.5) * 4; }
  else if (isShowering){ drawX = st.x + 2 + Math.sin(nowSec * 6) * 2; drawY = st.y - 10 + Math.sin(nowSec * 5) * 2.2; rot = Math.sin(nowSec * 5) * 0.04; }
  else if (isInTub)    { drawX = st.x + Math.sin(nowSec * 2.2) * 3; drawY = st.y - 26 + Math.sin(nowSec * 3.4) * 3; rot = Math.sin(nowSec * 2.4) * 0.04; }
  else if (isSwinging) {
    const swAngle = Math.sin(nowSec * 3.4) * 0.28, ropeLen = FLOOR_0_Y - 480 - 28;
    drawX = st.x - Math.sin(swAngle) * ropeLen; drawY = 480 + Math.cos(swAngle) * ropeLen + 8; rot = swAngle * 0.8;
  } else if (isFerris) {
    const spd = state.worldFlags.ferrisFast !== false ? 0.42 : 0.18;
    const a = nowSec * spd;
    drawX = st.x + Math.cos(a) * 132; drawY = st.y - 196 + Math.sin(a) * 132 + 12;
  } else if (isCoaster) {
    const spd = state.worldFlags.coasterTurbo ? 0.17 : 0.095;
    const pt = getCoasterPoint((nowSec * spd) % 1);
    drawX = pt.x; drawY = pt.y + 8; rot = pt.rot; scaleX = 0.62; scaleY = 0.62;
  } else if (isEating) {
    drawY = (isSitting ? c.y - 14 : c.y) - Math.abs(Math.sin(nowSec * 9.5)) * 3.5;
    scaleY = 1 + Math.sin(nowSec * 9.5) * 0.032;
    scaleX = 1 / scaleY;
  } else if (isSitting) { drawY = c.y - 14; }
  else if (isDancing) { drawY = c.y - Math.abs(Math.sin(nowSec * 8.5 + c.animPhase)) * 12; rot = Math.sin(nowSec * 8.5) * 0.12; }
  let walkShear = 0;
  let shadowStride = 1;
  if (c.state === 'walking' || c.state === 'stairs') {
    const isClimbing = c.state === 'stairs';
    const ph = isClimbing ? c.animPhase * 1.25 : c.animPhase;
    const stride = Math.pow(Math.abs(Math.sin(ph)), 0.78);
    drawY = c.y - stride * (isClimbing ? 10.5 : 8.0);
    // Purposeful forward stride lean + natural heel-toe sway + subtle elastic squash-and-stretch!
    rot = (c.facing || 1) * (isClimbing ? 0.10 : 0.055) + Math.sin(ph) * 0.052;
    scaleY = 1 + Math.cos(ph * 2) * 0.048;
    scaleX = 1 / scaleY;
    walkShear = Math.sin(ph) * 0.042;
    shadowStride = 1 - stride * 0.24;
  } else if (c.state === 'idle' || c.state === 'chatting') {
    // Alive subtle ribcage breathing & weight shift when standing or chatting!
    const breath = Math.sin(nowSec * 2.4 + (c.animPhase || 0));
    scaleY = 1 + breath * 0.016;
    scaleX = 1 - breath * 0.010;
    if (c.state === 'chatting') rot = Math.sin(nowSec * 5.2 + (c.animPhase || 0)) * 0.038;
  }

  // Hilarious Visual Comedic Spells & Slapstick Gags!
  const gag = (c.gagTimer || 0) > 0 ? c.gag : null;
  if (gag === 'upsideDown') {
    drawY -= 44 + Math.sin(nowSec * 3.4) * 12;
    rot += Math.PI + Math.sin(nowSec * 4) * 0.14;
  } else if (gag === 'tiny') {
    scaleX *= 0.48; scaleY *= 0.48;
  } else if (gag === 'broomFly') {
    drawY -= 38 + Math.sin(nowSec * 4.2) * 10;
    rot += (c.facing || 1) * 0.12;
  } else if (gag === 'pranked') {
    drawY -= Math.abs(Math.sin(nowSec * 12)) * 26;
    rot += Math.sin(nowSec * 22) * 0.12;
  }
  if (c.isBaby) {
    scaleX *= 0.68;
    scaleY *= 0.68;
    if (c.state === 'walking' || c.state === 'stairs') {
      rot += Math.sin(c.animPhase * 1.4) * 0.08; // Cute bouncy baby toddle!
    }
  }

  ctx.save();
  if (!isSleeping && !isBathing && !isFerris && c.state !== 'dangling') drawSoftShadow(ctx, drawX, c.y + 2, (gag === 'tiny' ? 12 : 24) * shadowStride, 7.5 * shadowStride);
  ctx.translate(drawX, drawY); ctx.rotate(rot); ctx.scale(scaleX, scaleY);
  if (walkShear) ctx.transform(1, 0, walkShear, 1, 0, 0);

  if (gag === 'frog') {
    // Hilarious Royal Crowned Hopping Cartoon Frog Transformation!!
    const hop = Math.abs(Math.sin(nowSec * 7)) * 18;
    ctx.translate(0, -hop);
    ctx.fillStyle = '#5cd66c'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -18, 22, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8f7a6'; ctx.beginPath(); ctx.ellipse(0, -14, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
    // Big goofy frog eyes + blush + smile
    ctx.fillStyle = '#5cd66c';
    ctx.beginPath(); ctx.arc(-10, -32, 8.5, 0, Math.PI * 2); ctx.arc(10, -32, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-10, -32, 5.5, 0, Math.PI * 2); ctx.arc(10, -32, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(-9, -32, 2.8, 0, Math.PI * 2); ctx.arc(11, -32, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -21, 9, 0.2, Math.PI - 0.2); ctx.stroke();
    // Tiny Golden Crown!
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(-7, -38); ctx.lineTo(-9, -48); ctx.lineTo(-3, -43); ctx.lineTo(0, -50); ctx.lineTo(3, -43); ctx.lineTo(9, -48); ctx.lineTo(7, -38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    return;
  }

  if (gag === 'broomFly') {
    // Draw enchanted flying broomstick beneath the hovering rider!
    const f = c.facing || 1;
    ctx.strokeStyle = '#9c683c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-f * 44, -14); ctx.lineTo(f * 36, -24); ctx.stroke();
    ctx.fillStyle = '#e8c068'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-f * 36, -15); ctx.lineTo(-f * 58, -24); ctx.lineTo(-f * 54, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  const spriteKey = getCharacterSpriteKey(c);
  const spriteImg = spriteKey ? getSpriteImage(spriteKey) : null;
  if (spriteImg) {
    const f = c.facing || 1;
    ctx.save();
    if ((isBathing && !isShowering) || isSleeping) {
      // Clip legs gently below the bubble foam or real painted bed quilt!
      ctx.beginPath(); ctx.rect(-60, -120, 120, isSleeping ? 66 : 74); ctx.clip();
    }
    drawSpriteAtFeet(ctx, spriteImg, 0, 3, 104, f);
    ctx.restore();
  } else {
    drawTocaFigure(ctx, c, {
      walking: c.state === 'walking' || c.state === 'stairs', dangling: c.state === 'dangling',
      sleeping: isSleeping, dancing: isDancing, chatting: c.state === 'chatting', bathing: isBathing,
      eating: isEating, phase: c.animPhase, nowSec,
    });
  }
  if (gag === 'bigHead') {
    // Comical wobbly 1.8x Giant Bobble-Head Overlay!
    ctx.save();
    ctx.translate(0, -78);
    ctx.rotate(Math.sin(nowSec * 9) * 0.14);
    ctx.fillStyle = c.look?.skin || '#ffd9bf'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(-11, -4, 5, 0, Math.PI * 2); ctx.arc(11, -4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-9, -6, 2, 0, Math.PI * 2); ctx.arc(13, -6, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.ellipse(-18, 6, 6, 3.5, 0, 0, Math.PI * 2); ctx.ellipse(18, 6, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff6b8b'; ctx.beginPath(); ctx.ellipse(0, 11, 7, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (gag === 'rainbowHair') {
    // Shimmering Disco Rainbow Hair Halo!
    ctx.save();
    const rCols = ['#ff6b9d', '#ffd166', '#6ee7b7', '#7ce5ff', '#c78cff'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = rCols[(i + Math.floor(nowSec * 6)) % rCols.length];
      ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.arc(-20 + i * 10, -96 + Math.sin(nowSec * 8 + i) * 4, 11, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  } else if (gag === 'pranked') {
    ctx.fillStyle = 'rgba(255, 84, 130, 0.55)';
    ctx.beginPath(); ctx.ellipse(-12, -62, 7, 4, 0, 0, Math.PI * 2); ctx.ellipse(12, -62, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  const wearingTowel = !isBehindScreen && !isInTub && !isInShower && ((c.towelTimer || 0) > 0 || isTowelWrapStage);
  if (wearingTowel || isInTub || isInShower) {
    drawTowelWrapAndTurban(ctx, c, nowSec, { inTub: isInTub, inShower: isInShower, wearingTowel });
  }
  // Humorous Interactive Room Telos Visuals: Chef Cooking, Toilet Comic, Artist Beret, Gamer Popcorn!
  const isCooking = c.state === 'acting' && stKind === 'stove';
  const isOnLoo   = c.state === 'acting' && stKind === 'toilet';
  const isArtist  = c.state === 'acting' && stKind === 'easel';
  const isGaming  = c.state === 'acting' && (stKind === 'tv' || stKind === 'desk' || stKind === 'arcade' || stKind === 'claw');
  if (isCooking) {
    // Tall puffy white Chef's Toque Hat seated snugly on head + frying pan gripped in hand tossing a spinning golden pancake!
    const f = c.facing || 1;
    ctx.save();
    // Puffy Chef Hat seated snugly on crown (clean silhouette, zero inner arc overlap!)
    ctx.fillStyle = INK_DEEP;
    ctx.beginPath();
    ctx.arc(-11, -93, 10.6, 0, Math.PI * 2);
    ctx.arc(0, -98, 12.6, 0, Math.PI * 2);
    ctx.arc(11, -93, 10.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-11, -93, 8.8, 0, Math.PI * 2);
    ctx.arc(0, -98, 10.8, 0, Math.PI * 2);
    ctx.arc(11, -93, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.6;
    roundRect(ctx, -15, -89, 30, 10, 3); ctx.fill(); ctx.stroke();
    // Cast-iron frying pan gripped at hand height tossing a golden spinning pancake!
    const flipCycle = (nowSec * 1.45) % 1;
    const panTilt = flipCycle < 0.22 ? -0.35 * Math.sin((flipCycle / 0.22) * Math.PI) : 0;
    const panX = f * 15, panY = -30;
    ctx.save(); ctx.translate(panX, panY); ctx.rotate(panTilt * f);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-f * 4, 0); ctx.lineTo(f * 13, -2); ctx.stroke();
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.ellipse(f * 18, -2, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Spinning golden pancake airborne in a smooth parabolic arc!
    const arcH = Math.sin(flipCycle * Math.PI) * 42;
    const cakeY = panY - 6 - arcH;
    const cakeX = panX + f * 18;
    ctx.save(); ctx.translate(cakeX, cakeY); ctx.rotate(flipCycle * Math.PI * 2);
    ctx.fillStyle = '#f5b041'; ctx.strokeStyle = '#9c5a18'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(0, -1, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Sizzling flame sparkles under the pan
    ctx.fillStyle = '#ff9a3d';
    for (let s = 0; s < 3; s++) {
      const sy = panY + 6 + Math.sin(nowSec * 14 + s * 2) * 3;
      ctx.beginPath(); ctx.arc(panX + f * (12 + s * 5), sy, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  } else if (isOnLoo) {
    // Shy rosy concentrating cheeks + detailed open cartoon comic book held in hands!
    const f = c.facing || 1;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 100, 140, 0.52)';
    ctx.beginPath(); ctx.ellipse(-12 + f * 2, -60, 6.2, 3.4, 0, 0, Math.PI * 2); ctx.ellipse(12 + f * 2, -60, 6.2, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    // Open comic book with angled covers, white inner pages & tiny comic strips
    ctx.save(); ctx.translate(f * 4, -34); ctx.rotate(-0.06 * f);
    ctx.fillStyle = '#ff85b3'; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-15, -10); ctx.lineTo(0, -7); ctx.lineTo(15, -10); ctx.lineTo(14, 9); ctx.lineTo(0, 12); ctx.lineTo(-14, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath(); ctx.moveTo(-12.5, -8); ctx.lineTo(-0.8, -5.5); ctx.lineTo(-0.8, 9.5); ctx.lineTo(-12, 7); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12.5, -8); ctx.lineTo(0.8, -5.5); ctx.lineTo(0.8, 9.5); ctx.lineTo(12, 7); ctx.closePath(); ctx.fill();
    // Tiny comic strip panels inside pages
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-10, -5, 7, 4); ctx.fillStyle = '#7ce5ff'; ctx.fillRect(3, -5, 7, 4);
    ctx.fillStyle = '#a7f3d0'; ctx.fillRect(-10, 1, 7, 4); ctx.fillStyle = '#ff9ec4'; ctx.fillRect(3, 1, 7, 4);
    ctx.restore();
    ctx.restore();
  } else if (isArtist) {
    // Jaunty red Parisian Artist Beret + waving paint-tipped brush!
    const f = c.facing || 1;
    ctx.save();
    ctx.fillStyle = '#d6455d'; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(-2, -90, 21, 9, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -99); ctx.lineTo(-4, -104); ctx.stroke();
    const wave = Math.sin(nowSec * 8) * 6;
    ctx.strokeStyle = '#a8764c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(f * 14, -36); ctx.lineTo(f * 30, -52 + wave); ctx.stroke();
    ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.arc(f * 31, -54 + wave, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (isGaming) {
    // Cute mini retro controller / striped popcorn tub bouncing excitedly!
    const f = c.facing || 1;
    ctx.save();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ff5e84'; ctx.lineWidth = 1.8;
    roundRect(ctx, f * 16 - 8, -42, 16, 17, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe57f';
    [[-4, -44], [0, -46], [4, -44]].forEach(([px, py]) => { ctx.beginPath(); ctx.arc(f * 16 + px, py + Math.sin(nowSec * 9 + px) * 1.5, 3.6, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }
  drawCharacterMoodOverlay(ctx, c, isEating, isDozing, nowSec);
  if (isSkiing) {
    // Alternate between colourful Twin-Tip Snowboard and Carving Alpine Skis + poles!
    const ridesBoard = (c.id.charCodeAt(0) % 2) === 1;
    if (ridesBoard) {
      ctx.fillStyle = '#ffd166'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      roundRect(ctx, -30, -1, 60, 10, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff5e9c'; ctx.fillRect(-10, 0, 20, 8);
    } else {
      ctx.strokeStyle = '#ff5e9c'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(24, 5); ctx.moveTo(-22, 6); ctx.lineTo(28, 9); ctx.stroke();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-14, -28); ctx.lineTo(18, 2); ctx.moveTo(12, -28); ctx.lineTo(32, 4); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCharacterMoodOverlay(ctx, c, isEating, isSleeping, nowSec) {
  const n = c.needs || {};
  const f = c.facing || 1;
  const avg = ((n.hunger ?? 80) + (n.energy ?? 80) + (n.fun ?? 80) + (n.hygiene ?? 80) + (n.social ?? 80)) / 5;
  ctx.save();

  if (isEating) {
    // Animated joyful chomping mouth + tiny floating crumb sparkles!
    const chomp = 0.5 + 0.5 * Math.sin(nowSec * 14);
    ctx.fillStyle = '#e86892'; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(f * 3, -58, 4.2, 1.8 + chomp * 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < 2; i++) {
      const t = (nowSec * 2.8 + i * 0.5) % 1;
      ctx.globalAlpha = 1 - t;
      ctx.beginPath(); ctx.arc(f * (10 + t * 14), -58 - t * 14 + i * 5, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (isSleeping) {
    // Shut peaceful sleeping eyes (skin-matched eyelids + curved eyelashes) + gentle breathing snore bubble + Zzz!
    const skin = c.look?.skin || '#fce0c8';
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(-10 + f * 2, -68, 7.5, 6.2, 0, 0, Math.PI * 2); ctx.ellipse(10 + f * 2, -68, 7.5, 6.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-10 + f * 2, -69, 5.2, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10 + f * 2, -69, 5.2, 0.2, Math.PI - 0.2);
    ctx.stroke();
    // Soft expanding/contracting translucent snore bubble!
    const snoreR = 4.2 + Math.sin(nowSec * 2.1) * 3.2;
    ctx.fillStyle = 'rgba(204, 240, 255, 0.68)'; ctx.strokeStyle = 'rgba(130, 188, 224, 0.85)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(f * 10, -56, Math.max(2, snoreR), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Rising rhythmic Zzz letters
    ctx.fillStyle = '#8b95f6'; ctx.font = '700 13px Fredoka, sans-serif'; ctx.textAlign = 'center';
    const zt = (nowSec * 0.7) % 1;
    ctx.globalAlpha = 1 - zt;
    ctx.fillText('Z', f * 18 + Math.sin(nowSec * 2) * 4, -84 - zt * 28);
    ctx.font = '700 10px Fredoka, sans-serif';
    ctx.fillText('z', f * 26, -76 - ((zt + 0.5) % 1) * 24);
    ctx.restore();
    return;
  }
  // White clerical priest collar for Father Thomas at Village Church!
  if (c.role === 'priest') {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#2c303e'; ctx.lineWidth = 1.2;
    roundRect(ctx, -6, -45, 12, 6, 2); ctx.fill(); ctx.stroke();
  }
  // Visual Sims Hygiene cue: subtle green wiggly stink wisps when a human character needs a bath/shower!
  if (!c.isPet && (n.hygiene ?? 80) < 28) {
    ctx.strokeStyle = 'rgba(122, 196, 98, 0.72)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let w = -1; w <= 1; w += 2) {
      ctx.beginPath();
      ctx.moveTo(w * 16, -64);
      ctx.quadraticCurveTo(w * 16 + Math.sin(nowSec * 5 + w) * 6, -78, w * 16, -92);
      ctx.stroke();
    }
  }
  // Visual Sims Low-Need Indicator Badge (makes autonomous needs immediately readable above characters!)
  if (!c.isPet && !c.bubble) {
    const needPairs = [
      ['hunger', n.hunger ?? 80, '🥐'],
      ['energy', n.energy ?? 80, '🛏️'],
      ['hygiene', n.hygiene ?? 80, '🛁'],
      ['fun', n.fun ?? 80, '🎈'],
    ];
    needPairs.sort((a, b) => a[1] - b[1]);
    if (needPairs[0][1] < 36) {
      const bobY = -114 + Math.sin(nowSec * 3.5 + (c.animPhase || 0)) * 3;
      ctx.fillStyle = 'rgba(255, 250, 240, 0.92)'; ctx.strokeStyle = '#e88b5a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, bobY, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(needPairs[0][2], 0, bobY + 1);
    }
  }

  // Too many sweets — Feeling Sick / Queasy face (pale green cheeks + dizzy swirl + wavy grimace!)
  if ((c.sickTimer || 0) > 0) {
    ctx.fillStyle = 'rgba(130, 224, 118, 0.48)';
    ctx.beginPath(); ctx.ellipse(-10 + f * 2, -60, 7, 5, 0, 0, Math.PI * 2); ctx.ellipse(10 + f * 2, -60, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3d6e34'; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6 + f * 2, -54); ctx.quadraticCurveTo(-2 + f * 2, -57, 1 + f * 2, -54);
    ctx.quadraticCurveTo(4 + f * 2, -51, 7 + f * 2, -54);
    ctx.stroke();
    ctx.save(); ctx.translate(0, -98); ctx.rotate(nowSec * 4.2);
    ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌀', 0, 0);
    ctx.restore();
    ctx.restore();
    return;
  }

  // Angry / Hangry face (furrowed V-brows + throbbing comic anger mark!)
  if ((n.hunger ?? 80) < 30 || (n.fun ?? 80) < 26) {
    ctx.strokeStyle = '#c43e4c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11 + f * 2, -73); ctx.lineTo(-4 + f * 2, -69);
    ctx.moveTo(11 + f * 2, -73);  ctx.lineTo(4 + f * 2, -69);
    ctx.stroke();
    const sc = 0.92 + Math.sin(nowSec * 8) * 0.12;
    ctx.save(); ctx.translate(18, -86); ctx.scale(sc, sc);
    ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('💢', 0, 0);
    ctx.restore();
  } else if ((n.social ?? 80) < 32 || (n.hygiene ?? 80) < 28) {
    // Sad face (droopy brows + glistening falling teardrop!)
    ctx.strokeStyle = '#5a4a6e'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11 + f * 2, -69); ctx.lineTo(-4 + f * 2, -73);
    ctx.moveTo(11 + f * 2, -69);  ctx.lineTo(4 + f * 2, -73);
    ctx.stroke();
    const tearT = (nowSec * 1.4) % 1;
    ctx.fillStyle = '#6ec6ff'; ctx.globalAlpha = 0.92 * (1 - tearT * 0.7);
    ctx.beginPath();
    ctx.arc(8 + f * 2, -60 + tearT * 12, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if ((n.energy ?? 80) < 32) {
    // Tired face (heavy droopy half-closed eyelids + drifting mini z!)
    ctx.fillStyle = 'rgba(218, 178, 152, 0.72)'; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(-7 + f * 2, -66, 4.8, 2.2, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7 + f * 2, -66, 4.8, 2.2, -0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const zt = (nowSec * 0.9) % 1;
    ctx.globalAlpha = 0.85 * (1 - zt);
    ctx.fillStyle = '#8e7cc3'; ctx.font = '700 13px Fredoka, sans-serif';
    ctx.fillText('z', 18 + zt * 8, -82 - zt * 14);
  } else if (avg > 86) {
    // Delighted radiant mini twinkle beside head!
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(nowSec * 5 + (c.animPhase || 0));
    ctx.fillStyle = '#ffd166'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('✦', -20, -86);
  }
  ctx.restore();
}

export function drawCharacterPortrait(ctx, char, w, h) {
  ctx.clearRect(0, 0, w, h);
  if (char.isPet) {
    const pImg = getSpriteImage('pet_' + (char.look?.species || 'cat'));
    if (pImg) {
      drawSpriteAtFeet(ctx, pImg, w / 2, h - 22, 185);
      return;
    }
  } else {
    const sKey = getCharacterSpriteKey(char);
    const sImg = sKey ? getSpriteImage(sKey) : null;
    if (sImg) {
      drawSpriteAtFeet(ctx, sImg, w / 2, h - 14, 224);
      return;
    }
  }
  ctx.save(); ctx.translate(w / 2, h - 18); ctx.scale(2.05, 2.05);
  if (char.isPet) drawPetBody(ctx, char, performance.now() / 1000, false);
  else drawTocaFigure(ctx, char, { phase: 0, nowSec: performance.now() / 1000 });
  ctx.restore();
}

function drawTocaFigure(ctx, c, pose) {
  const { skin, hairColor, hairStyle, outfitStyle, outfitColor, hat, eyewear, glasses } = c.look;
  const f = c.facing || 1;
  const legSwing = pose.dangling ? Math.sin(pose.nowSec * 14) * 7 : (pose.walking ? Math.sin(pose.phase) * 9.5 : 0);
  const armAngle = pose.dancing ? Math.sin(pose.nowSec * 9) * 0.65 : (pose.dangling ? -0.9 : (pose.walking ? Math.sin(pose.phase) * 0.56 : 0.08));
  const softStroke = 'rgba(95, 64, 52, 0.44)';

  // 1. Witch cape back layer
  if (!pose.bathing && outfitStyle === 'witch') {
    ctx.fillStyle = '#4e357a'; ctx.strokeStyle = softStroke; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-14, -46); ctx.quadraticCurveTo(-24, -26, -26, -8);
    ctx.lineTo(26, -8); ctx.quadraticCurveTo(24, -26, 14, -46); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // 2. Back hair layer (rich layered silhouettes + ties/scrunchies!)
  ctx.fillStyle = hairColor; ctx.strokeStyle = softStroke; ctx.lineWidth = 1.3;
  if (hairStyle === 'long' || hairStyle === 'waves') {
    ctx.beginPath();
    ctx.moveTo(-24, -72);
    ctx.quadraticCurveTo(-28, -48, -22, -32);
    ctx.quadraticCurveTo(-12, -26, 0, -29);
    ctx.quadraticCurveTo(12, -26, 22, -32);
    ctx.quadraticCurveTo(28, -48, 24, -72);
    ctx.arc(0, -68, 24, 0, Math.PI, true);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (hairStyle === 'bob') {
    ctx.beginPath();
    ctx.arc(0, -67, 24.5, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(25, -49, 17, -47);
    ctx.lineTo(-17, -47);
    ctx.quadraticCurveTo(-25, -49, -24, -64);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (hairStyle === 'pigtails') {
    // Fluffy sculpted pigtails with pastel scrunchies!
    [-1, 1].forEach(side => {
      ctx.fillStyle = hairColor;
      ctx.beginPath(); ctx.ellipse(side * 27, -60, 10, 13, side * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = outfitColor;
      ctx.beginPath(); ctx.ellipse(side * 21, -67, 4.2, 5.2, side * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  } else if (hairStyle === 'twinBuns') {
    [-1, 1].forEach(side => {
      ctx.fillStyle = hairColor;
      ctx.beginPath(); ctx.arc(side * 19, -86, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.ellipse(side * 15, -80, 6, 3, side * -0.5, 0, Math.PI * 2); ctx.fill();
    });
  } else if (hairStyle === 'curly') {
    for (let a = 0; a < 9; a++) {
      const ang = Math.PI * 0.85 + (a / 8) * Math.PI * 1.3;
      ctx.beginPath(); ctx.arc(Math.cos(ang) * 23, -67 + Math.sin(ang) * 20, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (hairStyle === 'bun') {
    ctx.beginPath(); ctx.arc(0, -92, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = outfitColor; roundRect(ctx, -8, -84, 16, 4.5, 2.2); ctx.fill();
  } else if (hairStyle === 'braid') {
    for (let b = 0; b < 4; b++) {
      ctx.beginPath(); ctx.ellipse(19 + (b % 2) * 2, -55 + b * 8, 7, 5.8, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.arc(20, -24, 4, 0, Math.PI * 2); ctx.fill();
  }

  // 3. Chunky Dressed Legs + White-Soled Toca Sneakers (NO stick lines!)
  if (!pose.bathing) {
    const pantCol = outfitStyle === 'overalls' ? '#5882ba' : (outfitStyle === 'school' ? '#3d476b' : (outfitStyle === 'dress' ? '#fff7f2' : '#584e66'));
    [[-7.5, legSwing], [7.5, -legSwing]].forEach(([lx, sw]) => {
      ctx.save();
      ctx.translate(lx, -21);
      ctx.rotate(sw * 0.045);
      // Cuffed trouser/legging capsule
      ctx.fillStyle = pantCol; ctx.strokeStyle = softStroke; ctx.lineWidth = 1.3;
      roundRect(ctx, -5.2, 0, 10.4, 15.5, 5); ctx.fill(); ctx.stroke();
      // White ankle sock peek
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -4.4, 12.5, 8.8, 4.5, 2); ctx.fill();
      // Chunky pastel canvas sneaker + white rubber sole & toe cap!
      ctx.fillStyle = outfitColor;
      ctx.beginPath(); ctx.ellipse(f * 1.4, 17.5, 8, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -6.5 + f * 1.4, 19.5, 13, 3.2, 1.6); ctx.fill();
      ctx.beginPath(); ctx.arc(f * 6.5, 17.8, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  }

  // 4. Chunky Sleeved Arms + Soft Rounded Mittens (NO stick arms!)
  const sleeveCol = pose.bathing ? skin : (outfitStyle === 'doctor' ? '#ffffff' : (outfitStyle === 'school' ? '#475585' : outfitColor));
  [[-15.5, -armAngle], [15.5, armAngle]].forEach(([ax, ang]) => {
    ctx.save();
    ctx.translate(ax, -41);
    ctx.rotate(ang);
    // Soft hand mitten at wrist
    ctx.fillStyle = skin; ctx.strokeStyle = softStroke; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.arc(0, 17, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Tapered puffy shirt sleeve
    ctx.fillStyle = sleeveCol;
    roundRect(ctx, -5.4, -2, 10.8, 17, 5.4); ctx.fill(); ctx.stroke();
    ctx.restore();
  });

  // 5. Layered Squishy Torso & Detailed Outfits
  ctx.strokeStyle = softStroke; ctx.lineWidth = 1.4;
  if (pose.bathing) {
    ctx.fillStyle = skin; roundRect(ctx, -16, -47, 32, 30, 13); ctx.fill(); ctx.stroke();
  } else if (outfitStyle === 'dress') {
    ctx.fillStyle = outfitColor;
    ctx.beginPath(); ctx.moveTo(-13.5, -47); ctx.lineTo(13.5, -47);
    ctx.quadraticCurveTo(18, -32, 22, -13); ctx.quadraticCurveTo(0, -10, -22, -13);
    ctx.quadraticCurveTo(-18, -32, -13.5, -47); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Pleat shading + cream scalloped Peter Pan collar + ribbon sash!
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.ellipse(-5, -45, 5.5, 3.2, -0.2, 0, Math.PI * 2); ctx.ellipse(5, -45, 5.5, 3.2, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.52)'; roundRect(ctx, -16, -32, 32, 4.5, 2); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -30, 3.2, 0, Math.PI * 2); ctx.fill();
  } else if (outfitStyle === 'doctor') {
    ctx.fillStyle = '#ffffff'; roundRect(ctx, -16.5, -47, 33, 33, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = outfitColor; roundRect(ctx, -6, -46, 12, 29, 4); ctx.fill();
    // Cute pocket + red cross + mini stethoscope around neck
    ctx.strokeStyle = '#6ec6ff'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, -44, 8, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.fillStyle = '#ff6b6b'; ctx.fillRect(6, -34, 6, 2); ctx.fillRect(8, -36, 2, 6);
  } else if (outfitStyle === 'school') {
    ctx.fillStyle = '#475585'; roundRect(ctx, -16.5, -47, 33, 31, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-7, -47); ctx.lineTo(7, -47); ctx.lineTo(0, -33); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.moveTo(-2.5, -44); ctx.lineTo(2.5, -44); ctx.lineTo(3.5, -31); ctx.lineTo(0, -28); ctx.lineTo(-3.5, -31); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(8, -36, 2.5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = outfitColor; roundRect(ctx, -16.5, -47, 33, 31, 12.5); ctx.fill(); ctx.stroke();
    // Soft volumetric top highlight
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; roundRect(ctx, -13, -45, 13, 22, 7); ctx.fill();
    if (outfitStyle === 'overalls') {
      ctx.fillStyle = '#5e8cc7'; roundRect(ctx, -14.5, -34, 29, 18.5, 7); ctx.fill(); ctx.stroke();
      ctx.fillRect(-10.5, -46, 5, 14); ctx.fillRect(5.5, -46, 5, 14);
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(-8, -34, 2, 0, Math.PI * 2); ctx.arc(8, -34, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; roundRect(ctx, -6, -30, 12, 8, 3); ctx.fill();
    } else if (outfitStyle === 'stripes') {
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillRect(-15.5, -39, 31, 4); ctx.fillRect(-15.5, -29, 31, 4);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -46, 6.5, 0, Math.PI); ctx.fill();
    } else if (outfitStyle === 'hoodie') {
      ctx.fillStyle = 'rgba(0,0,0,0.09)'; roundRect(ctx, -10, -26, 20, 9, 4.5); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-4, -44); ctx.lineTo(-4, -36); ctx.moveTo(4, -44); ctx.lineTo(4, -36); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', 0, -28);
    } else {
      // Cosy knit jumper with ribbed collar & hem!
      ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.beginPath(); ctx.arc(0, -46, 6.5, 0, Math.PI); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; roundRect(ctx, -15, -20, 30, 4, 2); ctx.fill();
    }
  }

  // Soft chin shadow onto collar + little neck
  ctx.fillStyle = skin;
  roundRect(ctx, -5, -51, 10, 7, 3); ctx.fill();
  ctx.fillStyle = 'rgba(110, 62, 46, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, -47, 7, 2.8, 0, 0, Math.PI * 2); ctx.fill();

  // 6. Cute Round Ears (left & right!)
  ctx.fillStyle = skin; ctx.strokeStyle = softStroke; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.arc(-21.5, -63, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(21.5, -63, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(235, 130, 145, 0.35)';
  ctx.beginPath(); ctx.arc(-21, -63, 2.5, 0, Math.PI * 2); ctx.arc(21, -63, 2.5, 0, Math.PI * 2); ctx.fill();

  // 7. Sculpted Toca Squircle-Pear Head (warmer, cuter than a plain geometric circle!)
  ctx.fillStyle = skin; ctx.strokeStyle = softStroke; ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(0, -88);
  ctx.bezierCurveTo(17, -88, 22.5, -76, 22, -63);
  ctx.bezierCurveTo(21.5, -50, 14, -44.5, 0, -44.5);
  ctx.bezierCurveTo(-14, -44.5, -21.5, -50, -22, -63);
  ctx.bezierCurveTo(-22.5, -76, -17, -88, 0, -88);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Soft 3D studio head lighting gradient
  const hg = ctx.createRadialGradient(-7, -74, 4, 0, -65, 25);
  hg.addColorStop(0, 'rgba(255,255,255,0.34)');
  hg.addColorStop(0.65, 'rgba(255,255,255,0)');
  hg.addColorStop(1, 'rgba(130, 74, 52, 0.14)');
  ctx.fillStyle = hg; ctx.fill();

  // 8. Multi-Tuft Sculpted Front Hair + Side Locks + Glossy Sheen Arc!
  ctx.fillStyle = hairColor; ctx.strokeStyle = softStroke; ctx.lineWidth = 1.3;
  if (hairStyle === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-22, -66); ctx.lineTo(-19, -86); ctx.lineTo(-11, -80); ctx.lineTo(-4, -95);
    ctx.lineTo(4, -82); ctx.lineTo(12, -93); ctx.lineTo(19, -82); ctx.lineTo(22, -66);
    ctx.quadraticCurveTo(10, -76, 0, -75); ctx.quadraticCurveTo(-10, -76, -22, -66);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (hairStyle === 'fringe') {
    ctx.beginPath();
    ctx.moveTo(-22, -66); ctx.bezierCurveTo(-23, -84, -14, -90, 0, -90);
    ctx.bezierCurveTo(14, -90, 23, -84, 22, -66);
    ctx.lineTo(16, -68); ctx.lineTo(8, -67); ctx.lineTo(0, -68); ctx.lineTo(-8, -67); ctx.lineTo(-16, -68);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // Soft sweeping side-part fringe with adorable cheek-framing wisps!
    ctx.beginPath();
    ctx.moveTo(-22.5, -62);
    ctx.bezierCurveTo(-24, -84, -14, -90.5, 0, -90.5);
    ctx.bezierCurveTo(14, -90.5, 24, -84, 22.5, -62);
    ctx.quadraticCurveTo(18, -71, 11, -74);
    ctx.quadraticCurveTo(3, -71, -4, -76);
    ctx.quadraticCurveTo(-13, -71, -22.5, -62);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Dual-tone glossy hair highlight arc
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -68, 17.5, Math.PI * 1.18, Math.PI * 1.54); ctx.stroke();

  // 9. Blended Peach-Rose Blush Cheeks (soft radial gradients!)
  [-12.5, 12.5].forEach(bx => {
    const cg = ctx.createRadialGradient(bx + f * 1.8, -58.5, 0.5, bx + f * 1.8, -58.5, 6);
    cg.addColorStop(0, 'rgba(255, 112, 146, 0.48)');
    cg.addColorStop(1, 'rgba(255, 112, 146, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(bx + f * 1.8, -58.5, 6, 0, Math.PI * 2); ctx.fill();
  });

  // 10. Expressive Storybook Eyes + Brows + Tiny Button Nose!
  const ex1 = -7.5 + f * 1.8, ex2 = 7.5 + f * 1.8, ey = -63.5;
  // Soft expressive eyebrows
  ctx.strokeStyle = hairColor; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ex1 - 3, ey - 7.5); ctx.quadraticCurveTo(ex1, ey - 9, ex1 + 3, ey - 7.5);
  ctx.moveTo(ex2 - 3, ey - 7.5); ctx.quadraticCurveTo(ex2, ey - 9, ex2 + 3, ey - 7.5);
  ctx.stroke();

  ctx.strokeStyle = INK_DEEP; ctx.fillStyle = INK_DEEP; ctx.lineWidth = 2.1;
  if (pose.sleeping || c.isBlinking) {
    ctx.beginPath(); ctx.arc(ex1, ey + 1, 3.8, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex2, ey + 1, 3.8, 0.15, Math.PI - 0.15); ctx.stroke();
  } else {
    // Glossy vertical oval Toca eyes with double specular catchlights!
    ctx.beginPath(); ctx.ellipse(ex1, ey, 3.1, 3.8, 0, 0, Math.PI * 2); ctx.ellipse(ex2, ey, 3.1, 3.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex1 - 1.1, ey - 1.3, 1.35, 0, Math.PI * 2); ctx.arc(ex2 - 1.1, ey - 1.3, 1.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex1 + 1.0, ey + 1.2, 0.65, 0, Math.PI * 2); ctx.arc(ex2 + 1.0, ey + 1.2, 0.65, 0, Math.PI * 2); ctx.fill();
  }

  // Tiny cute button nose
  ctx.fillStyle = 'rgba(155, 92, 74, 0.36)';
  ctx.beginPath(); ctx.ellipse(f * 2.0, -59.5, 1.8, 1.2, 0, 0, Math.PI * 2); ctx.fill();

  // Eyewear!
  const ew = eyewear || (glasses ? 'round' : 'none');
  if (ew === 'round') {
    ctx.strokeStyle = '#5c463d'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(ex1, ey, 6.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex2, ey, 6.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex1 + 6.2, ey); ctx.lineTo(ex2 - 6.2, ey); ctx.stroke();
  } else if (ew === 'hearts') {
    ctx.fillStyle = 'rgba(255, 105, 165, 0.72)'; ctx.strokeStyle = '#ff4f93'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(ex1, ey, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex2, ey, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (ew === 'stars') {
    ctx.fillStyle = 'rgba(255, 209, 102, 0.9)'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('★', ex1, ey + 1); ctx.fillText('★', ex2, ey + 1);
  }

  // Expressive Mouth (or adorable pastel baby pacifier for nursery babies!)
  const mx = f * 2.0, my = -54.5;
  ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.9; ctx.lineCap = 'round';
  if (c.isBaby && !pose.eating && !pose.chatting && !pose.dangling) {
    // Cute pastel round baby dummy/pacifier!
    ctx.fillStyle = c.look?.outfitColor || '#ff9ec4'; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(mx, my + 0.5, 5.8, 4.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my + 3.2, 3.6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(mx, my + 0.2, 2.2, 0, Math.PI * 2); ctx.fill();
  } else if (pose.dangling) {
    ctx.fillStyle = '#e86892'; ctx.beginPath(); ctx.ellipse(mx, my + 0.8, 3.6, 4.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (pose.chatting || pose.dancing) {
    ctx.fillStyle = '#e86892'; ctx.beginPath(); ctx.arc(mx, my - 1, 4.8, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff9ec0'; ctx.beginPath(); ctx.arc(mx, my + 1.8, 2.2, Math.PI, 0); ctx.fill();
  } else if (pose.sleeping) {
    ctx.beginPath(); ctx.arc(mx, my + 0.5, 2.2, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(mx, my - 2.2, 4.6, 0.22, Math.PI - 0.22); ctx.stroke();
  }

  drawHat(ctx, hat);
}

function drawHat(ctx, hat) {
  if (!hat || hat === 'none') return;
  ctx.save(); ctx.strokeStyle = 'rgba(105,72,58,0.52)'; ctx.lineWidth = 1.4;
  if (hat === 'bow') {
    ctx.fillStyle = '#ff69a3'; ctx.beginPath(); ctx.ellipse(-7, -84, 8, 5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7, -84, 8, 5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -84, 3.8, 0, Math.PI * 2); ctx.fill();
  } else if (hat === 'crown') {
    ctx.fillStyle = '#ffd670';
    ctx.beginPath(); ctx.moveTo(-12, -81); ctx.lineTo(-14, -96); ctx.lineTo(-5, -88); ctx.lineTo(0, -98); ctx.lineTo(5, -88); ctx.lineTo(14, -96); ctx.lineTo(12, -81); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (hat === 'beanie') {
    ctx.fillStyle = '#ff85b3'; ctx.beginPath(); ctx.arc(0, -77, 18.5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -96, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (hat === 'catEars') {
    ctx.fillStyle = '#4f3b3e';
    ctx.beginPath(); ctx.moveTo(-15, -79); ctx.lineTo(-10, -96); ctx.lineTo(-3, -82); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(15, -79); ctx.lineTo(10, -96); ctx.lineTo(3, -82); ctx.closePath(); ctx.fill();
  } else if (hat === 'bunnyEars') {
    ctx.fillStyle = '#fff5f8';
    ctx.beginPath(); ctx.ellipse(-8, -94, 5, 13, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(8, -94, 5, 13, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff9ec4'; ctx.beginPath(); ctx.ellipse(-8, -94, 2.5, 8, -0.15, 0, Math.PI * 2); ctx.ellipse(8, -94, 2.5, 8, 0.15, 0, Math.PI * 2); ctx.fill();
  } else if (hat === 'flower') {
    ctx.fillStyle = '#ff85b3'; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(13 + Math.cos(a) * 5, -81 + Math.sin(a) * 5, 4.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(13, -81, 3.6, 0, Math.PI * 2); ctx.fill();
  } else if (hat === 'headphones') {
    ctx.strokeStyle = '#ff7eb6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -66, 23, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = '#ffd166'; roundRect(ctx, -26, -72, 7, 15, 3); ctx.fill(); roundRect(ctx, 19, -72, 7, 15, 3); ctx.fill();
  } else if (hat === 'wizard') {
    ctx.fillStyle = '#5e4394'; ctx.beginPath(); ctx.ellipse(0, -81, 24, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-15, -81); ctx.lineTo(3, -108); ctx.lineTo(15, -81); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', 0, -88);
  } else if (hat === 'nurse') {
    ctx.fillStyle = '#ffffff'; roundRect(ctx, -13, -92, 26, 13, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff6b6b'; ctx.fillRect(-4, -87, 8, 3); ctx.fillRect(-1.5, -89.5, 3, 8);
  } else if (hat === 'party') {
    ctx.fillStyle = '#6ec6ff'; ctx.beginPath(); ctx.moveTo(-11, -80); ctx.lineTo(0, -104); ctx.lineTo(11, -80); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -105, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawPet(ctx, c, venue, nowSec) {
  const st = c.targetStationId ? venue.stations.find(s => s.id === c.targetStationId) : null;
  let drawX = c.x, drawY = c.y;
  if (c.state === 'acting' && st?.seatOffset) { drawX = st.x + (st.seatOffset.x || 0); drawY = st.y + (st.seatOffset.y || 0); }
  else if (c.state === 'walking' || c.state === 'stairs') drawY = c.y - Math.abs(Math.sin(c.animPhase)) * 4;
  ctx.save();
  // Phasing Ghosts smoothly appear & disappear!
  if (c.look?.species === 'ghost') {
    const ga = c.ghostAlpha ?? 0.94;
    ctx.globalAlpha = Math.max(0.03, Math.min(1, ga));
    if (ga > 0.15) {
      const gh = ctx.createRadialGradient(drawX, drawY - 30, 4, drawX, drawY - 30, 40);
      gh.addColorStop(0, 'rgba(210, 175, 255, 0.36)'); gh.addColorStop(1, 'rgba(210, 175, 255, 0)');
      ctx.fillStyle = gh; ctx.beginPath(); ctx.arc(drawX, drawY - 30, 40, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (c.state !== 'dangling' && c.look?.species !== 'ghost') drawSoftShadow(ctx, drawX, drawY + 1, 20, 6);
  ctx.translate(drawX, drawY);
  if (c.state === 'dangling') ctx.rotate(c.dangleAngle);
  drawPetBody(ctx, c, nowSec, c.state === 'acting' && (st?.id === 'catTree' || st?.id === 'bed'));
  ctx.restore();
}

function drawPetBody(ctx, c, nowSec, sleepy) {
  const f = c.facing || 1;
  const { species = 'cat', coat, stripe, nose, collar } = c.look;

  const petImg = getSpriteImage('pet_' + species);
  if (petImg) {
    ctx.save();
    const floatY = species === 'ghost' ? Math.sin(nowSec * 3.8) * 5 - 6 : 0;
    const waddle = (c.state === 'walking' || c.state === 'stairs') ? Math.sin(c.animPhase) * 0.06 : 0;
    ctx.translate(0, floatY);
    ctx.rotate(waddle);
    drawSpriteAtFeet(ctx, petImg, 0, 4, species === 'ghost' ? 60 : 58, f);
    ctx.restore();
    return;
  }

  if (species === 'ghost') {
    // Adorable blushing floating Ghost Boo!
    const floatY = Math.sin(nowSec * 4) * 5;
    ctx.save(); ctx.translate(0, floatY);
    ctx.fillStyle = 'rgba(242, 238, 255, 0.94)'; ctx.strokeStyle = 'rgba(130, 110, 180, 0.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -32, 18, Math.PI, 0); ctx.lineTo(18, -10);
    ctx.quadraticCurveTo(12, -16, 6, -10); ctx.quadraticCurveTo(0, -16, -6, -10); ctx.quadraticCurveTo(-12, -16, -18, -10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3b3248'; ctx.beginPath(); ctx.arc(-6 + f * 2, -32, 2.6, 0, Math.PI * 2); ctx.arc(6 + f * 2, -32, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 130, 175, 0.5)'; ctx.beginPath(); ctx.ellipse(-10 + f * 2, -27, 4, 2.4, 0, 0, Math.PI * 2); ctx.ellipse(10 + f * 2, -27, 4, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  const wag = Math.sin(nowSec * 5) * 6;
  ctx.lineCap = 'round';
  ctx.strokeStyle = coat; ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.moveTo(-f * 14, -14); ctx.quadraticCurveTo(-f * 24, -22 + wag, -f * 20, -30 + wag); ctx.stroke();

  ctx.fillStyle = coat; ctx.strokeStyle = 'rgba(122, 89, 72, 0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(0, -14, 17, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = collar; roundRect(ctx, f * 4 - 9, -22, 18, 5.2, 2.5); ctx.fill();

  const hx = f * 10, hy = -28;
  ctx.fillStyle = coat; ctx.strokeStyle = 'rgba(122, 89, 72, 0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(hx, hy, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (species === 'bunny') {
    ctx.beginPath(); ctx.ellipse(hx - 5, hy - 18, 4, 11, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(hx + 5, hy - 18, 4, 11, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (species === 'puppy') {
    ctx.fillStyle = stripe;
    ctx.beginPath(); ctx.ellipse(hx - 12, hy + 2, 5, 10, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(hx + 12, hy + 2, 5, 10, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(hx - 10, hy - 6); ctx.lineTo(hx - 8, hy - 20); ctx.lineTo(hx - 1, hy - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + 10, hy - 6); ctx.lineTo(hx + 8, hy - 20); ctx.lineTo(hx + 1, hy - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  ctx.fillStyle = INK_DEEP; ctx.strokeStyle = INK_DEEP; ctx.lineWidth = 1.8;
  if (sleepy || c.isBlinking) {
    ctx.beginPath(); ctx.arc(hx - 4, hy, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx + 4, hy, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(hx - 4, hy - 1, 2.2, 0, Math.PI * 2); ctx.arc(hx + 4, hy - 1, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = nose; ctx.beginPath(); ctx.arc(hx, hy + 3, 2.3, 0, Math.PI * 2); ctx.fill();
}

// =========================================================================
// CUSTOM 3/4 ILLUSTRATED PLACEABLE DECOR & PROPS (TAP TO TOGGLE ON/OFF!)
// =========================================================================
function drawProp(ctx, p, nowSec, polterActive = false) {
  const def = PROP_BY_KIND[p.kind];
  if (!def) return;
  ctx.save();
  // True 2.5D Depth-of-Field perspective scale along room floor (0.86x at rear wall -> 1.06x at foreground edge!)
  const fy = getFloorY(p.floor ?? 0);
  const depthT = Math.max(0, Math.min(1, (p.y - (fy - 54)) / 64));
  const depthScale = (p.heldBy || def.wallArt) ? 1.0 : (0.86 + depthT * 0.20);
  const hover = (p.isDragged ? 1.12 : 1.0) * depthScale;
  const lift = p.isDragged ? -8 : 0;
  const isFloating = polterActive && !p.heldBy && !p.isDragged && !def.wallArt && !def.isFurniture;

  if (!p.heldBy && !p.isDragged && !isFloating && !def.wallArt) drawSoftShadow(ctx, p.x, p.y + (def.isFurniture ? 4 : 8 * depthScale), (def.isFurniture ? 46 : (def.customArt ? 24 : 13)) * depthScale, (def.isFurniture ? 9 : 5) * depthScale);
  ctx.translate(p.x, p.y + lift);
  if (isFloating) {
    // Eerie Poltergeist lavender glow & gentle levitation spin!
    const pg = ctx.createRadialGradient(0, -4, 3, 0, -4, 24);
    pg.addColorStop(0, 'rgba(205, 155, 255, 0.55)'); pg.addColorStop(1, 'rgba(205, 155, 255, 0)');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, -4, 24, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(Math.sin(nowSec * 3.2 + (p.bob || 0)) * 0.24);
  }
  ctx.scale(hover, hover);
  ctx.strokeStyle = 'rgba(122, 89, 72, 0.56)'; ctx.lineWidth = 1.5;

  if (def.customArt) {
    // --- Placeable Studio Gouache Furniture Sprites ---
    const FURN_SPRITE_MAP = {
      furnSofa:     ['furn_sofa', 102],
      furnBauhaus:  ['furn_bauhaus_sofa', 102],
      furnBed:      ['furn_bed', 112],
      furnWardrobe: ['furn_wardrobe', 142],
      furnBookcase: ['furn_bookshelf', 138],
      furnPiano:    ['furn_piano', 116],
      furnVanity:   ['furn_vanity', 124],
      furnTv:       ['furn_tv', 98],
      furnPc:       ['furn_pc', 112],
      furnCatTree:  ['furn_cattree', 126],
      furnEasel:    ['furn_easel', 122],
      furnTable:    ['furn_table', 98],
      furnThrone:   ['furn_throne', 132],
      furnClaw:     ['furn_claw', 134],
      furnArcade:   ['furn_arcade', 134],
      furnChest:    ['furn_treasure_chest', 86],
      furnCauldron: ['furn_cauldron', 94],
      furnStove:    ['furn_stove', 120],
      furnFridge:   ['furn_fridge', 146],
      furnEspresso: ['furn_espresso', 112],
      furnBath:     ['furn_bath', 112],
      furnMosaicTub:['furn_hundertwasser_tub', 118],
      furnToilet:   ['furn_toilet', 88],
      furnOrgan:    ['furn_organ', 150],
      furnChalkboard:['furn_chalkboard', 124],
      furnCandy:    ['furn_candy_counter', 110],
      furnChemLab:  ['furn_chemlab', 114],
      furnCrib:     ['furn_crib', 122],
    };
    if (FURN_SPRITE_MAP[p.kind]) {
      const [sKey, sH] = FURN_SPRITE_MAP[p.kind];
      const fImg = getSpriteImage(sKey);
      if (fImg) drawSpriteAtFeet(ctx, fImg, 0, 8, sH);
      if (p.kind === 'furnCauldron' && p.isOn) {
        ctx.fillStyle = 'rgba(199, 140, 255, 0.72)';
        for (let b = 0; b < 4; b++) {
          const bt = (nowSec * 1.4 + b * 0.25) % 1;
          ctx.globalAlpha = 1 - bt;
          ctx.beginPath(); ctx.arc(-12 + b * 8, -56 - bt * 26, 3.5 + bt * 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      return;
    }
    switch (p.kind) {
      case 'furnScreen': {
        drawFoldingChangingScreen(ctx, 0, 4, nowSec, false);
        break;
      }
      case 'furnShower': {
        // Placeable Walk-In Glass Rain Shower Cabin (works in any Empty-Room house!)
        const on = !!p.isOn;
        const hw = 27;
        const tileG = ctx.createLinearGradient(-hw, -148, hw, -6);
        tileG.addColorStop(0, '#e3faf7'); tileG.addColorStop(1, '#c4eee8');
        ctx.fillStyle = tileG; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        roundRect(ctx, -hw, -148, hw * 2, 142, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fffdf9'; roundRect(ctx, -hw - 2, -13, hw * 2 + 4, 13, 5); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#dfb14b'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-16, -64); ctx.lineTo(-16, -138); ctx.lineTo(2, -138); ctx.stroke();
        ctx.fillStyle = '#e8bf5a'; ctx.beginPath(); ctx.ellipse(2, -134, 11, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (on) {
          for (let i = 0; i < 6; i++) {
            const sx = -9 + i * 3.8;
            const phase = ((nowSec * 3.0 + i * 0.25) % 1);
            for (let d = 0; d < 3; d++) {
              const pr = (phase + d * 0.33) % 1;
              ctx.fillStyle = `rgba(110, 214, 255, ${(1 - pr * 0.45) * 0.7})`;
              ctx.beginPath(); ctx.ellipse(sx, -126 + pr * 114, 1.4, 5.5, 0.04, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
        break;
      }
      case 'furnSink': {
        // Placeable Swan-Tap Ceramic Vanity Sink!
        ctx.fillStyle = '#f6efe4'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        roundRect(ctx, -26, -64, 52, 64, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, -64, 28, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#dfb14b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -68); ctx.quadraticCurveTo(0, -84, 8, -76); ctx.stroke();
        ctx.fillStyle = '#dcf4ff'; ctx.strokeStyle = '#c89b6e'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, -108, 18, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (p.isOn) {
          ctx.fillStyle = 'rgba(116, 224, 255, 0.78)'; ctx.fillRect(6, -76, 4, 14);
        }
        break;
      }
      case 'furnRug': {
        // Fluffy Pastel Scalloped Rainbow Floor Rug!
        const cols = ['#ff85b3', '#ffd166', '#80ed99', '#7ce5ff', '#c78cff'];
        cols.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.beginPath(); ctx.ellipse(0, -2, 66 - idx * 10, 18 - idx * 2.6, 0, 0, Math.PI * 2); ctx.fill();
        });
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.ellipse(0, -2, 62, 16, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        break;
      }
      case 'furnBallPit': {
        ctx.fillStyle = '#fde6f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        roundRect(ctx, -78, -56, 156, 52, 16); ctx.fill(); ctx.stroke();
        const bCols = ['#ff6b9d', '#ffd166', '#4ade80', '#38bdf8', '#c084fc', '#fb923c'];
        for (let i = 0; i < 12; i++) {
          const bx = -60 + (i % 6) * 24 + (Math.floor(i / 6) * 8);
          const by = -38 - Math.floor(i / 6) * 10 - Math.abs(Math.sin(nowSec * 3.4 + i)) * 3;
          ctx.fillStyle = bCols[i % bCols.length]; ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        break;
      }
      case 'furnHighchair': {
        ctx.strokeStyle = '#c8925c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-16, -46); ctx.lineTo(-24, 0); ctx.moveTo(16, -46); ctx.lineTo(24, 0); ctx.stroke();
        ctx.fillStyle = '#fbcfe8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        roundRect(ctx, -20, -88, 40, 44, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; roundRect(ctx, -26, -60, 52, 11, 5); ctx.fill(); ctx.stroke();
        break;
      }
      case 'furnSpookyGrave': {
        ctx.fillStyle = '#8b879e'; ctx.strokeStyle = '#241c36'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-28, -8); ctx.lineTo(-28, -58); ctx.arc(0, -58, 28, Math.PI, 0); ctx.lineTo(28, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4d8a5e'; ctx.beginPath(); ctx.ellipse(0, -2, 38, 9, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#2c253d'; ctx.font = '800 11px Fredoka, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('R.I.P.', 0, -54); ctx.fillText('BOO!', 0, -38);
        break;
      }
      case 'graffitiTag': {
        // Bold Customisable Street-Art Spray Graffiti Tag with Paint Mist Halo & Drips!
        const txt = (p.customText || 'MOKKA ★').toUpperCase();
        const col = p.customColor || '#ff5e9c';
        ctx.save();
        ctx.rotate(-0.06);
        // Soft aerosol spray halo behind the lettering
        const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 82);
        halo.addColorStop(0, col === 'rainbow' ? 'rgba(255, 130, 195, 0.34)' : `${col}55`);
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.ellipse(0, 0, 88, 42, 0, 0, Math.PI * 2); ctx.fill();
        // Paint splatter specks & spray drips
        const dripCol = col === 'rainbow' ? '#ff5e9c' : col;
        ctx.fillStyle = dripCol;
        [[-52, 12, 3, 14], [-18, 15, 2.6, 18], [26, 14, 2.8, 12], [54, 11, 2.5, 16]].forEach(([dx, dy, dw, dh]) => {
          roundRect(ctx, dx, dy, dw, dh, 2); ctx.fill();
          ctx.beginPath(); ctx.arc(dx + dw / 2, dy + dh + 1, dw * 0.85, 0, Math.PI * 2); ctx.fill();
        });
        [[-64, -14, 3], [62, -18, 3.5], [-44, -22, 2.5], [46, 20, 2.5]].forEach(([sx, sy, sr]) => {
          ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        });
        // Chunky street-art bubble outline + glossy fill!
        ctx.font = '900 28px Fredoka, "Comic Sans MS", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#251a38'; ctx.lineWidth = 8; ctx.strokeText(txt, 2, 3);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5; ctx.strokeText(txt, 0, 0);
        if (col === 'rainbow') {
          const rg = ctx.createLinearGradient(-70, 0, 70, 0);
          rg.addColorStop(0, '#ff5e9c'); rg.addColorStop(0.25, '#ffd166'); rg.addColorStop(0.5, '#4ade80'); rg.addColorStop(0.75, '#38bdf8'); rg.addColorStop(1, '#c084fc');
          ctx.fillStyle = rg;
        } else {
          ctx.fillStyle = col;
        }
        ctx.fillText(txt, 0, 0);
        // Tiny comic highlight glint
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.arc(-56, -16, 2.2, 0, Math.PI * 2); ctx.arc(58, -14, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        break;
      }
      case 'graffitiRainbow': {
        // Street-Art Spray Rainbow Mural with Fluffy Clouds, Paint Drips & Stars!
        ctx.save();
        const bands = ['#ff5e9c', '#ff9f43', '#ffd166', '#4ade80', '#38bdf8', '#c084fc'];
        bands.forEach((c, i) => {
          ctx.strokeStyle = c; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(0, 24, 54 - i * 6.5, Math.PI, 0); ctx.stroke();
        });
        // Drips off bottom of rainbow
        ctx.fillStyle = '#ff5e9c'; roundRect(ctx, -56, 22, 3.5, 16, 2); ctx.fill();
        ctx.fillStyle = '#38bdf8'; roundRect(ctx, 50, 22, 3.5, 14, 2); ctx.fill();
        // Cute fluffy cartoon spray clouds at ends (clean outer silhouette, no overlapping Venn rings!)
        [[-48, 22], [48, 22]].forEach(([cx, cy]) => {
          ctx.fillStyle = '#2d2240';
          ctx.beginPath(); ctx.arc(cx - 10, cy, 11.8, 0, Math.PI * 2); ctx.arc(cx, cy - 6, 14.8, 0, Math.PI * 2); ctx.arc(cx + 10, cy, 11.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fffdf9';
          ctx.beginPath(); ctx.arc(cx - 10, cy, 9.6, 0, Math.PI * 2); ctx.arc(cx, cy - 6, 12.6, 0, Math.PI * 2); ctx.arc(cx + 10, cy, 9.6, 0, Math.PI * 2); ctx.fill();
        });
        ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('✨', -42, -26); ctx.fillText('⭐', 44, -22);
        ctx.restore();
        break;
      }
      case 'graffitiCrown': {
        // Basquiat-inspired Street-Art Spray Crown with Hot-Pink Neon Halo & Paint Drips!
        ctx.save();
        ctx.rotate(-0.08);
        const hg = ctx.createRadialGradient(0, -4, 6, 0, -4, 56);
        hg.addColorStop(0, 'rgba(255, 94, 156, 0.45)'); hg.addColorStop(1, 'rgba(255, 94, 156, 0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -4, 56, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#251a38'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-42, 18); ctx.lineTo(-48, -22); ctx.lineTo(-18, -2); ctx.lineTo(0, -32);
        ctx.lineTo(18, -2); ctx.lineTo(48, -22); ctx.lineTo(42, 18); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Jewels & drips
        ctx.fillStyle = '#ff5e9c'; ctx.beginPath(); ctx.arc(0, 4, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(-22, 6, 4.5, 0, Math.PI * 2); ctx.arc(22, 6, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166';
        roundRect(ctx, -34, 18, 3.5, 16, 2); ctx.fill();
        roundRect(ctx, 28, 18, 3.5, 20, 2); ctx.fill();
        ctx.restore();
        break;
      }
      case 'graffitiCat': {
        // Cheeky Street-Art Spray-Painted Cool Kitty with Neon Sunglasses!
        ctx.save();
        const cg = ctx.createRadialGradient(0, 0, 8, 0, 0, 58);
        cg.addColorStop(0, 'rgba(56, 189, 248, 0.36)'); cg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff9f43'; ctx.strokeStyle = '#251a38'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
        // Cat ears + head
        ctx.beginPath();
        ctx.moveTo(-30, -8); ctx.lineTo(-34, -36); ctx.lineTo(-10, -24);
        ctx.lineTo(10, -24); ctx.lineTo(34, -36); ctx.lineTo(30, -8);
        ctx.quadraticCurveTo(36, 24, 0, 26); ctx.quadraticCurveTo(-36, 24, -30, -8);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Hot-pink cool shades!
        ctx.fillStyle = '#251a38'; ctx.strokeStyle = '#ff5e9c'; ctx.lineWidth = 2.6;
        roundRect(ctx, -26, -12, 22, 13, 4); ctx.fill(); ctx.stroke();
        roundRect(ctx, 4, -12, 22, 13, 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(4, -6); ctx.stroke();
        // Smirk & whiskers
        ctx.strokeStyle = '#251a38'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 9, 7, 0.15, Math.PI - 0.15); ctx.stroke();
        ctx.fillStyle = '#38bdf8'; roundRect(ctx, -18, 25, 3, 14, 2); ctx.fill();
        ctx.fillStyle = '#ff5e9c'; roundRect(ctx, 16, 25, 3, 18, 2); ctx.fill();
        ctx.restore();
        break;
      }
      case 'neonHeart': {
        // Glowing Hot-Pink LED Wall Neon Heart (tappable ON/OFF!)
        ctx.save();
        if (p.isOn) {
          ctx.shadowColor = '#ff4da6'; ctx.shadowBlur = 18 + Math.sin(nowSec * 5) * 4;
        }
        ctx.strokeStyle = p.isOn ? '#ff4da6' : '#8e7c96'; ctx.lineWidth = 6.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 24);
        ctx.bezierCurveTo(-42, -2, -38, -32, -16, -32);
        ctx.bezierCurveTo(-4, -32, 0, -20, 0, -14);
        ctx.bezierCurveTo(0, -20, 4, -32, 16, -32);
        ctx.bezierCurveTo(38, -32, 42, -2, 0, 24);
        ctx.stroke();
        if (p.isOn) {
          ctx.strokeStyle = '#ffe3f2'; ctx.lineWidth = 2.2; ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case 'neonStar': {
        // Electric Gold Shooting-Star Wall Neon Sign (tappable ON/OFF!)
        ctx.save();
        if (p.isOn) { ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 18 + Math.sin(nowSec * 6) * 4; }
        ctx.strokeStyle = p.isOn ? '#ffd166' : '#948b78'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 30 : 13;
          const a = -Math.PI / 2 + i * (Math.PI / 5);
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.stroke();
        if (p.isOn) { ctx.strokeStyle = '#fff9d6'; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.restore();
        break;
      }
      case 'neonVibe': {
        // Glowing Electric Cyan & Magenta "VIBE" Neon Script Sign!
        ctx.save();
        ctx.fillStyle = 'rgba(26, 20, 44, 0.72)'; ctx.strokeStyle = p.isOn ? '#38f8e2' : '#6c6880'; ctx.lineWidth = 2.5;
        roundRect(ctx, -56, -24, 112, 48, 14); ctx.fill(); ctx.stroke();
        if (p.isOn) { ctx.shadowColor = '#38f8e2'; ctx.shadowBlur = 16; }
        ctx.font = '800 26px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = p.isOn ? '#80fff0' : '#9692a8';
        ctx.fillText('✨VIBE✨', 0, 1);
        ctx.restore();
        break;
      }
      case 'fairyLights': {
        // Draped Twinkling Warm-Gold / Pastel Fairy Light Garland across the Wall!
        ctx.save();
        ctx.strokeStyle = '#5c4b42'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-78, -14); ctx.quadraticCurveTo(0, 18, 78, -14); ctx.stroke();
        const bCols = ['#ffe57f', '#ff9ec4', '#80ed99', '#7ce5ff', '#ffd166', '#c78cff', '#ffe57f'];
        for (let i = 0; i < 7; i++) {
          const t = (i + 0.5) / 7;
          const lx = -74 + t * 148;
          const ly = -14 * (1 - t) * (1 - t) + 2 * 18 * t * (1 - t) - 14 * t * t + 7;
          if (p.isOn) {
            const tw = 0.65 + 0.35 * Math.sin(nowSec * 5 + i * 1.3);
            ctx.fillStyle = bCols[i]; ctx.globalAlpha = tw * 0.35;
            ctx.beginPath(); ctx.arc(lx, ly, 12, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
          }
          ctx.fillStyle = p.isOn ? bCols[i] : '#c8c2ba';
          ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'wallBunting': {
        // Scalloped Pastel Party Pennant Bunting Garland!
        ctx.save();
        ctx.strokeStyle = '#8b6a58'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-78, -16); ctx.quadraticCurveTo(0, 14, 78, -16); ctx.stroke();
        const pCols = ['#ff85b3', '#ffd166', '#7ce2c3', '#89d4ff', '#c78cff', '#ff9a76'];
        for (let i = 0; i < 6; i++) {
          const t = (i + 0.5) / 6;
          const bx = -72 + t * 144;
          const by = -16 * (1 - t) * (1 - t) + 2 * 14 * t * (1 - t) - 16 * t * t;
          ctx.fillStyle = pCols[i]; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(bx - 10, by); ctx.lineTo(bx + 10, by); ctx.lineTo(bx, by + 22); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case 'wallMona': {
        const ml = getSpriteImage('furn_mona_lisa');
        if (ml) drawSpriteAtFeet(ctx, ml, 0, 42, 86);
        break;
      }
      case 'posterSpace': {
        // Framed Deep-Space Saturn & Rocket Bedroom Poster!
        ctx.save();
        ctx.fillStyle = '#241c44'; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.5;
        roundRect(ctx, -32, -42, 64, 84, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff9d6';
        [[-18, -26, 2], [16, -28, 1.5], [20, 8, 2], [-20, 22, 1.8], [6, -12, 1.5]].forEach(([sx, sy, sr]) => { ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill(); });
        ctx.fillStyle = '#ff9f43'; ctx.beginPath(); ctx.arc(-4, -2, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#7ce5ff'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(-4, -2, 24, 6, -0.35, 0, Math.PI * 2); ctx.stroke();
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🚀', 12, 26);
        ctx.restore();
        break;
      }
      case 'posterBotanical': {
        // Aesthetic Vintage Botanical Print!
        ctx.save();
        ctx.fillStyle = '#fff9ee'; ctx.strokeStyle = '#b58456'; ctx.lineWidth = 3.5;
        roundRect(ctx, -30, -40, 60, 80, 4); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#4e9f6d'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(-4, 0, 2, -24); ctx.stroke();
        ctx.fillStyle = '#5abf75';
        [[-10, -10, -0.6], [10, -14, 0.6], [-12, 4, -0.5], [12, 0, 0.5], [-9, 16, -0.4], [9, 14, 0.4]].forEach(([lx, ly, lr]) => {
          ctx.save(); ctx.translate(lx, ly); ctx.rotate(lr);
          ctx.beginPath(); ctx.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        });
        ctx.restore();
        break;
      }
      case 'posterCatBand': {
        // Retro Indie Concert Poster: "MOCHI LIVE!"
        ctx.save();
        ctx.fillStyle = '#ff6b9d'; ctx.strokeStyle = '#251a38'; ctx.lineWidth = 3.5;
        roundRect(ctx, -32, -42, 64, 84, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd166'; roundRect(ctx, -26, -36, 52, 18, 3); ctx.fill();
        ctx.fillStyle = '#251a38'; ctx.font = '800 10px Fredoka, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('MOCHI LIVE', 0, -24);
        ctx.font = '26px sans-serif'; ctx.fillText('🐱🎸', 0, 12);
        ctx.fillStyle = '#ffffff'; ctx.font = '700 8px Fredoka, sans-serif'; ctx.fillText('WORLD TOUR', 0, 32);
        ctx.restore();
        break;
      }
      case 'stickerBomb': {
        // Joyful Cluster of Cute Wall Decals & Stickers!
        ctx.save();
        const decals = [['🦋', -28, -14, -0.2], ['💖', 4, -22, 0.15], ['⚡', 30, -10, 0.25], ['🌈', -16, 12, -0.1], ['⭐', 18, 14, 0.18], ['🌸', 0, -2, 0]];
        ctx.font = '22px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (const [em, dx, dy, dr] of decals) {
          ctx.save(); ctx.translate(dx, dy); ctx.rotate(dr);
          ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
          ctx.fillText(em, 0, 1); ctx.restore();
        }
        ctx.restore();
        break;
      }
      case 'audreyPlant': {
        const au = getSpriteImage('furn_audrey2');
        if (au) { drawSpriteAtFeet(ctx, au, 0, 12, 128); }
        break;
      }
      case 'hammock': {
        const hm = getSpriteImage('furn_hammock');
        if (hm) { drawSpriteAtFeet(ctx, hm, 0, 12, 108); }
        break;
      }
      case 'citrus': {
        const ct = getSpriteImage('furn_citrus_orangerie');
        if (ct) { drawSpriteAtFeet(ctx, ct, 0, 12, 132); }
        break;
      }
      case 'monstera': {
        const mp = getSpriteImage('furn_monstera_palm');
        if (mp) { drawSpriteAtFeet(ctx, mp, 0, 12, 130); }
        break;
      }
      case 'orchidCase': {
        const oc = getSpriteImage('furn_orchid_terrarium');
        if (oc) { drawSpriteAtFeet(ctx, oc, 0, 12, 124); }
        break;
      }
      case 'pool': {
        const pl = getSpriteImage('furn_pool');
        if (pl) { drawSpriteAtFeet(ctx, pl, 0, 20, 126); }
        break;
      }
      case 'xmasTree': {
        const tr = getSpriteImage('furn_xmas_tree');
        if (tr) { drawSpriteAtFeet(ctx, tr, 0, 12, 138); }
        break;
      }
      case 'fireplace': {
        const fp = getSpriteImage('furn_fireplace');
        if (fp) { drawSpriteAtFeet(ctx, fp, 0, 12, 126); }
        break;
      }
      case 'presents': {
        const pr = getSpriteImage('furn_presents');
        if (pr) { drawSpriteAtFeet(ctx, pr, 0, 12, 86); }
        break;
      }
      case 'beanbag':
        ctx.fillStyle = '#c4a8ff'; ctx.beginPath(); ctx.ellipse(0, -10, 26, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(-7, -15, 11, 6, -0.3, 0, Math.PI * 2); ctx.fill();
        break;
      case 'floorLamp':
        ctx.fillStyle = '#ba8858'; roundRect(ctx, -10, 0, 20, 6, 3); ctx.fill();
        ctx.strokeStyle = '#ba8858'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-4, -52, 16, -64); ctx.stroke();
        ctx.fillStyle = p.isOn ? '#fff2a6' : '#e6dcd0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(18, -58, 12, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      case 'lavaLamp':
        ctx.fillStyle = '#c8c4d4'; roundRect(ctx, -10, -4, 20, 10, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p.isOn ? '#ff9ec4' : '#d6d2de';
        ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-6, -42); ctx.lineTo(6, -42); ctx.lineTo(10, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (p.isOn) {
          ctx.fillStyle = '#ffd166';
          ctx.beginPath(); ctx.arc(-2, -16 + Math.sin(nowSec * 2) * 8, 4.5, 0, Math.PI * 2); ctx.arc(3, -28 + Math.cos(nowSec * 1.7) * 7, 3.8, 0, Math.PI * 2); ctx.fill();
        }
        break;
      case 'aquarium':
        drawBox3D(ctx, -26, 4, 52, 34, 14, 'rgba(200,245,255,0.75)', p.isOn ? 'rgba(130,224,250,0.75)' : 'rgba(155,190,210,0.65)', 'rgba(100,195,224,0.7)', 6);
        if (p.isOn) {
          ctx.fillStyle = '#ff8a5b';
          const fx = Math.sin(nowSec * 2.2) * 14;
          ctx.beginPath(); ctx.ellipse(fx, -14 + Math.cos(nowSec * 3) * 3, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
        }
        break;
      case 'plant':
        ctx.fillStyle = '#e08e6d'; roundRect(ctx, -13, -16, 26, 22, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5abf75';
        [[-10, -28, 10], [10, -26, 10], [0, -36, 12]].forEach(([lx, ly, r]) => { ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.fill(); });
        break;
      case 'fairyJar':
        ctx.fillStyle = 'rgba(240, 250, 255, 0.78)'; roundRect(ctx, -12, -26, 24, 30, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d4a373'; roundRect(ctx, -9, -30, 18, 6, 2); ctx.fill();
        if (p.isOn) {
          ctx.fillStyle = '#ffe57f';
          for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(Math.sin(nowSec * 3 + i * 2) * 6, -12 + Math.cos(nowSec * 2.5 + i) * 7, 2.3, 0, Math.PI * 2); ctx.fill(); }
        }
        break;
      case 'miniTent':
        ctx.fillStyle = '#ffb8d8';
        ctx.beginPath(); ctx.moveTo(-30, 6); ctx.lineTo(0, -56); ctx.lineTo(30, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff3e6';
        ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(0, -24); ctx.lineTo(12, 6); ctx.closePath(); ctx.fill();
        break;
      case 'disco':
        ctx.fillStyle = p.isOn ? '#e8e0ff' : '#bdb8c9';
        ctx.beginPath(); ctx.arc(0, -14, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (p.isOn) {
          ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(Math.sin(nowSec * 5) * 6, -18, 3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.arc(Math.cos(nowSec * 4) * 7, -10, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        break;
    }
    ctx.restore();
    return;
  }

  if ((p.steaming || 0) > 0 && !p.storedIn) {
    // Rising warm animated steam wisps over freshly microwaved food!
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const wave = Math.sin(nowSec * 5 + i * 2) * 3;
      const rise = ((nowSec * 16 + (i + 1) * 7) % 18);
      ctx.globalAlpha = 1 - rise / 18;
      ctx.beginPath();
      ctx.moveTo(i * 7, -14 - rise * 0.4);
      ctx.quadraticCurveTo(i * 7 + wave, -24 - rise * 0.7, i * 7 - wave, -32 - rise);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.shadowColor = 'rgba(62, 40, 32, 0.25)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
  ctx.font = '25px "Apple Color Emoji", "Segoe UI Emoji", Fredoka, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.emoji, 0, -4);
  ctx.restore();
}

function drawLightingOverlay(ctx, state, venue, sky, nowSec) {
  if (sky.nightShade > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(22, 24, 60, ${sky.nightShade})`;
    ctx.fillRect(-2600, -600, WORLD_W + 5200, WORLD_H + 1400);
    ctx.restore();
  }
  const lamp = venue.stations.find(s => s.id === 'lamp');
  if (lamp && state.worldFlags.lampOn) {
    const g = ctx.createRadialGradient(lamp.x + 12, lamp.y - 72, 10, lamp.x + 42, lamp.y - 52, 240);
    g.addColorStop(0, 'rgba(255, 234, 148, 0.45)'); g.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lamp.x + 42, lamp.y - 52, 240, 0, Math.PI * 2); ctx.fill();
  }
  if (sky.star > 0.2) {
    for (const lx of [48, 1185, 1982]) {
      const g = ctx.createRadialGradient(lx, FLOOR_0_Y - 128, 6, lx, FLOOR_0_Y - 96, 138);
      g.addColorStop(0, 'rgba(255, 236, 160, 0.48)'); g.addColorStop(1, 'rgba(255, 236, 160, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, FLOOR_0_Y - 96, 138, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Glow halos from ALL switched-ON placed lights & Neon Wall Signs!
  for (const p of state.props) {
    if (!p.isOn) continue;
    const def = PROP_BY_KIND[p.kind];
    if (def && def.toggleable) {
      const r = p.kind === 'floorLamp' ? 140 : (p.kind === 'fairyLights' ? 130 : 95);
      const glowRgb = p.kind === 'neonHeart' ? '255, 77, 166'
        : (p.kind === 'neonVibe' ? '56, 248, 226' : '255, 224, 140');
      const gy = def.wallArt ? p.y : p.y - 20;
      const g = ctx.createRadialGradient(p.x, gy, 4, p.x, gy, r);
      g.addColorStop(0, `rgba(${glowRgb}, ${0.36 + 0.08 * Math.sin(nowSec * 4)})`);
      g.addColorStop(1, `rgba(${glowRgb}, 0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, gy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawBathWaterPlumbing(ctx, x, y, level, plugged, tapOn, nowSec, hasSprite = false) {
  ctx.save();
  // 1. Dynamic water level inside the bathtub basin (rises when filling, drains with swirling vortex when plug pulled!)
  const wy = hasSprite ? (y - 54 - level * 14) : (y - 26 - level * 22);
  const rx = hasSprite ? (34 + level * 10) : (44 + level * 11);
  const ry = hasSprite ? (5 + level * 3.5) : (7 + level * 5);
  if (hasSprite && level < 0.85) {
    // Visibly reveal drained porcelain tub interior proportionally as water level drops from 1 -> 0!
    ctx.fillStyle = `rgba(246, 239, 229, ${Math.min(0.86, (1 - level) * 0.92)})`;
    ctx.beginPath(); ctx.ellipse(x + 4, y - 58, 44, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (level > 0.02) {
    ctx.fillStyle = hasSprite ? `rgba(116, 224, 246, ${0.38 + level * 0.28})` : 'rgba(130, 232, 248, 0.85)';
    ctx.beginPath(); ctx.ellipse(x + (hasSprite ? 4 : 0), wy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    if (level > 0.25) {
      const bCount = Math.max(2, Math.round(level * 6));
      ctx.fillStyle = `rgba(255, 255, 255, ${0.45 + level * 0.45})`;
      for (let i = 0; i < bCount; i++) {
        ctx.beginPath();
        ctx.arc(x - 32 + i * 13.5, wy - 2 + Math.sin(nowSec * 3.2 + i) * 2, 3.8 + level * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Bold rotating 3-arm white/aqua drain vortex spiral when plug is pulled out & water is draining!
    if (!plugged) {
      ctx.save();
      ctx.translate(x + 20, wy);
      ctx.fillStyle = 'rgba(28, 92, 128, 0.55)';
      ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      for (let s = 0; s < 3; s++) {
        const a = nowSec * 11 + s * (Math.PI * 2 / 3);
        ctx.strokeStyle = s === 0 ? '#ffffff' : 'rgba(198, 246, 255, 0.92)';
        ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6 + s * 4.5, 3 + s * 2, 0, a, a + 1.85);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (hasSprite) {
    // Subtle empty tub floor tint when completely drained!
    ctx.fillStyle = 'rgba(244, 236, 224, 0.72)';
    ctx.beginPath(); ctx.ellipse(x + 4, y - 56, 40, 10, 0, 0, Math.PI * 2); ctx.fill();
  }

  // 2. Running water stream from faucet when bathTapOn!
  const fx = hasSprite ? (x - 24) : (x - 42);
  const fyTop = hasSprite ? (y - 78) : (y - 71);
  if (!hasSprite) {
    ctx.strokeStyle = '#deb452'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 54, y - 50); ctx.lineTo(x - 54, y - 68); ctx.quadraticCurveTo(x - 54, y - 74, x - 42, y - 72); ctx.stroke();
  }
  if (tapOn) {
    const streamH = Math.max(12, wy - fyTop);
    ctx.fillStyle = 'rgba(116, 224, 255, 0.9)';
    ctx.fillRect(fx - 2.5 + Math.sin(nowSec * 22) * 0.8, fyTop, 5, streamH);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(fx, wy, 8 + ((nowSec * 16) % 8), 3, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // 3. Clickable Brass Plug & Beaded Chain on right rim (dangles OUT when pulled, sits IN when plugged!)
  const rimX = x + 48, rimY = hasSprite ? (y - 56) : (y - 52);
  ctx.strokeStyle = '#c89e46'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (plugged) {
    ctx.moveTo(rimX, rimY); ctx.quadraticCurveTo(rimX - 10, rimY + 8, rimX - 20, wy + 2);
  } else {
    ctx.moveTo(rimX, rimY); ctx.quadraticCurveTo(rimX + 10, rimY + 12, rimX + 6, rimY + 28);
  }
  ctx.stroke();
  ctx.fillStyle = plugged ? '#4c566a' : '#ff7eb6'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(plugged ? (rimX - 20) : (rimX + 6), plugged ? (wy + 2) : (rimY + 30), 5.2, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawWeatherOverlay(ctx, state, venue, nowSec) {
  const weather = state.worldFlags?.weather || 'sunny';
  if (weather === 'sunny' || weather === 'rainbow') return;
  ctx.save();
  // Clip weather precipitation to EXTERIOR ONLY (even-odd mask cuts out every indoor room so rain/snow NEVER falls inside houses or Church!)
  ctx.beginPath();
  ctx.rect(-1800, -500, WORLD_W + 3600, WORLD_H + 1500);
  for (const rm of venue.rooms) {
    if (rm.building === 'outdoor' || !rm.wall) continue;
    ctx.rect(rm.x1, rm.y1, rm.x2 - rm.x1, rm.y2 - rm.y1);
  }
  ctx.clip('evenodd');
  if (weather === 'rain' || weather === 'storm') {
    // Soft stormy atmospheric tint
    ctx.fillStyle = weather === 'storm' ? 'rgba(34, 48, 82, 0.24)' : 'rgba(62, 92, 134, 0.12)';
    ctx.fillRect(-1600, -400, WORLD_W + 3200, WORLD_H + 1200);
    // Occasional gentle storybook lightning glow during storm
    if (weather === 'storm') {
      const flashCycle = (nowSec * 0.28) % 1;
      if (flashCycle > 0.94 && flashCycle < 0.97) {
        ctx.fillStyle = 'rgba(255, 250, 210, 0.28)';
        ctx.fillRect(-1600, -400, WORLD_W + 3200, WORLD_H + 1200);
      }
    }
    // Slanted glistening raindrops across sky, garden & street!
    const count = weather === 'storm' ? 140 : 95;
    ctx.strokeStyle = weather === 'storm' ? 'rgba(190, 224, 255, 0.62)' : 'rgba(176, 222, 255, 0.55)';
    ctx.lineWidth = weather === 'storm' ? 2.2 : 1.7;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const rx = ((i * 197 + nowSec * (weather === 'storm' ? -240 : -110)) % (WORLD_W + 600) + (WORLD_W + 600)) % (WORLD_W + 600) - 300;
      const ry = ((i * 131 + nowSec * (weather === 'storm' ? 860 : 620)) % (WORLD_H + 220)) - 120;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - (weather === 'storm' ? 10 : 5), ry + 20);
    }
    ctx.stroke();
    // Animated puddle ripples along the street!
    ctx.strokeStyle = 'rgba(204, 236, 255, 0.58)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 12; i++) {
      const phase = ((nowSec * 1.4 + i * 0.37) % 1);
      const px = 80 + ((i * 183) % (WORLD_W - 160));
      const py = STREET_Y + 12 + (i % 3) * 18;
      ctx.globalAlpha = (1 - phase) * 0.7;
      ctx.beginPath(); ctx.ellipse(px, py, 6 + phase * 18, 2 + phase * 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (weather === 'snow') {
    // Drifting multi-depth alpine snowflakes!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    for (let i = 0; i < 110; i++) {
      const speed = 58 + (i % 5) * 18;
      const sx = ((i * 173 + Math.sin(nowSec * 1.3 + i) * 34 + nowSec * 22) % (WORLD_W + 500) + (WORLD_W + 500)) % (WORLD_W + 500) - 250;
      const sy = ((i * 97 + nowSec * speed) % (WORLD_H + 180)) - 90;
      const r = 2.4 + (i % 4) * 1.1;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawBubble(ctx, c, nowSec) {
  const b = c.bubble;
  const age = Math.max(0, (b.maxTimer || 3.2) - b.timer);
  const popScale = age < 0.24 ? (0.4 + Math.sin((age / 0.24) * Math.PI * 0.68) * 0.72) : 1.0;
  const alpha = Math.min(1, b.timer * 2.5, age * 7 + 0.15);
  const dir = c.facing || 1;
  // Offset bubble cleanly to the side so it NEVER overlaps the Sims selection plumbob diamond!
  const bx = c.x + dir * 38, by = c.y - (c.isPet ? 66 : 114) + Math.sin(nowSec * 4.2) * 2.6;

  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.translate(bx, by);
  ctx.scale(popScale, popScale);

  // Soft storybook bubble shadow
  ctx.shadowColor = 'rgba(68, 44, 52, 0.18)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  const isHeart = b.kind === 'heart';
  const isThought = b.kind === 'thought';
  const bg = ctx.createLinearGradient(0, -22, 0, 22);
  if (isHeart) { bg.addColorStop(0, '#fff7fb'); bg.addColorStop(1, '#ffe0ef'); }
  else if (isThought) { bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#f0f7ff'); }
  else { bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#fff6e8'); }
  ctx.fillStyle = bg;
  ctx.strokeStyle = isHeart ? '#ff7eb6' : (isThought ? '#8cb8e8' : 'rgba(122, 89, 72, 0.62)');
  ctx.lineWidth = 2.0;

  const hasText = !!(b.text && b.text.trim());
  ctx.font = '700 12.5px Fredoka, sans-serif';
  let lines = [];
  let bw = 52, bh = 38;
  if (hasText) {
    const raw = `${b.emoji ? b.emoji + ' ' : ''}${b.text.trim()}`;
    const words = raw.split(' ');
    let cur = '';
    for (const w of words) {
      const cand = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(cand).width > 142 && cur) { lines.push(cur); cur = w; }
      else cur = cand;
    }
    if (cur) lines.push(cur);
    lines = lines.slice(0, 2);
    const maxLineW = Math.max(...lines.map(ln => ctx.measureText(ln).width));
    bw = Math.max(66, Math.min(176, Math.ceil(maxLineW) + 24));
    bh = lines.length > 1 ? 46 : 34;
  }

  if (isThought && !hasText) {
    // Scalloped puffy thought cloud + two trailing mini-pearls!
    ctx.beginPath(); ctx.arc(-dir * 13, 25, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-dir * 8, 17, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(-15, 2, 13, 0, Math.PI * 2);
    ctx.arc(15, 2, 13, 0, Math.PI * 2);
    ctx.arc(-6, -8, 14, 0, Math.PI * 2);
    ctx.arc(8, -7, 13, 0, Math.PI * 2);
    ctx.arc(0, 6, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    roundRect(ctx, -26, -20, 52, 38, 19); ctx.fill(); ctx.stroke();
  } else {
    // Expressive dynamically-sized curved comic speech bubble!
    const halfH = bh / 2;
    ctx.beginPath();
    ctx.moveTo(-dir * 8, halfH - 4);
    ctx.quadraticCurveTo(-dir * 14, halfH + 6, -dir * 20, halfH + 8);
    ctx.quadraticCurveTo(-dir * 5, halfH + 3, dir * 4, halfH - 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    roundRect(ctx, -bw / 2, -halfH, bw, bh, Math.min(18, halfH)); ctx.fill(); ctx.stroke();
  }
  ctx.shadowColor = 'transparent';
  // Glossy top highlight sheen inside bubble
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath(); ctx.ellipse(-bw * 0.14, -bh / 2 + 7, Math.min(26, bw * 0.25), 3.2, -0.08, 0, Math.PI * 2); ctx.fill();

  if (hasText) {
    ctx.fillStyle = '#4a3326';
    ctx.font = '700 12.5px Fredoka, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((ln, idx) => {
      const ly = (idx - (lines.length - 1) / 2) * 15;
      ctx.fillText(ln, 0, ly + 0.5);
    });
  } else {
    ctx.font = '22px "Apple Color Emoji", "Segoe UI Emoji", Fredoka, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b.emoji, 0, 0);
  }
  ctx.restore();
}

function drawCareCuePill(ctx, c, text, bg, border, fg, nowSec) {
  const bob = Math.sin(nowSec * 3.8 + (c.animPhase || 0)) * 3.5;
  const cx = c.x;
  const cy = c.y - (c.isBaby ? 92 : (c.isPet ? 74 : 122)) + bob;
  ctx.save();
  ctx.font = '800 11.5px Fredoka, sans-serif';
  const pw = Math.max(88, Math.ceil(ctx.measureText(text).width) + 20);
  const ph = 24;
  ctx.shadowColor = 'rgba(42, 26, 48, 0.22)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 2.2;
  roundRect(ctx, cx - pw / 2, cy - ph / 2, pw, ph, 12); ctx.fill(); ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);
  ctx.restore();
}

function drawPlumbob(ctx, c, nowSec) {
  const avg = (c.needs.hunger + c.needs.energy + c.needs.fun + c.needs.hygiene + c.needs.social) / 5;
  const col = avg > 60 ? '#3ee09e' : (avg > 38 ? '#ffd166' : '#ff8599');
  ctx.save(); ctx.translate(c.x, c.y - (c.isPet ? 60 : 112) + Math.sin(nowSec * 4.5) * 4);
  ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(9.5, 0); ctx.lineTo(0, 15); ctx.lineTo(-9.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawTopiaryCanopy(ctx, cx, cy, shape, col, hi, sc = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillStyle = col; ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 2.2;
  if (shape === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, 36);
    ctx.bezierCurveTo(-54, 4, -52, -46, -22, -46);
    ctx.bezierCurveTo(-8, -46, 0, -32, 0, -24);
    ctx.bezierCurveTo(0, -32, 8, -46, 22, -46);
    ctx.bezierCurveTo(52, -46, 54, 4, 0, 36);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (shape === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const r = i % 2 === 0 ? 48 : 22;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (shape === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-42, 26); ctx.lineTo(-46, -24); ctx.lineTo(-18, -2); ctx.lineTo(0, -40);
    ctx.lineTo(18, -2); ctx.lineTo(46, -24); ctx.lineTo(42, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (shape === 'dino') {
    ctx.beginPath();
    ctx.ellipse(0, 6, 36, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, -6); ctx.quadraticCurveTo(-30, -42, -14, -46); ctx.lineTo(-2, -38); ctx.lineTo(-8, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(28, 4); ctx.lineTo(52, -8); ctx.lineTo(30, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-14, -40, 3.2, 0, Math.PI * 2); ctx.fill();
  } else {
    // Graceful Royal Swan Topiary
    ctx.beginPath(); ctx.ellipse(4, 8, 38, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, 2); ctx.bezierCurveTo(-36, -18, -28, -48, -10, -44); ctx.bezierCurveTo(-2, -42, -4, -30, -12, -26); ctx.bezierCurveTo(-18, -18, -8, -4, -4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(-6, -40); ctx.lineTo(5, -37); ctx.lineTo(-6, -34); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = hi; ctx.globalAlpha = 0.45;
  ctx.beginPath(); ctx.arc(-12, -14, 14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPlantBlossoms(ctx, cx, cy, level, nowSec) {
  ctx.save();
  const cols = ['#ff7eb6', '#ffd166', '#c78cff', '#ff9a76', '#ffffff'];
  const cnt = level * 4;
  for (let i = 0; i < cnt; i++) {
    const a = (i / cnt) * Math.PI * 2 + 0.3;
    const rad = 22 + (i % 3) * 14;
    const fx = cx + Math.cos(a) * rad;
    const fy = cy + Math.sin(a) * rad * 0.72 + Math.sin(nowSec * 2.5 + i) * 2;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath(); ctx.arc(fx, fy, 5 + level * 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3a6';
    ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawRemotePeers(ctx, peers, nowSec, zoom = 1) {
  const inv = 1 / Math.max(1, zoom || 1);
  for (const p of peers) {
    if (typeof p.cursorX !== 'number' || typeof p.cursorY !== 'number') continue;
    ctx.save();
    ctx.translate(p.cursorX, p.cursorY + Math.sin(nowSec * 5) * 2 * inv);
    ctx.scale(inv, inv);
    ctx.globalAlpha = 0.84;
    ctx.fillStyle = p.color || '#9b82e3'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    roundRect(ctx, -32, -22, 64, 21, 10.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '700 11px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${p.dragging ? '✋' : '👆'} ${String(p.player || 'Friend').slice(0, 7)}`, 0, -11.5);
    ctx.restore();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    if (p.kind === 'bubble') {
      // Soft pearlescent radial-gradient bubble (ZERO harsh cyan stroke!)
      const r = Math.min(11, p.size * 0.52);
      const bg = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, 1, p.x, p.y, r);
      bg.addColorStop(0, 'rgba(255, 255, 255, 0.86)');
      bg.addColorStop(0.65, 'rgba(182, 238, 255, 0.36)');
      bg.addColorStop(1, 'rgba(140, 215, 245, 0.08)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath(); ctx.arc(p.x - r * 0.32, p.y - r * 0.32, Math.max(1.2, r * 0.22), 0, Math.PI * 2); ctx.fill();
    }
    else if (p.kind === 'reward' && p.text) {
      // Unmistakable Juicy Floating Golden Reward Banner ("+15 ⭐ All Better!")
      const scale = p.life > 0.85 ? (0.75 + (1 - p.life) * 2.2) : 1.0;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(scale, scale);
      ctx.font = '800 14px Fredoka, sans-serif';
      const rw = Math.max(104, Math.ceil(ctx.measureText(p.text).width) + 26);
      const rh = 30;
      ctx.shadowColor = 'rgba(180, 115, 20, 0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
      const rg = ctx.createLinearGradient(0, -rh / 2, 0, rh / 2);
      rg.addColorStop(0, '#fff7cc'); rg.addColorStop(1, '#ffd166');
      ctx.fillStyle = rg; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.4;
      roundRect(ctx, -rw / 2, -rh / 2, rw, rh, 15); ctx.fill(); ctx.stroke();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#5c3108'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.text, 0, 0.5);
      ctx.restore();
    }
    else if (p.kind === 'heart') { ctx.font = `${Math.round(p.size + 4)}px sans-serif`; ctx.fillText('💕', p.x, p.y); }
    else if (p.kind === 'note') { ctx.fillStyle = p.color; ctx.font = `700 ${Math.round(p.size + 6)}px Fredoka, sans-serif`; ctx.fillText('♪', p.x, p.y); }
    else if (p.kind === 'zzz') { ctx.fillStyle = p.color; ctx.font = `700 ${Math.round(p.size + 4)}px Fredoka, sans-serif`; ctx.fillText('Z', p.x, p.y); }
    else if (p.kind === 'dust') { ctx.fillStyle = 'rgba(255, 246, 232, 0.72)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.42 * (1.3 - p.life * 0.4), 0, Math.PI * 2); ctx.fill(); }
    else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.36, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad); ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath();
}
