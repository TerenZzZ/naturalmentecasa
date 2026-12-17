import Hero from '@/sections/Hero/Hero'
import CategoryBand from '@/sections/CategoryBand/CategoryBand'
import Environments from '@/sections/Environments/Environments'
import Products from '@/sections/Products/Products'
import Contact from '@/sections/Contact/Contact'

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoryBand />
      <Environments />
      <Products />
      <Contact />
    </>
  )
}
