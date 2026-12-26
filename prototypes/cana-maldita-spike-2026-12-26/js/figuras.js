// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The figures: every body in the game, limb by limb, and how it is posed.
'use strict';

// ---- Figures: low-poly pieces merged into limbs, one rig per kind ------------------------------
const flat = g => (g.index ? g.toNonIndexed() : g);
const UNIT = {
  box: flat(new THREE.BoxGeometry(1, 1, 1)),
  cyl: flat(new THREE.CylinderGeometry(0.5, 0.5, 1, 8)),
  taper: flat(new THREE.CylinderGeometry(0.34, 0.5, 1, 7)),
  cone: flat(new THREE.ConeGeometry(0.5, 1, 6)),
  ball: flat(new THREE.IcosahedronGeometry(0.5, 1)),
  stalk: flat(new THREE.CylinderGeometry(0.5, 0.5, 1, 3, 1, true)),
};
{ const leaf = new THREE.BufferGeometry(); // one blade: a triangle standing on its base
  leaf.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0], 3)); UNIT.leaf = leaf; }
const P = (kind, size, at, color, rot = [0, 0, 0]) => ({ kind, size, at, color, rot });
function geo(parts, grow = 0) { // grow: a slightly bigger copy, drawn inside out as the outline
  const pos = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new V3(), c = new THREE.Color();
  for (const p of parts) {
    m.compose(new V3(...p.at), q.setFromEuler(new THREE.Euler(...p.rot, 'YXZ')), new V3(...p.size.map(s => s + grow * 2)));
    c.set(p.color); const a = UNIT[p.kind].attributes.position;
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); return g;
}
const lam = new THREE.MeshLambertMaterial({ vertexColors: true });
const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true }); glowMat.color.setScalar(5); // brighter than white: it blooms
const rimMat = color => new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });

const HERO = [
  { name: 'body', pivot: [0, 0, 0], parts: [
    P('taper', [0.86, 0.72, 0.52], [0, 1.12, 0], '#e9dfc6', [Math.PI, 0, 0]), P('box', [0.6, 0.12, 0.42], [0, 0.8, 0], '#2a221a'),
    P('box', [0.12, 0.78, 0.05], [-0.15, 1.08, 0.25], '#e0a020', [0.06, 0, 0]), P('box', [0.12, 0.78, 0.05], [0.15, 1.08, 0.25], '#e0a020', [0.06, 0, 0]),
    P('box', [0.66, 0.86, 0.07], [0, 1.0, -0.3], '#8a7f6c', [0.16, 0, 0]),
    P('box', [0.3, 0.3, 0.3], [0, 1.64, 0.02], '#8a6a50'), P('box', [0.34, 0.12, 0.34], [0, 1.52, 0.02], '#e0a020'),
    P('cyl', [1.12, 0.06, 1.12], [0, 1.82, 0], '#efe4c8', [0.06, 0, 0]), P('taper', [0.52, 0.3, 0.52], [0, 1.98, 0], '#efe4c8'), P('cyl', [0.56, 0.08, 0.56], [0, 1.87, 0], '#c98a12')] },
  { name: 'legL', pivot: [-0.17, 0.78, 0], parts: [P('box', [0.24, 0.7, 0.28], [0, -0.34, 0], '#5a5044'), P('box', [0.27, 0.16, 0.42], [0, -0.7, 0.06], '#1a1512')] },
  { name: 'legR', pivot: [0.17, 0.78, 0], parts: [P('box', [0.24, 0.7, 0.28], [0, -0.34, 0], '#5a5044'), P('box', [0.27, 0.16, 0.42], [0, -0.7, 0.06], '#1a1512')] },
  { name: 'armL', pivot: [-0.45, 1.38, 0], parts: [P('box', [0.18, 0.5, 0.2], [0, -0.22, 0], '#e9dfc6'), P('box', [0.15, 0.16, 0.16], [0, -0.54, 0], '#8a6a50'),
    P('box', [0.09, 0.62, 0.09], [-0.05, -0.86, 0.04], '#3a342e'), P('box', [0.09, 0.62, 0.09], [0.05, -0.86, 0.04], '#4a443c'), P('box', [0.13, 0.26, 0.16], [0, -0.56, -0.06], '#7a5a38')] },
  { name: 'armR', pivot: [0.45, 1.38, 0], parts: [P('box', [0.18, 0.5, 0.2], [0, -0.22, 0], '#e9dfc6'), P('box', [0.15, 0.16, 0.16], [0, -0.54, 0], '#8a6a50'), P('box', [0.09, 0.2, 0.12], [0, -0.68, 0], '#3a2a1c')] },
  { name: 'blade', pivot: [0.45, 1.38, 0], parts: [P('box', [0.06, 0.85, 0.2], [0, -1.18, 0.02], '#f0e6cc'), P('box', [0.06, 0.34, 0.27], [0, -1.62, 0.05], '#ffdf80', [0.22, 0, 0])] },
];
const CANERO = [ // the cane cutter: bent double, one arm out, the last load still on its back
  { name: 'body', pivot: [0, 0, 0], parts: [
    P('box', [0.58, 0.68, 0.34], [0, 1.02, 0.12], '#a3977f', [0.5, 0, 0]), P('box', [0.62, 0.24, 0.4], [0, 0.74, 0], '#6d6353'),
    P('box', [0.4, 0.05, 0.05], [0, 1.0, 0.36], '#2a231d', [0.5, 0, 0]), P('box', [0.4, 0.05, 0.05], [0, 1.13, 0.42], '#2a231d', [0.5, 0, 0]),
    P('box', [0.32, 0.32, 0.32], [0.02, 1.42, 0.46], '#dccfae', [0.1, 0, 0.18]), P('box', [0.24, 0.1, 0.22], [0.05, 1.2, 0.54], '#b9ab8c', [0.35, 0, 0.1]),
    P('cyl', [0.09, 1.7, 0.09], [-0.16, 1.6, -0.24], '#8f866f', [-0.4, 0, 0.3]), P('cyl', [0.09, 1.9, 0.09], [0.05, 1.7, -0.28], '#a2987e', [-0.5, 0, -0.05]), P('cyl', [0.09, 1.5, 0.09], [0.2, 1.55, -0.22], '#8f866f', [-0.35, 0, -0.38])] },
  { name: 'eyes', pivot: [0, 0, 0], mat: glowMat, parts: [P('box', [0.11, 0.1, 0.1], [-0.07, 1.49, 0.6], '#e01408'), P('box', [0.11, 0.1, 0.1], [0.12, 1.52, 0.6], '#e01408')] },
  { name: 'legL', pivot: [-0.16, 0.7, 0], parts: [P('box', [0.2, 0.7, 0.22], [0, -0.34, 0], '#4a4238')] },
  { name: 'legR', pivot: [0.16, 0.7, 0], parts: [P('box', [0.2, 0.7, 0.22], [0, -0.34, 0], '#4a4238')] },
  { name: 'armL', pivot: [-0.38, 1.24, 0.24], parts: [P('box', [0.14, 0.68, 0.15], [0, -0.32, 0], '#a3977f'), P('box', [0.17, 0.14, 0.17], [0, -0.7, 0], '#dccfae')] },
  { name: 'armR', pivot: [0.38, 1.24, 0.24], parts: [P('box', [0.14, 0.72, 0.15], [0, -0.34, 0], '#a3977f'), P('box', [0.22, 0.18, 0.1], [0, -0.76, 0], '#dccfae')] },
];
const CIGUAPA = [ // hair to the ground, a pale mask of a face, and the feet on backwards
  { name: 'body', pivot: [0, 0, 0], parts: [
    P('taper', [0.98, 1.42, 0.72], [0, 1.28, -0.12], '#3b332a'), P('ball', [0.62, 0.6, 0.58], [0, 1.88, -0.02], '#3b332a'),
    P('box', [0.09, 1.4, 0.1], [-0.34, 1.2, 0.16], '#8d7f66', [0.06, 0, 0.12]), P('box', [0.09, 1.4, 0.1], [0.34, 1.2, 0.16], '#8d7f66', [0.06, 0, -0.12]),
    P('box', [0.08, 1.4, 0.08], [-0.16, 1.15, -0.46], '#8d7f66', [-0.1, 0, 0.05]), P('box', [0.08, 1.4, 0.08], [0.16, 1.15, -0.46], '#8d7f66', [-0.1, 0, -0.05]),
    P('box', [0.28, 0.4, 0.16], [0, 1.8, 0.24], '#f4ecd6'), P('box', [0.12, 0.09, 0.05], [0, 1.66, 0.33], '#120d0a')] },
  { name: 'eyes', pivot: [0, 0, 0], mat: glowMat, parts: [P('box', [0.08, 0.1, 0.05], [-0.07, 1.84, 0.33], '#e01408'), P('box', [0.08, 0.1, 0.05], [0.07, 1.84, 0.33], '#e01408')] },
  { name: 'legL', pivot: [-0.17, 0.72, 0], parts: [P('box', [0.15, 0.66, 0.15], [0, -0.32, 0], '#d8cbac'), P('box', [0.24, 0.13, 0.58], [0, -0.65, -0.28], '#f4ecd6'), P('box', [0.3, 0.12, 0.16], [0, -0.65, -0.56], '#f4ecd6')] },
  { name: 'legR', pivot: [0.17, 0.72, 0], parts: [P('box', [0.15, 0.66, 0.15], [0, -0.32, 0], '#d8cbac'), P('box', [0.24, 0.13, 0.58], [0, -0.65, -0.28], '#f4ecd6'), P('box', [0.3, 0.12, 0.16], [0, -0.65, -0.56], '#f4ecd6')] },
  { name: 'armL', pivot: [-0.36, 1.46, 0.1], parts: [P('box', [0.11, 0.95, 0.12], [0, -0.46, 0], '#d8cbac'), P('cone', [0.2, 0.36, 0.14], [0, -1.05, 0], '#f4ecd6', [Math.PI, 0, 0])] },
  { name: 'armR', pivot: [0.36, 1.46, 0.1], parts: [P('box', [0.11, 0.95, 0.12], [0, -0.46, 0], '#d8cbac'), P('cone', [0.2, 0.36, 0.14], [0, -1.05, 0], '#f4ecd6', [Math.PI, 0, 0])] },
];
const PAW = [P('box', [0.3, 0.86, 0.34], [0, -0.4, 0], '#2c2521'), P('box', [0.36, 0.16, 0.46], [0, -0.8, 0.06], '#4a4038')];
const BACA = [ // the thing the landowner bought: half dog, half bull
  { name: 'body', pivot: [0, 0, 0], parts: [
    P('box', [0.96, 0.92, 1.5], [0, 1.2, -0.2], '#2c2521'), P('box', [1.22, 1.12, 0.86], [0, 1.42, 0.5], '#352d27'),
    P('box', [0.64, 0.6, 0.66], [0, 1.4, 1.2], '#2c2521'), P('box', [0.44, 0.34, 0.46], [0, 1.24, 1.66], '#4a4038'), P('box', [0.4, 0.1, 0.42], [0, 1.0, 1.6], '#4a4038', [0.25, 0, 0]),
    P('box', [0.36, 0.1, 0.05], [0, 1.1, 1.88], '#f4ecd6'),
    P('cone', [0.2, 0.62, 0.2], [-0.5, 1.72, 1.2], '#f4ecd6', [0.3, 0, 1.05]), P('cone', [0.2, 0.62, 0.2], [0.5, 1.72, 1.2], '#f4ecd6', [0.3, 0, -1.05]),
    P('cone', [0.17, 0.5, 0.17], [-0.74, 2.0, 1.32], '#f4ecd6', [0.35, 0, 0.1]), P('cone', [0.17, 0.5, 0.17], [0.74, 2.0, 1.32], '#f4ecd6', [0.35, 0, -0.1]),
    ...[0.66, 0.3, -0.06, -0.42, -0.78].map((z, i) => P('cone', [0.2, 0.5 - i * 0.05, 0.24], [0, 2.1 - i * 0.12, z], '#cfc3a4', [-0.4, 0, 0])),
    P('box', [0.1, 0.1, 1.0], [0, 1.35, -1.35], '#2c2521', [0.5, 0, 0])] },
  { name: 'eyes', pivot: [0, 0, 0], mat: glowMat, parts: [P('box', [0.15, 0.11, 0.06], [-0.19, 1.5, 1.55], '#e01408', [0, 0, -0.3]), P('box', [0.15, 0.11, 0.06], [0.19, 1.5, 1.55], '#e01408', [0, 0, 0.3])] },
  { name: 'legL', pivot: [-0.42, 0.88, 0.62], parts: PAW }, { name: 'legR', pivot: [0.42, 0.88, 0.62], parts: PAW },
  { name: 'hindL', pivot: [-0.36, 0.88, -0.72], parts: PAW }, { name: 'hindR', pivot: [0.36, 0.88, -0.72], parts: PAW },
];

const DUMMY_ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), _c = new THREE.Color();
function instanced(g, mat, cap, shadow) {
  const m = new THREE.InstancedMesh(g, mat, cap);
  m.frustumCulled = false; m.castShadow = shadow; m.count = 0;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m;
}
class Herd { // every body of one kind, drawn limb by limb in a handful of calls
  constructor(rig, cap, rimColor, rimWidth = 0.045) {
    this.n = 0; this.cap = cap; this.group = new THREE.Group(); const rm = rimMat(rimColor);
    this.limbs = rig.map(l => {
      const main = instanced(geo(l.parts), l.mat || lam, cap, l.mat !== glowMat);
      for (let i = 0; i < cap; i++) main.setColorAt(i, _c.setRGB(1, 1, 1));
      const rim = l.mat === glowMat ? null : instanced(geo(l.parts, rimWidth), rm, cap, false);
      this.group.add(main); if (rim) this.group.add(rim);
      return { name: l.name, pivot: new V3(...l.pivot), main, rim, glow: l.mat === glowMat };
    });
    scene3.add(this.group);
  }
  begin() { this.n = 0; }
  add(x, y, z, yaw, pitch, roll, size, pose, who, r, g, b) {
    if (this.n >= this.cap) return; const i = this.n++;
    _r.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')), _s.set(size, size, size));
    _c.setRGB(r, g, b);
    for (const l of this.limbs) {
      if (l.glow && who && who.dead > 0) { l.main.setMatrixAt(i, DUMMY_ZERO); continue; }
      const a = pose(l.name, who);
      if (a === 0 && l.pivot.lengthSq() === 0) _m.copy(_r);
      else { _l.makeRotationX(a); _l.setPosition(l.pivot); _m.multiplyMatrices(_r, _l); }
      l.main.setMatrixAt(i, _m); if (l.rim) l.rim.setMatrixAt(i, _m);
      if (!l.glow) l.main.setColorAt(i, _c);
    }
  }
  end() {
    for (const l of this.limbs) {
      l.main.count = this.n; l.main.instanceMatrix.needsUpdate = true; l.main.instanceColor.needsUpdate = true;
      if (l.rim) { l.rim.count = this.n; l.rim.instanceMatrix.needsUpdate = true; }
    }
  }
}
const FOE_CAP = 340;
const herds = {
  hero: new Herd(HERO, 1, '#ffffff', 0.065),
  z: new Herd(CANERO, FOE_CAP, '#050403'),
  c: new Herd(CIGUAPA, 16, '#b5a88e', 0.05),
  b: new Herd(BACA, 10, '#a01010', 0.06),
};

// ---- Drawing the 3D view ---------------------------------------------------------------------
const poseHero = n => {
  const m = me, r = Math.sin(m.walk) * 0.85 * (m.mv ? 1 : 0);
  if (n === 'legL') return r; if (n === 'legR') return -r;
  if (n === 'armR' || n === 'blade') return m.swing > 0 ? -1.45 : m.wind > 0 ? -1.9 : -0.62 - r * 0.35;
  if (n === 'armL') return m.drink > 0 ? -2.5 : m.shot > 0 ? -1.9 : -1.2 + r * 0.12;
  return 0;
};
const poseFoe = {
  z(n, f) {
    if (n === 'body' || n === 'eyes') return 0; const s = Math.sin(f.walk);
    if (f.dead) return n === 'legL' ? 0.5 : n === 'legR' ? -0.3 : -2.7;
    if (n === 'legL') return s * 0.75; if (n === 'legR') return -s * 0.75;
    if (f.rise > 0) return -2.7; if (n === 'armL') return f.st === 'wind' ? -1.4 : -0.35 + s * 0.35;
    return f.st === 'wind' ? -2.6 + f.t * 2 : f.st === 'rest' ? -0.8 : -1.4 + Math.cos(f.walk * 0.5) * 0.2;
  },
  c(n, f) {
    if (n === 'body' || n === 'eyes') return 0; const s = Math.sin(f.walk);
    if (n === 'legL') return f.st === 'leap' ? 1 : s * 0.6; if (n === 'legR') return f.st === 'leap' ? -0.7 : -s * 0.6;
    if (f.dead) return -2.6; return f.st === 'wind' ? -2.8 + Math.sin(fxs.time * 50) * 0.12 : f.st === 'leap' ? -1.65 : f.st === 'rest' ? -0.5 + Math.sin(fxs.time * 6) * 0.15 : -0.15;
  },
  b(n, f) {
    if (n === 'body' || n === 'eyes') return 0; if (f.dead) return n[0] === 'h' ? 0.8 : -0.8;
    if (f.st === 'wind') return n === 'legR' ? -0.4 + Math.sin(fxs.time * 24) * 0.6 : 0; if (f.st === 'stun' || f.st === 'rest') return n[0] === 'h' ? 0.35 : -0.35;
    const g = f.st === 'charge'; return Math.sin(f.walk * (g ? 1 : 0.7) + (n === 'legL' ? 0 : n === 'legR' ? (g ? 0.5 : Math.PI) : n === 'hindL' ? (g ? 2.6 : Math.PI) : (g ? 3.1 : 0))) * (g ? 1.05 : 0.5);
  },
};
function drawFoe(f, x, z) {
  const K = KIND[f.k]; let y = f.y - Math.max(0, f.rise) * 2 * K.size, pitch = 0, roll = 0, yaw = f.yaw, r = f.shade, g = f.shade, b = f.shade;
  if (f.dead) { const k = Math.min(1, f.dead * 3.4); if (f.k === 'b') roll = 1.45 * k; else pitch = -1.5 * k; y += 0.18 * k - Math.max(0, f.dead - 1) * 1.7; yaw += (f.spin || 0) * Math.min(f.dead, 0.3); }
  else if (f.k === 'z') { roll = Math.sin(f.walk * 0.5) * 0.1; pitch = f.st === 'wind' ? 0.28 : 0.04; }
  else if (f.k === 'b') { pitch = f.st === 'wind' ? 0.14 : f.st === 'stun' ? 0.1 : f.st === 'charge' ? Math.sin(f.walk) * 0.07 : 0; roll = f.st === 'stun' ? Math.sin(fxs.time * 9) * 0.07 : 0; if (f.st === 'wind') { r *= 3.4; g *= 0.5; b *= 0.45; } r *= 1.15; g *= 1.15; b *= 1.15; }
  else if (f.st === 'rest') pitch = 0.2;
  if (f.flash > 0) r = g = b = 6;
  herds[f.k].add(x, y, z, yaw, pitch, roll, K.size, poseFoe[f.k], f, r, g, b);
}
function drawHero(x, z) {
  const m = me; let twist = 0, pitch = m.mv ? 0.1 : 0, y = m.mv ? Math.abs(Math.sin(m.walk)) * 0.07 : 0;
  if (m.swing > 0) twist = m.flip * (-1.1 + 2.2 * (1 - m.swing / 0.2)); else if (m.wind > 0) twist = m.flip * 1.1 * (1 - m.wind / tune.melee_windup);
  if (m.dash > 0) pitch = 0.6; if (m.shot > 0) pitch = -0.16; if (m.down > 0) { pitch = -1.5 * Math.min(1, m.down * 2.6); y = 0.2; }
  const hot = m.hurt > 0.1 ? 5 : m.grace > 0 && !CHEAP && Math.floor(fxs.time * 24) % 2 ? 1.3 : 0.5;
  herds.hero.add(x, y, z, m.yaw + twist, pitch, 0, 1.16, poseHero, null, hot, hot, hot);
}
