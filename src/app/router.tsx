import { createBrowserRouter, type RouteObject } from 'react-router'
import MainLayout from '@/layouts/MainLayout/MainLayout'
import HomePage from '@/pages/HomePage/HomePage'
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage'
import HeroBoardPage from '@/test/HeroBoardPage'

const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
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
