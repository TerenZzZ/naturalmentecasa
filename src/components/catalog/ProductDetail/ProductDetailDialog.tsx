import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'
import Icon from '@/components/ui/Icon/Icon'
import { contactLink } from '@/data/site'
import type { CatalogProduct } from '@/types/catalog'
import { closeOnBackdrop } from '@/utils/closeOnBackdrop'
import ProductGallery from './ProductGallery'
import pill from '../pill.module.css'
import styles from './ProductDetail.module.css'

interface Props {
  /** id della famiglia del catalogo, passato al modulo come interesse */
  catalogId: string
  /** prodotto aperto; null = scheda chiusa */
  product: CatalogProduct | null
  finish: string
  onClose: () => void
}

/**
 * Scheda prodotto in un <dialog> modale nativo, come ricerca e menu della testata: focus intrappolato,
 * Escape chiude, la pagina sotto non scorre (global.css). Il focus torna alla card di origine (CatalogPage).
 * "Richiedi un preventivo" apre il modulo della home con prodotto e finitura già indicati.
 */
export default function ProductDetailDialog({ catalogId, product, finish, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (product && dialog && !dialog.open) dialog.showModal()
  }, [product])

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby={titleId} onClose={onClose} onClick={closeOnBackdrop}>
      {product && (
        <>
          <div className={styles.head}>
            <h2 id={titleId} className={styles.title}>
              {product.name}
              <span className={styles.finish}> · {finish}</span>
            </h2>
            <button type="button" className={styles.close} onClick={() => ref.current?.close()} aria-label="Chiudi la scheda">
              <Icon name="close" />
            </button>
          </div>
          <ProductGallery key={product.id} product={product} />
          <Link className={`${pill.primary} ${styles.cta}`} to={contactLink(catalogId, product.id)}>
            Richiedi un preventivo
            <Icon name="arrow-right" size={18} strokeWidth={1.8} className={pill.arrow} />
          </Link>
        </>
      )}
    </dialog>
  )
}
