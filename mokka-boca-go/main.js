// Main entry point (v5 — Full-Screen Room Zoom, 5 Island Venues, Home Designer
// Asset Library, Expanded Character Creator & Live 2-3 Player Co-Op!)

import {
  WORLD_W, WORLD_H, WORLD_H_BASEMENT, PROP_CATALOG, PROP_BY_KIND, WALL_THEMES, ROOF_THEMES,
  getFloorForY, getFloorY, getBuildingAt, clampXForFloor, getSkyPalette
} from './world.js?v=33';
import { getVenueConfig, getVenueCameraViews } from './venues.js?v=33';
import {
  TRAITS, SKIN_TONES, HAIR_COLORS, OUTFIT_COLORS, HAIR_STYLES, OUTFIT_STYLES, HATS, EYEWEAR, PET_SPECIES,
  createDefaultState, makeCharacter, makePet, makeProp,
  getActiveStations, getActiveRooms, serializeWorld, hydrateWorld, mergeRemoteWorld,
  stepSimulation, commandToStation, commandChat, clearCurrentAction, freezeAllCharacters,
  givePropToCharacter, dropPropOnStation, togglePropByTap, toggleStationByTap,
  snapPropToSurface, useToolOnTarget, useHeldTool, triggerCauldronStir,
  getMoodInfo, getTownHappiness, postTicker, spawnParticle,
  awardPlayer, getCharacterCareAdvice, healSickCharacter
} from './sim.js?v=33';
import {
  renderWorld, computeCameraTransform, computeRoomFitCamera, getRoomBadgeRect, screenToWorld, drawCharacterPortrait, getCharacterSpriteKey
} from './renderer.js?v=33';
import { loadRoomAssets } from './assets.js?v=33';
import { renderIslandMap, ISLAND_DECOR_CATALOG } from './island.js?v=33';
import {
  CLIENT_ID, PLAYER_PRESETS, ARCHIPELAGO_ISLANDS, ISLAND_PLOT_SLOTS,
  getPlayerProfile, setPlayerProfile, getActiveWorldSlug, setActiveWorldSlug,
  loadLocalWorld, saveLocalWorld, loadCloudWorld, saveCloudWorld,
  loadIslandState, claimIslandPlot, heartbeatPresence, pollMultiplayer, sendIslandWave,
  loadIslandDecor, saveIslandDecor
} from './cloud.js?v=33';
import { sound } from './audio.js?v=33';

// --- DOM refs ---
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const btnSky = document.getElementById('btnSky');
const skyIcon = document.getElementById('skyIcon');
const clockLabel = document.getElementById('clockLabel');
const btnWeather = document.getElementById('btnWeather');
const weatherIcon = document.getElementById('weatherIcon');
const weatherLabel = document.getElementById('weatherLabel');
const btnIslandWeather = document.getElementById('btnIslandWeather');
const btnWill = document.getElementById('btnWill');
const willLabel = document.getElementById('willLabel');
const btnSound = document.getElementById('btnSound');
const btnStudio = document.getElementById('btnStudio');
const btnToybox = document.getElementById('btnToybox');
const btnIsland = document.getElementById('btnIsland');
const btnHouseTitle = document.getElementById('btnHouseTitle');
const worldLabel = document.getElementById('worldLabel');
const syncDot = document.getElementById('syncDot');
const cloudTag = document.getElementById('cloudTag');
const btnPlayer = document.getElementById('btnPlayer');
const playerEmoji = document.getElementById('playerEmoji');
const playerNameEl = document.getElementById('playerName');
const onlineBadge = document.getElementById('onlineBadge');
const starsCount = document.getElementById('starsCount');
const happyPct = document.getElementById('happyPct');
const townStats = document.getElementById('townStats');
const townLifePop = document.getElementById('townLifePop');
const townLifeList = document.getElementById('townLifeList');
const btnCloseTownLife = document.getElementById('btnCloseTownLife');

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
const inspCare = document.getElementById('inspCare');
const inspNeeds = document.getElementById('inspNeeds');
const inspActions = document.getElementById('inspActions');
const btnQuickCare = document.getElementById('btnQuickCare');
const btnExpandInsp = document.getElementById('btnExpandInsp');
const btnEditSelected = document.getElementById('btnEditSelected');
const btnCloseInsp = document.getElementById('btnCloseInsp');
let inspectorExpanded = false;

const toyboxDrawer = document.getElementById('toyboxDrawer');
const toyGrid = document.getElementById('toyGrid');
const decorPanel = document.getElementById('decorPanel');
const tabItems = document.getElementById('tabItems');
const tabDecor = document.getElementById('tabDecor');
const libraryHint = document.getElementById('libraryHint');
const btnToggleLights = document.getElementById('btnToggleLights');
const btnTidyProps = document.getElementById('btnTidyProps');
const btnCloseToybox = document.getElementById('btnCloseToybox');

const studioModal = document.getElementById('studioModal');
const studioTabs = document.getElementById('studioTabs');
const studioPreview = document.getElementById('studioPreview');
const studioPreviewCtx = studioPreview.getContext('2d');
const studioName = document.getElementById('studioName');
const studioControls = document.getElementById('studioControls');
const btnAddPet = document.getElementById('btnAddPet');
const btnAddChar = document.getElementById('btnAddChar');
const btnRandomLook = document.getElementById('btnRandomLook');
const btnRemoveChar = document.getElementById('btnRemoveChar');
const btnCloseStudio = document.getElementById('btnCloseStudio');

const islandOverlay = document.getElementById('islandOverlay');
const islandCanvas = document.getElementById('islandCanvas');
const islandCtx = islandCanvas.getContext('2d');
const islandSubtitle = document.getElementById('islandSubtitle');
const archipelagoTabs = document.getElementById('archipelagoTabs');
const islandOnlineBar = document.getElementById('islandOnlineBar');
const islandDecorTray = document.getElementById('islandDecorTray');
const btnIslandDecor = document.getElementById('btnIslandDecor');
const btnWave = document.getElementById('btnWave');
const btnIslandSave = document.getElementById('btnIslandSave');
const btnCloseIsland = document.getElementById('btnCloseIsland');
const btnPrevHouse = document.getElementById('btnPrevHouse');
const btnNextHouse = document.getElementById('btnNextHouse');

const buildPlotModal = document.getElementById('buildPlotModal');
const buildPlotZone = document.getElementById('buildPlotZone');
const plotHouseName = document.getElementById('plotHouseName');
const plotRoofSwatches = document.getElementById('plotRoofSwatches');
const plotModeChips = document.getElementById('plotModeChips');
const plotStyleChips = document.getElementById('plotStyleChips');
const buildPlotOwner = document.getElementById('buildPlotOwner');
const btnConfirmBuildPlot = document.getElementById('btnConfirmBuildPlot');
const btnCloseBuildPlot = document.getElementById('btnCloseBuildPlot');

const playerModal = document.getElementById('playerModal');
const playerGrid = document.getElementById('playerGrid');
const customPlayerInput = document.getElementById('customPlayerInput');
const btnSetCustomPlayer = document.getElementById('btnSetCustomPlayer');
const btnClosePlayer = document.getElementById('btnClosePlayer');

const chalkboardModal = document.getElementById('chalkboardModal');
const chalkTextInput = document.getElementById('chalkTextInput');
const chalkCanvas = document.getElementById('chalkCanvas');
const chalkCtx = chalkCanvas ? chalkCanvas.getContext('2d') : null;
const chalkColors = document.getElementById('chalkColors');
const btnClearChalk = document.getElementById('btnClearChalk');
const btnSaveChalk = document.getElementById('btnSaveChalk');
const btnCloseChalk = document.getElementById('btnCloseChalk');

const tvModal = document.getElementById('tvModal');
const tvChannelGrid = document.getElementById('tvChannelGrid');
const tvStatusLabel = document.getElementById('tvStatusLabel');
const btnTvPower = document.getElementById('btnTvPower');
const btnCloseTv = document.getElementById('btnCloseTv');

const candyModal = document.getElementById('candyModal');
const candyWhoBar = document.getElementById('candyWhoBar');
const candyGrid = document.getElementById('candyGrid');
const btnCloseCandy = document.getElementById('btnCloseCandy');

// --- State & Camera ---
let playerProfile = getPlayerProfile();
const initialSlug = getActiveWorldSlug();
const initialSlot = ISLAND_PLOT_SLOTS.find(s => s.defaultBuilt?.slug === initialSlug);
const cachedLocal = loadLocalWorld(initialSlug);
let state = cachedLocal
  ? hydrateWorld(cachedLocal, initialSlug, cachedLocal.worldTitle || formatSlugTitle(initialSlug), initialSlot?.defaultBuilt?.venueType || 'villa')
  : createDefaultState(initialSlug, formatSlugTitle(initialSlug), initialSlot?.defaultBuilt?.venueType || 'villa');

let viewW = window.innerWidth;
let viewH = window.innerHeight;

const MIN_ZOOM = 0.92;
const MAX_ZOOM = 4.2; // Supports true full-screen single-room zoom!
const camera = { cx: WORLD_W / 2, cy: 500, zoom: 1.0 };
const camTarget = { cx: WORLD_W / 2, cy: 500, zoom: 1.0 };
let activeRoomView = 'town';
let activeAssetCat = 'furniture';
let viewport = computeCameraTransform(viewW, viewH, camera);

let lastTickerSeq = -1;
let studioCharId = state.characters[0]?.id || null;

const activePointers = new Map();
let pinchStart = null;
let drag = null;
let lastPointerWorld = null;

let saveTimer = null;
let syncState = 'idle';
let lastSyncedTimestamp = cachedLocal?.updatedAt || 0;
let lastSeenWaveId = null;
let onlinePlayers = [];
let islandPlots = ISLAND_PLOT_SLOTS.map(s => ({ ...s, built: s.defaultBuilt ? { ...s.defaultBuilt, chars: 6, stars: 25 } : null }));
let islandHitZones = [];
let islandHoverSlot = null;
let activeArchipelagoIsland = 'town';
let islandDecor = [];
let islandDecorMode = false;
let islandDecorKind = 'whale';
let pendingBuildPlot = null;
let pendingBuildRoof = 'mint';
let pendingBuildStyle = 'villa';
let pendingBuildMode = 'empty';

function formatSlugTitle(slug) {
  const map = {
    'margot-house': "Margot's House",
    'manon-house': "Manon's Palladio",
    'hundertwasser-house': 'Hundertwasser',
    'bauhaus-villa': 'Bauhaus Villa',
    'royal-palace': 'Royal Palace',
    'jardin-botanique': 'Le Botanique',
    'trinity-college': 'Trinity College',
    'le-louvre': 'Le Louvre',
    'petit-trianon': 'Petit Trianon',
    'sweet-shop': 'Sweet Shop',
    'little-shop': 'Little Shop',
    'st-anton-chalet': 'St. Anton Ski',
    'mokka-lighthouse': 'Historic Lighthouse',
    'dracula-castle': "Dracula's Castle",
    'mokka-church': 'Village Church',
    'panopticon-prison': 'Panopticon',
    'mokka-academy': 'Mokka Academy',
    'sunny-hospital': 'Sunny Hospital',
    'mokka-park': 'Theme Park',
    'haunted-manor': 'Haunted Manor',
  };
  return map[slug] || slug.split('-').map(w => w ? w[0].toUpperCase() + w.slice(1) : '').join(' ');
}

function updatePlayerPill() {
  playerEmoji.textContent = playerProfile.emoji || '✨';
  playerNameEl.textContent = playerProfile.name;
  const peersInHouse = onlinePlayers.filter(p => p.clientId !== CLIENT_ID && p.worldSlug === state.worldSlug);
  if (peersInHouse.length > 0) {
    onlineBadge.textContent = `● ${peersInHouse.length + 1} here`;
    onlineBadge.classList.remove('hidden');
  } else {
    onlineBadge.classList.add('hidden');
  }
}

function clampCamera(cam) {
  const hasBasement = !!getVenueConfig(state.venueType).hasBasement;
  const effH = hasBasement ? WORLD_H_BASEMENT : WORLD_H;
  cam.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.zoom));
  const baseScale = Math.min(viewW / WORLD_W, (viewH - 40) / effH);
  const scale = baseScale * cam.zoom;
  const halfVisW = (viewW / scale) / 2;
  const minCx = Math.min(WORLD_W / 2, Math.max(120, halfVisW - 80));
  const maxCx = Math.max(WORLD_W / 2, Math.min(WORLD_W - 120, WORLD_W - halfVisW + 80));
  cam.cx = Math.max(minCx, Math.min(maxCx, cam.cx));
  cam.cy = Math.max(180, Math.min(effH - 120, cam.cy));
}

function focusCameraView(viewId) {
  const vCfg = getVenueConfig(state.venueType);
  const views = getVenueCameraViews(vCfg);
  const v = views.find(x => x.id === viewId) || views[0];
  if (v.fullWorld) {
    camTarget.cx = WORLD_W / 2;
    camTarget.cy = vCfg.hasBasement ? 555 : 500;
    camTarget.zoom = 1.0;
  } else if (v.rect) {
    const fit = computeRoomFitCamera(v.rect, viewW, viewH, !!vCfg.hasBasement);
    camTarget.cx = fit.cx;
    camTarget.cy = fit.cy;
    camTarget.zoom = fit.zoom;
  }
  clampCamera(camTarget);
  activeRoomView = v.id;
  updateCamButtons();
}

function updateCamButtons() {
  camRooms.querySelectorAll('.cam-btn').forEach(b => b.classList.toggle('active', b.dataset.view === activeRoomView));
}

function updateCamDockVisibility() {
  const hide = !inspector.classList.contains('hidden') || !toyboxDrawer.classList.contains('hidden');
  camDock.classList.toggle('hidden', hide);
}

function setSyncBadge(mode) {
  syncState = mode;
  syncDot.className = 'brand-dot ' + mode;
  // Never leave a confusing permanent cloud icon on the title pill — show ⏳ only while saving!
  cloudTag.textContent = mode === 'saving' ? '⏳' : (mode === 'offline' ? '📱' : '');
}

function markDirtyAndScheduleSave(immediate = false) {
  const snap = serializeWorld(state);
  saveLocalWorld(state.worldSlug, snap);
  if (saveTimer) clearTimeout(saveTimer);
  setSyncBadge('saving');
  saveTimer = setTimeout(() => flushCloudSave(), immediate ? 120 : 900);
}

async function flushCloudSave() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  const snap = serializeWorld(state);
  try {
    const saved = await saveCloudWorld(state.worldSlug, snap);
    lastSyncedTimestamp = saved.updatedAt;
    setSyncBadge('saved');
  } catch {
    setSyncBadge('offline');
  }
}

async function initCloudSync() {
  worldLabel.textContent = state.worldTitle;
  updatePlayerPill();
  setSyncBadge('saving');
  try {
    const [cloudData, isl] = await Promise.all([
      loadCloudWorld(state.worldSlug),
      loadIslandState().catch(() => null),
    ]);
    if (isl) { islandPlots = isl.plots; onlinePlayers = isl.onlinePlayers; }
    if (cloudData) {
      const localTs = cachedLocal?.updatedAt || 0;
      const cloudTs = cloudData.updatedAt || 0;
      if (cloudTs >= localTs) {
        state = hydrateWorld(cloudData, state.worldSlug, cloudData.worldTitle || state.worldTitle, cloudData.venueType || state.venueType);
        lastSyncedTimestamp = cloudTs;
        worldLabel.textContent = state.worldTitle;
        buildCamRooms(); renderDecorPanel();
        postTicker(state, '☁️', `Loaded ${state.worldTitle} from Mokka Island!`);
      }
      setSyncBadge('saved');
    } else {
      await flushCloudSave();
    }
    await heartbeatPresence(playerProfile, state.worldSlug, state.worldTitle, null);
    updatePlayerPill();
  } catch {
    setSyncBadge('offline');
  }
}

async function syncMultiplayerStep() {
  try {
    const cursor = lastPointerWorld
      ? { x: lastPointerWorld.x, y: lastPointerWorld.y, dragging: !!(drag && drag.moved && drag.type !== 'pan') }
      : null;
    await heartbeatPresence(playerProfile, state.worldSlug, state.worldTitle, cursor);
    const res = await pollMultiplayer(state.worldSlug);
    onlinePlayers = res.onlinePlayers || [];
    updatePlayerPill();

    if (res.wave && res.wave.id && res.wave.id !== lastSeenWaveId) {
      const fresh = (Date.now() - (res.wave.at || 0)) < 15000;
      lastSeenWaveId = res.wave.id;
      if (fresh && res.wave.fromClient !== CLIENT_ID) {
        sound.sparkle();
        postTicker(state, res.wave.emoji || '👋', `${res.wave.player} waved from ${res.wave.worldTitle}!`);
        for (let i = 0; i < 8; i++) spawnParticle(state, camera.cx + (Math.random() - 0.5) * 260, camera.cy + (Math.random() - 0.5) * 140, 'heart', '#ff7eb6');
      }
    }

    if (res.world && res.world.updatedAt && res.world.updatedAt > lastSyncedTimestamp && res.world.updatedBy !== CLIENT_ID) {
      lastSyncedTimestamp = res.world.updatedAt;
      mergeRemoteWorld(state, res.world, drag && drag.moved ? drag : null);
      renderDecorPanel();
      if (state.selectedId) updateInspectorUI();
    }

    if (!islandOverlay.classList.contains('hidden')) {
      const isl = await loadIslandState();
      islandPlots = isl.plots; onlinePlayers = isl.onlinePlayers;
      renderIslandOnlineBar();
    }
  } catch { /* offline ok */ }
}

setInterval(syncMultiplayerStep, 2400);
setInterval(() => { if (state.speed > 0 && syncState !== 'saving') flushCloudSave(); }, 28000);

// --- Canvas Sizing ---
function resizeCanvases() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = window.innerWidth; viewH = window.innerHeight;
  canvas.width = Math.round(viewW * dpr); canvas.height = Math.round(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  viewport = computeCameraTransform(viewW, viewH, camera);

  islandCanvas.width = Math.round(viewW * dpr); islandCanvas.height = Math.round(viewH * dpr);
  islandCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvases);
resizeCanvases();

// --- Mouse Wheel / Trackpad Zoom & Horizontal Street Swipe (Pinch-out -> Archipelago; Scroll L/R -> Neighbour!) ---
let lastEdgeGlideMs = 0;
let zoomOutAccum = 0;
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const now = performance.now();

  // Horizontal two-finger trackpad scroll glides smoothly to the neighbouring property!
  if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15 && Math.abs(e.deltaX) > 22) {
    if (camTarget.zoom <= 1.18 && now - lastEdgeGlideMs > 750 && islandOverlay.classList.contains('hidden')) {
      lastEdgeGlideMs = now;
      glideToNeighbourHouse(e.deltaX > 0 ? 1 : -1);
    } else if (camTarget.zoom > 1.18) {
      camTarget.cx += e.deltaX / Math.max(0.4, viewport.scale);
      clampCamera(camTarget);
    }
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  const before = screenToWorld(sx, sy, viewport);
  const factor = e.ctrlKey ? 0.0085 : 0.0026;
  const rawNext = camTarget.zoom * Math.exp(-e.deltaY * factor);

  // Effortless Pinch-Out / Zoom-Out past Fit smoothly opens the Mokka Archipelago!
  if (e.deltaY > 0 && camTarget.zoom <= 1.06 && islandOverlay.classList.contains('hidden')) {
    zoomOutAccum += Math.abs(e.deltaY);
    if (rawNext < 0.88 || zoomOutAccum > 52) {
      zoomOutAccum = 0;
      camTarget.zoom = 1.0;
      openIslandMap();
      return;
    }
  } else {
    zoomOutAccum = 0;
  }

  camTarget.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, rawNext));
  const nextVp = computeCameraTransform(viewW, viewH, { ...camTarget, cx: camera.cx, cy: camera.cy }, !!getVenueConfig(state.venueType).hasBasement);
  const after = screenToWorld(sx, sy, nextVp);
  camTarget.cx += (before.x - after.x); camTarget.cy += (before.y - after.y);
  clampCamera(camTarget);
  activeRoomView = camTarget.zoom < 1.12 ? 'town' : ''; updateCamButtons();
}, { passive: false });

// --- Main Stage Pointer / Multi-Touch Interaction ---
canvas.addEventListener('pointerdown', (e) => {
  sound.ensure();
  canvas.setPointerCapture(e.pointerId);
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  activePointers.set(e.pointerId, { sx, sy });

  if (activePointers.size === 2) {
    if (drag?.type === 'char') { const c = state.characters.find(x => x.id === drag.id); if (c && c.state === 'dangling') { c.state = 'idle'; c.dangleAngle = 0; } }
    if (drag?.type === 'prop') { const p = state.props.find(x => x.id === drag.id); if (p) p.isDragged = false; }
    drag = null;
    const pts = [...activePointers.values()];
    pinchStart = {
      dist: Math.max(20, Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy)),
      zoom: camTarget.zoom, cx: camTarget.cx, cy: camTarget.cy,
      midX: (pts[0].sx + pts[1].sx) / 2, midY: (pts[0].sy + pts[1].sy) / 2,
    };
    return;
  }

  const pt = screenToWorld(sx, sy, viewport);
  lastPointerWorld = pt;

  // Zoom-aware hit radii: always crisp & generous at EVERY zoom level (1x full house OR 3.8x room zoom!)
  const sc = Math.max(0.35, viewport.scale || 1);
  const propHitR = Math.max(26, Math.min(44, 30 / sc));
  const charHitR = (c) => Math.max(c.isPet ? 34 : 46, Math.min(c.isPet ? 56 : 74, (c.isPet ? 36 : 48) / sc));

  // 1. Direct Character body hit check first (pick CLOSEST character directly under the finger so nearby sleepers never steal a grab!)
  let bestCloseChar = null, bestCloseDist = Infinity;
  for (let i = state.characters.length - 1; i >= 0; i--) {
    const c = state.characters[i];
    const hitY = c.isPet ? c.y - 22 : c.y - 46;
    const d = Math.hypot(pt.x - c.x, pt.y - hitY);
    const lim = c.isPet ? 28 : 38;
    if (d < lim && d < bestCloseDist) { bestCloseDist = d; bestCloseChar = c; }
  }
  if (bestCloseChar) {
    drag = { pointerId: e.pointerId, type: 'char', id: bestCloseChar.id, startX: pt.x, startY: pt.y, startSx: sx, startSy: sy, screenX: sx, screenY: sy, moved: false, offsetX: bestCloseChar.x - pt.x, offsetY: bestCloseChar.y - pt.y };
    return;
  }

  // 2. Free Props & Placed Home Designer Decor (skip items hidden in closed cupboards OR held in a character's hand, and let oven/cauldron taps through!)
  const stationPriorityHit = getActiveStations(state).find(st =>
    (st.id === 'stove' && Math.abs(pt.x - st.x) < 38 && pt.y <= st.y - 6 && pt.y >= st.y - 58) ||
    (st.id === 'cauldron' && Math.abs(pt.x - st.x) < 64 && pt.y <= st.y + 4 && pt.y >= st.y - 115)
  );
  if (!stationPriorityHit) {
    for (let i = state.props.length - 1; i >= 0; i--) {
      const p = state.props[i];
      if (p.heldBy) continue;
      if (p.storedIn === 'fridge' && !state.worldFlags.fridgeOpen) continue;
      if (p.storedIn === 'wardrobe' && !state.worldFlags.wardrobeOpen) continue;
      const pDef = PROP_BY_KIND[p.kind];
      const hitCy = pDef?.wallArt ? p.y : (pDef?.isFurniture ? p.y - 36 : p.y - 12);
      const hitLim = pDef?.wallArt ? Math.max(propHitR, 52) : (pDef?.isFurniture ? Math.max(propHitR, 48) : propHitR);
      if (Math.hypot(pt.x - p.x, pt.y - hitCy) < hitLim) {
        drag = { pointerId: e.pointerId, type: 'prop', id: p.id, startX: pt.x, startY: pt.y, startSx: sx, startSy: sy, screenX: sx, screenY: sy, moved: false, offsetX: p.x - pt.x, offsetY: p.y - pt.y };
        return;
      }
    }
  }

  // 2. Characters & Pets (works smoothly at every zoom level!)
  for (let i = state.characters.length - 1; i >= 0; i--) {
    const c = state.characters[i];
    const hitY = c.isPet ? c.y - 22 : c.y - 46;
    if (Math.hypot(pt.x - c.x, pt.y - hitY) < charHitR(c)) {
      drag = { pointerId: e.pointerId, type: 'char', id: c.id, startX: pt.x, startY: pt.y, startSx: sx, startSy: sy, screenX: sx, screenY: sy, moved: false, offsetX: c.x - pt.x, offsetY: c.y - pt.y };
      return;
    }
  }

  // 3. Pan / Station tap
  drag = { pointerId: e.pointerId, type: 'pan', startX: pt.x, startY: pt.y, startSx: sx, startSy: sy, camStartCx: camTarget.cx, camStartCy: camTarget.cy, moved: false };
});

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  if (activePointers.has(e.pointerId)) activePointers.set(e.pointerId, { sx, sy });
  const pt = screenToWorld(sx, sy, viewport);
  lastPointerWorld = pt;

  if (activePointers.size === 2 && pinchStart) {
    const pts = [...activePointers.values()];
    const dist = Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy);
    const midX = (pts[0].sx + pts[1].sx) / 2, midY = (pts[0].sy + pts[1].sy) / 2;
    const rawZoom = pinchStart.zoom * (dist / pinchStart.dist);
    if (rawZoom < 0.86 && islandOverlay.classList.contains('hidden')) {
      pinchStart = null;
      camTarget.zoom = 1.0;
      openIslandMap();
      return;
    }
    camTarget.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, rawZoom));
    camTarget.cx = pinchStart.cx - (midX - pinchStart.midX) / viewport.scale;
    camTarget.cy = pinchStart.cy - (midY - pinchStart.midY) / viewport.scale;
    clampCamera(camTarget); activeRoomView = ''; updateCamButtons();
    return;
  }

  if (!drag || drag.pointerId !== e.pointerId) return;
  drag.screenX = sx; drag.screenY = sy;
  const dragThreshold = drag.type === 'char' ? 5 : 9;
  if (!drag.moved && Math.hypot(sx - drag.startSx, sy - drag.startSy) > dragThreshold) {
    drag.moved = true; canvas.classList.add('dragging');
    // Immediately clear any open character popup the moment you drag so the room is 100% unobstructed!
    if (drag.type === 'char' || drag.type === 'prop') {
      inspectorExpanded = false;
      state.selectedId = null;
      inspector.classList.add('hidden');
      updateCamDockVisibility();
    }
    if (drag.type === 'char') {
      const c = state.characters.find(x => x.id === drag.id);
      if (c) { clearCurrentAction(c); c.state = 'dangling'; c.activityText = 'Wheee! Flying!'; sound.pickup(); }
    } else if (drag.type === 'prop') {
      const p = state.props.find(x => x.id === drag.id);
      if (p) {
        if (p.heldBy) { const h = state.characters.find(c => c.id === p.heldBy); if (h && h.heldPropId === p.id) h.heldPropId = null; p.heldBy = null; }
        p.storedIn = null;
        p.pinnedY = null;
        p.isDragged = true; p.vy = 0; sound.pickup();
      }
    }
  }
  if (!drag.moved) return;

  if (drag.type === 'pan') {
    // Allow stirring a cauldron directly by dragging across its wooden spoon!
    const caul = getActiveStations(state).find(st => st.id === 'cauldron' && Math.abs(pt.x - st.x) < 76 && pt.y <= st.y + 8 && pt.y >= st.y - 128);
    if (caul && (state.worldFlags.cauldronStir || 0) < 2.2) {
      triggerCauldronStir(state, caul);
      markDirtyAndScheduleSave();
      return;
    }
    const dxPx = sx - drag.startSx;
    // Swipe/drag horizontally past the street edge when zoomed out -> smoothly glide to neighbouring property!
    if (camTarget.zoom <= 1.12 && Math.abs(dxPx) > 130 && performance.now() - lastEdgeGlideMs > 750) {
      lastEdgeGlideMs = performance.now();
      drag = null; canvas.classList.remove('dragging');
      glideToNeighbourHouse(dxPx < 0 ? 1 : -1);
      return;
    }
    camTarget.cx = drag.camStartCx - dxPx / viewport.scale;
    camTarget.cy = drag.camStartCy - (sy - drag.startSy) / viewport.scale;
    clampCamera(camTarget); activeRoomView = ''; updateCamButtons();
  } else if (drag.type === 'char') {
    const c = state.characters.find(x => x.id === drag.id);
    if (c) { const nx = pt.x + drag.offsetX; c.vx = (nx - c.x) * 30; c.x = nx; c.y = pt.y + drag.offsetY; }
  } else if (drag.type === 'prop') {
    const p = state.props.find(x => x.id === drag.id);
    if (p) { p.x = pt.x + drag.offsetX; p.y = pt.y + drag.offsetY; }
  }
});

function endPointer(e) {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) pinchStart = null;
  if (!drag || drag.pointerId !== e.pointerId) return;
  const d = drag; drag = null; canvas.classList.remove('dragging');

  if (d.type === 'pan') {
    if (!d.moved) {
      // 1. Check clickable Room Name Badges (tap "🔍 Bedroom" to zoom full-screen, tap again to zoom out!)
      for (const rm of getActiveRooms(state)) {
        if (rm.id === 'stairs0' || rm.id === 'stairs1' || rm.id === 'stairs_b' || !rm.wall) continue;
        const br = getRoomBadgeRect(rm);
        if (d.startX >= br.x - 4 && d.startX <= br.x + br.w + 4 && d.startY >= br.y - 4 && d.startY <= br.y + br.h + 4) {
          sound.pop();
          focusCameraView(activeRoomView === rm.id ? 'town' : rm.id);
          return;
        }
      }
      // 2. Check tappable interactive stations
      for (const st of getActiveStations(state)) {
        if (!st.tappable) continue;
        if (Math.abs(d.startX - st.x) < st.w * 0.64 && d.startY <= st.y + 14 && d.startY >= st.y - st.h - 18) {
          if (st.id === 'chalkboard') { openChalkboardModal(); return; }
          if (st.id === 'tv') { openTvModal(); return; }
          if (st.id === 'candyCounter') { openCandyModal(st); return; }
          toggleStationByTap(state, st, d.startX, d.startY); markDirtyAndScheduleSave(); return;
        }
      }
      state.selectedId = null; updateInspectorUI();
      toyboxDrawer.classList.add('hidden'); updateCamDockVisibility();
    }
    return;
  }

  if (d.type === 'char') {
    const c = state.characters.find(x => x.id === d.id);
    if (!c) return;
    if (!d.moved) {
      // Tap selects with the slim non-blocking bottom pill (never blocks dragging!); tapping same friend again deselects!
      if (state.selectedId === c.id && !inspectorExpanded) {
        state.selectedId = null;
        updateInspectorUI();
        return;
      }
      state.selectedId = c.id;
      inspectorExpanded = false;
      toyboxDrawer.classList.add('hidden');
      if (c.look?.species === 'ghost') {
        c.ghostForceShow = 7;
        c.bubble = { emoji: '👻', kind: 'speech', timer: 3.0, maxTimer: 3.0 };
        sound.sparkle();
        postTicker(state, '👻', `${c.name} popped out of thin air: "BOO!"`);
      } else if (c.look?.spriteKey === 'char_skeleton') {
        state.worldFlags.skeletonDance = 7;
        sound.cozyChord();
        for (let i = 0; i < 6; i++) spawnParticle(state, c.x, c.y - 68, 'note', '#ffd166');
        postTicker(state, '💀', `${c.name} is doing a happy rattling skeleton dance!`);
      } else if (c.isPet) sound.meow();
      else sound.pop();
      updateInspectorUI(); return;
    }
    c.state = 'idle'; c.dangleAngle = 0;
    const hasBasement = !!getVenueConfig(state.venueType).hasBasement;
    const dropFloor = getFloorForY(c.y - 24, hasBasement);
    c.floor = dropFloor; c.x = clampXForFloor(c.x, dropFloor, getBuildingAt(c.x)); c.y = getFloorY(dropFloor);
    sound.drop();

    // If this character is holding a TOOL (Scissors, Shears, Watering Can, Wand, Camera), use it right where dropped!
    if (c.heldPropId) {
      const held = state.props.find(p => p.id === c.heldPropId);
      if (held && PROP_BY_KIND[held.kind]?.isTool) {
        if (useToolOnTarget(state, held.kind, c.x, c.y, dropFloor, c)) {
          markDirtyAndScheduleSave();
          return;
        }
      }
    }

    let bestSt = null, bestDist = 82;
    for (const st of getActiveStations(state)) {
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
      else { c.activityText = 'Waiting where you placed them'; c.thinkCooldown = 8.0; }
    }
    markDirtyAndScheduleSave();
  } else if (d.type === 'prop') {
    const p = state.props.find(x => x.id === d.id);
    if (!p) return;
    if (!d.moved) {
      // Tap on a custom Spray Graffiti Tag -> open the Spray-Can Wall Tag Editor!
      if (PROP_BY_KIND[p.kind]?.editableTag) {
        openGraffitiModal(p);
        return;
      }
      // Clean tap on a switchable decor / neon / furniture item!
      if (togglePropByTap(state, p)) markDirtyAndScheduleSave();
      return;
    }
    p.isDragged = false;
    const pDef = PROP_BY_KIND[p.kind];
    const vCfg = getVenueConfig(state.venueType);
    const hasBasement = !!vCfg.hasBasement;
    p.floor = vCfg.layout === 'openPark' ? 0 : getFloorForY(p.y, hasBasement);
    p.x = clampXForFloor(p.x, p.floor, getBuildingAt(p.x), vCfg.layout || 'standard');
    const fy = getFloorY(p.floor);
    // Wall Art, Graffiti, Neon Signs & Posters stick cleanly ANYWHERE on the room wall!
    if (pDef?.wallArt) {
      p.y = Math.max(fy - 236, Math.min(fy - 52, Math.round(p.y)));
      p.pinnedY = p.y;
      p.depthY = null;
      p.vy = 0;
      sound.pop();
      spawnParticle(state, p.x, p.y, 'sparkle', p.customColor === 'rainbow' ? '#ffd166' : (p.customColor || pDef.color));
      markDirtyAndScheduleSave();
      return;
    }
    // Placeable Studio Furniture settles cleanly right on the room floor (never stuck on narrow shelves or given to hands!)
    if (pDef?.isFurniture) {
      p.y = Math.max(fy - 34, Math.min(fy + 6, Math.round(p.y)));
      p.pinnedY = null;
      p.depthY = p.y;
      p.vy = 0;
      sound.drop();
      spawnParticle(state, p.x, p.y - 18, 'sparkle', pDef.color);
      markDirtyAndScheduleSave();
      return;
    }
    // Save exact 2.5D floor depth OR snap cleanly onto ANY wall shelf / tabletop in ANY room!
    p.depthY = (p.y >= fy - 54 && p.y <= fy + 10) ? Math.round(p.y) : null;
    if (dropPropOnStation(state, p)) {
      markDirtyAndScheduleSave();
      return;
    }
    // Check if dropped onto a character (give item/tool or feed!)
    const target = state.characters.find(c => Math.hypot(p.x - c.x, p.y - (c.isPet ? c.y - 20 : c.y - 44)) < 54);
    if (target) {
      givePropToCharacter(state, p, target);
      if (state.selectedId === target.id) updateInspectorUI();
      markDirtyAndScheduleSave();
      return;
    }
    // Direct tool drop onto trees/plants (Scissors/Shears trim topiary, Watering Can blooms, Camera snaps!)
    if (PROP_BY_KIND[p.kind]?.isTool && useToolOnTarget(state, p.kind, p.x, p.y, p.floor, null)) {
      markDirtyAndScheduleSave();
      return;
    }
    // Snap cleanly onto ANY wall shelf or tabletop in ANY room and STAY THERE!
    const snapped = snapPropToSurface(state, p);
    if (snapped) {
      sound.pop();
      spawnParticle(state, p.x, p.y - 8, 'sparkle', '#ffd166');
      const def = PROP_BY_KIND[p.kind];
      postTicker(state, def?.emoji || '✨', `Placed ${def?.name || 'item'} neatly on the ${snapped.label}!`);
    } else {
      sound.drop();
    }
    markDirtyAndScheduleSave();
  }
}

canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

// --- Mokka Island Map Overlay & Sandbox Builder ---
function renderIslandDecorTray() {
  islandDecorTray.innerHTML = '';
  for (const item of ISLAND_DECOR_CATALOG) {
    const b = document.createElement('button');
    b.className = 'idecor-btn' + (islandDecorKind === item.kind ? ' active' : '');
    b.textContent = `${item.emoji} ${item.label}`;
    b.onclick = () => { islandDecorKind = item.kind; sound.pop(); renderIslandDecorTray(); };
    islandDecorTray.appendChild(b);
  }
  const undo = document.createElement('button');
  undo.className = 'idecor-btn danger';
  undo.textContent = '↩️ Undo';
  undo.onclick = () => {
    if (!islandDecor.length) return;
    islandDecor.pop(); sound.pop(); saveIslandDecor(islandDecor);
  };
  islandDecorTray.appendChild(undo);
}

btnIslandDecor.addEventListener('click', () => {
  sound.ensure(); sound.pop();
  islandDecorMode = !islandDecorMode;
  btnIslandDecor.classList.toggle('active', islandDecorMode);
  islandDecorTray.classList.toggle('hidden', !islandDecorMode);
  if (islandDecorMode) renderIslandDecorTray();
});

function renderArchipelagoTabs() {
  if (!archipelagoTabs) return;
  archipelagoTabs.innerHTML = '';
  for (const isl of ARCHIPELAGO_ISLANDS) {
    const b = document.createElement('button');
    b.className = 'arch-tab' + (activeArchipelagoIsland === isl.id ? ' active' : '');
    b.dataset.island = isl.id;
    const plotsOnIsl = islandPlots.filter(p => (p.island || 'town') === isl.id);
    const slugs = new Set(plotsOnIsl.map(p => p.built?.slug).filter(Boolean));
    const hasOnline = onlinePlayers.some(op => slugs.has(op.worldSlug));
    b.innerHTML = `<span>${isl.emoji}</span><span>${isl.name.replace(' Isle', '').replace(' & Cove', '')}</span>${hasOnline ? '<span class="arch-live"></span>' : ''}`;
    b.addEventListener('click', () => {
      activeArchipelagoIsland = isl.id;
      islandHoverSlot = null;
      sound.pop();
      if (islandSubtitle) islandSubtitle.textContent = isl.subtitle;
      renderArchipelagoTabs();
    });
    archipelagoTabs.appendChild(b);
  }
  const curIsl = ARCHIPELAGO_ISLANDS.find(i => i.id === activeArchipelagoIsland);
  if (islandSubtitle && curIsl) islandSubtitle.textContent = curIsl.subtitle;
}

async function openIslandMap(startInOverview = true) {
  sound.ensure(); sound.pop();
  if (startInOverview) {
    activeArchipelagoIsland = 'overview';
  } else {
    const curSlot = islandPlots.find(p => p.built?.slug === state.worldSlug) || ISLAND_PLOT_SLOTS.find(p => p.defaultBuilt?.slug === state.worldSlug);
    if (curSlot?.island) activeArchipelagoIsland = curSlot.island;
  }
  islandOverlay.classList.remove('hidden');
  renderArchipelagoTabs();
  renderIslandOnlineBar();
  try {
    const [isl, dec] = await Promise.all([loadIslandState(), loadIslandDecor()]);
    islandPlots = isl.plots; onlinePlayers = isl.onlinePlayers;
    if (Array.isArray(dec)) islandDecor = dec;
    renderArchipelagoTabs();
    renderIslandOnlineBar();
  } catch { /* cached ok */ }
}

function glideToNeighbourHouse(delta) {
  const built = islandPlots.filter(p => p.built).map(p => p.built);
  if (built.length <= 1) return;
  const idx = Math.max(0, built.findIndex(b => b.slug === state.worldSlug));
  const next = built[(idx + delta + built.length) % built.length];
  if (next) visitIslandHouse(next.slug, next.title, next.roofTheme, next.venueType || next.style || 'villa');
}
btnPrevHouse.addEventListener('click', () => glideToNeighbourHouse(-1));
btnNextHouse.addEventListener('click', () => glideToNeighbourHouse(1));

function renderIslandOnlineBar() {
  islandOnlineBar.innerHTML = '';
  const list = onlinePlayers.length ? onlinePlayers : [{ clientId: CLIENT_ID, player: playerProfile.name, worldSlug: state.worldSlug, worldTitle: state.worldTitle }];
  for (const p of list) {
    const btn = document.createElement('button');
    btn.className = 'online-chip';
    const isMe = p.clientId === CLIENT_ID;
    btn.innerHTML = `<span class="online-dot"></span><span><b>${escapeHtml(p.player)}</b> ${isMe ? '(you)' : ''} in ${escapeHtml(p.worldTitle || formatSlugTitle(p.worldSlug))}</span>`;
    btn.onclick = () => {
      const slot = islandPlots.find(pl => pl.built?.slug === p.worldSlug);
      if (p.worldSlug) visitIslandHouse(p.worldSlug, p.worldTitle || formatSlugTitle(p.worldSlug), slot?.built?.roofTheme, slot?.built?.venueType || 'villa');
    };
    islandOnlineBar.appendChild(btn);
  }
}

islandCanvas.addEventListener('pointermove', (e) => {
  const rect = islandCanvas.getBoundingClientRect();
  const hit = islandHitZones.find(z => Math.hypot(e.clientX - rect.left - z.x, e.clientY - rect.top - z.y) < z.r);
  islandHoverSlot = hit ? hit.slotId : null;
  islandCanvas.style.cursor = hit ? 'pointer' : 'default';
});

islandCanvas.addEventListener('pointerdown', (e) => {
  sound.ensure();
  const rect = islandCanvas.getBoundingClientRect();
  const lx = e.clientX - rect.left, ly = e.clientY - rect.top;
  if (islandDecorMode && islandHitZones.mapBounds) {
    const { mapX, mapY, mapW, mapH } = islandHitZones.mapBounds;
    const nx = Math.max(0.02, Math.min(0.98, (lx - mapX) / mapW));
    const ny = Math.max(0.06, Math.min(0.95, (ly - mapY) / mapH));
    islandDecor.push({ kind: islandDecorKind, island: activeArchipelagoIsland, x: Number(nx.toFixed(4)), y: Number(ny.toFixed(4)), by: playerProfile.name });
    sound.sparkle();
    saveIslandDecor(islandDecor);
    return;
  }
  const hit = islandHitZones.find(z => Math.hypot(lx - z.x, ly - z.y) < z.r);
  if (!hit) return;
  if (hit.islandId) {
    // Clicked one of the 5 islands in the Aerial Archipelago World Overview -> sail straight into it!
    activeArchipelagoIsland = hit.islandId;
    islandHoverSlot = null;
    sound.sparkle();
    renderArchipelagoTabs();
    return;
  }
  if (hit.plot.built) {
    visitIslandHouse(hit.plot.built.slug, hit.plot.built.title, hit.plot.built.roofTheme, hit.plot.built.venueType || hit.plot.built.style || 'villa');
  } else {
    openBuildPlotModal(hit.plot);
  }
});

async function visitIslandHouse(slug, title, defaultRoof = 'coral', venueType = 'villa') {
  sound.sparkle();
  await flushCloudSave();
  const clean = setActiveWorldSlug(slug);
  islandOverlay.classList.add('hidden');
  worldLabel.textContent = title;
  lastTickerSeq = -1;
  tickerEmoji.textContent = '🏝️';
  tickerText.textContent = `Arrived at ${title}! Tap any room to zoom in full-screen!`;
  setSyncBadge('saving');
  try {
    const data = await loadCloudWorld(clean);
    if (data) {
      state = hydrateWorld(data, clean, data.worldTitle || title, data.venueType || venueType);
      lastSyncedTimestamp = data.updatedAt || Date.now();
    } else {
      const local = loadLocalWorld(clean);
      state = local ? hydrateWorld(local, clean, title, venueType) : createDefaultState(clean, title, venueType);
      state.worldFlags.roofTheme = defaultRoof || state.worldFlags.roofTheme;
      await flushCloudSave();
    }
    worldLabel.textContent = state.worldTitle;
    lastTickerSeq = -1;
    buildCamRooms(); renderDecorPanel(); updateInspectorUI(); focusCameraView('town');
    postTicker(state, '🏝️', `Arrived at ${state.worldTitle}! Tap any room to zoom in full-screen!`);
    tickerEmoji.textContent = '🏝️';
    tickerText.textContent = `Arrived at ${state.worldTitle}! Tap any room to zoom in full-screen!`;
    setSyncBadge('saved');
    heartbeatPresence(playerProfile, state.worldSlug, state.worldTitle, null);
  } catch {
    const local = loadLocalWorld(clean);
    state = local ? hydrateWorld(local, clean, title, venueType) : createDefaultState(clean, title, venueType);
    worldLabel.textContent = state.worldTitle;
    buildCamRooms(); renderDecorPanel(); focusCameraView('town');
    setSyncBadge('offline');
  }
}

function openBuildPlotModal(plot) {
  sound.pop();
  pendingBuildPlot = plot;
  pendingBuildRoof = 'mint';
  pendingBuildStyle = 'villa';
  pendingBuildMode = 'empty';
  buildPlotZone.textContent = plot.zone;
  plotHouseName.value = `${playerProfile.name}'s ${plot.zone.split(' ')[1] || 'Villa'}`;
  buildPlotOwner.textContent = `Built by ${playerProfile.name} (+10 ⭐ bonus!)`;

  plotRoofSwatches.innerHTML = '';
  for (const r of ROOF_THEMES) {
    const sw = document.createElement('button');
    sw.className = 'swatch' + (r.id === pendingBuildRoof ? ' active' : '');
    sw.style.background = r.main; sw.title = r.name;
    sw.onclick = () => { pendingBuildRoof = r.id; sound.pop(); plotRoofSwatches.querySelectorAll('.swatch').forEach(b => b.classList.toggle('active', b === sw)); };
    plotRoofSwatches.appendChild(sw);
  }
  if (plotModeChips) {
    plotModeChips.querySelectorAll('.opt-chip').forEach(ch => {
      ch.classList.toggle('active', ch.dataset.pmode === pendingBuildMode);
      ch.onclick = () => { pendingBuildMode = ch.dataset.pmode; sound.pop(); plotModeChips.querySelectorAll('.opt-chip').forEach(b => b.classList.toggle('active', b === ch)); };
    });
  }
  plotStyleChips.querySelectorAll('.opt-chip').forEach(ch => {
    ch.classList.toggle('active', ch.dataset.pstyle === pendingBuildStyle);
    ch.onclick = () => { pendingBuildStyle = ch.dataset.pstyle; sound.pop(); plotStyleChips.querySelectorAll('.opt-chip').forEach(b => b.classList.toggle('active', b === ch)); };
  });
  buildPlotModal.classList.remove('hidden');
}

btnConfirmBuildPlot.addEventListener('click', async () => {
  if (!pendingBuildPlot) return;
  const title = plotHouseName.value.trim() || `${playerProfile.name}'s Place`;
  const slotId = pendingBuildPlot.slotId;
  const isEmpty = pendingBuildMode === 'empty';
  buildPlotModal.classList.add('hidden');
  sound.sparkle();
  try {
    const rec = await claimIslandPlot(slotId, {
      title, owner: playerProfile.name, roofTheme: pendingBuildRoof, style: pendingBuildStyle, venueType: pendingBuildStyle, emptyCanvas: isEmpty,
    });
    const slug = setActiveWorldSlug(rec.slug);
    state = createDefaultState(slug, title, pendingBuildStyle, { emptyCanvas: isEmpty });
    state.worldFlags.roofTheme = pendingBuildRoof;
    state.stars += 10;
    worldLabel.textContent = state.worldTitle;
    buildCamRooms(); renderDecorPanel(); updateInspectorUI(); focusCameraView('town');
    islandOverlay.classList.add('hidden');
    if (isEmpty) {
      // Open the Build drawer immediately so Manon & Margot can furnish their empty rooms right away!
      activeAssetCat = 'furniture';
      document.querySelectorAll('.drawer-tab').forEach(t => t.classList.toggle('active', t.dataset.dtab === 'furniture'));
      tabItems.classList.remove('hidden'); tabDecor.classList.add('hidden');
      renderToybox();
      toyboxDrawer.classList.remove('hidden'); updateCamDockVisibility();
    }
    await flushCloudSave();
    postTicker(state, '🏡', isEmpty
      ? `Built empty "${title}" — open Build to furnish every room however you like! (+10 ⭐)`
      : `Built "${title}" on Mokka Island! Everyone can visit it now! (+10 ⭐)`);
  } catch {
    postTicker(state, '📱', 'Could not reach the island cloud right now — try again when online!');
  }
});

btnCloseBuildPlot.addEventListener('click', () => buildPlotModal.classList.add('hidden'));
btnIsland.addEventListener('click', openIslandMap);
if (btnHouseTitle) btnHouseTitle.addEventListener('click', openIslandMap);
btnCloseIsland.addEventListener('click', () => { sound.pop(); islandOverlay.classList.add('hidden'); });
btnIslandSave.addEventListener('click', async () => { sound.sparkle(); await flushCloudSave(); postTicker(state, '☁️', `Saved ${state.worldTitle}!`); });
btnWave.addEventListener('click', async () => { sound.sparkle(); const w = await sendIslandWave(playerProfile, state.worldTitle, '👋'); lastSeenWaveId = w.id; postTicker(state, '👋', `Waved across Mokka Island!`); });

// --- Player Switcher ---
function openPlayerModal() {
  sound.ensure(); sound.pop();
  playerGrid.innerHTML = '';
  for (const p of PLAYER_PRESETS) {
    const b = document.createElement('button');
    b.className = 'player-choice' + (playerProfile.name === p.name ? ' active' : '');
    b.innerHTML = `<span class="big">${p.emoji}</span><span>${p.name}</span>`;
    b.onclick = () => {
      playerProfile = setPlayerProfile(p.name); updatePlayerPill(); playerModal.classList.add('hidden');
      sound.sparkle(); heartbeatPresence(playerProfile, state.worldSlug, state.worldTitle, null);
      postTicker(state, p.emoji, `Playing as ${p.name}!`);
    };
    playerGrid.appendChild(b);
  }
  customPlayerInput.value = '';
  playerModal.classList.remove('hidden');
}
btnPlayer.addEventListener('click', openPlayerModal);
btnClosePlayer.addEventListener('click', () => playerModal.classList.add('hidden'));
btnSetCustomPlayer.addEventListener('click', () => {
  const n = customPlayerInput.value.trim(); if (!n) return;
  playerProfile = setPlayerProfile(n); updatePlayerPill(); playerModal.classList.add('hidden');
  sound.sparkle(); heartbeatPresence(playerProfile, state.worldSlug, state.worldTitle, null);
});

// --- Camera Zoom & Dynamic Venue Room Dock ---
function buildCamRooms() {
  const views = getVenueCameraViews(getVenueConfig(state.venueType));
  camRooms.innerHTML = '';
  for (const v of views) {
    const b = document.createElement('button');
    b.className = 'cam-btn' + (v.id === activeRoomView ? ' active' : '');
    b.dataset.view = v.id;
    b.textContent = `${v.emoji} ${v.label}`;
    b.onclick = () => { sound.ensure(); sound.pop(); focusCameraView(v.id); };
    camRooms.appendChild(b);
  }
}
btnZoomIn.addEventListener('click', () => { sound.pop(); camTarget.zoom = Math.min(MAX_ZOOM, camTarget.zoom * 1.32); clampCamera(camTarget); activeRoomView = ''; updateCamButtons(); });
btnZoomOut.addEventListener('click', () => {
  sound.pop();
  if (camTarget.zoom <= 1.04) { openIslandMap(); return; }
  camTarget.zoom = Math.max(MIN_ZOOM, camTarget.zoom / 1.32); clampCamera(camTarget); activeRoomView = camTarget.zoom < 1.1 ? 'town' : ''; updateCamButtons();
});
btnZoomFit.addEventListener('click', () => { sound.pop(); focusCameraView('town'); });

// --- Top HUD ---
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

const WEATHER_MODES = [
  { id: 'sunny',   icon: '☀️', label: 'Sunny',   quip: 'Bright golden sunshine across Mokka Archipelago!' },
  { id: 'rain',    icon: '🌧️', label: 'Rain',    quip: 'Gentle rain showers & street puddle ripples!' },
  { id: 'snow',    icon: '❄️', label: 'Snow',    quip: 'Soft snowy flurries drifting across the islands!' },
  { id: 'rainbow', icon: '🌈', label: 'Rainbow', quip: 'A magical seven-colour rainbow arched over the bay!' },
  { id: 'storm',   icon: '⛈️', label: 'Storm',   quip: 'Cosy thunderstorm clouds rolling across Mokka Sea!' },
];
function updateWeatherUI() {
  const curId = state.worldFlags?.weather || 'sunny';
  const cur = WEATHER_MODES.find(w => w.id === curId) || WEATHER_MODES[0];
  const isNightNow = state.timeHours >= 20.5 || state.timeHours < 6.0;
  if (curId === 'sunny' && isNightNow) {
    if (weatherIcon) weatherIcon.textContent = '🌙';
    if (weatherLabel) weatherLabel.textContent = 'Clear';
  } else if (curId === 'rainbow' && isNightNow) {
    if (weatherIcon) weatherIcon.textContent = '✨';
    if (weatherLabel) weatherLabel.textContent = 'Starlight';
  } else {
    if (weatherIcon) weatherIcon.textContent = cur.icon;
    if (weatherLabel) weatherLabel.textContent = cur.label;
  }
  if (btnIslandWeather) btnIslandWeather.textContent = `${cur.icon} ${cur.label}`;
}
function cycleWeather() {
  sound.ensure();
  const curId = state.worldFlags?.weather || 'sunny';
  const idx = WEATHER_MODES.findIndex(w => w.id === curId);
  const next = WEATHER_MODES[(idx + 1) % WEATHER_MODES.length];
  state.worldFlags.weather = next.id;
  if (next.id === 'storm') sound.thunder();
  else if (next.id === 'rain') sound.splash();
  else sound.sparkle();
  updateWeatherUI();
  postTicker(state, next.icon, next.quip);
  markDirtyAndScheduleSave();
}
btnWeather?.addEventListener('click', cycleWeather);
btnIslandWeather?.addEventListener('click', cycleWeather);

document.querySelectorAll('.speed-group .seg').forEach(btn => {
  btn.addEventListener('click', () => {
    sound.ensure(); sound.switchClick(true);
    state.speed = Number(btn.dataset.speed);
    document.querySelectorAll('.speed-group .seg').forEach(b => b.classList.toggle('active', b === btn));
  });
});

btnWill.addEventListener('click', () => {
  sound.ensure(); state.freeWill = !state.freeWill;
  btnWill.classList.toggle('active', state.freeWill);
  willLabel.textContent = state.freeWill ? '🌱 Alive' : '🧊 Static';
  sound.switchClick(state.freeWill);
  if (!state.freeWill) {
    freezeAllCharacters(state);
    postTicker(state, '🧸', 'Static Dollhouse mode ON — everyone froze right where they are!');
  } else {
    postTicker(state, '✨', 'Sims Life mode ON — everyone is thinking, walking & chatting again!');
  }
});

// --- Sims Town Moods, Needs & Friendships Popover (tap ⭐·😊 pill!) ---
function renderTownLifePopover() {
  if (!townLifeList) return;
  townLifeList.innerHTML = '';
  for (const c of state.characters) {
    const mood = getMoodInfo(c);
    const n = c.needs || {};
    const needKeys = [['hunger', '🥐'], ['energy', '🌙'], ['fun', '✨'], ['hygiene', '🫧'], ['social', '💕']];
    const dots = needKeys.map(([k, ic]) => {
      const v = n[k] ?? 80;
      const col = v > 60 ? '#45d19e' : (v > 32 ? '#ffd166' : '#ff6b81');
      return `<span class="tl-dot" style="background:${col}" title="${ic} ${Math.round(v)}%"></span>`;
    }).join('');
    // Find best friend!
    let bestFriend = '';
    const entries = Object.entries(c.friendships || {}).sort((a, b) => b[1] - a[1]);
    if (entries.length) {
      const fr = state.characters.find(x => x.id === entries[0][0]);
      if (fr) bestFriend = ` · 💕 ${fr.name} (${entries[0][1]}%)`;
    }
    const row = document.createElement('button');
    row.className = 'tl-row';
    row.innerHTML = `<div><div><strong>${mood.emoji} ${escapeHtml(c.name)}</strong> <span class="tl-sub">${mood.label}${bestFriend}</span></div><div class="tl-sub">${escapeHtml(c.activityText || 'Relaxing')}</div></div><div class="tl-dots">${dots}</div>`;
    row.onclick = () => {
      sound.pop();
      state.selectedId = c.id;
      camTarget.cx = c.x; camTarget.cy = c.y - 44; camTarget.zoom = 2.6; clampCamera(camTarget);
      townLifePop.classList.add('hidden');
      updateInspectorUI();
    };
    townLifeList.appendChild(row);
  }
}
townStats?.addEventListener('click', () => {
  sound.ensure(); sound.pop();
  const willShow = townLifePop.classList.contains('hidden');
  townLifePop.classList.toggle('hidden', !willShow);
  if (willShow) renderTownLifePopover();
});
btnCloseTownLife?.addEventListener('click', () => townLifePop.classList.add('hidden'));

btnSound.addEventListener('click', () => {
  sound.ensure(); const m = !sound.muted; sound.setMuted(m); btnSound.textContent = m ? '🔇' : '🔊';
});

btnToybox.addEventListener('click', () => {
  sound.ensure(); sound.pop();
  state.selectedId = null; updateInspectorUI();
  toyboxDrawer.classList.toggle('hidden'); updateCamDockVisibility();
});
btnCloseToybox.addEventListener('click', () => { toyboxDrawer.classList.add('hidden'); updateCamDockVisibility(); });
btnTidyProps.addEventListener('click', () => { sound.sparkle(); state.props = state.props.slice(0, 8); markDirtyAndScheduleSave(); });
btnToggleLights.addEventListener('click', () => {
  state.worldFlags.ceilingLightsOn = state.worldFlags.ceilingLightsOn === false;
  state.worldFlags.lampOn = state.worldFlags.ceilingLightsOn;
  sound.switchClick(state.worldFlags.ceilingLightsOn);
  postTicker(state, '💡', state.worldFlags.ceilingLightsOn ? 'Room lights switched ON!' : 'Room lights dimmed.');
  markDirtyAndScheduleSave();
});

// --- 6-Tab Home Designer Asset Library (Furniture, Wall Graffiti, Decor, Food, Toys, Paint!) ---
const LIBRARY_HINTS = {
  furniture: 'Tap to add real studio furniture to the room — drag anywhere along the floor to redesign!',
  wallart:   'Tap to hang graffiti, neon signs & posters on the wall — drag anywhere on the wall; tap Spray Tag to write your own!',
  decor:     'Tap to place decor — tap placed lamps, lava lamps, tanks & disco balls to switch ON/OFF!',
  food:      'Tap to drop snacks — drag onto friends to feed, or onto the Stove / Cauldron!',
  toys:      'Tap to drop toys & magic items — drop ANY item into the Haunted Cauldron to brew spells!',
};

document.querySelectorAll('.drawer-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    sound.pop();
    const which = tab.dataset.dtab;
    document.querySelectorAll('.drawer-tab').forEach(t => t.classList.toggle('active', t === tab));
    if (which === 'paint') {
      tabItems.classList.add('hidden'); tabDecor.classList.remove('hidden');
    } else {
      tabItems.classList.remove('hidden'); tabDecor.classList.add('hidden');
      activeAssetCat = which === 'decorItems' ? 'decor' : which;
      libraryHint.textContent = LIBRARY_HINTS[activeAssetCat] || LIBRARY_HINTS.decor;
      renderToybox();
    }
  });
});

function renderToybox() {
  toyGrid.innerHTML = '';
  libraryHint.textContent = LIBRARY_HINTS[activeAssetCat] || LIBRARY_HINTS.decor;
  const items = PROP_CATALOG.filter(i => i.cat === activeAssetCat);
  for (const item of items) {
    const btn = document.createElement('button');
    btn.className = 'toy-card';
    btn.innerHTML = `<span class="em">${item.emoji}</span><span>${item.name}</span>`;
    btn.addEventListener('click', () => {
      sound.ensure(); sound.pop();
      if (state.props.length >= 84) {
        const dropIdx = state.props.findIndex(x => !PROP_BY_KIND[x.kind]?.wallArt && !PROP_BY_KIND[x.kind]?.isFurniture);
        state.props.splice(dropIdx >= 0 ? dropIdx : 0, 1);
      }
      const vCfg = getVenueConfig(state.venueType);
      const hasBasement = !!vCfg.hasBasement;
      const dropFloor = vCfg.layout === 'openPark' ? 0 : getFloorForY(camera.cy, hasBasement);
      const dropX = clampXForFloor(camera.cx + (Math.random() - 0.5) * 90, dropFloor, null, vCfg.layout || 'standard');
      const fy = getFloorY(dropFloor);
      let dropY = fy - 56;
      let extra = null;
      if (item.wallArt) {
        dropY = fy - 148 + Math.round((Math.random() - 0.5) * 34);
        if (item.editableTag) {
          const who = (playerProfile?.name || 'MOKKA').toUpperCase();
          extra = { customText: `${who} ★`, customColor: who === 'MANON' ? '#c084fc' : (who === 'MARGOT' ? '#ff5e9c' : '#38bdf8') };
        }
      } else if (item.isFurniture) {
        dropY = fy - 4;
      }
      const p = makeProp(item.kind, dropX, dropY, dropFloor, true, extra);
      if (item.isFurniture) p.depthY = dropY;
      state.props.push(p);
      spawnParticle(state, p.x, p.y, 'sparkle', item.color);
      postTicker(state, item.emoji, item.wallArt
        ? (item.editableTag ? `Sprayed "${p.customText}" on the wall — tap it to customise!` : `Hung ${item.name} on the wall — drag anywhere!`)
        : `Placed ${item.name} in the room!`);
      markDirtyAndScheduleSave();
    });
    toyGrid.appendChild(btn);
  }
}

// --- Custom Spray-Can Wall Graffiti Editor Modal ---
const graffitiModal = document.getElementById('graffitiModal');
const graffitiTextInput = document.getElementById('graffitiTextInput');
const graffitiPresetsEl = document.getElementById('graffitiPresets');
const btnCloseGraffiti = document.getElementById('btnCloseGraffiti');
const btnSaveGraffiti = document.getElementById('btnSaveGraffiti');
const btnDeleteGraffiti = document.getElementById('btnDeleteGraffiti');
let editingGraffitiPropId = null;
let selectedGraffitiColor = '#ff5e9c';

function openGraffitiModal(prop) {
  editingGraffitiPropId = prop.id;
  selectedGraffitiColor = prop.customColor || '#ff5e9c';
  graffitiTextInput.value = prop.customText || 'MOKKA ★';
  document.querySelectorAll('#graffitiColors .chalk-dot').forEach(d => d.classList.toggle('active', d.dataset.col === selectedGraffitiColor));
  graffitiPresetsEl.innerHTML = '';
  ['MANON ★', 'MARGOT ♡', 'MOKKA GO!', 'ART ZONE', 'CAT CLUB', 'KEEP OUT!', 'BESTIES!', 'DREAM BIG'].forEach(tag => {
    const b = document.createElement('button');
    b.className = 'mini-btn';
    b.textContent = tag;
    b.onclick = () => { sound.pop(); graffitiTextInput.value = tag; };
    graffitiPresetsEl.appendChild(b);
  });
  graffitiModal.classList.remove('hidden');
  setTimeout(() => graffitiTextInput.focus(), 40);
}

document.querySelectorAll('#graffitiColors .chalk-dot').forEach(dot => {
  dot.addEventListener('click', () => {
    sound.pop();
    selectedGraffitiColor = dot.dataset.col;
    document.querySelectorAll('#graffitiColors .chalk-dot').forEach(d => d.classList.toggle('active', d === dot));
  });
});
btnCloseGraffiti?.addEventListener('click', () => graffitiModal.classList.add('hidden'));
graffitiModal?.addEventListener('click', (e) => { if (e.target === graffitiModal) graffitiModal.classList.add('hidden'); });
btnSaveGraffiti?.addEventListener('click', () => {
  const p = state.props.find(x => x.id === editingGraffitiPropId);
  if (p) {
    p.customText = (graffitiTextInput.value.trim() || 'MOKKA ★').slice(0, 18);
    p.customColor = selectedGraffitiColor;
    sound.sparkle();
    for (let i = 0; i < 10; i++) spawnParticle(state, p.x + (Math.random() - 0.5) * 70, p.y + (Math.random() - 0.5) * 24, 'sparkle', selectedGraffitiColor === 'rainbow' ? '#ffd166' : selectedGraffitiColor);
    postTicker(state, '🎨', `PSSSSSH! Sprayed "${p.customText}" right on the wall!`);
    markDirtyAndScheduleSave();
  }
  graffitiModal.classList.add('hidden');
});
btnDeleteGraffiti?.addEventListener('click', () => {
  const idx = state.props.findIndex(x => x.id === editingGraffitiPropId);
  if (idx >= 0) {
    state.props.splice(idx, 1);
    sound.pop();
    postTicker(state, '🧽', 'Cleaned the spray tag off the wall!');
    markDirtyAndScheduleSave();
  }
  graffitiModal.classList.add('hidden');
});

function renderDecorPanel() {
  decorPanel.innerHTML = '';
  const roofRow = document.createElement('div');
  roofRow.className = 'decor-row';
  roofRow.innerHTML = `<label>🏡 Roof Colour</label><div class="swatches"></div>`;
  const roofSw = roofRow.querySelector('.swatches');
  for (const r of ROOF_THEMES) {
    const s = document.createElement('button');
    s.className = 'swatch' + (state.worldFlags.roofTheme === r.id ? ' active' : '');
    s.style.background = r.main; s.title = r.name;
    s.onclick = () => { state.worldFlags.roofTheme = r.id; sound.sparkle(); renderDecorPanel(); markDirtyAndScheduleSave(); };
    roofSw.appendChild(s);
  }
  decorPanel.appendChild(roofRow);

  const venue = getVenueConfig(state.venueType);
  for (const rm of venue.rooms.filter(r => r.wall && r.id !== 'stairs0' && r.id !== 'stairs1' && r.id !== 'stairs_b')) {
    const row = document.createElement('div'); row.className = 'decor-row';
    row.innerHTML = `<label>🎨 ${rm.name} Tint</label><div class="swatches"></div>`;
    const sw = row.querySelector('.swatches');
    const current = state.worldFlags.roomThemes?.[rm.id];
    for (const wt of WALL_THEMES) {
      const s = document.createElement('button');
      s.className = 'swatch' + (current === wt.id ? ' active' : '');
      s.style.background = wt.wall; s.title = wt.name;
      s.onclick = () => {
        if (!state.worldFlags.roomThemes) state.worldFlags.roomThemes = {};
        state.worldFlags.roomThemes[rm.id] = wt.id;
        sound.sparkle(); renderDecorPanel(); markDirtyAndScheduleSave();
      };
      sw.appendChild(s);
    }
    decorPanel.appendChild(row);
  }
}

// --- Sims Inspector ---
const NEED_DEFS = [
  { key: 'hunger', icon: '🥐', label: 'Tummy' }, { key: 'energy', icon: '🌙', label: 'Energy' },
  { key: 'fun', icon: '✨', label: 'Fun' }, { key: 'hygiene', icon: '🫧', label: 'Clean' },
  { key: 'social', icon: '💕', label: 'Hearts' },
];

async function transferCharacterToHospital(char) {
  if (!char) return;
  const charCopy = {
    id: char.id, name: char.name, trait: char.trait, isBaby: !!char.isBaby, isPet: !!char.isPet,
    pitch: char.pitch, look: { ...char.look },
    needs: { ...char.needs }, sickTimer: Math.max(char.sickTimer || 0, 18), sugarCount: char.sugarCount || 3,
    homeName: char.homeName, assignedBedLabel: char.assignedBedLabel, backstory: char.backstory,
  };
  sound.switchClick(true);
  setTimeout(() => sound.cozyChord(), 120);
  postTicker(state, '🚑', `WEE-WOO!! Ambulance taking ${char.name} straight to Sunny Hospital!`);
  await visitIslandHouse('sunny-hospital', 'Sunny Hospital', 'sky', 'hospital');
  // Find or bring the exact patient into Sunny Hospital and tuck them onto the Exam Bed!
  let patient = state.characters.find(x => x.id === charCopy.id);
  if (!patient) {
    patient = charCopy.isPet ? makePet(charCopy) : makeCharacter({
      ...charCopy, ...(charCopy.look || {}), floor: 1, x: 420,
    });
    state.characters.push(patient);
  }
  patient.sickTimer = charCopy.sickTimer;
  patient.sugarCount = charCopy.sugarCount;
  Object.assign(patient.needs, charCopy.needs);
  const examSt = getActiveStations(state).find(s => s.id === 'examBed') || getActiveStations(state).find(s => s.id === 'bed');
  if (examSt) {
    patient.floor = examSt.floor;
    patient.x = examSt.x;
    patient.y = getFloorY(examSt.floor);
    commandToStation(state, patient, examSt.id, false, true);
  }
  state.selectedId = patient.id;
  focusCameraView(examSt?.room || 'r_up_l');
  updateInspectorUI();
  postTicker(state, '🏥', `Arrived at Sunny Hospital with ${patient.name}! Tap "Heal at Hospital" or drag Medicine to them (+15 ⭐)!`);
  markDirtyAndScheduleSave();
}

function updateInspectorUI() {
  const c = state.characters.find(x => x.id === state.selectedId);
  if (!c) { inspectorExpanded = false; inspector.classList.add('hidden'); updateCamDockVisibility(); return; }
  inspector.classList.remove('hidden');
  inspector.classList.toggle('compact', !inspectorExpanded);
  if (btnExpandInsp) btnExpandInsp.textContent = inspectorExpanded ? '▾ Less' : '⋯ More';
  updateCamDockVisibility();

  const trait = TRAITS.find(t => t.id === c.trait);
  const mood = getMoodInfo(c);
  inspBadge.textContent = c.isPet ? '🐾' : c.name.slice(0, 1).toUpperCase();
  inspBadge.style.background = c.isPet ? 'linear-gradient(135deg, #ffbe76, #ff8fb1)' : `linear-gradient(135deg, ${c.look.outfitColor}, #ff85b3)`;
  inspName.textContent = c.name;
  inspTrait.textContent = c.isPet ? '🐾 Pet' : `${trait?.emoji || ''} ${trait?.label || c.trait}`;
  inspMood.textContent = `${mood.emoji} ${mood.label}`;
  const fmtHr = (hr) => {
    const h = Math.floor(((hr % 24) + 24) % 24), m = Math.round((hr - Math.floor(hr)) * 60) % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };
  const bedInfo = !c.isPet && c.bedtimeHour != null ? ` · 🛏️ ${c.assignedBedLabel || 'Bed'} (${fmtHr(c.bedtimeHour)}–${fmtHr(c.wakeHour ?? 7.5)})` : '';
  const homeLine = c.homeName ? `🏡 ${c.homeName}${bedInfo}` : '';
  const bioLine = c.backstory ? ` — ${c.backstory}` : '';
  inspActivity.textContent = `${c.activityText || 'Relaxing'}${homeLine ? `\n${homeLine}` : ''}${bioLine}`;
  inspActivity.style.whiteSpace = 'pre-line';
  btnEditSelected.classList.toggle('hidden', c.isPet);

  // Plain-English Care Guidance Banner + slim 1-tap quick care button on the compact pill!
  const advice = getCharacterCareAdvice(state, c);
  const runCareAction = () => {
    if (!advice) return;
    sound.ensure(); sound.pop();
    if (advice.transferToHospital) {
      transferCharacterToHospital(c);
    } else if (advice.healNow || (advice.kind === 'sick' && state.venueType === 'hospital')) {
      if (advice.stationId) commandToStation(state, c, advice.stationId, false, true);
      healSickCharacter(state, c, 'Sunny Hospital Care');
      updateInspectorUI(); markDirtyAndScheduleSave();
    } else if (advice.stationId) {
      commandToStation(state, c, advice.stationId, false, true);
      const st = getActiveStations(state).find(s => s.id === advice.stationId);
      if (st) { camTarget.cx = st.x; camTarget.cy = st.y - 60; clampCamera(camTarget); }
      updateInspectorUI(); markDirtyAndScheduleSave();
    } else if (advice.chatPartnerId) {
      const partner = state.characters.find(o => o.id === advice.chatPartnerId);
      if (partner) commandChat(state, c, partner);
      updateInspectorUI(); markDirtyAndScheduleSave();
    } else if (advice.openDrawerTab) {
      toyboxDrawer.classList.remove('hidden');
      const tabBtn = toyboxDrawer.querySelector(`.drawer-tab[data-dtab="${advice.openDrawerTab}"]`);
      if (tabBtn) tabBtn.click();
      updateCamDockVisibility();
    }
  };
  if (btnQuickCare) {
    if (advice && !inspectorExpanded) {
      btnQuickCare.classList.remove('hidden');
      btnQuickCare.classList.toggle('hospital-cta', !!advice.transferToHospital);
      btnQuickCare.textContent = advice.actionLabel;
      btnQuickCare.onclick = runCareAction;
    } else {
      btnQuickCare.classList.add('hidden');
      btnQuickCare.onclick = null;
    }
  }
  if (inspCare) {
    if (advice) {
      inspCare.classList.remove('hidden');
      inspCare.classList.toggle('urgent', !!advice.urgent);
      inspCare.innerHTML = `<div class="insp-care-copy"><strong>${advice.icon} ${escapeHtml(advice.headline)}</strong><span>${escapeHtml(advice.tip)}</span></div><button class="care-cta-btn ${advice.transferToHospital ? 'hospital-cta' : ''}" id="btnCareCta">${escapeHtml(advice.actionLabel)}</button>`;
      const cta = inspCare.querySelector('#btnCareCta');
      if (cta) cta.onclick = runCareAction;
    } else {
      inspCare.classList.add('hidden');
      inspCare.innerHTML = '';
    }
  }

  inspNeeds.innerHTML = '';
  for (const nd of NEED_DEFS) {
    const val = Math.round(c.needs[nd.key]);
    const barCol = val > 62 ? '#45d19e' : (val > 34 ? '#ffd166' : '#ff7a90');
    const div = document.createElement('div'); div.className = 'need-item';
    div.innerHTML = `<div class="need-label"><span>${nd.icon} ${nd.label}</span><span>${val}%</span></div><div class="need-track"><div class="need-fill" style="width:${val}%;background:${barCol}"></div></div>`;
    inspNeeds.appendChild(div);
  }

  inspActions.innerHTML = '';
  const cmds = [];
  // Highlighted Held-Tool Action button when this character is carrying Scissors, Watering Can, Wand, Camera, or Broom!
  if (c.heldPropId) {
    const hp = state.props.find(p => p.id === c.heldPropId);
    const hdef = hp ? PROP_BY_KIND[hp.kind] : null;
    if (hdef && hdef.isTool) {
      const toolLabel = (hp.kind === 'scissors' || hp.kind === 'shears') ? 'Snip Tree / Hair!'
        : (hp.kind === 'wateringCan' ? 'Water Plant!'
        : (hp.kind === 'wand' ? 'Cast Funny Spell!'
        : (hp.kind === 'camera' ? 'Snap Polaroid!' : 'Use Tool!')));
      cmds.push({ emoji: hdef.emoji, label: toolLabel, highlight: true, fn: () => useHeldTool(state, c) });
    }
  }
  cmds.push({
    emoji: '🔍', label: 'Follow',
    fn: () => { camTarget.cx = c.x; camTarget.cy = c.y - 50; camTarget.zoom = 2.8; clampCamera(camTarget); activeRoomView = ''; updateCamButtons(); },
  });
  if (!c.isPet && state.venueType !== 'hospital') {
    cmds.push({
      emoji: '🚑',
      label: (c.sickTimer || 0) > 0 ? 'Hospital!' : 'Take to Hospital',
      highlight: (c.sickTimer || 0) > 0,
      fn: () => transferCharacterToHospital(c),
    });
  }
  const other = state.characters.find(o => o.id !== c.id);
  if (other) cmds.push({ emoji: other.isPet ? '🐾' : '💬', label: other.isPet ? `Pet ${other.name}` : `Chat ${other.name}`, fn: () => commandChat(state, c, other) });

  for (const st of getActiveStations(state)) {
    if (!st.action || st.capacity === 0) continue;
    if (st.petOnly && !c.isPet) continue;
    if (c.isPet && !st.petFriendly) continue;
    cmds.push({ emoji: st.emoji, label: st.name.split(' ')[0], fn: () => commandToStation(state, c, st.id, false, true) });
  }

  for (const cmd of cmds.slice(0, 12)) {
    const b = document.createElement('button');
    b.className = 'act-chip' + (cmd.highlight ? ' accent-pink' : '');
    b.textContent = `${cmd.emoji} ${cmd.label}`;
    b.onclick = () => { sound.ensure(); sound.pop(); cmd.fn(); updateInspectorUI(); markDirtyAndScheduleSave(); };
    inspActions.appendChild(b);
  }
}

btnExpandInsp?.addEventListener('click', () => {
  sound.ensure(); sound.pop();
  inspectorExpanded = !inspectorExpanded;
  updateInspectorUI();
});
btnCloseInsp.addEventListener('click', () => { inspectorExpanded = false; state.selectedId = null; updateInspectorUI(); });
btnEditSelected.addEventListener('click', () => { if (state.selectedId) openStudio(state.selectedId); });

// --- Expanded Character & Pet Studio ---
function openStudio(charId = null) {
  const humans = state.characters.filter(c => !c.isPet);
  studioCharId = (charId && humans.some(h => h.id === charId)) ? charId : humans[0]?.id;
  studioModal.classList.remove('hidden');
  renderStudio();
}
btnStudio.addEventListener('click', () => { sound.ensure(); sound.pop(); openStudio(state.selectedId); });
btnCloseStudio.addEventListener('click', () => { studioModal.classList.add('hidden'); markDirtyAndScheduleSave(true); });

btnAddPet.addEventListener('click', () => {
  const pets = state.characters.filter(c => c.isPet);
  if (pets.length >= 4) { postTicker(state, '🐾', 'Already 4 adorable pets here!'); return; }
  const nextSp = PET_SPECIES[pets.length % PET_SPECIES.length];
  const pet = makePet({ species: nextSp.id, name: nextSp.name, floor: 0, x: clampXForFloor(camera.cx, 0) });
  state.characters.push(pet);
  sound.meow();
  postTicker(state, nextSp.emoji, `Adopted ${nextSp.name} into ${state.worldTitle}!`);
  markDirtyAndScheduleSave();
});

btnAddChar.addEventListener('click', () => {
  const humans = state.characters.filter(c => !c.isPet);
  if (humans.length >= 8) return;
  const names = ['Coco', 'Milo', 'Zoe', 'Kiki', 'Nora', 'Toby', 'Cleo', 'Otto'];
  const unused = names.find(n => !state.characters.some(c => c.name === n)) || `Friend ${humans.length + 1}`;
  const nc = makeCharacter({
    name: unused, floor: 0, x: clampXForFloor(camera.cx, 0),
    skin: SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)],
    hairColor: HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)],
    hairStyle: HAIR_STYLES[Math.floor(Math.random() * HAIR_STYLES.length)],
    outfitStyle: OUTFIT_STYLES[Math.floor(Math.random() * OUTFIT_STYLES.length)].id,
    outfitColor: OUTFIT_COLORS[Math.floor(Math.random() * OUTFIT_COLORS.length)],
    hat: HATS[Math.floor(Math.random() * HATS.length)].id,
  });
  state.characters.push(nc); studioCharId = nc.id;
  sound.sparkle(); renderStudio(); markDirtyAndScheduleSave();
});

btnRandomLook.addEventListener('click', () => {
  const c = state.characters.find(x => x.id === studioCharId);
  if (!c || c.isPet) return;
  c.look.customized = true;
  c.look.skin = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
  c.look.hairColor = HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)];
  c.look.hairStyle = HAIR_STYLES[Math.floor(Math.random() * HAIR_STYLES.length)];
  c.look.outfitStyle = OUTFIT_STYLES[Math.floor(Math.random() * OUTFIT_STYLES.length)].id;
  c.look.outfitColor = OUTFIT_COLORS[Math.floor(Math.random() * OUTFIT_COLORS.length)];
  c.look.hat = HATS[Math.floor(Math.random() * HATS.length)].id;
  c.look.eyewear = EYEWEAR[Math.floor(Math.random() * EYEWEAR.length)].id;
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
  const c = state.characters.find(x => x.id === studioCharId); if (!c) return;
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
  const c = state.characters.find(x => x.id === studioCharId); if (!c) return;
  studioName.value = c.name;
  btnRemoveChar.disabled = state.characters.filter(x => !c.isPet).length <= 1;
  drawCharacterPortrait(studioPreviewCtx, c, studioPreview.width, studioPreview.height);

  studioControls.innerHTML = '';
  const addSwatches = (label, colors, current, onPick) => {
    const row = document.createElement('div'); row.className = 'ctrl-row';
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
    const row = document.createElement('div'); row.className = 'ctrl-row';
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

  const hasBuiltInStudio = ['mokka', 'pippa', 'boba', 'lulu', 'sunny'].includes(c.id);
  const usingStudio = !!getCharacterSpriteKey(c);
  if (hasBuiltInStudio || c.look.spriteKey) {
    addChips('Art Style', [
      { val: 'studio', label: '✨ Studio Portrait' },
      { val: 'custom', label: '🎨 Custom Dress-Up' },
    ], usingStudio ? 'studio' : 'custom', v => {
      c.look.customized = (v === 'custom');
    });
  } else {
    addChips('Studio Portrait', [
      { val: 'custom', label: '🎨 Custom' },
      { val: 'char_mokka', label: '🎀 Mokka' },
      { val: 'char_pippa', label: '👓 Pippa' },
      { val: 'char_boba',  label: '🐱 Boba' },
      { val: 'char_lulu',  label: '🎧 Lulu' },
      { val: 'char_sunny', label: '👑 Sunny' },
      { val: 'char_newton',   label: '🍎 Newton' },
      { val: 'char_curie',    label: '🧪 Curie' },
      { val: 'char_turing',   label: '⚙️ Turing' },
      { val: 'char_lovelace', label: '📜 Lovelace' },
    ], usingStudio ? (c.look.spriteKey || 'custom') : 'custom', v => {
      if (v === 'custom') { c.look.customized = true; c.look.spriteKey = null; }
      else { c.look.customized = false; c.look.spriteKey = v; }
    });
  }

  addSwatches('Skin Tone', SKIN_TONES, c.look.skin, v => { c.look.customized = true; c.look.skin = v; });
  addSwatches('Hair Colour (12)', HAIR_COLORS, c.look.hairColor, v => { c.look.customized = true; c.look.hairColor = v; });
  addChips('Hair Style (10)', HAIR_STYLES.map(s => ({ val: s, label: s[0].toUpperCase() + s.slice(1) })), c.look.hairStyle, v => { c.look.customized = true; c.look.hairStyle = v; });
  addChips('Outfit Style (8)', OUTFIT_STYLES.map(o => ({ val: o.id, label: o.label })), c.look.outfitStyle || 'jumper', v => { c.look.customized = true; c.look.outfitStyle = v; });
  addSwatches('Outfit Colour (12)', OUTFIT_COLORS, c.look.outfitColor, v => { c.look.customized = true; c.look.outfitColor = v; });
  addChips('Hats & Accessories (11)', HATS.map(h => ({ val: h.id, label: h.label })), c.look.hat, v => { c.look.customized = true; c.look.hat = v; });
  addChips('Eyewear', EYEWEAR.map(e => ({ val: e.id, label: e.label })), c.look.eyewear || 'none', v => { c.look.customized = true; c.look.eyewear = v; c.look.glasses = v !== 'none'; });
  addChips('Personality', TRAITS.map(t => ({ val: t.id, label: `${t.emoji} ${t.label}` })), c.trait, v => { c.trait = v; updateInspectorUI(); });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

// --- Main Animation Loop ---
let lastTime = performance.now();
let uiRefreshAccum = 0;

let lastRewardSeenSeq = 0;
function tick(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;
  const nowSec = now / 1000;

  // Smooth Edge Auto-Panning when dragging a character or prop while zoomed into a room!
  if (drag && drag.moved && (drag.type === 'char' || drag.type === 'prop') && camTarget.zoom > 1.05 && typeof drag.screenX === 'number') {
    const margin = 74;
    const panSpd = (540 / Math.max(0.4, viewport.scale || 1)) * dt;
    let movedCam = false;
    if (drag.screenX < margin) { camTarget.cx -= panSpd * ((margin - drag.screenX) / margin); movedCam = true; }
    else if (drag.screenX > viewW - margin) { camTarget.cx += panSpd * ((drag.screenX - (viewW - margin)) / margin); movedCam = true; }
    if (drag.screenY < margin + 40) { camTarget.cy -= panSpd * (((margin + 40) - drag.screenY) / (margin + 40)); movedCam = true; }
    else if (drag.screenY > viewH - margin) { camTarget.cy += panSpd * ((drag.screenY - (viewH - margin)) / margin); movedCam = true; }
    if (movedCam) {
      clampCamera(camTarget);
      activeRoomView = '';
      const wpt = screenToWorld(drag.screenX, drag.screenY, viewport);
      if (drag.type === 'char') {
        const c = state.characters.find(x => x.id === drag.id);
        if (c) { c.x = wpt.x + drag.offsetX; c.y = wpt.y + drag.offsetY; }
      } else if (drag.type === 'prop') {
        const p = state.props.find(x => x.id === drag.id);
        if (p) { p.x = wpt.x + drag.offsetX; p.y = wpt.y + drag.offsetY; }
      }
    }
  }

  const k = 1 - Math.exp(-10 * dt);
  camera.cx += (camTarget.cx - camera.cx) * k;
  camera.cy += (camTarget.cy - camera.cy) * k;
  camera.zoom += (camTarget.zoom - camera.zoom) * k;

  stepSimulation(state, dt);

  const remotePeersInHouse = onlinePlayers.filter(p => p.clientId !== CLIENT_ID && p.worldSlug === state.worldSlug);
  try {
    viewport = renderWorld(ctx, state, viewW, viewH, nowSec, camera, drag && drag.moved ? drag : null, remotePeersInHouse, activeRoomView);
  } catch (err) {
    console.error('renderWorld error:', err);
  }

  if (!islandOverlay.classList.contains('hidden')) {
    try {
      islandHitZones = renderIslandMap(islandCtx, viewW, viewH, nowSec, islandPlots, onlinePlayers, state.worldSlug, islandHoverSlot, islandDecor, activeArchipelagoIsland, state.worldFlags?.weather || 'sunny');
    } catch (err) {
      console.error('renderIslandMap error:', err);
    }
  }

  uiRefreshAccum += dt;
  if (uiRefreshAccum >= 0.25) {
    uiRefreshAccum = 0;
    const sky = getSkyPalette(state.timeHours);
    skyIcon.textContent = sky.icon;
    const hrs = Math.floor(state.timeHours), mins = Math.floor((state.timeHours - hrs) * 60);
    clockLabel.textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    updateWeatherUI();
    starsCount.textContent = Math.round(state.stars || 0);
    happyPct.textContent = `${getTownHappiness(state)}%`;
    if ((state.lastRewardSeq || 0) !== lastRewardSeenSeq) {
      lastRewardSeenSeq = state.lastRewardSeq || 0;
      const statsPill = document.getElementById('townStats');
      if (statsPill) {
        statsPill.classList.remove('star-pop');
        void statsPill.offsetWidth;
        statsPill.classList.add('star-pop');
        setTimeout(() => statsPill.classList.remove('star-pop'), 520);
      }
    }

    if (state.tickerSeq !== lastTickerSeq) {
      lastTickerSeq = state.tickerSeq;
      tickerEmoji.textContent = state.ticker.emoji;
      tickerText.textContent = state.ticker.text;
      tickerEl.classList.remove('faded');
      tickerEl.classList.add('pop');
      setTimeout(() => tickerEl.classList.remove('pop'), 260);
      if (window.__tickerFadeTimer) clearTimeout(window.__tickerFadeTimer);
      window.__tickerFadeTimer = setTimeout(() => tickerEl.classList.add('faded'), 4500);
    }
    if (state.selectedId) updateInspectorUI();
  }
  requestAnimationFrame(tick);
}

// --- Writable Chalkboard, Live Multi-Channel TV & Sweet Shop Pick-&-Mix Modals ---
let chalkColor = '#fff9ee';
let chalkDraftStrokes = [];
let chalkDrawingNow = false;

function redrawChalkCanvas() {
  if (!chalkCtx || !chalkCanvas) return;
  const w = chalkCanvas.width, h = chalkCanvas.height;
  chalkCtx.fillStyle = '#27483a';
  chalkCtx.fillRect(0, 0, w, h);
  for (const s of chalkDraftStrokes) {
    if (!Array.isArray(s.pts) || s.pts.length < 2) continue;
    chalkCtx.strokeStyle = s.c || '#fff9ee';
    chalkCtx.lineWidth = 4; chalkCtx.lineCap = 'round'; chalkCtx.lineJoin = 'round';
    chalkCtx.beginPath();
    s.pts.forEach(([px, py], i) => {
      if (i === 0) chalkCtx.moveTo(px * w, py * h); else chalkCtx.lineTo(px * w, py * h);
    });
    chalkCtx.stroke();
  }
  const previewTxt = (chalkTextInput?.value || '').trim();
  if (previewTxt) {
    chalkCtx.fillStyle = 'rgba(255, 249, 238, 0.92)';
    chalkCtx.font = '700 26px Fredoka, sans-serif';
    chalkCtx.textAlign = 'center'; chalkCtx.textBaseline = 'middle';
    chalkCtx.fillText(previewTxt, w / 2, h / 2);
  }
}

function openChalkboardModal() {
  if (!chalkboardModal) return;
  sound.pop();
  chalkTextInput.value = state.worldFlags.chalkText || '';
  chalkDraftStrokes = (state.worldFlags.chalkDrawing || []).map(s => ({ c: s.c, pts: s.pts.map(p => [...p]) }));
  chalkboardModal.classList.remove('hidden');
  redrawChalkCanvas();
}

if (chalkCanvas) {
  const getChalkPt = (e) => {
    const r = chalkCanvas.getBoundingClientRect();
    return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))];
  };
  chalkCanvas.addEventListener('pointerdown', (e) => {
    chalkCanvas.setPointerCapture(e.pointerId);
    chalkDrawingNow = true;
    chalkDraftStrokes.push({ c: chalkColor, pts: [getChalkPt(e)] });
    if (chalkDraftStrokes.length > 36) chalkDraftStrokes.shift();
    redrawChalkCanvas();
  });
  chalkCanvas.addEventListener('pointermove', (e) => {
    if (!chalkDrawingNow || !chalkDraftStrokes.length) return;
    const cur = chalkDraftStrokes[chalkDraftStrokes.length - 1];
    cur.pts.push(getChalkPt(e));
    if (cur.pts.length > 80) cur.pts.shift();
    redrawChalkCanvas();
  });
  const endChalk = () => { chalkDrawingNow = false; };
  chalkCanvas.addEventListener('pointerup', endChalk);
  chalkCanvas.addEventListener('pointercancel', endChalk);
}
chalkTextInput?.addEventListener('input', redrawChalkCanvas);
chalkColors?.addEventListener('click', (e) => {
  const b = e.target.closest('.chalk-dot');
  if (!b) return;
  chalkColor = b.dataset.col;
  chalkColors.querySelectorAll('.chalk-dot').forEach(x => x.classList.toggle('active', x === b));
});
btnClearChalk?.addEventListener('click', () => {
  chalkTextInput.value = '';
  chalkDraftStrokes = [];
  redrawChalkCanvas();
  sound.pop();
});
btnSaveChalk?.addEventListener('click', () => {
  state.worldFlags.chalkText = chalkTextInput.value.trim();
  state.worldFlags.chalkDrawing = chalkDraftStrokes.slice(-36);
  state.stars += 3;
  sound.sparkle();
  postTicker(state, '✏️', `Updated the chalkboard${state.worldFlags.chalkText ? `: "${state.worldFlags.chalkText}"` : ' with chalk art!'} (+3 ⭐)`);
  chalkboardModal.classList.add('hidden');
  markDirtyAndScheduleSave();
});
btnCloseChalk?.addEventListener('click', () => chalkboardModal.classList.add('hidden'));
chalkboardModal?.addEventListener('click', (e) => { if (e.target === chalkboardModal) chalkboardModal.classList.add('hidden'); });

const TV_STATIONS = [
  { ch: 0, icon: '🚀', name: 'CH 1 · Space Quest' },
  { ch: 1, icon: '🐱', name: 'CH 2 · Kitty Comedy' },
  { ch: 2, icon: '🧁', name: 'CH 3 · Mokka Bake-Off' },
  { ch: 3, icon: '📺', name: 'CH 4 · Mokka Live News' },
  { ch: 4, icon: '🐳', name: 'CH 5 · Ocean Planet' },
  { ch: 5, icon: '🩰', name: 'CH 6 · Ballet Stage' },
];

function renderTvModal() {
  if (!tvChannelGrid) return;
  const on = state.worldFlags.tvOn !== false;
  const cur = (state.worldFlags.tvChannel || 0) % TV_STATIONS.length;
  tvChannelGrid.innerHTML = '';
  for (const s of TV_STATIONS) {
    const b = document.createElement('button');
    b.className = 'tv-ch-btn' + (on && cur === s.ch ? ' active' : '');
    b.innerHTML = `<span style="font-size:20px">${s.icon}</span><span>${s.name}</span>`;
    b.addEventListener('click', () => {
      state.worldFlags.tvOn = true;
      state.worldFlags.tvChannel = s.ch;
      sound.switchClick(true);
      postTicker(state, s.icon, `TV switched to ${s.name}!`);
      renderTvModal();
      markDirtyAndScheduleSave();
    });
    tvChannelGrid.appendChild(b);
  }
  tvStatusLabel.textContent = on ? `On Air: ${TV_STATIONS[cur].name} ${TV_STATIONS[cur].icon}` : 'TV is currently OFF';
  btnTvPower.textContent = on ? '⏻ Switch Off' : '⏻ Switch On';
}
function openTvModal() {
  if (!tvModal) return;
  sound.pop();
  renderTvModal();
  tvModal.classList.remove('hidden');
}
btnTvPower?.addEventListener('click', () => {
  state.worldFlags.tvOn = !state.worldFlags.tvOn;
  sound.switchClick(state.worldFlags.tvOn);
  renderTvModal();
  markDirtyAndScheduleSave();
});
btnCloseTv?.addEventListener('click', () => tvModal.classList.add('hidden'));
tvModal?.addEventListener('click', (e) => { if (e.target === tvModal) tvModal.classList.add('hidden'); });

const SWEET_SHOP_KINDS = ['gummyBears', 'lollipop', 'bonbon', 'truffle', 'marshmallow', 'macaron', 'liquorice', 'sourWorms', 'cotton', 'icecream'];
let candyTargetCharId = 'drop';
let activeCandyStation = null;

function renderCandyModal() {
  if (!candyWhoBar || !candyGrid) return;
  candyWhoBar.innerHTML = '';
  const dropBtn = document.createElement('button');
  dropBtn.className = 'candy-who-btn' + (candyTargetCharId === 'drop' ? ' active' : '');
  dropBtn.textContent = '🛍️ Place in Shop';
  dropBtn.addEventListener('click', () => { candyTargetCharId = 'drop'; renderCandyModal(); });
  candyWhoBar.appendChild(dropBtn);

  for (const c of state.characters) {
    if (c.isPet) continue;
    const b = document.createElement('button');
    const isSick = (c.sickTimer || 0) > 0;
    b.className = 'candy-who-btn' + (candyTargetCharId === c.id ? ' active' : '') + (isSick ? ' sick' : '');
    b.textContent = isSick ? `🤢 ${c.name} (Sick!)` : `😋 ${c.name} (${c.sugarCount || 0}/3)`;
    b.addEventListener('click', () => { candyTargetCharId = c.id; renderCandyModal(); });
    candyWhoBar.appendChild(b);
  }

  candyGrid.innerHTML = '';
  for (const kind of SWEET_SHOP_KINDS) {
    const def = PROP_CATALOG.find(p => p.kind === kind);
    if (!def) continue;
    const card = document.createElement('button');
    card.className = 'candy-card';
    card.innerHTML = `<span class="candy-emo">${def.emoji}</span><span>${def.name}</span>`;
    card.addEventListener('click', () => {
      const targetChar = candyTargetCharId !== 'drop' ? state.characters.find(c => c.id === candyTargetCharId) : null;
      const sx = activeCandyStation ? activeCandyStation.x : 340;
      const sy = activeCandyStation ? activeCandyStation.y - 60 : getFloorY(0) - 40;
      const fl = activeCandyStation ? activeCandyStation.floor : 0;
      const np = makeProp(kind, sx + (Math.random() - 0.5) * 90, sy, fl);
      if (targetChar) {
        state.props.push(np);
        givePropToCharacter(state, np, targetChar);
        renderCandyModal();
      } else {
        if (state.props.length >= 48) state.props.shift();
        np.vy = -120;
        state.props.push(np);
        sound.pop();
        postTicker(state, def.emoji, `Picked ${def.name} from the glass jar — drag it to any friend!`);
      }
      markDirtyAndScheduleSave();
    });
    candyGrid.appendChild(card);
  }
}

function openCandyModal(st) {
  if (!candyModal) return;
  activeCandyStation = st;
  if (state.selectedId && state.characters.some(c => c.id === state.selectedId && !c.isPet)) {
    candyTargetCharId = state.selectedId;
  }
  sound.pop();
  renderCandyModal();
  candyModal.classList.remove('hidden');
}
btnCloseCandy?.addEventListener('click', () => candyModal.classList.add('hidden'));
candyModal?.addEventListener('click', (e) => { if (e.target === candyModal) candyModal.classList.add('hidden'); });

// Boot!
window.__mokkaDebug = () => ({
  state, camera, camTarget, viewport, activeRoomView, activeArchipelagoIsland,
  stations: getActiveStations(state),
  visit: (slug, title, roof, vt) => visitIslandHouse(slug, title, roof, vt),
  focus: (viewId) => focusCameraView(viewId),
  openIsland: () => openIslandMap(),
});
loadRoomAssets();
buildCamRooms();
focusCameraView('town');
renderToybox();
renderDecorPanel();
initCloudSync();
requestAnimationFrame(tick);
