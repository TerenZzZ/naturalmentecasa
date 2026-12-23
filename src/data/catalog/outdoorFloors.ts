import type { ResponsiveImage } from '@/types'
import type { Catalog, CatalogProduct, Material, ProductView } from '@/types/catalog'

/**
 * Catalogo dei pavimenti per esterni (Esterni → Pavimenti per esterni): unica fonte di pagina, filtri,
 * ricerca, schede prodotto e riferimento passato al modulo di contatto.
 * Vedi README.md › "Catalogo dei pavimenti per esterni".
 *
 * Le immagini sono ricostruzioni illustrative generate per il prototipo approvato, non fotografie di lavori
 * eseguiti: la pagina lo dichiara (imageNote). Non sono indicate prestazioni, certificazioni, prezzi o
 * disponibilità, che il cliente non ha fornito.
 *
 * Immagini: assets-src/catalogo/pavimenti-esterni/<id materiale>/{ambiente,posa,texture}.png
 * → npm run images → public/images/catalogo/pavimenti-esterni/<id>/<vista>-<larghezza>.<avif|webp|jpg>.
 * width/height = variante più grande generata (vedi CATALOG_VIEWS in scripts/images/catalog.mjs).
 */

const IMAGES = '/images/catalogo/pavimenti-esterni'

const viewImage: Record<ProductView, Omit<ResponsiveImage, 'base' | 'alt'>> = {
  ambiente: { widths: [480, 800, 1200, 1600], width: 1600, height: 900 },
  posa: { widths: [480, 800, 1200], width: 1200, height: 900 },
  texture: { widths: [480, 800, 1200], width: 1200, height: 900 },
}

const image = (id: string, view: ProductView | 'miniatura', alt: string, focus?: string): ResponsiveImage => ({
  base: `${IMAGES}/${id}/${view}`,
  ...(view === 'miniatura' ? { widths: [64, 128], width: 128, height: 128 } : viewImage[view]),
  alt,
  focus,
})

/** Miniatura decorativa: il nome del materiale è già nel testo del controllo che la contiene. */
const material = (id: string, name: string, finish: string): Material => ({
  id,
  name,
  finish,
  swatch: image(id, 'miniatura', ''),
})

const materials: readonly Material[] = [
  material('pino-scandinavo-autoclavato', 'Pino scandinavo', 'Autoclavato'),
  material('bamboo-sabbia-teak', 'Bambù', 'Sabbia · Teak'),
  material('teak-esotico-giallo-brunito', 'Teak esotico', 'Giallo-brunito'),
  material('bamboo-caramello-iroko', 'Bambù', 'Caramello · Iroko'),
  material('pino-termotrattato-bruno', 'Pino termotrattato', 'Bruno'),
  material('frassino-termotrattato-marrone', 'Frassino termotrattato', 'Marrone'),
  material('ipe-esotico-marrone-oliva', 'Ipé esotico', 'Marrone-oliva'),
  material('massaranduba-esotico-rosso-marrone', 'Massaranduba esotico', 'Rosso-marrone'),
  material('bamboo-marrone-scuro', 'Bambù', 'Marrone scuro'),
]

/**
 * Prodotto in un solo materiale, con la stessa cartella di immagini: oggi ogni finitura è un prodotto.
 * Un prodotto con più materiali (o un materiale condiviso da più prodotti) si scrive per esteso,
 * con il proprio id, i propri materialIds e le proprie immagini.
 */
const singleMaterialProduct = (materialId: string, environmentAlt: string, keywords?: string[]): CatalogProduct => {
  const m = materials.find((x) => x.id === materialId)
  if (!m) throw new Error(`Materiale sconosciuto: ${materialId}`)
  const wood = `${m.name.toLowerCase()} ${m.finish.toLowerCase()}`
  return {
    id: materialId,
    name: m.name,
    materialIds: [materialId],
    images: {
      ambiente: image(materialId, 'ambiente', environmentAlt),
      posa: image(materialId, 'posa', `Doghe in ${wood} posate a correre, viste dall’alto.`),
      texture: image(materialId, 'texture', `Dettaglio ravvicinato della venatura del ${wood}.`),
    },
    keywords,
  }
}

// "bamboo" è il nome usato nei materiali sorgente: lo si accetta anche nella ricerca
const BAMBOO = ['bamboo']

const products: readonly CatalogProduct[] = [
  singleMaterialProduct('pino-scandinavo-autoclavato', 'Terrazza in pino scandinavo autoclavato davanti a una casa in pietra, con poltroncina in corda, vaso di rosmarino e ulivo.'),
  singleMaterialProduct('bamboo-sabbia-teak', 'Bordo di una piscina a sfioro con pavimento in bambù sabbia · teak, divanetto e vista sulle colline.', BAMBOO),
  singleMaterialProduct('teak-esotico-giallo-brunito', 'Bordo piscina con pavimento in teak esotico giallo-brunito, due lettini e un ulivo.'),
  singleMaterialProduct('bamboo-caramello-iroko', 'Portico con pavimento in bambù caramello · iroko, tavolo in pietra e sedie in corda.', BAMBOO),
  singleMaterialProduct('pino-termotrattato-bruno', 'Patio in pino termotrattato bruno davanti a una vetrata ad arco, con panca in muratura e vasi di cactus.'),
  singleMaterialProduct('frassino-termotrattato-marrone', 'Terrazza coperta in frassino termotrattato marrone con divano bianco, tavolino in pietra e vista su un borgo collinare.'),
  singleMaterialProduct('ipe-esotico-marrone-oliva', 'Terrazza sul mare in ipé esotico marrone-oliva, con chaise longue e parapetto in vetro.'),
  singleMaterialProduct('massaranduba-esotico-rosso-marrone', 'Terrazza in massaranduba esotico rosso-marrone tra ulivi e lavanda, con chaise longue e tavolino in pietra.'),
  singleMaterialProduct('bamboo-marrone-scuro', 'Terrazza in bambù marrone scuro con salotto da esterni, tavolino rotondo e vetrata scorrevole.', BAMBOO),
]

export const outdoorFloors: Catalog = {
  id: 'pavimenti-esterni',
  environment: 'esterni',
  title: 'Pavimenti per esterni',
  path: '/catalogo/esterni/pavimenti',
  meta: {
    title: 'Pavimenti per esterni · NaturalmenteCasa',
    description:
      'Pavimenti per esterni in legno e bambù: confronta le finiture tra pino, frassino, bambù e legni esotici, guarda come cambiano in terrazza e richiedi una consulenza.',
  },
  hero: {
    titleLines: ['Pavimenti', 'per esterni.'],
    intro: 'Confronta le finiture e scopri come cambia il legno tra giardini, terrazze e bordi piscina.',
    // stessa ambientazione della card del teak: inquadratura spostata verso il pavimento
    image: image('teak-esotico-giallo-brunito', 'ambiente', 'Terrazza in teak esotico a bordo piscina, con lettini bianchi e ulivo.', '50% 62%'),
  },
  imageNote: 'Le ambientazioni sono ricostruzioni illustrative. Verifica le tonalità su un campione reale.',
  featuredMaterialIds: ['pino-scandinavo-autoclavato', 'bamboo-sabbia-teak', 'teak-esotico-giallo-brunito'],
  materials,
  products,
}
