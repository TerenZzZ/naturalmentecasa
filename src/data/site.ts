import { categories, categoryAnchor } from '@/data/categories'
import type { NavEntry } from '@/types'

/** Ancore delle sezioni della home. */
export const SECTION = {
  main: 'contenuto',
  categories: 'categorie',
  inspiration: 'progetti',
  products: 'prodotti',
  about: 'chi-siamo',
  contact: 'contatti',
} as const

export const hashLink = (id: string) => `/#${id}`

/**
 * Dati aziendali. Recapiti, indirizzo e P.IVA non sono stati forniti:
 * restano vuoti e non vengono mostrati finché non sono confermati dal cliente.
 */
export const site = {
  name: 'NaturalmenteCasa',
  claim: 'Il legno, naturalmente.',
  description:
    'Semilavorati in legno, pavimenti, rivestimenti e soluzioni su misura per ambienti unici, naturali e duraturi.',
  email: '',
  phone: '',
  address: '',
  vatNumber: '',
}

export const mainNav: NavEntry[] = [
  {
    label: 'Prodotti',
    items: categories.map((c) => ({ label: c.title, href: hashLink(categoryAnchor(c.id)) })),
  },
  {
    label: 'Soluzioni',
    items: [
      { label: 'Per gli interni', href: hashLink(categoryAnchor('interni')) },
      { label: 'Per gli esterni', href: hashLink(categoryAnchor('esterni')) },
      { label: 'Su misura: richiedi una consulenza', href: hashLink(SECTION.contact) },
    ],
  },
  { label: 'Progetti', href: hashLink(SECTION.inspiration) },
  // Nessun elenco servizi fornito: l'unico servizio confermato è la consulenza.
  { label: 'Servizi', href: hashLink(SECTION.contact) },
  { label: 'Chi siamo', href: hashLink(SECTION.about) },
  { label: 'Contatti', href: hashLink(SECTION.contact) },
]

/** Voci indicizzate dalla ricerca del sito (solo contenuti realmente presenti in pagina). */
export const searchIndex = [
  ...categories.map((c) => ({
    title: c.title,
    keywords: `${c.summary} ${c.bandLabel.join(' ')} ${c.detail.heading} ${c.keywords.join(' ')}`,
    text: c.detail.paragraphs.join(' '),
    href: hashLink(categoryAnchor(c.id)),
  })),
  { title: 'Ispirazione e progetti', keywords: 'progetti idee ispirazione', text: 'La bellezza della natura, ogni giorno.', href: hashLink(SECTION.inspiration) },
  { title: 'Chi siamo', keywords: 'azienda chi siamo', text: site.description, href: hashLink(SECTION.about) },
  { title: 'Richiedi una consulenza', keywords: 'contatti preventivo consulenza su misura', text: '', href: hashLink(SECTION.contact) },
]
