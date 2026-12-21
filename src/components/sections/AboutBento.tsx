import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import {
  Clock,
  GraduationCap,
  Layers,
  MapPin,
  Smartphone,
  Sparkles,
  TrendingUp,
  Code2,
} from 'lucide-react'
import {
  ABOUT_CONTENT,
  SITE_CONFIG,
  SKILL_GROUPS,
  type SkillGroup,
} from '@/data/portfolio'
import { useReducedMotionPref } from '@/hooks/useReducedMotion'
import { SpotlightCard } from '@/components/effects/SpotlightCard'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

function LiveKolkataClock() {
  const [timeText, setTimeText] = useState('')
  const [dateText, setDateText] = useState('')

  useEffect(() => {
    const format = () => {
      const now = new Date()
      setTimeText(
        new Intl.DateTimeFormat('en-IN', {
          timeZone: SITE_CONFIG.timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(now),
      )
      setDateText(
        new Intl.DateTimeFormat('en-IN', {
          timeZone: SITE_CONFIG.timezone,
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }).format(now),
      )
    }

    format()
    const timer = window.setInterval(format, 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-subtle px-3.5 py-2.5">
      <div className="flex items-center gap-2 text-xs text-ink-muted">
        <Clock className="h-3.5 w-3.5 text-accent" />
        <span className="font-mono uppercase tracking-wider text-[11px]">IST · Kolkata</span>
      </div>
      <div className="text-right">
        <p className="font-mono text-sm font-medium tabular-nums text-ink">
          {timeText || '--:--:--'}
        </p>
        <p className="font-mono text-[10px] text-ink-faint">{dateText}</p>
      </div>
    </div>
  )
}

const GROUP_ICONS: Record<SkillGroup['id'], typeof Code2> = {
  web: Code2,
  mobile: Smartphone,
  marketing: TrendingUp,
  ai: Sparkles,
}

export function AboutBento() {
  const [activeSkillGroup, setActiveSkillGroup] = useState<SkillGroup['id'] | 'all'>('all')
  const reducedMotion = useReducedMotionPref()

  const rowOneSkills = [...SKILL_GROUPS[0].items, ...SKILL_GROUPS[1].items]
  const rowTwoSkills = [...SKILL_GROUPS[2].items, ...SKILL_GROUPS[3].items]

  const selectedGroup =
    activeSkillGroup === 'all'
      ? null
      : SKILL_GROUPS.find((group) => group.id === activeSkillGroup) ?? null

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative px-4 py-20 sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Heading */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 max-w-2xl md:mb-12"
        >
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            01 / About
          </p>
          <h2
            id="about-heading"
            className="text-section-display mt-3 font-semibold text-ink"
          >
            {ABOUT_CONTENT.bioTitle}
          </h2>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
          {/* Intro + Live Kolkata IST Clock */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-7"
          >
            <SpotlightCard className="flex h-full flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="outline" className="font-mono text-[11px]">
                    <MapPin className="h-3 w-3 text-accent" />
                    {SITE_CONFIG.location}
                  </Badge>
                  <span className="font-mono text-[11px] text-ink-faint">
                    {SITE_CONFIG.coordinates}
                  </span>
                </div>

                <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                  {ABOUT_CONTENT.bioParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                <LiveKolkataClock />
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Currently Building: SleepPin */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-5"
          >
            <SpotlightCard
              tilt
              maxTilt={3}
              className="flex h-full flex-col justify-between border-accent/20 p-6 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="status" className="gap-2 py-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-status-live" />
                    {ABOUT_CONTENT.currentlyBuilding.status}
                  </Badge>
                  <span className="font-mono text-[11px] text-ink-faint">
                    {ABOUT_CONTENT.currentlyBuilding.platform}
                  </span>
                </div>

                <h3 className="mt-5 flex items-center gap-2.5 text-xl font-semibold tracking-tight text-ink">
                  <Smartphone className="h-5 w-5 text-accent" />
                  Currently Building: {ABOUT_CONTENT.currentlyBuilding.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {ABOUT_CONTENT.currentlyBuilding.summary}
                </p>
              </div>

              <ul className="mt-6 space-y-2.5 border-t border-line pt-5">
                {ABOUT_CONTENT.currentlyBuilding.milestones.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </motion.div>

          {/* Education Card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-5"
          >
            <SpotlightCard className="flex h-full flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-accent/25 bg-accent-soft text-accent">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                      Education
                    </p>
                    <p className="font-mono text-xs text-accent">
                      {ABOUT_CONTENT.education.period}
                    </p>
                  </div>
                </div>

                <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink">
                  {ABOUT_CONTENT.education.degree}
                </h3>
                <p className="mt-1.5 text-sm text-ink-muted">
                  {ABOUT_CONTENT.education.institution}
                </p>
                <p className="mt-1 font-mono text-[11px] text-ink-faint">
                  {ABOUT_CONTENT.education.affiliation}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
                {ABOUT_CONTENT.education.focusAreas.map((area) => (
                  <Badge key={area} className="font-mono text-[11px]">
                    {area}
                  </Badge>
                ))}
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Interactive Skills Marquee & Group Explorer */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-7"
          >
            <SpotlightCard className="flex h-full flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-accent" />
                    <h3 className="text-base font-semibold tracking-tight text-ink">
                      Technical &amp; Growth Stack
                    </h3>
                  </div>

                  {/* Interactive Category Filter */}
                  <div
                    role="group"
                    aria-label="Filter skill domain"
                    className="flex flex-wrap gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveSkillGroup('all')}
                      className={cn(
                        'relative rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer min-h-[32px]',
                        activeSkillGroup === 'all'
                          ? 'text-accent-ink'
                          : 'bg-subtle text-ink-muted hover:text-ink',
                      )}
                    >
                      {activeSkillGroup === 'all' && (
                        <motion.span
                          layoutId="skill-filter-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 -z-0 rounded-full bg-accent"
                        />
                      )}
                      <span className="relative z-10">All</span>
                    </button>

                    {SKILL_GROUPS.map((group) => {
                      const active = activeSkillGroup === group.id
                      return (
                        <button
                          key={group.id}
                          type="button"
                          onClick={() => setActiveSkillGroup(group.id)}
                          className={cn(
                            'relative rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer min-h-[32px]',
                            active
                              ? 'text-accent-ink'
                              : 'bg-subtle text-ink-muted hover:text-ink',
                          )}
                        >
                          {active && (
                            <motion.span
                              layoutId="skill-filter-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                              className="absolute inset-0 -z-0 rounded-full bg-accent"
                            />
                          )}
                          <span className="relative z-10">{group.shortLabel}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Selected view OR dual-row smooth marquee */}
                {selectedGroup ? (
                  <div className="mt-6 rounded-2xl border border-line bg-subtle p-5">
                    <div className="flex items-center gap-2.5">
                      {(() => {
                        const Icon = GROUP_ICONS[selectedGroup.id]
                        return <Icon className="h-4 w-4 text-accent" />
                      })()}
                      <p className="text-sm font-semibold text-ink">{selectedGroup.label}</p>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                      {selectedGroup.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedGroup.items.map((item) => (
                        <Badge key={item} variant="accent" className="px-3 py-1 font-mono text-xs">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="marquee-wrapper relative mt-6 space-y-3 overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
                    <div className="marquee-track-left gap-2.5 pr-2.5">
                      {[...rowOneSkills, ...rowOneSkills].map((skill, idx) => (
                        <span
                          key={`${skill}-${idx}`}
                          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-subtle px-3.5 py-2 font-mono text-xs text-ink"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div className="marquee-track-right gap-2.5 pr-2.5">
                      {[...rowTwoSkills, ...rowTwoSkills].map((skill, idx) => (
                        <span
                          key={`${skill}-${idx}`}
                          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-elevated/60 px-3.5 py-2 font-mono text-xs text-ink-muted"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Compact 4-domain index footer */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-5 sm:grid-cols-4">
                {SKILL_GROUPS.map((group) => {
                  const Icon = GROUP_ICONS[group.id]
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => setActiveSkillGroup(group.id)}
                      className="group/item flex flex-col items-start gap-1 rounded-xl p-2 text-left transition-colors hover:bg-subtle cursor-pointer"
                    >
                      <Icon className="h-3.5 w-3.5 text-accent" />
                      <span className="text-xs font-medium text-ink group-hover/item:text-accent">
                        {group.shortLabel}
                      </span>
                      <span className="font-mono text-[10px] text-ink-faint">
                        {group.items.length} skills
                      </span>
                    </button>
                  )
                })}
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
