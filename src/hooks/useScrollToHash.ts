import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * Porta in vista la sezione indicata dall'hash a ogni navigazione (React Router non lo fa)
 * e le sposta il focus, così chi naviga da tastiera prosegue da lì.
 */
export function useScrollToHash() {
  const { hash, pathname, key } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const el = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!el) return
    el.scrollIntoView({ block: 'start' })
    if (!el.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
      el.setAttribute('tabindex', '-1')
    }
    el.focus({ preventScroll: true })
  }, [hash, pathname, key])
}
