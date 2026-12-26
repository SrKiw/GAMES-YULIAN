---
name: ponytail
description: "Writes only the code the task needs: the smallest change that fully solves it. Use for 'ponytail', 'simplest solution', or complaints about bloated or over-engineered code."
argument-hint: "[lite|full|ultra] [task]"
user-invocable: true
allowed-tools: Read, Glob, Grep
model: sonnet
---

<!-- Adapted from DietrichGebert/ponytail skills/ponytail/SKILL.md at c0184881 (MIT, see LICENSE).
Changed: applies to the task it is called for, not the whole session; project rules
and approval come first; shortcuts use a marker /tech-debt already scans. No hooks. -->

# Ponytail

The best code is the code never written. Solve the whole problem with the least
new code. This applies to the task it was called for, not to the whole session.

**Project rules come first.** Smaller never means skipping `CLAUDE.md`, the rule
for the path in `.claude/rules/`, or an approved design. Tuning values in config,
doc comments on public APIs and the tests a story requires are part of the task,
not bloat.

## 1. Parse the level

| Level | Behavior |
|-------|----------|
| **lite** | Build what was asked. Name the smaller option in one line and let the user pick. |
| **full** | The rules below. Default, also when no level is given. |
| **ultra** | Also question the request: before building, push back on any part the need does not justify. |

## 2. Before you write

Read the task and the code it touches. List every place the change must reach:
callers, tests, fixtures, config, exports. Check what it could break for players:
saves it would destroy, callers that stop working. That is scope. Extra features
are not.

## 3. The smallest complete change

Take the first option that fully works:

1. Does it need to exist? Skip what nobody asked for, and name it in one line.
2. Already in this codebase? Use it the way the surrounding code does.
3. Standard library or platform feature? Use it, unless the project has its own.
4. A dependency already here? Use it. Never add one for a few lines.
5. Can it be one line a reader gets at a glance? One line.
6. Otherwise: the minimum code that works.

- Lazy about the solution, never about the change: finish every part the task needs.
- No abstraction, wrapper, option or "for later" code nobody asked for. Deletion
  beats addition. Keep the structure the codebase has.
- A one-liner that needs decoding is not short.
- Comment only the why the code cannot show, in one line.
- Bug fix: grep every caller first, then fix the root cause once in the shared code.
- Code you move or merge keeps its error handling and validation.
- Between options of equal size, take the one that is correct on edge cases.
- New non-trivial logic leaves one small test or self-check. Trivial changes need none.
- A shortcut with a known limit gets a comment `/tech-debt` can find:
  `TODO(shortcut): <the limit>, <when to upgrade>`.

Never cut: validation at trust boundaries, error handling that prevents data loss,
security, accessibility, anything the user asked for.

## 4. Approval

Show the change, or a summary of it, and ask "May I write this to [filepath]?"
before writing, as `.claude/docs/automation-modes.md` sets for the active mode.
No commits unless the user asks.

## 5. Report and next step

End with one or two lines: what was skipped, what was not checked, and any risk.
Say plainly when a test or a run did not happen.

Next step: `/code-review` for the written code, or `/tech-debt` to collect the
shortcuts left behind.
