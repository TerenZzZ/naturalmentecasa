"""
Generazione dei modellini di Interni ed Esterni (Blender in modalità headless).

    blender -b --factory-startup --python art/blender/scripts/generate_scenes.py -- --scene all

Opzioni (dopo "--"):
    --scene interior|exterior|all   modellino da generare (predefinito: all)
    --stages build,beauty,bake      fasi: build = sorgente .blend; beauty = render Cycles di qualità;
                                    bake = cottura, GLB, ombra e anteprima (predefinito: tutte);
                                    check = solo controllo della geometria (conflitti di profondità), rapido
    --quick                         campioni e risoluzioni ridotti, per le prove di composizione
    --retexture                     rigenera le texture del decking dal riferimento del cliente

Uscite: art/blender/sources/*.blend, art/blender/renders/*-beauty.png, public/models/ambienti/*.glb,
assets-src/ambienti/*.png (poi `npm run images` per le anteprime AVIF/WebP del sito).
"""
import argparse
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import bpy  # noqa: E402

import common as C  # noqa: E402
import config  # noqa: E402
import export_models as E  # noqa: E402
import lighting as L  # noqa: E402
import materials as M  # noqa: E402
import qa  # noqa: E402
import scenes  # noqa: E402
import textures  # noqa: E402


def build(name):
    C.reset_scene()
    M.reset_cache()
    footprint = scenes.BUILDERS[name]()
    scene = bpy.context.scene
    light = config.LIGHT[name]
    L.setup_world(scene, light)
    L.add_sun(light)
    cam = L.add_camera()
    scene.camera = cam
    target, extent = E.measure(cam, footprint)
    width = E.shared_width(name, extent)
    L.frame_camera(cam, target, extent, width)
    L.setup_cycles(scene, config.BEAUTY_SAMPLES, config.PREVIEW_SIZE)
    return footprint, cam


def check_geometry(name, joined):
    """Conflitti di profondità: le foglie ridondanti si eliminano, il resto va corretto nella scena."""
    _, behind = qa.depth_conflicts(joined)
    E.remove_foliage_conflicts(joined, behind)
    found, _ = qa.depth_conflicts(joined)
    qa.report(name, found)


def run(name, stages, quick):
    t0 = time.time()
    footprint, cam = build(name)
    names = config.SCENES[name]
    config.SOURCES.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(config.SOURCES / names["blend"]), compress=True)
    print(f"[{name}] sorgente salvata")

    if "beauty" in stages:
        catcher = E.ground_catcher(footprint)
        size = (1000, 800) if quick else config.BEAUTY_SIZE
        E.render(config.RENDERS / f"{name}-beauty.png", size, 48 if quick else config.BEAUTY_SAMPLES)
        bpy.data.objects.remove(catcher)

    if "check" in stages and "bake" not in stages:
        joined = E.join_for_bake(f"{name}_controllo")
        E.cull_hidden_faces(joined)
        check_geometry(name, joined)

    if "bake" in stages:
        if quick:
            config.BAKE["samples"], config.BAKE["size"] = 64, 1024
        shadow_png, shadow_rect = E.shadow_texture(footprint, name, res=512 if quick else 1024)
        joined = E.join_for_bake(f"{name}_cotto")
        E.cull_hidden_faces(joined)
        check_geometry(name, joined)
        E.bake_uv(joined)
        bake_png = E.bake(joined, name)
        (model, mat, tex), (shadow, smat, stex) = E.build_web_objects(joined, bake_png, shadow_png, shadow_rect, cam)
        E.export_glb([model, shadow, cam], config.PUBLIC_MODELS / names["glb"])
        E._preview_material(mat, tex)
        E._preview_material(smat, stex, alpha=True)
        bpy.context.scene.camera = cam
        E.render(config.PREVIEW_SRC / f"{names['preview']}.png", config.PREVIEW_SIZE, 16 if quick else 64, denoise=False)
        print(f"[{name}] triangoli GLB: {E.triangles(model) + 2}")
    print(f"[{name}] completato in {time.time() - t0:.0f} s")


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--scene", default="all", choices=["interior", "exterior", "all"])
    p.add_argument("--stages", default="build,beauty,bake")
    p.add_argument("--quick", action="store_true")
    p.add_argument("--retexture", action="store_true")
    a = p.parse_args(argv)
    if a.retexture:
        textures.prepare_teak(force=True)
    names = ["interior", "exterior"] if a.scene == "all" else [a.scene]
    if a.scene == "all":
        for n in names:  # prima misura entrambi: la scala della cornice è comune
            build(n)
    for n in names:
        run(n, set(a.stages.split(",")), a.quick)


main()
