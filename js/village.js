// Everything festive that stands on the ground, plus the moving parts of the rides.
import * as THREE from 'three';
import { Kit, Bulbs, rng, pick, sign, LIT, LIT2, GLOW } from './kit.js';
import * as cfg from './config.js';
import { carousel, ferris, train } from './rides.js';
const TAU = Math.PI * 2, PARTY = ['#ff4b4b', '#ffd23f', '#3fe07a', '#4bb4ff', '#ff7ad9'];

// ---- Spalliera: hand-built Italian light architecture, traced from this year's photos:
// tall fan-topped columns, a pointed central gable, nested arches, lattices and rose windows.
function spalliera(scene) {
  const { x: X, z: Z } = cfg.SPALLIERA, b = new Bulbs(2), k = new Kit(); const W = '#fff1cf', G = '#2fe08a', R = '#ff4238', A = '#ffb52e', U = '#58b8ff';
  let z = 0; const dot = (x, y, c, s = .2) => b.add(X + x, y, Z + z, c, s, .25);
  const line = (x0, y0, x1, y1, cs, st = .34, s) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / st)); for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, cs[i % cs.length], s); };
  const arc = (cx, cy, r, a0, a1, cs, st = .34, s) => { const n = Math.max(2, Math.round(Math.abs(a1 - a0) * r / st)); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cs[i % cs.length], s); } };
  const rod = (x0, y0, x1, y1) => k.box(.14, Math.hypot(x1 - x0, y1 - y0), .14, '#f4eee0', X + (x0 + x1) / 2, (y0 + y1) / 2, Z + z, 0, 0, Math.atan2(-(x1 - x0), y1 - y0));
  const rose = (cx, cy, r, c1, c2) => { arc(cx, cy, r, 0, TAU, [W, A]); arc(cx, cy, r * .55, 0, TAU, [c1]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(cx + Math.cos(a) * r * .2, cy + Math.sin(a) * r * .2, cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9, [c2, W], .4); } };
  const column = (cx, w, h, c1, c2) => {
    for (const s of [-1, 1]) { line(cx + s * w / 2, 0, cx + s * w / 2, h, [W, W, A]); rod(cx + s * w / 2, 0, cx + s * w / 2, h); }
    for (let y = .8, i = 0; y < h - 1.2; y += 1.5, i++) { line(cx - w / 2, y, cx + w / 2, y + 1.3, [i % 2 ? c1 : c2], .3); line(cx + w / 2, y, cx - w / 2, y + 1.3, [W], .3); line(cx - w / 2, y, cx + w / 2, y, [A, W], .3); }
  };
  const fan = (cx, y, r) => { for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; line(cx, y, cx + Math.cos(a) * r, y + Math.sin(a) * r, [i % 2 ? G : W, W], .36); dot(cx + Math.cos(a) * r * 1.16, y + Math.sin(a) * r * 1.16, A, .42); } arc(cx, y, r, 0, Math.PI, [R, W]); arc(cx, y, r * .55, 0, Math.PI, [U, W]); arc(cx - r * .8, y - .5, .5, 0, TAU, [W]); arc(cx + r * .8, y - .5, .5, 0, TAU, [W]); line(cx, y + r, cx, y + r + 1.4, [A, W], .3, .3); };
  const arch = (cx, w, h, cs, inner) => { const r = w / 2; arc(cx, h, r, 0, Math.PI, cs); arc(cx, h, r - .55, 0, Math.PI, [inner, W]); for (const s of [-1, 1]) { line(cx + s * r, 0, cx + s * r, h, cs); line(cx + s * (r - .55), 0, cx + s * (r - .55), h, [inner, W]); rod(cx + s * r, 0, cx + s * r, h); } for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; line(cx + Math.cos(a) * r, h + Math.sin(a) * r, cx + Math.cos(a) * (r - .55), h + Math.sin(a) * (r - .55), [A], .3); } };
  // five receding portals give the cathedral depth
  for (let i = 0; i < 5; i++) { z = 1.6 - i * 2.6; const g = i * .5; arch(0, 8.8 + g * .3, 6.6, [W, W, [R, G, U, A, R][i]], [G, A, R, G, U][i]); if (i % 2 === 0) for (const s of [-1, 1]) column(s * 5.6, 1.5, 9 + g, G, R); }
  z = 1.6;
  arc(0, 11.2, 5.2, 0, Math.PI, [W, W, R]); arc(0, 11.2, 4.5, 0, Math.PI, [G, W]); line(-5.2, 11.2, 5.2, 11.2, [A, W]); line(-6.3, 10.4, 6.3, 10.4, [R, W]);
  line(-5.4, 12.4, 0, 18.6, [W, A]); line(5.4, 12.4, 0, 18.6, [W, A]); rose(0, 13.6, 1.9, R, G); arc(0, 18.8, .6, 0, TAU, [R, W]); line(0, 19.4, 0, 20, [A], .25, .45);
  for (let i = -3; i <= 3; i++) if (i) { line(i * 1.35, 11.2, i * 1.35, 11.2 + Math.sqrt(Math.max(0, 20 - (i * 1.35) ** 2)) * .92, [i % 2 ? U : G, W], .4); }
  for (const s of [-1, 1]) {
    column(s * 7.6, 1.9, 15.2, G, R); fan(s * 7.6, 15.4, 2.3); arch(s * 11, 4, 7.6, [W, W, G], R); rose(s * 11, 7.4, 1.3, U, R); column(s * 14, 1.3, 11.4, U, G); fan(s * 14, 11.5, 1.6);
    arch(s * 16.8, 3.6, 5, [W, W, U], G); rose(s * 16.8, 4.9, 1.1, A, R); column(s * 19.4, 1, 7.6, R, G); arc(s * 19.4, 8.3, .8, 0, TAU, [W, A]);
    for (let y = 1; y < 6.6; y += 1.1) for (let q = 0; q < 4; q++) dot(s * (9.9 + q * .75), y, [R, G, U, A][(q + Math.round(y)) % 4], .26);
  }
  const lights = b.build(); scene.add(k.mesh(LIT), lights); return lights.count;
}

function stalls(scene) {
  const k = new Kit(), g = new Kit(), b = new Bulbs(4), r = rng(8);
  for (const s of cfg.STALLS) {
    k.at(s.x, 0, s.z, s.ry); g.at(s.x, 0, s.z, s.ry);
    k.box(5, .18, 3, '#7a4a2c', 0, .09, 0).box(5, 2.7, .14, '#9a5f38', 0, 1.4, -1.43).box(5, 1.05, .5, '#b87343', 0, .55, 1.25).box(5.3, .1, .8, '#ffe9cc', 0, 1.12, 1.25);
    for (const q of [-1, 1]) k.box(.14, 2.7, 2.9, '#9a5f38', q * 2.43, 1.4, 0).box(.18, 3, .18, '#ffffff', q * 2.45, 1.5, 1.5);
    for (let i = 0; i < 8; i++) k.box(.63, .07, 2.1, i % 2 ? s.c1 : s.c2, -2.2 + i * .63, 3.05, 1.35, .3, 0, 0);            // striped awning
    for (let i = 0; i < 8; i++) k.cyl(.31, .31, .07, i % 2 ? s.c1 : s.c2, -2.2 + i * .63, 2.74, 2.36, Math.PI / 2, 0, 0, 10);
    k.add(new THREE.CylinderGeometry(2.1, 2.1, 5.3, 3, 1).rotateZ(Math.PI / 2), s.c1, 0, 3.55, -.35, -Math.PI / 2, 0, 0, 1, .95, .6).box(5.5, .2, .9, '#f4faff', 0, 4.72, -.35);
    for (let i = 0; i < 9; i++) k.sph(.24 + r() * .18, '#f4faff', -2.6 + i * .65, 4.72 - r() * .15, -.35 + (r() - .5) * .8, 1.4, .8, 1.2, 6);
    g.box(4.7, 1.6, .04, '#ffb65c', 0, 2, -1.34);                                                                         // warm back wall
    for (let i = 0; i < 12; i++) { const px = -2.1 + (i % 6) * .84, py = i < 6 ? 1.32 : 1.95, c = pick(r, [s.c1, s.c2, ...PARTY]), z = i < 6 ? 1.2 : -1.1; if (s.kind === 'balloon') k.sph(.24, c, px, py + .7, z, 1, 1.15, 1, 8); else if (s.kind === 'cup') k.cyl(.13, .09, .3, c, px, py, z).sph(.13, '#fff', px, py + .18, z, 1, .8, 1, 6); else if (s.kind === 'hat') k.cone(.2, .42, '#e0212f', px, py + .08, z).tor(.2, .06, '#fff', px, py - .1, z, Math.PI / 2, 0, 0, TAU, 10); else if (s.kind === 'cane') k.cyl(.05, .05, .6, i % 2 ? '#fff' : '#e8303c', px, py + .12, z).tor(.12, .05, '#e8303c', px + .12, py + .42, z, 0, 0, 0, Math.PI, 8); else k.box(.36, .32, .34, c, px, py, z).box(.38, .34, .08, '#fff6d8', px, py, z); }
    const sg = sign(s.name, 3.7, .78, s.c1, '#fffaf0'); const [sx, sz] = cfg.place(s, 0, 1.75); sg.position.set(sx, 3.72, sz); sg.rotation.y = s.ry; scene.add(sg);
    const P = (lx, y, lz) => { const [x, z] = cfg.place(s, lx, lz); return [x, y, z]; }; b.line(P(-2.7, 2.72, 2.45), P(2.7, 2.72, 2.45), .36, PARTY, .3); b.line(P(-2.7, 3.2, 1.3), P(0, 4.85, .4), .4, ['#ffd27a'], .26); b.line(P(2.7, 3.2, 1.3), P(0, 4.85, .4), .4, ['#ffd27a'], .26);
  }
  scene.add(k.mesh(LIT2), g.mesh(GLOW), b.build());
}

function christmasTree(scene) {
  const T = cfg.XMAS_TREE, k = new Kit().at(T.x, 0, T.z), b = new Bulbs(17), r = rng(6), tiers = 9;
  k.cyl(.7, .9, 1.6, '#6b4a3a', 0, .8, 0).cyl(T.r, T.r + .3, .5, '#c4202f', 0, .25, 0, 0, 0, 0, 32).cyl(T.r + .05, T.r + .05, .12, '#fff4e0', 0, .52, 0, 0, 0, 0, 32);
  for (let i = 0; i < tiers; i++) { const u = i / tiers, R = T.r * .92 * (1 - u) + .5; const g = new THREE.ConeGeometry(R, 3.5, 22, 1, true), p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) < 0) { const a = j % 2 ? 1.06 : .86; p.setX(j, p.getX(j) * a); p.setZ(j, p.getZ(j) * a); p.setY(j, p.getY(j) - (j % 2 ? .3 : 0)); } g.computeVertexNormals(); k.add(g, i % 2 ? '#17824a' : '#1c9455', 0, 2.8 + u * (T.h - 3.4), 0, 0, i * .7, 0); }
  const N = 900; for (let i = 0; i < N; i++) { const u = i / N, y = 1.4 + u * (T.h - 2), R = T.r * (1 - u) * 1.02 + .12, a = u * 13 * TAU; b.add(T.x + Math.cos(a) * R, y, T.z + Math.sin(a) * R, i % 3 ? '#ffe0a0' : pick(r, PARTY), i % 3 ? .3 : .46, .6); }
  for (let i = 0; i < 90; i++) { const u = Math.pow(r(), 1.3) * .9, a = r() * TAU, R = T.r * (1 - u) * 1.0 + .2; k.sph(.3 + r() * .14, pick(r, [...PARTY, '#ffd23f', '#e8303c']), Math.cos(a) * R, 1.6 + u * (T.h - 2.4), Math.sin(a) * R, 1, 1, 1, 8); }
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + r() * .1, s = .6 + r() * .7, q = T.r - .5 - r() * .5, c = pick(r, PARTY), d = pick(r, ['#ffffff', '#ffd23f', '#c4202f']), x = Math.cos(a) * q, z = Math.sin(a) * q; k.box(s, s, s, c, x, .5 + s / 2, z, 0, a, 0).box(s * 1.03, s * 1.03, .14, d, x, .5 + s / 2, z, 0, a, 0).box(.14, s * 1.03, s * 1.03, d, x, .5 + s / 2, z, 0, a, 0).sph(.13, d, x, .56 + s, z, 1.8, .8, 1, 6); }
  scene.add(k.mesh(LIT2), b.build());
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, R = i % 2 ? .62 : 1.5; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelSize: .12, bevelThickness: .12 }).translate(0, 0, -.15), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd23f').multiplyScalar(1.5) })); star.position.set(T.x, T.h + 1, T.z); scene.add(star);
  return star;
}

function carouselMesh(scene) {
  const C = cfg.CAROUSEL, fixed = new Kit().at(C.x, 0, C.z), g = new THREE.Group(), k = new Kit(), glow = new Kit(), b = new Bulbs(23);
  fixed.cyl(C.r + .3, C.r + .6, .4, '#e8303c', 0, .2, 0, 0, 0, 0, 36).tor(C.r + .5, .1, '#ffd23f', 0, .42, 0, Math.PI / 2, 0, 0, TAU, 36); scene.add(fixed.mesh());
  k.cyl(C.r, C.r, .3, '#fff0d8', 0, .55, 0, 0, 0, 0, 36).cyl(1.5, 1.7, 5.2, '#fff6e6', 0, 3.2, 0, 0, 0, 0, 12); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; glow.box(.5, 2.6, .08, PARTY[i % 5], Math.cos(a) * 1.66, 3.2, Math.sin(a) * 1.66, 0, Math.PI / 2 - a, 0); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, s = new THREE.BufferGeometry(), a2 = a + TAU / 24, R = C.r + .3, m = (a + a2) / 2; s.setAttribute('position', new THREE.Float32BufferAttribute([0, 8.6, 0, Math.cos(a2) * R, 5.9, Math.sin(a2) * R, Math.cos(a) * R, 5.9, Math.sin(a) * R, Math.cos(a) * R, 5.9, Math.sin(a) * R, Math.cos(a2) * R, 5.9, Math.sin(a2) * R, Math.cos(m) * R * 1.01, 5, Math.sin(m) * R * 1.01], 3)); s.computeVertexNormals(); k.add(s, i % 2 ? '#ffffff' : '#ff4f8f'); b.add(Math.cos(a) * R * 1.02, 5.85, Math.sin(a) * R * 1.02, i % 2 ? '#ffd27a' : '#ff8ae0', .5); for (let j = 1; j < 7; j++) b.add(Math.cos(a) * R * j / 7, 5.95 + (1 - j / 7) * 2.7, Math.sin(a) * R * j / 7, '#ffe0a0', .28); }
  k.sph(.5, '#ffd23f', 0, 8.9, 0).cone(.12, 1.4, '#ffd23f', 0, 9.8, 0); g.add(k.mesh(LIT2), glow.mesh(GLOW), b.build()); g.position.set(C.x, 0, C.z); scene.add(g);
  // reindeer, not horses
  const h = new Kit().sph(.42, '#ffffff', 0, 0, 0, .8, .85, 1.5).cyl(.17, .24, .8, '#ffffff', 0, .5, .55, .5, 0, 0, 7).sph(.24, '#ffffff', 0, .92, .82, .85, .85, 1.3, 8).sph(.09, '#ff3030', 0, .92, 1.12).box(.5, .1, .6, '#e8303c', 0, .36, -.05);
  for (const s of [-1, 1]) { h.cyl(.03, .04, .55, '#ffd23f', s * .14, 1.32, .68, 0, 0, -s * .35, 5).cyl(.025, .03, .3, '#ffd23f', s * .3, 1.42, .68, 0, 0, -s * 1.1, 5); for (const z of [-.42, .42]) h.cyl(.07, .05, .75, '#ffffff', s * .2, -.55, z, z > 0 ? -.5 : .4, 0, 0, 5); } h.cyl(.035, .035, 4.6, '#ffd23f', 0, 1.2, 0, 0, 0, 0, 6);
  const horses = new THREE.InstancedMesh(h.geo(), LIT, 16), c = new THREE.Color(), cols = ['#ffb3d1', '#c9a27a', '#a9dcff', '#fff0c9', '#b9f2c9', '#d9b8ff']; for (let i = 0; i < 16; i++) horses.setColorAt(i, c.set(cols[i % 6])); horses.frustumCulled = false; scene.add(horses);
  const m = new THREE.Matrix4(); return () => { g.rotation.y = -carousel.spin; for (let i = 0; i < 16; i++) { const s = carousel.seat(i); horses.setMatrixAt(i, m.makeRotationY(s.yaw).setPosition(s.x, s.y - .05 + .45, s.z)); } horses.instanceMatrix.needsUpdate = true; };
}

function rinkMesh(scene) {
  const R = cfg.RINK, k = new Kit(), b = new Bulbs(29), n = 56;
  const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 56).rotateX(-Math.PI / 2).scale(R.rx + .5, 1, R.rz + .5), new THREE.MeshLambertMaterial({ color: '#c9ecff', emissive: '#2a78b8', emissiveIntensity: .35 })); ice.position.set(R.x, .1, R.z); scene.add(ice);
  for (let i = 0; i < n; i++) { const a = i / n * TAU, a2 = (i + 1) / n * TAU, x = Math.cos(a) * (R.rx + .7), z = Math.sin(a) * (R.rz + .7), x2 = Math.cos(a2) * (R.rx + .7), z2 = Math.sin(a2) * (R.rz + .7), l = Math.hypot(x2 - x, z2 - z), y = Math.atan2(x2 - x, z2 - z);
    k.at(R.x + (x + x2) / 2, 0, R.z + (z + z2) / 2, y).box(.14, .75, l + .05, i % 2 ? '#ffffff' : '#e8303c', 0, .4, 0).box(.24, .1, l + .05, '#ffd23f', 0, .82, 0); b.add(R.x + x, .98, R.z + z, PARTY[i % 5], .3); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2, a2 = (i + 1) / 8 * TAU + .2, P = q => [R.x + Math.cos(q) * (R.rx + .8), 5.4, R.z + Math.sin(q) * (R.rz + .8)], p = P(a), q = P(a2); k.at(p[0], 0, p[2]); for (let j = 0; j < 9; j++) k.cyl(.13, .13, .6, j % 2 ? '#fff' : '#e8303c', 0, .3 + j * .6, 0, 0, 0, 0, 6); k.sph(.26, '#ffd23f', 0, 5.6, 0); b.line(p, q, .6, PARTY, .34, .45, 1.1); b.line(p, [R.x, 7.6, R.z], .7, ['#bfe6ff', '#ffffff'], .26, .5, 1); }
  k.at(R.x, 0, R.z).cyl(.1, .14, 7.4, '#ffffff', 0, 3.8, 0).sph(.8, '#ffffff', 0, .7, 0).sph(.55, '#ffffff', 0, 1.75, 0).sph(.4, '#ffffff', 0, 2.55, 0).cone(.07, .5, '#ff8a2a', 0, 2.55, .55, Math.PI / 2, 0, 0).cyl(.42, .42, .08, '#26203a', 0, 2.9, 0).cyl(.28, .28, .5, '#26203a', 0, 3.15, 0).tor(.42, .1, '#e8303c', 0, 2.2, 0, Math.PI / 2, 0, 0, TAU, 14);
  scene.add(k.mesh(), b.build());
}

function ferrisMesh(scene) {
  const F = cfg.FERRIS, base = new Kit(), g = new THREE.Group(), k = new Kit(), b = new Bulbs(37), holder = new THREE.Group();
  for (const s of [-1, 1]) for (const d of [-1, 1]) base.tube([[d * 6, 0, s * 2], [0, F.cy, s * 1.5]], .22, '#ffffff', 2, 6); base.cyl(.5, .5, 3.6, '#ffd23f', 0, F.cy, 0, Math.PI / 2, 0, 0).box(14, .5, 4.6, '#e8303c', 0, .25, 0).box(4, .3, 2, '#fff0d8', 0, .6, 2.6);
  for (const s of [-1, 1]) { k.tor(F.r, .12, '#ffffff', 0, 0, s, 0, 0, 0, TAU, 56).tor(F.r * .55, .08, '#ff7ad9', 0, 0, s, 0, 0, 0, TAU, 40); for (let i = 0; i < F.n; i++) { const a = i / F.n * TAU; k.cyl(.06, .06, F.r, '#dfe6ff', Math.cos(a) * F.r / 2, Math.sin(a) * F.r / 2, s, 0, 0, a - Math.PI / 2, 4); for (let j = 2; j < 14; j++) b.add(Math.cos(a) * F.r * j / 14, Math.sin(a) * F.r * j / 14, s * 1.12, PARTY[(i + (j >> 1)) % 5], .4); } for (let i = 0; i < 110; i++) { const a = i / 110 * TAU; b.add(Math.cos(a) * F.r, Math.sin(a) * F.r, s * 1.15, i % 2 ? '#ffe0a0' : '#ff8ae0', .42); } }
  g.add(k.mesh(), b.build()); g.position.y = F.cy; holder.add(base.mesh(), g); holder.position.set(F.x, 0, F.z); holder.rotation.y = F.ry; scene.add(holder);
  const c = new Kit().cyl(.95, .75, .9, '#ffffff', 0, -1.95, 0, 0, 0, 0, 10).cyl(1.05, 1.05, .1, '#fff6d8', 0, -1.48, 0, 0, 0, 0, 10).cone(1.15, .6, '#ffffff', 0, -.12, 0, 0, 0, 0, 10); for (const s of [-1, 1]) c.cyl(.04, .04, 1.7, '#ffd23f', s * .9, -.95, 0, 0, 0, 0, 4); c.cyl(.05, .05, 2, '#ffd23f', 0, .1, 0, Math.PI / 2, 0, 0, 5);
  const o = new THREE.InstancedMesh(c.geo(), LIT, F.n), col = new THREE.Color(), m = new THREE.Matrix4(); for (let i = 0; i < F.n; i++) o.setColorAt(i, col.set(PARTY[i % 5])); o.frustumCulled = false; scene.add(o);
  return () => { g.rotation.z = ferris.spin; for (let i = 0; i < F.n; i++) { const p = ferris.cabin(i); o.setMatrixAt(i, m.makeRotationY(F.ry).setPosition(p.x, p.y, p.z)); } o.instanceMatrix.needsUpdate = true; };
}

function trainMesh(scene) {
  const T = cfg.TRAIN, k = new Kit().at(T.x, 0, T.z), b = new Bulbs(41); for (const r of [T.r - .55, T.r + .55]) k.tor(r, .06, '#d9dff0', 0, .1, 0, Math.PI / 2, 0, 0, TAU, 72); for (let i = 0; i < 80; i++) { const a = i / 80 * TAU; k.box(1.6, .08, .26, '#7a4a2c', Math.cos(a) * T.r, .05, Math.sin(a) * T.r, 0, -a, 0); }
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; if (Math.abs(Math.atan2(Math.sin(a - T.stop + .5), Math.cos(a - T.stop + .5))) < .62) continue; k.box(.1, .7, .16, '#ffffff', Math.cos(a) * 15.5, .35, Math.sin(a) * 15.5, 0, -a, 0).box(.06, .1, 1.38, '#ffffff', Math.cos(a) * 15.5, .45, Math.sin(a) * 15.5, 0, -a, 0); if (i % 2) b.add(Math.cos(a) * 15.5, .82, Math.sin(a) * 15.5, PARTY[(i >> 1) % 5], .3); }
  scene.add(k.mesh(), b.build());
  const st = sign('Toy Train', 3.6, .8, '#1f7a4a', '#fff6d8'), a = T.stop - .5; st.position.set(Math.cos(a) * 15.6, 3.1, Math.sin(a) * 15.6); st.rotation.y = Math.PI / 2 - a; scene.add(st); const post = new Kit().at(Math.cos(a) * 15.6, 0, Math.sin(a) * 15.6, Math.PI / 2 - a); for (const s of [-1, 1]) post.cyl(.07, .07, 3.4, '#ffd23f', s * 1.7, 1.7, -.08); scene.add(post.mesh());
  const eng = new Kit().box(1.5, .3, 2.7, '#26203a', 0, .42, 0).cyl(.58, .58, 1.6, '#e8303c', 0, 1.1, .5, Math.PI / 2, 0, 0, 14).cyl(.6, .6, .14, '#ffd23f', 0, 1.1, 1.3, Math.PI / 2, 0, 0, 14).box(1.4, 1.5, 1, '#1f9d57', 0, 1.3, -.75).box(1.65, .14, 1.3, '#ffd23f', 0, 2.1, -.75).cyl(.24, .15, .7, '#26203a', 0, 1.95, .95).sph(.17, '#ff3030', 0, 1.1, 1.45).cone(.6, .5, '#ffd23f', 0, .32, 1.5, Math.PI / 2, 0, 0, 4); for (const s of [-1, 1]) for (const z of [-.8, .1, .9]) eng.cyl(.32, .32, .12, '#ffd23f', s * .78, .34, z, 0, 0, Math.PI / 2, 12);
  const wag = c => { const w = new Kit().box(1.5, .2, 2.5, '#26203a', 0, .42, 0).box(1.5, .14, 2.4, c, 0, .56, 0); for (const s of [-1, 1]) { w.box(.1, .6, 2.4, c, s * .72, .85, 0).box(1.5, .6, .1, c, 0, .85, s * 1.18).box(.14, .08, 2.4, '#fff6d8', s * .72, 1.16, 0); for (const z of [-.75, .75]) w.cyl(.28, .28, .1, '#ffd23f', s * .76, .32, z, 0, 0, Math.PI / 2, 10); } return w; };
  const cars = [eng, wag('#2577d8'), wag('#ff7a2a'), wag('#8b3fc9'), wag('#ff5fa2')].map(q => { const m = q.mesh(); scene.add(m); return m; });
  return () => cars.forEach((m, i) => { const p = train.car(i); m.position.set(p.x, 0, p.z); m.rotation.y = p.yaw; });
}

function stageMesh(scene) {
  const S = cfg.STAGE, k = new Kit().at(S.x, 0, S.z, S.ry), g = new Kit().at(S.x, 0, S.z, S.ry), b = new Bulbs(43); const P = (x, y, z) => { const q = cfg.place(S, x, z); return [q[0], y, q[1]]; };
  k.box(12, 1, 6.4, '#5a2a7a', 0, .5, 0).box(12.1, .16, 6.5, '#ffd23f', 0, 1, 0); for (let i = 0; i < 12; i++) g.box(1.02, 5.4, .05, ['#a01038', '#c4183f'][i % 2], -5.6 + i * 1.02, 3.7, -2.9);
  for (const s of [-1, 1]) { k.box(.4, 6.6, .4, '#fff6e6', s * 5.9, 3.3, 2.9).box(.4, 6.6, .4, '#fff6e6', s * 5.9, 3.3, -2.9).box(1, 1.7, .8, '#26203a', s * 5.1, 1.9, 2.4).cone(.7, 2.4, '#1f8a4a', s * 4.4, 2.3, -2, 0, 0, 0, 8); b.line(P(s * 5.9, 1, 3.15), P(s * 5.9, 6.4, 3.15), .36, PARTY, .36); }
  k.box(12.6, .9, .5, '#e8303c', 0, 6.7, 3).box(12.4, .3, 6.4, '#5a2a7a', 0, 6.7, 0); b.line(P(-6, 6.2, 3.3), P(6, 6.2, 3.3), .36, PARTY, .4); b.line(P(-6, 1.1, 3.35), P(6, 1.1, 3.35), .4, ['#ffd27a'], .3); g.box(1.3, .1, .3, '#ff5fd0', -3, 6.4, 2).box(1.3, .1, .3, '#5ff0ff', 0, 6.4, 2).box(1.3, .1, .3, '#ffe05f', 3, 6.4, 2);
  k.box(2, .16, .6, '#26203a', 3, 2.1, .4).box(1.9, .05, .34, '#ffffff', 3, 2.2, .5); for (const s of [-1, 1]) k.box(.08, 1.1, .5, '#26203a', 3 + s * .8, 1.55, .4); k.cyl(.03, .03, 1.5, '#d9dff0', -1, 1.8, 1.8).sph(.1, '#26203a', -1, 2.6, 1.8);
  const s = sign('Carols by the Bay', 7.6, .82, '#c4202f', '#fff6d8', { W: 1024 }); s.position.set(...P(0, 6.7, 3.28)); s.rotation.y = S.ry; scene.add(s, k.mesh(), g.mesh(GLOW), b.build());
}

function gingerbread(scene) {
  const H = cfg.HOUSE, k = new Kit().at(H.x, 0, H.z, H.ry), g = new Kit().at(H.x, 0, H.z, H.ry), r = rng(19), b = new Bulbs(47), P = (x, y, z) => { const q = cfg.place(H, x, z); return [q[0], y, q[1]]; };
  k.box(7, 4, 5.6, '#b8692f', 0, 2, 0).add(new THREE.CylinderGeometry(4.9, 4.9, 6.4, 3, 1).rotateX(-Math.PI / 2), '#8a4a20', 0, 5.6, 0, 0, 0, 0, 1, .72, 1);
  for (const s of [-1, 1]) { k.box(6.9, .3, 6.9, '#fff7ee', s * 2.25, 6.6, 0, 0, 0, -s * .89); for (let i = 0; i < 18; i++) k.sph(.3, pick(r, PARTY), s * (.6 + (i % 3) * 1.35), 8.75 - (i % 3) * 1.68, -2.8 + ((i / 3) | 0) * 1.1, 1, .7, 1, 8); for (let i = 0; i < 8; i++) k.sph(.26, '#fff7ee', s * 4.15, 3.9 - r() * .25, -3.1 + i * .88, 1, 1.4, 1, 6); }
  k.box(1.6, 2.5, .2, '#7a3a18', 0, 1.25, 2.85).tor(.8, .16, '#ffffff', 0, 2.5, 2.9, 0, 0, 0, Math.PI, 12).sph(.12, '#ffd23f', .5, 1.2, 3); for (const s of [-1, 1]) { g.box(1.2, 1.2, .08, '#ffd27a', s * 2.3, 2.1, 2.84); k.box(1.4, .14, .16, '#fff', s * 2.3, 1.45, 2.88).box(1.4, .14, .16, '#fff', s * 2.3, 2.75, 2.88).box(.1, 1.2, .12, '#fff', s * 2.3, 2.1, 2.9); for (let j = 0; j < 6; j++) k.cyl(.17, .17, .55, j % 2 ? '#fff' : '#e8303c', s * 3.7, .28 + j * .55, 3.1, 0, 0, 0, 8); k.tor(.4, .17, '#e8303c', s * 3.3, 3.3, 3.1, 0, 0, 0, Math.PI, 10); }
  g.cyl(.75, .75, .08, '#ffd27a', 0, 4.9, 2.86, Math.PI / 2, 0, 0, 16); k.tor(.78, .1, '#fff', 0, 4.9, 2.92, 0, 0, 0, TAU, 18).box(1, 2, 1, '#e8303c', 2, 8, -1.2).box(1.2, .3, 1.2, '#fff7ee', 2, 9, -1.2);
  for (const s of [-1, 1]) b.line(P(s * 4.1, 4.1, 3.4), P(0, 9.5, 3.5), .32, PARTY, .36); for (let i = 0; i < 7; i++) { const c = PARTY[i % 5]; k.cyl(.05, .05, 1.1, '#fff', -3 + i, .55, 4.4 + (i % 2) * .3); k.sph(.36, c, -3 + i, 1.3, 4.4 + (i % 2) * .3, 1, 1, .5, 9); }
  scene.add(k.mesh(LIT2), g.mesh(GLOW), b.build());
}

function snowYard(scene) {
  const S = cfg.SNOW, k = new Kit().at(S.x, 0, S.z), r = rng(33); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = S.r * (.86 + r() * .25); k.sph(.45 + r() * .55, '#eef6ff', Math.cos(a) * d, 0, Math.sin(a) * d, 1.4, .6, 1.2, 8); }
  for (const [x, z, s, c] of [[-5, -4, 1.2, '#e8303c'], [5.5, -4.5, 1, '#1f9d57'], [0, -7, 1.4, '#2577d8'], [6.5, 4, .8, '#ffd23f']]) { k.at(S.x + x, 0, S.z + z, Math.atan2(-x, 3), s).sph(.85, '#fff', 0, .7, 0).sph(.6, '#fff', 0, 1.8, 0).sph(.43, '#fff', 0, 2.65, 0).cone(.08, .55, '#ff8a2a', 0, 2.65, .6, Math.PI / 2, 0, 0).tor(.44, .12, c, 0, 2.25, 0, Math.PI / 2, 0, 0, TAU, 14).box(.2, .7, .1, c, .25, 1.9, .55).cone(.42, .8, c, 0, 3.3, 0).sph(.14, '#fff', 0, 3.75, 0); for (const q of [-1, 1]) k.sph(.06, '#26203a', q * .16, 2.78, .38).cyl(.04, .05, 1.1, '#6b4a3a', q * .95, 2, 0, 0, 0, -q * .9, 5); for (let i = 0; i < 3; i++) k.sph(.07, '#26203a', 0, 1.55 + i * .25, .56); }
  k.at(S.x, 0, S.z); for (let i = 0; i < 9; i++) k.box(.8, .5, .6, '#dcebfb', -2.6 + (i % 5) * .84 + (i > 4 ? .4 : 0), .25 + (i > 4 ? .5 : 0), 2.4); scene.add(k.mesh());
}

function globe(scene) {
  const G = cfg.GLOBE, k = new Kit().at(G.x, 0, G.z), b = new Bulbs(53); k.cyl(G.r * .86, G.r, 1.5, '#c4202f', 0, .75, 0, 0, 0, 0, 32).tor(G.r * .9, .16, '#ffd23f', 0, 1.5, 0, Math.PI / 2, 0, 0, TAU, 40).sph(G.r * .8, '#f3f9ff', 0, 1.7, 0, 1, .22, 1, 18);
  for (const [x, z, s] of [[-1.6, -.8, 1], [1.8, -1.2, .8], [.2, -2.3, 1.2]]) [[1, 1.4, 1], [.75, 1.2, 1.9], [.5, 1, 2.7]].forEach(([R, h, y]) => k.cone(R * s, h * s, '#1f9d57', x, 2.2 + y * s, z, 0, 0, 0, 9)); k.box(1.7, 1.2, 1.4, '#ffb65c', .9, 3.2, 1.1).add(new THREE.CylinderGeometry(1.2, 1.2, 1.9, 3).rotateX(-Math.PI / 2), '#e8303c', .9, 4.1, 1.1, 0, 0, 0, 1, .7, 1);
  scene.add(k.mesh()); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; b.add(G.x + Math.cos(a) * G.r * .98, 1.5, G.z + Math.sin(a) * G.r * .98, PARTY[i % 5], .34); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(G.r, 32, 22), new THREE.MeshPhongMaterial({ color: '#a9dcff', transparent: true, opacity: .16, shininess: 120, specular: '#ffffff', depthWrite: false })); ball.position.set(G.x, G.r + .8, G.z); ball.renderOrder = 3; scene.add(ball, b.build());
  const f = new Bulbs(54), r = rng(55); for (let i = 0; i < 170; i++) { const a = r() * TAU, q = Math.sqrt(r()) * G.r * .82; f.add(Math.cos(a) * q, r() * G.r * 1.3 - G.r * .5, Math.sin(a) * q, '#ffffff', .16, .3); } const flakes = f.build(); flakes.position.set(G.x, G.r + .8, G.z); scene.add(flakes);
  return t => { flakes.rotation.y = t * .5; flakes.position.y = G.r + .8 + Math.sin(t * .7) * .35; };
}

function lightTunnel(scene) {
  const T = cfg.TUNNEL, b = new Bulbs(59), k = new Kit(), n = 34, len = T.x1 - T.x0;
  for (let i = 0; i <= n; i++) { const x = T.x0 + len * i / n; for (let j = 0; j <= 26; j++) { const a = j / 26 * Math.PI; b.add(x + (j % 2) * .3, .4 + Math.sin(a) * (T.r + 1), T.z + Math.cos(a) * T.r, (i + j) % 7 ? '#ff3a22' : '#ff9a5c', .24, .5); } }
  for (const x of [T.x0, T.x1]) { k.tor(T.r + .55, .5, '#26348a', x, .5, T.z, 0, Math.PI / 2, 0, Math.PI, 24); k.tor(T.r + .02, .16, '#e8303c', x + (x < -80 ? -.35 : .35), .5, T.z, 0, Math.PI / 2, 0, Math.PI, 24); for (let j = 1; j < 14; j++) { const a = j / 14 * Math.PI; b.add(x + (x < -80 ? -.6 : .6), .5 + Math.sin(a) * (T.r + .6), T.z + Math.cos(a) * (T.r + .6), '#ffffff', .34); } }
  scene.add(k.mesh(), b.build());
}

function hotAirBalloon(scene) {
  const g = new THREE.Group(), k = new Kit(), pts = [[0, 14.6], [2.6, 14.2], [4.6, 12.6], [5.2, 10.4], [4.6, 8], [3, 5.8], [1.2, 4.2]].map(p => new THREE.Vector2(...p)).reverse(), s = 16;
  for (let i = 0; i < s; i++) k.add(new THREE.LatheGeometry(pts, 2, i / s * TAU, TAU / s), ['#e8303c', '#ffffff', '#1f9d57', '#ffd23f'][i % 4]); k.box(1.7, 1.2, 1.7, '#a4673a', 0, 1.6, 0).box(1.9, .16, 1.9, '#e8c08a', 0, 2.2, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(.03, .03, 2.4, '#e8c08a', x * .85, 3.3, z * .85, 0, 0, 0, 4);
  g.add(k.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#8a4a1a', emissiveIntensity: .5 }))); g.position.set(cfg.BALLOON.x, 6, cfg.BALLOON.z); scene.add(g);
  return t => { g.position.y = 7 + Math.sin(t * .35) * 3; g.rotation.y = t * .08; };
}

// lamps, bunting of stars, candy canes and little firs
function dressing(scene) {
  const k = new Kit(), g = new Kit(), b = new Bulbs(61); const lamp = (x, z) => { k.at(x, 0, z).cyl(.08, .16, 3.8, '#2b2450', 0, 1.9, 0, 0, 0, 0, 6).cone(.42, .34, '#2b2450', 0, 4.55, 0, 0, 0, 0, 6).tor(.32, .08, '#1f9d57', 0, 3.3, 0, 0, 0, 0, TAU, 12).box(.3, .16, .1, '#e8303c', 0, 3, .1); g.at(x, 0, z).cyl(.26, .2, .5, '#ffe0a0', 0, 4.12, 0, 0, 0, 0, 6); b.add(x, 4.15, z, '#ffc46a', 1.1, .1); };
  for (const z of [36.6, 45.5, 52.5, 59.5, 66.5, 75]) { lamp(-3.2, z); lamp(13.2, z); }
  for (const [x, z] of [[-17, 6], [17, 12], [16, -12], [-15, -14], [-36, 4], [-9, 19], [38, -8], [-13, -26], [10, -26], [57, 17], [-10, 92], [20, 92], [-6, 104], [16, 104], [52, -25]]) if (!cfg.blocked(x, z, .3)) lamp(x, z);
  const star = (x, y, z, s, c) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, l = i % 2 ? .5 : 1; b.add(x + Math.cos(a) * s * l, y + Math.sin(a) * s * l, z, c, .3, .2); } b.add(x, y, z, c, 1.05, .25); };
  for (let i = 0; i < 9; i++) { const z = 38 + i * 4.4; b.line([-3.2, 5.9, z], [13.2, 5.9, z + (i % 2 ? 2 : -2)], .55, i % 2 ? ['#ffd27a'] : PARTY, .3, .4, .8); for (const q of [.22, .5, .78]) star(-3.2 + 16.4 * q, 4.7 + Math.abs(q - .5) * 1.1, z + (i % 2 ? 2 : -2) * q, .42, '#ffd84a'); }
  for (const [x, z] of [[-1.5, 101], [11.5, 101], [-9, 84.5], [19, 84.5], [22, 32.5], [-19.5, 24]]) { k.at(x, 0, z, .3); for (let j = 0; j < 7; j++) k.cyl(.2, .2, .5, j % 2 ? '#fff' : '#e8303c', 0, .25 + j * .5, 0, 0, 0, 0, 8); for (let j = 0; j < 6; j++) k.tor(.5, .2, j % 2 ? '#fff' : '#e8303c', .5, 3.5, 0, 0, 0, j * Math.PI / 6, Math.PI / 6, 4); }
  scene.add(k.mesh(), g.mesh(GLOW), b.build());
}

export function buildVillage(scene) {
  spalliera(scene); stalls(scene); rinkMesh(scene); stageMesh(scene); gingerbread(scene); snowYard(scene); lightTunnel(scene); dressing(scene);
  const star = christmasTree(scene), moving = [carouselMesh(scene), ferrisMesh(scene), trainMesh(scene), globe(scene), hotAirBalloon(scene)];
  return t => { star.rotation.y = t * .9; for (const f of moving) f(t); };
}
