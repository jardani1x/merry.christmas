// Weather and surprises: snowfall, fireworks, presents on parachutes, little purchase sparkles.
import * as THREE from 'three';
import { rng, bulbScale } from './kit.js';
import { TOY2, mesh, toy } from './models.js';
import { MERLION as ML } from './config.js';
import { walkable } from './nav.js';
const r = rng(99);
export class Snow {
  constructor(scene, n) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([r() * 80, r() * 44, r() * 80], i * 3); s[i] = r(); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
    this.u = { t: { value: 0 }, c: { value: new THREE.Vector3() }, amt: { value: .5 }, k: bulbScale };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `attribute float s; uniform float t,amt,k; uniform vec3 c; varying float a; void main(){ vec3 b=vec3(80.,44.,80.), p=position; p.y-=t*(1.6+s*1.6); p.x+=sin(t*.6+s*40.)*1.5+t*.5; p.z+=cos(t*.5+s*70.)*1.5; vec3 o=c-b*vec3(.5,.5,.5); p=mod(p-o,b)+o; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; a=step(s,amt)*step(.05,p.y)*smoothstep(42.,30.,distance(p,c))*smoothstep(.8,3.,-m.z); gl_PointSize=clamp((.11+s*.1)*k/max(.1,-m.z),1.4,14.); }`, fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; if(a<.01||d>1.)discard; gl_FragColor=vec4(.93,.96,1.,a*(1.-d*d)*.85); }' });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; scene.add(o);
  }
  update(t, cam, focus) { this.u.t.value = t; const c = this.u.c.value.copy(focus).sub(cam); const d = Math.min(26, c.length()); c.setLength(d).add(cam); if (c.y < 14) c.y = 14; }
}
export class Bursts {                                                     // one particle pool for fireworks and sparkles
  constructor(scene, n = 2400) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-999); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 3); this.l = new Float32Array(n); this.d = new Float32Array(n); this.g = new Float32Array(n); this.z = new Float32Array(n);
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 3)); g.setAttribute('l', new THREE.BufferAttribute(this.l, 1)); g.setAttribute('z', new THREE.BufferAttribute(this.z, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: bulbScale }, vertexShader: 'attribute vec3 col; attribute float l,z; uniform float k; varying vec3 c; void main(){ c=col*smoothstep(0.,.5,l)*(1.+l)*mix(.08,1.,smoothstep(1.,.8,l)); vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=step(.001,l)*clamp(z*k/max(.1,-m.z),2.,40.); }', fragmentShader: 'varying vec3 c; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.)discard; gl_FragColor=vec4(c*pow(1.-d,1.5)*1.5,1.); }' }); const o = new THREE.Points(g, m); o.frustumCulled = false; scene.add(o); this.queue = [];
  }
  one(x, y, z, vx, vy, vz, c, life, grav, size) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([c.r, c.g, c.b], i * 3); this.l[i] = 1; this.d[i] = 1 / life; this.g[i] = grav; this.z[i] = size; }
  firework(x, y, z) { const h = r(), c = new THREE.Color(), n = 190, kind = r(); for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.acos(2 * r() - 1), s = kind < .4 ? 17 : 9 + r() * 10; c.setHSL((h + (i % 3 === 0 ? .12 : 0)) % 1, 1, .6); this.one(x, y, z, Math.sin(q) * Math.cos(a) * s, Math.cos(q) * s, Math.sin(q) * Math.sin(a) * s, c, 1.8 + r() * .9, 5, 1.9); } }
  show(t, count = 9) { for (let i = 0; i < count; i++) this.queue.push([t + i * .55 + r() * .3, -90 + r() * 190, 72 + r() * 34, -70 - r() * 60]); }
  sparkle(x, y, z, n = 16) { const c = new THREE.Color(); for (let i = 0; i < n; i++) { c.setHSL(r(), 1, .65); this.one(x, y, z, (r() - .5) * 2.4, 1.5 + r() * 2.4, (r() - .5) * 2.4, c, .9 + r() * .5, 3.5, .34); } }
  update(t, dt, onBoom) { this.queue = this.queue.filter(q => { if (q[0] > t) return true; this.firework(q[1], q[2], q[3]); onBoom(q); return false; }); const p = this.p, v = this.v, drag = Math.exp(-dt * 1.5); for (let i = 0; i < this.n; i++) if (this.l[i] > 0) { const j = i * 3; this.l[i] = Math.max(0, this.l[i] - dt * this.d[i]); v[j] *= drag; v[j + 1] = v[j + 1] * drag - this.g[i] * dt; v[j + 2] *= drag; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt; } for (const k in this.geo.attributes) this.geo.attributes[k].needsUpdate = true; }
}
export class Gifts {                                                      // dropped by Santa, drifting down to the paths
  constructor(scene, G) { this.pool = ['#ff4b4b', '#2577d8', '#1f9d57', '#ffb52e', '#ff5fa2', '#8b3fc9'].map((c, i) => { const g = new THREE.Group(), cm = mesh(G.r_chute, TOY2); g.add(mesh(G.r_gift, toy({ color: c })), cm); g.visible = false; scene.add(g); return { g, cm, on: false, t: 0, i }; }); }
  drop(from) { const f = this.pool.find(q => !q.on); if (!f) return; for (let i = 0; i < 40; i++) { const x = from.x * .5 + (r() - .5) * 50, z = from.z * .5 + (r() - .5) * 50; if (walkable(x, z)) { f.to = [x, z]; f.from = from.clone(); f.on = true; f.t = 0; f.g.visible = true; f.cm.visible = true; return; } } }
  update(t, dt, land) { for (const f of this.pool) if (f.on) { f.t += dt; const u = Math.min(1, f.t / 11), e = 1 - (1 - u) ** 2; f.g.position.set(f.from.x + (f.to[0] - f.from.x) * e, f.from.y * (1 - u), f.from.z + (f.to[1] - f.from.z) * e); f.g.rotation.set(Math.sin(t * 1.4 + f.i) * .16 * (1 - u), t * .5, 0); if (u === 1 && f.cm.visible) { f.cm.visible = false; land(f.to); } f.g.scale.setScalar(f.t > 17 ? Math.max(.001, 1 - (f.t - 17) * 2) : 1); if (f.t > 17.5) { f.on = false; f.g.visible = false; } } }
}
/** The Merlion blows snow over the lake: an arc of flakes, worked out entirely in the shader. */
export class SnowJet {
  constructor(scene, n = 900) {
    const p = new Float32Array(n * 3), g = new THREE.BufferGeometry(); for (let i = 0; i < n * 3; i++) p[i] = r(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.u = { t: { value: 0 }, k: bulbScale };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: 'uniform float t,k; varying float a; void main(){ float u=fract(position.x+t*.42), s=u*2.1; vec3 d=vec3(position.y-.5,position.z-.5,fract(position.y*7.+position.z)-.5); vec3 p=vec3(0.,1.6*s-2.45*s*s,7.2*s)+d*(.25+u*2.1); p.x+=sin(t*1.3+position.y*9.)*.3*u; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; a=smoothstep(0.,.05,u)*smoothstep(1.,.55,u); gl_PointSize=clamp((.16+.34*u*position.z)*k/max(.1,-m.z),1.5,26.); }', fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.)discard; gl_FragColor=vec4(.92,.97,1.,a*(1.-d*d)*.6); }' });
    const o = new THREE.Points(g, m); o.position.set(ML.x, 5.25, ML.z + 1.95); o.frustumCulled = false; o.renderOrder = 4; scene.add(o);
  }
  update(t) { this.u.t.value = t; }
}
