# NaturalmenteCasa · sito vetrina

Sito in italiano di NaturalmenteCasa: homepage con il legno per gli interni (boiserie, pavimenti) e per gli esterni
(porte d’ingresso, infissi, pergole bioclimatiche, pavimenti per esterni), richiesta di consulenza e pagine catalogo
(oggi: [Pavimenti per esterni](#catalogo-pavimenti-per-esterni)).

Stack: React 19 + TypeScript (strict) + Vite, React Router, CSS Modules con design token in variabili CSS. Nessun backend, CMS o libreria di animazione.

## Avvio

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # controllo tipi + build di produzione in dist/
npm run preview    # serve la build
npm run lint
npm run images     # rigenera le immagini responsive da assets-src/
```

In sviluppo è disponibile la vista di prova isolata della hero alla scala della tavola dedicata (1774×887):
`/__prova/hero`. È registrata solo con `import.meta.env.DEV` e non finisce nella build.

## Struttura

```
assets-src/            sorgenti NON pubblicate (foto originali, base hero ritoccata, logo raster, render dei modellini,
                       fotografie del catalogo in catalogo/<catalogo>/<materiale>/)
art/blender/           produzione dei modellini 3D degli ambienti (script bpy, .blend, render) — vedi docs/category-3d-system.md
public/images/         immagini generate (AVIF, WebP, JPEG/PNG) — non modificarle a mano
public/models/ambienti/  modellini GLB generati da art/blender — non modificarli a mano
scripts/build-images.mjs  pipeline immagini (sharp); scripts/images/catalog.mjs per le pagine catalogo
src/
  styles/variables.css design token: palette, tipografia, spazi, raggi
  data/categories.ts   UNICA raccolta dell'offerta: ambienti (Interni, Esterni) → famiglie di prodotto
  data/site.ts         dati aziendali, menu principale, ancore delle sezioni, indice di ricerca, collegamenti al modulo
  data/catalog/        pagine catalogo: materiali e prodotti (una cartella di dati per catalogo, elenco in index.ts)
  types/catalog.ts     Material, CatalogProduct, Catalog
  hooks/               useScrollToHash (scorrimento a ogni navigazione), useCatalogFilters, usePageMeta
  utils/               normalizeSearch, filterProducts, closeOnBackdrop (dialoghi)
  components/layout/   Header (menu a tendina, menu compatto, ricerca), Footer
  components/ui/       ResponsiveImage, Icon (icone lineari disegnate per il sito)
  components/diorama/  modellini 3D (three + React Three Fiber, caricati a richiesta) e loro configurazione
  components/catalog/  MaterialExplorer (miniature + "Altri materiali"), ProductCard, ProductDetail (scheda in dialogo)
  sections/
    Hero/              scena + gruppo tipografico + HeroAction (quadrato + etichetta bicolore)
    EnvironmentNav/    navigazione degli ambienti sotto la hero: modellino 3D + nome, Esterni e Interni (#ambienti)
    Products/          capitoli degli ambienti (#interni, #esterni) con indice e capitoli delle famiglie (#prodotto-<id>)
    Contact/           Chi siamo + modulo di consulenza
    CatalogHero/ CatalogToolbar/ ProductGrid/ CatalogConsult/   sezioni della pagina catalogo
  pages/               HomePage, CatalogPage (caricata a richiesta), NotFoundPage
  test/HeroBoardPage   vista di prova della hero (solo sviluppo)
```

## Struttura dell'offerta

```
01 Esterni → Porte d'ingresso · Infissi · Pergole bioclimatiche · Pavimenti per esterni (pagina catalogo)
02 Interni → Boiserie e rivestimenti · Pavimenti e parquet
```

"Pavimenti e parquet" (interni, capitolo della home) e "Pavimenti per esterni" (pagina catalogo) restano voci
distinte: l'indice di ogni ambiente elenca prima i capitoli delle famiglie, poi i cataloghi di quell'ambiente.

Sono elencate solo le famiglie confermate. "Porte interne" è prevista fra gli Interni ma va aggiunta solo dopo
conferma del cliente, con testo e fotografia. Le destinazioni sono ancore della homepage generate da
`environmentAnchor` e `familyAnchor` (`categories.ts`): per passare a pagine dedicate basta cambiare quelle funzioni.

## Navigazione principale

Voci e sottomenu stanno in `mainNav` (`src/data/site.ts`) e alimentano sia la testata sia il menu mobile.
Il menu "Prodotti" segue le quattro famiglie commerciali indicate dal cliente, che non coincidono ancora con
i capitoli in pagina: ogni voce punta al capitolo pertinente (`familyAnchor`); una voce con `href: null`
viene mostrata come testo non cliccabile finché la destinazione non esiste.

| Voce | Destinazione attuale |
|---|---|
| Pavimenti interni ed esterni | capitolo Pavimenti (parquet per interni); il catalogo degli esterni si raggiunge dall'indice Esterni e dalla ricerca |
| Strutture su misura | nessuna, da realizzare |
| Porte e serramenti | capitolo Porte d'ingresso, seguito da Infissi |
| Coperture e schermature solari | capitolo Pergole bioclimatiche |
| I nostri servizi | sezione contatti (nessun elenco servizi fornito) |
| Realizzazioni | nessuna: voce senza collegamento finché non esistono lavori reali da mostrare |

## Aggiungere una famiglia di prodotto

1. Copia la foto originale in `assets-src/photos/` e aggiungi una voce a `PHOTOS` in `scripts/build-images.mjs`
   (eventuale `crop` per escludere marchi, numeri civici o elementi indesiderati, `warm` per uniformare la temperatura).
2. `npm run images`.
3. Aggiungi l'id al tipo `FamilyId` (e, se serve, una nuova icona a `FamilyIcon` e in `components/ui/Icon/Icon.tsx`).
4. Aggiungi l'oggetto a `families` in `src/data/categories.ts`: ambiente, nome, titolo del capitolo, testo breve, parole chiave, foto (dimensioni della variante 1600 px, testo alternativo,
   `focus` per l'inquadratura) e crediti.

Navigazione degli ambienti, indice e capitoli, ricerca, campo "Interesse" del modulo e crediti si aggiornano da soli.
Il menu "Prodotti" invece si modifica a mano (vedi sotto). Il capitolo sceglie la composizione dalla foto (orizzontale 3:2 o verticale 4:5) e alterna il lato.

## Modellini 3D degli ambienti

Le figure di Esterni e Interni sono modellini architettonici prodotti in Blender (`art/blender/`) ed esportati in GLB
(`public/models/ambienti/`) con un'anteprima statica (`assets-src/ambienti/` → `npm run images`). Rigenerazione,
modifica delle scene, delle animazioni e dei casi di ripiego: [`docs/category-3d-system.md`](docs/category-3d-system.md).

```bash
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup \
  --python art/blender/scripts/generate_scenes.py -- --scene all
npm run images
```

## Sostituire una foto

Sostituisci il file in `assets-src/photos/` (stesso nome, oppure aggiorna `PHOTOS`), lancia `npm run images`
e aggiorna in `categories.ts` `width`/`height` della variante 1600 px, `alt`, `focus` e `credit`.
Registra provenienza e licenza in `assets-src/photos/CREDITS.md`.

## Modificare i testi

- Hero: `src/sections/Hero/Hero.tsx` (le righe di H1 e paragrafo sono separate per riprodurre gli a capo della tavola).
- Ambienti e famiglie (nomi, introduzioni dei capitoli, testi): `src/data/categories.ts`.
- Menu, claim, descrizione, dati aziendali: `src/data/site.ts`.
- Titolo pagina e meta description: `index.html` (home); per un catalogo, `meta` nei suoi dati.
- Catalogo (titolo, introduzione, nota sulle ambientazioni, nomi e finiture): `src/data/catalog/<catalogo>.ts`.

## Modulo di consulenza

L'invio è disattivato finché non si configura un endpoint (nessun finto invio riuscito):

```bash
cp .env.example .env.local
# VITE_CONTACT_ENDPOINT=https://... (riceve POST JSON: nome, email, telefono, interesse, messaggio, consenso)
```

Il campo "Interesse" elenca famiglie e cataloghi (`interestOptions`, `site.ts`). I pulsanti che portano al modulo
usano `contactLink(interesse, prodotto)`: `/?interesse=<id>&prodotto=<id>#contatti`. Il modulo preseleziona
l'interesse e, se il messaggio è vuoto, propone un testo con prodotto e finitura; non sostituisce mai un testo
già scritto. Valori sconosciuti nei parametri vengono ignorati.

## Catalogo Pavimenti per esterni

Pagina `/catalogo/esterni/pavimenti` (percorso in `path` dei dati), dentro `MainLayout`, caricata a richiesta:
la home non ne scarica il codice. Titolo e meta description sono propri della pagina e tornano quelli della home
quando la si lascia (`usePageMeta`).

Struttura: percorso (Home → Esterni → Pavimenti per esterni) · hero (`CatalogHero`) · fascia comandi
(`CatalogToolbar`: ricerca e conteggio nella metà sinistra, "Esplora i materiali" nella destra; sotto i 1260 px
in colonna) · griglia (`ProductGrid`, 3/2/1 colonne, stato vuoto con "Azzera filtri", nota sulle ambientazioni) ·
"Quale finitura scegliere?" (`CatalogConsult`) · scheda prodotto (`ProductDetailDialog`: viste Ambiente, Posa,
Texture e "Richiedi un preventivo").

### Dati

`src/data/catalog/outdoorFloors.ts` (tipi in `src/types/catalog.ts`):

- `materials`: materiale = essenza + finitura, con id stabile (è anche il valore di `?materiale=`) e miniatura.
  I tre bambù sono materiali distinti (Sabbia · Teak, Caramello · Iroko, Marrone scuro).
- `products`: prodotto in griglia, con id stabile (usato dal modulo), `materialIds`, le tre fotografie e parole chiave
  facoltative per la ricerca (es. "bamboo"). L'ordine dell'array è l'ordine in griglia.
- `featuredMaterialIds`: i materiali mostrati come miniature; tutti gli altri finiscono in "Altri materiali".

Filtri: un solo materiale alla volta (nell'URL, `?materiale=<id>`; un id sconosciuto equivale a "Tutti"),
combinato con la ricerca su nome, essenza, finitura e parole chiave, senza distinzione di maiuscole, accenti
e spazi. La ricerca resta nella pagina (non nell'URL). I risultati sono calcolati, non salvati in uno stato.

### Aggiungere un materiale e il suo prodotto

1. Crea `assets-src/catalogo/pavimenti-esterni/<id>/` con `texture.png` (campione: diventa anche la miniatura,
   ritaglio quadrato centrale), `posa.png` (vista dall'alto) e `ambiente.png` (ambientazione: foto della card e
   della vista Ambiente). Nessuna correzione di colore: il ridimensionamento conserva le tonalità.
2. `npm run images`: genera AVIF, WebP e JPEG in `public/images/catalogo/pavimenti-esterni/<id>/`
   (ambiente 480–1600 px, posa e texture 480–1200 px, miniatura 64/128 px).
3. In `outdoorFloors.ts` aggiungi `material('<id>', 'Essenza', 'Finitura')` a `materials` e
   `singleMaterialProduct('<id>', 'testo alternativo dell'ambientazione')` a `products`, nella posizione voluta.
   Le dimensioni delle varianti sono comuni a tutto il catalogo: se le sorgenti hanno un altro formato,
   aggiorna le costanti in testa al file.

**Più prodotti per uno stesso materiale:** scrivi il prodotto per esteso (id proprio, `materialIds: ['<id>']`,
`images` con `image(...)`) invece di `singleMaterialProduct`. Un prodotto può anche avere più materiali:
compare con ognuno di essi e la scheda ne elenca le finiture.

**Cambiare i materiali in evidenza:** modifica `featuredMaterialIds` (gli id devono esistere in `materials`;
tre miniature stanno su una riga fino a 360 px).

**Un nuovo catalogo:** nuovo file in `src/data/catalog/` con lo stesso tipo `Catalog`, aggiunto a `catalogs` in
`index.ts`, e cartella omonima in `assets-src/catalogo/`. Percorso, ricerca del sito, indice dell'ambiente, campo
"Interesse" e collegamenti al modulo si aggiornano da soli.

Il prototipo HTML di riferimento è materiale di sviluppo fuori dalla repository: non va copiato in `public/`
né nella build.

## Hero

- La scena è la base ricavata da `hero_landing_scavolini.png`: testi, filetto e quadrati sono stati rimossi
  ricostruendo localmente solo la parete (riempimento armonico dal bordo + grana del muro adiacente).
  Il resto della scena è intatto. Master in `assets-src/hero/hero-base.png`. Se il cliente fornisce la base
  originale pulita, sostituisci quel file e lancia `npm run images`.
- Le misure del gruppo tipografico sono in "pixel della tavola" (`--tu`) in `Hero.module.css`:
  nella cornice della home `--tu` = 1/1985 della larghezza, nella tavola dedicata 1/1774.
- Sotto i 1180 px di larghezza della cornice il testo passa sotto la scena, su fondo avorio.
- Una sola slide reale: frecce e indicatori del concept sono omessi.

## Materiali mancanti

- Marchio vettoriale ufficiale (il logo in testata è un raster isolato dal concept; anche la favicon è provvisoria).
- Recapiti, indirizzo, P.IVA, informativa privacy, testi "Chi siamo" e "Servizi".
- Endpoint per il modulo di consulenza.
- Foto di lavori reali del cliente (le foto attuali sono di repertorio, licenza Pexels).
- Catalogo Pavimenti per esterni: le ambientazioni sono ricostruzioni illustrative fornite dal cliente; mancano
  campioni fotografati dal vero, schede tecniche e conferma delle essenze disponibili.
- Contenuti per le famiglie del menu Prodotti: "Strutture su misura", eventuali "Porte interne".
- Realizzazioni del cliente: la voce "Realizzazioni" del menu resta senza collegamento finché non ci sono.
