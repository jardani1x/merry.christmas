// Draws everyone: the crowd as instanced Blender body parts, the family as their own four models.
import * as THREE from 'three';
import { STAGE, STALLS, DRUM, place } from './config.js';
import { toy, many } from './models.js';
const MAX = 260, M = new THREE.Matrix4(), R = new THREE.Matrix4(), O = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
const PARTS = { torso: 1, head: 1, head2: 1, hair: 1, bob: 1, tail: 1, leg: 2, arm: 2, santa: 1, antlers: 1, gift: 1, balloon: 1, cup: 1, cane: 1, cone: 1 }, CARRY = ['gift', 'balloon', 'cup', 'cane', 'cone'], HAIRS = ['bob', 'tail', 'bob'];

const ball = new THREE.Sphere(new THREE.Vector3(), 2.2);

export class PeopleView {
  constructor(scene, crowd, G) {
    this.crowd = crowd; this.m = {}; const cloth = toy({ emissive: '#2a2136', emissiveIntensity: .35 }), dress = toy({ emissive: '#2a2136', emissiveIntensity: .25, side: THREE.DoubleSide });
    for (const [n, k] of Object.entries(PARTS)) { const o = this.m[n] = many(scene, G['p_' + n], MAX * k, cloth); o.count = 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
    const shade = this.m.shade = new THREE.InstancedMesh(new THREE.CircleGeometry(.5, 18).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ gl_FragColor=vec4(.03,.02,.09,.55*smoothstep(.5,.08,length(v))); }' }), MAX + 8); shade.frustumCulled = false; scene.add(shade);
    this.fam = {}; for (const f of ['dad', 'mum', 'girl', 'boy']) { const g = n => { const m = new THREE.Mesh(G[`${f}_${n}`], dress); m.matrixAutoUpdate = false; m.frustumCulled = false; scene.add(m); return m; }; this.fam[f] = { torso: [g('torso')], head: [g('head')], arm: [g('armR'), g('armL')], leg: [g('leg'), g('leg')] }; }
    this.balls = many(scene, new THREE.SphereGeometry(.13, 10, 8), 48, new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    const r = i => (i * 37 % 100) / 100, SK = ['#f6d3b3', '#d9a066', '#b57a48', '#eebf95'], who = (o, x, z, y, q) => { const [a, b] = place(o, x, z); return { x: a, z: b, y, yaw: o.ry, s: 1, skin: SK[0], hair: '#1c1620', legs: '#26203a', hat: 'santa', items: [], ph: 0, ...q }; };
    this.cast = [...STALLS.map((s, i) => s.cart ? who(s, -.2, -1.0, .05, { coat: '#e9eef6', skin: SK[1], hair: '#c9c5cc', legs: '#5a6478', hat: null, pose: 'vendor', ph: i }) : who(s, .4 - r(i), -.1, .2, { coat: '#e8303c', skin: SK[i % 4], legs: '#27335e', pose: 'vendor', ph: i, long: i % 2 === 0 })),
      ...[-3.6, -2.6, -1, .6].map((x, i) => who(STAGE, x, i === 2 ? 1.4 : .9, 1.08, { s: i === 3 ? .8 : 1.02, coat: ['#1f9d57', '#e8303c', '#ffd23f', '#1f9d57'][i], skin: SK[(i + 1) % 4], hat: i % 2 ? 'antlers' : 'santa', long: i % 2 === 0, pose: 'sing', ph: i * 1.3 })), who(STAGE, 3, -.5, 1.08, { coat: '#8b3fc9', skin: SK[2], pose: 'keys' }),
      who(DRUM, 0, -1.15, .02, { coat: '#ffd23f', legs: '#e01f2c', skin: SK[3], hat: null, pose: 'drum' }), who(DRUM, -1.5, -.5, .02, { coat: '#e01f2c', legs: '#ffd23f', skin: SK[1], pose: 'cymbal' }), who(DRUM, 1.5, -.5, .02, { coat: '#e01f2c', legs: '#ffd23f', skin: SK[0], long: true, pose: 'cymbal', ph: .1 })];
  }
  part(n, x, y, z, rx, rz = 0, color, s = 1) {
    O.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, 0, rz)), S.set(s, s, s)); M.multiplyMatrices(R, O);
    if (this.own) { const l = this.own[n]; if (l) { l[this.k[n] = (this.k[n] ?? -1) + 1].matrix.copy(M); return; } if (!CARRY.includes(n)) return; }
    const o = this.m[n], i = this.n[n]++; if (i >= o.instanceMatrix.count) return; o.setMatrixAt(i, M); if (color) o.setColorAt(i, C.set(color));
  }
  draw(a, t) {
    this.own = a.fam && this.fam[a.fam]; this.k = {};
    const st = a.state, w = a.v || 0, sw = Math.sin(a.ph) * Math.min(.75, w * .45), id = a.id || 0, b = t * 6 + id * 1.7; let y = a.y + Math.abs(Math.cos(a.ph)) * Math.min(.06, w * .04), lean = 0, tilt = 0, L = [sw, -sw], A = [-sw * .9, sw * .9], Z = [-.12, .12], hx = 0; const hip = .74;
    const pose = ['sit', 'skate', 'pose'].includes(a.pose) || !st ? a.pose : st;
    if (pose === 'sit') { L = [-1.45, -1.45]; A = [-.9 - .3 * Math.sin(b * .3), -.9]; if ((id + (t / 5 | 0)) % 5 === 0) { A[1] = -2.8; Z[1] = .3 * Math.sin(b); } y -= .62 * a.s; }
    else if (pose === 'pose') { L = [-1.45, -1.45]; y -= .62 * a.s; tilt = .05 * Math.sin(b * .16); hx = .03 * Math.sin(b * .2); const k = (t / 4 + id | 0) % 4; A = k === 0 ? [-.5, -2.7] : k === 1 ? [-1.9, -.5] : [-.45, -.45]; Z = k === 0 ? [-.1, .25 + .2 * Math.sin(b)] : k === 1 ? [-.45, .1] : [-.1, .1]; }
    else if (pose === 'skate') { const k = Math.sin(t * 2.4 + id); L = [k * .5, -k * .5]; A = [-.3 + k * .4, -.3 - k * .4]; Z = [-.7, .7]; lean = .16; tilt = k * .1; }
    else if (pose === 'cheer') { const k = Math.max(0, Math.sin(b * .9)); y += k * .2; A = [-2.7, -2.7]; Z = [-.25 - k * .2, .25 + k * .2]; }
    else if (pose === 'dance') { const k = Math.sin(b * .8); y += Math.abs(k) * .1; tilt = k * .14; A = [-1.6 + k, -1.6 - k]; Z = [-.5, .5]; L = [Math.max(0, k) * -.6, Math.max(0, -k) * -.6]; }
    else if (pose === 'photo') { if (id % 2) { A = [-1.75, -1.75]; Z = [.32, -.32]; hx = -.12; } else { A = [-2.6, -.2]; Z = [-.35 + .15 * Math.sin(b * .6), .2]; tilt = .06 * Math.sin(b * .3); } }
    else if (pose === 'buy') { A = [-.2, -1.25 + .25 * Math.sin(b * .4)]; hx = .1 + .08 * Math.sin(b * .35); }
    else if (pose === 'snowball') { const k = Math.min(1, (this.crowd.t - (a.throwAt ?? -9)) * 3); A = [-.4, k < 1 ? -3 + k * 2.4 : -.5]; lean = k < 1 ? .3 * k : .22; if (k >= 1) y += .05 * Math.abs(Math.sin(b * .5)); }
    else if (pose === 'vendor') { const k = Math.sin(t * 1.7 + a.ph * 2); A = [-1.1 + .3 * k, k > .3 ? -2.7 : -1.1]; Z = [0, k > .3 ? .3 * Math.sin(t * 9) : 0]; tilt = k * .05; }
    else if (pose === 'sing') { const k = Math.sin(t * 2.6 + a.ph * .4); tilt = k * .1; A = [-1.1, k > .6 ? -2.5 : -1.1]; Z = [.25, -.25]; hx = -.16 + .06 * Math.sin(t * 7 + a.ph); }
    else if (pose === 'keys') { A = [-1.35 + .1 * Math.sin(t * 9), -1.35 + .1 * Math.sin(t * 11 + 1)]; hx = .1 * Math.sin(t * 5); }
    else if (pose === 'drum') { A = [-1.5 - .7 * Math.max(0, Math.sin(t * 12.6)), -1.5 - .7 * Math.max(0, -Math.sin(t * 12.6))]; Z = [.2, -.2]; y += .04 * Math.abs(Math.sin(t * 6.3)); lean = .1; }
    else if (pose === 'cymbal') { const k = .5 + .5 * Math.sin(t * 6.3 + a.ph * 20); A = [-1.45, -1.45]; Z = [.1 + .3 * k, -.1 - .3 * k]; tilt = .06 * Math.sin(t * 3.1 + a.ph); }
    else if (pose === 'wait' || pose === 'gather') { A = [-.1, -.1]; tilt = .05 * Math.sin(b * .25); if (a.fam === 'boy') y += .16 * Math.max(0, Math.sin(b * .7)); }
    if (a.carry && !['gift', 'bag'].includes(a.carry.kind) && pose !== 'cheer' && pose !== 'dance') { A[0] = -1.15; Z[0] = -.05; }
    const k = a.s * 1.12; R.compose(P.set(a.x, y, a.z), Q.setFromEuler(E.set(lean, a.yaw, tilt)), S.setScalar(k));
    this.part('torso', 0, 0, 0, 0, 0, a.coat); const head = this.own || id % 3 ? 'head' : 'head2', hair = a.long ? HAIRS[id % 3] : 'hair', hs = a.kid && !this.own ? 1.12 : 1; this.part(head, 0, 1.77, 0, hx, 0, a.skin, hs); if (!this.own) this.part(hair, 0, 1.77, 0, hx, 0, a.hair, hs);
    this.part('leg', -.12, hip, 0, L[0], 0, a.legs); this.part('leg', .12, hip, 0, L[1], 0, a.legs); this.part('arm', -.27, 1.36, 0, A[0], Z[0], a.coat); this.part('arm', .27, 1.36, 0, A[1], Z[1], a.coat); if (a.hat) this.part(a.hat, 0, 1.86, 0, hx, 0, null, hs);
    if (a.carry) { const q = CARRY.includes(a.carry.kind) ? a.carry.kind : 'gift', c = Math.cos(A[0]), s = Math.sin(A[0]); this.part(q, -.33, 1.36 - c * .54, -s * .54 + (q === 'gift' ? .06 : 0), 0, 0, q === 'cane' || q === 'cone' ? '#ffffff' : a.carry.color); }
    if (!a.y && this.n.shade < MAX + 8) { R.makeScale(a.s * 1.7, 1, a.s * 1.7).setPosition(a.x, .06, a.z); this.m.shade.setMatrixAt(this.n.shade++, R); }
  }
  /** view: only people the camera can see are posed and drawn */
  update(t, dt, view) {
    const seen = a => { ball.center.set(a.x, a.y + 1, a.z); return !view || view.intersectsSphere(ball); };
    this.n = { shade: 0 }; for (const k in this.m) this.n[k] = 0; for (const a of this.crowd.people) if (seen(a)) this.draw(a, t); for (const a of this.crowd.family) this.draw(a, t); for (const a of this.cast) if (seen(a)) this.draw(a, t); this.own = null;
    for (const k in this.m) { const o = this.m[k]; o.count = Math.min(this.n[k], o.instanceMatrix.count); o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    const T = this.crowd.throws; let i = 0; for (const b of T) { b.t += dt / b.d; if (i < 48 && b.t < 1) this.balls.setMatrixAt(i++, M.makeTranslation(b.x + (b.tx - b.x) * b.t, b.y * (1 - b.t) + 1.1 * b.t + Math.sin(b.t * Math.PI) * 1.4, b.z + (b.tz - b.z) * b.t)); } this.crowd.throws = T.filter(b => b.t < 1); this.balls.count = i; this.balls.instanceMatrix.needsUpdate = true;
  }
}
