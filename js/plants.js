// Where every tree goes. Shared by the page and by the Blender light bake.
import * as cfg from './config.js';
import { rng } from './rand.js';
const B = cfg.BOUNDS;
export const inLake = (x, z) => { const c = Math.cos(-.08), s = Math.sin(-.08), dx = x + 20, dz = z - 178; return ((dx * c + dz * s) / 179) ** 2 + ((-dx * s + dz * c) / 46) ** 2 < 1; };
/** kind: 0 palm, 1 round tree, 2 fir. Ordered so that a shorter list is still evenly spread. */
export function plants() {
  const r = rng(12), out = []; let guard = 0;
  while (out.length < 520 && guard++ < 12000) {
    const x = B.x0 - 25 + r() * (B.x1 - B.x0 + 50), z = B.z0 - 25 + r() * (B.z1 - B.z0 + 30), s = 1.5 + r() * 1.6; if (cfg.blocked(x, z, 3) || inLake(x, z) || Math.hypot(x - cfg.MERLION.x, z - 126) < 14) continue;
    let ok = true; for (let a = 0; a < 6.3 && ok; a += .8) ok = cfg.surface(x + Math.cos(a) * s * 1.35, z + Math.sin(a) * s * 1.35) === 'green'; if (!ok) continue;
    const j = out.length % 5, kind = j === 0 ? 0 : j < 3 ? 1 : 2; out.push({ x, z, kind, yaw: out.length * 2.1, k: kind ? s * .62 : .8 + s * .22 });
  }
  return out;
}
