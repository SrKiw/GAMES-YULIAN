<!-- PROTOTYPE - NOT FOR PRODUCTION -->
<!-- Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito? -->
<!-- Date: 2026-12-27 -->

# Traspaso: para seguir en una conversación nueva

Solo lo que no está en otro archivo. Abre los demás **cuando la tarea los pida**, no antes:
`README.md` (dónde está cada cosa), `CONTRATO.md` (lo pedido y las reglas de código), `modo-historia.md` (diseño aprobado),
`historia.md` y `personajes/` (canon).

## Cómo trabajar con Yulian

- En español, corto y con palabras sencillas; manda una imagen cuando cambie algo que se ve. No preguntes lo que se pueda decidir.
- Las láminas mandan: los modelos se parecen a ellas **sin añadir detalle**. Dibujo tipo Mignola mezclado con la trama del juego,
  sin copiar personajes ni símbolos. Sus imágenes de referencia no entran en el repositorio.
- Sigue en el navegador: el 27 de diciembre confirmó que se mueve bien. Godot, solo si hace falta. Steam, más adelante (hay que declarar la IA).
- **Ahorrar uso:** sin agentes salvo que los pida, una sola captura por revisión, leer trozos y no archivos enteros. `/ponytail` para lo mínimo.
- Las llamadas a vidIQ de 20 créditos o más se aprueban antes. Quedaban 41.

## Estado

Hecho y en el enlace: oleadas (tres niveles, doce rondas, cuatro dificultades), primera parte del modo historia (caída, lobby, cinco
salas, Trujillo), diseñador de niveles, modelos nuevos de todos, voces de los cuatro, tres armas por personaje (se compran en el taller del lobby) y la pantalla de inicio con ojo de pez.

**Falta, sin empezar (el 27 eligió «contenido nuevo»: las armas ya están; las láminas cuestan créditos, se aprueban antes):**
- Voces de la Sra. Mechi, Balaguer, Trujillo, el Guali y el doctor Fernán. Gratis: se hacen aquí con `herramientas/voces/`, sin vidIQ. No imitar a personas reales.
- Inyección del virus, ropa, jefes aliados y zonas 2 a 4 (`modo-historia.md`, secciones 5, 7 y 8).
- Voces mejores con la API de ElevenLabs (lo pidió el 27): espera a que guarde la clave. Nunca por el chat.
- Láminas de Drácula, el presidente y Alba (36 créditos).

**Sin comprobar:** si le gustan las voces y la pantalla de inicio; si va fluido con la pantalla llena de zombis.
**Flojo:** Rudecindo es el modelo que menos se parece; el Gurú quizá pega poco; los troncos de palma se pierden en el suelo.

## Enlaces

Los dos son públicos: cada cambio lleva `shared_live: "public"` y `artifact_title`. Pide antes la versión con `get_artifact`.

| | slug | título |
|---|---|---|
| Juego: https://claude.ai/artifact/WyU7BZ1bAWCXaUmyuKSDVc | `f2bb6095-d458-43e4-83e3-a7d6626262b3` | Caña Maldita |
| Portal: https://claude.ai/artifact/GGZfR49vJNwrxAbNpeoCwp | `7ba55d85-b664-493f-834b-bf629af21717` | Cerebro de Caña Maldita |

- El juego se actualiza con `publish_files`, solo con los archivos cambiados y la misma ruta que aquí (`js/…`, `arte/…`).
- El portal es una base de datos: `nodos/<id>` (campos `ahora`, `progreso`, `estado`, `imagen`) y `personajes/<id>`. Lee el documento, cambia y escribe con `ifVersion`.

## Pruebas

Desde esta carpeta; lánzalas en paralelo. Todas menos `foto.js` juegan solas y terminan con «errores 0».

| Orden | Qué comprueba |
|---|---|
| `node herramientas/pruebas/flujo.js .` | título, elegir, moverse, pausa |
| `node herramientas/pruebas/historia.js $PWD sword 41` | una bajada entera hasta Trujillo (`sword`, `archer`, `heavy`, `mage`; semilla) |
| `node herramientas/pruebas/noche2.js $PWD heavy media mortal 4` | una partida de oleadas |
| `node herramientas/pruebas/armas.js $PWD` | las doce armas y el taller |
| `node herramientas/pruebas/edita.js $PWD` | el diseñador |
| `node herramientas/pruebas/voz.js .` | que suene cada voz |
| `node herramientas/pruebas/foto.js . salida.png "clase=mage&seed=7" "for(let i=0;i<300;i++)step();1" 1920x1080` | captura |

Dibujos: `herramientas/inicio/` hace la pantalla de inicio; `herramientas/laminas/trama.py` pasa una lámina a la trama del juego
(`fichas-lamina.json` tiene los colores de cada una); `herramientas/voces/LEEME.md`, las voces.

## Git

Rama `claude/nice-brown-70p96v`, sin pull request. Commits `feat:`/`fix:` con la línea `Task: prototypes/cana-maldita-spike-2026-12-26/README.md`.
