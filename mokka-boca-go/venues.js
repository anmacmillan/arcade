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
} from './world.js?v=10';

export const VENUE_TYPES = [
  { id: 'villa',    name: 'Family Villa',    emoji: '🏡', defaultRoof: 'coral',    desc: 'Bedroom, Bath, Kitchen, Living & Café' },
  { id: 'school',   name: 'Mokka Academy',   emoji: '🏫', defaultRoof: 'gold',     desc: 'Classroom, Science Lab, Music & Playground' },
  { id: 'hospital', name: 'Sunny Hospital',  emoji: '🏥', defaultRoof: 'sky',      desc: 'X-Ray Clinic, Ward, Nursery & Ambulance' },
  { id: 'park',     name: 'Theme Park',      emoji: '🎡', defaultRoof: 'berry',    desc: 'Ferris Wheel, Claw Arcade & Fireworks' },
  { id: 'haunted',  name: 'Haunted Mansion', emoji: '👻', defaultRoof: 'lavender', desc: 'Potion Lab, Pipe Organ, Secret Door & Pumpkins' },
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

  if (venueType === 'park') {
    return {
      id: 'park',
      signText: '🎡  MOKKA THEME PARK  🎆',
      wingSign: '🍭  SWEET SHOP & STAGE  🍿',
      rooms: makeRooms({
        upL:  { name: 'Claw Arcade',  wall: '#f2e8ff', stripe: '#e2d1ff', floor: '#d6c7ed', art: 'arcade' },
        upR:  { name: 'Photo Booth',  wall: '#ffeaf4', stripe: '#ffd6ea', floor: '#f0d6e4', art: 'photo' },
        dnL:  { name: 'Sweet Shop',   wall: '#fff4de', stripe: '#ffe5ba', floor: '#f2d8b8', art: 'sweets' },
        dnR:  { name: 'Carousel Hall',wall: '#e8f8ff', stripe: '#d2f0ff', floor: '#d9ecf5', art: 'carousel' },
        yard: { name: 'Ferris Plaza', floor: '#86d27a' },
        terr: { name: 'Fireworks Deck',floor: '#c9a6d9' },
        wing: { name: 'Popcorn Tent', wall: '#fff0e8', stripe: '#ffdec9', floor: '#e8cba8', art: 'tent' },
      }),
      stations: [
        { id: 'claw',      name: 'Claw Machine', emoji: '🧸', room: 'r_up_l', floor: 1, x: 210, y: FLOOR_1_Y, w: 116, h: 148, capacity: 1, tappable: true, action: 'claw', verb: 'winning plushies on the claw machine', effects: { fun: 36 }, duration: 6, stars: 6 },
        { id: 'arcadeCab', name: 'Pixel Arcade', emoji: '🕹️', room: 'r_up_l', floor: 1, x: 396, y: FLOOR_1_Y, w: 108, h: 136, capacity: 2, tappable: true, action: 'arcade', verb: 'beating the high score', effects: { fun: 34, social: 14 }, duration: 6, stars: 5 },
        { id: 'wardrobe',  name: 'Costume Booth', emoji: '👑', room: 'r_up_r', floor: 1, x: 760, y: FLOOR_1_Y, w: 94, h: 144, capacity: 1, tappable: true, action: 'dressup', verb: 'snapping silly costume photos', effects: { fun: 28, social: 14 }, duration: 5.5, stars: 4 },
        { id: 'easel',     name: 'Face Paint', emoji: '🎨', room: 'r_up_r', floor: 1, x: 954, y: FLOOR_1_Y, w: 84, h: 134, capacity: 1, tappable: true, action: 'paint', verb: 'painting rainbow stars', effects: { fun: 28 }, duration: 6, stars: 5 },
        { id: 'cottonCandy',name:'Cotton Candy', emoji: '🍭', room: 'r_dn_l', floor: 0, x: 186, y: FLOOR_0_Y, w: 120, h: 124, capacity: 1, tappable: true, action: 'snack', verb: 'spinning fluffy pink cotton candy', effects: { hunger: 26, fun: 26 }, duration: 5.5, stars: 4 },
        { id: 'table',     name: 'Ice Cream Bar', emoji: '🍦', room: 'r_dn_l', floor: 0, x: 386, y: FLOOR_0_Y, w: 132, h: 86, capacity: 2, tappable: true, action: 'eat', verb: 'sharing giant gelato sundaes', effects: { hunger: 32, fun: 18, social: 14 }, duration: 6 },
        { id: 'carousel',  name: 'Pony Carousel', emoji: '🎠', room: 'r_dn_r', floor: 0, x: 856, y: FLOOR_0_Y, w: 220, h: 158, capacity: 2, tappable: true, action: 'ride', verb: 'riding the pastel pony carousel', effects: { fun: 38, social: 12 }, duration: 7, stars: 6 },
        { id: 'ferris',    name: 'Ferris Wheel', emoji: '🎡', room: 'yard', floor: 0, x: 1246, y: FLOOR_0_Y, w: 186, h: 240, capacity: 2, tappable: true, action: 'ferris', verb: 'soaring high on the Ferris wheel', effects: { fun: 42, social: 14 }, duration: 7.5, stars: 8 },
        { id: 'bakery',    name: 'Popcorn Cart', emoji: '🍿', room: 'wing', floor: 0, x: 1540, y: FLOOR_0_Y, w: 120, h: 112, capacity: 1, tappable: true, action: 'pastry', verb: 'popping buttery cinema popcorn', effects: { hunger: 28, fun: 18 }, duration: 5.5, stars: 4 },
        { id: 'radio',     name: 'Disco Stage', emoji: '🪩', room: 'wing', floor: 0, x: 1734, y: FLOOR_0_Y, w: 110, h: 110, capacity: 2, tappable: true, action: 'dance', verb: 'dancing under the carnival lights', effects: { fun: 34, social: 18 }, duration: 6.5, stars: 5 },
        { id: 'fireworks', name: 'Fireworks Box', emoji: '🎆', room: 'terrace', floor: 1, x: 1620, y: FLOOR_1_Y, w: 120, h: 110, capacity: 1, tappable: true, action: 'fireworks', verb: 'launching colourful sky fireworks', effects: { fun: 40, social: 16 }, duration: 6, stars: 8 },
      ],
      defaultProps: [
        ['icecream', 368, FLOOR_0_Y - 50, 0], ['cupcake', 404, FLOOR_0_Y - 50, 0],
        ['boba', 1545, FLOOR_0_Y - 62, 0], ['teddy', 220, FLOOR_1_Y - 12, 1],
        ['wand', 780, FLOOR_1_Y - 12, 1], ['disco', 1730, FLOOR_0_Y - 12, 0],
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
  const icons = {
    school:   ['📐', '🧪', '🍱', '🎹', '🏀', '📚'],
    hospital: ['🩻', '🛏️', '📋', '🍼', '🚑', '🧃'],
    park:     ['🧸', '👑', '🍭', '🎠', '🎡', '🍿'],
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
