export interface ContactRequest {
  nome: string
  email: string
  telefono: string
  interesse: string
  messaggio: string
  consenso: boolean
}

/**
 * Endpoint di invio (es. servizio form o API del cliente), da impostare in .env:
 *   VITE_CONTACT_ENDPOINT=https://...
 * Senza endpoint il modulo resta visibile ma l'invio è disattivato e lo dichiara: nessun finto invio.
 */
export const contactEndpoint: string | undefined = import.meta.env.VITE_CONTACT_ENDPOINT || undefined

export async function sendContactRequest(data: ContactRequest): Promise<void> {
  if (!contactEndpoint) throw new Error('Endpoint di invio non configurato')
  const res = await fetch(contactEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(`Invio non riuscito (${res.status})`)
}
