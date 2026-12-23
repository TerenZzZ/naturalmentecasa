"""Arredi e vegetazione. Origine di ogni elemento: centro dell'impronta a terra (z = piano del pavimento)."""
import math
import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

import common as C
import materials as M


def _group(name, objs, location, rot_deg=0.0):
    """Riunisce le parti sotto un vuoto per posizionarle e ruotarle insieme."""
    empty = bpy.data.objects.new(name, None)
    C.link(empty, objs[0].users_collection[0] if objs else None)
    for o in objs:
        o.parent = empty
    empty.location = location
    empty.rotation_euler.z = math.radians(rot_deg)
    return empty


def sofa(col, location, rot_deg=0.0, width=2.2, depth=0.94):
    """Divano contemporaneo: basamento su piedini, braccioli e schienale imbottiti, cuscini morbidi."""
    fab = M.get("fabric_sand")
    parts = []
    w, d = width, depth
    arm = 0.17
    # piedini in rovere, arretrati
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(C.cylinder("divano_piede", 0.022, 0.07, (sx * (w / 2 - 0.14), sy * (d / 2 - 0.12), 0), M.get("oak_furniture"),
                                    verts=16, radius_top=0.018, col=col))
    seat_z = 0.07
    # basamento rientrato di 3 cm rispetto ai braccioli: anche dove questi si arrotondano le superfici non
    # arrivano alla stessa profondità (conflitto di profondità, sfarfallio in movimento)
    parts.append(C.soft_box("divano_base", (w - 0.06, d - 0.06, 0.2), (0, 0.0, seat_z + 0.1), fab, radius=0.022, subdiv=2, col=col))
    for sx in (-1, 1):
        parts.append(C.soft_box("divano_bracciolo", (arm, d, 0.36), (sx * (w / 2 - arm / 2), 0, seat_z + 0.18 + 0.02), fab,
                                radius=0.045, subdiv=2, col=col))
    parts.append(C.soft_box("divano_schienale", (w - 2 * arm + 0.02, 0.2, 0.42), (0, d / 2 - 0.1, seat_z + 0.21 + 0.02), fab,
                            radius=0.045, subdiv=2, col=col))
    inner = w - 2 * arm
    n = 2
    cw = inner / n
    for i in range(n):
        cx = -inner / 2 + cw * (i + 0.5)
        parts.append(C.soft_box("divano_seduta", (cw - 0.012, d - 0.24, 0.15), (cx, -0.1, seat_z + 0.2 + 0.07), fab,
                                radius=0.04, subdiv=2, cast=0.04, cuts=3, col=col))
        back = C.soft_box("divano_cuscino", (cw - 0.03, 0.2, 0.42), (cx, d / 2 - 0.26, seat_z + 0.2 + 0.14 + 0.2), fab,
                          radius=0.05, subdiv=2, cast=0.07, cuts=3, rot=(math.radians(-10), 0, 0), col=col)
        parts.append(back)
    # cuscini decorativi: oliva del marchio e crema
    parts.append(C.soft_box("cuscino_oliva", (0.44, 0.13, 0.42), (-inner / 2 + 0.3, d / 2 - 0.42, seat_z + 0.56), M.get("fabric_olive"),
                            radius=0.05, subdiv=2, cast=0.22, cuts=3, rot=(math.radians(-18), 0, math.radians(14)), col=col))
    parts.append(C.soft_box("cuscino_crema", (0.42, 0.13, 0.40), (inner / 2 - 0.3, d / 2 - 0.42, seat_z + 0.55), M.get("fabric_cream"),
                            radius=0.05, subdiv=2, cast=0.22, cuts=3, rot=(math.radians(-16), 0, math.radians(-10)), col=col))
    return _group("divano", parts, location, rot_deg)


def coffee_table(col, location, radius=0.42, height=0.36):
    """Tavolino basso in rovere: piano tondo con bordo smussato su tre gambe rastremate."""
    parts = []
    top_t = 0.036
    parts.append(C.lathe("tavolino_piano", [(0.0, 0.0), (radius - 0.01, 0.0), (radius, 0.008), (radius, top_t - 0.008),
                                            (radius - 0.01, top_t), (0.0, top_t)],
                         (0, 0, height - top_t), M.get("oak_furniture"), steps=64, col=col))
    for i in range(3):
        a = math.radians(90 + i * 120)
        leg = C.cylinder("tavolino_gamba", 0.02, height - top_t, (math.cos(a) * radius * 0.62, math.sin(a) * radius * 0.62, 0),
                         M.get("oak_furniture"), verts=16, radius_top=0.026, col=col)
        parts.append(leg)
    # oggetti sul piano: due libri e una ciotola in ceramica
    parts.append(C.box("libro1", (0.24, 0.17, 0.028), (-0.1, 0.06, height + 0.014), M.get("book_clay"), 0.003, col=col, rot=(0, 0, math.radians(18))))
    parts.append(C.box("libro2", (0.21, 0.15, 0.022), (-0.1, 0.06, height + 0.039), M.get("paper"), 0.003, col=col, rot=(0, 0, math.radians(8))))
    parts.append(C.lathe("ciotola", [(0.0, 0.0), (0.04, 0.0), (0.075, 0.03), (0.085, 0.05), (0.08, 0.052), (0.068, 0.026), (0.0, 0.012)],
                         (0.15, -0.08, height), M.get("ceramic"), steps=40, col=col))
    return _group("tavolino", parts, location)


def floor_lamp(col, location):
    """Lampada da terra minimale: base in pietra, stelo sottile bronzo, paralume in lino."""
    parts = []
    parts.append(C.lathe("lampada_base", [(0.0, 0.0), (0.16, 0.0), (0.165, 0.006), (0.16, 0.022), (0.0, 0.024)], (0, 0, 0),
                         M.get("stone"), steps=48, col=col))
    parts.append(C.cylinder("lampada_stelo", 0.009, 1.42, (0, 0, 0.024), M.get("bronze"), verts=12, col=col))
    parts.append(C.lathe("lampada_paralume", [(0.21, 0.0), (0.205, 0.002), (0.17, 0.3), (0.165, 0.302)], (0, 0, 1.3),
                         M.get("linen"), steps=56, col=col))
    for o in parts[-1:]:
        sol = o.modifiers.new("Spessore", "SOLIDIFY")
        sol.thickness = 0.004
    return _group("lampada", parts, location)


def sideboard(col, location, length=1.5, depth=0.42, height=0.52, rot_deg=0.0):
    """Madia bassa in rovere con ante a doghe verticali su zoccolo arretrato."""
    parts = []
    wood = M.get("oak_furniture")
    plinth = 0.06
    parts.append(C.box("madia_zoccolo", (length - 0.08, depth - 0.08, plinth), (0, 0, plinth / 2), M.get("joist"), 0.004, col=col))
    parts.append(C.box("madia_corpo", (length, depth, height - plinth), (0, 0, plinth + (height - plinth) / 2), wood, 0.008, 2, col=col))
    # scanalature verticali sul fronte (lato -Y prima della rotazione)
    n = int(length / 0.05)
    r = C.rng(5)
    for i in range(1, n):
        x = -length / 2 + i * length / n
        g = C.box("madia_scanalatura", (0.006, 0.004, height - plinth - 0.06), (x, -depth / 2 - 0.0005, plinth + (height - plinth) / 2),
                  M.get("joist"), 0, col=col)
        parts.append(g)
    # vaso e due libri sul piano
    parts.append(C.lathe("madia_vaso", [(0.0, 0.0), (0.05, 0.0), (0.07, 0.06), (0.06, 0.16), (0.03, 0.22), (0.032, 0.24), (0.0, 0.24)],
                         (length / 2 - 0.25, 0.02, height), M.get("ceramic"), steps=40, col=col, close_top=True))
    parts.append(C.box("madia_libro", (0.26, 0.2, 0.035), (-length / 2 + 0.3, 0.0, height + 0.0175), M.get("book_olive"), 0.003, col=col))
    return _group("madia", parts, location, rot_deg)


def _leaf_bm(bm, uvl, length, width, fold=0.25, segments=6):
    """Foglia ellittica con nervatura centrale piegata (vertici locali: base in origine, punta su +Y)."""
    left, right, mid = [], [], []
    for i in range(segments + 1):
        t = i / segments
        w = math.sin(math.pi * t) ** 0.8 * width / 2
        y = t * length
        z = -fold * width * (t * (1 - t))  # leggera curvatura lungo la foglia
        mid.append(bm.verts.new((0, y, z + fold * width * 0.25)))
        left.append(bm.verts.new((-w, y, z)))
        right.append(bm.verts.new((w, y, z)))
    faces = []
    for i in range(segments):
        for a, b in ((left, mid), (mid, right)):
            vs = [a[i], b[i], b[i + 1], a[i + 1]]
            if len({v.index for v in vs}) < 4 or vs[0] is vs[3]:
                pass
            try:
                faces.append(bm.faces.new(vs))
            except ValueError:
                pass
    return faces, left + mid + right


def leaves_object(name, placements, material, col, length, width, fold=0.25, segments=5, seed=3):
    """Un unico oggetto con molte foglie: placements = [(posizione, direzione, rollio, scala), ...]."""
    r = C.rng(seed)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.verify()
    face_rnd = []
    for pos, direction, roll, s in placements:
        faces, verts = _leaf_bm(bm, uvl, length * s, width * s, fold, segments)
        d = Vector(direction).normalized()
        rot = d.to_track_quat("Y", "Z").to_matrix().to_4x4() @ Matrix.Rotation(roll, 4, "Y")
        mat = Matrix.Translation(Vector(pos)) @ rot
        for v in verts:
            v.co = mat @ v.co
        tone = r.random()
        for f in faces:
            for loop in f.loops:
                loop[uvl].uv = (loop.vert.co.x, loop.vert.co.y)
            face_rnd.append(tone)
    obj = C.mesh_object(name, bm, material, col, smooth=True)
    attr = obj.data.attributes.new("rnd", "FLOAT", "FACE")
    for i, t in enumerate(face_rnd):
        attr.data[i].value = t
    return obj


def ceramic_pot(col, location, radius=0.2, height=0.42, material="ceramic", soil=True):
    """Vaso a profilo morbido con bordo arrotondato e terra in superficie."""
    r, h = radius, height
    prof = [(0.0, 0.0), (r * 0.72, 0.0), (r * 0.78, 0.01), (r * 0.96, h * 0.35), (r, h * 0.7), (r * 0.94, h * 0.95),
            (r * 0.93, h), (r * 0.86, h), (r * 0.86, h * 0.9)]
    parts = [C.lathe("vaso", prof, (0, 0, 0), M.get(material), steps=56, col=col)]
    if soil:
        # la terra chiude esattamente la bocca interna del vaso (fino alla parete): nessuna fessura da cui
        # traspaia lo sfondo quando il modellino ruota
        parts.append(C.cylinder("terra", r * 0.87, 0.012, (0, 0, h * 0.9 - 0.012), M.get("soil"), verts=40, col=col))
    return parts


def indoor_plant(col, location, seed=21):
    """Pianta da interno (ficus a foglia larga) in vaso di ceramica chiara."""
    r = C.rng(seed)
    parts = ceramic_pot(col, location, 0.17, 0.4)
    top = 0.38
    stems = []
    placements = []
    for i in range(5):
        a = r.uniform(0, math.tau)
        lean = r.uniform(0.08, 0.28)
        hgt = r.uniform(0.75, 1.25)
        # base degli steli sfalsata di 1,5 cm: tubi coincidenti nel punto d'origine sfarfallerebbero
        o = (math.cos(a) * 0.015, math.sin(a) * 0.015)
        pts = [(o[0], o[1], top), (math.cos(a) * lean * 0.3, math.sin(a) * lean * 0.3, top + hgt * 0.4),
               (math.cos(a) * lean, math.sin(a) * lean, top + hgt)]
        stems.append(C.tube_along("stelo", pts, 0.009, M.get("bark"), col=col))
        # foglie lungo lo stelo, alternate, rivolte verso l'esterno e in alto
        for k in range(6):
            t = 0.35 + k * 0.12
            p = Vector(pts[0]).lerp(Vector(pts[2]), t)
            b = a + (k % 2 - 0.5) * 2.2 + r.uniform(-0.4, 0.4)
            dirv = (math.cos(b) * 0.8, math.sin(b) * 0.8, r.uniform(0.25, 0.9))
            placements.append((p, dirv, r.uniform(-0.4, 0.4), r.uniform(0.8, 1.15)))
        placements.append((Vector(pts[2]), (math.cos(a) * 0.3, math.sin(a) * 0.3, 1.0), 0.0, 0.9))
    parts += stems
    parts.append(leaves_object("foglie", placements, M.get("leaf"), col, length=0.24, width=0.15, fold=0.3, segments=6, seed=seed))
    return _group("pianta", parts, location)


def olive_tree(col, location, seed=8, height=1.95):
    """
    Ulivo in vaso di terracotta: tronco nodoso che si divide in rami, chiome ovali di foglie
    lanceolate verde-argento (geometria reale, nessuna trasparenza).
    """
    r = C.rng(seed)
    pot_r, pot_h = 0.27, 0.5
    parts = []
    prof = [(0.0, 0.0), (pot_r * 0.7, 0.0), (pot_r * 0.74, 0.01), (pot_r, pot_h * 0.9), (pot_r * 1.06, pot_h * 0.92),
            (pot_r * 1.06, pot_h), (pot_r * 0.92, pot_h), (pot_r * 0.92, pot_h * 0.9)]
    parts.append(C.lathe("vaso_terracotta", prof, (0, 0, 0), M.get("terracotta"), steps=56, col=col))
    parts.append(C.cylinder("terra", pot_r * 0.93, 0.012, (0, 0, pot_h * 0.9 - 0.012), M.get("soil"), verts=40, col=col))
    base = Vector((0, 0, pot_h * 0.88))
    trunk_top = base + Vector((0.05, -0.03, height * 0.42))
    trunk = [base, base + Vector((0.03, 0.02, 0.18)), base + Vector((-0.02, 0.0, 0.42)), trunk_top]
    parts.append(C.tube_along("tronco", [tuple(p) for p in trunk], 0.05, M.get("bark"), col=col, radii=[1.0, 0.85, 0.7, 0.55]))
    placements = []
    tips = []
    for i in range(4):
        a = i * math.tau / 4 + r.uniform(-0.4, 0.4)
        out = r.uniform(0.25, 0.42)
        up = r.uniform(0.35, 0.6)
        mid = trunk_top + Vector((math.cos(a) * out * 0.45, math.sin(a) * out * 0.45, up * 0.5))
        tip = trunk_top + Vector((math.cos(a) * out, math.sin(a) * out, up))
        parts.append(C.tube_along("ramo", [tuple(trunk_top), tuple(mid), tuple(tip)], 0.025, M.get("bark"), col=col, radii=[1.0, 0.7, 0.4]))
        tips.append(tip)
    tips.append(trunk_top + Vector((0, 0, 0.75)))
    # chiome: nuvole ellissoidali di foglie attorno alle punte dei rami, distribuite in tutto il volume
    # (solo sul guscio esterno il centro restava vuoto e lo sfondo traspariva a macchie chiare)
    for c in tips:
        rx, ry, rz = r.uniform(0.28, 0.36), r.uniform(0.28, 0.36), r.uniform(0.2, 0.26)
        for _ in range(450):
            u, v = r.uniform(-1, 1), r.uniform(0, math.tau)
            k = r.uniform(0.04, 1.0) ** (1 / 3)
            off = Vector((math.sqrt(1 - u * u) * math.cos(v) * rx * k, math.sqrt(1 - u * u) * math.sin(v) * ry * k, u * rz * k))
            p = c + off
            d = off.normalized() + Vector((r.uniform(-0.6, 0.6), r.uniform(-0.6, 0.6), r.uniform(-0.2, 0.5)))
            placements.append((p, d, r.uniform(0, math.tau), r.uniform(0.8, 1.2)))
    parts.append(leaves_object("foglie_ulivo", placements, M.get("olive_leaf"), col, length=0.095, width=0.024, fold=0.1, segments=2, seed=seed))
    return _group("ulivo", parts, location)


def _planter_box(col, length, depth, height, rim=0.025, sink=0.03):
    """
    Cassone con bordo e terra ribassata di sink, in un solo pezzo: un piano di terra appoggiato sul cassone
    pieno ne coinciderebbe con la faccia superiore (conflitto di profondità, sfarfallio in movimento).
    """
    bm = C.cube_bm((length, depth, height))
    top = [f for f in bm.faces if f.normal.z > 0.9]
    bmesh.ops.inset_individual(bm, faces=top, thickness=rim, depth=0.0)      # bordo piano
    bmesh.ops.inset_individual(bm, faces=top, thickness=0.0, depth=-sink)    # pareti interne verticali
    C.box_uv(bm)
    obj = C.mesh_object("fioriera", bm, M.get("teak_furniture"), col)
    obj.data.materials.append(M.get("soil"))
    for poly in obj.data.polygons:
        if poly.normal.z > 0.9 and poly.center.z < height / 2 - sink / 2:
            poly.material_index = 1
    obj.location = (0, 0, height / 2)
    return C.add_bevel(obj, 0.006, 2)


def grass_planter(col, location, length=0.9, seed=4):
    """Fioriera bassa in legno con graminacee ornamentali (vegetazione secondaria, discreta)."""
    r = C.rng(seed)
    parts = [_planter_box(col, length, 0.32, 0.34)]
    placements = []
    for _ in range(26):
        base = Vector((r.uniform(-length / 2 + 0.06, length / 2 - 0.06), r.uniform(-0.1, 0.1), 0.31))
        for _ in range(9):
            a = r.uniform(0, math.tau)
            lean = r.uniform(0.15, 0.6)
            placements.append((base, (math.cos(a) * lean, math.sin(a) * lean, 1.0), r.uniform(0, math.tau), r.uniform(0.8, 1.3)))
    parts.append(leaves_object("graminacee", placements, M.get("olive_leaf"), col, length=0.42, width=0.014, fold=0.0, segments=4, seed=seed))
    return _group("fioriera", parts, location)


def armchair(col, location, rot_deg=0.0):
    """Poltroncina da esterno: telaio in legno a sezioni arrotondate, cuscini crema."""
    wood = M.get("teak_furniture")
    parts = []
    w, d = 0.72, 0.74
    seat = 0.3
    arm_h = 0.56
    t = 0.045
    # fianchi: gamba anteriore e posteriore + bracciolo continuo
    for sx in (-1, 1):
        x = sx * (w / 2 - t / 2)
        parts.append(C.box("poltrona_gamba_ant", (t, t, arm_h), (x, -d / 2 + t / 2 + 0.03, arm_h / 2), wood, 0.01, 2, col=col))
        parts.append(C.box("poltrona_gamba_post", (t, t, arm_h - 0.02), (x, d / 2 - t / 2, (arm_h - 0.02) / 2), wood, 0.01, 2, col=col))
        parts.append(C.box("poltrona_bracciolo", (t + 0.03, d + 0.02, 0.03), (x, 0.0, arm_h + 0.015), wood, 0.01, 2, col=col))
        # il traverso finisce dentro le gambe (testa non complanare alla loro faccia)
        parts.append(C.box("poltrona_traverso", (t * 0.8, d - 0.12, t * 0.8), (x, 0.0, 0.12), wood, 0.008, 2, col=col))
    # telaio della seduta e schienale inclinato a listelli
    parts.append(C.box("poltrona_telaio", (w - 2 * t, d - 0.08, 0.05), (0, 0.0, seat - 0.06), wood, 0.008, 2, col=col))
    for i in range(5):
        x = -w / 2 + t + 0.06 + i * (w - 2 * t - 0.12) / 4
        parts.append(C.box("poltrona_listello", (0.05, 0.03, 0.5), (x, d / 2 - 0.05, seat + 0.24), wood, 0.006, 2,
                           rot=(math.radians(-14), 0, 0), col=col))
    parts.append(C.soft_box("poltrona_seduta", (w - 2 * t - 0.01, d - 0.1, 0.12), (0, -0.02, seat + 0.02), M.get("fabric_cream"),
                            radius=0.035, subdiv=2, cast=0.1, cuts=3, col=col))
    parts.append(C.soft_box("poltrona_schienale", (w - 2 * t - 0.04, 0.12, 0.4), (0, d / 2 - 0.13, seat + 0.27), M.get("fabric_cream"),
                            radius=0.045, subdiv=2, cast=0.2, cuts=3, rot=(math.radians(-14), 0, 0), col=col))
    return _group("poltrona", parts, location, rot_deg)


def outdoor_table(col, location, radius=0.3, height=0.42):
    """Tavolino da esterno: piano tondo a listelli su base a croce, con caraffa in ceramica."""
    wood = M.get("teak_furniture")
    parts = [C.lathe("tavolino_est_piano", [(0.0, 0.0), (radius, 0.0), (radius + 0.004, 0.012), (radius, 0.03), (0.0, 0.03)],
                     (0, 0, height - 0.03), wood, steps=56, col=col)]
    for i in range(2):
        parts.append(C.box("tavolino_est_croce", (radius * 1.5, 0.04, 0.035), (0, 0, 0.018), wood, 0.006, 2,
                           rot=(0, 0, math.radians(45 + i * 90)), col=col))
    parts.append(C.cylinder("tavolino_est_fusto", 0.032, height - 0.06, (0, 0, 0.03), wood, verts=20, col=col))
    parts.append(C.lathe("caraffa", [(0.0, 0.0), (0.05, 0.0), (0.06, 0.05), (0.055, 0.14), (0.035, 0.2), (0.04, 0.215), (0.0, 0.215)],
                         (0.08, 0.04, height), M.get("ceramic"), steps=40, col=col, close_top=True))
    parts.append(C.lathe("bicchiere", [(0.0, 0.0), (0.028, 0.0), (0.032, 0.09), (0.0, 0.09)], (-0.1, -0.06, height),
                         M.get("ceramic"), steps=28, col=col))
    return _group("tavolino_esterno", parts, location)
