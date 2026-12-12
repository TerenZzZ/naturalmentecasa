import { Link } from 'react-router'
import { categories, categoryAnchor } from '@/data/categories'
import { SECTION } from '@/data/site'
import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import Icon from '@/components/ui/Icon/Icon'
import styles from './Products.module.css'

/** Schede di dettaglio in pagina (in assenza di pagine prodotto dedicate). */
export default function Products() {
  return (
    <section id={SECTION.products} className={styles.section} aria-labelledby="prodotti-title">
      <div className={styles.head}>
        <p className={styles.eyebrow}>Prodotti e soluzioni</p>
        <h2 id="prodotti-title" className={styles.title}>Il legno, dentro e fuori casa.</h2>
      </div>
      <div className={styles.list}>
        {categories.map((c, i) => (
          <article
            key={c.id}
            id={categoryAnchor(c.id)}
            className={styles.item}
            data-reverse={i % 2 === 1 || undefined}
            aria-labelledby={`${c.id}-title`}
            tabIndex={-1}
          >
            <div className={styles.media}>
              <ResponsiveImage image={c.image} className={styles.img} sizes="(max-width: 899px) 100vw, 46vw" />
            </div>
            <div className={styles.body}>
              <p className={styles.kicker}>
                <Icon name={c.icon} size={28} strokeWidth={2.2} className={styles.kickerIcon} />
                {c.title}
              </p>
              <h3 id={`${c.id}-title`} className={styles.heading}>{c.detail.heading}</h3>
              {c.detail.paragraphs.map((p) => (
                <p key={p.slice(0, 24)} className={styles.text}>{p}</p>
              ))}
              <Link className={styles.cta} to={{ pathname: '/', search: `?interesse=${c.id}`, hash: SECTION.contact }}>
                Richiedi una consulenza<span className="visually-hidden"> per {c.title.toLowerCase()}</span>
                <Icon name="arrow-right" size={18} strokeWidth={1.8} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
