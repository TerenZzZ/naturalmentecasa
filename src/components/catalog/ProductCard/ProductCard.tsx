import { useId } from 'react'
import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import Icon from '@/components/ui/Icon/Icon'
import type { CatalogProduct } from '@/types/catalog'
import styles from './ProductCard.module.css'

interface Props {
  product: CatalogProduct
  finish: string
  /** riceve il pulsante della card: la scheda vi riporta il focus alla chiusura */
  onOpen: (product: CatalogProduct, opener: HTMLButtonElement) => void
}

/**
 * Card del catalogo: ambientazione, nome, finitura e "Scopri".
 * Un solo elemento interattivo (il pulsante nel titolo) esteso a tutta la card con ::after:
 * clic o tocco ovunque aprono la scheda, senza controlli annidati.
 */
export default function ProductCard({ product, finish, onOpen }: Props) {
  const finishId = useId()

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <ResponsiveImage
          image={product.images.ambiente}
          className={styles.img}
          sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 959px) 46vw, min(31vw, 440px)"
        />
      </div>
      <div className={styles.body}>
        <h3 className={styles.name}>
          <button
            type="button"
            className={styles.open}
            aria-haspopup="dialog"
            aria-describedby={finishId}
            onClick={(e) => onOpen(product, e.currentTarget)}
          >
            {product.name}
          </button>
        </h3>
        <p id={finishId} className={styles.finish}>{finish}</p>
        <span className={styles.more} aria-hidden="true">
          Scopri
          <Icon name="arrow-right" size={16} strokeWidth={1.8} className={styles.arrow} />
        </span>
      </div>
    </article>
  )
}
