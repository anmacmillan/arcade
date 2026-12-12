// Room gouache backdrop loader & procedural warm paper-grain texture generator.

export const ROOM_IMAGES = {};

const IMAGE_FILES = {
  bath:    'assets/room_bath.jpg',
  kitchen: 'assets/room_kitchen.jpg',
  living:  'assets/room_living.jpg',
};

export function loadRoomAssets() {
  for (const [key, src] of Object.entries(IMAGE_FILES)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    ROOM_IMAGES[key] = img;
  }
}

export function getRoomImage(key) {
  const img = ROOM_IMAGES[key];
  return (img && img.complete && img.naturalWidth > 0) ? img : null;
}

// Procedural subtle warm watercolour/gouache paper grain pattern (128x128 tileable)
let cachedGrain = null;
export function getPaperGrainPattern(ctx) {
  if (cachedGrain) return cachedGrain;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  const d = img.data;
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.floor(220 + rand() * 35);
    d[i] = v;
    d[i + 1] = v - 3;
    d[i + 2] = v - 9;
    d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  cachedGrain = ctx.createPattern(c, 'repeat');
  return cachedGrain;
}
