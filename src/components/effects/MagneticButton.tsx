import * as React from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { useIsFinePointer, useReducedMotionPref } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

interface MagneticButtonProps {
  children: React.ReactNode
  className?: string
  strength?: number
}

/**
 * Subtle magnetic cursor pull on desktop fine-pointer devices only.
 * Cleanly becomes a static wrapper on touch screens and reduced-motion.
 */
export function MagneticButton({
  children,
  className,
  strength = 0.24,
}: MagneticButtonProps) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const isFine = useIsFinePointer()
  const reducedMotion = useReducedMotionPref()
  const enabled = isFine && !reducedMotion

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 320, damping: 24, mass: 0.4 })
  const springY = useSpring(y, { stiffness: 320, damping: 24, mass: 0.4 })

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    x.set(dx * strength)
    y.set(dy * strength)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  if (!enabled) {
    return <div className={cn('inline-flex', className)}>{children}</div>
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={cn('inline-flex will-change-transform', className)}
    >
      {children}
    </motion.div>
  )
}
