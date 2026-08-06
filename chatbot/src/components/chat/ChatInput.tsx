import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  AudioLines,
  Zap,
  Mic,
  MicOff,
  Paperclip,
  Smile,
  Square,
  X,
} from 'lucide-react'
import { useChatStore } from '../../store/chatStore'
import { useToastStore } from '../../store/toastStore'
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition'
import { detectLanguage } from '../../utils/detectLanguage'
import { fileToImage, imageToDataUrl, type PendingImage } from '../../utils/image'

const MAX_CHARS = 4000

const EMOJI_ROW = [
  '😀', '😂', '🥰', '😎', '🤔', '😅', '🙌', '👏',
  '🔥', '✨', '🚀', '💡', '❤️', '👍', '🎉', '🤖',
  '🌍', '💬', '📚', '🧠', '⚡', '💜', '🌊', '⭐',
  '🇮🇳', '🇬🇧', '🇺🇸', '🇯🇵', '🇪🇸', '🇫🇷', '🇩🇪', '🇨🇳',
]

/** Quick-prompt slash commands. `§` marks where the caret should land. */
const COMMANDS = [
  { icon: '🤔', label: 'Explain something', prompt: 'Explain this in simple terms: §' },
  { icon: '💻', label: 'Write code', prompt: 'Write a short code snippet to §' },
  { icon: '🐛', label: 'Fix an error', prompt: 'Help me fix this error:\n§' },
  { icon: '📋', label: 'Summarize', prompt: 'Summarize the following in bullet points:\n§' },
  { icon: '🌐', label: 'Translate', prompt: 'Translate the following into Telugu:\n§' },
  { icon: '📖', label: 'Write a story', prompt: 'Write a short story about §' },
  { icon: '✉️', label: 'Draft an email', prompt: 'Draft a polite email about §' },
  { icon: '✈️', label: 'Plan a trip', prompt: 'Plan a weekend trip to §' },
  { icon: '🧠', label: 'Brainstorm ideas', prompt: 'Brainstorm creative ideas for §' },
  { icon: '🛠️', label: 'Review code', prompt: 'Review this code for bugs and improvements:\n§' },
  { icon: '👶', label: 'Explain like I\u2019m 5', prompt: 'Explain this like I\u2019m five: §' },
  { icon: '🎯', label: 'Learning plan', prompt: 'Create a step-by-step learning plan for §' },
]

const PLACEHOLDERS = [
  'Message PolyMind in any language…',
  'Try: Plan a weekend trip to Goa ✈️',
  'Ask: Explain quantum computing 🤔',
  'Stick an image and ask about it 🖼️',
  'Type / for quick prompts ⚡',
]

/** Animated voice waveform while listening. */
function VoiceWaveform({ listening }: { listening: boolean }) {
  return (
    <span className="flex h-5 items-end gap-[2px]">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-gradient-to-t from-violet-500 to-cyan-400"
          animate={
            listening
              ? { height: ['20%', '95%', '45%', '80%', '30%', '20%'] }
              : { height: '30%' }
          }
          transition={{
            duration: 0.9,
            repeat: listening ? Infinity : 0,
            delay: i * 0.09,
            ease: 'easeInOut',
          }}
        />
      ))}
    </span>
  )
}

export function ChatInput() {
  const sendMessage = useChatStore((s) => s.sendMessage)
  const isThinking = useChatStore((s) => s.isThinking)
  const stopGenerating = useChatStore((s) => s.stopGenerating)
  const toast = useToastStore((s) => s.show)

  const [value, setValue] = useState('')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [image, setImage] = useState<PendingImage | null>(null)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [cmdSource, setCmdSource] = useState<'slash' | 'button' | null>(null)
  const [placeholderIdx, setPlaceholderIdx] = useState(0)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const emojiRef = useRef<HTMLDivElement>(null)
  const cmdRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const { listening, supported, start, stop } = useSpeechRecognition((transcript) => {
    setValue(transcript)
  })

  // Auto-resize textarea.
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`
  }, [value])

  // Global keyboard shortcuts: Ctrl/Cmd+K or "/" focus the box, Ctrl/Cmd+Enter sends.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      const target = e.target as HTMLElement
      const isTyping =
        !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)

      if (e.key === 'Escape' && cmdOpen) {
        e.stopImmediatePropagation()
        setCmdOpen(false)
        setCmdSource(null)
        return
      }
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        textareaRef.current?.focus()
        return
      }
      if (e.key === '/' && !isTyping) {
        e.preventDefault()
        textareaRef.current?.focus()
        setCmdSource('slash')
        setCmdOpen(true)
        return
      }
      if (mod && e.key === 'Enter') {
        e.preventDefault()
        void handleSubmit()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, isThinking, sendMessage, image, cmdOpen])

  // Rotating placeholder tips.
  useEffect(() => {
    const id = setInterval(() => setPlaceholderIdx((i) => (i + 1) % PLACEHOLDERS.length), 4000)
    return () => clearInterval(id)
  }, [])

  // Close emoji picker / command menu on outside click.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) setEmojiOpen(false)
      if (cmdRef.current && !cmdRef.current.contains(e.target as Node)) {
        setCmdOpen(false)
        setCmdSource(null)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleSubmit = async () => {
    if ((!value.trim() && !image) || isThinking) return
    await sendMessage(value, image ?? undefined)
    setValue('')
    setImage(null)
    setCmdOpen(false)
    setCmdSource(null)
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void handleSubmit()
    }
    if (e.key === 'Escape' && cmdOpen) {
      e.stopPropagation()
      setCmdOpen(false)
      setCmdSource(null)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value
    setValue(next)
    if (cmdSource === 'button') return
    if (next.startsWith('/')) {
      setCmdSource('slash')
      setCmdOpen(true)
    } else if (cmdSource === 'slash') {
      setCmdOpen(false)
      setCmdSource(null)
    }
  }

  const toggleMic = () => {
    if (listening) stop()
    else start()
  }

  const insertEmoji = (emoji: string) => {
    setValue((v) => v + emoji)
    textareaRef.current?.focus()
  }

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setImage(await fileToImage(file))
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not read image', 'error')
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items
    if (!items) return
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile()
        if (file) {
          e.preventDefault()
          void fileToImage(file)
            .then(setImage)
            .catch((err) => toast(err instanceof Error ? err.message : 'Could not read image', 'error'))
        }
        return
      }
    }
  }

  const applyCommand = (prompt: string) => {
    const marker = '§'
    const caretAt = prompt.indexOf(marker)
    const clean = prompt.replace(marker, '')
    setValue(clean)
    setCmdOpen(false)
    setCmdSource(null)
    requestAnimationFrame(() => {
      const el = textareaRef.current
      if (!el) return
      el.focus()
      const pos = caretAt === -1 ? clean.length : caretAt
      el.setSelectionRange(pos, pos)
    })
  }

  const slashQuery = value.startsWith('/') ? value.slice(1).trim().toLowerCase() : ''
  const visibleCommands = COMMANDS.filter((c) => {
    if (!slashQuery) return true
    return c.label.toLowerCase().includes(slashQuery) || c.prompt.toLowerCase().includes(slashQuery)
  }).slice(0, 8)

  const detected = value.trim() ? detectLanguage(value.trim()).languageName : null
  const previewUrl = image ? imageToDataUrl(image) : null

  return (
    <div className="relative z-10 px-3 pb-3 pt-2 sm:px-6 sm:pb-6">
      <div className="mx-auto max-w-3xl">
        {/* Language hint */}
        <AnimatePresence>
          {detected && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="mb-1.5 flex justify-center"
            >
              <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-0.5 text-[11px] font-medium text-violet-300">
                Detecting: {detected}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Glass container */}
        <div className="glass-strong rounded-3xl p-2 shadow-2xl shadow-black/30 transition-shadow focus-within:shadow-violet-500/10">
          {/* Slash command menu */}
          <AnimatePresence>
            {cmdOpen && (
              <motion.div
                ref={cmdRef}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                className="absolute bottom-[calc(100%+6px)] left-2 z-30 w-[calc(100%-1rem)] max-w-sm overflow-hidden rounded-2xl glass-strong shadow-2xl shadow-black/50"
              >
                <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
                  <Zap size={13} className="text-amber-300" />
                  <span className="text-[11px] font-medium text-white/60">
                    {slashQuery ? `Matching “/${slashQuery}”…` : 'Quick prompts — pick one to start'}
                  </span>
                </div>
                <div className="max-h-64 overflow-y-auto p-1.5">
                  {visibleCommands.length === 0 && (
                    <p className="px-3 py-3 text-center text-xs text-white/40">No matching prompts</p>
                  )}
                  {visibleCommands.map((cmd) => (
                    <button
                      key={cmd.label}
                      onClick={() => applyCommand(cmd.prompt)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <span className="text-base">{cmd.icon}</span>
                      <span className="flex-1">{cmd.label}</span>
                      <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-white/35">
                        /{cmd.label.split(' ')[0].toLowerCase()}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Attachment / image preview chip */}
          <AnimatePresence>
            {previewUrl && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2">
                  <img
                    src={previewUrl}
                    alt="Attachment preview"
                    className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-white/10"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs text-white/70">{image?.name || 'Attached image'}</span>
                    <span className="block text-[10px] text-cyan-300/70">Vision enabled — I can see this image</span>
                  </span>
                  <button
                    onClick={() => setImage(null)}
                    className="ml-auto shrink-0 rounded p-1 text-white/40 hover:bg-white/10 hover:text-white"
                    aria-label="Remove attachment"
                  >
                    <X size={14} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-end gap-1.5">
            {/* Quick prompts */}
            <IconButton
              label="Quick prompts"
              onClick={() => {
                setCmdSource('button')
                setCmdOpen((v) => !v)
              }}
              active={cmdOpen}
            >
              <Zap size={18} />
            </IconButton>

            {/* Attachment */}
            <IconButton
              label="Attach image"
              onClick={() => fileRef.current?.click()}
            >
              <Paperclip size={18} />
            </IconButton>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

            {/* Voice */}
            {supported ? (
              <IconButton
                label={listening ? 'Stop voice input' : 'Voice input'}
                onClick={toggleMic}
                active={listening}
                pulse={listening}
              >
                {listening ? <Square size={15} /> : <Mic size={18} />}
              </IconButton>
            ) : (
              <IconButton label="Voice unavailable" disabled>
                <MicOff size={18} />
              </IconButton>
            )}

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={value}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              rows={1}
              maxLength={MAX_CHARS}
              placeholder={PLACEHOLDERS[placeholderIdx]}
              className="max-h-[220px] flex-1 resize-none bg-transparent px-2 py-2.5 text-[0.95rem] text-white placeholder:text-white/35 focus:outline-none"
            />

            {/* Clear input */}
            <AnimatePresence>
              {value.length > 0 && !isThinking && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                >
                  <IconButton
                    label="Clear message"
                    onClick={() => {
                      setValue('')
                      setCmdOpen(false)
                      setCmdSource(null)
                      textareaRef.current?.focus()
                    }}
                  >
                    <X size={17} />
                  </IconButton>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Emoji */}
            <div ref={emojiRef} className="relative">
              <IconButton
                label="Emoji"
                onClick={() => setEmojiOpen((v) => !v)}
                active={emojiOpen}
              >
                <Smile size={18} />
              </IconButton>

              <AnimatePresence>
                {emojiOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className="absolute bottom-12 right-0 z-30 w-64 rounded-2xl glass-strong p-3 shadow-2xl"
                  >
                    <div className="mb-2 flex items-center gap-1.5 border-b border-white/10 pb-2">
                      {listening ? (
                        <VoiceWaveform listening />
                      ) : (
                        <AudioLines size={15} className="text-cyan-300" />
                      )}
                      <span className="text-xs font-medium text-white/70">Emoji & voice</span>
                    </div>
                    <div className="grid grid-cols-8 gap-1">
                      {EMOJI_ROW.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => insertEmoji(emoji)}
                          className="rounded-lg p-1.5 text-lg transition-transform hover:scale-125 hover:bg-white/10 active:scale-95"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Send / Stop generating */}
            {isThinking ? (
              <button
                onClick={stopGenerating}
                aria-label="Stop generating"
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-violet-500 text-white shadow-lg shadow-rose-500/40 transition-all hover:scale-105 hover:shadow-rose-500/70 active:scale-95"
              >
                <Square size={14} fill="currentColor" />
                <span className="absolute -inset-1 -z-10 animate-pulse rounded-xl bg-gradient-to-br from-rose-500 to-violet-500 opacity-40 blur-md" />
              </button>
            ) : (
              <button
                onClick={() => void handleSubmit()}
                disabled={!value.trim() && !image}
                aria-label="Send message"
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-white shadow-lg shadow-violet-500/40 transition-all enabled:hover:scale-105 enabled:hover:shadow-violet-500/70 disabled:cursor-not-allowed disabled:opacity-40 active:enabled:scale-95"
              >
                <ArrowUp size={18} />
                {(value.trim() || image) && (
                  <span className="absolute -inset-1 -z-10 animate-pulse rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 opacity-40 blur-md" />
                )}
              </button>
            )}
          </div>

          {/* Footer row */}
          <div className="mt-1 flex items-center justify-between px-3 pb-0.5 text-[10px] text-white/35">
            <span className="flex items-center gap-1">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              PolyMind can make mistakes — AI responses are generated live.
            </span>
            <span className="flex items-center gap-2">
              {slashQuery && <span className="text-amber-300/70">Press Esc to close prompts</span>}
              <span>
                {value.length}/{MAX_CHARS}
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function IconButton({
  children,
  onClick,
  label,
  active = false,
  disabled = false,
  pulse = false,
}: {
  children: React.ReactNode
  onClick?: () => void
  label: string
  active?: boolean
  disabled?: boolean
  pulse?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all active:scale-90 disabled:opacity-40 ${
        active
          ? 'bg-gradient-to-br from-violet-500/30 to-cyan-400/30 text-cyan-300 shadow-inner'
          : 'text-white/50 hover:bg-white/10 hover:text-white'
      }`}
    >
      {pulse && (
        <span className="absolute inset-0 animate-ping rounded-xl bg-violet-500/20" />
      )}
      <span className="relative">{children}</span>
    </button>
  )
}
