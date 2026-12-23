import type { EnvironmentId, ResponsiveImage } from './index'

/**
 * Catalogo prodotti: oggi uno solo (pavimenti per esterni), pronto per diventare la base dell'e-commerce.
 * Materiale e prodotto sono entità distinte e collegate per id stabili (mai per nome visualizzato):
 * un materiale può comparire in più prodotti, un prodotto può combinare più materiali.
 */

/** Finitura di un materiale (essenza + tonalità), rappresentata dalla fotografia della sua texture. */
export interface Material {
  /** identificativo stabile, in forma di slug: usato anche nell'URL (?materiale=) e nelle cartelle delle immagini */
  id: string
  /** essenza, es. "Teak esotico" */
  name: string
  /** tonalità o trattamento, es. "Giallo-brunito" */
  finish: string
  /** miniatura quadrata ricavata dalla texture (filtro dei materiali) */
  swatch: ResponsiveImage
}

/** Viste della scheda prodotto, nell'ordine dei selettori. */
export type ProductView = 'ambiente' | 'posa' | 'texture'

export interface CatalogProduct {
  /** identificativo stabile, in forma di slug: usato anche come riferimento nel modulo di contatto */
  id: string
  name: string
  materialIds: readonly string[]
  /** ambiente = foto della card e vista iniziale; posa = doghe posate viste dall'alto; texture = dettaglio ravvicinato */
  images: Readonly<Record<ProductView, ResponsiveImage>>
  /** sinonimi verificati per la ricerca (oltre a nome, materiale e finitura) */
  keywords?: readonly string[]
}

export interface Catalog {
  /** id della famiglia di prodotto: valore del campo "Interesse" del modulo */
  id: string
  environment: EnvironmentId
  /** nome della famiglia (menu, indice della home, ricerca, modulo) */
  title: string
  /** percorso della pagina */
  path: string
  /** titolo e meta description della pagina */
  meta: { title: string; description: string }
  hero: {
    /** righe dell'H1, per riprodurre l'a capo del prototipo */
    titleLines: readonly string[]
    intro: string
    image: ResponsiveImage
  }
  /** nota sotto la griglia sulle immagini illustrative */
  imageNote: string
  /** materiali mostrati come miniature; gli altri finiscono nel menu "Altri materiali", nell'ordine dei dati */
  featuredMaterialIds: readonly string[]
  materials: readonly Material[]
  /** ordine di presentazione nella griglia */
  products: readonly CatalogProduct[]
}
