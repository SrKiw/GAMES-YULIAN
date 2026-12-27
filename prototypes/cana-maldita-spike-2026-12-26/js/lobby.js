// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Dan ganas de bajar otra vez después de morir?
// Date: 2026-12-27
// The shop between runs: walk, talk, buy from the notebook, let somebody else go down, and the light that leads below.
'use strict';

let irLobby;
{
const lado = (r, u) => [CR.x * r + AWAY.x * u, CR.z * r + AWAY.z * u].map(v => Math.round(v * 100) / 100); // as the screen sees it: right, and up
const COLMADO = { id: 'colmado', zona: 0, nombre: 'El colmado', ancho: 42, alto: 42, entrada: lado(0, -1.8), puertas: [lado(0, -6.2)], oleadas: [],
  piezas: [...[[-13, 9, 6], [-4, 14, 5], [6, 14, 6], [15, 9, 5], [-16, -4, 6], [16, -7, 6], [-9, -13, 6], [9, -14, 6]].map(([r, u, R]) => ({ tipo: 'cana', x: lado(r, u)[0], z: lado(r, u)[1], r: R })), ...[[-9.4, 5.4], [5.2, 8.6]].map(([r, u]) => ({ tipo: 'palma', x: lado(r, u)[0], z: lado(r, u)[1] })), ...[[-3.7, 2.4], [4.4, -4.4]].map(([r, u]) => ({ tipo: 'fuego', x: lado(r, u)[0], z: lado(r, u)[1] }))] };
const FRENTE = Math.atan2(-AWAY.x, -AWAY.z), SITIOS = [lado(-6.4, 1.4), lado(-8.4, -0.6), lado(-5.6, -2.4)], en = ([x, z]) => ({ x, z });
let tienda_ = null, gente = [], voy = null, abierta = false, buscando = 0;
const casa = () => (tienda_ ||= (() => { const era = canes.map(c => !!c.casa), [x, z] = lado(-0.6, 3.7), g = colmado(x, z, FRENTE); solidos.pop(); canes.forEach((c, i) => { c.casa = era[i]; }); world.remove(g); decorado.add(g); return g; })()); // mundo.js builds it; here it only stands while he is in it
// Until Figuras has his body: a man sitting in a row of two, all in the blue of what is not there
const fantasma = new THREE.Group(); { const m = new THREE.Mesh(geo([P('box', [0.8, 0.12, 0.7], [0, 0.55, 0], '#4a3e80'), P('box', [0.8, 0.95, 0.14], [0, 1.05, -0.36], '#4a3e80'), P('box', [0.56, 0.72, 0.36], [0, 0.98, -0.08], '#7fc4ff'), P('box', [0.5, 0.2, 0.62], [0, 0.68, 0.22], '#6aaef0'), P('box', [0.46, 0.5, 0.18], [0, 0.4, 0.52], '#6aaef0'), P('ball', [0.4, 0.46, 0.4], [0, 1.56, -0.04], '#c4e8ff'), P('box', [0.44, 0.09, 0.44], [0, 1.72, -0.04], '#5a94dc'), P('cyl', [0.62, 0.06, 0.62], [0, 1.74, -0.02], '#5a94dc'), P('cyl', [0.42, 0.2, 0.42], [0, 1.84, -0.04], '#5a94dc'), P('box', [0.34, 0.07, 0.06], [0, 1.58, 0.16], '#ffffff'), P('box', [0.4, 0.05, 0.3], [0, 0.95, 0.36], '#fff3d9')]), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.NoBlending, opacity: -121 })); const a = m.geometry.attributes.color.array; for (let i = 0; i < a.length; i++) a[i] = Math.pow(a[i], 0.4545); fantasma.add(m); fantasma.visible = false; scene3.add(fantasma); }
function reunir() { // the other three wait by the fire, each in his place
  gente = [{ id: 'mechi', ...en(lado(2.5, 2.2)), yaw: FRENTE - 0.3 }, { id: 'balaguer', ...en(lado(6.6, -0.4)), yaw: FRENTE - 0.5 }, ...INTERFAZ.HEROES.filter(h => h !== elegida).map((id, i) => ({ id, heroe: true, ...en(SITIOS[i]), yaw: FRENTE + 0.35 }))]; for (const p of gente) SOLIDS.push({ x: p.x, z: p.z, r: 0.45 });
}
irLobby = function () {
  modo = 'historia'; viaje = null; calla(); voy = null; abierta = false; run = guardado.bajadas; reset(); limpiarCampo(); casa(); montarSala(COLMADO); fuselaje.position.set(...[lado(14, 5.2)].flatMap(([x, z]) => [x, 0, z])); fuselaje.rotation.y = FRENTE + 0.5; for (let i = -7; i < 6; i += 1.4) { const p = enElAvion(i, 0); SOLIDS.push({ x: p.x, z: p.z, r: 1.7 }); }
  const [x, z] = lado(-0.6, 3.7); SOLIDS.push({ x, z, r: 2.3 }); reunir(); ponerEn(...COLMADO.entrada); me.yaw = FRENTE; nivelActual = { n: 1, nombre: 'El colmado', rondas: 1 }; dif = { ...jornada }; scene = 'lobby'; banner = null; buscando = 0;
};
function habla(p) {
  voy = null; me.order = null; me.yaw = Math.atan2(p.x - me.x, p.z - me.z); if (!p.heroe) return void hablar(p.id, undefined, () => { abierta = p.id === 'mechi'; }, true);
  const { x, z, yaw } = me; elegida = guardado.ultimo = p.id; guardar(); reset(); SOLIDS.splice(-gente.length); reunir(); Object.assign(me, { yaw }); ponerEn(x, z); sfx.elige(INTERFAZ.HEROES.indexOf(p.id)); burst(x, 0.6, z, 26, 4, TINT.gold, 0.1, 6); // he steps forward, the other goes to the fire
}
const PANEL = [780, 96, 460, 396], FILA = i => [PANEL[0] + 24, PANEL[1] + 100 + i * 94, PANEL[2] - 48, 84];
function compra(i) { const l = LIBRETA[i]; if (comprar(l.id)) { sfx.fichas(); sfx.toma && sfx.toma(); state.hp = maxVida(); } else sfx.no(); }
scenes.lobby = {
  update(dt) {
    const m = me, puerta = en(COLMADO.puertas[0]); if ((buscando += dt) > 7) avisoGuardar = ''; if (hablan()) { for (const k of [...hit]) if (!['Enter', 'Space', 'Escape'].includes(k)) hit.delete(k); charlaStep(dt, true); mouse.rhit = false; }
    if (abierta) { for (let i = 0; i < 3; i++) if (pressed(`Digit${i + 1}`) || pressed(`Numpad${i + 1}`) || (mouse.lhit && INTERFAZ.sobre(...FILA(i)))) compra(i); if (pressed('Escape')) { abierta = false; hit.delete('Escape'); } if (INTERFAZ.sobre(...PANEL)) mouse.lhit = mouse.rhit = false; }
    placeCamera(m.x, m.z, tune.view_height); const cerca = gente.filter(p => Math.hypot(p.x - m.x, p.z - m.z) < 2.4).sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0]; this.cerca = cerca; this.sobre = gente.find(p => { const s = worldToHud(p.x, 0.9, p.z); return Math.abs(mouse.x - s.x) < 40 && Math.abs(mouse.y - s.y) < 62; });
    if (!hablan()) { if (pressed('Escape')) { salirHistoria(); scenes.title.entra(); scene = 'title'; return; } if (pressed('Space') && cerca) return habla(cerca); if ((mouse.lhit || mouse.rhit) && this.sobre) { voy = this.sobre; const d = Math.hypot(voy.x - m.x, voy.z - m.z) || 1; m.order = { type: 'move', x: voy.x - (voy.x - m.x) / d * 1.3, z: voy.z - (voy.z - m.z) / d * 1.3 }; mouse.rhit = mouse.lhit = mouse.right = false; abierta = false; } else if (mouse.rhit) { voy = null; }
      if (voy && Math.hypot(voy.x - m.x, voy.z - m.z) < 1.9) return habla(voy); }
    if (abierta && Math.hypot(gente[0].x - m.x, gente[0].z - m.z) > 4) abierta = false;
    for (const k of ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyD', 'KeyF', 'KeyA', 'Space']) hit.delete(k); mouse.shift = false; orders(); m.px = m.x; m.pz = m.z; m.grace = 1; state.t += dt; CONFIG.run_length.value = state.t + 400; heroStep(dt); magicStep(dt); foesStep(dt); fxStep(dt); gancho('paso', dt); if (m.anim.t < m.anim.dur) m.anim.t += dt;
    if (Math.hypot(m.x - puerta.x, m.z - puerta.z) < 1.4) { avisoGuardar = ''; sfx.baja(); empezarBajada(); }
  },
  draw() {
    const I = INTERFAZ, d = { ...en(COLMADO.puertas[0]), premio: 'bajar' }; I.cursor(this.sobre ? 'hit' : 'move'); casa().visible = fuselaje.visible = true; const suyo = typeof RIG !== 'undefined' && RIG.balaguer;
    for (const p of gente) if (p.id !== 'balaguer') drawFigure(p.id, p.x, p.z, p.yaw, 1, p.id === 'mechi' && abierta ? 'vender' : 'idle', (fxs.time * 0.5 + p.x) % 1 < 0 ? 0 : (fxs.time * 0.5 + p.x + 50) % 1); else if (suyo) drawFigure('balaguer', p.x, p.z, p.yaw, 1, 'idle', (fxs.time * 0.4) % 1); else { fantasma.visible = true; fantasma.position.set(p.x, 0.08 + Math.sin(fxs.time * 1.6) * 0.06, p.z); fantasma.rotation.y = p.yaw; }
    dibujarPuertas([d]); chispasDeFuego(obra.fuego); ctx.clearRect(0, 0, W, H); draw3D(); casa().visible = fuselaje.visible = fantasma.visible = false; arcoMesh.count = 0; rotularPuertas([d]);
    for (const p of gente) { const c = p.heroe ? I.tono(p.id) : colorDeQuien(p.id), on = p === this.cerca || p === this.sobre; if (on && !hablan()) { const q = letreroEn(p, p.id === 'balaguer' ? 4 : 4.7, p.heroe ? `Que baje ${FICHAS[p.id].nombre}` : FICHAS[p.id].nombre, c); if (p === this.cerca) { const k = I.tecla('Espacio', q.x - 34, q.y - 34, 0); } } else if (!p.heroe && !hablan()) { const q = worldToHud(p.x, p.id === 'mechi' ? 4.7 : 4, p.z); I.text(FICHAS[p.id].nombre, q.x, q.y, 1, { al: 'center', borde: true, c }); } }
    const c = I.tono(me.cls); I.corte(16, 12, 330, 84, { m: 9, k: 5 }); if (SUYO) I.contador(guardado.fichas, 34, 40); else I.rotulo(`${guardado.fichas} fichas`, 36, 38, 2, { c: PREMIO.fichas.color, borde: false }); I.text(guardado.bajadas ? `Bajadas: ${guardado.bajadas}` : 'Clic derecho para caminar', 36, 74, 1, { c: I.LILA }); I.rotulo(FICHAS[me.cls].nombre, W - 28, 38, 2, { c, al: 'right' });
    if (abierta && !hablan()) { const [x, y, w, h] = PANEL; I.corte(x, y, w, h, { m: 12, sombra: true }); I.rotulo('La libreta', x + 28, y + 36, 3, { borde: false }); const k = I.tecla('Esc', x + w - 74, y + 36, 0); I.text(`Tienes ${guardado.fichas} fichas`, x + 28, y + 76, 1, { c: PREMIO.fichas.color });
      LIBRETA.forEach((l, i) => { const f = FILA(i), p = precioDe(l), ya = p === undefined, puede = !ya && guardado.fichas >= p, on = I.sobre(...f), t = puede && on ? I.NEGRO : I.CREMA; I.caja(...f, puede ? (on ? I.CREMA : I.NOCHE) : '#150e30'); const n = I.tecla(String(i + 1), f[0] + 12, f[1] + 26, 1, puede ? (on ? I.NEGRO : I.CREMA) : I.LILA); if (puede && on) I.rotulo(String(i + 1), f[0] + 12 + (n - 2) / 2, f[1] + 26, 1, { c: I.CREMA, al: 'center', borde: false }); I.rotulo(DIALOGOS.mejoras[l.id].nombre, f[0] + 24 + n, f[1] + 26, 1, { c: t, borde: false }); I.rotulo(ya ? 'Pagado' : String(p), f[0] + f[2] - 14, f[1] + 26, 1, { c: puede && !on ? PREMIO.fichas.color : t, al: 'right', borde: false }); I.text(l.dice(), f[0] + 16, f[1] + 60, 1, { c: puede && on ? I.NEGRO : puede ? I.CREMA : I.LILA }); for (let j = 0; j < l.precio.length; j++) I.caja(f[0] + f[2] - 14 - (l.precio.length - j) * 16, f[1] + 56, 11, 8, j < mejora(l.id) ? PREMIO.fichas.color : '#4a3aa0'); }); }
    { const k = I.tecla('Esc', 28, H - 32, 0); I.text('Al título', 36 + k, H - 32, 0, { borde: true, c: I.LILA }); } dibujarCharla(500); if (avisoGuardar) { I.corte(W / 2 - 390, H - 66, 780, 48, { m: 3 }); I.text(avisoGuardar, W / 2, H - 42, 1, { al: 'center' }); }
  },
};
}

// ---- The way in: ?modo=historia. The first time they fall; after that, the shop ----------------------------------------------
/** The title calls this to start the story; ?modo=historia does it by itself. */
function empezarViaje() { modo = 'oleadas'; scenes.play.entra(); modo = 'historia'; cargar(); if (!params.get('clase')) elegida = guardado.ultimo; if (sabe('cayo')) irLobby(); else scenes.intro.entra(); }
function salirHistoria() { modo = 'oleadas'; viaje = null; calla(); if (decorado.visible) desmontarSala(); } // whoever calls it says which screen comes next
if (modo === 'historia') { empezarViaje(); if (params.get('manual') === '1') drawFrame(); }
