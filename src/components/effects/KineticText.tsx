import { motion } from 'motion/react'
import { useReducedMotionPref } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

interface KineticTextProps {
  lines: readonly string[]
  className?: string
}

/**
 * Masked line-by-line reveal completing well under 0.9s without hiding LCP.
 */
export function KineticText({ lines, className }: KineticTextProps) {
  const reducedMotion = useReducedMotionPref()

  if (reducedMotion) {
    return (
      <h1
        className={`text-hero-display ${cn('font-semibold tracking-tight text-ink', className)}`}
      >
        {lines.map((line, idx) => (
          <span key={line} className={cn('block', idx === 1 && 'text-accent')}>
            {line}
          </span>
        ))}
      </h1>
    )
  }

  return (
    <h1
      className={`text-hero-display ${cn('font-semibold tracking-tight text-ink', className)}`}
    >
      {lines.map((line, idx) => (
        <span key={line} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className={cn(
              'block will-change-transform',
              idx === 1 && 'bg-gradient-to-r from-accent via-sky-400 to-accent bg-clip-text text-transparent dark:from-teal-300 dark:via-cyan-300 dark:to-teal-200',
            )}
            initial={{ y: '105%', opacity: 0.001 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.68,
              delay: 0.08 + idx * 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </h1>
  )
}
