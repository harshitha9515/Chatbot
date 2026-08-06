import { useEffect, useState } from 'react'

/** Reactive media query hook (e.g. detects mobile breakpoints). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    const mql = window.matchMedia(query)
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches)
    setMatches(mql.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [query])

  return matches
}

/** True when the viewport is small (mobile). */
export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 768px)')
}

/** True when the viewport is medium (tablet) or larger. */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 1024px)')
}
