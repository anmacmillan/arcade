// Main entry point (v2):
// Pinch-to-zoom, mouse-wheel zoom, 1-finger pan, room camera glide,
// Toca Boca drag/feed/tap interactions, Sims Inspector, Character Studio,
// House Builder, and Firebase Cloud World persistence.

import {
  WORLD_W, WORLD_H, CAMERA_VIEWS,
  STATIONS, PROP_CATALOG, WALL_THEMES, ROOF_THEMES,
  getFloorForY, getFloorY, getBuildingAt, clampXForFloor, getSkyPalette
} from './world.js';
import {
  TRAITS, SKIN_TONES, HAIR_COLORS, OUTFIT_COLORS, HAIR_STYLES, HATS,
  createDefaultState, makeCharacter, makeProp,
  serializeWorld, hydrateWorld,
  stepSimulation, commandToStation, commandChat, clearCurrentAction,
  givePropToCharacter, toggleStationByTap, getMoodInfo, getTownHappiness,
  postTicker, spawnParticle
} from './sim.js';
import {
  renderWorld, computeCameraTransform, screenToWorld, drawCharacterPortrait
} from './renderer.js';
import { loadRoomAssets } from './assets.js';
import {
  slugifyWorld, getActiveWorldSlug, setActiveWorldSlug,
  loadLocalWorld, saveLocalWorld, loadCloudWorld, saveCloudWorld, listCloudWorlds
} from './cloud.js';
import { sound } from './audio.js';

// --- DOM refs ---
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const btnSky = document.getElementById('btnSky');
const skyIcon = document.getElementById('skyIcon');
const clockLabel = document.getElementById('clockLabel');
const btnWill = document.getElementById('btnWill');
const willLabel = document.getElementById('willLabel');
const btnSound = document.getElementById('btnSound');
const btnStudio = document.getElementById('btnStudio');
const btnToybox = document.getElementById('btnToybox');
const btnWorlds = document.getElementById('btnWorlds');
const worldLabel = document.getElementById('worldLabel');
const syncDot = document.getElementById('syncDot');
const cloudTag = document.getElementById('cloudTag');
const starsCount = document.getElementById('starsCount');
const happyPct = document.getElementById('happyPct');

const tickerEl = document.getElementById('ticker');
const tickerEmoji = document.getElementById('tickerEmoji');
const tickerText = document.getElementById('tickerText');

const camDock = document.getElementById('camDock');
const camRooms = document.getElementById('camRooms');
const btnZoomOut = document.getElementById('btnZoomOut');
const btnZoomFit = document.getElementById('btnZoomFit');
const btnZoomIn = document.getElementById('btnZoomIn');

const inspector = document.getElementById('inspector');
const inspBadge = document.getElementById('inspBadge');
const inspName = document.getElementById('inspName');
const inspTrait = document.getElementById('inspTrait');
const inspMood = document.getElementById('inspMood');
const inspActivity = document.getElementById('inspActivity');
const inspNeeds = document.getElementById('inspNeeds');
const inspActions = document.getElementById('inspActions');
const btnEditSelected = document.getElementById('btnEditSelected');
const btnCloseInsp = document.getElementById('btnCloseInsp');

const toyboxDrawer = document.getElementById('toyboxDrawer');
const toyGrid = document.getElementById('toyGrid');
const decorPanel = document.getElementById('decorPanel');
const tabToys = document.getElementById('tabToys');
const tabDecor = document.getElementById('tabDecor');
const btnTidyProps = document.getElementById('btnTidyProps');
const btnCloseToybox = document.getElementById('btnCloseToybox');

const studioModal = document.getElementById('studioModal');
const studioTabs = document.getElementById('studioTabs');
const studioPreview = document.getElementById('studioPreview');
const studioPreviewCtx = studioPreview.getContext('2d');
const studioName = document.getElementById('studioName');
const studioControls = document.getElementById('studioControls');
const btnAddChar = document.getElementById('btnAddChar');
const btnRandomLook = document.getElementById('btnRandomLook');
const btnRemoveChar = document.getElementById('btnRemoveChar');
const btnCloseStudio = document.getElementById('btnCloseStudio');

const worldsModal = document.getElementById('worldsModal');
const newWorldInput = document.getElementById('newWorldInput');
const btnCreateWorld = document.getElementById('btnCreateWorld');
const worldsList = document.getElementById('worldsList');
const syncStatusText = document.getElementById('syncStatusText');
const btnSaveNow = document.getElementById('btnSaveNow');
const btnCloseWorlds = document.getElementById('btnCloseWorlds');

// --- State & Camera ---
const initialSlug = getActiveWorldSlug();
const cachedLocal = loadLocalWorld(initialSlug);
let state = cachedLocal
  ? hydrateWorld(cachedLocal, initialSlug, cachedLocal.worldTitle || formatSlugTitle(initialSlug))
  : createDefaultState(initialSlug, formatSlugTitle(initialSlug));

let viewW = window.innerWidth;
let viewH = window.innerHeight;

// Smooth camera with target lerp for cinematic room focus + pinch/wheel zoom!
const MIN_ZOOM = 0.92;
const MAX_ZOOM = 2.8;
const camera = { cx: WORLD_W / 2, cy: 500, zoom: 1.0 };
const camTarget = { cx: WORLD_W / 2, cy: 500, zoom: 1.0 };
let activeRoomView = 'town';
let viewport = computeCameraTransform(viewW, viewH, camera);

let lastTickerSeq = -1;
let studioCharId = state.characters[0]?.id || null;

// Multi-pointer tracking (supports 2-finger pinch-to-zoom AND 1-finger pan/drag!)
const activePointers = new Map();
let pinchStart = null; // { dist, zoom, cx, cy }
let drag = null;       // { pointerId, type:'char'|'prop'|'pan', id?, startX, startY, startSx, startSy, moved, offsetX, offsetY }

// Cloud sync debounce
let saveTimer = null;
let syncState = 'idle';

function formatSlugTitle(slug) {
  if (slug === 'margot-house') return "Margot's Town";
  return slug.split('-').map(w => w ? w[0].toUpperCase() + w.slice(1) : '').join(' ');
}

function clampCamera(cam) {
  cam.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.zoom));
  const marginX = Math.max(180, 960 / cam.zoom);
  const marginY = Math.max(160, 420 / cam.zoom);
  cam.cx = Math.max(marginX - 180, Math.min(WORLD_W - marginX + 180, cam.cx));
  cam.cy = Math.max(marginY - 40, Math.min(WORLD_H - marginY + 90, cam.cy));
}

function focusCameraView(viewId) {
  const v = CAMERA_VIEWS.find(x => x.id === viewId) || CAMERA_VIEWS[0];
  camTarget.cx = v.cx;
  camTarget.cy = v.cy;
  camTarget.zoom = v.zoom;
  clampCamera(camTarget);
  activeRoomView = v.id;
  updateCamButtons();
}

function updateCamButtons() {
  camRooms.querySelectorAll('.cam-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.view === activeRoomView);
  });
}

function updateCamDockVisibility() {
  const hide = !inspector.classList.contains('hidden') || !toyboxDrawer.classList.contains('hidden');
  camDock.classList.toggle('hidden', hide);
}

function setSyncBadge(mode, msg = '') {
  syncState = mode;
  syncDot.className = 'brand-dot ' + mode;
  cloudTag.textContent = mode === 'saving' ? '⏳' : (mode === 'offline' ? '📱' : '☁️');
  if (msg) syncStatusText.textContent = msg;
}

function markDirtyAndScheduleSave(immediate = false) {
  const snap = serializeWorld(state);
  saveLocalWorld(state.worldSlug, snap);
  if (saveTimer) clearTimeout(saveTimer);
  setSyncBadge('saving', 'Saving to cloud…');
  saveTimer = setTimeout(() => flushCloudSave(), immediate ? 120 : 2200);
}

async function flushCloudSave() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  const snap = serializeWorld(state);
  try {
    await saveCloudWorld(state.worldSlug, snap);
    const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setSyncBadge('saved', `Saved to cloud at ${t}`);
  } catch {
    setSyncBadge('offline', 'Saved on this device (offline)');
  }
}

async function initCloudSync() {
  worldLabel.textContent = state.worldTitle;
  setSyncBadge('saving', 'Checking cloud world…');
  try {
    const cloudData = await loadCloudWorld(state.worldSlug);
    if (cloudData) {
      const localTs = cachedLocal?.updatedAt || 0;
      const cloudTs = cloudData.updatedAt || 0;
      if (cloudTs >= localTs) {
        state = hydrateWorld(cloudData, state.worldSlug, cloudData.worldTitle || state.worldTitle);
        worldLabel.textContent = state.worldTitle;
        renderDecorPanel();
        postTicker(state, '☁️', `Loaded ${state.worldTitle} from the cloud!`);
      }
      setSyncBadge('saved', 'Synced with cloud');
    } else {
      await flushCloudSave();
    }
  } catch {
    setSyncBadge('offline', 'Offline mode — saved on this device');
  }
}

setInterval(() => {
  if (state.speed > 0 && syncState !== 'saving') flushCloudSave();
}, 30000);

// --- Canvas Sizing ---
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  viewport = computeCameraTransform(viewW, viewH, camera);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- Mouse Wheel / Trackpad Zoom ---
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;
  const before = screenToWorld(sx, sy, viewport);

  const factor = Math.exp(-e.deltaY * 0.0022);
  camTarget.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, camTarget.zoom * factor));
  // Zoom towards pointer!
  const nextVp = computeCameraTransform(viewW, viewH, { ...camTarget, cx: camera.cx, cy: camera.cy });
  const after = screenToWorld(sx, sy, nextVp);
  camTarget.cx += (before.x - after.x);
  camTarget.cy += (before.y - after.y);
  clampCamera(camTarget);
  activeRoomView = camTarget.zoom < 1.12 ? 'town' : '';
  updateCamButtons();
}, { passive: false });

// --- Pointer / Multi-Touch Interaction (Pinch Zoom + Pan + Drag + Tap) ---
canvas.addEventListener('pointerdown', (e) => {
  sound.ensure();
  canvas.setPointerCapture(e.pointerId);
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;
  activePointers.set(e.pointerId, { sx, sy });

  // 2 fingers -> begin pinch-to-zoom!
  if (activePointers.size === 2) {
    if (drag && drag.type === 'char') {
      const c = state.characters.find(x => x.id === drag.id);
      if (c && c.state === 'dangling') { c.state = 'idle'; c.dangleAngle = 0; }
    }
    if (drag && drag.type === 'prop') {
      const p = state.props.find(x => x.id === drag.id);
      if (p) p.isDragged = false;
    }
    drag = null;
    const pts = [...activePointers.values()];
    const dist = Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy);
    pinchStart = {
      dist: Math.max(20, dist),
      zoom: camTarget.zoom,
      cx: camTarget.cx,
      cy: camTarget.cy,
      midX: (pts[0].sx + pts[1].sx) / 2,
      midY: (pts[0].sy + pts[1].sy) / 2,
    };
    return;
  }

  const pt = screenToWorld(sx, sy, viewport);

  // 1. Grab portable prop
  for (let i = state.props.length - 1; i >= 0; i--) {
    const p = state.props[i];
    if (Math.hypot(pt.x - p.x, pt.y - (p.y - 4)) < 28) {
      if (p.heldBy) {
        const holder = state.characters.find(c => c.id === p.heldBy);
        if (holder && holder.heldPropId === p.id) holder.heldPropId = null;
        p.heldBy = null;
      }
      p.isDragged = true; p.vy = 0;
      drag = { pointerId: e.pointerId, type: 'prop', id: p.id, startX: pt.x, startY: pt.y, startSx: sx, startSy: sy, moved: false, offsetX: p.x - pt.x, offsetY: p.y - pt.y };
      canvas.classList.add('dragging');
      sound.pickup();
      return;
    }
  }

  // 2. Grab or tap character / Mochi
  for (let i = state.characters.length - 1; i >= 0; i--) {
    const c = state.characters[i];
    const hitY = c.isPet ? c.y - 20 : c.y - 44;
    const hitR = c.isPet ? 34 : 44;
    if (Math.hypot(pt.x - c.x, pt.y - hitY) < hitR) {
      drag = { pointerId: e.pointerId, type: 'char', id: c.id, startX: pt.x, startY: pt.y, startSx: sx, startSy: sy, moved: false, offsetX: c.x - pt.x, offsetY: c.y - pt.y };
      return;
    }
  }

  // 3. Otherwise start a pan/tap gesture on the world (tap activates stations, drag pans camera!)
  drag = {
    pointerId: e.pointerId,
    type: 'pan',
    startX: pt.x,
    startY: pt.y,
    startSx: sx,
    startSy: sy,
    camStartCx: camTarget.cx,
    camStartCy: camTarget.cy,
    moved: false,
  };
});

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;
  if (activePointers.has(e.pointerId)) activePointers.set(e.pointerId, { sx, sy });

  // Pinch-to-zoom handling
  if (activePointers.size === 2 && pinchStart) {
    const pts = [...activePointers.values()];
    const dist = Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy);
    const midX = (pts[0].sx + pts[1].sx) / 2;
    const midY = (pts[0].sy + pts[1].sy) / 2;
    camTarget.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, pinchStart.zoom * (dist / pinchStart.dist)));
    camTarget.cx = pinchStart.cx - (midX - pinchStart.midX) / viewport.scale;
    camTarget.cy = pinchStart.cy - (midY - pinchStart.midY) / viewport.scale;
    clampCamera(camTarget);
    activeRoomView = '';
    updateCamButtons();
    return;
  }

  if (!drag || drag.pointerId !== e.pointerId) return;
  const pt = screenToWorld(sx, sy, viewport);

  if (!drag.moved && Math.hypot(sx - drag.startSx, sy - drag.startSy) > 9) {
    drag.moved = true;
    canvas.classList.add('dragging');
    if (drag.type === 'char') {
      const c = state.characters.find(x => x.id === drag.id);
      if (c) {
        clearCurrentAction(c);
        c.state = 'dangling';
        c.activityText = 'Wheee! Flying!';
        sound.pickup();
      }
    }
  }
  if (!drag.moved) return;

  if (drag.type === 'pan') {
    camTarget.cx = drag.camStartCx - (sx - drag.startSx) / viewport.scale;
    camTarget.cy = drag.camStartCy - (sy - drag.startSy) / viewport.scale;
    clampCamera(camTarget);
    activeRoomView = '';
    updateCamButtons();
  } else if (drag.type === 'char') {
    const c = state.characters.find(x => x.id === drag.id);
    if (c) {
      const nextX = pt.x + drag.offsetX;
      c.vx = (nextX - c.x) * 30;
      c.x = nextX;
      c.y = pt.y + drag.offsetY;
    }
  } else if (drag.type === 'prop') {
    const p = state.props.find(x => x.id === drag.id);
    if (p) { p.x = pt.x + drag.offsetX; p.y = pt.y + drag.offsetY; }
  }
});

function endPointer(e) {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) pinchStart = null;
  if (!drag || drag.pointerId !== e.pointerId) return;

  const d = drag;
  drag = null;
  canvas.classList.remove('dragging');

  if (d.type === 'pan') {
    if (!d.moved) {
      // Clean tap on empty world -> check interactive stations!
      for (const st of STATIONS) {
        if (!st.tappable) continue;
        const inX = Math.abs(d.startX - st.x) < st.w * 0.56;
        const inY = d.startY <= st.y + 10 && d.startY >= st.y - st.h - 12;
        if (inX && inY) {
          toggleStationByTap(state, st);
          markDirtyAndScheduleSave();
          return;
        }
      }
      // Deselect inspector / drawer on open tap
      state.selectedId = null;
      updateInspectorUI();
      toyboxDrawer.classList.add('hidden');
      updateCamDockVisibility();
    }
    return;
  }

  if (d.type === 'char') {
    const c = state.characters.find(x => x.id === d.id);
    if (!c) return;
    if (!d.moved) {
      state.selectedId = c.id;
      toyboxDrawer.classList.add('hidden');
      if (c.isPet) sound.meow(); else sound.pop();
      updateInspectorUI();
      return;
    }
    c.state = 'idle'; c.dangleAngle = 0;
    const dropFloor = getFloorForY(c.y - 24);
    c.floor = dropFloor;
    c.x = clampXForFloor(c.x, dropFloor, getBuildingAt(c.x));
    c.y = getFloorY(dropFloor);
    sound.drop();

    let bestSt = null, bestDist = 78;
    for (const st of STATIONS) {
      if (!st.action || st.capacity === 0 || st.floor !== dropFloor) continue;
      if (st.petOnly && !c.isPet) continue;
      if (c.isPet && !st.petFriendly) continue;
      const dist = Math.abs(st.x - c.x);
      if (dist < bestDist) { bestDist = dist; bestSt = st; }
    }
    if (bestSt) commandToStation(state, c, bestSt.id, true);
    else {
      const friend = state.characters.find(o => o.id !== c.id && o.floor === dropFloor && Math.abs(o.x - c.x) < 68 && o.state !== 'dangling');
      if (friend) commandChat(state, c, friend);
      else { c.activityText = 'Landed softly!'; c.thinkCooldown = 2.0; }
    }
    markDirtyAndScheduleSave();
  } else if (d.type === 'prop') {
    const p = state.props.find(x => x.id === d.id);
    if (!p) return;
    p.isDragged = false;
    p.floor = getFloorForY(p.y);
    p.x = clampXForFloor(p.x, p.floor, getBuildingAt(p.x));

    const target = state.characters.find(c => {
      const cy = c.isPet ? c.y - 20 : c.y - 44;
      return Math.hypot(p.x - c.x, p.y - cy) < 54;
    });
    if (target) givePropToCharacter(state, p, target);
    else sound.drop();
    markDirtyAndScheduleSave();
  }
}

canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

// --- Camera Zoom & Room Quick-Focus Dock ---
function buildCamRooms() {
  camRooms.innerHTML = '';
  for (const v of CAMERA_VIEWS) {
    const b = document.createElement('button');
    b.className = 'cam-btn' + (v.id === activeRoomView ? ' active' : '');
    b.dataset.view = v.id;
    b.textContent = `${v.emoji} ${v.label}`;
    b.onclick = () => {
      sound.ensure(); sound.pop();
      focusCameraView(v.id);
    };
    camRooms.appendChild(b);
  }
}

btnZoomIn.addEventListener('click', () => {
  sound.pop();
  camTarget.zoom = Math.min(MAX_ZOOM, camTarget.zoom * 1.32);
  clampCamera(camTarget);
  activeRoomView = ''; updateCamButtons();
});
btnZoomOut.addEventListener('click', () => {
  sound.pop();
  camTarget.zoom = Math.max(MIN_ZOOM, camTarget.zoom / 1.32);
  clampCamera(camTarget);
  activeRoomView = camTarget.zoom < 1.1 ? 'town' : ''; updateCamButtons();
});
btnZoomFit.addEventListener('click', () => {
  sound.pop();
  focusCameraView('town');
});

// --- Top HUD Controls ---
btnSky.addEventListener('click', () => {
  sound.ensure(); sound.switchClick(true);
  const h = state.timeHours;
  if (h >= 6 && h < 12) state.timeHours = 14.5;
  else if (h >= 12 && h < 17.5) state.timeHours = 18.6;
  else if (h >= 17.5 && h < 20.5) state.timeHours = 22.0;
  else state.timeHours = 8.5;
  postTicker(state, getSkyPalette(state.timeHours).icon, `Time shifted to ${getSkyPalette(state.timeHours).label}!`);
  markDirtyAndScheduleSave();
});

document.querySelectorAll('.speed-group .seg').forEach(btn => {
  btn.addEventListener('click', () => {
    sound.ensure(); sound.switchClick(true);
    state.speed = Number(btn.dataset.speed);
    document.querySelectorAll('.speed-group .seg').forEach(b => b.classList.toggle('active', b === btn));
    if (state.speed === 0) postTicker(state, '⏸️', 'Paused — pure Toca dollhouse mode! Drag anyone around.');
    else if (state.speed === 2) postTicker(state, '⚡', '2× Fast Mode — watch Mokka Town buzz!');
    else postTicker(state, '▶️', 'Normal cosy speed.');
  });
});

btnWill.addEventListener('click', () => {
  sound.ensure();
  state.freeWill = !state.freeWill;
  btnWill.classList.toggle('active', state.freeWill);
  willLabel.textContent = state.freeWill ? 'Alive' : 'Static';
  sound.switchClick(state.freeWill);
  postTicker(state, state.freeWill ? '✨' : '🧸',
    state.freeWill ? 'Free Will ON — residents think, stroll & visit Mokka Café!' : 'Static mode — everyone stays right where you put them.');
});

btnSound.addEventListener('click', () => {
  sound.ensure();
  const nextMuted = !sound.muted;
  sound.setMuted(nextMuted);
  btnSound.textContent = nextMuted ? '🔇' : '🔊';
});

btnToybox.addEventListener('click', () => {
  sound.ensure(); sound.pop();
  state.selectedId = null;
  updateInspectorUI();
  toyboxDrawer.classList.toggle('hidden');
  updateCamDockVisibility();
});
btnCloseToybox.addEventListener('click', () => {
  toyboxDrawer.classList.add('hidden');
  updateCamDockVisibility();
});

btnTidyProps.addEventListener('click', () => {
  sound.sparkle();
  state.props = state.props.slice(0, 8);
  postTicker(state, '🧹', 'Tidied up the extra clutter!');
  markDirtyAndScheduleSave();
});

document.querySelectorAll('.drawer-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    sound.pop();
    const which = tab.dataset.dtab;
    document.querySelectorAll('.drawer-tab').forEach(t => t.classList.toggle('active', t === tab));
    tabToys.classList.toggle('hidden', which !== 'toys');
    tabDecor.classList.toggle('hidden', which !== 'decor');
  });
});

// --- Toybox Grid ---
function renderToybox() {
  toyGrid.innerHTML = '';
  for (const item of PROP_CATALOG) {
    const btn = document.createElement('button');
    btn.className = 'toy-card';
    btn.innerHTML = `<span class="em">${item.emoji}</span><span>${item.name}</span>`;
    btn.addEventListener('click', () => {
      sound.ensure(); sound.pop();
      if (state.props.length >= 30) state.props.shift();
      // Drop item right near current camera centre so zoomed-in play feels instant!
      const dropFloor = camera.cy < 475 ? 1 : 0;
      const dropX = clampXForFloor(camera.cx + (Math.random() - 0.5) * 90, dropFloor);
      const p = makeProp(item.kind, dropX, getFloorY(dropFloor) - 58, dropFloor);
      state.props.push(p);
      spawnParticle(state, p.x, p.y, 'sparkle', item.color);
      postTicker(state, item.emoji, `Dropped ${item.name} — drag it onto anyone or any table!`);
      markDirtyAndScheduleSave();
    });
    toyGrid.appendChild(btn);
  }
}

// --- Room & Roof Paint Panel ---
function renderDecorPanel() {
  decorPanel.innerHTML = '';

  const roofRow = document.createElement('div');
  roofRow.className = 'decor-row';
  roofRow.innerHTML = `<label>🏡 Villa Roof Colour</label><div class="swatches"></div>`;
  const roofSw = roofRow.querySelector('.swatches');
  for (const r of ROOF_THEMES) {
    const s = document.createElement('button');
    s.className = 'swatch' + (state.worldFlags.roofTheme === r.id ? ' active' : '');
    s.style.background = r.main; s.title = r.name;
    s.onclick = () => {
      state.worldFlags.roofTheme = r.id;
      sound.sparkle(); renderDecorPanel();
      postTicker(state, '🏡', `Painted the roof ${r.name}!`);
      markDirtyAndScheduleSave();
    };
    roofSw.appendChild(s);
  }
  decorPanel.appendChild(roofRow);

  const paintableRooms = [
    { id: 'bedroom', label: '🛏️ Bedroom' },
    { id: 'bath',    label: '🫧 Bath & Art' },
    { id: 'kitchen', label: '🥞 Kitchen' },
    { id: 'living',  label: '🛋️ Living Room' },
    { id: 'cafe',    label: '☕ Mokka Café' },
  ];
  for (const rm of paintableRooms) {
    const row = document.createElement('div');
    row.className = 'decor-row';
    row.innerHTML = `<label>${rm.label} Wallpaper</label><div class="swatches"></div>`;
    const sw = row.querySelector('.swatches');
    const current = state.worldFlags.roomThemes?.[rm.id];
    for (const wt of WALL_THEMES) {
      const s = document.createElement('button');
      s.className = 'swatch' + (current === wt.id ? ' active' : '');
      s.style.background = wt.wall; s.title = wt.name;
      s.onclick = () => {
        if (!state.worldFlags.roomThemes) state.worldFlags.roomThemes = {};
        state.worldFlags.roomThemes[rm.id] = wt.id;
        sound.sparkle(); renderDecorPanel();
        postTicker(state, '🎨', `Painted ${rm.label.slice(3)} ${wt.name}!`);
        markDirtyAndScheduleSave();
      };
      sw.appendChild(s);
    }
    decorPanel.appendChild(row);
  }
}

// --- Sims Inspector Dock ---
const NEED_DEFS = [
  { key: 'hunger',  icon: '🥐', label: 'Tummy' },
  { key: 'energy',  icon: '🌙', label: 'Energy' },
  { key: 'fun',     icon: '✨', label: 'Fun' },
  { key: 'hygiene', icon: '🫧', label: 'Clean' },
  { key: 'social',  icon: '💕', label: 'Hearts' },
];

function updateInspectorUI() {
  const c = state.characters.find(x => x.id === state.selectedId);
  if (!c) {
    inspector.classList.add('hidden');
    updateCamDockVisibility();
    return;
  }
  inspector.classList.remove('hidden');
  updateCamDockVisibility();

  const trait = TRAITS.find(t => t.id === c.trait);
  const mood = getMoodInfo(c);
  inspBadge.textContent = c.isPet ? '🐱' : c.name.slice(0, 1).toUpperCase();
  inspBadge.style.background = c.isPet
    ? 'linear-gradient(135deg, #ffbe76, #ff8fb1)'
    : `linear-gradient(135deg, ${c.look.outfitColor}, #ff85b3)`;
  inspName.textContent = c.name;
  inspTrait.textContent = c.isPet ? '🐾 House Cat' : `${trait?.emoji || ''} ${trait?.label || c.trait}`;
  inspMood.textContent = `${mood.emoji} ${mood.label}`;
  inspActivity.textContent = c.activityText || 'Relaxing';
  btnEditSelected.classList.toggle('hidden', c.isPet);

  inspNeeds.innerHTML = '';
  for (const nd of NEED_DEFS) {
    const val = Math.round(c.needs[nd.key]);
    const barCol = val > 62 ? '#45d19e' : (val > 34 ? '#ffd166' : '#ff7a90');
    const div = document.createElement('div');
    div.className = 'need-item';
    div.innerHTML = `
      <div class="need-label"><span>${nd.icon} ${nd.label}</span><span>${val}%</span></div>
      <div class="need-track"><div class="need-fill" style="width:${val}%;background:${barCol}"></div></div>
    `;
    inspNeeds.appendChild(div);
  }

  inspActions.innerHTML = '';
  const quickCommands = c.isPet
    ? [
        { emoji: '🐾', label: 'Cat Tower',  fn: () => commandToStation(state, c, 'catTree') },
        { emoji: '🛋️', label: 'Sofa Nap',   fn: () => commandToStation(state, c, 'sofa') },
        { emoji: '⛱️', label: 'Sky Lounge', fn: () => commandToStation(state, c, 'lounger') },
        { emoji: '🛏️', label: 'Bed Nap',    fn: () => commandToStation(state, c, 'bed') },
      ]
    : [
        { emoji: '☕', label: 'Make Latte', fn: () => commandToStation(state, c, 'espresso') },
        { emoji: '🧁', label: 'Bakery',     fn: () => commandToStation(state, c, 'bakery') },
        { emoji: '🔭', label: 'Stargaze',   fn: () => commandToStation(state, c, 'telescope') },
        { emoji: '🥞', label: 'Cook',       fn: () => commandToStation(state, c, 'stove') },
        { emoji: '📺', label: 'Watch TV',   fn: () => commandToStation(state, c, 'tv') },
        { emoji: '🫧', label: 'Bubble Bath',fn: () => commandToStation(state, c, 'bath') },
        { emoji: '🎨', label: 'Paint',      fn: () => commandToStation(state, c, 'easel') },
        { emoji: '🌿', label: 'Swing',      fn: () => commandToStation(state, c, 'swing') },
        { emoji: '🛏️', label: 'Nap',        fn: () => commandToStation(state, c, 'bed') },
        { emoji: '🎵', label: 'Dance',      fn: () => commandToStation(state, c, 'radio') },
      ];

  // Follow/Zoom onto this character button!
  quickCommands.unshift({
    emoji: '🔍',
    label: 'Zoom In',
    fn: () => {
      camTarget.cx = c.x;
      camTarget.cy = c.y - 50;
      camTarget.zoom = 2.15;
      clampCamera(camTarget);
      activeRoomView = ''; updateCamButtons();
    },
  });

  const other = state.characters.find(o => o.id !== c.id);
  if (other) {
    quickCommands.splice(1, 0, {
      emoji: other.isPet ? '🐱' : '💬',
      label: other.isPet ? `Pet ${other.name}` : `Chat ${other.name}`,
      fn: () => commandChat(state, c, other),
    });
  }

  for (const cmd of quickCommands) {
    const b = document.createElement('button');
    b.className = 'act-chip';
    b.textContent = `${cmd.emoji} ${cmd.label}`;
    b.onclick = () => {
      sound.ensure(); sound.pop();
      cmd.fn();
      updateInspectorUI();
      markDirtyAndScheduleSave();
    };
    inspActions.appendChild(b);
  }
}

btnCloseInsp.addEventListener('click', () => { state.selectedId = null; updateInspectorUI(); });
btnEditSelected.addEventListener('click', () => { if (state.selectedId) openStudio(state.selectedId); });

// --- Character Studio Modal ---
function openStudio(charId = null) {
  const humans = state.characters.filter(c => !c.isPet);
  studioCharId = (charId && humans.some(h => h.id === charId)) ? charId : humans[0]?.id;
  studioModal.classList.remove('hidden');
  renderStudio();
}
btnStudio.addEventListener('click', () => { sound.ensure(); sound.pop(); openStudio(state.selectedId); });
btnCloseStudio.addEventListener('click', () => { studioModal.classList.add('hidden'); markDirtyAndScheduleSave(true); });

btnAddChar.addEventListener('click', () => {
  const humans = state.characters.filter(c => !c.isPet);
  if (humans.length >= 8) { postTicker(state, '🏘️', 'Mokka Town has 8 friends already!'); return; }
  const names = ['Coco', 'Milo', 'Zoe', 'Kiki', 'Nora', 'Toby', 'Cleo', 'Otto'];
  const unused = names.find(n => !state.characters.some(c => c.name === n)) || `Friend ${humans.length + 1}`;
  const nc = makeCharacter({
    name: unused, floor: 0, x: 1240 + (Math.random() - 0.5) * 180,
    skin: SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)],
    hairColor: HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)],
    hairStyle: HAIR_STYLES[Math.floor(Math.random() * HAIR_STYLES.length)],
    outfitColor: OUTFIT_COLORS[Math.floor(Math.random() * OUTFIT_COLORS.length)],
    hat: HATS[Math.floor(Math.random() * HATS.length)],
  });
  state.characters.push(nc);
  studioCharId = nc.id;
  sound.sparkle();
  postTicker(state, '🎉', `${nc.name} just moved into ${state.worldTitle}!`);
  renderStudio();
  markDirtyAndScheduleSave();
});

btnRandomLook.addEventListener('click', () => {
  const c = state.characters.find(x => x.id === studioCharId);
  if (!c || c.isPet) return;
  c.look.skin = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
  c.look.hairColor = HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)];
  c.look.hairStyle = HAIR_STYLES[Math.floor(Math.random() * HAIR_STYLES.length)];
  c.look.outfitColor = OUTFIT_COLORS[Math.floor(Math.random() * OUTFIT_COLORS.length)];
  c.look.hat = HATS[Math.floor(Math.random() * HATS.length)];
  c.look.glasses = Math.random() < 0.3;
  sound.sparkle(); renderStudio(); markDirtyAndScheduleSave();
});

btnRemoveChar.addEventListener('click', () => {
  const humans = state.characters.filter(c => !c.isPet);
  if (humans.length <= 1) return;
  const idx = state.characters.findIndex(c => c.id === studioCharId);
  if (idx >= 0) {
    const removed = state.characters.splice(idx, 1)[0];
    if (state.selectedId === removed.id) state.selectedId = null;
    studioCharId = state.characters.find(c => !c.isPet)?.id || null;
    sound.pop(); renderStudio(); updateInspectorUI(); markDirtyAndScheduleSave();
  }
});

studioName.addEventListener('input', () => {
  const c = state.characters.find(x => x.id === studioCharId);
  if (!c) return;
  c.name = studioName.value.trim() || 'Friend';
  renderStudioTabs(); updateInspectorUI(); markDirtyAndScheduleSave();
});

function renderStudioTabs() {
  studioTabs.innerHTML = '';
  for (const c of state.characters.filter(x => !x.isPet)) {
    const b = document.createElement('button');
    b.className = 'char-tab' + (c.id === studioCharId ? ' active' : '');
    b.textContent = c.name;
    b.onclick = () => { studioCharId = c.id; sound.pop(); renderStudio(); };
    studioTabs.appendChild(b);
  }
}

function renderStudio() {
  renderStudioTabs();
  const c = state.characters.find(x => x.id === studioCharId);
  if (!c) return;
  studioName.value = c.name;
  btnRemoveChar.disabled = state.characters.filter(x => !x.isPet).length <= 1;
  drawCharacterPortrait(studioPreviewCtx, c, studioPreview.width, studioPreview.height);

  studioControls.innerHTML = '';
  const addSwatches = (label, colors, current, onPick) => {
    const row = document.createElement('div');
    row.className = 'ctrl-row';
    row.innerHTML = `<label>${label}</label><div class="swatches"></div>`;
    const box = row.querySelector('.swatches');
    for (const col of colors) {
      const sw = document.createElement('button');
      sw.className = 'swatch' + (current === col ? ' active' : '');
      sw.style.background = col;
      sw.onclick = () => { onPick(col); sound.pop(); renderStudio(); markDirtyAndScheduleSave(); };
      box.appendChild(sw);
    }
    studioControls.appendChild(row);
  };
  const addChips = (label, opts, current, onPick) => {
    const row = document.createElement('div');
    row.className = 'ctrl-row';
    row.innerHTML = `<label>${label}</label><div class="chip-row"></div>`;
    const box = row.querySelector('.chip-row');
    for (const o of opts) {
      const ch = document.createElement('button');
      ch.className = 'opt-chip' + (current === o.val ? ' active' : '');
      ch.textContent = o.label;
      ch.onclick = () => { onPick(o.val); sound.pop(); renderStudio(); markDirtyAndScheduleSave(); };
      box.appendChild(ch);
    }
    studioControls.appendChild(row);
  };

  addSwatches('Skin Tone', SKIN_TONES, c.look.skin, v => { c.look.skin = v; });
  addSwatches('Hair Colour', HAIR_COLORS, c.look.hairColor, v => { c.look.hairColor = v; });
  addChips('Hair Style', HAIR_STYLES.map(s => ({ val: s, label: s[0].toUpperCase() + s.slice(1) })), c.look.hairStyle, v => { c.look.hairStyle = v; });
  addSwatches('Outfit Colour', OUTFIT_COLORS, c.look.outfitColor, v => { c.look.outfitColor = v; });
  addChips('Hat / Accessory', [
    { val: 'none', label: 'None' }, { val: 'bow', label: '🎀 Bow' }, { val: 'crown', label: '👑 Crown' },
    { val: 'beanie', label: '🧶 Beanie' }, { val: 'catEars', label: '🐱 Cat Ears' }, { val: 'flower', label: '🌸 Flower' },
  ], c.look.hat, v => { c.look.hat = v; });
  addChips('Glasses', [{ val: false, label: 'No Glasses' }, { val: true, label: '👓 Round Glasses' }], c.look.glasses, v => { c.look.glasses = v; });
  addChips('Personality (drives what they choose to do!)', TRAITS.map(t => ({ val: t.id, label: `${t.emoji} ${t.label}` })), c.trait, v => { c.trait = v; updateInspectorUI(); });
}

// --- Cloud Worlds Modal ---
async function openWorldsModal() {
  worldsModal.classList.remove('hidden');
  worldsList.innerHTML = '<div class="worlds-loading">Loading family worlds from the cloud…</div>';
  try {
    const list = await listCloudWorlds();
    worldsList.innerHTML = '';
    if (!list.length) {
      worldsList.innerHTML = '<div class="worlds-loading">No other worlds yet — create one above!</div>';
      return;
    }
    for (const w of list) {
      const btn = document.createElement('div');
      btn.className = 'world-item' + (w.slug === state.worldSlug ? ' active' : '');
      const when = w.updatedAt ? new Date(w.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
      btn.innerHTML = `
        <div><strong>${escapeHtml(w.title)}</strong><small>${w.chars} friends · ${when || 'Saved'}</small></div>
        <span class="mini-btn">${w.slug === state.worldSlug ? '✨ Open' : 'Visit →'}</span>
      `;
      btn.onclick = () => switchWorld(w.slug, w.title);
      worldsList.appendChild(btn);
    }
  } catch {
    worldsList.innerHTML = '<div class="worlds-loading">Could not reach the cloud right now — your current world is safe on this device!</div>';
  }
}

async function switchWorld(slug, title) {
  const clean = setActiveWorldSlug(slug);
  worldsModal.classList.add('hidden');
  setSyncBadge('saving', 'Loading world…');
  try {
    const data = await loadCloudWorld(clean);
    if (data) state = hydrateWorld(data, clean, data.worldTitle || title);
    else {
      const local = loadLocalWorld(clean);
      state = local ? hydrateWorld(local, clean, title) : createDefaultState(clean, title);
    }
    worldLabel.textContent = state.worldTitle;
    renderDecorPanel(); updateInspectorUI();
    sound.sparkle();
    postTicker(state, '🏘️', `Welcome to ${state.worldTitle}!`);
    setSyncBadge('saved', 'Synced with cloud');
  } catch {
    const local = loadLocalWorld(clean);
    state = local ? hydrateWorld(local, clean, title) : createDefaultState(clean, title);
    worldLabel.textContent = state.worldTitle;
    renderDecorPanel();
    setSyncBadge('offline', 'Loaded locally (offline)');
  }
}

btnWorlds.addEventListener('click', () => { sound.ensure(); sound.pop(); openWorldsModal(); });
btnCloseWorlds.addEventListener('click', () => worldsModal.classList.add('hidden'));
btnSaveNow.addEventListener('click', async () => { sound.sparkle(); await flushCloudSave(); openWorldsModal(); });

btnCreateWorld.addEventListener('click', async () => {
  const raw = newWorldInput.value.trim();
  if (!raw) return;
  const slug = setActiveWorldSlug(slugifyWorld(raw));
  newWorldInput.value = '';
  state = createDefaultState(slug, raw);
  worldLabel.textContent = state.worldTitle;
  renderDecorPanel(); updateInspectorUI();
  worldsModal.classList.add('hidden');
  sound.sparkle();
  postTicker(state, '✨', `Created brand-new cloud world "${raw}"!`);
  await flushCloudSave();
});

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

// --- Main Loop (smooth camera lerp + sim tick + render) ---
let lastTime = performance.now();
let uiRefreshAccum = 0;

function tick(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  // Smooth exponential camera interpolation
  const k = 1 - Math.exp(-10 * dt);
  camera.cx += (camTarget.cx - camera.cx) * k;
  camera.cy += (camTarget.cy - camera.cy) * k;
  camera.zoom += (camTarget.zoom - camera.zoom) * k;

  stepSimulation(state, dt);
  viewport = renderWorld(ctx, state, viewW, viewH, now / 1000, camera, drag && drag.moved ? drag : null);

  uiRefreshAccum += dt;
  if (uiRefreshAccum >= 0.25) {
    uiRefreshAccum = 0;
    const sky = getSkyPalette(state.timeHours);
    skyIcon.textContent = sky.icon;
    const hrs = Math.floor(state.timeHours);
    const mins = Math.floor((state.timeHours - hrs) * 60);
    clockLabel.textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    starsCount.textContent = Math.round(state.stars || 0);
    happyPct.textContent = `${getTownHappiness(state)}%`;

    if (state.tickerSeq !== lastTickerSeq) {
      lastTickerSeq = state.tickerSeq;
      tickerEmoji.textContent = state.ticker.emoji;
      tickerText.textContent = state.ticker.text;
      tickerEl.classList.add('pop');
      setTimeout(() => tickerEl.classList.remove('pop'), 260);
    }

    if (state.selectedId) updateInspectorUI();
  }

  requestAnimationFrame(tick);
}

// Boot!
loadRoomAssets();
buildCamRooms();
renderToybox();
renderDecorPanel();
initCloudSync();
requestAnimationFrame(tick);
