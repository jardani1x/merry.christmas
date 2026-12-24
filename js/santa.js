// Santa, nine reindeer and a sleigh, outlined in fairy lights like the real Flying Santa, with a sparkler trail.
import * as THREE from 'three';
import { Kit, Bulbs, rng, LIT, bulbScale } from './kit.js';
import { curve, LENGTH, SPEED } from './flight.js';
const P = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), S = 1.9;

function sleigh() {
  const g = new THREE.Group(), k = new Kit(), b = new Bulbs(71), sh = new THREE.Shape(); sh.moveTo(-1.7, .5); sh.lineTo(1.2, .5); sh.quadraticCurveTo(2.1, .6, 2.1, 1.5); sh.quadraticCurveTo(2.1, 2, 1.6, 1.9); sh.quadraticCurveTo(1.6, 1.25, .8, 1.25); sh.lineTo(-.5, 1.25); sh.quadraticCurveTo(-1, 1.3, -1.2, 2.3); sh.quadraticCurveTo(-1.7, 2.7, -2.1, 2.2); sh.quadraticCurveTo(-2.3, 1, -1.7, .5);
  for (const s of [-1, 1]) k.add(new THREE.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: false }).rotateY(-Math.PI / 2), '#c4182f', s * .78 + .05, 0, 0);
  k.box(1.6, .14, 3.2, '#8a1022', 0, .56, -.1).box(1.6, 1.5, .14, '#c4182f', 0, 1.6, -1.6, .18).box(1.6, 1, .14, '#c4182f', 0, 1.2, 1.7, -.2).box(1.45, .5, .7, '#ffd23f', 0, .95, -.65);
  for (const s of [-1, 1]) k.tube([[s * .8, .1, -2.1], [s * .8, 0, 0], [s * .8, .05, 1.9], [s * .8, .55, 2.6], [s * .8, 1, 2.35]], .07, '#ffd23f', 18).cyl(.05, .05, .55, '#ffd23f', s * .8, .3, -1.1).cyl(.05, .05, .55, '#ffd23f', s * .8, .3, 1);
  const pr = rng(3); k.sph(.85, '#8a5a2a', 0, 1.85, -1.35, 1, 1.05, .75).tor(.35, .09, '#ffd23f', 0, 2.68, -1.35, Math.PI / 2, 0, 0, 6.283, 12); for (const [x, y, z, c] of [[-.4, 2.85, -1.2, '#2577d8'], [.35, 2.9, -1.4, '#1f9d57'], [0, 3.1, -1.35, '#ff5fa2'], [.5, 2.55, -.95, '#ffd23f']]) k.box(.5, .45, .45, c, x, y, z, 0, pr(), 0).box(.52, .47, .1, '#fff', x, y, z, 0, 0, 0);
  for (const s of [-1, 1]) { const q = sh.getSpacedPoints(46); q.forEach((p, i) => b.add(s * .86, p.y, p.x, i % 2 ? '#b06aff' : '#5c8aff', .2)); for (let i = 0; i < 22; i++) b.add(s * .86, i > 17 ? .2 + (i - 17) * .2 : .02, -2.1 + i * .215, '#e8f0ff', .22); }
  g.add(k.mesh(LIT), b.build()); return g;
}
function santa() {
  const g = new THREE.Group(), k = new Kit().sph(.62, '#e8222f', 0, .55, 0, 1, 1, .9, 14).tor(.58, .07, '#26203a', 0, .45, 0, Math.PI / 2, 0, 0, 6.283, 18).box(.2, .16, .08, '#ffd23f', 0, .45, .58).tor(.3, .1, '#fff', 0, 1.08, 0, Math.PI / 2, 0, 0, 6.283, 14);
  k.sph(.36, '#f6cda8', 0, 1.4, 0, 1, 1, 1, 14).sph(.34, '#ffffff', 0, 1.2, .14, 1.05, 1, .8, 12).sph(.2, '#ffffff', 0, .95, .25, 1, 1.2, .6, 10).sph(.09, '#ff8a7a', 0, 1.42, .36, 1, .9, 1, 8); for (const s of [-1, 1]) k.sph(.04, '#17121c', s * .13, 1.5, .33, 1, 1.3, .5, 6).sph(.12, '#ffffff', s * .1, 1.33, .34, 1.2, .5, .6, 8).sph(.07, '#ffb09a', s * .22, 1.38, .28, 1, .8, .5, 6).box(.13, .04, .04, '#fff', s * .13, 1.6, .33, 0, 0, s * .2).cyl(.17, .17, .8, '#e8222f', s * .28, .15, .5, Math.PI / 2, 0, 0, 8).box(.24, .3, .4, '#26203a', s * .28, .1, 1);
  k.tor(.34, .09, '#fff', 0, 1.62, -.02, Math.PI / 2, 0, 0, 6.283, 16).cone(.34, .7, '#e8222f', 0, 1.96, -.08, -.25, 0, 0, 12).sph(.12, '#fff', 0, 2.3, -.18); g.add(k.mesh(LIT)); const arms = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.add(new Kit().cyl(.16, .14, .66, '#e8222f', 0, -.32, 0, 0, 0, 0, 8).cyl(.17, .17, .13, '#fff', 0, -.66, 0, 0, 0, 0, 10).sph(.14, '#1f9d57', 0, -.8, 0).mesh(LIT)); a.position.set(s * .55, .95, 0); g.add(a); arms.push(a); } g.arms = arms; return g;
}
function deer(lead) {
  const g = new THREE.Group(), c = '#9a6236', k = new Kit().sph(.42, c, 0, 0, 0, .78, .85, 1.65, 12).cyl(.16, .25, .85, c, 0, .48, .72, .6, 0, 0, 8).sph(.23, c, 0, .92, 1.02, .85, .9, 1.35, 10).sph(.12, '#d9b08a', 0, .86, 1.27, 1, .9, 1, 8).sph(lead ? .13 : .07, lead ? '#ff2a2a' : '#26203a', 0, .92, 1.36, 1, 1, 1, 8).sph(.12, '#fff6e6', 0, .15, -.72).tor(.26, .06, '#e8222f', 0, .35, .6, .9, 0, 0, 6.283, 12).box(.74, .1, .3, '#e8222f', 0, .3, -.05), b = new Bulbs(73);
  for (const s of [-1, 1]) { k.sph(.035, '#17121c', s * .17, 1, 1.12, 1, 1, 1, 6).cone(.06, .22, c, s * .24, 1.05, .9, 0, 0, -s * 1.1, 6); k.tube([[s * .1, 1.08, .92], [s * .28, 1.4, .82], [s * .3, 1.75, .95]], .032, '#e8c48a', 6, 4).cyl(.02, .028, .3, '#e8c48a', s * .38, 1.5, .85, 0, 0, -s * .9, 4).cyl(.02, .025, .28, '#e8c48a', s * .24, 1.6, 1.02, .8, 0, 0, 4); for (let i = 0; i < 6; i++) b.add(s * (.1 + i * .045), 1.1 + i * .13, .9, '#ffc23f', .15); b.add(s * .5, 1.6, .85, '#ffc23f', .15); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.add(s * .34, Math.sin(a) * .28, Math.cos(a) * .6, '#ffb02a', .14); } }
  if (lead) b.add(0, .92, 1.42, '#ff2020', .9, .5); g.add(k.mesh(LIT), b.build()); g.legs = [];
  for (const z of [.42, -.45]) for (const s of [-1, 1]) { const l = new THREE.Group(); l.add(new THREE.Mesh(LEG, LIT)); l.position.set(s * .2, -.2, z); l.front = z > 0; g.add(l); g.legs.push(l); } return g;
}
const LEG = new Kit().cyl(.085, .05, .75, '#9a6236', 0, -.36, 0, 0, 0, 0, 6).box(.12, .1, .16, '#26203a', 0, -.76, .02).geo();

export class Santa {
  constructor(scene) {
    this.s = 0; this.group = new THREE.Group(); this.sleigh = sleigh(); this.man = santa(); this.man.position.set(0, 1.05, -.15); this.man.scale.setScalar(1.12); this.sleigh.add(this.man); this.team = [];
    for (let i = 0; i < 9; i++) { const d = deer(i === 8); d.side = i === 8 ? 0 : i % 2 ? .75 : -.75; d.ahead = i === 8 ? 17.2 : 5.2 + (i >> 1) * 3; this.team.push(d); this.group.add(d); } for (const o of [this.sleigh, ...this.team]) { o.scale.setScalar(S); o.matrixAutoUpdate = true; } this.group.add(this.sleigh); scene.add(this.group);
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
