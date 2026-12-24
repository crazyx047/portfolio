import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Calendar, MapPin } from 'lucide-react'
import { ROUTE_STATIONS, SKILL_SHELVES } from '@/data/portfolio'
import { useIsFinePointer, useIsLowPowerDevice, useReducedMotionPref } from '@/hooks/usePreferences'
import { usePassport } from '@/context/contexts'
import {
  ParallaxStage,
  TopographicLines,
  WireframePolyhedron,
} from '@/components/InteractiveUxEffects'
import { playAccordionSlide } from '@/lib/sound'

// Unified Infrared Thermal Capability Spines
const CAPABILITY_SPINES = [
  'linear-gradient(160deg, #E11D64 0%, #830E3C 100%)', // IR Crimson
  'linear-gradient(160deg, #6B21D9 0%, #370E7A 100%)', // Ultraviolet
  'linear-gradient(160deg, #FF5E1A 0%, #A32A00 100%)', // Thermal Ember
  'linear-gradient(160deg, #9D174D 0%, #4A0724 100%)', // Deep IR Rose
]

function ScrollBlurRow({
  children,
  reduced,
  lowPower,
}: {
  children: React.ReactNode
  reduced: boolean
  lowPower: boolean
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 98%', 'end 2%'],
  })
  const filter = useTransform(
    scrollYProgress,
    [0, 0.24, 0.72, 1],
    lowPower
      ? ['blur(5.5px)', 'blur(0px)', 'blur(0px)', 'blur(4.5px)']
      : ['blur(9px)', 'blur(0px)', 'blur(0px)', 'blur(7px)'],
  )
  const opacity = useTransform(scrollYProgress, [0, 0.22, 0.76, 1], [0.42, 1, 1, 0.52])
  const y = useTransform(scrollYProgress, [0, 0.26, 0.74, 1], [20, 0, 0, -14])

  if (reduced) return <div ref={ref}>{children}</div>
  return (
    <motion.div
      ref={ref}
      style={{ filter, opacity, y }}
      className="transform-gpu will-change-[filter,opacity,transform]"
    >
      {children}
    </motion.div>
  )
}

/**
 * Rebuilt Studio Experience Ledger & Capabilities Accordion
 * (Tuccio / Konrad / Onion editorial structure — ZERO train/station metaphors!)
 */
export function StoryMetroRoute() {
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const reduced = useReducedMotionPref()
  const lowPower = useIsLowPowerDevice()
  const fine = useIsFinePointer()
  const { collectStamp, hasStamp } = usePassport()
  const [activeShelf, setActiveShelf] = useState(SKILL_SHELVES[0].id)

  useEffect(() => {
    const el = triggerRef.current
    if (!el || hasStamp('explorer')) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          collectStamp('explorer')
          observer.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [collectStamp, hasStamp])

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="section-wash-canvas relative w-full overflow-x-clip border-t border-ink/25 px-4 py-20 sm:px-6 md:py-28 lg:px-8"
    >
      <TopographicLines />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Clean Swiss Studio Heading */}
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-ink/60 pb-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-black uppercase tracking-[0.24em] text-tram">
              02 / Practice &amp; Experience
            </p>
            <h2
              id="story-heading"
              className="display-section riso-offset mt-2 text-ink"
            >
              Where the{' '}
              <span className="serif-accent font-normal text-vermilion">
                craft
              </span>{' '}
              was built.
            </h2>
          </div>

          <WireframePolyhedron className="hidden h-[82px] w-[82px] sm:block" />
        </div>

        {/* Full-Width Hairline Architectural Experience Ledger (Zero Train Track!) */}
        <div ref={triggerRef} className="divide-y divide-ink/35 border-b border-ink/35">
          {ROUTE_STATIONS.map((entry, idx) => (
            <ScrollBlurRow key={entry.id} reduced={reduced} lowPower={lowPower}>
              <article className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:items-start md:gap-8">
                {/* Index Number + Period */}
                <div className="flex flex-row items-center justify-between gap-3 md:col-span-3 md:flex-col md:items-start md:justify-start">
                  <span className="font-display text-4xl font-black tracking-tighter text-vermilion sm:text-5xl">
                    0{idx + 1}
                  </span>
                  <div className="space-y-1 font-mono text-[11px] font-bold text-ink-muted">
                    <p className="inline-flex items-center gap-1.5 text-ink">
                      <Calendar className="h-3.5 w-3.5 text-tram" />
                      {entry.period}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3" />
                      {entry.location}
                    </p>
                  </div>
                </div>

                {/* Organization + Role + Summary */}
                <div className="md:col-span-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`emboss-plate rounded-md border border-ink px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider ${
                        entry.current
                          ? 'bg-vermilion text-white'
                          : 'bg-tram text-white'
                      }`}
                    >
                      {entry.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-black tracking-tight text-ink sm:text-3xl">
                    {entry.org}
                  </h3>
                  <p className="serif-accent mt-1 text-lg text-tram">
                    {entry.role}
                  </p>
                  <p className="mt-3 text-sm font-medium leading-relaxed text-ink-muted sm:text-[15px]">
                    {entry.summary}
                  </p>
                </div>

                {/* Key Highlights + Tags */}
                <div className="space-y-4 md:col-span-4">
                  <ul className="space-y-2.5 text-sm font-medium text-ink">
                    {entry.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-ochre" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="deboss-chip rounded-md border border-ink/35 bg-sand/75 px-2.5 py-0.5 font-mono text-[10px] font-black text-ink"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </ScrollBlurRow>
          ))}
        </div>

        {/* Slow, Sculptural Capabilities Image Accordion */}
        <div className="mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-black uppercase tracking-[0.22em] text-vermilion">
                Capabilities · Image Accordion
              </p>
              <h3 className="mt-1 font-display text-3xl font-black tracking-tight text-ink sm:text-4xl">
                Tools on the workbench.
              </h3>
            </div>
            <span className="font-mono text-[11px] font-black uppercase tracking-[0.16em] text-ink-muted">
              {fine ? 'Hover to unfurl' : 'Tap to unfurl'}
            </span>
          </div>

          <div
            aria-label="Capabilities accordion"
            className="flex flex-col gap-3 md:min-h-[285px] md:flex-row md:items-stretch"
          >
            {SKILL_SHELVES.map((shelf, idx) => {
              const isOpen = activeShelf === shelf.id
              const bg = CAPABILITY_SPINES[idx % CAPABILITY_SPINES.length]

              if (isOpen) {
                return (
                  <motion.div
                    key={shelf.id}
                    layout="size"
                    transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
                    className="min-w-0 flex-[4.6]"
                  >
                    <ParallaxStage maxTilt={6}>
                      <motion.div
                        key={`cap-open-${shelf.id}`}
                        initial={
                          reduced
                            ? false
                            : { opacity: 0, filter: 'blur(12px)', scale: 0.985 }
                        }
                        animate={{
                          opacity: 1,
                          filter: 'blur(0px)',
                          scale: 1,
                        }}
                        transition={{
                          duration: 0.78,
                          delay: 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{ transformStyle: 'preserve-3d' }}
                        className="accordion-recessed emboss-all-text relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-2xl p-6 sm:p-8"
                      >
                        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                          <div className="max-w-md" style={{ transform: 'translateZ(18px)' }}>
                            <span className="inline-block rounded-md border border-ink bg-vermilion px-2.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider text-white">
                              0{idx + 1} · {shelf.tabLabel}
                            </span>
                            <h4 className="emboss-text mt-3 font-display text-2xl font-black text-ink">
                              {shelf.headline}
                            </h4>
                            <p className="emboss-text mt-2 text-sm font-medium leading-relaxed text-ink-muted">
                              {shelf.note}
                            </p>
                          </div>

                          <div
                            className="flex flex-wrap gap-2.5 md:max-w-md md:justify-end"
                            style={{ transform: 'translateZ(24px)' }}
                          >
                            {shelf.items.map((item, sIdx) => (
                              <motion.span
                                key={item}
                                initial={reduced ? false : { opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  delay: 0.2 + sIdx * 0.055,
                                  duration: 0.4,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className="deboss-chip rounded-lg border border-ink/40 bg-sand px-3.5 py-2 font-mono text-xs font-black text-ink"
                              >
                                {item}
                              </motion.span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    </ParallaxStage>
                  </motion.div>
                )
              }

              return (
                <motion.button
                  key={shelf.id}
                  type="button"
                  whileHover={reduced ? undefined : { y: -8, scale: 1.03 }}
                  whileTap={reduced ? undefined : { scale: 0.96 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  aria-label={`Open capability: ${shelf.tabLabel}`}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover: hover)').matches) {
                      playAccordionSlide(idx, 'toolbox')
                      setActiveShelf(shelf.id)
                    }
                  }}
                  onClick={() => {
                    playAccordionSlide(idx, 'toolbox')
                    setActiveShelf(shelf.id)
                  }}
                  style={{ background: bg }}
                  className="outline-flat flex min-h-[58px] flex-1 items-center justify-between gap-3 overflow-hidden rounded-2xl px-4 py-3 text-white cursor-pointer md:min-w-[74px] md:max-w-[90px] md:flex-col md:justify-between md:px-2 md:py-5"
                >
                  <span className="inline-flex shrink-0 items-center justify-center rounded-md border border-white/50 bg-black/25 px-2 py-0.5 font-mono text-[10px] font-black">
                    0{idx + 1}
                  </span>
                  <span className="font-display text-sm font-black tracking-tight md:[writing-mode:vertical-rl] md:rotate-180 md:text-[15px]">
                    {shelf.tabLabel}
                  </span>
                  <span className="font-mono text-[10px] font-bold opacity-85 md:hidden">
                    {shelf.items.length} tools
                  </span>
                </motion.button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
