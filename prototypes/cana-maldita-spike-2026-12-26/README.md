<!-- PROTOTYPE - NOT FOR PRODUCTION -->
<!-- Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito? -->
<!-- Date: 2026-12-26 -->

# Caña Maldita: prueba rápida (spike)

**Hipótesis.** Masacrar una horda frenética con los controles de League of Legends es divertido.

**Cómo se ejecuta.** Doble clic en `index.html`. Funciona sin conexión y sin instalar nada.
Los valores de ajuste están en `config.js`.

**Estado.** En curso: construida y comprobada, falta que la juegue una persona.

**Qué hay.** Un héroe (el Machetero), tres enemigos (cañero, ciguapa y bacá), seis teclas y una
noche de 3:30. El fuego de la `E` explota si le disparas con la `W`.

**Qué no hay.** Las otras tres clases, botín y runas, mapa de salas con portales, descenso, pactos,
jefe final y mejoras permanentes.

**Hallazgos**

- Diversión: pendiente de jugarla.
- Motor: si convence, el juego completo se escribe de nuevo en Godot 4.7.2, no se traslada este código.
- Efectos comparados uno a uno con el dither puesto. Se quedan: procedural noise, normal mapping,
  roughness map, ambient occlusion, soft directional shadows, volumetric fog (sin rayos de luz),
  emissive bloom y ACES filmic tone mapping. Fuera: clear coat (cambiaba como mucho el 0,016 % de los
  puntos), y sin probar, high poly mesh, planar reflection y motion blur.
