// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// What every other file stands on: the seeded dice, the screen, the mouse and keys, the sound.
'use strict';

// ---- Built to be checked ----------------------------------------------------------------
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value }); // live: tune.speed is CONFIG.speed.value
const STEP = 1 / 60;            // simulation step in seconds; motion is per second, never per frame
const W = 1280, H = 720;        // logical size of the HUD; the 3D view under it is drawn at a third or less
const FONT = "Georgia, 'Times New Roman', serif";
const TITLE = 'CAÑA MALDITA';
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 }; // a check may inject one
const CHEAP = params.get('render') === 'cheap'; // a headless shot or check: 3D draws cheap; players never see it
let seed;
function rng() { // mulberry32; every gameplay random call reads this, never Math.random
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function gen(s) { // a separate stream, so sparks and scenery never move the horde's dice
  let a = s | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let vr = gen(77); // visual only
const events = []; // window.game.events: anything the game wants a run to see

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// ---- Screen: the 3D canvas is drawn at whole-number pixels, so the dither never shimmers ---
const stage = document.getElementById('stage');
const glc = document.getElementById('gl');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let LW = 640, LH = 360, viewScaleX = 1, viewScaleY = 1; // low-res size; how far it overhangs the stage
function fit() {
  const dpr = devicePixelRatio || 1;
  const s = Math.min(innerWidth / W, innerHeight / H), r = s * dpr;
  const cw = Math.round(W * s), ch = Math.round(H * s);
  stage.style.width = cw + 'px'; stage.style.height = ch + 'px';
  stage.style.left = Math.floor((innerWidth - cw) / 2) + 'px';
  stage.style.top = Math.floor((innerHeight - ch) / 2) + 'px';
  canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
  canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  ctx.setTransform(r, 0, 0, r, 0, 0);
  const px = Math.max(1, Math.round(H * r / 540)); // device pixels per dither dot
  LW = Math.ceil(W * r / px); LH = Math.ceil(H * r / px);
  viewScaleX = LW * px / (W * r); viewScaleY = LH * px / (H * r);
  glc.style.width = LW * px / dpr + 'px'; glc.style.height = LH * px / dpr + 'px';
  if (window.sizeTargets) sizeTargets();
}

// ---- Input: keys by position (event.code), the mouse in HUD units --------------------------
const down = new Set(), hit = new Set();
const press = code => hit.add(code), pressed = code => hit.has(code); // true for one step after the key goes down
const mouse = { x: W * 0.62, y: H * 0.42, right: false, rhit: false, lhit: false, shift: false };
const GAME_KEYS = new Set(['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
addEventListener('keydown', e => {
  startAudio();
  if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  if (GAME_KEYS.has(e.code)) e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
function aimAt(e) {
  const b = stage.getBoundingClientRect();
  mouse.x = clamp((e.clientX - b.left) / b.width * W, 0, W);
  mouse.y = clamp((e.clientY - b.top) / b.height * H, 0, H);
  mouse.shift = e.shiftKey;
}
addEventListener('mousemove', aimAt);
addEventListener('mousedown', e => {
  startAudio(); aimAt(e);
  if (e.button === 2) { mouse.right = true; mouse.rhit = true; }
  if (e.button === 0) mouse.lhit = true;
});
addEventListener('mouseup', e => { if (e.button === 2) mouse.right = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { down.clear(); mouse.right = false; });

// ---- Audio: started on first input, mute on M --------------------------------------------
let audio = null, muted = false;
function startAudio() {
  if (!audio) {
    const ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)(); // a check may inject one
    const out = ac.createGain(), comp = ac.createDynamicsCompressor();
    out.gain.value = muted ? 0 : tune.volume;
    comp.threshold.value = -16; comp.ratio.value = 8;
    out.connect(comp).connect(ac.destination);
    const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = noise.getChannelData(0), g = gen(5);
    for (let i = 0; i < d.length; i++) d[i] = g() * 2 - 1;
    audio = { ac, out, noise };
  }
  if (audio.ac.state === 'suspended') audio.ac.resume();
}
function setMuted(m) { muted = m; if (audio) audio.out.gain.value = m ? 0 : tune.volume; if (typeof VOZ !== 'undefined') VOZ.nivel(); }
addEventListener('tune', () => setMuted(muted)); // the tweak panel (an add-on), when added, moved a value: the volume follows
function tone(freq, dur, type = 'square', vol = 0.3, to = 0, wait = 0) { // `to` slides the pitch
  if (!audio || muted) return;
  const t = audio.ac.currentTime + wait, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur);
}
function hiss(dur, kind, f0, f1, vol, q = 0.8, wait = 0) { // filtered noise
  if (!audio || muted) return;
  const t = audio.ac.currentTime + wait, s = audio.ac.createBufferSource(), f = audio.ac.createBiquadFilter(), g = audio.ac.createGain();
  s.buffer = audio.noise; s.loop = true; f.type = kind; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(audio.out); s.start(t); s.stop(t + dur);
}
let tickN = 0; const lastPlayed = {};
function every(name, steps) { // the same sound at most once in so many steps: a horde never clips
  if (tickN - (lastPlayed[name] ?? -999) < steps) return false;
  lastPlayed[name] = tickN; return true;
}
const sfx = {
  swing() { hiss(0.11, 'bandpass', 2600, 700, 0.35, 1.2); },
  cut(n) { if (every('cut', 4)) { hiss(0.09, 'lowpass', 1500, 260, 0.5); tone(150, 0.08, 'triangle', 0.35, 60); } },
  die() { if (every('die', 3)) { hiss(0.14, 'lowpass', 900, 160, 0.42); tone(120 + vr() * 50, 0.12, 'sawtooth', 0.09, 45); } },
  q() { hiss(0.3, 'bandpass', 900, 4200, 0.4, 2); tone(520, 0.28, 'sawtooth', 0.12, 180); tone(1040, 0.22, 'triangle', 0.12, 700); },
  w() { hiss(0.42, 'lowpass', 5200, 180, 1); tone(95, 0.32, 'sine', 0.9, 32); hiss(0.08, 'highpass', 3000, 5000, 0.4); },
  e() { hiss(0.6, 'bandpass', 300, 1500, 0.55, 0.7); tone(70, 0.5, 'sine', 0.5, 45); },
  boom() { hiss(0.7, 'lowpass', 3000, 90, 1); tone(70, 0.6, 'sine', 0.9, 24); },
  r() { [220, 277, 330, 440].forEach((f, i) => tone(f, 1.7, 'triangle', 0.12, f * 0.98, i * 0.05)); tone(55, 1.6, 'sawtooth', 0.12, 52); },
  blade() { if (every('blade', 3)) { tone(1900, 0.16, 'triangle', 0.14, 900); hiss(0.2, 'lowpass', 1600, 110, 0.6); tone(80, 0.2, 'sine', 0.5, 36); } },
  dash() { hiss(0.2, 'highpass', 900, 4800, 0.3); tone(300, 0.16, 'sine', 0.18, 90); },
  drink() { [330, 415, 500, 620].forEach((f, i) => tone(f, 0.12, 'sine', 0.22, f * 1.25, i * 0.08)); },
  hurt() { tone(170, 0.22, 'sawtooth', 0.3, 60); hiss(0.14, 'lowpass', 900, 200, 0.5); },
  shriek() { tone(1500, 0.5, 'sawtooth', 0.13, 620); tone(1580, 0.5, 'square', 0.06, 540); hiss(0.45, 'bandpass', 3000, 1200, 0.2, 5); },
  growl() { tone(62, 0.85, 'sawtooth', 0.4, 38); tone(66, 0.85, 'square', 0.16, 41); hiss(0.8, 'lowpass', 420, 120, 0.4); },
  slam() { tone(60, 0.5, 'sine', 0.9, 25); hiss(0.35, 'lowpass', 1200, 90, 0.8); },
  bell() { [1, 2.41, 3.1, 4.53].forEach((k, i) => tone(196 * k, 2.6 - i * 0.5, 'sine', 0.26 / (i + 1))); tone(98, 2.6, 'triangle', 0.2); },
  no() { if (every('no', 14)) tone(130, 0.07, 'square', 0.1); },
  step() { if (every('step', 14)) hiss(0.05, 'lowpass', 700, 200, 0.09); },
  rooster() { [[520, 700, 0.16, 0], [700, 760, 0.12, 0.2], [760, 1080, 0.22, 0.36], [1080, 480, 0.75, 0.62]].forEach(([a, b, d, w]) => { tone(a, d, 'sawtooth', 0.2, b, w); tone(a * 2, d, 'square', 0.05, b * 2, w); }); },
  fall() { [196, 174, 146, 98].forEach((f, i) => tone(f, 0.7, 'triangle', 0.24, f * 0.94, i * 0.26)); },
};
// The palos: three drums and a güira in 12/8, quicker as the horde thickens.
let beatT = 0, beatI = 0;
function drums(dt, heat) {
  beatT -= dt; if (beatT > 0) return;
  beatT += 60 / lerp(92, 138, heat) / 3;
  const i = beatI++ % 12, bar = Math.floor(beatI / 12);
  if ([0, 5, 6].includes(i)) tone(96, 0.24, 'sine', 0.42, 50);
  if ([2, 4, 8, 10, 11].includes(i)) tone(205 + (i % 3) * 14, 0.09, 'sine', 0.2, 140);
  if (heat > 0.3 && [1, 3, 7, 9].includes(i)) tone(310, 0.06, 'sine', 0.13, 230);
  if (i % 2 === 0) hiss(0.045, 'highpass', 5200, 7000, 0.05 + heat * 0.05);
  if (i === 0 && bar % 4 === 0) tone(65.4, 2.4, 'sawtooth', 0.045 + heat * 0.03, 61.7);
}
