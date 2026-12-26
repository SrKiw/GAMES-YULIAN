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
const groundMat = mundano(new THREE.MeshStandardMaterial({ map: rtAlbedo.texture, normalMap: rtNormal.texture, roughnessMap: rtRough.texture, metalness: 0 }));
const ground = new THREE.Mesh(new THREE.PlaneGeometry(GROUND, GROUND).rotateX(-Math.PI / 2), groundMat);
ground.receiveShadow = true; scene3.add(ground);

const lamD = mundano(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
const wr = gen((Number(params.get('seed')) || CONFIG.seed) * 31 + 7); // the field: its own dice
const SOLIDS = []; // { x, z, r }: what stops a hero, a horde and a charging bacá
function prop(parts, x, z, yaw, r, mat = lam) {
  const m = new THREE.Mesh(geo(parts), mat); m.position.set(x, 0, z); m.rotation.y = yaw; m.castShadow = true; m.receiveShadow = true;
  world.add(m); if (r) SOLIDS.push({ x, z, r }); return m;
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
  const ok = spots.filter(([x, z]) => !SOLIDS.some(s => Math.hypot(s.x - x, s.z - z) < s.r + 1.6) && Math.abs(x) < HALF && Math.abs(z) < HALF);
  const g = geo(palm).applyMatrix4(new THREE.Matrix4()); // the fronds turn about the crown: rotate them by hand
  const m = instanced(g, lamD, ok.length, true); m.count = ok.length; m.receiveShadow = false;
  ok.forEach(([x, z], i) => { m.setMatrixAt(i, _m.compose(_p.set(x, 0, z), _q.setFromEuler(_e.set(0, wr() * TAU, 0)), _s.setScalar(0.92 + wr() * 0.25))); SOLIDS.push({ x, z, r: 0.42 }); });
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
  if (!edge && (isOpen(cx, cz) || wr() < 0.16 || SOLIDS.some(s => Math.hypot(s.x - cx, s.z - cz) < s.r + 0.5))) continue;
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
      parts.push(P('leaf', [0.12, l * 0.7, 1], [x, y0, z], c, [t, a, 0]), P('leaf', [0.12, l * 0.75, 1], [x1, y1, z1], g() < 0.55 ? '#e2f25a' : c, [t + 1.0, a, 0])); }
  }
  const m = instanced(geo(parts), caneMat, canes.length, true); m.count = canes.length; m.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  world.add(m); return m;
})();
function setCane(c) {
  caneMesh.setMatrixAt(c.i, _m.compose(_p.set(c.x, 0, c.z), _q.setFromEuler(_e.set(0, c.yaw, 0)), _s.set(c.s, c.cut ? 0.13 : c.s, c.s)));
}
function growCane() { for (const c of canes) { c.cut = false; setCane(c); caneMesh.setColorAt(c.i, _c.setRGB(c.shade, c.shade, c.shade)); } caneMesh.instanceMatrix.needsUpdate = true; }
growCane();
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
