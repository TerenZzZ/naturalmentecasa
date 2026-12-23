import { useId } from 'react'
import Icon from '@/components/ui/Icon/Icon'
import styles from './CatalogToolbar.module.css'

interface Props {
  query: string
  onQuery: (value: string) => void
  resultCount: number
}

/** Ricerca per nome, essenza o finitura e conteggio dei risultati, annunciato a ogni cambio di filtro. */
export default function CatalogSearch({ query, onQuery, resultCount }: Props) {
  const id = useId()

  return (
    <div className={styles.search}>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="visually-hidden" htmlFor={id}>Cerca un prodotto</label>
        <div className={styles.field}>
          <Icon name="search" size={18} className={styles.fieldIcon} />
          <input
            id={id}
            type="search"
            autoComplete="off"
            placeholder="Cerca per nome o finitura"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
          />
        </div>
      </form>
      <p className={styles.count} role="status" aria-live="polite">
        {resultCount === 1 ? '1 prodotto' : `${resultCount} prodotti`}
      </p>
    </div>
  )
}
