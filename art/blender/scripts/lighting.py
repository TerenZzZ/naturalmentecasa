"""Luce, camera e impostazioni di rendering comuni ai due modellini."""
import math
import bpy
from mathutils import Vector

import config


def view_vector():
    """Versore dal soggetto verso la camera (stessa vista per entrambi i modellini)."""
    a = math.radians(config.CAMERA["azimuth"])
    e = math.radians(config.CAMERA["elevation"])
    return Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))


def setup_cycles(scene, samples, size):
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 3
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    # "Standard": nessuna curva filmica, così cottura, render e WebGL (senza tone mapping) coincidono
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.display_settings.display_device = "sRGB"
    _use_gpu(scene)


def _use_gpu(scene):
    if config.BAKE["device"] != "GPU":
        return
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("HIP", "OPTIX", "CUDA", "ONEAPI"):
            try:
                prefs.compute_device_type = kind
            except TypeError:
                continue
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == kind]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type == kind
                scene.cycles.device = "GPU"
                print(f"Cycles: GPU {kind} ({gpus[0].name})")
                return
    except Exception as exc:  # la CPU resta sempre disponibile
        print("Cycles: GPU non disponibile, uso la CPU:", exc)


def setup_world(scene, light):
    world = bpy.data.worlds.new("cielo")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*light["sky_color"], 1.0)
    bg.inputs["Strength"].default_value = light["sky_strength"]
    scene.world = world


def add_sun(light, col=None):
    data = bpy.data.lights.new("sole", "SUN")
    data.energy = light["sun_strength"]
    data.angle = math.radians(light["sun_angle"])
    data.color = light["sun_color"]
    sun = bpy.data.objects.new("sole", data)
    (col or bpy.context.scene.collection).objects.link(sun)
    a = math.radians(light["sun_azimuth"])
    e = math.radians(light["sun_elevation"])
    towards_sun = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
    sun.rotation_euler = towards_sun.to_track_quat("Z", "Y").to_euler()
    return sun


def add_camera(name="camera", col=None):
    data = bpy.data.cameras.new(name)
    data.type = "ORTHO"
    data.clip_start = 0.5
    data.clip_end = 80.0
    data.sensor_fit = "AUTO"
    cam = bpy.data.objects.new(name, data)
    (col or bpy.context.scene.collection).objects.link(cam)
    a = math.radians(config.CAMERA["azimuth"])
    e = math.radians(config.CAMERA["elevation"])
    cam.rotation_euler = (math.radians(90) - e, 0.0, a + math.radians(90))
    return cam


def projected_extent(cam, objects, target):
    """Ingombro dei modellini nel piano immagine della camera: (min_x, max_x, min_y, max_y) in metri."""
    rot = cam.rotation_euler.to_matrix()
    right, up = rot.col[0], rot.col[1]
    deps = bpy.context.evaluated_depsgraph_get()
    xs, ys = [], []
    for o in objects:
        if o.type not in {"MESH", "CURVE"}:
            continue
        ev = o.evaluated_get(deps)
        me = ev.to_mesh()
        mw = ev.matrix_world
        for v in me.vertices:
            p = mw @ v.co - target
            xs.append(p.dot(right))
            ys.append(p.dot(up))
        ev.to_mesh_clear()
    return min(xs), max(xs), min(ys), max(ys)


def frame_camera(cam, target, extent, ortho_width):
    """
    Inquadratura ancorata alla base, uguale per i due modellini: il centro della base (target) sta sull'asse
    verticale della cornice e lo spigolo più basso del plinto a una quota fissa dal fondo. Con la stessa
    larghezza di cornice e la stessa base, i due plinti coincidono al pixel: nel sito i modellini poggiano
    sulla stessa linea e i nomi sotto restano allineati. Lo spazio libero in più resta sopra.
    """
    min_y = extent[2]
    aw, ah = config.CAMERA["aspect"]
    height = ortho_width * ah / aw
    rot = cam.rotation_euler.to_matrix()
    up, back = rot.col[1], rot.col[2]
    cy = min_y - config.CAMERA["padding_bottom"] * height + height / 2
    cam.location = target + up * cy + back * config.CAMERA["distance"]
    cam.data.ortho_scale = ortho_width


def required_width(extent):
    """Larghezza di cornice che contiene l'ingombro, simmetrico attorno al centro della base, con i margini."""
    min_x, max_x, min_y, max_y = extent
    aw, ah = config.CAMERA["aspect"]
    p = config.CAMERA
    half = max(-min_x, max_x)
    by_width = 2 * half / (1 - 2 * p["padding"])
    by_height = (max_y - min_y) / (1 - p["padding_top"] - p["padding_bottom"]) * aw / ah
    return max(by_width, by_height)
