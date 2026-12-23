"""
Materiali PBR (Principled BSDF: colore base, rugosità, rilievo/normali) dei modellini.

Le variazioni fra elementi uguali (doghe, foglie, listelli) arrivano dall'attributo di faccia "rnd" (0..1),
assegnato dalla geometria. Le texture d'immagine stanno in art/blender/textures: sostituendo i file e
rilanciando la generazione cambia il materiale senza toccare la modellazione.
"""
import bpy

import config
from config import PALETTE

_cache = {}


class N:
    """Piccolo aiuto per costruire alberi di nodi leggibili."""

    def __init__(self, mat):
        self.nt = mat.node_tree
        self.nt.nodes.clear()
        self.out = self.nt.nodes.new("ShaderNodeOutputMaterial")
        self.bsdf = self.add("ShaderNodeBsdfPrincipled")
        self.link(self.bsdf.outputs["BSDF"], self.out.inputs["Surface"])

    def add(self, kind, **props):
        n = self.nt.nodes.new(kind)
        for k, v in props.items():
            setattr(n, k, v)
        return n

    def link(self, a, b):
        self.nt.links.new(a, b)

    def set(self, node, name, value):
        node.inputs[name].default_value = value

    def rnd(self):
        a = self.add("ShaderNodeAttribute", attribute_type="GEOMETRY", attribute_name="rnd")
        return a.outputs["Fac"]

    def uv(self, name="UVMap"):
        return self.add("ShaderNodeUVMap", uv_map=name).outputs["UV"]

    def noise(self, vector, scale, detail=2.0, roughness=0.5, distortion=0.0):
        n = self.add("ShaderNodeTexNoise")
        if vector is not None:
            self.link(vector, n.inputs["Vector"])
        self.set(n, "Scale", scale)
        self.set(n, "Detail", detail)
        self.set(n, "Roughness", roughness)
        self.set(n, "Distortion", distortion)
        return n

    def mapping(self, vector, scale=(1, 1, 1), loc=(0, 0, 0)):
        m = self.add("ShaderNodeMapping")
        self.link(vector, m.inputs["Vector"])
        m.inputs["Scale"].default_value = scale
        m.inputs["Location"].default_value = loc
        return m.outputs["Vector"]

    def ramp(self, fac, stops):
        r = self.add("ShaderNodeValToRGB")
        self.link(fac, r.inputs["Fac"])
        els = r.color_ramp.elements
        els[0].position, els[0].color = stops[0]
        els[1].position, els[1].color = stops[-1]
        for pos, col in stops[1:-1]:
            e = els.new(pos)
            e.color = col
        return r.outputs["Color"]

    def math(self, op, a, b=None, c=None, clamp=False):
        m = self.add("ShaderNodeMath", operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b, c)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                m.inputs[i].default_value = v
            else:
                self.link(v, m.inputs[i])
        return m.outputs[0]

    def mix(self, fac, a, b, blend="MIX"):
        m = self.add("ShaderNodeMix", data_type="RGBA", blend_type=blend)
        ca = next(s for s in m.inputs if s.name == "A" and s.type == "RGBA")
        cb = next(s for s in m.inputs if s.name == "B" and s.type == "RGBA")
        out = next(s for s in m.outputs if s.type == "RGBA")
        for sock, v in ((m.inputs[0], fac), (ca, a), (cb, b)):
            if isinstance(v, (int, float)):
                sock.default_value = v
            elif isinstance(v, tuple):
                sock.default_value = v
            else:
                self.link(v, sock)
        return out

    def hsv(self, color, h=0.5, s=1.0, v=1.0):
        n = self.add("ShaderNodeHueSaturation")
        self.link(color, n.inputs["Color"])
        for name, val in (("Hue", h), ("Saturation", s), ("Value", v)):
            if isinstance(val, (int, float)):
                n.inputs[name].default_value = val
            else:
                self.link(val, n.inputs[name])
        return n.outputs["Color"]

    def bump(self, height, strength, distance=0.002, normal=None):
        b = self.add("ShaderNodeBump")
        self.set(b, "Strength", strength)
        self.set(b, "Distance", distance)
        self.link(height, b.inputs["Height"])
        if normal is not None:
            self.link(normal, b.inputs["Normal"])
        self.link(b.outputs["Normal"], self.bsdf.inputs["Normal"])
        return b

    def image(self, path, non_color=False, vector=None):
        img = bpy.data.images.load(str(path), check_existing=True)
        if non_color:
            img.colorspace_settings.name = "Non-Color"
        t = self.add("ShaderNodeTexImage", image=img, interpolation="Cubic")
        if vector is not None:
            self.link(vector, t.inputs["Vector"])
        return t


def _new(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    return mat, N(mat)


def _plain(name, color, rough=0.8, bump_scale=0.0, bump_strength=0.0, var=0.0, sheen=0.0, spec=0.5):
    mat, n = _new(name)
    col = color
    if var:
        noise = n.noise(None, 6.0, 3.0)
        v = n.math("MULTIPLY_ADD", noise.outputs["Fac"], var, 1.0 - var / 2)
        base = n.add("ShaderNodeRGB")
        base.outputs[0].default_value = color
        col = n.hsv(base.outputs[0], v=v)
        n.link(col, n.bsdf.inputs["Base Color"])
    else:
        n.set(n.bsdf, "Base Color", color)
    n.set(n.bsdf, "Roughness", rough)
    n.set(n.bsdf, "Specular IOR Level", spec)
    if sheen:
        n.set(n.bsdf, "Sheen Weight", sheen)
    if bump_strength:
        b = n.noise(None, bump_scale, 4.0, 0.6)
        n.bump(b.outputs["Fac"], bump_strength)
    return mat


def plaster(name, color):
    """Intonaco a grana fine, con leggere velature."""
    mat, n = _new(name)
    tc = n.add("ShaderNodeTexCoord").outputs["Object"]
    cloud = n.noise(tc, 1.6, 4.0, 0.55)
    base = n.add("ShaderNodeRGB")
    base.outputs[0].default_value = color
    col = n.hsv(base.outputs[0], v=n.math("MULTIPLY_ADD", cloud.outputs["Fac"], 0.08, 0.96))
    n.link(col, n.bsdf.inputs["Base Color"])
    n.set(n.bsdf, "Roughness", 0.92)
    n.set(n.bsdf, "Specular IOR Level", 0.3)
    grain = n.noise(tc, 120.0, 3.0, 0.7)
    n.bump(grain.outputs["Fac"], 0.12, 0.001)
    return mat


def oak(name, light=None, dark=None, figure=1.0):
    """
    Rovere procedurale: anelli di accrescimento distorti (wave) + pori allungati lungo la fibra.
    UV in metri, u lungo la fibra. Ogni doga ha UV sfalsate e un valore "rnd" per il tono.
    """
    light = light or PALETTE["oak_light"]
    dark = dark or PALETTE["oak_dark"]
    mat, n = _new(name)
    uv = n.uv()
    rnd = n.rnd()
    # venatura: linee sottili di legno tardivo parallele alla fibra (variano lungo v), deformate dal rumore
    # in modo da formare le "fiamme" tipiche del rovere segato tangenziale
    stretched = n.mapping(uv, scale=(0.5, 9.0, 1.0))
    wave = n.add("ShaderNodeTexWave", wave_type="BANDS", bands_direction="Y", wave_profile="SIN")
    n.link(stretched, wave.inputs["Vector"])
    n.set(wave, "Scale", 1.0)
    n.set(wave, "Distortion", 9.0 * figure)
    n.set(wave, "Detail", 4.0)
    n.set(wave, "Detail Scale", 1.2)
    n.set(wave, "Detail Roughness", 0.6)
    lines = n.ramp(wave.outputs["Fac"], [(0.0, (0, 0, 0, 1)), (0.62, (0.05, 0.05, 0.05, 1)), (0.86, (1, 1, 1, 1)), (1.0, (0.4, 0.4, 0.4, 1))])
    # striature larghe lungo la fibra (alburno/durame): ampie e morbide. Più fitte (2-3 cm) e contrastate,
    # alla scala del modellino in pagina si leggevano come righe di bambù
    streak = n.noise(n.mapping(uv, scale=(0.4, 12.0, 1.0)), 1.0, 2.0, 0.5)
    streaks = n.ramp(streak.outputs["Fac"], [(0.3, (0, 0, 0, 1)), (0.7, (1, 1, 1, 1))])
    # pori: rumore molto allungato lungo la fibra
    pores = n.noise(n.mapping(uv, scale=(4.0, 260.0, 1.0)), 1.0, 2.0, 0.6)
    pore_mask = n.ramp(pores.outputs["Fac"], [(0.0, (1, 1, 1, 1)), (0.38, (1, 1, 1, 1)), (0.45, (0.86, 0.86, 0.86, 1)), (0.52, (1, 1, 1, 1)), (1.0, (1, 1, 1, 1))])
    col = n.mix(n.math("MULTIPLY", streaks, 0.25), light, dark)
    col = n.mix(n.math("MULTIPLY", lines, 0.55), col, dark)
    col = n.mix(1.0, col, pore_mask, "MULTIPLY")
    # tono della singola doga: variazione contenuta (±4% luminosità, ±5% saturazione)
    col = n.hsv(col, h=n.math("MULTIPLY_ADD", rnd, 0.012, 0.494), s=n.math("MULTIPLY_ADD", rnd, 0.1, 0.95),
                v=n.math("MULTIPLY_ADD", rnd, 0.12, 0.94))
    n.link(col, n.bsdf.inputs["Base Color"])
    n.set(n.bsdf, "Roughness", 0.6)
    n.set(n.bsdf, "Specular IOR Level", 0.4)
    h = n.math("ADD", n.math("MULTIPLY", lines, 0.4), n.math("MULTIPLY", pore_mask, 0.6))
    n.bump(h, 0.1, 0.0015)
    return mat


def teak_image(name):
    """Decking dal riferimento del cliente (texture preparate da textures.py). UV = coordinate immagine."""
    mat, n = _new(name)
    uv = n.uv()
    rnd = n.rnd()
    folder = config.TEXTURES / "teak"
    alb = n.image(folder / "teak_albedo.png", vector=uv)
    rough = n.image(folder / "teak_roughness.png", True, uv)
    nor = n.image(folder / "teak_normal.png", True, uv)
    col = n.hsv(alb.outputs["Color"], s=n.math("MULTIPLY_ADD", rnd, 0.1, 0.82), v=n.math("MULTIPLY_ADD", rnd, 0.12, 0.93))
    n.link(col, n.bsdf.inputs["Base Color"])
    n.link(rough.outputs["Color"], n.bsdf.inputs["Roughness"])
    nm = n.add("ShaderNodeNormalMap", uv_map="UVMap")
    n.set(nm, "Strength", 0.6)
    n.link(nor.outputs["Color"], nm.inputs["Color"])
    n.link(nm.outputs["Normal"], n.bsdf.inputs["Normal"])
    n.set(n.bsdf, "Specular IOR Level", 0.4)
    return mat


def fabric(name, color, sheen=0.35):
    return _plain(name, color, rough=0.96, bump_scale=420.0, bump_strength=0.06, var=0.06, sheen=sheen, spec=0.25)


def foliage(name, color):
    """Foglie: tono variato per foglia (rnd) e venatura leggera."""
    mat, n = _new(name)
    rnd = n.rnd()
    base = n.add("ShaderNodeRGB")
    base.outputs[0].default_value = color
    col = n.hsv(base.outputs[0], h=n.math("MULTIPLY_ADD", rnd, 0.05, 0.475), s=n.math("MULTIPLY_ADD", rnd, 0.3, 0.85),
                v=n.math("MULTIPLY_ADD", rnd, 0.45, 0.8))
    n.link(col, n.bsdf.inputs["Base Color"])
    n.set(n.bsdf, "Roughness", 0.55)
    n.set(n.bsdf, "Specular IOR Level", 0.4)
    mat.use_backface_culling = False
    return mat


def get(name):
    """Materiali condivisi dai due modellini (stessa "cartella campioni" dello studio)."""
    if name in _cache:
        return _cache[name]
    P = PALETTE
    makers = {
        "plinth": lambda: _plain("plinth", P["plinth"], 0.9, 60.0, 0.05, var=0.04, spec=0.3),
        "plaster_interior": lambda: plaster("plaster_interior", P["plaster_interior"]),
        "plaster_exterior": lambda: plaster("plaster_exterior", P["plaster_exterior"]),
        "oak_floor": lambda: oak("oak_floor"),
        "oak_furniture": lambda: oak("oak_furniture", light=config.srgb("#c99f72"), dark=config.srgb("#9a6d45"), figure=0.8),
        "oak_frame": lambda: oak("oak_frame", light=config.srgb("#c29669"), dark=config.srgb("#93683f"), figure=0.6),
        "pergola_wood": lambda: oak("pergola_wood", light=config.srgb("#c8a177"), dark=config.srgb("#a47a50"), figure=0.5),
        "teak_deck": lambda: teak_image("teak_deck"),
        "teak_furniture": lambda: oak("teak_furniture", light=config.srgb("#b07a4c"), dark=config.srgb("#80532f"), figure=0.7),
        "fabric_sand": lambda: fabric("fabric_sand", P["fabric_sand"]),
        "fabric_cream": lambda: fabric("fabric_cream", P["fabric_cream"]),
        "fabric_olive": lambda: fabric("fabric_olive", P["fabric_olive"]),
        "linen": lambda: _plain("linen", P["linen"], 0.95, 300.0, 0.04, spec=0.2),
        "ceramic": lambda: _plain("ceramic", P["ceramic"], 0.38, 30.0, 0.02, var=0.03, spec=0.6),
        "terracotta": lambda: _plain("terracotta", P["terracotta"], 0.88, 40.0, 0.06, var=0.10, spec=0.3),
        "stone": lambda: _plain("stone", P["stone"], 0.7, 80.0, 0.04, var=0.08, spec=0.4),
        "bronze": lambda: _plain("bronze", P["bronze"], 0.45, spec=0.5),
        "leaf": lambda: foliage("leaf", P["leaf"]),
        "olive_leaf": lambda: foliage("olive_leaf", P["olive_leaf"]),
        "bark": lambda: _plain("bark", P["bark"], 0.9, 90.0, 0.25, var=0.15, spec=0.2),
        "soil": lambda: _plain("soil", P["soil"], 1.0, 200.0, 0.2, var=0.2, spec=0.1),
        "glass": lambda: _plain("glass", P["glass"], 0.08, spec=0.8),
        "joist": lambda: _plain("joist", P["joist"], 0.9, spec=0.2),
        "slat_back": lambda: _plain("slat_back", config.srgb("#6f5a46"), 0.9, spec=0.2),
        "paper": lambda: _plain("paper", config.srgb("#e9e1d3"), 0.9, spec=0.2),
        "book_olive": lambda: _plain("book_olive", config.srgb("#8a8456"), 0.85, spec=0.2),
        "book_clay": lambda: _plain("book_clay", config.srgb("#b49477"), 0.85, spec=0.2),
    }
    _cache[name] = makers[name]()
    return _cache[name]


def reset_cache():
    _cache.clear()
