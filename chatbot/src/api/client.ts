/**
 * PolyMind AI — API integration layer.
 *
 * The chat talks to Google Gemini through `streamAI` / `queryAI`.
 * A free API key (aistudio.google.com/apikey) goes in `.env` as
 * `VITE_GEMINI_API_KEY`. The `mock` provider is kept only for the landing
 * demo / offline testing.
 */

import { detectLanguage } from '../utils/detectLanguage'
import { generateResponse as mockGenerate } from '../utils/mockResponses'
import type { MessageImage } from '../types'

export interface APIChatMessage {
  role: 'user' | 'assistant'
  content: string
  /** Optional vision attachment on user messages. */
  image?: MessageImage
}

export interface APIRequest {
  /** Full conversation history for context-aware responses. */
  messages: APIChatMessage[]
  /** Optional language hint detected from the user's input. */
  language?: string
  /** Optional system prompt customization. */
  system?: string
}

export interface APIResponse {
  content: string
  /** Detected language of the response. */
  language: string
}

export type AIProvider = 'mock' | 'gemini'

const GEMINI_KEY = import.meta.env?.VITE_GEMINI_API_KEY as string | undefined
const GEMINI_MODEL = import.meta.env?.VITE_GEMINI_MODEL || 'gemini-2.0-flash'
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta'

/** Resolves the backend to use. Honors `VITE_AI_PROVIDER` for testing. */
export function resolveProvider(): AIProvider {
  const env = (import.meta.env?.VITE_AI_PROVIDER as AIProvider) || ''
  if (env === 'mock' || env === 'gemini') return env
  return GEMINI_KEY ? 'gemini' : 'mock'
}

/** True when an error came from a user-initiated stop (abort). */
export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('The request was aborted', 'AbortError')
  }
}

/** System prompt that keeps PolyMind multilingual. */
function buildSystemPrompt(language?: string): string {
  const hint = language
    ? ` The user's message was detected as "${language}".`
    : ''
  return (
    'You are PolyMind AI, a premium multilingual assistant. ' +
    'ALWAYS reply in the SAME language (and mixed style) the user writes in. ' +
    'Handle code-switching naturally, support Markdown (tables, lists, fenced code blocks with language tags), and use emojis sparingly.' +
    hint
  )
}

/** Map internal messages to Gemini's contents format. */
function toGeminiContents(messages: APIChatMessage[]) {
  return messages
    .filter((m) => m.content.trim().length > 0 || m.image)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [
        { text: m.content },
        ...(m.image ? [{ inline_data: { mime_type: m.image.mimeType, data: m.image.data } }] : []),
      ],
    }))
}

function geminiFetch(req: APIRequest, stream: boolean, signal?: AbortSignal): Promise<Response> {
  return fetch(
    `${GEMINI_BASE}/models/${GEMINI_MODEL}:${stream ? 'streamGenerateContent?alt=sse' : 'generateContent'}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': GEMINI_KEY ?? '',
      },
      body: JSON.stringify({
        contents: toGeminiContents(req.messages),
        systemInstruction: { parts: [{ text: buildSystemPrompt(req.language) }] },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
      }),
      signal,
    }
  )
}

/** Parse a Gemini error response into a readable message. */
async function geminiError(res: Response): Promise<Error> {
  let detail = ''
  try {
    const data = await res.json()
    detail = data?.error?.message ?? ''
  } catch {
    /* not json */
  }
  const base = `Gemini API error (${res.status})`
  return new Error(detail ? `${base}: ${detail}` : base)
}

async function queryGemini(req: APIRequest, signal?: AbortSignal): Promise<APIResponse> {
  if (!GEMINI_KEY) throw new Error('VITE_GEMINI_API_KEY is not set')
  const res = await geminiFetch(req, false, signal)
  if (!res.ok) throw await geminiError(res)
  const data = await res.json()
  const content: string =
    data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? ''
  if (!content) throw new Error('empty response')
  return { content, language: detectLanguage(content).language }
}

/** Streams Gemini output via SSE, calling onChunk for each text delta. */
async function streamGemini(
  req: APIRequest,
  onChunk: (delta: string) => void,
  signal?: AbortSignal
): Promise<APIResponse> {
  if (!GEMINI_KEY) throw new Error('VITE_GEMINI_API_KEY is not set')
  const res = await geminiFetch(req, true, signal)
  if (!res.ok) throw await geminiError(res)
  if (!res.body) throw new Error('Gemini response has no body')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let content = ''

  while (true) {
    throwIfAborted(signal)
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      throwIfAborted(signal)
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const payload = trimmed.slice(5).trim()
      if (!payload || payload === '[DONE]') continue
      try {
        const data = JSON.parse(payload)
        const delta: string =
          data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ??
          ''
        if (delta) {
          content += delta
          onChunk(delta)
        }
      } catch {
        /* ignore partial / malformed frames */
      }
    }
  }

  if (!content) throw new Error('empty response')
  return { content, language: detectLanguage(content).language }
}

/** Simulate word-by-word streaming for the mock provider. */
async function streamMock(
  req: APIRequest,
  onChunk: (delta: string) => void,
  signal?: AbortSignal
): Promise<APIResponse> {
  const last = req.messages[req.messages.length - 1]
  const { content, language } = await mockGenerate(last?.content ?? '')
  const words = content.split(' ')
  for (let i = 0; i < words.length; i++) {
    throwIfAborted(signal)
    onChunk(words[i] + (i < words.length - 1 ? ' ' : ''))
    await new Promise((r) => setTimeout(r, 18))
  }
  return { content, language }
}

/* ------------------------------------------------------------------ */
/* Public entry points                                                */
/* ------------------------------------------------------------------ */

/** Non-streaming request. */
export async function queryAI(
  req: APIRequest,
  provider: AIProvider = resolveProvider()
): Promise<APIResponse> {
  if (provider === 'mock') {
    const last = req.messages[req.messages.length - 1]
    return mockGenerate(last?.content ?? '')
  }
  return queryGemini(req)
}

/** Human-friendly message for errors shown inside the chat. */
export function errorToChatText(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err)
  const friendly =
    /quota|RESOURCE_EXHAUSTED|429/.test(message)
      ? 'The Gemini free tier quota is currently exhausted. Give it a minute and try again, or add a billing plan at ai.google.dev. 🙏'
      : /API key|401|403|key not valid|VITE_GEMINI_API_KEY/.test(message)
        ? 'The Gemini API key is missing or invalid. Check your `.env` file. 🔑'
        : /empty response/.test(message)
          ? 'The AI returned an empty response. Please try again.'
          : 'Sorry, I could not reach the AI service. Please try again. ⚠️'
  return `${friendly}\n\n\`\`\`\nerror: ${message.slice(0, 300)}\n\`\`\``
}

/**
 * Streaming request. `onChunk` receives text deltas as they arrive.
 * Pass an AbortSignal to stop generation mid-stream.
 */
export async function streamAI(
  req: APIRequest,
  onChunk: (delta: string) => void,
  signal?: AbortSignal
): Promise<APIResponse> {
  if (resolveProvider() === 'mock') {
    return streamMock(req, onChunk, signal)
  }
  return streamGemini(req, onChunk, signal)
}
