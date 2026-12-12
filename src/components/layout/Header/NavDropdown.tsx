import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import Icon from '@/components/ui/Icon/Icon'
import type { NavGroup } from '@/types'
import styles from './Header.module.css'

/** Voce di menu con sottomenu: apertura su click/tastiera, chiusura con Escape (focus restituito) o click esterno. */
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
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
            requestAnimationFrame(() => rootRef.current?.querySelector<HTMLAnchorElement>('a')?.focus())
          }
        }}
      >
        {group.label}
        <Icon name="chevron-down" size={14} strokeWidth={2} className={styles.chevron} />
      </button>
      <ul id={id} className={styles.menu} hidden={!open} role="list">
        {group.items.map((item) => (
          <li key={item.href + item.label}>
            <Link className={styles.menuLink} to={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  )
}
