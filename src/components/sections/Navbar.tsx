import { useState } from 'react'
import { motion } from 'motion/react'
import {
  Command,
  Menu,
  Moon,
  Sun,
  ArrowUpRight,
} from 'lucide-react'
import { GithubIcon } from '@/components/ui/BrandIcons'
import { NAV_ITEMS, SITE_CONFIG, type SectionId } from '@/data/portfolio'
import type { Theme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/Sheet'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/Tooltip'

interface NavbarProps {
  activeSection: SectionId
  theme: Theme
  onToggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => void
  onOpenCommand: () => void
  onNavigate: (id: SectionId) => void
}

export function Navbar({
  activeSection,
  theme,
  onToggleTheme,
  onOpenCommand,
  onNavigate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLink = (id: SectionId) => {
    setMobileOpen(false)
    onNavigate(id)
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-4 md:px-6 md:pt-5">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        {/* Brand monogram pill */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault()
            handleLink('hero')
          }}
          aria-label={`${SITE_CONFIG.name} — Back to top`}
          className="pointer-events-auto glass-surface inline-flex h-11 min-h-[44px] items-center gap-2.5 rounded-full px-3.5 text-sm font-medium text-ink shadow-[0_12px_32px_-16px_rgba(0,0,0,0.45)] transition-colors hover:border-line-strong"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[11px] font-bold tracking-tight text-accent-ink">
            {SITE_CONFIG.shortName}
          </span>
          <span className="hidden text-xs font-semibold tracking-tight lg:inline">
            {SITE_CONFIG.name}
          </span>
        </a>

        {/* Desktop floating glass Dock pill */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto glass-surface hidden items-center gap-0.5 rounded-full p-1.5 shadow-[0_16px_40px_-18px_rgba(0,0,0,0.5)] md:flex lg:gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  handleLink(item.id)
                }}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'relative whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition-colors lg:px-3.5',
                  isActive ? 'text-ink' : 'text-ink-muted hover:text-ink',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-full border border-line-strong bg-elevated/95"
                  />
                )}
                {item.label}
              </a>
            )
          })}
        </nav>

        {/* Right utility controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onOpenCommand}
                aria-label="Open quick command palette"
                className="glass-surface inline-flex h-11 min-h-[44px] items-center gap-2 rounded-full px-3.5 text-xs font-medium text-ink-muted shadow-[0_12px_32px_-16px_rgba(0,0,0,0.45)] transition-colors hover:border-line-strong hover:text-ink cursor-pointer"
              >
                <Command className="h-3.5 w-3.5" />
                <span className="hidden font-mono text-[11px] lg:inline">Ctrl+K</span>
              </button>
            </TooltipTrigger>
            <TooltipContent>Quick Jump (Cmd / Ctrl + K)</TooltipContent>
          </Tooltip>

          {SITE_CONFIG.socials.github && (
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href={SITE_CONFIG.socials.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Visit Tuhin Karmakar on GitHub"
                  className="glass-surface hidden h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink-muted shadow-[0_12px_32px_-16px_rgba(0,0,0,0.45)] transition-colors hover:border-line-strong hover:text-ink sm:inline-flex"
                >
                  <GithubIcon className="h-4 w-4" />
                </a>
              </TooltipTrigger>
              <TooltipContent>GitHub</TooltipContent>
            </Tooltip>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                className="glass-surface inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink-muted shadow-[0_12px_32px_-16px_rgba(0,0,0,0.45)] transition-colors hover:border-line-strong hover:text-ink cursor-pointer"
              >
                <motion.span
                  key={theme}
                  initial={{ rotate: -35, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </motion.span>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </TooltipContent>
          </Tooltip>

          {/* Mobile Sheet Trigger */}
          <div className="md:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  className="glass-surface inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink shadow-[0_12px_32px_-16px_rgba(0,0,0,0.45)] cursor-pointer"
                >
                  <Menu className="h-4 w-4" />
                </button>
              </SheetTrigger>
              <SheetContent>
                <SheetTitle className="text-base font-semibold tracking-tight">
                  Navigate
                </SheetTitle>
                <SheetDescription className="mt-1 text-xs text-ink-muted">
                  {SITE_CONFIG.name} · {SITE_CONFIG.shortLocation}
                </SheetDescription>
                <nav aria-label="Mobile navigation" className="mt-5 grid gap-2">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeSection === item.id
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault()
                          handleLink(item.id)
                        }}
                        className={cn(
                          'flex min-h-[48px] items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition-colors',
                          isActive
                            ? 'border-accent/40 bg-accent-soft text-accent'
                            : 'border-line bg-subtle text-ink hover:border-line-strong',
                        )}
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="h-4 w-4 opacity-70" />
                      </a>
                    )
                  })}
                </nav>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      onOpenCommand()
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl border border-line-strong bg-elevated px-4 text-xs font-medium text-ink cursor-pointer"
                  >
                    <Command className="h-3.5 w-3.5" />
                    Command Menu
                  </button>
                  {SITE_CONFIG.socials.github && (
                    <a
                      href={SITE_CONFIG.socials.github}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-subtle px-4 text-xs font-medium text-ink"
                    >
                      <GithubIcon className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
