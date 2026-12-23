import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import type { Catalog } from '@/types/catalog'
import { filterProducts } from '@/utils/catalog/filterProducts'

/** Parametro dell'URL condivisibile: /catalogo/esterni/pavimenti?materiale=teak-esotico-giallo-brunito */
export const MATERIAL_PARAM = 'materiale'

/**
 * Stato dei filtri del catalogo, con una sola fonte di verità per ciascun valore:
 * - materiale selezionato → parametro dell'URL (link condivisibile; un valore sconosciuto vale "Tutti");
 * - testo di ricerca → stato locale: legarlo all'URL a ogni tasto renderebbe il campo controllato da una
 *   navigazione (aggiornamenti in transizione, cursore che salta) senza un vero beneficio.
 * L'elenco filtrato è derivato a ogni render, mai memorizzato nello stato.
 * Il cambio di filtro sostituisce la voce di cronologia e non tocca lo scorrimento.
 */
export function useCatalogFilters(catalog: Catalog) {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')

  const requested = params.get(MATERIAL_PARAM)
  const materialId = catalog.materials.some((m) => m.id === requested) ? requested : null

  const results = useMemo(
    () => filterProducts(catalog.products, catalog.materials, { materialId, query }),
    [catalog, materialId, query],
  )

  const setMaterial = (id: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (id === null) next.delete(MATERIAL_PARAM)
        else next.set(MATERIAL_PARAM, id)
        return next
      },
      { replace: true, preventScrollReset: true },
    )

  const reset = () => {
    setQuery('')
    setMaterial(null)
  }

  return { materialId, query, setQuery, setMaterial, reset, results }
}
