// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// Every line the game says out loud. The people in it are fiction or long dead; no voice imitates a real one. Banners are pairs [big, small], ready for say(big, small, seconds):
// big up to 34 characters, small up to 70. Rudecindo's printed sheet tells the story, so they are its headlines.
'use strict';

const VOCES = {
  // The streak climbs the company ladder: foreman, staff office, batey, dismissal, shareholders, auditor. [souls, big, small]
  rachas: [
    [10, 'Diez menos en la nómina', 'El capataz sigue contando con ellos.'],
    [25, 'Recursos Humanos pregunta por ti', 'Les interesa tu perfil.'],
    [50, 'Medio batey en paz', 'El otro medio viene de camino.'],
    [100, 'Despido colectivo', 'Cien. Sin liquidación, pero con tierra.'],
    [200, 'Aviso a los accionistas', 'Doscientas bajas. La junta las atribuye al clima.'],
    [350, 'Alguien ha dejado de sumar', 'Abajo del todo, algo con demasiados ojos levanta la vista.'],
  ],
  // The way-in bell, one pair for each time it rings in a night. After the sixth comes the rooster.
  campana: [
    ['Suena la campana de entrada', 'Turno nuevo. Vienen todos juntos.'],
    ['Segundo turno', 'El primero todavía no ha salido.'],
    ['Tercer turno', 'Siguen dentro los dos primeros.'],
    ['Cuarto turno', 'A doce horas cada uno, el día ya va por cuarenta y ocho.'],
    ['Quinto turno', 'La salida está en obras.'],
    ['Sexto turno', 'Al séptimo se descansa. Lo dice la Biblia, no la empresa.'],
  ],
  // The three crews, in the order of f.cuad: red, orange, pink. The mill gave them the paint; the name is theirs.
  cuadrillas: [
    ['La roja, los Viejos', 'Los primeros en llegar. Nadie les ha dicho que se vayan.'],
    ['La anaranjada, la Candela', 'Quemaban la caña antes del corte. Todavía huelen a humo.'],
    ['La fucsia, los Nuevos', 'Se acabó la pintura roja y la estiraron con blanco.'],
  ],
  // The sizes, as the company grades them for export: small, plain, big.
  calibres: [
    ['Descarte', 'No dio la talla. Corre más que los que la dieron.'],
    ['Comercial', 'El del folleto. Rinde sin descanso.'],
    ['Jumbo', 'Pesa por cuatro. Cobra por ninguno.'],
  ],
  oficios: { // the ones who hit from afar (f.oficio)
    honda: ['El ex alumno', 'Tira piedras por costumbre. El paro acabó hace cinco años.'],
    escupe: ['El catador', 'Probaba la cosecha. Ahora la devuelve.'],
    fusil: ['El vigilante', 'Tenía orden de que no saliera nadie. Sigue vigente.'],
    bachatero: ['El bachatero', 'Canta lo que le duele. En la segunda estrofa le duele a usted.'],
    dembow: ['El dembowsero', 'Dispara de lado, como en el video. A veces acierta.'],
  },
  ciguapa: ['La ciguapa', 'Lee las huellas al revés: va hacia donde apuntan los talones.'],
  baca: ['El bacá', 'Embiste recto y no frena. Que se encuentre una palma.'],
  bacaMuere: ['Garantía ejecutada', 'El contrato se firmó por triplicado. Quedan copias.'],
  alba: ['Falta poco para el alba', 'El gallo no está en nómina: canta cuando quiere. Aguanta.'],
  victoria: ['Cantó el gallo', 'Los muertos se dan por despedidos. Hasta esta noche.'],
  amanecer: ['Amaneció', 'La empresa reclama las horas. Que las pida por escrito.'], // the morning report
  // Whoever owes the Sra. Mechi a plate cannot be put on the payroll: that is why they come back.
  derrota: {
    sword: ['Lo ponen en la fila', 'Debe un plato en el colmado. La Sra. Mechi va a reclamarlo.'],
    archer: ['A repetir el año', 'Debe un café. La Sra. Mechi ya está enseñando la libreta.'],
    heavy: ['Lo contaron hasta tres', 'Debe dos banderas. La Sra. Mechi cobra antes que la empresa.'],
    mage: ['Se quedó sin señal', 'Debe un plato y una bendición. La Sra. Mechi va por él.'],
  },
  revivir: [ // one for each time he gets up again in the same night
    ['Un plato más en la libreta', 'La Sra. Mechi cobra primero. Arriba.'],
    ['Otro plato', 'A este paso no se muere en la vida.'],
    ['El último que queda en la paila', 'Lo dice en serio. Nunca lo dice en serio.'],
  ],
  dificultad: [ // if the levels want a name: easy, normal, hard
    ['Media jornada', 'Vienen menos y pegan menos. No se lo cuente a los otros.'],
    ['Jornada completa', 'Lo que dice el contrato.'],
    ['Horas extra', 'No se pagan. Nunca se han pagado.'],
  ],
  limite: ['Propiedad privada', 'Puntual Agrogenética. La tierra no descansa.'], // the sign on the fence
  inicio: {
    sword: ['Aguanta hasta que cante el gallo', 'Llevan un siglo en su puesto. Vas a relevarlos.'],
    archer: ['Aguanta hasta que cante el gallo', 'En la UASD esto era un jueves. Con menos caña.'],
    heavy: ['Aguanta hasta que cante el gallo', 'Señoras y señores: La Masa Pérez. Nadie aplaude todavía.'],
    mage: ['Aguanta hasta que cante el gallo', 'Módulo uno: respirar. Módulo dos: correr.'],
  },
  nivel: ['Día de pago', 'Tres vales sobre la mesa. La empresa solo respeta uno.'],
  cerveza: [ // the first, the second, the third
    ['Vestida de novia', 'La primera, por San Miguel. Pegas más fuerte.'],
    ['Por los que faltan', 'La segunda, por la escuadra. Pegas todavía más ancho.'],
    ['Ahora bebe San Miguel', 'No está acostumbrado a tener pies: el suelo se mueve.'],
  ],
  // These come every few seconds: the big one alone, over the hero; the pair, only the first time.
  recargaPerfecta: ['Cum laude', 'Cargó en la marca. Corre más que el gas.'],
  recargaFallida: ['A repetir la materia', 'El muelle se traba. Ya le pasó en Lógica, dos veces.'],
  casiOvacion: ['¡Oh sí, hermano!', 'El público ya está de pie. Falta el golpe.'], // "La Masa", when the ovation is almost full
  presionLlena: ['El público se pone de pie', 'No hay público. Revienta igual.'],
  novenaCompleta: ['Nueve testimonios', 'Clientes satisfechos. La próxima habilidad sale gratis.'],
  definitiva: { // the R of each one
    sword: ['Diluvio de machetes', 'En el arca no queda sitio.'],
    archer: ['Paro de Fenatranque', 'Paran todas las guaguas. Encima de alguien.'],
    heavy: ['Desde la tercera cuerda', 'No hay ring. Sube igual.'],
    mage: ['Despertar colectivo', 'Cierra los ojos: la última vez funcionó demasiado.'],
  },
  // What each one says to himself. In another language, number 3 of the archer needs another pun (carrera: degree, run).
  frases: {
    sword: ['Queda usted relevado. Váyase a su casa.', 'Cuéntense. Uno, dos, tres, cuatro. Así se quedan.', 'La sed es del santo. La resaca es mía.',
      'El miedo se queda cuidando el avión.', 'Si suena la campana, no contesten. No es para nosotros.', 'La orden era que no saliera nadie. Orden cancelada.'],
    archer: ['No es huida. Es trabajo de campo.', 'Perdone, ¿usted es, o solo está? Es para la tesis.', 'Once años de carrera, y mírenme: corriendo.',
      'De la batata ya avisé yo. En un volante.', 'La Masa, avise antes de tirar gas. Esta vez.', 'Me sacó un bombero enorme. Cada noche me acuerdo de más.'],
    heavy: ['Uno. Dos. Tres. Gracias por participar.', 'Señoras y señores… Perdón. Es la costumbre.', 'Circulen, por favor. Bueno, ustedes ya no.',
      'Muchacho, póngase el pañuelo. Voy a tirar.', 'En el ring la campana suena dos veces.', '¿Los oyen? Arriba, al fondo. Están de pie.'],
    mage: ['Respira, hermano. No, tú no. Tú estás muerto.', 'Antes pedía y no pasaba nada. Qué tranquilidad.', 'Suelta lo que te pesa. La caña, por ejemplo.',
      'Visualiza la salida. Yo también la estoy buscando.', 'Gracias por tu testimonio. Descansa.', 'Esto no venía en el curso.'],
  },
  mechi: [ // 0-2 they arrive, 3-5 they buy, 6-7 no money, 8-9 they leave, 10-11 they are hurt
    '¿Ya comió? Entonces no me hable todavía.', 'Límpiese los pies. La guerra se queda en la puerta.', 'Cuatro salieron y cuatro entran. Así me gusta a mí la cuenta.',
    'Los plátanos a la derecha, las balas a la izquierda. No me los confunda.', 'Se lo apunto. Usted me paga cuando vuelva, así que vuelve.', 'Batata no vendo. La de ahora no se ablanda ni con tres horas de candela.',
    '¿Y yo le he preguntado si tiene? Siéntese.', 'Hoy fío. Mañana, quién sabe. Aproveche que es hoy.',
    'Deje un plato sin pagar, que así me quedo tranquila.', 'No me corra con la barriga llena. Bueno, si viene el bacá, corra.',
    'Eso no es nada. Siéntese. Que se siente, le he dicho.', 'Primero el caldo. De la sangre hablamos después.',
  ],
  guali: [ // 0-1 he shows up, 2-3 he sells legs, 4-5 arms, 6-7 head, 8-9 he is turned down, 10-11 he sees you worse
    'Psst. Tranquilo, mi rey: yo no obligo a nadie. Yo paso.', 'Qué mala cara traes. Dicho con cariño. Mira lo que te guardé.',
    'Esto era de uno que corría que daba gusto. Frenar no le hizo falta nunca.', 'Con esto no te alcanza nadie. Ni tú mismo, al principio.',
    'El dueño cargaba cuatro sacos. Del quinto no me preguntes.', 'Vas a pegar como dos. El aire, eso sí, es para uno.',
    'Vas a entender cosas. Algunas hasta van a estar ahí.', 'El de antes lo sabía todo. Se le iba algún detalle. El nombre, por ejemplo.',
    'Sin rencor, campeón. Yo no me voy a ningún lado. Eso es lo malo.', 'Haces bien. Lo mismo dijo el anterior, la primera vez.',
    'Esa cara la conozco. Es la de «una más y ya».', 'Te veo flojo, mi rey. Eso se arregla con otra cosa mía.',
  ],
  // ---- Story mode -----------------------------------------------------------------------------
  // Balaguer guides and never quite answers. 0-3 he shows the way, 4-7 he is asked, 8-9 Rudecindo is there, 10-11 after a death
  balaguer: [
    'Hacia abajo hay tres caminos. Los tres los inauguré yo.', 'La puerta de la izquierda tiene mejor prosa. La de la derecha, mejor botín.', 'No veo nada, amigo mío. Por eso me oriento tan bien.', 'Guárdese del cono. No le digo más, porque ya le he dicho bastante.',
    'La pregunta está muy bien formulada. La conservaré.', 'De eso se habló en su momento. Yo no estaba. Estaba al lado.', 'Esa página está en blanco. Le agradezco que la haya encontrado.', '¿Que si yo lo sabía? Qué verbo tan rotundo.',
    'Joven, me defiende usted mejor de lo que yo me atrevería.', 'Cite con cuidado. Las comillas también acusan.',
    'Ha vuelto. Es una costumbre que yo cultivé mucho.', 'Caer es un trámite. Levantarse, una carrera.',
  ],
  trujillo: {
    entrada: ['¡Firmes!', 'Exige que le lean sus cuarenta títulos. Empiece por el machete.'],
    rio: ['Río Rojo', 'Sal del cono.'], // never a joke here, and never a word about whose bodies they are
    aguesto: ['Rodríguez. Ese apellido me debe una orden.', '¡Sargento! ¿A usted quién le dio permiso para salir?', 'Un sargento no releva a nadie.'],
    otros: ['¿Dónde está el Rodríguez?', 'De aquí no sale nadie. De aquí nunca ha salido nadie.'],
    cae: ['Queda relevado', 'Volverá. Los de su clase siempre encuentran quien los levante.'],
  },
  dracula: ['¿Da usted su permiso?', 'He traído tierra de mi país. La de aquí no deja dormir a nadie.', 'Una vez me dijo que no. Vengo a oírlo otra vez, por si oí mal.', 'La cortesía es lo último que se pudre.'],
  presidente: ['Yo solo quería que se despertara.', '¿Usted tiene hijos? Entonces no me explique el precio.', 'Era el diablo. Traía contrato, traía todo.', 'Baje la voz. Está dormida.'],
  alba: ['¿A mí me preguntó alguien?', 'Tengo dos infancias y en ninguna me dejaron abrir la ventana.', 'Dígale al conde que no. Con cariño, pero que no.', 'Mi papá compró el mundo para que yo lo viera. Mire cómo está.'],
  cuenta: ['Firme aquí.', 'Yo no miento. Pregunte usted mejor.', 'El diablo lee bien en todos los idiomas.', 'Faltan cuatro.'],
  banda: 'Banda sonora: La Autoridad de la Cosa Irrevocablemente Juzgada',
  // Doctor Leoncio Fernán, spokesman. He adorns; what to press is written under him by the interface.
  // He never says the name of the company, and never fails to thank it for something.
  gobierno: {
    intro: [
      'Dominicanos y dominicanas, buenas noches. Seré breve: tres puntos, un marco histórico y una conclusión.',
      'Primero. Hace cinco años se cayeron los teléfonos y se levantaron los muertos. El origen, al parecer, es una batata.',
      'La empresa responsable no la nombraré, por prudencia. Este micrófono se lo agradezco, por educación.',
      'Segundo. Ustedes cuatro son, desde ahora, comisión de alto nivel. Bajen y averigüen qué le pasa al mundo.',
      'Aguanten hasta que cante el gallo. Y el tercer punto, que es el fundamental, paso a desarrollarlo ahora mis—',
    ],
    pistas: {
      mover: 'Desde la Antigüedad, el ser humano ha ido de un sitio a otro. Hoy esa responsabilidad recae en usted.',
      melee: 'El diálogo directo se ejerce de cerca; la diplomacia, de lejos. Usted es competente en ambas materias.',
      tajo: 'He aquí una política transversal: un solo corte, y beneficia por igual a toda la fila.',
      escopeta: 'La escopeta descentraliza. Lo que estaba aquí pasa a estar allá, con equidad territorial.',
      combo: 'Fuego primero, disparo después. A esa articulación de esfuerzos la ciencia política la llama sinergia.',
      avanzar: 'Avanzar sin dejar de golpear. No conozco definición más rigurosa de lo que llamamos progreso.',
      recarga: 'Toda reforma tiene su momento. Antes es improvisación; después, nostalgia. Espere la franja dorada.',
      cerveza: 'Ante la cerveza, el Gobierno mantiene una posición equilibrada. A la tercera, el equilibrio lo pone usted.',
      ovacion: 'La popularidad se acumula recibiendo golpes. Cuando se llena, conviene no estar alrededor.',
      testimonios: 'Nueve ciudadanos satisfechos constituyen una tendencia. La siguiente obra no le cuesta nada al erario.',
      aros: 'Por primera vez en la historia, el Gobierno sabe dónde está cada quien: dentro de un círculo de color.',
      cartas: 'Se presentan tres propuestas y se aprueba una. Las otras dos pasan a estudio, donde tendrán larga vida.',
      teclas: 'Señalar es gobernar. Usted apunte, con serenidad, y deje que las instituciones hagan el resto.',
      final: 'Queda lo fundamental: esquivar, y la medida extraordinaria. Aplíquela una vez y explíquela después.',
    },
    derrota: [
      'No es una derrota. Es un punto de inflexión, con los pies por delante.',
      'Ha caído un compatriota. Se ha creado una comisión para levantarlo.',
      'Morir es un proceso, y ustedes ya han completado con éxito la primera etapa.',
      'El Gobierno lamenta la baja y recuerda que el informe seguía siendo para hoy.',
    ],
    victoria: [
      'Ha cantado el gallo. El Gobierno se atribuye el amanecer.',
      'Cumplida la primera de tres metas. Las otras dos las anunciaré en cuanto las conozca.',
      'Frente a la noche anterior, el día registra un crecimiento histórico. Las cifras hablan solas. Yo también.',
    ],
    interrupciones: [ // cut in the middle of a sentence; the last one is a clue to where he broadcasts from
      'Y llegamos así al punto central de mi exposición, que no es otro que—',
      'Concluyo. Y cuando digo «concluyo» me refiero, en sentido estricto, a que empiezo la—',
      'Son tres razones. La primera es histórica. La segunda es la primera, vista desde—',
      '¿Qué es, en rigor, un muerto? Permítanme remontarme a los griegos, que ya en el siglo—',
      'La empresa responsable, cuyo nombre todos conocen y yo no voy a pronunciar, es Punt—',
      'Un momento, compatriotas. Doña, estoy en el aire. No, el saco de arroz no lo he movido, me he sentado en—',
    ],
  },
};
