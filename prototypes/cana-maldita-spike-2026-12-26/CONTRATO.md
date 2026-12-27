<!-- PROTOTYPE - NOT FOR PRODUCTION -->
<!-- Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito? -->
<!-- Date: 2026-12-26 -->

# Contrato entre las piezas

Cinco piezas se construyen a la vez. Cada una tiene sus ficheros y solo toca esos. Lo que una
necesita de otra está escrito aquí; si falta algo, se añade sin romper lo que hay.

## Lo que pidió la persona (manda sobre todo lo demás)

- Horda frenética con los controles de League of Legends. 3D isométrico con dither. Cañaveral dominicano.
- «estilo de diseño de personaje parecido a ABSOLUM» (dirección, nunca copia de sus personajes).
- «Siento que las hitbox y atacar personajes le falta.»
- «todos los personajes deberian de tener ataques a melee y a distancia obviamente dependiendo la clase
  tendra mas distancia. El swordman siendo el que tiene menos y el archer el que mas.»
- «Necesito que los elementos que te digo sean apoyados narrativamente dentro de la historia (lore)».
- «Creemos una hoja de personaje por todos los personajes que tenemos ahora. EL enemigo base basico es un zombie.»
- «una funcion de recarga que agregue velociadad si recarga bien al archer que tambien sera el personaje
  mas rapido. Su rapidez tambien la recarga son habilidades pasivas.»
- «EL swordsman deberia de incluir algo de si se bebe una cerveza (referencia indirecta a la cerveza presidente)»
- «subir de stats al matar enemegios (experiencia) y ahi integrar mejoras. Bajas de cooldow. Mejoras de vida
  (el sistema de mejoras por stats) 3 cartas por nivel subido que agrega un objeto mejora permanente».
- (17:30, manda sobre lo anterior) «necesito hitbox de colores al rededor de los enemigos y tambien que se
  diferencien mas del ambiente y que haiga variaciones de colores no muy grande para ver los grupos de enemigos
  una paleta de colores saturada pero mas colorida».
- (17:25, desde el portal, manda sobre la historia anterior) «La historia inicial es un grupo de sobrevivientes
  militares que estan en una encomienda de descubrir que pasa en el mundo desde las entrañas de la republica
  dominicana. Swordman (Aguesto Rodriguez) Archer (rudecindo caldeiro orgulloso Uasdiano) Mage (El ¨Guru¨ Pedrito)
  Heavy (La masa Perez - Ex-Luchador Policia Nacional dominicano)».

## Dueños

| Pieza | Ficheros |
|---|---|
| Figuras | `js/motor.js`, `js/figuras.js`, `js/mundo.js` |
| Combate | `js/clases.js`, `js/combate.js`, `js/efectos.js`, `config.js` |
| Mejoras | `js/mejoras.js` |
| Interfaz | `js/interfaz.js`, `js/juego.js`, `index.html` |
| Historia | `js/fichas.js`, `js/voces.js` (nuevo), `historia.md`, `personajes/*.md` |

`js/base.js` (dados con semilla, pantalla, ratón, teclas, sonido) no lo toca nadie; un sonido nuevo se
añade desde el fichero propio: `sfx.nombre = () => {...}`.

Los `<script>` cargan en este orden y comparten un mismo ámbito global: fichas, base, motor, figuras,
mundo, efectos, mejoras, clases, combate, interfaz, juego. Al cargar, un fichero solo usa lo de los
anteriores; dentro de funciones, lo de todos.

## Reglas de código

- Números de diseño en `config.js` con value, min, max y step, leídos con `tune.x` cada vez. Mejoras
  guarda los suyos en su propio fichero, en una tabla.
- El azar que decide el juego sale de `rng()`; el que solo adorna, de `vr()`. Nunca `Math.random`.
- Todo ocurre en el paso fijo (`update(dt)`), nunca con temporizadores.
- Texto para la persona en español, con tildes. Ningún emoji. Texto de 14 px o más en 1280x720.
- PALETA NUEVA, saturada y colorida, con dither. Se acabó el hueso y negro. El mundo es frío y oscuro: tierra
  añil y malva, caña verde azulada con puntas lima, luna turquesa. Los enemigos son cálidos y claros y saltan
  sobre él: carmín, naranja y fucsia. Dorado = lo sagrado y los efectos del héroe. Cada héroe lleva el color
  de su bengala: gold (Aguesto), green (Rudecindo), violet (La Masa), blue (El Gurú), siempre más claro y más
  saturado que el suelo. Regla de valores: el mundo vive en los tonos bajos; los cuerpos, en los altos.
- CUADRILLAS: los zombis van por grupos de color parecido, para verlos venir como grupo. En la historia, el
  ingenio pintaba a cada cuadrilla de un color para contarla de lejos. Son tres vecinas:
  `const CUADRILLAS = [{ nombre: 'roja', hex: '#ff2e4d' }, { nombre: 'anaranjada', hex: '#ff7a1f' }, { nombre: 'fucsia', hex: '#ff3fa4' }]`
  La define Figuras en js/motor.js. Combate pone `f.cuad` (0, 1 o 2) al crear el enemigo: el mismo para los que
  llegan juntos. La ciguapa es turquesa (`#2fe0d0`) y el bacá rojo puro (`#ff1a1a`): `f.hex` lo da `colorDe(f)`,
  también de Figuras.
- AROS: cada enemigo vivo y visible lleva siempre su caja de daño dibujada en el suelo con su color: un aro del
  radio exacto donde recibe golpes. Lo dibuja Combate. Figuras le pone el contorno del cuerpo del mismo color.
- Código compacto y claro como el que hay, con un comentario corto donde haga falta. Cabecera de tres líneas.

## Estado compartido

```js
me.cls                 // 'sword' | 'archer' | 'heavy' | 'mage'      elegida = la clase escogida
N('hp')                // número de esta clase en config: hp, speed, melee_range, melee_damage, melee_period,
                       // melee_arc, shot_range, shot_damage, shot_period
maxVida()              // vida máxima con mejoras
me.x, me.z, me.yaw, me.mv, me.walk      // sitio, rumbo (0 mira a +z), si anda, fase del paso
me.anim = { name, t, dur }              // lo que hace el cuerpo; k = t / dur, de 0 a 1
   // idle run m1 m2 m3 (golpes de melee, m3 el remate) tiro recarga Q W E R dash beber herido
me.cd.KeyQ ...         // segundos que faltan     SKILLS[code] = { key, cd(), go() } de la clase actual
me.combo               // 0, 1, 2: qué golpe toca
// recursos de clase (Combate los escribe, Interfaz los dibuja, Figuras los puede mostrar)
me.balas, me.cargador, me.recarga = null | { t, dur, a, b, fallo }   // a y b: la marca dorada, de 0 a 1
me.veloz, me.velozT    // cargas de velocidad por recargar bien (0 a 3) y segundos que quedan
me.jumo, me.jumoT      // cervezas encima (0 a 3)
me.presion             // 0 a 100      me.novena // 0 a 9      me.gratis // la siguiente habilidad es gratis
me.nivel, me.xp, xpSiguiente(), me.objetos, me.mods    // Mejoras

foes[] = { id, k: 'z'|'c'|'b', x, z, px, pz, y, yaw, r, hp, max, st, t, rise, dead, hid, flash, walk, shade,
           lean, leanA, sq }   // lean 0..1 cuánto se dobla por un golpe, leanA hacia dónde, sq -1..1 aplastado
   // st: walk wind rest hit (tambaleo) leap charge stun dead
tiros[] = { tipo, x, z, px, pz, dx, dz, ... }          // proyectiles del héroe, los dibuja Combate
```

## Funciones que se pueden llamar desde cualquier pieza

```js
strike(f, dano, kx, kz, op)   // un golpe. op: { tipo: 'melee'|'tiro'|'Q'|'W'|'E'|'R'|'efecto', quiet, aturde }
alive(f), near(f)             // vivo y golpeable; distancia al héroe
say(grande, pequeno, seg)     // cartel     pop(x, y, z, valor, color, tamano)   // número que sube
burst(...), spark(...), stain(...), ring(x, z, r, TINT.x), shake(0..1), blastLight(x, z, fuerza)
impacto(x, y, z, tamano, tinte)      // la estrella de tinta donde entra el golpe (efectos.js)
drawFigure(id, x, z, yaw, escala, anim, k)   // cualquier figura posada: selección, fichas, retratos
```

## Ganchos (mejoras.js los define, Combate los llama)

| Gancho | Cuándo | Recibe |
|---|---|---|
| `golpe` | tras cada golpe del héroe que hace daño | `{ f, dmg, kx, kz, tipo }` |
| `muerte` | al morir un enemigo | `{ f, kx, kz, tipo }` |
| `herida` | tras recibir daño | `{ d, x, z }` |
| `mortal` | la vida llega a 0; si alguno devuelve true, no muere | — |
| `dash` | al empezar una esquiva | `{ x, z, dx, dz }` |
| `habilidad` | tras lanzar una tecla | `{ code }` |
| `paso` | cada paso de simulación | `dt` |

`me.mods` (Mejoras los cambia, Combate los respeta). Multiplican, 1 es nada: `vida vel dano melee tiro
cadencia enfria area alcance empuje cura xp marca presion`. Suman, 0 es nada: `robo armadura critico
proyectiles perfora regen cargador jumo novena`. `enfria` multiplica la espera: 0.9 es un 10 % menos.

## Cómo se trabaja

Cada pieza trabaja en su copia y al acabar copia solo sus ficheros a la carpeta del juego.
Quien integra prueba el conjunto.

## Segunda tanda (21:07): grupos, distancia, niveles, dificultad, revivir

Palabras de la persona: «los enemigos anda en grupos mixtos de enemigos. Se mueven como en juegos de grupos
grandes. Manejar la dificultad. agregar la posibilidad de revivir. agregar variadad de enemigos a distancia.
Agregar rondas dentro de niveles. resaltar los límites de los niveles. agregar sonidos de muerte satisfactorios».

| Pieza | Lo suyo |
|---|---|
| Combate | grupos y su movimiento, enemigos a distancia, sonidos de muerte, topes del campo con `limite` |
| Rondas (el agente de interfaz) | `js/rondas.js` nuevo: niveles, rondas, dificultad, revivir; su HUD y sus pantallas |
| Figuras | cuerpos de los que atacan de lejos; el borde del nivel en `js/mundo.js` |

`js/rondas.js` carga después de combate.js. Desde ahora manda él en quién sale y cuándo: juego.js llama a
`rondaStep(dt)` en lugar de `hordeStep(dt)`.

```js
// Combate
llamarGrupo({ x, z, cuad, gente: { normal: 8, chico: 4, grande: 1, honda: 1, escupe: 1, fusil: 0 } })  // devuelve el grupo
grupos[]                     // { id, x, z, cuad, vivos, estado: 'marcha' | 'ataque' }   f.grupo = id
f.oficio                     // undefined | 'honda' | 'escupe' | 'fusil'   (siempre k 'z'; Figuras lo dibuja)
tirosEnemigos[]              // proyectiles de los muertos
// Rondas
dif = { id, nombre, gente, vida, dano, vel, revivir, xp }   // multiplicadores; Combate los aplica a los enemigos
nivelActual = { n, nombre, rondas }, ronda = { n, de, faltan, pausa }
// Figuras, en mundo.js
let limite = 34              // media anchura jugable; Rondas la cambia con ponerLimite(n), Combate frena en ella
```

## Tercera tanda: palabras de la persona (canon)

**Historia.** «El presidente de la empresa fue engañado por una entidad cósmica, haciéndose pasar por el diablo.
El presidente estaba intentando revivir a su hija, que resulta ser la reencarnación de una doncella que era
cortejada por Drácula. La entidad hace que cree un virus que afecta el mundo; el juego transcurre 5 años después.»

**Modos.** «El modo de oleadas es el juego principal pero quiero un modo historia de niveles similares a Hades, con la
misma mecánica de morir, volver a un lobby y ir mejorando poco a poco.» Cada personaje con variaciones de armas (efectos
y sinergias) y skins. Un lugar donde inyectarse el virus: versión mutada de sí mismo que «maldice» esa run. Algunos
jefes se vuelven aliados; otros no, son mutaciones o aberraciones cósmicas que revelan que hay más allá de lo que se ve.
Antes de cada run eliges personaje: ese es el protagonista y los demás, secuaces; la historia avanza igual. Intro: los
cuatro caen de un avión. Un diseñador de niveles, aunque las runs de historia sean procedurales.

**Personas.** Balaguer, fantasma que guía en el lobby. Trujillo, mutado en zombi, es un jefe con soldados especiales
y la habilidad «Río Rojo», un cono de agua con sangre y cadáveres; odia a Aguesto. Rudecindo estudiaba Filosofía y es
fanático de Balaguer; es amigo de un dirigente del transporte. Es «La Masa» Pérez, con comillas. La banda sonora, en la
ficción, es de «La Autoridad de la Cosa Irrevocablemente Juzgada».

**Reglas para lo delicado.** Balaguer y Trujillo son figuras históricas muertas: van con su nombre. Nadie vivo lleva
su nombre ni se le parece de forma identificable: el dirigente y su sindicato son inventados («Fenatranque»). La sátira
es contra el poder, nunca contra las víctimas: los cuerpos del Río Rojo no hablan, no son chiste, no dejan botín y el
juego no dice quiénes son. Ninguna voz imita a una persona real.

**Zombis (nota del 27 de diciembre).** «Quiero que todos los zombies partan de colores grises y que en sus espaldas se
vean las batatas moradas mutadas y virus.» El color de cuadrilla queda en el contorno y el aro.

| Pieza | Lo suyo en esta tanda |
|---|---|
| Combate | piedras de ex alumnos de la UASD (`oficio 'honda'`); `'bachatero'` y `'dembow'` (pistola); E de Rudecindo: muralla de gomas; R de Rudecindo: el dirigente manda sus guaguas; grito «¡OH SÍ, HERMANO!» al llegar a 90 de ovación; `sfx.grunido(cls)` |
| Figuras | los cuatro héroes según sus láminas (en curso); brazo raro de La Masa; ciguapa; cuerpos de `honda`, `bachatero` y `dembow`; más separación entre personajes y ambiente |
| Interfaz | un solo sistema de letra y paneles; descripción al pasar el cursor por las habilidades; elegir personaje: el elegido sobresale y gruñe; «La Masa» Pérez |
| Historia | canon nuevo en historia.md, hojas y voces; `modo-historia.md` |
| Integración | ritmo de niveles (mejoras.js), juntar y probar |

## Cuarta tanda: primera porción del modo historia (aprobada por la persona el 27 de diciembre)

Diseño: `modo-historia.md`, sección 9. Decidido: en este modo las cartas salen **solo de las puertas** y subir de nivel
da vida; Trujillo es el primer jefe; el final lo decide Alba. El modo de oleadas no cambia. Se hace en el navegador.

**Listo cuando:** se muere, se vuelve y se baja otra vez en menos de un minuto sin que nadie lo explique; Trujillo se
puede vencer sin mejoras; el Río Rojo se esquiva mirando el suelo.

| Fichero nuevo | Dueño | Qué es |
|---|---|---|
| `js/salas.js` | Viaje (agente de mejoras) | salas como datos puros y el generador con semilla |
| `js/viaje.js` | Viaje | el modo: partida guardada, hechos, bajada, puertas, premios, muerte y vuelta, intro |
| `js/lobby.js` | Viaje | el colmado: caminar, hablar, comprar, elegir protagonista |
| `js/dialogos.js` | Historia | todas las frases de esta porción, con su condición |
| `js/trujillo.js` | Combate | el jefe, la Escolta y el Río Rojo |
| cuerpos en `js/figuras.js` | Figuras | Trujillo, la Escolta, Balaguer fantasma, el avión estrellado y el colmado |

```js
// salas.js: datos puros (JSON válido), para que el diseñador de niveles las pinte después
SALAS[] = { id, zona: 1, nombre, ancho, alto, entrada: [x, z], puertas: [[x, z], ...],
            piezas: [{ tipo: 'cana' | 'palma' | 'cerca' | 'piedra' | 'fuego', x, z, r?, giro? }],
            oleadas: [{ gente: { normal: 8, honda: 2 }, en: [[x, z], ...] }], jefe?: 'trujillo' }
generarBajada(semilla, zona)    // -> [{ sala, puertas: [{ a, premio: 'carta' | 'fichas' | 'cura' }] }]
// viaje.js
modo                            // 'oleadas' | 'historia'
viaje = { bajada, sala, semilla, premio }
guardado = { version: 1, fichas, bajadas, hechos: {}, mejoras: {}, ultimo: 'sword' }   // localStorage, siempre con try
hecho(id), sabe(id)             // «trujillo_cayo», «hablo_balaguer_1»
// trujillo.js
empezarJefe('trujillo', { x, z }), jefe = { vida, max, fase, nombre } | null   // la barra de vida la dibuja Interfaz
// dialogos.js
DIALOGOS.mechi / .balaguer / .trujillo / .heroes = [{ id, si: { sabe?, noSabe?, cls?, bajadas? }, dice: [[quien, texto], ...], pone?: 'hecho' }]
frase(quien)                    // la primera que cumple y no se ha dicho
```

Las escenas nuevas se registran desde su propio fichero. Lo que haga falta tocar en `juego.js` o `index.html` se pide
a la integración, con la línea exacta. Sin cuerpo o sin diálogo todavía, cada pieza funciona con lo que haya.
