"""
Composizione dei due modellini. Ogni funzione costruisce la scena e restituisce l'impronta (x0, y0, x1, y1)
della base: pareti sul lato nord (Y max) e ovest (X min), ambiente aperto verso la camera (sud-est).
"""
import math

import architecture as A
import common as C
import furniture as F
import materials as M
import textures

FLOOR_Z = A.PLINTH_H


def interior():
    """Salotto contemporaneo: parquet in rovere chiaro protagonista, boiserie a listelli, arredi essenziali."""
    col = C.collection("interni")
    # base identica a quella degli Esterni (4,40 × 4,00 m con le pareti): stessa impronta, stessa scala in pagina
    t_wall = 0.12
    W, D = 4.4 - t_wall, 4.0 - t_wall
    floor_t = 0.018
    fl = FLOOR_Z + floor_t
    wall_top = fl + 2.7
    A.plinth(-t_wall, 0, W, D + t_wall, col)
    A.plank_floor("parquet", (0, 0, W, D), FLOOR_Z, M.get("oak_floor"), width=0.19, thick=floor_t, gap=0.0012,
                  lengths=(1.4, 2.2), seed=12, uv_for=A.oak_plank_uv, bevel=0.0022, col=col, substrate=M.get("joist"))
    # pareti in un unico solido (angolo pulito); quella ovest ha una finestra in legno sopra la madia
    c = D * 0.43                     # asse comune di madia e finestra lungo la parete ovest
    win = (c - 0.55, c + 0.55)
    A.wall_corner("pareti", [(-t_wall, 0, 0, D + t_wall, FLOOR_Z, wall_top, [(win[0], win[1], fl + 0.9, fl + 2.25)]),
                             (-t_wall, D, W, D + t_wall, FLOOR_Z, wall_top, [])], M.get("plaster_interior"), col=col)
    A.window_in_wall_x("finestra", -t_wall / 2, t_wall, win[0], win[1], fl + 0.9, fl + 2.25, M.get("oak_frame"), M.get("glass"), col=col)
    # battiscopa in rovere (interrotto dalla boiserie)
    sk_h, sk_t = 0.07, 0.014
    C.box("battiscopa_ovest", (sk_t, D, sk_h), (sk_t / 2, D / 2, fl + sk_h / 2), M.get("oak_furniture"), 0.003, col=col)
    bx0, bx1 = 1.05, 3.45
    for i, (a, b) in enumerate(((sk_t, bx0), (bx1, W))):
        C.box(f"battiscopa_nord{i}", (b - a, sk_t, sk_h), ((a + b) / 2, D - sk_t / 2, fl + sk_h / 2), M.get("oak_furniture"), 0.003, col=col)
    A.slat_wall_y("boiserie", D, bx0, bx1, fl, fl + 2.3, M.get("oak_furniture"), col=col)
    # arredi
    F.sofa(col, (2.25, D - 0.06 - 0.47, fl))
    F.coffee_table(col, (2.2, D - 1.65, fl))
    F.floor_lamp(col, (0.55, D - 0.42, fl))
    F.indoor_plant(col, (W - 0.42, D - 0.36, fl))
    F.sideboard(col, (0.23, c, fl), length=1.5, depth=0.42, rot_deg=90)
    return (-t_wall, 0, W, D + t_wall)


def exterior():
    """Terrazza mediterranea: decking dal catalogo del cliente, pergola a lamelle, ulivo e due poltroncine."""
    col = C.collection("esterni")
    data = textures.prepare_teak()
    W, D = 4.4, 3.8
    t_wall = 0.2
    deck_t = 0.025
    fl = FLOOR_Z + deck_t
    A.plinth(0, 0, W, D + t_wall, col)
    A.plank_floor("decking", (0, 0, W, D), FLOOR_Z, M.get("teak_deck"), width=0.14, thick=deck_t, gap=0.007,
                  lengths=(1.2, 1.95), seed=5, uv_for=A.image_plank_uv(data["rects"], data["meters_per_px"], data["size"]),
                  bevel=0.003, col=col, substrate=M.get("joist"))
    door = (1.6, 2.8)
    A.wall("parete", 0, D, W, D + t_wall, FLOOR_Z, fl + 2.85, M.get("plaster_exterior"),
           openings=[(door[0], door[1], FLOOR_Z, fl + 2.3)], col=col)
    A.french_door_y("portafinestra", D + t_wall / 2, door[0], door[1], fl, fl + 2.3, M.get("oak_frame"), M.get("glass"), col=col)
    # soglia in pietra
    C.box("soglia", (door[1] - door[0] + 0.1, t_wall + 0.04, 0.02), ((door[0] + door[1]) / 2, D + t_wall / 2 - 0.02, fl - 0.008),
          M.get("stone"), 0.003, col=col)
    A.pergola("pergola", 0.9, 0.9, 3.5, 3.4, fl, 2.5, M.get("pergola_wood"), col=col)
    F.outdoor_table(col, (2.1, 1.85, fl))
    F.armchair(col, (1.42, 1.98, fl), rot_deg=78)
    F.armchair(col, (2.78, 2.42, fl), rot_deg=-52)
    F.olive_tree(col, (0.44, 0.44, fl))
    F.grass_planter(col, (3.98, D - 0.2, fl), length=0.62)
    return (0, 0, W, D + t_wall)


BUILDERS = {"interior": interior, "exterior": exterior}
