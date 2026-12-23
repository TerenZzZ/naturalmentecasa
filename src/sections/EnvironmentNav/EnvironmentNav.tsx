import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react'
import DioramaBoundary from '@/components/diorama/DioramaBoundary'
import { createDioramaInput } from '@/components/diorama/dioramaInput'
import type { DioramaItem } from '@/components/diorama/DioramaStage'
import { useDioramaActivation } from '@/components/diorama/useDioramaActivation'
import { environments } from '@/data/categories'
import { SECTION } from '@/data/site'
import type { EnvironmentId } from '@/types'
import EnvironmentLink from './EnvironmentLink'
import styles from './EnvironmentNav.module.css'

// codice 3D (three.js) in un blocco separato, scaricato solo quando serve
const DioramaStage = lazy(() => import('@/components/diorama/DioramaStage'))

type Status = 'static' | 'ready' | 'failed'

/**
 * Scelta dell'ambiente subito sotto la hero: per ogni ambiente un modellino architettonico con il nome
 * sotto. Nessun titolo, testo o contenitore: ogni voce è un unico collegamento al capitolo dell'ambiente.
 *
 * Le figure sono anteprime statiche (render dei modellini), sempre presenti. Sui dispositivi adatti, dopo
 * il caricamento della pagina e vicino alla viewport, un unico canvas WebGL disegna i modellini 3D
 * esattamente sopra le anteprime e le sostituisce con una dissolvenza; in caso di errore o perdita del
 * contesto si torna alle anteprime. Ordine e voci vengono dai dati (categories.ts): prima gli Esterni.
 */
export default function EnvironmentNav() {
  const navRef = useRef<HTMLElement>(null)
  const frames = useRef(new Map<EnvironmentId, HTMLSpanElement | null>())
  const wanted = useDioramaActivation(navRef)
  const [status, setStatus] = useState<Status>('static')
  const inputs = useMemo(() => new Map(environments.map((env) => [env.id, createDioramaInput()])), [])
  const items = useMemo<DioramaItem[]>(
    () =>
      environments.map((env) => ({
        id: env.id,
        model: env.diorama.model,
        input: inputs.get(env.id)!,
        getFrame: () => frames.current.get(env.id) ?? null,
      })),
    [inputs],
  )
  const ready = useCallback(() => setStatus('ready'), [])
  const fail = useCallback(() => setStatus('failed'), [])

  return (
    <nav ref={navRef} id={SECTION.environments} className={styles.nav} aria-label="Ambienti" data-diorama={status}>
      <div className={styles.stage}>
        <ul className={styles.list} role="list">
          {environments.map((env) => (
            <li key={env.id}>
              <EnvironmentLink
                env={env}
                input={inputs.get(env.id)!}
                frameRef={(el) => {
                  frames.current.set(env.id, el)
                }}
              />
            </li>
          ))}
        </ul>
        {wanted && status !== 'failed' && (
          <div className={styles.canvas} aria-hidden="true">
            <DioramaBoundary onError={fail}>
              <Suspense fallback={null}>
                <DioramaStage items={items} onReady={ready} onLost={fail} />
              </Suspense>
            </DioramaBoundary>
          </div>
        )}
      </div>
    </nav>
  )
}
