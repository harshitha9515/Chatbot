import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ChatMessage, Conversation, MessageImage, ThemeMode } from '../types'
import { detectLanguage } from '../utils/detectLanguage'
import {
  streamAI,
  isAbortError,
  errorToChatText,
  type APIChatMessage,
} from '../api/client'
import { buildStarterConversation } from '../data/starterConversation'

interface ChatState {
  conversations: Conversation[]
  activeConversationId: string | null
  theme: ThemeMode
  sidebarOpen: boolean
  languagePreference: string
  isThinking: boolean
  searchQuery: string
  /** Ids of conversations pinned to the top of the sidebar. */
  pinned: string[]

  newChat: () => void
  selectChat: (id: string) => void
  deleteChat: (id: string) => void
  clearConversation: (id: string) => void
  clearChats: () => void
  setTheme: (theme: ThemeMode) => void
  toggleSidebar: () => void
  setLanguagePreference: (code: string) => void
  setSearchQuery: (query: string) => void
  togglePin: (id: string) => void
  sendMessage: (text: string, image?: MessageImage) => Promise<void>
  regenerate: () => Promise<void>
  stopGenerating: () => void
  editAndResend: (convId: string, messageId: string, content: string) => Promise<void>
  deleteMessage: (convId: string, messageId: string) => void
  renameChat: (id: string, title: string) => void
  importConversation: (conv: Conversation) => Conversation
  setMessageFeedback: (convId: string, messageId: string, vote: 'up' | 'down' | null) => void
}

/** Small id + timestamp helper. */
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

/** Tracks the in-flight stream so the user can stop generation. */
let abortRef: AbortController | null = null

function emptyAssistant(language: string): ChatMessage {
  return { id: uid(), role: 'assistant', content: '', language, timestamp: Date.now() }
}

/** Ensure a starter conversation exists. */
function seedConversations(): Conversation[] {
  return [buildStarterConversation()]
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => {
      /** Update a single streaming assistant message by id. */
      const patchAssistant = (convId: string, assistantId: string) => (updater: (prev: string) => string) => {
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantId && m.role === 'assistant'
                      ? { ...m, content: updater(m.content) }
                      : m
                  ),
                  updatedAt: Date.now(),
                }
              : c
          ),
        }))
      }

      /**
       * Shared streaming routine. Appends the assistant placeholder (already
       * in state), streams the response in, and handles finish/abort/error.
       */
      async function streamAssistant(
        convId: string,
        assistantId: string,
        history: APIChatMessage[],
        language: string
      ) {
        const controller = new AbortController()
        abortRef = controller

        try {
          const { language: resLang } = await streamAI(
            { messages: history, language },
            (delta) => patchAssistant(convId, assistantId)((prev) => prev + delta),
            controller.signal
          )

          // Finished naturally — finalize the message.
          set((s) => ({
            conversations: s.conversations.map((c) =>
              c.id === convId
                ? {
                    ...c,
                    messages: c.messages
                      .map((m) => (m.id === assistantId ? { ...m, language: resLang } : m))
                      .filter((m) => !(m.id === assistantId && m.content.trim() === '')),
                  }
                : c
            ),
            isThinking: false,
          }))
        } catch (err) {
          if (isAbortError(err)) {
            // User pressed Stop — keep whatever streamed so far.
            const partial = get().conversations.find((c) => c.id === convId)?.messages.find(
              (m) => m.id === assistantId
            )
            set((s) => ({
              conversations: s.conversations.map((c) =>
                c.id === convId
                  ? {
                      ...c,
                      messages: c.messages
                        .map((m) =>
                          m.id === assistantId
                            ? { ...m, language: detectLanguage(m.content).language }
                            : m
                        )
                        .filter((m) => !(m.id === assistantId && m.content.trim() === '')),
                    }
                  : c
              ),
              isThinking: false,
            }))
            void partial
          } else {
            // Surface the failure as an assistant message so the chat stays usable.
            const errorMessage: ChatMessage = {
              id: assistantId,
              role: 'assistant',
              content: errorToChatText(err),
              language: 'en',
              timestamp: Date.now(),
              isError: true,
            }
            set((s) => ({
              conversations: s.conversations.map((c) =>
                c.id === convId
                  ? {
                      ...c,
                      messages: c.messages.map((m) => (m.id === assistantId ? errorMessage : m)),
                      updatedAt: Date.now(),
                    }
                  : c
              ),
              isThinking: false,
            }))
          }
        } finally {
          if (abortRef === controller) abortRef = null
        }
      }

      return {
        conversations: seedConversations(),
        activeConversationId: 'starter',
        theme: 'dark',
        sidebarOpen: true,
        languagePreference: 'auto',
        isThinking: false,
        searchQuery: '',
        pinned: [],

        newChat: () => {
          const now = Date.now()
          const conv: Conversation = {
            id: uid(),
            title: 'New chat',
            messages: [],
            language: get().languagePreference === 'auto' ? 'en' : get().languagePreference,
            createdAt: now,
            updatedAt: now,
          }
          set((s) => ({
            conversations: [conv, ...s.conversations],
            activeConversationId: conv.id,
          }))
        },

        selectChat: (id) => set({ activeConversationId: id }),

        deleteChat: (id) =>
          set((s) => {
            const remaining = s.conversations.filter((c) => c.id !== id)
            const activeId =
              s.activeConversationId === id ? remaining[0]?.id ?? null : s.activeConversationId
            return { conversations: remaining, activeConversationId: activeId }
          }),

        clearConversation: (id) =>
          set((s) => ({
            conversations: s.conversations.map((c) =>
              c.id === id ? { ...c, messages: [], title: 'New chat', updatedAt: Date.now() } : c
            ),
          })),

        clearChats: () =>
          set((s) => ({
            conversations: s.conversations.filter((c) => c.messages.length === 0),
            activeConversationId: null,
          })),

        setTheme: (theme) => set({ theme }),

        toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

        setLanguagePreference: (code) => set({ languagePreference: code }),

        setSearchQuery: (query) => set({ searchQuery: query }),

        togglePin: (id) =>
          set((s) => ({
            pinned: s.pinned.includes(id)
              ? s.pinned.filter((p) => p !== id)
              : [...s.pinned, id],
          })),

        stopGenerating: () => {
          abortRef?.abort()
        },

        deleteMessage: (convId, messageId) =>
          set((s) => ({
            conversations: s.conversations.map((c) => {
              if (c.id !== convId) return c
              const idx = c.messages.findIndex((m) => m.id === messageId)
              if (idx === -1) return c
              // Remove the message and everything after it so the
              // conversation stays coherent.
              return {
                ...c,
                messages: c.messages.slice(0, idx),
                updatedAt: Date.now(),
              }
            }),
          })),

        /** Rename a conversation (trimmed; empty keeps the old title). */
        renameChat: (id, title) =>
          set((s) => ({
            conversations: s.conversations.map((c) =>
              c.id === id ? { ...c, title: title.trim() || c.title, updatedAt: Date.now() } : c
            ),
          })),

        /** Import a previously exported conversation. Returns the stored copy. */
        importConversation: (conv) => {
          const stored: Conversation = {
            id: conv.id,
            title: conv.title || 'Imported chat',
            messages: Array.isArray(conv.messages) ? conv.messages : [],
            language: conv.language || 'en',
            createdAt: conv.createdAt || Date.now(),
            updatedAt: conv.updatedAt || Date.now(),
          }
          // Avoid id collisions so sidebar keys stay unique.
          const idTaken = get().conversations.some((c) => c.id === stored.id)
          const final = idTaken ? { ...stored, id: uid() } : stored
          set((s) => ({ conversations: [final, ...s.conversations] }))
          return final
        },

        /** Persist thumbs feedback on a message (pass null to clear it). */
        setMessageFeedback: (convId, messageId, vote) =>
          set((s) => ({
            conversations: s.conversations.map((c) =>
              c.id === convId
                ? {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.id === messageId ? { ...m, feedback: vote ?? undefined } : m
                    ),
                  }
                : c
            ),
          })),

        /** Edit a user message and immediately stream a fresh AI reply. */
        editAndResend: async (convId, messageId, content) => {
          const trimmed = content.trim()
          if (!trimmed || get().isThinking) return

          const conv = get().conversations.find((c) => c.id === convId)
          if (!conv) return
          const idx = conv.messages.findIndex((m) => m.id === messageId)
          if (idx === -1 || conv.messages[idx].role !== 'user') return

          const detected = detectLanguage(trimmed)
          const assistantId = uid()
          const base = conv.messages.slice(0, idx)
          const editedUser: ChatMessage = {
            ...conv.messages[idx],
            content: trimmed,
            language: detected.language,
            timestamp: Date.now(),
          }

          set((s) => ({
            conversations: s.conversations.map((c) =>
              c.id === convId
                ? {
                    ...c,
                    title:
                      idx === 0 ? trimmed.slice(0, 42) || c.title : c.title,
                    messages: [
                      ...base,
                      editedUser,
                      { ...emptyAssistant(detected.language), id: assistantId },
                    ],
                    language: detected.language,
                    updatedAt: Date.now(),
                  }
                : c
            ),
            isThinking: true,
          }))

          const history: APIChatMessage[] = [...base, editedUser].map((m) => ({
            role: m.role,
            content: m.content,
            image: m.image,
          }))

          await streamAssistant(convId, assistantId, history, detected.language)
        },

        sendMessage: async (text, image) => {
          const trimmed = text.trim()
          if ((!trimmed && !image) || get().isThinking) return

          const detected = detectLanguage(trimmed)
          const userMessage: ChatMessage = {
            id: uid(),
            role: 'user',
            content: trimmed,
            language: detected.language,
            timestamp: Date.now(),
            image,
          }

          let convId = get().activeConversationId
          const active = get().conversations.find((c) => c.id === convId)

          // Continuous chat: keep using the current conversation.
          // Only open a fresh one when there is no active conversation at all.
          if (!active) {
            const now = Date.now()
            const fresh: Conversation = {
              id: uid(),
              title: trimmed.slice(0, 42) || 'New chat',
              messages: [],
              language: detected.language,
              createdAt: now,
              updatedAt: now,
            }
            set((s) => ({ conversations: [fresh, ...s.conversations], activeConversationId: fresh.id }))
            convId = fresh.id
          }

          if (!convId) return

          const assistantId = uid()

          // Append the user message + an empty assistant placeholder that will
          // stream text into itself as the AI responds.
          set((s) => ({
            conversations: s.conversations.map((c) =>
              c.id === convId
                ? {
                    ...c,
                    title: c.messages.length === 0 ? trimmed.slice(0, 42) || c.title : c.title,
                    messages: [
                      ...c.messages,
                      userMessage,
                      { ...emptyAssistant(detected.language), id: assistantId },
                    ],
                    language: detected.language,
                    updatedAt: Date.now(),
                  }
                : c
            ),
            isThinking: true,
          }))

          // Send the full conversation history (minus the placeholder).
          const conv = get().conversations.find((c) => c.id === convId)
          const history: APIChatMessage[] = (conv?.messages ?? [])
            .filter((m) => m.id !== assistantId && (m.content.trim().length > 0 || m.image))
            .map((m) => ({ role: m.role, content: m.content, image: m.image }))

          await streamAssistant(convId, assistantId, history, detected.language)
        },

        regenerate: async () => {
          if (get().isThinking) return
          const convId = get().activeConversationId
          const conv = get().conversations.find((c) => c.id === convId)
          if (!convId || !conv || conv.messages.length === 0) return

          const msgs = conv.messages
          const last = msgs[msgs.length - 1]
          if (last.role !== 'assistant') return

          // Find the user message that produced this response.
          let userMsg: ChatMessage | undefined
          for (let i = msgs.length - 2; i >= 0; i--) {
            if (msgs[i].role === 'user') {
              userMsg = msgs[i]
              break
            }
          }
          if (!userMsg) return

          const base = msgs.slice(0, msgs.indexOf(userMsg) + 1)
          const assistantId = uid()
          const detected = detectLanguage(userMsg.content)

          set((s) => ({
            conversations: s.conversations.map((c) =>
              c.id === convId
                ? {
                    ...c,
                    messages: [
                      ...base,
                      { ...emptyAssistant(detected.language), id: assistantId },
                    ],
                    updatedAt: Date.now(),
                  }
                : c
            ),
            isThinking: true,
          }))

          const history: APIChatMessage[] = base.map((m) => ({
            role: m.role,
            content: m.content,
            image: m.image,
          }))

          await streamAssistant(convId, assistantId, history, detected.language)
        },
      }
    },
    {
      name: 'polymind-store',
      partialize: (s) => ({
        conversations: s.conversations,
        activeConversationId: s.activeConversationId,
        theme: s.theme,
        languagePreference: s.languagePreference,
        pinned: s.pinned,
      }),
      // Normalize persisted state in case an older build saved `light` (now removed).
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ChatState>
        return {
          ...current,
          ...p,
          theme: p.theme === 'neon' ? 'neon' : 'dark',
        }
      },
    }
  )
)
