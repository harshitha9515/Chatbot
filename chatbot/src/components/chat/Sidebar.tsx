import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BrainCircuit,
  Globe,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react'
import { useChatStore } from '../../store/chatStore'
import { LANGUAGES } from '../../data/languages'
import type { ThemeMode } from '../../types'
import { useIsDesktop, useIsMobile } from '../../hooks/useMediaQuery'

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: typeof Moon }[] = [
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'neon', label: 'Neon', icon: Zap },
]

/** Format a timestamp as a relative-ish label. */
function formatTime(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(ts).toLocaleDateString()
}

export function Sidebar() {
  const conversations = useChatStore((s) => s.conversations)
  const activeId = useChatStore((s) => s.activeConversationId)
  const newChat = useChatStore((s) => s.newChat)
  const selectChat = useChatStore((s) => s.selectChat)
  const deleteChat = useChatStore((s) => s.deleteChat)
  const sidebarOpen = useChatStore((s) => s.sidebarOpen)
  const toggleSidebar = useChatStore((s) => s.toggleSidebar)
  const theme = useChatStore((s) => s.theme)
  const setTheme = useChatStore((s) => s.setTheme)
  const languagePreference = useChatStore((s) => s.languagePreference)
  const setLanguagePreference = useChatStore((s) => s.setLanguagePreference)
  const searchQuery = useChatStore((s) => s.searchQuery)
  const setSearchQuery = useChatStore((s) => s.setSearchQuery)
  const pinned = useChatStore((s) => s.pinned)
  const togglePin = useChatStore((s) => s.togglePin)
  const renameChat = useChatStore((s) => s.renameChat)

  const isDesktop = useIsDesktop()
  const isMobile = useIsMobile()
  const [langOpen, setLangOpen] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState('')

  const startRename = (id: string, title: string) => {
    setRenamingId(id)
    setRenameDraft(title)
  }

  const saveRename = (id: string) => {
    if (renamingId === id) {
      renameChat(id, renameDraft)
      setRenamingId(null)
      setRenameDraft('')
    }
  }

  // Keep sidebar open on desktop by default.
  const effectiveOpen = isDesktop ? true : sidebarOpen

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return conversations
    return conversations.filter(
      (c) => c.title.toLowerCase().includes(q) || c.messages.some((m) => m.content.toLowerCase().includes(q))
    )
  }, [conversations, searchQuery])

  // Pinned conversations float to the top.
  const history = useMemo(() => {
    const withMessages = filtered.filter((c) => c.messages.length > 0)
    return [...withMessages].sort(
      (a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id))
    )
  }, [filtered, pinned])

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={toggleSidebar}
        aria-label={effectiveOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        className={`fixed z-40 flex h-9 w-9 items-center justify-center rounded-xl glass text-white/60 transition-all hover:text-white ${
          effectiveOpen ? 'left-[268px] top-3 hidden lg:flex' : 'left-3 top-3'
        }`}
      >
        {effectiveOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
      </button>

      <AnimatePresence>
        {(effectiveOpen || isMobile) && effectiveOpen && (
          <motion.aside
            initial={isMobile ? { x: -320 } : false}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className={`glass-strong fixed left-0 top-0 z-30 flex h-full w-[272px] flex-col border-r border-white/10 ${
              isMobile ? 'rounded-r-3xl shadow-2xl' : ''
            }`}
          >
            {/* Brand + new chat */}
            <div className="flex items-center gap-2 p-4 pb-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-violet-500/40">
                <BrainCircuit size={17} className="text-white" />
              </span>
              <span className="truncate text-base font-bold text-white">
                PolyMind <span className="text-gradient">AI</span>
              </span>
            </div>

            <div className="px-4">
              <button
                onClick={newChat}
                className="btn-primary group relative w-full overflow-hidden text-sm !py-2.5"
              >
                <Plus size={16} className="transition-transform group-hover:rotate-90" />
                New Chat
                <Sparkles size={14} className="ml-auto text-white/60" />
              </button>
            </div>

            {/* Search */}
            <div className="relative px-4 pt-3">
              <Search size={14} className="pointer-events-none absolute left-7 top-1/2 -translate-y-1/2 text-white/35" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations…"
                className="input-glass w-full !py-2 pl-8 text-xs"
              />
            </div>

            {/* Conversation list */}
            <div className="mt-3 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/30">
                Recent chats
              </p>
              {history.length === 0 && (
                <p className="px-2 py-4 text-center text-xs text-white/30">
                  {searchQuery ? 'No matches found' : 'No conversations yet — start one!'}
                </p>
              )}
              {history.map((conv) => {
                const active = conv.id === activeId
                const lastMsg = conv.messages[conv.messages.length - 1]
                const renaming = renamingId === conv.id
                return (
                  <motion.div
                    key={conv.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => !renaming && selectChat(conv.id)}
                    className={`group flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-left transition-all ${
                      active
                        ? 'bg-gradient-to-r from-violet-500/20 to-cyan-400/10 shadow-inner'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <MessageSquare
                      size={15}
                      className={`shrink-0 ${active ? 'text-violet-300' : 'text-white/35'}`}
                    />
                    {pinned.includes(conv.id) && (
                      <span className="shrink-0 text-amber-300/80" title="Pinned">
                        <Pin size={11} fill="currentColor" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      {renaming ? (
                        <input
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            e.stopPropagation()
                            if (e.key === 'Enter') saveRename(conv.id)
                            if (e.key === 'Escape') {
                              setRenamingId(null)
                              setRenameDraft('')
                            }
                          }}
                          onBlur={() => saveRename(conv.id)}
                          className="w-full rounded-md border border-violet-400/50 bg-white/10 px-1.5 py-0.5 text-xs text-white outline-none"
                        />
                      ) : (
                        <span
                          className={`block truncate text-xs font-medium ${
                            active ? 'text-white' : 'text-white/65'
                          }`}
                        >
                          {conv.title}
                        </span>
                      )}
                      <span className="block truncate text-[10px] text-white/30">
                        {lastMsg ? lastMsg.content.slice(0, 40) : 'Empty'} · {formatTime(conv.updatedAt)}
                      </span>
                    </span>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation()
                        startRename(conv.id, conv.title)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.stopPropagation()
                          startRename(conv.id, conv.title)
                        }
                      }}
                      className={`hidden rounded-lg p-1.5 text-white/30 transition-all hover:bg-white/10 hover:text-white group-hover:block ${
                        renaming ? 'pointer-events-none opacity-0' : ''
                      }`}
                      aria-label="Rename conversation"
                    >
                      <Pencil size={13} />
                    </span>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation()
                        togglePin(conv.id)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.stopPropagation()
                          togglePin(conv.id)
                        }
                      }}
                      className={`hidden rounded-lg p-1.5 transition-all group-hover:block ${
                        pinned.includes(conv.id)
                          ? 'text-amber-300/80 hover:bg-amber-500/20'
                          : 'text-white/30 hover:bg-white/10 hover:text-white'
                      }`}
                      aria-label={pinned.includes(conv.id) ? 'Unpin conversation' : 'Pin conversation'}
                    >
                      <Pin size={13} />
                    </span>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteChat(conv.id)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.stopPropagation()
                          deleteChat(conv.id)
                        }
                      }}
                      className="hidden rounded-lg p-1.5 text-white/30 transition-all hover:bg-rose-500/20 hover:text-rose-400 group-hover:block"
                      aria-label="Delete conversation"
                    >
                      <Trash2 size={13} />
                    </span>
                  </motion.div>
                )
              })}
            </div>

            {/* Footer controls */}
            <div className="border-t border-white/10 p-3">
              {/* Language preference */}
              <div className="relative">
                <button
                  onClick={() => setLangOpen((v) => !v)}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-white/60 transition-all hover:bg-white/5 hover:text-white"
                >
                  <Globe size={14} className="text-cyan-300" />
                  Language
                  <span className="ml-auto font-medium text-white/80">
                    {languagePreference === 'auto'
                      ? 'Auto'
                      : LANGUAGES.find((l) => l.code === languagePreference)?.native ?? languagePreference}
                  </span>
                </button>
                <AnimatePresence>
                  {langOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      className="absolute bottom-full left-0 z-20 mb-2 max-h-56 w-full overflow-y-auto rounded-2xl glass-strong p-2 shadow-2xl"
                    >
                      <button
                        onClick={() => {
                          setLanguagePreference('auto')
                          setLangOpen(false)
                        }}
                        className={`w-full rounded-lg px-3 py-1.5 text-left text-xs transition-colors ${
                          languagePreference === 'auto'
                            ? 'bg-violet-500/20 text-violet-200'
                            : 'text-white/60 hover:bg-white/5'
                        }`}
                      >
                        🌐 Auto-detect
                      </button>
                      {LANGUAGES.slice(0, 16).map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => {
                            setLanguagePreference(lang.code)
                            setLangOpen(false)
                          }}
                          className={`flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs transition-colors ${
                            languagePreference === lang.code
                              ? 'bg-violet-500/20 text-violet-200'
                              : 'text-white/60 hover:bg-white/5'
                          }`}
                        >
                          <span>{lang.flag}</span>
                          <span>{lang.native}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Theme toggle */}
              <div className="mt-1 flex items-center gap-1 rounded-xl bg-white/5 p-1">
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon
                  const isActive = theme === opt.value
                  return (
                    <button
                      key={opt.value}
                      onClick={() => setTheme(opt.value)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-violet-500/30 to-cyan-400/20 text-white shadow'
                          : 'text-white/40 hover:text-white/70'
                      }`}
                    >
                      <Icon size={13} />
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile backdrop */}
      <AnimatePresence>
        {isMobile && effectiveOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => toggleSidebar()}
            className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>
    </>
  )
}
