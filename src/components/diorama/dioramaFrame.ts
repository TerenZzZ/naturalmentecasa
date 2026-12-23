import { MathUtils, Quaternion, Vector3, type WebGLRenderer } from 'three'
import { DIORAMA } from './dioramaConfig'
import type { DioramaInputState } from './dioramaInput'
import type { PreparedDiorama } from './prepareDiorama'

/**
 * Lavoro di ogni fotogramma, fuori dai componenti React: aggiorna gli oggetti three.js (mutabili per
 * natura) a partire dallo stato d'interazione e disegna i modellini nei rispettivi riquadri.
 */

export interface Motion {
  yaw: number
  pitch: number
  lift: number
  scale: number
  press: number
  shadow: number
}

export const restingMotion = (): Motion => ({ yaw: 0, pitch: 0, lift: 0, scale: 1, press: 1, shadow: 1 })

const tmpQ = new Quaternion()
const UP = new Vector3(0, 1, 0)

/**
 * Avvicina il movimento all'obiettivo (smorzamento esponenziale) e lo applica alla scena.
 * Restituisce true finché il modellino è in movimento (serve un altro fotogramma).
 */
export function stepMotion(d: PreparedDiorama, s: DioramaInputState, frameHeight: number, delta: number): boolean {
  const { hover, press, damping } = DIORAMA
  const m = d.motion
  const dt = Math.min(delta, 0.1)
  const target: Motion = {
    yaw: s.active ? s.x * hover.yaw : 0,
    pitch: s.active ? s.y * hover.pitch : 0,
    lift: s.active ? hover.lift : 0,
    scale: s.active ? hover.scale : 1,
    press: s.pressed ? press.scale : 1,
    shadow: s.active ? hover.shadowOpacity : 1,
  }
  let moving = false
  for (const k of Object.keys(target) as (keyof Motion)[]) {
    const next = MathUtils.damp(m[k], target[k], k === 'press' ? damping.press : damping.motion, dt)
    const settled = Math.abs(next - target[k]) < 1e-4
    m[k] = settled ? target[k] : next
    moving ||= !settled
  }
  // rotazione attorno alla verticale (yaw) e all'asse orizzontale della camera (pitch)
  d.pivot.quaternion
    .setFromAxisAngle(d.cameraRight, MathUtils.degToRad(m.pitch))
    .multiply(tmpQ.setFromAxisAngle(UP, MathUtils.degToRad(m.yaw)))
  d.pivot.scale.setScalar(m.scale * m.press)
  // sollevamento espresso in pixel CSS del riquadro, corretto per lo scorcio della verticale
  d.lift.position.y = (m.lift * 2 * d.halfHeight) / Math.max(frameHeight, 1) / d.upFactor
  d.shadow.opacity = m.shadow
  return moving
}

export interface DrawTarget {
  prepared: PreparedDiorama
  getFrame: () => HTMLElement | null
}

/** Disegna ogni modellino nel riquadro della sua figura; la camera del GLB segue la proporzione del riquadro. */
export function drawViews(gl: WebGLRenderer, views: readonly DrawTarget[]): number {
  const canvas = gl.domElement.getBoundingClientRect()
  gl.setScissorTest(false)
  gl.clear()
  gl.setScissorTest(true)
  let drawn = 0
  for (const { prepared, getFrame } of views) {
    const r = getFrame()?.getBoundingClientRect()
    if (!r || r.width < 1 || r.height < 1) continue
    const left = r.left - canvas.left
    const bottom = canvas.bottom - r.bottom
    gl.setViewport(left, bottom, r.width, r.height)
    gl.setScissor(left, bottom, r.width, r.height)
    const cam = prepared.camera
    const halfWidth = prepared.halfHeight * (r.width / r.height)
    if (cam.right !== halfWidth || cam.top !== prepared.halfHeight) {
      cam.left = -halfWidth
      cam.right = halfWidth
      cam.top = prepared.halfHeight
      cam.bottom = -prepared.halfHeight
      cam.updateProjectionMatrix()
    }
    gl.render(prepared.scene, cam)
    drawn++
  }
  gl.setScissorTest(false)
  return drawn
}
