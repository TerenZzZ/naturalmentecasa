import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType, type Location, type NavigationType } from 'react-router'

type Visited = Pick<Location, 'pathname' | 'hash'>

/** Posizione lasciata in ogni voce della cronologia (chiave della location), per Indietro/Avanti. */
const positions = new Map<string, number>()

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Unico punto che decide lo scorrimento a ogni navigazione (montato in MainLayout):
 * - ancora nella stessa pagina: scorrimento animato, salvo prefers-reduced-motion;
 * - nuova pagina: salto immediato all'ancora o in cima; un'animazione attraverserebbe la pagina appena aperta;
 * - Indietro/Avanti: torna, senza animazione, alla posizione lasciata in quella voce;
 * - cambia solo la query string (filtri del catalogo): non si scorre.
 * Con un'ancora il focus passa alla sezione, così chi naviga da tastiera prosegue da lì.
 *
 * Il ripristino è qui e non in <ScrollRestoration /> di React Router: quel componente scorre da sé
 * all'ancora prima di questo hook, e l'animazione delle sole ancore interne non sarebbe più possibile.
 * Per lo stesso motivo la pagina non usa `scroll-behavior: smooth`. Le posizioni restano in memoria:
 * dopo un ricaricamento la pagina riparte dall'alto.
 */
export function useScrollToHash() {
  const { hash, pathname, key } = useLocation()
  const navigationType = useNavigationType()
  const previous = useRef<Visited | null>(null)
  const currentKey = useRef(key)

  useEffect(() => {
    // il browser ripristinerebbe prima che React mostri la pagina di destinazione
    history.scrollRestoration = 'manual'
    // la voce attiva si legge dal ref, aggiornato al commit: lo scorrimento forzato dal cambio di pagina
    // (pagina più corta) viene così attribuito alla nuova voce e non altera quella appena lasciata
    const save = () => positions.set(currentKey.current, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [])

  // prima del disegno: la nuova pagina compare già nella posizione giusta
  useLayoutEffect(() => {
    const before = previous.current
    previous.current = { pathname, hash }
    currentKey.current = key
    scrollAfterNavigation(before, { pathname, hash }, key, navigationType)
    // la voce nuova (anche una sostituita dai filtri) ha subito una posizione, pure se poi non si scorre
    positions.set(key, window.scrollY)
  }, [hash, pathname, key, navigationType])
}

function scrollAfterNavigation(before: Visited | null, now: Visited, key: string, type: NavigationType) {
  if (before && type === 'POP') {
    window.scrollTo({ top: positions.get(key) ?? 0, behavior: 'instant' })
    return
  }

  const samePage = before?.pathname === now.pathname
  if (!now.hash) {
    if (before && !samePage) window.scrollTo({ top: 0, behavior: 'instant' })
    return
  }
  // stessa ancora, solo i filtri sostituiti nella cronologia: la posizione resta quella del visitatore
  if (samePage && before.hash === now.hash && type === 'REPLACE') return

  const el = document.getElementById(decodeURIComponent(now.hash.slice(1)))
  if (!el) return
  el.scrollIntoView({ block: 'start', behavior: samePage && !reducedMotion() ? 'smooth' : 'instant' })
  if (!el.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
    el.setAttribute('tabindex', '-1')
  }
  el.focus({ preventScroll: true })
}
