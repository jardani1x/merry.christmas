// All sounds are made by tools/make_audio.py. They start only after a tap, because browsers insist on it.
const FILES = ['hohoho', 'merry', 'singapore', 'goodnight', 'newyear', 'carols', 'sleighbells', 'murmur', 'liondrum', 'ding', 'firework', 'sparkle'];
export const LINES = [['hohoho', 'Ho ho ho!'], ['merry', 'Ho ho ho! Merry Christmas!'], ['singapore', 'Merry Christmas, Singapore!'], ['hohoho', 'Ho ho ho!'], ['goodnight', 'Merry Christmas to all, and to all a good night!']];
export class Sound {
  constructor(base) { this.base = base; this.buf = {}; this.on = false; this.failed = []; this.songStart = 0; }
  /** iPhones mute web audio when the side switch is on silent. Playing a real (silent) media element, and saying
      this is "playback", moves the page to the same channel as music and video, which ignores the switch. */
  unmute() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older browsers */ }
    if (!this.keep) { const a = this.keep = document.createElement('audio'); a.src = this.base + 'silence.mp3'; a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.disableRemotePlayback = true; } this.keep.play().catch(() => 0);
  }
  /** Call from a tap. */
  async start() {
    this.unmute();
    if (!this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; const c = this.ctx = new A(); this.master = c.createGain(); const lim = c.createDynamicsCompressor(); this.master.connect(lim).connect(c.destination); this.meter = c.createAnalyser(); this.meter.fftSize = 1024; lim.connect(this.meter); this.bus = {};
      for (const [n, v] of Object.entries({ music: .42, bells: 0, crowd: .1, lion: 0, voice: 1, fx: .55 })) { const g = this.bus[n] = c.createGain(); g.gain.value = v; g.connect(this.master); } this.pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); this.pan.connect(this.bus.voice);
      this.on = true; const woke = c.resume().catch(() => 0);
      this.ready = Promise.all(FILES.map(async f => { try { const r = await fetch(`${this.base}${f}.mp3`); if (!r.ok) throw new Error(r.status); const data = await r.arrayBuffer(); this.buf[f] = await c.decodeAudioData(data); if (f === 'carols') { this.songStart = c.currentTime + .05; this.loop(f, 'music', this.songStart); } const b = { murmur: 'crowd', sleighbells: 'bells', liondrum: 'lion' }[f]; if (b) this.loop(f, b); } catch (e) { this.failed.push(f); console.warn('Sound not loaded:', f, e); } })); await woke; await this.ready;
    } return true;
  }
  async set(on) { this.on = on; if (!this.ctx) return on ? this.start() : null; if (on) { this.unmute(); this.ctx.resume(); } else this.keep?.pause(); this.master.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, .08); await this.ready; }
  /** After a phone call or a switch of apps, any tap brings the sound back. */
  wake() { if (this.on && this.ctx && this.ctx.state !== 'running') { this.unmute(); this.ctx.resume().catch(() => 0); } }
  /** Seconds into the carols, or null when they are not playing. */
  songTime() { const b = this.buf.carols; return this.on && b && this.ctx.state === 'running' ? Math.max(0, this.ctx.currentTime - this.songStart) % b.duration : null; }
  loop(f, bus, when = 0) { const s = this.ctx.createBufferSource(); s.buffer = this.buf[f]; s.loop = true; s.connect(this.bus[bus]); s.start(when); }
  play(f, bus = 'fx', gain = 1, rate = 1) { if (!this.on || !this.buf[f]) return 0; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); g.gain.value = gain; s.buffer = this.buf[f]; s.playbackRate.value = rate; s.connect(g).connect(bus === 'voice' ? this.pan : this.bus[bus]); s.start(); return s.buffer.duration / rate; }
  /** Santa speaks; carols dip under him. Returns seconds. */
  speak(f) { const d = this.play(f, 'voice', 1); if (d) { const g = this.bus.music.gain, t = this.ctx.currentTime; g.setTargetAtTime(.13, t, .12); g.setTargetAtTime(.42, t + d, .5); } return d; }
  /** dist: metres to the sleigh; side: -1 left to 1 right; near: 0 high up, 1 at street level; lion: metres to the lion dance */
  place(dist, side, near, lion) { if (!this.ctx || !this.bus) return; const t = this.ctx.currentTime, k = 1 / (1 + (dist / 95) ** 2), set = (b, v) => this.bus[b].gain.setTargetAtTime(v, t, .15); set('voice', .7 + .5 * k); set('bells', .02 + .3 * k); set('crowd', .06 + .3 * near); set('lion', .5 / (1 + (lion / 16) ** 2.4)); if (this.pan.pan) this.pan.pan.setTargetAtTime(side * .6, t, .1); }
  /** What a person needs to know if they hear nothing. */
  async check() {
    if (!this.on) await this.set(true); else { this.unmute(); await this.ctx.resume().catch(() => 0); await this.ready; } if (!this.ctx) return 'This browser has no web audio, so the village is silent here.'; if (this.ctx.state !== 'running') return 'The browser is holding the sound back. Tap Sound check once more.';
    if (this.failed.length) return `${this.failed.length} of ${FILES.length} sounds did not load. Check the connection and reload.`; const d = this.speak('hohoho'), a = new Float32Array(1024); let peak = 0; for (let i = 0; i < 24; i++) { await new Promise(r => setTimeout(r, 50)); this.meter.getFloatTimeDomainData(a); for (const v of a) peak = Math.max(peak, Math.abs(v)); }
    return d && peak > .02 ? 'Sound is playing. If you hear nothing, turn the volume up while Santa speaks, and check Bluetooth.' : 'The page is ready but silent. Reload it and try again.';
  }
}
