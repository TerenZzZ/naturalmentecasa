import { Link } from 'react-router'
import { photoCredits } from '@/data/categories'
import { mainNav, site } from '@/data/site'
import styles from './Footer.module.css'

// solo voci principali con una destinazione (quelle in attesa di contenuti restano fuori dal piè di pagina)
const flatNav = mainNav.flatMap((e) => ('items' in e || !e.href ? [] : [{ label: e.label, href: e.href }]))

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <img src="/images/brand/logo-header.png" width={206} height={35} alt={site.name} loading="lazy" />
          <p className={styles.claim}>{site.claim}</p>
        </div>
        <nav aria-label="Piè di pagina">
          <ul className={styles.links} role="list">
            {flatNav.map((l) => (
              <li key={l.label}>
                <Link to={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.credits}>
          <p className={styles.creditsTitle}>Crediti fotografici</p>
          <ul role="list">
            {photoCredits.map((c) => (
              <li key={c.label}>
                {c.label}:{' '}
                <a href={c.credit.sourceUrl} rel="noopener" target="_blank">
                  {c.credit.author}<span className="visually-hidden"> (si apre in una nuova scheda)</span>
                </a>{' '}
                · Pexels
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={styles.bottom}>
        <p>© {new Date().getFullYear()} {site.name}</p>
      </div>
    </footer>
  )
}
