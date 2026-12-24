"""Everything that stands still, built in its real place. Ported and upgraded from the first, code-only village."""
from kit import *

PARTY = ["#ff4b4b", "#ffd23f", "#3fe07a", "#4bb4ff", "#ff7ad9"]; WOOD = ["#a8693f", "#9c5f38", "#b2734a", "#935733"]; SNOW = "#f2f8ff"; RED = "#d8232f"; GOLD = "#ffd23f"; CREAM = "#fff4e2"; GREEN = "#1f9d57"
R = random.Random(8); pick = R.choice; u = R.random

def present(k, x, y, z, s, c, d, ry=0, h=1):
    k.box(s, s * h, s, c, x, y + s * h / 2, z, 0, ry, 0, r=s * .05, mat="gloss").box(s * 1.02, s * h * 1.02, s * .16, d, x, y + s * h / 2, z, 0, ry, 0, r=s * .03, mat="gloss").box(s * .16, s * h * 1.02, s * 1.02, d, x, y + s * h / 2, z, 0, ry, 0, r=s * .03, mat="gloss")
    for q in (-1, 1): k.tor(s * .16, s * .05, d, x + q * s * .14 * math.cos(ry), y + s * h * 1.08, z - q * s * .14 * math.sin(ry), 0, ry, q * .5, seg=12, side=6, sy=.65, mat="gloss")

def cane(k, x, z, ry=0, s=1, base=None):
    path = smooth([(0, 0, 0), (0, 1.2, 0), (0, 2.6, 0), (0, 3.3, 0), (.22, 3.85, 0), (.75, 4.0, 0), (1.18, 3.7, 0), (1.22, 3.25, 0)], 26); base = base or xf(x, 0, z, 0, ry, 0, s, s, s); old = k.base; k.base = base
    for i in range(26): k.add(tube(path[i:i + 2], .2, 9, cap=i in (0, 25)), "#ffffff" if i % 2 else "#e8202f", mat="gloss")
    k.tor(.3, .1, GREEN, 0, 1.9, .06, .2, seg=16, side=8, mat="leaf"); [k.sph(.13, RED, q * .16, 1.98, .2, 1.3, .8, .7, 10, mat="gloss") for q in (-1, 1)]; k.base = old

def snowpile(k, w, d, h, *a, seed=1, tris=420, icicles=0, **m):
    """A soft slab of snow with a lumpy edge and optional icicles along the front"""
    r = random.Random(seed); n = max(3, int(w / .55)); parts = [rbox(w * .97, h * .75, d * .94, h * .3)]
    for i in range(n):
        for q in (-1, 1): parts.append(moved(sph(h * (.55 + r.random() * .25), 1.5, .85, 1.1, 10), -w / 2 + w * (i + .5) / n, -h * .1 + r.random() * h * .15, q * d * .45))
    k.clay(parts, SNOW, *a, voxel=max(.05, h * .2), tris=tris, smoothing=6, mat="snow", **m)

def goods(k, s, i, x, y, z):
    c = pick([s["c1"], s["c2"], *PARTY]); t = s["kind"]; n = s["name"]
    if n == "Satay": [k.tube([(x - .16 + j * .11, y, z + .1), (x - .16 + j * .11, y + .05, z - .22)], .012, "#e8c890", 2, 4).box(.05, .05, .22, "#8a4a1c", x - .16 + j * .11, y + .03, z + .02, r=.02, mat="gloss") for j in range(4)]
    elif n == "Kaya Toast": [k.box(.26, .045, .24, q, x, y + .02 + j * .046, z, 0, .1 * j, r=.018) for j, q in enumerate(["#c98a4a", "#7fae4a", "#ffe07a", "#c98a4a"])]
    elif n == "Log Cakes": k.cyl(.12, .12, .4, "#6b3a20", x, y + .12, z, 0, 0, PI / 2, seg=14).cyl(.105, .105, .404, "#f0d0a0", x, y + .12, z, 0, 0, PI / 2, seg=14, bevel=0).sph(.035, RED, x, y + .26, z, seg=8, mat="gloss").sph(.05, GREEN, x + .07, y + .24, z, 1, .3, .5, 8, mat="leaf")
    elif n == "Gingerbread" : k.sph(.09, "#a8632c", x, y + .32, z, 1, 1, .4, 12).clay([moved(sph(.09, 1, 1.4, .5, 8), 0, 0, 0), moved(sph(.05, 2.6, .8, .7, 8), 0, .04, 0), moved(sph(.05, .9, 1.7, .8, 8), -.06, -.12, 0), moved(sph(.05, .9, 1.7, .8, 8), .06, -.12, 0)], "#a8632c", x, y + .17, z, voxel=.02, tris=160); [k.sph(.012, "#fff", x + q, y + w, z + .045, seg=6) for q, w in ((-.03, .34), (.03, .34), (0, .2), (0, .14))]
    elif n == "Churros": k.cone(.09, .3, "#fff4e0", x, y + .15, z, PI, seg=10); [k.tube([(x + q * .03, y + .2, z), (x + q * .07, y + .5, z)], .022, "#c98a3c", 2, 6) for q in (-1, 0, 1)]
    elif t == "balloon": k.sph(.25, c, x, y + .62, z, 1, 1.18, 1, 16, mat="gloss").tube([(x, y + .33, z), (x, y, z)], .008, "#fff", 2, 4)
    elif t == "cup": k.cyl(.13, .09, .28, c, x, y + .14, z, seg=14).sph(.13, "#fffaf0", x, y + .29, z, 1, .7, 1, 12, mat="snow").sph(.04, RED, x, y + .4, z, seg=8, mat="gloss")
    elif t == "hat": k.add(tube(smooth([(0, .04, 0), (0, .25, 0), (.05, .4, 0), (.16, .4, 0)], 8), lambda v: .2 * (1 - v) ** .7 + .03, 12), "#e01f2c", x, y, z).tor(.2, .06, "#ffffff", x, y + .05, z, PI / 2, seg=14, side=7, mat="snow").sph(.06, "#fff", x + .19, y + .36, z, seg=9, mat="snow")
    elif t == "cane": p = smooth([(0, 0, 0), (0, .35, 0), (0, .5, 0), (.08, .6, 0), (.17, .52, 0)], 12); [k.add(moved(tube(p[j:j + 2], .035, 8), x, y, z), "#fff" if j % 2 else "#e8202f", mat="gloss") for j in range(12)]
    elif n == "Toy Workshop" and i % 2: k.box(.36, .1, .2, "#c98a4a", x, y + .1, z, r=.03).cyl(.07, .07, .2, c, x - .06, y + .22, z, 0, 0, PI / 2, seg=12).box(.12, .2, .18, RED, x + .11, y + .25, z, r=.02); [k.cyl(.05, .05, .03, GOLD, x + q, y + .05, z + .11, PI / 2, seg=10) for q in (-.1, .1)]
    elif n == "Baubles": k.sph(.15, c, x, y + .15, z, seg=18, mat="metal").cyl(.04, .04, .05, GOLD, x, y + .31, z, seg=10, mat="metal")
    else: present(k, x, y, z, .3, c, "#fff6d8", u() * .5, .9)

def stall(k, s, i):
    k.at(s["x"], 0, s["z"], s["ry"]); c1, c2 = s["c1"], s["c2"]
    k.box(5.2, .2, 3.2, "#6d4229", 0, .1, 0, r=.05)
    for j in range(11): k.box(.45, 2.75, .1, WOOD[j % 4], -2.27 + j * .455, 1.52, -1.45, r=.025)
    for q in (-1, 1):
        for j in range(6): k.box(.1, 2.75 if j < 5 else 1.0, .47, WOOD[(j + 1) % 4], q * 2.47, 1.52 if j < 5 else .65, -1.2 + j * .48, r=.025)
        k.box(.2, 3.1, .2, "#fff6ea", q * 2.45, 1.6, 1.5, r=.05); [k.cyl(.105, .105, .12, RED, q * 2.45, .5 + j * .42, 1.5, 0, 0, .35, seg=10, bevel=0) for j in range(6)]
    for j in range(9): k.box(.53, .98, .09, WOOD[(j + i) % 4], -2.12 + j * .53, .62, 1.42, r=.025)
    k.box(5.1, .11, .78, "#ffeccf", 0, 1.17, 1.3, r=.04).box(4.4, .07, .4, "#ffeccf", 0, 1.9, -1.2, r=.025)
    k.box(4.7, 1.55, .03, "#ffc070", 0, 2.12, -1.38, r=.005, mat="glow")                                            # warm light inside
    n = 10                                                                                                          # striped, sagging awning with a scalloped lip
    for j in range(n):
        x = -2.47 + 4.94 * (j + .5) / n; w = 4.94 / n; c = c1 if j % 2 else c2; P = smooth([(0, 3.38, .55), (0, 3.2, 1.15), (0, 2.92, 1.8), (0, 2.62, 2.42)], 7); V, F = [], []
        for p in P: V += [(x - w / 2, p[1], p[2]), (x + w / 2, p[1], p[2])]
        F = [[2 * a, 2 * a + 1, 2 * a + 3, 2 * a + 2] for a in range(7)]; V2 = [(a, b - .05, c_) for a, b, c_ in V]; m = len(V); F = [f[::-1] for f in F] + [[m + q for q in f] for f in F] + [[0, 1, m + 1, m], [m - 2, m + m - 2, m + m - 1, m - 1]]; k.add((np.array(V + V2), F), c)
        k.add(lathe([(0, -.03), (w * .47, -.03), (w * .5, 0), (w * .47, .03), (0, .03)], 14), c, x, 2.63, 2.43, PI / 2)
    k.tube([(-2.5, 2.62, 2.42), (0, 2.6, 2.44), (2.5, 2.62, 2.42)], .035, "#fff6ea", 4, 6)
    for q in (-1, 1): k.box(5.5, .13, 1.95, mix(c1, "#3a1a20", .25), 0, 3.92, -.35 + q * .72, q * .72, r=.04)            # roof
    k.add(prism([(-1.42, 0), (1.42, 0), (0, 1.25)], 5.0), WOOD[1], 0, 3.15, -.35, 0, PI / 2); [snowpile(k, 5.6, 1.25, .26, 0, 4.36, -.35 + q * .46, q * .72, seed=i * 2 + (q > 0)) for q in (-1, 1)]
    for j in range(9): x = -2.5 + j * .62; k.cone(.045, .2 + u() * .25, "#dff0ff", x, 3.42, .92, PI, seg=6, mat="gloss")
    for j in range(12): goods(k, s, j, -2.05 + (j % 6) * .82, 1.23 if j < 6 else 1.94, 1.28 if j < 6 else -1.18)
    k.box(3.9, .96, .1, "#fff6ea", 0, 3.72, 1.62, r=.04); [k.tube([(q * 1.6, 3.25, 1.6), (q * 1.6, 3.0, 1.1)], .03, GOLD, 2, 6, mat="metal") for q in (-1, 1)]    # frame for the sign
    for j in range(16): x = -1.95 + j * .26; k.sph(.1, "#1c7a46" if j % 3 else RED, x, 4.24 + .05 * math.sin(j), 1.63, 1.3, .8, .8, 8, mat="leaf" if j % 3 else "gloss")

def cart(k, s):
    """The ice cream uncle: pushcart, big umbrella, wafers and rainbow bread"""
    k.at(s["x"], 0, s["z"], s["ry"]); k.box(2.2, .95, 1.05, "#f7f9fc", 0, 1.0, 0, r=.07, k=2, mat="gloss").box(2.24, .2, 1.09, "#ff8fb8", 0, .74, 0, r=.05, mat="gloss").box(2.3, .07, 1.15, "#d5dbe6", 0, 1.5, 0, r=.03, mat="metal")
    for q in (-1, 1):
        k.tor(.42, .055, "#26242c", q * .55, .44, .58, seg=26, side=8).tor(.33, .02, "#d5dbe6", q * .55, .44, .58, seg=22, side=6, mat="metal").cyl(.07, .07, .1, "#d5dbe6", q * .55, .44, .58, PI / 2, seg=12, mat="metal"); [k.tube([(q * .55, .44, .58), (q * .55 + math.cos(a) * .34, .44 + math.sin(a) * .34, .58)], .012, "#d5dbe6", 1, 4, mat="metal") for a in np.linspace(0, TAU, 9)[:8]]
    k.tube([(1.1, 1.3, .35), (1.6, 1.42, .35), (1.72, 1.42, 0), (1.6, 1.42, -.35), (1.1, 1.3, -.35)], .035, "#d5dbe6", 14, 7, mat="metal")
    [k.cyl(.17, .17, .06, "#d5dbe6", -.65 + j * .45, 1.55, -.1, seg=18, mat="metal") for j in range(3)]
    for j, c in enumerate(("#f3b7d3", "#b8e0a0", "#f7e2a0")): k.box(.3, .1, .2, c, .72, 1.6, -.28 + j * .25, .0, .2, r=.03)
    for j in range(5): k.box(.24, .035, .24, ["#f7b0c8", "#fff0c0", "#b8e6c0"][j % 3], -.85, 1.58 + j * .036, .3, 0, j * .1, r=.012)
    for j in range(4): k.box(.2, .03, .3, "#d99a4e", -.35 + j * .24, 1.56, .36, 0, .1, r=.008)
    for j, (c, x) in enumerate((("#8b3fc9", -.7), ("#7a4a2c", -.25), ("#7fc46a", .2), ("#ffcf5a", .65))): k.box(.34, .2, .02, "#ffffff", x, 1.12, .535, r=.005).sph(.06, c, x, 1.14, .55, 1, 1, .4, 12, mat="gloss")
    k.cyl(.035, .035, 2.5, "#d5dbe6", 0, 2.6, -.3, seg=10, mat="metal"); cols = [RED, "#ffffff", GREEN, "#ffffff"]                                      # umbrella
    for j in range(12):
        a, b = j / 12 * TAU, (j + 1) / 12 * TAU; V, F = [], []
        for q in range(6): t = q / 5; rr = 1.75 * math.sin(t * 1.25) / math.sin(1.25); y = .62 * math.cos(t * 1.35); V += [(math.sin(a + (b - a) * w / 3) * rr, y - .05 * math.sin(w / 3 * PI) * t, math.cos(a + (b - a) * w / 3) * rr) for w in range(4)]
        F = [[q * 4 + w, q * 4 + 4 + w, q * 4 + 5 + w, q * 4 + 1 + w][::-1] for q in range(5) for w in range(3)]; V = np.array(V); m = len(V); F = [f for f in F if len({tuple(np.round(V[i], 5)) for i in f}) > 2]; k.add((np.concatenate([V, V - [0, .03, 0]]), F + [[i + m for i in f[::-1]] for f in F]), cols[j % 4], 0, 3.3, -.3)
    k.sph(.07, GOLD, 0, 3.98, -.3, seg=10, mat="gloss")

def christmas_tree(k, T):
    k.at(T["x"], 0, T["z"]); H, Rb = T["h"], T["r"]; r = random.Random(6); k.cyl(.75, .95, 2, "#6b4a3a", 0, 1.1, 0, seg=14).cyl(Rb, Rb + .3, .5, "#c4202f", 0, .25, 0, seg=40, bevel=.1).tor(Rb + .04, .09, GOLD, 0, .52, 0, PI / 2, seg=48, side=8, mat="metal"); snowpile(k, Rb * 1.55, Rb * 1.55, .35, 0, .56, 0, seed=5, tris=500)
    greens = ["#13713f", "#178449", "#1c9553", "#239f5c"]; tiers = 12                                                        # drooping boughs, tier on tier
    for i in range(tiers):
        t = i / tiers; Rr = Rb * .95 * (1 - t) + .45; y = 1.9 + t * (H - 3.0); n = max(7, int(20 * (1 - t) + 6)); k.add(lathe([(Rr * .62, -.35), (Rr * .5, .3), (Rr * .2, 1.5), (.05, 2.0)], n), greens[0], 0, y, 0, mat="leaf")
        for j in range(n):
            a = (j + .5 * (i % 2)) / n * TAU + r.random() * .08; L = Rr * (.95 + r.random() * .12); w = TAU * Rr / n * .72; P = [(.12, .9), (.45, .55), (.78, .02), (1, -.42)]; V, F = [], []
            for q, (d, yy) in enumerate(P): ww = w * [.35, .8, .9, .08][q]; V += [(-ww, yy - .16, d * L), (0, yy + .1, d * L), (ww, yy - .16, d * L)]
            for q in range(3): b = q * 3; F += [[b, b + 3, b + 4, b + 1], [b + 1, b + 4, b + 5, b + 2]]
            V = np.array(V); k.add((np.concatenate([V, V - [0, .12, 0]]), [f[::-1] for f in F] + [[z + 12 for z in f] for f in F]), greens[(i + j) % 3 + 1], 0, y, 0, 0, a, mat="leaf")
            if r.random() < .4: k.sph(.2, SNOW, math.sin(a) * L * .8, y + .12, math.cos(a) * L * .8, 1.5, .5, 1.3, 7, mat="snow")
    for i in range(110):
        t = r.random() ** 1.25 * .9; a = r.random() * TAU; Rr = Rb * (1 - t) + .32; s = .2 + r.random() * .15; c = pick([*PARTY, GOLD, "#e8303c", "#ffffff"]); y = 1.6 + t * (H - 2.6); k.sph(s, c, math.sin(a) * Rr, y, math.cos(a) * Rr, seg=14, mat="metal" if i % 3 == 0 else "gloss").cyl(s * .25, s * .25, s * .3, GOLD, math.sin(a) * Rr, y + s, math.cos(a) * Rr, seg=8, mat="metal")
    for i in range(26): a = i / 26 * TAU + r.random() * .1; s = .6 + r.random() * .65; q = Rb - .75 - r.random() * .5; present(k, math.sin(a) * q, .5, math.cos(a) * q, s, pick(PARTY), pick(["#ffffff", GOLD, "#c4202f"]), a, .7 + r.random() * .5)

def house(k, H):
    k.at(H["x"], 0, H["z"], H["ry"]); G = "#b8682c"; I = "#fff9f0"; r = random.Random(19); k.box(7, 3.95, 5.6, G, 0, 2, 0, r=.16, k=2).add(prism([(-3.55, 0), (3.55, 0), (0, 4.35)], 5.6, .1), G, 0, 3.9, 0)
    for s in (-1, 1):
        k.box(6.6, .26, 6.7, "#8a4a20", s * 2.28, 6.3, 0, 0, 0, -s * .885, r=.1).box(6.45, .2, 6.55, I, s * 2.36, 6.42, 0, 0, 0, -s * .885, r=.09, mat="snow")                       # icing roof
        for i in range(24): a, b = i % 4, i // 4; t = .55 + a * 1.03; k.add(sph(.3, 1, .42, 1, 14), PARTY[(a + b) % 5], s * t, 8.62 - t * 1.224 + .22, -2.75 + b * 1.1, 0, 0, -s * .885, mat="gloss")
        for i in range(9): z = -3.1 + i * .775; k.sph(.27, I, s * 4.3, 3.62, z, 1, 1.1, 1.3, 10, mat="snow").cone(.09, .3 + r.random() * .3, I, s * 4.32, 3.28, z, PI, seg=7, mat="snow")
        for f in (-1, 1): k.tube([(s * .1, 8.5, f * 3.42), (s * 1.2, 7.35, f * 3.46), (s * 2.6, 5.62, f * 3.46), (s * 4.3, 3.6, f * 3.42)], .17, I, 14, 8, mat="snow")
        k.box(1.35, 1.35, .1, "#ffcf78", s * 2.3, 2.15, 2.8, r=.02, mat="glow"); [k.box(*w, I, s * 2.3 + x, y, 2.86, r=.04) for w, x, y in (((1.6, .16, .16), 0, 1.45), ((1.6, .16, .16), 0, 2.85), ((.16, 1.5, .16), -.72, 2.15), ((.16, 1.5, .16), .72, 2.15), ((.09, 1.35, .13), 0, 2.15), ((1.35, .09, .13), 0, 2.15))]; [k.sph(.12, PARTY[j], s * 2.3 - .56 + j * .28, 1.36, 2.98, seg=10, mat="gloss") for j in range(5)]
        [k.cyl(.2, .2, .3, "#ffffff" if j % 2 else "#e8202f", s * 3.62, .2 + j * .3, 2.95, seg=14, bevel=.03, mat="gloss") for j in range(13)]; k.tube([(s * 3.3, .15, 3.4), (s * 3.5, .3, 4.6), (s * 2.9, .2, 5.6)], .13, I, 9, 8, mat="snow")
    k.tube([(0, 9.02, -3.45), (0, 9.12, 0), (0, 9.02, 3.45)], .3, I, 6, 10, mat="snow")
    k.add(prism([(-.8, 0), (.8, 0), (.8, 1.7), *[(math.cos(a) * .8, 1.7 + math.sin(a) * .8) for a in np.linspace(.2, PI - .2, 9)], (-.8, 1.7)], .16, .03), "#7a3a18", 0, .1, 2.86); k.tube([(-.92, .1, 2.95), (-.92, 1.8, 2.95), (-.6, 2.5, 2.95), (0, 2.78, 2.95), (.6, 2.5, 2.95), (.92, 1.8, 2.95), (.92, .1, 2.95)], .12, I, 24, 8, mat="snow").sph(.1, GOLD, .5, 1.2, 3, seg=10, mat="metal").tor(.3, .11, "#1c7a46", 0, 1.9, 3.0, seg=18, side=8, mat="leaf").sph(.1, RED, 0, 2.2, 3.08, 1.5, .8, .7, 10, mat="gloss")
    k.cyl(.72, .72, .1, "#ffcf78", 0, 5.2, 2.82, PI / 2, seg=24, mat="glow").tor(.76, .12, I, 0, 5.2, 2.9, seg=26, side=8, mat="snow"); [k.box(*w, I, 0, 5.2, 2.9, r=.03) for w in ((1.4, .1, .1), (.1, 1.4, .1))]
    k.box(1.05, 2.2, 1.05, "#e8303c", 2, 7.9, -1.2, r=.08).add(rbox(1.3, .3, 1.3, .12), I, 2, 9.0, -1.2, mat="snow"); [k.box(.36, .2, .04, "#c4202f", 1.75 + (i % 2) * .5, 7.6 + (i // 2) * .3, -.66, r=.02) for i in range(6)]
    for i in range(8): x = -3.4 + i * .97; z = 4.7 + (i % 2) * .35; k.cyl(.045, .045, 1.2, "#fff", x, .6, z, seg=7).sph(.38, PARTY[i % 5], x, 1.35, z, 1, 1, .45, 18, mat="gloss").tube([(x + math.cos(t * 9) * (.05 + t * .28), 1.35 + math.sin(t * 9) * (.05 + t * .28), z + .16 - t * .05) for t in np.linspace(0, 1, 14)], .034, "#ffffff", 18, 5, mat="snow")

def stage(k, S):
    k.at(S["x"], 0, S["z"], S["ry"]); k.box(12, 1, 6.4, "#5a2a7a", 0, .5, 0, r=.1, k=2); [k.box(.98, .1, 6.3, WOOD[i % 4], -5.4 + i * .98, 1.02, 0, r=.02) for i in range(12)]; k.box(12.1, .16, .16, GOLD, 0, .95, 3.2, r=.05, mat="metal")
    V, F = [], []; n = 120                                                                                                         # folded velvet curtain
    for i in range(n + 1): x = -5.9 + 11.8 * i / n; z = -2.85 + .16 * math.sin(i * .95); V += [(x, 1.05, z), (x, 3.6, z * .985), (x, 6.5, -2.85 + (z + 2.85) * .5)]
    for i in range(n): F += [[i * 3 + a, i * 3 + 3 + a, i * 3 + 4 + a, i * 3 + 1 + a] for a in (0, 1)]
    k.add((np.array(V), F), lambda p: mix("#7c0f28", "#d4204a", max(0, min(1, (p[2] + 3) * 3.2)))); k.box(12.2, 5.8, .1, "#3a1a4a", 0, 3.8, -3.12, r=.02)
    for s in (-1, 1):
        for z in (2.9, -2.9): k.cyl(.2, .2, 5.6, "#fff6e6", s * 5.9, 3.8, z, seg=16).cyl(.32, .32, .25, GOLD, s * 5.9, 1.12, z, seg=16, mat="metal").cyl(.32, .32, .25, GOLD, s * 5.9, 6.4, z, seg=16, mat="metal")
        k.tube([(s * 5.8, 6.4, 2.5), (s * 5.2, 4.6, 2.55), (s * 5.7, 3.2, 2.5), (s * 5.75, 1.2, 2.5)], lambda t: .34 - .2 * math.sin(t * PI), "#c4183f", 16, 10, flat=.6).tor(.24, .05, GOLD, s * 5.55, 3.4, 2.5, PI / 2, seg=16, side=6, mat="metal")
        k.box(1, 1.8, .85, "#26203a", s * 4.7, 1.95, 2.3, r=.08).cyl(.32, .32, .08, "#4b4560", s * 4.7, 1.6, 2.72, PI / 2, seg=20).cyl(.18, .18, .08, "#4b4560", s * 4.7, 2.3, 2.72, PI / 2, seg=16); [k.cone(1.0 - j * .25, 1.1, "#1f8a4a", s * 4.3, 1.75 + j * .65, -2, seg=12, mat="leaf") for j in range(3)]
    for s in (-1, 1): k.box(6.5, .28, 7, "#e8303c", s * 3.1, 7.45, 0, 0, 0, -s * .17, r=.1); snowpile(k, 6.4, 6.6, .3, s * 3.15, 7.68, -.1, 0, 0, -s * .17, seed=30 + s, tris=700)
    k.box(12.8, 1.0, .5, "#c4202f", 0, 6.7, 3.05, r=.14, k=2).box(7.8, .98, .1, GOLD, 0, 6.7, 3.27, r=.05, mat="metal"); [k.cyl(.1, .16, .3, c, x, 6.15, 2.2, .5, seg=12).cyl(.12, .12, .04, c2, x, 6.0, 2.28, .5, seg=12, mat="glow") for x, c, c2 in ((-3.6, "#26203a", "#ff5fd0"), (-1.2, "#26203a", "#5ff0ff"), (1.2, "#26203a", "#ffe05f"), (3.6, "#26203a", "#ff5fd0"))]
    k.box(2.1, .2, .7, "#26203a", 3, 2.1, .4, r=.05).box(1.9, .05, .34, "#ffffff", 3, 2.21, .5, r=.015, mat="gloss"); [k.box(.07, .06, .2, "#17121c", 2.15 + i * .135, 2.24, .43, r=.015) for i in range(13) if i % 7 not in (2, 6)]
    for s in (-1, 1): k.tube([(3 + s * .8, 1.05, .75), (3 - s * .8, 2.05, .1)], .04, "#8b8794", 2, 6, mat="metal")
    k.cyl(.025, .025, 1.5, "#d9dff0", -1, 1.8, 2.1, seg=8, mat="metal").cyl(.28, .28, .05, "#26203a", -1, 1.08, 2.1, seg=16).sph(.1, "#4b4560", -1, 2.62, 2.05, 1, 1.2, 1, 12, mat="metal")

def snowman(k, x, z, s, c, ry, hat="cone"):
    k.at(x, 0, z, ry, s); k.clay([moved(sph(.88, seg=22), 0, .74, 0), moved(sph(.62, seg=20), 0, 1.82, 0)], SNOW, voxel=.07, tris=900, smoothing=3, mat="snow").sph(.45, SNOW, 0, 2.68, 0, seg=22, mat="snow").cone(.075, .6, "#ff8a2a", 0, 2.66, .66, PI / 2, seg=12)
    k.tor(.42, .13, c, 0, 2.28, 0, PI / 2, seg=24, side=10).tube([(.2, 2.28, .42), (.28, 2.0, .62), (.3, 1.6, .66)], .11, c, 8, 8, flat=.45); [k.box(.25, .02, .04, "#fff", .3, 1.62 + i * .12, .72, r=.008) for i in range(2)]
    for q in (-1, 1): k.sph(.06, "#17121c", q * .16, 2.8, .39, seg=12, mat="gloss").tube([(q * .5, 1.95, 0), (q * 1.05, 2.25, .1), (q * 1.4, 2.6, .12)], lambda t: .05 * (1 - t * .5), "#6b4a3a", 6, 6).tube([(q * 1.15, 2.35, .1), (q * 1.45, 2.4, .2)], .025, "#6b4a3a", 3, 5)
    [k.sph(.03, "#17121c", math.sin(a) * .22, 2.52 - math.cos(a) * .05, .4, seg=7) for a in np.linspace(-.9, .9, 6)]; [k.sph(.07, "#17121c", 0, 1.55 + i * .26, .6 - abs(i - 1) * .02, seg=10, mat="gloss") for i in range(3)]
    if hat == "top": k.cyl(.5, .5, .07, "#26203a", 0, 3.02, -.04, -.1, seg=24).cyl(.33, .3, .55, "#26203a", 0, 3.32, -.07, -.1, seg=22).cyl(.32, .315, .13, RED, 0, 3.13, -.05, -.1, seg=22)
    else: k.add(tube(smooth([(0, 2.95, 0), (0, 3.25, 0), (.08, 3.5, -.05), (.32, 3.52, -.1)], 10), lambda t: .40 * (1 - t) ** .7 + .04, 16), c).tor(.4, .1, "#fff", 0, 2.96, 0, PI / 2, seg=20, side=8, mat="snow").sph(.13, "#fff", .4, 3.46, -.12, seg=12, mat="snow")

def snow_yard(k, S):
    r = random.Random(33); k.at(S["x"], 0, S["z"])
    for i in range(20): a = r.random() * TAU; d = S["r"] * (.9 + r.random() * .22); k.clay([moved(sph(.5 + r.random() * .5, 1.4, .62, 1.1, 12), (r.random() - .5) * .8, 0, (r.random() - .5) * .8) for _ in range(3)], SNOW, math.cos(a) * d, 0, math.sin(a) * d, voxel=.12, tris=200, smoothing=5, mat="snow")
    for i in range(15): b, c = divmod(i, 6); k.box(.86, .52, .66, "#dcebfb", -2.6 + c * .88 + b * .42, .26 + b * .5, 2.4, 0, (r.random() - .5) * .08, r=.12, k=2, mat="snow")
    for i in range(14): k.sph(.16, SNOW, 3.4 + (i % 4) * .3 - (i // 4) * -.1, .14 + (i // 6) * .24, 2 + (i // 4 % 2) * .3, seg=10, mat="snow")
    k.at(S["x"] - 5, 0, S["z"] + 5.6, .5).clay([moved(sph(1.5, 1, .82, 1, 20), 0, 0, 0)], "#e4effc", voxel=.12, tris=500, mat="snow"); k.add(prism([(-.5, 0), (.5, 0), *[(math.cos(a) * .5, .3 + math.sin(a) * .45) for a in np.linspace(0, PI, 9)]], .9, .05), "#2b3f66", 0, 0, 1.15).tor(.52, .15, SNOW, 0, .3, 1.6, 0, 0, 0, arc=PI, seg=14, side=8, mat="snow")
    for x, z, s, c, h in ((-5, -4, 1.2, "#e8303c", 0), (5.5, -4.5, 1, "#1f9d57", 0), (0, -7, 1.4, "#2577d8", "top"), (6.5, 4, .8, "#ff8a2a", 0)): snowman(k, S["x"] + x, S["z"] + z, s, c, math.atan2(-x, 3), h or "cone")

def globe(k, G):
    k.at(G["x"], 0, G["z"]); g = G["r"]; k.add(lathe([(g, 0), (g * 1.02, .15), (g * .96, .35), (g * .9, .9), (g * .93, 1.3), (g * .88, 1.5)], 44), "#b01c2a", mat="gloss").tor(g * .94, .15, GOLD, 0, 1.42, 0, PI / 2, seg=48, side=8, mat="metal").tor(g, .13, GOLD, 0, .15, 0, PI / 2, seg=48, side=8, mat="metal").sph(g * .82, SNOW, 0, 1.6, 0, 1, .24, 1, 30, mat="snow")
    for x, z, s in ((-1.7, -.9, 1), (1.9, -1.3, .8), (.2, -2.5, 1.2), (-2.6, .8, .7)):
        for R0, h, y in ((1, 1.4, 1), (.75, 1.2, 1.9), (.5, 1, 2.7)): k.cone(R0 * s, h * s, "#1c8a4c", x, 2.2 + y * s, z, seg=14, mat="leaf").add(lathe([(R0 * .62 * s, 0), (R0 * .55 * s, .1 * s), (.05, h * .5 * s)], 12), SNOW, x, 2.24 + (y + h * .02) * s, z, mat="snow")
    k.box(1.8, 1.25, 1.5, WOOD[0], .9, 3.2, 1.1, r=.08); [k.box(1.35, .14, 1.9, SNOW, .9 + s * .46, 4.2, 1.1, 0, 0, -s * .75, r=.06, mat="snow") for s in (-1, 1)]; k.add(prism([(-.9, 0), (.9, 0), (0, .85)], 1.48), WOOD[1], .9, 3.8, 1.1); [k.box(.4, .4, .05, "#ffcf78", .9 + s * .5, 3.3, 1.86, r=.01, mat="glow") for s in (-1, 1)]; k.box(.36, .7, .06, "#7a3a18", .9, 2.95, 1.86, r=.02); k.base = xf(G["x"] - 1.1, 2.55, G["z"] + 2.2); b = k.base.copy(); 
    k.sph(.36, SNOW, 0, .3, 0, seg=14, mat="snow").sph(.25, SNOW, 0, .78, 0, seg=14, mat="snow").cone(.04, .22, "#ff8a2a", 0, .78, .32, PI / 2, seg=8).cone(.2, .4, RED, 0, 1.12, 0, seg=12); [k.sph(.03, "#17121c", q * .08, .86, .22, seg=8) for q in (-1, 1)]

def rink(k, Rk):
    X, Z, n = Rk["x"], Rk["z"], 52; P = lambda a, o: (X + math.cos(a) * (Rk["rx"] + o), Z + math.sin(a) * (Rk["rz"] + o)); k.at(X, 0, Z)
    k.add(tube([(math.cos(a) * (Rk["rx"] + .75), .03, math.sin(a) * (Rk["rz"] + .75)) for a in np.linspace(0, TAU, 65)], .2, 8, closed=True), SNOW, mat="snow")
    for i in range(n):
        a, b = i / n * TAU, (i + 1) / n * TAU; (x, z), (x2, z2) = P(a, .7), P(b, .7); l = math.hypot(x2 - x, z2 - z); k.at((x + x2) / 2, 0, (z + z2) / 2, math.atan2(x2 - x, z2 - z)).box(.16, .74, l * .97, "#ffffff" if i % 2 else "#e8303c", 0, .45, 0, r=.05, mat="gloss")
    k.at(X, 0, Z).add(tube([(math.cos(a) * (Rk["rx"] + .7), .87, math.sin(a) * (Rk["rz"] + .7)) for a in np.linspace(0, TAU, 65)], .085, 8, closed=True), GOLD, mat="metal")
    for i in range(8):
        x, z = P(i / 8 * TAU + .2, .8); k.at(x, 0, z); [k.cyl(.14, .14, .5, "#fff" if j % 2 else "#e8202f", 0, .25 + j * .49, 0, seg=12, bevel=.03, mat="gloss") for j in range(11)]; k.sph(.28, GOLD, 0, 5.65, 0, seg=16, mat="metal")
    snowman(k, X, Z, 1.05, "#e8303c", .3, "top"); k.at(X, 0, Z).cyl(.07, .1, 4.2, "#ffffff", -.75, 5.5, -.6, seg=8).cyl(.1, .1, 3.4, "#fff", -.75, 1.7, -.6, seg=8)

def lamp(k, x, z):
    k.at(x, 0, z).add(lathe([(.26, 0), (.26, .1), (.17, .2), (.13, .5), (.07, .7), (.06, 3.5), (.1, 3.62), (.06, 3.72), (.2, 3.86), (.22, 3.9)], 12), "#2b2450", mat="gloss").add(lathe([(.18, 3.9), (.25, 4.1), (.27, 4.4), (.2, 4.45)], 10), "#ffe0a0", mat="glow").add(lathe([(.34, 4.42), (.3, 4.5), (.1, 4.72), (.03, 4.9), (0, 4.95)], 12), "#2b2450", mat="gloss").sph(.2, SNOW, 0, 4.62, 0, 1.25, .5, 1.25, 10, mat="snow")
    k.tor(.31, .095, "#1c7a46", 0, 3.2, .08, seg=18, side=8, mat="leaf"); [k.sph(.045, RED, math.cos(a) * .31, 3.2 + math.sin(a) * .31, .17, seg=7, mat="gloss") for a in np.linspace(.4, 5.9, 7)]; [k.sph(.12, RED, q * .13, 2.95, .18, 1.3, .8, .6, 10, mat="gloss") for q in (-1, 1)]; k.sph(.055, RED, 0, 2.95, .22, seg=8, mat="gloss")

def ride_bases(k, L):
    C, F, T = L["CAROUSEL"], L["FERRIS"], L["TRAIN"]; k.at(C["x"], 0, C["z"]).add(lathe([(C["r"] + .75, 0), (C["r"] + .75, .12), (C["r"] + .55, .2), (C["r"] + .45, .36), (C["r"] + .3, .4)], 48), "#e01f3a", mat="gloss").tor(C["r"] + .48, .09, GOLD, 0, .4, 0, PI / 2, seg=56, side=8, mat="metal")
    k.at(F["x"], 0, F["z"], F["ry"]).box(14, .5, 4.6, "#e8303c", 0, .25, 0, r=.12, k=2).box(4, .35, 2, "#fff0d8", 0, .55, 2.7, r=.08).box(4, .18, .8, "#fff0d8", 0, .2, 4.0, r=.05)
    for s in (-1, 1):
        for d in (-1, 1): k.tube([(d * 6, .4, s * 2), (d * 3, F["cy"] * .5, s * 1.75), (0, F["cy"], s * 1.5)], lambda t: .3 - .1 * t, "#ffffff", 6, 10, mat="gloss")
        k.tube([(-3, F["cy"] * .5, s * 1.75), (3, F["cy"] * .5, s * 1.75)], .12, GOLD, 2, 8, mat="metal").add(prism([(math.cos(a) * r0, math.sin(a) * r0) for a, r0 in ((PI / 2 + i * PI / 5, 1.5 if i % 2 == 0 else .7) for i in range(10))], .2, .05), GOLD, 0, F["cy"], s * 1.75, mat="glow")
    k.cyl(.45, .45, 3.7, "#ffd23f", 0, F["cy"], 0, PI / 2, seg=20, mat="metal")
    k.at(T["x"], 0, T["z"]); [k.tor(T["r"] + d, .055, "#d9dff0", 0, .13, 0, PI / 2, seg=96, side=6, mat="metal") for d in (-.55, .55)]; [k.box(1.7, .09, .3, WOOD[i % 4], math.cos(i / 80 * TAU) * T["r"], .055, math.sin(i / 80 * TAU) * T["r"], 0, -i / 80 * TAU, r=.03) for i in range(80)]
    for i in range(72):
        a = i / 72 * TAU; b = a - T["stop"] + .5
        if abs(math.atan2(math.sin(b), math.cos(b))) < .62: continue
        k.add(prism([(-.07, 0), (.07, 0), (.07, .6), (0, .74), (-.07, .6)], .05, .012), "#ffffff", math.cos(a) * 15.5, 0, math.sin(a) * 15.5, 0, PI / 2 - a, 0, 2, 1, 1).box(.05, .08, 1.36, "#ffffff", math.cos(a) * 15.5, .4, math.sin(a) * 15.5, 0, -a, r=.015)
    a = T["stop"] - .5; k.at(math.cos(a) * 15.6, 0, math.sin(a) * 15.6, PI / 2 - a).box(3.9, 1.05, .1, GOLD, 0, 3.1, -.07, r=.04, mat="metal"); [k.cyl(.09, .09, 3.6, "#fff6ea", s * 1.85, 1.8, -.08, seg=10).sph(.14, GOLD, s * 1.85, 3.68, -.08, seg=12, mat="metal") for s in (-1, 1)]; snowpile(k, 3.9, .3, .16, 0, 3.66, -.07, seed=4, tris=200)

def tunnel(k, T):
    for x, d in ((T["x0"], -1), (T["x1"], 1)):
        k.at(x, 0, T["z"]); arc = [(0, .1 + math.sin(a) * (T["r"] + .62), math.cos(a) * (T["r"] + .62)) for a in np.linspace(-.02, PI + .02, 30)]; k.add(tube(arc, .52, 12), "#26348a", mat="gloss").add(tube([(d * .3, .1 + math.sin(a) * (T["r"] + .12), math.cos(a) * (T["r"] + .12)) for a in np.linspace(0, PI, 30)], .17, 8), "#ff3a4a", mat="gloss"); [k.sph(.34, SNOW, 0, .1 + math.sin(a) * (T["r"] + 1.1), math.cos(a) * (T["r"] + 1.1), 1.5, .6, 1.2, 9, mat="snow") for a in np.linspace(.9, PI - .9, 9)]
    k.at(); [k.tube([(x, .1 + math.sin(a) * (T["r"] + .9), T["z"] + math.cos(a) * T["r"]) for a in np.linspace(0, PI, 9)], .025, "#5a2a34", 16, 4) for x in np.linspace(T["x0"], T["x1"], 14)[1:-1]]

def skyway(k, S):
    P = smooth([(x, S["y"], z) for x, z in S["pts"]], 110); k.at()
    for i in range(110): a, b = P[i], P[i + 1]; d = math.atan2(b[0] - a[0], b[2] - a[2]); l = np.linalg.norm(b - a) + .05; k.base = xf(*((a + b) / 2), 0, d); k.box(2, .22, l, "#f0c030", r=.03).box(1.7, .05, l, "#5b566a", 0, .12, 0, r=.01)
    for s in (-1, 1):
        off = []; k.at()
        for i in range(111): t = P[min(i + 1, 110)] - P[max(i - 1, 0)]; t = t / np.linalg.norm(t); off.append(P[i] + np.array([t[2], 0, -t[0]]) * s * .98)
        for y, r0 in ((1.2, .045), (.62, .02)): k.add(tube([p + [0, y, 0] for p in off[::2]], r0, 5), "#fff2b8", mat="metal")
        for i in range(0, 111, 3): k.add(tube([off[i], off[i] + [0, 1.2, 0]], .03, 5), "#fff2b8", mat="metal")

def mission(k, M):
    """The sleigh photo set: knitted wall, copper window on snowy mountains, white scroll-front sleigh. Own emblem, no event logo."""
    k.at(M["x"], 0, M["z"], M["ry"]); k.box(8.2, .22, 5.6, "#4a3440", 0, .11, 0, r=.06); knit = "#8e1a2c"; W = "#f6eef4"
    k.box(3.0, 5.2, .22, knit, -2.55, 2.75, -2.55, r=.04); px = .115                                                                 # knitted jumper wall, one stitch per box
    def stitch(rows, y0, x0=-3.98):
        for j, row in enumerate(rows):
            for i, ch in enumerate((row * 6)[:25]):
                if ch != ".": k.box(px * .96, px * .96, .03, W, x0 + .06 + i * px, y0 - j * px, -2.43, r=.012)
    deer = ["X.X.X....", ".XXX.....", "..XX.....", ".XXX.....", "...XXXXX.", "...XXXXX.", "...XXXXX.", "...X...X.", "...X...X."]; tree = ["...X...", "..XXX..", ".XXXXX.", "..XXX..", ".XXXXX.", "XXXXXXX", "...X...", "...X...", "......."]
    zig = ["X.....", ".X...X", "..X.X.", "...X.."]; dots = ["X..X..", "......", ".X..X."]; comb = [a + b for a, b in zip(deer, [t + "." for t in tree])]
    for y in (5.05, 2.25): stitch(zig, y); 
    stitch(["X."], 4.42); stitch(comb, 4.2); stitch(["X.", ".X"], 3.08); stitch(dots, 2.72); stitch(["X."], 1.65); stitch(comb, 1.45)
    k.box(5.1, .5, .3, "#5e3a30", 1.5, .45, -2.55, r=.04); C1, C2 = "#c98a4e", "#8a5630"                                                # copper window
    sky = lambda p: mix("#3f6fd0", "#8fb4ee", max(0, min(1, (2.3 - p[1]) / 1.8 + .3))); k.add(moved((np.array([(x, y, 0) for y in np.linspace(-1.9, 1.9, 6) for x in (-2.1, 2.1)]), [[i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2] for i in range(5)])), sky, 1.5, 2.75, -2.62, mat="glow")
    for x, h, w, c in ((-.2, 1.2, 1.7, "#a9c0ea"), (1.3, 1.6, 2.1, "#bcd0f4"), (2.9, 1.35, 1.6, "#a2bbe8")): k.add(prism([(-w, 0), (w, 0), (.35 * w, h * .6), (.1 * w, h), (-.4 * w, h * .55)], .05), c, x, 1.75, -2.58).add(prism([(-.27 * w, h * .72), (.0, h * .66), (.22 * w, h * .74), (.1 * w, h), ], .06), "#ffffff", x, 1.75, -2.575, mat="snow")
    k.box(4.2, .8, .06, "#8fa9dc", 1.5, 1.35, -2.56, r=.01); [(k.cone(.26 * s, .7 * s, "#5d7fb8", x, 1.35 + .3 * s, -2.46, seg=9, mat="leaf"), k.cone(.2 * s, .5 * s, "#f4f9ff", x, 1.55 + .42 * s, -2.45, seg=9, mat="snow"), k.cone(.13 * s, .4 * s, "#f4f9ff", x, 1.55 + .8 * s, -2.45, seg=9, mat="snow")) for x, s in ((-.3, 1.2), (.35, .8), (.9, 1), (1.6, .7), (2.2, 1.1), (2.8, .9), (3.3, 1.35))]
    for a, b in (((-.95, .95), (-.95, 4.0)), ((-.95, 4.0), (-.3, 4.75)), ((-.3, 4.75), (3.3, 4.75)), ((3.3, 4.75), (3.95, 4.0)), ((3.95, 4.0), (3.95, .95)), ((3.95, .95), (-.95, .95))):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); g = math.atan2(b[1] - a[1], b[0] - a[0]); k.box(L + .3, .36, .34, C1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -2.42, 0, 0, g, r=.06, mat="metal"); n = int(L / .45); [k.sph(.045, C2, a[0] + (b[0] - a[0]) * (i + .5) / n, a[1] + (b[1] - a[1]) * (i + .5) / n, -2.24, seg=8, mat="metal") for i in range(n)]
    k.box(1.7, .55, .2, C1, 1.5, 4.78, -2.32, r=.06, mat="metal"); [k.tube([(1.5, 4.78, -2.2), (1.5 + math.cos(a) * .2, 4.78 + math.sin(a) * .2, -2.2)], .02, C2, 1, 5) for a in np.linspace(0, TAU, 7)[:6]]; k.box(4.6, .7, .24, C2, 1.5, 5.2, -2.6, r=.05, mat="metal")
    for i in range(46): x = -4.05 + i * .178; k.sph(.2, ["#17603a", "#1c7a46", "#238a52"][i % 3], x, 5.45 + .08 * math.sin(i * 1.7), -2.36, 1, .8, .9, 7, mat="leaf"); i % 4 == 1 and k.sph(.13, [GOLD, RED][i // 4 % 2], x, 5.24, -2.12, seg=14, mat="metal")
    k.at(*(lambda x, z: (M["x"] + x * math.cos(M["ry"]) + z * math.sin(M["ry"]), 0, M["z"] - x * math.sin(M["ry"]) + z * math.cos(M["ry"])))(0, .35), M["ry"])       # the sleigh, facing the camera
    b = k.base.copy(); k.box(4.2, 1.5, .34, "#1b1820", 0, 1.62, -1.15, r=.12, k=2); [k.sph(.045, "#3a3542", -1.75 + i * .5 + (j % 2) * .25, 1.35 + j * .32, -.97, 1, 1, .5, 8) for j in range(3) for i in range(8 - j % 2)]; [k.box(.16, 1.62, .42, GOLD, s * 2.15, 1.62, -1.15, r=.05, mat="metal") for s in (-1, 1)]; k.box(4.1, .3, .95, "#26222c", 0, .92, -.55, r=.1, k=2)
    side = [(.98, .3), (1.05, .62), (.96, 1.05), (.98, 1.42), (1.18, 1.62), (1.36, 1.5), (1.32, 1.28), (1.16, 1.28)]                                                       # rolled white front
    P = smooth([(0, y, z) for z, y in side], 26); V, F = [], []
    for p in P: V += [(-2.2, p[1], p[2]), (2.2, p[1], p[2])]
    F = [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(26)]; V = np.array(V); N = np.array([[0, .02, -.07]]); m = len(V); k.add((np.concatenate([V, V + N]), F + [[q + m for q in f[::-1]] for f in F]), "#fbfaff", mat="gloss"); [k.add(tube([p + [s * 2.22, 0, 0] for p in P], .075, 8), GOLD, mat="metal") for s in (-1, 1)]; k.cyl(.17, .17, 4.36, "#fbfaff", 0, 1.42, 1.22, 0, 0, PI / 2, seg=20, mat="gloss")
    star = lambda r0: prism([(math.cos(PI / 2 + i * PI / 5) * r0 * (1 if i % 2 == 0 else .42), math.sin(PI / 2 + i * PI / 5) * r0 * (1 if i % 2 == 0 else .42)) for i in range(10)], .03, .008)
    for x, y, r0 in ((-1.75, 1.0, .14), (-1.2, .82, .2), (-1.6, .55, .11), (1.65, 1.02, .22), (1.2, 1.1, .09), (1.35, .62, .16), (-.85, 1.12, .08), (1.85, .55, .1)): k.add(star(r0), "#cf1c33", x, y, 1.045, -.04, 0, x * .2, mat="gloss")
    k.cyl(.42, .42, .06, GOLD, 0, .92, 1.07, PI / 2, seg=32, mat="metal").cyl(.36, .36, .07, "#a5182c", 0, .92, 1.085, PI / 2, seg=32, mat="gloss").add(star(.15), "#fff6d8", 0, 1.02, 1.12, mat="glow").tube([(-.2, .8, 1.13), (0, .75, 1.13), (.2, .8, 1.13)], .025, "#fff6ea", 6, 6)       # plain medallion: one star over a runner
    for s in (-1, 1): k.tube([(s * 2.0, .12, -1.5), (s * 2.0, .06, 0), (s * 2.0, .1, 1.3), (s * 2.0, .4, 1.85), (s * 2.0, .75, 1.7)], .07, GOLD, 18, 8, mat="metal").box(.12, 1.0, 1.9, "#f3f0fa", s * 2.12, .8, .0, r=.05, mat="gloss").cyl(.05, .05, .35, GOLD, s * 2.0, .22, -.8, seg=8, mat="metal").cyl(.05, .05, .35, GOLD, s * 2.0, .22, .5, seg=8, mat="metal")

def merlion(k, M):
    """Our own round, friendly lion-fish on a wave, wearing a Santa hat. Not the official statue."""
    s = 1.25; k.at(M["x"], 0, M["z"], M["ry"], s); st = "#eef0fb"; k.add(lathe([(2.3, 0), (2.35, .15), (2.15, .3), (2.05, .55), (2.1, .7)], 40), "#c9c3dd").add(lathe([(2.0, .7), (1.7, .8), (0, .85)], 36), "#9fd8ee", mat="gloss")
    for i in range(11): a = i / 11 * TAU; k.clay([moved(sph(.42, 1.2, .8, .8, 12), 0, 0, 0), moved(sph(.28, 1, 1, 1, 10), .3, .3, 0)], "#e4f3ff", math.sin(a) * 1.55, .85, math.cos(a) * 1.55, 0, a, voxel=.09, tris=170, mat="snow")
    body = smooth([(0, 1.0, .1), (0, 1.9, .12), (0, 2.9, .05), (0, 3.7, .1)], 12); k.clay([tube(body, lambda t: 1.02 - .22 * t, 18), *[moved(sph(.75, seg=16), *p) for p in ((0, 3.5, .15), (0, 1.3, .0))]], st, voxel=.1, tris=1100, smoothing=5)
    for j in range(8):                                                                                                                    # overlapping scales
        y = 1.05 + j * .29; R0 = 1.07 - .23 * j / 8; n = 15
        for i in range(n): a = (i + .5 * (j % 2)) / n * TAU; k.add(moved(sph(.2, 1, 1.05, .3, 9), rx=-.2), mix("#c4d2f0", "#f4f7ff", .3 + .5 * (j % 2)), math.sin(a) * R0, y, .1 + math.cos(a) * R0, 0, a, 0, mat="gloss")
    for t in np.linspace(0, 1, 3): k.tube([(0, 1.2, -.85), (.5 + t * .3, 1.0 + t * .3, -1.5), (1.5 - t * .6, 1.4 + t * .7, -1.7), (1.9 - t * .9, 2.3 + t * .5, -1.5)], lambda q: .34 * (1 - q) + .1, st, 12, 10)
    for a in (-.55, 0, .55): k.add(moved(sph(.62, .42, 1, .16, 14), 0, .5, 0), "#dfe7fb", 1.35, 2.25, -1.55, 0, 0, a - .25, mat="gloss")                                    # tail fin
    hy = 4.65; k.clay([moved(sph(1.0, 1.02, .98, .95, 22), 0, hy, .25), moved(sph(.55, 1.15, .8, .9, 16), 0, hy - .28, 1.02), *[moved(sph(.33, seg=12), q * .3, hy - .22, 1.28) for q in (-1, 1)], moved(sph(.3, 1.2, .7, 1, 12), 0, hy - .62, 1.05)], st, voxel=.075, tris=1900, smoothing=5)
    for ring, n, R0, z, l in ((0, 15, 1.04, .38, .82), (1, 17, 1.0, -.3, .7), (2, 13, .75, -.62, .7)):                                                                    # curly mane
        for i in range(n): a = i / n * TAU + ring * .2; c, d = math.sin(a), math.cos(a); k.tube([(c * R0 * .8, hy + d * R0 * .8, .25 + z), (c * R0 * 1.12, hy + d * R0 * 1.1, .2 + z), (c * (R0 + l * .75) + .1 * d, hy + d * (R0 + l * .7) - .1 * c, .02 + z), (c * (R0 + l * .55) + .28 * d, hy + d * (R0 + l * .5) - .28 * c, .1 + z)], lambda t: .24 * (1 - t * .72), mix("#dfe3f6", "#ffffff", (i % 2) * .7), 9, 8)
    for q in (-1, 1): k.sph(.13, "#17121c", q * .38, hy + .2, 1.1, .85, 1.25, .5, 16, mat="gloss").sph(.04, "#fff", q * .38 + .04, hy + .28, 1.165, seg=8, mat="glow").tube([(q * .22, hy + .48, 1.08), (q * .42, hy + .52, 1.02), (q * .6, hy + .42, .9)], .045, "#cfd3ea", 6, 7).sph(.24, st, q * .86, hy + .62, .25, .8, 1, .5, 12).sph(.13, "#ffb9c6", q * .86, hy + .62, .36, .8, 1, .4, 10).sph(.14, "#ffb4bd", q * .62, hy - .1, 1.0, 1, .7, .4, 12)
    k.sph(.17, "#5b4a6a", 0, hy - .02, 1.52, 1.25, .8, .7, 14, mat="gloss").sph(.27, "#8a2436", 0, hy - .5, 1.36, 1, .85, .5, 16).tor(.25, .06, st, 0, hy - .5, 1.46, seg=20, side=8, sy=.85)
    k.add(tube(smooth([(0, hy + .72, .15), (0, hy + 1.3, .1), (.15, hy + 1.85, -.05), (.6, hy + 2.05, -.2), (1.0, hy + 1.7, -.25)], 14), lambda t: .88 * (1 - t) ** .75 + .1, 22), "#e01f2c").add(tube([(math.cos(a) * .9, hy + .74, .15 + math.sin(a) * .88) for a in np.linspace(0, TAU, 33)], .2, 10, closed=True), "#fff", mat="snow").sph(.27, "#fff", 1.03, hy + 1.55, -.27, seg=16, mat="snow")
    k.tor(.95, .2, "#1f9d57", 0, 3.62, .15, PI / 2, seg=32, side=10).tube([(.35, 3.6, 1.05), (.5, 3.1, 1.2), (.45, 2.5, 1.18)], .2, "#1f9d57", 9, 9, flat=.4); [k.box(.36, .06, .06, "#fff", .47, 2.6 + i * .2, 1.27, r=.02) for i in range(3)]

def drum_band(k, D):
    k.at(D["x"], 0, D["z"], D["ry"]).add(lathe([(.62, .35), (.74, .6), (.78, .85), (.74, 1.1), (.64, 1.32)], 28), "#c4141f", mat="gloss").cyl(.66, .66, .05, "#f6e6c4", 0, 1.33, 0, seg=28, bevel=.01); [k.sph(.035, GOLD, math.cos(a) * .66, 1.27, math.sin(a) * .66, seg=7, mat="metal") for a in np.linspace(0, TAU, 25)[:24]]; [k.tor(.09, .02, GOLD, math.cos(a) * .82, .85, math.sin(a) * .82, 0, PI / 2 - a, 0, seg=14, side=6, mat="metal") for a in (0, PI / 2, PI, PI * 1.5)]
    for a in (.4, 2, 3.6, 5.2): k.tube([(math.cos(a) * .85, 0, math.sin(a) * .85), (math.cos(a) * .6, .5, math.sin(a) * .6)], .05, "#8a1a20", 2, 7)

def planters(k, trees):
    r = random.Random(3)
    for t in trees:
        R0 = t["h"] * .1 + .7; k.at(t["x"], 0, t["z"]).add(lathe([(R0 + .3, 0), (R0 + .3, .55), (R0 + .22, .7), (R0 - .1, .72), (R0 - .15, .6)], 40), "#d9cfe6").add(lathe([(R0 - .1, .6), (R0 * .6, .78), (0, .8)], 30), "#2c6a3e", mat="leaf")
        for i in range(int(R0 * 6)): a = r.random() * TAU; q = R0 * (.66 + r.random() * .26); c = pick(["#2f8f4a", "#3fae58", "#d8385e", "#f3ead8", "#247a44"]); [k.sph(.16 + r.random() * .16, c, math.cos(a) * q + (r.random() - .5) * .5, .85 + r.random() * .2, math.sin(a) * q + (r.random() - .5) * .5, 1, .85, 1, 7, mat="leaf") for _ in range(2)]

def build(L):
    """One object per attraction, so the browser can skip what is off screen."""
    out = []
    def make(name, *jobs):
        k = Kit(); k.lod = True; [f(k, *a) for f, *a in jobs]; out.append(k.build("v_" + name, ao=14, reach=1.3)); print("    v_" + name, sum(len(q) - 2 for q in k.F), flush=True)
    st = [(cart, s) if s.get("cart") else (stall, s, i) for i, s in enumerate(L["STALLS"])]; make("market_west", *st[:5]); make("market_east", *st[5:10]); [make(f"stall{i}", j) for i, j in enumerate(st[10:], 10)]
    for f, key in ((christmas_tree, "XMAS_TREE"), (house, "HOUSE"), (stage, "STAGE"), (snow_yard, "SNOW"), (globe, "GLOBE"), (rink, "RINK"), (mission, "MISSION"), (merlion, "MERLION"), (drum_band, "DRUM"), (tunnel, "TUNNEL"), (skyway, "SKYWAY")): make(f.__name__, (f, L[key]))
    make("ride_bases", (ride_bases, L)); make("planters", (planters, L["TREES"])); make("lamps", *[(lamp, *p) for p in L["LAMPS"]], *[(cane, x, z, .3, 1.05) for x, z in L["CANES"]]); return out
