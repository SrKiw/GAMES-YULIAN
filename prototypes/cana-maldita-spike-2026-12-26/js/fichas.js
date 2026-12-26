// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The character sheets as the game shows them: names, vows, passives and keys. The full sheets
// with their story are in personajes/. Text only: every number lives in config.js.
'use strict';

const FICHAS = {
  sword: { tipo: 'heroe', clase: 'Swordsman', nombre: 'Bebo Santana', apodo: 'El Machetero', color: 'gold', promesa: 'San Miguel, el que pisa al diablo',
    frase: 'Le prometí no beber. Él también tenía sed.',
    lore: 'Cortó caña para el ingenio veinte años. Ahora corta a los compañeros que el ingenio no quiso enterrar.',
    pasiva: { nombre: 'El jumo', texto: 'Cada cerveza pega más fuerte y más ancho. A la tercera, el suelo se mueve.' },
    melee: 'Machete: tres golpes, el último en redondo', tiro: 'Recortada: un tiro corto y ancho',
    teclas: { KeyQ: ['Tajo de San Miguel', 'Una onda que atraviesa la fila'], KeyW: ['Los dos cañones', 'Escopetazo que los manda a volar'], KeyE: ['Quema de caña', 'Anillo de fuego; un disparo lo revienta'], KeyR: ['Diluvio de machetes', 'Llueve hierro donde apuntes'], KeyD: ['Paso de galipote', 'Esquiva'], KeyF: ['Una bien fría', 'Cerveza Mandataria: cura y sube el jumo'] } },
  archer: { tipo: 'heroe', clase: 'Archer', nombre: 'Casilda Rondón', apodo: 'La Gavillera', color: 'green', promesa: 'San Santiago, el que cabalga',
    frase: 'Me buscan por las huellas. Que sigan buscando.',
    lore: 'Hizo la guerrilla en estos cañaverales. Camina con las alpargatas al revés, como le enseñó una ciguapa.',
    pasiva: { nombre: 'Pies al revés y cuentas al vuelo', texto: 'La más rápida. Si recarga en el compás, corre todavía más.' },
    melee: 'Culatazo y patada: gana espacio', tiro: 'Ballesta de muelle de carreta: seis virotes, la que más lejos llega',
    teclas: { KeyQ: ['Rosario', 'Un virote que atraviesa todo'], KeyW: ['Espantá', 'Salta atrás y suelta un abanico'], KeyE: ['Alambre de púas', 'Frena y corta a quien lo pise'], KeyR: ['Emboscada', 'Cinco segundos sin recargar, al doble'], KeyD: ['Pie ligero', 'Esquiva larga'], KeyF: ['Mamajuana', 'Cura'], Space: ['Recargar', 'Otra vez en la marca dorada: recarga perfecta'] } },
  heavy: { tipo: 'heroe', clase: 'Heavy', nombre: 'Theophilus Phipps', apodo: 'El Calderero', color: 'violet', promesa: 'San Lázaro, el de las llagas',
    frase: 'Esa caldera la cerré yo. Yo la abro.',
    lore: 'Vino de Nieves a cuidar las calderas. Una le reventó encima; San Lázaro le devolvió la piel y él se hizo la armadura con las planchas.',
    pasiva: { nombre: 'Presión', texto: 'Pegar y aguantar suben la presión. Llena, suelta el vapor solo.' },
    melee: 'Mazo de trapiche: lento y enorme', tiro: 'Cañón de remaches: revienta en el sitio',
    teclas: { KeyQ: ['Martinete', 'Golpe al suelo que levanta y aturde'], KeyW: ['Chorro de vapor', 'Los empuja mientras lo sostiene'], KeyE: ['Embestida', 'Los atraviesa como un bacá'], KeyR: ['Reventar la caldera', 'Todo alrededor, de una vez'], KeyD: ['Paso pesado', 'Esquiva corta'], KeyF: ['Mamajuana', 'Cura'] } },
  mage: { tipo: 'heroe', clase: 'Mago', nombre: 'Celimèn Toussaint', apodo: 'La Rezadora', color: 'blue', promesa: 'Todos los santos, por si acaso',
    frase: 'Nadie les rezó. Empiezo yo.',
    lore: 'Cruzó la frontera buscando a su hermano y lo encontró cortando caña, tres años después de muerto.',
    pasiva: { nombre: 'Novena', texto: 'Cada nueve almas, la siguiente habilidad sale gratis.' },
    melee: 'Incensario: gira y aparta a todos', tiro: 'Pistola de bengalas: la luz los busca',
    teclas: { KeyQ: ['Cadena de ánimas', 'Salta de muerto en muerto'], KeyW: ['Círculo de sal', 'La sal despierta a los muertos: los frena y los quema'], KeyE: ['Velorio', 'Un altar que dispara por ti'], KeyR: ['Nueve noches', 'Los junta a todos y los despide'], KeyD: ['Aparecida', 'Se va y vuelve en otro sitio'], KeyF: ['Mamajuana', 'Cura'] } },
  z: { tipo: 'enemigo', clase: 'Zombi', nombre: 'El cañero', apodo: 'El turno que no acaba', color: 'bone', frase: '…', lore: 'Trabajó hasta morir y nadie tocó la campana de salida.' },
  c: { tipo: 'enemigo', clase: 'Ciguapa', nombre: 'La ciguapa', apodo: 'La que anda al revés', color: 'blue', frase: 'Ven. O vete. Es lo mismo.', lore: 'El monte era suyo hasta que lo sembraron de caña. No distingue entre quien cortó y quien mandó.' },
  b: { tipo: 'enemigo', clase: 'Bacá', nombre: 'El bacá', apodo: 'La garantía', color: 'red', frase: '(resopla)', lore: 'El dueño lo compró para cuidar su fortuna. La fortuna se fue; el bacá sigue cobrando.' },
};
