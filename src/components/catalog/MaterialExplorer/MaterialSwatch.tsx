import ResponsiveImage from '@/components/ui/ResponsiveImage/ResponsiveImage'
import Icon from '@/components/ui/Icon/Icon'
import type { Material } from '@/types/catalog'
import styles from './MaterialExplorer.module.css'

interface Props {
  material: Material
  selected: boolean
  /** md = miniatura del filtro e del menu (40 px), sm = richiamo della selezione nel pulsante del menu (28 px) */
  size?: 'md' | 'sm'
}

/**
 * Miniatura fotografica della texture, quadrata, senza correzioni di colore: è la foto a comunicare
 * tonalità e venatura. Stato selezionato: cornice oliva distaccata dalla foto e segno di spunta
 * (riconoscibile anche senza percepire il colore). Decorativa: il nome sta nel controllo che la contiene.
 */
export default function MaterialSwatch({ material, selected, size = 'md' }: Props) {
  return (
    <span className={styles.frame} data-size={size} data-selected={selected || undefined}>
      <ResponsiveImage image={material.swatch} sizes={size === 'sm' ? '28px' : '40px'} className={styles.swatchImg} />
      {selected && size === 'md' && (
        <span className={styles.badge}>
          <Icon name="check" size={10} strokeWidth={3} />
        </span>
      )}
    </span>
  )
}
