import type { FocusEvent, PointerEvent, Ref } from 'react'
import { Link } from 'react-router'
import Icon from '@/components/ui/Icon/Icon'
import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import type { DioramaInput } from '@/components/diorama/dioramaInput'
import { environmentAnchor } from '@/data/categories'
import { hashLink } from '@/data/site'
import type { Environment } from '@/types'
import styles from './EnvironmentNav.module.css'

interface Props {
  env: Environment
  /** stato d'interazione letto dal modellino 3D (se attivo) */
  input: DioramaInput
  /** riquadro della figura: il canvas vi disegna il modellino, sopra l'anteprima */
  frameRef: Ref<HTMLSpanElement>
}

/** posizione del puntatore nella figura, da -1 a 1 */
function pointerIn(e: PointerEvent<HTMLAnchorElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  const clamp = (v: number) => Math.max(-1, Math.min(1, v))
  return { x: clamp(((e.clientX - r.left) / r.width) * 2 - 1), y: clamp(((e.clientY - r.top) / r.height) * 2 - 1) }
}

/**
 * Un ambiente: un unico collegamento HTML (figura + nome) al capitolo. Il modellino 3D è solo
 * un livello visivo: il collegamento funziona da tastiera, con lo screen reader, senza WebGL e
 * durante il caricamento. Il puntatore del mouse ne guida l'inclinazione; il tocco no (scorrimento libero).
 */
export default function EnvironmentLink({ env, input, frameRef }: Props) {
  const rest = { active: false, pressed: false, x: 0, y: 0 }
  const onPointer = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === 'mouse') input.set({ active: true, ...pointerIn(e) })
  }
  const onFocus = (e: FocusEvent<HTMLAnchorElement>) => {
    if (e.currentTarget.matches(':focus-visible')) input.set({ active: true, x: 0, y: 0 })
  }
  return (
    <Link
      to={hashLink(environmentAnchor(env.id))}
      className={styles.link}
      onPointerEnter={onPointer}
      onPointerMove={onPointer}
      onPointerLeave={() => input.set(rest)}
      onPointerDown={() => input.set({ pressed: true })}
      onPointerUp={() => input.set({ pressed: false })}
      onPointerCancel={() => input.set(rest)}
      onFocus={onFocus}
      onBlur={() => input.set(rest)}
    >
      <span className={styles.figure} ref={frameRef}>
        {/* decorativa: il nome sotto è l'etichetta del collegamento */}
        <ResponsiveImage image={env.diorama.preview} sizes="(max-width: 760px) 44vw, (min-width: 1260px) 450px, 300px" className={styles.preview} />
      </span>
      <span className={styles.label}>
        {env.title}
        <Icon name="arrow-right" size={18} className={styles.arrow} />
      </span>
    </Link>
  )
}
