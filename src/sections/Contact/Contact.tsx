import { SECTION, site } from '@/data/site'
import ContactForm from './ContactForm'
import styles from './Contact.module.css'

/**
 * Chi siamo + contatti. Usa solo testi approvati: storia, recapiti e indirizzo
 * dell'azienda verranno aggiunti quando forniti dal cliente.
 */
export default function Contact() {
  return (
    <section id={SECTION.contact} className={styles.section} aria-labelledby="contatti-title">
      <div id={SECTION.about} className={styles.about}>
        <p className={styles.eyebrow}>Chi siamo</p>
        <p className={styles.claim}>{site.claim}</p>
        <p className={styles.text}>
          {site.name}: {site.description.charAt(0).toLowerCase() + site.description.slice(1)}
        </p>
      </div>
      <div className={styles.panel}>
        <h2 id="contatti-title" className={styles.title}>Richiedi una consulenza</h2>
        <p className={styles.intro}>
          Raccontaci il tuo progetto: ti aiutiamo a scegliere materiali e soluzioni su misura.
        </p>
        <ContactForm />
      </div>
    </section>
  )
}
