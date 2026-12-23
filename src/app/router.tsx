import { createBrowserRouter, type RouteObject } from 'react-router'
import MainLayout from '@/layouts/MainLayout/MainLayout'
import HomePage from '@/pages/HomePage/HomePage'
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage'
import HeroBoardPage from '@/test/HeroBoardPage'
import { catalogs } from '@/data/catalog'

const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      // Pagine catalogo: blocco caricato a richiesta, la home non ne scarica il codice.
      // Il percorso viene dai dati del catalogo (unica fonte delle destinazioni).
      ...catalogs.map((catalog) => ({
        path: catalog.path,
        // aperta direttamente (o ricaricata) la pagina attende il proprio blocco: lo spazio resta riservato
        hydrateFallbackElement: <div className="route-pending" />,
        lazy: async () => {
          const { default: CatalogPage } = await import('@/pages/CatalogPage/CatalogPage')
          return { element: <CatalogPage catalog={catalog} /> }
        },
      })),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

// Vista di prova della hero: registrata solo in sviluppo; in produzione il ramo è eliminato
// e il modulo non finisce nella build pubblicata.
if (import.meta.env.DEV) {
  routes.unshift({ path: '/__prova/hero', element: <HeroBoardPage /> })
}

export const router = createBrowserRouter(routes)
