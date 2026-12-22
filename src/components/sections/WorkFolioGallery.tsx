import { useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react'
import { ArrowUpRight, Gamepad2 } from 'lucide-react'
import {
  PROJECTS,
  type ProjectCategory,
  type ProjectFolio,
} from '@/data/portfolio'
import { useReducedMotionPref } from '@/hooks/usePreferences'
import { useCursorLabel } from '@/context/contexts'
import { FolioVisual } from '@/components/sections/FolioVisuals'
import { playCardPluck, playCtaSound, playFilterPop, playModalOpen } from '@/lib/sound'
import { cn } from '@/lib/utils'

interface WorkFolioGalleryProps {
  onOpenProject: (project: ProjectFolio) => void
  onLaunchGame: (game: 'sleeppin' | 'tv-lab') => void
}

const FILTER_TABS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Folios' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'web', label: 'Web' },
  { id: 'automation', label: 'Systems & AI' },
]

function FolioCard({
  project,
  index,
  onOpen,
  onLaunchGame,
}: {
  project: ProjectFolio
  index: number
  onOpen: () => void
  onLaunchGame: (game: 'sleeppin' | 'tv-lab') => void
}) {
  const { bindCursor } = useCursorLabel()
  const accentPill =
    project.accent === 'vermilion'
      ? 'bg-vermilion text-[#FFFCF5]'
      : project.accent === 'tram'
        ? 'bg-tram text-[#FFFCF5]'
        : 'bg-ochre text-[#1E1D1B]'

  return (
    <article
      {...bindCursor('READ')}
      className="ink-card-lg flex h-full flex-col justify-between rounded-2xl p-5 sm:p-6"
    >
      <div>
        {/* Folio top meta bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-dashed border-ink/35 pb-3">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-sm border border-ink px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider ${accentPill}`}
            >
              {project.folioNumber}
            </span>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              {project.categoryLabel}
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold text-ink">
            {project.status} · {project.year}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            playCardPluck(index)
            onOpen()
          }}
          className="block w-full text-left cursor-pointer"
        >
          <FolioVisual visual={project.visual} />
          <h3 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.7rem]">
            {project.title}
          </h3>
          <p className="serif-accent mt-1 text-base text-vermilion">
            {project.subtitle}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            {project.summary}
          </p>
        </button>
      </div>

      {/* Footer actions */}
      <div className="mt-6 space-y-3 border-t-[1.5px] border-dashed border-ink/35 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {project.stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-ink/50 bg-sand px-2 py-0.5 font-mono text-[10px] font-semibold text-ink"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              playModalOpen()
              onOpen()
            }}
            className="ink-btn-sm inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-ink px-4 text-xs font-bold text-ink-inverse cursor-pointer"
          >
            Read Case Study
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          {project.playGameId && (
            <button
              type="button"
              onClick={() => {
                playCtaSound('arcade')
                onLaunchGame(project.playGameId!)
              }}
              {...bindCursor('PLAY')}
              className="ink-btn-sm inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-ochre px-3.5 text-xs font-bold text-[#1E1D1B] cursor-pointer"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              {project.playLabel}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export function WorkFolioGallery({
  onOpenProject,
  onLaunchGame,
}: WorkFolioGalleryProps) {
  const [filter, setFilter] = useState<ProjectCategory>('all')
  const [mobileIndex, setMobileIndex] = useState(0)
  const mobileRailRef = useRef<HTMLDivElement | null>(null)
  const horizontalTrackRef = useRef<HTMLDivElement | null>(null)
  const reduced = useReducedMotionPref()

  const filtered =
    filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter)

  // Desktop sticky horizontal scroll choreography (used strictly for 'all')
  const { scrollYProgress } = useScroll({
    target: horizontalTrackRef,
    offset: ['start start', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.4,
  })
  const xShift = useTransform(smoothProgress, [0, 1], ['0%', '-58%'])

  const scrollVel = useVelocity(scrollYProgress)
  const smoothVel = useSpring(scrollVel, { damping: 32, stiffness: 260 })
  const cardSkew = useTransform(smoothVel, [-1.4, 1.4], [-2.2, 2.2])

  const handleMobileScroll = () => {
    const el = mobileRailRef.current
    if (!el) return
    const width = el.clientWidth * 0.88
    const idx = Math.round(el.scrollLeft / Math.max(width, 1))
    setMobileIndex(Math.min(Math.max(idx, 0), filtered.length - 1))
  }

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative w-full py-20 md:py-24"
      style={{ backgroundColor: 'var(--bg-sand)' }}
    >
      {/* Chapter Header + Filter Tabs */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-vermilion">
              Chapter 01 · Sand Folio
            </p>
            <h2
              id="work-heading"
              className="display-section mt-2 font-extrabold text-ink"
            >
              Selected{' '}
              <span className="serif-accent font-normal text-vermilion">
                folios
              </span>
              , zero filler.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="ink-card inline-flex flex-wrap gap-1 rounded-xl bg-stock p-1.5"
          >
            {FILTER_TABS.map((tab, idx) => {
              const active = filter === tab.id
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => {
                    playFilterPop(idx)
                    setFilter(tab.id)
                    setMobileIndex(0)
                    mobileRailRef.current?.scrollTo({ left: 0, behavior: 'smooth' })
                  }}
                  className={cn(
                    'relative min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                    active ? 'text-[#FFFCF5]' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="folio-filter-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-tram"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* DESKTOP >= 768px: Pinned Horizontal Scroll Track when showing all folios */}
      {filter === 'all' && !reduced ? (
        <div
          ref={horizontalTrackRef}
          className="relative mt-6 hidden h-[265vh] md:block"
        >
          <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-center overflow-hidden pt-16">
            {/* Horizontal progress strip */}
            <div className="mx-auto mb-5 flex w-full max-w-7xl items-center justify-between px-6 lg:px-8">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted">
                Scroll vertically → glide sideways
              </span>
              <div className="h-2 w-40 overflow-hidden rounded-full border-[1.5px] border-ink bg-stock">
                <motion.div
                  style={{ scaleX: smoothProgress }}
                  className="h-full origin-left bg-vermilion will-change-transform"
                />
              </div>
            </div>

            <motion.div
              style={{ x: xShift }}
              className="flex w-max items-stretch gap-7 pl-6 pr-[20vw] will-change-transform lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]"
            >
              {PROJECTS.map((project, idx) => (
                <motion.div
                  key={project.id}
                  style={{ skewX: cardSkew }}
                  className="w-[min(42vw,520px)] min-w-[400px] shrink-0 will-change-transform"
                >
                  <FolioCard
                    project={project}
                    index={idx}
                    onOpen={() => onOpenProject(project)}
                    onLaunchGame={onLaunchGame}
                  />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      ) : (
        /* Filtered Grid OR Reduced-Motion Desktop Grid */
        <div className="mx-auto mt-10 hidden max-w-7xl px-6 md:block lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filtered.map((project, idx) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28 }}
                >
                  <FolioCard
                    project={project}
                    index={idx}
                    onOpen={() => onOpenProject(project)}
                    onLaunchGame={onLaunchGame}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* MOBILE < 768px: Native CSS Horizontal Scroll-Snap Deck + Pagination Dots */}
      <div className="mt-8 md:hidden">
        <div
          ref={mobileRailRef}
          onScroll={handleMobileScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-5"
        >
          {filtered.map((project, idx) => (
            <div key={project.id} className="w-[88vw] shrink-0 snap-center">
              <FolioCard
                project={project}
                index={idx}
                onOpen={() => onOpenProject(project)}
                onLaunchGame={onLaunchGame}
              />
            </div>
          ))}
        </div>

        {/* Tactile pagination dots */}
        <div className="flex items-center justify-center gap-2 pb-16 pt-2">
          {filtered.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              aria-label={`Scroll to ${project.title}`}
              onClick={() => {
                playCardPluck(idx)
                const el = mobileRailRef.current
                if (el) {
                  el.scrollTo({
                    left: idx * el.clientWidth * 0.88,
                    behavior: 'smooth',
                  })
                }
              }}
              className={cn(
                'h-2.5 rounded-full border-[1.5px] border-ink transition-all cursor-pointer',
                mobileIndex === idx ? 'w-7 bg-vermilion' : 'w-2.5 bg-stock',
              )}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
