import type { Catalog, CatalogProduct, Material } from '@/types/catalog'
import { outdoorFloors } from './outdoorFloors'

/**
 * Tutti i cataloghi con una pagina dedicata: alimentano router, indice della home, ricerca del sito e campo
 * "Interesse" del modulo. Oggi uno solo: Esterni → Pavimenti per esterni.
 */
export const catalogs: readonly Catalog[] = [outdoorFloors]

/** Materiali del prodotto, nell'ordine dei suoi materialIds (gli id sconosciuti vengono ignorati). */
export const materialsOf = (catalog: Catalog, product: CatalogProduct): Material[] =>
  product.materialIds.flatMap((id) => catalog.materials.find((m) => m.id === id) ?? [])

/** Finitura del prodotto (le finiture dei suoi materiali), per card, scheda e modulo. */
export const finishLabel = (catalog: Catalog, product: CatalogProduct) =>
  materialsOf(catalog, product).map((m) => m.finish).join(' · ')

/** Prodotto di un qualsiasi catalogo, con il catalogo che lo contiene (riferimento passato al modulo). */
export function findProduct(productId: string): { catalog: Catalog; product: CatalogProduct } | undefined {
  for (const catalog of catalogs) {
    const product = catalog.products.find((p) => p.id === productId)
    if (product) return { catalog, product }
  }
  return undefined
}
