import Hero from '@/sections/Hero/Hero'

/**
 * Vista di prova isolata (solo sviluppo, esclusa dalla build): la hero alla scala della
 * tavola dedicata 1774×887, per il confronto con hero_landing_scavolini.png.
 */
export default function HeroBoardPage() {
  return (
    <main style={{ width: '100vw' }}>
      <Hero variant="board" />
    </main>
  )
}
