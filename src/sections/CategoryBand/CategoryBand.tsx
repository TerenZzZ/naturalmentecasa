import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { environmentAnchor, environments, families, familiesOf, familyAnchor } from '@/data/categories'
import { SECTION, hashLink } from '@/data/site'
import { useActiveSection } from '@/hooks/useActiveSection'
import Icon from '@/components/ui/Icon/Icon'
import styles from './CategoryBand.module.css'

const anchors = families.map((f) => familyAnchor(f.id))

/**
 * Fascia categorie (concept y≈591–727) organizzata come l'offerta: due gruppi, Interni ed Esterni,
 * ciascuno con le proprie famiglie di prodotto. Il nome del gruppo porta al capitolo dell'ambiente,
 * ogni voce al capitolo della famiglia.
 *
 * Voce selezionata = capitolo in vista; se nessuno è in vista resta l'ultimo raggiunto (con un link,
 * dalla ricerca o scorrendo). Prima di raggiungerne uno nessuna voce è selezionata (scostamento voluto
 * dal concept, vedi CLAUDE.md). Hover = solo contorno, selezione = superficie chiara sollevata.
 */
export default function CategoryBand() {
  const inView = useActiveSection(anchors)
  // ultimo capitolo raggiunto: aggiornamento durante il render (stato derivato, come in ContactForm)
  const [selected, setSelected] = useState(inView)
  if (inView && inView !== selected) setSelected(inView)

  return (
    <nav id={SECTION.categories} className={styles.band} aria-label="Categorie di prodotto">
      <ul className={styles.groups} role="list">
        {environments.map((env) => (
          <li key={env.id} className={styles.group} style={{ '--count': familiesOf(env.id).length } as CSSProperties}>
            <Link to={hashLink(environmentAnchor(env.id))} className={styles.groupLink}>
              {env.title}
            </Link>
            <ul className={styles.list} role="list">
              {familiesOf(env.id).map((f) => {
                const anchor = familyAnchor(f.id)
                const isSelected = selected === anchor
                return (
                  <li key={f.id} className={styles.item}>
                    <Link
                      to={hashLink(anchor)}
                      className={styles.link}
                      data-selected={isSelected || undefined}
                      // 'location' quando il capitolo è sullo schermo, 'true' per l'ultimo raggiunto
                      aria-current={isSelected ? (inView === anchor ? 'location' : 'true') : undefined}
                    >
                      <Icon name={f.icon} size={40} strokeWidth={2.1} className={styles.icon} />
                      <span className={styles.label}>
                        <span>{f.bandLabel[0]}</span>
                        <span>{f.bandLabel[1]}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  )
}
