import { useEffect, useState } from 'react'

/**
 * Types text out word-by-word with a natural rhythm.
 * Used for the hero multilingual typing effect.
 */
export function useTypingEffect(
  phrases: string[],
  typeSpeed = 70,
  deleteSpeed = 28,
  pause = 1700
) {
  const [phraseIndex, setPhraseIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = phrases[phraseIndex % phrases.length]
    let timeout: ReturnType<typeof setTimeout>

    if (!deleting && text === current) {
      timeout = setTimeout(() => setDeleting(true), pause)
    } else if (deleting && text === '') {
      setDeleting(false)
      setPhraseIndex((i) => (i + 1) % phrases.length)
    } else {
      timeout = setTimeout(
        () => {
          setText(
            deleting
              ? current.slice(0, text.length - 1)
              : current.slice(0, text.length + 1)
          )
        },
        deleting ? deleteSpeed : typeSpeed
      )
    }

    return () => clearTimeout(timeout)
  }, [text, deleting, phraseIndex, phrases, typeSpeed, deleteSpeed, pause])

  return text
}
