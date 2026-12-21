import { useEffect, useRef, type ReactNode } from 'react'
import { ReactLenis, type LenisRef } from 'lenis/react'
import { cancelFrame, frame } from 'motion/react'
import { useReducedMotionPref } from '@/hooks/useReducedMotion'

interface SmoothScrollProps {
  children: ReactNode
}

/**
 * Single rAF loop architecture:
 * `<ReactLenis root options={{ autoRaf: false }}>` driven strictly by Motion's
 * `frame.update()` so scroll-linked transforms remain frame-locked with zero duplicate loops.
 * Automatically disabled when `prefers-reduced-motion: reduce` is active.
 */
export function SmoothScroll({ children }: SmoothScrollProps) {
  const lenisRef = useRef<LenisRef | null>(null)
  const reducedMotion = useReducedMotionPref()

  useEffect(() => {
    if (reducedMotion) return

    function update(data: { timestamp: number }) {
      lenisRef.current?.lenis?.raf(data.timestamp)
    }

    frame.update(update, true)

    return () => {
      cancelFrame(update)
    }
  }, [reducedMotion])

  if (reducedMotion) {
    return <>{children}</>
  }

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{
        autoRaf: false,
        lerp: 0.09,
        duration: 1.05,
        smoothWheel: true,
        syncTouch: false,
      }}
    >
      {children}
    </ReactLenis>
  )
}
