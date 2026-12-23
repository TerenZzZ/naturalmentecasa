/** Ambienti: primo livello dell'offerta (macrocategorie). */
export type EnvironmentId = 'interni' | 'esterni'

/** Famiglie di prodotto: secondo livello, ciascuna appartiene a un ambiente. */
export type FamilyId = 'boiserie' | 'pavimenti' | 'porte-ingresso' | 'infissi' | 'pergole'

export type FamilyIcon = 'boiserie' | 'parquet' | 'porta' | 'infisso' | 'pergola'

export interface ResponsiveImage {
  /** percorso base in /public senza larghezza ed estensione, es. /images/categorie/boiserie */
  base: string
  /** larghezze generate da scripts/build-images.mjs */
  widths: number[]
  /** dimensioni intrinseche della variante più grande (per width/height ed evitare CLS) */
  width: number
  height: number
  alt: string
  /** inquadratura per object-position nei riquadri */
  focus?: string
  /** formato di ripiego per i browser senza AVIF/WebP: png per le immagini con trasparenza */
  fallback?: 'jpg' | 'png'
}

export interface PhotoCredit {
  author: string
  authorUrl: string
  sourceUrl: string
  license: string
}

/**
 * Modellino 3D di un ambiente (navigazione degli ambienti). Il GLB contiene mesh cotta, ombra e camera;
 * l'anteprima è il render della stessa scena dalla stessa camera (sostituzione senza salti).
 * Vedi docs/category-3d-system.md.
 */
export interface Diorama {
  /** GLB servito da /public */
  model: string
  /** anteprima statica trasparente (sempre presente: caricamento, assenza di WebGL, movimento ridotto) */
  preview: ResponsiveImage
}

export interface Environment {
  id: EnvironmentId
  title: string
  /** descrizione breve, usata dalla ricerca interna */
  summary: string
  /** introduzione del capitolo dell'ambiente nella pagina */
  intro: string
  /** modellino della navigazione degli ambienti sotto la hero */
  diorama: Diorama
}

export interface Family {
  id: FamilyId
  environment: EnvironmentId
  /** nome della famiglia (indice del capitolo, ricerca, modulo) */
  title: string
  /** titolo editoriale del capitolo, es. "Gli infissi" */
  chapterTitle: string
  /** testo del capitolo: breve, senza specifiche tecniche */
  text: string
  /** sinonimi per la ricerca interna */
  keywords: string[]
  icon: FamilyIcon
  image: ResponsiveImage
  credit: PhotoCredit
}

/** Voce di navigazione: href null = destinazione non ancora realizzata (voce mostrata senza collegamento). */
export interface NavLink {
  label: string
  href: string | null
}

export interface NavGroup {
  label: string
  items: NavLink[]
}

export type NavEntry = NavLink | NavGroup
