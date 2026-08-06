import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BrainCircuit,
  ChevronDown,
  Copy,
  FileJson,
  Keyboard,
  MessageSquarePlus,
  Moon,
  X,
  Zap,
} from 'lucide-react'
import { useChatStore } from '../../store/chatStore'
import { useToastStore } from '../../store/toastStore'
import type { ChatMessage } from '../../types'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { FollowUpSuggestions } from './FollowUpSuggestions'
import { ThinkingDots } from '../animations/ThinkingDots'
import { useIsMobile } from '../../hooks/useMediaQuery'
import {
  conversationToMarkdown,
  conversationToText,
  downloadJSON,
  downloadMarkdown,
  slugifyTitle,
} from '../../utils/exportChat'

const SUGGESTIONS = [
  { label: 'నువ్వు ఎవరు?', sub: 'Telugu', emoji: '👋' },
  { label: 'Hi ra, python lo chatbot ela create cheyali?', sub: 'Telugu + English', emoji: '🐍' },
  { label: 'How do I build a React app?', sub: 'English', emoji: '⚛️' },
  { label: 'आप कैसे हैं?', sub: 'Hindi', emoji: '🙏' },
  { label: 'வணக்கம், எப்படி இருக்கிறீர்கள்?', sub: 'Tamil', emoji: '🌺' },
  { label: 'Plan a weekend trip to Goa', sub: 'Travel', emoji: '✈️' },
]

export function ChatInterface() {
  const conversations = useChatStore((s) => s.conversations)
  const activeId = useChatStore((s) => s.activeConversationId)
  const isThinking = useChatStore((s) => s.isThinking)
  const theme = useChatStore((s) => s.theme)
  const sendMessage = useChatStore((s) => s.sendMessage)
  const newChat = useChatStore((s) => s.newChat)
  const regenerate = useChatStore((s) => s.regenerate)
  const clearConversation = useChatStore((s) => s.clearConversation)
  const editAndResend = useChatStore((s) => s.editAndResend)
  const deleteMessage = useChatStore((s) => s.deleteMessage)
  const stopGenerating = useChatStore((s) => s.stopGenerating)
  const setTheme = useChatStore((s) => s.setTheme)
  const setMessageFeedback = useChatStore((s) => s.setMessageFeedback)
  const importConversation = useChatStore((s) => s.importConversation)
  const selectChat = useChatStore((s) => s.selectChat)
  const toast = useToastStore((s) => s.show)

  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const [atBottom, setAtBottom] = useState(true)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)

  const isMobile = useIsMobile()
  const scrollRef = useRef<HTMLDivElement>(null)
  const importFileRef = useRef<HTMLInputElement>(null)

  const conversation = conversations.find((c) => c.id === activeId)

  const messages = useMemo(() => conversation?.messages ?? [], [conversation])

  // Streaming assistant message (placeholder still growing).
  const lastMessage = messages[messages.length - 1]
  const streamingContent = isThinking && lastMessage?.role === 'assistant' ? lastMessage.content : ''

  // Smart auto-scroll: follow the latest message, but only when the user is
  // already near the bottom so we never yank them away while reading above.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (atBottom) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, isThinking, streamingContent.length, atBottom])

  // When a new generation starts (user sent a message), snap back to the bottom.
  const prevThinking = useRef(isThinking)
  useEffect(() => {
    if (isThinking && !prevThinking.current) setAtBottom(true)
    prevThinking.current = isThinking
  }, [isThinking])

  // Track whether the user has scrolled up so we can offer a jump-to-bottom button.
  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    setShowScrollBtn(distanceFromBottom > 200)
    setAtBottom(distanceFromBottom < 80)
  }

  // Keyboard shortcut: Esc closes dialogs, or stops generation.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (shortcutsOpen) setShortcutsOpen(false)
      else if (isThinking) stopGenerating()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isThinking, stopGenerating, shortcutsOpen])

  const handleSuggestion = (text: string) => {
    void sendMessage(text)
  }

  const handleRegenerate = () => {
    void regenerate()
  }

  const handleEdit = (message: ChatMessage, newContent: string) => {
    if (!activeId) return
    void editAndResend(activeId, message.id, newContent)
  }

  const handleDelete = (message: ChatMessage) => {
    if (!activeId) return
    deleteMessage(activeId, message.id)
    toast('Message deleted.', 'success')
  }

  const handleFeedback = (message: ChatMessage, vote: 'up' | 'down' | null) => {
    if (!activeId) return
    setMessageFeedback(activeId, message.id, vote)
    if (vote) {
      toast(
        vote === 'up' ? 'Thanks for the feedback!' : 'Feedback noted — I\'ll improve.',
        vote === 'up' ? 'success' : 'info'
      )
    }
  }

  const handleImport = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as {
        id?: string
        title?: string
        messages?: unknown[]
        language?: string
      }
      if (!Array.isArray(parsed.messages)) {
        toast('That file is not a valid PolyMind export.', 'error')
        return
      }
      const imported = importConversation({
        id: parsed.id ?? `import-${Date.now().toString(36)}`,
        title: parsed.title || 'Imported chat',
        messages: parsed.messages as ChatMessage[],
        language: parsed.language || 'en',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      })
      selectChat(imported.id)
      toast('Conversation imported.', 'success')
    } catch {
      toast('Could not read that file.', 'error')
    }
  }

  const handleExport = () => {
    if (!conversation || conversation.messages.length === 0) {
      toast('Nothing to export yet.', 'info')
      return
    }
    downloadMarkdown(conversationToMarkdown(conversation), `${slugifyTitle(conversation.title)}.md`)
    toast('Chat exported as Markdown.', 'success')
  }

  const handleCopyChat = () => {
    if (!conversation || conversation.messages.length === 0) {
      toast('Nothing to copy yet.', 'info')
      return
    }
    void navigator.clipboard.writeText(conversationToText(conversation)).then(
      () => toast('Conversation copied to clipboard.', 'success'),
      () => toast('Could not copy to clipboard.', 'error')
    )
  }

  const handleDownloadJson = () => {
    if (!conversation || conversation.messages.length === 0) {
      toast('Nothing to export yet.', 'info')
      return
    }
    downloadJSON(conversation, `${slugifyTitle(conversation.title)}.json`)
    toast('Chat exported as JSON.', 'success')
  }

  const handleClear = () => {
    if (!activeId) return
    clearConversation(activeId)
    toast('Conversation cleared.', 'success')
  }

  const isEmpty = messages.length === 0

  return (
    <div
      className={`flex h-[100dvh] flex-col ${
        isMobile ? '' : 'lg:pl-[272px]'
      } transition-[padding] duration-300`}
    >
      {/* Header */}
      <header className="glass-strong z-10 flex h-16 items-center justify-between border-b border-white/10 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-violet-500/40">
            <BrainCircuit size={15} className="text-white" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{conversation?.title ?? 'PolyMind AI'}</p>
            <p className="flex items-center gap-1.5 text-[11px] text-white/40">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Online · Multilingual mode
            </p>
          </div>
        </div>
        {isMobile ? (
          <div className="flex items-center gap-1.5">
            <HeaderIconButton
              label={theme === 'neon' ? 'Switch to dark theme' : 'Switch to neon theme'}
              onClick={() => setTheme(theme === 'neon' ? 'dark' : 'neon')}
            >
              {theme === 'neon' ? <Moon size={16} /> : <Zap size={16} />}
            </HeaderIconButton>
            <HeaderIconButton label="Keyboard shortcuts" onClick={() => setShortcutsOpen(true)}>
              <Keyboard size={16} />
            </HeaderIconButton>
            <HeaderIconButton label="New chat" onClick={newChat}>
              <MessageSquarePlus size={17} />
            </HeaderIconButton>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <HeaderIconButton
              label={theme === 'neon' ? 'Switch to dark theme' : 'Switch to neon theme'}
              onClick={() => setTheme(theme === 'neon' ? 'dark' : 'neon')}
            >
              {theme === 'neon' ? <Moon size={16} /> : <Zap size={16} />}
            </HeaderIconButton>
            <HeaderIconButton label="Keyboard shortcuts" onClick={() => setShortcutsOpen(true)}>
              <Keyboard size={16} />
            </HeaderIconButton>
            <HeaderMenu
              onExport={handleExport}
              onCopyChat={handleCopyChat}
              onDownloadJson={handleDownloadJson}
              onImport={() => importFileRef.current?.click()}
              onClear={handleClear}
              onNew={newChat}
              canClear={!isEmpty}
            />
          </div>
        )}
      </header>

      {/* Messages area */}
      <div ref={scrollRef} onScroll={onScroll} className="flex-1 overflow-y-auto">
        {isEmpty ? (
          /* Empty / welcome state */
          <div className="flex h-full flex-col items-center justify-center px-6 pb-24 pt-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 120, damping: 16 }}
              className="animate-orb-pulse mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400"
            >
              <BrainCircuit size={36} className="text-white" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-center text-2xl font-bold text-white sm:text-3xl"
            >
              How can I help you today?
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="mt-2 max-w-md text-center text-sm text-white/50"
            >
              Ask me anything in any language — I'll reply in your language, even mixed ones.
            </motion.p>

            {/* Suggestion chips */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, staggerChildren: 0.06 }}
              className="mt-8 grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {SUGGESTIONS.map((s) => (
                <motion.button
                  key={s.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleSuggestion(s.label)}
                  className="glass-card flex items-center gap-3 rounded-2xl px-4 py-3 text-left"
                >
                  <span className="text-xl">{s.emoji}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium text-white/85">{s.label}</span>
                    <span className="block text-[10px] text-cyan-300/70">{s.sub}</span>
                  </span>
                </motion.button>
              ))}
            </motion.div>
          </div>
        ) : (
          /* Message list */
          <div className="mx-auto max-w-3xl space-y-5 px-4 pb-6 pt-6 sm:px-6">
            <AnimatePresence initial={false}>
              {messages.map((msg, idx) => {
                const prev = messages[idx - 1]
                const showDate = idx === 0 || !isSameDay(prev.timestamp, msg.timestamp)
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.02 }}
                    className="space-y-3"
                  >
                    {showDate && <DateSeparator label={formatDay(msg.timestamp)} />}
                    <MessageBubble
                      message={msg}
                      onRegenerate={handleRegenerate}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onFeedback={handleFeedback}
                    />
                    {/* Follow-up suggestion chips under the latest finished AI message */}
                    {msg.role === 'assistant' &&
                      idx === messages.length - 1 &&
                      msg.content.trim() !== '' &&
                      !msg.isError &&
                      !isThinking && (
                        <FollowUpSuggestions
                          content={msg.content}
                          language={msg.language}
                          onPick={handleSuggestion}
                        />
                      )}
                  </motion.div>
                )
              })}
            </AnimatePresence>

            {/* Thinking indicator — only while waiting before the first streamed token */}
            <AnimatePresence>
              {isThinking && streamingContent.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="flex justify-start"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="relative mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400">
                      <BrainCircuit size={15} className="text-white" />
                    </div>
                    <ThinkingDots />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Scroll-to-bottom button */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })}
            aria-label="Scroll to bottom"
            className="glass-strong fixed bottom-24 right-6 z-20 flex h-10 w-10 items-center justify-center rounded-full text-white/70 shadow-xl shadow-black/30 transition-colors hover:text-white lg:bottom-8"
          >
            <ChevronDown size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Input */}
      <ChatInput />

      {/* Mobile bottom spacing for nav bar */}
      {isMobile && <div className="h-16" />}

      {/* Keyboard shortcuts modal */}
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {/* Hidden file picker for Import chat */}
      <input
        ref={importFileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void handleImport(file)
        }}
      />
    </div>
  )
}

/** Overflow menu with Export, Copy, Download JSON, Import, Clear, New chat. */
function HeaderMenu({
  onExport,
  onCopyChat,
  onDownloadJson,
  onImport,
  onClear,
  onNew,
  canClear,
}: {
  onExport: () => void
  onCopyChat: () => void
  onDownloadJson: () => void
  onImport: () => void
  onClear: () => void
  onNew: () => void
  canClear: boolean
}) {
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const clearFlow = () => {
    if (!confirming) {
      setConfirming(true)
      setTimeout(() => setConfirming(false), 3000)
      return
    }
    setConfirming(false)
    setOpen(false)
    onClear()
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Chat options"
        className="flex h-9 w-9 items-center justify-center rounded-xl text-white/50 transition-colors hover:bg-white/10 hover:text-white"
      >
        <MoreHorizontalIcon />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="absolute right-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-2xl glass-strong p-1.5 shadow-2xl shadow-black/40"
            >
              <MenuItem
                icon={<DownloadIcon size={14} />}
                onClick={() => {
                  setOpen(false)
                  onExport()
                }}
              >
                Export as Markdown
              </MenuItem>
              <MenuItem
                icon={<Copy size={14} />}
                onClick={() => {
                  setOpen(false)
                  onCopyChat()
                }}
              >
                Copy chat
              </MenuItem>
              <MenuItem
                icon={<FileJson size={14} />}
                onClick={() => {
                  setOpen(false)
                  onDownloadJson()
                }}
              >
                Download JSON
              </MenuItem>
              <MenuItem
                icon={<UploadIcon size={14} />}
                onClick={() => {
                  setOpen(false)
                  onImport()
                }}
              >
                Import chat
              </MenuItem>
              <MenuItem
                icon={<MessageSquarePlus size={14} />}
                onClick={() => {
                  setOpen(false)
                  onNew()
                }}
              >
                New chat
              </MenuItem>
              <MenuItem
                icon={<TrashIcon size={14} />}
                onClick={clearFlow}
                disabled={!canClear}
                danger
              >
                {confirming ? 'Click again to confirm' : 'Clear conversation'}
              </MenuItem>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function MenuItem({
  children,
  icon,
  onClick,
  disabled = false,
  danger = false,
}: {
  children: React.ReactNode
  icon: React.ReactNode
  onClick: () => void
  disabled?: boolean
  danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        danger ? 'text-rose-300 hover:bg-rose-500/10' : 'text-white/80 hover:bg-white/5'
      }`}
    >
      {icon}
      {children}
    </button>
  )
}

/* Inline lucide icons to keep the import list short. */
function MoreHorizontalIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="19" r="1" />
    </svg>
  )
}

function DownloadIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}

function UploadIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  )
}

function TrashIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  )
}

/** Small round header button. */
function HeaderIconButton({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-xl text-white/60 transition-all hover:bg-white/10 hover:text-white active:scale-90"
    >
      {children}
    </button>
  )
}

const SHORTCUT_ROWS: { keys: string[]; action: string }[] = [
  { keys: ['Ctrl', 'K'], action: 'Focus the message box' },
  { keys: ['/'], action: 'Focus the message box' },
  { keys: ['Ctrl', 'Enter'], action: 'Send message' },
  { keys: ['Shift', 'Enter'], action: 'New line' },
  { keys: ['Esc'], action: 'Stop generating · close dialogs' },
]

/** Keyboard shortcuts help modal. */
function ShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="glass-strong fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-3xl p-5 shadow-2xl shadow-black/50"
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard shortcuts"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Keyboard size={15} className="text-cyan-300" />
                Keyboard shortcuts
              </h2>
              <button
                onClick={onClose}
                aria-label="Close keyboard shortcuts"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>
            <div className="space-y-2.5">
              {SHORTCUT_ROWS.map((row) => (
                <div key={row.keys.join('+')} className="flex items-center justify-between gap-4">
                  <span className="text-xs text-white/60">{row.action}</span>
                  <span className="flex items-center gap-1">
                    {row.keys.map((k) => (
                      <kbd
                        key={k}
                        className="min-w-[1.6rem] rounded-md border border-white/10 bg-white/5 px-1.5 py-1 text-center text-[10px] font-semibold text-white/80 shadow-inner"
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function isSameDay(a: number, b: number): boolean {
  return new Date(a).toDateString() === new Date(b).toDateString()
}

/** Human-friendly day label: Today, Yesterday, or a formatted date. */
function formatDay(ts: number): string {
  const d = new Date(ts)
  const now = new Date()
  if (isSameDay(d.getTime(), now.getTime())) return 'Today'
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (isSameDay(d.getTime(), yesterday.getTime())) return 'Yesterday'
  return d.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' })
}

/** Thin divider showing which day a message belongs to. */
function DateSeparator({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-1.5">
      <span className="h-px flex-1 bg-white/10" />
      <span className="text-[10px] font-semibold uppercase tracking-wider text-white/30">{label}</span>
      <span className="h-px flex-1 bg-white/10" />
    </div>
  )
}
