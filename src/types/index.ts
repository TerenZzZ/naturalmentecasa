export type CategoryId = 'interni' | 'esterni' | 'pavimenti' | 'pergole'

export type CategoryIcon = 'boiserie' | 'infisso' | 'parquet' | 'pergola'

export interface ResponsiveImage {
  /** percorso base in /public senza larghezza ed estensione, es. /images/categorie/interni */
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

export interface Category {
  id: CategoryId
  /** titolo del riquadro fotografico */
  title: string
  /** testo breve del riquadro */
  summary: string
  /** etichetta su due righe della fascia categorie */
  bandLabel: [string, string]
  /** sinonimi per la ricerca interna */
  keywords: string[]
  icon: CategoryIcon
  image: ResponsiveImage
  credit: PhotoCredit
  /** contenuto della scheda di dettaglio in pagina */
  detail: {
    heading: string
    paragraphs: string[]
  }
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
