// Cloud world persistence using the shared family Firebase Realtime Database
// (same free RTDB backend used by Painting Rooms, Wizard Chess, and Owl Quest).
// Uses nicknames/world names only — never personal data.

const DB = 'https://wizard-chess-manon-default-rtdb.europe-west1.firebasedatabase.app/owlq/ARCADE2026/mokkabo';
const ACTIVE_WORLD_KEY = 'mokka_boca_world_slug_v1';
const LOCAL_PREFIX = 'mokka_boca_cache_v1_';

export function slugifyWorld(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24) || 'margot-house';
}

export function getActiveWorldSlug() {
  try {
    return localStorage.getItem(ACTIVE_WORLD_KEY) || 'margot-house';
  } catch {
    return 'margot-house';
  }
}

export function setActiveWorldSlug(slug) {
  const clean = slugifyWorld(slug);
  try {
    localStorage.setItem(ACTIVE_WORLD_KEY, clean);
  } catch { /* private mode */ }
  return clean;
}

export function saveLocalWorld(slug, snapshot) {
  try {
    localStorage.setItem(LOCAL_PREFIX + slug, JSON.stringify(snapshot));
  } catch { /* quota */ }
}

export function loadLocalWorld(slug) {
  try {
    const raw = localStorage.getItem(LOCAL_PREFIX + slug);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function listCloudWorlds() {
  const res = await fetch(`${DB}/index.json`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data || typeof data !== 'object') return [];
  return Object.entries(data)
    .filter(([, v]) => v && typeof v.title === 'string')
    .map(([slug, v]) => ({
      slug,
      title: v.title,
      chars: v.chars || 0,
      updatedAt: v.updatedAt || 0,
    }))
    .sort((a, b) => b.updatedAt - a.updatedAt);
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
  };
  saveLocalWorld(clean, stamped);

  const meta = {
    title: stamped.worldTitle || clean,
    chars: Array.isArray(stamped.characters) ? stamped.characters.length : 0,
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
