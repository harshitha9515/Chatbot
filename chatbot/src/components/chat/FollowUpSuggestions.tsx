import { motion } from 'framer-motion'
import { Lightbulb } from 'lucide-react'

/** Per-language follow-up questions. */
const GENERIC: Record<string, string[]> = {
  en: ['Tell me more about this', 'Give me a simple example', 'Summarize the key points'],
  te: ['దీని గురించి మరింత చెప్పండి', 'ఒక సరళమైన ఉదాహరణ ఇవ్వండి', 'ముఖ్యాంశాలను సంగ్రహించండి'],
  hi: ['इसके बारे में और बताएं', 'एक आसान उदाहरण दें', 'मुख्य बिंदु बताएं'],
  ta: ['இதைப் பற்றி மேலும் சொல்லுங்கள்', 'ஒரு எளிய உதாரணம் கொடுங்கள்', 'முக்கிய குறிப்புகளை சொல்லுங்கள்'],
  kn: ['ಇದರ ಬಗ್ಗೆ ಇನ್ನಷ್ಟು ಹೇಳಿ', 'ಒಂದು ಸರಳ ಉದಾಹರಣೆ ನೀಡಿ', 'ಮುಖ್ಯ ಅಂಶಗಳನ್ನು ಹೇಳಿ'],
  ml: ['ഇതിനെക്കുറിച്ച് കൂടുതൽ പറയൂ', 'ഒരു ലളിത ഉദാഹരണം തരൂ', 'പ്രധാന കാര്യങ്ങൾ പറയൂ'],
  bn: ['এই সম্পর্কে আরও বলুন', 'একটি সহজ উদাহরণ দিন', 'মূল বিষয়গুলো বলুন'],
  mr: ['याबद्दल आणखी सांगा', 'एक सोपे उदाहरण द्या', 'मुख्य मुद्दे सांगा'],
  ur: ['اس کے بارے میں مزید بتائیں', 'ایک آسان مثال دیں', 'اہم نکات بتائیں'],
  es: ['Cuéntame más sobre esto', 'Dame un ejemplo sencillo', 'Resume los puntos clave'],
  fr: ['Dis-m\'en plus à ce sujet', 'Donne un exemple simple', 'Résume les points clés'],
  de: ['Erzähl mir mehr darüber', 'Gib ein einfaches Beispiel', 'Fasse die wichtigsten Punkte zusammen'],
}

/** Follow-ups shown when the answer contains code. */
const CODE: Record<string, string[]> = {
  en: ['Explain this code step by step', 'Optimize it for performance', 'Rewrite this in JavaScript'],
  te: ['ఈ కోడ్ ని step-by-step వివరించండి', 'performance కోసం optimize చేయండి', 'JavaScript లో rewrite చేయండి'],
  hi: ['इस कोड को step-by-step समझाएं', 'performance के लिए optimize करें', 'JavaScript में rewrite करें'],
  ta: ['இந்த குறியீட்டை step-by-step விளக்குங்கள்', 'performance க்கு optimize செய்யுங்கள்', 'JavaScript இல் rewrite செய்யுங்கள்'],
  kn: ['ಈ code ಅನ್ನು step-by-step ವಿವರಿಸಿ', 'performance ಗಾಗಿ optimize ಮಾಡಿ', 'JavaScript ನಲ್ಲಿ rewrite ಮಾಡಿ'],
  ml: ['ഈ code step-by-step വിശദീകരിക്കൂ', 'performance-നായി optimize ചെയ്യൂ', 'JavaScript-ൽ rewrite ചെയ്യൂ'],
  bn: ['এই কোডটি step-by-step ব্যাখ্যা করুন', 'performance এর জন্য optimize করুন', 'JavaScript এ rewrite করুন'],
  mr: ['हे कोड step-by-step समजावून सांगा', 'performance साठी optimize करा', 'JavaScript मध्ये rewrite करा'],
  es: ['Explica este código paso a paso', 'Optimízalo para rendimiento', 'Reescríbelo en JavaScript'],
  fr: ['Explique ce code étape par étape', 'Optimise-le', 'Réécris-le en JavaScript'],
  de: ['Erkläre diesen Code Schritt für Schritt', 'Optimiere ihn für Performance', 'Schreibe ihn in JavaScript neu'],
}

interface FollowUpSuggestionsProps {
  content: string
  language: string
  onPick: (text: string) => void
}

/** Interactive quick-reply chips shown under the latest AI message. */
export function FollowUpSuggestions({ content, language, onPick }: FollowUpSuggestionsProps) {
  const hasCode = content.includes('```')
  const list = (hasCode ? CODE : GENERIC)[language] ?? GENERIC.en

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, type: 'spring', stiffness: 260, damping: 20 }}
      className="flex flex-wrap items-center gap-2 pl-12"
    >
      <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-white/30">
        <Lightbulb size={11} className="text-amber-300" />
        Try asking
      </span>
      {list.map((q) => (
        <button
          key={q}
          onClick={() => onPick(q)}
          className="glass rounded-full px-3 py-1.5 text-[11px] font-medium text-white/65 transition-all hover:-translate-y-0.5 hover:border-violet-400/50 hover:text-white active:scale-95"
        >
          {q}
        </button>
      ))}
    </motion.div>
  )
}
