import { type RefObject, useEffect, useState } from 'react'
import { DIORAMA } from './dioramaConfig'

type NavigatorHints = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }

/**
 * Il dispositivo può (e vale la pena che) mostri i modellini 3D? Altrimenti restano le anteprime,
 * che sono lo stesso render: la navigazione è identica.
 */
export function canRenderDioramas(): boolean {
  if (!DIORAMA.enabled || typeof window === 'undefined') return false
  const mq = (q: string) => window.matchMedia(q).matches
  if (mq('(prefers-reduced-motion: reduce)')) return false
  if (!DIORAMA.enableOnCoarsePointer && !mq('(hover: hover) and (pointer: fine)')) return false
  const nav = navigator as NavigatorHints
  if (nav.connection?.saveData) return false
  if (nav.deviceMemory !== undefined && nav.deviceMemory < DIORAMA.minDeviceMemory) return false
  return typeof WebGL2RenderingContext !== 'undefined'
}

/**
 * true quando conviene caricare il codice e i modelli 3D: dispositivo adatto, pagina già caricata
 * (la hero mantiene la priorità), browser inattivo e sezione vicina alla viewport.
 */
export function useDioramaActivation(target: RefObject<HTMLElement | null>): boolean {
  const [active, setActive] = useState(false)

  useEffect(() => {
    const el = target.current
    if (!el || !canRenderDioramas()) return
    let observer: IntersectionObserver | undefined
    let idle = 0
    const hasIdle = typeof window.requestIdleCallback === 'function'
    const watch = () => {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer?.disconnect()
            setActive(true)
          }
        },
        { rootMargin: DIORAMA.rootMargin },
      )
      observer.observe(el)
    }
    const afterLoad = () => {
      idle = hasIdle ? window.requestIdleCallback(watch, { timeout: 2000 }) : window.setTimeout(watch, 300)
    }
    if (document.readyState === 'complete') afterLoad()
    else window.addEventListener('load', afterLoad, { once: true })
    return () => {
      window.removeEventListener('load', afterLoad)
      if (hasIdle) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      observer?.disconnect()
    }
  }, [target])

  return active
}
