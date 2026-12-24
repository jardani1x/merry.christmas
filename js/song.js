// The carols, note by note, so the Supertrees can dance to them. Low notes light the west side, high notes the east.
export class Song {
  constructor(trees) { this.trees = trees.map((t, i) => [t.x, i]).slice(0, 12).sort((a, b) => a[0] - b[0]).map(t => t[1]); this.pulse = new Float32Array(trees.length); this.notes = []; this.length = 80; this.i = 0; this.last = 0; this.beat = 0; }
  async load(url) { try { const s = await (await fetch(url)).json(); this.notes = s.notes; this.length = s.length; } catch (e) { console.warn('Song notes not loaded', e); } }
  /** at: seconds into the song. Fires each note once, then lets its light fade. */
  update(at, dt) {
    const n = this.notes, fade = Math.exp(-dt * 3.4); for (let i = 0; i < this.pulse.length; i++) this.pulse[i] *= fade; this.beat *= Math.exp(-dt * 5); if (!n.length) return;
    if (at < this.last - 1 || at > this.last + 2) { this.i = n.findIndex(q => q[0] >= at); if (this.i < 0) this.i = n.length; } this.last = at;
    while (this.i < n.length && n[this.i][0] <= at) { const [, m, d] = n[this.i++], k = Math.max(0, Math.min(11, Math.round((m - 66) / 18 * 11))), c = this.trees[k]; this.pulse[c] = 1; if (d > .5) { this.pulse[this.trees[Math.max(0, k - 1)]] = .7; this.pulse[this.trees[Math.min(11, k + 1)]] = .7; } for (let i = 12; i < this.pulse.length; i++) if ((i + this.i) % 3 === 0) this.pulse[i] = .8; this.beat = 1; }
  }
}
