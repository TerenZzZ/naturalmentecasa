"""
Configurazione unica della produzione dei modellini (diorami) di Interni ed Esterni.

Tutte le misure sono in metri reali: i modellini sono costruiti in scala 1:1 e rimpiccioliti solo
dalla camera ortografica. Cambiando i valori qui e rilanciando generate_scenes.py si rigenerano
sorgenti .blend, render, GLB e anteprime. Vedi docs/category-3d-system.md.
"""
from pathlib import Path
import os

ROOT = Path(__file__).resolve().parents[3]          # radice della repository
ART = ROOT / "art" / "blender"
SOURCES = ART / "sources"                           # file .blend modificabili (non pubblicati)
RENDERS = ART / "renders"                           # render Cycles di qualità (non pubblicati)
TEXTURES = ART / "textures"                         # texture preparate (input dei materiali)
BUILD = ART / "build"                               # file intermedi (atlanti cotti), ignorati da git
PUBLIC_MODELS = ROOT / "public" / "models" / "ambienti"   # GLB serviti dal sito
PREVIEW_SRC = ROOT / "assets-src" / "ambienti"      # PNG trasparenti per npm run images

# Riferimento del cliente per il decking (immagine "Posato" vista dall'alto, cartella Drive
# Pavimenti_Esterno_Ravaioli). Se non è raggiungibile si usa la texture già preparata in TEXTURES/teak.
DRIVE = Path(os.environ.get("NC_DRIVE", "G:/Il mio Drive/NaturalmenteCasa"))
TEAK_SOURCE = DRIVE / "Pavimenti_Esterno_Ravaioli" / "Teak_Esotico_Giallo-Brunito" / "Teak_Esotico_Giallo-Brunito_Generata_02_Posato.png"
# larghezza reale della doga nell'immagine di riferimento (formato tipico del decking: 140 mm)
TEAK_BOARD_WIDTH = 0.14

# Camera condivisa dai due modellini: stessa proiezione, stessa scala, stessa luce.
CAMERA = {
    "azimuth": -45.0,      # direzione target -> camera, gradi da +X in senso antiorario (vista da sud-est)
    "elevation": 32.0,     # inclinazione verticale
    # margini della cornice in frazione: ai lati e sopra lo spazio per sollevamento, scala e rotazione al
    # passaggio del cursore e per l'ombra portata; sotto il plinto poggia a quota fissa (vedi frame_camera)
    "padding": 0.06,
    "padding_top": 0.07,
    "padding_bottom": 0.05,
    "aspect": (5, 4),      # proporzione della cornice: deve coincidere con quella usata nel sito
    "distance": 30.0,
}
PREVIEW_SIZE = (1280, 1024)    # render dell'anteprima (2x della larghezza massima in pagina)
BEAUTY_SIZE = (2000, 1600)     # render statico di qualità

# Cottura della luce (Cycles) nell'atlante del GLB
BAKE = {
    "size": 2048,
    "samples": 384,
    "margin": 16,              # estensione dei bordi delle isole cotte (px)
    # distanza fra le isole (frazione): 12 px a 2048. Con i livelli ridotti della texture (mipmap) usati in
    # movimento ne restano 3 al quarto di risoluzione: niente colori delle isole vicine lungo le giunture
    "island_margin": 0.006,
    "min_island_px": 4,        # larghezza minima di un'isola in pixel (smussi, foglie)
    "device": "GPU",           # ripiega su CPU se la GPU non è disponibile
}
BEAUTY_SAMPLES = 256
# facce con normale opposta alla camera oltre questa soglia vengono scartate (mai visibili: la vista è fissa
# e la rotazione massima al passaggio del cursore è di pochi gradi)
CULL_DOT = -0.2

# Luce: sole + cielo caldo uniforme. Direzione del sole = da dove arriva la luce.
LIGHT = {
    "interior": {"sun_azimuth": -112.0, "sun_elevation": 41.0, "sun_strength": 3.0, "sun_angle": 4.0,
                 "sun_color": (1.0, 0.93, 0.84), "sky_color": (0.92, 0.88, 0.83), "sky_strength": 0.5},
    "exterior": {"sun_azimuth": -112.0, "sun_elevation": 58.0, "sun_strength": 3.0, "sun_angle": 2.5,
                 "sun_color": (1.0, 0.94, 0.85), "sky_color": (0.86, 0.88, 0.90), "sky_strength": 0.55},
}

# Nomi dei file prodotti
SCENES = {
    "interior": {"glb": "interior-diorama.glb", "preview": "interni", "blend": "interior-diorama.blend"},
    "exterior": {"glb": "exterior-diorama.glb", "preview": "esterni", "blend": "exterior-diorama.blend"},
}

# Colori (lineari, da sRGB) presi dalla palette "legno" del sito e dai riferimenti del cliente
def srgb(hexstr):
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c) + (1.0,)

PALETTE = {
    "plinth": srgb("#cdbda7"),         # base del plastico: greige caldo, un tono sotto --c-surface-contrast
    "plaster_interior": srgb("#e8ddcf"),
    "plaster_exterior": srgb("#e6d3bd"),
    "oak_light": srgb("#d1ac80"),      # rovere naturale chiaro (coerente con il pavimento della hero)
    "oak_dark": srgb("#a97c52"),
    "fabric_sand": srgb("#c3b199"),
    "fabric_cream": srgb("#ece4d6"),
    "fabric_olive": srgb("#7b7643"),   # cuscino: oliva del marchio, smorzato
    "linen": srgb("#efe6d8"),
    "ceramic": srgb("#ece6dc"),
    "terracotta": srgb("#b8714b"),
    "stone": srgb("#d9cfc1"),
    "bronze": srgb("#3b342c"),
    "leaf": srgb("#5f6b3e"),
    "olive_leaf": srgb("#7f8a62"),
    "bark": srgb("#6d6152"),
    "soil": srgb("#4a3d31"),
    "glass": srgb("#7b878a"),
    "joist": srgb("#3a2e24"),
    "frame_wood": srgb("#b88a5c"),
}
