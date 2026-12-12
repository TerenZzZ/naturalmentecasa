import { Link } from 'react-router'
import { categories, categoryAnchor } from '@/data/categories'
import { SECTION, hashLink } from '@/data/site'
import { useActiveSection } from '@/hooks/useActiveSection'
import Icon from '@/components/ui/Icon/Icon'
import styles from './CategoryBand.module.css'

const anchors = categories.map((c) => categoryAnchor(c.id))

/**
 * Fascia categorie (concept y≈591–727). Le quattro voci portano alle schede di dettaglio.
 * La voce attiva segue la scheda in vista; prima di raggiungerle resta in evidenza la prima voce,
 * come nel concept (solo visivo, senza aria-current).
 */
export default function CategoryBand() {
  const inView = useActiveSection(anchors)
  const highlighted = inView ?? anchors[0]

  return (
    <nav id={SECTION.categories} className={styles.band} aria-label="Categorie di prodotto">
      <ul className={styles.list} role="list">
        {categories.map((c) => {
          const anchor = categoryAnchor(c.id)
          return (
            <li key={c.id} className={styles.item}>
              <Link
                to={hashLink(anchor)}
                className={styles.link}
                data-active={highlighted === anchor || undefined}
                aria-current={inView === anchor ? 'location' : undefined}
              >
                <Icon name={c.icon} size={46} strokeWidth={2.1} className={styles.icon} />
                <span className={styles.label}>
                  <span>{c.bandLabel[0]}</span>
                  <span>{c.bandLabel[1]}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
