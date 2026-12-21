import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, CheckCircle2, ExternalLink, Layers } from 'lucide-react'
import { GithubIcon } from '@/components/ui/BrandIcons'
import type { ProjectItem } from '@/data/portfolio'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ProjectVisual } from '@/components/sections/ProjectVisuals'
import { cn } from '@/lib/utils'

interface CaseStudyModalProps {
  project: ProjectItem | null
  onClose: () => void
}

type ModalTab = 'overview' | 'architecture' | 'approach' | 'stack'

const MODAL_TABS: { id: ModalTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'approach', label: 'Approach' },
  { id: 'stack', label: 'Stack' },
]

export function CaseStudyModal({ project, onClose }: CaseStudyModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('overview')

  const hasLinks = Boolean(project?.repoUrl || project?.liveUrl)

  return (
    <Dialog open={project !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-0" data-lenis-prevent>
        {project && (
          <div>
            {/* Top visual header */}
            <div className="border-b border-line p-5 pr-16 sm:p-7 sm:pr-16">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={project.featured ? 'accent' : 'default'}>
                  {project.categoryLabel}
                </Badge>
                <Badge variant="status">{project.status}</Badge>
                <span className="font-mono text-[11px] text-ink-faint">
                  {project.year}
                </span>
              </div>
              <DialogTitle className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {project.title}
              </DialogTitle>
              <DialogDescription className="mt-2 text-sm leading-relaxed text-ink-muted">
                {project.summary}
              </DialogDescription>
            </div>

            <div className="p-5 sm:p-7">
              <ProjectVisual type={project.visualType} />

              {/* Shared-element layoutId tabs */}
              <div
                role="tablist"
                aria-label="Case study sections"
                className="mt-6 flex flex-wrap gap-1 rounded-full border border-line bg-subtle p-1"
              >
                {MODAL_TABS.map((tab) => {
                  const active = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'relative min-h-[38px] flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                        active ? 'text-accent-ink' : 'text-ink-muted hover:text-ink',
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="case-study-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-accent"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Tab Content */}
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5"
              >
                {activeTab === 'overview' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-line bg-subtle p-4">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                          Problem
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                          {project.problem}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-accent/20 bg-accent-soft/50 p-4">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-accent">
                          Solution
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-ink">
                          {project.solution}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                        Key Differentiators
                      </p>
                      <ul className="mt-3 space-y-2.5">
                        {project.differentiators.map((diff) => (
                          <li
                            key={diff}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-muted"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                            <span>{diff}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === 'architecture' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {project.architecture.map((node) => (
                      <div
                        key={node.stage}
                        className="rounded-2xl border border-line bg-subtle p-4"
                      >
                        <span className="font-mono text-xs font-semibold text-accent">
                          {node.stage}
                        </span>
                        <h4 className="mt-1.5 text-sm font-semibold text-ink">
                          {node.title}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                          {node.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'approach' && (
                  <div className="space-y-3">
                    {project.approach.map((step, idx) => (
                      <div
                        key={step}
                        className="flex items-start gap-3 rounded-2xl border border-line bg-subtle p-4"
                      >
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft font-mono text-[11px] font-semibold text-accent">
                          {idx + 1}
                        </span>
                        <p className="text-sm leading-relaxed text-ink-muted">{step}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'stack' && (
                  <div className="rounded-2xl border border-line bg-subtle p-5">
                    <div className="flex items-center gap-2 text-xs font-medium text-ink">
                      <Layers className="h-4 w-4 text-accent" />
                      Core Technologies &amp; Methods
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.stack.map((item) => (
                        <Badge
                          key={item}
                          variant="accent"
                          className="px-3 py-1.5 font-mono text-xs"
                        >
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Conditional external links (never broken placeholders) */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                {hasLinks ? (
                  <div className="flex flex-wrap gap-2">
                    {project.liveUrl && (
                      <Button asChild size="sm">
                        <a href={project.liveUrl} target="_blank" rel="noreferrer noopener">
                          Live Demo
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    )}
                    {project.repoUrl && (
                      <Button asChild variant="secondary" size="sm">
                        <a href={project.repoUrl} target="_blank" rel="noreferrer noopener">
                          <GithubIcon className="h-3.5 w-3.5" />
                          Source Code
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    )}
                  </div>
                ) : (
                  <p className="font-mono text-[11px] text-ink-faint">
                    Private / in-progress build — walkthrough details shared above.
                  </p>
                )}

                <Button variant="ghost" size="sm" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
