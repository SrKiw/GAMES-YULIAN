// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The screens, the loop, and what a check can drive.
'use strict';

// ---- Scenes ---------------------------------------------------------------------------------
const scenes = (() => { // its own scope, so no name in here gets in the way of another file
const { TINTA, MALVA, LILA, CREMA, ORO, SEPIA, PELIGRO, HEROES, tono, tinte, bayer, puntos, pon, caja, rotulo, letrero, text, keyLine, tecla, parrafo, renglones, plate, papel, estampita, sello, sombra, veil, icono, bloque, expediente, hudReset, hudStep, drawHUD, tele, teleDi, teleStep, hablando, pantalla, recuadro, vocero, diceDe, uno, PISTAS, LECCION, mmss, cursor, colorea } = INTERFAZ;
const FIGURAS = typeof drawFigure === 'function', objetos = () => typeof dibujarObjetos === 'function' && me.objetos && me.objetos.length > 0, suaviza = k => k * k * (3 - 2 * k), quieto = params.get('manual') === '1';
const encima = (x, y, w, h) => mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
const pulsa = (...codes) => codes.some(pressed);
function boton(b, letra, s, fuerte) { // b: [x, y, w, h]
  const [x, y, w, h] = b, on = encima(...b), c = fuerte ? ORO : LILA; plate(x, y, w, h, 0.95, on ? CREMA : c); if (fuerte || on) { g2(0.16, () => caja(x + 6, y + 6, w - 12, h - 12, c)); } const k = tecla(letra, x + 18, y + h / 2, 18, on ? CREMA : c); letrero(s, x + k + 34, y + h / 2 + 1, fuerte ? 17 : 15, w - k - 52, { align: 'left', c: on ? '#ffffff' : fuerte ? CREMA : LILA });
}
const ajustado = (s, w, z) => { while (z > 14 && renglones(s, w, z, 'bold').length > 1) z -= 0.5; return z; };
const g2 = (a, f) => { const old = ctx.globalAlpha; ctx.globalAlpha = old * a; f(); ctx.globalAlpha = old; };

// The low lens: on the title and the select screen the camera comes down and looks the squad in the face.
const FRENTE = Math.atan2(-AWAY.x, -AWAY.z), RAD = Math.PI / 180, LENTE = { title: { e: 27, view: 10.4, right: -3.9, up: 4.4 }, elegir: { e: 25, view: 8.3, right: -3.7, up: 4.3 } };
function inclina(e = ELEV) { CF.set(-Math.sin(YAW) * Math.cos(e), -Math.sin(e), -Math.cos(YAW) * Math.cos(e)); CU.copy(CR).cross(CF); camera.position.copy(CF).multiplyScalar(-CAM_D); camera.lookAt(0, 0, 0); }
const sitio = (r, u) => ({ x: CR.x * r + AWAY.x * u, z: CR.z * r + AWAY.z * u }), CENTRO = sitio(3.1, 0.2);
const tapan = []; // palms between that lens and the squad: lowered while it looks
function despeja(on) {
  if (!on) { for (const [m, i, M] of tapan.splice(0)) { m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; } return; } if (tapan.length) return;
  for (const m of world.children) if (m.isInstancedMesh && m !== caneMesh) for (let i = 0; i < m.count; i++) { const M = new THREE.Matrix4(); m.getMatrixAt(i, M); const x = M.elements[12] - CENTRO.x, z = M.elements[14] - CENTRO.z, u = x * AWAY.x + z * AWAY.z, r = x * CR.x + z * CR.z; if (u < 1.5 && u > -24 && Math.abs(r) < 13) { tapan.push([m, i, M]); m.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; } }
}
const el = { i: 0, t: 9, cam: 0, foco: [1, 0, 0, 0], donde: [], sale: 0, contada: false };
const GESTO = { sword: ['beber', 0.9], archer: ['recarga', 1.1], heavy: ['m3', 0.8], mage: ['R', 1.1] }; // what each does when he is called
const cuerpo = id => (typeof RIG === 'undefined' || RIG[id] ? id : 'sword');
function fila(k) { // the four in a row before the calvary; k: from the title's lens to the select screen's
  const a = LENTE.title, b = LENTE.elegir, v = lerp(a.view, b.view, k), e = lerp(a.e, b.e, k) * RAD; inclina(e);
  HEROES.forEach((id, i) => { const f = el.foco[i] * k, p = sitio(3.1 + (i - 1.5) * lerp(1.82, 1.5, k), 0.35 - f * 1.2), s = 1 + f * 0.24, G = GESTO[id], ag = el.t / G[1], activo = i === el.i && k > 0.5 && ag < 1; if (i === el.i) { me.x = me.px = p.x; me.z = me.pz = p.z; }
    if (FIGURAS) drawFigure(cuerpo(id), p.x, p.z, FRENTE - 0.42 + (1.5 - i) * 0.12, s, activo ? G[0] : 'idle', activo ? ag : (fxs.time * 0.55 + i * 0.27) % 1); el.donde[i] = { ...p, s }; });
  draw3D({ view: v, x: CENTRO.x, z: CENTRO.z, right: lerp(a.right, b.right, k), up: lerp(a.up, b.up, k), noHero: FIGURAS });
  for (const p of el.donde) { const q = worldToHud(p.x, 0, p.z), t = worldToHud(p.x, 2.25 * p.s, p.z); p.hx = q.x; p.pie = q.y; p.alto = t.y; }
}
function penumbra(i, k) { // the rest of the picture goes dark, in dots, round whoever is called: one sheet for each
  const u = 961 + (i - 1.5) * 130, v = 395; ctx.save(); ctx.globalAlpha = k;
  pon(puntos(`pen${i}`, W + 4, H + 4, (p, cols, rows, d) => { const T = tinte(TINTA, 0.95); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const a = (x * d - u) / 150, b = (y * d - v) / 235; if (bayer(x, y) < clamp((Math.sqrt(a * a + b * b) - 0.7) * 0.9, 0, 0.56)) p[y * cols + x] = T; } }), 0, 0); ctx.restore();
}
function stageTitle() {
  reset(); el.i = Math.max(0, HEROES.indexOf(elegida)); el.cam = 0; el.foco = HEROES.map((_, i) => +(i === el.i)); despeja(true); Object.assign(me, CENTRO, { px: CENTRO.x, pz: CENTRO.z });
  const put = (k, r, u, o = {}) => { const p = sitio(3.1 + r, u), f = foe(k, p.x, p.z, { rise: 0, ...o }); f.yaw = Math.atan2(CENTRO.x - p.x, CENTRO.z - p.z); };
  put('b', 5.4, 3.4); put('c', -5.0, 2.6, { st: 'rest', t: 9 }); [[-4.3, -1.6, 0], [-5.4, -0.2, 0], [-3.2, 4.4, 0], [-2.2, 5.6, 0], [4.6, -1.2, 1], [5.3, 0.4, 1], [3.4, 5.2, 1], [2.0, 6.4, 1], [-6.2, 4.4, 2], [6.8, 1.8, 2], [0, 7, 2], [-0.6, 5.8, 2]].forEach(([r, u, cuad]) => put('z', r, u, { cuad }));
}
function llamar(i) { i = (i + HEROES.length) % HEROES.length; el.i = i; el.t = 0; elegida = HEROES[i]; sfx.elige(i); }
function entraElegir() { despeja(false); reset(); foes = []; despeja(true); el.i = Math.max(0, HEROES.indexOf(elegida)); el.t = 0; if (scene !== 'title') { el.cam = 1; el.foco = HEROES.map((_, i) => +(i === el.i)); } hudReset(); banner = null; scene = 'elegir'; }
Object.assign(sfx, { elige(i) { tone([98, 131, 82, 110][i % 4], 0.3, 'sine', 0.5, 55); hiss(0.06, 'highpass', 4200, 6000, 0.08); }, baja() { [196, 147, 98].forEach((f, i) => tone(f, 0.5, 'triangle', 0.3, f * 0.7, i * 0.09)); tone(65, 0.9, 'sine', 0.6, 32, 0.1); } });
const BAJAR = [772, 646, 368, 58], TURNO = i => [640 + i * 157, 74, 151, 34]; // the button, and the four shifts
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
const OTRA = [300, 584, 236, 54], CAMBIA = [552, 584, 270, 54];
function again() {
  horde.entra = Math.min(1, (horde.entra || 0) + STEP / 0.3); teleStep(STEP); fxs.time += STEP; if (horde.wait > 0) { horde.wait -= STEP; return; }
  if (pulsa('KeyR', 'Enter', 'NumpadEnter') || (mouse.lhit && encima(...OTRA))) { run++; empieza(false); } else if (pulsa('KeyC', 'Escape') || (mouse.lhit && encima(...CAMBIA))) { run++; entraElegir(); }
}
function parte(big, small, marca, malo) {
  cursor('move'); ctx.clearRect(0, 0, W, H); draw3D(); veil(0.62); const f = FICHAS[me.cls], d = tono(me.cls, 1), y0 = (1 - suaviza(horde.entra ?? 1)) * 60, x = 264; ctx.save(); ctx.translate(0, Math.round(y0 / 2) * 2); papel(x, 40, 600, 620, [500, 470]);
  text('La Encomienda · parte de la noche', x + 36, 72, 15, '#6b4f3a', 'left', false, 'bold', "'Courier New', Courier, monospace"); letrero(big, x + 34, 108, 30, 424, { align: 'left', c: malo ? '#a80f24' : SEPIA, c2: malo ? '#6e0a20' : '#8f5200', edge: 0 }); bloque(small, x + 36, 144, 420, 18, 2, { weight: 'italic' });
  estampita(me.cls, x + 474, 62); bloque(`${f.nombre}, ${f.apodo}`, x + 36, 198, 420, 19, 1, { weight: 'bold' }); text(`${f.clase} · promesa: ${f.promesa}`, x + 36, 222, 15, d, 'left', false, 'italic');
  [['nivel', me.nivel || 1], ['almas', state.kills], ['mejor racha', `×${state.best}`], [malo ? 'aguantó' : 'la noche', mmss(state.t)]].forEach(([k, v], i) => { const cx = x + 36 + i * 134; caja(cx, 250, 126, 78, '#eed7a4'); caja(cx, 326, 126, 2, d); letrero(String(v), cx + 63, 280, 30, 116, { c: SEPIA, c2: d, edge: 0 }); text(k, cx + 63, 313, 15, '#6b4f3a', 'center', false); });
  text('Llevaba encima', x + 36, 352, 16, SEPIA, 'left', false); text(`${jornada.nombre} · ${state.score} puntos`, x + 564, 352, 16, SEPIA, 'right', false); caja(x + 34, 366, 532, 150, TINTA); if (objetos()) { ctx.save(); dibujarObjetos(x + 48, 384, 504); ctx.restore(); } else text('Nada más que la promesa.', x + 300, 440, 18, LILA, 'center', false, 'italic');
  sello(marca, x + 432, 544, 13, malo ? '#a80f24' : '#8f5200', -0.05); text(state.gained, x + 36, 544, 15, '#6b4f3a', 'left', false, 'italic'); boton(OTRA, 'R', 'Otra noche', true); boton(CAMBIA, 'C', 'Que baje otro', false); ctx.restore(); recuadro('', 0);
}

// ---- The broadcast that opens the first night ----------------------------------------------------------------
const cadena = {
  n: 0, espera: 0, entra() { fxs.time = 0; this.n = 0; this.espera = 0; scene = 'cadena'; teleDi(vocero('intro')[0], 0.7); },
  update(dt) {
    fxs.time += dt; teleStep(dt); const L = vocero('intro'); if (pulsa('Enter', 'Space', 'Escape', 'NumpadEnter') || mouse.lhit) return empieza(true);
    if (!hablando() && (this.espera += dt) > 1.1) { this.espera = 0; if (++this.n >= L.length) return empieza(true); teleDi(L[this.n], 0.18); }
  },
  draw() {
    cursor('move'); ctx.fillStyle = TINTA; ctx.fillRect(0, 0, W, H); colorea(ORO); const x = 92, y = 120, L = vocero('intro'); caja(x - 22, y - 22, 428, 452, '#3a2358'); caja(x - 16, y - 16, 416, 440, '#5b3a7a'); caja(x - 6, y - 6, 396, 396, TINTA); pantalla(x, y, 8); caja(x, y + 330, 384, 54, 'rgba(12,9,32,.88)'); caja(x, y + 330, 384, 4, ORO); rotulo('Gobierno Dominicano', x + 192, y + 354, 17, { c: ORO }); text('Doctor Leoncio Fernán, vocero', x + 192, y + 404, 18, CREMA, 'center', false);
    rotulo('Cadena nacional', 540, 96, 34, { align: 'left', c2: ORO }); text('La Encomienda', 542, 134, 20, LILA, 'left'); let v = 190, z = 21; while (z > 15 && L.reduce((n, l) => n + renglones(l, 640, z).length * z * 1.32 + 14, 0) > 450) z--; for (let i = 0; i <= this.n && i < L.length; i++) { const now = i === this.n; v = parrafo(now ? tele.frase.slice(0, tele.n) : L[i], 542, v, 640, z, { c: now ? CREMA : '#8d83c4', lh: 1.32, edge: false }) + 14; }
    keyLine('[Enter] o clic: bajar ya', 1200, 676, 18, 'right', LILA);
  },
};

const NORMAS = ['[Clic derecho]  camina, o ataca a quien señales', '[A] y clic  avanza pegando      [S]  para', '[Q] [W] [E] [R]  lo de cada uno, hacia el ratón', '[D]  esquiva      [F]  cura', '[H]  aros de daño      [P]  pausa      [M]  sonido'];
const LEVANTO = [404, 494, 262, 54], QUEDO = [680, 494, 200, 54];
const all = {
  figures: { // every body side by side, for the outline check
    update(dt) { fxs.time += dt; state.t += dt; },
    draw() {
      world.visible = false; foes = []; inclina(34 * RAD); me.x = me.z = me.px = me.pz = 0; const names = []; HEROES.forEach((id, i) => names.push([id, -6.3 + i * 4.2, 0, FRENTE - 0.4])); [['z', -4.4], ['c', -0.1], ['b', 4.2]].forEach(([id, r]) => names.push([id, r, 5.7, FRENTE - 0.55]));
      for (const [id, r, u, yaw] of names) { const p = sitio(r, u); if (FIGURAS) { if (typeof RIG === 'undefined' || RIG[id]) drawFigure(id, p.x, p.z, yaw, 1, 'idle', 0); } else if (FICHAS[id].tipo === 'enemigo') foe(id, p.x, p.z, { rise: 0, yaw, st: 'rest' }); }
      draw3D({ view: 10.6, x: 0, z: 0, up: 3, noHero: FIGURAS }); ctx.clearRect(0, 0, W, H); for (const [id, r, u] of names) { const p = sitio(r, u), s = worldToHud(p.x, 0, p.z); letrero(FICHAS[id].nombre, s.x, s.y + 34, 15, 250, { c: tono(id) }); text(FICHAS[id].clase, s.x, s.y + 56, 16, LILA); } inclina();
    },
  },
  title: {
    update(dt) { fxs.time += dt; for (const f of foes) f.walk += dt * 1.5; if (pulsa('Enter', 'Space', 'NumpadEnter') || mouse.lhit) entraElegir(); },
    draw() {
      cursor('move'); colorea(ORO); fila(0); inclina(); ctx.clearRect(0, 0, W, H);
      pon(puntos('titulo', 760, H + 4, (p, cols, rows, u) => { const T = tinte(TINTA, 0.96); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (bayer(i, j) < 1.06 - Math.max(0, i * u - 420) / 330) p[j * cols + i] = T; }), 0, 0);
      rotulo('Caña', 60, 112, 84, { align: 'left', c2: ORO, edge: 2 }); rotulo('Maldita', 60, 226, 84, { align: 'left', c2: ORO, edge: 2 }); text('La Encomienda: baja y averigua qué le pasa al mundo.', 66, 300, 20, CREMA, 'left');
      NORMAS.forEach((c, i) => keyLine(c, 66, 362 + i * 42, 18)); boton([62, 604, 420, 62], 'Enter', 'Elegir quién baja', true);
    },
  },
  elegir: { // the four of the squad, and the file of whoever is called
    update(dt) {
      fxs.time += dt; el.t += dt; el.cam = Math.min(1, el.cam + dt / 0.7); el.foco = el.foco.map((v, i) => v + ((i === el.i) - v) * Math.min(1, dt * 11));
      if (pulsa('KeyD', 'ArrowRight')) llamar(el.i + 1); if (pulsa('KeyA', 'ArrowLeft')) llamar(el.i - 1); for (let i = 0; i < HEROES.length; i++) if (pulsa(`Digit${i + 1}`, `Numpad${i + 1}`)) llamar(i);
      const q = DIFICULTADES.indexOf(jornada); if (pulsa('KeyS', 'ArrowDown')) turno(q + 1); if (pulsa('KeyW', 'ArrowUp')) turno(q - 1);
      if (mouse.lhit) { if (encima(...BAJAR)) return baja(); const t = DIFICULTADES.findIndex((_, i) => encima(...TURNO(i))); if (t >= 0) return turno(t); const i = el.donde.findIndex(p => Math.abs(mouse.x - p.hx) < 62 && mouse.y > p.alto - 20 && mouse.y < p.pie + 60); if (i >= 0) llamar(i); }
      if (pulsa('Enter', 'Space', 'NumpadEnter')) return baja(); if (pressed('Escape')) { stageTitle(); scene = 'title'; }
    },
    draw() {
      cursor('move'); colorea(tono(elegida)); const k = suaviza(el.cam), q = el.donde; fila(k); inclina(); ctx.clearRect(0, 0, W, H); penumbra(el.i, k * Math.min(1, el.t / 0.15));
      ctx.save(); ctx.globalAlpha = k; q.forEach((s, i) => { const on = i === el.i, c = tono(HEROES[i]), y = s.pie + 34; const w = tecla(String(i + 1), s.hx - 13, y, 16, on ? c : MALVA); letrero(FICHAS[HEROES[i]].clase, s.hx + (w - 26) / 2, y + 28, on ? 15 : 12, 150, { c: on ? c : LILA }); });
      sombra(622, 8, 658, 166, 1, 50); rotulo('¿Quién baja esta noche?', 956, 38, 24, { c2: tono(elegida) });
      DIFICULTADES.forEach((d, i) => { const [x, y, w, h] = TURNO(i), on = d === jornada, c = on ? ORO : encima(x, y, w, h) ? CREMA : MALVA; plate(x, y, w, h, 0.95, c); if (on) g2(0.25, () => caja(x + 5, y + 5, w - 10, h - 10, ORO)); letrero(d.nombre, x + w / 2, y + h / 2 + 1, 11, w - 26, { c: on ? '#ffffff' : LILA, edge: 0 }); if (i === 1) text('la usual', x + w / 2, y + h + 9, 14, on ? ORO : LILA); });
      text(explica(jornada), 954, 138, ajustado(explica(jornada), 620, 17), CREMA); boton(BAJAR, 'Enter', `Baja ${FICHAS[elegida].apodo.length < 18 ? FICHAS[elegida].apodo : FICHAS[elegida].nombre}`, true); keyLine('[A] [D] quién baja      [W] [S] jornada', 954, 162, 15, 'center', LILA); ctx.restore();
      const dx = Math.max(0, 1 - el.t / 0.16); expediente(elegida, 20 - (1 - k) * 640 - dx * dx * 40, 18);
    },
  },
  cadena,
  play: {
    update(dt) {
      const h = horde; if (!h.did.oye) preparar(); if (pulsa('KeyP', 'Escape')) { scene = 'pause'; return; } el.sale = Math.max(0, el.sale - dt / 0.85); hudStep(dt); pistasStep(dt);
      if (!h.dying && !state.won) orders();
      me.px = me.x; me.pz = me.z; for (const f of foes) { f.px = f.x; f.pz = f.z; }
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
      cursor(me.aim ? 'aim' : me.hover ? 'hit' : 'move'); const k = suaviza(el.sale), b = LENTE.elegir; if (k > 0) { inclina(lerp(ELEV, b.e * RAD, k)); draw3D({ view: lerp(tune.view_height, b.view, k), right: b.right * k, up: lerp(-1.1, b.up, k) }); } else draw3D(); // the camera climbs back up as he goes in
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
    update(dt) { fxs.time += dt; if (pulsa('KeyP', 'Escape') || (mouse.lhit && encima(180, 604, 250, 54))) scene = 'play'; else if (pressed('KeyC') || (mouse.lhit && encima(446, 604, 290, 54))) { run++; entraElegir(); } },
    draw() {
      cursor('move'); const t = fxs.time; all.play.draw(); fxs.time = t; veil(0.66); const f = FICHAS[me.cls], c = tono(me.cls); colorea(c); plate(150, 48, 980, 636, 0.96); letrero('Pausa', 182, 92, 30, 300, { align: 'left', c2: c }); text(`${f.nombre} · ${f.clase}`, 1098, 92, 20, c, 'right');
      Object.keys(f.teclas).forEach((k, i) => { const y = 136 + i * 62, [n, s] = f.teclas[k]; caja(182, y, 50, 50, '#191245'); icono(me.cls, k, 183, y + 1, 48); const w = tecla(k === 'Space' ? 'Espacio' : k[3], 246, y + 25, 16); parrafo(n, 260 + w, y + 15, 380 - w, 18, { weight: 'bold' }); bloque(s, 260 + w, y + 37, 400 - w, 15, 1, { c: LILA }); });
      icono(me.cls, 'pasiva', 690, 136, 48); text(f.pasiva.nombre, 750, 150, 17, c, 'left', false); bloque(f.pasiva.texto, 750, 172, 340, 15, 3, { c: CREMA }); [['nivel', me.nivel || 1], ['almas', state.kills], ['racha', `×${state.best}`]].forEach(([k, v], i) => { const x = 690 + i * 138; caja(x, 240, 128, 70, '#191245'); letrero(String(v), x + 64, 268, 24, 116, { c2: c }); text(k, x + 64, 298, 15, LILA, 'center', false); });
      text('Lo que llevas', 690, 338, 17, LILA, 'left', false); if (objetos()) { ctx.save(); dibujarObjetos(690, 360, 408); ctx.restore(); } else text('Nada todavía. Las cartas salen al subir de nivel.', 690, 372, 16, CREMA, 'left', false, 'italic');
      boton([180, 604, 250, 54], 'P', 'Seguir', true); boton([446, 604, 290, 54], 'C', 'Que baje otro', false); keyLine(`[M] ${muted ? 'poner' : 'quitar'} el sonido`, 1098, 632, 17, 'right', LILA);
    },
  },
  bajada: { // down one level: the cane closes over him and opens somewhere else
    t: 0, hecho: false,
    update(dt) { fxs.time += dt; this.t += dt; if (this.t > 0.7 && !this.hecho) { this.hecho = true; const v = state.hp; bajarNivel(); this.sana = Math.round(state.hp - v); banner = null; } if (this.t > 3 || (this.hecho && this.t > 1 && pulsa('Enter', 'Space'))) { this.t = 0; this.hecho = false; horde.stop = 0; const L = NIVELES[nivelActual.n - 1]; say(L.nombre.toUpperCase(), L.frase, 3.2); scene = 'play'; } },
    draw() { all.play.draw(); const k = Math.min(1, this.t / 0.6, (3 - this.t) / 0.5); veil(Math.round(clamp(k, 0, 1) * 10) / 10); if (!this.hecho) return; const L = NIVELES[nivelActual.n - 1]; ctx.save(); ctx.globalAlpha = clamp(k, 0, 1); colorea(ORO); rotulo(`Nivel ${nivelActual.n}`, W / 2, 226, 24, { c: ORO }); rotulo(L.nombre, W / 2, 304, 64, { c2: tono(me.cls), edge: 2 }); text(L.frase, W / 2, 378, 22, CREMA); if (this.sana) text(`Bajando se te cierran heridas: +${this.sana} de vida`, W / 2, 424, 19, LILA); ctx.restore(); },
  },
  levantar: { // he owes a plate: the mill cannot have him yet
    update(dt) { fxs.time += dt; el.duda += dt; if (el.duda < 0.45) return; if (pulsa('Enter', 'Space', 'KeyR', 'NumpadEnter') || (mouse.lhit && encima(...LEVANTO))) { levantarse(); scene = 'play'; } else if (pulsa('Escape', 'KeyN') || (mouse.lhit && encima(...QUEDO))) finish('over'); },
    draw() {
      cursor('move'); colorea(ORO); ctx.clearRect(0, 0, W, H); draw3D(); veil(0.6); const x = 380, y = 150, d = tono(me.cls, 1), n = state.levantadas; papel(x, y, 520, 420, [430, 330]); for (let i = 0; i < 9; i++) caja(x + 30, y + 150 + i * 26, 460, 1, '#d9bd86'); caja(x + 74, y + 18, 2, 384, '#c98a8a');
      rotulo('Colmado Mechi · lo fiado', x + 90, y + 40, 14, { align: 'left', c: d, edge: 0 }); const [t1, t2] = voz('derrota')[0] || (typeof VOCES !== 'undefined' && VOCES.derrota && VOCES.derrota[me.cls]) || ['Tú no te me vas debiendo', 'Quien le debe un plato a la Sra. Mechi no puede entrar en la nómina.']; letrero(t1, x + 90, y + 78, 24, 400, { align: 'left', c: SEPIA, c2: d, edge: 0 }); bloque(t2, x + 90, y + 114, 396, 16, 2, { weight: 'italic' });
      for (let i = 0; i < jornada.revivir; i++) { const v = y + 178 + i * 40, ya = i < n; icono('heavy', 'KeyF', x + 32, v - 18, 34, ya || i === n ? 1 : 0.35); text(ya ? `Un plato. ${FICHAS[me.cls].nombre} se levantó.` : i === n ? 'Un plato más, y te levantas ahora' : 'Otro plato, por si acaso', x + 90, v, 17, i === n ? d : SEPIA, 'left', false, i === n ? 'bold' : 'normal'); if (ya) caja(x + 86, v, 380, 2, SEPIA); }
      text(`Vuelves aquí mismo, con el ${LEVANTA.vida * 100} % de la vida y ${String(LEVANTA.gracia).replace('.', ',')} s sin que te toquen.`, x + 262, y + 318, 15, '#6b4f3a', 'center', false, 'italic'); boton(LEVANTO, 'Enter', 'Levantarse', true); boton(QUEDO, 'Esc', 'Quedarse', false);
    },
  },
  over: { update: again, draw() { parte('Te suman a la plantilla', 'El turno empieza en cuanto se te enfríen los pies.', 'en plantilla', true); } },
  results: { update: again, draw() { parte(...voz('amanecer', 'Amaneció', 'El ingenio reclamará las horas perdidas.'), 'salida', false); } },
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
