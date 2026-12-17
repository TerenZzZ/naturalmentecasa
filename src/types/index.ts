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
}

export interface PhotoCredit {
  author: string
  authorUrl: string
  sourceUrl: string
  license: string
}

export interface Environment {
  id: EnvironmentId
  title: string
  /** descrizione breve del riquadro della sezione Interni / Esterni */
  summary: string
  /** introduzione del capitolo dell'ambiente nella pagina */
  intro: string
  image: ResponsiveImage
  credit: PhotoCredit
}

export interface Family {
  id: FamilyId
  environment: EnvironmentId
  /** nome della famiglia (menu, fascia, ricerca, modulo) */
  title: string
  /** etichetta su due righe della fascia categorie */
  bandLabel: [string, string]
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

export interface NavLink {
  label: string
  href: string
}

export interface NavGroup {
  label: string
  items: NavLink[]
}

export type NavEntry = NavLink | NavGroup
