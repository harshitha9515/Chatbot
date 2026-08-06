import type { Conversation, ChatMessage } from '../types'

/** Starter demo conversation shown on first visit. */
export const STARTER_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    role: 'user',
    content: 'నువ్వు ఎవరు?',
    language: 'te',
    timestamp: Date.now() - 100000,
  },
  {
    id: 'm2',
    role: 'assistant',
    content:
      'నేను PolyMind AI. నేను తెలుగు, English, Hindi మరియు ఇతర భాషల్లో సహాయం చేయగలను. మీకు ఏమి కావాలి?',
    language: 'te',
    timestamp: Date.now() - 90000,
  },
  {
    id: 'm3',
    role: 'user',
    content: 'Hi ra, python lo chatbot ela create cheyali?',
    language: 'te',
    timestamp: Date.now() - 80000,
  },
  {
    id: 'm4',
    role: 'assistant',
    content:
      'Sure ra 😄 Python lo simple chatbot create cheyadaniki `input()` function mariyu response logic use cheyochu. Idigo simple example:',
    language: 'te',
    timestamp: Date.now() - 70000,
  },
]

/** Build the default demo conversation. */
export function buildStarterConversation(): Conversation {
  const now = Date.now()
  return {
    id: 'starter',
    title: 'Multilingual demo 🚀',
    messages: STARTER_MESSAGES,
    language: 'te',
    createdAt: now,
    updatedAt: now,
  }
}
