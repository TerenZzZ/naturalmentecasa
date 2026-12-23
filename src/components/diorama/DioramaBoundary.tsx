import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  /** caricamento del codice o dei GLB fallito, WebGL non disponibile: si resta sulle anteprime */
  onError: () => void
}

/** Isola gli errori del 3D: la pagina e la navigazione restano intatte. */
export default class DioramaBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    if (import.meta.env.DEV) console.warn('Modellini 3D non disponibili, restano le anteprime:', error)
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
