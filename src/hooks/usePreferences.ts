import { useCallback, useEffect, useState } from 'react'
import {
  playChaiPour,
  playClick,
  playThemeToDark,
  playThemeToLight,
  setSoundMuted,
} from '@/lib/sound'

export type EditorialTheme = 'paper' | 'desk'

const THEME_KEY = 'tk-editorial-theme'
const CHAI_KEY = 'tk-chai-stamp'
const SOUND_KEY = 'tk-sound-enabled'

export function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}

export function useIsFinePointer(): boolean {
  const [fine, setFine] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const onChange = (e: MediaQueryListEvent) => setFine(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return fine
}

function getInitialTheme(): EditorialTheme {
  if (typeof window === 'undefined') return 'paper'
  try {
    return window.localStorage.getItem(THEME_KEY) === 'desk' ? 'desk' : 'paper'
  } catch {
    return 'paper'
  }
}

function getInitialChai(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(CHAI_KEY) === 'on'
  } catch {
    return false
  }
}

function applyTheme(theme: EditorialTheme, chai: boolean) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.dataset.chai = chai ? 'on' : 'off'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    const color =
      theme === 'desk'
        ? chai
          ? '#1C1612'
          : '#191714'
        : chai
          ? '#F2E8D9'
          : '#F5F1E8'
    meta.setAttribute('content', color)
  }
}

export function useEditorialTheme() {
  const [theme, setTheme] = useState<EditorialTheme>(getInitialTheme)
  const [chaiMode, setChaiMode] = useState<boolean>(getInitialChai)

  useEffect(() => {
    applyTheme(theme, chaiMode)
    try {
      window.localStorage.setItem(THEME_KEY, theme)
      window.localStorage.setItem(CHAI_KEY, chaiMode ? 'on' : 'off')
    } catch {
      // Ignore storage errors
    }
  }, [theme, chaiMode])

  const toggleTheme = useCallback(
    (origin?: { clientX: number; clientY: number }) => {
      const next: EditorialTheme = theme === 'paper' ? 'desk' : 'paper'
      if (next === 'desk') playThemeToDark()
      else playThemeToLight()

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> }
      }

      if (!doc.startViewTransition || prefersReduced) {
        setTheme(next)
        return
      }

      const x = origin?.clientX ?? window.innerWidth - 52
      const y = origin?.clientY ?? 36
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      )

      const transition = doc.startViewTransition(() => {
        applyTheme(next, chaiMode)
        setTheme(next)
      })

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 540,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          )
        })
        .catch(() => {})
    },
    [theme, chaiMode],
  )

  const toggleChaiMode = useCallback(() => {
    playChaiPour()
    setChaiMode((prev) => !prev)
  }, [])

  return { theme, toggleTheme, chaiMode, setChaiMode, toggleChaiMode }
}

/** Sound foley strictly MUTED by default until user explicitly turns it on. */
export function useSoundPreference() {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      const saved = window.localStorage.getItem(SOUND_KEY) === 'on'
      setSoundMuted(!saved)
      return saved
    } catch {
      setSoundMuted(true)
      return false
    }
  })

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev
      setSoundMuted(!next)
      try {
        window.localStorage.setItem(SOUND_KEY, next ? 'on' : 'off')
      } catch {
        // Ignore storage errors
      }
      if (next) playClick()
      return next
    })
  }, [])

  return { soundEnabled, toggleSound }
}
