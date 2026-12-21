// The four rooms of the Aurelia Clockwork Theatre, built fresh each frame
// from the puzzle state: the stage (all three locks in one frame), the
// props vault west, the orchestra pit south and the fly tower north.
// Also owns hotspot positions and collision, so what you see is what you
// can click and where you can walk.

import { Scene } from './renderer-webgl-3d.js';
import { SANDBAG_ORDER } from './puzzles-locks-keypad-dial.js';

export const HOTSPOTS = [
  { id: 'poster', pos: [3.55, 2.05, 5.75], label: 'Poster — Violetta Vane (clue)' },
  { id: 'maskDoor', pos: [-7.8, 1.7, 2.6], label: 'Mask Lock door — props vault' },
  { id: 'keypad', pos: [1.85, 1.6, 5.75], label: 'Keypad Lock — orchestra pit' },
  { id: 'safe', pos: [7.55, 1.55, 2.6], label: 'Dial Safe — turn to her tempo' },
  { id: 'rope', pos: [-14.4, 1.5, -2.6], label: 'Stage Rope' },
  { id: 'hook', pos: [-10.2, 1.15, 3.1], label: 'Iron Hook' },
  { id: 'vaultNote', pos: [-12.8, 1.6, 3.3], label: "Violetta's note (mannequin)" },
  { id: 'playbill', pos: [-9.2, 1.2, -3.2], label: 'Old playbill' },
  { id: 'pulley', pos: [3.9, 1.25, 11.4], label: 'Brass Pulley (on the piano)' },
  { id: 'metronome', pos: [-3.6, 1.35, 11.7], label: 'Metronome — still ticking' },
  { id: 'pitNote', pos: [-0.8, 1.25, 9.2], label: "Violetta's note (music stand)" },
  { id: 'spotStand', pos: [-3.2, 1.55, 3.7], label: 'Spotlight mirror stand' },
  { id: 'spotSwitch', pos: [-2.2, 1.0, 3.7], label: 'Spotlight switch' },
  { id: 'curtainGate', pos: [0, 2.1, -5.75], label: 'Iron Curtain Gate' },
  { id: 'beamHook', pos: [0, 3.1, -9.6], label: 'Fly-tower beam hook' },
  { id: 'winch', pos: [3.9, 1.25, -9.2], label: 'Counterweight winch' },
  { id: 'sandbag0', pos: [-3.3, 2.5, -11.6], label: 'Sandbag I' },
  { id: 'sandbag1', pos: [-1.1, 2.5, -11.6], label: 'Sandbag II' },
  { id: 'sandbag2', pos: [1.1, 2.5, -11.6], label: 'Sandbag III' },
  { id: 'sandbag3', pos: [3.3, 2.5, -11.6], label: 'Sandbag IV' },
  { id: 'towerNote', pos: [-4.55, 1.7, -7.2], label: "Violetta's note (fly tower)" },
  { id: 'lever', pos: [1.85, 1.45, -12.55], label: 'Great escape lever' },
  { id: 'escapeDoor', pos: [0, 1.9, -12.75], label: 'Escape door — rooftops' },
];

const WALL_H = 5.2;

export function colliders(state) {
  const f = state.flags;
  const boxes = [
    // stage walls with door gaps
    { x0: -8.2, x1: -7.8, z0: -6, z1: 1.55 }, { x0: -8.2, x1: -7.8, z0: 3.65, z1: 6 },
    { x0: -8, x1: -1.05, z0: 5.8, z1: 6.2 }, { x0: 1.05, x1: 8, z0: 5.8, z1: 6.2 },
    { x0: -8, x1: -1.25, z0: -6.2, z1: -5.8 }, { x0: 1.25, x1: 8, z0: -6.2, z1: -5.8 },
    { x0: 7.8, x1: 8.2, z0: -6, z1: 6 },
    // props vault shell
    { x0: -16.2, x1: -15.8, z0: -4, z1: 4 },
    { x0: -16, x1: -8, z0: -4.2, z1: -3.8 }, { x0: -16, x1: -8, z0: 3.8, z1: 4.2 },
    // orchestra pit shell
    { x0: -6.2, x1: -5.8, z0: 6, z1: 13 }, { x0: 5.8, x1: 6.2, z0: 6, z1: 13 },
    { x0: -6, x1: 6, z0: 12.8, z1: 13.2 },
    { x0: -8, x1: -6, z0: 5.8, z1: 6.2 }, { x0: 6, x1: 8, z0: 5.8, z1: 6.2 },
    // fly tower shell
    { x0: -5.2, x1: -4.8, z0: -13, z1: -6 }, { x0: 4.8, x1: 5.2, z0: -13, z1: -6 },
    { x0: -5, x1: 5, z0: -13.2, z1: -12.8 },
    { x0: -8, x1: -5, z0: -6.2, z1: -5.8 }, { x0: 5, x1: 8, z0: -6.2, z1: -5.8 },
    // furniture
    { x0: 7.0, x1: 8, z0: 1.75, z1: 3.45 },           // safe
    { x0: -3.75, x1: -2.65, z0: 3.2, z1: 4.2 },        // spotlight stand
    { x0: -15.4, x1: -13.4, z0: -3.6, z1: -1.8 },      // rope shelves
    { x0: -11.2, x1: -9.2, z0: 2.6, z1: 3.7 },         // workbench
    { x0: 2.6, x1: 5.2, z0: 10.6, z1: 12.4 },          // piano
    { x0: -4.4, x1: -2.8, z0: 11.0, z1: 12.4 },        // metronome table
    { x0: 3.2, x1: 4.6, z0: -9.9, z1: -8.5 },          // winch
  ];
  if (!f.maskDoor) boxes.push({ x0: -8.2, x1: -7.8, z0: 1.55, z1: 3.65 });
  if (!f.keypadDoor) boxes.push({ x0: -1.05, x1: 1.05, z0: 5.8, z1: 6.2 });
  if (!f.curtainGate) boxes.push({ x0: -1.25, x1: 1.25, z0: -6.2, z1: -5.8 });
  if (!f.leverPulled) boxes.push({ x0: -1.0, x1: 1.0, z0: -13.2, z1: -12.55 });
  return boxes;
}

export function tryMove(pos, dx, dz, state) {
  const r = 0.36;
  const boxes = colliders(state);
  const hit = (x, z) => boxes.some((b) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r);
  // stay inside the union of the four rooms
  const inside = (x, z) =>
    (x > -7.65 && x < 7.65 && z > -5.65 && z < 5.65) ||
    (x > -15.65 && x < -7.4 && z > -3.65 && z < 3.65) ||
    (x > -5.65 && x < 5.65 && z > 5.4 && z < 12.65) ||
    (x > -4.65 && x < 4.65 && z > -12.65 && z < -5.4);
  let [x, z] = pos;
  if (inside(x + dx, z) && !hit(x + dx, z)) x += dx;
  if (inside(x, z + dz) && !hit(x, z + dz)) z += dz;
  return [x, z];
}

function wallRun(S, x0, z0, x1, z1, h, tex, col) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  S.box(cx, h / 2, cz, Math.max(Math.abs(x1 - x0), 0.34), h, Math.max(Math.abs(z1 - z0), 0.34),
    { tex, col, uvScale: 0.22 });
}
function floor(S, x0, z0, x1, z1, tex, col, y = 0) {
  S.box((x0 + x1) / 2, y - 0.06, (z0 + z1) / 2, x1 - x0, 0.12, z1 - z0, { tex, col, uvScale: 0.3 });
}
function ceiling(S, x0, z0, x1, z1, h) {
  S.box((x0 + x1) / 2, h + 0.08, (z0 + z1) / 2, x1 - x0, 0.16, z1 - z0, { tex: 'darkWood', col: '#6b543a', uvScale: 0.25 });
  const beams = Math.max(2, Math.floor((x1 - x0) / 3));
  for (let i = 0; i <= beams; i++) {
    const x = x0 + ((x1 - x0) * i) / beams;
    S.box(x, h - 0.14, (z0 + z1) / 2, 0.24, 0.28, z1 - z0, { tex: 'darkWood' });
  }
}
function gear(S, x, y, z, r, t, speed, axis = 'z') {
  S.cylinder(x, y, z, r, 0.16, { tex: 'gear', axis, spin: t * speed, seg: 24, col: '#ffd977', emissive: 0.06 });
}
function candle(S, x, y, z, t, s = 1) {
  S.cylinder(x, y, z, 0.035 * s, 0.22 * s, { tex: 'plain', col: '#f3e7c8', seg: 8 });
  const fl = 0.85 + 0.3 * Math.sin(t * 13 + x * 7 + z * 3);
  S.sphere(x, y + 0.17 * s, z, 0.045 * s * fl, { tex: 'plain', col: '#ffb347', emissive: 1.6, seg: 8, rings: 6 });
}
function crate(S, x, y, z, s, yaw = 0) {
  S.box(x, y + s / 2, z, s, s, s, { tex: 'crate', yaw });
}
function ghost(S, t, x, z) {
  const bob = Math.sin(t * 1.4) * 0.14;
  const y = 1.55 + bob;
  S.cone(x, y - 0.55, z, 0.62, 1.7, { tex: 'ghostDress', glass: true, col: '#cfc2ff', emissive: 0.35, seg: 18 });
  S.sphere(x, y + 0.52, z, 0.21, { tex: 'plain', glass: true, col: '#f2e9ff', emissive: 0.4 });
  S.sphere(x, y + 0.68, z - 0.05, 0.23, { tex: 'plain', glass: true, col: '#4a3566', emissive: 0.15, squashY: 0.8 });
  S.beam([x - 0.16, y + 0.28, z], [x - 0.85, y + 0.72 + Math.sin(t * 2) * 0.08, z + 0.15], 0.09,
    { tex: 'ghostDress', glass: true, col: '#e6dcff', emissive: 0.3 });
  S.beam([x + 0.16, y + 0.28, z], [x + 0.8, y + 0.1, z + 0.2], 0.09,
    { tex: 'ghostDress', glass: true, col: '#e6dcff', emissive: 0.3 });
  // halo of dust motes
  for (let i = 0; i < 10; i++) {
    const a = t * 0.7 + (i / 10) * Math.PI * 2;
    S.sphere(x + Math.cos(a) * 0.85, y + Math.sin(t * 1.7 + i) * 0.5, z + Math.sin(a) * 0.85, 0.03,
      { tex: 'plain', glass: true, col: '#ffe9b0', emissive: 1.2, seg: 6, rings: 5 });
  }
}
function fire(S, t, cx, cz, spread, height, n, seed) {
  for (let i = 0; i < n; i++) {
    const r1 = Math.sin(seed * 91.7 + i * 47.3) * 0.5 + 0.5;
    const r2 = Math.sin(seed * 57.1 + i * 89.9) * 0.5 + 0.5;
    const life = (t * (0.55 + r1 * 0.6) + r2) % 1;
    const x = cx + (r1 - 0.5) * spread + Math.sin(t * 3 + i) * 0.12 * life;
    const z = cz + (r2 - 0.5) * spread * 0.7;
    const y = 0.25 + life * height;
    const s = (1 - life) * 0.19 + 0.045;
    const col = life < 0.35 ? '#ffb52e' : life < 0.7 ? '#f2620f' : '#b92e12';
    S.box(x, y, z, s, s * 1.9, s, { tex: 'plain', col, emissive: 0.34 - life * 0.18, yaw: i * 1.3 + t });
  }
}

export function buildScene(state, t, markers = new Set()) {
  const f = state.flags;
  const S = new Scene();
  const curtainFall = 1 - state.timeLeft / 480;

  // ---------- STAGE ----------
  floor(S, -8, -6, 8, 6, 'stageFloor');
  S.box(0, 0.02, 0.6, 7.5, 0.045, 6.4, { tex: 'carpet', uvScale: 0.35 });
  ceiling(S, -8, -6, 8, 6, WALL_H);
  wallRun(S, -8, 6, -1.05, 6, WALL_H, 'tealWall');
  wallRun(S, 1.05, 6, 8, 6, WALL_H, 'tealWall');
  S.box(0, 4.1, 6, 2.1, 2.2, 0.34, { tex: 'tealWall', uvScale: 0.22 });
  wallRun(S, -8, -6, -8, 1.55, WALL_H, 'tealWall');
  wallRun(S, -8, 3.65, -8, 6, WALL_H, 'tealWall');
  S.box(-8, 4.1, 2.6, 0.34, 2.2, 2.1, { tex: 'tealWall', uvScale: 0.22 });
  wallRun(S, 8, -6, 8, 6, WALL_H, 'tealWall');
  wallRun(S, -8, -6, -1.25, -6, WALL_H, 'brick');
  wallRun(S, 1.25, -6, 8, -6, WALL_H, 'brick');
  S.box(0, 4.35, -6, 2.5, 1.7, 0.34, { tex: 'brick', uvScale: 0.22 });
  // wainscot + gold trim
  for (const [x, z, sx, sz] of [[0, 5.8, 16, 0.12], [-7.8, 0, 0.12, 12], [7.8, 0, 0.12, 12]]) {
    S.box(x, 0.55, z, sx, 1.1, sz, { tex: 'darkWood', uvScale: 0.3 });
    S.box(x, 1.14, z, sx, 0.09, sz + 0.04, { tex: 'gold' });
  }
  // proscenium arch + pillars
  for (const px of [-7.35, 7.35]) {
    S.cylinder(px, 2.6, -5.35, 0.42, 5.2, { tex: 'marble', seg: 16 });
    S.box(px, 5.0, -5.35, 1.15, 0.42, 1.15, { tex: 'gold' });
    S.box(px, 0.22, -5.35, 1.15, 0.44, 1.15, { tex: 'gold' });
  }
  S.box(0, 5.0, -5.35, 15.8, 0.5, 0.7, { tex: 'gold', uvScale: 0.4 });
  S.panel(0, 5.0, -4.97, 6.4, 0.46, 0, { tex: 'signGate', emissive: 0.12 });
  // red curtain pleats flanking the gate, swag above
  for (let i = 0; i < 13; i++) {
    const x = -7.2 + i * 0.62;
    if (x > -1.7 && x < 1.7) continue;
    const depth = 0.34 + 0.16 * Math.sin(i * 2.4);
    S.box(x, 2.45, -5.62, 0.6, 4.9, depth, { tex: 'curtain', uvScale: 0.5 });
  }
  for (let i = 0; i < 13; i++) {
    const x = 1.95 + i * 0.62;
    if (x > 7.4) break;
    const depth = 0.34 + 0.16 * Math.cos(i * 2.1);
    S.box(x, 2.45, -5.62, 0.6, 4.9, depth, { tex: 'curtain', uvScale: 0.5 });
  }
  S.box(0, 4.62, -5.55, 15.4, 0.85, 0.5, { tex: 'curtain', uvScale: 0.35 });
  // iron curtain descending with the timer (behind the red curtain line)
  const ironBottom = 4.55 - curtainFall * 2.9;
  S.box(0, (4.9 + ironBottom) / 2, -5.86, 13.6, 4.9 - ironBottom, 0.14,
    { tex: 'ironDark', col: '#8a929c', uvScale: 0.5 });
  S.box(0, ironBottom, -5.86, 13.6, 0.16, 0.2, { tex: 'gold' });
  // gate bars / open gate
  if (!f.curtainGate) {
    for (let i = 0; i < 7; i++) {
      S.cylinder(-1.05 + i * 0.35, 1.75, -6, 0.045, 3.5, { tex: 'metal', seg: 8 });
    }
    S.box(0, 3.35, -6, 2.5, 0.18, 0.18, { tex: 'metal' });
    S.box(0, 0.35, -6, 2.5, 0.18, 0.18, { tex: 'metal' });
  }
  // light sensor above the gate
  S.box(0, 4.42, -5.72, 0.5, 0.34, 0.22, { tex: 'metal' });
  S.sphere(0, 4.42, -5.56, 0.11, { tex: 'plain', col: f.curtainGate ? '#57ff8a' : '#ff5a4e', emissive: 1.8, seg: 10, rings: 8 });
  // clock + gears on the south wall, gears east/west
  S.cylinder(-2.7, 4.15, 5.78, 0.72, 0.14, { tex: 'clockFace', axis: 'z', seg: 28, emissive: 0.1 });
  gear(S, -5.1, 4.15, 5.8, 0.8, t, 0.35);
  gear(S, -4.05, 4.5, 5.8, 0.5, t, -0.55);
  gear(S, 6.3, 4.25, 5.8, 0.68, t, -0.4);
  gear(S, 7.8, 4.2, -3.4, 0.8, t, 0.3, 'x');
  gear(S, -7.8, 4.2, 3.6, 0.8, t, -0.3, 'x');
  gear(S, 7.8, 3.9, 3.8, 0.55, t, -0.5, 'x');
  // chandelier
  S.beam([0, 5.2, 0], [0, 4.62, 0], 0.05, { tex: 'gold' });
  S.cylinder(0, 4.56, 0, 0.8, 0.09, { tex: 'gold', seg: 24, caps: false });
  S.cylinder(0, 4.84, 0, 0.48, 0.07, { tex: 'gold', seg: 20, caps: false });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    candle(S, Math.cos(a) * 0.8, 4.72, Math.sin(a) * 0.8, t + i, 1.0);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    candle(S, Math.cos(a) * 0.48, 4.99, Math.sin(a) * 0.48, t + i * 2, 0.9);
  }
  S.sphere(0, 4.38, 0, 0.15, { tex: 'plain', glass: true, col: '#ffe9b0', emissive: 0.9 });
  // footlights
  for (let i = 0; i < 9; i++) {
    const x = -6.4 + i * 1.6;
    S.cylinder(x, 0.14, 5.25, 0.14, 0.28, { tex: 'gold', seg: 10 });
    S.sphere(x, 0.38, 5.25, 0.13, { tex: 'plain', col: '#ffca7a', emissive: 1.7, seg: 10, rings: 8 });
  }
  // ---- LOCK 1: mask door (west) ----
  const maskSlide = f.maskDoor ? 0.75 : 2.6;
  S.box(-7.95, 1.55, maskSlide, 0.16, 3.1, 2.0, { tex: 'darkWood' });
  S.panel(-7.85, 1.55, maskSlide, 1.9, 3.0, Math.PI / 2, { tex: 'maskDoor', emissive: 0.08 });
  S.panel(-7.8, 3.62, 2.6, 3.1, 0.78, Math.PI / 2, { tex: 'signMask', emissive: 0.16 });
  if (f.maskDoor) S.sphere(-7.7, 3.62, 4.35, 0.09, { tex: 'plain', col: '#57ff8a', emissive: 1.6, seg: 8, rings: 6 });
  // ---- LOCK 2: keypad door (south) ----
  const pitSlide = f.keypadDoor ? 1.85 : 0;
  S.box(pitSlide, 1.55, 5.95, 2.0, 3.1, 0.16, { tex: 'darkWood' });
  S.panel(pitSlide, 1.55, 5.85, 1.9, 3.0, Math.PI, { tex: 'pitDoor', emissive: 0.05 });
  S.panel(0, 3.62, 5.8, 3.4, 0.78, Math.PI, { tex: 'signKeypad', emissive: 0.16 });
  S.box(1.85, 1.6, 5.86, 0.74, 0.96, 0.14, { tex: 'ironDark' });
  S.panel(1.85, 1.6, 5.78, 0.68, 0.9, Math.PI, { tex: 'keypadFace', emissive: 0.25 });
  if (f.keypadDoor) S.sphere(1.85, 2.18, 5.74, 0.07, { tex: 'plain', col: '#57ff8a', emissive: 1.6, seg: 8, rings: 6 });
  // ---- the poster clue (south wall, plain sight) ----
  S.box(3.55, 2.05, 5.88, 1.86, 2.3, 0.08, { tex: 'gold' });
  S.panel(3.55, 2.05, 5.82, 1.72, 2.16, Math.PI, { tex: 'poster', emissive: 0.16 });
  S.panel(3.55, 3.48, 5.8, 2.3, 0.58, Math.PI, { tex: 'signPoster', emissive: 0.16 });
  if (!f.maskKeyTaken && f.posterRead) {
    // the mask key glinting behind the loose corner
    S.sphere(2.78, 1.18, 5.72, 0.09, { tex: 'plain', col: '#ffd977', emissive: 1.8, seg: 8, rings: 6 });
  }
  // ---- LOCK 3: dial safe (east) ----
  S.box(7.45, 1.05, 2.6, 1.05, 2.1, 1.7, { tex: 'metal' });
  S.panel(6.9, 1.35, 2.6, 1.45, 1.45, -Math.PI / 2, { tex: 'safeFace', emissive: 0.12 });
  S.panel(7.78, 3.3, 2.6, 3.1, 0.78, -Math.PI / 2, { tex: 'signSafe', emissive: 0.16 });
  if (f.safeOpen) {
    S.box(6.86, 0.42, 2.6, 0.1, 0.8, 1.3, { tex: 'ironDark', col: '#20262e' });
    S.sphere(6.8, 2.25, 2.6, 0.09, { tex: 'plain', col: '#57ff8a', emissive: 1.6, seg: 8, rings: 6 });
  }
  // stage dressing: crates, ladder, costume rail, candelabra
  crate(S, -6.6, 0, 4.6, 0.95, 0.2); crate(S, -6.5, 0.95, 4.55, 0.7, -0.15); crate(S, -5.5, 0, 4.9, 0.8, 0.5);
  crate(S, 6.7, 0, -3.4, 0.9, -0.3); crate(S, 6.75, 0.9, -3.45, 0.62, 0.25);
  for (let i = 0; i < 6; i++) S.box(-6.9, 0.4 + i * 0.52, -4.2 + i * 0.16, 0.85, 0.07, 0.3, { tex: 'darkWood' });
  S.beam([-7.32, 0, -4.35], [-7.32, 3.3, -3.35], 0.07, { tex: 'darkWood' });
  S.beam([-6.48, 0, -4.35], [-6.48, 3.3, -3.35], 0.07, { tex: 'darkWood' });
  for (const [x, z] of [[-6.9, -1.9], [6.9, -1.9]]) {
    S.cylinder(x, 0.95, z, 0.05, 1.9, { tex: 'gold', seg: 8 });
    candle(S, x, 1.95, z, t + x, 1.2);
    candle(S, x - 0.28, 1.78, z, t + x + 2, 1);
    candle(S, x + 0.28, 1.78, z, t + x + 4, 1);
  }
  // spotlight stand + mirror + switch
  S.cylinder(-3.2, 0.75, 3.7, 0.07, 1.5, { tex: 'ironDark', seg: 10 });
  S.cylinder(-3.2, 0.06, 3.7, 0.42, 0.12, { tex: 'ironDark', seg: 14 });
  S.box(-2.2, 0.55, 3.7, 0.34, 1.1, 0.34, { tex: 'metal' });
  S.sphere(-2.2, 1.18, 3.7, 0.09, { tex: 'plain', col: f.spotOn ? '#57ff8a' : '#ff5a4e', emissive: 1.7, seg: 8, rings: 6 });
  S.cylinder(-3.2, 1.62, 3.7, 0.3, 0.42, { tex: 'ironDark', axis: 'z', seg: 14 });
  if (f.spotOn) S.sphere(-3.2, 1.62, 3.47, 0.2, { tex: 'plain', col: '#fff3c4', emissive: 2.2, seg: 12, rings: 9 });
  if (f.mirrorPlaced) {
    const tilt = [0.15, 0.72, 1.25][f.mirrorAngle];
    S.box(-3.2, 2.05, 3.7, 0.72, 0.72, 0.06, { tex: 'mirror', yaw: tilt, emissive: 0.35 });
    S.box(-3.2, 2.05, 3.7, 0.82, 0.82, 0.03, { tex: 'gold', yaw: tilt });
  }
  if (f.spotOn && f.mirrorPlaced) {
    const from = [-3.2, 2.05, 3.7];
    const hit = f.mirrorAngle === 1 ? [0, 4.42, -5.6]
      : f.mirrorAngle === 0 ? [3.4, 3.4, -5.7] : [-3.6, 4.9, -5.7];
    S.beam(from, hit, 0.09, { tex: 'plain', glass: true, col: '#fff3c4', emissive: 1.6 });
    S.beam(from, hit, 0.26, { tex: 'plain', glass: true, col: '#ffe9a8', emissive: 0.55 });
    S.sphere(hit[0], hit[1], hit[2], 0.22, { tex: 'plain', glass: true, col: '#fff3c4', emissive: 1.8, seg: 10, rings: 8 });
  }
  ghost(S, t, -5.5 + Math.sin(t * 0.22) * 0.45, 1.7);

  // ---------- PROPS VAULT ----------
  floor(S, -16, -4, -8, 4, 'darkWood', '#c8a878');
  ceiling(S, -16, -4, -8, 4, 4.4);
  wallRun(S, -16, -4, -16, 4, 4.4, 'brick');
  wallRun(S, -16, -4, -8, -4, 4.4, 'plaster', '#b8a888');
  wallRun(S, -16, 4, -8, 4, 4.4, 'plaster', '#b8a888');
  // shelves with rope, masks, hats, books
  for (let lvl = 0; lvl < 3; lvl++) {
    S.box(-14.4, 0.55 + lvl * 0.85, -2.7, 2.1, 0.09, 1.5, { tex: 'darkWood' });
  }
  for (const sx of [-15.35, -13.45]) S.box(sx, 1.35, -2.7, 0.1, 2.7, 1.5, { tex: 'darkWood' });
  if (!f.ropeTaken) {
    for (let i = 0; i < 3; i++) {
      S.cylinder(-14.4, 1.52 + i * 0.13, -2.7, 0.42 - i * 0.05, 0.11, { tex: 'plain', col: '#c9a06a', seg: 18, caps: false });
    }
    S.beam([-14.05, 1.6, -2.45], [-13.75, 0.95, -2.3], 0.07, { tex: 'plain', col: '#c9a06a' });
  }
  S.box(-14.4, 0.85, -2.7, 1.9, 0.5, 1.3, { tex: 'books' });
  for (let i = 0; i < 3; i++) {
    S.panel(-15.1 + i * 0.7, 2.55, -2.15, 0.5, 0.62, 0, { tex: 'maskDoor', emissive: 0.06 });
  }
  crate(S, -15.2, 0, 0.6, 0.95, 0.15); crate(S, -15.15, 0.95, 0.55, 0.68, -0.2);
  crate(S, -14.0, 0, 1.1, 0.8, 0.45); crate(S, -9.0, 0, 3.3, 0.85, 0.1);
  // costume rail with dresses
  S.beam([-13.6, 2.15, 3.55], [-10.6, 2.15, 3.55], 0.06, { tex: 'metal' });
  const dressCols = ['#a4133c', '#274b4a', '#5b2a86', '#8a6414', '#27436b'];
  dressCols.forEach((col, i) => {
    S.cone(-13.25 + i * 0.62, 1.32, 3.55, 0.3, 1.55, { tex: 'curtain', col, seg: 12 });
  });
  // mannequin + note
  S.cylinder(-12.8, 0.55, 3.15, 0.05, 1.1, { tex: 'ironDark', seg: 8 });
  S.cone(-12.8, 1.5, 3.15, 0.42, 1.15, { tex: 'curtain', col: '#d8b4e8', seg: 14 });
  S.sphere(-12.8, 2.22, 3.15, 0.17, { tex: 'plain', col: '#e8dcc8' });
  S.panel(-12.8, 1.62, 2.78, 0.34, 0.44, Math.PI, { tex: 'notePaper', emissive: 0.25, double: true });
  // workbench + hook + tools
  S.box(-10.2, 0.95, 3.15, 2.0, 0.12, 1.0, { tex: 'darkWood' });
  for (const [lx, lz] of [[-11.05, 2.78], [-9.35, 2.78], [-11.05, 3.52], [-9.35, 3.52]]) {
    S.box(lx, 0.45, lz, 0.12, 0.9, 0.12, { tex: 'darkWood' });
  }
  if (!f.hookTaken) {
    S.cylinder(-10.2, 1.18, 3.1, 0.2, 0.07, { tex: 'metal', seg: 14, caps: false });
    S.beam([-10.2, 1.2, 3.1], [-10.2, 1.52, 3.1], 0.06, { tex: 'metal' });
    S.sphere(-10.2, 1.56, 3.1, 0.08, { tex: 'plain', col: '#c7d3e0', emissive: 0.5, seg: 8, rings: 6 });
  }
  S.box(-10.85, 1.1, 3.3, 0.5, 0.16, 0.34, { tex: 'crate' });
  candle(S, -9.55, 1.12, 3.35, t + 5, 1.1);
  // playbill table
  S.cylinder(-9.2, 0.5, -3.2, 0.07, 1.0, { tex: 'darkWood', seg: 10 });
  S.cylinder(-9.2, 1.02, -3.2, 0.55, 0.08, { tex: 'darkWood', seg: 16 });
  S.panel(-9.2, 1.32, -3.2, 0.52, 0.66, 0.5, { tex: 'playbill', emissive: 0.2, double: true });
  gear(S, -15.8, 3.3, 0, 0.75, t, 0.45, 'x');
  gear(S, -11.5, 3.55, -3.8, 0.6, t, -0.6);
  candle(S, -15.4, 1.95, 0.55, t + 9, 1.2);

  // ---------- ORCHESTRA PIT ----------
  floor(S, -6, 6, 6, 13, 'stageFloor', '#d8b088');
  S.box(0, 0.02, 9.5, 8.6, 0.045, 5.4, { tex: 'carpet', uvScale: 0.35 });
  ceiling(S, -6, 6, 6, 13, 4.6);
  wallRun(S, -6, 6, -6, 13, 4.6, 'tealWall', '#9fc4bd');
  wallRun(S, 6, 6, 6, 13, 4.6, 'tealWall', '#9fc4bd');
  wallRun(S, -6, 13, 6, 13, 4.6, 'plaster');
  S.panel(0, 3.6, 12.78, 4.6, 1.05, Math.PI, { tex: 'signPit', emissive: 0.1 });
  gear(S, -5.8, 3.7, 9.5, 0.7, t, 0.4, 'x');
  gear(S, 5.8, 3.7, 9.5, 0.7, t, -0.4, 'x');
  // grand piano + pulley
  S.box(3.9, 0.78, 11.5, 2.5, 0.32, 1.7, { tex: 'ironDark', col: '#565e68' });
  S.box(3.9, 1.28, 12.15, 2.5, 0.09, 1.15, { tex: 'ironDark', col: '#6a747f', yaw: 0 });
  for (const [lx, lz] of [[2.85, 10.85], [4.95, 10.85], [3.9, 12.15]]) {
    S.cylinder(lx, 0.36, lz, 0.07, 0.72, { tex: 'ironDark', seg: 8 });
  }
  S.box(3.9, 0.86, 10.62, 1.7, 0.09, 0.34, { tex: 'plain', col: '#f6ead2' });
  for (let i = 0; i < 12; i++) S.box(3.18 + i * 0.13, 0.92, 10.6, 0.055, 0.05, 0.2, { tex: 'ironDark' });
  S.panel(3.9, 1.35, 11.15, 0.85, 0.62, Math.PI, { tex: 'sheetMusic', emissive: 0.18, double: true });
  candle(S, 3.05, 1.05, 11.9, t + 3, 1.1); candle(S, 4.75, 1.05, 11.9, t + 7, 1.1);
  if (!f.pulleyTaken) {
    S.cylinder(3.9, 1.12, 11.45, 0.3, 0.13, { tex: 'gold', axis: 'z', seg: 20 });
    S.cylinder(3.9, 1.12, 11.45, 0.11, 0.2, { tex: 'ironDark', axis: 'z', seg: 12 });
  }
  // metronome table
  S.box(-3.6, 0.92, 11.7, 1.5, 0.11, 1.2, { tex: 'darkWood' });
  for (const [lx, lz] of [[-4.2, 11.25], [-3.0, 11.25], [-4.2, 12.15], [-3.0, 12.15]]) {
    S.box(lx, 0.44, lz, 0.11, 0.88, 0.11, { tex: 'darkWood' });
  }
  S.cone(-3.6, 1.32, 11.7, 0.34, 0.72, { tex: 'darkWood', col: '#d8a868', seg: 4 });
  const swing = Math.sin(t * Math.PI * 2 * (72 / 60) / 2) * 0.5;
  S.beam([-3.6, 1.12, 11.38], [-3.6 + Math.sin(swing) * 0.42, 1.12 + Math.cos(swing) * 0.5, 11.38], 0.035,
    { tex: 'gold', emissive: 0.3 });
  S.sphere(-3.6 + Math.sin(swing) * 0.34, 1.12 + Math.cos(swing) * 0.4, 11.36, 0.055,
    { tex: 'plain', col: '#ffd977', emissive: 0.8, seg: 8, rings: 6 });
  S.box(-3.6, 1.0, 11.12, 0.9, 0.28, 0.05, { tex: 'gold' });
  // music stands, chairs, cello, drum
  const stands = [[-2.6, 8.6], [-0.8, 9.2], [1.2, 8.6], [2.9, 9.3], [-1.8, 10.6], [0.6, 10.8]];
  stands.forEach(([x, z], i) => {
    S.cylinder(x, 0.55, z, 0.035, 1.1, { tex: 'ironDark', seg: 8 });
    S.panel(x, 1.28, z, 0.62, 0.48, Math.PI + (i % 3 - 1) * 0.25, { tex: 'sheetMusic', emissive: 0.15, double: true });
    S.box(x + 0.55, 0.48, z + 0.45, 0.52, 0.09, 0.5, { tex: 'curtain', col: '#c95a6a' });
    S.box(x + 0.55, 0.85, z + 0.68, 0.52, 0.75, 0.09, { tex: 'curtain', col: '#b04a5a' });
  });
  S.panel(-0.8, 1.3, 9.05, 0.34, 0.44, Math.PI, { tex: 'notePaper', emissive: 0.3, double: true });
  S.sphere(-4.7, 0.75, 8.4, 0.48, { tex: 'darkWood', col: '#c8843e', squashY: 1.35, seg: 14, rings: 10 });
  S.beam([-4.7, 1.35, 8.4], [-4.55, 2.15, 8.4], 0.07, { tex: 'darkWood' });
  S.cylinder(4.9, 0.55, 8.2, 0.52, 0.75, { tex: 'curtain', col: '#d8c9a8', seg: 18 });
  S.cylinder(4.9, 0.95, 8.2, 0.54, 0.06, { tex: 'plain', col: '#f3e7c8', seg: 18 });
  // audience seats along the south wall
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 7; i++) {
      const x = -4.5 + i * 1.5, z = 12.35 - row * 0.0;
      if (row === 1 && (x > 2.2 || x < -2.6)) continue;
      S.box(x, 0.5 + row * 0.32, z, 0.85, 0.14, 0.7, { tex: 'curtain', col: '#d86a7a' });
      S.box(x, 0.95 + row * 0.32, z + 0.36, 0.85, 0.85, 0.14, { tex: 'curtain', col: '#c25568' });
    }
  }
  candle(S, -5.3, 1.5, 12.3, t + 11, 1.3); candle(S, 5.3, 1.5, 12.3, t + 13, 1.3);
  S.cylinder(-5.3, 0.7, 12.3, 0.05, 1.4, { tex: 'gold', seg: 8 });
  S.cylinder(5.3, 0.7, 12.3, 0.05, 1.4, { tex: 'gold', seg: 8 });

  // ---------- FLY TOWER ----------
  floor(S, -5, -13, 5, -6, 'darkWood', '#b89878');
  ceiling(S, -5, -13, 5, -6, 6.4);
  wallRun(S, -5, -13, -5, -6, 6.4, 'brick');
  wallRun(S, 5, -13, 5, -6, 6.4, 'brick');
  wallRun(S, -5, -13, 5, -13, 6.4, 'brick');
  S.panel(0, 4.6, -12.78, 4.2, 1.0, 0, { tex: 'signTower', emissive: 0.18 });
  // catwalk west with railing
  S.box(-4.35, 2.5, -9.5, 1.15, 0.12, 6.6, { tex: 'darkWood', uvScale: 0.3 });
  for (let i = 0; i < 7; i++) S.cylinder(-3.85, 3.0, -12.4 + i * 0.98, 0.035, 1.0, { tex: 'metal', seg: 6 });
  S.beam([-3.85, 3.5, -12.6], [-3.85, 3.5, -6.5], 0.05, { tex: 'metal' });
  // great beam + pulleys + ropes
  S.box(0, 4.55, -9.6, 9.6, 0.42, 0.5, { tex: 'darkWood', uvScale: 0.3 });
  S.box(0, 4.55, -11.6, 9.6, 0.42, 0.5, { tex: 'darkWood', uvScale: 0.3 });
  for (const px of [-3.3, -1.1, 1.1, 3.3]) {
    S.cylinder(px, 4.2, -11.6, 0.23, 0.14, { tex: 'gold', col: '#c9962e', axis: 'z', seg: 18, spin: t * 0.2 });
  }
  S.cylinder(0, 4.18, -9.6, 0.26, 0.16, { tex: 'gold', col: '#c9962e', axis: 'z', seg: 18 });
  if (f.riggingAttached) {
    S.beam([0, 4.2, -9.6], [0, 2.7, -9.6], 0.07, { tex: 'plain', col: '#c9a06a' });
    S.cylinder(0, 2.62, -9.6, 0.24, 0.07, { tex: 'metal', seg: 14, caps: false });
    S.sphere(0, 2.42, -9.6, 0.11, { tex: 'plain', col: '#ffd977', emissive: 0.7, seg: 10, rings: 8 });
    S.beam([0, 4.35, -9.6], [3.9, 1.7, -9.2], 0.055, { tex: 'plain', col: '#c9a06a' });
  } else {
    S.beam([0, 4.2, -9.6], [0, 3.55, -9.6], 0.05, { tex: 'metal' });
    S.cylinder(0, 3.45, -9.6, 0.17, 0.06, { tex: 'metal', seg: 12, caps: false });
  }
  // sandbags I..IV with numeral medallions
  const bagX = [-3.3, -1.1, 1.1, 3.3];
  const numTex = ['num1', 'num2', 'num3', 'num4'];
  bagX.forEach((x, i) => {
    const doneAt = SANDBAG_ORDER.indexOf(i);
    const raised = f.sandbagsDone > doneAt;
    const sway = Math.sin(t * 1.6 + i * 1.7) * (f.bossStarted && !raised ? 0.09 : 0.03);
    const y = raised ? 3.15 : 2.35;
    S.beam([x, 4.25, -11.6], [x + sway, y + 0.62, -11.6], 0.055, { tex: 'plain', col: '#a8845a' });
    S.box(x + sway, y, -11.6, 0.78, 1.15, 0.5, { tex: 'sandbag', col: raised ? '#ffe2a8' : '#ffffff' });
    S.panel(x + sway, y + 0.12, -11.32, 0.56, 0.56, 0, { tex: numTex[i], emissive: raised ? 0.55 : 0.22 });
    if (raised) S.sphere(x + sway, y + 0.78, -11.35, 0.09, { tex: 'plain', col: '#57ff8a', emissive: 1.6, seg: 8, rings: 6 });
  });
  // winch + crank
  S.box(3.9, 0.55, -9.2, 1.25, 1.1, 1.25, { tex: 'ironDark', col: '#7a848e' });
  S.cylinder(3.9, 1.45, -9.2, 0.42, 0.8, { tex: 'darkWood', axis: 'x', seg: 16 });
  for (let i = 0; i < 5; i++) {
    S.cylinder(3.62 + i * 0.14, 1.45, -9.2, 0.46, 0.05, { tex: 'plain', col: '#c9a06a', axis: 'x', seg: 16, caps: false });
  }
  if (f.crankFitted) {
    S.beam([3.25, 1.45, -9.2], [3.05, 1.45, -8.75], 0.07, { tex: 'metal' });
    S.beam([3.05, 1.45, -8.75], [3.05, 1.05, -8.75], 0.07, { tex: 'darkWood' });
    S.sphere(3.05, 1.0, -8.75, 0.09, { tex: 'plain', col: '#ffd977', emissive: 0.6, seg: 8, rings: 6 });
  }
  gear(S, 4.8, 3.6, -11.8, 0.85, t, 0.5, 'x');
  gear(S, -4.8, 4.4, -8.2, 0.7, t, -0.45, 'x');
  // tower note + crates + ladder to catwalk
  S.panel(-4.72, 1.7, -7.2, 0.5, 0.64, Math.PI / 2, { tex: 'notePaper', emissive: 0.3 });
  crate(S, -4.2, 0, -12.2, 0.9, 0.2); crate(S, 4.25, 0, -12.25, 0.85, -0.25); crate(S, 4.3, 0.85, -12.2, 0.6, 0.3);
  for (let i = 0; i < 5; i++) S.box(-4.35, 0.35 + i * 0.5, -6.75, 0.8, 0.07, 0.28, { tex: 'darkWood' });
  // escape door + lever
  const escSlide = f.leverPulled ? 1.7 : 0;
  S.box(escSlide, 1.7, -12.85, 1.9, 3.4, 0.18, { tex: 'darkWood', col: '#7ab8a8' });
  S.panel(escSlide, 2.6, -12.74, 1.55, 0.62, 0, { tex: 'signExit', emissive: 0.3 });
  S.sphere(escSlide + 0.72, 1.65, -12.7, 0.1, { tex: 'plain', col: '#ffd977', emissive: 0.8, seg: 10, rings: 8 });
  if (f.leverPulled) {
    S.panel(0, 1.7, -13.05, 1.9, 3.4, 0, { tex: 'plain', col: '#bfe3ff', emissive: 0.85 });
  }
  S.box(1.85, 0.5, -12.55, 0.5, 1.0, 0.5, { tex: 'metal' });
  const leverAng = f.leverPulled ? -0.85 : 0.65;
  S.beam([1.85, 1.0, -12.55], [1.85 + Math.sin(leverAng) * 0.85, 1.0 + Math.cos(leverAng) * 0.85, -12.55], 0.08, { tex: 'gold' });
  S.sphere(1.85 + Math.sin(leverAng) * 0.9, 1.0 + Math.cos(leverAng) * 0.9, -12.55, 0.14,
    { tex: 'plain', col: '#ff5a4e', emissive: 1.0, seg: 12, rings: 9 });
  // hanging ropes + spare hooks
  for (const [x, z, len] of [[-2.2, -8.2, 2.6], [2.3, -8.0, 3.1], [-4.0, -10.4, 2.2], [4.15, -10.6, 2.8]]) {
    S.beam([x, 5.6, z], [x + Math.sin(t * 1.3 + x) * 0.08, 5.6 - len, z], 0.045, { tex: 'plain', col: '#a8845a' });
  }
  candle(S, -4.35, 2.75, -11.9, t + 17, 1.2);

  // ---------- fire + markers ----------
  const fireN = state.phase === 'play' || state.phase === 'title' ? 18 + Math.floor(curtainFall * 26) : 30;
  fire(S, t, -6.6, -5.2, 2.6, 3.4, fireN, 3);
  fire(S, t, 6.6, -5.2, 2.6, 3.4, fireN, 7);
  fire(S, t, -4.2, -12.4, 1.8, 3.8, Math.floor(fireN * 0.8), 11);
  fire(S, t, 4.3, -12.4, 1.8, 3.8, Math.floor(fireN * 0.8), 13);
  if (f.bossStarted && f.sandbagsDone < 4) fire(S, t, 0, -12.6, 7, 2.6, 34, 19);

  for (const h of HOTSPOTS) {
    if (!markers.has(h.id)) continue;
    const bob = Math.sin(t * 3 + h.pos[0]) * 0.07;
    S.sphere(h.pos[0], h.pos[1] + 0.62 + bob, h.pos[2], 0.085,
      { tex: 'plain', glass: true, col: '#ffd977', emissive: 1.9, seg: 8, rings: 6 });
    S.cylinder(h.pos[0], h.pos[1] + 0.62 + bob, h.pos[2], 0.16, 0.03,
      { tex: 'plain', glass: true, col: '#ffd977', emissive: 1.2, seg: 16, caps: false });
  }
  return S;
}
