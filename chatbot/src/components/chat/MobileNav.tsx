import { Home, MessageSquarePlus, Sparkles } from 'lucide-react'
import { useChatStore } from '../../store/chatStore'
import { usePathname } from '../../hooks/usePathname'

/**
 * Mobile-only bottom navigation bar.
 * Appears on small screens with touch-friendly targets.
 */
export function MobileNav() {
  const newChat = useChatStore((s) => s.newChat)
  const toggleSidebar = useChatStore((s) => s.toggleSidebar)
  const sidebarOpen = useChatStore((s) => s.sidebarOpen)
  const pathname = usePathname()
  const onChat = pathname === '/chat'

  return (
    <nav className="glass-strong fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-white/10 lg:hidden">
      <NavButton
        label="Home"
        active={!onChat}
        onClick={() => (window.location.hash = '#/')}
      >
        <Home size={20} />
      </NavButton>

      <NavButton label="New chat" active={false} onClick={newChat}>
        <MessageSquarePlus size={20} />
      </NavButton>

      <NavButton
        label={onChat && !sidebarOpen ? 'Sidebar' : 'Features'}
        active={false}
        onClick={() => {
          if (onChat) toggleSidebar()
          else {
            const el = document.getElementById('features')
            el?.scrollIntoView({ behavior: 'smooth' })
          }
        }}
      >
        <Sparkles size={20} />
      </NavButton>
    </nav>
  )
}

function NavButton({
  children,
  label,
  active,
  onClick,
}: {
  children: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`flex min-w-16 flex-col items-center gap-0.5 rounded-2xl px-5 py-1.5 transition-all active:scale-90 ${
        active ? 'text-white' : 'text-white/40 hover:text-white/70'
      }`}
    >
      {children}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  )
}
