# Modellini 3D degli ambienti

Sotto la hero, la navigazione degli ambienti mostra due modellini architettonici: **Esterni** (terrazza con
decking in teak, pergola a lamelle, ulivo) e **Interni** (soggiorno con parquet in rovere chiaro, boiserie a
doghe, divano). Ogni modellino è la figura di un normale collegamento HTML al capitolo dell'ambiente.

```
Blender (art/blender/scripts, bpy headless)
  ├─ public/models/ambienti/<scena>-diorama.glb   modellino per il web (luce cotta nella texture)
  ├─ assets-src/ambienti/<id>.png                 anteprima trasparente, stessa camera del GLB
  │     └─ npm run images → public/images/ambienti/<id>-{400,640,960,1280}.{avif,webp,png}
  ├─ art/blender/renders/<scena>-beauty.png        render Cycles di qualità (2000×1600, presentazione)
  └─ art/blender/sources/<scena>-diorama.blend     sorgente modificabile
```

## Principi

- **L'HTML viene prima.** La voce è un `<a>` con figura e nome: funziona senza JavaScript, da tastiera, con lo
  screen reader e durante il caricamento. Il canvas è `aria-hidden` e ignora il puntatore (`pointer-events: none`).
- **L'anteprima è sempre nel DOM.** È il render dello stesso modello con la stessa camera. Il 3D le si sovrappone
  al pixel e la sostituisce con una dissolvenza solo dopo aver disegnato il primo fotogramma. Se qualcosa va
  storto, l'anteprima torna visibile. Riquadro 5:4 a larghezza fissa: nessuno spostamento del layout (CLS 0).
- **Luce cotta.** Cycles calcola luce diretta, rimbalzi e occlusione in un'unica texture (atlante 2048 px).
  Nel browser i materiali sono `MeshBasicMaterial`: niente luci, ombre o tone mapping in tempo reale. Il risultato
  è identico all'anteprima, costa pochissimo alla GPU ed è uguale su tutti i dispositivi.
- **Nessun lavoro a riposo.** `frameloop="demand"`: si disegna solo durante un'interazione o un ritorno a riposo.
  Un solo contesto WebGL per entrambi i modellini (viewport + scissor sui riquadri delle figure).

## Impaginazione: la prima schermata

Da 1260 px di larghezza, hero e navigazione degli ambienti stanno nello spazio visibile sotto la testata
(`HomePage.module.css`, `.fold`), con una gerarchia netta: la hero domina, la fascia degli ambienti è un
contenitore di dimensione che prende l'altezza rimasta (obiettivo `--band-min`: circa un quarto dello schermo,
fra 176 e 280 px). La hero conserva la cornice 1774:645 e si restringe solo quanto serve, mai sotto 1180 px;
entro 80 px si aggancia alla larghezza piena o al filetto della testata (bordi allineati, `--hero-shift`), per
non avere misure "quasi uguali". La figura è alta quanto la fascia meno il nome, fra 120 px e il minore fra
300 px e metà dell'altezza della hero (`--hero-h`). Le due colonne dei modellini sono larghe un terzo della hero
e centrate, quindi i modellini cadono sui terzi della cornice.

| Schermo | Hero | Figura |
|---|---|---|
| 2560 × 1440 | piena, 908 px di altezza | 300 |
| 1920 × 1080 | piena, 675 | 241 |
| 1920 × 940 | 1617 px, 588 | 188 |
| 1680 × 1050 | piena, 588 | 294 |
| 1440 × 900 | piena, 501 | 236 |
| 1366 × 768 | piena, 475 | 131 |
| 1536 × 730 | 1190 px, 432 | 134 |
| 1366 × 657 | filetto, 446 | 120 (nomi sotto la piega) |

Nei modellini la camera è ancorata alla base: stesso plinto (4,40 × 4,00 m), stessa scala e spigolo inferiore
alla stessa quota. I due plinti coincidono al pixel e i nomi sotto restano allineati.

## Quando si attiva il 3D

`canRenderDioramas()` in `src/components/diorama/useDioramaActivation.ts` restituisce false, e quindi restano le
anteprime, in questi casi:

| Condizione | Motivo |
|---|---|
| `DIORAMA.enabled = false` | interruttore generale |
| `prefers-reduced-motion: reduce` | il modellino esiste solo per il movimento |
| niente `(hover: hover) and (pointer: fine)` | touch: inclinazione e sollevamento non hanno senso al tocco, e si risparmiano circa 2,9 MB. Si cambia con `enableOnCoarsePointer` |
| `navigator.connection.saveData` | risparmio dati |
| `navigator.deviceMemory < 4` | dispositivi modesti |
| niente WebGL 2 | ripiego |

Se il dispositivo è adatto, il caricamento parte solo dopo l'evento `load` (la foto LCP della hero mantiene la
priorità), quando il browser è inattivo (`requestIdleCallback`) e quando la sezione è entro 300 px dalla viewport
(`IntersectionObserver`). Solo allora si scarica il blocco JavaScript di three.js e i due GLB.

Ripieghi durante l'uso:

- un errore nel caricamento del codice o dei GLB, o un GLB malformato, viene intercettato da `DioramaBoundary`;
- la perdita del contesto WebGL è intercettata dall'evento `webglcontextlost`;
- in entrambi i casi lo stato diventa `failed`, il canvas viene rimosso e restano le anteprime;
- con `forced-colors` il canvas è nascosto via CSS.

## Interazioni

Valori in `src/components/diorama/dioramaConfig.ts`:

| Stato | Effetto |
|---|---|
| riposo | modellino fermo, nessun fotogramma |
| mouse sopra / focus da tastiera | sollevamento 8 px, scala 1,035; l'ombra a terra resta ferma e si schiarisce (60%) |
| movimento del mouse | rotazione attorno alla verticale ±6° e inclinazione verso la camera ±3°, smorzate |
| uscita | ritorno a riposo con smorzamento esponenziale (λ = 7,5): circa 520 ms, senza rimbalzi |
| pressione | scala 0,985 (λ = 18, risposta immediata), poi la navigazione all'ancora del capitolo |
| tocco | nessuna intercettazione: lo scorrimento resta libero e il tocco segue il collegamento |

Etichetta e freccia reagiscono in CSS (sottolineatura, colore oliva, freccia +4 px), allo stesso modo con hover e
focus. Senza 3D, l'anteprima si solleva in CSS (−8 px, scala 1,03); con `prefers-reduced-motion` nulla si muove.

Lo stato del puntatore non passa da React. `EnvironmentLink` scrive in un piccolo oggetto mutabile
(`dioramaInput.ts`), che chiede un fotogramma al canvas: la pagina non viene ridisegnata.

## File

| File | Ruolo |
|---|---|
| `src/data/categories.ts` | percorso del GLB e dell'anteprima per ogni ambiente (`diorama()`) |
| `src/sections/EnvironmentNav/EnvironmentNav.tsx` | lista, attivazione, stato `static` / `ready` / `failed`, canvas sovrapposto |
| `src/sections/EnvironmentNav/EnvironmentLink.tsx` | collegamento HTML, eventi di puntatore e focus |
| `src/components/diorama/dioramaConfig.ts` | tutte le costanti regolabili |
| `src/components/diorama/useDioramaActivation.ts` | criteri del dispositivo e caricamento differito |
| `src/components/diorama/DioramaStage.tsx` | blocco caricato a richiesta: Canvas R3F, loader GLTF, componenti per fotogramma |
| `src/components/diorama/prepareDiorama.ts` | dal GLB alla scena: materiali, camera, gruppi di rotazione e sollevamento |
| `src/components/diorama/dioramaFrame.ts` | smorzamento delle interazioni e disegno nei riquadri |
| `src/components/diorama/DioramaBoundary.tsx` | intercetta gli errori del 3D |
| `scripts/build-images.mjs` | blocco `DIORAMAS`: anteprime con trasparenza (AVIF, WebP, PNG) |

Dipendenze: `three` e `@react-three/fiber` (MIT). `@react-three/drei` non è usato: serviva solo il loader GLTF,
già incluso in three.

## Produzione in Blender

Requisiti: Blender 5.3 (testato 5.3.1). Per la cottura serve una GPU (HIP, CUDA o OptiX); senza GPU la cottura
gira comunque sulla CPU, solo più lentamente.

```bash
BLENDER="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
"$BLENDER" -b --factory-startup --python art/blender/scripts/generate_scenes.py -- --scene all
npm run images
```

Opzioni dopo `--`:

- `--scene interior|exterior|all`
- `--stages build,beauty,bake`: si possono saltare il render di qualità o la cottura. `--stages build,check`
  costruisce le scene e lancia solo il controllo della geometria (pochi secondi).
- `--quick`: campioni ridotti, per le prove.
- `--retexture`: rigenera la texture del teak dall'immagine sorgente.

Con `all`, prima si costruiscono entrambe le scene per misurare un'inquadratura comune (`art/blender/build/framing.json`),
così i due modellini hanno la stessa scala a schermo.

| Script | Contenuto |
|---|---|
| `config.py` | percorsi, camera (azimut −45°, elevazione 32°, 5:4), luce, dimensioni, campioni, palette |
| `common.py` | primitive bmesh, smussi, UV |
| `materials.py` | materiali PBR procedurali (rovere, intonaco, tessuti, foglie) e teak da immagine |
| `textures.py` | prepara il teak dall'immagine del cliente (doghe pulite, normal e roughness derivate) |
| `architecture.py` | plinto, pavimenti a doghe, pareti con aperture, serramenti, boiserie, pergola |
| `furniture.py` | arredi interni ed esterni, piante, ulivo |
| `scenes.py` | composizione delle due scene |
| `lighting.py` | Cycles, sole e cielo, camera ortografica e inquadratura |
| `export_models.py` | unione, eliminazione delle facce mai visibili, UV di cottura pesate, cottura, ombra a terra, export GLB |
| `qa.py` | controllo dei conflitti di profondità (facce complanari sovrapposte) sulla mesh unita |
| `generate_scenes.py` | punto d'ingresso |

Il GLB contiene tre nodi: `modello` (una mesh, texture cotta WebP), `ombra` (piano con l'ombra a terra in alpha,
sfumata verso i bordi) e `camera` (ortografica, la stessa dell'anteprima). Le normali non vengono esportate:
la luce è già nella texture. Il web adatta solo il lato orizzontale della camera alla proporzione del riquadro.

### Modificare

- **Una scena** (arredi, misure, materiali): `scenes.py`, `furniture.py`, `materials.py`. Poi rigenera e lancia `npm run images`.
- **Luce o inquadratura**: `config.py` (`LIGHT`, `CAMERA`). Se cambi la proporzione, aggiorna anche
  `DIORAMA.aspect` e l'`aspect-ratio` di `.figure` in `EnvironmentNav.module.css`.
- **Animazioni**: solo `dioramaConfig.ts`.
- **Disattivare il 3D**: `DIORAMA.enabled = false`. Restano le anteprime con le stesse transizioni CSS.
- **Un nuovo ambiente**: aggiungi una scena in `SCENES` (config.py) e una funzione in `scenes.py`, l'id in
  `DIORAMAS` (build-images.mjs) e `diorama(id, glb)` in `categories.ts`.

### Niente sfarfallio in movimento

Durante il passaggio del cursore il modellino si solleva, ruota e scala: le superfici che a riposo sono stabili
possono sfarfallare per due motivi, entrambi prevenuti nella generazione.

- **Facce complanari sovrapposte** (z-fighting): due facce visibili alla stessa profondità, per esempio la terra
  appoggiata a filo del bordo di un vaso o di una fioriera, i fianchi del basamento di un divano a filo dei
  braccioli, foglie incrociate. Con il movimento cambia, pixel per pixel, quale delle due vince.
  `qa.py` lancia raggi dalla direzione della camera su ogni faccia visibile della mesh unita e segnala le coppie
  di parti (nome dell'oggetto d'origine) entro 1,5 mm: le foglie in conflitto si eliminano da sole
  (`remove_foliage_conflicts`, la faccia dietro è coperta), tutto il resto va corretto nella scena. La
  generazione deve stampare "nessun conflitto" per entrambe le scene. Regole pratiche: la terra sta sotto il
  bordo (fioriera cava con terra ribassata di 3 cm, `_planter_box`), i pezzi che si incastrano finiscono
  dentro l'altro pezzo, non a filo, e i volumi accostati rientrano di qualche centimetro.
- **Colori delle isole vicine nella texture**: in movimento la GPU usa i livelli ridotti della texture
  (mipmap); con isole troppo vicine nell'atlante, lungo le giunture compare il colore dell'isola accanto.
  Distanza fra le isole 12 px a 2048 (`island_margin` 0,006) ed estensione dei bordi di 16 px (`BAKE.margin`):
  al quarto di risoluzione restano 3 px puliti.

### Texture del teak

Il decking degli Esterni usa la vista dall'alto "Posato" del Teak Esotico Giallo-Brunito, fornita dal cliente
(cartella Drive `NaturalmenteCasa`, percorso in `config.py`, variabile d'ambiente `NC_DRIVE`).
`textures.py` ne ricava doghe pulite, luce uniforme, normal e roughness in `art/blender/textures/teak/`, file
versionati: la rigenerazione senza Drive funziona. L'immagine sorgente non è copiata nella repository.
Il parquet degli Interni è un rovere procedurale.

## Budget e misure

Ultima generazione completa (23/12/2026, atlante 2048 px, 384 campioni di cottura):

| | GLB | Triangoli | Anteprima 640 px (AVIF / WebP) |
|---|---|---|---|
| Esterni | 1,92 MB | 51.309 | 36 KB / 53 KB |
| Interni | 1,44 MB | 55.742 | 18 KB / 27 KB |

Blocco JavaScript 3D (three + R3F), caricato a richiesta: 981 KB, 261 KB compressi. Il bundle iniziale non
contiene three.js. Ogni modellino richiede due chiamate di disegno: una per il modello e una per l'ombra.

Obiettivi: GLB 1–3 MB, 20–60 mila triangoli.
