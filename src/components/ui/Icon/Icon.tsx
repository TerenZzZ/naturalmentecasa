import type { ReactNode } from 'react'
import type { FamilyIcon } from '@/types'

type UiIcon = 'search' | 'chevron-down' | 'arrow-right' | 'arrow-left' | 'menu' | 'close' | 'check'
export type IconName = UiIcon | FamilyIcon

interface Props {
  name: IconName
  size?: number
  className?: string
  strokeWidth?: number
}

/* Icone lineari disegnate per il sito (nessuna libreria esterna). Decorative: aria-hidden. */
const paths: Record<IconName, { viewBox: string; d: ReactNode }> = {
  search: { viewBox: '0 0 24 24', d: <><circle cx="10.5" cy="10.5" r="6.75" /><path d="m15.5 15.5 5 5" /></> },
  'chevron-down': { viewBox: '0 0 24 24', d: <path d="m7 10 5 5 5-5" /> },
  'arrow-right': { viewBox: '0 0 24 24', d: <path d="M4.5 12h15m-5.5-6 6 6-6 6" /> },
  'arrow-left': { viewBox: '0 0 24 24', d: <path d="M19.5 12h-15m5.5-6-6 6 6 6" /> },
  menu: { viewBox: '0 0 24 24', d: <path d="M4 7h16M4 12h16M4 17h16" /> },
  close: { viewBox: '0 0 24 24', d: <path d="m6 6 12 12M18 6 6 18" /> },
  // segno di selezione (materiale attivo nel catalogo)
  check: { viewBox: '0 0 24 24', d: <path d="m5 12.5 4.5 4.5L19 7.5" /> },
  // Boiserie: doghe verticali a parete
  boiserie: {
    viewBox: '0 0 64 48',
    d: <><rect x="12" y="4" width="40" height="40" rx="1.5" /><path d="M20 4v40M28 4v40M36 4v40M44 4v40" /><path d="M8 44h48" /></>,
  },
  // Porta d'ingresso: telaio, anta a specchiature e maniglia
  porta: {
    viewBox: '0 0 64 48',
    d: <><path d="M20 45V3h24v42" /><rect x="24.5" y="7.5" width="15" height="15" rx="1" /><rect x="24.5" y="26.5" width="15" height="14" rx="1" /><path d="M36 24.5h2.5M14 45h36" /></>,
  },
  // Infisso: telaio con anta e traversi
  infisso: {
    viewBox: '0 0 64 48',
    d: <><rect x="16" y="3" width="32" height="42" rx="1.5" /><rect x="20.5" y="7.5" width="23" height="33" /><path d="M32 7.5v33M20.5 18.5h23M20.5 29.5h23" /></>,
  },
  // Parquet: doghe a spina di pesce
  parquet: {
    viewBox: '0 0 64 48',
    d: <><path d="m6 30 14-14 7 7-14 14z" /><path d="m27 23 14-14 7 7-14 14z" /><path d="m20 16 7-7 14 14-7 7z" /><path d="M6 42h52" /></>,
  },
  // Pergola: montanti e lamelle orientabili
  pergola: {
    viewBox: '0 0 64 48',
    d: <><path d="M10 14v30M54 14v30M6 10h52" /><path d="m12 14 5 4M20 14l5 4M28 14l5 4M36 14l5 4M44 14l5 4" /><path d="M6 44h52" /></>,
  },
}

export default function Icon({ name, size = 24, className, strokeWidth = 1.6 }: Props) {
  const { viewBox, d } = paths[name]
  const [, , w, h] = viewBox.split(' ').map(Number)
  return (
    <svg
      className={className}
      width={size * (w / h)}
      height={size}
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {d}
    </svg>
  )
}
