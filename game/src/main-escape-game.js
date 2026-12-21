// THE CLOCKWORK THEATRE — One Last Curtain.
// A full-3D escape room: walk the stage, props vault, orchestra pit and
// fly tower; read Violetta's notes; open the mask lock, the keypad lock
// and the dial safe; align the spotlight mirror; rig the counterweights
// and escape before the iron curtain falls.

import { Renderer, project } from './renderer-webgl-3d.js';
import { makeTextures } from './textures-painted-clues.js';
import { buildScene, HOTSPOTS, tryMove } from './world-four-rooms.js';
import { createState, act, tick, locksOpen, objectiveIndex, objectiveText, grade } from './puzzles-locks-keypad-dial.js';
import { INTRO, NOTES, ITEMS, HINTS, WIN_TEXT, LOSE_TEXT } from './story-clockwork-theatre.js';
import { ClockworkAudio } from './audio-clockwork.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

let state = createState();
const cam = { pos: [0, 1.72, -3.4], yaw: Math.PI, pitch: -0.03 };
const keys = new Set();
const audio = new ClockworkAudio();
let hintTier = 0;
let hintObjective = -1;
let toastTimer = 0;
let alarmAt = 61;
let endShown = false;
const FOV = 1.32;

function lookAt(from, to) {
  const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2];
  cam.pos = [...from];
  cam.yaw = Math.atan2(-dx, -dz);
  cam.pitch = Math.atan2(dy, Math.hypot(dx, dz));
}

function markers() {
  const f = state.flags;
  const m = new Set();
  if (state.phase !== 'play') return m;
  if (!f.maskKeyTaken) m.add('poster');
  if (!f.maskDoor) m.add('maskDoor');
  if (!f.keypadDoor) m.add('keypad');
  if (!f.safeOpen) m.add('safe');
  if (f.maskDoor && !f.ropeTaken) m.add('rope');
  if (f.maskDoor && !f.hookTaken) m.add('hook');
  if (f.maskDoor && !f.vaultNote) m.add('vaultNote');
  if (f.maskDoor) m.add('playbill');
  if (f.keypadDoor && !f.pulleyTaken) m.add('pulley');
  if (f.keypadDoor && !f.tempoKnown) m.add('metronome');
  if (f.keypadDoor && !f.pitNote) m.add('pitNote');
  if (f.safeOpen && !f.curtainGate) { m.add('spotStand'); m.add('spotSwitch'); }
  if (!f.curtainGate && f.safeOpen) m.add('curtainGate');
  if (f.curtainGate) {
    m.add('towerNote');
    if (!f.riggingAttached) m.add('beamHook');
    if (!f.crankFitted) m.add('winch');
    if (f.riggingAttached && f.crankFitted && f.sandbagsDone < 4) {
      for (let i = 0; i < 4; i++) m.add('sandbag' + i);
    }
    if (f.sandbagsDone >= 4 && !f.leverPulled) m.add('lever');
    if (f.leverPulled) m.add('escapeDoor');
  }
  return m;
}

function roomName() {
  const [x, , z] = cam.pos;
  if (x < -8) return 'PROPS VAULT';
  if (z > 6) return 'ORCHESTRA PIT';
  if (z < -6) return 'FLY TOWER';
  return 'THE STAGE';
}

function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function toast(msg, hold = 4200) {
  if (!msg) return;
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  $('status').textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), hold);
}

function refreshHud() {
  $('objectiveText').textContent = state.phase === 'title'
    ? 'Escape the burning clockwork theatre before the final curtain.'
    : objectiveText(state);
  const timer = $('timer');
  timer.textContent = fmtTime(state.timeLeft);
  timer.classList.toggle('low', state.timeLeft <= 60 && state.phase === 'play');
  const open = locksOpen(state);
  $('locks').innerHTML = [0, 1, 2].map((i) =>
    i < open ? '<span class="open">🔓</span>' : '🔒').join('') +
    ` <span id="lockCount">${open}/3 locks</span>`;
  $('roomName').textContent = roomName();
  // inventory: six slots, click to select, click a second item to combine
  const inv = $('inventory');
  inv.querySelectorAll('.slot').forEach((el) => el.remove());
  for (let i = 0; i < 6; i++) {
    const item = state.inventory[i];
    const btn = document.createElement('button');
    btn.className = 'slot' + (item ? '' : ' empty') + (item && state.selected === item ? ' selected' : '');
    if (item) {
      const def = ITEMS[item];
      btn.innerHTML = `<span class="glyph" style="color:${def.tint}">${def.glyph}</span><span class="name">${def.name}</span>`;
      btn.title = state.selected && state.selected !== item
        ? `Combine ${ITEMS[state.selected].name} + ${def.name}` : def.name;
      btn.addEventListener('click', () => onItemClick(item));
    } else {
      btn.innerHTML = '<span class="glyph">·</span><span class="name">empty</span>';
      btn.disabled = true;
    }
    inv.appendChild(btn);
  }
}

function onItemClick(item) {
  audio.ensure();
  if (!state.selected) {
    state.selected = item;
    toast(`${ITEMS[item].name} selected — click another item to combine, or click its lock.`, 2600);
    audio.play('click');
  } else if (state.selected === item) {
    state.selected = null;
    audio.play('click');
  } else {
    const res = act(state, 'combine', { a: state.selected, b: item });
    toast(res.msg);
    if (res.sound) audio.play(res.sound);
    if (res.ok) state.selected = null;
  }
  refreshHud();
}

function showNote(id) {
  const note = NOTES[id];
  if (!note) return;
  $('noteTitle').textContent = '✉ ' + note.title;
  $('noteBody').textContent = note.body;
  $('noteWrap').classList.add('show');
}

function handleResult(res) {
  if (!res) return;
  if (res.msg) toast(res.msg, res.ok ? 4600 : 3600);
  if (res.sound) audio.play(res.sound);
  if (res.note) showNote(res.note);
  refreshHud();
  if (state.phase === 'win' || state.phase === 'lose') showEnd();
}

function interact(id) {
  if (state.phase !== 'play') return;
  audio.ensure();
  if (id === 'keypad' && !state.flags.keypadDoor) { openKeypad(); return; }
  if (id === 'safe' && !state.flags.safeOpen) { openDial(); return; }
  if (id.startsWith('sandbag')) {
    handleResult(act(state, 'sandbag', { index: Number(id.slice(7)) }));
    return;
  }
  handleResult(act(state, id));
}

// ---- keypad panel ----
let padEntry = '';
function openKeypad() {
  padEntry = '';
  drawPad();
  $('keypadWrap').classList.add('show');
  audio.play('click');
}
function drawPad() {
  $('keypadDisplay').textContent = [0, 1, 2].map((i) => padEntry[i] || '_').join(' ');
}
{
  const grid = $('padGrid');
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎']) {
    const b = document.createElement('button');
    b.className = 'padKey' + (k === '⏎' ? ' go' : k === 'C' ? ' clear' : '');
    b.textContent = k;
    b.addEventListener('click', () => {
      audio.ensure(); audio.play('click');
      if (k === 'C') padEntry = '';
      else if (k === '⏎') {
        const res = act(state, 'keypad', { code: padEntry });
        if (res.ok) $('keypadWrap').classList.remove('show');
        padEntry = '';
        handleResult(res);
      } else if (padEntry.length < 3) padEntry += k;
      drawPad();
    });
    grid.appendChild(b);
  }
}
$('keypadClose').addEventListener('click', () => $('keypadWrap').classList.remove('show'));

// ---- dial panel ----
function openDial() {
  $('dialWrap').classList.add('show');
  audio.play('click');
}
function syncDial() { $('dialValue').textContent = $('dialRange').value; }
$('dialRange').addEventListener('input', syncDial);
$('dialMinus').addEventListener('click', () => { $('dialRange').value = Math.max(0, Number($('dialRange').value) - 1); syncDial(); audio.play('click'); });
$('dialPlus').addEventListener('click', () => { $('dialRange').value = Math.min(99, Number($('dialRange').value) + 1); syncDial(); audio.play('click'); });
$('dialOpen').addEventListener('click', () => {
  const res = act(state, 'dial', { value: Number($('dialRange').value) });
  if (res.ok) $('dialWrap').classList.remove('show');
  handleResult(res);
});
$('dialClose').addEventListener('click', () => $('dialWrap').classList.remove('show'));
$('noteClose').addEventListener('click', () => $('noteWrap').classList.remove('show'));

// ---- journal & hints ----
function openJournal() {
  const body = $('journalBody');
  if (!state.notes.length) {
    body.innerHTML = '<p class="center">No notes yet. Violetta leaves them where a stagehand would look — poster, mannequin, music stand…</p>';
  } else {
    body.innerHTML = state.notes.map((id) =>
      `<div class="journalNote"><h3>${NOTES[id].title}</h3><p>${NOTES[id].body.replace(/\n/g, '<br>')}</p></div>`).join('');
  }
  $('journalWrap').classList.add('show');
}
$('journalBtn').addEventListener('click', () => { audio.ensure(); openJournal(); });
$('journalClose').addEventListener('click', () => $('journalWrap').classList.remove('show'));

function openHint(more = false) {
  const idx = objectiveIndex(state);
  if (idx !== hintObjective) { hintObjective = idx; hintTier = 0; }
  if (more) hintTier = Math.min(2, hintTier + 1);
  state.hintsUsed++;
  $('hintBody').textContent = HINTS[idx][hintTier];
  $('hintMeta').textContent = `Hint ${hintTier + 1} of 3 for this objective · hints used: ${state.hintsUsed} (each trims your grade)`;
  $('hintMore').style.display = hintTier >= 2 ? 'none' : '';
  $('hintWrap').classList.add('show');
  audio.play('ghost');
  refreshHud();
}
$('hintBtn').addEventListener('click', () => { audio.ensure(); if (state.phase === 'play') openHint(false); });
$('hintMore').addEventListener('click', () => openHint(true));
$('hintClose').addEventListener('click', () => $('hintWrap').classList.remove('show'));

$('soundBtn').addEventListener('click', () => {
  audio.ensure();
  audio.muted = !audio.muted;
  $('soundBtn').textContent = audio.muted ? '🔇 Muted' : '🔊 Sound';
  if (!audio.muted) audio.play('pickup');
});

function reset(toTitle) {
  state = createState();
  cam.pos = [0, 1.72, -3.4]; cam.yaw = Math.PI; cam.pitch = -0.03;
  hintTier = 0; hintObjective = -1; alarmAt = 61; endShown = false;
  for (const id of ['noteWrap', 'keypadWrap', 'dialWrap', 'journalWrap', 'hintWrap', 'endWrap']) {
    $(id).classList.remove('show');
  }
  if (toTitle) {
    $('titleWrap').classList.add('show');
  } else {
    $('titleWrap').classList.remove('show');
    act(state, 'start');
    toast('The mainspring is unwinding. Read the poster — the clue is in plain sight.', 5200);
  }
  refreshHud();
}
$('restartBtn').addEventListener('click', () => { audio.ensure(); reset(false); });
$('againBtn').addEventListener('click', () => { audio.ensure(); reset(false); });
$('startBtn').addEventListener('click', () => {
  audio.ensure();
  $('titleWrap').classList.remove('show');
  handleResult(act(state, 'start'));
  toast('Eight minutes to final curtain. The poster first, Milo.', 5200);
  audio.play('ghost');
});

function showEnd() {
  if (endShown) return;
  endShown = true;
  const win = state.phase === 'win';
  $('endTitle').textContent = win ? '🎭 ESCAPED — BRAVO, MILO!' : '🎭 THE FINAL CURTAIN FALLS';
  const g = grade(state);
  $('gradeLetter').textContent = win ? g.letter : '✕';
  $('gradeLetter').style.color = win ? '#ffd977' : '#ff6a5e';
  $('endBody').innerHTML = (win ? WIN_TEXT : LOSE_TEXT).map((p) => `<p>${p}</p>`).join('');
  $('endStats').textContent = win
    ? `Grade ${g.letter} · score ${g.score}/100 · time left ${fmtTime(state.timeLeft)} · locks ${locksOpen(state)}/3 · hints ${state.hintsUsed} · mistakes ${state.wrong}`
    : `Locks opened ${locksOpen(state)}/3 · hints ${state.hintsUsed} · mistakes ${state.wrong} — Violetta is patient. Try again.`;
  setTimeout(() => $('endWrap').classList.add('show'), SHOT ? 0 : 900);
  audio.play(win ? 'win' : 'lose');
  refreshHud();
}

// ---- input: WASD + drag look + click hotspots ----
let dragging = null;
canvas.addEventListener('pointerdown', (e) => {
  audio.ensure();
  dragging = { x: e.clientX, y: e.clientY, moved: 0 };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  updateHover(e.clientX, e.clientY);
  if (!dragging) return;
  const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
  dragging.moved += Math.abs(dx) + Math.abs(dy);
  if (state.phase === 'play') {
    cam.yaw -= dx * 0.0042;
    cam.pitch = Math.max(-1.15, Math.min(1.15, cam.pitch - dy * 0.0036));
  }
  dragging.x = e.clientX; dragging.y = e.clientY;
});
canvas.addEventListener('pointerup', (e) => {
  const wasClick = dragging && dragging.moved < 7;
  dragging = null;
  if (wasClick && state.phase === 'play') {
    const hit = pickHotspot(e.clientX, e.clientY);
    if (hit) interact(hit.id);
  }
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === 'e' && state.phase === 'play') {
    const hit = pickHotspot(innerWidth / 2, innerHeight / 2, 150) || nearestHotspot();
    if (hit) interact(hit.id);
  }
  if (k === 'h' && state.phase === 'play') openHint(false);
  if (k === 'j') openJournal();
  if (k === 'escape') {
    for (const id of ['noteWrap', 'keypadWrap', 'dialWrap', 'journalWrap', 'hintWrap']) $(id).classList.remove('show');
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

function pickHotspot(px, py, radius = 95) {
  let best = null, bestScore = Infinity;
  for (const h of HOTSPOTS) {
    const p = project(cam, canvas.clientWidth / canvas.clientHeight, FOV, h.pos,
      canvas.clientWidth, canvas.clientHeight);
    if (!p || p.depth > 10.5) continue;
    const d = Math.hypot(p.x - px, p.y - py);
    const score = d + p.depth * 4;
    if (d < radius && score < bestScore) { best = h; bestScore = score; }
  }
  return best;
}
function nearestHotspot() {
  let best = null, bestD = 3.4;
  for (const h of HOTSPOTS) {
    const d = Math.hypot(h.pos[0] - cam.pos[0], h.pos[2] - cam.pos[2]);
    if (d < bestD) { best = h; bestD = d; }
  }
  return best;
}
function updateHover(px, py) {
  if (state.phase !== 'play') { $('hoverLabel').textContent = ''; return; }
  const hit = pickHotspot(px, py);
  $('hoverLabel').textContent = hit ? `◆ ${hit.label} — click` : '';
  canvas.style.cursor = hit ? 'pointer' : 'grab';
}

function stepMovement(dt) {
  if (state.phase !== 'play') return;
  if (keys.has('arrowleft')) cam.yaw += dt * 1.9;
  if (keys.has('arrowright')) cam.yaw -= dt * 1.9;
  if (keys.has('arrowup')) cam.pitch = Math.min(1.15, cam.pitch + dt * 1.4);
  if (keys.has('arrowdown')) cam.pitch = Math.max(-1.15, cam.pitch - dt * 1.4);
  let fwd = 0, strafe = 0;
  if (keys.has('w')) fwd += 1;
  if (keys.has('s')) fwd -= 1;
  if (keys.has('a')) strafe -= 1;
  if (keys.has('d')) strafe += 1;
  if (!fwd && !strafe) return;
  const speed = (keys.has('shift') ? 5.4 : 3.4) * dt;
  const len = Math.hypot(fwd, strafe);
  fwd /= len; strafe /= len;
  const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
  const dx = (-sy * fwd + cy * strafe) * speed;
  const dz = (-cy * fwd - sy * strafe) * speed;
  const [nx, nz] = tryMove([cam.pos[0], cam.pos[2]], dx, dz, state);
  cam.pos[0] = nx; cam.pos[2] = nz;
  // walking out of the escape door wins
  if (state.flags.leverPulled && cam.pos[2] < -12.35 && Math.abs(cam.pos[0]) < 1) {
    handleResult(act(state, 'escapeDoor'));
  }
}

// ---- deterministic screenshot scenes ----
function setupShot(name) {
  const f = state.flags;
  act(state, 'start');
  if (name === 'cover') {
    f.posterRead = true; f.maskKeyTaken = true; f.ropeTaken = true; f.hookTaken = true;
    state.inventory = ['maskKey', 'rope', 'hook'];
    state.notes = ['poster'];
    state.timeLeft = 402; state.elapsed = 78;
    lookAt([0, 2.72, -5.3], [0, 1.62, 6]);
    toast('Clue in plain sight: her seats 7 · 3 · 9 — and the Mask Key hid behind her smile!', 60000);
    $('hoverLabel').textContent = '◆ Mask Lock door — props vault · Keypad Lock · Dial Safe';
  } else if (name === 'pit') {
    Object.assign(f, {
      posterRead: true, maskKeyTaken: true, maskDoor: true, ropeTaken: true, hookTaken: true,
      vaultNote: true, keypadDoor: true, tempoKnown: true, pitNote: true,
    });
    state.inventory = ['riggedRope'];
    state.notes = ['poster', 'ghost1', 'playbill', 'metronome', 'ghost2'];
    state.timeLeft = 318; state.elapsed = 162;
    lookAt([-4.7, 2.7, 6.9], [2.6, 1.0, 11.6]);
    toast('The metronome still beats her tempo: 72. The dial safe will know that number.', 60000);
    $('hoverLabel').textContent = '◆ Brass Pulley (on the piano) — click';
  } else if (name === 'fly') {
    Object.assign(f, {
      posterRead: true, maskKeyTaken: true, maskDoor: true, ropeTaken: true, hookTaken: true,
      keypadDoor: true, pulleyTaken: true, tempoKnown: true, safeOpen: true,
      crankTaken: true, mirrorTaken: true, mirrorPlaced: true, mirrorAngle: 1,
      spotOn: true, beamOn: true, curtainGate: true, riggingAttached: true,
      crankFitted: true, bossStarted: true, sandbagsDone: 2,
    });
    state.inventory = [];
    state.notes = ['poster', 'ghost1', 'playbill', 'metronome', 'ghost2', 'ghost3'];
    state.timeLeft = 96; state.elapsed = 384;
    lookAt([0, 2.75, -6.8], [0, 2.1, -12.8]);
    toast('Counterweights II and IV hang true. Now I, then III — the curtain is falling!', 60000);
    $('hoverLabel').textContent = '◆ Sandbag I — click (bow order II · IV · I · III)';
  } else if (name === 'win') {
    Object.assign(f, {
      posterRead: true, maskKeyTaken: true, maskDoor: true, ropeTaken: true, hookTaken: true,
      keypadDoor: true, pulleyTaken: true, tempoKnown: true, safeOpen: true,
      mirrorPlaced: true, mirrorAngle: 1, spotOn: true, beamOn: true, curtainGate: true,
      riggingAttached: true, crankFitted: true, bossStarted: true, sandbagsDone: 4,
      leverPulled: true,
    });
    state.phase = 'win';
    state.timeLeft = 214; state.elapsed = 266; state.hintsUsed = 1; state.wrong = 1;
    lookAt([2.9, 2.5, -7.4], [0, 1.8, -12.8]);
    showEnd();
  } else if (name === 'title') {
    state.phase = 'title';
    $('titleWrap').classList.add('show');
    lookAt([0, 2.6, -4.4], [0, 1.8, 6]);
  }
  refreshHud();
}

// ---- boot + loop ----
$('introText').innerHTML = INTRO.map((p) => `<p>${p}</p>`).join('');
const renderer = new Renderer(canvas, makeTextures());
if (SHOT) {
  setupShot(SHOT);
} else {
  $('titleWrap').classList.add('show');
  refreshHud();
}

let last = performance.now();
let clock = SHOT ? 12.5 : 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT) {
    clock += dt;
    if (state.phase === 'play') {
      stepMovement(dt);
      const event = tick(state, dt);
      if (state.timeLeft <= alarmAt && state.timeLeft > 0) {
        alarmAt -= 10;
        if (state.timeLeft <= 60) audio.play('alarm');
      }
      audio.setFireLevel(1 - state.timeLeft / 480);
      audio.update(dt, true);
      if (event === 'lose') showEnd();
      refreshHud();
    }
  }
  const scene = buildScene(state, clock, markers());
  renderer.render(scene, cam, clock, FOV);
}
requestAnimationFrame(frame);
