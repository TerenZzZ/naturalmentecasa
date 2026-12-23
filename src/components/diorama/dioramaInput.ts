/**
 * Stato d'interazione di un modellino, scritto dal collegamento HTML (puntatore, focus, pressione)
 * e letto dalla scena 3D a ogni fotogramma. È un oggetto mutabile con una sola sottoscrizione:
 * gli eventi del puntatore non passano dallo stato React (nessun nuovo render della pagina).
 */
export interface DioramaInputState {
  /** puntatore sopra il collegamento o focus da tastiera */
  active: boolean
  pressed: boolean
  /** posizione del puntatore nella figura, da -1 a 1 (0 = centro) */
  x: number
  y: number
}

export interface DioramaInput {
  readonly state: DioramaInputState
  set(patch: Partial<DioramaInputState>): void
  /** la scena si iscrive per ridisegnare (frameloop "demand") quando lo stato cambia */
  subscribe(listener: () => void): () => void
}

export function createDioramaInput(): DioramaInput {
  const state: DioramaInputState = { active: false, pressed: false, x: 0, y: 0 }
  let listener: (() => void) | null = null
  return {
    state,
    set(patch) {
      Object.assign(state, patch)
      listener?.()
    },
    subscribe(fn) {
      listener = fn
      return () => {
        if (listener === fn) listener = null
      }
    },
  }
}
