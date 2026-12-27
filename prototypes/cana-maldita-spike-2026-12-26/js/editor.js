// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Puede alguien que no programa hacer una sala y jugarla en cinco minutos?
// Date: 2026-12-27
// The level editor: a room is put together with the mouse over the game itself, tried at once and kept in this browser.
// It writes the same data as js/salas.js. Whatever comes from outside (saved or pasted) is rebuilt field by field, never trusted.
'use strict';

/** Opens the editor: the title's «Crear niveles», or ?editor=1. */
let entraEditor;
{
const I = INTERFAZ, LLAVE_SALAS = 'cana-maldita-salas', copia = v => JSON.parse(JSON.stringify(v)), r2 = v => Math.round(v * 100) / 100, medio = v => Math.round(v * 2) / 2;
const TIPOS = { cana: { nombre: 'Caña', r: [4, 1.5, 10] }, palma: { nombre: 'Palma' }, piedra: { nombre: 'Piedra', r: [1, 0.5, 4] }, cerca: { nombre: 'Cerca', r: [4, 1, 12] }, fuego: { nombre: 'Fuego' } }; // r: at birth, least, most
const MANOS = [...Object.keys(TIPOS).map(k => ({ id: k, nombre: TIPOS[k].nombre })), { id: 'entrada', nombre: 'Entrada' }, { id: 'puerta', nombre: 'Puerta' }, { id: 'salida', nombre: 'Enemigos' }]; // what can be put down, keys 1 to 8
const GENTE = { normal: ['Zombis', 'z', 'idle'], chico: ['Zombis chicos', 'z', 'idle chico'], grande: ['Zombis grandes', 'z', 'idle grande'], honda: ['Tirapiedras', 'honda', 'idle'], escupe: ['Escupidores', 'escupe', 'idle'], fusil: ['Fusileros', 'fusil', 'idle'], bachatero: ['Bachateros', 'bachatero', 'idle'], dembow: ['Dembowseros', 'dembow', 'idle'], ciguapa: ['Ciguapas', 'c', 'idle'], baca: ['Bacás', 'b', 'idle'] };
const VERDE = '#8dffa9';

// ---- A room out of anything: what is not understood is left behind and counted --------------------------------------------------
function sanea(v) {
  let fuera = 0; const num = (n, a, b, d) => (Number.isFinite(n) ? clamp(n, a, b) : d), par = p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]), punto = p => [r2(clamp(p[0], -40, 40)), r2(clamp(p[1], -40, 40))], lista = (l, vale, max) => { const a = Array.isArray(l) ? l : [], b = a.filter(vale).slice(0, max); fuera += a.length - b.length; return b; };
  if (!v || typeof v !== 'object' || Array.isArray(v) || (!v.piezas && !v.oleadas)) return null; const s = { id: '', zona: 1, nombre: (typeof v.nombre === 'string' && v.nombre.trim().slice(0, 32)) || 'Sala sin nombre', ancho: Math.round(num(v.ancho, 24, 60, 40)), alto: Math.round(num(v.alto, 24, 60, 40)) }, X = s.ancho / 2 - 4, Z = s.alto / 2 - 4;
  s.entrada = par(v.entrada) ? punto(v.entrada) : [0, Z]; s.puertas = lista(v.puertas, par, 2).map(punto); for (const p of [[-X, -Z], [X, -Z]]) if (s.puertas.length < 2 && !s.puertas.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 4)) s.puertas.push(p);
  s.piezas = lista(v.piezas, p => p && Object.hasOwn(TIPOS, p.tipo) && Number.isFinite(p.x) && Number.isFinite(p.z), 150).map(p => { const T = TIPOS[p.tipo], q = { tipo: p.tipo, x: r2(clamp(p.x, -40, 40)), z: r2(clamp(p.z, -40, 40)) }; if (T.r) q.r = r2(num(p.r, T.r[1], T.r[2], T.r[0])); if (Number.isFinite(p.giro)) q.giro = Math.round(p.giro % TAU * 1e4) / 1e4; return q; });
  s.oleadas = lista(v.oleadas, o => o && typeof o === 'object', 9).map(o => ({ gente: Object.fromEntries(Object.entries(o.gente || {}).filter(([k, n]) => { const va = Object.hasOwn(GENTE, k) && Number.isFinite(n) && n >= 1; if (!va) fuera++; return va; }).map(([k, n]) => [k, Math.min(60, Math.floor(n))])), en: lista(o.en, par, 8).map(punto) })); if (!s.oleadas.length) s.oleadas.push({ gente: { normal: 6 }, en: [[0, 0]] });
  return { s, fuera };
}
let mias = [], cabe = true; // cabe: the browser lets us keep them
try { const l = JSON.parse(localStorage.getItem(LLAVE_SALAS) || '[]'); if (Array.isArray(l)) for (const v of l.slice(0, 500)) { const q = sanea(v); if (q && typeof v.id === 'string' && /^mia-\d+$/.test(v.id) && !mias.some(m => m.id === v.id)) { q.s.id = v.id; mias.push(q.s); ponerSala(q.s); } } } catch { cabe = false; }
function escribe() { try { localStorage.setItem(LLAVE_SALAS, JSON.stringify(mias)); cabe = true; } catch { cabe = false; } }
function texto(v) { const { piezas, oleadas, ...o } = { ...v, id: v.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'sala' }; return `${JSON.stringify(o).slice(0, -1)},\n "piezas": ${JSON.stringify(piezas)},\n "oleadas": ${JSON.stringify(oleadas)}}`; } // ready to go into js/salas.js

// ---- The room on the table, and every change to it ----------------------------------------------------------------------------------
let s = null, mal = [], atras = [], delante = [], serie = '', sel = null, mano = '', ola = 0, panel = '', aviso = '', avisoT = 0, borra = '', hoja = 0, nuevo = true, probando = null;
const cam = { x: 0, z: 0, v: 50 }, dice = t => { aviso = t; avisoT = 5; }, esMia = () => mias.includes(s);
function abre(v) { s = v; mal = validarSala(s); atras = []; delante = []; serie = ''; sel = null; ola = 0; panel = ''; nuevo = true; Object.assign(cam, { x: 0, z: 0, v: clamp(Math.max(s.ancho, s.alto) * 1.22, 36, 70) }); }
function suma(v) { v.id = `mia-${mias.reduce((n, m) => Math.max(n, +m.id.slice(4)), 0) + 1}`; mias.push(v); ponerSala(v); escribe(); return v; }
function tras() { mal = validarSala(s); ponerSala(s); escribe(); nuevo = true; ola = clamp(ola, 0, s.oleadas.length - 1); if (sel && !lugar(sel)) sel = null; }
function cambia(f, de = '') { // de: changes of one same drag are undone together. A room of the game is never touched: the first change makes a copy
  if (!esMia()) { const v = sanea(copia(s)).s; v.nombre = `${v.nombre} (mía)`.slice(0, 32); s = suma(v); atras = []; dice('Es una sala del juego: estás cambiando una copia tuya.'); }
  if (!de || de !== serie) { atras.push(JSON.stringify(s)); if (atras.length > 200) atras.shift(); delante = []; } serie = de; f(s); tras();
}
function vuelve(de, a) { if (!de.length) return; a.push(JSON.stringify(s)); const v = JSON.parse(de.pop()); for (const k in s) delete s[k]; Object.assign(s, v); serie = ''; tras(); }
const lugar = q => (q.que === 'pieza' ? s.piezas[q.i] && [s.piezas[q.i].x, s.piezas[q.i].z] : q.que === 'entrada' ? s.entrada : q.que === 'puerta' ? s.puertas[q.i] : (s.oleadas[q.i] || { en: [] }).en[q.j]);
const pone = (q, x, z) => { if (q.que === 'pieza') Object.assign(s.piezas[q.i], { x, z }); else { const p = lugar(q); p[0] = x; p[1] = z; } }, igual = (a, b) => a && b && a.que === b.que && a.i === b.i && a.j === b.j;
const todo = () => [{ que: 'entrada' }, ...s.puertas.map((_, i) => ({ que: 'puerta', i })), ...s.oleadas.flatMap((o, i) => o.en.map((_, j) => ({ que: 'salida', i, j }))).sort((a, b) => (b.i === ola) - (a.i === ola)), ...s.piezas.map((_, i) => ({ que: 'pieza', i }))];
const nombre = q => (q.que === 'pieza' ? TIPOS[s.piezas[q.i].tipo].nombre : q.que === 'entrada' ? 'Entrada del héroe' : q.que === 'puerta' ? `Puerta ${q.i + 1}` : `Salida de la oleada ${q.i + 1}`), dentro = (x, z, m = 1) => [clamp(medio(x), m - s.ancho / 2, s.ancho / 2 - m), clamp(medio(z), m - s.alto / 2, s.alto / 2 - m)];
function coloca(x, z) { // the hand puts down what it holds
  const p = dentro(x, z); if (mano === 'entrada') { cambia(v => { v.entrada = p; }); sel = { que: 'entrada' }; } else if (mano === 'puerta') cambia(v => { let i = v.puertas.length; if (i > 1) i = Math.hypot(v.puertas[0][0] - p[0], v.puertas[0][1] - p[1]) < Math.hypot(v.puertas[1][0] - p[0], v.puertas[1][1] - p[1]) ? 0 : 1; v.puertas[i] = p; sel = { que: 'puerta', i }; }); // two doors, no more: the nearest one comes
  else if (mano === 'salida') { if (s.oleadas[ola].en.length >= 8) return dice('Con ocho salidas por oleada basta.'); cambia(v => { v.oleadas[ola].en.push(p); }); sel = { que: 'salida', i: ola, j: s.oleadas[ola].en.length - 1 }; } else { cambia(v => { v.piezas.push({ tipo: mano, x: p[0], z: p[1], ...(TIPOS[mano].r ? { r: TIPOS[mano].r[0] } : {}), ...(mano === 'cerca' ? { giro: 0 } : {}) }); }); sel = { que: 'pieza', i: s.piezas.length - 1 }; } sfx.elige && sfx.elige(0);
}
function quita() { const q = sel; if (!q) return; if (q.que === 'entrada' || q.que === 'puerta') return dice('La entrada y las dos puertas no se quitan: arrástralas.'); if (q.que === 'salida' && s.oleadas[q.i].en.length < 2) return dice('Cada oleada necesita al menos una salida.'); sel = null; cambia(v => { if (q.que === 'pieza') v.piezas.splice(q.i, 1); else v.oleadas[q.i].en.splice(q.j, 1); }); }
function gira(n) { if (sel && sel.que === 'pieza' && s.piezas[sel.i].tipo !== 'cana' && s.piezas[sel.i].tipo !== 'fuego') cambia(v => { const p = v.piezas[sel.i]; p.giro = Math.round(((p.giro || 0) + n * TAU / 24) % TAU * 1e4) / 1e4; }, `giro${sel.i}`); }
function crece(n) { const T = sel && sel.que === 'pieza' && TIPOS[s.piezas[sel.i].tipo].r; if (T) cambia(v => { const p = v.piezas[sel.i]; p.r = r2(clamp((p.r || T[0]) + n * (T[2] > 5 ? 0.5 : 0.1), T[1], T[2])); }, `talla${sel.i}`); }
function duplica() { if (sel && sel.que === 'pieza') { const p = s.piezas[sel.i], [x, z] = dentro(p.x + 2, p.z + 2); cambia(v => { v.piezas.push({ ...copia(p), x, z }); }); sel = { que: 'pieza', i: s.piezas.length - 1 }; } }
const mide = (k, n) => cambia(v => { v[k] = clamp(v[k] + n, 24, 60); const X = v.ancho / 2 - 1, Z = v.alto / 2 - 1, m = p => { p[0] = clamp(p[0], -X, X); p[1] = clamp(p[1], -Z, Z); }; m(v.entrada); v.puertas.forEach(m); v.oleadas.forEach(o => o.en.forEach(m)); for (const p of v.piezas) { p.x = clamp(p.x, -X, X); p.z = clamp(p.z, -Z, Z); } }, k); // nothing is left outside
const senala = t => { const n = t.match(/(pieza|puerta|oleada) (\d+)(?:, punto (\d+))?/); return n ? (n[1] === 'oleada' ? { que: 'salida', i: n[2] - 1, j: (n[3] || 1) - 1 } : { que: n[1], i: n[2] - 1 }) : /entrada/.test(t) ? { que: 'entrada' } : null; }; // which thing a complaint is about

// ---- Trying it: the real game, and nothing it gives or takes is kept -----------------------------------------------------------------
function probar() { if (mal.length) return dice('Arregla primero lo que está en rojo.'); probando = JSON.stringify(guardado); empezarBajada([{ sala: s.id, puertas: s.puertas.map((_, i) => ({ a: 'editor', premio: ['carta', 'fichas'][i] })) }]); }
function acaba() { guardado = JSON.parse(probando); probando = null; calla(); viaje = null; reset(); limpiarCampo(); banner = null; nuevo = true; scene = 'editor'; }
{ const g = guardar, c = cruza, l = irLobby, U = scenes.play.update, D = scenes.play.draw; guardar = () => { if (!probando) g(); }; cruza = p => (probando ? acaba() : c(p)); irLobby = () => (probando ? acaba() : l());
  scenes.play.update = dt => (probando && pressed('KeyT') ? acaba() : U.call(scenes.play, dt)); scenes.play.draw = () => { D.call(scenes.play); if (probando && scene === 'play') { const k = I.tecla('T', 28, 180, 1); I.text('Volver al editor', 36 + k, 180, 1, { borde: true }); } }; }

// ---- The mouse: base.js knows a click; here it also has to know that it is still held --------------------------------------------------
let agarra = null, abajo = false, rueda = 0, vueltas = 0; const antes = { x: 0, y: 0 };
addEventListener('mousedown', e => { if (e.button === 0) abajo = true; }); addEventListener('mouseup', e => { if (e.button === 0) abajo = false; }); addEventListener('blur', () => { abajo = false; });
addEventListener('wheel', e => { if (scene === 'editor') { rueda += Math.sign(e.deltaY); e.preventDefault(); } }, { passive: false });
const mango = () => { const p = sel && sel.que === 'pieza' && s.piezas[sel.i], T = p && TIPOS[p.tipo].r; if (!T) return []; const g = p.giro || 0, r = p.r || T[0]; return p.tipo === 'cerca' ? [1, -1].map(k => ({ k, x: p.x + Math.cos(g) * r * k, z: p.z - Math.sin(g) * r * k })) : [{ k: 0, x: p.x + CR.x * r, z: p.z + CR.z * r }]; }; // what to pull to make it bigger
const enHud = (x, z, h = 0) => worldToHud(x, h, z), lejos = (x, z) => { const q = enHud(x, z); return Math.hypot(q.x - mouse.x, q.y - mouse.y); };
let botones = [], zonasUI = []; // what draw() laid out last: update() answers with it
const mira = () => placeCamera(cam.x, cam.z, cam.v, 50 / H * cam.v, 0);

// ---- Writing: a real text box over the game, because a name and a paste need one ----------------------------------------------------------
let campo = null; // { el, listo }
function escribir(tag, [x, y, w, h], valor, listo, px = 20) {
  cierraCampo(); const el = document.createElement(tag); el.value = valor; el.spellcheck = false; el.setAttribute('aria-label', tag === 'input' ? 'Nombre de la sala' : 'Texto de la sala'); if (tag === 'input') el.maxLength = 32;
  Object.assign(el.style, { position: 'absolute', left: `${x / W * 100}%`, top: `${y / H * 100}%`, width: `${w / W * 100}%`, height: `${h / H * 100}%`, boxSizing: 'border-box', zIndex: 5, border: 0, borderRadius: 0, outline: `2px solid ${I.ORO}`, padding: '0.4em 0.6em', resize: 'none', background: I.NEGRO, color: I.CREMA, font: `${px * stage.clientWidth / W}px 'Asap Condensed', sans-serif`, userSelect: 'text' });
  for (const n of ['keydown', 'keyup', 'mousedown', 'wheel', 'contextmenu']) el.addEventListener(n, e => { e.stopPropagation(); if (n === 'keydown' && (e.key === 'Escape' || (tag === 'input' && e.key === 'Enter'))) { if (e.key === 'Enter') listo(el.value); cierraCampo(); panel = ''; } }); // the game does not hear what is typed
  if (tag === 'input') el.addEventListener('blur', () => { if (campo && campo.el === el) { listo(el.value); cierraCampo(); } }); stage.appendChild(el); campo = { el }; el.focus(); el.select();
}
function cierraCampo() { const c = campo; campo = null; if (c) c.el.remove(); }
const renombra = () => escribir('input', [NOMBRE[0], NOMBRE[1], NOMBRE[2], NOMBRE[3]], s.nombre, v => { v = v.trim(); if (v && v !== s.nombre) cambia(q => { q.nombre = v; }); });
function abreTexto() { panel = 'texto'; escribir('textarea', [210, 170, 760, 380], texto(s), () => {}, 16); }
async function copiar() { const el = campo && campo.el; if (!el) return; el.focus(); el.select(); let va = false; try { await navigator.clipboard.writeText(el.value); va = true; } catch { try { va = document.execCommand('copy'); } catch { /* the browser says no: he can still press the keys */ } } dice(va ? 'Copiado. Pégalo donde quieras guardarlo.' : 'Está todo seleccionado: pulsa Ctrl y C para copiarlo.'); }
function pegar() { // one room, or several between brackets
  let v; try { v = JSON.parse(campo.el.value.trim().replace(/;?\s*,?\s*$/, '')); } catch { return dice('A ese texto le falta un trozo: cópialo entero, de la primera { a la última }.'); }
  const l = (Array.isArray(v) ? v : [v]).slice(0, 40).map(sanea).filter(Boolean); if (!l.length) return dice('Ahí no hay ninguna sala.'); const f = l.reduce((n, q) => n + q.fuera, 0); cierraCampo(); let u; for (const q of l) u = suma(q.s); abre(u); dice(`${l.length > 1 ? `Entraron ${l.length} salas` : 'Entró la sala'}${f ? `; dejé fuera ${f} ${f > 1 ? 'cosas que no entendí' : 'cosa que no entendí'}` : ''}.`);
}
const NUEVA = () => suma({ id: '', zona: 1, nombre: 'Sala nueva', ancho: 40, alto: 40, entrada: [0, 16], puertas: [[-14, -14], [14, -14]], piezas: [{ tipo: 'fuego', x: 0, z: -5 }], oleadas: [{ gente: { normal: 6 }, en: [[0, -12]] }] });
function sal() { cierraCampo(); panel = ''; salirHistoria(); scenes.title.entra(); scene = 'title'; }
entraEditor = () => { modo = 'oleadas'; scenes.play.entra(); modo = 'historia'; cargar(); if (probando) acaba(); reset(); limpiarCampo(); viaje = null; banner = null; calla(); hudReset_(); abre(mias[mias.length - 1] || SALAS.find(v => v.zona === 1)); panel = mias.length ? '' : 'ayuda'; scene = 'editor'; };
const hudReset_ = () => I.hudReset();

// ---- The screen ------------------------------------------------------------------------------------------------------------------------
const NOMBRE = [250, 10, 330, 42], PIEZA_Y = 74;
function btn(r, t, f, { on = false, c = I.ORO, al = 'center', k = '', apaga = false, z = 1 } = {}) { // one button of the editor: black, gold when it is the one in hand, cream under the cursor
  const h = !apaga && I.sobre(...r) && (!campo || panel === 'texto'); I.corte(...r, { c: h ? I.CREMA : on ? c : '#1c1440', m: r[0] + r[1], k: 3 }); const tinta = h || on ? I.NEGRO : apaga ? '#6a5f9c' : I.CREMA; let x = r[0] + 12; if (k) { x += I.tecla(k, x - 4, r[1] + r[3] / 2, 0, tinta) + 4; if (tinta === I.NEGRO) I.rotulo(k, r[0] + 8 + (x - r[0] - 14) / 2, r[1] + r[3] / 2, 0, { c: h ? I.CREMA : c, al: 'center', borde: false }); }
  I.text(t, al === 'center' && !k ? r[0] + r[2] / 2 : x, r[1] + r[3] / 2, z, { c: tinta, al: k ? 'left' : al }); if (!apaga) botones.push({ r, f });
}
const mesa = (...r) => { I.corte(...r, { m: r[0] + 3, k: 4, sombra: true }); zonasUI.push(r); };
const linea = (pts, c, w, cierra = true) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); if (cierra) ctx.closePath(); ctx.stroke(); }, trazo = (pts, c, w, q) => { linea(pts, I.NEGRO, w + 4, q); linea(pts, c, w, q); };
const redondo = (x, z, r) => Array.from({ length: 28 }, (_, i) => enHud(x + Math.cos(i / 28 * TAU) * r, z + Math.sin(i / 28 * TAU) * r));
function marca(q, malas) { // each thing on the ground: its outline, gold if it is in hand and red if something is wrong with it
  const [x, z] = lugar(q), m = malas.some(v => igual(v, q)), on = igual(q, sel), h = igual(q, sobre_), c = m ? I.PELIGRO : on ? I.ORO : I.CREMA, p = q.que === 'pieza' && s.piezas[q.i], a = enHud(x, z);
  if (p) { if (p.tipo === 'cerca') { const g = p.giro || 0, r = p.r || 3; (on || h || m ? trazo : linea)([1, -1].map(k => enHud(p.x + Math.cos(g) * r * k, p.z - Math.sin(g) * r * k)), on || h || m ? c : I.LILA, on || h || m ? 4 : 1.5, false); } else if (on || h || m) trazo(redondo(x, z, p.tipo === 'cana' ? p.r : p.tipo === 'piedra' ? (p.r || 1) + 0.3 : 0.9), c, 3); else linea(redondo(x, z, p.tipo === 'cana' ? p.r : p.tipo === 'piedra' ? (p.r || 1) + 0.3 : 0.9), p.tipo === 'cana' ? '#4fe07a' : p.tipo === 'fuego' ? '#ff9a4d' : I.LILA, 1.5); }
  else if (q.que === 'entrada') trazo(redondo(x, z, 1.1), c, 3); else if (q.que === 'salida') { const suya = q.i === ola, r = suya ? 17 : 12; ctx.beginPath(); ctx.arc(a.x, a.y, r + 3, 0, TAU); ctx.fillStyle = on || h ? I.CREMA : I.NEGRO; ctx.fill(); ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, TAU); ctx.fillStyle = suya ? I.PELIGRO : '#7a1f38'; ctx.fill(); I.rotulo(String(q.i + 1), a.x, a.y, suya ? 1 : 0, { al: 'center', borde: false }); if (m) trazo(redondo(x, z, 2), I.PELIGRO, 3); }
  else if (on || h || m) trazo(redondo(x, z, 1.7), c, 3);
}
let sobre_ = null; // what is under the cursor
scenes.editor = {
  update(dt) {
    fxs.time += dt; avisoT -= dt; if (avisoT < 0) aviso = ''; mira(); const libre = !panel && !campo, clic = mouse.lhit, ui = botones.findLast(b => I.sobre(...b.r)), tapa = zonasUI.some(r => I.sobre(...r)); fxStep(dt);
    if (clic && ui) { mouse.lhit = false; if (panel === 'texto' && ui.r[1] > 60 && (ui.r[0] < 180 || ui.r[0] > 986)) return dice('Primero usa el texto o ciérralo.'); if (campo && campo.el.tagName === 'INPUT') campo.el.blur(); const era = borra; ui.f(); if (borra === era) borra = ''; return; }
    if (!libre) { sobre_ = null; if (pressed('Escape')) { panel = ''; cierraCampo(); } if (clic && !tapa && panel !== 'texto') panel = ''; rueda = 0; return; }
    if (rueda) { cam.v = clamp(cam.v * 1.12 ** rueda, 16, 76); rueda = 0; } for (const [k, a, b] of [['ArrowRight', 1, 0], ['ArrowLeft', -1, 0], ['ArrowUp', 0, 1], ['ArrowDown', 0, -1]]) if (down.has(k)) { cam.x += (CR.x * a + AWAY.x * b) * cam.v * 0.6 * dt; cam.z += (CR.z * a + AWAY.z * b) * cam.v * 0.6 * dt; }
    if (mouse.rhit) { mano = ''; vueltas = 0; } if (mouse.right && vueltas++) { const a = hudToWorld(antes.x, antes.y), b = hudToWorld(mouse.x, mouse.y); cam.x -= b.x - a.x; cam.z -= b.z - a.z; } antes.x = mouse.x; antes.y = mouse.y; cam.x = clamp(cam.x, -34, 34); cam.z = clamp(cam.z, -34, 34); mira();
    const w = hudToWorld(mouse.x, mouse.y); sobre_ = null; if (!tapa && !agarra) { let b = mano ? 13 : 26; for (const q of todo()) { const d = lejos(...lugar(q)) - (q.que === 'salida' && q.i !== ola ? -4 : 0); if (d < b) { b = d; sobre_ = q; } } }
    if (clic && !tapa) { const m = mango().find(q => lejos(q.x, q.z) < 15); if (m) agarra = { tira: m.k, id: tickN }; else if (sobre_) { sel = sobre_; if (sel.que === 'salida') ola = sel.i; const [x, z] = lugar(sel); agarra = { dx: x - w.x, dz: z - w.z, id: tickN }; } else if (mano) { coloca(w.x, w.z); agarra = { dx: 0, dz: 0, id: tickN }; } else sel = null; }
    if (agarra && !abajo && !clic) agarra = null; else if (agarra && sel) { const p = sel.que === 'pieza' && s.piezas[sel.i], de = `mano${agarra.id}`;
      if (agarra.tira === undefined) { const [x, z] = dentro(w.x + agarra.dx, w.z + agarra.dz, sel.que === 'pieza' ? 0 : 1), a = lugar(sel); if (a[0] !== x || a[1] !== z) cambia(() => pone(sel, x, z), de); }
      else { const T = TIPOS[p.tipo].r, dx = w.x - p.x, dz = w.z - p.z, r = clamp(p.tipo === 'piedra' ? Math.round(Math.hypot(dx, dz) * 10) / 10 : medio(Math.hypot(dx, dz)), T[1], T[2]), k = agarra.tira, g = k ? Math.round(Math.round(Math.atan2(-dz * k, dx * k) / (TAU / 24)) * TAU / 24 * 1e4) / 1e4 : p.giro; if (r !== p.r || g !== p.giro) cambia(() => { const q = s.piezas[sel.i]; q.r = r; if (k) q.giro = g; }, de); } }
    MANOS.forEach((m, i) => { if (pressed(`Digit${i + 1}`)) mano = mano === m.id ? '' : m.id; }); if (pressed('Escape')) { if (mano) mano = ''; else if (sel) sel = null; else return sal(); }
    if (pressed('KeyZ')) vuelve(atras, delante); if (pressed('KeyY')) vuelve(delante, atras); if (pressed('Delete') || pressed('Backspace')) quita(); if (pressed('KeyC')) duplica(); if (pressed('KeyQ')) gira(1); if (pressed('KeyE')) gira(-1); for (const [k, n] of [['Equal', 1], ['BracketRight', 1], ['NumpadAdd', 1], ['Minus', -1], ['Slash', -1], ['NumpadSubtract', -1]]) if (pressed(k)) crece(n); if (pressed('KeyP')) probar();
  },
  draw() {
    I.colorea(I.ORO); I.cursor(sobre_ || agarra ? 'hit' : 'move'); if (nuevo) { nuevo = false; montarSala(s); } botones = []; zonasUI = []; const malas = mal.map(senala).filter(Boolean), gente = s.oleadas[ola].gente, h = CONFIG.fx_fog, niebla = h && h.value, reloj = state.t; // no fog on the table, and the light of dawn
    [me.x, me.z] = [me.px, me.pz] = s.entrada; me.yaw = Math.atan2(-me.x, -me.z); me.mv = 0; for (const [x, z] of s.oleadas[ola].en) { let n = 0; for (const k in gente) for (let i = 0; i < gente[k] && n < 14; i++, n++) { const a = n * 2.4, r = n ? 0.9 + Math.sqrt(n) * 0.85 : 0; drawFigure(RIG[GENTE[k][1]] ? GENTE[k][1] : 'z', x + Math.cos(a) * r, z + Math.sin(a) * r, Math.atan2(me.x - x, me.z - z), 1, GENTE[k][2], (fxs.time * 0.5 + n * 0.3) % 1); } }
    const l = s.puertas.map(([x, z], i) => ({ x, z, premio: ['carta', 'fichas'][i] || 'cura' })); dibujarPuertas(l); chispasDeFuego(obra.fuego); if (h) h.value = 0; CONFIG.run_length.value = state.t + 12; draw3D({ view: cam.v, x: cam.x, z: cam.z, right: 50 / H * cam.v, up: 0 }); if (h) h.value = niebla; state.t = reloj; arcoMesh.count = 0; ctx.clearRect(0, 0, W, H);
    const X = s.ancho / 2, Z = s.alto / 2; trazo([[-X, -Z], [X, -Z], [X, Z], [-X, Z]].map(([x, z]) => enHud(x, z)), I.LILA, 2); for (const q of todo().reverse()) marca(q, malas);
    l.forEach((p, i) => { const q = enHud(p.x, p.z, 3.6); I.text(`Puerta ${i + 1}`, q.x, q.y, 0, { al: 'center', borde: true }); }); { const q = enHud(...s.entrada, 2.8); I.text('Entrada', q.x, q.y, 0, { al: 'center', borde: true }); }
    for (const m of mango()) { const q = enHud(m.x, m.z); I.caja(q.x - 9, q.y - 9, 18, 18, I.NEGRO); I.caja(q.x - 6, q.y - 6, 12, 12, I.ORO); }
    if (sobre_ && !agarra) I.text(nombre(sobre_), mouse.x + 20, mouse.y - 16, 1, { borde: true }); else if (mano && !zonasUI.some(r => I.sobre(...r)) && !agarra) { const w = hudToWorld(mouse.x, mouse.y), T = TIPOS[mano]; linea(redondo(...dentro(w.x, w.z), (T && T.r && T.r[0]) || 1), I.ORO, 2); }
    this.arriba(); this.izquierda(); this.derecha(); this.abajo(); if (panel === 'salas') this.salas(); if (panel === 'texto') this.texto(); if (panel === 'ayuda') this.ayuda();
  },
  arriba() {
    mesa(8, 4, 1264, 54); btn([18, 12, 96, 38], 'Salas', () => { panel = panel === 'salas' ? '' : 'salas'; cierraCampo(); }, { on: panel === 'salas' }); btn([122, 12, 116, 38], 'Sala nueva', () => { cierraCampo(); abre(NUEVA()); });
    if (!campo || panel) { const on = I.sobre(...NOMBRE); I.rotulo(s.nombre, NOMBRE[0] + 10, 31, 2, { borde: false, w: NOMBRE[2] - 20, c: on ? I.ORO : I.CREMA }); if (on) I.caja(NOMBRE[0] + 10, 48, NOMBRE[2] - 20, 2, I.ORO); botones.push({ r: NOMBRE, f: renombra }); }
    btn([590, 12, 124, 38], 'Deshacer', () => vuelve(atras, delante), { k: 'Z', apaga: !atras.length }); btn([722, 12, 116, 38], 'Rehacer', () => vuelve(delante, atras), { k: 'Y', apaga: !delante.length }); btn([846, 12, 76, 38], 'Texto', () => (panel === 'texto' ? (panel = '', cierraCampo()) : abreTexto()), { on: panel === 'texto' }); btn([930, 12, 76, 38], 'Ayuda', () => { cierraCampo(); panel = panel === 'ayuda' ? '' : 'ayuda'; }, { on: panel === 'ayuda' });
    btn([1014, 12, 138, 38], 'Probar', () => { cierraCampo(); panel = ''; probar(); }, { k: 'P', on: !mal.length, c: VERDE, apaga: !!mal.length }); btn([1160, 12, 102, 38], 'Salir', sal);
  },
  izquierda() { mesa(8, PIEZA_Y, 158, 382); I.rotulo('Poner', 24, PIEZA_Y + 20, 1, { borde: false }); MANOS.forEach((m, i) => btn([18, PIEZA_Y + 38 + i * 42, 138, 36], m.nombre, () => { mano = mano === m.id ? '' : m.id; }, { k: String(i + 1), on: mano === m.id })); },
  derecha() {
    const x = 1000, w = 272, q = sel; let y = PIEZA_Y; mesa(x, y, w, 142); const p = q && q.que === 'pieza' && s.piezas[q.i], T = p && TIPOS[p.tipo].r;
    const paso = (yy, t, n, menos, mas) => { I.text(t, x + 16, yy, 1); btn([x + 142, yy - 15, 34, 30], '−', menos); I.rotulo(String(n), x + 200, yy, 1, { al: 'center', borde: false }); btn([x + 224, yy - 15, 34, 30], '+', mas); };
    if (q) { I.rotulo(nombre(q), x + 16, y + 20, 1, { borde: false, c: I.ORO, w: w - 32 }); if (T) paso(y + 54, 'Tamaño', p.r, () => crece(-1), () => crece(1)); if (p && p.tipo !== 'cana' && p.tipo !== 'fuego') paso(y + 86, 'Giro', `${(Math.round((p.giro || 0) / TAU * 360) % 360 + 360) % 360}°`, () => gira(-1), () => gira(1)); if (p) { btn([x + 14, y + 104, 118, 32], 'Duplicar', duplica, { k: 'C' }); } if (p || q.que === 'salida') btn([x + 140, y + 104, 118, 32], 'Quitar', quita, { k: 'Supr' }); else I.parrafo(q.que === 'puerta' ? 'Arrástrala. Hay dos y no se pisan.' : 'Arrástrala: por aquí llega el héroe.', x + 16, y + 56, w - 32, 1, { c: I.LILA }); }
    else { I.rotulo('La sala', x + 16, y + 20, 1, { borde: false }); paso(y + 54, 'Ancho', s.ancho, () => mide('ancho', -2), () => mide('ancho', 2)); paso(y + 90, 'Alto', s.alto, () => mide('alto', -2), () => mide('alto', 2)); I.text('Pulsa algo para cambiarlo', x + 16, y + 122, 0, { c: I.LILA }); }
    y = 226; const O = s.oleadas, o = O[ola]; mesa(x, y, w, 424); I.rotulo('Oleadas', x + 16, y + 20, 1, { borde: false }); O.forEach((_, i) => btn([x + 14 + (i % 9) * 27, y + 38, 25, 30], String(i + 1), () => { ola = i; sel = null; }, { on: i === ola, c: I.PELIGRO })); if (O.length < 9) btn([x + 14 + O.length * 27, y + 38, 25, 30], '+', () => { cambia(v => { v.oleadas.push({ gente: { normal: 6 }, en: copia(v.oleadas[v.oleadas.length - 1].en) }); }); ola = s.oleadas.length - 1; sel = null; });
    if (O.length > 1) btn([x + 152, y + 5, 106, 28], `Quitar la ${ola + 1}`, () => { sel = null; cambia(v => { v.oleadas.splice(ola, 1); }); });
    Object.entries(GENTE).forEach(([k, [n]], i) => { const yy = y + 90 + i * 31, c = o.gente[k] || 0; I.text(n, x + 16, yy, 1, { c: c ? I.CREMA : I.LILA }); const da = d => cambia(v => { const g = v.oleadas[ola].gente, t = clamp((g[k] || 0) + d, 0, 60); if (t) g[k] = t; else delete g[k]; }, `gente${ola}${k}`); btn([x + 142, yy - 14, 34, 28], '−', () => da(-1), { apaga: !c }); I.rotulo(String(c), x + 200, yy, 1, { al: 'center', borde: false, c: c ? I.CREMA : '#6a5f9c' }); btn([x + 224, yy - 14, 34, 28], '+', () => da(1)); });
    I.text(o.en.length > 1 ? `Salen todos en cada una de sus ${o.en.length} salidas` : 'Salen por el círculo rojo', x + 16, y + 406, 0, { c: I.LILA });
  },
  abajo() {
    mesa(8, 660, 1264, 54); if (aviso) return void I.text(aviso, 26, 687, 1, { c: I.ORO }); if (!mal.length) { let x = 26 + I.text('Lista para jugar.', 26, 687, 1, { c: VERDE }) + 10; I.text(!esMia() ? 'Es del juego: si la cambias, se hace una copia tuya.' : cabe ? 'Guardada en este navegador. Ya entra en el sorteo de tus bajadas.' : 'Este navegador no deja guardar: copia su texto antes de cerrar.', x, 687, 1, { c: cabe ? I.LILA : I.PELIGRO }); return; }
    let x = 26 + I.text(mal.length > 1 ? `Hay ${mal.length} cosas por arreglar:` : 'Falta arreglar una cosa:', 26, 687, 1, { c: I.PELIGRO }) + 12; for (const t of mal) { const f = t[0].toUpperCase() + t.slice(1), a = I.ancho(f, 1) + 24; if (x + a > 1262) { I.text('…', x, 687, 1); break; } btn([x, 670, a, 34], f, () => { const q = senala(t); if (q && lugar(q)) { sel = q; if (q.que === 'salida') ola = q.i; } }); x += a + 8; }
  },
  salas() {
    mesa(180, 74, 806, 572); I.rotulo('Tus salas', 204, 104, 2, { borde: false }); I.rotulo('Del juego', 640, 104, 2, { borde: false }); const hojas = Math.ceil(mias.length / 12) || 1, v = [...mias].reverse().slice(hoja % hojas * 12, hoja % hojas * 12 + 12), fila = (q, x, i, w) => { const m = validarSala(q).length; btn([x, 128 + i * 38, w, 34], q.nombre, () => abre(q), { al: 'left', on: q === s }); if (m) I.text('por arreglar', x + w - 10, 145 + i * 38, 0, { al: 'right', c: I.PELIGRO }); };
    if (!v.length) I.parrafo('Todavía no tienes ninguna. Pulsa «Sala nueva», o abre una del juego y cámbiala: se hace una copia.', 204, 146, 380, 1, { c: I.LILA }); v.forEach((q, i) => { fila(q, 200, i, 310); btn([518, 128 + i * 38, 90, 34], borra === q.id ? '¿Seguro?' : 'Borrar', () => { if (borra !== q.id) { borra = q.id; return; } mias = mias.filter(m => m !== q); ponerSala(q, true); escribe(); if (q === s) { abre(mias[mias.length - 1] || SALAS.find(m => m.zona === 1)); panel = 'salas'; } }, { on: borra === q.id, c: I.PELIGRO }); });
    if (hojas > 1) btn([200, 590, 310, 34], `Ver más: hoja ${hoja % hojas + 1} de ${hojas}`, () => { hoja++; }); SALAS.filter(q => !mias.includes(q)).slice(0, 13).forEach((q, i) => fila(q, 636, i, 330));
  },
  texto() { mesa(180, 74, 806, 572); I.rotulo('El texto de la sala', 210, 104, 2, { borde: false }); I.text('Cópialo para guardarlo o mandarlo. O pega aquí el de otra sala y pulsa «Usar este texto».', 210, 140, 1, { c: I.LILA }); btn([210, 570, 180, 42], 'Copiar', copiar, { on: true }); btn([402, 570, 220, 42], 'Usar este texto', pegar); btn([850, 570, 120, 42], 'Cerrar', () => { panel = ''; cierraCampo(); }); },
  ayuda() {
    mesa(180, 74, 806, 572); I.rotulo('Haz una sala', 210, 110, 3, { borde: false }); let y = 160; for (const t of ['1. Elige a la izquierda qué poner y pulsa en el suelo.', '2. Arrastra las cosas para moverlas. Tira del cuadro dorado para agrandarlas; en la cerca, también la gira.', '3. A la derecha, di quién viene en cada oleada. Los círculos rojos son por donde salen.', '4. Abajo dice si falta algo. Cuando esté lista, pulsa [P] y juégala. Con [T] vuelves aquí.', 'Se guarda sola en este navegador, y entra en el sorteo de tus bajadas del modo historia.']) y = I.parrafo(t, 210, y, 740, 1) + 12;
    y += 6; for (const [k, t] of [['Rueda', 'acercar y alejar'], ['Clic derecho', 'arrastrar la vista; también las flechas'], ['Q', 'y [E]: girar'], ['+', 'y [-]: agrandar y achicar'], ['Z', 'deshacer'], ['Esc', 'soltar lo que tienes; otra vez, salir']]) { const a = I.tecla(k, 210, y, 0); I.parrafo(t, 214 + a, y, 500, 1, { c: I.LILA }); y += 30; } btn([850, 590, 120, 42], 'Empezar', () => { panel = ''; }, { on: true });
  },
};

// ---- The door from the title -------------------------------------------------------------------------------------------------------------
{ const U = scenes.title.update, D = scenes.title.draw, R = [44, 672, 190, 34]; scenes.title.update = dt => { if (pressed('KeyN') || (mouse.lhit && I.sobre(...R))) { hit.clear(); mouse.lhit = false; return entraEditor(); } U.call(scenes.title, dt); };
  scenes.title.draw = () => { D.call(scenes.title); const on = I.sobre(...R), k = I.tecla('N', 52, 690, 0, on ? I.ORO : I.CREMA); I.text('Crear niveles', 60 + k, 690, 1, { c: on ? I.ORO : I.CREMA }); }; }
}
if (params.get('editor') === '1') { entraEditor(); if (params.get('manual') === '1') drawFrame(); }
