// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The classes: their numbers and their keys.
'use strict';

// The six keys. Each aims at the cursor, as in League with quick cast.
const aim = () => { const p = hudToWorld(mouse.x, mouse.y), dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz) || 0.01; return { x: p.x, z: p.z, dx: dx / d, dz: dz / d, d }; };
const reach = (a, r) => (a.d <= r ? a : { ...a, x: me.x + a.dx * r, z: me.z + a.dz * r });
const face = a => { me.yaw = Math.atan2(a.dx, a.dz); };
const SKILLS = {
  KeyQ: { key: 'Q', cd: () => tune.q_cd, go() { // Tajo de San Miguel
    const a = aim(); face(a); me.swing = 0.2; me.flip *= -1; me.lock = 0.08; sfx.q();
    const s = { id: ++nextId, x: me.x, z: me.z, dx: a.dx, dz: a.dz, d: 0, pop: null };
    s.arc = arc({ x: me.x, z: me.z, y: 0.75, yaw: me.yaw, r: tune.q_width * 1.25, deg: 62, inner: 0.62, tint: [3.4, 1.7, 0.3], life: tune.q_range / tune.q_speed + 0.1, vx: a.dx * tune.q_speed, vz: a.dz * tune.q_speed, hold: 0.7 });
    shots.push(s);
  } },
  KeyW: { key: 'W', cd: () => tune.w_cd, go() { // Recortada bendita
    const a = aim(); face(a); me.shot = 0.28; me.lock = 0.12; me.kx -= a.dx * 7; me.kz -= a.dz * 7; sfx.w(); shake(0.55); horde.stop = tune.hitstop;
    const R = tune.w_range, h = tune.w_arc * Math.PI / 180; let sum = 0, n = 0, fx = 0, fz = 0;
    blastLight(me.x + a.dx * 1.6, me.z + a.dz * 1.6, 15);
    arc({ x: me.x, z: me.z, y: 0.95, yaw: me.yaw, r: R, deg: tune.w_arc, inner: 0.1, tint: [1.5, 0.95, 0.3], life: 0.12, grow: 0.25, soft: 0.5 });
    for (let i = 0; i < 30; i++) { const b = me.yaw + (vr() - 0.5) * 2 * h, v = R * (3.2 + vr() * 2); spark(me.x + a.dx, 1.15, me.z + a.dz, Math.sin(b) * v, (vr() - 0.3) * 2.2, Math.cos(b) * v, 0.16 + vr() * 0.1, 0.07, TINT.gold, 0, 0.7); }
    burst(me.x + a.dx * 1.3, 1.2, me.z + a.dz * 1.3, 9, 2.2, TINT.dust, 0.3, 2, 0.7, -1);
    for (const f of foes) { const dx = f.x - me.x, dz = f.z - me.z, d = Math.hypot(dx, dz) || 0.01; if (!alive(f) || d - f.r > R) continue;
      if (d > 0.8 && (dx * a.dx + dz * a.dz) / d < Math.cos(h + f.r / d)) continue;
      const k = tune.w_knock * (1 - d / R * 0.45); sum += strike(f, tune.w_damage * (d < R * 0.4 ? 1.5 : 1), dx / d * k, dz / d * k); n++; fx += f.x; fz += f.z; }
    cutCane(me.x, me.z, R, me.yaw, Math.cos(h));
    if (n) pop(fx / n, 2, fz / n, sum, GOLD, Math.min(44, 24 + n * 1.5));
    for (const q of zones) if (q.t > 0 && Math.hypot(q.x - me.x, q.z - me.z) < R + tune.e_radius && ((q.x - me.x) * a.dx + (q.z - me.z) * a.dz) > -tune.e_radius * 0.5) detonate(q);
  } },
  KeyE: { key: 'E', cd: () => tune.e_cd, go() { // Zafra en llamas
    const a = reach(aim(), tune.e_range); face(a); me.lock = 0.1; sfx.e();
    zones.push({ x: a.x, z: a.z, t: tune.e_time, tick: 0, pop: null }); blastLight(a.x, a.z, 18); scorch(a.x, a.z, tune.e_radius * 0.8);
    burst(a.x, 0.3, a.z, 26, tune.e_radius * 2, TINT.ember, 0.13, 5, 0.6, 8); cutCane(a.x, a.z, tune.e_radius);
  } },
  KeyR: { key: 'R', cd: () => tune.r_cd, go() { // Diluvio de machetes
    const a = reach(aim(), tune.r_range); face(a); me.lock = 0.25; sfx.r(); shake(0.3); const shared = { pop: null };
    for (let i = 0; i < tune.r_blades; i++) { const r = Math.sqrt((i + 0.5) / tune.r_blades) * tune.r_radius, b = i * 2.39996 + rng() * 0.5; blades.push({ x: a.x + Math.cos(b) * r, z: a.z + Math.sin(b) * r, wait: 0.12 + rng() * 1.35, fall: 0.3, stuck: 0, yaw: rng() * TAU, shared }); }
    say('DILUVIO DE MACHETES', 'Y llovió hierro cuarenta segundos.', 1.8);
  } },
  KeyD: { key: 'D', cd: () => tune.d_cd, go() { // Paso de galipote
    const a = aim(); face(a); me.dash = 0.17; me.dashV = Math.min(tune.d_dist, Math.max(1.2, a.d)) / 0.17; me.ddx = a.dx; me.ddz = a.dz; me.wind = 0; sfx.dash(); burst(me.x, 0.8, me.z, 16, 3, TINT.smoke, 0.34, 2, 0.6, -2);
  } },
  KeyF: { key: 'F', cd: () => tune.f_cd, go() { // Trago de mamajuana
    const h = Math.min(tune.f_heal * me.mods.cura, maxVida() - state.hp); state.hp += h; me.drink = 0.5; sfx.drink(); pop(me.x, 2.6, me.z, '+' + Math.round(h), GOLD, 28); burst(me.x, 0.6, me.z, 22, 2, TINT.gold, 0.08, 6, 0.8, 4);
  } },
};
