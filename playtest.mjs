// Headless playtest: drives the pure puzzle logic through a full winning
// run, the wrong-answer penalties, inventory combining and the lose timer.
import { createState, act, tick, locksOpen, objectiveIndex, grade } from './game/src/puzzles-locks-keypad-dial.js';

let checks = 0;
function expect(cond, label) {
  checks++;
  if (!cond) { console.error('FAIL:', label); process.exit(1); }
  console.log('ok -', label);
}

// --- winning run ---
const s = createState();
expect(act(s, 'poster').ok === false, 'no interaction before start');
act(s, 'start');
expect(objectiveIndex(s) === 0, 'objective 0: poster');
expect(act(s, 'maskDoor').ok === false, 'mask door locked without key');
expect(act(s, 'poster').note === 'poster', 'poster clue read');
expect(act(s, 'poster').ok && s.inventory.includes('maskKey'), 'mask key behind poster');
expect(act(s, 'maskDoor').ok && locksOpen(s) === 1, 'LOCK 1 mask door open');
act(s, 'rope'); act(s, 'hook'); act(s, 'vaultNote'); act(s, 'playbill');
expect(act(s, 'combine', { a: 'rope', b: 'hook' }).ok, 'combine rope+hook');
const t0 = s.timeLeft;
expect(act(s, 'keypad', { code: '123' }).ok === false && s.timeLeft === t0 - 10, 'wrong keypad code -10s');
expect(act(s, 'keypad', { code: '739' }).ok && locksOpen(s) === 2, 'LOCK 2 keypad 739 open');
act(s, 'pulley'); act(s, 'metronome'); act(s, 'pitNote');
expect(s.flags.tempoKnown, 'metronome tempo 72 learned');
expect(act(s, 'combine', { a: 'riggedRope', b: 'pulley' }).ok && s.inventory.includes('rigging'), 'combine rigging');
expect(act(s, 'dial', { value: 40 }).ok === false, 'wrong dial rejected');
expect(act(s, 'dial', { value: 72 }).ok && locksOpen(s) === 3, 'LOCK 3 dial safe 72 open');
expect(s.inventory.includes('crank') && s.inventory.includes('mirror'), 'safe gives crank+mirror');
expect(act(s, 'spotStand').ok && s.flags.mirrorPlaced, 'mirror placed');
act(s, 'spotSwitch');
expect(!s.flags.curtainGate, 'beam misses at flat angle');
expect(act(s, 'spotStand').ok && s.flags.curtainGate, 'mirror 45deg opens curtain gate');
expect(act(s, 'sandbag', { index: 1 }).ok === false, 'sandbags need rigging first');
act(s, 'towerNote');
expect(act(s, 'beamHook').ok && s.flags.bossStarted, 'rigging attached, boss starts');
expect(act(s, 'winch').ok, 'crank fitted');
const t1 = s.timeLeft;
expect(act(s, 'sandbag', { index: 0 }).ok === false && s.timeLeft === t1 - 15, 'wrong sandbag -15s + reset');
for (const i of [1, 3, 0, 2]) expect(act(s, 'sandbag', { index: i }).ok, `sandbag ${i} in bow order`);
expect(act(s, 'lever').ok, 'lever pulled');
expect(act(s, 'escapeDoor').ok && s.phase === 'win', 'ESCAPED - WIN');
const g = grade(s);
expect(g.score > 0 && 'SABCD'.includes(g.letter), `grade computed ${g.letter} ${g.score}`);

// --- lose run: timer + boss acceleration ---
const l = createState();
act(l, 'start');
let ev = null;
for (let i = 0; i < 600 && !ev; i++) ev = tick(l, 1);
expect(ev === 'lose' && l.phase === 'lose', 'timer expiry = LOSE');
const b = createState();
act(b, 'start');
b.flags.bossStarted = true;
const before = b.timeLeft;
tick(b, 10);
expect(Math.abs((before - b.timeLeft) - 16) < 0.001, 'boss phase timer runs 1.6x');

console.log(`\nPLAYTEST PASS ${checks}/${checks} checks`);
