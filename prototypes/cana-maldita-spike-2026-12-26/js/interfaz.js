// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The HUD, drawn over the 3D view at full size and laid out like League's.
'use strict';

// ---- HUD: drawn over the 3D view at full size, laid out like League's -----------------------------
const ART = { // 16 by 16 marks, one letter a dot: b bone, g gold, d leather, r red
  KeyQ: ['................', '..........ggg...', '........gggg....', '......gggg......', '.....ggg........', '....ggg.....b...', '...ggg.....bb...', '...gg.....bb....', '..ggg....bb.....', '..ggg...bb......', '..ggg..bb.......', '...ggddb........', '...gggd.........', '....gggg........', '......ggggg.....', '................'],
  KeyW: ['................', '.............g..', '..........g.g...', '...........ggg..', '.........bgggggg', '........bbbggg..', '.......bbb.g.g..', '......bbb....g..', '.....bbb........', '....bbb.........', '...ddb..........', '..dddd..........', '..dd.d..........', '.ddd............', '.dd.............', '................'],
  KeyE: ['................', '.......g........', '......gg........', '......ggg.......', '.....gggg..g....', '....ggggg.gg....', '...gggbggggg....', '...ggbbgggggg...', '..gggbbbggbgg...', '..ggbbbbbbbgg...', '..ggbbbbbbbgg...', '..gggbbbbbggg...', '...ggggggggg....', '.....ggggg......', '..dd.d.dd.d.dd..', '................'],
  KeyR: ['...d.....d......', '...d.....d...d..', '..ggg...ggg..d..', '...b.....b..ggg.', '...b..d..b...b..', '...b..d..b...b..', '...bbggg.bb..b..', '...bb.b..bb..bb.', '...bb.b..bb..bb.', '...b..bb.b...bb.', '......bb.....b..', '......bb........', '......b.........', '................', '.rrrrrrrrrrrrrr.', '................'],
  KeyD: ['................', '................', '..d...d...g.....', '..dd..dd..gg....', '...dd..dd..gg...', '....dd..dd..gg..', '.....dd..dd..gg.', '......dd..dd..gg', '.....dd..dd..gg.', '....dd..dd..gg..', '...dd..dd..gg...', '..dd..dd..gg....', '..d...d...g.....', '................', '................', '................'],
  KeyF: ['......ddd.......', '......ddd.......', '.......b........', '......bbb.......', '......b.b.......', '.....bb.bb......', '....bb...bb.....', '....bgggggb.....', '....bgdgggb.....', '....bgggdgb.....', '....bgdgggb.....', '....bgggggb.....', '....bggdggb.....', '....bbbbbbb.....', '................', '................'],
  move: ['b...............', 'bb..............', 'bgb.............', 'bggb............', 'bgggb...........', 'bggggb..........', 'bgggggb.........', 'bggggggb........', 'bgggggggb.......', 'bggggbbbbb......', 'bggbggb.........', 'bgb.bggb........', 'bb..bggb........', 'b....bggb.......', '.....bbb........', '................'],
  hit: ['bb..............', 'brb.............', 'brrb............', '.brrb...........', '..brrb..........', '...brrb.........', '....brrb........', '.....brrb..b....', '......brrbbb....', '.......brbb.....', '........bbdb....', '.......bb.ddb...', '.......b...ddb..', '............ddb.', '.............bb.', '................'],
  aim: ['.......rr.......', '.......rr.......', '...rrrrrrrrrr...', '..rr...rr...rr..', '..r....rr....r..', '..r..........r..', '..r..........r..', 'rrrr...bb...rrrr', 'rrrr...bb...rrrr', '..r..........r..', '..r..........r..', '..r....rr....r..', '..rr...rr...rr..', '...rrrrrrrrrr...', '.......rr.......', '.......rr.......'],
};
const INKS = { b: BONE, g: GOLD, d: '#8d7a5c', r: RED };
function bitmap(rows, scale, back) {
  const c = document.createElement('canvas'); c.width = c.height = 16 * scale; const g = c.getContext('2d');
  if (back) { g.fillStyle = INK; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) rows.forEach((row, y) => [...row].forEach((k, x) => { if (INKS[k]) g.fillRect(x * scale + ox * 2, y * scale + oy * 2, scale, scale); })); }
  rows.forEach((row, y) => [...row].forEach((k, x) => { if (INKS[k]) { g.fillStyle = INKS[k]; g.fillRect(x * scale, y * scale, scale, scale); } })); return c;
}
const ICONS = Object.fromEntries(Object.keys(SKILLS).map(k => [k, bitmap(ART[k], 3)]));
const CURSORS = Object.fromEntries([['move', '1 1'], ['hit', '1 1'], ['aim', '15 15']].map(([k, at]) => [k, `url(${bitmap(ART[k], 2, true).toDataURL()}) ${at}, crosshair`]));
let cursorNow = '';
function cursor(k) { if (k !== cursorNow) { cursorNow = k; stage.style.cursor = CURSORS[k]; } }

function text(s, x, y, size, c = BONE, align = 'center', edge = true, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (edge) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size * 0.2); ctx.strokeStyle = INK; ctx.strokeText(s, x, y); }
  ctx.fillStyle = c; ctx.fillText(s, x, y); return ctx.measureText(s).width;
}
function plate(x, y, w, h, alpha = 0.88) {
  ctx.globalAlpha = alpha; ctx.fillStyle = INK; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
  ctx.strokeStyle = BONE; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); ctx.strokeStyle = '#6b6155'; ctx.lineWidth = 1; ctx.strokeRect(x + 5.5, y + 5.5, w - 11, h - 11);
}
function keyLine(s, x, y, size, align = 'left', c = BONE) { // "[Q] tajo": what is in brackets is drawn as a key
  const bits = s.split(/(\[[^\]]+\])/).filter(Boolean); ctx.font = `bold ${size}px ${FONT}`;
  const wide = b => b[0] === '[' ? ctx.measureText(b.slice(1, -1)).width + size * 0.9 : ctx.measureText(b).width;
  const total = bits.reduce((n, b) => n + wide(b), 0); let at = align === 'center' ? x - total / 2 : x;
  for (const b of bits) { ctx.font = `bold ${size}px ${FONT}`; const w = wide(b);
    if (b[0] === '[') { ctx.fillStyle = INK; ctx.fillRect(at, y - size * 0.72, w - 3, size * 1.44); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.strokeRect(at + 1, y - size * 0.72 + 1, w - 5, size * 1.44 - 2); text(b.slice(1, -1), at + (w - 3) / 2, y + 1, size, GOLD, 'center', false); }
    else text(b, at, y + 1, size, c, 'left'); at += w; }
}
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const HINTS = [
  ['[Clic derecho] en el suelo: camina', d => d.move], ['[Clic derecho] sobre un muerto: machetazo', d => d.cut], ['Apunta con el ratón y pulsa [Q]: un tajo que atraviesa la fila', d => d.KeyQ],
  ['[W]: escopetazo que los manda a volar', d => d.KeyW], ['[E] prende fuego. Dispárale con [W] y explota', d => d.combo], ['[A] y clic: avanza cortando todo a su paso', d => d.amove], ['[D] esquiva · [F] cura · [R] definitiva', d => d.KeyR || d.KeyD || d.KeyF]];
function drawHUD() {
  const k = H / viewH;
  for (const f of foes) { // life over what is worth watching
    if (f.dead || f.hid || f.k === 'z' || f.rise > 0) continue; const s = worldToHud(lerp(f.px, f.x, ALPHA), f.k === 'b' ? 3 : 2.75, lerp(f.pz, f.z, ALPHA)), w = f.k === 'b' ? 92 : 58;
    if (s.x < 20 || s.x > W - 20 || s.y < 70 || s.y > H - 130) { if (f.k !== 'b') continue; const cx = W / 2, cy = H / 2 - 20, a = Math.atan2(s.y - cy, s.x - cx), q = Math.min(Math.abs((cx - 46) / Math.cos(a)), Math.abs((cy - 80) / Math.sin(a)));
      ctx.save(); ctx.translate(cx + Math.cos(a) * q, cy + Math.sin(a) * q); ctx.rotate(a); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-14, -19); ctx.lineTo(-14, 19); ctx.fill(); ctx.fillStyle = f.st === 'wind' || f.st === 'charge' ? '#ff8a66' : RED; ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(-10, -13); ctx.lineTo(-10, 13); ctx.fill(); ctx.restore(); continue; }
    ctx.fillStyle = INK; ctx.fillRect(s.x - w / 2 - 2, s.y - 2, w + 4, 11); ctx.fillStyle = '#3d0808'; ctx.fillRect(s.x - w / 2, s.y, w, 7); ctx.fillStyle = RED; ctx.fillRect(s.x - w / 2, s.y, w * clamp(f.hp / f.max, 0, 1), 7);
  }
  for (const p of pops) { const s = worldToHud(p.x, p.y + p.t * 1.3, p.z), big = p.size * (1 + 0.4 * Math.max(0, 1 - p.t * 9)); ctx.globalAlpha = clamp((0.95 - p.t) * 3.2, 0, 1); text(typeof p.v === 'number' ? String(Math.round(p.v)) : p.v, s.x, s.y, big, p.tint); ctx.globalAlpha = 1; }

  // the bar: six keys, then the life
  const bw = 432, bx = (W - bw) / 2, by = H - 116; plate(bx, by, bw, 108); let x = bx + 18;
  for (const code in SKILLS) {
    const s = SKILLS[code], cd = me.cd[code], full = s.cd(), sm = code === 'KeyD' || code === 'KeyF', y = by + 12;
    if (code === 'KeyD') x += 16;
    ctx.fillStyle = '#17130f'; ctx.fillRect(x, y, 52, 52); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = cd > 0 ? 0.42 : 1; ctx.drawImage(ICONS[code], x + 2, y + 2, 48, 48); ctx.globalAlpha = 1;
    if (cd > 0) { ctx.fillStyle = 'rgba(8,7,6,.66)'; ctx.fillRect(x, y, 52, 52 * clamp(cd / full, 0, 1)); }
    ctx.strokeStyle = cd > 0 ? '#6b6155' : sm ? BONE : GOLD; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, 50, 50);
    if (cd > 0) text(cd > 9.95 ? String(Math.ceil(cd)) : cd.toFixed(1), x + 26, y + 26, 21);
    ctx.fillStyle = INK; ctx.fillRect(x + 32, y + 34, 18, 16); text(s.key, x + 41, y + 43, 16, cd > 0 ? '#b5a88e' : BONE, 'center', false); x += 62;
  }
  const hp = clamp(state.hp / maxVida(), 0, 1), low = hp < 0.3, lw = bw - 36; ctx.fillStyle = '#2b2622'; ctx.fillRect(bx + 18, by + 74, lw, 20);
  ctx.fillStyle = low ? (Math.floor(fxs.time * 6) % 2 ? '#ff8a66' : RED) : BONE; ctx.fillRect(bx + 18, by + 74, lw * hp, 20); for (let i = 1; i < 10; i++) { ctx.fillStyle = INK; ctx.fillRect(bx + 18 + lw * i / 10 - 1, by + 74, 2, 8); }
  text(`${Math.ceil(state.hp)} / ${maxVida()}`, W / 2, by + 85, 17);

  const left = Math.max(0, tune.run_length - state.t); text(mmss(left), W / 2, 34, 38, left < 25 ? GOLD : BONE); text('para que cante el gallo', W / 2, 64, 17, '#d8ccb0');
  text(`${state.kills}`, 34, 36, 36, BONE, 'left'); text('almas devueltas', 34, 64, 17, '#d8ccb0', 'left');
  if (state.streak > 4) { const p = clamp(horde.streakT / 2.6, 0, 1); text(`Racha ×${state.streak}`, W - 34, 36, 30, GOLD, 'right'); ctx.fillStyle = INK; ctx.fillRect(W - 186, 56, 152, 9); ctx.fillStyle = GOLD; ctx.fillRect(W - 184, 58, 148 * p, 5); }
  if (muted) text('sin sonido [M]', W - 34, H - 26, 16, '#d8ccb0', 'right');
  if (banner) { const a = clamp(Math.min(banner.t * 6, (banner.life - banner.t) * 2.5), 0, 1); ctx.globalAlpha = a; text(banner.big, W / 2, 128, 38, BONE); text(banner.small, W / 2, 166, 21, GOLD); ctx.globalAlpha = 1; }
  else if (horde.hint < HINTS.length && !horde.dying && !state.won) keyLine(HINTS[horde.hint][0], W / 2, by - 30, 20, 'center');
}
function veil(a) { ctx.fillStyle = `rgba(8,7,6,${a})`; ctx.fillRect(0, 0, W, H); }
