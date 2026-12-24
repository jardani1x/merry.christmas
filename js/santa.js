// Santa, nine reindeer and a sleigh, outlined in fairy lights like the real Flying Santa, with a sparkler trail.
import * as THREE from 'three';
import { Bulbs, rng, bulbScale } from './kit.js';
import { TOY2, mesh } from './models.js';
import { curve, LENGTH, SPEED } from './flight.js';
const P = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), S = 1.9;

function sleigh(G) {
  const g = new THREE.Group(), b = new Bulbs(71), rim = [[-1.55, .5], [-.4, .46], [.7, .48], [1.5, .6], [1.95, .9], [2.13, 1.45], [1.9, 1.95], [1.52, 1.85], [1.4, 1.48], [.8, 1.26], [0, 1.23], [-.75, 1.36], [-1.15, 2.1], [-1.55, 2.62], [-2.05, 2.5], [-2.25, 1.9], [-2.1, 1.05]], c = new THREE.CatmullRomCurve3(rim.map(([z, y]) => new THREE.Vector3(0, y, z)), true).getSpacedPoints(48);
  for (const s of [-1, 1]) { c.forEach((p, i) => b.add(s * .95, p.y, p.z, i % 2 ? '#b06aff' : '#5c8aff', .17)); for (let i = 0; i < 24; i++) b.add(s * .82, i > 19 ? .1 + (i - 19) * .2 : -.06, -2.1 + i * .205, '#e8f0ff', .18); } g.add(mesh(G.s_sleigh, TOY2), b.build()); return g;
}
function santa(G) { const g = new THREE.Group(); g.add(mesh(G.s_body)); g.arms = [-1, 1].map(s => { const a = mesh(G.s_arm); a.position.set(s * .55, 1.0, 0); a.scale.x = s; g.add(a); return a; }); return g; }
function deer(G, lead) {
  const g = new THREE.Group(), b = new Bulbs(73); for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) b.add(s * (.1 + Math.min(i, 4) * .065), 1.2 + i * .11, .86 - i * .012 + (i > 4 ? .08 : 0), '#ffc23f', .11); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.add(s * .35, .02 + Math.sin(a) * .27, Math.cos(a) * .6, '#ffb02a', .11); } } if (lead) b.add(0, .955, 1.46, '#ff2020', .7, .5);
  g.add(mesh(lead ? G.s_lead : G.s_deer), b.build()); g.legs = []; for (const z of [.42, -.45]) for (const s of [-1, 1]) { const l = mesh(G.s_leg); l.position.set(s * .2, -.2, z); l.front = z > 0; g.add(l); g.legs.push(l); } return g;
}

export class Santa {
  constructor(scene, G) {
    this.s = 0; this.group = new THREE.Group(); this.sleigh = sleigh(G); this.man = santa(G); this.man.position.set(0, 1.05, -.15); this.man.scale.setScalar(1.12); this.sleigh.add(this.man); this.team = [];
    for (let i = 0; i < 9; i++) { const d = deer(G, i === 8); d.side = i === 8 ? 0 : i % 2 ? .75 : -.75; d.ahead = i === 8 ? 17.2 : 5.2 + (i >> 1) * 3; this.team.push(d); this.group.add(d); } for (const o of [this.sleigh, ...this.team]) { o.scale.setScalar(S); o.matrixAutoUpdate = true; } this.group.add(this.sleigh); scene.add(this.group);
    this.rein = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9 * 6), 3)), new THREE.LineBasicMaterial({ color: '#ffd23f' })); this.rein.frustumCulled = false; scene.add(this.rein);
    // trail
    const N = this.N = 700; this.i = 0; this.life = new Float32Array(N); this.vel = new Float32Array(N * 3); const g = this.tg = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3).fill(-999), 3)); g.setAttribute('life', new THREE.BufferAttribute(this.life, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: bulbScale }, vertexShader: 'attribute float life; uniform float k; varying float l; void main(){ l=life; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp((.12+.3*l)*k/max(.1,-m.z),1.5,14.)*step(.001,l); }', fragmentShader: 'varying float l; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.)discard; vec3 c=mix(vec3(1.,.3,.12),vec3(1.,.85,.45),l); gl_FragColor=vec4(c*pow(1.-d,1.7)*l*1.7,1.); }' });
    const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); this.r = rng(5); this.pos = new THREE.Vector3(); this.dir = new THREE.Vector3(); this.cheer = 0; this.update(0, 0);
  }
  put(o, s, side, bob, pitch = 0) {
    const u = (((s / LENGTH) % 1) + 1) % 1; curve.getPointAt(u, P); curve.getTangentAt(u, T); X.crossVectors(Y, T).normalize(); const up = Y.clone().crossVectors(T, X).normalize(); B.makeBasis(X, up, T);
    o.position.copy(P).addScaledVector(X, side * S).addScaledVector(up, bob); o.quaternion.setFromRotationMatrix(B); o.rotateX(pitch); return P;
  }
  update(t, dt) {
    this.s += SPEED * dt; this.put(this.sleigh, this.s, 0, Math.sin(t * 1.6) * .35, Math.sin(t * 1.6 + 1) * .04); this.pos.copy(this.sleigh.position); this.dir.copy(T);
    const a = this.rein.geometry.attributes.position; this.team.forEach((d, i) => { const ph = t * 7.5 - i * .5; this.put(d, this.s + d.ahead * S, d.side, Math.sin(ph) * .32, Math.cos(ph) * .1); d.legs.forEach((l, j) => { l.rotation.x = (l.front ? -.5 : .5) + Math.sin(ph + (l.front ? 0 : 2.4) + (j % 2) * .5) * .85; }); const q = i < 2 ? this.sleigh : this.team[Math.max(0, i === 8 ? 6 : i - 2)]; a.setXYZ(i * 2, d.position.x, d.position.y + .5, d.position.z); a.setXYZ(i * 2 + 1, q.position.x, q.position.y + (i < 2 ? 2.4 : .5), q.position.z); }); a.needsUpdate = true;
    this.cheer = Math.max(0, this.cheer - dt); const wave = this.cheer > 0; this.man.arms[1].rotation.set(0, 0, wave ? 2.7 + Math.sin(t * 9) * .35 : 2.3 + Math.sin(t * 3) * .25); this.man.arms[0].rotation.set(wave ? 0 : -1.3, 0, wave ? -2.7 - Math.sin(t * 9) * .35 : -.1); this.man.scale.y = 1.12 + (wave ? Math.abs(Math.sin(t * 9)) * .07 : 0);
    const p = this.tg.attributes.position; for (let i = 0; i < this.N; i++) if (this.life[i] > 0) { this.life[i] = Math.max(0, this.life[i] - dt * .42); this.vel[i * 3 + 1] -= dt * 1.5; p.setXYZ(i, p.getX(i) + this.vel[i * 3] * dt, p.getY(i) + this.vel[i * 3 + 1] * dt, p.getZ(i) + this.vel[i * 3 + 2] * dt); }
    this.acc = (this.acc || 0) + dt * 240; while (this.acc > 1) { this.acc--; const i = this.i = (this.i + 1) % this.N, r = this.r; this.life[i] = 1; p.setXYZ(i, this.pos.x - this.dir.x * (4 + r() * 3) + (r() - .5) * 2.4, this.pos.y + .4 + r() * .8, this.pos.z - this.dir.z * (4 + r() * 3) + (r() - .5) * 2.4); this.vel.set([(r() - .5) * 2 - this.dir.x * 1.5, (r() - .5) * 1.4, (r() - .5) * 2 - this.dir.z * 1.5], i * 3); } p.needsUpdate = true; this.tg.attributes.life.needsUpdate = true;
  }
}
