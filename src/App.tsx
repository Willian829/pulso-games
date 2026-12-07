import { Gamepad2 } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Suspense, lazy, useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { GameSheetProvider } from './components/GameSheet'
import { Layout } from './components/Layout'
import { EASE, EmptyState, GridSkeleton, Skeleton } from './components/ui'
import Home from './pages/Home'

/**
 * O Início fica no pacote principal (é a página mais acessada). As demais viram arquivos
 * separados, baixados só quando abertas, e pré-carregados quando o navegador fica ocioso,
 * para a navegação continuar instantânea.
 */
const pages = {
  MostPlayed: () => import('./pages/MostPlayed'),
  Releases: () => import('./pages/Releases'),
  Deals: () => import('./pages/Deals'),
  Trending: () => import('./pages/Trending'),
  Awards: () => import('./pages/Awards'),
  Favorites: () => import('./pages/Favorites'),
}
const MostPlayed = lazy(pages.MostPlayed)
const Releases = lazy(pages.Releases)
const Deals = lazy(pages.Deals)
const Trending = lazy(pages.Trending)
const Awards = lazy(pages.Awards)
const Favorites = lazy(pages.Favorites)

function usePrefetchPages() {
  useEffect(() => {
    const load = () => Object.values(pages).forEach((page) => page().catch(() => {}))
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(load, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const t = setTimeout(load, 2000)
    return () => clearTimeout(t)
  }, [])
}

/** Exibido enquanto a parte de uma página é baixada (normalmente só na primeira visita). */
function PageSkeleton() {
  return (
    <div className="pb-10 pt-8 sm:pt-14" aria-busy="true" aria-label="Carregando página">
      <Skeleton className="h-7 w-44 rounded-full" />
      <Skeleton className="mt-5 h-14 w-full max-w-xl" />
      <Skeleton className="mb-10 mt-4 h-5 w-full max-w-md" />
      <GridSkeleton count={8} />
    </div>
  )
}

export default function App() {
  const location = useLocation()
  usePrefetchPages()
  return (
    <MotionConfig reducedMotion="user">
      <GameSheetProvider>
        <Layout>
          {/* Transição entre páginas: a antiga some rápido, a nova sobe suavemente */}
          <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.14, ease: 'easeIn' } }}
            >
              <Suspense fallback={<PageSkeleton />}>
                <Routes location={location}>
                  <Route path="/" element={<Home />} />
                  <Route path="/mais-jogados" element={<MostPlayed />} />
                  <Route path="/lancamentos" element={<Releases />} />
                  <Route path="/promocoes" element={<Deals />} />
                  <Route path="/em-alta" element={<Trending />} />
                  <Route path="/premiacoes" element={<Awards />} />
                  <Route path="/favoritos" element={<Favorites />} />
                  <Route
                    path="*"
                    element={
                      <div className="py-20">
                        <EmptyState icon={<Gamepad2 className="size-6" />} title="Fase não encontrada">
                          Esta página não existe.{' '}
                          <Link to="/" className="text-accent-text underline underline-offset-4">
                            Voltar ao início
                          </Link>
                        </EmptyState>
                      </div>
                    }
                  />
                </Routes>
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </Layout>
      </GameSheetProvider>
    </MotionConfig>
  )
}
