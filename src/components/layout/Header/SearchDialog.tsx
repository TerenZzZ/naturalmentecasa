import { forwardRef, useId, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { searchIndex } from '@/data/site'
import Icon from '@/components/ui/Icon/Icon'
import { closeOnBackdrop } from './closeOnBackdrop'
import styles from './Header.module.css'

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/**
 * Ricerca nei contenuti della pagina (categorie e sezioni).
 * <dialog> nativo: Escape chiude, il focus torna al pulsante che l'ha aperta.
 */
const SearchDialog = forwardRef<HTMLDialogElement>(function SearchDialog(_, ref) {
  const [query, setQuery] = useState('')
  const titleId = useId()
  const results = useMemo(() => {
    const q = normalize(query.trim())
    if (!q) return searchIndex
    // pertinenza: titolo > parole chiave > testo descrittivo
    const score = (r: (typeof searchIndex)[number]) =>
      normalize(r.title).includes(q) ? 3 : normalize(r.keywords).includes(q) ? 2 : normalize(r.text).includes(q) ? 1 : 0
    return searchIndex
      .map((r) => ({ r, s: score(r) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.r)
  }, [query])

  const close = () => {
    if (ref && typeof ref !== 'function') ref.current?.close()
  }

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={() => setQuery('')}
      onClick={closeOnBackdrop}
    >
      <div className={styles.dialogHead}>
        <h2 id={titleId} className={styles.dialogTitle}>Cerca nel sito</h2>
        <button type="button" className={styles.iconButton} onClick={close} aria-label="Chiudi la ricerca">
          <Icon name="close" />
        </button>
      </div>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="visually-hidden" htmlFor={`${titleId}-q`}>Parola da cercare</label>
        <div className={styles.searchField}>
          <Icon name="search" size={20} />
          <input
            id={`${titleId}-q`}
            type="search"
            autoComplete="off"
            placeholder="Es. parquet, infissi, pergole"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // nei campi di ricerca Chrome userebbe Escape per svuotare il testo: qui chiude il dialogo
              if (e.key === 'Escape') {
                e.preventDefault()
                close()
              }
            }}
          />
        </div>
      </form>
      <p className="visually-hidden" aria-live="polite">
        {results.length === 1 ? '1 risultato' : `${results.length} risultati`}
      </p>
      {results.length > 0 ? (
        <ul className={styles.results} role="list">
          {results.map((r) => (
            <li key={r.href + r.title}>
              <Link to={r.href} className={styles.resultLink} onClick={close}>
                {r.title}
                <Icon name="arrow-right" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.noResults}>Nessun risultato per “{query}”.</p>
      )}
    </dialog>
  )
})

export default SearchDialog
