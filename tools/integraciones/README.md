# Integraciones

Cuatro herramientas externas, leídas el 2026-12-26. Aquí solo entra texto revisado:
ningún programa, hook ni ajuste suyo.

| Herramienta | Origen y commit | Licencia | Qué hay aquí |
|---|---|---|---|
| Ponytail 5.4.0 | `DietrichGebert/ponytail` `c01848810e995f356b91dfcf5d1d24fa8c5dda67` | MIT | `/ponytail` |
| Agent Skills 0.6.21 | `addyosmani/agent-skills` `702dac3bb2282d8c88c003acb15070e21331cd08` | MIT | `/debugging-and-error-recovery`, `/doubt-driven-development` |
| Graphify 0.9.133 | `Graphify-Labs/graphify` `93060102f482ff4c757344187fe51b0192bdc3ad` | Apache-2.0 | Nada: probado y no instalado |
| OmniRoute 3.8.57 | `diegosouzapw/OmniRoute`, ahora `cheaper-inference/OmniRoute`, `e4c07c2a7bb9fcf97457b51fcad48bd1eb909c75` | MIT | Solo la guía `omniroute.md` |

Las tres skills son versiones modificadas; cada una dice arriba qué cambió y lleva al
lado su licencia original.

## Qué se dejó fuera y por qué

**Ponytail.** Sus hooks meten las reglas en cada sesión y en cada subagente, y escriben
en la carpeta personal `~/.claude`. Su panel lee el historial de sesiones y guarda costes
en `~/.config/ponytail`. `ponytail-task-to-pr` hace push y publica en GitHub.
`ponytail-review` y `ponytail-audit` se solapan con `/code-review` y `/tech-debt`.

**Agent Skills.** Son 26. De las 24 que no están:

- Se solapan con skills o normas del estudio: las de planificar, especificar, revisar,
  probar, medir rendimiento, seguridad, accesibilidad, interfaz, documentar, CI y publicar.
- Chocan con `CLAUDE.md`: `git-workflow-and-versioning` e `incremental-implementation`
  mandan hacer un commit por paso; aquí solo se hacen si la persona lo pide.
- No tocan ahora: migraciones, observabilidad de servidores, APIs.

Siguiente candidata, si hiciera falta: `source-driven-development` (comprobar cada
función contra la documentación oficial).

**Graphify.** El mapa de código es local: se construyó con la red cortada, en 3 segundos
para el juego y 1 para `.claude/`. Pero no ahorró lectura:

| Pregunta | Búsqueda normal | Mapa |
|---|---|---|
| Quién llama a `hurt()` | 2,1 KB, completa | 1,4 KB, completa |
| Cómo se pasa de ronda | 0,9 KB, da con las líneas | 5,1 KB, da objetos del escenario |
| Qué hooks usan `hook_warn` | 1,7 KB, completa | Ninguno de los que lo usan |

Además, en modo local se salta los 478 documentos de `.claude/`, que son casi todo.
Tiene sentido volver a probarlo si el juego crece a cientos de ficheros. Lo que habría
que mantener apagado: `graphify install` (añade hooks y edita `CLAUDE.md`) y la lectura
de documentos, que los manda a un modelo de IA.

## Instalarlas enteras

Lo escribe la persona en su Claude Code. Trae todo lo de arriba, hooks incluidos en el
caso de Ponytail:

    /plugin marketplace add DietrichGebert/ponytail
    /plugin install ponytail@ponytail
    /plugin marketplace add addyosmani/agent-skills
    /plugin install agent-skills@addy-agent-skills

Coste: las descripciones de las 78 skills del estudio ocupan unos 12 KB en cada sesión.
Agent Skills entero añade casi 11 KB más.

## Quitarlas

Borrar estas tres carpetas y `tools/integraciones/`. No tocan nada más.

- `.claude/skills/ponytail/`
- `.claude/skills/debugging-and-error-recovery/`
- `.claude/skills/doubt-driven-development/`
