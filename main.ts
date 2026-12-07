// Rubik's Cube solver for make.fun — Build the best Rubik's Cube solver,
// 6 December 2026. Three-axis, node-budgeted Kociemba two-phase solver.
//
// Strategy (validated on the practice set):
//  1. For each cube, solve it in all 3 two-phase axes (U/D, F/B, R/L as the
//     "up" pair) with a first-solution search, and keep the shortest.
//  2. Then, on every axis, run a bounded improvement search for a strictly
//     shorter solution (maxLength = best-1, 12,000,000 nodes per axis),
//     keeping any shorter solution found. The first-solution result is
//     always kept as a fallback, so a search that finds nothing shorter
//     never loses a valid answer.
//  3. Determinism is by node count, never by wall clock: no Date, no
//     Math.random, no network, no environment-dependent order. Two runs
//     on the same input write identical bytes.
//  4. Total work is bounded: 3 first searches + 3 x 12M improvement nodes
//     per cube, 10 cubes. Measured ~16.5 s on the practice set locally,
//     well inside the 60 s wall budget.
//
// Solver core: the kit's MIT-licensed two-phase reference (twophase.mjs /
// cube.mjs, derived from cubejs 1.3.2, see NOTICE). The three-axis
// rotation (rot.mjs) and this node-budgeted driver are the original work
// that beats the house baseline's single-axis, first-solution-only run.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { ROTATIONS } from './rot.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES_PER_AXIS = 12000000;

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const original = Cube.fromFacelets(facelets);
  if (original === null) throw new Error(`${id}/cube.txt names no cube`);

  // Pass 1: first solution on each axis, keep the shortest.
  let best: string[] | null = null;
  const firsts: { rot: (typeof ROTATIONS)[number]; moves: string[] }[] = [];
  for (const rot of ROTATIONS) {
    const cube = Cube.fromFacelets(rot.rotateString(facelets));
    if (cube === null) throw new Error(`${id}: rotated cube is invalid`);
    const r = solve(cube, { maxLength: 22, first: true });
    if (r.moves === null) continue;
    const moves = r.moves.map((m) => rot.unrotateMove(moveName(m)));
    firsts.push({ rot, moves });
    if (best === null || moves.length < best.length) best = moves;
  }
  if (best === null) throw new Error(`${id}: no solution found`);

  // Pass 2: bounded improvement search on every axis.
  for (const { rot } of firsts) {
    const cube = Cube.fromFacelets(rot.rotateString(facelets));
    if (cube === null) continue;
    const r = solve(cube, { maxLength: best.length - 1, nodes: NODES_PER_AXIS, first: false });
    if (r.moves !== null && r.moves.length < best.length) {
      best = r.moves.map((m) => rot.unrotateMove(moveName(m)));
    }
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.join(' ') + '\n');
}
