import type { Category, CategoryId } from '@/types'

/**
 * Unica raccolta delle categorie: alimenta fascia categorie, riquadri fotografici,
 * schede di dettaglio, menu "Prodotti", ricerca e campo "interesse" del modulo.
 * Per aggiungere una categoria vedi README.md › "Aggiungere una categoria".
 *
 * I testi di dettaglio descrivono la tipologia di prodotto in termini generali:
 * non indicano essenze, certificazioni o prestazioni, da confermare con il cliente.
 */
export const categories: Category[] = [
  {
    id: 'interni',
    title: 'Interni',
    summary: 'Il legno sulle pareti di casa.',
    bandLabel: ['Interni', 'Boiserie e rivestimenti'],
    keywords: ['boiserie', 'rivestimenti', 'pareti', 'pannelli', 'doghe'],
    icon: 'boiserie',
    image: {
      base: '/images/categorie/interni',
      widths: [480, 800, 1200],
      width: 1200,
      height: 801,
      alt: 'Soggiorno con parete rivestita da pannelli in legno chiaro, illuminata da una luce radente, e divano bianco.',
      focus: '22% 50%',
    },
    credit: {
      author: 'Max Vakhtbovych',
      authorUrl: 'https://www.pexels.com/@artbovich/',
      sourceUrl: 'https://www.pexels.com/photo/tv-hanging-on-wall-in-living-room-7214461/',
      license: 'Licenza Pexels',
    },
    detail: {
      heading: 'Boiserie e rivestimenti per interni',
      paragraphs: [
        'La boiserie è un rivestimento in legno applicato alle pareti: pannelli, doghe o listelli che proteggono il muro e rendono l’ambiente più caldo e accogliente.',
        'Si distingue dal parquet, che riveste il pavimento, e dai controsoffitti: è un elemento di arredo verticale, da progettare insieme a luci, prese e aperture.',
      ],
    },
  },
  {
    id: 'esterni',
    title: 'Esterni',
    summary: 'Porte e infissi in legno.',
    bandLabel: ['Esterni', 'Porte e infissi'],
    keywords: ['porte', 'infissi', 'finestre', 'serramenti', 'portefinestre'],
    icon: 'infisso',
    image: {
      base: '/images/categorie/esterni',
      widths: [480, 800, 1200],
      width: 1200,
      height: 1600,
      alt: 'Facciata intonacata con due finestre a telaio in legno suddivise da traversi.',
      focus: '50% 28%',
    },
    credit: {
      author: 'Dmitry Alexandrovich',
      authorUrl: 'https://www.pexels.com/@dmitry93/',
      sourceUrl: 'https://www.pexels.com/photo/elegant-corner-of-a-traditional-building-35609677/',
      license: 'Licenza Pexels',
    },
    detail: {
      heading: 'Porte e infissi in legno',
      paragraphs: [
        'Porte d’ingresso, finestre e portefinestre sono serramenti: un telaio fisso ancorato al muro e un’anta apribile che vi si chiude contro.',
        'All’esterno il legno è esposto a sole e pioggia: finitura protettiva e manutenzione periodica ne preservano aspetto e funzionalità nel tempo.',
      ],
    },
  },
  {
    id: 'pavimenti',
    title: 'Pavimenti',
    summary: 'Superfici da vivere ogni giorno.',
    bandLabel: ['Pavimenti', 'in legno'],
    keywords: ['parquet', 'pavimento', 'spina di pesce', 'doghe'],
    icon: 'parquet',
    image: {
      base: '/images/categorie/pavimenti',
      widths: [480, 800, 1200],
      width: 1200,
      height: 1600,
      alt: 'Parquet in legno posato a spina di pesce, attraversato da una lama di luce solare.',
      focus: '62% 62%',
    },
    credit: {
      author: 'Francesca Cruccu',
      authorUrl: 'https://www.pexels.com/@francesca-cruccu-484316644/',
      sourceUrl: 'https://www.pexels.com/photo/sunlight-and-shadow-on-herringbone-flooring-16101859/',
      license: 'Licenza Pexels',
    },
    detail: {
      heading: 'Pavimenti in legno',
      paragraphs: [
        'Il parquet è un pavimento composto da elementi in legno. Il disegno dipende dalla posa: a correre, a spina di pesce, a spina ungherese.',
        'Formato delle doghe, finitura e posa cambiano la percezione dello spazio: la spina di pesce, per esempio, dà ritmo e movimento anche agli ambienti più sobri.',
      ],
    },
  },
  {
    id: 'pergole',
    title: 'Pergole bioclimatiche',
    summary: 'Luce e ombra all’aperto.',
    bandLabel: ['Pergole', 'bioclimatiche'],
    keywords: ['pergola', 'lamelle', 'terrazza', 'schermatura', 'giardino'],
    icon: 'pergola',
    image: {
      base: '/images/categorie/pergole',
      widths: [480, 800, 1200],
      width: 1200,
      height: 914,
      alt: 'Terrazza coperta da una pergola a lamelle orientabili, con divani blu e rivestimenti in legno.',
      focus: '55% 40%',
    },
    credit: {
      author: 'Esteban Santiago Gonzalez',
      authorUrl: 'https://www.pexels.com/@esteban-santiago-gonzalez-239179106/',
      sourceUrl: 'https://www.pexels.com/photo/a-cozy-living-room-with-glass-wall-12441656/',
      license: 'Licenza Pexels',
    },
    detail: {
      heading: 'Pergole bioclimatiche',
      paragraphs: [
        'Una pergola bioclimatica ha una copertura a lamelle orientabili: ruotandole si regolano l’ingresso della luce e il passaggio dell’aria, chiudendole si ottiene una copertura.',
        'È una schermatura solare per terrazze e giardini, diversa dalla pergola tradizionale a travi fisse, che offre ombra senza poter essere regolata.',
      ],
    },
  },
]

export const categoryById = (id: string): Category | undefined =>
  categories.find((c) => c.id === (id as CategoryId))

export const categoryAnchor = (id: CategoryId) => `prodotto-${id}`
