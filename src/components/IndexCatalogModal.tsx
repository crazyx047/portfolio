import { useMemo, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import {
  ArrowRight,
  Copy,
  Gamepad2,
  Home,
  Mail,
  Moon,
  Search,
  Stamp,
  Sun,
  X,
} from 'lucide-react'
import { PROJECTS, SITE_CONFIG, type ProjectFolio, type SectionId } from '@/data/portfolio'
import type { EditorialTheme } from '@/hooks/usePreferences'
import { usePassport } from '@/context/contexts'
import { playClick, playEasterEggFanfare, playModalClose } from '@/lib/sound'

interface IndexCatalogModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  theme: EditorialTheme
  onToggleTheme: () => void
  onNavigate: (id: SectionId) => void
  onOpenProject: (project: ProjectFolio) => void
  onLaunchGame: (game: 'sleeppin' | 'tv-lab' | 'switchboard') => void
}

interface CatalogEntry {
  id: string
  drawer: string
  label: string
  meta: string
  icon: typeof Home
  action: () => void
}

export function IndexCatalogModal({
  open,
  onOpenChange,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenProject,
  onLaunchGame,
}: IndexCatalogModalProps) {
  const [query, setQuery] = useState('')
  const { openPass, collectStamp, showToastNote } = usePassport()

  const entries = useMemo<CatalogEntry[]>(
    () => [
      { id: 'nav-hero', drawer: 'SECTIONS', label: 'Cover & Desk Collage', meta: '#hero', icon: Home, action: () => onNavigate('hero') },
      { id: 'nav-work', drawer: 'SECTIONS', label: 'Selected Folios (Work)', meta: '#work', icon: ArrowRight, action: () => onNavigate('work') },
      { id: 'nav-story', drawer: 'SECTIONS', label: 'Route Timeline & Skills', meta: '#story', icon: ArrowRight, action: () => onNavigate('story') },
      { id: 'nav-arcade', drawer: 'SECTIONS', label: 'Interactive Arcade', meta: '#arcade', icon: Gamepad2, action: () => onNavigate('arcade') },
      { id: 'nav-contact', drawer: 'SECTIONS', label: 'Drop a Postcard', meta: '#contact', icon: Mail, action: () => onNavigate('contact') },
      ...PROJECTS.map((p) => ({
        id: `folio-${p.id}`,
        drawer: 'FOLIOS',
        label: p.title,
        meta: p.folioNumber,
        icon: ArrowRight,
        action: () => onOpenProject(p),
      })),
      { id: 'game-sleeppin', drawer: 'ARCADE', label: "Don't Miss Your Stop! (SleepPin Sim)", meta: 'GAME 01', icon: Gamepad2, action: () => onLaunchGame('sleeppin') },
      { id: 'game-switch', drawer: 'ARCADE', label: 'Catch the Good Ones (30s Drop Arcade)', meta: 'GAME 02', icon: Gamepad2, action: () => onLaunchGame('switchboard') },
      { id: 'game-tv', drawer: 'ARCADE', label: 'Unfreeze the Living Room (ADB TV Lab)', meta: 'GAME 03', icon: Gamepad2, action: () => onLaunchGame('tv-lab') },
      {
        id: 'act-pass',
        drawer: 'ACTIONS',
        label: 'Open 5-Stamp Transit Pass',
        meta: 'PASS',
        icon: Stamp,
        action: () => openPass(),
      },
      {
        id: 'act-email',
        drawer: 'ACTIONS',
        label: `Copy email (${SITE_CONFIG.email})`,
        meta: 'COPY',
        icon: Copy,
        action: () => {
          void navigator.clipboard?.writeText(SITE_CONFIG.email)
          collectStamp('contact')
        },
      },
      {
        id: 'act-theme',
        drawer: 'ACTIONS',
        label: `Switch to ${theme === 'paper' ? 'Late-Night Desk' : 'Warm Paper'} theme`,
        meta: 'THEME',
        icon: theme === 'paper' ? Moon : Sun,
        action: () => onToggleTheme(),
      },
    ],
    [onNavigate, onOpenProject, onLaunchGame, openPass, collectStamp, theme, onToggleTheme],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries
    const base = entries.filter(
      (e) =>
        e.label.toLowerCase().includes(q) ||
        e.drawer.toLowerCase().includes(q) ||
        e.meta.toLowerCase().includes(q),
    )
    // Subtle secret catalog cards
    if (q.includes('order 66') || q.includes('star wars') || q.includes('jedi')) {
      return [
        {
          id: 'egg-order66',
          drawer: 'ARCHIVE',
          label: 'Order 66: Execute clean CSS reset',
          meta: 'SECRET',
          icon: Stamp,
          action: () => {
            playEasterEggFanfare()
            showToastNote('TRANSMISSION', 'It will be done… right after npm run build passes.')
          },
        },
        ...base,
      ]
    }
    if (q.includes('one piece') || q.includes('luffy') || q.includes('chai')) {
      return [
        {
          id: 'egg-grandline',
          drawer: 'ARCHIVE',
          label: 'The real One Piece is a bug-free Friday deploy',
          meta: 'SECRET',
          icon: Stamp,
          action: () => {
            playEasterEggFanfare()
            showToastNote('LOG POSE SET', 'Grab a kulhad chai and ship cleanly!')
          },
        },
        ...base,
      ]
    }
    return base
  }, [entries, query, showToastNote])

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) playModalClose()
        onOpenChange(next)
        if (!next) setQuery('')
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#1E1D1B]/55 backdrop-blur-[2px]" />
        <Dialog.Content
          data-lenis-prevent
          className="shutter-dialog ink-card-lg fixed left-1/2 top-1/2 z-50 w-[min(94vw,38rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl focus:outline-none"
        >
          <div className="flex items-center justify-between border-b-[1.5px] border-ink bg-sand px-4 py-2.5">
            <Dialog.Title className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink">
              Library Index Catalog · Quick Jump
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close catalog"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border-[1.5px] border-ink bg-stock text-ink cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Search sections, project folios, mini-games, and quick actions.
          </Dialog.Description>

          <div className="flex items-center gap-3 border-b-[1.5px] border-ink bg-stock px-4 py-3">
            <Search className="h-4 w-4 text-vermilion" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a folio, station, game, or action…"
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
          </div>

          <div className="ruled-paper max-h-[56dvh] overflow-y-auto p-2.5">
            {filtered.length === 0 ? (
              <p className="py-10 text-center font-mono text-xs text-ink-muted">
                No index cards matched “{query}”.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {filtered.map((entry) => {
                  const Icon = entry.icon
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => {
                          playClick()
                          onOpenChange(false)
                          entry.action()
                        }}
                        className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-2 text-left transition-colors hover:border-ink hover:bg-sand/85 cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-[1.5px] border-ink bg-stock text-ink">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="text-sm font-medium text-ink">
                            {entry.label}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                          {entry.meta}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
