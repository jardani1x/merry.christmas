#!/usr/bin/env python3
"""Builds every 3D model for the website with Blender, as Python (pip install bpy).
  node tools/blender/layout.mjs > layout.json && python tools/blender/build.py layout.json OUT_DIR"""
import json, logging, pathlib, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from kit import *
import people, village, movers

def everything(L):
    t = time.time(); say = lambda n: print(f"{time.time() - t:6.1f}s {n}", flush=True)
    G = {}; G["people"] = people.crowd() + people.family(); say("people"); G["movers"] = movers.santa_team() + movers.rides(L) + movers.lion_and_otters(); say("movers"); G["nature"] = movers.nature(); say("nature")
    G["village"] = village.build(L); say("village"); return G

if __name__ == "__main__":
    L = json.loads(pathlib.Path(sys.argv[1]).read_text()); out = pathlib.Path(sys.argv[2]); out.mkdir(exist_ok=True, parents=True); reset(); G = everything(L); tri = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons)
    for g, objs in G.items(): print(g, sum(map(tri, objs)), "triangles"); g in ("movers", "people", "nature") and print("  ", {o.name: tri(o) for o in objs}); export(out / f"{g}.glb", {o.name for o in objs})
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "village.blend"), compress=True)
