import { Link } from 'react-router'
import { categoryAnchor } from '@/data/categories'
import { hashLink } from '@/data/site'
import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import Icon from '@/components/ui/Icon/Icon'
import type { Category } from '@/types'
import styles from './Inspiration.module.css'

/** Riquadro fotografico: un solo link per scheda, verso la scheda di dettaglio in pagina. */
export default function PhotoCard({ category }: { category: Category }) {
  return (
    <li className={styles.cardItem}>
      <Link to={hashLink(categoryAnchor(category.id))} className={styles.card}>
        <ResponsiveImage
          image={category.image}
          className={styles.cardImg}
          sizes="(max-width: 899px) 80vw, 300px"
        />
        <span className={styles.cardShade} aria-hidden="true" />
        <div className={styles.cardBody}>
          <div className={styles.cardText}>
            <h3 className={styles.cardTitle}>{category.title}</h3>
            <span className={styles.cardSummary}>{category.summary}</span>
          </div>
          <span className={styles.cardArrow} aria-hidden="true">
            <Icon name="arrow-right" size={18} strokeWidth={1.6} />
          </span>
        </div>
      </Link>
    </li>
  )
}
