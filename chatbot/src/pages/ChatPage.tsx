import { lazy, Suspense } from 'react'
import { Sidebar } from '../components/chat/Sidebar'
import { ChatInterface } from '../components/chat/ChatInterface'
import { MobileNav } from '../components/chat/MobileNav'
import { GlowCursor } from '../components/animations/GlowCursor'
import { useIsMobile } from '../hooks/useMediaQuery'

const Scene3D = lazy(() =>
  import('../components/three/Scene3D').then((m) => ({ default: m.Scene3D }))
)

/**
 * Full chat application page.
 * The 3D backdrop stays subtle behind the chat glass surfaces.
 */
export function ChatPage() {
  const isMobile = useIsMobile()

  return (
    <div className="relative h-[100dvh] overflow-hidden bg-mesh">
      <div className="pointer-events-none fixed inset-0 z-0">
        <Suspense fallback={null}>
          <Scene3D />
        </Suspense>
      </div>
      <GlowCursor />

      <div className="relative z-10 flex h-full">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <ChatInterface />
        </div>
      </div>

      {isMobile && <MobileNav />}
    </div>
  )
}
