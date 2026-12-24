"""Modelling kit for Blender (bpy). Everything is written in the website's axes (x right, y up, z towards
the viewer) and turned into Blender's when the mesh is made, so numbers match js/config.js."""
import math, random
import bpy, numpy as np
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree

TAU, PI = math.tau, math.pi
DETAIL = [1.]                              # turned down while building the crowd, who are drawn hundreds of times
MATS = ["matte", "gloss", "metal", "glow", "snow", "skin", "leaf", "glass"]
ROUGH = dict(matte=.72, gloss=.22, metal=.28, glow=.5, snow=.85, skin=.5, leaf=.62, glass=.08)


def lin(c):
    """'#rrggbb', '#rgb' or (r,g,b) sRGB -> linear"""
    if isinstance(c, str) and len(c) == 4: c = "#" + "".join(v * 2 for v in c[1:])
    if isinstance(c, str): c = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return np.array([v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c])

def srgb(c):
    if not isinstance(c, str): return np.array(c, float)
    if len(c) == 4: c = "#" + "".join(v * 2 for v in c[1:])
    return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def mix(a, b, t): return tuple(srgb(a) * (1 - t) + srgb(b) * t)

def material(name):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; b = n["Principled BSDF"]
    a = n.new("ShaderNodeVertexColor"); a.layer_name = "Col"; m.node_tree.links.new(a.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = ROUGH[name]; b.inputs["Metallic"].default_value = 1.0 if name == "metal" else 0
    if name == "glow": m.node_tree.links.new(a.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 2.2
    if name in ("skin", "snow"): b.inputs["Subsurface Weight"].default_value = .12; b.inputs["Subsurface Radius"].default_value = (.06, .03, .02)
    if name == "gloss": b.inputs["Coat Weight"].default_value = .6
    if name == "glass": b.inputs["Transmission Weight"].default_value = 1; b.inputs["IOR"].default_value = 1.1
    return m


# ------------------------------------------------------------------ primitives: (verts Nx3, faces)
def rbox(w, h, d, r=None, k=1):
    H = np.array([w, h, d]) / 2; r = min(H) * .28 if r is None else min(r, min(H) * .98); I = H - r
    t = [(-1, 1 - i / k) for i in range(k + 1)] + [(1, i / k) for i in range(k + 1)]; n = len(t); V, F = [], []
    for ax in range(3):
        u, v = (ax + 1) % 3, (ax + 2) % 3
        for s in (-1, 1):
            o = len(V)
            for su, tu in t:
                for sv, tv in t:
                    dv = np.zeros(3); dv[u], dv[v], dv[ax] = su * tu, sv * tv, s; c = np.zeros(3); c[u], c[v], c[ax] = su * I[u], sv * I[v], s * I[ax]
                    V.append(c + dv / np.linalg.norm(dv) * r)
            for i in range(n - 1):
                for j in range(n - 1):
                    q = [o + i * n + j, o + (i + 1) * n + j, o + (i + 1) * n + j + 1, o + i * n + j + 1]; F.append(q if s > 0 else q[::-1])
    return weld(np.array(V), F)

def plain(w, h, d):
    x, y, z = w / 2, h / 2, d / 2; return np.array([(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]), [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]

def weld(V, F, eps=1e-5):
    key = np.round(V / eps).astype(np.int64); _, idx, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); out = []
    for f in F:
        g = []; [g.append(int(inv[i])) for i in f if int(inv[i]) not in g]
        if len(g) > 2: out.append(g)
    return V[idx], out

def lathe(prof, seg=20, a0=0., a1=TAU, close=True):
    """prof: [(radius, y)...] bottom to top"""
    seg = max(6, int(seg * DETAIL[0]))
    full = abs(a1 - a0 - TAU) < 1e-6; m = seg if full else seg + 1; V = [(r * math.sin(a0 + (a1 - a0) * i / seg), y, r * math.cos(a0 + (a1 - a0) * i / seg)) for r, y in prof for i in range(m)]; F = []
    for j in range(len(prof) - 1):
        for i in range(seg):
            a, b = j * m + i, j * m + (i + 1) % m; F.append([a, b, b + m, a + m])
    if close and full:
        if prof[0][0] > 1e-5: F.append(list(range(m))[::-1])
        if prof[-1][0] > 1e-5: F.append([(len(prof) - 1) * m + i for i in range(m)])
    return weld(np.array(V, float), F)

def cyl(r1, r2, h, seg=16, bevel=None):
    """r1 top radius, r2 bottom radius, with softened rims"""
    b = min(r1 or 9, r2 or 9, h) * .18 if bevel is None else bevel; p = []
    p += [(max(0, r2 - b), -h / 2), (r2, -h / 2 + b)] if b and r2 > 1e-4 else [(r2, -h / 2)]
    p += [(r1, h / 2 - b), (max(0, r1 - b), h / 2)] if b and r1 > 1e-4 else [(r1, h / 2)]
    return lathe(p, seg)

def sph(r, sx=1, sy=1, sz=1, seg=16):
    n = max(4, int(seg * DETAIL[0]) * 5 // 8); V, F = lathe([(r * math.sin(PI * i / n), -r * math.cos(PI * i / n)) for i in range(n + 1)], seg, close=False); return V * [sx, sy, sz], F

def tor(R, t, arc=TAU, seg=28, side=8, a0=0):
    pts = [(R * math.cos(a0 + arc * i / seg), R * math.sin(a0 + arc * i / seg), 0) for i in range(seg + 1)]; return tube(pts, t, side=side, closed=abs(arc - TAU) < 1e-6)

def smooth(pts, n):
    """Catmull-Rom through pts"""
    P = [np.array(p, float) for p in pts]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; out = []; m = len(P) - 3
    for i in range(n + 1):
        u = i / n * m; k = min(int(u), m - 1); t = u - k; a, b, c, d = P[k:k + 4]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out

def tube(pts, r, side=8, closed=False, cap=True, flat=1.0):
    """r: number or function of 0..1"""
    side = max(4 if side > 4 else 3, int(side * DETAIL[0])); step = 2 if DETAIL[0] < .6 and len(pts) > 10 else 1; pts = [*pts[:-1][::step], pts[-1]]
    P = [np.array(p, float) for p in pts]
    if closed: P = P[:-1]
    n = len(P); rad = r if callable(r) else (lambda u: r); V, F = [], []; up = None
    for i in range(n):
        t = (P[(i + 1) % n] - P[i - 1]) if closed else (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]); t = t / (np.linalg.norm(t) + 1e-9)
        if up is None: up = np.array([0, 1, 0.]) if abs(t[1]) < .9 else np.array([1., 0, 0])
        up = up - t * up.dot(t); up /= np.linalg.norm(up) + 1e-9; s = np.cross(t, up); R = rad(i / max(1, n - 1))
        for j in range(side): a = TAU * j / side; V.append(P[i] + (s * math.cos(a) + up * math.sin(a) * flat) * R)
    for i in range(n if closed else n - 1):
        for j in range(side): a, b = i * side + j, i * side + (j + 1) % side; c = ((i + 1) % n) * side; F.append([a, c + j, c + (j + 1) % side, b])
    if cap and not closed: F += [list(range(side)), [(n - 1) * side + j for j in range(side)][::-1]]
    F = [f[::-1] for f in F]; return np.array(V), F

def prism(pts, depth, bevel=0):
    """Extrude a 2D outline (counter-clockwise, x-y) along z, centred"""
    n = len(pts); P = np.array(pts, float); c = P.mean(0)
    def ring(z, inset): return [(*(p + (c - p) / (np.linalg.norm(c - p) + 1e-9) * inset), z) for p in P]
    rings = [ring(-depth / 2, bevel), ring(-depth / 2 + bevel, 0), ring(depth / 2 - bevel, 0), ring(depth / 2, bevel)] if bevel else [ring(-depth / 2, 0), ring(depth / 2, 0)]
    V = [v for g in rings for v in g]; F = [list(range(n))[::-1], [(len(rings) - 1) * n + i for i in range(n)]]
    for k in range(len(rings) - 1): F += [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for i in range(n)]
    return np.array(V), F

def _obj(V, F, name="tmp"):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], F); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def _take(o):
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); me = e.to_mesh(); V = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get("co", V); F = [list(p.vertices) for p in me.polygons]; e.to_mesh_clear()
    me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return V.reshape(-1, 3), F

def clay(parts, voxel=.03, tris=900, smoothing=8, noise=0, scale=1.):
    """Fuse overlapping shapes into one soft sculpted form: voxel remesh, relax, then reduce."""
    V, F = [], []
    for v, f in parts: o = sum(map(len, V)); V.append(v); F += [[i + o for i in q] for q in f]
    o = _obj(np.concatenate(V), F); m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = voxel; s = o.modifiers.new("s", "SMOOTH"); s.factor = .5; s.iterations = smoothing
    if noise: t = bpy.data.textures.new("n", "CLOUDS"); t.noise_scale = scale; d = o.modifiers.new("d", "DISPLACE"); d.texture = t; d.strength = noise
    v, f = _take(o); n = sum(len(q) - 2 for q in f); tris *= DETAIL[0]
    if n > tris: o = _obj(v, f); d = o.modifiers.new("d", "DECIMATE"); d.ratio = tris / n; v, f = _take(o)
    return v, f

def subsurf(vf, levels=1):
    o = _obj(*vf); m = o.modifiers.new("s", "SUBSURF"); m.levels = levels; return _take(o)

def moved(vf, x=0, y=0, z=0, rx=0, ry=0, rz=0, sx=1, sy=1, sz=1):
    M = np.array(xf(x, y, z, rx, ry, rz, sx, sy, sz)); return vf[0] @ M[:3, :3].T + M[:3, 3], vf[1]

def xf(x=0, y=0, z=0, rx=0, ry=0, rz=0, sx=1, sy=1, sz=1):
    R = Matrix.Rotation(rx, 4, "X") @ Matrix.Rotation(ry, 4, "Y") @ Matrix.Rotation(rz, 4, "Z"); return Matrix.Translation((x, y, z)) @ R @ Matrix.Diagonal((sx, sy, sz, 1))


class Kit:
    """Collects coloured pieces, then build() makes one Blender object with baked contact shading."""
    def __init__(s): s.V, s.F, s.C, s.M, s.n, s.base = [], [], [], [], 0, Matrix()
    def at(s, x=0, y=0, z=0, ry=0, k=1): s.base = xf(x, y, z, 0, ry, 0, k, k, k); return s
    def add(s, vf, color, x=0, y=0, z=0, rx=0, ry=0, rz=0, sx=1, sy=1, sz=1, mat="matte"):
        """color: hex, or a function of the piece's own point giving a colour"""
        V, F = vf; M = np.array(s.base @ xf(x, y, z, rx, ry, rz, sx, sy, sz)); P = V @ M[:3, :3].T + M[:3, 3]
        C = np.array([lin(color(p)) for p in V]) if callable(color) else np.tile(lin(color), (len(V), 1))
        if np.linalg.det(M[:3, :3]) < 0: F = [f[::-1] for f in F]
        s.V.append(P); s.C.append(C); s.F += [[i + s.n for i in f] for f in F]; s.M += [MATS.index(mat)] * len(F); s.n += len(V); return s
    lod = False      # scenery: spend triangles by size, so small things stay cheap
    def sg(s, seg, r): return min(seg, max(6, int(6 + r * 24))) if s.lod else seg
    def sd(s, side, r): return min(side, max(3, int(3 + r * 34))) if s.lod else side
    def box(s, w, h, d, c, *a, r=None, k=1, **m): return s.add(plain(w, h, d) if s.lod and k == 1 and min(w, h, d) < .2 else rbox(w, h, d, r, k), c, *a, **m)
    def cyl(s, r1, r2, h, c, *a, seg=16, bevel=None, **m): return s.add(cyl(r1, r2, h, s.sg(seg, max(r1, r2)), 0 if s.lod and max(r1, r2) < .16 and bevel is None else bevel), c, *a, **m)
    def cone(s, r, h, c, *a, seg=16, **m): return s.add(cyl(0, r, h, s.sg(seg, r), 0 if s.lod and r < .16 else None), c, *a, **m)
    def sph(s, r, c, x=0, y=0, z=0, sx=1, sy=1, sz=1, seg=16, **m): return s.add(sph(r, sx, sy, sz, s.sg(seg, r)), c, x, y, z, **m)
    def tor(s, R, t, c, *a, arc=TAU, seg=28, side=8, **m): return s.add(tor(R, t, arc, s.sg(seg, R), s.sd(side, t)), c, *a, **m)
    def tube(s, pts, r, c, n=16, side=8, flat=1., **m): q = r(.3) if callable(r) else r; return s.add(tube(smooth(pts, max(1, min(n, int(n * .75) + 1)) if s.lod else n), r, s.sd(side, q), flat=flat), c, **m)
    def clay(s, parts, c, *a, voxel=.03, tris=900, smoothing=8, noise=0, scale=1., **m): return s.add(clay(parts, voxel, tris, smoothing, noise, scale), c, *a, **m)

    def build(s, name, sharp=42, ao=24, reach=1.2, floor=True, strength=.75):
        V = np.concatenate(s.V); C = np.concatenate(s.C); B = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1)
        me = bpy.data.meshes.new(name); me.from_pydata(B.tolist(), [], s.F); used = sorted(set(s.M)); [me.materials.append(material(MATS[i])) for i in used]; me.polygons.foreach_set("material_index", [used.index(i) for i in s.M]); me.polygons.foreach_set("use_smooth", [True] * len(s.F)); me.update()
        me.set_sharp_from_angle(angle=math.radians(sharp)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.keep_sharp = True; dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = m2; bpy.data.meshes.remove(me); me = m2; me.name = name
        n = len(me.loops); vi = np.zeros(n, int); me.loops.foreach_get("vertex_index", vi); N = np.zeros(n * 3); me.corner_normals.foreach_get("vector", N); N = N.reshape(-1, 3); col = C[vi]
        if ao: col = col * shade(B, s.F, B[vi], N, vi, ao, reach, floor, strength)[:, None]
        a = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER"); a.data.foreach_set("color", np.column_stack([col, np.ones(n)]).ravel()); me.color_attributes.active_color = a; me.color_attributes.render_color_index = 0
        return o

_dirs = {}
def shade(B, F, P, N, vi, rays, reach, floor, strength):
    """Ambient occlusion per corner. Nearby surfaces darken; the ground counts too."""
    tree = BVHTree.FromPolygons(B.tolist(), F); key = np.column_stack([vi, np.round(N * 4).astype(int)]); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); out = np.ones(len(first)); r = np.random.default_rng(1)
    d = r.normal(size=(rays, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
    for q, i in enumerate(first):
        n = N[i]; p = P[i] + n * .012 * max(.4, reach); D = d * np.sign(d @ n)[:, None] + n * .35; D /= np.linalg.norm(D, axis=1)[:, None]; hit = 0.; pv = Vector(p)
        for k in range(rays):
            dist = tree.ray_cast(pv, Vector(D[k]), reach)[3]
            if floor and D[k][2] < -1e-3 and p[2] > 0: g = p[2] / -D[k][2]; dist = g if dist is None or g < dist else dist
            if dist is not None and dist < reach: hit += 1 - dist / reach
        out[q] = 1 - strength * hit / rays * 1.25
    return np.clip(out[inv], .22, 1)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def export(path, names=None):
    for o in bpy.data.objects: o.select_set(names is None or o.name in names)
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", use_selection=True, export_yup=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_texcoords=False, export_materials="EXPORT", export_animations=False, export_apply=False)
