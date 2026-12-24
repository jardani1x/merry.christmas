"""Everyone who walks about: the crowd's shared body parts, and the family as four cartoon figures.
Rig points match js/people.js: hips y=.74 x=±.12, shoulders y=1.36 x=±.27, head centre y=1.77."""
from kit import *

W = "#ffffff"; INK = "#17121c"

def face(k, skin, smile="soft", brows=None, r=.3, lash=False, blush="#ff8f86", tint=False):
    """Round head with cheeks, ears, a button nose, shiny eyes and a mouth. Faces +z."""
    k.clay([sph(r, 1, .98, .94, 22), *[moved(sph(r * .5, seg=14), s * r * .38, -r * .28, r * .36) for s in (-1, 1)], moved(sph(r * .42, seg=12), 0, -r * .55, r * .3)], skin, voxel=.022, tris=1300 if tint else 1500, smoothing=10, mat="skin")
    for s in (-1, 1): k.sph(.062, skin, s * r * .97, -.02, -.01, .55, 1, .8, 10, mat="skin")
    k.sph(.03, skin if tint else mix(skin, "#e08a70", .25), 0, -.035, r * .985, 1, .8, .8, 10, mat="skin")
    for s in (-1, 1):
        k.sph(.04, INK, s * .108, .035, r * .895, .85, 1.25, .5, 14, mat="gloss")
        if not tint: k.sph(.012, W, s * .108 + .013, .056, r * .895 + .021, seg=8, mat="glow")
        k.sph(.052, mix(skin, blush, .55) if not tint else "#ffb4aa", s * .182, -.062, r * .80, 1, .62, .32, 12, mat="skin")
        if brows: k.tube([(s * .06, .118, r * .925), (s * .11, .132, r * .885), (s * .158, .113, r * .81)], lambda u: .0105, brows, 6, 6)
        if lash: k.tube([(s * .135, .07, r * .868), (s * .168, .092, r * .815)], .007, INK, 3, 5)
    z = r * .955
    if smile == "grin":                                               # open laugh with teeth
        k.add(prism([(math.cos(a) * .082, math.sin(a) * .075) for a in np.linspace(PI, TAU, 13)], .03, .006), "#7a1f2b", 0, -.082, z - .008, .12); k.box(.128, .026, .02, W, 0, -.095, z + .004, .12, r=.008, mat="gloss")
    elif smile == "smile": k.tube([(-.082, -.083, z - .022), (-.04, -.112, z), (0, -.12, z + .003), (.04, -.112, z), (.082, -.083, z - .022)], .0098, "#8a2f35", 10, 6)
    else: k.tube([(-.045, -.1, z - .004), (0, -.112, z + .002), (.045, -.1, z - .004)], .0098, "#a8434a", 8, 6)
    return k

def glasses(k, col, lens=None, r=.082, y=.03, z=.295, t=.0085, mat="gloss"):
    for s in (-1, 1):
        k.tor(r, t, col, s * .108, y, z, 0, s * .22, 0, seg=24, side=6, mat=mat)
        if lens: k.cyl(r * .96, r * .96, .004, lens, s * .108, y, z - .003, PI / 2, 0, -s * .22, seg=20, bevel=0, mat="gloss")
        k.tube([(s * .186, y + .015, z - .012), (s * .285, y + .02, z - .12), (s * .305, y + .005, -.02)], t * .8, col, 6, 5, mat=mat)
    k.tube([(-.03, y + .012, z + .004), (0, y + .024, z + .012), (.03, y + .012, z + .004)], t * .9, col, 5, 5, mat=mat); return k

def strands(n, a0, a1, top, bottom, r, thick, wave=0, tip=.35):
    """Locks of hair hanging from the crown; angles from +z, clockwise from above"""
    out = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / max(1, n - 1); s, c = math.sin(a), math.cos(a); b = bottom(a) if callable(bottom) else bottom; w = wave * (1 if i % 2 else -1)
        out.append(tube(smooth([(s * r * .30, top, c * r * .30), (s * r * .88, top - .07, c * r * .88), (s * r * 1.03, (top + b) / 2 - .02, c * r * 1.03), (s * (r * 1.02 + w), b, c * (r * 1.02 + w))], 9), lambda u: thick * (tip + (1 - tip) * math.sin(PI * min(1, u * .85 + .18)) ** .6), 7))
    return out
shell = lambda r, y=.055, z=-.078, cut=None: moved(sph(r, 1.0, .98, 1.0, 22), 0, y, z)          # solid: the face pokes out of the front

def cap(k, col, dark, badge=None):
    k.add(lathe([(.345, .06), (.352, .10), (.343, .18), (.30, .275), (.20, .345), (.07, .378), (0, .382)], 26, close=False), col, 0, .005, -.012, -.08); k.tor(.347, .012, dark, 0, .077, -.016, PI / 2 - .08, seg=28, side=6); k.sph(.024, dark, 0, .385, -.04, 1, .6, 1, 10)
    for i in range(6): a = i / 6 * TAU + PI / 6; k.tube([(math.sin(a) * .348, .09, math.cos(a) * .348 - .015), (math.sin(a) * .30, .28, math.cos(a) * .30 - .03), (0, .387, -.04)], .0045, dark, 7, 4)
    V, F = sph(.27, 1.02, .07, 1.05, 22); V = V.copy(); V[:, 1] -= .30 * V[:, 0] ** 2; k.add((V, F), col, 0, .088, .30, .13)     # curved peak
    if badge: k.sph(.02, badge, 0, .2, .318, 1, 1.15, .35, 10)
    return k

def torso(k, col, dark, hem=.34, neck=None, puff=1., mat="matte"):
    k.add(lathe([(hem * .9, .64), (hem, .665), (hem * .98, .74), (.272 * puff, .98), (.255 * puff, 1.2), (.235 * puff, 1.34), (.16, 1.44), (.10, 1.475), (.09, 1.50)], 22), col, sz=.84, mat=mat); k.tor(hem * .975, .014, dark, 0, .675, 0, PI / 2, sy=.84, seg=26, side=6)
    k.tor(.115, .026, neck or dark, 0, 1.472, 0, PI / 2, sy=.9, seg=20, side=8); return k

def arm(k, sleeve, skin, length=.5, dark=None, s=1):
    """Hangs from the shoulder at the origin"""
    if length < .4: k.add(lathe([(.052, -.45), (.062, -.3), (.066, -.1), (.05, 0)], 12), skin, mat="skin")
    k.add(lathe([(.082 if length < .4 else .062, -length), (.09 if length < .4 else .078, -length + .02), (.098, -.14), (.092, -.02), (.05, .055), (0, .068)], 14), sleeve)
    if dark: k.tor(.074 if length > .4 else .086, .013, dark, 0, -length + .012, 0, PI / 2, seg=16, side=6)
    k.clay([moved(sph(.07, .8, 1.05, .95, 12), 0, -.545, .005), moved(sph(.032, 1, 1.5, 1, 9), -s * .045, -.52, .05)], skin, voxel=.014, tris=240, smoothing=5, mat="skin"); return k

def leg(k, cloth, shoe, sole="#ffffff", bare=None, dark=None):
    if bare: k.add(lathe([(.06, -.6), (.068, -.45), (.075, -.2)], 12), bare, mat="skin"); k.add(lathe([(.112, -.30), (.118, -.285), (.118, 0), (.07, .05)], 14), cloth)
    else: k.add(lathe([(.086, -.6), (.094, -.585), (.105, -.3), (.122, 0), (.07, .06)], 14), cloth)
    k.clay([moved(sph(.09, .95, .72, 1.05, 12), 0, -.645, -.005), moved(sph(.082, 1, .62, 1.25, 12), 0, -.662, .085)], shoe, voxel=.017, tris=300, smoothing=5); k.box(.165, .032, .285, sole, 0, -.712, .038, r=.015); k.tube([(-.05, -.6, .075), (0, -.588, .09), (.05, -.6, .075)], .009, sole, 4, 5); return k


# ------------------------------------------------------------------ the crowd (white parts are tinted in the browser)
def crowd():
    DETAIL[0] = .4; out = []; b = lambda k, n: out.append(k.build(n, floor=False, reach=.5, strength=.6))
    k = Kit(); torso(k, W, "#d9d9d9", puff=1.02); [k.sph(.021, "#fff2c4", 0, y, z, 1, 1, .5, 8) for y, z in ((1.3, .205), (1.14, .222), (.98, .235), (.82, .262))]; k.tor(.15, .055, "#fff4e2", 0, 1.475, 0, PI / 2, seg=18, side=8); b(k, "p_torso")
    b(face(Kit(), W, "smile", tint=True), "p_head"); b(face(Kit(), W, "grin", tint=True), "p_head2")
    fringe = lambda n, y, th=.05: strands(n, -.95, .95, .31, lambda a: y + .07 * abs(a), .31, th)
    b(Kit().clay([shell(.335), *fringe(7, .13), *strands(9, 1.2, TAU - 1.2, .3, -.03, .31, .055)], W, voxel=.02, tris=1100, smoothing=4), "p_hair")
    b(Kit().clay([shell(.34), *fringe(7, .12), *strands(13, 1.0, TAU - 1.0, .3, -.27, .325, .06)], W, voxel=.022, tris=1300, smoothing=5), "p_bob")
    b(Kit().clay([shell(.335), *fringe(6, .13), *strands(9, 1.2, TAU - 1.2, .3, -.02, .31, .05), tube(smooth([(0, .12, -.31), (0, .13, -.43), (0, -.08, -.5), (.02, -.34, -.43)], 10), lambda u: .085 * (1 - u * .72), 10)], W, voxel=.022, tris=1300, smoothing=5), "p_tail")
    b(arm(Kit(), W, "#f2c6a0", dark="#e4e4e4"), "p_arm"); b(leg(Kit(), W, "#4a3440", "#f3ead8"), "p_leg")
    k = Kit(); k.add(tube(smooth([(0, .13, -.02), (0, .34, -.02), (.02, .52, -.08), (.12, .60, -.17), (.22, .5, -.24)], 12), lambda u: .30 * (1 - u) ** .75 + .035, 16), "#e01f2c"); k.add(tube([(math.cos(a) * .315, .12, math.sin(a) * .31 - .02) for a in np.linspace(0, TAU, 25)], .072, 9, closed=True), W, mat="snow"); k.sph(.092, W, .225, .46, -.25, seg=12, mat="snow"); b(k, "p_santa")
    k = Kit(); k.tor(.325, .02, "#e01f2c", 0, .02, 0, arc=PI, seg=18, side=7)
    for s in (-1, 1): k.tube([(s * .14, .3, 0), (s * .2, .48, .02), (s * .28, .62, .01), (s * .27, .74, .03)], lambda u: .032 * (1 - u * .5), "#9a6236", 9, 7).tube([(s * .215, .5, .02), (s * .33, .53, .03), (s * .4, .62, .03)], lambda u: .024 * (1 - u * .5), "#9a6236", 6, 6).sph(.05, "#d6a679", s * .235, .27, 0, .6, 1.3, .5, 10)
    b(k, "p_antlers")
    k = Kit().box(.34, .3, .3, W, 0, -.16, 0, r=.02, mat="gloss").box(.35, .31, .065, "#ffd23f", 0, -.16, 0, r=.01, mat="gloss").box(.065, .31, .31, "#ffd23f", 0, -.16, 0, r=.01, mat="gloss"); [k.tor(.055, .02, "#ffd23f", s * .055, .02, 0, 0, 0, s * .5, seg=12, side=6, sy=.7, mat="gloss") for s in (-1, 1)]; b(k, "p_gift")
    b(Kit().sph(.34, W, 0, 1.55, 0, 1, 1.18, 1, 22, mat="gloss").cone(.04, .06, W, 0, 1.13, 0, seg=8).tube([(0, 1.12, 0), (.03, .7, .02), (-.02, .35, 0), (0, 0, 0)], .006, "#f4f4f4", 10, 4), "p_balloon")
    b(Kit().add(lathe([(.062, -.05), (.066, -.04), (.088, .16), (.094, .165), (.094, .18), (.08, .185)], 16), W).sph(.085, "#fffaf0", 0, .185, 0, 1, .7, 1, 12, mat="snow").tube([(.02, .2, 0), (.06, .36, .02)], .01, "#e8303c", 3, 6), "p_cup")
    k = Kit(); path = smooth([(0, -.12, 0), (0, .3, 0), (0, .66, 0), (.05, .8, 0), (.14, .82, 0), (.2, .72, 0)], 22); [k.add(tube(path[i:i + 2], .042, 10), "#e8202f" if i % 4 < 2 else W, mat="gloss") for i in range(22)]; b(k, "p_cane")
    DETAIL[0] = 1.; return out


# ------------------------------------------------------------------ the family, dressed as in their Christmas photo
SKIN = "#f3c9a5"; HAIR = "#17131a"

def family():
    out = []; b = lambda k, n, **q: out.append(k.build(n, floor=False, reach=.45, strength=.62, **q))
    # Dad: black cap, round glasses, black tee, backpack
    k = face(Kit(), SKIN, "smile", HAIR); k.clay([shell(.312, .0, -.05), *strands(11, 1.35, TAU - 1.35, .1, -.1, .3, .045)], HAIR, voxel=.02, tris=900, smoothing=4); [k.box(.03, .11, .05, HAIR, s * .288, -.02, .05, r=.012) for s in (-1, 1)]; cap(k, "#1d1c22", "#33313a", "#f2f2f2"); glasses(k, "#8d8590", None, .088, t=.0095, mat="metal"); b(k, "dad_head")
    k = torso(Kit(), "#24232a", "#34323c", neck="#24232a"); k.add(lathe([(.082, 1.44), (.088, 1.56)], 12), SKIN, mat="skin")
    for s in (-1, 1): k.tube([(s * .15, 1.40, -.2), (s * .165, 1.462, -.06), (s * .165, 1.42, .1), (s * .17, 1.22, .21), (s * .185, .98, .215), (s * .215, .88, .08)], .034, "#4b4955", 16, 8, flat=.45); k.box(.07, .035, .02, "#8b8794", s * .172, 1.18, .235, .1, r=.008, mat="metal")
    k.box(.44, .58, .2, "#2f2d37", 0, 1.13, -.3, r=.09, k=3).box(.34, .24, .1, "#3b3945", 0, .98, -.42, r=.045, k=2).tor(.05, .012, "#4b4955", 0, 1.44, -.29, seg=12, side=6); b(k, "dad_torso")
    for s, n in ((-1, "R"), (1, "L")): b(arm(Kit(), "#24232a", SKIN, .25, "#34323c", s), "dad_arm" + n)
    b(leg(Kit(), "#3d4048", "#f1f1f4", "#ffffff"), "dad_leg")
    # Mum: cream cap, clear glasses with a green glint, bob that fades to ash, royal blue tee, crossbody bag
    fade = lambda p: mix("#4a3428", "#b9a899", min(1, max(0, (.10 - p[1]) / .34))); k = face(Kit(), SKIN, "soft", "#5a4034", lash=True); k.clay([shell(.318, .0, -.052), *strands(17, .95, TAU - .95, .12, -.31, .318, .062, .012, .7), *strands(6, -.7, .7, .13, lambda a: .098, .292, .03)], fade, voxel=.02, tris=1900, smoothing=5); cap(k, "#efe6d4", "#d8ccb4", "#2a2f4a"); glasses(k, "#e9dfd3", None, .09, t=.0105); [k.tube([(s * .108 - .05, .075, .318 - .0 * s), (s * .108 - .015, .098, .318)], .006, "#7fe0b0", 4, 5, mat="glow") for s in (-1, 1)]; b(k, "mum_head")
    k = torso(Kit(), "#1f49e0", "#1838b8", hem=.37, puff=1.06); k.add(lathe([(.08, 1.44), (.085, 1.56)], 12), SKIN, mat="skin"); k.tube([(-.155, 1.40, -.17), (-.175, 1.468, 0), (-.13, 1.36, .19), (.02, 1.1, .262), (.2, .86, .25), (.33, .76, .06)], .033, "#1d1c22", 18, 8, flat=.4).tube([(-.155, 1.40, -.17), (-.02, 1.15, -.262), (.2, .88, -.25), (.33, .76, -.02)], .033, "#1d1c22", 12, 8, flat=.4).box(.13, .24, .3, "#26252d", .37, .68, .02, r=.05, k=2).box(.02, .03, .2, "#a9a4b2", .437, .74, .02, r=.008, mat="metal"); b(k, "mum_torso")
    for s, n in ((-1, "R"), (1, "L")): b(arm(Kit(), "#1f49e0", SKIN, .33, "#1838b8", s), "mum_arm" + n)
    b(leg(Kit(), "#2c2f3d", "#f4efe6", "#ffffff"), "mum_leg")
    # Big sister: long black hair, straight fringe, side ponytail with a green scrunchie, clear glasses, pale top
    k = face(Kit(), SKIN, "soft", None, lash=True); k.clay([shell(.338), *strands(11, -.92, .92, .31, lambda a: .098 + .0 * abs(a), .318, .042, 0, .8), *strands(13, 1.15, TAU - 1.15, .3, -.14, .32, .06)], HAIR, voxel=.019, tris=1900, smoothing=4); [k.tube([(s * .30, .1, .11), (s * .325, -.07, .13), (s * .30, -.26, .15)], lambda u: .03 * (1 - u * .5), HAIR, 8, 7) for s in (-1, 1)]
    k.add(tube([(.315 + math.cos(a) * .05, -.13 + math.sin(a) * .035, .03 + math.sin(a) * .055) for a in np.linspace(0, TAU, 17)], .034, 8, closed=True), "#3f9a62"); k.clay([tube(smooth([(.30, -.12, .0), (.35, -.22, .1), (.33, -.45, .19), (.27, -.72, .235), (.24, -.92, .22)], 14), lambda u: .082 * (1 - u ** 2.4 * .82), 10), tube(smooth([(.31, -.14, .0), (.39, -.3, .09), (.36, -.52, .17), (.31, -.8, .2)], 10), lambda u: .05 * (1 - u * .7), 8)], HAIR, voxel=.02, tris=900, smoothing=3); glasses(k, "#e6dfe2", None, .092, t=.0095); b(k, "girl_head")
    k = torso(Kit(), "#eef3fb", "#d5deec", hem=.31, puff=.94, neck="#f8fbff"); k.add(lathe([(.36, .60), (.365, .615), (.27, .84), (.255, .87)], 22), "#3b4a7a", sz=.86); b(k, "girl_torso")
    for s, n in ((-1, "R"), (1, "L")): b(arm(Kit(), "#eef3fb", SKIN, .49, "#d5deec", s), "girl_arm" + n)
    b(leg(Kit(), "#33406b", "#f7f3ff", "#ffffff"), "girl_leg")
    # Little brother: bowl cut, maroon sweatshirt, the biggest grin
    k = face(Kit(), SKIN, "grin", HAIR, r=.31); k.clay([shell(.345, .05, -.07), *strands(13, -1.15, 1.15, .32, lambda a: .10 - .035 * abs(a), .33, .046, 0, .85), *strands(13, 1.2, TAU - 1.2, .31, -.07, .33, .055, 0, .8)], HAIR, voxel=.02, tris=1900, smoothing=5); b(k, "boy_head")
    k = torso(Kit(), "#8a2436", "#6d1a2a", puff=1.02, neck="#7a1f30"); k.box(.15, .1, .012, "#a13a4c", .1, 1.2, .215, .02, r=.005); b(k, "boy_torso")
    for s, n in ((-1, "R"), (1, "L")): b(arm(Kit(), "#8a2436", SKIN, .49, "#6d1a2a", s), "boy_arm" + n)
    b(leg(Kit(), "#2c3350", "#ffb52e", "#ffffff", bare=SKIN), "boy_leg")
    return out

FAMILY = dict(dad=1.10, mum=1.0, girl=.86, boy=.66)
def assemble(who, x, z, yaw=0, y=0, pose=None):
    """Stand a family member up from their parts (for the portrait render)"""
    p = dict(armL=(0, 0, .14), armR=(0, 0, -.14), legL=0, legR=0, head=(0, 0, 0)); p.update(pose or {}); s = FAMILY[who]; base = xf(x, y, z, 0, yaw, 0, s, s, s); C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); made = []
    for part, t in (("torso", xf()), ("head", xf(0, 1.77, 0, *p["head"])), ("armL", xf(.27, 1.36, 0, *p["armL"])), ("armR", xf(-.27, 1.36, 0, *p["armR"])), ("legL", xf(.12, .74, 0, p["legL"])), ("legR", xf(-.12, .74, 0, p["legR"]))):
        src = bpy.data.objects[f"{who}_{part.rstrip('LR') if part.startswith('leg') else part}"]; o = src.copy(); o.matrix_world = C @ base @ t @ C.inverted(); bpy.context.scene.collection.objects.link(o); made.append(o)
    return made
