import { lazy, Suspense } from 'react'
import { motion } from 'motion/react'
import { Gamepad2, Stamp, Tv, Zap } from 'lucide-react'
import { STAMPS_META } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { playGameCartridge, playModalOpen } from '@/lib/sound'
import { cn } from '@/lib/utils'

const LazySleepPinGame = lazy(() =>
  import('@/components/games/SleepPinGame').then((m) => ({ default: m.SleepPinGame })),
)
const LazyTvRemoteLabGame = lazy(() =>
  import('@/components/games/TvRemoteLabGame').then((m) => ({ default: m.TvRemoteLabGame })),
)
const LazySwitchboardGame = lazy(() =>
  import('@/components/games/SwitchboardGame').then((m) => ({ default: m.SwitchboardGame })),
)

export type ArcadeGameId = 'sleeppin' | 'tv-lab' | 'switchboard'

interface ArcadeSectionProps {
  activeGame: ArcadeGameId
  onChangeGame: (game: ArcadeGameId) => void
  onOpenProjectById: (id: string) => void
}

const GAME_TABS: { id: ArcadeGameId; label: string; stamp: string; icon: typeof Gamepad2 }[] = [
  { id: 'sleeppin', label: 'SleepPin Sim', stamp: 'ST-01', icon: Gamepad2 },
  { id: 'switchboard', label: 'Catch Good', stamp: 'ST-02', icon: Zap },
  { id: 'tv-lab', label: 'ADB TV Lab', stamp: 'ST-03', icon: Tv },
]

export function ArcadeSection({
  activeGame,
  onChangeGame,
  onOpenProjectById,
}: ArcadeSectionProps) {
  const { stamps, hasStamp, openPass } = usePassport()

  return (
    <section
      id="arcade"
      aria-labelledby="arcade-heading"
      className="relative w-full px-4 py-20 sm:px-6 md:py-28 lg:px-8"
      style={{ backgroundColor: 'var(--bg-sage)' }}
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-tram">
              Chapter 03 · Soft Sage Stamp Lab
            </p>
            <h2
              id="arcade-heading"
              className="display-section mt-2 font-extrabold text-ink"
            >
              Play the{' '}
              <span className="serif-accent font-normal text-vermilion">
                proof
              </span>
              , skip the hype.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              Three quick interactive mini-games tied to SleepPin, spotting smart ad &amp; code tickets before they drop, and unlocking a custom Android TV launcher with a working D-Pad remote.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playModalOpen()
              openPass()
            }}
            className="ink-btn inline-flex min-h-[46px] w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-ochre px-4 font-mono text-xs font-bold text-[#1E1D1B] cursor-pointer"
          >
            <Stamp className="h-4 w-4" />
            Transit Pass: {stamps.length}/{STAMPS_META.length}
          </button>
        </div>

        {/* Game Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Interactive mini-games"
          className="mb-6 flex flex-wrap gap-2.5"
        >
          {GAME_TABS.map((tab, idx) => {
            const active = activeGame === tab.id
            const Icon = tab.icon
            const stampId =
              tab.id === 'sleeppin' ? 'sleeppin' : tab.id === 'tv-lab' ? 'root' : 'instincts'
            const earned = hasStamp(stampId)
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  playGameCartridge(idx)
                  onChangeGame(tab.id)
                }}
                className={cn(
                  'ink-btn-sm relative inline-flex min-h-[48px] items-center gap-2.5 rounded-xl px-4 text-xs font-bold cursor-pointer',
                  active ? 'bg-vermilion text-[#FFFCF5]' : 'bg-stock text-ink',
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold',
                    earned
                      ? 'border-current bg-tram text-[#FFFCF5]'
                      : active
                        ? 'border-[#FFFCF5]/50'
                        : 'border-ink/40 bg-sand text-ink-muted',
                  )}
                >
                  {earned ? '✓' : tab.stamp}
                </span>
              </button>
            )
          })}
        </div>

        {/* Active Game Panel (lazy-loaded) */}
        <motion.div
          key={activeGame}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Suspense
            fallback={
              <div className="ink-card flex min-h-[300px] items-center justify-center rounded-2xl bg-stock p-8 font-mono text-xs text-ink-muted">
                Loading game cartridge…
              </div>
            }
          >
            {activeGame === 'sleeppin' && (
              <LazySleepPinGame
                onOpenCaseStudy={() => onOpenProjectById('sleeppin')}
              />
            )}
            {activeGame === 'tv-lab' && (
              <LazyTvRemoteLabGame
                onOpenCaseStudy={() => onOpenProjectById('android-tv-suite')}
              />
            )}
            {activeGame === 'switchboard' && <LazySwitchboardGame />}
          </Suspense>
        </motion.div>
      </div>
    </section>
  )
}
