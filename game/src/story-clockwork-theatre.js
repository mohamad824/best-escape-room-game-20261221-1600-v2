// THE CLOCKWORK THEATRE — One Last Curtain. All story text, notes and clue
// wording for the game lives here so the journal, toasts and title screen
// always agree with each other.

export const TITLE = 'THE CLOCKWORK THEATRE';
export const SUBTITLE = 'One Last Curtain';

export const INTRO = [
  'You are Milo Fen, night stagehand of the Aurelia Clockwork Theatre — a playhouse wound up like a music box, gears in every wall.',
  'At midnight the great mainspring snapped. Fire took the scenery loft, the iron curtain began its slow fall, and every door slammed on its clockwork lock.',
  'Somewhere above the stage, prima donna Violetta Vane — dead fifty years, still in costume — is singing the last act to an empty house. Her notes are tucked where only a stagehand would look.',
  'Follow her cues. Open the three locks. Rig the counterweights. Get out through the fly tower before the final curtain falls — for good.',
];

export const NOTES = {
  poster: {
    title: 'Poster — "Violetta Vane, One Night Only"',
    body: 'The painted prima donna smiles over the billing. In the corner, in pencil, in a hand you almost recognise:\n\n"My favourite seats, darling. Seven for luck, Three for the trio, Nine for the ninth bell. And Milo — look behind my smile."\n\nThe poster corner is loose.',
  },
  playbill: {
    title: 'Playbill, fifty years old',
    body: 'TONIGHT: The Clockwork Bride.\nVioletta Vane as the Bride.\n\nReserved, never sold: Seat 7 — Row 3 — Box 9.\n\nUnderlined three times, in violet ink.',
  },
  ghost1: {
    title: "Violetta's note — props vault",
    body: '"A stagehand without rope is just an audience member, darling. Take the rope. Take the hook. The pit keeps the pulley, and my metronome still keeps my tempo — listen to it before you touch the safe dial."',
  },
  ghost2: {
    title: "Violetta's note — orchestra pit",
    body: '"The spotlight loved me best at forty-five degrees. Set my mirror so the beam kisses the sensor above the curtain, and the old gate will remember its manners."',
  },
  ghost3: {
    title: "Violetta's note — fly tower",
    body: '"Counterweights, darling, in the order I took my bows: first the Second, then the Fourth, then the First, and the Third for the encore. Wrong order and the curtain hurries. Rig your rope before you begin."',
  },
  metronome: {
    title: 'The metronome',
    body: 'Brass, patient, untouched by the fire. The pendulum swings at exactly 72 beats per minute — Violetta\'s tempo for the final aria. Someone has scratched "72" into the wood.',
  },
};

export const ITEMS = {
  maskKey: { name: 'Mask Key', glyph: '⚷', tint: '#e8b64c' },
  rope: { name: 'Stage Rope', glyph: '∿', tint: '#c9a06a' },
  hook: { name: 'Iron Hook', glyph: '⚓', tint: '#9fb4c7' },
  pulley: { name: 'Brass Pulley', glyph: '◎', tint: '#e8b64c' },
  riggedRope: { name: 'Rope + Hook', glyph: '⚓', tint: '#d8b078' },
  rigging: { name: 'Full Rigging', glyph: '✦', tint: '#ffd977' },
  crank: { name: 'Winch Crank', glyph: '✜', tint: '#c7d3e0' },
  mirror: { name: 'Spot Mirror', glyph: '◆', tint: '#bfe6ff' },
};

export const OBJECTIVES = [
  'Read the poster. Something is hidden in plain sight.',
  'Unlock the Mask Door (west) with the Mask Key.',
  'Search the props vault — rope, hook, and a note.',
  'Open the Keypad Door (south). Her favourite seats are the code.',
  'In the orchestra pit: take the pulley, hear the metronome.',
  'Open the dial safe (east of the stage) at her tempo.',
  'Place the mirror in the spotlight stand and align the beam.',
  'Through the curtain gate: rig the fly-tower counterweights.',
  'Sandbags in bow order: II — IV — I — III. Then pull the lever!',
  'ESCAPE — through the fly-tower door, now!',
];

export const HINTS = [
  // per objective index: [nudge, stronger, answer]
  ['The big poster on the south wall is worth reading closely.', 'Her pencilled seats — and "look behind my smile".', 'Click the poster, read it, then click it again to take the Mask Key behind it.'],
  ['The west door has a mask-shaped keyhole.', 'Select the Mask Key in your inventory, then click the west door.', 'With the Mask Key selected, click the MASK LOCK door on the west wall.'],
  ['Props vault: check the shelves and the costume rail.', 'Rope on the left shelf, hook on the workbench, note on the mannequin.', 'Take the Stage Rope and Iron Hook; read Violetta\'s note. Combine rope + hook in the inventory.'],
  ['The south door wants three digits.', 'Her favourite seats: Seven, Three, Nine.', 'Click the keypad beside the south door and enter 7-3-9.'],
  ['The pit holds more than music.', 'Pulley by the piano; the metronome still ticks her tempo.', 'Take the Brass Pulley and click the metronome — it beats 72. Combine pulley with your rope+hook.'],
  ['The safe dial turns to a tempo, not a date.', 'Seventy-two beats per minute.', 'Click the dial safe on the east wall, set 72, press OPEN. Take the crank and mirror.'],
  ['The spotlight stand waits at the stage edge.', 'Mirror first, then angle. Forty-five degrees was her favourite.', 'Click the spotlight stand to place the mirror, switch the spot on, click the mirror until the beam hits the sensor (middle angle).'],
  ['North, through the curtain gate, up in the fly tower.', 'Rigging on the beam hook, crank on the winch.', 'In the fly tower click the beam to attach the Full Rigging and the winch to fit the crank.'],
  ['Her bows, darling: Second, Fourth, First, Third.', 'Sandbags are labelled I II III IV. Wrong order costs time.', 'Click sandbags II, then IV, then I, then III.'],
  ['The lever. The door. The night air.', 'Pull the great lever beside the escape door.', 'Click the lever — then walk through the open door.'],
];

export const WIN_TEXT = [
  'The counterweights sigh, the iron curtain halts a hand\'s breadth from the boards, and the fly-tower door swings onto cold night air and rooftops.',
  'Behind you, faint as dust in a spotlight, Violetta Vane takes her final bow. "Bravo, Milo," she says. "Same time tomorrow."',
  'The Aurelia burns politely behind you, gears ticking down like a music box closing. You escaped the Clockwork Theatre.',
];

export const LOSE_TEXT = [
  'The iron curtain meets the stage with a sound like a closing book. The gears take the theatre, the fire takes the rest, and somewhere in the dark a soprano begins the last act again — from the top.',
  'Violetta is patient. She has waited fifty years. She can wait for you to try once more.',
];
