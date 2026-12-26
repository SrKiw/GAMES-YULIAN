// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// Sparks, stains, prints, rings, warnings, sweeps and rising numbers.
'use strict';

// ---- Sparks, blood, footprints and warnings -------------------------------------------------
const TINT = { blood: [0.42, 0.008, 0.008], gold: [4.2, 2.0, 0.32], ember: [2.6, 1.25, 0.16], straw: [0.42, 0.37, 0.27], bone: [0.75, 0.68, 0.52], dust: [0.13, 0.115, 0.095], smoke: [0.035, 0.03, 0.027], red: [3, 0.1, 0.06] };
const basic = o => new THREE.MeshBasicMaterial(o);
const SPARKS = 900, sparks = Array.from({ length: SPARKS }, () => ({ t: 0 })); let sparkI = 0;
const sparkMesh = instanced(new THREE.BoxGeometry(1, 1, 1), basic({}), SPARKS, false);
for (let i = 0; i < SPARKS; i++) sparkMesh.setColorAt(i, _c.setRGB(1, 1, 1));
scene3.add(sparkMesh);
function spark(x, y, z, vx, vy, vz, life, size, tint, g = 14, long = 0) {
  const s = sparks[sparkI = (sparkI + 1) % SPARKS];
  s.x = x; s.y = y; s.z = z; s.vx = vx; s.vy = vy; s.vz = vz; s.t = s.life = life; s.size = size; s.tint = tint; s.g = g; s.long = long; s.a = vr() * TAU; s.w = (vr() - 0.5) * 16;
}
function burst(x, y, z, n, speed, tint, size = 0.1, up = 4, life = 0.6, g = 14) {
  for (let i = 0; i < n; i++) { const a = vr() * TAU, v = speed * (0.35 + vr() * 0.65); spark(x, y, z, Math.cos(a) * v, up * (0.3 + vr()), Math.sin(a) * v, life * (0.6 + vr() * 0.7), size * (0.6 + vr() * 0.8), tint, g); }
}
// Stains: blood is wet, so it catches the light like the puddles do.
const STAINS = 420; let stainI = 0;
function blot() { // a splash, not a coin: its edge wanders
  const g = new THREE.CircleGeometry(1, 22), p = g.attributes.position, k = gen(3);
  for (let i = 1; i < p.count - 1; i++) { const m = 0.62 + k() * 0.3 + (k() < 0.22 ? 0.34 : 0); p.setXY(i, p.getX(i) * m, p.getY(i) * m); }
  p.setXY(p.count - 1, p.getX(1), p.getY(1)); return g.rotateX(-Math.PI / 2);
}
function scorch(x, z, r) { for (let i = 0; i < 11; i++) { const a = i * 2.4 + vr(), d = Math.sqrt(i / 11) * r; stain(x + Math.cos(a) * d, z + Math.sin(a) * d, r * 0.3, true); } }
const stainMesh = instanced(blot(), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), STAINS, false);
for (let i = 0; i < STAINS; i++) { stainMesh.setMatrixAt(i, DUMMY_ZERO); stainMesh.setColorAt(i, _c.setRGB(1, 1, 1)); }
stainMesh.count = STAINS; stainMesh.receiveShadow = true; scene3.add(stainMesh);
function stain(x, z, r, dark = false) {
  const i = stainI = (stainI + 1) % STAINS;
  stainMesh.setMatrixAt(i, _m.compose(_p.set(x, 0.02 + (i % 40) * 0.0006, z), _q.setFromEuler(_e.set(0, vr() * TAU, 0)), _s.set(r * (0.6 + vr() * 0.8), 1, r * (0.6 + vr() * 0.8))));
  if (dark) _c.setRGB(0.035, 0.031, 0.026); else _c.setRGB(0.15 + vr() * 0.08, 0.004, 0.004);
  stainMesh.setColorAt(i, _c); stainMesh.instanceMatrix.needsUpdate = true; stainMesh.instanceColor.needsUpdate = true;
}
// The ciguapa's prints: toes point where she came from.
const PRINTS = 160, prints = Array.from({ length: PRINTS }, () => ({ t: 0 })); let printI = 0;
const printMesh = instanced(geo([P('cyl', [0.2, 0.02, 0.3], [0, 0, -0.2], '#ffffff'), P('box', [0.15, 0.02, 0.34], [0, 0, -0.02], '#ffffff'), P('cyl', [0.32, 0.02, 0.26], [0, 0, 0.18], '#ffffff'),
  ...[-0.14, -0.05, 0.05, 0.14].map((x, i) => P('box', [0.065, 0.02, 0.1], [x, 0, 0.38 - Math.abs(x) * 0.3], '#ffffff'))]), basic({ color: 0xcbbf9f }), PRINTS, false);
scene3.add(printMesh);
function footprint(x, z, yaw, side) { const p = prints[printI = (printI + 1) % PRINTS]; p.t = 3.4; p.x = x + Math.cos(yaw) * 0.2 * side; p.z = z - Math.sin(yaw) * 0.2 * side; p.yaw = yaw + Math.PI; }
// Rings on the ground: orders, targets, the fire's edge.
const RINGS = 60, ringMesh = instanced(new THREE.RingGeometry(0.88, 1, 36).rotateX(-Math.PI / 2), basic({}), RINGS, false); let ringN = 0;
for (let i = 0; i < RINGS; i++) ringMesh.setColorAt(i, _c.setRGB(1, 1, 1));
scene3.add(ringMesh);
function ring(x, z, r, tint) { if (ringN >= RINGS) return; ringMesh.setMatrixAt(ringN, _m.makeScale(r, 1, r).setPosition(x, 0.07, z)); ringMesh.setColorAt(ringN++, _c.setRGB(...tint)); }
const markers = []; // where the last order was given
// Strips: a charge shows its whole path, and fills as it comes due.
const strips = Array.from({ length: 10 }, () => {
  const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5);
  const mk = k => { const m = new THREE.Mesh(g, basic({ transparent: true, opacity: 0.94, depthWrite: false })); m.material.color.setRGB(k, k * 0.012, k * 0.01); m.visible = false; m.renderOrder = 2; scene3.add(m); return m; };
  return [mk(0.13), mk(0.7)];
}); let stripN = 0;
function strip(x, z, yaw, len, wide, k) {
  if (stripN >= strips.length) return;
  strips[stripN++].forEach((m, i) => { m.visible = true; m.position.set(x, 0.05 + i * 0.01, z); m.rotation.y = yaw; m.scale.set(wide, 1, Math.max(0.01, i ? len * k : len)); });
}
// Sectors: the sweep of the machete, the wave, the mouth of the shotgun.
const sectorGeos = new Map();
function sectorGeo(deg, inner) {
  const k = deg + '|' + inner; if (!sectorGeos.has(k)) { const h = deg * Math.PI / 180; sectorGeos.set(k, new THREE.RingGeometry(inner, 1, 26, 1, -Math.PI / 2 - h, h * 2).rotateX(-Math.PI / 2)); }
  return sectorGeos.get(k);
}
const arcs = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(sectorGeo(60, 0.5), basic({ transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.visible = false; m.renderOrder = 3; scene3.add(m); return { m, t: 0 }; });
function arc(o) { // { x, y, z, yaw, r, deg, inner, tint, life, spin, grow, vx, vz, tilt }
  const a = arcs.find(v => v.t <= 0) || arcs[0]; Object.assign(a, { y: 0.9, spin: 0, grow: 0, vx: 0, vz: 0, hold: 0, soft: 1 }, o); a.t = a.life;
  a.m.geometry = sectorGeo(o.deg, o.inner); a.m.material.color.setRGB(...o.tint); a.m.visible = true; return a;
}
const bladeMesh = instanced(geo([P('box', [0.14, 3.0, 0.62], [0, 1.9, 0], '#f6ecd0'), P('box', [0.14, 1.0, 0.86], [0, 0.55, 0.08], '#ffdf80', [0.22, 0, 0]), P('box', [0.22, 0.9, 0.3], [0, 3.8, 0], '#5a4028'), P('box', [0.26, 0.16, 0.7], [0, 3.36, 0], '#e0a020')]), lam, 30, true);
scene3.add(bladeMesh);
const pops = []; // the numbers that rise: an area hit adds into one
function pop(x, y, z, v, tint = BONE, size = 22) { const p = { x, y, z, v, tint, size, t: 0 }; pops.push(p); if (pops.length > 40) pops.shift(); return p; }
function feed(p, x, z, v, tint, size) { if (!p) return pop(x, 1.9, z, v, tint, size); p.v += v; p.t = 0; p.x = x; p.z = z; p.size = Math.min(44, size + p.v * 0.03); return p; }
let banner = null; // { big, small, t }
const say = (big, small, life = 3.4) => { banner = { big, small, t: 0, life }; };
const fxs = { shake: 0, flash: 0, pain: 0, time: 0 };
const shake = v => { fxs.shake = Math.min(1.2, Math.max(fxs.shake, v)); };
function blastLight(x, z, power) { flash.position.set(x, 3, z); fxs.flash = Math.max(fxs.flash, power); }
