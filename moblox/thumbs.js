// Moblox — live 3D wardrobe thumbnails: every card shows the real item on the player's own avatar.
// Renders one small picture per frame into a corner of the main canvas just before the game draws over it,
// so there is no second WebGL context to exhaust on an iPad.
import * as THREE from './three.module.js';
import { buildRobloxAvatar, animateAvatar, buildPetMesh, disposeAvatar } from './avatar.js';
import { buildManicureHand } from './beauty.js';

const VIEWS = { //       look-at y, visible height, turn
  outfit: { y: 1.33, h: 2.94, yaw: Math.PI + 0.45 },
  head:   { y: 2.10, h: 1.42, yaw: Math.PI + 0.42 },
  hat:    { y: 2.26, h: 1.55, yaw: Math.PI + 0.34 },
  wings:  { y: 1.36, h: 2.62, yaw: 0.30 },
  bust:   { y: 1.86, h: 1.45, yaw: Math.PI + 0.10 },
  pet:    { y: 0.02, h: 1.15, yaw: Math.PI + 0.45 },
  face:   { y: 2.06, h: 0.92, yaw: Math.PI + 0.16 },
  hand:   { y: 0.30, h: 2.06, yaw: 0, size: 420 },
};

export function createThumbs(renderer, getEnv) {
  const scene = new THREE.Scene();
  const bg = document.createElement('canvas'); bg.width = bg.height = 64;
  const g = bg.getContext('2d'), gr = g.createRadialGradient(32, 26, 4, 32, 32, 46);
  gr.addColorStop(0, '#fff8f3'); gr.addColorStop(1, '#f6d3d6');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  scene.background = new THREE.CanvasTexture(bg);
  scene.background.colorSpace = THREE.SRGBColorSpace;
  scene.add(new THREE.HemisphereLight(0xfff4ec, 0xd89aa4, 1.55));
  const key = new THREE.DirectionalLight(0xfff0dd, 1.9); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb4da, 0.8); rim.position.set(-5, 4, -4); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 40);

  const cache = new Map(); // key -> data URL
  let queue = [];          // [{ key, spec, cb }]
  const out = document.createElement('canvas');

  function render(spec, size = VIEWS[spec.view].size || 200) {
    scene.environment = getEnv();
    const v = VIEWS[spec.view], pr = renderer.getPixelRatio(), dom = renderer.domElement;
    size = Math.min(size, dom.width, dom.height);
    let av = null, obj;
    if (spec.view === 'pet') { obj = buildPetMesh(spec.pet); obj.position.set(0, 0, 0); }
    else if (spec.view === 'hand') obj = buildManicureHand(spec.style);
    else {
      av = buildRobloxAvatar(spec.style, spec.eq || {}, { showNametag: false });
      av.blinkSeed = 1;
      animateAvatar(av, { onGround: true, moving: false }, 1, 0.4);
      obj = av.root;
    }
    obj.rotation.y = v.yaw;
    scene.add(obj);
    const dist = v.h / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
    cam.position.set(0, v.y + 0.12 * dist * 0.5, dist);
    cam.lookAt(0, v.y, 0);
    renderer.setScissorTest(true);
    renderer.setViewport(0, 0, size / pr, size / pr);
    renderer.setScissor(0, 0, size / pr, size / pr);
    renderer.render(scene, cam);
    out.width = out.height = size;
    out.getContext('2d').drawImage(dom, 0, dom.height - size, size, size, 0, 0, size, size);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, dom.width / pr, dom.height / pr);
    scene.remove(obj);
    if (av) disposeAvatar(av); else obj.traverse(o => { if (!o.geometry?.userData.shared) o.geometry?.dispose(); });
    return out.toDataURL('image/jpeg', 0.88);
  }

  return {
    render,
    /** Returns the picture now if it is cached, otherwise queues it and calls back when drawn. */
    get(key, spec, cb) {
      if (cache.has(key)) return cache.get(key);
      queue.push({ key, spec, cb });
      return null;
    },
    /** Forget pictures nobody is waiting for any more (tab or colour changed). */
    clearQueue() { queue = []; },
    tick() {
      const job = queue.shift();
      if (!job) return;
      if (!cache.has(job.key)) {
        if (cache.size > 160) cache.delete(cache.keys().next().value);
        cache.set(job.key, render(job.spec));
      }
      job.cb(cache.get(job.key));
    },
  };
}
