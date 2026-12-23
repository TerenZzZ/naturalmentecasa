import type { CSSProperties } from 'react'
import type { ResponsiveImage as Img } from '@/types'

interface Props {
  image: Img
  sizes: string
  className?: string
  /** true solo per l'immagine LCP (hero) */
  priority?: boolean
  style?: CSSProperties
}

const srcset = (img: Img, ext: string) => img.widths.map((w) => `${img.base}-${w}.${ext} ${w}w`).join(', ')

/** <picture> con AVIF, WebP e JPEG (o PNG, se trasparente) di ripiego; dimensioni esplicite per evitare spostamenti del layout. */
export default function ResponsiveImage({ image, sizes, className, priority = false, style }: Props) {
  const largest = image.widths[image.widths.length - 1]
  const fallback = image.fallback ?? 'jpg'
  return (
    <picture>
      <source type="image/avif" srcSet={srcset(image, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcset(image, 'webp')} sizes={sizes} />
      <img
        className={className}
        src={`${image.base}-${largest}.${fallback}`}
        srcSet={srcset(image, fallback)}
        sizes={sizes}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        style={{ objectPosition: image.focus, ...style }}
      />
    </picture>
  )
}
