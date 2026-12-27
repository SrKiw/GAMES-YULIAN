// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Dan ganas de bajar otra vez después de morir?
// Date: 2026-12-27
// The rooms of the story: plain data, what is wrong with each one, and the way down drawn from a seed.
// It stands on its own: the level editor can load it with nothing else but js/base.js (for gen).
'use strict';

// ---- The rooms. Valid JSON, so the level editor can write them ---------------------------------------------------
// x, z: units from the middle; +x goes right and down on the screen, +z left and down. ancho runs along x, alto along z.
// puertas: where the ways out stand. oleadas: one group of `gente` comes out at each point of `en`; the next wave when few are left.
// piezas: cana (r: patch radius), palma, piedra (r), cerca (r: half its length, giro: radians), fuego (light and a solid brazier).
const SALAS = [
  { "id": "claro", "zona": 0, "nombre": "El claro", "ancho": 40, "alto": 40, "entrada": [2, 4], "puertas": [[-13, 12]],
    "piezas": [{ "tipo": "cana", "x": -9, "z": -13, "r": 6 }, { "tipo": "cana", "x": 13, "z": 9, "r": 6 }, { "tipo": "cana", "x": 2, "z": 16, "r": 4 }, { "tipo": "palma", "x": 11, "z": -3 }, { "tipo": "palma", "x": -14, "z": 2 }, { "tipo": "fuego", "x": 9, "z": -9 }, { "tipo": "piedra", "x": -5, "z": 9, "r": 0.9 }],
    "oleadas": [{ "gente": { "normal": 1 }, "en": [[-4, -2]] }, { "gente": { "normal": 3 }, "en": [[11, 5]] }, { "gente": { "normal": 6, "chico": 2 }, "en": [[-12, -4]] }] },
  { "id": "guardarraya", "zona": 1, "nombre": "La guardarraya", "ancho": 48, "alto": 30, "entrada": [-19, 0], "puertas": [[20, -9], [20, 9]],
    "piezas": [{ "tipo": "cana", "x": -8, "z": -11, "r": 5 }, { "tipo": "cana", "x": 4, "z": -11, "r": 5 }, { "tipo": "cana", "x": -6, "z": 11, "r": 5 }, { "tipo": "cana", "x": 7, "z": 11, "r": 5 }, { "tipo": "palma", "x": -1, "z": 0 }, { "tipo": "palma", "x": 13, "z": -2 }, { "tipo": "fuego", "x": 17, "z": 0 }],
    "oleadas": [{ "gente": { "normal": 6, "chico": 2 }, "en": [[8, -3], [14, 5]] }, { "gente": { "normal": 6, "honda": 1 }, "en": [[14, 1], [-12, -4]] }] },
  { "id": "pozo", "zona": 1, "nombre": "El pozo seco", "ancho": 38, "alto": 38, "entrada": [0, 15], "puertas": [[-14, -14], [14, -14]],
    "piezas": [{ "tipo": "piedra", "x": 0, "z": 0, "r": 2.4 }, { "tipo": "piedra", "x": -7, "z": -4, "r": 0.9 }, { "tipo": "piedra", "x": 7, "z": -4, "r": 0.9 }, { "tipo": "piedra", "x": -6, "z": 6, "r": 0.8 }, { "tipo": "piedra", "x": 6, "z": 6, "r": 0.8 }, { "tipo": "cana", "x": -14, "z": 6, "r": 5 }, { "tipo": "cana", "x": 14, "z": 6, "r": 5 }, { "tipo": "fuego", "x": 0, "z": -14 }],
    "oleadas": [{ "gente": { "normal": 7, "chico": 3 }, "en": [[-10, -8], [10, -8]] }, { "gente": { "normal": 4, "chico": 2, "honda": 1 }, "en": [[0, -11], [-14, 2], [14, 2]] }] },
  { "id": "palmar", "zona": 1, "nombre": "El palmar", "ancho": 44, "alto": 44, "entrada": [-17, 17], "puertas": [[18, -4], [4, -18]],
    "piezas": [{ "tipo": "palma", "x": -8, "z": 8 }, { "tipo": "palma", "x": 0, "z": 9 }, { "tipo": "palma", "x": 8, "z": 7 }, { "tipo": "palma", "x": -9, "z": 0 }, { "tipo": "palma", "x": 0, "z": 0 }, { "tipo": "palma", "x": 9, "z": -1 }, { "tipo": "palma", "x": -8, "z": -9 }, { "tipo": "palma", "x": 1, "z": -8 }, { "tipo": "cana", "x": -16, "z": -14, "r": 6 }, { "tipo": "cana", "x": 15, "z": 15, "r": 6 }, { "tipo": "fuego", "x": 13, "z": -13 }],
    "oleadas": [{ "gente": { "normal": 5, "chico": 4 }, "en": [[4, 4], [-4, -5]] }, { "gente": { "normal": 4, "baca": 1 }, "en": [[13, -8]] }, { "gente": { "normal": 6, "honda": 1 }, "en": [[-15, 0], [6, 15]] }] },
  { "id": "corral", "zona": 1, "nombre": "El corral", "ancho": 40, "alto": 40, "entrada": [0, 16], "puertas": [[-15, -15], [15, -15]],
    "piezas": [{ "tipo": "cerca", "x": -8, "z": 6, "r": 4, "giro": 0 }, { "tipo": "cerca", "x": 8, "z": 6, "r": 4, "giro": 0 }, { "tipo": "cerca", "x": -12, "z": -4, "r": 4, "giro": 1.5708 }, { "tipo": "cerca", "x": 12, "z": -4, "r": 4, "giro": 1.5708 }, { "tipo": "cana", "x": 0, "z": -16, "r": 4 }, { "tipo": "piedra", "x": -4, "z": -6, "r": 1 }, { "tipo": "piedra", "x": 5, "z": -3, "r": 1.1 }, { "tipo": "fuego", "x": 0, "z": -9 }],
    "oleadas": [{ "gente": { "normal": 7, "grande": 1 }, "en": [[0, -4]] }, { "gente": { "normal": 6, "chico": 2 }, "en": [[-16, 0], [16, 0]] }, { "gente": { "normal": 4, "honda": 1, "ciguapa": 1 }, "en": [[0, -12]] }] },
  { "id": "acequia", "zona": 1, "nombre": "La acequia", "ancho": 32, "alto": 48, "entrada": [0, 20], "puertas": [[-10, -20], [10, -20]],
    "piezas": [{ "tipo": "cerca", "x": -9, "z": 8, "r": 5, "giro": 0 }, { "tipo": "cerca", "x": 9, "z": -3, "r": 5, "giro": 0 }, { "tipo": "cerca", "x": -9, "z": -12, "r": 5, "giro": 0 }, { "tipo": "cana", "x": 11, "z": 9, "r": 4.5 }, { "tipo": "cana", "x": -11, "z": -3, "r": 4.5 }, { "tipo": "cana", "x": 11, "z": -13, "r": 4 }, { "tipo": "fuego", "x": 0, "z": 1 }],
    "oleadas": [{ "gente": { "normal": 7, "chico": 2 }, "en": [[6, 4], [-6, -7]] }, { "gente": { "normal": 5, "honda": 1 }, "en": [[0, -16], [8, 16]] }, { "gente": { "chico": 6, "grande": 1 }, "en": [[-5, -17]] }] },
  { "id": "puerta_real", "zona": 1, "nombre": "La salida del cañaveral", "ancho": 46, "alto": 46, "entrada": [0, 18], "puertas": [], "jefe": "trujillo",
    "piezas": [{ "tipo": "palma", "x": -14, "z": -8 }, { "tipo": "palma", "x": 14, "z": -8 }, { "tipo": "palma", "x": -14, "z": 8 }, { "tipo": "palma", "x": 14, "z": 8 }, { "tipo": "fuego", "x": -8, "z": -17 }, { "tipo": "fuego", "x": 8, "z": -17 }, { "tipo": "cana", "x": -19, "z": 17, "r": 5 }, { "tipo": "cana", "x": 19, "z": 17, "r": 5 }],
    "oleadas": [{ "gente": { "normal": 9, "grande": 1 }, "en": [[0, -10]] }, { "gente": { "normal": 6, "honda": 2 }, "en": [[-15, 0], [15, 0]] }, { "gente": { "normal": 8, "grande": 2, "baca": 1 }, "en": [[0, -14]] }] }
];

// ---- What is wrong with a room, in words. Nothing: an empty list ------------------------------------------------------
const PIEZAS = ['cana', 'palma', 'cerca', 'piedra', 'fuego'], GENTES = ['normal', 'chico', 'grande', 'honda', 'escupe', 'fusil', 'bachatero', 'dembow', 'ciguapa', 'baca'], PREMIOS = ['carta', 'fichas', 'cura'];
function solidosDe(s) { // the circles that stop whoever walks into a room's pieces
  return (s.piezas || []).flatMap(p => p.tipo === 'palma' ? [{ x: p.x, z: p.z, r: 0.42 }] : p.tipo === 'piedra' ? [{ x: p.x, z: p.z, r: p.r || 1 }] : p.tipo === 'fuego' ? [{ x: p.x, z: p.z, r: 0.6 }]
    : p.tipo === 'cerca' ? Array.from({ length: Math.ceil((p.r || 3) * 2 / 0.7) + 1 }, (_, i, a) => i / Math.ceil((p.r || 3) * 2 / 0.7) * 2 - 1).map(u => ({ x: p.x + Math.cos(p.giro || 0) * u * (p.r || 3), z: p.z - Math.sin(p.giro || 0) * u * (p.r || 3), r: 0.42 })) : []);
}
function validarSala(s) { try { return revisar(s); } catch { return ['el texto no tiene forma de sala']; } }
const CABEN = { palma: 24, piedra: 24, fuego: 8 }, TRAMOS = 80; // what mundo.js can draw of each; fences by stretches of 1.6
function revisar(s) {
  const mal = [], num = v => typeof v === 'number' && Number.isFinite(v), par = v => Array.isArray(v) && v.length === 2 && v.every(num);
  if (!s || typeof s !== 'object') return ['no es una sala']; if (typeof s.id !== 'string' || !s.id) mal.push('le falta el id'); if (typeof s.nombre !== 'string' || !s.nombre) mal.push('le falta el nombre'); if (!Number.isInteger(s.zona)) mal.push('la zona tiene que ser un número entero');
  for (const k of ['ancho', 'alto']) if (!num(s[k]) || s[k] < 24 || s[k] > 60) mal.push(`${k}: tiene que ir de 24 a 60`); if (mal.length) return mal;
  const cabe = (p, m) => Math.abs(p[0]) <= s.ancho / 2 - m && Math.abs(p[1]) <= s.alto / 2 - m, S = solidosDe(s).filter(q => num(q.x) && num(q.z)), libre = (p, m) => S.every(q => Math.hypot(q.x - p[0], q.z - p[1]) > q.r + m);
  const sitio = (p, que, m) => { if (!par(p)) mal.push(`${que}: tiene que ser [x, z]`); else if (!cabe(p, m)) mal.push(`${que} se sale de la sala`); else if (!libre(p, 0.5)) mal.push(`${que} cae encima de algo macizo`); else return true; return false; };
  const entra = sitio(s.entrada, 'la entrada', 1); if (!Array.isArray(s.puertas)) mal.push('le faltan las puertas'); else { const pide = s.jefe ? 0 : s.zona ? 2 : 1; if (s.puertas.length < pide) mal.push(`necesita ${pide} puertas y tiene ${s.puertas.length}`); }
  const buenas = (s.puertas || []).filter((p, i) => sitio(p, `la puerta ${i + 1}`, 1)); for (const p of buenas) if (entra && Math.hypot(p[0] - s.entrada[0], p[1] - s.entrada[1]) < 8) mal.push('hay una puerta a menos de 8 de la entrada');
  if (!Array.isArray(s.piezas)) mal.push('le faltan las piezas'); else s.piezas.forEach((p, i) => { if (!PIEZAS.includes(p.tipo)) mal.push(`pieza ${i + 1}: no conozco «${p.tipo}»`); else if (!num(p.x) || !num(p.z) || !cabe([p.x, p.z], 0)) mal.push(`pieza ${i + 1} (${p.tipo}): está fuera`); for (const k of ['r', 'giro']) if (p[k] !== undefined && (!num(p[k]) || (k === 'r' && p[k] <= 0))) mal.push(`pieza ${i + 1}: ${k} no es un número que valga`); });
  for (const k in CABEN) { const n = (s.piezas || []).filter(p => p.tipo === k).length; if (n > CABEN[k]) mal.push(`tiene ${n} piezas de ${k} y caben ${CABEN[k]}`); } if ((s.piezas || []).reduce((n, p) => n + (p.tipo === 'cerca' ? Math.max(1, Math.round((p.r || 3) / 0.8)) : 0), 0) > TRAMOS) mal.push('tiene demasiada cerca');
  if (!Array.isArray(s.oleadas) || !s.oleadas.length) mal.push('no tiene oleadas'); else s.oleadas.forEach((o, i) => { const g = Object.entries(o.gente || {}); if (!g.length) mal.push(`oleada ${i + 1}: no viene nadie`); for (const [k, n] of g) if (!GENTES.includes(k) || !Number.isInteger(n) || n < 1) mal.push(`oleada ${i + 1}: «${k}: ${n}» no vale`); { const n = g.reduce((a, [, v]) => a + v, 0) * ((o.en || []).length || 1); if (n > 60) mal.push(`oleada ${i + 1}: salen ${n} a la vez y caben 60`); } if (!Array.isArray(o.en) || !o.en.length) mal.push(`oleada ${i + 1}: no dice por dónde`); else o.en.forEach((p, j) => sitio(p, `oleada ${i + 1}, punto ${j + 1}`, 1)); });
  if (!mal.length) { // can he walk to every way out, and can they walk to him?
    const visto = new Set(), cola = [[Math.round(s.entrada[0]), Math.round(s.entrada[1])]], clave = p => p[0] * 1000 + p[1]; visto.add(clave(cola[0]));
    for (let i = 0; i < cola.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [cola[i][0] + a, cola[i][1] + b]; if (!visto.has(clave(p)) && cabe(p, 0.4) && libre(p, 0.4)) { visto.add(clave(p)); cola.push(p); } }
    const llega = p => cola.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.6); s.puertas.forEach((p, i) => { if (!llega(p)) mal.push(`no se puede llegar a la puerta ${i + 1}`); }); s.oleadas.forEach((o, i) => o.en.forEach(p => { if (!llega(p)) mal.push(`los de la oleada ${i + 1} salen encerrados`); }));
  }
  return mal;
}
const salasMal = {}; // id: what is wrong. A bad room is said aloud and left out of the draw
{ const vistos = new Set(); SALAS.forEach((s, i) => { const mal = validarSala(s), id = (s && s.id) || `la número ${i + 1}`; if (vistos.has(id)) mal.push('repite el id de otra'); vistos.add(id); if (mal.length) { salasMal[id] = mal; console.warn(`Sala «${id}» fuera del sorteo: ${mal.join('; ')}`); } }); }
const salaPor = id => SALAS.find(s => s.id === id), ponerSala = (s, fuera) => { const i = SALAS.findIndex(v => v.id === s.id); delete salasMal[s.id]; if (fuera) { if (i >= 0) SALAS.splice(i, 1); return; } if (i < 0) SALAS.push(s); else SALAS[i] = s; const mal = validarSala(s); if (mal.length) salasMal[s.id] = mal; }, salasBuenas = f => SALAS.filter((s, i) => s && !salasMal[s.id || `la número ${i + 1}`] && f(s));

// ponerSala: the editor puts one in, changes it or takes it out; the draw sees it at once

// ---- One way down: the same seed, the same way ------------------------------------------------------------------------------
function generarBajada(semilla, zona, cuantas = 5) {
  const dado = gen(semilla * 7919 + zona * 104729), l = salasBuenas(s => s.zona === zona && !s.jefe), jefe = salasBuenas(s => s.zona === zona && s.jefe)[0]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(dado() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  const orden = l.slice(0, cuantas); if (jefe) orden.push(jefe); let antes = '';
  return orden.map((s, i) => { if (i === orden.length - 1) return { sala: s.id, puertas: [] };
    const otros = PREMIOS.filter(p => p !== 'carta'), segundo = otros[Math.floor(dado() * 2)], par = dado() < 0.8 ? ['carta', segundo] : otros; if (par.join() === antes && par.includes('carta')) par[1] = otros.find(p => p !== par[1]); antes = par.join(); if (dado() < 0.5) par.reverse(); // two prizes, never the same pair twice running
    return { sala: s.id, puertas: par.map(premio => ({ a: orden[i + 1].id, premio })) }; });
}
