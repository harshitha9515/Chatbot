import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, Bot, Languages, Pause, Play, RotateCcw, Sparkles } from 'lucide-react'
import { generateResponse } from '../../utils/mockResponses'
import { detectLanguage, LANGUAGE_META } from '../../utils/detectLanguage'

interface DemoMsg {
  id: string
  role: 'user' | 'assistant'
  content: string
  language: string
  badge: string
}

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

/** Scripted multilingual conversation the demo plays on its own. */
const SCRIPTED = [
  { text: 'Hi ra, python lo chatbot ela create cheyali?', emoji: '🐍' },
  { text: 'నువ్వు ఎవరు?', emoji: '👋' },
  { text: "What's the weather in Hyderabad?", emoji: '🌤️' },
  { text: 'Write a todo app in React', emoji: '⚛️' },
  { text: 'Hola, ¿cómo estás?', emoji: '🇪🇸' },
  { text: 'Explain quantum computing simply', emoji: '⚛️' },
  { text: 'नमस्ते, आप कैसे हैं?', emoji: '🙏' },
]

const SUGGESTIONS = [
  { label: 'Plan a weekend trip to Goa', emoji: '✈️' },
  { label: 'Give me 5 tips to improve my resume', emoji: '📄' },
  { label: 'Translate "Good morning" into Telugu', emoji: '🌅' },
  { label: 'Write a sci-fi story about a chatbot', emoji: '🤖' },
]

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function badgeFor(text: string): string {
  const det = detectLanguage(text)
  const primary = LANGUAGE_META[det.language]?.name ?? det.languageName
  if (det.mixed) return `${primary} + English`
  return primary
}

/**
 * Self-playing multilingual demo for the landing page. It cycles through
 * prompts on its own and streams a fresh answer every time — no typing needed.
 * Pause, reset, or jump in manually with the input below.
 */
export function DemoChat() {
  const [messages, setMessages] = useState<DemoMsg[]>([])
  const [value, setValue] = useState('')
  const [thinking, setThinking] = useState(false)
  const [playing, setPlaying] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  const idxRef = useRef(0)
  const playingRef = useRef(true)
  const thinkingRef = useRef(false)
  const busyRef = useRef<Promise<void> | null>(null)

  playingRef.current = playing

  // Auto-scroll to the newest message.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, thinking])

  /** Append a user bubble and stream a fresh AI reply into it. */
  const ask = async (text: string): Promise<void> => {
    const trimmed = text.trim()
    if (!trimmed || thinkingRef.current) return

    const badge = badgeFor(trimmed)
    const userMsg: DemoMsg = { id: uid(), role: 'user', content: trimmed, language: 'auto', badge }
    const assistantId = uid()
    const empty: DemoMsg = { id: assistantId, role: 'assistant', content: '', language: 'auto', badge }

    setMessages((m) => [...m, userMsg, empty].slice(-10))
    setThinking(true)
    thinkingRef.current = true
    setValue('')

    const { content, language } = await generateResponse(trimmed)
    const words = content.split(' ')

    for (let i = 0; i < words.length; i++) {
      const chunk = words[i] + (i < words.length - 1 ? ' ' : '')
      setMessages((m) =>
        m.map((msg) =>
          msg.id === assistantId
            ? {
                ...msg,
                content: msg.content + chunk,
                language,
                badge: badgeFor(msg.content + chunk),
              }
            : msg
        )
      )
      await wait(16)
    }

    setThinking(false)
    thinkingRef.current = false
  }

  // Self-playing loop.
  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const tick = async () => {
      if (cancelled) return
      if (!playingRef.current || thinkingRef.current) {
        timer = setTimeout(tick, 400)
        return
      }
      const prompt = SCRIPTED[idxRef.current % SCRIPTED.length]
      idxRef.current++
      await ask(prompt.text)
      timer = setTimeout(tick, 1800)
    }

    timer = setTimeout(tick, 1200)
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [])

  const handleSubmit = () => {
    void ask(value)
  }

  const togglePlay = () => {
    setPlaying((p) => !p)
    playingRef.current = !playingRef.current
  }

  const reset = () => {
    setMessages([])
    idxRef.current = 0
  }

  return (
    <div className="relative z-10 mx-auto max-w-3xl px-6 py-10">
      <div className="glass-card overflow-hidden rounded-3xl shadow-2xl shadow-violet-500/10">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-5 py-3">
          <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/45">
            <Sparkles size={13} className="text-violet-300" />
            Try it — it plays by itself
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Live demo
          </span>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="h-80 space-y-4 overflow-y-auto p-5">
          <AnimatePresence initial={false}>
            {messages.length === 0 ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-full items-center justify-center text-center text-sm text-white/40"
              >
                PolyMind will start chatting on its own in a moment…
              </motion.p>
            ) : (
              messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'items-start gap-2.5'}`}
                >
                  {msg.role === 'assistant' && (
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-violet-500/30">
                      <Bot size={13} className="text-white" />
                    </span>
                  )}
                  <div
                    className={`max-w-[82%] ${
                      msg.role === 'user'
                        ? 'rounded-2xl rounded-br-md bg-gradient-to-br from-blue-600 via-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm text-white shadow-lg shadow-violet-500/25'
                        : 'rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-white/85'
                    }`}
                  >
                    {msg.role === 'assistant' && msg.content === '' ? (
                      <span className="flex items-center gap-1.5 py-1">
                        <span className="thinking-dot" />
                        <span className="thinking-dot" />
                        <span className="thinking-dot" />
                      </span>
                    ) : (
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    )}
                    {msg.role === 'assistant' && msg.content !== '' && (
                      <span className="mt-1.5 flex items-center gap-1 text-[10px] text-cyan-300/80">
                        <Languages size={10} />
                        {msg.badge} detected
                      </span>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Suggestion chips */}
        <div className="flex gap-2 overflow-x-auto border-t border-white/5 px-5 pb-2 pt-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s.label}
              onClick={() => void ask(s.label)}
              disabled={thinking}
              className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-white/60 transition-all hover:-translate-y-0.5 hover:border-violet-400/50 hover:text-white disabled:opacity-40"
            >
              {s.emoji} {s.label.length > 34 ? `${s.label.slice(0, 34)}…` : s.label}
            </button>
          ))}
        </div>

        {/* Input row */}
        <div className="flex items-center gap-2 border-t border-white/10 bg-white/[0.03] p-3">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit()
              }
            }}
            placeholder="Type here in any language (or let it play)…"
            disabled={thinking}
            className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-violet-400/50 focus:outline-none disabled:opacity-60"
          />
          <button
            onClick={handleSubmit}
            disabled={!value.trim() || thinking}
            aria-label="Send demo message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-white shadow-lg shadow-violet-500/40 transition-all enabled:hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 active:scale-95"
          >
            <ArrowUp size={17} />
          </button>
          <button
            onClick={togglePlay}
            aria-label={playing ? 'Pause auto demo' : 'Play auto demo'}
            title={playing ? 'Pause auto demo' : 'Play auto demo'}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
              playing
                ? 'bg-violet-500/20 text-violet-300'
                : 'text-white/50 hover:bg-white/10 hover:text-white'
            }`}
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            onClick={reset}
            disabled={thinking}
            aria-label="Reset demo"
            title="Reset demo"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white/50 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
