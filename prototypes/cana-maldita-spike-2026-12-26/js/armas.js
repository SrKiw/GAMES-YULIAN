// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Dan ganas de bajar otra vez después de morir?
// Date: 2026-12-27
// The twelve weapons of the story mode: each one changes a gesture, not a percentage. modo-historia.md, section 6. The bench that sells them is in lobby.js.
'use strict';

// largo, ritmo, dano: times the class's own reach, period and blow. golpe(f, fin): true when it did the blow itself. tiro: instead of the class's shot.
// pose: the gesture of the third blow. ve: what changes in his hands, limb by limb, from the pieces he already had.
const NUEVOS = (fn, o) => { const n = tiros.length; fn(); for (const s of tiros.slice(n)) Object.assign(s, o); };
const golpeDe = () => fuerza(N('melee_damage'), 'melee') * deArma('dano');
const adelante = d => [me.x + Math.sin(me.yaw) * d, me.z + Math.cos(me.yaw) * d];
const X_90 = [90, 0, 0];
const VARIANTES = {
  sable: { cls: 'sword', nombre: 'Sable de desfile', dice: 'El tercer golpe es una estocada larga', precio: 20, pose: 'Q',
    golpe(f, fin) { // the third goes through the file instead of round
      if (!fin) return false; const L = alcanceMelee() * tune.arma_estocada, u = Math.sin(me.yaw), v = Math.cos(me.yaw), b = {}; let n = 0, sum = 0, last = null;
      for (const g of foes) if (alive(g) && tocaTramo(me.x, me.z, u, v, L, g.x, g.z, g.hr + 0.55) >= 0) { n++; last = g; sum += strike(g, golpeDe() * tune.fin_damage, u * 15, v * 15, { tipo: 'melee', peso: 2.4 }); }
      fogonazo(me.x, me.z, me.yaw, L, 0.13, CLARO.gold, 0.16, 1.4, 1.2); me.kx += u * 9; me.kz += v * 9; for (let d = 1; d < L; d += 1.4) cutCane(me.x + u * d, me.z + v * d, 0.9); empujon(u, v, 0.18);
      if (n) { state.hp = Math.min(maxVida(), state.hp + (tune.aa_heal + SUM('robo')) * n); pop(last.x, 2.4, last.z, sum, GOLD, 26); sfx.golpe(n, 2.4); pausa(b, n, 2.4); horde.did.cut = true; } return true;
    }, ve: { arD: p => [...p.slice(0, -1), llano('n4', mueve(placa([[0.6, -0.035], [0.6, 0.04], [1.6, 0.05], [2.25, -0.05], [1.6, -0.035]], 0.04), [0, 0, 0], Y90), 14), llano('o3', mueve(tubo(8, [[0.56, 0.13], [0.62, 0.13]]), [0, 0, 0], X_90), 13)] } },
  canones: { cls: 'sword', nombre: 'Los dos a la vez', dice: 'Tiro doble. Se recarga a machetazos', precio: 35,
    tiro(yaw) { TIROS.sword(yaw - 0.13); TIROS.sword(yaw + 0.13); me.canones = 0; shake(0.3); }, puede: () => me.canones > 0,
    pega(d) { if (d.tipo !== 'melee' || me.canones > 0 || ++me.carga < tune.arma_canones) return; me.carga = 0; me.canones = 1; sfx.lista(); pop(me.x, 3.9, me.z, '¡Cargada!', '#ffe9a0', 24); },
    ve: { arI: p => [...p, ...[-0.05, 0.05].map(x => negro(mueve(tubo(8, [[0.3, 0.05], [1.25, 0.055]]), [x, 0.03, 0], X_90))), llano('o3', mueve(tubo(8, [[1.1, 0.12, 0.075], [1.17, 0.12, 0.075]]), [0, 0.03, 0], X_90), 13)] } },
  caja: { cls: 'sword', nombre: 'Caja de Mandatarias', dice: 'Bebes y lanzas la botella: charco que frena', precio: 50,
    tecla({ code }) { if (code !== 'KeyF') return; const a = reach(aim(), 8), yaw = Math.atan2(a.dx, a.dz);
      alRato(0.25, () => { const d = Math.max(1.5, Math.hypot(a.x - me.x, a.z - me.z)); tirar('botella', yaw, { v: 17, r: 0.25, queda: d, dano: fuerza(tune.arma_botella), empuje: 4, peso: 1.2, perfora: 0, tipoGolpe: 'efecto', alFin(s) { campo('hielo', s.x, s.z, tune.arma_charco * MUL('area'), tune.arma_charco_t); burst(s.x, 0.4, s.z, 22, 5, TINT.cold, 0.09, 4, 0.5); sfx.sal(); } }); }); },
    ve: { tor: p => [...p, llano('m2', caja(0.5, 0.36, 0.3, [0, 0.5, -0.46]), 4), ...[-0.15, 0, 0.15].map(x => llano('i2', mueve(tubo(6, [[0, 0.055], [0.16, 0.055], [0.26, 0.022], [0.36, 0.022]]), [x, 0.62, -0.46]), 12))] } },

  doble: { cls: 'archer', nombre: 'Ballesta de doble cargador', dice: 'El doble de virotes, y dos marcas al recargar', precio: 20, ve: { arD: p => [...p, llano('k2', caja(0.15, 0.34, 0.24, [0, 0.27, 0.1]), 13), llano('v3', caja(0.16, 0.05, 0.25, [0, 0.4, 0.1]), 14)] } },
  goma: { cls: 'archer', nombre: 'Virote de goma', dice: 'Rebota en cercas, palmas y gomas', precio: 35, tiro(yaw) { NUEVOS(() => TIROS.archer(yaw), { rebota: Math.round(tune.arma_rebotes) }); },
    ve: { arD: p => [...p, llano('v3', mueve(tubo(8, [[0.5, 0.02], [0.56, 0.1], [0.68, 0.1], [0.74, 0.02]]), [0, 0.12, 0], X_90), 14)] } },
  asta: { cls: 'archer', nombre: 'Asta de pancarta', dice: 'Golpe largo. El tercero recarga la ballesta', precio: 50, largo: 1.6, ritmo: 1.3, dano: 1.25,
    pega(d) { if (d.tipo !== 'melee' || me.anim.name !== 'm3' || state.t - me.astaT < 0.5) return; me.astaT = state.t; me.recarga = null; me.balas = me.cargador; me.rapido = true; me.veloz = Math.min(3, me.veloz + 1); me.velozT = tune.ar_light_time; sfx.cumlaude(me.veloz); pop(me.x, 3.9, me.z, '¡Cum laude!', '#a8ff9a', 28); },
    ve: { arD: p => [...p, llano('m2', mueve(tubo(6, [[-0.9, 0.035], [1.7, 0.035]]), [0, -0.1, 0], X_90), 13), llano('n4', caja(0.03, 0.5, 0.72, [0, 0.12, 1.28], undefined, 0.04), 14), negro(caja(0.045, 0.06, 0.5, [0, 0.2, 1.28])), negro(caja(0.045, 0.06, 0.4, [0, 0.04, 1.24]))] } },

  silla: { cls: 'heavy', nombre: 'Silla plegable', dice: 'Rápida y corta. Si la lanzas, ve a buscarla', precio: 20, largo: 0.85, ritmo: 0.55, dano: 0.65, puede: () => !me.silla,
    tiro(yaw) { me.silla = { vuela: true }; vestir('heavy', 'manos'); sfx.tolete(true);
      tirar('silla', yaw, { v: 20, r: 0.55, queda: alcanceTiro() * 1.2, dano: fuerza(N('shot_damage'), 'tiro'), empuje: 15, peso: 2.6, perfora: 4, alFin(s) { const [X, Z] = bordes(); me.silla = { x: clamp(s.x, 1 - X, X - 1), z: clamp(s.z, 1 - Z, Z - 1), t: 0 }; sfx.golpe(1, 2); } }); },
    paso(dt) { const s = me.silla; if (!s) return; if (s.vuela ? tiros.some(q => q.tipo === 'silla') : (s.t += dt) < tune.arma_silla_t && Math.hypot(s.x - me.x, s.z - me.z) > 1.5) return; // the crowd hands it back if he forgets it
      me.silla = null; vestir('heavy', 'silla'); sfx.lista(); if (!s.vuela) pop(me.x, 4, me.z, s.t < tune.arma_silla_t ? '¡La silla!' : 'El público la devuelve', '#e6c8ff', 22); },
    ve: { arD: p => [...p.slice(3), ...[-0.2, 0.2].flatMap(x => [llano('g3', mueve(tubo(6, [[-0.15, 0.032], [1.25, 0.032]]), [x, 0, 0], X_90), 13), llano('g2', mueve(tubo(6, [[0.1, 0.028], [1.05, 0.028]]), [x * 0.8, 0.09, 0], X_90), 12)]), llano('u2', caja(0.44, 0.06, 0.36, [0, 0.03, 1.05], undefined, 0.08), 14), llano('u3', caja(0.4, 0.05, 0.42, [0, 0.11, 0.5], undefined, 0.08), 14)] } },
  escudo: { cls: 'heavy', nombre: 'Escudo antimotines', dice: 'Parado, tapa lo que viene de frente', precio: 35, dano: 0.85, paso(dt) { me.quieto = me.mv || me.dash > 0 || me.caldera > 0 ? 0 : me.quieto + dt; me.tapaT = Math.max(0, me.tapaT - dt); },
    ve: { anI: p => [...p, llano('g3', caja(0.86, 1.5, 0.07, [0, -0.35, 0.26], undefined, 0.12), 14), negro(caja(0.62, 0.2, 0.09, [0, -0.32, 0.27], undefined, 0.1)), llano('a4', caja(0.6, 0.24, 0.085, [0, 0.12, 0.27], undefined, 0.1), 13)] } },
  manos: { cls: 'heavy', nombre: 'Manos limpias', dice: 'El tercer golpe tira a uno contra el resto', precio: 50, largo: 0.9, ritmo: 0.8, dano: 0.85,
    golpe(f, fin) { // he picks one up and there he goes
      if (!fin || !f || f.m > 9 || f.mando) return false; let q = null, bd = 10; for (const g of foes) if (g !== f && alive(g) && !g.hid) { const d = Math.hypot(g.x - f.x, g.z - f.z); if (d < bd && d > 1) { bd = d; q = g; } }
      const a = q ? Math.atan2(q.x - f.x, q.z - f.z) : me.yaw; me.yaw = a; sfx.tolete(true); shake(0.25); me.vuelo = { f, dx: Math.sin(a), dz: Math.cos(a), t: tune.arma_lanza_t, hit: new Set([f.id]), pop: null }; f.vy = 3; strike(f, golpeDe() * tune.fin_damage, 0, 0, { tipo: 'melee', peso: 3, aturde: 1 }); return true;
    },
    paso(dt) { const o = me.vuelo; if (!o) return; const { f } = o, l = tune.arma_lanza_v * dt, [X, Z] = bordes(); let n = 0; f.x = clamp(f.x + o.dx * l, -X, X); f.z = clamp(f.z + o.dz * l, -Z, Z); if (solid(f, f.r)) o.t = 0;
      for (const g of foes) if (alive(g) && !o.hit.has(g.id) && Math.hypot(g.x - f.x, g.z - f.z) < g.hr + f.hr + 0.3) { o.hit.add(g.id); n++; o.pop = feed(o.pop, g.x, g.z, strike(g, golpeDe() * tune.fin_damage, o.dx * 14, o.dz * 14, { tipo: 'melee', peso: 2.6 }), '#e6c8ff', 28); }
      if (n) { sfx.golpe(n, 3); pausa(o, n, 2.5); shake(0.2); } if ((o.t -= dt) <= 0) me.vuelo = null; },
    ve: { arD: p => p.slice(3) } },

  catedral: { cls: 'mage', nombre: 'Incensario de catedral', dice: 'Largo y lento. Deja humo que frena', precio: 20, largo: 1.65, ritmo: 1.55, dano: 1.5,
    golpe() { const [x, z] = adelante(alcanceMelee() * 0.7); campo('humo', x, z, tune.arma_humo * MUL('area'), tune.arma_humo_t); return false; }, ve: { arD: p => escala(p, [1.5, 1.5, 1.6]) } },
  senal: { cls: 'mage', nombre: 'Bengala de señales', dice: 'Se clava y marca: el altar va a por él', precio: 35, tiro(yaw, presa) { NUEVOS(() => TIROS.mage(yaw, presa), { salpica: 0, marca: true }); },
    pega({ f, dmg, tipo }) { if ((tipo === 'E' || tipo === 'Q') && f.marca > state.t) strike(f, dmg * tune.arma_marca, 0, 0, { tipo: 'efecto', quiet: true }); },
    ve: { arI: p => [...p, llano('r3', mueve(tubo(8, [[0.4, 0.085], [0.72, 0.085], [0.76, 0.05]]), [0, 0.03, 0], X_90), 14)] } },
  cuenco: { cls: 'mage', nombre: 'Cuenco', dice: 'Tres golpes, tres notas: suenan y atraen', precio: 50, dano: 0.9,
    golpe(f, fin) { const [x, z] = f ? [f.x, f.z] : adelante(1.8); campo('nota', x, z, 0.7, tune.arma_nota_t); sfx.altar(); if (fin) alRato(0.12, tocarNotas); return false; },
    ve: { arD: () => [llano('o3', mueve(tubo(12, [[-0.02, 0.1], [0.03, 0.2], [0.12, 0.27], [0.24, 0.29]]), [0, 0, 0.3], [20, 0, 0]), 13), negro(mueve(tubo(12, [[0.235, 0.25], [0.245, 0.25]]), [0, 0, 0.3], [20, 0, 0])), ...empunha('b2', 0.03, { k: 0.9 })] } },
};
const deArma = k => (me.arma && VARIANTES[me.arma][k]) || 1;
const armasDe = cls => Object.keys(VARIANTES).filter(k => VARIANTES[k].cls === cls);
/** What each one carries: ?arma= for trying, the bench's choice in the story, his own in the endless mode. */
function armaDe(cls) { const p = params.get('arma'), a = VARIANTES[p] ? p : typeof modo !== 'undefined' && modo === 'historia' ? guardado.puestas[cls] : ''; return VARIANTES[a] && VARIANTES[a].cls === cls ? a : ''; }
function bordes() { const s = typeof viaje !== 'undefined' && viaje && viaje.sala; return s ? [s.ancho / 2 - 0.4, s.alto / 2 - 0.4] : [tope(), tope()]; }
/** Called by reset(), once the cards have emptied their hooks. */
function armarse() {
  Object.assign(me, { arma: armaDe(me.cls), canones: 1, carga: 0, silla: null, quieto: 0, tapaT: 0, vuelo: null, astaT: -9 }); for (const c in CLASES) vestir(c, armaDe(c)); const V = VARIANTES[me.arma]; if (!V) return;
  if (V.pega) GANCHOS.golpe.push(V.pega); if (V.tecla) GANCHOS.habilidad.push(V.tecla); if (V.paso) GANCHOS.paso.push(V.paso); if (me.arma === 'doble') me.balas = me.cargador = tune.ar_mag * 2;
}
function tapa(x, z) { // the shield: standing still, and only what comes from the front
  if (me.arma !== 'escudo' || me.quieto < 0.12 || me.tapaT > 0 || Math.abs(angDiff(me.yaw, Math.atan2(x - me.x, z - me.z))) > rad(tune.arma_tapa)) return false;
  me.tapaT = tune.arma_tapa_cd; aplaudir(tune.arma_tapa_ovacion); const [a, b] = adelante(1.1); burst(a, 1.6, b, 12, 5, TINT.gold, 0.09, 4, 0.4); sfx.golpe(1, 2); pop(me.x, 3.9, me.z, '¡Tapó!', '#e6c8ff', 22); return true;
}
function rebotar(s, nx, nz) { // off a post, a palm, a tyre: it comes back able to hit the same ones
  const k = 2 * (s.dx * nx + s.dz * nz); s.dx -= k * nx; s.dz -= k * nz; s.rebota--; s.boto = s.edad; s.hit.clear(); s.queda = Math.max(s.queda, 8); sfx.goma(); burst(s.x, s.y, s.z, 5, 3, TINT.green, 0.08, 3, 0.35);
}
function botes(s) { // after it has moved: the edge of the field and the wall of tyres
  if (!(s.rebota > 0) || s.edad - (s.boto || 0) < 0.06) return; const [X, Z] = bordes();
  if (Math.abs(s.x) > X && s.x * s.dx > 0) { s.x = Math.sign(s.x) * X; return rebotar(s, 1, 0); } if (Math.abs(s.z) > Z && s.z * s.dz > 0) { s.z = Math.sign(s.z) * Z; return rebotar(s, 0, 1); }
  const q = campos.find(q => q.tipo === 'gomas' && q.vida > 0 && enMuro(q, s.x, s.z, s.r)); if (q && s.edad > 0.12) rebotar(s, Math.sin(q.yaw), Math.cos(q.yaw));
}
function tocarNotas() { // all of them at once, and everybody comes closer to hear
  for (const q of campos) { if (q.tipo !== 'nota' || q.t <= 0) continue; q.t = 0; estallar({ x: q.x, z: q.z, r: tune.arma_nota * MUL('area'), dur: 0.16, dano: golpeDe() * tune.arma_nota_dano, empuje: 0, peso: 1.4, tipo: 'melee', tinte: CLARO.blue });
    for (const f of foes) { if (!alive(f) || f.mando) continue; const dx = q.x - f.x, dz = q.z - f.z, d = Math.hypot(dx, dz); if (d > tune.arma_nota * 1.9 || d < 0.4) continue; const k = tune.arma_atrae / Math.sqrt(f.m) / d; f.kx += dx * k; f.kz += dz * k; } }
  sfx.sal(); shake(0.2);
}
Object.assign(EN_SUELO, {
  hielo(q) { const d = enCirculo(q); for (const f of foes) if (alive(f) && d(f)) amarrar(f, tune.arma_frena, 0.2); if (vr() < 0.4) { const a = vr() * TAU, r = q.r * Math.sqrt(vr()); spark(q.x + Math.cos(a) * r, 0.1, q.z + Math.sin(a) * r, 0, 1, 0, 0.5, 0.08, TINT.cold, -1); } },
  humo(q) { const d = enCirculo(q); for (const f of foes) if (alive(f) && d(f)) amarrar(f, tune.arma_frena, 0.2); if (vr() < 0.35) { const a = vr() * TAU, r = q.r * Math.sqrt(vr()); nube(q.x + Math.cos(a) * r, 0.4, q.z + Math.sin(a) * r, 0, 0.9, 0, 0.7, 0.25 + vr() * 0.25, TINT.cold); } },
  nota() {},
});

// ---- What is drawn ------------------------------------------------------------------------------------------------
const aroEn = (T, x, z, r, w, c, y = 0.1) => { for (const capa of [0, 1]) T.banda(x, y + capa * 0.02, z, 0, TAU, () => r + (capa ? 0 : BORDE), () => Math.max(0, r - w - (capa ? 0 : BORDE)), capa ? c : NEGRO); };
const PINTA_SUELO = {
  hielo(T, q, k) { aroEn(T, q.x, q.z, q.r * k, 0.16, TINT.cold); aroEn(T, q.x, q.z, q.r * 0.6 * k, 0.08, CLARO.white); }, humo(T, q, k) { aroEn(T, q.x, q.z, q.r * k, 0.08, CLARO.blue); },
  nota(T, q, k, t) { const p = (t * 1.4 + q.id * 0.3) % 1; aroEn(T, q.x, q.z, 0.35, 0.35, CLARO.gold); aroEn(T, q.x, q.z, 0.4 + p * 0.9, 0.12 * (1 - p), CLARO.blue); },
};
const sillaTinta = (T, x, y, z, g, capa) => { const u = Math.cos(g) * 0.55, v = Math.sin(g) * 0.55, b = capa ? 0 : BORDE * 2; T.cinta(x - u, y, z - v, x + u, y, z + v, 0.5 + b, 0.5 + b, capa ? TINT.violet : NEGRO); T.cinta(x + v * 0.8, y + 0.02, z - u * 0.8, x - v * 0.8, y + 0.02, z + u * 0.8, 0.12 + b, 0.12 + b, capa ? CLARO.white : NEGRO); };
VUELO.silla = (T, s, x, y, z, capa) => sillaTinta(T, x, y, z, s.edad * 16, capa);
VUELO.botella = (T, s, x, y, z, capa) => { const g = s.edad * 18, u = Math.cos(g) * 0.3, v = Math.sin(g) * 0.3, b = capa ? 0 : BORDE * 2; T.cinta(x - CR.x * u - CU.x * v, y - CU.y * v, z - CR.z * u - CU.z * v, x + CR.x * u + CU.x * v, y + CU.y * v, z + CR.z * u + CU.z * v, 0.26 + b, 0.1 + b, capa ? CLARO.green : NEGRO); };
function pintarArmas(T, t) {
  const s = me.silla; if (s && !s.vuela) { for (const capa of [0, 1]) sillaTinta(T, s.x, 0.2 + capa * 0.02, s.z, 0.6, capa); aroEn(T, s.x, s.z, 1.1 + Math.sin(t * 6) * 0.12, 0.1, CLARO.violet); }
  if (me.arma === 'senal') for (const f of foes) if (!f.dead && f.marca > state.t) for (const capa of [0, 1]) T.mancha(f.x, KIND[f.k].alto * f.esc + 0.5, f.z, 10, t * 6, i => (i % 2 ? 0.12 : 0.3) + (capa ? 0 : BORDE), capa ? TINT.red : NEGRO);
}
const ropero = {}; // the same body with something else in its hands: only that limb's mesh is swapped
function vestir(cls, arma) {
  const h = herds[cls], P = RIG[cls].piezas; if (!h) return; const ve = VARIANTES[arma] ? VARIANTES[arma].ve : {};
  for (const k of ['arD', 'arI', 'anI', 'tor']) { const i = HUESOS.indexOf(k), m = h.limbs[i]; if (!m) continue; m.userData.suya ||= m.geometry; let g = m.userData.suya;
    if (ve[k]) g = ropero[arma + k] ||= (() => { const n = recorta(ve[k](P[k] || izq(P[k.slice(0, -1) + 'D'])).map(p => ({ ...p, n: p.n || LINEA[i] }))); n.setAttribute('cuerpo', h.cuerpo); n.setAttribute('raiz', h.raiz); return n; })();
    if (m.geometry !== g) { m.geometry = g; m.onBeforeShadow = () => g.setDrawRange(0, g.userData.sombra); m.onAfterShadow = () => g.setDrawRange(0, Infinity); } }
}
