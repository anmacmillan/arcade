// Sims-style Living Multi-Venue Engine (v5):
// Supports Villa, School, Hospital, Theme Park & Haunted Mansion venues,
// expanded Toca Character Creator libraries, switchable decor items, and live co-op merge.

import {
  WORLD_W, PROP_BY_KIND, SURFACES,
  FLOOR_0_Y, FLOOR_1_Y, FLOOR_B_Y,
  VILLA_LEFT, VILLA_RIGHT, CAFE_LEFT, CAFE_RIGHT,
  VILLA_STAIR_BOT_X, VILLA_STAIR_TOP_X, CAFE_STAIR_BOT_X, CAFE_STAIR_TOP_X,
  getFloorForY, getFloorY, getBuildingAt, clampXForFloor
} from './world.js?v=32';
import { getVenueConfig, buildEnrichedPropsForVenue } from './venues.js?v=32';
import { sound } from './audio.js?v=32';

export const TRAITS = [
  { id: 'foodie',   label: 'Foodie',   emoji: '🥞', loves: ['cook', 'snack', 'eat', 'barista', 'pastry'] },
  { id: 'creative', label: 'Creative', emoji: '🎨', loves: ['paint', 'dressup', 'garden', 'stargaze', 'music', 'brew'] },
  { id: 'playful',  label: 'Playful',  emoji: '🫧', loves: ['dance', 'swing', 'bath', 'watch', 'ferris', 'ride', 'claw', 'arcade', 'sports'] },
  { id: 'cosy',     label: 'Cosy',     emoji: '📚', loves: ['read', 'lounge', 'sleep', 'sunbathe', 'study', 'heal'] },
  { id: 'social',   label: 'Chatty',   emoji: '💬', loves: ['chat', 'cafeChat', 'dance', 'barista', 'teach', 'help', 'nursery'] },
];

// Expanded Toca Boca Character Creator Asset Libraries!
export const SKIN_TONES    = ['#ffe4ce', '#f7cca8', '#e5ab80', '#c9865b', '#965c3a', '#633923'];
export const HAIR_COLORS   = [
  '#3b2720', '#7a492b', '#c97b3e', '#eab543', '#f5dca4', '#d9534f',
  '#ff7fb6', '#ffb6d9', '#9c7bff', '#69b3ff', '#48c9a8', '#f2f0f7'
];
export const OUTFIT_COLORS = [
  '#ff7eb6', '#ffd166', '#6ec6ff', '#7ce2c3', '#b392ff', '#ff9a76',
  '#ff6b6b', '#52c48c', '#4b5582', '#f4a4c0', '#87d4e8', '#3c3648'
];
export const HAIR_STYLES   = [
  'bob', 'pigtails', 'twinBuns', 'curly', 'spiky', 'bun', 'long', 'braid', 'fringe', 'waves'
];
export const OUTFIT_STYLES = [
  { id: 'jumper',   label: 'Cosy Jumper' },
  { id: 'dress',    label: 'Party Dress' },
  { id: 'overalls', label: 'Dungarees' },
  { id: 'stripes',  label: 'Striped Tee' },
  { id: 'hoodie',   label: 'Star Hoodie' },
  { id: 'doctor',   label: 'Doctor Coat' },
  { id: 'school',   label: 'School Blazer' },
  { id: 'witch',    label: 'Magic Cape' },
];
export const HATS = [
  { id: 'none',       label: 'None' },
  { id: 'bow',        label: '🎀 Bow' },
  { id: 'crown',      label: '👑 Crown' },
  { id: 'beanie',     label: '🧶 Beanie' },
  { id: 'catEars',    label: '🐱 Cat Ears' },
  { id: 'bunnyEars',  label: '🐰 Bunny Ears' },
  { id: 'flower',     label: '🌸 Flower' },
  { id: 'headphones', label: '🎧 Headphones' },
  { id: 'wizard',     label: '🧙 Wizard Hat' },
  { id: 'nurse',      label: '🩺 Nurse Cap' },
  { id: 'party',      label: '🎉 Party Hat' },
];
export const EYEWEAR = [
  { id: 'none',   label: 'None' },
  { id: 'round',  label: '👓 Round' },
  { id: 'hearts', label: '🩷 Heart Shades' },
  { id: 'stars',  label: '⭐ Star Shades' },
];
export const PET_SPECIES = [
  { id: 'cat',   name: 'Mochi',  emoji: '🐱', coat: '#ffbe76', stripe: '#e58e49', nose: '#ff8fb1', collar: '#ff6b9d' },
  { id: 'puppy', name: 'Pebble', emoji: '🐶', coat: '#d9a679', stripe: '#a6744c', nose: '#4a352d', collar: '#6ec6ff' },
  { id: 'bunny', name: 'Pip',    emoji: '🐰', coat: '#fff5f8', stripe: '#ffd1e3', nose: '#ff85b3', collar: '#7ce2c3' },
  { id: 'ghost', name: 'Boo',    emoji: '👻', coat: '#f2f0ff', stripe: '#d8d0ff', nose: '#ff9ec4', collar: '#ffd166' },
];

export const CHAT_TOPICS = ['🐱', '🥞', '🌈', '⭐', '☕', '🧁', '🦄', '🎨', '🫧', '🔭', '🎡', '👻'];

const CORE_BACKSTORIES = {
  mokka: {
    home: "Margot's House · Sunlit Loft",
    bedLabel: 'Quilted Four-Poster',
    bedSlotIdx: 0,
    bedtimeHour: 21.25,
    wakeHour: 7.25,
    bio: 'Aspiring pastry chef who sneaks warm croissants before breakfast and names every cloud.',
    byVenue: {
      skichalet: 'Alpine hot-chocolate champion who always insists on triple marshmallows after skiing.',
      lighthouse: 'Junior harbour spotter keeping a logbook of every dolphin and whale that swims past.',
      trinity: 'Visiting undergraduate studying the physics of buttered toast always landing face-down.',
      louvre: 'Art detective convinced the Mona Lisa secretly winks whenever nobody is looking.',
    },
  },
  pippa: {
    home: "Manon's Palladio · Painter's Attic",
    bedLabel: 'Lavender Canopy Bed',
    bedSlotIdx: 1,
    bedtimeHour: 21.75,
    wakeHour: 7.5,
    bio: 'Daydreaming watercolour artist who paints every island roof and talks to potted ferns.',
    byVenue: {
      skichalet: 'Sketches snowy Tyrolean peaks from the Alpenblick sofa with rosy cheeks.',
      haunted: 'Collects friendly ghost stories and brews glittery harmless frog potions.',
      dracula: 'Fascinated by Gothic stained glass and plays midnight duets with the castle organ.',
    },
  },
  boba: {
    home: 'Mokka Lane · Corner Loft',
    bedLabel: 'Sky-Blue Bunk',
    bedSlotIdx: 2,
    bedtimeHour: 22.25,
    wakeHour: 7.75,
    bio: 'Skateboard inventor and late-evening snack chef who can flip three pancakes at once.',
    byVenue: {
      lighthouse: 'Chief foghorn tester and amateur marine radio operator down in the chart room.',
      skichalet: 'Carves big air off the St. Anton snow kicker before diving straight into the cheese fondue.',
    },
  },
  lulu: {
    home: 'Mokka Cove · Cosy Studio',
    bedLabel: 'Mint Velvet Daybed',
    bedSlotIdx: 3,
    bedtimeHour: 21.5,
    wakeHour: 7.0,
    bio: 'Vinyl record collector and world-champion tea drinker who never misses 6pm dinner.',
    byVenue: {
      sweetshop: 'Official Belgian truffle quality-tester (strictly stops at two sweets… usually).',
      palace: 'Obsessed with royal corgis and insists on curtsying to every armchair.',
    },
  },
  sunny: {
    home: 'Mokka Terrace · Rooftop Suite',
    bedLabel: 'Golden Sunbed',
    bedSlotIdx: 4,
    bedtimeHour: 22.5,
    wakeHour: 8.0,
    bio: 'Chief archipelago party planner, stargazer, and undisputed champion of Whoopee Cushion pranks.',
    byVenue: {
      park: 'Knows every secret on the Vienna Riesenrad and has 42 claw-machine unicorn plushies.',
      botanique: 'Whispers compliments to the giant Victoria water lilies so they bloom brighter.',
    },
  },
  mochi: {
    home: 'Every Sunny Windowsill',
    bedLabel: 'Velvet Cat Cushion',
    bedSlotIdx: 5,
    bedtimeHour: 23.0,
    wakeHour: 6.5,
    bio: 'Local tabby cat recently elected Honorary Mayor of Mokka Island on a pro-nap platform.',
  },
};

const VENUE_SPEECH_LINES = {
  chat: [
    'Ooh, love your style!', 'Did Mochi eat my snack?', 'Fancy a game later?',
    'Best street on the island!', 'Want to redecorate?', 'Look at the weather!',
    'Guess what I just found!', 'Wanna spray a wall tag?',
  ],
  breakfast: ['Mmm, breakfast time!', 'Pancakes please!', 'Warm croissants!', 'Morning everyone!'],
  lunch:     ['What is for lunch?', 'Save me a seat!', 'Tummy is rumbling!', 'Lunchtime!'],
  dinner:    ['Dinner smells lush!', 'Pass the plates!', 'Family dinner time!', 'Ooh, hot food!'],
  bedtime:   ['Getting sleepy…', 'Off to my bed!', 'Night-night!', 'Time for pyjamas…'],
  church:    ['Lovely choir today!', 'Mind the steeple bell!', 'Such pretty stained glass!', 'Peaceful Sunday!'],
  lighthouse:['Tide is rolling in!', 'Keep the lantern bright!', 'Ahoy out there!', 'Spotted a dolphin!'],
  skichalet: ['Fresh powder today!', 'Fondue after this run!', 'Brrr, cosy fire!', 'Watch this ski jump!'],
  trinity:   ['Mind that falling apple!', 'Tea in Great Court?', 'Brilliant theorem!', 'Punting at four?'],
  dracula:   ['Did that painting blink?!', 'Bubble, bubble!', 'Spooky vibes tonight!', 'Who rang the bell?'],
  haunted:   ['Booo! Just kidding!', 'Stir the cauldron!', 'Is that a friendly ghost?', 'Rattle-rattle!'],
  sweetshop: ['Just ONE more sweet…', 'Rose macarons!!', 'Careful—tummy ache!', 'Mmm, Belgian choc!'],
  louvre:    ['She is smiling at me!', 'What a masterpiece!', 'Magnifique!', 'Bonjour Paris!'],
  trianon:   ['Tea in the gardens!', 'Very Versailles!', 'Lovely roses today!', 'Cake for everyone!'],
  palace:    ['Mind the Royal Corgi!', 'By Royal Decree!', 'Fancy a cuppa?', 'Splendid throne!'],
  nursery:   ['Time for a cuddle!', 'Who wants the ball pit?', 'Fresh nappies ready!', 'Lullaby time!'],
  baby:      ['Goo-goo! 🍼', 'Peek-a-boo! 🙈', 'Baa-baa! 🧸', 'Wheee! 🐴', 'Yum-yum! 🍓', 'Up-up! ✨'],
  graveyard: ['BOO!! Just kidding!', 'Time for Bone Disco!', 'Who rattled my lid?!', 'Lovely spooky moon!', 'Mind the cobwebs!'],
};

export function pickSpokenLine(venueType, category = 'chat', isBaby = false) {
  if (isBaby) {
    const bp = VENUE_SPEECH_LINES.baby;
    return bp[Math.floor(Math.random() * bp.length)];
  }
  const vPool = VENUE_SPEECH_LINES[venueType];
  if (category === 'chat' && vPool && Math.random() < 0.48) {
    return vPool[Math.floor(Math.random() * vPool.length)];
  }
  const pool = VENUE_SPEECH_LINES[category] || VENUE_SPEECH_LINES.chat;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getMealWindow(hour) {
  if (hour >= 7.5 && hour <= 9.25) return 'breakfast';
  if (hour >= 12.25 && hour <= 13.75) return 'lunch';
  if (hour >= 18.0 && hour <= 19.75) return 'dinner';
  return null;
}

export function applyCharacterProfile(char, venueType = 'villa', worldTitle = "Margot's House") {
  const p = CORE_BACKSTORIES[char.id];
  if (p) {
    char.homeName = char.homeName || (venueType === 'villa' ? p.home : `${worldTitle} · ${p.bedLabel}`);
    char.assignedBedLabel = char.assignedBedLabel || p.bedLabel;
    char.bedSlotIdx = char.bedSlotIdx ?? p.bedSlotIdx;
    char.bedtimeHour = p.bedtimeHour;
    char.wakeHour = p.wakeHour;
    char.backstory = (p.byVenue && p.byVenue[venueType]) || char.backstory || p.bio;
  } else {
    char.homeName = char.homeName || `${worldTitle}`;
    char.assignedBedLabel = char.assignedBedLabel || 'Cosy Bed';
    char.bedSlotIdx = char.bedSlotIdx ?? (Math.abs((char.id || 'x').charCodeAt(0)) % 5);
    char.bedtimeHour = char.bedtimeHour ?? (21.25 + (char.bedSlotIdx % 4) * 0.5);
    char.wakeHour = char.wakeHour ?? (7.0 + (char.bedSlotIdx % 3) * 0.4);
    char.backstory = char.backstory || `Friendly resident of ${worldTitle} who loves cosy meals and island adventures.`;
  }
  return char;
}

const POSTCARDS = [
  'Postcard from Antwerp: Mokka Island won Cutest Town! (+5 ⭐)',
  'Neighbour note: Everyone loves the new decorations! (+5 ⭐)',
  'Mayor of Mokka Island: Town Happiness is glowing! (+5 ⭐)',
  'Special delivery: Mystery treats for the whole island! (+5 ⭐)',
];

let nextUid = 1;

const FURNITURE_STATION_SPECS = {
  furnBed:      { baseId: 'bed',      name: 'Dream Bed',      emoji: '🛏️', w: 120, h: 100, capacity: 1, action: 'sleep',   verb: 'sleeping cosily in the dream bed',         effects: { energy: 38 },            duration: 8.5, petFriendly: true },
  furnSofa:     { baseId: 'sofa',     name: 'Cosy Sofa',      emoji: '🛋️', w: 128, h: 92,  capacity: 2, action: 'lounge',  verb: 'snuggling on the cosy sofa',               effects: { energy: 20, social: 14 }, duration: 6.5, petFriendly: true },
  furnBauhaus:  { baseId: 'bauhausSofa', name: 'Bauhaus Sofa',emoji: '🟥', w: 128, h: 92,  capacity: 2, action: 'lounge',  verb: 'lounging on the Bauhaus sofa',             effects: { energy: 20, fun: 12 },   duration: 6.5, petFriendly: true },
  furnThrone:   { baseId: 'throne',   name: 'Royal Throne',   emoji: '👑', w: 112, h: 124, capacity: 1, action: 'lounge',  verb: 'ruling the room from the Royal Throne!',   effects: { fun: 28, social: 16 },   duration: 6.5, stars: 4 },
  furnPiano:    { baseId: 'piano',    name: 'Grand Piano',    emoji: '🎹', w: 116, h: 110, capacity: 1, action: 'music',   verb: 'playing joyful melodies on the piano',     effects: { fun: 32, social: 14 },   duration: 6.5, stars: 4 },
  furnTv:       { baseId: 'tv',       name: 'Retro TV',       emoji: '📺', w: 96,  h: 96,  capacity: 2, action: 'watch',   verb: 'watching cartoons on the retro telly',     effects: { fun: 26 },               duration: 6.0 },
  furnPc:       { baseId: 'desk',     name: 'Gaming Desk',    emoji: '🖥️', w: 110, h: 108, capacity: 1, action: 'game',    verb: 'beating a high score on the gaming desk!', effects: { fun: 30 },               duration: 6.0, stars: 3 },
  furnVanity:   { baseId: 'vanity',   name: 'Vanity Mirror',  emoji: '🪞', w: 104, h: 118, capacity: 1, action: 'dressup', verb: 'glamming up at the vanity mirror ✨',      effects: { fun: 22, hygiene: 12 },  duration: 5.5, stars: 3 },
  furnEasel:    { baseId: 'easel',    name: 'Art Easel',      emoji: '🎨', w: 104, h: 118, capacity: 1, action: 'paint',   verb: 'painting a bright masterpiece!',           effects: { fun: 28 },               duration: 6.5, stars: 4 },
  furnTable:    { baseId: 'table',    name: 'Bistro Table',   emoji: '🍽️', w: 112, h: 92,  capacity: 2, action: 'snack',   verb: 'enjoying a cosy snack at the table',       effects: { hunger: 22, social: 14 },duration: 5.5 },
  furnClaw:     { baseId: 'claw',     name: 'Claw Machine',   emoji: '🕹️', w: 100, h: 128, capacity: 1, action: 'game',    verb: 'trying to win a plush at the claw machine!',effects:{ fun: 32 },               duration: 5.5, stars: 4 },
  furnArcade:   { baseId: 'arcade',   name: 'Arcade Cab',     emoji: '👾', w: 100, h: 128, capacity: 1, action: 'game',    verb: 'playing retro space arcade games!',        effects: { fun: 34 },               duration: 6.0, stars: 4 },
  furnBookcase: { baseId: 'bookshelf',name: 'Bookcase',       emoji: '📚', w: 96,  h: 132, capacity: 1, action: 'read',    verb: 'reading a storybook from the bookcase',    effects: { fun: 20, energy: 10 },   duration: 6.0 },
  furnWardrobe: { baseId: 'wardrobe', name: 'Wardrobe',       emoji: '👗', w: 96,  h: 136, capacity: 1, action: 'dressup', verb: 'picking a fabulous new outfit!',           effects: { fun: 24 },               duration: 5.0, stars: 3 },
  furnCauldron: { baseId: 'cauldron', name: 'Mini Cauldron',  emoji: '🧪', w: 92,  h: 92,  capacity: 1, action: 'brew',    verb: 'brewing sparkly bubble potions!',          effects: { fun: 30 },               duration: 5.5, stars: 4 },
  furnCatTree:  { baseId: 'catTree',  name: 'Cat Tower',      emoji: '🐱', w: 96,  h: 124, capacity: 1, action: 'play',    verb: 'climbing & purring on the cat tower!',     effects: { fun: 32, energy: 10 },   duration: 6.0, petOnly: true, petFriendly: true },
  furnScreen:   { baseId: 'changingScreen', name: 'Changing Screen', emoji: '🪞', w: 104, h: 132, capacity: 1, action: 'change', verb: 'changing behind the privacy screen ✨', effects: { fun: 20, hygiene: 12 }, duration: 2.8, stars: 3 },
  furnStove:    { baseId: 'stove',    name: 'Chef Stove',     emoji: '🍳', w: 100, h: 118, capacity: 1, action: 'cook',    verb: 'flipping golden sizzling pancakes in a chef hat! 👨‍🍳', effects: { hunger: 36, fun: 22 }, duration: 6.5, stars: 5 },
  furnFridge:   { baseId: 'fridge',   name: 'Retro Fridge',   emoji: '🧊', w: 96,  h: 146, capacity: 1, action: 'snack',   verb: 'grabbing chilled berries & treats',        effects: { hunger: 26 },            duration: 4.5 },
  furnEspresso: { baseId: 'espresso', name: 'Espresso Bar',   emoji: '☕', w: 118, h: 116, capacity: 1, action: 'barista', verb: 'pouring frothy heart-art lattes ☕💕',      effects: { energy: 26, fun: 20 },   duration: 5.5, stars: 4 },
  furnBath:     { baseId: 'bath',     name: 'Clawfoot Bath',  emoji: '🛁', w: 142, h: 108, capacity: 1, action: 'bath',    verb: 'splashing in a warm bubbly bath 🫧',       effects: { hygiene: 46, energy: 18 }, duration: 9.2, stars: 4 },
  furnMosaicTub:{ baseId: 'mosaicTub',name: 'Mosaic Spa Tub', emoji: '🫧', w: 144, h: 112, capacity: 1, action: 'bath',    verb: 'soaking in a rainbow mosaic spa tub 🫧',   effects: { hygiene: 48, energy: 22 }, duration: 9.2, stars: 5 },
  furnShower:   { baseId: 'shower',   name: 'Rain Shower',    emoji: '🚿', w: 76,  h: 158, capacity: 1, action: 'shower',  verb: 'singing in a warm misty rain shower 🚿',   effects: { hygiene: 46, energy: 14 }, duration: 9.2, stars: 4 },
  furnToilet:   { baseId: 'toilet',   name: 'Flushing Loo',   emoji: '🚽', w: 60,  h: 88,  capacity: 1, action: 'loo',     verb: 'busy on the loo… (P.U.!! 💨)',             effects: { hygiene: 14, fun: 8 },   duration: 4.8 },
  furnSink:     { baseId: 'sink',     name: 'Vanity Sink',    emoji: '🪥', w: 74,  h: 128, capacity: 1, action: 'wash',    verb: 'washing hands with minty bubbles',         effects: { hygiene: 26 },           duration: 4.2 },
  furnOrgan:    { baseId: 'organ',    name: 'Pipe Organ',     emoji: '🎼', w: 124, h: 156, capacity: 1, action: 'music',   verb: 'playing soaring cathedral organ chords!',  effects: { fun: 34, social: 14 },   duration: 6.5, stars: 5 },
  furnChalkboard:{baseId: 'chalkboard',name:'Chalkboard',     emoji: '✏️', w: 118, h: 126, capacity: 1, action: 'study',   verb: 'drawing hilarious chalk doodles!',         effects: { fun: 24 },               duration: 5.5, stars: 3 },
  furnCandy:    { baseId: 'candyCounter',name:'Sweet Counter',emoji: '🍭', w: 132, h: 112, capacity: 1, action: 'snack',   verb: 'picking rainbow gummy bears & macarons!',  effects: { hunger: 16, fun: 30 },   duration: 5.0, stars: 4 },
  furnChemLab:  { baseId: 'chemLab',  name: 'Science Lab',    emoji: '🔬', w: 124, h: 112, capacity: 1, action: 'brew',    verb: 'mixing fizzy rainbow science potions!',    effects: { fun: 30 },               duration: 6.0, stars: 5 },
  furnChest:    { baseId: 'treasureChest', name: 'Treasure Chest', emoji: '💎', w: 88, h: 78, capacity: 1, action: 'explore', verb: 'discovering sparkling pirate jewels!', effects: { fun: 28 }, duration: 4.8, stars: 4 },
  furnRug:      { baseId: 'sofa',     name: 'Rainbow Rug',    emoji: '🌈', w: 128, h: 42,  capacity: 2, action: 'lounge',  verb: 'lounging cosily on the fluffy rainbow rug', effects: { energy: 16, fun: 16 }, duration: 5.5, petFriendly: true },
  beanbag:      { baseId: 'sofa',     name: 'Beanbag',        emoji: '🟣', w: 72,  h: 54,  capacity: 1, action: 'lounge',  verb: 'flopping onto the squishy beanbag',        effects: { energy: 18, fun: 14 },   duration: 5.5, petFriendly: true },
  miniTent:     { baseId: 'bed',      name: 'Play Tent',      emoji: '⛺', w: 88,  h: 82,  capacity: 1, action: 'sleep',   verb: 'camping cosily inside the play tent!',     effects: { energy: 26, fun: 24 },   duration: 7.0, petFriendly: true },
  hammock:      { baseId: 'hammock',  name: 'Hammock',        emoji: '🏖️', w: 124, h: 96,  capacity: 1, action: 'lounge',  verb: 'rocking gently in the hammock',            effects: { energy: 28, fun: 20 },   duration: 7.0, petFriendly: true },
  pool:         { baseId: 'pool',     name: 'Swim Pool',      emoji: '🏊', w: 136, h: 86,  capacity: 2, action: 'swim',    verb: 'splashing happily in the pool!',           effects: { fun: 36, hygiene: 18 },  duration: 7.0, stars: 4 },
  fireplace:    { baseId: 'fireplace',name: 'Cosy Hearth',    emoji: '🔥', w: 112, h: 124, capacity: 1, action: 'lounge',  verb: 'warming toes by the cosy fireplace',       effects: { energy: 24, fun: 16 },   duration: 6.0 },
  furnCrib:     { baseId: 'crib',     name: 'Baby Crib',      emoji: '🍼', w: 126, h: 118, capacity: 1, action: 'sleep',   verb: 'napping cosily under the star mobile',     effects: { energy: 38 },            duration: 8.0, stars: 4 },
  furnBallPit:  { baseId: 'ballPit',  name: 'Rainbow Ball Pit',emoji:'🔴', w: 170, h: 102, capacity: 3, action: 'play',    verb: 'giggling in the Rainbow Ball Pit!!',       effects: { fun: 42, social: 20 },   duration: 6.5, stars: 5 },
  furnHighchair:{ baseId: 'highchair',name: 'Baby Highchair', emoji: '🍓', w: 84,  h: 112, capacity: 1, action: 'eat',     verb: 'munching berry snacks in the highchair',   effects: { hunger: 36, fun: 14 },   duration: 5.5, stars: 3 },
  furnSpookyGrave:{ baseId: 'spookyGrave', name: 'Ghost Grave', emoji: '🪦', w: 118, h: 126, capacity: 1, action: 'explore', verb: 'playing peek-a-boo with a giggling ghost! BOO!', effects: { fun: 32 },         duration: 5.5, stars: 5 },
};

export function getActiveStations(state) {
  const isEmptyCanvas = !!state?.worldFlags?.emptyCanvas;
  const base = isEmptyCanvas ? [] : getVenueConfig(state.venueType || 'villa').stations;
  if (!state?.props?.length) return base;
  const extras = [];
  for (const p of state.props) {
    if (p.heldBy || p.isDragged) continue;
    const spec = FURNITURE_STATION_SPECS[p.kind];
    if (!spec) continue;
    extras.push({
      ...spec,
      id: `propst_${p.id}`,
      propId: p.id,
      floor: p.floor ?? 0,
      x: p.x,
      y: getFloorY(p.floor ?? 0),
    });
  }
  return extras.length ? [...base, ...extras] : base;
}

export function getActiveRooms(state) {
  return getVenueConfig(state.venueType || 'villa').rooms;
}

export function findStation(state, id) {
  return getActiveStations(state).find(s => s.id === id) || null;
}

export function getRoomAtState(state, x, floor) {
  const rooms = getActiveRooms(state);
  return rooms.find(r => r.floor === floor && x >= r.x1 && x <= r.x2) || rooms[0];
}

export function createDefaultState(worldSlug = 'margot-house', worldTitle = "Margot's House", venueType = 'villa', opts = {}) {
  const isEmptyCanvas = !!opts?.emptyCanvas;
  const vCfg = getVenueConfig(venueType);
  const rawStarter = isEmptyCanvas ? [] : (vCfg.defaultProps || [
    // Real liftable, interactive items resting right on shelves, desks, tables & counters!
    ['book',       338, FLOOR_1_Y - 124, 1],
    ['camera',     382, FLOOR_1_Y - 124, 1],
    ['trophy',     494, FLOOR_1_Y - 96,  1],
    ['gamepad',    336, FLOOR_1_Y - 48,  1],
    ['teddy',      186, FLOOR_1_Y - 44,  1],
    ['potion',     702, FLOOR_1_Y - 120, 1],
    ['duck',       990, FLOOR_1_Y - 40,  1],
    ['apple',      264, FLOOR_0_Y - 148, 0],
    ['strawberry', 318, FLOOR_0_Y - 148, 0],
    ['croissant',  428, FLOOR_0_Y - 52,  0],
    ['latte',      464, FLOOR_0_Y - 52,  0],
    ['flower',     976, FLOOR_0_Y - 120, 0],
    ['ukulele',    686, FLOOR_0_Y - 12,  0],
    ['yarn',       995, FLOOR_0_Y - 10,  0],
    ['lavaLamp',   846, FLOOR_0_Y - 46,  0],
    ['cupcake',   1570, FLOOR_0_Y - 146, 0],
    ['boba',      1768, FLOOR_0_Y - 50,  0],
    ['plant',     1436, FLOOR_1_Y - 10,  1],
  ]);
  const enrichedTuples = isEmptyCanvas ? [] : buildEnrichedPropsForVenue(venueType, rawStarter);
  const starterProps = enrichedTuples.map(([k, x, y, f]) => {
    const p = makeProp(k, x, y, f);
    if (y >= getFloorY(f) - 54) p.depthY = y;
    return p;
  });

  const chars = [
    makeCharacter({
      id: 'mokka', name: 'Mokka', trait: 'foodie', floor: 0, x: venueType === 'skichalet' ? 420 : 1520, pitch: 1.08,
      skin: '#e5ab80', hairColor: '#3b2720', hairStyle: 'pigtails',
      outfitStyle: venueType === 'hospital' ? 'doctor' : (venueType === 'school' ? 'school' : (venueType === 'skichalet' ? 'hoodie' : 'dress')),
      outfitColor: '#ff7eb6', hat: venueType === 'hospital' ? 'nurse' : (venueType === 'skichalet' ? 'beanie' : 'bow'), eyewear: 'none',
    }),
    makeCharacter({
      id: 'pippa', name: 'Pippa', trait: 'creative', floor: 1, x: 745, pitch: 1.22,
      skin: '#ffe4ce', hairColor: '#eab543', hairStyle: 'twinBuns',
      outfitStyle: venueType === 'haunted' ? 'witch' : 'overalls',
      outfitColor: '#b392ff', hat: venueType === 'haunted' ? 'wizard' : 'flower', eyewear: 'round',
    }),
    makeCharacter({
      id: 'boba', name: 'Boba', trait: 'playful', floor: 0, x: 790, pitch: 0.92,
      skin: '#f7cca8', hairColor: '#69b3ff', hairStyle: 'spiky',
      outfitStyle: 'hoodie', outfitColor: '#ffd166', hat: 'catEars', eyewear: 'none',
    }),
    makeCharacter({
      id: 'lulu', name: 'Lulu', trait: 'cosy', floor: 1, x: 300, pitch: 1.15,
      skin: '#c9865b', hairColor: '#ff7fb6', hairStyle: 'curly',
      outfitStyle: 'stripes', outfitColor: '#7ce2c3', hat: 'headphones', eyewear: 'none',
    }),
    makeCharacter({
      id: 'sunny', name: 'Sunny', trait: 'social', floor: 0, x: venueType === 'skichalet' ? 1280 : 1715, pitch: 1.02,
      skin: '#965c3a', hairColor: '#3b2720', hairStyle: 'waves',
      outfitStyle: 'jumper', outfitColor: '#ff9a76', hat: venueType === 'skichalet' ? 'beanie' : 'crown', eyewear: 'hearts',
    }),
    makePet({ id: 'mochi', species: (venueType === 'haunted' || venueType === 'dracula') ? 'ghost' : 'cat', floor: 0, x: 1010 }),
  ];

  // Haunted Manor & Dracula's Castle special residents: Phasing Ghosts + Friendly Basement Skeletons!
  if (venueType === 'haunted' || venueType === 'dracula') {
    const boo = chars[chars.length - 1];
    boo.name = 'Boo';
    boo.look.phasing = true;
    boo.phaseOffset = 0;

    const wisp = makePet({ id: 'wisp', name: 'Wisp', species: 'ghost', floor: 1, x: 840 });
    wisp.look.phasing = true;
    wisp.phaseOffset = 3.1;
    chars.push(wisp);

    chars.push(
      makeCharacter({
        id: 'skelly', name: 'Skelly', trait: 'playful', floor: -1, x: 260, pitch: 1.28,
        spriteKey: 'char_skeleton', skin: '#fff7ee', hairColor: '#4b3d63', outfitColor: '#9b82e3',
      }),
      makeCharacter({
        id: 'bony', name: 'Bony', trait: 'social', floor: -1, x: 760, pitch: 0.96,
        spriteKey: 'char_skeleton', skin: '#fff7ee', hairColor: '#4b3d63', outfitColor: '#ffd166',
      })
    );
  }

  // Trinity College Cambridge — populated by famous intellectual legends!
  if (venueType === 'trinity') {
    chars.length = 0;
    chars.push(
      makeCharacter({ id: 'newton',   name: 'Sir Isaac',    trait: 'creative', floor: 1, x: 280,  pitch: 0.92, spriteKey: 'char_newton',   skin: '#ffe4ce', hairColor: '#8c6244', outfitColor: '#8c3b5c', homeName: 'Trinity · E Staircase', assignedBedLabel: 'Fellows Four-Poster', bedtimeHour: 22.5, wakeHour: 7.5, backstory: 'Fiercely protective of the Great Court apple tree and always testing gravity with croissants.' }),
      makeCharacter({ id: 'curie',    name: 'Marie Curie',  trait: 'creative', floor: 1, x: 1290, pitch: 1.14, spriteKey: 'char_curie',    skin: '#ffe4ce', hairColor: '#5c3c28', outfitColor: '#3d5a80', homeName: 'Trinity · Wren Suite', assignedBedLabel: 'Oak Study Bed', bedtimeHour: 22.75, wakeHour: 7.25, backstory: 'Double Nobel laureate who keeps glowing notebooks on the library desk and never skips tea.' }),
      makeCharacter({ id: 'turing',   name: 'Alan Turing',  trait: 'playful',  floor: 0, x: 780,  pitch: 0.96, spriteKey: 'char_turing',   skin: '#ffe4ce', hairColor: '#5c4033', outfitColor: '#b58d67', homeName: 'Trinity · Clock Court', assignedBedLabel: 'Scholar Bunk', bedtimeHour: 23.0, wakeHour: 7.75, backstory: 'Codebreaker and long-distance runner who encrypts the Great Hall dinner menu for fun.' }),
      makeCharacter({ id: 'lovelace', name: 'Ada Lovelace', trait: 'social',   floor: 0, x: 420,  pitch: 1.18, spriteKey: 'char_lovelace', skin: '#ffe4ce', hairColor: '#3a2a24', outfitColor: '#489fb5', homeName: 'Trinity · Neville Wing', assignedBedLabel: 'Velvet Daybed', bedtimeHour: 22.0, wakeHour: 7.5, backstory: 'First computer programmer who writes musical algorithms on the library chalkboard.' }),
      makeCharacter({ id: 'mokka',    name: 'Mokka',        trait: 'foodie',   floor: 0, x: 1460, pitch: 1.08, skin: '#e5ab80', hairColor: '#3b2720', hairStyle: 'pigtails', outfitStyle: 'school', outfitColor: '#ff7eb6', hat: 'bow', eyewear: 'none' }),
      makePet({ id: 'mochi', species: 'cat', floor: 0, x: 1750 }),
    );
  }

  // St. Mokka Village Church — Purpose-Staged Priest, Choir & Congregation actively holding service!
  if (venueType === 'church') {
    chars.length = 0;
    const priest = makeCharacter({ id: 'priest',  name: 'Father Thomas', trait: 'social',   role: 'priest', floor: 0, x: 1240, pitch: 0.84, skin: '#f5cfa8', hairColor: '#c9c4be', hairStyle: 'short',   outfitStyle: 'suit',   outfitColor: '#2c303e', hat: 'none',   eyewear: 'round', homeName: 'St. Mokka Vicarage', assignedBedLabel: 'Vicarage Quilt Bed', bedtimeHour: 21.5, wakeHour: 6.75, backstory: 'Gentle village vicar with a booming laugh and a secret weakness for choir biscuits.' });
    priest.state = 'acting'; priest.targetStationId = 'lectern'; priest.actionTimer = 14; priest.activityText = 'Delivering a warm village sermon!';
    const ch1 = makeCharacter({ id: 'choir1',  name: 'Clara',         trait: 'creative', role: 'choir',  floor: 1, x: 224,  pitch: 1.24, skin: '#ffe0c4', hairColor: '#e6b85c', hairStyle: 'waves',   outfitStyle: 'dress',  outfitColor: '#8e2d4a', hat: 'bow',    eyewear: 'none', homeName: 'Bell Lane Cottage', assignedBedLabel: 'Rose Attic Bed', bedtimeHour: 21.0, wakeHour: 7.25, backstory: 'Head soprano of the village choir who can hit high C without waking the church mice.' });
    ch1.state = 'acting'; ch1.targetStationId = 'stageMic'; ch1.actionTimer = 14; ch1.activityText = 'Singing choir harmonies ♪♫';
    const ch2 = makeCharacter({ id: 'choir2',  name: 'Oliver',        trait: 'creative', role: 'choir',  floor: 1, x: 294,  pitch: 1.06, skin: '#d89b72', hairColor: '#3a251c', hairStyle: 'curly',   outfitStyle: 'dress',  outfitColor: '#8e2d4a', hat: 'none',   eyewear: 'none', homeName: 'Orchard Row', assignedBedLabel: 'Oak Bunk', bedtimeHour: 21.25, wakeHour: 7.25, backstory: 'Enthusiastic choir singer who always volunteers to pull the giant steeple bell rope.' });
    ch2.state = 'acting'; ch2.targetStationId = 'stageMic'; ch2.actionTimer = 14; ch2.activityText = 'Singing choir harmonies ♪♫';
    const org = makeCharacter({ id: 'organist',name: 'Sophie',        trait: 'creative', role: 'organ',  floor: 1, x: 750,  pitch: 1.15, skin: '#ffe4ce', hairColor: '#b5563c', hairStyle: 'bob',     outfitStyle: 'dress',  outfitColor: '#3c5a78', hat: 'beret',  eyewear: 'round', homeName: 'Choir Loft Flat', assignedBedLabel: 'Organist Divan', bedtimeHour: 22.0, wakeHour: 7.5, backstory: 'Virtuoso organist who sneaks cheerful pop tunes into Bach fugues when nobody notices.' });
    org.state = 'acting'; org.targetStationId = 'organ'; org.actionTimer = 14; org.activityText = 'Playing soaring Bach cathedral organ!';
    const c1 = makeCharacter({ id: 'cong1',   name: 'Mrs. Bell',     trait: 'cosy',     role: 'attend', floor: 0, x: 280,  pitch: 1.08, skin: '#f2c6a0', hairColor: '#d9d5d0', hairStyle: 'bun',     outfitStyle: 'jumper', outfitColor: '#6b9ac4', hat: 'flower', eyewear: 'round', homeName: 'Rosehip Cottage', assignedBedLabel: 'Patchwork Bed', bedtimeHour: 21.0, wakeHour: 7.0, backstory: 'Village jam-making champion who brings mint imperials to every Sunday service.' });
    c1.state = 'acting'; c1.targetStationId = 'altarPews'; c1.actionTimer = 14; c1.activityText = 'Attending Sunday service in the pews';
    const c2 = makeCharacter({ id: 'cong2',   name: 'Pippa',         trait: 'social',   role: 'attend', floor: 0, x: 650,  pitch: 1.16, skin: '#e5ab80', hairColor: '#4c2e22', hairStyle: 'pigtails',outfitStyle: 'dress',  outfitColor: '#f28eb2', hat: 'bow',    eyewear: 'none', homeName: 'Meadow House', assignedBedLabel: 'Canopy Bed', bedtimeHour: 21.5, wakeHour: 7.5, backstory: 'Loves sketching the rainbow light spilling through the stained-glass rose window.' });
    c2.state = 'acting'; c2.targetStationId = 'pewBench'; c2.actionTimer = 14; c2.activityText = 'Listening peacefully to the choir';
    chars.push(priest, ch1, ch2, org, c1, c2);
  }

  // Historic Eddystone Lighthouse — Lighthouse Keeper & Maritime Crew!
  if (venueType === 'lighthouse') {
    chars.length = 0;
    chars.push(
      makeCharacter({ id: 'keeper', name: 'Capt. Barnaby', trait: 'creative', role: 'keeper', floor: 1, x: 820,  pitch: 0.86, skin: '#f2c49e', hairColor: '#d4cec6', hairStyle: 'short',   outfitStyle: 'hoodie',  outfitColor: '#e8b62c', hat: 'beanie', eyewear: 'none', homeName: 'Eddystone · Keeper Bunk', assignedBedLabel: 'Captain Bunk', bedtimeHour: 22.5, wakeHour: 6.5, backstory: 'Retired Atlantic sea captain who polishes the First-Order Fresnel lens every dusk.' }),
      makeCharacter({ id: 'mokka',  name: 'Mokka',         trait: 'foodie',   role: 'crew',   floor: 0, x: 860,  pitch: 1.08, skin: '#e5ab80', hairColor: '#3b2720', hairStyle: 'pigtails',outfitStyle: 'stripes', outfitColor: '#3a7ca5', hat: 'bow',    eyewear: 'none' }),
      makeCharacter({ id: 'boba',   name: 'Boba',          trait: 'playful',  role: 'crew',   floor: 0, x: 1180, pitch: 0.94, skin: '#f7cca8', hairColor: '#69b3ff', hairStyle: 'spiky',   outfitStyle: 'hoodie',  outfitColor: '#ffd166', hat: 'catEars',eyewear: 'none' }),
      makePet({ id: 'mochi', name: 'Salty Cat', species: 'cat', floor: 0, x: 1520, homeName: 'Eddystone · Supply Jetty', assignedBedLabel: 'Warm Rope Coil', backstory: 'Fearless lighthouse sea-cat who naps beside the lobster pots and watches the tide.' }),
    );
  }

  // Mokka Baby Nursery — Adorable Toca Babies + Kind Nanny Clara + Mochi Cat!
  if (venueType === 'nursery') {
    chars.length = 0;
    const pip = makeCharacter({ id: 'baby_pip', name: 'Baby Pip', isBaby: true, trait: 'playful', role: 'baby', floor: 0, x: 306, pitch: 1.48, skin: '#ffe4ce', hairColor: '#eab543', hairStyle: 'curly', outfitStyle: 'jumper', outfitColor: '#7ce2c3', hat: 'none', eyewear: 'none', homeName: 'Mokka Nursery · Cloud Crib', assignedBedLabel: 'Cloud Crib', bedtimeHour: 19.5, wakeHour: 7.0, backstory: 'Giggliest baby on Mokka Island who can cannonball into the Rainbow Ball Pit on command.' });
    pip.state = 'acting'; pip.targetStationId = 'ballPit'; pip.actionTimer = 10; pip.activityText = 'Diving & giggling in the Rainbow Ball Pit!!';
    const coco = makeCharacter({ id: 'baby_coco', name: 'Baby Coco', isBaby: true, trait: 'cosy', role: 'baby', floor: 1, x: 224, pitch: 1.54, skin: '#c9865b', hairColor: '#3b2720', hairStyle: 'twinBuns', outfitStyle: 'dress', outfitColor: '#ff9ec4', hat: 'bow', eyewear: 'none', homeName: 'Mokka Nursery · Starry Crib', assignedBedLabel: 'Starry Crib', bedtimeHour: 19.75, wakeHour: 7.25, backstory: 'Loves rubber duckies, lullaby mobiles, and clapping along to every nursery rhyme.' });
    coco.state = 'acting'; coco.targetStationId = 'crib'; coco.actionTimer = 10; coco.activityText = 'Napping sweetly under the star mobile';
    const leo = makeCharacter({ id: 'baby_leo', name: 'Baby Leo', isBaby: true, trait: 'foodie', role: 'baby', floor: 0, x: 1236, pitch: 1.44, skin: '#f7cca8', hairColor: '#c97b3e', hairStyle: 'fringe', outfitStyle: 'overalls', outfitColor: '#6ec6ff', hat: 'beanie', eyewear: 'none', homeName: 'Mokka Nursery · Honey Loft', assignedBedLabel: 'Cloud Crib', bedtimeHour: 20.0, wakeHour: 7.0, backstory: 'Champion strawberry-purée eater who gets berry speckles on both chubby cheeks.' });
    leo.state = 'acting'; leo.targetStationId = 'highchair'; leo.actionTimer = 10; leo.activityText = 'Munching strawberry purée in the highchair! 🍓';
    const nanny = makeCharacter({ id: 'nanny_clara', name: 'Nanny Clara', trait: 'social', role: 'nanny', floor: 0, x: 640, pitch: 1.12, skin: '#e5ab80', hairColor: '#5c3c28', hairStyle: 'bun', outfitStyle: 'doctor', outfitColor: '#ffb6d9', hat: 'flower', eyewear: 'round', homeName: 'Mokka Nursery · Nanny Flat', assignedBedLabel: 'Nanny Cuddle Sofa', bedtimeHour: 22.0, wakeHour: 6.75, backstory: 'Warm-hearted nursery carer who always has spare dummies, warm milk, and three stories ready.' });
    const kitty = makePet({ id: 'mochi', name: 'Mochi', species: 'cat', floor: 0, x: 840, homeName: 'Mokka Nursery · Soft Rug', assignedBedLabel: 'Plush Cushion', backstory: 'Gentle nursery tabby who lets babies pat her fluffy ears and guards the nap cribs.' });
    chars.push(pip, coco, leo, nanny, kitty);
  }

  // Spooky Mokka Graveyard — Friendly Caretaker, Skeletons & Cheeky Phasing Ghosts!
  if (venueType === 'graveyard') {
    chars.length = 0;
    const grim = makeCharacter({ id: 'grimshaw', name: 'Grimshaw', trait: 'cosy', role: 'caretaker', floor: 0, x: 920, pitch: 0.84, skin: '#f5d8c2', hairColor: '#b8b4c4', hairStyle: 'waves', outfitStyle: 'witch', outfitColor: '#3c3648', hat: 'wizard', eyewear: 'round', homeName: 'Spooky Graveyard · Gatekeeper Lodge', assignedBedLabel: 'Gatekeeper Bunk', bedtimeHour: 13.0, wakeHour: 18.0, backstory: 'Cheerful midnight cemetery keeper who polishes every gravestone and brews marshmallow cocoa for ghosts.' });
    const barnaby = makeCharacter({ id: 'barnaby_bones', name: 'Barnaby Bones', trait: 'playful', role: 'skeleton', floor: -1, x: 760, pitch: 1.18, spriteKey: 'char_skeleton', skin: '#fff7ee', hairColor: '#4b3d63', outfitColor: '#c78cff', homeName: 'Spooky Graveyard · Bone Disco Vault', assignedBedLabel: 'Velvet Crypt Bench', backstory: 'Undisputed DJ of the underground Bone Disco who plays xylophone solos on his own ribs.' });
    const skelly = makeCharacter({ id: 'skelly', name: 'Skelly', trait: 'social', role: 'skeleton', floor: -1, x: 320, pitch: 1.28, spriteKey: 'char_skeleton', skin: '#fff7ee', hairColor: '#4b3d63', outfitColor: '#ffd166', homeName: 'Spooky Graveyard · Mummy Catacombs', assignedBedLabel: 'Carved Sarcophagus', backstory: 'Tells terrible skeleton jokes ("I have a bone to pick with you!") and loves midnight hide-and-seek.' });
    const boo = makePet({ id: 'boo', name: 'Boo', species: 'ghost', floor: 0, x: 1240, homeName: 'Spooky Graveyard · Count Nap Tomb', assignedBedLabel: 'Moonlit Cloud', backstory: 'Giggling sheet-ghost who tries very hard to be scary but always bursts out laughing.' });
    boo.look.phasing = true; boo.phaseOffset = 0;
    const wisp = makePet({ id: 'wisp', name: 'Wisp', species: 'ghost', floor: 1, x: 310, homeName: 'Spooky Graveyard · Midnight Bell Tower', assignedBedLabel: 'Belfry Beam', backstory: 'Twinkling lavender ghost who rings the midnight bell whenever someone brings cupcakes.' });
    wisp.look.phasing = true; wisp.phaseOffset = 2.8;
    chars.push(grim, barnaby, skelly, boo, wisp);
  }

  chars.forEach((ch, idx) => {
    ch.bedSlotIdx = ch.bedSlotIdx ?? idx;
    applyCharacterProfile(ch, venueType, worldTitle);
  });

  return {
    worldSlug,
    worldTitle,
    venueType,
    stars: 25,
    timeHours: (venueType === 'haunted' || venueType === 'dracula' || venueType === 'graveyard') ? 21.6 : 9.5,
    speed: 1,
    freeWill: true,
    selectedId: null,
    worldFlags: {
      lampOn: venueType === 'haunted' || venueType === 'dracula' || venueType === 'graveyard',
      ceilingLightsOn: true,
      curtainsClosed: false,
      wardrobeOpen: false,
      bathFull: true,
      bathPlugged: true,
      bathTapOn: false,
      bathWaterLevel: 1.0,
      sinkOn: false,
      sinkRunning: 0,
      showerOn: false,
      toiletLidOpen: false,
      toiletFlush: 0,
      toiletStink: 0,
      toiletStinkX: 856,
      toiletStinkY: FLOOR_1_Y,
      emptyCanvas: isEmptyCanvas,
      ovenOn: true,
      weather: venueType === 'skichalet' ? 'snow' : ((venueType === 'haunted' || venueType === 'dracula') ? 'storm' : 'sunny'),
      fridgeOpen: false,
      microwaveOpen: false,
      microwaveCooking: 0,
      microwaveItem: null,
      toasterPop: 0,
      tvOn: true,
      tvChannel: 0,
      pcOn: true,
      pcGame: 0,
      radioOn: false,
      espressoSteam: 0,
      mailboxFlag: true,
      flowerBloom: 0.55,
      // Venue-specific interactive toggles & animations!
      chalkLesson: 0,
      chalkText: venueType === 'trinity' ? 'F = m · a  🍎' : (venueType === 'lighthouse' ? 'Tide: High · All Clear ⚓' : '2 + 2 = 4 ✨'),
      chalkDrawing: [],
      lockersOpen: false,
      chemFizz: 0,
      xraySlide: 0,
      sirenOn: false,
      heliSpin: 0,
      ferrisFast: true,
      secretOpen: false,
      chandelierOn: true,
      pumpkinsLit: true,
      cauldronGlow: 0,
      cauldronStir: 0,
      cauldronColor: '#c78cff',
      cauldronBrews: 0,
      cameraFlash: 0,
      topiaryStyle: {},
      plantBloom: {},
      poltergeistTimer: 0,
      poltergeistCooldown: 22,
      skeletonDance: 0,
      chestOpen: false,
      sarcophagusOpen: false,
      gravePop: {},
      nappyPuff: 0,
      ballPitBounce: 0,
      horseRock: 0,
      pramRoll: 0,
      fireplaceOn: true,
      xmasLightsOn: true,
      coasterTurbo: false,
      roofTheme: venueType === 'school' ? 'gold' : (venueType === 'hospital' ? 'sky' : (venueType === 'park' ? 'berry' : (venueType === 'haunted' || venueType === 'loft' ? 'lavender' : 'coral'))),
      roomThemes: { bedroom: 'strawberry', bath: 'mint', kitchen: 'butter', living: 'peach', cafe: 'butter' },
      easelStrokes: [
        { x: 0.28, y: 0.68, r: 10, c: '#7ce2c3' },
        { x: 0.58, y: 0.44, r: 12, c: '#ffd166' },
        { x: 0.72, y: 0.62, r: 8,  c: '#ff7eb6' },
      ],
    },
    ambient: {
      vehicles: [
        { kind: 'bus',     x: -180,          dir: 1,  speed: 102, lane: 0, cooldown: 1.5 },
        { kind: 'bike',    x: WORLD_W + 120, dir: -1, speed: 78,  lane: 1, cooldown: 3.5 },
        { kind: 'car',     x: -260,          dir: 1,  speed: 158, lane: 1, cooldown: 8.0 },
      ],
      birds: [
        { x: 220, y: 95, vx: 22, phase: 0 },
        { x: 960, y: 74, vx: 18, phase: 2.1 },
      ],
    },
    characters: chars,
    props: starterProps,
    particles: [],
    ticker: { emoji: '✨', text: `Welcome to ${worldTitle}! Tap any room to zoom in full-screen, or tap objects to play!` },
    tickerSeq: 0,
  };
}

export function makeCharacter(opts = {}) {
  const id = opts.id || `friend_${Date.now()}_${nextUid++}`;
  const floor = opts.floor ?? 0;
  const x = clampXForFloor(opts.x ?? 720, floor);
  const eyewear = opts.eyewear || (opts.glasses ? 'round' : 'none');
  return {
    id, isPet: false, isBaby: !!opts.isBaby,
    name: opts.name || 'Mimi',
    trait: opts.trait || TRAITS[Math.floor(Math.random() * TRAITS.length)].id,
    role: opts.role || null,
    homeName: opts.homeName || null,
    assignedBedLabel: opts.assignedBedLabel || null,
    bedSlotIdx: opts.bedSlotIdx ?? null,
    backstory: opts.backstory || null,
    bedtimeHour: opts.bedtimeHour ?? (21.25 + Math.random() * 2.0),
    wakeHour: opts.wakeHour ?? (6.8 + Math.random() * 1.4),
    floor, x, y: getFloorY(floor),
    facing: 1,
    pitch: opts.pitch ?? (0.9 + Math.random() * 0.36),
    look: {
      skin: opts.skin || SKIN_TONES[0],
      hairColor: opts.hairColor || HAIR_COLORS[0],
      hairStyle: opts.hairStyle || 'bob',
      outfitStyle: opts.outfitStyle || 'jumper',
      outfitColor: opts.outfitColor || OUTFIT_COLORS[0],
      hat: opts.hat || 'none',
      eyewear,
      glasses: eyewear !== 'none',
      customized: !!opts.customized,
      spriteKey: opts.spriteKey || null,
    },
    needs: {
      hunger: 66 + Math.random() * 26,
      energy: 68 + Math.random() * 26,
      fun:    62 + Math.random() * 28,
      hygiene:72 + Math.random() * 22,
      social: 64 + Math.random() * 28,
    },
    state: 'idle',
    activityText: 'Exploring',
    waypoints: [],
    targetStationId: null,
    targetPartnerId: null,
    actionTimer: 0,
    thinkCooldown: 1.2 + Math.random() * 2.5,
    heldPropId: null,
    bubble: null,
    mood: 'happy',
    sugarCount: 0,
    sugarDecay: 0,
    sickTimer: 0,
    gag: null,
    gagTimer: 0,
    animPhase: Math.random() * Math.PI * 2,
    blinkTimer: 2 + Math.random() * 3,
    isBlinking: false,
    vx: 0, vy: 0, dangleAngle: 0,
    friendships: {},
  };
}

export function makePet(opts = {}) {
  const sp = PET_SPECIES.find(p => p.id === (opts.species || opts.look?.species)) || PET_SPECIES[0];
  const floor = opts.floor ?? 0;
  const x = clampXForFloor(opts.x ?? 1010, floor);
  return {
    id: opts.id || `pet_${Date.now()}_${nextUid++}`,
    isPet: true,
    name: opts.name || sp.name,
    trait: 'playful',
    homeName: opts.homeName || 'Every Sunny Windowsill',
    assignedBedLabel: opts.assignedBedLabel || 'Velvet Pet Cushion',
    backstory: opts.backstory || 'Loves sunlit naps, yarn balls, and sneaking bites of croissant.',
    floor, x, y: getFloorY(floor),
    facing: -1,
    pitch: 1.32,
    look: { species: sp.id, coat: sp.coat, stripe: sp.stripe, nose: sp.nose, collar: sp.collar, ...(opts.look || {}) },
    needs: { hunger: 76, energy: 70, fun: 74, hygiene: 92, social: 76 },
    state: 'idle',
    activityText: 'Exploring happily',
    waypoints: [], targetStationId: null, targetPartnerId: null,
    actionTimer: 0, thinkCooldown: 1.6, heldPropId: null, bubble: null,
    mood: 'happy', animPhase: 0, blinkTimer: 2.4, isBlinking: false,
    vx: 0, vy: 0, dangleAngle: 0, friendships: {},
  };
}

export const makeCat = makePet;

export function makeProp(kind, x, y, floor = null, isOn = true, extra = null) {
  const def = PROP_BY_KIND[kind] || PROP_BY_KIND.cupcake;
  const f = floor ?? getFloorForY(y);
  const fy = getFloorY(f);
  // Wall Art / Graffiti stays pinned right on the wall; items placed on shelves/tables stay perched there!
  const pinnedY = def.wallArt ? Math.round(y) : ((y <= fy - 58 && !def.isFurniture) ? Math.round(y) : null);
  return {
    id: `prop_${Date.now()}_${nextUid++}`,
    kind: def.kind,
    x, y, floor: f,
    isOn: isOn !== false,
    pinnedY,
    customText: extra?.customText || null,
    customColor: extra?.customColor || null,
    vx: 0, vy: 0,
    bob: Math.random() * Math.PI * 2,
    heldBy: null,
    isDragged: false,
  };
}

export function serializeWorld(state) {
  return {
    version: 3,
    worldSlug: state.worldSlug || 'margot-house',
    worldTitle: state.worldTitle || "Margot's House",
    venueType: state.venueType || 'villa',
    stars: Math.round(state.stars || 0),
    timeHours: Number(state.timeHours.toFixed(2)),
    worldFlags: {
      lampOn: !!state.worldFlags.lampOn,
      ceilingLightsOn: state.worldFlags.ceilingLightsOn !== false,
      curtainsClosed: !!state.worldFlags.curtainsClosed,
      wardrobeOpen: !!state.worldFlags.wardrobeOpen,
      bathFull: !!state.worldFlags.bathFull,
      bathPlugged: state.worldFlags.bathPlugged !== false,
      bathWaterLevel: Number((state.worldFlags.bathWaterLevel ?? 1).toFixed(2)),
      ovenOn: state.worldFlags.ovenOn !== false,
      emptyCanvas: !!state.worldFlags.emptyCanvas,
      weather: state.worldFlags.weather || 'sunny',
      topiaryStyle: { ...(state.worldFlags.topiaryStyle || {}) },
      plantBloom: { ...(state.worldFlags.plantBloom || {}) },
      fridgeOpen: !!state.worldFlags.fridgeOpen,
      tvOn: !!state.worldFlags.tvOn,
      tvChannel: state.worldFlags.tvChannel || 0,
      chalkLesson: state.worldFlags.chalkLesson || 0,
      lockersOpen: !!state.worldFlags.lockersOpen,
      xraySlide: state.worldFlags.xraySlide || 0,
      sirenOn: !!state.worldFlags.sirenOn,
      ferrisFast: state.worldFlags.ferrisFast !== false,
      secretOpen: !!state.worldFlags.secretOpen,
      chandelierOn: state.worldFlags.chandelierOn !== false,
      pumpkinsLit: state.worldFlags.pumpkinsLit !== false,
      flowerBloom: Number((state.worldFlags.flowerBloom || 0.5).toFixed(2)),
      roofTheme: state.worldFlags.roofTheme || 'coral',
      roomThemes: { ...(state.worldFlags.roomThemes || {}) },
      easelStrokes: (state.worldFlags.easelStrokes || []).slice(-42),
    },
    characters: state.characters.map(c => ({
      id: c.id, isPet: !!c.isPet, isBaby: !!c.isBaby, name: c.name, trait: c.trait, role: c.role || null,
      floor: c.floor, x: Math.round(c.x), pitch: Number((c.pitch || 1).toFixed(2)),
      look: { ...c.look },
      needs: {
        hunger: Math.round(c.needs.hunger), energy: Math.round(c.needs.energy),
        fun: Math.round(c.needs.fun), hygiene: Math.round(c.needs.hygiene), social: Math.round(c.needs.social),
      },
      friendships: { ...(c.friendships || {}) },
    })),
    props: state.props.slice(0, 110).map(p => {
      const o = { kind: p.kind, x: Math.round(p.x), y: Math.round(p.y), floor: p.floor, isOn: p.isOn !== false, pinnedY: p.pinnedY ?? null };
      if (p.customText) o.customText = p.customText;
      if (p.customColor) o.customColor = p.customColor;
      return o;
    }),
  };
}

export function hydrateWorld(snapshot, fallbackSlug = 'margot-house', fallbackTitle = "Margot's House", fallbackVenue = 'villa') {
  const slug = snapshot?.worldSlug || fallbackSlug;
  let venueType = snapshot?.venueType || fallbackVenue || 'villa';
  // Upgrade Manon's house smoothly into the Italian Palladian Villa Rotonda!
  if (slug === 'manon-house' && (venueType === 'villa' || venueType === 'loft')) venueType = 'palladian';
  const base = createDefaultState(
    slug,
    slug === 'manon-house' ? "Manon's Palladio" : (snapshot?.worldTitle || fallbackTitle),
    venueType,
    { emptyCanvas: !!snapshot?.worldFlags?.emptyCanvas }
  );
  if (!snapshot || typeof snapshot !== 'object') return base;
  if (typeof snapshot.stars === 'number') base.stars = snapshot.stars;
  if (typeof snapshot.timeHours === 'number') base.timeHours = snapshot.timeHours;
  if (snapshot.worldFlags) {
    Object.assign(base.worldFlags, snapshot.worldFlags);
    if (snapshot.worldFlags.roomThemes) {
      base.worldFlags.roomThemes = { ...base.worldFlags.roomThemes, ...snapshot.worldFlags.roomThemes };
    }
    if (Array.isArray(snapshot.worldFlags.easelStrokes)) {
      base.worldFlags.easelStrokes = snapshot.worldFlags.easelStrokes.slice(-42);
    }
  }
  if (Array.isArray(snapshot.characters) && snapshot.characters.length >= 1) {
    base.characters = snapshot.characters.map(sc => {
      const c = sc.isPet ? makePet(sc) : makeCharacter({
        id: sc.id, name: sc.name, trait: sc.trait, isBaby: !!sc.isBaby, role: sc.role || null,
        floor: venueType === 'park' ? 0 : sc.floor,
        x: clampXForFloor(sc.x, venueType === 'park' ? 0 : sc.floor, null, getVenueConfig(venueType).layout),
        pitch: sc.pitch,
        ...(sc.look || {}),
      });
      if (venueType === 'park') { c.floor = 0; c.y = FLOOR_0_Y; }
      if (sc.needs) Object.assign(c.needs, sc.needs);
      if (sc.friendships) c.friendships = { ...sc.friendships };
      return applyCharacterProfile(c, venueType, base.worldTitle);
    });
    // Upgrade existing Haunted Manor / Dracula Castle saves with Basement Skeletons & Phasing Ghosts!
    if (venueType === 'haunted' || venueType === 'dracula') {
      for (const c of base.characters) {
        if (c.look?.species === 'ghost') c.look.phasing = true;
      }
      if (!base.characters.some(c => c.look?.spriteKey === 'char_skeleton')) {
        base.characters.push(
          makeCharacter({ id: 'skelly', name: 'Skelly', trait: 'playful', floor: -1, x: 260, pitch: 1.28, spriteKey: 'char_skeleton' }),
          makeCharacter({ id: 'bony',   name: 'Bony',   trait: 'social',  floor: -1, x: 760, pitch: 0.96, spriteKey: 'char_skeleton' }),
        );
      }
      if (!base.characters.some(c => c.id === 'wisp')) {
        const wisp = makePet({ id: 'wisp', name: 'Wisp', species: 'ghost', floor: 1, x: 840 });
        wisp.look.phasing = true; wisp.phaseOffset = 3.1;
        base.characters.push(wisp);
      }
    }
    // Upgrade existing Church & Lighthouse cloud saves with their dedicated Priest/Choir & Keeper casts!
    if (venueType === 'church' && !base.characters.some(c => c.role === 'priest')) {
      base.characters = createDefaultState(slug, fallbackTitle, 'church').characters;
    }
    if (venueType === 'lighthouse' && !base.characters.some(c => c.role === 'keeper')) {
      base.characters = createDefaultState(slug, fallbackTitle, 'lighthouse').characters;
    }
    if (venueType === 'nursery' && !base.characters.some(c => c.isBaby)) {
      base.characters = createDefaultState(slug, fallbackTitle, 'nursery').characters;
    }
    if (venueType === 'graveyard' && !base.characters.some(c => c.role === 'caretaker' || c.look?.spriteKey === 'char_skeleton')) {
      base.characters = createDefaultState(slug, fallbackTitle, 'graveyard').characters;
    }
  }
  if (Array.isArray(snapshot.props)) {
    const vCfg = getVenueConfig(venueType);
    const layout = vCfg.layout || 'standard';
    const skiAllowed = new Set(['sled', 'skiGoggles', 'snowball', 'cowbell', 'camera', 'balloonToy', 'confettiPop', 'sunglasses', 'snowGlobe', 'duck']);
    // Deduplicate stale/spammed props from old cloud saves (max 2 of any kind per room, strip off-theme ski slope items!)
    const seenPerRoomKind = new Map();
    const seenPerVenueKind = new Map();
    const cleanedSaved = [];
    const gothicBan = new Set(['ball', 'gamepad', 'skateboard']);
    const churchBan = new Set(['ball', 'gamepad', 'skateboard', 'balloonToy', 'scissors', 'cupcake', 'croissant', 'jamJar', 'teacup', 'handBell']);
    for (const sp of snapshot.props) {
      const f = venueType === 'park' ? 0 : (sp.floor ?? 0);
      const cx = clampXForFloor(sp.x, f, null, layout);
      const cy = Math.min(getFloorY(f) + 6, sp.y);
      const rm = vCfg.rooms.find(r => r.floor === f && cx >= r.x1 && cx <= r.x2);
      const pDef = PROP_BY_KIND[sp.kind];
      const isPlayerBuild = !!(pDef?.wallArt || pDef?.isFurniture);
      if (!isPlayerBuild) {
        if (rm?.id === 'sk_slope') continue; // Never leave stray loose props floating on top of the St. Anton ski piste!
        if (rm?.id === 'terrace') continue;
        if ((venueType === 'haunted' || venueType === 'dracula') && gothicBan.has(sp.kind)) continue;
        if (venueType === 'church' && churchBan.has(sp.kind)) continue;
        const rk = `${rm?.id || f}_${sp.kind}`;
        if ((seenPerRoomKind.get(rk) || 0) >= 1) continue; // Strict max 1 per kind per room!
        if ((seenPerVenueKind.get(sp.kind) || 0) >= 2) continue; // Strict max 2 per kind per venue!
        seenPerRoomKind.set(rk, 1);
        seenPerVenueKind.set(sp.kind, (seenPerVenueKind.get(sp.kind) || 0) + 1);
      }
      const finalY = rm?.id === 'sk_slope'
        ? Math.round(getFloorY(0) - 18 - Math.max(0, Math.min(1, (cx - rm.x1) / Math.max(1, rm.x2 - rm.x1))) * 180)
        : cy;
      cleanedSaved.push([sp.kind, cx, finalY, f, sp.isOn, sp.pinnedY, sp.customText || null, sp.customColor || null]);
    }
    const toppedUp = snapshot.worldFlags?.emptyCanvas
      ? cleanedSaved.map(r => r.slice(0, 4))
      : buildEnrichedPropsForVenue(venueType, cleanedSaved.map(r => r.slice(0, 4)));
    base.props = toppedUp.map((t, idx) => {
      const isOn = idx < cleanedSaved.length ? cleanedSaved[idx][4] : true;
      const savedPinned = idx < cleanedSaved.length ? cleanedSaved[idx][5] : undefined;
      const customText = idx < cleanedSaved.length ? cleanedSaved[idx][6] : null;
      const customColor = idx < cleanedSaved.length ? cleanedSaved[idx][7] : null;
      const p = makeProp(t[0], t[1], t[2], t[3], isOn, { customText, customColor });
      if (typeof savedPinned === 'number') p.pinnedY = savedPinned;
      else if (t[2] >= getFloorY(t[3]) - 54 && !PROP_BY_KIND[t[0]]?.wallArt) p.depthY = t[2];
      return p;
    });
  }
  // On St. Anton Ski Chalet, keep idle cloud-loaded characters inside the warm chalet rooms rather than towering over the distant ski slope!
  if (venueType === 'skichalet') {
    for (const ch of base.characters) {
      if (ch.floor === 0 && ch.x > 1490 && ch.targetStationId !== 'skiSlope') {
        ch.x = 1260 + Math.round((ch.id.charCodeAt(0) % 5) * 32);
      }
    }
  }
  // If arriving during deep night (22:00..06:30), tuck ALL non-nocturnal human characters into beds/sofas/chairs!
  if (base.timeHours >= 22.0 || base.timeHours < 6.5) {
    const sleepSlots = getActiveStations(base).filter(s => ['bed', 'crib', 'crib2', 'examBed', 'sofa', 'bauhausSofa', 'hammock', 'lounger', 'pewBench'].includes(s.id));
    const humans = base.characters.filter(c => !c.isPet && c.look?.spriteKey !== 'char_skeleton' && c.look?.species !== 'ghost');
    humans.forEach((ch, idx) => {
      const slot = sleepSlots[idx % Math.max(1, sleepSlots.length)];
      if (slot) {
        ch.floor = slot.floor; ch.x = slot.x + (idx >= sleepSlots.length ? 22 : 0); ch.y = getFloorY(slot.floor);
        ch.targetStationId = slot.id; ch.state = 'acting'; ch.actionTimer = 22;
        ch.activityText = (slot.id === 'bed' || slot.id === 'examBed') ? 'Sleeping peacefully' : 'Dozing cosily';
      }
    });
  }
  return base;
}

export function postTicker(state, emoji, text) {
  state.ticker = { emoji, text };
  state.tickerSeq++;
}

export function mergeRemoteWorld(state, remote, draggingInfo = null) {
  if (!remote || typeof remote !== 'object') return;
  if (typeof remote.stars === 'number') state.stars = Math.max(state.stars || 0, remote.stars);
  if (remote.worldFlags) {
    Object.assign(state.worldFlags, remote.worldFlags);
    if (remote.worldFlags.roomThemes) state.worldFlags.roomThemes = { ...state.worldFlags.roomThemes, ...remote.worldFlags.roomThemes };
    if (Array.isArray(remote.worldFlags.easelStrokes)) state.worldFlags.easelStrokes = remote.worldFlags.easelStrokes.slice(-42);
  }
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
        if (rc.floor !== existing.floor || Math.abs(rc.x - existing.x) > 140) {
          existing.floor = rc.floor ?? existing.floor;
          existing.x = clampXForFloor(rc.x, existing.floor);
          existing.y = getFloorY(existing.floor);
          existing.waypoints = []; existing.state = 'idle';
        }
      } else {
        state.characters.push(rc.isPet ? makePet(rc) : makeCharacter({
          id: rc.id, name: rc.name, trait: rc.trait, floor: rc.floor, x: rc.x, pitch: rc.pitch, ...(rc.look || {}),
        }));
      }
    }
    state.characters = state.characters.filter(c => remoteIds.has(c.id) || (draggingInfo?.type === 'char' && draggingInfo.id === c.id));
  }
  if (Array.isArray(remote.props) && draggingInfo?.type !== 'prop') {
    state.props = remote.props.map(sp => {
      const f = sp.floor ?? 0;
      return makeProp(sp.kind, clampXForFloor(sp.x, f), Math.min(getFloorY(f) - 8, sp.y), f, sp.isOn);
    });
  }
}

export function spawnParticle(state, x, y, kind, color = '#ff7eb6', text = null) {
  state.particles.push({
    x, y,
    vx: kind === 'reward' ? 0 : (Math.random() - 0.5) * 42,
    vy: kind === 'reward' ? -38 : (-32 - Math.random() * 44),
    life: 1.0,
    maxLife: kind === 'reward' ? 2.4 : (1.0 + Math.random() * 0.7),
    kind, color, text,
    size: 10 + Math.random() * 8,
  });
}

// Juicy unmistakable player reward feedback: floating "+N ⭐ Label" pill + star/heart confetti + sound!
export function awardPlayer(state, x, y, stars = 5, label = 'Great job!', emoji = '⭐') {
  if (!state) return;
  const pts = Math.max(1, Math.round(stars));
  state.stars = (state.stars || 0) + pts;
  state.lastRewardSeq = (state.lastRewardSeq || 0) + 1;
  state.lastRewardDelta = pts;
  spawnParticle(state, x, y - 92, 'reward', '#ffd166', `+${pts} ⭐ ${label}`);
  const cols = ['#ffd166', '#ff7eb6', '#7ce2c3', '#6ec6ff', '#c78cff'];
  for (let i = 0; i < 12; i++) {
    spawnParticle(state, x + (Math.random() - 0.5) * 56, y - 58 + (Math.random() - 0.5) * 28, i % 3 === 0 ? 'heart' : 'sparkle', cols[i % cols.length]);
  }
  sound.sparkle();
  if (emoji) postTicker(state, emoji, `${label} (+${pts} ⭐)`);
}

// Plain-English Care Advisor: tells Margot & Manon exactly what a friend needs & gives a 1-tap way to help!
export function getCharacterCareAdvice(state, char) {
  if (!char) return null;
  const stations = getActiveStations(state);
  const findSt = (ids, actionNames = []) => stations.find(s =>
    (ids.includes(s.baseId || s.id) || actionNames.includes(s.action))
    && s.capacity > 0 && (!s.petOnly || char.isPet) && (!char.isPet || s.petFriendly)
  );
  if ((char.sickTimer || 0) > 0) {
    if (state.venueType === 'hospital') {
      const exam = findSt(['examBed', 'xray', 'bed'], ['heal', 'sleep']);
      return {
        urgent: true, kind: 'sick', icon: '🤢',
        headline: `${char.name} has a tummy ache!`,
        tip: 'Tap Heal below to tuck them into the Hospital Exam Bed, or drag Medicine / Tea to them (+15 ⭐)!',
        actionLabel: '🏥 Heal at Hospital (+15 ⭐)',
        stationId: exam?.id || null,
        healNow: !exam,
      };
    }
    return {
      urgent: true, kind: 'sick', icon: '🚑',
      headline: `${char.name} ate too many sweets and feels sick!`,
      tip: 'Call the Ambulance to take them straight to Sunny Hospital — or drag Apple / Tea to them (+15 ⭐)!',
      actionLabel: '🚑 Take to Hospital!',
      transferToHospital: true,
    };
  }
  const n = char.needs || {};
  if ((n.hunger ?? 100) < 46) {
    const foodSt = findSt(['highchair', 'highchair2', 'fridge', 'stove', 'table', 'bistro', 'bakery', 'candyCounter'], ['eat', 'snack', 'cook']);
    return {
      urgent: n.hunger < 30, kind: 'hunger', icon: '🥐',
      headline: `${char.name} is hungry!`,
      tip: foodSt ? `Drag any food to ${char.name}, or tap below to walk them to ${foodSt.name}!` : `Open Build → Food and drag a snack to ${char.name}!`,
      actionLabel: foodSt ? `${foodSt.emoji} Guide to ${foodSt.name}` : '🥐 Open Food Drawer',
      stationId: foodSt?.id || null,
      openDrawerTab: foodSt ? null : 'food',
    };
  }
  if ((n.energy ?? 100) < 40) {
    const bedSt = findSt(['crib', 'crib2', 'bed', 'examBed', 'hammock', 'sofa', 'bauhausSofa'], ['sleep', 'lounge']);
    return {
      urgent: n.energy < 26, kind: 'energy', icon: '😴',
      headline: `${char.name} is sleepy!`,
      tip: bedSt ? `Drag ${char.name} to ${bedSt.name}, or tap below to tuck them in cosily!` : 'Open Build → Furniture to place a cosy bed!',
      actionLabel: bedSt ? `🛏️ Tuck into ${bedSt.name}` : '🛏️ Place a Bed',
      stationId: bedSt?.id || null,
      openDrawerTab: bedSt ? null : 'furniture',
    };
  }
  if (!char.isPet && (n.hygiene ?? 100) < 42) {
    const washSt = findSt(['bath', 'mosaicTub', 'shower', 'changingTable', 'sink'], ['bath', 'shower', 'wash']);
    return {
      urgent: n.hygiene < 28, kind: 'hygiene', icon: '🫧',
      headline: `${char.name} needs a wash!`,
      tip: washSt ? `Tap below for a bubbly ${washSt.name}, or drag Soap / Toothbrush to ${char.name}!` : 'Open Build → Furniture to add a Bath or Shower!',
      actionLabel: washSt ? `${washSt.emoji} Guide to ${washSt.name}` : '🫧 Add a Bath',
      stationId: washSt?.id || null,
      openDrawerTab: washSt ? null : 'furniture',
    };
  }
  if ((n.fun ?? 100) < 40) {
    const funSt = findSt(['ballPit', 'rockingHorse', 'swing', 'tv', 'desk', 'easel', 'piano', 'ferris', 'coaster', 'cauldron', 'spookyGrave'], ['play', 'game', 'watch', 'paint', 'music', 'dance']);
    return {
      urgent: false, kind: 'fun', icon: '🎈',
      headline: `${char.name} wants to play!`,
      tip: funSt ? `Tap below to send ${char.name} to ${funSt.name}, or drop a toy right in their hands!` : 'Open Build → Toys and hand them something fun!',
      actionLabel: funSt ? `${funSt.emoji} Play at ${funSt.name}` : '🧸 Open Toys',
      stationId: funSt?.id || null,
      openDrawerTab: funSt ? null : 'toys',
    };
  }
  if ((n.social ?? 100) < 40) {
    const friend = state.characters.find(o => o.id !== char.id && o.state !== 'dangling');
    if (friend) {
      return {
        urgent: false, kind: 'social', icon: '💕',
        headline: `${char.name} wants company!`,
        tip: `Tap below to go chat & giggle with ${friend.name}!`,
        actionLabel: `💬 Chat with ${friend.name}`,
        chatPartnerId: friend.id,
      };
    }
  }
  return null;
}

export function healSickCharacter(state, char, via = 'Hospital care') {
  if (!char) return false;
  char.sickTimer = 0;
  char.sugarCount = 0;
  char.needs.energy = clampNeed((char.needs.energy || 50) + 28);
  char.needs.fun = clampNeed((char.needs.fun || 50) + 22);
  char.needs.hygiene = clampNeed((char.needs.hygiene || 60) + 16);
  char.activityText = 'Feeling 100% healthy & sparkly again! ✨';
  showBubble(char, '💖', 'speech', 4.2, 'All better! Thank you!!');
  sound.cozyChord();
  awardPlayer(state, char.x, char.y, 15, `${char.name} is all better! (${via})`, '🏥');
  return true;
}

export function showBubble(char, emoji, kind = 'thought', duration = 3.8, text = '') {
  char.bubble = { emoji, kind, text: text || '', timer: duration, maxTimer: duration };
}

export function getMoodInfo(char) {
  if ((char.sickTimer || 0) > 0) return { id: 'sick', emoji: '🤢', label: 'Too many sweets!' };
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

export function planRoute(char, destX, destFloor, layout = 'standard') {
  if (layout === 'openPark') {
    const cx = clampXForFloor(destX, 0, null, 'openPark');
    char.waypoints = [{ x: cx, y: FLOOR_0_Y, floor: 0, mode: 'walk' }];
    return;
  }
  const destBld = layout === 'loft' ? 'villa' : (destFloor === 1 ? (destX > (VILLA_RIGHT + CAFE_LEFT) / 2 ? 'cafe' : 'villa') : 'ground');
  const clampedX = clampXForFloor(destX, destFloor, destBld === 'ground' ? null : destBld, layout);
  const startBld = layout === 'loft' ? 'villa' : (char.floor === 1 ? (char.x > (VILLA_RIGHT + CAFE_LEFT) / 2 ? 'cafe' : 'villa') : 'ground');
  const wps = [];

  if (char.floor === 1 && destFloor === 1 && startBld === destBld) {
    wps.push({ x: clampedX, y: FLOOR_1_Y, floor: 1, mode: 'walk' });
  } else if (char.floor === -1 && destFloor === -1) {
    wps.push({ x: clampedX, y: FLOOR_B_Y, floor: -1, mode: 'walk' });
  } else {
    const stairTopX = layout === 'tower' ? 1030 : (startBld === 'cafe' ? CAFE_STAIR_TOP_X : VILLA_STAIR_TOP_X);
    const stairBotX = layout === 'tower' ? 1030 : (startBld === 'cafe' ? CAFE_STAIR_BOT_X : VILLA_STAIR_BOT_X);
    if (char.floor === 1) {
      wps.push({ x: stairTopX, y: FLOOR_1_Y, floor: 1, mode: 'walk' });
      wps.push({ x: stairBotX, y: FLOOR_0_Y, floor: 0, mode: 'stairs' });
    } else if (char.floor === -1) {
      wps.push({ x: VILLA_STAIR_BOT_X, y: FLOOR_B_Y, floor: -1, mode: 'walk' });
      wps.push({ x: VILLA_STAIR_TOP_X, y: FLOOR_0_Y, floor: 0, mode: 'stairs' });
    }
    if (destFloor === 1) {
      const botX = layout === 'tower' ? 1030 : (destBld === 'cafe' ? CAFE_STAIR_BOT_X : VILLA_STAIR_BOT_X);
      const topX = layout === 'tower' ? 1030 : (destBld === 'cafe' ? CAFE_STAIR_TOP_X : VILLA_STAIR_TOP_X);
      wps.push({ x: botX, y: FLOOR_0_Y, floor: 0, mode: 'walk' });
      wps.push({ x: topX, y: FLOOR_1_Y, floor: 1, mode: 'stairs' });
      wps.push({ x: clampedX, y: FLOOR_1_Y, floor: 1, mode: 'walk' });
    } else if (destFloor === -1) {
      wps.push({ x: VILLA_STAIR_TOP_X, y: FLOOR_0_Y, floor: 0, mode: 'walk' });
      wps.push({ x: VILLA_STAIR_BOT_X, y: FLOOR_B_Y, floor: -1, mode: 'stairs' });
      wps.push({ x: clampedX, y: FLOOR_B_Y, floor: -1, mode: 'walk' });
    } else {
      wps.push({ x: clampedX, y: FLOOR_0_Y, floor: 0, mode: 'walk' });
    }
  }
  char.waypoints = wps;
}

export function getVenueDoorways(state) {
  const venue = getVenueConfig(state.venueType || 'villa');
  if (venue.layout === 'openPark') return [];
  const doors = [];
  const seen = new Set();
  for (const r of venue.rooms) {
    if (r.building === 'outdoor' || r.id === 'stairs0' || r.id === 'stairs1' || r.id === 'stairs_b') continue;
    for (const bx of [r.x1, r.x2]) {
      if (bx <= VILLA_LEFT + 6 || bx >= CAFE_RIGHT - 6) continue;
      const adj = venue.rooms.some(o => o.id !== r.id && o.floor === r.floor && (Math.abs(o.x1 - bx) < 8 || Math.abs(o.x2 - bx) < 8));
      if (!adj) continue;
      const key = `${r.floor}_${Math.round(bx / 12) * 12}`;
      if (seen.has(key)) continue;
      seen.add(key);
      doors.push({ id: key, x: bx, floor: r.floor, y: getFloorY(r.floor) });
    }
  }
  return doors;
}

export function commandToStation(state, char, stationId, immediate = false, isManual = false) {
  const st = findStation(state, stationId);
  if (!st) return false;
  if (st.petOnly && !char.isPet) return false;
  if (char.isPet && !st.petFriendly) return false;

  clearCurrentAction(char);
  char.manualCommand = isManual;
  char.targetStationId = st.id;
  char.activityText = `Heading to ${st.name}`;
  showBubble(char, st.emoji, 'thought', 2.4);

  const others = state.characters.filter(o => o.id !== char.id && o.targetStationId === st.id);
  // Single-bed mesh collider awareness: never allow two characters to pile into the same bed!
  if ((st.id === 'bed' || st.id === 'examBed') && others.length >= 1) {
    const occ = others[0];
    clearCurrentAction(char);
    char.x = clampXForFloor(st.x + (char.x < st.x ? -96 : 96), st.floor, getBuildingAt(st.x), getVenueConfig(state.venueType).layout || 'standard');
    char.y = getFloorY(st.floor);
    showBubble(char, '🛏️', 'speech', 2.8);
    sound.pop();
    postTicker(state, '🛏️', `${occ.name} is already tucked into that bed — try another bed or hammock!`);
    return false;
  }
  let targetX = st.x;
  if (st.capacity >= 2 && others.length >= 1) targetX = st.x + (others[0].x <= st.x ? 34 : -34);

  const layout = getVenueConfig(state.venueType).layout || 'standard';
  if (immediate) {
    char.floor = st.floor;
    char.x = clampXForFloor(targetX, st.floor, getBuildingAt(st.x), layout);
    char.y = getFloorY(st.floor);
    char.waypoints = [];
    beginStationAction(state, char, st);
  } else {
    char.state = 'walking';
    planRoute(char, targetX, st.floor, layout);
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
  planRoute(char, partner.x + (char.x < partner.x ? -52 : 52), partner.floor, getVenueConfig(state.venueType).layout || 'standard');
  return true;
}

export function clearCurrentAction(char) {
  if (char.bathPhase === 'in_water' || char.bathPhase === 'screen_in') {
    // Interrupt-safe bath ritual: if picked up mid-bath/shower, wrap neatly in a temporary towel that auto-expires!
    char.towelTimer = Math.max(char.towelTimer || 0, 14);
  }
  char.targetStationId = null;
  char.targetPartnerId = null;
  char.waypoints = [];
  char.actionTimer = 0;
  char.bathPhase = null;
  char.bathDuration = 0;
  char.manualCommand = false;
  if (char.state !== 'dangling') char.state = 'idle';
}

export function freezeAllCharacters(state) {
  for (const c of state.characters) {
    if (c.state === 'dangling') continue;
    c.waypoints = [];
    c.targetPartnerId = null;
    c.manualCommand = false;
    // Keep someone tucked in bed or bath if they were already placed there, otherwise freeze standing still!
    if (c.state === 'walking' || c.state === 'stairs' || c.state === 'chatting') {
      c.targetStationId = null;
      c.state = 'idle';
      c.y = getFloorY(c.floor);
    }
    c.activityText = 'Paused (Static dollhouse mode)';
  }
}

const TOWEL_PALETTE = ['#ff9ec4', '#86efac', '#93c5fd', '#d8b4fe', '#fde68a'];

function beginStationAction(state, char, st) {
  const stKind = st.baseId || st.id;
  if (stKind === 'bed' || stKind === 'examBed') {
    const alreadySleeping = state.characters.find(o => o.id !== char.id && o.targetStationId === st.id && o.state === 'acting');
    if (alreadySleeping) {
      clearCurrentAction(char);
      showBubble(char, '🛏️', 'thought', 2.4);
      return;
    }
  }
  // Whoopee Cushion prank check (with 40s per-character cooldown so gags stay fresh & never spam!)
  const isSeat = ['sofa', 'bauhausSofa', 'throne', 'altarPews', 'pewBench', 'table', 'palladianTable', 'bistro', 'lounger', 'toilet', 'desk'].includes(stKind);
  const nowMs = Date.now();
  if (isSeat && (!char.lastPrankMs || nowMs - char.lastPrankMs > 40000)) {
    const cushion = state.props.find(p => p.kind === 'whoopeeCushion' && !p.heldBy && !p.isDragged && p.floor === st.floor && Math.abs(p.x - st.x) < 92);
    if (cushion) {
      char.lastPrankMs = nowMs;
      char.gag = 'pranked';
      char.gagTimer = 5.5;
      char.needs.fun = clampNeed(char.needs.fun + 24);
      sound.drain();
      showBubble(char, '😳', 'speech', 3.6);
      for (let i = 0; i < 12; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 44, char.y - 24, 'bubble', '#95e06c');
      state.stars += 6;
      postTicker(state, '💨', `PRRRRRRT!! ${char.name} sat right on the Whoopee Cushion and jumped sky-high! (+6 ⭐)`);
    }
  }
  char.state = 'acting';
  const isBathOrShower = !char.isPet && (stKind === 'bath' || stKind === 'mosaicTub' || stKind === 'shower');
  char.actionTimer = isBathOrShower ? 9.2 : ((st.duration || 6) * 1.35);
  char.bathDuration = isBathOrShower ? 9.2 : 0;
  char.bathPhase = isBathOrShower ? 'screen_in' : null;
  char.activityText = st.verb ? capitalize(st.verb) : `Using ${st.name}`;

  if (stKind === 'fridge') { state.worldFlags.fridgeOpen = true; sound.door(true); }
  else if (stKind === 'bath' || stKind === 'mosaicTub') {
    char.towelColor = char.towelColor || TOWEL_PALETTE[Math.abs(char.id.charCodeAt(0) + char.name.length) % TOWEL_PALETTE.length];
    state.worldFlags.bathPlugged = true;
    if ((state.worldFlags.bathWaterLevel ?? 1) < 0.7) state.worldFlags.bathTapOn = true;
    state.worldFlags.bathFull = true;
    char.activityText = 'Stepping behind changing screen for a bubble bath…';
    sound.pop();
    showBubble(char, '🫧', 'thought', 2.2);
    for (let i = 0; i < 6; i++) spawnParticle(state, st.x - 42 + (Math.random() - 0.5) * 24, st.y - 78, 'sparkle', char.towelColor);
  }
  else if (stKind === 'shower') {
    char.towelColor = char.towelColor || TOWEL_PALETTE[Math.abs(char.id.charCodeAt(0) + char.name.length) % TOWEL_PALETTE.length];
    char.activityText = 'Stepping behind changing screen for a warm shower…';
    sound.pop();
    showBubble(char, '🚿', 'thought', 2.2);
    for (let i = 0; i < 6; i++) spawnParticle(state, st.x - 44 + (Math.random() - 0.5) * 24, st.y - 78, 'sparkle', char.towelColor);
  }
  else if (stKind === 'changingScreen') {
    char.towelColor = char.towelColor || TOWEL_PALETTE[Math.abs(char.id.charCodeAt(0) + char.name.length) % TOWEL_PALETTE.length];
    char.bathPhase = 'screen_change';
    sound.sparkle();
    for (let i = 0; i < 10; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 34, st.y - 84, 'sparkle', char.towelColor);
    showBubble(char, '✨', 'speech', 2.4);
  }
  else if (stKind === 'sink') { state.worldFlags.sinkOn = true; state.worldFlags.sinkRunning = 4.2; sound.splash(); }
  else if (stKind === 'toilet') {
    state.worldFlags.toiletLidOpen = true;
    state.worldFlags.toiletStink = 10.5;
    state.worldFlags.toiletStinkX = st.x;
    state.worldFlags.toiletStinkY = st.y;
    char.activityText = 'Busy on the loo… (P.U.!! 💨)';
    sound.drain();
    showBubble(char, '😳', 'speech', 3.8, 'Give me a minute!');
    for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 32, st.y - 52, 'bubble', '#84cc16');
    // Nearby bathroom friends react humorously to the smelly loo!
    for (const o of state.characters) {
      if (o.id !== char.id && !o.isPet && o.floor === st.floor && Math.abs(o.x - st.x) < 220) {
        showBubble(o, '🤢', 'speech', 3.8, 'P.U.! Open a window!');
      }
    }
    postTicker(state, '💨', `P.U.!! ${char.name} is on the loo — tap the toilet to flush or spritz Rose Perfume!`);
  }
  else if (stKind === 'stove') {
    state.worldFlags.ovenOn = true;
    char.activityText = 'Flipping golden pancakes in a Chef Hat! 👨‍🍳';
    sound.steam();
    showBubble(char, '🍳', 'speech', 3.6, 'Pancake flip!');
    for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 36, st.y - 84, 'sparkle', '#ffd166');
  }
  else if (stKind === 'tv') { state.worldFlags.tvOn = true; }
  else if (stKind === 'radio' || stKind === 'piano' || stKind === 'organ') { state.worldFlags.radioOn = true; sound.cozyChord(); }
  else if (stKind === 'espresso') { state.worldFlags.espressoSteam = 3.5; sound.steam(); }
  else if (stKind === 'chemLab' || stKind === 'cauldron') { state.worldFlags.chemFizz = 4; state.worldFlags.cauldronGlow = 4; sound.bubble(); }
  else if (stKind === 'wardrobe') {
    state.worldFlags.wardrobeOpen = true;
    char.towelTimer = 0; // Getting dressed clears any bath towel wrap!
    const hatPool = HATS.map(h => h.id).filter(h => h !== char.look.hat);
    char.look.hat = hatPool[Math.floor(Math.random() * hatPool.length)];
    sound.sparkle();
    for (let i = 0; i < 6; i++) spawnParticle(state, char.x, char.y - 45, 'sparkle', '#ffd166');
    postTicker(state, '👗', `${char.name} tried on a brand-new look!`);
  } else if (stKind === 'bed' || stKind === 'crib' || stKind === 'crib2') { sound.yawn(char.pitch); }
  else if (stKind === 'ballPit') {
    state.worldFlags.ballPitBounce = 6.5;
    sound.pop();
    showBubble(char, '🔴', 'speech', 3.4, char.isBaby ? 'Wheee!! 🎈' : 'Rainbow balls!!');
    const bCols = ['#ff6b9d', '#ffd166', '#4ade80', '#38bdf8', '#c084fc'];
    for (let i = 0; i < 10; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 90, st.y - 44, 'bubble', bCols[i % bCols.length]);
  }
  else if (stKind === 'rockingHorse') {
    state.worldFlags.horseRock = 6.0;
    sound.cozyChord();
    showBubble(char, '🐴', 'speech', 3.4, char.isBaby ? 'Giddy-up! 🐴' : 'Rock-a-bye!');
  }
  else if (stKind === 'changingTable') {
    state.worldFlags.nappyPuff = 5.5;
    sound.sparkle();
    showBubble(char, '🧷', 'speech', 3.4, 'Fresh nappy! ✨');
    for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 44, st.y - 72, 'bubble', i % 2 === 0 ? '#a3e635' : '#ffffff');
  }
  else if (stKind === 'highchair' || stKind === 'highchair2') {
    sound.eat();
    showBubble(char, '🍓', 'speech', 3.4, char.isBaby ? 'Yum-yum! 🍓' : 'Berry time!');
  }
  else if (stKind === 'spookyGrave' || stKind === 'spookyGrave2' || stKind === 'spookyGrave3') {
    if (!state.worldFlags.gravePop) state.worldFlags.gravePop = {};
    state.worldFlags.gravePop[st.id] = 6.0;
    sound.sparkle();
    showBubble(char, '👻', 'speech', 3.4, 'BOO!! Hehe!');
    for (let i = 0; i < 10; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 44, st.y - 84, 'sparkle', '#c78cff');
  }
  else if (stKind === 'sarcophagus') {
    state.worldFlags.sarcophagusOpen = true;
    sound.door(true);
    showBubble(char, '🧻', 'speech', 3.6, 'Hi friendly mummy!');
  }
  else if (stKind === 'fireworks') { launchFireworks(state, st.x, st.y - 160); }
}

function launchFireworks(state, x, y) {
  sound.sparkle();
  const cols = ['#ff7eb6', '#ffd166', '#7ce2c3', '#6ec6ff', '#b392ff', '#ff9a76'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const spd = 45 + Math.random() * 85;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 20,
      life: 1.0, maxLife: 1.1 + Math.random() * 0.5,
      kind: 'sparkle', color: cols[i % cols.length], size: 12 + Math.random() * 8,
    });
  }
}

// Drop ANY portable item onto interactive stations (Cauldron Alchemy, Stove Cooking, Crypt Chest)!
export function dropPropOnStation(state, prop) {
  const def = PROP_BY_KIND[prop.kind];
  if (!def) return false;
  const wf = state.worldFlags;
  const stations = getActiveStations(state);

  // 0. Interactive Microwave Cooking (open, place food in, spin & glow, DING! -> steaming hot food!)
  const micro = stations.find(s => s.id === 'microwave' && s.floor === prop.floor && Math.abs(s.x - prop.x) < 74);
  if (micro && def.edible && !(wf.microwaveCooking > 0)) {
    wf.microwaveOpen = false;
    wf.microwaveItem = prop.kind;
    wf.microwaveCooking = 3.2;
    wf.microwaveStationX = micro.x;
    wf.microwaveStationY = micro.y;
    wf.microwaveStationFloor = micro.floor;
    state.props = state.props.filter(p => p.id !== prop.id);
    sound.door(false);
    sound.switchClick(true);
    postTicker(state, '♨️', `Popped ${def.name} into the microwave — cooking hot & spinning! ⏱️`);
    return true;
  }

  // 0b. Store ANY object inside an OPEN Cupboard / Wardrobe / Fridge or onto a Bookshelf!
  const storage = stations.find(s =>
    (s.id === 'fridge' || s.id === 'wardrobe' || s.id === 'bookshelf')
    && s.floor === prop.floor
    && Math.abs(s.x - prop.x) < 64
    && prop.y >= s.y - s.h - 14 && prop.y <= s.y + 8
  );
  if (storage && (storage.id === 'bookshelf' || (storage.id === 'fridge' && wf.fridgeOpen) || (storage.id === 'wardrobe' && wf.wardrobeOpen))) {
    const inside = state.props.filter(p => p.id !== prop.id && p.storedIn === storage.id);
    const slotIdx = inside.length % 6;
    const col = slotIdx % 2;
    const row = Math.floor(slotIdx / 2);
    prop.storedIn = storage.id;
    prop.x = storage.x + (col === 0 ? -16 : 16);
    prop.y = storage.y - 34 - row * 34;
    prop.vy = 0;
    prop.depthY = null;
    sound.pop();
    spawnParticle(state, prop.x, prop.y, 'sparkle', '#ffd166');
    postTicker(state, def.emoji, `Tucked ${def.name} neatly inside the ${storage.name}! Tap the door to close it.`);
    return true;
  }

  // 1. Drop ANY item into the Magic Cauldron -> SPLASH & WILD ALCHEMY SPELL!
  const cauldron = stations.find(s => s.id === 'cauldron' && s.floor === prop.floor && Math.abs(s.x - prop.x) < 92);
  if (cauldron) {
    const brewMap = {
      mushroom:   { col: '#52e59e', spell: 'ghost',    msg: 'Emerald Shroom Splash! The phasing ghosts appeared with a sparkle!' },
      crystalGem: { col: '#6ce8ff', spell: 'elixir',   msg: 'Crystal Starlight Brew! Popped out a glowing Magic Elixir!' },
      bone:       { col: '#ffe27a', spell: 'skeleton', msg: 'Bone-Rattle Brew! The basement skeletons started dancing!' },
      goldKey:    { col: '#ffd166', spell: 'skeleton', msg: 'Golden Crypt Spell! Basement skeletons rattled to life!' },
      spider:     { col: '#c78cff', spell: 'polter',   msg: 'Spooky Spider Fizz! The Poltergeist woke up and floated everything!' },
      potion:     { col: '#b388ff', spell: 'polter',   msg: 'Double-Potion Boom! Poltergeist levitating items around the manor!' },
      wand:       { col: '#ff85c0', spell: 'ghost',    msg: 'Fairy-Witch Spell! Ghosts shimmered into view + Magic Elixir!' },
    };
    const recipe = brewMap[prop.kind] || {
      col: def.color || '#c78cff',
      spell: 'elixir',
      msg: `Tossed ${def.name} into the cauldron! Brewed a bubbly Magic Elixir!`,
    };
    wf.cauldronColor = recipe.col;
    wf.cauldronGlow = 7.0;
    wf.cauldronBrews = (wf.cauldronBrews || 0) + 1;
    sound.bubble();
    sound.sparkle();
    for (let i = 0; i < 18; i++) {
      spawnParticle(state, cauldron.x + (Math.random() - 0.5) * 56, cauldron.y - 78, i % 2 === 0 ? 'bubble' : 'sparkle', recipe.col);
    }
    // Absorb ingredient into the cauldron
    state.props = state.props.filter(p => p.id !== prop.id);
    state.stars += 6;

    if (recipe.spell === 'polter') {
      wf.poltergeistTimer = 10;
    } else if (recipe.spell === 'skeleton') {
      wf.skeletonDance = 10;
      for (const c of state.characters) {
        if (c.look?.spriteKey === 'char_skeleton') showBubble(c, '💀', 'speech', 3.5);
      }
    } else if (recipe.spell === 'ghost') {
      for (const c of state.characters) {
        if (c.look?.species === 'ghost') { c.ghostForceShow = 8; showBubble(c, '👻', 'speech', 3.5); }
      }
      if (state.props.length < 36) state.props.push(makeProp('elixir', cauldron.x + 56, cauldron.y - 24, cauldron.floor));
    } else {
      if (state.props.length < 36) state.props.push(makeProp('elixir', cauldron.x + 56, cauldron.y - 24, cauldron.floor));
    }
    postTicker(state, '🧪', `${recipe.msg} (+6 ⭐)`);
    return true;
  }

  // 2. Drop food onto the Kitchen Stove / Oven -> requires Oven ON to sizzle into a steaming hot dish!
  const stove = stations.find(s => s.id === 'stove' && s.floor === prop.floor && Math.abs(s.x - prop.x) < 82);
  if (stove && def.edible) {
    if (wf.ovenOn === false) {
      prop.x = stove.x; prop.y = stove.y - 72; prop.vy = 0;
      sound.pop();
      postTicker(state, '🔥', `The oven is OFF! Tap the oven to switch it ON first, then cook your ${def.name.toLowerCase()}!`);
      return true;
    }
    const cookedPool = ['pancake', 'pizza', 'cupcake', 'croissant'];
    const cooked = cookedPool[Math.floor(Math.random() * cookedPool.length)];
    prop.kind = cooked;
    prop.x = stove.x; prop.y = stove.y - 74; prop.vy = -120;
    prop.steaming = 28;
    sound.steam();
    sound.sparkle();
    for (let i = 0; i < 12; i++) spawnParticle(state, stove.x + (Math.random() - 0.5) * 44, stove.y - 78, i % 2 === 0 ? 'sparkle' : 'bubble', '#ffd166');
    state.stars += 4;
    postTicker(state, PROP_BY_KIND[cooked].emoji, `Roasted ${def.name} in the hot oven into steaming ${PROP_BY_KIND[cooked].name}! (+4 ⭐)`);
    return true;
  }

  // 3. Drop ANY food/treat onto Giant Audrey II Venus Flytrap -> CHOMPS & GROWS BIGGER!!
  const audrey = stations.find(s => s.id === 'audreyII' && s.floor === prop.floor && Math.abs(s.x - prop.x) < 115);
  if (audrey) {
    wf.audreySize = Math.min(5, (wf.audreySize || 0) + 1);
    wf.audreyChomp = 2.6;
    sound.eat();
    sound.sparkle();
    for (let i = 0; i < 14; i++) spawnParticle(state, audrey.x + (Math.random() - 0.5) * 70, audrey.y - 120, 'sparkle', ['#4cd97b', '#ff7eb6', '#ffd166'][i % 3]);
    state.props = state.props.filter(p => p.id !== prop.id);
    state.stars += 6;
    postTicker(state, '🪴', `CHOMP!! Audrey II gobbled the ${def.name} and GREW BIGGER! (Stage ${wf.audreySize}/5) (+6 ⭐)`);
    return true;
  }

  // 4b. Drop Bath Bomb / Shampoo / Sponge / Rubber Duck into the Bathtub -> Rainbow Glitter Bubble Bath!!
  const bathSt = stations.find(s => (s.id === 'bath' || s.id === 'mosaicTub') && s.floor === prop.floor && Math.abs(s.x - prop.x) < 92);
  if (bathSt && ['bathBomb', 'shampoo', 'sponge', 'duck'].includes(prop.kind)) {
    wf.bathPlugged = true;
    wf.bathFull = true;
    wf.bathWaterLevel = Math.max(0.85, wf.bathWaterLevel ?? 1);
    sound.bubble(); sound.sparkle();
    const bCols = ['#ff9ec4', '#ffd166', '#86efac', '#93c5fd', '#d8b4fe'];
    for (let i = 0; i < 16; i++) spawnParticle(state, bathSt.x + (Math.random() - 0.5) * 76, bathSt.y - 54 - Math.random() * 24, 'bubble', bCols[i % bCols.length]);
    prop.x = bathSt.x + (prop.kind === 'duck' ? -24 : 26); prop.y = bathSt.y - 62; prop.pinnedY = Math.round(prop.y); prop.vy = 0;
    state.stars += 4;
    postTicker(state, '🫧', `FIZZZ-SPLASH! Dropped ${def.name} into the tub — sparkling rainbow bubble bath! (+4 ⭐)`);
    return true;
  }

  // 4. Drop item into the Crypt Treasure Chest -> pops out a shiny crystal gem!
  const chest = stations.find(s => s.id === 'treasureChest' && s.floor === prop.floor && Math.abs(s.x - prop.x) < 88);
  if (chest) {
    wf.chestOpen = true;
    sound.sparkle();
    for (let i = 0; i < 12; i++) spawnParticle(state, chest.x, chest.y - 54, 'sparkle', '#ffd166');
    state.props = state.props.filter(p => p.id !== prop.id);
    state.props.push(makeProp('crystalGem', chest.x + 58, chest.y - 24, chest.floor));
    state.stars += 5;
    postTicker(state, '💎', `Hidden ${def.name} in the Crypt Chest — found a Magic Crystal! (+5 ⭐)`);
    return true;
  }

  return false;
}

export function givePropToCharacter(state, prop, char) {
  const def = PROP_BY_KIND[prop.kind];
  if (!def) return;
  for (const [k, v] of Object.entries(def.effects || {})) {
    if (k in char.needs) char.needs[k] = clampNeed(char.needs[k] + v);
  }
  if (def.edible) {
    sound.eat();
    const isHot = (prop.steaming || 0) > 0;
    char.eatingTimer = isHot ? 4.4 : 3.2;
    if (def.isMagical) {
      castFunnySpell(state, char, def.name);
      state.props = state.props.filter(p => p.id !== prop.id);
      return;
    }
    if (isHot) {
      char.needs.hunger = clampNeed(char.needs.hunger + 16);
      char.needs.fun = clampNeed(char.needs.fun + 12);
      for (let i = 0; i < 6; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 18, char.y - 60, 'bubble', 'rgba(255,255,255,0.85)');
    }
    if (def.isSweet) {
      char.sugarCount = (char.sugarCount || 0) + 1;
      char.sugarDecay = 44;
      if (char.sugarCount >= 3) {
        char.sickTimer = 20;
        char.needs.energy = clampNeed(char.needs.energy - 14);
        char.needs.fun = clampNeed(char.needs.fun - 12);
        char.activityText = 'Ugh... ate too many sweets!';
        showBubble(char, '🤢', 'speech', 4.5);
        for (let i = 0; i < 8; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 26, char.y - 54, 'bubble', '#95e06c');
        postTicker(state, '🤢', `Oof! ${char.name} ate too many sweets (${char.sugarCount}!) and feels queasy — try resting in a hammock or having an apple or tea!`);
      } else {
        showBubble(char, '😋', 'speech', 2.6);
        for (let i = 0; i < 6; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 20, char.y - 48, 'sparkle', def.color);
        state.stars += 2;
        postTicker(state, def.emoji, `${char.name} loved the ${def.name.toLowerCase()}! (${char.sugarCount}/3 sweets) (+2 ⭐)`);
      }
    } else {
      if ((def.soothes || prop.kind === 'medicine') && (char.sickTimer || 0) > 0) {
        healSickCharacter(state, char, def.name);
      } else {
        showBubble(char, '😋', 'speech', 3.4, isHot ? 'Ooh, steaming hot!!' : 'Yummy! Thank you!');
        awardPlayer(state, char.x, char.y, isHot ? 8 : 4, isHot ? `Hot ${def.name} for ${char.name}!` : `Fed ${char.name} ${def.name}!`, def.emoji);
      }
    }
    state.props = state.props.filter(p => p.id !== prop.id);
  } else {
    sound.sparkle();
    if (char.heldPropId) {
      const old = state.props.find(p => p.id === char.heldPropId);
      if (old) old.heldBy = null;
    }
    char.heldPropId = prop.id;
    prop.heldBy = char.id;
    prop.pinnedY = null;
    if (prop.kind === 'medicine' || prop.kind === 'bandage' || prop.kind === 'thermometer' || prop.kind === 'icePack') {
      if ((char.sickTimer || 0) > 0) {
        healSickCharacter(state, char, def.name);
      } else {
        char.needs.energy = clampNeed(char.needs.energy + 16);
        char.needs.hygiene = clampNeed(char.needs.hygiene + 12);
        showBubble(char, '💖', 'speech', 3.2, 'Feeling super healthy!');
        awardPlayer(state, char.x, char.y, 6, `Check-up for ${char.name}!`, def.emoji);
      }
    } else if (prop.kind === 'broomstick') {
      char.gag = 'broomFly';
      char.gagTimer = 11;
      showBubble(char, '🧙', 'speech', 3.2);
      for (let i = 0; i < 10; i++) spawnParticle(state, char.x, char.y - 36, 'sparkle', '#ffd166');
      state.stars += 4;
      postTicker(state, '🧹', `WHOOSH! ${char.name} hopped on the Hover Broom and lifted off the floor! (+4 ⭐)`);
    } else if (prop.kind === 'scissors' || prop.kind === 'shears') {
      showBubble(char, '✂️', 'speech', 3.0);
      postTicker(state, '✂️', `${char.name} is holding ${def.name} — drag ${char.name} to a tree to sculpt topiary or to a friend for a silly haircut!`);
    } else if (prop.kind === 'wateringCan') {
      showBubble(char, '🚿', 'speech', 3.0);
      postTicker(state, '🚿', `${char.name} has the Watering Can — bring them to any tree or plant to burst giant flowers!`);
    } else if (prop.kind === 'wand') {
      showBubble(char, '🪄', 'speech', 3.0);
      postTicker(state, '🪄', `${char.name} has the Magic Wand — bring them near a friend or tap "Cast Spell" for a funny surprise!`);
    } else if (prop.kind === 'camera') {
      showBubble(char, '📷', 'speech', 3.0);
      postTicker(state, '📷', `${char.name} is holding the Camera — tap "Snap Photo" to take a Polaroid!`);
    } else if (prop.kind === 'hairdryer') {
      sound.steam(); sound.sparkle();
      const wasWrapped = (char.towelTimer || 0) > 0;
      char.towelTimer = 0;
      char.needs.hygiene = clampNeed(char.needs.hygiene + 14);
      char.needs.fun = clampNeed(char.needs.fun + 16);
      showBubble(char, '💨', 'speech', 3.0);
      for (let i = 0; i < 12; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 40, char.y - 72, 'sparkle', '#ffd166');
      state.stars += 3;
      postTicker(state, '💨', wasWrapped
        ? `WHOOOSH! Blow-dried ${char.name}'s hair dry and fluffy — towel off, ready to play! (+3 ⭐)`
        : `WHOOOSH! Gave ${char.name} fabulous bouncy blow-dried hair! (+3 ⭐)`);
    } else if (prop.kind === 'toothbrush') {
      sound.bubble(); sound.sparkle();
      char.needs.hygiene = clampNeed(char.needs.hygiene + 22);
      showBubble(char, '🪥', 'speech', 3.0);
      for (let i = 0; i < 10; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 26, char.y - 62, 'bubble', '#99f0ff');
      state.stars += 3;
      postTicker(state, '🪥', `Scrub-scrub-SPARKLE! ${char.name} brushed their teeth minty clean! (+3 ⭐)`);
    } else if (prop.kind === 'bathBomb' || prop.kind === 'shampoo' || prop.kind === 'sponge') {
      sound.bubble();
      char.needs.hygiene = clampNeed(char.needs.hygiene + 24);
      showBubble(char, '🫧', 'speech', 3.0);
      for (let i = 0; i < 12; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 34, char.y - 56, 'bubble', '#ff9ec4');
      state.stars += 3;
      postTicker(state, '🫧', `Squeaky clean! ${char.name} scrubbed up in fragrant rainbow bubbles! (+3 ⭐)`);
    } else if (prop.kind === 'alarmClock') {
      sound.pop(); sound.switchClick(true);
      if (char.state === 'acting' && (char.targetStationId === 'bed' || char.targetStationId?.startsWith('propst_'))) {
        clearCurrentAction(char);
      }
      showBubble(char, '⏰', 'speech', 3.0);
      for (let i = 0; i < 8; i++) spawnParticle(state, char.x, char.y - 76, 'sparkle', '#ff6b6b');
      postTicker(state, '⏰', `BRRRING!! ${char.name} jumped wide awake!`);
    } else if (prop.kind === 'ukulele' || prop.kind === 'trumpet' || prop.kind === 'musicBox') {
      sound.cozyChord();
      char.needs.fun = clampNeed(char.needs.fun + 24);
      showBubble(char, '🎵', 'speech', 3.2);
      for (let i = 0; i < 8; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 38, char.y - 68, 'note', '#ff7eb6');
      state.stars += 3;
      postTicker(state, def.emoji, `♪♫ ${char.name} played a joyful tune on the ${def.name}! (+3 ⭐)`);
    } else if (prop.kind === 'pillow') {
      sound.pop();
      char.needs.fun = clampNeed(char.needs.fun + 20);
      showBubble(char, '☁️', 'speech', 2.8);
      for (let i = 0; i < 12; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 44, char.y - 60, 'bubble', '#ffffff');
      state.stars += 2;
      postTicker(state, '☁️', `POOF! ${char.name} started a giggling feather pillow fight! (+2 ⭐)`);
    } else {
      showBubble(char, def.emoji, 'heart', 2.6);
      for (let i = 0; i < 5; i++) spawnParticle(state, char.x, char.y - 52, 'heart', '#ff7eb6');
      if (char.isPet) sound.meow(); else sound.babble(char.pitch);
      postTicker(state, def.emoji, `${char.name} is carrying the ${def.name.toLowerCase()}!`);
    }
  }
}

// --- Dynamic Multi-Tier Shelves & Tabletops for EVERY Room in EVERY Venue ---
export function getRoomSurfaces(state) {
  const venue = getVenueConfig(state.venueType || 'villa');
  const list = [];
  if (venue.id === 'villa') {
    for (const s of SURFACES) list.push({ ...s, kind: s.y < getFloorY(s.floor) - 90 ? 'shelf' : 'table' });
  }
  const tableStationIds = new Set([
    'table', 'palladianTable', 'bistro', 'desk', 'chemLab', 'stove', 'toaster', 'microwave',
    'espresso', 'display', 'candyCounter', 'bookshelf', 'bookNook', 'sink', 'piano', 'harpsichord', 'organ', 'computer',
  ]);
  for (const rm of venue.rooms) {
    if (rm.building === 'outdoor' || !rm.wall || rm.id === 'stairs0' || rm.id === 'stairs1' || rm.id === 'stairs_b') continue;
    const fy = getFloorY(rm.floor);
    const pad = 26;
    if (rm.x2 - rm.x1 > 120) {
      // Upper & lower interactive wall shelves spanning the room!
      list.push({ floor: rm.floor, x1: rm.x1 + pad, x2: rm.x2 - pad, y: fy - 186, kind: 'shelf', label: 'Top Shelf' });
      list.push({ floor: rm.floor, x1: rm.x1 + pad, x2: rm.x2 - pad, y: fy - 134, kind: 'shelf', label: 'Wall Shelf' });
    }
    // Every table / desk / counter / shelf station in this room also acts as a magnetic tabletop!
    for (const st of venue.stations) {
      if (st.floor === rm.floor && st.x >= rm.x1 && st.x <= rm.x2 && tableStationIds.has(st.id)) {
        const hw = Math.max(36, (st.w || 90) * 0.52);
        list.push({ floor: rm.floor, x1: st.x - hw, x2: st.x + hw, y: fy - 68, kind: 'table', label: st.name });
      }
    }
    // Generic tabletop ledge in Potion Lab / Studio / Library where painted tables sit in backdrop art
    if (rm.artStyle === 'potion' || rm.artStyle === 'science' || rm.artStyle === 'clinic' || rm.artStyle === 'classroom') {
      list.push({ floor: rm.floor, x1: rm.x1 + 24, x2: rm.x2 - 24, y: fy - 68, kind: 'table', label: 'Lab Table' });
    }
  }
  return list;
}

export function snapPropToSurface(state, prop) {
  const surfaces = getRoomSurfaces(state);
  let best = null, bestDist = 36;
  for (const s of surfaces) {
    if (s.floor !== prop.floor) continue;
    if (prop.x < s.x1 - 14 || prop.x > s.x2 + 14) continue;
    const d = Math.abs(prop.y - s.y);
    if (d < bestDist) { bestDist = d; best = s; }
  }
  if (best) {
    prop.y = best.y;
    prop.pinnedY = best.y;
    prop.depthY = null;
    prop.vy = 0;
    return best;
  }
  const fy = getFloorY(prop.floor);
  if (prop.y < fy - 92) {
    // Allow free placement anywhere on a wall shelf ledge!
    prop.pinnedY = Math.round(prop.y);
    prop.depthY = null;
    prop.vy = 0;
    return { kind: 'shelf', label: 'Shelf', y: prop.pinnedY };
  }
  prop.pinnedY = null;
  return null;
}

// --- Hilarious Visual Comedic Spells & Cauldron Stirring ---
const FUNNY_SPELLS = [
  { id: 'bigHead',     dur: 12, emoji: '🤯', msg: (n, src) => `POOF! ${src} gave ${n} a GIANT wobbly bobble-head!!` },
  { id: 'upsideDown',  dur: 11, emoji: '🙃', msg: (n, src) => `WHOA! ${src} flipped ${n} upside-down in zero gravity!!` },
  { id: 'frog',        dur: 11, emoji: '🐸', msg: (n, src) => `RIBBIT!! ${src} turned ${n} into a tiny crowned royal frog!!` },
  { id: 'tiny',        dur: 11, emoji: '🐭', msg: (n, src) => `SQUEAK! ${src} shrunk ${n} down to pocket-sized mini-me!!` },
  { id: 'rainbowHair', dur: 13, emoji: '🌈', msg: (n, src) => `SPARKLE-BOOM! ${src} gave ${n} wild disco-rainbow sparkle hair!!` },
];

export function castFunnySpell(state, char, sourceLabel = 'The magic brew') {
  if (!char) return false;
  const pick = FUNNY_SPELLS[Math.floor(Math.random() * FUNNY_SPELLS.length)];
  char.gag = pick.id;
  char.gagTimer = pick.dur;
  char.needs.fun = clampNeed(char.needs.fun + 26);
  showBubble(char, pick.emoji, 'speech', 3.8);
  sound.sparkle();
  sound.bubble();
  const cols = ['#c78cff', '#ff7eb6', '#ffd166', '#6ee7b7', '#7ce5ff'];
  for (let i = 0; i < 16; i++) spawnParticle(state, char.x + (Math.random() - 0.5) * 44, char.y - 46, i % 2 === 0 ? 'sparkle' : 'bubble', cols[i % cols.length]);
  state.stars += 6;
  postTicker(state, pick.emoji, `${pick.msg(char.name, sourceLabel)} (+6 ⭐)`);
  return true;
}

export function triggerCauldronStir(state, st) {
  const wf = state.worldFlags;
  const brewColors = ['#c78cff', '#4ef2a1', '#ff6ec7', '#ffd166', '#6ce8ff', '#ff8c42'];
  const nextCol = brewColors[((wf.cauldronBrews || 0) + 1) % brewColors.length];
  wf.cauldronColor = nextCol;
  wf.cauldronGlow = 6.5;
  wf.cauldronStir = 3.8;
  wf.cauldronBrews = (wf.cauldronBrews || 0) + 1;
  sound.bubble();
  sound.sparkle();
  for (let i = 0; i < 20; i++) {
    spawnParticle(state, st.x + (Math.random() - 0.5) * 62, st.y - 82, i % 2 === 0 ? 'bubble' : 'sparkle', nextCol);
  }
  state.stars += 5;

  // Hilarious comedic outcome every time you stir the cauldron!
  const victim = state.characters.find(c => !c.isPet && c.floor === st.floor && Math.abs(c.x - st.x) < 360)
    || state.characters.find(c => !c.isPet);
  if (victim && (wf.cauldronBrews % 3 !== 0)) {
    castFunnySpell(state, victim, 'Stirring the witchy cauldron');
  } else {
    // Erupt a silly surprise prop right out of the bubbling cauldron!
    const sillyLoot = ['duck', 'elixir', 'whoopeeCushion', 'crown', 'plushOcto', 'potion'];
    const kind = sillyLoot[wf.cauldronBrews % sillyLoot.length];
    if (state.props.length < 110) {
      const np = makeProp(kind, st.x + 76, st.y - 86, st.floor);
      np.pinnedY = null; np.vy = -175;
      state.props.push(np);
    }
    postTicker(state, PROP_BY_KIND[kind].emoji, `SWIRL-SPLASH! Stirred the cauldron — out popped a glowing ${PROP_BY_KIND[kind].name}! (+5 ⭐)`);
  }
  return true;
}

// --- Toca Boca Tool-Use Engine (Scissors trim trees & cut hair, Watering Can blooms, Wand zaps, Camera snaps!) ---
const TOPIARY_SHAPES = [
  { id: 'heart', icon: '❤️', name: 'Giant Heart Topiary' },
  { id: 'swan',  icon: '🦢', name: 'Royal Swan Topiary' },
  { id: 'star',  icon: '⭐', name: 'Shooting-Star Topiary' },
  { id: 'dino',  icon: '🦕', name: 'Dinosaur Topiary' },
  { id: 'crown', icon: '👑', name: 'Royal Crown Topiary' },
];

export function findNearestTreeOrPlant(state, x, floor) {
  const venue = getVenueConfig(state.venueType || 'villa');
  const treeStationIds = new Set(['citrusTree', 'monsteraPalm', 'xmasTree', 'venusTrio', 'audreyII', 'orchidCase']);
  let best = null, bestDist = 175;
  for (const st of venue.stations) {
    if (st.floor !== floor || !treeStationIds.has(st.id)) continue;
    const d = Math.abs(st.x - x);
    if (d < bestDist) { bestDist = d; best = { key: `${venue.id}_${st.id}_${Math.round(st.x)}`, x: st.x, y: st.y - 88, name: st.name }; }
  }
  // Villa & School Courtyard Garden Tree!
  if ((venue.id === 'villa' || venue.id === 'school') && floor === 0 && Math.abs(1356 - x) < 230) {
    best = { key: 'garden_tree', x: 1356, y: 420, name: 'Garden Tree' };
  }
  // Potted flower props
  if (!best) {
    const fl = state.props.find(p => (p.kind === 'flower' || p.kind === 'roseBloom' || p.kind === 'pottedPlant') && !p.heldBy && p.floor === floor && Math.abs(p.x - x) < 110);
    if (fl) best = { key: `prop_${fl.id}`, x: fl.x, y: fl.y - 16, name: PROP_BY_KIND[fl.kind]?.name || 'Plant' };
  }
  return best;
}

export function useToolOnTarget(state, toolKind, x, y, floor, actorChar = null) {
  const wf = state.worldFlags;
  const actorName = actorChar ? actorChar.name : 'You';

  // 1. SCISSORS / SHEARS -> Trim trees into sculpted Topiaries OR give hilarious Salon Haircuts!
  if (toolKind === 'scissors' || toolKind === 'shears') {
    const tree = findNearestTreeOrPlant(state, x, floor);
    if (tree) {
      if (!wf.topiaryStyle) wf.topiaryStyle = {};
      const curIdx = TOPIARY_SHAPES.findIndex(t => t.id === wf.topiaryStyle[tree.key]);
      const next = TOPIARY_SHAPES[(curIdx + 1) % TOPIARY_SHAPES.length];
      wf.topiaryStyle[tree.key] = next.id;
      sound.switchClick(true);
      setTimeout(() => sound.switchClick(false), 90);
      setTimeout(() => sound.sparkle(), 160);
      for (let i = 0; i < 16; i++) spawnParticle(state, tree.x + (Math.random() - 0.5) * 84, tree.y + (Math.random() - 0.5) * 44, 'sparkle', i % 2 === 0 ? '#58c97a' : '#96e6a1');
      if (actorChar) { showBubble(actorChar, next.icon, 'speech', 3.4); actorChar.needs.fun = clampNeed(actorChar.needs.fun + 22); }
      state.stars += 6;
      postTicker(state, '✂️', `SNIP-SNIP!! ${actorName} trimmed the ${tree.name} into a ${next.icon} ${next.name}! (+6 ⭐)`);
      return true;
    }
    const targetChar = state.characters.find(c => !c.isPet && (!actorChar || c.id !== actorChar.id) && c.floor === floor && Math.abs(c.x - x) < 88);
    if (targetChar) {
      targetChar.look.customized = true;
      const styles = HAIR_STYLES.map(h => h.id);
      const colors = HAIR_COLORS.map(h => h.hex);
      const nextStyle = styles[(styles.indexOf(targetChar.look.hairStyle) + 1) % styles.length];
      const nextCol = colors[Math.floor(Math.random() * colors.length)];
      targetChar.look.hairStyle = nextStyle;
      targetChar.look.hairColor = nextCol;
      sound.switchClick(true);
      setTimeout(() => sound.switchClick(false), 85);
      sound.sparkle();
      showBubble(targetChar, '💇', 'speech', 3.4);
      for (let i = 0; i < 14; i++) spawnParticle(state, targetChar.x + (Math.random() - 0.5) * 42, targetChar.y - 76, 'sparkle', nextCol);
      state.stars += 5;
      postTicker(state, '✂️', `SNIP-SNIP! ${actorName} gave ${targetChar.name} a fabulous wild salon haircut! (+5 ⭐)`);
      return true;
    }
    return false;
  }

  // 2. WATERING CAN -> Burst giant colourful blossoms on ANY tree or plant!
  if (toolKind === 'wateringCan') {
    const tree = findNearestTreeOrPlant(state, x, floor);
    if (tree) {
      if (!wf.plantBloom) wf.plantBloom = {};
      const nextLvl = ((wf.plantBloom[tree.key] || 0) % 3) + 1;
      wf.plantBloom[tree.key] = nextLvl;
      sound.splash();
      sound.sparkle();
      for (let i = 0; i < 16; i++) spawnParticle(state, tree.x + (Math.random() - 0.5) * 76, tree.y + (Math.random() - 0.5) * 44, i % 2 === 0 ? 'bubble' : 'sparkle', i % 2 === 0 ? '#7ce5ff' : '#ff85b3');
      if (actorChar) showBubble(actorChar, '🌸', 'heart', 3.2);
      state.stars += 5;
      postTicker(state, '🌸', `SPLISH-BLOOM! ${actorName} watered the ${tree.name} — giant flowers burst open! (Level ${nextLvl}/3) (+5 ⭐)`);
      return true;
    }
    return false;
  }

  // 3. MAGIC WAND -> Cast hilarious spell on character OR transmute nearby prop!
  if (toolKind === 'wand') {
    const targetChar = state.characters.find(c => !c.isPet && (!actorChar || c.id !== actorChar.id) && c.floor === floor && Math.abs(c.x - x) < 120)
      || actorChar;
    if (targetChar) {
      return castFunnySpell(state, targetChar, `${actorName}'s Magic Wand`);
    }
    return false;
  }

  // 4. CAMERA -> White Camera Flash + drop a cute Polaroid Snapshot!
  if (toolKind === 'camera') {
    wf.cameraFlash = 0.45;
    sound.switchClick(true);
    sound.sparkle();
    if (state.props.length < 110) {
      const snap = makeProp('polaroid', x + 28, y - 24, floor);
      snap.pinnedY = null; snap.vy = -120;
      state.props.push(snap);
    }
    for (let i = 0; i < 10; i++) spawnParticle(state, x, y - 50, 'sparkle', '#fff4a6');
    if (actorChar) showBubble(actorChar, '📸', 'speech', 2.8);
    state.stars += 4;
    postTicker(state, '📸', `CLICK-FLASH! ${actorName} snapped a glossy Polaroid photo! (+4 ⭐)`);
    return true;
  }

  // 5. HOVER BROOMSTICK -> Lift off into playful flight!
  if (toolKind === 'broomstick' && actorChar) {
    actorChar.gag = 'broomFly';
    actorChar.gagTimer = 11;
    sound.sparkle();
    showBubble(actorChar, '🧹', 'speech', 3.2);
    state.stars += 4;
    postTicker(state, '🧹', `WHOOSH! ${actorChar.name} zoomed into the air on the Hover Broom! (+4 ⭐)`);
    return true;
  }

  return false;
}

export function useHeldTool(state, char) {
  if (!char || !char.heldPropId) return false;
  const prop = state.props.find(p => p.id === char.heldPropId);
  if (!prop) return false;
  const ok = useToolOnTarget(state, prop.kind, char.x, char.y, char.floor, char);
  if (!ok && (prop.kind === 'scissors' || prop.kind === 'shears')) {
    // If no tree/friend nearby, give themselves a cheeky fringe trim!
    char.look.customized = true;
    const styles = HAIR_STYLES.map(h => h.id);
    char.look.hairStyle = styles[(styles.indexOf(char.look.hairStyle) + 1) % styles.length];
    sound.switchClick(true); sound.sparkle();
    showBubble(char, '💇', 'speech', 3.0);
    for (let i = 0; i < 12; i++) spawnParticle(state, char.x, char.y - 76, 'sparkle', char.look.hairColor || '#ff85b3');
    postTicker(state, '✂️', `SNIP-SNIP! ${char.name} gave themselves a cheeky new hairstyle! (Try bringing them near a tree too!)`);
    return true;
  }
  return ok;
}

// Tap ANY prop or placed decor item (lights toggle ON/OFF; curiosities bounce with humorous quips & sparkles!)
export function togglePropByTap(state, prop) {
  const def = PROP_BY_KIND[prop.kind];
  if (!def) return false;
  if (prop.kind === 'perfume' || prop.kind === 'furnToilet') {
    if ((state.worldFlags.toiletStink || 0) > 0) {
      state.worldFlags.toiletStink = 0;
      if (prop.kind === 'furnToilet') sound.flush(); else sound.sparkle();
      for (let i = 0; i < 10; i++) spawnParticle(state, prop.x + (Math.random() - 0.5) * 44, prop.y - 46, 'sparkle', '#ff9ec4');
      postTicker(state, prop.kind === 'perfume' ? '🌸' : '🚽', prop.kind === 'perfume'
        ? 'Spritz-spritz!! Rose Perfume cleared the smelly bathroom cloud!'
        : 'WHOOSH!! Flushed the loo and cleared the smelly cloud!');
      return true;
    }
  }
  if (prop.kind === 'presents') {
    sound.sparkle();
    const toys = ['teddy', 'wand', 'gamepad', 'camera', 'ukulele', 'duck', 'crystalGem', 'boba', 'plushOcto', 'snowGlobe', 'confettiPop'];
    const pick = toys[Math.floor(Math.random() * toys.length)];
    if (state.props.length < 110) {
      const np = makeProp(pick, prop.x + (Math.random() - 0.5) * 44, prop.y - 30, prop.floor);
      np.vy = -140; state.props.push(np);
    }
    for (let i = 0; i < 10; i++) spawnParticle(state, prop.x, prop.y - 24, 'sparkle', '#ffd166');
    state.stars += 3;
    postTicker(state, PROP_BY_KIND[pick].emoji, `Unwrapped a gift box — found a ${PROP_BY_KIND[pick].name}! (+3 ⭐)`);
    return true;
  }
  if (def.toggleable) {
    prop.isOn = !prop.isOn;
    sound.switchClick(prop.isOn);
    if (prop.isOn) {
      for (let i = 0; i < 6; i++) spawnParticle(state, prop.x, prop.y - 18, 'sparkle', def.color);
    }
    postTicker(state, def.emoji, `${def.name} switched ${prop.isOn ? 'ON ✨' : 'OFF'}.`);
    return true;
  }
  // Every room curiosity is joyfully interactive when tapped! (Wall Art & Furniture sparkle in place without bouncing off walls/floors!)
  if (!def.wallArt && !def.isFurniture) prop.vy = -115;
  const sfx = def.tapSound || 'pop';
  if (sfx === 'sparkle') sound.sparkle();
  else if (sfx === 'splash') sound.splash();
  else if (sfx === 'cozyChord') sound.cozyChord();
  else if (sfx === 'bubble') sound.bubble();
  else if (sfx === 'steam') sound.steam();
  else if (sfx === 'eat') sound.eat();
  else if (sfx === 'switch') sound.switchClick(true);
  else sound.pop();
  const pKind = sfx === 'bubble' ? 'bubble' : (sfx === 'cozyChord' ? 'note' : 'sparkle');
  for (let i = 0; i < 7; i++) spawnParticle(state, prop.x + (Math.random() - 0.5) * 24, prop.y - 14, pKind, def.color || '#ffd166');
  state.stars += 1;
  const quip = def.tapQuip || `Played with the ${def.name} — drag it to any friend!`;
  postTicker(state, def.emoji, `${quip} (+1 ⭐)`);
  return true;
}

// Rich Toca Boca direct-tap interactions for ALL venues!
export function toggleStationByTap(state, st, tapX = null, tapY = null) {
  const wf = state.worldFlags;
  switch (st.id) {
    case 'lamp':
      wf.lampOn = !wf.lampOn; sound.switchClick(wf.lampOn);
      postTicker(state, '💡', wf.lampOn ? 'Lamp switched ON — cosy glow!' : 'Lamp switched off.');
      return true;
    case 'curtain':
      wf.curtainsClosed = !wf.curtainsClosed; sound.door(!wf.curtainsClosed);
      postTicker(state, '🪟', wf.curtainsClosed ? 'Curtains drawn cosy.' : 'Curtains opened!');
      return true;
    case 'wardrobe':
      wf.wardrobeOpen = !wf.wardrobeOpen; sound.door(wf.wardrobeOpen);
      postTicker(state, '👗', wf.wardrobeOpen ? 'Closet open — drop anyone here to swap hats!' : 'Closet closed.');
      return true;
    case 'bookshelf':
    case 'bookNook': {
      sound.pop();
      const shelfItems = ['book', 'camera', 'trophy', 'wand', 'gamepad', 'teddy', 'crystalGem'];
      const pick = shelfItems[Math.floor(Math.random() * shelfItems.length)];
      if (state.props.length >= 48) state.props.shift();
      const np = makeProp(pick, st.x - 18 + (Math.random() - 0.5) * 32, st.y - 98, st.floor);
      np.vy = -80;
      state.props.push(np);
      spawnParticle(state, np.x, np.y, 'sparkle', '#ffd166');
      postTicker(state, PROP_BY_KIND[pick].emoji, `Lifted ${PROP_BY_KIND[pick].name} right off the shelf — drag it anywhere!`);
      return true;
    }
    case 'sink':
      wf.sinkOn = !wf.sinkOn;
      wf.sinkRunning = wf.sinkOn ? 999 : 0;
      if (wf.sinkOn) {
        sound.splash();
        for (let i = 0; i < 6; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 20, st.y - 54, 'bubble', '#99f0ff');
      } else {
        sound.switchClick(false);
      }
      postTicker(state, '🚰', wf.sinkOn ? 'Tap turned ON — sparkling water running!' : 'Tap turned OFF.');
      return true;
    case 'shower':
      wf.showerOn = !wf.showerOn;
      sound.showerSpray(wf.showerOn);
      if (wf.showerOn) {
        for (let i = 0; i < 10; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 34, st.y - 108 - Math.random() * 26, 'bubble', '#c7f4ff');
      }
      postTicker(state, '🚿', wf.showerOn ? 'Rain shower ON — warm misty steam & spray!' : 'Rain shower switched OFF.');
      return true;
    case 'toilet':
      wf.toiletStink = 0; // Flushing clears any hilarious green smelly bathroom cloud!
      if (!wf.toiletLidOpen && (wf.toiletFlush || 0) <= 0) {
        wf.toiletLidOpen = true;
        wf.toiletFlush = 2.4;
        sound.flush();
        for (let i = 0; i < 9; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 18, st.y - 38, 'bubble', '#7ee8ff');
        postTicker(state, '🚽', 'WHOOSH!! Swirling flush cleared the air — sparkling clean loo!');
      } else {
        wf.toiletLidOpen = !wf.toiletLidOpen;
        wf.toiletFlush = 2.2;
        sound.flush();
        for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 16, st.y - 38, 'bubble', '#7ee8ff');
        postTicker(state, '🚽', wf.toiletLidOpen ? 'Lid lifted & flushed WHOOSH!' : 'Lid closed & flushed sparkling fresh!');
      }
      return true;
    case 'bath':
    case 'mosaicTub': {
      const level = typeof wf.bathWaterLevel === 'number' ? wf.bathWaterLevel : (wf.bathFull ? 1 : 0);
      const plugged = wf.bathPlugged !== false;
      const dx = tapX !== null ? (tapX - st.x) : 0;
      if (dx < -18) {
        // Tapped the brass faucet on the left rim -> toggle bath tap ON/OFF!
        wf.bathTapOn = !wf.bathTapOn;
        if (wf.bathTapOn) {
          sound.splash();
          if (!plugged) {
            postTicker(state, '🚰', 'Bath tap ON — water is running straight down the open plug! Tap the right side to put the plug in!');
          } else {
            postTicker(state, '🚰', 'Bath tap ON — filling up with warm rainbow bubbles!');
          }
        } else {
          sound.switchClick(false);
          postTicker(state, '🚰', 'Bath tap turned OFF.');
        }
      } else if (dx > 18) {
        // Tapped the brass plug & chain on the right -> pull or push plug!
        wf.bathPlugged = !plugged;
        if (!wf.bathPlugged) {
          wf.bathTapOn = false;
          sound.drain();
          for (let i = 0; i < 10; i++) spawnParticle(state, st.x + 28 + (Math.random() - 0.5) * 24, st.y - 42, 'bubble', '#a5f3fc');
          postTicker(state, '🌀', level > 0.05 ? 'GLUG-GLUG! Pulled the bath plug — water is swirling down the drain!' : 'Bath plug pulled out.');
        } else {
          sound.pop();
          postTicker(state, '🔌', 'Bath plug pushed in — tap the left faucet to run warm water!');
        }
      } else {
        // Centre tap: smart cycle — if empty, plug + fill; if draining, stop; if full, pull plug to drain!
        if (level < 0.25) {
          wf.bathPlugged = true;
          wf.bathTapOn = true;
          sound.splash();
          for (let i = 0; i < 10; i++) spawnParticle(state, st.x - 36, st.y - 46, 'bubble', '#a5f3fc');
          postTicker(state, '🫧', 'Plug in & tap ON — filling a cosy warm bubble bath!');
        } else {
          wf.bathPlugged = false;
          wf.bathTapOn = false;
          sound.drain();
          for (let i = 0; i < 10; i++) spawnParticle(state, st.x + 26, st.y - 42, 'bubble', '#a5f3fc');
          postTicker(state, '🌀', 'GLUG-GLUG! Pulled the plug — watch the bath water swirl down the drain!');
        }
      }
      return true;
    }
    case 'pool':
      sound.splash();
      for (let i = 0; i < 16; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 140, st.y - 34, 'bubble', '#7ce5ff');
      state.stars += 3;
      postTicker(state, '🏊', 'SPLISH SPLASH! Drop anyone into the Swimming Pool for a sunny swim! (+3 ⭐)');
      return true;
    case 'throne':
      sound.cozyChord(); state.stars += 4;
      for (let i = 0; i < 12; i++) spawnParticle(state, st.x, st.y - 96, 'sparkle', '#ffd166');
      postTicker(state, '👑', 'Royal fanfare at the Buckingham Golden Throne! (+4 ⭐)');
      return true;
    case 'altarPews':
    case 'lectern':
      sound.cozyChord(); state.stars += 4;
      for (let i = 0; i < 12; i++) spawnParticle(state, st.x, st.y - 92, 'sparkle', '#ffe599');
      postTicker(state, '⛪', st.id === 'lectern' ? 'Warm church bells & joyful sermon ringing through St. Mokka Nave! (+4 ⭐)' : 'Warm sunlight poured through the Village Church rose window! (+4 ⭐)');
      return true;
    case 'watchtower':
      wf.watchBeam = (wf.watchBeam || 0) > 0 ? 0 : 8.0;
      sound.switchClick(wf.watchBeam > 0);
      for (let i = 0; i < 10; i++) spawnParticle(state, st.x, st.y - 120, 'sparkle', '#ffd166');
      postTicker(state, '🔭', wf.watchBeam > 0 ? 'Bentham’s Panopticon lantern sweeping the circular rotunda!' : 'Panopticon inspection lamp rested.');
      return true;
    case 'victoriaLily':
      sound.splash(); state.stars += 4;
      for (let i = 0; i < 12; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 120, st.y - 34, 'bubble', '#99f0ff');
      postTicker(state, '🪷', 'Gentle ripples across the giant Victoria amazonica water-lily pond! (+4 ⭐)');
      return true;
    case 'citrusTree': {
      sound.pop(); state.stars += 3;
      if (state.props.length < 48) {
        const np = makeProp('apple', st.x + (Math.random() - 0.5) * 44, st.y - 72, st.floor);
        np.vy = -90; state.props.push(np);
      }
      for (let i = 0; i < 8; i++) spawnParticle(state, st.x, st.y - 94, 'sparkle', '#ff9a42');
      postTicker(state, '🍊', 'Shook the Versailles Seville Orange tree — fresh citrus dropped! (+3 ⭐)');
      return true;
    }
    case 'monsteraPalm':
    case 'orchidCase':
      sound.sparkle(); state.stars += 3;
      for (let i = 0; i < 8; i++) spawnParticle(state, st.x, st.y - 76, 'sparkle', '#6ee7b7');
      postTicker(state, st.emoji, `Misted the ${st.name} in Jardin Botanique! (+3 ⭐)`);
      return true;
    case 'punt':
      sound.splash(); state.stars += 4;
      for (let i = 0; i < 12; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 110, st.y - 26, 'bubble', '#99f0ff');
      postTicker(state, '🚣', 'Gentle punt pole splash on the River Cam at Trinity College! (+4 ⭐)');
      return true;
    case 'monaLisa':
      sound.cozyChord(); state.stars += 4;
      for (let i = 0; i < 10; i++) spawnParticle(state, st.x, st.y - 98, 'sparkle', '#ffd166');
      postTicker(state, '🖼️', 'The Mona Lisa gave you a mysterious smile in the Grande Galerie! (+4 ⭐)');
      return true;
    case 'hammock':
      sound.pop(); state.stars += 2;
      for (let i = 0; i < 6; i++) spawnParticle(state, st.x, st.y - 54, 'sparkle', '#ff9ec4');
      postTicker(state, '🏖️', 'Drop any character into the Garden Hammock for a cosy sway!');
      return true;
    case 'audreyII':
      wf.audreyChomp = 2.2;
      sound.eat();
      for (let i = 0; i < 10; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 60, st.y - 120, 'note', '#4cd97b');
      state.stars += 4;
      postTicker(state, '🪴', 'Audrey II sings: "FEED ME!!" — drag any pizza, cupcake or snack right into its mouth! (+4 ⭐)');
      return true;
    case 'venusTrio':
      sound.pop(); state.stars += 3;
      for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 60, st.y - 84, 'sparkle', '#6ee7b7');
      postTicker(state, '🌿', 'SNAP! The cute baby Venus Flytraps snapped playfully! (+3 ⭐)');
      return true;
    case 'skiSlope':
      sound.sparkle(); state.stars += 5;
      for (let i = 0; i < 16; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 140, st.y - 80 - Math.random() * 120, 'bubble', '#ffffff');
      postTicker(state, '⛷️', 'WHOOSH! Fresh Tyrolean powder snow on the St. Anton ski run — drop any friend here to ski! (+5 ⭐)');
      return true;
    case 'fresnelLens':
      wf.lighthouseBeam = wf.lighthouseBeam === false ? true : false;
      sound.switchClick(wf.lighthouseBeam);
      if (wf.lighthouseBeam) {
        sound.cozyChord();
        for (let i = 0; i < 14; i++) spawnParticle(state, st.x, st.y - 120, 'sparkle', '#ffe88a');
      }
      state.stars += 4;
      postTicker(state, '🗼', wf.lighthouseBeam ? 'First-Order Fresnel Beacon sweeping golden light across Mokka Sea! (+4 ⭐)' : 'Lighthouse Fresnel lantern rested.');
      return true;
    case 'candyCounter': {
      sound.pop();
      const sweets = ['gummyBears', 'lollipop', 'bonbon', 'truffle', 'marshmallow', 'macaron', 'liquorice', 'sourWorms'];
      const pick = sweets[Math.floor(Math.random() * sweets.length)];
      if (state.props.length < 48) {
        const np = makeProp(pick, st.x + (Math.random() - 0.5) * 90, st.y - 68, st.floor);
        np.vy = -120; state.props.push(np);
      }
      postTicker(state, PROP_BY_KIND[pick].emoji, `Scooped ${PROP_BY_KIND[pick].name} from the Sweet Shop counter!`);
      return true;
    }
    case 'easel': {
      const cols = ['#ff7eb6', '#ffd166', '#7ce2c3', '#6ec6ff', '#b392ff', '#ff9a76'];
      const col = cols[Math.floor(Math.random() * cols.length)];
      wf.easelStrokes.push({ x: 0.14 + Math.random() * 0.72, y: 0.14 + Math.random() * 0.72, r: 5 + Math.random() * 8, c: col });
      if (wf.easelStrokes.length > 42) wf.easelStrokes.shift();
      sound.pop(); spawnParticle(state, st.x, st.y - 84, 'sparkle', col);
      postTicker(state, '🎨', 'Painted a fresh splash of colour!');
      return true;
    }
    case 'fridge':
      wf.fridgeOpen = !wf.fridgeOpen; sound.door(wf.fridgeOpen);
      postTicker(state, '🧊', wf.fridgeOpen ? 'Fridge opened! Put food inside or drag chilled snacks right out!' : 'Fridge clicked shut.');
      return true;
    case 'microwave':
      if ((wf.microwaveCooking || 0) > 0) {
        postTicker(state, '♨️', 'Microwave is still cooking — wait for the DING!');
        return true;
      }
      wf.microwaveOpen = !wf.microwaveOpen;
      sound.door(wf.microwaveOpen);
      postTicker(state, '♨️', wf.microwaveOpen ? 'Microwave door opened — drop any food inside to heat it steaming hot!' : 'Microwave door clicked shut.');
      return true;
    case 'stove':
      wf.ovenOn = wf.ovenOn === false ? true : false;
      sound.switchClick(wf.ovenOn);
      if (wf.ovenOn) {
        sound.steam();
        for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 44, st.y - 84, 'sparkle', '#ffb35c');
        postTicker(state, '🔥', 'Oven switched ON! Drag any food onto the stove to roast it steaming hot!');
      } else {
        postTicker(state, '🍳', 'Oven switched OFF — burners cooling down safely.');
      }
      return true;
    case 'toaster':
      wf.toasterPop = 1.4; sound.pop();
      if (state.props.length < 34) {
        const np = makeProp('toast', st.x, FLOOR_0_Y - 76, 0); np.vy = -170;
        state.props.push(np);
        postTicker(state, '🍞', 'Pop! Warm honey toast!');
      }
      return true;
    case 'tv':
      if (!wf.tvOn) { wf.tvOn = true; wf.tvChannel = 0; }
      else if (wf.tvChannel < 5) wf.tvChannel++;
      else wf.tvOn = false;
      sound.switchClick(wf.tvOn);
      postTicker(state, '📺', wf.tvOn ? `TV tuned to CH ${wf.tvChannel + 1}: ${['Space Quest 🚀', 'Kitty Comedy 🐱', 'Mokka Bake-Off 🧁', 'Mokka Live News 📰', 'Ocean Planet 🐳', 'Ballet Stage 🩰'][wf.tvChannel]}!` : 'TV switched off.');
      return true;
    case 'computer':
      if (!wf.pcOn) { wf.pcOn = true; wf.pcGame = 0; }
      else if ((wf.pcGame || 0) < 3) wf.pcGame = (wf.pcGame || 0) + 1;
      else wf.pcOn = false;
      sound.switchClick(wf.pcOn);
      if (wf.pcOn) {
        for (let i = 0; i < 6; i++) spawnParticle(state, st.x, st.y - 76, 'sparkle', '#89c8ff');
        state.stars += 2;
      }
      postTicker(state, '🎮', wf.pcOn ? `Playing ${['Pixel Invaders 👾', 'Turbo Kart 🏎️', 'Dragon Quest 🐉', 'Neko Jump 🐱'][wf.pcGame || 0]} on the Gaming PC! (+2 ⭐)` : 'Gaming PC put to sleep.');
      return true;
    case 'radio':
    case 'piano':
    case 'harpsichord':
    case 'organ':
      wf.radioOn = !wf.radioOn;
      if (wf.radioOn) {
        sound.cozyChord();
        for (let i = 0; i < 6; i++) spawnParticle(state, st.x, st.y - 76, 'note', '#ff7eb6');
        postTicker(state, st.emoji, `${st.name} playing a lovely tune!`);
      } else { sound.switchClick(false); postTicker(state, '🔇', `${st.name} paused.`); }
      return true;
    case 'mailbox':
      wf.mailboxFlag = false; state.stars += 5; sound.sparkle();
      for (let i = 0; i < 8; i++) spawnParticle(state, st.x, st.y - 68, 'sparkle', '#ffd166');
      postTicker(state, '💌', POSTCARDS[Math.floor(Math.random() * POSTCARDS.length)]);
      return true;
    case 'flowers':
      wf.flowerBloom = Math.min(1, (wf.flowerBloom || 0.4) + 0.22); sound.sparkle(); state.stars += 2;
      for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 70, st.y - 26, 'sparkle', '#ff85b3');
      postTicker(state, '🌷', 'Flowers bloomed brighter! (+2 ⭐)');
      return true;
    case 'espresso':
      wf.espressoSteam = 3.0; sound.steam();
      if (state.props.length < 34) {
        state.props.push(makeProp('latte', st.x + 28, FLOOR_0_Y - 64, 0)); state.stars += 3;
        postTicker(state, '☕', 'Fresh frothy Mokka Latte poured! (+3 ⭐)');
      }
      return true;
    case 'bakery':
    case 'lunchBar':
    case 'cottonCandy':
      sound.pop();
      if (state.props.length < 34) {
        const pool = st.id === 'cottonCandy' ? ['cotton', 'icecream', 'cupcake'] : (st.id === 'lunchBar' ? ['pizza', 'sushi', 'apple', 'boba'] : ['cupcake', 'croissant', 'icecream', 'boba']);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        state.props.push(makeProp(pick, st.x + 12, FLOOR_0_Y - 64, 0)); state.stars += 2;
        postTicker(state, PROP_BY_KIND[pick].emoji, `Fresh ${PROP_BY_KIND[pick].name} ready! (+2 ⭐)`);
      }
      return true;
    case 'telescope':
      sound.sparkle(); state.stars += 3;
      for (let i = 0; i < 8; i++) spawnParticle(state, st.x + 18, st.y - 98, 'sparkle', '#ffd166');
      postTicker(state, '🔭', 'Spotted a sparkling shooting star! (+3 ⭐)');
      return true;

    // --- School Interactions ---
    case 'chalkboard':
      wf.chalkLesson = ((wf.chalkLesson || 0) + 1) % 4; sound.pop();
      postTicker(state, '📐', `Lesson switched to ${['Maths 2+2=4', 'Solar System 🪐', 'Art Rainbow 🌈', 'Music Notes 🎵'][wf.chalkLesson]}!`);
      return true;
    case 'schoolBell':
      sound.sparkle();
      for (let i = 0; i < 6; i++) spawnParticle(state, st.x, st.y - 84, 'note', '#ffd166');
      postTicker(state, '🔔', 'Ring-a-ling! Recess bell!');
      return true;
    case 'chemLab':
      wf.chemFizz = 4.5; sound.bubble();
      for (let i = 0; i < 10; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 60, st.y - 68, 'bubble', ['#7ce2c3', '#ff7eb6', '#ffd166'][i % 3]);
      if (state.props.length < 34) state.props.push(makeProp('potion', st.x + 30, FLOOR_1_Y - 62, 1));
      state.stars += 3;
      postTicker(state, '🧪', 'Fizz! Bubbling rainbow science experiment! (+3 ⭐)');
      return true;
    case 'lockers':
      wf.lockersOpen = !wf.lockersOpen; sound.door(wf.lockersOpen);
      postTicker(state, '🎒', wf.lockersOpen ? 'Rainbow lockers opened!' : 'Lockers clicked shut.');
      return true;
    case 'hoop':
      sound.sparkle(); state.stars += 3;
      for (let i = 0; i < 6; i++) spawnParticle(state, st.x, st.y - 120, 'sparkle', '#ff944d');
      postTicker(state, '🏀', 'Swish!! Nothing but net! (+3 ⭐)');
      return true;

    // --- Hospital Interactions ---
    case 'xray':
      wf.xraySlide = ((wf.xraySlide || 0) + 1) % 3; sound.switchClick(true);
      postTicker(state, '🩻', `X-Ray showing: ${['Healthy Heart ❤️', 'Mochi Cat Fish-Bones 🐱', 'Sparkle Star Ribs ⭐'][wf.xraySlide]}!`);
      return true;
    case 'heartMon':
      sound.pop();
      for (let i = 0; i < 5; i++) spawnParticle(state, st.x, st.y - 80, 'heart', '#ff7eb6');
      postTicker(state, '💓', 'Beep-beep! Healthy happy heartbeat!');
      return true;
    case 'ambulance':
      wf.sirenOn = !wf.sirenOn; sound.switchClick(wf.sirenOn);
      postTicker(state, '🚑', wf.sirenOn ? 'Wee-woo! Ambulance lights flashing!' : 'Ambulance lights off.');
      return true;
    case 'helipad':
      wf.heliSpin = 5.0; sound.steam(); state.stars += 3;
      postTicker(state, '🚁', 'Whoosh! Rescue helicopter rotors spinning! (+3 ⭐)');
      return true;
    case 'crib':
    case 'crib2':
      sound.cozyChord();
      for (let i = 0; i < 6; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 48, st.y - 74, 'note', '#ffb6d9');
      state.stars += 2;
      postTicker(state, '🍼', 'Twinkle, twinkle! Spinning the starry nursery crib mobile! (+2 ⭐)');
      return true;
    case 'ballPit': {
      wf.ballPitBounce = 6.5;
      sound.pop();
      const bCols = ['#ff6b9d', '#ffd166', '#4ade80', '#38bdf8', '#c084fc'];
      for (let i = 0; i < 14; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 110, st.y - 46, 'bubble', bCols[i % bCols.length]);
      state.stars += 3;
      postTicker(state, '🔴', 'BOING!! Rainbow balls bouncing sky-high — drop babies inside to dive in! (+3 ⭐)');
      return true;
    }
    case 'rockingHorse':
      wf.horseRock = 5.5;
      sound.cozyChord();
      for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 40, st.y - 68, 'sparkle', '#ffd166');
      state.stars += 3;
      postTicker(state, '🐴', 'Clip-clop! The pastel rocking horse is swaying gently! (+3 ⭐)');
      return true;
    case 'changingTable':
      if ((wf.nappyPuff || 0) > 0) {
        wf.nappyPuff = 0;
        sound.sparkle();
        for (let i = 0; i < 12; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 44, st.y - 78, 'sparkle', '#ffffff');
        state.stars += 4;
        postTicker(state, '✨', 'Puff-puff! Baby powder sparkle cleared the smelly nappy cloud! (+4 ⭐)');
      } else {
        wf.nappyPuff = 6.5;
        sound.drain();
        for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 34, st.y - 66, 'bubble', '#a3e635');
        postTicker(state, '🧷', 'P.U.!! Cheeky nappy-change cloud — tap again to spritz baby powder!');
      }
      return true;
    case 'highchair':
    case 'highchair2': {
      sound.pop();
      if (state.props.length < 48) {
        const snackKind = st.id === 'highchair2' ? 'cupcake' : 'strawberry';
        const np = makeProp(snackKind, st.x, st.y - 62, st.floor);
        np.vy = -85; state.props.push(np);
      }
      state.stars += 2;
      postTicker(state, '🍓', 'Served a yummy treat right onto the baby highchair tray! (+2 ⭐)');
      return true;
    }
    case 'babyPram':
      wf.pramRoll = 5.0;
      sound.cozyChord();
      for (let i = 0; i < 10; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 54, st.y - 64, 'bubble', '#99f0ff');
      state.stars += 3;
      postTicker(state, '🚼', 'Squeak-roll! Floating soap bubbles drifting over the vintage baby pram! (+3 ⭐)');
      return true;
    case 'spookyGrave':
    case 'spookyGrave2':
    case 'spookyGrave3': {
      if (!wf.gravePop) wf.gravePop = {};
      const active = (wf.gravePop[st.id] || 0) > 0;
      wf.gravePop[st.id] = active ? 0 : 6.5;
      sound.sparkle();
      for (let i = 0; i < 12; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 48, st.y - 84, 'sparkle', '#d8b4ff');
      state.stars += 4;
      postTicker(state, '👻', active ? 'The giggling ghost ducked back behind the headstone!' : `BOO!! A smiling ghost popped out of ${st.name}'s gravestone! (+4 ⭐)`);
      return true;
    }
    case 'sarcophagus':
      wf.sarcophagusOpen = !wf.sarcophagusOpen;
      sound.door(wf.sarcophagusOpen);
      for (let i = 0; i < 12; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 60, st.y - 62, 'sparkle', '#ffd166');
      if (wf.sarcophagusOpen) {
        state.stars += 5;
        postTicker(state, '⚰️', 'CREEEAK! The stone sarcophagus slid open — a friendly waving mummy popped up! (+5 ⭐)');
      } else {
        postTicker(state, '⚰️', 'The carved stone sarcophagus lid slid quietly shut.');
      }
      return true;

    // --- Theme Park Interactions ---
    case 'claw':
      sound.sparkle();
      if (state.props.length < 34) {
        const toys = ['teddy', 'duck', 'wand', 'yarn', 'camera'];
        const pick = toys[Math.floor(Math.random() * toys.length)];
        state.props.push(makeProp(pick, st.x + 56, FLOOR_1_Y - 12, 1));
        state.stars += 4;
        postTicker(state, PROP_BY_KIND[pick].emoji, `Claw Machine WIN! Dropped a ${PROP_BY_KIND[pick].name}! (+4 ⭐)`);
      }
      return true;
    case 'ferris':
      wf.ferrisFast = !wf.ferrisFast; sound.switchClick(wf.ferrisFast);
      postTicker(state, '🎡', wf.ferrisFast ? 'Giant Ferris Wheel spinning fast!' : 'Giant Ferris Wheel gentle cruise.');
      return true;
    case 'coaster':
      wf.coasterTurbo = !wf.coasterTurbo; sound.sparkle();
      for (let i = 0; i < 10; i++) spawnParticle(state, st.x, st.y - 90, 'sparkle', '#ff7eb6');
      state.stars += 4;
      postTicker(state, '🎢', wf.coasterTurbo ? 'WHOOSH!! Loop Coaster set to TURBO speed! (+4 ⭐)' : 'Loop Coaster cruising smoothly!');
      return true;
    case 'ticketBooth':
      sound.pop(); state.stars += 3;
      for (let i = 0; i < 8; i++) spawnParticle(state, st.x, st.y - 84, 'sparkle', '#ffd166');
      postTicker(state, '🎟️', 'Printed golden VIP Ride Passes for everyone! (+3 ⭐)');
      return true;
    case 'icecreamStand': {
      sound.sparkle();
      const treats = ['icecream', 'cotton', 'boba', 'cupcake'];
      const pick = treats[Math.floor(Math.random() * treats.length)];
      if (state.props.length < 48) {
        const np = makeProp(pick, st.x + (Math.random() - 0.5) * 44, FLOOR_0_Y - 64, 0);
        np.vy = -120; state.props.push(np);
      }
      state.stars += 3;
      postTicker(state, PROP_BY_KIND[pick].emoji, `Scooped a fresh ${PROP_BY_KIND[pick].name} from the Gelato Stand! (+3 ⭐)`);
      return true;
    }
    case 'parkToilet':
      wf.toiletFlush = 1.8; sound.splash();
      for (let i = 0; i < 6; i++) spawnParticle(state, st.x, st.y - 54, 'bubble', '#99f0ff');
      postTicker(state, '🚻', 'Sparkling clean park restroom flushed!');
      return true;
    case 'fireplace':
      wf.fireplaceOn = !(wf.fireplaceOn !== false); sound.switchClick(wf.fireplaceOn);
      if (wf.fireplaceOn) for (let i = 0; i < 8; i++) spawnParticle(state, st.x, st.y - 46, 'sparkle', '#ff9a5b');
      postTicker(state, '🔥', wf.fireplaceOn ? 'Crackling cosy fire lit in the stone hearth!' : 'Fireplace embers resting.');
      return true;
    case 'xmasTree':
      wf.xmasLightsOn = !(wf.xmasLightsOn !== false); sound.sparkle();
      for (let i = 0; i < 12; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 60, st.y - 80, 'sparkle', '#ffd166');
      postTicker(state, '🎄', wf.xmasLightsOn ? 'Holiday Tree fairy lights twinkling! ✨' : 'Holiday Tree lights dimmed.');
      return true;
    case 'presents': {
      sound.sparkle();
      const toys = ['teddy', 'wand', 'gamepad', 'camera', 'ukulele', 'duck', 'crystalGem', 'boba'];
      const pick = toys[Math.floor(Math.random() * toys.length)];
      if (state.props.length < 48) {
        const np = makeProp(pick, st.x + (Math.random() - 0.5) * 52, FLOOR_0_Y - 54, st.floor);
        np.vy = -150; state.props.push(np);
      }
      for (let i = 0; i < 10; i++) spawnParticle(state, st.x, st.y - 48, 'sparkle', '#ff7eb6');
      state.stars += 4;
      postTicker(state, PROP_BY_KIND[pick].emoji, `Unwrapped a present — out popped a ${PROP_BY_KIND[pick].name}! (+4 ⭐)`);
      return true;
    }
    case 'fireworks':
      launchFireworks(state, st.x, st.y - 160);
      state.stars += 5;
      postTicker(state, '🎆', 'BOOM! Sparkly fireworks over Mokka Island! (+5 ⭐)');
      return true;

    // --- Haunted Mansion & Dracula Potion Lab Interactions ---
    case 'cauldron':
      return triggerCauldronStir(state, st);
    case 'secretDoor':
      wf.secretOpen = !wf.secretOpen; sound.door(wf.secretOpen);
      if (wf.secretOpen) {
        state.stars += 5;
        for (let i = 0; i < 8; i++) spawnParticle(state, st.x, st.y - 72, 'sparkle', '#ffd166');
        postTicker(state, '🗝️', 'Secret Bookcase slid open — hidden gold treasure inside! (+5 ⭐)');
      } else postTicker(state, '📚', 'Secret Bookcase closed.');
      return true;
    case 'chandelier':
      wf.chandelierOn = !wf.chandelierOn;
      wf.poltergeistTimer = 8.5;
      sound.sparkle();
      for (let i = 0; i < 12; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 70, st.y - 10, 'sparkle', '#c78cff');
      postTicker(state, '👻', 'WHOOSH! Poltergeist rattled the chandelier — objects are floating!');
      return true;
    case 'polterBell':
      wf.poltergeistTimer = wf.poltergeistTimer > 0 ? 0 : 10.0;
      sound.sparkle();
      for (const c of state.characters) {
        if (c.look?.species === 'ghost') { c.ghostForceShow = 7; showBubble(c, '👻', 'speech', 3); }
      }
      postTicker(state, '👻', wf.poltergeistTimer > 0 ? 'Poltergeist summoned! Watch toys & potions levitate around the manor!' : 'Poltergeist calmed down.');
      return true;
    case 'skeletonStage':
      wf.skeletonDance = 9.0; sound.cozyChord();
      for (const c of state.characters) {
        if (c.look?.spriteKey === 'char_skeleton') {
          showBubble(c, '🎵', 'speech', 3.5);
          for (let i = 0; i < 5; i++) spawnParticle(state, c.x, c.y - 70, 'note', '#ffd166');
        }
      }
      state.stars += 5;
      postTicker(state, '💀', 'Clackety-clack! Basement skeletons are doing a spooky dance! (+5 ⭐)');
      return true;
    case 'treasureChest':
      wf.chestOpen = !wf.chestOpen; sound.sparkle();
      if (wf.chestOpen && state.props.length < 36) {
        const loot = ['crystalGem', 'goldKey', 'elixir', 'bone', 'mushroom'][Math.floor(Math.random() * 5)];
        state.props.push(makeProp(loot, st.x + 56, FLOOR_B_Y - 14, -1));
        for (let i = 0; i < 12; i++) spawnParticle(state, st.x, st.y - 52, 'sparkle', '#ffd166');
        state.stars += 5;
        postTicker(state, PROP_BY_KIND[loot].emoji, `Crypt Chest opened! Found ${PROP_BY_KIND[loot].name}! (+5 ⭐)`);
      } else postTicker(state, '💎', 'Crypt Chest snapped shut.');
      return true;
    case 'pumpkins':
      wf.pumpkinsLit = !wf.pumpkinsLit; sound.switchClick(wf.pumpkinsLit);
      postTicker(state, '🎃', wf.pumpkinsLit ? 'Jack-o-lanterns glowing warmly!' : 'Pumpkins resting.');
      return true;
    case 'crystal':
      sound.sparkle(); state.stars += 3;
      for (let i = 0; i < 10; i++) spawnParticle(state, st.x, st.y - 64, 'sparkle', '#c78cff');
      postTicker(state, '🔮', 'The crystal ball predicts... pancakes and giggles! (+3 ⭐)');
      return true;
  }
  return false;
}

export function stepSimulation(state, realDt) {
  const dt = Math.min(realDt, 0.05) * state.speed;
  const wf = state.worldFlags;

  if (wf.sinkRunning > 0 && !wf.sinkOn) wf.sinkRunning = Math.max(0, wf.sinkRunning - realDt);
  if (wf.toiletFlush > 0) wf.toiletFlush = Math.max(0, wf.toiletFlush - realDt);
  if (wf.toiletStink > 0) {
    wf.toiletStink = Math.max(0, wf.toiletStink - realDt);
    if (Math.random() < realDt * 2.4) {
      spawnParticle(state, (wf.toiletStinkX || 856) + (Math.random() - 0.5) * 34, (wf.toiletStinkY || FLOOR_1_Y) - 62 - Math.random() * 24, 'bubble', '#a3e635');
    }
  }
  if (wf.toasterPop > 0) wf.toasterPop = Math.max(0, wf.toasterPop - realDt);

  // Smooth Bathtub Water Fill & Plug Drain Physics!
  if (typeof wf.bathWaterLevel !== 'number') wf.bathWaterLevel = wf.bathFull ? 1.0 : 0.0;
  const bathPlugged = wf.bathPlugged !== false;
  if (wf.bathTapOn && bathPlugged) {
    wf.bathWaterLevel = Math.min(1.0, wf.bathWaterLevel + realDt * 0.28);
    if (Math.random() < realDt * 4.5) {
      const bSt = getActiveStations(state).find(s => s.id === 'bath' || s.id === 'mosaicTub');
      if (bSt) spawnParticle(state, bSt.x + (Math.random() - 0.5) * 86, bSt.y - 44, 'bubble', '#a5f3fc');
    }
    if (wf.bathWaterLevel >= 1.0) {
      wf.bathTapOn = false;
      sound.sparkle();
      postTicker(state, '🫧', 'Bubble bath is brim-full and cosy — tap switched off automatically!');
    }
  } else if (!bathPlugged && wf.bathWaterLevel > 0) {
    wf.bathWaterLevel = Math.max(0, wf.bathWaterLevel - realDt * 0.34);
    if (Math.random() < realDt * 4.2) {
      const bSt = getActiveStations(state).find(s => s.id === 'bath' || s.id === 'mosaicTub');
      if (bSt) spawnParticle(state, bSt.x + 24 + (Math.random() - 0.5) * 18, bSt.y - 36, 'bubble', '#99f0ff');
    }
    if (wf.bathWaterLevel === 0) {
      postTicker(state, '🫧', 'Bathtub completely drained! Push the plug in & turn on the tap to refill!');
    }
  }
  wf.bathFull = wf.bathWaterLevel > 0.22;

  // Auto-shut forgotten running sink/shower after 14s when nobody is in the bathroom!
  if (wf.sinkOn) {
    wf._sinkIdle = (wf._sinkIdle || 0) + realDt;
    const sk = getActiveStations(state).find(s => s.id === 'sink');
    if (sk && state.characters.some(c => c.floor === sk.floor && Math.abs(c.x - sk.x) < 150)) wf._sinkIdle = 0;
    else if (wf._sinkIdle > 14) { wf.sinkOn = false; wf.sinkRunning = 0; wf._sinkIdle = 0; }
  }
  if (wf.showerOn) {
    wf._showerIdle = (wf._showerIdle || 0) + realDt;
    const sh = getActiveStations(state).find(s => s.id === 'shower');
    if (sh && state.characters.some(c => c.floor === sh.floor && Math.abs(c.x - sh.x) < 140)) wf._showerIdle = 0;
    else if (wf._showerIdle > 14) { wf.showerOn = false; wf._showerIdle = 0; }
  }

  // Ambient steam puffs when Rain Shower or Oven is ON
  if (wf.showerOn && Math.random() < realDt * 4.2) {
    const sh = getActiveStations(state).find(s => s.id === 'shower');
    if (sh) spawnParticle(state, sh.x + (Math.random() - 0.5) * 38, sh.y - 110 - Math.random() * 24, 'bubble', 'rgba(235, 250, 255, 0.86)');
  }
  if (wf.ovenOn && Math.random() < realDt * 1.8) {
    const ov = getActiveStations(state).find(s => s.id === 'stove');
    if (ov) spawnParticle(state, ov.x + (Math.random() - 0.5) * 34, ov.y - 90, 'bubble', 'rgba(255, 244, 224, 0.72)');
  }
  if (wf.espressoSteam > 0) wf.espressoSteam = Math.max(0, wf.espressoSteam - realDt);
  if (wf.chemFizz > 0) wf.chemFizz = Math.max(0, wf.chemFizz - realDt);
  if (wf.cauldronGlow > 0) wf.cauldronGlow = Math.max(0, wf.cauldronGlow - realDt);
  if (wf.cauldronStir > 0) wf.cauldronStir = Math.max(0, wf.cauldronStir - realDt);
  if (wf.cameraFlash > 0) wf.cameraFlash = Math.max(0, wf.cameraFlash - realDt);
  if (wf.heliSpin > 0) wf.heliSpin = Math.max(0, wf.heliSpin - realDt);
  if (wf.poltergeistTimer > 0) wf.poltergeistTimer = Math.max(0, wf.poltergeistTimer - realDt);
  if (wf.skeletonDance > 0) wf.skeletonDance = Math.max(0, wf.skeletonDance - realDt);
  if (wf.audreyChomp > 0) wf.audreyChomp = Math.max(0, wf.audreyChomp - realDt);
  if (wf.nappyPuff > 0) wf.nappyPuff = Math.max(0, wf.nappyPuff - realDt);
  if (wf.ballPitBounce > 0) wf.ballPitBounce = Math.max(0, wf.ballPitBounce - realDt);
  if (wf.horseRock > 0) wf.horseRock = Math.max(0, wf.horseRock - realDt);
  if (wf.pramRoll > 0) wf.pramRoll = Math.max(0, wf.pramRoll - realDt);
  if (wf.gravePop && typeof wf.gravePop === 'object') {
    for (const k of Object.keys(wf.gravePop)) {
      if (wf.gravePop[k] > 0) wf.gravePop[k] = Math.max(0, wf.gravePop[k] - realDt);
    }
  }

  // Interactive Microwave Cooking Countdown -> DING! Pop out Steaming Hot Dish!
  if ((wf.microwaveCooking || 0) > 0) {
    wf.microwaveCooking = Math.max(0, wf.microwaveCooking - realDt);
    if (wf.microwaveCooking <= 0 && wf.microwaveItem) {
      const cookedKind = wf.microwaveItem;
      wf.microwaveItem = null;
      wf.microwaveOpen = true;
      const mx = wf.microwaveStationX || 386;
      const my = wf.microwaveStationY || FLOOR_0_Y;
      const mf = wf.microwaveStationFloor ?? 0;
      const hotProp = makeProp(cookedKind, mx + 6, my - 56, mf);
      hotProp.steaming = 28;
      hotProp.vy = -75;
      state.props.push(hotProp);
      sound.cozyChord();
      sound.steam();
      for (let i = 0; i < 10; i++) spawnParticle(state, mx, my - 66, 'bubble', 'rgba(255, 255, 255, 0.9)');
      state.stars += 4;
      const def = PROP_BY_KIND[cookedKind];
      postTicker(state, '🛎️', `DING!! Steaming hot ${def ? def.name : 'dish'} is ready — drag it to a friend to eat! (+4 ⭐)`);
    }
  }

  // Smooth Interior Doors: swing OPEN with door foley as characters walk through, SHUT cleanly behind them!
  if (!state.doorState) state.doorState = {};
  for (const dr of getVenueDoorways(state)) {
    const ds = state.doorState[dr.id] || (state.doorState[dr.id] = { open: 0, wasOpen: false });
    const near = state.characters.some(c =>
      c.floor === dr.floor && c.state !== 'dangling' && Math.abs(c.x - dr.x) < 58
    );
    if (near && !ds.wasOpen) { ds.wasOpen = true; sound.door(true); }
    else if (!near && ds.wasOpen) { ds.wasOpen = false; sound.door(false); }
    const target = near ? 1 : 0;
    ds.open += (target - ds.open) * Math.min(1, realDt * 9);
  }

  // Autonomous playful Poltergeist mischief in Haunted Manor when Alive!
  if (state.venueType === 'haunted' && state.freeWill && state.speed > 0 && wf.poltergeistTimer <= 0) {
    wf.poltergeistCooldown = (wf.poltergeistCooldown ?? 24) - dt;
    if (wf.poltergeistCooldown <= 0) {
      wf.poltergeistTimer = 6.5;
      wf.poltergeistCooldown = 26 + Math.random() * 16;
      postTicker(state, '👻', 'Oooooh! A cheeky Poltergeist is floating items around the manor!');
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    const pdt = Math.min(realDt, 0.05) * Math.max(0.5, state.speed);
    p.x += p.vx * pdt; p.y += p.vy * pdt;
    if (p.kind === 'bubble') p.vx += Math.sin(p.life * 10) * 14 * pdt;
    p.life -= pdt / p.maxLife;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  if (state.speed === 0) return;
  state.timeHours = (state.timeHours + dt * 0.036) % 24;

  const amb = state.ambient;
  if (amb) {
    for (const b of amb.birds) { b.x += b.vx * dt; b.phase += dt * 7; if (b.x > WORLD_W + 80) b.x = -80; }
    if (!Array.isArray(amb.vehicles)) {
      amb.vehicles = [
        { kind: 'bus',        x: -240,          dir: 1,  speed: 98,  lane: 0, cooldown: 0.8 },
        { kind: 'bike',       x: WORLD_W + 140, dir: -1, speed: 78,  lane: 1, cooldown: 2.2 },
        { kind: 'car_mint',   x: -360,          dir: 1,  speed: 152, lane: 0, cooldown: 4.5 },
        { kind: 'ambulance',  x: WORLD_W + 280, dir: -1, speed: 176, lane: 1, cooldown: 7.0 },
      ];
    }
    const pool = ['bus', 'ambulance', 'firetruck', 'car_mint', 'car_yellow', 'car_blue', 'bike', 'scooter'];
    for (const v of amb.vehicles) {
      if (v.cooldown > 0) {
        v.cooldown -= dt;
        if (v.cooldown <= 0) {
          v.dir = Math.random() < 0.5 ? 1 : -1;
          v.kind = pool[Math.floor(Math.random() * pool.length)];
          v.lane = v.dir === 1 ? 0 : 1;
          v.speed = v.kind === 'bus' ? 96
            : (v.kind === 'bike' ? 76
            : (v.kind === 'ambulance' || v.kind === 'firetruck' ? 178
            : (v.kind === 'scooter' ? 124 : 154)));
          v.x = v.dir === 1 ? -260 : WORLD_W + 260;
        }
      } else {
        v.x += v.dir * v.speed * dt;
        if ((v.dir === 1 && v.x > WORLD_W + 280) || (v.dir === -1 && v.x < -280)) {
          v.cooldown = 3 + Math.random() * 6.5;
          if (Math.random() < 0.35) wf.mailboxFlag = true;
        }
      }
    }
  }

  // Props gravity + TRUE 2.5D FLOOR-DEPTH DROPPING + surface snapping (+ Poltergeist levitation!)
  if (wf.watchBeam > 0) wf.watchBeam = Math.max(0, wf.watchBeam - realDt);
  const polterActive = (state.venueType === 'haunted' || state.venueType === 'dracula' || state.venueType === 'graveyard') && wf.poltergeistTimer > 0;
  for (let idx = 0; idx < state.props.length; idx++) {
    const p = state.props[idx];
    p.bob += dt * 3;
    if ((p.steaming || 0) > 0) {
      p.steaming = Math.max(0, p.steaming - realDt);
      if (Math.random() < realDt * 4.5 && !p.storedIn) {
        spawnParticle(state, p.x + (Math.random() - 0.5) * 14, p.y - 16, 'bubble', 'rgba(255, 252, 244, 0.85)');
      }
    }
    if (p.storedIn) {
      p.vy = 0;
      continue;
    }
    if (p.heldBy) {
      const holder = state.characters.find(c => c.id === p.heldBy);
      if (holder) { p.floor = holder.floor; p.x = holder.x + holder.facing * 24; p.y = holder.y - 34; p.depthY = null; }
      else p.heldBy = null;
    } else if (!p.isDragged) {
      if (polterActive) {
        const hoverY = getFloorY(p.floor) - 56 - Math.sin(p.bob * 1.4 + idx) * 28;
        p.y += (hoverY - p.y) * Math.min(1, dt * 3.5);
        p.vy = 0;
        if (Math.random() < dt * 1.6) spawnParticle(state, p.x, p.y, 'sparkle', '#c78cff');
      } else {
        const fy = getFloorY(p.floor);
        if (typeof p.pinnedY === 'number') {
          p.y = p.pinnedY;
          p.vy = 0;
        } else {
          const floorBackY = fy - 52;
          const floorFrontY = fy + 8;
          let restY = (typeof p.depthY === 'number')
            ? Math.max(floorBackY, Math.min(floorFrontY, p.depthY))
            : (fy - 10);
          for (const s of getRoomSurfaces(state)) {
            if (s.floor === p.floor && p.x >= s.x1 && p.x <= s.x2 && p.y <= s.y + 18) restY = Math.min(restY, s.y);
          }
          if (p.y < restY || p.vy < 0) {
            p.vy += 680 * dt; p.y += p.vy * dt;
            if (p.y >= restY) { p.y = restY; p.vy = 0; }
          } else if (p.y > floorFrontY) { p.y = floorFrontY; p.vy = 0; }
        }
      }
    }
  }

  for (const c of state.characters) {
    c.animPhase += dt * (c.state === 'walking' || c.state === 'stairs' ? 11 : 4.2);
    if (c.eatingTimer > 0) {
      c.eatingTimer = Math.max(0, c.eatingTimer - realDt);
      if (Math.random() < realDt * 4) spawnParticle(state, c.x + (c.facing || 1) * 8, c.y - 52, 'sparkle', '#ffd166');
    }
    if ((c.gagTimer || 0) > 0) {
      c.gagTimer = Math.max(0, c.gagTimer - realDt);
      if (c.gag === 'broomFly' && Math.random() < realDt * 5) spawnParticle(state, c.x - (c.facing || 1) * 26, c.y - 36, 'sparkle', '#ffd166');
      if (c.gag === 'rainbowHair' && Math.random() < realDt * 5) spawnParticle(state, c.x + (Math.random() - 0.5) * 32, c.y - 84, 'sparkle', ['#ff6b9d', '#ffd166', '#6ee7b7', '#7ce5ff', '#c78cff'][Math.floor(Math.random() * 5)]);
      if (c.gagTimer <= 0) { c.gag = null; }
    }
    if ((c.sugarDecay || 0) > 0) {
      c.sugarDecay -= dt;
      if (c.sugarDecay <= 0) { c.sugarCount = Math.max(0, (c.sugarCount || 0) - 1); c.sugarDecay = c.sugarCount > 0 ? 20 : 0; }
    }
    if ((c.sickTimer || 0) > 0) {
      const resting = c.state === 'acting' && (c.targetStationId === 'bed' || c.targetStationId === 'hammock' || c.targetStationId === 'sofa');
      c.sickTimer = Math.max(0, c.sickTimer - dt * (resting ? 3.2 : 1.0));
      if (Math.random() < dt * 0.9) spawnParticle(state, c.x + (Math.random() - 0.5) * 18, c.y - 68, 'bubble', '#95e06c');
      if (c.sickTimer === 0) {
        c.sugarCount = 0;
        showBubble(c, '😌', 'heart', 2.4);
      }
    }
    if ((c.state === 'walking' || c.state === 'stairs') && Math.random() < dt * 4.5) {
      spawnParticle(state, c.x - (c.facing || 1) * 10, c.y - 2, 'dust', 'rgba(235, 224, 206, 0.72)');
    }
    if (!c.isPet && !c.bubble && (c.state === 'walking' || c.state === 'idle') && Math.random() < dt * 0.045) {
      showBubble(c, c.isBaby ? '🍼' : CHAT_TOPICS[Math.floor(Math.random() * CHAT_TOPICS.length)], 'speech', 3.6, pickSpokenLine(state.venueType, 'chat', !!c.isBaby));
    }
    c.blinkTimer -= dt;
    if (c.blinkTimer <= 0) { c.isBlinking = !c.isBlinking; c.blinkTimer = c.isBlinking ? 0.14 : (2.2 + Math.random() * 3.4); }
    if (c.bubble) { c.bubble.timer -= dt; if (c.bubble.timer <= 0) c.bubble = null; }
    // Phasing Ghosts smoothly appear & disappear in Haunted Manor!
    if (c.look?.species === 'ghost') {
      if (c.ghostForceShow > 0) {
        c.ghostForceShow = Math.max(0, c.ghostForceShow - realDt);
        c.ghostAlpha = 0.96;
      } else if (c.look.phasing) {
        c.phaseClock = (c.phaseClock || (c.phaseOffset || 0)) + realDt * 0.55;
        const raw = Math.sin(c.phaseClock);
        // Spend ~35% vanished, ~65% visible & glowing
        const targetA = raw < -0.35 ? 0.05 : Math.min(0.95, 0.15 + (raw + 0.35) * 0.85);
        const prevA = c.ghostAlpha ?? 0.9;
        c.ghostAlpha = targetA;
        if ((prevA <= 0.12 && targetA > 0.12) || (prevA > 0.12 && targetA <= 0.12)) {
          for (let k = 0; k < 5; k++) spawnParticle(state, c.x + (Math.random() - 0.5) * 26, c.y - 34, 'sparkle', '#d8b4ff');
        }
      } else {
        c.ghostAlpha = 0.94;
      }
    }
    if (c.state === 'dangling') { c.dangleAngle = Math.max(-0.45, Math.min(0.45, c.vx * 0.0012)); continue; }

    if ((c.towelTimer || 0) > 0) {
      c.towelTimer = Math.max(0, c.towelTimer - dt);
      if (c.towelTimer === 0) {
        for (let k = 0; k < 6; k++) spawnParticle(state, c.x + (Math.random() - 0.5) * 28, c.y - 54, 'sparkle', '#ffd166');
      }
    }
    const isSleeping = c.state === 'acting' && (c.targetStationId === 'bed' || findStation(state, c.targetStationId)?.baseId === 'bed');
    c.needs.hunger  = clampNeed(c.needs.hunger  - dt * 0.44);
    c.needs.energy  = clampNeed(c.needs.energy  - dt * (isSleeping ? 0 : (isNight(state.timeHours) ? 0.62 : 0.32)));
    c.needs.fun     = clampNeed(c.needs.fun     - dt * 0.40);
    c.needs.hygiene = clampNeed(c.needs.hygiene - dt * (c.isPet ? 0.08 : 0.25));
    c.needs.social  = clampNeed(c.needs.social  - dt * 0.36);
    c.mood = getMoodInfo(c).id;

    if (!state.freeWill && !c.manualCommand) {
      // Static Toca Boca dollhouse mode: stay completely frozen right where placed!
      if (c.state === 'walking' || c.state === 'stairs' || c.state === 'chatting') {
        c.waypoints = [];
        c.targetStationId = null;
        c.targetPartnerId = null;
        c.state = 'idle';
        c.y = getFloorY(c.floor);
      }
      c.activityText = 'Waiting for you (Static mode)';
      continue;
    }

    if (c.state === 'walking' || c.state === 'stairs') stepMovement(state, c, dt);
    else if (c.state === 'acting') stepActing(state, c, dt);
    else if (c.state === 'chatting') stepChatting(state, c, dt);
    else if (state.freeWill) {
      // Hold still gently while the player has this friend selected so they never run away mid-care!
      if (state.selectedId === c.id) {
        c.thinkCooldown = Math.max(c.thinkCooldown, 3.2);
      } else {
        c.thinkCooldown -= dt;
        if (c.thinkCooldown <= 0) chooseNextAutonomousAction(state, c);
      }
    }
    else c.activityText = 'Waiting for you (Static mode)';
  }
}

function stepMovement(state, c, dt) {
  if (!c.waypoints.length) {
    if (c.targetStationId) {
      const st = findStation(state, c.targetStationId);
      if (st) beginStationAction(state, c, st);
      else c.state = 'idle';
    } else if (c.targetPartnerId) {
      const partner = state.characters.find(o => o.id === c.targetPartnerId);
      if (partner && partner.floor === c.floor && Math.abs(partner.x - c.x) < 100 && partner.state !== 'dangling') beginChat(state, c, partner);
      else { c.targetPartnerId = null; c.state = 'idle'; }
    } else {
      c.state = 'idle';
      c.activityText = `Exploring ${getRoomAtState(state, c.x, c.floor).name}`;
      c.thinkCooldown = 5.0 + Math.random() * 4.2;
    }
    return;
  }
  const wp = c.waypoints[0];
  c.state = wp.mode === 'stairs' ? 'stairs' : 'walking';
  const baseSpeed = c.isBaby ? 46 : (c.isPet ? 74 : (wp.mode === 'stairs' ? 54 : 64));
  const speed = baseSpeed * ((c.sickTimer || 0) > 0 ? 0.58 : (c.needs.energy < 24 ? 0.68 : 1.0));
  const dx = wp.x - c.x, dy = wp.y - c.y, dist = Math.hypot(dx, dy);
  if (Math.abs(dx) > 2) c.facing = dx >= 0 ? 1 : -1;
  if (dist <= speed * dt + 2) { c.x = wp.x; c.y = wp.y; c.floor = wp.floor; c.waypoints.shift(); }
  else { c.x += (dx / dist) * speed * dt; c.y += (dy / dist) * speed * dt; }
}

function stepActing(state, c, dt) {
  const st = findStation(state, c.targetStationId);
  if (!st) { c.state = 'idle'; c.bathPhase = null; return; }
  const stKind = st.baseId || st.id;
  c.actionTimer -= dt;
  const dur = c.bathDuration || st.duration || 6;
  for (const [k, total] of Object.entries(st.effects || {})) {
    if (k in c.needs) c.needs[k] = clampNeed(c.needs[k] + (total / dur) * dt);
  }
  // 3-Phase Toca Boca Changing-Screen -> Bath/Shower -> Fluffy Towel Wrap Ritual!
  if (!c.isPet && (stKind === 'bath' || stKind === 'mosaicTub' || stKind === 'shower')) {
    const elapsed = dur - c.actionTimer;
    if (elapsed < 2.0) {
      c.bathPhase = 'screen_in';
      if (Math.random() < dt * 2.2) spawnParticle(state, st.x - 42 + (Math.random() - 0.5) * 22, st.y - 82, 'sparkle', c.towelColor || '#ff9ec4');
    } else if (elapsed < 7.4) {
      if (c.bathPhase !== 'in_water') {
        c.bathPhase = 'in_water';
        if (stKind === 'shower') {
          state.worldFlags.showerOn = true;
          sound.showerSpray(true);
          c.activityText = 'Singing happily in the warm rain shower 🚿';
          showBubble(c, '🎵', 'speech', 2.6);
        } else {
          state.worldFlags.bathPlugged = true;
          state.worldFlags.bathFull = true;
          sound.bubble();
          c.activityText = 'Splashing in a warm bubbly spa bath 🫧';
          showBubble(c, '🫧', 'heart', 2.8);
        }
        for (let i = 0; i < 8; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 44, st.y - 68, 'bubble', '#b8f3ff');
      }
      if (Math.random() < dt * 4.2) spawnParticle(state, st.x + (Math.random() - 0.5) * (stKind === 'shower' ? 32 : 64), st.y - (stKind === 'shower' ? 84 : 44), 'bubble', '#b8f3ff');
    } else {
      if (c.bathPhase !== 'towel_wrap') {
        c.bathPhase = 'towel_wrap';
        if (stKind === 'shower') state.worldFlags.showerOn = false;
        c.towelTimer = 22;
        sound.sparkle();
        c.activityText = 'Wrapped cosily in a fluffy bath towel & turban ✨';
        showBubble(c, '✨', 'heart', 2.8);
        for (let i = 0; i < 10; i++) spawnParticle(state, st.x - 36 + (Math.random() - 0.5) * 32, st.y - 64, 'sparkle', c.towelColor || '#ffd166');
      }
    }
  } else if (stKind === 'bed' && Math.random() < dt * 1.4) spawnParticle(state, c.x + 14, c.y - 54, 'zzz', '#9fa8ff');
  else if (stKind === 'easel' && Math.random() < dt * 2.0) {
    const palette = ['#ff7eb6', '#ffd166', '#7ce2c3', '#6ec6ff', '#b392ff', '#ff9a76'];
    const col = palette[Math.floor(Math.random() * palette.length)];
    state.worldFlags.easelStrokes.push({ x: 0.14 + Math.random() * 0.72, y: 0.14 + Math.random() * 0.72, r: 4 + Math.random() * 8, c: col });
    if (state.worldFlags.easelStrokes.length > 42) state.worldFlags.easelStrokes.shift();
  } else if ((stKind === 'radio' || stKind === 'piano' || stKind === 'organ' || stKind === 'stageMic') && Math.random() < dt * 1.8) {
    spawnParticle(state, c.x + (Math.random() - 0.5) * 30, c.y - 68, 'note', '#ff7eb6');
  } else if (stKind === 'stove' && Math.random() < dt * 3.2) {
    spawnParticle(state, st.x + (Math.random() - 0.5) * 28, st.y - 96, Math.random() < 0.5 ? 'sparkle' : 'bubble', '#ffd166');
  } else if (stKind === 'espresso' && Math.random() < dt * 2.6) {
    spawnParticle(state, st.x + (Math.random() - 0.5) * 24, st.y - 92, 'heart', '#ff9ec4');
  } else if (stKind === 'toilet' && Math.random() < dt * 2.8) {
    spawnParticle(state, st.x + (Math.random() - 0.5) * 30, st.y - 68, 'bubble', '#a3e635');
  } else if ((stKind === 'cauldron' || stKind === 'chemLab') && Math.random() < dt * 2.5) {
    spawnParticle(state, st.x + (Math.random() - 0.5) * 30, st.y - 66, 'bubble', '#c78cff');
  } else if (stKind === 'skiSlope' && Math.random() < dt * 5.0) {
    spawnParticle(state, st.x + (Math.random() - 0.5) * 140, st.y - 30 - Math.random() * 140, 'bubble', '#ffffff');
  }
  if (c.actionTimer <= 0) {
    if (stKind === 'shower') state.worldFlags.showerOn = false;
    else if (stKind === 'sink') { state.worldFlags.sinkOn = false; state.worldFlags.sinkRunning = 0; }
    else if (stKind === 'toilet') {
      state.worldFlags.toiletFlush = 2.4; state.worldFlags.toiletLidOpen = false;
      state.worldFlags.toiletStink = Math.min(state.worldFlags.toiletStink || 0, 3.5); // Lingers 3.5s comedically then fades!
      sound.flush();
    }
    else if (stKind === 'stove') {
      // Chef finishes cooking -> pops out a steaming hot freshly flipped dish!
      const dishes = ['pancake', 'croissant', 'pizza', 'waffle'];
      const dish = dishes[Math.floor(Math.random() * dishes.length)];
      if (state.props.length < 88) {
        const dp = makeProp(dish, st.x + 42, st.y - 72, st.floor);
        dp.steaming = 22; dp.vy = -100;
        state.props.push(dp);
      }
      sound.sparkle();
      postTicker(state, '👨‍🍳', `Voila!! Chef ${c.name} flipped a steaming hot ${PROP_BY_KIND[dish].name}!`);
    }
    else if (stKind === 'changingScreen') {
      const wasInTowel = (c.towelTimer || 0) > 0;
      c.towelTimer = wasInTowel ? 0 : 28;
      sound.sparkle();
      for (let i = 0; i < 10; i++) spawnParticle(state, st.x + (Math.random() - 0.5) * 36, st.y - 62, 'sparkle', wasInTowel ? '#ffd166' : (c.towelColor || '#ff9ec4'));
      postTicker(state, wasInTowel ? '👗' : '🛁', wasInTowel
        ? `${c.name} stepped out from behind the screen freshly dressed!`
        : `${c.name} stepped out from behind the screen wrapped in a fluffy towel & turban!`);
    }
    if ((stKind === 'examBed' || stKind === 'xray' || stKind === 'bed') && (c.sickTimer || 0) > 0) {
      healSickCharacter(state, c, st.name);
    } else if (c.manualCommand) {
      const rewardPts = Math.max(5, st.stars || 6);
      showBubble(c, '💕', 'speech', 3.4, 'Thank you!! 💕');
      awardPlayer(state, c.x, c.y, rewardPts, `Helped ${c.name} at ${st.name}!`, st.emoji || '⭐');
    } else if (st.stars) {
      state.stars += st.stars;
      showBubble(c, '⭐', 'heart', 2.0);
    } else {
      showBubble(c, '✨', 'heart', 1.8);
    }
    c.manualCommand = false;
    c.targetStationId = null; c.state = 'idle'; c.bathPhase = null; c.bathDuration = 0;
    c.activityText = (c.towelTimer || 0) > 0 ? 'Strolling cosily in a fluffy bath towel ✨' : 'Feeling happy!';
    c.thinkCooldown = 5.2 + Math.random() * 4.5;
  }
}

function beginChat(state, a, b) {
  a.state = 'chatting'; a.actionTimer = 4.5; a.facing = b.x >= a.x ? 1 : -1;
  a.activityText = b.isPet ? `Cuddling ${b.name}` : `Chatting with ${b.name}`;
  const topic = CHAT_TOPICS[Math.floor(Math.random() * CHAT_TOPICS.length)];
  const lineA = b.isPet ? `Good ${b.name}!` : pickSpokenLine(state.venueType, 'chat', !!a.isBaby);
  showBubble(a, b.isPet ? '💕' : topic, 'speech', 4.0, lineA);
  if (b.isPet) sound.meow(); else sound.babble(a.pitch);

  if (b.state === 'idle' || (b.state === 'acting' && (b.targetStationId === 'sofa' || b.targetStationId === 'bistro'))) {
    b.targetPartnerId = a.id; b.state = 'chatting'; b.actionTimer = 4.2; b.facing = a.x >= b.x ? 1 : -1;
    b.activityText = b.isPet ? `Purring for ${a.name}` : `Giggling with ${a.name}`;
    setTimeout(() => {
      if (b.state === 'chatting') {
        const lineB = b.isPet ? 'Purrrr!' : pickSpokenLine(state.venueType, 'chat', !!b.isBaby);
        showBubble(b, b.isPet ? '🐾' : CHAT_TOPICS[Math.floor(Math.random() * CHAT_TOPICS.length)], 'speech', 3.4, lineB);
      }
    }, 800);
  }
  a.friendships[b.id] = Math.min(100, (a.friendships[b.id] || 20) + 12);
  b.friendships[a.id] = Math.min(100, (b.friendships[a.id] || 20) + 12);
  state.stars += 2;
  const dramas = [
    `${a.name} and ${b.name} are giggling over ${topic}!`,
    `${a.name} shared a secret about ${topic} with ${b.name}! 💕`,
    `${a.name} and ${b.name} had a playful debate about ${topic}!`,
  ];
  postTicker(state, b.isPet ? '🐱' : topic, b.isPet ? `${a.name} is cuddling ${b.name}!` : dramas[Math.floor(Math.random() * dramas.length)]);
}

function stepChatting(state, c, dt) {
  c.actionTimer -= dt;
  c.needs.social = clampNeed(c.needs.social + dt * 7.5);
  c.needs.fun    = clampNeed(c.needs.fun + dt * 4.2);
  if (Math.random() < dt * 1.5) spawnParticle(state, c.x + (Math.random() - 0.5) * 20, c.y - 68, 'heart', '#ff7eb6');
  if (c.actionTimer <= 0) { c.targetPartnerId = null; c.state = 'idle'; c.activityText = 'Smiling after a chat'; c.thinkCooldown = 5.0 + Math.random() * 4.0; }
}

function chooseNextAutonomousAction(state, c) {
  const candidates = [];
  const trait = TRAITS.find(t => t.id === c.trait);

  if (c.needs.hunger < 62 && !c.isPet) {
    const snack = state.props.find(p => !p.heldBy && !p.isDragged && p.floor === c.floor && PROP_BY_KIND[p.kind]?.edible);
    if (snack && Math.abs(snack.x - c.x) < 140) { givePropToCharacter(state, snack, c); c.thinkCooldown = 3.2; return; }
  }

  // HARD CIRCADIAN SLEEP OVERRIDE (personal bedtime 21:00..23:30 -> wake 06:45..08:15, or exhausted) — each character claims their assigned bed/sleep spot!
  const isNocturnal = c.look?.species === 'ghost' || c.look?.spriteKey === 'char_skeleton';
  const h = state.timeHours;
  const bt = c.bedtimeHour ?? 21.5;
  const wt = c.wakeHour ?? 7.5;
  const pastBedtime = (bt < 24) ? (h >= bt || h < wt) : (h >= (bt - 24) && h < wt);
  const exhausted = c.needs.energy < 26;
  const stations = getActiveStations(state);
  if (!c.isPet && !isNocturnal && (pastBedtime || exhausted)) {
    const sleepList = stations.filter(st => ['bed', 'crib', 'crib2', 'examBed', 'sofa', 'bauhausSofa', 'hammock', 'lounger'].includes(st.baseId || st.id));
    const preferred = sleepList.length ? sleepList[(c.bedSlotIdx || 0) % sleepList.length] : null;
    const freeBed = (preferred && state.characters.filter(o => o.id !== c.id && o.targetStationId === preferred.id).length < (preferred.capacity || 1))
      ? preferred
      : sleepList.find(st => state.characters.filter(o => o.id !== c.id && o.targetStationId === st.id).length < (st.capacity || 1));
    if (freeBed) {
      showBubble(c, '😴', 'speech', 3.4, pickSpokenLine(state.venueType, 'bedtime'));
      commandToStation(state, c, freeBed.id);
      return;
    }
  }

  // NORMAL DAILY DINING HOURS (Breakfast 07:30-09:15, Lunch 12:15-13:45, Dinner 18:00-19:45)!
  const mealWin = getMealWindow(h);
  if (!c.isPet && !isNocturnal && mealWin && c.needs.hunger < 84) {
    const diningSt = stations.find(st =>
      ['stove', 'table', 'palladianTable', 'bistro', 'fridge', 'espresso', 'highchair', 'highchair2'].includes(st.baseId || st.id)
      && state.characters.filter(o => o.id !== c.id && o.targetStationId === st.id).length < (st.capacity || 1)
    );
    if (diningSt) {
      showBubble(c, mealWin === 'breakfast' ? '🥐' : (mealWin === 'lunch' ? '🥪' : '🍽️'), 'speech', 3.6, pickSpokenLine(state.venueType, mealWin, !!c.isBaby));
      commandToStation(state, c, diningSt.id);
      return;
    }
  }

  for (const st of getActiveStations(state)) {
    if (!st.action || st.capacity === 0) continue;
    if (st.petOnly && !c.isPet) continue;
    if (c.isPet && !st.petFriendly) continue;
    const occ = state.characters.filter(o => o.id !== c.id && o.targetStationId === st.id).length;
    if (occ >= st.capacity) continue;

    let score = 14 + Math.random() * 16;
    for (const [need, gain] of Object.entries(st.effects || {})) {
      if (gain > 0 && need in c.needs) {
        const deficit = 100 - c.needs[need];
        score += (deficit * deficit) / 95 * (gain / 24);
      }
    }
    if (trait && trait.loves.includes(st.action)) score += 24;
    // True Sims Need-Priority & Circadian Sleep Curve!
    const exhausted = c.needs.energy < 28;
    if ((pastBedtime || exhausted) && (st.id === 'bed' || st.id === 'examBed')) score = (score + 160) * 4;
    else if ((pastBedtime || exhausted) && (st.id === 'sofa' || st.id === 'hammock' || st.id === 'bauhausSofa')) score += 90;
    else if ((pastBedtime || exhausted) && st.action !== 'sleep') score *= 0.28;
    else if (st.id === 'bed' && h >= 8 && h < 19.5 && c.needs.energy > 45) score -= 24;

    if (state.venueType === 'church') {
      if (c.role === 'priest' && st.id === 'lectern') score += 120;
      else if (c.role === 'choir' && st.id === 'stageMic') score += 120;
      else if (c.role === 'organ' && (st.id === 'organ' || st.id === 'harpsichord')) score += 110;
      else if (st.id === 'altarPews' || st.id === 'pewBench') score += 68;
    } else if (state.venueType === 'lighthouse') {
      if (c.role === 'keeper' && (st.id === 'fresnelLens' || st.id === 'telescope' || st.id === 'chalkboard')) score += 85;
    } else if (state.venueType === 'skichalet' && st.id === 'skiSlope') {
      score += 55;
    } else if (state.venueType === 'school' && (st.id === 'chalkboard' || st.id === 'desk' || st.id === 'chemLab')) {
      score += 48;
    } else if (state.venueType === 'hospital' && (st.id === 'xray' || st.id === 'examBed')) {
      score += 48;
    }

    if (st.floor === c.floor) score += 7;
    candidates.push({ type: 'station', id: st.id, score });
  }

  for (const other of state.characters) {
    if (other.id === c.id || other.state === 'dangling') continue;
    if (other.state === 'acting' && (other.targetStationId === 'bath' || other.targetStationId === 'bed' || other.targetStationId === 'toilet')) continue;
    let score = 14 + Math.random() * 14 + Math.pow(100 - c.needs.social, 2) / 100;
    if (trait && trait.loves.includes('chat')) score += 20;
    if (other.floor === c.floor) score += 10;
    candidates.push({ type: 'chat', partner: other, score });
  }

  candidates.push({ type: 'wander', score: 14 + Math.random() * 10 });
  candidates.sort((a, b) => b.score - a.score);
  const top = candidates.slice(0, 4);
  const totalW = top.reduce((s, x) => s + x.score, 0);
  let r = Math.random() * totalW, pick = top[0];
  for (const item of top) { r -= item.score; if (r <= 0) { pick = item; break; } }

  if (pick.type === 'station') commandToStation(state, c, pick.id);
  else if (pick.type === 'chat') commandChat(state, c, pick.partner);
  else {
    const destFloor = Math.random() < 0.72 ? c.floor : (c.floor === 0 ? 1 : 0);
    const destX = destFloor === 0
      ? VILLA_LEFT + 70 + Math.random() * (CAFE_RIGHT - VILLA_LEFT - 140)
      : (Math.random() < 0.65 ? VILLA_LEFT + 80 + Math.random() * 880 : CAFE_LEFT + 80 + Math.random() * 380);
    c.state = 'walking'; c.activityText = 'Strolling around'; planRoute(c, destX, destFloor);
  }
}

function clampNeed(v) { return Math.max(4, Math.min(100, v)); }
function isNight(hour) { return hour >= 20.5 || hour < 6.5; }
function capitalize(s) { return s ? s[0].toUpperCase() + s.slice(1) : ''; }
