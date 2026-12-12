import { SECTION, hashLink, site } from '@/data/site'
import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import HeroAction from './HeroAction'
import { heroImage } from './heroImage'
import styles from './Hero.module.css'

interface Props {
  /**
   * frame: cornice della home (concept, ≈2,64:1, testo sotto la scena su schermi stretti).
   * board: tavola dedicata 1774×887 (2:1), usata solo dalla vista di prova in sviluppo.
   */
  variant?: 'frame' | 'board'
}

/*
 * Una sola slide reale: frecce e indicatori del concept sono omessi finché non esistono
 * altre scene. Per aggiungerle, trasformare .stage in un carosello navigabile da tastiera.
 */
export default function Hero({ variant = 'frame' }: Props) {
  return (
    <section className={styles.hero} data-variant={variant} aria-labelledby="hero-title">
      <div className={styles.stage}>
        <div className={styles.media}>
          <ResponsiveImage
            image={heroImage}
            className={styles.img}
            priority
            sizes={
              variant === 'board'
                ? '100vw'
                : '(max-width: 479px) 200vw, (max-width: 767px) 150vw, calc(100vw - 48px)'
            }
          />
        </div>
        <div className={styles.content}>
          <p className={styles.eyebrow}>
            <span>{site.claim}</span>
            <span className={styles.rule} aria-hidden="true" />
          </p>
          <h1 id="hero-title" className={styles.title}>
            <span className={styles.line}>Materiali che danno</span>{' '}
            <span className={styles.line}>forma ai tuoi spazi.</span>
          </h1>
          <p className={styles.lead}>
            <span className={styles.line}>Semilavorati in legno, pavimenti, rivestimenti</span>{' '}
            <span className={styles.line}>e soluzioni su misura per ambienti unici,</span>{' '}
            <span className={styles.line}>naturali e duraturi.</span>
          </p>
          <div className={styles.actions}>
            <HeroAction to={hashLink(SECTION.categories)}>Scopri i prodotti</HeroAction>
            <HeroAction to={hashLink(SECTION.contact)}>Richiedi una consulenza</HeroAction>
          </div>
        </div>
      </div>
    </section>
  )
}
