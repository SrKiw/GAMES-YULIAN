<!-- PROTOTYPE - NOT FOR PRODUCTION -->
<!-- Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito? -->
<!-- Date: 2026-12-27 -->

# Interfaz: un solo sistema

Sale de las láminas del pelotón: negro liso, corte a cuchillo, un color vivo por persona, trama de puntos.

**Antes** (medido): 3 familias de letra, 26 combinaciones de letra y tamaño, 23 colores de relleno, y además
papel crema, estampitas, sellos de goma, marcos con florecitas, cartas con cinco orlas y degradados de trama.

| Qué | Regla |
|---|---|
| Rótulo | **Protest Guerrilla** (OFL), siempre en mayúsculas. Nombres, títulos, números grandes, teclas y botones. |
| Texto | **Asap Condensed 600** (OFL). Todo lo que se lee. Ni cursivas ni otros grosores. |
| Tamaños | 16, 20, 27, 40 y 92. El de 92 se encoge hasta caber; los números de daño crecen al saltar. Nada más. |
| Panel | Papel negro con cuatro esquinas desiguales, sin borde. Si flota sobre el juego, sombra de trama al 50 %. |
| Botón | El mismo corte. El principal, del color del héroe con letra negra; el otro, negro. Con el cursor encima, crema y sale 6 puntos. |
| Tecla | El mismo corte, pequeño, en crema con letra negra. |
| Iconos | 16×16 en tres tintas: crema, el color del héroe y su sombra. |
| Pantallas quietas | Texto a la izquierda sobre negro; la lámina a la derecha, cortada en diagonal, a 2 unidades por punto. |

| Color | Significa |
|---|---|
| Negro `#0a0714`, noche `#241a54` | Fondo; lo que aún no está listo |
| Crema `#fff3d9`, lila `#c9c0ec` | Primera voz; segunda voz |
| Color de bengala (oro, verde, violeta, azul) | El héroe: su nombre, su vida, sus teclas |
| Oro `#ffc83d` | Premio: nivel, racha, marca de recarga |
| Rojo `#ff2e4d` | Peligro y precio: vida baja, límite, pactos |
| Lima `#c6ff1a` | El Guali, y solo él |

En las cartas, el campo de color dice la rareza, que va también escrita: malva común, crema rara, oro reliquia, rojo pacto.

**Se prohíbe:** marcos adornados, biseles, degradados, letra del sistema, texto que repite lo que ya se ve.

**Las habilidades se explican al señalarlas** (HUD, elegir y pausa): nombre, una frase, daño, espera y tecla. Los
números salen del juego (`HACE` en `js/interfaz.js`). En combate la hoja tarda 0,35 s y nunca se queda el clic.

## Piezas para las demás escenas

Todas en `INTERFAZ`. Sin nombres globales nuevos: `charla` y `PREMIO` ya son de `js/viaje.js`.

| Función | Qué hace |
|---|---|
| `charla(lineas, alTerminar, { espera, dura })` | Dice `[[quien, texto], ...]`, tal como lo da `frase().dice`. `quien` es una clave de FICHAS, o `'yo'`. `alTerminar` se llama una vez, al acabar o al saltar. Con la lista vacía, enseguida. |
| `charlaStep(dt)` | Un paso, antes de leer teclas. Devuelve `true` si la escena debe quedarse quieta. En `play` ya se llama sola. |
| `dibujarCharla(y)` | Pinta la caja. En `play` ya se pinta sola; en otra escena, al final del dibujo. |
| `charlando()`, `callar()` | Si alguien habla; y silencio, sin avisar a nadie. |
| `puertas([{ x, z, premio }])` | Sobre cada puerta, su premio: dibujo, nombre y cuánto da. La cercana se enciende; la que queda fuera se señala desde el borde. Después de `draw3D()`. |
| `PREMIOS`, `premio(cual, x, y, lado)` | Nombre, color y dibujo de `carta`, `fichas`, `cura`, `colmado` y `bajar`. |
| `contador(n, x, y)` | Las fichas que lleva. Salta cuando suben. En el HUD de historia ya sale solo. |
| `barraJefe(jefe)` | Sale sola mientras exista `jefe`. Lee `id`, `nombre`, `vida`, `max`, `fase`, `f.recibe` y, si hay, `cortes` (partes de la vida donde cambia de fase; si no, la mitad). |

**Dos maneras de hablar.** Con `espera: true` el mundo se para: Enter, espacio o clic pasan línea y Esc salta el resto.
Sin ella la pelea sigue: cada línea dura lo que se tarda en leerla (o `dura` segundos), y solo Enter o un clic en la caja
la pasan. El clic derecho nunca se toca. Las líneas son de 90 caracteres como mucho.

**Barra del jefe.** Roja si se le puede pegar, tramada si la Escolta lo cubre, dorada cuando está descubierto. La raya crema es el
cambio de fase. Con jefe, los avisos grandes pasan a una sola línea para dejar ver el suelo.

**Dos rejillas.** Láminas e iconos se pintan a 360 puntos de alto; la escena, a 540 (`fit()` en `js/base.js`). No dependen una de otra.
