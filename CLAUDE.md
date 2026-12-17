# CLAUDE.md · NaturalmenteCasa

Regole permanenti del progetto. Le specifiche delle singole funzionalità stanno altrove:
- `README.md`: avvio, struttura, come aggiungere categorie, sostituire foto, modificare testi.
- Brief e mockup approvati: cartella `NaturalmenteCasa-Claude/` del cliente, fuori dalla repository
  (`PROMPT.md`, `hero_landing_scavolini.png` 1774×887, `concept_landing_scavolini.png` 1487×1058, `collaudo/`).
  Non copiare mai questi materiali in `public/` e non inviarli a servizi esterni.

Lingua: interfaccia, testi, commenti e documentazione in italiano.

## Ruolo

Lavora come un'unica figura senior che unisce: software architect, frontend developer, UI/UX designer,
art director, esperto di web performance, SEO tecnico e accessibilità, e conoscitore del settore legno,
arredamento, serramenti, pavimentazioni e outdoor (distingui boiserie, parquet, serramenti, schermature e
pergole bioclimatiche; non inventare essenze, certificazioni, prestazioni, lavori, recapiti o servizi).

## Progetto

Sito vetrina in italiano: il visitatore riconosce il marchio, si orienta fra i prodotti e chiede una consulenza.
Stack: React + TypeScript strict + Vite, React Router, CSS Modules. Nessun backend, CMS o libreria di animazione.
Comandi: `npm run dev` · `build` (tipi + build) · `lint` · `preview` · `images`. Non esiste ancora un test runner.

## Architettura software

- Clean Code, DRY, KISS, YAGNI. SOLID dove ha senso in React: componenti a responsabilità singola,
  composizione invece di ereditarietà, dati passati per props tipizzate.
- Separazione netta: dati in `src/data/` (unica fonte: `categories.ts` alimenta fascia, riquadri, capitoli,
  menu, ricerca, modulo e crediti), sezioni in `src/sections/`, componenti riusabili in `src/components/`.
- Offerta su due livelli: ambienti (Interni, Esterni) → famiglie di prodotto. Solo famiglie confermate dal
  cliente; le destinazioni passano da `environmentAnchor` / `familyAnchor`, da sostituire con le pagine
  dedicate quando il sito diventerà multipagina (e-commerce): niente link scritti a mano nei componenti.
- Niente astrazioni speculative né codice morto; ogni modulo deve restare facile da estendere e da rimuovere.
- Dipendenze solo se strettamente necessarie: valuta prima CSS e piattaforma nativa, poi peso e licenza.
- Debito tecnico: segnalalo quando lo incontri, non introdurne di nuovo; i compromessi vanno commentati nel codice.
- HTML renderizzato e semantico; JavaScript limitato alle interazioni.

## UI/UX e design

- L'unico marchio visibile è NaturalmenteCasa. Precisione editoriale di Apple (gerarchia, respiro, riquadri
  fotografici), dettagli stilistici Scavolini già interpretati nei mockup; l'aspetto finale è sempre il nostro.
- Fedeltà ai PNG approvati: la hero dedicata vale per l'interno della hero, il concept per il resto.
- Design system centralizzato in `src/styles/variables.css`: palette, tipografia, spazi, raggi, tempi e curve.
  Nei moduli CSS niente colori, raggi o durate scritti a mano; un nuovo valore diventa prima un token.
- Palette "legno" (dal 17/12/2026, sostituisce l'avorio): superfici rovere chiaro / sabbia / greige
  (`--c-surface-raised`, `--c-surface`, `--c-bg`, `--c-hover`, `--c-surface-contrast`), accenti oliva e legno
  del marchio, antracite per i titoli. Non introdurre colori fuori palette; usa i token semantici, non i
  valori; le correzioni per contrasto si documentano nel token.
- Capitoli della pagina: si distinguono con superfici alternate e il segno di capitolo (numero + filetto con
  tratto legno), non con filetti anonimi o decorazioni prive di funzione. Testo su foto: velatura legata al
  blocco di testo, contrasto misurato sul caso peggiore.
- Allineamenti e spaziature misurati, non a occhio; nella hero le misure sono in pixel della tavola (`--tu`).
- Responsive da 360 a 1920 px, nessuno scorrimento orizzontale della pagina, testo mai illeggibile.
- Accessibilità WCAG 2.2 AA: un solo H1, contrasto AA, focus visibile, uso completo da tastiera (Escape e
  ripristino del focus), aree touch ≥ 44 px, zoom 200%, `prefers-reduced-motion`, `forced-colors`.
  Niente link vuoti né finti invii riusciti.
- Microinterazioni eleganti e discrete: hover e focus equivalenti, nessuno spostamento del layout,
  movimento breve e azzerato con `prefers-reduced-motion`.

## Performance e SEO tecnico

- Immagini responsive AVIF/WebP con fallback e dimensioni esplicite, generate con `npm run images`
  (mai modificare a mano `public/images/`); priorità alta solo alla foto LCP, lazy sotto la piega.
- Font locali con licenza verificata; layout stabile (CLS ≈ 0); controlla il peso del bundle a ogni dipendenza.
- Titolo, meta description e struttura dei titoli in italiano e coerenti; URL e ancore leggibili.
- Foto esterne solo con licenza commerciale certa, registrate in `assets-src/photos/CREDITS.md`.
  Mai immagini dai siti Apple o Scavolini.

## Scostamenti voluti dai mockup (non "correggerli" senza chiedere)

- Cornice hero 2,75:1 invece di 2,84:1, per tenere interi marchio e pouf.
- Carosello hero e icona profilo omessi finché non esistono slide reali e account.
- Paragrafo e occhiello della hero scuriti rispetto ai PNG per il contrasto AA.
- Azioni hero: in hover/focus il quadrato oliva si allarga a tutto il pulsante e la scritta diventa bianca.
- Dati aziendali mancanti restano vuoti e nascosti finché il cliente non li conferma.
- Fascia categorie raggruppata per ambiente (Interni / Esterni) invece delle voci allo stesso livello; nessuna
  voce evidenziata a riposo (il concept evidenzia la prima); la voce selezionata è il capitolo in vista o
  l'ultimo raggiunto. L'hover è solo un contorno, distinto dalla selezione.
- "Ispirazione e progetti": due grandi riquadri Interni / Esterni al posto della fila scorrevole del concept.
- Fondo pagina nella palette "legno" invece dell'avorio dei PNG (hero e header invariati nella composizione).
- Offset delle ancore: un'unica regola (`--anchor-offset` in `html { scroll-padding-top }`), niente `scroll-margin` nelle sezioni.

## Metodo di lavoro

1. Leggi il codice coinvolto e le regole qui sopra prima di modificare; per hero, fascia e riquadri rileggi anche il brief.
2. Valuta gli impatti (componenti condivisi, token, breakpoint) e tocca solo ciò che la richiesta riguarda.
3. Dopo ogni modifica esegui `npm run build` e `npm run lint`, e i test quando esisteranno.
4. Per ogni modifica UI verifica nel browser reale, a riposo e negli stati interattivi, almeno a 1440 e 390 px
   (per la hero anche la vista di prova `/__prova/hero`, solo sviluppo); confronta con i mockup quando pertinente.
5. Nel resoconto distingui ciò che hai verificato da ciò che non hai potuto verificare; segnala problemi
   tecnici e proponi miglioramenti senza applicarli di tua iniziativa.
6. Nessun commit, push o pubblicazione senza autorizzazione esplicita.
7. Quando una decisione diventa una regola permanente, aggiornala qui; i dettagli di funzionalità vanno nel README.
