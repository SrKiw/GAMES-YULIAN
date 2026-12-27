// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The screens, the loop, and what a check can drive.
'use strict';

// ---- Scenes ---------------------------------------------------------------------------------
const scenes = (() => { // its own scope, so no name in here gets in the way of another file
const { NEGRO, NOCHE, LILA, CREMA, ORO, PELIGRO, HEROES, tono, nombreDe, icono, cursor, text, rotulo, parrafo, tecla, boton, sobre: encima, corte, trama, veil, caja, lamina, mmss, drawHUD, hudReset, hudStep, ayuda, ayudaStep, zona, zonas, dato, tele, teleDi, teleStep, hablando, pantalla, recuadro, vocero, diceDe, uno, PISTAS, LECCION, colorea, charlaStep, historia } = INTERFAZ;
const FIGURAS = typeof drawFigure === 'function', objetos = () => typeof dibujarObjetos === 'function' && me.objetos && me.objetos.length > 0, suaviza = k => k * k * (3 - 2 * k), quieto = params.get('manual') === '1';
const pulsa = (...codes) => codes.some(pressed);
const figura = pts => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
function cartel(cls, { x = 700, entra = 1, noche = 0 } = {}) { // the layout of every still screen: words on black at the left, his art cut on the slant at the right
  const c = tono(cls), d = (1 - suaviza(clamp(entra, 0, 1))) * 90; cursor('move'); colorea(c); ctx.clearRect(0, 0, W, H); caja(0, 0, W, H, NEGRO); ctx.save(); figura([[x + 74 + d, 0], [W, 0], [W, H], [x - 6 + d, H]]); ctx.fillStyle = c; ctx.fill(); figura([[x + 88 + d, 0], [W, 0], [W, H], [x + 8 + d, H]]); ctx.clip(); lamina(cls, x + d, 0, W - x, H); if (noche) veil(noche); ctx.restore();
}
function fichas(cls, x, y, paso = 60) { // his passive and his keys, each one with its answer when the cursor asks
  ['pasiva', ...Object.keys(FICHAS[cls].teclas)].forEach((k, i) => { const u = x + i * paso; caja(u, y, 52, 52, encima(u, y, 52, 52) ? tono(cls) : NOCHE); if (encima(u, y, 52, 52)) caja(u + 3, y + 3, 46, 46, NEGRO); icono(cls, k, u + 4, y + 4, 44); if (k !== 'pasiva' && k !== 'Space') rotulo(k[3], u + 50, y + 46, 0, { al: 'right' }); zona(k, u, y, 52, 52); });
}

// The low lens: on the title and the select screen the camera comes down and looks the squad in the face.
const FRENTE = Math.atan2(-AWAY.x, -AWAY.z), RAD = Math.PI / 180, LENTE = { title: { e: 27, view: 10.4, right: -3.9, up: 4.4 }, elegir: { e: 25, view: 8.6, right: -2.9, up: 3.7 } };
function inclina(e = ELEV) { CF.set(-Math.sin(YAW) * Math.cos(e), -Math.sin(e), -Math.cos(YAW) * Math.cos(e)); CU.copy(CR).cross(CF); camera.position.copy(CF).multiplyScalar(-CAM_D); camera.lookAt(0, 0, 0); }
const sitio = (r, u) => ({ x: CR.x * r + AWAY.x * u, z: CR.z * r + AWAY.z * u }), CENTRO = sitio(3.1, 0.2);
const tapan = []; // palms between that lens and the squad: lowered while it looks
function despeja(on) {
  if (!on) { for (const [m, i, M] of tapan.splice(0)) { m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; } return; } if (tapan.length) return;
  for (const m of world.children) if (m.isInstancedMesh && m !== caneMesh) for (let i = 0; i < m.count; i++) { const M = new THREE.Matrix4(); m.getMatrixAt(i, M); const x = M.elements[12] - CENTRO.x, z = M.elements[14] - CENTRO.z, u = x * AWAY.x + z * AWAY.z, r = x * CR.x + z * CR.z; if (u < 1.5 && u > -24 && Math.abs(r) < 13) { tapan.push([m, i, M]); m.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; } }
}
const SALE_UP = 3.1, LLAMADO = -2.35, ATRAS = [0.55, 2.02, 3.5], puesto = i => (i === el.i ? LLAMADO : ATRAS[i - (i > el.i)]); // whoever is called stands alone on the left; the other three wait behind, smaller, on the right
const el = { i: 0, t: 9, cam: 0, foco: [1, 0, 0, 0], r: [], donde: [], sale: 0, contada: false };
const GESTO = { sword: ['beber', 0.9], archer: ['recarga', 1.1], heavy: ['m3', 0.8], mage: ['R', 1.1] }; // what each does when he is called
const cuerpo = id => (typeof RIG === 'undefined' || RIG[id] ? id : 'sword');
function fila(k) { // the four in a row before the calvary; k: from the title's lens to the select screen's
  const a = LENTE.title, b = LENTE.elegir, v = lerp(a.view, b.view, k), e = lerp(a.e, b.e, k) * RAD; inclina(e);
  HEROES.forEach((id, i) => { const f = el.foco[i] * k, p = sitio(3.1 + lerp((i - 1.5) * 1.82, el.r[i], k), 0.35 + k * 0.75 - f * 1.55), s = lerp(1, 0.74, k) + f * 0.56 * (1 + 0.12 * Math.exp(-el.t * 9) * Math.sin(el.t * 30)), G = GESTO[id], ag = el.t / G[1], activo = i === el.i && k > 0.5 && ag < 1; if (i === el.i) { me.x = me.px = p.x; me.z = me.pz = p.z; }
    if (FIGURAS) drawFigure(cuerpo(id), p.x, p.z, FRENTE - 0.42 + (1.5 - i) * 0.12, s, activo ? G[0] : 'idle', activo ? ag : (fxs.time * 0.55 + i * 0.27) % 1); el.donde[i] = { ...p, s }; });
  draw3D({ view: v, x: CENTRO.x, z: CENTRO.z, right: lerp(a.right, b.right, k), up: lerp(a.up, b.up, k), noHero: FIGURAS });
  for (const p of el.donde) { const q = worldToHud(p.x, 0, p.z), t = worldToHud(p.x, 2.25 * p.s, p.z); p.hx = q.x; p.pie = q.y; p.alto = t.y; }
}
const PIE = 552, LUZ = lamp.color.getHex(); // where the black slab begins; the colour of the hero's lamp in play
function penumbra(i, k) { // the light is only for whoever is called: a slanted shaft of it
  const u = el.donde[i].hx, a = 0.3 + 0.7 * k; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(u - 170 * a, 0); ctx.lineTo(u - 230 * a, H); ctx.lineTo(u + 150 * a, H); ctx.lineTo(u + 210 * a, 0); ctx.closePath(); ctx.fillStyle = trama(0.6875); ctx.fill('evenodd'); ctx.restore();
}
function stageTitle() {
  if (historia() && typeof salirHistoria === 'function') salirHistoria(); reset(); el.i = Math.max(0, HEROES.indexOf(elegida)); el.cam = 0; el.foco = HEROES.map((_, i) => +(i === el.i)); el.r = HEROES.map((_, i) => puesto(i)); despeja(true); Object.assign(me, CENTRO, { px: CENTRO.x, pz: CENTRO.z });
  const put = (k, r, u, o = {}) => { const p = sitio(3.1 + r, u), f = foe(k, p.x, p.z, { rise: 0, ...o }); f.yaw = Math.atan2(CENTRO.x - p.x, CENTRO.z - p.z); };
  put('b', 5.4, 3.4); put('c', -5.0, 2.6, { st: 'rest', t: 9 }); [[-4.3, -1.6, 0], [-5.4, -0.2, 0], [-3.2, 4.4, 0], [-2.2, 5.6, 0], [4.6, -1.2, 1], [5.3, 0.4, 1], [3.4, 5.2, 1], [2.0, 6.4, 1], [-6.2, 4.4, 2], [6.8, 1.8, 2], [0, 7, 2], [-0.6, 5.8, 2]].forEach(([r, u, cuad]) => put('z', r, u, { cuad }));
}
function llamar(i) { i = (i + HEROES.length) % HEROES.length; el.i = i; el.t = 0; elegida = HEROES[i]; sfx.elige(i); if (!VOZ.di(elegida, FICHAS[elegida].frase)) sfx.grunido?.(elegida); }
function entraElegir() { despeja(false); reset(); foes = []; despeja(true); el.i = Math.max(0, HEROES.indexOf(elegida)); el.t = 0; if (scene !== 'title') { el.cam = 1; el.foco = HEROES.map((_, i) => +(i === el.i)); } el.r = HEROES.map((_, i) => puesto(i)); hudReset(); banner = null; scene = 'elegir'; }
Object.assign(sfx, { elige(i) { tone([98, 131, 82, 110][i % 4], 0.3, 'sine', 0.5, 55); hiss(0.06, 'highpass', 4200, 6000, 0.08); }, baja() { [196, 147, 98].forEach((f, i) => tone(f, 0.5, 'triangle', 0.3, f * 0.7, i * 0.09)); tone(65, 0.9, 'sine', 0.6, 32, 0.1); } });
const BAJAR = [968, 666, 280, 44], TURNO = i => [618 + i * 160, 16, 154, 36]; // the button, and the four shifts
function turno(i) { i = clamp(i, 0, 3); if (jornada === DIFICULTADES[i]) return; jornada = DIFICULTADES[i]; tone(150 + i * 40, 0.15, 'triangle', 0.3, 120); }
function baja() { // he goes down; the first time, the Government has something to say
  try { localStorage.setItem('cana-maldita-clase', elegida); } catch { /* no storage here: he is remembered until the page closes */ }
  try { localStorage.setItem('cana-maldita-jornada', jornada.id); } catch { /* same */ } sfx.baja(); if (!el.contada && !quieto) { el.contada = true; cadena.entra(); } else empieza(true);
}
function empieza(desde) { // a night begins; `desde`: from where he stood in the row
  despeja(false); reset(); if (desde && el.donde[el.i]) { const p = el.donde[el.i]; Object.assign(me, { x: p.x, z: p.z, px: p.x, pz: p.z, yaw: FRENTE }); el.sale = 1; } preparar(); scene = 'play';
}
function preparar() { empezarRondas(); hudReset(); teleDi('', 0); horde.did.oye = true; GANCHOS.golpe.push(d => { horde.did[d.tipo === 'tiro' ? 'tiro' : d.tipo === 'melee' ? 'cut' : 'otro'] = true; }); }
function finish(to) {
  state.gained = to === 'results' ? `Limpiaste los tres niveles en ${jornada.nombre.toLowerCase()}` : `Caíste en ${nivelActual.nombre.toLowerCase()}, ronda ${ronda.n} de 4`;
  scene = to; horde.wait = 0.7; horde.entra = 0; teleDi(uno(vocero(to === 'results' ? 'victoria' : 'derrota')));
}

// The first minutes: he says his line, and under it goes the key to press.
function pistasStep(dt) {
  const h = horde, L = LECCION[me.cls]; h.did.nivel = me.nivel > 1; if (pressed('KeyH')) h.did.KeyH = true; teleStep(dt); if (state.won || h.dying) return;
  if (h.hint >= L.length) { h.charla = (h.charla || 0) + dt; if (h.charla > 45 && !h.muchas && !banner) { h.charla = 0; h.muchas = (h.dichas = (h.dichas || 0) + 1) > 1; h.pausa = 6; teleDi(uno(vocero('interrupciones'))); } if (h.pausa > 0 && !hablando()) h.pausa -= dt * 2; return; }
  if (!h.hintT) { while (h.hint < L.length && h.hint > 1 && PISTAS[L[h.hint]][1](h.did)) h.hint++; if (h.hint >= L.length) return; teleDi(diceDe(L[h.hint])); }
  h.hintT += dt; if (h.hecho) { if ((h.hecho += dt) > 0.9) { h.hint++; h.hintT = 0; h.hecho = 0; } } else if (h.hintT > 1.2 && PISTAS[L[h.hint]][1](h.did)) h.hecho = 0.001; else if (h.hintT > 20) { h.hint++; h.hintT = 0; }
}
function dibujarPistas() { const h = horde, L = LECCION[me.cls]; if (h.dying || state.won) return; if (h.hint < L.length) recuadro(PISTAS[L[h.hint]][0], h.hecho || 0); else if (h.pausa > 0) recuadro('', 0); }

// ---- How it ended: the night's report, on the same paper as the files --------------------------------------
const OTRA = [64, 626, 270, 54], CAMBIA = [350, 626, 270, 54];
function again() {
  horde.entra = Math.min(1, (horde.entra || 0) + STEP / 0.3); teleStep(STEP); fxs.time += STEP; if (horde.wait > 0) { horde.wait -= STEP; return; }
  if (pulsa('KeyR', 'Enter', 'NumpadEnter') || (mouse.lhit && encima(...OTRA))) { run++; empieza(false); } else if (pulsa('KeyC', 'Escape') || (mouse.lhit && encima(...CAMBIA))) { run++; entraElegir(); }
}
function parte(big, small, malo) { // how it ended: four figures and what he carried
  cartel(me.cls, { entra: horde.entra ?? 1, noche: malo ? 0.5 : 0 }); rotulo(big, 64, 110, 4, { w: 620, c: malo ? PELIGRO : ORO }); text(small, 66, 176, 1); text(state.gained, 66, 206, 1, { c: LILA });
  [['Nivel', me.nivel || 1], ['Almas', state.kills], ['Racha', `×${state.best}`], ['Tiempo', mmss(state.t)]].forEach(([k, v], i) => { const x = 66 + i * 150; rotulo(String(v), x, 282, 3); text(k, x, 316, 0, { c: LILA }); });
  if (objetos()) { ctx.save(); dibujarObjetos(66, 356, 560); ctx.restore(); } parrafo(`Doctor Leoncio Fernán: «${tele.frase}»`, 66, 548, 560, 1, { c: LILA }); boton(OTRA, 'R', 'Otra noche'); boton(CAMBIA, 'C', 'Que baje otro', false);
}

// ---- The broadcast that opens the first night ----------------------------------------------------------------
const cadena = {
  n: 0, espera: 0, entra() { fxs.time = 0; this.n = 0; this.espera = 0; scene = 'cadena'; teleDi(vocero('intro')[0], 0.7); },
  update(dt) {
    fxs.time += dt; teleStep(dt); const L = vocero('intro'); if (pulsa('Enter', 'Space', 'Escape', 'NumpadEnter') || mouse.lhit) return empieza(true);
    if (!hablando() && (this.espera += dt) > 1.1) { this.espera = 0; if (++this.n >= L.length) return empieza(true); teleDi(L[this.n], 0.18); }
  },
  draw() {
    cursor('move'); colorea(ORO); caja(0, 0, W, H, NEGRO); const L = vocero('intro'); ctx.save(); figura([[0, 96], [470, 60], [510, 640], [0, 668]]); ctx.fillStyle = ORO; ctx.fill(); figura([[0, 104], [462, 69], [501, 632], [0, 659]]); ctx.clip(); pantalla(-70, 66, 12.5); ctx.restore();
    rotulo('Gobierno Dominicano', 566, 116, 3); text('Doctor Leoncio Fernán, vocero, en cadena nacional', 568, 156, 1, { c: LILA }); parrafo(tele.frase, 568, 280, 620, 2, { hasta: tele.n }); for (let i = 0; i < L.length; i++) caja(568 + i * 44, 520, 36, 6, i <= this.n ? ORO : NOCHE); tecla('Enter', 568, 640, 0); text('Saltar', 632, 640, 1);
  },
};

const SIGUE = OTRA, EMPIEZA = [900, 572, 332, 62], OLEADAS = [830, 536, 402, 62], HISTORIA = [830, 622, 402, 62], hayHistoria = () => typeof empezarViaje === 'function', LEVANTO = [64, 560, 290, 54], QUEDO = [370, 560, 230, 54];
const all = {
  figures: { // every body side by side, for the outline check
    update(dt) { fxs.time += dt; state.t += dt; },
    draw() {
      world.visible = false; foes = []; inclina(34 * RAD); me.x = me.z = me.px = me.pz = 0; const names = []; HEROES.forEach((id, i) => names.push([id, -6.3 + i * 4.2, 0, FRENTE - 0.4])); [['z', -4.4], ['c', -0.1], ['b', 4.2]].forEach(([id, r]) => names.push([id, r, 5.7, FRENTE - 0.55]));
      for (const [id, r, u, yaw] of names) { const p = sitio(r, u); if (FIGURAS) { if (typeof RIG === 'undefined' || RIG[id]) drawFigure(id, p.x, p.z, yaw, 1, 'idle', 0); } else if (FICHAS[id].tipo === 'enemigo') foe(id, p.x, p.z, { rise: 0, yaw, st: 'rest' }); }
      draw3D({ view: 10.6, x: 0, z: 0, up: 3, noHero: FIGURAS }); ctx.clearRect(0, 0, W, H); for (const [id, r, u] of names) { const p = sitio(r, u), s = worldToHud(p.x, 0, p.z); rotulo(nombreDe(id), s.x, s.y + 34, 1, { c: tono(id), al: 'center' }); text(FICHAS[id].clase, s.x, s.y + 58, 0, { al: 'center', borde: true }); } inclina();
    },
  },
  title: {
    update(dt) { fxs.time += dt; for (const f of foes) f.walk += dt * 1.5; const H_ = hayHistoria(); if (H_ && (pressed('KeyH') || (mouse.lhit && encima(...HISTORIA)))) { despeja(false); sfx.baja(); return empezarViaje(); } if (pulsa('Enter', 'Space', 'NumpadEnter') || (mouse.lhit && (!H_ || encima(...OLEADAS)))) entraElegir(); },
    draw() { // the four of them, side by side, and the name of the thing
      cursor('move'); colorea(ORO); caja(0, 0, W, H, NEGRO); HEROES.forEach((id, i) => { ctx.save(); figura([[i * 320 + (i ? 44 : 0), 0], [i * 320 + 356, 0], [i * 320 + 284, H], [i * 320 - 28, H]]); ctx.clip(); lamina(id, i * 320 - 40, 0, 400, 560); ctx.restore(); });
      figura([[0, 492], [W, 452], [W, H], [0, H]]); ctx.fillStyle = NEGRO; ctx.fill(); rotulo('Caña Maldita', 48, 580, 4); text('La Encomienda: baja y averigua qué le pasa al mundo.', 52, 652, 1, { c: LILA }); if (!hayHistoria()) return void boton(EMPIEZA, 'Enter', 'Elegir quién baja');
      boton(OLEADAS, 'Enter', 'Oleadas'); text('Tres niveles, doce rondas', 1216, 567, 0, { al: 'right', c: NEGRO }); boton(HISTORIA, 'H', 'Modo historia'); text('Caes, vuelves y mejoras', 1216, 653, 0, { al: 'right', c: NEGRO });
    },
  },
  elegir: { // the four of the squad, and the file of whoever is called
    update(dt) {
      fxs.time += dt; el.t += dt; el.cam = Math.min(1, el.cam + dt / 0.7); el.foco = el.foco.map((v, i) => v + ((i === el.i) - v) * Math.min(1, dt * 11)); el.r = el.r.map((v, i) => v + (puesto(i) - v) * Math.min(1, dt * 11));
      if (pulsa('KeyD', 'ArrowRight')) llamar(el.i + 1); if (pulsa('KeyA', 'ArrowLeft')) llamar(el.i - 1); for (let i = 0; i < HEROES.length; i++) if (pulsa(`Digit${i + 1}`, `Numpad${i + 1}`)) llamar(i);
      const q = DIFICULTADES.indexOf(jornada); if (pulsa('KeyS', 'ArrowDown')) turno(q + 1); if (pulsa('KeyW', 'ArrowUp')) turno(q - 1);
      if (mouse.lhit) { if (encima(...BAJAR)) return baja(); const t = DIFICULTADES.findIndex((_, i) => encima(...TURNO(i))); if (t >= 0) return turno(t); const i = el.donde.findIndex(p => Math.abs(mouse.x - p.hx) < 62 && mouse.y > p.alto - 20 && mouse.y < p.pie + 60); if (i >= 0) llamar(i); }
      if (pulsa('Enter', 'Space', 'NumpadEnter')) return baja(); if (pressed('Escape')) { stageTitle(); scene = 'title'; }
    },
    draw() {
      const c = tono(elegida), k = suaviza(el.cam), f = FICHAS[elegida], e = suaviza(clamp(el.t / 0.2, 0, 1)), dx = (1 - e) * -110; cursor('move'); colorea(c); zonas.length = 0; lamp.color.set(c); fila(k); lamp.color.setHex(LUZ); inclina(); ctx.clearRect(0, 0, W, H); penumbra(el.i, e);
      ctx.save(); ctx.globalAlpha = k; ctx.save(); figura([[0, 0], [470 + dx, 0], [398 + dx, H], [0, H]]); ctx.fillStyle = c; ctx.fill(); figura([[0, 0], [456 + dx, 0], [384 + dx, H], [0, H]]); ctx.clip(); lamina(elegida, dx - 20, 0, 480, H); ctx.restore(); // his art comes in from the side
      el.donde.forEach((s, i) => { const on = i === el.i, y = PIE - 17; const n = FICHAS[HEROES[i]].clase; corte(s.hx - 58, y - 14, 118, 28, { m: 50 + i, k: 3 }); const w = tecla(String(i + 1), s.hx - 50, y, 0, on ? c : LILA); text(n, s.hx - 44 + w, y, 0, { c: on ? CREMA : LILA }); });
      figura([[0, PIE + 14], [W, PIE - 12], [W, H], [0, H]]); ctx.fillStyle = NEGRO; ctx.fill(); rotulo(nombreDe(elegida), 40 + dx * 0.4, 614, 4, { w: 600, c }); text(`«${f.frase}»`, 44, 680, 1);
      fichas(elegida, 694, 566); [['Vida', 'hp'], ['Velocidad', 'speed'], ['De cerca', 'melee_damage'], ['Alcance', 'shot_range']].forEach(([n, q], i) => { const x = 694 + i * 122, m = Math.max(...HEROES.map(h => dato(h, q))); text(n, x, 635, 0, { c: LILA }); caja(x, 648, 106, 6, NOCHE); caja(x, 648, 106 * dato(elegida, q) / m, 6, c); }); // each bar against the best of the four
      tecla('A', 694, 684, 0); tecla('D', 720, 684, 0); text('Otro', 748, 684, 0, { c: LILA }); tecla('W', 806, 684, 0); tecla('S', 834, 684, 0); text('Jornada', 862, 684, 0, { c: LILA }); boton(BAJAR, 'Enter', 'Que baje');
      DIFICULTADES.forEach((d, i) => { const [x, y, w, h] = TURNO(i), on = d === jornada, h2 = encima(x, y, w, h); corte(x, y, w, h, { m: 20 + i, k: 4, c: on ? c : h2 ? CREMA : NEGRO }); rotulo(d.nombre, x + w / 2, y + h / 2, 0, { al: 'center', borde: false, c: on || h2 ? NEGRO : CREMA }); }); text(explica(jornada), W - 24, 74, 1, { al: 'right', borde: true });
      ayuda(elegida); ctx.restore();
    },
  },
  cadena,
  play: {
    update(dt) {
      const h = horde; if (!h.did.oye) preparar(); plano += ((typeof jefe !== 'undefined' && jefe ? 1 : 0) - plano) * Math.min(1, dt * 2); const espera = charlaStep(dt); if (pulsa('KeyP', 'Escape')) { scene = 'pause'; return; } el.sale = Math.max(0, el.sale - dt / 0.85); hudStep(dt); pistasStep(dt); VOZ.paso(dt, !espera && !INTERFAZ.charlando() && !INTERFAZ.hablando?.() && !banner && !h.dying && !state.won);
      if (!h.dying && !state.won) orders();
      me.px = me.x; me.pz = me.z; for (const f of foes) { f.px = f.x; f.pz = f.z; }
      if (espera) { fxs.time += dt; return; } // somebody is talking to him: the world waits
      if (h.stop > 0) { h.stop -= dt; return; } // the blow lands: the world holds its breath
      if (h.dying || state.won) { cool(dt); me.wind = me.dash = me.mv = 0; me.aim = false; me.hover = 0; }
      if (h.dying) { dt *= 0.4; h.dying += dt; me.down += dt; me.x += me.kx * dt; me.z += me.kz * dt; me.kx *= 0.9; me.kz *= 0.9; if (h.dying > 0.75) { if (!puedeLevantarse()) return finish('over'); el.duda = 0; scene = 'levantar'; return; } }
      else if (state.won) { h.end += dt; if (h.end > 4.2) return finish('results'); }
      else { state.t += dt; rondaStep(dt); if (scene !== 'play') return; heroStep(dt); }
      magicStep(dt); foesStep(dt); fxStep(dt);
      if (h.streakT > 0) { h.streakT -= dt; if (h.streakT <= 0) { state.streak = 0; h.said = 0; } }
      gancho('paso', dt); if (me.anim.t < me.anim.dur) me.anim.t += dt;
      drums(dt, clamp(state.alive / 130, 0, 1)); state.x = Math.round(me.x * 100) / 100; state.z = Math.round(me.z * 100) / 100;
    },
    draw() {
      cursor(me.aim ? 'aim' : me.hover ? 'hit' : 'move'); const k = suaviza(el.sale), b = LENTE.elegir; if (k > 0) { inclina(lerp(ELEV, b.e * RAD, k)); draw3D({ view: lerp(tune.view_height, b.view, k), right: (b.right - LLAMADO) * k, up: lerp(-1.1, SALE_UP, k) }); } else draw3D(); // the camera climbs back up as he goes in
      ctx.clearRect(0, 0, W, H); ctx.globalAlpha = 1 - k; drawHUD(); dibujarPistas(); ctx.globalAlpha = 1; if (k > 0) inclina();
    },
  },
  look: { // a staged fight for judging the picture: every light, every kind, every key at once; nobody dies in it
    update() {},
    draw() {
      if (!this.done) { this.done = true; run = 0; reset(); preparar(); ronda.quieta = true; ronda.cola = []; me.yaw = 0.6; horde.seen = { c: 1, b: 1, dawn: 1 }; horde.hint = params.get('pista') ? 0 : 99;
        const put = (k, r, u, o = {}) => foe(k, me.x + CR.x * r + AWAY.x * u, me.z + CR.z * r + AWAY.z * u, { rise: 0, ...o });
        for (let i = 0; i < 46; i++) { const a = i * 2.39996, d = 3.2 + i * 0.2; put('z', Math.cos(a) * d * 1.2, Math.sin(a) * d * 0.95, { cuad: Math.floor((a % TAU) / TAU * 3) }); }
        put('b', -9.5, 3.4, { cd: 0 }); put('c', 7.5, -4.2, { cd: 0, hid: false, st: 'wind', t: 0.75 }); put('c', 10, 5, { hid: true }); for (const f of foes) { f.max = f.hp * 40; f.hp = f.max * (f.k === 'z' ? 1 : 0.7); }
        scene = 'play'; const s = worldToHud(me.x + CR.x * 6 + AWAY.x * 2.5, 0, me.z + CR.z * 6 + AWAY.z * 2.5); mouse.x = s.x; mouse.y = s.y; const go = n => { for (let i = 0; i < n; i++) step(); };
        if (params.get('at') === '2') { press('KeyE'); go(30); press('KeyW'); go(9); } // the ring, then the shotgun that sets it off
        else if (params.get('at') === '3') { mouse.x = s.x - 330; mouse.y = s.y + 60; press('KeyW'); go(5); }
        else if (params.get('at') === '4') go(40); // only what he does by himself
        else { press('KeyE'); go(22); press('KeyQ'); go(7); press('KeyR'); go(26); } scene = 'look'; banner = null; }
      ctx.clearRect(0, 0, W, H); draw3D(); drawHUD(); if (params.get('pista')) dibujarPistas();
    },
  },
  cartas: typeof ESCENA_CARTAS === 'undefined' ? { update() { scene = 'play'; }, draw() { all.play.draw(); } } : ESCENA_CARTAS, // three cards, each level: mejoras.js
  pause: {
    update(dt) { fxs.time += dt; if (pulsa('KeyP', 'Escape') || (mouse.lhit && encima(...SIGUE))) scene = 'play'; else if (pressed('KeyC') || (mouse.lhit && encima(...CAMBIA))) { run++; entraElegir(); } },
    draw() {
      const f = FICHAS[me.cls], c = tono(me.cls); cartel(me.cls); zonas.length = 0; rotulo('Pausa', 64, 84, 3); text(`${nombreDe(me.cls)}. ${nivelActual.nombre}, ${historia() ? 'sala' : 'ronda'} ${ronda.n} de ${ronda.de}.`, 66, 128, 1, { c: LILA });
      fichas(me.cls, 66, 164, 66); if (!ayuda(me.cls, 0, [66, 254])) text('Señala una para ver qué hace.', 66, 254, 1, { c: LILA }); [['Nivel', me.nivel || 1], ['Almas', state.kills], ['Racha', `×${state.best}`]].forEach(([n, v], i) => { rotulo(String(v), 66 + i * 150, 412, 3); text(n, 66 + i * 150, 444, 0, { c: LILA }); });
      if (objetos()) { ctx.save(); dibujarObjetos(66, 476, 560); ctx.restore(); } [['A', 'y clic: avanza pegando'], ['S', 'para'], ['H', 'aros de daño'], ['M', muted ? 'poner sonido' : 'quitar sonido']].reduce((x, [t, s]) => { x += tecla(t, x, 588, 0) + 4; return x + text(s, x, 588, 0, { c: LILA }) + 20; }, 66); boton(SIGUE, 'P', 'Seguir'); boton(CAMBIA, 'C', historia() ? 'Al colmado' : 'Que baje otro', false);
    },
  },
  bajada: { // down one level: the cane closes over him and opens somewhere else
    t: 0, hecho: false,
    update(dt) { fxs.time += dt; this.t += dt; if (this.t > 0.7 && !this.hecho) { this.hecho = true; const v = state.hp; bajarNivel(); this.sana = Math.round(state.hp - v); banner = null; } if (this.t > 3 || (this.hecho && this.t > 1 && pulsa('Enter', 'Space'))) { this.t = 0; this.hecho = false; horde.stop = 0; const L = NIVELES[nivelActual.n - 1]; say(L.nombre.toUpperCase(), L.frase, 3.2); scene = 'play'; } },
    draw() { // a black blade crosses the picture, and behind it he is already lower down
      const t = this.t, c = tono(me.cls); if (this.hecho && t < 2.6) { const L = NIVELES[nivelActual.n - 1]; cartel(me.cls, { entra: (t - 0.7) / 0.3 }); rotulo(`Nivel ${nivelActual.n}`, 66, 250, 2, { c }); rotulo(L.nombre, 64, 326, 4, { w: 610 }); parrafo(L.frase, 66, 400, 560, 1); if (this.sana) text(`+${this.sana} de vida`, 66, 480, 1, { c }); return; }
      all.play.draw(); const x = t < 0.7 ? (1 - suaviza(clamp(t / 0.6, 0, 1))) * -1500 : suaviza(clamp((t - 2.6) / 0.4, 0, 1)) * 1500; figura([[x - 20, 0], [x + 1500, 0], [x + 1400, H], [x - 120, H]]); ctx.fillStyle = c; ctx.fill(); figura([[x, 0], [x + 1470, 0], [x + 1370, H], [x - 100, H]]); ctx.fillStyle = NEGRO; ctx.fill();
    },
  },
  levantar: { // he owes a plate: the mill cannot have him yet
    update(dt) { fxs.time += dt; el.duda += dt; if (el.duda < 0.45) return; if (pulsa('Enter', 'Space', 'KeyR', 'NumpadEnter') || (mouse.lhit && encima(...LEVANTO))) { levantarse(); scene = 'play'; } else if (pulsa('Escape', 'KeyN') || (mouse.lhit && encima(...QUEDO))) finish('over'); },
    draw() {
      cartel(me.cls, { entra: el.duda / 0.25, noche: 0.6875 }); const [t1, t2] = (typeof VOCES !== 'undefined' && VOCES.derrota && VOCES.derrota[me.cls]) || ['Tú no te me vas debiendo', 'Quien le debe un plato a la Sra. Mechi no puede entrar en la nómina.'];
      rotulo(t1, 64, 180, 4, { w: 620 }); parrafo(t2, 66, 250, 560, 1); for (let i = 0; i < Math.max(jornada.revivir, state.vidas + (state.levantadas || 0)); i++) icono(me.cls, 'plato', 62 + i * 84, 330, 72, i < state.vidas ? 1 : 0.18); text(state.vidas === 1 ? 'Queda un plato fiado' : `Quedan ${state.vidas} platos fiados`, 66, 432, 1, { c: ORO }); text(`Vuelves aquí mismo, con el ${LEVANTA.vida * 100} % de la vida.`, 66, 462, 1, { c: LILA }); boton(LEVANTO, 'Enter', 'Levantarse'); boton(QUEDO, 'Esc', 'Quedarse', false);
    },
  },
  over: { update: again, draw() { parte('Te suman a la plantilla', 'El turno empieza en cuanto se te enfríen los pies.', true); } },
  results: { update: again, draw() { parte(...voz('amanecer', 'Amaneció', 'El ingenio reclamará las horas perdidas.'), false); } },
};
all.title.entra = stageTitle; all.elegir.entra = entraElegir; all.play.entra = () => { despeja(false); reset(); preparar(); }; return all;
})();

// ---- Loop: fixed step, frame time clamped ---------------------------------------------
function step() {
  tickN++; if (pressed('KeyM')) { setMuted(!muted); hit.delete('KeyM'); }
  scenes[scene].update(STEP); hit.clear(); mouse.lhit = mouse.rhit = false;
}
let last, acc = 0;
function tick() {
  const now = clock.now();
  acc += Math.min(now - last, 0.25); last = now; // a stall never fast-forwards the game
  while (acc >= STEP) { step(); acc -= STEP; }
  ALPHA = acc / STEP; // draw between steps, so the view never judders
  drawFrame();
}
function drawFrame() { scenes[scene].draw(); }
function frame() { tick(); requestAnimationFrame(frame); }
// A headless browser on a time budget runs timers but almost no animation frames: a timer
// ticks when no frame has come for 100 ms on a visible page; a hidden tab stays paused.
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }

// ---- What a check can read and drive (?manual=1 stops the loop; players never see it) ----
window.game = {
  get scene() { return scene; },
  get state() { return state; },
  press,
  hold(code, on) { on ? down.add(code) : down.delete(code); },
  get events() { return events; }, // the loop steps; a check empties it
  step(n = 1, draw = true, alpha = 1) {
    for (let i = 0; i < n; i++) step();
    if (draw) { ALPHA = alpha; drawFrame(); }
  },
};

document.fonts.ready.then(() => { if (params.get('manual') === '1') drawFrame(); });
addEventListener('resize', () => { fit(); drawFrame(); });
fit();
if (!params.get('dif')) try { jornada = DIFICULTADES.find(d => d.id === localStorage.getItem('cana-maldita-jornada')) || jornada; } catch { /* no storage: a whole day's work */ }
if (!params.get('clase')) try { elegida = localStorage.getItem('cana-maldita-clase') || elegida; } catch { /* no storage: the sergeant */ }
if (!CLASES[elegida] || !FICHAS[elegida]) elegida = 'sword';
scene = params.get('scene') || 'title'; if (!scenes[scene]) scene = 'title';
if (scenes[scene].entra) scenes[scene].entra(); else { reset(); scenes.play.entra(); }
last = clock.now();
if (params.get('manual') === '1') drawFrame();
else { requestAnimationFrame(frame); setInterval(timer, 50); }
