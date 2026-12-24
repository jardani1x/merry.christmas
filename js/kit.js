// Small modelling kit: add coloured primitives, get one merged mesh back (few draw calls).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { rng, pick } from './rand.js';
export { rng, pick };

export const LIT = new THREE.MeshLambertMaterial({ vertexColors: true });
export const LIT2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });

const e = new THREE.Euler(), q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color();
export class Kit {
  constructor() { this.parts = []; this.base = new THREE.Matrix4(); }
  /** Everything added next sits in this local frame. */
  at(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.base.compose(P.set(x, y, z), q.setFromEuler(e.set(0, ry, 0)), S.set(s, s, s)); return this; }
  add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const own = g.getAttribute('color'); g = g.index ? g.toNonIndexed() : g.clone(); g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(P.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), S.set(sx, sy, sz)).premultiply(this.base));
    if (!own) { const n = g.attributes.position.count, a = new Float32Array(n * 3); C.set(color); for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    this.parts.push(g); return this;
  }
  box(w, h, d, c, ...t) { return this.add(new THREE.BoxGeometry(w, h, d), c, ...t); }
  cyl(r1, r2, h, c, x, y, z, rx, ry, rz, seg = 10) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), c, x, y, z, rx, ry, rz); }
  cone(r, h, c, x, y, z, rx, ry, rz, seg = 10) { return this.add(new THREE.ConeGeometry(r, h, seg), c, x, y, z, rx, ry, rz); }
  sph(r, c, x, y, z, sx = 1, sy = 1, sz = 1, seg = 10) { return this.add(new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)), c, x, y, z, 0, 0, 0, sx, sy, sz); }
  tor(r, t, c, x, y, z, rx, ry, rz, arc = Math.PI * 2, seg = 24) { return this.add(new THREE.TorusGeometry(r, t, 6, seg, arc), c, x, y, z, rx, ry, rz); }
  tube(pts, r, c, seg = 20, sides = 5) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, sides), c); }
  geo() { return mergeGeometries(this.parts); }
  mesh(mat = LIT) { return new THREE.Mesh(this.geo(), mat); }
}

// ---------- fairy lights: every bulb in the village is one point in this shader ----------
export const bulbTime = { value: 0 }, bulbScale = { value: 600 }, bulbShow = { value: 0 };
const bulbMat = new THREE.ShaderMaterial({
  uniforms: { t: bulbTime, k: bulbScale, show: bulbShow }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec3 col; attribute vec3 a; uniform float t,k,show; varying vec3 c;
    void main(){ vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m;
      float raw=a.x*k/max(.1,-m.z), s=clamp(raw,1.6,k*.045);
      float w=mix(1., .5+.5*sin(t*(2.2+a.y*2.6)+a.y*40.), a.z);
      float chase=.35+.65*step(.0,sin(a.y*25.-t*9.));
      c=col*mix(w, w*chase*1.5, show)*min(1.,raw*raw/(s*s)*1.1+.07)*smoothstep(.6,5.,-m.z)*.62;
      gl_PointSize=s; }`,
  fragmentShader: `varying vec3 c; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.)discard;
      float g=pow(1.-d,2.2)*.75+smoothstep(.42,.22,d)*1.1; gl_FragColor=vec4(c*g,1.); }`,
});
/** Collects bulbs, then build() returns one Points object. */
export class Bulbs {
  constructor(seed = 1) { this.p = []; this.c = []; this.a = []; this.r = rng(seed); }
  add(x, y, z, color, size = .28, twinkle = .45) { C.set(color); this.p.push(x, y, z); this.c.push(C.r, C.g, C.b); this.a.push(size * 2.6, this.r(), twinkle); return this; }
  line(a, b, step, colors, size, tw, sag = 0) {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
    for (let i = 0; i <= n; i++) { const u = i / n; this.add(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u, colors[i % colors.length], size, tw); }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(this.a, 3));
    const o = new THREE.Points(g, bulbMat); o.count = this.p.length / 3; return o;
  }
}

/** Canvas text as a texture, for shop signs and the stage. */
export function sign(text, w, h, bg, fg, { font = '700 92px "Sansita Swashed", Georgia, serif', W = 512 } = {}) {
  const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * h / w); const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = fg; g.lineWidth = 6; g.globalAlpha = .8; g.strokeRect(9, 9, c.width - 18, c.height - 18); g.globalAlpha = 1;
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  const k = Math.min(1, (c.width - 50) / g.measureText(text).width, (c.height - 24) / 92); g.translate(c.width / 2, c.height / 2 + 4); g.scale(k, k); g.fillText(text, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}
