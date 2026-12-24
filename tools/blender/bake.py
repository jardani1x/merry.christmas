#!/usr/bin/env python3
"""Lights the finished village in Cycles. Two jobs:
  bake   : what the lamps and the evening sky do to the ground, saved as two images the website multiplies in
  render : a beauty shot from any camera
  python bake.py layout.json models/village.blend OUT bake [size samples]
  render also accepts "portrait" in its place, which seats the family in the sleigh
  python bake.py layout.json models/village.blend OUT.png render x y z  tx ty tz  [lens w h samples]"""
import json, math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from kit import *

A = sys.argv; L = json.loads(pathlib.Path(A[1]).read_text()); bpy.ops.wm.open_mainfile(filepath=A[2]); sc = bpy.context.scene; O = bpy.data.objects; AX = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
def put(name, *t): o = O[name].copy(); o.matrix_world = AX @ xf(*t) @ AX.inverted(); sc.collection.objects.link(o); o.hide_render = False; return o
def local(o, x, z): s, c = math.sin(o.get("ry", 0)), math.cos(o.get("ry", 0)); return o["x"] + x * c + z * s, o["z"] - x * s + z * c
def lamp(x, y, z, col, watts, size=.25): l = bpy.data.lights.new("l", "POINT"); l.color = lin(col); l.energy = watts; l.shadow_soft_size = size; o = O.new("lamp", l); o.location = (x, -z, y); sc.collection.objects.link(o); return o

for o in O: o.hide_render = not o.name.startswith("v_")
for i, t in enumerate(L["TREES"]): put("n_trunk", t["x"], 0, t["z"], 0, i * 1.7, 0, t["h"], t["h"], t["h"])
for p in L["plants"]: put(["n_palm", "n_round", "n_fir"][p["kind"]], p["x"], 0, p["z"], 0, p["yaw"], 0, p["k"], p["k"], p["k"])
C, F, T = L["CAROUSEL"], L["FERRIS"], L["TRAIN"]; put("r_carousel", C["x"], 0, C["z"]); put("r_wheel", F["x"], F["cy"], F["z"], 0, F["ry"])
for i in range(16): a = i / 16 * TAU; r = 5.5 if i % 2 else 3.9; put("r_deer", C["x"] + math.cos(a) * r, 1.9 + .4 * math.sin(i * 1.9), C["z"] + math.sin(a) * r, 0, -a)
for i in range(F["n"]): a = i / F["n"] * TAU; u = math.cos(a) * F["r"]; put("r_cabin", F["x"] + u * math.cos(F["ry"]), F["cy"] + math.sin(a) * F["r"], F["z"] - u * math.sin(F["ry"]), 0, F["ry"])
for i, n in enumerate(("r_engine", "r_wagon0", "r_wagon1", "r_wagon2", "r_wagon3")): a = T["stop"] - i * .235; put(n, T["x"] + math.cos(a) * T["r"], 0, T["z"] + math.sin(a) * T["r"], 0, -a)
X = L["XMAS_TREE"]; put("r_star", X["x"], X["h"] + 1, X["z"])

W = "#ffb060"
for s in L["STALLS"]: x, z = local(s, 0, 2.3); lamp(x, 2.35, z, W, 95); x, z = local(s, 0, .2); lamp(x, 2.5, z, W, 45)
for x, z in L["LAMPS"]: lamp(x, 4.0, z, "#ffbe70", 120, .3)
for i in range(9): a = i / 9 * TAU; lamp(X["x"] + math.cos(a) * 6.2, 1.8 + (i % 3) * 2.6, X["z"] + math.sin(a) * 6.2, "#ffc060", 70, .5)
for i in range(6): a = i / 6 * TAU; lamp(C["x"] + math.cos(a) * 6.6, 5.4, C["z"] + math.sin(a) * 6.6, "#ff86bc" if i % 2 else "#ffc27a", 100, .4)
K = L["RINK"]; [lamp(K["x"] + math.cos(i / 8 * TAU + .2) * (K["rx"] + .5), 5, K["z"] + math.sin(i / 8 * TAU + .2) * (K["rz"] + .5), ["#8fd4ff", "#ffffff", "#ffb0d8", "#a8ffd0"][i % 4], 80, .4) for i in range(8)]
for q, c in ((-3.6, "#ff5fd0"), (-1.2, "#5ff0ff"), (1.2, "#ffd05f"), (3.6, "#ff5fd0")): x, z = local(L["STAGE"], q, 4.4); lamp(x, 5.6, z, c, 190, .4)
P = L["SPALLIERA"]; [lamp(P["x"] + s * x, y, P["z"] + 2.2, c, w, .6) for s in (-1, 1) for x, y, c, w in ((4.4, 3, "#ffe2b0", 120), (7.6, 9, "#ffd090", 160), (11, 4, "#ffc0a0", 110), (14, 7, "#c8ffd8", 110), (17, 3, "#c0dcff", 90))]; [lamp(P["x"], 8.5, P["z"] + 1 - i * 2.6, "#ffe6c0", 90, .5) for i in range(5)]
U = L["TUNNEL"]; [lamp(x, 2.6, U["z"], "#ff3a20", 80, 1.) for x in np.linspace(U["x0"], U["x1"], 8)]
for i, t in enumerate(L["TREES"][:12]): [lamp(t["x"] + math.cos(a) * (t["h"] * .1 + 2.4), .7, t["z"] + math.sin(a) * (t["h"] * .1 + 2.4), ["#6a48ff", "#c03ae0", "#3a6aff"][(i + j) % 3], 60, .3) for j, a in enumerate(np.linspace(0, TAU, 6)[:5])]
G = L["GLOBE"]; [lamp(G["x"] + math.cos(a) * 5.8, 1.7, G["z"] + math.sin(a) * 5.8, "#bfe4ff", 45) for a in np.linspace(0, TAU, 7)[:6]]; H = L["HOUSE"]
for x in (-3.4, 0, 3.4): a, b = local(H, x, 4.0); lamp(a, 2.6, b, W, 70); a, b = local(L["MISSION"], x * .9, 4.2); lamp(a, 4.6, b, "#fff0dc", 120, .5)
M = L["MERLION"]; [lamp(M["x"] + math.cos(a) * 3.6, .8, M["z"] + math.sin(a) * 3.6, "#8fe6ff", 75) for a in np.linspace(0, TAU, 7)[:6]]; [lamp(F["x"] + x, 3, F["z"] + 4, c, 130, .5) for x, c in ((-5, "#ffb0e0"), (3, "#ffd890"))]
lamps = [o for o in O if o.name.startswith("lamp")]
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True; bg = world.node_tree.nodes["Background"]; sun = bpy.data.lights.new("moon", "SUN"); sun.angle = .05; so = O.new("moon", sun); so.rotation_euler = Vector((60, 70, -90)).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(so)
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 2; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False; sc.view_settings.view_transform = "AgX"
B = L["BOUNDS"]; w, h = B["x1"] - B["x0"], B["z1"] - B["z0"]
me = bpy.data.meshes.new("ground"); me.from_pydata([(B["x0"], -B["z0"], 0), (B["x1"], -B["z0"], 0), (B["x1"], -B["z1"], 0), (B["x0"], -B["z1"], 0)], [], [(3, 2, 1, 0)]); uv = me.uv_layers.new(name="UV"); [setattr(uv.data[i], "uv", p) for i, p in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; ground = O.new("ground", me); sc.collection.objects.link(ground)
gm = bpy.data.materials.new("g"); gm.use_nodes = True; N = gm.node_tree.nodes; me.materials.append(gm); bs = N["Principled BSDF"]; bs.inputs["Base Color"].default_value = (.32, .29, .38, 1); bs.inputs["Roughness"].default_value = .8

if A[4] == "bake":
    import cv2
    size, samples = (int(A[5]), int(A[6])) if len(A) > 6 else (2048, 48); out = pathlib.Path(A[3]); out.mkdir(exist_ok=True, parents=True); img = bpy.data.images.new("b", size, round(size * h / w), float_buffer=True); node = N.new("ShaderNodeTexImage"); node.image = img; N.active = node; sc.cycles.samples = samples; b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 2; bpy.context.view_layer.objects.active = ground
    for o in O: o.select_set(o is ground)
    def bake():
        bpy.ops.object.bake(type="DIFFUSE"); p = np.zeros(size * img.size[1] * 4, np.float32); img.pixels.foreach_get(p); return p.reshape(img.size[1], size, 4)[::-1, :, :3].copy()
    bg.inputs[1].default_value = 0; sun.energy = 0; a = bake(); a = cv2.GaussianBlur(cv2.medianBlur(cv2.medianBlur(a, 5), 5), (0, 0), 1.4); peak = float(np.percentile(a, 99.7)); cv2.imwrite(str(out / "ground_lamps.jpg"), cv2.cvtColor((np.sqrt(np.clip(a / peak, 0, 1)) * 255 + .5).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 86])
    [setattr(o, "hide_render", True) for o in lamps]; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .62; sun.energy = .38 * math.pi / .69 / 1.; a = bake().mean(2); a = cv2.bilateralFilter(cv2.medianBlur(a, 3), 5, .2, 2.); top = float(np.percentile(a, 97)); cv2.imwrite(str(out / "ground_sky.jpg"), (np.clip(a / top, 0, 1) * 255 + .5).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86]); print("peak", peak, "open sky", top)
else:
    if A[4] == "portrait":
        import people; M = L["MISSION"]
        for who, x, y, z, tilt, pose in (("dad", .5, .86, -.25, .03, dict(armR=(-.45, 0, -.1), armL=(-1.0, 0, -.25))), ("mum", -1.45, .86, -.25, -.03, dict(armR=(-.45, 0, -.1), armL=(-.45, 0, .1))), ("girl", -.52, .9, -.2, 0, dict(armR=(-.45, 0, -.1), armL=(-2.7, 0, .35))), ("boy", 1.02, .98, .16, -.06, dict(armR=(-1.9, 0, -.45), armL=(-.5, 0, .12)))):
            s = people.FAMILY[who]; people.FAMILY[who] = s * 1.12; px, pz = local(M, x, z); [setattr(o, "hide_render", False) for o in people.assemble(who, px, pz, M["ry"] , y - .62 * s, dict(legL=-1.45, legR=-1.45, head=(-.05, 0, tilt), **pose))]
    v = [float(q) for q in A[5:]]; cam = O.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; p, t = v[:3], v[3:6]; cam.location = (p[0], -p[2], p[1]); cam.rotation_euler = (Vector((t[0], -t[2], t[1])) - cam.location).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = v[6] if len(v) > 6 else 32
    sc.render.resolution_x, sc.render.resolution_y, sc.cycles.samples = (int(v[7]), int(v[8]), int(v[9])) if len(v) > 9 else (960, 600, 24); sc.cycles.use_denoising = True; bg.inputs[0].default_value = (*lin("#5a63c8"), 1); bg.inputs[1].default_value = .55; sun.energy = .5; sun.color = lin("#c9d2ff"); sc.render.filepath = A[3]; bpy.ops.render.render(write_still=True)
