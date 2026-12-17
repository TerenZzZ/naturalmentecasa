import { useId } from 'react'
import { Link } from 'react-router'
import { environments } from '@/data/categories'
import { SECTION, hashLink } from '@/data/site'
import Icon from '@/components/ui/Icon/Icon'
import EnvironmentCard from './EnvironmentCard'
import styles from './Environments.module.css'

/**
 * Ispirazione e progetti: colonna editoriale + due grandi riquadri, Interni ed Esterni,
 * il primo livello dell'offerta. Ogni riquadro porta al capitolo del proprio ambiente,
 * che elenca le famiglie di prodotto (in futuro: pagine dedicate, vedi environmentAnchor).
 */
export default function Environments() {
  const titleId = useId()

  return (
    <section id={SECTION.inspiration} className={styles.section} aria-labelledby={titleId}>
      <div className={styles.inner}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>Ispirazione e progetti</p>
          <h2 id={titleId} className={styles.title}>
            Il legno, dentro e fuori casa.
          </h2>
          <p className={styles.text}>
            Due ambienti, un solo materiale. Il legno porta calore nelle stanze in cui vivi e carattere agli spazi
            all’aperto: scopri le soluzioni per gli interni e per gli esterni della tua casa.
          </p>
          <Link to={hashLink(SECTION.products)} className={styles.button}>
            Esplora i progetti
            <Icon name="arrow-right" size={18} strokeWidth={1.8} />
          </Link>
        </div>

        <ul className={styles.cards} role="list">
          {environments.map((env) => (
            <EnvironmentCard key={env.id} environment={env} />
          ))}
        </ul>
      </div>
    </section>
  )
}
