import type { LanguageInfo } from '../types'

/** Languages surfaced in the UI (chips, selector, cloud). */
export const LANGUAGES: LanguageInfo[] = [
  { code: 'en', native: 'English', name: 'English', flag: '🇬🇧' },
  { code: 'te', native: 'తెలుగు', name: 'Telugu', flag: '🇮🇳' },
  { code: 'hi', native: 'हिंदी', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ta', native: 'தமிழ்', name: 'Tamil', flag: '🇮🇳' },
  { code: 'kn', native: 'ಕನ್ನಡ', name: 'Kannada', flag: '🇮🇳' },
  { code: 'ml', native: 'മലയാളം', name: 'Malayalam', flag: '🇮🇳' },
  { code: 'bn', native: 'বাংলা', name: 'Bengali', flag: '🇮🇳' },
  { code: 'mr', native: 'मराठी', name: 'Marathi', flag: '🇮🇳' },
  { code: 'ur', native: 'اردو', name: 'Urdu', flag: '🇵🇰' },
  { code: 'es', native: 'Español', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', native: 'Français', name: 'French', flag: '🇫🇷' },
  { code: 'de', native: 'Deutsch', name: 'German', flag: '🇩🇪' },
  { code: 'ja', native: '日本語', name: 'Japanese', flag: '🇯🇵' },
  { code: 'zh', native: '中文', name: 'Chinese', flag: '🇨🇳' },
]

/** Order for the hero typing animation. */
export const TYPING_PHRASES = [
  'నువ్వు ఎలా ఉన్నావు?',
  'How are you?',
  'आप कैसे हैं?',
  'நீங்கள் எப்படி இருக்கிறீர்கள்?',
  'ನೀವು ಹೇಗಿದ್ದೀರಿ?',
  'എങ്ങനെ ഉണ്ട്?',
  'আপনি কেমন আছেন?',
  '¿Cómo estás?',
  'Comment ça va ?',
  'Wie geht es dir?',
  'お元気ですか？',
  '你好吗？',
]
