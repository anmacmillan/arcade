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
} from './world.js?v=12';

export const VENUE_TYPES = [
  { id: 'villa',         name: 'Family Villa',      emoji: '🏡', defaultRoof: 'coral',    desc: 'Storybook Villa, Garden & Mokka Café' },
  { id: 'palladian',     name: 'Palladian Villa',   emoji: '🏛️', defaultRoof: 'coral',    desc: 'Venetian Villa Rotonda, Frescoed Salon & Pool' },
  { id: 'hundertwasser', name: 'Hundertwasser',     emoji: '🌈', defaultRoof: 'gold',     desc: 'Vienna Mosaic House, Onion Domes, Tree-Tenants & Pool' },
  { id: 'bauhaus',       name: 'Bauhaus Villa',     emoji: '🟦', defaultRoof: 'sky',      desc: 'Le Corbusier Villa Savoye, Ribbon Windows & Pool' },
  { id: 'loft',          name: 'Holiday Loft',      emoji: '🎄', defaultRoof: 'lavender', desc: 'Open Great Room, Fireplace, Tree & Glass Spa' },
  { id: 'school',        name: 'Mokka Academy',     emoji: '🏫', defaultRoof: 'gold',     desc: 'Classroom, Science Lab, Music & Playground' },
  { id: 'hospital',      name: 'Sunny Hospital',    emoji: '🏥', defaultRoof: 'sky',      desc: 'X-Ray Clinic, Ward, Nursery & Ambulance' },
  { id: 'park',          name: 'Theme Park',        emoji: '🎢', defaultRoof: 'berry',    desc: 'Outdoor Rollercoaster, Ferris Wheel, Carousel & Stands' },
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
        { id: 'bed',       name: 'Cosy Ward Bed', emoji: '🛏️', room: 'r_up_r', floor: 1, x: 862, y: FLOOR_1_Y, w: 176, h: 86, capacity: 2, action: 'sleep', verb: 'resting under the soft blanket', effects: { energy: 34, hygiene: 8 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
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
        { id: 'bed',            name: 'Silk Canopy Bed',  emoji: '🛏️', room: 'p_bed',   floor: 1, x: 236,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 2, action: 'sleep', verb: 'napping in the Venetian suite', effects: { energy: 32 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',       name: 'Ballroom Closet',  emoji: '👗', room: 'p_bed',   floor: 1, x: 424,  y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'trying on Renaissance masquerade looks', effects: { fun: 20 }, duration: 5.5, stars: 3 },
        { id: 'harpsichord',    name: 'Harpsichord',      emoji: '🎼', room: 'p_lib',   floor: 1, x: 760,  y: FLOOR_1_Y, w: 128, h: 138, capacity: 1, tappable: true, action: 'music', verb: 'playing Vivaldi on the painted harpsichord', effects: { fun: 34, social: 14 }, duration: 6.5, stars: 6 },
        { id: 'bookshelf',      name: 'Palladio Library', emoji: '📚', room: 'p_lib',   floor: 1, x: 936,  y: FLOOR_1_Y, w: 80,  h: 138, capacity: 1, tappable: true, action: 'read', verb: 'sketching classical villa plans', effects: { fun: 22 }, duration: 6, stars: 4 },
        { id: 'easel',          name: 'Fresco Easel',     emoji: '🎨', room: 'p_lib',   floor: 1, x: 1068, y: FLOOR_1_Y, w: 78,  h: 138, capacity: 1, tappable: true, action: 'paint', verb: 'painting Italian landscape frescoes', effects: { fun: 28 }, duration: 6.5, stars: 5 },
        { id: 'sink',           name: 'Marble Vanity',    emoji: '🪥', room: 'p_spa',   floor: 1, x: 1236, y: FLOOR_1_Y, w: 78,  h: 132, capacity: 1, tappable: true, action: 'wash', verb: 'freshening up at the marble basin', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',         name: 'Villa Loo',        emoji: '🚽', room: 'p_spa',   floor: 1, x: 1344, y: FLOOR_1_Y, w: 62,  h: 86,  capacity: 1, tappable: true, action: 'loo', verb: 'using the villa restroom', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'bath',           name: 'Roman Bath',       emoji: '🫧', room: 'p_spa',   floor: 1, x: 1502, y: FLOOR_1_Y, w: 146, h: 112, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'relaxing in the warm marble bath', effects: { hygiene: 40, fun: 16 }, duration: 7, seatOffset: { x: 0, y: -14 } },
        // Downstairs Grand Salon + Tuscan Kitchen + Cypress Swimming Pool!
        { id: 'fireplace',      name: 'Villa Hearth',     emoji: '🔥', room: 'p_salon', floor: 0, x: 178,  y: FLOOR_0_Y, w: 136, h: 152, capacity: 1, tappable: true, action: 'lounge', verb: 'warming by the grand stone hearth', effects: { energy: 22, fun: 18 }, duration: 6.5, stars: 4 },
        { id: 'palladianTable', name: 'Marble Banquet',   emoji: '🍇', room: 'p_salon', floor: 0, x: 404,  y: FLOOR_0_Y, w: 164, h: 116, capacity: 2, action: 'eat', verb: 'feasting on Venetian grapes & gelato', effects: { hunger: 36, social: 22 }, duration: 6.5, stars: 4 },
        { id: 'sofa',           name: 'Salon Settee',     emoji: '🛋️', room: 'p_salon', floor: 0, x: 758,  y: FLOOR_0_Y, w: 166, h: 108, capacity: 2, action: 'lounge', verb: 'lounging in the frescoed grand salon', effects: { energy: 18, social: 18 }, duration: 7, petFriendly: true },
        { id: 'tv',             name: 'Cinema Cabinet',   emoji: '📺', room: 'p_salon', floor: 0, x: 966,  y: FLOOR_0_Y, w: 108, h: 114, capacity: 2, tappable: true, stateKey: 'tvOn', action: 'watch', verb: 'watching Italian cartoons', effects: { fun: 28, social: 10 }, duration: 6.5 },
        { id: 'fridge',         name: 'Gelato Fridge',    emoji: '🍦', room: 'p_kitch', floor: 0, x: 1226, y: FLOOR_0_Y, w: 92,  h: 158, capacity: 1, tappable: true, stateKey: 'fridgeOpen', action: 'snack', verb: 'grabbing fresh berries & gelato', effects: { hunger: 32 }, duration: 5 },
        { id: 'stove',          name: 'Pasta Stove',      emoji: '🍕', room: 'p_kitch', floor: 0, x: 1366, y: FLOOR_0_Y, w: 100, h: 118, capacity: 1, tappable: true, action: 'cook', verb: 'baking wood-fired pizza & pastries', effects: { hunger: 30, fun: 20 }, duration: 6.5, stars: 4 },
        { id: 'espresso',       name: 'Espresso Bar',     emoji: '☕', room: 'p_kitch', floor: 0, x: 1522, y: FLOOR_0_Y, w: 120, h: 120, capacity: 1, tappable: true, action: 'barista', verb: 'pulling silky Veneto cappuccinos', effects: { energy: 24, fun: 18 }, duration: 5.5, stars: 5 },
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
        { id: 'bed',        name: 'Patchwork Bed',   emoji: '🛏️', room: 'hw_bed',  floor: 1, x: 236,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 2, action: 'sleep', verb: 'dreaming of golden onion domes', effects: { energy: 32 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',   name: 'Rainbow Closet',  emoji: '👗', room: 'hw_bed',  floor: 1, x: 424,  y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'mixing bold Viennese colours', effects: { fun: 22 }, duration: 5.5, stars: 3 },
        { id: 'easel',      name: 'Spiral Canvas',   emoji: '🎨', room: 'hw_art',  floor: 1, x: 744,  y: FLOOR_1_Y, w: 80,  h: 140, capacity: 1, tappable: true, action: 'paint', verb: 'painting joyful Hundertwasser spirals', effects: { fun: 34 }, duration: 6.5, stars: 6 },
        { id: 'computer',   name: 'Design Desk',     emoji: '🖥️', room: 'hw_art',  floor: 1, x: 924,  y: FLOOR_1_Y, w: 112, h: 118, capacity: 1, tappable: true, stateKey: 'pcOn', action: 'gaming', verb: 'designing crazy eco-towers on the PC', effects: { fun: 34 }, duration: 6.5, stars: 5 },
        { id: 'bookshelf',  name: 'Art Bookshelf',   emoji: '📚', room: 'hw_art',  floor: 1, x: 1074, y: FLOOR_1_Y, w: 76,  h: 136, capacity: 1, tappable: true, action: 'read', verb: 'flipping through architecture books', effects: { fun: 22 }, duration: 6, stars: 3 },
        { id: 'sink',       name: 'Tiled Basin',     emoji: '🪥', room: 'hw_bath', floor: 1, x: 1236, y: FLOOR_1_Y, w: 78,  h: 132, capacity: 1, tappable: true, action: 'wash', verb: 'splashing at the mosaic basin', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'mosaicTub',  name: 'Mosaic Swan Tub', emoji: '🫧', room: 'hw_bath', floor: 1, x: 1468, y: FLOOR_1_Y, w: 162, h: 134, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'soaking in the rainbow mosaic tub!', effects: { hygiene: 44, fun: 24 }, duration: 7.5, seatOffset: { x: 0, y: -18 }, stars: 5 },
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
        { id: 'bed',         name: 'Modernist Bed',   emoji: '🛏️', room: 'bh_bed',  floor: 1, x: 236,  y: FLOOR_1_Y, w: 158, h: 118, capacity: 2, action: 'sleep', verb: 'resting by the ribbon windows', effects: { energy: 32 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',    name: 'Studio Closet',   emoji: '👗', room: 'bh_bed',  floor: 1, x: 424,  y: FLOOR_1_Y, w: 80,  h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'styling crisp modernist outfits', effects: { fun: 20 }, duration: 5.5, stars: 3 },
        { id: 'computer',    name: 'Design PC',       emoji: '🖥️', room: 'bh_des',  floor: 1, x: 752,  y: FLOOR_1_Y, w: 112, h: 118, capacity: 1, tappable: true, stateKey: 'pcOn', action: 'gaming', verb: 'building geometric worlds on the PC', effects: { fun: 36 }, duration: 6.5, stars: 5 },
        { id: 'easel',       name: 'Mondrian Easel',  emoji: '🎨', room: 'bh_des',  floor: 1, x: 920,  y: FLOOR_1_Y, w: 80,  h: 140, capacity: 1, tappable: true, action: 'paint', verb: 'painting red, yellow & blue Bauhaus art', effects: { fun: 32 }, duration: 6.5, stars: 5 },
        { id: 'bookshelf',   name: 'Design Archive',  emoji: '📚', room: 'bh_des',  floor: 1, x: 1068, y: FLOOR_1_Y, w: 76,  h: 136, capacity: 1, tappable: true, action: 'read', verb: 'studying Le Corbusier blueprints', effects: { fun: 22 }, duration: 6, stars: 4 },
        { id: 'sink',        name: 'Terrazzo Sink',   emoji: '🪥', room: 'bh_spa',  floor: 1, x: 1236, y: FLOOR_1_Y, w: 78,  h: 132, capacity: 1, tappable: true, action: 'wash', verb: 'freshening up at the clean sink', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',      name: 'Studio Loo',      emoji: '🚽', room: 'bh_spa',  floor: 1, x: 1344, y: FLOOR_1_Y, w: 62,  h: 86,  capacity: 1, tappable: true, action: 'loo', verb: 'using the minimalist loo', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'bath',        name: 'Sunlit Bath',     emoji: '🫧', room: 'bh_spa',  floor: 1, x: 1502, y: FLOOR_1_Y, w: 146, h: 112, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'soaking under the sky terrace', effects: { hygiene: 40, fun: 16 }, duration: 7, seatOffset: { x: 0, y: -14 } },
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
        { id: 'bed',       name: 'Cloud Bed',      emoji: '🛏️', room: 'l_bed', floor: 1, x: 230, y: FLOOR_1_Y, w: 158, h: 118, capacity: 2, action: 'sleep', verb: 'dreaming cosy loft dreams', effects: { energy: 30 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
        { id: 'wardrobe',  name: 'Style Closet',   emoji: '👗', room: 'l_bed', floor: 1, x: 386, y: FLOOR_1_Y, w: 78, h: 146, capacity: 1, tappable: true, action: 'dressup', verb: 'picking party outfits', effects: { fun: 18 }, duration: 5.5, stars: 3 },
        { id: 'bookshelf', name: 'Story Shelf',    emoji: '📚', room: 'l_bed', floor: 1, x: 486, y: FLOOR_1_Y, w: 74, h: 136, capacity: 1, tappable: true, action: 'read', verb: 'curled up with a story', effects: { fun: 20 }, duration: 6, stars: 3 },
        // Upstairs Music & Game Loft
        { id: 'computer',  name: 'Gaming PC',      emoji: '🖥️', room: 'l_studio', floor: 1, x: 748, y: FLOOR_1_Y, w: 112, h: 116, capacity: 1, tappable: true, stateKey: 'pcOn', action: 'gaming', verb: 'playing pixel games in the loft', effects: { fun: 36, social: 10 }, duration: 6.5, stars: 5 },
        { id: 'piano',     name: 'Upright Piano',  emoji: '🎹', room: 'l_studio', floor: 1, x: 938, y: FLOOR_1_Y, w: 126, h: 124, capacity: 1, tappable: true, action: 'music', verb: 'playing festive piano tunes', effects: { fun: 34, social: 14 }, duration: 6.5, stars: 5 },
        { id: 'easel',     name: 'Art Easel',      emoji: '🎨', room: 'l_studio', floor: 1, x: 1106, y: FLOOR_1_Y, w: 78, h: 138, capacity: 1, tappable: true, action: 'paint', verb: 'painting snowy landscapes', effects: { fun: 28 }, duration: 6.5, stars: 5 },
        // Upstairs Glass Spa
        { id: 'sink',      name: 'Spa Vanity',     emoji: '🪥', room: 'l_spa', floor: 1, x: 1260, y: FLOOR_1_Y, w: 78, h: 132, capacity: 1, tappable: true, action: 'wash', verb: 'freshening up at the vanity', effects: { hygiene: 24 }, duration: 4.5 },
        { id: 'toilet',    name: 'Mini Loo',       emoji: '🚽', room: 'l_spa', floor: 1, x: 1362, y: FLOOR_1_Y, w: 62, h: 86, capacity: 1, tappable: true, action: 'loo', verb: 'using the spa loo', effects: { hygiene: 12 }, duration: 3.5 },
        { id: 'bath',      name: 'Clawfoot Tub',   emoji: '🫧', room: 'l_spa', floor: 1, x: 1546, y: FLOOR_1_Y, w: 146, h: 112, capacity: 1, tappable: true, stateKey: 'bathFull', action: 'bath', verb: 'soaking in warm spa bubbles', effects: { hygiene: 40, fun: 16 }, duration: 7, seatOffset: { x: 0, y: -14 } },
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
        { id: 'ferris',       name: 'Giant Ferris',    emoji: '🎡', room: 'pk_midway', floor: 0, x: 676,  y: FLOOR_0_Y, w: 220, h: 290, capacity: 2, tappable: true, action: 'ferris', verb: 'soaring high on the Giant Ferris Wheel', effects: { fun: 42, social: 16 }, duration: 7.5, stars: 8 },
        { id: 'carousel',     name: 'Pony Carousel',   emoji: '🎠', room: 'pk_midway', floor: 0, x: 966,  y: FLOOR_0_Y, w: 210, h: 190, capacity: 2, tappable: true, action: 'ride', verb: 'riding the pastel unicorn carousel', effects: { fun: 38, social: 14 }, duration: 7, stars: 6 },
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
        { id: 'bed',          name: 'Velvet Canopy',   emoji: '🛏️', room: 'r_up_l', floor: 1, x: 224, y: FLOOR_1_Y, w: 162, h: 118, capacity: 2, action: 'sleep', verb: 'dreaming of friendly ghosts', effects: { energy: 30 }, duration: 8, petFriendly: true, seatOffset: { x: 0, y: -22 } },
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
  const pick = (r, emoji) => ({
    id: r.id,
    label: r.name.split(' ')[0],
    emoji,
    rect: { x1: r.x1, x2: r.x2, y1: r.y1, y2: r.y2 },
  });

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
  const icons = {
    school:   ['📐', '🧪', '🍱', '🎹', '🏀', '📚'],
    hospital: ['🩻', '🛏️', '📋', '🍼', '🚑', '🧃'],
    haunted:  ['🧙', '🧪', '🗝️', '🎹', '🎃', '🔮'],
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
