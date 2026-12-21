import * as React from 'react'
import { useIsFinePointer, useReducedMotionPref } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tilt?: boolean
  maxTilt?: number
  spotlightColor?: string
}

/**
 * Pointer-tracking radial spotlight highlight with optional subtle 3D tilt (desktop only).
 * Uses only GPU-composited transforms and CSS custom properties — zero React re-renders per frame.
 */
export function SpotlightCard({
  children,
  className,
  tilt = false,
  maxTilt = 4,
  spotlightColor,
  style,
  ...props
}: SpotlightCardProps) {
  const cardRef = React.useRef<HTMLDivElement | null>(null)
  const isFine = useIsFinePointer()
  const reducedMotion = useReducedMotionPref()
  const interactive = isFine && !reducedMotion

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !cardRef.current) return
    const el = cardRef.current
    const rect = el.getBoundingClientRect()
    const px = event.clientX - rect.left
    const py = event.clientY - rect.top
    el.style.setProperty('--mx', `${px}px`)
    el.style.setProperty('--my', `${py}px`)
    el.style.setProperty('--spotlight-opacity', '1')

    if (tilt) {
      const rx = ((py / rect.height) - 0.5) * -maxTilt * 2
      const ry = ((px / rect.width) - 0.5) * maxTilt * 2
      el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
    }
  }

  const handlePointerLeave = () => {
    if (!cardRef.current) return
    const el = cardRef.current
    el.style.setProperty('--spotlight-opacity', '0')
    if (tilt) {
      el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)'
    }
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          '--mx': '50%',
          '--my': '50%',
          '--spotlight-opacity': '0',
          boxShadow: 'var(--shadow-card)',
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        'group relative overflow-hidden rounded-3xl border border-line bg-surface transition-[transform,border-color] duration-300 ease-out hover:border-line-strong',
        interactive && tilt && 'will-change-transform',
        className,
      )}
      {...props}
    >
      {interactive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: 'var(--spotlight-opacity)',
            background: `radial-gradient(420px circle at var(--mx) var(--my), ${
              spotlightColor ?? 'var(--spotlight-color)'
            }, transparent 68%)`,
          }}
        />
      )}
      {children}
    </div>
  )
}
