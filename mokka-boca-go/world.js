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
    x: 204, y: FLOOR_1_Y, w: 150, h: 118, capacity: 1,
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
    x: 694, y: FLOOR_1_Y, w: 72, h: 136, capacity: 1, tappable: true,
    action: 'paint', verb: 'painting a masterpiece',
    effects: { fun: 26, hygiene: -4 }, duration: 7.5, stars: 5,
  },
  {
    id: 'sink', name: 'Sparkle Sink', emoji: '🪥', room: 'bath', floor: 1,
    x: 778, y: FLOOR_1_Y, w: 72, h: 122, capacity: 1, tappable: true, stateKey: 'sinkOn',
    action: 'wash', verb: 'splashing at the sink',
    effects: { hygiene: 22, energy: 5 }, duration: 4.5,
  },
  {
    id: 'toilet', name: 'Mini Loo', emoji: '🚽', room: 'bath', floor: 1,
    x: 856, y: FLOOR_1_Y, w: 56, h: 82, capacity: 1, tappable: true,
    action: 'loo', verb: 'using the loo',
    effects: { hygiene: 12, energy: 5 }, duration: 3.5,
  },
  {
    id: 'bath', name: 'Bubble Bath', emoji: '🫧', room: 'bath', floor: 1,
    x: 960, y: FLOOR_1_Y, w: 138, h: 86, capacity: 1, tappable: true, stateKey: 'bathFull',
    action: 'bath', verb: 'splashing in the bubble bath',
    effects: { hygiene: 40, fun: 14 }, duration: 7.5, seatOffset: { x: 0, y: -14 },
  },
  {
    id: 'shower', name: 'Rain Shower', emoji: '🚿', room: 'bath', floor: 1,
    x: 1074, y: FLOOR_1_Y, w: 58, h: 152, capacity: 1, tappable: true, stateKey: 'showerOn',
    action: 'shower', verb: 'singing in the warm rain shower',
    effects: { hygiene: 44, energy: 14, fun: 10 }, duration: 6.0,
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
    x: 332, y: FLOOR_0_Y, w: 52, h: 98, capacity: 0, tappable: true,
  },
  {
    id: 'microwave', name: 'Pastel Microwave', emoji: '♨️', room: 'kitchen', floor: 0,
    x: 386, y: FLOOR_0_Y, w: 66, h: 102, capacity: 0, tappable: true, stateKey: 'microwaveOpen',
  },
  {
    id: 'table', name: 'Kitchen Table', emoji: '🥐', room: 'kitchen', floor: 0,
    x: 468, y: FLOOR_0_Y, w: 116, h: 78, capacity: 2,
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
  // --- Placeable Studio Furniture (Build -> Furniture tab! Floor-grounded, draggable anywhere!) ---
  { kind: 'furnSofa',      cat: 'furniture', name: 'Cosy Sofa',      emoji: '🛋️', customArt: true, isFurniture: true, effects: { energy: 18, social: 14 }, color: '#ff9ec4', tapSound: 'pop', tapQuip: 'Fluffed the velvety sofa cushions — super bouncy!' },
  { kind: 'furnBauhaus',   cat: 'furniture', name: 'Bauhaus Sofa',   emoji: '🟥', customArt: true, isFurniture: true, effects: { energy: 18, fun: 12 },   color: '#e65c5c', tapSound: 'pop', tapQuip: 'Ultra-chic modernist Bauhaus lounge!' },
  { kind: 'furnBed',       cat: 'furniture', name: 'Dream Bed',      emoji: '🛏️', customArt: true, isFurniture: true, effects: { energy: 26 },            color: '#c4a8ff', tapSound: 'pop', tapQuip: 'Boing-boing! Softest quilt in the archipelago!' },
  { kind: 'furnWardrobe',  cat: 'furniture', name: 'Wardrobe',       emoji: '👗', customArt: true, isFurniture: true, effects: { fun: 16 },               color: '#b894e8', tapSound: 'pop', tapQuip: 'A full wardrobe of sparkles and outfits!' },
  { kind: 'furnBookcase',  cat: 'furniture', name: 'Bookcase',       emoji: '📚', customArt: true, isFurniture: true, effects: { fun: 16, energy: 8 },    color: '#c48f65', tapSound: 'pop', tapQuip: 'Packed with mystery novels and comic books!' },
  { kind: 'furnPiano',     cat: 'furniture', name: 'Grand Piano',    emoji: '🎹', customArt: true, isFurniture: true, effects: { fun: 28, social: 14 },   color: '#6ec6ff', tapSound: 'cozyChord', tapQuip: 'Plink-plonk! A cheerful arpeggio echoed across the room!' },
  { kind: 'furnVanity',    cat: 'furniture', name: 'Vanity Mirror',  emoji: '🪞', customArt: true, isFurniture: true, effects: { fun: 18, hygiene: 10 },  color: '#ffd166', tapSound: 'sparkle', tapQuip: 'Hollywood mirror glow — ready for the red carpet!' },
  { kind: 'furnTv',        cat: 'furniture', name: 'Retro TV',       emoji: '📺', customArt: true, isFurniture: true, toggleable: true, effects: { fun: 24 }, color: '#7cc6fe', tapSound: 'switch', tapQuip: 'Click! Retro telly humming with cartoons!' },
  { kind: 'furnPc',        cat: 'furniture', name: 'Gaming Desk',    emoji: '🖥️', customArt: true, isFurniture: true, toggleable: true, effects: { fun: 26 }, color: '#9b82e3', tapSound: 'switch', tapQuip: 'RGB keyboard glowing — high score incoming!' },
  { kind: 'furnCatTree',   cat: 'furniture', name: 'Cat Tower',      emoji: '🐱', customArt: true, isFurniture: true, effects: { fun: 24 }, petLoves: true, color: '#e6b88a', tapSound: 'pop', tapQuip: 'Purrrfect lookout perch for Mochi Cat!' },
  { kind: 'furnEasel',     cat: 'furniture', name: 'Art Easel',      emoji: '🎨', customArt: true, isFurniture: true, effects: { fun: 24 },               color: '#ff9a76', tapSound: 'sparkle', tapQuip: 'Fresh canvas ready for a masterpiece!' },
  { kind: 'furnTable',     cat: 'furniture', name: 'Bistro Table',   emoji: '🍽️', customArt: true, isFurniture: true, effects: { hunger: 10, social: 14 },color: '#d9ab7e', tapSound: 'pop', tapQuip: 'Set the table for croissants and hot chocolate!' },
  { kind: 'furnThrone',    cat: 'furniture', name: 'Royal Throne',   emoji: '👑', customArt: true, isFurniture: true, effects: { fun: 28, social: 16 },   color: '#ffd166', tapSound: 'cozyChord', tapQuip: 'All rise for the Queen of this bedroom!' },
  { kind: 'furnClaw',      cat: 'furniture', name: 'Claw Machine',   emoji: '🕹️', customArt: true, isFurniture: true, toggleable: true, effects: { fun: 32 }, color: '#ff7eb6', tapSound: 'sparkle', tapQuip: 'WHIRR-CLANK! Almost grabbed the giant unicorn plush!' },
  { kind: 'furnArcade',    cat: 'furniture', name: 'Arcade Cab',     emoji: '👾', customArt: true, isFurniture: true, toggleable: true, effects: { fun: 32 }, color: '#64d8f0', tapSound: 'cozyChord', tapQuip: 'PEW-PEW-PEW! New arcade record!' },
  { kind: 'furnChest',     cat: 'furniture', name: 'Treasure Chest', emoji: '💎', customArt: true, isFurniture: true, toggleable: true, effects: { fun: 28 }, color: '#ffd166', tapSound: 'sparkle', tapQuip: 'CREAK! Overflowing with gold coins and rubies!' },
  { kind: 'furnCauldron',  cat: 'furniture', name: 'Mini Cauldron',  emoji: '🧪', customArt: true, isFurniture: true, toggleable: true, effects: { fun: 28 }, color: '#c78cff', tapSound: 'bubble', tapQuip: 'BUBBLE-POP! Purple sparkle potion simmering away!' },
  { kind: 'furnScreen',    cat: 'furniture', name: 'Changing Screen',emoji: '🪞', customArt: true, isFurniture: true, effects: { fun: 16, hygiene: 10 }, color: '#ffb6d9', tapSound: 'sparkle', tapQuip: 'Drag any friend behind the folding changing screen to wrap in a cosy bath towel & turban!' },
  { kind: 'furnStove',     cat: 'furniture', name: 'Chef Stove',     emoji: '🍳', customArt: true, isFurniture: true, toggleable: true, effects: { hunger: 32, fun: 20 }, color: '#ff9a76', tapSound: 'steam', tapQuip: 'Sizzle! Drag any friend here to flip golden pancakes in a chef hat!' },
  { kind: 'furnFridge',    cat: 'furniture', name: 'Retro Fridge',   emoji: '🧊', customArt: true, isFurniture: true, toggleable: true, effects: { hunger: 26 }, color: '#89d4ff', tapSound: 'pop', tapQuip: 'Chilly snacks, berries & croissants inside!' },
  { kind: 'furnEspresso',  cat: 'furniture', name: 'Espresso Bar',   emoji: '☕', customArt: true, isFurniture: true, toggleable: true, effects: { energy: 24, fun: 16 }, color: '#c48f65', tapSound: 'steam', tapQuip: 'Psssh! Steaming frothy heart-art lattes!' },
  { kind: 'furnBath',      cat: 'furniture', name: 'Clawfoot Bath',  emoji: '🛁', customArt: true, isFurniture: true, toggleable: true, effects: { hygiene: 44, energy: 16 }, color: '#99f0ff', tapSound: 'bubble', tapQuip: 'Warm bubble bath — friends change behind a screen & wrap in a fluffy towel!' },
  { kind: 'furnMosaicTub', cat: 'furniture', name: 'Mosaic Spa Tub', emoji: '🫧', customArt: true, isFurniture: true, toggleable: true, effects: { hygiene: 46, energy: 20 }, color: '#7ce2c3', tapSound: 'bubble', tapQuip: 'Hundertwasser rainbow mosaic spa tub!' },
  { kind: 'furnShower',    cat: 'furniture', name: 'Rain Shower',    emoji: '🚿', customArt: true, isFurniture: true, toggleable: true, effects: { hygiene: 44, energy: 12 }, color: '#89d4ff', tapSound: 'splash', tapQuip: 'Walk-in glass rain shower — tap to switch spray ON/OFF!' },
  { kind: 'furnToilet',    cat: 'furniture', name: 'Flushing Loo',   emoji: '🚽', customArt: true, isFurniture: true, toggleable: true, effects: { hygiene: 14 }, color: '#eef7fa', tapSound: 'splash', tapQuip: 'WHOOSH! Flushed the loo and cleared the smelly cloud!' },
  { kind: 'furnSink',      cat: 'furniture', name: 'Vanity Sink',    emoji: '🪥', customArt: true, isFurniture: true, toggleable: true, effects: { hygiene: 24 }, color: '#b8f3ff', tapSound: 'splash', tapQuip: 'Splash-splash! Fresh running tap water!' },
  { kind: 'furnOrgan',     cat: 'furniture', name: 'Pipe Organ',     emoji: '🎼', customArt: true, isFurniture: true, effects: { fun: 34, social: 14 }, color: '#d4a352', tapSound: 'cozyChord', tapQuip: 'Soaring cathedral Bach chords!' },
  { kind: 'furnChalkboard',cat: 'furniture', name: 'Chalkboard',     emoji: '✏️', customArt: true, isFurniture: true, effects: { fun: 22 }, color: '#385c4a', tapSound: 'pop', tapQuip: 'Classroom chalkboard for maths and doodles!' },
  { kind: 'furnCandy',     cat: 'furniture', name: 'Sweet Counter',  emoji: '🍭', customArt: true, isFurniture: true, effects: { hunger: 16, fun: 28 }, color: '#ff85b3', tapSound: 'sparkle', tapQuip: 'Pick-and-mix sweet shop counter!' },
  { kind: 'furnChemLab',   cat: 'furniture', name: 'Science Lab',    emoji: '🔬', customArt: true, isFurniture: true, toggleable: true, effects: { fun: 28 }, color: '#7ce2c3', tapSound: 'bubble', tapQuip: 'Fizzing rainbow chemistry flasks!' },
  { kind: 'furnCrib',      cat: 'furniture', name: 'Baby Crib',      emoji: '🍼', customArt: true, isFurniture: true, effects: { energy: 34, fun: 12 }, color: '#ffb6d9', tapSound: 'cozyChord', tapQuip: 'Spinning pastel star mobile plays a soft lullaby!' },
  { kind: 'furnBallPit',   cat: 'furniture', name: 'Ball Pit',       emoji: '🔴', customArt: true, isFurniture: true, effects: { fun: 38, social: 16 }, color: '#ff7eb6', tapSound: 'pop', tapQuip: 'BOING-SPLASH! Rainbow soft-play ball pit!' },
  { kind: 'furnHighchair', cat: 'furniture', name: 'Highchair',      emoji: '🥣', customArt: true, isFurniture: true, effects: { hunger: 30, fun: 16 }, color: '#ffd166', tapSound: 'eat', tapQuip: 'Strawberry purée & warm milk bottle time!' },
  { kind: 'furnSpookyGrave',cat:'furniture', name: 'Ghost Grave',    emoji: '🪦', customArt: true, isFurniture: true, toggleable: true, effects: { fun: 30 }, color: '#c78cff', tapSound: 'sparkle', tapQuip: 'BOO!! A giggling friendly ghost popped out!' },
  { kind: 'furnRug',       cat: 'furniture', name: 'Rainbow Rug',    emoji: '🌈', customArt: true, isFurniture: true, effects: { energy: 10, fun: 12 },   color: '#ff85b3', tapSound: 'pop', tapQuip: 'Super fluffy tufted pastel rug!' },

  // --- Wall Art, Street Graffiti, Neon Signs & Posters (Stick ANYWHERE on room walls!) ---
  { kind: 'graffitiTag',     cat: 'wallart', name: 'Spray Tag',       emoji: '🎨', customArt: true, wallArt: true, editableTag: true, effects: { fun: 28 }, color: '#ff5e9c', tapSound: 'sparkle', tapQuip: 'PSSSSSH! Custom spray-paint graffiti on the wall!' },
  { kind: 'graffitiRainbow', cat: 'wallart', name: 'Rainbow Mural',   emoji: '🌈', customArt: true, wallArt: true, effects: { fun: 24 }, color: '#ff7eb6', tapSound: 'sparkle', tapQuip: 'PSSSSSH! Bold street-art rainbow mural with paint drips!' },
  { kind: 'graffitiCrown',   cat: 'wallart', name: 'Crown Mural',     emoji: '👑', customArt: true, wallArt: true, effects: { fun: 26 }, color: '#ffd166', tapSound: 'sparkle', tapQuip: 'Street-art golden crown tagged right on the wall!' },
  { kind: 'graffitiCat',     cat: 'wallart', name: 'Cool Cat Art',    emoji: '😼', customArt: true, wallArt: true, effects: { fun: 26 }, color: '#38bdf8', tapSound: 'pop',     tapQuip: 'Meow! Cool sunglasses street-art kitty mural!' },
  { kind: 'neonHeart',       cat: 'wallart', name: 'Neon Heart',      emoji: '💖', customArt: true, wallArt: true, toggleable: true, effects: { fun: 22 }, color: '#ff4da6', tapSound: 'switch', tapQuip: 'BZZZ-GLOW! Hot-pink neon heart sign!' },
  { kind: 'neonStar',        cat: 'wallart', name: 'Neon Star',       emoji: '⭐', customArt: true, wallArt: true, toggleable: true, effects: { fun: 22 }, color: '#ffd166', tapSound: 'switch', tapQuip: 'Electric gold shooting-star neon sign!' },
  { kind: 'neonVibe',        cat: 'wallart', name: 'Neon "VIBE"',     emoji: '⚡', customArt: true, wallArt: true, toggleable: true, effects: { fun: 24 }, color: '#38f8e2', tapSound: 'switch', tapQuip: 'Glowing cyan & magenta VIBE neon sign!' },
  { kind: 'fairyLights',     cat: 'wallart', name: 'Fairy Lights',    emoji: '✨', customArt: true, wallArt: true, toggleable: true, effects: { energy: 12, fun: 18 }, color: '#ffe57f', tapSound: 'switch', tapQuip: 'Twinkling warm fairy light garland draped across the wall!' },
  { kind: 'wallBunting',     cat: 'wallart', name: 'Party Bunting',   emoji: '🎊', customArt: true, wallArt: true, effects: { fun: 20, social: 12 }, color: '#ff85b3', tapSound: 'pop', tapQuip: 'Instant party atmosphere with pastel pennants!' },
  { kind: 'wallMona',        cat: 'wallart', name: 'Mona Lisa',       emoji: '🖼️', customArt: true, wallArt: true, effects: { fun: 22 }, color: '#e6b85c', tapSound: 'cozyChord', tapQuip: 'Borrowed straight from Le Louvre — her eyes follow you!' },
  { kind: 'posterSpace',     cat: 'wallart', name: 'Galaxy Poster',   emoji: '🚀', customArt: true, wallArt: true, effects: { fun: 20 }, color: '#6366f1', tapSound: 'sparkle', tapQuip: 'Blast off! Glow-in-the-dark Saturn & rocket poster!' },
  { kind: 'posterBotanical', cat: 'wallart', name: 'Botanical Art',   emoji: '🌿', customArt: true, wallArt: true, effects: { energy: 10, fun: 14 }, color: '#52b872', tapSound: 'pop', tapQuip: 'Aesthetic vintage pressed-fern wall print!' },
  { kind: 'posterCatBand',   cat: 'wallart', name: 'Cat Band Art',    emoji: '🎸', customArt: true, wallArt: true, effects: { fun: 24 }, color: '#ff6b8b', tapSound: 'cozyChord', tapQuip: 'MOCHI & THE MEOWS — World Tour Live Poster!' },
  { kind: 'stickerBomb',     cat: 'wallart', name: 'Sticker Bomb',    emoji: '🦋', customArt: true, wallArt: true, effects: { fun: 24 }, color: '#c78cff', tapSound: 'pop', tapQuip: 'Slap! Butterfly, heart, lightning & smiley wall decals!' },

  // --- Switchable Room Decor (Toca Home Designer Library!) ---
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
  { kind: 'wand',       cat: 'toys',  name: 'Magic Wand',   emoji: '🪄', edible: false, isTool: true, effects: { fun: 28, hygiene: 12 }, color: '#b78cff', tapQuip: 'ZAP! Give to a friend or drag onto anyone to cast a hilarious spell!' },
  { kind: 'potion',     cat: 'toys',  name: 'Fizz Potion',  emoji: '🧪', edible: true,  isMagical: true, effects: { fun: 26, energy: 10 }, color: '#7ce2c3', tapQuip: 'Glug-fizz! Drag to a friend for a hilarious magical transformation — or toss into the cauldron!' },
  { kind: 'elixir',     cat: 'toys',  name: 'Star Elixir',  emoji: '✨', edible: true,  isMagical: true, effects: { fun: 34, energy: 26, hunger: 14 }, color: '#ffd166', tapQuip: 'Sparkling witchy brew! Feed to any character for a hilarious surprise spell!' },
  { kind: 'mushroom',   cat: 'toys',  name: 'Glow Shroom',  emoji: '🍄', edible: false, effects: { fun: 20 }, color: '#6ee7b7' },
  { kind: 'crystalGem', cat: 'toys',  name: 'Magic Crystal',emoji: '💎', edible: false, effects: { fun: 24 }, color: '#7ce5ff' },
  { kind: 'bone',       cat: 'toys',  name: 'Skele-Bone',   emoji: '🦴', edible: false, effects: { fun: 22 }, petLoves: true, color: '#fff4d9' },
  { kind: 'spider',     cat: 'toys',  name: 'Cute Spider',  emoji: '🕷️', edible: false, effects: { fun: 20 }, color: '#c78cff' },
  { kind: 'goldKey',    cat: 'toys',  name: 'Skeleton Key', emoji: '🗝️', edible: false, effects: { fun: 22 }, color: '#ffd166' },
  { kind: 'gamepad',    cat: 'toys',  name: 'Gamepad',      emoji: '🎮', edible: false, effects: { fun: 28, social: 10 }, color: '#89c8ff' },
  { kind: 'medicine',   cat: 'toys',  name: 'Doctor Kit',   emoji: '🩺', edible: false, effects: { energy: 16, hygiene: 16 }, color: '#6ec6ff' },
  { kind: 'ball',       cat: 'toys',  name: 'Basketball',   emoji: '🏀', edible: false, effects: { fun: 26, energy: -4 }, color: '#ff944d' },
  { kind: 'camera',     cat: 'toys',  name: 'Camera',       emoji: '📷', edible: false, isTool: true, effects: { fun: 22, social: 12 }, color: '#7a728a', tapQuip: 'CLICK-FLASH! Give Camera to a friend or drag onto someone to snap a Polaroid!' },
  { kind: 'scissors',   cat: 'toys',  name: 'Salon Scissors', emoji: '✂️', edible: false, isTool: true, effects: { fun: 20 }, color: '#ff85b3', tapSound: 'switch', tapQuip: 'SNIP-SNIP! Give to a friend or drag onto a tree to trim topiary — or onto a friend for a silly haircut!' },
  { kind: 'whoopeeCushion', cat: 'toys', name: 'Whoopee Cushion', emoji: '💨', edible: false, isTool: true, effects: { fun: 30 }, color: '#ff6b9d', tapSound: 'pop', tapQuip: 'PRRRRT!! Place on any sofa, chair or throne for a hilarious prank!' },
  { kind: 'polaroid',   cat: 'decor', name: 'Polaroid Snap', emoji: '🖼️', edible: false, effects: { fun: 16, social: 14 }, color: '#ffd166', tapSound: 'sparkle', tapQuip: 'Aw! A glossy instant snapshot of your favourite Mokka moment!' },
  { kind: 'book',       cat: 'toys',  name: 'Spellbook',    emoji: '📖', edible: false, effects: { fun: 20, energy: 6 },  color: '#9b82e3', tapQuip: 'Flipped open a spellbook — a tiny glittery frog hopped out and vanished!' },
  { kind: 'skateboard', cat: 'toys',  name: 'Skateboard',   emoji: '🛹', edible: false, effects: { fun: 30 },             color: '#ff7eb6', tapQuip: 'WHOOSH! The skateboard did an invisible kickflip!' },

  // --- Humorous Room-Specific Interactive Curiosities (Every single one tappable & draggable!) ---
  // Bedroom / Loft / Boudoir
  { kind: 'alarmClock',  cat: 'toys',  name: 'Snooze Alarm',   emoji: '⏰', color: '#ff6b6b', effects: { energy: 10, fun: 12 }, tapSound: 'pop',       tapQuip: 'BRRRING! The alarm clock jumped three inches and yelled "FIVE MORE MINUTES!"' },
  { kind: 'snowGlobe',   cat: 'decor', name: 'Snow Globe',     emoji: '🔮', color: '#89d4ff', effects: { fun: 18 },             tapSound: 'sparkle',   tapQuip: 'Shook the snow globe — a tiny blizzard swirled around a miniature Mochi Cat!' },
  { kind: 'diary',       cat: 'toys',  name: 'Secret Diary',   emoji: '📓', color: '#ff85b3', effects: { fun: 16, social: 8 },  tapSound: 'pop',       tapQuip: 'Peeked inside: "Dear Diary, I suspect Mochi ate my third croissant..."' },
  { kind: 'plushOcto',   cat: 'toys',  name: 'Moody Octopus',  emoji: '🐙', color: '#c78cff', effects: { fun: 20 },             tapSound: 'pop',       tapQuip: 'Flipped the reversible octopus plush — it is now dramatically grumpy!' },
  { kind: 'musicBox',    cat: 'decor', name: 'Music Box',      emoji: '🎶', color: '#ffd166', effects: { fun: 18, energy: 8 },  tapSound: 'cozyChord', tapQuip: 'Wound the brass key — a tiny ballerina twirled to a lullaby!' },
  { kind: 'slippers',    cat: 'toys',  name: 'Bunny Slippers', emoji: '🩰', color: '#ffb6d9', effects: { energy: 10, fun: 12 }, tapSound: 'pop',       tapQuip: 'Hop-hop! The fluffy bunny slippers practically walk themselves!' },
  { kind: 'pillow',      cat: 'toys',  name: 'Fluffy Pillow',  emoji: '☁️', color: '#eef4ff', effects: { energy: 12, fun: 18 }, tapSound: 'pop',       tapQuip: 'POOF! Mini pillow-fight feather burst!' },
  { kind: 'crown',       cat: 'toys',  name: 'Royal Tiara',    emoji: '👑', color: '#ffd166', effects: { fun: 22, social: 10 }, tapSound: 'sparkle',   tapQuip: 'Sparkle! Instant royalty — everyone must bow for 3 seconds!' },

  // Bath / Spa / Sauna
  { kind: 'bathBomb',    cat: 'toys',  name: 'Fizz Bath Bomb', emoji: '🫧', color: '#ff9ec4', effects: { hygiene: 22, fun: 20 },tapSound: 'bubble',    tapQuip: 'FIZZZZZ! Exploded into rainbow lavender-glitter bath foam!' },
  { kind: 'hairdryer',   cat: 'toys',  name: 'Turbo Dryer',    emoji: '💨', color: '#7ce2c3', effects: { hygiene: 12, fun: 16 },tapSound: 'steam',     tapQuip: 'WHOOOOSH! Instant windswept rockstar hair!' },
  { kind: 'perfume',     cat: 'decor', name: 'Rose Perfume',   emoji: '🌸', color: '#ff85b3', effects: { hygiene: 16, social: 12},tapSound: 'sparkle',   tapQuip: 'Spritz-spritz! Smells like freshly baked macarons and roses!' },
  { kind: 'sponge',      cat: 'toys',  name: 'Squeaky Sponge', emoji: '🧽', color: '#ffd166', effects: { hygiene: 18, fun: 12 },tapSound: 'splash',    tapQuip: 'SQUELCH! Released a suspiciously cheerful bubble cloud!' },
  { kind: 'toothbrush',  cat: 'toys',  name: 'Singing Brush',  emoji: '🪥', color: '#6ec6ff', effects: { hygiene: 20, fun: 10 },tapSound: 'cozyChord', tapQuip: 'The musical toothbrush hummed a 2-minute opera aria!' },
  { kind: 'handMirror',  cat: 'decor', name: 'Honest Mirror',  emoji: '🪞', color: '#bfefff', effects: { fun: 16, social: 8 },  tapSound: 'sparkle',   tapQuip: 'Mirror says: "10/10 fabulous hair day, carry on!"' },
  { kind: 'shampoo',     cat: 'decor', name: 'Bubble Shampoo', emoji: '🧴', color: '#9ee8d0', effects: { hygiene: 18 },         tapSound: 'bubble',    tapQuip: 'Plop! Enough unicorn-berry suds to bubble up the whole floor!' },

  // Kitchen / Café / Buttery / Bar
  { kind: 'kettle',      cat: 'decor', name: 'Whistle Kettle', emoji: '🫖', color: '#f08a6c', effects: { energy: 14, fun: 10 }, tapSound: 'steam',     tapQuip: 'WHEEEEE! The copper kettle whistled a joyful tea-time alarm!' },
  { kind: 'mixingBowl',  cat: 'toys',  name: 'Dough Bowl',     emoji: '🥣', color: '#ffd699', effects: { hunger: 12, fun: 16 }, tapSound: 'pop',       tapQuip: 'Sneaked a sneaky spoonful of chocolate-chip cookie dough!' },
  { kind: 'pepperMill',  cat: 'toys',  name: 'Sneezy Pepper',  emoji: '🧂', color: '#9e8a78', effects: { fun: 16 },             tapSound: 'pop',       tapQuip: 'CRACK-CRACK... AH-CHOOO!! Pepper tickled everyone’s nose!' },
  { kind: 'eggTimer',    cat: 'toys',  name: 'Chick Timer',    emoji: '⏱️', color: '#ffd166', effects: { fun: 14 },             tapSound: 'pop',       tapQuip: 'Tick-tick-tick-DING!! Your imaginary soufflé is perfection!' },
  { kind: 'cheeseWheel', cat: 'food',  name: 'Alpine Cheese',  emoji: '🧀', edible: true, color: '#ffd166', effects: { hunger: 26, fun: 12 }, tapSound: 'eat', tapQuip: 'A magnificent wheel of holey Gruyère — smells delightfully pongy!' },
  { kind: 'fonduePot',   cat: 'food',  name: 'Fondue Pot',     emoji: '🫕', edible: true, color: '#ffaa44', effects: { hunger: 30, social: 14 }, tapSound: 'bubble', tapQuip: 'Bloop-bloop! Silky melted Swiss-Austrian cheese — whoever drops their bread does a dance!' },
  { kind: 'waffle',      cat: 'food',  name: 'Brussels Waffle',emoji: '🧇', edible: true, color: '#e6a85c', effects: { hunger: 28, fun: 18 }, tapSound: 'eat', tapQuip: 'Crispy golden Brussels waffle buried under a mountain of whipped cream!' },
  { kind: 'pretzel',     cat: 'food',  name: 'Giant Pretzel',  emoji: '🥨', edible: true, color: '#c98242', effects: { hunger: 24, fun: 14 }, tapSound: 'eat', tapQuip: 'Crunchy warm salted alpine pretzel — bigger than a hat!' },
  { kind: 'jamJar',      cat: 'food',  name: 'Berry Jam Jar',  emoji: '🍯', edible: true, color: '#ff6b8b', effects: { hunger: 18, fun: 14 }, tapSound: 'pop', tapQuip: 'POP! Opened Grandma’s prize-winning strawberry jam!' },
  { kind: 'teacup',      cat: 'food',  name: 'Herbal Tea',     emoji: '🍵', edible: true, soothes: true, color: '#7ce2c3', effects: { energy: 18, hunger: 10 }, tapSound: 'steam', tapQuip: 'Steaming chamomile & mint tea — instantly cures sugary tummy aches!' },

  // Living / Salon / Gallery / Parlour
  { kind: 'chessSet',    cat: 'toys',  name: 'Wizard Chess',   emoji: '♟️', color: '#4e455c', effects: { fun: 24, social: 14 }, tapSound: 'pop',       tapQuip: 'The tiny knight leapt over the queen and yelled "CHECKMATE IN THREE!"' },
  { kind: 'cuckooClock', cat: 'decor', name: 'Cuckoo Clock',   emoji: '🕰️', color: '#b57c4b', effects: { fun: 18 },             tapSound: 'cozyChord', tapQuip: 'BOING! CUCKOO! CUCKOO! A tiny wooden bird popped out wearing a bow tie!' },
  { kind: 'dice',        cat: 'toys',  name: 'Lucky Dice',     emoji: '🎲', color: '#ffffff', effects: { fun: 18, social: 10 }, tapSound: 'pop',       tapQuip: 'Clatter-clatter! Rolled a lucky double six!' },
  { kind: 'newspaper',   cat: 'toys',  name: 'Mokka Daily',    emoji: '📰', color: '#e8e2d8', effects: { fun: 16, social: 8 },  tapSound: 'pop',       tapQuip: 'Headline: "LOCAL CAT ELECTED MAYOR AFTER PROMISING EXTRA NAPS!"' },
  { kind: 'vinylDisc',   cat: 'toys',  name: 'Retro Vinyl',    emoji: '💿', color: '#6ec6ff', effects: { fun: 20 },             tapSound: 'cozyChord', tapQuip: 'Spun a classic hit: "Boogie Woogie Bakery Blues!"' },
  { kind: 'catnip',      cat: 'toys',  name: 'Catnip Mouse',   emoji: '🐭', color: '#7ce2c3', effects: { fun: 26 }, petLoves: true, tapSound: 'pop', tapQuip: 'SQUEAK! Guaranteed to give Mochi Cat the 3am zoomies!' },
  { kind: 'globeMini',   cat: 'decor', name: 'Desk Globe',     emoji: '🌍', color: '#6ec6ff', effects: { fun: 16 },             tapSound: 'pop',       tapQuip: 'Spun the globe — finger landed right on Mokka Archipelago!' },

  // Trinity College Cambridge & Academic Curiosities
  { kind: 'prism',       cat: 'toys',  name: 'Newton Prism',   emoji: '🔺', color: '#7ce5ff', effects: { fun: 24 },             tapSound: 'sparkle',   tapQuip: 'WHOA! Split a sunbeam into a dazzling seven-colour Cambridge rainbow!' },
  { kind: 'enigmaRotor', cat: 'toys',  name: 'Enigma Rotor',   emoji: '⚙️', color: '#d4a352', effects: { fun: 24 },             tapSound: 'switch',    tapQuip: 'Click-clack-whirrr! Decoded secret message: "TEA AT FOUR IN GREAT COURT!"' },
  { kind: 'quill',       cat: 'toys',  name: 'Goose Quill',    emoji: '🪶', color: '#fff5e6', effects: { fun: 16 },             tapSound: 'pop',       tapQuip: 'Scratch-scratch! Wrote a brilliant theorem (and a tiny doodle of a duck).' },
  { kind: 'mortarboard', cat: 'toys',  name: 'Scholar Cap',    emoji: '🎓', color: '#38324a', effects: { fun: 20, social: 10 }, tapSound: 'pop',       tapQuip: 'Hooray! Tossed the Trinity mortarboard high in the air!' },
  { kind: 'scroll',      cat: 'toys',  name: 'Principia',      emoji: '📜', color: '#f2dfb8', effects: { fun: 20 },             tapSound: 'sparkle',   tapQuip: 'Unrolled Newton’s Principia — Law #4: "Dropped croissants always land butter-side down."' },
  { kind: 'abacus',      cat: 'toys',  name: 'Brass Abacus',   emoji: '🧮', color: '#d99a5b', effects: { fun: 18 },             tapSound: 'pop',       tapQuip: 'Clack-clack-clack! Calculated that 12 cupcakes is definitely not enough!' },
  { kind: 'owl',         cat: 'toys',  name: 'College Owl',    emoji: '🦉', color: '#a87d56', effects: { fun: 22, social: 12 }, tapSound: 'cozyChord', tapQuip: 'HOOT-HOOT! The scholarly owl adjusted its tiny spectacles!' },
  { kind: 'magnifier',   cat: 'toys',  name: 'Magnifier',      emoji: '🔍', color: '#bfefff', effects: { fun: 18 },             tapSound: 'pop',       tapQuip: 'Inspecting crumbs at 10x zoom: "Elementary, my dear Mokka!"' },

  // Louvre, Petit Trianon & Royal Palace Curiosities
  { kind: 'beret',       cat: 'toys',  name: 'Paris Beret',    emoji: '🎨', color: '#d6455d', effects: { fun: 18, social: 10 }, tapSound: 'pop',       tapQuip: 'Oh là là! Instant Left-Bank art critic energy!' },
  { kind: 'marbleBust',  cat: 'decor', name: 'Cheeky Bust',    emoji: '🗿', color: '#ece6dc', effects: { fun: 20 },             tapSound: 'pop',       tapQuip: 'Did that classical marble statue just WINK at you?!' },
  { kind: 'handFan',     cat: 'toys',  name: 'Silk Fan',       emoji: '🪭', color: '#ff9ec4', effects: { fun: 18, energy: 8 },  tapSound: 'pop',       tapQuip: 'Flutter-flutter! Marie Antoinette approves this gentle breeze!' },
  { kind: 'poodleToy',   cat: 'toys',  name: 'Royal Poodle',   emoji: '🐩', color: '#fff5fa', effects: { fun: 22, social: 14 }, tapSound: 'pop',       tapQuip: 'Yip-yip! The pampered Versailles poodle struck a dramatic pose!' },
  { kind: 'corgiPlush',  cat: 'toys',  name: 'Palace Corgi',   emoji: '🐕', color: '#e8a258', effects: { fun: 24, social: 16 }, tapSound: 'pop',       tapQuip: 'ARF! The Royal Corgi demanded immediate belly rubs and biscuits!' },
  { kind: 'trumpet',     cat: 'toys',  name: 'Fanfare Horn',   emoji: '🎺', color: '#ffd166', effects: { fun: 24, social: 12 }, tapSound: 'cozyChord', tapQuip: 'TA-DAAAAA!! Royal fanfare announced the arrival of snacks!' },
  { kind: 'waxSeal',     cat: 'toys',  name: 'Royal Decree',   emoji: '✉️', color: '#d64545', effects: { fun: 18 },             tapSound: 'pop',       tapQuip: 'Stamped in crimson wax: "By Royal Decree, bedtime is postponed by 20 minutes!"' },
  { kind: 'jewelBox',    cat: 'decor', name: 'Crown Jewels',   emoji: '💍', color: '#7ce5ff', effects: { fun: 24 },             tapSound: 'sparkle',   tapQuip: 'BLING! Dazzling emeralds and sapphires glittered across the ceiling!' },
  { kind: 'roseBloom',   cat: 'decor', name: 'Versailles Rose',emoji: '🌹', color: '#ff5e84', effects: { fun: 16, social: 12 }, tapSound: 'sparkle',   tapQuip: 'A velvety pink garden rose in full Versailles bloom!' },

  // Botanical Garden & Little Shop of Horrors Curiosities
  { kind: 'wateringCan', cat: 'toys',  name: 'Watering Can',   emoji: '🚿', isTool: true, color: '#6ec6ff', effects: { fun: 18 },             tapSound: 'splash',    tapQuip: 'Splish-sprinkle! Give to a friend or drag onto any tree or plant to burst giant blossoms!' },
  { kind: 'butterfly',   cat: 'toys',  name: 'Morpho Wing',    emoji: '🦋', color: '#6ec6ff', effects: { fun: 22 },             tapSound: 'sparkle',   tapQuip: 'Flutter-flutter! A shimmering blue Morpho butterfly landed on your nose!' },
  { kind: 'seedPacket',  cat: 'toys',  name: 'Mystery Seeds',  emoji: '🌱', color: '#58c97a', effects: { fun: 20 },             tapSound: 'pop',       tapQuip: 'Rattle-rattle! Label warns: "Do NOT feed after midnight!"' },
  { kind: 'gardenGnome', cat: 'decor', name: 'Cheeky Gnome',   emoji: '🧙', color: '#e55d5d', effects: { fun: 20 },             tapSound: 'pop',       tapQuip: 'The terracotta garden gnome insists he is the Head Botanist!' },
  { kind: 'honeyBee',    cat: 'toys',  name: 'Bumblebee',      emoji: '🐝', color: '#ffd166', effects: { fun: 18 },             tapSound: 'pop',       tapQuip: 'Bzzzz! A chubby bumblebee did a tiny figure-eight waggle dance!' },
  { kind: 'shears',      cat: 'toys',  name: 'Brass Shears',   emoji: '✂️', isTool: true, color: '#d4a352', effects: { fun: 18 },             tapSound: 'switch',    tapQuip: 'SNIP-SNIP! Give to a friend or drag onto any tree to sculpt topiary art — or give a silly haircut!' },
  { kind: 'microphone',  cat: 'toys',  name: 'Doo-Wop Mic',    emoji: '🎤', color: '#c9b6ff', effects: { fun: 26, social: 14 }, tapSound: 'cozyChord', tapQuip: 'Testing 1-2-3! "Sudden-ly Sey-mour...♪"' },
  { kind: 'sunglasses',  cat: 'toys',  name: 'Cool Shades',    emoji: '🕶️', color: '#3b3346', effects: { fun: 18, social: 10 }, tapSound: 'pop',       tapQuip: 'Instant VIP superstar shades — too cool for Skid Row!' },

  // Dracula, Panopticon, Church, Ski Chalet, Lighthouse, School, Hospital & Theme Park Curiosities
  { kind: 'garlic',      cat: 'toys',  name: 'Garlic Braid',   emoji: '🧄', color: '#fff5e4', effects: { fun: 22 },             tapSound: 'pop',       tapQuip: 'WHOA! Count Dracula dramatically sneezed from three floors away!' },
  { kind: 'batToy',      cat: 'toys',  name: 'Giggling Bat',   emoji: '🦇', color: '#6b4f94', effects: { fun: 22 },             tapSound: 'pop',       tapQuip: 'Flap-flap! A tiny velvet fruit-bat hung upside down and giggled!' },
  { kind: 'broomstick',  cat: 'toys',  name: 'Hover Broom',    emoji: '🧹', isTool: true, color: '#c48f5a', effects: { fun: 26 },             tapSound: 'sparkle',   tapQuip: 'WHOOSH! Give to any friend and watch them fly hovering around the room!' },
  { kind: 'handBell',    cat: 'toys',  name: 'Choir Bell',     emoji: '🔔', color: '#ffd166', effects: { fun: 18, social: 10 }, tapSound: 'cozyChord', tapQuip: 'DING-DONG! A crystal-clear village bell chime echoed through the rafters!' },
  { kind: 'peaceDove',   cat: 'toys',  name: 'Village Dove',   emoji: '🕊️', color: '#ffffff', effects: { fun: 20, energy: 10 }, tapSound: 'sparkle',   tapQuip: 'Coo-coo! A snow-white dove fluttered a gentle circle!' },
  { kind: 'marmalade',   cat: 'food',  name: 'Marmalade Jar',  emoji: '🍊', edible: true, color: '#ff9442', effects: { hunger: 26, fun: 20 }, tapSound: 'pop', tapQuip: 'Paddington’s emergency marmalade — always keep a jar under your hat!' },
  { kind: 'digSpoon',    cat: 'toys',  name: 'Escape Spoon',   emoji: '🥄', color: '#cbd5e0', effects: { fun: 22 },             tapSound: 'pop',       tapQuip: 'Suspiciously shiny digging spoon... only 47 years left to tunnel out!' },
  { kind: 'whistle',     cat: 'toys',  name: 'Warden Whistle', emoji: '📯', color: '#ffd166', effects: { fun: 20 },             tapSound: 'pop',       tapQuip: 'TWEEEEET! "Everybody line up for toast and marmalade!"' },
  { kind: 'escapeMap',   cat: 'toys',  name: 'Silly Escape Map',emoji:'🗺️', color: '#f2dfb8', effects: { fun: 22 },             tapSound: 'pop',       tapQuip: 'Step 1: Bake cake. Step 2: Eat cake. Step 3: Forget to escape!' },
  { kind: 'cowbell',     cat: 'toys',  name: 'Alpine Cowbell', emoji: '🔔', color: '#e6b84c', effects: { fun: 24 },             tapSound: 'cozyChord', tapQuip: 'KLONG-KLONG! Instant Austrian Tyrolean mountain cheer!' },
  { kind: 'skiGoggles',  cat: 'toys',  name: 'Ski Goggles',    emoji: '🥽', color: '#6ec6ff', effects: { fun: 18 },             tapSound: 'pop',       tapQuip: 'Ready for the St. Anton black-diamond ski run!' },
  { kind: 'snowball',    cat: 'toys',  name: 'Snowball',       emoji: '❄️', color: '#d6f2ff', effects: { fun: 24 },             tapSound: 'splash',    tapQuip: 'SPLAT! Playful snowball puff — duck!' },
  { kind: 'sled',        cat: 'toys',  name: 'Wooden Sled',    emoji: '🛷', color: '#c47a4c', effects: { fun: 26 },             tapSound: 'pop',       tapQuip: 'WHEEE! Fast enough to beat the St. Anton ski lift!' },
  { kind: 'foghorn',     cat: 'toys',  name: 'Brass Foghorn',  emoji: '📯', color: '#e0ad42', effects: { fun: 24 },             tapSound: 'cozyChord', tapQuip: 'BRRRAAAAAP!! Every seagull within three miles jumped!' },
  { kind: 'compass',     cat: 'toys',  name: 'Ship Compass',   emoji: '🧭', color: '#d4a352', effects: { fun: 18 },             tapSound: 'pop',       tapQuip: 'The brass needle spun wildly and pointed straight toward the Sweet Shop!' },
  { kind: 'lifebuoy',    cat: 'decor', name: 'Red Lifebuoy',   emoji: '🛟', color: '#ff6b6b', effects: { fun: 16 },             tapSound: 'splash',    tapQuip: 'Bouncy red-and-white harbour ring — "Ahoy there!"' },
  { kind: 'conch',       cat: 'toys',  name: 'Conch Shell',    emoji: '🐚', color: '#ffd6c4', effects: { fun: 20, energy: 10 }, tapSound: 'cozyChord', tapQuip: 'Held the shell to your ear — you can hear ocean waves and a singing whale!' },
  { kind: 'crab',        cat: 'toys',  name: 'Pinchy Crab',    emoji: '🦀', color: '#ff6b57', effects: { fun: 22 },             tapSound: 'pop',       tapQuip: 'Snip-snap! A cheerful red harbour crab scuttled sideways!' },
  { kind: 'msgBottle',   cat: 'toys',  name: 'Sea Message',    emoji: '🍾', color: '#80e8cd', effects: { fun: 24 },             tapSound: 'pop',       tapQuip: 'Pulled the cork: "Send more Brussels waffles! — Captain Mochi"' },
  { kind: 'backpack',    cat: 'toys',  name: 'School Satchel', emoji: '🎒', color: '#ff7eb6', effects: { fun: 16 },             tapSound: 'pop',       tapQuip: 'Packed with glitter pens, a squished banana, and three mystery stickers!' },
  { kind: 'bentoBox',    cat: 'food',  name: 'Bento Lunch',    emoji: '🍱', edible: true, color: '#ff9a76', effects: { hunger: 32, fun: 14 }, tapSound: 'eat', tapQuip: 'Adorable cat-shaped rice balls and crispy veggies!' },
  { kind: 'ruler',       cat: 'toys',  name: 'Boing Ruler',    emoji: '📏', color: '#ffd166', effects: { fun: 18 },             tapSound: 'pop',       tapQuip: 'TWANG-BOINGGG! Twanged the wooden ruler on the desk edge!' },
  { kind: 'bandage',     cat: 'toys',  name: 'Rainbow Plaster',emoji: '🩹', color: '#ff9ec4', effects: { hygiene: 12, energy: 12},tapSound: 'sparkle',   tapQuip: 'Sticker plaster with tiny stars — heals any bump 200% faster!' },
  { kind: 'thermometer', cat: 'toys',  name: 'Tickle Thermo',  emoji: '🌡️', color: '#ff6b6b', effects: { fun: 16 },             tapSound: 'pop',       tapQuip: 'Diagnosis: 100% giggle fever — prescription: extra ice cream!' },
  { kind: 'icePack',     cat: 'toys',  name: 'Cool Ice Pack',  emoji: '🧊', color: '#89d4ff', effects: { energy: 14 },          tapSound: 'splash',    tapQuip: 'Brrr! Refreshingly frosty blue gel pack!' },
  { kind: 'popcorn',     cat: 'food',  name: 'Caramel Corn',   emoji: '🍿', edible: true, color: '#ffd166', effects: { hunger: 20, fun: 22 }, tapSound: 'eat', tapQuip: 'POP-POP-POP! Warm butter-caramel fairground popcorn!' },
  { kind: 'confettiPop', cat: 'toys',  name: 'Confetti Pop',   emoji: '🎉', color: '#ff7eb6', effects: { fun: 28, social: 14 }, tapSound: 'sparkle',   tapQuip: 'BANG!! Showered the entire room in rainbow party confetti!' },
  { kind: 'unicornPlush',cat: 'toys',  name: 'Prize Unicorn',  emoji: '🦄', color: '#e2c4ff', effects: { fun: 26, social: 10 }, tapSound: 'sparkle',   tapQuip: 'Won at the claw machine on the VERY first try (totally not the 9th)!' },
  { kind: 'balloonToy',  cat: 'toys',  name: 'Helium Balloon', emoji: '🎈', color: '#ff6b8b', effects: { fun: 22 },             tapSound: 'pop',       tapQuip: 'Boing! Bobbing happily — squeak-squeak!' },
  { kind: 'ticket',      cat: 'toys',  name: 'VIP Ride Pass',  emoji: '🎟️', color: '#ffd166', effects: { fun: 20 },             tapSound: 'sparkle',   tapQuip: 'Golden Skip-the-Queue pass for the Vienna Riesenrad & Rollercoaster!' },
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
  if (layout === 'tower') {
    return Math.max(724, Math.min(1316, x));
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
