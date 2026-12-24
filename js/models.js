// Loads the Blender models (tools/blender) and gives them one shared toy-like material.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Blender material name -> roughness, metalness, glow. Stored per vertex, so any model is a single draw call.
const SURF = { matte: [.72, 0, 0], gloss: [.24, 0, 0], metal: [.32, .5, .08], glow: [.6, 0, 1.5], snow: [.8, 0, .16], skin: [.52, 0, .1], leaf: [.66, 0, 0], glass: [.1, 0, 0] };
export function toy(opts = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...opts });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 surf; varying vec3 vSurf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf=surf;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSurf;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vSurf.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vSurf.y;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vSurf.z;');
  }; return m;
}
export const TOY = toy(), TOY2 = toy({ side: THREE.DoubleSide });

async function bytes(name) {
  try { // the website: compressed .glb, unpacked by the browser
    const r = await fetch(`models/${name}.glb.gz`); if (!r.ok) throw new Error(r.status); let b = await r.arrayBuffer();
    if (new Uint8Array(b, 0, 2)[0] === 0x1f) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return b;
  } catch { // places that serve text files only, and browsers without DecompressionStream
    const { default: s } = await import(`../models/${name}.js`), t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b.buffer;
  }
}
function float(a, n) { // unpack quantised numbers; a loop over raw arrays, as there are millions of them
  const d = a.isInterleavedBufferAttribute, src = d ? a.data.array : a.array, step = d ? a.data.stride : a.itemSize, at = d ? a.offset : 0, k = a.normalized ? 1 / ({ Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[src.constructor.name] || 1) : 1, o = new Float32Array(a.count * n);
  for (let i = 0, q = 0, p = at; i < a.count; i++, p += step) for (let c = 0; c < n; c++) o[q++] = src[p + c] * k; return new THREE.BufferAttribute(o, n);
}
function flatten(node) { // one geometry in the model's own space
  const parts = []; node.updateMatrixWorld(true); node.traverse(o => {
    if (!o.isMesh) return; const g = o.geometry, q = new THREE.BufferGeometry(), n = g.attributes.position.count, s = SURF[o.material.name] || SURF.matte, f = new Float32Array(n * 3); for (let i = 0; i < n; i++) f.set(s, i * 3);
    q.setAttribute('position', float(g.attributes.position, 3)); q.setAttribute('normal', float(g.attributes.normal, 3)); q.setAttribute('color', float(g.attributes.color, 3)); q.setAttribute('surf', new THREE.BufferAttribute(f, 3)); q.setIndex(g.index); q.applyMatrix4(o.matrixWorld); parts.push(q);
  }); const g = parts.length > 1 ? mergeGeometries(parts) : parts[0]; g.computeBoundingSphere(); return g;
}
/** name -> geometry, for every model in the four packs */
export async function loadModels(onStep = () => 0) {
  const G = {}, L = new GLTFLoader(); let done = 0;
  await Promise.all(['people', 'movers', 'nature', 'village'].map(async n => { const gltf = await L.parseAsync(await bytes(n), ''); for (const c of [...gltf.scene.children]) G[c.name] = flatten(c); onStep(++done / 4); })); return G;
}
export const mesh = (g, m = TOY) => new THREE.Mesh(g, m);
export function many(scene, g, n, m = TOY) { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; scene.add(o); return o; }

/** Soft reflections: an evening sky with warm lamps along the horizon. */
export function surroundings(gl, scene) {
  const s = new THREE.Scene(), p = new THREE.PMREMGenerator(gl), add = (g, c, k, x, y, z) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  add(new THREE.SphereGeometry(50, 16, 12), '#3c448f', .55, 0, 0, 0); add(new THREE.CircleGeometry(60, 16), '#2a2036', .5, 0, -12, 0); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; add(new THREE.PlaneGeometry(i % 3 ? 3 : 7, i % 3 ? 5 : 2.5), ['#ffb55c', '#ff7ab8', '#ffd890', '#7ab8ff'][i % 4], 5, Math.cos(a) * 24, 2 + (i % 3) * 5, Math.sin(a) * 24); } add(new THREE.PlaneGeometry(26, 9), '#ffc2a8', 1.6, 0, 26, 24); add(new THREE.CircleGeometry(4, 16), '#e8eeff', 7, -18, 30, 20);
  scene.environment = p.fromScene(s, .03).texture; scene.environmentIntensity = .55; p.dispose();
}
