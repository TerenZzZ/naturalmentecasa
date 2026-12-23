"""
Preparazione delle texture del decking a partire dal riferimento del cliente.

L'immagine "Posato" (doghe viste dall'alto) non viene applicata così com'è: si individuano fughe e teste
delle doghe, si ricavano i rettangoli di legno "pulito", si uniforma l'illuminazione (divisione per la
luminanza a bassa frequenza) e si derivano mappe di rugosità e normali. Il risultato è un'approssimazione
visiva dell'essenza, non una scansione del materiale.

Uscite in art/blender/textures/teak/: teak_albedo.png, teak_roughness.png, teak_normal.png, teak_rects.json
"""
import json
import numpy as np
import bpy

import config

OUT = config.TEXTURES / "teak"


def _load(path):
    img = bpy.data.images.load(str(path), check_existing=False)
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    return px.reshape(h, w, 4)  # riga 0 = basso (convenzione Blender, coerente con le UV)


def _save(arr, path, non_color=False):
    h, w = arr.shape[:2]
    if arr.ndim == 2:
        arr = np.dstack([arr, arr, arr, np.ones_like(arr)])
    elif arr.shape[2] == 3:
        arr = np.dstack([arr, np.ones(arr.shape[:2], np.float32)])
    img = bpy.data.images.new(path.stem, w, h, alpha=False)
    if non_color:
        img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(np.clip(arr, 0, 1).astype(np.float32).ravel())
    img.filepath_raw = str(path)
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)


def _box_blur(a, r):
    """Sfocatura a scatola separabile (somme cumulative), bordi replicati."""
    def blur1(x, axis):
        pad = [(0, 0)] * x.ndim
        pad[axis] = (r + 1, r)
        xp = np.pad(x, pad, mode="edge")
        c = np.cumsum(xp, axis=axis)
        hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
        lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
        return (hi - lo) / (2 * r + 1)
    return blur1(blur1(a, 0), 1)


def _runs(mask):
    """Intervalli [a, b) dove mask è vero."""
    out, start = [], None
    for i, m in enumerate(mask):
        if m and start is None:
            start = i
        elif not m and start is not None:
            out.append((start, i))
            start = None
    if start is not None:
        out.append((start, len(mask)))
    return out


def prepare_teak(force=False):
    rects_file = OUT / "teak_rects.json"
    if rects_file.exists() and not force:
        return json.loads(rects_file.read_text())
    if not config.TEAK_SOURCE.exists():
        raise FileNotFoundError(f"Riferimento non trovato: {config.TEAK_SOURCE} (e nessuna texture preparata in {OUT})")
    OUT.mkdir(parents=True, exist_ok=True)
    px = _load(config.TEAK_SOURCE)
    h, w = px.shape[:2]
    rgb = px[..., :3]
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)

    # fughe orizzontali: righe molto più scure della mediana
    rowp = lum.mean(axis=1)
    joints = _runs(rowp < np.median(rowp) * 0.78)
    edges = [0] + [j for a, b in joints for j in (a, b)] + [h]
    bands = [(edges[i], edges[i + 1]) for i in range(0, len(edges), 2)]
    heights = [b - a for a, b in bands]
    typical = float(np.median(heights))
    bands = [(a + 3, b - 3) for a, b in bands if (b - a) > typical * 0.8]

    clean = np.zeros((h, w), bool)
    rects = []
    for y0, y1 in bands:
        colp = lum[y0:y1].mean(axis=0)
        heads = _runs(colp < np.median(colp) * 0.72)
        cuts = [0] + [c for a, b in heads for c in (a, b)] + [w]
        for i in range(0, len(cuts), 2):
            x0, x1 = cuts[i] + 5, cuts[i + 1] - 5
            if x1 - x0 > w * 0.2:
                rects.append((x0, y0, x1, y1))
                clean[y0:y1, x0:x1] = True

    # uniforma l'illuminazione: luminanza a bassa frequenza calcolata solo sul legno pulito
    r = int(typical * 1.5)
    m = clean.astype(np.float32)
    low = _box_blur(lum * m, r) / np.maximum(_box_blur(m, r), 1e-4)
    low = _box_blur(low, r)
    target = float(lum[clean].mean())
    flat = rgb * (target / np.maximum(low, 1e-3))[..., None]
    flat[~clean] = flat[clean].mean(axis=0)  # fughe riempite col tono medio (non verranno campionate)
    _save(flat, OUT / "teak_albedo.png")

    # altezza = dettaglio ad alta frequenza della luminanza (venature e pori)
    fl = flat @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    height = fl - _box_blur(fl, 3)
    height /= max(float(np.abs(height[clean]).max()), 1e-4)
    gx = np.gradient(height, axis=1)
    gy = np.gradient(height, axis=0)
    strength = 2.0
    n = np.dstack([-gx * strength, -gy * strength, np.ones_like(gx)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    _save(n * 0.5 + 0.5, OUT / "teak_normal.png", non_color=True)
    rough = np.clip(0.62 - height * 0.12, 0.45, 0.8)
    _save(rough, OUT / "teak_roughness.png", non_color=True)

    data = {
        "source": config.TEAK_SOURCE.name,
        "size": [w, h],
        "meters_per_px": config.TEAK_BOARD_WIDTH / typical,
        "rects": [[x0 / w, y0 / h, x1 / w, y1 / h] for x0, y0, x1, y1 in rects],
    }
    rects_file.write_text(json.dumps(data, indent=2))
    print(f"teak: {len(rects)} rettangoli puliti, doga tipica {typical:.0f} px")
    return data
