// Draws the crowd: one instanced mesh per body part, posed from each visitor's state.
import * as THREE from 'three';
import { Kit, LIT } from './kit.js';
import { STAGE, STALLS, place } from './config.js';
const MAX = 260, M = new THREE.Matrix4(), R = new THREE.Matrix4(), O = new THREE.Matrix4(), HIDE = new THREE.Matrix4().makeScale(0, 0, 0), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
const SHIRT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#4a3c56', emissiveIntensity: .8 });

const shapes = {                                                       // white areas take the instance colour
  torso: () => new Kit().cyl(.2, .32, .72, '#ffffff', 0, 1.02, 0, 0, 0, 0, 10).sph(.21, '#ffffff', 0, 1.38, 0, 1, .7, .9).tor(.17, .07, '#fff6e6', 0, 1.46, 0, Math.PI / 2, 0, 0, 6.283, 10),
  head: () => new Kit().sph(.3, '#ffffff', 0, 0, 0, 1, 1, .96, 14).sph(.036, '#17121c', -.1, .03, .275, 1, 1.35, .5, 6).sph(.036, '#17121c', .1, .03, .275, 1, 1.35, .5, 6).sph(.05, '#ff9a8a', -.17, -.06, .235, 1, .7, .4, 6).sph(.05, '#ff9a8a', .17, -.06, .235, 1, .7, .4, 6).tor(.065, .014, '#8a2a2a', 0, -.06, .278, 0, 0, Math.PI, Math.PI, 8),
  hair: () => new Kit().add(new THREE.SphereGeometry(.325, 12, 7, 0, 6.283, 0, 1.75), '#ffffff', 0, .03, -.035, -.42),
  tail: () => new Kit().sph(.2, '#ffffff', 0, -.16, -.2, 1.15, 1.35, .7, 8),
  leg: () => new Kit().cyl(.115, .09, .62, '#ffffff', 0, -.31, 0, 0, 0, 0, 7).box(.17, .12, .28, '#3a2a30', 0, -.64, .05),
  arm: () => new Kit().cyl(.085, .07, .5, '#ffffff', 0, -.24, 0, 0, 0, 0, 7).sph(.085, '#f0c49c', 0, -.52, 0, 1, 1, 1, 7),
  santa: () => new Kit().cone(.27, .52, '#e8222f', 0, .38, -.03, -.16, 0, 0, 10).tor(.27, .075, '#ffffff', 0, .15, 0, Math.PI / 2, 0, 0, 6.283, 14).sph(.1, '#ffffff', 0, .65, -.1),
  antlers: () => { const k = new Kit().tor(.31, .03, '#e8222f', 0, .02, 0, 0, 0, 0, Math.PI, 12); for (const s of [-1, 1]) k.cyl(.025, .035, .36, '#a4673a', s * .2, .45, 0, 0, 0, -s * .3, 5).cyl(.02, .025, .2, '#a4673a', s * .32, .47, 0, 0, 0, -s * 1.1, 5); return k; },
  gift: () => new Kit().box(.34, .32, .3, '#ffffff', 0, -.14, 0).box(.36, .34, .07, '#ffd23f', 0, -.14, 0).box(.07, .34, .32, '#ffd23f', 0, -.14, 0),
  balloon: () => new Kit().sph(.34, '#ffffff', 0, 1.55, 0, 1, 1.18, 1, 12).cyl(.008, .008, 1.3, '#ffffff', 0, .6, 0, 0, 0, 0, 3),
  cup: () => new Kit().cyl(.09, .065, .22, '#ffffff', 0, .06, 0, 0, 0, 0, 8).sph(.095, '#fff6e6', 0, .2, 0, 1, .8, 1, 7),
  cane: () => { const k = new Kit(); for (let i = 0; i < 6; i++) k.cyl(.04, .04, .16, i % 2 ? '#ffffff' : '#ff2233', 0, -.1 + i * .16, 0, 0, 0, 0, 6); return k.tor(.12, .04, '#ff2233', .12, .8, 0, 0, 0, 0, Math.PI, 8); },
};
const CARRY = ['gift', 'balloon', 'cup', 'cane'];

export class PeopleView {
  constructor(scene, crowd) {
    this.crowd = crowd; this.m = {}; const add = (n, g, k = 1, mat = LIT) => { const o = new THREE.InstancedMesh(g, mat, MAX * k); o.frustumCulled = false; o.count = 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(o); this.m[n] = o; };
    for (const [n, f] of Object.entries(shapes)) add(n, f().geo(), n === 'leg' || n === 'arm' ? 2 : 1, SHIRT);
    add('shade', new THREE.CircleGeometry(.5, 14).rotateX(-Math.PI / 2), 1, new THREE.MeshBasicMaterial({ color: '#0a0618', transparent: true, opacity: .38, depthWrite: false }));
    this.balls = new THREE.InstancedMesh(new THREE.SphereGeometry(.13, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 48); this.balls.frustumCulled = false; scene.add(this.balls);
    // staff behind the counters, and the choir
    const r = i => (i * 37 % 100) / 100, SK = ['#f6d3b3', '#d9a066', '#b57a48', '#eebf95'];
    this.cast = [...STALLS.map((s, i) => { const [x, z] = place(s, .4 - r(i), -.1); return { x, z, y: .18, yaw: s.ry, s: 1, coat: '#e8303c', skin: SK[i % 4], hair: '#1c1620', legs: '#27335e', hat: 'santa', pose: 'vendor', ph: i, items: [] }; }),
      ...[-3.6, -2.6, -1, .6].map((x, i) => { const [a, b] = place(STAGE, x, i === 2 ? 1.4 : .9); return { x: a, z: b, y: 1.05, yaw: STAGE.ry, s: i === 3 ? .8 : 1.02, coat: ['#1f9d57', '#e8303c', '#ffd23f', '#1f9d57'][i], skin: SK[(i + 1) % 4], hair: '#2a1c18', legs: '#26203a', hat: i % 2 ? 'antlers' : 'santa', long: i % 2 === 0, pose: 'sing', ph: i * 1.3 }; }),
      (() => { const [x, z] = place(STAGE, 3, -.5); return { x, z, y: 1.05, yaw: STAGE.ry, s: 1, coat: '#8b3fc9', skin: SK[2], hair: '#1c1620', legs: '#26203a', hat: 'santa', pose: 'keys', ph: 0 }; })()];
  }
  part(n, x, y, z, rx, rz = 0, color, s = 1) { const o = this.m[n], i = this.n[n]++; if (i >= o.instanceMatrix.count) return; O.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, 0, rz)), S.set(s, s, s)); o.setMatrixAt(i, M.multiplyMatrices(R, O)); if (color) o.setColorAt(i, n === 'head' ? C.set(color).multiplyScalar(1.3) : C.set(color)); }
  draw(a, t) {
    const st = a.state, w = a.v || 0, sw = Math.sin(a.ph) * Math.min(.75, w * .45), b = t * 6 + a.id * 1.7; let y = a.y + Math.abs(Math.cos(a.ph)) * Math.min(.06, w * .04), lean = 0, tilt = 0, L = [sw, -sw], A = [-sw * .9, sw * .9], Z = [-.12, .12], hx = 0, hip = .74;
    const pose = a.pose === 'sit' || a.pose === 'skate' || !st ? a.pose : st;
    if (pose === 'sit') { L = [-1.45, -1.45]; A = [-.9 - .3 * Math.sin(b * .3), -.9]; if ((a.id + (t / 5 | 0)) % 5 === 0) { A[1] = -2.8; Z[1] = .3 * Math.sin(b); } y -= .62 * a.s; }
    else if (pose === 'skate') { const k = Math.sin(t * 2.4 + a.id); L = [k * .5, -k * .5]; A = [-.3 + k * .4, -.3 - k * .4]; Z = [-.7, .7]; lean = .16; tilt = k * .1; }
    else if (pose === 'cheer') { const k = Math.max(0, Math.sin(b * .9)); y += k * .2; A = [-2.7, -2.7]; Z = [-.25 - k * .2, .25 + k * .2]; }
    else if (pose === 'dance') { const k = Math.sin(b * .8); y += Math.abs(k) * .1; tilt = k * .14; A = [-1.6 + k, -1.6 - k]; Z = [-.5, .5]; L = [Math.max(0, k) * -.6, Math.max(0, -k) * -.6]; }
    else if (pose === 'photo') { if (a.id % 2) { A = [-1.75, -1.75]; Z = [.32, -.32]; hx = -.12; } else { A = [-2.6, -.2]; Z = [-.35 + .15 * Math.sin(b * .6), .2]; tilt = .06 * Math.sin(b * .3); } }
    else if (pose === 'buy') { A = [-.2, -1.25 + .25 * Math.sin(b * .4)]; hx = .1 + .08 * Math.sin(b * .35); }
    else if (pose === 'snowball') { const k = Math.min(1, (this.crowd.t - (a.throwAt ?? -9)) * 3); A = [-.4, k < 1 ? -3 + k * 2.4 : -.5]; lean = k < 1 ? .3 * k : .22; if (k >= 1) y += .05 * Math.abs(Math.sin(b * .5)); }
    else if (pose === 'vendor') { const k = Math.sin(t * 1.7 + a.ph * 2); A = [-1.1 + .3 * k, k > .3 ? -2.7 : -1.1]; Z = [0, k > .3 ? .3 * Math.sin(t * 9) : 0]; tilt = k * .05; }
    else if (pose === 'sing') { const k = Math.sin(t * 2.6 + a.ph * .4); tilt = k * .1; A = [-1.1, k > .6 ? -2.5 : -1.1]; Z = [.25, -.25]; hx = -.16 + .06 * Math.sin(t * 7 + a.ph); }
    else if (pose === 'keys') { A = [-1.35 + .1 * Math.sin(t * 9), -1.35 + .1 * Math.sin(t * 11 + 1)]; hx = .1 * Math.sin(t * 5); }
    else if (pose === 'wait') { A = [-.1, -.1]; tilt = .05 * Math.sin(b * .25); }
    if (a.carry && a.carry.kind !== 'gift' && a.carry.kind !== 'bag' && pose !== 'cheer' && pose !== 'dance') { A[0] = -1.15; Z[0] = -.05; }
    R.compose(P.set(a.x, y, a.z), Q.setFromEuler(E.set(lean, a.yaw, tilt)), S.setScalar(a.s * 1.12));
    this.part('torso', 0, 0, 0, 0, 0, a.coat); this.part('head', 0, 1.77, 0, hx, 0, a.skin); this.part('hair', 0, 1.77, 0, hx, 0, a.hair); if (a.long) this.part('tail', 0, 1.77, 0, hx, 0, a.hair);
    this.part('leg', -.12, hip, 0, L[0], 0, a.legs); this.part('leg', .12, hip, 0, L[1], 0, a.legs); this.part('arm', -.27, 1.36, 0, A[0], Z[0], a.coat); this.part('arm', .27, 1.36, 0, A[1], Z[1], a.coat); if (a.hat) this.part(a.hat, 0, 1.86, 0, hx);
    if (a.carry) { const k = CARRY.includes(a.carry.kind) ? a.carry.kind : 'gift', c = Math.cos(A[0]), s = Math.sin(A[0]); this.part(k, -.33, 1.36 - c * .54, -s * .54 + (k === 'gift' ? .06 : 0), 0, 0, k === 'cane' ? '#ffffff' : a.carry.color); }
    if (!a.y && this.shadeOn) { R.makeScale(a.s * 1.25, 1, a.s * 1.25).setPosition(a.x, .06, a.z); const o = this.m.shade; o.setMatrixAt(this.n.shade++, R); }
  }
  update(t, dt) {
    this.n = {}; this.shadeOn = true; for (const k in this.m) this.n[k] = 0; for (const a of this.crowd.people) this.draw(a, t); for (const a of this.cast) this.draw(a, t);
    for (const k in this.m) { const o = this.m[k]; o.count = Math.min(this.n[k], o.instanceMatrix.count); o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    const T = this.crowd.throws; let i = 0; for (const b of T) { b.t += dt / b.d; if (i < 48 && b.t < 1) this.balls.setMatrixAt(i++, M.makeTranslation(b.x + (b.tx - b.x) * b.t, b.y * (1 - b.t) + 1.1 * b.t + Math.sin(b.t * Math.PI) * 1.4, b.z + (b.tz - b.z) * b.t)); } this.crowd.throws = T.filter(b => b.t < 1); this.balls.count = i; this.balls.instanceMatrix.needsUpdate = true;
  }
}
