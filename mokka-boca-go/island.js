// Mokka Island World Explorer (Toca Boca World-style Illustrated Isometric Town Map!)
// Renders the full 16:9 Nano Banana 3 illustrated hillside town map with roads, tunnel,
// river, bridges, sandy cove & lighthouse + 3D isometric building sprites on every plot!

import { getRoomImage, getSpriteImage } from './assets.js?v=10';

const INK = '#6b4e42';

export function renderIslandMap(ctx, w, h, nowSec, plots, onlinePlayers, currentWorldSlug, hoverSlotId = null) {
  ctx.clearRect(0, 0, w, h);

  const mapImg = getRoomImage('island_map');

  // Compute exact cover-fit rect for the 16:9 illustrated world map so plot coordinates lock onto roads!
  let mapX = 0, mapY = 0, mapW = w, mapH = h;
  if (mapImg) {
    const imgRatio = mapImg.naturalWidth / mapImg.naturalHeight;
    const viewRatio = w / Math.max(1, h);
    if (viewRatio > imgRatio) {
      mapW = w;
      mapH = w / imgRatio;
      mapX = 0;
      mapY = (h - mapH) * 0.52;
    } else {
      mapH = h;
      mapW = h * imgRatio;
      mapX = (w - mapW) * 0.5;
      mapY = 0;
    }
    ctx.drawImage(mapImg, mapX, mapY, mapW, mapH);
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#8ad5f8'); sky.addColorStop(1, '#9be08e');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  }

  // Gentle drifting translucent clouds across the sunny top sky
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + nowSec * (8 + i * 2)) % (w + 220)) - 110;
    const cy = 54 + (i % 2) * 34;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 8, 28, 0, Math.PI * 2);
    ctx.arc(cx + 48, cy, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Scale factor proportional to map size so buildings match the isometric road blocks!
  const scale = Math.min(mapW / 1344, mapH / 756);

  // Pass 1: Draw all 8 Town Buildings & Build Badges sorted back-to-front by Y
  const sorted = [...plots].sort((a, b) => a.y - b.y);
  const hitZones = [];

  for (const plot of sorted) {
    const px = mapX + plot.x * mapW;
    const py = mapY + plot.y * mapH;
    const isHover = hoverSlotId === plot.slotId;

    if (plot.built) {
      const isCurrent = plot.built.slug === currentWorldSlug;
      drawBuiltPlotBuilding(ctx, px, py, scale, plot, isCurrent, isHover, nowSec);
      hitZones.push({ slotId: plot.slotId, plot, x: px, y: py - 24 * scale, r: 78 * scale });
    } else {
      drawEmptyPlot(ctx, px, py, scale, plot, isHover, nowSec);
      hitZones.push({ slotId: plot.slotId, plot, x: px, y: py - 14 * scale, r: 62 * scale });
    }
  }

  // Pass 2: Draw all title pills & live player badges on top so NO building ever covers a label!
  for (const plot of sorted) {
    if (!plot.built) continue;
    const px = mapX + plot.x * mapW;
    const py = mapY + plot.y * mapH;
    const isHover = hoverSlotId === plot.slotId;
    const isCurrent = plot.built.slug === currentWorldSlug;
    const visitors = onlinePlayers.filter(p => p.worldSlug === plot.built.slug);
    drawBuiltPlotLabels(ctx, px, py, scale, plot, isCurrent, isHover, visitors, nowSec);
  }

  return hitZones;
}

function getBuildingSpriteKey(b) {
  const vt = b.venueType || b.style || 'villa';
  if (vt === 'school')   return 'map_school';
  if (vt === 'hospital') return 'map_hospital';
  if (vt === 'park')     return 'map_park';
  if (vt === 'haunted')  return 'map_haunted';
  if (b.roofTheme === 'lavender' || b.roofTheme === 'sky' || b.slug === 'manon-house') return 'map_villa_lavender';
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
    ctx.beginPath();
    ctx.ellipse(0, 6 * scale, 72 * scale, 32 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(54, 42, 34, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 10 * scale, 64 * scale, 26 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const img = getSpriteImage(getBuildingSpriteKey(b));
  const targetH = (b.venueType === 'park' || b.venueType === 'haunted' ? 144 : 136) * scale;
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
  const targetH = (b.venueType === 'park' || b.venueType === 'haunted' ? 144 : 136) * scale;

  ctx.save();
  ctx.translate(x, y + hoverLift + bob);

  const fs1 = Math.max(11, Math.round(12.5 * scale));
  const fs2 = Math.max(9.5, Math.round(10 * scale));
  const labelW = Math.max(110 * scale, (b.title.length * 7.5 + 24) * scale);
  const labelH = 33 * scale;
  const labelY = 14 * scale;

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

  // Toca Boca World-inspired blue pentagon Build-House pin with white hammer & plus badge!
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

  // Hammer icon inside blue home builder badge
  ctx.font = `${Math.round(24 * scale)}px sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🔨', 0, -2 * scale);

  // Cute "+ " mint-cyan corner bubble
  ctx.fillStyle = '#4ad8c4';
  ctx.beginPath(); ctx.arc(r * 0.85, r * 0.55, 11 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.round(15 * scale)}px Fredoka, sans-serif`;
  ctx.fillText('+', r * 0.85, r * 0.56);

  // Clean white speech pill above: "Build Here!"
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
