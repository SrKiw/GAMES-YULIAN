// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The fight: the hero, the horde, every blow, where it counts and what it does.
'use strict';

// ---- Simulation -----------------------------------------------------------------------------
let scene, state, me, foes, shots, zones, blades, horde, nextId = 0, run = 0;
let tiros, barridos, ondas, campos, cadenas; // what the hero has in the air: shots, blades mid-sweep, blasts, ground, chains
const KIND = { z: { r: 0.42, m: 1, size: 1.02, alto: 1.75 }, c: { r: 0.46, m: 2, size: 1.12, alto: 2.35 }, b: { r: 1.1, m: 16, size: 1.12, alto: 2.3 } }; // r: the body, what shoves. Where it is hit is tune.z_hit, c_hit, b_hit
const CLASES = { sword: 'sw', archer: 'ar', heavy: 'he', mage: 'ma' }; // each class and its prefix in config.js
let elegida = params.get('clase') || 'sword'; // the class picked on the select screen
const N = k => tune[CLASES[me.cls] + '_' + k];  // a number of this class: N('hp'), N('melee_range')
const MUL = k => me.mods[k] ?? 1, SUM = k => me.mods[k] ?? 0; // what the cards changed: see CONTRATO.md
const maxVida = () => Math.round(N('hp') * me.mods.vida);
const alcanceMelee = () => N('melee_range') * MUL('area') * (1 + tune.sw_jumo_arc * me.jumo), alcanceTiro = () => N('shot_range') * MUL('alcance');
const arcoMelee = () => Math.min(Math.PI, N('melee_arc') * (1 + tune.sw_jumo_arc * me.jumo) * Math.PI / 180);
const fuerza = (d, tipo) => d * MUL('dano') * (tipo === 'melee' ? MUL('melee') * (1 + tune.sw_jumo_damage * me.jumo) : tipo === 'tiro' ? MUL('tiro') : 1); // what a blow of this kind is worth now
const anim = (name, dur) => { me.anim = { name, t: 0, dur }; }; // what the body is doing: see CONTRATO.md
const alRato = (t, fn) => me.cola.push({ t, fn }); // something he does a moment later, in the fixed step

function reset() {
  seed = (Number(params.get('seed')) || CONFIG.seed) + run * 7919; vr = gen(seed ^ 0x5bd1e995);
  // state: what a check reads. state.gained: what this run gained, the line the ending shows.
  state = { t: 0, score: 0, kills: 0, hp: 100, streak: 0, best: 0, alive: 0, x: 0, z: 2.5, casts: 0, cuts: 0, shots: 0, won: false, gained: '' };
  me = { cls: elegida, anim: { name: 'idle', t: 0, dur: 1 }, x: 0, z: 2.5, y: 0, px: 0, pz: 2.5, kx: 0, kz: 0, yaw: 0.8, order: null, hover: 0, aim: false, buf: null, cola: [], walk: 0, mv: 0, slow: 0, down: 0,
    aa: 0, tt: 0, rec: 0, wind: 0, golpe: null, sx: 0, sz: 0, combo: 0, comboT: 0, swing: 0, flip: 1, lock: 0, shot: 0, dash: 0, dashV: 0, ddx: 0, ddz: 0, grace: 0, hurt: 0, drink: 0, embiste: null, chorro: null, caldera: 0,
    balas: tune.ar_mag, cargador: tune.ar_mag, recarga: null, rapido: false, veloz: 0, velozT: 0, emboscada: 0, jumo: 0, jumoT: 0, frio: 0, hipoT: 2, presion: 0, novena: 0, gratis: false,
    cd: { KeyQ: 0, KeyW: 0, KeyE: 0, KeyR: 0, KeyD: 0, KeyF: 0 } };
  empezarMejoras(); state.hp = maxVida();
  foes = []; shots = []; zones = []; blades = []; tiros = []; barridos = []; ondas = []; campos = []; cadenas = [];
  horde = { owed: 0, front: rng() * TAU, frontT: 10, cuad: Math.floor(rng() * 3), surge: tune.surge_every, pack: 0, packA: 0, packC: 0, cig: tune.cig_first, baca: tune.baca_first, stop: 0, aire: 0.14, streakT: 0, said: 0, seen: {}, end: 0, dying: 0, hint: 0, hintT: 0, did: {}, ghost: 0 };
  limpiarEfectos(); growCane(); placeCamera(me.x, me.z, tune.view_height);
}
function foe(k, x, z, o = {}) { // cuad: the crew it came with, one of three; unless told, whoever stands on the same side
  const K = KIND[k], hp = { z: tune.zombie_hp, c: tune.cig_hp, b: tune.baca_hp }[k];
  const f = { id: ++nextId, k, x, z, px: x, pz: z, kx: 0, kz: 0, y: 0, vy: 0, yaw: Math.atan2(me.x - x, me.z - z), hp, max: hp, r: K.r, hr: tune[k + '_hit'], m: K.m, st: 'walk', t: 0, cd: 1.6, rise: 1, dead: 0, flash: 0, hid: false,
    walk: rng() * TAU, sp: 0.86 + rng() * 0.3, a: rng() * TAU, side: rng() < 0.5 ? -1 : 1, shade: 1.45 + rng() * 0.6, dx: 0, dz: 1, step: 0, hits: 0, cuad: Math.floor((Math.atan2(x - me.x, z - me.z) / TAU + 1) * 3) % 3,
    lean: 0, leanA: 0, sq: 0, sqv: 0, frenoK: 0, frenoT: 0, aguante: 0, firme: 0, choque: 0, ...o };
  foes.push(f); return f;
}
const near = f => Math.hypot(f.x - me.x, f.z - me.z);
const alive = f => !f.dead && f.rise < 0.75;
function solid(o, r, wx = 0, wz = 0) { // pushed out of what is solid; walking straight at it slides round
  let hitOne = null;
  for (const s of SOLIDS) {
    const dx = o.x - s.x, dz = o.z - s.z, R = r + s.r, d2 = dx * dx + dz * dz; if (d2 >= R * R) continue;
    const d = Math.sqrt(d2) || 0.01, nx = dx / d, nz = dz / d; o.x = s.x + nx * R; o.z = s.z + nz * R; hitOne = s;
    if (wx * nx + wz * nz < -0.75) { const side = (o.side || 1) * (wx * -nz + wz * nx >= 0 ? 1 : -1) * (o.side || 1); o.x += -nz * side * 0.05; o.z += nx * side * 0.05; }
  }
  const lim = HALF - 0.4; if (Math.abs(o.x) > lim || Math.abs(o.z) > lim) { o.x = clamp(o.x, -lim, lim); o.z = clamp(o.z, -lim, lim); hitOne = hitOne || o; }
  return hitOne;
}

// ---- The shapes a blow is measured with. They are the same ones that are drawn ------------------
// How far a point is from a slice of a circle with its tip at the origin: 0 inside. An enemy is hit when that is under f.hr.
function aSector(dx, dz, yaw, medio, r) {
  const d = Math.hypot(dx, dz); if (medio >= Math.PI) return Math.max(0, d - r); const b = Math.abs(angDiff(yaw, Math.atan2(dx, dz))) - medio; if (b <= 0) return Math.max(0, d - r);
  const al = d * Math.cos(b); return al <= 0 ? d : al < r ? d * Math.sin(b) : Math.hypot(al - r, d * Math.sin(b));
}
function tocaTramo(px, pz, dx, dz, largo, x, z, R) { // where along a stretch it first touches a circle; -1 if it never does
  const mx = px - x, mz = pz - z, b = mx * dx + mz * dz, c = mx * mx + mz * mz - R * R; if (c <= 0) return 0; if (b >= 0) return -1; const q = b * b - c; if (q < 0) return -1; const t = -b - Math.sqrt(q); return t <= largo ? t : -1;
}

// ---- Damage. One place for every blow, so the numbers, the blood and the payback agree -----------
// op: { tipo, quiet, aturde } as in CONTRATO.md, and besides: peso (how hard: 1 a cut, 3 a gun, 5 a man falling
// from the sky), sube (lifts), px, pz (where it goes in), ajeno (it was not the hero's doing)
let enGancho = 0; // a card that strikes back when it hears a blow must not hear its own
function strike(f, dmg, kx = 0, kz = 0, op = {}) {
  if (op === true) op = { quiet: true }; if (!alive(f)) return 0;
  const tipo = op.tipo || 'efecto', mio = !op.ajeno, peso = op.peso ?? (op.quiet ? 0 : 1);
  if (f.hid) { // found by her footprints
    dmg *= 2; f.hid = false; f.st = 'rest'; f.t = 1.4; pop(f.x, 2.6, f.z, '¡La pillaste!', GOLD, 24); horde.did.found = true;
  }
  if (f.k === 'b' && f.st === 'stun') dmg *= 2;
  const crit = mio && tipo !== 'efecto' && SUM('critico') > 0 && rng() < SUM('critico'); if (crit) dmg *= 2;
  const v = Math.hypot(kx, kz), ux = v ? kx / v : 0, uz = v ? kz / v : 0, w = (f.m > 9 ? 0.06 : 1 / Math.sqrt(f.m)) * (mio ? MUL('empuje') : 1);
  f.hp -= dmg; f.flash = op.quiet ? 0.05 : 0.1; f.kx += kx * w; f.kz += kz * w; const s = Math.hypot(f.kx, f.kz); if (s > 30) { f.kx *= 30 / s; f.kz *= 30 / s; }
  if (op.sube && f.m < 9) { f.vy = op.sube * (0.85 + vr() * 0.3); f.sq = -0.6; }
  if (op.quiet) { if (vr() < 0.3) burst(f.x, 1, f.z, 1, 3, TINT.blood, 0.11, 4); }
  else {
    const px = op.px ?? f.x - ux * f.hr * 0.55, pz = op.pz ?? f.z - uz * f.hr * 0.55; impacto(px, 1.05 + f.y, pz, (0.5 + 0.13 * Math.min(5, peso)) * (crit ? 1.6 : 1), crit ? TINT.gold : tintaHeroe());
    chorro(px, 1.1 + f.y, pz, ux, uz, 3 + Math.round(peso * 2), 4 + v * 0.4, TINT.blood, 0.12); chorro(px, 1.1 + f.y, pz, ux, uz, 2 + Math.round(peso), 3 + v * 0.3, tinteDe(f), 0.1, 0.8); // blood, and the paint of its crew
    if (peso > 1.5 && vr() < 0.5) stain(f.x + ux * 0.8, f.z + uz * 0.8, 0.34, false, Math.atan2(ux, uz));
    tambaleo(f, ux, uz, peso);
  }
  if (op.aturde && f.st !== 'charge') { f.st = 'stun'; f.t = op.aturde * (f.k === 'b' ? 0.7 : 1); }
  if (mio && tipo !== 'efecto') aplaudir(tune.he_cheer_hit * (op.quiet ? 0.2 : 1));
  if (mio && !enGancho) { enGancho++; gancho('golpe', { f, dmg, kx, kz, tipo }); enGancho--; }
  if (f.hp <= 0 && !f.dead) kill(f, kx, kz, tipo, mio);
  return dmg;
}
function tambaleo(f, ux, uz, peso) { // it bends the way it was hit, flattens, and drops what it was about to do
  const a = ux || uz ? Math.atan2(ux, uz) : f.yaw + Math.PI; if (f.k !== 'b') { f.lean = Math.min(1, 0.42 + 0.2 * peso); f.leanA = a; f.sq = Math.min(1, 0.4 + 0.2 * peso); f.sqv = 0; if (f.st !== 'stun') { f.st = 'hit'; f.t = tune.stagger * (0.7 + 0.3 * Math.min(5, peso)); } f.y = f.vy > 0 ? f.y : Math.max(0, f.y); return; }
  f.aguante += peso; f.lean = Math.max(f.lean, 0.16); f.leanA = a; f.sq = Math.max(f.sq, 0.18); // the bacá only gives to something big, or to many in a row
  if ((peso >= 3 || f.aguante >= tune.baca_poise) && f.firme <= 0 && f.st !== 'charge' && f.st !== 'stun') { f.st = 'hit'; f.t = 0.6; f.lean = 0.75; f.sq = 0.5; f.aguante = 0; f.firme = 2.6; shake(0.3); }
}
function amarrar(f, k, t) { f.frenoK = Math.max(f.frenoT > 0 ? f.frenoK : 0, k * (f.m > 9 ? 0.5 : 1)); f.frenoT = Math.max(f.frenoT, t); } // slowed: share of speed lost, and for how long. The cards write the same two
function pausa(o, n, peso) { // the world holds its breath: longer for more bodies and a heavier hand, never past 0.09 s a blow. It runs on credit, so a slaughter does not turn into a slide show
  const mas = Math.min(0.09 - (o.parada || 0), 0.02 + 0.006 * n + 0.008 * peso, horde.aire); if (mas < 0.012) return; o.parada = (o.parada || 0) + mas; horde.aire -= mas; horde.stop = Math.max(horde.stop, mas * tune.hitstop / 0.045);
}
const LINES = [[10, 'Diez menos en la nómina', 'El capataz ni se enteró.'], [25, 'Bienaventurados los que descansan', 'porque a estos no los dejaron.'], [50, 'Medio batey en paz', 'La campana insiste. Tú también.'],
  [100, 'Cien almas devueltas', 'El ingenio las descontará de tu paga.'], [200, 'Ni el diablo pidió tantas', 'Pregunta si buscas empleo fijo.'], [350, 'La tierra ya no cabe en la tierra', 'Evangelio de la Caña, última hoja.']];
function kill(f, kx = 0, kz = 0, tipo = 'efecto', mio = true) {
  f.dead = 0.001; f.st = 'dead'; f.hid = false; const v = Math.hypot(kx, kz), yaw = Math.atan2(kx, kz);
  f.vy = 2.6 + Math.min(5, v * 0.24) + vr() * 1.5 + Math.max(0, f.vy) * 0.5; f.kx = kx * 0.62 / Math.sqrt(f.m); f.kz = kz * 0.62 / Math.sqrt(f.m); f.spin = (vr() - 0.5) * 9;
  state.kills++; state.streak++; state.best = Math.max(state.best, state.streak); horde.streakT = 2.6; state.score += { z: 10, c: 100, b: 300 }[f.k];
  for (const c in me.cd) if (c !== 'KeyF' || me.cls === 'sword') me.cd[c] = Math.max(0, me.cd[c] - tune.kill_refund * (f.k === 'z' ? 1 : f.k === 'c' ? 8 : 20)); // each one brings the next key closer, and the next beer
  if (me.cls === 'mage' && !me.gratis && (me.novena = Math.min(tune.ma_novena, me.novena + 1 + SUM('novena'))) >= tune.ma_novena) { me.gratis = true; sfx.altar(); pop(me.x, 2.9, me.z, '¡Nueve testimonios!', '#9fd8ff', 26); }
  gancho('muerte', { f, kx, kz, tipo }); stain(f.x, f.z, f.k === 'b' ? 1.7 : 0.62); if (v > 6) stain(f.x + Math.sin(yaw) * 1.3, f.z + Math.cos(yaw) * 1.3, 0.4, false, yaw);
  burst(f.x, 1.1, f.z, f.k === 'z' ? 6 : 26, 4.5, TINT.blood, 0.13, 5); burst(f.x, 1.2, f.z, f.k === 'z' ? 4 : 20, 5, tinteDe(f), 0.11, 6); sfx.die();
  if (f.k !== 'z') { horde.stop = Math.max(horde.stop, 0.09 * tune.hitstop / 0.045); shake(f.k === 'b' ? 0.9 : 0.5); burst(f.x, 1.2, f.z, 18, 6, TINT.gold, 0.1, 6); if (f.k === 'b') { sfx.slam(); say('EL BACÁ VUELVE AL TRATO', 'Alguien, en una casa grande, acaba de perderlo todo.'); } }
  for (const [n, big, small] of LINES) if (state.streak === n && horde.said < n) { horde.said = n; say(big, small, 2.8); }
}
function hurt(d, x, z, push = 5) {
  if (me.grace > 0 || me.dash > 0 || me.caldera > 0 || horde.dying || state.won) return;
  d = Math.max(1, d * (me.cls === 'heavy' ? 1 - tune.he_guard : 1) - SUM('armadura')); state.hp -= d; aplaudir(d * tune.he_cheer_hurt); gancho('herida', { d, x, z }); me.grace = tune.hit_grace; me.hurt = 0.2; fxs.pain = Math.min(1.2, 0.35 + d / 22); shake(0.2 + d / 50); sfx.hurt(); if (me.anim.name === 'idle' || me.anim.name === 'run') anim('herido', 0.24);
  const dx = me.x - x, dz = me.z - z, l = Math.hypot(dx, dz) || 1; me.kx += dx / l * push; me.kz += dz / l * push; empujon(dx / l, dz / l, 0.08 + d / 120); burst(me.x, 1.2, me.z, 6, 3, TINT.blood, 0.1, 4);
  if (state.hp <= 0 && gancho('mortal')) { state.hp = Math.max(1, state.hp); me.grace = Math.max(me.grace, 1); } // something he carries would not let him
  if (state.hp <= 0) { state.hp = 0; horde.dying = 0.001; me.order = null; sfx.fall(); events.push({ step: tickN, what: 'dead' }); }
}

// ---- The blade: it crosses its arc in a tenth of a second and cuts each body as it reaches it ----
function barrer(o) { // { yaw, medio, dir, r, dur, dano, empuje, peso, tipo }
  const b = { id: ++nextId, x: me.x, z: me.z, y: 0.8, t: 0, k: 0, fin: FIN_TRAZO, hit: new Set(), n: 0, pop: null, tinte: tintaHeroe(), ancho: 0.34, ...o }; barridos.push(b);
  cutCane(b.x, b.z, b.r, b.yaw, b.medio >= Math.PI ? -2 : Math.cos(b.medio)); return b;
}
function barridosStep(dt) {
  for (const b of barridos) {
    if (b.k >= 1) { b.fin -= dt; continue; } b.x = me.x; b.z = me.z; const k0 = b.k, q = Math.min(1, (b.t += dt) / b.dur); b.k = 1 - (1 - q) * (1 - q) * (1 - q * 0.35); // leaves fast, arrives soft
    const medio = (b.k - k0) * b.medio, yaw = b.yaw + b.dir * ((k0 + b.k) - 1) * b.medio; let n = 0, sum = 0, fx = 0, fz = 0, ex = 0, ez = 0; // the slice crossed in this step
    for (const f of foes) {
      if (!alive(f) || b.hit.has(f.id)) continue; const dx = f.x - b.x, dz = f.z - b.z; if (aSector(dx, dz, yaw, medio, b.r) >= f.hr) continue; b.hit.add(f.id);
      const d = Math.hypot(dx, dz) || 0.01, ux = dx / d, uz = dz / d, g = b.dir * 0.5; let kx = ux + uz * g, kz = uz - ux * g; const l = Math.hypot(kx, kz) || 1; kx /= l; kz /= l; // outwards, and a little the way the blade goes
      const p = Math.max(0.2, d - f.hr * 0.55); sum += strike(f, b.dano, kx * b.empuje, kz * b.empuje, { tipo: b.tipo, peso: b.peso, px: b.x + ux * p, pz: b.z + uz * p }); n++; fx += f.x; fz += f.z; ex += kx; ez += kz;
    }
    if (!n) continue; b.n += n; const l = Math.hypot(ex, ez) || 1; if (b.tipo === 'melee') state.hp = Math.min(maxVida(), state.hp + (tune.aa_heal + SUM('robo')) * n);
    b.pop = feed(b.pop, fx / n, fz / n, sum, '#fff3d6', 19 + Math.min(12, b.n) + b.peso * 2); sfx.golpe(n, b.peso); pausa(b, n, b.peso); empujon(ex / l, ez / l, 0.05 + 0.045 * b.peso); if (b.n > 3 || b.peso > 2) shake(0.1 + 0.06 * b.peso); horde.did.cut = true;
  }
  barridos = barridos.filter(b => b.k < 1 || b.fin > 0);
}

// ---- What flies: it hits what its path crossed, not where it happens to be, so nothing is skipped ---
function tirar(tipo, yaw, o) { // { v, r, queda, dano, empuje, peso, perfora, busca, presa, revienta, salpica }
  const dx = Math.sin(yaw), dz = Math.cos(yaw), s = { tipo, id: ++nextId, x: me.x, z: me.z, y: 1.1, dx, dz, edad: 0, hit: new Set(), grupo: {}, tipoGolpe: 'tiro', ...o }; s.px = s.x; s.pz = s.z; tiros.push(s); return s;
}
function tirosStep(dt) {
  for (const s of tiros) {
    s.px = s.x; s.pz = s.z; s.edad += dt;
    if (s.busca) { // the light looks for its body; if somebody else put it out, for the next
      let f = foes.find(v => v.id === s.presa && alive(v)); if (!f) { let bd = 8; for (const v of foes) { if (!alive(v) || v.hid || s.hit.has(v.id)) continue; const d = Math.hypot(v.x - s.x, v.z - s.z); if (d < bd) { bd = d; f = v; } } s.presa = f ? f.id : 0; }
      if (f) { const a = Math.atan2(s.dx, s.dz), g = angDiff(a, Math.atan2(f.x - s.x, f.z - s.z)), n = a + clamp(g, -s.busca * dt, s.busca * dt); s.dx = Math.sin(n); s.dz = Math.cos(n); }
      if (vr() < 0.6) spark(s.x, s.y, s.z, (vr() - 0.5), 0.5, (vr() - 0.5), 0.3, 0.08, TINT.blue, 1);
    }
    const largo = Math.min(s.v * dt, s.queda), cruza = []; let hasta = largo; s.queda -= largo;
    for (const f of foes) { if (!alive(f) || s.hit.has(f.id)) continue; const t = tocaTramo(s.px, s.pz, s.dx, s.dz, largo, f.x, f.z, f.hr + s.r); if (t >= 0) cruza.push([t, f]); }
    if (cruza.length > 1) cruza.sort((p, q) => p[0] - q[0]);
    for (const [t, f] of cruza) { s.hit.add(f.id); choca(s, f, s.px + s.dx * t, s.pz + s.dz * t); if (s.revienta || s.perfora-- <= 0) { s.fin = true; hasta = t; break; } if (s.busca) { s.presa = 0; s.queda = Math.max(s.queda, 6); } }
    if (!s.fin) for (const o of SOLIDS) { const t = tocaTramo(s.px, s.pz, s.dx, s.dz, largo, o.x, o.z, o.r * 0.8); if (t >= 0 && s.edad > 0.02 && !s.gordo) { s.fin = true; hasta = Math.min(hasta, t); burst(s.px + s.dx * t, s.y, s.pz + s.dz * t, 4, 3, TINT.straw, 0.08, 3, 0.4); } }
    if (s.tipo === 'perdigon') for (const q of campos) if (q.tipo === 'fuego' && q.t > 0 && q.edad > 0.4 && tocaTramo(s.px, s.pz, s.dx, s.dz, hasta, q.x, q.z, q.r) >= 0) detonate(q); // a shot sets the cane off
    s.x = s.px + s.dx * hasta; s.z = s.pz + s.dz * hasta; if (s.gordo || s.revienta) cutCane(s.x, s.z, s.r + 0.4); if (s.queda <= 0) s.fin = true;
    if (s.revienta && vr() < 0.7) nube(s.x, s.y, s.z, (vr() - 0.5), 0.6, (vr() - 0.5), 0.3, 0.16 + vr() * 0.12, TINT.gas);
    if (s.fin && s.revienta) { estallar({ x: s.x, z: s.z, r: s.revienta, dur: 0.1, dano: s.dano, empuje: 11, peso: s.peso, tipo: s.tipoGolpe, tinte: CLARO.violet }); nubarron(s.x, s.z, 11, s.revienta, TINT.gas, 0.75); sfx.revienta(); blastLight(s.x, s.z, 6); }
  }
  tiros = tiros.filter(s => !s.fin);
}
function choca(s, f, x, z) {
  if (s.revienta) return; const k = 1 - 0.3 * Math.min(1, s.hit.size - 1) * (s.gordo ? 0 : 1); // each body it goes through costs it something
  const d = strike(f, s.dano * k, s.dx * s.empuje, s.dz * s.empuje, { tipo: s.tipoGolpe, peso: s.peso, px: x + s.dx * 0.2, pz: z + s.dz * 0.2 }); s.grupo.pop = feed(s.grupo.pop && s.grupo.pop.t < 0.5 ? s.grupo.pop : null, f.x, f.z, d, '#fff3d6', 17 + s.peso * 4); horde.did.tiro = true;
  sfx.golpe(1, s.peso * 0.7); if (s.gordo || (s.tipo === 'perdigon' && s.grupo.pop.v > 24)) pausa(s.grupo, 1, s.peso); empujon(s.dx, s.dz, 0.03 + 0.02 * s.peso);
  if (s.salpica) { burst(x, 1.1, z, 9, 4, TINT.blue, 0.09, 3, 0.4); for (const v of foes) if (v !== f && alive(v)) { const dx = v.x - x, dz = v.z - z, l = Math.hypot(dx, dz) || 0.01; if (l < s.salpica + v.hr) strike(v, s.dano * 0.5, dx / l * 4, dz / l * 4, { tipo: s.tipoGolpe, peso: 0.5 }); } }
}

// ---- Blasts: a front that runs outward and hits each body when it gets there -----------------------
function estallar(o) { ondas.push({ id: ++nextId, t: 0, k: 0, yaw: 0, medio: Math.PI, dur: 0.14, fin: FIN_TRAZO, hit: new Set(), n: 0, pop: null, empuje: 10, peso: 2, tipo: 'efecto', gordo: 1, tinte: tintaHeroe(), ...o }); }
function ondasStep(dt) {
  for (const w of ondas) {
    if (w.k >= 1) { w.fin -= dt; continue; } w.k = Math.min(1, (w.t += dt) / w.dur); let n = 0, sum = 0;
    for (const f of foes) { const dx = f.x - w.x, dz = f.z - w.z; if (!alive(f) || w.hit.has(f.id) || aSector(dx, dz, w.yaw, w.medio, w.r * w.k) >= f.hr) continue; w.hit.add(f.id); const d = Math.hypot(dx, dz) || 0.01;
      sum += strike(f, w.dano, dx / d * w.empuje, dz / d * w.empuje, { tipo: w.tipo, peso: w.peso, aturde: w.aturde, sube: w.sube }); n++; }
    if (n) { w.n += n; w.pop = feed(w.pop, w.medio < Math.PI ? w.x + Math.sin(w.yaw) * w.r * 0.6 : w.x, w.medio < Math.PI ? w.z + Math.cos(w.yaw) * w.r * 0.6 : w.z, sum, '#ffe9a0', 24 + Math.min(14, w.n)); sfx.golpe(n, w.peso); pausa(w, n, w.peso); }
  }
  ondas = ondas.filter(w => w.k < 1 || w.fin > 0);
}
function detonate(q) { // the burning cane goes up at once
  q.t = 0; const R = q.r * 1.4; sfx.boom(); shake(1); blastLight(q.x, q.z, 30); estallar({ x: q.x, z: q.z, r: R, dur: 0.13, dano: fuerza(tune.e_blast, 'E'), empuje: 20, peso: 3.5, tipo: 'E', tinte: CLARO.gold, gordo: 1.7 });
  burst(q.x, 0.6, q.z, 60, 11, TINT.gold, 0.16, 8, 0.7, 12); nubarron(q.x, q.z, 12, R, TINT.smoke, 0.8); scorch(q.x, q.z, R * 0.8); cutCane(q.x, q.z, R); horde.did.combo = true;
}

// ---- Orders: the mouse and the keys, in League's language -----------------------------------------------
function aSegmento(x, y, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? clamp(((x - ax) * dx + (y - ay) * dy) / l, 0, 1) : 0; return Math.hypot(x - ax - dx * t, y - ay - dy * t); }
function elegirBlanco() { // the whole figure answers, feet to head, and a little round it; the one already pointed at is harder to lose
  const k = H / viewH; let best = 0, bs = 0;
  for (const f of foes) {
    if (!alive(f) || f.hid) continue; const s = worldToHud(f.x, f.y, f.z); if (Math.abs(s.x - mouse.x) > 190 || s.y - mouse.y > 260 || mouse.y - s.y > 120) continue;
    const mio = f.id === me.hover, R = (f.hr + tune.pick_slack + (mio ? tune.pick_stick : 0)) * k; let d = aSegmento(mouse.x, mouse.y, s.x, s.y, s.x, s.y - KIND[f.k].alto * CU.y * k);
    if (f.k === 'b') { const a = worldToHud(f.x - Math.sin(f.yaw) * 0.9, 1.2, f.z - Math.cos(f.yaw) * 0.9), b = worldToHud(f.x + Math.sin(f.yaw) * 1.7, 1.4, f.z + Math.cos(f.yaw) * 1.7); d = Math.min(d, aSegmento(mouse.x, mouse.y, a.x, a.y, b.x, b.y)); } // long as he is
    const v = 1 - d / R + (mio ? 0.3 : 0) + s.y * 0.0003; if (d < R && v > bs) { bs = v; best = f.id; } // the closest to the cursor; between two, the one in front
  }
  return best;
}
function romperGolpe() { const m = me; if (m.wind > 0 && m.golpe) { if (m.golpe.melee) m.aa = 0; else m.tt = 0; } m.wind = 0; m.golpe = null; } // called off before it left: it costs nothing
function orders() {
  placeCamera(me.x, me.z, tune.view_height);
  const p = hudToWorld(mouse.x, mouse.y); me.hover = elegirBlanco();
  const go = o => { romperGolpe(); me.rec = 0; me.order = o; }; // an order cuts the tail of the last blow, never the blow
  const mark = (x, z, tint) => { markers.push({ x, z, t: 0.32, tint }); };
  const advance = () => { go({ type: 'amove', x: p.x, z: p.z }); mark(p.x, p.z, TINT.red); me.aim = false; horde.did.amove = true; };
  if (pressed('KeyA')) { if (me.aim) advance(); else me.aim = true; }
  if (pressed('KeyS')) { go(null); me.aim = false; }
  if (mouse.lhit && me.aim) { if (me.hover) { me.order = { type: 'attack', id: me.hover }; me.aim = false; } else advance(); }
  if (mouse.rhit) {
    me.aim = false;
    if (mouse.shift) advance();
    else if (me.hover) { me.order = { type: 'attack', id: me.hover }; const f = foes.find(v => v.id === me.hover); mark(f.x, f.z, TINT.red); }
    else { go({ type: 'move', x: p.x, z: p.z }); mark(p.x, p.z, TINT.gold); }
  } else if (mouse.right && me.order && me.order.type === 'move') { me.order.x = p.x; me.order.z = p.z; } // held: he follows the cursor
  if (pressed('Space')) pulsoRecarga();
  if (pressed('KeyH')) { cajasVer = (cajasVer + 1) % 3; say(...[['LOS AROS', 'Cada uno marca dónde recibe el golpe un enemigo.', 2.6], ['TODAS LAS CAJAS', 'Dorado: lo que pega. Blanco: los cuerpos. Verde: donde te dan a ti.', 5], ['SIN CAJAS', 'Pulsa H otra vez y vuelven los aros.', 2.6]][cajasVer]); }
  for (const code in SKILLS) if (pressed(code)) me.buf = { code, t: 0.2 };
}

// ---- The hero ----------------------------------------------------------------------------------------------
function cool(dt) {
  for (const k of ['aa', 'tt', 'rec', 'grace', 'lock', 'swing', 'shot', 'hurt', 'drink']) me[k] = Math.max(0, me[k] - dt);
  if (me.comboT > 0 && (me.comboT -= dt) <= 0) me.combo = 0;
}
const velocidad = () => N('speed') * MUL('vel') * (1 - me.slow) * (1 + tune.ar_light * me.veloz) * (me.chorro ? tune.he_w_walk : 1);
const cercano = r => { let b = null, bd = r; for (const f of foes) { if (!alive(f) || f.hid) continue; const d = near(f) - f.hr; if (d < bd) { bd = d; b = f; } } return b; };
const puedeTirar = () => me.cls !== 'archer' || me.emboscada > 0 || (!me.recarga && me.balas > 0);
function empezarGolpe(f, melee, quieto) { // one button for both: the blade if it reaches, the shot if it does not
  const m = me, A = ARMAS[m.cls], cad = MUL('cadencia'), d = near(f) - f.hr; m.yaw = Math.atan2(f.x - m.x, f.z - m.z); m.sx = m.sz = 0;
  if (melee) {
    const c = A.golpes[m.combo], barre = tune.sweep_time * A.barre * (c.arco ? 1 : 1.35), paso = clamp(d - alcanceMelee() * 0.7, 0.1, tune.lunge * (quieto ? 0.4 : 1)); m.wind = tune.melee_windup * A.carga / cad; m.aa = N('melee_period') / cad;
    m.sx = Math.sin(m.yaw) * paso / m.wind; m.sz = Math.cos(m.yaw) * paso / m.wind; m.golpe = { melee, id: f.id, c, barre }; const cola = Math.min(0.24, m.aa * 0.32), dur = m.wind + barre + cola; anim(c.anim, dur); m.anim.a = m.wind / dur; m.anim.b = (m.wind + barre) / dur; m.rec = m.wind + barre + cola * 0.5; // a, b: between which k the blade is crossing
  } else {
    const cadT = cad * (m.rapido ? 1 + tune.ar_quick : 1) * (m.emboscada > 0 ? tune.ar_r_rate : 1); m.tt = N('shot_period') / cadT; m.wind = Math.min(0.11, m.tt * 0.13); m.golpe = { melee, id: f.id }; anim('tiro', Math.min(0.34, m.tt * 0.9)); m.rec = Math.min(0.2, m.tt * 0.5);
  }
}
function soltarGolpe() { // it leaves: from here on nothing stops it
  const m = me, g = m.golpe, A = ARMAS[m.cls], f = g && foes.find(v => v.id === g.id && alive(v)); m.golpe = null; if (!g) return; if (f) m.yaw = Math.atan2(f.x - m.x, f.z - m.z);
  if (!g.melee) { m.shot = 0.2; state.shots++; TIROS[m.cls](m.yaw, f); return; }
  const c = g.c, fin = c.anim === 'm3', medio = c.arco ? Math.min(Math.PI, arcoMelee() * c.arco) : Math.PI, yaw = medio >= Math.PI ? m.yaw + c.dir * (Math.PI - 0.75) : m.yaw; // all the way round starts just before the one he is after
  barrer({ yaw, medio, dir: c.dir, r: alcanceMelee() * c.r, dur: g.barre, dano: fuerza(N('melee_damage'), 'melee') * (fin ? tune.fin_damage : 1), empuje: tune.knock * A.empuje * (fin ? tune.fin_knock : 1), peso: A.peso * (fin ? 2.2 : 1), tipo: 'melee', ancho: A.ancho * (fin ? 1.25 : 1) });
  if (c.atras) { m.kx -= Math.sin(m.yaw) * c.atras; m.kz -= Math.cos(m.yaw) * c.atras; } m.combo = (m.combo + 1) % A.golpes.length; m.comboT = tune.combo_time; m.swing = 0.2; m.flip = c.dir; state.cuts++; A.suena(fin);
}
function lanzarTecla(dt) {
  const m = me; if (!m.buf) return; const { code } = m.buf, s = SKILLS[code]; m.buf.t -= dt;
  if (m.cd[code] <= 0 && m.lock <= 0) {
    const libre = m.gratis && (code === 'KeyQ' || code === 'KeyW' || code === 'KeyE'); if (libre) { m.gratis = false; m.novena = 0; horde.did.gratis = true; } m.cd[code] = libre ? 0 : s.cd() * MUL('enfria');
    m.buf = null; m.chorro = null; horde.did[code] = true; state.casts++; s.go(); gancho('habilidad', { code });
  } else if (m.buf.t <= 0) { m.buf = null; sfx.no(); }
}
function volar(dt) { // a dash; when he is the projectile, he also hits
  const m = me, x = m.x, z = m.z, p = Math.min(dt, m.dash); m.dash -= dt; m.x += m.ddx * m.dashV * p; m.z += m.ddz * m.dashV * p; m.mv = 1; m.walk += dt * 26; solid(m, 0.4); spark(m.x, 0.9 + vr() * 0.8, m.z, 0, 0.6, 0, 0.35, 0.3, TINT.smoke, -1);
  const e = m.embiste; if (e) { cutCane(m.x, m.z, 1.4); if (vr() < 0.7) nube(m.x, 0.4, m.z, (vr() - 0.5) * 3, 0.8, (vr() - 0.5) * 3, 0.4, 0.3 + vr() * 0.3, TINT.dust); const l = Math.hypot(m.x - x, m.z - z) || 0.01, ux = (m.x - x) / l, uz = (m.z - z) / l; let n = 0;
    for (const f of foes) { if (!alive(f) || e.hit.has(f.id) || tocaTramo(x, z, ux, uz, l, f.x, f.z, f.hr + e.ancho) < 0) continue; e.hit.add(f.id); const s = Math.sign((f.x - m.x) * m.ddz - (f.z - m.z) * m.ddx) || 1; n++; e.pop = feed(e.pop, f.x, f.z, strike(f, fuerza(tune.he_e_damage, 'E'), m.ddx * 9 + m.ddz * s * 15, m.ddz * 9 - m.ddx * s * 15, { tipo: 'E', peso: 3 }), '#ffe9a0', 26); }
    if (n) { sfx.golpe(n, 3); pausa(e, n, 2); empujon(m.ddx, m.ddz, 0.16); shake(0.3); } }
  if (m.dash <= 0) { m.grace = Math.max(m.grace, 0.12); m.embiste = null; }
}
function sostener(dt) { // the gas: it follows the cursor while he holds it
  const m = me, c = m.chorro, a = aim(), h = tune.he_w_arc * Math.PI / 180, R = tune.he_w_range * MUL('alcance'); m.yaw += angDiff(m.yaw, Math.atan2(a.dx, a.dz)) * Math.min(1, 14 * dt); c.t -= dt; c.tick -= dt; const sx = Math.sin(m.yaw), sz = Math.cos(m.yaw);
  for (let i = 0; i < 2; i++) { const b = m.yaw + (vr() + vr() - 1) * h, v = R * (1.9 + vr() * 0.9); nube(m.x + sx * 0.9, 1.1 + vr() * 0.2, m.z + sz * 0.9, Math.sin(b) * v, 0.4 + vr() * 0.8, Math.cos(b) * v, 0.55 + vr() * 0.25, 0.34 + vr() * 0.42, vr() < 0.25 ? TINT.white.map(q => q * 0.62) : TINT.gas); }
  if (c.tick <= 0) { c.tick += 0.1; let sum = 0, n = 0, fx = 0, fz = 0; for (const f of foes) { const dx = f.x - m.x, dz = f.z - m.z; if (!alive(f) || aSector(dx, dz, m.yaw, h, R) >= f.hr) continue; const d = Math.hypot(dx, dz) || 0.01, k = tune.he_w_push * (1.25 - 0.5 * Math.min(1, d / R)); n++; fx += f.x; fz += f.z;
      sum += strike(f, fuerza(tune.he_w_dps * 0.1, 'W'), dx / d * k, dz / d * k, { tipo: 'W', quiet: true }); amarrar(f, 0.4, 0.25); f.lean = Math.max(f.lean, 0.45); f.leanA = Math.atan2(dx, dz); if (f.k !== 'b' && f.st === 'wind') { f.st = 'hit'; f.t = 0.2; } }
    if (n) c.pop = feed(c.pop && c.pop.t < 0.5 ? c.pop : null, fx / n, fz / n, sum, '#e6c8ff', 20); }
  cutCane(m.x, m.z, R * 0.7, m.yaw, Math.cos(h)); if (c.t <= 0) m.chorro = null;
}
function saltar(dt) { // up from the third rope; what comes down is La Masa
  const m = me; m.caldera -= dt; const k = 1 - Math.max(0, m.caldera) / tune.he_r_wait; m.y = Math.sin(Math.min(1, k) * Math.PI) * 3.6; if (m.caldera > 0) return; m.caldera = m.y = 0; m.grace = Math.max(m.grace, 0.3);
  estallar({ x: m.x, z: m.z, r: tune.he_r_radius * MUL('area'), dur: 0.2, dano: fuerza(tune.he_r_damage, 'R'), empuje: 24, peso: 5, tipo: 'R', sube: 6, tinte: CLARO.violet, gordo: 2 }); sfx.boom(); sfx.slam(); shake(1.2); blastLight(m.x, m.z, 30); scorch(m.x, m.z, 2.4); cutCane(m.x, m.z, tune.he_r_radius * MUL('area'));
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, v = 9 + vr() * 6; nube(m.x + Math.sin(a), 0.3, m.z + Math.cos(a), Math.sin(a) * v, 0.8 + vr(), Math.cos(a) * v, 0.6 + vr() * 0.3, 0.45 + vr() * 0.4, TINT.dust); }
}
function heroStep(dt) { actuar(dt); cuerpo(); }
function actuar(dt) {
  const m = me; for (const k in m.cd) m.cd[k] = Math.max(0, m.cd[k] - dt);
  horde.aire = Math.min(0.14, horde.aire + dt * tune.hitstop_share); cool(dt); recursos(dt); for (const c of m.cola) c.t -= dt; while (m.cola.some(c => c.t <= 0)) m.cola.splice(m.cola.findIndex(c => c.t <= 0), 1)[0].fn();
  m.x += m.kx * dt; m.z += m.kz * dt; const damp = Math.exp(-9 * dt); m.kx *= damp; m.kz *= damp; m.mv = 0;
  if (m.caldera > 0) saltar(dt); if (m.dash > 0) return volar(dt);
  lanzarTecla(dt); if (m.dash > 0) return; if (m.chorro) sostener(dt);
  if (m.wind > 0) { const p = Math.min(dt, m.wind); m.x += m.sx * p; m.z += m.sz * p; m.wind -= dt; solid(m, 0.4); if (m.wind <= 0) soltarGolpe(); return; } // a short step in while he loads it
  const o = m.order, R = alcanceMelee(), T = alcanceTiro(), A = ARMAS[m.cls]; let goal = null, prey = null;
  if (!o) prey = cercano(T); // standing still, he still defends himself: near with the blade, far with the shot
  else if (o.type === 'attack') { prey = foes.find(f => f.id === o.id && !f.dead && !f.hid); if (!prey) m.order = { type: 'amove', x: m.x, z: m.z }; }
  else if (o.type === 'amove') { prey = cercano(Math.max(T, R + 1.4)); if (!prey) goal = o; }
  else goal = o;
  if (prey && !m.chorro) {
    const d = near(prey) - prey.hr, want = Math.atan2(prey.x - m.x, prey.z - m.z), corta = d <= R * 0.88 + (o ? tune.lunge * 0.5 : 0), listo = m.lock <= 0 && m.rec <= 0;
    if (corta || d <= T) { m.yaw += angDiff(m.yaw, want) * Math.min(1, 24 * dt);
      if (corta) { if (m.aa <= 0 && listo) empezarGolpe(prey, true, !o); }
      else if (m.tt <= 0 && puedeTirar()) { if (listo) empezarGolpe(prey, false); }
      else if (o && A.acerca) goal = prey; } // the short-armed close in while the gun is empty
    else if (o) goal = prey;
  }
  if (goal && m.lock <= 0 && (m.rec <= 0 || goal === o)) {
    const dx = goal.x - m.x, dz = goal.z - m.z, d = Math.hypot(dx, dz);
    if (d < 0.12) { if (m.order && m.order.type !== 'attack' && !mouse.right) m.order = null; }
    else { const v = velocidad(), st = Math.min(d, v * dt), s = m.jumo >= 3 ? Math.sin(m.walk * 0.32) * 1.5 * dt : 0; m.x += dx / d * st + dz / d * s; m.z += dz / d * st - dx / d * s; if (!m.chorro) m.yaw += angDiff(m.yaw, Math.atan2(dx, dz) + s * 14) * Math.min(1, 20 * dt); m.walk += dt * v * 1.75; m.mv = 1; sfx.step(); horde.did.move = true; // three beers: the ground moves
      if (tickN % 9 === 0) spark(m.x, 0.1, m.z, -dx / d + (vr() - 0.5), 0.8, -dz / d + (vr() - 0.5), 0.4, 0.17, TINT.dust, 1); if (m.veloz && tickN % 4 === 0) spark(m.x, 0.3 + vr() * 0.9, m.z, -dx / d * 2, 0.2, -dz / d * 2, 0.3, 0.06, TINT.green, 0, 0.6);
      if (m.jumo >= 3 && (m.hipoT -= dt) <= 0) { m.hipoT = 2.4 + vr() * 3; sfx.hipo(); pop(m.x, 2.7, m.z, '¡Hip!', '#ffe9a0', 22); }
      solid(m, 0.4, dx / d, dz / d); }
  }
  solid(m, 0.4);
}
function cuerpo() { // between one act and the next he stands, runs or reloads; walking cuts the tail of a blow, never the blow
  const m = me, A = m.anim, golpe = A.name[0] === 'm' || A.name === 'tiro', suelto = A.name === 'idle' || A.name === 'run' || A.name === 'recarga'; if (!suelto && A.t < A.dur && !(golpe && m.mv && m.wind <= 0 && A.t > A.dur * (A.b || 0.4))) return;
  if (m.recarga) { if (A.name !== 'recarga') anim('recarga', 1); m.anim.t = m.recarga.t; m.anim.dur = m.recarga.dur; return; }
  const n = m.mv ? 'run' : 'idle'; if (A.name !== n) anim(n, 1); else if (A.t >= A.dur) A.t -= A.dur;
}

function magicStep(dt) { // everything the hero has let go of
  for (const s of shots) { // Q of the Swordsman: the wave cuts everything once
    s.px = s.x; s.pz = s.z; const v = tune.q_speed * dt; s.x += s.dx * v; s.z += s.dz * v; s.d += v; s.hit = s.hit || new Set(); let n = 0;
    for (const f of foes) { if (!alive(f) || s.hit.has(f.id)) continue; const dx = f.x - s.x, dz = f.z - s.z, al = dx * s.dx + dz * s.dz, si = dx * s.dz - dz * s.dx;
      if (Math.hypot(Math.max(0, Math.abs(al) - 0.8), Math.max(0, Math.abs(si) - s.ancho)) < f.hr) { s.hit.add(f.id); n++; const l = Math.sign(si) || 1; s.pop = feed(s.pop, f.x, f.z, strike(f, fuerza(tune.q_damage, 'Q'), s.dx * 11 + s.dz * l * 5, s.dz * 11 - s.dx * l * 5, { tipo: 'Q', peso: 1.8 }), GOLD, 22); } }
    if (n) { sfx.golpe(n, 1.6); pausa(s, n, 0); empujon(s.dx, s.dz, 0.08); } cutCane(s.x, s.z, s.ancho * 0.95);
    for (let i = 0; i < 2; i++) { const k = (vr() - 0.5) * 2 * s.ancho; spark(s.x + s.dz * k, 0.5 + vr() * 0.6, s.z - s.dx * k, 0, 1, 0, 0.32, 0.08, TINT.gold, 2); }
  }
  shots = shots.filter(s => s.d < s.max);
  for (const b of blades) { // R of the Swordsman
    if (b.wait > 0) { b.wait -= dt; continue; }
    if (b.fall > 0) { b.fall -= dt; if (b.fall > 0) continue; let n = 0;
      sfx.blade(); shake(0.35); blastLight(b.x, b.z, 16); burst(b.x, 0.2, b.z, 10, 5, TINT.gold, 0.1, 5, 0.45); nubarron(b.x, b.z, 4, 1.4, TINT.dust, 0.45, 0.4); cutCane(b.x, b.z, 2);
      for (const f of foes) { const dx = f.x - b.x, dz = f.z - b.z, d = Math.hypot(dx, dz) || 0.01; if (alive(f) && d < 2.1 + f.hr * 0.6) { n++; b.shared.pop = feed(b.shared.pop, b.x, b.z, strike(f, fuerza(tune.r_damage, 'R'), dx / d * 12, dz / d * 12, { tipo: 'R', peso: 2.6 }), '#ffe9a0', 30); } } if (n) pausa(b.shared, n, 1); }
    b.stuck += dt;
  }
  blades = blades.filter(b => b.stuck < 1.3);
  for (const c of cadenas) { // Q of the Mago: one link every few hundredths
    if ((c.wait -= dt) > 0) continue; let f = c.sig && alive(c.sig) ? c.sig : null; c.sig = null;
    if (!f) { let bd = tune.ma_q_jump * MUL('area'); for (const v of foes) { if (!alive(v) || c.hit.has(v.id)) continue; const d = Math.hypot(v.x - c.x, v.z - c.z) - v.hr; if (d < bd) { bd = d; f = v; } } } if (!f) { c.quedan = 0; continue; }
    const dx = f.x - c.x, dz = f.z - c.z, d = Math.hypot(dx, dz) || 0.01; eslabon(c.x, c.y, c.z, f.x, 1.15, f.z); c.hit.add(f.id); c.quedan--; c.wait += 0.05; blastLight(f.x, f.z, 5); burst(f.x, 1.1, f.z, 6, 3, TINT.blue, 0.08, 3, 0.4);
    c.pop = feed(c.pop, f.x, f.z, strike(f, fuerza(tune.ma_q_damage, 'Q'), dx / d * 6, dz / d * 6, { tipo: 'Q', peso: 1.5 }), '#9fd8ff', 24); sfx.golpe(1, 1.2); pausa(c, 0, 0); c.x = f.x; c.y = 1.15; c.z = f.z;
  }
  cadenas = cadenas.filter(c => c.quedan > 0);
  for (const q of campos) if (q.t > 0) { q.t -= dt; q.edad += dt; EN_SUELO[q.tipo](q, dt); } campos = campos.filter(q => q.t > 0);
  barridosStep(dt); tirosStep(dt); ondasStep(dt);
}

// ---- The horde ---------------------------------------------------------------------------------------------
const lanzado = f => f.dead < 0.28 && f.kx * f.kx + f.kz * f.kz > 36; // still flying from the blow that killed it
function choque(a, b, nx, nz, v) { // it falls on the one behind, and that one staggers too
  if (b.dead || b.choque > tickN || b.m > a.m * 4) return; b.choque = tickN + 14; const p = v * tune.shock_pass / Math.sqrt(b.m / a.m); b.kx += nx * p; b.kz += nz * p; a.kx -= nx * v * 0.4; a.kz -= nz * v * 0.4;
  b.lean = Math.max(b.lean, 0.45); b.leanA = Math.atan2(nx, nz); b.sq = Math.max(b.sq, 0.35); if (b.st === 'walk' || b.st === 'wind') { b.st = 'hit'; b.t = 0.18; }
}
function codazos() { // elbows
  foes.sort((a, b) => a.x - b.x);
  for (let i = 0; i < foes.length; i++) {
    const a = foes[i]; if ((a.dead && !lanzado(a)) || a.rise > 0.3) continue;
    for (let j = i + 1; j < foes.length; j++) {
      const b = foes[j], dx = b.x - a.x; if (dx > 2.3) break; if ((b.dead && (a.dead || !lanzado(b))) || b.rise > 0.3 || a.hid !== b.hid) continue;
      const dz = b.z - a.z, R = a.r + b.r, d2 = dx * dx + dz * dz; if (d2 >= R * R || d2 < 1e-6) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, va = a.kx * nx + a.kz * nz, vb = -(b.kx * nx + b.kz * nz); if (va > 5 && va > vb) choque(a, b, nx, nz, va); else if (vb > 5) choque(b, a, -nx, -nz, vb); if (a.dead || b.dead) continue;
      const o = (R - d) * 0.6, wa = b.m / (a.m + b.m); a.x -= nx * o * wa; a.z -= nz * o * wa; b.x += nx * o * (1 - wa); b.z += nz * o * (1 - wa);
    }
  }
}
function foesStep(dt) {
  const f01 = clamp(state.t / tune.run_length, 0, 1); let crowd = 0; codazos();
  for (const f of foes) {
    f.flash = Math.max(0, f.flash - dt); f.lean = Math.max(0, f.lean - dt * 3); f.sqv += (-f.sq * 900 - f.sqv * 22) * dt; f.sq = clamp(f.sq + f.sqv * dt, -1, 1); // it springs back
    if (f.dead) { // thrown, then still, then taken back by the ground
      f.dead += dt; f.vy -= 20 * dt; f.y += f.vy * dt; if (f.y <= 0) { f.y = 0; if (f.vy < -4) f.vy *= -0.28; else f.vy = 0; f.kx *= 0.8; f.kz *= 0.8; }
      f.x += f.kx * dt; f.z += f.kz * dt; continue;
    }
    if (f.burn !== undefined) { f.burn -= dt; if (f.burn <= 0) { burst(f.x, 1, f.z, 14, 3, TINT.gold, 0.1, 7, 0.9, 3); f.dead = 0.001; f.vy = 3; f.kx = f.kz = 0; f.spin = 2; } continue; }
    if (f.rise > 0) { f.rise -= dt * 1.7; if (vr() < 0.4) spark(f.x + (vr() - 0.5), 0.1, f.z + (vr() - 0.5), 0, 2, 0, 0.4, 0.17, TINT.dust, 6); if (f.rise > 0) continue; f.rise = 0; if (f.k === 'c' && f.st === 'walk') f.hid = true; }
    f.hr = tune[f.k + '_hit']; f.x += f.kx * dt; f.z += f.kz * dt; const damp = Math.exp(-9 * dt); f.kx *= damp; f.kz *= damp; f.t -= dt; f.cd -= dt; f.firme -= dt; f.aguante = Math.max(0, f.aguante - dt); if (f.frenoT > 0) f.frenoT -= dt; else f.frenoK = 0;
    if (f.st !== 'leap' && (f.y > 0 || f.vy > 0)) { f.vy -= 24 * dt; f.y += f.vy * dt; if (f.y <= 0) { f.y = f.vy = 0; f.sq = 0.8; f.sqv = 0; burst(f.x, 0.1, f.z, 3, 2, TINT.dust, 0.16, 2, 0.4, 4); } }
    const dx = me.x - f.x, dz = me.z - f.z, d = Math.hypot(dx, dz) || 0.01; let wx = 0, wz = 0, sp = 0; const calm = horde.dying > 0;
    if (f.st === 'hit' || (f.st === 'stun' && f.k !== 'b')) { if (f.t <= 0 && f.y <= 0) { if (f.k === 'c') { f.st = 'rest'; f.t = 0.5; } else { f.st = 'walk'; f.cd = Math.max(f.cd, 0.7); } } } // it is still busy with the last blow
    else if (f.k === 'z') {
      if (f.st === 'wind') { if (f.t <= 0) { f.st = 'rest'; f.t = 0.5; if (d < f.r + tune.zombie_reach + tune.hero_hit) hurt(tune.zombie_damage, f.x, f.z, 1.5); } }
      else if (f.st === 'rest') { if (f.t <= 0) f.st = 'walk'; }
      else if (d < f.r + tune.zombie_start && !calm) { f.st = 'wind'; f.t = tune.zombie_warn; }
      else { sp = (tune.zombie_speed + tune.zombie_speed_gain * f01) * f.sp; const k = clamp((d - 2) / 7, 0, 1) * 2.6; wx = dx + Math.cos(f.a) * k; wz = dz + Math.sin(f.a) * k; } // each aims a little to one side, so they surround
      if (tickN % 24 === f.id % 24 && f.st === 'walk') { cutCaneQuiet(f.x, f.z); }
    } else if (f.k === 'c') {
      if (f.st === 'walk') { // unseen: she circles, and only her prints tell where
        f.a += dt * 0.75 * f.side; const gx = me.x + Math.cos(f.a) * 7.2, gz = me.z + Math.sin(f.a) * 7.2; wx = gx - f.x; wz = gz - f.z; sp = Math.hypot(wx, wz) > 0.5 ? 8 : 5.4;
        f.step -= dt; if (f.step <= 0) { f.step = 0.17; f.foot = -(f.foot || 1); footprint(f.x, f.z, Math.atan2(wx, wz), f.foot); }
        if (f.cd <= 0 && d < 9 && d > 4 && !calm) { f.st = 'wind'; f.t = tune.cig_warn; f.hid = false; f.dx = dx / d; f.dz = dz / d; f.yaw = Math.atan2(dx, dz); sfx.shriek(); burst(f.x, 1, f.z, 16, 3, TINT.straw, 0.09, 4); cutCane(f.x, f.z, 1.2); }
      } else if (f.st === 'wind') { if (f.t <= 0) { f.st = 'leap'; f.t = 9 / 24; f.hits = 0; } }
      else if (f.st === 'leap') { f.x += f.dx * 24 * dt; f.z += f.dz * 24 * dt; f.y = Math.sin(clamp(f.t / (9 / 24), 0, 1) * Math.PI) * 1.1; if (!f.hits && Math.hypot(me.x - f.x, me.z - f.z) < 0.55 + tune.hero_hit) { f.hits = 1; hurt(tune.cig_damage, f.x - f.dx, f.z - f.dz, 8); } if (f.t <= 0) { f.y = 0; f.st = 'rest'; f.t = 1.35; } }
      else if (f.st === 'rest' && f.t <= 0) { f.st = 'walk'; f.hid = true; f.cd = 1.8 + rng() * 1.8; f.a = Math.atan2(f.z - me.z, f.x - me.x); burst(f.x, 1, f.z, 14, 2.5, TINT.smoke, 0.35, 3, 0.7, -1); }
    } else {
      if (f.st === 'walk') { wx = dx; wz = dz; sp = 3.1; if (f.cd <= 0 && d < 13 && d > 2.2 && !calm) { f.st = 'wind'; f.t = tune.baca_warn; sfx.growl(); } }
      else if (f.st === 'wind') { if (f.t > 0.25) { f.dx = dx / d; f.dz = dz / d; f.yaw += angDiff(f.yaw, Math.atan2(dx, dz)) * Math.min(1, 9 * dt); } if (f.t <= 0) { f.st = 'charge'; f.t = 15 / tune.baca_speed; f.hits = 0; f.dx = Math.sin(f.yaw); f.dz = Math.cos(f.yaw); } }
      else if (f.st === 'charge') {
        const v = tune.baca_speed; f.x += f.dx * v * dt; f.z += f.dz * v * dt; f.walk += dt * 26; cutCane(f.x, f.z, 1.5); shake(0.14); spark(f.x, 0.2, f.z, (vr() - 0.5) * 3, 2.5, (vr() - 0.5) * 3, 0.5, 0.32, TINT.dust, 5);
        if (!f.hits && Math.hypot(me.x - f.x, me.z - f.z) < f.r + 0.05 + tune.hero_hit) { f.hits = 1; hurt(tune.baca_damage, f.x - f.dx, f.z - f.dz, 17); }
        for (const o of foes) if (o !== f && o.k !== 'b' && alive(o) && Math.hypot(o.x - f.x, o.z - f.z) < f.r + 0.7) { const s = Math.sign((o.x - f.x) * f.dz - (o.z - f.z) * f.dx) || 1; strike(o, 999, f.dz * s * 12 + f.dx * 6, -f.dx * s * 12 + f.dz * 6, { ajeno: true, peso: 2 }); horde.did.trample = true; } // it does not care who is in the way
        if (solid(f, f.r)) { f.st = 'stun'; f.t = 2.4; f.sq = 0.7; shake(1); sfx.slam(); nubarron(f.x + f.dx, f.z + f.dz, 10, 1.8, TINT.dust, 0.8); pop(f.x, 3, f.z, '¡Aturdido!', GOLD, 26); }
        else if (f.t <= 0) { f.st = 'rest'; f.t = 0.9; }
      } else if (f.t <= 0) { f.st = 'walk'; f.cd = 2.4 + rng() * 1.4; }
    }
    if (sp) { const l = Math.hypot(wx, wz) || 1; wx /= l; wz /= l; const st = (calm ? sp * 0.35 : sp) * (1 - f.frenoK); f.x += wx * st * dt; f.z += wz * st * dt; f.yaw += angDiff(f.yaw, Math.atan2(wx, wz)) * Math.min(1, 9 * dt); f.walk += dt * st * 2.3; }
    if (f.st !== 'charge') solid(f, f.r, wx, wz);
    if (!f.hid && me.dash <= 0 && me.caldera <= 0) { // bodies: he can shove through a few, not through a wall of them
      const ex = f.x - me.x, ez = f.z - me.z, R = f.r + 0.36, e = Math.hypot(ex, ez) || 0.01; if (e < R + 0.35) crowd++;
      if (e < R) { const o = R - e, mine = f.m > 9 ? 1 : 0.25; f.x += ex / e * o * (1 - mine); f.z += ez / e * o * (1 - mine); me.x -= ex / e * o * mine; me.z -= ez / e * o * mine; }
    }
  }
  me.slow = tune.crowd_slow * clamp((crowd - 1) / 4, 0, 1);
  foes = foes.filter(f => f.dead < 1.5); state.alive = foes.filter(f => !f.dead).length;
}
function cutCaneQuiet(x, z) { // the horde tramples the field as it comes
  for (const c of caneCells.get(cellKey(x, z)) || []) if (!c.cut && !c.edge && Math.hypot(c.x - x, c.z - z) < 0.6 && vr() < 0.4) { c.cut = true; setCane(c); caneMesh.instanceMatrix.needsUpdate = true; return; }
}

function edgePoint(a) { // just outside the picture, whichever way
  const hh = tune.view_height / 2, hw = hh * W / H;
  for (let i = 0; i < 12; i++) { const c = Math.cos(a) * (hw + 1.6), s = Math.sin(a) * (hh / Math.sin(ELEV) + 1.6), x = me.x + CR.x * c + AWAY.x * s, z = me.z + CR.z * c + AWAY.z * s;
    if (Math.abs(x) < HALF - 1 && Math.abs(z) < HALF - 1) return { x, z }; a += 0.55; }
  return { x: clamp(me.x * 0.4, -HALF + 2, HALF - 2), z: clamp(me.z * 0.4, -HALF + 2, HALF - 2) };
}
function hordeStep(dt) {
  const T = tune.run_length, k = clamp(state.t / T, 0, 1), h = horde, count = foes.reduce((n, f) => n + (f.k === 'z' && !f.dead ? 1 : 0), 0);
  h.frontT -= dt; if (h.frontT <= 0) { h.frontT = 9 + rng() * 6; h.front = rng() * TAU; h.cuad = (h.cuad + 1 + Math.floor(rng() * 2)) % 3; } // another front, another crew
  const cuadrilla = a => { const g = angDiff(h.front, a); return Math.abs(g) < 0.9 ? h.cuad : (h.cuad + (g > 0 ? 1 : 2)) % 3; }; // the stragglers too: each side of the field has its colour
  const cap = lerp(tune.horde_start, tune.horde_end, Math.pow(k, 1.25)); h.owed += lerp(tune.spawn_start, tune.spawn_end, k) * dt;
  while (h.owed >= 1) { h.owed--; if (count + 1 > cap || foes.length > FOE_CAP - 40) { h.owed = 0; break; }
    const a = rng() < 0.6 ? h.front + (rng() - 0.5) * 1.5 : rng() * TAU, p = edgePoint(a), fast = k > 0.18 && rng() < 0.05 + 0.12 * k; foe('z', p.x + (rng() - 0.5) * 2, p.z + (rng() - 0.5) * 2, { cuad: cuadrilla(a), ...(fast ? { sp: 1.6, shade: 2.8 } : {}) }); }
  h.surge -= dt; if (h.surge <= 0 && T - state.t > 12) { h.surge = tune.surge_every; h.pack = tune.surge_size; h.packA = rng() * TAU; h.packC = (h.cuad + 1) % 3; sfx.bell(); say('SUENA LA CAMPANA DEL INGENIO', 'Turno nuevo. Vienen todos juntos.', 2.6); }
  if (h.pack > 0 && tickN % 4 === 0 && foes.length < FOE_CAP - 20) { h.pack--; const p = edgePoint(h.packA + (rng() - 0.5) * 0.5); foe('z', p.x + (rng() - 0.5) * 3, p.z + (rng() - 0.5) * 3, { sp: 1.25 + rng() * 0.25, cuad: h.packC }); } // the bell brings one whole crew
  h.cig -= dt; if (h.cig <= 0) { h.cig = tune.cig_every * (1.1 - 0.45 * k); if (foes.filter(f => f.k === 'c' && !f.dead).length < 1 + Math.floor(k * 4)) { const p = edgePoint(rng() * TAU); foe('c', p.x, p.z, { cd: 2.6, rise: 0.4 }); if (!h.seen.c) { h.seen.c = 1; say('LA CIGUAPA', 'Tiene los pies al revés: va hacia donde apuntan los talones.', 5); } } }
  h.baca -= dt; if (h.baca <= 0) { h.baca = tune.baca_every * (1.1 - 0.4 * k); if (foes.filter(f => f.k === 'b' && !f.dead).length < 1 + Math.floor(k * 3)) { const p = edgePoint(h.front); foe('b', p.x, p.z); sfx.growl(); if (!h.seen.b) { h.seen.b = 1; say('EL BACÁ', 'Embiste en línea recta y aplasta a quien pille. Que choque con una palma.', 5); } } }
  if (T - state.t < 25 && !h.seen.dawn) { h.seen.dawn = 1; say('FALTA POCO PARA EL ALBA', 'Aguanta hasta que cante el gallo.', 3.4); }
  if (state.t >= T) { state.won = true; h.end = 0.001; sfx.rooster(); me.order = null; events.push({ step: tickN, what: 'dawn' }); say('CANTÓ EL GALLO', 'Los muertos fichan la salida.', 6); for (const f of foes) if (!f.dead) { f.hid = false; f.rise = 0; f.burn = 0.2 + near(f) * 0.1; } }
}
