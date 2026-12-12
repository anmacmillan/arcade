// World layout for Mokka Boca Go v2:
// 2.5D Neighbourhood Diorama — 2-Storey Villa + Sunny Courtyard Garden +
// 2-Storey Mokka Café & Rooftop Observatory + Cobbled Town Lane!

export const WORLD_W = 2020;
export const WORLD_H = 920;
export const WORLD_H_BASEMENT = 1046;

// Vertical architectural planes
export const ROOF_PEAK_Y  = 96;
export const ROOF_EAVE_Y  = 214;
export const FLOOR_1_TOP  = 214;
export const FLOOR_1_Y    = 464;   // Upstairs walking floor line (villa + café terrace)
export const FLOOR_0_TOP  = 484;
export const FLOOR_0_Y    = 746;   // Downstairs walking floor line (villa + garden + café + street)
export const FLOOR_B_TOP  = 766;   // Underground Haunted Basement ceiling
export const FLOOR_B_Y    = 986;   // Underground Haunted Basement walking floor line!
export const STREET_Y     = 812;   // Cobbled town lane foreground

// Horizontal zones across the neighbourhood
export const VILLA_LEFT   = 82;
export const VILLA_RIGHT  = 1094;
export const GARDEN_RIGHT = 1396;
export const CAFE_LEFT    = 1396;
export const CAFE_RIGHT   = 1938;

// Staircases: Villa central stairs + Café side spiral/timber stairs
export const VILLA_STAIR_BOT_X = 562;
export const VILLA_STAIR_TOP_X = 612;
export const CAFE_STAIR_BOT_X  = 1864;
export const CAFE_STAIR_TOP_X  = 1838;

// Quick camera focus bookmarks for instant zoom-in to any room or full town view!
export const CAMERA_VIEWS = [
  { id: 'town',    label: 'Town',    emoji: '🏘️', cx: WORLD_W / 2, cy: 500, zoom: 1.0 },
  { id: 'bedroom', label: 'Bedroom', emoji: '🛏️', cx: 315,         cy: 348, zoom: 2.05 },
  { id: 'bath',    label: 'Bath',    emoji: '🫧', cx: 865,         cy: 348, zoom: 2.05 },
  { id: 'kitchen', label: 'Kitchen', emoji: '🥞', cx: 315,         cy: 616, zoom: 2.05 },
  { id: 'living',  label: 'Living',  emoji: '🛋️', cx: 865,         cy: 616, zoom: 2.05 },
  { id: 'garden',  label: 'Garden',  emoji: '🌷', cx: 1245,        cy: 605, zoom: 1.85 },
  { id: 'cafe',    label: 'Café',    emoji: '☕', cx: 1665,        cy: 560, zoom: 1.75 },
];

export const ROOMS = [
  { id: 'bedroom', name: 'Bedroom',    building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,         y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff0f5', stripe: '#ffdde9', floorColor: '#e5be91' },
  { id: 'stairs1', name: 'Landing',    building: 'villa', floor: 1, x1: 536,        x2: 642,         y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff8ea', stripe: '#f5e7ce', floorColor: '#d9ae7e' },
  { id: 'bath',    name: 'Bath & Art', building: 'villa', floor: 1, x1: 642,        x2: VILLA_RIGHT, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#e6faf5', stripe: '#cef2e9', floorColor: '#c3e5df' },
  { id: 'kitchen', name: 'Kitchen',    building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 536,         y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff5d9', stripe: '#ffe8b8', floorColor: '#efd9b8' },
  { id: 'stairs0', name: 'Hallway',    building: 'villa', floor: 0, x1: 536,        x2: 642,         y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff8ea', stripe: '#f5e7ce', floorColor: '#d9ae7e' },
  { id: 'living',  name: 'Living Room',building: 'villa', floor: 0, x1: 642,        x2: VILLA_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#ffede3', stripe: '#ffddcc', floorColor: '#e0b787' },
  { id: 'garden',  name: 'Garden',     building: 'outdoor', floor: 0, x1: VILLA_RIGHT, x2: GARDEN_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
  { id: 'terrace', name: 'Sky Terrace',building: 'cafe',  floor: 1, x1: CAFE_LEFT,  x2: CAFE_RIGHT,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: null, stripe: null, floorColor: '#d7a87e' },
  { id: 'cafe',    name: 'Mokka Café', building: 'cafe',  floor: 0, x1: CAFE_LEFT,  x2: CAFE_RIGHT,  y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff2e2', stripe: '#ffe3c4', floorColor: '#d4a375' },
];

// Richly interactive Toca × Sims stations across Villa, Garden, and Mokka Café!
export const STATIONS = [
  // --- Villa Upstairs: Bedroom ---
  {
    id: 'lamp', name: 'Bedside Lamp', emoji: '💡', room: 'bedroom', floor: 1,
    x: 112, y: FLOOR_1_Y, w: 46, h: 110, capacity: 0, tappable: true, stateKey: 'lampOn',
  },
  {
    id: 'bed', name: 'Cloud Bed', emoji: '🛏️', room: 'bedroom', floor: 1,
    x: 204, y: FLOOR_1_Y, w: 150, h: 118, capacity: 2,
    action: 'sleep', verb: 'snuggled under the quilt',
    effects: { energy: 28, hygiene: -1 }, duration: 9, petFriendly: true,
    seatOffset: { x: 0, y: -22 },
  },
  {
    id: 'computer', name: 'Gaming PC', emoji: '🖥️', room: 'bedroom', floor: 1,
    x: 336, y: FLOOR_1_Y, w: 108, h: 112, capacity: 1, tappable: true, stateKey: 'pcOn',
    action: 'gaming', verb: 'playing pastel computer games',
    effects: { fun: 34, social: 8, energy: -4 }, duration: 6.5, stars: 4,
  },
  {
    id: 'curtain', name: 'Window Blinds', emoji: '🪟', room: 'bedroom', floor: 1,
    x: 260, y: FLOOR_1_Y - 146, w: 86, h: 68, capacity: 0, tappable: true, stateKey: 'curtainsClosed',
  },
  {
    id: 'wardrobe', name: 'Dress-Up Closet', emoji: '👗', room: 'bedroom', floor: 1,
    x: 428, y: FLOOR_1_Y, w: 74, h: 146, capacity: 1, tappable: true,
    action: 'dressup', verb: 'trying on new outfits',
    effects: { fun: 16, social: 4 }, duration: 5.5, stars: 2,
  },
  {
    id: 'bookshelf', name: 'Story Shelf', emoji: '📚', room: 'bedroom', floor: 1,
    x: 498, y: FLOOR_1_Y, w: 72, h: 136, capacity: 1, tappable: true,
    action: 'read', verb: 'reading an adventure book',
    effects: { fun: 18, energy: 4 }, duration: 7, stars: 2,
  },

  // --- Villa Upstairs: Bath & Art ---
  {
    id: 'easel', name: 'Art Easel', emoji: '🎨', room: 'bath', floor: 1,
    x: 702, y: FLOOR_1_Y, w: 78, h: 136, capacity: 1, tappable: true,
    action: 'paint', verb: 'painting a masterpiece',
    effects: { fun: 26, hygiene: -4 }, duration: 7.5, stars: 5,
  },
  {
    id: 'sink', name: 'Sparkle Sink', emoji: '🪥', room: 'bath', floor: 1,
    x: 806, y: FLOOR_1_Y, w: 78, h: 122, capacity: 1, tappable: true,
    action: 'wash', verb: 'splashing at the sink',
    effects: { hygiene: 22, energy: 5 }, duration: 4.5,
  },
  {
    id: 'toilet', name: 'Mini Loo', emoji: '🚽', room: 'bath', floor: 1,
    x: 884, y: FLOOR_1_Y, w: 54, h: 78, capacity: 1, tappable: true,
    action: 'loo', verb: 'using the loo',
    effects: { hygiene: 10, energy: 4 }, duration: 3.5,
  },
  {
    id: 'bath', name: 'Bubble Bath', emoji: '🫧', room: 'bath', floor: 1,
    x: 1002, y: FLOOR_1_Y, w: 152, h: 80, capacity: 1, tappable: true, stateKey: 'bathFull',
    action: 'bath', verb: 'splashing in the bubble bath',
    effects: { hygiene: 40, fun: 14 }, duration: 7.5, seatOffset: { x: 0, y: -14 },
  },

  // --- Villa Downstairs: Kitchen ---
  {
    id: 'fridge', name: 'Mint Fridge', emoji: '🍓', room: 'kitchen', floor: 0,
    x: 140, y: FLOOR_0_Y, w: 92, h: 162, capacity: 1, tappable: true, stateKey: 'fridgeOpen',
    action: 'snack', verb: 'raiding the fridge for treats',
    effects: { hunger: 32, fun: 6 }, duration: 5.5,
  },
  {
    id: 'stove', name: 'Pancake Stove', emoji: '🥞', room: 'kitchen', floor: 0,
    x: 262, y: FLOOR_0_Y, w: 102, h: 108, capacity: 1, tappable: true,
    action: 'cook', verb: 'flipping golden pancakes',
    effects: { hunger: 26, fun: 18, hygiene: -3 }, duration: 6.5, stars: 4,
  },
  {
    id: 'toaster', name: 'Pop-Up Toaster', emoji: '🍞', room: 'kitchen', floor: 0,
    x: 344, y: FLOOR_0_Y, w: 56, h: 98, capacity: 0, tappable: true,
  },
  {
    id: 'table', name: 'Kitchen Table', emoji: '🥐', room: 'kitchen', floor: 0,
    x: 444, y: FLOOR_0_Y, w: 122, h: 78, capacity: 2,
    action: 'eat', verb: 'enjoying a cosy meal',
    effects: { hunger: 34, social: 12 }, duration: 6.5, seatOffset: { x: 0, y: -10 },
  },

  // --- Villa Downstairs: Living Room ---
  {
    id: 'sofa', name: 'Squishy Sofa', emoji: '🛋️', room: 'living', floor: 0,
    x: 742, y: FLOOR_0_Y, w: 172, h: 86, capacity: 2,
    action: 'lounge', verb: 'lounging on the sofa',
    effects: { energy: 14, fun: 14, social: 12 }, duration: 7, petFriendly: true,
    seatOffset: { x: 0, y: -14 },
  },
  {
    id: 'tv', name: 'Retro TV', emoji: '📺', room: 'living', floor: 0,
    x: 878, y: FLOOR_0_Y, w: 78, h: 106, capacity: 2, tappable: true, stateKey: 'tvOn',
    action: 'watch', verb: 'watching cartoons',
    effects: { fun: 28, social: 10 }, duration: 6.5,
  },
  {
    id: 'radio', name: 'Vinyl Player', emoji: '🎵', room: 'living', floor: 0,
    x: 960, y: FLOOR_0_Y, w: 66, h: 96, capacity: 2, tappable: true, stateKey: 'radioOn',
    action: 'dance', verb: 'grooving by the vinyl player',
    effects: { fun: 30, social: 14, energy: -6 }, duration: 6.5, stars: 2,
  },
  {
    id: 'catTree', name: 'Mochi Tower', emoji: '🐾', room: 'living', floor: 0,
    x: 1040, y: FLOOR_0_Y, w: 72, h: 138, capacity: 1,
    action: 'catnap', verb: 'perching on the cat tower',
    effects: { energy: 22, fun: 16 }, duration: 7.5, petOnly: true, petFriendly: true,
    seatOffset: { x: 0, y: -64 },
  },

  // --- Courtyard Garden ---
  {
    id: 'mailbox', name: 'Postbox', emoji: '💌', room: 'garden', floor: 0,
    x: 1144, y: FLOOR_0_Y, w: 48, h: 96, capacity: 0, tappable: true,
  },
  {
    id: 'hammock', name: 'Garden Hammock', emoji: '🏖️', room: 'garden', floor: 0,
    x: 1236, y: FLOOR_0_Y, w: 146, h: 102, capacity: 1, tappable: true,
    action: 'hammock', verb: 'swaying blissfully in the garden hammock',
    effects: { energy: 28, fun: 20 }, duration: 7.5, seatOffset: { x: 0, y: -24 }, stars: 3,
  },
  {
    id: 'swing', name: 'Tree Swing', emoji: '🌿', room: 'garden', floor: 0,
    x: 1348, y: FLOOR_0_Y, w: 94, h: 164, capacity: 1,
    action: 'swing', verb: 'soaring on the garden swing',
    effects: { fun: 32, energy: -4 }, duration: 6.5, seatOffset: { x: 0, y: -26 },
  },

  // --- Mokka Café (Ground Floor) ---
  {
    id: 'espresso', name: 'Espresso Bar', emoji: '☕', room: 'cafe', floor: 0,
    x: 1484, y: FLOOR_0_Y, w: 116, h: 116, capacity: 1, tappable: true,
    action: 'barista', verb: 'making frothy latte art',
    effects: { energy: 20, fun: 20, social: 10 }, duration: 6, stars: 6,
  },
  {
    id: 'bakery', name: 'Pastry Case', emoji: '🧁', room: 'cafe', floor: 0,
    x: 1612, y: FLOOR_0_Y, w: 112, h: 104, capacity: 1, tappable: true,
    action: 'pastry', verb: 'picking a fresh cupcake',
    effects: { hunger: 30, fun: 16 }, duration: 5.5, stars: 4,
  },
  {
    id: 'bistro', name: 'Café Bistro', emoji: '🧋', room: 'cafe', floor: 0,
    x: 1748, y: FLOOR_0_Y, w: 124, h: 80, capacity: 2,
    action: 'cafeChat', verb: 'hanging out at Mokka Café',
    effects: { hunger: 22, social: 24, fun: 14 }, duration: 7, stars: 4,
    seatOffset: { x: 0, y: -10 },
  },

  // --- Mokka Café Upstairs: Sky Observatory Terrace ---
  {
    id: 'telescope', name: 'Star Telescope', emoji: '🔭', room: 'terrace', floor: 1,
    x: 1506, y: FLOOR_1_Y, w: 84, h: 126, capacity: 1, tappable: true,
    action: 'stargaze', verb: 'spotting constellations',
    effects: { fun: 30, energy: 4 }, duration: 7, stars: 6,
  },
  {
    id: 'lounger', name: 'Sky Lounger', emoji: '⛱️', room: 'terrace', floor: 1,
    x: 1682, y: FLOOR_1_Y, w: 156, h: 110, capacity: 2,
    action: 'sunbathe', verb: 'chilling on the rooftop terrace',
    effects: { energy: 20, fun: 18 }, duration: 7, petFriendly: true,
    seatOffset: { x: 0, y: -16 },
  },
];

export const STATION_BY_ID = Object.fromEntries(STATIONS.map(s => [s.id, s]));

// Surfaces where portable props magnetically snap & rest (wall shelves, bookcases, desks, tables, counters, bath!)
export const SURFACES = [
  // Upstairs Wall Shelves, Bookcases, Gaming Desk, Bed & Bath
  { floor: 1, x1: 310, x2: 430, y: FLOOR_1_Y - 122 },  // Bedroom upper wall shelves
  { floor: 1, x1: 458, x2: 534, y: FLOOR_1_Y - 94 },   // Bedroom Story Shelf top
  { floor: 1, x1: 282, x2: 392, y: FLOOR_1_Y - 46 },   // Bedroom Gaming PC desk
  { floor: 1, x1: 134, x2: 274, y: FLOOR_1_Y - 42 },   // Bed top
  { floor: 1, x1: 660, x2: 750, y: FLOOR_1_Y - 118 },  // Bath wall art shelf
  { floor: 1, x1: 772, x2: 840, y: FLOOR_1_Y - 56 },   // Bath vanity counter
  { floor: 1, x1: 932, x2: 1072, y: FLOOR_1_Y - 40 },  // Bathtub float surface
  // Downstairs Kitchen Shelves, Counters, Living Room Console/Niche & Café Shelves
  { floor: 0, x1: 210, x2: 360, y: FLOOR_0_Y - 146 },  // Kitchen upper wall shelf
  { floor: 0, x1: 215, x2: 372, y: FLOOR_0_Y - 66 },   // Kitchen stove & toaster counter
  { floor: 0, x1: 386, x2: 502, y: FLOOR_0_Y - 52 },   // Kitchen table
  { floor: 0, x1: 822, x2: 934, y: FLOOR_0_Y - 44 },   // Living Room TV console
  { floor: 0, x1: 936, x2: 1030, y: FLOOR_0_Y - 118 }, // Living Room arched wall niche shelf
  { floor: 0, x1: 1428, x2: 1666, y: FLOOR_0_Y - 62 }, // Café espresso & pastry counter
  { floor: 0, x1: 1510, x2: 1710, y: FLOOR_0_Y - 144 },// Café bakery wall shelf
  { floor: 0, x1: 1692, x2: 1806, y: FLOOR_0_Y - 50 }, // Café bistro table
];

export const WALL_THEMES = [
  { id: 'strawberry', name: 'Strawberry', wall: '#fff0f5', stripe: '#ffdde9' },
  { id: 'mint',       name: 'Mint Spa',   wall: '#e6faf5', stripe: '#cef2e9' },
  { id: 'butter',     name: 'Butter',     wall: '#fff5d9', stripe: '#ffe8b8' },
  { id: 'peach',      name: 'Peach',      wall: '#ffede3', stripe: '#ffddcc' },
  { id: 'lavender',   name: 'Lavender',   wall: '#f2ebff', stripe: '#e3d5ff' },
  { id: 'sky',        name: 'Cloud Sky',  wall: '#e8f5ff', stripe: '#d2ebff' },
  { id: 'starry',     name: 'Starlight',  wall: '#2a2d5c', stripe: '#363a74' },
];
export const WALL_THEME_BY_ID = Object.fromEntries(WALL_THEMES.map(w => [w.id, w]));

export const ROOF_THEMES = [
  { id: 'coral',    name: 'Coral',    main: '#e87868', shade: '#c95c4f' },
  { id: 'berry',    name: 'Berry',    main: '#df6ca0', shade: '#be4e82' },
  { id: 'mint',     name: 'Mint',     main: '#54bd9f', shade: '#3c9a80' },
  { id: 'sky',      name: 'Sky',      main: '#64a6e6', shade: '#4886c5' },
  { id: 'lavender', name: 'Lavender', main: '#9980e1', shade: '#7a60c5' },
  { id: 'gold',     name: 'Honey',    main: '#e8b248', shade: '#c5902c' },
];
export const ROOF_THEME_BY_ID = Object.fromEntries(ROOF_THEMES.map(r => [r.id, r]));

export const PROP_CATALOG = [
  // --- Furniture & Switchable Room Decor (Toca Home Designer Library!) ---
  { kind: 'audreyPlant',cat: 'decor', name: 'Venus Flytrap',emoji: '🪴', customArt: true,  toggleable: true,  effects: { fun: 26 },             color: '#4cd97b' },
  { kind: 'hammock',    cat: 'decor', name: 'Hammock',      emoji: '🏖️', customArt: true,  toggleable: false, effects: { energy: 24, fun: 18 }, color: '#ff9a76' },
  { kind: 'pool',       cat: 'decor', name: 'Swim Pool',    emoji: '🏊', customArt: true,  toggleable: true,  effects: { fun: 34, hygiene: 18 }, color: '#64d8f0' },
  { kind: 'citrus',     cat: 'decor', name: 'Orange Tree',  emoji: '🍊', customArt: true,  toggleable: true,  effects: { fun: 16, energy: 8 },  color: '#ff9a42' },
  { kind: 'monstera',   cat: 'decor', name: 'Kentia & Fern',emoji: '🌿', customArt: true,  toggleable: false, effects: { fun: 14, energy: 8 },  color: '#52b872' },
  { kind: 'orchidCase', cat: 'decor', name: 'Wardian Case', emoji: '🌺', customArt: true,  toggleable: true,  effects: { fun: 18, energy: 8 },  color: '#ff85c0' },
  { kind: 'xmasTree',   cat: 'decor', name: 'Holiday Tree', emoji: '🎄', customArt: true,  toggleable: true,  effects: { fun: 24, social: 14 }, color: '#ffd166' },
  { kind: 'fireplace',  cat: 'decor', name: 'Cosy Hearth',  emoji: '🔥', customArt: true,  toggleable: true,  effects: { energy: 18, fun: 14 }, color: '#ff9a5b' },
  { kind: 'presents',   cat: 'decor', name: 'Gift Pile',    emoji: '🎁', customArt: true,  toggleable: true,  effects: { fun: 26, social: 12 }, color: '#ff7eb6' },
  { kind: 'beanbag',    cat: 'decor', name: 'Beanbag',      emoji: '🟣', customArt: true,  toggleable: false, effects: { energy: 14, fun: 12 }, color: '#b392ff' },
  { kind: 'floorLamp',  cat: 'decor', name: 'Arc Lamp',     emoji: '💡', customArt: true,  toggleable: true,  effects: { fun: 10, energy: 8 },  color: '#ffd166' },
  { kind: 'lavaLamp',   cat: 'decor', name: 'Lava Lamp',    emoji: '🫧', customArt: true,  toggleable: true,  effects: { fun: 18 },             color: '#ff7eb6' },
  { kind: 'aquarium',   cat: 'decor', name: 'Fish Tank',    emoji: '🐠', customArt: true,  toggleable: true,  effects: { fun: 22, social: 6 },  color: '#6ec6ff' },
  { kind: 'plant',      cat: 'decor', name: 'Monstera',     emoji: '🪴', customArt: true,  toggleable: false, effects: { fun: 10, energy: 8 },  color: '#58bfa1' },
  { kind: 'fairyJar',   cat: 'decor', name: 'Fairy Jar',    emoji: '✨', customArt: true,  toggleable: true,  effects: { fun: 16, energy: 8 },  color: '#ffe07d' },
  { kind: 'miniTent',   cat: 'decor', name: 'Play Tent',    emoji: '⛺', customArt: true,  toggleable: false, effects: { energy: 18, fun: 22 }, color: '#ff9ec4' },
  { kind: 'disco',      cat: 'decor', name: 'Disco Ball',   emoji: '🪩', customArt: true,  toggleable: true,  effects: { fun: 30, social: 14 }, color: '#c9b6ff' },
  { kind: 'lantern',    cat: 'decor', name: 'Glow Lamp',    emoji: '🏮', customArt: false, toggleable: true,  effects: { fun: 12, energy: 6 },  color: '#ff9a76' },
  { kind: 'pumpkin',    cat: 'decor', name: 'Jack-o-Lantern',emoji:'🎃', customArt: false, toggleable: true,  effects: { fun: 18 },             color: '#ff944d' },
  { kind: 'candle',     cat: 'decor', name: 'Magic Candle', emoji: '🕯️', customArt: false, toggleable: true,  effects: { fun: 14, energy: 6 },  color: '#ffd166' },
  { kind: 'trophy',     cat: 'decor', name: 'Gold Trophy',  emoji: '🏆', customArt: false, toggleable: false, effects: { fun: 16, social: 10 }, color: '#ffd166' },
  { kind: 'fishbowl',   cat: 'decor', name: 'Goldfish',     emoji: '🐠', customArt: false, toggleable: false, effects: { fun: 20 },             color: '#6ec6ff' },

  // --- Food & Café Treats (Drag onto anyone to feed!) ---
  { kind: 'pancake',    cat: 'food',  name: 'Pancakes',     emoji: '🥞', edible: true,  effects: { hunger: 36, fun: 10 }, color: '#f3b25a' },
  { kind: 'croissant',  cat: 'food',  name: 'Croissant',    emoji: '🥐', edible: true,  effects: { hunger: 28, fun: 6 },  color: '#e59a42' },
  { kind: 'toast',      cat: 'food',  name: 'Honey Toast',  emoji: '🍞', edible: true,  effects: { hunger: 24, fun: 8 },  color: '#e6ae65' },
  { kind: 'cupcake',    cat: 'food',  name: 'Cupcake',      emoji: '🧁', edible: true,  isSweet: true, effects: { hunger: 22, fun: 18 }, color: '#ff8ec3' },
  { kind: 'pizza',      cat: 'food',  name: 'Pizza Slice',  emoji: '🍕', edible: true,  effects: { hunger: 34, fun: 14 }, color: '#ff8a5b' },
  { kind: 'sushi',      cat: 'food',  name: 'Sushi Roll',   emoji: '🍣', edible: true,  effects: { hunger: 30, fun: 12 }, color: '#ff7070' },
  { kind: 'strawberry', cat: 'food',  name: 'Berry Bowl',   emoji: '🍓', edible: true,  soothes: true, effects: { hunger: 20, hygiene: 4 }, color: '#ff5d78' },
  { kind: 'apple',      cat: 'food',  name: 'Crisp Apple',  emoji: '🍎', edible: true,  soothes: true, effects: { hunger: 18, energy: 8 }, color: '#ff5e6c' },
  { kind: 'latte',      cat: 'food',  name: 'Mokka Latte',  emoji: '☕', edible: true,  soothes: true, effects: { hunger: 16, energy: 24, fun: 12 }, color: '#a86442' },
  { kind: 'boba',       cat: 'food',  name: 'Boba Tea',     emoji: '🧋', edible: true,  effects: { hunger: 18, fun: 22 }, color: '#d89f6b' },
  { kind: 'icecream',   cat: 'food',  name: 'Gelato',       emoji: '🍦', edible: true,  isSweet: true, effects: { hunger: 16, fun: 24 }, color: '#ff9ec4' },
  { kind: 'cotton',     cat: 'food',  name: 'Cotton Candy', emoji: '🍭', edible: true,  isSweet: true, effects: { hunger: 14, fun: 28 }, color: '#ff9ed2' },
  // --- Selectable Sweet Shop Confectionery (Too many causes tummy ache!) ---
  { kind: 'gummyBears', cat: 'food',  name: 'Gummy Bears',  emoji: '🧸', edible: true,  isSweet: true, effects: { hunger: 10, fun: 22 }, color: '#ff7eb6' },
  { kind: 'lollipop',   cat: 'food',  name: 'Swirl Lolly',  emoji: '🍭', edible: true,  isSweet: true, effects: { hunger: 10, fun: 24 }, color: '#ff6b9d' },
  { kind: 'bonbon',     cat: 'food',  name: 'Berry Bonbon', emoji: '🍬', edible: true,  isSweet: true, effects: { hunger: 8,  fun: 20 }, color: '#c78cff' },
  { kind: 'truffle',    cat: 'food',  name: 'Belgian Choc', emoji: '🍫', edible: true,  isSweet: true, effects: { hunger: 14, fun: 24 }, color: '#7a4b36' },
  { kind: 'marshmallow',cat: 'food',  name: 'Marshmallow',  emoji: '🍡', edible: true,  isSweet: true, effects: { hunger: 10, fun: 20 }, color: '#ffd6e8' },
  { kind: 'macaron',    cat: 'food',  name: 'Rose Macaron', emoji: '🍩', edible: true,  isSweet: true, effects: { hunger: 14, fun: 24 }, color: '#ff9ec4' },
  { kind: 'liquorice',  cat: 'food',  name: 'Liquorice',    emoji: '🌀', edible: true,  isSweet: true, effects: { hunger: 8,  fun: 18 }, color: '#453c52' },
  { kind: 'sourWorms',  cat: 'food',  name: 'Sour Worms',   emoji: '🐛', edible: true,  isSweet: true, effects: { hunger: 8,  fun: 24 }, color: '#6ee7b7' },

  // --- Toys, Roleplay & Props (Characters carry & play with them!) ---
  { kind: 'duck',       cat: 'toys',  name: 'Rubber Duck',  emoji: '🐥', edible: false, effects: { fun: 18, hygiene: 10 }, color: '#ffd942' },
  { kind: 'ukulele',    cat: 'toys',  name: 'Ukulele',      emoji: '🎸', edible: false, effects: { fun: 26, social: 10 }, color: '#e68c4c' },
  { kind: 'teddy',      cat: 'toys',  name: 'Sleepy Bear',  emoji: '🧸', edible: false, effects: { energy: 14, fun: 14 }, color: '#c48352' },
  { kind: 'yarn',       cat: 'toys',  name: 'Yarn Ball',    emoji: '🧶', edible: false, effects: { fun: 24 }, petLoves: true, color: '#ff77a9' },
  { kind: 'flower',     cat: 'toys',  name: 'Bouquet',      emoji: '💐', edible: false, effects: { fun: 14, social: 18 }, color: '#ff90b3' },
  { kind: 'wand',       cat: 'toys',  name: 'Magic Wand',   emoji: '🪄', edible: false, effects: { fun: 28, hygiene: 12 }, color: '#b78cff' },
  { kind: 'potion',     cat: 'toys',  name: 'Fizz Potion',  emoji: '🧪', edible: false, effects: { fun: 26, energy: 10 }, color: '#7ce2c3' },
  { kind: 'elixir',     cat: 'toys',  name: 'Star Elixir',  emoji: '✨', edible: true,  effects: { fun: 34, energy: 26, hunger: 14 }, color: '#ffd166' },
  { kind: 'mushroom',   cat: 'toys',  name: 'Glow Shroom',  emoji: '🍄', edible: false, effects: { fun: 20 }, color: '#6ee7b7' },
  { kind: 'crystalGem', cat: 'toys',  name: 'Magic Crystal',emoji: '💎', edible: false, effects: { fun: 24 }, color: '#7ce5ff' },
  { kind: 'bone',       cat: 'toys',  name: 'Skele-Bone',   emoji: '🦴', edible: false, effects: { fun: 22 }, petLoves: true, color: '#fff4d9' },
  { kind: 'spider',     cat: 'toys',  name: 'Cute Spider',  emoji: '🕷️', edible: false, effects: { fun: 20 }, color: '#c78cff' },
  { kind: 'goldKey',    cat: 'toys',  name: 'Skeleton Key', emoji: '🗝️', edible: false, effects: { fun: 22 }, color: '#ffd166' },
  { kind: 'gamepad',    cat: 'toys',  name: 'Gamepad',      emoji: '🎮', edible: false, effects: { fun: 28, social: 10 }, color: '#89c8ff' },
  { kind: 'medicine',   cat: 'toys',  name: 'Doctor Kit',   emoji: '🩺', edible: false, effects: { energy: 16, hygiene: 16 }, color: '#6ec6ff' },
  { kind: 'ball',       cat: 'toys',  name: 'Basketball',   emoji: '🏀', edible: false, effects: { fun: 26, energy: -4 }, color: '#ff944d' },
  { kind: 'camera',     cat: 'toys',  name: 'Camera',       emoji: '📷', edible: false, effects: { fun: 22, social: 12 }, color: '#7a728a' },
  { kind: 'book',       cat: 'toys',  name: 'Spellbook',    emoji: '📖', edible: false, effects: { fun: 20, energy: 6 },  color: '#9b82e3' },
  { kind: 'skateboard', cat: 'toys',  name: 'Skateboard',   emoji: '🛹', edible: false, effects: { fun: 30 },             color: '#ff7eb6' },
];
export const PROP_BY_KIND = Object.fromEntries(PROP_CATALOG.map(p => [p.kind, p]));

export function getFloorForY(y, hasBasement = false) {
  if (hasBasement && y > FLOOR_0_Y + 26) return -1;
  return y < FLOOR_0_TOP + 12 ? 1 : 0;
}

export function getFloorY(floor) {
  if (floor === 1) return FLOOR_1_Y;
  if (floor === -1) return FLOOR_B_Y;
  return FLOOR_0_Y;
}

export function getBuildingAt(x) {
  if (x <= VILLA_RIGHT + 10) return 'villa';
  if (x >= CAFE_LEFT - 10) return 'cafe';
  return 'garden';
}

export function clampXForFloor(x, floor, buildingHint = null, layout = 'standard') {
  if (floor === -1) {
    return Math.max(VILLA_LEFT + 34, Math.min(VILLA_RIGHT - 34, x));
  }
  if (floor === 0 || layout === 'openPark') {
    return Math.max(VILLA_LEFT + 34, Math.min(CAFE_RIGHT - 34, x));
  }
  if (layout === 'loft') {
    return Math.max(VILLA_LEFT + 34, Math.min(1646, x));
  }
  // Upstairs exists in Villa (VILLA_LEFT..VILLA_RIGHT) and Café Sky Terrace (CAFE_LEFT..CAFE_RIGHT)
  const b = buildingHint || (x > (VILLA_RIGHT + CAFE_LEFT) / 2 ? 'cafe' : 'villa');
  if (b === 'cafe') {
    return Math.max(CAFE_LEFT + 38, Math.min(CAFE_RIGHT - 34, x));
  }
  return Math.max(VILLA_LEFT + 34, Math.min(VILLA_RIGHT - 34, x));
}

export function getRoomAt(x, floor) {
  return ROOMS.find(r => r.floor === floor && x >= r.x1 && x <= r.x2) || ROOMS[0];
}

export function getSkyPalette(hour) {
  const stops = [
    { h: 0,    top: '#171c42', bot: '#2e3a6e', star: 1.0, nightShade: 0.34, label: 'Night',   icon: '🌙' },
    { h: 5.5,  top: '#32376c', bot: '#9e688f', star: 0.5, nightShade: 0.22, label: 'Dawn',    icon: '🌅' },
    { h: 8,    top: '#64befc', bot: '#d7f3ff', star: 0.0, nightShade: 0.0,  label: 'Morning', icon: '☀️' },
    { h: 14,   top: '#49aef6', bot: '#bde9ff', star: 0.0, nightShade: 0.0,  label: 'Sunny',   icon: '🌤️' },
    { h: 18.5, top: '#f77d8c', bot: '#ffd699', star: 0.2, nightShade: 0.12, label: 'Sunset',  icon: '🌇' },
    { h: 21,   top: '#1e2454', bot: '#463f78', star: 0.9, nightShade: 0.30, label: 'Evening', icon: '🌙' },
    { h: 24,   top: '#171c42', bot: '#2e3a6e', star: 1.0, nightShade: 0.34, label: 'Night',   icon: '🌙' },
  ];
  let a = stops[0], b = stops[1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (hour >= stops[i].h && hour <= stops[i + 1].h) { a = stops[i]; b = stops[i + 1]; break; }
  }
  const t = (hour - a.h) / Math.max(0.001, b.h - a.h);
  return {
    top: lerpHex(a.top, b.top, t),
    bot: lerpHex(a.bot, b.bot, t),
    star: a.star + (b.star - a.star) * t,
    nightShade: a.nightShade + (b.nightShade - a.nightShade) * t,
    label: t < 0.5 ? a.label : b.label,
    icon: t < 0.5 ? a.icon : b.icon,
  };
}

function lerpHex(c1, c2, t) {
  const p = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const [r1, g1, b1] = p(c1), [r2, g2, b2] = p(c2);
  return `rgb(${Math.round(r1 + (r2 - r1) * t)},${Math.round(g1 + (g2 - g1) * t)},${Math.round(b1 + (b2 - b1) * t)})`;
}
