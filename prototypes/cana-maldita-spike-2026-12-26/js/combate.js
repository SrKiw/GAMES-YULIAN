// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The fight: the hero, the horde, every blow, where it counts and what it does.
'use strict';

// ---- Simulation -----------------------------------------------------------------------------
let scene, state, me, foes, shots, zones, blades, horde, nextId = 0, run = 0;
let grupos = [], tiros, barridos, ondas, campos, cadenas; // what the hero has in the air: shots, blades mid-sweep, blasts, ground, chains
const KIND = { z: { r: 0.5, m: 1, size: 1.02, alto: 2.1 }, c: { r: 0.52, m: 2, size: 1.12, alto: 3 }, b: { r: 1.2, m: 16, size: 1.12, alto: 2.7 } }; // r: the body, what shoves. Where it is hit is tune.z_hit, c_hit, b_hit
const CLASES = { sword: 'sw', archer: 'ar', heavy: 'he', mage: 'ma' }; // each class and its prefix in config.js
let elegida = params.get('clase') || 'sword'; // the class picked on the select screen
const N = k => tune[CLASES[me.cls] + '_' + k];  // a number of this class: N('hp'), N('melee_range')
const MUL = k => me.mods[k] ?? 1, SUM = k => me.mods[k] ?? 0; // what the cards changed: see CONTRATO.md
const maxVida = () => Math.round(N('hp') * me.mods.vida);
const alcanceMelee = () => N('melee_range') * deArma('largo') * MUL('area') * (1 + tune.sw_jumo_arc * me.jumo), alcanceTiro = () => N('shot_range') * MUL('alcance');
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
    balas: tune.ar_mag, cargador: tune.ar_mag, recarga: null, rapido: false, veloz: 0, velozT: 0, emboscada: 0, savia: 0, amargue: 0, gritado: false, jumo: 0, jumoT: 0, frio: 0, hipoT: 2, presion: 0, novena: 0, gratis: false,
    cd: { KeyQ: 0, KeyW: 0, KeyE: 0, KeyR: 0, KeyD: 0, KeyF: 0 } };
  empezarMejoras(); armarse(); state.hp = maxVida();
  foes = []; shots = []; zones = []; blades = []; tiros = []; barridos = []; ondas = []; campos = []; cadenas = []; grupos = []; tirosEnemigos = []; charcos = []; muertes.length = 0; muerteT = muerteC = 0;
  horde = { owed: 0, front: rng() * TAU, frontT: 10, cuad: Math.floor(rng() * 3), surge: tune.surge_every, toca: 8, cig: tune.cig_first, baca: tune.baca_first, stop: 0, aire: 0.14, streakT: 0, said: 0, seen: {}, end: 0, dying: 0, hint: 0, hintT: 0, did: {}, ghost: 0 };
  plano = 0; limpiarEfectos(); growCane(); placeCamera(me.x, me.z, tune.view_height);
}
function foe(k, x, z, o = {}) { // cuad: the crew it came with, one of three. talla: chico, normal or grande, and esc its size as a number. oficio: how it kills from afar, if it does. xp: what it is worth
  const K = KIND[k], z0 = k === 'z', talla = o.talla || 'normal', chico = z0 && talla === 'chico', grande = z0 && talla === 'grande', varia = () => (z0 ? 1 + (rng() * 2 - 1) * tune.size_vary : 1), esc = o.esc ?? (chico ? tune.small_size : grande ? tune.big_size : varia());
  const hp = { z: tune.zombie_hp * (chico ? tune.small_life : grande ? tune.big_life : 1) * (o.oficio ? CONFIG[o.oficio + '_life'] ? tune[o.oficio + '_life'] : tune.far_life : 1), c: tune.cig_hp, b: tune.baca_hp }[k] * D('vida');
  const f = { id: ++nextId, k, talla, esc, x, z, px: x, pz: z, kx: 0, kz: 0, y: 0, vy: 0, yaw: Math.atan2(me.x - x, me.z - z), hp, max: hp, r: K.r * esc, hr: tune[k + '_hit'] * esc, m: chico ? 0.45 : grande ? 8 : K.m, st: 'walk', t: 0, cd: 1.6, rise: 1, dead: 0, flash: 0, hid: false,
    dano: tune.zombie_damage * (chico ? tune.small_damage : grande ? tune.big_damage : 1), avisa: { z: grande ? tune.big_warn : tune.zombie_warn, c: tune.cig_warn, b: tune.baca_warn }[k], xp: { z: grande ? tune.big_xp : o.oficio ? tune.far_xp : 1, c: 8, b: 25 }[k],
    walk: rng() * TAU, sp: (chico ? tune.small_speed : grande ? tune.big_speed : o.oficio === 'dembow' ? tune.dembow_speed : 1) * varia(), a: rng() * TAU, side: rng() < 0.5 ? -1 : 1, shade: 1.45 + rng() * 0.6, dx: 0, dz: 1, step: 0, hits: 0, cuad: Math.floor((Math.atan2(x - me.x, z - me.z) / TAU + 1) * 3) % 3,
    lean: 0, leanA: 0, sq: 0, sqv: 0, frenoK: 0, frenoT: 0, aguante: 0, firme: 0, choque: 0, g: null, grupo: 0, fa: 0, la: 0, abre: (rng() - 0.5) * 2.4, ang: 0, rafaga: 0, animo: 1, ux: 0, uz: 0, sx: 0, sz: 0, ax: 0, az: 0, nv: 0, ...o };
  if (o.oficio && o.cd === undefined) f.cd = 1 + rng() * 2; foes.push(f); return f;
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
  const lim = tope(); if (Math.abs(o.x) > lim || Math.abs(o.z) > lim) { o.x = clamp(o.x, -lim, lim); o.z = clamp(o.z, -lim, lim); hitOne = hitOne || o; }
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
  if (f.k === 'b' && f.st === 'stun') dmg *= 2; dmg *= f.recibe ?? 1; // recibe: a boss behind his men, or caught in the open
  const crit = mio && tipo !== 'efecto' && SUM('critico') > 0 && rng() < SUM('critico'); if (crit) dmg *= 2;
  const v = Math.hypot(kx, kz), ux = v ? kx / v : 0, uz = v ? kz / v : 0, w = (f.m > 9 ? 0.06 : 1 / Math.sqrt(f.m)) * (mio ? MUL('empuje') : 1);
  f.hp -= dmg; f.flash = op.quiet ? 0.05 : 0.1; f.kx += kx * w; f.kz += kz * w; const s = Math.hypot(f.kx, f.kz); if (s > 30) { f.kx *= 30 / s; f.kz *= 30 / s; }
  if (op.sube && f.m < 9) { f.vy = op.sube * (0.85 + vr() * 0.3); f.sq = -0.6; }
  if (op.quiet) { if (vr() < 0.3) burst(f.x, 1, f.z, 1, 3, TINT.blood, 0.11, 4); }
  else {
    const px = op.px ?? f.x - ux * f.hr * 0.55, pz = op.pz ?? f.z - uz * f.hr * 0.55; const alto = f.y + KIND[f.k].alto * f.esc * 0.58; impacto(px, alto, pz, (0.5 + 0.13 * Math.min(5, peso)) * (crit ? 1.6 : 1), crit ? TINT.gold : tintaHeroe());
    chorro(px, alto, pz, ux, uz, 3 + Math.round(peso * 2), 4 + v * 0.4, TINT.blood, 0.12); chorro(px, alto, pz, ux, uz, 2 + Math.round(peso), 3 + v * 0.3, tinteDe(f), 0.1, 0.8); // blood, and the paint of its crew
    if (peso > 1.5 && vr() < 0.5) stain(f.x + ux * 0.8, f.z + uz * 0.8, 0.34, false, Math.atan2(ux, uz));
    tambaleo(f, ux, uz, peso);
  }
  if (op.aturde && f.st !== 'charge' && !f.mando) { f.st = 'stun'; f.t = op.aturde * (f.k === 'b' ? 0.7 : 1); }
  if (mio && tipo !== 'efecto') aplaudir(tune.he_cheer_hit * (op.quiet ? 0.2 : 1));
  if (mio && !enGancho) { enGancho++; gancho('golpe', { f, dmg, kx, kz, tipo, crit }); enGancho--; }
  if (f.hp <= 0 && !f.dead) kill(f, kx, kz, tipo, mio);
  return dmg;
}
function tambaleo(f, ux, uz, peso) { // it bends the way it was hit, flattens, and drops what it was about to do
  if (f.mando) { f.lean = Math.max(f.lean, 0.14); f.leanA = Math.atan2(ux, uz); f.sq = Math.max(f.sq, 0.16); return; } // mando: who moves it, when it is not itself (js/trujillo.js). It does not break rank
  if (f.talla === 'grande' && peso < tune.big_poise) { f.lean = Math.max(f.lean, 0.18); f.leanA = Math.atan2(ux, uz); f.sq = Math.max(f.sq, 0.2); return; } // a big one only feels it
  if (f.talla === 'chico' && peso > 0) f.vy = Math.max(f.vy, 4 + vr() * 2); // a small one goes flying
  const a = ux || uz ? Math.atan2(ux, uz) : f.yaw + Math.PI; if (f.k !== 'b') { f.lean = Math.min(1, 0.42 + 0.2 * peso); f.leanA = a; f.sq = Math.min(1, 0.4 + 0.2 * peso); f.sqv = 0; if (f.st !== 'stun') { f.st = 'hit'; f.t = tune.stagger * (0.7 + 0.3 * Math.min(5, peso)); } f.y = f.vy > 0 ? f.y : Math.max(0, f.y); return; }
  f.aguante += peso; f.lean = Math.max(f.lean, 0.16); f.leanA = a; f.sq = Math.max(f.sq, 0.18); // the bacá only gives to something big, or to many in a row
  if ((peso >= 3 || f.aguante >= tune.baca_poise) && f.firme <= 0 && f.st !== 'charge' && f.st !== 'stun') { f.st = 'hit'; f.t = 0.6; f.lean = 0.75; f.sq = 0.5; f.aguante = 0; f.firme = 2.6; shake(0.3); }
}
function amarrar(f, k, t) { f.frenoK = Math.max(f.frenoT > 0 ? f.frenoK : 0, k * (f.m > 9 ? 0.5 : 1)); f.frenoT = Math.max(f.frenoT, t); } // slowed: share of speed lost, and for how long. The cards write the same two
function pausa(o, n, peso) { // the world holds its breath: longer for more bodies and a heavier hand, never past 0.09 s a blow. It runs on credit, so a slaughter does not turn into a slide show
  const mas = Math.min(0.09 - (o.parada || 0), 0.02 + 0.006 * n + 0.008 * peso, horde.aire); if (mas < 0.012) return; o.parada = (o.parada || 0) + mas; horde.aire -= mas; horde.stop = Math.max(horde.stop, mas * tune.hitstop / 0.045);
}
const LINES = VOCES.rachas || [];
function kill(f, kx = 0, kz = 0, tipo = 'efecto', mio = true) {
  f.dead = 0.001; f.st = 'dead'; f.hid = false; const v = Math.hypot(kx, kz), yaw = Math.atan2(kx, kz);
  f.vy = 2.6 + Math.min(5, v * 0.24) + vr() * 1.5 + Math.max(0, f.vy) * 0.5; f.kx = kx * 0.62 / Math.sqrt(f.m); f.kz = kz * 0.62 / Math.sqrt(f.m); f.spin = (vr() - 0.5) * 9;
  state.kills++; state.streak++; state.best = Math.max(state.best, state.streak); horde.streakT = 2.6; state.score += { z: 10 * f.xp, c: 100, b: 300 }[f.k]; muertes.push({ talla: f.talla, oficio: f.oficio }); if (f.oficio === 'bachatero') { sfx.cuerda(); pop(f.x, 3, f.z, '¡Se le rompió la cuerda!', '#ffe9a0', 22); }
  for (const c in me.cd) if (c !== 'KeyF' || me.cls === 'sword') me.cd[c] = Math.max(0, me.cd[c] - tune.kill_refund * (f.k === 'z' ? f.xp : f.k === 'c' ? 8 : 20)); // each one brings the next key closer, and the next beer
  if (me.cls === 'mage' && !me.gratis && (me.novena = Math.min(tune.ma_novena, me.novena + 1 + SUM('novena'))) >= tune.ma_novena) { me.gratis = true; sfx.altar(); pop(me.x, 4, me.z, '¡Nueve testimonios!', '#9fd8ff', 26); }
  gancho('muerte', { f, kx, kz, tipo }); stain(f.x, f.z, f.k === 'b' ? 1.7 : 0.62 * f.esc); if (v > 6) stain(f.x + Math.sin(yaw) * 1.3, f.z + Math.cos(yaw) * 1.3, 0.4, false, yaw);
  burst(f.x, 1.1, f.z, f.k === 'z' ? 6 : 26, 4.5, TINT.blood, 0.13, 5); burst(f.x, 1.2, f.z, f.k === 'z' ? 4 : 20, 5, tinteDe(f), 0.11, 6); if (f.talla === 'grande') { shake(0.4); burst(f.x, 2, f.z, 18, 6, tinteDe(f), 0.17, 7); nubarron(f.x, f.z, 5, 1.5, TINT.dust, 0.5, 0.4); }
  if (f.k !== 'z') { horde.stop = Math.max(horde.stop, 0.09 * tune.hitstop / 0.045); shake(f.k === 'b' ? 0.9 : 0.5); burst(f.x, 1.2, f.z, 18, 6, TINT.gold, 0.1, 6); if (f.k === 'b') { sfx.slam(); say(VOCES.bacaMuere[0].toUpperCase(), VOCES.bacaMuere[1]); } }
  for (const [n, big, small] of LINES) if (state.streak === n && horde.said < n) { horde.said = n; say(big, small, 2.8); }
}
function hurt(d, x, z, push = 5) {
  if (me.grace > 0 || me.dash > 0 || me.caldera > 0 || horde.dying || state.won || (push && tapa(x, z))) return; // push 0: the river, which no shield stops
  d = Math.max(1, d * D('dano') * (me.cls === 'heavy' ? 1 - tune.he_guard : 1) - SUM('armadura')); state.hp -= d; aplaudir(d * tune.he_cheer_hurt); gancho('herida', { d, x, z }); me.grace = tune.hit_grace; me.hurt = 0.2; fxs.pain = Math.min(1.2, 0.35 + d / 22); shake(0.2 + d / 50); sfx.hurt(); if (me.anim.name === 'idle' || me.anim.name === 'run') anim('herido', 0.24);
  const dx = me.x - x, dz = me.z - z, l = Math.hypot(dx, dz) || 1; me.kx += dx / l * push; me.kz += dz / l * push; empujon(dx / l, dz / l, 0.08 + d / 120); burst(me.x, 1.2, me.z, 6, 3, TINT.blood, 0.1, 4);
  if (state.hp <= 0 && gancho('mortal')) { state.hp = Math.max(1, state.hp); me.grace = Math.max(me.grace, 1); } // something he carries would not let him
  if (state.hp <= 0) { state.hp = 0; horde.dying = 0.001; me.order = null; sfx.fall(); events.push({ step: tickN, what: 'dead' }); }
}

// ---- The blade: it crosses its arc in a tenth of a second and cuts each body as it reaches it ----
function barrer(o) { // { yaw, medio, dir, r, dur, dano, empuje, peso, tipo }
  const b = { id: ++nextId, x: me.x, z: me.z, y: 1.15, t: 0, k: 0, fin: FIN_TRAZO, hit: new Set(), n: 0, pop: null, tinte: tintaHeroe(), ancho: 0.34, ...o }; barridos.push(b);
  cutCane(b.x, b.z, b.r, b.yaw, b.medio >= Math.PI ? -2 : Math.cos(b.medio)); return b;
}
function barridosStep(dt) {
  for (const b of barridos) {
    if (b.k >= 1) { b.fin -= dt; continue; } b.x = me.x; b.z = me.z; const k0 = b.k, q = Math.min(1, (b.t += dt) / b.dur); b.k = 1 - (1 - q) * (1 - q) * (1 - q * 0.35); // leaves fast, arrives soft
    const medio = (b.k - k0) * b.medio, yaw = b.yaw + b.dir * ((k0 + b.k) - 1) * b.medio; cortar(s => aSector(s.x - b.x, s.z - b.z, yaw, medio, b.r) < s.r + 0.5); let n = 0, sum = 0, fx = 0, fz = 0, ex = 0, ez = 0; // the slice crossed in this step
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
function tirar(tipo, yaw, o) { // { v, r, queda, dano, empuje, peso, perfora, busca, presa, revienta, salpica }; boca, sale: how high and how far out the barrel ends
  const dx = Math.sin(yaw), dz = Math.cos(yaw), s = { tipo, id: ++nextId, x: me.x, z: me.z, y: 1.25, boca: 2, sale: 1.5, hecho: 0, dx, dz, edad: 0, hit: new Set(), grupo: {}, tipoGolpe: 'tiro', ...o }; s.px = s.x; s.pz = s.z; tiros.push(s); return s;
}
function tirosStep(dt) {
  for (const s of tiros) {
    s.px = s.x; s.pz = s.z; s.edad += dt;
    if (s.busca) { // the light looks for its body; if somebody else put it out, for the next
      let f = foes.find(v => v.id === s.presa && alive(v)); if (!f) { let bd = 8; for (const v of foes) { if (!alive(v) || v.hid || s.hit.has(v.id)) continue; const d = Math.hypot(v.x - s.x, v.z - s.z); if (d < bd) { bd = d; f = v; } } s.presa = f ? f.id : 0; }
      if (f) { const a = Math.atan2(s.dx, s.dz), g = angDiff(a, Math.atan2(f.x - s.x, f.z - s.z)), n = a + clamp(g, -s.busca * dt, s.busca * dt); s.dx = Math.sin(n); s.dz = Math.cos(n); }
      if (vr() < 0.6) spark(s.x, s.y, s.z, (vr() - 0.5), 0.5, (vr() - 0.5), 0.3, 0.08, TINT.blue, 1);
    }
    const largo = Math.min(s.v * dt, s.queda), cruza = []; let hasta = largo, bote = null; s.queda -= largo;
    for (const f of foes) { if (!alive(f) || s.hit.has(f.id)) continue; const t = tocaTramo(s.px, s.pz, s.dx, s.dz, largo, f.x, f.z, f.hr + s.r); if (t >= 0) cruza.push([t, f]); }
    if (s.tipoGolpe !== 'tiro') cortar(q => tocaTramo(s.px, s.pz, s.dx, s.dz, largo, q.x, q.z, s.r + 0.5) >= 0);
    if (cruza.length > 1) cruza.sort((p, q) => p[0] - q[0]);
    for (const [t, f] of cruza) { s.hit.add(f.id); choca(s, f, s.px + s.dx * t, s.pz + s.dz * t); if (s.revienta || s.perfora-- <= 0) { s.fin = true; hasta = t; break; } if (s.busca) { s.presa = 0; s.queda = Math.max(s.queda, 6); } }
    if (!s.fin) for (const o of SOLIDS) { const t = tocaTramo(s.px, s.pz, s.dx, s.dz, largo, o.x, o.z, o.r * 0.8); if (t >= 0 && s.edad > 0.02 && !s.gordo && s.rebota > 0) { if (t <= hasta) { hasta = t; bote = o; } } else if (t >= 0 && s.edad > 0.02 && !s.gordo) { s.fin = true; hasta = Math.min(hasta, t); burst(s.px + s.dx * t, s.y, s.pz + s.dz * t, 4, 3, TINT.straw, 0.08, 3, 0.4); } }
    if (s.tipo === 'perdigon') for (const q of campos) if (q.tipo === 'fuego' && q.t > 0 && q.edad > 0.4 && tocaTramo(s.px, s.pz, s.dx, s.dz, hasta, q.x, q.z, q.r) >= 0) detonate(q); // a shot sets the cane off
    s.x = s.px + s.dx * hasta; s.z = s.pz + s.dz * hasta; s.hecho += hasta; if (bote && !s.fin) { const nx = s.x - bote.x, nz = s.z - bote.z, l = Math.hypot(nx, nz) || 1, R = bote.r * 0.8 + 0.06; s.x = bote.x + nx / l * R; s.z = bote.z + nz / l * R; rebotar(s, nx / l, nz / l); } else botes(s); if (s.gordo || s.revienta) cutCane(s.x, s.z, s.r + 0.4); if (s.queda <= 0) s.fin = true;
    if (s.revienta && vr() < 0.7) nube(s.x, s.y, s.z, (vr() - 0.5), 0.6, (vr() - 0.5), 0.3, 0.16 + vr() * 0.12, TINT.gas);
    if (s.fin && s.revienta) { estallar({ x: s.x, z: s.z, r: s.revienta, dur: 0.1, dano: s.dano, empuje: 11, peso: s.peso, tipo: s.tipoGolpe, tinte: CLARO.violet }); nubarron(s.x, s.z, 11, s.revienta, TINT.gas, 0.75); sfx.revienta(); blastLight(s.x, s.z, 6); }
  }
  for (const s of tiros) if (s.fin && s.alFin) s.alFin(s);
  tiros = tiros.filter(s => !s.fin);
}
function choca(s, f, x, z) {
  if (s.revienta) return; const k = 1 - 0.3 * Math.min(1, s.hit.size - 1) * (s.gordo ? 0 : 1); // each body it goes through costs it something
  const d = strike(f, s.dano * k, s.dx * s.empuje, s.dz * s.empuje, { tipo: s.tipoGolpe, peso: s.peso, px: x + s.dx * 0.2, pz: z + s.dz * 0.2 }); s.grupo.pop = feed(s.grupo.pop && s.grupo.pop.t < 0.5 ? s.grupo.pop : null, f.x, f.z, d, '#fff3d6', 17 + s.peso * 4); horde.did.tiro = true; if (s.marca) f.marca = state.t + tune.arma_marca_t;
  sfx.golpe(1, s.peso * 0.7); if (s.gordo || (s.tipo === 'perdigon' && s.grupo.pop.v > 24)) pausa(s.grupo, 1, s.peso); empujon(s.dx, s.dz, 0.03 + 0.02 * s.peso);
  if (s.salpica) { burst(x, 1.1, z, 9, 4, TINT.blue, 0.09, 3, 0.4); for (const v of foes) if (v !== f && alive(v)) { const dx = v.x - x, dz = v.z - z, l = Math.hypot(dx, dz) || 0.01; if (l < s.salpica + v.hr) strike(v, s.dano * 0.5, dx / l * 4, dz / l * 4, { tipo: s.tipoGolpe, peso: 0.5 }); } }
}

// ---- Blasts: a front that runs outward and hits each body when it gets there -----------------------
function estallar(o) { ondas.push({ id: ++nextId, t: 0, k: 0, yaw: 0, medio: Math.PI, dur: 0.14, fin: FIN_TRAZO, hit: new Set(), n: 0, pop: null, empuje: 10, peso: 2, tipo: 'efecto', gordo: 1, tinte: tintaHeroe(), ...o }); }
function ondasStep(dt) {
  for (const w of ondas) {
    if (w.k >= 1) { w.fin -= dt; continue; } w.k = Math.min(1, (w.t += dt) / w.dur); let n = 0, sum = 0; cortar(s => aSector(s.x - w.x, s.z - w.z, w.yaw, w.medio, w.r * w.k) < 0.5);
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
    const mio = f.id === me.hover, R = (f.hr + tune.pick_slack + (mio ? tune.pick_stick : 0)) * k; let d = aSegmento(mouse.x, mouse.y, s.x, s.y, s.x, s.y - KIND[f.k].alto * f.esc * CU.y * k);
    if (f.k === 'b') { const a = worldToHud(f.x - Math.sin(f.yaw) * 1.1, 1.3, f.z - Math.cos(f.yaw) * 1.1), b = worldToHud(f.x + Math.sin(f.yaw) * 1.9, 1.5, f.z + Math.cos(f.yaw) * 1.9); d = Math.min(d, aSegmento(mouse.x, mouse.y, a.x, a.y, b.x, b.y)); } // long as he is
    const v = 1 - d / R + (mio ? 0.3 : 0) + s.y * 0.0003; if (d < R && v > bs) { bs = v; best = f.id; } // the closest to the cursor; between two, the one in front
  }
  return best;
}
function romperGolpe() { const m = me; if (m.wind > 0 && m.golpe) { if (m.golpe.melee) m.aa = 0; else m.tt = 0; } m.wind = 0; m.golpe = null; } // called off before it left: it costs nothing
function orders() {
  placeCamera(me.x, me.z, vista(), 0, subida());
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
const velocidad = () => N('speed') * MUL('vel') * (1 - me.slow) * (1 + tune.ar_light * me.veloz) * (me.chorro ? tune.he_w_walk : 1) * (1 - me.savia) * (1 - me.amargue);
const cercano = r => { let b = null, bd = r; for (const f of foes) { if (!alive(f) || f.hid) continue; const d = near(f) - f.hr; if (d < bd) { bd = d; b = f; } } return b; };
const puedeTirar = () => (!me.arma || !VARIANTES[me.arma].puede || VARIANTES[me.arma].puede()) && (me.cls !== 'archer' || me.emboscada > 0 || (!me.recarga && me.balas > 0));
function empezarGolpe(f, melee, quieto) { // one button for both: the blade if it reaches, the shot if it does not
  const m = me, A = ARMAS[m.cls], cad = MUL('cadencia'), d = near(f) - f.hr; m.yaw = Math.atan2(f.x - m.x, f.z - m.z); m.sx = m.sz = 0;
  if (melee) {
    const c = A.golpes[m.combo], barre = tune.sweep_time * A.barre * (c.arco ? 1 : 1.35), paso = clamp(d - alcanceMelee() * 0.7, 0.1, tune.lunge * (quieto ? 0.4 : 1)); m.wind = tune.melee_windup * A.carga * deArma('ritmo') / cad; m.aa = N('melee_period') * deArma('ritmo') / cad;
    m.sx = Math.sin(m.yaw) * paso / m.wind; m.sz = Math.cos(m.yaw) * paso / m.wind; m.golpe = { melee, id: f.id, c, barre }; const cola = Math.min(0.24, m.aa * 0.32), dur = m.wind + barre + cola; anim(c.anim, dur); m.anim.a = m.wind / dur; m.anim.b = (m.wind + barre) / dur; m.rec = m.wind + barre + cola * 0.5; // a, b: between which k the blade is crossing
  } else {
    const cadT = cad * (m.rapido ? 1 + tune.ar_quick : 1) * (m.emboscada > 0 ? tune.ar_r_rate : 1); m.tt = N('shot_period') / cadT; m.wind = Math.min(0.11, m.tt * 0.13); m.golpe = { melee, id: f.id }; anim('tiro', Math.min(0.34, m.tt * 0.9)); m.rec = Math.min(0.2, m.tt * 0.5);
  }
}
function soltarGolpe() { // it leaves: from here on nothing stops it
  const m = me, g = m.golpe, A = ARMAS[m.cls], V = VARIANTES[m.arma], f = g && foes.find(v => v.id === g.id && alive(v)); m.golpe = null; if (!g) return; if (f) m.yaw = Math.atan2(f.x - m.x, f.z - m.z);
  if (!g.melee) { m.shot = 0.2; state.shots++; (V && V.tiro || TIROS[m.cls])(m.yaw, f); return; }
  const c = g.c, fin = c.anim === 'm3', medio = c.arco ? Math.min(Math.PI, arcoMelee() * c.arco) : Math.PI, yaw = medio >= Math.PI ? m.yaw + c.dir * (Math.PI - 0.75) : m.yaw; // all the way round starts just before the one he is after
  if (!(V && V.golpe && V.golpe(f, fin))) barrer({ yaw, medio, dir: c.dir, r: alcanceMelee() * c.r, dur: g.barre, dano: golpeDe() * (fin ? tune.fin_damage : 1), empuje: tune.knock * A.empuje * (fin ? tune.fin_knock : 1), peso: A.peso * (fin ? 2.2 : 1), tipo: 'melee', ancho: A.ancho * (fin ? 1.25 : 1) });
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
  for (let i = 0; i < 2; i++) { const b = m.yaw + (vr() + vr() - 1) * h, v = R * (1.9 + vr() * 0.9); nube(m.x + sx * 1.9, 1.8 + vr() * 0.2, m.z + sz * 1.9, Math.sin(b) * v, 0.4 + vr() * 0.8, Math.cos(b) * v, 0.38 + vr() * 0.18, 0.16 + vr() * 0.2, vr() < 0.25 ? TINT.white.map(q => q * 0.62) : TINT.gas); }
  if (c.tick <= 0) { c.tick += 0.1; cortar(s => aSector(s.x - m.x, s.z - m.z, m.yaw, h, R) < 0.5); let sum = 0, n = 0, fx = 0, fz = 0; for (const f of foes) { const dx = f.x - m.x, dz = f.z - m.z; if (!alive(f) || aSector(dx, dz, m.yaw, h, R) >= f.hr) continue; const d = Math.hypot(dx, dz) || 0.01, k = tune.he_w_push * (1.25 - 0.5 * Math.min(1, d / R)); n++; fx += f.x; fz += f.z;
      sum += strike(f, fuerza(tune.he_w_dps * 0.1, 'W'), dx / d * k, dz / d * k, { tipo: 'W', quiet: true }); amarrar(f, 0.4, 0.25); f.lean = Math.max(f.lean, 0.45); f.leanA = Math.atan2(dx, dz); if (f.k !== 'b' && f.talla !== 'grande' && !f.mando && f.st === 'wind') { f.st = 'hit'; f.t = 0.2; } }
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
      if (m.jumo >= 3 && (m.hipoT -= dt) <= 0) { m.hipoT = 2.4 + vr() * 3; sfx.hipo(); pop(m.x, 3.9, m.z, '¡Hip!', '#ffe9a0', 22); }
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
    s.px = s.x; s.pz = s.z; const v = tune.q_speed * dt; s.x += s.dx * v; s.z += s.dz * v; s.d += v; s.hit = s.hit || new Set(); cortar(q => Math.hypot(q.x - s.x, q.z - s.z) < s.ancho + 0.5); let n = 0;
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
    const dx = f.x - c.x, dz = f.z - c.z, d = Math.hypot(dx, dz) || 0.01; eslabon(c.x, c.y, c.z, f.x, 1.3, f.z); c.hit.add(f.id); c.quedan--; c.wait += 0.05; blastLight(f.x, f.z, 5); burst(f.x, 1.1, f.z, 6, 3, TINT.blue, 0.08, 3, 0.4);
    c.pop = feed(c.pop, f.x, f.z, strike(f, fuerza(tune.ma_q_damage, 'Q'), dx / d * 6, dz / d * 6, { tipo: 'Q', peso: 1.5 }), '#9fd8ff', 24); sfx.golpe(1, 1.2); pausa(c, 0, 0); c.x = f.x; c.y = 1.3; c.z = f.z;
  }
  cadenas = cadenas.filter(c => c.quedan > 0);
  for (const q of campos) if (q.t > 0) { q.t -= dt; q.edad += dt; EN_SUELO[q.tipo](q, dt); } campos = campos.filter(q => q.t > 0);
  barridosStep(dt); tirosStep(dt); ondasStep(dt); enemigosStep(dt); if (typeof jefeStep === 'function') jefeStep(dt); sonarMuertes();
}

// ---- The horde ---------------------------------------------------------------------------------------------
// ---- The dead, in crowds. A group has a centre that walks to the hero; each one keeps to its place in it, minds
// the ones beside it, and when the group is close it opens to surround him ------------------------------------
const D = k => (typeof dif !== 'undefined' && dif && dif[k]) || 1; // the difficulty, if js/rondas.js has set one
const tope = () => (typeof limite === 'number' ? limite : 34) - 0.4; // where the field ends
const brazo = f => f.r + tune.zombie_reach * f.esc; // how far its blow gets
const OFICIOS = { honda: { cerca: 6.5, lejos: 10 }, escupe: { cerca: 5.5, lejos: 8.5 }, fusil: { cerca: 8, lejos: 11.5 }, bachatero: { cerca: 4.5, lejos: 6.5 }, dembow: { cerca: 5.5, lejos: 8.5 } }; // the distance each one likes to keep
function puesto(f, i, n) { // its place, seen from the centre: fa ahead, la to one side
  const lado = i % 2 ? 1 : -1; if (f.oficio) { f.fa = -3.4 - rng(); f.la = (i - (n - 1) / 2) * 2.2; }
  else if (f.talla === 'grande') { f.fa = 3 + rng() * 0.6; f.la = (i - (n - 1) / 2) * 3.2; }
  else if (f.talla === 'chico') { f.fa = 1.4 - (i >> 1) * 1.15 + rng() * 0.5; f.la = lado * (3.6 + rng() * 1.2); }
  else { const ancho = Math.max(2, Math.ceil(Math.sqrt(n * 1.4))); f.fa = 1.3 - Math.floor(i / ancho) * 1.5 + rng() * 0.5; f.la = (i % ancho - (ancho - 1) / 2) * 1.5 + (rng() - 0.5) * 0.6; }
  f.abre = f.talla === 'chico' ? lado * (1.4 + rng() * 1.5) : f.talla === 'grande' ? f.la * 0.08 : clamp(f.la * 0.42 + (rng() - 0.5) * 0.7, -1.7, 1.7); // how far round him it goes when the group opens
}
function llamarGrupo({ x, z, cuad = Math.floor(rng() * 3), gente = { normal: 8 }, paso = 1 }) { // one crew, every size and trade in it
  const L = tope() - 1; if (x === undefined) { const p = edgePoint(rng() * TAU); x = p.x; z = p.z; } x = clamp(x, -L, L); z = clamp(z, -L, L);
  if (typeof ronda !== 'undefined' && horde.owed > -999 && gente.normal > 3) { // js/rondas.js says how many; from which round these two come is said here, and they take the place of a plain one so its count holds
    const n = (nivelActual.n - 1) * 4 + ronda.n; for (const k of ['bachatero', 'dembow']) if (gente[k] === undefined) { gente[k] = n >= tune[k + '_from'] && rng() < tune[k + '_share'] ? 1 : 0; gente.normal -= gente[k]; } }
  { const caben = Math.max(0, tune.bachatero_most - foes.reduce((n, f) => n + (f.oficio === 'bachatero' && !f.dead ? 1 : 0), 0)), sobran = Math.max(0, (gente.bachatero || 0) - caben); if (sobran) { gente.bachatero -= sobran; gente.normal = (gente.normal || 0) + sobran; } }
  const g = { id: ++nextId, x, z, cuad, paso, vivos: 0, estado: 'marcha', yaw: Math.atan2(me.x - x, me.z - z), v: 0 }, s = Math.sin(g.yaw), c = Math.cos(g.yaw);
  for (const que in gente) for (let i = 0; i < gente[que] && foes.length < FOE_CAP - 4; i++) { const f = foe('z', x, z, OFICIOS[que] ? { oficio: que, cuad } : { talla: que, cuad }); puesto(f, i, gente[que]); f.x = f.px = clamp(x + s * f.fa + c * f.la, -L, L); f.z = f.pz = clamp(z + c * f.fa - s * f.la, -L, L); f.g = g; f.grupo = g.id; g.vivos++; }
  grupos.push(g); return g;
}
function gruposStep(dt) {
  for (const g of grupos) { g.vivos = 0; g.mx = g.mz = 0; g.lento = 9; g.cerca = 99; }
  for (const f of foes) { const g = f.g; if (!g || f.dead) continue; g.vivos++; g.mx += f.x; g.mz += f.z; g.lento = Math.min(g.lento, f.sp); if (!f.oficio) g.cerca = Math.min(g.cerca, near(f)); }
  for (const g of grupos) {
    if (!g.vivos) continue; g.mx /= g.vivos; g.mz /= g.vivos; const dx = me.x - g.x, dz = me.z - g.z, d = Math.hypot(dx, dz) || 0.01;
    if (g.estado === 'marcha' ? d < 7 || g.cerca < 4.5 : d > 12 && g.cerca > 8) g.estado = g.estado === 'marcha' ? 'ataque' : 'marcha';
    let ux = dx / d, uz = dz / d; for (const s of SOLIDS) { const ox = s.x - g.x, oz = s.z - g.z, al = ox * ux + oz * uz, si = ox * uz - oz * ux, R = s.r + 2.4; if (al > -1 && al < 5 && Math.abs(si) < R) { const k = (1 - Math.abs(si) / R) * (si > 0 ? -1 : 1) * 1.3; ux += dz / d * k; uz -= dx / d * k; } } // round what is in the way, by the shorter side
    const l = Math.hypot(ux, uz) || 1, tira = 1 - Math.exp(-(g.estado === 'marcha' ? 1.1 : 6) * dt); g.v = g.estado === 'marcha' ? pasoZombi() * g.paso * Math.max(0.8, Math.min(1, g.lento)) * (d > 13 ? 1.3 : 1) : 0;
    g.x += ux / l * g.v * dt + (g.mx - g.x) * tira; g.z += uz / l * g.v * dt + (g.mz - g.z) * tira; g.yaw += angDiff(g.yaw, Math.atan2(ux, uz)) * Math.min(1, 3 * dt);
  }
  if (tickN % 20 === 0) for (const f of foes) { // whoever is left alone joins the nearest of its colour
    if (f.dead || f.k !== 'z' || f.espanto || f.mando || f.oficio === 'escolta' || (f.g && f.g.vivos > 2)) continue; let b = null, bd = 16; for (const g of grupos) { if (g === f.g || g.cuad !== f.cuad || g.vivos < 3 || g.vivos > 24) continue; const d = Math.hypot(g.x - f.x, g.z - f.z); if (d < bd) { bd = d; b = g; } } if (b) { f.g = b; f.grupo = b.id; puesto(f, Math.floor(rng() * 6), 6); } }
  grupos = grupos.filter(g => g.vivos > 0);
}
const pasoZombi = () => (tune.zombie_speed + tune.zombie_speed_gain * clamp(state.t / tune.run_length, 0, 1)) * D('vel');
let _wx = 0, _wz = 0, _sp = 0;
function rumbo(f, dx, dz, d, dt) { // where its feet want to go: its place or its side of the hero, never on top of another
  const g = f.g, marcha = g && g.estado === 'marcha' && d > 5, O = OFICIOS[f.oficio]; let gx, gz, v = pasoZombi() * f.sp * f.animo * (g ? g.paso : 1); if (f.oficio === 'dembow') f.side = Math.floor(state.t / tune.bachata_beat) % 2 ? 1 : -1;
  if (O && (!marcha || d < O.lejos + 2)) { const s = d < O.cerca ? -1 : d > O.lejos ? 1 : 0; gx = dx / d * s - dz / d * (s ? 0.25 : 0.7) * f.side; gz = dz / d * s + dx / d * (s ? 0.25 : 0.7) * f.side; v *= s < 0 ? 0.95 : s ? 1 : f.oficio === 'dembow' ? 1.1 : 0.45; if (vr() < 0.004) f.side *= -1; } // it backs off as he comes
  else if (marcha) { const s = Math.sin(g.yaw), c = Math.cos(g.yaw), ex = g.x + s * f.fa + c * f.la - f.x, ez = g.z + c * f.fa - s * f.la - f.z, e = Math.hypot(ex, ez), k = Math.min(1, e / 3); gx = s * (1.2 - k) + ex / (e || 1) * k * 1.4; gz = c * (1.2 - k) + ez / (e || 1) * k * 1.4; v = clamp(g.v * (1 + (ex * s + ez * c) * 0.35) + Math.max(0, e - 2) * 0.8, 0.4, Math.max(v, g.v) * 1.45); }
  else { const a = Math.atan2(-dx, -dz) + (f.abre || 0) * clamp((d - 1.6) / 5, 0, 1), r = clamp(d * 0.62 - 0.9, 0, 5); gx = dx + Math.sin(a) * r; gz = dz + Math.cos(a) * r; const l = Math.hypot(gx, gz) || 1; gx /= l; gz /= l; }
  if (f.nv) { const n = Math.max(1, f.nv * 0.5); gx += f.sx * 1.5 + f.ax / n * 0.3; gz += f.sz * 1.5 + f.az / n * 0.3; } // apart from the ones it touches, along with the ones beside it
  const q = Math.min(1, 7 * dt); f.ux += (gx - f.ux) * q; f.uz += (gz - f.uz) * q; const l = Math.hypot(f.ux, f.uz); _wx = f.ux; _wz = f.uz; _sp = v * Math.min(1, l * 1.3);
}

// ---- The ones that kill from afar. Every warning is red, and no more than three at once ---------------------------
let tirosEnemigos = [], charcos = [];
function enPantalla(f) { const s = worldToHud(f.x, 1, f.z); return s.x > 30 && s.x < W - 30 && s.y > 50 && s.y < H - 30; }
function apuntan() { const n = new Set(tirosEnemigos.map(s => s.de ?? s)); for (const f of foes) if (OFICIOS[f.oficio] && !f.dead && (f.st === 'wind' || f.rafaga)) n.add(f.id); return n.size; } // how many of them are at it: a burst is one
function lejosPiensa(f, dx, dz, d) { // is it a good moment?
  const O = OFICIOS[f.oficio]; if (f.oficio === 'bachatero' || f.cd > 0 || d > O.lejos + 1 || d < 2.5 || !enPantalla(f) || apuntan() >= tune.far_at_once) return; f.st = 'wind'; f.t = f.avisa = tune[f.oficio + '_warn']; f.ang = Math.atan2(dx, dz); sfx[f.oficio === 'fusil' || f.oficio === 'dembow' ? 'cerrojo' : 'ronca']();
}
function lejosApunta(f, dx, dz) {
  if (!CONFIG[f.oficio + '_lock'] || f.t > tune[f.oficio + '_lock']) f.ang = Math.atan2(dx, dz); f.yaw = f.ang; if (f.t > 0) return; f.st = 'rest'; f.t = 0.5; f.cd = tune[f.oficio + '_every'] * (0.8 + rng() * 0.5); const s = Math.sin(f.ang), c = Math.cos(f.ang), dano = tune[f.oficio + '_damage'];
  if (f.oficio === 'dembow') { f.rafaga = tune.dembow_shots; f.rafT = 0; return; }
  if (f.oficio === 'honda') { tirosEnemigos.push({ de: f.id, tipo: 'piedra', x: f.x, z: f.z, px: f.x, pz: f.z, x0: f.x, z0: f.z, x1: me.x + (me.mv ? Math.sin(me.yaw) * 1.6 : 0), z1: me.z + (me.mv ? Math.cos(me.yaw) * 1.6 : 0), y: 2, t: 0, dur: tune.honda_air, r: tune.honda_blast, dano }); sfx.honda(); }
  else if (f.oficio === 'escupe') { tirosEnemigos.push({ de: f.id, tipo: 'savia', x: f.x + s, z: f.z + c, px: f.x + s, pz: f.z + c, dx: s, dz: c, y: 1.5, t: 0, v: tune.escupe_speed, r: 0.45, queda: 13, dano }); sfx.escupe(); }
  else { tirosEnemigos.push({ de: f.id, tipo: 'bala', x: f.x + s, z: f.z + c, px: f.x + s, pz: f.z + c, dx: s, dz: c, y: 1.7, t: 0, v: 46, r: 0.14, queda: 18, dano }); fogonazo(f.x + s * 1.2, f.z + c * 1.2, f.ang, 1.6, 0.4, CLARO.red); sfx.disparo(); f.kx -= s * 4; f.kz -= c * 4; }
}
function rafagas(dt) { // the pistol: where the line was, three times over
  for (const f of foes) { if (!f.rafaga) continue; if (f.dead || f.st === 'hit' || f.st === 'stun') { f.rafaga = 0; continue; } if ((f.rafT -= dt) > 0) continue; f.rafT += tune.dembow_gap; f.rafaga--; f.yaw = f.ang; const a = f.ang + (rng() - 0.5) * 0.1, s = Math.sin(a), c = Math.cos(a);
    tirosEnemigos.push({ de: f.id, tipo: 'bala', x: f.x + s, z: f.z + c, px: f.x + s, pz: f.z + c, dx: s, dz: c, y: 1.7, t: 0, v: tune.dembow_bullet, r: 0.16, queda: 13, dano: tune.dembow_damage }); fogonazo(f.x + s * 1.2, f.z + c * 1.2, a, 1, 0.45, CLARO.red); sfx.pistola(); }
}
let golpeCompas = -1;
const compas = () => state.t / tune.bachata_beat; // the beat everybody keeps: a whole number each time the guitar speaks
function amargue() { // the ring lives exactly as long as he does
  me.amargue = 0; let toca = null, bd = 1e9; const los = foes.filter(f => f.oficio === 'bachatero' && !f.dead && f.rise <= 0), R = tune.bachata_radius; for (const f of foes) f.animo = 1; if (!los.length) return;
  for (const b of los) { const d = near(b); if (d < R) me.amargue = tune.bachata_slow; if (d < bd) { bd = d; toca = b; } for (const f of foes) if (f.k === 'z' && f !== b && !f.dead && Math.hypot(f.x - b.x, f.z - b.z) < R) f.animo = tune.bachata_haste; }
  const n = Math.floor(compas()); if (n !== golpeCompas) { golpeCompas = n; if (bd < 18) sfx.requinto(n, clamp(1.2 - bd / 18, 0.25, 1)); }
}
function enemigosStep(dt) {
  rafagas(dt); amargue();
  for (const s of tirosEnemigos) {
    s.px = s.x; s.pz = s.z; s.t += dt;
    if (s.tipo === 'piedra') { const k = Math.min(1, s.t / s.dur); s.x = lerp(s.x0, s.x1, k); s.z = lerp(s.z0, s.z1, k); s.y = lerp(2, 0.2, k) + Math.sin(k * Math.PI) * 5; if (k < 1) continue; s.fin = true; sfx.pedrada(); shake(0.16); nubarron(s.x, s.z, 4, s.r * 0.8, TINT.dust, 0.35); burst(s.x, 0.3, s.z, 12, 6, TINT.piedra, 0.15, 5); if (near(s) < s.r + tune.hero_hit) hurt(s.dano, s.x, s.z, 7); continue; }
    const l = Math.min(s.v * dt, s.queda); let hasta = l; s.queda -= l; const da = tocaTramo(s.px, s.pz, s.dx, s.dz, l, me.x, me.z, tune.hero_hit + s.r); if (da >= 0 && me.dash <= 0 && me.caldera <= 0) { hasta = da; s.fin = true; hurt(s.dano, s.px, s.pz, 5); }
    for (const q of campos) if (q.tipo === 'gomas' && q.vida > 0 && enMuro(q, s.x + s.dx * l, s.z + s.dz * l, s.r)) { s.fin = true; q.vida -= s.dano; } // the tyres stop what comes straight
    for (const o of SOLIDS) { const t = tocaTramo(s.px, s.pz, s.dx, s.dz, l, o.x, o.z, o.r * 0.8); if (t >= 0) { hasta = Math.min(hasta, t); s.fin = true; } } s.x += s.dx * hasta; s.z += s.dz * hasta; if (s.queda <= 0) s.fin = true;
    if (s.fin && s.tipo === 'savia') { charcos.push({ x: s.x, z: s.z, r: tune.savia_radius, t: tune.savia_time, total: tune.savia_time, id: ++nextId }); burst(s.x, 0.5, s.z, 12, 4, TINT.batata, 0.13, 4); sfx.charco(); }
  }
  tirosEnemigos = tirosEnemigos.filter(s => !s.fin); me.savia = 0; for (const q of charcos) { q.t -= dt; if (me.dash <= 0 && near(q) < q.r + 0.1) me.savia = tune.savia_slow; } charcos = charcos.filter(q => q.t > 0);
}
function cortar(toca) { // anything they throw can be cut out of the air
  let n = 0; for (const s of tirosEnemigos) if (!s.fin && !(s.tipo === 'piedra' && s.y > 4.2) && toca(s)) { s.fin = true; n++; impacto(s.x, s.y, s.z, 1, CLARO.gold); burst(s.x, s.y, s.z, 10, 5, s.tipo === 'savia' ? TINT.batata : TINT.piedra, 0.13, 4); pop(s.x, s.y + 1.4, s.z, '¡Cortado!', '#ffe9a0', 20); }
  if (n) { sfx.cortado(); state.cortados = (state.cortados || 0) + n; tirosEnemigos = tirosEnemigos.filter(s => !s.fin); } return n;
}
function dibujarLejos(a) { // red, all of it: the line, the circle where it falls, the ball, the puddle
  const T = tintaMundo, E = tintaEncima, R = CLARO.red, t = fxs.time;
  for (const q of charcos) { const k = Math.min(1, q.t * 2, (q.total - q.t) * 8 + 0.2); for (const capa of [0, 1]) T.banda(q.x, 0.06 + capa * 0.02, q.z, 0, TAU, (s, i) => q.r * k * (0.93 + roto((i % 52) + q.id) * 0.07) + (capa ? 0 : BORDE), () => 0, capa ? SAVIA : NEGRO); T.banda(q.x, 0.1, q.z, 0, TAU, (s, i) => q.r * k * 0.97, () => q.r * k * 0.86, R); }
  for (const b of foes) if (b.oficio === 'bachatero' && !b.dead && b.rise <= 0) { // the bar, drawn on the ground: eight strokes, and the one that sounds stands out; the fourth is the bongo
    const x = lerp(b.px, b.x, a), z = lerp(b.pz, b.z, a), Q = tune.bachata_radius, c = compas(), n = Math.floor(c), k = c - n; for (const capa of [0, 1]) { const g = capa ? 0 : BORDE; T.banda(x, 0.08 + capa * 0.02, z, 0, TAU, () => Q + g, () => Q - 0.13 - g, capa ? R : NEGRO); const p = Q * k; if (p > 0.6) T.banda(x, 0.08 + capa * 0.02, z, 0, TAU, () => p + g, () => p - 0.16 * (1 - k) - g, capa ? R : NEGRO);
      for (let i = 0; i < 8; i++) { const w = i / 8 * TAU, si = Math.sin(w), co = Math.cos(w), ya = i % 4 === n % 4, l = (i % 4 === 3 ? 0.9 : 0.5) + (ya ? 0.5 * (1 - k) : 0), e = (ya ? 0.32 : 0.16) + (capa ? 0 : BORDE * 2); T.cinta(x + si * (Q - l), 0.1 + capa * 0.02, z + co * (Q - l), x + si * Q, 0.1 + capa * 0.02, z + co * Q, e, e, capa ? ya ? TINT.white : R : NEGRO); } }
  }
  for (const f of foes) { if (f.dead || f.rise > 0) continue; const x = lerp(f.px, f.x, a), z = lerp(f.pz, f.z, a), pega = f.st === 'wind' ? clamp(1 - f.t / f.avisa, 0, 1) : 0;
    if (f.oficio === 'bachatero') { const y = KIND.z.alto * f.esc + 1 + 0.16 * (1 - compas() % 1); for (const capa of [0, 1]) { const g = capa ? 0 : BORDE; E.mancha(x, y, z, 8, 0, () => 0.27 + g, capa ? R : NEGRO); E.cinta(x + CR.x * 0.21, y, z + CR.z * 0.21, x + CR.x * 0.21, y + 0.95 + g, z + CR.z * 0.21, 0.11 + g * 2, 0.11 + g * 2, capa ? R : NEGRO); E.cinta(x + CR.x * 0.21, y + 0.9, z + CR.z * 0.21, x + CR.x * 0.56, y + 0.6, z + CR.z * 0.56, 0.2 + g * 2, 0.06 + g * 2, capa ? R : NEGRO); } } // a note over his head: he goes first
    else if (OFICIOS[f.oficio]) { const y = KIND.z.alto * f.esc + 0.75 + Math.sin(t * 5 + f.id) * 0.08; for (const capa of [0, 1]) E.mancha(x, y, z, 4, 0, i => (i % 2 ? 0.3 : 0.2) * (1 + pega * 0.5) + (capa ? 0 : BORDE), capa ? pega ? TINT.white : R : NEGRO); } // the mark of those worth reaching
    if (CONFIG[f.oficio + '_lock'] && pega) { const s = Math.sin(f.ang), c = Math.cos(f.ang), fijo = f.t < tune[f.oficio + '_lock'], L = f.oficio === 'fusil' ? 18 : 13, w = fijo ? 0.2 : 0.07; for (const capa of [0, 1]) T.cinta(x + s, 0.12 + capa * 0.02, z + c, x + s * L, 0.12 + capa * 0.02, z + c * L, w + (capa ? 0 : 0.1), w + (capa ? 0 : 0.1), capa ? R : NEGRO); }
    if (f.talla === 'grande' && pega && !f.mando) for (const capa of [0, 1]) for (const r of [brazo(f), brazo(f) * pega]) T.banda(x, 0.08 + capa * 0.02, z, 0, TAU, () => r + (capa ? 0 : BORDE), () => r - 0.13 - (capa ? 0 : BORDE), capa ? R : NEGRO); }
  for (const s of tirosEnemigos) { const x = lerp(s.px, s.x, a), z = lerp(s.pz, s.z, a);
    if (s.tipo === 'piedra') { const k = s.t / s.dur; for (const capa of [0, 1]) for (const r of [s.r, s.r * k]) T.banda(s.x1, 0.08 + capa * 0.02, s.z1, 0, TAU, () => r + (capa ? 0 : BORDE), () => Math.max(0, r - 0.12 - (capa ? 0 : BORDE)), capa ? R : NEGRO); T.banda(x, 0.07, z, 0, TAU, () => 0.4, () => 0, NEGRO); for (const capa of [0, 1]) E.mancha(x, s.y, z, 7, s.t * 9, i => 0.3 + (i * 5 % 7) * 0.025 + (capa ? 0 : BORDE), capa ? PIEDRA : NEGRO); E.mancha(x - CR.x * 0.08 + CU.x * 0.1, s.y + CU.y * 0.1, z - CR.z * 0.08 + CU.z * 0.1, 5, s.t * 9, () => 0.13, TINT.white); }
    else if (s.tipo === 'savia') for (const capa of [0, 1]) { T.cinta(x - s.dx * 1.2, s.y, z - s.dz * 1.2, x, s.y, z, 0, capa ? 0.6 : 0.75, capa ? R : NEGRO); T.mancha(x, s.y, z, 9, t * 4, i => 0.45 + (i % 2) * 0.08 + (capa ? 0 : BORDE), capa ? SAVIA : NEGRO, 0.1 + capa * 0.03); }
    else for (const capa of [0, 1]) E.cinta(x - s.dx * 1.6, s.y, z - s.dz * 1.6, x, s.y, z, capa ? 0 : 0.1, capa ? 0.22 : 0.36, capa ? R : NEGRO); }
}
const SAVIA = [1.5, 0.1, 0.5], PIEDRA = [0.5, 0.47, 0.6]; TINT.batata = [2.4, 0.3, 0.8]; TINT.piedra = [0.6, 0.55, 0.75];

// ---- The sound of death: whoever falls in the same instant falls in one chord, and a streak climbs a scale ----------
const ESCALA = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24], muertes = []; let muerteT = 0, muerteC = 0; // muerteC: how full the air is already
function sonarMuertes() { // one voice each few hundredths, however many there were: a crack, a wet snap, a thud and a note
  if (!muertes.length || tickN < muerteT) return; const n = muertes.length, g = muertes.some(m => m.talla === 'grande'), ch = muertes.every(m => m.talla === 'chico'), of = (muertes.find(m => m.oficio) || {}).oficio; muertes.length = 0; muerteC = muerteC * Math.exp(-(tickN - muerteT) / 24) + 1; muerteT = tickN + 4;
  const v = 0.92 + vr() * 0.18, p = ch ? 1.45 : g ? 0.62 : 1, vol = Math.min(1.5, 1.15 + n * 0.05) / (1 + 0.28 * (muerteC - 1)), i = Math.max(0, state.streak - 1), paso = i < 8 ? i : 8 + (i - 8) % 3, nota = 196 * Math.pow(2, ESCALA[paso] / 12) * (g ? 0.5 : 1);
  hiss(0.035, 'bandpass', 3400 * v * p, 1700 * p, 0.34 * vol, 1.6); hiss(0.08, 'lowpass', 1500 * v * p, 180, 0.5 * vol, 3, 0.012); tone(310 * v * p, 0.07, 'triangle', 0.16 * vol, 85, 0.01); tone(125 * p, 0.12 + 0.02 * Math.min(6, n), 'sine', 0.42 * vol, 40); // crack, snap, thud
  for (const [s, k] of n > 2 ? [[0, 1], [7, 0.8], [12, 0.7], [-12, 0.9]] : [[0, 1]]) tone(nota * Math.pow(2, s / 12), n > 2 ? 0.34 : 0.15, 'triangle', 0.11 * k * vol, 0, 0.015);
  if (g) { tone(74, 1.0, 'sine', 0.55 * vol, 24, 0.03); hiss(0.6, 'lowpass', 420, 50, 0.35 * vol, 0.8, 0.04); }
  if (of === 'fusil') { tone(2350 * v, 0.16, 'square', 0.035, 1900, 0.05); tone(3120 * v, 0.2, 'triangle', 0.07, 2900, 0.08); } else if (of === 'escupe') for (let b = 0; b < 3; b++) tone(210 + b * 70, 0.06, 'sine', 0.2, 420 + b * 90, 0.04 + b * 0.045); else if (of === 'honda') hiss(0.13, 'bandpass', 900, 260, 0.45, 2.4, 0.02); else if (of === 'dembow') { tone(92, 0.1, 'sine', 0.3, 48, 0.06); hiss(0.04, 'highpass', 5200, 7000, 0.16, 1, 0.12); hiss(0.05, 'bandpass', 2100, 1500, 0.2, 1.5, 0.17); }
}
Object.assign(sfx, {
  ronca() { tone(150, 0.3, 'sawtooth', 0.1, 95); }, cerrojo() { tone(900, 0.03, 'square', 0.12, 500); tone(1400, 0.04, 'square', 0.1, 700, 0.1); tone(620, 0.8, 'sine', 0.05, 940, 0.1); },
  honda() { hiss(0.22, 'bandpass', 700, 2300, 0.35, 2); }, escupe() { hiss(0.12, 'lowpass', 1400, 400, 0.45); tone(260, 0.12, 'sine', 0.25, 120); }, disparo() { hiss(0.2, 'lowpass', 5200, 260, 0.85); tone(140, 0.16, 'sine', 0.6, 44); hiss(0.05, 'highpass', 3600, 6000, 0.35); },
  pedrada() { hiss(0.035, 'bandpass', 2600 + vr() * 500, 1500, 0.6, 1.4); tone(230 + vr() * 40, 0.05, 'triangle', 0.4, 90); tone(96, 0.08, 'sine', 0.5, 45); hiss(0.05, 'bandpass', 3300, 2500, 0.14, 2, 0.09); }, // a stone: it knocks once and skips
  pistola() { hiss(0.09, 'lowpass', 5600, 500, 0.6); tone(210, 0.07, 'sine', 0.4, 70); hiss(0.03, 'highpass', 4200, 6500, 0.3); },
  requinto(n, v) { const b = n % 4; [[0, 0], [7, 0.115], [12, 0.23]].forEach(([s, w], i) => tone(220 * Math.pow(2, ([0, -4, 3, -2][Math.floor(n / 4) % 4] + s + (i === 2 ? b % 2 * 3 : 0)) / 12), 0.17, 'triangle', 0.1 * v, 0, w)); if (b === 3) tone(340, 0.1, 'sine', 0.2 * v, 230); else tone(110 * Math.pow(2, [0, -4, 3, -2][Math.floor(n / 4) % 4] / 12), 0.2, 'triangle', 0.13 * v); },
  cuerda() { tone(988, 0.5, 'sawtooth', 0.12, 130); tone(1480, 0.22, 'triangle', 0.22, 400); hiss(0.12, 'highpass', 3000, 6500, 0.3); tone(140, 0.3, 'sine', 0.3, 80, 0.05); },
  reventon() { hiss(0.2, 'lowpass', 1600, 130, 0.7); tone(110, 0.16, 'sine', 0.55, 42); }, charco() { hiss(0.2, 'lowpass', 900, 200, 0.35, 2); }, cortado() { tone(1760, 0.12, 'triangle', 0.2, 2640); hiss(0.05, 'highpass', 4000, 7000, 0.3); },
});

// ---- The wall of tyres -------------------------------------------------------------------------------------------
const enMuro = (q, x, z, r) => { const s = Math.sin(q.yaw), k = Math.cos(q.yaw), u = (x - q.x) * k - (z - q.z) * s, v = (x - q.x) * s + (z - q.z) * k; return Math.hypot(Math.max(0, Math.abs(u) - q.largo / 2), Math.max(0, Math.abs(v) - q.hondo / 2)) < r; };
function muralla(f, dt) { // nothing dead goes through. It gnaws, or it feels its way along to the nearer end: nobody is ever stuck
  for (const q of campos) { if (q.tipo !== 'gomas' || q.vida <= 0 || q.edad < 0.12) continue; const s = Math.sin(q.yaw), k = Math.cos(q.yaw), x = f.x - q.x, z = f.z - q.z; let u = x * k - z * s, v = x * s + z * k; const hu = q.largo / 2, hv = q.hondo / 2, cu = clamp(u, -hu, hu), cv = clamp(v, -hv, hv), e = Math.hypot(u - cu, v - cv); if (e >= f.r) continue;
    if (f.st === 'charge' && f.k === 'b') { q.vida = 0; f.st = 'rest'; f.t = 0.9; shake(0.6); sfx.slam(); return; } // only the bacá takes it down in one go
    if (e < 1e-4) { v = (v < 0 ? -1 : 1) * (hv + f.r); } else { u = cu + (u - cu) / e * f.r; v = cv + (v - cv) / e * f.r; }
    if (f.st === 'walk') { q.vida -= f.dano * dt; u += (Math.sign(u) || f.side) * 1.5 * dt; if (!OFICIOS[f.oficio] && !f.mando && f.k === 'z' && f.cd <= 0) { f.st = 'wind'; f.t = f.avisa; f.cd = 1 + rng() * 0.8; } } else if (f.st === 'wind') q.vida -= f.dano * 2 * dt;
    f.x = q.x + u * k + v * s; f.z = q.z - u * s + v * k; f.gomas = tickN; }
}
// ---- Bodies ---------------------------------------------------------------------------------------------------
const lanzado = f => f.dead < 0.28 && f.kx * f.kx + f.kz * f.kz > 36; // still flying from the blow that killed it
function choque(a, b, nx, nz, v) { // it falls on the one behind, and that one staggers too
  if (b.dead || b.choque > tickN || b.m > a.m * 4) return; b.choque = tickN + 14; const p = v * tune.shock_pass / Math.sqrt(b.m / a.m); b.kx += nx * p; b.kz += nz * p; a.kx -= nx * v * 0.4; a.kz -= nz * v * 0.4;
  b.lean = Math.max(b.lean, 0.45); b.leanA = Math.atan2(nx, nz); b.sq = Math.max(b.sq, 0.35); if (b.st === 'walk' || b.st === 'wind') { b.st = 'hit'; b.t = 0.18; }
}
function codazos() { // elbows; and in the same pass, how close each one's neighbours are and where they are going
  foes.sort((a, b) => a.x - b.x); for (const f of foes) f.sx = f.sz = f.ax = f.az = f.nv = 0;
  for (let i = 0; i < foes.length; i++) {
    const a = foes[i]; if ((a.dead && !lanzado(a)) || a.rise > 0.3) continue;
    for (let j = i + 1; j < foes.length; j++) {
      const b = foes[j], dx = b.x - a.x; if (dx > 2.6) break; const dz = b.z - a.z; if (dz > 2.6 || dz < -2.6 || (b.dead && (a.dead || !lanzado(b))) || b.rise > 0.3 || a.hid !== b.hid) continue;
      const R = a.r + b.r, d2 = dx * dx + dz * dz, aire = R + 0.75; if (d2 >= aire * aire || d2 < 1e-6) continue; const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, pa = b.m / (a.m + b.m); // the lighter one gives way
      if (!a.dead && !b.dead) { const w = 2 - 2 * Math.max(0, d - R) / 0.75; a.sx -= nx * w * pa; a.sz -= nz * w * pa; b.sx += nx * w * (1 - pa); b.sz += nz * w * (1 - pa); a.nv++; b.nv++; if (a.g === b.g) { a.ax += b.ux; a.az += b.uz; b.ax += a.ux; b.az += a.uz; } }
      if (d >= R) continue; const va = a.kx * nx + a.kz * nz, vb = -(b.kx * nx + b.kz * nz); if (va > 5 && va > vb) choque(a, b, nx, nz, va); else if (vb > 5) choque(b, a, -nx, -nz, vb); if (a.dead || b.dead) continue;
      const o = (R - d) * 0.6; a.x -= nx * o * pa; a.z -= nz * o * pa; b.x += nx * o * (1 - pa); b.z += nz * o * (1 - pa);
    }
  }
}
function foesStep(dt) {
  let crowd = 0; codazos(); gruposStep(dt);
  for (const f of foes) {
    f.flash = Math.max(0, f.flash - dt); f.lean = Math.max(0, f.lean - dt * 3); f.sqv += (-f.sq * 900 - f.sqv * 22) * dt; f.sq = clamp(f.sq + f.sqv * dt, -1, 1); // it springs back
    if (f.dead) { // thrown, then still, then taken back by the ground
      f.dead += dt; f.vy -= 20 * dt; f.y += f.vy * dt; if (f.y <= 0) { f.y = 0; if (f.vy < -4) f.vy *= -0.28; else f.vy = 0; f.kx *= 0.8; f.kz *= 0.8; }
      f.x += f.kx * dt; f.z += f.kz * dt; continue;
    }
    if (f.burn !== undefined) { f.burn -= dt; if (f.burn <= 0) { burst(f.x, 1, f.z, 14, 3, TINT.gold, 0.1, 7, 0.9, 3); f.dead = 0.001; f.vy = 3; f.kx = f.kz = 0; f.spin = 2; } continue; }
    if (f.rise > 0) { f.rise -= dt * 1.7; if (vr() < 0.4) spark(f.x + (vr() - 0.5), 0.1, f.z + (vr() - 0.5), 0, 2, 0, 0.4, 0.17, TINT.dust, 6); if (f.rise > 0) continue; f.rise = 0; if (f.k === 'c' && f.st === 'walk') f.hid = true; }
    f.hr = tune[f.k + '_hit'] * f.esc; f.x += f.kx * dt; f.z += f.kz * dt; const damp = Math.exp(-9 * dt); f.kx *= damp; f.kz *= damp; f.t -= dt; f.cd -= dt; f.firme -= dt; f.aguante = Math.max(0, f.aguante - dt); if (f.frenoT > 0) f.frenoT -= dt; else f.frenoK = 0;
    if (f.st !== 'leap' && (f.y > 0 || f.vy > 0)) { f.vy -= 24 * dt; f.y += f.vy * dt; if (f.y <= 0) { f.y = f.vy = 0; f.sq = 0.8; f.sqv = 0; burst(f.x, 0.1, f.z, 3, 2, TINT.dust, 0.16, 2, 0.4, 4); } }
    const dx = me.x - f.x, dz = me.z - f.z, d = Math.hypot(dx, dz) || 0.01; let wx = 0, wz = 0, sp = 0; const calm = horde.dying > 0;
    if (f.st === 'hit' || (f.st === 'stun' && f.k !== 'b')) { if (f.t <= 0 && f.y <= 0) { if (f.k === 'c') { f.st = 'rest'; f.t = 0.5; } else { f.st = 'walk'; f.cd = Math.max(f.cd, 0.7); } } } // it is still busy with the last blow
    else if (f.k === 'z') {
      if (f.mando) f.mando(f, dt, dx, dz, d);
      else if (f.st === 'wind' && OFICIOS[f.oficio]) lejosApunta(f, dx, dz);
      else if (f.st === 'wind') { if (f.t <= 0) { const G = f.talla === 'grande'; f.st = 'rest'; f.t = G ? 0.8 : 0.5; if (G) { shake(0.18); nubarron(f.x + dx / d * 1.4, f.z + dz / d * 1.4, 4, 1.2, TINT.dust, 0.4, 0.3); sfx.slam(); } if (d < brazo(f) + tune.hero_hit) hurt(f.dano, f.x, f.z, G ? 11 : 1.5); } }
      else if (f.st === 'rest') { if (f.t <= 0) f.st = 'walk'; }
      else if (!OFICIOS[f.oficio] && d < f.r + tune.zombie_start * f.esc && !calm) { f.st = 'wind'; f.t = f.avisa; }
      else { if (OFICIOS[f.oficio] && !calm) lejosPiensa(f, dx, dz, d); rumbo(f, dx, dz, d, dt); wx = _wx; wz = _wz; sp = _sp; }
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
      if (f.st === 'walk') { wx = dx; wz = dz; sp = 3.1 * D('vel'); if (f.cd <= 0 && d < 13 && d > 2.2 && !calm) { f.st = 'wind'; f.t = tune.baca_warn; sfx.growl(); } }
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
    if (f.st !== 'charge') solid(f, f.r, wx, wz); if (f.y < 1.4 && f.st !== 'leap' && !f.hid) muralla(f, dt);
    if (!f.hid && me.dash <= 0 && me.caldera <= 0) { // bodies: he can shove through a few, not through a wall of them
      const ex = f.x - me.x, ez = f.z - me.z, R = f.r + 0.36, e = Math.hypot(ex, ez) || 0.01; if (e < R + 0.35) crowd++;
      if (e < R) { const o = R - e, mine = f.m > 9 ? 1 : f.m > 4 ? 0.6 : 0.25; f.x += ex / e * o * (1 - mine); f.z += ez / e * o * (1 - mine); me.x -= ex / e * o * mine; me.z -= ez / e * o * mine; }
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
    if (Math.abs(x) < tope() - 1 && Math.abs(z) < tope() - 1) return { x, z }; a += 0.55; }
  return { x: clamp(me.x * 0.4, 2 - tope(), tope() - 2), z: clamp(me.z * 0.4, 2 - tope(), tope() - 2) };
}
function reparto(n) { // who comes in a group of n at this time of the night
  const crece = (desde, mitad) => (state.t < desde ? 0 : mitad * lerp(0.6, 1.4, clamp(state.t / tune.run_length, 0, 1))), saca = q => Math.floor(n * q + rng()), g = { grande: saca(crece(tune.big_first, tune.big_share)), chico: 0, honda: 0, escupe: 0, fusil: 0 };
  if (rng() < crece(tune.small_first, tune.small_share) * n / 6.5) g.chico = Math.min(n - 2, 5 + Math.floor(rng() * 4)); // the small ones hunt in packs
  for (let i = saca(crece(tune.far_first, tune.far_share)); i > 0; i--) g[['honda', 'escupe', 'fusil'][Math.floor(rng() * clamp(1 + (state.t - tune.far_first) / 25, 1, 3))]]++;
  g.normal = Math.max(0, n - g.grande - g.chico - g.honda - g.escupe - g.fusil); return g;
}
function hordeStep(dt) {
  const T = tune.run_length, k = clamp(state.t / T, 0, 1), h = horde, count = foes.reduce((n, f) => n + (f.k === 'z' && !f.dead ? 1 : 0), 0);
  h.frontT -= dt; if (h.frontT <= 0) { h.frontT = 9 + rng() * 6; h.front = rng() * TAU; h.cuad = (h.cuad + 1 + Math.floor(rng() * 2)) % 3; } // another front, another crew
  const cuadrilla = a => { const g = angDiff(h.front, a); return Math.abs(g) < 0.9 ? h.cuad : (h.cuad + (g > 0 ? 1 : 2)) % 3; }; // the stragglers too: each side of the field has its colour
  const cap = lerp(tune.horde_start, tune.horde_end, Math.pow(k, 1.25)); h.owed = Math.min(20, h.owed + lerp(tune.spawn_start, tune.spawn_end, k) * dt); // as many as ever; what changes is that they come together
  if (h.owed >= h.toca && count + h.toca <= cap + 5 && foes.length < FOE_CAP - 40) { h.owed -= h.toca; const a = rng() < 0.65 ? h.front + (rng() - 0.5) * 0.7 : rng() * TAU, p = edgePoint(a); llamarGrupo({ x: p.x, z: p.z, cuad: cuadrilla(a), gente: reparto(h.toca) }); h.toca = 8 + Math.floor(rng() * 11 * clamp(state.t / 50, 0.1, 1)); }
  h.surge -= dt; if (h.surge <= 0 && T - state.t > 12) { h.surge = tune.surge_every; sfx.bell(); say('SUENA LA CAMPANA DEL INGENIO', 'Turno nuevo. Vienen todos juntos.', 2.6); // the bell brings one whole crew, in two crowds
    const a = rng() * TAU; for (const l of [-0.3, 0.3]) { const p = edgePoint(a + l); llamarGrupo({ x: p.x, z: p.z, cuad: (h.cuad + 1) % 3, gente: reparto(Math.round(tune.surge_size / 2)), paso: 1.2 }); } }
  h.cig -= dt; if (h.cig <= 0) { h.cig = tune.cig_every * (1.1 - 0.45 * k); if (foes.filter(f => f.k === 'c' && !f.dead).length < 1 + Math.floor(k * 4)) { const p = edgePoint(rng() * TAU); foe('c', p.x, p.z, { cd: 2.6, rise: 0.4 }); if (!h.seen.c) { h.seen.c = 1; say('LA CIGUAPA', 'Tiene los pies al revés: va hacia donde apuntan los talones.', 5); } } }
  h.baca -= dt; if (h.baca <= 0) { h.baca = tune.baca_every * (1.1 - 0.4 * k); if (foes.filter(f => f.k === 'b' && !f.dead).length < 1 + Math.floor(k * 3)) { const p = edgePoint(h.front); foe('b', p.x, p.z); sfx.growl(); if (!h.seen.b) { h.seen.b = 1; say('EL BACÁ', 'Embiste en línea recta y aplasta a quien pille. Que choque con una palma.', 5); } } }
  if (T - state.t < 25 && !h.seen.dawn) { h.seen.dawn = 1; say('FALTA POCO PARA EL ALBA', 'Aguanta hasta que cante el gallo.', 3.4); }
  if (state.t >= T) { state.won = true; h.end = 0.001; sfx.rooster(); me.order = null; events.push({ step: tickN, what: 'dawn' }); say('CANTÓ EL GALLO', 'Los muertos fichan la salida.', 6); for (const f of foes) if (!f.dead) { f.hid = false; f.rise = 0; f.burn = 0.2 + near(f) * 0.1; } }
}
