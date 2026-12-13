// Mokka Island Multiplayer & Cloud Persistence (Firebase Realtime Database)
// Reuses the shared free family RTDB backend (owlq/ARCADE2026/mokkabo).
// Nicknames and world names only — zero personal data.

const DB = 'https://wizard-chess-manon-default-rtdb.europe-west1.firebasedatabase.app/owlq/ARCADE2026/mokkabo';
const ACTIVE_WORLD_KEY = 'mokka_boca_world_slug_v1';
const LOCAL_PREFIX     = 'mokka_boca_cache_v1_';
const PLAYER_KEY       = 'mokka_boca_player_v1';
const ARCADE_NAME_KEY  = 'arcade.name';

export const CLIENT_ID = `c_${Math.random().toString(36).slice(2, 9)}`;

export const PLAYER_PRESETS = [
  { name: 'Margot', emoji: '🌸', color: '#ff7eb6' },
  { name: 'Manon',  emoji: '🦋', color: '#9b82e3' },
  { name: 'Daddy',  emoji: '☕', color: '#54bd9f' },
];

// 5-Island To-Scale Mokka Archipelago + World Map Overview!
export const ARCHIPELAGO_ISLANDS = [
  { id: 'overview', name: 'World Map',       emoji: '🌍', isOverview: true, subtitle: 'Aerial view of the entire 5-island Mokka Archipelago — tap any island to sail there!' },
  { id: 'town',     name: 'Mokka Town',      emoji: '🏝️', mapKey: 'island_map',          hasTrain: true,  subtitle: 'Cosy homes, shops, theme park & scenic steam railway!' },
  { id: 'capitals', name: 'Grand Capitals',  emoji: '🏛️', mapKey: 'island_capitals_map', hasTrain: false, subtitle: 'Buckingham Palace, Le Louvre, Petit Trianon, Botanique & Trinity College!' },
  { id: 'alpine',   name: 'Alps & Coast',    emoji: '🏔️', mapKey: 'island_alpine_map',   hasTrain: false, subtitle: 'St. Anton Ski Chalet, Castle Dracula, Church, Panopticon & Lighthouse!' },
  { id: 'manon',    name: "Manon's Island",  emoji: '🦋', mapKey: 'island_map',          hasTrain: false, isCustomIsland: true, subtitle: "Manon's own private island — 6 empty plots ready to build anything!" },
  { id: 'margot',   name: "Margot's Island", emoji: '🌸', mapKey: 'island_map',          hasTrain: false, isCustomIsland: true, subtitle: "Margot's own private island — 6 empty plots ready to build anything!" },
];

// 21 Spacious, To-Scale Landmarks & Build Plots across the 3-Island Mokka Archipelago!
export const ISLAND_PLOT_SLOTS = [
  // === ISLAND 1: MOKKA TOWN & COVE (8 spacious plots + Scenic Steam Railway!) ===
  {
    slotId: 'plot_margot', island: 'town', x: 0.315, y: 0.365, scale: 0.96, zone: 'Hillside Lane',
    defaultBuilt: {
      slug: 'margot-house', title: "Margot's House", owner: 'Margot',
      roofTheme: 'coral', style: 'villa', venueType: 'villa',
    },
  },
  {
    slotId: 'plot_manon', island: 'town', x: 0.515, y: 0.415, scale: 1.12, zone: 'Town Square',
    defaultBuilt: {
      slug: 'manon-house', title: "Manon's Palladio", owner: 'Manon',
      roofTheme: 'coral', style: 'palladian', venueType: 'palladian',
    },
  },
  {
    slotId: 'plot_littleshop', island: 'town', x: 0.715, y: 0.445, scale: 0.96, zone: 'Skid Row Corner',
    defaultBuilt: {
      slug: 'little-shop', title: 'Little Shop', owner: 'Town',
      roofTheme: 'mint', style: 'littleshop', venueType: 'littleshop',
    },
  },
  {
    slotId: 'plot_park', island: 'town', x: 0.255, y: 0.575, scale: 1.24, zone: 'Riverfront Park',
    defaultBuilt: {
      slug: 'mokka-park', title: 'Theme Park', owner: 'Town',
      roofTheme: 'berry', style: 'park', venueType: 'park',
    },
  },
  {
    slotId: 'plot_sweetshop', island: 'town', x: 0.455, y: 0.585, scale: 0.95, zone: 'Candy Lane',
    defaultBuilt: {
      slug: 'sweet-shop', title: 'Sweet Shop', owner: 'Town',
      roofTheme: 'berry', style: 'sweetshop', venueType: 'sweetshop',
    },
  },
  {
    slotId: 'plot_beach', island: 'town', x: 0.485, y: 0.765, scale: 1.05, zone: 'Sunny Beach',
    defaultBuilt: {
      slug: 'bauhaus-villa', title: 'Bauhaus Villa', owner: 'Town',
      roofTheme: 'sky', style: 'bauhaus', venueType: 'bauhaus',
    },
  },
  {
    slotId: 'plot_meadow', island: 'town', x: 0.715, y: 0.725, scale: 1.12, zone: 'Clover Plaza',
    defaultBuilt: {
      slug: 'hundertwasser-house', title: 'Hundertwasser', owner: 'Town',
      roofTheme: 'gold', style: 'hundertwasser', venueType: 'hundertwasser',
    },
  },
  {
    slotId: 'plot_cove', island: 'town', x: 0.185, y: 0.785, scale: 1.04, zone: 'Cove Overlook',
    defaultBuilt: {
      slug: 'dad-house', title: "Dad's Overlook", owner: 'Daddy',
      roofTheme: 'coral', style: 'villa', venueType: 'villa',
    },
  },
  {
    slotId: 'plot_nursery', island: 'town', x: 0.618, y: 0.832, scale: 1.02, zone: 'Nursery Plaza',
    defaultBuilt: {
      slug: 'mokka-nursery', title: 'Baby Nursery', owner: 'Town',
      roofTheme: 'berry', style: 'nursery', venueType: 'nursery',
    },
  },

  // === ISLAND 2: GRAND CAPITALS & GARDENS ISLE (7 To-Scale European Landmarks!) ===
  {
    slotId: 'plot_palace', island: 'capitals', x: 0.275, y: 0.315, scale: 1.44, zone: 'Buckingham Terrace',
    defaultBuilt: {
      slug: 'royal-palace', title: 'Royal Palace', owner: 'Town',
      roofTheme: 'gold', style: 'palace', venueType: 'palace',
    },
  },
  {
    slotId: 'plot_trinity', island: 'capitals', x: 0.505, y: 0.225, scale: 1.32, zone: 'Cambridge River',
    defaultBuilt: {
      slug: 'trinity-college', title: 'Trinity College', owner: 'Town',
      roofTheme: 'gold', style: 'trinity', venueType: 'trinity',
    },
  },
  {
    slotId: 'plot_trianon', island: 'capitals', x: 0.725, y: 0.285, scale: 1.08, zone: 'Versailles Grove',
    defaultBuilt: {
      slug: 'petit-trianon', title: 'Petit Trianon', owner: 'Town',
      roofTheme: 'mint', style: 'trianon', venueType: 'trianon',
    },
  },
  {
    slotId: 'plot_botanique', island: 'capitals', x: 0.805, y: 0.485, scale: 1.24, zone: 'Botanical Terrace',
    defaultBuilt: {
      slug: 'jardin-botanique', title: 'Le Botanique', owner: 'Town',
      roofTheme: 'mint', style: 'botanique', venueType: 'botanique',
    },
  },
  {
    slotId: 'plot_louvre', island: 'capitals', x: 0.245, y: 0.685, scale: 1.42, zone: 'Cour Napoléon',
    defaultBuilt: {
      slug: 'le-louvre', title: 'Le Louvre', owner: 'Town',
      roofTheme: 'gold', style: 'louvre', venueType: 'louvre',
    },
  },
  {
    slotId: 'plot_hospital', island: 'capitals', x: 0.535, y: 0.765, scale: 1.12, zone: 'Canal Quay',
    defaultBuilt: {
      slug: 'sunny-hospital', title: 'Sunny Hospital', owner: 'Town',
      roofTheme: 'sky', style: 'hospital', venueType: 'hospital',
    },
  },
  {
    slotId: 'plot_school', island: 'capitals', x: 0.785, y: 0.695, scale: 1.12, zone: 'Academy Terrace',
    defaultBuilt: {
      slug: 'mokka-academy', title: 'Mokka Academy', owner: 'Town',
      roofTheme: 'gold', style: 'school', venueType: 'school',
    },
  },

  // === ISLAND 3: ALPS & GOTHIC COAST ISLE (5 Dramatic Landmarks + Alpine Build Plot!) ===
  {
    slotId: 'plot_skichalet', island: 'alpine', x: 0.225, y: 0.625, scale: 1.22, zone: 'Arlberg Ski Peak',
    defaultBuilt: {
      slug: 'st-anton-chalet', title: 'St. Anton Ski', owner: 'Town',
      roofTheme: 'coral', style: 'skichalet', venueType: 'skichalet',
    },
  },
  {
    slotId: 'plot_dracula', island: 'alpine', x: 0.495, y: 0.295, scale: 1.38, zone: 'Transylvania Crag',
    defaultBuilt: {
      slug: 'dracula-castle', title: "Dracula's Castle", owner: 'Town',
      roofTheme: 'lavender', style: 'dracula', venueType: 'dracula',
    },
  },
  {
    slotId: 'plot_church', island: 'alpine', x: 0.425, y: 0.505, scale: 0.98, zone: 'Alpine Valley',
    defaultBuilt: {
      slug: 'mokka-church', title: 'Village Church', owner: 'Town',
      roofTheme: 'coral', style: 'church', venueType: 'church',
    },
  },
  {
    slotId: 'plot_panopticon', island: 'alpine', x: 0.735, y: 0.415, scale: 1.22, zone: 'Cliff Fortress',
    defaultBuilt: {
      slug: 'panopticon-prison', title: 'Panopticon', owner: 'Town',
      roofTheme: 'coral', style: 'panopticon', venueType: 'panopticon',
    },
  },
  {
    slotId: 'plot_lighthouse', island: 'alpine', x: 0.805, y: 0.595, scale: 1.22, zone: 'Eddystone Headland',
    defaultBuilt: {
      slug: 'mokka-lighthouse', title: 'Lighthouse', owner: 'Town',
      roofTheme: 'coral', style: 'lighthouse', venueType: 'lighthouse',
    },
  },
  {
    slotId: 'plot_alpine_meadow', island: 'alpine', x: 0.505, y: 0.745, scale: 1.08, zone: 'Moonlit Hollow',
    defaultBuilt: {
      slug: 'spooky-graveyard', title: 'Spooky Graveyard', owner: 'Town',
      roofTheme: 'lavender', style: 'graveyard', venueType: 'graveyard',
    },
  },

  // === ISLAND 4: MANON'S ISLAND (6 spacious empty plots ready to build!) ===
  { slotId: 'plot_manon_1', island: 'manon', x: 0.25, y: 0.34, scale: 1.04, zone: 'Lavender Cove',    defaultBuilt: null },
  { slotId: 'plot_manon_2', island: 'manon', x: 0.50, y: 0.28, scale: 1.08, zone: 'Butterfly Hill',   defaultBuilt: null },
  { slotId: 'plot_manon_3', island: 'manon', x: 0.75, y: 0.35, scale: 1.04, zone: 'Starlight Terrace',defaultBuilt: null },
  { slotId: 'plot_manon_4', island: 'manon', x: 0.26, y: 0.65, scale: 1.06, zone: 'Orchard Meadow',   defaultBuilt: null },
  { slotId: 'plot_manon_5', island: 'manon', x: 0.52, y: 0.62, scale: 1.10, zone: 'Crystal Square',   defaultBuilt: null },
  { slotId: 'plot_manon_6', island: 'manon', x: 0.76, y: 0.68, scale: 1.04, zone: 'Sunset Pier',      defaultBuilt: null },

  // === ISLAND 5: MARGOT'S ISLAND (6 spacious empty plots ready to build!) ===
  { slotId: 'plot_margot_1', island: 'margot', x: 0.24, y: 0.35, scale: 1.04, zone: 'Blossom Bay',     defaultBuilt: null },
  { slotId: 'plot_margot_2', island: 'margot', x: 0.50, y: 0.29, scale: 1.08, zone: 'Rainbow Ridge',   defaultBuilt: null },
  { slotId: 'plot_margot_3', island: 'margot', x: 0.76, y: 0.34, scale: 1.04, zone: 'Bunny Meadow',    defaultBuilt: null },
  { slotId: 'plot_margot_4', island: 'margot', x: 0.25, y: 0.66, scale: 1.06, zone: 'Coral Beach',     defaultBuilt: null },
  { slotId: 'plot_margot_5', island: 'margot', x: 0.51, y: 0.63, scale: 1.10, zone: 'Cupcake Knoll',   defaultBuilt: null },
  { slotId: 'plot_margot_6', island: 'margot', x: 0.75, y: 0.67, scale: 1.04, zone: 'Dolphin Point',   defaultBuilt: null },
];

export function slugifyWorld(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24) || 'margot-house';
}

export function getPlayerProfile() {
  try {
    const raw = localStorage.getItem(PLAYER_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && p.name) return p;
    }
    const arcadeName = localStorage.getItem(ARCADE_NAME_KEY);
    if (arcadeName) {
      const match = PLAYER_PRESETS.find(x => x.name.toLowerCase() === arcadeName.toLowerCase());
      return match || { name: arcadeName.slice(0, 14), emoji: '✨', color: '#ffd166' };
    }
  } catch { /* ignore */ }
  return PLAYER_PRESETS[0];
}

export function setPlayerProfile(name) {
  const clean = String(name || '').trim().slice(0, 14) || 'Margot';
  const match = PLAYER_PRESETS.find(x => x.name.toLowerCase() === clean.toLowerCase());
  const prof = match || { name: clean, emoji: '✨', color: '#64a6e6' };
  try {
    localStorage.setItem(PLAYER_KEY, JSON.stringify(prof));
  } catch { /* ignore */ }
  return prof;
}

export function getActiveWorldSlug() {
  try {
    const param = new URLSearchParams(window.location.search).get('world');
    if (param) return slugifyWorld(param);
    return localStorage.getItem(ACTIVE_WORLD_KEY) || 'margot-house';
  } catch {
    return 'margot-house';
  }
}

export function setActiveWorldSlug(slug) {
  const clean = slugifyWorld(slug);
  try { localStorage.setItem(ACTIVE_WORLD_KEY, clean); } catch { /* ignore */ }
  return clean;
}

export function saveLocalWorld(slug, snapshot) {
  try { localStorage.setItem(LOCAL_PREFIX + slug, JSON.stringify(snapshot)); } catch { /* ignore */ }
}

export function loadLocalWorld(slug) {
  try {
    const raw = localStorage.getItem(LOCAL_PREFIX + slug);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

// Fetch the full shared island plots + live online players
export async function loadIslandState() {
  const [plotsRes, idxRes, presRes] = await Promise.all([
    fetch(`${DB}/island/plots.json`, { cache: 'no-store' }),
    fetch(`${DB}/index.json`, { cache: 'no-store' }),
    fetch(`${DB}/island/presence.json`, { cache: 'no-store' }),
  ]);

  const savedPlots = (plotsRes.ok ? await plotsRes.json() : null) || {};
  const idx        = (idxRes.ok ? await idxRes.json() : null) || {};
  const presRaw    = (presRes.ok ? await presRes.json() : null) || {};

  // Build merged plot list (defaults + cloud custom plots + any legacy index worlds)
  const plots = ISLAND_PLOT_SLOTS.map(slot => {
    const cloudPlot = savedPlots[slot.slotId];
    const info = cloudPlot || slot.defaultBuilt;
    if (!info) return { ...slot, built: null };
    const meta = idx[info.slug] || {};
    return {
      ...slot,
      built: {
        slug: info.slug,
        title: meta.title || info.title,
        owner: info.owner || 'Family',
        roofTheme: meta.roofTheme || info.roofTheme || 'coral',
        style: info.style || 'villa',
        venueType: meta.venueType || info.venueType || info.style || 'villa',
        chars: meta.chars || 6,
        stars: meta.stars || 25,
        updatedAt: meta.updatedAt || info.updatedAt || 0,
      },
    };
  });

  // Active players seen within last 22 seconds
  const now = Date.now();
  const onlinePlayers = Object.entries(presRaw)
    .filter(([, v]) => v && typeof v.updatedAt === 'number' && (now - v.updatedAt) < 22000)
    .map(([cid, v]) => ({ clientId: cid, ...v }));

  return { plots, onlinePlayers };
}

export async function claimIslandPlot(slotId, { title, owner, roofTheme, style, venueType }) {
  const slug = slugifyWorld(title);
  const rec = {
    slug,
    title: String(title || 'New House').trim().slice(0, 22),
    owner: String(owner || 'Family').trim().slice(0, 14),
    roofTheme: roofTheme || 'coral',
    style: style || venueType || 'villa',
    venueType: venueType || style || 'villa',
    updatedAt: Date.now(),
  };
  await fetch(`${DB}/island/plots/${slotId}.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(rec),
  });
  return rec;
}

export async function loadCloudWorld(slug) {
  const clean = slugifyWorld(slug);
  const res = await fetch(`${DB}/worlds/${clean}.json`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data && typeof data === 'object') {
    saveLocalWorld(clean, data);
    return data;
  }
  return null;
}

export async function saveCloudWorld(slug, snapshot) {
  const clean = slugifyWorld(slug);
  const stamped = {
    ...snapshot,
    worldSlug: clean,
    updatedAt: Date.now(),
    updatedBy: CLIENT_ID,
  };
  saveLocalWorld(clean, stamped);

  const meta = {
    title: stamped.worldTitle || clean,
    venueType: stamped.venueType || 'villa',
    roofTheme: stamped.worldFlags?.roofTheme || 'coral',
    chars: Array.isArray(stamped.characters) ? stamped.characters.length : 0,
    stars: Math.round(stamped.stars || 0),
    updatedAt: stamped.updatedAt,
  };

  const [wRes, iRes] = await Promise.all([
    fetch(`${DB}/worlds/${clean}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(stamped),
    }),
    fetch(`${DB}/index/${clean}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(meta),
    }),
  ]);
  if (!wRes.ok || !iRes.ok) throw new Error('Cloud save failed');
  return stamped;
}

// --- Live Co-Op Presence, Guest Cursors & Island Waves ---
export async function heartbeatPresence(playerProfile, worldSlug, worldTitle, cursor = null) {
  const payload = {
    player: playerProfile.name,
    emoji: playerProfile.emoji || '✨',
    color: playerProfile.color || '#ff7eb6',
    worldSlug,
    worldTitle,
    cursorX: cursor ? Math.round(cursor.x) : null,
    cursorY: cursor ? Math.round(cursor.y) : null,
    dragging: !!cursor?.dragging,
    updatedAt: Date.now(),
  };
  try {
    await fetch(`${DB}/island/presence/${CLIENT_ID}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch { /* offline ok */ }
}

export async function pollMultiplayer(worldSlug) {
  const [presRes, waveRes, worldRes] = await Promise.all([
    fetch(`${DB}/island/presence.json`, { cache: 'no-store' }),
    fetch(`${DB}/island/waves/latest.json`, { cache: 'no-store' }),
    fetch(`${DB}/worlds/${slugifyWorld(worldSlug)}.json`, { cache: 'no-store' }),
  ]);
  const now = Date.now();
  const presRaw = (presRes.ok ? await presRes.json() : null) || {};
  const onlinePlayers = Object.entries(presRaw)
    .filter(([, v]) => v && typeof v.updatedAt === 'number' && (now - v.updatedAt) < 22000)
    .map(([cid, v]) => ({ clientId: cid, ...v }));

  const wave = waveRes.ok ? await waveRes.json() : null;
  const world = worldRes.ok ? await worldRes.json() : null;
  return { onlinePlayers, wave, world };
}

export async function sendIslandWave(playerProfile, worldTitle, emoji = '👋') {
  const payload = {
    id: `w_${Date.now()}_${CLIENT_ID}`,
    fromClient: CLIENT_ID,
    player: playerProfile.name,
    emoji,
    worldTitle,
    at: Date.now(),
  };
  try {
    await fetch(`${DB}/island/waves/latest.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch { /* offline ok */ }
  return payload;
}

const ISLAND_DECOR_KEY = 'mokka_island_decor_v1';

export async function loadIslandDecor() {
  try {
    const res = await fetch(`${DB}/island/decor.json`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        try { localStorage.setItem(ISLAND_DECOR_KEY, JSON.stringify(data)); } catch {}
        return data;
      }
    }
  } catch { /* fallback local */ }
  try {
    const raw = localStorage.getItem(ISLAND_DECOR_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export async function saveIslandDecor(items) {
  const clean = (items || []).slice(-60);
  try { localStorage.setItem(ISLAND_DECOR_KEY, JSON.stringify(clean)); } catch {}
  try {
    await fetch(`${DB}/island/decor.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(clean),
    });
  } catch { /* offline ok */ }
  return clean;
}
