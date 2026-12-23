/**
 * Forma confrontabile di un testo di ricerca: senza accenti, minuscola, spazi superflui compressi.
 * "  Bambù   SABBIA " → "bambu sabbia". Usata dalla ricerca del sito e dal catalogo.
 */
export function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}
