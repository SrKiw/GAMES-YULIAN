---
name: doubt-driven-development
description: "Has a fresh agent try to disprove one risky decision or piece of logic before it stands. Use for 'are we sure?', stress-testing a plan, or hard-to-undo changes. Finished code goes to /code-review."
argument-hint: "[the decision, plan or file to doubt]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Agent, AskUserQuestion
model: sonnet
---

<!-- Adapted from addyosmani/agent-skills skills/doubt-driven-development/SKILL.md at
702dac3b (MIT, see LICENSE). Changed: shortened; the step that offers the work to other
companies' AI tools (Gemini, Codex) is removed; explicit outcomes. -->

# Doubt-Driven Development

A confident answer is not a correct one. Before a decision stands, a reviewer that
has not seen the conversation tries to disprove it, while changing course is cheap.

Use it when the decision is hard to undo, crosses systems, or claims something
nothing checks ("this never runs twice", "old saves still load"). Not for renames,
formatting, one-line changes, or when the user asked for speed.

Run it from the main session. Inside a subagent, which cannot start a reviewer, stop
and return **NOT ASSESSED: no independent reviewer**. Reviewing yourself does not count.

## Phase 1: Claim

Write the decision and why it matters in two or three lines. If it does not fit,
it is not a decision yet: ask the user.

## Phase 2: Extract

Prepare the smallest thing that can be reviewed:

- **Artifact**: the diff, the function, or the proposal in 3 to 5 sentences
- **Contract**: what it must satisfy, with the paths of the rules or design it answers to

Leave out your reasoning and your claim. Keep the evidence against you: a caller,
guard or test that contradicts the claim goes in.

## Phase 3: Doubt

Start one new general-purpose agent, not a fork, with this brief. If it cannot start,
report **NOT ASSESSED** and why.

> Adversarial review. Find what is wrong with this artifact. Assume the author is
> overconfident. Look for unstated assumptions, unhandled edge cases, hidden shared
> state, ways the contract can be broken, and failures under unexpected input.
> Do not validate or summarize. Read only the files named here and their callers.
> Change nothing. For each issue give a concrete case: this situation leads to this
> wrong result, with file and line. If you find none, say what you checked.
>
> ARTIFACT: ...
> CONTRACT: ...

## Phase 4: Reconcile

The findings are data, not a verdict. Re-read the artifact against each one:

1. **Contract misread**: the contract was unclear. Fix it and review again
2. **Valid**: propose the change
3. **Trade-off**: real, but the fix costs more than the problem. Show it to the user
4. **Noise**: wrong, because the reviewer lacked context. Say which

Dismissing everything twice in a row means you are defending, not doubting. Stop
and take it to the user.

## Phase 5: Stop and report

Stop when only trivial findings remain, after 3 rounds, or when the user says so.

- **PROCEED**: no valid finding left
- **CONCERNS**: accepted trade-offs, or valid findings still open. List them
- **NOT ASSESSED**: no independent review happened. Say why

Ask "May I write this to [filepath]?" before writing any change that comes out of it.

## Next step

`/architecture-decision` to record a decision that stands, `/code-review` once the code
is written, `/debugging-and-error-recovery` if the reviewer found a real failure.
