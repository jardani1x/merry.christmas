// Ride mechanics only (no drawing), so the crowd, the meshes and the tests share one truth.
import { CAROUSEL as C, FERRIS as F, TRAIN as T, RINK as R } from './config.js';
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
