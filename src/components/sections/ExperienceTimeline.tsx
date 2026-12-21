import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Briefcase, Calendar, MapPin } from 'lucide-react'
import { EXPERIENCE_ITEMS } from '@/data/portfolio'
import { useReducedMotionPref } from '@/hooks/useReducedMotion'
import { SpotlightCard } from '@/components/effects/SpotlightCard'
import { Badge } from '@/components/ui/Badge'

export function ExperienceTimeline() {
  const timelineRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = useReducedMotionPref()

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 55%'],
  })

  const pathLength = useTransform(scrollYProgress, [0, 1], [0.05, 1])

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative px-4 py-20 sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 max-w-2xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            02 / Experience
          </p>
          <h2
            id="experience-heading"
            className="text-section-display mt-3 font-semibold text-ink"
          >
            Hands-on roles across operations &amp; paid growth.
          </h2>
        </motion.div>

        {/* Scroll-drawn SVG Timeline */}
        <div ref={timelineRef} className="relative pl-8 sm:pl-12">
          {/* Background guide SVG track */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-[11px] top-3 h-[calc(100%-1.5rem)] w-4 overflow-visible sm:left-[15px]"
            viewBox="0 0 16 100"
            preserveAspectRatio="none"
          >
            <line
              x1="8"
              y1="0"
              x2="8"
              y2="100"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            <motion.line
              x1="8"
              y1="0"
              x2="8"
              y2="100"
              stroke="var(--accent-primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={reducedMotion ? { pathLength: 1 } : { pathLength }}
            />
          </svg>

          <div className="space-y-6 md:space-y-8">
            {EXPERIENCE_ITEMS.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative"
              >
                {/* Node dot */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-8 top-8 flex h-6 w-6 items-center justify-center rounded-full border sm:-left-12 ${
                    item.current
                      ? 'border-accent/60 bg-canvas shadow-[0_0_0_4px_var(--accent-soft)]'
                      : 'border-line-strong bg-canvas'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      item.current ? 'bg-accent' : 'bg-ink-faint'
                    }`}
                  />
                </span>

                <SpotlightCard className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-semibold tracking-tight text-ink">
                          {item.company}
                        </h3>
                        <Badge variant={item.current ? 'accent' : 'default'}>
                          {item.employmentType}
                        </Badge>
                      </div>
                      {item.role && (
                        <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-ink-muted">
                          <Briefcase className="h-3.5 w-3.5 shrink-0 text-accent" />
                          <span>{item.role}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-start gap-1 text-xs text-ink-muted sm:items-end">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink">
                        <Calendar className="h-3.5 w-3.5 text-accent" />
                        {item.period}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-faint">
                        <MapPin className="h-3 w-3" />
                        {item.location}
                      </span>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-ink-muted">
                    {item.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
                    {item.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-muted"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <Badge key={tag} className="font-mono text-[11px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
