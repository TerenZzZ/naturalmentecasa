import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import Icon from '@/components/ui/Icon/Icon'
import type { NavGroup } from '@/types'
import styles from './Header.module.css'

/**
 * Voce di menu con sottomenu (schema "disclosure"): apertura su click, Invio o Spazio; frecce su/giù,
 * Home e Fine fra le voci; chiusura con Escape (focus restituito al pulsante), click esterno o uscita
 * del focus. Stesso comportamento per tutti i sottomenu, nessuna apertura al solo passaggio del cursore.
 * Le voci senza destinazione sono testo semplice: non ricevono il focus e le frecce le saltano.
 */
export default function NavDropdown({ group }: { group: NavGroup }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const rootRef = useRef<HTMLLIElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: globalThis.KeyboardEvent) => {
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

  /** Sposta il focus sulla voce indicata (indice circolare; -1 = ultima). */
  const focusItem = (index: number) => {
    const links = [...(rootRef.current?.querySelectorAll<HTMLAnchorElement>(`.${styles.menuLink}`) ?? [])]
    links.at(index % links.length)?.focus()
  }

  const openAndFocus = (index: number) => {
    setOpen(true)
    // il sottomenu diventa visibile al render successivo
    requestAnimationFrame(() => focusItem(index))
  }

  const onButtonKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      openAndFocus(e.key === 'ArrowDown' ? 0 : -1)
    }
  }

  const onMenuKey = (e: KeyboardEvent) => {
    const links = [...e.currentTarget.querySelectorAll<HTMLAnchorElement>(`.${styles.menuLink}`)]
    const current = links.indexOf(document.activeElement as HTMLAnchorElement)
    const target = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: -1 }[e.key]
    if (target === undefined) return
    e.preventDefault()
    focusItem(target)
  }

  return (
    <li
      ref={rootRef}
      className={styles.dropdown}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.navLink}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onButtonKey}
      >
        {group.label}
        <Icon name="chevron-down" size={14} strokeWidth={2} className={styles.chevron} />
      </button>
      <ul id={id} className={styles.menu} hidden={!open} role="list" onKeyDown={onMenuKey}>
        {group.items.map((item) => (
          <li key={item.label}>
            {item.href ? (
              <Link className={styles.menuLink} to={item.href} onClick={() => setOpen(false)}>
                {item.label}
                <Icon name="arrow-right" size={16} strokeWidth={1.8} className={styles.menuArrow} />
              </Link>
            ) : (
              <span className={styles.menuPending}>{item.label}</span>
            )}
          </li>
        ))}
      </ul>
    </li>
  )
}
