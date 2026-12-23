"""Primitive geometriche e utilità condivise (bmesh, modificatori, UV in metri)."""
import math
import random
import bmesh
import bpy
from mathutils import Matrix, Vector


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    return scene


def link(obj, collection=None):
    (collection or bpy.context.scene.collection).objects.link(obj)
    return obj


def collection(name):
    col = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if col.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(col)
    return col


def mesh_object(name, bm, material=None, col=None, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    uv_name(me)
    obj = bpy.data.objects.new(name, me)
    if material is not None:
        me.materials.append(material)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return link(obj, col)


def add_bevel(obj, width, segments=2, angle=40):
    if width <= 0:
        return obj
    m = obj.modifiers.new("Bevel", "BEVEL")
    m.width = width
    m.segments = segments
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(angle)
    m.harden_normals = False
    return obj


def add_subsurf(obj, levels=2):
    m = obj.modifiers.new("Subsurf", "SUBSURF")
    m.levels = levels
    m.render_levels = levels
    return obj


def cube_bm(dims, center=(0, 0, 0), cuts=0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    if cuts:
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    bmesh.ops.scale(bm, vec=Vector(dims), verts=bm.verts)
    bmesh.ops.translate(bm, vec=Vector(center), verts=bm.verts)
    return bm


def box(name, dims, center, material, bevel=0.004, segments=2, rot=None, col=None):
    """Parallelepipedo con spigoli smussati (dims = dimensioni complete, center = centro)."""
    bm = cube_bm(dims)
    box_uv(bm)
    obj = mesh_object(name, bm, material, col)
    obj.location = center
    if rot:
        obj.rotation_euler = rot
    add_bevel(obj, bevel, segments)
    return obj


def soft_box(name, dims, center, material, radius=0.03, subdiv=2, cast=0.0, cuts=2, rot=None, col=None):
    """Volume imbottito: cubo suddiviso, smussato e levigato; cast > 0 lo gonfia verso la sfera."""
    bm = cube_bm(dims, cuts=cuts)
    box_uv(bm)
    obj = mesh_object(name, bm, material, col, smooth=True)
    obj.location = center
    if rot:
        obj.rotation_euler = rot
    add_bevel(obj, radius, 3, angle=60)
    add_subsurf(obj, subdiv)
    if cast:
        m = obj.modifiers.new("Cast", "CAST")
        m.factor = cast
        m.use_x = m.use_y = m.use_z = True
    return obj


def cylinder(name, radius, height, base_center, material, verts=40, bevel=0.0, radius_top=None, col=None, cap_top=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=verts,
                          radius1=radius, radius2=radius if radius_top is None else radius_top, depth=height)
    bmesh.ops.translate(bm, vec=Vector((0, 0, height / 2)), verts=bm.verts)
    if not cap_top:
        top = [f for f in bm.faces if f.normal.z > 0.9]
        bmesh.ops.delete(bm, geom=top, context="FACES")
    cyl_uv(bm)
    obj = mesh_object(name, bm, material, col, smooth=True)
    obj.location = base_center
    obj.data.shade_smooth()
    if bevel:
        add_bevel(obj, bevel, 2, angle=60)
    return obj


def lathe(name, profile, base_center, material, steps=48, col=None, close_top=False):
    """Solido di rivoluzione da un profilo [(raggio, z), ...] dal basso verso l'alto."""
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0, z)) for r, z in profile]
    edges = [bm.edges.new((verts[i], verts[i + 1])) for i in range(len(verts) - 1)]
    bmesh.ops.spin(bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 0, 1),
                   angle=math.tau, steps=steps, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    if close_top:
        top = [e for e in bm.edges if e.is_boundary]
        if top:
            bmesh.ops.holes_fill(bm, edges=top)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    cyl_uv(bm)
    obj = mesh_object(name, bm, material, col, smooth=True)
    obj.location = base_center
    return obj


def tube_along(name, points, radius, material, verts=10, col=None, radii=None):
    """Tubo levigato lungo una polilinea (rami, steli, telai curvi)."""
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = max(1, verts // 4)
    curve.use_fill_caps = True
    spline = curve.splines.new("NURBS")
    spline.points.add(len(points) - 1)
    for i, p in enumerate(points):
        spline.points[i].co = (*p, 1.0)
        if radii:
            spline.points[i].radius = radii[i]
    spline.use_endpoint_u = True
    spline.order_u = min(4, len(points))
    spline.resolution_u = 6
    obj = bpy.data.objects.new(name, curve)
    link(obj, col)
    if material is not None:
        curve.materials.append(material)
    return to_mesh(obj)


def to_mesh(obj):
    """Converte (curve) o applica i modificatori, restituendo un oggetto mesh."""
    deps = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(deps)
    me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=deps)
    new = bpy.data.objects.new(obj.name, me)
    new.matrix_world = obj.matrix_world.copy()
    for c in obj.users_collection:
        c.objects.link(new)
    bpy.data.objects.remove(obj)
    if not me.uv_layers:
        bm = bmesh.new()
        bm.from_mesh(me)
        box_uv(bm)
        bm.to_mesh(me)
        bm.free()
    uv_name(me)
    return new


def uv_name(me):
    """bmesh (Blender 5) crea la mappa UV con un nome generico: i materiali si aspettano "UVMap"."""
    if me.uv_layers and "UVMap" not in me.uv_layers:
        me.uv_layers[0].name = "UVMap"


def box_uv(bm, scale=1.0, offset=(0.0, 0.0), rotate=False):
    """Proiezione a cubo in metri: ogni faccia usa i due assi perpendicolari alla sua normale."""
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for loop in f.loops:
            co = loop.vert.co
            if ax == 2:
                u, v = co.x, co.y
            elif ax == 0:
                u, v = co.y, co.z
            else:
                u, v = co.x, co.z
            if rotate:
                u, v = v, u
            loop[uv].uv = (u * scale + offset[0], v * scale + offset[1])


def cyl_uv(bm):
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            ang = math.atan2(co.y, co.x)
            r = math.hypot(co.x, co.y)
            if abs(f.normal.z) > 0.7:
                loop[uv].uv = (co.x, co.y)
            else:
                loop[uv].uv = (ang * max(r, 0.05), co.z)


def set_face_attr(obj, name, value):
    me = obj.data
    attr = me.attributes.get(name) or me.attributes.new(name, "FLOAT", "FACE")
    for i in range(len(me.polygons)):
        attr.data[i].value = value


def finalize(obj):
    """Applica i modificatori (necessario prima di unire e cuocere)."""
    if obj.type != "MESH" or not obj.modifiers:
        return obj
    return to_mesh(obj)


def rng(seed):
    return random.Random(seed)


def rotate_z(obj, deg):
    obj.rotation_euler.z = math.radians(deg)
    return obj


def parent_keep(child, parent):
    child.parent = parent
    child.matrix_parent_inverse = parent.matrix_world.inverted()


def apply_transforms(objs):
    for o in objs:
        if o.type != "MESH":
            continue
        mw = o.matrix_world.copy()
        o.parent = None
        o.data.transform(mw)
        o.matrix_world = Matrix.Identity(4)
