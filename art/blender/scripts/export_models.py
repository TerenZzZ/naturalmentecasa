"""
Dalla scena modellata agli asset per il web:

1. inquadratura (camera ortografica condivisa, stessa scala per i due modellini)
2. render statico di qualità (Cycles, materiali PBR completi)
3. cottura della luce: tutte le parti unite in un'unica mesh, facce mai visibili scartate, nuova UV
   "bake" e atlante diffuso (luce diretta + indiretta + colore) in un'unica texture
4. ombra a terra: catturata dall'alto con un piano shadow catcher, salvata come texture con trasparenza
5. GLB: mesh cotta + piano d'ombra + camera (il sito usa la camera del file: inquadratura identica)
6. anteprima: render della scena cotta dalla stessa camera, PNG trasparente per npm run images
"""
import json
import math
import bmesh
import bpy
import numpy as np
from mathutils import Vector

import common as C
import config
import lighting as L

FOLIAGE = {"leaf", "olive_leaf"}
PART_ATTR = "parte"


def scene_meshes():
    return [o for o in bpy.context.scene.objects if o.type in {"MESH", "CURVE"} and not o.name.startswith("_")]


# --- 1. inquadratura --------------------------------------------------------------------------------

def framing_file():
    return config.BUILD / "framing.json"


def measure(cam, footprint):
    x0, y0, x1, y1 = footprint
    target = Vector(((x0 + x1) / 2, (y0 + y1) / 2, 0.0))  # centro della base, a terra
    return target, L.projected_extent(cam, scene_meshes(), target)


def shared_width(name, extent):
    """Larghezza di cornice comune: il massimo fra i modellini già misurati (stessa scala visiva)."""
    config.BUILD.mkdir(parents=True, exist_ok=True)
    data = json.loads(framing_file().read_text()) if framing_file().exists() else {}
    data[name] = L.required_width(extent)
    framing_file().write_text(json.dumps(data, indent=2))
    return max(data.values())


# --- 2. render di qualità ---------------------------------------------------------------------------

def ground_catcher(footprint, margin=1.6):
    x0, y0, x1, y1 = footprint
    bm = C.cube_bm((x1 - x0 + 2 * margin, y1 - y0 + 2 * margin, 0.0))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    me = bpy.data.meshes.new("_terra")
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new("_terra", me)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = ((x0 + x1) / 2, (y0 + y1) / 2, 0.0)
    obj.is_shadow_catcher = True
    return obj


def render(path, size, samples, denoise=True):
    scene = bpy.context.scene
    L.setup_cycles(scene, samples, size)
    scene.cycles.use_denoising = denoise
    scene.render.filepath = str(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.render.render(write_still=True)
    print("render:", path)


# --- 3. cottura -------------------------------------------------------------------------------------

def join_for_bake(name):
    """
    Copia unita della scena: modificatori applicati, trasformazioni incorporate. Gli originali vengono
    eliminati (la sorgente .blend è già salvata): lasciati in scena si sovrapporrebbero alle copie
    e le oscurerebbero durante la cottura.
    """
    objs = []
    originals = scene_meshes()
    for o in originals:
        dup = o.copy()
        if o.data:
            dup.data = o.data.copy()
        bpy.context.scene.collection.objects.link(dup)
        dup.matrix_world = o.matrix_world.copy()
        objs.append(C.finalize(dup) if dup.type == "MESH" else C.to_mesh(dup))
    # ogni faccia ricorda la parte di origine (diagnostica: qa.py nomina gli oggetti in conflitto)
    names = []
    for i, o in enumerate(objs):
        names.append(o.name)
        attr = o.data.attributes.new(PART_ATTR, "INT", "FACE")
        attr.data.foreach_set("value", [i] * len(o.data.polygons))
    C.apply_transforms(objs)
    for o in originals:
        bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = name
    joined["parti"] = names
    return joined


def cull_hidden_faces(obj):
    """Scarta le facce rivolte lontano dalla camera (eccetto le foglie, sottili e viste da entrambi i lati)."""
    view = L.view_vector()
    keep_mats = {i for i, m in enumerate(obj.data.materials) if m and m.name in FOLIAGE}
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    drop = [f for f in bm.faces if f.material_index not in keep_mats and f.normal.dot(view) < config.CULL_DOT]
    before = len(bm.faces)
    bmesh.ops.delete(bm, geom=drop, context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    print(f"facce: {before} -> {len(obj.data.polygons)}")


def remove_foliage_conflicts(obj, faces):
    """
    Foglie che si incrociano quasi complanari (qa.depth_conflicts): si elimina la faccia dietro, coperta da
    quella davanti a meno di un millimetro. Invisibile a riposo, toglie lo sfarfallio in movimento.
    """
    mats = obj.data.materials
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()
    drop = [bm.faces[i] for i in faces if mats[bm.faces[i].material_index].name in FOLIAGE]
    bmesh.ops.delete(bm, geom=drop, context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    print(f"foglie sovrapposte rimosse: {len(drop)}")


def bake_uv(obj):
    me = obj.data
    uv = me.uv_layers.new(name="bake")
    me.uv_layers.active = uv
    for layer in me.uv_layers:
        layer.active_render = layer.name == "UVMap"
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0015, area_weight=0.0,
                             correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    weight_islands(obj)
    _pack(obj)
    # gli smussi di pochi millimetri diventano isole larghe meno di un pixel: cotte così danno linee
    # tratteggiate lungo gli spigoli. Si allargano solo nel verso sottile, poi si reimpacchetta.
    if widen_thin_islands(obj, config.BAKE["min_island_px"] / config.BAKE["size"]):
        _pack(obj)


def _pack(obj):
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(rotate=True, margin=config.BAKE["island_margin"])
    bpy.ops.object.mode_set(mode="OBJECT")


# Densità di texel per superficie (rapporto d'area rispetto al resto): il pavimento è il protagonista,
# le foglie e le superfici scure visibili solo attraverso le fughe ne ricevono molto meno.
TEXEL_WEIGHTS = {"floor_top": 2.2, "foliage": 0.7, "dark": 0.04}
FLOORS = {"oak_floor", "teak_deck"}


def _face_weight(f, mats):
    name = mats[f.material_index].name if f.material_index < len(mats) else ""
    if name in FLOORS and f.normal.z > 0.9:
        return TEXEL_WEIGHTS["floor_top"]
    if name in FOLIAGE:
        return TEXEL_WEIGHTS["foliage"]
    if name in {"joist", "slat_back"}:
        return TEXEL_WEIGHTS["dark"]
    return 1.0


def _islands(bm, uvl):
    """Isole UV: gruppi di facce collegate da spigoli con le stesse coordinate UV."""
    bm.faces.ensure_lookup_table()
    parent = list(range(len(bm.faces)))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for e in bm.edges:
        if len(e.link_faces) != 2:
            continue
        f1, f2 = e.link_faces
        a = {l.vert.index: l[uvl].uv.copy() for l in f1.loops if l.vert in e.verts}
        b = {l.vert.index: l[uvl].uv.copy() for l in f2.loops if l.vert in e.verts}
        if all((a[k] - b[k]).length < 1e-6 for k in a):
            parent[find(f1.index)] = find(f2.index)
    groups = {}
    for f in bm.faces:
        groups.setdefault(find(f.index), []).append(f)
    return list(groups.values())


def weight_islands(obj):
    """Ridimensiona le isole UV secondo TEXEL_WEIGHTS prima dell'impacchettamento (che conserva le proporzioni)."""
    me = obj.data
    mats = me.materials
    bm = bmesh.new()
    bm.from_mesh(me)
    uvl = bm.loops.layers.uv["bake"]
    for faces in _islands(bm, uvl):
        w = max(_face_weight(f, mats) for f in faces)
        if abs(w - 1.0) < 1e-3:
            continue
        s = math.sqrt(w)
        loops = [l for f in faces for l in f.loops]
        cu = sum(l[uvl].uv.x for l in loops) / len(loops)
        cv = sum(l[uvl].uv.y for l in loops) / len(loops)
        for l in loops:
            l[uvl].uv.x = cu + (l[uvl].uv.x - cu) * s
            l[uvl].uv.y = cv + (l[uvl].uv.y - cv) * s
    bm.to_mesh(me)
    bm.free()


def widen_thin_islands(obj, min_width):
    """
    Allarga lungo l'asse minore (analisi delle componenti principali delle UV) le isole più sottili di
    min_width (frazione dell'atlante). La texture si stira solo attraverso lo smusso: invisibile.
    Restituisce il numero di isole modificate.
    """
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uvl = bm.loops.layers.uv["bake"]
    changed = 0
    for faces in _islands(bm, uvl):
        loops = [l for f in faces for l in f.loops]
        pts = np.array([(l[uvl].uv.x, l[uvl].uv.y) for l in loops])
        c = pts.mean(axis=0)
        q = pts - c
        _, vecs = np.linalg.eigh(q.T @ q)
        minor, major = vecs[:, 0], vecs[:, 1]
        a, b = q @ minor, q @ major
        width, length = a.max() - a.min(), b.max() - b.min()
        if width >= min_width or length < 2 * width:
            continue
        k = min(min_width / max(width, 1e-7), 40.0)
        out = c + np.outer(b, major) + np.outer(a * k, minor)
        for l, p in zip(loops, out):
            l[uvl].uv = (float(p[0]), float(p[1]))
        changed += 1
    bm.to_mesh(me)
    bm.free()
    print(f"isole sottili allargate: {changed}")
    return changed


def bake(obj, name):
    scene = bpy.context.scene
    L.setup_cycles(scene, config.BAKE["samples"], (64, 64))
    scene.cycles.use_denoising = False
    size = config.BAKE["size"]
    img = bpy.data.images.new(f"{name}_bake", size, size, alpha=False, float_buffer=True)
    for m in obj.data.materials:
        nt = m.node_tree
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        uvn = nt.nodes.new("ShaderNodeUVMap")
        uvn.uv_map = "bake"
        nt.links.new(uvn.outputs["UV"], tex.inputs["Vector"])
        for n in nt.nodes:
            n.select = False
        tex.select = True
        nt.nodes.active = tex
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    scene.render.bake.margin = config.BAKE["margin"]
    scene.render.bake.margin_type = "EXTEND"
    scene.render.bake.use_clear = True
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT", "COLOR"}, margin=config.BAKE["margin"], use_clear=True)
    _denoise(img)
    path = config.BUILD / f"{name}_bake.png"
    img.filepath_raw = str(path)
    img.file_format = "PNG"
    _save_srgb(img, path)
    return path


def _denoise(img):
    """Leggero filtro bilaterale sull'atlante (attenua il rumore residuo senza ammorbidire fughe e spigoli)."""
    w, h = img.size
    px = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(px)
    a = px.reshape(h, w, 4)
    rgb = a[..., :3]
    acc = np.zeros_like(rgb)
    wsum = np.zeros(rgb.shape[:2] + (1,), np.float32)
    sigma_r = 0.04
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            sh = np.roll(np.roll(rgb, dy, 0), dx, 1)
            d = ((sh - rgb) ** 2).sum(axis=2, keepdims=True)
            wgt = np.exp(-d / (2 * sigma_r ** 2)) * (1.0 if dx == dy == 0 else 0.6)
            acc += sh * wgt
            wsum += wgt
    a[..., :3] = acc / wsum
    img.pixels.foreach_set(a.ravel())


def _save_srgb(img, path):
    """Salva un'immagine float (lineare) come PNG sRGB a 8 bit."""
    w, h = img.size
    px = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(px)
    a = px.reshape(h, w, 4)
    rgb = np.clip(a[..., :3], 0, 1)
    srgb = np.where(rgb <= 0.0031308, rgb * 12.92, 1.055 * np.power(rgb, 1 / 2.4) - 0.055)
    out = bpy.data.images.new(path.stem, w, h, alpha=a.shape[2] == 4)
    data = np.dstack([srgb, a[..., 3:4]]).astype(np.float32)
    out.pixels.foreach_set(data.ravel())
    out.filepath_raw = str(path)
    out.file_format = "PNG"
    path.parent.mkdir(parents=True, exist_ok=True)
    out.save()
    bpy.data.images.remove(out)


# --- 4. ombra a terra -------------------------------------------------------------------------------

def shadow_texture(footprint, name, margin=1.6, res=1024):
    """Ombra portata e di contatto sul piano d'appoggio, vista dall'alto (alfa = intensità)."""
    scene = bpy.context.scene
    x0, y0, x1, y1 = footprint
    catcher = ground_catcher(footprint, margin)
    hidden = []
    for o in scene_meshes():
        o.visible_camera = False
        hidden.append(o)
    w, h = x1 - x0 + 2 * margin, y1 - y0 + 2 * margin
    cam_data = bpy.data.cameras.new("_dall_alto")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = max(w, h)
    top = bpy.data.objects.new("_dall_alto", cam_data)
    scene.collection.objects.link(top)
    top.location = ((x0 + x1) / 2, (y0 + y1) / 2, 20)
    top.rotation_euler = (0, 0, 0)
    prev_cam = scene.camera
    scene.camera = top
    rx = res if w >= h else int(res * w / h)
    ry = res if h >= w else int(res * h / w)
    path = config.BUILD / f"{name}_shadow_raw.png"
    render(path, (rx, ry), 256)
    scene.camera = prev_cam
    for o in hidden:
        o.visible_camera = True
    bpy.data.objects.remove(top)
    bpy.data.objects.remove(catcher)
    # colore uniforme (antracite calda della palette), solo l'alfa porta l'ombra
    img = bpy.data.images.load(str(path))
    W_, H_ = img.size
    px = np.empty(W_ * H_ * 4, np.float32)
    img.pixels.foreach_get(px)
    a = px.reshape(H_, W_, 4)
    # l'ombra si dissolve allontanandosi dalla base: resta l'ombra di contatto, quella lunga delle pareti
    # non arriva ai bordi della cornice (dove verrebbe tagliata)
    rx0, ry0 = x0 - margin, y0 - margin
    m = 0.07  # sporgenza della base (architecture.PLINTH_MARGIN)
    xs = rx0 + (np.arange(W_) + 0.5) / W_ * w
    ys = ry0 + (np.arange(H_) + 0.5) / H_ * h
    dx = np.maximum(np.maximum((x0 - m) - xs, xs - (x1 + m)), 0)[None, :]
    dy = np.maximum(np.maximum((y0 - m) - ys, ys - (y1 + m)), 0)[:, None]
    dist = np.hypot(dx, dy)
    t = np.clip((dist - 0.12) / 0.7, 0, 1)
    fade = 1 - t * t * (3 - 2 * t)
    # sotto la base l'ombra resta morbida: coperta a riposo, si scopre quando il modellino si solleva al
    # passaggio del cursore (piena, sembrerebbe una lastra scura sotto il plinto)
    inside = np.minimum(np.minimum(xs - (x0 - m), (x1 + m) - xs)[None, :], np.minimum(ys - (y0 - m), (y1 + m) - ys)[:, None])
    s_in = np.clip(inside / 0.25, 0, 1)
    cap = 1 - s_in * s_in * (3 - 2 * s_in) * 0.65
    alpha = np.clip(np.minimum(a[..., 3], cap) * fade, 0, 1)
    tint = np.array([0.23, 0.19, 0.15], np.float32)
    out = np.dstack([np.broadcast_to(tint, a.shape[:2] + (3,)), alpha])
    final = bpy.data.images.new(f"{name}_shadow", W_, H_, alpha=True)
    final.pixels.foreach_set(out.astype(np.float32).ravel())
    spath = config.BUILD / f"{name}_shadow.png"
    final.filepath_raw = str(spath)
    final.file_format = "PNG"
    final.save()
    return spath, (x0 - margin, y0 - margin, x0 - margin + w, y0 - margin + h)


# --- 5. scena web e GLB -----------------------------------------------------------------------------

def _web_material(name, image_path, alpha=False):
    """Materiale per il GLB: solo la texture cotta (il sito lo rende senza luci, MeshBasicMaterial)."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(image_path))
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if alpha:
        nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
    bsdf.inputs["Roughness"].default_value = 1.0
    bsdf.inputs["Specular IOR Level"].default_value = 0.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat, tex


def _preview_material(mat, tex, alpha=False):
    """Variante emissiva dello stesso materiale per renderizzare l'anteprima identica al WebGL."""
    nt = mat.node_tree
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    em.inputs["Strength"].default_value = 1.0
    if alpha:
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
        nt.links.new(tr.outputs["BSDF"], mix.inputs[1])
        nt.links.new(em.outputs["Emission"], mix.inputs[2])
        nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    else:
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])


def build_web_objects(baked, bake_png, shadow_png, shadow_rect, cam):
    """Oggetti del GLB nella collezione "web": 'modello' (mesh cotta), 'ombra' (piano a terra), 'camera'."""
    col = C.collection("web")
    for c in list(baked.users_collection):
        c.objects.unlink(baked)
    col.objects.link(baked)
    # modello: solo la UV di cottura, nessun attributo superfluo
    me = baked.data
    for layer in list(me.uv_layers):
        if layer.name != "bake":
            me.uv_layers.remove(layer)
    for name in [a.name for a in me.attributes if a.name == "rnd"]:
        me.attributes.remove(me.attributes[name])
    mat, tex = _web_material("modello", bake_png)
    me.materials.clear()
    me.materials.append(mat)
    for p in me.polygons:
        p.material_index = 0
    baked.name = "modello"
    # ombra: piano a z appena sopra lo zero (sotto la base, che appoggia a z = 0)
    x0, y0, x1, y1 = shadow_rect
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, 0.001)) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    f = bm.faces.new(vs)
    uvl = bm.loops.layers.uv.verify()
    for loop, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop[uvl].uv = uv
    sme = bpy.data.meshes.new("ombra")
    bm.to_mesh(sme)
    bm.free()
    smat, stex = _web_material("ombra", shadow_png, alpha=True)
    sme.materials.append(smat)
    shadow = bpy.data.objects.new("ombra", sme)
    col.objects.link(shadow)
    for c in list(cam.users_collection):
        c.objects.unlink(cam)
    col.objects.link(cam)
    cam.name = "camera"
    # tutto il resto escluso dal render dell'anteprima
    for o in bpy.context.scene.objects:
        if o.name not in col.objects:
            o.hide_render = True
    return (baked, mat, tex), (shadow, smat, stex)


def export_glb(objs, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", use_selection=True, export_cameras=True,
        export_normals=False, export_texcoords=True, export_materials="EXPORT", export_tangents=False,
        export_image_format="WEBP", export_image_quality=90, export_apply=True, export_yup=True,
        export_vertex_color="NONE", export_attributes=False, export_draco_mesh_compression_enable=False,
    )
    print("glb:", path, f"{path.stat().st_size / 1024:.0f} KB")


def triangles(obj):
    return sum(len(p.vertices) - 2 for p in obj.data.polygons)
