import { Outlet } from 'react-router'
import Header from '@/components/layout/Header/Header'
import Footer from '@/components/layout/Footer/Footer'
import { SECTION } from '@/data/site'
import { useScrollToHash } from '@/hooks/useScrollToHash'

export default function MainLayout() {
  useScrollToHash()

  return (
    <>
      <a className="skip-link" href={`#${SECTION.main}`}>Vai al contenuto</a>
      <Header />
      <main id={SECTION.main} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
