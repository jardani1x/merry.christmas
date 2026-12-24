// Ride mechanics only (no drawing), so the crowd, the meshes and the tests share one truth.
import { CAROUSEL as C, FERRIS as F, TRAIN as T, RINK as R, MISSION as M, LION, OTTERS, place } from './config.js';
const TAU = Math.PI * 2, mod = a => ((a % TAU) + TAU) % TAU;
/** Shortest signed angle. */
export const angDiff = (a, b) => { const d = mod(a - b); return d > Math.PI ? d - TAU : d; };

export const carousel = {
  seats: 16, spin: 0, update(dt) { this.spin = mod(this.spin + dt * .42); },
  seat(i) { const ring = i % 2, a = this.spin + i / 16 * TAU, r = ring ? 5.5 : 3.9, y = 1.5 + .42 * Math.sin(this.spin * 6 + i * 1.9); return { x: C.x + Math.cos(a) * r, y, z: C.z + Math.sin(a) * r, yaw: -a, pose: 'sit' }; },
};
export const ferris = {
  seats: F.n * 2, spin: 0, update(dt) { this.spin = mod(this.spin + dt * .16); },
  cabin(g) { const a = this.spin + g / F.n * TAU, u = Math.cos(a) * F.r; return { x: F.x + u * Math.cos(F.ry), y: F.cy + Math.sin(a) * F.r, z: F.z - u * Math.sin(F.ry), a }; },
  atBottom(i) { return Math.abs(angDiff(this.spin + (i >> 1) / F.n * TAU, -Math.PI / 2)) < .12; },
  seat(i) { const c = this.cabin(i >> 1), s = i & 1 ? .5 : -.5; return { x: c.x + s * Math.cos(F.ry), y: c.y - 1.95, z: c.z - s * Math.sin(F.ry), yaw: F.ry + (i & 1 ? -.3 : .3), pose: 'sit' }; },
};
export const train = {
  seats: 16, pos: T.stop, hold: 6, laps: 0, stopped: true, speed: 0,
  update(dt) {
    if (this.hold > 0) { this.hold -= dt; this.stopped = true; this.speed = 0; return; }
    this.stopped = false; const left = mod(T.stop - this.pos), gone = TAU - left;
    this.speed = Math.min(.3, .05 + gone * .35, .03 + left * .4);
    const step = this.speed * dt; if (left > 0 && left <= step + .002 && gone > .5) { this.pos = T.stop; this.hold = 8; this.laps++; } else this.pos = mod(this.pos + step);
  },
  /** Car 0 is the engine. */
  car(n) { const a = this.pos - n * .235; return { x: T.x + Math.cos(a) * T.r, z: T.z + Math.sin(a) * T.r, yaw: -a }; },
  seat(i) { const c = this.car(1 + (i >> 2)), f = i & 2 ? .55 : -.55, s = i & 1 ? .38 : -.38, S = Math.sin(c.yaw), K = Math.cos(c.yaw); return { x: c.x + s * K + f * S, y: .62, z: c.z - s * S + f * K, yaw: c.yaw, pose: 'sit' }; },
};
export const rink = {
  seats: 24, t: 0, update(dt) { this.t += dt; },
  seat(i) { const k = .45 + .5 * ((i * 7) % 24) / 24, v = .17 + .1 * ((i * 5) % 7) / 7, a = this.t * v / k + i * 2.4, w = k + .05 * Math.sin(this.t * .8 + i); return { x: R.x + Math.cos(a) * R.rx * w, y: .12, z: R.z + Math.sin(a) * R.rz * w, yaw: Math.atan2(-Math.sin(a) * R.rx, Math.cos(a) * R.rz), pose: 'skate' }; },
};
/** The sleigh photo set. Seats run left to right as in the family's picture, the youngest on Dad's knee. */
export const mission = { seats: 4, update() {}, seat(i) { const [x, y, z] = [[.5, .86, -.25], [-1.45, .86, -.25], [-.52, .9, -.2], [1.02, .98, .16]][i], p = place(M, x, z); return { x: p[0], y, z: p[1], yaw: M.ry, pose: 'pose' }; } };
/** Lion dance: walk, then stop to rear up and shake. */
export const lion = {
  a: 2.6, t: 0, x: 0, z: 0, yaw: 0, act: 0, update(dt) { this.t = (this.t + dt) % 17; const show = this.t > 11; this.act += ((show ? 1 : 0) - this.act) * Math.min(1, dt * 3); this.a = mod(this.a + LION.speed * (1 - this.act) / LION.r * dt); this.x = Math.cos(this.a) * LION.r; this.z = Math.sin(this.a) * LION.r; this.yaw = -this.a; },
};
/** Otters: up from the lake, grab satay, dash home. s = metres along the route. */
const seg = OTTERS.slice(1).map((p, i) => Math.hypot(p[0] - OTTERS[i][0], p[1] - OTTERS[i][1])), LEN = seg.reduce((a, b) => a + b);
export const otters = {
  n: 5, t: 26, every: 75, phase: 'away', loot: false, update(dt) { this.t += dt; const run = LEN / 5.2 + 1.6, t = this.t; this.phase = t < run ? 'raid' : t < run + 3.4 ? 'grab' : t < run * 1.9 + 3.4 ? 'home' : 'away'; this.loot = t > run + 1.6 && this.phase !== 'away'; if (t > this.every) this.t = 0; },
  at(i) { const run = LEN / 5.2 + 1.6, lag = i * 1.5; let s, back = false; if (this.phase === 'raid') s = this.t * 5.2 - lag; else if (this.phase === 'grab') s = LEN - (i % 3) * .9; else { s = LEN - (this.t - run - 3.4) * 5.8 + (i - 2) * 1.5; back = true; } if (this.phase === 'away' || s < 0 && !back || s < -1) return null; s = Math.max(0, Math.min(LEN - (i % 3) * .9, s)); let k = 0, q = s; while (k < seg.length - 1 && q > seg[k]) q -= seg[k++]; const a = OTTERS[k], b = OTTERS[k + 1], u = q / seg[k], dx = (b[0] - a[0]) / seg[k], dz = (b[1] - a[1]) / seg[k], side = ((i * 7) % 5 - 2) * .42; return { x: a[0] + (b[0] - a[0]) * u - dz * side, z: a[1] + (b[1] - a[1]) * u + dx * side, yaw: Math.atan2(back ? -dx : dx, back ? -dz : dz), run: this.phase !== 'grab', s }; },
};
