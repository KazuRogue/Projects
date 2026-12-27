export class AudioBus {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.theme = "title";
    this.timer = null;
    this.step = 0;
    this.enabled = true;
  }

  async unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.55;
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.8;
      this.sfxGain.connect(this.master);
    }
    if (this.ctx.state === "suspended") await this.ctx.resume();
    this.startMusic(this.theme);
  }

  tone(freq, dur, type, gain, dest, slide) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || this.sfxGain);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noise(dur, gain) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900;
    g.gain.value = gain;
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
  }

  sfx(name) {
    if (!this.ctx) return;
    if (name === "ui") this.tone(620, 0.08, "triangle", 0.08);
    if (name === "ok") { this.tone(520, 0.1, "sine", 0.09); this.tone(780, 0.12, "sine", 0.06); }
    if (name === "hit") { this.noise(0.08, 0.18); this.tone(180, 0.12, "sawtooth", 0.05, this.sfxGain, 80); }
    if (name === "heal") { this.tone(440, 0.18, "sine", 0.08); this.tone(660, 0.22, "sine", 0.06); }
    if (name === "ward") this.tone(300, 0.25, "triangle", 0.07, this.sfxGain, 520);
    if (name === "win") { this.tone(523, 0.16, "sine", 0.08); this.tone(659, 0.18, "sine", 0.07); this.tone(784, 0.28, "sine", 0.07); }
    if (name === "lose") this.tone(220, 0.4, "sine", 0.08, this.sfxGain, 90);
    if (name === "step") this.tone(140 + Math.random() * 40, 0.04, "triangle", 0.03);
    if (name === "save") { this.tone(392, 0.12, "sine", 0.07); this.tone(587, 0.2, "sine", 0.06); }
  }

  startMusic(theme) {
    this.theme = theme;
    if (!this.ctx) return;
    if (this.timer) clearInterval(this.timer);
    this.step = 0;
    const scales = {
      title: [220, 261.63, 329.63, 392, 440, 523.25],
      town: [196, 246.94, 293.66, 329.63, 392, 440],
      wild: [174.61, 220, 261.63, 293.66, 349.23, 392],
      marsh: [164.81, 196, 246.94, 293.66, 329.63, 392],
      archive: [146.83, 174.61, 220, 261.63, 293.66, 349.23],
      veil: [130.81, 164.81, 196, 246.94, 261.63, 329.63],
      combat: [146.83, 174.61, 196, 233.08, 261.63, 311.13],
      boss: [130.81, 155.56, 174.61, 207.65, 233.08, 277.18],
      dawn: [220, 277.18, 329.63, 369.99, 440, 554.37],
    };
    const scale = scales[theme] || scales.town;
    const beat = theme === "combat" || theme === "boss" ? 280 : 420;
    this.timer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== "running") return;
      const n = scale[this.step % scale.length];
      const bass = scale[0] / 2;
      this.tone(n, 0.38, "sine", 0.045, this.musicGain);
      if (this.step % 2 === 0) this.tone(n * 1.5, 0.5, "triangle", 0.02, this.musicGain);
      if (this.step % 4 === 0) this.tone(bass, 0.7, "sine", 0.05, this.musicGain);
      if (theme === "combat" || theme === "boss") this.noise(0.05, 0.04);
      this.step++;
    }, beat);
  }
}
