// Studio Asset Loader for Mokka Boca Go v10:
// Loads all 16 Nano Banana 3 illustrated 1-point perspective room plates,
// the full 16:9 Toca-style World Explorer Island Map,
// and 52 transparent PNG character, skeleton, pet, vehicle, map-building & 3/4 furniture sprites!

export const ROOM_IMAGES = {};
export const SPRITE_IMAGES = {};

const ASSET_VER = '?v=21';

const ROOM_FILES = {
  // World Explorer 3-Island Mokka Archipelago Maps!
  island_map:          'assets/island_world_map.jpg',
  island_capitals_map: 'assets/island_capitals_map.jpg',
  island_alpine_map:   'assets/island_alpine_map.jpg',
  // Villa & Mokka Café
  bedroom:           'assets/room_bedroom.jpg',
  bath:              'assets/room_bath.jpg',
  kitchen:           'assets/room_kitchen.jpg',
  living:            'assets/room_living.jpg',
  cafe:              'assets/room_cafe.jpg',
  // School (Mokka Academy)
  classroom:         'assets/room_school_class.jpg',
  science:           'assets/room_school_lab.jpg',
  cafeteria:         'assets/room_school_cafe.jpg',
  music:             'assets/room_school_lab.jpg',
  library:           'assets/room_school_cafe.jpg',
  // Hospital (Sunny Hospital)
  clinic:            'assets/room_hospital_clinic.jpg',
  ward:              'assets/room_hospital_ward.jpg',
  reception:         'assets/room_hospital_clinic.jpg',
  nursery:           'assets/room_hospital_ward.jpg',
  pharmacy:          'assets/room_cafe.jpg',
  // Theme Park
  arcade:            'assets/room_park_arcade.jpg',
  photo:             'assets/room_park_arcade.jpg',
  sweets:            'assets/room_park_carousel.jpg',
  carousel:          'assets/room_park_carousel.jpg',
  tent:              'assets/room_park_carousel.jpg',
  // Architectural Icon Interiors (Palladio, Hundertwasser, Bauhaus, Buckingham, Dracula, Church, Panopticon, Botanique!)
  palladian:         'assets/room_palladian_salon.jpg',
  hundertwasser:     'assets/room_hundertwasser_room.jpg',
  bauhaus:           'assets/room_bauhaus_loft.jpg',
  palace:            'assets/room_palace_throne.jpg',
  dracula:           'assets/room_dracula_hall.jpg',
  church:            'assets/room_church_nave.jpg',
  panopticon:        'assets/room_panopticon.jpg',
  botanique:         'assets/room_botanique.jpg',
  trinity:           'assets/room_trinity_hall.jpg',
  louvre:            'assets/room_louvre_gallery.jpg',
  trianon:           'assets/room_petit_trianon.jpg',
  sweetshop:         'assets/room_sweet_shop.jpg',
  littleshop:        'assets/room_little_shop.jpg',
  skichalet:         'assets/room_ski_chalet.jpg',
  lighthouse:        'assets/room_lighthouse.jpg',
  lighthouse_lantern:'assets/room_lighthouse_lantern.jpg',
  // Haunted Manor (+ Underground Stone Basement Crypt!)
  attic:             'assets/room_haunted_attic.jpg',
  potion:            'assets/room_haunted_attic.jpg',
  spookylib:         'assets/room_haunted_ballroom.jpg',
  ballroom:          'assets/room_haunted_ballroom.jpg',
  crystal:           'assets/room_haunted_crystal.jpg',
  basement:          'assets/room_haunted_basement.jpg',
};

const SPRITE_FILES = {
  // Core Cast Characters & Friendly Basement Skeleton
  char_mokka:          'assets/sprites/char_mokka.png',
  char_pippa:          'assets/sprites/char_pippa.png',
  char_boba:           'assets/sprites/char_boba.png',
  char_lulu:           'assets/sprites/char_lulu.png',
  char_sunny:          'assets/sprites/char_sunny.png',
  char_skeleton:       'assets/sprites/char_skeleton.png',
  char_newton:         'assets/sprites/char_newton.png',
  char_curie:          'assets/sprites/char_curie.png',
  char_turing:         'assets/sprites/char_turing.png',
  char_lovelace:       'assets/sprites/char_lovelace.png',
  // Adorable Pets & Phasing Ghost
  pet_cat:             'assets/sprites/pet_cat.png',
  pet_puppy:           'assets/sprites/pet_puppy.png',
  pet_bunny:           'assets/sprites/pet_bunny.png',
  pet_ghost:           'assets/sprites/pet_ghost.png',
  // World Explorer Isometric 3D Town Buildings
  map_villa_coral:     'assets/sprites/map_villa_coral.png',
  map_villa_lavender:  'assets/sprites/map_villa_lavender.png',
  map_school:          'assets/sprites/map_school.png',
  map_hospital:        'assets/sprites/map_hospital.png',
  map_park:            'assets/sprites/map_park.png',
  map_haunted:         'assets/sprites/map_haunted.png',
  map_palladian:       'assets/sprites/map_palladian.png',
  map_hundertwasser:   'assets/sprites/map_hundertwasser.png',
  map_bauhaus:         'assets/sprites/map_bauhaus.png',
  map_dracula:         'assets/sprites/map_dracula.png',
  map_palace:          'assets/sprites/map_palace.png',
  map_church:          'assets/sprites/map_church.png',
  map_panopticon:      'assets/sprites/map_panopticon.png',
  map_botanique:       'assets/sprites/map_botanique.png',
  map_trinity:         'assets/sprites/map_trinity.png',
  map_louvre:          'assets/sprites/map_louvre.png',
  map_trianon:         'assets/sprites/map_trianon.png',
  map_sweetshop:       'assets/sprites/map_sweetshop.png',
  map_littleshop:      'assets/sprites/map_littleshop.png',
  map_skichalet:       'assets/sprites/map_skichalet.png',
  map_lighthouse:      'assets/sprites/map_lighthouse.png',
  // Street Vehicles & Live Island Circuit Assets
  prop_scooter:        'assets/sprites/prop_scooter.png',
  prop_car:            'assets/sprites/prop_car.png',
  prop_bus:            'assets/sprites/prop_bus.png',
  prop_bike:           'assets/sprites/prop_bike.png',
  prop_train:          'assets/sprites/prop_train.png',
  prop_whale:          'assets/sprites/prop_whale.png',
  prop_dolphin:        'assets/sprites/prop_dolphin.png',
  prop_balloon:        'assets/sprites/prop_balloon.png',
  // Outdoor Theme Park & Festive Holiday Furniture
  furn_ticket_booth:   'assets/sprites/furn_ticket_booth.png',
  furn_icecream_stand: 'assets/sprites/furn_icecream_stand.png',
  furn_park_toilet:    'assets/sprites/furn_park_toilet.png',
  furn_xmas_tree:      'assets/sprites/furn_xmas_tree.png',
  furn_fireplace:      'assets/sprites/furn_fireplace.png',
  furn_presents:       'assets/sprites/furn_presents.png',
  // Swimming Pool & Period Architectural Furniture
  furn_pool:           'assets/sprites/furn_pool.png',
  furn_palladian_table:'assets/sprites/furn_palladian_table.png',
  furn_harpsichord:    'assets/sprites/furn_harpsichord.png',
  furn_hundertwasser_tub:'assets/sprites/furn_hundertwasser_tub.png',
  furn_bauhaus_sofa:   'assets/sprites/furn_bauhaus_sofa.png',
  // Vienna Riesenrad, Palace Throne, Church Altar, Panopticon Tower & Accurate Botanical Specimens!
  furn_riesenrad:      'assets/sprites/furn_riesenrad.png',
  furn_throne:         'assets/sprites/furn_throne.png',
  furn_altar_pews:     'assets/sprites/furn_altar_pews.png',
  furn_watchtower:     'assets/sprites/furn_watchtower.png',
  furn_victoria_lily:  'assets/sprites/furn_victoria_lily.png',
  furn_citrus_orangerie:'assets/sprites/furn_citrus_orangerie.png',
  furn_monstera_palm:  'assets/sprites/furn_monstera_palm.png',
  furn_orchid_terrarium:'assets/sprites/furn_orchid_terrarium.png',
  furn_hammock:        'assets/sprites/furn_hammock.png',
  furn_punt:           'assets/sprites/furn_punt.png',
  furn_mona_lisa:      'assets/sprites/furn_mona_lisa.png',
  furn_candy_counter:  'assets/sprites/furn_candy_counter.png',
  furn_audrey2:        'assets/sprites/furn_audrey2.png',
  furn_venus_trio:     'assets/sprites/furn_venus_trio.png',
  furn_ski_lift:       'assets/sprites/furn_ski_lift.png',
  furn_fresnel:        'assets/sprites/furn_fresnel.png',
  // Full Studio 3/4 Furniture & Vehicle Library
  furn_bed:            'assets/sprites/furn_bed.png',
  furn_exam_bed:       'assets/sprites/furn_exam_bed.png',
  furn_ambulance:      'assets/sprites/furn_ambulance.png',
  furn_helicopter:     'assets/sprites/furn_helicopter.png',
  furn_sofa:           'assets/sprites/furn_sofa.png',
  furn_fridge:         'assets/sprites/furn_fridge.png',
  furn_stove:          'assets/sprites/furn_stove.png',
  furn_bath:           'assets/sprites/furn_bath.png',
  furn_easel:          'assets/sprites/furn_easel.png',
  furn_espresso:       'assets/sprites/furn_espresso.png',
  furn_cauldron:       'assets/sprites/furn_cauldron.png',
  furn_wardrobe:       'assets/sprites/furn_wardrobe.png',
  furn_bookshelf:      'assets/sprites/furn_bookshelf.png',
  furn_tv:             'assets/sprites/furn_tv.png',
  furn_pc:             'assets/sprites/furn_pc.png',
  furn_radio:          'assets/sprites/furn_radio.png',
  furn_cattree:        'assets/sprites/furn_cattree.png',
  furn_vanity:         'assets/sprites/furn_vanity.png',
  furn_toilet:         'assets/sprites/furn_toilet.png',
  furn_table:          'assets/sprites/furn_table.png',
  furn_bakery:         'assets/sprites/furn_bakery.png',
  furn_lamp:           'assets/sprites/furn_lamp.png',
  furn_chalkboard:     'assets/sprites/furn_chalkboard.png',
  furn_piano:          'assets/sprites/furn_piano.png',
  furn_chemlab:        'assets/sprites/furn_chemlab.png',
  furn_xray:           'assets/sprites/furn_xray.png',
  furn_crib:           'assets/sprites/furn_crib.png',
  furn_claw:           'assets/sprites/furn_claw.png',
  furn_arcade:         'assets/sprites/furn_arcade.png',
  furn_carousel:       'assets/sprites/furn_carousel.png',
  furn_organ:          'assets/sprites/furn_organ.png',
  furn_crystal:        'assets/sprites/furn_crystal.png',
  furn_secret_bookcase:'assets/sprites/furn_secret_bookcase.png',
  furn_treasure_chest: 'assets/sprites/furn_treasure_chest.png',
};

let loadedOnce = false;

export function loadRoomAssets() {
  if (loadedOnce) return;
  loadedOnce = true;

  const urlCache = new Map();
  const getOrLoad = (src) => {
    if (!urlCache.has(src)) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src + ASSET_VER;
      urlCache.set(src, img);
    }
    return urlCache.get(src);
  };

  for (const [key, src] of Object.entries(ROOM_FILES)) {
    ROOM_IMAGES[key] = getOrLoad(src);
  }
  for (const [key, src] of Object.entries(SPRITE_FILES)) {
    SPRITE_IMAGES[key] = getOrLoad(src);
  }
}

export function getRoomImage(key) {
  if (!loadedOnce) loadRoomAssets();
  const img = ROOM_IMAGES[key];
  return (img && img.complete && img.naturalWidth > 0) ? img : null;
}

export function getSpriteImage(key) {
  if (!loadedOnce) loadRoomAssets();
  const img = SPRITE_IMAGES[key];
  return (img && img.complete && img.naturalWidth > 0) ? img : null;
}

let cachedGrain = null;
export function getPaperGrainPattern(ctx) {
  if (cachedGrain) return cachedGrain;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  const d = img.data;
  let seed = 4219;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.floor(220 + rand() * 35);
    d[i] = v; d[i + 1] = v - 3; d[i + 2] = v - 9; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  cachedGrain = ctx.createPattern(c, 'repeat');
  return cachedGrain;
}
