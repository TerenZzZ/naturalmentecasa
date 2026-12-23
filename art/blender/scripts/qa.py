"""
Controlli automatici sulla mesh unita, prima della cottura.

Conflitti di profondità ("z-fighting"): due facce visibili, rivolte dallo stesso lato e sovrapposte a meno di
DEPTH_TOLERANCE lungo la vista. A riposo una delle due vince sempre; appena il modellino si muove (passaggio
del cursore) il vincitore cambia da un pixel all'altro e la superficie sfarfalla. Lo stesso vale per la cottura:
il texel prende la luce di una faccia o dell'altra.

Il controllo lancia raggi dalla direzione della camera su punti interni di ogni faccia visibile: se il raggio
colpisce prima un'altra faccia quasi complanare e quasi alla stessa profondità, le due facce sono in conflitto.
"""
from collections import defaultdict

import bmesh
from mathutils.bvhtree import BVHTree

import lighting as L

DEPTH_TOLERANCE = 0.0015   # metri: sotto questa distanza la precisione di profondità non basta al movimento
SAMPLES = (0.0, 0.6)       # punti campione: centro e verso i vertici (lontano dagli spigoli condivisi)


def depth_conflicts(obj):
    """
    Conflitti raggruppati per coppia di parti (oggetti di origine), {(a, b): [posizioni]}, e indici delle
    facce che stanno dietro (le prime da eliminare se ridondanti, come le foglie).
    """
    me = obj.data
    names = list(obj.get("parti", []))
    bm = bmesh.new()
    bm.from_mesh(me)
    part = bm.faces.layers.int.get("parte")

    def label(face):
        n = names[face[part]] if part is not None and face[part] < len(names) else "?"
        return n.split(".")[0]

    bm.transform(obj.matrix_world)
    bm.faces.ensure_lookup_table()
    tree = BVHTree.FromBMesh(bm)
    view = L.view_vector()
    lift = 4.0
    found = defaultdict(list)
    behind = []
    for f in bm.faces:
        if f.normal.dot(view) < 0.05 or f.calc_area() < 1e-7:
            continue
        c = f.calc_center_median()
        points = [c] + [c.lerp(v.co, SAMPLES[1]) for v in f.verts]
        for p in points:
            hit, normal, index, dist = tree.ray_cast(p + view * lift, -view, lift + DEPTH_TOLERANCE)
            if hit is None or index == f.index:
                continue
            g = bm.faces[index]
            if abs(dist - lift) < DEPTH_TOLERANCE and g.normal.dot(f.normal) > 0.98:
                key = tuple(sorted((label(f), label(g))))
                found[key].append(tuple(round(x, 3) for x in p))
                behind.append(f.index)
                break
    bm.free()
    return found, behind


def report(name, found):
    total = sum(len(v) for v in found.values())
    if not total:
        print(f"[{name}] controllo profondità: nessun conflitto")
        return 0
    print(f"[{name}] controllo profondità: {total} facce in conflitto")
    for (a, b), pts in sorted(found.items(), key=lambda kv: -len(kv[1])):
        print(f"    {a} / {b}: {len(pts)}  es. {pts[0]}")
    return total
