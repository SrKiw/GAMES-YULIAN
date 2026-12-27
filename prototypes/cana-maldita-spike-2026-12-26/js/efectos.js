// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// Sparks, stains, prints, warnings, ink strokes, hit rings, what the hero has in the air, and rising numbers.
'use strict';

// ---- Sparks, blood, footprints and warnings -------------------------------------------------
const TINT = { blood: [0.5, 0.008, 0.02], gold: [4.2, 2.0, 0.32], ember: [2.6, 1.25, 0.16], straw: [0.34, 0.5, 0.12], bone: [0.75, 0.68, 0.52], dust: [0.16, 0.115, 0.2], smoke: [0.045, 0.034, 0.07], red: [3, 0.1, 0.06],
  green: [0.45, 3.4, 0.7], violet: [2.3, 0.8, 4.2], blue: [0.4, 1.8, 4.4], white: [3, 3, 3], hollin: [0.26, 0.2, 0.32], gas: [1.05, 0.72, 1.5], cold: [0.55, 1.5, 2.1], salt: [1.7, 1.75, 1.9] };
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
function chorro(x, y, z, ux, uz, n, speed, tint, size = 0.1, wide = 0.5, up = 2.4, long = 0) { // like burst, but it leaves the way the blow goes
  const a = Math.atan2(ux, uz);
  for (let i = 0; i < n; i++) { const b = a + (vr() + vr() - 1) * wide, v = speed * (0.3 + vr() * 0.9); spark(x, y + (vr() - 0.5) * 0.5, z, Math.sin(b) * v, up * (vr() * 1.3 - 0.1), Math.cos(b) * v, 0.28 + vr() * 0.4, size * (0.6 + vr() * 0.8), tint, 15, long); }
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
function stain(x, z, r, dark = false, yaw = null) { // with a yaw it is a streak, thrown that way
  const i = stainI = (stainI + 1) % STAINS, a = r * (0.6 + vr() * 0.8), b = yaw === null ? r * (0.6 + vr() * 0.8) : a * 2.4;
  stainMesh.setMatrixAt(i, _m.compose(_p.set(x, 0.02 + (i % 40) * 0.0006, z), _q.setFromEuler(_e.set(0, yaw ?? vr() * TAU, 0)), _s.set(yaw === null ? a : a * 0.55, 1, b)));
  if (dark) _c.setRGB(0.03, 0.02, 0.05); else _c.setRGB(0.2 + vr() * 0.1, 0.004, 0.014);
  stainMesh.setColorAt(i, _c); stainMesh.instanceMatrix.needsUpdate = true; stainMesh.instanceColor.needsUpdate = true;
}
// The ciguapa's prints: toes point where she came from.
const PRINTS = 160, prints = Array.from({ length: PRINTS }, () => ({ t: 0 })); let printI = 0;
const printMesh = instanced(geo([P('cyl', [0.2, 0.02, 0.3], [0, 0, -0.2], '#ffffff'), P('box', [0.15, 0.02, 0.34], [0, 0, -0.02], '#ffffff'), P('cyl', [0.32, 0.02, 0.26], [0, 0, 0.18], '#ffffff'),
  ...[-0.14, -0.05, 0.05, 0.14].map((x, i) => P('box', [0.065, 0.02, 0.1], [x, 0, 0.38 - Math.abs(x) * 0.3], '#ffffff'))]), basic({ color: 0x4ff0e0 }), PRINTS, false);
scene3.add(printMesh);
function footprint(x, z, yaw, side) { const p = prints[printI = (printI + 1) % PRINTS]; p.t = 3.4; p.x = x + Math.cos(yaw) * 0.2 * side; p.z = z - Math.sin(yaw) * 0.2 * side; p.yaw = yaw + Math.PI; }
// Rings on the ground: orders and targets.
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
// Sectors of plain light, with no ink: what is left of the first sweeps, still there for whoever wants one.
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
const MACHETE = [P('box', [0.16, 3.0, 0.66], [0, 1.9, 0], '#f6f4e4'), P('box', [0.16, 1.0, 0.9], [0, 0.55, 0.08], '#ffdf80', [0.22, 0, 0]), P('box', [0.26, 0.9, 0.34], [0, 3.8, 0], '#7a4a2c'), P('box', [0.3, 0.2, 0.76], [0, 3.36, 0], '#ffb01c')];
const bladeMesh = instanced(geo(MACHETE), lam, 30, true);
scene3.add(bladeMesh);
const pops = []; // the numbers that rise: an area hit adds into one
function pop(x, y, z, v, tint = BONE, size = 22) { const p = { x, y, z, v, tint, size, t: 0 }; pops.push(p); if (pops.length > 40) pops.shift(); return p; }
function feed(p, x, z, v, tint, size) { if (!p) return pop(x, 2.7, z, v, tint, size); p.v += v; p.t = 0; p.x = x; p.z = z; p.size = Math.min(44, size + p.v * 0.03); return p; }
let banner = null; // { big, small, t }
const say = (big, small, life = 3.4) => { banner = { big, small, t: 0, life }; };
const fxs = { shake: 0, flash: 0, pain: 0, time: 0, gx: 0, gz: 0, gvx: 0, gvz: 0 }; // g: how far the picture has given, and how fast
const shake = v => { fxs.shake = Math.min(1.2, Math.max(fxs.shake, v)); };
function empujon(ux, uz, v) { fxs.gvx += ux * v * 26; fxs.gvz += uz * v * 26; } // the picture gives the way the blow goes: v in units
function blastLight(x, z, power) { flash.position.set(x, 3, z); fxs.flash = Math.max(fxs.flash, power); }

// ---- Ink: flat shapes rebuilt every frame in one buffer. Black first, the light inside after ------
// motor.js reads a signature in the alpha of each dot. This one says "line 15 of body 0": a flat colour that no light,
// fog or glow touches, with a black line round it. Under a motor that does not read it, it does no harm.
const PLANO = { transparent: true, blending: THREE.NoBlending, opacity: -121 };
const NEGRO = [0.004, 0.002, 0.008], BORDE = 0.05; // the black edge under each stroke, in units; the motor's line adds to it
const _liso = new Map([[NEGRO, [0.04, 0.024, 0.08]], [TINT.dust, [0.6, 0.46, 0.72]], [TINT.smoke, [0.42, 0.31, 0.6]], [TINT.gas, [0.56, 0.42, 0.82]], [TINT.cold, [0.66, 0.93, 1]]]); // a flat dot is written as the screen shows it; the brightest tints keep a little glow
const liso = c => { let v = _liso.get(c); if (!v) { const m = Math.max(...c, 0.001), k = m >= 3 ? 1.3 : Math.min(1, m); v = c.map(q => Math.pow(q / m, 0.4545) * k); _liso.set(c, v); } return v; };
const CLARO = { gold: [2.3, 1.6, 0.42], green: [0.85, 2.3, 0.6], violet: [1.9, 1.05, 2.9], blue: [0.6, 1.6, 2.9], white: [2.6, 2.5, 2.2], red: [2.6, 0.035, 0.1] };
const tintaHeroe = () => CLARO[FICHAS[me.cls].color], brilloHeroe = () => TINT[FICHAS[me.cls].color];
const roto = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }; // a fixed scribble for each number: strokes do not boil
const _palido = new Map(), palido = c => { let v = _palido.get(c); if (!v) { v = liso(c).map(q => lerp(q, 1, 0.5)); _liso.set(v, v); _palido.set(c, v); } return v; };
class Tinta {
  constructor(cap, order, o = {}) {
    this.n = 0; this.p = new Float32Array(cap * 3); this.c = new Float32Array(cap * 3); this.g = new THREE.BufferGeometry();
    this.at = [this.p, this.c].map(a => new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage)); this.g.setAttribute('position', this.at[0]); this.g.setAttribute('color', this.at[1]);
    const m = new THREE.Mesh(this.g, basic({ vertexColors: true, side: THREE.DoubleSide, ...PLANO, ...o })); m.frustumCulled = false; m.renderOrder = order; scene3.add(m);
  }
  tri(ax, ay, az, bx, by, bz, cx, cy, cz, c) {
    let i = this.n * 3; const p = this.p, k = this.c; if (i + 9 > p.length) return; this.n += 3; c = liso(c);
    p[i] = ax; p[i + 1] = ay; p[i + 2] = az; p[i + 3] = bx; p[i + 4] = by; p[i + 5] = bz; p[i + 6] = cx; p[i + 7] = cy; p[i + 8] = cz;
    for (const e = i + 9; i < e; i += 3) { k[i] = c[0]; k[i + 1] = c[1]; k[i + 2] = c[2]; }
  }
  banda(x, y, z, a0, a1, fuera, dentro, c) { // lying flat round (x, z), from bearing a0 to a1; the edges are functions of how far along
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.12)); let px, pz, qx, qz;
    for (let i = 0; i <= n; i++) {
      const s = i / n, a = lerp(a0, a1, s), sn = Math.sin(a), cs = Math.cos(a), e = fuera(s, i), d = Math.min(e, dentro(s, i)), ex = x + sn * e, ez = z + cs * e, ix = x + sn * d, iz = z + cs * d;
      if (i) { this.tri(px, y, pz, ex, y, ez, ix, y, iz, c); this.tri(px, y, pz, ix, y, iz, qx, y, qz, c); } px = ex; pz = ez; qx = ix; qz = iz;
    }
  }
  cinta(ax, ay, az, bx, by, bz, wa, wb, c) { // a ribbon from a to b that always faces the camera
    const dx = bx - ax, dy = by - ay, dz = bz - az; let sx = dy * CF.z - dz * CF.y, sy = dz * CF.x - dx * CF.z, sz = dx * CF.y - dy * CF.x; const l = Math.hypot(sx, sy, sz) || 1; sx /= l * 2; sy /= l * 2; sz /= l * 2;
    this.tri(ax + sx * wa, ay + sy * wa, az + sz * wa, bx + sx * wb, by + sy * wb, bz + sz * wb, bx - sx * wb, by - sy * wb, bz - sz * wb, c); this.tri(ax + sx * wa, ay + sy * wa, az + sz * wa, bx - sx * wb, by - sy * wb, bz - sz * wb, ax - sx * wa, ay - sy * wa, az - sz * wa, c);
  }
  mancha(x, y, z, n, giro, radio, c, frente = 0) { // a closed shape facing the camera; radio(i) is how far point i of n is
    x -= CF.x * frente; y -= CF.y * frente; z -= CF.z * frente; let px, py, pz;
    for (let i = 0; i <= n; i++) { const a = giro + i / n * TAU, r = radio(i % n, a), u = Math.cos(a) * r, v = Math.sin(a) * r, qx = x + CR.x * u + CU.x * v, qy = y + CU.y * v, qz = z + CR.z * u + CU.z * v;
      if (i) this.tri(x, y, z, px, py, pz, qx, qy, qz, c); px = qx; py = qy; pz = qz; }
  }
  fin() { this.g.setDrawRange(0, this.n); for (const a of this.at) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 3); a.needsUpdate = true; } this.n = 0; }
}
// Two sheets: one among the bodies, one over them, so a sweep is always read whole.
const tintaMundo = new Tinta(24000, 3), tintaEncima = new Tinta(24000, 5, { depthFunc: THREE.AlwaysDepth });

// The star where a blow goes in: black edge, light heart, a tenth of a second.
const estrellas = Array.from({ length: 64 }, () => ({ t: 0 })); let estrellaI = 0;
function impacto(x, y, z, tamano = 1, tinte = CLARO.white) { Object.assign(estrellas[estrellaI = (estrellaI + 1) % estrellas.length], { x, y, z, tam: tamano, tinte, t: 0.1, id: estrellaI + tickN * 7, giro: vr() * TAU }); }
// Clouds of gas, dust and steam, drawn like a cartoon's: one black edge round them all.
const nubes = Array.from({ length: 150 }, () => ({ t: 0 })); let nubeI = 0;
function nube(x, y, z, vx, vy, vz, vida, r, tinte = TINT.gas) { Object.assign(nubes[nubeI = (nubeI + 1) % nubes.length], { x, y, z, vx, vy, vz, t: vida, vida, r, tinte, id: nubeI, giro: vr() * TAU }); }
function nubarron(x, z, n, r, tinte, vida = 0.6, y = 0.8) { for (let i = 0; i < n; i++) { const a = i * 2.39996 + vr(), d = Math.sqrt((i + 0.5) / n) * r; nube(x + Math.cos(a) * d * 0.5, y * (0.5 + vr()), z + Math.sin(a) * d * 0.5, Math.cos(a) * d * 1.6, 0.5 + vr(), Math.sin(a) * d * 1.6, vida * (0.7 + vr() * 0.6), 0.45 + vr() * 0.45, tinte); } }
// Links of light from one body to the next.
const rayos = []; function eslabon(ax, ay, az, bx, by, bz, tinte = CLARO.blue, ancho = 0.17, vida = 0.24) { rayos.push({ a: [ax, ay, az], b: [bx, by, bz], tinte, ancho, t: vida, vida, id: ++estrellaI }); if (rayos.length > 40) rayos.shift(); }
// The mouth of a gun.
const bocas = []; function fogonazo(x, z, yaw, r, medio, tinte = CLARO.gold, vida = 0.09, r0 = 0, y = 2) { bocas.push({ x, y, z, yaw, r, r0, medio, tinte, t: vida, vida, id: tickN }); if (bocas.length > 12) bocas.shift(); }

function limpiarEfectos() {
  for (const s of sparks) s.t = 0; for (const p of prints) p.t = 0; for (const a of arcs) { a.t = 0; a.m.visible = false; } for (const e of estrellas) e.t = 0; for (const n of nubes) n.t = 0;
  for (let i = 0; i < STAINS; i++) stainMesh.setMatrixAt(i, DUMMY_ZERO); stainMesh.instanceMatrix.needsUpdate = true;
  sueltas.length = rayos.length = bocas.length = markers.length = pops.length = 0; banner = null; Object.assign(fxs, { shake: 0, flash: 0, pain: 0, gx: 0, gz: 0, gvx: 0, gvz: 0 });
}
function fxStep(dt) {
  fxs.time += dt; fxs.shake = Math.max(0, fxs.shake - dt * 2.8); fxs.flash *= Math.exp(-11 * dt); fxs.pain = Math.max(0, fxs.pain - dt * 2.4);
  fxs.gvx += (-fxs.gx * 1500 - fxs.gvx * 48) * dt; fxs.gvz += (-fxs.gz * 1500 - fxs.gvz * 48) * dt; fxs.gx += fxs.gvx * dt; fxs.gz += fxs.gvz * dt; // it gives, comes back, and barely passes
  for (const s of sparks) if (s.t > 0) { s.t -= dt; s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.a += s.w * dt; if (s.y < 0.04 && s.vy < 0) { s.y = 0.04; s.vy = 0; s.vx *= 0.7; s.vz *= 0.7; s.w = 0; } }
  for (const p of prints) if (p.t > 0) p.t -= dt;
  for (const a of arcs) if (a.t > 0) { a.t -= dt; a.x += a.vx * dt; a.z += a.vz * dt; a.yaw += a.spin * dt; if (a.t <= 0) a.m.visible = false; }
  for (const e of estrellas) if (e.t > 0) e.t -= dt;
  const roce = Math.exp(-2.6 * dt); for (const n of nubes) if (n.t > 0) { n.t -= dt; n.x += n.vx * dt; n.y += n.vy * dt; n.z += n.vz * dt; n.vx *= roce; n.vz *= roce; n.vy *= roce; }
  for (const l of [rayos, bocas]) { for (const r of l) r.t -= dt; while (l.length && l[0].t <= 0) l.shift(); }
  for (const g of sueltas) { g.t -= dt; g.vy -= 20 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; g.g += g.w * dt; if (g.y < 0.2 && g.vy < 0) { g.y = 0.2; g.vy *= -0.45; g.vx *= 0.7; g.vz *= 0.7; } if (g.arde && vr() < 0.3) spark(g.x, g.y + 0.2, g.z, 0, 2, 0, 0.3, 0.13, TINT.ember, -1); } while (sueltas.length && sueltas[0].t <= 0) sueltas.shift();
  for (const m of markers) m.t -= dt; while (markers.length && markers[0].t <= 0) markers.shift();
  for (const p of pops) { p.t += dt * (p.lento || 1); if (p.sigue) { p.x = me.x; p.z = me.z; } } while (pops.length && pops[0].t > 0.95) pops.shift();
  if (banner) { banner.t += dt; if (banner.t > banner.life) banner = null; }
}

// ---- The strokes, each drawn twice: capa 0 is the black, capa 1 the light inside it ---------------
function barridoTinta(b, capa) { // its outer edge is exactly where the blade cuts: thin where it began, thick where it is now
  const T = tintaEncima, tot = b.medio * 2, punta = b.k * tot, cola = punta - Math.min(punta, 3.1) * (b.k < 1 ? 1 : Math.max(0, b.fin / FIN_TRAZO)); if (punta - cola < 0.04) return;
  const y = b.y, rumbo = a => b.yaw + b.dir * (a - b.medio), gordo = (s, i) => b.r * (0.04 + b.ancho * Math.pow(s, 1.7)) * (0.84 + roto(i * 3 + b.id) * 0.32), m = BORDE / b.r;
  if (!capa) return T.banda(b.x, y, b.z, rumbo(cola), rumbo(punta), () => b.r, (s, i) => b.r - gordo(s, i) - BORDE * 0.5, NEGRO);
  T.banda(b.x, y, b.z, rumbo(cola + m), rumbo(punta - m), () => b.r - BORDE, (s, i) => b.r - gordo(s, i) + BORDE * 0.5, b.tinte);
  if (punta - cola > 0.7) for (const [k, q] of [[0.66, 0.35], [0.5, 0.6]]) T.banda(b.x, y, b.z, rumbo(lerp(cola, punta, q)), rumbo(punta - 0.1), () => b.r * k, s => b.r * k - 0.075 * Math.min(1, s * 3), b.tinte); // hairs of the brush
  if (b.k < 1) { const a = rumbo(punta), sn = Math.sin(a), cs = Math.cos(a); T.cinta(b.x + sn * b.r * 0.3, y, b.z + cs * b.r * 0.3, b.x + sn * b.r, y, b.z + cs * b.r, 0.05, 0.2, TINT.white); } // the edge itself
}
function tajoTinta(s, capa, a) { // San Miguel's wave: as wide as what it cuts
  const T = tintaEncima, w = s.ancho, R = w / 0.8829, h = 1.0821, x = lerp(s.px, s.x, a) - s.dx * (R - 0.75), z = lerp(s.pz, s.z, a) - s.dz * (R - 0.75), yaw = Math.atan2(s.dx, s.dz), fin = clamp((s.max - s.d) / 1.5, 0, 1) * clamp(s.d / 1.2, 0.2, 1);
  const gordo = (q, i) => (0.1 + 1.0 * Math.pow(Math.sin(q * Math.PI), 0.8)) * fin * (0.85 + roto(i + s.id) * 0.3);
  if (!capa) return T.banda(x, 1, z, yaw - h, yaw + h, () => R, (q, i) => R - gordo(q, i) - BORDE, NEGRO);
  T.banda(x, 1, z, yaw - h + 0.05, yaw + h - 0.05, () => R - BORDE, (q, i) => R - gordo(q, i) + BORDE * 0.4, CLARO.gold); T.banda(x, 1, z, yaw - h * 0.8, yaw + h * 0.8, () => R - BORDE, () => R - BORDE - 0.13 * fin, TINT.white);
  for (let i = -1; i <= 1; i++) { const u = i * w * 0.55, l = 1.1 + roto(i + 4 + (s.id % 9)) * 1.4; T.cinta(s.x + s.dz * u - s.dx * 0.6, 1, s.z - s.dx * u - s.dz * 0.6, s.x + s.dz * u - s.dx * (0.6 + l * fin), 1, s.z - s.dx * u - s.dz * (0.6 + l * fin), 0.12, 0, CLARO.gold); }
}
function ondaTinta(w, capa) { // the front of a blast, at the very radius it has reached
  const T = tintaEncima, r = w.r * w.k, g = (w.k < 1 ? lerp(1.2, 0.6, w.k) : 0.6 * Math.max(0, w.fin / FIN_TRAZO)) * w.gordo, todo = w.medio >= Math.PI, a0 = w.yaw - w.medio, a1 = w.yaw + w.medio; if (r < 0.2 || g < 0.05) return;
  const gordo = i => g * (0.7 + roto(i * 5 + w.id) * 0.6), m = todo ? 0 : BORDE / r;
  if (!capa) return T.banda(w.x, 0.35, w.z, a0, a1, () => r, (s, i) => Math.max(0, r - gordo(todo && s === 1 ? 0 : i) - BORDE), NEGRO);
  T.banda(w.x, 0.35, w.z, a0 + m, a1 - m, () => Math.max(0, r - BORDE), (s, i) => Math.max(0, r - gordo(todo && s === 1 ? 0 : i)), w.tinte);
}
function bocaTinta(b, capa) { // a splash with as many points as pellets
  const T = tintaEncima, k = b.t / b.vida, n = 13, h = b.medio * (capa ? 1 - 0.09 / b.r : 1), c = capa ? b.tinte : NEGRO; let p = null; // it starts at r0 and goes as far as the shot does
  for (let i = 0; i <= n; i++) { const a = b.yaw - h + i / n * 2 * h, s = Math.sin(a), q = Math.cos(a), R = b.r0 + (b.r - b.r0) * (i % 2 ? 0.7 : 0.94 + roto(i + b.id) * 0.06) * (0.45 + 0.55 * k) - (capa ? BORDE * 3 : 0), w = [b.x + s * b.r0, b.z + q * b.r0, b.x + s * R, b.z + q * R];
    if (p) { T.tri(p[0], b.y, p[1], p[2], b.y, p[3], w[2], b.y, w[3], c); T.tri(p[0], b.y, p[1], w[2], b.y, w[3], w[0], b.y, w[1], c); } p = w; }
}
function rayoTinta(r, capa) { // a chain: a crooked line with a bead at every link
  const T = tintaEncima, k = Math.min(1, r.t / r.vida * 1.6), [ax, ay, az] = r.a, [bx, by, bz] = r.b, l = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(2, Math.round(l / 0.55)), w = r.ancho * k + (capa ? 0 : BORDE * 2), f = Math.floor(r.t * 30); let x = ax, y = ay, z = az;
  for (let i = 1; i <= n; i++) { const s = i / n, j = i < n ? 0.42 : 0, u = (roto(r.id + i * 7 + f) - 0.5) * j, v = (roto(r.id + i * 13 + f) - 0.5) * j, X = lerp(ax, bx, s) + CR.x * u + CU.x * v, Y = lerp(ay, by, s) + CU.y * v, Z = lerp(az, bz, s) + CR.z * u + CU.z * v;
    T.cinta(x, y, z, X, Y, Z, w, w, capa ? r.tinte : NEGRO); if (i < n) T.mancha(X, Y, Z, 6, 0, () => (capa ? 0.13 : 0.13 + BORDE) * k, capa ? TINT.white : NEGRO); x = X; y = Y; z = Z; }
}
function estrellaTinta(e, capa) { // eight points, long and short, never the same star twice
  const k = 1 - e.t / 0.1, R = e.tam * (0.5 + 0.5 * Math.min(1, k * 3)), v = i => R * (i % 2 ? 0.34 : 0.72 + roto(e.id + i) * 0.5) * (1 - 0.45 * Math.max(0, k - 0.5));
  tintaEncima.mancha(e.x, e.y, e.z, 16, e.giro, i => v(i) + (capa ? 0 : i % 2 ? BORDE * 0.9 : BORDE * 1.9), capa ? e.tinte : NEGRO); if (capa) tintaEncima.mancha(e.x, e.y, e.z, 16, e.giro, i => v(i) * 0.5, TINT.white);
}
function nubeTinta(n, capa) {
  const k = 1 - n.t / n.vida, r = n.r * (0.55 + 0.6 * Math.min(1, k * 2.2)) * Math.min(1, (1 - k) * 2.6);
  if (r < 0.05 || (r < 0.24 && !capa)) return; const b = capa === 2 ? r * 0.26 : 0; // the third time round, the light that falls on it from above
  tintaMundo.mancha(n.x + CU.x * b - CR.x * b, n.y + CU.y * b, n.z + CU.z * b - CR.z * b, 9, n.giro + k * 0.6, i => r * (capa === 2 ? 0.5 : 1) * (0.86 + roto(n.id + i * 3) * 0.28) + (capa ? 0 : BORDE), capa === 2 ? palido(n.tinte) : capa ? n.tinte : NEGRO, 0.6 + capa * 0.02);
}
// What flies. Each has a shape of its own, because each is thrown by somebody else.
const VUELO = {
  perdigon(T, s, x, y, z, capa) { const l = 0.65; T.cinta(x - s.dx * l, y, z - s.dz * l, x, y, z, capa ? 0.02 : 0.16, capa ? 0.17 : 0.34, capa ? TINT.gold : NEGRO); },
  virote(T, s, x, y, z, capa) { // shaft, head and the air it leaves behind
    const l = s.gordo ? 2.4 : 1.35, w = s.gordo ? 0.3 : 0.13, b = capa ? 0 : BORDE * 2; if (capa) T.cinta(x - s.dx * l * 2.4, y, z - s.dz * l * 2.4, x - s.dx * l, y, z - s.dz * l, 0, w * 0.9, CLARO.green);
    T.cinta(x - s.dx * (l + (capa ? 0 : BORDE)), y, z - s.dz * (l + (capa ? 0 : BORDE)), x - s.dx * 0.28, y, z - s.dz * 0.28, w + b, w + b, capa ? CLARO.white : NEGRO); T.cinta(x - s.dx * 0.42, y, z - s.dz * 0.42, x + s.dx * (capa ? 0.05 : 0.18), y, z + s.dz * (capa ? 0.05 : 0.18), w * 2.6 + b, capa ? 0 : 0.03, capa ? TINT.green : NEGRO);
    T.cinta(x - s.dx * (l + 0.05), y, z - s.dz * (l + 0.05), x - s.dx * (l - 0.3), y, z - s.dz * (l - 0.3), w * 2.2 + b, w * 1.1 + b, capa ? CLARO.green : NEGRO);
  },
  bote(T, s, x, y, z, capa) { const g = s.edad * 17, u = Math.cos(g) * 0.3, v = Math.sin(g) * 0.3, b = capa ? 0 : BORDE; // a tear gas canister, end over end
    const px = CR.x * u + CU.x * v, py = CU.y * v, pz = CR.z * u + CU.z * v, e = 1 + b / 0.3; T.cinta(x - px * e, y - py * e, z - pz * e, x + px * e, y + py * e, z + pz * e, 0.3 + b * 2, 0.3 + b * 2, capa ? CLARO.violet : NEGRO); if (capa) T.cinta(x - px * 0.25, y - py * 0.25, z - pz * 0.25, x + px * 0.25, y + py * 0.25, z + pz * 0.25, 0.3, 0.3, CLARO.white); },
  bengala(T, s, x, y, z, capa) { const q = 0.9 + Math.sin(s.edad * 50) * 0.2; T.cinta(x - s.dx * 1.5, y, z - s.dz * 1.5, x, y, z, 0, (capa ? 0.26 : 0.44) * q, capa ? CLARO.blue : NEGRO); T.mancha(x, y, z, 12, s.edad * 9, i => (i % 2 ? 0.16 : 0.36) * q + (capa ? 0 : BORDE), capa ? TINT.white : NEGRO); },
  bendicion(T, s, x, y, z, capa) { // the live altar sends hearts
    const q = 0.34 + Math.sin(s.edad * 18) * 0.04; T.mancha(x, y, z, 14, -Math.PI / 2, (i, a) => q * (1 + 0.42 * Math.abs(Math.cos(a)) - 0.55 * Math.max(0, Math.sin(a)) * (1 - Math.abs(Math.cos(a)))) + (capa ? 0 : BORDE), capa ? TINT.blue : NEGRO); },
};

// ---- Models for what stays in a place: three flat tones and an ink line, like the bodies --------------
function maqueta(parts) {
  const g = geo(parts), n = g.attributes.normal, c = g.attributes.color, L = new V3(-0.4, 0.8, 0.45).normalize();
  for (let i = 0; i < c.count; i++) { const l = n.getX(i) * L.x + n.getY(i) * L.y + n.getZ(i) * L.z, k = l > 0.6 ? 1 : l > 0.1 ? 0.8 : 0.52; c.setXYZ(i, ...[c.getX(i), c.getY(i), c.getZ(i)].map(q => Math.pow(q, 0.4545) * k)); } return g;
}
const planoMat = basic({ vertexColors: true, ...PLANO }), vivoMat = basic({ vertexColors: true, ...PLANO }); vivoMat.color.setScalar(1.5); // the second one glows
bladeMesh.geometry = maqueta(MACHETE); bladeMesh.material = planoMat;
const T_GOMAS = 150, gomaMesh = instanced(maqueta([...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return P('box', [0.38, 0.4, 0.26], [Math.sin(a) * 0.46, 0, Math.cos(a) * 0.46], i % 2 ? '#77709c' : '#575079', [0, a, 0]); }), P('cyl', [0.7, 0.42, 0.7], [0, 0, 0], '#0a0614'), P('cyl', [1.34, 0.09, 1.34], [0, -0.2, 0], '#0a0614')]), planoMat, T_GOMAS, true);
const sueltas = []; function soltarGoma(x, y, z, arde) { sueltas.push({ x, y, z, vx: (vr() - 0.5) * 6, vy: 2 + vr() * 3, vz: (vr() - 0.5) * 6, g: vr() * TAU, w: (vr() - 0.5) * 9, t: 1.1, arde }); if (sueltas.length > 60) sueltas.shift(); }
function sitioGoma(q, i) { const fila = Math.floor(i / q.cols), c = i % q.cols - (q.cols - 1) / 2 + (fila % 2 ? 0.22 : -0.1) + (roto(i + q.id) - 0.5) * 0.14, cae = Math.max(0, 1 - (q.edad - fila * 0.05) * 7); return [q.x + Math.cos(q.yaw) * c * 1.02, 0.2 + fila * 0.41 + cae * 3, q.z - Math.sin(q.yaw) * c * 1.02]; } // where tyre i of the pile sits: the rows are laid one on another
// The buses of Fenatranque: green and white, luggage on the roof, one headlight better than the other.
const guaguaMesh = instanced(maqueta([P('box', [2.6, 1.5, 5.2], [0, 1.35, 0], '#f4f7ea'), P('box', [2.66, 0.5, 5.26], [0, 1.0, 0], '#28c83c'), P('box', [2.68, 0.62, 4.5], [0, 1.72, -0.1], '#1a2450'), P('box', [2.3, 0.75, 0.1], [0, 1.72, 2.6], '#8fd4ff'), P('box', [2.5, 0.16, 5.0], [0, 2.18, 0], '#28c83c'), P('box', [2.3, 0.4, 0.16], [0, 0.72, 2.66], '#5a6078'), P('box', [1.9, 0.42, 0.12], [0, 2.44, 2.3], '#ffd24a'),
  P('box', [0.42, 0.3, 0.12], [-0.85, 1.05, 2.66], '#fff6c0'), P('box', [0.42, 0.3, 0.12], [0.85, 1.05, 2.66], '#c8b870'), P('box', [1.1, 0.55, 1.2], [-0.5, 2.5, 0.6], '#d06a30'), P('box', [0.9, 0.7, 1.0], [0.5, 2.58, -0.5], '#7a4ad0'), P('box', [1.3, 0.45, 0.9], [-0.2, 2.45, -1.6], '#e0a848'), ...[[-1.2, 1.6], [1.2, 1.6], [-1.2, -1.6], [1.2, -1.6]].map(([x, z]) => P('cyl', [0.95, 0.36, 0.95], [x, 0.48, z], '#17132a', [0, 0, Math.PI / 2]))]), planoMat, 14, true);
// The altar goes out live: a telephone on a stick, a ring of light, candles, and the bottle for sale.
const altarMesh = instanced(maqueta([P('box', [1.5, 0.8, 1.0], [0, 0.4, 0], '#3f58d8'), P('box', [1.7, 0.14, 1.2], [0, 0.87, 0], '#f2f6ff'), P('box', [0.5, 0.5, 0.05], [0, 0.45, 0.52], '#ffd24a'), P('box', [0.12, 1.5, 0.12], [0, 1.6, -0.2], '#20264a'), P('box', [0.5, 0.86, 0.1], [0, 2.7, -0.08], '#141a38'),
  P('cyl', [0.3, 0.6, 0.3], [0.52, 1.24, 0.2], '#8fd4ff'), P('cyl', [0.14, 0.2, 0.14], [0.52, 1.62, 0.2], '#f2f6ff')]), planoMat, 3, true);
const vivoMesh = instanced(maqueta([...Array.from({ length: 14 }, (_, i) => P('box', [0.36, 0.16, 0.12], [Math.cos(i / 14 * TAU) * 0.76, 2.7 + Math.sin(i / 14 * TAU) * 0.76, -0.2], '#dff2ff', [0, 0, i / 14 * TAU + Math.PI / 2])),
  ...[-0.55, -0.26, 0.05].map((x, i) => P('cyl', [0.15, 0.32 + i * 0.1, 0.15], [x, 1.1 + i * 0.05, 0.26], '#ffe08a')), P('box', [0.36, 0.62, 0.03], [0, 2.7, -0.01], '#57b4ff')]), vivoMat, 3, false);
for (const m of [gomaMesh, guaguaMesh, altarMesh, vivoMesh]) scene3.add(m);

// ---- The coloured ring under every enemy: exactly where it can be hit -----------------------------
const AROS = 360, aroGeo = new THREE.InstancedBufferGeometry(), aroSitio = new THREE.InstancedBufferAttribute(new Float32Array(AROS * 4), 4), aroTinte = new THREE.InstancedBufferAttribute(new Float32Array(AROS * 4), 4), aroModo = new THREE.InstancedBufferAttribute(new Float32Array(AROS * 2), 2);
{ const q = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); aroGeo.setIndex(q.index); aroGeo.setAttribute('position', q.attributes.position); aroGeo.setAttribute('sitio', aroSitio); aroGeo.setAttribute('tinte', aroTinte); aroGeo.setAttribute('modo', aroModo);
  const m = new THREE.Mesh(aroGeo, new THREE.ShaderMaterial({ transparent: true, uniforms: { k: { value: 1 } }, // sitio: x, y, z, radius. tinte: colour and how full. modo: line width, share about to strike
    vertexShader: 'attribute vec4 sitio, tinte; attribute vec2 modo; varying vec2 p; varying float R; varying vec4 c; varying vec2 m; void main(){ R = sitio.w; c = tinte; m = modo; p = position.xz * (R + .06); gl_Position = projectionMatrix * viewMatrix * vec4(sitio.xyz + vec3(p.x, 0., p.y), 1.); }',
    fragmentShader: 'uniform float k; varying vec2 p; varying float R; varying vec4 c; varying vec2 m; void main(){ float d = length(p); if (d > R) discard; float a = d > R - m.x ? 1. : d < R * m.y ? .62 : c.a; gl_FragColor = vec4(c.rgb, a * k); }' }));
  m.frustumCulled = false; m.renderOrder = 2.5; scene3.add(m); aroGeo.userData.m = m; }
const _tintes = new Map(); // colorDe answers in hex; the light works in linear
function tinteDe(f) { const h = typeof colorDe === 'function' ? colorDe(f) : ['#ff2e4d', '#ff7a1f', '#ff3fa4'][f.cuad]; if (Array.isArray(h)) return h; if (h && h.isColor) return [h.r, h.g, h.b]; if (!_tintes.has(h)) { const c = new THREE.Color(h); _tintes.set(h, [c.r, c.g, c.b]); } return _tintes.get(h); }
const orden = [];
function dibujarAros(a) { // the nearest to the camera first and a hair higher: like scales, each one keeps its front edge whole
  const m = aroGeo.userData.m, on = tune.aro > 0 && cajasVer < 2; m.visible = on; aroGeo.instanceCount = 0; if (!on) return; m.material.uniforms.k.value = tune.aro; orden.length = 0;
  for (const f of foes) if (!f.dead && !f.hid && f.rise < 0.75) { f.cerca = -(f.x * AWAY.x + f.z * AWAY.z); orden.push(f); }
  orden.sort((p, q) => q.cerca - p.cerca); let n = 0;
  for (const f of orden) {
    if (n >= AROS) break; const c = tinteDe(f), mio = f.id === me.hover, pega = f.st === 'wind' ? clamp(1 - f.t / f.avisa, 0, 1) : 0, late = pega ? 0.5 + 0.5 * Math.sin(fxs.time * 34) : 0;
    const b = 0.42 + (mio ? 0.9 : 0) + late * 0.8, w = f.flash > 0 ? 0.9 : 0, i = n * 4; // 0.42 is the pure tone of its colour once it is on the screen
    aroSitio.array[i] = lerp(f.px, f.x, a); aroSitio.array[i + 1] = 0.095 - n * 0.0002; aroSitio.array[i + 2] = lerp(f.pz, f.z, a); aroSitio.array[i + 3] = f.hr;
    for (let j = 0; j < 3; j++) aroTinte.array[i + j] = lerp(c[j] * b, 0.95, w); aroTinte.array[i + 3] = mio ? 0.5 : 0.3; aroModo.array[n * 2] = (mio || f.flash > 0 ? 0.15 : 0.1) + late * 0.05; aroModo.array[n * 2 + 1] = pega; n++;
  }
  aroGeo.instanceCount = n; for (const t of [aroSitio, aroTinte, aroModo]) { t.clearUpdateRanges(); t.addUpdateRange(0, n * t.itemSize); t.needsUpdate = true; }
}

// ---- [H]: the boxes themselves, as the rules see them ------------------------------------------------
let cajasVer = 0; // 0 rings, as always; 1 rings and everything else; 2 nothing
const LINEAS = 26000, lineaP = new Float32Array(LINEAS * 3), lineaC = new Float32Array(LINEAS * 3), lineaG = new THREE.BufferGeometry(); let lineaN = 0;
lineaG.setAttribute('position', new THREE.BufferAttribute(lineaP, 3).setUsage(THREE.DynamicDrawUsage)); lineaG.setAttribute('color', new THREE.BufferAttribute(lineaC, 3).setUsage(THREE.DynamicDrawUsage));
const lineas = new THREE.LineSegments(lineaG, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthFunc: THREE.AlwaysDepth })); lineas.frustumCulled = false; lineas.renderOrder = 9; scene3.add(lineas);
function linea(ax, az, bx, bz, c, y = 0.1) { if (lineaN + 2 > LINEAS) return; for (const [x, z] of [[ax, az], [bx, bz]]) { const i = lineaN++ * 3; lineaP[i] = x; lineaP[i + 1] = y; lineaP[i + 2] = z; lineaC[i] = c[0]; lineaC[i + 1] = c[1]; lineaC[i + 2] = c[2]; } }
function circulo(x, z, r, c, a0 = 0, a1 = TAU) { const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.sqrt(r) * 3.2)); for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n); linea(x + Math.sin(a) * r, z + Math.cos(a) * r, x + Math.sin(b) * r, z + Math.cos(b) * r, c); } }
function sector(x, z, yaw, medio, r, c) { if (medio >= Math.PI) return circulo(x, z, r, c); circulo(x, z, r, c, yaw - medio, yaw + medio); for (const a of [yaw - medio, yaw + medio]) linea(x, z, x + Math.sin(a) * r, z + Math.cos(a) * r, c); }
function capsula(ax, az, bx, bz, r, c) { const yaw = Math.atan2(bx - ax, bz - az), sx = Math.cos(yaw) * r, sz = -Math.sin(yaw) * r; linea(ax + sx, az + sz, bx + sx, bz + sz, c); linea(ax - sx, az - sz, bx - sx, bz - sz, c); circulo(bx, bz, r, c, yaw - Math.PI / 2, yaw + Math.PI / 2); circulo(ax, az, r, c, yaw + Math.PI / 2, yaw + Math.PI * 1.5); }
function dibujarCajas(a) {
  const cuerpo = [0.9, 0.9, 1.1], pega = TINT.gold, recibe = TINT.green, peligro = TINT.red, x = lerp(me.px, me.x, a), z = lerp(me.pz, me.z, a);
  for (const f of foes) { if (!alive(f) || f.hid) continue; circulo(f.x, f.z, f.r, cuerpo); // its body: what shoves. The coloured ring is where it is hit
    if (f.k === 'z' && f.st === 'wind') circulo(f.x, f.z, brazo(f), peligro); if (f.st === 'leap' || f.st === 'charge') capsula(f.x, f.z, f.x + f.dx, f.z + f.dz, f.k === 'c' ? 0.55 : f.r + 0.05, peligro); }
  circulo(x, z, 0.4, cuerpo); circulo(x, z, tune.hero_hit, recibe); circulo(x, z, tune.hero_hit - 0.05, recibe);
  sector(x, z, me.yaw, arcoMelee(), alcanceMelee(), [0.5, 0.26, 0.05]); circulo(x, z, alcanceTiro(), [0.4, 0.2, 0.04]);
  for (const b of barridos) if (b.k < 1 || b.fin > 0) { sector(b.x, b.z, b.yaw, b.medio, b.r, pega); const g = b.yaw + b.dir * (b.k * 2 - 1) * b.medio; linea(b.x, b.z, b.x + Math.sin(g) * b.r, b.z + Math.cos(g) * b.r, TINT.white); }
  for (const w of ondas) sector(w.x, w.z, w.yaw, w.medio, w.r * w.k, pega);
  for (const s of tirosEnemigos) s.tipo === 'piedra' ? circulo(s.x1, s.z1, s.r, peligro) : capsula(s.px, s.pz, s.x, s.z, s.r, peligro); for (const q of charcos) circulo(q.x, q.z, q.r, peligro);
  for (const s of tiros) capsula(s.px, s.pz, s.x, s.z, s.r, pega);
  for (const s of shots) { const u = s.dz * s.ancho, v = -s.dx * s.ancho, l = 0.8, P4 = [[u, v, l], [-u, -v, l], [-u, -v, -l], [u, v, -l]].map(([p, q, k]) => [s.x + p + s.dx * k, s.z + q + s.dz * k]); P4.forEach((p, i) => { const q = P4[(i + 1) % 4]; linea(p[0], p[1], q[0], q[1], pega); }); }
  for (const q of campos) if (q.tipo === 'gomas') rectangulo(q, pega); else if (q.tipo === 'carril') { for (const b of q.buses) if (Math.abs(b.s) < q.L) rectangulo({ x: q.x + q.dx * b.s, z: q.z + q.dz * b.s, yaw: q.yaw, largo: q.wide * 2, hondo: 5.2 }, pega); } else circulo(q.x, q.z, q.r, pega);
  if (me.chorro) sector(x, z, me.yaw, tune.he_w_arc * Math.PI / 180, tune.he_w_range * MUL('alcance'), pega);
  if (me.embiste) circulo(x, z, me.embiste.ancho, pega);
}
function rectangulo(q, c) { const s = Math.sin(q.yaw), k = Math.cos(q.yaw), p = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([u, v]) => [q.x + k * u * q.largo / 2 + s * v * q.hondo / 2, q.z - s * u * q.largo / 2 + k * v * q.hondo / 2]); p.forEach((v, i) => { const w = p[(i + 1) % 4]; linea(v[0], v[1], w[0], w[1], c); }); }

// ---- Every frame, just before the scene is drawn ------------------------------------------------------
function empujarCamara(cam) { // moved in whole dots, pattern and all, so nothing crawls
  if (cam !== camera) return; const dot = 2 * halfH / LH, k = tune.shake, x = clamp(fxs.gx, -0.6, 0.6) * k, z = clamp(fxs.gz, -0.6, 0.6) * k, rr = Math.round((x * CR.x + z * CR.z) / dot), uu = Math.round((x * CU.x + z * CU.z) / dot); if (!rr && !uu) return;
  for (const v of [camT, camera.position]) v.addScaledVector(CR, rr * dot).addScaledVector(CU, uu * dot); camera.updateMatrixWorld();
  const o = finalPass.uniforms.off.value; o.set(((o.x + rr) % 8 + 8) % 8, ((o.y + uu) % 8 + 8) % 8);
}
function dibujarCampos(a) {
  const T = tintaMundo, t = fxs.time; let na = 0, ng = 0, nv = 0, luz = null;
  for (const g of sueltas) if (na < T_GOMAS) gomaMesh.setMatrixAt(na++, _m.compose(_p.set(g.x, g.y, g.z), _q.setFromEuler(_e.set(g.g, g.g * 0.6, 0)), _s.setScalar(Math.min(1, g.t * 4))));
  for (const q of campos) {
    const k = Math.min(1, q.edad * 5) * Math.min(1, q.t * 3), y = 0.1;
    if (q.tipo === 'fuego') { luz = q; for (const capa of [0, 1]) T.banda(q.x, y + capa * 0.02, q.z, 0, TAU, (s, i) => q.r + (capa ? 0 : BORDE), (s, i) => q.r - (capa ? 0.1 + 0.16 * roto((i % 52) + Math.floor(t * 14)) : 0.3), capa ? TINT.ember : NEGRO); }
    if (q.tipo === 'sal') for (const [r, w] of [[q.r, 0.2], [q.r * 0.74, 0.09]]) { // two rings and nine marks, poured by hand
      for (const capa of [0, 1]) { T.banda(q.x, y + capa * 0.02, q.z, 0, TAU, (s, i) => r + (capa ? 0 : BORDE), (s, i) => r - (w * (0.6 + roto((i % 52) + q.id) * 0.8)) * k - (capa ? 0 : BORDE), capa ? TINT.salt : NEGRO);
        if (w > 0.1) for (let i = 0; i < 9; i++) { const g = i / 9 * TAU + q.id, u = Math.sin(g), v = Math.cos(g), b = capa ? 0 : BORDE * 2; T.cinta(q.x + u * q.r * 0.78, y + capa * 0.02, q.z + v * q.r * 0.78, q.x + u * q.r * 0.95, y + capa * 0.02, q.z + v * q.r * 0.95, 0.1 * k + b, 0.16 * k + b, capa ? TINT.blue : NEGRO); } } }
    if (PINTA_SUELO[q.tipo]) PINTA_SUELO[q.tipo](T, q, k, t);
    if (q.tipo === 'gomas') { if (q.arde) luz = luz || q; const golpe = q.vivas < q.cols * 2 ? Math.sin(t * 40) * 0.05 : 0; for (let i = 0; i < q.vivas && na < T_GOMAS; i++) { const [x, y0, z] = sitioGoma(q, i); gomaMesh.setMatrixAt(na++, _m.compose(_p.set(x + golpe * roto(i), y0, z), _q.setFromEuler(_e.set(0, i * 1.7, 0)), _s.setScalar(1))); } }
    if (q.tipo === 'carril') { const s = q.dx, c = q.dz, w = q.wide, fin = Math.min(1, q.t * 3), p = (t * 1.6) % 1; // the lane: two edges, and arrows running the way they come
      for (const capa of [0, 1]) { const g = capa ? 0 : 0.1; for (const l of [-w, w]) T.cinta(q.x - s * q.L + c * l, 0.09 + capa * 0.02, q.z - c * q.L - s * l, q.x + s * q.L + c * l, 0.09 + capa * 0.02, q.z + c * q.L - s * l, 0.13 * fin + g, 0.13 * fin + g, capa ? CLARO.green : NEGRO); if (q.edad < tune.ar_r_warn + 0.5) for (let i = -7; i < 7; i++) { const e = (i + p) * 3, x = q.x + s * e, z = q.z + c * e; for (const l of [-1, 1]) T.cinta(x, 0.09 + capa * 0.02, z, x - s * 0.8 + c * l * w * 0.6, 0.09 + capa * 0.02, z - c * 0.8 - s * l * w * 0.6, 0.24 + g, 0.24 + g, capa ? CLARO.green : NEGRO); } }
      for (const b of q.buses) { const e = lerp(b.ps, b.s, a); if (Math.abs(b.s) < q.L && ng < 14) guaguaMesh.setMatrixAt(ng++, _m.compose(_p.set(q.x + s * e, Math.abs(Math.sin(e * 0.9)) * 0.1, q.z + c * e), _q.setFromEuler(_e.set(0, q.yaw, Math.sin(e * 0.7) * 0.03)), _s.setScalar(1))); } }
    if (q.tipo === 'altar' && nv < 3) { luz = luz || q; _m.compose(_p.set(q.x, -2.4 * (1 - k), q.z), _q.setFromEuler(_e.set(0, Math.atan2(-CF.x, -CF.z), 0)), _s.setScalar(1)); altarMesh.setMatrixAt(nv, _m); vivoMesh.setMatrixAt(nv++, _m);
      const p = (t * 0.9) % 1, r = 1 + p * 2; for (const capa of [0, 1]) T.banda(q.x, 0.1 + capa * 0.02, q.z, 0, TAU, () => r + (capa ? 0 : BORDE), () => r - 0.16 * (1 - p) - (capa ? 0 : BORDE), capa ? CLARO.blue : NEGRO); } // on the air
    if (q.tipo === 'noches') { luz = luz || q; const p = 1 - q.t / q.total; for (const capa of [0, 1]) for (let i = 0; i < 9; i++) { const g = i / 9 * TAU + p * p * 9, r = lerp(q.r, 0.5, p), x = q.x + Math.sin(g) * r, z = q.z + Math.cos(g) * r, g2 = g - 0.5, X = q.x + Math.sin(g2) * (r + 0.7), Z = q.z + Math.cos(g2) * (r + 0.7);
      T.cinta(X, 0.5, Z, x, 0.7, z, capa ? 0.05 : 0.1, capa ? 0.34 : 0.4, capa ? CLARO.blue : NEGRO); T.mancha(x, 0.7, z, 8, 0, () => (capa ? 0.24 : 0.24 + BORDE), capa ? TINT.white : NEGRO, 0.2 + capa * 0.02); } }
  }
  gomaMesh.count = na; guaguaMesh.count = ng; altarMesh.count = vivoMesh.count = nv; gomaMesh.instanceMatrix.needsUpdate = guaguaMesh.instanceMatrix.needsUpdate = altarMesh.instanceMatrix.needsUpdate = vivoMesh.instanceMatrix.needsUpdate = true;
  if (luz) { fireL.intensity = 13 * Math.min(1, luz.t * 2) * (0.85 + Math.sin(t * 31) * 0.15); fireL.position.set(luz.x, 3, luz.z); }
}
function dibujarHeroe(a) { // what he carries: souls that testify, a cold bottle, a strike with no end, the ovation
  const T = tintaMundo, x = lerp(me.px, me.x, a), z = lerp(me.pz, me.z, a), t = fxs.time; pintarArmas(T, t);
  if (me.novena > 0 && me.cls === 'mage') { const n = Math.round(clamp(me.novena / tune.ma_novena, 0, 1) * 9); for (const capa of [0, 1]) for (let i = 0; i < n; i++) { const g = i / 9 * TAU + t * (me.gratis ? 5 : 1.6), r = 1.35, y = 1.7 + Math.sin(t * 3 + i) * 0.15; T.mancha(x + Math.sin(g) * r, y, z + Math.cos(g) * r, 6, 0, () => (me.gratis ? 0.14 : 0.1) + (capa ? 0 : BORDE * 0.8), capa ? me.gratis ? TINT.white : TINT.blue : NEGRO, 0.05 + capa * 0.02); } }
  if (me.emboscada > 0) for (const capa of [0, 1]) for (let i = 0; i < 3; i++) { const g = t * 7 + i / 3 * TAU; T.banda(x, 0.12 + capa * 0.02, z, g, g + 1.5, () => 1.15 + (capa ? 0 : BORDE), s => 1.15 - 0.22 * s - (capa ? 0 : BORDE), capa ? TINT.green : NEGRO); }
  if (me.aim) ring(x, z, alcanceTiro(), [0.45, 0.4, 0.62]); // [A]: how far the shot goes, besides how far the blade does
  if (me.caldera > 0) { const k = 1 - me.caldera / tune.he_r_wait, R = tune.he_r_radius * MUL('area'); for (const capa of [0, 1]) { T.banda(x, 0.1 + capa * 0.02, z, 0, TAU, () => R + (capa ? 0 : BORDE), () => R - 0.12 - (capa ? 0 : BORDE), capa ? CLARO.violet : NEGRO); T.banda(x, 0.1 + capa * 0.02, z, 0, TAU, () => R * k, () => R * k - 0.16 - (capa ? 0 : BORDE), capa ? TINT.violet : NEGRO); } }
}
function dibujarEfectos(cam) {
  const a = horde.stop > 0 ? 1 : ALPHA, M = tintaMundo; empujarCamara(cam); dibujarAros(a); dibujarCampos(a); dibujarHeroe(a); dibujarLejos(a); if (typeof dibujarJefe === 'function') dibujarJefe(a);
  for (const capa of [0, 1, 2]) for (const n of nubes) if (n.t > 0) nubeTinta(n, capa);
  for (const s of tiros) { if (s.hecho < s.sale) continue; const x = lerp(s.px, s.x, a), z = lerp(s.pz, s.z, a), y = s.y + (s.boca - s.y) * Math.exp(-s.hecho * 0.35); for (const capa of [0, 1]) VUELO[s.tipo](M, s, x - CF.x * (0.5 + capa * 0.02), y - CF.y * (0.5 + capa * 0.02), z - CF.z * (0.5 + capa * 0.02), capa); }
  for (const [lista, pinta] of [[ondas, ondaTinta], [shots, (s, c) => tajoTinta(s, c, a)], [barridos, barridoTinta], [bocas, bocaTinta], [rayos, rayoTinta]]) for (const v of lista) { pinta(v, 0); pinta(v, 1); }
  for (const capa of [0, 1]) for (const e of estrellas) if (e.t > 0) estrellaTinta(e, capa);
  M.fin(); tintaEncima.fin(); lineaN = 0; if (cajasVer === 1) dibujarCajas(a);
  lineas.visible = lineaN > 0; lineaG.setDrawRange(0, lineaN); for (const k of ['position', 'color']) { const v = lineaG.attributes[k]; v.clearUpdateRanges(); v.addUpdateRange(0, lineaN * 3); v.needsUpdate = true; }
  ringMesh.count = ringN; ringMesh.instanceMatrix.needsUpdate = true; ringMesh.instanceColor.needsUpdate = true;
}
const FIN_TRAZO = 0.11; // s a stroke takes to run out once it has done its work
scene3.onBeforeRender = (r, s, cam) => { if (me && foes && tiros) dibujarEfectos(cam); }; // motor.js draws the scene; this adds to it at the last moment
