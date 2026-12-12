# NaturalmenteCasa · sito vetrina

Homepage in italiano di NaturalmenteCasa: legno per interni ed esterni, pavimenti, pergole bioclimatiche e richiesta di consulenza.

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
assets-src/            sorgenti NON pubblicate (foto originali, base hero ritoccata, logo raster)
public/images/         immagini generate (AVIF, WebP, JPEG) — non modificarle a mano
scripts/build-images.mjs  pipeline immagini (sharp)
src/
  styles/variables.css design token: palette, tipografia, spazi, raggi
  data/categories.ts   UNICA raccolta delle categorie (fascia, riquadri, schede, menu, ricerca, modulo)
  data/site.ts         dati aziendali, menu principale, ancore delle sezioni, indice di ricerca
  components/layout/   Header (menu a tendina, menu compatto, ricerca), Footer
  components/ui/       ResponsiveImage, Icon (icone lineari disegnate per il sito)
  sections/
    Hero/              scena + gruppo tipografico + HeroAction (quadrato + etichetta bicolore)
    CategoryBand/      fascia categorie con voce attiva (scroll-spy)
    Inspiration/       colonna editoriale + fila scorrevole di PhotoCard
    Products/          schede di dettaglio in pagina (#prodotto-<id>)
    Contact/           Chi siamo + modulo di consulenza
  pages/               HomePage, NotFoundPage
  test/HeroBoardPage   vista di prova della hero (solo sviluppo)
```

## Aggiungere una categoria

1. Copia la foto originale in `assets-src/photos/` e aggiungi una voce a `PHOTOS` in `scripts/build-images.mjs`
   (eventuale `crop` per escludere marchi o elementi indesiderati, `warm` per uniformare la temperatura).
2. `npm run images`.
3. Aggiungi l'id al tipo `CategoryId` (e, se serve, una nuova icona a `CategoryIcon` e in `components/ui/Icon/Icon.tsx`).
4. Aggiungi l'oggetto in `src/data/categories.ts`: titolo, testo breve, etichetta su due righe della fascia,
   immagine (dimensioni della variante 1200 px, testo alternativo, `focus` per l'inquadratura), crediti, dettaglio.

Fascia, riquadri, schede, menu "Prodotti", ricerca e campo "Interesse" del modulo si aggiornano da soli.
La fascia è pensata per 4 voci su desktop; con 5 o più ridurre `padding` delle voci in `CategoryBand.module.css`.

## Sostituire una foto

Sostituisci il file in `assets-src/photos/` (stesso nome, oppure aggiorna `PHOTOS`), lancia `npm run images`
e aggiorna in `categories.ts` `width`/`height` della variante 1200 px, `alt`, `focus` e `credit`.
Registra provenienza e licenza in `assets-src/photos/CREDITS.md`.

## Modificare i testi

- Hero: `src/sections/Hero/Hero.tsx` (le righe di H1 e paragrafo sono separate per riprodurre gli a capo della tavola).
- Categorie e schede: `src/data/categories.ts`.
- Menu, claim, descrizione, dati aziendali: `src/data/site.ts`.
- Ispirazione e progetti: `src/sections/Inspiration/Inspiration.tsx`.
- Titolo pagina e meta description: `index.html`.

## Modulo di consulenza

L'invio è disattivato finché non si configura un endpoint (nessun finto invio riuscito):

```bash
cp .env.example .env.local
# VITE_CONTACT_ENDPOINT=https://... (riceve POST JSON: nome, email, telefono, interesse, messaggio, consenso)
```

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
