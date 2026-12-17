import { Link } from 'react-router'
import { environmentAnchor, familiesOf } from '@/data/categories'
import { hashLink } from '@/data/site'
import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import Icon from '@/components/ui/Icon/Icon'
import type { Environment } from '@/types'
import styles from './Environments.module.css'

/**
 * Riquadro di un ambiente: tutta la superficie è un unico link verso il capitolo dell'ambiente.
 * Le famiglie sono elencate come anteprima testuale (non link annidati); la scelta della famiglia
 * avviene nel capitolo, dove ciascuna ha il proprio collegamento.
 */
export default function EnvironmentCard({ environment: env }: { environment: Environment }) {
  return (
    <li className={styles.cardItem}>
      <Link to={hashLink(environmentAnchor(env.id))} className={styles.card}>
        <ResponsiveImage
          image={env.image}
          className={styles.cardImg}
          sizes="(min-width: 1100px) 31vw, (min-width: 600px) 46vw, 92vw"
        />
        <div className={styles.cardBody}>
          <h3 className={styles.cardTitle}>{env.title}</h3>
          <span className={styles.cardSummary}>{env.summary}</span>
          <span className={styles.cardFamilies}>
            {familiesOf(env.id)
              .map((f) => f.title)
              .join(' · ')}
          </span>
          <span className={styles.cardCta}>
            <span className={styles.cardCtaLabel}>Scopri gli {env.title.toLowerCase()}</span>
            <span className={styles.cardArrow} aria-hidden="true">
              <Icon name="arrow-right" size={18} strokeWidth={1.6} />
            </span>
          </span>
        </div>
      </Link>
    </li>
  )
}
