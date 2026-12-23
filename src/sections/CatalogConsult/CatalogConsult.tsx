import { Link } from 'react-router'
import Icon from '@/components/ui/Icon/Icon'
import { contactLink } from '@/data/site'
import pill from '@/components/catalog/pill.module.css'
import styles from './CatalogConsult.module.css'

/** Chiusura del catalogo (prototipo, da rivedere in una fase successiva): consulenza sulla scelta della finitura. */
export default function CatalogConsult({ catalogId }: { catalogId: string }) {
  return (
    <section className={styles.consult} aria-labelledby="catalogo-consulenza">
      <h2 id="catalogo-consulenza" className={styles.title}>Quale finitura scegliere?</h2>
      <Link className={pill.primary} to={contactLink(catalogId)}>
        Richiedi una consulenza
        <Icon name="arrow-right" size={18} strokeWidth={1.8} className={pill.arrow} />
      </Link>
    </section>
  )
}
