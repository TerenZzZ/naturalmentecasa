import { useId, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { categories, categoryById } from '@/data/categories'
import Icon from '@/components/ui/Icon/Icon'
import { contactEndpoint, sendContactRequest } from './sendContactRequest'
import styles from './Contact.module.css'

type Status = 'idle' | 'sending' | 'sent' | 'error'

export default function ContactForm() {
  const id = useId()
  const [params] = useSearchParams()
  const fromLink = params.get('interesse') ?? ''
  const [interest, setInterest] = useState(categoryById(fromLink) ? fromLink : '')
  const [status, setStatus] = useState<Status>('idle')
  const enabled = Boolean(contactEndpoint)

  // preseleziona l'interesse quando si arriva da "Richiedi una consulenza" di una scheda
  const [linked, setLinked] = useState(fromLink)
  if (fromLink !== linked) {
    setLinked(fromLink)
    if (categoryById(fromLink)) setInterest(fromLink)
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
        messaggio: String(fd.get('messaggio') ?? ''),
        consenso: fd.get('consenso') === 'on',
      })
      setStatus('sent')
      form.reset()
      setInterest('')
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
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
            <option value="altro">Altro / soluzione su misura</option>
          </select>
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-msg`}>Messaggio</label>
        <textarea id={`${id}-msg`} name="messaggio" rows={5} required placeholder="Descrivi ambiente, misure indicative e tempistiche" />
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
