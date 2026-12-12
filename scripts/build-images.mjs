// Genera le immagini responsive (AVIF, WebP, JPEG) in public/images a partire da assets-src/.
// Uso: npm run images
// Per sostituire una foto: aggiorna il file sorgente e la voce in PHOTOS, poi rilancia lo script.
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const src = (...p) => path.join(root, 'assets-src', ...p)
const out = (...p) => path.join(root, 'public', 'images', ...p)

/** Foto delle categorie: crop opzionale sulla sorgente e leggera uniformazione della temperatura. */
const PHOTOS = [
  { id: 'interni', file: 'photos/interni-pexels-7214461.jpg', warm: [1.03, 1.0, 0.93] },
  { id: 'esterni', file: 'photos/esterni-pexels-35609677.jpg', warm: [1.02, 1.0, 0.96] },
  { id: 'pavimenti', file: 'photos/pavimenti-pexels-16101859.jpg', warm: [1, 1, 1] },
  // il ritaglio a sinistra esclude una cassa acustica con marchio visibile
  { id: 'pergole', file: 'photos/pergole-pexels-12441656.jpg', warm: [1.04, 1.0, 0.92], crop: { left: 300, top: 0, width: 2100, height: 1600 } },
]
const PHOTO_WIDTHS = [480, 800, 1200]
const HERO_WIDTHS = [800, 1200, 1774]

const manifest = { hero: {}, photos: {} }

async function emit(pipeline, base, widths) {
  const meta = await pipeline.clone().metadata()
  const entries = []
  for (const w of widths) {
    const resized = pipeline.clone().resize({ width: w, withoutEnlargement: true })
    const info = await resized.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(`${base}-${w}.jpg`)
    await resized.clone().webp({ quality: 78 }).toFile(`${base}-${w}.webp`)
    await resized.clone().avif({ quality: 55 }).toFile(`${base}-${w}.avif`)
    entries.push({ width: info.width, height: info.height })
  }
  return { sourceWidth: meta.width, sizes: entries }
}

await mkdir(out('hero'), { recursive: true })
await mkdir(out('categorie'), { recursive: true })
await mkdir(out('brand'), { recursive: true })

manifest.hero = await emit(sharp(src('hero', 'hero-base.png')), out('hero', 'hero'), HERO_WIDTHS)

for (const p of PHOTOS) {
  let img = sharp(src(p.file)).rotate()
  if (p.crop) img = sharp(await img.extract(p.crop).toBuffer())
  img = img.linear(p.warm, [0, 0, 0])
  // ripassa da buffer per avere metadata coerenti dopo crop e correzione
  const buf = await img.toBuffer()
  manifest.photos[p.id] = await emit(sharp(buf), out('categorie', p.id), PHOTO_WIDTHS)
}

// Logo testata (raster provvisorio isolato dal concept: serve l'originale vettoriale)
const logo = sharp(src('brand', 'logo-header.png'))
await logo.clone().png({ compressionLevel: 9 }).toFile(out('brand', 'logo-header.png'))
await logo.clone().webp({ lossless: true }).toFile(out('brand', 'logo-header.webp'))

// Favicon provvisoria: simbolo della casa ritagliato dal logo raster
const mark = await logo.clone().extract({ left: 0, top: 0, width: 48, height: 44 }).toBuffer()
const square = sharp({ create: { width: 52, height: 52, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: mark, left: 2, top: 4 }])
const squareBuf = await square.png().toBuffer()
await sharp(squareBuf).resize(32, 32).png().toFile(path.join(root, 'public', 'favicon-32.png'))
await sharp(squareBuf).resize(180, 180, { kernel: 'lanczos3' }).flatten({ background: '#f9f4ef' }).png().toFile(path.join(root, 'public', 'apple-touch-icon.png'))


console.log(JSON.stringify(manifest, null, 2))
