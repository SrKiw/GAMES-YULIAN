// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The night: three levels of four rounds, who comes in each, how hard it is, and getting up again.
'use strict';

// ---- Tables: touch these ------------------------------------------------------------------------------
// How long a shift: every number multiplies, except revivir (times he can get up).
const DIFICULTADES = [
  { id: 'media', nombre: 'Media jornada', gente: 0.75, vida: 0.8, dano: 0.6, vel: 0.92, xp: 0.9, revivir: 3 },
  { id: 'completa', nombre: 'Jornada completa', gente: 1, vida: 1, dano: 1, vel: 1, xp: 1, revivir: 2 },
  { id: 'extra', nombre: 'Horas extra', gente: 1.25, vida: 1.25, dano: 1.3, vel: 1.06, xp: 1.2, revivir: 1 },
  { id: 'sin', nombre: 'Sin campana', gente: 1.5, vida: 1.5, dano: 1.6, vel: 1.12, xp: 1.45, revivir: 0 },
];
// One row a round, twelve in all. grupos: how many come; juntos: how many at a time, each from its own side; cada: seconds between arrivals,
// half of it for whoever clears them quickly; the rest multiplies the shift's own. The second half climbs hard: by then he carries ten cards.
const CURVA = [
  { grupos: 10, juntos: 2, cada: 12, gente: 0.85, vida: 1, dano: 1, vel: 1.02 },
  { grupos: 12, juntos: 2, cada: 11, gente: 0.95, vida: 1.1, dano: 1.1, vel: 1.05 },
  { grupos: 13, juntos: 2, cada: 10.5, gente: 1, vida: 1.25, dano: 1.2, vel: 1.06 },
  { grupos: 13, juntos: 2, cada: 10, gente: 1.05, vida: 1.4, dano: 1.25, vel: 1.07 },
  { grupos: 14, juntos: 2, cada: 10, gente: 1.1, vida: 1.45, dano: 1.2, vel: 1.08 },
  { grupos: 14, juntos: 2, cada: 9.5, gente: 1.15, vida: 1.65, dano: 1.22, vel: 1.09 },
  { grupos: 15, juntos: 3, cada: 13.5, gente: 1.15, vida: 1.9, dano: 1.27, vel: 1.1 },
  { grupos: 15, juntos: 3, cada: 13.5, gente: 1.2, vida: 2.2, dano: 1.32, vel: 1.1 },
  { grupos: 15, juntos: 3, cada: 13.5, gente: 1.2, vida: 2.55, dano: 1.4, vel: 1.1 },
  { grupos: 16, juntos: 3, cada: 13.5, gente: 1.2, vida: 3.1, dano: 1.5, vel: 1.11 },
  { grupos: 16, juntos: 3, cada: 13, gente: 1.25, vida: 3.5, dano: 1.55, vel: 1.12 },
  { grupos: 17, juntos: 3, cada: 13, gente: 1.3, vida: 4, dano: 1.6, vel: 1.12 },
];
// The levels. gente: who walks in one group, a list of four being one for each round; ciguapas and bacas, for the whole round.
const NIVELES = [
  { nombre: 'El cañaveral', limite: 24, x: 0, z: 2.5, frase: 'Los que cortaban siguen cortando. Devuélvelos a la tierra.', gente: { normal: 8, chico: [2, 3, 3, 4], grande: [0, 0, 1, 1], honda: [0, 1, 1, 1] }, ciguapas: [0, 1, 1, 1], bacas: [0, 0, 0, 1] },
  { nombre: 'El batey', limite: 28, x: 14, z: 0, frase: 'Aquí dormían. Ahora nadie duerme, y han aprendido a tirar piedras.', gente: { normal: 7, chico: 4, grande: [1, 1, 1, 2], honda: [1, 1, 2, 2], escupe: [0, 1, 1, 1] }, ciguapas: [1, 2, 2, 2], bacas: [0, 0, 1, 1] },
  { nombre: 'Las raíces', limite: 34, x: 0, z: 14, frase: 'Lo que manda está debajo. Hasta aquí llegaban los informes.', gente: { normal: 7, chico: 4, grande: 2, honda: 1, escupe: [1, 1, 2, 2], fusil: [0, 1, 1, 1] }, ciguapas: [2, 2, 3, 3], bacas: [1, 1, 1, 2] },
];
const RESPIRO = 6, CURA_BAJADA = 0.35, TOPE_VIVOS = 190, AVISO_LIMITE = 4; // s between rounds; life won back on the way down; most bodies at once; units from the edge where the warning starts
const LEVANTA = { vida: 0.6, gracia: 2.5, radio: 7, empuje: 26, dano: 30 }; // getting up again

// ---- What the other pieces read -------------------------------------------------------------------------
let jornada = DIFICULTADES.find(d => d.id === params.get('dif')) || DIFICULTADES[1]; // the shift picked on the select screen
let dif = { ...jornada }, nivelActual = { n: 1, nombre: NIVELES[0].nombre, rondas: 4 }, ronda = { n: 1, de: 4, faltan: 0, pausa: 0 };
const voz = (k, ...si) => { const v = typeof VOCES !== 'undefined' && VOCES[k]; return Array.isArray(v) && v.length ? v : si; }; // the story's words, or ours while they are missing
let empezarRondas, rondaStep, bajarNivel, levantarse, puedeLevantarse, explica, medida;
{ // from here on, a scope of its own: only those names are shared with the other files
{ const base = nuevosMods; nuevosMods = () => { const m = base(); m.xp *= jornada.xp; return m; }; } // a longer shift pays better

const deRonda = v => (Array.isArray(v) ? v[ronda.n - 1] : v) || 0, vuelta = () => (nivelActual.n - 1) * 4 + ronda.n - 1; // 0 to 11
medida = () => (typeof limite === 'number' ? limite : 34);
explica = function (d) { // the truth about a shift, read from its own numbers
  const p = v => Math.round(Math.abs(v - 1) * 100) + ' %', mas = v => (v > 1 ? 'más' : 'menos'), veces = ['No puedes levantarte', 'Te levantas una vez', 'Te levantas dos veces', 'Te levantas tres veces'][d.revivir];
  return d.gente === 1 ? `Como está pensado. ${veces} si caes.` : `Vienen un ${p(d.gente)} ${mas(d.gente)} y pegan un ${p(d.dano)} ${mas(d.dano)}. ${veces}. Un ${p(d.xp)} ${mas(d.xp)} de experiencia.`;
};
empezarRondas = function () { // at the start of every run
  const n = clamp(Number(params.get('nivel')) || 1, 1, 3), r = clamp(Number(params.get('ronda')) || 1, 1, 4);
  Object.assign(state, { jornada: jornada.id, vidas: jornada.revivir, levantadas: 0 }); entraNivel(n, r);
};
function entraNivel(n, r = 1) {
  const L = NIVELES[n - 1]; nivelActual = { n, nombre: L.nombre, rondas: 4 }; ronda = { n: r, de: 4, faltan: 0, pausa: 0 }; if (typeof ponerLimite === 'function') ponerLimite(L.limite); abreRonda();
}
function abreRonda() { // everybody this round brings is written down at once, so what is left can be counted
  const L = NIVELES[nivelActual.n - 1], c = CURVA[vuelta()], cola = []; dif = { ...jornada, vida: jornada.vida * c.vida, dano: jornada.dano * c.dano, vel: jornada.vel * c.vel };
  for (let i = 0; i < c.grupos; i++) { const gente = {}; for (const k in L.gente) { const v = deRonda(L.gente[k]) * c.gente * jornada.gente, bajo = Math.floor(v); gente[k] = bajo + (rng() < v - bajo ? 1 : 0); } cola.push({ gente }); }
  const mete = (k, n) => { for (let i = 0; i < n; i++) cola[Math.min(cola.length - 1, Math.floor((i + 0.6) / n * cola.length))][k] = (cola[Math.min(cola.length - 1, Math.floor((i + 0.6) / n * cola.length))][k] || 0) + 1; };
  mete('c', deRonda(L.ciguapas)); mete('b', deRonda(L.bacas)); Object.assign(ronda, { cola, espera: 1.2, frente: rng() * TAU, cuad: Math.floor(rng() * 3), extra: 0, t: 0, kills: state.kills, limpia: false }); cuenta();
  state.nivel = nivelActual.n; state.ronda = ronda.n; if (horde.owed > 0) horde.owed = 0; sfx.bell(); events.push({ step: tickN, what: `ronda ${nivelActual.n}.${ronda.n}` });
  if (ronda.n === 4) say('ÚLTIMA RONDA', nivelActual.n === 3 ? 'Vienen dos bacás. Que choquen con una palma.' : 'Viene un bacá. Que choque con una palma.', 3.6); else if (ronda.n === 1) say(L.nombre.toUpperCase(), L.frase, 3.8); else { const c = voz('campana', ['Suena la campana', 'Turno nuevo. Vienen todos juntos.']), v = c[(horde.turno = (horde.turno ?? -1) + 1) % c.length]; say(v[0].toUpperCase(), v[1], 2.8); }
}
const sumaGente = q => Object.values(q.gente).reduce((n, v) => n + v, 0) + (q.c || 0) + (q.b || 0);
function cuenta() { ronda.faltan = foes.reduce((n, f) => n + (f.dead ? 0 : 1), 0) + ronda.cola.reduce((n, q) => n + sumaGente(q), 0); }
function puerta(a) { // where a group comes in: out of the picture and inside the level
  const lim = medida() - 1.6, hh = tune.view_height / 2, hw = hh * W / H; let mejor = null, bd = -1;
  for (let i = 0; i < 14; i++, a += 0.45) { const c = Math.cos(a) * (hw + 2.5), s = Math.sin(a) * (hh / Math.sin(ELEV) + 2.5), x = me.x + CR.x * c + AWAY.x * s, z = me.z + CR.z * c + AWAY.z * s; if (Math.abs(x) < lim && Math.abs(z) < lim) return { x, z };
    const p = { x: clamp(x, -lim, lim), z: clamp(z, -lim, lim) }, d = Math.hypot(p.x - me.x, p.z - me.z); if (d > bd) { bd = d; mejor = p; } } return mejor;
}
const HECHURA = { normal: {}, chico: { sp: 1.45 }, grande: { sp: 0.72 }, honda: {}, escupe: {}, fusil: {} };
function nace(k, p, o = {}) { const f = foe(k, p.x + (rng() - 0.5) * 3, p.z + (rng() - 0.5) * 3, o); if (typeof llamarGrupo !== 'function') f.hp = f.max *= dif.vida; return f; } // with the fight's own groups, the fight applies dif
const anuncia = (k, a, b) => { const v = voz(k, a, b); say(v[0].toUpperCase(), v[1], 4.5); };
function llama(q, giro = 0) { // giro: how far round from the last one it comes
  ronda.cuad = (ronda.cuad + 1 + Math.floor(rng() * 2)) % 3; ronda.frente += giro || 0.9 + rng() * 2.2; const p = puerta(ronda.frente), g = { x: p.x, z: p.z, cuad: ronda.cuad, gente: q.gente };
  if (typeof llamarGrupo === 'function') llamarGrupo(g); else for (const k in q.gente) for (let i = 0; i < q.gente[k]; i++) { const f = nace('z', p, { cuad: g.cuad, ...HECHURA[k] }); if (k === 'grande') f.hp = f.max *= 3; if (k === 'chico') f.hp = f.max *= 0.6; }
  if (typeof llamarGrupo === 'function' && typeof VOCES !== 'undefined' && VOCES.oficios) for (const k in VOCES.oficios) if (q.gente[k] && !horde.seen[k]) { horde.seen[k] = 1; const v = VOCES.oficios[k]; say(v[0].toUpperCase(), v[1], 4.5); break; } // who shoots from afar is presented once
  for (let i = 0; i < (q.c || 0); i++) { nace('c', puerta(rng() * TAU), { cd: 2.6, rise: 0.4 }); if (!horde.seen.c) { horde.seen.c = 1; anuncia('ciguapa', 'La ciguapa', 'Tiene los pies al revés: va hacia donde apuntan los talones.'); } }
  for (let i = 0; i < (q.b || 0); i++) { nace('b', p); sfx.growl(); if (!horde.seen.b || ronda.n === 4) { horde.seen.b = 1; anuncia('baca', 'El bacá', 'Embiste en línea recta y aplasta a quien pille. Que choque con una palma.'); } }
}

// ---- The step: called instead of the old horde --------------------------------------------------------------
rondaStep = function (dt) {
  const R = ronda; if (horde.owed < -999 || R.quieta) return; // a check that wants an empty field, or a staged picture
  const u = vuelta() / 12, T = CONFIG.run_length; // the sky and the pace of the dead read how much of the night is gone: here a night is twelve rounds, not a clock
  T.value = vuelta() === 11 && !R.cola.length ? state.t + lerp(2, 26, clamp(R.faltan / 40, 0, 1)) : Math.max(state.t + 26, state.t / Math.max(0.02, u));
  if (R.limpia) { R.pausa -= dt; if (R.pausa > 0) return; R.pausa = 0; if (R.n < 4) { R.n++; abreRonda(); } else { scene = 'bajada'; } return; }
  R.t += dt; R.espera -= dt; const vivos = foes.reduce((n, f) => n + (f.dead ? 0 : 1), 0);
  if (horde.owed >= 12) { horde.owed -= 12; if (R.extra < 3 && R.cola.length) { R.extra++; R.cola.push({ gente: { normal: 10, chico: 2 } }); } } // a pact that brings more of them
  const c = CURVA[vuelta()]; if (R.cola.length && vivos < TOPE_VIVOS && (R.espera <= 0 || (vivos < 12 && R.espera < c.cada / 2))) { for (let i = 0; i < c.juntos && R.cola.length; i++) llama(R.cola.shift(), i ? TAU / c.juntos : 0); R.espera = c.cada; } // whoever is quick does not wait
  cuenta(); if (R.faltan || R.cola.length || horde.dying) return;
  R.limpia = true; R.dura = R.t; R.almas = state.kills - R.kills; events.push({ step: tickN, what: 'limpia' }); shake(0.3); burst(me.x, 0.6, me.z, 30, 5, TINT.gold, 0.1, 7, 0.9, 8);
  if (nivelActual.n === 3 && R.n === 4) { state.won = true; horde.end = 0.001; me.order = null; sfx.rooster(); events.push({ step: tickN, what: 'dawn' }); { const v = voz('victoria', 'Cantó el gallo', 'Los muertos fichan la salida.'); say(v[0].toUpperCase(), v[1], 6); } return; }
  R.pausa = R.n === 4 ? 3.5 : RESPIRO; sfx.limpia();
};
bajarNivel = function () { // half way through the curtain
  const n = nivelActual.n + 1, L = NIVELES[n - 1]; foes = []; tiros = []; if (typeof tirosEnemigos !== 'undefined') tirosEnemigos.length = 0; if (typeof grupos !== 'undefined') grupos.length = 0; campos = []; if (typeof charcos !== 'undefined') charcos.length = 0; growCane();
  Object.assign(me, { x: L.x, z: L.z, px: L.x, pz: L.z, kx: 0, kz: 0, order: null, dash: 0, wind: 0 }); state.hp = Math.min(maxVida(), state.hp + maxVida() * CURA_BAJADA); entraNivel(n); solid(me, 0.4); me.px = me.x; me.pz = me.z;
};

// ---- Getting up again: whoever owes la señora Mechi a plate cannot join the mill's payroll ------------------
puedeLevantarse = () => state.vidas > 0 && !state.won;
levantarse = function () {
  state.vidas--; state.levantadas++; state.hp = Math.round(maxVida() * LEVANTA.vida); Object.assign(horde, { dying: 0, stop: 0 }); Object.assign(me, { down: 0, kx: 0, kz: 0, grace: LEVANTA.gracia, hurt: 0, buf: null, order: null, wind: 0, dash: 0 }); fxs.pain = 0;
  events.push({ step: tickN, what: 'levanta' }); sfx.levanta(); shake(0.9); blastLight(me.x, me.z, 30); burst(me.x, 0.6, me.z, 50, 9, TINT.gold, 0.13, 8, 0.9, 10);
  arc({ x: me.x, z: me.z, y: 0.3, yaw: 0, r: LEVANTA.radio, deg: 180, inner: 0.8, tint: TINT.gold, life: 0.35, grow: 0.6, soft: 0.9 });
  for (const f of foes) { const dx = f.x - me.x, dz = f.z - me.z, d = Math.hypot(dx, dz) || 0.01; if (alive(f) && d < LEVANTA.radio) strike(f, LEVANTA.dano, dx / d * LEVANTA.empuje, dz / d * LEVANTA.empuje, { tipo: 'efecto', peso: 3 }); }
  if (typeof tirosEnemigos !== 'undefined') tirosEnemigos.length = 0; { const l = voz('revivir', ['Anotado en la libreta', 'La Sra. Mechi te fía un plato más.']), v = l[state.vidas ? Math.min(state.levantadas - 1, Math.max(0, l.length - 2)) : l.length - 1]; say(v[0].toUpperCase(), v[1], 3); } // the last one has its own words
};
Object.assign(sfx, {
  limpia() { [262, 330, 392, 523].forEach((f, i) => tone(f, 0.35, 'triangle', 0.22, f, i * 0.09)); tone(98, 0.6, 'sine', 0.5, 60); },
  levanta() { [147, 220, 294, 440].forEach((f, i) => tone(f, 0.4, 'triangle', 0.25, f * 1.05, i * 0.06)); hiss(0.5, 'lowpass', 2400, 150, 0.7); tone(60, 0.6, 'sine', 0.9, 30); },
});
}
