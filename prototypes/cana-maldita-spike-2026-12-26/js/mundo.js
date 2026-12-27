// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The cane field: earth, plots, lanes, calvary, cart, mill and palms.
'use strict';

// ---- The world: plots of cane split by cart lanes, a calvary in the middle ----------------------
const HALF = 34, PLOT = 14, LANE = 1.9, CLEARING = 7.5, GROUND = 100;
const laneDist = v => Math.abs(((v + PLOT / 2) % PLOT + PLOT) % PLOT - PLOT / 2);
const isOpen = (x, z) => Math.min(laneDist(x), laneDist(z)) < LANE || Math.hypot(x, z) < CLEARING;
const world = new THREE.Group(); scene3.add(world);

// The earth is baked once: height, then its normal map, its colour and its roughness, all from
// layered noise over the whole field, so nothing repeats.
const BAKE = CHEAP ? 1024 : 2048;
const bakeOpt = type => ({ type, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false });
const rtLand = new THREE.WebGLRenderTarget(BAKE, BAKE, { ...soft });
const [rtNormal, rtAlbedo, rtRough] = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(BAKE, BAKE, bakeOpt(THREE.UnsignedByteType)));
{
  const landPass = pass(`varying vec2 vUv; ${NOISE}
    float cracks(vec2 p){ vec2 n = floor(p), f = fract(p); float a = 8., b = 8.;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j);
        float d = length(g + vec2(hash(n + g), hash(n + g + 31.7)) - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      return 1. - smoothstep(.02, .13, b - a); }
    void main(){ vec2 p = vec2(vUv.x - .5, .5 - vUv.y) * ${GROUND.toFixed(1)};
      vec2 q = p + (vec2(fbm(p * .4), fbm(p * .4 + 40.)) - .5) * 1.1;
      float d = min(abs(mod(q.x + 7., 14.) - 7.), abs(mod(q.y + 7., 14.) - 7.));
      float clear = 1. - smoothstep(6.4, 7.8, length(q)), open = max(1. - smoothstep(1.5, 2.2, d), clear);
      float rut = (1. - smoothstep(.12, .34, abs(d - .8))) * (1. - clear) * open;
      float ridge = (sin(q.y * 4.654) * .5 + .5) * (1. - open), pool = fbm(p * .24 + 9.);
      float wet = open * smoothstep(.55, .62, pool + rut * .09);
      float ck = cracks(p * .9 + fbm(p) * .6) * open * (1. - smoothstep(.44, .54, pool));
      float h = fbm(p * .5) * .5 + fbm(p * 2.7) * .18 + noise(p * 8.) * .035 + ridge * .22 - rut * .16 - ck * .13;
      gl_FragColor = vec4(mix(h, .12 + noise(p * 3.) * .012, wet), wet, ck, ridge); }`, {});
  const deriv = body => pass(`varying vec2 vUv; ${NOISE} uniform sampler2D land;
    void main(){ vec2 p = vec2(vUv.x - .5, .5 - vUv.y) * ${GROUND.toFixed(1)}; vec4 L = texture2D(land, vUv); ${body} }`, { land: { value: rtLand.texture } });
  blit(landPass, rtLand);
  blit(deriv(`float e = 1. / ${BAKE.toFixed(1)}, k = .85 / (2. * e * ${GROUND.toFixed(1)});
    vec2 s = vec2(texture2D(land, vUv + vec2(e, 0.)).r - texture2D(land, vUv - vec2(e, 0.)).r,
                  texture2D(land, vUv + vec2(0., e)).r - texture2D(land, vUv - vec2(0., e)).r) * k;
    gl_FragColor = vec4(normalize(vec3(-s, 1.)) * .5 + .5, 1.);`), rtNormal);
  blit(deriv(`float t = .1 + .34 * smoothstep(.25, .75, fbm(p * .33)) + .2 * (fbm(p * 4.) - .5) + .07 * (noise(p * 15.) - .5);
    t += .14 * smoothstep(.86, .92, noise(p * 4.3 + 80.)) * (1. - L.g);
    t *= .74 * (1. - .7 * L.b) * (.85 + .35 * L.a) * mix(1., .34, L.g);
    vec3 tinte = mix(vec3(.38, .36, .86), vec3(.74, .42, .80), smoothstep(.36, .64, fbm(p * .19 + 5.) + .12 * (noise(p * 5.) - .5))); // indigo and mauve in big soft patches
    gl_FragColor = vec4(mix(tinte, vec3(.16, .6, .7), L.g * .75) * clamp(t, .015, 1.), 1.);`), rtAlbedo);
  blit(deriv(`gl_FragColor = vec4(0., clamp(mix(.86 + .2 * (fbm(p * 3.) - .5), .17, L.g), .05, 1.), 0., 1.);`), rtRough);
}
const bordeU = { uLim: { value: HALF }, uQuien: { value: new THREE.Vector2() }, uT: { value: 0 } }; // where the level ends, who comes near, the clock
const groundMat = mundano(new THREE.MeshStandardMaterial({ map: rtAlbedo.texture, normalMap: rtNormal.texture, roughnessMap: rtRough.texture, metalness: 0 }), s => {
  s.uniforms.uLim = bordeU.uLim; s.fragmentShader = 'uniform float uLim;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { vec2 p = abs(vMapUv - .5) * ${GROUND.toFixed(1)}; diffuseColor.rgb *= mix(1., .22, smoothstep(uLim, uLim + .5, max(p.x, p.y))); } // beyond the fence the field goes dark`);
});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(GROUND, GROUND).rotateX(-Math.PI / 2), groundMat);
ground.receiveShadow = true; scene3.add(ground);

const lamD = mundano(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
const wr = gen((Number(params.get('seed')) || CONFIG.seed) * 31 + 7); // the field: its own dice
const SOLIDS = [], solidos = []; // { x, z, r }: what stops a hero, a horde and a charging bacá. The second list keeps them all; the edge of the level decides which ones stand
function prop(parts, x, z, yaw, r, mat = lam) {
  const m = new THREE.Mesh(geo(parts), mat); m.position.set(x, 0, z); m.rotation.y = yaw; m.castShadow = true; m.receiveShadow = true;
  world.add(m); if (r) solidos.push({ x, z, r, ver: v => { m.visible = v; } }); return m;
}
{ // the calvary: three crosses dressed for the dead, candles still lit
  const cross = (x, h, w) => [P('box', [0.2, h, 0.2], [x, h / 2 + 0.3, 0], '#a893e0'), P('box', [w, 0.2, 0.2], [x, h * 0.72 + 0.3, 0], '#a893e0')];
  prop([P('cyl', [4.2, 0.36, 2.8], [0, 0.18, 0], '#5f529c'), P('cyl', [3.2, 0.34, 2.0], [0, 0.46, 0], '#7263b2'),
    ...cross(-1.15, 2.5, 1.2), ...cross(0, 3.5, 1.7), ...cross(1.15, 2.5, 1.2),
    P('box', [0.9, 0.5, 0.08], [0, 2.5, 0.14], '#ffbe2e', [0, 0, 0.12]), P('box', [0.18, 1.1, 0.07], [-0.42, 2.0, 0.15], '#ffbe2e', [0, 0, 0.08]), P('box', [0.18, 0.9, 0.07], [0.44, 2.1, 0.15], '#ffbe2e', [0, 0, -0.1])],
  0, -4.4, 0.35, 1.75);
  const wax = []; for (let i = 0; i < 9; i++) wax.push(P('cyl', [0.09, 0.2 + (i % 3) * 0.08, 0.09], [-1.3 + i * 0.32, 0.74, 0.72 + (i % 2) * 0.14], '#ffc04a'));
  prop(wax, 0, -4.4, 0.35, 0, glowMat); altarL.position.set(0.5, 1.6, -3.0);
}
{ // the ox cart, its load never delivered
  const wheel = x => [P('cyl', [1.7, 0.14, 1.7], [x, 0.85, 0], '#6a5aa6', [0, 0, Math.PI / 2]), P('cyl', [0.4, 0.3, 0.4], [x, 0.85, 0], '#2c2356', [0, 0, Math.PI / 2]), P('cyl', [1.3, 0.16, 1.3], [x, 0.85, 0], '#2c2356', [0, 0, Math.PI / 2])];
  const cart = [...wheel(-0.95), ...wheel(0.95), P('box', [1.6, 0.16, 3.0], [0, 1.0, 0], '#7a68b8'), P('box', [0.12, 0.7, 3.0], [-0.78, 1.35, 0], '#5f529c'), P('box', [0.12, 0.7, 3.0], [0.78, 1.35, 0], '#5f529c'), P('box', [0.14, 0.12, 2.4], [0, 0.75, 2.4], '#5f529c', [0.2, 0, 0])];
  for (let i = 0; i < 14; i++) cart.push(P('cyl', [0.12, 3.3, 0.12], [-0.6 + (i % 7) * 0.2, 1.25 + Math.floor(i / 7) * 0.18 + wr() * 0.1, wr() * 0.5 - 0.2], i % 3 ? '#63b89a' : '#3d8f8c', [Math.PI / 2 + (wr() - 0.5) * 0.1, 0, (wr() - 0.5) * 0.12]));
  for (const [x, z, a] of [[9.6, 6.0, 0.7], [-14.5, 11.2, 2.1], [15.2, -15.6, 1.2]]) prop(cart, x, z, a, 1.55);
}
{ // what is left of the mill
  prop([P('taper', [2.9, 9, 2.9], [0, 4.5, 0], '#63549f'), P('cyl', [2.3, 0.4, 2.3], [0, 8.8, 0], '#8674c4'), P('box', [4.6, 1.5, 0.5], [1.4, 0.75, 1.8], '#574992'), P('box', [0.5, 2.4, 3.2], [-1.6, 1.2, 0.6], '#574992'), P('box', [2.2, 0.8, 0.5], [3.4, 0.4, 0.2], '#4a3e80', [0, 0.7, 0])], -17.4, -17.2, 0.4, 2.5);
}
{ // palms at the crossings: what a bacá should be made to hit
  const palm = []; let bx = 0, y = 0;
  for (let i = 0; i < 7; i++) { palm.push(P('cyl', [0.4 - i * 0.028, 0.92, 0.4 - i * 0.028], [bx, y + 0.44, 0], i % 2 ? '#7565ae' : '#62549a', [0, 0, -0.03 * i])); bx += 0.03 * i; y += 0.84; }
  for (let i = 0; i < 15; i++) { // each frond rises, then falls: two spines with their blades hanging
    const a = i / 15 * TAU + wr() * 0.2, t = 0.75 + (i % 3) * 0.24, l = 1.35, c = i % 2 ? '#2f9a8c' : '#23717c', out = Math.sin(t) * l, up = Math.cos(t) * l;
    palm.push(P('leaf', [0.3, l * 1.12, 1], [bx, y - 0.1, 0], c, [t, a, 0]), P('leaf', [0.46, l * 1.25, 1], [bx + Math.sin(a) * out * 0.8, y - 0.1 + up * 0.8, Math.cos(a) * out * 0.8], c, [t + 0.95, a, 0]));
  }
  palm.push(P('ball', [0.36, 0.36, 0.36], [bx + 0.2, y - 0.25, 0.16], '#4a3b7c'), P('ball', [0.34, 0.34, 0.34], [bx - 0.16, y - 0.28, 0.2], '#4a3b7c'));
  const spots = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i || j) spots.push([i * PLOT + (wr() < 0.5 ? -1 : 1) * 2.5, j * PLOT + (wr() < 0.5 ? -1 : 1) * 2.5]);
  spots.push([-6.6, 4.4], [6.9, -5.4]);
  const ok = spots.filter(([x, z]) => !solidos.some(s => Math.hypot(s.x - x, s.z - z) < s.r + 1.6) && Math.abs(x) < HALF && Math.abs(z) < HALF);
  const g = geo(palm).applyMatrix4(new THREE.Matrix4()); // the fronds turn about the crown: rotate them by hand
  const m = instanced(g, lamD, ok.length, true); m.count = ok.length; m.receiveShadow = false;
  ok.forEach(([x, z], i) => { const M = new THREE.Matrix4().compose(_p.set(x, 0, z), _q.setFromEuler(_e.set(0, wr() * TAU, 0)), _s.setScalar(0.92 + wr() * 0.25)); solidos.push({ x, z, r: 0.42, ver: v => { m.setMatrixAt(i, v ? M : DUMMY_ZERO); m.instanceMatrix.needsUpdate = true; } }); });
  world.add(m);
}

// The cane itself: it sways, leans away from the hero, hides what walks in it, and can be cut.
const caneU = { uT: { value: 0 }, uHero: { value: new THREE.Vector2() } };
const caneMat = mundano(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), s => {
  Object.assign(s.uniforms, caneU);
  s.vertexShader = 'uniform float uT; uniform vec2 uHero;\n' + s.vertexShader.replace('#include <project_vertex>', `
    vec4 mvPosition = vec4(transformed, 1.);
    #ifdef USE_INSTANCING
      mvPosition = instanceMatrix * mvPosition;
      float up = max(mvPosition.y, 0.); vec2 root = instanceMatrix[3].xz;
      mvPosition.x += sin(uT * 1.5 + root.x * .5 + root.y * .32) * .055 * up * up * .6;
      vec2 away = root - uHero; float far = length(away);
      mvPosition.xz += away / max(far, .05) * (1. - smoothstep(.5, 2.3, far)) * .5 * up;
    #endif
    mvPosition = modelViewMatrix * mvPosition;
    gl_Position = projectionMatrix * mvPosition;`);
});
const canes = [], caneCells = new Map(), CELL = 2;
const cellKey = (x, z) => Math.floor(x / CELL) * 512 + Math.floor(z / CELL);
for (let x = -42; x <= 42; x += 1.32) for (let z = -42; z <= 42; z += 1.35) {
  const cx = x + (wr() - 0.5) * 0.55, cz = z + (wr() - 0.5) * 0.3, edge = Math.max(Math.abs(cx), Math.abs(cz)) > HALF + 0.4;
  if (!edge && (isOpen(cx, cz) || wr() < 0.16 || solidos.some(s => Math.hypot(s.x - cx, s.z - cz) < s.r + 0.5))) continue;
  const c = { x: cx, z: cz, yaw: wr() * TAU, s: 0.82 + wr() * 0.36, shade: 0.4 + wr() * 0.36, cut: false, edge, i: canes.length };
  canes.push(c); const k = cellKey(cx, cz); if (!caneCells.has(k)) caneCells.set(k, []); caneCells.get(k).push(c);
}
const caneMesh = (() => {
  const g = gen(12), parts = [];
  for (let i = 0; i < 6; i++) {
    const x = (g() - 0.5) * 0.8, z = (g() - 0.5) * 0.8, h = 1.5 + g() * 0.6, tx = (g() - 0.5) * 0.12, tz = (g() - 0.5) * 0.12;
    parts.push(P('stalk', [0.1, h, 0.1], [x, h / 2, z], i % 2 ? '#2a7f86' : '#226a78', [tx, 0, tz]));
    for (let j = 0; j < 4; j++) { const a = g() * TAU, t = 0.45 + g() * 0.75, l = 0.8 + g() * 0.5; // up, then over: two blades make one leaf
      const y0 = h * (0.62 + g() * 0.32), x1 = x + Math.sin(a) * Math.sin(t) * l * 0.62, z1 = z + Math.cos(a) * Math.sin(t) * l * 0.62, y1 = y0 + Math.cos(t) * l * 0.62, c = g() < 0.5 ? '#2f9c92' : '#25808a';
      parts.push(P('leaf', [0.12, l * 0.7, 1], [x, y0, z], c, [t, a, 0]), P('leaf', [0.12, l * 0.75, 1], [x1, y1, z1], g() < 0.22 ? '#9fb95a' : c, [t + 1.0, a, 0])); }
  }
  const m = instanced(geo(parts), caneMat, canes.length, true); m.count = canes.length; m.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  world.add(m); return m;
})();
function setCane(c) {
  caneMesh.setMatrixAt(c.i, _m.compose(_p.set(c.x, 0, c.z), _q.setFromEuler(_e.set(0, c.yaw, 0)), _s.set(c.s, c.fuera ? 0 : c.cut ? 0.13 : c.s, c.s)));
}
function growCane() { for (const c of canes) { c.cut = false; setCane(c); const k = c.shade * (c.edge ? 0.35 : 0.72); caneMesh.setColorAt(c.i, _c.setRGB(k, k, k)); } caneMesh.instanceMatrix.needsUpdate = caneMesh.instanceColor.needsUpdate = true; }
function cutCane(x, z, r, yaw = 0, cos = -2) { // a circle, or the part of it in front of `yaw`
  let n = 0;
  for (let gx = Math.floor((x - r) / CELL); gx <= Math.floor((x + r) / CELL); gx++) for (let gz = Math.floor((z - r) / CELL); gz <= Math.floor((z + r) / CELL); gz++)
    for (const c of caneCells.get(gx * 512 + gz) || []) {
      if (c.cut || c.edge) continue;
      const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz);
      if (d > r || (d > 0.5 && (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d < cos)) continue;
      c.cut = true; setCane(c); n++;
      if (n < 14) for (let i = 0; i < 3; i++) spark(c.x, 0.6 + vr() * 0.8, c.z, (vr() - 0.5) * 5 + dx * 1.2, 2 + vr() * 4, (vr() - 0.5) * 5 + dz * 1.2, 0.5 + vr() * 0.4, 0.07, TINT.straw, 13, 0.75);
    }
  if (n) caneMesh.instanceMatrix.needsUpdate = true;
  return n;
}

// ---- The edge of the level: a wire fence with warning tape, and a band of light on the ground that
// wakes as the hero comes near. Acid yellow, a colour no foe and no blow ever uses.
let limite = HALF;
const POSTES = 160, posteMesh = instanced(geo([P('box', [0.2, 1.7, 0.2], [0, 0.85, 0], '#8f7fd0'), P('box', [0.26, 0.16, 0.26], [0, 1.72, 0], '#d8cfff'), P('box', [0.1, 0.1, 0.6], [0, 1.7, -0.22], '#8f7fd0', [0.7, 0, 0])]), lam, POSTES, true);
const bordeMat = (cuerpo, extra = {}) => new THREE.ShaderMaterial({ uniforms: bordeU, side: THREE.DoubleSide, ...extra, vertexShader: 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec2 vUv; varying vec3 vP; uniform vec2 uQuien; uniform float uLim, uT; void main(){ float cerca = 1. - smoothstep(1.5, 8., distance(vP.xz, uQuien)), u = vUv.x * uLim * 2.; ${cuerpo} }` });
const cintaMat = bordeMat('float k = step(.5, fract(u * .9 + vUv.y * .6)); gl_FragColor = vec4(mix(vec3(.02, .015, .05), vec3(.62, .8, .03), k) * (.55 + cerca), 1.);'); // the tape
const alambreMat = bordeMat('float pua = step(.82, fract(u * 1.6)); gl_FragColor = vec4(vec3(.22, .24, .5) * (.7 + pua + cerca * .6), 1.);');
const bandaMat = bordeMat('float v = 1. - vUv.y, f = fract(v * 1.6 - abs(fract(u * .5) - .5) * .8 + uT * .5), l = max(smoothstep(.84, .9, v), step(.6, f) * v * (.15 + cerca)); if (l < .06) discard; gl_FragColor = vec4(vec3(.7, 1., .04) * l * (.4 + 2.6 * cerca), 1.);', { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); // arrows that point back inside
const vallas = [0, 1, 2, 3].map(i => { // one side, one unit long: ponerLimite stretches it
  const g = new THREE.Group(), pon = (geom, mat) => { const m = new THREE.Mesh(geom, mat); g.add(m); return m; };
  for (const y of [0.35, 0.75, 1.5]) pon(new THREE.PlaneGeometry(1, 0.055).translate(0, y, 0), alambreMat); pon(new THREE.PlaneGeometry(1, 0.26).translate(0, 1.14, 0), cintaMat);
  pon(new THREE.PlaneGeometry(1, 1.5).rotateX(-Math.PI / 2).translate(0, 0.045, -0.78), bandaMat); g.rotation.y = i * Math.PI / 2; world.add(g); return g;
});
world.add(posteMesh);
function ponerLimite(n) { // the level reaches n units from the middle: the fence, the dark beyond it, and nothing solid left astride
  limite = n; bordeU.uLim.value = n; let k = 0;
  vallas.forEach((g, i) => { const a = i * Math.PI / 2; g.position.set(Math.sin(a) * n, 0, Math.cos(a) * n); g.scale.set(n * 2, 1, 1); const m = Math.ceil(n * 2 / 2.4); for (let j = 0; j < m && k < POSTES; j++) { const u = -n + j * n * 2 / m; posteMesh.setMatrixAt(k++, _m.compose(_p.set(Math.sin(a) * n + Math.cos(a) * u, 0, Math.cos(a) * n - Math.sin(a) * u), _q.setFromEuler(_e.set(0, a, 0)), _s.set(1, 0.92 + (j * 7 % 5) * 0.05, 1))); } });
  posteMesh.count = k; posteMesh.instanceMatrix.needsUpdate = true; SOLIDS.length = 0;
  for (const s of solidos) { const cruza = Math.abs(Math.max(Math.abs(s.x), Math.abs(s.z)) - n) < s.r + 0.9; s.ver(!cruza); if (!cruza) SOLIDS.push(s); }
  for (const c of canes) { const d = Math.max(Math.abs(c.x), Math.abs(c.z)); c.edge = d > n + 0.4; c.fuera = c.casa || (d > n - 0.9 && d < n + 0.9); } growCane();
}
ponerLimite(limite);

// Doña Mechi's shop, ready for whoever builds the store: colmado(x, z, yaw) puts it in the field and gives back its group.
function colmado(x, z, yaw = 0) {
  const g = new THREE.Group(), p = [], caja = (s, at, c, r) => p.push(P('box', s, at, c, r)), pon = (piezas, mat) => { const m = new THREE.Mesh(geo(piezas), mat); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  for (const [a, b] of [[-1.7, -0.9], [1.7, -0.9], [-1.7, 0.9], [1.7, 0.9]]) caja([0.16, 2.6, 0.16], [a, 1.3, b], '#6a5aa6');
  for (let i = 0; i < 9; i++) { caja([0.38, 1.9, 0.08], [-1.6 + i * 0.4, 0.95, -0.92], i % 2 ? '#2f9a8c' : '#ffb03a'); caja([0.44, 0.07, 2.6], [-1.78 + i * 0.44, 2.72 + (i % 2) * 0.05, 0.12], i % 3 ? '#8674c4' : '#5f529c', [0.14, 0, 0]); } // painted boards and a tin roof
  caja([3.5, 0.9, 0.12], [0, 0.45, 0.86], '#ffb03a'); caja([3.5, 0.14, 0.12], [0, 0.5, 0.94], '#fff3d9'); caja([3.8, 0.12, 0.66], [0, 0.96, 0.92], '#7a68b8');
  caja([2.7, 0.56, 0.1], [0, 2.36, 1.12], '#fff3d9', [0.1, 0, 0.03]); for (let i = 0; i < 7; i++) caja([0.2, 0.1 + (i * 5 % 3) * 0.1, 0.06], [-1 + i * 0.33, 2.36, 1.2], i % 2 ? '#2f9a8c' : '#d9336a', [0.1, 0, i * 0.4]); // a sign nobody can read any more
  for (let i = 0; i < 9; i++) p.push(P('cone', [0.13, 0.44, 0.13], [-1.35 + Math.sin(i * 2.4) * 0.16, 1.95 - (i / 3 | 0) * 0.2, 1.1 + Math.cos(i * 2.4) * 0.14], i % 4 ? '#c8d838' : '#8fc23a', [2.7, i * 2.4, 0])); // plantains
  for (let i = 0; i < 9; i++) p.push(P('taper', [0.62, 0.34, 0.4], [(i < 5 ? -2.4 + i * 0.02 : 2.35), 0.17 + (i < 5 ? [0, 0, 0, 0.3, 0.3][i] : [0, 0, 0.3, 0.3][i - 5]), 1.2 - (i < 5 ? [0, 0.6, 1.2, 0.3, 0.9][i] : [0, 0.6, 0.3, 0.9][i - 5])], i % 2 ? '#7a6ab0' : '#6a5c9c', [0, 1.5, 0])); // sandbags
  caja([0.9, 0.42, 0.5], [0.9, 1.23, 0.92], '#3f7f6a'); caja([0.94, 0.08, 0.54], [0.9, 1.46, 0.92], '#2c5f58', [0, 0, 0.06]); caja([0.5, 0.12, 0.02], [0.9, 1.24, 1.18], '#ffbe2e'); caja([0.03, 0.5, 0.03], [0.1, 2.4, 0.5], '#2c2356');
  pon(p, lam); pon([P('ball', [0.2, 0.26, 0.2], [0.1, 2.08, 0.5], '#ffd27a')], glowMat); const luz = new THREE.PointLight(0xffd48a, 7, 7, 1.5); luz.position.set(0.1, 2.0, 0.9); g.add(luz);
  g.position.set(x, 0, z); g.rotation.y = yaw; world.add(g); solidos.push({ x, z, r: 2.1, ver: v => { g.visible = v; } }); for (const c of canes) if (Math.hypot(c.x - x, c.z - z) < 3.6) c.casa = true; ponerLimite(limite); return g;
}

// The plane they fell out of, for the story: avionCaido(x, z, yaw) lays it down and gives back its group.
function avionCaido(x, z, yaw = 0) {
  const g = new THREE.Group(), p = [], deja = [0.2, -0.35, 0.1, -0.15, 0.4, -0.3, 0.15, 0.3, -0.2, 0.05, -0.4, 0.25];
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU, s = Math.sin(a), c = Math.cos(a), claro = i % 6 === 2 || i % 6 === 3; if (i === 5 || i === 6) continue; // sheet by sheet, and some of them gone
    p.push(P('box', [0.86, 0.1, 6.4 + deja[i] * 2], [s * 1.6, 1.35 + c * 1.6, deja[i]], claro ? '#d8d2ff' : i % 2 ? '#8f86c8' : '#7a70b4', [0, 0, -a])); if (claro) for (let j = 0; j < 5; j++) p.push(P('box', [0.06, 0.34, 0.42], [s * 1.66, 1.35 + c * 1.6, -2 + j], '#1a1438', [0, 0, Math.PI / 2 - a])); }
  for (const zc of [-2.6, -0.9, 0.9, 2.6]) for (let i = 0; i < 12; i++) if (i !== 5 && i !== 6) { const a = (i + 0.5) / 12 * TAU; p.push(P('box', [0.9, 0.16, 0.14], [Math.sin(a) * 1.5, 1.35 + Math.cos(a) * 1.5, zc], '#3a2f66', [0, 0, -a])); }
  p.push(P('box', [4.6, 0.16, 1.7], [3.6, 0.7, 0.6], '#8f86c8', [0, 0.24, -0.26]), P('box', [1.9, 0.12, 1.3], [-3.0, 0.4, -1.2], '#7a70b4', [0.1, -0.5, 0.3]), P('box', [0.16, 2.6, 1.5], [0, 3.6, -3.3], '#8f86c8', [-0.4, 0, 0.1]), P('box', [2.8, 0.12, 0.9], [0, 2.9, -3.7], '#7a70b4', [0, 0, 0.12]), P('box', [0.18, 0.5, 1.3], [0, 4.2, -3.5], '#ffb03a', [-0.4, 0, 0.1]),
    P('cyl', [0.9, 1.4, 0.9], [4.4, 0.5, 1.7], '#4a3e80', [Math.PI / 2, 0.24, 0]), P('box', [0.2, 2.3, 0.06], [4.7, 0.6, 2.46], '#a893e0', [0.1, 0, 0.7]), P('box', [0.9, 0.6, 0.7], [-1.9, 0.3, 3.8], '#3f7f6a', [0, 0.5, 0]), P('box', [0.8, 0.5, 0.6], [-1.0, 0.25, 4.6], '#2c5f58', [0, -0.3, 0.1]), P('leaf', [2.4, 2.6, 1], [1.4, 0.1, 4.2], '#d8d2ff', [1.35, 0.6, 0]));
  const m = new THREE.Mesh(geo(p), lamD); m.castShadow = true; m.receiveShadow = true; const f = new THREE.Mesh(geo([P('cone', [0.5, 0.9, 0.5], [4.5, 0.9, 2.2], '#ff9a3a'), P('cone', [0.3, 0.6, 0.3], [4.1, 0.9, 2.3], '#ffd27a')]), glowMat), luz = new THREE.PointLight(0xffb45a, 9, 9, 1.5); luz.position.set(4.4, 2, 2.4); g.add(m, f, luz);
  g.position.set(x, 0, z); g.rotation.y = yaw; world.add(g); const s = Math.sin(yaw), c = Math.cos(yaw); for (const [a, b, r] of [[0, 2, 1.8], [0, 0, 1.8], [0, -2.2, 1.8], [4, 0.9, 1.5]]) solidos.push({ x: x + a * c + b * s, z: z - a * s + b * c, r, ver: v => { g.visible = v; } });
  for (const k of canes) if (Math.hypot(k.x - x, k.z - z) < 5.4) k.casa = true; ponerLimite(limite); return g;
}
