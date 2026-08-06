import { useCallback, useEffect, useRef, useState } from 'react'

interface SpeechRecognitionResult {
  listening: boolean
  supported: boolean
  transcript: string
  start: () => void
  stop: () => void
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}

/**
 * Web Speech API wrapper for voice input.
 * Falls back gracefully when the browser doesn't support it.
 */
export function useSpeechRecognition(onResult?: (transcript: string) => void): SpeechRecognitionResult {
  const [listening, setListening] = useState(false)
  const [supported] = useState(
    () =>
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  )
  const [transcript, setTranscript] = useState('')
  const recognitionRef = useRef<any>(null)
  const onResultRef = useRef(onResult)
  onResultRef.current = onResult

  useEffect(() => {
    if (!supported) return
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const rec = new SpeechRecognitionCtor()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-IN'

    rec.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = ''
      for (let i = event.results.length - 1; i >= 0; i--) {
        const result = event.results[i]
        const item = result[0]
        if (result && item) {
          interim = item.transcript
          break
        }
      }
      setTranscript(interim)
      onResultRef.current?.(interim)
    }

    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)

    recognitionRef.current = rec
    return () => {
      rec.onresult = null
      rec.onend = null
      rec.onerror = null
      rec.stop()
    }
  }, [supported])

  const start = useCallback(() => {
    if (!recognitionRef.current) return
    setTranscript('')
    recognitionRef.current.start()
    setListening(true)
  }, [])

  const stop = useCallback(() => {
    if (!recognitionRef.current) return
    recognitionRef.current.stop()
    setListening(false)
  }, [])

  return { listening, supported, transcript, start, stop }
}
