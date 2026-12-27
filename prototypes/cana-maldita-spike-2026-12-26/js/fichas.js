// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// The character sheets as the game shows them: names, vows, passives and keys. The full sheets
// with their story are in personajes/. Text only: every number lives in config.js.
'use strict';

const FICHAS = {
  sword: { tipo: 'heroe', clase: 'Swordsman', nombre: 'Aguesto Rodríguez', apodo: 'El Sargento', color: 'gold', promesa: 'No beber. San Miguel la renegoció.',
    frase: 'Le prometí no beber. Él también tenía sed.',
    lore: 'Sargento de infantería. Hace cinco años custodiaba la planta con nueve hombres y una orden: que no saliera nadie. Salió él. Por eso sabe por dónde se baja.',
    pasiva: { nombre: 'El jumo', texto: 'Cada cerveza pega más fuerte y más ancho. A la tercera, el suelo se mueve.' },
    melee: 'Machete: tres golpes, el último en redondo', tiro: 'Recortada: un tiro corto y ancho',
    teclas: { KeyQ: ['Tajo de San Miguel', 'Una onda que atraviesa la fila'], KeyW: ['Los dos cañones', 'Escopetazo que los manda a volar'], KeyE: ['Quema de caña', 'Anillo de fuego; un disparo lo revienta'], KeyR: ['Diluvio de machetes', 'Llueve hierro donde apuntes'], KeyD: ['Paso de galipote', 'Esquiva: por un paso, no está'], KeyF: ['Una bien fría', 'Cerveza Mandataria: cura y sube el jumo'] } },
  archer: { tipo: 'heroe', clase: 'Archer', nombre: 'Rudecindo Caldeiro', apodo: 'El Uasdiano', color: 'green', promesa: 'Graduarse, algún día',
    frase: 'Soy de la UASD. Esto no es huir, es trabajo de campo.',
    lore: 'Filosofía, UASD, once años. Su tesis defiende a Balaguer, y en la UASD eso es deporte de riesgo. Aprendió a correr delante del gas y a cargar antes de que llegaran.',
    pasiva: { nombre: 'Pulmón de protesta y recarga cum laude', texto: 'El más rápido. Si recarga en la marca, corre todavía más.' },
    melee: 'Culatazo y patada: gana espacio', tiro: 'Ballesta de muelle de guagua: la que más lejos llega',
    teclas: { KeyQ: ['Tesis de grado', 'Un virote que atraviesa a todo el jurado'], KeyW: ['Espantá', 'Salta atrás y suelta un abanico'], KeyE: ['Muralla de gomas', 'Gomas encendidas: ahí no pasa nadie'], KeyR: ['Paro de Fenatranque', 'Su amigo manda las guaguas. No frenan'], KeyD: ['La corrida', 'Esquiva larga: media avenida'], KeyF: ['Café de greca', 'Colado tres veces: cura'], Space: ['Recargar', 'Otra vez en la marca dorada: cum laude'] } },
  heavy: { tipo: 'heroe', clase: 'Heavy', nombre: '"La Masa" Pérez', apodo: 'Ex luchador, Policía Nacional', color: 'violet', promesa: 'No volver a perder el cinturón',
    frase: 'Yo no detengo gente. Yo la cuento hasta tres.',
    lore: 'Campeón de lucha y cabo de la Policía Nacional. Le tiró gas a Rudecindo en tres protestas. Llevan cinco años en el mismo pelotón y se pelean por la ventanilla.',
    pasiva: { nombre: 'La ovación', texto: 'Pegar y aguantar calientan al público. Llena, revienta sola.' },
    melee: 'Tolete y lazo: lento y enorme', tiro: 'Lanzador de gas: revienta donde cae',
    teclas: { KeyQ: ['Martinete', 'Los clava en el suelo y los aturde'], KeyW: ['Gas lacrimógeno', 'Los empuja mientras lo sostiene'], KeyE: ['Tope suicida', 'Los atraviesa como un bacá'], KeyR: ['Desde la tercera cuerda', 'No hay ring. Cae sobre todos igual'], KeyD: ['Paso pesado', 'Esquiva corta'], KeyF: ['La bandera, doble', 'Arroz, habichuela y carne: cura'] } },
  mage: { tipo: 'heroe', clase: 'Mago', nombre: 'El Gurú Pedrito', apodo: 'Asesor espiritual del pelotón', color: 'blue', promesa: 'Ninguna que haya cumplido',
    frase: 'Esto lo expliqué en el módulo tres.',
    lore: 'Vendía cursos para despertar la conciencia. Hace cinco años, en directo, dijo «despierten». Le hicieron caso los muertos. Desde entonces le funciona todo, y le da miedo.',
    pasiva: { nombre: 'Nueve testimonios', texto: 'Cada nueve almas, la siguiente habilidad sale gratis.' },
    melee: 'Incensario: gira y aparta a todos', tiro: 'Pistola de bengalas: la luz los busca',
    teclas: { KeyQ: ['Cadena de oración', 'Reenvíala: salta de muerto en muerto'], KeyW: ['Limpia con sal', 'La sal los despierta: los frena y los quema'], KeyE: ['Altar en vivo', 'Dispara bendiciones por ti'], KeyR: ['Despertar colectivo', 'Los junta a todos y los despide'], KeyD: ['Viaje astral', 'Se va y vuelve en otro sitio'], KeyF: ['Agua imantada', 'Es agua del pozo. No se lo digas: cura'] } },
  z: { tipo: 'enemigo', clase: 'Zombi', nombre: 'El cañero', apodo: 'El turno que no acaba', color: 'bone', frase: '¿Ya tocaron la salida?', lore: 'Murió trabajando y nadie tocó la campana de salida. Una raíz lo encontró y lo devolvió al turno. No odia a nadie: para él, todo lo que está de pie es caña.' },
  c: { tipo: 'enemigo', clase: 'Ciguapa', nombre: 'La ciguapa', apodo: 'La que anda al revés', color: 'blue', frase: 'Ven. O vete. Es lo mismo.', lore: 'El monte era suyo hasta que lo sembraron de caña. No distingue a quien cortó de quien mandó cortar. Va hacia donde apuntan sus talones.' },
  b: { tipo: 'enemigo', clase: 'Bacá', nombre: 'El bacá', apodo: 'La garantía', color: 'red', frase: '(resopla)', lore: 'El dueño lo compró para guardar su fortuna y dejó de garantía las horas de su gente. Hoy consta en el balance como activo biológico. Cobra por triplicado.' },
  mechi: { tipo: 'personaje', clase: 'Vendedora', nombre: 'La Sra. Mechi', apodo: 'La del colmado', color: 'orange', frase: '¿Ya comió? Entonces no me hable todavía.', lore: 'Vendía comida a la puerta del ingenio. Ahora vende munición al lado del plátano. Da de comer antes de cobrar y lo apunta todo: a quien le debe un plato no se lo queda la empresa.' },
  guali: { tipo: 'personaje', clase: 'Vendedor clandestino', nombre: 'El Guali', apodo: 'El de los tenis limpios', color: 'lime', frase: 'Yo no obligo a nadie, mi rey. Yo paso.', lore: 'Vende piernas, brazos y cabeza que la empresa da por merma. Todo funciona, y todo trae la maña del dueño anterior. Es simpático. No deja huellas.' },
  gobierno: { tipo: 'personaje', clase: 'Vocero', nombre: 'Dr. Leoncio Fernán', apodo: 'El Gobierno Dominicano', color: 'gold', frase: 'Seré breve. Primero, el marco histórico.', lore: 'Sigue en cadena nacional, sin gobierno que la pague ni nación que la vea. A la empresa no la nombra; le da las gracias. Lleva cinco años a punto de concluir.' },
  honda: { tipo: 'enemigo', clase: 'Zombi', nombre: 'El ex alumno', apodo: 'El que tira piedras', color: 'red', frase: '¡Que se vayan!', lore: 'Estudió en la UASD, o casi. Cuando una raíz lo levantó tenía una piedra en la mano, y no ha visto motivo para soltarla. Apunta bien: práctica no le falta.' },
  bachatero: { tipo: 'enemigo', clase: 'Zombi', nombre: 'El bachatero', apodo: 'El Amargue', color: 'blue', frase: 'Esta se la dedico a usted.', lore: 'Murió a mitad de una canción y volvió para terminarla. Va de una mujer que se fue. Hace cinco años que se fue. La canción sigue.' },
  dembow: { tipo: 'enemigo', clase: 'Zombi', nombre: 'El dembowsero', apodo: 'El del video', color: 'red', frase: 'Ponle más bajo.', lore: 'Capucha, cadena y pistola: lo enterraron con la ropa del video. Dispara de lado porque así salía mejor. El video no llegó a salir.' },
  balaguer: { tipo: 'personaje', clase: 'Fantasma', nombre: 'Joaquín Balaguer', apodo: 'El que guía sin contestar', color: 'blue', frase: 'La pregunta está muy bien formulada.', lore: 'Ciego, cortés y azul. Conoce todos los caminos hacia abajo y los explica en prosa excelente. Lo que usted le pregunte, no. Tiene un libro con una página en blanco.' },
  trujillo: { tipo: 'jefe', clase: 'Jefe', nombre: 'Trujillo', apodo: 'El Generalísimo', color: 'red', frase: '¡Firmes!', lore: 'La raíz le devolvió el cuerpo y él pidió las medallas. Guarda la salida del cañaveral. A Aguesto le reconoció el apellido: un Rodríguez le desobedeció una vez, y no lo olvida.' },
  dracula: { tipo: 'jefe', clase: 'Jefe', nombre: 'Drácula', apodo: 'El pretendiente', color: 'violet', frase: '¿Da usted su permiso?', lore: 'Cortejó a una doncella hace siglos. Ella ha vuelto con otro nombre, y no por su gusto. Es el único monstruo de esta isla que pide permiso para entrar.' },
  presidente: { tipo: 'jefe', clase: 'Jefe', nombre: 'Don Fabricio Puntual', apodo: 'El presidente', color: 'gold', frase: 'Yo solo quería que se despertara.', lore: 'Presidente de Puntual Agrogenética. Quiso revivir a su hija y firmó con quien creyó que era el diablo. Hizo el virus. Ella despertó; con ella, todos los demás.' },
  alba: { tipo: 'personaje', clase: 'La hija', nombre: 'Alba Puntual', apodo: 'La que nadie consultó', color: 'orange', frase: '¿A mí me preguntó alguien?', lore: 'Murió hace años y la despertaron sin pedirle opinión. Recuerda dos vidas: la suya y la de una doncella a la que un conde escribía. En las dos decidieron otros.' },
  cuenta: { tipo: 'jefe', clase: 'Aberración', nombre: 'La Cuenta', apodo: 'La que se hizo pasar', color: 'bone', frase: 'Firme aquí.', lore: 'No es el diablo, pero vio que al diablo la gente le lee el contrato. No odia ni quiere: suma. Lleva sumando desde antes de que hubiera nadie que contara.' },
};
