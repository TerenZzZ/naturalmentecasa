import { useId } from 'react'
import type { Catalog } from '@/types/catalog'
import MaterialSwatch from './MaterialSwatch'
import MaterialDropdown from './MaterialDropdown'
import pill from '../pill.module.css'
import styles from './MaterialExplorer.module.css'

interface Props {
  catalog: Catalog
  /** null = "Tutti" */
  selectedId: string | null
  onSelect: (id: string | null) => void
}

/**
 * "Esplora i materiali": filtro a selezione singola. "Tutti", le miniature dei materiali in evidenza
 * (featuredMaterialIds) e il menu con gli altri, tutto ricavato dai dati del catalogo.
 * Ogni miniatura porta il nome sotto la foto (riconoscibile anche al tocco, senza passaggio del cursore);
 * accanto al titolo una riga fissa ripete essenza e finitura della selezione, qualunque sia il controllo usato.
 */
export default function MaterialExplorer({ catalog, selectedId, onSelect }: Props) {
  const titleId = useId()
  const featured = catalog.featuredMaterialIds.flatMap((id) => catalog.materials.find((m) => m.id === id) ?? [])
  const others = catalog.materials.filter((m) => !catalog.featuredMaterialIds.includes(m.id))
  const selected = catalog.materials.find((m) => m.id === selectedId)

  return (
    <div className={styles.explorer}>
      <div className={styles.head}>
        <h2 id={titleId} className={styles.title}>Esplora i materiali</h2>
        <p className={styles.selection}>
          <span className="visually-hidden">Selezione: </span>
          {selected ? `${selected.name} · ${selected.finish}` : 'Tutti i materiali'}
        </p>
      </div>

      <div className={styles.controls} role="group" aria-labelledby={titleId}>
        <button type="button" className={`${pill.pill} ${styles.all}`} aria-pressed={selectedId === null} onClick={() => onSelect(null)}>
          Tutti
        </button>

        {featured.map((m) => (
          <button
            key={m.id}
            type="button"
            className={styles.swatchButton}
            aria-pressed={m.id === selectedId}
            onClick={() => onSelect(m.id)}
          >
            <MaterialSwatch material={m} selected={m.id === selectedId} />
            <span className={styles.swatchName}>{m.name}</span>
            <span className="visually-hidden">, {m.finish}</span>
          </button>
        ))}

        {others.length > 0 && <MaterialDropdown materials={others} selectedId={selectedId} onSelect={onSelect} />}
      </div>
    </div>
  )
}
