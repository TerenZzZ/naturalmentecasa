import type { MouseEvent } from 'react'

/**
 * Chiude un <dialog> modale al tocco o clic sullo sfondo oscurato, come ci si aspetta su mobile.
 * Il clic sullo sfondo arriva con target = dialog: si confrontano le coordinate con il riquadro
 * per non chiudere quando si clicca nel margine interno del dialogo.
 * (`closedby="any"` farebbe lo stesso, ma non è ancora supportato da tutti i browser.)
 */
export function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
  const dialog = e.currentTarget
  if (e.target !== dialog) return
  const r = dialog.getBoundingClientRect()
  const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
  if (!inside) dialog.close()
}
