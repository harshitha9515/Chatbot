import { useTypingEffect } from '../../hooks/useTypingEffect'

interface TypingTextProps {
  phrases: string[]
  className?: string
  typeSpeed?: number
  deleteSpeed?: number
  pause?: number
}

/** Multilingual hero typing effect with a glowing cursor. */
export function TypingText({
  phrases,
  className = '',
  typeSpeed = 70,
  deleteSpeed = 28,
  pause = 1700,
}: TypingTextProps) {
  const text = useTypingEffect(phrases, typeSpeed, deleteSpeed, pause)

  return (
    <span className={`inline-flex items-center font-semibold ${className}`}>
      <span className="text-gradient">{text}</span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-[1em] w-[3px] animate-pulse rounded-full bg-gradient-to-b from-violet-400 to-cyan-400"
      />
    </span>
  )
}
