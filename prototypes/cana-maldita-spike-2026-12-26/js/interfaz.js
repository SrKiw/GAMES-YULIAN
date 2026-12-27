// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-27
// One system for every screen (see interfaz.md): two typefaces, five sizes, one cut-paper shape, one colour a meaning.
'use strict';

const INTERFAZ = (() => { // its own scope: only what is handed back at the end is shared with the other files

// ---- Colour: each one means one thing ------------------------------------------------------------------
const NEGRO = '#0a0714', NOCHE = '#241a54', LILA = '#c9c0ec', CREMA = '#fff3d9', ORO = '#ffc83d', PELIGRO = '#ff2e4d'; // shapes; what is not ready; second voice; first voice; reward; danger
const BENGALA = { gold: '#ffc83d', green: '#4fe07a', violet: '#b87cff', blue: '#56aeff', bone: CREMA, orange: '#ff9a4d', red: PELIGRO }; // the hero: his keys, his life, his name
const tono = cls => (cls === 'balaguer' ? '#9fd8ff' : BENGALA[(FICHAS[cls] || {}).color] || CREMA); // a ghost is a paler blue than the Gurú
const HEROES = Object.keys(FICHAS).filter(k => FICHAS[k].tipo === 'heroe');
const nombreDe = cls => (FICHAS[cls] || { nombre: cls }).nombre;
const historia = () => typeof modo !== 'undefined' && modo === 'historia' && typeof guardado !== 'undefined'; // js/viaje.js is there and in charge
let acento = ORO; // the hero on the screen
let habla = null; // what is being said: { l: [[who, line], ...], i, t, fin, espera, dura }

// ---- Dots: the art's own grid -----------------------------------------------------------------------------
let g = ctx; // where everything here draws: the screen, or a sheet being painted once
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16), bayer = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const grano = () => Math.max(1, Math.round(canvas.height / 360)), punto = () => grano() * W / canvas.width; // a dot of the screens, in device pixels and in HUD units. The squad's art is drawn on this grid; the scene's (js/base.js) is finer and has nothing to do with it
const guardadas = new Map(); let guardadasW = 0;
function guarda(key, hace) { // painted once per window size
  if (guardadasW !== canvas.width) { guardadas.clear(); guardadasW = canvas.width; } let s = guardadas.get(key); if (!s) guardadas.set(key, s = hace()); return s;
}
function trama(a, c = NEGRO) { // dots of one colour, `a` of them on: the only shading there is
  const p = guarda(`t${a}${c}`, () => { const t = document.createElement('canvas'); t.width = t.height = 4; const q = t.getContext('2d'); q.fillStyle = c; for (let i = 0; i < 16; i++) if (B4[i] < a) q.fillRect(i & 3, i >> 2, 1, 1); return t; });
  const f = g.createPattern(p, 'repeat'), u = punto(); f.setTransform(new DOMMatrix([u, 0, 0, u, 0, 0])); g.imageSmoothingEnabled = false; return f;
}
const caja = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const veil = a => caja(0, 0, W, H, trama(Math.round(a * 16) / 16)); // night over the picture
const mota = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---- The shape: black paper cut by hand. Panels, buttons and key caps are all this ---------------------------
function silueta(x, y, w, h, m, k) { // four corners, none of them square
  const d = i => (mota(m, i) - 0.5) * 2 * k; g.beginPath(); g.moveTo(x + d(1), y + d(2)); g.lineTo(x + w + d(3), y - d(2)); g.lineTo(x + w - d(3), y + h + d(4)); g.lineTo(x - d(1), y + h - d(4)); g.closePath();
}
function corte(x, y, w, h, { c = NEGRO, m = 1, k = Math.min(9, h * 0.1), sombra = false } = {}) {
  if (sombra) { silueta(x + 10, y + 10, w, h, m, k); g.fillStyle = trama(0.5); g.fill(); } silueta(x, y, w, h, m, k); g.fillStyle = c; g.fill();
}
const plate = (x, y, w, h) => corte(x, y, w, h, { sombra: true });

// ---- Letters: a stencil for signs, a plain one for reading; five sizes and no more --------------------------------
const TAM = [16, 20, 27, 40, 92], ROTULO = "'Protest Guerrilla', 'Arial Narrow', sans-serif", TEXTO = "'Asap Condensed', 'Arial Narrow', sans-serif";
function escribe(fam, s, x, y, px, c, al, borde) {
  g.font = `${px}px ${fam}`; g.textAlign = al; g.textBaseline = 'alphabetic'; y += px * 0.35; if (borde) { g.lineJoin = 'round'; g.lineWidth = Math.max(4, px * 0.18); g.strokeStyle = NEGRO; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); return g.measureText(s).width;
}
const ancho = (s, t, fam = TEXTO) => { g.font = `${TAM[t]}px ${fam}`; return g.measureText(s).width; };
function rotulo(s, x, y, t = 2, { c = CREMA, al = 'left', borde = true, w = 0 } = {}) { // a sign, always in capitals. w: it steps down until it fits; only the poster size shrinks freely
  s = s.toUpperCase(); let px = TAM[t]; if (w) { if (t === 4) { const a = ancho(s, 4, ROTULO); px = Math.max(TAM[3], Math.min(px, px * w / a)); } else while (t > 0 && ancho(s, t, ROTULO) > w) px = TAM[--t]; } return escribe(ROTULO, s, x, y, px, c, al, borde);
}
const text = (s, x, y, t = 1, { c = CREMA, al = 'left', borde = false } = {}) => escribe(TEXTO, s, x, y, TAM[t], c, al, borde);
const cifra = (s, x, y, px, c) => escribe(ROTULO, s.toUpperCase(), x, y, px, c, 'center', true); // the numbers that jump out of a blow are the one thing that grows
function trozos(s) { return s.match(/\[[^\]]+\][^ ]*|[^ ]+/g) || []; }
function anchoTrozo(p, t) { const m = p.match(/^\[([^\]]+)\](.*)$/); return m ? Math.max(TAM[t] * 1.3, ancho(m[1].toUpperCase(), t, ROTULO) + 14) + ancho(m[2], t) : ancho(p, t); }
function renglones(s, w, t) { const out = [[]]; let n = 0; const e = ancho(' ', t); for (const p of trozos(s)) { const a = anchoTrozo(p, t); if (n && n + a > w) { out.push([]); n = 0; } out[out.length - 1].push(p); n += a + e; } return out; }
const PASO = [20, 25, 32]; // line height of each reading size
function parrafo(s, x, y, w, t = 1, { c = CREMA, cifras = '', borde = false, hasta = 1e9 } = {}) { // y: middle of the first line. "[Q]" is drawn as a key; cifras: a colour for the figures. Gives back the middle of the next line
  const e = ancho(' ', t); for (const l of renglones(s, w, t)) { let at = x; for (const p of l) { if (hasta <= 0) return y; const m = p.match(/^\[([^\]]+)\](.*)$/); if (m) { at += tecla(m[1], at, y, t); if (m[2]) at += text(m[2], at, y, t, { c, borde }); at += e; } else { at += text(p.slice(0, hasta), at, y, t, { c: cifras && /\d/.test(p) ? cifras : c, borde }) + e; } hasta -= p.length + 1; } y += PASO[t]; } return y;
}
function tecla(s, x, y, t = 0, c = CREMA) { // a key cap: the shape in cream with the letter in black. x: its left edge
  s = s.toUpperCase(); const px = TAM[t], w = Math.max(px * 1.3, ancho(s, t, ROTULO) + 12), h = px * 1.35; corte(x, y - h / 2, w, h, { c, m: s.charCodeAt(0), k: 2 }); rotulo(s, x + w / 2, y + 0.5, t, { c: NEGRO, al: 'center', borde: false }); return w + 2;
}
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const sobre = (x, y, w, h) => mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
function boton([x, y, w, h], letra, s, fuerte = true) { // fuerte: the one to press. Under the cursor it turns cream and leans out
  const on = sobre(x, y, w, h), d = on ? 6 : 0, c = on ? CREMA : fuerte ? acento : NEGRO, t = fuerte && !on || on ? NEGRO : CREMA; corte(x + d, y, w, h, { c, m: w, sombra: true }); const k = tecla(letra, x + d + 16, y + h / 2, 0, t === NEGRO ? NEGRO : CREMA); if (t === NEGRO) rotulo(letra, x + d + 16 + (k - 2) / 2, y + h / 2 + 0.5, 0, { c, al: 'center', borde: false }); rotulo(s, x + d + 28 + k, y + h / 2, 2, { c: t, borde: false, w: w - k - 44 });
}

// ---- The squad's art --------------------------------------------------------------------------------------------
const ARTE = Object.fromEntries([['sword', 'aguesto'], ['archer', 'rudecindo'], ['heavy', 'masa'], ['mage', 'guru'], ...['mechi', 'guali', 'trujillo', 'balaguer'].map(k => [k, k])].map(([k, n]) => { const i = new Image(); i.src = `arte/${n}.png`; return [k, i]; }));
const MIRA = { sword: [150, 26], archer: [147, 24], heavy: [155, 44], mage: [150, 30], mechi: [158, 46], guali: [157, 48], trujillo: [162, 46], balaguer: [143, 34] }; // on its 324 by 576 dots: the middle of the body, and where the head starts
function lamina(cls, x, y, w, h, { baja = 0, lado = 0, zoom = 1 } = {}) { // dot for dot; whoever calls it cuts the shape with a clip
  const i = ARTE[cls], [cx, cy] = MIRA[cls], u = punto() * zoom, sw = w / u, sh = h / u; if (!i.complete || !i.naturalWidth) return caja(x, y, w, h, NOCHE);
  const q = i.naturalWidth / 324, sx = clamp(cx - sw / 2 - lado, 0, Math.max(0, 324 - sw)), sy = clamp(cy - 14 + baja, 0, Math.max(0, 576 - sh)); g.imageSmoothingEnabled = false; g.drawImage(i, Math.round(sx) * q, Math.round(sy) * q, sw * q, sh * q, x, y, w, h);
}

// ---- Icons: 16 by 16 marks, one letter a dot, rows parted by spaces ----------------------------------------------
const ART = {
  // the sergeant
  tajo: '................ .........ccc.... .......ccyyc.... .....ccyycc..... ....cyycc....... ...cyyc.......b. ..cyyc.......bb. ..cyc.......bb.. ..cyc......bb... ..cyc.....bb.... ..cyyc...bb..... ...cyyc.db...... ....cyydd....... .....cddycc..... ......ddcyycc... ..........ccc...',
  recortada: '...........g..g. .........g.gg... ..........gyyg.g .........sggywgg ........sssmyyg. .......sssms.gg. ......sssms...g. .....sssms...... ....sssms....... ...dssms........ ..dddms......... .ddddd.......... .dddDd.......... ddd..D.......... dd.............. ................',
  quema: '.......g........ ...g...gg....... ...gg..gg...g... ..gg..gggg..g... ..gg.ggygg.gg... .ggg.gyyggggg... .gggggyyygggg... ..gggyyyyygggg.. .ggyyyybyyyggg.. .ggyybbbbyyygg.. .ggyybbbbbyygg.. ..ggybbbbyygg... v..ggyyyyygg..v. .vv.gggggg..vvv. ..VvV.gg.VVvV... ...VVVVVVVVV....',
  diluvio: '..d.......d..... ..d...d...d..... .ggg..d..ggg..d. ..s..ggg..s...d. ..s...s...s..ggg ..ss..s...ss..s. ..ss..ss..ss..s. ..ss..ss..ss..ss ..ss..ss..ss..ss ...s..ss...s..ss ......ss......ss .......s.......s ................ .c..cc...cc..c.. ccccccccccccccc. ..cc..ccc..cc...',
  galipote: '................ ................ ............c.c. ...........cccc. mmm........cxccc ..........cccccc .m..cccccccccc.. ..ccccccccccc... .c.ccccccccccc.. c..cccccccccc... ..ccc.cc..cccc.. .cc..cc.....ccc. cc..cc........cc .....c.......... ..mmmm...mmm.... ................',
  fria: '......bbbb...... ......gggg...... ......vvvv...... ......vwvv...... ......vwvv...... .....vvwvvv..... ....vvwvvvvv..i. ....vwvvvvvv.... .i..bbbbbbbb.... ....bggggggb.... ....bbggggbb.i.. ....bbbbbbbb.... ..i.vwvvvvvv.... ....vwvvvvVv.i.. ....VvvvvvVV.... .....VVVVVV.....',
  jumo: '................ ...wwwwwwww..... ..wwwwwwwwwww... ..wwwwwwwwwww... ..gwgwggwgggg... ..ggggggggggbbb. ..ggyggggyggb.bb ..gggggyggggb..b ..gyggggggygb..b ..ggggyggggg..bb ..ggyggggyggbbb. ..gggggggggg.... ..gggyggyggg.... ..bbbbbbbbbb.... ................ ................',
  // the student
  tesis: '................ ...bbbbbbbb..... ...bmmmmbbbb.... ...bbbbbbbbb.... ...bmmmmmmmb.... ...bbbbbbbbb.s.. ...bmmmmmmmb.ss. c.cbbbbbbbbb.sss dddddddddddddsss c.cbbbbbbbbb.sss ...bmmmmmmmb.ss. ...bbbbbbbbb.s.. ...bmmmmbcbb.... ...bbbbbcccb.... ...bbbbbbcbb.... ................',
  espanta: '............ss.. ..........dsss.. ........dd.ss... ......dd........ ....dd........s. ...d..........ss ..dddddddddddsss ...d..........ss ....dd........s. ......dd........ ....c...dd.ss... ...cc.....dsss.. ..cccccc....ss.. ...cc...c....... ....c...c....... .......c........',
  corrida: '................ ................ ......bbb....... mmm...bbbbb..... ......bbbccb.... ..mm..bbbbccb... ......bbbbbbccb. mmmmm.bbbbbbbbbb ......ccbbbbbbbb .mmm..ccccbbbbbb ......bccccccccc ..mm..bbbbbbbbb. ......mmmmmmmmm. ................ ................ ................',
  greca: '.....i...i...... ......i...i..... .....i...i...... .......D........ ......sss....... .s.sssssssss.... ..ssssmsssss.DD. ...sssmsss.DD.D. ....ssmsss....D. ....ssmsss...DD. ....mmmmmm.DDD.. ....ssmsss...... ...sssmssss..... ...sssmssss..... ..ssssmsssss.... ..mmmmmmmmmm....',
  recargar: '.....ccccgg..... ...ccc....ggg... ..cc...s....gg.. .cc...sss....g.. .c...sssss...gg. cc.....d........ c......d........ c......d.....c.. c......d....ccc. c......d...ccccc cc.....d.....c.. .c....bdb...cc.. .cc...bdb..cc... ..cc..b.b.cc.... ...cccccccc..... .....cccc.......',
  gomas: '......c......... .....cc..c...... .....ccc.cc..... ....cbbcccb..... ....cbbbbcc..... ...bbbbbbbbbb... ..bbbkkkkkkbbb.. ..bbbbbbbbbbbb.. ...bbbbbbbbbb... ................ .bbbbbb..bbbbbb. bbbkkbbbbbbkkbbb bbbbbbbbbbbbbbbb .bbbbbb..bbbbbb. ................ ................',
  guagua: '................ .cccccccccccccc. .cbbbbbbbbbbbbc. .cbbbbbbbbbbbbc. .cbbbbbbbbbbbbc. .cbbbbbbbbbbbbc. .cccccccccccccc. .ccccccccccccccb bcccccccccccccc. .cybbkkkkkkbbyc. .cybbkkkkkkbbyc. .cccccccccccccc. .kkkkkkkkkkkkkk. ..kkk......kkk.. ..kkk......kkk.. ................',
  birrete: '................ .......cc....... .....cccccc..... ...cccccccccc... .cccccccgccccccc ...ccccccgggcc.. .....cccccc..g.. ...k...cc..k.g.. ...kkk....kk.g.. ...kkkkkkkkk.g.. ....kkkkkkk.ggg. ............ggg. mmmmm........... ..mmmmmmmm...... mmmmm........... ................',
  // the wrestler
  martinete: '....cc....cc.... ....cc....cc.... .....cc..cc..... .....cc..cc..... ......cccc...... .....bbbbbb..... ....bbbbbbbb.... ....b.bbbb.b.... ....b.bbbb.b.... ....b..bb..b.... ......cccc...... ......cxxc...... ..g...cccc...g.. g..g.gyyyyg.g..g mmmmmmmmmmmmmmmm .m..mm..m..mm.m.',
  gas: '................ ...........ccc.. .........cccccc. .......cccbccccc ..ss..ccbbbccccc .ssss.cccbccccc. .smms..ccccccccc .ssss.cccccbcccc .sggs.ccccbbbccc .sggs..ccccbccc. .ssss...ccccccc. .smms.....cccc.. .ssss........... .ssss........... ..ss............ ................',
  tope: '................ ......ccccccc... mm...ccbccbccc.. .....ccbccbccc.. mmm..cccbbcccc.. ....ccbbccbbccc. mm..cbxxbbxxbcc. ....cbxxbbxxbcc. mmm.ccbbccbbccc. .....ccccccccc.. mm...cbbbbbbcc.. .....cbxxxxbcc.. mmm...bbbbbbc... .......ccccc.... ................ ................',
  cuerda: '.......gg....... .......gg....... ...g..gyyg..g... ....ggyyyygg.... ......gyyg...... .....ggggggg.... ....gg....gg.... ................ c..............c cc............cc cbbbbbbbbbbbbbbc cc............cc cbbbbbbbbbbbbbbc cc............cc cbbbbbbbbbbbbbbc cc............cc',
  bota: '................ ....ddddd....... ....ddddd....... ....dbbdd....... ....ddddd....... ....dbbdd....... ....ddddddd..... ....ddddddddd... ....dddddddddd.. ....DDDDDDDDDD.. ....DDDDDDDDDD.. ..b..........b.. .bbb..bb..b.bbb. bbbbb.bbbbbbbbbb ................ ................',
  plato: '....i...i...i... .....i...i...i.. ....i...i...i... ................ .....bb..oo..... ...bbbbbDoooo... ..bbwbbbDDoodo.. .sbbbwbDDDDooos. ssbbbbDDDDDDooss s.ssbbDDDDDDss.s s...ssssssss...s .s............s. ..ss........ss.. ....ssssssss.... ................ ................',
  aplauso: '..g....g....g... ...g...g...g.... ................ .....b..b....... ....bb.bb.b..... ....bbbbbbb.b... .b..bbbbbbbbb... .bb.bbbbbbbbb... .bbbbbbbbbbb.... ..bbbbbbbbbb.... ...bbbbbbbb..... ....bbbbbbb..... .....cccccc..... .....cccccc..... .....cccccc..... ................',
  // the guru
  cadena: '..bbbbbbbbbbb... .bbbbbbbbbbbbb.. .bbbbbkkbbbbbb.. .bbbbbkkbbbbbb.. .bbbkkkkkkbbbb.. .bbbkkkkkkbbbb.. .bbbbbkkbbbbbb.. .bbbbbkkbbbbbb.. .bbbbbkkbbbbbb.. .bbbbbbbbbbbbb.. ..bbbbbbbbbbb... ...bbb......c... ...bb.......cc.. ...b..cccccccccc ............cc.. ............c...',
  sal: '.....ssssss..... .....swwwws..... ......wwww...... .......ww....... .......w........ ........w....... .......w........ ..c.c..ww..c.c.. c......ww......c ......wwww...... c....wwwwww....c c...wwwwwwww...c .c.wwwwwwwwww.c. ...c........c... .....c.cc.c..... ................',
  altar: '..y..........y.. .yyy..mmmm..yyy. ..y..mbbbbm..y.. ..b..mbccbm..b.. ..b..mccccm..b.. ..b..mbccbm..b.. ..b..mbccbm..b.. ..b..mbccbm..b.. .bbb.mbbbbm.bbb. .....mmmmmm..... cccccccccccccccc ckckckckckckckck .kkkkkkkkkkkkkk. .kkkgkkkkkkgkkk. .kkkkkkkkkkkkkk. ................',
  despertar: '.......g........ ..g....g....g... ...g...g...g.... ................ .....bbbbbb..... ...bbbbbbbbbb... ..bbbccccccbbb.. .bbbccxxxxccbbb. .bbbccxwxxccbbb. ..bbbccccccbbb.. ...bbbbbbbbbb... .....bbbbbb..... ................ ...g...g...g.... ..g....g....g... .......g........',
  astral: '.....bbbbb...... ....bbbbbbb...c. ...bbbbbbbbb.... ...bbxbbbxbb.... ...bbxbbbxbb.... .c.bbbbbbbbb.... ...bbbbxbbbb..c. ...bbbbbbbbb.... ..b.bbbbbbb.b... .c.b.b.b.b.b..c. ..c.b.b.b.b.c... .c...c...c...c.. ...c...c...c.... .c...c...c...c.. ...c.......c.... ................',
  iman: '......cccc...... ......cccc...... ......iiii...... ....iiiiiiii.... ...iiwiiiiiii... ...iwiiiiiiii... ...iikkkkkkii... ...ikkiiiikki... ...ikkiiiikki... ...ikkiiiikki... ...ibbiiiibbi... ...iiiiiiiiii... ...iiiiiiiiii... ...iiiiiiiiii... ....iiiiiiii.... ................',
  estrellas: '................ .bbbbbbbbbbbbbb. bbbbbbbbbbbbbbbb bbokbbokbbokbbbb bbbbbbbbbbbbbbbb bbbbbbbbbbbbbbbb bbmmmmmmmmmmmbbb bbbbbbbbbbbbbbbb bbmmmmmmmmbbbbbb bbbbbbbbbbbbbbbb .bbbbbbbbbbbbbb. ...bbb.......... ...bb........... ...b............ ................ ................',
  // behind a door
  carta: '................ ..bbbbbbbbb..... ..bccccccccbb... ..bccccccccbcb.. ..bcccbbcccbccb. ..bccbbbbccbccb. ..bcbbxxbbcbccb. ..bccbbbbccbccb. ..bcccbbcccbccb. ..bccccccccbccb. ..bccddddccbccb. ..bccccccccbccb. ..bccddddccbcb.. ..bccccccccbb... ..bbbbbbbbb..... ................',
  fichas: '......dddd...... ....ddbbbbdd.... ..ddbbbbbcccdd.. ..dbbddccddccd.. .dbbdccccccdccd. .dbdccccccccdcd. dbbdccxxxxccdccd dbbcccxxxxcccccd dbbcccxxxxcccccd dbcdccxxxxccdccd .dcdccccccccdcd. .dccdccccccdccd. ..dccddccddccd.. ..ddccccccccdd.. ....ddccccdd.... ......dddd......',
  cura: '......b...b..... .....b...b...... ......b...b..... ................ .......cc....... ...cccccccccc... .cccccccccccccc. ................ .bbbbbbbbbbbbbb. .bccccccccccccb. bbccccbbcccccdbb b.ccbbbbbbcccd.b bbccccbbccccddbb ..cccccccccdd... ...ccccccddd.... ....dddddd......',
  colmado: '................ ......bbbb...... ....bbbbbbbb.... ..bbbbbbbbbbbb.. bbbbbbbbbbbbbbbb bccbbccbbccbbccb bccbbccbbccbbccb .cc..cc..cc..cc. .d............d. .d.cccc..bbbb.d. .d.cccc..bxxb.d. .d.cccc..bxxb.d. .d.cccc..bbxb.d. .d.......bxxb.d. .d.......bxxb.d. dddddddddddddddd',
  bajar: '................ .....bbbbbb..... .....bccccb..... .....bccccb..... .....bccccb..... .....bccccb..... ..bbbbccccbbbb.. ..bccccccccccb.. ...bccccccccb... ....bccccccb.... .....bccccb..... ......bccb...... .......bb....... ................ .dddddddddddddd. ................',
  // cursors
  move: 'b............... bb.............. bcb............. bccb............ bcccb........... bccccb.......... bcccccb......... bccccccb........ bcccccccb....... bccccbbbbb...... bccbccb......... bcb.bccb........ bb..bccb........ b....bccb....... .....bbb........ ................',
  hit: 'bb.............. brb............. brrb............ .brrb........... ..brrb.......... ...brrb......... ....brrb........ .....brrb..b.... ......brrbbb.... .......brbb..... ........bbdb.... .......bb.ddb... .......b...ddb.. ............ddb. .............bb. ................',
  aim: '.......rr....... .......rr....... ...rrrrrrrrrr... ..rr...rr...rr.. ..r....rr....r.. ..r..........r.. ..r..........r.. rrrr...bb...rrrr rrrr...bb...rrrr ..r..........r.. ..r..........r.. ..r....rr....r.. ..rr...rr...rr.. ...rrrrrrrrrr... .......rr....... .......rr.......',
};
for (const k in ART) ART[k] = ART[k].split(' ');
const ICONO = { // which mark goes with each key, passive and vow
  sword: { KeyQ: 'tajo', KeyW: 'recortada', KeyE: 'quema', KeyR: 'diluvio', KeyD: 'galipote', KeyF: 'fria', pasiva: 'jumo' },
  archer: { KeyQ: 'tesis', KeyW: 'espanta', KeyE: 'gomas', KeyR: 'guagua', KeyD: 'corrida', KeyF: 'greca', Space: 'recargar', pasiva: 'birrete' },
  heavy: { KeyQ: 'martinete', KeyW: 'gas', KeyE: 'tope', KeyR: 'cuerda', KeyD: 'bota', KeyF: 'plato', pasiva: 'aplauso' },
  mage: { KeyQ: 'cadena', KeyW: 'sal', KeyE: 'altar', KeyR: 'despertar', KeyD: 'astral', KeyF: 'iman', pasiva: 'estrellas' },
};

const TINTAS_ICONO = (l, d) => ({ b: CREMA, w: '#ffffff', y: CREMA, i: CREMA, s: CREMA, g: l, o: l, v: l, c: l, d, D: d, k: d, V: d, m: d, n: d, r: PELIGRO, x: NEGRO }); // cream, the hero's colour and its shade: every mark in three inks
const INKS = TINTAS_ICONO(ORO, '#8a5a10');
const sombraDe = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.5 + 12).toString(16).padStart(2, '0')).join('');
function bitmap(rows, scale, back, cls = 'sword') { // a mark as a canvas; back: a black edge round it
  const c = document.createElement('canvas'), l = tono(cls), ink = TINTAS_ICONO(l, sombraDe(l)); c.width = c.height = 16 * scale; const q = c.getContext('2d');
  if (back) { q.fillStyle = NEGRO; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) rows.forEach((row, y) => [...row].forEach((k, x) => { if (ink[k]) q.fillRect(x * scale + ox * 2, y * scale + oy * 2, scale, scale); })); }
  rows.forEach((row, y) => [...row].forEach((k, x) => { if (ink[k]) { q.fillStyle = ink[k]; q.fillRect(x * scale, y * scale, scale, scale); } })); return c;
}
const iconos = {};
function icono(cls, que, x, y, lado, alfa = 1) { // the mark of a key ('KeyQ') or of the passive
  const k = `${cls}|${que}`, c = iconos[k] || (iconos[k] = bitmap(ART[(ICONO[cls] || ICONO.sword)[que] || que] || ART.tajo, 1, false, cls)); g.save(); g.globalAlpha *= alfa; g.imageSmoothingEnabled = false; g.drawImage(c, x, y, lado, lado); g.restore();
}
const CURSORS = {}; let cursorNow = '';
function cursor(k, cls = me ? me.cls : 'sword') { const key = k + cls; if (key === cursorNow) return; cursorNow = key; stage.style.cursor = CURSORS[key] || (CURSORS[key] = `url(${bitmap(ART[k], 2, true, cls).toDataURL()}) ${k === 'aim' ? '15 15' : '1 1'}, crosshair`); }

const hud = {};
function hudReset() { Object.assign(hud, { v: 1, fantasma: 1, espera: 0, cd: {}, brillo: {}, tope: {}, veloz: 0, velozT: 0, jumo: 0, jumoT: 0, presion: 0, novena: 0, gratis: false, sube: 0, revienta: 0, avisa: 0, rec: null, fin: null, tiembla: 0, jefe: null }); callar(); }
hudReset();
function hudStep(dt) {
  ayudaStep(dt); const J = elJefe(); if (!J) hud.jefe = null; else { const b = hud.jefe && hud.jefe.de === J ? hud.jefe : (hud.jefe = { de: J, t: 0, v: 1, espera: 0, fantasma: 1 }), k = clamp(J.vida / J.max, 0, 1); b.t += dt; if (k < b.v - 0.001) b.espera = 0.5; b.v = k; if ((b.espera -= dt) <= 0) b.fantasma -= dt * 0.4; b.fantasma = Math.max(k, b.fantasma); }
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
// ---- What each key does: one plain sentence, its harm and its wait, read from the real numbers ------------------------------
const n0 = v => String(Math.round(v)), n1 = v => String(Math.round(v * 10) / 10).replace('.', ',');
const pega = (k, tipo) => n0(typeof fuerza === 'function' && me && me.mods && scene !== 'elegir' ? fuerza(tune[k], tipo) : tune[k]);
const HACE = {
  sword: { KeyQ: ['Lanza una onda hacia el cursor que atraviesa a toda la fila.', () => pega('q_damage', 'Q')], KeyW: ['Escopetazo en abanico: de cerca pega más, y los manda a volar. Revienta la caña que arde.', () => pega('w_damage', 'W')], KeyE: ['Prende un círculo donde apuntas y quema a quien lo pisa. Dispárale con [W] y revienta.', () => `${pega('e_dps', 'E')} por segundo, ${pega('e_blast', 'E')} al reventar`], KeyR: ['Llueven machetes donde apuntas.', () => `${pega('r_damage', 'R')} cada machete`], KeyD: ['Esquiva hacia el cursor. Mientras corre no recibe daño.'], KeyF: [() => `Se bebe una fría: cura ${tune.sw_beer_heal} y durante ${n0(tune.sw_jumo_time)} s pega más fuerte y más ancho. Se suman hasta tres.`] },
  archer: { KeyQ: ['Dispara un virote enorme hacia el cursor que atraviesa a todos.', () => pega('ar_q_damage', 'Q')], KeyW: ['Salta hacia atrás y suelta siete virotes en abanico.', () => `${pega('ar_w_damage', 'W')} cada virote`], KeyE: ['Levanta una muralla de gomas encendidas donde apuntas. Nadie la cruza hasta tumbarla, y quema a quien se arrima.', () => `${pega('ar_e_drop', 'E')} al caer, ${pega('ar_e_dps', 'E')} por segundo`], KeyR: [() => `Llegan ${CONFIG.ar_r_buses ? n0(tune.ar_r_buses) : ''} guaguas en fila por donde apuntas y arrollan a todos. Durante ${n0(tune.ar_r_time)} s dispara más rápido y sin recargar.`, () => `${pega('ar_r_damage', 'R')} cada guagua`], KeyD: ['Esquiva larga hacia el cursor. Mientras corre no recibe daño.'], KeyF: [() => `Un café: cura ${tune.f_heal}.`], Space: ['Recarga la ballesta. Púlsalo otra vez en la marca dorada: queda lista al instante y corre más.'] },
  heavy: { KeyQ: ['Golpe al suelo hacia el cursor: levanta a los que tiene delante y los deja aturdidos.', () => pega('he_q_damage', 'Q')], KeyW: ['Echa gas hacia el cursor: empuja y quema a quien está delante. Puede andar mientras lo echa.', () => `${pega('he_w_dps', 'W')} por segundo`], KeyE: ['Corre hacia el cursor, atraviesa a todos y los empuja. No recibe daño mientras corre.', () => pega('he_e_damage', 'E')], KeyR: ['Salta y cae un instante después: aplasta a todos los que tiene alrededor.', () => pega('he_r_damage', 'R')], KeyD: ['Paso corto hacia el cursor. Mientras dura no recibe daño.'], KeyF: [() => `Un plato doble: cura ${tune.f_heal}.`] },
  mage: { KeyQ: [() => `Un rayo que salta de muerto en muerto, hasta ${tune.ma_q_jumps}.`, () => pega('ma_q_damage', 'Q')], KeyW: ['Un círculo de sal a sus pies: los empuja y, a quien se queda, lo frena y lo quema.', () => `${pega('ma_w_damage', 'W')}, y ${pega('ma_w_dps', 'W')} por segundo`], KeyE: [() => `Planta un altar donde apuntas que dispara solo durante ${tune.ma_e_time} s.`, () => pega('ma_e_damage', 'E')], KeyR: ['Los junta a todos donde apuntas y los revienta de una vez.', () => pega('ma_r_damage', 'R')], KeyD: ['Desaparece y aparece donde apuntas.'], KeyF: [() => `Cura ${tune.f_heal}.`] },
};
const zonas = []; let quieto = 0, zonaDe = ''; // what the cursor can ask about in this picture
const zona = (que, x, y, w, h) => { zonas.push([que, x, y, w, h]); };
function ayudaStep(dt) { const z = zonas.find(q => sobre(q[1], q[2], q[3], q[4])), k = z ? z[0] : ''; quieto = k && k === zonaDe ? quieto + dt : 0; zonaDe = k; }
function ayuda(cls, espera = 0, fijo = null) { // the little sheet over the key the cursor rests on: in a fight it waits a moment, and it never takes the click
  const z = zonas.find(q => sobre(q[1], q[2], q[3], q[4])); if (!z || quieto < espera) return; const [que, x, y, w, h] = z, f = FICHAS[cls], pas = que === 'pasiva', [nombre, corto] = pas ? [f.pasiva.nombre, f.pasiva.texto] : f.teclas[que], [dice, dano] = pas ? [corto] : HACE[cls][que] || [], frase = (typeof dice === 'function' ? dice() : dice) || corto + '.';
  const s = SKILLS[que], cd = !pas && que !== 'Space' && TECLAS[cls][que] ? TECLAS[cls][que].cd() * (scene === 'elegir' ? 1 : me.mods.enfria) : 0, datos = [dano && `Daño ${dano()}`, cd && `Espera ${n1(cd)} s`, !pas && `Tecla ${que === 'Space' ? 'Espacio' : que[3]}`].filter(Boolean).join('\u2003');
  const an = 372, ls = renglones(frase, an - 40, 1).length, al = 58 + ls * 25 + (datos ? 30 : 6), px = fijo ? fijo[0] - 20 : clamp(x + w / 2 - an / 2, 16, W - an - 16), py = fijo ? fijo[1] - 28 : y - al - 16; if (!fijo) corte(px, py, an, al, { m: 3, sombra: true, k: 6 }); rotulo(nombre, px + 20, py + 28, 1, { c: tono(cls), borde: false, w: an - 40 }); parrafo(frase, px + 20, py + 56, an - 40, 1); if (datos) text(datos, px + 20, py + al - 20, 0, { c: LILA }); return true;
}

// ---- The passive: the same disc for the four. The ring is how far it has got, the number how many he carries -----------------
function pasiva(x, y) {
  const m = me, c = m.cls, l = tono(c), pide = typeof novenaPide === 'function' ? novenaPide() : 9, n = { sword: m.jumo, archer: m.veloz, heavy: m.presion, mage: m.novena }[c] || 0;
  const t = clamp(c === 'sword' ? (m.jumoT || 0) / (hud.tope.jumoT || 1) : c === 'archer' ? (m.velozT || 0) / (hud.tope.velozT || 1) : c === 'heavy' ? n / 100 : n / pide, 0, 1), lleno = c === 'heavy' ? t > 0.89 : c === 'mage' ? !!m.gratis : n >= 3, pulso = lleno && Math.floor(fxs.time * 8) % 2;
  const sh = c === 'heavy' && t > 0.75 ? Math.sin(fxs.time * 60) * (t - 0.75) * 7 : 0, arco = (r, a, b, w, col) => { g.beginPath(); g.arc(x + sh, y, r, a, b); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
  g.beginPath(); g.arc(x + sh, y, 48, 0, TAU); g.fillStyle = lleno ? (pulso ? CREMA : l) : NEGRO; g.fill(); arco(40, 0, TAU, 8, NOCHE); if (t > 0) arco(40, -Math.PI / 2, -Math.PI / 2 + TAU * (lleno && c === 'mage' ? 1 : t), 8, lleno ? NEGRO : l);
  if (c === 'mage' && !lleno) for (let i = 0; i < pide; i++) { const a = -Math.PI / 2 + TAU * i / pide; g.beginPath(); g.moveTo(x + Math.cos(a) * 35, y + Math.sin(a) * 35); g.lineTo(x + Math.cos(a) * 45, y + Math.sin(a) * 45); g.lineWidth = 3; g.strokeStyle = NEGRO; g.stroke(); }
  if (lleno) { g.beginPath(); g.arc(x + sh, y, 34, 0, TAU); g.fillStyle = NEGRO; g.fill(); } icono(c, 'pasiva', x + sh - 22, y - 22, 44, n || lleno ? 1 : 0.45);
  const num = c === 'heavy' ? n0(n) : c === 'mage' ? '' : n ? String(n) : ''; if (num) rotulo(num, x + 30 + sh, y + 34, 2, { al: 'center', c: lleno ? ORO : CREMA }); zona('pasiva', x - 48, y - 48, 96, 96);
  const e = Math.max(hud.sube / 0.5, hud.revienta / 0.7); if (e > 0) { g.save(); g.globalAlpha *= e; arco(48 + (1 - e) * 24, 0, TAU, 5, l); g.restore(); }
}

// ---- The student's reload, at his feet: played without looking away from the horde ----------------------------------------------
function pista(x, y, w, h, R, salto) { // what has run, the golden mark, the runner
  const k = clamp(R.t / R.dur, 0, 1), mal = R.fallo, dentro = !mal && k >= R.a && k <= R.b, a = x + w * R.a, z = w * (R.b - R.a), hz = dentro ? h + salto : h; caja(x, y - h / 2, w, h, NOCHE); caja(x, y - h / 2, w * k, h, mal ? '#4a4085' : LILA); caja(a, y - hz / 2, z, hz, mal ? '#6b5a8c' : dentro ? CREMA : ORO); caja(x + w * k - 4, y - h / 2 - 5, 8, h + 10, NEGRO); caja(x + w * k - 2, y - h / 2 - 3, 4, h + 6, mal ? LILA : '#ffffff'); return dentro;
}
function dibujarRecarga() {
  const s = worldToHud(lerp(me.px, me.x, ALPHA), 0, lerp(me.pz, me.z, ALPHA)), x = Math.round(s.x), y = Math.round(s.y + 36), R = me.recarga, l = tono(me.cls), n = me.cargador || 6, b = me.balas ?? n, w = 168;
  if (hud.fin) { const k = hud.fin.t / 0.6; g.save(); g.globalAlpha *= 1 - k; if (hud.fin.ok) { const h = 20 + k * 30; caja(x - w / 2 - k * 56, y - h / 2, w + k * 112, h * (1 - k * 0.6), k < 0.25 ? '#ffffff' : ORO); g.strokeStyle = ORO; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y - 34, 46 + k * 80, 24 + k * 40, 0, 0, TAU); g.stroke(); } else caja(x - w / 2, y - 7, w, 14, LILA); g.restore(); }
  if (R) { const x0 = x - w / 2 + (R.fallo ? Math.sin(fxs.time * 70) * hud.tiembla * 14 : 0); caja(x0 - 4, y - 11, w + 8, 22, NEGRO); const d = pista(x0, y, w, 14, R, 14); if (!R.fallo && (d || !horde.did.perfecta)) tecla('Espacio', x - (ancho('ESPACIO', 0, ROTULO) + 12) / 2, y + 32, 0, d ? '#ffffff' : l); }
  else if (!hud.fin) { const paso = Math.min(13, 150 / n), x0 = x - (n - 1) * paso / 2, poco = b <= n / 3 && Math.floor(fxs.time * 7) % 2; for (let i = 0; i < n; i++) { const u = x0 + i * paso; caja(u - 4, y - 9, 8, 19, NEGRO); caja(u - 2, y - 7, 4, 15, i < b ? (poco ? CREMA : l) : '#4a4085'); } }
}

// ---- The HUD, laid out like League's -------------------------------------------------------------------------------------------
const colorFoe = f => f.hex || (typeof colorDe === 'function' && colorDe(f)) || PELIGRO;
function ranura(code, x, y) { // one key: its mark on the night, which drains and fills again while he waits
  const s = SKILLS[code], cd = me.cd[code] || 0, gratis = me.gratis && 'QWER'.includes(code[3]), lista = cd <= 0 || gratis, f = (hud.brillo[code] || 0) / 0.4, L = 52, k = lista ? 1 : 1 - clamp(cd / ((s && s.cd ? s.cd() : 1) * (me.mods.enfria || 1)), 0, 1);
  caja(x, y + L * (1 - k), L, L * k, gratis ? tono(me.cls) : NOCHE); if (gratis) caja(x + 4, y + 4, L - 8, L - 8, NEGRO); icono(me.cls, code, x + 2, y + 2, 48, lista ? 1 : 0.28); if (f > 0) { g.save(); g.globalAlpha *= f; caja(x, y, L, L, CREMA); g.restore(); }
  if (!lista) rotulo(cd > 9.95 ? n0(Math.ceil(cd)) : n1(cd), x + L / 2, y + L / 2, 2, { al: 'center' }); rotulo(s ? s.key : code[3], x + L - 2, y + L - 6, 0, { al: 'right', c: lista ? CREMA : LILA }); zona(code, x, y, L, L);
}
function flecha(s, hex, k) { // on the rim of the picture, towards whoever is out of it
  const cx = W / 2, cy = H / 2 - 20, a = Math.atan2(s.y - cy, s.x - cx), q = Math.min(Math.abs((cx - 46) / Math.cos(a)), Math.abs((cy - 90) / Math.sin(a)));
  g.save(); g.translate(cx + Math.cos(a) * q, cy + Math.sin(a) * q); g.rotate(a); g.scale(k, k); for (const [c, d, e, z] of [[NEGRO, 26, 20, -15], [hex, 18, 13, -10]]) { g.fillStyle = c; g.beginPath(); g.moveTo(d, 0); g.lineTo(z, -e); g.lineTo(z, e); g.fill(); } g.restore();
}
function dibujarRonda(entra) { // where in the night he is, how many are left, how many plates he is still trusted for
  const R = ronda, r = R.limpia && !state.won, H_ = historia(), J = elJefe(), salidas = H_ && viaje && viaje.puertas ? viaje.puertas.length : 0;
  if (J) barraJefe(J); else { rotulo(`${H_ ? 'Sala' : 'Ronda'} ${R.n} de ${R.de}`, W / 2, 32, 2, { al: 'center' }); if (!state.won) text(salidas ? (salidas > 1 ? 'Elige una puerta' : 'Camina hacia la luz') : r ? (R.n < R.de ? `Respiro ${Math.ceil(R.pausa)}` : 'Se baja') : `Quedan ${R.faltan}`, W / 2, 60, 1, { al: 'center', borde: true, c: r || salidas ? ORO : CREMA }); }
  if (H_ && !entra) contador(guardado.fichas, 28, 128); if (!entra) for (let i = 0; i < Math.max(jornada.revivir, state.vidas + (state.levantadas || 0)); i++) icono(me.cls, 'plato', 28 + i * 34, 74, 30, i < state.vidas ? 1 : 0.2);
  if (r && !banner) { corte(W / 2 - 230, 92, 460, 84, { sombra: true, m: 5 }); rotulo('Ronda limpia', W / 2 - 206, 120, 2, { borde: false, c: ORO }); text(`${R.almas} almas en ${mmss(R.dura)}`, W / 2 - 206, 152, 1); }
  const lim = medida(), dx = lim - Math.abs(me.x), dz = lim - Math.abs(me.z), d = Math.min(dx, dz); // the end of the level: said where it is
  if (d < AVISO_LIMITE) { const x = dx < dz ? Math.sign(me.x) : 0, z = x ? 0 : Math.sign(me.z), a = worldToHud(me.x + x * 5, 1, me.z + z * 5), b = worldToHud(me.x, 1, me.z), l = Math.hypot(a.x - b.x, a.y - b.y) || 1, u = (a.x - b.x) / l, v = (a.y - b.y) / l, cx = clamp(b.x + u * 330, 190, W - 190), cy = clamp(b.y + v * 190, 210, H - 200), [f1, f2] = voz('limite', 'Fin del terreno', 'Por aquí no se sale'); g.save(); g.globalAlpha *= clamp((AVISO_LIMITE - d) / 1.5, 0, 1); corte(cx - 180, cy - 22, 360, 66, { m: 8 }); rotulo(f1, cx - 160, cy, 1, { c: PELIGRO, borde: false, w: 320 }); text(f2, cx - 160, cy + 26, 0); g.restore(); }
}
function drawHUD() {
  g = ctx; const c = me.cls, J = elJefe(), pocos = !J && ronda.cola && !ronda.cola.length && ronda.faltan <= 8; acento = tono(c); zonas.length = 0;
  for (const f of foes) { // life over what is worth watching; an arrow when it is out of the picture, and for the last ones of a round
    if (f.dead) continue; const s = worldToHud(lerp(f.px, f.x, ALPHA), f.k === 'b' ? 3 : 2.75, lerp(f.pz, f.z, ALPHA)), w = f.k === 'b' ? 92 : 58, hex = colorFoe(f), fuera = s.x < 20 || s.x > W - 20 || s.y < 70 || s.y > H - 130;
    if (fuera && (f.k === 'b' || pocos || (J && J.f === f))) { flecha(s, f.st === 'wind' || f.st === 'charge' ? CREMA : hex, f.k === 'b' || J ? 1 : 0.85); continue; } if (fuera || f.hid || f.k === 'z' || f.rise > 0) continue; caja(s.x - w / 2 - 3, s.y - 3, w + 6, 12, NEGRO); caja(s.x - w / 2, s.y, w * clamp(f.hp / f.max, 0, 1), 6, hex);
  }
  for (const p of pops) { const s = worldToHud(p.x, p.y + p.t * 1.3, p.z); g.globalAlpha = clamp((0.95 - p.t) * 3.2, 0, 1); cifra(typeof p.v === 'number' ? n0(p.v) : p.v, s.x, s.y, Math.max(16, p.size) * (1 + 0.4 * Math.max(0, 1 - p.t * 9)), p.tint); g.globalAlpha = 1; }
  const teclas = FICHAS[c].teclas, larga = 'Space' in teclas; if (larga && !horde.dying) dibujarRecarga();

  const entra = !!J && presenta(J, hud.jefe ? hud.jefe.t : 9);
  // the slab: the passive, the keys, the life
  const by = H - 108, x0 = 442, hp = clamp(state.hp / maxVida(), 0, 1), low = hp < 0.3 && !state.won, pulso = Math.floor(fxs.time * 6) % 2; corte(384, by, 492, 104, { m: 2, k: 5 }); pasiva(386, by + 48); const y = by + (larga ? 6 : 11);
  Object.keys(teclas).filter(k => k !== 'Space').forEach((code, i) => ranura(code, x0 + i * 62 + (i > 3 ? 36 : 0), y)); if (me.gratis) rotulo('la siguiente, gratis', x0, by - 34, 1, { c: pulso ? CREMA : acento });
  const an = 398; if (larga) { const v = by + 69, R = me.recarga; if (R) pista(x0, v, an, 12, R, 0); else { caja(x0, v - 6, an, 12, NOCHE); const n = me.cargador || 6; for (let i = 0; i < n; i++) caja(x0 + an * i / n + 2, v - 3, an / n - 4, 6, i < (me.balas ?? n) ? acento : NEGRO); } zona('Space', x0, v - 8, an, 16); }
  const ly = by + (larga ? 79 : 72), lh = larga ? 19 : 22; caja(x0, ly, an, lh, NOCHE); if (hud.fantasma > hp) caja(x0, ly, an * hud.fantasma, lh, CREMA); caja(x0, ly, an * hp, lh, low ? (pulso ? CREMA : PELIGRO) : acento); text(`${Math.ceil(state.hp)} / ${maxVida()}`, W / 2 + 1, ly + lh / 2, 0, { al: 'center', borde: true });
  if (typeof dibujarNivel === 'function') { g.save(); dibujarNivel(); g.restore(); } if (typeof dibujarObjetos === 'function') { g.save(); dibujarObjetos(24, 640); g.restore(); }

  // the edges: souls, the night, the streak
  dibujarRonda(entra); if (!entra) { const a = rotulo(n0(state.kills), 28, 42, 3); text('almas', 38 + a, 50, 0, { borde: true, c: LILA }); }
  { const s = VOZ.subtitulo(); if (s && !habla) text(s, W / 2, H - 146, 1, { al: 'center', borde: true }); } // what he says to himself, for whoever plays without sound
  if (state.streak > 4) { rotulo(`Racha ×${state.streak}`, W - 28, 36, 2, { c: ORO, al: 'right' }); caja(W - 178, 56, 150, 8, NEGRO); caja(W - 176, 58, 146 * clamp(horde.streakT / 2.6, 0, 1), 4, ORO); } if (muted) text('Sin sonido', W - 28, 84, 0, { al: 'right', borde: true, c: LILA });
  if (banner && J) { const k = clamp(Math.min(banner.t * 7, (banner.life - banner.t) * 3), 0, 1), s = banner.small, a = ancho(banner.big.toUpperCase(), 1, ROTULO), an2 = a + 12 + ancho(s, 1) + 40; g.save(); g.globalAlpha *= k; corte(W / 2 - an2 / 2, 90, an2, 40, { m: 9, k: 4 }); rotulo(banner.big, W / 2 - an2 / 2 + 20, 110, 1, { borde: false }); text(s, W / 2 - an2 / 2 + 32 + a, 110, 1); g.restore(); } // with a boss there, one line: the ground has to be seen
  else if (banner) { const k = clamp(Math.min(banner.t * 7, (banner.life - banner.t) * 3), 0, 1), an2 = Math.max(ancho(banner.big.toUpperCase(), 3, ROTULO), ancho(banner.small, 1)) + 64, e = (1 - k) * 60; g.save(); g.globalAlpha *= k; corte(W / 2 - an2 / 2 - e, 92, an2, 88, { m: banner.big.length, k: 8, sombra: true }); rotulo(banner.big, W / 2 - an2 / 2 + 32 - e, 122, 3, { borde: false, w: 1000 }); text(banner.small, W / 2 - an2 / 2 + 32 + e, 158, 1); g.restore(); }
  dibujarCharla(); if (scene === 'play') ayuda(c, 0.35);
}

// ---- The boss: his name, his life, where the fight changes, and whether it is any use hitting him now ---------------------------
const elJefe = () => (typeof jefe === 'undefined' ? null : jefe);
function presenta(J, t) { // his art comes in from the side, says who he is and goes: the fight has not started yet
  const q = J.id, l = tono(q), e = Math.min(1 - clamp(t / 0.25, 0, 1), 1) ** 2 + clamp((t - 2.5) / 0.25, 0, 1) ** 2, d = -480 * e; if (t > 2.75 || !ARTE[q]) return false; const forma = m => { g.beginPath(); g.moveTo(0, 0); g.lineTo(424 + m, 0); g.lineTo(346 + m, H); g.lineTo(0, H); g.closePath(); };
  g.save(); g.translate(d, 0); forma(14); g.fillStyle = l; g.fill(); forma(0); g.save(); g.clip(); lamina(q, -30, 0, 460, H); g.restore(); corte(-20, 292, 470, 112, { m: 33, sombra: true }); rotulo(FICHAS[q].nombre, 28, 336, 4, { c: l, borde: false, w: 390 }); text(FICHAS[q].apodo, 30, 382, 1); g.restore(); return true;
}
/** The life bar of a boss, top centre. J: { nombre, vida, max, fase, f?, cortes? }; cortes: the shares of life where a new phase starts. */
function barraJefe(J) {
  const w = 680, x = (W - w) / 2, y = 44, h = 24, b = hud.jefe || { t: 9, fantasma: 0 }, k = clamp(J.vida / J.max, 0, 1) * clamp(b.t / 0.7, 0, 1), r = J.f && J.f.recibe, tapa = r < 1, abre = r > 1, parp = abre && Math.floor(fxs.time * 7) % 2;
  corte(x - 18, 4, w + 36, 76, { m: 14, k: 5, sombra: true }); rotulo(J.nombre, x, 24, 2, { borde: false, w: 440 }); if (tapa || abre) text(abre ? 'Descubierto: ahora' : 'La Escolta lo cubre', x + w, 24, 1, { al: 'right', c: abre ? (parp ? CREMA : ORO) : LILA });
  caja(x, y, w, h, NOCHE); if (b.fantasma > k) caja(x, y, w * b.fantasma, h, CREMA); caja(x, y, w * k, h, abre ? ORO : PELIGRO); if (tapa) caja(x, y, w * k, h, trama(0.5));
  (J.cortes || [0.5]).forEach((q, i) => { const u = x + w * q, ya = J.fase > i + 1; caja(u - 5, y, 10, h, NEGRO); caja(u - 2, y - 4, 4, h + 8, ya ? '#4a3aa0' : CREMA); });
}

// ---- Somebody speaks: one box for everybody, in a fight or at the shop ------------------------------------------------------------
/**
 * Says some lines, one at a time. lineas: [[quien, texto], ...], as `frase()` of js/dialogos.js gives them; quien: a key of FICHAS.
 * alTerminar: called once, after the last line or when it is skipped. A new call replaces whatever was being said, without calling its end.
 * espera: the lines wait for a key and charlaStep() tells the scene to hold still. Without it each one lasts what it takes to read (or `dura` seconds).
 */
function charla(lineas, alTerminar, { espera = false, dura = 0 } = {}) { habla = lineas && lineas.length ? { l: lineas, i: 0, t: 0, fin: alTerminar, espera, dura } : null; if (habla) VOZ.di(...habla.l[0]); if (!habla && alTerminar) alTerminar(); return !!habla; }
const charlando = () => !!habla;
function callar() { if (habla) VOZ.calla(); habla = null; } // silence, and nobody is told
const CAJA = [290, 474, 700, 118];
/** Call it once a step, before the scene reads its keys: it takes the ones it uses. True while the scene has to hold still. */
function charlaStep(dt) {
  const c = habla; if (!c) return false; c.t += dt; const toca = c.t > 0.15, usa = (...t) => t.some(k => pressed(k)), clic = mouse.lhit && (c.espera || sobre(...CAJA)), salta = toca && c.espera && usa('Escape'), sigue = toca && (clic || usa('Enter', 'NumpadEnter') || (c.espera && usa('Space')));
  if (c.espera) { hit.clear(); mouse.lhit = mouse.rhit = false; } else { if (clic) mouse.lhit = false; if (sigue) { hit.delete('Enter'); hit.delete('NumpadEnter'); } }
  if (salta || sigue || (!c.espera && c.t > Math.max(c.dura || 1.3 + c.l[c.i][1].length * 0.045, VOZ.dura(...c.l[c.i]) + 0.25))) { c.t = 0; if (salta || ++c.i >= c.l.length) { habla = null; if (salta || sigue) VOZ.calla(); if (c.fin) c.fin(); } else VOZ.di(...c.l[c.i]); } return c.espera;
}
/** Draws it, in any scene. y: the top of the box; by itself it sits over the keys. */
function dibujarCharla(y = CAJA[1]) {
  const c = habla; if (!c) return; CAJA[1] = y; const [de, s] = c.l[c.i], q = de === 'yo' ? me.cls : de, [x, , w, h] = CAJA, l = tono(q), e = (1 - clamp(c.t / 0.12, 0, 1)) * (c.i ? 0 : 24); g.save(); g.translate(0, e); corte(x, y, w, h, { m: 21, k: 6, sombra: true });
  g.save(); g.beginPath(); g.moveTo(x - 6, y - 52); g.lineTo(x + 146, y - 44); g.lineTo(x + 124, y + h + 5); g.lineTo(x - 12, y + h - 3); g.closePath(); g.fillStyle = l; g.fill(); g.clip(); busto(q, x - 16, y - 52, 176, 176); g.restore();
  rotulo(nombreDe(q), x + 158, y + 26, 1, { c: l, borde: false }); { const t = c.espera && renglones(s, w - 178, 2).length < 3 ? 2 : 1; parrafo(s, x + 158, y + 56 + t * 3, w - 178, t); } let u = x + w - 18; const pon = (k, t) => { u -= ancho(t, 0); text(t, u, y + 24, 0, { c: LILA }); u -= Math.max(21, ancho(k.toUpperCase(), 0, ROTULO) + 12) + 6; tecla(k, u, y + 24, 0); u -= 16; }; if (c.espera && c.i < c.l.length - 1) pon('Esc', 'Saltar'); pon('Enter', 'Sigue'); g.restore();
}
const CARA = { sword: [22, -14], trujillo: [34, 0] }; // how much lower and further right than usual the face is
/** His head and shoulders in a box, cut by whoever calls it. False when there is no picture: only his colour. */
function busto(q, x, y, w, h) { if (q === 'gobierno') { g.imageSmoothingEnabled = false; g.drawImage(vozPintada(Math.floor(fxs.time * 9) % 3, 1, 0), x, y, w, h); } else if (ARTE[q]) lamina(q, x, y, w, h, { baja: (CARA[q] || [8])[0], lado: (CARA[q] || [0, 0])[1] }); else return false; return true; }

// ---- What a door gives, seen before it is crossed -----------------------------------------------------------------------------------
/** Every kind of door: its name, its colour and, in few words, what is behind. dibujo: its mark in ART. */
const PREMIOS = {
  carta: { nombre: 'Carta', color: CREMA, dibujo: 'carta', da: () => 'Eliges una de tres' }, fichas: { nombre: 'Fichas', color: ORO, dibujo: 'fichas', da: () => (tune.his_fichas_puerta ? `+${n0(tune.his_fichas_puerta)} para la Sra. Mechi` : 'Para la Sra. Mechi') },
  cura: { nombre: 'Cura', color: '#8dffa9', dibujo: 'cura', da: () => (tune.his_cura_puerta ? `+${n0(maxVida() * tune.his_cura_puerta)} de vida` : 'Te devuelve vida') }, colmado: { nombre: 'El colmado', color: ORO, dibujo: 'colmado', da: () => 'Allí espera la Sra. Mechi' }, bajar: { nombre: 'Bajar', color: CREMA, dibujo: 'bajar', alto: -1.1, da: () => 'Empieza otra bajada' },
};
/** The mark of a prize alone. tinta: another colour for it. */
function premio(cual, x, y, lado, tinta = PREMIOS[cual].color) {
  const c = guarda(`p${cual}${tinta}`, () => { const b = document.createElement('canvas'); b.width = b.height = 16; const q = b.getContext('2d'), T = TINTAS_ICONO(tinta, sombraDe(tinta)); if (tinta === NEGRO) Object.assign(T, { b: NEGRO, c: '#5a4a6e' }); else if (tinta === CREMA) T.c = '#8f7fd0'; ART[PREMIOS[cual].dibujo].forEach((f, j) => [...f].forEach((k, i) => { if (T[k]) { q.fillStyle = T[k]; q.fillRect(i, j, 1, 1); } })); return b; }); g.imageSmoothingEnabled = false; g.drawImage(c, x, y, lado, lado);
}
/** Over each door, once the picture is painted: what it gives. l: [{ x, z, premio }]. The one he is next to lights up; one out of the picture is pointed at from the edge. */
function puertas(l) {
  const cerca = l.map(p => Math.hypot(p.x - me.x, p.z - me.z)), m = Math.min(...cerca);
  l.forEach((p, i) => { const A = PREMIOS[p.premio], nombre = (typeof DIALOGOS !== 'undefined' && DIALOGOS.premios[p.premio] || A).nombre, da = A.da(), on = cerca[i] === m && m < 5, w = 84 + Math.max(ancho(nombre.toUpperCase(), 2, ROTULO), ancho(da, 0)), h = 66, s = worldToHud(p.x, A.alto || 4.1, p.z); let x = s.x, y = s.y;
    if (x < w / 2 + 16 || x > W - w / 2 - 16 || y < 130 || y > H - 170) { const cx = W / 2, cy = H / 2 - 20, a = Math.atan2(y - cy, x - cx), q = Math.min(Math.abs((cx - w / 2 - 84) / Math.cos(a)), Math.abs((cy - 176) / Math.sin(a))); flecha(s, A.color, 1); x = cx + Math.cos(a) * q; y = cy + Math.sin(a) * q; }
    corte(x - w / 2, y - h / 2, w, h, { c: on ? A.color : NEGRO, m: 60 + i, k: 5, sombra: true }); premio(p.premio, x - w / 2 + 10, y - 24, 48, on ? NEGRO : A.color); rotulo(nombre, x - w / 2 + 68, y - 12, 2, { c: on ? NEGRO : A.color, borde: false }); text(da, x - w / 2 + 68, y + 16, 0, { c: on ? NEGRO : CREMA }); });
}
let laton = null, latonEn = -9;
/** The brass he carries. It jumps when more comes in. x: its left edge, y: its middle. */
function contador(n, x, y) { if (laton !== null && n > laton) latonEn = fxs.time; laton = n; const k = clamp(1 - Math.abs(fxs.time - latonEn) / 0.5, 0, 1), s = k * 12; premio('fichas', x - s / 2, y - 16 - s / 2, 32 + s); return 40 + rotulo(n0(n), x + 40, y, 2, { c: k > 0.6 ? CREMA : ORO }); }


const CADENA = { // stands in for js/voces.js while it is not there
  intro: ['Pueblo dominicano: les habla el Doctor Leoncio Fernán, vocero de un Gobierno que, en rigor, ya no existe.', 'El mundo dejó de contestar hace once días. Nosotros, por prudencia, tampoco contestamos.', 'Hay algo debajo de la caña. Lo dicen los informes; los que bajaron a escribirlos no han vuelto a firmar.', 'Por eso les encomiendo la Encomienda: bajar, averiguar qué le pasa al mundo y, si se puede, subir.', 'Tres niveles, cuatro rondas en cada uno. El Estado, desde aquí, los acompaña con la palabra.'],
  pistas: {
    mover: 'Caminar, como bien decía un autor que no recuerdo, es la primera de las políticas públicas.', melee: 'El ciudadano de cerca recibe machete; el de lejos, plomo. Eso se llama equidad.', tajo: 'Una sola línea recta puede resolver lo que tres comisiones no han podido.',
    escopeta: 'El diálogo es fundamental. Y cuando el diálogo se agota, está la doble uve.', combo: 'Primero se crea la crisis; después se crea la solución. Es una metodología.', avanzar: 'Se avanza, y al avanzar se resuelve. Ese es el modelo.',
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
  const T = tele, parp = Math.floor(T.t * 60) % 190 > 7 ? 1 : 0, c = vozPintada(T.boca > 0 ? T.abre || 1 : 0, parp, T.dedo > 0 ? 1 + Math.floor(T.t * 5) % 2 : 0), L = 48 * k; g.imageSmoothingEnabled = false;
  if (T.ruido <= 0) return g.drawImage(c, x, y, L, L); for (let j = 0; j < 48; j += 3) { const o = Math.round((mota(j, Math.floor(T.t * 30)) - 0.5) * 14 * Math.min(1, T.ruido * 5)); g.drawImage(c, 0, j, 48, 3, x + o * k, y + j * k, L, 3 * k); }
  caja(x, y, L, L, trama(T.ruido > 0.2 ? 0.5 : 0.1875, Math.floor(T.t * 24) % 2 ? CREMA : NEGRO));
}
function recuadro(orden, hecho = 0) { // bottom right: he talks; below, large and plain, what to press
  const w = 376, x = W - 20 - w, lo = orden ? renglones(orden, w - 40, 1).length : 0, todo = renglones(tele.frase, w - 150, 0).length, alto = Math.max(112, todo * 20 + 44), h = alto + (lo ? lo * 27 + 14 : 0), y = H - 14 - h;
  corte(x, y, w, h, { sombra: true, m: 6, k: 6 }); pantalla(x + 14, y + 10, 2); text('Gobierno Dominicano', x + 126, y + 22, 0, { c: ORO }); parrafo(tele.frase, x + 126, y + 46, w - 146, 0, { c: LILA, hasta: tele.n }); if (lo) parrafo(orden, x + 20, y + alto + 14, w - 40, 1, { c: hecho ? acento : CREMA });
}

// ---- The first minutes: what is taught, and when it is learnt ----------------------------------------------
const PISTAS = {
  mover: ['[Clic derecho] en el suelo: camina', d => d.move], melee: ['De cerca pega solo. De lejos, dispara solo', d => d.cut && d.tiro], cartas: ['Cada alma da experiencia. Al subir de nivel, elige una carta', d => d.nivel],
  tajo: ['Apunta con el ratón y pulsa [Q]: atraviesa la fila', d => d.KeyQ], escopeta: ['[W]: escopetazo que los manda a volar', d => d.KeyW], combo: ['[E] prende fuego. Dispárale con [W] y revienta', d => d.combo], cerveza: ['[F]: una bien fría. Cura y sube el jumo', d => d.KeyF],
  recarga: ['[Espacio] recarga. Otra vez en la marca dorada: corres más', d => d.perfecta], ovacion: ['Pega y aguanta: sube la ovación. Llena, revienta sola', d => d.ovacion], testimonios: ['Nueve almas y la siguiente tecla sale gratis', d => d.gratis], teclas: ['[Q] [W] [E] van hacia donde apunta el ratón', d => d.KeyQ && d.KeyW && d.KeyE],
  avanzar: ['[A] y clic: avanza pegando a todo lo que encuentre', d => d.amove], aros: ['El aro de color es donde entra el golpe. [H] lo apaga y lo enciende', d => d.KeyH], final: ['[D] esquiva · [R] la definitiva. Limpia cuatro rondas y bajas', d => d.KeyR && d.KeyD],
};
const LECCION = { sword: ['mover', 'melee', 'tajo', 'cartas', 'escopeta', 'combo', 'cerveza', 'avanzar', 'aros', 'final'], archer: ['mover', 'melee', 'recarga', 'cartas', 'teclas', 'avanzar', 'aros', 'final'], heavy: ['mover', 'melee', 'teclas', 'cartas', 'ovacion', 'avanzar', 'aros', 'final'], mage: ['mover', 'melee', 'teclas', 'cartas', 'testimonios', 'avanzar', 'aros', 'final'] };

const con = (c, f) => { const old = g; g = c; try { return f(); } finally { g = old; } }; // paint with these hands on another canvas
document.fonts.ready.then(() => { guardadas.clear(); }); 
return { charla, charlaStep, charlando, callar, dibujarCharla, barraJefe, PREMIOS, premio, puertas, contador, busto, historia, NEGRO, NOCHE, LILA, CREMA, ORO, PELIGRO, HEROES, TAM, tono, nombreDe, INKS, ART, bitmap, icono, cursor, text, rotulo, parrafo, renglones, ancho, tecla, boton, sobre, corte, plate, silueta, trama, veil, caja, lamina, cifra, mmss, con, drawHUD, hudReset, hudStep, ayuda, ayudaStep, zona, zonas, n1,
  retrato: vozPintada, tele, teleDi, teleStep, hablando, pantalla, recuadro, vocero, diceDe, uno, PISTAS, LECCION, dato: (cls, k) => tune[`${CLASES[cls]}_${k}`], colorea(c) { acento = c; } };
})();
const { bitmap, cursor, text, rotulo, plate, veil, mmss, icono, INKS, ART, drawHUD } = INTERFAZ; // what the other files may call by name
