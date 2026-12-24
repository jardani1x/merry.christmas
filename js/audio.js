// All sounds are made by tools/make_audio.py. The browser only plays them after a tap, so nothing starts on its own.
const FILES = ['hohoho', 'merry', 'singapore', 'goodnight', 'carols', 'sleighbells', 'murmur', 'ding', 'firework', 'sparkle'];
export const LINES = [['hohoho', 'Ho ho ho!'], ['merry', 'Ho ho ho! Merry Christmas!'], ['singapore', 'Merry Christmas, Singapore!'], ['hohoho', 'Ho ho ho!'], ['goodnight', 'Merry Christmas to all, and to all a good night!']];
export class Sound {
  constructor(base) { this.base = base; this.buf = {}; this.on = false; this.voiceEnd = 0; this.failed = []; }
  async start() {
    if (!this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; const c = this.ctx = new A(); this.master = c.createGain(); const lim = c.createDynamicsCompressor(); this.master.connect(lim).connect(c.destination); this.bus = {};
      for (const [n, v] of Object.entries({ music: .34, bells: 0, crowd: .1, voice: 1, fx: .5 })) { const g = this.bus[n] = c.createGain(); g.gain.value = v; g.connect(this.master); } this.pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); this.pan.connect(this.bus.voice);
      c.resume(); this.on = true;
      await Promise.all(FILES.map(async f => { try { const r = await fetch(`${this.base}${f}.mp3`); if (!r.ok) throw new Error(r.status); const data = await r.arrayBuffer(); this.buf[f] = await c.decodeAudioData(data); if (f === 'carols') this.loop(f, 'music'); if (f === 'murmur') this.loop(f, 'crowd'); if (f === 'sleighbells') this.loop(f, 'bells'); } catch (e) { this.failed.push(f); console.warn('Sound not loaded:', f, e); } }));
    } return true;
  }
  set(on) { this.on = on; if (!this.ctx) return on ? this.start() : null; this.ctx.resume(); this.master.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, .08); }
  loop(f, bus) { const s = this.ctx.createBufferSource(); s.buffer = this.buf[f]; s.loop = true; s.connect(this.bus[bus]); s.start(); }
  play(f, bus = 'fx', gain = 1, rate = 1) { if (!this.on || !this.buf[f]) return 0; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); g.gain.value = gain; s.buffer = this.buf[f]; s.playbackRate.value = rate; s.connect(g).connect(bus === 'voice' ? this.pan : this.bus[bus]); s.start(); return s.buffer.duration / rate; }
  /** Santa speaks; carols dip under him. Returns seconds. */
  speak(f) { const d = this.play(f, 'voice', 1); if (d) { const g = this.bus.music.gain, t = this.ctx.currentTime; g.setTargetAtTime(.11, t, .12); g.setTargetAtTime(.34, t + d, .5); } return d; }
  /** dist: metres from camera to sleigh; side: -1 left to 1 right */
  place(dist, side, near) { if (!this.ctx || !this.bus) return; const t = this.ctx.currentTime, k = 1 / (1 + (dist / 95) ** 2); this.bus.voice.gain.setTargetAtTime(.6 + .5 * k, t, .1); this.bus.bells.gain.setTargetAtTime(.02 + .3 * k, t, .1); if (this.pan.pan) this.pan.pan.setTargetAtTime(side * .6, t, .1); this.bus.crowd.gain.setTargetAtTime(.05 + .3 * near, t, .2); }
}
