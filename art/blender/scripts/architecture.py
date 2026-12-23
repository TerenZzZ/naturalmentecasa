"""Elementi architettonici: base del plastico, pavimenti a doghe, pareti, serramenti, boiserie, pergola."""
import math
import bmesh
import bpy
from mathutils import Vector

import common as C
import materials as M

PLINTH_H = 0.10        # spessore della base del plastico
PLINTH_MARGIN = 0.07   # sporgenza della base oltre pareti e pavimento


def plinth(x0, y0, x1, y1, col=None):
    """
    Base del plastico. La parte superiore coperta da pavimento e pareti viene tolta: non si vede mai e
    occuperebbe una porzione importante dell'atlante di cottura. Resta la cornice visibile.
    """
    m = PLINTH_MARGIN
    dims = (x1 - x0 + 2 * m, y1 - y0 + 2 * m, PLINTH_H)
    center = ((x0 + x1) / 2, (y0 + y1) / 2, PLINTH_H / 2)
    bm = C.cube_bm(dims)
    top = [f for f in bm.faces if f.normal.z > 0.9]
    # l'apertura è 3 cm più stretta dell'impronta: il bordo della base passa sotto pavimento e pareti
    bmesh.ops.inset_individual(bm, faces=top, thickness=m + 0.03, depth=0.0)
    bmesh.ops.delete(bm, geom=top, context="FACES_ONLY")
    C.box_uv(bm)
    obj = C.mesh_object("base", bm, M.get("plinth"), col)
    obj.location = center
    return C.add_bevel(obj, 0.012, 3)


def plank_floor(name, area, z, material, *, width, thick, gap, lengths, seed, uv_for, bevel=0.0025, col=None,
                substrate=None):
    """
    Pavimento a doghe posate "a correre" lungo X. area = (x0, y0, x1, y1).
    uv_for(rng, length) -> funzione (u_m, v_m) -> (u, v): coordinate texture per la singola doga,
    dove u_m e v_m sono metri lungo e attraverso la doga.
    Ogni doga riceve un valore "rnd" (tono) diverso.
    """
    x0, y0, x1, y1 = area
    r = C.rng(seed)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.verify()
    face_rnd = []
    y = y0
    row = 0
    while y < y1 - 1e-4:
        yb = min(y + width, y1)
        x = x0
        first = True
        while x < x1 - 1e-4:
            L = r.uniform(*lengths)
            if first:  # sfalsamento delle teste fra file successive
                L *= r.uniform(0.25, 0.95)
                first = False
            xb = min(x + L, x1)
            if x1 - xb < lengths[0] * 0.3:  # evita spezzoni troppo corti a fine fila
                xb = x1
            length = xb - x
            uvf = uv_for(r, length)
            tone = r.random()
            v = [bm.verts.new(co) for co in (
                (x, y, z), (xb, y, z), (xb, yb, z), (x, yb, z),
                (x, y, z + thick), (xb, y, z + thick), (xb, yb, z + thick), (x, yb, z + thick))]
            faces = [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
            for idx in faces:
                f = bm.faces.new([v[i] for i in idx])
                f.normal_update()
                for loop in f.loops:
                    co = loop.vert.co
                    um = co.x - x
                    vm = (co.y - y) if abs(f.normal.z) > 0.5 else (co.z - z) * 0.5 + (0 if f.normal.y < 0 else width)
                    loop[uvl].uv = uvf(um, vm)
                face_rnd.append(tone)
            x = xb + gap
        y = yb + gap
        row += 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = C.mesh_object(name, bm, material, col)
    attr = obj.data.attributes.new("rnd", "FLOAT", "FACE")
    for i, t in enumerate(face_rnd):
        attr.data[i].value = t
    C.add_bevel(obj, bevel, 1, angle=60)
    if substrate is not None:  # piano scuro sotto le fughe (sottostruttura del decking)
        C.box(name + "_sotto", (x1 - x0 - 0.01, y1 - y0 - 0.01, 0.004), ((x0 + x1) / 2, (y0 + y1) / 2, z + 0.002),
              substrate, bevel=0, col=col)
    return obj


def oak_plank_uv(r, length):
    """Rovere procedurale: UV in metri con origine casuale (ogni doga mostra una porzione diversa)."""
    ou, ov = r.uniform(0, 50), r.uniform(0, 50)
    return lambda u, v: (u + ou, v + ov)


def image_plank_uv(rects, meters_per_px, size):
    """
    Decking da immagine: ogni doga campiona un rettangolo pulito dell'immagine di riferimento,
    in scala reale (meters_per_px), con posizione casuale lungo il rettangolo e talvolta specchiata.
    """
    w_px, h_px = size

    def uv_for(r, length):
        need = length / meters_per_px / w_px  # lunghezza richiesta in unità UV
        fits = [rc for rc in rects if rc[2] - rc[0] >= need] or [max(rects, key=lambda rc: rc[2] - rc[0])]
        u0, v0, u1, v1 = r.choice(fits)
        span = min(need, u1 - u0)
        start = r.uniform(u0, u1 - span)
        flip = r.random() < 0.5
        band_h = v1 - v0
        scale_u = span / max(length, 1e-6)

        def f(um, vm):
            uu = start + um * scale_u
            if flip:
                uu = start + span - um * scale_u
            vv = v0 + min(max(vm / (meters_per_px * h_px), 0), band_h)
            return (uu, vv)
        return f
    return uv_for


def wall(name, x0, y0, x1, y1, z0, z1, material, openings=(), col=None, bevel=True):
    """
    Parete in un unico pezzo (nessuna giunta visibile sull'intonaco) con aperture rettangolari ricavate per
    differenza booleana. Le aperture si danno lungo la parete: (inizio, fine, quota inferiore, quota superiore),
    misurate dall'estremo (x0|y0).
    """
    along_x = (x1 - x0) >= (y1 - y0)
    obj = C.box(name, (x1 - x0, y1 - y0, z1 - z0), ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), material, bevel=0, col=col)
    cutters = []
    for i, (a, b, lo, hi) in enumerate(openings):
        if lo <= z0 + 1e-4:  # apertura a filo pavimento: il taglio scende appena sotto la parete
            lo = z0 - 0.01
        if along_x:
            dims, center = (b - a, (y1 - y0) + 0.1, hi - lo), (x0 + (a + b) / 2, (y0 + y1) / 2, (lo + hi) / 2)
        else:
            dims, center = ((x1 - x0) + 0.1, b - a, hi - lo), ((x0 + x1) / 2, y0 + (a + b) / 2, (lo + hi) / 2)
        cut = C.mesh_object(f"_taglio_{name}{i}", C.cube_bm(dims), material, col)  # stesso materiale per le facce del taglio
        cut.location = center
        cutters.append(cut)
        m = obj.modifiers.new(f"Apertura{i}", "BOOLEAN")
        m.operation = "DIFFERENCE"
        m.solver = "EXACT"
        m.object = cut
    if cutters:
        bpy.context.view_layer.update()
        obj = C.to_mesh(obj)
        for c in cutters:
            bpy.data.objects.remove(c)
    return [C.add_bevel(obj, 0.003, 1) if bevel else obj]


def wall_corner(name, parts, material, col=None):
    """
    Più pareti unite in un unico solido (unione booleana), smussato dopo l'unione. Due pareti accostate
    lascerebbero facce coincidenti nello spigolo e uno smusso spezzato: nella cottura diventano una linea
    tratteggiata lungo l'angolo.
    parts = [(x0, y0, x1, y1, z0, z1, openings), ...]
    """
    objs = [wall(f"{name}{i}", *p[:6], material, p[6], col=col, bevel=False)[0] for i, p in enumerate(parts)]
    base = objs[0]
    for o in objs[1:]:
        m = base.modifiers.new("Unione", "BOOLEAN")
        m.operation = "UNION"
        m.solver = "EXACT"
        m.object = o
    bpy.context.view_layer.update()
    base = C.to_mesh(base)
    for o in objs[1:]:
        bpy.data.objects.remove(o)
    base.name = name
    bm = bmesh.new()
    bm.from_mesh(base.data)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1), verts=bm.verts, edges=bm.edges)
    # i poligoni concavi lasciati dalla semplificazione si triangolano qui, in modo controllato
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4], quad_method="BEAUTY", ngon_method="BEAUTY")
    C.box_uv(bm)
    bm.to_mesh(base.data)
    bm.free()
    return [C.add_bevel(base, 0.003, 1)]


def frame_profile_box(name, p0, p1, section, material, col=None):
    """Profilo rettilineo (telaio, trave) fra due punti con sezione (a, b)."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    length = d.length
    dims = [section[0], section[1], section[1]]
    axis = max(range(3), key=lambda i: abs(d[i]))
    others = [i for i in range(3) if i != axis]
    dims = [0, 0, 0]
    dims[axis] = length
    dims[others[0]] = section[0]
    dims[others[1]] = section[1]
    return C.box(name, dims, (p0 + p1) / 2, material, bevel=min(section) * 0.12, segments=2, col=col)


def window_in_wall_x(name, x_wall, thickness, y0, y1, z0, z1, material, glass, col=None, mullion=True):
    """Finestra in una parete perpendicolare a X (telaio fisso, ante e montante centrale)."""
    t = 0.07
    depth = 0.07
    xc = x_wall
    parts = []
    # i montanti stanno fra davanzale e traverso: pezzi sovrapposti sulla stessa faccia si cuociono neri
    za, zb = z0 + t * 1.1, z1 - t
    parts.append(C.box(name + "_sx", (depth, t, zb - za), (xc, y0 + t / 2, (za + zb) / 2), material, 0.006, col=col))
    parts.append(C.box(name + "_dx", (depth, t, zb - za), (xc, y1 - t / 2, (za + zb) / 2), material, 0.006, col=col))
    parts.append(C.box(name + "_inf", (depth + 0.03, y1 - y0, t * 1.1), (xc + 0.015, (y0 + y1) / 2, z0 + t * 0.55), material, 0.006, col=col))
    parts.append(C.box(name + "_sup", (depth, y1 - y0, t), (xc, (y0 + y1) / 2, z1 - t / 2), material, 0.006, col=col))
    if mullion:
        parts.append(C.box(name + "_mont", (depth * 0.8, t * 0.9, z1 - z0 - 2 * t), (xc, (y0 + y1) / 2, (z0 + z1) / 2), material, 0.005, col=col))
    parts.append(C.box(name + "_vetro", (0.008, y1 - y0 - 2 * t, z1 - z0 - 2 * t), (xc - 0.005, (y0 + y1) / 2, (z0 + z1) / 2), glass, 0, col=col))
    return parts


def french_door_y(name, y_wall, x0, x1, z0, z1, material, glass, col=None):
    """Portafinestra a due ante in legno in una parete perpendicolare a Y (vetro con traverso basso)."""
    t = 0.075
    depth = 0.08
    yc = y_wall
    parts = []
    # telaio fisso
    parts.append(C.box(name + "_sx", (t, depth, z1 - z0 - t), (x0 + t / 2, yc, (z0 + z1 - t) / 2), material, 0.006, col=col))
    parts.append(C.box(name + "_dx", (t, depth, z1 - z0 - t), (x1 - t / 2, yc, (z0 + z1 - t) / 2), material, 0.006, col=col))
    parts.append(C.box(name + "_sup", (x1 - x0, depth, t), ((x0 + x1) / 2, yc, z1 - t / 2), material, 0.006, col=col))
    # due ante: telaio + zoccolo + vetro
    xm = (x0 + x1) / 2
    for i, (a, b) in enumerate(((x0 + t, xm), (xm, x1 - t))):
        w = b - a
        cx = (a + b) / 2
        za, zb = z0, z1 - t
        parts.append(C.box(f"{name}_anta{i}_v1", (0.06, depth * 0.8, zb - za), (a + 0.03, yc - 0.005, (za + zb) / 2), material, 0.005, col=col))
        parts.append(C.box(f"{name}_anta{i}_v2", (0.06, depth * 0.8, zb - za), (b - 0.03, yc - 0.005, (za + zb) / 2), material, 0.005, col=col))
        parts.append(C.box(f"{name}_anta{i}_zoc", (w - 0.12, depth * 0.8, 0.22), (cx, yc - 0.005, za + 0.11), material, 0.005, col=col))
        parts.append(C.box(f"{name}_anta{i}_sup", (w - 0.12, depth * 0.8, 0.06), (cx, yc - 0.005, zb - 0.03), material, 0.005, col=col))
        parts.append(C.box(f"{name}_anta{i}_vetro", (w - 0.12, 0.01, zb - za - 0.28), (cx, yc, za + 0.22 + (zb - za - 0.28) / 2), glass, 0, col=col))
    return parts


def skirting_along(name, p0, p1, height, depth, material, col=None):
    return frame_profile_box(name, (*p0, 0), (*p1, 0), (depth, height), material, col=col)


def slat_wall_y(name, y_face, x0, x1, z0, z1, material, slat=0.045, gap=0.025, depth=0.03, col=None, seed=7):
    """Boiserie a listelli verticali applicata a una parete perpendicolare a Y (faccia a y = y_face)."""
    r = C.rng(seed)
    objs = []
    x = x0
    i = 0
    # pannello di fondo scuro tra i listelli
    objs.append(C.box(name + "_fondo", (x1 - x0, 0.01, z1 - z0), ((x0 + x1) / 2, y_face - 0.005, (z0 + z1) / 2),
                      M.get("slat_back"), 0, col=col))
    while x + slat <= x1 + 1e-4:
        o = C.box(f"{name}_{i}", (slat, depth, z1 - z0), (x + slat / 2, y_face - 0.01 - depth / 2, (z0 + z1) / 2),
                  material, bevel=0.004, segments=2, col=col)
        bm = bmesh.new()
        bm.from_mesh(o.data)
        C.box_uv(bm, offset=(r.uniform(0, 40), r.uniform(0, 40)), rotate=True)
        bm.to_mesh(o.data)
        bm.free()
        C.set_face_attr(o, "rnd", r.random())
        objs.append(o)
        x += slat + gap
        i += 1
    return objs


def pergola(name, x0, y0, x1, y1, z_base, height, material, col=None, lamella_angle=-48.0):
    """
    Pergola in legno a lamelle: quattro montanti, travi perimetrali, lamelle parallele lungo Y
    ruotate attorno al proprio asse (luce filtrata a strisce sul decking).
    """
    post = 0.12
    beam_h, beam_w = 0.22, 0.09
    top = z_base + height
    objs = []
    for i, (px, py) in enumerate(((x0, y0), (x1, y0), (x1, y1), (x0, y1))):
        # il montante finisce dentro le travi: con la testa complanare alla faccia superiore delle travi le due
        # facce sovrapposte si cuocerebbero nere
        h_post = height - 0.06
        objs.append(C.box(f"{name}_montante{i}", (post, post, h_post), (px, py, z_base + h_post / 2), material, 0.008, 2, col=col))
        # piastra di base (collegamento al piano)
        objs.append(C.box(f"{name}_piastra{i}", (post + 0.05, post + 0.05, 0.012), (px, py, z_base + 0.006), M.get("bronze"), 0.002, 1, col=col))
    zt = top - beam_h / 2
    # travi lungo X (fronte e retro), sporgenti oltre i montanti
    over = 0.18
    for j, py in enumerate((y0, y1)):
        objs.append(C.box(f"{name}_trave_x{j}", (x1 - x0 + 2 * over, beam_w, beam_h), ((x0 + x1) / 2, py, zt), material, 0.006, 2, col=col))
    # travi lungo Y (fianchi), appena più basse
    for j, px in enumerate((x0, x1)):
        objs.append(C.box(f"{name}_trave_y{j}", (beam_w, y1 - y0 - beam_w, beam_h * 0.8), (px, (y0 + y1) / 2, zt - beam_h * 0.05), material, 0.006, 2, col=col))
    # lamelle tra le travi lungo X: profilo 160 x 28 mm, passo 180 mm
    lam_w, lam_t, pitch = 0.16, 0.028, 0.18
    span = y1 - y0 - beam_w
    x = x0 + beam_w / 2 + pitch / 2
    k = 0
    r = C.rng(11)
    while x < x1 - beam_w / 2 - pitch / 2 + 1e-4:
        o = C.box(f"{name}_lamella{k}", (lam_w, span, lam_t), (x, (y0 + y1) / 2, zt + 0.01), material, 0.004, 1,
                  rot=(0, math.radians(lamella_angle), 0), col=col)
        C.set_face_attr(o, "rnd", r.random())
        objs.append(o)
        x += pitch
        k += 1
    return objs
