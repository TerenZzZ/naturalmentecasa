import MaterialExplorer from '@/components/catalog/MaterialExplorer/MaterialExplorer'
import type { Catalog } from '@/types/catalog'
import CatalogSearch from './CatalogSearch'
import styles from './CatalogToolbar.module.css'

interface Props {
  catalog: Catalog
  query: string
  onQuery: (value: string) => void
  materialId: string | null
  onMaterial: (id: string | null) => void
  resultCount: number
}

/**
 * Fascia dei controlli in due colonne equivalenti: a sinistra ricerca e conteggio, a destra
 * "Esplora i materiali". Sotto i 1260 px le colonne si impilano (ricerca, poi materiali).
 */
export default function CatalogToolbar({ catalog, query, onQuery, materialId, onMaterial, resultCount }: Props) {
  return (
    <div className={styles.toolbar}>
      <CatalogSearch query={query} onQuery={onQuery} resultCount={resultCount} />
      <MaterialExplorer catalog={catalog} selectedId={materialId} onSelect={onMaterial} />
    </div>
  )
}
