// Runs the crowd, rides and Santa's flight path without a browser. `npm test`
import assert from 'node:assert/strict';
import * as cfg from '../js/config.js';
import * as nav from '../js/nav.js';
import { Crowd } from '../js/crowd.js';
import * as rides from '../js/rides.js';
const ok = (n, c, x = '') => { console.log(c ? 'ok  ' : 'FAIL', n, x); assert.ok(c, n + ' ' + x); };

const c = new Crowd(180), P = c.places, f0 = c.field(P[0]); let un = 0, tot = 0;
for (let k = 0; k < f0.length; k++) { const x = cfg.BOUNDS.x0 + k % nav.W + .5, z = cfg.BOUNDS.z0 + ((k / nav.W) | 0) + .5; if (nav.walkable(x, z)) { tot++; if (f0[k] === Infinity) un++; } }
ok('walkable ground is connected', un / tot < .03, `${un}/${tot} cells cut off`);
for (const p of P) for (const s of p.gate ? [p.gate] : p.slots) { const w = nav.nearestWalkable(s[0], s[1]); ok(`${p.id} spot reachable`, w && f0[nav.cell(...w)] < Infinity && Math.hypot(w[0] - s[0], w[1] - s[1]) < 1.1, s.slice(0, 2).map(v => v.toFixed(1)).join()); }
const S = cfg.SKYWAY.pts; let L = 0; for (let i = 1; i < S.length; i++) L += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); ok('Skyway is about 128 m', Math.abs(L - 128) < 4, L.toFixed(1));

const famSeen = {}; let apart = 0, famT = 0;
const seen = {}, used = new Set(); let inside = 0, samples = 0, jumps = 0, maxStuck = 0; const prev = new Map();
for (let i = 0; i < 20 * 600; i++) {                       // ten simulated minutes at 20 steps a second
  c.update(.05); const D = c.family[0]; for (const a of c.family) { famT++; if (!['walk', 'gather', 'done'].includes(a.state)) (famSeen[a.place?.id] ??= new Set()).add(a.fam); if (a.state !== 'ride' && D.state !== 'ride' && Math.hypot(a.x - D.x, a.z - D.z) > 14) apart++; } for (const a of c.all) { if (a.state !== 'ride') { samples++; if (cfg.blocked(a.x, a.z, -.35)) inside++; } seen[a.state] = (seen[a.state] || 0) + 1; if (a.place && a.state !== 'walk') used.add(a.place.id); assert.ok(Number.isFinite(a.x + a.z + a.y + a.yaw)); const q = prev.get(a); if (q && a.state !== 'ride' && q[2] !== 'ride' && Math.hypot(a.x - q[0], a.z - q[1]) > 1) jumps++; prev.set(a, [a.x, a.z, a.state]); maxStuck = Math.max(maxStuck, a.stuck); }
}
const n = Object.values(seen).reduce((a, b) => a + b); console.log('time spent:', Object.entries(seen).map(([k, v]) => `${k} ${(v / n * 100).toFixed(1)}%`).join(', '));
ok('nobody walks through solids', inside / samples < .001, `${inside}/${samples}`); ok('people buy things', c.bought > 60, c.bought); ok('every attraction gets used', used.size === P.length, P.filter(p => !used.has(p.id)).map(p => p.id).join());
ok('no visible teleports', jumps < 40, jumps); console.log('family did:', Object.entries(famSeen).map(([k, v]) => `${k}(${v.size})`).join(' ')); ok('family uses many places, all four each time', Object.keys(famSeen).length >= 5 && Object.values(famSeen).every(v => v.size === 4)); ok('family stays together', apart / famT < .05, (apart / famT * 100).toFixed(1) + '%'); ok('train keeps lapping', rides.train.laps > 5, rides.train.laps);
for (const p of P) p.taken.forEach((a, i) => { if (a) assert.ok(a.place === p && a.slot === i && c.all.includes(a), p.id); }); ok('no spot is double-booked', true);
c.resize(60); ok('crowd shrinks', c.people.length === 60); for (let i = 0; i < 400; i++) c.update(.05); c.resize(240); for (let i = 0; i < 400; i++) c.update(.05); ok('crowd grows', c.people.length === 240);

// Santa's team (24 m of it) must clear every Supertree crown and the ground
const { curve, LENGTH, SPEED } = await import('../js/flight.js'); let gap = 1e9, low = 1e9; for (let i = 0; i < 900; i++) { const p = curve.getPointAt(i / 900); low = Math.min(low, p.y); for (const t of cfg.TREES) { const d = Math.hypot(p.x - t.x, p.z - t.z), rCrown = t.h * .41; if (p.y < t.h + 2) gap = Math.min(gap, d - rCrown); } }
ok('sleigh clears the Supertrees', gap > 3, `closest ${gap.toFixed(1)} m`); ok('sleigh stays airborne', low > 20, low.toFixed(1)); console.log(`one lap: ${LENGTH.toFixed(0)} m, ${(LENGTH / SPEED).toFixed(0)} s`);
