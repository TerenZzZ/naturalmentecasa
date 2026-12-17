import { Link } from 'react-router'
import { familyAnchor } from '@/data/categories'
import { SECTION } from '@/data/site'
import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import Icon from '@/components/ui/Icon/Icon'
import type { Environment, Family } from '@/types'
import { chapterNumber } from './chapterNumber'
import styles from './Products.module.css'

interface Props {
  family: Family
  environment: Environment
  /** posizione nel capitolo dell'ambiente: decide il lato della foto (alternanza) */
  position: number
}

/**
 * Capitolo di una famiglia di prodotto: fotografia ambientata, titolo, testo breve e consulenza.
 * La composizione deriva dalla foto: orizzontale → riquadro ampio 3:2, verticale → riquadro 4:5
 * più stretto con più respiro al testo; il lato si alterna di capitolo in capitolo.
 */
export default function FamilyChapter({ family: f, environment: env, position }: Props) {
  const shape = f.image.width > f.image.height ? 'landscape' : 'portrait'
  const titleId = `${f.id}-title`

  return (
    <article
      id={familyAnchor(f.id)}
      className={styles.chapter}
      data-shape={shape}
      data-reverse={position % 2 === 1 || undefined}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <div className={styles.media}>
        <ResponsiveImage
          image={f.image}
          className={styles.img}
          sizes={shape === 'landscape' ? '(max-width: 899px) 100vw, 56vw' : '(max-width: 899px) 100vw, 40vw'}
        />
      </div>
      <div className={styles.body}>
        <p className={styles.kicker}>
          <Icon name={f.icon} size={26} strokeWidth={2.2} className={styles.kickerIcon} />
          <span>
            {env.title} · {chapterNumber(position + 1)}
          </span>
        </p>
        <h3 id={titleId} className={styles.heading}>{f.chapterTitle}</h3>
        <p className={styles.text}>{f.text}</p>
        <Link className={styles.cta} to={{ pathname: '/', search: `?interesse=${f.id}`, hash: SECTION.contact }}>
          Richiedi una consulenza<span className="visually-hidden"> per {f.title.toLowerCase()}</span>
          <Icon name="arrow-right" size={18} strokeWidth={1.8} />
        </Link>
      </div>
    </article>
  )
}
