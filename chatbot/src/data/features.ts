import type { CapabilityItem, FeatureItem } from '../types'

/** Four headline feature cards. */
export const FEATURES: FeatureItem[] = [
  {
    id: 'multilingual',
    title: 'Multilingual AI',
    subtitle: 'Speaks the world, understands you.',
    icon: 'Languages',
    gradient: 'from-violet-500 via-fuchsia-500 to-pink-500',
    glow: 'rgba(139,92,246,0.45)',
    details: [
      'Auto-detects 100+ languages',
      'Seamless mixed-language conversations',
      'Switches mid-conversation instantly',
    ],
  },
  {
    id: 'memory',
    title: 'Smart Memory',
    subtitle: 'Context that never fades.',
    icon: 'BrainCircuit',
    gradient: 'from-cyan-400 via-sky-500 to-blue-600',
    glow: 'rgba(34,211,238,0.45)',
    details: [
      'Remembers previous messages',
      'Context-aware responses',
      'Persistent conversation history',
    ],
  },
  {
    id: 'voice',
    title: 'Voice Interaction',
    subtitle: 'Talk. Listen. Done.',
    icon: 'AudioWaveform',
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    glow: 'rgba(251,146,60,0.45)',
    details: [
      'Speech-to-text input',
      'Text-to-speech output',
      'Real-time waveform animation',
    ],
  },
  {
    id: 'rich',
    title: 'Rich Responses',
    subtitle: 'Beautiful answers, beautifully shown.',
    icon: 'Sparkles',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-600',
    glow: 'rgba(52,211,153,0.45)',
    details: [
      'Full Markdown rendering',
      'Syntax-highlighted code blocks',
      'Tables, lists & emojis',
    ],
  },
]

/** Horizontal AI capability showcase cards. */
export const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'translate',
    title: 'Translation',
    description: 'Fluent translation across 100+ languages and dialects.',
    icon: 'Languages',
    gradient: 'from-violet-500 to-fuchsia-500',
    prompt: 'Translate "Good morning" into Telugu, Hindi and Tamil',
  },
  {
    id: 'coding',
    title: 'Coding Help',
    description: 'Debug, refactor and generate code in any language.',
    icon: 'Code2',
    gradient: 'from-cyan-400 to-blue-500',
    prompt: 'Write a React todo app with local storage',
  },
  {
    id: 'travel',
    title: 'Travel Planning',
    description: 'Itineraries, local phrases and hidden-gem recommendations.',
    icon: 'Plane',
    gradient: 'from-amber-400 to-orange-500',
    prompt: 'Plan a 3-day itinerary for Goa on a budget',
  },
  {
    id: 'study',
    title: 'Study Assistant',
    description: 'Simplifies tough concepts and builds study plans.',
    icon: 'GraduationCap',
    gradient: 'from-emerald-400 to-teal-500',
    prompt: 'Explain quantum computing like I\'m 12',
  },
  {
    id: 'resume',
    title: 'Resume Review',
    description: 'Actionable feedback that makes your profile shine.',
    icon: 'FileText',
    gradient: 'from-pink-500 to-rose-500',
    prompt: 'Give me 5 tips to improve my resume',
  },
  {
    id: 'creative',
    title: 'Creative Writing',
    description: 'Poems, stories, scripts — imagination with zero limits.',
    icon: 'PenTool',
    gradient: 'from-indigo-400 to-violet-500',
    prompt: 'Write a short sci-fi story about a sentient chatbot',
  },
]

/** Language chips floating in the Language Cloud section. */
export const LANGUAGE_CLOUD: { text: string; code: string }[] = [
  { text: 'English', code: 'en' },
  { text: 'తెలుగు', code: 'te' },
  { text: 'हिंदी', code: 'hi' },
  { text: 'தமிழ்', code: 'ta' },
  { text: 'ಕನ್ನಡ', code: 'kn' },
  { text: 'മലയാളം', code: 'ml' },
  { text: 'বাংলা', code: 'bn' },
  { text: 'मराठी', code: 'mr' },
  { text: 'اردو', code: 'ur' },
  { text: 'Español', code: 'es' },
  { text: 'Français', code: 'fr' },
  { text: 'Deutsch', code: 'de' },
  { text: '日本語', code: 'ja' },
  { text: '中文', code: 'zh' },
  { text: '한국어', code: 'ko' },
  { text: 'Русский', code: 'ru' },
]
