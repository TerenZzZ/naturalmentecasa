import { useRef } from 'react'
import { Link } from 'react-router'
import { mainNav, SECTION, hashLink, site } from '@/data/site'
import Icon from '@/components/ui/Icon/Icon'
import NavDropdown from './NavDropdown'
import SearchDialog from './SearchDialog'
import { closeOnBackdrop } from '@/utils/closeOnBackdrop'
import styles from './Header.module.css'

export default function Header() {
  const searchRef = useRef<HTMLDialogElement>(null)
  const menuRef = useRef<HTMLDialogElement>(null)
  const closeMenu = () => menuRef.current?.close()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo} aria-label={`${site.name}, torna all'inizio`}>
          {/* Raster isolato dal concept: sostituire con il marchio vettoriale ufficiale */}
          <picture>
            <source type="image/webp" srcSet="/images/brand/logo-header.webp" />
            <img src="/images/brand/logo-header.png" width={257} height={44} alt="" />
          </picture>
        </Link>

        <nav className={styles.nav} aria-label="Principale">
          <ul className={styles.navList} role="list">
            {mainNav.map((entry) =>
              'items' in entry ? (
                <NavDropdown key={entry.label} group={entry} />
              ) : (
                <li key={entry.label}>
                  {entry.href ? (
                    <Link className={styles.navLink} to={entry.href}>
                      {entry.label}
                    </Link>
                  ) : (
                    <span className={`${styles.navLink} ${styles.pending}`}>{entry.label}</span>
                  )}
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className={styles.tools}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Cerca nel sito"
            onClick={() => {
              searchRef.current?.showModal()
              searchRef.current?.querySelector<HTMLInputElement>('input[type=search]')?.focus()
            }}
          >
            <Icon name="search" size={24} strokeWidth={1.5} />
          </button>
          <span className={styles.divider} aria-hidden="true" />
          <Link className={styles.cta} to={hashLink(SECTION.contact)}>
            Richiedi un preventivo
            <Icon name="arrow-right" size={18} strokeWidth={1.8} />
          </Link>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.menuButton}`}
            aria-label="Apri il menu"
            aria-haspopup="dialog"
            onClick={() => menuRef.current?.showModal()}
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>

      <SearchDialog ref={searchRef} />

      <dialog
        ref={menuRef}
        className={`${styles.dialog} ${styles.mobileMenu}`}
        aria-label="Menu"
        onClick={closeOnBackdrop}
      >
        <div className={styles.dialogHead}>
          <span className={styles.dialogTitle}>Menu</span>
          <button type="button" className={styles.iconButton} onClick={closeMenu} aria-label="Chiudi il menu">
            <Icon name="close" />
          </button>
        </div>
        <nav aria-label="Principale (mobile)">
          <ul className={styles.mobileList} role="list">
            {mainNav.map((entry) =>
              'items' in entry ? (
                <li key={entry.label}>
                  <span className={styles.mobileGroup}>{entry.label}</span>
                  <ul role="list">
                    {entry.items.map((item) => (
                      <li key={item.label}>
                        {item.href ? (
                          <Link className={styles.mobileSub} to={item.href} onClick={closeMenu}>
                            {item.label}
                          </Link>
                        ) : (
                          <span className={`${styles.mobileSub} ${styles.pending}`}>{item.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={entry.label}>
                  {entry.href ? (
                    <Link className={styles.mobileLink} to={entry.href} onClick={closeMenu}>
                      {entry.label}
                    </Link>
                  ) : (
                    <span className={`${styles.mobileLink} ${styles.pending}`}>{entry.label}</span>
                  )}
                </li>
              ),
            )}
          </ul>
        </nav>
        <Link className={`${styles.cta} ${styles.mobileCta}`} to={hashLink(SECTION.contact)} onClick={closeMenu}>
          Richiedi un preventivo
          <Icon name="arrow-right" size={18} strokeWidth={1.8} />
        </Link>
      </dialog>
    </header>
  )
}
