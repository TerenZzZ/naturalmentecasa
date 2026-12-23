import { useState } from 'react'
import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import type { CatalogProduct, ProductView } from '@/types/catalog'
import pill from '../pill.module.css'
import styles from './ProductDetail.module.css'

const VIEWS: { id: ProductView; label: string }[] = [
  { id: 'ambiente', label: 'Ambiente' },
  { id: 'posa', label: 'Posa' },
  { id: 'texture', label: 'Texture' },
]

/**
 * Fotografie della scheda: si parte dall'ambientazione; i selettori cambiano solo la foto e il proprio stato.
 * Si carica soltanto la vista scelta (nessun precaricamento delle altre); il riquadro ha altezza fissa,
 * così il cambio non sposta il resto della scheda. Va montata con key = id del prodotto per ripartire da "Ambiente".
 */
export default function ProductGallery({ product }: { product: CatalogProduct }) {
  const [view, setView] = useState<ProductView>('ambiente')

  return (
    <>
      <div className={styles.photoFrame}>
        <ResponsiveImage
          key={view}
          image={product.images[view]}
          className={styles.photo}
          sizes="(max-width: 800px) calc(100vw - 80px), 716px"
          priority
        />
      </div>
      <div className={styles.views} role="group" aria-label="Fotografie del prodotto">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" className={pill.pill} aria-pressed={view === v.id} onClick={() => setView(v.id)}>
            {v.label}
          </button>
        ))}
      </div>
    </>
  )
}
