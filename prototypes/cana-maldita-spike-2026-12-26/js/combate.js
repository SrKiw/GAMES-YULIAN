// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The fight: the hero, the horde, every blow and what it does.
'use strict';

// ---- Simulation -----------------------------------------------------------------------------
let scene, state, me, foes, shots, zones, blades, horde, nextId = 0, run = 0;
const KIND = { z: { r: 0.42, m: 1, size: 1.02 }, c: { r: 0.46, m: 2, size: 1.12 }, b: { r: 1.1, m: 16, size: 1.12 } };
const CLASES = { sword: 'sw', archer: 'ar', heavy: 'he', mage: 'ma' }; // each class and its prefix in config.js
let elegida = params.get('clase') || 'sword'; // the class picked on the select screen
const N = k => tune[CLASES[me.cls] + '_' + k];  // a number of this class: N('hp'), N('melee_range')
const maxVida = () => Math.round(N('hp') * me.mods.vida);
const anim = (name, dur) => { me.anim = { name, t: 0, dur }; }; // what the body is doing: see CONTRATO.md

function reset() {
  seed = (Number(params.get('seed')) || CONFIG.seed) + run * 7919; vr = gen(seed ^ 0x5bd1e995);
  // state: what a check reads. state.gained: what this run gained, the line the ending shows.
  state = { t: 0, score: 0, kills: 0, hp: 100, streak: 0, best: 0, alive: 0, x: 0, z: 2.5, casts: 0, cuts: 0, won: false, gained: '' };
  me = { cls: elegida, anim: { name: 'idle', t: 0, dur: 1 }, x: 0, z: 2.5, px: 0, pz: 2.5, kx: 0, kz: 0, yaw: 0.8, order: null, aa: 0, wind: 0, swing: 0, flip: 1, lock: 0, shot: 0, dash: 0, ddx: 0, ddz: 0, grace: 0, hurt: 0, drink: 0, walk: 0, mv: 0, slow: 0, buf: null, aim: false, hover: 0, down: 0,
    cd: { KeyQ: 0, KeyW: 0, KeyE: 0, KeyR: 0, KeyD: 0, KeyF: 0 } };
  empezarMejoras(); state.hp = maxVida();
  foes = []; shots = []; zones = []; blades = []; markers.length = 0; pops.length = 0; banner = null;
  horde = { owed: 0, front: rng() * TAU, frontT: 10, surge: tune.surge_every, pack: 0, packA: 0, cig: tune.cig_first, baca: tune.baca_first, stop: 0, streakT: 0, said: 0, seen: {}, end: 0, dying: 0, hint: 0, hintT: 0, did: {}, ghost: 0 };
  for (const s of sparks) s.t = 0; for (const p of prints) p.t = 0; for (const a of arcs) { a.t = 0; a.m.visible = false; }
  for (let i = 0; i < STAINS; i++) stainMesh.setMatrixAt(i, DUMMY_ZERO); stainMesh.instanceMatrix.needsUpdate = true;
  Object.assign(fxs, { shake: 0, flash: 0, pain: 0 });
  growCane(); placeCamera(me.x, me.z, tune.view_height);
}
function foe(k, x, z, o = {}) {
  const K = KIND[k], hp = { z: tune.zombie_hp, c: tune.cig_hp, b: tune.baca_hp }[k];
  const f = { id: ++nextId, k, x, z, px: x, pz: z, kx: 0, kz: 0, y: 0, vy: 0, yaw: Math.atan2(me.x - x, me.z - z), hp, max: hp, r: K.r, m: K.m, st: 'walk', t: 0, cd: 1.6, rise: 1, dead: 0, flash: 0, hid: false,
    walk: rng() * TAU, sp: 0.86 + rng() * 0.3, a: rng() * TAU, side: rng() < 0.5 ? -1 : 1, shade: 1.45 + rng() * 0.6, hq: 0, dx: 0, dz: 1, step: 0, hits: 0, ...o };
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

// Damage. One place for every blow, so the numbers, the blood and the payback agree.
function strike(f, dmg, kx = 0, kz = 0, quiet = false) {
  if (!alive(f)) return 0;
  if (f.hid) { // found by her footprints
    dmg *= 2; f.hid = false; f.st = 'rest'; f.t = 1.4; pop(f.x, 2.6, f.z, '¡La pillaste!', GOLD, 24); horde.did.found = true;
  }
  if (f.st === 'stun') dmg *= 2;
  f.hp -= dmg; f.flash = 0.09; const w = 1 / Math.sqrt(f.m) * (f.m > 9 ? 0.25 : 1); f.kx += kx * w; f.kz += kz * w;
  if (!quiet || vr() < 0.3) burst(f.x, 1, f.z, quiet ? 1 : 4, 3, TINT.blood, 0.11, 4);
  gancho('golpe', { f, dmg, kx, kz });
  if (f.hp <= 0) kill(f, kx, kz);
  return dmg;
}
const LINES = [[10, 'Diez menos en la nómina', 'El capataz ni se enteró.'], [25, 'Bienaventurados los que descansan', 'porque a estos no los dejaron.'], [50, 'Medio batey en paz', 'La campana insiste. Tú también.'],
  [100, 'Cien almas devueltas', 'El ingenio las descontará de tu paga.'], [200, 'Ni el diablo pidió tantas', 'Pregunta si buscas empleo fijo.'], [350, 'La tierra ya no cabe en la tierra', 'Evangelio de la Caña, última hoja.']];
function kill(f, kx = 0, kz = 0) {
  f.dead = 0.001; f.st = 'dead'; f.hid = false; const v = Math.hypot(kx, kz);
  f.vy = 2.6 + Math.min(5, v * 0.28) + vr() * 1.5; f.kx = kx * 0.62 / Math.sqrt(f.m); f.kz = kz * 0.62 / Math.sqrt(f.m); f.spin = (vr() - 0.5) * 9;
  state.kills++; state.streak++; state.best = Math.max(state.best, state.streak); horde.streakT = 2.6; state.score += { z: 10, c: 100, b: 300 }[f.k];
  for (const c of ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyD']) me.cd[c] = Math.max(0, me.cd[c] - tune.kill_refund * (f.k === 'z' ? 1 : f.k === 'c' ? 8 : 20));
  gancho('muerte', { f, kx, kz }); stain(f.x, f.z, f.k === 'b' ? 1.7 : 0.62); burst(f.x, 1.1, f.z, f.k === 'z' ? 7 : 26, 4.5, TINT.blood, 0.13, 5); sfx.die();
  if (f.k !== 'z') { horde.stop = tune.hitstop * 2.4; shake(f.k === 'b' ? 0.9 : 0.5); burst(f.x, 1.2, f.z, 18, 6, TINT.gold, 0.1, 6); if (f.k === 'b') { sfx.slam(); say('EL BACÁ VUELVE AL TRATO', 'Alguien, en una casa grande, acaba de perderlo todo.'); } }
  for (const [n, big, small] of LINES) if (state.streak === n && horde.said < n) { horde.said = n; say(big, small, 2.8); }
}
function hurt(d, x, z, push = 5) {
  if (me.grace > 0 || me.dash > 0 || horde.dying || state.won) return;
  d = Math.max(1, d - me.mods.armadura); state.hp -= d; gancho('herida', { d, x, z }); me.grace = tune.hit_grace; me.hurt = 0.2; fxs.pain = Math.min(1.2, 0.35 + d / 22); shake(0.2 + d / 50); sfx.hurt();
  const dx = me.x - x, dz = me.z - z, l = Math.hypot(dx, dz) || 1; me.kx += dx / l * push; me.kz += dz / l * push; burst(me.x, 1.2, me.z, 6, 3, TINT.blood, 0.1, 4);
  if (state.hp <= 0 && gancho('mortal')) return;
  if (state.hp <= 0) { state.hp = 0; horde.dying = 0.001; me.order = null; sfx.fall(); events.push({ step: tickN, what: 'dead' }); }
}

function detonate(q) {
  q.t = 0; sfx.boom(); shake(1); horde.stop = tune.hitstop * 1.6; blastLight(q.x, q.z, 30); const R = tune.e_radius * 1.4; let sum = 0;
  arc({ x: q.x, z: q.z, y: 0.3, yaw: 0, r: R, deg: 180, inner: 0.76, tint: [2.4, 1.3, 0.3], life: 0.28, grow: 0.5, soft: 0.8 });
  burst(q.x, 0.6, q.z, 60, 11, TINT.gold, 0.16, 8, 0.7, 12); burst(q.x, 0.8, q.z, 20, 4, TINT.smoke, 0.6, 4, 1.2, -2); scorch(q.x, q.z, R * 0.8);
  for (const f of foes) { const dx = f.x - q.x, dz = f.z - q.z, d = Math.hypot(dx, dz) || 0.01; if (alive(f) && d < R + f.r) sum += strike(f, tune.e_blast, dx / d * 15, dz / d * 15); }
  cutCane(q.x, q.z, R); if (sum) pop(q.x, 2.4, q.z, sum, '#ffe9a0', 40); horde.did.combo = true;
}
function slash() {
  const sin = Math.sin(me.yaw), cos = Math.cos(me.yaw), R = N('melee_range'), lim = Math.cos(N('melee_arc') * Math.PI / 180); let n = 0, sum = 0, fx = 0, fz = 0;
  for (const f of foes) { const dx = f.x - me.x, dz = f.z - me.z, d = Math.hypot(dx, dz) || 0.01; if (!alive(f) || d - f.r > R || (d > 0.7 && (dx * sin + dz * cos) / d < lim)) continue;
    sum += strike(f, N('melee_damage') * me.mods.dano * me.mods.melee, dx / d * 5, dz / d * 5); n++; fx += f.x; fz += f.z; }
  me.swing = 0.2; me.flip *= -1; sfx.swing(); state.cuts++; cutCane(me.x, me.z, R, me.yaw, lim);
  arc({ x: me.x, z: me.z, yaw: me.yaw - me.flip * 0.75, r: R + 0.25, deg: 54, inner: 0.74, tint: [1.1, 1.0, 0.8], life: 0.16, spin: me.flip * 10 });
  if (n) { state.hp = Math.min(maxVida(), state.hp + (tune.aa_heal + me.mods.robo) * n); sfx.cut(n); if (n > 3) shake(0.16); pop(fx / n, 1.9, fz / n, sum, BONE, 18 + Math.min(10, n)); horde.did.cut = true; }
}

function orders() { // the mouse and the keys, in League's language
  placeCamera(me.x, me.z, tune.view_height);
  const p = hudToWorld(mouse.x, mouse.y); me.hover = pickFoe();
  const go = o => { me.order = o; me.wind = 0; };
  const mark = (x, z, tint) => { markers.push({ x, z, t: 0.32, tint }); };
  const advance = () => { go({ type: 'amove', x: p.x, z: p.z }); mark(p.x, p.z, TINT.red); me.aim = false; horde.did.amove = true; };
  if (pressed('KeyA')) { if (me.aim) advance(); else me.aim = true; }
  if (pressed('KeyS')) { me.order = null; me.wind = 0; me.aim = false; }
  if (mouse.lhit && me.aim) { if (me.hover) { go({ type: 'attack', id: me.hover }); me.aim = false; } else advance(); }
  if (mouse.rhit) {
    me.aim = false;
    if (mouse.shift) advance();
    else if (me.hover) { me.order = { type: 'attack', id: me.hover }; const f = foes.find(v => v.id === me.hover); mark(f.x, f.z, TINT.red); }
    else { go({ type: 'move', x: p.x, z: p.z }); mark(p.x, p.z, TINT.gold); }
  } else if (mouse.right && me.order && me.order.type === 'move') { me.order.x = p.x; me.order.z = p.z; } // held: he follows the cursor
  for (const code in SKILLS) if (pressed(code)) me.buf = { code, t: 0.2 };
}
function cool(dt) { for (const k of ['aa', 'grace', 'lock', 'swing', 'shot', 'hurt', 'drink']) me[k] = Math.max(0, me[k] - dt); }
function heroStep(dt) {
  const m = me; for (const k in m.cd) m.cd[k] = Math.max(0, m.cd[k] - dt);
  cool(dt);
  m.x += m.kx * dt; m.z += m.kz * dt; const damp = Math.exp(-9 * dt); m.kx *= damp; m.kz *= damp; m.mv = 0;
  if (m.dash > 0) {
    m.dash -= dt; m.x += m.ddx * m.dashV * dt; m.z += m.ddz * m.dashV * dt; m.mv = 1; m.walk += dt * 26; if (m.dash <= 0) m.grace = Math.max(m.grace, 0.12);
    spark(m.x, 0.9 + vr() * 0.8, m.z, 0, 0.6, 0, 0.35, 0.4, TINT.smoke, -1); solid(m, 0.4); return;
  }
  if (m.buf) { const s = SKILLS[m.buf.code]; m.buf.t -= dt;
    if (m.cd[m.buf.code] <= 0 && m.lock <= 0) { m.cd[m.buf.code] = s.cd(); horde.did[m.buf.code] = true; state.casts++; const code = m.buf.code; m.cd[code] *= m.mods.enfria; m.buf = null; s.go(); gancho('habilidad', { code }); if (m.dash > 0) { gancho('dash', {}); return; } }
    else if (m.buf.t <= 0) { m.buf = null; sfx.no(); } }
  if (m.wind > 0) { m.wind -= dt; if (m.wind <= 0) slash(); solid(m, 0.4); return; }
  const o = m.order; let goal = null, prey = null;
  const closest = r => { let b = null, bd = r; for (const f of foes) { if (!alive(f) || f.hid) continue; const d = near(f) - f.r; if (d < bd) { bd = d; b = f; } } return b; };
  if (!o) prey = closest(N('melee_range') * 0.95); // standing still, he still defends himself
  else if (o.type === 'attack') { prey = foes.find(f => f.id === o.id && !f.dead && !f.hid); if (!prey) m.order = { type: 'amove', x: m.x, z: m.z }; }
  else if (o.type === 'amove') { prey = closest(4.4); if (!prey) goal = o; }
  else goal = o;
  if (prey) {
    const want = Math.atan2(prey.x - m.x, prey.z - m.z);
    if (near(prey) - prey.r <= N('melee_range') * 0.9) { m.yaw += angDiff(m.yaw, want) * Math.min(1, 24 * dt); if (m.aa <= 0 && m.lock <= 0) { m.yaw = want; m.wind = tune.melee_windup; m.aa = N('melee_period') / m.mods.cadencia; } }
    else if (o) goal = prey;
  }
  if (goal && m.lock <= 0) {
    const dx = goal.x - m.x, dz = goal.z - m.z, d = Math.hypot(dx, dz);
    if (d < 0.12) { if (m.order && m.order.type !== 'attack' && !mouse.right) m.order = null; }
    else { const v = N('speed') * m.mods.vel * (1 - m.slow), st = Math.min(d, v * dt); m.x += dx / d * st; m.z += dz / d * st; m.yaw += angDiff(m.yaw, Math.atan2(dx, dz)) * Math.min(1, 20 * dt); m.walk += dt * v * 1.75; m.mv = 1; sfx.step(); horde.did.move = true;
      if (tickN % 9 === 0) spark(m.x, 0.1, m.z, -dx / d + (vr() - 0.5), 0.8, -dz / d + (vr() - 0.5), 0.4, 0.17, TINT.dust, 1);
      solid(m, 0.4, dx / d, dz / d); }
  }
  solid(m, 0.4);
}

function magicStep(dt) {
  for (const s of shots) { // Q: the wave cuts everything once
    s.x += s.dx * tune.q_speed * dt; s.z += s.dz * tune.q_speed * dt; s.d += tune.q_speed * dt;
    for (const f of foes) { if (!alive(f) || f.hq === s.id) continue; const dx = f.x - s.x, dz = f.z - s.z, al = dx * s.dx + dz * s.dz, si = dx * s.dz - dz * s.dx;
      if (Math.abs(al) < 0.8 + f.r && Math.abs(si) < tune.q_width + f.r) { f.hq = s.id; s.pop = feed(s.pop, f.x, f.z, strike(f, tune.q_damage, s.dx * 9 + s.dz * Math.sign(si) * 4, s.dz * 9 - s.dx * Math.sign(si) * 4), GOLD, 22); } }
    cutCane(s.x, s.z, tune.q_width * 0.95);
    for (let i = 0; i < 2; i++) { const k = (vr() - 0.5) * 2 * tune.q_width; spark(s.x + s.dz * k, 0.5 + vr() * 0.6, s.z - s.dx * k, 0, 1, 0, 0.32, 0.08, TINT.gold, 2); }
    if (s.d >= tune.q_range) { s.done = true; s.arc.hold = 0; s.arc.t = Math.min(s.arc.t, 0.08); }
  }
  shots = shots.filter(s => !s.done);
  for (const q of zones) { // E
    if (q.t <= 0) continue; q.t -= dt; q.tick -= dt; const R = tune.e_radius;
    if (q.tick <= 0) { q.tick += 0.25; let sum = 0; for (const f of foes) if (alive(f) && Math.hypot(f.x - q.x, f.z - q.z) < R + f.r * 0.5) sum += strike(f, tune.e_dps * 0.25, 0, 0, true); if (sum) q.pop = feed(q.pop && q.pop.t < 0.6 ? q.pop : null, q.x, q.z, sum, GOLD, 18); }
    for (let i = 0; i < 3; i++) { const a = vr() * TAU, r = i < 2 ? R * (0.92 + vr() * 0.08) : R * Math.sqrt(vr()); spark(q.x + Math.cos(a) * r, 0.1, q.z + Math.sin(a) * r, (vr() - 0.5), 2.2 + vr() * 2.6, (vr() - 0.5), 0.35 + vr() * 0.3, 0.13, vr() < 0.6 ? TINT.ember : TINT.gold, -1); }
  }
  zones = zones.filter(q => q.t > 0);
  for (const b of blades) { // R
    if (b.wait > 0) { b.wait -= dt; continue; }
    if (b.fall > 0) { b.fall -= dt; if (b.fall > 0) continue;
      sfx.blade(); shake(0.35); blastLight(b.x, b.z, 16); burst(b.x, 0.2, b.z, 10, 5, TINT.gold, 0.1, 5, 0.45); burst(b.x, 0.2, b.z, 6, 3, TINT.dust, 0.26, 3, 0.6, 3); cutCane(b.x, b.z, 2);
      for (const f of foes) { const dx = f.x - b.x, dz = f.z - b.z, d = Math.hypot(dx, dz) || 0.01; if (alive(f) && d < 2.1 + f.r) b.shared.pop = feed(b.shared.pop, b.x, b.z, strike(f, tune.r_damage, dx / d * 9, dz / d * 9), '#ffe9a0', 30); } }
    b.stuck += dt;
  }
  blades = blades.filter(b => b.stuck < 1.3);
}

function foesStep(dt) {
  const f01 = clamp(state.t / tune.run_length, 0, 1); let crowd = 0;
  foes.sort((a, b) => a.x - b.x);
  for (let i = 0; i < foes.length; i++) { // elbows
    const a = foes[i]; if (a.dead || a.rise > 0.3) continue;
    for (let j = i + 1; j < foes.length; j++) {
      const b = foes[j], dx = b.x - a.x; if (dx > 2.3) break; if (b.dead || b.rise > 0.3 || a.hid !== b.hid) continue;
      const dz = b.z - a.z, R = a.r + b.r, d2 = dx * dx + dz * dz; if (d2 >= R * R || d2 < 1e-6) continue;
      const d = Math.sqrt(d2), o = (R - d) * 0.5, wa = b.m / (a.m + b.m), wb = 1 - wa; a.x -= dx / d * o * wa * 1.2; a.z -= dz / d * o * wa * 1.2; b.x += dx / d * o * wb * 1.2; b.z += dz / d * o * wb * 1.2;
    }
  }
  for (const f of foes) {
    f.flash = Math.max(0, f.flash - dt);
    if (f.dead) { // thrown, then still, then taken back by the ground
      f.dead += dt; f.vy -= 20 * dt; f.y += f.vy * dt; if (f.y <= 0) { f.y = 0; if (f.vy < -4) f.vy *= -0.28; else f.vy = 0; f.kx *= 0.8; f.kz *= 0.8; }
      f.x += f.kx * dt; f.z += f.kz * dt; continue;
    }
    if (f.burn !== undefined) { f.burn -= dt; if (f.burn <= 0) { burst(f.x, 1, f.z, 14, 3, TINT.gold, 0.1, 7, 0.9, 3); f.dead = 0.001; f.vy = 3; f.kx = f.kz = 0; f.spin = 2; } continue; }
    if (f.rise > 0) { f.rise -= dt * 1.7; if (vr() < 0.4) spark(f.x + (vr() - 0.5), 0.1, f.z + (vr() - 0.5), 0, 2, 0, 0.4, 0.17, TINT.dust, 6); if (f.rise > 0) continue; f.rise = 0; if (f.k === 'c') f.hid = true; }
    f.x += f.kx * dt; f.z += f.kz * dt; const damp = Math.exp(-7 * dt); f.kx *= damp; f.kz *= damp; f.t -= dt; f.cd -= dt;
    const dx = me.x - f.x, dz = me.z - f.z, d = Math.hypot(dx, dz) || 0.01; let wx = 0, wz = 0, sp = 0; const calm = horde.dying > 0;
    if (f.k === 'z') {
      if (f.st === 'wind') { if (f.t <= 0) { f.st = 'rest'; f.t = 0.5; if (d < f.r + 1.25) hurt(tune.zombie_damage, f.x, f.z, 1.5); } }
      else if (f.st === 'rest') { if (f.t <= 0) f.st = 'walk'; }
      else if (d < f.r + 0.72 && !calm) { f.st = 'wind'; f.t = 0.34; }
      else { sp = (tune.zombie_speed + tune.zombie_speed_gain * f01) * f.sp; const k = clamp((d - 2) / 7, 0, 1) * 2.6; wx = dx + Math.cos(f.a) * k; wz = dz + Math.sin(f.a) * k; } // each aims a little to one side, so they surround
      if (tickN % 24 === f.id % 24 && f.st === 'walk') { cutCaneQuiet(f.x, f.z); }
    } else if (f.k === 'c') {
      if (f.st === 'walk') { // unseen: she circles, and only her prints tell where
        f.a += dt * 0.75 * f.side; const gx = me.x + Math.cos(f.a) * 7.2, gz = me.z + Math.sin(f.a) * 7.2; wx = gx - f.x; wz = gz - f.z; sp = Math.hypot(wx, wz) > 0.5 ? 8 : 5.4;
        f.step -= dt; if (f.step <= 0) { f.step = 0.17; f.foot = -(f.foot || 1); footprint(f.x, f.z, Math.atan2(wx, wz), f.foot); }
        if (f.cd <= 0 && d < 9 && d > 4 && !calm) { f.st = 'wind'; f.t = tune.cig_warn; f.hid = false; f.dx = dx / d; f.dz = dz / d; f.yaw = Math.atan2(dx, dz); sfx.shriek(); burst(f.x, 1, f.z, 16, 3, TINT.straw, 0.09, 4); cutCane(f.x, f.z, 1.2); }
      } else if (f.st === 'wind') { if (f.t <= 0) { f.st = 'leap'; f.t = 9 / 24; f.hits = 0; } }
      else if (f.st === 'leap') { f.x += f.dx * 24 * dt; f.z += f.dz * 24 * dt; f.y = Math.sin(clamp(f.t / (9 / 24), 0, 1) * Math.PI) * 1.1; if (!f.hits && Math.hypot(me.x - f.x, me.z - f.z) < 1.15) { f.hits = 1; hurt(tune.cig_damage, f.x - f.dx, f.z - f.dz, 8); } if (f.t <= 0) { f.y = 0; f.st = 'rest'; f.t = 1.35; } }
      else if (f.st === 'rest' && f.t <= 0) { f.st = 'walk'; f.hid = true; f.cd = 1.8 + rng() * 1.8; f.a = Math.atan2(f.z - me.z, f.x - me.x); burst(f.x, 1, f.z, 14, 2.5, TINT.smoke, 0.35, 3, 0.7, -1); }
    } else {
      if (f.st === 'walk') { wx = dx; wz = dz; sp = 3.1; if (f.cd <= 0 && d < 13 && d > 2.2 && !calm) { f.st = 'wind'; f.t = tune.baca_warn; sfx.growl(); } }
      else if (f.st === 'wind') { if (f.t > 0.25) { f.dx = dx / d; f.dz = dz / d; f.yaw += angDiff(f.yaw, Math.atan2(dx, dz)) * Math.min(1, 9 * dt); } if (f.t <= 0) { f.st = 'charge'; f.t = 15 / tune.baca_speed; f.hits = 0; f.dx = Math.sin(f.yaw); f.dz = Math.cos(f.yaw); } }
      else if (f.st === 'charge') {
        const v = tune.baca_speed; f.x += f.dx * v * dt; f.z += f.dz * v * dt; f.walk += dt * 26; cutCane(f.x, f.z, 1.5); shake(0.14); spark(f.x, 0.2, f.z, (vr() - 0.5) * 3, 2.5, (vr() - 0.5) * 3, 0.5, 0.32, TINT.dust, 5);
        if (!f.hits && Math.hypot(me.x - f.x, me.z - f.z) < f.r + 0.75) { f.hits = 1; hurt(tune.baca_damage, f.x - f.dx, f.z - f.dz, 17); }
        for (const o of foes) if (o !== f && o.k !== 'b' && alive(o) && Math.hypot(o.x - f.x, o.z - f.z) < f.r + 0.7) { const s = Math.sign((o.x - f.x) * f.dz - (o.z - f.z) * f.dx) || 1; strike(o, 999, f.dz * s * 12 + f.dx * 6, -f.dx * s * 12 + f.dz * 6); horde.did.trample = true; } // it does not care who is in the way
        if (solid(f, f.r)) { f.st = 'stun'; f.t = 2.4; shake(1); sfx.slam(); burst(f.x + f.dx, 1.2, f.z + f.dz, 24, 6, TINT.dust, 0.3, 6, 0.9); pop(f.x, 3, f.z, '¡Aturdido!', GOLD, 26); }
        else if (f.t <= 0) { f.st = 'rest'; f.t = 0.9; }
      } else if (f.t <= 0) { f.st = 'walk'; f.cd = 2.4 + rng() * 1.4; }
    }
    if (sp) { const l = Math.hypot(wx, wz) || 1; wx /= l; wz /= l; const st = calm ? sp * 0.35 : sp; f.x += wx * st * dt; f.z += wz * st * dt; f.yaw += angDiff(f.yaw, Math.atan2(wx, wz)) * Math.min(1, 9 * dt); f.walk += dt * st * 2.3; }
    if (f.st !== 'charge') solid(f, f.r, wx, wz);
    if (!f.hid && me.dash <= 0) { // bodies: he can shove through a few, not through a wall of them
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
  h.frontT -= dt; if (h.frontT <= 0) { h.frontT = 9 + rng() * 6; h.front = rng() * TAU; }
  const cap = lerp(tune.horde_start, tune.horde_end, Math.pow(k, 1.25)); h.owed += lerp(tune.spawn_start, tune.spawn_end, k) * dt;
  while (h.owed >= 1) { h.owed--; if (count + 1 > cap || foes.length > FOE_CAP - 40) { h.owed = 0; break; }
    const a = rng() < 0.6 ? h.front + (rng() - 0.5) * 1.5 : rng() * TAU, p = edgePoint(a), fast = k > 0.18 && rng() < 0.05 + 0.12 * k; foe('z', p.x + (rng() - 0.5) * 2, p.z + (rng() - 0.5) * 2, fast ? { sp: 1.6, shade: 2.8 } : {}); }
  h.surge -= dt; if (h.surge <= 0 && T - state.t > 12) { h.surge = tune.surge_every; h.pack = tune.surge_size; h.packA = rng() * TAU; sfx.bell(); say('SUENA LA CAMPANA DEL INGENIO', 'Turno nuevo. Vienen todos juntos.', 2.6); }
  if (h.pack > 0 && tickN % 4 === 0 && foes.length < FOE_CAP - 20) { h.pack--; const p = edgePoint(h.packA + (rng() - 0.5) * 0.5); foe('z', p.x + (rng() - 0.5) * 3, p.z + (rng() - 0.5) * 3, { sp: 1.25 + rng() * 0.25 }); }
  h.cig -= dt; if (h.cig <= 0) { h.cig = tune.cig_every * (1.1 - 0.45 * k); if (foes.filter(f => f.k === 'c' && !f.dead).length < 1 + Math.floor(k * 4)) { const p = edgePoint(rng() * TAU); foe('c', p.x, p.z, { cd: 2.6, rise: 0.4 }); if (!h.seen.c) { h.seen.c = 1; say('LA CIGUAPA', 'Tiene los pies al revés: va hacia donde apuntan los talones.', 5); } } }
  h.baca -= dt; if (h.baca <= 0) { h.baca = tune.baca_every * (1.1 - 0.4 * k); if (foes.filter(f => f.k === 'b' && !f.dead).length < 1 + Math.floor(k * 3)) { const p = edgePoint(h.front); foe('b', p.x, p.z); sfx.growl(); if (!h.seen.b) { h.seen.b = 1; say('EL BACÁ', 'Embiste en línea recta y aplasta a quien pille. Que choque con una palma.', 5); } } }
  if (T - state.t < 25 && !h.seen.dawn) { h.seen.dawn = 1; say('FALTA POCO PARA EL ALBA', 'Aguanta hasta que cante el gallo.', 3.4); }
  if (state.t >= T) { state.won = true; h.end = 0.001; sfx.rooster(); me.order = null; events.push({ step: tickN, what: 'dawn' }); say('CANTÓ EL GALLO', 'Los muertos fichan la salida.', 6); for (const f of foes) if (!f.dead) { f.hid = false; f.rise = 0; f.burn = 0.2 + near(f) * 0.1; } }
}
function fxStep(dt) {
  fxs.time += dt; fxs.shake = Math.max(0, fxs.shake - dt * 2.8); fxs.flash *= Math.exp(-11 * dt); fxs.pain = Math.max(0, fxs.pain - dt * 2.4);
  for (const s of sparks) if (s.t > 0) { s.t -= dt; s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.a += s.w * dt; if (s.y < 0.04 && s.vy < 0) { s.y = 0.04; s.vy = 0; s.vx *= 0.7; s.vz *= 0.7; s.w = 0; } }
  for (const p of prints) if (p.t > 0) p.t -= dt;
  for (const a of arcs) if (a.t > 0) { a.t -= dt; a.x += a.vx * dt; a.z += a.vz * dt; a.yaw += a.spin * dt; if (a.t <= 0) a.m.visible = false; }
  for (const m of markers) m.t -= dt; while (markers.length && markers[0].t <= 0) markers.shift();
  for (const p of pops) p.t += dt; while (pops.length && pops[0].t > 0.95) pops.shift();
  if (banner) { banner.t += dt; if (banner.t > banner.life) banner = null; }
}
