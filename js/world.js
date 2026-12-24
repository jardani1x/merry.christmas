// The setting: sky, ground, bay, conservatories, Marina Bay Sands, planting and the 18 Supertrees.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit, Bulbs, rng, pick, LIT, LIT2, GLOW } from './kit.js';
import * as cfg from './config.js';
const { BOUNDS: B, TREES, planter } = cfg;

// ---------------------------------------------------------------- sky
export function makeSky(scene) {
  const u = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, night: { value: 0 }, t: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top,mid,low; uniform float night,t;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec3 c=mix(low,mid,smoothstep(0.,.16,y)); c=mix(c,top,smoothstep(.1,.7,y));
        vec3 g=floor(n*170.); float s=h(g); vec3 f=fract(n*170.)-.5; float st=step(.9965,s)*smoothstep(.34,.05,length(f))*(.6+.4*sin(t*2.+s*900.));
        c+=st*smoothstep(.06,.3,y)*(.35+.9*night);
        gl_FragColor=vec4(c,1.); #include <colorspace_fragment>
      }`.replace('gl_FragColor=vec4(c,1.); #', 'gl_FragColor=vec4(c,1.);\n#'),
  }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(17, 40), new THREE.MeshBasicMaterial({ color: '#fff3d2', fog: false })); moon.position.set(-300, 330, -600); moon.lookAt(0, 0, 0); scene.add(moon);
  return u;
}

// ---------------------------------------------------------------- ground
function paintGround(maxTex) {
  const w = B.x1 - B.x0, h = B.z1 - B.z0, c = document.createElement('canvas'); c.width = maxTex; c.height = Math.round(maxTex * h / w);
  const g = c.getContext('2d'), k = c.width / w, r = rng(4); g.scale(k, k); g.translate(-B.x0, -B.z0);
  const disc = (x, z, R, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, z, R, 0, 7); g.fill(); };
  g.fillStyle = '#1c4a30'; g.fillRect(B.x0, B.z0, w, h);
  for (let i = 0; i < 2600; i++) { g.globalAlpha = .3; disc(B.x0 + r() * w, B.z0 + r() * h, .6 + r() * 2.6, pick(r, ['#235c39', '#17412b', '#2c6b3d', '#1a4d3a'])); } g.globalAlpha = 1;
  const strokePaths = (lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; for (const p of cfg.PATHS) { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.stroke(); } };
  const A = cfg.AVENUE, stone = '#7b6f95', edge = '#cfc3e0';
  // pale kerb first, paving on top
  strokePaths(7, edge); for (const [x, z, R] of cfg.PLAZA) disc(x, z, R + .5, edge); g.fillStyle = edge; g.fillRect(A.x0 - 3.5, A.z0, A.x1 - A.x0 + 7, A.z1 - A.z0);
  strokePaths(6, stone); for (const [x, z, R] of cfg.PLAZA) disc(x, z, R, stone); g.fillStyle = stone; g.fillRect(A.x0 - 3, A.z0, A.x1 - A.x0 + 6, A.z1 - A.z0);
  // the grove's concentric paving rings, as seen from the air
  g.lineWidth = .32;
  for (const t of TREES.slice(0, 12)) for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? '#c9bfe0' : '#6d6388'; g.globalAlpha = .75; g.beginPath(); g.arc(t.x, t.z, planter(t.h) + 1 + i * (t.h > 45 ? 3.4 : .75), 0, 7); g.stroke(); } g.globalAlpha = 1;
  // red carpet with candy edging up the market avenue
  g.fillStyle = '#c4202f'; g.fillRect(2.4, 33, 5.2, 68); g.fillStyle = '#fff';
  for (let z = 33; z < 101; z += 1.6) { g.fillRect(2, z, .4, .8); g.fillRect(7.6, z, .4, .8); }
  disc(...cfg.LAWN, '#2f8f47'); for (let i = 0; i < 7; i++) { g.strokeStyle = '#3aa454'; g.lineWidth = 1.5; g.beginPath(); g.arc(cfg.LAWN[0], cfg.LAWN[1], 2 + i * 3, 0, 7); g.stroke(); }
  // snow: play yard, tree skirt and soft drifts along the edges
  const snow = (x, z, R, a) => { const q = g.createRadialGradient(x, z, R * .35, x, z, R); q.addColorStop(0, `rgba(240,247,255,${a})`); q.addColorStop(1, 'rgba(240,247,255,0)'); disc(x, z, R, q); };
  const drift = (x, z, a) => { g.globalAlpha = a; for (let i = 0; i < 7; i++) disc(x + (r() - .5) * 4.4, z + (r() - .5) * 2.6, .5 + r() * 1.3, '#dfe9fb'); g.globalAlpha = 1; };
  disc(cfg.SNOW.x, cfg.SNOW.z, cfg.SNOW.r + 1.5, '#dfeaf8'); snow(cfg.XMAS_TREE.x, cfg.XMAS_TREE.z, 9, .95); snow(cfg.HOUSE.x, cfg.HOUSE.z, 9, .9); snow(cfg.GLOBE.x, cfg.GLOBE.z, 9, .9);
  for (let i = 0; i < 260; i++) { const x = B.x0 + r() * w, z = B.z0 + r() * h, s = cfg.surface(x, z); if (s === 'green') drift(x, z, .8); }
  // pools of coloured light under stalls, trees and rides
  g.globalCompositeOperation = 'lighter';
  const pool = (x, z, R, col, a = .5) => { const q = g.createRadialGradient(x, z, 0, x, z, R); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; disc(x, z, R, q); };
  for (const s of cfg.STALLS) { const [x, z] = cfg.place(s, 0, 2.6); pool(x, z, 6, '#ff9a3c', .3); }
  for (const t of TREES.slice(0, 12)) pool(t.x, t.z, planter(t.h) + 9, pick(r, ['#5a3cff', '#c02bd0', '#2b5bff']), .5);
  pool(5, 80, 20, '#ffcf70', .28); pool(5, 92, 17, '#ff8a5c', .22); pool(-27, 16, 16, '#ff5fa2', .55); pool(28, 22, 17, '#3ab8ff', .5); pool(5, 27, 15, '#ffb03c', .5); pool(24, -8, 13, '#ff3ca0', .5); pool(64, -40, 18, '#ffae3c', .35); pool(-79, 14, 9, '#ff2a1a', .6);
  // crowns and stalls sit in soft shade so nothing floats
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function paintBackdrop() {
  const S = 1024, W = 1700, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(9); g.scale(S / W, S / W); g.translate(W / 2, W / 2);
  g.fillStyle = '#1c4a30'; g.fillRect(-W / 2, -W / 2, W, W);
  for (let i = 0; i < 5000; i++) { g.globalAlpha = .4; g.fillStyle = pick(r, ['#235c39', '#17412b', '#2c6b3d', '#1a4d3a']); g.beginPath(); g.arc((r() - .5) * W, (r() - .5) * W, 3 + r() * 14, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#12356e'; g.beginPath(); g.moveTo(-850, -850); g.lineTo(-330, -850); g.bezierCurveTo(-240, -420, -280, -200, -262, 0); g.bezierCurveTo(-250, 200, -330, 320, -300, 850); g.lineTo(-850, 850); g.fill();
  g.fillRect(-850, -850, 1700, 330);                                   // Singapore Strait
  g.fillStyle = '#17324a'; g.beginPath(); g.moveTo(-850, -470); g.bezierCurveTo(-700, -480, -520, -500, -440, -440); g.bezierCurveTo(-480, -200, -520, 0, -480, 300); g.lineTo(-850, 400); g.fill();  // Bay East
  g.fillStyle = '#1f6f78'; g.beginPath(); g.ellipse(-20, 178, 175, 42, -.08, 0, 7); g.fill();       // Dragonfly Lake
  g.strokeStyle = '#d88a3c'; g.lineWidth = 5; g.globalAlpha = .7; for (const x of [235, 262]) { g.beginPath(); g.moveTo(x - 130, -500); g.bezierCurveTo(x - 60, -300, x + 10, -120, x + 20, 850); g.stroke(); } g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------- Supertrees
function trunkGeo() {
  const r = rng(21), k = new Kit(), prof = y => .052 + .03 * Math.pow(1 - y / .62, 2.2) , pts = [];
  for (let i = 0; i <= 16; i++) pts.push(new THREE.Vector2(prof(i / 16 * .5), i / 16 * .62 * .8));
  k.add(new THREE.LatheGeometry(pts, 14), '#1d5a3a');
  const cols = ['#2f8f4a', '#1f7040', '#4bb35a', '#69c46a', '#2a7d5d', '#c7365f', '#e8618c', '#7a3fae', '#d9a441'];
  for (let i = 0; i < 620; i++) { const y = r() * .49, a = r() * 6.283, R = prof(y), s = .005 + r() * .0075, c = r() < .8 ? cols[Math.floor(r() * 5)] : cols[5 + Math.floor(r() * 4)]; k.add(new THREE.TetrahedronGeometry(s, 0), c, Math.cos(a) * R, y, Math.sin(a) * R, r() * 6, r() * 6, r() * 6, 1.5, .8, 1.5); }
  return k.geo();
}
// Steel branches: ribs rise out of the trunk, sweep into a funnel and fork into the ragged rim seen from below.
function branchGeo(R) {
  const r = rng(77), geos = [], ribs = 30, V = (a, t) => { const rr = .062 + (R - .062) * Math.pow(t, 1.75); return new THREE.Vector3(Math.cos(a) * rr, .46 + .49 * Math.pow(t, .62) + .015 * Math.sin(t * 3), Math.sin(a) * rr); };
  const seg = (a, b, w) => { const d = b.clone().sub(a), l = d.length(), g = new THREE.CylinderGeometry(w * .75, w, l, 3, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); g.deleteAttribute('uv'); geos.push(g.toNonIndexed()); };
  const run = (a0, t0, a1, t1, n, w) => { let p = V(a0, t0); for (let i = 1; i <= n; i++) { const u = i / n, q = V(a0 + (a1 - a0) * u, t0 + (t1 - t0) * u); seg(p, q, w); p = q; } };
  const D = 6.283 / ribs;
  for (let i = 0; i < ribs; i++) {
    const a = i * D; run(a, 0, a, .55, 5, .0021);
    for (const s of [-1, 1]) { const b = a + s * D * .27; run(a, .55, b, .76, 2, .0016); for (const q of [-1, 1]) { const c1 = b + q * D * (.1 + r() * .2); run(b, .76, c1, .9 + r() * .1, 2, .0012); if (r() < .6) run(c1, .88, c1 + (r() - .5) * D * .7, 1 + r() * .05, 1, .001); } }
    if (i % 2) run(a, .4, a + D, .47, 1, .0011); else run(a, .28, a + D, .34, 1, .0011);
  }
  return mergeGeometries(geos);
}
function coneGeo(R) {                                                   // the glowing blue inner funnel
  const pts = [], n = 12; for (let i = 0; i <= n; i++) { const t = i / n * .62; pts.push(new THREE.Vector2(.055 + (R - .062) * Math.pow(t, 1.75) * .93, .47 + .47 * Math.pow(t, .62))); }
  const g = new THREE.LatheGeometry(pts, 24), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = Math.pow(1 - (p.getY(i) - .47) / .36, 1.4) * .95 + .12; c.fill(Math.max(.1, v), i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function crownGeo(R) {                                                  // pale glass hub with spokes, as in the aerial photo
  const k = new Kit(), y = .935, h = R * .34; k.tor(h, .0045, '#ffffff', 0, y, 0, Math.PI / 2, 0, 0, 6.283, 32); k.tor(h * .32, .004, '#ffffff', 0, y, 0, Math.PI / 2, 0, 0, 6.283, 16);
  k.add(new THREE.RingGeometry(h * .32, h, 32), '#7fc4e8', 0, y - .002, 0, -Math.PI / 2);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; k.box(h * .7, .003, .003, '#ffffff', Math.cos(a) * h * .66, y + .002, Math.sin(a) * h * .66, 0, -a, 0); } return k.geo();
}
export class Supertrees {
  constructor(scene) {
    const n = TREES.length, inst = (g, m) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; scene.add(o); return o; };
    const trunk = inst(trunkGeo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#1d4a5a', emissiveIntensity: .6 }));
    this.branch = inst(branchGeo(.405), new THREE.MeshBasicMaterial()); this.cone = inst(coneGeo(.405), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .82, depthWrite: false }));
    const crown = inst(crownGeo(.405), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); const m = new THREE.Matrix4();
    TREES.forEach((t, i) => { m.makeRotationY(i * 1.7).scale(new THREE.Vector3(t.h, t.h, t.h)).setPosition(t.x, 0, t.z); for (const o of [trunk, this.branch, this.cone, crown]) o.setMatrixAt(i, m); });
    // planters, and fairy lights spiralling up each trunk
    const k = new Kit(), b = new Bulbs(5), warm = ['#ffd27a', '#ff6a5c', '#7dff9a', '#6ab8ff', '#ff8ae0'];
    for (const t of TREES) {
      const R = planter(t.h) - .5; k.at(t.x, 0, t.z).cyl(R, R + .25, .7, '#d9cfe6', 0, .35, 0, 0, 0, 0, 28).cyl(R - .3, R - .3, .1, '#2c7a44', 0, .74, 0, 0, 0, 0, 24);
      for (let i = 0; i < 26; i++) { const a = i * 2.4, q = R * (.68 + .22 * ((i * 7) % 5) / 5); k.sph(.45 + (i % 3) * .16, ['#2f8f4a', '#3fae58', '#d8385e', '#f3ead8'][i % 4], Math.cos(a) * q, .95, Math.sin(a) * q, 1, .8, 1, 5); }
      const turns = 7, N = Math.round(t.h * 5); for (let i = 0; i < N; i++) { const u = i / N, y = 1 + u * t.h * .5, rr = t.h * (.056 + .03 * Math.pow(1 - u * .8, 2.2)), a = u * turns * 6.283; b.add(t.x + Math.cos(a) * rr, y, t.z + Math.sin(a) * rr, warm[i % 5], .22); }
    }
    scene.add(k.mesh(LIT), b.build()); this.c = new THREE.Color();
    // observatory drum on the 50 m tree
    const o = new Kit().cyl(8.2, 5.4, 2.4, '#e8e4f5', 0, 47.4, 0, 0, 0, 0, 36).cyl(8.4, 8.4, .4, '#ffffff', 0, 48.8, 0, 0, 0, 0, 36); scene.add(o.mesh(LIT));
    const ob = new Bulbs(8); for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; ob.add(Math.cos(a) * 8.6, 49.2, Math.sin(a) * 8.6, i % 2 ? '#7dff9a' : '#ff5c5c', .5); } scene.add(ob.build());
  }
  update(t, show) {
    for (let i = 0; i < TREES.length; i++) {
      const beat = .5 + .5 * Math.sin(t * 3.2 - i * .8), wave = (t * .13 + i * .083) % 1;
      const hc = THREE.MathUtils.lerp(.62 + .035 * Math.sin(t * .25 + i), wave, show), hb = THREE.MathUtils.lerp(.8 + .06 * Math.sin(t * .2 + i * 2), (wave + .45) % 1, show);
      this.cone.setColorAt(i, this.c.setHSL(hc, 1, .5 + .1 * show * beat).multiplyScalar(.95 + show * beat * .8)); this.branch.setColorAt(i, this.c.setHSL(hb, .72, .5 + .14 * show * beat).multiplyScalar(.8 + show * .5));
    }
    this.cone.instanceColor.needsUpdate = this.branch.instanceColor.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- planting
function planting(scene, low) {
  const r = rng(12), spots = []; let guard = 0;
  while (spots.length < (low ? 330 : 520) && guard++ < 9000) {
    const x = B.x0 - 25 + r() * (B.x1 - B.x0 + 50), z = B.z0 - 25 + r() * (B.z1 - B.z0 + 40), s = 1.5 + r() * 1.6; if (cfg.blocked(x, z, 3) || Math.hypot(x + 20, (z - 178) * 4) < 178) continue;
    let ok = true; for (let a = 0; a < 6.3 && ok; a += .8) ok = cfg.surface(x + Math.cos(a) * s * 1.35, z + Math.sin(a) * s * 1.35) === 'green'; if (ok) spots.push([x, z, s]);
  }
  const palm = new Kit(); palm.cyl(.13, .22, 5, '#8a6a4c', 0, 2.5, 0, 0, 0, 0, 6);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, g = new THREE.PlaneGeometry(.75, 3, 1, 4); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const v = (p.getY(j) + 1.5) / 3; p.setXYZ(j, p.getX(j) * (1 - v * .85), .9 * Math.sin(v * 2.3) - v * v * 1.3, v * 2.9); } g.computeVertexNormals(); palm.add(g, i % 2 ? '#3fae58' : '#2f8f4a', 0, 5, 0, 0, a, 0); }
  const round = new Kit().cyl(.16, .24, 1.7, '#6b4a3a', 0, .85, 0, 0, 0, 0, 5).add(new THREE.IcosahedronGeometry(1.15, 1), '#2a7d45', 0, 2.3, 0).add(new THREE.IcosahedronGeometry(.8, 1), '#3a9a55', .55, 2.95, .2).add(new THREE.IcosahedronGeometry(.6, 0), '#eef6ff', .1, 3.3, -.1, 0, 0, 0, 1.1, .45, 1.1);
  const fir = new Kit().cyl(.15, .2, .7, '#6b4a3a', 0, .35, 0, 0, 0, 0, 5); [[1.35, 1.6, 1.2], [1.05, 1.4, 2.1], [.7, 1.2, 2.95]].forEach(([R, h, y]) => fir.cone(R, h, '#1f7a4a', 0, y, 0, 0, 0, 0, 8).cone(R * .55, h * .42, '#f3f9ff', 0, y + h * .31, 0, 0, 0, 0, 8));
  const kinds = [palm, round, fir].map((k, i) => ({ g: k.geo(), list: spots.filter((_, j) => (j % 5 === 0 ? 0 : j % 5 < 3 ? 1 : 2) === i) })), m = new THREE.Matrix4(), b = new Bulbs(31), cols = ['#ff5c5c', '#ffd23f', '#5cff8f', '#5cb8ff', '#ff8ae0'];
  kinds.forEach(({ g, list }, i) => { const o = new THREE.InstancedMesh(g, i ? LIT : LIT2, list.length); list.forEach(([x, z, s], j) => { const q = i ? s * .62 : .8 + s * .22; o.setMatrixAt(j, m.makeRotationY(j * 2.1).scale(new THREE.Vector3(q, q, q)).setPosition(x, 0, z));
    if (i === 2) for (let n = 0; n < 16; n++) { const u = n / 16, a = n * 2.4; b.add(x + Math.cos(a) * q * 1.25 * (1 - u * .85), q * (.8 + u * 2.5), z + Math.sin(a) * q * 1.25 * (1 - u * .85), cols[n % 5], .2); }
    if (!i) for (let n = 0; n < 14; n++) b.add(x + Math.cos(n * 1.3) * .28 * q, q * n * .34 + .3, z + Math.sin(n * 1.3) * .28 * q, '#ffd27a', .16); }); o.frustumCulled = false; scene.add(o); });
  scene.add(b.build());
}

// ---------------------------------------------------------------- far landmarks
function dome(scene, x, z, ry, len, wid, hgt, peak, ribs) {
  const g = new THREE.Group(), k = new Kit(), pos = [], idx = [], N = 14, arc = i => { const u = i / ribs * 2 - 1, e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.3)), .55); const lift = Math.exp(-Math.pow((u - peak) * 1.15, 2)); return { x: u * len / 2 + (u - peak) * -4, w: wid / 2 * e + .4, h: hgt * e * lift + .4 }; };
  for (let i = 0; i <= ribs; i++) { const a = arc(i), pts = []; for (let j = 0; j <= N; j++) { const t = j / N * Math.PI, p = [a.x, Math.sin(t) * a.h, -Math.cos(t) * a.w]; pts.push([p[0], p[1] * 1.05 + .6, p[2] * 1.05]); pos.push(...p); if (i && j) { const q = i * (N + 1) + j; idx.push(q, q - 1, q - N - 2, q, q - N - 2, q - N - 1); } } k.tube(pts, .55, '#ffffff', 18, 4); }
  const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.setIndex(idx); s.computeVertexNormals();
  g.add(new THREE.Mesh(s, new THREE.MeshLambertMaterial({ color: '#5f93c4', emissive: '#3b6ea6', emissiveIntensity: .55, side: THREE.DoubleSide, transparent: true, opacity: .8 })), k.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#8fa8d8', emissiveIntensity: .5 })));
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const b = new Bulbs(3); for (let i = 1; i < ribs; i++) { const a = arc(i); for (const sgn of [-1, 1]) b.add(a.x, 1, sgn * (a.w + 1.5), '#ffd27a', 1.6, .1); } const p = b.build(); g.add(p);
}
function windows(cols, rows, lit, seed) {
  const c = document.createElement('canvas'); c.width = cols * 6; c.height = rows * 6; const g = c.getContext('2d'), r = rng(seed); g.fillStyle = '#26365c'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { g.fillStyle = r() < lit ? pick(r, ['#ffe2a0', '#ffd27a', '#fff4d8', '#a9c8ff']) : '#31446f'; g.fillRect(i * 6 + 1, j * 6 + 1, 4, 3.4); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function skyline(scene) {
  const mbs = new THREE.Group(), tex = windows(22, 55, .5, 3), mat = new THREE.MeshBasicMaterial({ map: tex });
  for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(38, 165, 11), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = (p.getY(j) + 82.5) / 165; p.setZ(j, p.getZ(j) + s * (4.5 + 13 * Math.pow(1 - y, 2) * (s > 0 ? 1 : .15))); } g.translate(i * 68, 82.5, 0); mbs.add(new THREE.Mesh(g, mat)); }
  const deck = new Kit().add(new THREE.SphereGeometry(1, 28, 10), '#dfe6ff', 12, 172, 0, 0, 0, 0, 132, 6, 17).box(190, 3, 24, '#9fb2dc', 0, 168, 0); mbs.add(deck.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#6f86c4', emissiveIntensity: .6 })));
  const b = new Bulbs(6); for (let i = 0; i < 90; i++) b.add(-118 + i * 2.9, 177.5 - Math.abs(i - 45) * .03, i % 2 ? 9 : -9, ['#ff5c5c', '#ffd23f', '#5cff8f'][i % 3], 2.4); mbs.add(b.build()); mbs.position.set(-10, 0, 345); mbs.rotation.y = .1; scene.add(mbs);
  const r = rng(40), tx = [windows(10, 30, .45, 5), windows(8, 40, .35, 6)].map(t => new THREE.MeshBasicMaterial({ map: t })), box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
  tx.forEach((m, q) => { const o = new THREE.InstancedMesh(box, m, 26), M = new THREE.Matrix4(); for (let i = 0; i < 26; i++) { const a = (i * 2 + q) / 52, x = -560 + a * 1180 + r() * 14, z = 500 + r() * 110; o.setMatrixAt(i, M.makeScale(20 + r() * 18, 70 + r() * 165 * (.4 + Math.sin(a * 3.1)), 24).setPosition(x, 0, z)); } o.frustumCulled = false; scene.add(o); });
  const s = new Bulbs(11); for (let i = 0; i < 46; i++) { const x = -640 + r() * 1300, z = -560 - r() * 250; for (let j = 0; j < 4; j++) s.add(x + j * 4.5, 3 + (j % 2) * 3, z, pick(r, ['#ffd27a', '#ff9a5c', '#fff']), 2.6, .15); } for (let i = 0; i < 150; i++) s.add(110 + r() * 480, 5, -480 + r() * 840, pick(r, ['#ffb85c', '#ffd27a', '#ff8a4c']), 2.2, .1); for (let i = 0; i < 70; i++) s.add(-470 - r() * 330, 3, -430 + r() * 700, '#ffb85c', 2, .1); scene.add(s.build());
  const ship = new Kit(); for (let i = 0; i < 16; i++) { ship.at(-600 + r() * 1200, 0, -580 - r() * 220, r() * .5, 1).box(34, 4, 7, '#39466e', 0, 2, 0).box(6, 7, 6, '#c8d0ea', -12, 7, 0); } scene.add(ship.mesh(LIT));
}
function skyway(scene) {
  const S = cfg.SKYWAY, c = new THREE.CatmullRomCurve3(S.pts.map(([x, z]) => new THREE.Vector3(x, S.y, z))), k = new Kit(), b = new Bulbs(14), n = 90, p = c.getSpacedPoints(n);
  for (let i = 1; i <= n; i++) { const a = p[i - 1], q = p[i], d = Math.atan2(q.x - a.x, q.z - a.z), l = a.distanceTo(q) + .06; k.at((a.x + q.x) / 2, S.y, (a.z + q.z) / 2, d).box(1.9, .22, l, '#f0c63c').box(.06, .06, l, '#fff2b8', .95, 1.15, 0).box(.06, .06, l, '#fff2b8', -.95, 1.15, 0); if (i % 3 === 0) k.box(.06, 1.1, .06, '#ffe9a0', .95, .6, 0).box(.06, 1.1, .06, '#ffe9a0', -.95, .6, 0);
    const nx = Math.cos(d), nz = -Math.sin(d); for (const s of [-1, 1]) b.add(q.x + nx * s, S.y - .05, q.z + nz * s, i % 2 ? '#ffb03c' : '#ff5fa2', .3); }
  scene.add(k.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#6b4a10', emissiveIntensity: .6 })), b.build()); return c;
}

export function buildWorld(scene, { low, maxTex }) {
  const tex = paintGround(low ? Math.min(2048, maxTex) : Math.min(4096, maxTex)), w = B.x1 - B.x0, h = B.z1 - B.z0;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .32 })); ground.position.set((B.x0 + B.x1) / 2, 0, (B.z0 + B.z1) / 2); scene.add(ground);
  const bt = paintBackdrop(), back = new THREE.Mesh(new THREE.PlaneGeometry(1700, 1700).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: bt, emissive: '#ffffff', emissiveMap: bt, emissiveIntensity: .32 })); back.position.y = -.35; scene.add(back);
  planting(scene, low); dome(scene, -205, 40, 1.35, 150, 84, 40, .1, 22); dome(scene, -200, -82, 1.5, 88, 74, 58, -.1, 16); skyline(scene); skyway(scene);
  return new Supertrees(scene);
}
