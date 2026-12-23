import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  initSoundAutoUnlock,
  playChaiPour,
  playClick,
  playThemeToDark,
  playThemeToLight,
  setSoundMuted,
} from '@/lib/sound'

export type EditorialTheme = 'paper' | 'desk'

const THEME_KEY = 'tk-editorial-theme'
const LEGACY_SOUND_KEY = 'tk-sound-enabled'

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

export function useIsLowPowerDevice(): boolean {
  const [lowPower, setLowPower] = useState(() => {
    if (typeof window === 'undefined') return false
    const nav = navigator as Navigator & { deviceMemory?: number }
    const cores = nav.hardwareConcurrency ?? 8
    const mem = nav.deviceMemory ?? 8
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
    return coarse || window.innerWidth < 768 || cores <= 4 || mem <= 4
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const check = () => {
      const nav = navigator as Navigator & { deviceMemory?: number }
      const cores = nav.hardwareConcurrency ?? 8
      const mem = nav.deviceMemory ?? 8
      const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
      setLowPower(coarse || window.innerWidth < 768 || cores <= 4 || mem <= 4)
    }
    window.addEventListener('resize', check, { passive: true })
    return () => window.removeEventListener('resize', check)
  }, [])

  return lowPower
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
  // Starts fresh on every page reload along with the Transit Pass
  return false
}

function applyTheme(theme: EditorialTheme, chai: boolean) {
  const root = document.documentElement
  const isDark = theme === 'desk'
  const bg = isDark
    ? chai
      ? '#140608'
      : '#07020B'
    : chai
      ? '#FFF4EF'
      : '#FAF7FA'
  const fg = isDark ? '#FCF7FA' : '#120716'

  root.dataset.theme = theme
  root.dataset.chai = chai ? 'on' : 'off'
  root.classList.toggle('dark', isDark)
  // Official CSS Color Adjustment Level 1 opt-out: prevents Vivo Browser / Android Chrome Force Dark
  // from auto-inverting Light mode into Dark mode!
  root.style.colorScheme = isDark ? 'only dark' : 'only light'
  root.style.backgroundColor = bg
  root.style.color = fg
  if (document.body) {
    document.body.style.backgroundColor = bg
    document.body.style.color = fg
  }

  const schemeMeta = document.querySelector('meta[name="color-scheme"]')
  if (schemeMeta) {
    schemeMeta.setAttribute('content', isDark ? 'only dark' : 'only light')
  }

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', bg)
  }
}

export function useEditorialTheme() {
  const [theme, setTheme] = useState<EditorialTheme>(getInitialTheme)
  const [chaiMode, setChaiMode] = useState<boolean>(getInitialChai)

  useEffect(() => {
    applyTheme(theme, chaiMode)
    try {
      window.localStorage.setItem(THEME_KEY, theme)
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
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>
          finished: Promise<void>
        }
      }

      if (!doc.startViewTransition || prefersReduced) {
        setTheme(next)
        return
      }

      const vw = document.documentElement.clientWidth || window.innerWidth
      const vh = window.innerHeight
      const x = Math.max(0, Math.min(vw, origin?.clientX ?? vw - 52))
      const y = Math.max(0, Math.min(vh, origin?.clientY ?? 36))
      // Add a tight 24px corner margin so the circle clears the farthest left corner cleanly
      // without wasting animation time in invisible off-screen space.
      const endRadius =
        Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 24

      document.documentElement.dataset.vt = 'on'
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          applyTheme(next, chaiMode)
          setTheme(next)
        })
      })

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`,
                `circle(${endRadius.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`,
              ],
            },
            {
              duration: 540,
              easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
              fill: 'forwards',
              pseudoElement: '::view-transition-new(root)',
            },
          )
        })
        .catch(() => {})

      transition.finished
        .finally(() => {
          delete document.documentElement.dataset.vt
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

/** Sound foley strictly resets to MUTED on every page reload. */
export function useSoundPreference() {
  const [soundEnabled, setSoundEnabled] = useState(false)

  useEffect(() => {
    setSoundMuted(true)
    try {
      window.localStorage.removeItem(LEGACY_SOUND_KEY)
    } catch {
      // Ignore storage errors
    }
    const cleanup = initSoundAutoUnlock()
    return cleanup
  }, [])

  useEffect(() => {
    setSoundMuted(!soundEnabled)
  }, [soundEnabled])

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev
      setSoundMuted(!next)
      if (next) playClick()
      return next
    })
  }, [])

  return { soundEnabled, toggleSound }
}
