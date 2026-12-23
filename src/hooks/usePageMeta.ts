import { useEffect } from 'react'

/**
 * Titolo e meta description di una pagina interna, ripristinati quando la si lascia:
 * i valori della home restano quelli di index.html.
 * (React 19 sposterebbe un <title> nella <head>, ma lo affiancherebbe a quello statico senza sostituirlo.)
 */
export function usePageMeta({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previous = { title: document.title, description: meta?.content }
    document.title = title
    if (meta) meta.content = description
    return () => {
      document.title = previous.title
      if (meta && previous.description !== undefined) meta.content = previous.description
    }
  }, [title, description])
}
