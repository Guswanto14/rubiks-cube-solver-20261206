# Rubik's Cube Solver — make.fun, 6 December 2026

Three-axis, node-budgeted Kociemba two-phase solver.

## How it works

1. **Three axes.** The same cube is solved with U/D, F/B and R/L as the
   two-phase "up" pair (`rot.mjs` rotates the facelet string by whole-cube
   geometry and maps moves back). The shortest first solution wins.
2. **Improvement search.** On every axis, a bounded search
   (12,000,000 nodes per axis, `maxLength = best - 1`) looks for a strictly
   shorter solution. The first-solution result is kept as a fallback, so
   no cube is ever left unanswered.
3. **Deterministic.** Budget is counted in search nodes, never wall-clock
   time. No randomness, no network, no clock reads. Two runs write
   identical bytes.

## Files

- `main.ts` — driver (this strategy)
- `twophase.mjs`, `cube.mjs` — kit's MIT two-phase reference (cubejs 1.3.2),
  see `NOTICE`
- `rot.mjs` — whole-cube rotations for the three axes
- `LICENSE` — MIT

## Local test (practice set)

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=../kit2/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out MAKEFUN_REFERENCE_DIR=../kit2/practice/reference \
  MAKEFUN_SCORES_DIR=scores node --experimental-strip-types ../kit2/program/scorer/score.ts
```

Measured on the practice set: **score 692,470 / 1,000,000 in ~16.5 s**
(house baseline: 585,405 in ~1.9 s; solutions 18–20 moves, all 10 verified
solved). Determinism check: two runs produce byte-identical outputs.

## Submission

Repository root must hold `main.ts`; Node 22 runs `node /bot/main.ts`.
Whole repo is well under the 1 MiB limit. No credentials, keys or secrets
are included. Deadline: 2026-12-08T00:00:00Z.
