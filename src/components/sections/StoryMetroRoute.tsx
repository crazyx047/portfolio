import { useEffect, useRef, useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { motion, useScroll, useTransform } from 'motion/react'
import { Calendar, MapPin, Stamp, TrainFront } from 'lucide-react'
import { ROUTE_STATIONS, SKILL_SHELVES } from '@/data/portfolio'
import { useReducedMotionPref } from '@/hooks/usePreferences'
import { usePassport } from '@/context/contexts'
import { HandDrawnUnderline } from '@/components/TactilePrimitives'
import { playDrawerSlide } from '@/lib/sound'

export function StoryMetroRoute() {
  const routeRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const reduced = useReducedMotionPref()
  const { collectStamp, hasStamp } = usePassport()
  const [activeShelf, setActiveShelf] = useState(SKILL_SHELVES[0].id)

  const { scrollYProgress } = useScroll({
    target: routeRef,
    offset: ['start 78%', 'end 52%'],
  })
  const pathLength = useTransform(scrollYProgress, [0, 1], [0.06, 1])

  // Auto-stamp "Route Explorer" once the visitor scrolls into Experience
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
      { threshold: 0.35 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [collectStamp, hasStamp])

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="relative w-full px-4 py-20 sm:px-6 md:py-28 lg:px-8"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-tram">
              Chapter 02 · Transit Route &amp; Story
            </p>
            <h2
              id="story-heading"
              className="display-section mt-2 font-extrabold text-ink"
            >
              Four{' '}
              <span className="relative inline-block">
                <span className="serif-accent font-normal text-tram">stops</span>
                <HandDrawnUnderline color="var(--accent-secondary)" className="-mt-1" />
              </span>{' '}
              that shaped how I build.
            </h2>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border-[1.5px] border-ink bg-sand px-3.5 py-1.5 font-mono text-[11px] font-bold text-ink">
            <TrainFront className="h-3.5 w-3.5 text-vermilion" />
            MAKAUT → Ativitaa → DigiTech → TP
          </span>
        </div>

        {/* Scroll-Drawn Metro Route Timeline */}
        <div ref={routeRef} className="relative pl-10 sm:pl-14">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-[10px] top-4 h-[calc(100%-2rem)] w-6 overflow-visible sm:left-[18px]"
          >
            <line
              x1="12"
              y1="0"
              x2="12"
              y2="100"
              stroke="var(--border-ink)"
              strokeOpacity="0.22"
              strokeWidth="4"
              strokeDasharray="6 6"
              vectorEffect="non-scaling-stroke"
            />
            <motion.line
              x1="12"
              y1="0"
              x2="12"
              y2="100"
              stroke="var(--accent-primary)"
              strokeWidth="4.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={reduced ? { pathLength: 1 } : { pathLength }}
            />
          </svg>

          <div ref={triggerRef} className="space-y-8">
            {ROUTE_STATIONS.map((station, idx) => (
              <motion.article
                key={station.id}
                initial={reduced ? false : { opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                {/* Station Node Stamp */}
                <motion.span
                  aria-hidden="true"
                  initial={reduced ? { scale: 1 } : { scale: 0.4 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 0.1 }}
                  className={`absolute -left-10 top-7 flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink sm:-left-14 ${
                    station.current ? 'bg-vermilion' : 'bg-stock'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      station.current ? 'bg-[#FFFCF5]' : 'bg-tram'
                    }`}
                  />
                </motion.span>

                <div className="ink-card rounded-2xl p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-ink bg-sand px-2 py-0.5 font-mono text-[10px] font-bold text-ink">
                          {station.code}
                        </span>
                        <span
                          className={`rounded border border-ink px-2 py-0.5 font-mono text-[10px] font-bold ${
                            station.current
                              ? 'bg-vermilion text-[#FFFCF5]'
                              : 'bg-tram text-[#FFFCF5]'
                          }`}
                        >
                          {station.badge}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink">
                        {station.org}
                      </h3>
                      <p className="serif-accent mt-0.5 text-base text-ink-muted">
                        {station.role}
                      </p>
                    </div>

                    <div className="space-y-1 font-mono text-[11px] text-ink-muted sm:text-right">
                      <p className="inline-flex items-center gap-1.5 font-bold text-ink">
                        <Calendar className="h-3.5 w-3.5 text-vermilion" />
                        {station.period}
                      </p>
                      <p className="flex items-center gap-1.5 sm:justify-end">
                        <MapPin className="h-3 w-3" />
                        {station.location}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                    {station.summary}
                  </p>

                  <ul className="mt-5 space-y-2 border-t-[1.5px] border-dashed border-ink/30 pt-4 text-sm text-ink">
                    {station.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-ochre border border-ink" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {station.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-ink/45 bg-sand/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {station.id === 'teleperformance' && hasStamp('explorer') && (
                      <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-tram bg-tram/12 px-2.5 py-1 font-mono text-[10px] font-bold text-tram">
                        <Stamp className="h-3 w-3" />
                        ST-04 STAMPED
                      </span>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Physical Folder-Tab Skill Shelf */}
        <div className="mt-20">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-vermilion">
                Toolbox · Filed by Drawer
              </p>
              <h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                What’s actually on the workbench.
              </h3>
            </div>
          </div>

          <Tabs.Root
            value={activeShelf}
            onValueChange={(v) => {
              const idx = SKILL_SHELVES.findIndex((s) => s.id === v)
              playDrawerSlide(idx)
              setActiveShelf(v as typeof activeShelf)
            }}
          >
            <Tabs.List
              aria-label="Skill categories"
              className="flex flex-wrap gap-2"
            >
              {SKILL_SHELVES.map((shelf) => {
                const active = activeShelf === shelf.id
                return (
                  <Tabs.Trigger
                    key={shelf.id}
                    value={shelf.id}
                    className={`relative min-h-[44px] overflow-hidden rounded-t-xl border-[1.5px] border-b-0 border-ink px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      active ? 'bg-stock text-ink' : 'bg-sand text-ink-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="drawer-tab-bar"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-x-0 top-0 h-[4.5px] bg-vermilion"
                      />
                    )}
                    <span className="relative z-10">{shelf.tabLabel}</span>
                  </Tabs.Trigger>
                )
              })}
            </Tabs.List>

            {SKILL_SHELVES.map((shelf) => (
              <Tabs.Content
                key={shelf.id}
                value={shelf.id}
                className="ink-card rounded-b-2xl rounded-tr-2xl p-6 focus:outline-none sm:p-8"
              >
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div className="max-w-md">
                    <h4 className="font-display text-xl font-bold text-ink">
                      {shelf.headline}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {shelf.note}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 md:max-w-xl md:justify-end">
                    {shelf.items.map((item) => (
                      <span
                        key={item}
                        className="ink-btn-sm rounded-lg bg-sand px-3.5 py-2 font-mono text-xs font-bold text-ink"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </div>
      </div>
    </section>
  )
}
