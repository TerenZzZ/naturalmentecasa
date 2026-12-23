import { useId, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { CONTACT_PARAM, interestOptions } from '@/data/site'
import { findProduct, finishLabel } from '@/data/catalog'
import Icon from '@/components/ui/Icon/Icon'
import { contactEndpoint, sendContactRequest } from './sendContactRequest'
import styles from './Contact.module.css'

type Status = 'idle' | 'sending' | 'sent' | 'error'

const isInterest = (id: string) => interestOptions.some((o) => o.id === id)

/** Messaggio proposto quando si arriva dalla scheda di un prodotto del catalogo (vuoto altrimenti). */
function requestDraft(productId: string): string {
  const found = findProduct(productId)
  if (!found) return ''
  const { catalog, product } = found
  return `Buongiorno, vorrei ricevere informazioni e un preventivo per ${catalog.title.toLowerCase()}: ${product.name} · ${finishLabel(catalog, product)}. La superficie è di circa … m².`
}

export default function ContactForm() {
  const id = useId()
  const [params] = useSearchParams()
  const fromLink = params.get(CONTACT_PARAM.interest) ?? ''
  const fromProduct = params.get(CONTACT_PARAM.product) ?? ''
  const [interest, setInterest] = useState(isInterest(fromLink) ? fromLink : '')
  const [message, setMessage] = useState(() => requestDraft(fromProduct))
  const [status, setStatus] = useState<Status>('idle')
  const enabled = Boolean(contactEndpoint)

  // preseleziona l'interesse (e propone il messaggio) quando si arriva da "Richiedi una consulenza"
  // o "Richiedi un preventivo" di una scheda; il testo già scritto dall'utente non viene mai sostituito
  const linkKey = `${fromLink}|${fromProduct}`
  const [linked, setLinked] = useState(linkKey)
  if (linkKey !== linked) {
    setLinked(linkKey)
    if (isInterest(fromLink)) setInterest(fromLink)
    if (!message.trim()) setMessage(requestDraft(fromProduct))
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!enabled) return
    const form = e.currentTarget
    const fd = new FormData(form)
    setStatus('sending')
    try {
      await sendContactRequest({
        nome: String(fd.get('nome') ?? ''),
        email: String(fd.get('email') ?? ''),
        telefono: String(fd.get('telefono') ?? ''),
        interesse: interest,
        messaggio: message,
        consenso: fd.get('consenso') === 'on',
      })
      setStatus('sent')
      form.reset()
      setInterest('')
      setMessage('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} aria-describedby={enabled ? undefined : `${id}-off`}>
      <div className={styles.row2}>
        <div className={styles.field}>
          <label htmlFor={`${id}-nome`}>Nome e cognome</label>
          <input id={`${id}-nome`} name="nome" required autoComplete="name" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-email`}>Email</label>
          <input id={`${id}-email`} name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <div className={styles.row2}>
        <div className={styles.field}>
          <label htmlFor={`${id}-tel`}>
            Telefono <span className={styles.optional}>(facoltativo)</span>
          </label>
          <input id={`${id}-tel`} name="telefono" type="tel" autoComplete="tel" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-int`}>Interesse</label>
          <select id={`${id}-int`} name="interesse" value={interest} onChange={(e) => setInterest(e.target.value)}>
            <option value="">Seleziona una categoria</option>
            {interestOptions.map((o) => (
              <option key={o.id} value={o.id}>{o.title}</option>
            ))}
            <option value="altro">Altro / soluzione su misura</option>
          </select>
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-msg`}>Messaggio</label>
        <textarea
          id={`${id}-msg`}
          name="messaggio"
          rows={5}
          required
          placeholder="Descrivi ambiente, misure indicative e tempistiche"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <div className={styles.check}>
        <input id={`${id}-ok`} name="consenso" type="checkbox" required />
        <label htmlFor={`${id}-ok`}>
          Acconsento al trattamento dei miei dati per essere ricontattato in merito a questa richiesta.
        </label>
      </div>

      {!enabled && (
        <p id={`${id}-off`} className={styles.notice} role="note">
          L’invio online non è ancora attivo: il modulo sarà abilitato a breve.
        </p>
      )}

      <button type="submit" className={styles.submit} disabled={!enabled || status === 'sending'}>
        {status === 'sending' ? 'Invio in corso…' : 'Invia la richiesta'}
        <Icon name="arrow-right" size={18} strokeWidth={1.8} />
      </button>

      <p className={styles.status} role="status" aria-live="polite">
        {status === 'sent' && 'Richiesta inviata. Ti ricontatteremo al più presto.'}
        {status === 'error' && 'Non è stato possibile inviare la richiesta. Riprova più tardi.'}
      </p>
    </form>
  )
}
