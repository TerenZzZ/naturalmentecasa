import { Link } from 'react-router'
import { environmentAnchor, environments, familiesOf, familyAnchor } from '@/data/categories'
import { catalogs } from '@/data/catalog'
import { SECTION, hashLink } from '@/data/site'
import Icon from '@/components/ui/Icon/Icon'
import FamilyChapter from './FamilyChapter'
import { chapterNumber } from './chapterNumber'
import styles from './Products.module.css'

/**
 * Capitoli dell'offerta: uno per ambiente, nell'ordine dei dati (01 Esterni, 02 Interni), ciascuno
 * aperto da un'intestazione con indice delle famiglie e seguito dai capitoli delle famiglie.
 * Superfici alternate segnano il passaggio fra gli ambienti: il primo capitolo è sulla superficie di
 * contrasto, così si stacca dalla navigazione degli ambienti che lo precede sul fondo pagina
 * (gli Esterni conservano la loro superficie di contrasto, gli Interni il fondo pagina).
 * In attesa di pagine dedicate (/interni, /interni/boiserie…), è il "secondo livello" della navigazione.
 * L'indice elenca anche le famiglie che hanno già una pagina catalogo (es. Pavimenti per esterni), dopo i capitoli.
 */
export default function Products() {
  return (
    <div id={SECTION.products} className={styles.products}>
      {environments.map((env, envIndex) => {
        const titleId = `${env.id}-title`
        const envFamilies = familiesOf(env.id)
        // voci dell'indice: capitoli in pagina (ancora) e cataloghi dell'ambiente (pagina dedicata)
        const indexEntries = [
          ...envFamilies.map((f) => ({ key: f.id, title: f.title, to: hashLink(familyAnchor(f.id)) })),
          ...catalogs.filter((c) => c.environment === env.id).map((c) => ({ key: c.id, title: c.title, to: c.path })),
        ]
        return (
          <section
            key={env.id}
            id={environmentAnchor(env.id)}
            className={styles.environment}
            data-tone={envIndex % 2 === 0 ? 'contrast' : 'base'}
            aria-labelledby={titleId}
            tabIndex={-1}
          >
            <header className={styles.opener}>
              <p className={styles.marker} aria-hidden="true">
                <span className={styles.markerNumber}>{chapterNumber(envIndex + 1)}</span>
                <span className={styles.markerRule} />
              </p>
              <h2 id={titleId} className={styles.envTitle}>{env.title}</h2>
              <div className={styles.openerBody}>
                <p className={styles.envIntro}>{env.intro}</p>
                <ul className={styles.index} role="list" aria-label={`Famiglie di prodotto per gli ${env.title.toLowerCase()}`}>
                  {indexEntries.map((entry, i) => (
                    <li key={entry.key}>
                      <Link to={entry.to} className={styles.indexLink}>
                        <span className={styles.indexNumber} aria-hidden="true">{chapterNumber(i + 1)}</span>
                        <span className={styles.indexLabel}>{entry.title}</span>
                        <Icon name="arrow-right" size={18} strokeWidth={1.6} className={styles.indexArrow} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </header>

            <div className={styles.chapters}>
              {envFamilies.map((f, i) => (
                <FamilyChapter key={f.id} family={f} environment={env} position={i} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
