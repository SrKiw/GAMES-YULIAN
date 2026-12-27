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
