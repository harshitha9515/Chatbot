import { useEffect, type ReactNode } from 'react'
import { useChatStore } from '../../store/chatStore'
import type { ThemeMode } from '../../types'

/** Maps a theme mode to accent hue-shifts for the CSS cascade. */
const THEME_ATTRS: Record<ThemeMode, Record<string, string>> = {
  dark: { 'data-theme': 'dark' },
  neon: { 'data-theme': 'neon' },
}

/**
 * Applies the selected theme to the document root and keeps
 * the `dark` Tailwind class in sync (dark is the default).
 * PolyMind is dark-first: only dark and neon variants exist.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useChatStore((s) => s.theme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.classList.remove('light')
    root.classList.toggle('neon', theme === 'neon')
    const attrs = THEME_ATTRS[theme] ?? THEME_ATTRS.dark
    for (const [k, v] of Object.entries(attrs)) root.setAttribute(k, v)
  }, [theme])

  return <>{children}</>
}
