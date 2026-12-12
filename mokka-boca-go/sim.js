// Sims-style Living Neighbourhood Engine (v2):
// Multi-building pathfinding (Villa <-> Garden <-> Mokka Café & Rooftop Terrace),
// personality-driven utility AI, Toca micro-interactions, Town Stars & Happiness.

import {
  WORLD_W, STATIONS, STATION_BY_ID, PROP_BY_KIND, SURFACES,
  FLOOR_0_Y, FLOOR_1_Y,
  VILLA_LEFT, VILLA_RIGHT, CAFE_LEFT, CAFE_RIGHT,
  VILLA_STAIR_BOT_X, VILLA_STAIR_TOP_X, CAFE_STAIR_BOT_X, CAFE_STAIR_TOP_X,
  getFloorForY, getFloorY, getBuildingAt, clampXForFloor, getRoomAt
} from './world.js';
import { sound } from './audio.js';

export const TRAITS = [
  { id: 'foodie',   label: 'Foodie',   emoji: '🥞', loves: ['cook', 'snack', 'eat', 'barista', 'pastry'] },
  { id: 'creative', label: 'Creative', emoji: '🎨', loves: ['paint', 'dressup', 'garden', 'stargaze'] },
  { id: 'playful',  label: 'Playful',  emoji: '🫧', loves: ['dance', 'swing', 'bath', 'watch'] },
  { id: 'cosy',     label: 'Cosy',     emoji: '📚', loves: ['read', 'lounge', 'sleep', 'sunbathe'] },
  { id: 'social',   label: 'Chatty',   emoji: '💬', loves: ['chat', 'cafeChat', 'dance', 'barista'] },
];

export const SKIN_TONES   = ['#ffe0c8', '#f5c7a3', '#e2a67c', '#c68358', '#8d5535', '#643a24'];
export const HAIR_COLORS  = ['#3b2720', '#8c5330', '#eab543', '#d9534f', '#ff7fb6', '#69b3ff', '#9c7bff', '#38b593'];
export const OUTFIT_COLORS= ['#ff7eb6', '#ffd166', '#6ec6ff', '#7ce2c3', '#b392ff', '#ff9a76', '#ff6b6b', '#52c48c'];
export const HAIR_STYLES  = ['bob', 'pigtails', 'curly', 'spiky', 'bun', 'long'];
export const HATS         = ['none', 'bow', 'crown', 'beanie', 'catEars', 'flower'];
export const CHAT_TOPICS  = ['🐱', '🥞', '🌈', '⭐', '☕', '🧁', '🦄', '🎨', '🫧', '🔭'];

const POSTCARDS = [
  'Postcard from Antwerp: Mokka Café won Cutest Bakery! (+5 ⭐)',
  'Neighbour note: Your garden tulips look magical today! (+5 ⭐)',
  'Mayor of Mokka Town: Street Happiness is glowing! (+5 ⭐)',
  'Special delivery: Fresh sprinkles for the pancake stove! (+5 ⭐)',
];

let nextUid = 1;

export function createDefaultState(worldSlug = 'margot-house', worldTitle = "Margot's Town") {
  return {
    worldSlug,
    worldTitle,
    stars: 25,
    timeHours: 9.5,
    speed: 1,
    freeWill: true,
    selectedId: null,
    worldFlags: {
      lampOn: false,
      curtainsClosed: false,
      wardrobeOpen: false,
      bathFull: true,
      sinkRunning: 0,
      toiletFlush: 0,
      fridgeOpen: false,
      toasterPop: 0,
      tvOn: true,
      tvChannel: 0,
      radioOn: false,
      espressoSteam: 0,
      mailboxFlag: true,
      flowerBloom: 0.55,
      roofTheme: 'coral',
      roomThemes: {
        bedroom: 'strawberry',
        bath: 'mint',
        kitchen: 'butter',
        living: 'peach',
        cafe: 'butter',
      },
      easelStrokes: [
        { x: 0.28, y: 0.68, r: 10, c: '#7ce2c3' },
        { x: 0.58, y: 0.44, r: 12, c: '#ffd166' },
        { x: 0.72, y: 0.62, r: 8,  c: '#ff7eb6' },
      ],
    },
    ambient: {
      scooterX: -140,
      scooterDir: 1,
      scooterCooldown: 6,
      birds: [
        { x: 220, y: 95, vx: 22, phase: 0 },
        { x: 960, y: 74, vx: 18, phase: 2.1 },
      ],
    },
    characters: [
      makeCharacter({
        id: 'mokka', name: 'Mokka', trait: 'foodie', floor: 0, x: 1520, pitch: 1.08,
        skin: '#e2a67c', hairColor: '#3b2720', hairStyle: 'pigtails', outfitColor: '#ff7eb6', hat: 'bow',
      }),
      makeCharacter({
        id: 'pippa', name: 'Pippa', trait: 'creative', floor: 1, x: 745, pitch: 1.22,
        skin: '#ffe0c8', hairColor: '#eab543', hairStyle: 'bun', outfitColor: '#b392ff', hat: 'flower', glasses: true,
      }),
      makeCharacter({
        id: 'boba', name: 'Boba', trait: 'playful', floor: 0, x: 790, pitch: 0.92,
        skin: '#f5c7a3', hairColor: '#69b3ff', hairStyle: 'spiky', outfitColor: '#ffd166', hat: 'catEars',
      }),
      makeCharacter({
        id: 'lulu', name: 'Lulu', trait: 'cosy', floor: 1, x: 300, pitch: 1.15,
        skin: '#c68358', hairColor: '#ff7fb6', hairStyle: 'curly', outfitColor: '#7ce2c3', hat: 'none',
      }),
      makeCharacter({
        id: 'sunny', name: 'Sunny', trait: 'social', floor: 0, x: 1715, pitch: 1.02,
        skin: '#8d5535', hairColor: '#3b2720', hairStyle: 'long', outfitColor: '#ff9a76', hat: 'crown',
      }),
      makeCat({ id: 'mochi', name: 'Mochi', floor: 0, x: 1010 }),
    ],
    props: [
      makeProp('croissant', 428, FLOOR_0_Y - 50, 0),
      makeProp('latte',     464, FLOOR_0_Y - 50, 0),
      makeProp('duck',      990, FLOOR_1_Y - 38, 1),
      makeProp('teddy',     198, FLOOR_1_Y - 38, 1),
      makeProp('yarn',      995, FLOOR_0_Y - 10, 0),
      makeProp('ukulele',   690, FLOOR_0_Y - 12, 0),
      makeProp('cupcake',  1730, FLOOR_0_Y - 48, 0),
      makeProp('boba',     1768, FLOOR_0_Y - 48, 0),
      makeProp('plant',    1436, FLOOR_1_Y - 10, 1),
    ],
    particles: [],
    ticker: { emoji: '🏘️', text: 'Pinch or tap rooms to zoom in! Tap objects to interact, or watch Mokka Town live!' },
    tickerSeq: 0,
  };
}

export function makeCharacter(opts = {}) {
  const id = opts.id || `friend_${Date.now()}_${nextUid++}`;
  const floor = opts.floor ?? 0;
  const x = clampXForFloor(opts.x ?? 720, floor);
  return {
    id,
    isPet: false,
    name: opts.name || 'Mimi',
    trait: opts.trait || TRAITS[Math.floor(Math.random() * TRAITS.length)].id,
    floor,
    x,
    y: getFloorY(floor),
    facing: 1,
    pitch: opts.pitch ?? (0.9 + Math.random() * 0.36),
    look: {
      skin: opts.skin || SKIN_TONES[0],
      hairColor: opts.hairColor || HAIR_COLORS[0],
      hairStyle: opts.hairStyle || 'bob',
      outfitColor: opts.outfitColor || OUTFIT_COLORS[0],
      hat: opts.hat || 'none',
      glasses: !!opts.glasses,
    },
    needs: {
      hunger: 66 + Math.random() * 26,
      energy: 68 + Math.random() * 26,
      fun:    62 + Math.random() * 28,
      hygiene:72 + Math.random() * 22,
      social: 64 + Math.random() * 28,
    },
    state: 'idle',
    activityText: 'Exploring Mokka Town',
    waypoints: [],
    targetStationId: null,
    targetPartnerId: null,
    actionTimer: 0,
    thinkCooldown: 1.2 + Math.random() * 2.5,
    heldPropId: null,
    bubble: null,
    mood: 'happy',
    animPhase: Math.random() * Math.PI * 2,
    blinkTimer: 2 + Math.random() * 3,
    isBlinking: false,
    vx: 0,
    vy: 0,
    dangleAngle: 0,
    friendships: {},
  };
}

export function makeCat(opts = {}) {
  const floor = opts.floor ?? 0;
  const x = clampXForFloor(opts.x ?? 1010, floor);
  return {
    id: opts.id || 'mochi',
    isPet: true,
    name: opts.name || 'Mochi',
    trait: 'playful',
    floor,
    x,
    y: getFloorY(floor),
    facing: -1,
    pitch: 1.32,
    look: { coat: '#ffbe76', stripe: '#e58e49', nose: '#ff8fb1', collar: '#ff6b9d' },
    needs: { hunger: 76, energy: 70, fun: 74, hygiene: 92, social: 76 },
    state: 'idle',
    activityText: 'Purring and watching the street',
    waypoints: [],
    targetStationId: null,
    targetPartnerId: null,
    actionTimer: 0,
    thinkCooldown: 1.6,
    heldPropId: null,
    bubble: null,
    mood: 'happy',
    animPhase: 0,
    blinkTimer: 2.4,
    isBlinking: false,
    vx: 0,
    vy: 0,
    dangleAngle: 0,
    friendships: {},
  };
}

export function makeProp(kind, x, y, floor = null) {
  const def = PROP_BY_KIND[kind] || PROP_BY_KIND.cupcake;
  const f = floor ?? getFloorForY(y);
  return {
    id: `prop_${Date.now()}_${nextUid++}`,
    kind: def.kind,
    x,
    y,
    floor: f,
    vx: 0,
    vy: 0,
    bob: Math.random() * Math.PI * 2,
    heldBy: null,
    isDragged: false,
  };
}

export function serializeWorld(state) {
  return {
    version: 2,
    worldSlug: state.worldSlug || 'margot-house',
    worldTitle: state.worldTitle || "Margot's Town",
    stars: Math.round(state.stars || 0),
    timeHours: Number(state.timeHours.toFixed(2)),
    worldFlags: {
      lampOn: !!state.worldFlags.lampOn,
      curtainsClosed: !!state.worldFlags.curtainsClosed,
      wardrobeOpen: !!state.worldFlags.wardrobeOpen,
      bathFull: !!state.worldFlags.bathFull,
      fridgeOpen: !!state.worldFlags.fridgeOpen,
      tvOn: !!state.worldFlags.tvOn,
      tvChannel: state.worldFlags.tvChannel || 0,
      flowerBloom: Number((state.worldFlags.flowerBloom || 0.5).toFixed(2)),
      roofTheme: state.worldFlags.roofTheme || 'coral',
      roomThemes: { ...(state.worldFlags.roomThemes || {}) },
      easelStrokes: (state.worldFlags.easelStrokes || []).slice(-42),
    },
    characters: state.characters.map(c => ({
      id: c.id,
      isPet: !!c.isPet,
      name: c.name,
      trait: c.trait,
      floor: c.floor,
      x: Math.round(c.x),
      pitch: Number((c.pitch || 1).toFixed(2)),
      look: { ...c.look },
      needs: {
        hunger: Math.round(c.needs.hunger),
        energy: Math.round(c.needs.energy),
        fun: Math.round(c.needs.fun),
        hygiene: Math.round(c.needs.hygiene),
        social: Math.round(c.needs.social),
      },
      friendships: { ...(c.friendships || {}) },
    })),
    props: state.props.slice(0, 32).map(p => ({
      kind: p.kind,
      x: Math.round(p.x),
      y: Math.round(p.y),
      floor: p.floor,
    })),
  };
}

export function hydrateWorld(snapshot, fallbackSlug = 'margot-house', fallbackTitle = "Margot's Town") {
  const base = createDefaultState(
    snapshot?.worldSlug || fallbackSlug,
    snapshot?.worldTitle || fallbackTitle
  );
  if (!snapshot || typeof snapshot !== 'object') return base;
  if (typeof snapshot.stars === 'number') base.stars = snapshot.stars;
  if (typeof snapshot.timeHours === 'number') base.timeHours = snapshot.timeHours;
  if (snapshot.worldFlags) {
    const wf = snapshot.worldFlags;
    if (typeof wf.lampOn === 'boolean') base.worldFlags.lampOn = wf.lampOn;
    if (typeof wf.curtainsClosed === 'boolean') base.worldFlags.curtainsClosed = wf.curtainsClosed;
    if (typeof wf.wardrobeOpen === 'boolean') base.worldFlags.wardrobeOpen = wf.wardrobeOpen;
    if (typeof wf.bathFull === 'boolean') base.worldFlags.bathFull = wf.bathFull;
    if (typeof wf.fridgeOpen === 'boolean') base.worldFlags.fridgeOpen = wf.fridgeOpen;
    if (typeof wf.tvOn === 'boolean') base.worldFlags.tvOn = wf.tvOn;
    if (typeof wf.tvChannel === 'number') base.worldFlags.tvChannel = wf.tvChannel;
    if (typeof wf.flowerBloom === 'number') base.worldFlags.flowerBloom = wf.flowerBloom;
    if (wf.roofTheme) base.worldFlags.roofTheme = wf.roofTheme;
    if (wf.roomThemes) base.worldFlags.roomThemes = { ...base.worldFlags.roomThemes, ...wf.roomThemes };
    if (Array.isArray(wf.easelStrokes)) base.worldFlags.easelStrokes = wf.easelStrokes.slice(-42);
  }
  if (Array.isArray(snapshot.characters) && snapshot.characters.length >= 1) {
    base.characters = snapshot.characters.map(sc => {
      const c = sc.isPet ? makeCat(sc) : makeCharacter({
        id: sc.id, name: sc.name, trait: sc.trait, floor: sc.floor, x: sc.x, pitch: sc.pitch,
        ...(sc.look || {}),
      });
      if (sc.needs) Object.assign(c.needs, sc.needs);
      if (sc.friendships) c.friendships = { ...sc.friendships };
      return c;
    });
  }
  if (Array.isArray(snapshot.props)) {
    base.props = snapshot.props.map(sp => {
      const f = sp.floor ?? 0;
      const clampedX = clampXForFloor(sp.x, f);
      const clampedY = Math.min(getFloorY(f) - 8, sp.y);
      return makeProp(sp.kind, clampedX, clampedY, f);
    });
  }
  return base;
}

export function postTicker(state, emoji, text) {
  state.ticker = { emoji, text };
  state.tickerSeq++;
}

// Smoothly merges remote co-op changes from another player in the same house
// without interrupting whichever character or prop the local player is dragging!
export function mergeRemoteWorld(state, remote, draggingInfo = null) {
  if (!remote || typeof remote !== 'object') return;
  if (typeof remote.stars === 'number') state.stars = Math.max(state.stars || 0, remote.stars);
  if (remote.worldFlags) {
    const wf = remote.worldFlags;
    state.worldFlags.lampOn         = !!wf.lampOn;
    state.worldFlags.curtainsClosed = !!wf.curtainsClosed;
    state.worldFlags.wardrobeOpen   = !!wf.wardrobeOpen;
    if (typeof wf.bathFull === 'boolean') state.worldFlags.bathFull = wf.bathFull;
    if (typeof wf.fridgeOpen === 'boolean') state.worldFlags.fridgeOpen = wf.fridgeOpen;
    if (typeof wf.tvOn === 'boolean') state.worldFlags.tvOn = wf.tvOn;
    if (typeof wf.tvChannel === 'number') state.worldFlags.tvChannel = wf.tvChannel;
    if (typeof wf.flowerBloom === 'number') state.worldFlags.flowerBloom = wf.flowerBloom;
    if (wf.roofTheme) state.worldFlags.roofTheme = wf.roofTheme;
    if (wf.roomThemes) state.worldFlags.roomThemes = { ...state.worldFlags.roomThemes, ...wf.roomThemes };
    if (Array.isArray(wf.easelStrokes)) state.worldFlags.easelStrokes = wf.easelStrokes.slice(-42);
  }

  // Merge characters (preserve local dragged character, smoothly adopt remote looks/positions/additions)
  if (Array.isArray(remote.characters) && remote.characters.length > 0) {
    const remoteIds = new Set(remote.characters.map(c => c.id));
    for (const rc of remote.characters) {
      const existing = state.characters.find(c => c.id === rc.id);
      if (existing) {
        if (draggingInfo?.type === 'char' && draggingInfo.id === existing.id) continue;
        existing.name = rc.name || existing.name;
        existing.trait = rc.trait || existing.trait;
        if (rc.look) existing.look = { ...existing.look, ...rc.look };
        if (rc.friendships) existing.friendships = { ...existing.friendships, ...rc.friendships };
        // If remote moved character significantly (e.g. another player dragged them), teleport cleanly
        if (rc.floor !== existing.floor || Math.abs(rc.x - existing.x) > 140) {
          existing.floor = rc.floor ?? existing.floor;
          existing.x = clampXForFloor(rc.x, existing.floor);
          existing.y = getFloorY(existing.floor);
          existing.waypoints = [];
          existing.state = 'idle';
        }
      } else {
        const added = rc.isPet ? makeCat(rc) : makeCharacter({
          id: rc.id, name: rc.name, trait: rc.trait, floor: rc.floor, x: rc.x, pitch: rc.pitch, ...(rc.look || {}),
        });
        state.characters.push(added);
      }
    }
    state.characters = state.characters.filter(c => remoteIds.has(c.id) || (draggingInfo?.type === 'char' && draggingInfo.id === c.id));
  }

  // Merge props (skip if user is currently dragging a prop)
  if (Array.isArray(remote.props) && draggingInfo?.type !== 'prop') {
    state.props = remote.props.map(sp => {
      const f = sp.floor ?? 0;
      return makeProp(sp.kind, clampXForFloor(sp.x, f), Math.min(getFloorY(f) - 8, sp.y), f);
    });
  }
}

export function spawnParticle(state, x, y, kind, color = '#ff7eb6', text = null) {
  state.particles.push({
    x, y,
    vx: (Math.random() - 0.5) * 32,
    vy: -26 - Math.random() * 34,
    life: 1.0,
    maxLife: 1.0 + Math.random() * 0.65,
    kind, color, text,
    size: 10 + Math.random() * 8,
  });
}

export function showBubble(char, emoji, kind = 'thought', duration = 3.2) {
  char.bubble = { emoji, kind, timer: duration, maxTimer: duration };
}

export function getMoodInfo(char) {
  const n = char.needs;
  const avg = (n.hunger + n.energy + n.fun + n.hygiene + n.social) / 5;
  if (n.energy < 24) return { id: 'sleepy', emoji: '😴', label: 'Sleepy' };
  if (n.hunger < 25) return { id: 'hungry', emoji: '😋', label: 'Hungry' };
  if (n.hygiene < 28 && !char.isPet) return { id: 'messy', emoji: '🫧', label: 'Needs bath' };
  if (avg > 78) return { id: 'sparkly', emoji: '🤩', label: 'Delighted' };
  if (avg > 56) return { id: 'happy', emoji: '😊', label: 'Happy' };
  return { id: 'meh', emoji: '🙂', label: 'Chill' };
}

export function getTownHappiness(state) {
  if (!state.characters.length) return 80;
  let sum = 0;
  for (const c of state.characters) {
    const n = c.needs;
    sum += (n.hunger + n.energy + n.fun + n.hygiene + n.social) / 5;
  }
  return Math.round(sum / state.characters.length);
}

// Multi-building, multi-floor route planner (Villa stairs + Café stairs + Garden walkway!)
export function planRoute(char, destX, destFloor) {
  const destBld = destFloor === 1 ? (destX > (VILLA_RIGHT + CAFE_LEFT) / 2 ? 'cafe' : 'villa') : 'ground';
  const clampedX = clampXForFloor(destX, destFloor, destBld === 'ground' ? null : destBld);
  const startBld = char.floor === 1 ? (char.x > (VILLA_RIGHT + CAFE_LEFT) / 2 ? 'cafe' : 'villa') : 'ground';
  const wps = [];

  if (char.floor === 1 && destFloor === 1 && startBld === destBld) {
    wps.push({ x: clampedX, y: FLOOR_1_Y, floor: 1, mode: 'walk' });
  } else {
    // If starting upstairs, walk down the staircase of the current building first
    if (char.floor === 1) {
      const topX = startBld === 'cafe' ? CAFE_STAIR_TOP_X : VILLA_STAIR_TOP_X;
      const botX = startBld === 'cafe' ? CAFE_STAIR_BOT_X : VILLA_STAIR_BOT_X;
      wps.push({ x: topX, y: FLOOR_1_Y, floor: 1, mode: 'walk' });
      wps.push({ x: botX, y: FLOOR_0_Y, floor: 0, mode: 'stairs' });
    }
    // Now on ground floor (0). If destination is upstairs, climb destination building's stairs!
    if (destFloor === 1) {
      const botX = destBld === 'cafe' ? CAFE_STAIR_BOT_X : VILLA_STAIR_BOT_X;
      const topX = destBld === 'cafe' ? CAFE_STAIR_TOP_X : VILLA_STAIR_TOP_X;
      wps.push({ x: botX, y: FLOOR_0_Y, floor: 0, mode: 'walk' });
      wps.push({ x: topX, y: FLOOR_1_Y, floor: 1, mode: 'stairs' });
      wps.push({ x: clampedX, y: FLOOR_1_Y, floor: 1, mode: 'walk' });
    } else {
      wps.push({ x: clampedX, y: FLOOR_0_Y, floor: 0, mode: 'walk' });
    }
  }

  char.waypoints = wps;
}

export function commandToStation(state, char, stationId, immediate = false) {
  const st = STATION_BY_ID[stationId];
  if (!st) return false;
  if (st.petOnly && !char.isPet) return false;
  if (char.isPet && !st.petFriendly) return false;

  clearCurrentAction(char);
  char.targetStationId = st.id;
  char.activityText = `Heading to ${st.name}`;
  showBubble(char, st.emoji, 'thought', 2.4);

  const others = state.characters.filter(o => o.id !== char.id && o.targetStationId === st.id);
  let targetX = st.x;
  if (st.capacity >= 2 && others.length >= 1) {
    targetX = st.x + (others[0].x <= st.x ? 34 : -34);
  }

  if (immediate) {
    char.floor = st.floor;
    char.x = clampXForFloor(targetX, st.floor, getBuildingAt(st.x));
    char.y = getFloorY(st.floor);
    char.waypoints = [];
    beginStationAction(state, char, st);
  } else {
    char.state = 'walking';
    planRoute(char, targetX, st.floor);
  }
  return true;
}

export function commandChat(state, char, partner) {
  if (!partner || partner.id === char.id) return false;
  clearCurrentAction(char);
  char.targetPartnerId = partner.id;
  char.state = 'walking';
  char.activityText = char.isPet ? `Trotting over to ${partner.name}` : `Going to chat with ${partner.name}`;
  showBubble(char, partner.isPet ? '🐾' : '💬', 'thought', 2.4);
  const side = char.x < partner.x ? -52 : 52;
  planRoute(char, partner.x + side, partner.floor);
  return true;
}

export function clearCurrentAction(char) {
  char.targetStationId = null;
  char.targetPartnerId = null;
  char.waypoints = [];
  char.actionTimer = 0;
  if (char.state !== 'dangling') char.state = 'idle';
}

function beginStationAction(state, char, st) {
  char.state = 'acting';
  char.actionTimer = st.duration || 6;
  char.activityText = st.verb ? capitalize(st.verb) : `Using ${st.name}`;

  if (st.id === 'fridge') {
    state.worldFlags.fridgeOpen = true;
    sound.door(true);
  } else if (st.id === 'bath') {
    state.worldFlags.bathFull = true;
    sound.bubble();
  } else if (st.id === 'sink') {
    state.worldFlags.sinkRunning = 3.5;
    sound.splash();
  } else if (st.id === 'toilet') {
    state.worldFlags.toiletFlush = 1.6;
    sound.splash();
  } else if (st.id === 'tv') {
    state.worldFlags.tvOn = true;
  } else if (st.id === 'radio') {
    state.worldFlags.radioOn = true;
    sound.cozyChord();
  } else if (st.id === 'espresso') {
    state.worldFlags.espressoSteam = 3.5;
    sound.steam();
    postTicker(state, '☕', `${char.name} is frothing a Mokka Latte at the Café!`);
  } else if (st.id === 'wardrobe') {
    state.worldFlags.wardrobeOpen = true;
    const hatPool = HATS.filter(h => h !== char.look.hat);
    char.look.hat = hatPool[Math.floor(Math.random() * hatPool.length)];
    sound.sparkle();
    for (let i = 0; i < 6; i++) spawnParticle(state, char.x, char.y - 45, 'sparkle', '#ffd166');
    postTicker(state, '👗', `${char.name} tried on a new look!`);
  } else if (st.id === 'stove') {
    postTicker(state, '🥞', `${char.name} is cooking fluffy pancakes!`);
  } else if (st.id === 'bed') {
    sound.yawn(char.pitch);
  } else if (st.id === 'catTree') {
    sound.meow();
  } else if (st.id === 'telescope') {
    postTicker(state, '🔭', `${char.name} is stargazing from the rooftop terrace!`);
  }
}

export function givePropToCharacter(state, prop, char) {
  const def = PROP_BY_KIND[prop.kind];
  if (!def) return;

  for (const [k, v] of Object.entries(def.effects || {})) {
    if (k in char.needs) char.needs[k] = clampNeed(char.needs[k] + v);
  }

  if (def.edible) {
    sound.eat();
    showBubble(char, '😋', 'speech', 2.4);
    for (let i = 0; i < 6; i++) {
      spawnParticle(state, char.x + (Math.random() - 0.5) * 20, char.y - 48, 'sparkle', def.color);
    }
    state.stars += 2;
    postTicker(state, def.emoji, `${char.name} enjoyed the ${def.name.toLowerCase()}! (+2 ⭐)`);
    state.props = state.props.filter(p => p.id !== prop.id);
  } else {
    sound.sparkle();
    // Release any previously held prop
    if (char.heldPropId) {
      const old = state.props.find(p => p.id === char.heldPropId);
      if (old) old.heldBy = null;
    }
    char.heldPropId = prop.id;
    prop.heldBy = char.id;
    showBubble(char, def.emoji, 'heart', 2.6);
    for (let i = 0; i < 5; i++) spawnParticle(state, char.x, char.y - 52, 'heart', '#ff7eb6');
    if (char.isPet) sound.meow();
    else sound.babble(char.pitch);
    postTicker(state, def.emoji, `${char.name} is carrying the ${def.name.toLowerCase()}!`);
  }
}

// Rich Toca Boca direct-tap interactions on EVERY appliance & fixture!
export function toggleStationByTap(state, st) {
  if (st.id === 'lamp') {
    state.worldFlags.lampOn = !state.worldFlags.lampOn;
    sound.switchClick(state.worldFlags.lampOn);
    postTicker(state, '💡', state.worldFlags.lampOn ? 'Bedroom lamp glow ON!' : 'Bedroom lamp switched off.');
    return true;
  }
  if (st.id === 'curtain') {
    state.worldFlags.curtainsClosed = !state.worldFlags.curtainsClosed;
    sound.door(!state.worldFlags.curtainsClosed);
    postTicker(state, '🪟', state.worldFlags.curtainsClosed ? 'Bedroom curtains drawn cosy.' : 'Bedroom curtains opened to the sun!');
    return true;
  }
  if (st.id === 'wardrobe') {
    state.worldFlags.wardrobeOpen = !state.worldFlags.wardrobeOpen;
    sound.door(state.worldFlags.wardrobeOpen);
    postTicker(state, '👗', state.worldFlags.wardrobeOpen ? 'Closet open — drop anyone here to swap hats!' : 'Closet closed.');
    return true;
  }
  if (st.id === 'sink') {
    state.worldFlags.sinkRunning = state.worldFlags.sinkRunning > 0 ? 0 : 4.5;
    sound.splash();
    postTicker(state, '🪥', state.worldFlags.sinkRunning > 0 ? 'Splish splash! Bathroom tap running.' : 'Bathroom tap turned off.');
    return true;
  }
  if (st.id === 'toilet') {
    state.worldFlags.toiletFlush = 1.8;
    sound.splash();
    for (let i = 0; i < 6; i++) spawnParticle(state, st.x, st.y - 38, 'bubble', '#99f0ff');
    postTicker(state, '🚽', 'Whoosh! Flush!');
    return true;
  }
  if (st.id === 'bath') {
    state.worldFlags.bathFull = !state.worldFlags.bathFull;
    sound.bubble();
    if (state.worldFlags.bathFull) {
      for (let i = 0; i < 12; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 90, st.y - 36, 'bubble', '#a5f3fc');
      postTicker(state, '🫧', 'Warm bubble bath ready!');
    } else {
      postTicker(state, '🛁', 'Bath drained.');
    }
    return true;
  }
  if (st.id === 'easel') {
    // Tapping easel adds a cheerful splash of colour directly!
    const palette = ['#ff7eb6', '#ffd166', '#7ce2c3', '#6ec6ff', '#b392ff', '#ff9a76'];
    const col = palette[Math.floor(Math.random() * palette.length)];
    state.worldFlags.easelStrokes.push({
      x: 0.14 + Math.random() * 0.72,
      y: 0.14 + Math.random() * 0.72,
      r: 5 + Math.random() * 8,
      c: col,
    });
    if (state.worldFlags.easelStrokes.length > 42) state.worldFlags.easelStrokes.shift();
    sound.pop();
    spawnParticle(state, st.x, st.y - 84, 'sparkle', col);
    postTicker(state, '🎨', 'Added a dab of paint to the canvas!');
    return true;
  }
  if (st.id === 'fridge') {
    state.worldFlags.fridgeOpen = !state.worldFlags.fridgeOpen;
    sound.door(state.worldFlags.fridgeOpen);
    if (state.worldFlags.fridgeOpen && state.props.length < 28) {
      const treats = ['croissant', 'strawberry', 'cupcake', 'boba', 'icecream'];
      const pick = treats[Math.floor(Math.random() * treats.length)];
      const np = makeProp(pick, st.x + 60 + (Math.random() - 0.5) * 26, FLOOR_0_Y - 12, 0);
      state.props.push(np);
      spawnParticle(state, np.x, np.y - 12, 'sparkle', '#ffd166');
      postTicker(state, PROP_BY_KIND[pick].emoji, `Fridge opened! Grabbed a fresh ${PROP_BY_KIND[pick].name}.`);
    } else {
      postTicker(state, '🧊', 'Fridge door closed.');
    }
    return true;
  }
  if (st.id === 'stove') {
    sound.sparkle();
    if (state.props.length < 28) {
      const np = makeProp('pancake', st.x, FLOOR_0_Y - 68, 0);
      state.props.push(np);
      for (let i = 0; i < 6; i++) spawnParticle(state, st.x, st.y - 74, 'sparkle', '#ffd166');
      state.stars += 2;
      postTicker(state, '🥞', 'Fluffy pancakes cooked on the stove! (+2 ⭐)');
    }
    return true;
  }
  if (st.id === 'toaster') {
    state.worldFlags.toasterPop = 1.4;
    sound.pop();
    if (state.props.length < 28) {
      const np = makeProp('toast', st.x, FLOOR_0_Y - 76, 0);
      np.vy = -170;
      state.props.push(np);
      postTicker(state, '🍞', 'Pop! Warm honey toast popped out!');
    }
    return true;
  }
  if (st.id === 'tv') {
    if (!state.worldFlags.tvOn) {
      state.worldFlags.tvOn = true;
      state.worldFlags.tvChannel = 0;
    } else if (state.worldFlags.tvChannel < 2) {
      state.worldFlags.tvChannel++;
    } else {
      state.worldFlags.tvOn = false;
    }
    sound.switchClick(state.worldFlags.tvOn);
    const shows = ['Space Rocket Show 🚀', 'Kitty Comedy 🐱', 'Bake-Off Live 🧁'];
    postTicker(state, '📺', state.worldFlags.tvOn ? `TV tuned to ${shows[state.worldFlags.tvChannel]}!` : 'TV switched off.');
    return true;
  }
  if (st.id === 'radio') {
    state.worldFlags.radioOn = !state.worldFlags.radioOn;
    if (state.worldFlags.radioOn) {
      sound.cozyChord();
      for (let i = 0; i < 5; i++) spawnParticle(state, st.x, st.y - 72, 'note', '#ff7eb6');
      postTicker(state, '🎵', 'Vinyl spinning softly! Nearby friends feel like dancing.');
      for (const c of state.characters) {
        if (!c.isPet && c.floor === 0 && c.x > 640 && c.x < 1090 && c.state === 'idle' && state.freeWill) {
          commandToStation(state, c, 'radio');
          break;
        }
      }
    } else {
      sound.switchClick(false);
      postTicker(state, '💿', 'Vinyl player paused.');
    }
    return true;
  }
  if (st.id === 'mailbox') {
    state.worldFlags.mailboxFlag = false;
    state.stars += 5;
    sound.sparkle();
    for (let i = 0; i < 8; i++) spawnParticle(state, st.x, st.y - 68, 'sparkle', '#ffd166');
    const card = POSTCARDS[Math.floor(Math.random() * POSTCARDS.length)];
    postTicker(state, '💌', card);
    return true;
  }
  if (st.id === 'flowers') {
    state.worldFlags.flowerBloom = Math.min(1, (state.worldFlags.flowerBloom || 0.4) + 0.22);
    sound.sparkle();
    for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 70, st.y - 26, 'sparkle', '#ff85b3');
    state.stars += 2;
    postTicker(state, '🌷', 'Magic garden flowers bloomed brighter! (+2 ⭐)');
    return true;
  }
  if (st.id === 'espresso') {
    state.worldFlags.espressoSteam = 3.0;
    sound.steam();
    if (state.props.length < 28) {
      const np = makeProp('latte', st.x + 28, FLOOR_0_Y - 64, 0);
      state.props.push(np);
      state.stars += 3;
      postTicker(state, '☕', 'Steaming Mokka Latte poured fresh at the café! (+3 ⭐)');
    }
    return true;
  }
  if (st.id === 'bakery') {
    sound.pop();
    if (state.props.length < 28) {
      const picks = ['cupcake', 'croissant', 'icecream', 'boba'];
      const pick = picks[Math.floor(Math.random() * picks.length)];
      const np = makeProp(pick, st.x + 12, FLOOR_0_Y - 64, 0);
      state.props.push(np);
      state.stars += 2;
      postTicker(state, PROP_BY_KIND[pick].emoji, `Fresh ${PROP_BY_KIND[pick].name} from the Mokka Bakery! (+2 ⭐)`);
    }
    return true;
  }
  if (st.id === 'telescope') {
    sound.sparkle();
    for (let i = 0; i < 8; i++) spawnParticle(state, st.x + 18, st.y - 98, 'sparkle', '#ffd166');
    state.stars += 3;
    postTicker(state, '🔭', 'Spotted a sparkling shooting star over Mokka Town! (+3 ⭐)');
    return true;
  }
  return false;
}

export function stepSimulation(state, realDt) {
  const dt = Math.min(realDt, 0.05) * state.speed;

  // Countdown short fixture animations
  if (state.worldFlags.sinkRunning > 0) state.worldFlags.sinkRunning = Math.max(0, state.worldFlags.sinkRunning - realDt);
  if (state.worldFlags.toiletFlush > 0) state.worldFlags.toiletFlush = Math.max(0, state.worldFlags.toiletFlush - realDt);
  if (state.worldFlags.toasterPop > 0) state.worldFlags.toasterPop = Math.max(0, state.worldFlags.toasterPop - realDt);
  if (state.worldFlags.espressoSteam > 0) state.worldFlags.espressoSteam = Math.max(0, state.worldFlags.espressoSteam - realDt);

  // Update floating particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    const pdt = Math.min(realDt, 0.05) * Math.max(0.5, state.speed);
    p.x += p.vx * pdt;
    p.y += p.vy * pdt;
    if (p.kind === 'bubble') p.vx += Math.sin(p.life * 10) * 14 * pdt;
    p.life -= pdt / p.maxLife;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  if (state.speed === 0) return;

  // Gentle town clock (~28s per game hour)
  state.timeHours = (state.timeHours + dt * 0.036) % 24;

  // Ambient street life (pastel delivery scooter & drifting birds!)
  const amb = state.ambient;
  if (amb) {
    for (const b of amb.birds) {
      b.x += b.vx * dt;
      b.phase += dt * 7;
      if (b.x > WORLD_W + 80) b.x = -80;
    }
    if (amb.scooterCooldown > 0) {
      amb.scooterCooldown -= dt;
      if (amb.scooterCooldown <= 0) {
        amb.scooterDir = Math.random() < 0.5 ? 1 : -1;
        amb.scooterX = amb.scooterDir === 1 ? -120 : WORLD_W + 120;
      }
    } else {
      amb.scooterX += amb.scooterDir * 155 * dt;
      if ((amb.scooterDir === 1 && amb.scooterX > WORLD_W + 160) || (amb.scooterDir === -1 && amb.scooterX < -160)) {
        amb.scooterCooldown = 14 + Math.random() * 14;
        state.worldFlags.mailboxFlag = true; // Delivery scooter dropped off new mail!
      }
    }
  }

  // Visual music notes when vinyl player is spinning (no loud audio loop!)
  if (state.worldFlags.radioOn && Math.random() < dt * 1.9) {
    const r = STATION_BY_ID.radio;
    spawnParticle(state, r.x + (Math.random() - 0.5) * 30, r.y - 68, 'note',
      ['#ff7eb6', '#ffd166', '#7ce2c3', '#89c8ff'][Math.floor(Math.random() * 4)]);
  }
  if (state.worldFlags.espressoSteam > 0 && Math.random() < dt * 5) {
    const es = STATION_BY_ID.espresso;
    spawnParticle(state, es.x, es.y - 82, 'bubble', '#fff8ee');
  }

  // Props gravity + surface snapping!
  for (const p of state.props) {
    p.bob += dt * 3;
    if (p.heldBy) {
      const holder = state.characters.find(c => c.id === p.heldBy);
      if (holder) {
        p.floor = holder.floor;
        p.x = holder.x + holder.facing * 24;
        p.y = holder.y - 34;
      } else {
        p.heldBy = null;
      }
    } else if (!p.isDragged) {
      let restY = getFloorY(p.floor) - 10;
      for (const s of SURFACES) {
        if (s.floor === p.floor && p.x >= s.x1 && p.x <= s.x2 && p.y <= s.y + 16) {
          restY = Math.min(restY, s.y);
        }
      }
      if (p.y < restY || p.vy < 0) {
        p.vy += 680 * dt;
        p.y += p.vy * dt;
        if (p.y >= restY) { p.y = restY; p.vy = 0; }
      } else if (p.y > getFloorY(p.floor) - 8) {
        p.y = getFloorY(p.floor) - 8;
        p.vy = 0;
      }
    }
  }

  // Characters & Mochi update
  for (const c of state.characters) {
    c.animPhase += dt * (c.state === 'walking' || c.state === 'stairs' ? 11 : 4.2);

    c.blinkTimer -= dt;
    if (c.blinkTimer <= 0) {
      c.isBlinking = !c.isBlinking;
      c.blinkTimer = c.isBlinking ? 0.14 : (2.2 + Math.random() * 3.4);
    }

    if (c.bubble) {
      c.bubble.timer -= dt;
      if (c.bubble.timer <= 0) c.bubble = null;
    }

    if (c.state === 'dangling') {
      c.dangleAngle = Math.max(-0.45, Math.min(0.45, c.vx * 0.0012));
      continue;
    }

    const isSleeping = c.state === 'acting' && c.targetStationId === 'bed';
    c.needs.hunger  = clampNeed(c.needs.hunger  - dt * 0.46);
    c.needs.energy  = clampNeed(c.needs.energy  - dt * (isSleeping ? 0 : (isNight(state.timeHours) ? 0.65 : 0.34)));
    c.needs.fun     = clampNeed(c.needs.fun     - dt * 0.42);
    c.needs.hygiene = clampNeed(c.needs.hygiene - dt * (c.isPet ? 0.08 : 0.26));
    c.needs.social  = clampNeed(c.needs.social  - dt * 0.38);
    c.mood = getMoodInfo(c).id;

    if (!c.isPet && c.needs.hygiene < 28 && Math.random() < dt * 0.8) {
      spawnParticle(state, c.x + (Math.random() - 0.5) * 20, c.y - 45, 'stink', '#a6d97e');
    }

    if (c.state === 'walking' || c.state === 'stairs') stepMovement(state, c, dt);
    else if (c.state === 'acting') stepActing(state, c, dt);
    else if (c.state === 'chatting') stepChatting(state, c, dt);
    else if (state.freeWill) {
      c.thinkCooldown -= dt;
      if (c.thinkCooldown <= 0) chooseNextAutonomousAction(state, c);
    } else {
      c.activityText = 'Waiting for you (Static mode)';
    }
  }
}

function stepMovement(state, c, dt) {
  if (!c.waypoints.length) {
    if (c.targetStationId) {
      const st = STATION_BY_ID[c.targetStationId];
      if (st) beginStationAction(state, c, st);
      else c.state = 'idle';
    } else if (c.targetPartnerId) {
      const partner = state.characters.find(o => o.id === c.targetPartnerId);
      if (partner && partner.floor === c.floor && Math.abs(partner.x - c.x) < 100 && partner.state !== 'dangling') {
        beginChat(state, c, partner);
      } else {
        c.targetPartnerId = null;
        c.state = 'idle';
      }
    } else {
      c.state = 'idle';
      c.activityText = `Exploring ${getRoomAt(c.x, c.floor).name}`;
      c.thinkCooldown = 1.6 + Math.random() * 2.4;
    }
    return;
  }

  const wp = c.waypoints[0];
  c.state = wp.mode === 'stairs' ? 'stairs' : 'walking';
  const speed = (c.isPet ? 124 : 108) * (c.needs.energy < 24 ? 0.65 : 1.0);
  const dx = wp.x - c.x, dy = wp.y - c.y;
  const dist = Math.hypot(dx, dy);
  if (Math.abs(dx) > 2) c.facing = dx >= 0 ? 1 : -1;

  if (dist <= speed * dt + 2) {
    c.x = wp.x; c.y = wp.y; c.floor = wp.floor;
    c.waypoints.shift();
  } else {
    c.x += (dx / dist) * speed * dt;
    c.y += (dy / dist) * speed * dt;
  }
}

function stepActing(state, c, dt) {
  const st = STATION_BY_ID[c.targetStationId];
  if (!st) { c.state = 'idle'; return; }

  c.actionTimer -= dt;
  const dur = st.duration || 6;
  for (const [k, total] of Object.entries(st.effects || {})) {
    if (k in c.needs) c.needs[k] = clampNeed(c.needs[k] + (total / dur) * dt);
  }

  if (st.id === 'bed' && Math.random() < dt * 1.4) {
    spawnParticle(state, c.x + 14, c.y - 54, 'zzz', '#9fa8ff');
  } else if (st.id === 'bath' && Math.random() < dt * 3.2) {
    spawnParticle(state, c.x + (Math.random() - 0.5) * 60, c.y - 36, 'bubble', '#99f0ff');
  } else if (st.id === 'easel' && Math.random() < dt * 2.2) {
    const palette = ['#ff7eb6', '#ffd166', '#7ce2c3', '#6ec6ff', '#b392ff', '#ff9a76'];
    const col = palette[Math.floor(Math.random() * palette.length)];
    state.worldFlags.easelStrokes.push({
      x: 0.14 + Math.random() * 0.72, y: 0.14 + Math.random() * 0.72,
      r: 4 + Math.random() * 8, c: col,
    });
    if (state.worldFlags.easelStrokes.length > 42) state.worldFlags.easelStrokes.shift();
    spawnParticle(state, st.x, st.y - 84, 'sparkle', col);
  } else if (st.id === 'radio' && Math.random() < dt * 1.8) {
    spawnParticle(state, c.x + (Math.random() - 0.5) * 30, c.y - 65, 'note', '#ff7eb6');
  } else if (st.id === 'flowers' && Math.random() < dt * 1.6) {
    state.worldFlags.flowerBloom = Math.min(1, state.worldFlags.flowerBloom + dt * 0.08);
    spawnParticle(state, st.x + (Math.random() - 0.5) * 50, st.y - 32, 'sparkle', '#7ce2c3');
  } else if (st.id === 'telescope' && Math.random() < dt * 1.8) {
    spawnParticle(state, st.x + 16, st.y - 95, 'sparkle', '#ffd166');
  }

  if (c.actionTimer <= 0) {
    if (st.stars) state.stars += st.stars;
    if (st.id === 'stove' && state.props.length < 24) {
      state.props.push(makeProp('pancake', st.x, FLOOR_0_Y - 68, 0));
    } else if (st.id === 'espresso' && state.props.length < 24) {
      state.props.push(makeProp('latte', st.x + 28, FLOOR_0_Y - 64, 0));
    } else if (st.id === 'easel') {
      postTicker(state, '🎨', `${c.name} finished a painting! (+${st.stars} ⭐)`);
    }
    showBubble(c, st.stars ? '⭐' : '✨', 'heart', 1.8);
    c.targetStationId = null;
    c.state = 'idle';
    c.activityText = 'Feeling happy!';
    c.thinkCooldown = 1.8 + Math.random() * 2.5;
  }
}

function beginChat(state, a, b) {
  a.state = 'chatting';
  a.actionTimer = 4.2;
  a.facing = b.x >= a.x ? 1 : -1;
  a.activityText = b.isPet ? `Cuddling ${b.name}` : `Chatting with ${b.name}`;

  const topic = CHAT_TOPICS[Math.floor(Math.random() * CHAT_TOPICS.length)];
  showBubble(a, b.isPet ? '💕' : topic, 'speech', 3.4);

  if (b.isPet) sound.meow();
  else sound.babble(a.pitch);

  if (b.state === 'idle' || (b.state === 'acting' && (b.targetStationId === 'sofa' || b.targetStationId === 'bistro'))) {
    b.targetPartnerId = a.id;
    b.state = 'chatting';
    b.actionTimer = 4.0;
    b.facing = a.x >= b.x ? 1 : -1;
    b.activityText = b.isPet ? `Purring for ${a.name}` : `Giggling with ${a.name}`;
    setTimeout(() => {
      if (b.state === 'chatting') {
        showBubble(b, b.isPet ? '🐾' : CHAT_TOPICS[Math.floor(Math.random() * CHAT_TOPICS.length)], 'speech', 2.8);
      }
    }, 650);
  }

  a.friendships[b.id] = Math.min(100, (a.friendships[b.id] || 20) + 12);
  b.friendships[a.id] = Math.min(100, (b.friendships[a.id] || 20) + 12);
  state.stars += 2;
  postTicker(state, b.isPet ? '🐱' : topic,
    b.isPet ? `${a.name} is cuddling ${b.name}!` : `${a.name} and ${b.name} are chatting about ${topic}!`);
}

function stepChatting(state, c, dt) {
  c.actionTimer -= dt;
  c.needs.social = clampNeed(c.needs.social + dt * 7.5);
  c.needs.fun    = clampNeed(c.needs.fun + dt * 4.2);
  if (Math.random() < dt * 1.5) {
    spawnParticle(state, c.x + (Math.random() - 0.5) * 20, c.y - 68, 'heart', '#ff7eb6');
  }
  if (c.actionTimer <= 0) {
    c.targetPartnerId = null;
    c.state = 'idle';
    c.activityText = 'Smiling after a lovely chat';
    c.thinkCooldown = 1.8 + Math.random() * 2.5;
  }
}

function chooseNextAutonomousAction(state, c) {
  const candidates = [];
  const trait = TRAITS.find(t => t.id === c.trait);

  // Nearby edible prop if hungry
  if (c.needs.hunger < 62 && !c.isPet) {
    const snack = state.props.find(p => !p.heldBy && !p.isDragged && p.floor === c.floor && PROP_BY_KIND[p.kind]?.edible);
    if (snack && Math.abs(snack.x - c.x) < 140) {
      givePropToCharacter(state, snack, c);
      c.thinkCooldown = 3.2;
      return;
    }
  }

  for (const st of STATIONS) {
    if (!st.action || st.capacity === 0) continue;
    if (st.petOnly && !c.isPet) continue;
    if (c.isPet && !st.petFriendly) continue;
    const occ = state.characters.filter(o => o.id !== c.id && o.targetStationId === st.id).length;
    if (occ >= st.capacity) continue;

    let score = 12 + Math.random() * 16;
    for (const [need, gain] of Object.entries(st.effects || {})) {
      if (gain > 0 && need in c.needs) {
        const deficit = 100 - c.needs[need];
        score += (deficit * deficit) / 95 * (gain / 24);
      }
    }
    if (trait && trait.loves.includes(st.action)) score += 24;
    if (st.id === 'bed' && isNight(state.timeHours)) score += 30;
    if (st.id === 'telescope' && isNight(state.timeHours)) score += 28;
    if (st.id === 'radio' && state.worldFlags.radioOn) score += 24;
    if (st.id === 'tv' && state.worldFlags.tvOn) score += 16;
    if (st.floor === c.floor) score += 7;

    candidates.push({ type: 'station', id: st.id, score });
  }

  for (const other of state.characters) {
    if (other.id === c.id || other.state === 'dangling') continue;
    if (other.state === 'acting' && (other.targetStationId === 'bath' || other.targetStationId === 'bed' || other.targetStationId === 'toilet')) continue;
    let score = 14 + Math.random() * 14;
    const socialDeficit = 100 - c.needs.social;
    score += (socialDeficit * socialDeficit) / 100;
    if (trait && trait.loves.includes('chat')) score += 20;
    if (other.isPet) score += 10;
    if (other.floor === c.floor) score += 10;
    candidates.push({ type: 'chat', partner: other, score });
  }

  candidates.push({ type: 'wander', score: 15 + Math.random() * 10 });
  candidates.sort((a, b) => b.score - a.score);
  const top = candidates.slice(0, 4);
  const totalW = top.reduce((s, x) => s + x.score, 0);
  let r = Math.random() * totalW;
  let pick = top[0];
  for (const item of top) { r -= item.score; if (r <= 0) { pick = item; break; } }

  if (pick.type === 'station') {
    commandToStation(state, c, pick.id);
  } else if (pick.type === 'chat') {
    commandChat(state, c, pick.partner);
  } else {
    const destFloor = Math.random() < 0.72 ? c.floor : (c.floor === 0 ? 1 : 0);
    const destX = destFloor === 0
      ? VILLA_LEFT + 70 + Math.random() * (CAFE_RIGHT - VILLA_LEFT - 140)
      : (Math.random() < 0.65 ? VILLA_LEFT + 80 + Math.random() * 880 : CAFE_LEFT + 80 + Math.random() * 380);
    c.state = 'walking';
    c.activityText = 'Strolling around Mokka Town';
    planRoute(c, destX, destFloor);
  }
}

function clampNeed(v) { return Math.max(4, Math.min(100, v)); }
function isNight(hour) { return hour >= 20.5 || hour < 6.5; }
function capitalize(s) { return s ? s[0].toUpperCase() + s.slice(1) : ''; }
