import { useEffect, useId, useRef, useState } from 'react'
import Icon from '@/components/ui/Icon/Icon'
import type { Material } from '@/types/catalog'
import MaterialSwatch from './MaterialSwatch'
import pill from '../pill.module.css'
import styles from './MaterialExplorer.module.css'

interface Props {
  /** materiali non in evidenza (il loro numero compare nel pulsante) */
  materials: readonly Material[]
  selectedId: string | null
  onSelect: (id: string) => void
}

/**
 * "Altri materiali": pulsante che apre un pannello (schema "disclosure", come i sottomenu della testata).
 * Si chiude dopo la scelta, con Escape (il focus torna al pulsante), con un clic o tocco esterno e quando
 * il focus esce. Se il materiale attivo è fra questi, il pulsante ne mostra miniatura e nome, così la
 * selezione resta riconoscibile a pannello chiuso; il nome lungo si tronca senza allargare la fila.
 * Il pannello è posizionato rispetto alla zona dei filtri (MaterialExplorer), non sposta la griglia.
 */
export default function MaterialDropdown({ materials, selectedId, onSelect }: Props) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const active = materials.find((m) => m.id === selectedId)

  useEffect(() => {
    if (!open) return
    // sugli schermi bassi il pannello può finire sotto la piega: lo si porta in vista, senza salti se c'è già
    panelRef.current?.scrollIntoView({ block: 'nearest' })
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const choose = (id: string) => {
    onSelect(id)
    setOpen(false)
    buttonRef.current?.focus()
  }

  return (
    <div
      ref={rootRef}
      className={styles.more}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`${pill.pill} ${styles.moreButton}`}
        data-active={active ? true : undefined}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        {active ? (
          <>
            <MaterialSwatch material={active} selected size="sm" />
            <span className="visually-hidden">Altri materiali, selezionato: </span>
            {/* essenza e finitura: tre bambù non si distinguono dal solo nome */}
            <span className={styles.moreLabel}>{active.name} · {active.finish}</span>
          </>
        ) : (
          <span className={styles.moreLabel}>Altri materiali ({materials.length})</span>
        )}
        <Icon name="chevron-down" size={16} strokeWidth={2} className={styles.chevron} />
      </button>

      <div ref={panelRef} id={panelId} className={styles.panel} hidden={!open}>
        <ul className={styles.panelList} role="list">
          {materials.map((m) => {
            const selected = m.id === selectedId
            return (
              <li key={m.id}>
                <button type="button" className={styles.option} aria-pressed={selected} onClick={() => choose(m.id)}>
                  <MaterialSwatch material={m} selected={selected} />
                  <span className={styles.optionText}>
                    <span className={styles.optionName}>{m.name}</span>
                    <span className={styles.optionFinish}>{m.finish}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
