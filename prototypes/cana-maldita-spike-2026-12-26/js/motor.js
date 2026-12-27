// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The 3D view: a low-resolution scene, then occlusion, fog, bloom, ACES, five tones of each hue, the dither and
// the ink line round every body. The camera and the picking.
'use strict';

// ---- 3D: a low-resolution scene, then ambient occlusion, fog, bloom, ACES and the dither ------
const V3 = THREE.Vector3;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: false, powerPreference: 'high-performance' }); }
catch (err) { document.body.textContent = 'Caña Maldita necesita WebGL y este navegador no lo tiene activado.'; throw err; }
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = !CHEAP;
renderer.shadowMap.type = THREE.PCFShadowMap;

// The camera never turns: an isometric view from above. Its axes are constants.
const YAW = Math.PI / 4, ELEV = 43 * Math.PI / 180, CAM_D = 45, NEAR = 1, FAR = 110;
const CF = new V3(-Math.sin(YAW) * Math.cos(ELEV), -Math.sin(ELEV), -Math.cos(YAW) * Math.cos(ELEV));
const CR = new V3(Math.cos(YAW), 0, -Math.sin(YAW));
const CU = CR.clone().cross(CF);
const AWAY = new V3(CF.x, 0, CF.z).normalize(); // "up the screen", along the ground
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, NEAR, FAR);
camera.position.copy(CF).multiplyScalar(-CAM_D); camera.lookAt(0, 0, 0);
const camT = new V3(); let halfW = 16, halfH = 9;

const half = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
const soft = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
const rtScene = new THREE.WebGLRenderTarget(LW, LH, half);
rtScene.depthTexture = new THREE.DepthTexture(LW, LH);
const rtA = new THREE.WebGLRenderTarget(LW >> 2, LH >> 2, soft), rtB = new THREE.WebGLRenderTarget(LW >> 2, LH >> 2, soft);
window.sizeTargets = () => {
  renderer.setSize(LW, LH, false);
  rtScene.setSize(LW, LH); rtA.setSize(LW >> 2, LH >> 2); rtB.setSize(LW >> 2, LH >> 2);
};
const NOISE = `
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }`;
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false });
const brightPass = pass(`varying vec2 vUv; uniform sampler2D tex; uniform vec2 px;
  void main(){ vec3 s = vec3(0.); // only what is brighter than white glows
    for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) s += max(texture2D(tex, vUv + (vec2(x, y) - 1.5) * px).rgb - 1., 0.);
    gl_FragColor = vec4(min(s / 16., vec3(6.)), 1.); }`, { tex: { value: rtScene.texture }, px: { value: new THREE.Vector2() } });
const blurPass = pass(`varying vec2 vUv; uniform sampler2D tex; uniform vec2 dir;
  void main(){ vec3 s = texture2D(tex, vUv).rgb * .227; vec2 a = dir * 1.38, b = dir * 3.23;
    s += (texture2D(tex, vUv + a).rgb + texture2D(tex, vUv - a).rgb) * .316;
    s += (texture2D(tex, vUv + b).rgb + texture2D(tex, vUv - b).rgb) * .07;
    gl_FragColor = vec4(s, 1.); }`, { tex: { value: null }, dir: { value: new THREE.Vector2() } });
const hex3 = h => { const v = parseInt(h.slice(1), 16); return new V3((v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255); };
const INK = '#0a0614', BONE = '#fff3d9', RED = '#ff2740', GOLD = '#ffbe2e';
// The mill painted each gang one colour, to count it from afar: three warm neighbours on the wheel.
const CUADRILLAS = [{ nombre: 'roja', hex: '#ff2e4d' }, { nombre: 'anaranjada', hex: '#ff7a1f' }, { nombre: 'fucsia', hex: '#ff3fa4' }];
const colorDe = f => f.k === 'c' ? '#2fe0d0' : f.k === 'b' ? '#ff1a1a' : CUADRILLAS[(f.cuad || 0) % 3].hex; // a foe's colour: hit ring, clothes and edge
const FILOS = [INK, ...CUADRILLAS.map(c => c.hex), '#2fe0d0', '#ff1a1a', BONE, BONE]; // the thin edge outside the ink: none, the gangs, ciguapa, bacá, anybody posed, and the one who plays (his colour goes round it too)
// Every colour on the screen comes out of tono(): a hue and a saturation go in with one of five tones.
// Shadows turn towards indigo, the middle stays pure, lights turn towards cream.
const TONOS_GLSL = `
  vec3 hsv(float h, float s, float v){ vec3 p = abs(fract(h + vec3(0., 2. / 3., 1. / 3.)) * 6. - 3.); return v * mix(vec3(1.), clamp(p - 1., 0., 1.), s); }
  float gira(float h, float a, float k){ return h + (fract(a - h + .5) - .5) * k; }
  vec3 tono(float h, float s, int k){
    if (k <= 0) return vec3(.04, .024, .08);
    if (k == 1) return mix(vec3(.17, .14, .28), hsv(gira(h, .7, .2), .9, .36), s);
    if (k == 2) return mix(vec3(.43, .4, .46), hsv(gira(h, .7, .06), .9, .64), s);
    if (k == 3) return mix(vec3(.74, .72, .71), hsv(h, .88, 1.), s);
    return mix(vec3(.95, .93, .88), hsv(gira(h, .13, .3 - .26 * smoothstep(.3, .46, h) * (1. - smoothstep(.72, .86, h))), .45, 1.), s); }`;
const finalPass = pass(`varying vec2 vUv; ${NOISE} ${TONOS_GLSL}
  uniform sampler2D tex, dep, glow; uniform vec3 filo[8], orilla[16], suyo, T, R, U, F, hero;
  uniform vec2 ext, off, res; uniform ivec2 raya; uniform float time, dith, expo, viveza, aoK, fogK, bloomK, dawn, pain;
  float b2(vec2 a){ a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
  float b4(vec2 a){ return b2(.5 * a) * .25 + b2(a); }
  vec3 wpos(vec2 uv){ float z = ${NEAR.toFixed(1)} + texture2D(dep, uv).r * ${(FAR - NEAR).toFixed(1)};
    vec2 n = (uv * 2. - 1.) * ext; return T + R * n.x + U * n.y + F * (z - ${CAM_D.toFixed(1)}); }
  float aces(float x){ return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); }
  float hondo(ivec2 p){ return texelFetch(dep, p, 0).r * ${(FAR - NEAR).toFixed(1)}; }
  int marca(float a){ int m = a < -.5 ? int(.5 - a) : 0; return m > 0 && abs(a + float(m)) < .01 ? m - 1 : -1; } // a body signs its dots in the alpha: edge + 8 * line + 128 * body
  void main(){
    ivec2 at = ivec2(gl_FragCoord.xy); vec4 raw = texelFetch(tex, at, 0); int yo = marca(raw.a), mia = yo >> 3 & 15;
    vec2 cell = floor(gl_FragCoord.xy) + off; // the pattern sticks to the ground, not to the glass
    float b = b4(cell) + .03125;
    vec3 c = yo < 0 ? raw.rgb : vec3(0.); float lit = max(c.r, max(c.g, c.b));

    // The ink falls on whatever lies behind an edge: thick round a body, with its gang's colour
    // outside it, and thinner between the limbs of one body.
    int gr = min(raya.x, 2); bool clarea = false; int tinta = -1, r = raya.x + 2; float z0 = hondo(at), cerca = 1e3;
    if (yo >= 0 || lit < 1.) for (int y = -r; y <= r; y++) for (int x = -r; x <= r; x++) {
      int d2 = x * x + y * y; if (d2 == 0 || d2 > r * r) continue;
      ivec2 q = clamp(at + ivec2(x, y), ivec2(0), ivec2(res) - 1); int el = marca(texelFetch(tex, q, 0).a); if (el < 0 || el == yo || (el & 7) == 0) continue; /* edge 0: a ghost has no line */
      int suya = el >> 3 & 15; float dz = z0 - hondo(q); // above 0: the neighbour is in front
      if (yo < 0 || (el >> 7) != (yo >> 7)) { if (dz > (yo < 0 ? -.7 : .02) && float(d2) < cerca) { int e = d2 <= gr * gr ? 0 : d2 <= (gr + 1) * (gr + 1) ? el & 7 : (el & 7) == 7 ? 8 : -1; if (e >= 0) { cerca = float(d2); tinta = e; } } }
      else if (cerca > 0. && suya != 15 && mia != 15 && suya != mia) { /* one dot between two pieces of a body, more where one stands clear of the other; black on black the line turns pale, as in the prints */ int w = raya.y + (dz > .16 ? 1 : 0); if (d2 <= w * w && (raya.x > 3 || abs(dz) > .045 || (suya == 3 || mia == 3)) && (abs(dz) < .1 ? suya > mia : dz > 0.)) { if (raw.r < .2 && texelFetch(tex, q, 0).r < .2) { if (raya.x > 3 && d2 <= raya.y * raya.y) clarea = true; } else { tinta = 0; cerca = 0.; } } }
    }
    if (tinta >= 0) { gl_FragColor = vec4(tinta == 8 ? suyo : filo[tinta], 1.); return; }
    if (clarea) { gl_FragColor = vec4(tono(.7, .6, 1), 1.); return; }
    if (yo >= 0) { // a body brings its tone, hue and saturation ready made, so no light moves it to another family
      if (mia == 15) { gl_FragColor = vec4(raw.rgb / max(1., max(raw.r, max(raw.g, raw.b))), 1.); return; } // a flame, an eye
      // a hard light from behind, on the right: it runs along the edge of every limb, in the colour of his flare or his gang
      int w = raya.x > 3 ? 2 : 1; bool luz = false;
      for (int i = 1; i <= w && !luz; i++) for (int j = 0; j < 2; j++) { ivec2 p = clamp(at + ivec2(i, j * i), ivec2(0), ivec2(res) - 1); int el = marca(texelFetch(tex, p, 0).a); float dz = hondo(p) - z0; if (el != yo && (el < 0 || (el >> 3 & 15) != 15) && (el < 0 || (el >> 3) != (yo >> 3)) && dz > (el < 0 || (el >> 7) != (yo >> 7) ? .12 : (yo & 7) >= 6 ? 1e3 : .3)) luz = true; } // the heroes keep it for their outline: inside their black there is nothing
      int bajo = marca(texelFetch(tex, max(at - ivec2(0, 2), ivec2(0)), 0).a), junto = marca(texelFetch(tex, max(at - ivec2(3, 0), ivec2(0)), 0).a), lejos = raya.x > 3 ? -1 : marca(texelFetch(tex, min(at + ivec2(7, 0), ivec2(res) - 1), 0).a); if (luz && bajo >= 0 && (bajo >> 7) == (yo >> 7) && (junto >> 7) == (yo >> 7) && (lejos < 0 || (lejos >> 7) != (yo >> 7))) { /* never under a sole */ vec3 o = (yo & 7) >= 6 ? orilla[yo >> 7 & 15] : mix(filo[yo & 7], vec3(1., .93, .8), .3); gl_FragColor = vec4(o, 1.); return; }
      float k = floor(raw.r * 5. + .001); gl_FragColor = vec4(tono(raw.g, min(raw.b * viveza, 1.), int(k)) * (.84 + .32 * (raw.r * 5. - k)), 1.); return; }

    vec3 P = wpos(vUv);
    if (aoK > 0.) { // ambient occlusion from the depth of the neighbours
      vec3 N = normalize(cross(dFdx(P), dFdy(P))); if (dot(N, F) > 0.) N = -N;
      float s = 0.;
      for (int i = 0; i < 12; i++) { float r = (float(i) + .5) / 12., a = b * 6.283 + float(i) * 2.399;
        vec3 v = wpos(vUv + vec2(cos(a), sin(a)) * r * 1.1 / (2. * ext)) - P; float d2 = dot(v, v);
        s += max(dot(v, N) - .07, 0.) / (d2 + .12) * (1. - smoothstep(1., 2.4, d2)); }
      c *= mix(clamp(1. - s * .2 * aoK, .12, 1.), 1., smoothstep(1., 2., lit));
    }
    vec3 own = c; // the hue is read before the fog, so a warning never fades into another colour
    if (fogK > 0.) { // height fog: thick at the ground, drifting, thinner around the hero's light
      float n = fbm(P.xz * .13 + vec2(time * .07, time * .045));
      float open = mix(.18, 1., smoothstep(3.5, 13., distance(P.xz, hero.xz)));
      float f = 1. - exp(-pow(max(0., 1.5 - P.y), 1.4) * .95 * fogK * smoothstep(.32, .74, n) * open);
      vec3 fog = mix(vec3(.05, .042, .13), vec3(.26, .17, .30), dawn);
      c = mix(c, fog * (1. + .5 * n), f * (1. - smoothstep(1., 2., lit)));
    }
    vec3 halo = texture2D(glow, vUv).rgb * bloomK; c += halo; own += halo;
    vec2 q = vUv - .5; c *= 1. - dot(q, q) * .75;
    if (b < min(pain, 1.) * .8 * smoothstep(.41, .52, max(abs(q.x), q.y))) c = own = vec3(.3, .006, .018); /* a wound: red dots that come in from the sides and the top and thin out; the bottom is where the player reads his life */
    vec3 g = pow(max(own, 0.), vec3(.4545)); float mx = max(g.r, max(g.g, g.b)), d = mx - min(g.r, min(g.g, g.b)), m = mix(.5, b, dith);
    float h = d < 1e-4 ? .7 : fract((mx == g.r ? (g.g - g.b) / d : mx == g.g ? 2. + (g.b - g.r) / d : 4. + (g.r - g.g) / d) / 6.);
    h = h > .075 && h < .17 ? .121 : floor(h * 24. + m) / 24.; // two dozen hues; gold is one of them, so firelight never slides into a gang's orange
    float s = floor(clamp(d / max(mx, 1e-4) * 1.5, 0., 1.) * viveza * 4. + m) / 4.;
    float v = pow(aces(max(c.r, max(c.g, c.b)) * expo), .4545); // ACES first, the dither last
    bool quieto = lit < .8; float k = clamp(floor(v * 4. + m), 0., quieto ? 2. : 4.); // the field never climbs above the second tone nor to full colour: what is bright on this screen is alive, or on fire
    gl_FragColor = vec4(tono(h, min(s, 1.) * (quieto ? .72 : 1.), int(k)) * (quieto ? .82 : 1.), 1.);
  }`, {
  tex: { value: rtScene.texture }, dep: { value: rtScene.depthTexture }, glow: { value: rtA.texture },
  filo: { value: FILOS.map(hex3) }, orilla: { value: Array.from({ length: 16 }, () => new V3(1, 1, 1)) }, suyo: { value: new V3() }, raya: { value: new THREE.Vector2(2, 1) }, T: { value: camT }, R: { value: CR }, U: { value: CU }, F: { value: CF }, hero: { value: new V3() },
  ext: { value: new THREE.Vector2() }, off: { value: new THREE.Vector2() }, res: { value: new THREE.Vector2() },
  time: { value: 0 }, dith: { value: 1 }, expo: { value: 1 }, viveza: { value: 1 }, aoK: { value: 1 }, fogK: { value: 1 }, bloomK: { value: 1 }, dawn: { value: 0 }, pain: { value: 0 },
});
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), quadScene = new THREE.Scene();
quad.frustumCulled = false; quadScene.add(quad);
function blit(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }

const scene3 = new THREE.Scene();
scene3.background = new THREE.Color(0x000000);
const sky = new THREE.HemisphereLight(0x9a8cff, 0x3a2c6e, 0.6);
const moon = new THREE.DirectionalLight(0xbff6ff, 1.7);
const MOON = new V3().addScaledVector(AWAY, 0.62).addScaledVector(CR, -0.78).normalize().multiplyScalar(0.84).add(new V3(0, 0.54, 0)).normalize();
moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
Object.assign(moon.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 1, far: 90 });
moon.shadow.radius = 3.5; moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.03;
const lamp = new THREE.PointLight(0xe9e2ff, 10, 20, 1.5);       // the hero's own light: never warm, or the earth would turn the colour of a foe
const flash = new THREE.PointLight(0xffd27a, 0, 16, 1.4);       // blasts
const fireL = new THREE.PointLight(0xffc25a, 0, 13, 1.4);       // the burning ring
const altarL = new THREE.PointLight(0xffd48a, 11, 9, 1.5);      // the candles of the calvary
scene3.add(sky, moon, moon.target, lamp, flash, fireL, altarL);

// What stands between the camera and the hero opens in dither round him, and firelight paints the world
// gold instead of bending its hue: `mundano` gives both to a material of the world.
const huecoHeroe = { uVe: { value: new V3() } };
const mundano = (mat, antes) => { mat.onBeforeCompile = s => {
  if (antes) antes(s); Object.assign(s.uniforms, huecoHeroe);
  s.fragmentShader = 'uniform vec3 uVe;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
    { vec3 v = -vViewPosition - uVe; float hueco = v.z > .5 ? 1. - smoothstep(1.1, 2., length(v.xy * vec2(1., .85))) : 0.; vec2 c = floor(gl_FragCoord.xy);
      if (hueco > .02 && fract(dot(mod(c, 2.), vec2(.5, .75)) + dot(mod(floor(c * .5), 2.), vec2(.125, .1875))) < hueco * .94) discard;
      vec3 l = outgoingLight / max(diffuseColor.rgb, vec3(.004)); float m = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
      outgoingLight = mix(outgoingLight, vec3(1., .52, .06) * m, smoothstep(.34, .72, (l.r - l.b) / max(l.r, .001)) * step(l.b, l.g)); }
    #include <opaque_fragment>`);
}; return mat; };

// ---- Camera and picking --------------------------------------------------------------------
let viewH = 19, ALPHA = 1; // ALPHA: how far the frame is between the last two steps
let plano = 0; // 0 the usual picture, 1 the one for a boss: further away and higher, so his head clears his own life bar
const vista = () => tune.view_height * (1 + 0.14 * plano), subida = () => -1.1 + 2.3 * plano;
function placeCamera(x, z, view, right = 0, up = -1.1, shaken = false) { // moves in whole dots, so the picture never crawls
  viewH = view; const hh = view / 2 * viewScaleY, hw = view / 2 * W / H * viewScaleX;
  if (hh !== halfH || hw !== halfW || camera.top !== hh) { halfH = hh; halfW = hw; Object.assign(camera, { left: -hw, right: hw, top: hh, bottom: -hh }); camera.updateProjectionMatrix(); }
  const dot = 2 * halfH / LH, sh = shaken ? fxs.shake * fxs.shake * tune.shake * 0.42 : 0;
  camT.set(x, 0, z).addScaledVector(AWAY, up).addScaledVector(CR, right);
  const r = camT.dot(CR), u = camT.dot(CU), rr = Math.round((r + Math.sin(fxs.time * 83) * sh) / dot), uu = Math.round((u + Math.sin(fxs.time * 97 + 1) * sh) / dot);
  camT.addScaledVector(CR, rr * dot - r).addScaledVector(CU, uu * dot - u);
  finalPass.uniforms.off.value.set((rr % 8 + 8) % 8, (uu % 8 + 8) % 8);
  camera.position.copy(camT).addScaledVector(CF, -CAM_D);
}
function hudToWorld(mx, my, h = 0) {
  const k = viewH / H, r = (mx - W * viewScaleX / 2) * k, u = (H * viewScaleY / 2 - my) * k;
  const t = (h - camT.y - CU.y * u) / CF.y; return { x: camT.x + CR.x * r + CU.x * u + CF.x * t, z: camT.z + CR.z * r + CU.z * u + CF.z * t };
}
function worldToHud(x, y, z) {
  const k = H / viewH, dx = x - camT.x, dy = y - camT.y, dz = z - camT.z;
  return { x: W * viewScaleX / 2 + (dx * CR.x + dz * CR.z) * k, y: H * viewScaleY / 2 - (dx * CU.x + dy * CU.y + dz * CU.z) * k };
}
function pickFoe() {
  let best = 0, bd = 0; const k = H / viewH;
  for (const f of foes) { if (!alive(f) || f.hid) continue; const s = worldToHud(f.x, f.k === 'b' ? 1.2 : 0.9, f.z), d = Math.hypot(s.x - mouse.x, s.y - mouse.y) - (f.r + 0.34) * k; if (d < bd) { bd = d; best = f.id; } }
  return best;
}

function draw3D(o = {}) {
  const a = ALPHA, hx = lerp(me.px, me.x, a), hz = lerp(me.pz, me.z, a), t = fxs.time, u = finalPass.uniforms;
  placeCamera(o.x ?? hx, o.z ?? hz, o.view || vista(), o.right || 0, o.up ?? subida(), true);
  const T = tune.run_length, dawn = state.won ? 1 : clamp((state.t - (T - 25)) / 25, 0, 1);
  sky.intensity = 0.6 + dawn * 1.2; moon.intensity = 1.7 + dawn * 1.1; moon.color.setRGB(0.5 + dawn * 0.5, 0.92 - dawn * 0.34, 1 - dawn * 0.35);
  moon.target.position.set(Math.round(camT.x), 0, Math.round(camT.z)); moon.position.copy(moon.target.position).addScaledVector(MOON, 45);
  lamp.position.set(hx - AWAY.x * 1.7, 4.8, hz - AWAY.z * 1.7); lamp.intensity = 13 * (1 + Math.sin(t * 9) * 0.03); flash.intensity = fxs.flash;
  const z0 = zones[zones.length - 1]; fireL.intensity = z0 ? 13 * Math.min(1, z0.t) * (0.85 + Math.sin(t * 31) * 0.15) : 0; if (z0) fireL.position.set(z0.x, 3, z0.z);
  altarL.intensity = 11 * (0.9 + Math.sin(t * 13) * 0.06 + Math.sin(t * 29) * 0.05);
  caneU.uT.value = t; caneU.uHero.value.set(hx, hz); bordeU.uT.value = t; bordeU.uQuien.value.set(hx, hz); groundMat.normalScale.setScalar(tune.fx_normal);

  for (const k in herds) herds[k].begin();
  ringN = 0; for (const s of strips) for (const m of s) m.visible = false; stripN = 0;
  for (const f of foes) {
    if (f.hid) continue; const x = lerp(f.px, f.x, a), z = lerp(f.pz, f.z, a); drawFoe(f, x, z);
    if (f.dead) continue;
    if (f.id === me.hover) ring(x, z, f.r + 0.32, TINT.red);
    if (f.st === 'wind' && f.k === 'b') strip(x, z, f.yaw, 15, 2.2, 1 - f.t / tune.baca_warn);
    if (f.st === 'wind' && f.k === 'c') strip(x, z, f.yaw, 9, 1, 1 - f.t / tune.cig_warn);
    if (f.st === 'stun') ring(x, z, f.r + 0.5 + Math.sin(t * 8) * 0.12, TINT.gold);
  }
  if (!o.noHero) drawHero(hx, hz);
  for (const q of posadas.splice(0)) figuraPosada(...q); // what drawFigure asked for since the last frame
  for (const k in herds) herds[k].end();
  if (me.aim) ring(hx, hz, N('melee_range'), [0.7, 0.62, 0.48]);
  for (const m of markers) { const k = m.t / 0.32; ring(m.x, m.z, 0.15 + k * 0.62, m.tint); ring(m.x, m.z, 0.08 + k * 0.26, m.tint); }
  for (const q of zones) ring(q.x, q.z, tune.e_radius, TINT.ember);
  let bn = 0;
  for (const b of blades) {
    if (b.wait > 0) { if (b.wait < 0.5) ring(b.x, b.z, 2.1 * (1 - b.wait * 0.6), TINT.gold); continue; }
    const y = b.fall > 0 ? b.fall / 0.3 * 15 : -0.35 - Math.max(0, b.stuck - 0.85) * 7;
    if (bn < 30) bladeMesh.setMatrixAt(bn++, _m.compose(_p.set(b.x, y, b.z), _q.setFromEuler(_e.set(0.12, b.yaw, 0.1)), _s.setScalar(1)));
  }
  bladeMesh.count = bn; bladeMesh.instanceMatrix.needsUpdate = true;
  ringMesh.count = ringN; ringMesh.instanceMatrix.needsUpdate = true; ringMesh.instanceColor.needsUpdate = true;
  let n = 0;
  for (const s of sparks) {
    if (s.t <= 0) continue; const k = s.size * Math.min(1, s.t / s.life * 1.7);
    if (s.long) { const v = Math.hypot(s.vx, s.vz); _q.setFromEuler(_e.set(-Math.atan2(s.vy, v), Math.atan2(s.vx, s.vz), 0, 'YXZ')); _s.set(k, k, s.long); }
    else { _q.setFromEuler(_e.set(s.a, s.a * 0.7, 0)); _s.setScalar(k); }
    sparkMesh.setMatrixAt(n, _m.compose(_p.set(s.x, s.y, s.z), _q, _s)); sparkMesh.setColorAt(n++, _c.setRGB(...s.tint));
  }
  sparkMesh.count = n; sparkMesh.instanceMatrix.needsUpdate = true; sparkMesh.instanceColor.needsUpdate = true;
  let pn = 0; for (const p of prints) if (p.t > 0) { const k = Math.min(1, p.t / 0.8) * 1.25; printMesh.setMatrixAt(pn++, _m.compose(_p.set(p.x, 0.06, p.z), _q.setFromEuler(_e.set(0, p.yaw, 0)), _s.set(k, 1, k))); }
  printMesh.count = pn; printMesh.instanceMatrix.needsUpdate = true;
  for (const c of arcs) if (c.t > 0) { const k = c.t / c.life; c.m.position.set(c.x, c.y, c.z); c.m.rotation.y = c.yaw; c.m.scale.setScalar(c.r * (1 + c.grow * (1 - k))); c.m.material.opacity = c.hold ? 0.95 : Math.min(1, k * 1.5) * c.soft; }

  huecoHeroe.uVe.value.set(hx - camera.position.x, 1.25 - camera.position.y, hz - camera.position.z); { const v = huecoHeroe.uVe.value, x = v.dot(CR), y = v.dot(CU), z = -v.dot(CF); v.set(x, y, z); }
  figU.uGolpe.value.set(flash.position.x, flash.position.y, flash.position.z, fxs.flash); figU.uFuego.value.set(fireL.position.x, fireL.position.y, fireL.position.z, fireL.intensity);
  camera.updateMatrixWorld();
  renderer.setRenderTarget(rtScene); renderer.render(scene3, camera);
  const bloom = CHEAP ? 0 : tune.fx_bloom;
  if (bloom > 0) {
    brightPass.uniforms.px.value.set(1 / LW, 1 / LH); blit(brightPass, rtA);
    for (const w of [1, 2.2]) { blurPass.uniforms.tex.value = rtA.texture; blurPass.uniforms.dir.value.set(w / rtA.width, 0); blit(blurPass, rtB); blurPass.uniforms.tex.value = rtB.texture; blurPass.uniforms.dir.value.set(0, w / rtA.height); blit(blurPass, rtA); }
  }
  u.suyo.value.copy(HEX_HEROE[me.cls] || HEX_HEROE.sword);
  const raya = clamp(Math.round(LH / viewH * 0.09), 1, 4); figU.uFino.value = raya > 3 ? 0.62 : 0.86; u.raya.value.set(raya, clamp(Math.round(LH / viewH * 0.02), 1, 2)); u.res.value.set(LW, LH); // the line keeps its weight when the camera comes closer
  u.ext.value.set(halfW, halfH); u.hero.value.set(hx, 0, hz); u.time.value = t; u.dith.value = tune.dither; u.expo.value = tune.exposure; u.viveza.value = CONFIG.fx_color ? tune.fx_color : 1; u.dawn.value = dawn; u.pain.value = fxs.pain;
  u.aoK.value = CHEAP ? 0 : tune.fx_ao; u.fogK.value = tune.fx_fog; u.bloomK.value = bloom;
  blit(finalPass, null);
}
