import { useCallback, useEffect, useState } from 'react'

interface SpeechSynthesisState {
  speaking: boolean
  supported: boolean
  speak: (text: string, lang?: string) => void
  cancel: () => void
}

/**
 * Web Speech API wrapper for text-to-speech (AI message narration).
 */
export function useSpeechSynthesis(): SpeechSynthesisState {
  const [speaking, setSpeaking] = useState(false)
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window

  const cancel = useCallback(() => {
    if (!supported) return
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [supported])

  const speak = useCallback(
    (text: string, lang?: string) => {
      if (!supported) return
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text.replace(/[`*_#>|]/g, ''))
      if (lang) utterance.lang = lang
      utterance.rate = 1
      utterance.pitch = 1
      utterance.onend = () => setSpeaking(false)
      utterance.onerror = () => setSpeaking(false)
      setSpeaking(true)
      window.speechSynthesis.speak(utterance)
    },
    [supported]
  )

  useEffect(() => () => cancel(), [cancel])

  return { speaking, supported, speak, cancel }
}
