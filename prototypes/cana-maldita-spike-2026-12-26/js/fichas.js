// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The character sheets as the game shows them: names, vows, passives and keys. The full sheets
// with their story are in personajes/. Text only: every number lives in config.js.
'use strict';

const FICHAS = {
  sword: { tipo: 'heroe', clase: 'Swordsman', nombre: 'Aguesto Rodríguez', apodo: 'El Sargento', color: 'gold', promesa: 'San Miguel, el que pisa al diablo',
    frase: 'Le prometí no beber. Él también tenía sed.',
    lore: 'Sargento de infantería, criado entre la caña. Cuando se cayeron las comunicaciones, fue el único que supo por dónde se bajaba.',
    pasiva: { nombre: 'El jumo', texto: 'Cada cerveza pega más fuerte y más ancho. A la tercera, el suelo se mueve.' },
    melee: 'Machete: tres golpes, el último en redondo', tiro: 'Recortada: un tiro corto y ancho',
    teclas: { KeyQ: ['Tajo de San Miguel', 'Una onda que atraviesa la fila'], KeyW: ['Los dos cañones', 'Escopetazo que los manda a volar'], KeyE: ['Quema de caña', 'Anillo de fuego; un disparo lo revienta'], KeyR: ['Diluvio de machetes', 'Llueve hierro donde apuntes'], KeyD: ['Paso de galipote', 'Esquiva'], KeyF: ['Una bien fría', 'Cerveza Mandataria: cura y sube el jumo'] } },
  archer: { tipo: 'heroe', clase: 'Archer', nombre: 'Rudecindo Caldeiro', apodo: 'El Uasdiano', color: 'green', promesa: 'Graduarse, algún día',
    frase: 'Yo soy de la UASD. Aquí no corre nadie más que yo.',
    lore: 'Orgulloso de la UASD. Aprendió a correr delante del gas en las protestas, y a cargar rápido porque el paro nunca avisa.',
    pasiva: { nombre: 'Pulmón de protesta y recarga cum laude', texto: 'El más rápido. Si recarga en la marca, corre todavía más.' },
    melee: 'Culatazo y patada: gana espacio', tiro: 'Ballesta de muelle de guagua: seis virotes, la que más lejos llega',
    teclas: { KeyQ: ['Tesis de grado', 'Un virote que atraviesa a todo el jurado'], KeyW: ['Espantá', 'Salta atrás y suelta un abanico'], KeyE: ['Barricada', 'Alambre de púas: frena y corta'], KeyR: ['Paro indefinido', 'Cinco segundos sin recargar, al doble'], KeyD: ['La corrida', 'Esquiva larga'], KeyF: ['Café de greca', 'Cura'], Space: ['Recargar', 'Otra vez en la marca dorada: cum laude'] } },
  heavy: { tipo: 'heroe', clase: 'Heavy', nombre: 'La Masa Pérez', apodo: 'Ex luchador, Policía Nacional', color: 'violet', promesa: 'No volver a perder el cinturón',
    frase: 'Yo no detengo gente. Yo la cuento hasta tres.',
    lore: 'Campeón de lucha y cabo de la Policía Nacional. Le tiró gas a Rudecindo en tres protestas. Ahora duermen en el mismo camión.',
    pasiva: { nombre: 'La ovación', texto: 'Pegar y aguantar calientan al público. Llena, revienta sola.' },
    melee: 'Tolete y lazo: lento y enorme', tiro: 'Lanzador de gas: revienta en el sitio',
    teclas: { KeyQ: ['Martinete', 'Los clava en el suelo y los aturde'], KeyW: ['Gas lacrimógeno', 'Los empuja mientras lo sostiene'], KeyE: ['Tope suicida', 'Los atraviesa como un bacá'], KeyR: ['Desde la tercera cuerda', 'Cae sobre todos, de una vez'], KeyD: ['Paso pesado', 'Esquiva corta'], KeyF: ['La bandera, doble', 'Arroz, habichuela y carne: cura'] } },
  mage: { tipo: 'heroe', clase: 'Mago', nombre: 'El Gurú Pedrito', apodo: 'Asesor espiritual del pelotón', color: 'blue', promesa: 'Ninguna que haya cumplido',
    frase: 'Esto lo expliqué en el módulo tres.',
    lore: 'Vendía cursos para despertar la conciencia. La noche que despertaron los muertos, descubrió con espanto que el método funcionaba.',
    pasiva: { nombre: 'Nueve testimonios', texto: 'Cada nueve almas, la siguiente habilidad sale gratis.' },
    melee: 'Incensario: gira y aparta a todos', tiro: 'Pistola de bengalas: la luz los busca',
    teclas: { KeyQ: ['Cadena de oración', 'Reenvíala a siete muertos'], KeyW: ['Limpia con sal', 'La sal los despierta: los frena y los quema'], KeyE: ['Altar en vivo', 'Transmite bendiciones por ti'], KeyR: ['Despertar colectivo', 'Los junta a todos y los despide'], KeyD: ['Viaje astral', 'Se va y vuelve en otro sitio'], KeyF: ['Agua imantada', 'Cura'] } },
  z: { tipo: 'enemigo', clase: 'Zombi', nombre: 'El cañero', apodo: 'El turno que no acaba', color: 'bone', frase: '…', lore: 'Trabajó hasta morir y nadie tocó la campana de salida.' },
  c: { tipo: 'enemigo', clase: 'Ciguapa', nombre: 'La ciguapa', apodo: 'La que anda al revés', color: 'blue', frase: 'Ven. O vete. Es lo mismo.', lore: 'El monte era suyo hasta que lo sembraron de caña. No distingue entre quien cortó y quien mandó.' },
  b: { tipo: 'enemigo', clase: 'Bacá', nombre: 'El bacá', apodo: 'La garantía', color: 'red', frase: '(resopla)', lore: 'El dueño lo compró para cuidar su fortuna. La fortuna se fue; el bacá sigue cobrando.' },
};
