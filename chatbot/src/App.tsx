import { Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ThemeProvider } from './components/layout/ThemeProvider'
import { ToastContainer } from './components/layout/ToastContainer'
import { LandingPage } from './pages/LandingPage'

const ChatPage = lazy(() =>
  import('./pages/ChatPage').then((m) => ({ default: m.ChatPage }))
)
import { useChatStore } from './store/chatStore'

/** Very small hash-based router — no router dependency needed. */
function useRoute() {
  const getRoute = () => {
    const hash = window.location.hash
    if (hash.startsWith('#/chat')) return 'chat'
    return 'landing'
  }
  const [route, setRoute] = useState(getRoute)

  useEffect(() => {
    const onHash = () => setRoute(getRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return route
}

function Routed() {
  const route = useRoute()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={route}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
      >
        {route === 'chat' ? (
          <Suspense
            fallback={
              <div className="flex h-[100dvh] items-center justify-center bg-deep">
                <div className="animate-orb-pulse h-14 w-14 rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400" />
              </div>
            }
          >
            <ChatPage />
          </Suspense>
        ) : (
          <LandingPage />
        )}
      </motion.div>
    </AnimatePresence>
  )
}

export function App() {
  return (
    <ThemeProvider>
      <Routed />
      <ToastContainer />
    </ThemeProvider>
  )
}
