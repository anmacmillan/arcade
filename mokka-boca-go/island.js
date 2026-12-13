// Mokka Island World Explorer v11:
// Illustrated 16:9 Toca-style hillside town map + 6 isometric 3D buildings +
// chugging Island Steam Train circuit + breaching Whales, leaping Dolphins,
// drifting Hot-Air Balloon + persistent user-placed Island Sandbox Decorations!

import { getRoomImage, getSpriteImage } from './assets.js?v=32';

const INK = '#6b4e42';

export const ISLAND_DECOR_CATALOG = [
  { kind: 'whale',    emoji: '🐳', label: 'Whale',    sprite: 'prop_whale',   size: 62 },
  { kind: 'dolphin',  emoji: '🐬', label: 'Dolphin',  sprite: 'prop_dolphin', size: 52 },
  { kind: 'balloon',  emoji: '🎈', label: 'Balloon',  sprite: 'prop_balloon', size: 68 },
  { kind: 'pine',     emoji: '🌲', label: 'Pine',     sprite: null,           size: 30 },
  { kind: 'blossom',  emoji: '🌸', label: 'Blossom',  sprite: null,           size: 30 },
  { kind: 'sailboat', emoji: '⛵', label: 'Boat',     sprite: null,           size: 30 },
  { kind: 'camp',     emoji: '⛺', label: 'Camp',     sprite: null,           size: 28 },
  { kind: 'flowers',  emoji: '🌻', label: 'Flowers',  sprite: null,           size: 26 },
  { kind: 'snowman',  emoji: '☃️', label: 'Snowman',  sprite: null,           size: 28 },
  { kind: 'cottage',  emoji: '🏡', label: 'Cottage',  sprite: null,           size: 32 },
  { kind: 'ducks',    emoji: '🦆', label: 'Ducks',    sprite: null,           size: 24 },
];
const ISLAND_DECOR_BY_KIND = Object.fromEntries(ISLAND_DECOR_CATALOG.map(d => [d.kind, d]));

// Closed scenic railway loop around the hillside town (normalised 0..1 map coords)
const TRAIN_LOOP = [
  [0.24, 0.45], [0.36, 0.35], [0.52, 0.34], [0.68, 0.38], [0.81, 0.46],
  [0.85, 0.62], [0.76, 0.78], [0.60, 0.89], [0.42, 0.82], [0.24, 0.68], [0.20, 0.56],
];

function sampleClosedLoop(pts, t) {
  const n = pts.length;
  const u = (((t % 1) + 1) % 1) * n;
  const i = Math.floor(u) % n;
  const j = (i + 1) % n;
  const k = (i - 1 + n) % n;
  const l = (i + 2) % n;
  const f = u - Math.floor(u);
  // Smooth Catmull-Rom spline interpolation!
  const cr = (p0, p1, p2, p3, s) => {
    const s2 = s * s, s3 = s2 * s;
    return 0.5 * ((2 * p1) + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (-p0 + 3 * p1 - 3 * p2 + p3) * s3);
  };
  const x = cr(pts[k][0], pts[i][0], pts[j][0], pts[l][0], f);
  const y = cr(pts[k][1], pts[i][1], pts[j][1], pts[l][1], f);
  return { x, y };
}

export function renderIslandMap(ctx, w, h, nowSec, plots, onlinePlayers, currentWorldSlug, hoverSlotId = null, islandDecor = [], activeIslandId = 'town', weather = 'sunny') {
  ctx.clearRect(0, 0, w, h);

  if (activeIslandId === 'overview') {
    const zones = renderArchipelagoOverview(ctx, w, h, nowSec, plots, onlinePlayers, currentWorldSlug, hoverSlotId);
    drawIslandWeather(ctx, w, h, nowSec, weather, 'overview');
    return zones;
  }

  const isCustomSandbox = activeIslandId === 'manon' || activeIslandId === 'margot';
  const mapKey = activeIslandId === 'capitals' ? 'island_capitals_map' : (activeIslandId === 'alpine' ? 'island_alpine_map' : 'island_map');
  const mapImg = isCustomSandbox ? null : (getRoomImage(mapKey) || getRoomImage('island_map'));

  let mapX = 0, mapY = 0, mapW = w, mapH = h;
  if (mapImg) {
    const imgRatio = mapImg.naturalWidth / mapImg.naturalHeight;
    const viewRatio = w / Math.max(1, h);
    if (viewRatio > imgRatio) {
      mapW = w; mapH = w / imgRatio; mapX = 0; mapY = (h - mapH) * 0.52;
    } else {
      mapH = h; mapW = h * imgRatio; mapX = (w - mapW) * 0.5; mapY = 0;
    }
    ctx.drawImage(mapImg, mapX, mapY, mapW, mapH);
  } else if (isCustomSandbox) {
    drawCustomSisterIslandBackdrop(ctx, w, h, nowSec, activeIslandId);
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#8ad5f8'); sky.addColorStop(1, '#9be08e');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  }

  const scale = Math.min(mapW / 1344, mapH / 756);

  // 1. Drifting translucent sky clouds + Rainbow Hot-Air Balloon!
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + nowSec * (8 + i * 2)) % (w + 220)) - 110;
    const cy = 54 + (i % 2) * 34;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.arc(cx + 22, cy - 8, 28, 0, Math.PI * 2); ctx.arc(cx + 48, cy, 20, 0, Math.PI * 2); ctx.fill();
  }
  const balImg = getSpriteImage('prop_balloon');
  if (balImg) {
    const bx = mapX + ((0.18 + (nowSec * 0.012) % 0.68) * mapW);
    const by = mapY + (0.16 + Math.sin(nowSec * 0.9) * 0.025) * mapH;
    const bh = 86 * scale, bw = bh * (balImg.naturalWidth / Math.max(1, balImg.naturalHeight));
    ctx.drawImage(balImg, bx - bw / 2, by - bh / 2, bw, bh);
  }
  ctx.restore();

  // 2. Live Ocean Wildlife: Smiling Whale with Water Spout + Leaping Cove Dolphin (strictly in ocean water!)
  const whaleImg = getSpriteImage('prop_whale');
  if (whaleImg) {
    const wx = isCustomSandbox ? (mapX + (0.89 + Math.sin(nowSec * 0.35) * 0.03) * mapW) : (mapX + (0.64 + Math.sin(nowSec * 0.25) * 0.08) * mapW);
    const wy = isCustomSandbox ? (mapY + (0.14 + Math.cos(nowSec * 0.9) * 0.015) * mapH) : (mapY + (0.28 + Math.cos(nowSec * 0.9) * 0.012) * mapH);
    const dir = Math.cos(nowSec * 0.25) >= 0 ? 1 : -1;
    const wh = 56 * scale, ww = wh * (whaleImg.naturalWidth / Math.max(1, whaleImg.naturalHeight));
    ctx.save(); ctx.translate(wx, wy); ctx.scale(dir, 1);
    ctx.drawImage(whaleImg, -ww / 2, -wh / 2, ww, wh);
    ctx.restore();
  }
  const dolphImg = getSpriteImage('prop_dolphin');
  if (dolphImg) {
    const dt = (nowSec * 0.42) % 1;
    const dx = mapX + (0.08 + dt * 0.14) * mapW;
    const arc = Math.sin(dt * Math.PI);
    const dy = mapY + (0.88 - arc * 0.075) * mapH;
    const dh = 46 * scale, dw = dh * (dolphImg.naturalWidth / Math.max(1, dolphImg.naturalHeight));
    ctx.save(); ctx.translate(dx, dy); ctx.rotate((dt - 0.5) * 0.9);
    ctx.globalAlpha = Math.sin(dt * Math.PI);
    ctx.drawImage(dolphImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  // 3. Island-specific live animation (Steam Railway on Town, Snowfall on Alpine Peaks!)
  if (activeIslandId === 'town') {
    drawScenicIslandRailway(ctx, mapX, mapY, mapW, mapH, scale, nowSec);
  } else if (activeIslandId === 'alpine') {
    // Gentle falling alpine snowflakes over the St. Anton ski slopes on the left!
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 32; i++) {
      const sx = mapX + (0.06 + ((i * 0.031 + Math.sin(nowSec + i) * 0.015) % 0.34)) * mapW;
      const sy = mapY + (0.14 + ((i * 0.07 + nowSec * 0.045) % 0.62)) * mapH;
      ctx.beginPath(); ctx.arc(sx, sy, (2 + (i % 3) * 0.8) * scale, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 4. User-Placed Persistent Island Sandbox Decorations (filtered to this island!)
  for (const item of (islandDecor || [])) {
    if ((item.island || 'town') !== activeIslandId) continue;
    const def = ISLAND_DECOR_BY_KIND[item.kind];
    if (!def) continue;
    const ix = mapX + item.x * mapW;
    const iy = mapY + item.y * mapH;
    const bob = (item.kind === 'balloon' || item.kind === 'whale' || item.kind === 'dolphin') ? Math.sin(nowSec * 2.8 + ix * 0.05) * 4 * scale : 0;
    const spImg = def.sprite ? getSpriteImage(def.sprite) : null;
    if (spImg) {
      const sh = def.size * scale, sw = sh * (spImg.naturalWidth / Math.max(1, spImg.naturalHeight));
      ctx.drawImage(spImg, ix - sw / 2, iy - sh / 2 + bob, sw, sh);
    } else {
      ctx.save();
      ctx.font = `${Math.round(def.size * scale)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(def.emoji, ix, iy + bob);
      ctx.restore();
    }
  }

  // 5. Pass 1: Draw all To-Scale Buildings & Build Badges on THIS Archipelago Island sorted back-to-front by Y!
  const islandPlots = plots.filter(p => (p.island || 'town') === activeIslandId);
  const sorted = [...islandPlots].sort((a, b) => a.y - b.y);
  const hitZones = [];

  for (const plot of sorted) {
    const px = mapX + plot.x * mapW;
    const py = mapY + plot.y * mapH;
    const isHover = hoverSlotId === plot.slotId;

    if (plot.built) {
      const isCurrent = plot.built.slug === currentWorldSlug;
      drawBuiltPlotBuilding(ctx, px, py, scale, plot, isCurrent, isHover, nowSec);
      hitZones.push({ slotId: plot.slotId, plot, x: px, y: py - 24 * scale * (plot.scale || 1), r: 82 * scale * (plot.scale || 1) });
    } else {
      drawEmptyPlot(ctx, px, py, scale, plot, isHover, nowSec);
      hitZones.push({ slotId: plot.slotId, plot, x: px, y: py - 14 * scale, r: 62 * scale });
    }
  }

  // 6. Pass 2: Draw all title pills & live player badges on top so NO building ever covers a label!
  for (const plot of sorted) {
    if (!plot.built) continue;
    const px = mapX + plot.x * mapW;
    const py = mapY + plot.y * mapH;
    const isHover = hoverSlotId === plot.slotId;
    const isCurrent = plot.built.slug === currentWorldSlug;
    const visitors = onlinePlayers.filter(p => p.worldSlug === plot.built.slug);
    drawBuiltPlotLabels(ctx, px, py, scale, plot, isCurrent, isHover, visitors, nowSec);
  }

  // 7. Live Archipelago Weather Pass across the entire island & sea!
  drawIslandWeather(ctx, w, h, nowSec, weather, activeIslandId);

  hitZones.mapBounds = { mapX, mapY, mapW, mapH };
  return hitZones;
}

function drawIslandWeather(ctx, w, h, nowSec, weather = 'sunny', activeIslandId = 'town') {
  const effWeather = weather || 'sunny';
  if (effWeather === 'sunny' && activeIslandId !== 'alpine') return;
  ctx.save();
  if (effWeather === 'rainbow') {
    const cols = ['rgba(255,107,107,0.36)', 'rgba(255,169,77,0.36)', 'rgba(255,224,102,0.36)', 'rgba(105,219,124,0.36)', 'rgba(77,171,247,0.36)', 'rgba(151,117,250,0.36)'];
    const rBase = Math.min(w, h) * 0.62;
    cols.forEach((col, i) => {
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(8, rBase * 0.025);
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.72, rBase - i * Math.max(8, rBase * 0.025), Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    });
  } else if (effWeather === 'rain' || effWeather === 'storm') {
    ctx.fillStyle = effWeather === 'storm' ? 'rgba(24, 36, 68, 0.28)' : 'rgba(56, 86, 128, 0.14)';
    ctx.fillRect(0, 0, w, h);
    if (effWeather === 'storm') {
      const fl = (nowSec * 0.31) % 1;
      if (fl > 0.94 && fl < 0.97) {
        ctx.fillStyle = 'rgba(255, 250, 210, 0.28)';
        ctx.fillRect(0, 0, w, h);
      }
    }
    const cnt = effWeather === 'storm' ? 140 : 90;
    ctx.strokeStyle = effWeather === 'storm' ? 'rgba(198, 228, 255, 0.68)' : 'rgba(180, 224, 255, 0.56)';
    ctx.lineWidth = effWeather === 'storm' ? 2.1 : 1.5;
    ctx.beginPath();
    for (let i = 0; i < cnt; i++) {
      const rx = ((i * 173 + nowSec * (effWeather === 'storm' ? -220 : -95)) % (w + 160) + (w + 160)) % (w + 160) - 80;
      const ry = ((i * 109 + nowSec * (effWeather === 'storm' ? 740 : 520)) % (h + 120)) - 60;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - (effWeather === 'storm' ? 9 : 4.5), ry + 18);
    }
    ctx.stroke();
    // Ripples on the sea around the island
    ctx.strokeStyle = 'rgba(216, 244, 255, 0.55)'; ctx.lineWidth = 1.3;
    for (let i = 0; i < 10; i++) {
      const p = ((nowSec * 1.2 + i * 0.31) % 1);
      const sx = ((i * 211 + 70) % Math.max(100, w - 140)) + 70;
      const sy = (i % 2 === 0 ? 0.16 : 0.86) * h + (i % 3) * 14;
      ctx.globalAlpha = (1 - p) * 0.68;
      ctx.beginPath(); ctx.ellipse(sx, sy, 5 + p * 16, 2 + p * 5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (effWeather === 'snow' || activeIslandId === 'alpine') {
    const cnt = effWeather === 'snow' ? 115 : 42;
    ctx.fillStyle = effWeather === 'snow' ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 255, 255, 0.52)';
    for (let i = 0; i < cnt; i++) {
      const spd = 42 + (i % 5) * 14;
      const sx = ((i * 157 + Math.sin(nowSec * 1.2 + i) * 28 + nowSec * 18) % (w + 120) + (w + 120)) % (w + 120) - 60;
      const sy = ((i * 89 + nowSec * spd) % (h + 80)) - 40;
      ctx.beginPath(); ctx.arc(sx, sy, 2 + (i % 3) * 1.1, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function getBuildingSpriteKey(b) {
  const vt = b.venueType || b.style || 'villa';
  if (vt === 'dracula')       return 'map_dracula';
  if (vt === 'palace')        return 'map_palace';
  if (vt === 'church')        return 'map_church';
  if (vt === 'panopticon')    return 'map_panopticon';
  if (vt === 'botanique')     return 'map_botanique';
  if (vt === 'trinity')       return 'map_trinity';
  if (vt === 'louvre')        return 'map_louvre';
  if (vt === 'trianon')       return 'map_trianon';
  if (vt === 'sweetshop')     return 'map_sweetshop';
  if (vt === 'littleshop')    return 'map_littleshop';
  if (vt === 'skichalet')     return 'map_skichalet';
  if (vt === 'lighthouse')    return 'map_lighthouse';
  if (vt === 'palladian' || b.slug === 'manon-house') return 'map_palladian';
  if (vt === 'hundertwasser') return 'map_hundertwasser';
  if (vt === 'bauhaus')       return 'map_bauhaus';
  if (vt === 'school')        return 'map_school';
  if (vt === 'hospital')      return 'map_hospital';
  if (vt === 'nursery')       return 'map_villa_lavender';
  if (vt === 'park')          return 'map_park';
  if (vt === 'haunted')       return 'map_haunted';
  if (vt === 'graveyard')     return 'map_haunted';
  if (vt === 'loft' || b.roofTheme === 'lavender' || b.roofTheme === 'sky') return 'map_villa_lavender';
  return 'map_villa_coral';
}

function drawBuiltPlotBuilding(ctx, x, y, scale, plot, isCurrent, isHover, nowSec) {
  const b = plot.built;
  const hoverLift = isHover ? -7 * scale : 0;
  const bob = isCurrent ? Math.sin(nowSec * 3.5) * 2.5 * scale : 0;

  ctx.save();
  ctx.translate(x, y + hoverLift + bob);

  if (isCurrent || isHover) {
    const pulse = 0.72 + 0.28 * Math.sin(nowSec * 5);
    ctx.strokeStyle = isCurrent ? `rgba(255, 209, 102, ${pulse})` : 'rgba(255, 255, 255, 0.94)';
    ctx.lineWidth = 4.5 * scale;
    ctx.beginPath(); ctx.ellipse(0, 6 * scale, 72 * scale, 32 * scale, 0, 0, Math.PI * 2); ctx.stroke();
  }

  ctx.fillStyle = 'rgba(54, 42, 34, 0.22)';
  ctx.beginPath(); ctx.ellipse(0, 10 * scale, 64 * scale, 26 * scale, 0, 0, Math.PI * 2); ctx.fill();

  const img = getSpriteImage(getBuildingSpriteKey(b));
  const relScale = plot.scale || 1.0;
  const targetH = 122 * relScale * scale;
  if (img) {
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const drawW = targetH * aspect;
    ctx.drawImage(img, -drawW / 2, -targetH + 22 * scale, drawW, targetH);
  } else {
    ctx.fillStyle = '#fff8ec'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    roundRect(ctx, -40 * scale, -64 * scale, 80 * scale, 68 * scale, 10); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawBuiltPlotLabels(ctx, x, y, scale, plot, isCurrent, isHover, visitors, nowSec) {
  const b = plot.built;
  const hoverLift = isHover ? -7 * scale : 0;
  const bob = isCurrent ? Math.sin(nowSec * 3.5) * 2.5 * scale : 0;
  const relScale = plot.scale || 1.0;
  const targetH = 122 * relScale * scale;

  ctx.save();
  ctx.translate(x, y + hoverLift + bob);

  const fs1 = Math.max(10, Math.round(11.5 * scale));
  const fs2 = Math.max(9, Math.round(9.5 * scale));
  const labelW = Math.max(96 * scale, (b.title.length * 6.8 + 20) * scale);
  const labelH = 30 * scale;
  const labelY = 12 * scale;

  ctx.fillStyle = isCurrent ? '#fff4cc' : 'rgba(255, 252, 245, 0.96)';
  ctx.strokeStyle = isCurrent ? '#eab330' : 'rgba(107, 78, 66, 0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, -labelW / 2, labelY, labelW, labelH, 13 * scale);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#2a2438';
  ctx.font = `700 ${fs1}px Fredoka, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b.title, 0, labelY + labelH * 0.36);

  ctx.fillStyle = '#6f6180';
  ctx.font = `600 ${fs2}px Fredoka, sans-serif`;
  ctx.fillText(`⭐ ${b.stars} · ${b.chars} friends`, 0, labelY + labelH * 0.74);

  if (visitors.length > 0) {
    const pBob = Math.sin(nowSec * 4) * 3 * scale;
    const shown = visitors.slice(0, 3);
    shown.forEach((v, idx) => {
      const vx = (idx - (shown.length - 1) / 2) * 62 * scale;
      const vy = -targetH + 6 * scale + pBob;
      ctx.fillStyle = v.color || '#ff7eb6';
      roundRect(ctx, vx - 30 * scale, vy - 11 * scale, 60 * scale, 22 * scale, 11 * scale);
      ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = `700 ${Math.max(10, Math.round(10.5 * scale))}px Fredoka, sans-serif`;
      ctx.fillText(`● ${String(v.player || 'Friend').slice(0, 7)}`, vx, vy);
    });
  }

  ctx.restore();
}

function drawEmptyPlot(ctx, x, y, scale, plot, isHover, nowSec) {
  const pulse = 1 + (isHover ? 0.08 : 0.03 * Math.sin(nowSec * 3.8 + x));
  const bob = Math.sin(nowSec * 3.2 + x * 0.01) * 4 * scale;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(pulse, pulse);

  const r = 30 * scale;
  ctx.fillStyle = 'rgba(42, 68, 92, 0.22)';
  ctx.beginPath(); ctx.ellipse(0, 18 * scale, 34 * scale, 12 * scale, 0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = isHover ? '#3fa9ff' : '#2f8fe8';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5 * scale;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.15);
  ctx.lineTo(r * 1.05, -r * 0.35);
  ctx.lineTo(r * 0.78, r * 0.72);
  ctx.lineTo(-r * 0.78, r * 0.72);
  ctx.lineTo(-r * 1.05, -r * 0.35);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.font = `${Math.round(24 * scale)}px sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🔨', 0, -2 * scale);

  ctx.fillStyle = '#4ad8c4';
  ctx.beginPath(); ctx.arc(r * 0.85, r * 0.55, 11 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.round(15 * scale)}px Fredoka, sans-serif`;
  ctx.fillText('+', r * 0.85, r * 0.56);

  const pw = 96 * scale, ph = 24 * scale;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.strokeStyle = 'rgba(47, 143, 232, 0.45)'; ctx.lineWidth = 1.8;
  roundRect(ctx, -pw / 2, -r * 1.15 - ph - 8 * scale, pw, ph, 12 * scale);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#256bb0';
  ctx.font = `700 ${Math.max(10.5, Math.round(11.5 * scale))}px Fredoka, sans-serif`;
  ctx.fillText(`＋ ${plot.zone}`, 0, -r * 1.15 - ph * 0.5 - 8 * scale);

  ctx.restore();
}

function buildArcLengthTrack(mapX, mapY, mapW, mapH, samples = 260) {
  const pts = [];
  let total = 0;
  for (let i = 0; i <= samples; i++) {
    const p = sampleClosedLoop(TRAIN_LOOP, i / samples);
    const x = mapX + p.x * mapW, y = mapY + p.y * mapH;
    if (i > 0) total += Math.hypot(x - pts[i - 1].x, y - pts[i - 1].y);
    pts.push({ x, y, s: total });
  }
  return { pts, total };
}

function sampleTrackAtDist(track, dist) {
  const { pts, total } = track;
  const d = ((dist % total) + total) % total;
  let lo = 0, hi = pts.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].s <= d) lo = mid; else hi = mid;
  }
  const a = pts[lo], b = pts[hi];
  const seg = Math.max(0.0001, b.s - a.s);
  const f = (d - a.s) / seg;
  const x = a.x + (b.x - a.x) * f;
  const y = a.y + (b.y - a.y) * f;
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.max(0.0001, Math.hypot(dx, dy));
  return { x, y, tx: dx / len, ty: dy / len, nx: -dy / len, ny: dx / len };
}

function drawScenicIslandRailway(ctx, mapX, mapY, mapW, mapH, scale, nowSec) {
  const track = buildArcLengthTrack(mapX, mapY, mapW, mapH, 260);
  const halfGauge = 3.2 * scale;
  const tieStep = 9 * scale;
  const tieCount = Math.floor(track.total / tieStep);

  ctx.save();
  // 1. Soft gravel ballast bed beneath the rails
  ctx.strokeStyle = 'rgba(138, 118, 98, 0.34)';
  ctx.lineWidth = 11.5 * scale;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  track.pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
  ctx.closePath(); ctx.stroke();

  // 2. Perpendicular wooden railway sleeper ties!
  ctx.strokeStyle = '#7d563c';
  ctx.lineWidth = Math.max(1.6, 2.5 * scale);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < tieCount; i++) {
    const pt = sampleTrackAtDist(track, i * tieStep);
    const hl = 5.6 * scale;
    ctx.moveTo(pt.x - pt.nx * hl, pt.y - pt.ny * hl);
    ctx.lineTo(pt.x + pt.nx * hl, pt.y + pt.ny * hl);
  }
  ctx.stroke();

  // 3. Parallel twin gleaming steel rails!
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#5c5566';
    ctx.lineWidth = Math.max(1.4, 2.2 * scale);
    ctx.beginPath();
    for (let i = 0; i < track.pts.length; i++) {
      const pt = sampleTrackAtDist(track, (i / (track.pts.length - 1)) * track.total);
      const rx = pt.x + pt.nx * side * halfGauge;
      const ry = pt.y + pt.ny * side * halfGauge;
      if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
    }
    ctx.closePath(); ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 250, 238, 0.72)';
    ctx.lineWidth = Math.max(0.8, 1.0 * scale);
    ctx.stroke();
  }

  // 4. Constant-speed Steam Locomotive + 2 Articulated Passenger Carriages following exact track tangents!
  const speedPx = 64 * scale;
  const leadDist = nowSec * speedPx;
  const wheelAngle = (leadDist / Math.max(1, 5.2 * scale));

  // Helper to place a train car cleanly between its front & rear bogies on the exact curved rail!
  const getCarTransform = (centerDist, halfWheelbase) => {
    const pf = sampleTrackAtDist(track, centerDist + halfWheelbase);
    const pr = sampleTrackAtDist(track, centerDist - halfWheelbase);
    const cx = (pf.x + pr.x) * 0.5;
    const cy = (pf.y + pr.y) * 0.5;
    const dx = pf.x - pr.x, dy = pf.y - pr.y;
    const facingLeft = dx < 0;
    const ang = facingLeft ? Math.atan2(-dy, -dx) : Math.atan2(dy, dx);
    return { cx, cy, ang, facingLeft, pf, pr };
  };

  // Draw couplings + 2 charming pastel passenger carriages first, then locomotive on top!
  const cars = [
    { offset: 70 * scale, body: '#7ce2c3', roof: '#4ea88e', trim: '#ffd166' },
    { offset: 37 * scale, body: '#ff9ec4', roof: '#d46894', trim: '#fff4c2' },
  ];

  // Draw couplers linking carriages to locomotive
  const locoT = getCarTransform(leadDist, 14 * scale);
  const c1T   = getCarTransform(leadDist - cars[1].offset, 12 * scale);
  const c2T   = getCarTransform(leadDist - cars[0].offset, 12 * scale);
  ctx.strokeStyle = '#3b3244'; ctx.lineWidth = Math.max(1.8, 2.4 * scale);
  ctx.beginPath();
  ctx.moveTo(locoT.pr.x, locoT.pr.y - 3 * scale); ctx.lineTo(c1T.pf.x, c1T.pf.y - 3 * scale);
  ctx.moveTo(c1T.pr.x, c1T.pr.y - 3 * scale);     ctx.lineTo(c2T.pf.x, c2T.pf.y - 3 * scale);
  ctx.stroke();

  const drawSpokedWheel = (wx, wy, r, ang, col = '#d64545') => {
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(ang);
    ctx.fillStyle = col; ctx.strokeStyle = '#3a2b36'; ctx.lineWidth = Math.max(1, 1.4 * scale);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(0.8, 1.1 * scale);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI;
      ctx.beginPath(); ctx.moveTo(-Math.cos(a) * r * 0.82, -Math.sin(a) * r * 0.82); ctx.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); ctx.stroke();
    }
    ctx.fillStyle = '#fff5d6'; ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  // Passenger Carriages
  [
    { tr: c2T, style: cars[0] },
    { tr: c1T, style: cars[1] },
  ].forEach(({ tr, style }) => {
    const chug = Math.sin(nowSec * 18 + tr.cx * 0.05) * 0.6 * scale;
    ctx.save();
    ctx.translate(tr.cx, tr.cy + chug);
    ctx.rotate(tr.ang);
    if (tr.facingLeft) ctx.scale(-1, 1);

    // Shadow on rails
    ctx.fillStyle = 'rgba(42, 30, 38, 0.22)';
    ctx.beginPath(); ctx.ellipse(0, 2 * scale, 15 * scale, 3.5 * scale, 0, 0, Math.PI * 2); ctx.fill();

    // Carriage body & curved pastel roof
    ctx.fillStyle = style.body; ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * scale;
    roundRect(ctx, -14 * scale, -18 * scale, 28 * scale, 14 * scale, 3.5 * scale); ctx.fill(); ctx.stroke();
    ctx.fillStyle = style.roof;
    roundRect(ctx, -15.5 * scale, -21 * scale, 31 * scale, 4.5 * scale, 2.5 * scale); ctx.fill(); ctx.stroke();
    ctx.fillStyle = style.trim;
    ctx.fillRect(-13 * scale, -7.5 * scale, 26 * scale, 2.4 * scale);

    // Warm sunlit passenger windows!
    ctx.fillStyle = '#fff8d6';
    [-8.5, -2.5, 3.5, 9.5].forEach(wx => {
      roundRect(ctx, (wx - 2.2) * scale, -15.5 * scale, 4.4 * scale, 5.5 * scale, 1.4 * scale); ctx.fill(); ctx.stroke();
    });

    // Animated spinning carriage wheels!
    drawSpokedWheel(-8.5 * scale, -2.2 * scale, 3.6 * scale, wheelAngle, '#5a4d5c');
    drawSpokedWheel(8.5 * scale, -2.2 * scale, 3.6 * scale, wheelAngle, '#5a4d5c');
    ctx.restore();
  });

  // 5. HERO STEAM LOCOMOTIVE (Spinning Spoked Wheels + Reciprocating Brass Connecting Rod + Rising Steam Plume!)
  const locoChug = Math.sin(nowSec * 22) * 0.7 * scale;
  // Compute world position of the locomotive's chimney smokestack for buoyant rising steam!
  const chimLocalX = 11 * scale * (locoT.facingLeft ? -1 : 1);
  const chimLocalY = -26 * scale;
  const cosA = Math.cos(locoT.ang), sinA = Math.sin(locoT.ang);
  const chimWorldX = locoT.cx + chimLocalX * cosA - chimLocalY * sinA;
  const chimWorldY = locoT.cy + chimLocalX * sinA + chimLocalY * cosA;

  // Multi-stage curling rising white steam puffs drifting from chimney!
  for (let s = 0; s < 7; s++) {
    const age = ((nowSec * 1.45 + s / 7) % 1);
    const trailPt = sampleTrackAtDist(track, leadDist - age * 46 * scale);
    const px = chimWorldX * (1 - age * 0.7) + trailPt.x * (age * 0.7) + Math.sin(nowSec * 3.5 + s * 1.7) * 5 * scale * age;
    const py = chimWorldY - age * 34 * scale;
    const pr = (3.4 + age * 9.5) * scale;
    ctx.fillStyle = `rgba(255, 255, 255, ${(1 - age) * 0.76})`;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
  }

  ctx.save();
  ctx.translate(locoT.cx, locoT.cy + locoChug);
  ctx.rotate(locoT.ang);
  if (locoT.facingLeft) ctx.scale(-1, 1);

  // Rail shadow
  ctx.fillStyle = 'rgba(42, 30, 38, 0.28)';
  ctx.beginPath(); ctx.ellipse(0, 2.5 * scale, 19 * scale, 4 * scale, 0, 0, Math.PI * 2); ctx.fill();

  // Chassis underframe + cowcatcher
  ctx.fillStyle = '#383042'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * scale;
  roundRect(ctx, -16 * scale, -8 * scale, 33 * scale, 5 * scale, 2 * scale); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(16 * scale, -8 * scale); ctx.lineTo(22 * scale, -2.5 * scale); ctx.lineTo(16 * scale, -2.5 * scale); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Cherry-red steam boiler + brass bands + steam dome + flared brass chimney!
  ctx.fillStyle = '#e04f5f';
  roundRect(ctx, -4 * scale, -19.5 * scale, 20 * scale, 12.5 * scale, 4 * scale); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(2 * scale, -19.5 * scale, 2.4 * scale, 12.5 * scale);
  ctx.fillRect(9 * scale, -19.5 * scale, 2.4 * scale, 12.5 * scale);
  ctx.beginPath(); ctx.arc(4 * scale, -20.5 * scale, 3.8 * scale, Math.PI, 0); ctx.fill(); ctx.stroke();
  // Smokestack funnel
  ctx.fillStyle = '#3b3346';
  ctx.beginPath();
  ctx.moveTo(9.5 * scale, -19.5 * scale); ctx.lineTo(8 * scale, -27 * scale);
  ctx.lineTo(14.5 * scale, -27 * scale); ctx.lineTo(13 * scale, -19.5 * scale);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166'; roundRect(ctx, 7.5 * scale, -28.5 * scale, 7.5 * scale, 2.4 * scale, 1 * scale); ctx.fill();

  // Warm glowing brass headlamp!
  ctx.fillStyle = '#fff5a6'; ctx.beginPath(); ctx.arc(16.8 * scale, -14.5 * scale, 2.8 * scale, 0, Math.PI * 2); ctx.fill();

  // Engineer Cab + overhanging roof + bright cab window
  ctx.fillStyle = '#2e7d68';
  roundRect(ctx, -16 * scale, -24.5 * scale, 14 * scale, 17.5 * scale, 3 * scale); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  roundRect(ctx, -17.5 * scale, -26.8 * scale, 17 * scale, 3.6 * scale, 2 * scale); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff7d6';
  roundRect(ctx, -13 * scale, -21.5 * scale, 7.5 * scale, 6.8 * scale, 1.8 * scale); ctx.fill(); ctx.stroke();

  // Animated Spinning Red & Gold Spoked Driving Wheels + Front Bogie Wheel!
  const wrBig = 5.4 * scale, wrSm = 3.8 * scale;
  drawSpokedWheel(-10 * scale, -2.5 * scale, wrBig, wheelAngle, '#c83e4d');
  drawSpokedWheel(1 * scale,   -2.5 * scale, wrBig, wheelAngle, '#c83e4d');
  drawSpokedWheel(11.5 * scale,-1.2 * scale, wrSm,  wheelAngle * 1.4, '#c83e4d');

  // Reciprocating Brass Side Coupling Rod oscillating cleanly between the two driving wheels!!
  const rodDx = Math.cos(wheelAngle) * wrBig * 0.56;
  const rodDy = Math.sin(wheelAngle) * wrBig * 0.56;
  ctx.strokeStyle = '#ffe588'; ctx.lineWidth = Math.max(1.8, 2.4 * scale); ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10 * scale + rodDx, -2.5 * scale + rodDy);
  ctx.lineTo(1 * scale + rodDx,   -2.5 * scale + rodDy);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

// =========================================================================
// AERIAL 5-ISLAND ARCHIPELAGO WORLD OVERVIEW + MANON'S & MARGOT'S ISLANDS!
// =========================================================================
function drawCustomSisterIslandBackdrop(ctx, w, h, nowSec, islandId) {
  const isManon = islandId === 'manon';
  // Sparkling turquoise sea surround
  const sea = ctx.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, isManon ? '#5ec6e8' : '#64d2e8');
  sea.addColorStop(1, isManon ? '#3c9bc4' : '#40a8c8');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, w, h);
  // Gentle ocean sparkles
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const wx = ((i * 193 + nowSec * 14) % (w + 100)) - 50;
    const wy = 40 + (i * 97) % (h - 80);
    ctx.beginPath(); ctx.moveTo(wx - 16, wy); ctx.quadraticCurveTo(wx, wy - 5, wx + 16, wy); ctx.stroke();
  }
  // Golden sandy beach ring + lush pastel meadow island!
  const cx = w * 0.5, cy = h * 0.52, rx = w * 0.43, ry = h * 0.39;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.beginPath(); ctx.ellipse(cx, cy, rx + 14 + Math.sin(nowSec * 2) * 3, ry + 12 + Math.sin(nowSec * 2) * 2.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fae5b4'; ctx.strokeStyle = '#d4b47c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const meadow = ctx.createRadialGradient(cx, cy - ry * 0.2, 40, cx, cy, rx);
  meadow.addColorStop(0, isManon ? '#b9eb9e' : '#c0f0a4');
  meadow.addColorStop(1, isManon ? '#84cf78' : '#8ed67c');
  ctx.fillStyle = meadow;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.92, ry * 0.9, 0, 0, Math.PI * 2); ctx.fill();
  // Winding cobblestone country lanes connecting all 6 empty build plots!
  ctx.strokeStyle = '#f2e6cf'; ctx.lineWidth = Math.max(16, w * 0.018); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.25, h * 0.34); ctx.quadraticCurveTo(w * 0.5, h * 0.25, w * 0.75, h * 0.34);
  ctx.quadraticCurveTo(w * 0.80, h * 0.52, w * 0.75, h * 0.67);
  ctx.quadraticCurveTo(w * 0.50, h * 0.70, w * 0.25, h * 0.65);
  ctx.closePath(); ctx.stroke();
  // Wildflower clusters (lavender & butterflies for Manon, cherry blossoms & daisies for Margot!)
  const fCols = isManon ? ['#c78cff', '#9b82e3', '#ffd166', '#ffffff'] : ['#ff85b3', '#ffb6d9', '#ffd166', '#ffffff'];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rad = 0.72 + (i % 3) * 0.08;
    const fx = cx + Math.cos(a) * rx * rad;
    const fy = cy + Math.sin(a) * ry * rad;
    ctx.fillStyle = fCols[i % fCols.length];
    ctx.beginPath(); ctx.arc(fx, fy, 4.5 + (i % 2) * 2, 0, Math.PI * 2); ctx.fill();
  }
}

function renderArchipelagoOverview(ctx, w, h, nowSec, plots, onlinePlayers, currentWorldSlug, hoverSlotId) {
  const scale = Math.min(w / 1344, h / 756);
  // 1. Rich turquoise Mokka Sea gradient + gentle wave arcs + nautical compass rose!
  const sea = ctx.createRadialGradient(w * 0.5, h * 0.48, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  sea.addColorStop(0, '#6ed8ef');
  sea.addColorStop(0.55, '#3eb5d8');
  sea.addColorStop(1, '#2484b0');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const wx = ((i * 181 + nowSec * 12) % (w + 120)) - 60;
    const wy = 70 + (i * 89) % (h - 140);
    ctx.beginPath(); ctx.moveTo(wx - 18, wy); ctx.quadraticCurveTo(wx, wy - 5, wx + 18, wy); ctx.stroke();
  }

  // Compass rose in bottom-left corner
  const crx = 84 * scale, cry = h - 98 * scale, crr = 36 * scale;
  ctx.save(); ctx.translate(crx, cry); ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#fff9e6'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, crr, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff9e6';
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, -crr * 1.12); ctx.lineTo(6 * scale, 0); ctx.lineTo(-6 * scale, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.font = `700 ${Math.round(11 * scale)}px Fredoka, sans-serif`; ctx.textAlign = 'center';
  ctx.fillText('N', 0, -crr * 1.24);
  ctx.restore();

  // 2. Five Islands laid out across the Mokka Archipelago!
  const nodes = [
    { id: 'town',     name: 'Mokka Town & Cove',   emoji: '🏝️', x: 0.24, y: 0.36, r: 108, mapKey: 'island_map',          accent: '#ff85b3', desc: 'Homes, Theme Park & Steam Train' },
    { id: 'capitals', name: 'Grand Capitals Isle', emoji: '🏛️', x: 0.52, y: 0.28, r: 112, mapKey: 'island_capitals_map', accent: '#ffd166', desc: 'Palace, Louvre, Trinity & Botanique' },
    { id: 'alpine',   name: 'Alps & Gothic Coast', emoji: '🏔️', x: 0.78, y: 0.37, r: 108, mapKey: 'island_alpine_map',   accent: '#7ce5ff', desc: 'Ski Chalet, Dracula, Church & Lighthouse' },
    { id: 'manon',    name: "Manon's Island",      emoji: '🦋', x: 0.35, y: 0.72, r: 100, mapKey: null, bg: '#9b82e3',     accent: '#c78cff', desc: '6 Empty Build Plots!' },
    { id: 'margot',   name: "Margot's Island",     emoji: '🌸', x: 0.67, y: 0.72, r: 100, mapKey: null, bg: '#ff7eb6',     accent: '#ff9ec4', desc: '6 Empty Build Plots!' },
  ];

  // Dotted ferry shipping lanes connecting all 5 islands + animated tiny ferry boats!
  const routes = [[0, 1], [1, 2], [0, 3], [3, 4], [4, 2], [1, 3], [1, 4]];
  ctx.save();
  ctx.setLineDash([7 * scale, 8 * scale]);
  ctx.strokeStyle = 'rgba(255, 252, 235, 0.52)'; ctx.lineWidth = 2.4 * scale;
  for (const [a, b] of routes) {
    const na = nodes[a], nb = nodes[b];
    ctx.beginPath(); ctx.moveTo(na.x * w, na.y * h); ctx.lineTo(nb.x * w, nb.y * h); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Two cute little sailboats gliding along the shipping lanes!
  [[0, 1, 0.08], [3, 4, 0.11], [1, 2, 0.07]].forEach(([a, b, spd], idx) => {
    const t = (Math.sin(nowSec * spd * Math.PI + idx * 2) + 1) * 0.5;
    const fx = (nodes[a].x + (nodes[b].x - nodes[a].x) * t) * w;
    const fy = (nodes[a].y + (nodes[b].y - nodes[a].y) * t) * h;
    ctx.font = `${Math.round(20 * scale)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⛵', fx, fy);
  });
  ctx.restore();

  // 3. Render each of the 5 Islands as an interactive storybook island medallion!
  const hitZones = [];
  for (const nd of nodes) {
    const ix = nd.x * w, iy = nd.y * h;
    const ir = nd.r * scale;
    const slotKey = `island_${nd.id}`;
    const isHover = hoverSlotId === slotKey;
    const islPlots = plots.filter(p => (p.island || 'town') === nd.id);
    const builtCount = islPlots.filter(p => p.built).length;
    const totalCount = islPlots.length;
    const hasCurrent = islPlots.some(p => p.built?.slug === currentWorldSlug);
    const slugs = new Set(islPlots.map(p => p.built?.slug).filter(Boolean));
    const visitors = onlinePlayers.filter(p => slugs.has(p.worldSlug));
    const lift = isHover ? -8 * scale : Math.sin(nowSec * 2 + nd.x * 8) * 2.5 * scale;

    ctx.save();
    ctx.translate(ix, iy + lift);

    // Foaming ocean surf halo
    ctx.fillStyle = isHover ? 'rgba(255, 255, 255, 0.62)' : 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath(); ctx.ellipse(0, 6 * scale, ir * 1.18, ir * 0.88, 0, 0, Math.PI * 2); ctx.fill();

    // Sandy beach coastline border
    ctx.fillStyle = '#fae5b4'; ctx.strokeStyle = isHover || hasCurrent ? '#ffd166' : 'rgba(122, 89, 72, 0.55)';
    ctx.lineWidth = (isHover || hasCurrent ? 4.5 : 2.5) * scale;
    ctx.beginPath(); ctx.ellipse(0, 0, ir * 1.07, ir * 0.78, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Clipped aerial island interior preview!
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, ir, ir * 0.72, 0, 0, Math.PI * 2); ctx.clip();
    const img = nd.mapKey ? getRoomImage(nd.mapKey) : null;
    if (img) {
      ctx.drawImage(img, -ir * 1.15, -ir * 0.82, ir * 2.3, ir * 1.64);
    } else {
      const g = ctx.createRadialGradient(0, -ir * 0.2, 10, 0, 0, ir);
      g.addColorStop(0, nd.id === 'manon' ? '#c8f2aa' : '#cbf5ae');
      g.addColorStop(1, nd.id === 'manon' ? '#82cc78' : '#8ed67c');
      ctx.fillStyle = g; ctx.fillRect(-ir, -ir, ir * 2, ir * 2);
      // Show 6 tiny sparkling build-plot pins on Manon's & Margot's islands!
      for (const pl of islPlots) {
        const px = (pl.x - 0.5) * ir * 1.65;
        const py = (pl.y - 0.5) * ir * 1.25;
        ctx.fillStyle = pl.built ? '#ffd166' : '#ffffff';
        ctx.strokeStyle = nd.accent; ctx.lineWidth = 2 * scale;
        ctx.beginPath(); ctx.arc(px, py, 8 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();

    // Island Name & Building Count Ribbon Pill!
    const pw = Math.max(166 * scale, (nd.name.length * 7.8 + 44) * scale);
    const ph = 42 * scale;
    ctx.fillStyle = hasCurrent ? 'rgba(255, 248, 224, 0.98)' : 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = isHover ? '#ff7eb6' : (hasCurrent ? '#f4b400' : 'rgba(122, 89, 72, 0.45)');
    ctx.lineWidth = 2.2 * scale;
    roundRect(ctx, -pw / 2, ir * 0.62, pw, ph, 14 * scale); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#3b2c35';
    ctx.font = `700 ${Math.max(11, Math.round(13 * scale))}px Fredoka, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${nd.emoji} ${nd.name}`, 0, ir * 0.62 + 14 * scale);

    ctx.fillStyle = builtCount === 0 ? '#7c4dff' : '#5e7388';
    ctx.font = `600 ${Math.max(9.5, Math.round(10.5 * scale))}px Fredoka, sans-serif`;
    const sub = builtCount === 0 ? `✨ ${totalCount} Empty Plots — Tap to Build!` : `${builtCount}/${totalCount} Built · ${nd.desc}`;
    ctx.fillText(sub, 0, ir * 0.62 + 30 * scale);

    if (visitors.length > 0) {
      ctx.fillStyle = '#25b864';
      roundRect(ctx, -46 * scale, -ir * 0.92, 92 * scale, 22 * scale, 11 * scale); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = `700 ${Math.round(10.5 * scale)}px Fredoka, sans-serif`;
      ctx.fillText(`● ${visitors.map(v => v.player).slice(0, 2).join(', ')}`, 0, -ir * 0.92 + 11 * scale);
    }

    ctx.restore();
    hitZones.push({ slotId: slotKey, islandId: nd.id, x: ix, y: iy, r: ir * 1.15 });
  }
  return hitZones;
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
