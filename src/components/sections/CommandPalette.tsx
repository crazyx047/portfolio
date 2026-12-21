import { Command } from 'cmdk'
import {
  Briefcase,
  Check,
  Copy,
  FolderKanban,
  Home,
  Mail,
  Moon,
  Search,
  Sun,
  User,
} from 'lucide-react'
import { GithubIcon } from '@/components/ui/BrandIcons'
import { PROJECTS, SITE_CONFIG, type ProjectItem, type SectionId } from '@/data/portfolio'
import type { Theme } from '@/hooks/useTheme'
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/Dialog'
import { useToast } from '@/components/ui/toast-context'

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  theme: Theme
  onToggleTheme: () => void
  onNavigate: (id: SectionId) => void
  onSelectProject: (project: ProjectItem) => void
}

export function CommandPalette({
  open,
  onOpenChange,
  theme,
  onToggleTheme,
  onNavigate,
  onSelectProject,
}: CommandPaletteProps) {
  const { copied, copy } = useCopyToClipboard()
  const { showToast } = useToast()

  const runAction = (fn: () => void) => {
    onOpenChange(false)
    fn()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className="w-[min(94vw,36rem)] overflow-hidden rounded-2xl border border-line-strong bg-surface/95 p-0 backdrop-blur-xl"
      >
        <DialogTitle className="sr-only">Quick jump command menu</DialogTitle>
        <DialogDescription className="sr-only">
          Navigate sections, open project case studies, copy email, or switch theme.
        </DialogDescription>

        <Command className="w-full" label="Portfolio command palette">
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search className="h-4 w-4 shrink-0 text-ink-muted" />
            <Command.Input
              autoFocus
              placeholder="Jump to a section, project, or action..."
              className="h-13 w-full bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
            />
            <kbd className="rounded-md border border-line bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-faint">
              Esc
            </kbd>
          </div>

          <Command.List className="max-h-[60dvh] overflow-y-auto p-2" data-lenis-prevent>
            <Command.Empty className="py-8 text-center text-xs text-ink-muted">
              No matching commands found.
            </Command.Empty>

            <Command.Group
              heading="Navigation"
              className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-ink-faint"
            >
              {[
                { id: 'hero' as const, label: 'Home / Top', icon: Home },
                { id: 'about' as const, label: 'About & Skills', icon: User },
                { id: 'experience' as const, label: 'Experience Timeline', icon: Briefcase },
                { id: 'projects' as const, label: 'Selected Projects', icon: FolderKanban },
                { id: 'contact' as const, label: 'Contact', icon: Mail },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <Command.Item
                    key={item.id}
                    value={`jump ${item.label}`}
                    onSelect={() => runAction(() => onNavigate(item.id))}
                    className="flex min-h-[42px] cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-muted transition-colors aria-selected:bg-accent-soft aria-selected:text-accent"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Command.Item>
                )
              })}
            </Command.Group>

            <Command.Group
              heading="Case Studies"
              className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-ink-faint"
            >
              {PROJECTS.map((project) => (
                <Command.Item
                  key={project.id}
                  value={`project ${project.title} ${project.categoryLabel}`}
                  onSelect={() => runAction(() => onSelectProject(project))}
                  className="flex min-h-[42px] cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm text-ink-muted transition-colors aria-selected:bg-accent-soft aria-selected:text-accent"
                >
                  <span className="truncate">{project.title}</span>
                  <span className="shrink-0 font-mono text-[10px] opacity-75">
                    {project.categoryLabel}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Quick Actions"
              className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-ink-faint"
            >
              <Command.Item
                value="copy email address tuhin"
                onSelect={() =>
                  runAction(async () => {
                    const ok = await copy(SITE_CONFIG.email)
                    showToast(
                      ok ? 'Email copied to clipboard' : SITE_CONFIG.email,
                      ok ? 'success' : 'info',
                    )
                  })
                }
                className="flex min-h-[42px] cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-muted transition-colors aria-selected:bg-accent-soft aria-selected:text-accent"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>Copy email ({SITE_CONFIG.email})</span>
              </Command.Item>

              <Command.Item
                value="toggle theme dark light mode"
                onSelect={() => runAction(onToggleTheme)}
                className="flex min-h-[42px] cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-muted transition-colors aria-selected:bg-accent-soft aria-selected:text-accent"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
                <span>Switch to {theme === 'dark' ? 'light' : 'dark'} theme</span>
              </Command.Item>

              {SITE_CONFIG.socials.github && (
                <Command.Item
                  value="open github profile repository"
                  onSelect={() =>
                    runAction(() => {
                      window.open(SITE_CONFIG.socials.github, '_blank', 'noopener,noreferrer')
                    })
                  }
                  className="flex min-h-[42px] cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-muted transition-colors aria-selected:bg-accent-soft aria-selected:text-accent"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>Open GitHub (@crazyx047)</span>
                </Command.Item>
              )}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
