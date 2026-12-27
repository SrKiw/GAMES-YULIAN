// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The four classes: the weapon and the shot of each, their keys, their passives, and what they leave on the ground.
'use strict';

// Every key aims at the cursor, as in League with quick cast.
const aim = () => { const p = hudToWorld(mouse.x, mouse.y), dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz) || 0.01; return { x: p.x, z: p.z, dx: dx / d, dz: dz / d, d }; };
const reach = (a, r) => (a.d <= r ? a : { ...a, x: me.x + a.dx * r, z: me.z + a.dz * r });
const face = a => { me.yaw = Math.atan2(a.dx, a.dz); };
const rad = g => g * Math.PI / 180;
const hace = (nombre, dur, quieto) => { romperGolpe(); anim(nombre, dur); me.lock = quieto; }; // the body does the key: how long, and how much of it nailed to the ground
const lema = (big, small, seg) => { const d = VOCES.definitiva && VOCES.definitiva[me.cls]; if (big === nombreTecla('KeyR')) VOZ.di(me.cls, `¡${big}!`); say(big.toUpperCase(), d && big === nombreTecla('KeyR') ? d[1] : small, seg); };
const nombreTecla = code => FICHAS[me.cls].teclas[code][0];

// ---- Weapons. Three blows each: which way the blade turns, what share of the class's arc it
// crosses (0 is all the way round) and what share of its reach. peso: how hard it lands ----------
const ARMAS = {
  sword: { peso: 1, carga: 1, barre: 1, empuje: 1, ancho: 0.36, acerca: true, suena: fin => sfx.swing(fin),
    golpes: [{ anim: 'm1', dir: 1, arco: 1, r: 1 }, { anim: 'm2', dir: -1, arco: 1, r: 1 }, { anim: 'm3', dir: 1, arco: 0, r: 1.12 }] },
  archer: { peso: 0.8, carga: 0.8, barre: 0.85, empuje: 1.5, ancho: 0.28, suena: fin => sfx.culata(fin), // stock, stock, and a kick that buys him room
    golpes: [{ anim: 'm1', dir: 1, arco: 1, r: 1 }, { anim: 'm2', dir: -1, arco: 1, r: 1 }, { anim: 'm3', dir: 1, arco: 0.6, r: 1.15, atras: 7 }] },
  heavy: { peso: 2.2, carga: 2.4, barre: 1.5, empuje: 1.6, ancho: 0.52, acerca: true, suena: fin => sfx.tolete(fin), // the club, the club back, and the clothesline
    golpes: [{ anim: 'm1', dir: 1, arco: 1, r: 1 }, { anim: 'm2', dir: -1, arco: 1, r: 1 }, { anim: 'm3', dir: 1, arco: 0, r: 1.15 }] },
  mage: { peso: 0.9, carga: 0.9, barre: 1.1, empuje: 1.35, ancho: 0.3, suena: fin => sfx.incensario(fin), // the censer goes all the way round
    golpes: [{ anim: 'm1', dir: 1, arco: 1, r: 1 }, { anim: 'm2', dir: -1, arco: 1, r: 1 }, { anim: 'm3', dir: 1, arco: 0, r: 1.25 }] },
};
// The shot of each: from the shortest and widest to the longest and thinnest.
const TIROS = {
  sword(yaw) { // a fistful of pellets
    const n = tune.sw_pellets + SUM('proyectiles') * 2, h = rad(tune.sw_spread), grupo = {}, sx = Math.sin(yaw), sz = Math.cos(yaw);
    for (let i = 0; i < n; i++) tirar('perdigon', yaw + lerp(-h, h, n > 1 ? i / (n - 1) : 0.5) + (rng() - 0.5) * 0.07, { v: 30, r: 0.18, queda: alcanceTiro() * (0.92 + rng() * 0.08), dano: fuerza(N('shot_damage') / 3, 'tiro'), empuje: 2, peso: 0.7, perfora: SUM('perfora'), grupo });
    fogonazo(me.x + sx * 1.6, me.z + sz * 1.6, yaw, 2, h * 1.9); blastLight(me.x + sx * 2, me.z + sz * 2, 7); empujon(-sx, -sz, 0.1); me.kx -= sx * 1.6; me.kz -= sz * 1.6; sfx.perdigon();
    for (let i = 0; i < 5; i++) nube(me.x + sx * 2.2, 2, me.z + sz * 2.2, sx * 4 + (vr() - 0.5) * 2, 0.8, sz * 4 + (vr() - 0.5) * 2, 0.4, 0.26 + vr() * 0.2, TINT.dust);
  },
  archer(yaw) {
    const n = 1 + SUM('proyectiles'), grupo = {}; for (let i = 0; i < n; i++) tirar('virote', yaw + (i - (n - 1) / 2) * 0.11, { v: 44, r: 0.16, queda: alcanceTiro(), dano: fuerza(N('shot_damage'), 'tiro'), empuje: 5.5, peso: 0.9, perfora: tune.ar_pierce + SUM('perfora'), grupo });
    me.kx -= Math.sin(yaw) * 1.2; me.kz -= Math.cos(yaw) * 1.2; sfx.virote(); if (me.emboscada <= 0 && --me.balas <= 0) recargar();
  },
  heavy(yaw) { // a canister that bursts where it lands
    const n = 1 + SUM('proyectiles'); for (let i = 0; i < n; i++) tirar('bote', yaw + (i - (n - 1) / 2) * 0.24, { v: 17, r: 0.3, queda: alcanceTiro(), dano: fuerza(N('shot_damage'), 'tiro'), empuje: 0, peso: 2, perfora: 0, revienta: tune.he_shot_blast * MUL('area') });
    const sx = Math.sin(yaw), sz = Math.cos(yaw); fogonazo(me.x + sx * 1.9, me.z + sz * 1.9, yaw, 1.3, 0.7, CLARO.violet); me.kx -= sx * 4; me.kz -= sz * 4; empujon(-sx, -sz, 0.12); sfx.lanzador();
  },
  mage(yaw, presa) { // a flare that looks for its body
    const n = 1 + SUM('proyectiles'); for (let i = 0; i < n; i++) tirar('bengala', yaw + (i - (n - 1) / 2) * 0.5, { v: 15, r: 0.24, queda: alcanceTiro() * 1.5, dano: fuerza(N('shot_damage'), 'tiro'), empuje: 5, peso: 0.9, perfora: SUM('perfora'), busca: 9, presa: presa ? presa.id : 0, salpica: tune.ma_shot_splash * MUL('area') });
    fogonazo(me.x + Math.sin(yaw) * 1.4, me.z + Math.cos(yaw) * 1.4, yaw, 1.1, 0.6, CLARO.blue); sfx.bengala();
  },
};

// ---- The keys --------------------------------------------------------------------------------------
const cura = (cuanto, tinte = GOLD) => { // food and drink: each has his own
  const h = Math.min(cuanto * MUL('cura'), maxVida() - state.hp); state.hp += h; hace('beber', 0.5, 0); me.drink = 0.5; pop(me.x, 3.8, me.z, '+' + Math.round(h), tinte, 28); burst(me.x, 0.6, me.z, 22, 2, brilloHeroe(), 0.08, 6, 0.8, 4);
};
const REMEDIO = { key: 'F', cd: () => tune.f_cd, go() { sfx.drink(); cura(tune.f_heal); } };
function esquivar(a, largo, dur, nombre = 'dash', tinte = TINT.smoke) { // out of everyone's reach while it lasts
  hace(nombre, dur + 0.05, 0); me.dash = dur; me.dashV = largo / dur; me.ddx = a.dx; me.ddz = a.dz; for (let i = 0; i < 7; i++) nube(me.x + (vr() - 0.5), 0.4 + vr() * 0.8, me.z + (vr() - 0.5), -a.dx * 2 + (vr() - 0.5) * 2, 0.6, -a.dz * 2 + (vr() - 0.5) * 2, 0.35 + vr() * 0.2, 0.3 + vr() * 0.25, tinte);
}
const correr = (cd, largo, dur) => ({ key: 'D', cd, go() { const a = aim(), d = Math.min(largo(), Math.max(1.2, a.d)); face(a); esquivar(a, d, dur); sfx.dash(); gancho('dash', { x: me.x, z: me.z, dx: a.dx, dz: a.dz }); } });
const TECLAS = {
  sword: {
    KeyQ: { key: 'Q', cd: () => tune.q_cd, go() { // Tajo de San Miguel
      const a = aim(); face(a); hace('Q', 0.34, 0.09); me.swing = 0.2; me.flip *= -1; sfx.q(); empujon(a.dx, a.dz, 0.1);
      shots.push({ id: ++nextId, x: me.x, z: me.z, px: me.x, pz: me.z, dx: a.dx, dz: a.dz, d: 0, max: tune.q_range * MUL('alcance'), ancho: tune.q_width * MUL('area'), pop: null });
    } },
    KeyW: { key: 'W', cd: () => tune.w_cd, go() { // Los dos cañones
      const a = aim(), R = tune.w_range * MUL('alcance'), h = rad(tune.w_arc); face(a); hace('W', 0.36, 0.13); me.shot = 0.28; me.kx -= a.dx * 8; me.kz -= a.dz * 8; sfx.w(); shake(0.45); empujon(-a.dx, -a.dz, 0.3);
      blastLight(me.x + a.dx * 1.6, me.z + a.dz * 1.6, 15); fogonazo(me.x, me.z, me.yaw, R, h, CLARO.gold, 0.14, 1.7, 1.4);
      for (let i = 0; i < 30; i++) { const b = me.yaw + (vr() - 0.5) * 2 * h, v = R * (3.2 + vr() * 2); spark(me.x + a.dx * 1.8, 1.9, me.z + a.dz * 1.8, Math.sin(b) * v, (vr() - 0.3) * 2.2, Math.cos(b) * v, 0.16 + vr() * 0.1, 0.07, TINT.gold, 0, 0.7); }
      for (let i = 0; i < 9; i++) { const b = me.yaw + (vr() - 0.5) * 1.6 * h, v = 3 + vr() * 5; nube(me.x + a.dx * 2, 1.7, me.z + a.dz * 2, Math.sin(b) * v, 0.7, Math.cos(b) * v, 0.45 + vr() * 0.3, 0.3 + vr() * 0.35, TINT.dust); }
      const b = { peso: 3, n: 0, sum: 0 }; let fx = 0, fz = 0;
      for (const f of foes) { const dx = f.x - me.x, dz = f.z - me.z, d = Math.hypot(dx, dz) || 0.01; if (!alive(f) || aSector(dx, dz, me.yaw, h, R) >= f.hr) continue;
        const k = tune.w_knock * (1 - Math.min(1, d / R) * 0.45); b.sum += strike(f, fuerza(tune.w_damage, 'W') * (d < R * 0.4 ? 1.5 : 1), dx / d * k, dz / d * k, { tipo: 'W', peso: 3 }); b.n++; fx += f.x; fz += f.z; }
      cutCane(me.x, me.z, R, me.yaw, Math.cos(h)); if (b.n) { pop(fx / b.n, 2, fz / b.n, b.sum, GOLD, Math.min(44, 24 + b.n * 1.5)); sfx.golpe(b.n, 3); pausa(b, b.n, 3); }
      for (const q of campos) if (q.tipo === 'fuego' && q.t > 0 && aSector(q.x - me.x, q.z - me.z, me.yaw, h, R) < q.r) detonate(q);
    } },
    KeyE: { key: 'E', cd: () => tune.e_cd, go() { // Quema de caña: a shot sets it off
      const a = reach(aim(), tune.e_range * MUL('alcance')), r = tune.e_radius * MUL('area'); face(a); hace('E', 0.3, 0.1); sfx.e();
      campo('fuego', a.x, a.z, r, tune.e_time); blastLight(a.x, a.z, 18); scorch(a.x, a.z, r * 0.8); burst(a.x, 0.3, a.z, 26, r * 2, TINT.ember, 0.13, 5, 0.6, 8); cutCane(a.x, a.z, r);
    } },
    KeyR: { key: 'R', cd: () => tune.r_cd, go() { // Diluvio de machetes
      const a = reach(aim(), tune.r_range * MUL('alcance')), R = tune.r_radius * MUL('area'), shared = { pop: null, peso: 2.4 }; face(a); hace('R', 0.6, 0.25); sfx.r(); shake(0.3);
      for (let i = 0; i < tune.r_blades; i++) { const r = Math.sqrt((i + 0.5) / tune.r_blades) * R, b = i * 2.39996 + rng() * 0.5; blades.push({ x: a.x + Math.cos(b) * r, z: a.z + Math.sin(b) * r, wait: 0.12 + rng() * 1.35, fall: 0.3, stuck: 0, yaw: rng() * TAU, shared }); }
      lema(nombreTecla('KeyR'), 'Y llovió hierro cuarenta segundos.', 1.8);
    } },
    KeyD: correr(() => tune.d_cd, () => tune.d_dist, 0.17),
    KeyF: { key: 'F', cd: () => tune.sw_beer_cd, go() { // Una bien fría: she cures, and she climbs
      sfx.cerveza(); cura(tune.sw_beer_heal); me.jumo = Math.min(3 + SUM('jumo'), me.jumo + 1); me.jumoT = tune.sw_jumo_time; me.frio = tune.sw_cold_time; me.hipoT = 1.6;
      pop(me.x, 4.6, me.z, ['', 'Una', 'Dos', '¡Tres!'][me.jumo] || '¡Otra!', '#ffe9a0', 24); for (let i = 0; i < 10; i++) nube(me.x, 2.4, me.z, (vr() - 0.5) * 5, 1 + vr() * 2, (vr() - 0.5) * 5, 0.4 + vr() * 0.3, 0.16 + vr() * 0.2, TINT.cold);
    } },
  },
  archer: {
    KeyQ: { key: 'Q', cd: () => tune.ar_q_cd, go() { // Tesis de grado: it goes through the whole panel
      const a = aim(); face(a); hace('Q', 0.34, 0.1); me.kx -= a.dx * 5; me.kz -= a.dz * 5; empujon(-a.dx, -a.dz, 0.16); fogonazo(me.x + a.dx * 1.4, me.z + a.dz * 1.4, me.yaw, 2.2, 0.4, CLARO.green); sfx.tesis();
      tirar('virote', me.yaw, { v: 46, r: tune.ar_q_width * MUL('area'), queda: tune.ar_q_range * MUL('alcance'), dano: fuerza(tune.ar_q_damage, 'Q'), empuje: 12, peso: 1.8, perfora: 999, tipoGolpe: 'Q', gordo: true });
    } },
    KeyW: { key: 'W', cd: () => tune.ar_w_cd, go() { // Espantá: back, and a fan of seven
      const a = aim(), n = 7 + SUM('proyectiles'), h = rad(tune.ar_w_arc), grupo = {}; face(a); fogonazo(me.x + a.dx * 1.3, me.z + a.dz * 1.3, me.yaw, 2.4, h, CLARO.green);
      for (let i = 0; i < n; i++) tirar('virote', me.yaw + lerp(-h, h, i / (n - 1)), { v: 40, r: 0.17, queda: 9 * MUL('alcance'), dano: fuerza(tune.ar_w_damage, 'W'), empuje: 13, peso: 1.2, perfora: 1 + SUM('perfora'), tipoGolpe: 'W', grupo });
      const yaw = me.yaw; esquivar({ dx: -a.dx, dz: -a.dz }, tune.ar_w_back, 0.2, 'W', TINT.dust); me.yaw = yaw; sfx.abanico(); shake(0.2);
    } },
    KeyE: { key: 'E', cd: () => tune.ar_e_cd, go() { // Barricada: tyres, as at the gates of the university
      const a = reach(aim(), tune.ar_e_range * MUL('alcance')), largo = tune.ar_e_long * MUL('area'); face(a); hace('E', 0.3, 0.1); sfx.gomas(); const q = campo('gomas', a.x, a.z, largo / 2, tune.ar_e_time, { yaw: me.yaw, largo, hondo: tune.ar_e_deep, vida: tune.ar_e_life * D('vida'), arde: 0 }); q.max = q.vida; q.cols = Math.max(2, Math.round(largo / 1.02)); q.vivas = q.cols * 4;
      for (let i = -3; i <= 3; i++) nube(q.x + Math.cos(q.yaw) * i * 1.2, 0.3, q.z - Math.sin(q.yaw) * i * 1.2, (vr() - 0.5) * 2, 1, (vr() - 0.5) * 2, 0.4, 0.3 + vr() * 0.2, TINT.dust); cutCane(a.x, a.z, 2); let sum = 0, n = 0; const u = Math.sin(q.yaw), v = Math.cos(q.yaw);
      for (const f of foes) if (alive(f) && enMuro(q, f.x, f.z, f.hr + 0.4)) { n++; sum += strike(f, fuerza(tune.ar_e_drop, 'E'), u * 13, v * 13, { tipo: 'E', peso: 2.4 }); } if (n) { pop(q.x, 3, q.z, sum, '#c9ff9a', 26); sfx.golpe(n, 2.4); pausa(q, n, 2); } // it lands on somebody, and throws them to the far side
    } },
    KeyR: { key: 'R', cd: () => tune.ar_r_cd, go() { // Paro indefinido: he calls, and the buses of Fenatranque come in file down a lane that leaves him to one side
      const a = aim(), d = Math.max(3.2, a.d), yaw = Math.atan2(a.dx, a.dz) + Math.asin(Math.min(0.8, 2.7 / d)), L = 23, u = Math.sin(yaw), v = Math.cos(yaw); face(a); hace('R', 0.45, 0); me.emboscada = tune.ar_r_time; me.recarga = null; me.balas = me.cargador; sfx.bocina(); sfx.paro(); shake(0.3); burst(me.x, 0.8, me.z, 30, 6, TINT.green, 0.1, 5, 0.6); lema(nombreTecla('KeyR'), 'Fenatranque se suma al paro.', 1.8);
      const n = Math.round(tune.ar_r_buses), q = campo('carril', a.x, a.z, L, tune.ar_r_warn + (n - 1) * tune.ar_r_gap + 2 * L / tune.ar_r_speed + 0.1, { yaw, dx: u, dz: v, L, n, wide: tune.ar_r_wide * MUL('area'), buses: [], pop: null, peso: 4 }); for (let i = 0; i < n; i++) q.buses.push({ s: -L - (tune.ar_r_warn + i * tune.ar_r_gap) * tune.ar_r_speed, ps: -L * 3, hit: new Set() });
    } },
    KeyD: correr(() => tune.ar_d_cd, () => tune.ar_d_dist, 0.2),
    KeyF: REMEDIO,
  },
  heavy: {
    KeyQ: { key: 'Q', cd: () => tune.he_q_cd, go() { // Martinete: drives them into the ground
      const a = aim(); face(a); hace('Q', 0.5, 0.24); sfx.tolete(true); const yaw = me.yaw;
      alRato(0.13, () => { estallar({ x: me.x, z: me.z, yaw, medio: rad(tune.he_q_arc), r: tune.he_q_range * MUL('alcance'), dur: 0.16, dano: fuerza(tune.he_q_damage, 'Q'), empuje: 4, peso: 3.5, tipo: 'Q', aturde: tune.he_q_stun, sube: 7.5, tinte: CLARO.violet, gordo: 1.5 }); sfx.slam(); shake(0.6); empujon(a.dx, a.dz, 0.25); blastLight(me.x + a.dx * 3, me.z + a.dz * 3, 12);
        for (let i = 0; i < 14; i++) { const b = yaw + (vr() - 0.5) * 2 * rad(tune.he_q_arc), d = 1 + vr() * 5; nube(me.x + Math.sin(b) * d, 0.3, me.z + Math.cos(b) * d, Math.sin(b) * 3, 1.5 + vr() * 2, Math.cos(b) * 3, 0.45 + vr() * 0.3, 0.3 + vr() * 0.35, TINT.dust); } });
    } },
    KeyW: { key: 'W', cd: () => tune.he_w_cd, go() { hace('W', tune.he_w_time, 0); me.chorro = { t: tune.he_w_time, tick: 0, pop: null, peso: 1 }; sfx.gas(); } }, // Gas lacrimógeno
    KeyE: { key: 'E', cd: () => tune.he_e_cd, go() { // Tope suicida
      const a = aim(), l = tune.he_e_dist * MUL('alcance'); face(a); esquivar(a, l, l / tune.he_e_speed, 'E', TINT.dust); me.embiste = { hit: new Set(), ancho: tune.he_e_width * MUL('area'), pop: null, peso: 3 }; sfx.tope(); shake(0.25);
    } },
    KeyR: { key: 'R', cd: () => tune.he_r_cd, go() { // Desde la tercera cuerda: the wait is the jump
      const t = tune.he_r_wait; hace('R', t + 0.3, t + 0.15); me.caldera = t; sfx.salto(); for (let i = 0; i < 8; i++) nube(me.x, 0.3, me.z, (vr() - 0.5) * 6, 0.8, (vr() - 0.5) * 6, 0.45, 0.35 + vr() * 0.3, TINT.dust); lema(nombreTecla('KeyR'), 'Uno. Dos. Y tres.', 1.8);
    } },
    KeyD: correr(() => tune.he_d_cd, () => tune.he_d_dist, 0.15),
    KeyF: REMEDIO,
  },
  mage: {
    KeyQ: { key: 'Q', cd: () => tune.ma_q_cd, go() { // Cadena de oración: forward it to seven
      const a = aim(); face(a); hace('Q', 0.32, 0.08); sfx.cadena(); const R = tune.ma_q_range * MUL('alcance'); let f = null, best = 1e9;
      for (const v of foes) { if (!alive(v) || v.hid || near(v) - v.hr > R) continue; const k = Math.hypot(v.x - a.x, v.z - a.z) + near(v) * 0.15 - (v.marca > state.t ? 6 : 0); if (k < best) { best = k; f = v; } }
      const c = { x: me.x + a.dx * 0.6, y: 2.4, z: me.z + a.dz * 0.6, sig: f, quedan: Math.round(tune.ma_q_jumps + SUM('proyectiles') * 2), hit: new Set(), wait: 0, pop: null, peso: 1.4 };
      if (f) cadenas.push(c); else eslabon(c.x, c.y, c.z, me.x + a.dx * Math.min(a.d, R), 0.1, me.z + a.dz * Math.min(a.d, R));
    } },
    KeyW: { key: 'W', cd: () => tune.ma_w_cd, go() { // Limpia con sal
      const r = tune.ma_w_radius * MUL('area'); hace('W', 0.4, 0.12); sfx.sal(); estallar({ x: me.x, z: me.z, r, dur: 0.13, dano: fuerza(tune.ma_w_damage, 'W'), empuje: 11, peso: 1.8, tipo: 'W', tinte: CLARO.white }); campo('sal', me.x, me.z, r, tune.ma_w_time); burst(me.x, 1, me.z, 34, r * 2, TINT.salt, 0.08, 4, 0.5); shake(0.25); cutCane(me.x, me.z, r);
    } },
    KeyE: { key: 'E', cd: () => tune.ma_e_cd, go() { // Altar en vivo
      const a = reach(aim(), tune.ma_e_range * MUL('alcance')); face(a); hace('E', 0.35, 0.1); sfx.altar(); campo('altar', a.x, a.z, tune.ma_e_reach * MUL('alcance'), tune.ma_e_time, { disparo: 0.4 }); burst(a.x, 0.5, a.z, 18, 4, TINT.blue, 0.09, 5, 0.6); cutCane(a.x, a.z, 1.4); pop(a.x, 4.2, a.z, 'En vivo', '#9fd8ff', 20);
    } },
    KeyR: { key: 'R', cd: () => tune.ma_r_cd, go() { // Despertar colectivo
      const a = reach(aim(), tune.ma_r_range * MUL('alcance')), t = tune.ma_r_time; face(a); hace('R', 0.6, 0.2); sfx.noches(t); campo('noches', a.x, a.z, tune.ma_r_radius * MUL('area'), t); lema(nombreTecla('KeyR'), 'Nadie les rezó. Alguien tenía que cobrar por hacerlo.', 1.9);
    } },
    KeyD: { key: 'D', cd: () => tune.ma_d_cd, go() { // Viaje astral: he does not cross the ground between
      const a = reach(aim(), tune.ma_d_dist), x = me.x, z = me.z; face(a); hace('dash', 0.25, 0); nubarron(x, z, 9, 1, TINT.cold, 0.5, 1); me.x = a.x; me.z = a.z; solid(me, 0.4); me.px = me.x; me.pz = me.z; me.grace = Math.max(me.grace, 0.25); nubarron(me.x, me.z, 9, 1, TINT.cold, 0.5, 1); burst(me.x, 1, me.z, 14, 3, TINT.blue, 0.08, 4, 0.5); sfx.astral();
      gancho('dash', { x, z, dx: a.dx, dz: a.dz });
    } },
    KeyF: REMEDIO,
  },
};
const SKILLS = {}; // the six keys of whoever is playing
for (const code of ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyD', 'KeyF']) Object.defineProperty(SKILLS, code, { enumerable: true, get: () => TECLAS[me ? me.cls : elegida][code] });

// ---- The passives, and what each carries ------------------------------------------------------------
function recargar() { // a mark runs along the bar: [Space] inside the golden stretch and it is done
  if (me.recarga || me.balas >= me.cargador) return false; const w = Math.min(0.5, tune.ar_mark * MUL('marca')), a = lerp(0.42, 0.88 - w, rng());
  me.recarga = { t: 0, dur: tune.ar_reload, a, b: a + w, fallo: false }; me.rapido = false; sfx.recarga(); return true;
}
function pulsoRecarga() { // [Space]
  if (me.cls !== 'archer' || me.emboscada > 0) return; const r = me.recarga; if (!r) { if (!recargar()) sfx.no(); return; }
  if (r.fallo || r.t < 0.15) return; const k = r.t / r.dur; horde.did.recarga = true; // a press the instant it began by itself was meant to begin it
  if (k >= r.a && k <= r.b && me.arma === 'doble' && !r.una) { const w = r.b - r.a, a = lerp(0.42, 0.88 - w, rng()); Object.assign(r, { una: true, t: 0, dur: r.dur * 0.75, a, b: a + w }); sfx.lista(); pop(me.x, 3.9, me.z, 'Una. Falta otra', '#a8ff9a', 24); return; } // the double magazine: both, or neither
  if (k >= r.a && k <= r.b) { me.recarga = null; me.balas = me.cargador; me.rapido = true; me.veloz = Math.min(3, me.veloz + 1); me.velozT = tune.ar_light_time; horde.did.perfecta = true; sfx.cumlaude(me.veloz); pop(me.x, 3.9, me.z, '¡Cum laude!', '#a8ff9a', 28); burst(me.x, 0.5, me.z, 26, 5, TINT.green, 0.09, 5, 0.6); fxs.flash = Math.max(fxs.flash, 6); flash.position.set(me.x, 2, me.z); }
  else { r.fallo = true; r.dur += tune.ar_jam; sfx.repite(); pop(me.x, 3.9, me.z, 'A repetir la materia', '#b5a8c8', 21); }
}
function aplaudir(n) { if (me.cls !== 'heavy' || horde.dying) return; me.presion = Math.min(100, me.presion + n * MUL('presion')); if (me.presion >= tune.he_cheer_shout && !me.gritado) gritaOvacion(); } // the crowd warms up
function gritaOvacion() { // nearly there: once each time it fills. A big word that goes with him, not a banner
  me.gritado = true; me.gritoT = state.t; horde.did.grito = true; events.push({ step: tickN, what: 'grito' }); Object.assign(pop(me.x, 4.4, me.z, '¡OH SÍ, HERMANO!', '#f0d8ff', 46), { sigue: true, lento: 0.5 }); if (!VOZ.di('heavy', '¡OH SÍ, HERMANO!')) sfx.bramido(); shake(0.3); burst(me.x, 3, me.z, 16, 5, TINT.violet, 0.1, 6, 0.6);
}
function ovacion() { // full: it goes off by itself
  me.presion = 0; me.gritado = false; horde.did.ovacion = true; const r = tune.he_cheer_radius * MUL('area'); estallar({ x: me.x, z: me.z, r, dur: 0.16, dano: fuerza(tune.he_cheer_damage, 'efecto'), empuje: 19, peso: 3, tipo: 'efecto', tinte: CLARO.violet, gordo: 1.3 });
  sfx.ovacion(); shake(0.6); blastLight(me.x, me.z, 16); if (!(state.t - me.gritoT < 2)) pop(me.x, 4.2, me.z, '¡Ovación!', '#e6c8ff', 32); /* his shout is still up: one word at a time */ burst(me.x, 2, me.z, 40, 6, TINT.violet, 0.1, 8, 0.9, 10); burst(me.x, 2, me.z, 20, 6, TINT.gold, 0.1, 8, 0.9, 10);
}
function recursos(dt) { // everything that runs out on its own
  const m = me; m.cargador = Math.max(1, tune.ar_mag + SUM('cargador')) * (m.arma === 'doble' ? 2 : 1); m.balas = Math.min(m.balas, m.cargador);
  if (m.recarga) { m.recarga.t += dt; if (m.recarga.t >= m.recarga.dur) { m.recarga = null; m.balas = m.cargador; sfx.lista(); } }
  if (m.velozT > 0 && (m.velozT -= dt) <= 0) m.veloz = 0; m.emboscada = Math.max(0, m.emboscada - dt); if (m.cls === 'archer' && m.balas <= 0 && !m.recarga && m.emboscada <= 0) recargar();
  if (m.jumoT > 0 && (m.jumoT -= dt) <= 0) { m.jumo = Math.max(0, m.jumo - 1); m.jumoT = m.jumo ? tune.sw_jumo_time * 0.4 : 0; } // it wears off one beer at a time
  if (m.frio > 0) { m.frio -= dt; for (const f of foes) if (alive(f) && near(f) < f.hr + 1.1) amarrar(f, tune.sw_cold_slow, 0.8); if (vr() < 0.5) nube(m.x + (vr() - 0.5) * 1.6, 0.2 + vr() * 0.5, m.z + (vr() - 0.5) * 1.6, 0, 0.5, 0, 0.5, 0.14 + vr() * 0.16, TINT.cold); }
  if (m.presion >= 100) ovacion();
  if (SUM('regen') && state.hp > 0) state.hp = Math.min(maxVida(), state.hp + SUM('regen') * dt);
  if (m.emboscada > 0 && vr() < 0.4) spark(m.x + (vr() - 0.5), 0.2, m.z + (vr() - 0.5), 0, 3 + vr() * 2, 0, 0.35, 0.08, TINT.green, 0, 0.4);
}

// ---- What stays on the ground ------------------------------------------------------------------------
function campo(tipo, x, z, r, t, o = {}) { const q = { tipo, id: ++nextId, x, z, r, t, total: t, edad: 0, tick: 0.05, pop: null, ...o }; campos.push(q); return q; }
function quema(q, dt, dentro, dps, tipo, tint) { // four bites a second to whoever is inside
  if ((q.tick -= dt) > 0) return; q.tick += 0.25; let sum = 0; for (const f of foes) if (alive(f) && dentro(f)) sum += strike(f, fuerza(dps * 0.25, tipo), 0, 0, { tipo, quiet: true, peso: 0 });
  if (sum) q.pop = feed(q.pop && q.pop.t < 0.6 ? q.pop : null, q.x, q.z, sum, tint, 18);
}
const enCirculo = q => f => Math.hypot(f.x - q.x, f.z - q.z) < q.r + f.hr * 0.5;
const EN_SUELO = {
  fuego(q, dt) { quema(q, dt, enCirculo(q), tune.e_dps, 'E', GOLD); for (let i = 0; i < 3; i++) { const a = vr() * TAU, r = i < 2 ? q.r * (0.92 + vr() * 0.08) : q.r * Math.sqrt(vr()); spark(q.x + Math.cos(a) * r, 0.1, q.z + Math.sin(a) * r, vr() - 0.5, 2.2 + vr() * 2.6, vr() - 0.5, 0.35 + vr() * 0.3, 0.13, vr() < 0.6 ? TINT.ember : TINT.gold, -1); } },
  sal(q, dt) { const d = enCirculo(q); for (const f of foes) if (alive(f) && d(f)) amarrar(f, tune.ma_w_slow, 0.2); quema(q, dt, d, tune.ma_w_dps, 'W', '#dff2ff'); if (vr() < 0.6) { const a = vr() * TAU, r = q.r * Math.sqrt(vr()); spark(q.x + Math.cos(a) * r, 0.1, q.z + Math.sin(a) * r, 0, 1.5 + vr() * 2, 0, 0.5, 0.07, vr() < 0.5 ? TINT.salt : TINT.blue, -1); } },
  gomas(q, dt) { // it falls from the top, tyre by tyre, by blows or by time; and if fire gets to it, it burns
    const quedan = q.t <= 0 ? 0 : Math.ceil(Math.max(0, Math.min(q.vida / q.max, q.t / 0.45)) * q.cols * 4); while (q.vivas > quedan) { q.vivas--; const [x, y, z] = sitioGoma(q, q.vivas); soltarGoma(x, y, z, q.arde); if (q.vivas % 3 === 0) sfx.goma(); } if (q.vida <= 0) q.t = 0;
    if (!q.arde && tickN % 6 === 0) { const f = foes.find(f => f.ardeT > 0 && f.gomas > tickN - 8), c = campos.find(c => (c.tipo === 'fuego' && enMuro(q, c.x, c.z, c.r)) || (c.tipo === 'carril' && c.buses.some(b => Math.abs(b.s) < c.L && enMuro(q, c.x + c.dx * b.s, c.z + c.dz * b.s, 2)))), m = typeof mj !== 'undefined' && (mj.fuegos || []).some(m => enMuro(q, m.x, m.z, 0.9)); if (f || c || m) { q.arde = 1; sfx.e(); blastLight(q.x, q.z, 18); } }
    if (!q.arde) return; quema(q, dt, f => enMuro(q, f.x, f.z, f.r + tune.ar_e_heat), tune.ar_e_dps, 'E', GOLD); const g = (vr() - 0.5) * q.largo, x = q.x + Math.cos(q.yaw) * g, z = q.z - Math.sin(q.yaw) * g; spark(x, 0.6 + vr(), z, vr() - 0.5, 2.6 + vr() * 3, vr() - 0.5, 0.45, 0.2, vr() < 0.6 ? TINT.ember : TINT.gold, -1); if (tickN % 5 === 0) nube(x, 2.4, z, 1.2, 3.4 + vr(), 0, 1.1, 0.3 + vr() * 0.4, TINT.hollin); if (tickN % 3 === 0) nube(x, 1.5 + vr() * 0.4, z, 0, 3.2, 0, 0.34, 0.26 + vr() * 0.24, vr() < 0.5 ? TINT.ember : TINT.gold);
  },
  carril(q, dt) { // the buses: what is on the lane, they run over
    const v = tune.ar_r_speed, k = q.dz, s = q.dx; for (const b of q.buses) { b.ps = b.s; const antes = b.s; b.s += v * dt; if (b.s < -q.L || b.s > q.L) continue; const x = q.x + s * b.s, z = q.z + k * b.s; if (antes < -q.L) sfx.guagua(); cutCane(x, z, q.wide + 0.3); if (vr() < 0.6) nube(x - s * 2.6, 0.4, z - k * 2.6, (vr() - 0.5) * 3 - s * 3, 0.9, (vr() - 0.5) * 3 - k * 3, 0.45, 0.35 + vr() * 0.3, TINT.dust);
      cortar(t => Math.abs((t.x - x) * s + (t.z - z) * k) < 3 && Math.abs((t.x - x) * k - (t.z - z) * s) < q.wide + 0.3); let n = 0;
      for (const f of foes) { if (!alive(f) || b.hit.has(f.id)) continue; const dx = f.x - x, dz = f.z - z, al = dx * s + dz * k, la = dx * k - dz * s; if (Math.hypot(Math.max(0, Math.abs(al) - 2.6 - v * dt), Math.max(0, Math.abs(la) - q.wide)) >= f.hr) continue; b.hit.add(f.id); n++; const o = la < 0 ? -1 : 1; q.pop = feed(q.pop && q.pop.t < 0.5 ? q.pop : null, f.x, f.z, strike(f, fuerza(tune.ar_r_damage, 'R'), s * 15 + k * o * 14, k * 15 - s * o * 14, { tipo: 'R', peso: 4 }), '#c9ff9a', 30); }
      if (n) { sfx.golpe(n, 3.5); pausa(q, n, 2); shake(0.4); empujon(s, k, 0.12); } }
  },
  altar(q, dt) { // it goes live, and the blessings go out on their own
    if ((q.disparo -= dt) > 0) return; let f = null, bd = q.r; for (const v of foes) { if (!alive(v) || v.hid) continue; const d = Math.hypot(v.x - q.x, v.z - q.z) - v.hr, e = v.marca > state.t ? d - 50 : d; if (d < q.r && e < bd) { bd = e; f = v; } } if (!f) return; q.disparo = tune.ma_e_period / MUL('cadencia');
    tirar('bendicion', Math.atan2(f.x - q.x, f.z - q.z) + (rng() - 0.5) * 0.9, { x: q.x, z: q.z, boca: 2.7, sale: 0, v: 13, r: 0.26, queda: q.r * 1.6, dano: fuerza(tune.ma_e_damage, 'E'), empuje: 5, peso: 0.8, perfora: 0, busca: 11, presa: f.id, tipoGolpe: 'E' }); sfx.bendicion();
  },
  noches(q, dt) { // draws them in, lets them go
    const v = tune.ma_r_pull; for (const f of foes) { const dx = q.x - f.x, dz = q.z - f.z, d = Math.hypot(dx, dz); if (!alive(f) || d > q.r + f.hr || d < 0.3) continue; const s = Math.min(d, v * dt * (f.m > 9 ? 0.35 : f.m > 4 ? 0.6 : 1)); f.x += dx / d * s; f.z += dz / d * s; f.lean = Math.max(f.lean, 0.3); f.leanA = Math.atan2(dx, dz); amarrar(f, 0.7, 0.1); }
    if (vr() < 0.8) { const a = vr() * TAU, r = q.r * (0.6 + vr() * 0.4); spark(q.x + Math.cos(a) * r, 0.4, q.z + Math.sin(a) * r, -Math.cos(a) * r * 1.6, 0.8, -Math.sin(a) * r * 1.6, 0.5, 0.09, TINT.blue, 0, 0.5); }
    if (q.t <= 0) { estallar({ x: q.x, z: q.z, r: tune.ma_r_blast * MUL('area'), dur: 0.15, dano: fuerza(tune.ma_r_damage, 'R'), empuje: 20, peso: 4, tipo: 'R', sube: 6, tinte: CLARO.blue, gordo: 1.7 }); sfx.boom(); shake(1); blastLight(q.x, q.z, 30); burst(q.x, 1, q.z, 50, 9, TINT.blue, 0.13, 9, 0.8, 11); nubarron(q.x, q.z, 14, 3, TINT.cold, 0.7); }
  },
};

// ---- Throats: a buzz through three narrow doors. Nobody's voice ------------------------------------------------------
function garganta(notas, dur, puertas, vol, ronco = 0, wait = 0) { // notas: the pitch, from start to end. puertas: [hertz, how loud]
  if (!audio || muted) return; const ac = audio.ac, t = ac.currentTime + wait, g = ac.createGain(), fin = t + dur; g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.04, dur * 0.25)); g.gain.setValueAtTime(vol, t + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.001, fin); g.connect(audio.out);
  const filtros = puertas.map(([f, v]) => { const b = ac.createBiquadFilter(), w = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 5; w.gain.value = v; b.connect(w).connect(g); return b; });
  for (const d of [1, 1.013]) { const o = ac.createOscillator(); o.type = 'sawtooth'; notas.forEach((n, i) => (i ? o.frequency.linearRampToValueAtTime(n * d, t + dur * i / (notas.length - 1)) : o.frequency.setValueAtTime(n * d, t))); filtros.forEach(f => o.connect(f)); if (ronco) { const l = ac.createOscillator(), k = ac.createGain(); l.type = 'square'; l.frequency.value = ronco; k.gain.value = 14; l.connect(k).connect(o.frequency); l.start(t); l.stop(fin); } o.start(t); o.stop(fin); }
}
const GRUNIDOS = {
  sword() { garganta([128, 142, 92], 0.24, [[520, 1.6], [1050, 0.9], [2400, 0.3]], 0.5); hiss(0.08, 'bandpass', 1300, 700, 0.12, 1.5); }, // short, from the chest: an order without the words
  archer() { garganta([205, 240], 0.09, [[640, 1.5], [1500, 1], [2700, 0.4]], 0.42); garganta([228, 170], 0.14, [[600, 1.5], [1700, 1], [2800, 0.4]], 0.5, 0, 0.13); hiss(0.12, 'highpass', 2600, 1800, 0.12, 0.8, 0.02); }, // two, quick, out of breath
  heavy() { garganta([74, 88, 52], 0.5, [[330, 2], [720, 1.1], [1900, 0.25]], 0.62, 27); tone(60, 0.4, 'sine', 0.4, 38); }, // long, and it rattles
  mage() { garganta([150, 176, 168], 0.42, [[290, 2.2], [1000, 0.35], [2250, 0.5]], 0.42); tone(1320, 0.7, 'sine', 0.05, 1310, 0.1); }, // with the mouth shut, as if he knew
};
sfx.grunido = cls => (GRUNIDOS[cls] || GRUNIDOS.sword)(); // the select screen calls it
sfx.bramido = () => { garganta([96, 150, 158, 84], 1.05, [[430, 2], [900, 1.5], [2300, 0.6]], 0.46, 31); garganta([64, 76, 50], 0.9, [[300, 2]], 0.35); hiss(0.8, 'bandpass', 800, 1500, 0.22, 0.8, 0.1); };

// ---- Voices of the weapons ----------------------------------------------------------------------------
Object.assign(sfx, {
  swing(fin) { hiss(fin ? 0.2 : 0.12, 'bandpass', fin ? 2100 : 2700, fin ? 420 : 700, fin ? 0.5 : 0.36, 1.2); if (fin) tone(210, 0.18, 'sawtooth', 0.08, 90); },
  culata(fin) { hiss(fin ? 0.13 : 0.08, 'bandpass', 3000, 900, 0.32, 1.4); if (fin) tone(240, 0.12, 'triangle', 0.2, 90); },
  tolete(fin) { hiss(fin ? 0.3 : 0.2, 'bandpass', 1100, 190, 0.6, 0.9); tone(105, fin ? 0.3 : 0.2, 'sine', 0.3, 48); },
  incensario(fin) { hiss(fin ? 0.26 : 0.17, 'bandpass', 1700, 520, 0.36, 1.6); [2093, 2637, 3136].forEach((f, i) => tone(f, 0.05, 'triangle', 0.05, f * 0.97, i * 0.035)); },
  golpe(n, peso) { // a blow with a body in it: the crack, the meat, and under a heavy one the floor
    if (!every('golpe', 2)) return; const k = 0.88 + vr() * 0.26, g = Math.min(1, 0.5 + 0.12 * peso + 0.03 * n);
    hiss(0.03, 'highpass', 2600 * k, 5200, 0.34 * g); hiss(0.09 + 0.02 * peso, 'lowpass', 2300 * k, 210, 0.95 * g); tone(170 * k, 0.1 + 0.03 * peso, 'sine', 0.8 * g, 46); if (peso > 1.8) { tone(76, 0.28, 'sine', 0.95 * g, 27); hiss(0.2, 'lowpass', 700, 70, 0.6 * g); }
  },
  perdigon() { hiss(0.24, 'lowpass', 4600, 210, 0.8); tone(115, 0.2, 'sine', 0.7, 38); hiss(0.05, 'highpass', 3000, 5000, 0.3); },
  virote() { tone(780 + vr() * 90, 0.07, 'triangle', 0.24, 190); hiss(0.07, 'highpass', 2800, 1200, 0.22); },
  tesis() { tone(520, 0.2, 'sawtooth', 0.16, 120); hiss(0.3, 'bandpass', 1200, 5200, 0.4, 2); tone(90, 0.2, 'sine', 0.6, 40); },
  abanico() { for (let i = 0; i < 4; i++) tone(700 + i * 60, 0.07, 'triangle', 0.16, 200, i * 0.018); hiss(0.22, 'highpass', 900, 4200, 0.3); },
  gomas() { for (let i = 0; i < 5; i++) { tone(120 - i * 6, 0.1, 'sine', 0.42, 58, i * 0.055); hiss(0.05, 'lowpass', 700, 200, 0.4, 1, i * 0.055); } },
  goma() { if (every('goma', 5)) { tone(150 + vr() * 40, 0.12, 'sine', 0.28, 70); hiss(0.05, 'lowpass', 900, 260, 0.2); } },
  bocina() { for (const w of [0, 0.32]) for (const f of [311, 392, 466]) tone(f, w ? 0.5 : 0.22, 'sawtooth', 0.12, f * 0.99, w); },
  guagua() { hiss(0.75, 'lowpass', 300, 1100, 0.8, 1.2); tone(58, 0.75, 'sawtooth', 0.45, 92); for (const f of [349, 440]) tone(f * 1.05, 0.4, 'sawtooth', 0.07, f * 0.86, 0.1); },
  paro() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.24, 'sawtooth', 0.11, f, i * 0.07)); hiss(0.5, 'bandpass', 700, 2200, 0.3, 1); },
  recarga() { tone(1150, 0.03, 'square', 0.12, 700); tone(640, 0.05, 'square', 0.1, 400, 0.09); hiss(0.05, 'highpass', 3000, 2000, 0.2, 1, 0.09); },
  lista() { tone(620, 0.03, 'square', 0.1); tone(930, 0.04, 'square', 0.1, 0, 0.05); },
  cumlaude(n) { const k = 1 + n * 0.06; [784, 1047, 1319, 1568].forEach((f, i) => tone(f * k, 0.18, 'triangle', 0.2, f * k, i * 0.045)); hiss(0.05, 'highpass', 3000, 6000, 0.3); },
  repite() { tone(150, 0.26, 'square', 0.2, 96); tone(141, 0.26, 'square', 0.16, 88); hiss(0.06, 'highpass', 2200, 1200, 0.3); },
  lanzador() { tone(210, 0.14, 'sine', 0.8, 58); hiss(0.08, 'lowpass', 1100, 300, 0.6); },
  revienta() { hiss(0.55, 'bandpass', 2000, 500, 0.6, 0.6); tone(92, 0.24, 'sine', 0.7, 34); },
  gas() { hiss(1.25, 'bandpass', 3000, 1700, 0.42, 0.5); hiss(1.25, 'highpass', 5000, 4000, 0.12); },
  tope() { tone(95, 0.42, 'sawtooth', 0.22, 60); hiss(0.4, 'bandpass', 500, 1500, 0.4, 0.8); },
  salto() { hiss(0.35, 'highpass', 500, 3200, 0.26); tone(130, 0.4, 'sine', 0.35, 420); },
  ovacion() { hiss(1.3, 'bandpass', 650, 1500, 0.6, 0.7); hiss(1.2, 'bandpass', 1500, 950, 0.35, 1.3, 0.05); [0, 0.14, 0.28].forEach(w => tone(1180, 0.5, 'triangle', 0.2, 1170, w)); tone(70, 0.4, 'sine', 0.9, 30); },
  bengala() { hiss(0.3, 'bandpass', 800, 3400, 0.3, 2); tone(500, 0.2, 'triangle', 0.13, 950); },
  cadena() { tone(1240, 0.2, 'sawtooth', 0.12, 260); hiss(0.24, 'bandpass', 3600, 900, 0.45, 3); },
  sal() { hiss(0.5, 'highpass', 3600, 7000, 0.34); [330, 495, 660].forEach((f, i) => tone(f, 0.5, 'sine', 0.13, f * 1.01, i * 0.03)); tone(88, 0.25, 'sine', 0.6, 40); },
  altar() { [523, 659, 988].forEach((f, i) => tone(f, 0.3, 'sine', 0.17, f, i * 0.08)); },
  bendicion() { if (every('bendicion', 8)) tone(1175, 0.07, 'sine', 0.09, 1568); },
  noches(t) { tone(55, t, 'sawtooth', 0.17, 116); tone(82, t, 'sawtooth', 0.1, 172); hiss(t, 'bandpass', 260, 1900, 0.4, 2); },
  astral() { tone(280, 0.24, 'sine', 0.28, 1250); hiss(0.26, 'highpass', 1000, 5200, 0.3); },
  cerveza() { hiss(0.18, 'highpass', 6000, 3200, 0.4); tone(1700, 0.04, 'triangle', 0.16, 900); [250, 215, 262].forEach((f, i) => tone(f, 0.09, 'sine', 0.3, f * 0.72, 0.2 + i * 0.12)); },
  hipo() { tone(270, 0.07, 'square', 0.12, 540); },
});
