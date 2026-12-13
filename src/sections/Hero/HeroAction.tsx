import { Link } from 'react-router'
import styles from './Hero.module.css'

interface Props {
  to: string
  children: string
}

/**
 * Firma grafica delle azioni hero: quadrato oliva decorativo e un'unica etichetta che parte
 * a metà quadrato. Il cambio colore (bianco sul quadrato, oliva scuro sulla parete) è un
 * gradiente netto ritagliato sul testo, con stacco = metà della variabile --sq del quadrato.
 * Al passaggio del cursore il quadrato si allarga a tutto il pulsante e la scritta diventa bianca.
 * Tutta la superficie, scritta esterna inclusa, è il link.
 */
export default function HeroAction({ to, children }: Props) {
  return (
    <Link to={to} className={styles.action}>
      <span className={styles.square} aria-hidden="true" />
      <span className={styles.label}>{children}</span>
    </Link>
  )
}
