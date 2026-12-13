// Venue Registry for Mokka Island:
// 5 distinct playable worlds sharing the 2.5D multi-floor architecture:
// 1. 'villa'    — Family Villa & Mokka Café (Margot's House, Manon's Villa)
// 2. 'school'   — Mokka Academy (Classroom, Science Lab, Cafeteria, Music Studio, Playground)
// 3. 'hospital' — Sunny Hospital (X-Ray Clinic, Recovery Ward, Nursery, Pharmacy, Ambulance Bay)
// 4. 'park'     — Mokka Theme Park (Claw Arcade, Sweet Shop, Ferris Wheel, Carousel, Fireworks)
// 5. 'haunted'  — Cosy Haunted Mansion (Potion Library, Organ Ballroom, Witch Attic, Pumpkin Yard)

import {
  FLOOR_1_TOP, FLOOR_1_Y, FLOOR_0_TOP, FLOOR_0_Y, FLOOR_B_TOP, FLOOR_B_Y,
  VILLA_LEFT, VILLA_RIGHT, GARDEN_RIGHT, CAFE_LEFT, CAFE_RIGHT,
  STATIONS as VILLA_STATIONS, ROOMS as VILLA_ROOMS
} from './world.js?v=32';

export const VENUE_TYPES = [
  { id: 'villa',         name: 'Family Villa',      emoji: '🏡', defaultRoof: 'coral',    desc: 'Storybook Villa, Garden & Mokka Café' },
  { id: 'palladian',     name: 'Palladian Villa',   emoji: '🏛️', defaultRoof: 'coral',    desc: 'Venetian Villa Rotonda, Frescoed Salon & Pool' },
  { id: 'hundertwasser', name: 'Hundertwasser',     emoji: '🌈', defaultRoof: 'gold',     desc: 'Vienna Mosaic House, Onion Domes & Pool' },
  { id: 'bauhaus',       name: 'Bauhaus Villa',     emoji: '🟦', defaultRoof: 'sky',      desc: 'Le Corbusier Villa Savoye, Ribbon Windows & Pool' },
  { id: 'palace',        name: 'Royal Palace',      emoji: '👑', defaultRoof: 'gold',     desc: 'Buckingham Throne Room, State Banquet & Pool' },
  { id: 'botanique',     name: 'Le Botanique',      emoji: '🌿', defaultRoof: 'mint',     desc: 'Brussels 1829 Conservatory, Victoria Lily & Orangerie' },
  { id: 'dracula',       name: 'Dracula Castle',    emoji: '🧛', defaultRoof: 'lavender', desc: 'Hilltop Gothic Fortress, Crypt Skeletons & Ghosts' },
  { id: 'church',        name: 'Village Church',    emoji: '⛪', defaultRoof: 'coral',    desc: 'Stained-Glass Rose Window, Organ & Bell Steeple' },
  { id: 'panopticon',    name: 'Panopticon',        emoji: '🔭', defaultRoof: 'coral',    desc: 'Bentham Circular Watchtower & Comedy Escape Cells' },
  { id: 'loft',          name: 'Holiday Loft',      emoji: '🎄', defaultRoof: 'lavender', desc: 'Open Great Room, Fireplace, Tree & Glass Spa' },
  { id: 'school',        name: 'Mokka Academy',     emoji: '🏫', defaultRoof: 'gold',     desc: 'Classroom, Science Lab, Music & Playground' },
  { id: 'hospital',      name: 'Sunny Hospital',    emoji: '🏥', defaultRoof: 'sky',      desc: 'X-Ray Clinic, Ward, Nursery & Ambulance' },
  { id: 'park',          name: 'Theme Park',        emoji: '🎡', defaultRoof: 'berry',    desc: 'Vienna Riesenrad, Giant Looping Coaster & Carousel' },
  { id: 'haunted',       name: 'Haunted Mansion',   emoji: '👻', defaultRoof: 'lavender', desc: '3-Storey Crypt, Skeletons, Ghosts & Magic Cauldron' },
];

export const VENUE_META_BY_ID = Object.fromEntries(VENUE_TYPES.map(v => [v.id, v]));

function makeRooms(spec) {
  return [
    { id: 'r_up_l',   name: spec.upL.name,   building: 'villa',   floor: 1, x1: VILLA_LEFT,  x2: 536,          y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: spec.upL.wall,   stripe: spec.upL.stripe,   floorColor: spec.upL.floor,   artStyle: spec.upL.art },
    { id: 'stairs1',  name: 'Landing',       building: 'villa',   floor: 1, x1: 536,         x2: 642,          y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff8ea',       stripe: '#f5e7ce',         floorColor: '#d9ae7e' },
    { id: 'r_up_r',   name: spec.upR.name,   building: 'villa',   floor: 1, x1: 642,         x2: VILLA_RIGHT,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: spec.upR.wall,   stripe: spec.upR.stripe,   floorColor: spec.upR.floor,   artStyle: spec.upR.art },
    { id: 'r_dn_l',   name: spec.dnL.name,   building: 'villa',   floor: 0, x1: VILLA_LEFT,  x2: 536,          y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: spec.dnL.wall, stripe: spec.dnL.stripe,  floorColor: spec.dnL.floor,   artStyle: spec.dnL.art },
    { id: 'stairs0',  name: 'Hallway',       building: 'villa',   floor: 0, x1: 536,         x2: 642,          y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff8ea',     stripe: '#f5e7ce',         floorColor: '#d9ae7e' },
    { id: 'r_dn_r',   name: spec.dnR.name,   building: 'villa',   floor: 0, x1: 642,         x2: VILLA_RIGHT,  y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: spec.dnR.wall, stripe: spec.dnR.stripe,  floorColor: spec.dnR.floor,   artStyle: spec.dnR.art },
    { id: 'yard',     name: spec.yard.name,  building: 'outdoor', floor: 0, x1: VILLA_RIGHT, x2: GARDEN_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null,          stripe: null,              floorColor: spec.yard.floor },
    { id: 'terrace',  name: spec.terr.name,  building: 'cafe',    floor: 1, x1: CAFE_LEFT,   x2: CAFE_RIGHT,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP,    wall: null,          stripe: null,              floorColor: '#d7a87e' },
    { id: 'wing',     name: spec.wing.name,  building: 'cafe',    floor: 0, x1: CAFE_LEFT,   x2: CAFE_RIGHT,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: spec.wing.wall,stripe: spec.wing.stripe,  floorColor: spec.wing.floor,  artStyle: spec.wing.art },
  ];
}

export function getVenueConfig(venueType = 'villa') {
  if (venueType === 'school') {
    return {
      id: 'school',
      signText: '🏫  MOKKA ACADEMY  🔔',
      wingSign: '🏀  PLAY CLUB  🎨',
      rooms: makeRooms({
        upL:  { name: 'Classroom',   wall: '#fff8e2', stripe: '#f7ecc8', floor: '#deb98a', art: 'classroom' },
        upR:  { name: 'Science Lab', wall: '#e8f7ff', stripe: '#d4eeff', floor: '#c8dce6', art: 'science' },
        dnL:  { name: 'Cafeteria',   wall: '#fff0e6', stripe: '#ffe0cc', floor: '#edd3b4', art: 'cafeteria' },
        dnR:  { name: 'Music Room',  wall: '#f5edff', stripe: '#e7d9ff', floor: '#dfb88b', art: 'music' },
        yard: { name: 'Playground',  floor: '#86d27a' },
        terr: { name: 'Art Roof',    floor: '#d7a87e' },
        wing: { name: 'Library Pod', wall: '#eef9f0', stripe: '#daf2df', floor: '#d6a97c', art: 'library' },
      }),
      stations: [
        { id: 'chalkboard', name: 'Chalkboard', emoji: '📐', room: 'r_up_l', floor: 1, x: 245, y: FLOOR_1_Y, w: 150, h: 120, capacity: 1, tappable: true, action: 'teach', verb: 'solving puzzles on the chalkboard', effects: { fun: 20, social: 14 }, duration: 6, stars: 5 },
        { id: 'schoolDesk', name: 'Study Desks', emoji: '✏️', room: 'r_up_l', floor: 1, x: 418, y: FLOOR_1_Y, w: 120, h: 78, capacity: 2, action: 'study', verb: 'writing stories at the desk', effects: { fun: 16, social: 10 }, duration: 6, stars: 4 },
        { id: 'schoolBell', name: 'Brass Bell', emoji: '🔔', room: 'r_up_l', floor: 1, x: 118, y: FLOOR_1_Y, w: 48, h: 100, capacity: 0, tappable: true },
        { id: 'chemLab',    name: 'Potion Beakers', emoji: '🧪', room: 'r_up_r', floor: 1, x: 750, y: FLOOR_1_Y, w: 132, h: 112, capacity: 1, tappable: true, action: 'experiment', verb: 'mixing fizzing rainbow science', effects: { fun: 32, hygiene: -4 }, duration: 6.5, stars: 6 },
        { id: 'globe',      name: 'World Globe', emoji: '🌍', room: 'r_up_r', floor: 1, x: 866, y: FLOOR_1_Y, w: 68, h: 100, capacity: 1, tappable: true, action: 'explore', verb: 'spinning the world globe', effects: { fun: 20 }, duration: 5, stars: 3 },
        { id: 'computer',   name: 'Coding PC', emoji: '🖥️', room: 'r_up_r', floor: 1, x: 988, y: FLOOR_1_Y, w: 110, h: 112, capacity: 1, tappable: true, stateKey: 'pcOn', action: 'gaming', verb: 'coding & playing games at school', effects: { fun: 34, social: 10 }, duration: 6.5, stars: 5 },
        { id: 'lockers',    name: 'Rainbow Lockers', emoji: '🎒', room: 'r_dn_l', floor: 0, x: 158, y: FLOOR_0_Y, w: 120, h: 154, capacity: 1, tappable: true, action: 'locker', verb: 'picking a backpack from the locker', effects: { fun: 14 }, duration: 4.5 },
        { id: 'lunchBar',   name: 'Lunch Counter', emoji: '🍱', room: 'r_dn_l', floor: 0, x: 356, y: FLOOR_0_Y, w: 154, h: 98, capacity: 2, tappable: true, action: 'eat', verb: 'eating lunch with friends', effects: { hunger: 36, social: 16 }, duration: 6, stars: 3 },
        { id: 'piano',      name: 'Grand Piano', emoji: '🎹', room: 'r_dn_r', floor: 0, x: 760, y: FLOOR_0_Y, w: 136, h: 106, capacity: 1, tappable: true, action: 'music', verb: 'playing a joyful melody', effects: { fun: 32, social: 14 }, duration: 6.5, stars: 5 },
        { id: 'stageMic',   name: 'Karaoke Stage', emoji: '🎤', room: 'r_dn_r', floor: 0, x: 954, y: FLOOR_0_Y, w: 120, h: 118, capacity: 2, tappable: true, action: 'dance', verb: 'singing on the music stage', effects: { fun: 30, social: 18 }, duration: 6.5, stars: 4 },
        { id: 'hoop',       name: 'Basketball Hoop', emoji: '🏀', room: 'yard', floor: 0, x: 1220, y: FLOOR_0_Y, w: 96, h: 160, capacity: 1, tappable: true, action: 'sports', verb: 'shooting three-pointers', effects: { fun: 34, energy: -8 }, duration: 6, stars: 5 },
        { id: 'swing',      name: 'Yard Swing', emoji: '🌿', room: 'yard', floor: 0, x: 1340, y: FLOOR_0_Y, w: 94, h: 164, capacity: 1, action: 'swing', verb: 'swinging at recess', effects: { fun: 30 }, duration: 6, seatOffset: { x: 0, y: -26 } },
        { id: 'bookNook',   name: 'Reading Nook', emoji: '📚', room: 'wing', floor: 0, x: 1560, y: FLOOR_0_Y, w: 144, h: 118, capacity: 2, tappable: true, action: 'read', verb: 'reading comics in the library', effects: { fun: 22, energy: 12 }, duration: 7, stars: 3 },
        { id: 'bistro',     name: 'Snack Table', emoji: '🧃', room: 'wing', floor: 0, x: 1742, y: FLOOR_0_Y, w: 120, h: 78, capacity: 2, action: 'eat', verb: 'sharing juice boxes', effects: { hunger: 26, social: 16 }, duration: 6 },
        { id: 'telescope',  name: 'Astro Scope', emoji: '🔭', room: 'terrace', floor: 1, x: 1520, y: FLOOR_1_Y, w: 84, h: 126, capacity: 1, tappable: true, action: 'stargaze', verb: 'studying planets on the roof', effects: { fun: 28 }, duration: 6.5, stars: 6 },
        { id: 'lounger',    name: 'Beanbag Roof', emoji: '⛱️', room: 'terrace', floor: 1, x: 1690, y: FLOOR_1_Y, w: 156, h: 110, capacity: 2, action: 'sunbathe', verb: 'relaxing on the school roof', effects: { energy: 20, fun: 16 }, duration: 6.5, petFriendly: true },
      ],
      defaultProps: [
        ['apple', 340, FLOOR_0_Y - 56, 0], ['boba', 392, FLOOR_0_Y - 56, 0],
        ['ukulele', 840, FLOOR_0_Y - 12, 0], ['potion', 760, FLOOR_1_Y - 62, 1],
        ['teddy', 1550, FLOOR_0_Y - 14, 0], ['yarn', 980, FLOOR_0_Y - 10, 0],
      ],
    };
  }

  if (venueType === 'hospital') {
    return {
      id: 'hospital',
      signText: '🏥  SUNNY HOSPITAL  ❤️',
      wingSign: '💊  PHARMACY & HELIPAD  🚁',
      rooms: makeRooms({
        upL:  { name: 'X-Ray Clinic',  wall: '#eaf8ff', stripe: '#d6f0ff', floor: '#d6e9f0', art: 'clinic' },
        upR:  { name: 'Recovery Ward', wall: '#eefbf6', stripe: '#d8f5ea', floor: '#dcebe4', art: 'ward' },
        dnL:  { name: 'Reception',     wall: '#fff6ee', stripe: '#ffe8d6', floor: '#ebdecb', art: 'reception' },
        dnR:  { name: 'Baby Nursery',  wall: '#fff0f7', stripe: '#ffe0ef', floor: '#edd9cc', art: 'nursery' },
        yard: { name: 'Ambulance Bay', floor: '#a5b5c2' },
        terr: { name: 'Sky Helipad',   floor: '#9cb0c2' },
        wing: { name: 'Juice Pharmacy',wall: '#f0fbf4', stripe: '#dcf5e6', floor: '#d9e8dc', art: 'pharmacy' },
      }),
      stations: [
        { id: 'xray',      name: 'X-Ray Lightbox', emoji: '🩻', room: 'r_up_l', floor: 1, x: 206, y: FLOOR_1_Y, w: 130, h: 132, capacity: 1, tappable: true, action: 'checkup', verb: 'checking a glowing X-ray', effects: { fun: 24, hygiene: 12 }, duration: 6, stars: 6 },
        { id: 'examBed',   name: 'Check-Up Bed', emoji: '🩺', room: 'r_up_l', floor: 1, x: 392, y: FLOOR_1_Y, w: 148, h: 86, capacity: 1, action: 'heal', verb: 'getting a friendly check-up', effects: { energy: 24, hygiene: 18 }, duration: 6.5, stars: 4 },
        { id: 'heartMon',  name: 'Heart Monitor', emoji: '💓', room: 'r_up_r', floor: 1, x: 726, y: FLOOR_1_Y, w: 72, h: 112, capacity: 0, tappable: true },
        { id: 'bed',       name: 'Cosy Ward Bed', emoji: '🛏️', room: 'r_up_r', floor: 1, x: 862, y: FLOOR_1_Y, w: 176, h: 86, capacity: 1, action: 'sleep', verb: 'resting under the soft blanket', effects: { energy: 34, hygiene: 8 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'bath',      name: 'Spa Wash Tub', emoji: '🫧', room: 'r_up_r', floor: 1, x: 1018, y: FLOOR_1_Y, w: 120, h: 78, capacity: 1, tappable: true, action: 'bath', verb: 'freshening up in warm bubbles', effects: { hygiene: 38, fun: 12 }, duration: 6.5 },
        { id: 'fridge',    name: 'Snack Fridge', emoji: '🍓', room: 'r_dn_l', floor: 0, x: 144, y: FLOOR_0_Y, w: 92, h: 162, capacity: 1, tappable: true, action: 'snack', verb: 'grabbing healthy snacks', effects: { hunger: 32 }, duration: 5 },
        { id: 'reception', name: 'Front Desk', emoji: '📋', room: 'r_dn_l', floor: 0, x: 334, y: FLOOR_0_Y, w: 154, h: 98, capacity: 1, tappable: true, action: 'help', verb: 'welcoming patients at reception', effects: { social: 26, fun: 16 }, duration: 6, stars: 5 },
        { id: 'crib',      name: 'Baby Crib', emoji: '🍼', room: 'r_dn_r', floor: 0, x: 760, y: FLOOR_0_Y, w: 146, h: 96, capacity: 1, tappable: true, action: 'nursery', verb: 'rocking the cosy baby crib', effects: { social: 24, fun: 20 }, duration: 6.5, stars: 5 },
        { id: 'sofa',      name: 'Waiting Sofa', emoji: '🛋️', room: 'r_dn_r', floor: 0, x: 962, y: FLOOR_0_Y, w: 156, h: 86, capacity: 2, action: 'lounge', verb: 'relaxing in the nursery lounge', effects: { energy: 18, social: 14 }, duration: 6.5, petFriendly: true },
        { id: 'ambulance', name: 'Rescue Van', emoji: '🚑', room: 'yard', floor: 0, x: 1246, y: FLOOR_0_Y, w: 174, h: 112, capacity: 1, tappable: true, action: 'rescue', verb: 'flashing the ambulance lights', effects: { fun: 32 }, duration: 6, stars: 5 },
        { id: 'espresso',  name: 'Vitamin Bar', emoji: '🧃', room: 'wing', floor: 0, x: 1510, y: FLOOR_0_Y, w: 120, h: 114, capacity: 1, tappable: true, action: 'barista', verb: 'blending rainbow smoothies', effects: { hunger: 26, energy: 22 }, duration: 5.5, stars: 5 },
        { id: 'bistro',    name: 'Clinic Café', emoji: '☕', room: 'wing', floor: 0, x: 1720, y: FLOOR_0_Y, w: 124, h: 80, capacity: 2, action: 'cafeChat', verb: 'sipping tea with Dr Mokka', effects: { hunger: 22, social: 22 }, duration: 6.5 },
        { id: 'helipad',   name: 'Rescue Copter', emoji: '🚁', room: 'terrace', floor: 1, x: 1620, y: FLOOR_1_Y, w: 180, h: 118, capacity: 1, tappable: true, action: 'fly', verb: 'spinning the rescue helicopter', effects: { fun: 36 }, duration: 6, stars: 6 },
      ],
      defaultProps: [
        ['strawberry', 1520, FLOOR_0_Y - 62, 0], ['latte', 1710, FLOOR_0_Y - 48, 0],
        ['teddy', 760, FLOOR_0_Y - 46, 0], ['flower', 850, FLOOR_1_Y - 38, 1],
        ['medicine', 330, FLOOR_0_Y - 60, 0],
      ],
    };
  }

  if (venueType === 'lighthouse') {
    // HISTORIC EDDYSTONE LIGHTHOUSE — TRUE TAPERED VERTICAL TOWER surrounded by rocky Atlantic sea on BOTH sides!
    const TL = 640, TR = 1400; // Tapered circular tower footprint (narrower upstairs: 700..1340)
    return {
      id: 'lighthouse',
      layout: 'tower',
      loftRight: TR,
      towerLeft: TL,
      towerRight: TR,
      signText: '🗼  EDDYSTONE HISTORIC LIGHTHOUSE  ⚓',
      wingSign: '',
      rooms: [
        { id: 'lh_sea_l', name: 'Atlantic Reef',  building: 'outdoor',floor: 0, x1: 60,   x2: TL,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#48a8c4' },
        { id: 'lh_lant',  name: 'Lantern & Watch',building: 'villa',  floor: 1, x1: 700,  x2: 1030, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP,    wall: '#eef6fa', stripe: '#dcecf5', floorColor: '#cfa678', artStyle: 'lighthouse_lantern' },
        { id: 'lh_bunk',  name: "Keeper's Bunk",  building: 'villa',  floor: 1, x1: 1030, x2: 1340, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP,    wall: '#f4f0e8', stripe: '#e8e0d2', floorColor: '#d1a778', artStyle: 'lighthouse' },
        { id: 'lh_gal',   name: 'Tower Galley',   building: 'villa',  floor: 0, x1: TL,   x2: 1040, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#f2eee6', stripe: '#e6dfd2', floorColor: '#cfa374', artStyle: 'lighthouse' },
        { id: 'lh_chart', name: 'Chart & Bunk',   building: 'villa',  floor: 0, x1: 1040, x2: TR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#f4f0e8', stripe: '#e8e0d2', floorColor: '#d1a778', artStyle: 'lighthouse' },
        { id: 'lh_jetty', name: 'Supply Jetty',   building: 'outdoor',floor: 0, x1: TR,   x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#48a8c4' },
      ],
      stations: [
        // Upstairs Tower: First-Order Brass Fresnel Beacon, Spyglass, Watch Log, Curved Keeper's Bunk
        { id: 'fresnelLens', name: 'Fresnel Beacon', emoji: '🗼', room: 'lh_lant',  floor: 1, x: 786,  y: FLOOR_1_Y, w: 122, h: 186, capacity: 1, tappable: true, action: 'explore', verb: 'winding the clockwork First-Order Fresnel Lens!', effects: { fun: 38, social: 14 }, duration: 6.5, stars: 7 },
        { id: 'telescope',   name: 'Sea Spyglass',   emoji: '🔭', room: 'lh_lant',  floor: 1, x: 920,  y: FLOOR_1_Y, w: 78,  h: 126, capacity: 1, tappable: true, action: 'stargaze', verb: 'spotting tall ships & whales on the horizon', effects: { fun: 32 }, duration: 6, stars: 5 },
        { id: 'radio',       name: 'Shipping Radio', emoji: '📻', room: 'lh_lant',  floor: 1, x: 996,  y: FLOOR_1_Y, w: 66,  h: 96,  capacity: 1, tappable: true, stateKey: 'radioOn', action: 'music', verb: 'listening to the BBC Shipping Forecast!', effects: { fun: 28, energy: 10 }, duration: 6 },
        { id: 'bed',         name: 'Curved Bunk',    emoji: '🛏️', room: 'lh_bunk',  floor: 1, x: 1138, y: FLOOR_1_Y, w: 148, h: 118, capacity: 1, action: 'sleep', verb: 'sleeping to the rhythm of ocean waves', effects: { energy: 40 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',    name: 'Oilskin Locker', emoji: '🧥', room: 'lh_bunk',  floor: 1, x: 1280, y: FLOOR_1_Y, w: 78,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'trying on yellow sou’wester raincoats', effects: { fun: 22 }, duration: 5.5, stars: 3 },
        // Downstairs Tower: Stone Galley, Range, Provisions, Sea Chart Desk, Daybed, plus Outdoor Supply Skiff!
        { id: 'stove',       name: 'Galley Range',   emoji: '🍲', room: 'lh_gal',   floor: 0, x: 736,  y: FLOOR_0_Y, w: 98,  h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'simmering warm coastal fish chowder', effects: { hunger: 34, fun: 20 }, duration: 6, stars: 4 },
        { id: 'table',       name: 'Galley Table',   emoji: '🫖', room: 'lh_gal',   floor: 0, x: 874,  y: FLOOR_0_Y, w: 120, h: 100, capacity: 2, action: 'eat', verb: 'sharing hot mugs of keeper’s tea & biscuits', effects: { hunger: 32, social: 20 }, duration: 6 },
        { id: 'fridge',      name: 'Provisions Box', emoji: '🍎', room: 'lh_gal',   floor: 0, x: 986,  y: FLOOR_0_Y, w: 86,  h: 158, capacity: 1, tappable: true, stateKey: 'fridgeOpen', action: 'snack', verb: 'checking ship provisions & honey jars', effects: { hunger: 28 }, duration: 5 },
        { id: 'chalkboard',  name: 'Ship Watch Log', emoji: '⚓', room: 'lh_chart', floor: 0, x: 1126, y: FLOOR_0_Y, w: 128, h: 134, capacity: 1, tappable: true, action: 'study', verb: 'recording tides & fog signals in the Watch Log', effects: { fun: 26 }, duration: 6, stars: 5 },
        { id: 'sofa',        name: 'Porthole Settee',emoji: '🛋️', room: 'lh_chart', floor: 0, x: 1296, y: FLOOR_0_Y, w: 154, h: 108, capacity: 2, action: 'lounge', verb: 'watching dolphins through the brass porthole', effects: { energy: 24, social: 18 }, duration: 6.5, petFriendly: true },
        { id: 'punt',        name: 'Harbour Skiff',  emoji: '⛵', room: 'lh_jetty', floor: 0, x: 1650, y: FLOOR_0_Y, w: 220, h: 126, capacity: 2, tappable: true, action: 'punt', verb: 'rowing the supply boat around the lighthouse reef!', effects: { fun: 38, social: 18 }, duration: 7, petFriendly: true, seatOffset: { x: 0, y: -22 }, stars: 6 },
      ],
      defaultProps: [
        ['kettle', 736, FLOOR_0_Y - 68, 0], ['teacup', 862, FLOOR_0_Y - 68, 0], ['croissant', 896, FLOOR_0_Y - 68, 0],
        ['compass', 920, FLOOR_1_Y - 68, 1], ['lantern', 786, FLOOR_1_Y - 134, 1], ['alarmClock', 1200, FLOOR_1_Y - 68, 1],
        ['crab', 1520, FLOOR_0_Y - 12, 0], ['lifebuoy', 440, FLOOR_0_Y - 12, 0], ['conch', 320, FLOOR_0_Y - 12, 0],
      ],
    };
  }

  if (venueType === 'littleshop') {
    // LITTLE SHOP OF HORRORS (Mushnik's Flower Shop + Giant Feedable Growing Audrey II Venus Flytrap!)
    const LR = 1620;
    return {
      id: 'littleshop',
      layout: 'loft',
      loftRight: LR,
      signText: '🪴  MUSHNIK’S LITTLE SHOP OF HORRORS  🌺',
      wingSign: '',
      rooms: [
        { id: 'ls_green', name: 'Flytrap Loft',   building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#e8f4ec', stripe: '#d6eadc', floorColor: '#c9a684', artStyle: 'littleshop' },
        { id: 'stairs1',  name: 'Shop Stairs',    building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#eef4ea', stripe: '#dde8d8', floorColor: '#c4a07e' },
        { id: 'ls_lab',   name: 'Plant Lab',      building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#e8f4ec', stripe: '#d6eadc', floorColor: '#c9a684', artStyle: 'littleshop' },
        { id: 'ls_back',  name: "Seymour's Flat", building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff0e6', stripe: '#f5dfc8', floorColor: '#d9b58e', artStyle: 'bedroom' },
        { id: 'ls_shop',  name: 'Flower Shop',    building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#e6f2ea', stripe: '#d4e8da', floorColor: '#d8e0d8', artStyle: 'littleshop' },
        { id: 'ls_cafe',  name: 'Potting Kitchen',building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff3e2', stripe: '#ffe3c4', floorColor: '#d4a375', artStyle: 'kitchen' },
        { id: 'ls_yard',  name: 'Skid Row Garden',building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'venusTrio',  name: 'Mini Flytraps',   emoji: '🪴', room: 'ls_green', floor: 1, x: 214,  y: FLOOR_1_Y, w: 146, h: 142, capacity: 1, tappable: true, action: 'garden', verb: 'tickling snapping baby Venus Flytraps!', effects: { fun: 30 }, duration: 5.5, stars: 5 },
        { id: 'orchidCase', name: 'Pitcher Plants',  emoji: '🌺', room: 'ls_green', floor: 1, x: 424,  y: FLOOR_1_Y, w: 114, h: 148, capacity: 1, tappable: true, action: 'garden', verb: 'misting exotic tropical pitcher plants', effects: { fun: 26 }, duration: 5.5, stars: 4 },
        { id: 'chemLab',    name: 'Plant Food Lab',  emoji: '🧪', room: 'ls_lab',   floor: 1, x: 786,  y: FLOOR_1_Y, w: 134, h: 118, capacity: 1, tappable: true, action: 'experiment', verb: 'mixing sparkling super-plant tonic!', effects: { fun: 32 }, duration: 6, stars: 5 },
        { id: 'radio',      name: '1960s Doo-Wop',   emoji: '🎵', room: 'ls_lab',   floor: 1, x: 1018, y: FLOOR_1_Y, w: 72,  h: 96,  capacity: 2, tappable: true, stateKey: 'radioOn', action: 'dance', verb: 'singing doo-wop harmony with Audrey II!', effects: { fun: 34, social: 16 }, duration: 6 },
        { id: 'bed',        name: "Seymour's Bed",   emoji: '🛏️', room: 'ls_back',  floor: 1, x: 1266, y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'dreaming of giant singing plants', effects: { energy: 32 }, duration: 7.5, seatOffset: { x: 0, y: -22 } },
        { id: 'tv',         name: 'Retro Shop TV',   emoji: '📺', room: 'ls_back',  floor: 1, x: 1486, y: FLOOR_1_Y, w: 108, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching garden shows on TV', effects: { fun: 28 }, duration: 6 },
        // Downstairs Giant Feedable Audrey II + Snapping Flytraps + Potting Kitchen + Alley Hammock!
        { id: 'audreyII',   name: 'Audrey II Plant', emoji: '🪴', room: 'ls_shop',  floor: 0, x: 320,  y: FLOOR_0_Y, w: 196, h: 210, capacity: 2, tappable: true, action: 'explore', verb: 'singing "Feed Me!" with giant Audrey II!', effects: { fun: 42, social: 18 }, duration: 6.5, stars: 7 },
        { id: 'venusTrio',  name: 'Flytrap Bench',   emoji: '🌿', room: 'ls_shop',  floor: 0, x: 774,  y: FLOOR_0_Y, w: 146, h: 142, capacity: 1, tappable: true, action: 'garden', verb: 'feeding snacks to snapping flytraps', effects: { fun: 32 }, duration: 6, stars: 5 },
        { id: 'sofa',       name: 'Florist Settee',  emoji: '🛋️', room: 'ls_shop',  floor: 0, x: 1012, y: FLOOR_0_Y, w: 160, h: 108, capacity: 2, action: 'lounge', verb: 'relaxing among exotic blooms', effects: { energy: 18, social: 18 }, duration: 6.5, petFriendly: true },
        { id: 'fridge',     name: 'Snack Fridge',    emoji: '🍕', room: 'ls_cafe',  floor: 0, x: 1226, y: FLOOR_0_Y, w: 92,  h: 158, capacity: 1, tappable: true, stateKey: 'fridgeOpen', action: 'snack', verb: 'grabbing treats to feed Audrey II!', effects: { hunger: 30 }, duration: 5 },
        { id: 'stove',      name: 'Plant-Snack Pan', emoji: '🥞', room: 'ls_cafe',  floor: 0, x: 1368, y: FLOOR_0_Y, w: 100, h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'cooking pancakes for Audrey II!', effects: { hunger: 28, fun: 20 }, duration: 6, stars: 4 },
        { id: 'table',      name: 'Shop Table',      emoji: '🧁', room: 'ls_cafe',  floor: 0, x: 1522, y: FLOOR_0_Y, w: 122, h: 98,  capacity: 2, action: 'eat', verb: 'having tea beside the flower counter', effects: { hunger: 28, social: 18 }, duration: 6 },
        { id: 'hammock',    name: 'Garden Hammock',  emoji: '🏖️', room: 'ls_yard',  floor: 0, x: 1790, y: FLOOR_0_Y, w: 164, h: 116, capacity: 1, tappable: true, action: 'hammock', verb: 'swaying out back in the florist garden', effects: { energy: 30, fun: 20 }, duration: 7, seatOffset: { x: 0, y: -24 }, stars: 4 },
      ],
      defaultProps: [
        ['pizza', 240, FLOOR_0_Y - 12, 0], ['cupcake', 420, FLOOR_0_Y - 12, 0],
        ['strawberry', 1510, FLOOR_0_Y - 52, 0], ['flower', 774, FLOOR_0_Y - 12, 0],
        ['potion', 786, FLOOR_1_Y - 62, 1], ['mushroom', 424, FLOOR_1_Y - 12, 1],
      ],
    };
  }

  if (venueType === 'skichalet') {
    // ST. ANTON AM ARLBERG / KITZBÜHEL AUSTRIAN ALPINE SKI VILLAGE CHALET & SKI SLOPES!
    const LR = 1520;
    return {
      id: 'skichalet',
      layout: 'loft',
      loftRight: LR,
      signText: '⛷️  ST. ANTON · AUSTRIAN ALPINE SKI CHALET  🏔️',
      wingSign: '',
      rooms: [
        { id: 'sk_bed',   name: 'Tyrolean Loft',   building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f6ead8', stripe: '#ecd9be', floorColor: '#cfa374', artStyle: 'skichalet' },
        { id: 'stairs1',  name: 'Pine Stairs',     building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f4e6d2', stripe: '#e8d4b8', floorColor: '#c89b6e' },
        { id: 'sk_view',  name: 'Alpenblick Room', building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f6ead8', stripe: '#ecd9be', floorColor: '#cfa374', artStyle: 'skichalet' },
        { id: 'sk_spa',   name: 'Alpine Sauna',    building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#eef7f5', stripe: '#d9eeea', floorColor: '#d4e6e2', artStyle: 'bath' },
        { id: 'sk_stube', name: 'Fondue Stube',    building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#f5e8d4', stripe: '#ebd7ba', floorColor: '#cc9f70', artStyle: 'skichalet' },
        { id: 'sk_bar',   name: 'Après-Ski Bar',   building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff3e2', stripe: '#ffe3c4', floorColor: '#d4a375', artStyle: 'cafe' },
        { id: 'sk_slope', name: 'Arlberg Slopes',  building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#eef8ff' },
      ],
      stations: [
        { id: 'bed',            name: 'Feather Duvet',  emoji: '🛏️', room: 'sk_bed',   floor: 1, x: 224,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'snuggled under an Austrian feather duvet', effects: { energy: 36 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',       name: 'Ski Gear Closet',emoji: '🧣', room: 'sk_bed',   floor: 1, x: 424,  y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'putting on cosy ski beanies & goggles!', effects: { fun: 24 }, duration: 5.5, stars: 4 },
        { id: 'sofa',           name: 'Alpine Sofa',    emoji: '🛋️', room: 'sk_view',  floor: 1, x: 786,  y: FLOOR_1_Y, w: 164, h: 108, capacity: 2, action: 'lounge', verb: 'watching snowfall over the Tyrolean peaks', effects: { energy: 22, social: 16 }, duration: 6.5, petFriendly: true },
        { id: 'tv',             name: 'Chalet TV',      emoji: '📺', room: 'sk_view',  floor: 1, x: 1018, y: FLOOR_1_Y, w: 108, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching alpine ski championships!', effects: { fun: 30 }, duration: 6 },
        { id: 'sink',           name: 'Chalet Basin',   emoji: '🪥', room: 'sk_spa',   floor: 1, x: 1196, y: FLOOR_1_Y, w: 74,  h: 132, capacity: 1, tappable: true, stateKey: 'sinkOn', action: 'wash', verb: 'warming chilly alpine cheeks', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',         name: 'Alpine Loo',     emoji: '🚽', room: 'sk_spa',   floor: 1, x: 1272, y: FLOOR_1_Y, w: 56,  h: 84,  capacity: 1, tappable: true, action: 'loo', verb: 'using the warm chalet loo', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'bath',           name: 'Hot Pine Tub',   emoji: '🫧', room: 'sk_spa',   floor: 1, x: 1384, y: FLOOR_1_Y, w: 144, h: 112, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'soaking in a steaming mountain spa tub!', effects: { hygiene: 42, energy: 20 }, duration: 7, seatOffset: { x: 0, y: -14 } },
        { id: 'shower',         name: 'Steam Shower',   emoji: '🚿', room: 'sk_spa',   floor: 1, x: 1510, y: FLOOR_1_Y, w: 76,  h: 162, capacity: 1, tappable: true, stateKey: 'showerOn', action: 'shower', verb: 'warming up in the alpine steam shower', effects: { hygiene: 44, energy: 16 }, duration: 6.0 },
        // Downstairs Fondue Stube + Après-Ski Hot Chocolate Bar + SNOWY SKI SLOPES & CHAIRLIFT!
        { id: 'fireplace',      name: 'Tyrolean Hearth',emoji: '🔥', room: 'sk_stube', floor: 0, x: 174,  y: FLOOR_0_Y, w: 136, h: 152, capacity: 1, tappable: true, action: 'lounge', verb: 'thawing ski boots by the crackling fire!', effects: { energy: 28, fun: 16 }, duration: 6, stars: 4 },
        { id: 'palladianTable', name: 'Fondue Table',   emoji: '🧀', room: 'sk_stube', floor: 0, x: 404,  y: FLOOR_0_Y, w: 164, h: 116, capacity: 2, action: 'eat', verb: 'dipping warm bread into alpine cheese fondue!', effects: { hunger: 38, social: 24 }, duration: 6.5, stars: 5 },
        { id: 'piano',          name: 'Stube Piano',    emoji: '🎹', room: 'sk_stube', floor: 0, x: 774,  y: FLOOR_0_Y, w: 124, h: 124, capacity: 1, tappable: true, action: 'music', verb: 'playing joyful Tyrolean alpine waltzes!', effects: { fun: 34, social: 18 }, duration: 6.5, stars: 5 },
        { id: 'xmasTree',       name: 'Alpine Spruce',  emoji: '🎄', room: 'sk_stube', floor: 0, x: 1018, y: FLOOR_0_Y, w: 126, h: 172, capacity: 1, tappable: true, action: 'explore', verb: 'admiring the twinkling snowy spruce!', effects: { fun: 26 }, duration: 5.5, stars: 4 },
        { id: 'espresso',       name: 'Hot Cocoa Bar',  emoji: '☕', room: 'sk_bar',   floor: 0, x: 1246, y: FLOOR_0_Y, w: 122, h: 120, capacity: 1, tappable: true, action: 'barista', verb: 'whipping tall mugs of Austrian hot chocolate!', effects: { energy: 28, fun: 22 }, duration: 5.5, stars: 5 },
        { id: 'stove',          name: 'Kaiserschmarrn', emoji: '🥞', room: 'sk_bar',   floor: 0, x: 1418, y: FLOOR_0_Y, w: 100, h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'flipping fluffy powdered Kaiserschmarrn!', effects: { hunger: 34, fun: 24 }, duration: 6, stars: 5 },
        { id: 'skiSlope',       name: 'Arlberg Ski Run',emoji: '⛷️', room: 'sk_slope', floor: 0, x: 1756, y: FLOOR_0_Y, w: 320, h: 260, capacity: 3, tappable: true, action: 'ski', verb: 'carving powder S-turns down the St. Anton ski slope!!', effects: { fun: 46, energy: -6, social: 16 }, duration: 7.5, stars: 8 },
      ],
      defaultProps: [
        ['pancake', 384, FLOOR_0_Y - 56, 0], ['latte', 428, FLOOR_0_Y - 56, 0],
        ['croissant', 1246, FLOOR_0_Y - 62, 0], ['marshmallow', 1280, FLOOR_0_Y - 62, 0],
        ['teddy', 224, FLOOR_1_Y - 44, 1],
      ],
    };
  }

  if (venueType === 'trinity') {
    // TRINITY COLLEGE CAMBRIDGE (Great Gate, Wren Library, Great Hall, River Cam Punting & Famous Scholars!)
    const LR = 1620;
    return {
      id: 'trinity',
      layout: 'loft',
      loftRight: LR,
      signText: '🎓  TRINITY COLLEGE · CAMBRIDGE  🚣',
      wingSign: '',
      rooms: [
        { id: 'tr_newt', name: "Newton's Study", building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f5ead6', stripe: '#ebd9be', floorColor: '#d1b08a', artStyle: 'trinity' },
        { id: 'stairs1', name: 'College Stair',  building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f3e7d2', stripe: '#e8d6ba', floorColor: '#cba982' },
        { id: 'tr_wren', name: 'Wren Library',   building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f6ecd9', stripe: '#ecdcc0', floorColor: '#d8ccb8', artStyle: 'trinity' },
        { id: 'tr_lab',  name: 'Cavendish Lab',  building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#edf5f8', stripe: '#dcebf0', floorColor: '#cbd8de', artStyle: 'science' },
        { id: 'tr_hall', name: 'Great Hall',     building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#f3e5ce', stripe: '#e8d4b4', floorColor: '#d4c8b4', artStyle: 'trinity' },
        { id: 'tr_tea',  name: 'Senior Buttery', building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff3e2', stripe: '#ffe3c4', floorColor: '#d4a375', artStyle: 'cafe' },
        { id: 'tr_cam',  name: 'River Cam',      building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#69c2d6' },
      ],
      stations: [
        { id: 'chalkboard', name: 'Calculus Board',  emoji: '📐', room: 'tr_newt', floor: 1, x: 204,  y: FLOOR_1_Y, w: 138, h: 134, capacity: 1, tappable: true, action: 'study', verb: 'deriving Principia equations on the board', effects: { fun: 26, social: 10 }, duration: 6, stars: 6 },
        { id: 'telescope',  name: "Newton's Scope",  emoji: '🔭', room: 'tr_newt', floor: 1, x: 356,  y: FLOOR_1_Y, w: 84,  h: 126, capacity: 1, tappable: true, action: 'stargaze', verb: 'observing Jupiter through the reflecting telescope', effects: { fun: 30, energy: 6 }, duration: 6.5, stars: 6 },
        { id: 'bookshelf',  name: 'Principia Shelf', emoji: '📚', room: 'tr_newt', floor: 1, x: 472,  y: FLOOR_1_Y, w: 78,  h: 138, capacity: 1, tappable: true, action: 'read', verb: 'reading leather-bound folios', effects: { fun: 22, energy: 8 }, duration: 6, stars: 4 },
        { id: 'bookshelf',  name: 'Wren Folios',     emoji: '📜', room: 'tr_wren', floor: 1, x: 742,  y: FLOOR_1_Y, w: 78,  h: 138, capacity: 1, tappable: true, action: 'read', verb: 'consulting manuscripts in Wren Library', effects: { fun: 24 }, duration: 6, stars: 5 },
        { id: 'globe',      name: 'Celestial Globe', emoji: '🌍', room: 'tr_wren', floor: 1, x: 874,  y: FLOOR_1_Y, w: 74,  h: 102, capacity: 1, tappable: true, action: 'study', verb: 'tracing planetary orbits on the globe', effects: { fun: 22 }, duration: 5.5, stars: 4 },
        { id: 'harpsichord',name: 'College Clavier', emoji: '🎼', room: 'tr_wren', floor: 1, x: 1038, y: FLOOR_1_Y, w: 128, h: 138, capacity: 1, tappable: true, action: 'music', verb: 'playing chamber music in the gallery', effects: { fun: 32, social: 14 }, duration: 6.5, stars: 5 },
        { id: 'chemLab',    name: "Curie's Bench",   emoji: '🧪', room: 'tr_lab',  floor: 1, x: 1272, y: FLOOR_1_Y, w: 134, h: 118, capacity: 1, tappable: true, action: 'experiment', verb: 'running luminous chemistry experiments', effects: { fun: 34 }, duration: 6, stars: 6 },
        { id: 'computer',   name: "Turing's Engine", emoji: '🖥️', room: 'tr_lab',  floor: 1, x: 1484, y: FLOOR_1_Y, w: 112, h: 118, capacity: 1, tappable: true, stateKey: 'pcOn', action: 'gaming', verb: 'programming Ada & Turing algorithms!', effects: { fun: 36 }, duration: 6, stars: 6 },
        // Downstairs Great Hall + Senior Buttery + River Cam Punting!
        { id: 'fireplace',  name: 'Hall Hearth',     emoji: '🔥', room: 'tr_hall', floor: 0, x: 174,  y: FLOOR_0_Y, w: 136, h: 152, capacity: 1, tappable: true, action: 'lounge', verb: 'debating philosophy by the fire', effects: { energy: 22, social: 18 }, duration: 6 },
        { id: 'palladianTable',name:'High Table',    emoji: '🍽️', room: 'tr_hall', floor: 0, x: 404,  y: FLOOR_0_Y, w: 164, h: 116, capacity: 2, action: 'eat', verb: 'dining at Trinity Formal Hall!', effects: { hunger: 36, social: 24 }, duration: 6.5, stars: 5 },
        { id: 'chalkboard', name: 'Lecture Board',   emoji: '✏️', room: 'tr_hall', floor: 0, x: 760,  y: FLOOR_0_Y, w: 138, h: 134, capacity: 1, tappable: true, action: 'study', verb: 'writing a theorem on the lecture board', effects: { fun: 28, social: 14 }, duration: 6, stars: 6 },
        { id: 'sofa',       name: 'SCR Settee',      emoji: '🛋️', room: 'tr_hall', floor: 0, x: 998,  y: FLOOR_0_Y, w: 164, h: 108, capacity: 2, action: 'lounge', verb: 'chatting in the Senior Combination Room', effects: { energy: 18, social: 22 }, duration: 6.5, petFriendly: true },
        { id: 'espresso',   name: 'Buttery Tea',     emoji: '☕', room: 'tr_tea',  floor: 0, x: 1246, y: FLOOR_0_Y, w: 122, h: 120, capacity: 1, tappable: true, action: 'barista', verb: 'pouring Earl Grey & crumpets', effects: { energy: 24, fun: 16 }, duration: 5.5, stars: 4 },
        { id: 'bakery',     name: 'Scone Counter',   emoji: '🧁', room: 'tr_tea',  floor: 0, x: 1412, y: FLOOR_0_Y, w: 114, h: 118, capacity: 1, tappable: true, action: 'pastry', verb: 'grabbing warm Cambridge scones', effects: { hunger: 30, fun: 18 }, duration: 5.5, stars: 4 },
        { id: 'table',      name: 'Buttery Table',   emoji: '🫖', room: 'tr_tea',  floor: 0, x: 1546, y: FLOOR_0_Y, w: 118, h: 98,  capacity: 2, action: 'eat', verb: 'taking afternoon tea between lectures', effects: { hunger: 28, social: 20 }, duration: 6 },
        { id: 'punt',       name: 'River Cam Punt',  emoji: '🚣', room: 'tr_cam',  floor: 0, x: 1796, y: FLOOR_0_Y, w: 220, h: 126, capacity: 2, tappable: true, action: 'punt', verb: 'punting lazily along the River Cam!', effects: { fun: 40, energy: 14, social: 18 }, duration: 7, petFriendly: true, seatOffset: { x: 0, y: -22 }, stars: 7 },
      ],
      defaultProps: [
        ['apple', 384, FLOOR_0_Y - 56, 0], ['book', 472, FLOOR_1_Y - 96, 1],
        ['potion', 1272, FLOOR_1_Y - 62, 1], ['latte', 1540, FLOOR_0_Y - 52, 0],
        ['croissant', 428, FLOOR_0_Y - 56, 0], ['duck', 1790, FLOOR_0_Y - 12, 0],
      ],
    };
  }

  if (venueType === 'louvre') {
    // PALAIS DU LOUVRE (I.M. Pei Glass Pyramid, Grande Galerie, Mona Lisa & Tuileries Gardens!)
    const LR = 1620;
    return {
      id: 'louvre',
      layout: 'loft',
      loftRight: LR,
      signText: '🏛️  PALAIS DU LOUVRE · PARIS  🖼️',
      wingSign: '',
      rooms: [
        { id: 'lv_scul', name: 'Sculpture Hall', building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f8f0e4', stripe: '#efe3d0', floorColor: '#dfb890', artStyle: 'louvre' },
        { id: 'stairs1', name: 'Daru Staircase', building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f6ede0', stripe: '#ebdec8', floorColor: '#d9ae80' },
        { id: 'lv_apol', name: 'Galerie Apollon',building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f8efde', stripe: '#eedfc5', floorColor: '#dfb890', artStyle: 'louvre' },
        { id: 'lv_art',  name: 'Paris Atelier',  building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#faf2e8', stripe: '#f0e2d0', floorColor: '#ddb58a', artStyle: 'louvre' },
        { id: 'lv_gal',  name: 'Grande Galerie', building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#f8efe2', stripe: '#eee0cc', floorColor: '#ddb488', artStyle: 'louvre' },
        { id: 'lv_cafe', name: 'Café Marly',     building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff3e2', stripe: '#ffe3c4', floorColor: '#d4a375', artStyle: 'cafe' },
        { id: 'lv_gard', name: 'Tuileries Basin',building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'easel',      name: 'Copyist Easel',  emoji: '🎨', room: 'lv_scul', floor: 1, x: 204,  y: FLOOR_1_Y, w: 80,  h: 140, capacity: 1, tappable: true, action: 'paint', verb: 'sketching Renaissance masterpieces', effects: { fun: 32 }, duration: 6.5, stars: 6 },
        { id: 'bookshelf',  name: 'Art Catalogue',  emoji: '📚', room: 'lv_scul', floor: 1, x: 424,  y: FLOOR_1_Y, w: 78,  h: 138, capacity: 1, tappable: true, action: 'read', verb: 'studying Da Vinci sketchbooks', effects: { fun: 22 }, duration: 6, stars: 4 },
        { id: 'throne',     name: 'Crown Jewels',   emoji: '👑', room: 'lv_apol', floor: 1, x: 786,  y: FLOOR_1_Y, w: 120, h: 158, capacity: 1, tappable: true, action: 'explore', verb: 'admiring the sparkling Galerie d’Apollon!', effects: { fun: 34, social: 14 }, duration: 6.5, stars: 6 },
        { id: 'harpsichord',name: 'Gallery Spinet', emoji: '🎼', room: 'lv_apol', floor: 1, x: 1018, y: FLOOR_1_Y, w: 128, h: 138, capacity: 1, tappable: true, action: 'music', verb: 'playing Debussy in the museum', effects: { fun: 32 }, duration: 6.5, stars: 5 },
        { id: 'wardrobe',   name: 'Curator Studio', emoji: '👗', room: 'lv_art',  floor: 1, x: 1264, y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'trying on Parisian berets & artist smocks', effects: { fun: 24 }, duration: 5.5, stars: 4 },
        { id: 'easel',      name: 'Master Easel',   emoji: '🖌️', room: 'lv_art',  floor: 1, x: 1476, y: FLOOR_1_Y, w: 80,  h: 140, capacity: 1, tappable: true, action: 'paint', verb: 'painting a portrait of Mochi Cat', effects: { fun: 30 }, duration: 6.5, stars: 5 },
        // Downstairs Grande Galerie with Mona Lisa + Café Marly + Tuileries Reflecting Pool!
        { id: 'monaLisa',   name: 'La Joconde',     emoji: '🖼️', room: 'lv_gal',  floor: 0, x: 310,  y: FLOOR_0_Y, w: 154, h: 168, capacity: 2, tappable: true, action: 'explore', verb: 'smiling back at the Mona Lisa!', effects: { fun: 38, social: 18 }, duration: 6.5, stars: 7 },
        { id: 'sofa',       name: 'Gallery Bench',  emoji: '🛋️', room: 'lv_gal',  floor: 0, x: 774,  y: FLOOR_0_Y, w: 166, h: 108, capacity: 2, action: 'lounge', verb: 'taking in the Grande Galerie paintings', effects: { energy: 18, fun: 18 }, duration: 6.5, petFriendly: true },
        { id: 'fireplace',  name: 'Palace Hearth',  emoji: '🔥', room: 'lv_gal',  floor: 0, x: 1016, y: FLOOR_0_Y, w: 136, h: 152, capacity: 1, tappable: true, action: 'lounge', verb: 'warming by the gilded Louvre hearth', effects: { energy: 22 }, duration: 6 },
        { id: 'espresso',   name: 'Café Marly Bar', emoji: '☕', room: 'lv_cafe', floor: 0, x: 1246, y: FLOOR_0_Y, w: 122, h: 120, capacity: 1, tappable: true, action: 'barista', verb: 'sipping café crème overlooking the Pyramid', effects: { energy: 24, fun: 18 }, duration: 5.5, stars: 5 },
        { id: 'bakery',     name: 'Paris Patisserie',emoji:'🥐', room: 'lv_cafe', floor: 0, x: 1412, y: FLOOR_0_Y, w: 114, h: 118, capacity: 1, tappable: true, action: 'pastry', verb: 'picking warm croissants & macarons', effects: { hunger: 32, fun: 20 }, duration: 5.5, stars: 4 },
        { id: 'table',      name: 'Arcade Bistro',  emoji: '🫖', room: 'lv_cafe', floor: 0, x: 1546, y: FLOOR_0_Y, w: 118, h: 98,  capacity: 2, action: 'eat', verb: 'chatting about art over French pastries', effects: { hunger: 28, social: 22 }, duration: 6 },
        { id: 'pool',       name: 'Tuileries Basin',emoji: '⛵', room: 'lv_gard', floor: 0, x: 1790, y: FLOOR_0_Y, w: 230, h: 118, capacity: 2, tappable: true, action: 'swim', verb: 'sailing toy boats in the Tuileries basin!', effects: { fun: 38, hygiene: 16 }, duration: 7, petFriendly: true, seatOffset: { x: 0, y: -20 }, stars: 6 },
      ],
      defaultProps: [
        ['camera', 310, FLOOR_0_Y - 12, 0], ['croissant', 1534, FLOOR_0_Y - 52, 0],
        ['macaron', 1564, FLOOR_0_Y - 52, 0], ['latte', 1252, FLOOR_0_Y - 62, 0],
        ['flower', 920, FLOOR_0_Y - 12, 0], ['duck', 1785, FLOOR_0_Y - 26, 0],
      ],
    };
  }

  if (venueType === 'trianon') {
    // LE PETIT TRIANON (Marie Antoinette's Versailles Neoclassical Pavilion & English Rose Garden!)
    const LR = 1620;
    return {
      id: 'trianon',
      layout: 'loft',
      loftRight: LR,
      signText: '🌸  LE PETIT TRIANON · VERSAILLES  👑',
      wingSign: '',
      rooms: [
        { id: 'pt_bed',  name: "Queen's Boudoir", building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#eef7f2', stripe: '#dff0e6', floorColor: '#dfb890', artStyle: 'trianon' },
        { id: 'stairs1', name: 'Marble Stair',    building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f2f7f4', stripe: '#e4efe8', floorColor: '#d9ae80' },
        { id: 'pt_mus',  name: 'Salon de Musique',building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#eef7f2', stripe: '#dff0e6', floorColor: '#dfb890', artStyle: 'trianon' },
        { id: 'pt_bath', name: 'Versailles Spa',  building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#eef7f5', stripe: '#d9eeea', floorColor: '#d4e6e2', artStyle: 'bath' },
        { id: 'pt_sal',  name: 'Grand Salon',     building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#edf6f0', stripe: '#dcece2', floorColor: '#ddb58a', artStyle: 'trianon' },
        { id: 'pt_tea',  name: 'Brioche Salon',   building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff4e6', stripe: '#fae5cc', floorColor: '#dfb890', artStyle: 'cafe' },
        { id: 'pt_gard', name: 'Hameau Garden',   building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'bed',            name: 'Silk Canopy Bed', emoji: '🛏️', room: 'pt_bed',  floor: 1, x: 224,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'dreaming in Marie Antoinette’s boudoir', effects: { energy: 34 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',       name: 'Pastel Gowns',    emoji: '👗', room: 'pt_bed',  floor: 1, x: 424,  y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'trying on silk ribbons & garden hats', effects: { fun: 26 }, duration: 5.5, stars: 4 },
        { id: 'harpsichord',    name: 'Versailles Harp', emoji: '🎼', room: 'pt_mus',  floor: 1, x: 780,  y: FLOOR_1_Y, w: 128, h: 138, capacity: 1, tappable: true, action: 'music', verb: 'playing Mozart minuets in the salon', effects: { fun: 36, social: 16 }, duration: 6.5, stars: 6 },
        { id: 'easel',          name: 'Botanical Easel', emoji: '🎨', room: 'pt_mus',  floor: 1, x: 1016, y: FLOOR_1_Y, w: 80,  h: 140, capacity: 1, tappable: true, action: 'paint', verb: 'painting Versailles garden roses', effects: { fun: 28 }, duration: 6.5, stars: 5 },
        { id: 'sink',           name: 'Perfume Vanity',  emoji: '🪥', room: 'pt_bath', floor: 1, x: 1200, y: FLOOR_1_Y, w: 74,  h: 132, capacity: 1, tappable: true, stateKey: 'sinkOn', action: 'wash', verb: 'dabbing orange-blossom water', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',         name: 'Trianon Loo',     emoji: '🚽', room: 'pt_bath', floor: 1, x: 1278, y: FLOOR_1_Y, w: 56,  h: 84,  capacity: 1, tappable: true, action: 'loo', verb: 'using the porcelain loo', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'bath',           name: 'Rose Petal Tub',  emoji: '🫧', room: 'pt_bath', floor: 1, x: 1396, y: FLOOR_1_Y, w: 144, h: 112, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'soaking in fragrant lavender bubbles', effects: { hygiene: 42, fun: 16 }, duration: 7, seatOffset: { x: 0, y: -14 } },
        { id: 'shower',         name: 'Brass Shower',    emoji: '🚿', room: 'pt_bath', floor: 1, x: 1520, y: FLOOR_1_Y, w: 76,  h: 162, capacity: 1, tappable: true, stateKey: 'showerOn', action: 'shower', verb: 'refreshing under the rose-water shower', effects: { hygiene: 44, energy: 14 }, duration: 6.0 },
        // Downstairs Grand Salon + Brioche Tea + Versailles Hammock Garden!
        { id: 'fireplace',      name: 'Marble Hearth',   emoji: '🔥', room: 'pt_sal',  floor: 0, x: 174,  y: FLOOR_0_Y, w: 136, h: 152, capacity: 1, tappable: true, action: 'lounge', verb: 'warming by the gilded Trianon fireplace', effects: { energy: 22 }, duration: 6 },
        { id: 'palladianTable', name: 'Macaron Table',   emoji: '🧁', room: 'pt_sal',  floor: 0, x: 404,  y: FLOOR_0_Y, w: 164, h: 116, capacity: 2, action: 'eat', verb: 'sharing rose macarons & brioche!', effects: { hunger: 36, social: 24 }, duration: 6.5, stars: 5 },
        { id: 'sofa',           name: 'Rococo Settee',   emoji: '🛋️', room: 'pt_sal',  floor: 0, x: 780,  y: FLOOR_0_Y, w: 164, h: 108, capacity: 2, action: 'lounge', verb: 'lounging in the sunlit mint salon', effects: { energy: 20, social: 18 }, duration: 6.5, petFriendly: true },
        { id: 'citrusTree',     name: 'Versailles Citrus',emoji:'🍊', room: 'pt_sal',  floor: 0, x: 1024, y: FLOOR_0_Y, w: 122, h: 162, capacity: 1, tappable: true, action: 'garden', verb: 'tending the Orangerie box tree', effects: { fun: 24 }, duration: 5.5, stars: 4 },
        { id: 'espresso',       name: 'Chocolat Chaud',  emoji: '☕', room: 'pt_tea',  floor: 0, x: 1246, y: FLOOR_0_Y, w: 122, h: 120, capacity: 1, tappable: true, action: 'barista', verb: 'whisking frothy Versailles hot chocolate', effects: { energy: 24, fun: 22 }, duration: 5.5, stars: 5 },
        { id: 'bakery',         name: 'Brioche Case',    emoji: '🥐', room: 'pt_tea',  floor: 0, x: 1412, y: FLOOR_0_Y, w: 114, h: 118, capacity: 1, tappable: true, action: 'pastry', verb: 'picking warm golden brioche & cake', effects: { hunger: 32, fun: 20 }, duration: 5.5, stars: 4 },
        { id: 'table',          name: 'Tea Table',       emoji: '🫖', room: 'pt_tea',  floor: 0, x: 1546, y: FLOOR_0_Y, w: 118, h: 98,  capacity: 2, action: 'eat', verb: 'enjoying Versailles garden tea', effects: { hunger: 28, social: 20 }, duration: 6 },
        { id: 'hammock',        name: 'Garden Hammock',  emoji: '🏖️', room: 'pt_gard', floor: 0, x: 1790, y: FLOOR_0_Y, w: 164, h: 116, capacity: 1, tappable: true, action: 'hammock', verb: 'swaying gently in the Versailles rose garden!', effects: { energy: 32, fun: 24 }, duration: 7, seatOffset: { x: 0, y: -24 }, stars: 5 },
      ],
      defaultProps: [
        ['macaron', 384, FLOOR_0_Y - 56, 0], ['cupcake', 424, FLOOR_0_Y - 56, 0],
        ['latte', 1538, FLOOR_0_Y - 52, 0], ['flower', 880, FLOOR_0_Y - 12, 0],
        ['book', 780, FLOOR_1_Y - 12, 1],
      ],
    };
  }

  if (venueType === 'sweetshop') {
    // MOKKA SWEET SHOP (All Sweets Individually Selectable + Sugar Rush & Tummy-Ache Mechanic!)
    const LR = 1620;
    return {
      id: 'sweetshop',
      layout: 'loft',
      loftRight: LR,
      signText: '🍭  MOKKA CONFECTIONERY & SWEET SHOP  🍬',
      wingSign: '',
      rooms: [
        { id: 'sw_kitch', name: 'Candy Kitchen',   building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff0f5', stripe: '#ffe0ec', floorColor: '#e6f5ef', artStyle: 'sweetshop' },
        { id: 'stairs1',  name: 'Sugar Stairs',    building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff5f8', stripe: '#ffe6ee', floorColor: '#e0f0ea' },
        { id: 'sw_choc',  name: 'Chocolate Lab',   building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff0f5', stripe: '#ffe0ec', floorColor: '#e6f5ef', artStyle: 'sweetshop' },
        { id: 'sw_parl',  name: 'Tasting Lounge',  building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#ffeff4', stripe: '#ffdde8', floorColor: '#e6f5ef', artStyle: 'living' },
        { id: 'sw_shop',  name: 'Pick & Mix Hall', building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff0f5', stripe: '#ffe0ec', floorColor: '#e4f4ee', artStyle: 'sweetshop' },
        { id: 'sw_ice',   name: 'Gelato Parlour',  building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff4e8', stripe: '#ffe5cc', floorColor: '#e8d8c4', artStyle: 'cafe' },
        { id: 'sw_yard',  name: 'Candy Garden',    building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'fridge',       name: 'Berry Cooler',    emoji: '🍓', room: 'sw_kitch', floor: 1, x: 162,  y: FLOOR_1_Y, w: 92,  h: 158, capacity: 1, tappable: true, stateKey: 'fridgeOpen', action: 'snack', verb: 'grabbing chilled strawberries & cream', effects: { hunger: 26 }, duration: 5 },
        { id: 'stove',        name: 'Caramel Stove',   emoji: '🍯', room: 'sw_kitch', floor: 1, x: 318,  y: FLOOR_1_Y, w: 100, h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'boiling golden toffee & fudge!', effects: { fun: 26, hunger: 20 }, duration: 6, stars: 5 },
        { id: 'bakery',       name: 'Macaron Stand',   emoji: '🧁', room: 'sw_kitch', floor: 1, x: 468,  y: FLOOR_1_Y, w: 114, h: 118, capacity: 1, tappable: true, action: 'pastry', verb: 'frosting rainbow macarons', effects: { hunger: 24, fun: 22 }, duration: 5.5, stars: 4 },
        { id: 'cauldron',     name: 'Chocolate Vat',   emoji: '🍫', room: 'sw_choc',  floor: 1, x: 794,  y: FLOOR_1_Y, w: 118, h: 118, capacity: 1, tappable: true, action: 'potion', verb: 'tempering velvety Belgian chocolate!', effects: { fun: 34 }, duration: 6, stars: 6 },
        { id: 'chemLab',      name: 'Flavour Lab',     emoji: '🧪', room: 'sw_choc',  floor: 1, x: 1008, y: FLOOR_1_Y, w: 134, h: 118, capacity: 1, tappable: true, action: 'experiment', verb: 'inventing fizzy sherbet flavours!', effects: { fun: 32 }, duration: 6, stars: 5 },
        { id: 'sofa',         name: 'Marshmallow Sofa',emoji: '🛋️', room: 'sw_parl',  floor: 1, x: 1272, y: FLOOR_1_Y, w: 164, h: 108, capacity: 2, action: 'lounge', verb: 'resting a sugary tummy on the sofa', effects: { energy: 26, fun: 14 }, duration: 6.5, petFriendly: true },
        { id: 'tv',           name: 'Bake-Off TV',     emoji: '📺', room: 'sw_parl',  floor: 1, x: 1492, y: FLOOR_1_Y, w: 108, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching Great Mokka Bake-Off!', effects: { fun: 30 }, duration: 6 },
        // Downstairs Selectable Pick-&-Mix Counter + Gelato Parlour + Hammock Garden!
        { id: 'candyCounter', name: 'Pick & Mix Jars', emoji: '🍬', room: 'sw_shop',  floor: 0, x: 320,  y: FLOOR_0_Y, w: 204, h: 158, capacity: 2, tappable: true, action: 'pastry', verb: 'picking favourite sweets from the glass jars!', effects: { hunger: 18, fun: 32 }, duration: 5.5, stars: 6 },
        { id: 'table',        name: 'Tasting Table',   emoji: '🍭', room: 'sw_shop',  floor: 0, x: 774,  y: FLOOR_0_Y, w: 126, h: 100, capacity: 2, action: 'eat', verb: 'sampling gummies, bonbons & truffles', effects: { hunger: 24, social: 20, fun: 22 }, duration: 6 },
        { id: 'radio',        name: 'Candy Jukebox',   emoji: '🎵', room: 'sw_shop',  floor: 0, x: 1018, y: FLOOR_0_Y, w: 72,  h: 96,  capacity: 2, tappable: true, stateKey: 'radioOn', action: 'dance', verb: 'bouncing on a sugar-rush dance!', effects: { fun: 32, social: 14 }, duration: 6 },
        { id: 'icecreamStand',name: 'Gelato Cart',     emoji: '🍦', room: 'sw_ice',   floor: 0, x: 1286, y: FLOOR_0_Y, w: 144, h: 158, capacity: 1, tappable: true, action: 'pastry', verb: 'scooping triple strawberry-mint gelato!', effects: { hunger: 26, fun: 30 }, duration: 5.5, stars: 5 },
        { id: 'espresso',     name: 'Peppermint Tea',  emoji: '🫖', room: 'sw_ice',   floor: 0, x: 1502, y: FLOOR_0_Y, w: 122, h: 120, capacity: 1, tappable: true, action: 'barista', verb: 'brewing soothing peppermint tea for tummies', effects: { energy: 24, fun: 16 }, duration: 5.5, stars: 4 },
        { id: 'hammock',      name: 'Recovery Hammock',emoji: '🏖️', room: 'sw_yard',  floor: 0, x: 1790, y: FLOOR_0_Y, w: 164, h: 116, capacity: 1, tappable: true, action: 'hammock', verb: 'recovering gently in the garden hammock', effects: { energy: 34, fun: 18 }, duration: 7, seatOffset: { x: 0, y: -24 }, stars: 4 },
      ],
      defaultProps: [
        // Every sweet individually selectable right in the Sweet Shop!
        ['gummyBears',  162, FLOOR_0_Y - 12, 0],
        ['lollipop',    228, FLOOR_0_Y - 12, 0],
        ['bonbon',      432, FLOOR_0_Y - 12, 0],
        ['truffle',     486, FLOOR_0_Y - 12, 0],
        ['marshmallow', 744, FLOOR_0_Y - 52, 0],
        ['macaron',     778, FLOOR_0_Y - 52, 0],
        ['liquorice',   812, FLOOR_0_Y - 52, 0],
        ['sourWorms',   878, FLOOR_0_Y - 12, 0],
        ['cotton',      932, FLOOR_0_Y - 12, 0],
        ['apple',      1480, FLOOR_0_Y - 62, 0],
      ],
    };
  }

  if (venueType === 'palace') {
    // BUCKINGHAM ROYAL PALACE (Crimson-and-Gold Throne Room, State Banquet, Royal Suite & Palace Pool!)
    const LR = 1620;
    return {
      id: 'palace',
      layout: 'loft',
      loftRight: LR,
      signText: '👑  BUCKINGHAM ROYAL PALACE  🇬🇧',
      wingSign: '',
      rooms: [
        { id: 'rp_bed',    name: 'Royal Chamber',  building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fce8ec', stripe: '#f5d2da', floorColor: '#d9b186', artStyle: 'palace' },
        { id: 'stairs1',   name: 'Grand Stair',    building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff4e6', stripe: '#f2e0c8', floorColor: '#d9ae7e' },
        { id: 'rp_music',  name: 'Music Drawing',  building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fce8ec', stripe: '#f5d2da', floorColor: '#d9b186', artStyle: 'palace' },
        { id: 'rp_bath',   name: 'Royal Baths',    building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#eef7f5', stripe: '#d9eeea', floorColor: '#d4e6e2', artStyle: 'bath' },
        { id: 'rp_throne', name: 'Throne Room',    building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#f8dce2', stripe: '#efc5cf', floorColor: '#d6a472', artStyle: 'palace' },
        { id: 'rp_banq',   name: 'State Kitchen',  building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff5dc', stripe: '#fae6be', floorColor: '#e8d0aa', artStyle: 'kitchen' },
        { id: 'rp_gard',   name: 'Palace Garden',  building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'lamp',           name: 'Palace Lamp',    emoji: '💡', room: 'rp_bed',    floor: 1, x: 114,  y: FLOOR_1_Y, w: 46,  h: 112, capacity: 0, tappable: true, stateKey: 'lampOn' },
        { id: 'bed',            name: 'Royal Four-Post',emoji: '🛏️', room: 'rp_bed',    floor: 1, x: 236,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'dreaming of royal corgis', effects: { energy: 34 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',       name: 'Crown Robes',    emoji: '👑', room: 'rp_bed',    floor: 1, x: 424,  y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'trying on velvet royal robes & tiaras', effects: { fun: 26 }, duration: 5.5, stars: 4 },
        { id: 'harpsichord',    name: 'Royal Spinet',   emoji: '🎼', room: 'rp_music',  floor: 1, x: 760,  y: FLOOR_1_Y, w: 128, h: 138, capacity: 1, tappable: true, action: 'music', verb: 'playing Handel for the palace ball', effects: { fun: 34, social: 16 }, duration: 6.5, stars: 6 },
        { id: 'bookshelf',      name: 'Royal Archives', emoji: '📚', room: 'rp_music',  floor: 1, x: 936,  y: FLOOR_1_Y, w: 80,  h: 138, capacity: 1, tappable: true, action: 'read', verb: 'reading royal decrees & fairy tales', effects: { fun: 22 }, duration: 6, stars: 4 },
        { id: 'easel',          name: 'Portrait Easel', emoji: '🎨', room: 'rp_music',  floor: 1, x: 1068, y: FLOOR_1_Y, w: 78,  h: 138, capacity: 1, tappable: true, action: 'paint', verb: 'painting a royal corgi portrait', effects: { fun: 28 }, duration: 6.5, stars: 5 },
        { id: 'sink',           name: 'Gilded Basin',   emoji: '🪥', room: 'rp_bath',   floor: 1, x: 1200, y: FLOOR_1_Y, w: 74,  h: 132, capacity: 1, tappable: true, stateKey: 'sinkOn', action: 'wash', verb: 'freshening up before the banquet', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',         name: 'Royal Loo',      emoji: '🚽', room: 'rp_bath',   floor: 1, x: 1278, y: FLOOR_1_Y, w: 58,  h: 86,  capacity: 1, tappable: true, action: 'loo', verb: 'using the golden palace loo', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'bath',           name: 'Palace Tub',     emoji: '🫧', room: 'rp_bath',   floor: 1, x: 1396, y: FLOOR_1_Y, w: 144, h: 112, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'soaking in rose-petal bubbles', effects: { hygiene: 42, fun: 16 }, duration: 7, seatOffset: { x: 0, y: -14 } },
        { id: 'shower',         name: 'Royal Shower',   emoji: '🚿', room: 'rp_bath',   floor: 1, x: 1522, y: FLOOR_1_Y, w: 76,  h: 162, capacity: 1, tappable: true, stateKey: 'showerOn', action: 'shower', verb: 'singing in the gilded rain shower', effects: { hygiene: 44, energy: 14 }, duration: 6.0 },
        // Downstairs Crimson-and-Gold Throne Room + State Kitchen + Palace Pool!
        { id: 'fireplace',      name: 'State Hearth',   emoji: '🔥', room: 'rp_throne', floor: 0, x: 174,  y: FLOOR_0_Y, w: 136, h: 152, capacity: 1, tappable: true, action: 'lounge', verb: 'warming by the palace marble hearth', effects: { energy: 22 }, duration: 6 },
        { id: 'throne',         name: 'Golden Throne',  emoji: '👑', room: 'rp_throne', floor: 0, x: 374,  y: FLOOR_0_Y, w: 120, h: 158, capacity: 1, tappable: true, action: 'lounge', verb: 'ruling Mokka Island from the Golden Throne!', effects: { fun: 38, social: 20 }, duration: 6.5, stars: 7, seatOffset: { x: 0, y: -18 } },
        { id: 'palladianTable', name: 'State Banquet',  emoji: '🧁', room: 'rp_throne', floor: 0, x: 786,  y: FLOOR_0_Y, w: 164, h: 116, capacity: 2, action: 'eat', verb: 'hosting afternoon tea & scones', effects: { hunger: 36, social: 24 }, duration: 6.5, stars: 5 },
        { id: 'sofa',           name: 'Drawing Settee', emoji: '🛋️', room: 'rp_throne', floor: 0, x: 1018, y: FLOOR_0_Y, w: 160, h: 108, capacity: 2, action: 'lounge', verb: 'chatting with visiting ambassadors', effects: { energy: 18, social: 20 }, duration: 6.5, petFriendly: true },
        { id: 'fridge',         name: 'Royal Pantry',   emoji: '🍓', room: 'rp_banq',   floor: 0, x: 1226, y: FLOOR_0_Y, w: 92,  h: 158, capacity: 1, tappable: true, stateKey: 'fridgeOpen', action: 'snack', verb: 'grabbing strawberries & cream', effects: { hunger: 32 }, duration: 5 },
        { id: 'stove',          name: 'Banquet Stove',  emoji: '🥞', room: 'rp_banq',   floor: 0, x: 1344, y: FLOOR_0_Y, w: 100, h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'baking royal Victoria sponge cake', effects: { hunger: 30, fun: 20 }, duration: 6.5, stars: 4 },
        { id: 'microwave',      name: 'Royal Microwave',emoji: '♨️', room: 'rp_banq',   floor: 0, x: 1436, y: FLOOR_0_Y, w: 66,  h: 102, capacity: 0, tappable: true, stateKey: 'microwaveOpen' },
        { id: 'bakery',         name: 'Tea Pastry Case',emoji: '🍰', room: 'rp_banq',   floor: 0, x: 1538, y: FLOOR_0_Y, w: 114, h: 118, capacity: 1, tappable: true, action: 'pastry', verb: 'selecting royal macarons & scones', effects: { hunger: 30, fun: 18 }, duration: 5.5, stars: 4 },
        { id: 'pool',           name: 'Palace Pool',    emoji: '🏊', room: 'rp_gard',   floor: 0, x: 1790, y: FLOOR_0_Y, w: 230, h: 118, capacity: 2, tappable: true, action: 'swim', verb: 'swimming in the Buckingham garden pool!', effects: { fun: 40, hygiene: 22 }, duration: 7, petFriendly: true, seatOffset: { x: 0, y: -20 }, stars: 6 },
      ],
      defaultProps: [
        ['cupcake', 766, FLOOR_0_Y - 56, 0], ['latte', 810, FLOOR_0_Y - 56, 0],
        ['crown', 374, FLOOR_0_Y - 58, 0], ['flower', 960, FLOOR_0_Y - 12, 0],
        ['book', 936, FLOOR_1_Y - 96, 1], ['duck', 1785, FLOOR_0_Y - 26, 0],
      ],
    };
  }

  if (venueType === 'botanique') {
    // JARDIN BOTANIQUE DE BRUXELLES (1829 Neoclassical Orangerie & Accurate Botanical Specimens!)
    const LR = 1620;
    return {
      id: 'botanique',
      layout: 'loft',
      loftRight: LR,
      signText: '🌿  JARDIN BOTANIQUE DE BRUXELLES  🌺',
      wingSign: '',
      rooms: [
        { id: 'bt_orc',  name: 'Orchid Gallery', building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f2faf2', stripe: '#e2f2e2', floorColor: '#dfb894', artStyle: 'botanique' },
        { id: 'stairs1', name: 'Iron Stairs',    building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f4faf4', stripe: '#e4f0e4', floorColor: '#d9ae7e' },
        { id: 'bt_herb', name: 'Herbarium Lab',  building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f2faf2', stripe: '#e2f2e2', floorColor: '#dfb894', artStyle: 'botanique' },
        { id: 'bt_palm', name: 'Palm Dome',      building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f0faf2', stripe: '#def0e2', floorColor: '#dfb894', artStyle: 'botanique' },
        { id: 'bt_rot',  name: 'Victoria Rotunda',building:'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#f0faf0', stripe: '#dff0df', floorColor: '#dfb894', artStyle: 'botanique' },
        { id: 'bt_tea',  name: 'Orangerie Café', building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff3e4', stripe: '#ffe3c6', floorColor: '#d4a375', artStyle: 'cafe' },
        { id: 'bt_out',  name: 'Brussels Parterre',building:'outdoor',floor:0,x1: LR,         x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'orchidCase',   name: 'Wardian Orchids', emoji: '🌺', room: 'bt_orc',  floor: 1, x: 204,  y: FLOOR_1_Y, w: 114, h: 148, capacity: 1, tappable: true, action: 'garden', verb: 'misting Phalaenopsis & Nepenthes pitchers', effects: { fun: 28, energy: 10 }, duration: 6, stars: 5 },
        { id: 'monsteraPalm', name: 'Kentia & Monstera',emoji:'🌿', room: 'bt_orc',  floor: 1, x: 406,  y: FLOOR_1_Y, w: 146, h: 158, capacity: 1, tappable: true, action: 'garden', verb: 'tending Howea forsteriana & Monstera deliciosa', effects: { fun: 26 }, duration: 5.5, stars: 4 },
        { id: 'chemLab',      name: 'Botany Bench',    emoji: '🔬', room: 'bt_herb', floor: 1, x: 756,  y: FLOOR_1_Y, w: 134, h: 118, capacity: 1, tappable: true, action: 'experiment', verb: 'studying pollen under the microscope', effects: { fun: 30 }, duration: 6, stars: 5 },
        { id: 'easel',        name: 'Botanical Plate', emoji: '🎨', room: 'bt_herb', floor: 1, x: 924,  y: FLOOR_1_Y, w: 80,  h: 140, capacity: 1, tappable: true, action: 'paint', verb: 'illustrating water-lily botanical plates', effects: { fun: 32 }, duration: 6.5, stars: 6 },
        { id: 'bookshelf',    name: 'Flora Library',   emoji: '📚', room: 'bt_herb', floor: 1, x: 1068, y: FLOOR_1_Y, w: 78,  h: 138, capacity: 1, tappable: true, action: 'read', verb: 'consulting Belgian flora encyclopaedias', effects: { fun: 22 }, duration: 6, stars: 4 },
        { id: 'citrusTree',   name: 'Seville Orange',  emoji: '🍊', room: 'bt_palm', floor: 1, x: 1272, y: FLOOR_1_Y, w: 122, h: 162, capacity: 1, tappable: true, action: 'garden', verb: 'picking fragrant Citrus aurantium oranges', effects: { hunger: 16, fun: 24 }, duration: 5.5, stars: 5 },
        { id: 'monsteraPalm', name: 'Tropical Palms',  emoji: '🌴', room: 'bt_palm', floor: 1, x: 1492, y: FLOOR_1_Y, w: 146, h: 158, capacity: 1, tappable: true, action: 'garden', verb: 'exploring the tropical conservatory dome', effects: { fun: 26 }, duration: 5.5, stars: 4 },
        // Downstairs Giant Victoria Amazonica Water-Lily Rotunda + Orangerie Tea Bar + Garden Pool!
        { id: 'citrusTree',   name: 'Orangerie Citrus',emoji: '🍊', room: 'bt_rot',  floor: 0, x: 184,  y: FLOOR_0_Y, w: 122, h: 162, capacity: 1, tappable: true, action: 'garden', verb: 'harvesting sunny Versailles oranges', effects: { hunger: 16, fun: 24 }, duration: 5.5, stars: 5 },
        { id: 'victoriaLily', name: 'Victoria Lily Pond',emoji:'🪷',room: 'bt_rot',  floor: 0, x: 432,  y: FLOOR_0_Y, w: 224, h: 132, capacity: 2, tappable: true, action: 'explore', verb: 'marvelling at giant Victoria amazonica pads!', effects: { fun: 36, social: 14 }, duration: 6.5, stars: 6 },
        { id: 'monsteraPalm', name: 'Fern & Monstera', emoji: '🌿', room: 'bt_rot',  floor: 0, x: 806,  y: FLOOR_0_Y, w: 146, h: 158, capacity: 1, tappable: true, action: 'garden', verb: 'admiring fenestrated Monstera leaves', effects: { fun: 26 }, duration: 5.5, stars: 4 },
        { id: 'orchidCase',   name: 'Pitcher Terrarium',emoji:'🌺', room: 'bt_rot',  floor: 0, x: 1020, y: FLOOR_0_Y, w: 114, h: 148, capacity: 1, tappable: true, action: 'explore', verb: 'peeking at tropical Nepenthes pitcher plants', effects: { fun: 28 }, duration: 6, stars: 5 },
        { id: 'espresso',     name: 'Botanique Tea',   emoji: '☕', room: 'bt_tea',  floor: 0, x: 1252, y: FLOOR_0_Y, w: 122, h: 120, capacity: 1, tappable: true, action: 'barista', verb: 'brewing jasmine & orange-blossom tea', effects: { energy: 22, fun: 20 }, duration: 5.5, stars: 5 },
        { id: 'bakery',       name: 'Brussels Waffles',emoji: '🧇', room: 'bt_tea',  floor: 0, x: 1424, y: FLOOR_0_Y, w: 114, h: 118, capacity: 1, tappable: true, action: 'pastry', verb: 'picking warm Brussels waffles & fruit', effects: { hunger: 32, fun: 18 }, duration: 5.5, stars: 4 },
        { id: 'table',        name: 'Garden Bistro',   emoji: '🫖', room: 'bt_tea',  floor: 0, x: 1554, y: FLOOR_0_Y, w: 118, h: 98,  capacity: 2, action: 'eat', verb: 'sipping tea under the glass dome', effects: { hunger: 28, social: 20 }, duration: 6 },
        { id: 'pool',         name: 'Botanical Pool',  emoji: '🏊', room: 'bt_out',  floor: 0, x: 1790, y: FLOOR_0_Y, w: 230, h: 118, capacity: 2, tappable: true, action: 'swim', verb: 'splashing in the sunny garden pool!', effects: { fun: 40, hygiene: 22 }, duration: 7, petFriendly: true, seatOffset: { x: 0, y: -20 }, stars: 6 },
      ],
      defaultProps: [
        ['flower', 432, FLOOR_0_Y - 12, 0], ['apple', 184, FLOOR_0_Y - 12, 0],
        ['latte', 1546, FLOOR_0_Y - 52, 0], ['camera', 756, FLOOR_1_Y - 62, 1],
        ['book', 1068, FLOOR_1_Y - 96, 1], ['duck', 1785, FLOOR_0_Y - 26, 0],
      ],
    };
  }

  if (venueType === 'church') {
    // ST. MOKKA VILLAGE CHURCH — GRAND OPEN VAULTED NAVE, CHOIR LOFT BALCONY, PIPE ORGAN & PRIEST AT ALTAR (NOT little rooms!)
    const LR = 1620;
    return {
      id: 'church',
      layout: 'loft',
      loftRight: LR,
      signText: '⛪  ST. MOKKA VILLAGE CHURCH  🔔',
      wingSign: '',
      rooms: [
        { id: 'ch_choir', name: 'Choir & Organ Loft', building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 960,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP,    wall: '#faf4e8', stripe: '#f0e6d2', floorColor: '#d9c6a8', artStyle: 'church' },
        { id: 'ch_vault', name: 'Cathedral Rose Vault',building:'villa', floor: 1, x1: 960,        x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP,    wall: '#faf4e8', stripe: '#f0e6d2', floorColor: '#d9c6a8', artStyle: 'church' },
        { id: 'ch_nave',  name: 'Grand Nave & Altar',  building:'villa', floor: 0, x1: VILLA_LEFT, x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#faf4e8', stripe: '#efe4cf', floorColor: '#d8c5a8', artStyle: 'church' },
        { id: 'ch_yard',  name: 'Churchyard Garden',   building:'outdoor',floor:0, x1: LR,         x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        // Choir Loft & Organ Balcony (Upstairs)
        { id: 'stageMic',  name: 'Choir Stalls',    emoji: '🎵', room: 'ch_choir', floor: 1, x: 256,  y: FLOOR_1_Y, w: 150, h: 120, capacity: 3, tappable: true, action: 'choir', verb: 'singing joyful church choir harmonies ♪♫', effects: { fun: 32, social: 24 }, duration: 7.5, stars: 5 },
        { id: 'organ',     name: 'Cathedral Organ', emoji: '🎹', room: 'ch_choir', floor: 1, x: 750,  y: FLOOR_1_Y, w: 128, h: 162, capacity: 1, tappable: true, action: 'music', verb: 'playing soaring Bach cathedral organ music', effects: { fun: 36, social: 14 }, duration: 7.5, stars: 6 },
        { id: 'schoolBell',name: 'Steeple Bell',    emoji: '🔔', room: 'ch_vault', floor: 1, x: 1120, y: FLOOR_1_Y, w: 72,  h: 112, capacity: 0, tappable: true },
        { id: 'bookshelf', name: 'Hymnals & Choir', emoji: '📚', room: 'ch_vault', floor: 1, x: 1420, y: FLOOR_1_Y, w: 80,  h: 138, capacity: 1, tappable: true, action: 'read', verb: 'selecting Sunday choir hymn books', effects: { fun: 22, energy: 8 }, duration: 6, stars: 3 },
        // Grand Open Nave: 3 Rows of Carved Oak Congregation Pews + Chancel + Pulpit & High Altar!
        { id: 'altarPews', name: 'Front Pews',      emoji: '⛪', room: 'ch_nave',  floor: 0, x: 280,  y: FLOOR_0_Y, w: 184, h: 134, capacity: 3, tappable: true, action: 'attend', verb: 'attending Sunday service in the oak pews', effects: { energy: 26, social: 22, fun: 18 }, duration: 8, stars: 5 },
        { id: 'pewBench',  name: 'Middle Pews',     emoji: '🪵', room: 'ch_nave',  floor: 0, x: 650,  y: FLOOR_0_Y, w: 184, h: 110, capacity: 3, action: 'attend', verb: 'listening peacefully to the choir & sermon', effects: { energy: 24, social: 20, fun: 18 }, duration: 8 },
        { id: 'pewBench2', name: 'Sanctuary Pews',  emoji: '🪵', room: 'ch_nave',  floor: 0, x: 960,  y: FLOOR_0_Y, w: 184, h: 110, capacity: 3, action: 'attend', verb: 'singing along with the village choir', effects: { energy: 24, social: 20, fun: 18 }, duration: 8 },
        { id: 'lectern',   name: 'Pulpit & Altar',  emoji: '🕯️', room: 'ch_nave',  floor: 0, x: 1240, y: FLOOR_0_Y, w: 160, h: 148, capacity: 1, tappable: true, action: 'preach', verb: 'delivering a warm joyful village sermon!', effects: { social: 28, fun: 24 }, duration: 8, stars: 6 },
        { id: 'harpsichord',name:'Chancel Clavier', emoji: '🎼', room: 'ch_nave',  floor: 0, x: 1490, y: FLOOR_0_Y, w: 124, h: 136, capacity: 1, tappable: true, action: 'music', verb: 'accompanying the village choir', effects: { fun: 32, social: 14 }, duration: 6.5, stars: 5 },
        { id: 'flowers',   name: 'Churchyard Roses',emoji: '🌷', room: 'ch_yard',  floor: 0, x: 1790, y: FLOOR_0_Y, w: 118, h: 76,  capacity: 1, tappable: true, action: 'garden', verb: 'arranging fresh churchyard lilies & roses', effects: { fun: 22 }, duration: 5.5, stars: 4 },
      ],
      defaultProps: [
        ['candle', 1270, FLOOR_0_Y - 68, 0],
        ['book', 320, FLOOR_0_Y - 68, 0], ['flower', 1420, FLOOR_0_Y - 12, 0],
        ['peaceDove', 780, FLOOR_1_Y - 134, 1],
      ],
    };
  }

  if (venueType === 'panopticon') {
    // JEREMY BENTHAM'S PANOPTICON PRISON (Comical Paddington-style Circular Inspection Watchtower & Escape Cells!)
    const LR = 1620;
    return {
      id: 'panopticon',
      layout: 'loft',
      loftRight: LR,
      signText: '🔭  BENTHAM’S PANOPTICON  🗝️',
      wingSign: '',
      rooms: [
        { id: 'pn_c1',   name: 'Cell Block A',   building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f5eadb', stripe: '#eadbc5', floorColor: '#cfc5b8', artStyle: 'panopticon' },
        { id: 'stairs1', name: 'Iron Stairs',    building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f0e4d4', stripe: '#e5d6c2', floorColor: '#c9bfb2' },
        { id: 'pn_c2',   name: 'Cell Block B',   building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f5eadb', stripe: '#eadbc5', floorColor: '#cfc5b8', artStyle: 'panopticon' },
        { id: 'pn_lib',  name: 'Escape Library', building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f2e8d8', stripe: '#e6d8c3', floorColor: '#c9bfb2', artStyle: 'panopticon' },
        { id: 'pn_rot',  name: 'Central Rotunda',building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#f5eadb', stripe: '#e8d8c0', floorColor: '#cfc5b8', artStyle: 'panopticon' },
        { id: 'pn_mess', name: 'Marmalade Mess', building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff2e0', stripe: '#f5e1c6', floorColor: '#d9cbb8', artStyle: 'kitchen' },
        { id: 'pn_yard', name: 'Exercise Yard',  building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'bed',        name: 'Cosy Bunk A',     emoji: '🛏️', room: 'pn_c1',   floor: 1, x: 224,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'plotting a silly marmalade breakout', effects: { energy: 30 }, duration: 7.5, seatOffset: { x: 0, y: -22 } },
        { id: 'toilet',     name: 'Cell Loo',        emoji: '🚽', room: 'pn_c1',   floor: 1, x: 432,  y: FLOOR_1_Y, w: 62,  h: 86,  capacity: 1, tappable: true, action: 'loo', verb: 'using the shiny tin loo', effects: { hygiene: 14 }, duration: 3.5 },
        { id: 'bed',        name: 'Cosy Bunk B',     emoji: '🛏️', room: 'pn_c2',   floor: 1, x: 774,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'napping under striped blankets', effects: { energy: 30 }, duration: 7.5, seatOffset: { x: 0, y: -22 } },
        { id: 'tv',         name: 'Rec-Room TV',     emoji: '📺', room: 'pn_c2',   floor: 1, x: 998,  y: FLOOR_1_Y, w: 108, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching comedy heist cartoons', effects: { fun: 30 }, duration: 6 },
        { id: 'secretDoor', name: 'Secret Escape!',  emoji: '🗝️', room: 'pn_lib',  floor: 1, x: 1272, y: FLOOR_1_Y, w: 112, h: 152, capacity: 1, tappable: true, action: 'secret', verb: 'finding the secret escape tunnel!', effects: { fun: 38 }, duration: 6, stars: 7 },
        { id: 'computer',   name: 'Warden Console',  emoji: '🖥️', room: 'pn_lib',  floor: 1, x: 1480, y: FLOOR_1_Y, w: 112, h: 118, capacity: 1, tappable: true, stateKey: 'pcOn', action: 'gaming', verb: 'checking silly CCTV cameras', effects: { fun: 32 }, duration: 6, stars: 5 },
        // Downstairs Jeremy Bentham Central Watchtower Rotunda + Marmalade Mess Hall + Basketball Yard!
        { id: 'watchtower', name: 'Bentham Tower',   emoji: '🔭', room: 'pn_rot',  floor: 0, x: 356,  y: FLOOR_0_Y, w: 142, h: 196, capacity: 1, tappable: true, action: 'explore', verb: 'peeking through Bentham’s brass spyglass!', effects: { fun: 36, social: 14 }, duration: 6.5, stars: 7 },
        { id: 'sofa',       name: 'Visiting Lounge', emoji: '🛋️', room: 'pn_rot',  floor: 0, x: 794,  y: FLOOR_0_Y, w: 164, h: 108, capacity: 2, action: 'lounge', verb: 'chatting in the rotunda visiting lounge', effects: { social: 24, energy: 16 }, duration: 6.5, petFriendly: true },
        { id: 'piano',      name: 'Talent Piano',    emoji: '🎹', room: 'pn_rot',  floor: 0, x: 1018, y: FLOOR_0_Y, w: 124, h: 124, capacity: 1, tappable: true, action: 'music', verb: 'rehearsing the prison talent show', effects: { fun: 34, social: 16 }, duration: 6.5, stars: 5 },
        { id: 'stove',      name: 'Marmalade Stove', emoji: '🍊', room: 'pn_mess', floor: 0, x: 1272, y: FLOOR_0_Y, w: 100, h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'cooking Paddington marmalade sandwiches!', effects: { hunger: 36, fun: 22 }, duration: 6.5, stars: 5 },
        { id: 'table',      name: 'Mess Table',      emoji: '🥪', room: 'pn_mess', floor: 0, x: 1492, y: FLOOR_0_Y, w: 126, h: 100, capacity: 2, action: 'eat', verb: 'feasting on warm toast & marmalade', effects: { hunger: 34, social: 18 }, duration: 6 },
        { id: 'hoop',       name: 'Yard Hoops',      emoji: '🏀', room: 'pn_yard', floor: 0, x: 1790, y: FLOOR_0_Y, w: 108, h: 164, capacity: 1, tappable: true, action: 'sports', verb: 'shooting hoops in the sunny yard', effects: { fun: 34, energy: -6 }, duration: 6, stars: 5 },
      ],
      defaultProps: [
        ['goldKey', 356, FLOOR_0_Y - 12, 0], ['toast', 1480, FLOOR_0_Y - 52, 0],
        ['cupcake', 1518, FLOOR_0_Y - 52, 0], ['ball', 1764, FLOOR_0_Y - 12, 0],
        ['book', 1272, FLOOR_1_Y - 12, 1],
      ],
    };
  }

  if (venueType === 'dracula') {
    // DRACULA'S HILLTOP GOTHIC CASTLE (3-Storey Fortress + Underground Skeleton Crypt + Phasing Ghosts + Cauldron!)
    const baseH = getVenueConfig('haunted');
    const dracRooms = baseH.rooms.map(r => {
      if (r.id === 'r_dn_l') return { ...r, name: 'Dracula Hall', artStyle: 'dracula' };
      if (r.id === 'r_dn_r') return { ...r, name: 'Vampire Organ', artStyle: 'dracula' };
      return r;
    });
    return {
      ...baseH,
      id: 'dracula',
      signText: '🧛  CASTLE DRACULA  🦇',
      wingSign: '🔮  MOON TOWER  🕯️',
      rooms: dracRooms,
    };
  }

  if (venueType === 'palladian') {
    // ANDREA PALLADIO'S VILLA ROTONDA (Venetian Renaissance Salon, Harpsichord, Marble Banquet, Cypress Pool!)
    const LR = 1620;
    return {
      id: 'palladian',
      layout: 'loft',
      loftRight: LR,
      signText: '🏛️  VILLA ROTONDA PALLADIANA  🇮🇹',
      wingSign: '',
      rooms: [
        { id: 'p_bed',   name: 'Venetian Suite', building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff4ea', stripe: '#f7e5d4', floorColor: '#e5c4a1', artStyle: 'palladian' },
        { id: 'stairs1', name: 'Loggia',         building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff8ee', stripe: '#f2e4cf', floorColor: '#e0c09e' },
        { id: 'p_lib',   name: 'Music Rotonda',  building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff3e6', stripe: '#f5e1cc', floorColor: '#e6c5a3', artStyle: 'palladian' },
        { id: 'p_spa',   name: 'Marble Baths',   building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#edf7f5', stripe: '#d9eeea', floorColor: '#d4e6e2', artStyle: 'bath' },
        { id: 'p_salon', name: 'Grand Salon',    building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff2e4', stripe: '#f5dec8', floorColor: '#e6c3a1', artStyle: 'palladian' },
        { id: 'p_kitch', name: 'Tuscan Kitchen', building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff6e0', stripe: '#fae8c3', floorColor: '#ebd4b0', artStyle: 'kitchen' },
        { id: 'p_pool',  name: 'Cypress Pool',   building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'lamp',           name: 'Gilded Lamp',      emoji: '💡', room: 'p_bed',   floor: 1, x: 114,  y: FLOOR_1_Y, w: 46,  h: 112, capacity: 0, tappable: true, stateKey: 'lampOn' },
        { id: 'bed',            name: 'Silk Canopy Bed',  emoji: '🛏️', room: 'p_bed',   floor: 1, x: 236,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'napping in the Venetian suite', effects: { energy: 32 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',       name: 'Ballroom Closet',  emoji: '👗', room: 'p_bed',   floor: 1, x: 424,  y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'trying on Renaissance masquerade looks', effects: { fun: 20 }, duration: 5.5, stars: 3 },
        { id: 'harpsichord',    name: 'Harpsichord',      emoji: '🎼', room: 'p_lib',   floor: 1, x: 760,  y: FLOOR_1_Y, w: 128, h: 138, capacity: 1, tappable: true, action: 'music', verb: 'playing Vivaldi on the painted harpsichord', effects: { fun: 34, social: 14 }, duration: 6.5, stars: 6 },
        { id: 'bookshelf',      name: 'Palladio Library', emoji: '📚', room: 'p_lib',   floor: 1, x: 936,  y: FLOOR_1_Y, w: 80,  h: 138, capacity: 1, tappable: true, action: 'read', verb: 'sketching classical villa plans', effects: { fun: 22 }, duration: 6, stars: 4 },
        { id: 'easel',          name: 'Fresco Easel',     emoji: '🎨', room: 'p_lib',   floor: 1, x: 1068, y: FLOOR_1_Y, w: 78,  h: 138, capacity: 1, tappable: true, action: 'paint', verb: 'painting Italian landscape frescoes', effects: { fun: 28 }, duration: 6.5, stars: 5 },
        { id: 'sink',           name: 'Marble Vanity',    emoji: '🪥', room: 'p_spa',   floor: 1, x: 1200, y: FLOOR_1_Y, w: 74,  h: 132, capacity: 1, tappable: true, stateKey: 'sinkOn', action: 'wash', verb: 'freshening up at the marble basin', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',         name: 'Villa Loo',        emoji: '🚽', room: 'p_spa',   floor: 1, x: 1278, y: FLOOR_1_Y, w: 58,  h: 86,  capacity: 1, tappable: true, action: 'loo', verb: 'using the villa restroom', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'bath',           name: 'Roman Bath',       emoji: '🫧', room: 'p_spa',   floor: 1, x: 1396, y: FLOOR_1_Y, w: 144, h: 112, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'relaxing in the warm marble bath', effects: { hygiene: 40, fun: 16 }, duration: 7, seatOffset: { x: 0, y: -14 } },
        { id: 'shower',         name: 'Marble Shower',    emoji: '🚿', room: 'p_spa',   floor: 1, x: 1522, y: FLOOR_1_Y, w: 76,  h: 162, capacity: 1, tappable: true, stateKey: 'showerOn', action: 'shower', verb: 'singing in the Palladian rain shower', effects: { hygiene: 44, energy: 14 }, duration: 6.0 },
        // Downstairs Grand Salon + Tuscan Kitchen + Cypress Swimming Pool!
        { id: 'fireplace',      name: 'Villa Hearth',     emoji: '🔥', room: 'p_salon', floor: 0, x: 178,  y: FLOOR_0_Y, w: 136, h: 152, capacity: 1, tappable: true, action: 'lounge', verb: 'warming by the grand stone hearth', effects: { energy: 22, fun: 18 }, duration: 6.5, stars: 4 },
        { id: 'palladianTable', name: 'Marble Banquet',   emoji: '🍇', room: 'p_salon', floor: 0, x: 404,  y: FLOOR_0_Y, w: 164, h: 116, capacity: 2, action: 'eat', verb: 'feasting on Venetian grapes & gelato', effects: { hunger: 36, social: 22 }, duration: 6.5, stars: 4 },
        { id: 'sofa',           name: 'Salon Settee',     emoji: '🛋️', room: 'p_salon', floor: 0, x: 758,  y: FLOOR_0_Y, w: 166, h: 108, capacity: 2, action: 'lounge', verb: 'lounging in the frescoed grand salon', effects: { energy: 18, social: 18 }, duration: 7, petFriendly: true },
        { id: 'tv',             name: 'Cinema Cabinet',   emoji: '📺', room: 'p_salon', floor: 0, x: 966,  y: FLOOR_0_Y, w: 108, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching Italian cartoons', effects: { fun: 28, social: 10 }, duration: 6.5 },
        { id: 'fridge',         name: 'Gelato Fridge',    emoji: '🍦', room: 'p_kitch', floor: 0, x: 1226, y: FLOOR_0_Y, w: 92,  h: 158, capacity: 1, tappable: true, stateKey: 'fridgeOpen', action: 'snack', verb: 'grabbing fresh berries & gelato', effects: { hunger: 32 }, duration: 5 },
        { id: 'stove',          name: 'Pasta Stove',      emoji: '🍕', room: 'p_kitch', floor: 0, x: 1344, y: FLOOR_0_Y, w: 100, h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'baking wood-fired pizza & pastries', effects: { hunger: 30, fun: 20 }, duration: 6.5, stars: 4 },
        { id: 'microwave',      name: 'Villa Microwave',  emoji: '♨️', room: 'p_kitch', floor: 0, x: 1432, y: FLOOR_0_Y, w: 66,  h: 102, capacity: 0, tappable: true, stateKey: 'microwaveOpen' },
        { id: 'espresso',       name: 'Espresso Bar',     emoji: '☕', room: 'p_kitch', floor: 0, x: 1536, y: FLOOR_0_Y, w: 120, h: 120, capacity: 1, tappable: true, action: 'barista', verb: 'pulling silky Veneto cappuccinos', effects: { energy: 24, fun: 18 }, duration: 5.5, stars: 5 },
        { id: 'pool',           name: 'Cypress Swim Pool',emoji: '🏊', room: 'p_pool',  floor: 0, x: 1790, y: FLOOR_0_Y, w: 230, h: 118, capacity: 2, tappable: true, action: 'swim', verb: 'splashing in the sunlit Italian pool!', effects: { fun: 40, hygiene: 22, energy: 8 }, duration: 7, petFriendly: true, seatOffset: { x: 0, y: -20 }, stars: 6 },
      ],
      defaultProps: [
        ['pizza', 384, FLOOR_0_Y - 56, 0], ['icecream', 428, FLOOR_0_Y - 56, 0],
        ['latte', 1520, FLOOR_0_Y - 62, 0], ['flower', 748, FLOOR_0_Y - 12, 0],
        ['book', 936, FLOOR_1_Y - 96, 1], ['camera', 210, FLOOR_1_Y - 42, 1],
        ['duck', 1785, FLOOR_0_Y - 26, 0],
      ],
    };
  }

  if (venueType === 'hundertwasser') {
    // VIENNA HUNDERTWASSER HOUSE (Undulating Mosaic Interior, Golden Onion Domes, Tree-Tenants, Mosaic Tub & Pool!)
    const LR = 1620;
    return {
      id: 'hundertwasser',
      layout: 'loft',
      loftRight: LR,
      signText: '🌈  HUNDERTWASSER HOUSE VIENNA  🌳',
      wingSign: '',
      rooms: [
        { id: 'hw_bed',  name: 'Tree-Tenant Room', building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff4e0', stripe: '#f7e5c6', floorColor: '#d9ab7e', artStyle: 'hundertwasser' },
        { id: 'stairs1', name: 'Spiral Landing',   building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff8ea', stripe: '#f2e0c4', floorColor: '#d9ae7e' },
        { id: 'hw_art',  name: 'Mosaic Atelier',   building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff2dc', stripe: '#f5dec0', floorColor: '#d9ab7e', artStyle: 'hundertwasser' },
        { id: 'hw_bath', name: 'Mosaic Bath',      building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#eef7fa', stripe: '#d6ecf5', floorColor: '#d6b08a', artStyle: 'hundertwasser' },
        { id: 'hw_hall', name: 'Rainbow Salon',    building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff3df', stripe: '#f5dfc0', floorColor: '#d6a472', artStyle: 'hundertwasser' },
        { id: 'hw_cafe', name: 'Vienna Café',      building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff2e2', stripe: '#ffe3c4', floorColor: '#d4a375', artStyle: 'cafe' },
        { id: 'hw_pool', name: 'Garden Pool',      building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'lamp',       name: 'Spiral Lamp',     emoji: '💡', room: 'hw_bed',  floor: 1, x: 114,  y: FLOOR_1_Y, w: 46,  h: 112, capacity: 0, tappable: true, stateKey: 'lampOn' },
        { id: 'bed',        name: 'Patchwork Bed',   emoji: '🛏️', room: 'hw_bed',  floor: 1, x: 236,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'dreaming of golden onion domes', effects: { energy: 32 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',   name: 'Rainbow Closet',  emoji: '👗', room: 'hw_bed',  floor: 1, x: 424,  y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'mixing bold Viennese colours', effects: { fun: 22 }, duration: 5.5, stars: 3 },
        { id: 'easel',      name: 'Spiral Canvas',   emoji: '🎨', room: 'hw_art',  floor: 1, x: 744,  y: FLOOR_1_Y, w: 80,  h: 140, capacity: 1, tappable: true, action: 'paint', verb: 'painting joyful Hundertwasser spirals', effects: { fun: 34 }, duration: 6.5, stars: 6 },
        { id: 'computer',   name: 'Design Desk',     emoji: '🖥️', room: 'hw_art',  floor: 1, x: 924,  y: FLOOR_1_Y, w: 112, h: 118, capacity: 1, tappable: true, stateKey: 'pcOn', action: 'gaming', verb: 'designing crazy eco-towers on the PC', effects: { fun: 34 }, duration: 6.5, stars: 5 },
        { id: 'bookshelf',  name: 'Art Bookshelf',   emoji: '📚', room: 'hw_art',  floor: 1, x: 1074, y: FLOOR_1_Y, w: 76,  h: 136, capacity: 1, tappable: true, action: 'read', verb: 'flipping through architecture books', effects: { fun: 22 }, duration: 6, stars: 3 },
        { id: 'sink',       name: 'Tiled Basin',     emoji: '🪥', room: 'hw_bath', floor: 1, x: 1196, y: FLOOR_1_Y, w: 74,  h: 132, capacity: 1, tappable: true, stateKey: 'sinkOn', action: 'wash', verb: 'splashing at the mosaic basin', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',     name: 'Mosaic Loo',      emoji: '🚽', room: 'hw_bath', floor: 1, x: 1272, y: FLOOR_1_Y, w: 56,  h: 86,  capacity: 1, tappable: true, action: 'loo', verb: 'using the colourful tiled loo', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'mosaicTub',  name: 'Mosaic Swan Tub', emoji: '🫧', room: 'hw_bath', floor: 1, x: 1396, y: FLOOR_1_Y, w: 154, h: 134, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'soaking in the rainbow mosaic tub!', effects: { hygiene: 44, fun: 24 }, duration: 7.5, seatOffset: { x: 0, y: -18 }, stars: 5 },
        { id: 'shower',     name: 'Mosaic Shower',   emoji: '🚿', room: 'hw_bath', floor: 1, x: 1524, y: FLOOR_1_Y, w: 76,  h: 162, capacity: 1, tappable: true, stateKey: 'showerOn', action: 'shower', verb: 'splashing in the rainbow mosaic shower', effects: { hygiene: 44, fun: 14 }, duration: 6.0 },
        // Downstairs Rainbow Salon + Vienna Café + Garden Pool!
        { id: 'piano',      name: 'Vienna Piano',    emoji: '🎹', room: 'hw_hall', floor: 0, x: 196,  y: FLOOR_0_Y, w: 128, h: 126, capacity: 1, tappable: true, action: 'music', verb: 'playing lively Mozart & Strauss tunes', effects: { fun: 34, social: 16 }, duration: 6.5, stars: 5 },
        { id: 'sofa',       name: 'Cosy Sofa',       emoji: '🛋️', room: 'hw_hall', floor: 0, x: 406,  y: FLOOR_0_Y, w: 166, h: 108, capacity: 2, action: 'lounge', verb: 'chilling among indoor forest plants', effects: { energy: 18, social: 18 }, duration: 7, petFriendly: true },
        { id: 'tv',         name: 'Retro TV',        emoji: '📺', room: 'hw_hall', floor: 0, x: 764,  y: FLOOR_0_Y, w: 108, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching colourful animated shorts', effects: { fun: 28 }, duration: 6.5 },
        { id: 'radio',      name: 'Vinyl Corner',    emoji: '🎵', room: 'hw_hall', floor: 0, x: 938,  y: FLOOR_0_Y, w: 78,  h: 98,  capacity: 2, tappable: true, stateKey: 'radioOn', action: 'dance', verb: 'dancing on the undulating floorboards', effects: { fun: 32, social: 14 }, duration: 6.5, stars: 3 },
        { id: 'catTree',    name: 'Cat Condo',       emoji: '🐾', room: 'hw_hall', floor: 0, x: 1068, y: FLOOR_0_Y, w: 80,  h: 130, capacity: 1, action: 'catnap', verb: 'perching in the mosaic lounge', effects: { energy: 24, fun: 16 }, duration: 7, petOnly: true, petFriendly: true, seatOffset: { x: 0, y: -64 } },
        { id: 'espresso',   name: 'Melange Bar',     emoji: '☕', room: 'hw_cafe', floor: 0, x: 1252, y: FLOOR_0_Y, w: 122, h: 120, capacity: 1, tappable: true, action: 'barista', verb: 'frothing Viennese hot chocolate', effects: { energy: 22, fun: 20 }, duration: 5.5, stars: 5 },
        { id: 'bakery',     name: 'Strudel Case',    emoji: '🧁', room: 'hw_cafe', floor: 0, x: 1430, y: FLOOR_0_Y, w: 114, h: 118, capacity: 1, tappable: true, action: 'pastry', verb: 'picking warm Sachertorte & croissants', effects: { hunger: 32, fun: 18 }, duration: 5.5, stars: 4 },
        { id: 'table',      name: 'Café Table',      emoji: '🥐', room: 'hw_cafe', floor: 0, x: 1554, y: FLOOR_0_Y, w: 118, h: 98,  capacity: 2, action: 'eat', verb: 'enjoying Vienna pastries', effects: { hunger: 32, social: 18 }, duration: 6 },
        { id: 'pool',       name: 'Garden Swim Pool',emoji: '🏊', room: 'hw_pool', floor: 0, x: 1790, y: FLOOR_0_Y, w: 230, h: 118, capacity: 2, tappable: true, action: 'swim', verb: 'splashing in the courtyard pool!', effects: { fun: 40, hygiene: 22, energy: 8 }, duration: 7, petFriendly: true, seatOffset: { x: 0, y: -20 }, stars: 6 },
      ],
      defaultProps: [
        ['croissant', 1540, FLOOR_0_Y - 52, 0], ['cupcake', 1574, FLOOR_0_Y - 52, 0],
        ['plant', 310, FLOOR_0_Y - 12, 0], ['flower', 850, FLOOR_0_Y - 12, 0],
        ['ukulele', 686, FLOOR_0_Y - 12, 0], ['duck', 1785, FLOOR_0_Y - 26, 0],
        ['camera', 1070, FLOOR_1_Y - 96, 1],
      ],
    };
  }

  if (venueType === 'bauhaus') {
    // LE CORBUSIER VILLA SAVOYE / BAUHAUS MODERNIST VILLA (Ribbon Windows, Chrome Sofa, Curved Solarium & Beach Pool!)
    const LR = 1620;
    return {
      id: 'bauhaus',
      layout: 'loft',
      loftRight: LR,
      signText: '🟦  BAUHAUS & VILLA SAVOYE  🟨',
      wingSign: '',
      rooms: [
        { id: 'bh_bed',  name: 'Solarium Suite', building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fafafa', stripe: '#f0f0f0', floorColor: '#e8e2d8', artStyle: 'bauhaus' },
        { id: 'stairs1', name: 'Ramp Gallery',   building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f7f7f7', stripe: '#ececec', floorColor: '#e2dcd2' },
        { id: 'bh_des',  name: 'Bauhaus Studio', building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fafafa', stripe: '#efefef', floorColor: '#e8e2d8', artStyle: 'bauhaus' },
        { id: 'bh_spa',  name: 'Terrazzo Spa',   building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f2f9fb', stripe: '#e4f2f7', floorColor: '#dfe8eb', artStyle: 'bath' },
        { id: 'bh_gal',  name: 'Modernist Hall', building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fafafa', stripe: '#f0f0f0', floorColor: '#e6dfd5', artStyle: 'bauhaus' },
        { id: 'bh_kit',  name: 'Clean Kitchen',  building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fcfaf5', stripe: '#f5efe4', floorColor: '#e8dfd3', artStyle: 'kitchen' },
        { id: 'bh_pool', name: 'Poolside Deck',  building: 'outdoor',floor: 0, x1: LR,        x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'lamp',        name: 'Chrome Lamp',     emoji: '💡', room: 'bh_bed',  floor: 1, x: 114,  y: FLOOR_1_Y, w: 46,  h: 112, capacity: 0, tappable: true, stateKey: 'lampOn' },
        { id: 'bed',         name: 'Modernist Bed',   emoji: '🛏️', room: 'bh_bed',  floor: 1, x: 236,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'resting by the ribbon windows', effects: { energy: 32 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',    name: 'Studio Closet',   emoji: '👗', room: 'bh_bed',  floor: 1, x: 424,  y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'styling crisp modernist outfits', effects: { fun: 20 }, duration: 5.5, stars: 3 },
        { id: 'computer',    name: 'Design PC',       emoji: '🖥️', room: 'bh_des',  floor: 1, x: 752,  y: FLOOR_1_Y, w: 112, h: 118, capacity: 1, tappable: true, stateKey: 'pcOn', action: 'gaming', verb: 'building geometric worlds on the PC', effects: { fun: 36 }, duration: 6.5, stars: 5 },
        { id: 'easel',       name: 'Mondrian Easel',  emoji: '🎨', room: 'bh_des',  floor: 1, x: 920,  y: FLOOR_1_Y, w: 80,  h: 140, capacity: 1, tappable: true, action: 'paint', verb: 'painting red, yellow & blue Bauhaus art', effects: { fun: 32 }, duration: 6.5, stars: 5 },
        { id: 'bookshelf',   name: 'Design Archive',  emoji: '📚', room: 'bh_des',  floor: 1, x: 1068, y: FLOOR_1_Y, w: 76,  h: 136, capacity: 1, tappable: true, action: 'read', verb: 'studying Le Corbusier blueprints', effects: { fun: 22 }, duration: 6, stars: 4 },
        { id: 'sink',        name: 'Terrazzo Sink',   emoji: '🪥', room: 'bh_spa',  floor: 1, x: 1200, y: FLOOR_1_Y, w: 74,  h: 132, capacity: 1, tappable: true, stateKey: 'sinkOn', action: 'wash', verb: 'freshening up at the clean sink', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',      name: 'Studio Loo',      emoji: '🚽', room: 'bh_spa',  floor: 1, x: 1278, y: FLOOR_1_Y, w: 58,  h: 86,  capacity: 1, tappable: true, action: 'loo', verb: 'using the minimalist loo', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'bath',        name: 'Sunlit Bath',     emoji: '🫧', room: 'bh_spa',  floor: 1, x: 1396, y: FLOOR_1_Y, w: 144, h: 112, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'soaking under the sky terrace', effects: { hygiene: 40, fun: 16 }, duration: 7, seatOffset: { x: 0, y: -14 } },
        { id: 'shower',      name: 'Glass Shower',    emoji: '🚿', room: 'bh_spa',  floor: 1, x: 1522, y: FLOOR_1_Y, w: 76,  h: 162, capacity: 1, tappable: true, stateKey: 'showerOn', action: 'shower', verb: 'refreshing in the glass walk-in shower', effects: { hygiene: 44, energy: 14 }, duration: 6.0 },
        // Downstairs Modernist Gallery + Clean Kitchen + Turquoise Pool Deck!
        { id: 'bauhausSofa', name: 'Bauhaus Lounge',  emoji: '🛋️', room: 'bh_gal',  floor: 0, x: 240,  y: FLOOR_0_Y, w: 174, h: 108, capacity: 2, action: 'lounge', verb: 'relaxing on the chrome Bauhaus sofa', effects: { energy: 22, social: 18 }, duration: 7, petFriendly: true },
        { id: 'tv',          name: 'Retro TV',        emoji: '📺', room: 'bh_gal',  floor: 0, x: 454,  y: FLOOR_0_Y, w: 108, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching cartoons in the gallery', effects: { fun: 28 }, duration: 6.5 },
        { id: 'piano',       name: 'Gallery Piano',   emoji: '🎹', room: 'bh_gal',  floor: 0, x: 780,  y: FLOOR_0_Y, w: 126, h: 124, capacity: 1, tappable: true, action: 'music', verb: 'playing jazz chords in the loft', effects: { fun: 34, social: 14 }, duration: 6.5, stars: 5 },
        { id: 'radio',       name: 'Hi-Fi Turntable', emoji: '🎵', room: 'bh_gal',  floor: 0, x: 966,  y: FLOOR_0_Y, w: 78,  h: 98,  capacity: 2, tappable: true, stateKey: 'radioOn', action: 'dance', verb: 'spinning Bauhaus vinyl records', effects: { fun: 30, social: 14 }, duration: 6.5, stars: 3 },
        { id: 'fridge',      name: 'Mint Fridge',     emoji: '🍓', room: 'bh_kit',  floor: 0, x: 1226, y: FLOOR_0_Y, w: 92,  h: 158, capacity: 1, tappable: true, stateKey: 'fridgeOpen', action: 'snack', verb: 'grabbing sushi & boba', effects: { hunger: 32 }, duration: 5 },
        { id: 'stove',       name: 'Chef Stove',      emoji: '🥞', room: 'bh_kit',  floor: 0, x: 1366, y: FLOOR_0_Y, w: 100, h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'cooking brunch in the sunlit kitchen', effects: { hunger: 28, fun: 18 }, duration: 6.5, stars: 4 },
        { id: 'table',       name: 'Dining Table',    emoji: '🥐', room: 'bh_kit',  floor: 0, x: 1528, y: FLOOR_0_Y, w: 126, h: 100, capacity: 2, action: 'eat', verb: 'sharing sushi & espresso', effects: { hunger: 34, social: 18 }, duration: 6.5 },
        { id: 'pool',        name: 'Turquoise Pool',  emoji: '🏊', room: 'bh_pool', floor: 0, x: 1790, y: FLOOR_0_Y, w: 230, h: 118, capacity: 2, tappable: true, action: 'swim', verb: 'doing laps in the modernist pool!', effects: { fun: 42, hygiene: 22, energy: 8 }, duration: 7, petFriendly: true, seatOffset: { x: 0, y: -20 }, stars: 6 },
      ],
      defaultProps: [
        ['sushi', 1510, FLOOR_0_Y - 52, 0], ['boba', 1554, FLOOR_0_Y - 52, 0],
        ['gamepad', 752, FLOOR_1_Y - 48, 1], ['camera', 454, FLOOR_0_Y - 44, 0],
        ['plant', 686, FLOOR_0_Y - 12, 0], ['duck', 1785, FLOOR_0_Y - 26, 0],
      ],
    };
  }

  if (venueType === 'loft') {
    // WIDE OPEN-PLAN 2-STOREY HOLIDAY GLASS LOFT (totally different silhouette & proportions from 4-box Villa!)
    const LOFT_RIGHT = 1680;
    return {
      id: 'loft',
      layout: 'loft',
      loftRight: LOFT_RIGHT,
      signText: '✨  MANON’S HOLIDAY LOFT  🎄',
      wingSign: '',
      rooms: [
        { id: 'l_bed',   name: 'Cloud Suite',   building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,        y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff0f5', stripe: '#ffdde9', floorColor: '#e5be91', artStyle: 'bedroom' },
        { id: 'stairs1', name: 'Gallery',       building: 'villa', floor: 1, x1: 536,        x2: 642,        y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff8ea', stripe: '#f5e7ce', floorColor: '#d9ae7e' },
        { id: 'l_studio',name: 'Music & Game Loft',building:'villa',floor: 1, x1: 642,        x2: 1180,       y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#f2ebff', stripe: '#e4d8ff', floorColor: '#dfb88b', artStyle: 'living' },
        { id: 'l_spa',   name: 'Glass Spa',     building: 'villa', floor: 1, x1: 1180,       x2: LOFT_RIGHT, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#e6faf5', stripe: '#cef2e9', floorColor: '#c3e5df', artStyle: 'bath' },
        // ONE HUGE OPEN-PLAN DOWNSTAIRS GREAT ROOM + HEARTH + KITCHEN!
        { id: 'l_great', name: 'Holiday Great Room', building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1180,  y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff3e8', stripe: '#ffe5d4', floorColor: '#d6a472', artStyle: 'living' },
        { id: 'l_din',   name: 'Feast Kitchen', building: 'villa', floor: 0, x1: 1180,       x2: LOFT_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff5d9', stripe: '#ffe8b8', floorColor: '#efd9b8', artStyle: 'kitchen' },
        { id: 'l_deck',  name: 'Garden Deck',   building: 'outdoor',floor: 0, x1: LOFT_RIGHT, x2: CAFE_RIGHT,y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null,      stripe: null,      floorColor: '#86d27a' },
      ],
      stations: [
        // Upstairs Cloud Suite
        { id: 'lamp',      name: 'Brass Lamp',     emoji: '💡', room: 'l_bed', floor: 1, x: 114, y: FLOOR_1_Y, w: 46, h: 112, capacity: 0, tappable: true, stateKey: 'lampOn' },
        { id: 'bed',       name: 'Cloud Bed',      emoji: '🛏️', room: 'l_bed', floor: 1, x: 230, y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep', verb: 'dreaming cosy loft dreams', effects: { energy: 30 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',  name: 'Style Closet',   emoji: '👗', room: 'l_bed', floor: 1, x: 386, y: FLOOR_1_Y, w: 78, h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'picking party outfits', effects: { fun: 18 }, duration: 5.5, stars: 3 },
        { id: 'bookshelf', name: 'Story Shelf',    emoji: '📚', room: 'l_bed', floor: 1, x: 486, y: FLOOR_1_Y, w: 74, h: 136, capacity: 1, tappable: true, action: 'read', verb: 'curled up with a story', effects: { fun: 20 }, duration: 6, stars: 3 },
        // Upstairs Music & Game Loft
        { id: 'computer',  name: 'Gaming PC',      emoji: '🖥️', room: 'l_studio', floor: 1, x: 748, y: FLOOR_1_Y, w: 112, h: 116, capacity: 1, tappable: true, stateKey: 'pcOn', action: 'gaming', verb: 'playing pixel games in the loft', effects: { fun: 36, social: 10 }, duration: 6.5, stars: 5 },
        { id: 'piano',     name: 'Upright Piano',  emoji: '🎹', room: 'l_studio', floor: 1, x: 938, y: FLOOR_1_Y, w: 126, h: 124, capacity: 1, tappable: true, action: 'music', verb: 'playing festive piano tunes', effects: { fun: 34, social: 14 }, duration: 6.5, stars: 5 },
        { id: 'easel',     name: 'Art Easel',      emoji: '🎨', room: 'l_studio', floor: 1, x: 1106, y: FLOOR_1_Y, w: 78, h: 138, capacity: 1, tappable: true, action: 'paint', verb: 'painting snowy landscapes', effects: { fun: 28 }, duration: 6.5, stars: 5 },
        // Upstairs Glass Spa
        { id: 'sink',      name: 'Spa Vanity',     emoji: '🪥', room: 'l_spa', floor: 1, x: 1244, y: FLOOR_1_Y, w: 74, h: 132, capacity: 1, tappable: true, stateKey: 'sinkOn', action: 'wash', verb: 'freshening up at the vanity', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',    name: 'Mini Loo',       emoji: '🚽', room: 'l_spa', floor: 1, x: 1328, y: FLOOR_1_Y, w: 58, h: 86, capacity: 1, tappable: true, action: 'loo', verb: 'using the spa loo', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'bath',      name: 'Clawfoot Tub',   emoji: '🫧', room: 'l_spa', floor: 1, x: 1456, y: FLOOR_1_Y, w: 144, h: 112, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'soaking in warm spa bubbles', effects: { hygiene: 40, fun: 16 }, duration: 7, seatOffset: { x: 0, y: -14 } },
        { id: 'shower',    name: 'Rain Shower',    emoji: '🚿', room: 'l_spa', floor: 1, x: 1584, y: FLOOR_1_Y, w: 76, h: 162, capacity: 1, tappable: true, stateKey: 'showerOn', action: 'shower', verb: 'singing in the warm rain shower', effects: { hygiene: 44, energy: 14 }, duration: 6.0 },
        // Downstairs HUGE Open-Plan Holiday Great Room!
        { id: 'fireplace', name: 'Cosy Fireplace', emoji: '🔥', room: 'l_great', floor: 0, x: 174, y: FLOOR_0_Y, w: 136, h: 152, capacity: 1, tappable: true, action: 'lounge', verb: 'warming toes by the roaring hearth', effects: { energy: 22, fun: 18 }, duration: 6.5, stars: 4 },
        { id: 'xmasTree',  name: 'Holiday Tree',   emoji: '🎄', room: 'l_great', floor: 0, x: 356, y: FLOOR_0_Y, w: 116, h: 168, capacity: 1, tappable: true, action: 'dance', verb: 'admiring the twinkling tree lights', effects: { fun: 32, social: 14 }, duration: 6, stars: 5 },
        { id: 'presents',  name: 'Gift Pile',      emoji: '🎁', room: 'l_great', floor: 0, x: 470, y: FLOOR_0_Y, w: 88, h: 116, capacity: 0, tappable: true },
        { id: 'sofa',      name: 'Great Sofa',     emoji: '🛋️', room: 'l_great', floor: 0, x: 744, y: FLOOR_0_Y, w: 166, h: 108, capacity: 2, action: 'lounge', verb: 'snuggled on the great-room sofa', effects: { energy: 18, social: 18 }, duration: 7, petFriendly: true },
        { id: 'tv',        name: 'Retro TV',       emoji: '📺', room: 'l_great', floor: 0, x: 922, y: FLOOR_0_Y, w: 108, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching cosy holiday cartoons', effects: { fun: 30, social: 12 }, duration: 6.5 },
        { id: 'catTree',   name: 'Cat Condo',      emoji: '🐾', room: 'l_great', floor: 0, x: 1086, y: FLOOR_0_Y, w: 82, h: 132, capacity: 1, action: 'catnap', verb: 'napping in the plush cat condo', effects: { energy: 24, fun: 16 }, duration: 7, petOnly: true, petFriendly: true, seatOffset: { x: 0, y: -64 } },
        // Downstairs Feast Kitchen
        { id: 'fridge',    name: 'Mint Fridge',    emoji: '🍓', room: 'l_din', floor: 0, x: 1244, y: FLOOR_0_Y, w: 92, h: 158, capacity: 1, tappable: true, stateKey: 'fridgeOpen', action: 'snack', verb: 'picking party snacks', effects: { hunger: 32 }, duration: 5 },
        { id: 'stove',     name: 'Feast Stove',    emoji: '🥞', room: 'l_din', floor: 0, x: 1366, y: FLOOR_0_Y, w: 100, h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'baking festive treats', effects: { hunger: 28, fun: 20 }, duration: 6.5, stars: 4 },
        { id: 'table',     name: 'Banquet Table',  emoji: '🥐', room: 'l_din', floor: 0, x: 1554, y: FLOOR_0_Y, w: 140, h: 100, capacity: 2, action: 'eat', verb: 'sharing a big family feast', effects: { hunger: 36, social: 20 }, duration: 6.5 },
        // Sunny Outdoor Garden Deck
        { id: 'flowers',   name: 'Deck Garden',    emoji: '🌷', room: 'l_deck', floor: 0, x: 1784, y: FLOOR_0_Y, w: 108, h: 72, capacity: 1, tappable: true, action: 'garden', verb: 'tending the balcony flowers', effects: { fun: 20 }, duration: 5.5, stars: 3 },
      ],
      defaultProps: [
        ['cupcake', 1530, FLOOR_0_Y - 52, 0], ['latte', 1574, FLOOR_0_Y - 52, 0],
        ['teddy', 206, FLOOR_1_Y - 42, 1], ['gamepad', 748, FLOOR_1_Y - 48, 1],
        ['camera', 480, FLOOR_1_Y - 96, 1], ['book', 340, FLOOR_1_Y - 120, 1],
        ['ukulele', 668, FLOOR_0_Y - 12, 0], ['boba', 922, FLOOR_0_Y - 44, 0],
      ],
    };
  }

  if (venueType === 'park') {
    // TRUE OPEN-AIR OUTDOOR THEME PARK!! Giant Looping Rollercoaster, Ferris Wheel, Carousel, Ticket Office, Ice Cream Stand, Arcade & WC!
    return {
      id: 'park',
      layout: 'openPark',
      signText: '🎢  MOKKA LAND THEME PARK  🎡',
      wingSign: '',
      rooms: [
        { id: 'pk_entry',   name: 'Ticket Plaza',    building: 'outdoor', floor: 0, x1: 60,   x2: 560,  y1: 210, y2: FLOOR_0_Y + 24, wall: null, floorColor: '#86d27a' },
        { id: 'pk_midway',  name: 'Rides Midway',    building: 'outdoor', floor: 0, x1: 560,  x2: 1140, y1: 160, y2: FLOOR_0_Y + 24, wall: null, floorColor: '#86d27a' },
        { id: 'pk_arcade',  name: 'Arcade Pavilion', building: 'outdoor', floor: 0, x1: 1140, x2: 1640, y1: 210, y2: FLOOR_0_Y + 24, wall: null, floorColor: '#86d27a' },
        { id: 'pk_stage',   name: 'Fireworks Stage', building: 'outdoor', floor: 0, x1: 1640, x2: 1960, y1: 210, y2: FLOOR_0_Y + 24, wall: null, floorColor: '#86d27a' },
      ],
      stations: [
        { id: 'ticketBooth',  name: 'Ticket Office',   emoji: '🎟️', room: 'pk_entry',  floor: 0, x: 184,  y: FLOOR_0_Y, w: 140, h: 158, capacity: 1, tappable: true, action: 'help', verb: 'grabbing golden ride passes', effects: { fun: 22, social: 12 }, duration: 4.5, stars: 4 },
        { id: 'icecreamStand',name: 'Gelato Stand',    emoji: '🍦', room: 'pk_entry',  floor: 0, x: 404,  y: FLOOR_0_Y, w: 154, h: 164, capacity: 2, tappable: true, action: 'snack', verb: 'scooping rainbow gelato cones', effects: { hunger: 32, fun: 24 }, duration: 5.5, stars: 4 },
        { id: 'ferris',       name: 'Vienna Riesenrad',emoji: '🎡', room: 'pk_midway', floor: 0, x: 676,  y: FLOOR_0_Y, w: 300, h: 376, capacity: 2, tappable: true, action: 'ferris', verb: 'admiring the view from the Vienna Riesenrad!', effects: { fun: 44, social: 18 }, duration: 7.5, stars: 8 },
        { id: 'carousel',     name: 'Grand Carousel',  emoji: '🎠', room: 'pk_midway', floor: 0, x: 966,  y: FLOOR_0_Y, w: 230, h: 248, capacity: 2, tappable: true, action: 'ride', verb: 'riding the grand pastel unicorn carousel', effects: { fun: 40, social: 14 }, duration: 7, stars: 6 },
        { id: 'coaster',      name: 'Loop Coaster',    emoji: '🎢', room: 'pk_midway', floor: 0, x: 1120, y: FLOOR_0_Y, w: 140, h: 150, capacity: 2, tappable: true, action: 'coaster', verb: 'WHOA!! Looping on the Rainbow Rollercoaster!', effects: { fun: 48, energy: -6 }, duration: 8, stars: 10 },
        { id: 'claw',         name: 'Claw Machine',    emoji: '🧸', room: 'pk_arcade', floor: 0, x: 1266, y: FLOOR_0_Y, w: 114, h: 158, capacity: 1, tappable: true, action: 'claw', verb: 'winning plushies on the claw machine', effects: { fun: 36 }, duration: 6, stars: 6 },
        { id: 'arcadeCab',    name: 'Pixel Arcade',    emoji: '🕹️', room: 'pk_arcade', floor: 0, x: 1396, y: FLOOR_0_Y, w: 110, h: 148, capacity: 2, tappable: true, action: 'arcade', verb: 'beating the arcade high score', effects: { fun: 34, social: 14 }, duration: 6, stars: 5 },
        { id: 'parkToilet',   name: 'Park Restroom',   emoji: '🚻', room: 'pk_arcade', floor: 0, x: 1564, y: FLOOR_0_Y, w: 148, h: 134, capacity: 1, tappable: true, action: 'loo', verb: 'freshening up in the park WC cabin', effects: { hygiene: 24, energy: 6 }, duration: 4 },
        { id: 'radio',        name: 'Carnival Music',  emoji: '🪩', room: 'pk_stage',  floor: 0, x: 1732, y: FLOOR_0_Y, w: 96,  h: 104, capacity: 2, tappable: true, action: 'dance', verb: 'dancing at the park festival stage', effects: { fun: 34, social: 18 }, duration: 6.5, stars: 5 },
        { id: 'fireworks',    name: 'Fireworks Deck',  emoji: '🎆', room: 'pk_stage',  floor: 0, x: 1862, y: FLOOR_0_Y, w: 120, h: 120, capacity: 1, tappable: true, action: 'fireworks', verb: 'launching giant rainbow sky fireworks', effects: { fun: 42, social: 18 }, duration: 6, stars: 8 },
      ],
      defaultProps: [
        ['icecream', 416, FLOOR_0_Y - 12, 0], ['cotton', 356, FLOOR_0_Y - 12, 0],
        ['boba', 456, FLOOR_0_Y - 12, 0], ['teddy', 1244, FLOOR_0_Y - 12, 0],
        ['camera', 602, FLOOR_0_Y - 12, 0], ['disco', 1784, FLOOR_0_Y - 12, 0],
      ],
    };
  }

  if (venueType === 'nursery') {
    const LR = 1620;
    return {
      id: 'nursery',
      layout: 'loft',
      loftRight: LR,
      signText: '🍼  MOKKA BABY NURSERY  🧸',
      wingSign: '',
      rooms: [
        { id: 'nu_crib',  name: 'Sleepy Cloud Cribs', building: 'villa', floor: 1, x1: VILLA_LEFT, x2: 536,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff0f7', stripe: '#ffdceb', floorColor: '#f7e4d2' },
        { id: 'stairs1',  name: 'Nursery Stairs',     building: 'villa', floor: 1, x1: 536,        x2: 642,  y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff7ea', stripe: '#ffebd2', floorColor: '#ecd6be' },
        { id: 'nu_story', name: 'Lullaby Loft',       building: 'villa', floor: 1, x1: 642,        x2: 1140, y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#fff9e3', stripe: '#ffefc2', floorColor: '#f5e2cb' },
        { id: 'nu_care',  name: 'Bath & Nappy Care',  building: 'villa', floor: 1, x1: 1140,       x2: LR,   y1: FLOOR_1_TOP, y2: FLOOR_0_TOP, wall: '#e8fbf4', stripe: '#cff5e7', floorColor: '#dff2ec' },
        { id: 'nu_play',  name: 'Soft Play & Ball Pit', building: 'villa', floor: 0, x1: VILLA_LEFT, x2: 1140, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#eef8ff', stripe: '#d9efff', floorColor: '#f5e7d6' },
        { id: 'nu_feed',  name: 'Highchair Café',     building: 'villa', floor: 0, x1: 1140,       x2: LR,   y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: '#fff2e6', stripe: '#ffe0c9', floorColor: '#efe0ce' },
        { id: 'nu_yard',  name: 'Pram & Bubble Garden', building: 'outdoor', floor: 0, x1: LR,     x2: CAFE_RIGHT, y1: FLOOR_0_TOP, y2: FLOOR_0_Y + 18, wall: null, stripe: null, floorColor: '#8cd97c' },
      ],
      stations: [
        { id: 'crib',          name: 'Cloud Crib',      emoji: '🍼', room: 'nu_crib',  floor: 1, x: 224,  y: FLOOR_1_Y, w: 132, h: 122, capacity: 1, tappable: true, action: 'sleep',  verb: 'napping sweetly under the spinning star mobile', effects: { energy: 40 }, duration: 8.0, seatOffset: { x: 0, y: -22 }, stars: 4 },
        { id: 'crib2',         name: 'Starry Crib',     emoji: '🌙', room: 'nu_crib',  floor: 1, x: 422,  y: FLOOR_1_Y, w: 132, h: 122, capacity: 1, tappable: true, action: 'sleep',  verb: 'giggling cosily in the starry baby crib', effects: { energy: 40 }, duration: 8.0, seatOffset: { x: 0, y: -22 }, stars: 4 },
        { id: 'rockingHorse',  name: 'Rocking Horse',   emoji: '🐴', room: 'nu_story', floor: 1, x: 774,  y: FLOOR_1_Y, w: 120, h: 108, capacity: 1, tappable: true, action: 'play',   verb: 'galloping happily on the pastel rocking horse!', effects: { fun: 34 }, duration: 6.0, stars: 5 },
        { id: 'bookshelf',     name: 'Storybook Shelf', emoji: '📚', room: 'nu_story', floor: 1, x: 1012, y: FLOOR_1_Y, w: 96,  h: 138, capacity: 1, tappable: true, action: 'read',   verb: 'reading pop-up picture books together', effects: { fun: 22, social: 14 }, duration: 5.5 },
        { id: 'bath',          name: 'Duckie Tub',      emoji: '🫧', room: 'nu_care',  floor: 1, x: 1244, y: FLOOR_1_Y, w: 142, h: 108, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'splashing rubber duckies in warm nursery bubbles 🫧', effects: { hygiene: 46, fun: 20 }, duration: 9.2, seatOffset: { x: 0, y: -14 }, stars: 4 },
        { id: 'changingTable', name: 'Changing Table',  emoji: '🧷', room: 'nu_care',  floor: 1, x: 1418, y: FLOOR_1_Y, w: 118, h: 116, capacity: 1, tappable: true, action: 'wash',   verb: 'getting a fresh nappy & baby-powder puff! ✨', effects: { hygiene: 40, fun: 12 }, duration: 5.0, stars: 4 },
        { id: 'toilet',        name: 'Nursery Loo',     emoji: '🚽', room: 'nu_care',  floor: 1, x: 1554, y: FLOOR_1_Y, w: 58,  h: 84,  capacity: 1, tappable: true, action: 'loo',    verb: 'busy on the nursery loo… (P.U.!! 💨)', effects: { hygiene: 16 }, duration: 4.0 },
        { id: 'ballPit',       name: 'Rainbow Ball Pit',emoji: '🔴', room: 'nu_play',  floor: 0, x: 306,  y: FLOOR_0_Y, w: 194, h: 108, capacity: 3, tappable: true, action: 'play',   verb: 'diving & giggling in the Rainbow Ball Pit!!', effects: { fun: 42, social: 22 }, duration: 6.5, stars: 6 },
        { id: 'sofa',          name: 'Nanny Cuddle Sofa',emoji:'🛋️', room: 'nu_play',  floor: 0, x: 706,  y: FLOOR_0_Y, w: 158, h: 106, capacity: 2, action: 'lounge', verb: 'snuggling with soft plushies on the nursery sofa', effects: { energy: 24, social: 20 }, duration: 6.5, petFriendly: true },
        { id: 'radio',         name: 'Lullaby Box',     emoji: '🎵', room: 'nu_play',  floor: 0, x: 996,  y: FLOOR_0_Y, w: 74,  h: 96,  capacity: 2, tappable: true, stateKey: 'radioOn', action: 'dance', verb: 'bouncing to twinkling nursery rhymes ♪', effects: { fun: 30, social: 14 }, duration: 6.0 },
        { id: 'highchair',     name: 'Berry Highchair', emoji: '🍓', room: 'nu_feed',  floor: 0, x: 1236, y: FLOOR_0_Y, w: 86,  h: 116, capacity: 1, tappable: true, action: 'eat',    verb: 'munching strawberry purée in the highchair! 🍓', effects: { hunger: 38, fun: 16 }, duration: 5.5, stars: 4 },
        { id: 'highchair2',    name: 'Honey Highchair', emoji: '🍌', room: 'nu_feed',  floor: 0, x: 1378, y: FLOOR_0_Y, w: 86,  h: 116, capacity: 1, tappable: true, action: 'eat',    verb: 'giggling with banana mashed snacks in the highchair!', effects: { hunger: 38, fun: 16 }, duration: 5.5, stars: 4 },
        { id: 'fridge',        name: 'Warm Milk Fridge',emoji: '🍼', room: 'nu_feed',  floor: 0, x: 1532, y: FLOOR_0_Y, w: 92,  h: 154, capacity: 1, tappable: true, stateKey: 'fridgeOpen', action: 'snack', verb: 'warming sweet nursery bottles & fruit snacks', effects: { hunger: 30 }, duration: 4.8 },
        { id: 'babyPram',      name: 'Vintage Baby Pram',emoji:'🚼', room: 'nu_yard',  floor: 0, x: 1796, y: FLOOR_0_Y, w: 138, h: 112, capacity: 1, tappable: true, action: 'lounge', verb: 'cruising gently through the sunny pram garden!', effects: { energy: 24, fun: 24 }, duration: 6.5, stars: 5 },
      ],
      defaultProps: [
        ['teddy', 240, FLOOR_1_Y - 12, 1], ['plushOcto', 760, FLOOR_1_Y - 12, 1],
        ['duck', 1240, FLOOR_1_Y - 12, 1], ['musicBox', 964, FLOOR_0_Y - 12, 0],
        ['ball', 490, FLOOR_0_Y - 12, 0], ['strawberry', 1236, FLOOR_0_Y - 58, 0],
        ['cupcake', 1378, FLOOR_0_Y - 58, 0], ['balloonToy', 1712, FLOOR_0_Y - 12, 0],
      ],
    };
  }

  if (venueType === 'graveyard') {
    const graveRooms = makeRooms({
      upL:  { name: 'Midnight Bell Tower', wall: '#2b2445', stripe: '#362d57', floor: '#51435c' },
      upR:  { name: 'Gatekeeper Lodge',    wall: '#3a2d4a', stripe: '#48385c', floor: '#614a56' },
      dnL:  { name: 'Old Stone Chapel',    wall: '#322b44', stripe: '#3f3654', floor: '#5a5066' },
      dnR:  { name: 'Mossy Headstones',    wall: '#212640', stripe: '#2c3354', floor: '#42594a' },
      yard: { name: 'Moonlit Graveyard',   floor: '#3b5747' },
      terr: { name: 'Full Moon Spire',     floor: '#4c3e61' },
      wing: { name: 'Whispering Mausoleum',wall: '#2f2748', stripe: '#3c325c', floor: '#564966' },
    });
    graveRooms.push(
      { id: 'r_bs_l',   name: 'Mummy Catacombs', building: 'basement', floor: -1, x1: VILLA_LEFT, x2: 536,         y1: FLOOR_B_TOP, y2: FLOOR_B_Y + 18, wall: '#342c44', stripe: '#423857', floorColor: '#615568', artStyle: 'basement' },
      { id: 'stairs_b', name: 'Catacomb Stairs', building: 'basement', floor: -1, x1: 536,        x2: 642,         y1: FLOOR_B_TOP, y2: FLOOR_B_Y + 18, wall: '#2a2338', stripe: '#362e47', floorColor: '#54485c' },
      { id: 'r_bs_r',   name: 'Bone Disco Vault',building: 'basement', floor: -1, x1: 642,        x2: VILLA_RIGHT, y1: FLOOR_B_TOP, y2: FLOOR_B_Y + 18, wall: '#342c44', stripe: '#423857', floorColor: '#615568', artStyle: 'basement' },
    );
    return {
      id: 'graveyard',
      hasBasement: true,
      signText: '🪦  SPOOKY MOKKA GRAVEYARD  👻',
      wingSign: '🕯️  WHISPERING MAUSOLEUM  🦇',
      rooms: graveRooms,
      stations: [
        { id: 'schoolBell',    name: 'Midnight Bell',    emoji: '🔔', room: 'r_up_l',  floor: 1, x: 204,  y: FLOOR_1_Y, w: 90,  h: 140, capacity: 1, tappable: true, action: 'music',   verb: 'tolling the echoing midnight graveyard bell!', effects: { fun: 26 }, duration: 5.0, stars: 4 },
        { id: 'bookshelf',     name: 'Ghost Register',   emoji: '📜', room: 'r_up_l',  floor: 1, x: 414,  y: FLOOR_1_Y, w: 96,  h: 138, capacity: 1, tappable: true, action: 'read',    verb: 'reading silly centuries-old ghost diaries', effects: { fun: 24 }, duration: 5.5 },
        { id: 'fireplace',     name: 'Keeper Hearth',    emoji: '🔥', room: 'r_up_r',  floor: 1, x: 742,  y: FLOOR_1_Y, w: 124, h: 142, capacity: 1, tappable: true, action: 'lounge',  verb: 'warming bony fingers by the gatekeeper hearth', effects: { energy: 24 }, duration: 6.0 },
        { id: 'bed',           name: 'Gatekeeper Bunk',  emoji: '🛏️', room: 'r_up_r',  floor: 1, x: 984,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 1, action: 'sleep',   verb: 'dozing while owls hoot outside the cemetery', effects: { energy: 34 }, duration: 8.0, seatOffset: { x: 0, y: -22 } },
        { id: 'organ',         name: 'Chapel Organ',     emoji: '🎹', room: 'r_dn_l',  floor: 0, x: 204,  y: FLOOR_0_Y, w: 122, h: 156, capacity: 1, tappable: true, action: 'music',   verb: 'playing dramatic spooky phantom chords!', effects: { fun: 34, social: 14 }, duration: 6.5, stars: 5 },
        { id: 'cauldron',      name: 'Mist Cauldron',    emoji: '🧪', room: 'r_dn_l',  floor: 0, x: 418,  y: FLOOR_0_Y, w: 132, h: 124, capacity: 1, tappable: true, action: 'brew',    verb: 'stirring swirly purple graveyard fog!', effects: { fun: 36 }, duration: 6.5, stars: 6 },
        { id: 'spookyGrave',   name: 'Baron Sneeze',     emoji: '🪦', room: 'r_dn_r',  floor: 0, x: 774,  y: FLOOR_0_Y, w: 126, h: 132, capacity: 1, tappable: true, action: 'explore', verb: 'peeking behind Baron Sneeze’s giggling gravestone!', effects: { fun: 32, social: 14 }, duration: 5.5, stars: 5 },
        { id: 'spookyGrave2',  name: 'Lady Giggles',     emoji: '👻', room: 'r_dn_r',  floor: 0, x: 994,  y: FLOOR_0_Y, w: 126, h: 132, capacity: 1, tappable: true, action: 'explore', verb: 'playing peek-a-boo with a friendly gravestone ghost!', effects: { fun: 32, social: 14 }, duration: 5.5, stars: 5 },
        // Underground Mummy Catacombs & Bone Disco!
        { id: 'sarcophagus',   name: 'Mummy Sarcophagus',emoji: '⚰️', room: 'r_bs_l',  floor: -1, x: 248, y: FLOOR_B_Y, w: 156, h: 124, capacity: 1, tappable: true, action: 'secret',  verb: 'knocking on the carved stone sarcophagus lid!', effects: { fun: 36 }, duration: 6.0, stars: 6 },
        { id: 'polterBell',    name: 'Poltergeist Bell', emoji: '🔔', room: 'r_bs_l',  floor: -1, x: 438, y: FLOOR_B_Y, w: 92,  h: 112, capacity: 0, tappable: true },
        { id: 'skeletonStage', name: 'Bone Disco Stage', emoji: '💀', room: 'r_bs_r',  floor: -1, x: 774, y: FLOOR_B_Y, w: 164, h: 114, capacity: 2, tappable: true, action: 'dance',   verb: 'boogieing at the midnight Skeleton Bone Disco!', effects: { fun: 40, social: 18 }, duration: 6.5, stars: 6 },
        { id: 'treasureChest', name: 'Catacomb Vault',   emoji: '💎', room: 'r_bs_r',  floor: -1, x: 994, y: FLOOR_B_Y, w: 136, h: 116, capacity: 1, tappable: true, action: 'secret',  verb: 'finding glowing crypt gems & skeleton keys', effects: { fun: 34 }, duration: 6.0, stars: 6 },
        // Moonlit Courtyard, Whispering Mausoleum & Full Moon Spire!
        { id: 'spookyGrave3',  name: 'Count Nap Tomb',   emoji: '🪦', room: 'yard',    floor: 0, x: 1236, y: FLOOR_0_Y, w: 126, h: 132, capacity: 1, tappable: true, action: 'explore', verb: 'waking up Count Nap’s sleepy yard ghost! BOO!', effects: { fun: 34 }, duration: 5.5, stars: 5 },
        { id: 'pumpkins',      name: 'Lantern Patch',    emoji: '🎃', room: 'yard',    floor: 0, x: 1384, y: FLOOR_0_Y, w: 124, h: 88,  capacity: 1, tappable: true, action: 'garden',  verb: 'lighting glowing grinning pumpkins in the mist', effects: { fun: 26 }, duration: 5.0, stars: 4 },
        { id: 'crystal',       name: 'Mausoleum Orb',    emoji: '🔮', room: 'wing',    floor: 0, x: 1584, y: FLOOR_0_Y, w: 124, h: 118, capacity: 1, tappable: true, action: 'fortune', verb: 'spotting friendly ghosts in the glowing crystal orb', effects: { fun: 32, social: 14 }, duration: 6.0, stars: 5 },
        { id: 'bistro',        name: 'Midnight Cocoa',   emoji: '☕', room: 'wing',    floor: 0, x: 1776, y: FLOOR_0_Y, w: 130, h: 98,  capacity: 2, action: 'cafeChat', verb: 'sipping marshmallow ghost cocoa by candlelight', effects: { hunger: 28, social: 18 }, duration: 6.0 },
        { id: 'telescope',     name: 'Full Moon Scope',  emoji: '🔭', room: 'terrace', floor: 1, x: 1544, y: FLOOR_1_Y, w: 84,  h: 126, capacity: 1, tappable: true, action: 'stargaze', verb: 'counting friendly bats flying past the full moon', effects: { fun: 30 }, duration: 6.0, stars: 5 },
        { id: 'lounger',       name: 'Moonlit Bench',    emoji: '🦇', room: 'terrace', floor: 1, x: 1732, y: FLOOR_1_Y, w: 148, h: 106, capacity: 2, action: 'lounge',  verb: 'enjoying the spooky starry graveyard breeze', effects: { energy: 22, fun: 16 }, duration: 6.0, petFriendly: true },
      ],
      defaultProps: [
        ['lantern', 290, FLOOR_0_Y - 12, 0], ['candle', 148, FLOOR_0_Y - 12, 0],
        ['bone', 336, FLOOR_B_Y - 12, -1], ['goldKey', 892, FLOOR_B_Y - 12, -1],
        ['mushroom', 480, FLOOR_0_Y - 12, 0], ['batToy', 710, FLOOR_1_Y - 12, 1],
        ['spider', 910, FLOOR_0_Y - 12, 0], ['potion', 1646, FLOOR_0_Y - 12, 0],
        ['roseBloom', 1188, FLOOR_0_Y - 12, 0],
      ],
    };
  }

  if (venueType === 'haunted') {
    const hauntedRooms = makeRooms({
      upL:  { name: 'Witch Attic',   wall: '#342c54', stripe: '#403666', floor: '#5e4b66', art: 'attic' },
      upR:  { name: 'Potion Lab',    wall: '#2b3d4a', stripe: '#344c5c', floor: '#4f5d66', art: 'potion' },
      dnL:  { name: 'Spell Library', wall: '#3e2d4d', stripe: '#4c385e', floor: '#694e52', art: 'spookylib' },
      dnR:  { name: 'Ghost Ballroom',wall: '#2f294a', stripe: '#3b345c', floor: '#5d4d6e', art: 'ballroom' },
      yard: { name: 'Pumpkin Patch', floor: '#4c6e58' },
      terr: { name: 'Moon Tower',    floor: '#5d4d6e' },
      wing: { name: 'Crystal Parlour',wall:'#362c52', stripe: '#453966', floor: '#614d6b', art: 'crystal' },
    });
    // Underground Stone Skeleton Basement Crypt!
    hauntedRooms.push(
      { id: 'r_bs_l',   name: 'Skeleton Crypt', building: 'basement', floor: -1, x1: VILLA_LEFT, x2: 536,         y1: FLOOR_B_TOP, y2: FLOOR_B_Y + 18, wall: '#3a3248', stripe: '#473d59', floorColor: '#695b6e', artStyle: 'basement' },
      { id: 'stairs_b', name: 'Crypt Stairs',   building: 'basement', floor: -1, x1: 536,        x2: 642,         y1: FLOOR_B_TOP, y2: FLOOR_B_Y + 18, wall: '#2e273b', stripe: '#3b324d', floorColor: '#5c4e61' },
      { id: 'r_bs_r',   name: 'Treasure Vault', building: 'basement', floor: -1, x1: 642,        x2: VILLA_RIGHT, y1: FLOOR_B_TOP, y2: FLOOR_B_Y + 18, wall: '#3a3248', stripe: '#473d59', floorColor: '#695b6e', artStyle: 'basement' },
    );

    return {
      id: 'haunted',
      hasBasement: true,
      signText: '👻  COSY HAUNTED MANOR  🕯️',
      wingSign: '🔮  POTION TOWER  🎃',
      rooms: hauntedRooms,
      stations: [
        { id: 'bed',          name: 'Velvet Canopy',   emoji: '🛏️', room: 'r_up_l', floor: 1, x: 224, y: FLOOR_1_Y, w: 162, h: 118, capacity: 1, action: 'sleep', verb: 'dreaming of friendly ghosts', effects: { energy: 30 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'lamp',         name: 'Candelabra',      emoji: '🕯️', room: 'r_up_l', floor: 1, x: 112, y: FLOOR_1_Y, w: 50, h: 112, capacity: 0, tappable: true, stateKey: 'lampOn' },
        { id: 'wardrobe',     name: 'Costume Trunk',   emoji: '🧙', room: 'r_up_l', floor: 1, x: 432, y: FLOOR_1_Y, w: 84, h: 144, capacity: 1, tappable: true, action: 'dressup', verb: 'trying on spooky cute hats', effects: { fun: 26 }, duration: 5.5, stars: 4 },
        { id: 'cauldron',     name: 'Magic Cauldron',  emoji: '🧪', room: 'r_up_r', floor: 1, x: 786, y: FLOOR_1_Y, w: 146, h: 126, capacity: 1, tappable: true, action: 'brew', verb: 'brewing sparkly bubble potions', effects: { fun: 36, hygiene: -3 }, duration: 6.5, stars: 7 },
        { id: 'chemLab',      name: 'Alchemy Table',   emoji: '⚗️', room: 'r_up_r', floor: 1, x: 966, y: FLOOR_1_Y, w: 134, h: 112, capacity: 1, tappable: true, action: 'experiment', verb: 'bottling moonbeam elixirs', effects: { fun: 30 }, duration: 6, stars: 5 },
        { id: 'secretDoor',   name: 'Secret Bookcase', emoji: '🗝️', room: 'r_dn_l', floor: 0, x: 196, y: FLOOR_0_Y, w: 112, h: 152, capacity: 1, tappable: true, action: 'secret', verb: 'discovering the hidden treasure room', effects: { fun: 34 }, duration: 6, stars: 7 },
        { id: 'table',        name: 'Banquet Table',   emoji: '🧁', room: 'r_dn_l', floor: 0, x: 398, y: FLOOR_0_Y, w: 132, h: 98, capacity: 2, action: 'eat', verb: 'feasting on spooky cupcakes', effects: { hunger: 34, social: 14 }, duration: 6 },
        { id: 'organ',        name: 'Pipe Organ',      emoji: '🎹', room: 'r_dn_r', floor: 0, x: 754, y: FLOOR_0_Y, w: 120, h: 156, capacity: 1, tappable: true, action: 'music', verb: 'playing silly spooky organ chords', effects: { fun: 34, social: 14 }, duration: 6.5, stars: 6 },
        { id: 'chandelier',   name: 'Poltergeist Light',emoji:'👻', room: 'r_dn_r', floor: 0, x: 954, y: FLOOR_0_Y - 128, w: 116, h: 86, capacity: 0, tappable: true },
        { id: 'sofa',         name: 'Velvet Settee',   emoji: '🛋️', room: 'r_dn_r', floor: 0, x: 956, y: FLOOR_0_Y, w: 152, h: 108, capacity: 2, action: 'lounge', verb: 'telling cosy ghost stories', effects: { energy: 18, social: 20 }, duration: 6.5, petFriendly: true },
        // Underground Basement Crypt & Vault Stations!
        { id: 'skeletonStage',name: 'Skeleton Dance',  emoji: '💀', room: 'r_bs_l', floor: -1, x: 256, y: FLOOR_B_Y, w: 164, h: 110, capacity: 2, tappable: true, action: 'dance', verb: 'rattling in a spooky skeleton dance', effects: { fun: 38, social: 18 }, duration: 6.5, stars: 6 },
        { id: 'polterBell',   name: 'Poltergeist Bell',emoji: '🔔', room: 'r_bs_l', floor: -1, x: 432, y: FLOOR_B_Y, w: 92, h: 112, capacity: 0, tappable: true },
        { id: 'treasureChest',name: 'Crypt Treasure',  emoji: '💎', room: 'r_bs_r', floor: -1, x: 794, y: FLOOR_B_Y, w: 136, h: 116, capacity: 1, tappable: true, action: 'secret', verb: 'counting sparkling crypt gems', effects: { fun: 34 }, duration: 6, stars: 7 },
        { id: 'tv',           name: 'Spooky Retro TV', emoji: '📺', room: 'r_bs_r', floor: -1, x: 974, y: FLOOR_B_Y, w: 110, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching ghost cartoons in the crypt', effects: { fun: 30, social: 12 }, duration: 6.5 },
        // Yard, Wing & Terrace
        { id: 'pumpkins',     name: 'Pumpkin Patch',   emoji: '🎃', room: 'yard', floor: 0, x: 1242, y: FLOOR_0_Y, w: 140, h: 88, capacity: 1, tappable: true, action: 'garden', verb: 'lighting the smiling jack-o-lanterns', effects: { fun: 28 }, duration: 5.5, stars: 5 },
        { id: 'crystal',      name: 'Crystal Ball',    emoji: '🔮', room: 'wing', floor: 0, x: 1564, y: FLOOR_0_Y, w: 124, h: 118, capacity: 1, tappable: true, action: 'fortune', verb: 'gazing into the glowing crystal ball', effects: { fun: 32, social: 14 }, duration: 6, stars: 6 },
        { id: 'bistro',       name: 'Potion Tea',      emoji: '☕', room: 'wing', floor: 0, x: 1756, y: FLOOR_0_Y, w: 130, h: 98, capacity: 2, action: 'cafeChat', verb: 'sipping starlight cocoa', effects: { hunger: 24, social: 18 }, duration: 6 },
        { id: 'telescope',    name: 'Moon Telescope',  emoji: '🔭', room: 'terrace', floor: 1, x: 1524, y: FLOOR_1_Y, w: 84, h: 126, capacity: 1, tappable: true, action: 'stargaze', verb: 'watching bats cross the full moon', effects: { fun: 32 }, duration: 6.5, stars: 6 },
        { id: 'lounger',      name: 'Moonlit Perch',   emoji: '🧹', room: 'terrace', floor: 1, x: 1696, y: FLOOR_1_Y, w: 148, h: 106, capacity: 2, action: 'sunbathe', verb: 'resting on the moonlit balcony', effects: { energy: 22, fun: 16 }, duration: 6.5, petFriendly: true },
      ],
      defaultProps: [
        // Cauldron alchemy ingredients right inside Potion Lab so you can drop them straight into the Cauldron!
        ['mushroom',   684, FLOOR_1_Y - 12, 1],
        ['crystalGem', 722, FLOOR_1_Y - 12, 1],
        ['potion',     882, FLOOR_1_Y - 12, 1],
        ['spider',     930, FLOOR_1_Y - 60, 1],
        ['bone',       210, FLOOR_B_Y - 12, -1],
        ['goldKey',    740, FLOOR_B_Y - 12, -1],
        ['wand',       1564, FLOOR_0_Y - 62, 0],
        ['cupcake',    392, FLOOR_0_Y - 50, 0],
        ['candle',     270, FLOOR_0_Y - 12, 0],
        ['pumpkin',    1245, FLOOR_0_Y - 12, 0],
      ],
    };
  }

  // Default: 'villa' (Family Villa & Mokka Café)
  return {
    id: 'villa',
    signText: '🏡  FAMILY VILLA  💛',
    wingSign: '☕  MOKKA CAFÉ  🥐',
    rooms: VILLA_ROOMS,
    stations: VILLA_STATIONS,
    defaultProps: null,
  };
}

// Compute exact full-screen camera focus targets for every room in ANY venue!
export function getVenueCameraViews(venueCfg) {
  const rooms = venueCfg.rooms;
  const byId = id => rooms.find(r => r.id === id);
  const pick = (r, emoji) => r ? ({
    id: r.id,
    label: r.name.split(' ')[0],
    emoji,
    rect: { x1: r.x1, x2: r.x2, y1: r.y1, y2: r.y2 },
  }) : null;

  if (venueCfg.id === 'villa') {
    return [
      { id: 'town', label: 'Town', emoji: '🏘️', fullWorld: true },
      pick(byId('bedroom'), '🛏️'),
      pick(byId('bath'),    '🫧'),
      pick(byId('kitchen'), '🥞'),
      pick(byId('living'),  '🛋️'),
      pick(byId('garden'),  '🌷'),
      pick(byId('cafe'),    '☕'),
    ];
  }
  if (venueCfg.id === 'lighthouse') {
    return [
      { id: 'town', label: 'Lighthouse', emoji: '🗼', fullWorld: true },
      pick(byId('lh_lant'),  '🗼'),
      pick(byId('lh_bunk'),  '🛏️'),
      pick(byId('lh_gal'),   '🔥'),
      pick(byId('lh_chart'), '🗺️'),
      pick(byId('lh_jetty'), '⛵'),
    ].filter(Boolean);
  }
  if (venueCfg.id === 'littleshop') {
    return [
      { id: 'town', label: 'Shop', emoji: '🪴', fullWorld: true },
      pick(byId('ls_green'), '🌿'),
      pick(byId('ls_lab'),   '🧪'),
      pick(byId('ls_back'),  '🛏️'),
      pick(byId('ls_shop'),  '🌺'),
      pick(byId('ls_cafe'),  '🥞'),
      pick(byId('ls_yard'),  '🏖️'),
    ];
  }
  if (venueCfg.id === 'skichalet') {
    return [
      { id: 'town', label: 'St. Anton', emoji: '🏔️', fullWorld: true },
      pick(byId('sk_bed'),   '🛏️'),
      pick(byId('sk_view'),  '📺'),
      pick(byId('sk_spa'),   '🫧'),
      pick(byId('sk_stube'), '🔥'),
      pick(byId('sk_bar'),   '☕'),
      pick(byId('sk_slope'), '⛷️'),
    ];
  }
  if (venueCfg.id === 'trinity') {
    return [
      { id: 'town', label: 'Trinity', emoji: '🎓', fullWorld: true },
      pick(byId('tr_newt'), '🔭'),
      pick(byId('tr_wren'), '📜'),
      pick(byId('tr_lab'),  '🧪'),
      pick(byId('tr_hall'), '📐'),
      pick(byId('tr_tea'),  '🫖'),
      pick(byId('tr_cam'),  '🚣'),
    ];
  }
  if (venueCfg.id === 'louvre') {
    return [
      { id: 'town', label: 'Louvre', emoji: '🏛️', fullWorld: true },
      pick(byId('lv_scul'), '🎨'),
      pick(byId('lv_apol'), '👑'),
      pick(byId('lv_art'),  '🖌️'),
      pick(byId('lv_gal'),  '🖼️'),
      pick(byId('lv_cafe'), '🥐'),
      pick(byId('lv_gard'), '⛵'),
    ];
  }
  if (venueCfg.id === 'trianon') {
    return [
      { id: 'town', label: 'Trianon', emoji: '🌸', fullWorld: true },
      pick(byId('pt_bed'),  '🛏️'),
      pick(byId('pt_mus'),  '🎼'),
      pick(byId('pt_bath'), '🫧'),
      pick(byId('pt_sal'),  '🧁'),
      pick(byId('pt_tea'),  '🥐'),
      pick(byId('pt_gard'), '🏖️'),
    ];
  }
  if (venueCfg.id === 'sweetshop') {
    return [
      { id: 'town', label: 'Sweets', emoji: '🍭', fullWorld: true },
      pick(byId('sw_kitch'), '🍯'),
      pick(byId('sw_choc'),  '🍫'),
      pick(byId('sw_parl'),  '📺'),
      pick(byId('sw_shop'),  '🍬'),
      pick(byId('sw_ice'),   '🍦'),
      pick(byId('sw_yard'),  '🏖️'),
    ];
  }
  if (venueCfg.id === 'palace') {
    return [
      { id: 'town', label: 'Palace', emoji: '👑', fullWorld: true },
      pick(byId('rp_bed'),    '🛏️'),
      pick(byId('rp_music'),  '🎼'),
      pick(byId('rp_bath'),   '🫧'),
      pick(byId('rp_throne'), '👑'),
      pick(byId('rp_banq'),   '🍰'),
      pick(byId('rp_gard'),   '🏊'),
    ];
  }
  if (venueCfg.id === 'botanique') {
    return [
      { id: 'town', label: 'Botanique', emoji: '🌿', fullWorld: true },
      pick(byId('bt_orc'),  '🌺'),
      pick(byId('bt_herb'), '🔬'),
      pick(byId('bt_palm'), '🍊'),
      pick(byId('bt_rot'),  '🪷'),
      pick(byId('bt_tea'),  '🧇'),
      pick(byId('bt_out'),  '🏊'),
    ];
  }
  if (venueCfg.id === 'church') {
    return [
      { id: 'town', label: 'Church', emoji: '⛪', fullWorld: true },
      pick(byId('ch_choir'), '🎵'),
      pick(byId('ch_vault'), '🔔'),
      pick(byId('ch_nave'),  '⛪'),
      pick(byId('ch_yard'),  '🌷'),
    ].filter(Boolean);
  }
  if (venueCfg.id === 'panopticon') {
    return [
      { id: 'town', label: 'Panopticon', emoji: '🔭', fullWorld: true },
      pick(byId('pn_c1'),   '🛏️'),
      pick(byId('pn_c2'),   '📺'),
      pick(byId('pn_lib'),  '🗝️'),
      pick(byId('pn_rot'),  '🔭'),
      pick(byId('pn_mess'), '🍊'),
      pick(byId('pn_yard'), '🏀'),
    ];
  }
  if (venueCfg.id === 'palladian') {
    return [
      { id: 'town', label: 'Villa', emoji: '🏛️', fullWorld: true },
      pick(byId('p_bed'),   '🛏️'),
      pick(byId('p_lib'),   '🎼'),
      pick(byId('p_spa'),   '🫧'),
      pick(byId('p_salon'), '🔥'),
      pick(byId('p_kitch'), '🍕'),
      pick(byId('p_pool'),  '🏊'),
    ];
  }
  if (venueCfg.id === 'hundertwasser') {
    return [
      { id: 'town', label: 'Vienna', emoji: '🌈', fullWorld: true },
      pick(byId('hw_bed'),  '🌳'),
      pick(byId('hw_art'),  '🎨'),
      pick(byId('hw_bath'), '🫧'),
      pick(byId('hw_hall'), '🎹'),
      pick(byId('hw_cafe'), '☕'),
      pick(byId('hw_pool'), '🏊'),
    ];
  }
  if (venueCfg.id === 'bauhaus') {
    return [
      { id: 'town', label: 'Bauhaus', emoji: '🟦', fullWorld: true },
      pick(byId('bh_bed'),  '🛏️'),
      pick(byId('bh_des'),  '🖥️'),
      pick(byId('bh_spa'),  '🫧'),
      pick(byId('bh_gal'),  '🛋️'),
      pick(byId('bh_kit'),  '🍣'),
      pick(byId('bh_pool'), '🏊'),
    ];
  }
  if (venueCfg.id === 'loft') {
    return [
      { id: 'town', label: 'Loft', emoji: '🏡', fullWorld: true },
      pick(byId('l_bed'),    '🛏️'),
      pick(byId('l_studio'), '🎹'),
      pick(byId('l_spa'),    '🫧'),
      pick(byId('l_great'),  '🎄'),
      pick(byId('l_din'),    '🥞'),
      pick(byId('l_deck'),   '🌷'),
    ];
  }
  if (venueCfg.id === 'park') {
    return [
      { id: 'town', label: 'All Park', emoji: '🎢', fullWorld: true },
      pick(byId('pk_entry'),  '🎟️'),
      pick(byId('pk_midway'), '🎡'),
      pick(byId('pk_arcade'), '🧸'),
      pick(byId('pk_stage'),  '🎆'),
    ];
  }
  if (venueCfg.id === 'nursery') {
    return [
      { id: 'town', label: 'Nursery', emoji: '🍼', fullWorld: true },
      pick(byId('nu_crib'),  '🛏️'),
      pick(byId('nu_story'), '🐴'),
      pick(byId('nu_care'),  '🫧'),
      pick(byId('nu_play'),  '🔴'),
      pick(byId('nu_feed'),  '🍓'),
      pick(byId('nu_yard'),  '🚼'),
    ].filter(Boolean);
  }
  const icons = {
    school:   ['📐', '🧪', '🍱', '🎹', '🏀', '📚'],
    hospital: ['🩻', '🛏️', '📋', '🍼', '🚑', '🧃'],
    haunted:  ['🧙', '🧪', '🗝️', '🎹', '🎃', '🔮'],
    dracula:  ['🧛', '🧪', '🦇', '🎹', '🎃', '🔮'],
    graveyard:['🔔', '🔥', '🎹', '🪦', '🌙', '🕯️'],
  }[venueCfg.id] || ['🏠', '✨', '🍽️', '🛋️', '🌿', '☕'];

  const views = [
    { id: 'town', label: 'All', emoji: '🏘️', fullWorld: true },
    pick(byId('r_up_l'), icons[0]),
    pick(byId('r_up_r'), icons[1]),
    pick(byId('r_dn_l'), icons[2]),
    pick(byId('r_dn_r'), icons[3]),
    pick(byId('yard'),   icons[4]),
    pick(byId('wing'),   icons[5]),
  ];
  if (venueCfg.hasBasement) {
    views.push(pick(byId('r_bs_l'), '💀'));
    views.push(pick(byId('r_bs_r'), '💎'));
  }
  return views;
}

// Curated humorous, attractive, room-connected interactive curiosities so EVERY room
// in EVERY building has AT LEAST 10 unique stations + tappable/draggable things to do!
const ROOM_CURIOSITY_POOLS = {
  bedroom:            ['scissors', 'alarmClock', 'snowGlobe', 'diary', 'plushOcto', 'musicBox', 'slippers', 'pillow', 'crown', 'teddy', 'book', 'camera', 'fairyJar'],
  bath:               ['scissors', 'bathBomb', 'duck', 'hairdryer', 'perfume', 'sponge', 'toothbrush', 'handMirror', 'shampoo', 'candle', 'flower', 'potion', 'musicBox'],
  kitchen:            ['kettle', 'mixingBowl', 'pepperMill', 'eggTimer', 'jamJar', 'teacup', 'croissant', 'pancake', 'apple', 'strawberry', 'waffle', 'cheeseWheel'],
  living:             ['whoopeeCushion', 'chessSet', 'cuckooClock', 'dice', 'newspaper', 'vinylDisc', 'catnip', 'globeMini', 'ukulele', 'gamepad', 'yarn', 'lavaLamp', 'flower'],
  cafe:               ['kettle', 'waffle', 'croissant', 'cupcake', 'latte', 'boba', 'jamJar', 'teacup', 'macaron', 'pretzel', 'newspaper', 'eggTimer'],
  trinity:            ['prism', 'enigmaRotor', 'quill', 'mortarboard', 'scroll', 'abacus', 'owl', 'magnifier', 'apple', 'chessSet', 'globeMini', 'book'],
  louvre:             ['camera', 'beret', 'marbleBust', 'jewelBox', 'crown', 'handFan', 'magnifier', 'musicBox', 'roseBloom', 'poodleToy', 'croissant', 'macaron'],
  trianon:            ['scissors', 'handFan', 'poodleToy', 'roseBloom', 'macaron', 'crown', 'musicBox', 'perfume', 'handMirror', 'teacup', 'cupcake', 'jewelBox', 'butterfly'],
  palace:             ['whoopeeCushion', 'corgiPlush', 'trumpet', 'waxSeal', 'jewelBox', 'crown', 'teacup', 'cupcake', 'musicBox', 'chessSet', 'handFan', 'roseBloom', 'newspaper'],
  botanique:          ['scissors', 'wateringCan', 'shears', 'butterfly', 'seedPacket', 'gardenGnome', 'honeyBee', 'magnifier', 'roseBloom', 'apple', 'waffle', 'teacup', 'flower'],
  church:             ['peaceDove', 'candle', 'flower', 'musicBox', 'book', 'scroll', 'trumpet', 'roseBloom'],
  panopticon:         ['whoopeeCushion', 'marmalade', 'digSpoon', 'whistle', 'escapeMap', 'goldKey', 'toast', 'dice', 'newspaper', 'chessSet', 'teacup', 'magnifier', 'alarmClock'],
  dracula:            ['potion', 'elixir', 'wand', 'broomstick', 'garlic', 'batToy', 'book', 'crystalGem', 'spider', 'bone', 'mushroom', 'candle', 'lantern'],
  attic:              ['wand', 'broomstick', 'garlic', 'batToy', 'book', 'spider', 'crystalGem', 'lantern', 'candle', 'snowGlobe', 'owl', 'potion', 'mushroom'],
  potion:             ['potion', 'elixir', 'wand', 'mushroom', 'garlic', 'batToy', 'crystalGem', 'spider', 'broomstick', 'scissors', 'candle', 'magnifier', 'scroll'],
  ballroom:           ['whoopeeCushion', 'garlic', 'batToy', 'broomstick', 'crystalGem', 'musicBox', 'candle', 'crown', 'lantern', 'spider', 'book', 'elixir', 'dice'],
  spookylib:          ['wand', 'book', 'scroll', 'quill', 'owl', 'garlic', 'batToy', 'magnifier', 'candle', 'goldKey', 'crystalGem', 'spider', 'lantern'],
  crystal:            ['wand', 'crystalGem', 'snowGlobe', 'potion', 'elixir', 'candle', 'batToy', 'owl', 'book', 'goldKey', 'mushroom', 'lantern'],
  basement:           ['bone', 'goldKey', 'crystalGem', 'spider', 'mushroom', 'batToy', 'garlic', 'candle', 'lantern', 'digSpoon', 'escapeMap', 'broomstick'],
  sweetshop:          ['gummyBears', 'lollipop', 'bonbon', 'truffle', 'marshmallow', 'macaron', 'liquorice', 'sourWorms', 'cotton', 'icecream', 'teacup', 'apple'],
  littleshop:         ['scissors', 'shears', 'wateringCan', 'seedPacket', 'microphone', 'sunglasses', 'pizza', 'cupcake', 'honeyBee', 'butterfly', 'gardenGnome', 'potion', 'mushroom'],
  skichalet:          ['cowbell', 'skiGoggles', 'snowball', 'sled', 'fonduePot', 'cheeseWheel', 'pretzel', 'cuckooClock', 'teacup', 'marshmallow', 'snowGlobe', 'latte'],
  lighthouse:         ['compass', 'lantern', 'magnifier', 'kettle', 'teacup', 'book', 'scroll', 'alarmClock', 'diary', 'camera', 'cuckooClock', 'newspaper'],
  lighthouse_lantern: ['foghorn', 'compass', 'magnifier', 'lantern', 'camera', 'book', 'scroll', 'owl', 'snowGlobe', 'alarmClock', 'teacup', 'cuckooClock'],
  lh_sea:             ['crab', 'conch', 'lifebuoy', 'msgBottle', 'duck', 'foghorn', 'compass', 'lantern', 'camera', 'butterfly', 'flower', 'pretzel'],
  classroom:          ['scissors', 'whoopeeCushion', 'backpack', 'ruler', 'abacus', 'globeMini', 'prism', 'magnifier', 'quill', 'owl', 'apple', 'bentoBox', 'book'],
  science:            ['potion', 'prism', 'magnifier', 'enigmaRotor', 'thermometer', 'abacus', 'globeMini', 'scroll', 'owl', 'apple', 'camera', 'book'],
  cafeteria:          ['bentoBox', 'pizza', 'sushi', 'apple', 'strawberry', 'cupcake', 'boba', 'pretzel', 'waffle', 'latte', 'jamJar', 'teacup'],
  clinic:             ['medicine', 'bandage', 'thermometer', 'icePack', 'apple', 'teacup', 'teddy', 'flower', 'magnifier', 'alarmClock', 'diary', 'snowGlobe'],
  ward:               ['teddy', 'bandage', 'thermometer', 'icePack', 'plushOcto', 'musicBox', 'flower', 'apple', 'teacup', 'book', 'snowGlobe', 'pillow'],
  park:               ['ticket', 'popcorn', 'confettiPop', 'unicornPlush', 'balloonToy', 'cotton', 'icecream', 'sunglasses', 'camera', 'lollipop', 'pretzel', 'gummyBears'],
  palladian:          ['scissors', 'marbleBust', 'handFan', 'roseBloom', 'musicBox', 'chessSet', 'crown', 'corgiPlush', 'waffle', 'latte', 'book', 'jewelBox', 'quill'],
  hundertwasser:      ['scissors', 'wateringCan', 'prism', 'snowGlobe', 'butterfly', 'cuckooClock', 'ukulele', 'musicBox', 'flower', 'teacup', 'waffle', 'camera'],
  bauhaus:            ['scissors', 'chessSet', 'enigmaRotor', 'prism', 'globeMini', 'vinylDisc', 'camera', 'latte', 'sushi', 'teacup', 'sunglasses', 'dice'],
  nursery:            ['teddy', 'plushOcto', 'duck', 'musicBox', 'ball', 'balloonToy', 'strawberry', 'cupcake', 'pillow', 'bathBomb', 'sponge', 'snowGlobe', 'fairyJar'],
  graveyard:          ['lantern', 'candle', 'bone', 'goldKey', 'batToy', 'spider', 'mushroom', 'potion', 'crystalGem', 'roseBloom', 'scroll', 'owl', 'wand'],
  outdoor:            ['scissors', 'wateringCan', 'butterfly', 'honeyBee', 'gardenGnome', 'flower', 'ball', 'skateboard', 'balloonToy', 'pretzel', 'duck', 'conch'],
};

function getRoomCuriosityPool(venueId, room) {
  const key = room.artStyle || room.id;
  if (room.building === 'outdoor') {
    if (venueId === 'skichalet') return ['sled', 'skiGoggles', 'snowball', 'cowbell', 'camera', 'balloonToy', 'confettiPop', 'sunglasses', 'snowGlobe', 'duck'];
    if (venueId === 'lighthouse') return ROOM_CURIOSITY_POOLS.lh_sea;
    if (venueId === 'church') return ['flower', 'roseBloom', 'peaceDove', 'wateringCan', 'candle', 'book'];
    if (venueId === 'park') return ROOM_CURIOSITY_POOLS.park;
    if (venueId === 'trinity') return ['duck', 'prism', 'owl', 'apple', 'butterfly', 'book', 'teacup', 'ball', 'camera', 'flower', 'ukulele', 'crown'];
    if (venueId === 'littleshop') return ROOM_CURIOSITY_POOLS.littleshop;
    return ['scissors', 'wateringCan', 'butterfly', 'honeyBee', 'gardenGnome', 'flower', 'ball', 'skateboard', 'balloonToy', 'duck', 'confettiPop', 'camera'];
  }
  // Room-specific overrides so EVERY room's starting objects truly belong to that room!
  if (room.id === 'lh_bunk') return ['alarmClock', 'pillow', 'slippers', 'diary', 'book', 'lantern', 'compass', 'snowGlobe', 'teacup', 'camera'];
  if (room.id === 'lh_gal') return ['kettle', 'teacup', 'croissant', 'cheeseWheel', 'jamJar', 'mixingBowl', 'eggTimer', 'pepperMill', 'apple', 'pretzel'];
  if (room.id === 'ch_choir') return ['musicBox', 'book', 'scroll', 'candle', 'peaceDove', 'trumpet', 'flower', 'crown'];
  if (room.id === 'ch_nave') return ['candle', 'book', 'flower', 'roseBloom', 'peaceDove', 'scroll', 'musicBox', 'trumpet'];
  return ROOM_CURIOSITY_POOLS[key]
    || ROOM_CURIOSITY_POOLS[venueId]
    || ROOM_CURIOSITY_POOLS.living;
}

export function buildEnrichedPropsForVenue(venueType, baseProps) {
  const venue = getVenueConfig(venueType);
  const result = baseProps.map(p => [...p]); // [kind, x, y, floor]

  for (const room of venue.rooms) {
    if (room.id === 'stairs0' || room.id === 'stairs1' || room.id === 'stairs_b' || room.id === 'terrace') continue;
    const roomStations = venue.stations.filter(s => s.floor === room.floor && s.x >= room.x1 && s.x <= room.x2);
    const roomProps = result.filter(p => p[3] === room.floor && p[1] >= room.x1 && p[1] <= room.x2);
    const usedKinds = new Set(roomProps.map(p => p[0]));
    const currentCount = roomStations.length + roomProps.length;
    const needed = Math.max(0, 10 - currentCount);
    if (needed === 0) continue;

    const pool = getRoomCuriosityPool(venue.id, room).filter(k => !usedKinds.has(k));
    const floorY = room.floor === 1 ? FLOOR_1_Y : (room.floor === -1 ? FLOOR_B_Y : FLOOR_0_Y);
    const padX = 36;
    const span = Math.max(44, (room.x2 - room.x1) - padX * 2);
    const isInterior = room.building !== 'outdoor' && room.wall;
    const isSkiOutdoor = room.id === 'sk_slope';
    if (isSkiOutdoor) continue; // Keep the painted St. Anton Alpine Ski Piste completely free of stray floating floor props!
    const isSeaOutdoor = room.id === 'lh_sea_l' || room.id === 'lh_jetty';
    const isChurchOutdoor = venue.id === 'church' && room.building === 'outdoor';
    // Keep lighthouse shoreline & serene churchyard crisp (max 3 curated items — NO litter!)
    const targetNeeded = (isSeaOutdoor || isChurchOutdoor) ? Math.min(3, needed) : Math.min(7, needed);
    const tierOffsets = isInterior
      ? [-186, -134, -68, -14, -186, -134, -68, -28, -134, -68]
      : [-10, -28, -18, -42, -12, -32, -20, -38, -14, -26];

    for (let i = 0; i < targetNeeded && i < pool.length; i++) {
      const kind = pool[i];
      const frac = (i + 0.5) / Math.max(1, targetNeeded);
      const jitterX = ((i * 37) % 15) - 7;
      const px = Math.round(room.x1 + padX + span * frac + jitterX);
      const py = isSkiOutdoor
        ? Math.round(floorY - 22 - frac * 170) // Seated directly along the diagonal snowy slope!
        : (floorY + tierOffsets[i % tierOffsets.length]);
      result.push([kind, px, py, room.floor]);
      usedKinds.add(kind);
    }
  }
  return result;
}
