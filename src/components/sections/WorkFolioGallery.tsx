import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, Gamepad2 } from 'lucide-react'
import { PROJECTS, type ProjectFolio } from '@/data/portfolio'
import { useReducedMotionPref } from '@/hooks/usePreferences'
import { useCursorLabel } from '@/context/contexts'
import { FolioVisual } from '@/components/sections/FolioVisuals'
import {
  AmbientDitherField,
  ParallaxStage,
} from '@/components/InteractiveUxEffects'
import {
  playAccordionSlide,
  playCtaSound,
  playModalOpen,
  playStamp,
} from '@/lib/sound'
import { cn } from '@/lib/utils'

interface WorkFolioGalleryProps {
  onOpenProject: (project: ProjectFolio) => void
  onLaunchGame: (game: 'sleeppin' | 'tv-lab') => void
}

// Unified Infrared Thermal Spine Gradients
const SPINE_GRADIENT: Record<string, string> = {
  sleeppin: 'linear-gradient(155deg, #E11D64 0%, #830E3C 100%)', // IR Crimson
  'android-tv-suite': 'linear-gradient(155deg, #6B21D9 0%, #370E7A 100%)', // Ultraviolet
  'ai-video-pipeline': 'linear-gradient(155deg, #FF5E1A 0%, #A32A00 100%)', // Thermal Ember
  'bca-web-builds': 'linear-gradient(155deg, #9D174D 0%, #4A0724 100%)', // Deep IR Rose
}

const SPINE_FALLBACK = [
  'linear-gradient(155deg, #E11D64 0%, #830E3C 100%)',
  'linear-gradient(155deg, #6B21D9 0%, #370E7A 100%)',
  'linear-gradient(155deg, #FF5E1A 0%, #A32A00 100%)',
  'linear-gradient(155deg, #9D174D 0%, #4A0724 100%)',
]

const BADGE_STYLE: Record<string, string> = {
  sleeppin: 'bg-vermilion text-white',
  'android-tv-suite': 'bg-tram text-white',
  'ai-video-pipeline': 'bg-ochre text-white',
  'bca-web-builds': 'bg-[#9D174D] text-white',
}

const DITHER_TITLE: Record<string, string> = {
  sleeppin: 'SLEEPPIN',
  'android-tv-suite': 'ADB TV LAB',
  'ai-video-pipeline': 'AI VIDEO',
  'bca-web-builds': 'BCA',
}

export function WorkFolioGallery({
  onOpenProject,
  onLaunchGame,
}: WorkFolioGalleryProps) {
  const reduced = useReducedMotionPref()
  const [activeId, setActiveId] = useState<string>(PROJECTS[0].id)
  const { bindCursor } = useCursorLabel()

  const activeFolio = PROJECTS.find((p) => p.id === activeId) ?? PROJECTS[0]
  const ditherWord = DITHER_TITLE[activeFolio.id] ?? activeFolio.title.slice(0, 10)

  const selectFolio = (id: string, idx: number) => {
    if (id !== activeId) {
      playAccordionSlide(idx, 'folio')
      setActiveId(id)
    }
  }

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="riso-dots relative w-full border-t border-ink/25 py-20 md:py-28"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-sand) 70%, transparent)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-ink/60 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-black uppercase tracking-[0.24em] text-vermilion">
              01 / Selected Index
            </p>
            <h2
              id="work-heading"
              className="display-section riso-offset mt-2 text-ink"
            >
              Featured{' '}
              <span className="serif-accent font-normal text-tram">
                work.
              </span>
            </h2>
          </div>

          <span className="deboss-chip rounded-full bg-stock px-3.5 py-1.5 font-mono text-[11px] font-black uppercase tracking-wider text-ink-muted">
            {PROJECTS.length} Case Studies · Infrared Edition
          </span>
        </div>

        {/* Slow, Sculptural Image Accordion + 3D Parallax + Infrared Visuals */}
        <div className="mt-10 space-y-6">
          <div className="flex flex-col gap-3 pt-2 md:min-h-[485px] md:flex-row md:items-stretch">
            {PROJECTS.map((project, idx) => {
              const isOpen = activeFolio.id === project.id
              const shortNum = `0${idx + 1}`

              if (isOpen) {
                return (
                  <motion.div
                    key={project.id}
                    layout="size"
                    transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
                    className="min-w-0 flex-[4.8]"
                  >
                    <ParallaxStage maxTilt={6.5}>
                      <motion.article
                        key={`folio-open-${project.id}`}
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
                        {...bindCursor('READ')}
                        className="accordion-recessed emboss-all-text relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 sm:p-7"
                        style={{ transformStyle: 'preserve-3d' }}
                      >
                        <div
                          aria-hidden="true"
                          style={{ transform: 'translateZ(-14px)' }}
                          className="pointer-events-none absolute inset-2.5 rounded-xl border border-dashed border-tram/30"
                        />

                        {/* Clean Top Header inside card — crisp un-embossed border */}
                        <div className="relative z-10 mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-ink/25 pb-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="emboss-text font-mono text-[10px] font-black uppercase tracking-widest text-vermilion">
                              {project.categoryLabel}
                            </span>
                            <span className="text-ink-muted">·</span>
                            <span className="emboss-text font-mono text-[10px] font-black text-ink">
                              {project.status}
                            </span>
                          </div>

                          <span
                            className={cn(
                              'outline-flat inline-flex shrink-0 items-center rounded-lg px-3 py-1 font-mono text-[10px] font-black whitespace-nowrap',
                              BADGE_STYLE[project.id] ?? 'bg-vermilion text-white',
                            )}
                          >
                            INDEX {shortNum} · {project.year}
                          </span>
                        </div>

                        <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                          <div
                            className="group relative lg:col-span-6"
                            style={{ transform: 'translateZ(20px)' }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                playModalOpen()
                                onOpenProject(project)
                              }}
                              className="block w-full overflow-hidden rounded-xl text-left cursor-pointer"
                            >
                              <FolioVisual visual={project.visual} />
                            </button>
                          </div>

                          <div
                            className="flex flex-col justify-between lg:col-span-6"
                            style={{ transform: 'translateZ(12px)' }}
                          >
                            <div>
                              <h3 className="emboss-text font-display text-3xl font-black tracking-tight text-ink sm:text-[2.15rem]">
                                {project.title}
                              </h3>
                              <p className="emboss-text serif-accent mt-1 text-base font-medium text-tram">
                                {project.subtitle}
                              </p>
                              <p className="emboss-text mt-3 text-sm font-medium leading-relaxed text-ink-muted">
                                {project.summary}
                              </p>

                              {/* Debossed Stack Chips with slow staggered entrance */}
                              <div className="mt-5 flex flex-wrap gap-2">
                                {project.stack.slice(0, 5).map((tech, tIdx) => (
                                  <motion.span
                                    key={tech}
                                    initial={reduced ? false : { opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                      delay: 0.22 + tIdx * 0.06,
                                      duration: 0.42,
                                      ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className="deboss-chip rounded-md border border-ink/35 bg-sand/75 px-2.5 py-0.5 font-mono text-[10px] font-black text-ink"
                                  >
                                    {tech}
                                  </motion.span>
                                ))}
                              </div>
                            </div>

                            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-dashed border-ink/30 pt-4">
                              <button
                                type="button"
                                onClick={() => {
                                  playModalOpen()
                                  onOpenProject(project)
                                }}
                                className="ink-btn-sm inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-ink px-4 text-xs font-black text-paper cursor-pointer"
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
                                  className="ink-btn-sm inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-vermilion px-4 text-xs font-black text-white cursor-pointer"
                                >
                                  <Gamepad2 className="h-3.5 w-3.5" />
                                  {project.playLabel}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    </ParallaxStage>
                  </motion.div>
                )
              }

              return (
                <motion.button
                  key={project.id}
                  type="button"
                  whileHover={reduced ? undefined : { y: -8, scale: 1.03 }}
                  whileTap={reduced ? undefined : { scale: 0.96 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  aria-label={`Expand ${project.title}`}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover: hover)').matches) {
                      selectFolio(project.id, idx)
                    }
                  }}
                  onClick={() => selectFolio(project.id, idx)}
                  style={{
                    background:
                      SPINE_GRADIENT[project.id] ??
                      SPINE_FALLBACK[idx % SPINE_FALLBACK.length],
                  }}
                  className="outline-flat group relative flex min-h-[62px] flex-1 items-center justify-between gap-3 overflow-hidden rounded-2xl px-4 py-3 text-white cursor-pointer md:min-w-[78px] md:max-w-[98px] md:flex-col md:justify-between md:px-2 md:py-5"
                >
                  <span className="inline-flex shrink-0 items-center justify-center rounded-md border border-white/50 bg-black/25 px-2 py-0.5 font-mono text-[10px] font-black tracking-wider">
                    {shortNum}
                  </span>

                  <span className="font-display text-base font-black tracking-tight md:[writing-mode:vertical-rl] md:rotate-180 md:text-[17px] md:tracking-wide">
                    {project.title.length > 22
                      ? project.title.split('&')[0].trim()
                      : project.title}
                  </span>

                  <span className="font-mono text-[10px] font-bold opacity-85 md:hidden">
                    {project.year}
                  </span>
                </motion.button>
              )
            })}
          </div>

          {/* Unboxed, Blurred, Fish-Eye Multi-Directional Cursor-Reactive Dither */}
          <AmbientDitherField
            word={ditherWord}
            onBurst={() => playStamp()}
            className="mt-4"
          />
        </div>
      </div>
    </section>
  )
}
