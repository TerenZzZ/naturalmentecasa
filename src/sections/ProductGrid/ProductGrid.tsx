import ProductCard from '@/components/catalog/ProductCard/ProductCard'
import { finishLabel } from '@/data/catalog'
import type { Catalog, CatalogProduct } from '@/types/catalog'
import pill from '@/components/catalog/pill.module.css'
import styles from './ProductGrid.module.css'

interface Props {
  catalog: Catalog
  products: readonly CatalogProduct[]
  onOpen: (product: CatalogProduct, opener: HTMLButtonElement) => void
  onReset: () => void
}

/**
 * Griglia dei prodotti filtrati, a tutta larghezza: 3 colonne, 2 su tablet, 1 su telefono.
 * Le colonne restano fisse anche con un solo risultato (la card non si allarga).
 * Senza risultati: messaggio e un'unica azione che azzera ricerca e materiale.
 */
export default function ProductGrid({ catalog, products, onOpen, onReset }: Props) {
  return (
    <section className={styles.section} aria-labelledby="prodotti-catalogo">
      <h2 id="prodotti-catalogo" className="visually-hidden">Prodotti</h2>
      {products.length > 0 ? (
        <ul className={styles.grid} role="list">
          {products.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} finish={finishLabel(catalog, p)} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Nessun prodotto corrisponde ai filtri scelti.</p>
          <p className={styles.emptyText}>Prova un altro materiale o un’altra parola, oppure torna all’elenco completo.</p>
          <button type="button" className={pill.pill} onClick={onReset}>Azzera filtri</button>
        </div>
      )}
      <p className={styles.note}>{catalog.imageNote}</p>
    </section>
  )
}
