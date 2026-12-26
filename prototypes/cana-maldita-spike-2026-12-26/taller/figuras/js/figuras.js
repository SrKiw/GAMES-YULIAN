// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The figures: how a body is cut, painted and inked, the ten of them, and every pose they strike.
'use strict';

// ---- The old kit: boxes, tubes and leaves for the world and the effects ------------------------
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
const lam = mundano(new THREE.MeshLambertMaterial({ vertexColors: true }));
const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true }); glowMat.color.setScalar(5); // brighter than white: it blooms

const DUMMY_ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), _c = new THREE.Color();
function instanced(g, mat, cap, shadow) {
  const m = new THREE.InstancedMesh(g, mat, cap);
  m.frustumCulled = false; m.castShadow = shadow; m.count = 0;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m;
}

// ---- Cutting: closed shapes with hard edges, each one a flat list of triangles -----------------
const GR = Math.PI / 180;
const tubo = (n, rings, giro = 0.5) => { // a tube through rings [y, rx, rz, x, z]: limbs, chests, hats, skirts, hair
  if (rings[0][0] > rings[rings.length - 1][0]) rings = [...rings].reverse();
  const q = 1 / Math.cos(Math.PI / n), o = [], t = (a, b, c) => o.push(...a, ...b, ...c);
  const V = rings.map(([y, rx, rz = rx, x = 0, z = 0]) => Array.from({ length: n }, (_, i) => { const a = (i + giro) / n * TAU; return [x + Math.sin(a) * rx * q, y, z + Math.cos(a) * rz * q]; }));
  for (let j = 1; j < V.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; t(V[j - 1][i], V[j - 1][k], V[j][k]); t(V[j - 1][i], V[j][k], V[j][i]); }
  const B = V[0], T = V[V.length - 1]; for (let i = 1; i < n - 1; i++) { t(B[0], B[i + 1], B[i]); t(T[0], T[i], T[i + 1]); } return o;
};
const placa = (pts, g = 0.05) => { // cut from sheet: points [x, y, share of the thickness], so an edge can be sharp
  const v = pts.map(p => new THREE.Vector2(p[0], p[1])); if (THREE.ShapeUtils.isClockWise(v)) { v.reverse(); pts = [...pts].reverse(); }
  const A = pts.map(p => [p[0], p[1], (p[2] ?? 1) * g / 2]), B = A.map(p => [p[0], p[1], -p[2]]), o = [], n = pts.length;
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v, [])) o.push(...A[a], ...A[b], ...A[c], ...B[a], ...B[c], ...B[b]);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; o.push(...B[i], ...B[j], ...A[j], ...B[i], ...A[j], ...A[i]); } return o;
};
const dobla = (t, f) => { const o = []; for (let i = 0; i < t.length; i += 3) o.push(...f(t[i], t[i + 1], t[i + 2])); return o; }; // bend
const espejo = t => { const o = []; for (let i = 0; i < t.length; i += 9) for (const k of [0, 6, 3]) o.push(-t[i + k], t[i + k + 1], t[i + k + 2]); return o; }; // the other hand
const mueve = (t, at = [0, 0, 0], rot = [0, 0, 0], s = [1, 1, 1]) => { // scale, turn (degrees), place
  _m.compose(new V3(...at), _q.setFromEuler(new THREE.Euler(rot[0] * GR, rot[1] * GR, rot[2] * GR, 'YXZ')), new V3(...s)); return dobla(t, (x, y, z) => { const v = _p.set(x, y, z).applyMatrix4(_m); return [v.x, v.y, v.z]; });
};
// Paint: a letter for hue and saturation, a digit for the tone when the light hits it (0 ink to 4).
const PINTURA = { c: [-1, 1], d: [-1, 0.34], h: [0.11, 0.14], k: [0.7, 0.42], g: [0.6, 0.2], p: [0.075, 0.56], m: [0.085, 0.72], o: [0.121, 1], v: [0.4, 1], w: [0.19, 0.46], y: [0.128, 0.62], r: [0.985, 1], a: [0.56, 1] };
const q = (c, t, n = 0, m = 0) => ({ c, t, n, m }); // a piece: paint, triangles, line number, 0 shaded 1 flat 2 light
function recorta(piezas) {
  const pos = [], nor = [], tin = [], a = new V3(), b = new V3(), c = new V3();
  for (const p of piezas) for (let i = 0, k = 0; i < p.t.length; i += 9, k++) {
    a.fromArray(p.t, i); b.fromArray(p.t, i + 3).sub(a); c.fromArray(p.t, i + 6).sub(a); b.cross(c); if (b.lengthSq() < 1e-12) continue; b.normalize();
    const col = typeof p.c === 'string' ? p.c : p.c[(k >> 1) * 5 % p.c.length], [h, s] = PINTURA[col[0]];
    for (let j = 0; j < 3; j++) { pos.push(p.t[i + j * 3], p.t[i + j * 3 + 1], p.t[i + j * 3 + 2]); nor.push(b.x, b.y, b.z); tin.push(h, s, Number(col[1]), (p.m === 2 ? 15 : p.n) + p.m * 16); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('tinta', new THREE.Float32BufferAttribute(tin, 4)); return g;
}

// ---- Inking: three hard tones under one lamp that never moves, and a signature for the line ------
// Bodies are drawn as if the camera stood lower than it does, so faces and chests show, not hats;
// the depth stays the true one, so nothing sinks in the ground.
const VISTA = 27 * GR;
const figU = { uSol: { value: new V3(0, 0.6, 0).addScaledVector(CR, -0.62).addScaledVector(AWAY, -0.5).normalize() }, uGolpe: { value: new THREE.Vector4() }, uFuego: { value: new THREE.Vector4() },
  uAlza: { value: new THREE.Vector2(Math.cos(VISTA) - Math.cos(ELEV), Math.sin(VISTA) - Math.sin(ELEV)) }, uU: { value: CU }, uA: { value: AWAY } };
const FIG_VS = `attribute vec4 tinta, cuerpo, raiz; flat varying vec4 vT, vC; flat varying float vL; varying vec3 vN, vP; uniform vec2 uAlza; uniform vec3 uU, uA;
  void main(){
    mat3 M = mat3(instanceMatrix); vec4 w = instanceMatrix * vec4(position, 1.); vT = tinta; vC = cuerpo; vL = raiz.w; vP = w.xyz;
    vN = M * (normal / max(vec3(dot(M[0], M[0]), dot(M[1], M[1]), dot(M[2], M[2])), 1e-6));
    w.xyz += uU * (w.y * uAlza.x + dot(w.xyz - raiz.xyz, uA) * uAlza.y);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FIG_FS = `flat varying vec4 vT, vC; flat varying float vL; varying vec3 vN, vP; uniform vec3 uSol; uniform vec4 uGolpe, uFuego;
  ${TONO}
  float luz(vec4 l, vec3 n){ vec3 v = l.xyz - vP; return l.w * max(dot(n, normalize(v)), 0.) / (1. + dot(v, v) * .3); }
  void main(){ // cuerpo: edge + 128 * body, flash, hue, shade of this one
    float modo = floor(vT.w / 16.), parte = vT.w - modo * 16., k = vT.z, h = vT.x < 0. ? vC.z : vT.x, s = vT.y; vec3 n = normalize(vN);
    if (modo > 1.5 && vL > .5) { gl_FragColor = vec4(tono(h, s, int(k)) * mix(1.4, 4., step(2.5, k)), -1. - vC.x - 120.); return; }
    if (modo > 1.5) { k = 0.; parte = 0.; }
    if (modo < .5) { float d = dot(n, uSol); if (d < .32) k -= 1.; if (d < -.12) k = min(k, k > 2.5 ? 1. : 0.); }
    float e = luz(uGolpe, n) + luz(uFuego, n); if (e > 1.6 && k > 0.) k += 1.; if (e > 4.) k = max(k, 3.);
    if (vC.y > .5) { k = 4.; s = .1; }
    gl_FragColor = vec4((clamp(k, 0., 4.) + clamp(vC.w, .02, .98)) / 5., fract(h), s, -1. - vC.x - 8. * parte);
  }`;
const figMat = new THREE.ShaderMaterial({ uniforms: figU, vertexShader: FIG_VS, fragmentShader: FIG_FS });

// ---- Bones: a pose says where hands and feet are and where the weapons point; the rest is solved --
// Matrices are twelve numbers: the x, y and z axes, then the place. Angles in a pose are degrees; yaw
// grows to the body's left (+x), hands are given round its axis as [angle, distance, height].
const giro = (M, x, y, z, px, py, pz) => { // turned like a head (yaw, then pitch, then roll) and placed
  const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
  M[0] = c * e + d * f * b; M[1] = a * f; M[2] = c * f * b - d * e; M[3] = d * e * b - c * f; M[4] = a * e; M[5] = d * f + c * e * b; M[6] = a * d; M[7] = -b; M[8] = a * c; M[9] = px; M[10] = py; M[11] = pz;
};
const por = (O, A, B) => { for (let i = 0; i < 12; i += 3) { const x = B[i], y = B[i + 1], z = B[i + 2], w = i === 9 ? 1 : 0; O[i] = A[0] * x + A[3] * y + A[6] * z + w * A[9]; O[i + 1] = A[1] * x + A[4] * y + A[7] * z + w * A[10]; O[i + 2] = A[2] * x + A[5] * y + A[8] * z + w * A[11]; } };
const punto = (A, p, v) => v.set(A[0] * p[0] + A[3] * p[1] + A[6] * p[2] + A[9], A[1] * p[0] + A[4] * p[1] + A[7] * p[2] + A[10], A[2] * p[0] + A[5] * p[1] + A[8] * p[2] + A[11]);
const hueso = (M, hx, hy, hz, ux, uy, uz, fx, fy, fz, s) => { // a limb that hangs from h along u, its front towards f, s times as long
  let ax = uz * fy - uy * fz, ay = ux * fz - uz * fx, az = uy * fx - ux * fy; const l = Math.hypot(ax, ay, az) || 1, t = 1 / Math.sqrt(s); ax /= l; ay /= l; az /= l;
  M[0] = ax * t; M[1] = ay * t; M[2] = az * t; M[3] = -ux * s; M[4] = -uy * s; M[5] = -uz * s; M[6] = (uy * az - uz * ay) * t; M[7] = (uz * ax - ux * az) * t; M[8] = (ux * ay - uy * ax) * t; M[9] = hx; M[10] = hy; M[11] = hz;
};
function doblez(M1, M2, hx, hy, hz, tx, ty, tz, l1, l2, kx, ky, kz, lado) { // two bones from h to t, the joint towards k; out of reach they stretch, as ink does
  let x = tx - hx, y = ty - hy, z = tz - hz; const L = Math.max(0.05, Math.hypot(x, y, z)), e = Math.max(1, L / (l1 + l2) / 0.985); l1 *= e; l2 *= e; x /= L; y /= L; z /= L;
  const a = clamp((l1 * l1 + L * L - l2 * l2) / (2 * L), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), d = kx * x + ky * y + kz * z; kx -= d * x; ky -= d * y; kz -= d * z;
  const n = Math.hypot(kx, ky, kz) || 1; kx /= n; ky /= n; kz /= n; const ex = hx + x * a + kx * h, ey = hy + y * a + ky * h, ez = hz + z * a + kz * h;
  hueso(M1, hx, hy, hz, (ex - hx) / l1, (ey - hy) / l1, (ez - hz) / l1, kx * lado, ky * lado, kz * lado, e); hueso(M2, ex, ey, ez, (tx - ex) / l2, (ty - ey) / l2, (tz - ez) / l2, kx * lado, ky * lado, kz * lado, e);
}
const HUESOS = ['cad', 'tor', 'cab', 'brD', 'anD', 'arD', 'brI', 'anI', 'arI', 'muD', 'esD', 'pieD', 'muI', 'esI', 'pieI']; // hips, chest, head; arms, weapons (D: right, I: left); legs. Then the cloths
const LINEA = [1, 2, 3, 4, 4, 5, 6, 6, 7, 8, 8, 8, 9, 9, 9];
const CAMPO = { cad: 0, tor: 6, cab: 9, maD: 12, maI: 15, arD: 18, arI: 22, piD: 26, piI: 31, aire: 36, esc: 39, gir: 42, alt: 43, otra: 44 }, NP = 45;
// cad x y z pitch yaw roll · tor, cab pitch yaw roll · maD, maI hands · arD, arI yaw rise roll stretch · piD, piI x y z pitch yaw
// aire wind on the cloths · esc squash · gir turn of the whole body · alt height · otra 1: the left hand holds the drink
const pose = (base, o) => { const p = base ? Float32Array.from(base) : new Float32Array(NP); if (!base) { p[21] = p[25] = p[39] = p[40] = p[41] = 1; } for (const k in o) [].concat(o[k]).forEach((v, i) => { p[CAMPO[k] + i] = v; }); return p; };
const _A = new Float32Array(12), _B = new Float32Array(12), _v = new V3(), _w = new V3(), OTRO = new Float32Array(12);
function posar(R, p, t) { // from pose p at time t to one matrix per limb, in the body's own space
  const M = R.M, g = GR, x0 = p[0], y0 = p[1], z0 = p[2];
  giro(M[0], p[3] * g, p[4] * g, p[5] * g, x0, R.cad + y0, z0);
  giro(_A, p[6] * g, p[7] * g, p[8] * g, R.tor[0], R.tor[1], R.tor[2]); por(M[1], M[0], _A);
  punto(M[1], R.cab, _v); giro(M[2], p[9] * g, p[10] * g, p[11] * g, _v.x, _v.y, _v.z);
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, h = 12 + i * 3, w = 18 + i * 4, a = p[h] * g, b = 3 + i * 3; // arms: right, left
    _w.set(x0 + Math.sin(a) * p[h + 1], y0 + p[h + 2], z0 + Math.cos(a) * p[h + 1]);
    _p.set(R.hom[0] * s, R.hom[1], R.hom[2]); punto(M[1], [_p.x, _p.y, _p.z], _v); doblez(M[b], M[b + 1], _v.x, _v.y, _v.z, _w.x, _w.y, _w.z, R.bra[0], R.bra[1], s * 0.75, -0.6, -0.5, -1);
    giro(M[b + 2], -p[w + 1] * g, p[w] * g, p[w + 2] * g, _w.x, _w.y, _w.z); const e = p[w + 3], n = 1 / Math.sqrt(e); for (let j = 0; j < 6; j++) M[b + 2][j] *= n; for (let j = 6; j < 9; j++) M[b + 2][j] *= e;
  }
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, f = 26 + i * 5, b = 9 + i * 3; // legs
    punto(M[0], [R.ing[0] * s, R.ing[1], R.ing[2]], _v); const fx = p[f], fy = p[f + 1] + R.tob, fz = p[f + 2], ya = p[f + 4] * g;
    doblez(M[b], M[b + 1], _v.x, _v.y, _v.z, fx, fy, fz, R.pie[0], R.pie[1], s * 0.25 + Math.sin(ya) * 0.6, 0.15, R.rod || 1, R.rod || 1); giro(M[b + 2], p[f + 3] * g, ya, 0, fx, fy, fz);
  }
  for (let i = 0; i < R.telas.length; i++) { const c = R.telas[i], A = M[c.de], D = M[15 + i], a = c.a; // cloth, hair, chains: they hang, trail in the wind and never stop moving
    punto(A, c.en, _v); let x = A[0] * c.cae[0] + A[3] * c.cae[1] + A[6] * c.cae[2] + p[36] * c.v + Math.sin(t * c.f + c.r) * a, y = A[1] * c.cae[0] + A[4] * c.cae[1] + A[7] * c.cae[2] + p[37] * c.v - c.g, z = A[2] * c.cae[0] + A[5] * c.cae[1] + A[8] * c.cae[2] + p[38] * c.v + Math.cos(t * c.f * 0.8 + c.r) * a * 0.8;
    const l = Math.hypot(x, y, z) || 1; hueso(D, _v.x, _v.y, _v.z, x / l, y / l, z / l, A[6], A[7], A[8], 1); }
}
// c: { de: parent, en: where on it, cae: which way it leans off the body, g: weight, v: how much wind takes it, a f r: sway, its pace, its start }
const tela = (nom, de, en, cae, o = {}) => ({ nom, de, en, cae, g: 1, v: 1, a: 0.12, f: 2.6, r: 0, ...o });

class Herd { // every body of one kind, drawn limb by limb in a handful of calls
  constructor(R, cap) {
    this.R = R; this.cap = cap; this.n = 0; this.group = new THREE.Group(); const inst = () => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; };
    this.cuerpo = inst(); this.raiz = inst(); const nom = [...HUESOS, ...R.telas.map(c => c.nom)]; for (const c of R.telas) c.de = nom.indexOf(c.de);
    R.M = nom.map(() => new Float32Array(12)); this.tri = 0;
    this.limbs = nom.map((k, i) => {
      const z = R.piezas[k] || (k.endsWith('I') && k !== 'arI' && HUESOS.includes(k) ? R.piezas[k.slice(0, -1) + 'D'].map(p => ({ ...p, t: espejo(p.t) })) : null); if (!z) return null; // the left limb mirrors the right one
      const g = recorta(z.map(p => ({ ...p, n: p.n || LINEA[i] || 10 }))); g.setAttribute('cuerpo', this.cuerpo); g.setAttribute('raiz', this.raiz); this.tri += g.attributes.position.count / 3;
      const m = instanced(g, figMat, cap, true); for (let j = 0; j < cap; j++) m.instanceMatrix.array[j * 16 + 15] = 1; this.group.add(m); return m;
    });
    scene3.add(this.group);
  }
  begin() { this.n = 0; }
  add(o) { // o: x y z yaw, pitch roll, lean leanA, s [sx sy sz], filo, golpe, tono, clara, luz, oculta
    if (this.n >= this.cap) return; const i = this.n++, R = this.R, s = o.s;
    giro(_A, o.pitch, o.yaw, o.roll, o.x, o.y, o.z); for (let j = 0; j < 3; j++) { _A[j] *= s * o.sx; _A[3 + j] *= s * o.sy; _A[6 + j] *= s * o.sz; }
    if (o.lean) { const c = Math.cos(o.lean), n = Math.sin(o.lean), ax = Math.cos(o.leanA), az = -Math.sin(o.leanA); // tipped over towards leanA by a blow
      for (let j = 0; j < 9; j += 3) { const x = _A[j], y = _A[j + 1], z = _A[j + 2], d = (ax * x + az * z) * (1 - c); _A[j] = x * c - az * y * n + ax * d; _A[j + 1] = y * c + (az * x - ax * z) * n; _A[j + 2] = z * c + ax * y * n + az * d; } }
    for (let j = 0; j < this.limbs.length; j++) { const m = this.limbs[j]; if (!m) continue; const a = m.instanceMatrix.array, k = i * 16; por(_B, _A, o.oculta && o.oculta(j) ? OTRO : R.M[j]);
      a[k] = _B[0]; a[k + 1] = _B[1]; a[k + 2] = _B[2]; a[k + 4] = _B[3]; a[k + 5] = _B[4]; a[k + 6] = _B[5]; a[k + 8] = _B[6]; a[k + 9] = _B[7]; a[k + 10] = _B[8]; a[k + 12] = _B[9]; a[k + 13] = _B[10]; a[k + 14] = _B[11]; }
    const c = this.cuerpo.array, r = this.raiz.array, k = i * 4; c[k] = o.filo + 128 * (o.num & 15); c[k + 1] = o.golpe; c[k + 2] = o.tono; c[k + 3] = o.clara; r[k] = o.x; r[k + 1] = 0; r[k + 2] = o.z; r[k + 3] = o.luz;
  }
  end() {
    this.group.visible = this.n > 0; if (!this.n) return; const sube = (a, k) => { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * k); a.needsUpdate = true; };
    sube(this.cuerpo, 4); sube(this.raiz, 4); for (const m of this.limbs) if (m) { m.count = this.n; sube(m.instanceMatrix, 16); }
  }
}

// ---- The bodies ---------------------------------------------------------------------------------
const X90 = [90, 0, 0], Y90 = [0, -90, 0]; // a tube laid along z; a sheet stood on edge along z
const punta = (n, r, l) => tubo(n, [[0, r], [-l, 0.001]]); // a thorn
const flecos = (n, r, l, y = 0, w = 0.07, ab = 1.1) => Array.from({ length: n }, (_, i) => { const a = (i + 0.3) / n * TAU, k = l * (0.55 + (i * 7 % 5) / 9); return tubo(3, [[y, w], [y - k, 0.004, 0.004, Math.sin(a) * r * (ab - 1), Math.cos(a) * r * (ab - 1)]]).map((v, j) => v + (j % 3 === 0 ? Math.sin(a) * r : j % 3 === 2 ? Math.cos(a) * r : 0)); }).flat(); // a torn hem
const ala = (r, g, f = () => 0) => { // a brim: one radius per side, so it can be bitten and torn
  const n = r.length, o = [], P = r.map((R, i) => { const a = i / n * TAU, x = Math.sin(a) * R, z = Math.cos(a) * R; return [x, f(x, z), z]; }), D = p => [p[0], p[1] - g, p[2]], C = [0, f(0, 0), 0];
  for (let i = 0; i < n; i++) { const A = P[i], B = P[(i + 1) % n]; o.push(...C, ...A, ...B, ...D(C), ...D(B), ...D(A), ...D(A), ...D(B), ...B, ...D(A), ...B, ...A); } return o;
};
const izq = z => z.map(p => ({ ...p, t: espejo(p.t) }));
const brazalete = (r, y) => q('c4', tubo(6, [[y, r], [y - 0.15, r * 0.96]]), 14); // the platoon's mark: each wears the colour of his flare
const bota = (c, l = 0.3, h = 0.22, w = 0.22) => q(c, mueve(placa([[-0.15, -0.12], [l, -0.12], [l + 0.05, -0.03], [l * 0.7, 0.05], [0.1, h - 0.12], [-0.13, h - 0.12]], w), [0, 0, 0], Y90));
const CAMO = ['y4', 'y3', 'm2', 'y4', 'o3', 'm1', 'y3'];
const RIG = {};
{ // The sergeant: a wedge of shoulders on a narrow waist, a torn hat, and a machete as long as he is
  const brD = [q('p2', tubo(6, [[0.1, 0.15], [0.02, 0.21], [-0.18, 0.215], [-0.42, 0.15]])), q('o3', tubo(6, [[0.17, 0.09], [0.1, 0.23], [-0.05, 0.27]]), 13), q('o2', flecos(7, 0.24, 0.2, -0.03, 0.075), 13)];
  RIG.sword = { talla: 1.12, cad: 1.0, tor: [0, 0.1, 0], cab: [0, 1.04, 0.05], hom: [0.62, 0.84, 0], bra: [0.42, 0.48], ing: [0.16, -0.05, 0], pie: [0.5, 0.47], tob: 0.12, piezas: {
    cad: [q(CAMO, tubo(6, [[-0.22, 0.2, 0.17], [0.1, 0.27, 0.2]])), q('c3', tubo(6, [[0.0, 0.3, 0.235], [0.2, 0.33, 0.25]]), 11), q('c4', tubo(5, [[-0.02, 0.05, 0.05], [0.09, 0.11, 0.09], [0.2, 0.05, 0.05]].map(r => [r[0], r[1], r[2], -0.26, 0.14])), 12)],
    tor: [q('o3', tubo(6, [[0, 0.28, 0.21], [0.28, 0.37, 0.27], [0.6, 0.66, 0.37, 0, 0.03], [0.84, 0.76, 0.34], [0.97, 0.5, 0.27, 0, -0.03], [1.05, 0.22, 0.19]])),
      q('p2', tubo(6, [[0, 0.09, 0.2, 0, 0.045], [0.28, 0.14, 0.25, 0, 0.055], [0.6, 0.25, 0.37, 0, 0.07], [0.84, 0.2, 0.33, 0, 0.055], [1.0, 0.13, 0.24, 0, 0.03]]), 12),
      q('k0', mueve(placa([[-0.24, 0.03], [0, -0.03], [0.24, 0.03], [0, -0.06]], 0.02), [0, 0.56, 0.45], [6, 0, 0]), 12), q('k0', mueve(placa([[-0.015, 0.2], [0.015, 0.2], [0.01, -0.2], [-0.01, -0.2]], 0.02), [0, 0.32, 0.37], [22, 0, 0]), 12),
      q('y4', mueve(placa([[0, 0], [0.34, 0.1], [0.3, -0.14], [0.08, -0.3]], 0.05), [0.12, 1.0, 0.33], [18, 12, 0]), 13), q('y4', mueve(placa([[0, 0], [-0.34, 0.1], [-0.3, -0.14], [-0.08, -0.3]], 0.05), [-0.12, 1.0, 0.33], [18, -12, 0]), 13),
      q('g4', mueve(placa([[-0.05, 0], [0.05, 0], [0.05, -0.15], [-0.05, -0.15]], 0.03), [-0.05, 0.62, 0.46], [0, 0, 8], [1.2, 1.2, 1]), 14), q('g3', mueve(placa([[-0.05, 0], [0.05, 0], [0.05, -0.15], [-0.05, -0.15]], 0.03), [0.07, 0.6, 0.47], [0, 0, -10], [1.2, 1.2, 1]), 13)],
    cab: [q('p2', tubo(6, [[-0.12, 0.16], [0.1, 0.13]])), q('p2', tubo(6, [[-0.02, 0.1, 0.09, 0, 0.09], [0.08, 0.18, 0.19, 0, 0.04], [0.26, 0.19, 0.2, 0, 0.01], [0.4, 0.14, 0.15]])), q('p3', tubo(4, [[0.12, 0.05, 0.06, 0, 0.25], [0.26, 0.03, 0.03, 0, 0.21]]), 13),
      q('k0', mueve(placa([[-0.19, -0.07], [-0.13, 0.05], [0, 0.07], [0.13, 0.05], [0.19, -0.07], [0, 0]], 0.1), [0, 0.09, 0.23]), 14), q('k0', mueve(placa([[-0.17, 0.02], [-0.02, -0.03], [0.02, -0.03], [0.17, 0.02], [0.15, 0.1], [-0.15, 0.1]], 0.05), [0, 0.2, 0.215]), 14),
      q('h4', mueve(placa([[-0.04, 0], [0.04, 0.01], [0.035, 0.045], [-0.035, 0.04]], 0.03), [-0.085, 0.215, 0.245]), 14, 1), q('h4', mueve(placa([[-0.04, 0.01], [0.04, 0], [0.035, 0.04], [-0.035, 0.045]], 0.03), [0.085, 0.215, 0.245]), 14, 1),
      ...[q('y4', ala([0.42, 0.4, 0.66, 0.78, 0.74, 0.84, 0.8, 0.66, 0.84, 0.86, 0.72, 0.86, 0.82, 0.78, 0.58, 0.5], 0.05, (x, z) => -0.34 * x * x + (z > 0 ? 0.12 * z : -0.16 * z * z)), 12), q('y3', tubo(7, [[-0.02, 0.24, 0.26], [0.2, 0.21, 0.22], [0.32, 0.1, 0.15, 0.03, -0.03]]), 11), q(['m2', 'o3', 'm1', 'y4'], tubo(7, [[-0.02, 0.255, 0.275], [0.1, 0.238, 0.256]]), 10),
        q('y3', [[0.3, 0.5, 20], [-0.52, 0.3, -60], [0.14, 0.44, 5], [-0.6, -0.5, -130]].flatMap(([x, z, a], i) => mueve(punta(3, 0.035, 0.3), [x, 0.02, z], [-80 - i * 6, a, 0])), 12)].map(p => ({ ...p, t: mueve(p.t, [0, 0.31, -0.02], [-13, 0, 9]) }))],
    brD, brI: [...izq(brD), brazalete(0.235, -0.16)],
    anD: [q('p2', tubo(6, [[0.04, 0.15], [-0.15, 0.225], [-0.32, 0.18], [-0.42, 0.14]])), q('h3', tubo(6, [[-0.31, 0.19], [-0.42, 0.16]]), 13), q('p2', tubo(6, [[-0.38, 0.14, 0.13], [-0.48, 0.2, 0.17], [-0.6, 0.17, 0.15]]))],
    arD: [q('g4', mueve(placa([[0.08, 0.07], [0.9, 0.1], [1.3, 0.17], [1.58, 0.36], [1.74, 0.3, 0.3], [1.76, 0.06, 0], [1.56, -0.2, 0], [1.2, -0.32, 0], [0.75, -0.25, 0], [0.35, -0.11, 0], [0.08, -0.07]], 0.07), [0, 0, 0], Y90)), q('g2', mueve(placa([[0.08, 0.085], [0.9, 0.115], [1.3, 0.185], [1.58, 0.375], [1.5, 0.25], [1.25, 0.1], [0.9, 0.03], [0.08, 0]], 0.09), [0, 0, 0], Y90)),
      q('m1', mueve(tubo(5, [[-0.24, 0.075], [-0.16, 0.055], [0.1, 0.055]]), [0, 0, 0], X90), 13), q('c3', mueve(tubo(5, [[-0.3, 0.05], [-0.22, 0.085]]), [0, 0, 0], X90), 13)],
    arI: [q('g2', mueve(tubo(6, [[0, 0.075], [0.78, 0.07]]), [-0.075, 0.07, 0], X90)), q('g2', mueve(tubo(6, [[0, 0.075], [0.78, 0.07]]), [0.075, 0.07, 0], X90), 10), q('h4', mueve(tubo(6, [[0.7, 0.085], [0.8, 0.085]]), [-0.075, 0.07, 0], X90)), q('h4', mueve(tubo(6, [[0.7, 0.085], [0.8, 0.085]]), [0.075, 0.07, 0], X90), 10),
      q('m2', mueve(tubo(4, [[0.12, 0.12, 0.05], [0.5, 0.1, 0.05]]), [0, -0.02, 0], X90)), q('m2', mueve(placa([[0.12, 0.12], [0.1, -0.02], [-0.1, -0.1], [-0.4, -0.24], [-0.44, -0.04], [-0.12, 0.13]], 0.12), [0, 0, 0], Y90))],
    muD: [q(CAMO, tubo(6, [[0.08, 0.2, 0.2], [-0.12, 0.2, 0.21], [-0.32, 0.17, 0.18], [-0.5, 0.14, 0.15]]))],
    esD: [q(CAMO, tubo(6, [[0.05, 0.145], [-0.12, 0.17], [-0.23, 0.16]])), q('k1', tubo(6, [[-0.19, 0.135], [-0.46, 0.12]]), 13)],
    pieD: [{ ...bota('k1', 0.32, 0.22, 0.24), n: 13 }, q('h2', mueve(placa([[-0.17, -0.12], [0.36, -0.12], [0.36, -0.07], [-0.17, -0.07]], 0.27), [0, 0, 0], Y90), 13)],
    fa1: [q('c3', placa([[-0.11, 0.03], [0.11, 0.03], [0.16, -0.5], [-0.15, -0.52]], 0.04))], fa2: [q('c3', placa([[-0.15, 0.03], [0.16, 0.03], [0.2, -0.42], [0.07, -0.3], [-0.03, -0.56], [-0.19, -0.36]], 0.04))],
    fb1: [q('c4', placa([[-0.08, 0.02], [0.08, 0.02], [0.11, -0.4], [-0.02, -0.52], [-0.12, -0.36]], 0.04), 12)],
    bot: [q('m1', tubo(3, [[0.04, 0.02], [-0.14, 0.02]])), q('v3', tubo(6, [[-0.1, 0.045], [-0.22, 0.05], [-0.31, 0.12], [-0.62, 0.125], [-0.65, 0.1]]), 14), q('h4', tubo(6, [[-0.38, 0.13], [-0.52, 0.132]]), 14)],
  }, telas: [tela('fa1', 'cad', [-0.24, 0.08, -0.12], [-0.25, 0, -0.55], { r: 0 }), tela('fa2', 'fa1', [0, -0.5, 0], [0, -0.7, 0], { r: -1.2, a: 0.2 }), tela('fb1', 'cad', [-0.26, 0.06, 0.18], [-0.2, 0, 0.3], { r: 2 }), tela('bot', 'cad', [0.32, 0.02, 0.04], [0.35, 0, 0], { v: 0.25, a: 0.06, r: 1 })] };
}
{ // The cane cutter: a hump on legs, arms too long, and the cane growing through him
  const cana = (x, z, h, rx, rz) => [q('d4', mueve(tubo(3, [[0, 0.06], [h * 0.55, 0.05], [h * 0.57, 0.07], [h, 0.045]]), [x, 0.5, z], [rx, 0, rz]), 10)];
  const hoja = (x, y, z, a, b, l) => q('d3', mueve(placa([[-0.08, 0], [0.08, 0], [0.02, l]], 0.02), [x, y, z], [b, a, 0]), 10);
  RIG.z = { talla: 1, cad: 0.8, tor: [0, 0.05, 0], cab: [0, 0.72, 0.16], hom: [0.4, 0.62, 0], bra: [0.46, 0.5], ing: [0.14, -0.06, 0], pie: [0.4, 0.36], tob: 0.09, telas: [], piezas: {
    cad: [q('c2', tubo(5, [[-0.18, 0.18, 0.15], [0.1, 0.21, 0.17]]))],
    tor: [q('c3', tubo(6, [[0, 0.21, 0.17], [0.26, 0.34, 0.28, 0, -0.05], [0.56, 0.46, 0.4, 0, -0.14], [0.8, 0.24, 0.22, 0, -0.08]])), q('d4', tubo(4, [[0.08, 0.13, 0.17, 0, 0.06], [0.56, 0.17, 0.2, 0, 0.1]]), 11),
      ...[0.18, 0.31, 0.44].map(y => q('k0', mueve(placa([[-0.15, 0.03], [0, -0.03], [0.15, 0.03], [0, 0.015]], 0.03), [0, y, 0.25 + y * 0.08], [6, 0, 0]), 11)), q('c2', flecos(5, 0.21, 0.2, 0.02, 0.09), 12),
      ...cana(-0.2, -0.24, 0.8, -34, 34), ...cana(0.05, -0.3, 0.95, -48, -6), ...cana(0.26, -0.2, 0.7, -28, -40), hoja(0.06, 1.0, -0.86, 200, 60, 0.5), hoja(-0.6, 1.0, -0.6, 60, 70, 0.45), hoja(0.62, 0.95, -0.48, -70, 65, 0.4)],
    cab: [q('d4', tubo(5, [[-0.02, 0.1, 0.1, 0, 0.09], [0.1, 0.2, 0.2, 0, 0.02], [0.32, 0.2, 0.2], [0.46, 0.09, 0.11, 0.02, -0.02]])), q('d4', tubo(4, [[-0.18, 0.07, 0.06, 0.03, 0.14], [0.0, 0.12, 0.09, 0.01, 0.11]]), 13),
      q('k0', mueve(placa([[-0.2, 0], [0.2, 0.02], [0.2, 0.15], [-0.2, 0.13]], 0.05), [0, 0.12, 0.19]), 14), ...[-0.095, 0.1].map(x => q('r3', mueve(placa([[-0.055, 0], [0.055, 0.01], [0.045, 0.1], [-0.045, 0.09]], 0.05), [x, 0.135, 0.215]), 0, 2))],
    brD: [q('c3', tubo(4, [[0.1, 0.1], [0, 0.16], [-0.26, 0.13]])), q('d4', tubo(4, [[-0.16, 0.09], [-0.46, 0.075]]))],
    anD: [q('d4', tubo(4, [[0.04, 0.085], [-0.28, 0.12], [-0.46, 0.1]])), ...[-0.08, 0, 0.08].map((x, i) => q('h4', mueve(punta(3, 0.05, 0.26), [x, -0.44, 0], [i * 8 - 14, 0, x * 170])))],
    muD: [q('c2', tubo(4, [[0.05, 0.13], [-0.4, 0.11]]))], esD: [q('c2', tubo(4, [[0.03, 0.11], [-0.16, 0.13]])), q('d3', tubo(4, [[-0.1, 0.075], [-0.36, 0.06]]))], pieD: [q('d3', mueve(tubo(4, [[-0.1, 0.07, 0.05], [0.2, 0.1, 0.04]]), [0, -0.04, 0], X90))],
  } };
}

// ---- The poses: strong keys and quick changes between them ----------------------------------------
const POSES = {};
{ const G = pose(null, { cad: [0, -0.1, 0, 6, -22, 0], tor: [10, -16, 0], cab: [-6, 4, 4], maD: [-104, 0.92, 1.12], arD: [-150, -8, 60, 1], maI: [24, 0.78, 1.3], arI: [6, 4, 0, 1], piD: [-0.36, 0, -0.3, 0, -38], piI: [0.32, 0, 0.3, 0, 12] });
  POSES.sword = { G, idle: [[0, G], [0.5, pose(G, { cad: [0, -0.07, 0, 5, -22, 0], tor: [7, -15, 1], maD: [-104, 0.93, 1.17], maI: [24, 0.78, 1.34] })], [1, G]] };
}
{ const G = pose(null, { cad: [0, -0.05, 0, 8, 0, 0], tor: [34, 0, 4], cab: [6, 0, 14], maD: [-14, 0.98, 1.08], maI: [38, 0.5, 0.42], piD: [-0.2, 0, -0.1, 0, -16], piI: [0.2, 0, 0.12, 0, 14] });
  const alza = pose(G, { cad: [0, 0, -0.12, -6, 0, 0], tor: [-8, 0, 0], cab: [-22, 0, 0], maD: [-34, 0.42, 2.15], maI: [34, 0.42, 2.05], piD: [-0.22, 0, -0.22, 10, -16], piI: [0.22, 0, 0.18, 0, 14], esc: [0.95, 1.08, 0.95] });
  const golpe = pose(G, { cad: [0, -0.2, 0.2, 16, 0, 0], tor: [52, 0, 0], cab: [-14, 0, 0], maD: [-10, 1.05, 0.5], maI: [10, 1.1, 0.45], piD: [-0.22, 0, -0.35, 30, -16], piI: [0.22, 0, 0.35, 0, 14], esc: [1.06, 0.92, 1.06] });
  const cae = pose(G, { tor: [-20, 0, 0], cab: [-30, 0, 20], maD: [-60, 0.9, 1.7], maI: [60, 0.9, 1.6], piD: [-0.25, 0.2, 0.3, -30, -20], piI: [0.25, 0.1, 0.1, -20, 20] });
  const muerto = pose(cae, { tor: [-6, 0, 0], maD: [-75, 0.95, 1.5], maI: [80, 0.8, 1.9], piD: [-0.3, 0, -0.05, -40, -30], piI: [0.26, 0.05, 0.05, -40, 30] });
  const sale = pose(G, { tor: [0, 0, 0], cab: [-30, 0, 0], maD: [-30, 0.4, 2.2], maI: [30, 0.5, 2.0] });
  POSES.z = { G, alza, golpe, cae, muerto, sale, idle: [[0, G], [0.5, pose(G, { tor: [38, 0, -3], maD: [-14, 1.0, 1.02], maI: [38, 0.5, 0.36] })], [1, G]], wind: [[0, G], [1, alza]], rest: [[0, golpe], [1, G]], dead: [[0, cae], [1, muerto]] };
}

// ---- Drawing: the hero, the horde, and any figure anybody asks for --------------------------------
const FOE_CAP = 340;
const herds = {}; for (const k in RIG) herds[k] = new Herd(RIG[k], k === 'z' ? FOE_CAP : 16);
const suave = k => k * k * (3 - 2 * k), _P = new Float32Array(NP);
function entre(keys, k, o = _P) { // the pose at k: each key says when, what, and how the change is paced
  let i = 1; while (i < keys.length - 1 && k > keys[i][0]) i++; const [a, A] = keys[i - 1], [b, B, e] = keys[i], u = clamp((k - a) / Math.max(1e-4, b - a), 0, 1), v = e ? e(u) : suave(u);
  for (let j = 0; j < NP; j++) o[j] = A[j] + (B[j] - A[j]) * v; return o;
}
function mezcla(A, B, v, o = _P) { for (let j = 0; j < NP; j++) o[j] = A[j] + (B[j] - A[j]) * v; return o; }
function anda(p, ph, S, alza, ancho) { // feet that plant, push off and swing
  for (let i = 0; i < 2; i++) { const a = ph + i * Math.PI, c = Math.cos(a), s = Math.sin(a), f = 26 + i * 5; p[f] = (i ? 1 : -1) * ancho; p[f + 1] = Math.max(0, -s) * alza; p[f + 2] = c * S; p[f + 3] = s < 0 ? -s * (c < 0 ? 58 : 20) - Math.max(0, c) * 16 : Math.max(0, -c) * 26; }
}
const TONO_HEROE = { sword: 0.126, archer: 0.38, heavy: 0.755, mage: 0.58, mechi: 0.105, guali: 0.21 };
const tonoDe = hex => { const c = hex3(hex), a = Math.max(c.x, c.y, c.z), d = a - Math.min(c.x, c.y, c.z) || 1; return ((a === c.x ? (c.y - c.z) / d : a === c.y ? 2 + (c.z - c.x) / d : 4 + (c.x - c.y) / d) / 6 + 1) % 1; };
const TONO_FOE = [...CUADRILLAS.map(c => tonoDe(c.hex)), tonoDe('#2fe0d0'), tonoDe('#ff1a1a')];
const nadie = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, lean: 0, leanA: 0, s: 1, sx: 1, sy: 1, sz: 1, filo: 6, num: 0, golpe: 0, tono: 0, clara: 0.5, luz: 1, oculta: null }, _o = {};
let numero = 0; // bodies next to each other never share a number, so there is always a line between them
function figura(id, x, z, yaw, s = 1, anim = 'idle', k = 0) {
  const R = RIG[id], P = POSES[id], p = entre(P[anim] || P.idle, k); posar(R, p, fxs.time); const foe = ['z', 'c', 'b'].indexOf(id);
  herds[id].add(Object.assign(_o, nadie, { x, z, y: p[43], yaw: yaw + p[42] * GR, s: s * R.talla, sx: p[39], sy: p[40], sz: p[41], num: 1 + numero++ % 15, filo: foe < 0 ? 6 : [1, 4, 5][foe], tono: foe < 0 ? TONO_HEROE[id] : TONO_FOE[[0, 3, 4][foe]] }));
}
const posadas = [];
function drawFigure(id, x, z, yaw, s = 1, anim = 'idle', k = 0) { posadas.push([id, x, z, yaw, s, anim, k]); }
function drawHero(x, z) { numero = 0; figura('sword', x, z, me.yaw); }
const POSE_FOE = {
  z(f, p) { // each one shuffles in his own way: which arm reaches, how far he is bent
    const P = POSES.z, u = f.id * 0.618 % 1, zurdo = f.id % 2;
    if (f.dead) mezcla(P.cae, P.muerto, Math.min(1, f.dead * 4), p); else if (f.rise > 0) mezcla(P.sale, P.G, 0, p);
    else if (f.st === 'wind') mezcla(P.G, P.alza, suave(clamp(1.35 - f.t / 0.25, 0, 1)), p); else if (f.st === 'rest') mezcla(P.G, P.golpe, clamp(f.t / 0.3, 0, 1), p); else p.set(P.G);
    if (f.st === 'walk' && !f.dead && !(f.rise > 0)) { const s = Math.sin(f.walk), c = Math.cos(f.walk); anda(p, f.walk, 0.34, 0.16, 0.17); p[1] += Math.abs(c) * 0.05 - 0.03; p[4] = s * 8; p[5] = s * 5; p[7] = -s * 10; p[6] += u * 14 - 7; p[8] += c * 6; p[11] += s * 9; p[13] += s * 0.08; p[14] += u * 0.24 - 0.1 + c * 0.05; p[17] += s * 0.06; }
    if (zurdo && f.st === 'walk') { for (let i = 0; i < 3; i++) { const a = p[12 + i]; p[12 + i] = p[15 + i]; p[15 + i] = a; } p[12] *= -1; p[15] *= -1; }
  },
};
function drawFoe(f, x, z) {
  const R = RIG[f.k], K = KIND[f.k], p = _P; if (!R) return; POSE_FOE[f.k](f, p); posar(R, p, fxs.time + f.id * 1.7);
  const u = f.id * 0.618 % 1, w = f.id * 0.382 % 1, i = f.k === 'z' ? (f.cuad || 0) % 3 : f.k === 'c' ? 3 : 4, sq = f.sq || 0, s = K.size * R.talla * (f.k === 'z' ? 0.93 + u * 0.16 : 1);
  let y = f.y - Math.max(0, f.rise) * 1.7 * s + p[43], pitch = 0, roll = 0, yaw = f.yaw;
  if (f.dead) { const k = Math.min(1, f.dead * 3.4); if (f.k === 'b') roll = 1.45 * k; else pitch = -1.5 * k; y += 0.18 * k - Math.max(0, f.dead - 1) * 1.7; yaw += (f.spin || 0) * Math.min(f.dead, 0.3); }
  herds[f.k].add(Object.assign(_o, nadie, { x, y, z, yaw, pitch, roll, lean: (f.lean || 0) * 0.8, leanA: f.leanA || 0, s, sx: p[39] * (1 + sq * 0.25), sy: p[40] * (1 - sq * 0.35), sz: p[41] * (1 + sq * 0.25), num: 1 + numero++ % 15, filo: i + 1, tono: TONO_FOE[i] + (f.k === 'z' ? (w - 0.5) * 0.022 : 0), clara: f.k === 'z' ? 0.25 + u * 0.5 : 0.5, golpe: f.flash > 0 ? 1 : 0, luz: f.dead ? 0 : 1 }));
}
