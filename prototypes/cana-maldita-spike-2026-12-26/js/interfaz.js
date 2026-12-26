// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// Everything drawn flat over the 3D view: the lettering, the paper, the icons and the HUD of each class.
'use strict';

const INTERFAZ = (() => { // its own scope: only what is handed back at the end is shared with the other files

// ---- Colour: a dark indigo ink, a cream, and the flare of each hero ----------------------------------
const TINTA = '#0c0920', TINTA2 = '#1e1850', MALVA = '#6a60b0', LILA = '#cbc4ee', CREMA = '#fff3da', ORO = '#ffc83d', PAPEL = '#fbeac8', PAPEL2 = '#ecd19a', SEPIA = '#241436', PELIGRO = '#ff2e4d';
const TONO = { gold: ['#ffc83d', '#8f5200'], green: ['#7dea54', '#17662c'], violet: ['#c096ff', '#5a2bab'], blue: ['#5ecbff', '#0b5796'], bone: [CREMA, SEPIA], red: ['#ff5a4d', '#a80f24'] }; // [on ink, on paper]
const tono = (cls, i = 0) => (TONO[FICHAS[cls].color] || TONO.gold)[i];
const HEROES = Object.keys(FICHAS).filter(k => FICHAS[k].tipo === 'heroe');

// ---- Dots: whatever is big is cut in the same dots as the dithered world, once, and kept --------------
let g = ctx; // where everything here draws: the screen, or a sheet being painted once
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16), bayer = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const rgba = h => { const v = parseInt(h.slice(1), 16); return (255 << 24 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0; };
const grano = () => Math.max(1, Math.round(canvas.height / 360)), punto = () => grano() * W / canvas.width; // a dot, in device pixels and in HUD units
const hojas = new Map(); let hojasW = 0;
function guarda(key, hace) { // painted once per window size
  if (hojasW !== canvas.width) { hojas.clear(); hojasW = canvas.width; }
  let s = hojas.get(key); if (s) hojas.delete(key); else { s = hace(); if (hojas.size > 700) hojas.delete(hojas.keys().next().value); } hojas.set(key, s); return s; // the least used goes first
}
function puntos(key, w, h, pinta) { // a sprite w by h units, dot by dot: pinta(dots, columns, rows, units per dot)
  return guarda(key, () => { const u = punto(), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w / u)); c.height = Math.max(1, Math.round(h / u));
    const q = c.getContext('2d'), d = q.createImageData(c.width, c.height); pinta(new Uint32Array(d.data.buffer), c.width, c.height, u); q.putImageData(d, 0, 0); return c; });
}
function pon(c, x, y) { // at whole device pixels, so every dot stays square
  const r = canvas.width / W, k = grano() / r; g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(x * r) / r, Math.round(y * r) / r, c.width * k, c.height * k);
}
function lienzo(key, w, h, pinta) { // a whole sheet, text and all, painted once at full size
  return guarda(key, () => { const r = canvas.width / W, c = document.createElement('canvas'), old = g; c.width = Math.ceil(w * r); c.height = Math.ceil(h * r);
    g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); try { pinta(); } finally { g = old; } return c; });
}
function extiende(c, x, y) { const r = canvas.width / W; g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(x * r) / r, Math.round(y * r) / r, c.width / r, c.height / r); }

// ---- Lettering: our own, cut with a flat brush like a colmado sign, so it is the same on every machine --
const LETRAS = { // width, then strokes on a grid ten high
  A: [8, '0,10 4,0 8,10|1.6,6.7 6.4,6.7'], B: [6.4, '0,0 0,10|0,0 4.2,0 5.8,1.4 5.8,3.4 4.2,4.8 0,4.8|4.2,4.8 6.4,6.4 6.4,8.4 4.8,10 0,10'], C: [6.6, '6.4,2.2 4.8,0 2,0 0,2.2 0,7.8 2,10 4.8,10 6.6,7.8'],
  D: [7, '0,0 0,10 4.4,10 7,7.6 7,2.4 4.4,0 0,0'], E: [5.6, '5.4,0 0,0 0,10 5.6,10|0,4.9 4.2,4.9'], F: [5.4, '5.4,0 0,0 0,10|0,4.9 4.2,4.9'], G: [6.8, '6.4,2 4.8,0 2,0 0,2.2 0,7.8 2,10 5,10 6.8,8.2 6.8,5.4 4.2,5.4'],
  H: [7, '0,0 0,10|7,0 7,10|0,4.9 7,4.9'], I: [0, '0,0 0,10'], J: [4.2, '4.2,0 4.2,7.8 2.8,10 .8,10 -.4,8.4'], K: [6.6, '0,0 0,10|6.2,0 0,5.8|2.2,3.8 6.8,10'], L: [5.2, '0,0 0,10 5.2,10'],
  M: [9, '0,10 .5,0 4.5,6.6 8.5,0 9,10'], N: [7, '0,10 0,0 7,10 7,0'], O: [7.4, '2.2,0 5.2,0 7.4,2.4 7.4,7.6 5.2,10 2.2,10 0,7.6 0,2.4 2.2,0'], P: [6.2, '0,0 0,10|0,0 4.4,0 6.2,1.6 6.2,4 4.4,5.6 0,5.6'],
  Q: [7.4, '2.2,0 5.2,0 7.4,2.4 7.4,7.6 5.2,10 2.2,10 0,7.6 0,2.4 2.2,0|4.4,7.2 7.8,11.4'], R: [6.6, '0,0 0,10|0,0 4.4,0 6,1.5 6,3.6 4.4,5.1 0,5.1|3.2,5.1 6.8,10'], S: [5.8, '5.6,1.9 4.2,0 1.8,0 .2,1.7 .2,3.3 5.8,6.7 5.8,8.3 4.2,10 1.6,10 0,8.1'],
  T: [7, '0,0 7,0|3.5,0 3.5,10'], U: [7, '0,0 0,7.8 2,10 5,10 7,7.8 7,0'], V: [7.6, '0,0 3.8,10 7.6,0'], W: [11, '0,0 2.6,10 5.5,2.4 8.4,10 11,0'], X: [7, '0,0 7,10|7,0 0,10'], Y: [7, '0,0 3.5,5.2 7,0|3.5,5.2 3.5,10'], Z: [6.4, '.2,0 6.4,0 0,10 6.4,10'],
  0: [6, '1.8,0 4.2,0 6,2.2 6,7.8 4.2,10 1.8,10 0,7.8 0,2.2 1.8,0'], 1: [2.8, '0,2.2 2.6,0 2.6,10'], 2: [5.8, '0,2.2 1.6,0 4.2,0 5.8,1.9 5.8,3.6 0,10 6,10'], 3: [5.8, '0,1.4 1.6,0 4,0 5.4,1.4 5.4,3.4 3.8,4.7 2,4.7|3.8,4.7 5.8,6.2 5.8,8.4 4.2,10 1.4,10 0,8.6'],
  4: [6.4, '4.6,10 4.6,0 0,7 6.4,7'], 5: [5.8, '5.4,0 .6,0 .4,4.4 3.8,4.1 5.8,5.8 5.8,8.2 4.2,10 1.4,10 0,8.6'], 6: [6, '5.4,1 3.8,0 2,0 0,2.4 0,7.8 1.8,10 4.2,10 6,8.2 6,6.2 4.4,4.6 1.8,4.6 0,6'], 7: [5.8, '0,0 5.8,0 1.8,10'],
  8: [6, '1.6,0 4.4,0 5.7,1.3 5.7,3.4 4.2,4.7 1.8,4.7 .3,3.4 .3,1.3 1.6,0|1.8,4.7 0,6.2 0,8.5 1.7,10 4.3,10 6,8.5 6,6.2 4.2,4.7'], 9: [6, '6,4 4.2,5.4 1.6,5.4 0,3.8 0,1.8 1.8,0 4.2,0 6,2.2 6,7.6 4,10 2.2,10 .6,9'],
  '.': [0, '0,9.7 0,10'], ',': [0.6, '.6,9.6 0,11.8'], ':': [0, '0,3.2 0,3.5|0,8.4 0,8.7'], '!': [0, '0,0 0,6.4|0,9.7 0,10'], '¡': [0, '0,2 0,2.3|0,5.6 0,12'], '?': [5.4, '0,1.8 1.4,0 4,0 5.4,1.5 5.4,3.4 2.6,5.4 2.6,6.8|2.6,9.7 2.6,10'], '¿': [5.4, '2.8,2 2.8,2.3|2.8,5.2 2.8,6.6 0,8.6 0,10.5 1.4,12 4,12 5.4,10.2'],
  '×': [4.4, '0,3.6 4.4,8|4.4,3.6 0,8'], '-': [3.2, '0,5.4 3.2,5.4'], '/': [3.6, '0,11 3.6,-1'], '+': [5, '0,5.4 5,5.4|2.5,2.9 2.5,7.9'], '%': [8, '0,10 8,0|1.4,0 1.4,2.4|6.6,7.6 6.6,10'], '·': [0, '0,5.2 0,5.5'], "'": [0, '0,-.4 0,1.8'], ' ': [2.2, ''],
};
const TILDES = { 'Á': 'Aa', 'É': 'Ea', 'Í': 'Ia', 'Ó': 'Oa', 'Ú': 'Ua', 'È': 'Eg', 'À': 'Ag', 'Ñ': 'Nt', 'Ü': 'Ud', a: '-.8,-1.9 1.4,-3.6', g: '-1.4,-3.6 .8,-1.9', t: '-2.4,-2 -1,-3.2 1,-2.2 2.4,-3.4', d: '-1.6,-2.4 -1.6,-2.2|1.6,-2.4 1.6,-2.2' };
const pluma = (w, h, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a) / 2, s = Math.sin(a) / 2; return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [x * c - y * s, x * s + y * c]); };
const BROCHA = pluma(2.35, 1, -22), HUECO = 3.5; // the brush, and the air between letters
function casco(pts) { // the convex outline of a few points: one brush stroke
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const side = l => { const o = []; for (const p of l) { while (o.length > 1 && turn(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...side(pts), ...side(pts.slice().reverse())];
}
const anchoDe = ch => (LETRAS[(TILDES[ch] || ch)[0]] || LETRAS['-'])[0];
const rotuloW = (s, cap, ancho = 1) => { let n = 0; for (const ch of s.toUpperCase()) n += anchoDe(ch) * ancho + HUECO; return Math.max(0, n - HUECO + 2.2) * cap / 10; };
function trazos(s, ancho) { // every stroke of a word, as convex pieces on the ten-high grid
  const out = []; let at = 1.1;
  for (const ch of s) { const [b, t] = TILDES[ch] || [ch], L = LETRAS[b] || LETRAS['-'];
    const add = (str, ox, k) => { for (const line of str.split('|')) { const p = line.split(' ').filter(Boolean).map(v => { const [x, y] = v.split(',').map(Number); return [at + ox + x * k, y]; }); for (let i = 0; i < p.length - 1; i++) out.push(casco([p[i], p[i + 1]].flatMap(q => BROCHA.map(n => [q[0] + n[0], q[1] + n[1]])))); } };
    add(L[1], 0, ancho); if (t) add(TILDES[t], L[0] * ancho / 2, 1); at += L[0] * ancho + HUECO; }
  return out;
}
function rotulo(s, x, y, cap, o = {}) { // a sign: y is the middle of the capitals; from 20 units up it is cut in dots
  s = s.toUpperCase(); const { c = CREMA, c2 = '', align = 'center', edge = 1, ancho = 1, fondo = TINTA, fino = cap < 20 } = o, w = rotuloW(s, cap, ancho);
  x -= align === 'center' ? w / 2 : align === 'right' ? w : 0; y -= cap / 2;
  if (fino) { const p = guarda(`t${ancho}|${s}`, () => { const q = new Path2D(); for (const t of trazos(s, ancho)) { t.forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); q.closePath(); } return q; }), k = cap / 10;
    g.save(); g.translate(x, y); g.scale(k, k); if (edge) { g.lineJoin = 'round'; g.lineWidth = edge * 5 / k; g.strokeStyle = fondo; g.stroke(p); } g.fillStyle = c; g.fill(p); g.restore(); return w; }
  const mx = cap * 0.2, my = cap * 0.55;
  pon(puntos(`r${s}|${cap}|${c}|${c2}|${edge}|${ancho}|${fondo}`, w + mx * 2, cap + my * 2, (p, cols, rows, u) => {
    const k = cap / 10 / u, A = rgba(c), B = c2 ? rgba(c2) : A, E = rgba(fondo), m = new Uint8Array(cols * rows);
    for (const t of trazos(s, ancho)) { const q = t.map(([a, b]) => [a * k + mx / u, b * k + my / u]), ys = q.map(v => v[1]); // each piece is convex: one span a row
      for (let j = Math.max(0, Math.floor(Math.min(...ys))), end = Math.min(rows - 1, Math.ceil(Math.max(...ys))); j <= end; j++) { let a = 1e9, b = -1e9; const yy = j + 0.5;
        q.forEach(([x0, y0], i) => { const [x1, y1] = q[(i + 1) % q.length]; if ((y0 <= yy) !== (y1 <= yy)) { const v = x0 + (yy - y0) / (y1 - y0) * (x1 - x0); a = Math.min(a, v); b = Math.max(b, v); } });
        for (let i = Math.max(0, Math.round(a)); i < Math.min(cols, Math.round(b)); i++) m[j * cols + i] = 1; } }
    if (edge) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (m[j * cols + i]) for (let dy = -edge; dy <= edge + 1; dy++) for (let dx = -edge; dx <= edge; dx++) { const a = i + dx, b = j + dy; if (a >= 0 && b >= 0 && a < cols && b < rows) p[b * cols + a] = E; }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (m[j * cols + i]) p[j * cols + i] = c2 && bayer(i, j) < ((j - my / u) / (10 * k) - 0.38) * 1.5 ? B : A;
  }), x - mx, y - my); return w;
}
function letrero(s, x, y, cap, w, o = {}) { // the same sign, narrowed until it fits in w
  let ancho = o.ancho || 1; while (ancho > 0.64 && rotuloW(s, cap, ancho) > w) ancho -= 0.04; while (cap > 9 && rotuloW(s, cap, ancho) > w) cap -= 1; return rotulo(s, x, y, cap, { ...o, ancho });
}

// ---- Reading text ----------------------------------------------------------------------------------
const MAQUINA = "'Courier New', Courier, monospace"; // the squad's files are typed
function text(s, x, y, size, c = CREMA, align = 'center', edge = true, weight = 'bold', fam = FONT) {
  g.font = `${weight} ${size}px ${fam}`; g.textAlign = align; g.textBaseline = 'middle';
  if (edge) { g.lineJoin = 'round'; g.lineWidth = Math.max(4, size * 0.24); g.strokeStyle = TINTA; g.strokeText(s, x, y); }
  g.fillStyle = c; g.fillText(s, x, y); return g.measureText(s).width;
}
function renglones(s, w, size, weight = 'normal', fam = FONT) { // cut into lines that fit
  g.font = `${weight} ${size}px ${fam}`; const out = []; let l = '';
  for (const p of s.split(' ')) { const t = l ? l + ' ' + p : p; if (l && g.measureText(t).width > w) { out.push(l); l = p; } else l = t; } if (l) out.push(l); return out;
}
function parrafo(s, x, y, w, size, { c = CREMA, weight = 'normal', lh = 1.28, align = 'left', edge = false, fam = FONT } = {}) { // y: the middle of the first line; gives back the middle of the next
  for (const l of renglones(s, w, size, weight, fam)) { text(l, x, y, size, c, align, edge, weight, fam); y += size * lh; } return y;
}
let acento = ORO; // the flare of the hero in play: frames, keys, life
function tecla(s, x, y, size, c = acento, fondo = TINTA) { // a key cap; x is its left edge; gives back its width
  g.font = `bold ${size}px ${FONT}`; const w = Math.max(size * 1.5, g.measureText(s).width + size * 0.8), h = size * 1.5; g.fillStyle = fondo; g.fillRect(x - 1, y - h / 2 - 1, w + 2, h + 4); g.fillStyle = c; g.fillRect(x, y - h / 2 + h - 1, w, 3);
  g.strokeStyle = c; g.lineWidth = 2; g.strokeRect(x + 1, y - h / 2 + 1, w - 2, h - 2); text(s, x + w / 2, y + 1, size, c, 'center', false); return w;
}
function keyLine(s, x, y, size, align = 'left', c = CREMA, edge = true) { // "[Q] tajo": what is in brackets is drawn as a key
  const bits = s.split(/(\[[^\]]+\])/).filter(Boolean), wide = b => { g.font = `bold ${size}px ${FONT}`; return b[0] === '[' ? Math.max(size * 1.5, g.measureText(b.slice(1, -1)).width + size * 0.8) + 4 : g.measureText(b).width; };
  const total = bits.reduce((n, b) => n + wide(b), 0); let at = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  for (const b of bits) { const w = wide(b); if (b[0] === '[') tecla(b.slice(1, -1), at + 1, y, size); else text(b, at, y + 1, size, c, 'left', edge); at += w; } return total;
}
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// ---- Icons: 16 by 16 marks, one letter a dot, rows parted by spaces ------------------------------------
const INKS = { b: CREMA, g: ORO, y: '#fff3a6', o: '#d98a2b', d: '#b5703f', D: '#7a3b2e', s: '#b3bff0', m: '#7a70c8', n: '#352b86', w: '#ffffff', v: '#2fc46b', V: '#0f6d3d', i: '#b9f1ff', r: PELIGRO, x: TINTA }; // c and k: the light and the dark of the hero's flare
const ART = {
  // the sergeant
  tajo: '................ .........ccc.... .......ccyyc.... .....ccyycc..... ....cyycc....... ...cyyc.......b. ..cyyc.......bb. ..cyc.......bb.. ..cyc......bb... ..cyc.....bb.... ..cyyc...bb..... ...cyyc.db...... ....cyydd....... .....cddycc..... ......ddcyycc... ..........ccc...',
  recortada: '...........g..g. .........g.gg... ..........gyyg.g .........sggywgg ........sssmyyg. .......sssms.gg. ......sssms...g. .....sssms...... ....sssms....... ...dssms........ ..dddms......... .ddddd.......... .dddDd.......... ddd..D.......... dd.............. ................',
  quema: '.......g........ ...g...gg....... ...gg..gg...g... ..gg..gggg..g... ..gg.ggygg.gg... .ggg.gyyggggg... .gggggyyygggg... ..gggyyyyygggg.. .ggyyyybyyyggg.. .ggyybbbbyyygg.. .ggyybbbbbyygg.. ..ggybbbbyygg... v..ggyyyyygg..v. .vv.gggggg..vvv. ..VvV.gg.VVvV... ...VVVVVVVVV....',
  diluvio: '..d.......d..... ..d...d...d..... .ggg..d..ggg..d. ..s..ggg..s...d. ..s...s...s..ggg ..ss..s...ss..s. ..ss..ss..ss..s. ..ss..ss..ss..ss ..ss..ss..ss..ss ...s..ss...s..ss ......ss......ss .......s.......s ................ .c..cc...cc..c.. ccccccccccccccc. ..cc..ccc..cc...',
  galipote: '................ ................ ............c.c. ...........cccc. mmm........cxccc ..........cccccc .m..cccccccccc.. ..ccccccccccc... .c.ccccccccccc.. c..cccccccccc... ..ccc.cc..cccc.. .cc..cc.....ccc. cc..cc........cc .....c.......... ..mmmm...mmm.... ................',
  fria: '......bbbb...... ......gggg...... ......vvvv...... ......vwvv...... ......vwvv...... .....vvwvvv..... ....vvwvvvvv..i. ....vwvvvvvv.... .i..bbbbbbbb.... ....bggggggb.... ....bbggggbb.i.. ....bbbbbbbb.... ..i.vwvvvvvv.... ....vwvvvvVv.i.. ....VvvvvvVV.... .....VVVVVV.....',
  jumo: '................ ...wwwwwwww..... ..wwwwwwwwwww... ..wwwwwwwwwww... ..gwgwggwgggg... ..ggggggggggbbb. ..ggyggggyggb.bb ..gggggyggggb..b ..gyggggggygb..b ..ggggyggggg..bb ..ggyggggyggbbb. ..gggggggggg.... ..gggyggyggg.... ..bbbbbbbbbb.... ................ ................',
  miguel: '.......bb....... .......bb....... .......bb....... c......bb......c cc.....bb.....cc ccc....bb....ccc cccc...bb...cccc .cccc..bb..cccc. .ccccggggggcccc. ..cccc.gg.cccc.. ...cc..gg..cc... .......gg....... ......gggg...... .......gg....... ................ ................',
  // the student
  tesis: '................ ...bbbbbbbb..... ...bmmmmbbbb.... ...bbbbbbbbb.... ...bmmmmmmmb.... ...bbbbbbbbb.s.. ...bmmmmmmmb.ss. c.cbbbbbbbbb.sss dddddddddddddsss c.cbbbbbbbbb.sss ...bmmmmmmmb.ss. ...bbbbbbbbb.s.. ...bmmmmbcbb.... ...bbbbbcccb.... ...bbbbbbcbb.... ................',
  espanta: '............ss.. ..........dsss.. ........dd.ss... ......dd........ ....dd........s. ...d..........ss ..dddddddddddsss ...d..........ss ....dd........s. ......dd........ ....c...dd.ss... ...cc.....dsss.. ..cccccc....ss.. ...cc...c....... ....c...c....... .......c........',
  barricada: '.dd..........dd. .dd..s....s..dd. .ddsssssssssssd. .dd.s....s...dd. .dd..........dd. .dd.s...s..s.dd. .ddsssssssssssd. .dd..s.g.s...dd. .dd...gg..g..dd. .dd.g.gygg.g.dd. .dd.ggyyyggg.dd. .dd.gyybbygg.dd. .dd..gybbyg..dd. .DD.mmmmmmmm.DD. .DD..mmmmmm..DD. ................',
  paro: '................ ...........bb... .........bbbb.c. .......bbbbbb..c .....bbbbbbbb.c. ..cccbbbbbbbb..c .ccccbbbbbbbb.c. .ccccbbbbbbbbc.c .ccccbbbbbbbb.c. ..cccbbbbbbbb..c ..dd.bbbbbbbb.c. ..dd...bbbbbb..c ..ddd....bbbb.c. ...dd......bb... ................ ................',
  corrida: '................ ................ ......bbb....... mmm...bbbbb..... ......bbbccb.... ..mm..bbbbccb... ......bbbbbbccb. mmmmm.bbbbbbbbbb ......ccbbbbbbbb .mmm..ccccbbbbbb ......bccccccccc ..mm..bbbbbbbbb. ......mmmmmmmmm. ................ ................ ................',
  greca: '.....i...i...... ......i...i..... .....i...i...... .......D........ ......sss....... .s.sssssssss.... ..ssssmsssss.DD. ...sssmsss.DD.D. ....ssmsss....D. ....ssmsss...DD. ....mmmmmm.DDD.. ....ssmsss...... ...sssmssss..... ...sssmssss..... ..ssssmsssss.... ..mmmmmmmmmm....',
  recargar: '.....ccccgg..... ...ccc....ggg... ..cc...s....gg.. .cc...sss....g.. .c...sssss...gg. cc.....d........ c......d........ c......d.....c.. c......d....ccc. c......d...ccccc cc.....d.....c.. .c....bdb...cc.. .cc...bdb..cc... ..cc..b.b.cc.... ...cccccccc..... .....cccc.......',
  birrete: '................ .......cc....... .....cccccc..... ...cccccccccc... .cccccccgccccccc ...ccccccgggcc.. .....cccccc..g.. ...k...cc..k.g.. ...kkk....kk.g.. ...kkkkkkkkk.g.. ....kkkkkkk.ggg. ............ggg. mmmmm........... ..mmmmmmmm...... mmmmm........... ................',
  diploma: '................ ..bbbbbbbbbb.... .bb........bbb.. .b.mmmmmmm..bb.. .b..........b... .b.mmmmmmm..b... .b..........b... .b.mmmmm....b... .b..........b... .bbbbbccccbbb... bbbbbccggccbbb.. .bbbbccggccbb... ......cccc...... .....cc..cc..... .....c....c..... ................',
  // the wrestler
  martinete: '....cc....cc.... ....cc....cc.... .....cc..cc..... .....cc..cc..... ......cccc...... .....bbbbbb..... ....bbbbbbbb.... ....b.bbbb.b.... ....b.bbbb.b.... ....b..bb..b.... ......cccc...... ......cxxc...... ..g...cccc...g.. g..g.gyyyyg.g..g mmmmmmmmmmmmmmmm .m..mm..m..mm.m.',
  gas: '................ ...........ccc.. .........cccccc. .......cccbccccc ..ss..ccbbbccccc .ssss.cccbccccc. .smms..ccccccccc .ssss.cccccbcccc .sggs.ccccbbbccc .sggs..ccccbccc. .ssss...ccccccc. .smms.....cccc.. .ssss........... .ssss........... ..ss............ ................',
  tope: '................ ......ccccccc... mm...ccbccbccc.. .....ccbccbccc.. mmm..cccbbcccc.. ....ccbbccbbccc. mm..cbxxbbxxbcc. ....cbxxbbxxbcc. mmm.ccbbccbbccc. .....ccccccccc.. mm...cbbbbbbcc.. .....cbxxxxbcc.. mmm...bbbbbbc... .......ccccc.... ................ ................',
  cuerda: '.......gg....... .......gg....... ...g..gyyg..g... ....ggyyyygg.... ......gyyg...... .....ggggggg.... ....gg....gg.... ................ c..............c cc............cc cbbbbbbbbbbbbbbc cc............cc cbbbbbbbbbbbbbbc cc............cc cbbbbbbbbbbbbbbc cc............cc',
  bota: '................ ....ddddd....... ....ddddd....... ....dbbdd....... ....ddddd....... ....dbbdd....... ....ddddddd..... ....ddddddddd... ....dddddddddd.. ....DDDDDDDDDD.. ....DDDDDDDDDD.. ..b..........b.. .bbb..bb..b.bbb. bbbbb.bbbbbbbbbb ................ ................',
  plato: '....i...i...i... .....i...i...i.. ....i...i...i... ................ .....bb..oo..... ...bbbbbDoooo... ..bbwbbbDDoodo.. .sbbbwbDDDDooos. ssbbbbDDDDDDooss s.ssbbDDDDDDss.s s...ssssssss...s .s............s. ..ss........ss.. ....ssssssss.... ................ ................',
  aplauso: '..g....g....g... ...g...g...g.... ................ .....b..b....... ....bb.bb.b..... ....bbbbbbb.b... .b..bbbbbbbbb... .bb.bbbbbbbbb... .bbbbbbbbbbb.... ..bbbbbbbbbb.... ...bbbbbbbb..... ....bbbbbbb..... .....cccccc..... .....cccccc..... .....cccccc..... ................',
  cinturon: '................ ................ ......gggg...... ....ggyyyygg.... cc.ggyyggyygg.cc cccgyygccgyygccc cccgygccccgygccc cccgygccccgygccc cccgyygccgyygccc cc.ggyyggyygg.cc ....ggyyyygg.... ......gggg...... ................ ................ ................ ................',
  // the guru
  cadena: '..bbbbbbbbbbb... .bbbbbbbbbbbbb.. .bbbbbkkbbbbbb.. .bbbbbkkbbbbbb.. .bbbkkkkkkbbbb.. .bbbkkkkkkbbbb.. .bbbbbkkbbbbbb.. .bbbbbkkbbbbbb.. .bbbbbkkbbbbbb.. .bbbbbbbbbbbbb.. ..bbbbbbbbbbb... ...bbb......c... ...bb.......cc.. ...b..cccccccccc ............cc.. ............c...',
  sal: '.....ssssss..... .....swwwws..... ......wwww...... .......ww....... .......w........ ........w....... .......w........ ..c.c..ww..c.c.. c......ww......c ......wwww...... c....wwwwww....c c...wwwwwwww...c .c.wwwwwwwwww.c. ...c........c... .....c.cc.c..... ................',
  altar: '..y..........y.. .yyy..mmmm..yyy. ..y..mbbbbm..y.. ..b..mbccbm..b.. ..b..mccccm..b.. ..b..mbccbm..b.. ..b..mbccbm..b.. ..b..mbccbm..b.. .bbb.mbbbbm.bbb. .....mmmmmm..... cccccccccccccccc ckckckckckckckck .kkkkkkkkkkkkkk. .kkkgkkkkkkgkkk. .kkkkkkkkkkkkkk. ................',
  despertar: '.......g........ ..g....g....g... ...g...g...g.... ................ .....bbbbbb..... ...bbbbbbbbbb... ..bbbccccccbbb.. .bbbccxxxxccbbb. .bbbccxwxxccbbb. ..bbbccccccbbb.. ...bbbbbbbbbb... .....bbbbbb..... ................ ...g...g...g.... ..g....g....g... .......g........',
  astral: '.....bbbbb...... ....bbbbbbb...c. ...bbbbbbbbb.... ...bbxbbbxbb.... ...bbxbbbxbb.... .c.bbbbbbbbb.... ...bbbbxbbbb..c. ...bbbbbbbbb.... ..b.bbbbbbb.b... .c.b.b.b.b.b..c. ..c.b.b.b.b.c... .c...c...c...c.. ...c...c...c.... .c...c...c...c.. ...c.......c.... ................',
  iman: '......cccc...... ......cccc...... ......iiii...... ....iiiiiiii.... ...iiwiiiiiii... ...iwiiiiiiii... ...iikkkkkkii... ...ikkiiiikki... ...ikkiiiikki... ...ikkiiiikki... ...ibbiiiibbi... ...iiiiiiiiii... ...iiiiiiiiii... ...iiiiiiiiii... ....iiiiiiii.... ................',
  estrellas: '................ .bbbbbbbbbbbbbb. bbbbbbbbbbbbbbbb bbokbbokbbokbbbb bbbbbbbbbbbbbbbb bbbbbbbbbbbbbbbb bbmmmmmmmmmmmbbb bbbbbbbbbbbbbbbb bbmmmmmmmmbbbbbb bbbbbbbbbbbbbbbb .bbbbbbbbbbbbbb. ...bbb.......... ...bb........... ...b............ ................ ................',
  piramide: '.......gg....... .......gg....... ......cccc...... ......cccc...... .....cbbbbc..... .....bbxxbb..... ....cbxwxxbc.... ....cbbxxbbc.... ...cccbbbbccc... ...cccccccccc... ..cckkkkkkkkcc.. ..cccccccccccc.. .cckkkkkkkkkkcc. .cccccccccccccc. cckkkkkkkkkkkkcc ................',
  // cursors
  move: 'b............... bb.............. bcb............. bccb............ bcccb........... bccccb.......... bcccccb......... bccccccb........ bcccccccb....... bccccbbbbb...... bccbccb......... bcb.bccb........ bb..bccb........ b....bccb....... .....bbb........ ................',
  hit: 'bb.............. brb............. brrb............ .brrb........... ..brrb.......... ...brrb......... ....brrb........ .....brrb..b.... ......brrbbb.... .......brbb..... ........bbdb.... .......bb.ddb... .......b...ddb.. ............ddb. .............bb. ................',
  aim: '.......rr....... .......rr....... ...rrrrrrrrrr... ..rr...rr...rr.. ..r....rr....r.. ..r..........r.. ..r..........r.. rrrr...bb...rrrr rrrr...bb...rrrr ..r..........r.. ..r..........r.. ..r....rr....r.. ..rr...rr...rr.. ...rrrrrrrrrr... .......rr....... .......rr.......',
};
for (const k in ART) ART[k] = ART[k].split(' ');
const ICONO = { // which mark goes with each key, passive and vow
  sword: { KeyQ: 'tajo', KeyW: 'recortada', KeyE: 'quema', KeyR: 'diluvio', KeyD: 'galipote', KeyF: 'fria', pasiva: 'jumo', promesa: 'miguel' },
  archer: { KeyQ: 'tesis', KeyW: 'espanta', KeyE: 'barricada', KeyR: 'paro', KeyD: 'corrida', KeyF: 'greca', Space: 'recargar', pasiva: 'birrete', promesa: 'diploma' },
  heavy: { KeyQ: 'martinete', KeyW: 'gas', KeyE: 'tope', KeyR: 'cuerda', KeyD: 'bota', KeyF: 'plato', pasiva: 'aplauso', promesa: 'cinturon' },
  mage: { KeyQ: 'cadena', KeyW: 'sal', KeyE: 'altar', KeyR: 'despertar', KeyD: 'astral', KeyF: 'iman', pasiva: 'estrellas', promesa: 'piramide' },
};
function bitmap(rows, scale, back, cls) { // a mark as a canvas; back: an ink edge round it
  const c = document.createElement('canvas'), [l, d] = TONO[cls ? FICHAS[cls].color : 'gold'], ink = { ...INKS, c: l, k: d }; c.width = c.height = 16 * scale; const q = c.getContext('2d');
  if (back) { q.fillStyle = TINTA; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) rows.forEach((row, y) => [...row].forEach((k, x) => { if (ink[k]) q.fillRect(x * scale + ox * 2, y * scale + oy * 2, scale, scale); })); }
  rows.forEach((row, y) => [...row].forEach((k, x) => { if (ink[k]) { q.fillStyle = ink[k]; q.fillRect(x * scale, y * scale, scale, scale); } })); return c;
}
const iconos = {};
function icono(cls, que, x, y, lado, alpha = 1) { // the mark of a key ('KeyQ'), of the passive or of the vow
  const k = `${cls}|${que}`, c = iconos[k] || (iconos[k] = bitmap(ART[(ICONO[cls] || ICONO.sword)[que]] || ART.tajo, 1, false, cls)); g.save(); g.globalAlpha *= alpha; g.imageSmoothingEnabled = false; g.drawImage(c, x, y, lado, lado); g.restore();
}
const CURSORS = {}; let cursorNow = '';
function cursor(k, cls = me ? me.cls : 'sword') { // it wears the hero's flare
  const key = k + cls; if (key === cursorNow) return; cursorNow = key; stage.style.cursor = CURSORS[key] || (CURSORS[key] = `url(${bitmap(ART[k], 2, true, cls).toDataURL()}) ${k === 'aim' ? '15 15' : '1 1'}, crosshair`);
}

// ---- Frames: the ink panel, the typed sheet and the holy card clipped to it ----------------------------
const tinte = (h, a) => (rgba(h) & 0xffffff | Math.round(a * 255) << 24) >>> 0;
const caja = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function plate(x, y, w, h, alpha = 0.93, c = acento) { // a double rule, cut corners and a small flower in each
  pon(puntos(`plate${w}|${h}|${alpha}|${c}`, w, h, (p, cols, rows) => {
    const A = rgba(c), T = tinte(TINTA, alpha), T2 = tinte(TINTA2, alpha), M = rgba(MALVA), put = (i, j, v) => { p[j * cols + i] = v; };
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const dx = Math.min(i, cols - 1 - i), dy = Math.min(j, rows - 1 - j), e = Math.min(dx, dy), k = dx + dy; if (k < 3) continue;
      put(i, j, e === 0 || k === 3 ? A : e === 2 && k > 9 ? M : e > 2 && bayer(i, j) < 0.42 - j / rows * 0.6 ? T2 : T); }
    for (const a of [4, cols - 5]) for (const b of [4, rows - 5]) for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) put(a + u, b + v, u || v ? A : rgba(ORO));
  }), x, y);
}
const mota = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
const mancha = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(mota(i, j), mota(i + 1, j), u), lerp(mota(i, j + 1), mota(i + 1, j + 1), u), v); };
function papel(x, y, w, h, taza = null) { // a sheet of the squad's file: aged at the edges, folded once, a coffee ring where somebody left the cup
  pon(puntos(`papel${w}|${h}|${taza}`, w + 8, h + 8, (p, cols, rows, u) => {
    const A = rgba(PAPEL), B = rgba(PAPEL2), S = tinte(TINTA, 0.6), cw = Math.round(w / u), ch = Math.round(h / u);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const e = Math.min(i, j, cw - 1 - i, ch - 1 - j), rough = mota(i >> 1, j >> 1) < 0.16 ? 1 : 0;
      if (e < rough) { if (i > 3 && j > 3 && i < cw + 4 && j < ch + 4) p[j * cols + i] = S; continue; }
      let t = Math.max(0, 1 - e / 13) * 0.62 + (mancha(i / 24, j / 24) - 0.62) * 1.1; if (Math.abs(j - Math.round(ch * 0.5)) < 1) t += 0.4;
      if (taza) { const d = Math.hypot(i - taza[0] / u, j - taza[1] / u) * u; if (d > 33 && d < 39) t += 0.75 * mancha(i / 7 + 9, j / 7) + 0.15; }
      p[j * cols + i] = bayer(i, j) < t ? B : A; }
  }), x, y);
}
function estampita(cls, x, y) { // 100 by 128: the lace, the arch with its rays, and the sign of what was promised
  const w = 100, h = 128;
  pon(puntos(`santo${cls}`, w, h, (p, cols, rows) => { const [l, d] = [tono(cls), tono(cls, 1)].map(rgba), C = rgba(CREMA), cx = cols / 2, cy = rows * 0.47, ax = cols / 2 - 7, ay = rows * 0.36;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const dx = Math.min(i, cols - 1 - i), dy = Math.min(j, rows - 1 - j), e = Math.min(dx, dy), a = dy < dx ? i : j, n = dy < dx ? cols : rows, s = n / Math.round(n / 6), q = Math.hypot((a + 0.5) % s - s / 2, e - 2.6);
      if (e < 3 && q > 3 || q < 0.9) continue; // scallops, each with its hole
      const u = i + 0.5 - cx, v = j + 0.5 - cy, arch = k => Math.abs(u) < ax + k && j < rows - 8 + k && (j > ay || Math.hypot(u, j - ay) < ax + k), ray = Math.sin(Math.atan2(v, u) * 14) > 0 ? 0.3 : 0;
      p[j * cols + i] = arch(0) ? (bayer(i, j) < 1.05 - Math.hypot(u, v) / rows * 1.9 - ray ? l : d) : arch(1.6) ? d : C; }
  }), x, y);
  const s = iconos[`s${cls}`] || (iconos[`s${cls}`] = bitmap(ART[(ICONO[cls] || ICONO.sword).promesa], 4, true, cls)); g.imageSmoothingEnabled = false; g.drawImage(s, x + w / 2 - 32, y + 28, 64, 64);
}
function sello(s, x, y, cap, c, giro = -0.1) { // a rubber stamp
  g.save(); g.translate(x, y); g.rotate(giro); g.globalAlpha *= 0.82; const w = rotuloW(s, cap) + cap * 1.5, h = cap * 2.3; g.strokeStyle = c; g.lineWidth = 3; g.strokeRect(-w / 2, -h / 2, w, h); g.lineWidth = 1; g.strokeRect(-w / 2 + 4.5, -h / 2 + 4.5, w - 9, h - 9); rotulo(s, 0, 0, cap, { c, edge: 0, fino: true }); g.restore();
}
function sombra(x, y, w, h, fuerza, borde = 60) { // dithered dark behind words: solid in the middle, gone at both ends
  pon(puntos(`sombra${w}|${h}|${fuerza}|${borde}`, w, h, (p, cols, rows, u) => { const T = tinte(TINTA, 0.94); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const e = Math.min(1, Math.min(i, cols - 1 - i) * u / borde), v = Math.min(1, Math.min(j, rows - 1 - j) / 4); if (bayer(i, j) < e * v * fuerza) p[j * cols + i] = T; } }), x, y);
}
function veil(a) { // night over the whole picture, in dots
  pon(puntos(`veil${a}`, W + 4, H + 4, (p, cols, rows) => { const T = tinte(TINTA, 0.96); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (bayer(i, j) < a) p[j * cols + i] = T; }), 0, 0);
}

// ---- What the HUD remembers between steps: what was lost, what came back, how a reload ended -------------
const hud = {};
function hudReset() { Object.assign(hud, { v: 1, fantasma: 1, espera: 0, cd: {}, brillo: {}, tope: {}, veloz: 0, velozT: 0, jumo: 0, jumoT: 0, presion: 0, novena: 0, gratis: false, sube: 0, revienta: 0, avisa: 0, rec: null, fin: null, tiembla: 0 }); }
hudReset();
function hudStep(dt) {
  const m = me, h = hud, v = clamp(state.hp / maxVida(), 0, 1), R = m.recarga || null; for (const k of ['sube', 'revienta', 'avisa', 'tiembla']) h[k] = Math.max(0, h[k] - dt);
  if (v < h.v - 0.001) h.espera = 0.4; h.v = v; h.espera -= dt; if (h.espera <= 0) h.fantasma -= dt * 0.8; h.fantasma = Math.max(v, h.fantasma);
  for (const c in m.cd) { if (h.cd[c] > 0 && m.cd[c] <= 0) h.brillo[c] = 0.4; h.cd[c] = m.cd[c]; h.brillo[c] = Math.max(0, (h.brillo[c] || 0) - dt); }
  if (h.rec && !R) { h.fin = { t: 0, ok: (m.veloz || 0) > h.veloz || (m.velozT || 0) > h.velozT + 0.1 }; } // the reload ended: on the mark, or just in time
  if (R && R.fallo && !(h.rec && h.rec.fallo)) h.tiembla = 0.4; h.rec = R && { fallo: R.fallo }; if (h.fin && (h.fin.t += dt) > 0.6) h.fin = null;
  for (const k of ['velozT', 'jumoT']) { if ((m[k] || 0) > h[k] + 0.05) h.tope[k] = m[k]; h[k] = m[k] || 0; }
  for (const k of ['veloz', 'jumo', 'novena']) { if ((m[k] || 0) > h[k]) h.sube = 0.5; h[k] = m[k] || 0; }
  if (m.gratis && !h.gratis) h.avisa = 1.4; if (h.gratis && !m.gratis) horde.did.gratis = true; h.gratis = !!m.gratis;
  if (h.presion > 80 && (m.presion || 0) < 40) { h.revienta = 0.7; horde.did.ovacion = true; } h.presion = m.presion || 0;
}

// ---- The medal of each passive, left of the keys: jumo, reload, ovation, testimonies ---------------------
const CUENTAS = { // small marks for counting: bottles, soles, bubbles
  botella: ['..11..', '..11..', '.1111.', '.1111.', '111111', '122221', '122221', '111111', '111111', '111111', '.1111.'],
  suela: ['.111...', '11111..', '111111.', '111111.', '.11111.', '..1111.', '...111.', '..1111.', '.11111.', '.11111.', '..111..'],
  globo: ['.111.', '11111', '11111', '.111.', '.1...'],
};
const APAGADO = '#3b2a72';
function medalla(x, y) { // x, y: the centre. Read at a glance: a ring for the time left, marks for the charges
  const m = me, c = m.cls, R = 50, l = tono(c), n = { sword: m.jumo, archer: m.veloz, heavy: m.presion, mage: m.novena }[c] || 0;
  const t = c === 'sword' ? (m.jumoT || 0) / (hud.tope.jumoT || 1) : c === 'archer' ? (m.velozT || 0) / (hud.tope.velozT || 1) : c === 'heavy' ? n / 100   : n / 9, q = Math.round(clamp(t, 0, 1) * 40);
  const pide = typeof novenaPide === 'function' ? novenaPide() : 9, full = c === 'heavy' ? q > 35 : c === 'mage' ? !!m.gratis : n >= 3, hot = full && Math.floor(fxs.time * 8) % 2 === 1, sh = c === 'heavy' && n > 75 ? Math.sin(fxs.time * 60) * (n - 75) / 14 : 0;
  pon(puntos(`med${c}|${pide}|${q}|${c === 'heavy' ? 0 : n}|${hot}|${full}`, R * 2, R * 2, (p, cols, rows) => {
    const r0 = cols / 2, A = rgba(l), T = rgba(TINTA), T2 = rgba(TINTA2), M = rgba(MALVA), G = rgba(ORO), C = rgba(CREMA), O = rgba(APAGADO), put = (i, j, v) => { i = Math.round(i); j = Math.round(j); if (i >= 0 && j >= 0 && i < cols && j < rows) p[j * cols + i] = v; };
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = i + 0.5 - r0, b = j + 0.5 - r0, r = Math.hypot(a, b); if (r > r0) continue;
      const th = (Math.atan2(a, -b) / TAU + 1) % 1, z = ((th + 0.5) % 1 - 0.14) / 0.72, dial = z >= 0 && z <= 1; // th: from the top, clockwise; z: along the gauge
      let v = r > r0 - 1 ? T : r > r0 - 2 ? (hot ? C : A) : r > r0 - 3 ? T : bayer(i, j) < 0.36 - b / rows * 0.7 ? T2 : T;
      if (c === 'heavy' && dial) { if (r < r0 - 4 && r > r0 - 9) v = z <= q / 40 ? (z > 0.8 ? G : A) : z > 0.8 ? rgba('#7a5510') : O; else if (r < r0 - 10 && r > r0 - 12 && (z * 10) % 1 < 0.14) v = M; }
      if ((c === 'sword' || c === 'archer') && r < r0 - 4 && r > r0 - 7) v = n && th <= q / 40 ? A : O;
      p[j * cols + i] = v; }
    const dib = (dibujo, x0, y0, on, two) => dibujo.forEach((s, b) => [...s].forEach((ch, a) => { if (ch !== '.') put(x0 + a, y0 + b, ch === '2' ? two : on); }));
    if (c === 'sword') for (let k = 0; k < 3; k++) dib(CUENTAS.botella, r0 - 11 + k * 8, r0 - 6 + (k === 1 ? -1 : 1), k < n ? rgba(INKS.v) : rgba('#33286e'), k < n ? C : rgba('#241c55'));
    if (c === 'archer') for (let k = 0; k < 3; k++) dib(CUENTAS.suela, r0 - 12 + k * 8.5, r0 - 6 + (k === 1 ? -2 : 1), k < n ? A : rgba('#33286e'));
    if (c === 'mage') for (let k = 0; k < pide; k++) { const a = k / pide * TAU; dib(CUENTAS.globo, r0 + Math.sin(a) * (r0 - 7) - 2.5, r0 - Math.cos(a) * (r0 - 7) - 2.5, full ? (hot ? C : G) : k < n ? A : O); }
    if (c === 'heavy') { const a = (0.64 + q / 40 * 0.72) * TAU; for (let k = -3; k < r0 - 8; k += 0.5) for (const s of k < r0 - 14 ? [-0.8, 0, 0.8] : [0]) put(r0 + Math.sin(a) * k + Math.cos(a) * s - 0.5, r0 - Math.cos(a) * k + Math.sin(a) * s - 0.5, C); for (let b = -2; b < 2; b++) for (let e = -2; e < 2; e++) put(r0 + b, r0 + e, G); }
  }), x - R + sh, y - R);
  if (c === 'mage') icono(c, 'pasiva', x - 16, y - 16, 32, full ? 1 : 0.8);
  if (c === 'heavy') rotulo(String(Math.round(n)), x + sh, y + 33, 12, { c: hot ? ORO : CREMA });
  if (hud.sube > 0 || hud.revienta > 0) { const k = 1 - Math.max(hud.sube / 0.5, hud.revienta / 0.7); g.save(); g.globalAlpha *= 1 - k; g.strokeStyle = l; g.lineWidth = 5 * (1 - k) + 1; g.beginPath(); g.arc(x, y, R + k * 22, 0, TAU); g.stroke(); g.restore(); }
}
const CONTADOR = { // the line under the medal
  sword: () => (me.jumo ? `jumo · ${Math.ceil(me.jumoT || 0)} s` : 'jumo'), archer: () => (me.veloz ? `corre · ${Math.ceil(me.velozT || 0)} s` : 'corre'),
  heavy: () => 'ovación', mage: () => (me.gratis ? '¡gratis!' : `${me.novena || 0} de ${typeof novenaPide === 'function' ? novenaPide() : 9}`),
};

// ---- The student's bolts and his reload, at his feet: played without looking away from the horde ----------
function pista(x, y, w, h, R, salto) { // the reload as a track: what has run, the golden mark, the runner
  const k = clamp(R.t / R.dur, 0, 1), mal = R.fallo, dentro = !mal && k >= R.a && k <= R.b, hz = dentro ? h + salto : h, a = x + w * R.a, z = w * (R.b - R.a), mx = x + w * k, q = salto / 2 + 3;
  caja(x, y - h / 2, w, h, '#241c55'); caja(x, y - h / 2, w * k, h, mal ? '#4a4085' : '#5a4fae');
  caja(a - 2, y - hz / 2 - 2, z + 4, hz + 4, TINTA); caja(a, y - hz / 2, z, hz, mal ? '#6b5a8c' : dentro ? '#fff3a6' : ORO); if (!mal && !dentro) caja(a, y - hz / 2, z, 3, '#fff3a6');
  if (mal) { g.strokeStyle = CREMA; g.lineWidth = 3; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(a + z / 2 - 7, y - 7 * s); g.lineTo(a + z / 2 + 7, y + 7 * s); } g.stroke(); }
  caja(mx - 5, y - h / 2 - q, 10, h + q * 2, TINTA); caja(mx - 2.5, y - h / 2 - q + 2, 5, h + q * 2 - 4, mal ? LILA : '#ffffff'); return dentro;
}
function dibujarRecarga() {
  const s = worldToHud(lerp(me.px, me.x, ALPHA), 0, lerp(me.pz, me.z, ALPHA)), x = Math.round(s.x), y = Math.round(s.y + 36), R = me.recarga, l = tono(me.cls), n = me.cargador || 6, b = me.balas ?? n, w = 168;
  if (hud.fin) { const k = hud.fin.t / 0.6; g.save(); g.globalAlpha *= 1 - k; // how the last one ended
    if (hud.fin.ok) { const h = 20 + k * 30, e = k * 56; caja(x - w / 2 - e, y - h / 2, w + e * 2, h * (1 - k * 0.6), k < 0.25 ? '#fffbe0' : ORO); g.strokeStyle = '#fff3a6'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y - 34, 46 + k * 80, 24 + k * 40, 0, 0, TAU); g.stroke(); } else caja(x - w / 2, y - 7, w, 14, MALVA); g.restore(); }
  if (R) { const x0 = x - w / 2 + (R.fallo ? Math.sin(fxs.time * 70) * hud.tiembla * 14 : 0); caja(x0 - 4, y - 11, w + 8, 22, TINTA); caja(x0 - 2, y - 9, w + 4, 18, R.fallo ? MALVA : CREMA);
    const dentro = pista(x0, y, w, 14, R, 12); if (!R.fallo && (dentro || !horde.did.perfecta)) { g.font = `bold 16px ${FONT}`; tecla('Espacio', x - (g.measureText('Espacio').width + 13) / 2, y + 37, 16, dentro ? '#fff3a6' : l); } }
  else if (!hud.fin) { const paso = Math.min(13, 150 / n), x0 = x - (n - 1) * paso / 2, poco = b <= n / 3 && Math.floor(fxs.time * 7) % 2; // the bolts left: one tick each
    for (let i = 0; i < n; i++) { const u = x0 + i * paso; caja(u - 4, y - 10, 8, 21, TINTA); caja(u - 2, y - 8, 4, 17, i < b ? (poco ? '#fff3a6' : CREMA) : '#4a4085'); if (i < b) caja(u - 2, y - 8, 4, 5, l); } }
  if (me.veloz) for (let i = 0; i < 3; i++) suela(x - 25 + i * 18, y + (R ? 54 : 16), i < me.veloz); // the light feet he has earned
}
function suela(x, y, on) {
  const l = tono(me.cls); pon(puntos(`suela${on}|${l}`, 18, 26, (p, cols) => { for (const [k, dx, dy] of [[TINTA, 0, 1], [TINTA, 2, 1], [TINTA, 1, 0], [TINTA, 1, 2], [on ? l : '#4a4085', 1, 1]]) CUENTAS.suela.forEach((q, j) => [...q].forEach((ch, a) => { if (ch === '1' && a + dx < cols) p[(j + dy) * cols + a + dx] = rgba(k); })); }), x, y);
}

// ---- The HUD, laid out like League's ---------------------------------------------------------------------
const colorFoe = f => f.hex || (typeof colorDe === 'function' && colorDe(f)) || PELIGRO;
function ranura(code, x, y) { // one key: its mark, what is left to wait, its letter
  const s = SKILLS[code], cd = me.cd[code] || 0, gratis = me.gratis && 'QWER'.includes(code[3]), lista = cd <= 0 || gratis, f = (hud.brillo[code] || 0) / 0.4, L = 52, espera = s && s.cd ? s.cd() * (me.mods.enfria || 1) : 1;
  caja(x, y, L, L, '#191245'); icono(me.cls, code, x + 2, y + 2, 48, lista ? 1 : 0.4);
  if (!lista) { const k = Math.ceil(clamp(cd / espera, 0, 1) * 26); pon(puntos(`cd${k}`, L, L, (p, cols, rows) => { const T = tinte(TINTA, 0.92), n = Math.round(k / 26 * rows); for (let j = 0; j < n; j++) for (let i = 0; i < cols; i++) if (bayer(i, j) < 0.62 || j === n - 1) p[j * cols + i] = j === n - 1 ? rgba(MALVA) : T; }), x, y); }
  if (f > 0) { g.save(); g.globalAlpha *= f; caja(x, y, L, L, tono(me.cls)); g.strokeStyle = CREMA; g.lineWidth = 3; const e = (1 - f) * 9; g.strokeRect(x - e, y - e, L + e * 2, L + e * 2); g.restore(); }
  g.strokeStyle = !lista ? MALVA : gratis && Math.floor(fxs.time * 6) % 2 ? CREMA : tono(me.cls); g.lineWidth = gratis ? 4 : 2; g.strokeRect(x + 1, y + 1, L - 2, L - 2);
  if (!lista) rotulo(cd > 9.95 ? String(Math.ceil(cd)) : cd.toFixed(1), x + L / 2, y + 22, 17); caja(x + L - 20, y + L - 19, 18, 17, TINTA); rotulo(s ? s.key : code[3], x + L - 11, y + L - 10.5, 11, { c: lista ? CREMA : LILA, edge: 0 });
}
function flecha(s, hex, k) { // on the rim of the picture, towards whoever is out of it
  const cx = W / 2, cy = H / 2 - 20, a = Math.atan2(s.y - cy, s.x - cx), q = Math.min(Math.abs((cx - 46) / Math.cos(a)), Math.abs((cy - 90) / Math.sin(a)));
  g.save(); g.translate(cx + Math.cos(a) * q, cy + Math.sin(a) * q); g.rotate(a); g.scale(k, k); for (const [c, d, e] of [[TINTA, 26, 20], [hex, 18, 13]]) { g.fillStyle = c; g.beginPath(); g.moveTo(d, 0); g.lineTo(e === 20 ? -15 : -10, -e); g.lineTo(e === 20 ? -15 : -10, e); g.fill(); } g.restore();
}
function dibujarRonda() { // where in the night he is, how many are left, how many plates he is still trusted for
  const R = ronda, r = R.limpia && !state.won; text(`Nivel ${nivelActual.n} · ${nivelActual.nombre}`, W / 2, 18, 17, LILA); rotulo(`Ronda ${R.n} de ${R.de}`, W / 2, 46, 24, { c2: R.n === R.de ? ORO : '' });
  if (r) text(R.n < R.de ? `Respiro: ${Math.ceil(R.pausa)}` : 'Se baja', W / 2, 79, 18, ORO); else if (!state.won) text(R.faltan === 1 ? 'Queda 1' : `Quedan ${R.faltan}`, W / 2, 79, 18, CREMA);
  for (let i = 0; i < jornada.revivir; i++) icono('heavy', 'KeyF', 32 + i * 34, 86, 30, i < state.vidas ? 1 : 0.22); if (jornada.revivir) text(state.vidas ? 'platos fiados' : 'nadie te fía ya', 40 + jornada.revivir * 34, 104, 16, LILA, 'left');
  if (r && !banner) { plate(W / 2 - 250, 100, 500, 84, 0.92, ORO); rotulo('Ronda limpia', W / 2, 124, 17, { c: ORO, edge: 0 }); text(`${R.almas} almas en ${mmss(R.dura)}   ·   mejor racha ×${state.best}`, W / 2, 158, 18, CREMA, 'center', false); }
  const lim = medida(), dx = lim - Math.abs(me.x), dz = lim - Math.abs(me.z), d = Math.min(dx, dz); // the end of the level: said where it is
  if (d < AVISO_LIMITE) { const x = dx < dz ? Math.sign(me.x) : 0, z = x ? 0 : Math.sign(me.z), a = worldToHud(me.x + x * 5, 1, me.z + z * 5), b = worldToHud(me.x, 1, me.z), l = Math.hypot(a.x - b.x, a.y - b.y) || 1, u = (a.x - b.x) / l, v = (a.y - b.y) / l, cx = clamp(b.x + u * 330, 190, W - 190), cy = clamp(b.y + v * 190, 210, H - 200), k = 0.55 + 0.45 * Math.abs(Math.sin(fxs.time * 5)); g.save(); g.globalAlpha *= clamp((AVISO_LIMITE - d) / 1.5, 0, 1);
    sombra(cx - 190, cy - 17, 380, 60, 1.1, 40); const [f1, f2] = voz('limite', 'Fin del terreno', 'Por aquí no se sale'); letrero(f1, cx, cy, 16, 330, { c: ORO }); text(f2, cx, cy + 26, 16, CREMA); g.globalAlpha *= k; for (let i = 0; i < 3; i++) { const px = b.x + u * (90 + i * 26), py = b.y + v * (70 + i * 22), an = Math.atan2(v, u); g.save(); g.translate(px, py); g.rotate(an); g.strokeStyle = TINTA; g.lineWidth = 11; g.lineCap = 'round'; for (const c of [TINTA, ORO]) { g.strokeStyle = c; g.lineWidth = c === ORO ? 5 : 11; g.beginPath(); g.moveTo(-6, -16); g.lineTo(6, 0); g.lineTo(-6, 16); g.stroke(); } g.restore(); } g.restore(); }
}
function drawHUD() {
  g = ctx; const c = me.cls; acento = tono(c);
  const pocos = ronda.cola && !ronda.cola.length && ronda.faltan <= 8;
  for (const f of foes) { // life over what is worth watching; an arrow when it is out of the picture, and for the last ones of a round
    if (f.dead) continue; const s = worldToHud(lerp(f.px, f.x, ALPHA), f.k === 'b' ? 3 : 2.75, lerp(f.pz, f.z, ALPHA)), w = f.k === 'b' ? 92 : 58, hex = colorFoe(f), fuera = s.x < 20 || s.x > W - 20 || s.y < 70 || s.y > H - 130;
    if (fuera && (f.k === 'b' || pocos)) { flecha(s, f.st === 'wind' || f.st === 'charge' ? CREMA : hex, f.k === 'b' ? 1 : 0.85); continue; } if (fuera || f.hid || f.k === 'z' || f.rise > 0) continue;
    caja(s.x - w / 2 - 3, s.y - 3, w + 6, 13, TINTA); caja(s.x - w / 2, s.y, w, 7, '#4a0f2a'); caja(s.x - w / 2, s.y, w * clamp(f.hp / f.max, 0, 1), 7, hex);
  }
  for (const p of pops) { const s = worldToHud(p.x, p.y + p.t * 1.3, p.z), cap = p.size * 0.74 * (1 + 0.4 * Math.max(0, 1 - p.t * 9)); g.globalAlpha = clamp((0.95 - p.t) * 3.2, 0, 1); rotulo(typeof p.v === 'number' ? String(Math.round(p.v)) : p.v, s.x, s.y, cap, { c: p.tint, fino: true }); g.globalAlpha = 1; }
  const teclas = FICHAS[c].teclas, larga = 'Space' in teclas; if (larga && !horde.dying) dibujarRecarga();

  // the bar: the passive, the keys, then the life
  const bw = 432, bx = (W - bw) / 2, by = H - 116, hp = clamp(state.hp / maxVida(), 0, 1), low = hp < 0.3 && !state.won, pulso = Math.floor(fxs.time * 6) % 2;
  plate(bx, by, bw, 108, 0.93, low && pulso ? PELIGRO : acento); medalla(bx - 40, by + 48); text(CONTADOR[c](), bx - 40, by + 105, 16, hud.sube > 0 || me.gratis ? CREMA : LILA);
  const y = by + (larga ? 9 : 13); Object.keys(teclas).filter(k => k !== 'Space').forEach((code, i) => ranura(code, bx + 18 + i * 64 + (i > 3 ? 24 : 0), y));
  if (me.gratis) { const k = 1 + Math.max(0, hud.avisa - 1) * 0.8; sombra(bx + 16, by - 58, 248, 26, 1.2, 40); rotulo('la siguiente, gratis', bx + 140, by - 45, 13 * k, { c: pulso ? CREMA : acento, fino: true }); }
  if (larga) { const u = bx + 18, v = by + 72, R = me.recarga; caja(u, v - 8, 396, 17, '#191245'); if (R) pista(u, v, 396, 15, R, 0); g.strokeStyle = R ? CREMA : acento; g.lineWidth = 2; g.strokeRect(u + 1, v - 8, 394, 17); // the space bar is long, and it is the reload
    if (!R) { rotulo('espacio', u + 12, v + 0.5, 10, { align: 'left', edge: 0 }); text('recargar', u + 92, v + 1, 15, LILA, 'left', false, 'normal'); for (let i = 0, n = me.cargador || 6; i < n; i++) caja(u + 384 - (n - i) * Math.min(12, 180 / n), v - 5, 5, 11, i < (me.balas ?? n) ? acento : '#4a4085'); } }
  const lw = 396, lx = bx + 18, ly = by + (larga ? 84 : 75), lh = larga ? 17 : 21; caja(lx, ly, lw, lh, '#241c55'); if (hud.fantasma > hp) caja(lx, ly, lw * hud.fantasma, lh, CREMA); caja(lx, ly, lw * hp, lh, low ? (pulso ? '#ff7a8c' : PELIGRO) : acento); caja(lx, ly, lw * hp, 3, 'rgba(255,255,255,.55)');
  for (let i = 1; i < 10; i++) caja(lx + lw * i / 10 - 1, ly, 2, 6, TINTA); rotulo(`${Math.ceil(state.hp)} / ${maxVida()}`, W / 2, ly + lh / 2 + 1, larga ? 11 : 12);
  if (typeof dibujarNivel === 'function') { g.save(); dibujarNivel(); g.restore(); } if (typeof dibujarObjetos === 'function') { g.save(); dibujarObjetos(24, 640); g.restore(); }

  // the edges: souls, the night, the streak
  dibujarRonda();
  rotulo(String(state.kills), 32, 36, 26, { align: 'left', c2: acento }); text('almas devueltas', 34, 68, 17, LILA, 'left');
  if (state.streak > 4) { const p = clamp(horde.streakT / 2.6, 0, 1); rotulo(`racha ×${state.streak}`, W - 34, 36, 22, { c: ORO, align: 'right' }); caja(W - 188, 58, 154, 10, TINTA); caja(W - 186, 60, 150 * p, 6, ORO); }
  if (muted) keyLine('sin sonido [M]', W - 34, 92, 16, 'right', LILA);
  if (banner) { const a = clamp(Math.min(banner.t * 6, (banner.life - banner.t) * 2.5), 0, 1); g.globalAlpha = a; sombra(W / 2 - 520, 98, 1040, 88, 0.8, 380); letrero(banner.big, W / 2, 128, 30, 940); text(banner.small, W / 2, 166, 21, ORO); g.globalAlpha = 1; }
}

// ---- The national broadcast: Doctor Leoncio Fernán, spokesman, explains the game --------------------------
const CADENA = { // stands in for js/voces.js while it is not there
  intro: ['Pueblo dominicano: les habla el Doctor Leoncio Fernán, vocero de un Gobierno que, en rigor, ya no existe.', 'El mundo dejó de contestar hace once días. Nosotros, por prudencia, tampoco contestamos.', 'Hay algo debajo de la caña. Lo dicen los informes; los que bajaron a escribirlos no han vuelto a firmar.', 'Por eso les encomiendo la Encomienda: bajar, averiguar qué le pasa al mundo y, si se puede, subir.', 'Tres niveles, cuatro rondas en cada uno. El Estado, desde aquí, los acompaña con la palabra.'],
  pistas: {
    mover: 'Caminar, como bien decía un autor que no recuerdo, es la primera de las políticas públicas.', melee: 'El ciudadano de cerca recibe machete; el de lejos, plomo. Eso se llama equidad.', tajo: 'Una sola línea recta puede resolver lo que tres comisiones no han podido.',
    escopeta: 'El diálogo es fundamental. Y cuando el diálogo se agota, está la doble uve.', combo: 'Primero se crea la crisis; después se crea la solución. Es una metodología.', avanzar: 'Palante, siempre palante. Lo de atrás ya lo investigará quien corresponda.',
    recarga: 'La excelencia académica es cuestión de tiempo. Del tiempo exacto, para ser precisos.', cerveza: 'El Gobierno no recomienda el consumo de alcohol. El Gobierno tampoco ha pasado una noche ahí abajo.', ovacion: 'El aplauso del pueblo es un recurso renovable. Yo mismo lo he medido.',
    testimonios: 'Nueve personas satisfechas no pueden estar equivocadas. Es estadística.', aros: 'La transparencia es un pilar de esta administración: aquí se ve por dónde se pega.', cartas: 'Todo servidor público asciende. En su caso, por méritos; tómelo como una novedad.', final: 'Resistan hasta el amanecer. La nación les pagará con una calle a su nombre.', teclas: 'Señalar es gobernar. Señalen, y el resto se resuelve solo.',
  },
  derrota: ['Cayó en el cumplimiento de un deber que todavía estamos redactando.', 'La patria no olvida a sus héroes. A veces los traspapela.'], victoria: ['Amaneció. El Gobierno se adjudica, con humildad, la salida del sol.', 'Una noche menos. Ya hay una comisión estudiando la siguiente.'],
  interrupciones: ['Interrumpimos este combate para informar de que todo está bajo control.', 'Las cifras son alentadoras. No me pregunten cuáles.'],
};
const vocero = k => { const v = typeof VOCES !== 'undefined' && VOCES.gobierno || {}; return v[k] || CADENA[k]; };
const diceDe = id => (vocero('pistas') || {})[id] || CADENA.pistas[id] || '';
const uno = l => l[Math.floor(vr() * l.length) % l.length];

const tele = { t: 0, frase: '', n: 0, espera: 0, boca: 0, ruido: 0, sorbo: 0 }; // the set: what he is saying and how far he has got
function teleDi(frase, ruido = 0.35) { Object.assign(tele, { frase: frase || '', n: 0, espera: 0.25, boca: 0, ruido, dedo: 1.2 }); if (ruido) sfx.estatica(); }
const hablando = () => tele.n < tele.frase.length;
function teleStep(dt) {
  const T = tele; T.t += dt; T.ruido = Math.max(0, T.ruido - dt); T.boca = Math.max(0, T.boca - dt); T.dedo = Math.max(0, (T.dedo || 0) - dt); if (!T.ruido && Math.floor(T.t * 60) % 397 === 0) T.ruido = 0.14; // the signal comes and goes
  if (!hablando()) return; T.espera -= dt;
  while (T.espera <= 0 && hablando()) { const ch = T.frase[T.n++], v = 'aeiouáéíóúü'.indexOf(ch.toLowerCase()); T.espera += 0.034; // slow, like somebody who is being recorded
    if (v >= 0 && T.boca <= 0.02) { T.boca = 0.11; T.abre = 'aeoáéó'.includes(ch.toLowerCase()) ? 2 : 1; sfx.habla(v % 5, T.n / T.frase.length); }
    if (',;:'.includes(ch)) { T.espera += 0.24; T.dedo = 0.7; } else if ('.!?…'.includes(ch)) { T.espera += 0.42; T.dedo = 1; } }
}
sfx.habla = (v, k) => { const f = 104 - k * 14 + v * 5; tone(f, 0.1, 'sawtooth', 0.075, f * 0.9); tone(380 + v * 95, 0.075, 'triangle', 0.07, 330 + v * 60); hiss(0.05, 'bandpass', 1500, 1100, 0.045, 3); }; // a low murmur on a small radio, no words
sfx.estatica = () => { hiss(0.32, 'bandpass', 2600, 1700, 0.16, 0.7); tone(1000, 0.05, 'sine', 0.05); };

const ANCHO_TV = 48;
function vozPintada(boca, ojos, dedo) { // his portrait, 48 by 48: a caricature of a type, not of a person
  return guarda(`voc${boca}${ojos}${dedo}`, () => { const c = document.createElement('canvas'); c.width = c.height = ANCHO_TV; const q = c.getContext('2d'), R = (x, y, w, h, k) => { q.fillStyle = k; q.fillRect(x, y, w, h); };
    const O = (cx, cy, rx, ry, k, k2, lado = 0) => { for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) { const a = (i + 0.5 - cx) / rx, b = (j + 0.5 - cy) / ry; if (a * a + b * b <= 1) R(i, j, 1, 1, k2 && bayer(i, j) < (a * lado + b * 0.35) * 1.1 - 0.12 ? k2 : k); } };
    for (let j = 0; j < 48; j++) for (let i = 0; i < 48; i++) R(i, j, 1, 1, bayer(i, j) < 0.5 - Math.hypot(i - 24, j - 18) / 60 ? '#2b5f8f' : '#173a6b'); // the office
    for (let s = 0; s < 3; s++) { const y = 3 + s * 11; for (let i = 0, x = 0; x < 13; i++) { const w = 1 + Math.floor(mota(i, s) * 2.6), h = 7 + Math.floor(mota(s, i) * 3); R(x, y + 10 - h, w, h, ['#d9a441', '#2f8f6b', '#f0dcae', '#8a5fd0', '#c98a4a', '#3f7fd0'][Math.floor(mota(i + 3, s + 5) * 6)]); if (w > 1) R(x, y + 12 - h, w, 1, '#1a1540'); x += w; } R(0, y + 10, 13, 1, '#6b4326'); } // books nobody has opened
    R(37, 2, 1, 40, '#d9a441'); R(36, 1, 3, 1, '#fff3a6'); for (let j = 0; j < 17; j++) for (let i = 0; i < 10; i++) { const y = 4 + j + Math.round(Math.sin(i * 0.8) * 1); R(38 + i, y, 1, 1, j < 6 ? '#19b3a6' : j < 11 ? '#fff3da' : '#ffc83d'); } R(42, 11, 2, 4, '#17662c'); R(41, 12, 4, 1, '#17662c'); // a flag of no country
    O(24, 52, 19, 16, '#232063', '#15123f', 0.8); R(19, 36, 10, 12, '#fff3da'); for (let j = 0; j < 12; j++) { R(16 + Math.floor(j / 3), 36 + j, 4, 1, '#34308a'); R(28 - Math.floor(j / 3), 36 + j, 4, 1, '#2a2676'); } R(23, 38, 3, 2, '#0fa08f'); R(23, 40, 2, 8, '#19b3a6'); R(24, 42, 1, 1, '#ffc83d'); R(23, 45, 1, 1, '#ffc83d'); // suit and tie
    R(20, 31, 8, 7, '#8f5a36'); R(20, 31, 5, 5, '#a86d43'); O(14.5, 21.5, 2, 3.2, '#a86d43'); O(33.5, 21.5, 2, 3.2, '#8f5a36'); O(24, 20.5, 9.6, 12.4, '#bf8455', '#94603a', 0.75); O(24, 26.4, 8.4, 7.6, '#bf8455', '#94603a', 0.75); // neck, ears, face, jaw
    O(24, 10.5, 9.4, 5, '#d5d1ea', '#a7a1cc', 0.6); R(14, 11, 2, 8, '#c4bfe0'); R(32, 11, 2, 8, '#8f89bd'); O(24, 14.5, 7.4, 4.4, '#c98d5c'); R(19, 12, 9, 1, '#b07848'); // short grey hair, a high forehead
    R(17, 16, 5, 1, '#8b86ad'); R(26, 16, 5, 1, '#77729c'); // brows
    for (const x of [16, 26]) { R(x, 18, 7, 5, '#1a1540'); R(x + 1, 19, 5, 3, ojos ? '#e6f5ff' : '#bf8455'); if (ojos) { R(x + 2 + (dedo ? 1 : 0), 19, 2, 2, '#1a1540'); R(x + 1, 19, 1, 1, '#ffffff'); } else R(x + 1, 21, 5, 1, '#8f5a36'); } R(23, 19, 3, 1, '#1a1540'); R(14, 19, 2, 1, '#1a1540'); R(33, 19, 1, 1, '#1a1540'); // glasses
    R(23, 21, 2, 5, '#c98d5c'); R(25, 22, 1, 4, '#94603a'); R(22, 25, 4, 1, '#8a5532'); // nose
    R(19, 27, 10, 2, '#3b3560'); R(18, 28, 2, 1, '#3b3560'); R(28, 28, 2, 1, '#3b3560'); R(20, 27, 3, 1, '#7d77a3'); R(26, 27, 2, 1, '#7d77a3'); // moustache
    if (boca === 0) R(21, 30, 6, 1, '#6e3134'); else { R(20, 29, 8, boca + 2, '#4a1730'); R(21, 29, 6, 1, '#fff3da'); R(21, 31 + boca - 1, 6, 1, '#b5606a'); } R(21, 33, 6, 1, '#a2683f');
    if (dedo) { const u = dedo === 2 ? 1 : 0; R(5, 41, 9, 7, '#232063'); R(5, 40, 9, 2, '#fff3da'); O(9.5, 36.5, 4.6, 4, '#bf8455', '#94603a', 0.8); R(8 + u, 24 + u, 3, 11, '#bf8455'); R(10 + u, 25 + u, 1, 10, '#94603a'); R(8 + u, 24 + u, 2, 2, '#e3ae80'); R(6, 36, 7, 1, '#94603a'); R(6, 38, 7, 1, '#94603a'); } // the finger that explains
    return c; });
}
function pantalla(x, y, k) { // the tube: k units a dot, scan lines, and the signal when it tears
  const T = tele, parp = Math.floor(T.t * 60) % 190 > 7 ? 1 : 0, c = vozPintada(T.boca > 0 ? T.abre || 1 : 0, parp, T.dedo > 0 ? 1 + Math.floor(T.t * 5) % 2 : 0), L = ANCHO_TV * k; g.imageSmoothingEnabled = false;
  if (T.ruido > 0) { for (let j = 0; j < 48; j += 3) { const o = Math.round((mota(j, Math.floor(T.t * 30)) - 0.5) * 14 * Math.min(1, T.ruido * 5)); g.drawImage(c, 0, j, 48, 3, x + o * k, y + j * k, L, 3 * k); }
    const m = Math.floor(T.t * 24) % 4, a = T.ruido > 0.2 ? 0.75 : 0.28; pon(puntos(`nieve${m}|${a}|${L}`, L, L, (p, cols, rows) => { for (let i = 0; i < p.length; i++) { const v = mota(i % cols + m * 71, Math.floor(i / cols) + m * 13); if (v < a) p[i] = rgba(v < a * 0.45 ? CREMA : v < a * 0.75 ? MALVA : TINTA); } }), x, y); }
  else g.drawImage(c, x, y, L, L);
  pon(puntos(`barrido${L}`, L, L, (p, cols, rows, u) => { const T0 = tinte(TINTA, 0.26), n = Math.max(2, Math.round(k / u) * 2); for (let j = 0; j < rows; j++) if (j % n === 0) for (let i = 0; i < cols; i++) p[j * cols + i] = T0; }), x, y);
}
function renglonesTecla(s, w, size) { // an instruction with its keys, cut into lines that fit
  const out = []; let l = ''; const wide = t => { g.font = `bold ${size}px ${FONT}`; let n = 0; for (const b of t.split(/(\[[^\]]+\])/).filter(Boolean)) n += b[0] === '[' ? Math.max(size * 1.5, g.measureText(b.slice(1, -1)).width + size * 0.8) + 4 : g.measureText(b).width; return n; };
  for (const p of s.match(/\[[^\]]+\]\S*|\S+/g)) { const t = l ? l + ' ' + p : p; if (l && wide(t) > w) { out.push(l); l = p; } else l = t; } out.push(l); return out;
}
function recuadro(orden, hecho = 0) { // bottom right: he talks; below, large and plain, what to press
  const w = 384, x = W - 20 - w, ls = orden ? renglonesTecla(orden, w - 32, 20) : []; let size = 16; while (size > 14 && renglones(tele.frase, w - 144, size, 'italic').length > 5) size--;
  const todo = renglones(tele.frase, w - 144, size, 'italic'), mas = Math.max(0, todo.length - 5) * size * 1.24, h = Math.ceil(142 + mas + ls.length * 33), y = H - 12 - h, pie = y + 136 + mas; let n = tele.n; // the lines are cut once, so words never jump as he types; a long speech makes the box taller
  plate(x, y, w, h, 0.95, hecho ? CREMA : ORO); caja(x + 12, y + 10, 10, 10, Math.floor(tele.t * 1.6) % 2 ? PELIGRO : '#5a1030'); rotulo('Gobierno Dominicano', x + 30, y + 16, 12, { align: 'left', c: ORO, edge: 0 }); rotulo('en cadena', x + w - 14, y + 16, 10, { align: 'right', c: LILA, edge: 0 });
  caja(x + 12, y + 28, 102, 102, '#4a4085'); caja(x + 14, y + 30, 98, 98, TINTA); pantalla(x + 15, y + 31, 2);
  todo.forEach((l, i) => { const t = l.slice(0, Math.max(0, n)); n -= l.length + 1; if (t) text(t, x + 128, y + 42 + i * size * 1.24 + Math.max(0, 5 - todo.length) * 5, size, '#e9e2ff', 'left', false, 'italic'); });
  if (ls.length) caja(x + 12, pie, w - 24, 1.5, MALVA); ls.forEach((l, i) => keyLine(l, x + 18, pie + 22 + i * 33, 20, 'left', hecho ? ORO : CREMA, false)); if (hecho) { g.strokeStyle = ORO; g.lineWidth = 5; g.beginPath(); g.moveTo(x + w - 40, pie + 20); g.lineTo(x + w - 31, pie + 30); g.lineTo(x + w - 15, pie + 8); g.stroke(); }
}

// ---- The first minutes: what is taught, and when it is learnt ----------------------------------------------
const PISTAS = {
  mover: ['[Clic derecho] en el suelo: camina', d => d.move], melee: ['De cerca pega solo. De lejos, dispara solo', d => d.cut && d.tiro], cartas: ['Cada alma da experiencia. Al subir de nivel, elige una carta', d => d.nivel],
  tajo: ['Apunta con el ratón y pulsa [Q]: atraviesa la fila', d => d.KeyQ], escopeta: ['[W]: escopetazo que los manda a volar', d => d.KeyW], combo: ['[E] prende fuego. Dispárale con [W] y revienta', d => d.combo], cerveza: ['[F]: una bien fría. Cura y sube el jumo', d => d.KeyF],
  recarga: ['[Espacio] recarga. Otra vez en la marca dorada: corres más', d => d.perfecta], ovacion: ['Pega y aguanta: sube la ovación. Llena, revienta sola', d => d.ovacion], testimonios: ['Nueve almas y la siguiente tecla sale gratis', d => d.gratis], teclas: ['[Q] [W] [E] van hacia donde apunta el ratón', d => d.KeyQ && d.KeyW && d.KeyE],
  avanzar: ['[A] y clic: avanza pegando a todo lo que encuentre', d => d.amove], aros: ['El aro de color es donde entra el golpe. [H] lo apaga y lo enciende', d => d.KeyH], final: ['[D] esquiva · [R] la definitiva. Limpia cuatro rondas y bajas', d => d.KeyR && d.KeyD],
};
const LECCION = { sword: ['mover', 'melee', 'tajo', 'cartas', 'escopeta', 'combo', 'cerveza', 'avanzar', 'aros', 'final'], archer: ['mover', 'melee', 'recarga', 'cartas', 'teclas', 'avanzar', 'aros', 'final'], heavy: ['mover', 'melee', 'teclas', 'cartas', 'ovacion', 'avanzar', 'aros', 'final'], mage: ['mover', 'melee', 'teclas', 'cartas', 'testimonios', 'avanzar', 'aros', 'final'] };

// ---- The character sheet: a file of the squad, typed, stamped, with what he promised clipped to it ---------
const MEDIDAS = [['Vida', 'hp', 0], ['Velocidad', 'speed', 1], ['Golpe de cerca', 'melee_damage', 0], ['Alcance del tiro', 'shot_range', 1]];
const dato = (cls, k) => tune[`${CLASES[cls]}_${k}`];
function ajusta(s, w, size, lineas, weight = 'normal', fam = FONT) { while (size > 14 && renglones(s, w, size, weight, fam).length > lineas) size -= 0.5; return size; } // the largest size that fits in so many lines
function bloque(s, x, y, w, size, lineas, o = {}) { const z = ajusta(s, w, size, lineas, o.weight, o.fam); return parrafo(s, x, y, w, z, { c: SEPIA, lh: 1.24, ...o }); }
function expediente(cls, x, y) { // 600 by 684, painted once for each hero
  extiende(lienzo(`exp${cls}`, 612, 696, () => { const f = FICHAS[cls], d = tono(cls, 1), n = HEROES.indexOf(cls) + 1, raya = v => { for (let i = 40; i < 576; i += 8) caja(i, v, 5, 2, '#b99a6a'); }, L = 40;
    papel(0, 0, 600, 684, [532, 640]); for (const v of [118, 342, 566]) { g.fillStyle = TINTA; g.beginPath(); g.arc(17, v, 7, 0, TAU); g.fill(); g.strokeStyle = '#d2b27c'; g.lineWidth = 2; g.stroke(); }
    text(`La Encomienda · expediente ${n} de ${HEROES.length}`, L, 30, 15, '#6b4f3a', 'left', false, 'bold', MAQUINA); rotulo(f.clase, L, 58, 15, { align: 'left', c: d, edge: 0 }); letrero(f.nombre, L - 2, 90, 34, 420, { align: 'left', c: SEPIA, c2: d, edge: 0 });
    bloque(f.apodo, L, 126, 420, 20, 1, { c: d, weight: 'italic bold' }); let v = bloque(`«${f.frase}»`, L, 152, 420, 18, 2, { weight: 'italic' }); bloque(f.lore, L, Math.max(v, 176) + 6, 420, 15.5, 4, { weight: 'bold', fam: MAQUINA, c: '#3d2a44', lh: 1.2 });
    estampita(cls, 478, 24); g.save(); g.translate(528, 24); g.rotate(-0.06); g.globalAlpha = 0.8; caja(-24, -9, 48, 18, '#d8c79a'); g.restore(); text('Promesa', 528, 170, 14, d, 'center', false, 'bold', MAQUINA); bloque(f.promesa, 528, 188, 112, 14.5, 3, { align: 'center', weight: 'italic' });
    raya(264); const top = k => Math.max(...HEROES.map(h => dato(h, k)));
    MEDIDAS.forEach(([name, k, dec], i) => { const b = 284 + i * 32, m = top(k), val = dato(cls, k); text(name, L, b, 15, SEPIA, 'left', false); text(val.toFixed(dec).replace('.', ','), 290, b, 16, d, 'right', false); caja(L, b + 9, 250, 11, '#d9bd86'); caja(L, b + 9, 250 * val / m, 11, d); caja(L, b + 9, 250 * val / m, 3, tono(cls)); // each bar is measured against the best of the four
      for (const h of HEROES) if (h !== cls) { const q = L + 250 * dato(h, k) / m; caja(q - 2, b + 7, 4, 15, PAPEL); caja(q - 1, b + 7, 2, 15, tono(h, 1)); } });
    caja(316, 278, 48, 48, TINTA); caja(318, 280, 44, 44, '#191245'); icono(cls, 'pasiva', 320, 282, 40); rotulo('pasiva', 374, 286, 10, { align: 'left', c: d, edge: 0 }); v = bloque(f.pasiva.nombre, 374, 306, 206, 16, 2, { weight: 'bold' }); bloque(f.pasiva.texto, 316, Math.max(v, 340) + 2, 264, 15, 3, {});
    raya(410); rotulo('de cerca', L, 426, 10, { align: 'left', c: d, edge: 0 }); bloque(f.melee, L, 446, 256, 15, 2); rotulo('de lejos', 316, 426, 10, { align: 'left', c: d, edge: 0 }); bloque(f.tiro, 316, 446, 264, 15, 2); raya(480);
    Object.keys(f.teclas).filter(k => k !== 'Space').forEach((k, i) => { const cx = i % 2 ? 316 : L, cy = 492 + (i >> 1) * 53, [name, txt] = f.teclas[k]; caja(cx, cy, 46, 46, TINTA); caja(cx + 2, cy + 2, 42, 42, '#191245'); icono(cls, k, cx + 3, cy + 3, 40); caja(cx + 30, cy + 29, 18, 18, d); rotulo(k[3], cx + 39, cy + 38, 11, { c: CREMA, edge: 0 }); bloque(name, cx + 56, cy + 8, 206, 16, 1, { weight: 'bold' }); bloque(txt, cx + 56, cy + 26, 208, 14.5, 2, { lh: 1.12 }); });
    if (f.teclas.Space) { const [name, txt] = f.teclas.Space, cy = 663; caja(L, cy - 13, 122, 26, TINTA); icono(cls, 'Space', L + 3, cy - 10, 20); rotulo('espacio', L + 74, cy, 11, { c: tono(cls), edge: 0 }); text(name, L + 132, cy, 16, SEPIA, 'left', false); g.font = `bold 16px ${FONT}`; const u = g.measureText(name).width; bloque(txt, L + 142 + u, cy, 400 - u, 15, 1); }
    else sello('apto para bajar', 186, 664, 12, d, -0.04);
  }), x, y);
}

return { TINTA, TINTA2, MALVA, LILA, CREMA, ORO, PAPEL, SEPIA, PELIGRO, HEROES, tono, bayer, INKS, ART, bitmap, icono, cursor, text, keyLine, tecla, rotulo, rotuloW, letrero, parrafo, renglones, plate, papel, estampita, sello, sombra, veil, caja, puntos, pon, tinte, mmss, drawHUD, hudReset, hudStep, medalla,
  retrato: vozPintada, tele, teleDi, teleStep, hablando, pantalla, recuadro, vocero, diceDe, uno, PISTAS, LECCION, expediente, bloque, colorea(c) { acento = c; } };
})();
const { bitmap, cursor, text, keyLine, rotulo, letrero, parrafo, plate, veil, mmss, icono, INKS, ART, drawHUD } = INTERFAZ; // what the other files may call by name
