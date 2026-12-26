// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// What a run adds to the hero: experience, levels, and three cards each level.
'use strict';

// me.mods: what the cards change. The first group multiplies (1 is no change), the second adds.
function nuevosMods() {
  return { vida: 1, vel: 1, dano: 1, melee: 1, tiro: 1, cadencia: 1, enfria: 1, area: 1, alcance: 1, empuje: 1, cura: 1, xp: 1,
    robo: 0, armadura: 0, critico: 0, proyectiles: 0, perfora: 0, regen: 0 };
}
// Hooks: the fight calls them, the cards listen. See CONTRATO.md for what each one is given.
const GANCHOS = { golpe: [], muerte: [], herida: [], dash: [], habilidad: [], paso: [], mortal: [] };
function gancho(nombre, dato) { let r; for (const f of GANCHOS[nombre]) r = f(dato) || r; return r; }
function empezarMejoras() { for (const k in GANCHOS) GANCHOS[k].length = 0; me.mods = nuevosMods(); me.nivel = 1; me.xp = 0; me.objetos = []; }
const xpSiguiente = () => 5 + 3.5 * (me.nivel - 1);
const ESCENA_CARTAS = { update() { scene = 'play'; }, draw() { scenes.play.draw(); } };
function dibujarNivel() {} // HUD: the level and the experience bar
