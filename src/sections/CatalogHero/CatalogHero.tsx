import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import type { Catalog } from '@/types/catalog'
import styles from './CatalogHero.module.css'

/**
 * Apertura del catalogo (prototipo): testo a sinistra, ambientazione a destra, in un riquadro chiaro
 * ad altezza contenuta, così la scelta dei materiali resta in vista. La foto è l'elemento LCP della pagina.
 */
export default function CatalogHero({ hero }: { hero: Catalog['hero'] }) {
  return (
    <section className={styles.hero} aria-labelledby="catalogo-title">
      <div className={styles.text}>
        <h1 id="catalogo-title" className={styles.title}>
          {hero.titleLines.map((line) => (
            <span key={line} className={styles.line}>{line}</span>
          ))}
        </h1>
        <p className={styles.intro}>{hero.intro}</p>
      </div>
      <div className={styles.media}>
        <ResponsiveImage
          image={hero.image}
          className={styles.img}
          sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 959px) 50vw, min(58vw, 790px)"
          priority
        />
      </div>
    </section>
  )
}
