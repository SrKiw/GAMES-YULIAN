// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-27
// Everything said in the first slice of the story mode, and who gets to say it when.
// The people in it are fiction or long dead: no line is a real quote, and no voice imitates anybody.
'use strict';

// One scene: { id, en?, si?, dice, pone?, repite? }
//   en      the moment, for whoever speaks at more than one: frase('trujillo', 'entrada')
//   si      { sabe, noSabe: a fact or several; cls: who went down, or several; bajadas: runs made, at least }
//   dice    [[who, line], ...] who: a key of FICHAS, or 'yo', the hero being played. A line may be one per class.
//   pone    the fact it leaves behind
//   repite  it can be said again. All the others are said once, ever.
// The first scene that fits and has not been said wins; so what matters most goes on top, what repeats at the bottom.
const DIALOGOS = {
  heroes: [
    { id: 'radio', en: 'radio', repite: true, dice: [
      ['gobierno', 'Dominicanos y dominicanas, buenas noches. Seré breve.'],
      ['gobierno', 'Hace cinco años que se levantaron los muertos. El origen, al parecer, es una batata.'],
      ['gobierno', 'Cuatro patriotas sobrevuelan la zona. Es un avión segurísimo, y con esto concl—']] },
    { id: 'caida', en: 'caida', repite: true, dice: [
      ['sword', '¡Cuéntense! ¡Uno, dos, tres…!'],
      ['archer', '¡Yo pedí la ventanilla! ¡No esta ventanilla!'],
      ['heavy', 'Señoras y señores… desde muy arriba…'],
      ['mage', 'Esto no venía en el curso.']] },
    { id: 'claro', en: 'claro', repite: true, dice: [
      ['yo', { sword: 'Uno. Faltan tres. Tres bengalas: voy.', archer: 'Vivo. Premisa suficiente. ¿Y los otros?', heavy: 'Me levanté antes del tres. Eso cuenta.', mage: 'Respiro. Módulo uno, superado.' }]] },
  ],

  mechi: [
    // Trujillo has fallen for the first time
    { id: 'mechi_cayo', si: { sabe: 'trujillo_cayo' }, pone: 'mechi_sabe_que_cayo', dice: [
      ['yo', { sword: 'Lo relevé, doña.', archer: 'Doña, se cayó. Sin nota al pie: se cayó.', heavy: 'Uno, dos y tres, doña. No se levantó.', mage: 'Doña, lo visualicé en el suelo. Y estaba en el suelo.' }],
      ['mechi', 'Siéntese. Hoy la carne no se la apunto.'],
      ['mechi', 'A ese lo levanta alguien cada noche. Coma, que mañana hay que tumbarlo otra vez.']] },
    // The first arrival, and the first five returns
    { id: 'mechi_0', pone: 'hablo_mechi', dice: [
      ['yo', { sword: 'Buenas noches. Cuatro, y un avión.', archer: 'Buenas. ¿Aquí hay luz? ¿Y café?', heavy: 'Con permiso, doña. Le rompimos la cerca.', mage: 'Paz y luz, hermana.' }],
      ['mechi', 'Se les cayó el avión en mi patio. ¿Ya comieron?'],
      ['mechi', 'Coman, que yo apunto. A quien me debe un plato, esa gente no se lo queda.']] },
    { id: 'mechi_1', si: { bajadas: 1, noSabe: 'trujillo_cayo' }, dice: [
      ['yo', { sword: 'Doña, yo juraría que me mataron.', archer: 'Doña, me morí. Eso contradice todo lo que he leído.', heavy: 'Perdone, doña. Me contaron hasta tres.', mage: 'He visto la luz. Era la de su nevera.' }],
      ['mechi', 'Lo mataron, sí. Fui, enseñé la libreta y me lo devolvieron. Debe un plato.'],
      ['mechi', 'La comida se cobra primero. Traiga fichas y hablamos de lo que le puedo fiar.']] },
    { id: 'mechi_2', si: { bajadas: 2 }, dice: [
      ['yo', { sword: 'Le quiero pagar lo que debo.', archer: 'Doña, ¿cuánto llevo apuntado?', heavy: 'Doña, traje para saldarle la cuenta.', mage: 'Hermana, vengo a cerrar deudas.' }],
      ['mechi', 'Pague lo que quiera. Todo no. Siempre me deja un plato.'],
      ['mechi', 'Uno que yo conocí me pagó completo antes de irse. No me pregunte.']] },
    { id: 'mechi_3', si: { bajadas: 3 }, dice: [
      ['yo', { sword: '¿Quién abre las puertas ahí abajo?', archer: 'Las puertas anuncian lo que dan. Sospechoso.', heavy: 'Doña, ¿por qué puerta me meto?', mage: 'Las puertas me hablan. No como metáfora.' }],
      ['mechi', 'Si le queda poca sangre, la de la cura. Eso no es cobardía, es cocina.'],
      ['mechi', 'Y si está bueno y sano, la carta. Las fichas tráigamelas a mí.']] },
    { id: 'mechi_4', si: { bajadas: 4 }, dice: [
      ['yo', { sword: '¿No tiene batata, doña?', archer: '¿Y batata? Digo, por curiosidad académica.', heavy: '¿Un chin de batata, si le queda?', mage: 'Yo antes recomendaba mucho la batata. Antes.' }],
      ['mechi', 'De esa no entra aquí. La puse tres horas al fuego y no se ablandó.'],
      ['mechi', 'Comida que no se ablanda no es comida. Es otra cosa haciéndose pasar.']] },
    { id: 'mechi_5', si: { bajadas: 5 }, dice: [
      ['yo', { sword: 'Doña, ¿usted no duerme?', archer: '¿Esto lleva abierto cinco años sin cerrar?', heavy: 'Descanse, doña. Yo le cuido la puerta.', mage: 'Hermana, ¿usted cuándo descansa?' }],
      ['mechi', 'Cuando vuelvan los que faltan. Uno se queda con la candela prendida.'],
      ['mechi', 'Cuatro bajan, cuatro suben. Esa es la única cuenta que me importa.']] },
    // Who went down last
    { id: 'mechi_sword', si: { bajadas: 1, cls: 'sword' }, dice: [
      ['mechi', 'Sargento. Le serví doble.'],
      ['sword', 'Doña, sobre su hijo…'],
      ['mechi', 'Coma. Eso me lo dice usted cuando pueda, no cuando deba.']] },
    { id: 'mechi_archer', si: { bajadas: 1, cls: 'archer' }, dice: [
      ['mechi', 'Licenciado, baje esos papeles de la mesa, que ahí se come.'],
      ['archer', 'Todavía no soy licenciado, doña.'],
      ['mechi', 'Alguien tiene que ir adelantando.']] },
    { id: 'mechi_heavy', si: { bajadas: 1, cls: 'heavy' }, dice: [
      ['heavy', 'Doña, ese cartel de ahí atrás, donde salgo yo… ¿cuánto pide?'],
      ['mechi', 'Un millón. Y si alguien trae el millón, dos.'],
      ['mechi', 'Ahí está seguro. Y enderécese, que en el cartel está más derecho.']] },
    { id: 'mechi_mage', si: { bajadas: 1, cls: 'mage' }, dice: [
      ['mage', 'Le bendije el colmado, hermana. Sin costo.'],
      ['mechi', 'Gracias. El plato sí se lo cobro.'],
      ['mechi', 'Y coma despacio, que a usted se le nota el susto.']] },
    // Always at hand
    { id: 'mechi_a', repite: true, dice: [['mechi', '¿Ya comió? Entonces no me hable todavía.']] },
    { id: 'mechi_b', repite: true, dice: [['mechi', 'Deje un plato sin pagar, que así me quedo tranquila.']] },
    { id: 'mechi_c', repite: true, dice: [['mechi', 'Hoy fío. Mañana, quién sabe. Aproveche que es hoy.']] },
    { id: 'mechi_d', repite: true, dice: [['mechi', 'Límpiese los pies. La guerra se queda en la puerta.']] },
  ],

  balaguer: [ // he does help: what he says of the boss and the doors is true. What he is asked is another matter
    { id: 'balaguer_cayo', si: { sabe: 'trujillo_cayo' }, pone: 'balaguer_sabe_que_cayo', dice: [
      ['yo', { sword: 'Cayó. ¿Usted lo conoció?', archer: 'Doctor, cayó. Usted estuvo a su lado. ¿Qué vio?', heavy: 'Se cayó el hombre ese. ¿Era amigo suyo?', mage: 'Cayó. Noto en usted un bloqueo con ese tema.' }],
      ['balaguer', 'Aquella fue una época de la que se ha escrito mucho. Le agradezco el interés.'],
      ['balaguer', 'Detrás de él se sigue bajando. Y abajo hay alguien dormido: hable quedo.']] },
    { id: 'balaguer_0', pone: 'hablo_balaguer', dice: [
      ['yo', { sword: 'Identifíquese.', archer: '¡Doctor! Yo estoy escribiendo una tesis sobre usted.', heavy: 'Buenas noches, señor. Se le ve la pared por detrás.', mage: 'Yo no lo invoqué. Que conste que yo no fui.' }],
      ['balaguer', 'Un pasajero más, amigo mío. Me senté en la ventanilla y ya nadie me pidió el asiento.'],
      ['balaguer', 'Conozco el camino hacia abajo. Pregúnteme lo que guste; quizá hasta le conteste.']] },
    { id: 'balaguer_1', si: { bajadas: 1 }, dice: [
      ['yo', { sword: '¿Qué puerta me conviene?', archer: 'Doctor, sobre las puertas: ¿hay un criterio?', heavy: 'Señor, ¿por dónde entro?', mage: '¿Qué puerta tiene mejor energía?' }],
      ['balaguer', 'Cada una anuncia su premio, y cumple. En política aquello me habría ahorrado mucho.'],
      ['balaguer', 'Las cartas solo salen de ahí. Al principio, cartas; la cura, cuando duela.']] },
    { id: 'balaguer_2', si: { bajadas: 2 }, dice: [
      ['yo', { sword: 'El del fondo. Hábleme de él.', archer: 'El del fondo, doctor. Una semblanza breve.', heavy: '¿Y cómo se le entra al del fondo?', mage: 'Al fondo hay alguien con el ego muy inflamado.' }],
      ['balaguer', 'Un hombre que no soporta estar sin tropa. Rómpale la fila y lo verá solo.'],
      ['balaguer', '¿Que si lo conocí? Qué verbo tan amplio.']] },
    { id: 'balaguer_3', si: { bajadas: 3 }, dice: [
      ['yo', { sword: '¿Cómo se esquiva lo que tira?', archer: 'Doctor, necesito el dato, no la metáfora.', heavy: 'Señor, dicen que tira agua. ¿Qué hago?', mage: 'Soñé con un agua roja. ¿Eso es malo?' }],
      ['balaguer', 'Mire el suelo, no a él. Antes de salir se pinta entero. Se sale por los lados.'],
      ['balaguer', 'De lo que lleva esa agua no voy a hablar. Tampoco hablé entonces.']] },
    { id: 'balaguer_4', si: { bajadas: 4 }, dice: [
      ['yo', { sword: '¿Cuándo le pego?', archer: '¿Tiene un momento débil? Defina «momento».', heavy: '¿Y cuándo se cansa?', mage: '¿Cuándo baja la guardia?' }],
      ['balaguer', 'Después del agua se queda quieto. Está esperando el aplauso.'],
      ['balaguer', 'No se lo dé. Yo lo di muchas veces y no servía para nada.']] },
    { id: 'balaguer_5', si: { bajadas: 5 }, dice: [
      ['yo', { sword: '¿Qué libro es ese?', archer: 'Doctor, esa página. La que está en blanco.', heavy: 'Señor, se le quedó una hoja sin escribir.', mage: 'Ese libro pesa más que usted.' }],
      ['balaguer', 'Memorias. Las mías, que son las que mejor recuerdo.'],
      ['balaguer', 'Está en blanco, sí. Le agradezco que la haya encontrado. Baje con cuidado.']] },
    { id: 'balaguer_sword', si: { bajadas: 1, cls: 'sword' }, dice: [
      ['balaguer', 'Rodríguez. Procure no dar el apellido allá al fondo.'],
      ['sword', '¿Por qué?'],
      ['balaguer', 'Porque hay quien olvida a sus muertos y no a sus desobedientes.']] },
    { id: 'balaguer_archer', si: { bajadas: 1, cls: 'archer' }, dice: [
      ['archer', 'Yo lo defiendo en la UASD, doctor. Me retiraron el saludo.'],
      ['balaguer', 'Joven, me defiende usted mejor de lo que yo me atrevería.'],
      ['balaguer', 'Cite con cuidado. Las comillas también acusan.']] },
    { id: 'balaguer_heavy', si: { bajadas: 1, cls: 'heavy' }, dice: [
      ['heavy', 'Le abrí la puerta, señor.'],
      ['balaguer', 'Muy amable. Hace tiempo que las atravieso, pero la costumbre me conmueve.'],
      ['balaguer', 'Abajo, avance pegado al borde. El centro es para quien quiere salir en la foto.']] },
    { id: 'balaguer_mage', si: { bajadas: 1, cls: 'mage' }, dice: [
      ['mage', '¿Usted también oye que alguien le aprueba las cosas?'],
      ['balaguer', 'Lo oí una vez. Se parecía mucho al diablo, y no era.'],
      ['balaguer', 'Debí decirlo antes. Me pasa con casi todo.']] },
    { id: 'balaguer_a', repite: true, dice: [['balaguer', 'Mire el suelo, amigo mío. El suelo no ha mentido nunca.']] },
    { id: 'balaguer_b', repite: true, dice: [['balaguer', 'La pregunta está muy bien formulada. La conservaré.']] },
    { id: 'balaguer_c', repite: true, dice: [['balaguer', 'Primero la tropa; después, el hombre. Sin fila se le ve pequeño.']] },
    { id: 'balaguer_d', repite: true, dice: [['balaguer', 'Con la vida entera, carta. Con la vida a medias, cura. Lo demás es literatura.']] },
  ],

  trujillo: [ // read while fighting: the shorter the better
    { id: 't_entra_sword_1', en: 'entrada', si: { cls: 'sword' }, pone: 'vio_trujillo', dice: [
      ['trujillo', '¡Firmes! …Rodríguez. Ese apellido me debe una orden.'],
      ['sword', 'Yo a usted no lo conozco.'],
      ['trujillo', 'Su abuelo dejó cruzar un río a quien yo dije que no. Eso no se hereda gratis.']] },
    { id: 't_entra_sword_2', en: 'entrada', si: { cls: 'sword', sabe: 'vio_trujillo' }, dice: [
      ['trujillo', '¡Sargento! ¿Quién le dio permiso para volver?'],
      ['sword', 'Mi abuelo.'],
      ['trujillo', '¡Escolta! A ese me lo dejan a mí.']] },
    { id: 't_entra_sword_3', en: 'entrada', si: { cls: 'sword', sabe: 'trujillo_cayo' }, dice: [
      ['trujillo', 'Un sargento no releva a nadie, Rodríguez.'],
      ['sword', 'Ya lo relevé una vez.'],
      ['trujillo', '¡Eso no consta!']] },
    { id: 't_entra_otro_1', en: 'entrada', si: { cls: ['archer', 'heavy', 'mage'] }, pone: 'vio_trujillo', dice: [
      ['trujillo', '¡Firmes! ¿Dónde está el Rodríguez?'],
      ['yo', { archer: 'No vino. Vengo yo, con preguntas.', heavy: 'Hoy le toca conmigo, señor.', mage: 'No vino. Y yo tampoco quería venir.' }],
      ['trujillo', 'Tráiganmelo. Usted, mientras tanto, estorba.']] },
    { id: 't_entra_otro_2', en: 'entrada', si: { cls: ['archer', 'heavy', 'mage'], sabe: 'vio_trujillo' }, dice: [
      ['trujillo', 'Otra vez sin el Rodríguez.'],
      ['yo', { archer: 'De usted no hay tesis. De usted hay sentencia.', heavy: 'A usted no le cuento hasta tres. Hasta uno.', mage: 'Suelte lo que carga. Son demasiadas medallas.' }],
      ['trujillo', '¡Escolta! Cierren la fila.']] },
    { id: 't_entra_sword_r', en: 'entrada', repite: true, si: { cls: 'sword' }, dice: [['trujillo', 'Rodríguez. De aquí no sale nadie.'], ['sword', 'De eso vengo a hablarle.']] },
    { id: 't_entra_otro_r', en: 'entrada', repite: true, si: { cls: ['archer', 'heavy', 'mage'] }, dice: [
      ['trujillo', '¿Y el Rodríguez? Sigo esperando.'], ['yo', { archer: 'Le manda saludos. Yo le mando un virote.', heavy: 'Está cenando. Vine yo.', mage: 'Me dijo que empezáramos sin él.' }]] },

    { id: 't_mitad_sword', en: 'mitad', si: { cls: 'sword' }, dice: [['trujillo', '¡Una orden es una orden!'], ['sword', 'Yo cumplí una así. No la cumplo dos veces.']] },
    { id: 't_mitad_otro', en: 'mitad', si: { cls: ['archer', 'heavy', 'mage'] }, dice: [['trujillo', '¡Que venga el Rodríguez a verlo!'], ['yo', { archer: '¡Argumente! ¡O pelee!', heavy: 'Mírenme a mí, señor. Estoy aquí.', mage: 'Está gritando. Eso es que duele.' }]] },
    { id: 't_mitad_r1', en: 'mitad', repite: true, dice: [['trujillo', '¡Escolta! ¡Cierren la fila!']] },
    { id: 't_mitad_r2', en: 'mitad', repite: true, dice: [['trujillo', '¿Quién rompió la formación?']] },

    // Never a joke here, and never a word about whose bodies they are
    { id: 't_rio_1', en: 'rio', pone: 'vio_rio', dice: [['trujillo', 'Río Rojo.'], ['yo', { sword: '¡A los lados! ¡Fuera del agua!', archer: '¡Por los lados! ¡Corran!', heavy: '¡A un lado! ¡Ya!', mage: '¡Al borde! ¡No miren, salgan!' }]] },
    { id: 't_rio_r', en: 'rio', repite: true, dice: [['yo', { sword: '¡A los lados!', archer: '¡Fuera del cono!', heavy: '¡Al borde!', mage: '¡Por los lados!' }]] },

    { id: 't_gana_sword', en: 'gana', si: { cls: 'sword' }, dice: [['trujillo', 'Apúntenlo. Un Rodríguez menos.'], ['sword', 'Quedan… los que cruzaron.']] },
    { id: 't_gana_otro', en: 'gana', si: { cls: ['archer', 'heavy', 'mage'] }, dice: [['trujillo', 'La próxima vez, que venga el sargento.']] },
    { id: 't_gana_r1', en: 'gana', repite: true, dice: [['trujillo', 'De aquí nunca ha salido nadie.']] },
    { id: 't_gana_r2', en: 'gana', repite: true, dice: [['trujillo', 'Retírenlo. Y barran.']] },

    { id: 't_cae_sword', en: 'cae', si: { cls: 'sword' }, dice: [['trujillo', '¡Rodríguez! ¡Le ordeno…!'], ['sword', 'Queda usted relevado.']] },
    { id: 't_cae_otro', en: 'cae', si: { cls: ['archer', 'heavy', 'mage'] }, dice: [['trujillo', 'Díganle al Rodríguez… que lo espero.'], ['yo', { archer: 'Se lo diré. Con otra redacción.', heavy: 'Uno. Ya está.', mage: 'Descanse. O no. Usted, no.' }]] },
    { id: 't_cae_r1', en: 'cae', repite: true, dice: [['trujillo', 'Me levantarán. Siempre hay quien me levante.']] },
    { id: 't_cae_r2', en: 'cae', repite: true, dice: [['trujillo', '¿Dónde está… mi escolta?']] },
  ],

  // The Sra. Mechi's notebook: what tokens buy. Prices and amounts belong to viaje.js.
  mejoras: {
    vida: { nombre: 'Plato hondo', frase: 'Más vida máxima. «Usted está muy flaco para esto».' },
    cura: { nombre: 'Termo de caldo', frase: 'Te curas un poco al entrar en cada sala. «Se toma caliente».' },
    plato: { nombre: 'Un plato más', frase: 'Te levantas una vez más por bajada. «Me lo apunta a mí».' },
  },
  // What a door promises
  premios: {
    carta: { nombre: 'Carta', frase: 'Tres vales sobre la mesa. Te quedas uno.' },
    fichas: { nombre: 'Fichas', frase: 'Latón del ingenio. La Sra. Mechi sí lo acepta.' },
    cura: { nombre: 'Cura', frase: 'Un caldo tapado, todavía caliente.' },
  },
};

// ---- Who says what --------------------------------------------------------------------------
const enLista = v => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const cabeEscena = (si, e) => !si || (enLista(si.sabe).every(e.sabe) && !enLista(si.noSabe).some(e.sabe) && (!si.cls || enLista(si.cls).includes(e.cls)) && e.bajadas >= (si.bajadas || 0));
/** The first scene that fits and has not been said; if all have, the least worn of the ones that repeat. */
function eligeEscena(escenas, en, e) {
  const caben = escenas.filter(s => s.en === en && cabeEscena(s.si, e)), nueva = caben.find(s => !s.repite && !e.veces(s.id));
  return nueva || caben.filter(s => s.repite).reduce((a, s) => (!a || e.veces(s.id) < e.veces(a.id) ? s : a), null);
}
const YA_DICHO = {}; // this visit's count; what must last goes through hecho()
/**
 * What `quien` ('mechi', 'balaguer', 'trujillo', 'heroes') says now, marked as said; its fact, if it leaves one, is set.
 * `en`: heroes: radio, caida, claro. trujillo: entrada, mitad, rio, gana (he wins), cae (he falls).
 * @returns {{ id: string, dice: [string, string][] } | null} lines ready to show: 'yo' is already the hero
 */
function frase(quien, en) {
  const G = typeof guardado === 'undefined' || !guardado ? {} : guardado, conoce = typeof sabe === 'function' ? sabe : id => !!(G.hechos || {})[id], apunta = id => { if (typeof hecho === 'function') hecho(id); };
  const enPelea = !['mechi', 'balaguer'].includes(quien) && typeof me !== 'undefined' && me, cls = (enPelea ? me.cls : G.ultimo) || (typeof elegida === 'undefined' ? 'sword' : elegida);
  const s = eligeEscena(DIALOGOS[quien], en, { cls, bajadas: G.bajadas || 0, sabe: id => !!conoce(id), veces: id => (YA_DICHO[id] || 0) + (conoce('dicho_' + id) ? 1 : 0) }); if (!s) return null;
  YA_DICHO[s.id] = (YA_DICHO[s.id] || 0) + 1; if (!s.repite) apunta('dicho_' + s.id); if (s.pone) apunta(s.pone); return resuelveEscena(s, cls);
}
const resuelveEscena = (s, cls) => ({ id: s.id, dice: s.dice.map(([q, t]) => [q === 'yo' ? cls : q, typeof t === 'string' ? t : t[cls]]) });

// ---- The check: probarDialogos() in the console, or from node. An empty list is a pass ----------
const HECHOS_DE_FUERA = ['trujillo_cayo']; // set by viaje.js, not by any line
function probarDialogos() {
  const mal = [], CLS = ['sword', 'archer', 'heavy', 'mage'], QUIEN = ['mechi', 'balaguer', 'trujillo', 'heroes'], todas = QUIEN.flatMap(q => DIALOGOS[q]), dichas = new Set(), ids = new Set();
  const puestos = new Set([...HECHOS_DE_FUERA, ...todas.map(s => s.pone).filter(Boolean)]), corta = (t, donde) => { if (typeof t !== 'string' || !t.trim() || [...t].length > 90) mal.push(`${donde}: vacía o de más de 90: ${t}`); };
  for (const s of todas) {
    if (ids.has(s.id)) mal.push('id repetido: ' + s.id); ids.add(s.id); const si = s.si || {};
    for (const h of [...enLista(si.sabe), ...enLista(si.noSabe)]) if (!puestos.has(h)) mal.push(`${s.id}: nadie pone el hecho ${h}`);
    if (enLista(si.sabe).some(h => enLista(si.noSabe).includes(h))) mal.push(s.id + ': pide saber y no saber lo mismo');
    for (const c of si.cls ? enLista(si.cls) : CLS) for (const [q, t] of resuelveEscena(s, c).dice) { corta(t, `${s.id} (${c})`); if (typeof FICHAS !== 'undefined' && !FICHAS[q]) mal.push(`${s.id}: ${q} no está en FICHAS`); }
    if (s.dice.length > (s.id === 'caida' ? 4 : 3)) mal.push(s.id + ': demasiadas líneas');
  }
  for (const k of ['mejoras', 'premios']) for (const i in DIALOGOS[k]) { corta(DIALOGOS[k][i].nombre, i); corta(DIALOGOS[k][i].frase, i); }
  // Whole campaigns: every hero alone and all four in turn, winning never, early or late, talking three times a visit
  for (const orden of [...CLS.map(c => [c]), CLS]) for (const cae of [Infinity, 1, 6]) {
    const sabidos = new Set(), n = {}, turno = (quien, en, cls, bajadas) => {
      const s = eligeEscena(DIALOGOS[quien], en, { cls, bajadas, sabe: h => sabidos.has(h), veces: id => n[id] || 0 });
      if (!s) return mal.push(`sin nada que decir: ${quien} ${en || ''} ${cls} bajada ${bajadas}`); if (n[s.id] && !s.repite) mal.push('repite lo que no debe: ' + s.id); n[s.id] = (n[s.id] || 0) + 1; dichas.add(s.id); if (s.pone) sabidos.add(s.pone); };
    for (const en of ['radio', 'caida', 'claro']) turno('heroes', en, orden[0], 0);
    for (let b = 0; b <= 20; b++) { const cls = orden[b % orden.length];
      if (b) { for (const en of ['entrada', 'rio', 'mitad', 'rio', b >= cae ? 'cae' : 'gana']) turno('trujillo', en, cls, b); if (b >= cae) sabidos.add('trujillo_cayo'); }
      for (let i = 0; i < 3; i++) { turno('mechi', undefined, cls, b); turno('balaguer', undefined, cls, b); } } }
  for (const s of todas) if (!dichas.has(s.id)) mal.push('no sale nunca: ' + s.id);
  return mal;
}
