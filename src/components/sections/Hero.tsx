import { lazy, Suspense, useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowDown, ArrowUpRight, Mail, MapPin, Sparkles } from 'lucide-react'
import { SITE_CONFIG, type SectionId } from '@/data/portfolio'
import type { Theme } from '@/hooks/useTheme'
import { useReducedMotionPref } from '@/hooks/useReducedMotion'
import { KineticText } from '@/components/effects/KineticText'
import { MagneticButton } from '@/components/effects/MagneticButton'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

const LazyAuroraBackdrop = lazy(() =>
  import('@/components/effects/AuroraBackdrop').then((m) => ({
    default: m.AuroraBackdrop,
  })),
)

interface HeroProps {
  theme: Theme
  onNavigate: (id: SectionId) => void
  onOpenCommand: () => void
}

export function Hero({ theme, onNavigate, onOpenCommand }: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const reducedMotion = useReducedMotionPref()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 72])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0])

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Introduction"
      className="relative flex min-h-[100dvh] w-full items-center overflow-x-clip overflow-y-clip px-4 pb-16 pt-28 sm:px-6 md:pt-32"
    >
      {/* Lazy-loaded WebGL / CSS Aurora backdrop */}
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-canvas"
          />
        }
      >
        <LazyAuroraBackdrop theme={theme} />
      </Suspense>

      {/* Architectural grid fade mask */}
      <div
        aria-hidden="true"
        className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-[0.38] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_38%,#000_25%,transparent_80%)]"
      />
      <div aria-hidden="true" className="noise-overlay pointer-events-none absolute inset-0" />

      {/* Main Hero Foreground */}
      <motion.div
        style={reducedMotion ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-6xl will-change-transform"
      >
        <div className="max-w-4xl">
          {/* Status / Identity Pill */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 flex flex-wrap items-center gap-2.5"
          >
            <Badge variant="accent" className="gap-2 py-1.5 pl-2.5 pr-3 font-mono text-[11px]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-live opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-status-live" />
              </span>
              {SITE_CONFIG.availabilityLabel}
            </Badge>
            <Badge className="gap-1.5 py-1.5 font-mono text-[11px]">
              <MapPin className="h-3 w-3 text-accent" />
              {SITE_CONFIG.shortLocation}
            </Badge>
            <Badge className="py-1.5 font-mono text-[11px]">
              {SITE_CONFIG.degreeBadge}
            </Badge>
          </motion.div>

          {/* Masked Kinetic Display Headline */}
          <KineticText lines={SITE_CONFIG.heroTitleLines} />

          {/* Positioning Subcopy */}
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg"
          >
            <span className="font-medium text-ink">{SITE_CONFIG.name}</span> —{' '}
            {SITE_CONFIG.heroDescription}
          </motion.p>

          {/* Primary CTAs with desktop Magnetic spring */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <MagneticButton>
              <Button
                size="lg"
                onClick={() => onNavigate('projects')}
                className="group"
              >
                Explore Selected Work
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Button>
            </MagneticButton>

            <MagneticButton strength={0.18}>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onNavigate('contact')}
              >
                <Mail className="h-4 w-4 text-accent" />
                Get in Touch
              </Button>
            </MagneticButton>

            <button
              type="button"
              onClick={onOpenCommand}
              className="hidden min-h-[44px] items-center gap-2 rounded-full px-3 font-mono text-xs text-ink-muted transition-colors hover:text-ink sm:inline-flex cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Press{' '}
              <kbd className="rounded-md border border-line-strong bg-elevated px-1.5 py-0.5 text-[10px] text-ink">
                ⌘K
              </kbd>{' '}
              to jump
            </button>
          </motion.div>

          {/* Grounded discipline strip (no fabricated metrics) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-14 grid max-w-2xl grid-cols-2 gap-4 border-t border-line pt-6 sm:grid-cols-3 sm:gap-6"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                Focus
              </p>
              <p className="mt-1 text-sm font-medium text-ink">
                Web &amp; Android Utilities
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                Growth
              </p>
              <p className="mt-1 text-sm font-medium text-ink">
                Google Ads &amp; Audits
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                Education
              </p>
              <p className="mt-1 text-sm font-medium text-ink">
                SVIMS · MAKAUT
              </p>
            </div>
          </motion.div>
        </div>

        {/* Scroll down anchor cue */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.72, duration: 0.5 }}
          className="mt-12 flex items-center justify-between md:mt-16"
        >
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('about')
            }}
            className="group inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase tracking-widest text-ink-muted transition-colors hover:text-accent"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface/60 transition-transform duration-300 group-hover:translate-y-0.5 group-hover:border-accent/40">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
            Scroll to explore
          </a>

          <span className="hidden font-mono text-[11px] text-ink-faint sm:inline">
            {SITE_CONFIG.coordinates}
          </span>
        </motion.div>
      </motion.div>

      {/* Subtle bottom fade into canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-canvas to-transparent"
      />
    </section>
  )
}
