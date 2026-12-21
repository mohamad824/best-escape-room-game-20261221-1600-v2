// Synthesised sound only: music-box chimes, clockwork clicks, a metronome,
// fire crackle and Violetta's distant hum. No audio files, no network.

export class ClockworkAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.humTimer = 0;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startFire();
  }
  tone(freq, dur, type = 'sine', vol = 0.2, when = 0, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  noise(dur, vol, freq, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
    const gain = this.ctx.createGain(); gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }
  startFire() {
    // looping filtered noise = distant fire, kept very quiet
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    this.fireGain = this.ctx.createGain();
    this.fireGain.gain.value = 0.05;
    src.connect(filter).connect(this.fireGain).connect(this.master);
    src.start();
  }
  setFireLevel(level) {
    if (this.fireGain && !this.muted) {
      this.fireGain.gain.setTargetAtTime(0.03 + level * 0.11, this.ctx.currentTime, 0.6);
    }
  }
  play(name) {
    if (!this.ctx || this.muted) return;
    switch (name) {
      case 'click': this.tone(880, 0.06, 'triangle', 0.12); break;
      case 'paper': this.noise(0.22, 0.14, 2400); break;
      case 'pickup':
        this.tone(1318, 0.28, 'sine', 0.16); this.tone(1975, 0.34, 'sine', 0.1, 0.07);
        break;
      case 'clunk':
        this.noise(0.14, 0.3, 240); this.tone(96, 0.22, 'sine', 0.3, 0, -40);
        break;
      case 'unlock': {
        this.noise(0.12, 0.25, 500);
        [659, 880, 1318].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.16, 0.1 + i * 0.13));
        break;
      }
      case 'buzz':
        this.tone(140, 0.32, 'sawtooth', 0.14); this.tone(147, 0.32, 'sawtooth', 0.12);
        break;
      case 'tick':
        for (let i = 0; i < 4; i++) this.noise(0.045, 0.3, i % 2 ? 1800 : 2400, i * (60 / 72));
        break;
      case 'alarm': this.tone(1174, 0.14, 'triangle', 0.12); break;
      case 'win':
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.85, 'sine', 0.17, i * 0.16));
        this.noise(0.8, 0.06, 3200, 0.2);
        break;
      case 'lose':
        [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.9, 'triangle', 0.18, i * 0.34));
        this.noise(1.1, 0.22, 160, 0.1);
        break;
      case 'ghost': {
        // a far-off soprano phrase, vibrato by hand
        const notes = [880, 1046, 987, 880, 783];
        notes.forEach((f, i) => {
          this.tone(f, 0.75, 'sine', 0.045, i * 0.62);
          this.tone(f * 2, 0.6, 'sine', 0.012, i * 0.62);
        });
        break;
      }
    }
  }
  update(dt, playing) {
    if (!this.ctx || this.muted || !playing) return;
    this.humTimer -= dt;
    if (this.humTimer <= 0) {
      this.humTimer = 26 + Math.random() * 18;
      this.play('ghost');
    }
  }
}
