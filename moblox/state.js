// Moblox — Persistent Save State, Pets/Eggs/Gear/Fashion Catalogue & WebAudio SFX + Synth Music

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];

export const SAVE_KEY = 'moblox.save.v1';
export const COOP_DB = 'https://wizard-chess-manon-default-rtdb.europe-west1.firebasedatabase.app/owlq/ARCADE2026/moblox/players';

export const PRESETS = {
  pink: { name: 'Starlight', shirt: '#ff6ab5', pants: '#6847b8', hair: '#ffd873', skin: '#ffe0c4', hairstyle: 'ponytails', outfit: 'skirt',    wings: 'fairy', hat: 'none' },
  teal: { name: 'Ocean',     shirt: '#1ed2c5', pants: '#274c9c', hair: '#6b4228', skin: '#f7d5b8', hairstyle: 'wavy',      outfit: 'hoodie',   wings: 'fairy', hat: 'none' },
  goth: { name: 'Midnight',  shirt: '#4a1c78', pants: '#171224', hair: '#1d1828', skin: '#f5e1d5', hairstyle: 'wavy',      outfit: 'cape',     wings: 'bat',   hat: 'none' },
  gold: { name: 'Royal',     shirt: '#ffb830', pants: '#1f3566', hair: '#874c24', skin: '#f0c8a4', hairstyle: 'bun',       outfit: 'ballgown', wings: 'angel', hat: 'crown' },
};

export const HAIRSTYLES = [
  { id: 'ponytails', name: 'Twin Tails', emoji: '🎀' },
  { id: 'wavy',      name: 'Long Wavy',  emoji: '🌊' },
  { id: 'bob',       name: 'Cute Bob',   emoji: '✨' },
  { id: 'bun',       name: 'Royal Bun',  emoji: '👑' },
];

export const OUTFITS = [
  { id: 'skirt',    name: 'Pleated Skirt', emoji: '👗' },
  { id: 'ballgown', name: 'Ballgown',      emoji: '💃' },
  { id: 'hoodie',   name: 'Trendy Hoodie', emoji: '🧥' },
  { id: 'cape',     name: 'Royal Cape',    emoji: '🦸' },
];

export const FABRICS = [
  { id: 'satin',   name: 'Satin Silk',   emoji: '🎀' },
  { id: 'sequins', name: 'Glitter Lace', emoji: '✨' },
  { id: 'galaxy',  name: 'Starry Night', emoji: '🌌' },
  { id: 'floral',  name: 'Pastel Floral',emoji: '🌸' },
  { id: 'brocade', name: 'Royal Gold',   emoji: '👑' },
  { id: 'rainbow', name: 'Rainbow Silk', emoji: '🌈' },
  { id: 'crystal', name: 'Crystal Frost', emoji: '💎', vip: 3 },
];

/* -------- Beauty counter: every look is free unless it carries a `vip` model rank -------- */
export const MAKEUP = [
  { id: 'none',      name: 'Natural',         emoji: '🙂' },
  { id: 'rose',      name: 'Soft Rose',       emoji: '🌸', lip: '#ff6f9c', lid: '#ffb3cf', cheek: '255, 96, 140' },
  { id: 'berry',     name: 'Berry Glam',      emoji: '🫐', lip: '#a3195f', lid: '#a45bd0', cheek: '222, 60, 130' },
  { id: 'coral',     name: 'Coral Peach',     emoji: '🍑', lip: '#ff6a4a', lid: '#ffb070', cheek: '255, 120, 84' },
  { id: 'shimmer',   name: 'Starry Shimmer',  emoji: '🌟', lip: '#e86fc0', lid: '#7f8cff', cheek: '255, 110, 190', glitter: '#fff2b0' },
  { id: 'ruby',      name: 'Royal Ruby',      emoji: '❤️', lip: '#d3122f', lid: '#d9a441', cheek: '255, 80, 96' },
  { id: 'starlight', name: 'Starlight Glam',  emoji: '💫', lip: '#b56bff', lid: '#38d6ff', cheek: '190, 110, 255', glitter: '#bff6ff', gems: true, vip: 2 },
];
export const LASHES = [
  { id: 'soft',    name: 'Soft Lashes',   emoji: '👁️' },
  { id: 'flutter', name: 'Big Flutter',   emoji: '🦋' },
  { id: 'sparkle', name: 'Eye Sparkle',   emoji: '✨' },
  { id: 'hearts',  name: 'Heart Blush',   emoji: '💗' },
];
export const NAILS = [
  { id: 'none',     name: 'Natural',         emoji: '🤍', cols: ['#ffd9cc'] },
  { id: 'pink',     name: 'Pastel Pink',     emoji: '🩷', cols: ['#ff8fc4'] },
  { id: 'french',   name: 'French Tip',      emoji: '🤍', cols: ['#ffcfc6'], tip: '#ffffff' },
  { id: 'gold',     name: 'Gold Glitter',    emoji: '⭐', cols: ['#f3b63a'], glitter: true },
  { id: 'lavender', name: 'Lavender Chrome', emoji: '🔮', cols: ['#a88bff'], chrome: true },
  { id: 'ruby',     name: 'Ruby Red',        emoji: '❤️', cols: ['#d8122e'] },
  { id: 'rainbow',  name: 'Rainbow Tips',    emoji: '🌈', cols: ['#ff4f9a', '#ff9a3d', '#ffd93d', '#35cf8a', '#3aa8ff'] },
];
export const JEWELS = [
  { id: 'none',     name: 'No Jewels',       emoji: '✖️' },
  { id: 'pearl',    name: 'Pearl Drops',     emoji: '🤍', gem: 0xfff4ee, metal: 0xf6c25c },
  { id: 'star',     name: 'Starlight Set',   emoji: '🌟', gem: 0x58e6ff, metal: 0xff8fdc, vip: 2 },
  { id: 'sapphire', name: 'Sapphire Set',    emoji: '💙', gem: 0x2f6bff, metal: 0xe8f0ff, vip: 3 },
  { id: 'sun',      name: 'Sunburst Set',    emoji: '☀️', gem: 0xff8a2a, metal: 0xffc94d, vip: 4 },
];
export const GLOWS = [
  { id: 'none', name: 'No Glow', emoji: '✖️' },
  { id: 'sol',  name: 'Couture Glow', emoji: '🌞', vip: 4 },
];

/* -------- Fashion career: stars are earned in every show and never lost -------- */
export const RANKS = [
  { n: 1, at: 0,  name: 'New Model',    emoji: '🎀', perk: 'Maison Moblox in Paris' },
  { n: 2, at: 10, name: 'Rising Star',  emoji: '🌟', perk: 'Starlight Studio, Starlight Wings, Glam makeup & jewels' },
  { n: 3, at: 24, name: 'Fashionista',  emoji: '💎', perk: 'Château Lumière, Crystal Tiara, Crystal Frost fabric & sapphires' },
  { n: 4, at: 42, name: 'Runway Queen', emoji: '👠', perk: 'Atelier Sol, Couture Glow & sunburst jewels' },
  { n: 5, at: 65, name: 'Top Model',    emoji: '👑', perk: 'Golden crown badge & double show coins' },
];
export const rankFor = stars => RANKS.filter(r => stars >= r.at).pop();
export const myRank = () => rankFor(SAVE.fashionStars);
export const vipOpen = item => !item?.vip || myRank().n >= item.vip;
/** Bank stars; returns the new rank if she has just gone up, else null. */
export function addFashionStars(n) {
  const before = myRank().n;
  SAVE.fashionStars += Math.max(0, Math.round(n));
  persist();
  return myRank().n > before ? myRank() : null;
}

export const RARITY_META = {
  Common:    { color: '#b8c8e8', glow: 'rgba(184,200,232,0.35)' },
  Rare:      { color: '#58c4ff', glow: 'rgba(88,196,255,0.45)' },
  Epic:      { color: '#c478ff', glow: 'rgba(196,120,255,0.5)' },
  Legendary: { color: '#ffd44d', glow: 'rgba(255,212,77,0.6)' },
  Mythic:    { color: '#ff6ad5', glow: 'rgba(255,106,213,0.72)' },
};

export const EGGS = [
  {
    id: 'pastel',
    name: 'Pastel Egg',
    emoji: '🥚',
    price: 35,
    desc: 'Capybara, Corgi, Kitty, Ghost or Axolotl!',
    pool: [
      { id: 'kitty',    w: 24 },
      { id: 'ghost',    w: 22 },
      { id: 'corgi',    w: 22 },
      { id: 'capybara', w: 18 },
      { id: 'axolotl',  w: 14 },
    ],
  },
  {
    id: 'galaxy',
    name: 'Galaxy Egg',
    emoji: '🔮',
    price: 75,
    desc: 'Axolotl, Boba Slime, Penguin, Unicorn or Kitsune!',
    pool: [
      { id: 'axolotl', w: 24 },
      { id: 'boba',    w: 24 },
      { id: 'penguin', w: 20 },
      { id: 'unicorn', w: 18 },
      { id: 'kitsune', w: 14 },
    ],
  },
  {
    id: 'mythic',
    name: 'Mythic Egg',
    emoji: '👑',
    price: 135,
    desc: 'High chance of Dragon, Kitsune or Mythic Phoenix!',
    pool: [
      { id: 'unicorn', w: 22 },
      { id: 'dragon',  w: 28 },
      { id: 'kitsune', w: 28 },
      { id: 'phoenix', w: 22 },
    ],
  },
];

export const CATALOG = {
  gear: [
    { id: 'speed',    slot: 1, name: 'Speed Coil',       short: 'Speed',    emoji: '⚡', price: 40, desc: 'Run 45% faster with red sparks' },
    { id: 'gravity',  slot: 2, name: 'Gravity Coil',     short: 'Gravity',  emoji: '🌀', price: 50, desc: 'Floaty low-gravity super jumps' },
    { id: 'cola',     slot: 3, name: 'Bloxy Cola',       short: 'Cola',     emoji: '🥤', price: 0,  desc: 'Sip for a fizzy 4s turbo burst!' },
    { id: 'carpet',   slot: 4, name: 'Magic Carpet',     short: 'Carpet',   emoji: '🪄', price: 75, desc: 'Hold Jump to hover-glide mid-air' },
    { id: 'grapple',  slot: 5, name: 'Grapple Hook',     short: 'Grapple',  emoji: '🪝', price: 65, desc: 'Tap slot or G to zip onto platforms!' },
    { id: 'balloons', slot: 6, name: 'Rainbow Balloons', short: 'Balloons', emoji: '🎈', price: 85, desc: 'Hold Jump to float UP into the sky!' },
  ],
  pets: [
    { id: 'none',     name: 'No Pet',          emoji: '✖️', price: 0,   rarity: 'Common',    perk: '',                  coinBonus: 0,    jumpBonus: 0,    speedBonus: 0 },
    { id: 'ghost',    name: 'Ghost Pet',       emoji: '👻', price: 30,  rarity: 'Common',    perk: '+10% Coins',        coinBonus: 0.10, jumpBonus: 0,    speedBonus: 0 },
    { id: 'kitty',    name: 'Kitty Pet',       emoji: '🐱', price: 35,  rarity: 'Common',    perk: '+10% Coins',        coinBonus: 0.10, jumpBonus: 0,    speedBonus: 0 },
    { id: 'corgi',    name: 'Corgi Pup',       emoji: '🐶', price: 40,  rarity: 'Common',    perk: '+8% Speed',         coinBonus: 0.05, jumpBonus: 0,    speedBonus: 0.08 },
    { id: 'bat',      name: 'Bat Pet',         emoji: '🦇', price: 40,  rarity: 'Rare',      perk: '+6% Jump',          coinBonus: 0.10, jumpBonus: 0.06, speedBonus: 0 },
    { id: 'capybara', name: 'Chill Capybara',  emoji: '🦫', price: 55,  rarity: 'Rare',      perk: '+20% Coins',        coinBonus: 0.20, jumpBonus: 0,    speedBonus: 0.04 },
    { id: 'axolotl',  name: 'Pink Axolotl',    emoji: '🩷', price: 60,  rarity: 'Rare',      perk: '+8% Jump +15% 🪙',  coinBonus: 0.15, jumpBonus: 0.08, speedBonus: 0 },
    { id: 'boba',     name: 'Boba Slime',      emoji: '🧋', price: 70,  rarity: 'Epic',      perk: '+10% Speed +20% 🪙',coinBonus: 0.20, jumpBonus: 0,    speedBonus: 0.10 },
    { id: 'penguin',  name: 'Star Penguin',    emoji: '🐧', price: 75,  rarity: 'Epic',      perk: '+10% Jump +20% 🪙', coinBonus: 0.20, jumpBonus: 0.10, speedBonus: 0.05 },
    { id: 'unicorn',  name: 'Unicorn',         emoji: '🦄', price: 85,  rarity: 'Epic',      perk: '+25% Coins +8% Jmp',coinBonus: 0.25, jumpBonus: 0.08, speedBonus: 0.05 },
    { id: 'dragon',   name: 'Baby Dragon',     emoji: '🐉', price: 110, rarity: 'Legendary', perk: '+35% Coins +10% Spd',coinBonus: 0.35, jumpBonus: 0.06, speedBonus: 0.10 },
    { id: 'kitsune',  name: 'Neon Kitsune',    emoji: '🦊', price: 130, rarity: 'Legendary', perk: '+40% Coins +12% Spd',coinBonus: 0.40, jumpBonus: 0.08, speedBonus: 0.12 },
    { id: 'phoenix',  name: 'Rainbow Phoenix', emoji: '🔥', price: 180, rarity: 'Mythic',    perk: '+60% 🪙 +14% Jmp/Spd',coinBonus: 0.60, jumpBonus: 0.14, speedBonus: 0.14 },
  ],
  wings: [
    { id: 'none',      name: 'No Wings',        emoji: '✖️', price: 0 },
    { id: 'fairy',     name: 'Fairy Wings',     emoji: '🦋', price: 0 },
    { id: 'bat',       name: 'Bat Wings',       emoji: '🦇', price: 45 },
    { id: 'angel',     name: 'Angel Wings',     emoji: '🪽', price: 55 },
    { id: 'butterfly', name: 'Rainbow Monarch', emoji: '🌈', price: 65 },
    { id: 'dragon',    name: 'Dragon Wings',    emoji: '🔥', price: 75 },
    { id: 'starlight', name: 'Starlight Wings', emoji: '🌟', price: 0, vip: 2 },
  ],
  hats: [
    { id: 'none',    name: 'No Hat',       emoji: '✖️', price: 0 },
    { id: 'flowers', name: 'Flower Crown', emoji: '🌸', price: 25 },
    { id: 'ears',    name: 'Cat Ears',     emoji: '🐱', price: 25 },
    { id: 'witch',   name: 'Witch Hat',    emoji: '🧙', price: 35 },
    { id: 'crown',   name: 'Royal Crown',  emoji: '👑', price: 40 },
    { id: 'halo',    name: 'Angel Halo',   emoji: '😇', price: 45 },
    { id: 'tiara',   name: 'Crystal Tiara', emoji: '💎', price: 0, vip: 3 },
  ],
  trails: [
    { id: 'none',    name: 'No Trail',     emoji: '✖️', price: 0 },
    { id: 'stars',   name: 'Starlight',    emoji: '✨', price: 40 },
    { id: 'rainbow', name: 'Rainbow',      emoji: '🌈', price: 55 },
    { id: 'fire',    name: 'Gothic Flame', emoji: '🔮', price: 65 },
  ],
};

export const EMOTES = [
  { id: 'dance',    label: 'Dance',     emoji: '💃', cmd: '/e dance' },
  { id: 'wave',     label: 'Wave',      emoji: '👋', cmd: '/e wave' },
  { id: 'cheer',    label: 'Cheer',     emoji: '🎉', cmd: '/e cheer' },
  { id: 'starPose', label: 'Star Pose', emoji: '✨', cmd: '/e pose' },
  { id: 'sit',      label: 'Sit',       emoji: '🪑', cmd: '/e sit' },
  { id: 'flip',     label: 'Flip',      emoji: '🤸', cmd: '/e flip' },
];

export const QUICK_CHATS = [
  'Wait for me!',
  'GG! 🎉',
  'Fashion show! 👗',
  'Tower time! 🗼',
  'Hatch an egg! 🥚',
  'Slay!! ✨',
];

function loadSave() {
  const def = {
    username: 'Margot_Star',
    coins: 80,
    maxStage: 0,
    rebirths: 0,
    towerWins: 0,
    fashionWins: 0,
    fashionStars: 0,
    fashionShows: 0,
    fashionHouse: 'maison',
    preset: 'pink',
    style: { ...PRESETS.pink },
    owned: {
      gear: ['cola'],
      pets: ['none'],
      wings: ['none', 'fairy'],
      hats: ['none'],
      trails: ['none'],
    },
    eq: {
      gear: 'none',
      pet: 'none',
      wings: 'fairy',
      hat: 'none',
      trail: 'none',
    },
    chestsFound: [],
    summits: 0,
    bestTime: null,
    musicOn: true,
    shiftLock: false,
  };
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const mergedEq = { ...def.eq, ...(raw.eq || {}) };
    // Ensure players upgrading from older saves get starter Fairy Wings equipped if they had none!
    if (!raw.owned?.wings?.includes('fairy') && mergedEq.wings === 'none') {
      mergedEq.wings = 'fairy';
    }
    return {
      ...def,
      ...raw,
      username: (typeof raw.username === 'string' && raw.username.trim()) ? raw.username.trim().slice(0, 18) : def.username,
      rebirths: Number.isFinite(raw.rebirths) ? Math.max(0, Math.floor(raw.rebirths)) : 0,
      towerWins: Number.isFinite(raw.towerWins) ? Math.max(0, Math.floor(raw.towerWins)) : 0,
      fashionWins: Number.isFinite(raw.fashionWins) ? Math.max(0, Math.floor(raw.fashionWins)) : 0,
      fashionStars: Number.isFinite(raw.fashionStars) ? Math.max(0, Math.floor(raw.fashionStars)) : 0,
      fashionShows: Number.isFinite(raw.fashionShows) ? Math.max(0, Math.floor(raw.fashionShows)) : 0,
      fashionHouse: typeof raw.fashionHouse === 'string' ? raw.fashionHouse : 'maison',
      style: { ...def.style, ...(raw.style || {}) },
      owned: {
        gear: [...new Set(['cola', ...(raw.owned?.gear || [])])],
        pets: [...new Set(['none', ...(raw.owned?.pets || [])])],
        wings: [...new Set(['none', 'fairy', ...(raw.owned?.wings || [])])],
        hats: [...new Set(['none', ...(raw.owned?.hats || [])])],
        trails: [...new Set(['none', ...(raw.owned?.trails || [])])],
      },
      eq: mergedEq,
      chestsFound: Array.isArray(raw.chestsFound) ? raw.chestsFound : [],
      musicOn: raw.musicOn !== undefined ? !!raw.musicOn : true,
      shiftLock: !!raw.shiftLock,
    };
  } catch {
    return def;
  }
}

export const SAVE = loadSave();

export function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch { /* ignore */ }
}

export function getEquippedPetData() {
  return CATALOG.pets.find(p => p.id === SAVE.eq.pet) || CATALOG.pets[0];
}

export function coinMult() {
  const pet = getEquippedPetData();
  return 1 + (SAVE.rebirths || 0) * 0.5 + (pet?.coinBonus || 0);
}

export function addCoins(baseAmount) {
  const gained = Math.max(1, Math.round(baseAmount * coinMult()));
  SAVE.coins += gained;
  persist();
  return gained;
}

export function rollEgg(eggId) {
  const egg = EGGS.find(e => e.id === eggId);
  if (!egg) return null;
  const total = egg.pool.reduce((s, p) => s + p.w, 0);
  let r = Math.random() * total;
  let pickedId = egg.pool[0].id;
  for (const entry of egg.pool) {
    r -= entry.w;
    if (r <= 0) { pickedId = entry.id; break; }
  }
  return CATALOG.pets.find(p => p.id === pickedId) || CATALOG.pets[1];
}

/* -------- WebAudio SFX + Upbeat Synth Music -------- */
let AC = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  if (muted) stopMusicLoop();
  else if (SAVE.musicOn) startMusicIfEnabled();
  return muted;
}
export function isMusicOn() { return !!SAVE.musicOn; }
export function toggleMusic() {
  SAVE.musicOn = !SAVE.musicOn;
  persist();
  if (SAVE.musicOn && !muted) startMusicIfEnabled();
  else stopMusicLoop();
  return SAVE.musicOn;
}

export function audio() {
  if (muted) return null;
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (AC.state === 'suspended') AC.resume?.().catch(() => {});
  return AC;
}

function tone(f, v, d, ty = 'triangle', delay = 0, to = null) {
  const ctx = audio();
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const t = ctx.currentTime + delay;
  o.type = ty;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + d + 0.03);
}

const MELODY = [
  523.25, 0, 659.25, 783.99, 880.0, 0, 783.99, 659.25,
  587.33, 0, 659.25, 783.99, 1046.5, 0, 880.0, 783.99,
  659.25, 0, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25,
  587.33, 659.25, 523.25, 0, 392.0, 0, 523.25, 0,
];
const BASS = [
  130.81, 0, 130.81, 0, 164.81, 0, 164.81, 0,
  146.83, 0, 146.83, 0, 196.00, 0, 196.00, 0,
  174.61, 0, 174.61, 0, 164.81, 0, 130.81, 0,
  146.83, 0, 196.00, 0, 130.81, 0, 130.81, 0,
];

/* Show music: each theme has its own scale, tempo and voice. Degrees index into `scale`; '.' rests. */
const VIBES = {
  waltz:  { ms: 205, root: 261.63, scale: [0, 2, 4, 7, 9], wave: 'triangle', mel: '4.2.3.5.4.2.', bass: '0..2..3..2..' },
  pop:    { ms: 118, root: 220.00, scale: [0, 3, 5, 7, 10], wave: 'square', mel: '0.24.2.05.42.0..', bass: '0...0.3.2...2.4.' },
  epic:   { ms: 165, root: 146.83, scale: [0, 2, 3, 7, 8], wave: 'sawtooth', mel: '0..3..4.3..2..1.', bass: '0...0...2...1...' },
  ocean:  { ms: 178, root: 293.66, scale: [0, 2, 4, 7, 11], wave: 'sine', mel: '0.1.2.4.5.4.2.1.', bass: '0...3...2...1...' },
  regal:  { ms: 172, root: 196.00, scale: [0, 4, 5, 7, 9], wave: 'triangle', mel: '0.13.3.45.43.1.0', bass: '0...2...3...2...' },
  cosmic: { ms: 150, root: 246.94, scale: [0, 2, 5, 7, 9], wave: 'sine', mel: '5.3.6.4.7.5.4.2.', bass: '0.....2.3.....1.' },
  spooky: { ms: 160, root: 174.61, scale: [0, 2, 3, 7, 8], wave: 'triangle', mel: '0.2.5.4.2.1.2...', bass: '0..0..2.0..0..1.' },
  candy:  { ms: 128, root: 329.63, scale: [0, 2, 4, 7, 9], wave: 'square', mel: '02.4.24.5.42.0..', bass: '0..0..3.2..2..3.' },
  garden: { ms: 160, root: 261.63, scale: [0, 2, 4, 5, 9], wave: 'triangle', mel: '2.4.5..4.2.1.2..', bass: '0...3...2...1...' },
};
let vibe = null, runwayBeat = false;

/** Theme music for the salon (null returns to the plaza tune); `beat` adds kick, clap & hats for the catwalk. */
export function setMusicVibe(id, beat = false) {
  const next = VIBES[id] || null;
  if (next === vibe && beat === runwayBeat) return;
  const tempo = next !== vibe;
  vibe = next; runwayBeat = beat;
  if (tempo) { musicStep = 0; if (musicTimer) { stopMusicLoop(); startMusicIfEnabled(); } }
}

let noiseBuf = null;
/** A puff of filtered noise: camera shutters, hats and claps. */
function hiss(v, d, freq, delay = 0) {
  const ctx = audio();
  if (!ctx) return;
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + delay;
  src.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t); src.stop(t + d + 0.02);
}

function stopMusicLoop() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

function vibeStep(v, i) {
  const note = (ch, oct) => {
    if (ch === '.' || ch === undefined) return 0;
    const d = Number(ch), n = v.scale.length;
    return v.root * oct * Math.pow(2, (v.scale[d % n] + 12 * Math.floor(d / n)) / 12);
  };
  const m = note(v.mel[i % v.mel.length], 2), b = note(v.bass[i % v.bass.length], 0.5), soft = v.wave === 'square' || v.wave === 'sawtooth' ? 0.5 : 1;
  if (m) tone(m, 0.024 * soft, v.ms / 1000 * 1.5, v.wave);
  if (b) tone(b, 0.030, v.ms / 1000 * 1.8, 'sine');
  if (!runwayBeat) return;
  const k = Math.max(2, Math.round(480 / v.ms / 2) * 2); // steps per beat, near 125 bpm
  if (i % k === 0) tone(125, 0.13, 0.13, 'sine', 0, 46);
  if (i % (k * 2) === k) hiss(0.035, 0.09, 1800);
  if (i % k === k / 2) hiss(0.022, 0.035, 7000);
}

export function startMusicIfEnabled() {
  if (muted || !SAVE.musicOn || musicTimer) return;
  const ctx = audio();
  if (!ctx) return;
  musicTimer = setInterval(() => {
    if (muted || !SAVE.musicOn || !AC || AC.state !== 'running') return;
    if (vibe) { vibeStep(vibe, musicStep++); return; }
    const m = MELODY[musicStep % MELODY.length];
    const b = BASS[musicStep % BASS.length];
    if (m > 0) tone(m, 0.024, 0.14, 'triangle', 0);
    if (b > 0) tone(b, 0.02, 0.18, 'sine', 0);
    musicStep++;
  }, vibe ? vibe.ms : 190);
}

export const SFX = {
  jump() { tone(290, 0.14, 0.14, 'triangle', 0, 560); },
  dblJump() { tone(440, 0.15, 0.16, 'sine', 0, 880); },
  gravJump() { tone(360, 0.15, 0.24, 'sine', 0, 960); tone(540, 0.08, 0.22, 'triangle', 0.05, 1120); },
  bounce() { tone(220, 0.2, 0.28, 'sine', 0, 780); tone(330, 0.1, 0.22, 'triangle', 0.04, 960); },
  boost() { tone(360, 0.16, 0.26, 'sawtooth', 0, 920); },
  coin() { tone(880, 0.12, 0.09, 'sine', 0); tone(1318, 0.13, 0.18, 'sine', 0.06); },
  chest() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.15, 0.28, 'triangle', i * 0.055)); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.15, 0.22, 'triangle', i * 0.065)); },
  checkpoint() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.14, 0.3, 'triangle', i * 0.06)); },
  glass() { tone(1600, 0.14, 0.12, 'sawtooth', 0, 500); tone(1200, 0.1, 0.15, 'square', 0.04, 340); },
  oof() {
    tone(310, 0.22, 0.14, 'sawtooth', 0, 145);
    tone(220, 0.18, 0.22, 'triangle', 0.04, 88);
    tone(140, 0.15, 0.18, 'square', 0.08, 62);
  },
  coil() { tone(320, 0.14, 0.18, 'sine', 0, 840); tone(620, 0.1, 0.14, 'triangle', 0.06, 1080); },
  cola() {
    tone(980, 0.09, 0.06, 'sawtooth', 0, 1800);
    tone(420, 0.14, 0.11, 'sine', 0.07, 680);
    tone(520, 0.14, 0.14, 'sine', 0.17, 860);
  },
  carpet() { tone(440, 0.11, 0.26, 'sine', 0, 660); tone(660, 0.08, 0.26, 'triangle', 0.08, 990); },
  grapple() { tone(920, 0.14, 0.1, 'sawtooth', 0, 1650); tone(460, 0.15, 0.22, 'triangle', 0.07, 1180); },
  balloon() { tone(380, 0.11, 0.22, 'sine', 0, 640); },
  eggCrack() { tone(620, 0.12, 0.07, 'square', 0, 320); tone(780, 0.11, 0.08, 'triangle', 0.12, 460); },
  eggHatch() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.16, 0.28, 'triangle', i * 0.06)); },
  legendary() { [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.18, 0.36, 'triangle', i * 0.07)); },
  eventAlarm() {
    tone(660, 0.14, 0.16, 'sawtooth', 0, 880);
    tone(880, 0.14, 0.16, 'sawtooth', 0.18, 660);
    tone(988, 0.16, 0.26, 'triangle', 0.36, 1318);
  },
  cameraFlash() { hiss(0.10, 0.028, 3200); hiss(0.07, 0.04, 2200, 0.055); tone(2100, 0.025, 0.09, 'sine', 0.02, 3100); },
  chirp() { const f = 700 + Math.random() * 500; tone(f, 0.05, 0.08, 'sine', 0, f * 1.5); tone(f * 1.2, 0.05, 0.1, 'sine', 0.1, f * 1.8); },
  brush() { hiss(0.03, 0.12, 5200); tone(1174, 0.05, 0.12, 'sine', 0.05, 1568); },
  rankUp() { [392, 523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.15, 0.42, 'triangle', i * 0.09)); },
  podium() { [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.16, 0.38, 'triangle', i * 0.07)); },
  emote() { tone(587, 0.1, 0.09, 'triangle', 0); tone(880, 0.11, 0.14, 'triangle', 0.07); },
  chat() { tone(740, 0.07, 0.07, 'sine', 0, 920); },
  win() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.18, 0.45, 'triangle', i * 0.085)); },
  rebirth() { [392, 523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.17, 0.4, 'triangle', i * 0.075)); },
};
