// Immagini dei cataloghi: una cartella per materiale con ambiente.png, posa.png e texture.png.
//   assets-src/catalogo/<catalogo>/<id materiale>/{ambiente,posa,texture}.png
//   → public/images/catalogo/<catalogo>/<id>/{ambiente,posa,texture,miniatura}-<larghezza>.<avif|webp|jpg>
// Le cartelle vengono lette dal disco: un nuovo materiale richiede solo la cartella (e la voce nei dati).
// Nessuna correzione di colore: le foto mostrano tonalità e venatura così come sono.
import { mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

/** Viste e larghezze generate (devono coincidere con src/data/catalog/*.ts). Mai ingrandite oltre la sorgente. */
export const CATALOG_VIEWS = {
  // foto delle card e vista iniziale della scheda; 1600 per le card su schermi ad alta densità
  ambiente: [480, 800, 1200, 1600],
  // viste della scheda (riquadro di circa 716 px)
  posa: [480, 800, 1200],
  texture: [480, 800, 1200],
}
/** Miniatura quadrata del filtro, ritagliata al centro della texture: 40 px a 1× e 2× (64, 128). */
const SWATCH_WIDTHS = [64, 128]

const listDirs = async (dir) =>
  (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort()

/**
 * @param {{ srcRoot: string, outRoot: string, emit: (pipeline: import('sharp').Sharp, base: string, widths: number[]) => Promise<unknown> }} options
 */
export async function buildCatalogImages({ srcRoot, outRoot, emit }) {
  const manifest = {}
  for (const catalog of await listDirs(srcRoot)) {
    manifest[catalog] = {}
    for (const id of await listDirs(path.join(srcRoot, catalog))) {
      const src = (file) => path.join(srcRoot, catalog, id, file)
      const out = path.join(outRoot, catalog, id)
      await mkdir(out, { recursive: true })
      const entry = {}
      for (const [view, widths] of Object.entries(CATALOG_VIEWS)) {
        entry[view] = await emit(sharp(src(`${view}.png`)), path.join(out, view), widths)
      }
      const texture = sharp(src('texture.png'))
      const { width, height } = await texture.metadata()
      const side = Math.min(width, height)
      const square = await texture.resize(side, side, { fit: 'cover', position: 'centre' }).toBuffer()
      entry.miniatura = await emit(sharp(square), path.join(out, 'miniatura'), SWATCH_WIDTHS)
      manifest[catalog][id] = entry
    }
  }
  return manifest
}
