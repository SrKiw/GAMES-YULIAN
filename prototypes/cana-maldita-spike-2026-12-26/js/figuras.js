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
const PINTURA = { c: [-1, 1], d: [-1, 0.34], h: [0.11, 0.14], k: [0.7, 0.42], g: [0.6, 0.2], p: [0.075, 0.56], m: [0.085, 0.72], o: [0.121, 1], v: [0.4, 1], w: [0.19, 0.46], y: [0.128, 0.62], r: [0.985, 1], a: [0.56, 1], u: [0.79, 1], s: [0.095, 1], e: [0.112, 0.74], l: [0.71, 0.44], b: [0.072, 0.7], n: [0.66, 0.3], j: [-1, 0.84], z: [0.1, 0.06], x: [0.845, 0.94], i: [0.25, 1] };
const q = (c, t, n = 0, m = 0) => ({ c, t, n, m }); // a piece: paint, triangles, line number, 0 shaded 1 flat 2 light 3 long cloth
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
const VISTA = 27 * GR, VISTA_HEROE = 11 * GR; // the heroes lower still: they have to stand as they do in their prints
const figU = { uSol: { value: new V3(0, 0.5, 0).addScaledVector(CR, -0.8).addScaledVector(AWAY, -0.36).normalize() }, uGolpe: { value: new THREE.Vector4() }, uFuego: { value: new THREE.Vector4() },
  uAlza: { value: new THREE.Vector4(Math.cos(VISTA) - Math.cos(ELEV), Math.sin(VISTA) - Math.sin(ELEV), Math.cos(VISTA_HEROE) - Math.cos(ELEV), Math.sin(VISTA_HEROE) - Math.sin(ELEV)) }, uU: { value: CU }, uA: { value: AWAY } };
const FIG_VS = `attribute vec4 tinta, cuerpo, raiz; flat varying vec4 vT, vC; flat varying float vL; varying vec3 vN, vP; uniform vec4 uAlza; uniform vec3 uU, uA;
  void main(){
    mat3 M = mat3(instanceMatrix); vec4 w = instanceMatrix * vec4(position, 1.); vT = tinta; vC = cuerpo; vL = raiz.w; vP = w.xyz;
    vN = M * (normal / max(vec3(dot(M[0], M[0]), dot(M[1], M[1]), dot(M[2], M[2])), 1e-6));
    vec2 z = raiz.y > .5 ? uAlza.zw : uAlza.xy; w.xyz += uU * (w.y * z.x + dot(w.xyz - raiz.xyz, uA) * z.y);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FIG_FS = `flat varying vec4 vT, vC; flat varying float vL; varying vec3 vN, vP; uniform vec3 uSol; uniform vec4 uGolpe, uFuego;
  ${TONOS_GLSL}
  float luz(vec4 l, vec3 n){ vec3 v = l.xyz - vP; return l.w * max(dot(n, normalize(v)), 0.) / (1. + dot(v, v) * .3); }
  void main(){ // cuerpo: edge + 128 * body, flash, hue, shade of this one
    float modo = floor(vT.w / 16.), parte = vT.w - modo * 16., k = vT.z, h = vT.x < 0. ? vC.z : vT.x, s = vT.y; vec3 n = normalize(vN);
    if (modo == 2. && vL > .5) { gl_FragColor = vec4(tono(h, s, int(k)) * mix(1.4, 4., step(2.5, k)), -1. - vC.x - 120.); return; }
    if (modo == 2.) { k = 0.; parte = 0.; }
    if (modo < .5) { float d = dot(n, uSol); if (d < .4) k -= 1.; if (d < .16) k = 0.; } // half of every body falls to black, as cut with a knife
    if (modo > 2.5) { vec2 c = floor(gl_FragCoord.xy); float b = fract(dot(mod(c, 2.), vec2(.5, .75)) + dot(mod(floor(c * .5), 2.), vec2(.125, .1875))); // long cloth, as in the prints: whole at the shoulders, eaten by the dark towards the hem
      k = clamp(floor(k * clamp((vP.y - .1) / 1.5, 0., 1.) - (dot(n, uSol) < .1 ? .6 : 0.) + b), 0., k); }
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
const CAMPO_POSE = { cad: 0, tor: 6, cab: 9, maD: 12, maI: 15, arD: 18, arI: 22, piD: 26, piI: 31, aire: 36, esc: 39, gir: 42, alt: 43, otra: 44, apo: 45 }, NP = 46;
// cad x y z pitch yaw roll · tor, cab pitch yaw roll · maD, maI hands · arD, arI yaw rise roll stretch · piD, piI x y z pitch yaw
// aire wind on the cloths · esc squash · gir turn of the whole body · alt height · otra 1: the left hand holds the drink · apo 1: the left hand holds the right one's weapon
const pose = (base, o) => { const p = base ? Float32Array.from(base) : new Float32Array(NP); if (!base) { p[21] = p[25] = p[39] = p[40] = p[41] = 1; } for (const k in o) [].concat(o[k]).forEach((v, i) => { p[CAMPO_POSE[k] + i] = v; }); return p; };
const _A = new Float32Array(12), _v = new V3(), _w = new V3(), OTRO = new Float32Array(12);
function posar(R, p, t) { // from pose p at time t to one matrix per limb, in the body's own space
  const M = R.M, g = GR, x0 = p[0], y0 = p[1] * (R.sube ? 1.35 : 1), z0 = p[2]; // long legs bend more for the same pose
  giro(M[0], p[3] * g, p[4] * g, p[5] * g, x0, R.cad + y0, z0);
  giro(_A, p[6] * g, p[7] * g, p[8] * g, R.tor[0], R.tor[1], R.tor[2]); por(M[1], M[0], _A);
  punto(M[1], R.cab, _v); giro(M[2], p[9] * g, p[10] * g, p[11] * g, _v.x, _v.y, _v.z);
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, h = 12 + i * 3, w = 18 + i * 4, a = p[h] * g, b = 3 + i * 3; // arms: right, left
    _w.set(x0 + Math.sin(a) * p[h + 1], y0 + p[h + 2] + (R.sube || 0) * clamp(p[h + 2] / 1.2, 0, 1), z0 + Math.cos(a) * p[h + 1]); if (i && p[45] > 0) _w.lerp(punto(M[5], R.agarre, _v), p[45]);
    punto(M[1], i ? R.hom : R.homD, _v); doblez(M[b], M[b + 1], _v.x, _v.y, _v.z, _w.x, _w.y, _w.z, R.bra[0], R.bra[1], s * 0.75, -0.6, -0.5, -1);
    if (!R.armas) continue; giro(M[b + 2], -p[w + 1] * g, p[w] * g, p[w + 2] * g, _w.x, _w.y, _w.z); const e = p[w + 3], n = 1 / Math.sqrt(e); for (let j = 0; j < 6; j++) M[b + 2][j] *= n; for (let j = 6; j < 9; j++) M[b + 2][j] *= e;
  }
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, f = 26 + i * 5, b = 9 + i * 3; // legs
    punto(M[0], i ? R.ing : R.ingD, _v); const fx = p[f], fy = p[f + 1] + R.tob, fz = p[f + 2], ya = p[f + 4] * g;
    doblez(M[b], M[b + 1], _v.x, _v.y, _v.z, fx, fy, fz, R.pie[0], R.pie[1], s * 0.25 + Math.sin(ya) * 0.6, 0.15, R.rod || 1, R.rod || 1); giro(M[b + 2], p[f + 3] * g, ya, 0, fx, fy, fz);
  }
  for (let i = 0; i < R.telas.length; i++) { const c = R.telas[i], A = M[c.de], D = M[15 + i], a = c.a; if (c.fija) { D.set(A); continue; } // cloth, hair, chains: they hang, trail in the wind and never stop moving
    punto(A, c.en, _v); let x = A[0] * c.cae[0] + A[3] * c.cae[1] + A[6] * c.cae[2] + p[36] * c.v + Math.sin(t * c.f + c.r) * a, y = A[1] * c.cae[0] + A[4] * c.cae[1] + A[7] * c.cae[2] + p[37] * c.v - c.g, z = A[2] * c.cae[0] + A[5] * c.cae[1] + A[8] * c.cae[2] + p[38] * c.v + Math.cos(t * c.f * 0.8 + c.r) * a * 0.8;
    const l = Math.hypot(x, y, z) || 1; hueso(D, _v.x, _v.y, _v.z, x / l, y / l, z / l, A[6], A[7], A[8], 1); }
}
// c: { de: parent, en: where on it, cae: which way it leans off the body, g: weight, v: how much wind takes it, a f r: sway, its pace, its start }
const tela = (nom, de, en, cae, o = {}) => ({ nom, de, en, cae, g: 1, v: 1, a: 0.12, f: 2.6, r: 0, ...o });
const vaso = { nom: 'vaso', de: 'arI', fija: true }; // what he drinks or eats: it takes the place of the left weapon

class Herd { // every body of one kind, drawn limb by limb in a handful of calls
  constructor(R, cap) {
    this.R = R; this.cap = cap; this.n = 0; this.group = new THREE.Group(); const inst = () => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; };
    this.cuerpo = inst(); this.raiz = inst(); const nom = [...HUESOS, ...R.telas.map(c => c.nom)]; R.telas = R.telas.map(c => ({ ...c, de: nom.indexOf(c.de) })); R.vaso = nom.indexOf('vaso'); R.suelta = R.vaso < 0 ? -1 : R.telas[R.vaso - 15].de; R.armas = !!R.piezas.arD || !!R.manos; R.homD = [-R.hom[0], R.hom[1], R.hom[2]]; R.ingD = [-R.ing[0], R.ing[1], R.ing[2]];
    R.M = nom.map(() => new Float32Array(12)); this.tri = 0;
    this.limbs = nom.map((k, i) => {
      const z = R.piezas[k] || (k.endsWith('I') && k !== 'arI' && HUESOS.includes(k) ? R.piezas[k.slice(0, -1) + 'D'].map(p => ({ ...p, t: espejo(p.t) })) : null); if (!z) return null; // the left limb mirrors the right one
      const g = recorta(z.map(p => ({ ...p, n: p.n || LINEA[i] || 10 }))); g.setAttribute('cuerpo', this.cuerpo); g.setAttribute('raiz', this.raiz); this.tri += g.attributes.position.count / 3;
      const m = instanced(g, figMat, cap, true); for (let j = 0; j < cap; j++) m.instanceMatrix.array[j * 16 + 15] = 1; this.group.add(m); return m;
    });
    scene3.add(this.group);
  }
  begin() { this.n = 0; }
  add(o) { // o (see cuerpo0): x y z yaw, pitch roll, lean leanA, s [sx sy sz], filo, golpe, tono, clara, luz, otra
    if (this.n >= this.cap) return; const i = this.n++, R = this.R, s = o.s;
    giro(_A, o.pitch, o.yaw, o.roll, o.x, o.y, o.z); for (let j = 0; j < 3; j++) { _A[j] *= s * o.sx; _A[3 + j] *= s * o.sy; _A[6 + j] *= s * o.sz; }
    if (o.lean) { const c = Math.cos(o.lean), n = Math.sin(o.lean), ax = Math.cos(o.leanA), az = -Math.sin(o.leanA); // tipped over towards leanA by a blow
      for (let j = 0; j < 9; j += 3) { const x = _A[j], y = _A[j + 1], z = _A[j + 2], d = (ax * x + az * z) * (1 - c); _A[j] = x * c - az * y * n + ax * d; _A[j + 1] = y * c + (az * x - ax * z) * n; _A[j + 2] = z * c + ax * y * n + az * d; } }
    const A0 = _A[0], A1 = _A[1], A2 = _A[2], A3 = _A[3], A4 = _A[4], A5 = _A[5], A6 = _A[6], A7 = _A[7], A8 = _A[8];
    for (let j = 0; j < this.limbs.length; j++) { const m = this.limbs[j]; if (!m) continue; const a = m.instanceMatrix.array, B = (j === R.suelta && o.otra) || (j === R.vaso && !o.otra) ? OTRO : R.M[j];
      for (let c = 0, k = i * 16; c < 12; c += 3, k += 4) { const x = B[c], y = B[c + 1], z = B[c + 2]; a[k] = A0 * x + A3 * y + A6 * z; a[k + 1] = A1 * x + A4 * y + A7 * z; a[k + 2] = A2 * x + A5 * y + A8 * z; }
      const k = i * 16 + 12; a[k] += _A[9]; a[k + 1] += _A[10]; a[k + 2] += _A[11]; }
    const c = this.cuerpo.array, r = this.raiz.array, k = i * 4; c[k] = o.filo + 128 * (o.num & 15); c[k + 1] = o.golpe; c[k + 2] = o.tono; c[k + 3] = o.clara; r[k] = o.x; r[k + 1] = o.filo > 5 || o.filo === 4 ? 1 : 0; r[k + 2] = o.z; r[k + 3] = o.luz;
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
const curva = (t, r, k = 1) => dobla(t, (x, y, z) => { const a = x / r, R = r + z; return [Math.sin(a) * R * k, y, Math.cos(a) * R]; }); // a sheet wrapped round a body of radius r
const bola = (r, x, y, z, n = 5) => mueve(tubo(n, [[-r, r * 0.4], [0, r], [r, r * 0.4]]), [x, y, z]);
const izq = z => z.map(p => ({ ...p, t: espejo(p.t) }));
const brazalete = (r, y) => q('c4', tubo(6, [[y, r], [y - 0.15, r * 0.96]]), 14); // the platoon's mark: each wears the colour of his flare
const bota = (c, l = 0.3, h = 0.22, w = 0.22) => q(c, mueve(placa([[-0.15, -0.12], [l, -0.12], [l + 0.05, -0.03], [l * 0.7, 0.05], [0.1, h - 0.12], [-0.13, h - 0.12]], w), [0, 0, 0], Y90));
const negro = t => q('k0', t, 0, 1); // the black: one mass, nothing drawn inside it
const llano = (c, t, n = 13) => q(c, t, n, 1), pano = (c, t, n = 12) => q(c, t, n, 3); // one flat colour; long cloth that darkens downwards
const pts = (p, s) => p.map(([x, y]) => [x * s, y]); // the same outline, for the other side
function faldon(a0, a1, r0, r1, l, dientes = 0, rz = 0.62, cols = 10) { // a coat or a cape, cut open from a0 to a1 degrees: the outside and the lining
  const P = (i, y) => { const a = (a0 + (a1 - a0) * i / cols) * GR, h = y ? -l * (1 - (i * 7 % 5) * dientes) : 0.04, k = y ? r1 : r0; return [Math.sin(a) * k, h, Math.cos(a) * k * rz]; }, D = p => [p[0] * 0.95, p[1], p[2] * 0.95], f = [], d = [];
  for (let i = 0; i < cols; i++) { const A = P(i, 1), B = P(i + 1, 1), C = P(i + 1, 0), E = P(i, 0); f.push(...A, ...B, ...C, ...A, ...C, ...E); d.push(...D(A), ...D(C), ...D(B), ...D(A), ...D(E), ...D(C)); } return [f, d];
}
const cuna = (x0, x1, w, l, z0, z1, y0 = 0) => dobla(placa([[x0, y0], [x1 + w / 2, -l], [x1 + w * 0.12, -l * 0.93], [x1 - w * 0.2, -l * 1.04], [x1 - w / 2, -l * 0.9]], 0.02), (x, y, z) => [x, y, z + z0 + (z1 - z0) * -y / l]); // a wedge of lining
const RIG = {};
function alarga(R, f, talla, telas, g = f * 0.86) { // from the waist down, as long as the prints have it; the hands of every pose rise with the hips
  const m = (k, e) => { if (R.piezas[k]) R.piezas[k] = R.piezas[k].map(p => ({ ...p, t: mueve(p.t, [0, 0, 0], [0, 0, 0], [1, e, 1]) })); }, alto = (R.cad - R.tob) * (f - 1);
  for (const k of ['muD', 'muI', 'esD', 'esI']) m(k, f); for (const k of telas) m(k, g); R.telas = R.telas.map(t => (telas.includes(t.de) ? { ...t, en: t.en && [t.en[0], t.en[1] * g, t.en[2]] } : t)); R.pie = R.pie.map(v => v * f); R.cad += alto; R.sube += alto * 0.95; R.talla = talla;
}
const venda = (r, y, n = 4) => Array.from({ length: n }, (_, i) => llano('n4', tubo(6, [[y - i * 0.08, r], [y - 0.082 - i * 0.08, r * 0.97]]), 13 + i % 2));
// A face almost empty: a black band for the eyes, one stroke for the nose, one for the mouth.
const CARA = [llano('b2', tubo(6, [[-0.14, 0.09], [0.06, 0.085]]), 3), llano('b2', tubo(6, [[-0.03, 0.075, 0.08, 0, 0.075], [0.06, 0.135, 0.15, 0, 0.035], [0.26, 0.145, 0.165, 0, 0.005], [0.34, 0.12, 0.14]]), 3),
  negro(mueve(placa([[-0.15, 0.03], [-0.05, -0.012], [0, 0.02], [0.05, -0.012], [0.15, 0.03], [0.15, 0.1], [-0.15, 0.1]], 0.06), [0, 0.165, 0.155])), negro(mueve(placa([[-0.018, 0.12], [0.022, 0.12], [0.03, 0], [-0.032, 0.012]], 0.05), [0, 0.1, 0.175])), negro(mueve(placa([[-0.05, 0.006], [0.05, 0.006], [0.045, -0.014], [-0.045, -0.014]], 0.04), [0, 0.05, 0.155]))];
const punho = (c, k = 1, n = 0) => llano(c, tubo(5, [[-0.4, 0.1 * k, 0.09 * k], [-0.52, 0.165 * k, 0.13 * k], [-0.68, 0.14 * k, 0.11 * k]]), n);
{ // The sergeant, as in his print: a long mauve coat over a black pillar, gold at the neck, the machete on his shoulder
  const [ab1, fo1] = faldon(23, 337, 0.31, 0.5, 0.66, 0, 0.74, 14), [ab2, fo2] = faldon(23, 337, 0.5, 0.68, 0.62, 0.055, 0.74, 14);
  RIG.sword = { talla: 1.02, sube: 0.3, cad: 1.4, tor: [0, 0.08, 0], cab: [0, 1.02, 0.05], hom: [0.58, 0.8, 0], bra: [0.5, 0.52], ing: [0.14, -0.05, 0], pie: [0.7, 0.66], tob: 0.13, piezas: {
    cad: [negro(tubo(6, [[-0.24, 0.2, 0.17], [0.1, 0.25, 0.19]])), llano('v2', tubo(6, [[-0.3, 0.08, 0.08, -0.17, 0.27], [-0.02, 0.085, 0.085, -0.17, 0.26], [0.07, 0.035, 0.035, -0.17, 0.26], [0.2, 0.035, 0.035, -0.17, 0.26]]), 14)],
    tor: [pano('l3', tubo(6, [[-0.06, 0.28, 0.2], [0.26, 0.36, 0.25], [0.6, 0.56, 0.32, 0, 0.01], [0.8, 0.66, 0.29], [0.92, 0.42, 0.24, 0, -0.03], [1.0, 0.18, 0.16]]), 2), negro(tubo(6, [[-0.08, 0.2, 0.2, 0, 0.035], [0.26, 0.2, 0.24, 0, 0.05], [0.6, 0.19, 0.31, 0, 0.06], [0.84, 0.12, 0.28, 0, 0.05], [0.96, 0.08, 0.2, 0, 0.03]])),
      ...[-1, 1].map(s => pano('l3', mueve(placa(pts([[0, 0], [0.26, 0.05], [0.3, -0.12], [0.2, -0.16], [0.24, -0.22], [0.06, -0.6]], s), 0.05), [s * 0.13, 0.92, 0.31], [14, s * 12, 0]), 12)),
      llano('j3', tubo(7, [[0.84, 0.25, 0.26, 0, 0.03], [0.95, 0.27, 0.27, 0, 0.03], [1.03, 0.16, 0.17, 0, 0.03]]), 14), llano('j3', mueve(placa([[-0.2, 0.06], [0.2, 0.06], [0.03, -0.32], [-0.05, -0.2]], 0.08), [0, 0.88, 0.32], [-10, 0, 0]), 13)],
    cab: [...CARA, negro(tubo(6, [[0.12, 0.13, 0.12, 0, -0.06], [0.3, 0.158, 0.17, 0, -0.02]])), negro(mueve(tubo(7, [[-0.04, 0.17, 0.19], [0.05, 0.175, 0.195]]), [0, 0.32, 0], [-6, 0, 10])), llano('l3', mueve(tubo(7, [[0.04, 0.18, 0.2, -0.02], [0.1, 0.27, 0.23, -0.1], [0.17, 0.21, 0.19, -0.11, -0.01], [0.2, 0.1, 0.1, -0.1, -0.01]]), [0, 0.32, 0], [-10, 0, 12]), 12), negro(mueve(placa([[-0.02, 0], [0.2, 0.03], [0.19, 0.12], [0.1, 0.15]], 0.32), [0, 0.32, 0.03], [0, 0, 2]))],
    brD: [negro(tubo(6, [[0.16, 0.1], [0.05, 0.21], [-0.2, 0.2], [-0.52, 0.17]]))], anD: [negro(tubo(6, [[0.06, 0.17], [-0.22, 0.18], [-0.4, 0.15]])), punho('k0')],
    brI: [llano('b2', tubo(6, [[0.1, 0.12], [0.02, 0.17], [-0.2, 0.16], [-0.52, 0.125]]), 0), negro(tubo(6, [[0.12, 0.13], [0.04, 0.195], [-0.1, 0.185]])), llano('j3', tubo(6, [[0.2, 0.1], [0.15, 0.24, 0.23], [0.05, 0.28, 0.26]]), 13), llano('j3', flecos(9, 0.26, 0.2, 0.09, 0.055, 1.0), 13), ...venda(0.185, -0.2, 3)],
    anI: [llano('b2', tubo(6, [[0.06, 0.13], [-0.14, 0.15], [-0.3, 0.12]]), 0), negro(tubo(6, [[-0.17, 0.17], [-0.24, 0.165], [-0.42, 0.13]])), punho('k0')],
    arD: [llano('n4', mueve(placa([[0.3, 0.1], [1.2, 0.14], [2.0, 0.2], [2.24, 0.14], [2.34, -0.02], [2.2, -0.12], [1.3, -0.16], [0.3, -0.1]], 0.07), [0, 0, 0], Y90), 0), negro(mueve(placa([[-0.36, 0.1], [-0.3, -0.12], [0.32, -0.09], [0.32, 0.09]], 0.13), [0, 0, 0], Y90))],
    arI: [negro(mueve(tubo(4, [[-0.26, 0.05, 0.08], [0.2, 0.09, 0.1], [0.98, 0.09, 0.075]]), [0, 0.03, 0], X90))], vaso: [llano('v2', mueve(tubo(6, [[-0.16, 0.11], [0.16, 0.115], [0.26, 0.055], [0.46, 0.045]]), [0, 0, 0], X90), 14)],
    muD: [negro(tubo(6, [[0.08, 0.17, 0.18], [-0.7, 0.13, 0.14]]))], esD: [negro(tubo(6, [[0.05, 0.135], [-0.2, 0.15], [-0.66, 0.125]]))], pieD: [negro(bota('k0', 0.3, 0.22, 0.26).t)],
    ab1: [pano('l3', ab1), negro(fo1), negro(tubo(8, [[0.02, 0.24, 0.16], [-0.66, 0.4, 0.24]]))], ab2: [pano('l3', ab2), negro(fo2), negro(tubo(8, [[0.02, 0.4, 0.24], [-0.46, 0.5, 0.28]])), negro(flecos(8, 0.36, 0.26, -0.44, 0.13, 1.05)),
      llano('j3', cuna(-0.15, -0.2, 0.15, 0.6, 0.33, 0.44), 13), llano('j3', cuna(0.03, 0.01, 0.08, 0.54, 0.3, 0.37, -0.24), 13)], ab3: [llano('j3', cuna(0.12, 0.21, 0.14, 1.0, 0.24, 0.45, -0.02), 13)],
    fa1: [llano('j3', placa([[-0.11, 0.03], [0.11, 0.03], [0.13, -0.4], [0.02, -0.56], [-0.1, -0.42]], 0.04), 14)],
  }, telas: [vaso, tela('ab1', 'cad', [0, 0.1, 0], [0, 0, 0], { v: 0.3, a: 0.03, g: 1.2 }), tela('ab2', 'ab1', [0, -0.64, 0], [0, -0.3, 0], { v: 0.5, a: 0.05, r: -0.8 }), { nom: 'ab3', de: 'ab1', fija: true }, tela('fa1', 'tor', [0.06, 0.94, -0.24], [0.4, 0.2, -0.8], { g: 0.6, v: 1.3 })] };
  alarga(RIG.sword, 1.33, 0.9, ['ab1', 'ab2', 'ab3']);
}
{ // The student, as in his print: a round afro, green over the mouth, a green stole that never lands, long black legs
  RIG.archer = { talla: 1.06, sube: 0.2, cad: 1.5, tor: [0, 0.08, 0], cab: [0, 0.78, 0.06], hom: [0.38, 0.6, 0], bra: [0.42, 0.44], ing: [0.12, -0.05, 0], pie: [0.75, 0.7], tob: 0.13, agarre: [0.03, -0.1, 0.42], piezas: {
    cad: [negro(tubo(6, [[-0.24, 0.19, 0.16], [0.1, 0.22, 0.17]]))],
    tor: [pano('l3', tubo(6, [[-0.2, 0.31, 0.24], [0.1, 0.28, 0.22], [0.42, 0.38, 0.25], [0.6, 0.46, 0.23], [0.72, 0.24, 0.18]]), 2), negro(tubo(6, [[-0.24, 0.13, 0.25, 0, 0.03], [0.1, 0.13, 0.23, 0, 0.04], [0.45, 0.14, 0.26, 0, 0.04], [0.68, 0.09, 0.18, 0, 0.04]])), pano('l3', tubo(7, [[0.58, 0.32, 0.3, 0, -0.06], [0.72, 0.31, 0.29, 0, -0.06], [0.8, 0.2, 0.2, 0, -0.03]]), 12),
      pano('l3', tubo(5, [[-0.12, 0.3, 0.2, 0, -0.4], [0.5, 0.33, 0.22, 0, -0.42], [0.68, 0.24, 0.16, 0, -0.38]]), 11), llano('n4', mueve(tubo(7, [[0, 0.1], [0.62, 0.1]]), [0.12, 0.5, -0.42], [-8, 0, -14]), 13), negro(mueve(tubo(7, [[0.62, 0.055], [0.625, 0.055]]), [0.12, 0.5, -0.42], [-8, 0, -14])), llano('n4', mueve(tubo(7, [[0, 0.085], [0.5, 0.085]]), [0.32, 0.46, -0.44], [-8, 0, -26]), 14),
      llano('l2', mueve(tubo(8, [[0, 0.27, 0.27], [0.1, 0.28, 0.28], [0.24, 0.18, 0.18], [0.29, 0.05, 0.05]]), [0.4, 0, -0.42], [0, 40, -72]), 12), llano('j3', mueve(placa([[-0.09, 0.42], [0.08, 0.44], [0.1, -0.3], [-0.08, -0.34]], 0.05), [0.17, 0.32, 0.31], [2, 14, -6]), 14)],
    cab: [...CARA, negro(tubo(8, [[0.14, 0.13, 0.12, 0, -0.12], [0.24, 0.3, 0.2, 0, -0.15], [0.4, 0.35, 0.31, 0, -0.1], [0.55, 0.28, 0.27, 0, -0.07], [0.64, 0.12, 0.12, 0, -0.07]])), llano('j3', mueve(placa([[-0.17, 0.12], [0, 0.15], [0.17, 0.12], [0.14, -0.06], [0, -0.26], [-0.13, -0.05]], 0.1), [0, 0.02, 0.15], [6, 0, 0]), 13), llano('j3', tubo(6, [[0.04, 0.152, 0.165], [0.13, 0.16, 0.172]]), 13)],
    brD: [negro(tubo(6, [[0.12, 0.1], [0.04, 0.17], [-0.2, 0.16], [-0.44, 0.13]]))], anD: [negro(tubo(6, [[0.05, 0.14], [-0.2, 0.15], [-0.34, 0.12]])), llano('b2', tubo(5, [[-0.32, 0.08], [-0.44, 0.13, 0.11], [-0.58, 0.11, 0.09]]), 13)],
    brI: [pano('l3', tubo(6, [[0.12, 0.1], [0.04, 0.17], [-0.2, 0.16], [-0.44, 0.13]]), 0)], anI: [pano('l3', tubo(6, [[0.05, 0.14], [-0.1, 0.16], [-0.16, 0.17]]), 0), llano('b2', tubo(5, [[-0.12, 0.09], [-0.34, 0.075], [-0.44, 0.13, 0.11], [-0.58, 0.11, 0.09]]), 13)],
    arD: [negro(mueve(placa([[-0.52, 0.06], [-0.54, -0.18], [-0.2, -0.08], [-0.02, -0.22], [0.1, -0.2], [0.12, -0.06], [0.9, -0.05], [0.9, 0.07]], 0.13), [0, 0, 0], Y90)), negro(mueve(placa([[-0.84, -0.26], [-0.42, 0.05], [0, 0.15], [0.42, 0.05], [0.84, -0.26], [0.8, -0.38], [0.38, -0.08], [0, 0.02], [-0.38, -0.08], [-0.8, -0.38]], 0.12), [0, 0.04, 0.74], X90)), ...[-1, 1].map(s => negro(mueve(placa(pts([[-0.02, -0.5], [0.02, -0.5], [0.81, 0.02], [0.79, 0.06]], s), 0.03), [0, 0.04, 0.44], X90)))],
    muD: [negro(tubo(6, [[0.08, 0.15, 0.16], [-0.75, 0.105, 0.115]]))], esD: [negro(tubo(6, [[0.05, 0.11], [-0.2, 0.125], [-0.68, 0.085]]))], pieD: [llano('n4', bota('n4', 0.42, 0.24, 0.25).t, 13)],
    vaso: [llano('n4', mueve(tubo(6, [[-0.1, 0.09], [0.16, 0.13]]), [0, 0, 0], X90), 13)],
    es1: [llano('j3', placa([[-0.09, 0.06], [0.09, 0.06], [0.13, -0.66], [-0.11, -0.66]], 0.04), 14)], es2: [llano('j3', placa([[-0.11, 0.03], [0.13, 0.03], [0.17, -0.6], [0.06, -0.52], [-0.03, -0.68], [-0.14, -0.58]], 0.04), 14)], et1: [llano('j3', placa([[-0.08, 0.06], [0.08, 0.06], [0.12, -0.56], [-0.1, -0.56]], 0.04), 13)], et2: [llano('j3', placa([[-0.1, 0.03], [0.12, 0.03], [0.15, -0.5], [0.03, -0.44], [-0.05, -0.6], [-0.13, -0.5]], 0.04), 13)],
    pa1: [llano('j3', placa([[-0.05, 0.03], [0.05, 0.03], [0.09, -0.3], [0, -0.24], [-0.08, -0.34]], 0.04), 14)],
  }, telas: [vaso, tela('es1', 'tor', [0.2, 0.02, 0.31], [0.25, 0, 0.12], { v: 0.9, r: 0.5 }), tela('es2', 'es1', [0, -0.64, 0], [0.12, -0.7, 0], { a: 0.2, r: -0.6, v: 1.2 }), tela('et1', 'tor', [0.24, 0.02, 0.26], [0.9, 0, 0], { v: 1.1, r: 1.4, a: 0.16 }), tela('et2', 'et1', [0, -0.54, 0], [0.3, -0.7, 0], { a: 0.24, r: 0.3, v: 1.3 }), tela('pa1', 'cab', [0.13, 0.1, -0.12], [0.8, 0.2, -0.7], { g: 0.6, v: 1.5 })] };
  alarga(RIG.archer, 1.24, 0.96, []);
}
{ // The bacá: all shoulders, half bull and half dog, with the landowner's money round its neck
  const cuerno = s => { const t = mueve(tubo(6, [[0, 0.18], [0.3, 0.17, 0.17, 0, -0.02], [0.66, 0.12, 0.12, 0, 0.12], [0.9, 0.08, 0.08, 0, 0.36], [1.02, 0.005, 0.005, 0, 0.66]]), [0.26, 0.24, 0.1], [0, 0, -66]); return q('h4', s > 0 ? t : espejo(t), 13); };
  const diente = (x, y, z, l, s) => q('h4', mueve(punta(4, 0.05, l), [x, y, z], [s > 0 ? 0 : 180, 0, 0]), 14), raja = (x, y, l, a, z) => q('c4', mueve(placa([[0, -l / 2], [0.06, 0], [0, l / 2], [-0.05, 0.04]], 0.05), [x, y, z], [0, 0, a]), 12, 1), monedas = [];
  for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * TAU; monedas.push(q(i % 2 ? 'o3' : 'o4', mueve(tubo(7, [[-0.03, 0.15], [0.03, 0.15]]), [Math.sin(a) * 0.62, 1.5 + Math.cos(a) * 0.12, -0.02 + Math.cos(a) * 0.56], [90, a / GR, 0]), 13)); }
  const brD = [q('c2', tubo(6, [[0.26, 0.24], [0.06, 0.44, 0.48], [-0.2, 0.4, 0.42], [-0.48, 0.24]]))];
  RIG.b = { talla: 1.05, cad: 0.98, tor: [0, 0.12, 0], cab: [0, 1.62, -0.06], hom: [0.7, 1.14, 0.06], bra: [0.46, 0.44], ing: [0.32, 0.02, 0.05], pie: [0.42, 0.4], tob: 0.14, rod: 1, piezas: {
    cad: [q('c2', tubo(6, [[-0.42, 0.2, 0.24], [-0.16, 0.42, 0.42], [0.24, 0.44, 0.44]]))],
    tor: [q('c2', tubo(8, [[-0.06, 0.42, 0.42], [0.4, 0.58, 0.54, 0, -0.06], [0.95, 0.92, 0.76, 0, -0.2], [1.34, 0.76, 0.66, 0, -0.14], [1.62, 0.4, 0.42, 0, -0.04]])), ...[[1.42, 0.56], [1.1, 0.66], [0.76, 0.6], [0.42, 0.48], [0.1, 0.36]].map(([y, l], i) => q('c3', mueve(punta(4, 0.17 - i * 0.015, l), [0, y, -0.66 + Math.abs(y - 1.05) * 0.34], [118, 0, 0]), 11)),
      raja(-0.42, 1.0, 0.6, 24, -0.9), raja(0.42, 1.0, 0.6, -24, -0.9), raja(-0.36, 0.45, 0.4, 14, -0.58), raja(0.36, 0.45, 0.4, -14, -0.58), ...monedas],
    cab: [q('c2', mueve(tubo(6, [[-0.34, 0.3, 0.3], [0.08, 0.4, 0.36], [0.36, 0.3, 0.26], [0.74, 0.24, 0.18], [0.84, 0.18, 0.13]]), [0, 0.06, 0], X90)), q('c1', mueve(tubo(5, [[0.05, 0.26, 0.1], [0.7, 0.2, 0.07]]), [0, -0.3, 0], [102, 0, 0]), 11), q('k0', mueve(tubo(5, [[0.2, 0.22, 0.09], [0.74, 0.17, 0.05]]), [0, -0.17, 0], [96, 0, 0]), 12, 1), cuerno(1), cuerno(-1),
      ...[-0.18, -0.07, 0.07, 0.18].flatMap((x, i) => [diente(x, -0.08, 0.72 - Math.abs(x) * 0.8, i % 3 ? 0.13 : 0.26, 1), diente(x * 0.85, -0.34, 0.66 - Math.abs(x) * 0.8, i % 3 ? 0.12 : 0.2, -1)]), ...[-1, 1].map(s => q('r4', mueve(placa([[0.04, -0.05], [0.2, 0.02], [0.18, 0.09], [0.05, 0.03]].map(([x, y]) => [x * s, y]), 0.06), [s * 0.04, 0.27, 0.42], [-30, s * 20, 0]), 0, 2)), ...[-1, 1].map(s => q('k0', mueve(placa([[-0.04, -0.03], [0.04, -0.03], [0.03, 0.03], [-0.03, 0.03]], 0.04), [s * 0.1, 0.1, 0.83]), 13, 1))],
    brD, anD: [q('c2', tubo(6, [[0.06, 0.24], [-0.16, 0.25], [-0.36, 0.22]])), q('k1', tubo(6, [[-0.3, 0.26, 0.28], [-0.5, 0.3, 0.33]]), 13), ...[-0.17, 0, 0.17].map(x => q('h4', mueve(punta(4, 0.075, 0.26), [x, -0.42, 0.26], [-70, 0, 0]), 14))],
    muD: [q('c2', tubo(6, [[0.1, 0.24, 0.3], [-0.16, 0.24, 0.3], [-0.42, 0.15]]))], esD: [q('c2', tubo(6, [[0.03, 0.15], [-0.38, 0.12]]))], pieD: [q('k1', tubo(5, [[-0.14, 0.2, 0.22, 0, 0.05], [0.04, 0.15, 0.15]]), 13), ...[-0.1, 0.1].map(x => q('h4', mueve(punta(4, 0.06, 0.2), [x, -0.08, 0.2], [-74, 0, 0]), 14))],
    co1: [q('c2', tubo(5, [[0.05, 0.09], [-0.55, 0.055]]))], co2: [q('c2', tubo(5, [[0.03, 0.06], [-0.35, 0.05]])), q('c3', tubo(5, [[-0.26, 0.05], [-0.42, 0.15], [-0.75, 0.01]]), 11)],
  }, telas: [tela('co1', 'cad', [0, -0.36, -0.1], [0, -1.1, -1.2], { g: 0.4, a: 0.2, v: 0.4 }), tela('co2', 'co1', [0, -0.52, 0], [0, -0.8, 0], { g: 0.7, a: 0.35, r: -1, v: 0.5 })] };
}
{ // The ciguapa of the stories: small, dark, and dressed in her own hair, which reaches the ground. The feet point the way she came
  const cortina = (w0, w1, l, g = 0.1, k = 0.5) => dobla(placa([[-w0, 0.05], [w0, 0.05], [w1, -l * 0.94], [w1 * 0.55, -l], [w1 * 0.2, -l * 0.93], [-w1 * 0.25, -l * 1.02], [-w1 * 0.6, -l * 0.92], [-w1, -l]], g), (x, y, z) => [x, y, z + k * x * x]);
  const hebra = (x, l, z) => llano('c3', mueve(placa([[0, 0], [0.035, -l * 0.4], [0, -l], [-0.025, -l * 0.5]], 0.03), [x, 0, z]), 11); // where the moon runs along it
  RIG.c = { talla: 0.9, cad: 0.98, tor: [0, 0.06, 0], cab: [0, 0.62, 0.04], hom: [0.2, 0.48, 0], bra: [0.42, 0.44], ing: [0.09, -0.04, 0], pie: [0.5, 0.48], tob: 0.1, piezas: {
    cad: [negro(tubo(6, [[-0.18, 0.15, 0.12], [0.08, 0.14, 0.12]]))], tor: [negro(tubo(6, [[0, 0.13, 0.11], [0.3, 0.17, 0.14], [0.5, 0.2, 0.13], [0.6, 0.1, 0.09]]))],
    cab: [llano('b2', tubo(6, [[-0.12, 0.07], [0.02, 0.07]]), 3), llano('b2', tubo(6, [[-0.06, 0.05, 0.06, 0, 0.08], [0.06, 0.13, 0.13, 0, 0.04], [0.26, 0.15, 0.15], [0.36, 0.1, 0.11]]), 3), ...[-1, 1].map(s => q('c4', mueve(placa(pts([[0.02, 0], [0.075, 0.025], [0.09, 0.055], [0.03, 0.045]], s), 0.04), [s * 0.012, 0.15, 0.165]), 0, 2)), negro(mueve(placa([[-0.035, 0], [0.035, 0], [0.02, -0.018], [-0.02, -0.018]], 0.03), [0, 0.035, 0.155])),
      negro(tubo(7, [[0.2, 0.16, 0.14, 0, -0.06], [0.32, 0.2, 0.2, 0, -0.03], [0.45, 0.14, 0.15, 0, -0.04], [0.49, 0.05, 0.05, 0, -0.04]])), ...[-1, 1].map(s => negro(mueve(placa(pts([[0, 0.1], [0.1, 0.08], [0.18, -0.02], [0.17, -0.12]], s), 0.12), [0, 0.34, 0.08], [0, s * 26, 0])))],
    brD: [llano('b2', tubo(5, [[0.05, 0.07], [-0.2, 0.07], [-0.42, 0.055]]), 0)], anD: [llano('b2', tubo(5, [[0.03, 0.06], [-0.2, 0.065], [-0.4, 0.045]]), 0), llano('b2', tubo(5, [[-0.38, 0.05], [-0.46, 0.085, 0.06], [-0.52, 0.06, 0.05]]), 0), ...[-0.05, 0, 0.05].map(x => llano('n4', mueve(punta(3, 0.03, 0.2), [x, -0.5, 0], [-10, 0, x * 160]), 13))],
    muD: [llano('b2', tubo(5, [[0.05, 0.1], [-0.2, 0.1], [-0.5, 0.065]]), 0)], esD: [llano('b2', tubo(5, [[0.03, 0.07], [-0.16, 0.08], [-0.48, 0.05]]), 0)],
    pieD: [llano('b3', mueve(placa([[0.1, -0.1], [-0.36, -0.1], [-0.42, -0.05], [-0.24, 0.03], [-0.04, 0.12], [0.09, 0.1]], 0.17), [0, 0, 0], Y90), 13), ...[-0.075, -0.025, 0.03, 0.08].map(x => llano('b3', mueve(tubo(4, [[0, 0.036], [0.13 - Math.abs(x) * 0.5, 0.026]]), [x, -0.065, -0.36], [-86, x * -90, 0]), 13))],
    pe1: [negro(cortina(0.24, 0.42, 0.8, 0.2, -0.5)), hebra(-0.2, 0.8, -0.16), hebra(0.06, 0.8, -0.13), hebra(0.26, 0.7, -0.17)], pe2: [negro(cortina(0.42, 0.46, 0.8, 0.2, -0.3)), hebra(-0.26, 0.95, -0.15), hebra(0.1, 0.9, -0.13)], lD1: [negro(cortina(0.13, 0.2, 0.86, 0.14, 0.2)), hebra(-0.03, 0.85, 0.09)], lD2: [negro(cortina(0.2, 0.17, 0.52, 0.12, 0.2))], lI1: [negro(cortina(0.13, 0.2, 0.86, 0.14, 0.2)), hebra(0.04, 0.8, 0.09)], lI2: [negro(cortina(0.2, 0.15, 0.44, 0.12, 0.2))],
  }, telas: [tela('pe1', 'cab', [0, 0.34, -0.14], [0, 0, -0.35], { a: 0.05, v: 0.8 }), tela('pe2', 'pe1', [0, -0.78, 0], [0, -0.6, 0], { a: 0.1, r: -0.8, v: 0.9 }), tela('lD1', 'cab', [-0.2, 0.3, -0.02], [-0.22, 0, 0.1], { a: 0.05, r: 1, v: 0.8 }), tela('lD2', 'lD1', [0, -0.84, 0], [0, -0.7, 0], { a: 0.1, r: 0.2, v: 0.9 }), tela('lI1', 'cab', [0.2, 0.3, -0.02], [0.22, 0, 0.1], { a: 0.05, r: 2, v: 0.8 }), tela('lI2', 'lI1', [0, -0.84, 0], [0, -0.7, 0], { a: 0.1, r: 1.2, v: 0.9 })] };
}
{ // The wrestler, as in his print: a door of a man in a tucked shirt and a tie, with a wrestler's mask over it and a champion's plate for a buckle. He carries the club in the left hand
  const [ca1, vi1] = faldon(66, 294, 0.62, 0.86, 0.72, 0, 0.6), [ca2, vi2] = faldon(66, 294, 0.86, 0.98, 0.62, 0.06, 0.6);
  const oval = (n, a, b) => Array.from({ length: n }, (_, i) => [Math.sin(i / n * TAU) * a, Math.cos(i / n * TAU) * b]), estrella = k => Array.from({ length: 10 }, (_, i) => { const e = i % 2 ? k * 0.42 : k; return [Math.sin(i / 10 * TAU) * e, Math.cos(i / 10 * TAU) * e]; });
  const placaOro = (x, z, a, b, giro, adorno) => [llano('o3', mueve(placa(oval(12, a, b), 0.08), [x, 0.12, z], [0, giro, 0]), 13), negro(mueve(placa(oval(12, a * 0.8, b * 0.8), 0.1), [x, 0.12, z], [0, giro, 0])), llano('o3', mueve(placa(oval(12, a * 0.72, b * 0.72), 0.12), [x, 0.12, z], [0, giro, 0]), 14), negro(mueve(placa(adorno, 0.14), [x, 0.12, z], [0, giro, 0]))];
  const antifaz = s => [llano('n4', mueve(placa(pts([[0.0, -0.04], [0.06, -0.075], [0.15, -0.045], [0.185, 0.1], [0.1, 0.05], [0.02, 0.03]], s), 0.1), [s * 0.014, 0.205, 0.185], [0, s * 16, 0], [1.12, 1.15, 1]), 13), llano('j3', mueve(placa(pts([[0.075, -0.045], [0.135, -0.025], [0.165, 0.075], [0.09, 0.03]], s), 0.125), [s * 0.014, 0.205, 0.185], [0, s * 16, 0], [1.12, 1.15, 1]), 14), negro(mueve(placa(pts([[0.02, -0.012], [0.06, -0.045], [0.1, -0.02], [0.08, 0.022], [0.035, 0.018]], s), 0.15), [s * 0.014, 0.205, 0.185], [0, s * 16, 0], [1.12, 1.15, 1]))];
  RIG.heavy = { talla: 1.08, sube: 0.36, cad: 1.28, tor: [0, 0.1, 0], cab: [0, 1.2, 0.1], hom: [0.84, 0.92, 0], bra: [0.5, 0.52], ing: [0.25, -0.06, 0], pie: [0.63, 0.57], tob: 0.15, piezas: {
    cad: [negro(tubo(8, [[-0.3, 0.36, 0.27], [0.04, 0.45, 0.33]])), llano('l2', tubo(8, [[-0.05, 0.475, 0.355], [0.26, 0.49, 0.365]]), 11), ...placaOro(0, 0.41, 0.27, 0.21, 0, estrella(0.13)), ...placaOro(-0.37, 0.3, 0.12, 0.13, -48, oval(6, 0.035, 0.035)), ...placaOro(0.37, 0.3, 0.12, 0.13, 48, oval(6, 0.035, 0.035))],
    tor: [pano('l3', tubo(8, [[0.02, 0.46, 0.34], [0.34, 0.62, 0.42, 0, 0.02], [0.76, 0.86, 0.48, 0, 0.03], [1.0, 0.9, 0.4], [1.14, 0.5, 0.3, 0, -0.02], [1.2, 0.24, 0.22]]), 2), negro(mueve(placa([[-0.06, 0.1], [0.06, 0.1], [0.05, 0.0], [0.12, -0.56], [0.0, -0.68], [-0.12, -0.56], [-0.05, 0.0]], 0.1), [0, 1.0, 0.46], [-1, 0, 2])), ...[-1, 1].map(s => pano('l3', mueve(placa(pts([[0, -0.24], [0.16, 0.14], [0.34, 0.06], [0.2, -0.14]], s), 0.05), [s * 0.02, 1.08, 0.38], [-24, s * 10, 0]), 12)), negro(mueve(placa([[-0.42, 0], [0.3, 0.05], [0.44, 0.16], [0.1, -0.07]], 0.03), [0.12, 0.2, 0.45], [-12, 0, 0]))],
    cab: [llano('b2', tubo(6, [[-0.2, 0.17], [0.03, 0.15]]), 3), negro(tubo(8, [[-0.05, 0.1, 0.1, 0, 0.06], [0.04, 0.16, 0.17, 0, 0.03], [0.2, 0.185, 0.2, 0, 0.005], [0.34, 0.165, 0.18], [0.42, 0.09, 0.1, 0, -0.01]])), ...antifaz(1), ...antifaz(-1),
      llano('n4', mueve(placa(oval(10, 0.112, 0.1), 0.06), [0, 0.065, 0.18], [6, 0, 0]), 13), llano('b2', mueve(placa(oval(10, 0.092, 0.082), 0.08), [0, 0.063, 0.18], [6, 0, 0]), 12), negro(mueve(placa([[-0.09, -0.03], [-0.055, 0.045], [0, 0.055], [0.055, 0.045], [0.09, -0.03], [0.04, 0.012], [-0.04, 0.012]], 0.1), [0, 0.075, 0.18], [6, 0, 0]))].map(p => ({ ...p, t: mueve(p.t, [0, 0, 0], [0, 0, 0], [1.16, 1.12, 1.12]) })), // black mask, two violet wings, and the moustache on duty
    brD: [negro(tubo(6, [[0.18, 0.16], [0.06, 0.28], [-0.2, 0.26], [-0.5, 0.18]]))], anD: [llano('b2', tubo(6, [[0.06, 0.17], [-0.18, 0.22], [-0.4, 0.14]]), 0), punho('b2', 1.24)],
    brI: [llano('b2', tubo(6, [[0.1, 0.2], [-0.2, 0.22], [-0.5, 0.17]]), 0), llano('l2', tubo(6, [[-0.02, 0.3], [-0.2, 0.27]]), 12), llano('l3', tubo(6, [[0.34, 0.12], [0.27, 0.36, 0.32], [0.02, 0.42, 0.36]]), 13), llano('l2', tubo(6, [[0.03, 0.39, 0.34], [-0.1, 0.37, 0.32]]), 14), ...venda(0.235, -0.24, 3)], anI: [llano('b2', tubo(6, [[0.06, 0.17], [-0.18, 0.22], [-0.4, 0.14]]), 0), punho('b2', 1.24)],
    arI: [negro(mueve(tubo(7, [[-0.36, 0.09], [0.2, 0.08], [0.36, 0.12], [1.5, 0.16], [1.66, 0.1]]), [0, 0, 0], X90))],
    arD: [negro(mueve(tubo(4, [[-0.5, 0.08, 0.13], [0.1, 0.09, 0.11]]), [0, 0, 0], X90)), llano('l2', mueve(tubo(8, [[0.1, 0.13], [1.0, 0.16], [1.74, 0.22]]), [0, 0.08, 0], X90), 0), negro(mueve(tubo(8, [[1.74, 0.155], [1.755, 0.155]]), [0, 0.08, 0], X90))],
    muD: [negro(tubo(6, [[0.12, 0.28, 0.27], [-0.63, 0.21, 0.21]]))], esD: [negro(tubo(6, [[0.06, 0.21], [-0.2, 0.22], [-0.55, 0.17]]))], pieD: [negro(bota('k0', 0.38, 0.26, 0.36).t)],
    vaso: [llano('n4', mueve(ala([0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3], 0.06), [0, 0.06, 0.12]), 13), llano('o3', bola(0.12, 0, 0.13, 0.1), 14)],
    ca0: [negro(faldon(75, 285, 0.86, 0.66, 0.9, 0, 0.56)[0])], ca1: [negro(ca1), negro(vi1), negro(tubo(8, [[0.02, 0.38, 0.27], [-0.72, 0.5, 0.33]]))], ca2: [negro(ca2), negro(vi2), negro(tubo(8, [[0.02, 0.5, 0.33], [-0.4, 0.56, 0.35]])), negro(flecos(8, 0.42, 0.24, -0.38, 0.16, 1.05)), llano('j3', cuna(0.02, 0.06, 0.13, 0.5, 0.35, 0.4, -0.05), 13)],
    ca3: [-1, 1].map(s => llano('j3', cuna(s * 0.56, s * 0.66, 0.24, 1.28, 0.2, 0.36, 0.55), 13)),
  }, telas: [{ nom: 'vaso', de: 'arD', fija: true }, tela('ca0', 'tor', [0, 1.0, 0], [0, -1, 0], { v: 0, a: 0, g: 0 }), tela('ca1', 'cad', [0, 0.14, 0], [0, 0, -0.04], { v: 0.3, a: 0.03, g: 1.2 }), { nom: 'ca3', de: 'ca1', fija: true }, tela('ca2', 'ca1', [0, -0.7, 0], [0, -0.3, 0], { v: 0.5, a: 0.05, r: -1 })] };
  alarga(RIG.heavy, 1.42, 0.95, ['ca1', 'ca2', 'ca3']);
}
{ // The guru, as in his print: a black bell with two blue bands, one blue sleeve, beads like eggs, and the ring he swears is an aura
  const collar = Array.from({ length: 11 }, (_, i) => { const a = -1.75 + i * 0.35, c = Math.cos(a); return llano('n4', bola(0.055 + 0.028 * Math.max(0, c), Math.sin(a) * 0.24, 0.74 - (c + 0.2) * 0.2, 0.09 + (c + 0.2) * 0.2), 13 + i % 2); });
  const aro = Array.from({ length: 20 }, (_, i) => { const p = (j, r) => [Math.sin(j / 20 * TAU) * r, Math.cos(j / 20 * TAU) * r]; return placa([p(i, 0.56), p(i + 1, 0.56), p(i + 1, 0.41), p(i, 0.41)], 0.05); }).flat();
  const onda = (y, r0, r1, h) => dobla(tubo(12, [[y - h, r1, r1 * 0.78], [y, r0, r0 * 0.78]]), (x, Y, z) => [x, Y + 0.05 * Math.sin(Math.atan2(x, z) * 3), z]);
  RIG.mage = { talla: 1.05, sube: 0.24, cad: 1.27, tor: [0, 0.06, 0], cab: [0, 0.98, 0.04], hom: [0.36, 0.66, 0], bra: [0.48, 0.5], ing: [0.09, -0.05, 0], pie: [0.6, 0.55], tob: 0.1, piezas: {
    cad: [negro(tubo(8, [[0.12, 0.27, 0.21], [-0.2, 0.31, 0.25]]))], fa1: [negro(tubo(10, [[0.02, 0.28, 0.22], [-0.75, 0.46, 0.38]]))], fa2: [negro(tubo(12, [[0.04, 0.45, 0.36], [-0.62, 0.6, 0.47]])), llano('c3', onda(-0.14, 0.51, 0.55, 0.17), 13), llano('c3', onda(-0.43, 0.575, 0.62, 0.17), 13)],
    tor: [negro(tubo(8, [[-0.02, 0.27, 0.2], [0.4, 0.36, 0.24], [0.68, 0.42, 0.22], [0.8, 0.2, 0.15], [0.86, 0.11, 0.11]])), llano('l3', tubo(8, [[0.0, 0.31, 0.25], [0.3, 0.34, 0.29], [0.5, 0.31, 0.29], [0.56, 0.29, 0.27]]), 11), ...[-1, 1].map(s => llano('l3', mueve(placa([[-0.055, 0], [0.055, 0], [0.055, 0.36], [-0.055, 0.36]], 0.05), [s * 0.24, 0.5, 0.29], [-30, 0, 0]), 11)), llano('l3', mueve(placa([[-0.17, -0.07], [0.17, -0.07], [0.17, 0.09], [-0.17, 0.09]], 0.04), [0, 0.3, 0.32]), 12), ...collar],
    cab: [llano('b2', tubo(6, [[-0.3, 0.1], [0.06, 0.085]]), 3), ...CARA.slice(1).map(p => ({ ...p, t: mueve(p.t, [0, 0, 0], [0, 0, 0], [0.9, 1.08, 1]) })), negro(tubo(6, [[-0.075, 0.03, 0.03, 0, 0.13], [-0.02, 0.055, 0.045, 0, 0.12], [0.015, 0.04, 0.05, 0, 0.12]])), negro(tubo(6, [[0.24, 0.137, 0.15, 0, -0.03], [0.38, 0.12, 0.13, 0, -0.02]])), negro(tubo(6, [[0.36, 0.09, 0.09, 0, -0.02], [0.46, 0.13, 0.13, 0, -0.03], [0.58, 0.1, 0.1, 0, -0.03], [0.62, 0.05, 0.05, 0, -0.03]])), llano('n4', mueve(aro, [0, 0.2, -0.24]), 12)],
    brD: [negro(tubo(6, [[0.12, 0.1], [0.04, 0.17], [-0.12, 0.16]])), llano('c3', tubo(6, [[-0.08, 0.165], [-0.48, 0.2]]), 13)], anD: [llano('c3', tubo(6, [[0.06, 0.18], [-0.3, 0.27]]), 13), llano('b2', tubo(5, [[-0.26, 0.07], [-0.4, 0.09], [-0.5, 0.14, 0.12], [-0.64, 0.12, 0.09]]), 14)],
    brI: [negro(tubo(6, [[0.12, 0.1], [0.04, 0.17], [-0.16, 0.155]])), llano('b2', tubo(6, [[-0.12, 0.12], [-0.48, 0.095]]), 13)], anI: [llano('b2', tubo(6, [[0.04, 0.1], [-0.16, 0.11], [-0.36, 0.075]]), 13), ...[0, 1, 2, 3, 4, 5].map(i => llano('n4', bola(0.065, Math.sin(i / 6 * TAU) * 0.1, -0.35, Math.cos(i / 6 * TAU) * 0.1), 14 - i % 2)), llano('b2', tubo(5, [[-0.36, 0.08], [-0.5, 0.14, 0.12], [-0.64, 0.12, 0.09]]), 13)],
    arD: [negro(mueve(tubo(4, [[0, 0.03], [0.72, 0.05]]), [0, 0, 0], X90)), negro(mueve(tubo(7, [[0.62, 0.05], [0.72, 0.11], [0.78, 0.17], [0.92, 0.2], [1.05, 0.13], [1.12, 0.07]]), [0, 0, 0], X90))],
    arI: [negro(mueve(tubo(6, [[0.0, 0.085], [0.52, 0.09]]), [0, 0.07, 0], X90)), negro(mueve(placa([[-0.12, 0.14], [0.1, 0.14], [0.08, -0.02], [-0.02, -0.18], [-0.14, -0.16]], 0.1), [0, 0, 0], Y90))],
    muD: [negro(tubo(5, [[0.06, 0.14], [-0.6, 0.11]]))], esD: [negro(tubo(5, [[0.04, 0.11], [-0.55, 0.08]]))], pieD: [negro(bota('k0', 0.32, 0.18, 0.16).t)], ma1: [llano('c3', mueve(placa([[-0.3, 0.14], [0.24, 0.1], [0.3, -0.2], [0.12, -0.9], [-0.02, -0.76], [-0.34, -0.2]], 0.05), [0, 0, 0], [0, 75, 0]), 13), negro(mueve(placa([[-0.02, 0.1], [0.07, 0.1], [0.14, -0.3], [0.07, -0.74], [0.0, -0.3]], 0.09), [0, 0, 0], [0, 75, 0]))], vaso: [llano('a4', mueve(tubo(6, [[-0.16, 0.11], [0.18, 0.115], [0.28, 0.06], [0.42, 0.055]]), [0, 0, 0], X90), 13)],
  }, telas: [vaso, tela('ma1', 'anD', [0, -0.12, 0], [0, 0, 0], { v: 0.9, a: 0.1 }), tela('fa1', 'cad', [0, 0, 0], [0, 0, 0], { v: 0.22, a: 0.04, f: 2.2 }), tela('fa2', 'fa1', [0, -0.73, 0], [0, -0.4, 0], { v: 0.4, a: 0.07, f: 2.2, r: -0.9 })] };
  alarga(RIG.mage, 1.5, 0.9, ['fa1', 'fa2']);
}
{ // Doña Mechi: a pear in a flowered housecoat, rollers, a flak vest that never closes, and a ladle full of cartridges
  const flor = (a, y, r, s = 1) => { const x = Math.sin(a) * r, z = Math.cos(a) * r * 0.88, t = Array.from({ length: 10 }, (_, i) => { const b = i / 10 * TAU, k = (i % 2 ? 0.055 : 0.12) * s; return [Math.sin(b) * k, Math.cos(b) * k]; }); return [q('h4', mueve(placa(t, 0.05), [x, y, z], [-8, a / GR, 0]), 11, 1), q('m2', mueve(placa([[-0.035, -0.035], [0.035, -0.035], [0.035, 0.035], [-0.035, 0.035]], 0.07), [x, y, z], [-8, a / GR, 0]), 11, 1)]; };
  const rolo = (x, y, z, l, a, i) => q(i % 2 ? 'h4' : 'a4', mueve(tubo(7, [[-l, 0.095], [l, 0.095]]), [x, y, z], [0, a, 90]), 13 + i % 2), cart = (x, y, z, i) => [q(i % 2 ? 'v3' : 'a3', tubo(5, [[y, 0.045, 0.045, x, z], [y + 0.18, 0.045, 0.045, x, z]]), 14), q('o4', tubo(5, [[y + 0.14, 0.05, 0.05, x, z], [y + 0.21, 0.05, 0.05, x, z]]), 12)];
  const brD = [q('c3', tubo(6, [[0.1, 0.12], [0.02, 0.19], [-0.2, 0.2]])), q('p2', tubo(6, [[-0.14, 0.14], [-0.4, 0.115]]))];
  RIG.mechi = { talla: 1.08, cad: 0.94, tor: [0, 0.08, 0], cab: [0, 0.84, 0.05], hom: [0.42, 0.62, 0], bra: [0.36, 0.38], ing: [0.18, -0.2, 0], pie: [0.36, 0.32], tob: 0.1, piezas: {
    cad: [q('c3', tubo(8, [[0.12, 0.4, 0.34], [-0.08, 0.58, 0.5], [-0.32, 0.68, 0.6], [-0.56, 0.62, 0.56]])), q('c2', tubo(8, [[-0.5, 0.655, 0.585], [-0.6, 0.64, 0.57]]), 11), ...flor(-1.15, -0.26, 0.7), ...flor(1.2, -0.12, 0.66), ...flor(2.0, -0.34, 0.7, 1.1), ...flor(-2.1, -0.14, 0.66), ...flor(3.1, -0.24, 0.7, 1.2), ...flor(1.5, -0.44, 0.68, 0.8), ...flor(-1.6, -0.46, 0.68, 0.8),
      q('h4', curva(placa([[-0.42, 0.14], [0.42, 0.14], [0.5, -0.4], [0.3, -0.5], [-0.3, -0.5], [-0.5, -0.4]], 0.06), 0.62), 12), ...[-0.26, -0.13, 0, 0.13, 0.26].flatMap((x, i) => cart(x, -0.22 + (i % 2) * 0.03, 0.66 - x * x * 0.7, i)), q('h3', curva(placa([[-0.36, -0.14], [0.36, -0.14], [0.34, -0.36], [-0.34, -0.36]], 0.07), 0.72), 13)],
    tor: [q('c3', tubo(8, [[0, 0.4, 0.34], [0.24, 0.47, 0.44, 0, 0.06], [0.46, 0.47, 0.38, 0, 0.04], [0.66, 0.36, 0.25], [0.76, 0.17, 0.15]])), q('p2', tubo(4, [[0.5, 0.05, 0.34, 0, 0.07], [0.76, 0.14, 0.15, 0, 0.05]]), 12), q('k2', mueve(curva(placa([[-0.8, 0.7], [0.8, 0.7], [0.85, -0.06], [-0.85, -0.06]], 0.08), 0.5), [0, 0, 0], [0, 180, 0], [1, 1, 0.86]), 11),
      ...[-1, 1].flatMap(s => [q('k2', mueve(placa([[0, 0.66], [0.2 * s, 0.6], [0.26 * s, 0.3], [0.22 * s, -0.06], [0.02 * s, -0.02], [-0.03 * s, 0.34]], 0.08), [s * 0.27, 0.02, 0.44], [-10, s * 30, 0]), 11), q('g3', mueve(placa([[-0.08, 0], [0.08, 0], [0.08, -0.15], [-0.08, -0.15]], 0.1), [s * 0.4, 0.28, 0.46], [-6, s * 30, 0]), 13)])],
    cab: [q('p2', tubo(6, [[-0.14, 0.14], [0.02, 0.17, 0.15, 0, 0.05], [0.14, 0.22, 0.21, 0, 0.02], [0.32, 0.21, 0.21], [0.46, 0.14, 0.15]])), q('k1', tubo(6, [[0.16, 0.22, 0.2, 0, -0.07], [0.36, 0.235, 0.22, 0, -0.05], [0.52, 0.16, 0.17, 0, -0.05]]), 12), rolo(0, 0.6, -0.02, 0.17, 0, 0), rolo(0, 0.45, 0.18, 0.15, 0, 1), rolo(0, 0.5, -0.22, 0.16, 0, 1), rolo(0, 0.3, -0.29, 0.14, 0, 0), rolo(-0.27, 0.4, 0, 0.13, 80, 0), rolo(0.27, 0.4, 0, 0.13, 100, 0),
      ...[-1, 1].flatMap(s => [q('k0', mueve(placa([[0.02, 0.05], [0.13, 0.1], [0.14, 0.06], [0.03, 0]].map(([x, y]) => [x * s, y]), 0.05), [s * 0.01, 0.27, 0.215]), 14), q('h4', mueve(placa([[0.03, 0], [0.12, 0.01], [0.11, 0.055], [0.04, 0.05]].map(([x, y]) => [x * s, y]), 0.04), [0, 0.2, 0.225]), 14, 1), q('k0', mueve(placa([[-0.018, 0], [0.018, 0], [0.018, 0.05], [-0.018, 0.05]], 0.03), [s * 0.07, 0.2, 0.25]), 14, 1), q('o3', mueve(tubo(6, [[-0.02, 0.07], [0.02, 0.07]]), [s * 0.25, 0.08, 0.02], [0, 0, 90]), 13)]), q('p3', tubo(4, [[0.12, 0.04, 0.05, 0, 0.22], [0.2, 0.025, 0.03, 0, 0.21]]), 13), q('m1', mueve(placa([[-0.08, 0.02], [0, 0.03], [0.08, 0.02], [0.03, -0.03], [-0.03, -0.03]], 0.05), [0, 0.07, 0.205]), 14)],
    brD, anD: [q('p2', tubo(6, [[0.04, 0.115], [-0.16, 0.14], [-0.3, 0.1]])), q('o3', tubo(6, [[-0.25, 0.125], [-0.31, 0.12]]), 13), q('p2', tubo(5, [[-0.29, 0.09], [-0.38, 0.13, 0.12], [-0.5, 0.1]]))],
    arD: [q('g4', mueve(tubo(5, [[-0.42, 0.055], [0.96, 0.05]]), [0, 0, 0], X90)), q('g4', mueve(tubo(8, [[-0.2, 0.1], [-0.1, 0.25], [0.04, 0.3]]), [0, 0.02, 1.18]), 13), ...[[-0.1, 0.02], [0.08, 0.1], [0.06, -0.1], [-0.08, -0.12]].flatMap(([x, z], i) => [q(i % 2 ? 'v3' : 'a3', mueve(tubo(5, [[-0.1, 0.05], [0.1, 0.05]]), [x, 0.1, 1.18 + z], [70, i * 50, 0]), 14), q('o4', mueve(tubo(5, [[0.08, 0.055], [0.13, 0.055]]), [x, 0.1, 1.18 + z], [70, i * 50, 0]), 12)])],
    arI: [q('h4', mueve(placa([[-0.16, -0.22], [0.16, -0.22], [0.16, 0.22], [-0.16, 0.22]], 0.07), [0, 0.1, 0.08])), q('a3', mueve(placa([[-0.19, -0.25], [0.19, -0.25], [0.19, 0.25], [-0.19, 0.25]], 0.03), [0, 0.1, 0.14]), 13), q('h4', mueve(placa([[-0.1, 0.02], [0.1, 0.02], [0.1, 0.1], [-0.1, 0.1]], 0.02), [0, 0.12, 0.165]), 14, 1), q('o3', mueve(tubo(4, [[-0.16, 0.025], [0.2, 0.025]]), [0.2, 0.14, 0.1], [0, 0, -12]), 14)],
    muD: [q('p2', tubo(6, [[0.06, 0.16], [-0.36, 0.13]]))], esD: [q('p2', tubo(6, [[0.03, 0.13], [-0.12, 0.14], [-0.32, 0.085]]))], pieD: [q('p2', mueve(placa([[-0.13, -0.06], [0.24, -0.06], [0.25, -0.01], [0.08, 0.06], [-0.1, 0.06]], 0.18), [0, 0, 0], Y90)), q('a4', mueve(placa([[-0.18, -0.1], [0.32, -0.1], [0.32, -0.04], [-0.18, -0.04]], 0.27), [0, 0, 0], Y90), 13), q('h4', mueve(placa([[0.04, 0.04], [0.12, 0.05], [0.18, -0.04], [0.08, -0.04]], 0.24), [0, 0, 0], Y90), 14)],
    la1: [q('h4', placa([[-0.05, 0.02], [0.05, 0.02], [0.14, -0.34], [0.02, -0.4], [-0.06, -0.3]], 0.04))], la2: [q('h4', placa([[-0.05, 0.02], [0.05, 0.02], [0.06, -0.3], [-0.04, -0.4], [-0.14, -0.32]], 0.04))],
  }, telas: [tela('la1', 'cad', [0.05, 0.12, -0.44], [0.3, 0, -0.5]), tela('la2', 'cad', [-0.05, 0.12, -0.44], [-0.3, 0, -0.5], { r: 1.4 })] };
}
{ // El Guali: a question mark in somebody else's coat, and the coat is the shop
  const colores = ['a4', 'o4', 'u4', 'c4', 'v4', 'o4', 'u4', 'a4', 'c4'];
  const hoja = [q('c3', placa([[-0.04, 0.14], [0.3, 0.2], [0.62, 0.1], [0.66, -0.7], [0.6, -1.12], [0.42, -1.02], [0.3, -1.16], [0.14, -1.0], [0.0, -1.12], [-0.08, -0.5]], 0.05)), q('k1', mueve(placa([[0.0, 0.08], [0.56, 0.05], [0.6, -0.7], [0.54, -0.96], [0.04, -0.92], [-0.03, -0.5]], 0.03), [0, 0, 0.035]), 13),
    ...[0, 1, 2].flatMap(j => [q('o3', mueve(placa([[0.02, 0], [0.56, 0], [0.56, 0.045], [0.02, 0.045]], 0.03), [0, -0.2 - j * 0.29, 0.07]), 12), ...[0, 1, 2].flatMap(i => [q(colores[(j * 3 + i * 4) % 9], mueve(tubo(5, [[-0.1, 0.055], [0.05, 0.06], [0.08, 0.03]]), [0.12 + i * 0.17, -0.15 - j * 0.29, 0.1]), 0, 2), q('m2', mueve(tubo(4, [[0.07, 0.035], [0.12, 0.035]]), [0.12 + i * 0.17, -0.15 - j * 0.29, 0.1]), 14)])])];
  const brD = [q('c3', tubo(6, [[0.1, 0.12], [0.02, 0.17], [-0.2, 0.15], [-0.46, 0.15]]))], eslabon = Array.from({ length: 11 }, (_, i) => { const a = -2.4 + i * 0.48, c = Math.cos(a); return llano(i % 2 ? 'o3' : 'o4', bola(0.085, Math.sin(a) * 0.23, 0.52 - (c + 0.75) * 0.19, 0.12 + (c + 0.75) * 0.12), 13 + i % 2); }), sello = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, k = i % 2 ? 0.13 : 0.18; return [Math.sin(a) * k, Math.cos(a) * k]; });
  const joyas = [llano('o3', tubo(6, [[-0.41, 0.115], [-0.48, 0.115]]), 13), llano('n4', mueve(tubo(6, [[-0.02, 0.05], [0.02, 0.05]]), [0, -0.445, 0.11], [90, 0, 0]), 14), ...[-0.07, 0.0, 0.07].map((x, i) => llano(i % 2 ? 'o4' : 'o3', bola(0.045, x, -0.545, 0.1), 13 + i % 2))]; // a watch and three rings, too big on purpose
  RIG.guali = { talla: 1.1, cad: 1.12, tor: [0, 0.06, 0], cab: [0, 0.68, 0.2], hom: [0.31, 0.54, 0], bra: [0.45, 0.46], ing: [0.11, -0.05, 0], pie: [0.54, 0.5], tob: 0.1, piezas: {
    cad: [q('k2', tubo(6, [[-0.18, 0.17, 0.15], [0.08, 0.18, 0.15]])), q('c3', mueve(curva(placa([[-0.62, 0.16], [0.62, 0.16], [0.7, -0.4], [0.76, -0.84], [0.5, -0.74], [0.3, -0.92], [0.05, -0.76], [-0.2, -0.94], [-0.45, -0.74], [-0.76, -0.86], [-0.7, -0.4]], 0.05), 0.3), [0, 0, 0], [0, 180, 0]), 11)],
    tor: [q('c3', tubo(6, [[-0.02, 0.25, 0.21], [0.26, 0.31, 0.25, 0, -0.03], [0.52, 0.38, 0.27, 0, -0.05], [0.68, 0.2, 0.17]])), q('h4', tubo(4, [[0, 0.1, 0.18, 0, 0.06], [0.5, 0.16, 0.19, 0, 0.07], [0.66, 0.12, 0.13, 0, 0.06]]), 12), ...eslabon, llano('o3', mueve(placa(sello, 0.07), [0, 0.17, 0.35]), 13), llano('o4', mueve(tubo(6, [[-0.02, 0.085], [0.05, 0.075]]), [0, 0.17, 0.36], [90, 0, 0]), 14),
      ...[-1, 1].map(s => q('c4', mueve(placa([[0, 0], [0.22 * s, 0.02], [0.3 * s, 0.26], [0.1 * s, 0.3]], 0.05), [s * 0.07, 0.54, 0.12], [-14, s * 58, 0]), 13)), q('c4', mueve(placa([[-0.24, 0], [0.24, 0], [0.28, 0.28], [-0.28, 0.28]], 0.05), [0, 0.54, -0.2], [14, 0, 0]), 13)],
    cab: [q('p2', mueve(tubo(5, [[-0.26, 0.1], [0.12, 0.09]]), [0, 0, -0.06], [34, 0, 0])), q('p2', tubo(6, [[-0.06, 0.08, 0.08, 0, 0.09], [0.06, 0.14, 0.16, 0, 0.04], [0.28, 0.16, 0.18], [0.36, 0.14, 0.15]])), q('p3', tubo(4, [[0.1, 0.035, 0.06, 0, 0.22], [0.22, 0.025, 0.03, 0, 0.19]]), 13), q('k0', mueve(placa([[-0.21, 0.08], [-0.18, -0.04], [-0.04, -0.05], [0, 0.02], [0.04, -0.05], [0.18, -0.04], [0.21, 0.08]], 0.07), [0, 0.18, 0.18]), 14), ...[-0.11, 0.1].map(x => q('c4', mueve(placa([[-0.05, 0.02], [0.02, 0.05], [0.04, 0.02], [-0.03, -0.01]], 0.03), [x, 0.18, 0.22]), 14, 1)),
      llano('o4', mueve(placa([[-0.1, 0.035], [0.1, 0.055], [0.08, -0.015], [0, -0.035], [-0.07, -0.015]], 0.06), [0.01, 0.04, 0.19]), 14), ...[-1, 1].map(s => llano('o3', mueve(tubo(6, [[-0.02, 0.065], [0.02, 0.065]]), [s * 0.18, 0.05, 0.03], [0, 0, 90]), 13)), q('o3', mueve(placa([[-0.02, 0], [0.02, 0], [0.02, 0.04], [-0.02, 0.04]], 0.04), [0.04, 0.03, 0.205]), 14, 1), ...[q('u3', tubo(7, [[0.24, 0.2, 0.21], [0.4, 0.2, 0.21, 0, -0.01], [0.5, 0.1, 0.11, 0, -0.02]]), 12), q('u2', mueve(placa([[-0.19, 0], [-0.17, 0.2], [0, 0.3], [0.17, 0.2], [0.19, 0]], 0.05), [0, 0.27, 0.13], [96, 0, 0]), 11), q('c4', mueve(placa([[-0.07, -0.05], [0.07, -0.05], [0.05, 0.07], [-0.05, 0.07]], 0.05), [0, 0.38, 0.21], [-6, 0, 0]), 13)].map(p => ({ ...p, t: mueve(p.t, [0.02, 0.01, 0], [4, 34, -10]) }))],
    brD, anD: [q('c3', tubo(6, [[0.05, 0.14], [-0.2, 0.17], [-0.36, 0.19]])), q('c2', tubo(6, [[-0.32, 0.2], [-0.4, 0.205]]), 13), q('p2', tubo(5, [[-0.36, 0.07], [-0.46, 0.1, 0.09], [-0.58, 0.07]])), ...joyas], arD: hoja, arI: izq(hoja),
    muD: [q('k2', tubo(6, [[0.06, 0.14], [-0.3, 0.14], [-0.54, 0.11]]))], esD: [q('k2', tubo(6, [[0.04, 0.12], [-0.24, 0.14], [-0.36, 0.1]])), q('h4', tubo(6, [[-0.32, 0.085], [-0.5, 0.08]]), 13)], pieD: [q('h4', mueve(placa([[-0.13, -0.06], [0.24, -0.06], [0.25, 0], [0.08, 0.07], [-0.1, 0.08]], 0.17), [0, 0, 0], Y90)), q('a3', mueve(placa([[-0.18, -0.1], [0.34, -0.1], [0.34, -0.04], [-0.18, -0.04]], 0.25), [0, 0, 0], Y90), 13), q('a3', mueve(placa([[0.04, 0.05], [0.13, 0.06], [0.2, -0.04], [0.08, -0.04]], 0.22), [0, 0, 0], Y90), 14)],
  }, telas: [] };
}
{ // The cane cutter: a hump on legs, arms too long, and the sweet potato growing through him
  let nb = 0; const bulto = (r, l, at, rot) => [q('x2', mueve(tubo(5, [[-l, r * 0.35], [-l * 0.25, r], [l * 0.55, r * 0.72], [l, r * 0.12]]), at, rot), 12 + ++nb % 3, 1), q('x3', mueve(placa([[-r * 0.5, -l * 0.3], [r * 0.1, -l * 0.42], [r * 0.24, l * 0.4], [-r * 0.2, l * 0.62]], 0.03), [at[0] - r * 0.25, at[1] + 0.02, at[2] + r * 0.82], rot), 12 + nb % 3, 1)]; // dark flesh, one hard highlight
  const brote = (at, rot, l) => q('i4', mueve(punta(4, l * 0.2, -l), at, rot), 0, 2), raiz = (at, rot, l) => q('x2', mueve(punta(3, 0.06, l), at, rot), 13); // a shoot of the virus, lit from inside; a root on its way in
  RIG.z = { talla: 1, cad: 0.8, tor: [0, 0.05, 0], cab: [0, 0.72, 0.16], hom: [0.4, 0.62, 0], bra: [0.46, 0.5], ing: [0.14, -0.06, 0], pie: [0.4, 0.36], tob: 0.09, telas: [{ nom: 'lomo', de: 'tor', fija: true }, { nom: 'grande', de: 'tor', fija: true }, { nom: 'chico', de: 'cab', fija: true }], piezas: {
    cad: [q('z2', tubo(5, [[-0.18, 0.18, 0.15], [0.1, 0.21, 0.17]]))],
    tor: [q('z3', tubo(6, [[0, 0.21, 0.17], [0.26, 0.34, 0.28, 0, -0.05], [0.56, 0.46, 0.4, 0, -0.14], [0.8, 0.24, 0.22, 0, -0.08]])), q('z4', tubo(4, [[0.08, 0.13, 0.17, 0, 0.06], [0.56, 0.17, 0.2, 0, 0.1]]), 11), ...[0.22, 0.4].map(y => q('k0', mueve(placa([[-0.15, 0.03], [0, -0.03], [0.15, 0.03], [0, 0.015]], 0.03), [0, y, 0.25 + y * 0.08], [6, 0, 0]), 11)), q('z2', flecos(5, 0.21, 0.2, 0.02, 0.09), 12)],
    cab: [q('z4', tubo(5, [[-0.02, 0.1, 0.1, 0, 0.09], [0.1, 0.2, 0.2, 0, 0.02], [0.32, 0.2, 0.2], [0.46, 0.09, 0.11, 0.02, -0.02]])), q('z4', tubo(4, [[-0.18, 0.07, 0.06, 0.03, 0.14], [0.0, 0.12, 0.09, 0.01, 0.11]]), 13), q('k0', mueve(placa([[-0.2, 0], [0.2, 0.02], [0.2, 0.15], [-0.2, 0.13]], 0.05), [0, 0.12, 0.19]), 14), ...[-0.095, 0.1].map(x => q('r3', mueve(placa([[-0.055, 0], [0.055, 0.01], [0.045, 0.1], [-0.045, 0.09]], 0.05), [x, 0.135, 0.215]), 0, 2))],
    brD: [q('z3', tubo(4, [[0.1, 0.1], [0, 0.16], [-0.26, 0.13]])), q('z4', tubo(4, [[-0.16, 0.09], [-0.46, 0.075]]))],
    anD: [q('z4', tubo(4, [[0.04, 0.085], [-0.28, 0.12], [-0.46, 0.1]])), ...[-0.06, 0.06].map((x, i) => q('h4', mueve(punta(3, 0.06, 0.26), [x, -0.44, 0], [i * 8 - 14, 0, x * 170])))],
    muD: [q('z2', tubo(4, [[0.05, 0.13], [-0.4, 0.11]]))], esD: [q('z2', tubo(4, [[0.03, 0.11], [-0.16, 0.13]])), q('z3', tubo(4, [[-0.1, 0.075], [-0.36, 0.06]]))], pieD: [q('z3', mueve(tubo(4, [[-0.1, 0.07, 0.05], [0.2, 0.1, 0.04]]), [0, -0.04, 0], X90))],
    lomo: [...bulto(0.21, 0.3, [-0.24, 0.84, -0.22], [-24, 0, 28]), ...bulto(0.18, 0.25, [0.24, 0.8, -0.24], [-20, 0, -34]), ...bulto(0.17, 0.26, [0.02, 0.98, -0.26], [-30, 0, -4]), raiz([-0.36, 0.78, -0.1], [20, 0, 40], 0.34), raiz([0.36, 0.74, -0.1], [20, 0, -44], 0.32), raiz([0.0, 0.92, -0.06], [44, 0, 0], 0.26), brote([-0.2, 1.06, -0.24], [-20, 0, 24], 0.2), brote([0.1, 1.18, -0.36], [-26, 0, -18], 0.24)],
    grande: [...bulto(0.32, 0.46, [-0.34, 0.98, -0.34], [-30, 0, 38]), ...bulto(0.29, 0.42, [0.36, 0.94, -0.36], [-34, 0, -44]), ...bulto(0.27, 0.42, [0.04, 1.22, -0.36], [-26, 0, 6]), ...bulto(0.22, 0.3, [-0.1, 0.62, -0.52], [-70, 0, 10]), brote([-0.44, 1.36, -0.5], [-30, 0, 34], 0.32), brote([0.16, 1.6, -0.52], [-26, 0, -10], 0.36), brote([0.6, 1.24, -0.52], [-30, 0, -46], 0.28)],
    chico: [...bulto(0.12, 0.17, [0.02, 0.44, -0.08], [-20, 0, 10]), brote([0.06, 0.56, -0.12], [-16, 0, -16], 0.2), brote([-0.1, 0.46, -0.1], [-10, 0, 40], 0.16)],
  } };
}
{ // Three of them learnt to kill from afar. Same body, same gang; what they carry gives them away
  const z = RIG.z, con = (o, telas, piezas) => ({ ...z, ...o, telas: [...z.telas, ...telas.map(([nom, de]) => ({ nom, de, fija: true }))], piezas: { ...z.piezas, ...piezas } });
  RIG.honda = con({ manos: true }, [['mochila', 'tor'], ['piedra', 'arD'], ['trapo', 'cab']], { // he dropped out of the UASD, but not of the protest: a backpack, a shirt round his face, a stone
    tor: [q('z3', tubo(6, [[0, 0.2, 0.16], [0.3, 0.29, 0.22], [0.6, 0.38, 0.24], [0.76, 0.2, 0.17]])), llano('n4', mueve(placa([[-0.17, -0.09], [0.17, -0.09], [0.17, 0.09], [-0.17, 0.09]], 0.04), [0, 0.42, 0.27], [-6, 0, 0]), 13)],
    mochila: [negro(tubo(5, [[-0.06, 0.3, 0.2, 0, -0.34], [0.5, 0.36, 0.24, 0, -0.38], [0.74, 0.26, 0.17, 0, -0.34]])), llano('n4', mueve(tubo(6, [[0, 0.09], [0.5, 0.09]]), [0.16, 0.6, -0.4], [-10, 0, -20]), 14), llano('x2', tubo(5, [[0.05, 0.2, 0.07, 0, -0.6], [0.3, 0.22, 0.07, 0, -0.63]]), 13), ...[-0.2, 0.2].map(x => negro(mueve(placa([[-0.05, 0], [0.05, 0], [0.05, 0.62], [-0.05, 0.62]], 0.05), [x, 0.1, 0.24], [-4, 0, 0])))],
    trapo: [q('z3', tubo(6, [[-0.2, 0.1, 0.12, 0, 0.1], [-0.02, 0.21, 0.23, 0, 0.03], [0.13, 0.225, 0.235, 0, 0.01]]), 12), q('z3', tubo(6, [[0.28, 0.235, 0.235], [0.44, 0.2, 0.21, 0, -0.01], [0.53, 0.09, 0.1, 0, -0.02]]), 12), q('z4', mueve(placa([[0, 0.05], [0.34, 0.16], [0.24, -0.02], [0.38, -0.14], [0, -0.06]], 0.05), [0.12, 0.2, -0.22], [0, 40, 0]), 13)],
    piedra: [llano('g4', tubo(5, [[-0.17, 0.08], [-0.05, 0.2], [0.1, 0.17], [0.18, 0.07]]), 14)] });
  RIG.bachatero = con({ manos: true }, [['guitarra', 'tor'], ['sombrero', 'cab'], ['cuello', 'tor']], { // he died halfway through the song: hat, open collar, and a guitar as wide as he is
    tor: [q('z3', tubo(6, [[0, 0.21, 0.17], [0.3, 0.3, 0.22], [0.62, 0.4, 0.24], [0.76, 0.2, 0.17]])), q('z4', mueve(placa([[-0.13, 0.32], [0.13, 0.32], [0.03, -0.3], [-0.03, -0.3]], 0.05), [0, 0.42, 0.25], [-4, 0, 0]), 11), llano('o4', mueve(placa([[-0.06, 0], [0, -0.09], [0.06, 0], [0, 0.07]], 0.05), [0, 0.38, 0.3]), 14)],
    cuello: [-1, 1].map(s => llano('n4', mueve(placa(pts([[0.02, 0.05], [0.24, 0.24], [0.4, 0.02], [0.1, -0.2]], s), 0.05), [s * 0.06, 0.62, 0.22], [-20, s * 16, 0]), 13)),
    sombrero: [negro(mueve(ala([0.5, 0.48, 0.46, 0.5, 0.52, 0.48, 0.5, 0.52, 0.5, 0.46, 0.48, 0.5], 0.06, (x, z) => 0.5 * x * x), [0, 0.37, -0.03], [-20, 0, 8])), negro(mueve(tubo(7, [[0, 0.23, 0.25], [0.2, 0.2, 0.22], [0.27, 0.1, 0.15]]), [0, 0.37, 0], [-20, 0, 8])), llano('c3', mueve(tubo(7, [[0.03, 0.238, 0.258], [0.1, 0.228, 0.248]]), [0, 0.37, 0], [-20, 0, 8]), 13)],
    guitarra: [llano('y3', mueve(tubo(8, [[-0.08, 0.27, 0.27], [0.08, 0.27, 0.27]]), [-0.2, 0.06, 0.4], [82, 0, 24]), 14), llano('y3', mueve(tubo(8, [[-0.08, 0.2, 0.2], [0.08, 0.2, 0.2]]), [0.08, 0.18, 0.41], [82, 0, 24]), 14), negro(mueve(tubo(7, [[0.075, 0.08], [0.1, 0.08]]), [0.04, 0.16, 0.41], [82, 0, 24])), negro(mueve(placa([[0, -0.045], [0.78, -0.04], [0.82, -0.09], [1.02, -0.07], [1.0, 0.09], [0.8, 0.07], [0, 0.045]], 0.07), [0.12, 0.2, 0.45], [0, 4, 24]))] });
  RIG.dembow = con({ manos: true, hom: [0.46, 0.6, 0] }, [['cadena', 'tor'], ['gorro', 'cab'], ['pistola', 'arD']], { // buried in the clothes of the video: a jacket like a mattress, trousers on their way down, and he shoots sideways
    tor: [[0, 0.36, 0.3], [0.21, 0.42, 0.34], [0.42, 0.46, 0.36], [0.62, 0.4, 0.31]].map(([y, a, b], i) => q('z3', tubo(7, [[y - 0.03, a * 0.8, b * 0.8], [y + 0.04, a, b], [y + 0.15, a, b], [y + 0.21, a * 0.82, b * 0.82]]), 2 + (i % 2) * 9)),
    cadena: [...Array.from({ length: 9 }, (_, i) => { const a = -1.5 + i * 0.375, c = Math.cos(a); return llano(i % 2 ? 'o3' : 'o4', bola(0.07, Math.sin(a) * 0.3, 0.72 - c * 0.34, 0.14 + c * 0.28), 13 + i % 2); }), llano('o4', mueve(placa([[-0.13, 0], [0, -0.15], [0.13, 0], [0, 0.12]], 0.07), [0, 0.26, 0.47]), 14)],
    cad: [negro(tubo(6, [[-0.34, 0.3, 0.24], [0.06, 0.27, 0.22]])), llano('n4', tubo(6, [[0.02, 0.28, 0.23], [0.1, 0.28, 0.23]]), 13)], muD: [negro(tubo(5, [[0.0, 0.17], [-0.4, 0.17]]))], esD: [negro(tubo(5, [[0.03, 0.17], [-0.26, 0.2], [-0.34, 0.15]]))], pieD: [llano('n4', mueve(placa([[-0.16, -0.09], [0.3, -0.09], [0.32, 0], [0.12, 0.12], [-0.14, 0.12]], 0.24), [0, 0, 0], Y90), 13)],
    brD: [q('z3', tubo(6, [[0.12, 0.12], [0.04, 0.24], [-0.16, 0.24], [-0.22, 0.18]])), q('z3', tubo(6, [[-0.2, 0.17], [-0.28, 0.22], [-0.42, 0.21], [-0.48, 0.16]]), 11)], anD: [q('z3', tubo(6, [[0.04, 0.17], [-0.06, 0.21], [-0.22, 0.2], [-0.3, 0.14]])), q('z4', tubo(5, [[-0.28, 0.08], [-0.42, 0.12], [-0.54, 0.09]]), 13)],
    gorro: [negro(tubo(7, [[-0.14, 0.13, 0.14, 0, 0.05], [0.0, 0.215, 0.225, 0, 0.02], [0.12, 0.222, 0.232]])), q('z3', mueve(tubo(7, [[0.27, 0.235, 0.242], [0.46, 0.21, 0.22], [0.57, 0.1, 0.11]]), [0, 0.02, 0], [-4, 0, 6]), 13), q('z2', mueve(placa([[-0.2, 0], [-0.17, 0.22], [0, 0.3], [0.17, 0.22], [0.2, 0]], 0.05), [0.03, 0.34, 0.14], [96, 26, 8]), 12)],
    pistola: [llano('g4', mueve(placa([[-0.1, 0.12], [0.5, 0.12], [0.5, -0.02], [0.08, -0.03], [0.02, -0.26], [-0.12, -0.26], [-0.08, 0]], 0.1), [0, 0, 0], Y90), 14)] });
  RIG.escupe = con({}, [['buche', 'tor'], ['fauces', 'cab']], { // swollen with sap from the belly to the jaw
    buche: [q('z4', tubo(6, [[-0.1, 0.22, 0.2, 0, 0.1], [0.12, 0.44, 0.42, 0, 0.2], [0.36, 0.42, 0.4, 0, 0.22], [0.58, 0.26, 0.26, 0, 0.16]]), 11), ...[-0.2, 0.02, 0.22].map((x, i) => q('x3', mueve(placa([[0, -0.22], [0.05, 0], [0, 0.24], [-0.05, 0.02]], 0.05), [x, 0.2 + i * 0.03, 0.62 - x * x * 1.6], [-6, x * 90, x * 60]), 12, 1)), q('z4', tubo(6, [[0.56, 0.24, 0.24, 0, 0.12], [0.76, 0.3, 0.28, 0, 0.16], [0.94, 0.22, 0.2, 0, 0.16]]), 13), q('x3', bola(0.13, -0.24, 0.78, 0.24), 14), q('x3', bola(0.11, 0.24, 0.7, 0.3), 14)],
    fauces: [q('z4', mueve(tubo(5, [[0, 0.16, 0.08], [0.34, 0.15, 0.06]]), [0, -0.1, 0.06], [128, 0, 0]), 11), q('i4', mueve(tubo(5, [[-0.02, 0.12, 0.1], [0.16, 0.1, 0.09]]), [0, -0.08, 0.12], [100, 0, 0]), 0, 2), ...[-0.1, 0, 0.1].map(x => q('h4', mueve(punta(3, 0.035, 0.14), [x, 0.06, 0.25]), 14)), q('i4', mueve(punta(4, 0.05, 0.34), [0.03, -0.2, 0.3]), 0, 2)] });
  RIG.fusil = con({ manos: true, agarre: [0.03, 0, 0.62] }, [['rifle', 'arD'], ['gorra', 'cab'], ['correa', 'tor']], { // the night watchman never handed in the rifle
    rifle: [q('g3', mueve(tubo(5, [[0.1, 0.055], [1.35, 0.045]]), [0, 0.05, 0], X90)), q('m2', mueve(placa([[-0.5, 0.0], [-0.5, -0.2], [-0.1, -0.1], [0.8, -0.05], [0.8, 0.06], [-0.1, 0.1]], 0.1), [0, 0, 0], Y90)), q('g4', mueve(placa([[1.3, 0.02], [1.72, 0.05], [1.3, 0.1]], 0.04), [0, 0, 0], Y90), 14), q('k1', mueve(tubo(6, [[0.72, 0.09], [0.98, 0.13]]), [0, -0.12, 0], X90), 13), q('o4', mueve(tubo(6, [[0.98, 0.115], [1.0, 0.115]]), [0, -0.12, 0], X90), 0, 2)],
    gorra: [q('z2', tubo(7, [[0.3, 0.22, 0.22], [0.4, 0.23, 0.23]]), 12), q('z3', tubo(7, [[0.4, 0.23, 0.23], [0.5, 0.34, 0.34, 0, 0.02], [0.56, 0.3, 0.3, 0, 0.0]]), 11), q('k1', mueve(placa([[-0.22, 0], [-0.18, 0.16], [0, 0.23], [0.18, 0.16], [0.22, 0]], 0.05), [0, 0.32, 0.15], [104, 0, 0]), 13), q('o4', mueve(placa([[-0.06, -0.05], [0.06, -0.05], [0, 0.09]], 0.05), [0, 0.44, 0.31], [16, 0, 0]), 14, 1)],
    correa: [q('k1', curva(placa([[-1.2, 0.5], [1.2, -0.02], [1.2, -0.12], [-1.2, 0.4]], 0.05), 0.4, 0.95).map((v, i) => i % 3 === 1 ? v + 0.2 : v), 13), q('o3', mueve(placa([[-0.07, -0.07], [0.07, -0.07], [0.07, 0.07], [-0.07, 0.07]], 0.05), [0, 0.42, 0.44]), 14)] });
}

// ---- The poses: strong keys and quick changes between them ----------------------------------------
// A blow is three keys: it winds up until 0.3, crosses between 0.3 and 0.5, and holds. drawHero fits
// those marks to the real ones of the fight.
const POSES = {};
const seco = u => 1 - (1 - u) ** 3, lanza = u => u * u; // out like a whip; slow, then all at once
const vuelta = G => pose(G, { gir: 360 }); // a spin ends facing where it began
const golpe = (G, A, B, C, fin = G) => [[0, G], [0.22, A, seco], [0.3, A], [0.4, B, lanza], [0.5, C, seco], [0.72, C], [1, fin]];
const toma = (G, A, B) => [[0, G], [0.14, A, seco], [0.3, B, seco], [0.55, pose(A, {})], [1, G]]; // a shot: aim, kick, settle
{ const G = pose(null, { cad: [0, 0, 0, -2, -6, 0], tor: [-3, -4, 0], cab: [-6, 6, 3], maD: [-95, 0.84, 2.02], arD: [98, 11, 0, 1], maI: [82, 0.88, 0.92], arI: [60, -74, 0, 1], piD: [-0.27, 0, -0.06, 0, -26], piI: [0.27, 0, 0.1, 0, 22] });
  const herido = pose(G, { cad: [0, -0.12, -0.25, -12, -10, 8], tor: [-26, 0, 10], cab: [26, -10, -14], maD: [-110, 1.1, 1.6], arD: [-130, 40, 0], maI: [100, 1.05, 1.7], arI: [80, 50], piD: [-0.3, 0, -0.5, 20, -20], piI: [0.3, 0.22, 0.3, -30, 8], esc: [1.06, 0.92, 1.02] });
  const dash = pose(G, { cad: [0, -0.42, 0.3, 44, 0, 0], tor: [26, 0, 0], cab: [-56, 0, 0], maD: [-158, 1.0, 1.0], arD: [-176, 8, 90, 1.2], maI: [150, 0.9, 1.05], arI: [170, 0], piD: [-0.18, 0.28, -1.1, 70, -6], piI: [0.2, 0.02, 0.7, -10, 4], aire: [0, 0.4, -4], esc: [0.92, 0.9, 1.3] });
  const cielo = pose(G, { cad: [0, 0.06, 0, -8, 0, 0], tor: [-16, 0, 0], cab: [-34, 0, 0], maD: [-16, 0.3, 2.75], arD: [0, 86, 0, 1.35], maI: [110, 0.95, 1.3], arI: [130, -10], piD: [-0.36, 0, -0.1, 0, -30], piI: [0.36, 0, 0.12, 0, 20], esc: [0.96, 1.08, 0.96], aire: [0, 1.2, 0] });
  const bebe = pose(G, { cad: [0, 0, 0, -6, -10, 0], tor: [-20, 0, 0], cab: [-34, 0, 0], maD: [-86, 0.95, 1.0], arD: [-92, -52, 0], maI: [13, 0.5, 2.46], arI: [196, -34], otra: 1, piD: [-0.38, 0, -0.1, 0, -30], piI: [0.38, 0, 0.14, 0, 20] });
  POSES.sword = { G, zancada: [0.95, 0.6, 0.17, 12],
    idle: [[0, G], [0.5, pose(G, { cad: [0, 0.02, 0, -2, -6, 0], tor: [-5, -4, 0], cab: [-8, 8, 3], maD: [-95, 0.84, 2.06], maI: [82, 0.88, 0.95] })], [1, G]],
    run: pose(G, { cad: [0, -0.1, 0, 16, 0, 0], tor: [22, 0, 0], cab: [-28, 0, 0], maD: [-128, 0.95, 1.05], arD: [-168, -2, 70, 1], maI: [44, 0.62, 1.35], arI: [18, 8], aire: [0, 0.3, -1.8] }),
    m1: golpe(G, pose(G, { cad: [0, -0.16, -0.1, 4, -48, 0], tor: [4, -38, -6], cab: [-4, 8, 0], maD: [-150, 0.72, 1.95], arD: [-215, 30, 90], maI: [50, 0.5, 1.25], piD: [-0.3, 0, -0.5, 20, -40], piI: [0.26, 0, 0.34, 0, 6] }),
      pose(G, { cad: [0, -0.22, 0.2, 10, 0, 0], tor: [20, 6, 0], cab: [-14, 0, 0], maD: [-20, 1.12, 1.4], arD: [-10, -4, 90, 1.25], maI: [60, 0.7, 1.2], piD: [-0.3, 0, -0.5, 40, -30], piI: [0.28, 0, 0.6, 0, 6], aire: [-1.5, 0.3, -1] }),
      pose(G, { cad: [0, -0.2, 0.24, 12, 22, 0], tor: [22, 30, 6], cab: [-14, -6, 0], maD: [70, 0.9, 1.15], arD: [100, -10, 90, 1.12], maI: [92, 0.75, 1.15], arI: [70, 0], piD: [-0.3, 0, -0.46, 44, -20], piI: [0.28, 0, 0.66, 0, 6], aire: [1, 0.2, -1] })),
    m2: golpe(G, pose(G, { cad: [0, -0.2, 0.12, 8, 34, 0], tor: [8, 36, 6], cab: [-8, 0, 0], maD: [92, 0.66, 1.75], arD: [150, 28, -90], maI: [70, 0.7, 1.1], piI: [0.28, 0, 0.55, 0, 6], piD: [-0.3, 0, -0.4, 34, -20] }),
      pose(G, { cad: [0, -0.2, 0.26, 12, 0, 0], tor: [18, 0, 0], cab: [-14, 0, 0], maD: [-5, 1.12, 1.42], arD: [-5, 0, -90, 1.25], piI: [0.28, 0, 0.66, 0, 6], piD: [-0.3, 0, -0.46, 40, -20], aire: [1.5, 0.3, -1] }),
      pose(G, { cad: [0, -0.14, 0.2, 8, -30, 0], tor: [14, -36, -6], cab: [-8, 6, 0], maD: [-100, 1.05, 1.5], arD: [-125, 12, -90, 1.1], maI: [20, 0.8, 1.2], piI: [0.28, 0, 0.6, 0, 6], piD: [-0.32, 0, -0.46, 30, -30], aire: [-1, 0.2, -1] })),
    m3: golpe(G, pose(G, { cad: [0, -0.36, -0.05, 14, -50, 0], tor: [22, -40, 0], cab: [-20, 10, 0], maD: [-140, 0.85, 1.0], arD: [-200, -4, 90], gir: -30 }),
      pose(G, { cad: [0, -0.32, 0.05, 10, 0, 0], tor: [12, 0, 0], maD: [-70, 1.25, 1.15], arD: [-80, 0, 90, 1.35], maI: [84, 1.0, 1.25], arI: [90, 0], gir: 170, aire: [0, 0.6, -2.4], piD: [-0.42, 0, -0.2, 0, -30], piI: [0.42, 0, 0.2, 0, 20] }),
      pose(G, { cad: [0, -0.3, 0.1, 12, 20, 0], tor: [18, 24, 0], maD: [30, 1.05, 1.1], arD: [50, -6, 90, 1.2], maI: [100, 0.9, 1.2], arI: [110, 0], gir: 372, aire: [1.6, 0.4, -1], piD: [-0.4, 0, -0.5, 40, -20], piI: [0.4, 0, 0.5, 0, 10], esc: [1.05, 0.94, 1.05] }), vuelta(G)),
    tiro: toma(G, pose(G, { cad: [0, -0.12, 0.05, 4, -58, 0], tor: [2, -30, 0], cab: [0, 2, 0], maI: [4, 1.02, 1.62], arI: [0, 2, 0], maD: [-130, 0.8, 1.2], arD: [-170, -20, 60], piD: [-0.3, 0, -0.45, 10, -50], piI: [0.24, 0, 0.42, 0, 4] }), pose(G, { cad: [0, -0.1, -0.16, -10, -58, 0], tor: [-18, -26, 0], cab: [-10, 0, 0], maI: [8, 0.72, 1.9], arI: [4, 40, 0], maD: [-130, 0.85, 1.1], arD: [-170, -30, 60], piD: [-0.3, 0, -0.5, 0, -50], piI: [0.24, 0.06, 0.4, -20, 4] })),
    Q: [[0, G], [0.12, pose(G, { cad: [0, -0.14, -0.1, -6, -50, 0], tor: [-14, -30, 0], maD: [-160, 0.8, 2.15], arD: [-190, 60, 30] }), seco], [0.34, pose(G, { cad: [0, -0.42, 0.42, 26, 10, 0], tor: [30, 14, 0], cab: [-36, 0, 0], maD: [0, 1.3, 1.1], arD: [0, -14, 0, 1.45], maI: [140, 0.7, 1.3], arI: [160, 10], piI: [0.24, 0, 0.95, 0, 4], piD: [-0.26, 0, -0.85, 50, -20], aire: [0, 0.4, -2.6] }), lanza], [0.7, pose(G, { cad: [0, -0.4, 0.4, 24, 10, 0], tor: [28, 14, 0], cab: [-34, 0, 0], maD: [4, 1.2, 1.05], arD: [4, -16, 0, 1.1], maI: [140, 0.7, 1.3], arI: [160, 10], piI: [0.24, 0, 0.95, 0, 4], piD: [-0.26, 0, -0.85, 50, -20] })], [1, G]],
    W: [[0, pose(G, { maI: [10, 0.6, 1.25], arI: [0, 0] })], [0.12, pose(G, { cad: [0, -0.28, 0.2, 16, -50, 0], tor: [16, -20, 0], cab: [-10, 0, 0], maI: [0, 1.25, 1.42], arI: [0, 0, 0, 1.15], maD: [-140, 0.9, 1.3] }), seco], [0.34, pose(G, { cad: [0, -0.2, -0.35, -14, -50, 0], tor: [-24, -20, 0], cab: [-16, 0, 0], maI: [10, 0.68, 2.0], arI: [6, 54], maD: [-120, 1.0, 1.0], piD: [-0.32, 0, -0.75, 10, -40], piI: [0.3, 0.14, 0.45, -30, 8] }), seco], [0.6, pose(G, { cad: [0, -0.2, -0.25, -8, -50, 0], tor: [-14, -20, 0], maI: [10, 0.75, 1.8], arI: [6, 36], piD: [-0.32, 0, -0.7, 10, -40] })], [1, G]],
    E: [[0, G], [0.22, pose(G, { cad: [0, -0.4, -0.05, 20, -40, 0], tor: [30, -30, 0], cab: [-30, 0, 0], maD: [-130, 0.95, 0.55], arD: [-175, -14, 90] }), seco], [0.5, pose(G, { cad: [0, -0.5, 0.3, 26, 20, 0], tor: [34, 24, 0], cab: [-40, 0, 0], maD: [20, 1.25, 0.5], arD: [34, -6, 90, 1.3], piI: [0.28, 0, 0.8, 0, 6], piD: [-0.3, 0, -0.6, 44, -20] }), lanza], [0.75, pose(G, { cad: [0, -0.45, 0.28, 24, 24, 0], tor: [32, 28, 0], cab: [-40, 0, 0], maD: [50, 1.1, 0.6], arD: [70, -4, 90, 1.1], piI: [0.28, 0, 0.8, 0, 6], piD: [-0.3, 0, -0.6, 44, -20] })], [1, G]],
    R: [[0, G], [0.16, pose(G, { cad: [0, -0.45, 0, 24, 0, 0], tor: [34, 0, 0], maD: [-40, 0.6, 0.8], arD: [-20, -50, 0], esc: [1.06, 0.9, 1.06] }), seco], [0.36, cielo, seco], [0.72, cielo], [0.84, pose(G, { cad: [0, -0.2, 0.2, 14, -10, 0], tor: [16, 0, 0], cab: [-10, 0, 0], maD: [-2, 1.2, 1.75], arD: [0, 4, 0, 1.15], piI: [0.28, 0, 0.6, 0, 6] }), seco], [1, G]],
    dash: [[0, G], [0.12, dash, seco], [0.72, dash], [1, G]], beber: [[0, G], [0.2, bebe, seco], [0.8, pose(bebe, { cab: [-40, 0, 0], tor: [-24, 0, 0] })], [1, G]], herido: [[0, herido], [0.35, herido], [1, G]], caido: [[0, herido], [1, pose(herido, { cab: [-20, 30, 0], maD: [-85, 1.1, 1.5], arD: [-60, 10, 0], maI: [80, 1.1, 1.6], piD: [-0.4, 0, -0.1, -30, -40], piI: [0.4, 0, 0.1, -30, 30] })]] };
}
{ // El Uasdiano: both hands on the crossbow, always about to run
  const G = pose(null, { cad: [0, -0.06, 0, 0, -10, 0], tor: [4, -8, 0], cab: [0, -14, 0], maD: [-40, 0.5, 1.46], arD: [-72, 0, 74, 1], maI: [20, 0.6, 1.3], piD: [-0.42, 0, 0.0, 0, -40], piI: [0.42, 0, 0.12, 0, 26], apo: 0.55 });
  const apunta = pose(G, { cad: [0, -0.1, 0, 4, -52, 0], tor: [4, -22, 0], cab: [0, 2, 8], maD: [-4, 0.42, 1.74], arD: [0, 0, 0], piD: [-0.22, 0, -0.5, 14, -50], piI: [0.2, 0, 0.42, 0, 4] });
  const retro = pose(apunta, { cad: [0, -0.1, -0.1, -4, -52, 0], tor: [-8, -20, 0], maD: [-10, 0.24, 1.8], arD: [0, 15, 0] });
  const rodilla = pose(apunta, { cad: [0, -0.55, 0, 2, -56, 0], tor: [6, -20, 0], maD: [-4, 0.5, 1.72], arD: [0, 1, 0, 1.1], piD: [-0.24, 0, -0.55, 60, -20], piI: [0.22, 0, 0.55, 0, 4] });
  const herido = pose(G, { cad: [0, -0.1, -0.25, -16, 0, -8], tor: [-28, 0, -8], cab: [24, 12, 12], maD: [-80, 0.9, 1.5], arD: [-60, 40, 30], maI: [100, 0.8, 1.7], apo: 0, piD: [-0.24, 0, -0.5, 10, -20], piI: [0.24, 0.35, 0.4, -40, 8], esc: [1.05, 0.94, 1] });
  const dash = pose(G, { cad: [0, -0.5, 0.35, 58, 0, 0], tor: [20, 0, 0], cab: [-70, 0, 0], maD: [-150, 0.7, 1.1], arD: [-176, 4, 0], maI: [165, 0.8, 1.1], apo: 0, piD: [-0.1, 0.5, -1.5, 80, 0], piI: [0.12, 0.1, 0.95, -15, 0], aire: [0, 0.4, -4.5], esc: [0.88, 0.9, 1.35] });
  const salto = pose(apunta, { cad: [0, 0.1, -0.1, -10, -30, 0], tor: [22, -14, 0], cab: [-10, 0, 0], maD: [-6, 0.55, 1.5], arD: [0, -6, 0], piD: [-0.22, 0.75, 0.35, -20, -10], piI: [0.24, 0.55, 0.6, -34, 8], alt: 0.35, aire: [0, 0.4, 2.6] });
  const paro = pose(G, { cad: [0, 0.02, 0, -6, 0, 0], tor: [-14, 0, 0], cab: [-20, 0, 0], maD: [-26, 0.3, 2.5], arD: [66, 4, 0, 1.1], piD: [-0.36, 0, -0.1, 0, -30], piI: [0.36, 0, 0.1, 0, 20], esc: [0.95, 1.1, 0.95], aire: [0, 1.4, 0] });
  const bebe = pose(G, { cad: [0, 0, 0, -4, -10, 0], tor: [-14, 0, 0], cab: [-28, 0, 0], maD: [-80, 0.5, 1.05], arD: [-60, -50, 0], maI: [10, 0.4, 2.12], arI: [190, 30], otra: 1, apo: 0 });
  const pal1 = pose(G, { cad: [0, -0.1, 0, 10, 4, 0], tor: [18, 4, 0], maD: [-34, 0.4, 1.25], arD: [38, 48, 0], maI: [14, 0.72, 1.72], apo: 0 }), pal2 = pose(pal1, { cad: [0, -0.16, 0, 14, 16, 0], tor: [24, 14, 0], maD: [-34, 0.42, 1.2], arD: [38, 40, 0], maI: [60, 0.35, 1.1] });
  POSES.archer = { G, zancada: [1.15, 0.72, 0.13, 16], idle: [[0, G], [0.5, pose(G, { cad: [0, -0.03, 0, 0, -10, 0], tor: [2, -8, 0], maD: [-40, 0.5, 1.5], arD: [-72, 2, 74] })], [1, G]],
    run: pose(G, { cad: [0, -0.16, 0, 24, 0, 0], tor: [24, 0, 0], cab: [-42, 0, 0], maD: [-96, 0.62, 1.12], arD: [-58, -12, 24], maI: [28, 0.2, 1.25], apo: 0, aire: [0, 0.35, -2.6] }),
    m1: golpe(G, pose(G, { cad: [0, -0.12, -0.05, 6, -44, 0], tor: [8, -34, 0], maD: [-70, 0.5, 1.55], arD: [-46, 16, 0] }), pose(G, { cad: [0, -0.16, 0.2, 14, 0, 0], tor: [18, 6, 0], maD: [0, 0.75, 1.45], arD: [150, 0, 0, 1.1], piI: [0.2, 0, 0.62, 0, 6] }), pose(G, { cad: [0, -0.16, 0.24, 14, 26, 0], tor: [18, 30, 0], cab: [-10, -8, 0], maD: [24, 0.72, 1.4], arD: [220, 0, 0], piI: [0.2, 0, 0.66, 0, 6], piD: [-0.22, 0, -0.5, 44, -20] })),
    m2: golpe(G, pose(G, { cad: [0, -0.14, 0.1, 10, 30, 0], tor: [12, 34, 0], maD: [40, 0.6, 1.55], arD: [236, 14, 0] }), pose(G, { cad: [0, -0.16, 0.24, 14, 0, 0], tor: [18, 0, 0], maD: [0, 0.78, 1.45], arD: [170, 0, 0, 1.1], piI: [0.2, 0, 0.62, 0, 6] }), pose(G, { cad: [0, -0.14, 0.2, 10, -34, 0], tor: [14, -36, 0], cab: [-8, 8, 0], maD: [-46, 0.7, 1.45], arD: [92, 6, 0], piI: [0.2, 0, 0.6, 0, 6], piD: [-0.24, 0, -0.5, 40, -30] })),
    m3: golpe(G, pose(G, { cad: [0, -0.04, -0.05, -8, -20, 0], tor: [-6, -14, 0], maD: [-60, 0.6, 1.5], arD: [-40, 20, 0], piD: [-0.14, 0.95, 0.4, -10, 0], apo: 0, maI: [80, 0.7, 1.6] }), pose(G, { cad: [0, 0.02, 0.15, -26, 10, 0], tor: [-20, 10, 0], cab: [10, 0, 0], maD: [-110, 0.8, 1.4], arD: [-90, 10, 0], maI: [120, 0.8, 1.5], piD: [-0.04, 1.25, 1.55, -70, 0], piI: [0.16, 0, 0.05, 0, 30], apo: 0, aire: [0, 0.2, 1.4] }), pose(G, { cad: [0, 0, 0.1, -22, 30, 0], tor: [-16, 16, 0], cab: [6, -10, 0], maD: [-120, 0.8, 1.35], arD: [-100, 6, 0], maI: [130, 0.8, 1.5], piD: [0.3, 1.05, 1.4, -60, 20], piI: [0.16, 0, 0.05, 0, 40], apo: 0 })),
    tiro: [[0, apunta], [0.1, apunta], [0.24, retro, seco], [0.7, apunta], [1, pose(apunta, {})]], Q: [[0, rodilla], [0.08, rodilla], [0.24, pose(rodilla, { cad: [0, -0.5, -0.16, -10, -56, 0], tor: [-16, -20, 0], maD: [-10, 0.24, 1.85], arD: [0, 26, 0], esc: [1.02, 0.97, 1.02] }), seco], [0.65, rodilla], [1, G]],
    recarga: [[0, G], [0.12, pal1, seco], [0.32, pal2, lanza], [0.44, pal1, seco], [0.64, pal2, lanza], [0.76, pose(pal1, { maI: [4, 0.62, 1.62], arD: [30, 30, 0] }), seco], [0.88, pose(pal1, { maI: [10, 0.42, 1.5], arD: [20, 12, 0] }), lanza], [1, G]],
    W: [[0, salto], [0.8, salto], [1, G]], E: [[0, G], [0.25, pose(G, { cad: [0, -0.1, -0.1, -4, 24, 0], tor: [-6, 24, 0], maD: [-100, 0.6, 1.25], arD: [-80, 10, 0], maI: [150, 0.7, 1.5], apo: 0 }), seco], [0.5, pose(G, { cad: [0, -0.3, 0.3, 20, -34, 0], tor: [24, -24, 0], cab: [-20, 0, 0], maD: [-120, 0.7, 1.2], arD: [-100, 20, 0], maI: [2, 1.15, 1.2], apo: 0, piI: [0.2, 0, 0.75, 0, 4], piD: [-0.24, 0, -0.6, 46, -20] }), lanza], [1, G]],
    R: [[0, G], [0.2, pose(G, { cad: [0, -0.4, 0, 20, 0, 0], tor: [26, 0, 0], maD: [-20, 0.5, 0.9], arD: [50, -20, 0] }), seco], [0.45, paro, seco], [0.8, paro], [1, G]], dash: [[0, G], [0.12, dash, seco], [0.75, dash], [1, G]], beber: [[0, G], [0.2, bebe, seco], [0.8, bebe], [1, G]], herido: [[0, herido], [0.35, herido], [1, G]], caido: [[0, herido], [1, pose(herido, { cab: [-10, 30, 0], maD: [-85, 0.9, 1.5], arD: [-120, 10, 40], piD: [-0.3, 0, -0.1, -30, -30], piI: [0.34, 0, 0.1, -30, 30] })]] };
}
const zurda = p => { const o = Float32Array.from(p), s = (i, j, n) => { for (let k = 0; k < n; k++) { o[i + k] = p[j + k]; o[j + k] = p[i + k]; } }; s(12, 15, 3); s(18, 22, 4); s(26, 31, 5); for (const i of [0, 4, 5, 7, 8, 10, 11, 12, 15, 18, 20, 22, 24, 26, 30, 31, 35, 36]) o[i] *= -1; return o; }; // a pose in the mirror; only a spin keeps its way round
{ // La Masa: he does not swing, he falls on things
  const G = pose(null, { cad: [0, -0.1, 0, 0, -16, 0], tor: [4, -12, 0], cab: [-2, 6, 0], maD: [-100, 1.3, 1.0], arD: [-128, 42, 0, 1], maI: [44, 1.12, 1.02], arI: [14, 2, 0, 1], piD: [-0.5, 0, -0.26, 0, -30], piI: [0.5, 0, 0.26, 0, 20] });
  const herido = pose(G, { cad: [0, -0.1, -0.2, -8, 0, 5], tor: [-18, 0, 8], cab: [22, -10, -8], maD: [-105, 1.4, 1.4], arD: [-120, 30, 0], maI: [100, 1.35, 1.4], arI: [90, 40], esc: [1.05, 0.94, 1.02] });
  const plancha = pose(G, { cad: [0, 0.2, 0, 74, 0, 0], tor: [-6, 0, 0], cab: [-56, 0, 0], maD: [-72, 1.5, 1.4], arD: [-80, 6, 0], maI: [72, 1.5, 1.4], arI: [80, 6], piD: [-0.4, 0.9, -1.1, 70, -10], piI: [0.4, 0.9, -1.1, 70, 10], aire: [0, 2, 0] });
  const tope = pose(plancha, { cad: [0, 0.12, 0.3, 66, 0, 0], tor: [6, 0, 0], cab: [-64, 0, 0], maD: [-24, 1.55, 1.35], arD: [-50, 0, 0], maI: [24, 1.55, 1.35], arI: [40, 0], piD: [-0.28, 0.55, -1.15, 70, 0], piI: [0.28, 0.7, -1.05, 70, 0], aire: [0, 0.3, -3.4], esc: [0.95, 0.93, 1.18], alt: 0.12 });
  const gas = pose(G, { cad: [0, -0.22, 0.1, 6, -34, 0], tor: [10, -16, 0], cab: [-6, 4, 0], maI: [2, 1.3, 1.3], arI: [0, -3, 0, 1.05], maD: [-120, 1.2, 1.1], arD: [-140, 30, 0], piD: [-0.52, 0, -0.5, 0, -40], piI: [0.5, 0, 0.5, 0, 8] });
  const come = pose(G, { tor: [-10, 0, 0], cab: [14, 0, 0], maI: [8, 0.72, 1.95], arI: [188, 6], otra: 1, maD: [-96, 1.2, 0.95], arD: [-104, -30, 0] });
  const carga = pose(G, { cad: [0, -0.28, 0.2, 22, 34, 0], tor: [22, 30, 0], cab: [-30, -10, 0], maI: [40, 0.8, 1.35], arI: [60, 30], maD: [-150, 1.1, 1.0], arD: [-170, 20, 0], piD: [-0.4, 0.1, -0.85, 50, -10], piI: [0.45, 0, 0.7, 0, 10], aire: [0, 0.3, -3] });
  POSES.heavy = { G, zancada: [0.66, 0.38, 0.42, 9], idle: [[0, G], [0.5, pose(G, { cad: [0, -0.06, 0, 0, -16, 0], tor: [0, -12, 0], maD: [-100, 1.32, 1.06], maI: [44, 1.14, 1.06] })], [1, G]],
    run: pose(G, { cad: [0, -0.14, 0, 12, 0, 0], tor: [16, 0, 0], cab: [-22, 0, 0], maD: [-84, 1.15, 1.5], arD: [-150, 38, 0], maI: [58, 1.1, 1.0], arI: [40, -10], aire: [0, 0.2, -1.6] }),
    m1: golpe(G, pose(G, { cad: [0, -0.16, -0.15, -2, -46, 0], tor: [-4, -36, 6], cab: [0, 10, 0], maD: [-138, 1.2, 1.85], arD: [-200, 40, 0], piD: [-0.5, 0, -0.4, 10, -40] }), pose(G, { cad: [0, -0.24, 0.24, 12, 0, 0], tor: [18, 6, 0], cab: [-14, 0, 0], maD: [-10, 1.5, 1.15], arD: [-5, -5, 0, 1.18], piI: [0.5, 0, 0.6, 0, 10] }), pose(G, { cad: [0, -0.24, 0.28, 14, 28, 0], tor: [20, 36, -6], cab: [-14, -6, 0], maD: [72, 1.25, 0.95], arD: [112, -8, 0, 1.08], maI: [100, 1.1, 1.0], arI: [80, 0], piI: [0.5, 0, 0.62, 0, 10], piD: [-0.46, 0, -0.5, 40, -20] })),
    m2: golpe(G, pose(G, { cad: [0, -0.2, 0.1, 6, 34, 0], tor: [6, 40, 0], cab: [-6, -4, 0], maD: [88, 1.1, 1.6], arD: [160, 34, 0], maI: [100, 1.0, 1.0] }), pose(G, { cad: [0, -0.24, 0.26, 12, 0, 0], tor: [16, 0, 0], maD: [-5, 1.5, 1.25], arD: [-5, 0, 0, 1.18], piI: [0.5, 0, 0.6, 0, 10] }), pose(G, { cad: [0, -0.2, 0.2, 8, -34, 0], tor: [10, -38, 6], cab: [-8, 8, 0], maD: [-104, 1.4, 1.45], arD: [-130, 14, 0, 1.08], piI: [0.5, 0, 0.6, 0, 10], piD: [-0.5, 0, -0.46, 30, -30] })),
    m3: golpe(G, pose(G, { cad: [0, -0.34, 0, 12, -50, 0], tor: [16, -40, 0], maD: [-150, 1.1, 1.1], arD: [-190, 6, 0], maI: [30, 0.9, 1.1], gir: -30 }), pose(G, { cad: [0, -0.2, 0.05, 2, 0, 0], tor: [2, 0, 0], maD: [-92, 1.5, 1.5], arD: [-94, 0, 0, 1.15], maI: [92, 1.5, 1.5], arI: [92, 0], gir: 170, aire: [0, 0.8, -2] }), pose(G, { cad: [0, -0.24, 0.1, 10, 24, 0], tor: [14, 26, 0], maD: [40, 1.4, 1.2], arD: [60, -4, 0, 1.1], maI: [110, 1.3, 1.25], arI: [110, 0], gir: 372, piD: [-0.52, 0, -0.5, 30, -20], piI: [0.5, 0, 0.5, 0, 10] }), vuelta(G)),
    tiro: toma(G, pose(gas, { maI: [6, 1.25, 1.42], arI: [0, 6, 0] }), pose(gas, { cad: [0, -0.16, -0.18, -8, -34, 0], tor: [-14, -14, 0], maI: [10, 0.95, 1.7], arI: [2, 36, 0] })), W: [[0, gas], [0.5, pose(gas, { maI: [6, 1.24, 1.34], arI: [5, 1, 0, 1.05], cad: [0, -0.24, 0.04, 4, -34, 0] })], [0.92, gas], [1, G]],
    Q: [[0, G], [0.14, pose(G, { cad: [0, 0.04, -0.1, -10, 0, 0], tor: [-20, 0, 0], cab: [-10, 0, 0], maD: [-20, 0.55, 2.55], arD: [180, 40, 0], maI: [24, 0.6, 2.3], arI: [150, 50], esc: [0.96, 1.08, 0.96] }), seco], [0.28, pose(G, { cad: [0, -0.42, 0.3, 28, 0, 0], tor: [42, 0, 0], cab: [-44, 0, 0], maD: [-4, 1.3, 0.55], arD: [0, -12, 0, 1.15], maI: [70, 1.2, 0.8], arI: [80, 0], piD: [-0.6, 0, -0.4, 30, -30], piI: [0.6, 0, 0.45, 0, 20], esc: [1.08, 0.9, 1.08] }), lanza], [0.7, pose(G, { cad: [0, -0.4, 0.28, 26, 0, 0], tor: [38, 0, 0], cab: [-42, 0, 0], maD: [-4, 1.28, 0.6], arD: [0, -10, 0], maI: [70, 1.2, 0.8], arI: [80, 0], piD: [-0.6, 0, -0.4, 30, -30], piI: [0.6, 0, 0.45, 0, 20] })], [1, G]],
    E: [[0, G], [0.12, tope, seco], [0.85, tope], [1, G]], R: [[0, pose(G, { cad: [0, -0.4, 0, 20, 0, 0], tor: [24, 0, 0], esc: [1.1, 0.85, 1.1] })], [0.1, pose(G, { cad: [0, -0.4, 0, 20, 0, 0], tor: [24, 0, 0], esc: [1.1, 0.85, 1.1] })], [0.34, pose(plancha, { alt: 2.7 }), seco], [0.5, pose(plancha, { alt: 2.5, cad: [0, 0.2, 0, 84, 0, 0] })], [0.64, pose(plancha, { alt: 0, cad: [0, -0.45, 0, 86, 0, 0], maD: [-72, 1.6, 0.3], maI: [72, 1.6, 0.3], arD: [-80, 0, 0], arI: [80, 0], piD: [-0.45, 0.2, -1.2, 80, -10], piI: [0.45, 0.2, -1.2, 80, 10], esc: [1.2, 0.7, 1.15] }), lanza], [0.8, pose(G, { cad: [0, -0.5, 0, 40, 0, 0], tor: [30, 0, 0], cab: [-50, 0, 0], maD: [-40, 1.2, 0.3], arD: [-60, 0, 0], maI: [40, 1.2, 0.3], arI: [40, 0] })], [1, G]],
    dash: [[0, G], [0.15, carga, seco], [0.75, carga], [1, G]], beber: [[0, G], [0.2, come, seco], [0.5, pose(come, { cab: [22, 0, 0] })], [0.8, come], [1, G]], herido: [[0, herido], [0.35, herido], [1, G]], caido: [[0, herido], [1, pose(herido, { cab: [-16, 24, 0], piD: [-0.6, 0, -0.1, -30, -40], piI: [0.6, 0, 0.1, -30, 30] })]] };
  POSES.heavy = Object.fromEntries(Object.entries(POSES.heavy).map(([k, v]) => [k, k === 'zancada' ? v : Array.isArray(v) ? v.map(([t, p, e]) => [t, zurda(p), e]) : zurda(v)])); { const { m1, m2 } = POSES.heavy; POSES.heavy.m1 = m2; POSES.heavy.m2 = m1; } // the club is in his left hand: each blow is the other one in the mirror
  { const g = pose(null, { cad: [0, 0.02, 0, -3, 4, 0], tor: [-4, 2, 0], cab: [-10, -4, 0], maD: [-98, 1.12, 2.1], arD: [96, 9, 0, 1], maI: [74, 1.2, 0.9], arI: [-34, -44, 0, 1], piD: [-0.36, 0, -0.06, 0, -24], piI: [0.36, 0, 0.1, 0, 22] }); POSES.heavy.G = g; POSES.heavy.idle = [[0, g], [0.5, pose(g, { cad: [0, 0.05, 0, -3, 4, 0], tor: [-6, 2, 0], maD: [-98, 1.12, 2.15], maI: [74, 1.2, 0.94] })], [1, g]]; }
  const alHombro = p => { const o = Float32Array.from(p), y = (o[4] + o[7]) * 0.9, a = (y - 98) * GR, l = (o[3] + o[6]) * GR; o[12] = Math.atan2(Math.sin(a) * 1.12, Math.cos(a) * 1.12 + Math.sin(l) * 1.1) / GR; o[13] = Math.hypot(Math.sin(a) * 1.12, Math.cos(a) * 1.12 + Math.sin(l) * 1.1); o[14] = 2.1 - (1 - Math.cos(l)) * 1.1; o[18] = 96 + y; o[19] = 9; o[20] = 0; o[21] = 1; return o; }; // unless he fires it, the tube stays on his shoulder and only the club arm works
  const recto = pose(POSES.heavy.run, { cad: [0, -0.04, 0, 2, 0, 0], tor: [-1, 0, 0], cab: [-6, 0, 0], maI: [62, 1.05, 1.0], arI: [-30, -30, 0, 1] }); // he walks like a man reporting for duty
  for (const k of ['m1', 'm2', 'm3']) POSES.heavy[k] = POSES.heavy[k].map(([t, p, e]) => [t, alHombro(p), e]); POSES.heavy.run = alHombro(recto);
  POSES.heavy.recarga = POSES.heavy.tiro; POSES.sword.recarga = POSES.sword.tiro;
}
{ // El Gurú: he floats, and the censer does the walking
  const G = pose(null, { cad: [0, 0, 0, -2, -6, 0], tor: [-4, -4, 0], cab: [-6, 4, 0], maD: [-64, 0.98, 1.42], arD: [-60, -86, 0, 1], maI: [80, 0.72, 0.98], arI: [40, -66, 0, 1], piD: [-0.09, 0.05, -0.04, 64, -4], piI: [0.1, 0, 0.04, 60, 4], alt: 0.26 });
  const herido = pose(G, { cad: [0, 0, -0.2, -20, 0, 10], tor: [-20, 0, 8], cab: [24, -8, -10], maD: [-100, 0.95, 1.7], arD: [-120, 20, 0], maI: [100, 0.95, 1.75], arI: [100, 40], piD: [-0.16, 0.2, 0.3, -20, 0], piI: [0.16, 0.1, 0.2, -20, 0], aire: [0, 0.4, 1.6], alt: 0.12 });
  const eleva = pose(G, { cad: [0, 0, 0, -10, 0, 0], tor: [-14, 0, 0], cab: [-24, 0, 0], maD: [-74, 0.95, 2.35], arD: [-90, 20, 0], maI: [74, 0.95, 2.35], arI: [80, 60], alt: 0.95, aire: [0, 0.9, 0], esc: [1, 1.06, 1] });
  const bebe = pose(G, { tor: [-14, 0, 0], cab: [-26, 0, 0], maI: [12, 0.52, 2.12], arI: [194, -28], otra: 1 });
  const echa = pose(G, { cad: [0, 0, 0.2, 16, 26, 0], tor: [14, 20, 0], cab: [-14, -6, 0], maD: [0, 1.15, 1.6], arD: [0, 2, 0, 1.5], maI: [110, 0.8, 1.4], arI: [130, 20], piD: [-0.13, 0.15, -0.5, 60, 0], piI: [0.14, 0.05, -0.2, 50, 0], aire: [0, 0.2, -1.4] });
  const fino = pose(G, { maD: [-40, 0.2, 2.2], maI: [40, 0.2, 2.2], arD: [-60, 80, 0], arI: [20, 80], esc: [0.28, 1.75, 0.28], alt: 0.5 });
  POSES.mage = { G, zancada: null, idle: [[0, G], [0.5, pose(G, { alt: 0.36, tor: [-2, -8, 0], maD: [-64, 0.98, 1.5], arD: [-52, -82, 0], maI: [80, 0.74, 1.02] })], [1, G]],
    run: pose(G, { cad: [0, 0, 0, 24, 0, 0], tor: [10, 0, 0], cab: [-26, 0, 0], maD: [-110, 0.85, 1.35], arD: [-160, -48, 0], maI: [54, 0.7, 1.5], arI: [40, 20], piD: [-0.13, 0.3, -0.62, 76, 0], piI: [0.14, 0.2, -0.45, 70, 0], aire: [0, 0.15, -2.4], alt: 0.34 }),
    m1: golpe(G, pose(G, { cad: [0, 0, -0.05, -4, -46, 0], tor: [-4, -30, 0], maD: [-130, 0.75, 1.7], arD: [-205, -14, 0] }), pose(G, { cad: [0, 0, 0.1, 8, 0, 0], tor: [8, 0, 0], maD: [-20, 0.9, 1.5], arD: [-10, 0, 0, 1.2], aire: [-1.6, 0.3, -0.6] }), pose(G, { cad: [0, 0, 0.12, 8, 36, 0], tor: [8, 34, 0], cab: [-4, -8, 0], maD: [66, 0.75, 1.45], arD: [165, 4, 0, 1.05], aire: [1.4, 0.3, -0.4] })),
    m2: golpe(G, pose(G, { cad: [0, 0, 0.05, 2, 36, 0], tor: [4, 34, 0], maD: [74, 0.7, 1.6], arD: [195, -8, 0] }), pose(G, { cad: [0, 0, 0.1, 8, 0, 0], tor: [8, 0, 0], maD: [0, 0.95, 1.5], arD: [10, 0, 0, 1.2], aire: [1.6, 0.3, -0.6] }), pose(G, { cad: [0, 0, 0.1, 6, -40, 0], tor: [6, -34, 0], cab: [0, 8, 0], maD: [-110, 0.95, 1.55], arD: [-170, 6, 0, 1.05], aire: [-1.4, 0.3, -0.4] })),
    m3: golpe(G, pose(G, { cad: [0, -0.1, 0, 4, -30, 0], tor: [6, -30, 0], maD: [-120, 0.8, 1.2], arD: [-170, -10, 0], gir: -40, alt: 0.1 }), pose(G, { cad: [0, 0, 0, 0, 0, 0], tor: [0, 0, 0], maD: [-60, 0.8, 1.8], arD: [-60, 2, 0, 1.35], maI: [80, 1.0, 1.6], arI: [90, 10], gir: 190, alt: 0.5, aire: [0, 1.3, -0.8] }), pose(G, { cad: [0, 0, 0, 2, 10, 0], tor: [2, 10, 0], maD: [20, 0.9, 1.7], arD: [50, 0, 0, 1.25], maI: [110, 0.9, 1.5], arI: [120, 10], gir: 400, alt: 0.45, aire: [0.8, 0.9, 0] }), vuelta(G)),
    tiro: toma(G, pose(G, { cad: [0, 0, 0.02, 4, -46, 0], tor: [2, -20, 0], maI: [10, 1.0, 1.72], arI: [4, 20, 0] }), pose(G, { cad: [0, 0, -0.12, -10, -46, 0], tor: [-12, -18, 0], cab: [-8, 0, 0], maI: [16, 0.7, 2.0], arI: [6, 66, 0] })), Q: [[0, pose(G, { cad: [0, 0, -0.1, -8, -40, 0], tor: [-8, -30, 0], maD: [-150, 0.8, 1.8], arD: [-200, 20, 0] })], [0.25, echa, lanza], [0.65, echa], [1, G]],
    W: [[0, pose(G, { tor: [-14, 0, 0], cab: [-20, 0, 0], maD: [-30, 0.45, 2.35], arD: [-60, 40, 0], maI: [30, 0.45, 2.35], arI: [40, 70], alt: 0.45 })], [0.3, pose(G, { cad: [0, -0.08, 0, 8, 0, 0], tor: [14, 0, 0], maD: [-95, 1.05, 1.0], arD: [-95, -20, 0, 1.2], maI: [95, 1.05, 1.0], arI: [95, -20], alt: 0.12, aire: [0, 1.4, 0], gir: 180, esc: [1.08, 0.93, 1.08] }), lanza], [0.6, pose(G, { cad: [0, -0.04, 0, 6, 0, 0], tor: [10, 0, 0], maD: [-95, 1.0, 1.05], arD: [-95, -30, 0], maI: [95, 1.0, 1.05], arI: [95, -10], alt: 0.18, aire: [0, 0.8, 0], gir: 340 }), seco], [1, vuelta(G)]],
    E: [[0, G], [0.35, pose(G, { cad: [0, -0.2, 0.1, 22, 0, 0], tor: [34, 0, 0], cab: [-30, 0, 0], maD: [-16, 0.85, 0.7], arD: [-10, -50, 0], maI: [16, 0.85, 0.7], arI: [10, -40], alt: 0.12 }), seco], [0.6, pose(G, { cad: [0, -0.18, 0.1, 20, 0, 0], tor: [30, 0, 0], cab: [-28, 0, 0], maD: [-20, 0.85, 0.75], arD: [-10, -50, 0], maI: [20, 0.85, 0.75], arI: [10, -40], alt: 0.12 })], [1, G]],
    R: [[0, pose(G, { cad: [0, -0.2, 0, 14, 0, 0], tor: [24, 0, 0], maD: [-20, 0.5, 1.0], maI: [20, 0.5, 1.0], alt: 0.05 })], [0.35, eleva, seco], [0.8, pose(eleva, { alt: 1.05 })], [1, G]], dash: [[0, fino], [0.25, fino], [0.55, pose(G, { esc: [1.15, 0.88, 1.15], aire: [0, 1, 0] }), seco], [1, G]], beber: [[0, G], [0.2, bebe, seco], [0.8, bebe], [1, G]], herido: [[0, herido], [0.35, herido], [1, G]], caido: [[0, herido], [1, pose(herido, { alt: 0.05, cab: [-10, 20, 0], maD: [-85, 0.95, 1.5], arD: [-120, 0, 0] })]] };
  POSES.mage.recarga = POSES.mage.tiro;
}
{ // The ciguapa never looks straight at anyone; when she does, the hair rises before she does
  const G = pose(null, { cad: [0, -0.1, 0, 4, 12, 0], tor: [8, 12, 0], cab: [4, -22, -12], maD: [-24, 0.34, 1.0], maI: [30, 0.34, 1.14], piD: [-0.12, 0, -0.08, 0, -8], piI: [0.12, 0, 0.12, 0, 10] });
  const alza = pose(G, { cad: [0, -0.3, -0.18, -8, 0, 0], tor: [-18, 0, 0], cab: [-14, 0, 0], maD: [-72, 0.95, 2.15], maI: [72, 0.95, 2.15], aire: [0, 1.5, -0.8], piD: [-0.36, 0, -0.3, 0, -24], piI: [0.36, 0, 0.26, 0, 20], esc: [0.96, 1.08, 0.96] });
  const salta = pose(G, { cad: [0, 0.05, 0.2, 60, 0, 0], tor: [16, 0, 0], cab: [-62, 0, 0], maD: [-14, 1.3, 1.45], maI: [14, 1.3, 1.4], piD: [-0.18, 0.6, -1.05, 60, 0], piI: [0.18, 0.35, -0.85, 60, 0], aire: [0, 0.4, -4], esc: [0.92, 0.94, 1.18] });
  const jadea = pose(G, { cad: [0, -0.42, 0.05, 24, 0, 0], tor: [40, 0, 0], cab: [6, 0, 10], maD: [-34, 0.85, 0.2], maI: [36, 0.9, 0.18] });
  const muere = pose(G, { tor: [-14, 0, 0], cab: [-20, 20, 0], maD: [-80, 1.0, 1.7], maI: [80, 1.0, 1.6], piD: [-0.3, 0.1, 0.1, -20, -20], piI: [0.3, 0, 0, -20, 20], aire: [0, 1.4, 0] });
  POSES.c = { G, alza, salta, jadea, muere, idle: [[0, G], [0.5, pose(G, { cad: [0, -0.2, 0, 12, 0, 0], tor: [22, 0, 4], maI: [46, 0.8, 0.92] })], [1, G]], wind: [[0, G], [0.35, alza, seco], [1, alza]], leap: [[0, salta], [1, salta]], rest: [[0, jadea], [1, jadea]], dead: [[0, muere], [1, muere]] };
}
{ // The bacá carries its shoulders like a load: low head, short steps, and then a train
  const G = pose(null, { cad: [0, 0, -0.85, 76, 0, 0], tor: [8, 0, 0], cab: [6, 0, 0], maD: [-52, 0.92, 0.12], maI: [52, 0.92, 0.12], piD: [-0.42, 0, -0.95, 0, -10], piI: [0.42, 0, -0.75, 0, 10] });
  const escarba = pose(G, { cad: [0, 0.12, -0.95, 86, 0, 0], tor: [10, 0, 0], cab: [34, 0, 0], maI: [48, 1.0, 0.12], esc: [1.04, 0.96, 0.96] });
  const galope = pose(G, { cad: [0, 0.05, -0.85, 80, 0, 0], tor: [4, 0, 0], cab: [24, 0, 0], esc: [0.95, 0.98, 1.14], aire: [0, 0.6, -2.6] });
  const mareo = pose(G, { cad: [0, -0.38, -0.7, 58, 0, 0], tor: [6, 0, 0], cab: [-14, 0, 0] }), jadea = pose(G, { cad: [0, -0.1, -0.85, 78, 0, 0], tor: [10, 0, 0], cab: [22, 0, 0] });
  const muere = pose(G, { cab: [-20, 20, 20], maD: [-50, 1.2, 0.9], maI: [50, 1.2, 0.7], piD: [-0.45, 0.4, -1.1, 0, 0], piI: [0.45, 0.2, -0.9, 0, 0] });
  POSES.b = { G, escarba, galope, mareo, jadea, muere, idle: [[0, G], [0.5, pose(G, { cad: [0, 0.03, -0.85, 77, 0, 0], cab: [10, 0, 0] })], [1, G]], wind: [[0, G], [0.3, escarba], [1, escarba]], charge: [[0, galope], [1, galope]], stun: [[0, mareo], [1, mareo]], rest: [[0, jadea], [1, jadea]], dead: [[0, muere], [1, muere]] };
}
{ // Those who sell: Doña Mechi stands like a wall, el Guali like a hook
  const G = pose(null, { cad: [0.04, -0.02, 0, -2, -10, -5], tor: [-2, -6, 7], cab: [2, 10, -6], maD: [-58, 0.78, 1.24], arD: [-58, -84, 0, 1], maI: [74, 0.62, 1.06], arI: [30, -20, -10, 1], piD: [-0.26, 0, 0.02, 0, -26], piI: [0.28, 0, 0.08, 0, 24] });
  const ofrece = pose(G, { cad: [0, -0.04, 0.08, 8, 6, 3], tor: [12, 8, -4], cab: [-10, -4, 8], maD: [-14, 0.86, 1.34], arD: [-4, 4, 0], maI: [70, 0.6, 1.02], arI: [40, -10, -10], piI: [0.28, 0, 0.26, 0, 16] });
  POSES.mechi = { G, idle: [[0, G], [0.5, pose(G, { cad: [0.05, 0, 0, -2, -10, -6], tor: [-4, -6, 8], cab: [2, 12, -8] })], [1, G]], vender: [[0, G], [0.3, ofrece, seco], [0.5, pose(ofrece, { maD: [-14, 0.9, 1.42], arD: [-4, 8, 0], cab: [-10, -4, 12] })], [0.75, ofrece], [1, G]] };
  const H = pose(null, { cad: [-0.08, -0.12, 0, 6, 44, -8], tor: [34, 6, 4], cab: [10, -26, 12], maD: [88, 0.42, 1.36], arD: [232, 0, 0, 1], maI: [2, 0.44, 1.3], arI: [-146, 0, 0, 1], piD: [-0.16, 0, 0.02, 0, 18], piI: [0.2, 0, 0.22, 0, 52] });
  const abre = pose(H, { cad: [0, -0.1, 0, 4, 0, 0], tor: [22, 0, 0], cab: [6, 0, 10], maD: [-84, 0.98, 1.62], arD: [-14, 0, 6], maI: [84, 0.98, 1.62], arI: [14, 0, -6], piD: [-0.26, 0, 0, 0, -20], piI: [0.26, 0, 0.06, 0, 20] });
  POSES.guali = { G: H, idle: [[0, H], [0.5, pose(H, { cab: [8, -40, 14], tor: [37, 4, 6], cad: [-0.09, -0.14, 0, 6, 44, -8] })], [1, H]], vender: [[0, H], [0.3, abre, seco], [0.5, pose(abre, { cab: [4, 16, -8], maD: [-84, 1.0, 1.68], maI: [84, 1.0, 1.68] })], [0.8, abre], [1, H]] };
}
{ const G = pose(null, { cad: [0, -0.05, 0, 8, 0, 0], tor: [34, 0, 4], cab: [6, 0, 14], maD: [-14, 0.98, 1.08], maI: [38, 0.5, 0.42], piD: [-0.2, 0, -0.1, 0, -16], piI: [0.2, 0, 0.12, 0, 14] });
  const alza = pose(G, { cad: [0, 0, -0.12, -6, 0, 0], tor: [-8, 0, 0], cab: [-22, 0, 0], maD: [-34, 0.42, 2.15], maI: [34, 0.42, 2.05], piD: [-0.22, 0, -0.22, 10, -16], piI: [0.22, 0, 0.18, 0, 14], esc: [0.95, 1.08, 0.95] });
  const golpe = pose(G, { cad: [0, -0.2, 0.2, 16, 0, 0], tor: [52, 0, 0], cab: [-14, 0, 0], maD: [-10, 1.05, 0.5], maI: [10, 1.1, 0.45], piD: [-0.22, 0, -0.35, 30, -16], piI: [0.22, 0, 0.35, 0, 14], esc: [1.06, 0.92, 1.06] });
  const cae = pose(G, { tor: [-20, 0, 0], cab: [-30, 0, 20], maD: [-60, 0.9, 1.7], maI: [60, 0.9, 1.6], piD: [-0.25, 0.2, 0.3, -30, -20], piI: [0.25, 0.1, 0.1, -20, 20] });
  const muerto = pose(cae, { tor: [-6, 0, 0], maD: [-75, 0.95, 1.5], maI: [80, 0.8, 1.9], piD: [-0.3, 0, -0.05, -40, -30], piI: [0.26, 0.05, 0.05, -40, 30] });
  const sale = pose(G, { tor: [0, 0, 0], cab: [-30, 0, 0], maD: [-30, 0.4, 2.2], maI: [30, 0.5, 2.0] });
  const tumba = pose(G, { cad: [0, -0.06, -0.1, -10, 0, 0], tor: [-14, 0, 8], cab: [-34, 0, 20], maD: [-70, 0.95, 1.5], maI: [80, 0.9, 1.35], piD: [-0.22, 0, -0.25, 0, -16], piI: [0.22, 0.12, 0.2, -20, 14] });
  POSES.z = { G, tumba, hit: [[0, tumba], [1, tumba]], alza, golpe, cae, muerto, sale, idle: [[0, G], [0.5, pose(G, { tor: [38, 0, -3], maD: [-14, 1.0, 1.02], maI: [38, 0.5, 0.36] })], [1, G]], wind: [[0, G], [1, alza]], rest: [[0, golpe], [1, G]], dead: [[0, cae], [1, muerto]] };
}
{ const Z = POSES.z, vario = (id, G, alza, tiro) => { const g = pose(Z.G, G), a = pose(g, alza), t = pose(g, tiro); POSES[id] = { ...Z, G: g, alza: a, golpe: t, idle: [[0, g], [0.5, pose(g, { cab: [2, 0, -10] })], [1, g]], wind: [[0, g], [0.4, a, seco], [1, a]], rest: [[0, t], [1, g]] }; };
  vario('honda', { cad: [0, 0, 0, 4, -10, 0], tor: [14, -6, 0], cab: [0, 6, 6], maD: [-58, 0.62, 1.0], arD: [0, 0, 0, 1], maI: [52, 0.55, 0.95] }, { cad: [0, -0.06, -0.16, -10, -44, 0], tor: [-14, -30, 6], cab: [-6, 26, 0], maD: [-150, 0.8, 1.95], maI: [14, 0.85, 1.7], piD: [-0.26, 0, -0.42, 0, -50], piI: [0.22, 0.16, 0.4, -20, 0] }, { cad: [0, -0.16, 0.24, 18, 26, 0], tor: [40, 26, 0], cab: [-30, -10, 0], maD: [14, 1.1, 0.9], maI: [130, 0.7, 1.1], piI: [0.24, 0, 0.5, 0, 10], piD: [-0.24, 0, -0.5, 44, -16] });
  vario('bachatero', { cad: [0, 0, 0, -4, 14, 4], tor: [4, 6, -6], cab: [10, 10, 12], maD: [-18, 0.52, 0.98], maI: [40, 0.86, 1.36] }, {}, {});
  vario('dembow', { cad: [0, -0.04, 0, -6, -14, 5], tor: [6, -6, -8], cab: [-6, 6, 12], maD: [-52, 0.62, 0.9], arD: [-20, -40, 80, 1], maI: [66, 0.62, 0.86], piD: [-0.28, 0, -0.02, 0, -30], piI: [0.28, 0, 0.12, 0, 26] }, { cad: [0, -0.06, 0, -4, -40, 6], tor: [4, -24, -8], cab: [-4, 20, 14], maD: [-6, 0.96, 1.42], arD: [0, -2, 90, 1], maI: [110, 0.6, 1.0] }, { cad: [0, -0.06, -0.06, -8, -40, 6], tor: [-6, -24, -8], cab: [-4, 20, 14], maD: [-8, 0.86, 1.52], arD: [0, 12, 90, 1], maI: [110, 0.6, 1.0] });
  vario('escupe', { cad: [0, -0.06, 0, -6, 0, 0], tor: [6, 0, 0], cab: [-4, 0, 6], maD: [-62, 0.75, 0.75], maI: [62, 0.75, 0.7] }, { cad: [0, -0.04, -0.16, -14, 0, 0], tor: [-18, 0, 0], cab: [-46, 0, 0], maD: [-110, 0.8, 1.2], maI: [110, 0.8, 1.2], esc: [1.1, 1.04, 1.1] }, { cad: [0, -0.16, 0.2, 14, 0, 0], tor: [36, 0, 0], cab: [-22, 0, 0], maD: [-130, 0.85, 1.1], maI: [130, 0.85, 1.1], esc: [0.92, 1.0, 1.1], piI: [0.22, 0, 0.36, 0, 14] });
  vario('fusil', { cad: [0, 0, 0, 0, -20, 0], tor: [10, -10, 0], cab: [0, 8, 6], maD: [-50, 0.45, 0.98], arD: [30, 48, 0, 1], maI: [30, 0.5, 1.3], apo: 1 }, { cad: [0, -0.06, 0, 2, -50, 0], tor: [6, -18, 0], cab: [0, 0, 12], maD: [-14, 0.4, 1.42], arD: [0, 0, 0, 1], piD: [-0.24, 0, -0.38, 10, -50], piI: [0.2, 0, 0.34, 0, 0], apo: 1 }, { cad: [0, -0.04, -0.12, -8, -50, 0], tor: [-12, -16, 0], maD: [-20, 0.26, 1.52], arD: [0, 22, 0, 1], piD: [-0.24, 0, -0.44, 0, -50], apo: 1 });
}

// ---- Drawing: the hero, the horde, and any figure anybody asks for --------------------------------
const FOE_CAP = 340;
const herds = {}; for (const k in RIG) herds[k] = new Herd(RIG[k], k === 'z' ? FOE_CAP : RIG[k].cad === RIG.z.cad ? 80 : 16);
const suave = k => k * k * (3 - 2 * k), _P = new Float32Array(NP), _Q = new Float32Array(NP);
function entre(keys, k, o = _P) { // the pose at k: each key says when, what, and how the change is paced
  let i = 1; while (i < keys.length - 1 && k > keys[i][0]) i++; const [a, A] = keys[i - 1], [b, B, e] = keys[i], u = clamp((k - a) / Math.max(1e-4, b - a), 0, 1), v = e ? e(u) : suave(u);
  for (let j = 0; j < NP; j++) o[j] = A[j] + (B[j] - A[j]) * v; return o;
}
function mezcla(A, B, v, o) { for (let j = 0; j < NP; j++) o[j] = A[j] + (B[j] - A[j]) * v; return o; }
function sigue(o, p, v) { // a body never jumps from one pose to the next: it chases it, v times a second
  const q = o.pose, dt = fxs.time - o.poseT; o.poseT = fxs.time; if (!q || !(dt >= 0 && dt < 0.25)) { o.pose = Float32Array.from(p); return p; }
  if (Math.abs(p[42] - q[42]) > 180) q[42] += Math.round((p[42] - q[42]) / 360) * 360; const k = 1 - Math.exp(-v * dt); for (let j = 0; j < NP; j++) q[j] += (p[j] - q[j]) * k; return q;
}
function mano(p, h, x, y, z) { p[h] = Math.atan2(x, z) / GR; p[h + 1] = Math.hypot(x, z); p[h + 2] = y; }
function anda(p, ph, S, alza, ancho, z0 = 0) { // feet that plant, push off and swing
  for (let i = 0; i < 2; i++) { const a = ph + i * Math.PI, c = Math.cos(a), s = Math.sin(a), f = 26 + i * 5; p[f] = (i ? 1 : -1) * ancho; p[f + 1] = Math.max(0, -s) * alza; p[f + 2] = z0 + c * S; p[f + 3] = s < 0 ? -s * (c < 0 ? 58 : 20) - Math.max(0, c) * 16 : Math.max(0, -c) * 26; }
}
function poseCorre(id, ph, p) {
  const P = POSES[id], z = P.zancada, s = Math.sin(ph), c = Math.cos(ph); p.set(P.run); if (!z) { p[43] += Math.sin(ph * 0.5) * 0.07; p[8] += Math.sin(ph * 0.5) * 4; return p; }
  anda(p, ph, z[0], z[1], z[2]); p[1] += Math.abs(s) * 0.12 - 0.07; p[4] += c * z[3]; p[5] += s * 3; p[7] -= c * z[3] * 1.7; p[14] += Math.abs(s) * 0.06; p[17] += Math.abs(s) * 0.06;
  if (id === 'archer') mano(p, 15, 0.36 - Math.max(0, c) * 0.2, 1.3 + c * 0.22, 0.08 + c * 0.5); if (id === 'heavy') mano(p, 15, 1.02, 1.0 + Math.max(0, c) * 0.25, 0.1 + c * 0.42); return p; // the free arm pumps
}
const tonoDe = hex => { const c = hex3(hex), a = Math.max(c.x, c.y, c.z), d = a - Math.min(c.x, c.y, c.z) || 1; return ((a === c.x ? (c.y - c.z) / d : a === c.y ? 2 + (c.z - c.x) / d : 4 + (c.x - c.y) / d) / 6 + 1) % 1; };
const ORILLA = { sword: hex3('#ffd23c'), archer: hex3('#6dff93'), heavy: hex3('#d08aff'), mage: hex3('#7fd4ff'), mechi: hex3('#ffc266'), guali: hex3('#efff5c') }; // the light on their right side
const HEX_HEROE = { sword: hex3('#ffc42e'), archer: hex3('#2bff62'), heavy: hex3('#a03cff'), mage: hex3('#2e9bff') };
const TONO_HEROE = { sword: 0.126, archer: 0.38, heavy: 0.755, mage: 0.58, mechi: 0.096, guali: 0.195 };
const TONO_FOE = [...CUADRILLAS.map(c => tonoDe(c.hex)), tonoDe('#2fe0d0'), tonoDe('#ff1a1a')];
const _o = {}; // one body on its way to its herd
function cuerpo0(id, x, y, z, yaw, s, p) { // the plain case: everybody starts here, and the drawing adds what is happening to him
  _o.x = x; _o.y = y; _o.z = z; _o.yaw = yaw + p[42] * GR; _o.pitch = _o.roll = _o.lean = _o.leanA = _o.golpe = 0; _o.s = s * RIG[id].talla; _o.sx = p[39]; _o.sy = p[40]; _o.sz = p[41]; _o.filo = 6; _o.num = 1 + turnoTinta++ % 15; _o.tono = TONO_HEROE[id] || 0; _o.clara = 0.5; _o.luz = 1; _o.otra = p[44] > 0.5; if (ORILLA[id]) finalPass.uniforms.orilla.value[_o.num].copy(ORILLA[id]); return _o;
}
let turnoTinta = 0; // bodies next to each other never share a number, so there is always a line between them
// Any figure in any pose, anywhere: call it before draw3D, as many times a frame as you like.
const posadas = [], FOES3 = { z: [1, 0], c: [4, 3], b: [5, 4], honda: [2, 1], escupe: [3, 2], fusil: [1, 0], bachatero: [3, 2], dembow: [1, 0] };
function drawFigure(id, x, z, yaw = 0, escala = 1, anim = 'idle', k = 0) { posadas.push([id, x, z, yaw, escala, anim, k]); }
function figuraPosada(id, x, z, yaw, s, anim, k) {
  if (!RIG[id]) id = 'sword'; const P = POSES[id], f = FOES3[id], p = anim === 'run' && P.run ? poseCorre(id, k * TAU, _P) : entre(P[anim.split(' ')[0]] || P.idle, k); // a zombie also takes his size: 'idle grande'
  posar(RIG[id], p, fxs.time); if (RIG[id].cad === RIG.z.cad) tallaZ(RIG[id].M, anim.split(' ')[1]); const o = cuerpo0(id, x, p[43] * s, z, yaw, s, p); if (f) { o.filo = f[0]; o.tono = TONO_FOE[f[1]]; } herds[id].add(o);
}
function drawHero(x, z) {
  turnoTinta = 0; const m = me, id = RIG[m.cls] ? m.cls : 'sword', P = POSES[id], A = m.anim || { name: 'idle', t: 0, dur: 1 }; let n = A.name, k = clamp(A.t / (A.dur || 1), 0, 1);
  if (n === 'idle') { // nothing said: look at what the body is at
    if (m.dash > 0) { n = 'dash'; k = 0.4; } else if (m.drink > 0) { n = 'beber'; k = 1 - m.drink / 0.5; } else if (m.swing > 0) { n = m.flip > 0 ? 'm1' : 'm2'; k = 0.34 + 0.66 * (1 - m.swing / 0.2); } else if (m.wind > 0) { n = m.flip > 0 ? 'm2' : 'm1'; k = 0.3 * (1 - m.wind / tune.melee_windup); }
    else if (m.shot > 0) { n = 'tiro'; k = 0.3 + 0.7 * (1 - m.shot / 0.28); } else if (m.mv) n = 'run'; }
  if (n[0] === 'm' && A.a > 0) { const a = A.a, b = Math.max(a + 0.01, A.b || 0.5); k = k < a ? k / a * 0.3 : k < b ? 0.3 + (k - a) / (b - a) * 0.2 : 0.5 + (k - b) / Math.max(0.01, 1 - b) * 0.5; } // the blade crosses exactly when it cuts
  if (m.down > 0) { n = 'caido'; k = Math.min(1, m.down * 1.8); }
  let p = n === 'run' ? poseCorre(id, m.walk, _P) : entre(P[n] || P.idle, k);
  if (m.mv && n !== 'run' && P.zancada && (n === 'recarga' || n === 'tiro' || n === 'beber' || n === 'W')) { poseCorre(id, m.walk, _Q); for (let j = 26; j < 36; j++) p[j] = _Q[j]; p[1] += _Q[1]; } // the legs run while the hands work
  if (m.jumo > 0 && id === 'sword') { p[5] += Math.sin(fxs.time * 2.1) * m.jumo * 3; p[8] += Math.sin(fxs.time * 1.7 + 1) * m.jumo * 4; p[11] += Math.sin(fxs.time * 2.6) * m.jumo * 4; } // three beers up, the ground moves
  p = sigue(m, p, n === 'idle' || n === 'run' ? 16 : 42);
  posar(RIG[id], p, fxs.time); const o = cuerpo0(id, x, p[43], z, m.yaw, 1, p); if (m.down > 0) o.pitch = -1.45 * Math.min(1, m.down * 2.6);
  o.filo = 7; if (m.hurt > 0.1) o.golpe = 1; if (m.grace > 0 && !CHEAP && Math.floor(fxs.time * 24) % 2) o.clara = 0.98; herds[id].add(o);
}
const engorda = (M, x, y, z) => { for (let j = 0; j < 3; j++) { M[j] *= x; M[3 + j] *= y; M[6 + j] *= z; } };
function tallaZ(M, talla) { // three sizes of the same sickness: the more of him there is, the more grows out of him
  const g = talla === 'grande', c = talla === 'chico', a = g ? 0 : c ? 0.72 : 1; engorda(M[15], a, a, a); engorda(M[16], g ? 1 : 0, g ? 1 : 0, g ? 1 : 0); engorda(M[17], c ? 1.35 : 0, c ? 1.35 : 0, c ? 1.35 : 0);
  if (g) { engorda(M[1], 1.15, 1, 1.15); for (const i of [3, 4, 6, 7]) engorda(M[i], 1.75, 1, 1.75); engorda(M[2], 0.86, 0.86, 0.86); } if (c) { engorda(M[2], 1.5, 1.5, 1.5); engorda(M[1], 0.85, 1, 0.85); }
}
const POSE_FOE = {
  z(f, p) { // each one shuffles in his own way: which arm reaches, how far he is bent
    const P = POSES[f.oficio] || POSES.z, u = f.id * 0.618 % 1;
    if (f.dead) mezcla(P.cae, P.muerto, Math.min(1, f.dead * 4), p); else if (f.rise > 0) p.set(P.sale); else if (f.st === 'hit') p.set(P.tumba); else if (f.st === 'stun') { mezcla(P.G, P.tumba, 0.4, p); p[11] = Math.sin(fxs.time * 9 + f.id) * 30; }
    else if (f.st === 'wind' && P !== POSES.z) p.set(P.alza); else if (f.rafaga) { p.set(P.alza); p[19] = 8 * Math.max(0, Math.sin(fxs.time * 50)); }
    else if (f.st === 'wind') mezcla(P.G, P.alza, suave(clamp(1.35 - f.t / 0.25, 0, 1)), p); else if (f.st === 'rest') mezcla(P.G, P.golpe, clamp(f.t / 0.3, 0, 1), p);
    else { p.set(P.G); const s = Math.sin(f.walk), c = Math.cos(f.walk); anda(p, f.walk, 0.34, 0.16, 0.17); p[1] += Math.abs(s) * 0.05 - 0.03; p[4] = c * 8; p[5] = s * 5; p[7] = -c * 10; p[6] += u * 14 - 7; p[8] += s * 6; p[11] += c * 9; p[13] += c * 0.08; p[14] += u * 0.24 - 0.1 + s * 0.05; p[17] += c * 0.06;
      if (f.oficio === 'bachatero') { p[14] += Math.sin(fxs.time * 13) * 0.09; p[16] += Math.sin(fxs.time * 3) * 0.08; p[5] += Math.sin(fxs.time * 4.3) * 6; } // the hand never stops
      if (f.id % 2 && !f.oficio) { for (let i = 12; i < 15; i++) { const a = p[i]; p[i] = p[i + 3]; p[i + 3] = a; } p[12] *= -1; p[15] *= -1; } }
  },
  c(f, p) {
    const P = POSES.c, t = fxs.time;
    if (f.dead || f.st === 'hit' || f.st === 'stun') p.set(P.muere); else if (f.st === 'wind') { entre(P.wind, 1 - f.t / tune.cig_warn, p); p[12] += Math.sin(t * 50) * 5; p[15] -= Math.sin(t * 50) * 5; } else if (f.st === 'leap') p.set(P.salta); else if (f.st === 'rest') { p.set(P.jadea); p[6] += Math.sin(t * 7) * 5; }
    else { p.set(P.G); const c = Math.cos(f.walk), s = Math.sin(f.walk); anda(p, f.walk, 0.5, 0.34, 0.3); mano(p, 15, 0.55, 0.35 + Math.max(0, s) * 0.4, 0.5 + c * 0.35); mano(p, 12, -0.55, 0.35 + Math.max(0, -s) * 0.4, 0.5 - c * 0.35); p[4] = c * 14; p[7] = -c * 16; }
  },
  b(f, p) {
    const P = POSES.b, g = f.st === 'charge', w = f.walk * (g ? 1 : 0.7), t = fxs.time;
    if (f.dead) p.set(P.muere); else if (f.st === 'stun' || f.st === 'hit') { p.set(P.mareo); p[11] = Math.sin(t * 8) * 16; p[8] = Math.sin(t * 5) * 6; } else if (f.st === 'rest') { p.set(P.jadea); p[6] += Math.sin(t * 7) * 3; }
    else if (f.st === 'wind') { entre(P.wind, 1 - f.t / tune.baca_warn, p); const s = Math.sin(t * 17); mano(p, 12, -0.72, 0.16 + Math.max(0, s) * 0.34, 0.5 + s * 0.42); } // it paws the ground
    else { p.set(g ? P.galope : P.G); const S = g ? 0.62 : 0.3, H = g ? 0.42 : 0.2; for (let i = 0; i < 2; i++) { const a = w + i * (g ? 0.5 : Math.PI), b = a + (g ? 2.7 : Math.PI), l = i ? 1 : -1, j = 26 + i * 5; mano(p, 12 + i * 3, l * 0.72, 0.12 + Math.max(0, -Math.sin(a)) * H, 0.55 + Math.cos(a) * S); p[j] = l * 0.42; p[j + 1] = Math.max(0, -Math.sin(b)) * H; p[j + 2] = -0.85 + Math.cos(b) * S; }
      p[3] += Math.sin(w) * (g ? 7 : 2); p[1] += Math.abs(Math.sin(w)) * (g ? 0.16 : 0.04); }
  },
};
function drawFoe(f, x, z) {
  const p = _P, K = KIND[f.k], id = f.k === 'z' && RIG[f.oficio] ? f.oficio : f.k; POSE_FOE[f.k](f, p); const q = sigue(f, p, f.st === 'leap' || f.st === 'hit' || f.dead ? 40 : 15);
  const u = f.id * 0.618 % 1, w = f.id * 0.382 % 1, i = f.k === 'z' ? (f.cuad || 0) % 3 : f.k === 'c' ? 3 : 4, sq = f.sq || 0, rapido = f.k === 'z' && f.sp > 1.5, s = K.size * (f.k === 'z' ? 0.95 + u * 0.16 + (rapido ? 0.1 : 0) : 1) * (f.esc || 1);
  posar(RIG[id], q, fxs.time + f.id * 1.7); if (f.k === 'z') tallaZ(RIG[id].M, f.talla); const o = cuerpo0(id, x, f.y - Math.max(0, f.rise) * 1.7 * s + q[43], z, f.yaw, s, q);
  if (f.dead) { const k = Math.min(1, f.dead * 3.4); if (f.k === 'b') o.roll = 1.45 * k; else o.pitch = -1.5 * k; o.y += 0.18 * k - Math.max(0, f.dead - 1) * 1.7; o.yaw += (f.spin || 0) * Math.min(f.dead, 0.3); o.luz = 0; }
  if (f.lean) { o.lean = f.lean * (f.k === 'b' ? 0.3 : 0.85); o.leanA = f.leanA || 0; } if (sq) { o.sx *= 1 + sq * 0.24; o.sy *= 1 - sq * 0.34; o.sz *= 1 + sq * 0.24; }
  o.filo = i + 1; o.tono = TONO_FOE[i]; if (f.flash > 0) o.golpe = 1; if (f.k === 'z') { o.tono += (w - 0.5) * 0.024; o.clara = rapido ? 0.98 : 0.22 + u * 0.55; } else if (f.st === 'wind' && Math.floor(fxs.time * 16) % 2) o.clara = 0.98; // within one gang, no two quite alike
  herds[id].add(o);
}
