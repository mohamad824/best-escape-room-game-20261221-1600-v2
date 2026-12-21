// Pure escape-room logic: three locks (mask key, keypad, dial safe), the
// spotlight-mirror beam, inventory combining and the sandbag counterweight
// boss. No DOM, no rendering — the browser game and the headless playtest
// both drive this same state machine through act().

import { OBJECTIVES } from './story-clockwork-theatre.js';

export const KEYPAD_CODE = '739';      // Seat 7, Row 3, Box 9
export const DIAL_CODE = 72;           // metronome tempo, beats per minute
export const MIRROR_GOOD = 1;          // 0 = flat, 1 = 45 degrees, 2 = steep
export const SANDBAG_ORDER = [1, 3, 0, 2]; // II, IV, I, III
export const START_TIME = 480;         // eight minutes to final curtain

export function createState() {
  return {
    phase: 'title', // title | play | win | lose
    timeLeft: START_TIME,
    elapsed: 0,
    inventory: [],
    selected: null,
    notes: [],
    hintsUsed: 0,
    wrong: 0,
    flags: {
      posterRead: false, maskKeyTaken: false, maskDoor: false,
      ropeTaken: false, hookTaken: false, vaultNote: false,
      keypadDoor: false, pulleyTaken: false, tempoKnown: false,
      pitNote: false, safeOpen: false, crankTaken: false, mirrorTaken: false,
      mirrorPlaced: false, mirrorAngle: 0, spotOn: false, beamOn: false,
      curtainGate: false, riggingAttached: false, crankFitted: false,
      sandbagsDone: 0, bossStarted: false, leverPulled: false,
    },
  };
}

export function locksOpen(s) {
  const f = s.flags;
  return (f.maskDoor ? 1 : 0) + (f.keypadDoor ? 1 : 0) + (f.safeOpen ? 1 : 0);
}

export function objectiveIndex(s) {
  const f = s.flags;
  if (s.phase === 'win') return OBJECTIVES.length - 1;
  if (!f.maskKeyTaken) return 0;
  if (!f.maskDoor) return 1;
  if (!(f.ropeTaken && f.hookTaken)) return 2;
  if (!f.keypadDoor) return 3;
  if (!(f.pulleyTaken && f.tempoKnown)) return 4;
  if (!f.safeOpen) return 5;
  if (!f.curtainGate) return 6;
  if (!(f.riggingAttached && f.crankFitted)) return 7;
  if (f.sandbagsDone < 4) return 8;
  return 9;
}

export function objectiveText(s) {
  return OBJECTIVES[objectiveIndex(s)];
}

const has = (s, item) => s.inventory.includes(item);
function give(s, item) { if (!has(s, item)) s.inventory.push(item); }
function take(s, item) {
  s.inventory = s.inventory.filter((i) => i !== item);
  if (s.selected === item) s.selected = null;
}
function note(s, id) { if (!s.notes.includes(id)) s.notes.push(id); }
const ok = (msg, extra = {}) => ({ ok: true, msg, ...extra });
const no = (msg, extra = {}) => ({ ok: false, msg, ...extra });

function refreshBeam(s) {
  const f = s.flags;
  f.beamOn = f.mirrorPlaced && f.spotOn && f.mirrorAngle === MIRROR_GOOD;
  if (f.beamOn && !f.curtainGate) {
    f.curtainGate = true;
    return true;
  }
  return false;
}

// act(state, type, payload) -> { ok, msg, note?, sound? }
export function act(s, type, payload = {}) {
  const f = s.flags;
  if (type === 'start') {
    if (s.phase === 'title') { s.phase = 'play'; return ok('The mainspring is unwinding. Move!'); }
    return no('');
  }
  if (s.phase !== 'play') return no('');
  switch (type) {
    case 'poster': {
      if (!f.posterRead) {
        f.posterRead = true; note(s, 'poster');
        return ok('A pencilled clue, hidden in plain sight…', { note: 'poster', sound: 'paper' });
      }
      if (!f.maskKeyTaken) {
        f.maskKeyTaken = true; give(s, 'maskKey');
        return ok('Behind her smile: the Mask Key!', { sound: 'pickup' });
      }
      return ok('Seven, Three, Nine. Her favourite seats.', { note: 'poster' });
    }
    case 'maskDoor': {
      if (f.maskDoor) return ok('The props vault. Dust, costumes, and her perfume.');
      if (has(s, 'maskKey')) {
        f.maskDoor = true; take(s, 'maskKey');
        return ok('LOCK 1 OPEN — the mask key turns with a musical click.', { sound: 'unlock' });
      }
      return no('A mask-shaped keyhole grins at you. Locked. (Lock 1 of 3)');
    }
    case 'rope':
      if (f.ropeTaken) return no('Only dust where the rope lay.');
      f.ropeTaken = true; give(s, 'rope');
      return ok('Stage Rope taken. Combine it with a hook.', { sound: 'pickup' });
    case 'hook':
      if (f.hookTaken) return no('The workbench is bare.');
      f.hookTaken = true; give(s, 'hook');
      return ok('Iron Hook taken.', { sound: 'pickup' });
    case 'vaultNote':
      f.vaultNote = true; note(s, 'ghost1'); note(s, 'playbill');
      return ok('A note in violet ink…', { note: 'ghost1', sound: 'paper' });
    case 'playbill':
      note(s, 'playbill');
      return ok('Reserved, never sold: Seat 7 — Row 3 — Box 9.', { note: 'playbill', sound: 'paper' });
    case 'keypad': {
      if (f.keypadDoor) return ok('The orchestra pit door stands open.');
      const code = String(payload.code ?? '');
      if (code === KEYPAD_CODE) {
        f.keypadDoor = true;
        return ok('LOCK 2 OPEN — 7·3·9. The pit door sighs wide.', { sound: 'unlock' });
      }
      s.wrong++; s.timeLeft = Math.max(0, s.timeLeft - 10);
      return no('Buzz. Wrong seats. (−10s)', { sound: 'buzz' });
    }
    case 'pulley':
      if (f.pulleyTaken) return no('The piano lid is bare now.');
      f.pulleyTaken = true; give(s, 'pulley');
      return ok('Brass Pulley taken. Rope + hook + pulley = rigging.', { sound: 'pickup' });
    case 'metronome':
      f.tempoKnown = true; note(s, 'metronome');
      return ok('Tick… tick… 72 beats per minute. Her tempo.', { note: 'metronome', sound: 'tick' });
    case 'pitNote':
      f.pitNote = true; note(s, 'ghost2');
      return ok('Violet ink on a score…', { note: 'ghost2', sound: 'paper' });
    case 'dial': {
      if (f.safeOpen) return ok('The safe gapes, empty and satisfied.');
      const value = Number(payload.value);
      if (value === DIAL_CODE) {
        f.safeOpen = true; give(s, 'crank'); give(s, 'mirror');
        f.crankTaken = true; f.mirrorTaken = true;
        return ok('LOCK 3 OPEN — at 72 the safe springs wide: Winch Crank + Spot Mirror!', { sound: 'unlock' });
      }
      s.wrong++; s.timeLeft = Math.max(0, s.timeLeft - 10);
      return no(`The dial clicks past ${value}. Nothing. (−10s)`, { sound: 'buzz' });
    }
    case 'spotStand': {
      if (!f.mirrorPlaced) {
        if (!has(s, 'mirror')) return no('An empty spotlight stand, aimed at the curtain sensor. It wants a mirror.');
        f.mirrorPlaced = true; take(s, 'mirror');
        const opened = refreshBeam(s);
        return ok(opened ? 'The beam kisses the sensor — the curtain gate opens!' : 'Mirror seated. Now switch the spot on and mind the angle.', { sound: 'clunk' });
      }
      f.mirrorAngle = (f.mirrorAngle + 1) % 3;
      const opened = refreshBeam(s);
      const label = ['flat', '45 degrees', 'steep'][f.mirrorAngle];
      return ok(opened ? `Mirror at ${label} — the beam strikes the sensor! The curtain gate grinds open!` : `Mirror tilted ${label}. ${f.spotOn ? 'The beam misses the sensor.' : 'The spot is still dark.'}`, { sound: opened ? 'unlock' : 'clunk' });
    }
    case 'spotSwitch': {
      f.spotOn = !f.spotOn;
      const opened = refreshBeam(s);
      return ok(opened ? 'Light! The beam finds the sensor — curtain gate open!' : f.spotOn ? 'The spotlight blazes. Aim the mirror.' : 'The spotlight dies.', { sound: 'clunk' });
    }
    case 'curtainGate':
      return f.curtainGate
        ? ok('Through the gate: the fly tower, ropes and sandbags above the stage.')
        : no('The iron curtain gate. A light-sensor eye watches from above — it wants a spotlight beam.');
    case 'beamHook': {
      if (f.riggingAttached) return ok('Your rigging hangs true from the beam.');
      if (has(s, 'rigging')) {
        f.riggingAttached = true; take(s, 'rigging'); f.bossStarted = true;
        return ok('Rigging attached! Above, the curtain shudders and begins to fall faster…', { sound: 'clunk' });
      }
      return no('A great beam hook. It wants full rigging: rope + hook + pulley, combined.');
    }
    case 'winch': {
      if (f.crankFitted) return ok('The winch waits for the counterweights.');
      if (has(s, 'crank')) {
        f.crankFitted = true; take(s, 'crank');
        return ok('Winch Crank fitted. Now the sandbags, in bow order.', { sound: 'clunk' });
      }
      return no('A winch with no crank. The dial safe kept one…');
    }
    case 'sandbag': {
      const i = Number(payload.index);
      if (!f.riggingAttached || !f.crankFitted) return no('The sandbags hang useless without rigging and crank.');
      if (f.sandbagsDone >= 4) return ok('All four counterweights hang true.');
      if (i === SANDBAG_ORDER[f.sandbagsDone]) {
        f.sandbagsDone++;
        return ok(`Counterweight ${['I', 'II', 'III', 'IV'][i]} swings true! (${f.sandbagsDone}/4)`, { sound: 'clunk' });
      }
      s.wrong++; f.sandbagsDone = 0; s.timeLeft = Math.max(0, s.timeLeft - 15);
      return no('Wrong bow! The curtain hurries. Sequence reset. (−15s)', { sound: 'buzz' });
    }
    case 'towerNote':
      note(s, 'ghost3');
      return ok('Violet ink, still wet…', { note: 'ghost3', sound: 'paper' });
    case 'lever': {
      if (f.sandbagsDone < 4) return no('The great lever will not budge — the counterweights are not set.');
      f.leverPulled = true;
      return ok('The escape door swings onto the rooftops. GO!', { sound: 'unlock' });
    }
    case 'escapeDoor': {
      if (!f.leverPulled) return no('Bolted by the counterweight mechanism. Set the sandbags, pull the lever.');
      s.phase = 'win';
      return ok('Night air. Rooftops. Freedom.', { sound: 'win' });
    }
    case 'combine': {
      const a = payload.a, b = payload.b;
      const pair = [a, b].sort().join('+');
      if (pair === 'hook+rope' && has(s, 'rope') && has(s, 'hook')) {
        take(s, 'rope'); take(s, 'hook'); give(s, 'riggedRope');
        return ok('Rope + Hook combined.', { sound: 'clunk' });
      }
      if (pair === 'pulley+riggedRope' && has(s, 'riggedRope') && has(s, 'pulley')) {
        take(s, 'riggedRope'); take(s, 'pulley'); give(s, 'rigging');
        return ok('Full Rigging assembled — ready for the fly tower beam!', { sound: 'clunk' });
      }
      if (pair === 'hook+pulley' || pair === 'pulley+rope') {
        return no('Almost — tie the rope to the hook first, then add the pulley.');
      }
      return no('Those two refuse each other.');
    }
    default:
      return no('');
  }
}

// Advance the clock. Returns 'lose' on the tick the curtain lands.
export function tick(s, dt) {
  if (s.phase !== 'play') return null;
  s.elapsed += dt;
  const rate = s.flags.bossStarted && s.flags.sandbagsDone < 4 ? 1.6 : 1;
  s.timeLeft -= dt * rate;
  if (s.timeLeft <= 0) {
    s.timeLeft = 0;
    s.phase = 'lose';
    return 'lose';
  }
  return null;
}

export function grade(s) {
  if (s.phase !== 'win') return '—';
  let score = 100;
  score -= s.hintsUsed * 6;
  score -= s.wrong * 4;
  score -= Math.max(0, Math.floor(s.elapsed / 60) - 3) * 5;
  if (s.timeLeft > 240) score += 10;
  score = Math.max(5, Math.min(100, score));
  const letter = score >= 90 ? 'S' : score >= 78 ? 'A' : score >= 62 ? 'B' : score >= 45 ? 'C' : 'D';
  return { score, letter };
}
