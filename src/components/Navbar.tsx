import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Moon, Search, Stamp, Sun, Volume2, VolumeX } from 'lucide-react'
import { NAV_ITEMS, SITE_CONFIG, STAMPS_META, type SectionId } from '@/data/portfolio'
import type { EditorialTheme } from '@/hooks/usePreferences'
import { useCursorLabel, usePassport } from '@/context/contexts'
import {
  isAudioUnlocked,
  playCardPluck,
  playEasterEggFanfare,
  playModalOpen,
  playNavTick,
  subscribeAudioUnlock,
} from '@/lib/sound'
import { cn } from '@/lib/utils'

interface NavbarProps {
  activeSection: SectionId
  theme: EditorialTheme
  soundEnabled: boolean
  onToggleTheme: (e: React.MouseEvent<HTMLButtonElement>) => void
  onToggleSound: () => void
  onOpenCatalog: () => void
  onNavigate: (id: SectionId) => void
}

export function Navbar({
  activeSection,
  theme,
  soundEnabled,
  onToggleTheme,
  onToggleSound,
  onOpenCatalog,
  onNavigate,
}: NavbarProps) {
  const { stamps, openPass, allCollected, showToastNote } = usePassport()
  const { bindCursor } = useCursorLabel()
  const [scrolled, setScrolled] = useState(false)
  const [audioUnlocked, setAudioUnlocked] = useState(isAudioUnlocked)
  const [brandTaps, setBrandTaps] = useState(0)

  useEffect(() => subscribeAudioUnlock(setAudioUnlocked), [])

  // Show subtle audio cue whenever audio is muted/inactive, hide once active
  const showWakeHint = !soundEnabled || !audioUnlocked

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {/* Editorial Top Header */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,padding] duration-250',
          scrolled
            ? 'border-b-[1.5px] border-ink py-2.5 backdrop-blur-md'
            : 'border-b border-transparent py-3.5 md:py-4',
        )}
        style={{ backgroundColor: scrolled ? 'var(--header-bg)' : 'transparent' }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          {/* Stamped Brand Monogram */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault()
              const next = brandTaps + 1
              if (next >= 2) {
                setBrandTaps(0)
                const titles = [
                  'Chief Bug Negotiator',
                  'Full-Stack Chai Drinker',
                  'Anti-Bloatware TV Specialist',
                ]
                playEasterEggFanfare()
                showToastNote(
                  'SECRET TITLE UNLOCKED',
                  titles[Math.floor(Math.random() * titles.length)] ?? titles[0]!,
                )
              } else {
                setBrandTaps(next)
                playCardPluck(0)
                onNavigate('hero')
              }
            }}
            {...bindCursor('CLICK')}
            className="inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap text-ink"
          >
            <span className="ink-btn-sm inline-flex h-11 w-11 items-center justify-center rounded-lg bg-vermilion font-display text-base font-black text-white">
              {SITE_CONFIG.monogram}
            </span>
            <span className="hidden flex-col leading-none lg:flex">
              <span className="font-display text-base font-black tracking-tight">
                {SITE_CONFIG.name}
              </span>
              <span className="font-mono text-[10px] font-bold tracking-wider text-ink-muted">
                {SITE_CONFIG.shortLocation}
              </span>
            </span>
          </a>

          {/* Center Editorial Nav Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="ink-card hidden items-center gap-0.5 rounded-full px-1.5 py-1 md:flex"
          >
            {NAV_ITEMS.map((item, idx) => {
              const active = activeSection === item.id
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    playNavTick(idx)
                    onNavigate(item.id)
                  }}
                  aria-current={active ? 'location' : undefined}
                  className={cn(
                    'relative whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-colors lg:px-4',
                    active ? 'text-[#FFFCF5]' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="editorial-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-vermilion"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              )
            })}
          </nav>

          {/* Right Utility Strip */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Transit Pass Ticket Stub Button */}
            <button
              type="button"
              onClick={() => {
                playModalOpen()
                openPass()
              }}
              aria-label={`Open Transit Pass (${stamps.length} of ${STAMPS_META.length} stamps collected)`}
              {...bindCursor('CLICK')}
              className={cn(
                'ink-btn-sm inline-flex h-10 min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 font-mono text-xs font-bold cursor-pointer sm:px-3',
                allCollected
                  ? 'bg-ochre text-white'
                  : 'bg-stock text-ink',
              )}
            >
              <Stamp className="h-3.5 w-3.5 text-vermilion" />
              <span className="tabular-nums">
                {stamps.length}/{STAMPS_META.length}
              </span>
              <span className="hidden xl:inline">Stamps</span>
            </button>

            {/* Index Card Catalog Search (Cmd/Ctrl+K) */}
            <button
              type="button"
              onClick={() => {
                playModalOpen()
                onOpenCatalog()
              }}
              aria-label="Open index catalog (Cmd/Ctrl + K)"
              className="ink-btn-sm hidden h-10 min-h-[40px] items-center gap-1.5 rounded-lg bg-stock px-2.5 font-mono text-[11px] font-semibold text-ink cursor-pointer sm:inline-flex"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">⌘K</span>
            </button>

            {/* Sound Foley Toggle (MUTED by default, subtle wake hint if saved ON after refresh) */}
            <div className="relative">
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={
                  showWakeHint
                    ? 'Click anywhere to wake audio, or click to mute'
                    : soundEnabled
                      ? 'Mute tactile sound effects'
                      : 'Enable tactile sound effects'
                }
                aria-pressed={soundEnabled}
                title={
                  showWakeHint
                    ? 'Click anywhere to wake audio'
                    : soundEnabled
                      ? 'Foley audio: ON'
                      : 'Foley audio: MUTED'
                }
                className={cn(
                  'ink-btn-sm relative inline-flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-lg cursor-pointer',
                  soundEnabled ? 'bg-tram text-[#FFFCF5]' : 'bg-stock text-ink-muted',
                )}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}

                {showWakeHint && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-1 -top-1 flex h-2.5 w-2.5"
                  >
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ochre opacity-80" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-ink bg-ochre" />
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showWakeHint && (
                  <motion.span
                    initial={{ opacity: 0, y: -4, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.94 }}
                    transition={{ duration: 0.2 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-[calc(100%+8px)] whitespace-nowrap rounded-md border-[1.5px] border-ink bg-stock px-2 py-1 font-mono text-[9.5px] font-bold tracking-wide text-ink shadow-[2px_2px_0_var(--shadow-ink)]"
                  >
                    Tap for audio
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle (Paper / Desk) */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'paper' ? 'Late-Night Desk dark' : 'Warm Paper light'} theme`}
              className="ink-btn-sm inline-flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-stock text-ink cursor-pointer"
            >
              <motion.span
                key={theme}
                initial={{ rotate: -40, opacity: 0, scale: 0.7 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className="inline-flex"
              >
                {theme === 'paper' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4 text-ochre" />
                )}
              </motion.span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Floating Navigation Pill (< 768px, >= 44px tap targets) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-3 bottom-3 z-40 md:hidden"
      >
        <div className="ink-card mx-auto flex max-w-sm items-center justify-around gap-1 rounded-2xl bg-stock/95 p-1.5 backdrop-blur-md">
          {NAV_ITEMS.map((item, idx) => {
            const active = activeSection === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  playNavTick(idx)
                  onNavigate(item.id)
                }}
                className={cn(
                  'relative flex min-h-[44px] flex-1 items-center justify-center rounded-xl px-2 text-xs font-bold transition-colors',
                  active ? 'text-[#FFFCF5]' : 'text-ink-muted',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-vermilion"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            )
          })}
        </div>
      </nav>
    </>
  )
}
