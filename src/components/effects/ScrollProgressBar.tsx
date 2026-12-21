import { motion, useScroll, useSpring } from 'motion/react'
import { useReducedMotionPref } from '@/hooks/useReducedMotion'

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const reducedMotion = useReducedMotionPref()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  })

  if (reducedMotion) return null

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-accent via-sky-400 to-accent will-change-transform"
      style={{ scaleX }}
    />
  )
}
