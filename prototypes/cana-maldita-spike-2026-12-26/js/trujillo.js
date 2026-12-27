// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-27
// The first boss of the story: Trujillo, his Escolta that never breaks rank, and the Río Rojo. Alone: ?scene=play&jefe=trujillo
'use strict';

// He gives orders and others stand in front. While the rank holds, almost nothing gets to him; break it, or wait for
// the river to end and for him to expect his applause, and he is there for the taking.
let jefe = null; // { nombre, vida, max, fase, ... }: what the life bar reads
let empezarJefe, jefeStep, dibujarJefe;
{
const SUYAS = { entrada: ['¡Firmes!', '¡Que se lean los títulos!'], mitad: ['¡Escolta! ¡Cierren la fila!'], cae: ['Queda relevado'] }; // while js/dialogos.js is missing
function escena(en) { // the lines of this moment, one after another, on the usual sign. The rest of the scene waits its turn
  let d = null; try { d = typeof frase === 'function' ? frase('trujillo', en) : null; } catch (e) { d = null; } const l = d && d.dice ? d.dice.map(([q, t]) => [q, t]) : (SUYAS[en] || []).map(t => ['trujillo', t]); jefe.habla = l.map(([q, t]) => ({ q, t })); jefe.hablaT = 0; return l.length;
}
function hablaStep(dt) { const J = jefe; if (!J.habla || !J.habla.length || (J.hablaT -= dt) > 0) return; const { q, t } = J.habla.shift(), v = Math.max(clamp(t.length * 0.05, 1.5, 3.4), VOZ.dura(q, t) + 0.25), F = FICHAS[q]; J.hablaT = v; INTERFAZ.charla([[q, t]], null, { dura: v }); }
const duro = () => (me.cls === 'sword' ? tune.tr_grudge : 1); // he goes for Aguesto first, whoever you bring; if it is him, worse
const dice = (texto, tam = 28) => pop(jefe.f.x, 6, jefe.f.z, texto, '#ffb0a0', tam), local = (x, z) => { const s = Math.sin(jefe.yaw), c = Math.cos(jefe.yaw), dx = me.x - x, dz = me.z - z; return [dx * s + dz * c, dx * c - dz * s]; }; // the hero, as the rank sees him: ahead, and to one side
const formados = () => jefe.escolta.filter(f => !f.dead && f.mando), ventana = () => jefe.estado === 'aplauso' || jefe.estado === 'descubierto';

empezarJefe = function (id, { x, z } = {}) {
  if (id !== 'trujillo') return null; if (x === undefined) { const l = medida() - 4; x = clamp(me.x + AWAY.x * 10, -l, l); z = clamp(me.z + AWAY.z * 10, -l, l); }
  const max = Math.round(tune.tr_hp * D('vida') * duro()), f = foe('z', x, z, { talla: 'grande', esc: tune.tr_size, oficio: 'trujillo', hp: max, max, m: 30, cuad: 0, rise: 0, xp: tune.tr_xp, mando: manda, cd: 9 });
  jefe = { id, nombre: 'Trujillo, el Generalísimo', f, vida: max, max, fase: 1, estado: 'titulos', t: tune.tr_titles, yaw: Math.atan2(me.x - x, me.z - z), escolta: [], tanda: 0, rio: tune.tr_river_every * 0.6, fila: 2, sable: 1, golpe: null, cono: null, empieza: state.t, dano: 0 };
  escena('entrada'); formar(); sfx.corneta(); return jefe;
};
function formar() { // a fresh rank out of the ground, in step
  const J = jefe, n = Math.round(J.fase === 1 ? tune.tr_guard : tune.tr_guard2); J.escolta = []; J.tanda++; for (let i = 0; i < n; i++) { const f = foe('z', J.f.x, J.f.z, { oficio: 'escolta', hp: tune.tr_guard_hp * D('vida'), max: tune.tr_guard_hp * D('vida'), esc: 1.12, m: 12, cuad: 0, mando: enFila, sitio: i, de: n, xp: 2 }); const p = puestoFila(f); f.x = f.px = p.x; f.z = f.pz = p.z; f.yaw = J.yaw; J.escolta.push(f); }
}
function puestoFila(f) { const J = jefe, la = (f.sitio - (f.de - 1) / 2) * tune.tr_gap, s = Math.sin(J.yaw), c = Math.cos(J.yaw), fa = tune.tr_front + (J.golpe && J.golpe.tipo === 'bayoneta' && J.golpe.sale > 0 ? 1.4 : 0); return { x: J.f.x + s * fa + c * la, z: J.f.z + c * fa - s * la }; }
function enFila(f, dt) { // a soldier: his place, and nothing else
  const p = puestoFila(f), dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz), st = Math.min(d, tune.tr_guard_speed * dt); if (d > 0.02) { f.x += dx / d * st; f.z += dz / d * st; f.walk += st * 3; } f.yaw += angDiff(f.yaw, jefe.yaw) * Math.min(1, 10 * dt); f.kx *= 0.6; f.kz *= 0.6;
  const g = jefe.golpe; if (g && g.t > 0) { f.st = 'wind'; f.t = f.avisa = Math.max(0.01, g.aviso); f.t = g.t; } else if (f.st === 'wind') f.st = 'walk';
}
function cambia(estado, t) { const J = jefe; J.estado = estado; J.t = t; const f = J.f, avisa = estado === 'aviso' || estado === 'sable'; f.st = avisa ? 'wind' : estado === 'rio' || ventana() ? 'rest' : 'walk'; f.t = f.avisa = t; if (ventana()) { f.st = 'rest'; f.t = 99; } }
function manda(f, dt, dx, dz, d) { // what he does, seen from his own body
  const J = jefe; if (!J || J.f !== f) return; f.kx = f.kz = 0; J.t -= dt; const giro = (J.estado === 'manda' && !J.golpe) || J.estado === 'titulos' ? tune.tr_turn : 0; /* once the rank has its arms up, it does not turn */ J.yaw += clamp(angDiff(J.yaw, Math.atan2(dx, dz)), -giro * dt, giro * dt); f.yaw = J.yaw;
  if (J.estado === 'titulos') { if (J.t <= 0 || f.hp < f.max || J.escolta.some(e => e.hp < e.max)) { J.habla = null; banner = null; dice(me.cls === 'sword' ? '¡Rodríguez!' : '¡Firmes!', 34); sfx.redoble(); cambia('manda', 0); } return; } // the fight starts when somebody interrupts
  if (J.estado === 'aviso') { if (J.t <= 0) { J.cono.sale = 0; cambia('rio', tune.tr_river_time); sfx.rio(tune.tr_river_time); shake(0.5); } return; }
  if (J.estado === 'rio') { corre(dt); if (J.t > 0) return; J.cono = null; if (J.otra) { J.otra = false; J.yaw = Math.atan2(dx, dz); avisaRio(tune.tr_river_warn * 0.75); } else { cambia('aplauso', tune.tr_applause); dice('…', 40); } return; }
  if (J.estado === 'sable') { if (J.t > 0) return; const [al, la] = local(f.x, f.z), R = tune.tr_sabre_reach; sfx.tolete(true); shake(0.3); barridoJefe(R); if (aSector(me.x - f.x, me.z - f.z, J.yaw, tune.tr_sabre_arc * Math.PI / 180, R) < tune.hero_hit) hurt(tune.tr_sabre_damage * duro(), f.x, f.z, 14); J.sable = tune.tr_sabre_every; cambia('manda', 0); return; }
  if (ventana()) { if (J.t > 0) return; if (J.estado === 'descubierto' || !formados().length) { formar(); dice('¡Firmes!'); sfx.corneta(); } J.rio = tune.tr_river_every / duro() / (J.fase === 2 ? 1.25 : 1); cambia('manda', 0); return; }
  J.rio -= dt; J.sable -= dt; if (J.fase === 1 && f.hp < f.max / 2) { J.fase = 2; J.rio = 0.4; escena('mitad'); sfx.corneta(); shake(0.6); if (formados().length) for (const e of formados()) { e.hp = 0; kill(e, 0, 0, 'efecto', false); } formar(); }
  if (!formados().length) { cambia('descubierto', tune.tr_open); dice('¡Mi escolta!', 30); sfx.golpe(4, 4); shake(0.4); return; }
  if (J.golpe) return; // the rank is at it: he watches
  if (J.rio <= 0 && d < tune.tr_river_long * 0.92) { J.otra = J.fase === 2; avisaRio(tune.tr_river_warn); return; }
  if (d < tune.tr_sabre_reach && J.sable <= 0) { cambia('sable', tune.tr_sabre_warn); sfx.ronca(); return; }
  const v = d > 7.5 ? tune.tr_speed : d < 5 ? -tune.tr_speed * 0.7 : 0; if (v) { f.x += dx / d * v * dt; f.z += dz / d * v * dt; f.walk += Math.abs(v) * dt * 1.6; }
}
function avisaRio(t) { const J = jefe; J.cono = { x: J.f.x, z: J.f.z, yaw: J.yaw, medio: tune.tr_river_arc * Math.PI / 180, r: tune.tr_river_long, aviso: t, sale: -1, tick: 0 }; J.golpe = null; cambia('aviso', t); sfx.redoble(); if (!jefe.otra || jefe.fase === 1) escena('rio'); } // the whole cone is on the ground from the first instant, and it does not move again
function corre(dt) { // it carries him back. The way out is to the side
  const c = jefe.cono; c.sale += dt; const r = Math.min(1, c.sale / 0.4) * c.r, dx = me.x - c.x, dz = me.z - c.z, d = Math.hypot(dx, dz) || 0.01; shake(0.12); cutCane(c.x, c.z, r, c.yaw, Math.cos(c.medio)); c.tick -= dt;
  if (me.dash > 0 || me.caldera > 0 || aSector(dx, dz, c.yaw, c.medio, r) >= tune.hero_hit) return; me.x += dx / d * tune.tr_river_drag * dt; me.z += dz / d * tune.tr_river_drag * dt; solid(me, 0.4); if (c.tick <= 0) { c.tick = 0.4; hurt(tune.tr_river_damage * duro(), c.x, c.z, 0); }
}
function filaStep(dt) { // the rank, all as one: bayonets if he is close, a volley if they have learnt it
  const J = jefe, L = formados(), g = J.golpe; if (L.length && L.length <= Math.floor(J.escolta.length / 2)) { for (const f of L) { f.mando = null; f.m = 1; f.st = 'stun'; f.t = tune.tr_lost; f.hp = Math.min(f.hp, tune.zombie_hp); } J.golpe = null; dice('¡Vuelvan a la fila!', 28); return; } // half of them down and the rest are just dead men
  if (g) { g.t -= dt; if (g.t > 0) return; if (g.sale < 0) { g.sale = 0.16; g.dio = false; if (g.tipo === 'descarga') { const s = Math.sin(J.yaw), c = Math.cos(J.yaw); for (const f of L) { tirosEnemigos.push({ de: f.id, tipo: 'bala', x: f.x + s, z: f.z + c, px: f.x + s, pz: f.z + c, dx: s, dz: c, y: 1.7, t: 0, v: 34, r: 0.16, queda: tune.tr_volley_long, dano: tune.tr_volley_damage * duro() }); fogonazo(f.x + s * 1.3, f.z + c * 1.3, J.yaw, 1.5, 0.4, CLARO.red); } sfx.disparo(); shake(0.25); } else sfx.swing(true); }
    g.sale -= dt; if (g.tipo === 'bayoneta' && !g.dio) { const [al, la] = local(J.f.x, J.f.z); if (al > 0.5 && al < tune.tr_front + tune.tr_thrust + tune.hero_hit && L.some(f => Math.abs(la - (f.sitio - (f.de - 1) / 2) * tune.tr_gap) < tune.tr_gap / 2 + tune.hero_hit)) { g.dio = true; hurt(tune.tr_thrust_damage * duro(), J.f.x, J.f.z, 9); } }
    if (g.sale <= 0) { J.golpe = null; J.fila = tune.tr_rank_every / duro(); } return; }
  if (J.estado !== 'manda' || !L.length || L.some(f => f.rise > 0)) return; J.fila -= dt; if (J.fila > 0) return; const [al, la] = local(J.f.x, J.f.z), ancho = J.escolta.length * tune.tr_gap / 2 + 1; if (al < 0.5 || Math.abs(la) > ancho + 2) return;
  const cerca = al < tune.tr_front + tune.tr_thrust + 1.2; if (!cerca && J.fase === 1) return; const aviso = cerca ? tune.tr_thrust_warn : tune.tr_volley_warn; J.golpe = { tipo: cerca ? 'bayoneta' : 'descarga', t: aviso, aviso, sale: -1 }; sfx.cerrojo();
}
jefeStep = function (dt) {
  const J = jefe; if (!J) return; if (horde.dying && !J.gano) { J.gano = true; escena('gana'); } if (!foes.includes(J.f) && J.estado !== 'cae') { jefe = null; return; } J.vida = Math.max(0, J.f.hp); // a new run took him away
  if (J.f.dead && J.estado !== 'cae') { J.estado = 'cae'; J.t = 2.6; J.cono = J.golpe = null; J.dura = state.t - J.empieza; for (const f of J.escolta) if (!f.dead) { f.mando = null; kill(f, 0, 0, 'efecto', false); } tirosEnemigos.length = 0; horde.stop = 0.09; shake(1.2); sfx.boom(); sfx.corneta(true); burst(J.f.x, 2, J.f.z, 60, 9, TINT.gold, 0.14, 9, 1, 10); escena('cae'); J.t = Math.max(2.6, J.habla.reduce((n, l) => n + clamp(l.t.length * 0.05, 1.5, 3.4), 0.6)); events.push({ step: tickN, what: 'trujillo_cayo' }); return; } // the fact itself is written by js/viaje.js, which reads this event
  hablaStep(dt); if (J.estado === 'cae') { if ((J.t -= dt) <= 0) { jefe = null; if (params.get('jefe')) { state.won = true; horde.end = 0.001; me.order = null; } } return; }
  filaStep(dt); const f = J.f; f.recibe = ventana() ? tune.tr_open_takes : formados().length ? tune.tr_cover : 1; if (J.estado === 'titulos') f.recibe = 1; for (const e of J.escolta) e.recibe = J.estado === 'aplauso' ? 0.5 : 1; J.escolta = J.escolta.filter(e => foes.includes(e) || !e.dead);
};

// ---- On the ground, before it happens ---------------------------------------------------------------------------------
let tajo = null; function barridoJefe(r) { tajo = { x: jefe.f.x, z: jefe.f.z, yaw: jefe.yaw, r, t: tickN + 9 }; }
const AGUA = [0.62, 0.012, 0.05], ESPUMA = [1.4, 0.12, 0.16], SOMBRA = [0.16, 0.004, 0.03];
dibujarJefe = function (a) {
  const J = jefe, T = tintaMundo, R = CLARO.red, t = fxs.time; if (!J) return; const x = lerp(J.f.px, J.f.x, a), z = lerp(J.f.pz, J.f.z, a);
  const cono = (c, k) => { for (const capa of [0, 1]) { const g = capa ? 0 : BORDE, y = 0.08 + capa * 0.02; for (const l of [-1, 1]) { const w = c.yaw + l * c.medio, s = Math.sin(w), o = Math.cos(w); T.cinta(c.x + s, y, c.z + o, c.x + s * c.r, y, c.z + o * c.r, 0.16 + g * 2, 0.16 + g * 2, capa ? R : NEGRO); } T.banda(c.x, y, c.z, c.yaw - c.medio, c.yaw + c.medio, () => c.r + g, () => c.r - 0.16 - g, capa ? R : NEGRO); const p = c.r * k; if (p > 1) T.banda(c.x, y, c.z, c.yaw - c.medio, c.yaw + c.medio, () => p + g, () => p - 0.3 - g, capa ? R : NEGRO); } };
  if (J.cono && J.estado === 'aviso') { cono(J.cono, 1 - J.t / J.cono.aviso); for (let i = 1; i < 6; i++) { const r = J.cono.r * i / 6; T.banda(J.cono.x, 0.07, J.cono.z, J.cono.yaw - J.cono.medio, J.cono.yaw + J.cono.medio, () => r, () => r - 0.07, AGUA); } }
  if (J.cono && J.estado === 'rio') { const c = J.cono, r = Math.min(1, c.sale / 0.4) * c.r, r0 = J.t < 0.35 ? c.r * (1 - J.t / 0.35) * 0.9 : 0.8, h = c.medio; if (r > r0) { // water, and what the water carries. Nobody can touch it, it leaves nothing and it makes no sound of its own
    for (const capa of [0, 1]) T.banda(c.x, 0.12 + capa * 0.02, c.z, c.yaw - h, c.yaw + h, (s, i) => r - roto(i + Math.floor(t * 16)) * 0.5 + (capa ? 0 : BORDE), () => r0, capa ? AGUA : NEGRO);
    for (let i = 0; i < 9; i++) { const k = (t * 0.75 + roto(i * 3)) % 1, d = lerp(r0, r - 1.2, k), w = c.yaw + (roto(i * 7 + 1) - 0.5) * 2 * (h - 0.08), s = Math.sin(w), o = Math.cos(w); if (d > r0) { T.cinta(c.x + s * d, 0.17, c.z + o * d, c.x + s * (d + 1.1), 0.17, c.z + o * (d + 1.1), 0.34, 0.24, SOMBRA); T.banda(c.x + s * (d - 0.16), 0.17, c.z + o * (d - 0.16), 0, TAU, () => 0.17, () => 0, SOMBRA); } }
    for (let i = 0; i < 12; i++) { const k = (t * 1.5 + i / 12) % 1, d = lerp(r0, r, k), l = roto(i * 5) * h * 1.4 - h * 0.7; if (d > r0 + 0.3) T.banda(c.x, 0.19, c.z, c.yaw + l - 0.09, c.yaw + l + 0.09, () => d, () => d - 0.12, ESPUMA); } } }
  if (J.estado === 'sable') cono({ x, z, yaw: J.yaw, medio: tune.tr_sabre_arc * Math.PI / 180, r: tune.tr_sabre_reach }, 1 - J.t / tune.tr_sabre_warn);
  if (tajo && tickN < tajo.t) for (const capa of [0, 1]) tintaEncima.banda(tajo.x, 1.6, tajo.z, tajo.yaw - 1.2, tajo.yaw + 1.2, () => tajo.r - (capa ? BORDE : 0), s => tajo.r * (1 - 0.4 * s) + (capa ? BORDE : 0), capa ? R : NEGRO);
  const g = J.golpe; if (g && g.t > 0) { const s = Math.sin(J.yaw), c = Math.cos(J.yaw), k = 1 - g.t / g.aviso; for (const f of formados()) { const L = g.tipo === 'descarga' ? tune.tr_volley_long : tune.tr_thrust, w = g.tipo === 'descarga' ? 0.1 + 0.14 * k : tune.tr_gap * 0.86; for (const capa of [0, 1]) { const b = capa ? 0 : BORDE * 2; if (g.tipo === 'descarga') T.cinta(f.x + s, 0.1 + capa * 0.02, f.z + c, f.x + s * L, 0.1 + capa * 0.02, f.z + c * L, w + b, w + b, capa ? R : NEGRO); else for (const [e, q] of [[-w / 2, 0], [w / 2, 0]]) T.cinta(f.x + c * e, 0.1 + capa * 0.02, f.z - s * e, f.x + s * L * k + c * e * 0.4, 0.1 + capa * 0.02, f.z + c * L * k - s * e * 0.4, 0.2 + b, 0.08 + b, capa ? R : NEGRO); } } }
  if (ventana()) { const p = J.t / (J.estado === 'aplauso' ? tune.tr_applause : tune.tr_open), r = J.f.hr + 0.5; for (const capa of [0, 1]) T.banda(x, 0.12 + capa * 0.02, z, 0, TAU * p, () => r + 0.18 + (capa ? 0 : BORDE), () => r - (capa ? 0 : BORDE), capa ? TINT.gold : NEGRO); } // gold: now
};
Object.assign(sfx, {
  corneta(fin) { (fin ? [392, 330, 262, 196] : [392, 392, 523, 659]).forEach((f, i) => { tone(f, fin ? 0.4 : i === 3 ? 0.5 : 0.13, 'sawtooth', 0.11, f * (fin ? 0.97 : 1), i * (fin ? 0.26 : 0.15)); tone(f * 2, 0.12, 'square', 0.025, 0, i * (fin ? 0.26 : 0.15)); }); },
  redoble() { for (let i = 0; i < 16; i++) { hiss(0.04, 'bandpass', 1900, 1300, 0.14 + i * 0.016, 1, i * 0.06); if (i % 4 === 0) tone(150, 0.09, 'sine', 0.3, 80, i * 0.06); } },
  rio(d) { hiss(d, 'lowpass', 700, 300, 0.9, 0.7); hiss(d, 'bandpass', 420, 900, 0.4, 0.8); tone(48, d, 'sine', 0.5, 38); }, // water, and only water
});
// Alone, to try him: ?scene=play&jefe=trujillo
if (params.get('jefe')) { const base = empezarRondas; empezarRondas = function () { base(); jefe = null; ronda.cola = []; ronda.faltan = 0; ronda.quieta = true; horde.owed = 0; empezarJefe(params.get('jefe')); }; }
}
