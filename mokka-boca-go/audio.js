// Gentle, tactile Toca-style micro-Foley audio (Web Audio API, zero external files).
// NO looping soundtrack! Only soft wooden pops, water splashes, chimes, and tiny vocal chirps.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = m;
  }

  tone(freq, dur = 0.1, type = 'sine', vol = 0.08, slideTo = null, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur = 0.14, vol = 0.035, filterFreq = 900) {
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  pickup() { this.tone(380, 0.09, 'sine', 0.09, 640); }
  drop()   { this.tone(290, 0.10, 'triangle', 0.10, 170); }
  pop()    { this.tone(480 + Math.random() * 140, 0.065, 'sine', 0.065, 760); }
  door(open = true) { this.tone(open ? 320 : 250, 0.08, 'triangle', 0.07, open ? 440 : 180); }
  switchClick(on = true) { this.tone(on ? 580 : 390, 0.05, 'triangle', 0.065, on ? 720 : 300); }

  eat() {
    this.tone(280, 0.06, 'triangle', 0.08, 410, 0);
    this.tone(330, 0.06, 'triangle', 0.08, 470, 0.085);
    this.tone(540, 0.10, 'sine', 0.06, 680, 0.17);
  }

  bubble() {
    const f = 440 + Math.random() * 260;
    this.tone(f, 0.08, 'sine', 0.045, f * 1.55);
  }

  splash() {
    this.noise(0.24, 0.045, 1100);
    this.tone(240, 0.18, 'sine', 0.05, 140, 0.04);
  }

  flush() {
    // Realistic cheerful swirling toilet flush + cistern refill hiss
    this.noise(0.45, 0.055, 760);
    this.tone(320, 0.36, 'sine', 0.06, 130, 0.04);
    this.tone(240, 0.24, 'triangle', 0.04, 480, 0.34);
  }

  drain() {
    // Bubbly bathtub drain glug-glug-gurgle!
    this.noise(0.32, 0.04, 620);
    [420, 340, 270, 200].forEach((f, i) => {
      this.tone(f, 0.10, 'sine', 0.055, f * 0.65, i * 0.09);
    });
  }

  showerSpray(on = true) {
    this.switchClick(on);
    if (on) this.noise(0.38, 0.036, 2600);
  }

  thunder() {
    // Soft distant storybook rumble for Storm weather
    this.noise(0.55, 0.045, 220);
    this.tone(92, 0.48, 'triangle', 0.06, 48, 0.04);
  }

  steam() {
    this.noise(0.28, 0.032, 2200);
    this.tone(520, 0.10, 'sine', 0.04, 620, 0.18);
  }

  sparkle() {
    [523, 659, 784].forEach((n, i) => this.tone(n, 0.14, 'sine', 0.055, null, i * 0.06));
  }

  // Warm, single soft lo-fi chord swell when tapping the radio (NEVER loops!)
  cozyChord() {
    [261.63, 329.63, 392.0, 493.88].forEach((n, i) => {
      this.tone(n, 0.65, 'sine', 0.032, null, i * 0.045);
    });
  }

  meow() {
    this.tone(580, 0.11, 'triangle', 0.065, 760, 0);
    this.tone(760, 0.14, 'sine', 0.055, 510, 0.10);
  }

  // Tiny soft vocal chirp (subtle, never shrill)
  babble(pitch = 1.0) {
    const base = 320 * pitch;
    const f1 = base * (0.95 + Math.random() * 0.25);
    const f2 = base * (1.05 + Math.random() * 0.28);
    this.tone(f1, 0.07, 'sine', 0.04, f1 * 1.15, 0);
    this.tone(f2, 0.08, 'sine', 0.038, f2 * 0.92, 0.085);
  }

  yawn(pitch = 1.0) {
    this.tone(330 * pitch, 0.30, 'sine', 0.04, 195 * pitch);
  }

  // Kept as no-op for clean API compatibility
  setRadio() {}
}

export const sound = new SoundEngine();
