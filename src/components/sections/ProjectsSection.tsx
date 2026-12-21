import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Layers, Sparkles } from 'lucide-react'
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from '@/data/portfolio'
import { useReducedMotionPref } from '@/hooks/useReducedMotion'
import { HoloCard } from '@/components/effects/HoloCard'
import { SpotlightCard } from '@/components/effects/SpotlightCard'
import { Badge } from '@/components/ui/Badge'
import { ProjectVisual } from '@/components/sections/ProjectVisuals'
import { cn } from '@/lib/utils'

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [category, setCategory] = useState<ProjectCategory>('all')
  const reducedMotion = useReducedMotionPref()

  const filtered =
    category === 'all'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === category)

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative px-4 py-20 sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Heading + Filter Row */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-12 md:flex-row md:items-end">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl"
          >
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              03 / Selected Work
            </p>
            <h2
              id="projects-heading"
              className="text-section-display mt-3 font-semibold text-ink"
            >
              Built to solve concrete problems.
            </h2>
          </motion.div>

          {/* Filter Pills with layoutId shared element */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-1.5 rounded-full border border-line bg-surface/80 p-1.5"
          >
            {PROJECT_CATEGORIES.map((tab) => {
              const active = category === tab.id
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={cn(
                    'relative min-h-[38px] rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer',
                    active ? 'text-accent-ink' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-accent"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Project Grid */}
        <motion.div layout className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, index) => {
              const isFeaturedCard = project.featured && category === 'all'

              if (isFeaturedCard) {
                return (
                  <motion.div
                    key={project.id}
                    layout
                    initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="md:col-span-2"
                  >
                    <HoloCard className="p-5 sm:p-7">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="relative z-30 grid w-full grid-cols-1 items-center gap-6 text-left md:grid-cols-12 md:gap-8 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent rounded-2xl"
                      >
                        <div className="md:col-span-6">
                          <ProjectVisual type={project.visualType} featured />
                        </div>

                        <div className="flex flex-col justify-between md:col-span-6">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="accent" className="gap-1.5">
                                <Sparkles className="h-3 w-3" />
                                Featured Build
                              </Badge>
                              <Badge variant="status">{project.status}</Badge>
                              <span className="font-mono text-[11px] text-ink-faint">
                                {project.categoryLabel}
                              </span>
                            </div>

                            <h3 className="mt-4 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                              {project.title}
                            </h3>
                            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                              {project.summary}
                            </p>

                            <ul className="mt-4 space-y-2">
                              {project.differentiators.slice(0, 3).map((diff) => (
                                <li
                                  key={diff}
                                  className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted"
                                >
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                  <span>{diff}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                            <div className="flex flex-wrap gap-1.5">
                              {project.stack.slice(0, 4).map((tech) => (
                                <Badge key={tech} className="font-mono text-[10px]">
                                  {tech}
                                </Badge>
                              ))}
                            </div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                              Open Case Study
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                          </div>
                        </div>
                      </button>
                    </HoloCard>
                  </motion.div>
                )
              }

              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
                  transition={{
                    duration: 0.34,
                    delay: index * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <SpotlightCard tilt maxTilt={3} className="h-full p-5 sm:p-6">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="relative z-20 flex h-full w-full flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-accent rounded-2xl"
                    >
                      <ProjectVisual type={project.visualType} />

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={project.featured ? 'status' : 'default'}>
                            {project.status}
                          </Badge>
                          <span className="font-mono text-[11px] text-ink-faint">
                            {project.categoryLabel}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-ink-faint">
                          {project.year}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-semibold tracking-tight text-ink sm:text-xl">
                        {project.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                        {project.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                        <div className="flex flex-wrap gap-1.5">
                          {project.stack.slice(0, 3).map((tech) => (
                            <Badge key={tech} className="font-mono text-[10px]">
                              {tech}
                            </Badge>
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink transition-colors group-hover:text-accent">
                          <Layers className="h-3.5 w-3.5" />
                          Case Study
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </button>
                  </SpotlightCard>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
