// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// What a run adds to the hero: experience, levels, three cards each level, and the Guali, who does favours.
'use strict';

// What the other files call. The rest lives in a block of its own: every file here shares one scope.
let empezarMejoras, xpSiguiente, dibujarNivel, dibujarObjetos, ESCENA_CARTAS, mj = {}; // mj: what this file remembers of a run
const MEJORAS = {}; // what a check can reach: the table, the sets, take one, deal a hand

// ---- me.mods and the hooks: see CONTRATO.md ---------------------------------------------------
// The first two rows multiply (1 is no change), the others add.
function nuevosMods() {
  return { vida: 1, vel: 1, dano: 1, melee: 1, tiro: 1, cadencia: 1, enfria: 1, area: 1, alcance: 1, empuje: 1, cura: 1, xp: 1, marca: 1, presion: 1,
    robo: 0, armadura: 0, critico: 0, proyectiles: 0, perfora: 0, regen: 0, cargador: 0, jumo: 0, novena: 0 };
}
const GANCHOS = { golpe: [], muerte: [], herida: [], dash: [], habilidad: [], paso: [], mortal: [] };
function gancho(nombre, dato) { let r; for (const f of GANCHOS[nombre]) r = f(dato) || r; return r; }

{
// ---- Numbers of the run. Each object carries its own in its row of the table. ----------------
const JORNAL = { z: 1, c: 8, b: 25, espera: 0.25, tira: 60, caben: 150 }; // what a body pays; its flame hangs a moment, then flies to him
const SUBIR = { base: 45, recta: 20, curva: 0.8, vida: 6, radio: 5.5, empuje: 17, luz: 0.22, gracia: 0.6 }; // about one card a round: slow at first, so each choice is felt
const MANO = { entra: 0.35, sale: 0.22, // s; the cards never hold the hand back longer
  peso: { comun: 56, rara: 26, reliquia: 7, clase: 13, pacto: 5 }, pactoDesde: 4, reliquias: [5, 9, 13], // these levels always bring a relic
  seca: 8, suerte: 6, secas: 2, afin: 1.6 }; // each hand with nothing rare makes the next one richer; after two, a rare one is certain
const GUALI = { niveles: [3, 7, 11] }; // on these he comes instead of the cards
const VEL_TOPE = 1.7; // speed never multiplies past this: beyond it the hero outruns the picture

empezarMejoras = () => {
  for (const k in GANCHOS) GANCHOS[k].length = 0;
  me.mods = nuevosMods(); me.nivel = 1; me.xp = 0; me.objetos = [];
  mj = { elecciones: [], abre: 0, mano: [], caras: [], llamas: [], cola: [], barra: 0, brilla: 0, pulso: 0, cuenta: {}, oyen: {}, defs: [], vivos: false, secas: 0, fiado: false, gastado: {},
    giro: 0, charcos: [], fuegos: [], haces: [], rayos: [], chancla: null, chanclaT: 1, golpes: 0, almas: 0, rezos: 0, carga: 0, apuntados: 0, furia: 0, furiaT: 14, veloz: 0, presion: 0, gratis: false };
  for (const k in GANCHOS) GANCHOS[k].push(d => avisar(k, d));
  GANCHOS.muerte.push(sueltaJornal); GANCHOS.paso.push(pasoMejoras);
  for (const k in COSAS) COSAS[k].vacia().lista();
};
xpSiguiente = () => { const n = me.nivel - 1; return Math.round((SUBIR.base + SUBIR.recta * n + SUBIR.curva * n * n) * (mj.fiado ? 1 + POR_ID.vale.v : 1)); };

// ---- Sounds ------------------------------------------------------------------------------------
Object.assign(sfx, {
  jornal() { if (every('jornal', 3)) tone(1320 + vr() * 240, 0.05, 'sine', 0.07, 1760); },
  nivel() { [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.5 - i * 0.04, 'triangle', 0.2, f * 1.01, i * 0.055)); hiss(0.5, 'highpass', 2400, 7000, 0.16); tone(98, 0.5, 'sine', 0.5, 49); },
  reparte() { [0, 0.05, 0.1].forEach(w => hiss(0.07, 'bandpass', 2600, 900, 0.32, 1.4, w)); },
  asoma() { if (every('asoma', 3)) tone(620, 0.04, 'triangle', 0.08, 760); },
  toma() { tone(523, 0.12, 'triangle', 0.22, 784); tone(1046, 0.3, 'sine', 0.14, 1568, 0.07); hiss(0.1, 'bandpass', 1800, 700, 0.3); },
  pacto() { tone(110, 0.9, 'sawtooth', 0.2, 55); tone(116, 0.9, 'square', 0.08, 52); hiss(0.6, 'lowpass', 700, 120, 0.4); },
  psst() { hiss(0.08, 'highpass', 5200, 7600, 0.3); hiss(0.2, 'highpass', 6400, 3800, 0.3, 0.8, 0.13); tone(73, 1.2, 'sine', 0.3, 69, 0.1); },
  chispazo() { if (every('corriente', 5)) { tone(1800, 0.1, 'sawtooth', 0.12, 240); hiss(0.1, 'highpass', 3000, 7000, 0.25); } },
  tambor() { tone(92, 0.4, 'sine', 0.8, 46); hiss(0.08, 'lowpass', 900, 200, 0.4); },
  luz() { if (every('luz', 6)) [660, 990, 1320].forEach((f, i) => tone(f, 0.35, 'sine', 0.09, f * 1.02, i * 0.03)); },
});

// ---- What an object can do to the horde -------------------------------------------------------
const ORO = '#ffc21a', LIMA = '#c6ff1a', CREMA = '#fff3d6', TINTA = '#140c3a', ANIL = '#1d1358', CIFRA = '#ffe14d';
const SALINO = [1.1, 2.6, 3.4], CHISPA = [3.2, 3.0, 1.2], ACIDO = [1.7, 3.2, 0.2]; // own tints for the sparks: salt, current, the Guali's lime
let dentro = 0; // above 0 while a blow of ours lands: the hooks go deaf, so no object feeds itself
function efecto(f, dano, kx = 0, kz = 0) { dentro++; const n = strike(f, dano * me.mods.dano, kx, kz, { tipo: 'efecto', quiet: true }); dentro--; return n || 0; }
function aLos(x, z, r, fn) { for (const f of foes) { if (!alive(f) || f.hid) continue; const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz) || 0.01; if (d - f.r < r) fn(f, dx / d, dz / d, d); } }
function estallido(x, z, r, dano, empuje, tinte = TINT.gold, color = ORO) { // a ring of force: harm and a shove
  let n = 0; r *= me.mods.area; arc({ x, z, y: 0.35, yaw: 0, r: r * 0.7, deg: 180, inner: 0.8, tint: tinte, life: 0.26, grow: 0.5, soft: 0.9 });
  aLos(x, z, r, (f, ux, uz) => { n += dano ? efecto(f, dano, ux * empuje, uz * empuje) : 0; }); if (n) pop(x, 2.3, z, n, color, 24); return n;
}
const despues = (t, fn) => { if (mj.cola.length < 90) mj.cola.push({ t, fn }); };
const lento = (f, k, seg) => { f.frenoK = Math.max(f.frenoT > 0 ? f.frenoK : 0, k * (f.k === 'b' ? 0.5 : 1)); f.frenoT = Math.max(f.frenoT || 0, seg); }; // the fight walks them by these two
const prender = (f, dps, seg) => { f.ardeD = Math.max(f.ardeT > 0 ? f.ardeD : 0, dps); f.ardeT = Math.max(f.ardeT || 0, seg); };
const curar = n => { state.hp = Math.min(maxVida(), state.hp + n); };
const fuertes = (n, r = 11) => foes.filter(f => alive(f) && !f.hid && !f.espanto && near(f) < r).sort((a, b) => b.hp - a.hp || near(a) - near(b)).slice(0, n);
function luzCae(f, dano, r = 0) { // a column of light on one of them
  mj.haces.push({ x: f.x, z: f.z, t: 0.34 }); blastLight(f.x, f.z, 14); burst(f.x, 0.3, f.z, 10, 4, TINT.gold, 0.1, 6); sfx.luz();
  if (r) estallido(f.x, f.z, r, dano * 0.6, 7); const n = efecto(f, dano); if (n) pop(f.x, 2.6, f.z, n, CIFRA, 24);
}
function corriente(f, dano, saltos, r = 5) { // current: from body to body, the nearest first
  let de = f, n = 0; const ya = new Set([f]);
  for (let i = 0; i < saltos; i++) { let a = null, bd = r; for (const o of foes) { if (ya.has(o) || !alive(o) || o.hid) continue; const d = Math.hypot(o.x - de.x, o.z - de.z); if (d < bd) { bd = d; a = o; } }
    if (!a) break; ya.add(a); mj.rayos.push({ x: de.x, z: de.z, X: a.x, Z: a.z, t: 0.16 }); n += efecto(a, dano); de = a; }
  if (n) { sfx.chispazo(); pop(de.x, 2.1, de.z, n, '#9fe8ff', 21); } return n;
}

// ---- The table ---------------------------------------------------------------------------------
// One row, one object. What it may carry:
//   suma / por     what it adds to me.mods per copy / what it multiplies it by per copy
//   mods, vivo     the same by hand: `mods` once when taken, `vivo` every step, for what comes and goes
//   oye            the hooks it listens to: (what the hook brings, the row itself, how many copies)
//   toma           what happens the moment it is taken
//   si             it is only offered while this holds            cls / no   only this class / never this class
//   dice, precio   what the card says, and what a pact or a favour costs        mide   the stat it shows as before and after
const pct = v => Math.round(v * 100) + '\u00a0%', dec = v => String(Math.abs(v - Math.round(v)) < 0.05 ? Math.round(v) : v.toFixed(1)).replace('.', ',');
const tengo = id => { const t = me.objetos.find(o => o.id === id); return t ? t.n : 0; };
const HABIL = new Set(['Q', 'W', 'E', 'R']);
const OBJETOS = [
  // Plain numbers: they come again and again
  { id: 'casabe', nombre: 'El casabe', r: 'comun', tags: 'fuego', max: 5, suma: { vida: 0.14 }, dice: o => `${pct(o.suma.vida)} más de vida máxima, y te la llena al momento.`, mide: 'vida', chiste: 'Dura más que quien lo hizo.' },
  { id: 'colador', nombre: 'El colador', r: 'comun', tags: 'rezo', max: 5, por: { enfria: 0.91 }, dice: o => `Todas tus habilidades vuelven un ${pct(1 - o.por.enfria)} antes.`, mide: 'enfria', chiste: 'Coló café en nueve velorios. Hoy no da abasto.' },
  { id: 'bacalao', nombre: 'El bacalao', r: 'comun', tags: 'sal', max: 4, v: 12, w: 30, mods: (m, n, o) => { m.vida += o.v * n / N('hp'); }, toma: o => curar(o.w), dice: o => `${o.v} más de vida máxima y ${o.w} de cura ahora mismo.`, mide: 'vida', chiste: 'Tieso como una tabla. Rinde como tres.' },
  { id: 'pesa', nombre: 'La pesa amañada', r: 'comun', tags: 'hierro', max: 5, suma: { dano: 0.1 }, dice: o => `Todo lo que haces pega un ${pct(o.suma.dano)} más.`, mide: 'dano', chiste: 'Cien libras de caña marcaban ochenta.' },
  { id: 'lima', nombre: 'La lima', r: 'comun', tags: 'hierro', max: 5, suma: { melee: 0.18 }, dice: o => `Tus golpes de cerca pegan un ${pct(o.suma.melee)} más.`, mide: 'melee', chiste: 'Más dientes que el capataz. Y mejor empleados.' },
  { id: 'montante', nombre: 'El montante', r: 'comun', tags: 'fuego', max: 5, suma: { tiro: 0.18 }, dice: o => `Tus tiros pegan un ${pct(o.suma.tiro)} más.`, mide: 'tiro', chiste: 'Sobró de las patronales. El santo no lo ha reclamado.' },
  { id: 'guira', nombre: 'La güira', r: 'comun', tags: 'ron', max: 5, suma: { cadencia: 0.1 }, dice: o => `Pegas y disparas un ${pct(o.suma.cadencia)} más rápido.`, mide: 'cadencia', chiste: 'El que lleva el compás manda. Por una vez.' },
  { id: 'tenis', nombre: 'Los tenis de salir', r: 'comun', tags: '', max: 4, suma: { vel: 0.06 }, dice: o => `Caminas un ${pct(o.suma.vel)} más rápido.`, mide: 'vel', chiste: 'Los cuidaba para un domingo que no llegó.' },
  { id: 'trompo', nombre: 'El trompo', r: 'comun', tags: '', max: 4, suma: { area: 0.12 }, dice: o => `Todo lo tuyo abarca un ${pct(o.suma.area)} más.`, mide: 'area', chiste: 'Baila solo. Como el dueño en su fiesta.' },
  { id: 'chichigua', nombre: 'La chichigua', r: 'comun', tags: '', max: 4, suma: { alcance: 0.12 }, dice: o => `Tus tiros llegan un ${pct(o.suma.alcance)} más lejos.`, mide: 'alcance', chiste: 'Lo único que salió de este batey sin permiso.' },
  { id: 'abanico', nombre: 'El abanico', r: 'comun', tags: 'rezo', max: 3, suma: { empuje: 0.3 }, dice: o => `Tus golpes empujan un ${pct(o.suma.empuje)} más.`, mide: 'empuje', chiste: 'Cortesía de la funeraria. El ingenio lleva comisión.' },
  { id: 'guarapo', nombre: 'El guarapo', r: 'comun', tags: 'ron', max: 4, suma: { robo: 0.35 }, dice: o => `Cada muerto que cortas de cerca te devuelve ${dec(o.suma.robo)} más de vida.`, mide: 'robo', chiste: 'Exprimido hasta la última gota. La caña también.' },
  { id: 'zinc', nombre: 'La plancha de zinc', r: 'comun', tags: 'hierro', max: 4, suma: { armadura: 1 }, dice: o => `Cada golpe que recibes te quita ${o.suma.armadura} menos.`, mide: 'armadura', chiste: 'Voló en tres ciclones. Siempre cayó en casa ajena.' },
  { id: 'espuela', nombre: 'La espuela', r: 'comun', tags: '', max: 5, suma: { critico: 0.07 }, dice: o => `${pct(o.suma.critico)} más de golpes críticos, que pegan el doble.`, mide: 'critico', chiste: 'El gallo perdió. La espuela, no.' },
  { id: 'jabon', nombre: 'El jabón de cuaba', r: 'comun', tags: '', max: 4, suma: { regen: 0.5 }, dice: o => `Recuperas ${dec(o.suma.regen)} de vida más por segundo.`, mide: 'regen', chiste: 'Lo quita todo menos la deuda.' },
  { id: 'ficha', nombre: 'La ficha', r: 'comun', tags: '', max: 3, suma: { xp: 0.15 }, dice: o => `Cada muerto paga un ${pct(o.suma.xp)} más de jornal: subes antes.`, mide: 'xp', chiste: 'Solo vale en la bodega del ingenio. La bodega lo sabe.' },
  { id: 'alcoholado', nombre: 'El alcoholado', r: 'comun', tags: 'ron', max: 3, suma: { cura: 0.3 }, dice: o => `Lo que te curas con la F rinde un ${pct(o.suma.cura)} más.`, mide: 'cura', chiste: 'Cura la gripe, el susto y los lunes.' },
  { id: 'caneca', nombre: 'La caneca', r: 'comun', tags: 'ron', max: 2, v: 0.25, oye: { habilidad: (d, o, n) => { if (d.code === 'KeyF') me.cd.KeyF *= Math.pow(1 - o.v, n); } }, dice: o => `La cura de la F vuelve un ${pct(o.v)} antes.`, chiste: 'Cabe en el bolsillo de atrás. Y en la misa.' },
  { id: 'quiniela', nombre: 'La quiniela', r: 'comun', tags: '', max: 3, dice: () => 'Te salen más cartas raras y más reliquias, toda la noche.', chiste: 'El que la vende vive mejor que el que la gana.' },
  { id: 'vale', nombre: 'El vale fiado', r: 'comun', tags: '', max: 2, v: 0.8, toma: () => { mj.fiado = true; mj.elecciones.splice(1, 0, { nivel: me.nivel }); }, dice: o => `Otra carta ahora mismo. El próximo nivel te cuesta un ${pct(o.v)} más.`, chiste: 'La bodega fía. La bodega siempre cobra.' },
  // Rules that change: one copy, or two
  { id: 'tirapiedras', nombre: 'El tirapiedras', r: 'rara', tags: '', max: 2, suma: { proyectiles: 1 }, dice: () => 'Cada tiro suelta un proyectil más.', mide: 'proyectiles', chiste: 'Un caramelo por cada vidrio de la casa grande.' },
  { id: 'clavo', nombre: 'El clavo de línea', r: 'rara', tags: 'hierro', max: 3, no: 'heavy', suma: { perfora: 1 }, dice: () => 'Tus tiros atraviesan a un muerto más antes de parar.', mide: 'perfora', chiste: 'Del tren que se llevaba el azúcar. A la gente, no.' },
  { id: 'tripleta', nombre: 'La tripleta', r: 'rara', tags: '', max: 1, cada: 4, dice: () => 'Cada cuarto tiro sale triple.', chiste: 'Tu número salió ayer. Siempre sale ayer.',
    vivo: (m, n, o) => { if ((state.shots || 0) % o.cada === o.cada - 1) m.proyectiles += 2; } },
  { id: 'navajita', nombre: 'La navajita', r: 'rara', tags: 'hierro', max: 2, v: 45, dice: o => `Tu esquiva corta a quien cruces: ${o.v} de daño.`, chiste: 'Se amarraba en la cola para tumbar chichiguas ajenas.',
    oye: { dash: () => { mj.corta = { t: 0.32, ya: new Set() }; }, paso: (dt, o, n) => { const c = mj.corta; if (!c || (c.t -= dt) <= 0) return;
      const vx = me.x - me.px, vz = me.z - me.pz, l2 = vx * vx + vz * vz; if (l2 < 0.0004) return; let s = 0;
      aLos(me.x, me.z, Math.sqrt(l2) + 1.3, f => { if (c.ya.has(f)) return; const k = clamp(((f.x - me.px) * vx + (f.z - me.pz) * vz) / l2, 0, 1), dx = f.x - me.px - vx * k, dz = f.z - me.pz - vz * k; if (Math.hypot(dx, dz) > 1.2 + f.r) return; c.ya.add(f); s += efecto(f, o.v * n, dx * 4, dz * 4); });
      if (s) { pop(me.x, 2.4, me.z, s, ORO, 24); sfx.cut(2); burst(me.x, 1, me.z, 6, 5, TINT.gold, 0.08, 3); } } } },
  { id: 'cafe', nombre: 'El café de velorio', r: 'rara', tags: 'rezo', max: 2, v: 0.5, oye: { muerte: (d, o, n) => curar(o.v * n * (d.f.k === 'z' ? 1 : 8)) }, dice: o => `Cada muerto que despides te cura ${dec(o.v)} de vida.`, chiste: 'Negro, dulce y gratis. El muerto invita.' },
  { id: 'vitilla', nombre: 'El palo de vitilla', r: 'rara', tags: '', max: 2, v: 32, oye: { herida: (d, o, n) => { estallido(me.x, me.z, 3.2, o.v * n, 13); sfx.swing(); } }, dice: o => `Quien te pega lo paga: ${o.v} de daño y un empujón a todos los de alrededor.`, chiste: 'Palo de escoba, chapa y mala idea.' },
  { id: 'sal', nombre: 'La sal de Montecristi', r: 'rara', tags: 'sal', max: 1, v: 0.4, seg: 2, oye: { golpe: (d, o) => { if (cerca(d)) lento(d.f, o.v, o.seg); } }, dice: o => `Tus golpes de cerca frenan un ${pct(o.v)} durante ${o.seg} s.`, chiste: 'La sal les recuerda que están muertos.' },
  { id: 'cartucho', nombre: 'El cartucho de sal', r: 'rara', tags: 'sal', max: 1, v: 0.3, seg: 2, oye: { golpe: (d, o) => { if (d.tipo === 'tiro') lento(d.f, o.v, o.seg); } }, dice: o => `Tus tiros frenan un ${pct(o.v)} durante ${o.seg} s.`, chiste: 'Para espantar, no para matar. A estos les da igual.' },
  { id: 'salmuera', nombre: 'La salmuera', r: 'rara', tags: 'sal', max: 2, v: 9, si: () => ['sal', 'cartucho', 'punado', 'melao'].some(tengo) || (mj.cuenta.sal || 0) > 0, dice: o => `Los que van frenados pierden ${o.v} de vida por segundo.`, chiste: 'Un poquito en cada herida. Receta del capataz.' },
  { id: 'punado', nombre: 'El puñado de sal', r: 'rara', tags: 'sal', max: 1, v: 0.5, seg: 3, oye: { herida: (d, o) => { burst(me.x, 1.2, me.z, 30, 7, SALINO, 0.09, 4); aLos(me.x, me.z, 4 * me.mods.area, f => lento(f, o.v, o.seg)); } }, dice: o => `Cuando te pegan, la sal salta: frena un ${pct(o.v)} a los de alrededor, ${o.seg} s.`, chiste: 'Por encima del hombro, para el que va detrás. Suele ser el contable.' },
  { id: 'melao', nombre: 'El melao', r: 'rara', tags: 'ron', max: 1, v: 0.45, oye: { muerte: d => { if (mj.charcos.length < 14 && rng() < 0.4) mj.charcos.push({ x: d.f.x, z: d.f.z, t: 5, yaw: vr() * TAU }); } }, dice: o => `Muchos muertos dejan un charco de melao: quien lo pisa va un ${pct(o.v)} más lento.`, chiste: 'Dulce, negro y no suelta. Como la deuda.' },
  { id: 'anafe', nombre: 'El anafe', r: 'rara', tags: 'fuego', max: 2, v: 9, dice: o => `Quien se te pega se quema: ${o.v} de daño por segundo a tu alrededor.`, chiste: 'Para el café, el frío y las visitas.',
    oye: { paso: (dt, o, n) => { const R = 2.1 * me.mods.area; for (let i = 0; i < 2; i++) { const a = vr() * TAU; spark(me.x + Math.sin(a) * R, 0.1, me.z + Math.cos(a) * R, 0, 1.4 + vr() * 1.4, 0, 0.32, 0.1, TINT.ember, -1); } if (tickN % 15 === 0) aLos(me.x, me.z, R, f => efecto(f, o.v * n * 0.25)); } } },
  { id: 'tea', nombre: 'La tea de cuaba', r: 'rara', tags: 'fuego', max: 2, v: 8, seg: 2.5, oye: { golpe: (d, o, n) => { if (d.tipo === 'tiro') prender(d.f, o.v * n, o.seg); } }, dice: o => `Tus tiros prenden: ${o.v} de daño por segundo durante ${dec(o.seg)} s.`, chiste: 'Prende mojada. Prende sin permiso.' },
  { id: 'tubano', nombre: 'El túbano', r: 'rara', tags: 'fuego', max: 2, v: 18, dice: o => `Tu esquiva deja un rastro de fuego: ${o.v} de daño por segundo.`, chiste: 'El tabaco era de aquí. El dinero, no.',
    oye: { dash: () => { mj.rastro = 0.32; }, paso: (dt, o, n) => { if (!(mj.rastro > 0)) return; mj.rastro -= dt; const u = mj.fuegos[mj.fuegos.length - 1]; if (!u || Math.hypot(u.x - me.x, u.z - me.z) > 1) { if (mj.fuegos.length < 16) mj.fuegos.push({ x: me.x, z: me.z, t: 2.4, d: o.v * n }); } } } },
  { id: 'tresgolpes', nombre: 'Los tres golpes', r: 'rara', tags: '', max: 1, oye: { golpe: d => { if (me.anim.name === 'm3' && cerca(d)) { efecto(d.f, d.dmg / me.mods.dano, d.kx * 0.5, d.kz * 0.5); burst(d.f.x, 1.1, d.f.z, 5, 4, TINT.gold, 0.1, 4); } } }, dice: () => 'El tercer golpe seguido, el del remate, pega el doble.', chiste: 'Queso, huevo y salami. El mangú no cuenta: el mangú es la ley.' },
  { id: 'azabache', nombre: 'El azabache', r: 'rara', tags: 'rezo', max: 1, cada: 16, oye: { herida: (d, o) => { if (mj.azabache > 0 || !d.d) return; mj.azabache = o.cada; state.hp += d.d; d.d = 0; pop(me.x, 2.8, me.z, 'Azabache', '#c9a2ff', 24); burst(me.x, 1.2, me.z, 18, 5, [1.6, 0.5, 3], 0.1, 4); }, paso: dt => { mj.azabache = Math.max(0, (mj.azabache || 0) - dt); } }, dice: o => `Contra el mal de ojo: cada ${o.cada} s, un golpe no te quita nada.`, chiste: 'Se pone al nacer. Tú vas tarde.' },
  { id: 'cuaderno', nombre: 'El cuaderno', r: 'rara', tags: '', max: 1, v: 0.03, cada: 30, tope: 0.45, vivo: (m, n, o) => { m.dano *= 1 + Math.min(o.tope, Math.floor(mj.apuntados / o.cada) * o.v); }, oye: { muerte: (d, o) => { mj.apuntados++; } }, toma: () => { mj.apuntados = mj.apuntados || 0; }, dice: o => `Cada ${o.cada} muertos que apuntes pegas un ${pct(o.v)} más, hasta un ${pct(o.tope)}.`, chiste: 'Aquí apuntaban lo que debías. Ahora apuntas tú.' },
  { id: 'resguardo', nombre: 'El resguardo', r: 'rara', tags: 'rezo', max: 1, v: 0.5, oye: { herida: (d, o) => { if (d.d && state.hp + d.d < maxVida() / 3 + d.d) { state.hp += d.d * o.v; d.d *= o.v; burst(me.x, 1, me.z, 8, 3, TINT.gold, 0.08, 4); } } }, dice: o => `Con menos de un tercio de la vida, los golpes te quitan la mitad.`, chiste: 'Bolsita cosida. No se abre. No se pregunta.' },
  { id: 'radio', nombre: 'La radio de pilas', r: 'rara', tags: '', max: 1, v: 0.005, tope: 0.4, vivo: (m, n, o) => { m.dano *= 1 + Math.min(o.tope, state.streak * o.v); }, dice: o => `Tu racha pega: un ${pct(o.v * 10)} más de daño por cada 10 muertos seguidos, hasta un ${pct(o.tope)}.`, chiste: 'Da la pelota y las esquelas. A veces, los mismos nombres.' },
  { id: 'triculi', nombre: 'El triculí', r: 'rara', tags: 'ron', max: 1, v: 0.25, vivo: (m, n, o) => { if (state.hp > maxVida() * 0.8) m.dano *= 1 + o.v; }, dice: o => `Con la vida por encima del 80 %, pegas un ${pct(o.v)} más.`, chiste: 'Sin etiqueta. La etiqueta se disolvió.' },
  // Relics: each one changes the night
  { id: 'jumiadora', nombre: 'La jumiadora', r: 'reliquia', tags: 'fuego', max: 1, v: 0.4, oye: { muerte: (d, o) => { const f = d.f, g = f.brasa || 0; if (g > 2) return; despues(0.1, () => revienta(f, f.max * o.v * [1, 0.6, 0.35][g], g + 1)); } }, dice: o => `Los muertos revientan al morir: el ${pct(o.v)} de su vida, a quien tengan al lado.`, chiste: 'Lata, trapo y gas. Se fue la luz; ella no.' },
  { id: 'cable', nombre: 'El cable pelao', r: 'reliquia', tags: 'hierro', max: 1, suma: { critico: 0.08 }, v: 0.7, n: 3, oye: { golpe: (d, o) => { if (d.dmg > 2 && mj.rayos.length < 9 && (d.critico ?? d.crit ?? rng() < me.mods.critico)) corriente(d.f, d.dmg * o.v / me.mods.dano, o.n); } }, dice: o => `Tus críticos sueltan un rayo que salta a ${o.n} más. Y ${pct(o.suma.critico)} más de críticos.`, mide: 'critico', chiste: '¡Llegó la luz!' },
  { id: 'fotuto', nombre: 'El fotuto', r: 'reliquia', tags: 'rezo', max: 1, v: 0.5, oye: { golpe: (d, o) => { if (d.tipo === 'Q') { const { f, dmg, kx, kz } = d; despues(0.45, () => eco(f, dmg * o.v, kx, kz)); } } }, dice: () => 'La Q se repite sola casi medio segundo después, con la mitad de fuerza.', chiste: 'Caracol de llamar gente. Llamó a demasiada.' },
  { id: 'medallita', nombre: 'La medallita', r: 'reliquia', tags: 'rezo', max: 1, v: 0.5, oye: { mortal: (d, o) => levanta(o, 'TODAVÍA NO', 'La medallita se partió en dos. Tú, no.') }, dice: () => 'Una vez en la noche no mueres: te levantas con la mitad de la vida.', chiste: 'Se la puso su madre antes de salir.' },
  { id: 'reloj', nombre: 'El reloj parado', r: 'reliquia', tags: 'hierro', max: 1, v: 0.22, oye: { habilidad: (d, o) => { if (rng() < o.v) { me.cd[d.code] = 0; pop(me.x, 2.9, me.z, '¡Otra!', CIFRA, 26); } } }, dice: () => 'Una de cada cinco habilidades no gasta su espera.', chiste: 'El capataz lo paraba cinco minutos antes de la salida.' },
  { id: 'palo', nombre: 'El palo mayor', r: 'reliquia', tags: 'rezo', max: 1, v: 28, cada: 6, oye: { paso: (dt, o) => { mj.palo = (mj.palo ?? 2) - dt; if (mj.palo > 0) return; mj.palo = o.cada; sfx.tambor(); shake(0.22); estallido(me.x, me.z, 4.6, o.v, 11); } }, dice: o => `Cada ${o.cada} s suena el tambor: ${o.v} de daño y un empujón a tu alrededor.`, chiste: 'Se toca en los entierros. Nunca ha tenido tanto trabajo.' },
  { id: 'velones', nombre: 'Los velones', r: 'reliquia', tags: 'fuego rezo', max: 1, v: 15, n: 2, dice: o => `Dos velones giran contigo y queman a quien tocan: ${o.v} de daño.`, chiste: 'Uno por promesa. Faltan velones.' },
  { id: 'chancleta', nombre: 'La chancleta', r: 'reliquia', tags: '', max: 1, v: 34, cada: 2.2, dice: o => `Cada ${dec(o.cada)} s sale sola hacia el más cercano, y vuelve: ${o.v} de daño.`, chiste: 'No apunta. No le hace falta.' },
  { id: 'inversor', nombre: 'El inversor', r: 'reliquia', tags: 'hierro', max: 1, v: 38, cada: 18, n: 5, oye: { golpe: (d, o) => { if (++mj.carga < o.cada) return; mj.carga = 0; const l = fuertes(o.n, 8); let s = 0; for (const f of l) { mj.rayos.push({ x: me.x, z: me.z, X: f.x, Z: f.z, t: 0.18 }); s += efecto(f, o.v); } if (s) { sfx.chispazo(); shake(0.2); pop(me.x, 2.6, me.z, s, '#9fe8ff', 26); } } }, toma: () => { mj.carga = 0; }, dice: o => `Se carga con tus golpes: cada ${o.cada}, descarga ${o.v} de daño sobre los ${o.n} más fuertes.`, chiste: 'Dura cuatro horas. El apagón, cinco.' },
  // One class only
  { id: 'mochila', nombre: 'La mochila', r: 'clase', cls: 'archer', tags: '', max: 3, suma: { cargador: 2 }, dice: o => `${o.suma.cargador} virotes más en el cargador.`, mide: 'cargador', chiste: 'Cabe todo menos el título.' },
  { id: 'apuntes', nombre: 'Los apuntes prestados', r: 'clase', cls: 'archer', tags: '', max: 2, suma: { marca: 0.35 }, dice: o => `La marca dorada de la recarga es un ${pct(o.suma.marca)} más ancha.`, mide: 'marca', chiste: 'Prestados en 2009. Se devuelven cuando se gradúe.' },
  { id: 'megafono', nombre: 'El megáfono', r: 'clase', cls: 'archer', tags: 'ron', max: 2, v: 34, oye: { perfecta: (d, o, n) => { estallido(me.x, me.z, 4.2, o.v * n, 14); curar(3 * n); } }, dice: o => `Cada recarga perfecta sale por el megáfono: ${o.v} de daño y un empujón a tu alrededor.`, chiste: '¡Paro indefinido! Hasta el viernes.' },
  { id: 'carnet', nombre: 'El carnet estudiantil', r: 'clase', cls: 'archer', tags: '', max: 1, oye: { paso: dt => { if (me.veloz > 0 && me.velozT > 0) me.velozT += dt * 0.5; } }, dice: () => 'La velocidad que ganas al recargar bien te dura el doble.', chiste: 'Vencido hace once años. Todavía paga medio pasaje.' },
  { id: 'hielera', nombre: 'La hielera', r: 'clase', cls: 'sword', tags: 'ron', max: 2, suma: { jumo: 1 }, dice: () => 'Te cabe una cerveza más encima: el jumo sube un punto más.', mide: 'jumo', chiste: 'Más leal que medio cuartel.' },
  { id: 'abridor', nombre: 'El abridor', r: 'clase', cls: 'sword', tags: 'hierro', max: 2, v: 50, oye: { habilidad: (d, o, n) => { if (d.code === 'KeyF') { estallido(me.x, me.z, 4.4, o.v * n, 15); burst(me.x, 1.4, me.z, 40, 7, [3, 2.8, 2.2], 0.12, 7); } } }, dice: o => `Al beber, la espuma revienta: ${o.v} de daño y un empujón a tu alrededor.`, chiste: 'Reglamentario no es. Imprescindible, sí.' },
  { id: 'chorrito', nombre: 'El chorrito', r: 'clase', cls: 'sword', tags: 'rezo', max: 1, v: 0.3, oye: { muerte: (d, o) => { if (me.jumo > 0) me.jumoT = Math.min((me.jumoT || 0) + o.v, 14); } }, dice: o => `Con el jumo encima, cada muerto te lo alarga ${dec(o.v)} s.`, chiste: 'El primer chorrito es para ellos. Hoy hay cola.' },
  { id: 'campanaring', nombre: 'La campana del ring', r: 'clase', cls: 'heavy', tags: 'hierro', max: 3, suma: { presion: 0.3 }, dice: o => `La ovación te sube un ${pct(o.suma.presion)} más rápido.`, mide: 'presion', chiste: 'Tercer asalto. Siempre es el tercer asalto.' },
  { id: 'cinturon', nombre: 'El cinturón', r: 'clase', cls: 'heavy', tags: '', max: 1, v: 0.35, vivo: (m, n, o) => { m.dano *= 1 + o.v * (me.presion || 0) / 100; }, dice: o => `Cuanta más ovación, más pegas: hasta un ${pct(o.v)}.`, chiste: 'De campeón. El de sujetar los pantalones lo perdió.' },
  { id: 'mascara', nombre: 'La máscara de repuesto', r: 'clase', cls: 'heavy', tags: 'sal', max: 2, v: 10, oye: { ovacion: (d, o, n) => { curar(o.v * n); aLos(me.x, me.z, 6, f => lento(f, 0.5, 2.5)); } }, dice: o => `Cuando la ovación revienta te curas ${o.v}, y los de alrededor quedan frenados.`, chiste: 'La otra cara. La buena.' },
  { id: 'modulo', nombre: 'El módulo cuatro', r: 'clase', cls: 'mage', tags: '', max: 2, suma: { novena: 2 }, dice: o => `La habilidad gratis te llega con ${o.suma.novena} testimonios menos.`, mide: 'novena', chiste: 'El módulo tres decía que el cuatro lo explicaba todo.' },
  { id: 'microfono', nombre: 'El micrófono de diadema', r: 'clase', cls: 'mage', tags: 'rezo', max: 2, v: 55, oye: { gasta: (d, o, n) => { estallido(me.x, me.z, 5, o.v * n, 10); sfx.luz(); } }, dice: o => `Al gastar los testimonios se te oye en todo el batey: ${o.v} de daño a tu alrededor.`, chiste: '¿Me escuchan al fondo? Al fondo están todos muertos.' },
  { id: 'cuarzos', nombre: 'Los cuarzos', r: 'clase', cls: 'mage', tags: 'sal', max: 2, v: 7, oye: { testimonios: (d, o, n) => { curar(o.v * n); burst(me.x, 1, me.z, 20, 4, SALINO, 0.1, 6); } }, dice: o => `Cada vez que completas los testimonios te curas ${o.v}.`, chiste: 'Se cargan con la luna. La luna no da recibo.' },
  // Pacts: the devil keeps the books of the mill
  { id: 'contrato', nombre: 'El contrato indefinido', r: 'pacto', tags: '', max: 1, por: { dano: 1.6, cura: 0 }, dice: o => `Todo lo que haces pega un ${pct(o.por.dano - 1)} más.`, precio: () => 'Sin derecho a descanso: la F ya no te cura.', mide: ['dano', 'cura'], chiste: 'La duración la pone el contable.' },
  { id: 'pluma', nombre: 'La pluma del contable', r: 'pacto', tags: '', max: 1, por: { enfria: 0.6 }, v: 2, oye: { habilidad: (d, o) => { state.hp = Math.max(1, state.hp - o.v); pop(me.x, 2.6, me.z, '-' + o.v, '#ff5a4a', 20); } }, dice: o => `Todas tus habilidades vuelven un ${pct(1 - o.por.enfria)} antes.`, precio: o => `Cada habilidad te cuesta ${o.v} de vida.`, mide: 'enfria', chiste: 'Tinta roja. No preguntes de quién.' },
  { id: 'extra', nombre: 'Las horas extra', r: 'pacto', tags: '', max: 1, suma: { cadencia: 0.4, xp: 0.3 }, v: 0.4, oye: { paso: (dt, o) => { if (horde.owed >= 0) horde.owed += o.v * dt * lerp(numero('spawn_start', 3), numero('spawn_end', 13), clamp(state.t / numero('run_length', 210), 0, 1)); } }, dice: o => `Pegas un ${pct(o.suma.cadencia)} más rápido y cobras un ${pct(o.suma.xp)} más de jornal.`, precio: o => `Llegan un ${pct(o.v)} más de muertos, hasta que cante el gallo.`, mide: 'cadencia', chiste: 'Voluntarias, dice aquí.' },
  { id: 'adelanto', nombre: 'El adelanto', r: 'pacto', tags: '', max: 1, por: { xp: 0.65 }, toma: () => { mj.elecciones.splice(1, 0, { nivel: me.nivel }, { nivel: me.nivel }); }, dice: () => 'Dos cartas más, ahora mismo.', precio: o => `El resto de la noche cobras un ${pct(1 - o.por.xp)} menos de jornal.`, mide: 'xp', chiste: 'Con intereses. Y los intereses, con los suyos.' },
  { id: 'seguro', nombre: 'El seguro de vida', r: 'pacto', tags: '', max: 1, por: { vida: 0.8 }, v: 1, oye: { mortal: (d, o) => levanta(o, 'SINIESTRO APROBADO', 'El contable firma. De mala gana.') }, dice: () => 'Si mueres te levantas con la vida entera, una vez.', precio: o => `La prima: un ${pct(1 - o.por.vida)} de tu vida máxima.`, mide: 'vida', chiste: 'El beneficiario es el ingenio.' },
  { id: 'moneda', nombre: 'La moneda de dos caras', r: 'pacto', tags: '', max: 1, suma: { critico: 0.3, armadura: -4 }, dice: o => `${pct(o.suma.critico)} más de golpes críticos, que pegan el doble.`, precio: o => `Cada golpe que recibes te quita ${-o.suma.armadura} más.`, mide: ['critico', 'armadura'], chiste: 'Siempre sale cara.' },
  // The Guali's favours: one of each family each time he comes, stronger every time. `grado` is the visit.
  { id: 'zumbador', nombre: 'Zumbador', r: 'guali', fam: 'mov', grado: 1, max: 1, tags: '', suma: { vel: 0.13, cadencia: 0.2 }, dice: o => `Caminas un ${pct(o.suma.vel)} más rápido y pegas un ${pct(o.suma.cadencia)} más rápido.`, precio: () => 'Tardas un pelo más en frenar.', mide: ['vel', 'cadencia'], chiste: 'Vas a llegar antes que tú mismo.',
    oye: { paso: dt => { if (me.mv && !(me.dash > 0)) { const k = 1 / dt; mj.iba = [(me.x - me.px) * k, (me.z - me.pz) * k]; } else if (mj.iba) { if (!(me.dash > 0)) { me.kx += clamp(mj.iba[0], -14, 14) * 0.95; me.kz += clamp(mj.iba[1], -14, 14) * 0.95; for (let i = 0; i < 5; i++) spark(me.x, 0.1, me.z, mj.iba[0] * 0.3 + (vr() - 0.5) * 2, 1.4, mj.iba[1] * 0.3 + (vr() - 0.5) * 2, 0.4, 0.15, TINT.dust, 3); } mj.iba = null; } } } },
  { id: 'guinea', nombre: 'Guinea Tuerta', r: 'guali', fam: 'mov', grado: 2, max: 1, tags: '', suma: { vel: 0.15, cadencia: 0.15 }, v: 0.45, dice: o => `Caminas y pegas un ${pct(o.suma.vel)} más rápido, y la esquiva vuelve un ${pct(o.v)} antes.`, precio: () => 'La esquiva se te pasa de largo.', mide: ['vel', 'cadencia'], chiste: 'Corre y no mira. Como la guinea.',
    oye: { habilidad: (d, o) => { if (d.code === 'KeyD') me.cd.KeyD *= 1 - o.v; }, dash: d => { mj.pasa = [d.dx ?? me.ddx ?? 0, d.dz ?? me.ddz ?? 0]; }, paso: () => { if (mj.pasa && !(me.dash > 0)) { me.kx += mj.pasa[0] * 17; me.kz += mj.pasa[1] * 17; mj.pasa = null; } } } },
  { id: 'motor', nombre: 'Motor Sin Freno', r: 'guali', fam: 'mov', grado: 3, max: 1, tags: '', suma: { vel: 0.2, cadencia: 0.35 }, v: 2, dice: o => `Caminas un ${pct(o.suma.vel)} más rápido y pegas un ${pct(o.suma.cadencia)} más rápido.`, precio: o => `Quieto no sabes estar: si te paras más de un segundo pierdes ${o.v} de vida por segundo.`, mide: ['vel', 'cadencia'], chiste: 'El freno te lo debo.',
    oye: { paso: (dt, o) => { mj.quieto = Math.hypot(me.x - me.px, me.z - me.pz) > 0.8 * dt ? 0 : (mj.quieto || 0) + dt; if (mj.quieto < 1) return; state.hp = Math.max(1, state.hp - o.v * dt); me.yaw += Math.sin(tickN * 1.9) * 0.09; if (tickN % 40 === 0) pop(me.x, 2.7, me.z, '¡Camina!', LIMA, 20); if (vr() < 0.3) spark(me.x, 1.2, me.z, (vr() - 0.5) * 3, 2.5, (vr() - 0.5) * 3, 0.4, 0.07, ACIDO, 5); } } },
  { id: 'toro', nombre: 'Toro Prieto', r: 'guali', fam: 'fue', grado: 1, max: 1, tags: '', suma: { dano: 0.2, empuje: 0.5 }, por: { cura: 0.5 }, dice: o => `Pegas un ${pct(o.suma.dano)} más y empujas un ${pct(o.suma.empuje)} más.`, precio: () => 'La F te cura la mitad.', mide: ['dano', 'cura'], chiste: 'Te pone la mano como puerta de banco.' },
  { id: 'pilon', nombre: 'Mano de Pilón', r: 'guali', fam: 'fue', grado: 2, max: 1, tags: '', suma: { dano: 0.15, melee: 0.2, vida: 0.25 }, dice: o => `Un ${pct(o.suma.vida)} más de vida máxima, y pegas un ${pct(o.suma.dano + o.suma.melee)} más de cerca.`, precio: () => 'Cada golpe que das te arrastra un paso adelante.', mide: ['vida', 'melee'], chiste: 'El que lo probó todavía está pegando.',
    oye: { golpe: d => { if (cerca(d) && mj.arrastra !== tickN) { mj.arrastra = tickN; me.kx += Math.sin(me.yaw) * 6; me.kz += Math.cos(me.yaw) * 6; } } } },
  { id: 'quijada', nombre: 'Quijá de Burro', r: 'guali', fam: 'fue', grado: 3, max: 1, tags: '', suma: { dano: 0.35, empuje: 0.5, vida: 0.15 }, seg: 1.1, dice: o => `Pegas un ${pct(o.suma.dano)} más, empujas un ${pct(o.suma.empuje)} más y ganas un ${pct(o.suma.vida)} de vida máxima.`, precio: () => 'Después de cada habilidad te quedas sin aire: un segundo a media marcha.', mide: ['dano', 'vida'], chiste: 'Sansón no usó más que eso. Y mira.',
    oye: { habilidad: (d, o) => { mj.sinAire = o.seg; }, paso: dt => { if (mj.sinAire > 0) { mj.sinAire -= dt; if (tickN % 8 === 0) spark(me.x, 1.9, me.z, (vr() - 0.5), 1.2, (vr() - 0.5), 0.5, 0.16, [1.1, 1.1, 1.3], -2); } } }, vivo: m => { if (mj.sinAire > 0) m.vel *= 0.5; } },
  { id: 'ojo', nombre: 'Tercer Ojo', r: 'guali', fam: 'int', grado: 1, max: 1, tags: '', por: { enfria: 0.82 }, suma: { area: 0.18 }, dice: o => `Tus habilidades vuelven un ${pct(1 - o.por.enfria)} antes y todo abarca un ${pct(o.suma.area)} más.`, precio: () => 'De vez en cuando ves muertos que no están.', mide: ['enfria', 'area'], chiste: 'Ves más. Que exista todo lo que ves, eso ya es aparte.', oye: { paso: dt => espantos(dt) } },
  { id: 'bombillo', nombre: 'Bombillo Prendido', r: 'guali', fam: 'int', grado: 2, max: 1, tags: '', por: { enfria: 0.88 }, v: 0.4, seg: 0.6, dice: o => `Tus habilidades pegan un ${pct(o.v)} más y vuelven un ${pct(1 - o.por.enfria)} antes.`, precio: () => 'Lo piensas dos veces: tras una habilidad, medio segundo sin poder lanzar otra.', mide: 'enfria', chiste: 'El apagado no viene incluido.',
    oye: { golpe: (d, o) => { if (HABIL.has(d.tipo)) efecto(d.f, d.dmg * o.v / me.mods.dano); }, habilidad: (d, o) => { for (const k in me.cd) if (k !== d.code) me.cd[k] = Math.max(me.cd[k], o.seg); } } },
  { id: 'voz', nombre: 'Voz de Pozo', r: 'guali', fam: 'int', grado: 3, max: 1, tags: '', por: { enfria: 0.75 }, suma: { area: 0.25 }, v: 0.3, cada: 18, seg: 3, dice: o => `Tus habilidades vuelven un ${pct(1 - o.por.enfria)} antes, pegan un ${pct(o.v)} más y todo abarca un ${pct(o.suma.area)} más.`, precio: o => `Cada ${o.cada} s se te olvida una tecla durante ${o.seg} s.`, mide: ['enfria', 'area'], chiste: 'Te lo va a explicar todo. No le contestes.',
    oye: { golpe: (d, o) => { if (HABIL.has(d.tipo)) efecto(d.f, d.dmg * o.v / me.mods.dano); }, paso: (dt, o) => { mj.olvido = (mj.olvido ?? 8) - dt; if (mj.olvido > 0) return; const l = ['KeyQ', 'KeyW', 'KeyE'].filter(k => me.cd[k] <= 0), k = l[Math.floor(rng() * l.length)]; if (!k) return; mj.olvido = o.cada; me.cd[k] = o.seg; pop(me.x, 3, me.z, `¿Para qué era la ${k[3]}?`, LIMA, 24); sfx.no(); } } },
  // Never dealt while there is anything else to offer
  { id: 'agua', nombre: 'Un vaso de agua', r: 'comun', tags: '', max: 99, v: 30, fuera: true, toma: o => curar(o.v), dice: o => `${o.v} de vida, ahora mismo.`, chiste: 'La bodega se quedó vacía. Esto era lo último.' },
];
const POR_ID = Object.fromEntries(OBJETOS.map(o => [o.id, o]));

// Sets: every card taken counts one for each of its tags. At two and at four something happens.
const CONJUNTOS = {
  fuego: { 2: { dice: 'uno de cada cinco golpes prende al muerto.', v: 0.2, oye: { golpe: (d, o) => { if (rng() < o.v) prender(d.f, 10, 2.5); } } },
    4: { dice: 'quien muere ardiendo prende a los de al lado.', oye: { muerte: d => { if (d.f.ardeT > 0) { const f = d.f; despues(0.08, () => { burst(f.x, 0.8, f.z, 12, 5, TINT.ember, 0.13, 5); aLos(f.x, f.z, 2.4, o => prender(o, 12, 2.5)); }); } } } } },
  sal: { 2: { dice: 'todos tus golpes frenan un poco.', oye: { golpe: d => lento(d.f, 0.22, 1.2) } },
    4: { dice: 'los frenados reciben un 35 % más de daño.', oye: { golpe: d => { if (d.f.frenoT > 0) { efecto(d.f, d.dmg * 0.35 / me.mods.dano); if (vr() < 0.4) burst(d.f.x, 1.1, d.f.z, 3, 4, SALINO, 0.08, 4); } } } } },
  hierro: { 2: { dice: 'cada ocho golpes saltan esquirlas alrededor.', oye: { golpe: d => { if (++mj.golpes % 8 === 0) { burst(d.f.x, 1, d.f.z, 12, 8, [2.2, 2.4, 3.6], 0.09, 4); estallido(d.f.x, d.f.z, 1.9, 20, 5, [1.4, 1.7, 3.2], '#c9d2ff'); } } } },
    4: { dice: 'dos machetes giran a tu alrededor.' } },
  ron: { 2: { dice: 'cada doce muertos, un trago: 5 de vida.', oye: { muerte: () => { if (++mj.almas % 12 === 0) { curar(5); pop(me.x, 2.6, me.z, '+5', '#ffcf4a', 20); } } } },
    4: { dice: 'cada 14 s te da la furia: 4 s pegando y corriendo más.', oye: { paso: dt => { if (mj.furia > 0) { mj.furia -= dt; if (vr() < 0.6) spark(me.x + (vr() - 0.5), 0.3, me.z + (vr() - 0.5), 0, 3.4, 0, 0.4, 0.11, TINT.gold, -2); } else if ((mj.furiaT -= dt) <= 0) { mj.furiaT = 14; mj.furia = 4; pop(me.x, 3, me.z, '¡FURIA!', '#ffcf4a', 32); sfx.tambor(); estallido(me.x, me.z, 3, 10, 10); } } }, vivo: m => { if (mj.furia > 0) { m.cadencia *= 1.5; m.vel *= 1.2; } } } },
  rezo: { 2: { dice: 'cada quince muertos cae una luz sobre el más fuerte.', oye: { muerte: () => { if (++mj.rezos >= 15) { mj.rezos = 0; const n = mj.cuenta.rezo >= 4 ? 3 : 1; despues(0.15, () => { for (const f of fuertes(n)) luzCae(f, 75, n > 1 ? 2.2 : 0); if (n > 1) curar(4); }); } } } },
    4: { dice: 'la luz cae sobre tres, y te cura 4.' } },
};
const mayus = s => s[0].toUpperCase() + s.slice(1);
const etiquetas = o => (o.tags ? o.tags.split(' ') : []);

// The stat a card shows as before and after, read from the real game so it never lies.
const numero = (k, si) => (CONFIG[k] ? CONFIG[k].value : si);
const MEDIDAS = {
  vida: m => ['Vida', Math.round(N('hp') * m.vida)], enfria: m => ['Q', dec(SKILLS.KeyQ.cd() * m.enfria) + ' s'],
  dano: m => ['Golpe', dec(N('melee_damage') * m.dano * m.melee)], melee: m => ['Golpe', dec(N('melee_damage') * m.dano * m.melee)], tiro: m => ['Tiro', dec(N('shot_damage') * m.dano * m.tiro)],
  cadencia: m => ['Golpes por segundo', dec(m.cadencia / N('melee_period'))], vel: m => ['Velocidad', dec(N('speed') * m.vel)], area: m => ['Tamaño', pct(m.area)], alcance: m => ['Alcance', dec(N('shot_range') * m.alcance)],
  empuje: m => ['Empuje', pct(m.empuje)], cura: m => ['Cura de la F', pct(m.cura)], xp: m => ['Jornal', pct(m.xp)], robo: m => ['Vida por corte', dec(numero('aa_heal', 0) + m.robo)],
  armadura: m => ['Un cañero te quita', Math.max(1, numero('zombie_damage', 6) - m.armadura)], critico: m => ['Críticos', pct(m.critico)], regen: m => ['Vida por segundo', dec(m.regen)],
  proyectiles: m => ['Proyectiles de más', m.proyectiles], perfora: m => ['Atraviesa', m.perfora], cargador: m => ['Cargador', numero('ar_mag', 6) + m.cargador],
  marca: m => ['Marca dorada', pct(m.marca)], presion: m => ['Ovación', pct(m.presion)], jumo: m => ['Cervezas encima', 3 + m.jumo], novena: m => ['Testimonios', numero('ma_novena', 9) - m.novena],
};

// ---- What he carries -----------------------------------------------------------------------------
function defsDe(objetos) { // the rows and the sets behind a list of objects
  const cuenta = {}, defs = objetos.map(({ id, n }) => { for (const t of etiquetas(POR_ID[id])) cuenta[t] = (cuenta[t] || 0) + n; return [POR_ID[id], n]; });
  for (const t in cuenta) for (const k of [2, 4]) if (cuenta[t] >= k) defs.push([CONJUNTOS[t][k], 1]);
  return { defs, cuenta };
}
function modsDe(defs, ahora) { // me.mods from nothing; `ahora`: with what comes and goes
  const m = nuevosMods();
  for (const [o, n] of defs) { for (const k in o.suma) m[k] += o.suma[k] * n; if (o.mods) o.mods(m, n, o); }
  for (const [o, n] of defs) for (const k in o.por) m[k] *= Math.pow(o.por[k], n);
  if (ahora) for (const [o, n] of defs) if (o.vivo) o.vivo(m, n, o);
  m.vel = Math.min(m.vel, VEL_TOPE); return m;
}
function conUno(id) { const l = me.objetos.map(o => ({ ...o })), t = l.find(o => o.id === id); if (t) t.n++; else l.push({ id, n: 1 }); return l; }
function tomar(id) { // the only way an object gets in
  const o = POR_ID[id], antes = maxVida(), viejo = { ...mj.cuenta }; me.objetos = conUno(id);
  const { defs, cuenta } = defsDe(me.objetos); mj.defs = defs; mj.cuenta = cuenta; mj.oyen = {}; mj.vivos = defs.some(([d]) => d.vivo);
  for (const [d, n] of defs) for (const k in d.oye) (mj.oyen[k] ||= []).push([d.oye[k], d, n]);
  Object.assign(me.mods, modsDe(defs, true)); if (o.toma) o.toma(o);
  state.hp = clamp(state.hp + Math.max(0, maxVida() - antes), 1, maxVida()); // more life comes full
  for (const t in cuenta) for (const k of [4, 2]) if (cuenta[t] >= k && (viejo[t] || 0) < k) { say(`${k === 2 ? 'Dos' : 'Cuatro'} de ${t}`.toUpperCase(), mayus(CONJUNTOS[t][k].dice), 3.6); break; }
}
function avisar(cuando, d) { // the hook reaches every object that listens; our own blows reach none
  if (cuando === 'golpe') { if (d.f.espanto) return deshacer(d.f); if (dentro || d.tipo === 'efecto') return; }
  let r; for (const [fn, o, n] of mj.oyen[cuando] || []) { r = fn(d, o, n) || r; if (r && cuando === 'mortal') break; } return r;
}
const cerca = d => (d.tipo || 'melee') === 'melee'; // was it the blade?
function eco(f, dano, kx, kz) { // the blow comes back on the same body, or on whoever stands where it fell
  let a = alive(f) ? f : null, bd = 2.6; if (!a) for (const o of foes) { if (!alive(o) || o.hid) continue; const d = Math.hypot(o.x - f.x, o.z - f.z); if (d < bd) { bd = d; a = o; } }
  if (!a) return; if (every('eco', 6)) { tone(233, 0.4, 'sawtooth', 0.09, 220); tone(349, 0.4, 'triangle', 0.09, 330); }
  const n = efecto(a, dano / me.mods.dano, kx * 0.5, kz * 0.5); if (n) pop(a.x, 2.2, a.z, n, '#ffd88a', 19); burst(a.x, 1, a.z, 5, 5, TINT.gold, 0.1, 3);
}
function levanta(o, grande, chico) { // once
  if (mj.gastado[o.id]) return false; mj.gastado[o.id] = true; state.hp = maxVida() * o.v; me.grace = Math.max(me.grace, 1.6); say(grande, chico, 3.2); sfx.nivel(); shake(0.8); blastLight(me.x, me.z, 34); estallido(me.x, me.z, 6, 60, 20); return true;
}
function revienta(f, dano, paso) { // the lamp of a dead man goes off; those it kills go off weaker, three deep and no more
  burst(f.x, 0.8, f.z, 14, 6, TINT.ember, 0.14, 6, 0.5, 8); fxs.flash = Math.max(fxs.flash, 7); flash.position.set(f.x, 2, f.z); if (every('revienta', 4)) hiss(0.2, 'lowpass', 1800, 160, 0.5); let n = 0;
  aLos(f.x, f.z, 1.9, (o, ux, uz) => { o.brasa = paso; n += efecto(o, dano, ux * 7, uz * 7); if (!o.dead) o.brasa = 0; }); if (n) pop(f.x, 1.8, f.z, n, '#ffa14a', 20);
}
// Third Eye: dead who are not there. They walk like the others, but no ring marks them, and a touch undoes them.
function espantos(dt) {
  if ((mj.espantoT = (mj.espantoT ?? 3) - dt) <= 0) { mj.espantoT = 9 + rng() * 5; const a = rng() * TAU, cuad = Math.floor(rng() * 3), n = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) { const b = a + (i - n / 2) * 0.24, x = me.x + Math.sin(b) * 8.5, z = me.z + Math.cos(b) * 8.5; if (Math.abs(x) < HALF - 1 && Math.abs(z) < HALF - 1) foe('z', x, z, { hp: 1e9, max: 1e9, r: 0.001, hr: 0.001, espanto: true, rise: 0, cuad, sp: 1.15 }); } }
  for (const f of foes) if (f.espanto && !f.dead) { f.hr = 0.001; if (near(f) < 1.3) deshacer(f); } // no ring: the fight sets it back every step
}
function deshacer(f) { if (f.dead) return; f.dead = 9; f.st = 'dead'; burst(f.x, 1, f.z, 22, 1.8, [0.9, 0.6, 1.8], 0.26, 3, 0.8, -1); if (every('espanto', 8)) hiss(0.3, 'bandpass', 1400, 500, 0.2, 3); f.y = -9; }

// ---- What flies, turns and lies on the ground -------------------------------------------------------
// Flat and loud, with ink round it: this opacity is the signature motor.js reads as "a colour as it is". A motor that does not read it draws it plain.
const plano = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.NoBlending, opacity: -121 });
const bandada = (partes, caben, mat = plano) => { const m = instanced(geo(partes), mat, caben, false); let n = 0; if (mat === plano) { const a = m.geometry.attributes.color.array; for (let i = 0; i < a.length; i++) a[i] = Math.pow(a[i], 0.4545); } scene3.add(m); m.count = 0;
  const b = { vacia() { n = 0; return b; }, lista() { m.count = n; m.instanceMatrix.needsUpdate = true; return b; },
    pon(x, y, z, yaw = 0, pitch = 0, roll = 0, sx = 1, sy = sx, sz = sx) { if (n < caben) m.setMatrixAt(n++, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')), _s.set(sx, sy, sz))); } }; return b; };
const COSAS = {
  llama: bandada([P('cone', [0.3, 0.52, 0.3], [0, 0.25, 0], '#ffb000'), P('ball', [0.32, 0.32, 0.32], [0, 0, 0], '#ffb000'), P('ball', [0.2, 0.26, 0.2], [0.05, 0.02, 0.09], '#fff6b8')], 170),
  velon: bandada([P('cyl', [0.3, 0.8, 0.3], [0, 0, 0], '#fff0cf'), P('cyl', [0.32, 0.2, 0.32], [0, -0.1, 0], '#a24bff'), P('cone', [0.3, 0.58, 0.3], [0, 0.72, 0], '#ff8a1a'), P('ball', [0.24, 0.3, 0.24], [0, 0.56, 0], '#ffe14d')], 4),
  mocha: bandada([P('box', [0.36, 0.1, 1.2], [0, 0, 0.35], '#c9d6ff'), P('box', [0.5, 0.1, 0.4], [0.05, 0, 0.92], '#c9d6ff'), P('box', [0.1, 0.12, 1.5], [0.2, 0.01, 0.45], '#ffffff'), P('box', [0.2, 0.15, 0.48], [0, 0, -0.46], '#b5622a')], 4), // flat side up, or from above it is a thread
  chancleta: bandada([P('box', [0.56, 0.13, 1.2], [0, 0, 0], '#2f9bff'), P('box', [0.5, 0.05, 1.1], [0, 0.08, 0], '#5ff0ff'), P('box', [0.5, 0.1, 0.13], [0, 0.17, 0.18], '#fff3d6', [0, 0.5, 0]), P('box', [0.5, 0.1, 0.13], [0, 0.17, 0.18], '#fff3d6', [0, -0.5, 0])], 2),
  charco: bandada([P('cyl', [2, 0.03, 1.7], [0, 0, 0], '#6b2f1c'), P('cyl', [1.4, 0.04, 1.1], [0.1, 0.005, -0.1], '#a8521f'), P('cyl', [0.5, 0.05, 0.2], [-0.3, 0.01, 0.3], '#ffb52a')], 16),
  haz: bandada([P('box', [1, 1, 1], [0, 0, 0], '#ffe27a')], 8, glowMat),
  chispa: bandada([P('box', [1, 1, 1], [0, 0, 0.5], '#9fe8ff')], 60, glowMat),
};
function gira(cosa, n, R, vel, alto, dano, cada, giro) { // things in orbit; each body is touched once in so many steps
  for (let i = 0; i < n; i++) { const a = mj.giro * vel + i / n * TAU, x = me.x + Math.sin(a) * R, z = me.z + Math.cos(a) * R; cosa.pon(x, alto, z, a + giro, 0, 0, 1.15);
    aLos(x, z, 0.55, (f, ux, uz) => { if (tickN < (f.giroT || 0)) return; f.giroT = tickN + cada; efecto(f, dano, ux * 6, uz * 6); burst(f.x, 1.1, f.z, 3, 4, TINT.gold, 0.09, 3); }); }
}
function chancletazo(dt) { // out to the nearest, and back
  const o = POR_ID.chancleta, c = mj.chancla;
  if (!c) { if ((mj.chanclaT -= dt) > 0) return; let f = null, bd = 9; for (const v of foes) { if (!alive(v) || v.hid || v.espanto) continue; const d = near(v); if (d < bd) { bd = d; f = v; } } if (f) { mj.chancla = { x: me.x, z: me.z, f, t: 0, vuelve: false, ya: new Set() }; sfx.swing(); } return; }
  const a = c.vuelve ? me : c.f, dx = a.x - c.x, dz = a.z - c.z, d = Math.hypot(dx, dz) || 0.01, st = Math.min(d, 21 * dt); c.t += dt; c.x += dx / d * st; c.z += dz / d * st;
  aLos(c.x, c.z, 0.6, f => { if (c.ya.has(f)) return; c.ya.add(f); const n = efecto(f, o.v, dx / d * 9, dz / d * 9); pop(f.x, 2.1, f.z, n, '#7fd4ff', 21); sfx.cut(1); burst(f.x, 1.1, f.z, 5, 4, TINT.gold, 0.1, 3); });
  if (!c.vuelve && (d < 0.6 || c.t > 0.8 || c.f.dead)) { c.vuelve = true; c.ya.clear(); } else if (c.vuelve && d < 0.9) { mj.chancla = null; mj.chanclaT = o.cada; return; }
  COSAS.chancleta.pon(c.x, 1.15, c.z, c.t * 20, 0.35, 0, 1);
}
function cosasPaso(dt) {
  for (const k of ['velon', 'mocha', 'chancleta', 'charco', 'haz', 'chispa']) COSAS[k].vacia(); mj.giro += dt;
  if (tengo('velones')) gira(COSAS.velon, POR_ID.velones.n, 2.1, 2.5, 1.0, POR_ID.velones.v, 26, 0);
  if (mj.cuenta.hierro >= 4) gira(COSAS.mocha, 2, 2.9, -3.3, 1.1, 19, 24, -Math.PI / 2);
  if (tengo('chancleta') || mj.chancla) chancletazo(dt);
  for (const q of mj.charcos) { q.t -= dt; const s = Math.min(1, (5 - q.t) * 5, q.t * 2); COSAS.charco.pon(q.x, 0.05, q.z, q.yaw, 0, 0, s, 1, s); if (tickN % 6 === 0) aLos(q.x, q.z, 1, f => lento(f, POR_ID.melao.v, 0.25)); } mj.charcos = mj.charcos.filter(q => q.t > 0);
  for (const q of mj.fuegos) { q.t -= dt; const a = vr() * TAU, r = Math.sqrt(vr()) * 0.9; spark(q.x + Math.sin(a) * r, 0.1, q.z + Math.cos(a) * r, 0, 2 + vr() * 2, 0, 0.35, 0.15, vr() < 0.6 ? TINT.ember : TINT.gold, -1); if (tickN % 15 === 0) aLos(q.x, q.z, 1.05, f => efecto(f, q.d * 0.25)); } mj.fuegos = mj.fuegos.filter(q => q.t > 0);
  for (const q of mj.haces) { q.t -= dt; const w = 0.75 * Math.max(0, q.t / 0.34); COSAS.haz.pon(q.x, 6, q.z, 0.8, 0, 0, w, 12, w); } mj.haces = mj.haces.filter(q => q.t > 0);
  for (const q of mj.rayos) { q.t -= dt; let x = q.x, z = q.z, y = 1.2; for (let i = 1; i <= 4; i++) { const k = i / 4, j = i < 4 ? 0.55 : 0, X = lerp(q.x, q.X, k) + (vr() - 0.5) * j, Z = lerp(q.z, q.Z, k) + (vr() - 0.5) * j, Y = 1.2 + (vr() - 0.5) * j, l = Math.hypot(X - x, Z - z) || 0.01; COSAS.chispa.pon(x, y, z, Math.atan2(X - x, Z - z), -Math.atan2(Y - y, l), 0, 0.09, 0.09, l * 1.08); x = X; y = Y; z = Z; } } mj.rayos = mj.rayos.filter(q => q.t > 0);
  for (const k of ['velon', 'mocha', 'chancleta', 'charco', 'haz', 'chispa']) COSAS[k].lista();
}
function males(dt) { // what they have on them: the slowness and the fire
  const toca = tickN % 15 === 0, salmuera = tengo('salmuera') * POR_ID.salmuera.v, propio = typeof amarrar !== 'function'; // the fight slows them itself; an older one does not
  for (const f of foes) { if (f.dead || f.rise > 0) continue;
    if (f.frenoT > 0) { if (propio) { f.frenoT -= dt; if (f.st === 'walk') { f.x -= (f.x - f.px - f.kx * dt * 1.12) * f.frenoK; f.z -= (f.z - f.pz - f.kz * dt * 1.12) * f.frenoK; } }
      if (vr() < 0.05) spark(f.x + (vr() - 0.5) * 0.6, 0.4 + vr(), f.z + (vr() - 0.5) * 0.6, 0, 0.4, 0, 0.4, 0.09, SALINO, 2); if (toca && salmuera && !f.espanto) efecto(f, salmuera * 0.25); }
    if (f.ardeT > 0) { f.ardeT -= dt; if (vr() < 0.2) spark(f.x + (vr() - 0.5) * 0.5, 0.6 + vr(), f.z + (vr() - 0.5) * 0.5, 0, 2.4, 0, 0.35, 0.13, TINT.ember, -1); if (toca && !f.espanto) efecto(f, f.ardeD * 0.25); } }
}

// ---- The wage: every body lets go of its flame, and it comes to him ----------------------------------
function sueltaJornal({ f }) {
  if (f.espanto) return; const v = JORNAL[f.k] || 1, n = f.k === 'z' ? 1 : f.k === 'c' ? 4 : 9;
  for (let i = 0; i < n; i++) { if (mj.llamas.length >= JORNAL.caben) { mj.llamas[Math.floor(vr() * mj.llamas.length)].v += v / n; continue; } const a = vr() * TAU, s = n > 1 ? 4 : 1.6; mj.llamas.push({ x: f.x, y: 1, z: f.z, vx: Math.sin(a) * s, vy: 3.4 + vr() * 1.6, vz: Math.cos(a) * s, t: 0, v: v / n, s: n > 1 ? 1.35 : 1 }); }
}
function vuelan(dt) {
  COSAS.llama.vacia();
  for (const l of mj.llamas) { l.t += dt; const t = l.t - JORNAL.espera;
    if (t < 0) { l.x += l.vx * dt; l.y += l.vy * dt; l.z += l.vz * dt; l.vy -= 9 * dt; }
    else { const dx = me.x - l.x, dy = 1.1 - l.y, dz = me.z - l.z, d = Math.hypot(dx, dy, dz) || 0.01, st = (6 + JORNAL.tira * t) * dt; if (d < 0.5 + st) { l.fin = true; cobrar(l.v); continue; } l.x += dx / d * st; l.y += dy / d * st; l.z += dz / d * st; if (vr() < 0.12) spark(l.x, l.y, l.z, 0, 0.3, 0, 0.25, 0.09, TINT.gold, 0); }
    COSAS.llama.pon(l.x, l.y, l.z, l.t * 5, 0, 0, l.s * Math.min(1, l.t * 9), l.s * (0.9 + Math.sin(l.t * 40 + l.x) * 0.25) * Math.min(1, l.t * 9)); }
  mj.llamas = mj.llamas.filter(l => !l.fin); COSAS.llama.lista();
}
function cobrar(v) { if (horde.dying || state.won) return; me.xp += v * me.mods.xp; mj.brilla = 1; sfx.jornal(); while (me.xp >= xpSiguiente()) subir(); }
function subir() {
  me.xp -= xpSiguiente(); me.nivel++; mj.fiado = false; mj.barra = 0; mj.pulso = 1; horde.did.nivel = true; curar(SUBIR.vida); events.push({ step: tickN, what: 'nivel' });
  mj.elecciones.push({ nivel: me.nivel, guali: GUALI.niveles.includes(me.nivel) }); if (mj.abre > 0) return; // two at once: one burst, then two hands
  mj.abre = SUBIR.luz; me.grace = Math.max(me.grace, SUBIR.luz + 0.2); sfx.nivel(); shake(0.35); blastLight(me.x, me.z, 34);
  for (const [r, y] of [[SUBIR.radio * 0.6, 0.2], [SUBIR.radio * 0.35, 0.9]]) arc({ x: me.x, z: me.z, y, yaw: 0, r, deg: 180, inner: 0.78, tint: TINT.gold, life: 0.34, grow: 0.9, soft: 1 });
  burst(me.x, 0.5, me.z, 44, 6, TINT.gold, 0.11, 9, 0.8, 10); aLos(me.x, me.z, SUBIR.radio, (f, ux, uz) => { const w = SUBIR.empuje / Math.sqrt(f.m); f.kx += ux * w; f.kz += uz * w; });
}

// ---- The step ---------------------------------------------------------------------------------------------
function pasoMejoras(dt) {
  dentro = 0; if (horde.dying || state.won) { mj.elecciones = []; mj.abre = 0; }
  if (mj.vivos) Object.assign(me.mods, modsDe(mj.defs, true));
  let caben = 14; for (const c of mj.cola) { c.t -= dt; if (c.t <= 0 && caben > 0) { caben--; c.hecho = true; c.fn(); } } mj.cola = mj.cola.filter(c => !c.hecho); // no more than so many a step
  // the passives of each class, seen from outside: a perfect reload, the ovation going off, the nine testimonies
  if ((me.velozT || 0) > mj.veloz + 0.05) avisar('perfecta'); mj.veloz = me.velozT || 0;
  if (mj.presion - (me.presion || 0) > 60) avisar('ovacion'); mj.presion = me.presion || 0;
  if (!!me.gratis !== mj.gratis) { mj.gratis = !!me.gratis; avisar(mj.gratis ? 'testimonios' : 'gasta'); }
  cosasPaso(dt); males(dt); vuelan(dt);
  mj.barra += (clamp(me.xp / xpSiguiente(), 0, 1) - mj.barra) * Math.min(1, 12 * dt); mj.brilla = Math.max(0, mj.brilla - dt * 4); mj.pulso = Math.max(0, mj.pulso - dt * 1.6);
  if (mj.abre > 0 && (mj.abre -= dt) <= 0) abrir();
}

// ---- The hand: what is offered, and what is not -------------------------------------------------------------
const puede = o => !o.fuera && o.r !== 'guali' && tengo(o.id) < o.max && (!o.cls || o.cls === me.cls) && o.no !== me.cls && (!o.si || o.si());
function porPeso(l, peso) { const w = l.map(peso); let k = rng() * w.reduce((a, b) => a + b, 0); const i = w.findIndex(v => (k -= v) < 0); return l[i < 0 ? l.length - 1 : i]; }
const una = l => porPeso(l, o => etiquetas(o).some(t => mj.cuenta[t]) ? MANO.afin : 1); // what goes with what he carries, a little more often
function repartir(nivel) {
  const mano = [], extra = tengo('quiniela') * MANO.suerte + mj.secas * MANO.seca, sirven = (...r) => OBJETOS.filter(o => r.includes(o.r) && puede(o) && !mano.includes(o)), pon = l => { if (l.length) mano.push(una(l)); };
  if (nivel === 2) mano.push(POR_ID.colador); else if (nivel === 3) pon([POR_ID.casabe, POR_ID.bacalao].filter(puede)); // cooldown and life come first
  if (MANO.reliquias.includes(nivel)) pon(sirven('reliquia')); else if (mj.secas >= MANO.secas) pon(sirven('rara', 'reliquia'));
  while (mano.length < 3) {
    const P = MANO.peso, w = { comun: P.comun, rara: P.rara + extra, reliquia: P.reliquia + extra * 0.4, clase: P.clase, pacto: nivel >= MANO.pactoDesde && !mano.some(o => o.r === 'pacto') ? P.pacto : 0 }, r = porPeso(Object.keys(w), k => w[k]);
    let l = sirven(r); if (!l.length) l = sirven('comun', 'rara', 'reliquia', 'clase'); if (!l.length) { mano.push(POR_ID.agua); break; } pon(l);
  }
  for (let i = mano.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [mano[i], mano[j]] = [mano[j], mano[i]]; }
  mj.secas = mano.some(o => o.r === 'rara' || o.r === 'reliquia') ? 0 : mj.secas + 1; return mano.map(o => o.id);
}
const ofertaGuali = nivel => ['mov', 'fue', 'int'].map(fam => OBJETOS.find(o => o.fam === fam && o.grado === GUALI.niveles.indexOf(nivel) + 1).id);

// ---- The printing press: flat inks, a dot pattern and a plate slightly out of register --------------------------
const TINTAS = { k: TINTA, b: CREMA, c: '#e3b98a', w: '#ffffff', g: ORO, G: '#d97a00', y: '#fff08a', o: '#ff6a13', r: '#e8203c', R: '#ff1a1a', m: '#b5622a', M: '#6b2f1c', v: '#2fc75a', V: '#0e7a52',
  a: '#2f86ff', A: '#1c3fb8', t: '#35e0d8', p: '#a24bff', P: '#5a1fb0', f: '#ff4fb8', h: '#aeb9e8', H: '#5d68b0', l: LIMA };
// Three inks each, from dark to light. The tag colours the picture; the rarity, the frame.
const PLANCHA = { fuego: ['#c2183a', '#ff5a1f', '#ffc83a'], sal: ['#1b78d8', '#3fd0ff', '#f2fdff'], hierro: ['#3a3fc4', '#7486ff', '#d3daff'], ron: ['#d96a00', '#ffb000', '#fff08a'], rezo: ['#7422d6', '#bb66ff', '#ffd6ff'], '': ['#0b7a5c', '#25bd78', '#cdf76a'],
  pacto: ['#1c0312', '#8a0012', '#ff1a1a'], mov: ['#07505c', '#17b8b0', '#9dfff0'], fue: ['#7a2408', '#f0651a', '#ffd08a'], int: ['#3c1580', '#9a4dff', '#f0ccff'] };
const RAREZAS = { comun: ['Común', '#0a8a86', '#1fd1ba', '#c4fff2'], rara: ['Rara', '#a80f74', '#ff45b5', '#ffd0ee'], reliquia: ['Reliquia', '#d97a00', ORO, '#fff5b0'], clase: ['', '', '', ''], pacto: ['Pacto', '#8a0010', '#ff1a1a', '#ffc4b8'], guali: ['', '#4c7a00', LIMA, '#efffb0'] };
const HEROES = { gold: ['#c97a00', '#ffc21a', '#fff5b0'], green: ['#0f8a3c', '#35e06a', '#d3ffd9'], violet: ['#5a1fc0', '#a05cff', '#e8d4ff'], blue: ['#1546c9', '#3d93ff', '#d0e8ff'] };
const CORTO = { sword: 'Aguesto', archer: 'Rudecindo', heavy: 'La Masa', mage: 'El Gurú' }; // as they are called on the card's tab
const tintasDe = o => (o.r === 'clase' ? HEROES[FICHAS[o.cls].color] : RAREZAS[o.r].slice(1));
const SELLOS = { fuego: '...x/..xx/..xxx.x/.xxxxxx/.xx.xxx/.x...xx/.xx..x/..xxxx', sal: '...x/..xxx/.xx.xx/xx...xx/.xx.xx/..xxx.x/...x.xxx/......x', hierro: 'xx....xx/xx....xx/xx....xx/xx....xx/xxx..xxx/.xxxxxx/..xxxx', ron: '...xx/...xx/...xx/..xxxx/.xxxxxx/.x....x/.xxxxxx/.xxxxxx', rezo: '...xx/...xx/.xxxxxx/.xxxxxx/...xx/...xx/...xx/...xx' };
const DIBUJOS = {
  casabe: '/.....cccccc/...ccbbbbbbcc/..cbbbbmbbbbbc/.cbbbbbbbbbmbbc/.cbmbbbbGbbbbbc/cbbbbbGbbbbbbbbc/cbbbbbbbbbbGbbbc/cbbGbbbbmbbbbb/cbbbbbbbbbbbb.cc/cbbbmbbbbbbb.cbc/.cbbbbbGbbb.cbbc/.cbGbbbbbb.cbbG/..ccbbbbb.cbbc/....cccc.cccc',
  colador: '/.hhhhhhhhhh/hwwwwwwwwwwhmmmm/.hhhhhhhhhhhMMMM/.bbbbbbbbbbc/.bbbbbbbbbbc/.bbbbbbbbbcc/..mbbmbbmbc/..mmmmmmmmM/..mMmmmmmmM/...MmmmmMM/...MMmmmM/....MMMMM/.....MMM/......M/......M',
  pesa: '/......hhhh/.....hh..hh/.....h....h/.....hh..hH/....hhhhhhhH/...hwhhhhhhhH/..hbbbbbbbbbbH/..hbrrrbbrrrbH/..hbrbrbbrbrbH/..hbrrrbbrbrbH/.hhbrbrbbrbrbHH/.hhbrrrbbrrrbHH/.hhbbbbbbbbbbHH/.HHHHHHHHHHHHHH',
  lima: '.............hh/............hwHh/...........hwHhH/..........hwHhH/.........hwHhH/........hwHhH/.......hwHhH/......hwHhH/.....hwHhH/....hwHhH/...gghhH/..mgggH/.mrmgg/mmmM/mrM/.M',
  montante: '...........y..y/.........o..yy/..........oyyyo/.........yoywyyy/........rr.yyyo/.......rrrroy.y/......rbbrr.o/.....rrbbrr/....grrrrr/...grrrrr/...ogrrr/...oogg/....om/...m/..m/.m',
  guira: '/....gggggggg/...gwwwwwwwwg/...hhhhhhhhhH/...hHhHhHhHhH..m/...hhhhhhhhhH..m/...hhHhHhHhhH.mm/...hhhhhhhhhH.m/...hHhHhHhHhHmm/...hhhhhhhhhHrr/...hhHhHhHhhHrr/...hhhhhhhhhHr/...hHhHhHhHhH/...ggggggggGG/....GGGGGGGG',
  tenis: '//.........bbbb/........baaaab/........bawaab/.......bawaaab/......bwaaaaab/.....bawaaaaab/...bbaawaaaarb/.bbaaaaaaaarrb/baaaarraaarrab/baaaaarrrrraab/bbbbbbbbbbbbbbb/bcbbcbbcbbcbbcb/.bbbbbbbbbbbbb',
  trompo: '.......bb/......b..b/.......bb/......MMMM/...rrrrrrrrrr/..rwrrrrrrrrrr/..gggggggggggg/..yyyyyyyyyyyg/..oooooooooooo/...rrrrrrrrrr/....gggggggg/.....oooooo/......rrrr/.......hH/.......hH/........H',
  chichigua: '.......rg/......rrgg/.....rrrggg/....rrrrgggg/...rrrrrggggg/..mmmmmmmmmmmm/...aaaaavvvvv/....aaaavvvv/.....aaavvv/......aavv/.......av/.......b/.....ffb/......fbff/........bf/.......b',
  abanico: '/..pppppppppppp/.pbbbbbggbbbbbp/.pbbbbbggbbbbbp/.pbbbggggggbbbp/.pbbbggggggbbbp/.pbbbbbggbbbbbp/.pbbbbbggbbbbbp/.pbbbbbggbbbbbp/.pbaaaabbaaaabp/.pbbbbbbbbbbbbp/..pppppmmppppp/.......mM/.......mM/.......mM/.......mM',
  guarapo: '...........vvV/..........vvV/..........vV/..wwwwwwwvvVww/..w.bbbbvvVb.w/..wbyybbvVybbw/..wyyyyyyyyyyw/..wyyyyyyyyygw/..wyvyyyyyyygw/...wyyyyyyygw/...wyyyvyyygw/...wyyyyyyggw/...wyyyyygggw/....wgggggGw/....wwwwwwww',
  zinc: '/.hhH.hhH.hhH.hh/.hhH.hhH.hhH.hh/.hwH.hwH.hwH.hw/.hwH.hwH.hwH.hw/.hhHhhhHhhhHhhh/.HhHhHhHhHhHhHh/.hhHhhhHohhHhhh/.hwHhhhHoohHhwh/.hwHhhhHmohHhwh/.hhHohhHmhhHhhh/.hhHoohHhhhHhhh/.HhHhHhHhHhHhHh/.hhH.hhH.hhHohh/.hhH.hhH.hhHo.h/..hH..hH..hH',
  espuela: '..............b/............bbc/...........bbc/..........bbbc/.........bbbc/........bbbbc/.......bbbbc/......bbbbc/....MMMMMM/...rrrrrrrr/...rrggggrr/...rrgrrgrr/...rrggggrr/...rrrrrrrr/....rr..rr/....rr..rr',
  jabon: '...........tt/..tt......twwt/.twwt.....twwt/.twwt......tt/..tt..tt/......tt/....gggggggggg/...gyyyyyyyygG/..gyyyyyyyygGG/.gggggggggggGG/.ggGGgGgGGggGG/.gGgggGgGgGgGG/.ggGGgGgGGggG/.gggggggggggG/.GGGGGGGGGGG',
  ficha: '/.....GGGGGG/...GGyyyyggGG/..GyygggggggGG/..GyggMMMMgggG/.GyggMggggMgggG/.GygMgg..ggMggG/.GygMg....gMggG/.GggMg....gMggG/.GggMgg..ggMggG/.GgggMggggMgggG/..GgggMMMMgggG/..GGgggggggGGG/...GGggggggGG/.....GGGGGG',
  alcoholado: '.......MM/.......mM/.......vv/.......vV/......vvvV/.....vvvvvV/....vvtvvvvV/....vtvvvvvV/....bbbbbbbb/....baaaaaab/....bbbffbbb/....baaaaaab/....bbbbbbbb/....vtvvvvvV/....VVVVVVVV',
  bacalao: '/w......w......w/...cccc/..cbbbbcc....cc/.cbkbbbbbc..cbbc/cbbbbbbbbbccbbbc/cbbccbbcbbbbbbc/.cbbbbbbbbbbbbc/cbbccbbcbbbbbbbc/cbbbbbbbbbccbbbc/.cbbbbbbbc..cbbc/..cbbbbcc....cc/...cccc/..w.....w....w/....w......w',
  vale: '/..bbbbbbbbbb/..bbbbbbbbbbc/..baaaaabbbbcc/..bbbbbbbbbbbb/..baaaaaaaabbb/..bbbbbbbbbbbb/..baaaaaaabbbb/..bbbbbbrrrrbb/..baaabrrbbrrb/..bbbbbrbrrbrb/..baaabrbrrbrb/..bbbbbrrbbrrb/..bbbbbbrrrrbb/..c.cc.cc.cc.c',
  quiniela: '/.ff.ff.ff.ff.ff/.ffffffffffffff/.fbbbbbbbbbbbbf/.fbaaabbbaaabbf/.fbababbbbbabbf/.fbababbbbabbbf/.fbababbbbabbbf/.fbaaabbbbabbbf/.fbbbbbbbbbbbbf/.fggggggggggggf/.ffffffffffffff/.ffbffbffbffbff/.ff.ff.ff.ff.ff',
  caneca: '.......GG/......gggG/......gggG/.....hhhhhH/....hhhhhhhH/...hhwhhhhhhH/...hwhhhhhhhH/...hwhrrrrhhH/...hhhrbbrhhH/...hhhrbbrhhH/...hhhrrrrhhH/...hhhhhhhhhH/...hhhhhhhhhH/...hhhhhhhhHH/....HHHHHHHH',
  tirapiedras: '/.MMM........MMM/.MmMrr....rrMmM/.MmM..r..r..MmM/.MmMM..hh..MMmM/..MmM.hwhh.MmM/..MmMM.hh.MMmM/...MmmM..MmmM/....MmmMMmmM/.....MmmmmM/......MmmM/......MggM/......MmmM/......MggM/......MmmM/......MMMM',
  clavo: '/...hhhhhhhhh/..hwwwwwwhhhH/..hhhhhhhhhHH/...HHHHHHHHH/.....hwhH/.....hwhH/.....hwhH/.....hwhH/.....hwoH/.....hohH/.....hwhH/.....hwhH/......hhH/......hH/.......H',
  jumiadora: '.......o/......oyo/......oyo/.....oywyo/.....oywyo/......oyo/......HHH/.....hhhhh/...hhhhhhhhH/...hwhhhhhhHhh/...rrrrrrrrr..h/...rbbrbbrbr..h/...rrrrrrrrrhh/...hwhhhhhhH/...HHHHHHHHH',
  tripleta: '/.....rrrrrr/....rrbbbbrr/....rbbrrbbr/....rbbrrbbr/....rrbbbbrr/.....rrrrrr/.aaaaaa..gggggg/aabbbbaaggbbbbgg/abbaabbagbbggbbg/abbaabbagbbggbbg/aabbbbaaggbbbbgg/.aaaaaa..gggggg',
  cable: '.........y/......y..yy..y/.......yywwyy/......yywwwyyy/........ywwy/.......oy.yy.y/......oo...y/.....oo/....aao/...aaaA/..aaaA/..aaA/..aaaA/...aaaaaaA/....aaaaaaaaaA/........aaaaaaaA',
  navajita: '/..hhhhhhhhhhhh/.hwwwwwwwwwwwwh/.hhhhhhhhhhhhhH/.hhhkkhhhhkkhhH/.hhkkkkkkkkkkhH/.hhhkkhhhhkkhhH/.hhhhhhhhhhhhhH/.hwwwwwwwwwwwwH/..HHHHHHHHHHHH/.......b/......b/....ffb.ff/......bff/.......b...ff/........bbbb',
  fotuto: '..........bb/.........bffb/........bfccfb/.......bfcbbcfb/......bbfcccfbb/....bbbbbffbbbbb/...bbcbbbbbbcbbb/..bbbbbcbbcbbbbb/.bbbffffffbbbbb/bbbffrrrrffbbb/bbffrrrrrrfbb/bbffrrrrrffb/.bbffrrfffb/..bbbffffb/....bbbbb',
  cafe: '....w....w/.....w....w/....w....w/.....w....w//..bbbbbbbbbb/..bMMMMMMMMbbb/..bbMMMMMMbb..b/..bbbbbbbbbb..b/..bbbappabbb..b/..bbappppabbbb/..bbbappabbb/...bbbbbbbb/....bbbbbb/.cccccccccccc/..cccccccccc',
  vitilla: '.............mm/............mmmM/...rrr.....mmmM/..rbbbr...mmmM/.rbgggbr.mmmM/.rbgggbrmmmM/.rbgggbmmmM/..rbbbmmmM/...rrmmmM/....mmmM/...mmmM/..bbmM/.bbbb/bbbb/.bb',
  medallita: '...h........h/....h......h/.....h....h/......h..h/.......gg/.....gggggg/...ggttttttgg/...gttyyyyttg/..gttybbbbyttg/..gtyabbbbaytg/..gtaaabbaaatg/..gtaaafbaaatg/...gaaabbaaag/...ggaaaaaagg/.....gggggg',
  sal: '/......www/....wwwwwww/...wwtwwwwtw/..wwwwwwtwwwww/.mmmmmmmmmmmmmm/..mmmmmmmmmmmm/.ccccccccccccccc/.ccaaaccaccaccc/.ccacccacacaccc/.ccaaacaaacaccc/.ccccacacacaccc/.ccaaacacacaaac/.cccccccccccccc/..mmmmmmmmmmmm',
  cartucho: '/.....wtwwtw/....wwwtwwww/....rrrrrrrr/....rfrrrrrr/....rfrbbbrr/....rfrbrrrr/....rfrbbbrr/....rfrrrbrr/....rfrbbbrr/....rrrrrrrr/....gggggggg/....gyggggGG/....gyggggGG/...gggggggggG/...GGGGGGGGGG',
  salmuera: '/....mmmmmmmm/....MMMMMMMM/...wwwwwwwwww/...w.bbbbbb.w/...wttttttttw/...wtwttttttw/...wtttttttaw/...wttvvttaaw/...wtvvvvttaw/...wttvvttaaw/...wtwttttaaw/...wwwtwwtwaw/...wwwwwwwwww/....wwwwwwww',
  punado: '...........MMMM/.........MMmmmmM/.......MMmmmmmmM/.....MMmmmmmmmM/....MmmmmmmmMM/...MmmMmmMmM/...MmMmmMmmM/...MMwMMwMM/...w..w..w/....w..w/..w..w...w/.....w.w/...w....w.w/....wwwwww/..wwwtwwtwww/.wwtwwwwwwwtww',
  melao: '/......mmmm/......MMMM/....cccccccc/...cMMMMMMMMc/...cMMMMMMMMc/...cMoMMMMMMc/...cMoMMMMMMccc/...cMoMMMMMMc..c/...cMMMMMMMMccc/...cMMMMMMMMc/....cccMMccc/.......MM/...MMMMMMMMMM/..MMooMMMMMMMM/...MMMMMMMMMM',
  anafe: '......o...o/.....oy..oyo/...o.oyo.oyo/...oooyyooyoo/..hhhhhhhhhhhh/..hoMooMoMooMH/..hhhhhhhhhhhH/...hhhhhhhhhH/...hhHHHHHHhH/...hhHoyyoHhH/...hhHHHHHHhH/....hhhhhhhH/....HHHHHHHH/...HH......HH',
  tea: '.........o/........oo..o/.......oyo.oo/.......oyyooo/......ooyyyo/......oyywyo/.......yyyo/......mmyo/.....mmMo/....mmM/...mmM/..mmM/.mmM/mmM/mM',
  tubano: '.....b/......b....b/.....b......b/....b......b/.....b....b/......b....b//.MMMMMMMMMMMM/MmmmmrrgmmmMoo/MmmmmrrgmmmMoyo/MmMmmrrgmMmMoyo/MmmmmrrgmmmMoo/.MMMMMMMMMMMM',
  reloj: '......gggg/.....g....g/......gggg/.......GG/....gggggggg/...ggbbabbgg/..ggbbbkbbbbgg/..gbbbbkbbbbbg/..gabbbkbbbbag/..gbbbbkrrrbbg/..gbbbbbbbbbbg/..ggbbbbbbbbgg/...ggbbabbgg/....GGGGGGGG',
  tresgolpes: '//....bbbbbbbb/..bbbbbbbbbbbb/.bbyyybbbrrrbbb/.byyyyybbrfrrbb/bbyyyyybrrfrrbbb/bbbyyybbbrrrbbbb/bbbbbbbwwwwbbbbb/bbgggbwwoowwbbbb/bbgggbwooyowbbbb/.bgggbwwoowwbbb/.bbbbbbwwwwbbbb/..cbbbbbbbbbbc/....cccccccc',
  palo: '/....cccccccc/...cbbbbbbbbc/...MccccccccM/...MrMmmmmMrM/...MmrMmmMrmM/....MmrMMrmM/....MmmrrmmM/....MmrMMrmM/....MgggggggM/....MmmmmmmmM/.....MmmmmM/.....MmmmmM/.....MmmmmM/.....MMMMMM',
  azabache: '.......gg/......g..g/.......gg/.......rr/......rrrr/.......rr/.....pPPPPP/....pPkkkkPP/...pPkwwkkkkP/...pPkwkkkkkP/...pPkkkkkkkP/...pPkkkkkkkP/....pPkkkkPP/.....PPPPPP',
  velones: '....o......o/...oyo....oyo/...oyo....oyo/....y......y/....k......k/...bbb....aaa/..bbbbb..aaaaa/..bbbbc..aaaaA/..bpbbc..agggA/..bpbbc..aagaA/..bpbbc..aagaA/..bbbbc..aaaaA/..bbbbc..aaaaA/..bbbbc..aaaaA/..ccccc..AAAAA',
  chancleta: '..........aaaa/.........atttta/........atttttta/.......atbtttta/......atbbbttta/......abttbbbta/.....atbttttbba/.....atbttttta/....attttttta/....atttttta/...attttta/...attttta/..attttta/..attttta/..atttta/...aaaa',
  cuaderno: '/..rrrrrrrrrr/..rMbbbbbbbbr/..rMbaaaaabbr.g/..rMbbbbbbbbrgg/..rMbaaaabbbgg/..rMbbbbbbbgg/..rMbaaaaagg/..rMbbbbbggr/..rMbaaabkbr/..rMbbbbbbbbr/..rMbaaaaabbr/..rMbbbbbbbbr/..rrrrrrrrrr',
  resguardo: '.....y....y/......y..y/.......yy/......vvvv/.....vvvvvV/....vvvvvvvV/...vvvvggvvvV/..vvvvvggvvvvV/..vvvggggggvvV/..vvvvvggvvvvV/..vvvvvggvvvvV/..vvvvvggvvvVV/...vvvvvvvvVV/....vvvvvVVV/.....VVVVVV',
  radio: '.............h/............h/...........h/..........h/.oooooooooooooo/.obbbbbboyyyyoo/.obkbkbboykkyoo/.obbkbkboyyyyoo/.obkbkbbooooooo/.obbkbkbobobooo/.obkbkbbooooooo/.obbbbbboooooor/.rrrrrrrrrrrrrr/..kk........kk',
  triculi: '......mm/......mm/......tt/......tt/.....tttt/....tttttt/...ttwttttt/...twttttta/...tooooooa/...toyooooa/...toyooora/...tooooora/...tooorrra/...taaaaaaa',
  inversor: '/..r..........a/.rrr........aaa/..rkkkkkkkkkka/...bbbbbbbbbb/...bvvbbbbbbc/...bvvbgggbbc/...bbbbgbbbbc/...bbbbgggbbc/...bttbbbgbbc/...bttbgggbbc/...bbbbbbbbbc/...cccccccccc/..HH.HH.HH.HH',
  mochila: '/......MMMM/.....M....M/....vvvvvvvv/...vvtvvvvvvV/...vtvvvvvvvV/...vvvvvvvvvV/.hhvvvvvvvvvVhh/.hh.gggggggg.hh/.vvvvvvvvvvvvvV/.vVvbbbbbbbbvVV/.vVvbaaabbbbvVV/.vVvbbbbbbbbvVV/.vVvvvvvvvvvvVV/..vvvvvvvvvvvV/..VVVVVVVVVVVV',
  apuntes: '/..rbbbbbbbbbbb/.hrbaaaaaaabbbc/..rbbbbbbbbbbbc/.hrbaaaabyyyybc/..rbbbbbbbbbbbc/.hrbaaaaaabbbbc/..rbbbbbbbbbbbc/.hrbyyyyyyybbbc/..rbbbbbbbbbbbc/.hrbaaaaabbbbbc/..rbbbbbbbmmbbc/.hrbaaabbbmmmbc/..rbbbbbbbbmmbc/...cccccccccccc',
  megafono: '/...........ww/.........wwwb/.......wwwwwb..y/.....wwwrrwwb.y/rrrwwwwrrrwwb/rhrwwwwrrrwwb.yy/rhrwwwwrrrwwb/rrrwwwwrrrwwb.y/..k..wwwrrwwb..y/..kk...wwwwwb/..kkk....wwwb/...kk......w/...kk/....k',
  carnet: '/.....aa..aa/......aaaa/.......aa/..vvvvvvvvvvvv/..vbbbbbbbbbbv/..vbttttbbbbbv/..vbtmmtbAAAbv/..vbtmmtbbbbbv/..vbttttbAAbbv/..vbMMMMbbbbbv/..vbMMMMbAAAbv/..vbbbbbbbbbbv/..vrrrrrrrrrrv/..vvvvvvvvvvvv',
  hielera: '....vv...vv/....vv...vv/...vvvv.vvvv/...vvvv.vvvv/..wtvvwwtvvwt/.aaaaaaaaaaaaaa/.abbbbbbbbbbbba/.aaaaaaaaaaaaaA/..wwwwwwwwwwww/..wwwwaaaawwww/..wwwaawwaawww/..wwwwaaaawwwc/..wwwwwwwwwwwc/..wwwwwwwwwwcc/...cccccccccc',
  abridor: '....gggggg/...gg....gg/...g..gg..g/...gg.gg.gg/....ggGGgg/......gG/......gG/.....mmmm/.....mMMm/.....mMMm/.....mMMm/.....mMMm/.....mMMm/.....mMMm/.....mmmm',
  chorrito: '/..........www/........wwyyyw/......wwyyyyyw/.....wyyyyyyw/....wgggyyww/....wgggww/.....wgw/....g/...gy/...g/...y.g/..g.y/...g.....M/.mmggggmmmmmmM/MMMMMMMMMMMMMMMM',
  campanaring: '......hhhh/......hHHh/...gggggggggg/..gyyggggggggG/.gyyggggggggggG/.gyggggggggggGG/.gyggggGGggggGG/.ggggggGGggggGG/.gggggggggggGGG/..gggggggggGGG/...GGGGGGGGGG/......hhhh/.......rr/......rrrr/.......rr',
  cinturon: '//...M........M/.MMMggggggggMMM/MmMggyyyyyyggMmM/MmMgyyrrrryygMmM/MmMgyrryyrrygMmM/MmMgyrryyrrygMmM/MmMgyyrrrryygMmM/MmMggyyyyyyggMmM/.MMMgggggggGMMM/...M.gGGGGG.M',
  mascara: '/.....pppppp/...pppppppppP/..ppppggppppPP/..pppgyygppppP/.pppppggpppppPP/.pwwwwppwwwwpPP/.pwkkwwwwkkwpPP/.pwwwwppwwwwpPP/.ppppppppppppPP/.pppprrrrrrpppP/..pppr.kk.rppPP/..pppprrrrpppP/...pppppppppPP/....PPPPPPPP',
  modulo: '/..aaaaaaaaaaaa/.aaaaaaaaaaaaaA/.aybbbbbbbbbyaA/.abb..bb.bbbbaA/.abbaabbaabbbaA/.abbaabbaabbbaA/.abbaaaaaabbbaA/.abbbbbbaabbbaA/.abbbbbbaabbbaA/.aybbbbbbbbbyaA/.aaaaaaaaaaaaaA/.agggggggggggaA/.aaaaaaaaaaaaaA/..AAAAAAAAAAAA',
  microfono: '/....hhhhhhh/...hh.....hh/..hh.......hh/..h.........h/.kkk.......kkk/.kpk.......kpk/.kpk.......kpk/.kkk.......kkk/...h/...h.....f/...hh...fff/....hh.fffff/.....hhfffff/........fff',
  cuarzos: '/.......w/......wtt/......wtt....f/.....wtttt..ff/.p...wtttt..fff/.pp..wttta.wfff/.ppp.wttta.wfffp/wpppPwtttaawfffp/wpppPwtttaawfffp/wpppPwtttaawfffp/wpppPwtttaawfffp/.ppPPPttaaAfffp/..mmmmmmmmmmmm/.mMMMMMMMMMMMMm/..MMMMMMMMMMMM',
  contrato: '/..cbbbbbbbbbbc/.cbbbbbbbbbbbbc/..ckkkkbbkkkbc/...cbbbbbbbbc/...ckkkbkkkbc/...cbbbbbbbbc/...ckkkkkbbbc/...cbbbbbbbbc/...cbbbbRRRbc/...ckkbRRfRRc/..cbbbbRfRRRbc/.cbbbbbRRRRRbbc/..cccccRRRRccc/.......RR.RR/.......R...R',
  pluma: '.............ww/...........wwwb/.........wwwwb/........wwwwbb/.......wwwwbb/......wwwwbb/.....wwwwbb/.....wwwbb/....wwwbb/....wwb/...gw/...G/..GR/..RR...RRR/.RRRRRRRRRRR/..RRRRRRRRR',
  extra: '.R............R/.RR...gggg...RR/..RR.gGGGGg.RR/.....gggggg/....gyggggGg/....gyggggGg/...ggygggggGg/...gyggggggGg/...gyggggggGg/..ggyggggggGGg/..gyggggggggGg/.gggggggggggGGg/.RRRRRRRRRRRRRR/......RkkR/.......kk',
  adelanto: '/.........gggg/........gyyygG/........GgggGG/..gggg..gyyygG/.gyyygG.GgggGG/.GgggGG.gyyygG/.gyyygG.GgggGG/.GgggGG.gyyygG/.bbbbbbbbbbbbbb/.bRbbbbbbbbbbRb/.bbRRbbbbbbRRbb/.bbbbRRbbRRbbbb/.bbbbbbRRbbbbbb/.bbbbbbbbbbbbbb',
  seguro: '.......g/.....RRRRRR/...RRRrRRrRRR/..RRRrRRRRrRRR/.RRRrRRRRRRrRRR/.R.RR.RRRR.RR.R/.......gg/.....bbbbbb/....bbbbbbbb/....bkkbbkkb/....bkRbbRkb/....bbbkkbbb/.....bbbbbb/.....bkbkbb/.....bkbkbb',
  moneda: '/..R..gggggg..R/..RRgyyyyyygRR/...Rygggggggg/...gyggggggggG/..gyggRggRgggGG/..gygRRggRRggGG/..gyggggggggGGG/..gygggggggggGG/..gygRggggRggGG/..ggggRRRRgggGG/...ggggggggGGG/...GgggggggGGG/....GGGGGGGG',
  zumbador: '/.....tt/....ttttt/.....tttttt..l/......ttttt.l/kkkk...tttttl/....kkkvvvvll/......vvvvvvvl/......bbvvvvvv/.......bvvvVtt/........vvV..tt/.........V....t/..mmmmmmmmmmmm/.mooommmmmooommm/.mooommmmmooommM/.MMMMMMMMMMMMMMM',
  guinea: '......rr/.....rrr/....hhhh/...hkkkho/...hhkhhoo/....hhh/...kwkkwkk/..kkkkkkkkkk/.kwkkwkkwkkwk/.kkkkkkkkkkkkk/.kkwkkwkkwkkw/.kkkkkkkkkkkk/..kkwkkwkkkk/...kkkkkkkk/.....o...o/....ooo.ooo',
  motor: '/.....rrrrrrrr/....rrrrrrrrrr/..hhhhhhhhhhhhhh/.hHwhhhhhhhhhhhH/.hHwhllhllhllhhH/.hHhhhhhhhhhhhhH/.hHwhllhllhllhhH/..hhhhhhhhhhhhhh/....hhH..hhH/...kkkkkkkkkk/.oo.kk....kk/oyyo/.oo.o//..o',
  toro: '//b............b/bb..........bb/wbb........bbc/.wbb.kkkk.bbc/..wbkkkkkkbc/...kkkkkkkk/..kkkokkokkk/...kkkkkkkk/....kkkkkk/....kHHHHk/....HkHHkH/....HHggHH/.....gHHg/......gg',
  pilon: '/..........mmmm/.........mmmmM/........mmmmM/.......mmmM/......mmmM/.....mmmM/.MMMMmmMMMMMMM/MmoooooooooooomM/.MmmmmmmmmmmmmM/.MmmcmmmmmmmmmM/..MmmcmmmmmmmM/...MmmmmmmmmM/....MmmmmmmM/...MmmmmmmmmM/..MMMMMMMMMMMM',
  quijada: '/.bb/bbbb/bbbbb/.bbbbb/.bbbbb/..bbbbb......w/..bbbbbb..w.wbw/..cbbbbbwwbwbbbb/...cbbbbbbbbbbbb/...ccbbbbbbbbbbc/....ccbbbbbbbbc/.....cccbbbccc/........ccc',
  ojo: '/.....tttttt/...ttwwwwwwtt/..twwwwwwwwwwt/.twwwppppppwwwt/.twwppPPPPppwwt/twwwpPkkkkPpwwwt/twwwpPkwkkPpwwwt/twwwpPkkkkPpwwwt/twwwppPPPPppwwwt/.twwwppppppwwwt/.ttwwwwwwwwwwtt/..tttwwwwwwttt/...aattttttaa/.....aaaaaa',
  bombillo: '..y..........y/...y.yyyyyy.y/....yywwwwyy/...yywwwwwwyy/...ywwoowoowy/yy.ywowoowowy.yy/...ywowoowowy/...yywowwowyy/....yywoowyy/.....ywoowy/.....yywwyy/......hhhh/......HHHH/......hhhh/.......HH',
  voz: '/......MMMM/...MMMMMMMMMM/..M..........M/..M....hh....M/..M....hh....M/..M...hhhh...M/..M...hHHh...M/.hhhhhhhhhhhhhh/hhkkkkkkkkkkkkhh/hkkllkkkkkkllkkh/hkkkkkkkkkkkkkkh/hhkllllllllllkhh/.hHhhHhhHhhHhhH/.hhHhhHhhHhhHhh/..hhhhhhhhhhhh',
  agua: '//...bbbbbbbbbb/...bttttttttb/...btwttttttb/...bbwtttttab/....btttttab/....btttttab/....bttttaab/....bttttaab/.....btttab/.....bttaab/.....bbbbbb',
}; // fin de los dibujos
const PUNTOS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16), punto = (x, y) => PUNTOS[(y & 3) * 4 + (x & 3)];
const lienzo = (w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; return t; };
const guardados = {}, guarda = (k, hace) => (guardados[k] ||= hace());
const estampa = (id, solo) => guarda(id + '|' + (solo || ''), () => { // the drawing with its ink edge, one canvas dot a dot; `solo`: only its shape, in one colour
  const t = lienzo(18, 18), c = t.getContext('2d'), filas = DIBUJOS[id].split('/'), por = fn => filas.forEach((f, y) => [...f].forEach((k, x) => { if (k !== '.') fn(x + 1, y + 1, k); }));
  c.fillStyle = solo || TINTA; por((x, y) => { for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) c.fillRect(x + i, y + j, 1, 1); });
  if (!solo) por((x, y, k) => { c.fillStyle = TINTAS[k]; c.fillRect(x, y, 1, 1); }); return t; });
const sello = (c, tag, x, y, u, color) => { c.fillStyle = color; SELLOS[tag].split('/').forEach((f, j) => [...f].forEach((k, i) => { if (k === 'x') c.fillRect(x + i * u, y + j * u, u, u); })); };
function fondo(tag, clase, w, h) { // the picture's ground, dot by dot: each tag its own print, and a halo so the object stands out
  return guarda(`fondo|${tag}|${clase}|${w}`, () => { const t = lienzo(w, h), c = t.getContext('2d'), T = PLANCHA[tag], rayos = clase === 'reliquia', g2 = gen(w * 7 + tag.length), cx = w / 2, cy = h / 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const b = punto(x, y), alto = h - y, dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.hypot(dx, dy); let v;
      if (tag === 'fuego' || tag === 'pacto' || tag === 'fue') { const f = h * 0.32 + Math.sin(x * 0.42) * 5 + Math.sin(x * 1.13 + 1) * 3; v = alto < f * 0.55 ? 2 : alto < f ? 1 + (f - alto) / (f * 0.45) : 1.05 - (alto - f) / h * 1.5; }
      else if (tag === 'sal') v = alto < 6 + 5 * Math.cos(dx / w * 3) ? 2 : g2() > 0.965 ? 2 : 1.1 - alto / h * 0.55;
      else if (tag === 'hierro') v = (x + y) % 12 < 5 ? 0.25 + alto / h * 0.5 : 1;
      else if (tag === 'ron') { const n = h * 0.42 + Math.sin(x * 0.35) * 1.6; v = Math.abs(alto - n) < 1 ? 2 : alto < n ? ((x * 7 + y * 13) % 41 < 2 ? 2 : 0.35) : 1.05; }
      else if (tag === 'rezo' || tag === 'int') v = Math.floor(Math.atan2(dy, dx) / TAU * 20 + 20) % 2 ? 1 : 0.3 + r / w * 0.5;
      else if (tag === 'mov') v = (y + Math.floor(x / 5)) % 9 < 3 ? 0.4 : 1;
      else v = x % 11 < 3 ? (y + Math.floor(x / 11) * 3) % 9 === 0 ? 2 : 0.35 : 1.02 - alto / h * 0.3;
      let col = T[clamp(Math.floor(v + b * 0.98), 0, 2)];
      if (rayos && r > 14) { const k = Math.floor(Math.atan2(dy, dx) / TAU * 28 + 28) % 2; if (k && b < 1.25 - r / w * 1.5) col = r < 24 && b < 0.5 ? '#ffffff' : '#ffe27a'; }
      if (r < 17 + (b - 0.5) * 4) col = rayos ? '#fff5c4' : clase === 'pacto' ? '#ff1a1a' : T[2]; if (r < 17 && r > 15.4 && !rayos) col = T[0];
      c.fillStyle = col; c.fillRect(x, y, 1, 1); } return t; });
}
function letra(c, s, x, y, px, color, { al = 'center', peso = 'bold', cur = false, borde = 0 } = {}) {
  c.font = `${cur ? 'italic ' : ''}${peso} ${px}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; if (borde) { c.lineJoin = 'round'; c.lineWidth = borde; c.strokeStyle = TINTA; c.strokeText(s, x, y); } c.fillStyle = color; c.fillText(s, x, y); return c.measureText(s).width;
}
function ajusta(c, s, w, px, min, peso = 'bold') { for (; px > min; px--) { c.font = `${peso} ${px}px ${FONT}`; if (c.measureText(s).width <= w) break; } return px; }
function parrafo(c, s, x, y, w, px, alto, color, { cur = false, cifras = CIFRA, al = 'center' } = {}) { // wrapped; the figures stand out. Returns where it ends
  const letraDe = p => `${cur ? 'italic ' : ''}${cifras && /\d/.test(p) ? 'bold' : 'normal'} ${px}px ${FONT}`, mide = p => { c.font = letraDe(p); return c.measureText(p).width; }, hueco = mide(' '), filas = [[]]; let largo = 0;
  for (const p of s.split(' ')) { const m = mide(p); if (largo + m > w && filas[filas.length - 1].length) { filas.push([]); largo = 0; } filas[filas.length - 1].push([p, m]); largo += m + hueco; }
  c.textAlign = 'left'; c.textBaseline = 'middle';
  for (const f of filas) { const l = f.reduce((n, [, m]) => n + m + hueco, -hueco); let at = al === 'left' ? x : x - l / 2; for (const [p, m] of f) { c.font = letraDe(p); c.fillStyle = cifras && /\d/.test(p) ? cifras : color; c.fillText(p, at, y + alto / 2); at += m + hueco; } y += alto; }
  return y;
}
const caja3 = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
const cambios = o => { const a = modsDe(mj.defs), b = modsDe(defsDe(conUno(o.id)).defs); return [].concat(o.mide || []).map(k => { const [n, u] = MEDIDAS[k](a), [, v] = MEDIDAS[k](b); return [n, String(u), String(v)]; }).filter(([, u, v]) => u !== v); };
function conjuntoDe(o) { // the set this card brings nearest: [tag, how many he would have, the step it goes for, whether it gets there]
  let mejor = null; for (const t of etiquetas(o)) { const n = (mj.cuenta[t] || 0) + 1, meta = n <= 2 ? 2 : 4; if (n > 4) continue; const falta = meta - n; if (!mejor || falta < mejor[2] - mejor[1]) mejor = [t, n, meta, falta === 0]; } return mejor;
}
const CW = 300, CH = 484, HUECO = 34, CX = (W - 3 * CW - 2 * HUECO) / 2, CY = 118, VUELO = 30; // VUELO: air round the card on its canvas, for horns and shadow
function pintarCarta(id, i, px = 18) { // px: the letter of the words; it goes down a point at a time until everything fits
  const o = POR_ID[id], q = canvas.width / W, t = lienzo(Math.ceil((CW + VUELO * 2) * q), Math.ceil((CH + VUELO * 2) * q)), c = t.getContext('2d'), [osc, col, cla] = tintasDe(o), n = tengo(id), tag = o.r === 'pacto' ? 'pacto' : etiquetas(o)[0] || '';
  c.scale(q, q); c.translate(VUELO, VUELO); c.imageSmoothingEnabled = false; const M = { comun: 9, rara: 12, reliquia: 14, clase: 14, pacto: 12 }[o.r];
  if (o.r === 'pacto') { c.fillStyle = TINTA; for (let k = 0; k < 11; k++) for (const [y, s] of [[0, -1], [CH, 1]]) { const x = 15 + k * 27; c.beginPath(); c.moveTo(x - 17, y); c.lineTo(x, y + s * (15 + (k % 2) * 7)); c.lineTo(x + 17, y); c.fill(); } } // the edge burns
  caja3(c, 8, 11, CW, CH, 'rgba(9,5,34,.6)'); caja3(c, -4, -4, CW + 8, CH + 8, TINTA); caja3(c, 0, 0, CW, CH, col);
  c.save(); c.beginPath(); c.rect(0, 0, CW, CH); c.clip();
  if (o.r === 'rara') { c.fillStyle = cla; for (let k = 4; k < CW; k += 12) for (const y of [4, CH - 8]) c.fillRect(k, y, 4, 4); for (let k = 16; k < CH - 12; k += 12) for (const x of [4, CW - 8]) c.fillRect(x, k, 4, 4); }
  if (o.r === 'reliquia') { c.fillStyle = cla; for (let k = 0; k < CW; k += 14) for (const [y, s] of [[0, 1], [CH, -1]]) { c.beginPath(); c.moveTo(k, y); c.lineTo(k + 7, y + s * 11); c.lineTo(k + 14, y); c.fill(); } for (let k = 0; k < CH; k += 14) for (const [x, s] of [[0, 1], [CW, -1]]) { c.beginPath(); c.moveTo(x, k); c.lineTo(x + s * 11, k + 7); c.lineTo(x, k + 14); c.fill(); } }
  if (o.r === 'clase') { c.fillStyle = CREMA; for (let k = -CH; k < CW; k += 28) { c.beginPath(); c.moveTo(k, CH); c.lineTo(k + CH, 0); c.lineTo(k + CH + 13, 0); c.lineTo(k + 13, CH); c.fill(); } }
  if (o.r === 'pacto') { c.fillStyle = '#ff7a4a'; for (let k = 0; k < 24; k++) { c.beginPath(); c.moveTo(k * 13 - 4, CH); c.lineTo(k * 13 + 3, CH - 9 - (k * 7) % 5); c.lineTo(k * 13 + 9, CH); c.fill(); } }
  c.restore(); caja3(c, M - 3, M - 3, CW - M * 2 + 6, CH - M * 2 + 6, TINTA); caja3(c, M, M, CW - M * 2, CH - M * 2, o.r === 'pacto' ? '#31051a' : ANIL);
  // the picture
  const ix = 20, py = 20, pw = 260, ph = 168; caja3(c, ix - 3, py - 3, pw + 6, ph + 6, TINTA); c.drawImage(fondo(tag, o.r, pw / 4, ph / 4), ix, py, pw, ph);
  c.drawImage(estampa(id, PLANCHA[tag][0]), CW / 2 - 64, py + ph / 2 - 64, 144, 144); c.drawImage(estampa(id), CW / 2 - 72, py + ph / 2 - 72, 144, 144);
  if (o.r === 'pacto') { c.fillStyle = TINTA; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(CW / 2 + s * 150, 12); c.quadraticCurveTo(CW / 2 + s * 176, -12, CW / 2 + s * 158, -30); c.quadraticCurveTo(CW / 2 + s * 150, -6, CW / 2 + s * 108, 2); c.fill(); c.fillStyle = CREMA; c.beginPath(); c.moveTo(CW / 2 + s * 147, 5); c.quadraticCurveTo(CW / 2 + s * 168, -9, CW / 2 + s * 157, -23); c.quadraticCurveTo(CW / 2 + s * 148, -4, CW / 2 + s * 118, 1); c.fill(); c.fillStyle = TINTA; } }
  // its number is the key that takes it, as on a lottery card
  c.fillStyle = TINTA; c.beginPath(); c.arc(38, 38, 23, 0, TAU); c.fill(); c.fillStyle = CREMA; c.beginPath(); c.arc(38, 38, 19, 0, TAU); c.fill(); letra(c, String(i + 1), 38, 39, 27, TINTA);
  if (o.max > 1 && o.max < 9) { const w = o.max * 14 + 6; caja3(c, ix + pw - w - 4, py + 6, w, 19, TINTA); for (let k = 0; k < o.max; k++) { const x = ix + pw - w + 6 + k * 14, y = py + 15.5; c.fillStyle = k < n ? col : k === n ? CIFRA : '#4a3f94'; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 6, y); c.lineTo(x, y + 6); c.lineTo(x - 6, y); c.fill(); } }
  const nombre = o.r === 'clase' ? 'Solo ' + CORTO[o.cls] : RAREZAS[o.r][0];
  c.font = `bold 15px ${FONT}`; const rw = c.measureText(nombre.toUpperCase()).width + 30; caja3(c, CW / 2 - rw / 2 - 3, py + ph - 14, rw + 6, 30, TINTA); caja3(c, CW / 2 - rw / 2, py + ph - 11, rw, 24, col); letra(c, nombre.toUpperCase(), CW / 2, py + ph + 2, 15, o.r === 'pacto' ? '#ffffff' : TINTA);
  // the words
  const tit = o.nombre.toUpperCase(); letra(c, tit, CW / 2, 226, ajusta(c, tit, 258, 25, 15), cla); let y = parrafo(c, o.dice(o), CW / 2, 246, 256, px, px + 4, CREMA);
  if (o.precio) { caja3(c, CW / 2 - 40, y + 5, 80, 2, col); y = parrafo(c, o.precio(o), CW / 2, y + 11, 256, px, px + 4, '#ff9d8f', { cifras: '#ff6a5a' }); }
  for (const [k, a, b] of cambios(o)) { y += 5; caja3(c, 26, y, CW - 52, 27, 'rgba(255,255,255,.1)'); const t1 = `${k}  `, w1 = (c.font = `normal 16px ${FONT}`, c.measureText(t1).width), t2 = a, w2 = c.measureText(t2).width, w3 = (c.font = `bold 20px ${FONT}`, c.measureText(b).width), x0 = CW / 2 - (w1 + w2 + 34 + w3) / 2;
    letra(c, t1, x0, y + 14, 16, '#d8d0ff', { al: 'left', peso: 'normal' }); letra(c, t2, x0 + w1, y + 14, 16, '#d8d0ff', { al: 'left', peso: 'normal' }); flecha(c, x0 + w1 + w2 + 8, y + 14, CIFRA); letra(c, b, x0 + w1 + w2 + 34, y + 14, 20, CIFRA, { al: 'left' }); y += 27; }
  const s = conjuntoDe(o), chiste = lineas(c, o.chiste, 256, 15), yc = CH - 18 - chiste * 18; y += 8;
  if (etiquetas(o).length) { let x = CW / 2 - (etiquetas(o).length * 92 - 8) / 2; for (const g3 of etiquetas(o)) { const T = PLANCHA[g3], k = (mj.cuenta[g3] || 0) + 1; caja3(c, x - 2, y - 2, 88, 26, TINTA); caja3(c, x, y, 84, 22, T[1]); sello(c, g3, x + 6, y + 3, 2, TINTA); letra(c, `${g3} ${k}`, x + 54, y + 12, 15, TINTA); x += 92; } y += 27;
    if (s) y = parrafo(c, s[3] ? `¡Con esta van ${s[2]} de ${s[0]}! ${mayus(CONJUNTOS[s[0]][s[2]].dice)}` : `Con ${s[2]} de ${s[0]}: ${CONJUNTOS[s[0]][s[2]].dice}`, CW / 2, y, 258, 15, 18, s[3] ? CIFRA : '#d8d0ff', { cifras: s[3] ? CIFRA : PLANCHA[s[0]][2] }); }
  parrafo(c, o.chiste, CW / 2, yc, 256, 15, 18, o.r === 'pacto' ? '#ffb8ac' : '#b9aef5', { cur: true, cifras: '' });
  t.sobra = yc - y; return t.sobra < 4 && px > 15 ? pintarCarta(id, i, px - 1) : t;
}
function lineas(c, s, w, px) { c.font = `italic normal ${px}px ${FONT}`; let n = 1, l = 0; const h = c.measureText(' ').width; for (const p of s.split(' ')) { const m = c.measureText(p).width; if (l + m > w && l) { n++; l = 0; } l += m + h; } return n; }
function flecha(c, x, y, color) { c.fillStyle = color; c.beginPath(); c.moveTo(x, y - 2.5); c.lineTo(x + 11, y - 2.5); c.lineTo(x + 11, y - 8); c.lineTo(x + 20, y); c.lineTo(x + 11, y + 8); c.lineTo(x + 11, y + 2.5); c.lineTo(x, y + 2.5); c.fill(); }

// ---- The Guali: he does favours --------------------------------------------------------------------------------
const GW = 284, GH = 452, GX = 362, GY = 150, GH2 = 14, FAMILIAS = { mov: 'Movimiento', fue: 'Fuerza', int: 'Inteligencia' };
const DICE = [ // what he says: on each visit, and when he is told no
  ['¿Tú sabes lo que vale esto allá arriba? Yo te lo doy. Porque eres tú.', 'Volviste. Todos vuelven. Yo no digo nada.', 'Te veo bien. Bueno, te veo.'],
  ['Mis clientes nunca se han quejado. Mira cuántos hay.', 'Yo no vendo: yo presto alegría.', 'Tú y yo ya somos familia. Eso no se paga; eso se debe.']];
const PINTA_GUALI = () => guarda('guali', () => { // his portrait, dot by dot, lit from below by what he carries
  const w = 64, h = 88, t = lienzo(w, h), c = t.getContext('2d'), PIEL = ['#3a1a2c', '#7a3a2a', '#c4703a', '#ffb878'], ROPA = ['#0c1020', '#1c2350', '#3445a8', '#5f7dff'], VERDE = ['#1c3a00', '#4c7a00', LIMA, '#f4ffb8'];
  const pon = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); }, tono4 = (T, v, x, y) => T[clamp(Math.floor(v * 4 + (punto(x, y) - 0.5) * 0.9), 0, 3)], en = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let col = null; const X = x + 0.5, Y = y + 0.5;
    const hombro = 60 + Math.abs(X - 32) ** 2 * 0.028; // the coat
    if (Y > hombro) { const abre = Math.abs(X - 33) < 3 + (Y - 58) * 0.36; if (abre) { col = Y > 62 && Math.abs(X - 33) > (Y - 58) * 0.36 + 0.6 ? LIMA : tono4(['#3a0f3a', '#a01f7a', '#ff4fb8', '#ffb8e6'], 0.62 - Math.abs(X - 33) * 0.03 + (Y - 70) * 0.012, x, y); } else col = tono4(ROPA, 0.42 + (X - 32) * 0.007 + Math.sin(X * 0.5 + Y * 0.2) * 0.08 + (Math.abs(X - 33) < 6 + (Y - 58) * 0.36 ? 0.24 : 0), x, y); }
    if (Math.abs(X - 32) < 6.5 && Y > 46 && Y < 64) col = tono4(PIEL, 0.3 + (Y - 50) * 0.02, x, y); // neck
    if (en(X, Y, 32, 35, 13, 17) < 1) { const nx = (X - 32) / 13, ny = (Y - 35) / 17; col = tono4(PIEL, 0.52 + ny * 0.34 + nx * 0.16 - (nx * nx) * 0.32, x, y); } // face, lit from below
    for (const s of [-1, 1]) if (en(X, Y, 32 + s * 13.4, 36, 2.6, 4) < 1) col = tono4(PIEL, 0.42 + s * 0.1, x, y);
    if (Y > 28 && Y < 33 && Math.abs(X - 32) < 2.4) col = tono4(PIEL, 0.4, x, y); if (en(X, Y, 32.5, 40.5, 3.4, 2.4) < 1) col = tono4(PIEL, 0.9 - (Y - 38) * 0.08, x, y); // nose
    if (Y >= 43 && Y < 45.4 && Math.abs(X - 32) < 7.2 && Math.abs(X - 32) > 0.8 - (Y - 43)) col = '#1a0c1c'; if (Y >= 46 && Y < 49 && Math.abs(X - 32.6) < 6 - (Y - 46)) col = Y < 47.6 ? (Math.floor(X) === 35 ? ORO : '#fff8e2') : '#5a1030'; // moustache, and a smile with one gold tooth
    if (en(X, Y, 32, 51.6, 3.4, 1.6) < 1) col = '#1a0c1c';
    for (const s of [-1, 1]) if (Math.abs(X - 32 - s * 6.4) < 5.4 && Y > 29 && Y < 37 - Math.max(0, Math.abs(X - 32 - s * 6.4) - 3.6) * 1.6) col = (X - 32 - s * 6.4) + (Y - 33) * 1.1 > 1.2 && (X - 32 - s * 6.4) + (Y - 33) * 1.1 < 3.2 ? LIMA : (X - 32 - s * 6.4) + (Y - 33) * 1.1 > 3.8 && (X - 32 - s * 6.4) + (Y - 33) * 1.1 < 4.8 ? '#f4ffb8' : '#0a0716'; if (Y > 30 && Y < 32 && Math.abs(X - 32) < 14) col = '#0a0716'; // dark glasses at night
    if (en(X, Y, 32, 22, 15, 12) < 1 && Y < 24) col = tono4(VERDE, 0.5 + (X - 32) * 0.018 - (22 - Y) * 0.02, x, y); if (Y >= 22 && Y < 26.5 && X > 14 && X < 51 + (Y - 22) && en(X, Y, 34, 24, 21, 4) < 1) col = Y < 23.6 ? '#4c7a00' : tono4(VERDE, 0.24, x, y); if (en(X, Y, 32, 15.6, 3.2, 3) < 1) col = Y < 15 ? '#fff8e2' : ORO; // the cap
    if (Math.abs(en(X, Y, 32, 58, 9, 9) - 1) < 0.2 && Y > 59) col = (x + y) % 2 ? ORO : '#fff08a'; // the chain
    if (col) pon(x, y, col); }
  [['#35e0d8', 24], ['#ff7a1f', 33], ['#c77dff', 42]].forEach(([k, x], i) => { const y = 73 + (i % 2); c.fillStyle = TINTA; c.fillRect(x - 3, y - 4, 7, 13); c.fillStyle = k; c.fillRect(x - 2, y, 5, 8); c.fillStyle = '#ffffff'; c.fillRect(x - 1, y + 1, 1, 4); c.fillStyle = '#b5622a'; c.fillRect(x - 1, y - 3, 3, 3); }); // three little jars in the lining
  c.fillStyle = '#ffe9b0'; for (let k = 0; k < 9; k++) c.fillRect(38 + k, 48 + Math.floor(k * 0.35), 1, 1); // a toothpick
  const b = lienzo(w + 2, h + 1), d = b.getContext('2d'); for (const [i, j] of [[0, 1], [2, 1], [1, 0], [1, 2]]) d.drawImage(t, i, j); d.globalCompositeOperation = 'source-in'; d.fillStyle = TINTA; d.fillRect(0, 0, w + 2, h + 1); d.globalCompositeOperation = 'source-over'; d.drawImage(t, 1, 1); return b; });
function pintarFavor(id, i, lp = 18) { // a label printed in a back room: two inks and a hurry
  const o = POR_ID[id], q = canvas.width / W, t = lienzo(Math.ceil((GW + VUELO * 2) * q), Math.ceil((GH + VUELO * 2) * q)), c = t.getContext('2d'), T = PLANCHA[o.fam]; c.scale(q, q); c.translate(VUELO, VUELO); c.imageSmoothingEnabled = false;
  caja3(c, 8, 10, GW, GH, 'rgba(0,0,0,.6)'); caja3(c, -4, -4, GW + 8, GH + 8, '#060a06'); caja3(c, 0, 0, GW, GH, LIMA); c.fillStyle = '#4c7a00'; for (let k = 0; k < GW; k += 10) { c.fillRect(k, 0, 4, 4); c.fillRect(k + 5, GH - 4, 4, 4); }
  caja3(c, 8, 8, GW - 16, GH - 16, '#0c1410'); const px = 14, py = 14, pw = 256, ph = 124; caja3(c, px, py, pw, ph, TINTA); c.drawImage(fondo(o.fam, '', pw / 4, ph / 4), px, py, pw, ph);
  c.drawImage(estampa(id, T[0]), GW / 2 - 48, py + ph / 2 - 48, 108, 108); c.drawImage(estampa(id), GW / 2 - 54, py + ph / 2 - 54, 108, 108);
  c.fillStyle = '#060a06'; c.fillRect(px, py, 34, 34); letra(c, String(i + 1), px + 17, py + 18, 27, LIMA); c.font = `bold 15px ${FONT}`; const f = FAMILIAS[o.fam].toUpperCase(), rw = c.measureText(f).width + 24; caja3(c, GW - 14 - rw, py + ph - 24, rw, 24, '#060a06'); letra(c, f, GW - 14 - rw / 2, py + ph - 12, 15, T[2]);
  const tit = o.nombre.toUpperCase(); letra(c, tit, GW / 2, 160, ajusta(c, tit, 250, 26, 16), LIMA);
  let y = parrafo(c, o.dice(o), GW / 2, 178, 254, lp, lp + 4, CREMA, { cifras: LIMA }) + 6; caja3(c, 24, y + 9, GW - 48, 2, '#4c7a00'); c.font = `bold 15px ${FONT}`; const aw = c.measureText('A CAMBIO').width + 18; caja3(c, GW / 2 - aw / 2, y, aw, 20, '#0c1410'); letra(c, 'A CAMBIO', GW / 2, y + 10, 15, '#ffb03a'); y += 23;
  y = parrafo(c, o.precio(o), GW / 2, y, 254, lp, lp + 4, CREMA, { cifras: '#ffb03a' }) + 4; // the drawback, in the same letter as the rest
  for (const [k, a, b] of cambios(o)) { const t1 = `${k}  ${a}`, w1 = (c.font = `normal 15px ${FONT}`, c.measureText(t1).width), w3 = (c.font = `bold 18px ${FONT}`, c.measureText(b).width), x0 = GW / 2 - (w1 + 32 + w3) / 2; letra(c, t1, x0, y + 12, 15, '#c9dca0', { al: 'left', peso: 'normal' }); flecha(c, x0 + w1 + 6, y + 12, LIMA); letra(c, b, x0 + w1 + 32, y + 12, 18, LIMA, { al: 'left' }); y += 23; }
  const yc = GH - 16 - lineas(c, `«${o.chiste}»`, 248, 15) * 18; parrafo(c, `«${o.chiste}»`, GW / 2, yc, 248, 15, 18, '#9fbf6a', { cur: true, cifras: '' }); t.sobra = yc - y; return t.sobra < 4 && lp > 15 ? pintarFavor(id, i, lp - 1) : t;
}

// ---- The scene ------------------------------------------------------------------------------------------------------
const FRASES = ['El ingenio paga en especie.', 'Un muerto no necesita bolsillos.', 'Alguien lo dejó para quien viniera.', 'La bodega hace inventario.', 'Escoge. El contable apunta.', 'No es robar si el dueño también está muerto.', 'Firma aquí, aquí y aquí.', 'Se acepta sin recibo.'];
const ahora = () => mj.elecciones[0], esGuali = () => ahora() && ahora().guali;
const lugar = i => (esGuali() ? (i === 3 ? { x: GX, y: 628, w: GW * 3 + GH2 * 2, h: 54 } : { x: GX + i * (GW + GH2), y: GY, w: GW, h: GH }) : { x: CX + (3 - mj.mano.length) * (CW + HUECO) / 2 + i * (CW + HUECO), y: CY, w: CW, h: CH });
const cuantas = () => mj.mano.length + (esGuali() ? 1 : 0);
function abrir() {
  const e = ahora(); if (!e) return volver(); const era = mj.guali; mj.guali = !!e.guali; mj.t = 0; mj.sale = 0; mj.elegida = -1; mj.foco = -1; mj.mx = NaN; mj.alza = [0, 0, 0, 0]; mj.frase = Math.floor(vr() * FRASES.length);
  mj.mano = e.guali ? ofertaGuali(e.nivel) : repartir(e.nivel); mj.caras = []; scene = 'cartas'; if (e.guali) { mj.visita = GUALI.niveles.indexOf(e.nivel); mj.labia = Math.floor(rng() * 2); sfx.psst(); } else { sfx.reparte(); if (mj.mano.some(id => POR_ID[id].r === 'pacto')) sfx.pacto(); }
}
function volver() { scene = 'play'; mj.mano = []; mj.caras = []; me.grace = Math.max(me.grace, SUBIR.gracia); mouse.lhit = false; }
function elegir(i) { // one of the cards; with the Guali, the fourth is no
  if (mj.elegida >= 0 || i < 0 || i >= cuantas()) return; mj.elegida = i; mj.sale = 0; const id = mj.mano[i];
  if (!id) { sfx.no(); return; } sfx[POR_ID[id].r === 'pacto' || POR_ID[id].r === 'guali' ? 'pacto' : 'toma'](); tomar(id);
}
ESCENA_CARTAS = {
  update(dt) {
    if (!ahora()) return volver(); fxs.time += dt; fxs.shake = 0; fxs.flash *= Math.exp(-11 * dt); fxs.pain = Math.max(0, fxs.pain - dt * 3); mj.t += dt; const n = cuantas();
    if (mj.elegida >= 0) { mj.sale += dt; if (mj.sale < MANO.sale) return; const e = mj.elecciones; if (e[0].guali && mj.elegida === 3) e[0] = { nivel: e[0].nivel }; else e.shift(); return abrir(); } // a no brings the plain hand of that level
    let f = -1; for (let i = 0; i < n; i++) { const r = lugar(i); if (mouse.x >= r.x && mouse.x < r.x + r.w && mouse.y >= r.y - 14 && mouse.y < r.y + r.h) f = i; }
    if (mouse.x !== mj.mx || mouse.y !== mj.my) { if (f !== mj.foco && f >= 0 && mj.t > MANO.entra) sfx.asoma(); mj.foco = f; mj.mx = mouse.x; mj.my = mouse.y; }
    for (const [k, d] of [['ArrowLeft', -1], ['ArrowRight', 1]]) if (pressed(k)) { mj.foco = ((mj.foco < 0 ? (d > 0 ? -1 : 0) : mj.foco) + d + n) % n; sfx.asoma(); }
    for (let i = 0; i < 4; i++) mj.alza[i] += ((i === mj.foco ? 1 : 0) - mj.alza[i]) * Math.min(1, 16 * dt);
    if (mj.t < MANO.entra) return; // a click that was already on its way chooses nothing
    if (AUTO) return elegir(Math.min(AUTO - 1, mj.mano.length - 1));
    for (let i = 0; i < n; i++) if (pressed('Digit' + (i + 1)) || pressed('Numpad' + (i + 1))) return elegir(i);
    if (mouse.lhit) return elegir(f); if (mj.foco >= 0 && pressed('Enter')) elegir(mj.foco); // never the space bar: the student hammers it to reload
  },
  draw() {
    scenes.play.draw(); if (!ahora()) return; if (typeof cursor === 'function') cursor('move'); const c = ctx, q = canvas.width / W, G = esGuali() || (mj.elegida === 3 && mj.guali), quien = G ? pintarFavor : pintarCarta;
    if (!mj.caras.length || mj.q !== q) { mj.q = q; mj.caras = mj.mano.map((id, i) => quien(id, i)); } const sale = mj.elegida >= 0 ? clamp(mj.sale / MANO.sale, 0, 1) : 0, entra = clamp(mj.t / MANO.entra, 0, 1);
    c.save(); c.globalAlpha = Math.min(1, entra * 1.6) * (mj.elecciones.length > 1 ? 1 : 1 - sale * 0.6); noche(c, G); c.globalAlpha = Math.min(1, entra * 1.4) * (1 - sale);
    if (G) puesto(c); else { const y = 38 - (1 - entra) * 20; titulo(c, `Nivel ${ahora().nivel}`, W / 2, y, 27, ORO); letra(c, FRASES[mj.frase], W / 2, y + 34, 20, '#d8d0ff', { peso: 'normal', cur: true, borde: 4 }); caja3(c, W / 2 - 215, 624, 430, 32, 'rgba(12,9,32,.86)'); letra(c, mj.elecciones.length > 1 ? `Elige con el clic o con su número. Te quedan ${mj.elecciones.length}.` : 'Elige con el clic o con su número', W / 2, 641, 18, CREMA); }
    for (let i = 0; i < mj.mano.length; i++) if (i !== mj.foco) carta(c, i, sale, G); if (mj.foco >= 0 && mj.foco < mj.mano.length) carta(c, mj.foco, sale, G);
    if (G) { const r = lugar(3), a = mj.alza[3], y = r.y + (1 - entra) * 30; c.globalAlpha = entra * (1 - sale * (mj.elegida === 3 ? 0 : 1)); caja3(c, r.x - 3, y - 3, r.w + 6, r.h + 6, a > 0.3 ? LIMA : '#060a06'); caja3(c, r.x, y, r.w, r.h, a > 0.3 ? '#24361c' : '#142016'); c.strokeStyle = LIMA; c.lineWidth = 2; c.strokeRect(r.x + 6, y + 6, r.w - 12, r.h - 12); caja3(c, r.x + 14, y + 11, 32, 32, LIMA); letra(c, '4', r.x + 30, y + 28, 24, TINTA); letra(c, 'No, gracias. Dame mis cartas de siempre.', r.x + r.w / 2 + 16, y + 28, 22, CREMA); }
    c.restore();
  },
};
const AUTO = Number(params.get('cartas')) || 0; // ?cartas=1 takes the first card by itself, for a check that has to play a whole night
function carta(c, i, sale, G) { // in from below turning over; the chosen one jumps and leaves for the corner, the others drop
  const o = POR_ID[mj.mano[i]], r = lugar(i), q = mj.q, a = mj.alza[i], t0 = i * 0.045, k = clamp((mj.t - t0) / (MANO.entra - 0.1), 0, 1), e = 1 - Math.pow(1 - k, 3), suya = mj.elegida === i, col = G ? LIMA : tintasDe(o)[1];
  let x = r.x + r.w / 2, y = r.y + r.h / 2 + (1 - e) * 330 - a * 14 + Math.sin(mj.t * 1.7 + i * 1.9) * 2 * (1 - a), s = 1, giro = (1 - e) * (i - 1) * 0.16, vuelta = Math.min(1, 0.05 + Math.abs(Math.cos((1 - e) * Math.PI)));
  if (sale) { const z = sale * sale; if (suya) { s = 1 + Math.sin(Math.min(1, sale * 2) * Math.PI) * 0.06 - z * 0.72; x = lerp(x, 70, z); y = lerp(y, 660, z); } else { y += z * 420; giro += z * (i - 1.2) * 0.3; } }
  c.save(); c.translate(Math.round(x * q) / q, Math.round(y * q) / q); if (giro) c.rotate(giro); c.scale(s * vuelta, s); c.globalAlpha = suya ? 1 - Math.max(0, sale - 0.7) * 3 : 1 - sale;
  if (a > 0.02 || suya) { const m = (G ? 4 : 6) + a * (G ? 2 : 7) + Math.sin(mj.t * 7) * 1.5; c.globalAlpha *= 0.9; caja3(c, -r.w / 2 - m, -r.h / 2 - m, r.w + m * 2, r.h + m * 2, col); c.globalAlpha /= 0.9; }
  if (k < 0.5) { caja3(c, -r.w / 2, -r.h / 2, r.w, r.h, TINTA); caja3(c, -r.w / 2 + 6, -r.h / 2 + 6, r.w - 12, r.h - 12, col); caja3(c, -r.w / 2 + 16, -r.h / 2 + 16, r.w - 32, r.h - 32, G ? '#0c1410' : ANIL); }
  else c.drawImage(mj.caras[i], -r.w / 2 - VUELO, -r.h / 2 - VUELO, r.w + VUELO * 2, r.h + VUELO * 2);
  if (o.r === 'reliquia' && k >= 1) for (let j = 0; j < 9; j++) { const f = (mj.t * 0.7 + j * 0.37) % 1, l = Math.sin(f * Math.PI) * 9, u = ((j * 97) % 270) - 135, v = j % 3 ? ((j * 61) % 150) - 214 : (j % 2 ? 1 : -1) * r.h / 2; caja3(c, u - 1.5, v - l, 3, l * 2, '#ffffff'); caja3(c, u - l, v - 1.5, l * 2, 3, '#ffffff'); }
  if (o.r === 'pacto' && k >= 1) for (let j = 0; j < 12; j++) { const f = (mj.t * 0.8 + j * 0.29) % 1; caja3(c, (j % 2 ? 1 : -1) * (r.w / 2 - 2 - (j * 37) % 15) + Math.sin(f * 9 + j) * 3 - 3, r.h / 2 - f * (170 + (j * 53) % 160), 6 * (1 - f) + 1, 6 * (1 - f) + 1, f < 0.4 ? '#ffc83a' : '#ff4a1a'); }
  c.restore();
}
function titulo(c, s, x, y, cap, color) { if (typeof rotulo === 'function') rotulo(s, x, y, cap, { c: color }); else letra(c, s.toUpperCase(), x, y, cap * 1.5, color, { borde: 8 }); }
function noche(c, G) { // the game goes quiet behind: indigo ink; for him, a back street
  const p = guarda('noche' + G, () => { const t = lienzo(8, 8), d = t.getContext('2d'); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { d.fillStyle = punto(x, y) < 0.75 ? (G ? 'rgba(5,14,10,.94)' : 'rgba(20,12,62,.88)') : (G ? 'rgba(30,66,24,.74)' : 'rgba(46,32,128,.5)'); d.fillRect(x * 2, y * 2, 2, 2); } return t; });
  c.fillStyle = c.createPattern(p, 'repeat'); c.fillRect(0, 0, W, H);
}
function puesto(c) { // him, his lamp and what he says
  const p = PINTA_GUALI(), u = 5, y0 = 720 - p.height * u + Math.round(Math.sin(mj.t * 1.3) * 1.2) * 1, foco = guarda('foco', () => { const t = lienzo(90, 144), d = t.getContext('2d'); for (let y = 0; y < 144; y++) for (let x = 0; x < 90; x++) { const v = 1 - Math.hypot((x - 40) / (12 + y * 0.32), (y - 100) / 130); if (v > 0 && v * 0.62 > punto(x, y)) { d.fillStyle = v > 0.72 ? '#3f6d14' : '#203c12'; d.fillRect(x, y, 1, 1); } } return t; });
  c.imageSmoothingEnabled = false; c.drawImage(foco, 0, 0, 360, 576); c.drawImage(foco, 0, 100, 360, 620); c.drawImage(p, 10, y0, p.width * u, p.height * u);
  titulo(c, 'El Guali', 806, 42, 29, LIMA); letra(c, 'No se paga. Se nota.', 806, 78, 19, '#c9dca0', { peso: 'normal', cur: true, borde: 4 });
  const s = DICE[mj.labia || 0][mj.visita || 0]; c.font = `normal 20px ${FONT}`; const h = lineas(c, s, 268, 20) * 25 + 24; caja3(c, 27, 97, 306, h + 6, TINTA); caja3(c, 30, 100, 300, h, LIMA); c.fillStyle = TINTA; c.beginPath(); c.moveTo(196, 100 + h + 26); c.lineTo(180, 100 + h); c.lineTo(222, 100 + h); c.fill(); c.fillStyle = LIMA; c.beginPath(); c.moveTo(198, 100 + h + 18); c.lineTo(185, 99 + h); c.lineTo(215, 99 + h); c.fill(); parrafo(c, s, 180, 111, 276, 20, 25, TINTA, { cifras: '' });
}

// ---- The HUD's share: the level over the keys, the objects in the corner ----------------------------------------------
dibujarNivel = () => { // a thin bar right on top of the keys; it fills towards the medal with the level
  const c = ctx, w = 432, x = (W - w) / 2, y = H - 116 - 14, k = clamp(mj.barra || 0, 0, 1), b = mj.brilla || 0, p = mj.pulso || 0;
  caja3(c, x, y, w - 14, 12, TINTA); caja3(c, x + 2, y + 2, w - 18, 8, '#2c2170'); caja3(c, x + 2, y + 2, (w - 18) * k, 8, b > 0.4 ? '#fff3a6' : ORO); caja3(c, x + 2, y + 2, (w - 18) * k, 2.5, '#fff3a6'); for (let i = 1; i < 8; i++) caja3(c, x + 2 + (w - 18) * i / 8, y + 2, 2, 8, 'rgba(12,9,32,.55)');
  const mx = x + w - 6, my = y + 5, r = 18 + p * 12 + b * 1.5, s = String(me.nivel); for (const [e, col] of [[r + 4, TINTA], [r, p > 0.5 ? '#ffffff' : ORO], [r - 4, p > 0.5 ? ORO : '#3a1f8a']]) { c.fillStyle = col; c.beginPath(); c.moveTo(mx, my - e); c.lineTo(mx + e, my); c.lineTo(mx, my + e); c.lineTo(mx - e, my); c.fill(); } letra(c, s, mx, my + 1, s.length > 1 ? 16 : 18, p > 0.5 ? TINTA : CREMA);
};
dibujarObjetos = (x, y, ancho = y > H - 180 && x < 300 ? 336 - x : W - x * 2) => { // what he carries, in rows that break; it climbs if it would not fit below
  const c = ctx, L = me.objetos || [], u = 36, paso = u + 4, cab = Math.max(1, Math.floor(ancho / paso)), filas = Math.ceil(L.length / cab), activos = Object.keys(mj.cuenta || {}).filter(t => mj.cuenta[t] >= 2), alto = filas * paso + (activos.length ? 26 : 0); if (!L.length) return 0;
  const y0 = Math.min(y, H - 10 - alto); let sobre = null, yy = y0; c.save(); c.imageSmoothingEnabled = false;
  if (activos.length) { let ax = x; for (const t of activos) { const n = mj.cuenta[t]; caja3(c, ax - 1, yy - 1, 46, 23, TINTA); caja3(c, ax + 1, yy + 1, 42, 19, PLANCHA[t][n >= 4 ? 1 : 0]); sello(c, t, ax + 4, yy + 3, 1.9, n >= 4 ? TINTA : CREMA); letra(c, String(n), ax + 33, yy + 11, 15, n >= 4 ? TINTA : CREMA); if (mouse.x >= ax && mouse.x < ax + 46 && mouse.y >= yy && mouse.y < yy + 23) sobre = { nombre: `${n} de ${t}`, dice: CONJUNTOS[t][n >= 4 ? 4 : 2].dice, col: PLANCHA[t][2] }; ax += 50; } yy += 26; }
  L.forEach(({ id, n }, i) => { const o = POR_ID[id], ax = x + (i % cab) * paso, ay = yy + Math.floor(i / cab) * paso, [, col, cla] = tintasDe(o); if (mj.gastado && mj.gastado[id]) c.globalAlpha = 0.35; caja3(c, ax - 1, ay - 1, u + 2, u + 2, TINTA); caja3(c, ax, ay, u, u, col); caja3(c, ax + 2, ay + 2, u - 4, u - 4, o.r === 'pacto' ? '#4a0616' : o.r === 'guali' ? '#16240c' : ANIL); c.drawImage(estampa(id), ax, ay, u, u); if (n > 1) letra(c, String(n), ax + u - 1, ay + u - 6, 15, '#ffffff', { al: 'right', borde: 4 }); c.globalAlpha = 1;
    if (mouse.x >= ax && mouse.x < ax + u && mouse.y >= ay && mouse.y < ay + u) sobre = { nombre: o.nombre + (n > 1 ? ` ×${n}` : ''), dice: o.dice(o) + (o.precio ? ' ' + o.precio(o) : ''), col: cla }; });
  if (sobre && scene !== 'play' && scene !== 'cartas') { const w = 300; const h = 40 + lineas(c, sobre.dice, w - 24, 16) * 20 + 10, bx = clamp(mouse.x + 16, 8, W - w - 8), by = clamp(mouse.y - h - 8, 8, H - h - 8); caja3(c, bx - 3, by - 3, w + 6, h + 6, sobre.col); caja3(c, bx, by, w, h, ANIL); letra(c, sobre.nombre, bx + 12, by + 22, 19, sobre.col, { al: 'left' }); parrafo(c, sobre.dice, bx + 12, by + 38, w - 24, 16, 20, CREMA, { al: 'left' }); }
  c.restore(); return alto;
};
Object.assign(MEJORAS, { OBJETOS, POR_ID, CONJUNTOS, MANO, GUALI, SUBIR, JORNAL, tengo, tomar, repartir, puede, ofertaGuali, modsDe, cambios, cobrar, elegir, lugar, abrir, pintarCarta, pintarFavor, frases: DICE });
}
