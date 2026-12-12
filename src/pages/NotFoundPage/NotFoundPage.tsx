import { Link } from 'react-router'
import styles from './NotFoundPage.module.css'

export default function NotFoundPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Pagina non trovata</h1>
      <p>L’indirizzo richiesto non esiste o è stato spostato.</p>
      <Link className={styles.link} to="/">Torna alla home</Link>
    </div>
  )
}
