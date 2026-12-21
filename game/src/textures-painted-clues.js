// Every texture is painted on a canvas at load: wood, brick, curtain,
// gears — and the readable clue art (poster, playbill, keypad, dial safe,
// door signs) that carries the puzzle information in the 3D world itself.

function cnv(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
// Deterministic pseudo-random so screenshots are stable.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function grain(g, w, h, base, fleck, n, seed, alpha = 0.16) {
  const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  g.fillStyle = fleck;
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * r();
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
  }
  g.globalAlpha = 1;
}
function planks(g, w, h, tones, seed) {
  const r = rng(seed);
  const rows = 6;
  for (let i = 0; i < rows; i++) {
    g.fillStyle = tones[i % tones.length];
    g.fillRect(0, (i * h) / rows, w, h / rows);
    g.strokeStyle = 'rgba(30,16,6,0.55)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, (i * h) / rows); g.lineTo(w, (i * h) / rows); g.stroke();
    g.strokeStyle = 'rgba(60,32,10,0.35)'; g.lineWidth = 1;
    for (let k = 0; k < 7; k++) {
      const y = (i + 0.15 + r() * 0.7) * h / rows;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + r() * 4 - 2, w * 0.7, y + r() * 4 - 2, w, y); g.stroke();
    }
    const joint = r() * w;
    g.strokeStyle = 'rgba(30,16,6,0.5)';
    g.beginPath(); g.moveTo(joint, (i * h) / rows); g.lineTo(joint, ((i + 1) * h) / rows); g.stroke();
  }
}
function text(g, str, x, y, size, color, align = 'center', font = 'Georgia, serif', weight = 'bold') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(str, x, y);
}
function gearDraw(g, cx, cy, r, teeth, color, hole) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, step = Math.PI * 2 / teeth;
    const pts = [[a, r * 0.82], [a + step * 0.28, r * 0.82], [a + step * 0.38, r], [a + step * 0.62, r], [a + step * 0.72, r * 0.82]];
    for (const [ang, rad] of pts) {
      const x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
      if (i === 0 && ang === a) g.moveTo(x, y); else g.lineTo(x, y);
    }
  }
  g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out';
  g.beginPath(); g.arc(cx, cy, hole, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = 'source-over';
}

export function makeTextures() {
  const T = {};
  T.plain = cnv(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); });
  T.stageFloor = cnv(256, 256, (g, w, h) => planks(g, w, h, ['#a4713d', '#96652f', '#b07c44', '#8d5c2b'], 11));
  T.darkWood = cnv(256, 256, (g, w, h) => planks(g, w, h, ['#5d3a1e', '#53331a', '#66401f'], 23));
  T.plaster = cnv(256, 256, (g, w, h) => {
    grain(g, w, h, '#d9c9a8', '#b49b72', 900, 31);
    g.strokeStyle = 'rgba(140,110,70,0.5)'; g.lineWidth = 3;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = 'rgba(255,244,214,0.6)'; g.lineWidth = 1;
    g.strokeRect(20, 20, w - 40, h - 40);
  });
  T.tealWall = cnv(256, 256, (g, w, h) => {
    grain(g, w, h, '#2e5f5a', '#1d403c', 700, 41);
    g.fillStyle = 'rgba(232,182,76,0.20)';
    for (let x = 32; x < w; x += 64) for (let y = 32; y < h; y += 64) {
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); g.restore();
    }
    g.strokeStyle = 'rgba(232,182,76,0.55)'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
  });
  T.brick = cnv(256, 256, (g, w, h) => {
    grain(g, w, h, '#6e4a3a', '#4c2f24', 500, 53);
    const bh = 32, bw = 64;
    for (let row = 0; row < h / bh; row++) {
      for (let col = -1; col < w / bw + 1; col++) {
        const x = col * bw + (row % 2) * bw / 2;
        g.fillStyle = ['#8a5540', '#7d4c38', '#935f45'][(row + col + 9) % 3];
        g.fillRect(x + 2, row * bh + 2, bw - 4, bh - 4);
      }
    }
  });
  T.curtain = cnv(256, 256, (g, w, h) => {
    for (let x = 0; x < w; x++) {
      const s = 0.55 + 0.45 * Math.sin((x / w) * Math.PI * 10);
      g.fillStyle = `rgb(${Math.floor(150 * s + 40)},${Math.floor(26 * s + 8)},${Math.floor(38 * s + 12)})`;
      g.fillRect(x, 0, 1, h);
    }
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(255,190,120,0.20)'); grad.addColorStop(1, 'rgba(0,0,0,0.35)');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8b64c'; g.fillRect(0, h - 14, w, 5);
  });
  T.gold = cnv(128, 128, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#f4cf72'); grad.addColorStop(0.5, '#c9962e'); grad.addColorStop(1, '#eec25e');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    grain(g, w, h, 'rgba(0,0,0,0)', '#8a6414', 200, 61, 0.12);
  });
  T.metal = cnv(128, 128, (g, w, h) => {
    grain(g, w, h, '#7d8a96', '#525e68', 500, 67);
    g.strokeStyle = 'rgba(30,36,42,0.6)'; g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#39424b';
    for (const [x, y] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) {
      g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
    }
  });
  T.ironDark = cnv(128, 128, (g, w, h) => grain(g, w, h, '#33383f', '#171b20', 600, 71));
  T.marble = cnv(256, 256, (g, w, h) => {
    grain(g, w, h, '#e8e2d4', '#c9bfa8', 300, 73, 0.1);
    const r = rng(79);
    g.strokeStyle = 'rgba(150,140,120,0.45)';
    for (let i = 0; i < 9; i++) {
      g.lineWidth = 1 + r() * 2;
      g.beginPath(); let x = r() * w, y = 0; g.moveTo(x, y);
      while (y < h) { y += 20 + r() * 30; x += r() * 40 - 20; g.lineTo(x, y); }
      g.stroke();
    }
  });
  T.carpet = cnv(256, 256, (g, w, h) => {
    grain(g, w, h, '#7c1f2e', '#57131f', 1200, 83);
    g.strokeStyle = '#e8b64c'; g.lineWidth = 4; g.strokeRect(16, 16, w - 32, h - 32);
    g.strokeStyle = 'rgba(232,182,76,0.6)'; g.lineWidth = 2; g.strokeRect(30, 30, w - 60, h - 60);
    g.fillStyle = 'rgba(232,182,76,0.5)';
    g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.fillRect(-26, -26, 52, 52); g.restore();
  });
  T.gear = cnv(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    gearDraw(g, w / 2, h / 2, 118, 12, '#b98a34', 34);
    g.strokeStyle = '#7a5a1c'; g.lineWidth = 5;
    g.beginPath(); g.arc(w / 2, h / 2, 74, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.beginPath();
      g.moveTo(w / 2 + Math.cos(a) * 36, h / 2 + Math.sin(a) * 36);
      g.lineTo(w / 2 + Math.cos(a) * 72, h / 2 + Math.sin(a) * 72);
      g.stroke();
    }
  });
  T.clockFace = cnv(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#f3e7c8'; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8a6414'; g.lineWidth = 10; g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      text(g, ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i],
        128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88, 24, '#4a3410');
    }
    g.strokeStyle = '#33240a'; g.lineCap = 'round';
    g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 52, 128 - 40); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 14, 128 - 86); g.stroke();
    g.fillStyle = '#8a6414'; g.beginPath(); g.arc(128, 128, 10, 0, Math.PI * 2); g.fill();
  });
  // ---- the poster: clue hidden in plain sight ----
  T.poster = cnv(512, 640, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#3a1d4e'); grad.addColorStop(1, '#1c0f2e');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8b64c'; g.lineWidth = 6; g.strokeRect(16, 16, w - 32, h - 32);
    g.strokeStyle = 'rgba(232,182,76,0.5)'; g.lineWidth = 2; g.strokeRect(28, 28, w - 56, h - 56);
    // spotlight rays
    g.fillStyle = 'rgba(255,225,160,0.13)';
    g.beginPath(); g.moveTo(w / 2, 60); g.lineTo(70, 470); g.lineTo(w - 70, 470); g.closePath(); g.fill();
    text(g, 'AURELIA CLOCKWORK THEATRE', w / 2, 62, 25, '#e8b64c');
    text(g, 'ONE NIGHT ONLY', w / 2, 98, 20, '#f3e7c8', 'center', 'Georgia, serif', 'normal');
    // prima donna: gown, bodice, head, hair, mask in hand
    g.fillStyle = '#a4133c';
    g.beginPath(); g.moveTo(w / 2, 250); g.lineTo(w / 2 - 105, 480); g.quadraticCurveTo(w / 2, 512, w / 2 + 105, 480); g.closePath(); g.fill();
    g.fillStyle = '#c9184a';
    g.beginPath(); g.moveTo(w / 2, 250); g.lineTo(w / 2 - 55, 480); g.lineTo(w / 2 + 10, 480); g.closePath(); g.fill();
    g.fillStyle = '#f2c9a4';
    g.beginPath(); g.arc(w / 2, 205, 34, 0, Math.PI * 2); g.fill();
    g.fillRect(w / 2 - 12, 228, 24, 30);
    g.fillStyle = '#2b1608';
    g.beginPath(); g.arc(w / 2, 188, 38, Math.PI, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(w / 2 - 34, 205, 13, 0, Math.PI * 2); g.arc(w / 2 + 34, 205, 13, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8b64c'; g.beginPath(); g.arc(w / 2, 158, 9, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f2c9a4'; g.lineWidth = 13; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w / 2 - 18, 262); g.quadraticCurveTo(w / 2 - 95, 300, w / 2 - 118, 238); g.stroke();
    g.beginPath(); g.moveTo(w / 2 + 18, 262); g.quadraticCurveTo(w / 2 + 88, 292, w / 2 + 104, 330); g.stroke();
    // theatre mask held high
    g.fillStyle = '#f6ead2';
    g.beginPath(); g.ellipse(w / 2 - 126, 214, 27, 34, -0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241430';
    g.beginPath(); g.ellipse(w / 2 - 136, 204, 6, 4, 0, 0, Math.PI * 2); g.ellipse(w / 2 - 116, 200, 6, 4, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#241430'; g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2 - 126, 222, 12, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    text(g, 'VIOLETTA VANE', w / 2, 528, 46, '#ffd977');
    text(g, 'in  THE CLOCKWORK BRIDE', w / 2, 566, 24, '#f3e7c8', 'center', 'Georgia, serif', 'normal');
    // pencilled clue in the corner
    g.save(); g.translate(w - 128, h - 52); g.rotate(-0.06);
    g.fillStyle = 'rgba(243,231,200,0.92)'; g.fillRect(-112, -26, 224, 52);
    text(g, 'my seats: 7 · 3 · 9', 0, -8, 25, '#5b2a86', 'center', 'Comic Sans MS, cursive');
    text(g, 'look behind my smile', 0, 15, 17, '#5b2a86', 'center', 'Comic Sans MS, cursive', 'normal');
    g.restore();
  });
  T.playbill = cnv(256, 320, (g, w, h) => {
    grain(g, w, h, '#efe3c2', '#d8c69a', 500, 89, 0.12);
    g.strokeStyle = '#8a6414'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
    text(g, 'PLAYBILL', w / 2, 40, 30, '#4a3410');
    text(g, 'The Clockwork Bride', w / 2, 82, 21, '#7c1f2e', 'center', 'Georgia, serif', 'normal');
    text(g, 'Violetta Vane', w / 2, 116, 24, '#33240a');
    text(g, 'as the Bride', w / 2, 144, 17, '#6b5322', 'center', 'Georgia, serif', 'normal');
    g.strokeStyle = '#b49b72'; g.beginPath(); g.moveTo(30, 172); g.lineTo(w - 30, 172); g.stroke();
    text(g, 'RESERVED — NEVER SOLD', w / 2, 198, 16, '#4a3410');
    text(g, 'Seat 7 · Row 3 · Box 9', w / 2, 232, 25, '#5b2a86');
    g.strokeStyle = '#5b2a86'; g.lineWidth = 3;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(38, 252 + i * 7); g.lineTo(w - 38, 250 + i * 7); g.stroke(); }
    text(g, 'violet ink, underlined thrice', w / 2, 292, 14, '#6b5322', 'center', 'Georgia, serif', 'italic');
  });
  T.sheetMusic = cnv(256, 256, (g, w, h) => {
    grain(g, w, h, '#f4ecd6', '#ddd0ae', 300, 97, 0.1);
    const r = rng(101);
    g.strokeStyle = '#4a4234'; g.fillStyle = '#332e24';
    for (let staff = 0; staff < 4; staff++) {
      const y0 = 30 + staff * 58;
      g.lineWidth = 1;
      for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(18, y0 + l * 6); g.lineTo(w - 18, y0 + l * 6); g.stroke(); }
      for (let n = 0; n < 11; n++) {
        const x = 34 + n * 19, y = y0 + r() * 26;
        g.beginPath(); g.ellipse(x, y, 5, 3.6, -0.4, 0, Math.PI * 2); g.fill();
        g.fillRect(x + 4, y - 20, 1.6, 20);
      }
    }
    text(g, '♩ = 72', w - 52, 22, 24, '#5b2a86');
  });
  T.keypadFace = cnv(256, 320, (g, w, h) => {
    grain(g, w, h, '#2c3138', '#171b20', 400, 103);
    g.strokeStyle = '#e8b64c'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    text(g, 'KEYPAD LOCK', w / 2, 34, 24, '#ffd977');
    g.fillStyle = '#0d2b1e'; g.fillRect(38, 56, w - 76, 42);
    text(g, '_ _ _', w / 2, 78, 30, '#7dffb0', 'center', 'monospace');
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
    keys.forEach((k, i) => {
      const x = 34 + (i % 3) * 64, y = 116 + Math.floor(i / 3) * 50;
      g.fillStyle = k === '⏎' ? '#1d6b46' : '#454e59';
      g.beginPath(); g.roundRect(x, y, 54, 42, 7); g.fill();
      g.strokeStyle = '#12161b'; g.lineWidth = 2; g.stroke();
      text(g, k, x + 27, y + 22, 24, '#f3e7c8');
    });
  });
  T.safeFace = cnv(320, 320, (g, w, h) => {
    grain(g, w, h, '#3d4652', '#232a33', 700, 107);
    g.strokeStyle = '#141a20'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#e8b64c'; g.lineWidth = 3; g.strokeRect(26, 26, w - 52, h - 52);
    text(g, 'DIAL SAFE', w / 2, 52, 28, '#ffd977');
    // dial ring with numbers
    g.fillStyle = '#20262e'; g.beginPath(); g.arc(w / 2, 168, 92, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#c9962e'; g.lineWidth = 5; g.stroke();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
      const big = i % 5 === 0;
      g.strokeStyle = '#f3e7c8'; g.lineWidth = big ? 4 : 2;
      g.beginPath();
      g.moveTo(w / 2 + Math.cos(a) * 78, 168 + Math.sin(a) * 78);
      g.lineTo(w / 2 + Math.cos(a) * (big ? 64 : 70), 168 + Math.sin(a) * (big ? 64 : 70));
      g.stroke();
      if (big) text(g, String(i * 5), w / 2 + Math.cos(a) * 50, 168 + Math.sin(a) * 50, 19, '#f3e7c8');
    }
    g.fillStyle = '#c9962e'; g.beginPath(); g.arc(w / 2, 168, 17, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff5a4e';
    g.beginPath(); g.moveTo(w / 2 - 9, 62); g.lineTo(w / 2 + 9, 62); g.lineTo(w / 2, 80); g.closePath(); g.fill();
    text(g, 'turn to her tempo', w / 2, 288, 19, '#cbb98f', 'center', 'Georgia, serif', 'italic');
  });
  T.maskDoor = cnv(256, 384, (g, w, h) => {
    planks(g, w, h, ['#4e2c50', '#452747', '#57315a'], 109);
    g.strokeStyle = '#e8b64c'; g.lineWidth = 5; g.strokeRect(16, 16, w - 32, h - 32);
    // big theatre mask
    g.fillStyle = '#f6ead2';
    g.beginPath(); g.ellipse(w / 2, 150, 72, 92, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#c9962e'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#2b1608';
    g.beginPath(); g.ellipse(w / 2 - 28, 128, 13, 8, -0.3, 0, Math.PI * 2); g.ellipse(w / 2 + 28, 128, 13, 8, 0.3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2b1608'; g.lineWidth = 5;
    g.beginPath(); g.arc(w / 2, 168, 34, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.fillStyle = '#a4133c';
    g.beginPath(); g.arc(w / 2 - 48, 168, 11, 0, Math.PI * 2); g.arc(w / 2 + 48, 168, 11, 0, Math.PI * 2); g.fill();
    // mask-shaped keyhole
    g.fillStyle = '#17102a';
    g.beginPath(); g.arc(w / 2, 292, 17, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(w / 2 - 8, 300); g.lineTo(w / 2 + 8, 300); g.lineTo(w / 2 + 13, 336); g.lineTo(w / 2 - 13, 336); g.closePath(); g.fill();
    g.strokeStyle = '#e8b64c'; g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, 292, 23, 0, Math.PI * 2); g.stroke();
  });
  T.pitDoor = cnv(256, 384, (g, w, h) => {
    planks(g, w, h, ['#274b4a', '#21403f', '#2d5452'], 113);
    g.strokeStyle = '#e8b64c'; g.lineWidth = 5; g.strokeRect(16, 16, w - 32, h - 32);
    text(g, '♪', w / 2, 120, 110, '#ffd977');
    text(g, 'ORCHESTRA', w / 2, 216, 30, '#f3e7c8');
    text(g, 'PIT', w / 2, 252, 30, '#f3e7c8');
    g.fillStyle = '#c9962e'; g.beginPath(); g.arc(w - 44, 320, 13, 0, Math.PI * 2); g.fill();
  });
  T.crate = cnv(256, 256, (g, w, h) => {
    planks(g, w, h, ['#8a6238', '#7d5830', '#966c3e'], 127);
    g.strokeStyle = '#54381a'; g.lineWidth = 16;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.beginPath(); g.moveTo(8, 8); g.lineTo(w - 8, h - 8); g.moveTo(w - 8, 8); g.lineTo(8, h - 8); g.stroke();
    text(g, 'PROPS', w / 2, h / 2, 34, 'rgba(40,22,8,0.75)');
  });
  T.books = cnv(256, 128, (g, w, h) => {
    g.fillStyle = '#3a2412'; g.fillRect(0, 0, w, h);
    const r = rng(131);
    const cols = ['#7c1f2e', '#274b4a', '#5b2a86', '#8a6414', '#27436b', '#6b3a1e'];
    let x = 4;
    while (x < w - 14) {
      const bw = 12 + r() * 14;
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.fillRect(x, 8 + r() * 8, bw, h - 16 - r() * 8);
      g.fillStyle = 'rgba(232,182,76,0.8)';
      g.fillRect(x + 2, 22, bw - 4, 3); g.fillRect(x + 2, h - 30, bw - 4, 3);
      x += bw + 2;
    }
  });
  T.sandbag = cnv(128, 192, (g, w, h) => {
    grain(g, w, h, '#8a7a52', '#6b5d3c', 700, 137);
    g.strokeStyle = 'rgba(70,58,32,0.7)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 40); g.lineTo(w, 40); g.moveTo(0, h - 30); g.lineTo(w, h - 30); g.stroke();
  });
  T.mirror = cnv(128, 128, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#dff4ff'); grad.addColorStop(0.45, '#8fc7e8');
    grad.addColorStop(0.55, '#ffffff'); grad.addColorStop(1, '#6fa8cc');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
  });
  T.ghostDress = cnv(128, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(230,220,255,0.95)'); grad.addColorStop(1, 'rgba(160,140,230,0.25)');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.5)';
    for (let x = 8; x < w; x += 18) g.fillRect(x, 0, 4, h);
  });
  T.notePaper = cnv(128, 160, (g, w, h) => {
    grain(g, w, h, '#f6ead2', '#e0cfa8', 250, 139, 0.12);
    g.strokeStyle = '#5b2a86'; g.lineWidth = 2;
    const r = rng(149);
    for (let y = 30; y < h - 16; y += 15) {
      g.beginPath(); g.moveTo(14, y);
      for (let x = 14; x < w - 20 - r() * 30; x += 8) g.lineTo(x, y + Math.sin(x * 0.6) * 2.4);
      g.stroke();
    }
  });
  // Door / station signs, painted per label.
  const sign = (label, sub, bg = '#241430') => cnv(512, 128, (g, w, h) => {
    grain(g, w, h, bg, '#12081f', 300, 151, 0.2);
    g.strokeStyle = '#e8b64c'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16);
    text(g, label, w / 2, sub ? 46 : 64, 44, '#ffd977');
    if (sub) text(g, sub, w / 2, 94, 25, '#f3e7c8', 'center', 'Georgia, serif', 'normal');
  });
  T.signMask = sign('🔒 MASK LOCK', 'props vault · lock 1 of 3');
  T.signKeypad = sign('🔒 KEYPAD LOCK', 'orchestra pit · lock 2 of 3');
  T.signSafe = sign('🔒 DIAL SAFE', 'her tempo · lock 3 of 3');
  T.signPoster = sign('✦ THE CLUE ✦', 'hidden in plain sight', '#3a1d4e');
  T.signGate = sign('IRON CURTAIN GATE', 'the sensor wants a beam', '#3d0f18');
  T.signTower = sign('FLY TOWER', 'counterweights · escape', '#14302c');
  T.signExit = sign('⬆ ESCAPE ⬆', 'to the rooftops', '#14532d');
  T.signPit = sign('♪ ORCHESTRA PIT ♪', 'her tempo still beats here', '#274b4a');
  const numeral = (n) => cnv(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(36,20,48,0.92)';
    g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e8b64c'; g.lineWidth = 5; g.stroke();
    text(g, n, 64, 66, 52, '#ffd977');
  });
  T.num1 = numeral('I'); T.num2 = numeral('II'); T.num3 = numeral('III'); T.num4 = numeral('IV');
  return T;
}
