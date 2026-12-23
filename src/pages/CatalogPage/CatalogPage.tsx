import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { environmentAnchor, environments } from '@/data/categories'
import { finishLabel } from '@/data/catalog'
import { hashLink } from '@/data/site'
import { useCatalogFilters } from '@/hooks/useCatalogFilters'
import { usePageMeta } from '@/hooks/usePageMeta'
import CatalogHero from '@/sections/CatalogHero/CatalogHero'
import CatalogToolbar from '@/sections/CatalogToolbar/CatalogToolbar'
import ProductGrid from '@/sections/ProductGrid/ProductGrid'
import CatalogConsult from '@/sections/CatalogConsult/CatalogConsult'
import ProductDetailDialog from '@/components/catalog/ProductDetail/ProductDetailDialog'
import type { Catalog, CatalogProduct } from '@/types/catalog'
import styles from './CatalogPage.module.css'

/**
 * Pagina di un catalogo: percorso, apertura, controlli (ricerca + materiali), griglia, consulenza, scheda.
 * Compone le sezioni e tiene solo lo stato della scheda aperta; i filtri stanno in useCatalogFilters.
 */
export default function CatalogPage({ catalog }: { catalog: Catalog }) {
  usePageMeta(catalog.meta)
  const filters = useCatalogFilters(catalog)
  const [openProduct, setOpenProduct] = useState<CatalogProduct | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const environment = environments.find((e) => e.id === catalog.environment)

  const openDetail = (product: CatalogProduct, trigger: HTMLButtonElement) => {
    opener.current = trigger
    setOpenProduct(product)
  }

  const closeDetail = () => {
    setOpenProduct(null)
    // il dialogo nativo restituisce il focus, ma non in tutti i browser: lo si riporta alla card di origine
    opener.current?.focus()
  }

  return (
    <div className={styles.page}>
      <nav aria-label="Percorso" className={styles.breadcrumb}>
        <ol role="list">
          <li><Link to="/">Home</Link></li>
          {environment && (
            <li><Link to={hashLink(environmentAnchor(environment.id))}>{environment.title}</Link></li>
          )}
          <li aria-current="page">{catalog.title}</li>
        </ol>
      </nav>

      <CatalogHero hero={catalog.hero} />

      <div className={styles.catalog}>
        <CatalogToolbar
          catalog={catalog}
          query={filters.query}
          onQuery={filters.setQuery}
          materialId={filters.materialId}
          onMaterial={filters.setMaterial}
          resultCount={filters.results.length}
        />
        <ProductGrid catalog={catalog} products={filters.results} onOpen={openDetail} onReset={filters.reset} />
      </div>

      <CatalogConsult catalogId={catalog.id} />

      <ProductDetailDialog
        catalogId={catalog.id}
        product={openProduct}
        finish={openProduct ? finishLabel(catalog, openProduct) : ''}
        onClose={closeDetail}
      />
    </div>
  )
}
