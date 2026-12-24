// The festive layer over the Blender models: every string of lights, the shop signs, glass, ice, and the moving ride parts.
import * as THREE from 'three';
import { Kit, Bulbs, rng, pick, sign, LIT } from './kit.js';
import * as cfg from './config.js';
import { TOY2, mesh, many } from './models.js';
import { carousel, ferris, train } from './rides.js';
const TAU = Math.PI * 2, PARTY = ['#ff4b4b', '#ffd23f', '#3fe07a', '#4bb4ff', '#ff7ad9'], WARM = ['#ffd27a'];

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

function board(scene, o, text, w, h, bg, fg, x, y, z, opt) { const m = sign(text, w, h, bg, fg, opt), [a, b] = cfg.place(o, x, z); m.position.set(a, y, b); m.rotation.y = o.ry || 0; scene.add(m); }
const at = o => (x, y, z) => { const q = cfg.place(o, x, z); return [q[0], y, q[1]]; };

function signsAndStrings(scene) {
  const b = new Bulbs(4);
  for (const s of cfg.STALLS) {
    const P = at(s); if (s.cart) { board(scene, s, s.name, 2, .42, '#ffffff', '#d8232f', 0, .95, .56); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; b.add(...P(Math.sin(a) * 1.72, 3.3, -.3 + Math.cos(a) * 1.72), PARTY[i % 5], .26); } continue; }
    board(scene, s, s.name, 3.7, .78, s.c1, '#fffaf0', 0, 3.72, 1.68); b.line(P(-2.5, 2.5, 2.52), P(2.5, 2.5, 2.52), .34, PARTY, .26); for (const q of [-1, 1]) b.line(P(q * 2.7, 3.35, .95), P(0, 4.6, .45), .4, WARM, .24);
  }
  const S = cfg.STAGE, P = at(S); board(scene, S, 'Carols by the Bay', 7.6, .82, '#c4202f', '#fff6d8', 0, 6.7, 3.34, { W: 1024 }); for (const s of [-1, 1]) b.line(P(s * 5.9, 1.3, 3.14), P(s * 5.9, 6.2, 3.14), .36, PARTY, .34); b.line(P(-6, 6.18, 3.34), P(6, 6.18, 3.34), .34, PARTY, .36); b.line(P(-6, .8, 3.3), P(6, .8, 3.3), .4, WARM, .28);
  const H = at(cfg.HOUSE); for (const s of [-1, 1]) b.line(H(s * 4.35, 3.7, 3.62), H(0, 8.75, 3.62), .32, PARTY, .32);
  const M = cfg.MISSION, Q = at(M); board(scene, M, 'Merry 2026', 1.5, .36, '#b3172b', '#fff6ea', 0, .42, 1.46); b.line(Q(-4.1, 5.22, -2.05), Q(4.1, 5.22, -2.05), .32, WARM, .22); for (const s of [-1, 1]) b.line(Q(s * 2.3, .4, 1.2), Q(s * 2.3, 1.4, 1.35), .2, WARM, .2);
  const T = cfg.TRAIN, a = T.stop - .5; board(scene, { x: Math.cos(a) * 15.6, z: Math.sin(a) * 15.6, ry: Math.PI / 2 - a }, 'Toy Train', 3.6, .8, '#1f7a4a', '#fff6d8', 0, 3.1, .01);
  for (let i = 1; i < 72; i += 2) { const q = i / 72 * TAU; if (Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a))) < .62) continue; b.add(Math.cos(q) * 15.5, .84, Math.sin(q) * 15.5, PARTY[(i >> 1) % 5], .28); }
  const E = cfg.MERLION; for (let i = 0; i < 26; i++) { const q = i / 26 * TAU; b.add(E.x + Math.sin(q) * 2.98, .72, E.z + Math.cos(q) * 2.98, i % 2 ? '#8fe6ff' : '#ffffff', .34); }
  const D = cfg.DRUM; for (let i = 0; i < 14; i++) { const q = i / 14 * TAU; b.add(D.x + Math.cos(q) * .78, .62, D.z + Math.sin(q) * .78, i % 2 ? '#ffd23f' : '#ff4b4b', .2); }
  scene.add(b.build());
}

function treeLights(scene, G) {
  const T = cfg.XMAS_TREE, b = new Bulbs(17), r = rng(6), N = 900;
  for (let i = 0; i < N; i++) { const u = i / N, y = 1.5 + u * (T.h - 1.8), R = T.r * (1 - u) * 1.03 + .36, a = u * 13 * TAU; b.add(T.x + Math.cos(a) * R, y, T.z + Math.sin(a) * R, i % 3 ? '#ffe0a0' : pick(r, PARTY), i % 3 ? .28 : .42, .6); } scene.add(b.build());
  const star = mesh(G.r_star); star.position.set(T.x, T.h + 1, T.z); scene.add(star); return t => { star.rotation.y = t * .9; };
}

function carouselMesh(scene, G) {
  const C = cfg.CAROUSEL, g = new THREE.Group(), b = new Bulbs(23), prof = [[.1, 8.9], [1.4, 8], [3.4, 7.1], [5.6, 6.45], [7.4, 5.95]], Y = r => { let i = 0; while (i < 3 && prof[i + 1][0] < r) i++; const [a, y] = prof[i], [c, z] = prof[i + 1]; return y + (z - y) * (r - a) / (c - a); };
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; b.add(Math.sin(a) * 7.55, 5.98, Math.cos(a) * 7.55, i % 2 ? '#ffd27a' : '#ff8ae0', .46); for (let j = 1; j < 7; j++) { const r = 7.2 * j / 7; b.add(Math.sin(a) * r, Y(r) + .08, Math.cos(a) * r, '#ffe0a0', .26); } }
  g.add(mesh(G.r_carousel, TOY2), b.build()); g.position.set(C.x, 0, C.z); scene.add(g); const deer = many(scene, G.r_deer, 16), c = new THREE.Color(), m = new THREE.Matrix4(); for (let i = 0; i < 16; i++) deer.setColorAt(i, c.set(['#ffb3d1', '#dcb48c', '#a9dcff', '#fff0c9', '#b9f2c9', '#d9b8ff'][i % 6]));
  return () => { g.rotation.y = -carousel.spin; for (let i = 0; i < 16; i++) { const s = carousel.seat(i); deer.setMatrixAt(i, m.makeRotationY(s.yaw).setPosition(s.x, s.y + .4, s.z)); } deer.instanceMatrix.needsUpdate = true; };
}

function rinkLights(scene) {
  const R = cfg.RINK, b = new Bulbs(29), n = 56; const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 56).rotateX(-Math.PI / 2).scale(R.rx + .6, 1, R.rz + .6), new THREE.MeshStandardMaterial({ color: '#cfeaff', roughness: .12, metalness: .05, emissive: '#2a78b8', emissiveIntensity: .3 })); ice.position.set(R.x, .1, R.z); scene.add(ice);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; b.add(R.x + Math.cos(a) * (R.rx + .7), 1.02, R.z + Math.sin(a) * (R.rz + .7), PARTY[i % 5], .28); }
  for (let i = 0; i < 8; i++) { const P = q => [R.x + Math.cos(q) * (R.rx + .8), 5.5, R.z + Math.sin(q) * (R.rz + .8)], p = P(i / 8 * TAU + .2); b.line(p, P((i + 1) / 8 * TAU + .2), .6, PARTY, .32, .45, 1.1); b.line(p, [R.x - .75, 7.6, R.z - .6], .7, ['#bfe6ff', '#ffffff'], .25, .5, 1); } scene.add(b.build());
}

function ferrisMesh(scene, G) {
  const F = cfg.FERRIS, g = new THREE.Group(), b = new Bulbs(37), hold = new THREE.Group();
  for (const s of [-1, 1]) { for (let i = 0; i < F.n; i++) { const a = i / F.n * TAU; for (let j = 2; j < 14; j++) b.add(Math.cos(a) * F.r * j / 14, Math.sin(a) * F.r * j / 14, s * 1.12, PARTY[(i + (j >> 1)) % 5], .38); } for (let i = 0; i < 110; i++) { const a = i / 110 * TAU; b.add(Math.cos(a) * F.r, Math.sin(a) * F.r, s * 1.17, i % 2 ? '#ffe0a0' : '#ff8ae0', .4); } }
  g.add(mesh(G.r_wheel), b.build()); g.position.y = F.cy; hold.add(g); hold.position.set(F.x, 0, F.z); hold.rotation.y = F.ry; scene.add(hold); const o = many(scene, G.r_cabin, F.n), c = new THREE.Color(), m = new THREE.Matrix4(); for (let i = 0; i < F.n; i++) o.setColorAt(i, c.set(PARTY[i % 5]));
  return () => { g.rotation.z = ferris.spin; for (let i = 0; i < F.n; i++) { const p = ferris.cabin(i); o.setMatrixAt(i, m.makeRotationY(F.ry).setPosition(p.x, p.y, p.z)); } o.instanceMatrix.needsUpdate = true; };
}

function trainMesh(scene, G) { const cars = ['r_engine', 'r_wagon0', 'r_wagon1', 'r_wagon2', 'r_wagon3'].map(n => { const m = mesh(G[n]); scene.add(m); return m; }); return () => cars.forEach((m, i) => { const p = train.car(i); m.position.set(p.x, 0, p.z); m.rotation.y = p.yaw; }); }

function globe(scene) {
  const G = cfg.GLOBE, b = new Bulbs(53); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; b.add(G.x + Math.cos(a) * G.r * .99, 1.5, G.z + Math.sin(a) * G.r * .99, PARTY[i % 5], .32); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(G.r, 40, 28), new THREE.MeshPhysicalMaterial({ color: '#d9f0ff', transparent: true, opacity: .2, roughness: .04, metalness: 0, clearcoat: 1, depthWrite: false })); ball.position.set(G.x, G.r + .8, G.z); ball.renderOrder = 3; scene.add(ball, b.build());
  const f = new Bulbs(54), r = rng(55); for (let i = 0; i < 170; i++) { const a = r() * TAU, q = Math.sqrt(r()) * G.r * .82; f.add(Math.cos(a) * q, r() * G.r * 1.3 - G.r * .5, Math.sin(a) * q, '#ffffff', .16, .3); } const flakes = f.build(); flakes.position.set(G.x, G.r + .8, G.z); scene.add(flakes); return t => { flakes.rotation.y = t * .5; flakes.position.y = G.r + .8 + Math.sin(t * .7) * .35; };
}

function tunnelLights(scene) {
  const T = cfg.TUNNEL, b = new Bulbs(59), n = 34, len = T.x1 - T.x0; for (let i = 0; i <= n; i++) { const x = T.x0 + len * i / n; for (let j = 0; j <= 26; j++) { const a = j / 26 * Math.PI; b.add(x + (j % 2) * .3, .3 + Math.sin(a) * (T.r + .85), T.z + Math.cos(a) * T.r, (i + j) % 7 ? '#ff3a22' : '#ff9a5c', .24, .5); } }
  for (const x of [T.x0, T.x1]) for (let j = 1; j < 14; j++) { const a = j / 14 * Math.PI; b.add(x + (x < -80 ? -.58 : .58), .1 + Math.sin(a) * (T.r + .62), T.z + Math.cos(a) * (T.r + .62), '#ffffff', .32); } scene.add(b.build());
}

function balloon(scene, G) { const m = mesh(G.r_balloon, TOY2); m.position.set(cfg.BALLOON.x, 7, cfg.BALLOON.z); scene.add(m); return t => { m.position.y = 7 + Math.sin(t * .35) * 3; m.rotation.y = t * .08; }; }

function skyStrings(scene) {
  const b = new Bulbs(61); for (const [x, z] of cfg.LAMPS) b.add(x, 4.25, z, '#ffc46a', 1, .1);
  const star = (x, y, z, s, c) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, l = i % 2 ? .5 : 1; b.add(x + Math.cos(a) * s * l, y + Math.sin(a) * s * l, z, c, .3, .2); } b.add(x, y, z, c, 1, .25); };
  for (let i = 0; i < 9; i++) { const z = 38 + i * 4.4; b.line([-3.2, 5.9, z], [13.2, 5.9, z + (i % 2 ? 2 : -2)], .55, i % 2 ? WARM : PARTY, .28, .4, .8); for (const q of [.22, .5, .78]) star(-3.2 + 16.4 * q, 4.75 + Math.abs(q - .5) * 1.1, z + (i % 2 ? 2 : -2) * q, .4, '#ffd84a'); } scene.add(b.build());
}

export function buildVillage(scene, G) {
  for (const k in G) if (k.startsWith('v_')) scene.add(mesh(G[k], TOY2)); spalliera(scene); signsAndStrings(scene); rinkLights(scene); tunnelLights(scene); skyStrings(scene);
  const moving = [treeLights(scene, G), carouselMesh(scene, G), ferrisMesh(scene, G), trainMesh(scene, G), globe(scene), balloon(scene, G)]; return t => { for (const f of moving) f(t); };
}
