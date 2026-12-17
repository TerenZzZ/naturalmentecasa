import { environmentAnchor, environments, families, familyAnchor } from '@/data/categories'
import type { NavEntry } from '@/types'

/** Ancore delle sezioni della home (gli ambienti usano environmentAnchor: #interni, #esterni). */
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
    items: families.map((f) => ({ label: f.title, href: hashLink(familyAnchor(f.id)) })),
  },
  {
    label: 'Soluzioni',
    items: [
      ...environments.map((e) => ({ label: `Per gli ${e.title.toLowerCase()}`, href: hashLink(environmentAnchor(e.id)) })),
      { label: 'Su misura: richiedi una consulenza', href: hashLink(SECTION.contact) },
    ],
  },
  { label: 'Progetti', href: hashLink(SECTION.inspiration) },
  // Nessun elenco servizi fornito: l'unico servizio confermato è la consulenza.
  { label: 'Servizi', href: hashLink(SECTION.contact) },
  { label: 'Chi siamo', href: hashLink(SECTION.about) },
  { label: 'Contatti', href: hashLink(SECTION.contact) },
]

/**
 * Voci indicizzate dalla ricerca del sito (solo contenuti realmente presenti in pagina).
 * Le famiglie precedono gli ambienti: a parità di pertinenza vince la destinazione più specifica.
 */
export const searchIndex = [
  ...families.map((f) => ({
    title: f.title,
    keywords: `${f.chapterTitle} ${f.bandLabel.join(' ')} ${f.keywords.join(' ')}`,
    text: f.text,
    href: hashLink(familyAnchor(f.id)),
  })),
  ...environments.map((e) => ({
    title: e.title,
    keywords: `${e.summary} ${families.filter((f) => f.environment === e.id).map((f) => f.title).join(' ')}`,
    text: e.intro,
    href: hashLink(environmentAnchor(e.id)),
  })),
  { title: 'Ispirazione e progetti', keywords: 'progetti idee ispirazione ambienti dentro fuori casa', text: 'Il legno, dentro e fuori casa.', href: hashLink(SECTION.inspiration) },
  { title: 'Chi siamo', keywords: 'azienda chi siamo', text: site.description, href: hashLink(SECTION.about) },
  { title: 'Richiedi una consulenza', keywords: 'contatti preventivo consulenza su misura', text: '', href: hashLink(SECTION.contact) },
]
