import type { CatalogProduct, Material } from '@/types/catalog'
import { normalizeSearch } from '@/utils/normalizeSearch'

export interface ProductFilters {
  /** null = tutti i materiali */
  materialId: string | null
  query: string
}

/** Testo indicizzato di un prodotto: nome, essenza e finitura dei suoi materiali, parole chiave. */
function searchableText(product: CatalogProduct, materialsById: ReadonlyMap<string, Material>): string {
  const materialText = product.materialIds.flatMap((id) => {
    const m = materialsById.get(id)
    return m ? [m.name, m.finish] : []
  })
  return normalizeSearch([product.name, ...materialText, ...(product.keywords ?? [])].join(' '))
}

/**
 * Prodotti che rispettano il filtro materiale (selezione singola) e la ricerca testuale, nell'ordine dei dati.
 * Ogni parola della ricerca deve comparire nel testo del prodotto, in qualsiasi ordine:
 * "teak bambu" trova il bambù sabbia · teak; maiuscole, accenti e spazi non contano.
 */
export function filterProducts(
  products: readonly CatalogProduct[],
  materials: readonly Material[],
  { materialId, query }: ProductFilters,
): CatalogProduct[] {
  const words = normalizeSearch(query).split(' ').filter(Boolean)
  const materialsById = new Map(materials.map((m) => [m.id, m]))

  return products.filter((product) => {
    if (materialId !== null && !product.materialIds.includes(materialId)) return false
    if (words.length === 0) return true
    const text = searchableText(product, materialsById)
    return words.every((w) => text.includes(w))
  })
}
