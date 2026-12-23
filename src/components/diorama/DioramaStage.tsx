import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DIORAMA } from './dioramaConfig'
import { type DrawTarget, drawViews, stepMotion } from './dioramaFrame'
import type { DioramaInput } from './dioramaInput'
import { prepareDiorama } from './prepareDiorama'

export interface DioramaItem {
  id: string
  model: string
  input: DioramaInput
  /** riquadro della figura nel DOM: la vista 3D viene disegnata esattamente lì, sopra l'anteprima */
  getFrame: () => HTMLElement | null
}

interface Props {
  items: DioramaItem[]
  /** primo fotogramma disegnato per tutti i modellini: si possono nascondere le anteprime */
  onReady: () => void
  /** contesto WebGL perso: si torna alle anteprime */
  onLost: () => void
}

/**
 * Un unico canvas WebGL per tutti i modellini (un solo contesto): copre la lista e disegna ogni
 * modellino nel riquadro della sua figura (viewport + scissor). Rendering su richiesta: nessun
 * fotogramma quando i modelli sono fermi. "flat" = nessun tone mapping: la luce è già cotta nelle
 * texture (sRGB), come nell'anteprima.
 */
export default function DioramaStage({ items, onReady, onLost }: Props) {
  return (
    <Canvas
      // R3F imposta pointer-events: auto sul proprio contenitore: il canvas è solo visivo, i clic vanno al collegamento
      style={{ pointerEvents: 'none' }}
      frameloop="demand"
      flat
      dpr={[1, DIORAMA.maxDpr]}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onLost()
        })
      }}
    >
      <Suspense fallback={null}>
        <Views items={items} onReady={onReady} />
      </Suspense>
    </Canvas>
  )
}

function Views({ items, onReady }: { items: DioramaItem[]; onReady: () => void }) {
  // tutti i GLB insieme (cache del loader): le anteprime vengono sostituite in un solo momento
  const gltfs = useLoader(GLTFLoader, items.map((i) => i.model))
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const views = useMemo<DrawTarget[]>(
    () => gltfs.map((g, i) => ({ prepared: prepareDiorama(g, gl.capabilities.getMaxAnisotropy()), getFrame: items[i].getFrame })),
    [gltfs, gl, items],
  )
  // primo fotogramma (frameloop "demand": le scene sono disegnate a mano, R3F non lo richiede da sé)
  useEffect(() => invalidate(), [views, invalidate])
  return (
    <>
      {views.map((v, i) => (
        <Animated key={items[i].id} view={v} input={items[i].input} />
      ))}
      <Renderer views={views} onReady={onReady} />
    </>
  )
}

/** Microinterazioni di un modellino: ridisegna finché il movimento non si è assestato. */
function Animated({ view, input }: { view: DrawTarget; input: DioramaInput }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => input.subscribe(invalidate), [input, invalidate])
  useFrame((_, delta) => {
    if (stepMotion(view.prepared, input.state, view.getFrame()?.clientHeight ?? 1, delta)) invalidate()
  })
  return null
}

/** Disegno di tutti i modellini (priorità 1: sostituisce il rendering automatico di R3F). */
function Renderer({ views, onReady }: { views: DrawTarget[]; onReady: () => void }) {
  const notified = useRef(false)
  useFrame(({ gl }) => {
    const drawn = drawViews(gl, views)
    if (!notified.current && drawn === views.length) {
      notified.current = true
      onReady()
    }
  }, 1)
  return null
}
