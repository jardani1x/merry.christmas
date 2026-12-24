// Walk grid. Each destination gets a distance field (Dijkstra) once; walkers just go downhill on it.
import { BOUNDS as B, surface, blocked } from './config.js';

export const W = B.x1 - B.x0, H = B.z1 - B.z0;
const cost = new Float32Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = B.x0 + i + .5, z = B.z0 + j + .5, s = surface(x, z);
  cost[j * W + i] = blocked(x, z, .45) || s === 'green' ? Infinity : (s === 'lawn' || s === 'snow' ? 1.5 : 1) + (blocked(x, z, 1.5) ? 1.2 : 0);
}
export const cell = (x, z) => { const i = Math.floor(x - B.x0), j = Math.floor(z - B.z0); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
export const walkable = (x, z) => { const c = cell(x, z); return c >= 0 && cost[c] < Infinity; };
export function nearestWalkable(x, z) {
  for (let r = 0; r < 14; r += .5) for (let a = 0; a < 6.28; a += .4) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (walkable(px, pz)) return [px, pz]; }
  return null;
}
const N = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

export function field(goals) {
  const d = new Float64Array(W * H).fill(Infinity), heap = [];
  const push = (k, v) => { let i = heap.push([v, k]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= v) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top; };
  for (const [x, z] of goals) { const p = nearestWalkable(x, z); if (!p) continue; const c = cell(...p); d[c] = 0; push(c, 0); }
  while (heap.length) {
    const [v, k] = pop(); if (v > d[k]) continue; const i = k % W, j = (k / W) | 0;
    for (const [dx, dz, l] of N) {
      const a = i + dx, b = j + dz; if (a < 0 || b < 0 || a >= W || b >= H) continue; const n = b * W + a; if (cost[n] === Infinity) continue;
      if (dx && dz && (cost[j * W + a] === Infinity || cost[b * W + i] === Infinity)) continue;      // no cutting corners
      const nv = v + l * (cost[k] + cost[n]) / 2; if (nv < d[n]) { d[n] = nv; push(n, nv); }
    }
  }
  return d;
}
/** Point a few steps downhill from (x,z), or null when the goal can't be reached. */
export function downhill(f, x, z, steps = 4) {
  let k = cell(x, z); if (k < 0 || f[k] === Infinity) return null;
  for (let s = 0; s < steps; s++) {
    let best = k; const i = k % W, j = (k / W) | 0;
    for (const [dx, dz] of N) { const a = i + dx, b = j + dz; if (a < 0 || b < 0 || a >= W || b >= H) continue; const n = b * W + a; if (f[n] < f[best] && !(dx && dz && (cost[j * W + a] === Infinity || cost[b * W + i] === Infinity))) best = n; }
    if (best === k) break; k = best;
  }
  return [B.x0 + (k % W) + .5, B.z0 + ((k / W) | 0) + .5];
}
