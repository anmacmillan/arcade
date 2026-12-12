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

// 9 scenic plots aligned to assets/island_world_map.jpg (1344x756) — 8 iconic built worlds + 1 open buildable cove plot!
export const ISLAND_PLOT_SLOTS = [
  {
    slotId: 'plot_margot', x: 0.335, y: 0.415, zone: 'Hillside Lane',
    defaultBuilt: {
      slug: 'margot-house', title: "Margot's House", owner: 'Margot',
      roofTheme: 'coral', style: 'villa', venueType: 'villa',
    },
  },
  {
    slotId: 'plot_manon', x: 0.468, y: 0.492, zone: 'Town Square',
    defaultBuilt: {
      slug: 'manon-house', title: "Manon's Palladio", owner: 'Manon',
      roofTheme: 'coral', style: 'palladian', venueType: 'palladian',
    },
  },
  {
    slotId: 'plot_school', x: 0.585, y: 0.405, zone: 'Academy Ridge',
    defaultBuilt: {
      slug: 'mokka-academy', title: 'Mokka Academy', owner: 'Town',
      roofTheme: 'gold', style: 'school', venueType: 'school',
    },
  },
  {
    slotId: 'plot_hospital', x: 0.728, y: 0.478, zone: 'Lighthouse Clinic',
    defaultBuilt: {
      slug: 'sunny-hospital', title: 'Sunny Hospital', owner: 'Town',
      roofTheme: 'sky', style: 'hospital', venueType: 'hospital',
    },
  },
  {
    slotId: 'plot_park', x: 0.305, y: 0.592, zone: 'Riverfront Park',
    defaultBuilt: {
      slug: 'mokka-park', title: 'Theme Park', owner: 'Town',
      roofTheme: 'berry', style: 'park', venueType: 'park',
    },
  },
  {
    slotId: 'plot_haunted', x: 0.745, y: 0.692, zone: 'Whisper Court',
    defaultBuilt: {
      slug: 'haunted-manor', title: 'Haunted Manor', owner: 'Town',
      roofTheme: 'lavender', style: 'haunted', venueType: 'haunted',
    },
  },
  {
    slotId: 'plot_beach', x: 0.458, y: 0.698, zone: 'Sunny Beach',
    defaultBuilt: {
      slug: 'bauhaus-villa', title: 'Bauhaus Villa', owner: 'Town',
      roofTheme: 'sky', style: 'bauhaus', venueType: 'bauhaus',
    },
  },
  {
    slotId: 'plot_meadow', x: 0.605, y: 0.815, zone: 'Clover Plaza',
    defaultBuilt: {
      slug: 'hundertwasser-house', title: 'Hundertwasser', owner: 'Town',
      roofTheme: 'gold', style: 'hundertwasser', venueType: 'hundertwasser',
    },
  },
  { slotId: 'plot_cove', x: 0.20, y: 0.78, zone: 'Cove Overlook', defaultBuilt: null },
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
