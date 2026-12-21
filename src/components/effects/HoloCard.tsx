import * as React from 'react'
import { useIsFinePointer, useReducedMotionPref } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

interface HoloCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

/**
 * React Bits-inspired holographic sheen tilt card reserved for the flagship SleepPin showcase.
 */
export function HoloCard({ children, className, style, ...props }: HoloCardProps) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const isFine = useIsFinePointer()
  const reducedMotion = useReducedMotionPref()
  const interactive = isFine && !reducedMotion

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !ref.current) return
    const el = ref.current
    const rect = el.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    const rx = (y - 0.5) * -7
    const ry = (x - 0.5) * 7
    el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
    el.style.setProperty('--holo-x', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--holo-y', `${(y * 100).toFixed(1)}%`)
    el.style.setProperty('--holo-opacity', '1')
  }

  const handleLeave = () => {
    if (!ref.current) return
    const el = ref.current
    el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)'
    el.style.setProperty('--holo-opacity', '0')
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={
        {
          '--holo-x': '50%',
          '--holo-y': '50%',
          '--holo-opacity': '0',
          boxShadow: 'var(--shadow-card)',
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        'relative overflow-hidden rounded-3xl border border-accent/25 bg-surface transition-[transform,border-color] duration-300 ease-out hover:border-accent/55',
        interactive && 'will-change-transform',
        className,
      )}
      {...props}
    >
      {interactive && (
        <>
          <div
            aria-hidden="true"
            className="holo-sheen pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
            style={{
              opacity: 'calc(var(--holo-opacity) * 0.75)',
              backgroundPosition: 'var(--holo-x) var(--holo-y)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            style={{
              opacity: 'var(--holo-opacity)',
              background:
                'radial-gradient(520px circle at var(--holo-x) var(--holo-y), var(--accent-glow), transparent 62%)',
            }}
          />
        </>
      )}
      {children}
    </div>
  )
}
