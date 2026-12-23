import type { To } from 'react-router'
import { environmentAnchor, environments, families, familyAnchor } from '@/data/categories'
import { catalogs } from '@/data/catalog'
import type { NavEntry } from '@/types'

/** Ancore delle sezioni della home (gli ambienti usano environmentAnchor: #interni, #esterni). */
export const SECTION = {
  main: 'contenuto',
  environments: 'ambienti',
  products: 'prodotti',
  about: 'chi-siamo',
  contact: 'contatti',
} as const

export const hashLink = (id: string) => `/#${id}`

/** Parametri con cui una pagina apre il modulo di consulenza già orientato (letti da ContactForm). */
export const CONTACT_PARAM = { interest: 'interesse', product: 'prodotto' } as const

/**
 * Collegamento al modulo di consulenza della home con l'interesse (id di famiglia o catalogo) e, se c'è,
 * il prodotto del catalogo già indicati: il modulo li usa per preselezionare il campo e proporre il messaggio.
 */
export function contactLink(interest?: string, productId?: string): To {
  const params = new URLSearchParams()
  if (interest) params.set(CONTACT_PARAM.interest, interest)
  if (productId) params.set(CONTACT_PARAM.product, productId)
  const search = params.toString()
  return { pathname: '/', search: search ? `?${search}` : '', hash: SECTION.contact }
}

/** Voci del campo "Interesse" del modulo: famiglie dei capitoli della home e famiglie con un catalogo. */
export const interestOptions = [
  ...families.map((f) => ({ id: f.id as string, title: f.title })),
  ...catalogs.map((c) => ({ id: c.id, title: c.title })),
]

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

/**
 * Navigazione principale, unica per desktop e mobile (nomi e ordine indicati dal cliente il 17/12/2026).
 *
 * Il menu Prodotti segue la tassonomia commerciale del cliente, che non coincide ancora con le
 * famiglie dei capitoli in pagina (categories.ts): ogni voce punta al capitolo pertinente se esiste,
 * altrimenti resta senza collegamento (href null) finché la destinazione non viene realizzata.
 * Debito noto: allineare famiglie e capitoli a queste quattro voci nella prossima fase.
 */
export const mainNav: NavEntry[] = [
  {
    label: 'Prodotti',
    items: [
      // oggi il capitolo tratta il parquet per interni; i pavimenti per esterni non hanno ancora contenuti
      { label: 'Pavimenti interni ed esterni', href: hashLink(familyAnchor('pavimenti')) },
      { label: 'Strutture su misura', href: null },
      // porte d'ingresso e infissi sono capitoli consecutivi: si entra dal primo
      { label: 'Porte e serramenti', href: hashLink(familyAnchor('porte-ingresso')) },
      { label: 'Coperture e schermature solari', href: hashLink(familyAnchor('pergole')) },
    ],
  },
  // Nessun elenco servizi fornito: l'unico servizio confermato è la consulenza.
  { label: 'I nostri servizi', href: hashLink(SECTION.contact) },
  // Nessun lavoro reale ancora disponibile (la sezione segnaposto "Ispirazione e progetti" è stata
  // rimossa): la voce resta visibile ma senza collegamento finché non esisteranno le realizzazioni.
  { label: 'Realizzazioni', href: null },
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
    keywords: `${f.chapterTitle} ${f.keywords.join(' ')}`,
    text: f.text,
    href: hashLink(familyAnchor(f.id)),
  })),
  ...catalogs.map((c) => ({
    title: c.title,
    keywords: `catalogo ${c.materials.map((m) => `${m.name} ${m.finish}`).join(' ')}`,
    text: c.hero.intro,
    href: c.path,
  })),
  ...environments.map((e) => ({
    title: e.title,
    keywords: `${e.summary} ${families.filter((f) => f.environment === e.id).map((f) => f.title).join(' ')}`,
    text: e.intro,
    href: hashLink(environmentAnchor(e.id)),
  })),
  { title: 'Chi siamo', keywords: 'azienda chi siamo', text: site.description, href: hashLink(SECTION.about) },
  { title: 'Richiedi una consulenza', keywords: 'contatti preventivo consulenza su misura', text: '', href: hashLink(SECTION.contact) },
]
