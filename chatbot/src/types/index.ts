/** Shared type definitions for PolyMind AI */

export type ThemeMode = 'dark' | 'neon'

export type ChatRole = 'user' | 'assistant'

/** Base64-encoded image attached to a user message (downscaled before send). */
export interface MessageImage {
  mimeType: string
  /** Base64 payload WITHOUT the `data:` prefix. */
  data: string
  /** Original filename for display. */
  name?: string
}

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  language: string
  timestamp: number
  /** True when this assistant message is an error banner, not a real reply. */
  isError?: boolean
  /** Image attached by the user (vision input). */
  image?: MessageImage
  /** Persisted thumbs feedback, survives reload. */
  feedback?: 'up' | 'down'
}

export interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  language: string
  createdAt: number
  updatedAt: number
}

export interface LanguageInfo {
  /** ISO-ish code used internally */
  code: string
  /** Native display name */
  native: string
  /** English display name */
  name: string
  /** Flag emoji */
  flag: string
}

export interface FeatureItem {
  id: string
  title: string
  subtitle: string
  icon: string
  gradient: string
  glow: string
  /** Extra detail line shown on the card */
  details: string[]
}

export interface CapabilityItem {
  id: string
  title: string
  description: string
  icon: string
  gradient: string
  /** Example prompt shown on the back of the flip card. */
  prompt?: string
}

export interface StreamingChunk {
  message: string
  language: string
}
