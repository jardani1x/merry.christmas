// The local guests: lion dance and satay-stealing otters. Their minds are in rides.js; this draws them.
import * as THREE from 'three';
import { TOY2, mesh } from './models.js';
import { lion, otters } from './rides.js';
export class Guests {
  constructor(scene, G) {
    const g = this.lion = new THREE.Group(); this.head = mesh(G.l_head, TOY2); this.body = mesh(G.l_body, TOY2); this.legs = [[-.2, -.1], [.2, -.1], [-.2, -2.35], [.2, -2.35]].map(([x, z]) => { const l = mesh(G.l_leg); l.position.set(x, .76, z); g.add(l); return l; }); this.head.scale.setScalar(1.15); g.add(this.head, this.body); scene.add(g);
    this.otters = Array.from({ length: otters.n }, (_, i) => { const o = new THREE.Group(), b = new THREE.Group(); b.add(mesh(G.o_body, TOY2)); const s = mesh(G.o_satay); s.position.set(0, .62, .98); b.add(s); o.add(b); o.b = b; o.satay = s; o.legs = [[-.13, .3], [.13, .3], [-.13, -.42], [.13, -.42]].map(([x, z]) => { const l = mesh(G.o_leg); l.position.set(x, .32, z); b.add(l); return l; }); o.scale.setScalar(.9 + i * .06); o.visible = false; scene.add(o); return o; });
  }
  update(t) {
    const L = lion, k = L.act, w = 1 - k, beat = Math.sin(t * 6.6), g = this.lion; g.position.set(L.x, Math.abs(beat) * .1 * w, L.z); g.rotation.y = L.yaw + Math.sin(t * 1.4) * .12 * w;
    this.head.position.set(Math.sin(t * 2.2) * .28 * (1 - k * .5), 1.42 + Math.sin(t * 4.4) * .1 + k * (.75 + .25 * beat), .3 - k * .1); this.head.rotation.set(-.15 * k + Math.sin(t * 4.4) * .16, Math.sin(t * 3.1) * .38, Math.sin(t * 2.2) * (.18 + .25 * k));
    this.body.rotation.set(-.3 * k, Math.sin(t * 2.2) * .07, Math.sin(t * 6.6) * .05); this.body.position.y = .28 * k; this.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 6.6 + (i % 2) * Math.PI) * .55 * w - (i < 2 ? k * .9 : 0); l.position.y = .76 + (i < 2 ? k * .55 : 0); });
    this.otters.forEach((o, i) => { const p = otters.at(i); if (!(o.visible = !!p)) return; const q = t * 13 + i * 1.3; o.position.set(p.x, p.run ? Math.abs(Math.sin(q)) * .16 : 0, p.z); o.rotation.y = p.yaw; o.b.rotation.x = p.run ? Math.sin(q) * .14 : -.55 + .08 * Math.sin(t * 9 + i); o.satay.visible = otters.loot; o.legs.forEach((l, j) => { l.rotation.x = p.run ? Math.sin(q + (j < 2 ? 0 : 2.2) + (j % 2) * .5) * .9 : j < 2 ? -1 + .3 * Math.sin(t * 11 + j) : .5; }); });
  }
}
