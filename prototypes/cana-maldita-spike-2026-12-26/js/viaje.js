// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Dan ganas de bajar otra vez después de morir?
// Date: 2026-12-27
// The story mode: what is remembered between runs, the way down room by room, building each room, the doors and their prizes, dying and going back, the fall.
'use strict';

// ---- Tuning: ready to move to config.js as it is. Until then these are used ----------------------------------------
const AJUSTES_VIAJE = {
  his_gente: { value: 0.8, min: 0.2, max: 3, step: 0.05 },          // how many come out in the first room, against what its data says
  his_gente_mas: { value: 0.1, min: 0, max: 0.6, step: 0.01 },      // added by each room further down
  his_vida: { value: 1, min: 0.2, max: 5, step: 0.05 },             // life of the dead in the first room
  his_vida_mas: { value: 0.22, min: 0, max: 1, step: 0.01 },
  his_dano: { value: 1, min: 0.2, max: 4, step: 0.05 },             // what their blows take in the first room
  his_dano_mas: { value: 0.09, min: 0, max: 0.6, step: 0.01 },
  his_oleada_resto: { value: 3, min: 0, max: 20, step: 1 },         // bodies left standing when the next wave comes out
  his_oleada_espera: { value: 16, min: 4, max: 60, step: 1 },       // s: or it comes out anyway
  his_rezagados: { value: 18, min: 4, max: 90, step: 1 },           // s: without a kill, the last two come up out of the ground beside him
  his_fichas_sala: { value: 3, min: 0, max: 30, step: 1 },          // tokens for clearing a room
  his_fichas_puerta: { value: 12, min: 1, max: 80, step: 1 },       // tokens behind a door that shows them
  his_fichas_jefe: { value: 30, min: 0, max: 200, step: 5 },
  his_cura_puerta: { value: 0.4, min: 0.05, max: 1, step: 0.05 },   // share of his life behind a healing door
  his_nivel_vida: { value: 5, min: 0, max: 40, step: 1 },           // most life gained by each level, for this run
  his_nivel_cura: { value: 14, min: 0, max: 100, step: 1 },         // life given back by each level
  his_mechi_vida: { value: 10, min: 1, max: 60, step: 1 },          // the notebook: most life, for good, each time it is paid
  his_mechi_cura: { value: 6, min: 1, max: 60, step: 1 },           // the notebook: life on walking into a room, each time it is paid
};
for (const k in AJUSTES_VIAJE) if (!CONFIG[k]) CONFIG[k] = AJUSTES_VIAJE[k];
const LIBRETA = [ // what the Sra. Mechi writes down; its names are in dialogos.js. precio: one figure for each time
  { id: 'vida', dice: () => `+${tune.his_mechi_vida} de vida máxima`, precio: [12, 20, 30, 42, 56] },
  { id: 'cura', dice: () => `+${tune.his_mechi_cura} de vida al entrar en cada sala`, precio: [15, 28, 45] },
  { id: 'plato', dice: () => 'Te levantas una vez más en cada bajada', precio: [35, 80] },
];

// ---- What is remembered. If the browser will not keep it, the game goes on without and says so once --------------------------
let modo = params.get('modo') === 'historia' ? 'historia' : 'oleadas', viaje = null, avisoGuardar = '', avisado = false;
const LLAVE = 'cana-maldita-historia', NUEVO = () => ({ version: 1, fichas: 0, bajadas: 0, hechos: {}, mejoras: {}, armas: {}, puestas: {}, ultimo: 'sword', semilla: Number(params.get('seed')) || Math.floor(Date.now() / 1000) % 100000 });
let guardado = NUEVO();
function noGuarda() { if (!avisado) { avisado = true; avisoGuardar = 'Este navegador no deja guardar: lo que ganes dura hasta que cierres la página.'; } }
function cargar() { // whatever is not what it should be is put right, never trusted
  try { const v = JSON.parse(localStorage.getItem(LLAVE) || 'null'), b = NUEVO(), n = x => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0); if (!v || v.version !== 1) return;
    const m = v.mejoras || {}; guardado = { ...b, fichas: n(v.fichas), bajadas: n(v.bajadas), semilla: Number(params.get('seed')) || n(v.semilla) || b.semilla, hechos: v.hechos && typeof v.hechos === 'object' ? v.hechos : {}, mejoras: Object.fromEntries(LIBRETA.map(l => [l.id, Math.min(l.precio.length, n(m[l.id]))])), armas: Object.fromEntries(Object.keys(VARIANTES).filter(k => (v.armas || {})[k]).map(k => [k, 1])), puestas: Object.fromEntries(Object.keys(CLASES).filter(c => { const a = (v.puestas || {})[c]; return VARIANTES[a] && VARIANTES[a].cls === c && (v.armas || {})[a]; }).map(c => [c, v.puestas[c]])), ultimo: CLASES[v.ultimo] ? v.ultimo : 'sword' };
  } catch { noGuarda(); }
}
function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(guardado)); } catch { noGuarda(); } }
const sabe = id => !!guardado.hechos[id];
function hecho(id) { if (!sabe(id)) { guardado.hechos[id] = guardado.bajadas + 1; guardar(); } }
const mejora = id => guardado.mejoras[id] || 0, precioDe = l => l.precio[mejora(l.id)]; // undefined: there is no more of it
function comprar(id) { const l = LIBRETA.find(v => v.id === id), p = precioDe(l); if (p === undefined || guardado.fichas < p) return false; guardado.fichas -= p; guardado.mejoras[id] = mejora(id) + 1; guardar(); return true; }

/** The bench: pays for it the first time, and puts it in his hands. '' is the one he fell with. */
function ponerArma(cls, id) { if (id && !guardado.armas[id]) { const p = VARIANTES[id].precio; if (guardado.fichas < p) return false; guardado.fichas -= p; guardado.armas[id] = 1; } guardado.puestas[cls] = id; guardar(); return true; }

// ---- What people say, one line at a time ------------------------------------------------------------------------------------
const SUYO = !!INTERFAZ.charla; // the interface has its own box, its own doors and its own counter: then what follows only stands by
let charla = null; // { l: [[who, text]], i, t, fin }
const hablan = () => (SUYO ? INTERFAZ.charlando() : !!charla), calla = () => { charla = null; if (SUYO) INTERFAZ.callar(); };
function hablar(quien, en, fin, espera = false) { const f = typeof frase === 'function' ? frase(quien, en) : null; if (SUYO) return INTERFAZ.charla(f && f.dice, fin, { espera }); charla = f && f.dice.length ? { l: f.dice, i: 0, t: 0, fin } : null; if (!charla && fin) fin(); return !!charla; }
function charlaStep(dt, espera) { if (SUYO) return INTERFAZ.charlaStep(dt); // espera: it waits for a key; otherwise each line lasts what it takes to read it
  const c = charla; if (!c) return; c.t += dt; const salta = c.t > 0.15 && (mouse.lhit || pressed('Enter') || (espera && (pressed('Space') || pressed('Escape')))); if (!salta && (espera || c.t < 1.3 + c.l[c.i][1].length * 0.045)) return;
  if (espera) for (const k of ['Enter', 'Space', 'Escape']) hit.delete(k); mouse.lhit = false; c.t = 0; if (++c.i < c.l.length) return; charla = null; if (c.fin) c.fin();
}
const colorDeQuien = q => ({ gold: '#ffc83d', green: '#4fe07a', violet: '#b87cff', blue: '#9fd8ff', red: '#ff2e4d', orange: '#ff9a4d' }[(FICHAS[q] || {}).color] || '#fff3d9');
function dibujarCharla(y = 440) {
  if (SUYO) return INTERFAZ.dibujarCharla(y); if (!charla) return; const I = INTERFAZ, [q, s] = charla.l[charla.i], c = colorDeQuien(q), w = 720, x = (W - w) / 2, n = I.renglones(s, w - 60, 2).length, h = 66 + n * 32; I.corte(x, y, w, h, { m: q.length, sombra: true }); I.rotulo((FICHAS[q] || { nombre: q }).nombre, x + 28, y + 30, 1, { c, borde: false }); I.parrafo(s, x + 28, y + 64, w - 60, 2); const k = I.tecla('Enter', x + w - 76, y + 28, 0);
}

// ---- Where the story takes the wheel. In the endless mode every one of these is what it was ---------------------------------------
const vidaDeMas = () => mejora('vida') * tune.his_mechi_vida + (viaje ? viaje.niveles * tune.his_nivel_vida : 0);
{ const base = nuevosMods; nuevosMods = () => { const m = base(); if (modo === 'historia') m.vida += vidaDeMas() / N('hp'); return m; }; }
{ const base = empezarRondas; empezarRondas = () => { if (modo !== 'historia') return base(); Object.assign(state, { jornada: jornada.id, vidas: jornada.revivir + mejora('plato'), levantadas: 0 }); }; }
{ const base = rondaStep; rondaStep = dt => (modo === 'historia' ? salaStep(dt) : base(dt)); }

// ---- Building one: the old field steps aside and the same cane is planted again ----------------------------------------------------
const CAMPO_VIEJO = { cosas: world.children.filter(m => m !== caneMesh && m !== posteMesh && !vallas.includes(m)), canas: null };
const palmasViejas = world.children.find(m => m.isInstancedMesh && m.material === lamD), decorado = new THREE.Group(); decorado.visible = false; scene3.add(decorado);
// What stops him is signed like a body (motor.js reads it in the alpha), so it gets the ink and a thin pale edge; its tones stay grey, and colour is left to whoever bites.
// piezas: [triangles, hue, saturation, tone 0-4, line 1-14, edge 6 or 0: no ink round it]; line 15: the first three are a plain colour
const macizoMat = new THREE.ShaderMaterial({ uniforms: { uSol: { value: MOON }, ...huecoHeroe },
  vertexShader: 'attribute vec4 tinta; attribute float filo_; varying vec4 vT; varying float vF; varying vec3 vN, vV; void main(){ vT = tinta; vF = filo_; mat4 m = modelMatrix * instanceMatrix; vN = normalize(mat3(m) * normal); vec4 p = viewMatrix * m * vec4(position, 1.); vV = p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform vec3 uSol, uVe; varying vec4 vT; varying float vF; varying vec3 vN, vV;
  void main(){ vec3 v = vV - uVe; float h = v.z > .5 ? 1. - smoothstep(1.1, 2., length(v.xy * vec2(1., .85))) : 0.; vec2 c = floor(gl_FragCoord.xy); if (h > .02 && fract(dot(mod(c, 2.), vec2(.5, .75)) + dot(mod(floor(c * .5), 2.), vec2(.125, .1875))) < h * .94) discard;
    float line = floor(vT.a + .5), firma = -(1. + floor(vF + .5) + 8. * line); if (line > 14.5) { gl_FragColor = vec4(vT.rgb, firma); return; }
    vec3 n = normalize(vN); float k = vT.b; if (k > .5) k = clamp(k + (n.y > .84 ? 1. : dot(n, uSol) < .25 ? -1. : 0.), 1., 3.); gl_FragColor = vec4((k + .3) / 5., vT.r, vT.g, firma); }` });
function macizo(piezas) {
  const pos = [], tin = [], fil = []; for (const [T, h, s, k, l, f = 6] of piezas) for (let i = 0; i < T.length; i += 3) { pos.push(T[i], T[i + 1], T[i + 2]); tin.push(h, s, k, l); fil.push(f); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('tinta', new THREE.Float32BufferAttribute(tin, 4)); g.setAttribute('filo_', new THREE.Float32BufferAttribute(fil, 1)); g.computeVertexNormals(); return g;
}
const roca = (() => { // a boulder cut in planes: rings of seven corners, none of them where it should be, and cracks that follow its skin
  const R = [[0, 1.02], [0.36, 1.08], [0.74, 0.8], [0.98, 0.42]], N = 7, D = gen(41), J = R.map(() => Array.from({ length: N }, () => [(D() - 0.5) * 0.4, 0.88 + D() * 0.2, (D() - 0.5) * 0.16])), p = (j, i) => { const [y, r] = R[j], [a, k, h] = J[j][(i + N) % N], w = (i + (j % 2) * 0.5) / N * TAU + a; return [Math.sin(w) * r * k, j ? y + h : 0, Math.cos(w) * r * k]; };
  const T = [], q = (a, b, c) => T.push(...a, ...b, ...c); for (let j = 1; j < R.length; j++) for (let i = 0; i < N; i++) { const s = j % 2 ? 0 : 1; q(p(j - 1, i), p(j - 1, i + 1), p(j, i + (s ? 1 : 0))); q(p(j, i), p(s ? j - 1 : j - 1, i + (s ? 0 : 1)), p(j, i + 1)); } const cima = [0.05, 1.06, -0.06]; for (let i = 0; i < N; i++) q(p(3, i), p(3, i + 1), cima);
  const fuera = (a, u, b) => { const v = a.map((x, i) => lerp(x, b[i], u)), l = 1.012; return [v[0] * l, v[1] * l + 0.006, v[2] * l]; }, G = []; for (const i of [0, 2, 5]) { const l = [cima, fuera(p(3, i), 0.3, p(3, i + 1)), fuera(p(2, i), 0.45, p(2, i + 1)), fuera(p(1, i), 0.6, p(1, i + 1)), fuera(p(0, i), 0.5, p(1, i))].slice(i === 2 ? 0 : 1, i === 5 ? 4 : 5); G.push(...cano(4, l.map((v, n) => [...v, 0.036 * (1 - n / l.length * 0.7)]))); }
  return { T, G }; })();
const PALO = (x, h, r, d) => cano(5, [[x, 0, 0, r / 1.6, r], [x + 0.12 * d, h * 0.36, 0.1 * d, r * 0.92 / 1.6, r * 0.92], [x - 0.06 * d, h * 0.7, -0.05 * d, r * 0.8 / 1.6, r * 0.8], [x + 0.09 * d, h, 0.1 * d, r * 0.72 / 1.6, r * 0.72]], [1, 0, 0]), ALAMBRE = (y, d) => cano(3, [[0, y, 0.1, 0.03], [0.27, y - 0.09, 0.09, 0.03], [0.5, y - 0.03 * d, 0.1, 0.03], [0.76, y - 0.1, 0.09, 0.03], [1, y, 0.1, 0.03]], [0, 1, 0]);
const PUAS = y => [0.14, 0.38, 0.64, 0.88].flatMap(x => [...cano(3, [[x - 0.035, y - 0.13, 0.09, 0.016], [x + 0.035, y + 0.02, 0.11, 0.016]], [1, 0, 0]), ...cano(3, [[x + 0.035, y - 0.13, 0.11, 0.016], [x - 0.035, y + 0.02, 0.09, 0.016]], [1, 0, 0])]);
const obra = { palma: palmasViejas && instanced(palmasViejas.geometry, lamD, 24, true), fuego: [], // braziers of this room: the first one carries the light
  piedra: instanced(macizo([[roca.T, 0.7, 0.14, 2, 1], [roca.G, 0.7, 0.5, 0, 1], [mueve(roca.T, [0.92, 0, 0.5], [0, 80, 0], [0.3, 0.32, 0.3]), 0.7, 0.14, 2, 2]]), macizoMat, 24, true),
  cerca: instanced(macizo([[PALO(0, 1.62, 0.15, 1), 0.09, 0.22, 2, 1], [PALO(0.52, 1.28, 0.09, -1.4), 0.09, 0.22, 2, 2], ...[1.36, 0.94, 0.52].flatMap((y, i) => [[ALAMBRE(y, i - 1), 0.7, 0.05, 3, 3, 0], [PUAS(y), 0.7, 0.05, 3, 3, 0]])]), macizoMat, 160, true),
  poste: instanced(macizo([[PALO(0, 1.62, 0.15, 1), 0.09, 0.22, 2, 1]]), macizoMat, 90, true), // the one that closes a stretch
  brasero: instanced(macizo([[tubo(10, [[0.12, 0.46], [0.3, 0.52], [0.62, 0.54], [0.92, 0.56]]), 0.7, 0.2, 2, 1], ...[0.34, 0.66].map((y, i) => [tubo(10, [[y - 0.045, 0.56], [y + 0.045, 0.57]]), 0.09, 0.25, 2, 2 + i]), [tubo(10, [[0.9, 0.6], [0.98, 0.6]]), 0.09, 0.2, 3, 4], [tubo(8, [[0.95, 0.5], [1, 0.46]]), 1, 0.52, 0.08, 15, 0], [tubo(6, [[0.98, 0.2], [1.12, 0.12], [1.2, 0.04]]), 1, 0.8, 0.24, 15, 0], ...[0, 1, 2, 3, 4].map(i => [mueve(tubo(4, [[0, 0.05], [0.14, 0.05]]), [Math.sin(i * 1.26) * 0.53, 0.42, Math.cos(i * 1.26) * 0.53]), 1, 0.52, 0.08, 15, 0]), ...[0, 1, 2].map(i => [mueve(roca.T, [Math.sin(i * 2.1 + 0.5) * 0.46, 0, Math.cos(i * 2.1 + 0.5) * 0.46], [0, i * 70, 0], [0.24, 0.24, 0.24]), 0.7, 0.12, 2, 5 + i])]), macizoMat, 8, true) };
for (const k of ['palma', 'piedra', 'cerca', 'poste', 'brasero']) if (obra[k]) decorado.add(obra[k]);
function plantar(l) { // l: [x, z] for each stool of cane; what is left over goes out of sight
  if (!CAMPO_VIEJO.canas) CAMPO_VIEJO.canas = canes.map(c => [c.x, c.z, c.casa]); caneCells.clear();
  canes.forEach((c, i) => { [c.x, c.z] = l[i] || [900, 900]; c.casa = l[i] ? l[i][2] : true; const k = cellKey(c.x, c.z); if (!caneCells.has(k)) caneCells.set(k, []); caneCells.get(k).push(c); });
}
function montarSala(s) {
  const lim = Math.max(s.ancho, s.alto) / 2, dado = gen([...s.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7)), macizos = solidosDe(s), matas = s.piezas.filter(p => p.tipo === 'cana'), dentro = [], fuera = []; decorado.visible = true;
  for (let x = -lim - 13; x <= lim + 13; x += 1.32) for (let z = -lim - 13; z <= lim + 13; z += 1.35) { const cx = x + (dado() - 0.5) * 0.55, cz = z + (dado() - 0.5) * 0.3, falta = dado() < 0.14, ex = Math.abs(cx) > s.ancho / 2 + 0.9 || Math.abs(cz) > s.alto / 2 + 0.9;
    if (falta) continue; if (ex) fuera.push([cx, cz]); else if (matas.some(p => Math.hypot(p.x - cx, p.z - cz) < (p.r || 4)) && Math.abs(cx) < s.ancho / 2 - 0.9 && Math.abs(cz) < s.alto / 2 - 0.9 && ![s.entrada, ...s.puertas].some(p => Math.hypot(p[0] - cx, p[1] - cz) < 3) && macizos.every(q => Math.hypot(q.x - cx, q.z - cz) > q.r + 0.5)) dentro.push([cx, cz]); }
  fuera.sort((a, b) => Math.max(Math.abs(a[0]) - s.ancho / 2, Math.abs(a[1]) - s.alto / 2) - Math.max(Math.abs(b[0]) - s.ancho / 2, Math.abs(b[1]) - s.alto / 2)); plantar([...dentro, ...fuera].slice(0, canes.length)); ponerLimite(lim);
  for (const c of canes) if (Math.abs(c.x) > s.ancho / 2 + 0.4 || Math.abs(c.z) > s.alto / 2 + 0.4) { c.edge = true; if (c.x < 800) c.fuera = false; } growCane();
  malla.sala = null; for (const m of CAMPO_VIEJO.cosas) m.visible = false; SOLIDS.length = 0; SOLIDS.push(...macizos); const pon = (k, l) => { const m = obra[k]; if (!m) return; m.count = 0; l.slice(0, m.instanceMatrix.count).forEach(([x, z, giro, e, ex = e]) => m.setMatrixAt(m.count++, _m.compose(_p.set(x, 0, z), _q.setFromEuler(_e.set(0, giro, 0)), _s.set(ex, e, e)))); m.instanceMatrix.needsUpdate = true; }, de = t => s.piezas.filter(p => p.tipo === t);
  pon('palma', de('palma').map(p => [p.x, p.z, p.giro ?? dado() * TAU, 0.95 + dado() * 0.2])); pon('piedra', de('piedra').map(p => [p.x, p.z, p.giro ?? dado() * TAU, p.r || 1])); obra.fuego = de('fuego'); pon('brasero', obra.fuego.map(p => [p.x, p.z, dado(), 1]));
  const tramos = [], fines = []; const tira = (x, z, giro, r) => { const n = Math.max(1, Math.round(r * 2 / 1.6)), L = r * 2 / n; for (let i = 0; i < n; i++) { const u = -r + i * L; tramos.push([x + Math.cos(giro) * u, z - Math.sin(giro) * u, giro, 1, L]); } fines.push([x + Math.cos(giro) * r, z - Math.sin(giro) * r, giro, 1, L]); };
  for (const p of de('cerca')) tira(p.x, p.z, p.giro || 0, p.r || 3); if (s.ancho < s.alto) for (const l of [-1, 1]) tira(l * s.ancho / 2, 0, Math.PI / 2, s.alto / 2); if (s.alto < s.ancho) for (const l of [-1, 1]) tira(0, l * s.alto / 2, 0, s.ancho / 2); pon('cerca', tramos); pon('poste', fines); // the square fence is the field's; a long room closes its short way with its own
  const f = obra.fuego[0]; altarL.position.set(f ? f.x : 0, f ? 2.4 : -60, f ? f.z : 0);
}
function desmontarSala() { // the endless mode gets its own field back, stool by stool
  decorado.visible = false; for (const m of CAMPO_VIEJO.cosas) m.visible = true; if (CAMPO_VIEJO.canas) plantar(CAMPO_VIEJO.canas); altarL.position.set(0.5, 1.6, -3.0); ponerLimite(HALF);
}

// ---- The way down -----------------------------------------------------------------------------------------------------------
function empezarBajada(propia) { // propia: only the fall brings its own, and it does not count as one
  if (!propia) guardado.bajadas++; guardado.ultimo = elegida; guardar(); run = guardado.bajadas; const semilla = guardado.semilla + guardado.bajadas * 31; viaje = { bajada: propia || generarBajada(semilla, 1), n: 0, sala: null, semilla, premio: '', niveles: 0, fichas: 0, estado: '', t: 0 };
  calla(); scenes.play.entra(); seed = semilla; horde.hint = propia ? 0 : 99; horde.muchas = true; entraSala(0); scene = 'play';
}
function limpiarCampo() { // nothing that was in the air or on the ground goes through a door
  foes = []; shots = []; zones = []; blades = []; tiros = []; barridos = []; ondas = []; campos = []; cadenas = []; grupos = []; tirosEnemigos = []; charcos = [];
  for (const l of mj.llamas) me.xp += l.v * me.mods.xp; Object.assign(mj, { llamas: [], cola: [], charcos: [], fuegos: [], haces: [], rayos: [], chancla: null }); limpiarEfectos(); if (typeof jefe !== 'undefined' && jefe) jefe = null;
  Object.assign(me, { kx: 0, kz: 0, y: 0, order: null, buf: null, cola: [], golpe: null, wind: 0, dash: 0, lock: 0, savia: 0, vuelo: null, silla: me.silla && { vuela: true }, embiste: null, chorro: null, caldera: 0, aim: false, hover: 0 }); horde.stop = 0;
}
function ponerEn(x, z) { Object.assign(me, { x, z }); solid(me, 0.4); me.px = me.x; me.pz = me.z; }
function entraSala(i) {
  const v = viaje, s = salaPor(v.bajada[i].sala); limpiarCampo(); Object.assign(v, { n: i, sala: s, estado: 'entra', t: 0, ola: 0, espera: 0, puertas: [], jefe: false, fase: 1 }); montarSala(s); ponerEn(...s.entrada); me.yaw = Math.atan2(-me.x, -me.z); me.grace = Math.max(me.grace, 1.2);
  dif = { ...jornada, gente: 1, vida: jornada.vida * (tune.his_vida + i * tune.his_vida_mas), dano: jornada.dano * (tune.his_dano + i * tune.his_dano_mas) }; v.gente = jornada.gente * (tune.his_gente + i * tune.his_gente_mas); if (!s.zona) { dif.vida = dif.dano = 0.8; v.gente = 1; } if (s.jefe && typeof empezarJefe === 'function') Object.assign(dif, { vida: jornada.vida, dano: jornada.dano }); // the boss carries his own numbers
  nivelActual = { n: 1, nombre: s.nombre, rondas: v.bajada.length }; ronda = { n: i + 1, de: v.bajada.length, faltan: 0, pausa: 0, quieta: true, cola: [1], limpia: false }; placeCamera(me.x, me.z, tune.view_height); events.push({ step: tickN, what: `sala ${s.id}` });
  if (!s.zona) return; say(s.nombre, `Sala ${i + 1} de ${v.bajada.length}`, 2.2); const c = mejora('cura') * tune.his_mechi_cura; if (c) sanar(c);
}
function sanar(n) { const a = state.hp; state.hp = Math.min(maxVida(), a + n); pop(me.x, 2.4, me.z, `+${Math.round(state.hp - a)} de vida`, PREMIO.cura.color, 24); }
const cuantosDe = n => { const v = n * viaje.gente, b = Math.floor(v); return Math.max(1, b + (rng() < v - b ? 1 : 0)); };
function sale(o) { // one wave: a group at each of its points. If he is standing on one, that group comes from the far side
  for (const [a, b] of o.en) { let x = a, z = b; if (Math.hypot(x - me.x, z - me.z) < 6) [x, z] = [viaje.sala.entrada, ...viaje.sala.oleadas.flatMap(w => w.en)].reduce((p, q) => (Math.hypot(q[0] - me.x, q[1] - me.z) > Math.hypot(p[0] - me.x, p[1] - me.z) ? q : p));
    const gente = {}, solos = []; for (const k in o.gente) { const n = o.gente[k] > 1 ? cuantosDe(o.gente[k]) : 1; if (k === 'ciguapa' || k === 'baca') solos.push([k[0], n]); else gente[k] = n; } if (!viaje.sala.zona) gente.bachatero = gente.dembow = 0;
    if (Object.keys(gente).length) llamarGrupo({ x, z, gente }); for (const k in gente) if (gente[k] && VOCES.oficios[k] && !sabe('vio_' + k)) { hecho('vio_' + k); say(...VOCES.oficios[k], 3.6); break; } // who is new is presented once, ever
    for (const [k, n] of solos) { const que = k === 'c' ? 'ciguapa' : 'baca'; for (let i = 0; i < n; i++) foe(k, x + (rng() - 0.5) * 3, z + (rng() - 0.5) * 3, k === 'c' ? { cd: 2.6, rise: 0.4 } : {}); if (!sabe('vio_' + que)) { hecho('vio_' + que); say(...VOCES[que], 3.6); } } }
}
// ---- Round what is in the way: a straight line into a fence is where the horde and an order to walk used to die ---------------------
const malla = { sala: null, muros: [], libre: null, n: 0, campos: new Map() }; // one point each unit, as validarSala() sees the room; campos: steps to a place from everywhere, by its point
const PUNTO = 63, enMalla = (a, b) => (a + 31) * PUNTO + b + 31;
function mallaDe(s) {
  const X = s.ancho / 2 - 0.4, Z = s.alto / 2 - 0.4, S = solidosDe(s); Object.assign(malla, { sala: s, muros: solidosDe({ piezas: s.piezas.filter(p => p.tipo === 'cerca' || p.tipo === 'piedra') }), libre: new Uint8Array(PUNTO * PUNTO) }); malla.campos.clear();
  for (let a = -30; a <= 30; a++) for (let b = -30; b <= 30; b++) if (Math.abs(a) <= X && Math.abs(b) <= Z && S.every(q => Math.hypot(q.x - a, q.z - b) > q.r + 0.45)) malla.libre[enMalla(a, b)] = 1;
}
const VECINOS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function campoHacia(x, z) { // how many steps away everything is from there
  const a0 = Math.round(x), b0 = Math.round(z), k = `${Math.round(x * 2)},${Math.round(z * 2)}`, ya = malla.campos.get(k); if (ya) return ya; if (malla.campos.size > 40) malla.campos.delete(malla.campos.keys().next().value);
  const d = new Uint16Array(PUNTO * PUNTO).fill(65535), cola = []; for (const [a, b] of [[0, 0], ...VECINOS]) { const q = enMalla(a0 + a, b0 + b); if (malla.libre[q] && !tapado(a0 + a, b0 + b, x, z)) { d[q] = 0; cola.push(q); if (!a && !b) break; } } // leaning on a fence he is between two points
  for (let i = 0; i < cola.length; i++) { const q = cola[i]; for (const v of [PUNTO, -PUNTO, 1, -1]) if (malla.libre[q + v] && d[q + v] === 65535) { d[q + v] = d[q] + 1; cola.push(q + v); } } malla.campos.set(k, d); return d;
}
function tapado(x, z, tx, tz) { const dx = tx - x, dz = tz - z, L = dx * dx + dz * dz || 1; return malla.muros.some(q => { const u = clamp(((q.x - x) * dx + (q.z - z) * dz) / L, 0, 1), a = x + dx * u - q.x, b = z + dz * u - q.z, R = q.r + 0.4; return u > 0 && u < 1 && a * a + b * b < R * R && (q.x - x) * dx + (q.z - z) * dz > 0; }); }
function rodea(x, z, tx, tz) { // where to walk first, or null when nothing is in between
  if (!viaje || !viaje.sala) return null; if (malla.sala !== viaje.sala) mallaDe(viaje.sala); if (!malla.muros.length || !tapado(x, z, tx, tz)) return null;
  const d = campoHacia(tx, tz); let a = Math.round(x), b = Math.round(z), mejor = null, m = 65535; for (const [i, j] of [[0, 0], ...VECINOS]) { const v = d[enMalla(a + i, b + j)]; if (v < m && !tapado(x, z, a + i, b + j)) { m = v; mejor = [a + i, b + j]; } } if (!mejor) return null;
  for (let n = 0, q = mejor; n < 7 && m > 0; n++) { let s = null; for (const [i, j] of VECINOS) { const v = d[enMalla(q[0] + i, q[1] + j)]; if (v < m && (!i || !j || (malla.libre[enMalla(q[0] + i, q[1])] && malla.libre[enMalla(q[0], q[1] + j)]))) { m = v; s = [q[0] + i, q[1] + j]; } } if (!s || tapado(x, z, s[0], s[1])) break; mejor = q = s; } // as far along the way as he can see
  return mejor;
}
{ const base = rumbo; rumbo = (f, dx, dz, d, dt) => { base(f, dx, dz, d, dt); if (modo !== 'historia') return; if ((tickN + f.id) % 6 === 0 || f.via === undefined) f.via = rodea(f.x, f.z, me.x, me.z); const w = f.via; if (!w) return; const a = w[0] - f.x, b = w[1] - f.z, l = Math.hypot(a, b) || 1; _wx = f.ux = a / l; _wz = f.uz = b / l; _sp = Math.max(_sp, pasoZombi() * f.sp); }; }
{ const base = heroStep; heroStep = dt => { const o = me.order; if (modo !== 'historia' || !o) return base(dt); const q = o.type === 'attack' ? foes.find(f => f.id === o.id && !f.dead && !f.hid) : o, w = q && (o.type !== 'attack' || near(q) > 2.5) && rodea(me.x, me.z, q.x, q.z); if (!w) return base(dt);
    const paso = me.order = { type: o.type === 'amove' ? 'amove' : 'move', x: w[0], z: w[1] }; base(dt); if (me.order === paso || !me.order) me.order = o; }; }
function rezagados(dt, vivos) { // the last one or two, lost somewhere for a while: the ground brings them to him
  const v = viaje; if (vivos !== v.vivos || vivos > 2 || v.jefe) { v.vivos = vivos; v.calma = 0; return; } if ((v.calma += dt) < tune.his_rezagados) return; v.calma = 0; const S = v.sala;
  for (const f of foes) { if (f.dead || f.espanto || near(f) < 5 && !f.hid && !rodea(f.x, f.z, me.x, me.z)) continue; for (let i = 0; i < 12; i++) { const a = rng() * TAU, x = me.x + Math.sin(a) * 5, z = me.z + Math.cos(a) * 5; if (Math.abs(x) > S.ancho / 2 - 1 || Math.abs(z) > S.alto / 2 - 1 || SOLIDS.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 0.9) || rodea(x, z, me.x, me.z)) continue; Object.assign(f, { x, z, px: x, pz: z, g: null, grupo: 0, rise: 1, st: 'walk', hid: false, cd: 1.6 }); break; } }
}
const elJefe = () => (typeof jefe === 'undefined' ? null : jefe);
function salaStep(dt) {
  const v = viaje, s = v.sala, L = s.oleadas; if (mj.elecciones.length) { const n = mj.elecciones.length; mj.elecciones = []; mj.abre = 0; v.niveles += n; me.mods.vida += n * tune.his_nivel_vida / N('hp'); state.hp = Math.min(maxVida(), state.hp + n * (tune.his_nivel_cura + tune.his_nivel_vida)); pop(me.x, 3, me.z, `Nivel ${me.nivel}: +${n * tune.his_nivel_vida} de vida máxima`, PREMIO.cura.color, 24); } // here a level is life; the cards wait behind the doors
  for (const o of [me, ...foes]) { if (o.dead) continue; o.x = clamp(o.x, 0.4 - s.ancho / 2, s.ancho / 2 - 0.4); o.z = clamp(o.z, 0.4 - s.alto / 2, s.alto / 2 - 0.4); } // a long room is narrower than its fence
  v.t += dt; if (!SUYO) charlaStep(dt); const vivos = foes.reduce((n, f) => n + (f.dead || f.espanto ? 0 : 1), 0); ronda.faltan = vivos + L.slice(v.ola).reduce((n, o) => n + o.en.length * Object.values(o.gente).reduce((a, b) => a + b, 0), 0); CONFIG.run_length.value = state.t + 400; // it is always night down here
  if (v.estado === 'entra') { if (v.t < 0.7) return; v.estado = 'lucha'; if (!s.jefe || typeof empezarJefe !== 'function') { if (!s.zona) hablar('heroes', 'claro'); return; }
    v.ola = L.length; ronda.cola = []; v.estado = 'lucha'; v.jefe = true; const [x, z] = L[0].en[0], k = Math.min(1, 13 / (Math.hypot(x - me.x, z - me.z) || 1)); empezarJefe(s.jefe, { x: lerp(me.x, x, k), z: lerp(me.z, z, k) }); return; } // the fight waits until he has finished
  if (v.estado === 'lucha') {
    if (v.ola < L.length) { v.espera -= dt; if (!v.ola || vivos <= tune.his_oleada_resto || v.espera <= 0) { sale(L[v.ola++]); v.espera = tune.his_oleada_espera; ronda.cola = v.ola < L.length ? [1] : []; } return; }
    if (v.jefe) { const J = elJefe(); if (J) { if (J.estado === 'cae' && !v.cae) { v.cae = true; hecho('trujillo_cayo'); } return; } }
    rezagados(dt, vivos); if (vivos || horde.dying) return; return limpiaSala();
  }
  if (v.estado === 'puertas') for (const p of v.puertas) if (Math.hypot(me.x - p.x, me.z - p.z) < 1.5) return cruza(p);
}
function limpiaSala() {
  const v = viaje, s = v.sala; v.t = 0; events.push({ step: tickN, what: 'limpia' }); sfx.limpia(); shake(0.3); burst(me.x, 0.6, me.z, 30, 5, TINT.gold, 0.1, 7, 0.9, 8); tirosEnemigos = []; charcos = []; if (s.zona) ganaFichas(s.jefe ? tune.his_fichas_jefe : tune.his_fichas_sala);
  if (s.jefe) { v.estado = 'fin'; hecho('limpio_canaveral'); scenes.salida.t = 0; scene = 'salida'; return; }
  v.estado = 'puertas'; v.puertas = v.bajada[v.n].puertas.map((p, i) => ({ ...p, x: s.puertas[i][0], z: s.puertas[i][1] }));
}
function ganaFichas(n) { if (!n) return; guardado.fichas += n; if (viaje) viaje.fichas += n; guardar(); pop(me.x, 3, me.z, `+${n} fichas`, PREMIO.fichas.color, 26); sfx.fichas(); }
function cruza(p) { viaje.elegida = p; viaje.estado = 'cruza'; me.order = null; sfx.puerta(); Object.assign(scenes.cruzar, { t: 0, hecho: false }); scene = 'cruzar'; }
function darPremio(p) { viaje.premio = p; if (p === 'fichas') ganaFichas(tune.his_fichas_puerta); else if (p === 'cura') { sanar(maxVida() * tune.his_cura_puerta); sfx.drink(); } } // a card is dealt when the blade has gone by
Object.assign(sfx, {
  fichas() { [0, 0.05, 0.11].forEach((w, i) => { tone(1850 + i * 260, 0.09, 'square', 0.07, 1500, w); hiss(0.03, 'highpass', 5200, 7000, 0.14, 1, w); }); }, puerta() { tone(110, 0.5, 'triangle', 0.4, 220); hiss(0.4, 'bandpass', 500, 1900, 0.3); },
  radio() { hiss(0.5, 'bandpass', 1900, 1200, 0.1, 3); }, parte() { hiss(1.4, 'lowpass', 2600, 70, 1); tone(55, 1.3, 'sawtooth', 0.5, 26); hiss(0.3, 'highpass', 2500, 5200, 0.4); }, bengala() { hiss(0.5, 'highpass', 2600, 6400, 0.2); },
});

// ---- The doors: an arch with its prize in it --------------------------------------------------------------------------------
const PREMIO = {
  carta: { nombre: 'Carta', color: '#ffc83d', dibujo: '.xxxxxx./.x....x./.x.xx.x./.xxxxxx./.x.xx.x./.x....x./.x....x./.xxxxxx.' }, fichas: { nombre: 'Fichas', color: '#ff9a4d', dibujo: '..xxxx../.xxxxxx./xxx..xxx/xx....xx/xx....xx/xxx..xxx/.xxxxxx./..xxxx..' }, cura: { nombre: 'Cura', color: '#8dffa9', dibujo: '...xx.../...xx.../...xx.../xxxxxxxx/xxxxxxxx/...xx.../...xx.../...xx...' },
  colmado: { nombre: 'El colmado', color: '#ffc83d', dibujo: '...xx.../..xxxx../.xxxxxx./xxxxxxxx/.x....x./.x.xx.x./.x.xx.x./.xxxxxx.' }, bajar: { nombre: 'Bajar', color: '#fff3d9', dibujo: '...xx.../...xx.../...xx.../...xx.../xxxxxxxx/.xxxxxx./..xxxx../...xx...' } };
if (SUYO) for (const k in PREMIO) PREMIO[k].color = INTERFAZ.PREMIOS[k].color;
const luzPlana = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.NoBlending, opacity: -121 }); // the signature motor.js reads as "a colour as it is"
const arcoMesh = instanced(geo([P('box', [0.34, 3, 0.34], [-1.25, 1.5, 0], '#ffffff'), P('box', [0.34, 3, 0.34], [1.25, 1.5, 0], '#ffffff'), P('box', [3.1, 0.36, 0.42], [0, 3.05, 0], '#ffffff'), P('box', [2.2, 2.9, 0.06], [0, 1.45, -0.1], '#3a3a44')]), luzPlana, 4, false); scene3.add(arcoMesh);
function dibujarPuertas(l) { // before the picture: where they stand
  arcoMesh.count = l.length; const yaw = Math.atan2(-AWAY.x, -AWAY.z); l.forEach((p, i) => { arcoMesh.setMatrixAt(i, _m.compose(_p.set(p.x, 0, p.z), _q.setFromEuler(_e.set(0, yaw, 0)), _s.setScalar(1))); const h = parseInt(PREMIO[p.premio].color.slice(1), 16); arcoMesh.setColorAt(i, _c.setRGB((h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)); if (vr() < 0.35) spark(p.x + (vr() - 0.5) * 2.4, 0.1, p.z + (vr() - 0.5) * 0.6, 0, 1.8, 0, 0.9, 0.08, TINT.gold, -0.5); }); arcoMesh.instanceMatrix.needsUpdate = true; if (arcoMesh.instanceColor) arcoMesh.instanceColor.needsUpdate = true;
}
function letreroEn(p, h, s, c) { const I = INTERFAZ, q = worldToHud(p.x, h, p.z), a = I.ancho(s.toUpperCase(), 1, "'Protest Guerrilla', 'Arial Narrow', sans-serif") + 34; I.corte(q.x - a / 2, q.y - 17, a, 34, { m: s.length, k: 4, sombra: true }); I.rotulo(s, q.x, q.y, 1, { c, al: 'center', borde: false }); return q; }
function rotularPuertas(l) { // after it: the mark inside, the name over it, and an arrow while it is out of the picture
  const I = INTERFAZ; if (SUYO) return void (l.length && I.puertas(l)); for (const p of l) { const A = PREMIO[p.premio], s = worldToHud(p.x, 1.45, p.z), u = 6, n = (typeof DIALOGOS !== 'undefined' && DIALOGOS.premios[p.premio] || A).nombre;
    if (s.x > 70 && s.x < W - 70 && s.y > 130 && s.y < H - 130) { A.dibujo.split('/').forEach((f, j) => [...f].forEach((k, i) => { if (k === 'x') I.caja(s.x - 24 + i * u, s.y - 24 + j * u, u, u, A.color); })); letreroEn(p, 4.1, n, A.color); }
    else { const a = Math.atan2(s.y - H / 2, s.x - W / 2), q = Math.min(Math.abs((W / 2 - 60) / Math.cos(a)), Math.abs((H / 2 - 130) / Math.sin(a))), x = W / 2 + Math.cos(a) * q, y = H / 2 + Math.sin(a) * q; ctx.save(); ctx.translate(x, y); ctx.rotate(a); for (const [k, c] of [[24, I.NEGRO], [17, A.color]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(-k * 0.7, -k * 0.85); ctx.lineTo(-k * 0.7, k * 0.85); ctx.fill(); } ctx.restore(); I.text(n, x - Math.cos(a) * 56, y - Math.sin(a) * 36, 1, { al: 'center', borde: true, c: A.color }); } }
}
function chispasDeFuego(l) { for (const f of l) if (vr() < 0.5) spark(f.x + (vr() - 0.5) * 0.7, 1, f.z + (vr() - 0.5) * 0.7, 0, 2 + vr() * 1.6, 0, 0.5, 0.14, vr() < 0.6 ? TINT.ember : TINT.gold, -1); }

// ---- The screens. The endless ones keep theirs; in the story, dying and leaving lead back to the shop ------------------------------
{ const J = scenes.play.draw; scenes.play.draw = () => { if (modo !== 'historia' || !viaje || !viaje.sala) return J.call(scenes.play); const v = viaje, I = INTERFAZ, l = v.puertas, claro = !v.sala.zona; dibujarPuertas(l); chispasDeFuego(obra.fuego); fuselaje.visible = claro; if (claro) llamasDelAvion(); J.call(scenes.play); fuselaje.visible = false; arcoMesh.count = 0; rotularPuertas(l); if (SUYO) return;
    I.corte(W / 2 - 170, 6, 340, 72, { m: 31, k: 5 }); I.rotulo(claro ? v.sala.nombre : `Sala ${v.n + 1} de ${v.bajada.length}`, W / 2, 28, 2, { al: 'center', borde: false }); I.text(l.length ? (l.length > 1 ? 'Elige una puerta' : 'Camina hacia la luz') : v.jefe || v.estado === 'habla' ? v.sala.nombre : `Quedan ${ronda.faltan}`, W / 2, 58, 1, { al: 'center', c: l.length ? I.ORO : I.CREMA }); I.text(`${guardado.fichas} fichas`, 28, 124, 1, { borde: true, c: PREMIO.fichas.color }); if (scene === 'play') dibujarCharla(); }; }
{ const U = scenes.over.update, D = scenes.over.draw; scenes.over.update = dt => { if (modo !== 'historia') return U.call(scenes.over, dt); const h = horde; charlaStep(dt); h.vuelta = (h.vuelta || 0) + dt; fxs.time += dt; if (h.vuelta > 3 || (h.vuelta > 0.45 && (mouse.lhit || mouse.rhit || hit.size))) irLobby(); };
  scenes.over.draw = () => { if (modo !== 'historia') return D.call(scenes.over); const I = INTERFAZ; I.cursor('move'); ctx.clearRect(0, 0, W, H); draw3D(); I.veil(0.75); I.rotulo('Te mataron', 64, 230, 4, { c: I.PELIGRO }); I.text(`En ${nivelActual.nombre.toLowerCase()}, sala ${ronda.n} de ${ronda.de}. La Sra. Mechi ya va por ti con la libreta.`, 66, 306, 2); I.text(`Las fichas son tuyas: ${guardado.fichas}`, 66, 350, 2, { c: PREMIO.fichas.color }); dibujarCharla(); }; }
{ const U = scenes.pause.update; scenes.pause.update = dt => { U.call(scenes.pause, dt); if (modo === 'historia' && scene !== 'pause' && scene !== 'play') { scenes.play.entra(); irLobby(); } }; } // "someone else goes down": that is chosen at the shop
scenes.cruzar = { // a black blade crosses the picture, and behind it is the next room
  t: 0, hecho: false, color: '#ffc83d', update(dt) { fxs.time += dt; this.t += dt; this.color = PREMIO[viaje && viaje.elegida ? viaje.elegida.premio : 'bajar'].color;
    if (this.t >= 0.32 && !this.hecho) { this.hecho = true; const p = viaje.elegida; if (p.premio === 'colmado') { hecho('cayo'); return irLobby(); } entraSala(viaje.n + 1); darPremio(p.premio); }
    if (this.t >= 0.62) { scene = 'play'; if (viaje.premio === 'carta') { viaje.premio = ''; mj.elecciones = [{ nivel: me.nivel }]; MEJORAS.abrir(); } } },
  draw() { scenes.play.draw(); const k = this.t < 0.32 ? (this.t / 0.32 - 1) * 1600 : (this.t - 0.32) / 0.3 * 1600; for (const [d, c] of [[-26, this.color], [0, INTERFAZ.NEGRO]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(k + d - 60, 0); ctx.lineTo(k + W + 180 - d, 0); ctx.lineTo(k + W + 60 - d, H); ctx.lineTo(k + d - 180, H); ctx.fill(); } },
};
scenes.salida = { // the end of what is built
  t: 0, update(dt) { fxs.time += dt; this.t += dt; if (this.t > 0.6 && (mouse.lhit || pressed('Enter') || pressed('Space'))) irLobby(); },
  draw() { const I = INTERFAZ; I.cursor('move'); ctx.clearRect(0, 0, W, H); draw3D(); I.veil(0.7); I.rotulo('Cañaveral limpio', 64, 230, 4, { c: I.ORO }); I.parrafo(viaje.jefe ? 'Cayó. Alguien lo levanta cada noche, así que mañana volverá a guardar la puerta.' : 'La salida quedó sin guardia. Mañana habrá otra.', 66, 310, 760, 2); I.text(`Te llevas ${viaje.fichas} fichas de esta bajada`, 66, 410, 2, { c: PREMIO.fichas.color }); I.boton([64, 560, 380, 54], 'Enter', 'Volver al colmado'); },
};

// ---- The plane: broken in two and still burning ------------------------------------------------------------------------------------
const fuselaje = (() => { const g = new THREE.Group(), p = [], caja = (s, at, c, r) => p.push(P('box', s, at, c, r)); // it lies along x; the nose is gone
  for (let i = 0; i < 6; i++) { const x = -5 + i * 1.7; p.push(P('cyl', [3.2, 1.72, 3.2], [x, 1.35, 0], i % 2 ? '#8674c4' : '#7a68b8', [0, 0, Math.PI / 2])); if (i > 0 && i < 5) caja([0.6, 0.55, 0.12], [x, 1.8, 1.52], i === 2 ? '#ffd27a' : '#2c2356'); } p.push(P('cyl', [2.7, 0.1, 2.7], [4.4, 1.35, 0], '#1c1440', [0, 0, Math.PI / 2]));
  p.push(P('cone', [2.9, 3, 2.9], [-7.4, 1.5, 0], '#7a68b8', [0, 0, Math.PI / 2])); caja([1.6, 2.6, 0.2], [-7.6, 3.4, 0], '#8674c4', [0, 0, 0.35]); caja([1, 0.16, 3.6], [-7.9, 2.1, 0], '#6a5aa6'); caja([2.2, 0.22, 5.4], [0.4, 0.9, 3.6], '#6a5aa6', [0.12, 0.25, 0]); for (let i = 0; i < 7; i++) caja([0.7 + i % 3 * 0.3, 0.12, 0.6], [5.4 + i * 0.55, 0.1, Math.sin(i * 2.3) * 2.2], '#5f529c', [0, i, 0.2]); caja([0.5, 0.5, 0.1], [-2.6, 1.0, 1.56], '#ff2e4d');
  const m = new THREE.Mesh(geo(p), lam); m.castShadow = m.receiveShadow = true; g.add(m); g.position.set(-12, 0, 11); g.rotation.y = 0.75; g.visible = false; scene3.add(g); return g; })();
const enElAvion = (x, z) => { const a = fuselaje.rotation.y, c = Math.cos(a), s = Math.sin(a), p = fuselaje.position; return { x: p.x + x * c + z * s, z: p.z - x * s + z * c }; };
function llamasDelAvion() { for (let i = 0; i < 3; i++) if (vr() < 0.6) { const p = enElAvion(4.6 + vr() * 1.2, (vr() - 0.5) * 2.4); spark(p.x, 0.6 + vr() * 1.6, p.z, 0.4, 3 + vr() * 2, 0, 0.7, 0.24, vr() < 0.6 ? TINT.ember : TINT.gold, -1); } }

// ---- The fall: a radio in the dark, a root through the plane, four flares. All of it in dots, 320 by 180 -------------------------------
{
const cine = document.createElement('canvas'); cine.width = 320; cine.height = 180;
const CAEN = ['sword', 'archer', 'heavy', 'mage'], B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16), b4 = (x, y) => B[(y & 3) * 4 + (x & 3)], NOCHES = ['#0a0714', '#120c34', '#1f1658', '#33257e', '#4a3aa0'];
const cielos = {}, escala = (v, b) => NOCHES[clamp(Math.floor(v * 4 + b), 0, 4)];
const cielo = (k, f) => (cielos[k] ||= (() => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; const q = c.getContext('2d'); for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { q.fillStyle = f(x, y, b4(x, y)); q.fillRect(x, y, 1, 1); } return c; })());
// The four of them, falling: their own bodies from figuras.js in a pose of their own, taken once to a picture without a field behind
const CAIDA = {
  sword: [{ cad: [0, 0, 0, -10, -20, 20], tor: [-16, -10, 8], cab: [10, 18, -8], maD: [-108, 0.95, 2.6], arD: [-38, 58, 0], maI: [100, 1.0, 2.0], piD: [-0.75, 0.6, -0.5, 60, -30], piI: [0.5, 0.95, 0.25, 10, 25], aire: [-0.7, 2.8, -0.3] }, 0.16, -4],
  archer: [{ cad: [0, 0, 0, -8, 16, -22], tor: [-10, 8, -10], cab: [2, -14, 14], maD: [-92, 0.95, 1.75], arD: [-104, 34, 0], maI: [100, 1.2, 2.2], piD: [-0.55, 0.95, 0.35, 0, -20], piI: [0.75, 0.55, -0.5, 60, 25], aire: [1.9, 2.9, -1.8] }, -0.1, 16],
  heavy: [{ cad: [0, 0, 0, -12, 6, 14], tor: [-14, 0, 8], cab: [12, 0, -8], maD: [-100, 1.05, 2.0], arD: [-20, 62, 0], maI: [96, 1.05, 2.3], arI: [30, 74, 0], piD: [-0.8, 0.75, 0.2, 20, -30], piI: [0.75, 0.5, -0.3, 40, 30], aire: [-0.4, 2.6, -0.4] }, 0, -6],
  mage: [{ cad: [0, 0, 0, -8, -12, -16], tor: [-10, 0, -6], cab: [6, 10, 6], maD: [-86, 0.85, 2.35], arD: [-50, 50, 0], maI: [92, 1.15, 2.2], piD: [-0.4, 0.4, -0.45, 50, -10], piI: [0.45, 0.75, 0.1, 30, 15], aire: [0.4, 2.2, -0.3] }, 0.1, 0] };
const CUADROS = 6, horno = { de: '', l: [] };
for (const c in CAIDA) { const [o] = CAIDA[c], G = POSES[c].idle[0][1], mas = (k, d) => o[k].map((v, i) => v + (d[i] || 0)); POSES[c].caida = [[0, pose(G, o)], [1, pose(G, { ...o, cad: mas('cad', [0, 0, 0, 5, 4, 7]), tor: mas('tor', [4, 0, 4]), maD: mas('maD', [0, 0, -0.12]), maI: mas('maI', [0, 0, 0.24]), piD: mas('piD', [0.05, 0.22, 0]), piI: mas('piI', [0, -0.2, 0.12]) })]]; }
function hornea(n) { // one picture with the four of them, each over his own column
  const lienzo = () => { const c = document.createElement('canvas'); c.width = LW; c.height = LH; return c; }, V = 5.9, u = V / H, antes = scene3.children.map(o => o.visible), cuerpos = new Set(Object.values(herds).map(h => h.group)), { x, z, px, pz } = me, gente = foes, fondo = scene3.background, k = {};
  for (const o of scene3.children) if (!o.isLight && !cuerpos.has(o)) o.visible = false; for (const q of ['fx_fog', 'fx_bloom', 'fx_ao']) if (CONFIG[q]) { k[q] = CONFIG[q].value; CONFIG[q].value = 0; }
  foes = []; me.x = me.z = me.px = me.pz = 0; scene3.background = new THREE.Color(0, 60, 0); const reloj = fxs.time; fxs.time = 3 + n * 0.32; posadas.length = 0; // a green nobody wears: whatever keeps it is sky
  CAEN.forEach((c, i) => { const r = (160 + CAIDA[c][2] + i * 320 - W / 2) * u; drawFigure(c, CR.x * r, CR.z * r, Math.atan2(-AWAY.x, -AWAY.z) + CAIDA[c][1], c === 'heavy' ? 0.8 : 0.9, 'caida', (1 - Math.cos(n / CUADROS * TAU)) / 2); });
  draw3D({ view: V, x: 0, z: 0, up: 1.95, noHero: true }); const a = lienzo(), q = a.getContext('2d', { willReadFrequently: true }); q.drawImage(glc, 0, 0, LW, LH);
  scene3.children.forEach((o, i) => { o.visible = antes[i]; }); for (const s in k) CONFIG[s].value = k[s]; Object.assign(me, { x, z, px, pz }); foes = gente; scene3.background = fondo; fxs.time = reloj;
  const d = q.getImageData(0, 0, LW, LH), v = new Uint32Array(d.data.buffer), cielo_ = v[0]; for (let i = 0; i < v.length; i++) if (v[i] === cielo_) v[i] = 0; q.putImageData(d, 0, 0);
  const tinte = lienzo(), T = tinte.getContext('2d'), fin = lienzo(), F = fin.getContext('2d'), g = Math.max(1, Math.round(LH / 360)); CAEN.forEach((c, i) => { T.fillStyle = INTERFAZ.tono(c); T.fillRect(Math.round(i * LW / 4), 0, Math.ceil(LW / 4), LH); }); T.globalCompositeOperation = 'destination-in'; T.drawImage(a, 0, 0); // his flare, all round him
  for (let r = 0; r < 12; r++) F.drawImage(tinte, Math.round(Math.cos(r / 12 * TAU) * g * 2), Math.round(Math.sin(r / 12 * TAU) * g * 2)); F.drawImage(a, 0, 0); return fin;
}
const cayendo = n => { const de = `${LW}x${LH}`; if (horno.de !== de) Object.assign(horno, { de, l: [] }); return (horno.l[n] ||= hornea(n)); };
function losCuatro(t, foco) { // whole dots of the scene, up and down on the wind; whoever is pointed at has his print instead
  const p = H / (LH / viewScaleY), w = LW / 4, c = cayendo(Math.floor(t * 7) % CUADROS); ctx.imageSmoothingEnabled = false;
  CAEN.forEach((_, i) => { if (i !== foco) ctx.drawImage(c, Math.round(i * w), 0, Math.round(w), LH, Math.round(i * w) * p, Math.round(Math.sin(t * 1.6 + i * 1.8) * 9 / p) * p, Math.round(w) * p, LH * p); });
}
function bengala(q, x, y, r, c) { const R = Math.max(1, Math.round(r)), X = Math.round(x), Y = Math.round(y); q.fillStyle = c; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j) / R; if (d < 1 && (1 - d) * 0.75 > b4(X + i + 320, Y + j + 320)) q.fillRect(X + i, Y + j, 1, 1); } q.fillStyle = '#ffffff'; q.fillRect(X - 1, Y - 1, 3, 3); }
function avion(q, x, y, a, parte) { // from the side; parte: 0 whole, -1 the tail half, 1 the nose half
  q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(a); for (const [c, d] of [['#2fd6c8', -1.5], ['#0a0714', 0]]) { q.fillStyle = c; if (parte <= 0) { q.beginPath(); q.moveTo(0, -11 + d); q.lineTo(-44, -7 + d); q.lineTo(-58, -26 + d); q.lineTo(-68, -26 + d); q.lineTo(-62, d); q.lineTo(-40, 9 + d); q.lineTo(parte ? -6 : 0, 11 + d); q.fill(); } if (parte >= 0) { q.beginPath(); q.moveTo(0, -11 + d); q.lineTo(46, -9 + d); q.quadraticCurveTo(66, -4 + d, 64, 3 + d); q.lineTo(42, 10 + d); q.lineTo(parte ? 5 : 0, 11 + d); q.fill(); q.beginPath(); q.moveTo(-2, d); q.lineTo(26, d); q.lineTo(6, 25 + d); q.lineTo(-10, 25 + d); q.fill(); } }
  q.fillStyle = '#ffc83d'; for (let i = -4; i < 6; i++) if (i < 0 ? parte <= 0 : parte >= 0) q.fillRect(i * 9 + 3, -5, 3, 3); q.restore();
}
const PLANOS = {
  1(q, t, habla) { q.fillStyle = '#0a0714'; q.fillRect(0, 0, 320, 180); q.fillStyle = habla ? '#ffc83d' : '#33257e'; for (let x = 60; x < 260; x += 3) { const a = habla ? Math.abs(Math.sin(x * 0.21 + t * 22) * Math.sin(x * 0.05 + t * 7)) * 22 : 1 + vr() * 5; q.fillRect(x, Math.round(76 - a), 2, Math.round(a * 2) + 1); } }, // the radio
  5(q, t) { // a root comes up three thousand metres and goes through the plane
    q.drawImage(cielo('luna', (x, y, b) => { const d = Math.hypot(x - 232, y - 62); return d < 38 ? (d < 34 - b * 6 ? '#9dfff0' : '#2fd6c8') : escala(clamp(0.85 - d / 230 + y / 900, 0, 1), b * 1.1 - 0.2); }), 0, 0); const u = t - 1.5, x = 60 + Math.min(t, 1.5) * 66, y = 84 + Math.sin(t * 3) * 2, sube = clamp((t - 1.05) / 0.45, 0, 1), alto = 190 - sube * 176, eje = v => 158 + Math.sin(v * 0.035 + 0.6) * 13;
    if (sube > 0) for (const [c, w] of [['#0a0714', 0], ['#8a1f7a', -5], ['#ff4fb8', -11]]) { q.fillStyle = c; q.beginPath(); for (const l of [-1, 1]) for (let i = 0; i <= 20; i++) { const k = l < 0 ? i : 20 - i, v = 184 + (alto - 184) * k / 20; q.lineTo(eje(v) + l * Math.max(0, 19 * (1 - k / 20) + 1 + w * (1 - k / 24)), v); } q.fill(); }
    if (u < 0) return avion(q, x, y, -0.03, 0); avion(q, x - u * 26, y + u * u * 24, -0.03 - u * 0.5, -1); avion(q, x + u * 24, y + u * u * 30, u * 0.42, 1); if (u < 0.6) bengala(q, x, y, 34 * (1 - u), '#ffc83d'); CAEN.forEach((c, i) => { const k = u - 0.25 - i * 0.16; if (k > 0) bengala(q, x - 6 + (i - 1.5) * k * 26, y + 8 + k * k * 40, 7, INTERFAZ.tono(c)); }); },
  6(q, t, foco) { // the four of them falling, each with his flare
    q.drawImage(cielo('caida', (x, y, b) => escala(0.62 - y / 300, b)), 0, 0); q.fillStyle = '#4a3aa0'; for (let i = 0; i < 46; i++) { const v = 1 + (i * 37 % 10) / 6; q.fillRect((i * 83) % 320, Math.round(180 - ((t * 190 * v + i * 71) % 230)), 1, 8 + v * 8); }
    CAEN.forEach((c, i) => { const x = 40 + i * 80, y = 78 + Math.sin(t * 1.6 + i * 1.8) * 2, l = INTERFAZ.tono(c), bx = x + BENGALA[i]; bengala(q, bx, y - 30, 30 + Math.sin(t * 13 + i) * 2, l); q.fillStyle = l; for (let k = 1; k < 9; k++) if (vr() < 0.75) q.fillRect(Math.round(bx + (vr() - 0.5) * 4), Math.round(y - 32 - k * 6), 2, 4); }); }, // each one's flare, behind him
};
const BENGALA = [24, -22, 26, 24], COL = i => 8 + i * 320; // each one's column on the screen, 304 wide
scenes.intro = {
  t: 0, foco: 0, plano: 1, entra() { modo = 'historia'; Object.assign(this, { t: 0, plano: 1, dicho: -1, mx: mouse.x, foco: Math.max(0, CAEN.indexOf(guardado.ultimo)) }); fxs.time = 0; calla(); const f = typeof frase === 'function' && frase('heroes', 'radio'); this.radio = f ? f.dice : [['gobierno', 'Seré breve.']]; const g = typeof frase === 'function' && frase('heroes', 'caida'); this.gritos = Object.fromEntries(g ? g.dice : []); scene = 'intro'; },
  sigue(n) { this.plano = n; this.t = 0; if (n === 6) sfx.bengala(); }, linea() { return Math.floor((this.t - 0.6) / 2.7); },
  update(dt) {
    fxs.time += dt; const a = this.t; this.t += dt; const paso = v => a < v && this.t >= v, salta = hit.size > 0 || mouse.lhit; // any key, any click
    if (this.plano === 1) { if (paso(0.1)) sfx.radio(); if (salta) return this.sigue(6); if (this.t > 0.6 + this.radio.length * 2.7) this.sigue(5); return; }
    if (this.plano === 5) { if (paso(1.45)) sfx.parte(); if (salta || this.t > 3.6) this.sigue(6); return; }
    if (this.plano === 7) { if (this.t > 0.35) this.cae(); return; }
    if (mouse.x !== this.mx) { this.mx = mouse.x; const i = clamp(Math.floor(mouse.x / 320), 0, 3); if (i !== this.foco) sfx.elige(i); this.foco = i; } for (const [k, d] of [['ArrowRight', 1], ['KeyD', 1], ['ArrowLeft', 3], ['KeyA', 3]]) if (pressed(k)) { this.foco = (this.foco + d) % 4; sfx.elige(this.foco); }
    if (this.t < 0.4) return; if (this.dicho !== this.foco) { this.dicho = this.foco; VOZ.di(CAEN[this.foco], this.gritos[CAEN[this.foco]]); } // whoever is pointed at shouts
    for (let n = 0; n < 4; n++) if (pressed(`Digit${n + 1}`) || pressed(`Numpad${n + 1}`)) { this.foco = n; return this.sigue(7); } if (mouse.lhit || pressed('Enter') || pressed('Space')) this.sigue(7); // they keep falling until he is chosen
  },
  cae() { elegida = CAEN[this.foco]; sfx.slam(); empezarBajada([{ sala: 'claro', puertas: [{ a: 'colmado', premio: 'colmado' }] }]); shake(1); blastLight(me.x, me.z, 30); },
  draw() {
    const q = cine.getContext('2d'), I = INTERFAZ, t = this.t, n = this.plano; I.cursor('move'); ctx.clearRect(0, 0, W, H); const L = this.radio[this.linea()], golpe = n === 5 && t > 1.45 && t < 1.8 ? Math.round((vr() - 0.5) * 5) * 4 : 0; PLANOS[Math.min(n, 6)](q, t, n === 1 ? !!L && (t - 0.6) % 2.7 < 2 : this.foco); ctx.imageSmoothingEnabled = false; ctx.drawImage(cine, golpe, golpe, W, H); if (n > 5) losCuatro(t, this.foco); else if (n === 1 && t > 0.4) for (let i = 0; i < CUADROS; i++) if (!horno.l[i] || horno.de !== `${LW}x${LH}`) { cayendo(i); break; } // their pictures are taken while the radio speaks
    if (n === 1 && L) { const w = 760; I.rotulo('Doctor Leoncio Fernán', (W - w) / 2, 470, 1, { c: I.ORO }); I.parrafo(L[1], (W - w) / 2, 512, w, 2); } if (n === 5) { if (t < 1.3) I.rotulo('Caña Maldita', 64, 610, 4); } if (n < 6) { const k = I.tecla('Enter', W - 170, 684, 0); I.text('Saltar', W - 162 + k, 684, 1, { borde: true }); return; }
    const i0 = this.foco, c0 = I.tono(CAEN[i0]), x0 = COL(i0), y0 = 104, corte = () => { ctx.beginPath(); ctx.moveTo(x0 + 26, y0); ctx.lineTo(x0 + 304, y0 - 8); ctx.lineTo(x0 + 278, 562); ctx.lineTo(x0, 570); ctx.closePath(); }; // whoever is pointed at comes out of the silhouette
    ctx.save(); corte(); ctx.fillStyle = c0; ctx.fill(); ctx.clip(); ctx.translate(0, Math.round(Math.sin(t * 1.6) * 5)); I.lamina(CAEN[i0], x0 - 20, y0 - 20, 344, 500); ctx.restore(); ctx.save(); corte(); ctx.lineWidth = 8; ctx.strokeStyle = c0; ctx.stroke(); ctx.restore();
    I.corte(W / 2 - 350, 8, 700, 72, { m: 77, sombra: true }); I.rotulo('Elige: ¿con quién caes?', W / 2, 45, 3, { al: 'center', borde: false });
    CAEN.forEach((c, i) => { const on = i === i0, x = COL(i), l = I.tono(c), y = 588; I.corte(x + 4, y, 296, 58, { c: on ? l : I.NEGRO, m: 40 + i, k: 5, sombra: true }); const k = I.tecla(String(i + 1), x + 16, y + 29, 1, on ? I.NEGRO : l); if (on) I.rotulo(String(i + 1), x + 16 + (k - 2) / 2, y + 29, 1, { c: l, al: 'center', borde: false }); I.rotulo(FICHAS[c].nombre, x + 24 + k, y + 29, 2, { c: on ? I.NEGRO : l, borde: false, w: 262 - k }); });
    I.corte(8, 656, W - 16, 56, { m: 5, k: 4 }); I.text(FICHAS[CAEN[i0]].clase, 34, 684, 2, { c: c0 }); if (this.gritos[CAEN[i0]]) I.text(`«${this.gritos[CAEN[i0]]}»`, 190, 684, 2); const kx = I.tecla('Enter', W - 188, 684, 0); I.text('o clic', W - 182 + kx, 684, 1);
    if (n === 7) I.caja(0, 0, W, H, `rgba(255,243,217,${clamp(t / 0.3, 0, 1)})`);
  },
};
}
