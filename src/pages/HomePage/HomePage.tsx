import Hero from '@/sections/Hero/Hero'
import EnvironmentNav from '@/sections/EnvironmentNav/EnvironmentNav'
import Products from '@/sections/Products/Products'
import Contact from '@/sections/Contact/Contact'
import styles from './HomePage.module.css'

export default function HomePage() {
  return (
    <>
      {/* prima schermata: hero con le azioni e i due ambienti */}
      <div className={styles.fold}>
        <Hero />
        <EnvironmentNav />
      </div>
      <Products />
      <Contact />
    </>
  )
}
