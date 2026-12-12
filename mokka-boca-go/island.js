// Interactive visual Mokka Island Map (Toca Boca / Animal Crossing style)
// Shows all family houses on one shared cloud island, empty buildable plots,
// animated ocean waves, lighthouse, sailboat, and live online player badges!

import { ROOF_THEME_BY_ID } from './world.js?v=9';

const INK = '#6b4e42';

export function renderIslandMap(ctx, w, h, nowSec, plots, onlinePlayers, currentWorldSlug, hoverSlotId = null) {
  ctx.clearRect(0, 0, w, h);

  // 1. Sparkling turquoise ocean gradient
  const sea = ctx.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, '#5ec6e8');
  sea.addColorStop(0.55, '#6cd5e8');
  sea.addColorStop(1, '#58bcd9');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, w, h);

  // Gentle animated ocean wave sparkles
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const wx = ((i * 173 + nowSec * 14 * (i % 2 === 0 ? 1 : -0.7)) % (w + 120)) - 60;
    const wy = 40 + ((i * 89) % (h - 80));
    ctx.beginPath();
    ctx.moveTo(wx - 16, wy);
    ctx.quadraticCurveTo(wx, wy - 5, wx + 16, wy);
    ctx.stroke();
  }

  // Cute tiny pastel sailboat gliding near bottom-left cove
  const boatX = w * 0.11 + Math.sin(nowSec * 0.45) * 24;
  const boatY = h * 0.80 + Math.cos(nowSec * 1.4) * 3;
  drawSailboat(ctx, boatX, boatY);

  // 2. Mokka Island Landmass (layered turquoise shallow reef -> warm sand -> lush grass!)
  const cx = w * 0.51;
  const cy = h * 0.54;
  const rx = w * 0.41;
  const ry = h * 0.36;

  // Shallow water glow halo
  ctx.fillStyle = 'rgba(175, 245, 248, 0.42)';
  drawIslandBlob(ctx, cx, cy + 4, rx * 1.07, ry * 1.09);
  ctx.fill();

  // Golden sandy beach ring
  ctx.fillStyle = '#fae3b4';
  drawIslandBlob(ctx, cx, cy + 5, rx * 1.01, ry * 1.02);
  ctx.fill();

  // Soft 3D island cliff rim
  ctx.fillStyle = '#6ec274';
  drawIslandBlob(ctx, cx, cy + 10, rx * 0.94, ry * 0.92);
  ctx.fill();

  // Sunlit main meadow lawn
  const lawn = ctx.createRadialGradient(cx - rx * 0.15, cy - ry * 0.2, 20, cx, cy, rx);
  lawn.addColorStop(0, '#a6e88e');
  lawn.addColorStop(1, '#7fd67a');
  ctx.fillStyle = lawn;
  drawIslandBlob(ctx, cx, cy, rx * 0.94, ry * 0.91);
  ctx.fill();

  // Upper terraced hill behind Manon's Villa
  ctx.fillStyle = '#92e082';
  ctx.beginPath();
  ctx.ellipse(cx, cy - ry * 0.38, rx * 0.54, ry * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Winding cream sandstone footpaths connecting all 8 island plots!
  ctx.save();
  ctx.strokeStyle = '#f5e4c3';
  ctx.lineWidth = Math.max(11, w * 0.015);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.22, h * 0.42);
  ctx.quadraticCurveTo(w * 0.32, h * 0.34, w * 0.43, h * 0.32);
  ctx.quadraticCurveTo(w * 0.54, h * 0.29, w * 0.65, h * 0.33);
  ctx.quadraticCurveTo(w * 0.74, h * 0.38, w * 0.80, h * 0.48);
  ctx.moveTo(w * 0.43, h * 0.32);
  ctx.quadraticCurveTo(w * 0.50, h * 0.44, w * 0.56, h * 0.57);
  ctx.quadraticCurveTo(w * 0.66, h * 0.65, w * 0.75, h * 0.73);
  ctx.moveTo(w * 0.25, h * 0.71);
  ctx.quadraticCurveTo(w * 0.36, h * 0.73, w * 0.47, h * 0.75);
  ctx.quadraticCurveTo(w * 0.52, h * 0.66, w * 0.56, h * 0.57);
  ctx.stroke();
  ctx.restore();

  // Scenic island trees, flowers & striped lighthouse!
  const treeCoords = [
    [0.16, 0.38, '#5bbf6e'], [0.18, 0.58, '#66c978'], [0.37, 0.27, '#ff9ec4'],
    [0.64, 0.28, '#5bbf6e'], [0.85, 0.38, '#66c978'], [0.42, 0.56, '#ffd166'],
    [0.65, 0.58, '#5bbf6e'], [0.22, 0.76, '#66c978'], [0.86, 0.62, '#ff9ec4'],
  ];
  for (const [tx, ty, col] of treeCoords) {
    drawMiniTree(ctx, w * tx, h * ty, col, nowSec);
  }
  drawLighthouse(ctx, w * 0.87, h * 0.52, nowSec);

  // 3. Draw all 6 Island Plots (Built Villas + Empty Buildable Clearings!)
  const hitZones = [];
  for (const plot of plots) {
    const px = w * plot.x;
    const py = h * plot.y;
    const isHover = hoverSlotId === plot.slotId;

    if (plot.built) {
      const isCurrent = plot.built.slug === currentWorldSlug;
      const visitors = onlinePlayers.filter(p => p.worldSlug === plot.built.slug);
      drawBuiltPlot(ctx, px, py, plot, isCurrent, isHover, visitors, nowSec);
      hitZones.push({ slotId: plot.slotId, plot, x: px, y: py, r: 64 });
    } else {
      drawEmptyPlot(ctx, px, py, plot, isHover, nowSec);
      hitZones.push({ slotId: plot.slotId, plot, x: px, y: py, r: 54 });
    }
  }

  return hitZones;
}

function drawIslandBlob(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  const pts = 48;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wobble = 1 + 0.055 * Math.sin(a * 3 + 0.6) + 0.035 * Math.cos(a * 5 - 0.4);
    const x = cx + Math.cos(a) * rx * wobble;
    const y = cy + Math.sin(a) * ry * wobble;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawSailboat(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 12, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff85b3'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-20, 4); ctx.lineTo(20, 4); ctx.lineTo(13, 13); ctx.lineTo(-13, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff9ee';
  ctx.beginPath(); ctx.moveTo(-2, 2); ctx.lineTo(-2, -26); ctx.lineTo(17, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(-5, 2); ctx.lineTo(-5, -20); ctx.lineTo(-17, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawMiniTree(ctx, x, y, col, nowSec) {
  const sway = Math.sin(nowSec * 1.6 + x * 0.02) * 1.5;
  ctx.save();
  ctx.fillStyle = 'rgba(42, 74, 48, 0.16)';
  ctx.beginPath(); ctx.ellipse(x, y + 6, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a87656';
  roundRect(ctx, x - 3.5, y - 10, 7, 16, 3); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x + sway, y - 18, 13, 0, Math.PI * 2);
  ctx.arc(x - 8 + sway, y - 13, 9, 0, Math.PI * 2);
  ctx.arc(x + 8 + sway, y - 13, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLighthouse(ctx, x, y, nowSec) {
  ctx.save();
  ctx.translate(x, y);
  // Warm rotating light beam
  const beamA = 0.25 + 0.15 * Math.sin(nowSec * 2.2);
  ctx.fillStyle = `rgba(255, 240, 150, ${beamA})`;
  ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(70, -68); ctx.lineTo(70, -28); ctx.closePath(); ctx.fill();

  ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.fillStyle = '#fff9ee';
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-8, -44); ctx.lineTo(8, -44); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff7a6b';
  ctx.fillRect(-10, -26, 20, 11);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -49, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff7a6b';
  ctx.beginPath(); ctx.moveTo(-10, -54); ctx.lineTo(0, -65); ctx.lineTo(10, -54); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawBuiltPlot(ctx, x, y, plot, isCurrent, isHover, visitors, nowSec) {
  const b = plot.built;
  const roof = ROOF_THEME_BY_ID[b.roofTheme] || ROOF_THEME_BY_ID.coral;
  const lift = isHover ? -5 : 0;

  ctx.save();
  ctx.translate(x, y + lift);

  // Active house pulsing golden ring
  if (isCurrent || isHover) {
    const pulse = 0.72 + 0.28 * Math.sin(nowSec * 5);
    ctx.strokeStyle = isCurrent ? `rgba(255, 209, 102, ${pulse})` : 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 8, 56, 24, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Soft ground shadow
  ctx.fillStyle = 'rgba(42, 68, 46, 0.22)';
  ctx.beginPath(); ctx.ellipse(4, 12, 46, 17, 0, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = INK; ctx.lineWidth = 1.8;

  // Venue-distinct Mini 3/4 Building Art on Mokka Island!
  const vtype = b.venueType || b.style || 'villa';
  if (vtype === 'park') {
    // Rotating pastel miniature Ferris Wheel!
    ctx.strokeStyle = '#ff7eb6'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, -34, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(0, -34); ctx.lineTo(16, 10); ctx.stroke();
    const cols = ['#ff7eb6', '#ffd166', '#7ce2c3', '#6ec6ff', '#b392ff', '#ff9a76'];
    for (let i = 0; i < 6; i++) {
      const a = nowSec * 0.9 + (i / 6) * Math.PI * 2;
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.arc(Math.cos(a) * 24, -34 + Math.sin(a) * 24, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else {
    // Extruded right side wall
    ctx.fillStyle = vtype === 'haunted' ? '#51416b' : '#ebd7bf';
    ctx.beginPath(); ctx.moveTo(32, -26); ctx.lineTo(46, -18); ctx.lineTo(46, 8); ctx.lineTo(32, 12); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Front wall
    ctx.fillStyle = vtype === 'haunted' ? '#3d3054' : (vtype === 'hospital' ? '#f5fbff' : '#fff9ee');
    roundRect(ctx, -34, -28, 68, 40, 6); ctx.fill(); ctx.stroke();

    // Door & glowing windows
    ctx.fillStyle = vtype === 'hospital' ? '#64a6e6' : roof.main;
    roundRect(ctx, -8, -10, 16, 22, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = vtype === 'haunted' ? '#c78cff' : '#ffe99e';
    roundRect(ctx, -26, -20, 12, 13, 3); ctx.fill(); ctx.stroke();
    roundRect(ctx, 14, -20, 12, 13, 3);  ctx.fill(); ctx.stroke();

    if (vtype === 'hospital') {
      ctx.fillStyle = '#64a6e6'; roundRect(ctx, -38, -42, 76, 16, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -44, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff5e6c'; ctx.fillRect(-6, -46, 12, 4); ctx.fillRect(-2, -50, 4, 12);
    } else if (vtype === 'school') {
      ctx.fillStyle = roof.main;
      ctx.beginPath(); ctx.moveTo(-40, -25); ctx.lineTo(0, -56); ctx.lineTo(40, -25); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff9ee'; roundRect(ctx, -11, -68, 22, 20, 4); ctx.fill(); ctx.stroke();
      ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🕒', 0, -54);
    } else if (vtype === 'haunted') {
      ctx.fillStyle = '#5e4394';
      ctx.beginPath(); ctx.moveTo(-40, -25); ctx.lineTo(-24, -64); ctx.lineTo(-8, -25); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -25); ctx.lineTo(24, -64); ctx.lineTo(40, -25); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-18, -25); ctx.lineTo(0, -54); ctx.lineTo(18, -25); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👻', 0, -34);
    } else {
      ctx.fillStyle = roof.shade;
      ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(48, -22); ctx.lineTo(36, -26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = roof.main;
      ctx.beginPath(); ctx.moveTo(-42, -25); ctx.lineTo(0, -62); ctx.lineTo(42, -25); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff9ee'; ctx.beginPath(); ctx.arc(0, -39, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // Name & stats pill underneath house
  const labelW = Math.max(108, b.title.length * 7.8 + 26);
  ctx.fillStyle = isCurrent ? '#fff4cc' : 'rgba(255, 250, 240, 0.95)';
  ctx.strokeStyle = isCurrent ? '#eab330' : 'rgba(107, 78, 66, 0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, -labelW / 2, 18, labelW, 34, 14); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#2a2438';
  ctx.font = '700 12.5px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b.title, 0, 30);
  ctx.fillStyle = '#756887';
  ctx.font = '600 10.5px Fredoka, sans-serif';
  ctx.fillText(`⭐ ${b.stars} · ${b.chars} friends`, 0, 44);

  // Live online player pills floating above the roof!
  if (visitors.length > 0) {
    const bob = Math.sin(nowSec * 4) * 3;
    visitors.slice(0, 3).forEach((v, idx) => {
      const vx = (idx - (Math.min(visitors.length, 3) - 1) / 2) * 64;
      const vy = -76 + bob;
      ctx.fillStyle = v.color || '#ff7eb6';
      roundRect(ctx, vx - 30, vy - 12, 60, 22, 11); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '700 11px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`● ${v.player.slice(0, 7)}`, vx, vy - 1);
    });
  }

  ctx.restore();
}

function drawEmptyPlot(ctx, x, y, plot, isHover, nowSec) {
  const pulse = 1 + (isHover ? 0.06 : 0.025 * Math.sin(nowSec * 3.5 + x));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);

  // Grassy clearing with dashed golden plot outline
  ctx.fillStyle = 'rgba(255, 250, 232, 0.55)';
  ctx.strokeStyle = isHover ? '#ff85b3' : 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.ellipse(0, 2, 48, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.setLineDash([]);

  // Cute wooden signpost
  ctx.fillStyle = '#ba8556';
  roundRect(ctx, -3, -24, 6, 26, 3); ctx.fill();
  ctx.fillStyle = '#fff9ee'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  roundRect(ctx, -48, -42, 96, 26, 13); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#2a2438';
  ctx.font = '700 12px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('＋ Build House', 0, -29);

  ctx.fillStyle = 'rgba(42, 58, 42, 0.72)';
  ctx.font = '600 10.5px Fredoka, sans-serif';
  ctx.fillText(plot.zone, 0, 32);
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
