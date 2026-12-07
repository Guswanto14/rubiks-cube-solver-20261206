// Whole-cube rotations (3 axes) for the two-phase solver.
// A rotation maps each facelet (pos,normal) to (R pos, R normal) and relabels
// its colour oldFace -> newFace, so the rotated facelet string is a valid
// Kociemba string with centres U,R,F,D,L,B in order. A move in the rotated
// frame maps back to the old face that rotated into it.
// Verified: rotating the solved cube returns the solved string, and solving
// a rotated cube and mapping its moves back solves the original cube.
const FACES = 'URFDLB';
const NORM = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
const f = (face, n) => 9 * FACES.indexOf(face) + n - 1;
const CORNER_FACELET = [[f('U', 9), f('R', 1), f('F', 3)], [f('U', 7), f('F', 1), f('L', 3)], [f('U', 1), f('L', 1), f('B', 3)], [f('U', 3), f('B', 1), f('R', 3)], [f('D', 3), f('F', 9), f('R', 7)], [f('D', 1), f('L', 9), f('F', 7)], [f('D', 7), f('B', 9), f('L', 7)], [f('D', 9), f('R', 9), f('B', 7)]];
const EDGE_FACELET = [[f('U', 6), f('R', 2)], [f('U', 8), f('F', 2)], [f('U', 4), f('L', 2)], [f('U', 2), f('B', 2)], [f('D', 6), f('R', 8)], [f('D', 2), f('F', 8)], [f('D', 4), f('L', 8)], [f('D', 8), f('B', 8)], [f('F', 6), f('R', 4)], [f('F', 4), f('L', 6)], [f('B', 6), f('L', 4)], [f('B', 4), f('R', 6)]];
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
const CORNER_POS = [[1, 1, 1], [-1, 1, 1], [-1, 1, -1], [1, 1, -1], [1, -1, 1], [-1, -1, 1], [-1, -1, -1], [1, -1, -1]];
const EDGE_POS = [[1, 1, 0], [0, 1, 1], [-1, 1, 0], [0, 1, -1], [1, -1, 0], [0, -1, 1], [-1, -1, 0], [0, -1, -1], [1, 0, 1], [-1, 0, 1], [-1, 0, -1], [1, 0, -1]];
const info = new Array(54);
for (let i = 0; i < 8; i++) for (let n = 0; n < 3; n++) { const idx = CORNER_FACELET[i][n]; info[idx] = { pos: CORNER_POS[i], normal: NORM[CORNER_COLOR[i][n]] }; }
for (let i = 0; i < 12; i++) for (let n = 0; n < 2; n++) { const idx = EDGE_FACELET[i][n]; info[idx] = { pos: EDGE_POS[i], normal: NORM[EDGE_COLOR[i][n]] }; }
for (let i = 0; i < 6; i++) { const idx = 9 * i + 4; info[idx] = { pos: NORM[FACES[i]], normal: NORM[FACES[i]] }; }
const key = (p, n) => p.join(',') + '|' + n.join(',');
const infoByKey = new Map(info.map((v, i) => [key(v.pos, v.normal), i]));
const faceByNormal = new Map(Object.entries(NORM).map(([k, v]) => [v.join(','), k]));
function makeRot(R) {
  const posPerm = new Array(54); const letterMap = {};
  for (let i = 0; i < 6; i++) { const n = NORM[FACES[i]]; letterMap[FACES[i]] = faceByNormal.get(R(n).join(',')); }
  for (let i = 0; i < 54; i++) { posPerm[i] = infoByKey.get(key(R(info[i].pos), R(info[i].normal))); }
  const invLetter = {}; for (const [o, n] of Object.entries(letterMap)) invLetter[n] = o;
  return {
    posPerm, letterMap, invLetter,
    rotateString(s) { const out = new Array(54); for (let i = 0; i < 54; i++) out[posPerm[i]] = letterMap[s[i]]; return out.join(''); },
    unrotateMove(name) { return invLetter[name[0]] + name.slice(1); },
  };
}
export const ROTATIONS = [
  { name: 'UD', ...makeRot((p) => p) },
  { name: 'FB', ...makeRot((p) => [p[0], -p[2], p[1]]) },
  { name: 'RL', ...makeRot((p) => [-p[1], p[0], p[2]]) },
];
