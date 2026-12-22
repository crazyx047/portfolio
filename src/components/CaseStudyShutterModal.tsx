import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { motion } from 'motion/react'
import { ArrowUpRight, Check, ExternalLink, Gamepad2, X } from 'lucide-react'
import type { ProjectFolio } from '@/data/portfolio'
import { FolioVisual } from '@/components/sections/FolioVisuals'
import { playClick, playModalClose, playTabSlide } from '@/lib/sound'
import { cn } from '@/lib/utils'

interface CaseStudyShutterModalProps {
  project: ProjectFolio | null
  onClose: () => void
  onLaunchGame: (game: 'sleeppin' | 'tv-lab') => void
}

type TabKey = 'overview' | 'architecture' | 'decisions' | 'stack'

const MODAL_TABS: { id: TabKey; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'decisions', label: 'Decisions' },
  { id: 'stack', label: 'Stack' },
]

export function CaseStudyShutterModal({
  project,
  onClose,
  onLaunchGame,
}: CaseStudyShutterModalProps) {
  const [tab, setTab] = useState<TabKey>('overview')

  return (
    <Dialog.Root
      open={project !== null}
      onOpenChange={(open) => {
        if (!open) {
          playModalClose()
          onClose()
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#1E1D1B]/60 backdrop-blur-[2px]" />
        <Dialog.Content
          data-lenis-prevent
          className="shutter-dialog ink-card-lg fixed left-1/2 top-1/2 z-50 w-[min(94vw,46rem)] max-h-[90dvh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-stock p-0 focus:outline-none"
        >
          {project && (
            <div>
              {/* Top folio strip */}
              <div className="flex items-start justify-between gap-4 border-b-[1.5px] border-dashed border-ink bg-sand p-5 sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-ink bg-vermilion px-2 py-0.5 font-mono text-[10px] font-bold text-[#FFFCF5]">
                      {project.folioNumber}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-ink-muted">
                      {project.categoryLabel} · {project.status} · {project.year}
                    </span>
                  </div>
                  <Dialog.Title className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    {project.title}
                  </Dialog.Title>
                  <Dialog.Description className="serif-accent mt-1 text-base text-vermilion">
                    {project.subtitle}
                  </Dialog.Description>
                </div>

                <Dialog.Close
                  aria-label="Close case study"
                  className="ink-btn-sm inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stock text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </Dialog.Close>
              </div>

              <div className="p-5 sm:p-6">
                <FolioVisual visual={project.visual} compact />

                {/* Shared-element layoutId tabs */}
                <div
                  role="tablist"
                  aria-label="Case study sections"
                  className="mt-6 flex flex-wrap gap-1.5 rounded-xl border-[1.5px] border-ink bg-sand p-1.5"
                >
                  {MODAL_TABS.map((t) => {
                    const active = tab === t.id
                    return (
                      <button
                        key={t.id}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => {
                          playTabSlide()
                          setTab(t.id)
                        }}
                        className={cn(
                          'relative min-h-[38px] flex-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                          active ? 'text-[#FFFCF5]' : 'text-ink-muted hover:text-ink',
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="shutter-modal-tab"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-tram"
                          />
                        )}
                        <span className="relative z-10">{t.label}</span>
                      </button>
                    )
                  })}
                </div>

                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-5"
                >
                  {tab === 'overview' && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="ink-card rounded-xl bg-sand/55 p-4">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-vermilion">
                          The Friction
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-ink">
                          {project.problem}
                        </p>
                      </div>
                      <div className="ink-card rounded-xl bg-sage-wash p-4">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-tram">
                          The Build
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-ink">
                          {project.solution}
                        </p>
                      </div>
                    </div>
                  )}

                  {tab === 'architecture' && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {project.architecture.map((node) => (
                        <div key={node.step} className="ink-card rounded-xl bg-sand/45 p-4">
                          <span className="font-mono text-xs font-bold text-vermilion">
                            {node.step}
                          </span>
                          <h4 className="mt-1 font-display text-base font-bold text-ink">
                            {node.name}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                            {node.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {tab === 'decisions' && (
                    <ul className="ruled-paper space-y-3 rounded-xl border-[1.5px] border-ink bg-sand/45 p-4">
                      {project.decisions.map((decision) => (
                        <li
                          key={decision}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
                        >
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-ink bg-ochre text-[#1E1D1B]">
                            <Check className="h-3 w-3" />
                          </span>
                          <span>{decision}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {tab === 'stack' && (
                    <div className="flex flex-wrap gap-2.5 rounded-xl border-[1.5px] border-ink bg-sand/45 p-5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="ink-btn-sm rounded-lg bg-stock px-3.5 py-2 font-mono text-xs font-bold text-ink"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>

                {/* Bottom Action Strip */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-dashed border-ink/35 pt-5">
                  <div className="flex flex-wrap gap-2.5">
                    {project.playGameId && (
                      <button
                        type="button"
                        onClick={() => {
                          playClick()
                          const game = project.playGameId!
                          onClose()
                          onLaunchGame(game)
                        }}
                        className="ink-btn-sm inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-ochre px-4 text-xs font-bold text-[#1E1D1B] cursor-pointer"
                      >
                        <Gamepad2 className="h-4 w-4" />
                        {project.playLabel}
                      </button>
                    )}

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="ink-btn-sm inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-tram px-4 text-xs font-bold text-[#FFFCF5]"
                      >
                        Live Site
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="ink-btn-sm inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-sand px-4 text-xs font-bold text-ink"
                      >
                        Repository
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>

                  {!project.liveUrl && !project.repoUrl && (
                    <span className="font-mono text-[10px] text-ink-muted">
                      Private / WIP folio — interactive demo &amp; notes included.
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
