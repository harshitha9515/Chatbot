import { memo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Bot,
  Check,
  Copy,
  Languages,
  Pencil,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import type { ChatMessage } from '../../types'
import { LANGUAGE_META } from '../../utils/detectLanguage'
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis'
import { imageToDataUrl } from '../../utils/image'
import { MarkdownRenderer } from './MarkdownRenderer'

interface MessageBubbleProps {
  message: ChatMessage
  onRegenerate?: (message: ChatMessage) => void
  onEdit?: (message: ChatMessage, newContent: string) => void
  onDelete?: (message: ChatMessage) => void
  onFeedback?: (message: ChatMessage, vote: 'up' | 'down' | null) => void
}

/** Language badge shown on AI messages. */
function LanguageBadge({ code }: { code: string }) {
  const meta = LANGUAGE_META[code]
  if (!meta) return null
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
      <Languages size={10} />
      {meta.name}
    </span>
  )
}

/** Shared copy handler. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Small clock label for a message timestamp. */
function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

/** User message bubble — gradient, slides in from the right. */
function UserBubble({
  message,
  onEdit,
  onDelete,
}: {
  message: ChatMessage
  onEdit?: (message: ChatMessage, newContent: string) => void
  onDelete?: (message: ChatMessage) => void
}) {
  const [copied, setCopied] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(message.content)

  const onCopy = async () => {
    if (await copyText(message.content)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }

  const saveEdit = () => {
    if (!draft.trim() || draft.trim() === message.content) {
      setEditing(false)
      return
    }
    onEdit?.(message, draft.trim())
    setEditing(false)
  }

  // Inline edit mode.
  if (editing) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex justify-end"
      >
        <div className="w-full max-w-[85%] sm:max-w-[70%]">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            autoFocus
            className="w-full resize-none rounded-2xl border border-violet-400/40 bg-white/[0.06] px-4 py-3 text-[0.95rem] text-white placeholder:text-white/30 focus:border-violet-400/70 focus:outline-none"
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              onClick={() => {
                setDraft(message.content)
                setEditing(false)
              }}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white/50 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X size={13} />
              Cancel
            </button>
            <button
              onClick={saveEdit}
              disabled={!draft.trim()}
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-1.5 text-xs font-medium text-white shadow-lg shadow-violet-500/30 transition-all hover:scale-105 disabled:opacity-40"
            >
              <Check size={13} />
              Save & re-ask
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 40, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="group flex justify-end"
    >
      <div className="flex max-w-[85%] items-end gap-2 sm:max-w-[70%]">
        {/* Hover actions (always visible on touch devices) */}
        <div className="mb-1 flex shrink-0 items-center gap-1 rounded-lg bg-white/5 p-0.5 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
          <button
            onClick={onCopy}
            aria-label="Copy message"
            className="rounded-md p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          >
            {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          </button>
          <button
            onClick={() => setEditing(true)}
            aria-label="Edit message"
            title="Edit & re-ask"
            className="rounded-md p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={() => onDelete?.(message)}
            aria-label="Delete message"
            title="Delete"
            className="rounded-md p-1.5 text-white/40 transition-colors hover:bg-rose-500/20 hover:text-rose-300"
          >
            <Trash2 size={13} />
          </button>
        </div>

        <div className="min-w-0">
          <div
            className="relative rounded-2xl rounded-br-md bg-gradient-to-br from-blue-600 via-violet-600 to-fuchsia-600 px-4 py-3 text-[0.95rem] text-white shadow-lg shadow-violet-500/25 transition-shadow duration-300 hover:shadow-violet-500/50"
          >
            {message.image && (
              <img
                src={imageToDataUrl(message.image)}
                alt="Attached image"
                className="mb-2 max-h-56 w-full rounded-lg object-cover"
              />
            )}
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
          <p className="mt-0.5 pr-1 text-right text-[10px] text-white/25">
            {formatTime(message.timestamp)}
          </p>
        </div>

        <div className="mb-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-fuchsia-500">
          <UserIcon size={13} className="text-white" />
        </div>
      </div>
    </motion.div>
  )
}

const AiBubble = memo(function AiBubble({
  message,
  onRegenerate,
  onDelete,
  onFeedback,
}: {
  message: ChatMessage
  onRegenerate?: (message: ChatMessage) => void
  onDelete?: (message: ChatMessage) => void
  onFeedback?: (message: ChatMessage, vote: 'up' | 'down' | null) => void
}) {
  const [copied, setCopied] = useState(false)
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(message.feedback ?? null)
  const { speaking, speak, cancel } = useSpeechSynthesis()

  const onCopy = async () => {
    if (await copyText(message.content)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }

  const toggleSpeak = () => {
    if (speaking) cancel()
    else speak(message.content, message.language)
  }

  const giveFeedback = (vote: 'up' | 'down') => {
    const next = feedback === vote ? null : vote
    setFeedback(next)
    onFeedback?.(message, next)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -40, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="group flex justify-start"
    >
      <div className="flex max-w-[92%] items-start gap-2.5 sm:max-w-[78%]">
        {/* Bot avatar with orbiting glow */}
        <div className="relative mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-violet-500/30">
          <Bot size={15} className="text-white" />
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow shadow-emerald-400/50" />
        </div>

        <div className="min-w-0 flex-1">
          {/* Header row */}
          <div className="mb-1 flex items-center gap-2 px-1">
            <span className="text-xs font-semibold text-white/70">PolyMind AI</span>
            <LanguageBadge code={message.language} />
            <span className="text-[10px] text-white/25">{formatTime(message.timestamp)}</span>
          </div>

          {/* Glass card */}
          <div
            className="glass-card relative rounded-2xl rounded-tl-md px-4 py-3"
            style={{ animation: 'float 6s ease-in-out infinite' }}
          >
            {message.content === '' ? (
              /* Streaming placeholder — show animated thinking dots */
              <span className="flex items-center gap-1.5 py-1">
                <span className="thinking-dot" />
                <span className="thinking-dot" />
                <span className="thinking-dot" />
              </span>
            ) : (
              <MarkdownRenderer content={message.content} />
            )}
          </div>

          {/* One-tap retry for failed responses */}
          {message.isError && (
            <button
              onClick={() => onRegenerate?.(message)}
              className="mt-2 flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-semibold text-rose-300 transition-all hover:scale-[1.03] hover:bg-rose-500/20 active:scale-95"
            >
              <RefreshCw size={12} />
              Try again
            </button>
          )}

          {/* Action buttons (always visible on touch devices) */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1 px-1 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
            <ActionButton label="Copy" onClick={onCopy}>
              {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            </ActionButton>
            <ActionButton label="Regenerate" onClick={() => onRegenerate?.(message)}>
              <RefreshCw size={13} />
            </ActionButton>
            <ActionButton label="Speak" onClick={toggleSpeak} active={speaking}>
              {speaking ? <VolumeX size={13} className="text-cyan-300" /> : <Volume2 size={13} />}
            </ActionButton>
            <span className="mx-0.5 h-4 w-px bg-white/10" />
            <ActionButton
              label="Good answer"
              onClick={() => giveFeedback('up')}
              active={feedback === 'up'}
            >
              <ThumbsUp size={13} />
            </ActionButton>
            <ActionButton
              label="Poor answer"
              onClick={() => giveFeedback('down')}
              active={feedback === 'down'}
            >
              <ThumbsDown size={13} />
            </ActionButton>
            <span className="mx-0.5 h-4 w-px bg-white/10" />
            <ActionButton
              label="Delete"
              onClick={() => onDelete?.(message)}
              danger
            >
              <Trash2 size={13} />
            </ActionButton>
          </div>
        </div>
      </div>
    </motion.div>
  )
})

function ActionButton({
  children,
  onClick,
  label,
  active = false,
  danger = false,
}: {
  children: React.ReactNode
  onClick: () => void
  label: string
  active?: boolean
  danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all active:scale-90 ${
        active
          ? 'bg-cyan-400/15 text-cyan-300'
          : danger
            ? 'text-white/40 hover:bg-rose-500/20 hover:text-rose-300'
            : 'text-white/40 hover:bg-white/10 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

export function MessageBubble({ message, onRegenerate, onEdit, onDelete, onFeedback }: MessageBubbleProps) {
  if (message.role === 'user') {
    return <UserBubble message={message} onEdit={onEdit} onDelete={onDelete} />
  }
  return <AiBubble message={message} onRegenerate={onRegenerate} onDelete={onDelete} onFeedback={onFeedback} />
}
