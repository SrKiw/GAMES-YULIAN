// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The screens, the loop, and what a check can drive.
'use strict';

// ---- Scenes ---------------------------------------------------------------------------------
const CONTROLS = ['[Clic derecho]  camina, o ataca a quien señales', '[A] + clic  avanza atacando      [S]  para', '[Q]  Tajo de San Miguel: onda que atraviesa', '[W]  Recortada bendita: escopetazo que empuja', '[E]  Zafra en llamas: dispárale con [W] y explota', '[R]  Diluvio de machetes: la definitiva', '[D]  Paso de galipote: esquiva      [F]  Mamajuana: cura', '[P]  pausa      [M]  sonido'];
function stageTitle() {
  reset(); Object.assign(me, { x: 1.6, z: 0.4, px: 1.6, pz: 0.4, yaw: 0.35 });
  const put = (k, r, u, o = {}) => foe(k, me.x + CR.x * r + AWAY.x * u, me.z + CR.z * r + AWAY.z * u, { rise: 0, ...o });
  put('b', 4.6, 5.4); put('c', -3.0, 2.8, { st: 'wind', t: 1 }); for (const [r, u] of [[2.6, 3.6], [6.0, 2.2], [-1.0, 5.6], [1.2, 6.6], [5.4, -1.6], [7.4, 4.2], [-5, 4.6], [3.4, 7.4], [-2.6, -2.6], [7.6, 0.4]]) put('z', r, u);
}
function finish(to) {
  state.gained = to === 'results' ? `Aguantaste la noche y devolviste ${state.kills} almas a la tierra` : `Devolviste ${state.kills} almas en ${mmss(state.t)}`;
  scene = to; horde.wait = 0.7;
}
function again() { if (horde.wait > 0) { horde.wait -= STEP; return; } if (pressed('KeyR') || pressed('Enter') || mouse.lhit) { run++; reset(); scene = 'play'; } }
function ending(big, small) {
  draw3D(); veil(0.62); text(big, W / 2, 200, 68, BONE); text(small, W / 2, 262, 23, GOLD); text(state.gained, W / 2, 346, 28);
  text(`Mejor racha ${state.best}      Puntos ${state.score}`, W / 2, 392, 22, '#d8ccb0'); keyLine('[R] o clic: otra noche', W / 2, 500, 24, 'center');
}
const scenes = {
  figures: { // every kind side by side, for the outline check
    update(dt) { fxs.time += dt; state.t += dt; },
    draw() {
      world.visible = false; foes = []; me.x = me.z = me.px = me.pz = 0; me.yaw = Math.atan2(-AWAY.x, -AWAY.z) - 0.55; const names = [['EL MACHETERO', -5.2]];
      [['z', -1.9, 'CAÑERO'], ['c', 1.3, 'CIGUAPA'], ['b', 5.0, 'BACÁ']].forEach(([k, r, n]) => { const f = foe(k, CR.x * r, CR.z * r, { rise: 0, yaw: Math.atan2(-AWAY.x, -AWAY.z) - (k === 'b' ? 0.8 : 0.5), shade: 1, walk: 0.9, side: 1 }); names.push([n, r]); if (k === 'c') f.st = 'rest'; });
      const m = me; m.px = m.x = CR.x * -5.2; m.pz = m.z = CR.z * -5.2; draw3D({ view: 8.4, x: 0, z: 0, up: 0.5 }); ctx.clearRect(0, 0, W, H);
      for (const [n, r] of names) { const s = worldToHud(CR.x * r - AWAY.x * 1.5, 0, CR.z * r - AWAY.z * 1.5); text(n, s.x, s.y + 22, 26); }
    },
  },
  title: {
    update(dt) {
      if (pressed('Enter') || pressed('Space') || mouse.lhit) { reset(); scene = 'play'; say('AGUANTA HASTA QUE CANTE EL GALLO', 'Los muertos siguen fichando. Alguien tiene que decirles que ya.', 3.6); return; }
      fxs.time += dt; me.walk += dt; for (const f of foes) f.walk += dt * 1.5;
    },
    draw() {
      cursor('move'); draw3D({ view: 12.5, right: -4.4, up: 0.7 }); ctx.clearRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, 790, 0); g.addColorStop(0, 'rgba(8,7,6,.96)'); g.addColorStop(0.68, 'rgba(8,7,6,.86)'); g.addColorStop(1, 'rgba(8,7,6,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 790, H);
      text(TITLE, 64, 104, 70, BONE, 'left'); text('El ingenio quebró en 1921. La campana sigue llamando al turno.', 66, 164, 20, GOLD, 'left');
      CONTROLS.forEach((c, i) => keyLine(c, 66, 238 + i * 42, 19)); keyLine('[Enter] o clic para empezar', 66, 632, 27, 'left', GOLD);
    },
  },
  play: {
    update(dt) {
      const h = horde; if (pressed('KeyP') || pressed('Escape')) { scene = 'pause'; return; }
      if (!h.dying && !state.won) orders();
      me.px = me.x; me.pz = me.z; for (const f of foes) { f.px = f.x; f.pz = f.z; }
      if (h.stop > 0) { h.stop -= dt; return; } // the blow lands: the world holds its breath
      if (h.dying || state.won) { cool(dt); me.wind = me.dash = me.mv = 0; me.aim = false; me.hover = 0; }
      if (h.dying) { dt *= 0.4; h.dying += dt; me.down += dt; me.x += me.kx * dt; me.z += me.kz * dt; me.kx *= 0.9; me.kz *= 0.9; if (h.dying > 0.75) return finish('over'); }
      else if (state.won) { h.end += dt; if (h.end > 4.2) return finish('results'); }
      else { state.t += dt; hordeStep(dt); heroStep(dt); }
      magicStep(dt); foesStep(dt); fxStep(dt);
      if (h.streakT > 0) { h.streakT -= dt; if (h.streakT <= 0) { state.streak = 0; h.said = 0; } }
      if (h.hint < HINTS.length) { h.hintT += dt; if (h.hintT > 1.2 && (HINTS[h.hint][1](h.did) || h.hintT > 15)) { h.hint++; h.hintT = 0; } }
      gancho('paso', dt); if (me.anim.t < me.anim.dur) me.anim.t += dt;
      drums(dt, clamp(state.alive / 130, 0, 1)); state.x = Math.round(me.x * 100) / 100; state.z = Math.round(me.z * 100) / 100;
    },
    draw() { cursor(me.aim ? 'aim' : me.hover ? 'hit' : 'move'); draw3D(); ctx.clearRect(0, 0, W, H); drawHUD(); },
  },
  look: { // a staged fight for judging the picture: every light, every kind, every key at once
    update() {},
    draw() {
      if (!this.done) { this.done = true; run = 0; reset(); me.yaw = 0.6; horde.seen = { c: 1, b: 1, dawn: 1 };
        const put = (k, r, u, o = {}) => foe(k, me.x + CR.x * r + AWAY.x * u, me.z + CR.z * r + AWAY.z * u, { rise: 0, ...o });
        for (let i = 0; i < 46; i++) { const a = i * 2.39996, d = 3.2 + i * 0.2; put('z', Math.cos(a) * d * 1.2, Math.sin(a) * d * 0.95); }
        put('b', -9.5, 3.4, { cd: 0 }); put('c', 7.5, -4.2, { cd: 0, hid: false, st: 'wind', t: 0.75 }); put('c', 10, 5, { hid: true });
        scene = 'play'; const s = worldToHud(me.x + CR.x * 6 + AWAY.x * 2.5, 0, me.z + CR.z * 6 + AWAY.z * 2.5); mouse.x = s.x; mouse.y = s.y; const go = n => { for (let i = 0; i < n; i++) step(); };
        if (params.get('at') === '2') { press('KeyE'); go(30); press('KeyW'); go(9); } // the ring, then the shotgun that sets it off
        else if (params.get('at') === '3') { mouse.x = s.x - 330; mouse.y = s.y + 60; press('KeyW'); go(5); }
        else { press('KeyE'); go(22); press('KeyQ'); go(7); press('KeyR'); go(26); } scene = 'look'; banner = null; }
      ctx.clearRect(0, 0, W, H); draw3D(); drawHUD();
    },
  },
  cartas: ESCENA_CARTAS, // three cards, each level: mejoras.js
  pause: {
    update() { if (pressed('KeyP') || pressed('Escape')) scene = 'play'; },
    draw() { cursor('move'); scenes.play.draw(); veil(0.7); text('Pausa', W / 2, 130, 56); CONTROLS.forEach((c, i) => keyLine(c, W / 2, 220 + i * 42, 19, 'center')); keyLine('[P] sigue', W / 2, 600, 24, 'center'); },
  },
  over: { update: again, draw() { cursor('move'); ctx.clearRect(0, 0, W, H); ending('TE SUMAN A LA PLANTILLA', 'El turno empieza en cuanto se te enfríen los pies.'); } },
  results: { update: again, draw() { cursor('move'); ctx.clearRect(0, 0, W, H); ending('AMANECIÓ', 'El ingenio reclamará las horas perdidas.'); } },
};

// ---- Loop: fixed step, frame time clamped ---------------------------------------------
function step() {
  tickN++; if (pressed('KeyM')) { setMuted(!muted); hit.delete('KeyM'); }
  scenes[scene].update(STEP); hit.clear(); mouse.lhit = mouse.rhit = false;
}
let last, acc = 0;
function tick() {
  const now = clock.now();
  acc += Math.min(now - last, 0.25); last = now; // a stall never fast-forwards the game
  while (acc >= STEP) { step(); acc -= STEP; }
  ALPHA = acc / STEP; // draw between steps, so the view never judders
  drawFrame();
}
function drawFrame() { scenes[scene].draw(); }
function frame() { tick(); requestAnimationFrame(frame); }
// A headless browser on a time budget runs timers but almost no animation frames: a timer
// ticks when no frame has come for 100 ms on a visible page; a hidden tab stays paused.
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }

// ---- What a check can read and drive (?manual=1 stops the loop; players never see it) ----
window.game = {
  get scene() { return scene; },
  get state() { return state; },
  press,
  hold(code, on) { on ? down.add(code) : down.delete(code); },
  get events() { return events; }, // the loop steps; a check empties it
  step(n = 1, draw = true, alpha = 1) {
    for (let i = 0; i < n; i++) step();
    if (draw) { ALPHA = alpha; drawFrame(); }
  },
};

addEventListener('resize', () => { fit(); drawFrame(); });
fit();
scene = params.get('scene') || 'title';
if (scene === 'title') stageTitle(); else reset();
last = clock.now();
if (params.get('manual') === '1') drawFrame();
else { requestAnimationFrame(frame); setInterval(timer, 50); }
