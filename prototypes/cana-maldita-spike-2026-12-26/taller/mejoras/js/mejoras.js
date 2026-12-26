// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// What a run adds to the hero: experience, levels, three cards each level, and the Guali, who does favours.
'use strict';

// ---- Numbers of the run. Each object carries its own in its row of the table. ----------------
const JORNAL = { z: 1, c: 8, b: 25, espera: 0.25, tira: 60, caben: 150 }; // what a body pays; its flame hangs a moment, then flies to him
const SUBIR = { base: 5, recta: 3.5, curva: 1.5, vida: 6, radio: 5.5, empuje: 17, luz: 0.22, gracia: 0.6 }; // a night of 3:30 gives 10 to 15 levels
const MANO = { entra: 0.35, sale: 0.22, // s; the cards never hold the hand back longer
  peso: { comun: 56, rara: 26, reliquia: 7, clase: 13, pacto: 5 }, pactoDesde: 5, reliquias: [6, 10, 14], // these levels always bring a relic
  seca: 8, suerte: 6, secas: 2, afin: 1.6 }; // each hand with nothing rare makes the next one richer; after two, a rare one is certain
const GUALI = { niveles: [4, 8, 12] }; // on these he comes instead of the cards
const VEL_TOPE = 1.7; // speed never multiplies past this: beyond it the hero outruns the picture

// ---- me.mods and the hooks: see CONTRATO.md ---------------------------------------------------
// The first two rows multiply (1 is no change), the others add.
function nuevosMods() {
  return { vida: 1, vel: 1, dano: 1, melee: 1, tiro: 1, cadencia: 1, enfria: 1, area: 1, alcance: 1, empuje: 1, cura: 1, xp: 1, marca: 1, presion: 1,
    robo: 0, armadura: 0, critico: 0, proyectiles: 0, perfora: 0, regen: 0, cargador: 0, jumo: 0, novena: 0 };
}
const GANCHOS = { golpe: [], muerte: [], herida: [], dash: [], habilidad: [], paso: [], mortal: [] };
function gancho(nombre, dato) { let r; for (const f of GANCHOS[nombre]) r = f(dato) || r; return r; }
let mj = {}; // what this file remembers of a run
function empezarMejoras() {
  for (const k in GANCHOS) GANCHOS[k].length = 0;
  me.mods = nuevosMods(); me.nivel = 1; me.xp = 0; me.objetos = [];
  mj = { elecciones: [], abre: 0, llamas: [], cola: [], barra: 0, brilla: 0, pulso: 0, cuenta: {}, oyen: {}, defs: [], secas: 0, fiado: false, gastado: {},
    giro: 0, charcos: [], fuegos: [], hacesT: [], rayos: [], chancla: null, chanclaT: 1, golpes: 0, almas: 0, antes: {}, tiros: 0, furia: 0, furiaT: 14 };
  for (const k in GANCHOS) GANCHOS[k].push(d => avisar(k, d));
  GANCHOS.muerte.push(sueltaJornal); GANCHOS.paso.push(pasoMejoras);
  for (const k in COSAS) COSAS[k].vacia().lista();
}
const xpSiguiente = () => { const n = me.nivel - 1; return Math.round((SUBIR.base + SUBIR.recta * n + SUBIR.curva * n * n) * (mj.fiado ? 1 + POR_ID.vale.v : 1)); };

// ---- Sounds ------------------------------------------------------------------------------------
Object.assign(sfx, {
  jornal() { if (every('jornal', 3)) tone(1320 + vr() * 240, 0.05, 'sine', 0.07, 1760); },
  nivel() { [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.5 - i * 0.04, 'triangle', 0.2, f * 1.01, i * 0.055)); hiss(0.5, 'highpass', 2400, 7000, 0.16); tone(98, 0.5, 'sine', 0.5, 49); },
  reparte() { [0, 0.05, 0.1].forEach(w => hiss(0.07, 'bandpass', 2600, 900, 0.32, 1.4, w)); },
  asoma() { if (every('asoma', 3)) tone(620, 0.04, 'triangle', 0.08, 760); },
  toma() { tone(523, 0.12, 'triangle', 0.22, 784); tone(1046, 0.3, 'sine', 0.14, 1568, 0.07); hiss(0.1, 'bandpass', 1800, 700, 0.3); },
  pacto() { tone(110, 0.9, 'sawtooth', 0.2, 55); tone(116, 0.9, 'square', 0.08, 52); hiss(0.6, 'lowpass', 700, 120, 0.4); },
  psst() { hiss(0.08, 'highpass', 5200, 7600, 0.3); hiss(0.2, 'highpass', 6400, 3800, 0.3, 0.8, 0.13); tone(73, 1.2, 'sine', 0.3, 69, 0.1); },
  corriente() { if (every('corriente', 5)) { tone(1800, 0.1, 'sawtooth', 0.12, 240); hiss(0.1, 'highpass', 3000, 7000, 0.25); } },
  tambor() { tone(92, 0.4, 'sine', 0.8, 46); hiss(0.08, 'lowpass', 900, 200, 0.4); },
  luz() { if (every('luz', 6)) [660, 990, 1320].forEach((f, i) => tone(f, 0.35, 'sine', 0.09, f * 1.02, i * 0.03)); },
});

// ---- What an object can do to the horde -------------------------------------------------------
const ORO = '#ffc21a', LIMA = '#c6ff1a', CREMA = '#fff3d6', TINTA = '#140c3a', ANIL = '#1d1358', CIFRA = '#ffe14d';
const SALINO = [1.1, 2.6, 3.4], CHISPA = [3.2, 3.0, 1.2], ACIDO = [1.7, 3.2, 0.2]; // own tints for the sparks: salt, current, the Guali's lime
let dentro = 0; // above 0 while a blow of ours lands: the hooks go deaf, so no object feeds itself
function efecto(f, dano, kx = 0, kz = 0) { dentro++; const n = strike(f, dano * me.mods.dano, kx, kz, { tipo: 'efecto', quiet: true }); dentro--; return n || 0; }
function aLos(x, z, r, fn) { for (const f of foes) { if (!alive(f) || f.hid) continue; const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz) || 0.01; if (d - f.r < r) fn(f, dx / d, dz / d, d); } }
function onda(x, z, r, dano, empuje, tinte = TINT.gold, color = ORO) { // a ring of force: harm and a shove
  let n = 0; r *= me.mods.area; arc({ x, z, y: 0.35, yaw: 0, r: r * 0.7, deg: 180, inner: 0.8, tint: tinte, life: 0.26, grow: 0.5, soft: 0.9 });
  aLos(x, z, r, (f, ux, uz) => { n += dano ? efecto(f, dano, ux * empuje, uz * empuje) : 0; }); if (n) pop(x, 2.3, z, n, color, 24); return n;
}
const luego = (t, fn) => { if (mj.cola.length < 90) mj.cola.push({ t, fn }); };
const frenar = (f, k, seg) => { if (f.k === 'b') k *= 0.5; f.frenoK = Math.max(f.frenoT > 0 ? f.frenoK : 0, k); f.frenoT = Math.max(f.frenoT || 0, seg); };
const prender = (f, dps, seg) => { f.ardeD = Math.max(f.ardeT > 0 ? f.ardeD : 0, dps); f.ardeT = Math.max(f.ardeT || 0, seg); };
const curar = n => { state.hp = Math.min(maxVida(), state.hp + n); };
const fuertes = (n, r = 11) => foes.filter(f => alive(f) && !f.hid && !f.espanto && near(f) < r).sort((a, b) => b.hp - a.hp || near(a) - near(b)).slice(0, n);
function luzCae(f, dano, r = 0) { // a column of light on one of them
  mj.hacesT.push({ x: f.x, z: f.z, t: 0.34 }); blastLight(f.x, f.z, 14); burst(f.x, 0.3, f.z, 10, 4, TINT.gold, 0.1, 6); sfx.luz();
  if (r) onda(f.x, f.z, r, dano * 0.6, 7); const n = efecto(f, dano); if (n) pop(f.x, 2.6, f.z, n, CIFRA, 24);
}
function rayo(f, dano, saltos, r = 5) { // current: from body to body, the nearest first
  let de = f, n = 0; const ya = new Set([f]);
  for (let i = 0; i < saltos; i++) { let a = null, bd = r; for (const o of foes) { if (ya.has(o) || !alive(o) || o.hid) continue; const d = Math.hypot(o.x - de.x, o.z - de.z); if (d < bd) { bd = d; a = o; } }
    if (!a) break; ya.add(a); mj.rayos.push({ x: de.x, z: de.z, X: a.x, Z: a.z, t: 0.16 }); n += efecto(a, dano); de = a; }
  if (n) { sfx.corriente(); pop(de.x, 2.1, de.z, n, '#9fe8ff', 21); } return n;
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
    vivo: (m, n, o) => { if (mj.tiros % o.cada === o.cada - 1) m.proyectiles += 2; } },
  { id: 'navajita', nombre: 'La navajita', r: 'rara', tags: 'hierro', max: 2, v: 45, dice: o => `Tu esquiva corta a quien cruces: ${o.v} de daño.`, chiste: 'Se amarraba en la cola para tumbar chichiguas ajenas.',
    oye: { dash: () => { mj.corta = { t: 0.32, ya: new Set() }; }, paso: (dt, o, n) => { const c = mj.corta; if (!c || (c.t -= dt) <= 0) return;
      const vx = me.x - me.px, vz = me.z - me.pz, l2 = vx * vx + vz * vz; if (l2 < 0.0004) return; let s = 0;
      aLos(me.x, me.z, Math.sqrt(l2) + 1.3, f => { if (c.ya.has(f)) return; const k = clamp(((f.x - me.px) * vx + (f.z - me.pz) * vz) / l2, 0, 1), dx = f.x - me.px - vx * k, dz = f.z - me.pz - vz * k; if (Math.hypot(dx, dz) > 1.2 + f.r) return; c.ya.add(f); s += efecto(f, o.v * n, dx * 4, dz * 4); });
      if (s) { pop(me.x, 2.4, me.z, s, ORO, 24); sfx.cut(2); burst(me.x, 1, me.z, 6, 5, TINT.gold, 0.08, 3); } } } },
  { id: 'cafe', nombre: 'El café de velorio', r: 'rara', tags: 'rezo', max: 2, v: 0.5, oye: { muerte: (d, o, n) => curar(o.v * n * (d.f.k === 'z' ? 1 : 8)) }, dice: o => `Cada muerto que despides te cura ${dec(o.v)} de vida.`, chiste: 'Negro, dulce y gratis. El muerto invita.' },
  { id: 'vitilla', nombre: 'El palo de vitilla', r: 'rara', tags: '', max: 2, v: 32, oye: { herida: (d, o, n) => { onda(me.x, me.z, 3.2, o.v * n, 13); sfx.swing(); } }, dice: o => `Quien te pega lo paga: ${o.v} de daño y un empujón a todos los de alrededor.`, chiste: 'Palo de escoba, chapa y mala idea.' },
  { id: 'sal', nombre: 'La sal de Montecristi', r: 'rara', tags: 'sal', max: 1, v: 0.4, seg: 2, oye: { golpe: (d, o) => { if (cerca(d)) frenar(d.f, o.v, o.seg); } }, dice: o => `Tus golpes de cerca frenan un ${pct(o.v)} durante ${o.seg} s.`, chiste: 'La sal les recuerda que están muertos.' },
  { id: 'cartucho', nombre: 'El cartucho de sal', r: 'rara', tags: 'sal', max: 1, v: 0.3, seg: 2, oye: { golpe: (d, o) => { if (d.tipo === 'tiro') frenar(d.f, o.v, o.seg); } }, dice: o => `Tus tiros frenan un ${pct(o.v)} durante ${o.seg} s.`, chiste: 'Para espantar, no para matar. A estos les da igual.' },
  { id: 'salmuera', nombre: 'La salmuera', r: 'rara', tags: 'sal', max: 2, v: 9, si: () => ['sal', 'cartucho', 'punado', 'melao'].some(tengo) || (mj.cuenta.sal || 0) > 0, dice: o => `Los que van frenados pierden ${o.v} de vida por segundo.`, chiste: 'Un poquito en cada herida. Receta del capataz.' },
  { id: 'punado', nombre: 'El puñado de sal', r: 'rara', tags: 'sal', max: 1, v: 0.5, seg: 3, oye: { herida: (d, o) => { burst(me.x, 1.2, me.z, 30, 7, SALINO, 0.09, 4); aLos(me.x, me.z, 4 * me.mods.area, f => frenar(f, o.v, o.seg)); } }, dice: o => `Cuando te pegan, la sal salta: frena un ${pct(o.v)} a los de alrededor, ${o.seg} s.`, chiste: 'Por encima del hombro, para el que va detrás. Suele ser el contable.' },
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
  { id: 'jumiadora', nombre: 'La jumiadora', r: 'reliquia', tags: 'fuego', max: 1, v: 0.4, oye: { muerte: (d, o) => { const f = d.f, g = f.brasa || 0; if (g > 2) return; luego(0.1, () => revienta(f, f.max * o.v * [1, 0.6, 0.35][g], g + 1)); } }, dice: o => `Los muertos revientan al morir: el ${pct(o.v)} de su vida, a quien tengan al lado.`, chiste: 'Lata, trapo y gas. Se fue la luz; ella no.' },
  { id: 'cable', nombre: 'El cable pelao', r: 'reliquia', tags: 'hierro', max: 1, suma: { critico: 0.08 }, v: 0.7, n: 3, oye: { golpe: (d, o) => { if (d.dmg > 2 && mj.rayos.length < 9 && (d.critico ?? d.crit ?? rng() < me.mods.critico)) rayo(d.f, d.dmg * o.v / me.mods.dano, o.n); } }, dice: o => `Tus críticos sueltan un rayo que salta a ${o.n} más. Y ${pct(o.suma.critico)} más de críticos.`, mide: 'critico', chiste: '¡Llegó la luz!' },
  { id: 'fotuto', nombre: 'El fotuto', r: 'reliquia', tags: 'rezo', max: 1, v: 0.5, oye: { habilidad: (d, o) => { if (d.code === 'KeyQ') luego(0.38, () => eco(o.v)); } }, dice: () => 'La Q se repite sola, con la mitad de fuerza.', chiste: 'Caracol de llamar gente. Llamó a demasiada.' },
  { id: 'medallita', nombre: 'La medallita', r: 'reliquia', tags: 'rezo', max: 1, v: 0.5, oye: { mortal: (d, o) => levanta(o, 'TODAVÍA NO', 'La medallita se partió en dos. Tú, no.') }, dice: () => 'Una vez en la noche no mueres: te levantas con la mitad de la vida.', chiste: 'Se la puso su madre antes de salir.' },
  { id: 'reloj', nombre: 'El reloj parado', r: 'reliquia', tags: 'hierro', max: 1, v: 0.22, oye: { habilidad: (d, o) => { if (rng() < o.v) { me.cd[d.code] = 0; pop(me.x, 2.9, me.z, '¡Otra!', CIFRA, 26); } } }, dice: () => 'Una de cada cinco habilidades no gasta su espera.', chiste: 'El capataz lo paraba cinco minutos antes de la salida.' },
  { id: 'palo', nombre: 'El palo mayor', r: 'reliquia', tags: 'rezo', max: 1, v: 28, cada: 6, oye: { paso: (dt, o) => { mj.palo = (mj.palo ?? 2) - dt; if (mj.palo > 0) return; mj.palo = o.cada; sfx.tambor(); shake(0.22); onda(me.x, me.z, 4.6, o.v, 11); } }, dice: o => `Cada ${o.cada} s suena el tambor: ${o.v} de daño y un empujón a tu alrededor.`, chiste: 'Se toca en los entierros. Nunca ha tenido tanto trabajo.' },
  { id: 'velones', nombre: 'Los velones', r: 'reliquia', tags: 'fuego rezo', max: 1, v: 15, n: 2, dice: o => `Dos velones giran contigo y queman a quien tocan: ${o.v} de daño.`, chiste: 'Uno por promesa. Faltan velones.' },
  { id: 'chancleta', nombre: 'La chancleta', r: 'reliquia', tags: '', max: 1, v: 34, cada: 2.2, dice: o => `Cada ${dec(o.cada)} s sale sola hacia el más cercano, y vuelve: ${o.v} de daño.`, chiste: 'No apunta. No le hace falta.' },
  { id: 'inversor', nombre: 'El inversor', r: 'reliquia', tags: 'hierro', max: 1, v: 38, cada: 18, n: 5, oye: { golpe: (d, o) => { if (++mj.carga < o.cada) return; mj.carga = 0; const l = fuertes(o.n, 8); let s = 0; for (const f of l) { mj.rayos.push({ x: me.x, z: me.z, X: f.x, Z: f.z, t: 0.18 }); s += efecto(f, o.v); } if (s) { sfx.corriente(); shake(0.2); pop(me.x, 2.6, me.z, s, '#9fe8ff', 26); } } }, toma: () => { mj.carga = 0; }, dice: o => `Se carga con tus golpes: cada ${o.cada}, descarga ${o.v} de daño sobre los ${o.n} más fuertes.`, chiste: 'Dura cuatro horas. El apagón, cinco.' },
  // One class only
  { id: 'mochila', nombre: 'La mochila', r: 'clase', cls: 'archer', tags: '', max: 3, suma: { cargador: 2 }, dice: o => `${o.suma.cargador} virotes más en el cargador.`, mide: 'cargador', chiste: 'Cabe todo menos el título.' },
  { id: 'apuntes', nombre: 'Los apuntes prestados', r: 'clase', cls: 'archer', tags: '', max: 2, suma: { marca: 0.35 }, dice: o => `La marca dorada de la recarga es un ${pct(o.suma.marca)} más ancha.`, mide: 'marca', chiste: 'Prestados en 2009. Se devuelven cuando se gradúe.' },
  { id: 'megafono', nombre: 'El megáfono', r: 'clase', cls: 'archer', tags: 'ron', max: 2, v: 34, oye: { perfecta: (d, o, n) => { onda(me.x, me.z, 4.2, o.v * n, 14); curar(3 * n); } }, dice: o => `Cada recarga perfecta sale por el megáfono: ${o.v} de daño y un empujón a tu alrededor.`, chiste: '¡Paro indefinido! Hasta el viernes.' },
  { id: 'carnet', nombre: 'El carnet estudiantil', r: 'clase', cls: 'archer', tags: '', max: 1, oye: { paso: dt => { if (me.veloz > 0 && me.velozT > 0) me.velozT += dt * 0.5; } }, dice: () => 'La velocidad que ganas al recargar bien te dura el doble.', chiste: 'Vencido hace once años. Todavía paga medio pasaje.' },
  { id: 'hielera', nombre: 'La hielera', r: 'clase', cls: 'sword', tags: 'ron', max: 2, suma: { jumo: 1 }, dice: () => 'El jumo te sube un punto más: cabe otra cerveza encima.', mide: 'jumo', chiste: 'Más leal que medio cuartel.' },
  { id: 'abridor', nombre: 'El abridor', r: 'clase', cls: 'sword', tags: 'hierro', max: 2, v: 50, oye: { habilidad: (d, o, n) => { if (d.code === 'KeyF') { onda(me.x, me.z, 4.4, o.v * n, 15); burst(me.x, 1.4, me.z, 40, 7, [3, 2.8, 2.2], 0.12, 7); } } }, dice: o => `Al beber, la espuma revienta: ${o.v} de daño y un empujón a tu alrededor.`, chiste: 'Reglamentario no es. Imprescindible, sí.' },
  { id: 'chorrito', nombre: 'El chorrito', r: 'clase', cls: 'sword', tags: 'rezo', max: 1, v: 0.3, oye: { muerte: (d, o) => { if (me.jumo > 0) me.jumoT = Math.min((me.jumoT || 0) + o.v, 14); } }, dice: o => `Con el jumo encima, cada muerto te lo alarga ${dec(o.v)} s.`, chiste: 'El primer chorrito es para ellos. Hoy hay cola.' },
  { id: 'campanaring', nombre: 'La campana del ring', r: 'clase', cls: 'heavy', tags: 'hierro', max: 3, suma: { presion: 0.3 }, dice: o => `La ovación te sube un ${pct(o.suma.presion)} más rápido.`, mide: 'presion', chiste: 'Tercer asalto. Siempre es el tercer asalto.' },
  { id: 'cinturon', nombre: 'El cinturón', r: 'clase', cls: 'heavy', tags: '', max: 1, v: 0.35, vivo: (m, n, o) => { m.dano *= 1 + o.v * (me.presion || 0) / 100; }, dice: o => `Cuanta más ovación, más pegas: hasta un ${pct(o.v)}.`, chiste: 'De campeón. El de sujetar los pantalones lo perdió.' },
  { id: 'mascara', nombre: 'La máscara de repuesto', r: 'clase', cls: 'heavy', tags: 'sal', max: 2, v: 10, oye: { ovacion: (d, o, n) => { curar(o.v * n); aLos(me.x, me.z, 6, f => frenar(f, 0.5, 2.5)); } }, dice: o => `Cuando la ovación revienta te curas ${o.v}, y los de alrededor quedan frenados.`, chiste: 'La otra cara. La buena.' },
  { id: 'modulo', nombre: 'El módulo cuatro', r: 'clase', cls: 'mage', tags: '', max: 2, suma: { novena: 1 }, dice: () => 'Los nueve testimonios se te juntan antes: cada muerto cuenta por uno más.', mide: 'novena', chiste: 'El módulo tres decía que el cuatro lo explicaba todo.' },
  { id: 'microfono', nombre: 'El micrófono de diadema', r: 'clase', cls: 'mage', tags: 'rezo', max: 2, v: 55, oye: { gasta: (d, o, n) => { onda(me.x, me.z, 5, o.v * n, 10); sfx.luz(); } }, dice: o => `Al gastar los nueve testimonios se te oye en todo el batey: ${o.v} de daño a tu alrededor.`, chiste: '¿Me escuchan al fondo? Al fondo están todos muertos.' },
  { id: 'cuarzos', nombre: 'Los cuarzos', r: 'clase', cls: 'mage', tags: 'sal', max: 2, v: 7, oye: { testimonios: (d, o, n) => { curar(o.v * n); burst(me.x, 1, me.z, 20, 4, SALINO, 0.1, 6); } }, dice: o => `Cada vez que juntas nueve testimonios te curas ${o.v}.`, chiste: 'Se cargan con la luna. La luna no da recibo.' },
  // Pacts: the devil keeps the books of the mill
  { id: 'contrato', nombre: 'El contrato indefinido', r: 'pacto', tags: '', max: 1, por: { dano: 1.6, cura: 0 }, dice: o => `Todo lo que haces pega un ${pct(o.por.dano - 1)} más.`, precio: () => 'Sin derecho a descanso: la F ya no te cura.', mide: ['dano', 'cura'], chiste: 'La duración la pone el contable.' },
  { id: 'pluma', nombre: 'La pluma del contable', r: 'pacto', tags: 'rezo', max: 1, por: { enfria: 0.6 }, v: 4, oye: { habilidad: (d, o) => { state.hp = Math.max(1, state.hp - o.v); pop(me.x, 2.6, me.z, '-' + o.v, '#ff5a4a', 20); } }, dice: o => `Todas tus habilidades vuelven un ${pct(1 - o.por.enfria)} antes.`, precio: o => `Cada habilidad te cuesta ${o.v} de vida.`, mide: 'enfria', chiste: 'Tinta roja. No preguntes de quién.' },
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
    oye: { paso: (dt, o) => { mj.quieto = Math.hypot(me.x - me.px, me.z - me.pz) > 0.8 * dt ? 0 : (mj.quieto || 0) + dt; if (mj.quieto < 1) return; state.hp = Math.max(1, state.hp - o.v * dt); me.kx += (vr() - 0.5) * 1.1; me.kz += (vr() - 0.5) * 1.1; if (tickN % 40 === 0) pop(me.x, 2.7, me.z, '¡Camina!', LIMA, 20); if (vr() < 0.3) spark(me.x, 1.2, me.z, (vr() - 0.5) * 3, 2.5, (vr() - 0.5) * 3, 0.4, 0.07, ACIDO, 5); } } },
  { id: 'toro', nombre: 'Toro Prieto', r: 'guali', fam: 'fue', grado: 1, max: 1, tags: '', suma: { dano: 0.2, empuje: 0.5 }, por: { cura: 0.5 }, dice: o => `Pegas un ${pct(o.suma.dano)} más y empujas un ${pct(o.suma.empuje)} más.`, precio: () => 'La F te cura la mitad.', mide: ['dano', 'cura'], chiste: 'Te pone la mano como puerta de banco.' },
  { id: 'pilon', nombre: 'Mano de Pilón', r: 'guali', fam: 'fue', grado: 2, max: 1, tags: '', suma: { dano: 0.15, melee: 0.2, vida: 0.25 }, dice: o => `Un ${pct(o.suma.vida)} más de vida máxima, y pegas un ${pct(o.suma.dano + o.suma.melee)} más de cerca.`, precio: () => 'Cada golpe que das te arrastra un paso adelante.', mide: ['vida', 'melee'], chiste: 'El que lo probó todavía está pegando.',
    oye: { golpe: d => { if (cerca(d) && mj.arrastra !== tickN) { mj.arrastra = tickN; me.kx += Math.sin(me.yaw) * 8; me.kz += Math.cos(me.yaw) * 8; } } } },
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
    4: { dice: 'quien muere ardiendo prende a los de al lado.', oye: { muerte: d => { if (d.f.ardeT > 0) { const f = d.f; luego(0.08, () => { burst(f.x, 0.8, f.z, 12, 5, TINT.ember, 0.13, 5); aLos(f.x, f.z, 2.4, o => prender(o, 12, 2.5)); }); } } } } },
  sal: { 2: { dice: 'todos tus golpes frenan un poco.', oye: { golpe: d => frenar(d.f, 0.22, 1.2) } },
    4: { dice: 'los frenados reciben un 35 % más de daño.', oye: { golpe: d => { if (d.f.frenoT > 0) { efecto(d.f, d.dmg * 0.35 / me.mods.dano); if (vr() < 0.4) burst(d.f.x, 1.1, d.f.z, 3, 4, SALINO, 0.08, 4); } } } } },
  hierro: { 2: { dice: 'cada ocho golpes saltan esquirlas alrededor.', oye: { golpe: d => { if (++mj.golpes % 8 === 0) { burst(d.f.x, 1, d.f.z, 12, 8, [2.2, 2.4, 3.6], 0.09, 4); onda(d.f.x, d.f.z, 1.9, 20, 5, [1.4, 1.7, 3.2], '#c9d2ff'); } } } },
    4: { dice: 'dos machetes giran a tu alrededor.' } },
  ron: { 2: { dice: 'cada doce muertos, un trago: 5 de vida.', oye: { muerte: () => { if (++mj.almas % 12 === 0) { curar(5); pop(me.x, 2.6, me.z, '+5', '#ffcf4a', 20); } } } },
    4: { dice: 'cada 14 s te da la furia: 4 s pegando y corriendo más.', oye: { paso: dt => { if (mj.furia > 0) { mj.furia -= dt; if (vr() < 0.6) spark(me.x + (vr() - 0.5), 0.3, me.z + (vr() - 0.5), 0, 3.4, 0, 0.4, 0.11, TINT.gold, -2); } else if ((mj.furiaT -= dt) <= 0) { mj.furiaT = 14; mj.furia = 4; pop(me.x, 3, me.z, '¡FURIA!', '#ffcf4a', 32); sfx.tambor(); onda(me.x, me.z, 3, 10, 10); } } }, vivo: m => { if (mj.furia > 0) { m.cadencia *= 1.5; m.vel *= 1.2; } } } },
  rezo: { 2: { dice: 'cada quince muertos cae una luz sobre el más fuerte.', oye: { muerte: () => { if (++mj.rezos >= 15) { mj.rezos = 0; const n = mj.cuenta.rezo >= 4 ? 3 : 1; luego(0.15, () => { for (const f of fuertes(n)) luzCae(f, 75, n > 1 ? 2.2 : 0); if (n > 1) curar(4); }); } } } },
    4: { dice: 'la luz cae sobre tres, y te cura 4.' } },
};
const etiquetas = o => (o.tags ? o.tags.split(' ') : []);

// The stat a card shows as before and after, read from the real game so it never lies.
const numero = (k, si) => (CONFIG[k] ? CONFIG[k].value : si);
const MEDIDAS = {
  vida: m => ['Vida', Math.round(N('hp') * m.vida)], enfria: m => ['Q', dec(SKILLS.KeyQ.cd() * m.enfria) + ' s'],
  dano: m => ['Golpe', dec(N('melee_damage') * m.dano * m.melee)], melee: m => ['Golpe', dec(N('melee_damage') * m.dano * m.melee)], tiro: m => ['Tiro', dec(N('shot_damage') * m.dano * m.tiro)],
  cadencia: m => ['Golpes por segundo', dec(m.cadencia / N('melee_period'))], vel: m => ['Velocidad', dec(N('speed') * m.vel)], area: m => ['Tamaño', pct(m.area)], alcance: m => ['Alcance', dec(N('shot_range') * m.alcance)],
  empuje: m => ['Empuje', pct(m.empuje)], cura: m => ['Cura de la F', pct(m.cura)], xp: m => ['Jornal', pct(m.xp)], robo: m => ['Vida por corte', dec(numero('aa_heal', 0) + m.robo)],
  armadura: m => ['Un cañero te quita', Math.max(1, numero('zombie_damage', 6) - m.armadura)], critico: m => ['Críticos', pct(m.critico)], regen: m => ['Vida por segundo', dec(m.regen)],
  proyectiles: m => ['Proyectiles de más', m.proyectiles], perfora: m => ['Atraviesa', m.perfora], cargador: m => ['Cargador', (me.cargador ? me.cargador - me.mods.cargador : 6) + m.cargador],
  marca: m => ['Marca dorada', pct(m.marca)], presion: m => ['Ovación', pct(m.presion)], jumo: m => ['Cervezas encima', 3 + m.jumo], novena: m => ['Cada muerto cuenta', 1 + m.novena],
};
