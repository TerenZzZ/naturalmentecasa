import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { categories } from '@/data/categories'
import { SECTION, hashLink } from '@/data/site'
import Icon from '@/components/ui/Icon/Icon'
import PhotoCard from './PhotoCard'
import styles from './Inspiration.module.css'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Inspiration() {
  const titleId = useId()
  const rowRef = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = rowRef.current
    if (!el) return
    const last = el.lastElementChild?.getBoundingClientRect()
    const box = el.getBoundingClientRect()
    setEdges({ start: el.scrollLeft <= 2, end: !last || last.right <= box.right + 1 })
  }, [])

  useEffect(() => {
    const el = rowRef.current
    if (!el) return
    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      ro.disconnect()
    }
  }, [update])

  const step = (dir: 1 | -1) => {
    const el = rowRef.current
    const card = el?.querySelector('li')
    if (!el || !card) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + gap), behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <section id={SECTION.inspiration} className={styles.section} aria-labelledby={titleId}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Ispirazione e progetti</p>
        <h2 id={titleId} className={styles.title}>
          La bellezza della natura, ogni giorno.
        </h2>
        <p className={styles.text}>
          Scopri come il legno può trasformare i tuoi ambienti, attraverso progetti reali, idee di design e
          soluzioni su misura per la tua casa.
        </p>
        <Link to={hashLink(SECTION.products)} className={styles.button}>
          Esplora i progetti
          <Icon name="arrow-right" size={18} strokeWidth={1.8} />
        </Link>
      </div>

      <div className={styles.rowWrap}>
        <ul ref={rowRef} className={styles.row} role="list" aria-label="Categorie in evidenza">
          {categories.map((c) => (
            <PhotoCard key={c.id} category={c} />
          ))}
        </ul>
        <div className={styles.controls}>
          <button type="button" className={styles.control} onClick={() => step(-1)} disabled={edges.start} aria-label="Schede precedenti">
            <Icon name="arrow-left" size={20} />
          </button>
          <button type="button" className={styles.control} onClick={() => step(1)} disabled={edges.end} aria-label="Schede successive">
            <Icon name="arrow-right" size={20} />
          </button>
        </div>
      </div>
    </section>
  )
}
