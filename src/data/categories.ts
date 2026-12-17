import type { Environment, EnvironmentId, Family, FamilyId, PhotoCredit, ResponsiveImage } from '@/types'

/**
 * Unica raccolta dell'offerta, su due livelli:
 *   ambienti (Interni, Esterni) → famiglie di prodotto.
 * Alimenta fascia categorie, riquadri Interni / Esterni, capitoli in pagina, menu, ricerca,
 * campo "interesse" del modulo e crediti fotografici. Vedi README.md › "Aggiungere una famiglia".
 *
 * Sono elencate solo le famiglie già confermate nei materiali del progetto. "Porte interne",
 * indicata come possibile famiglia degli Interni, va aggiunta quando il cliente la conferma
 * (servono testo e fotografia). I testi descrivono le tipologie in termini generali:
 * non indicano essenze, certificazioni o prestazioni, da confermare con il cliente.
 */

/** Varianti generate da scripts/build-images.mjs; width/height = variante più grande. */
const photo = (id: string, width: number, height: number, alt: string, focus?: string): ResponsiveImage => ({
  base: `/images/categorie/${id}`,
  widths: [480, 800, 1200, 1600],
  width,
  height,
  alt,
  focus,
})

const pexels = (author: string, authorSlug: string, photoPath: string): PhotoCredit => ({
  author,
  authorUrl: `https://www.pexels.com/@${authorSlug}/`,
  sourceUrl: `https://www.pexels.com/photo/${photoPath}/`,
  license: 'Licenza Pexels',
})

export const environments: Environment[] = [
  {
    id: 'interni',
    title: 'Interni',
    summary: 'Pareti e pavimenti in legno per ambienti caldi e accoglienti.',
    intro: 'Dentro casa il legno riveste le pareti e dà forma ai pavimenti: superfici da guardare, toccare e vivere ogni giorno.',
    image: photo(
      'interni',
      1600,
      2400,
      'Soggiorno con soffitto in perline di legno e travi a vista, pavimento in legno, divano grigio e tavolino in legno.',
      '50% 45%',
    ),
    credit: pexels('Andrea Davis', 'andreaedavis', 'a-wooden-inspired-living-room-11899060'),
  },
  {
    id: 'esterni',
    title: 'Esterni',
    summary: 'Porte, infissi e pergole per portare il legno anche all’aperto.',
    intro: 'Fuori casa il legno accoglie, incornicia e ripara: dalla porta d’ingresso alle finestre, fino alla terrazza.',
    image: photo(
      'esterni',
      1600,
      1068,
      'Terrazza con pavimento a doghe di legno, tavolo e panche in legno, davanti a una casa con vetrate scorrevoli aperte sul giardino.',
      '38% 55%',
    ),
    credit: pexels('Stradbroke Island', 'stradbroke-island-2161582892', 'modern-patio-with-open-wooden-deck-and-furniture-37588542'),
  },
]

export const families: Family[] = [
  {
    id: 'boiserie',
    environment: 'interni',
    title: 'Boiserie e rivestimenti',
    bandLabel: ['Boiserie', 'e rivestimenti'],
    chapterTitle: 'Le boiserie',
    text: 'Pannelli, doghe e listelli in legno rivestono le pareti e rendono l’ambiente più caldo e accogliente. A differenza del parquet, che riveste il pavimento, la boiserie è un elemento d’arredo verticale, da progettare insieme a luci, prese e aperture.',
    keywords: ['boiserie', 'rivestimenti', 'pareti', 'pannelli', 'doghe', 'interni'],
    icon: 'boiserie',
    image: photo(
      'boiserie',
      1600,
      1068,
      'Soggiorno con parete rivestita da pannelli in legno chiaro, illuminata da una luce radente, e divano bianco.',
      '22% 50%',
    ),
    credit: pexels('Max Vakhtbovych', 'artbovich', 'tv-hanging-on-wall-in-living-room-7214461'),
  },
  {
    id: 'pavimenti',
    environment: 'interni',
    title: 'Pavimenti e parquet',
    bandLabel: ['Pavimenti', 'e parquet'],
    chapterTitle: 'I pavimenti in legno',
    text: 'Il disegno del parquet nasce dalla posa: a correre, a spina di pesce, a spina ungherese. Formato delle doghe e finitura cambiano la percezione dello spazio e danno ritmo anche agli ambienti più sobri.',
    keywords: ['parquet', 'pavimento', 'pavimenti', 'spina di pesce', 'doghe', 'interni'],
    icon: 'parquet',
    image: photo('pavimenti', 1600, 2133, 'Parquet in legno posato a spina di pesce, attraversato da una lama di luce solare.', '62% 62%'),
    credit: pexels('Francesca Cruccu', 'francesca-cruccu-484316644', 'sunlight-and-shadow-on-herringbone-flooring-16101859'),
  },
  {
    id: 'porte-ingresso',
    environment: 'esterni',
    title: 'Porte d’ingresso',
    bandLabel: ['Porte', 'd’ingresso'],
    chapterTitle: 'Le porte d’ingresso',
    text: 'La porta d’ingresso è il primo dettaglio della casa che si incontra. Il legno le dà calore e carattere; esposta a sole e pioggia, chiede una finitura protettiva e una manutenzione periodica che ne preservino l’aspetto nel tempo.',
    keywords: ['porte', 'porta', 'portoncino', 'ingresso', 'serramenti', 'esterni'],
    icon: 'porta',
    image: photo('porte-ingresso', 1600, 1219, 'Portoncino d’ingresso in legno a due ante vetrate, tra pilastri in pietra e lanterne.', '40% 50%'),
    credit: pexels('Curtis Adams', 'curtis-adams-1694007', 'exterior-and-the-entrance-of-a-modern-house-19227220'),
  },
  {
    id: 'infissi',
    environment: 'esterni',
    title: 'Infissi',
    bandLabel: ['Infissi', 'e finestre'],
    chapterTitle: 'Gli infissi',
    text: 'Finestre e portefinestre sono serramenti: un telaio fisso ancorato al muro e un’anta apribile che vi si chiude contro. In legno, incorniciano la luce e la vista e dialogano con la facciata.',
    keywords: ['infissi', 'finestre', 'serramenti', 'portefinestre', 'telaio', 'esterni'],
    icon: 'infisso',
    image: photo('infissi', 1600, 2133, 'Facciata intonacata con due finestre a telaio in legno suddivise da traversi.', '50% 28%'),
    credit: pexels('Dmitry Alexandrovich', 'dmitry93', 'elegant-corner-of-a-traditional-building-35609677'),
  },
  {
    id: 'pergole',
    environment: 'esterni',
    title: 'Pergole bioclimatiche',
    bandLabel: ['Pergole', 'bioclimatiche'],
    chapterTitle: 'Le pergole bioclimatiche',
    text: 'Una copertura a lamelle orientabili: ruotandole si regolano luce e passaggio dell’aria, chiudendole si ottiene un riparo. È una schermatura solare per terrazze e giardini, diversa dalla pergola tradizionale a travi fisse.',
    keywords: ['pergola', 'pergole', 'lamelle', 'terrazza', 'schermatura', 'giardino', 'esterni'],
    icon: 'pergola',
    image: photo('pergole', 1600, 1219, 'Terrazza coperta da una pergola a lamelle orientabili, con divani blu e rivestimenti in legno.', '55% 40%'),
    credit: pexels('Esteban Santiago Gonzalez', 'esteban-santiago-gonzalez-239179106', 'a-cozy-living-room-with-glass-wall-12441656'),
  },
]

export const familiesOf = (environment: EnvironmentId) => families.filter((f) => f.environment === environment)

export const familyById = (id: string): Family | undefined => families.find((f) => f.id === (id as FamilyId))

/*
 * Destinazioni: oggi ancore della homepage, domani pagine dedicate (es. /interni, /interni/boiserie).
 * Per passare alle pagine basta cambiare queste due funzioni e i loro hashLink nei consumatori.
 */
export const environmentAnchor = (id: EnvironmentId) => id
export const familyAnchor = (id: FamilyId) => `prodotto-${id}`

/** Tutte le fotografie con i rispettivi crediti, nell'ordine in cui compaiono in pagina. */
export const photoCredits = [...environments, ...families].map((x) => ({ label: x.title, credit: x.credit }))
