<!-- PROTOTYPE - NOT FOR PRODUCTION -->
<!-- Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito? -->
<!-- Date: 2026-12-26 -->

# Caña Maldita

Prueba jugable en el navegador. Descarga la carpeta y haz doble clic en `index.html`: funciona sin conexión y
sin instalar nada. No hay pasos de compilación: el código que lees es el que se ejecuta.

## Dónde está cada cosa

| Quiero ver o cambiar | Fichero |
|---|---|
| Números: vida, daño, esperas, velocidad | `config.js` (guarda, recarga la página y ya está) |
| Habilidades de los cuatro personajes | `js/clases.js` |
| Enemigos, golpes, grupos, disparos | `js/combate.js` |
| Rondas, niveles, dificultad, revivir | `js/rondas.js` |
| Experiencia, cartas y el Guali | `js/mejoras.js` (el ritmo de niveles es `SUBIR`, al principio) |
| Cuerpos y animaciones | `js/figuras.js` |
| Campo, plantas, límites | `js/mundo.js` |
| Luz, trama de puntos, color | `js/motor.js` |
| Destellos y sonidos | `js/efectos.js`, `js/base.js` |
| Pantallas e indicadores | `js/interfaz.js`, `js/juego.js` |
| La pantalla de inicio | `js/inicio.js`; sus dibujos, `arte/inicio-*.png`, los hace `herramientas/inicio/` |
| Las voces de los cuatro | `js/voz.js`, `js/voces-indice.js`, `voces/`; cómo se hacen, en `herramientas/voces/` |
| Todo lo que se dice o se lee | `js/voces.js`, `js/dialogos.js`, `js/fichas.js` |
| Modo historia: caída, salas, puertas | `js/viaje.js` |
| El lobby, la libreta de Mechi y el taller | `js/lobby.js` |
| Las doce armas del modo historia | `js/armas.js` |
| Las salas, una por una (se editan como datos) | `js/salas.js` |
| El diseñador de niveles | `js/editor.js` (tecla N en el título) |
| Trujillo y su Escolta | `js/trujillo.js` |
| Historia y personajes | `historia.md`, `personajes/` |
| Láminas | `arte/`; se pasan a la trama con `herramientas/laminas/` |
| Seguir en otra conversación, y las pruebas | `TRASPASO.md`, `herramientas/pruebas/` |
| Lo que ha pedido la persona y quién hace cada parte | `CONTRATO.md` |

## Estado

En curso. **Hipótesis:** masacrar una horda frenética con los controles de League of Legends es divertido.
Jugada por la persona el 27 de diciembre; pide seguir y ampliar (sección «Tercera tanda» de `CONTRATO.md`).
Todavía no ha dicho si la hipótesis se cumple.

**Motor.** Sigue en el navegador. Se revisa si el juego va lento en un ordenador normal, o antes de publicar en Steam.

**Efectos.** Se quedan: procedural noise, normal mapping, roughness map, ambient occlusion, soft directional
shadows, volumetric fog, emissive bloom y ACES filmic tone mapping. Fuera: clear coat, que no se veía con la trama.
