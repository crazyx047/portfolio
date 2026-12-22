import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
  Stamp,
  Terminal,
  Trash2,
  Tv,
  Zap,
} from 'lucide-react'
import { PROJECTS } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { firePaperConfetti } from '@/lib/confetti'
import { playBeep, playCardPluck, playCtaSound, playKnock, playSuccess } from '@/lib/sound'

interface TvRemoteLabGameProps {
  onOpenCaseStudy: () => void
}

const TILE_SHORT_LABELS: Record<string, string> = {
  sleeppin: 'SleepPin',
  'android-tv-suite': 'TV Suite',
  'ai-video-pipeline': 'AI Video',
  'bca-web-builds': 'BCA Web',
}

const LAUNCHER_OPTIONS = [
  { id: 'stock', name: 'Stock Ad Home', pkg: 'com.vendor.ads', good: false },
  { id: 'promo', name: 'Promo Carousel', pkg: 'com.smart.bloat', good: false },
  { id: 'gathin', name: 'Clean Launcher', pkg: 'com.gathin.tvhome', good: true },
] as const

export function TvRemoteLabGame({ onOpenCaseStudy }: TvRemoteLabGameProps) {
  const { collectStamp, hasStamp } = usePassport()
  // Phase: 0 = unlock dev mode (3 OK taps), 1 = D-pad select launcher, 2 = flush cache (3 taps), 3 = booted!
  const [phase, setPhase] = useState<0 | 1 | 2 | 3>(0)
  const [devTaps, setDevTaps] = useState(0)
  const [cursorIdx, setCursorIdx] = useState(0)
  const [cachePct, setCachePct] = useState(100)
  const [hintMsg, setHintMsg] = useState('Tap OK 3 times to unlock Developer Mode & ADB.')
  const [logs, setLogs] = useState<string[]>([
    '# Living room TV frozen on ad-heavy launcher…',
    '# Tip: Tap OK 3× to unlock wireless ADB.',
  ])

  const pushLog = (line: string) => {
    setLogs((prev) => [...prev.slice(-5), line])
  }

  const handleDevTap = () => {
    if (phase !== 0) return
    const next = devTaps + 1
    setDevTaps(next)
    playBeep(520 + next * 120)
    if (next < 3) {
      pushLog(`# Build number tapped (${next}/3) — ${3 - next} more…`)
      setHintMsg(`${3 - next} more OK tap${3 - next === 1 ? '' : 's'} to enable ADB!`)
    } else {
      pushLog('$ adb connect 192.168.1.42:5555 ✓')
      setHintMsg('Use ← / → to highlight com.gathin.tvhome, then press OK.')
      setPhase(1)
    }
  }

  const moveCursor = (dir: -1 | 1) => {
    if (phase !== 1) return
    playBeep(460)
    setCursorIdx((i) => (i + dir + LAUNCHER_OPTIONS.length) % LAUNCHER_OPTIONS.length)
  }

  const confirmLauncher = (overrideIdx?: number) => {
    if (phase !== 1) return
    const chosenIdx = overrideIdx ?? cursorIdx
    setCursorIdx(chosenIdx)
    const option = LAUNCHER_OPTIONS[chosenIdx]!
    if (!option.good) {
      playKnock()
      pushLog(`! skipped ${option.pkg} (still full of ads)`)
      setHintMsg(`Not ${option.name}! Pick com.gathin.tvhome.`)
      return
    }
    playBeep(820)
    pushLog('$ adb shell cmd package set-home-activity com.gathin.tvhome/.Home ✓')
    setHintMsg('Now mash FLUSH 3× to clear the frozen cache and boot!')
    setPhase(2)
  }

  const handleFlush = () => {
    if (phase !== 2) return
    const nextPct = Math.max(cachePct - 34, 0)
    setCachePct(nextPct)
    playBeep(680 + (100 - nextPct) * 3)
    if (nextPct > 0) {
      pushLog(`$ adb shell pm trim-caches → ${nextPct}% bloat left…`)
      setHintMsg(`Keep going! ${nextPct}% cache left to clear.`)
    } else {
      playSuccess()
      pushLog('$ reboot-home → com.gathin.tvhome running at 60fps!')
      setHintMsg('Living room rescued! Tap any tile to read the build notes.')
      setPhase(3)
      firePaperConfetti('game')
      collectStamp('root')
    }
  }

  const handleOkPress = () => {
    if (phase === 0) handleDevTap()
    else if (phase === 1) confirmLauncher()
    else if (phase === 2) handleFlush()
  }

  const reset = () => {
    playCtaSound('reset')
    setPhase(0)
    setDevTaps(0)
    setCursorIdx(0)
    setCachePct(100)
    setHintMsg('Tap OK 3 times to unlock Developer Mode & ADB.')
    setLogs([
      '# Living room TV frozen on ad-heavy launcher…',
      '# Tip: Tap OK 3× to unlock wireless ADB.',
    ])
  }

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-4 sm:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-[1.5px] border-dashed border-ink/35 pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-ink bg-tram px-2 py-0.5 font-mono text-[10px] font-bold text-[#FFFCF5]">
              GAME 03
            </span>
            <span className="font-mono text-[11px] font-bold text-ink-muted">
              Interactive D-Pad · ADB + Git Bash
            </span>
            {hasStamp('root') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tram bg-tram/12 px-2 py-0.5 font-mono text-[10px] font-bold text-tram">
                <Stamp className="h-3 w-3" />
                ST-03 EARNED
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">
            Unfreeze the Living Room
          </h3>
          <p className="mt-1 text-sm text-ink-muted">{hintMsg}</p>
        </div>

        <button
          type="button"
          onClick={reset}
          className="ink-btn-sm inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-sand px-3 font-mono text-[11px] font-bold text-ink cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Main Split: TV + compact D-Pad dock directly underneath on mobile */}
      <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:mt-6 lg:grid-cols-12 lg:gap-6">
        <div className="min-w-0 space-y-4 lg:col-span-8">
          {/* Retro TV Frame */}
          <div className="ink-card overflow-hidden rounded-2xl bg-[#1E1D1B] p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2 pb-2 font-mono text-[10px] text-[#B8B0A2]">
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <Tv className="h-3.5 w-3.5 shrink-0 text-[#E8B44C]" />
                <span className="truncate">
                  {phase === 3 ? 'com.gathin.tvhome · 60fps' : `Settings · Step ${phase + 1}/3`}
                </span>
              </span>
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  phase === 3 ? 'bg-[#63AA92]' : 'bg-[#E06346]'
                }`}
              />
            </div>

            {/* Phase 0: Tap Build Number / OK 3× */}
            {phase === 0 && (
              <div className="rounded-xl border border-[#F5F1E8]/20 bg-[#2A2420] p-4 text-[#F5F1E8]">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#E8B44C]">
                  About Device · Wireless ADB
                </p>
                <button
                  type="button"
                  onClick={handleDevTap}
                  className="mt-3 flex min-h-[68px] w-full items-center justify-between rounded-xl border-[1.5px] border-[#E8B44C] bg-[#191714] px-4 py-3 text-left transition-transform active:scale-[0.98] cursor-pointer"
                >
                  <div>
                    <p className="font-display text-base font-bold text-[#F5F1E8]">
                      Build Number
                    </p>
                    <p className="font-mono text-[10px] text-[#B8B0A2]">
                      Tap here or press OK ({devTaps}/3)
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        className={`h-3.5 w-3.5 rounded-full border border-[#F5F1E8]/50 ${
                          devTaps > dot ? 'bg-[#63AA92]' : 'bg-transparent'
                        }`}
                      />
                    ))}
                  </div>
                </button>
              </div>
            )}

            {/* Phase 1: D-Pad Launcher Picker */}
            {phase === 1 && (
              <div className="rounded-xl border border-[#F5F1E8]/20 bg-[#2A2420] p-3.5 text-[#F5F1E8] sm:p-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#E8B44C]">
                  Choose Default Home Activity
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {LAUNCHER_OPTIONS.map((opt, idx) => {
                    const selected = cursorIdx === idx
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => confirmLauncher(idx)}
                        className={`flex min-h-[64px] flex-col items-start justify-between rounded-xl border-2 p-3 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[#E8B44C] bg-[#191714] shadow-[0_0_0_2px_rgba(232,180,76,0.25)]'
                            : 'border-[#F5F1E8]/20 bg-[#191714]/60'
                        }`}
                      >
                        <span className="font-display text-xs font-bold text-[#F5F1E8]">
                          {opt.name}
                        </span>
                        <span
                          className={`font-mono text-[9.5px] ${
                            opt.good ? 'text-[#63AA92]' : 'text-[#E06346]'
                          }`}
                        >
                          {opt.pkg}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Phase 2: Cache Flush Meter */}
            {phase === 2 && (
              <div className="rounded-xl border border-[#F5F1E8]/20 bg-[#2A2420] p-4 text-[#F5F1E8]">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-bold text-[#E06346]">Stutter Cache Bloat</span>
                  <span className="font-bold text-[#E8B44C] tabular-nums">{cachePct}%</span>
                </div>
                <div className="mt-3 h-5 w-full overflow-hidden rounded-full border border-[#F5F1E8]/40 bg-[#191714] p-0.5">
                  <motion.div
                    animate={{ width: `${cachePct}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#63AA92] via-[#E8B44C] to-[#E06346]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleFlush}
                  className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#F5F1E8] bg-[#63AA92] px-4 text-xs font-extrabold text-[#141A17] cursor-pointer active:translate-y-0.5"
                >
                  <Trash2 className="h-4 w-4" />
                  Tap to Flush Cache &amp; Boot
                </button>
              </div>
            )}

            {/* Phase 3: Booted Clean Launcher */}
            {phase === 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="rounded-xl border border-[#63AA92] bg-[#16201C] p-3.5 text-[#F5F1E8] sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-base font-bold sm:text-lg">
                    Clean Home · Tuhin’s Projects
                  </p>
                  <span className="shrink-0 rounded bg-[#63AA92] px-2 py-0.5 font-mono text-[9px] font-bold text-[#141A17]">
                    NO ADS
                  </span>
                </div>
                <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
                  {PROJECTS.map((proj, idx) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        playCardPluck(idx)
                        onOpenCaseStudy()
                      }}
                      className="flex min-h-[60px] flex-col items-start justify-between rounded-lg border border-[#F5F1E8]/25 bg-[#23201C] p-2.5 text-left transition-colors hover:border-[#E8B44C] cursor-pointer"
                    >
                      <span className="font-mono text-[9px] text-[#E8B44C]">
                        {proj.folioNumber}
                      </span>
                      <span className="font-display text-xs font-bold leading-tight">
                        {TILE_SHORT_LABELS[proj.id] ?? proj.title}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Mobile Compact D-Pad Remote Dock (< lg) — sits RIGHT UNDER the TV */}
          <div className="ink-card rounded-2xl bg-[#23201C] p-3 text-[#F2ECE1] lg:hidden">
            <div className="mb-2 flex items-center justify-between px-1 font-mono text-[9px] font-bold tracking-[0.18em] text-[#B8B0A2]">
              <span>TK-REMOTE v3</span>
              <span className={phase === 3 ? 'text-[#63AA92]' : 'text-[#E8B44C]'}>
                {phase === 3 ? 'BOOTED ✓' : phase === 0 ? 'TAP OK ×3' : phase === 1 ? 'PICK & OK' : 'FLUSH ×3'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                aria-label="Move selection left"
                onClick={() => moveCursor(-1)}
                disabled={phase !== 1}
                className="flex min-h-[50px] items-center justify-center rounded-xl border-[1.5px] border-[#F2ECE1] bg-[#2D2823] text-[#F2ECE1] disabled:opacity-35 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleOkPress}
                disabled={phase === 3}
                className="col-span-2 flex min-h-[50px] items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-[#F2ECE1] bg-[#E8B44C] text-xs font-extrabold text-[#191714] shadow-[2px_2px_0_#0A0908] disabled:bg-[#63AA92] cursor-pointer active:translate-y-0.5"
              >
                {phase === 3 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    DONE
                  </>
                ) : phase === 2 ? (
                  <>
                    <Zap className="h-4 w-4" />
                    FLUSH
                  </>
                ) : (
                  'OK'
                )}
              </button>
              <button
                type="button"
                aria-label="Move selection right"
                onClick={() => moveCursor(1)}
                disabled={phase !== 1}
                className="flex min-h-[50px] items-center justify-center rounded-xl border-[1.5px] border-[#F2ECE1] bg-[#2D2823] text-[#F2ECE1] disabled:opacity-35 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Terminal Log Window */}
          <div className="ink-card overflow-hidden rounded-xl bg-[#191714] p-3.5 font-mono text-[10.5px] leading-relaxed text-[#F2ECE1] sm:p-4 sm:text-[11px]">
            <div className="mb-2 flex items-center gap-2 border-b border-[#F2ECE1]/15 pb-1.5 text-[10px] text-[#E8B44C]">
              <Terminal className="h-3.5 w-3.5" />
              Git Bash Output
            </div>
            <div className="space-y-1 overflow-x-auto">
              {logs.map((line, i) => (
                <p
                  key={`${line}-${i}`}
                  className={`break-words ${
                    line.startsWith('$')
                      ? 'text-[#63AA92]'
                      : line.startsWith('!')
                        ? 'text-[#E06346]'
                        : 'text-[#B5ADA0]'
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          </div>

          {phase === 3 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-ink bg-ochre/35 p-4">
              <p className="font-serif text-base italic text-ink">
                “Life is too short to wait four seconds for a living-room remote to register one arrow press.”
              </p>
              <button
                type="button"
                onClick={() => {
                  playCtaSound('work')
                  onOpenCaseStudy()
                }}
                className="ink-btn-sm inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-ink px-4 text-xs font-bold text-ink-inverse cursor-pointer"
              >
                Read ADB Case Study
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Desktop Upright Interactive Remote (lg+) */}
        <div className="hidden lg:col-span-4 lg:block">
          <div className="ink-card-lg mx-auto max-w-[260px] rounded-[30px] bg-[#23201C] p-5 text-[#F2ECE1]">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#B8B0A2]">
                TK-REMOTE v3
              </span>
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  phase === 3 ? 'bg-[#63AA92]' : 'bg-[#E06346]'
                }`}
              />
            </div>

            {/* Interactive D-Pad Ring */}
            <div className="mx-auto grid w-[164px] grid-cols-3 gap-2">
              <div />
              <div className="h-10 rounded-lg border border-[#F2ECE1]/15 bg-[#2D2823]/40" aria-hidden="true" />
              <div />

              <button
                type="button"
                aria-label="Move selection left"
                onClick={() => moveCursor(-1)}
                disabled={phase !== 1}
                className="flex h-12 items-center justify-center rounded-xl border-[1.5px] border-[#F2ECE1] bg-[#2D2823] text-[#F2ECE1] transition-transform hover:bg-[#3A332C] disabled:opacity-35 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleOkPress}
                disabled={phase === 3}
                className="flex h-12 items-center justify-center rounded-full border-[1.5px] border-[#F2ECE1] bg-[#E8B44C] font-mono text-xs font-extrabold text-[#191714] shadow-[2px_2px_0_#0A0908] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 disabled:bg-[#63AA92] cursor-pointer"
              >
                {phase === 3 ? '✓' : 'OK'}
              </button>

              <button
                type="button"
                aria-label="Move selection right"
                onClick={() => moveCursor(1)}
                disabled={phase !== 1}
                className="flex h-12 items-center justify-center rounded-xl border-[1.5px] border-[#F2ECE1] bg-[#2D2823] text-[#F2ECE1] transition-transform hover:bg-[#3A332C] disabled:opacity-35 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>

              <div />
              <div className="h-10 rounded-lg border border-[#F2ECE1]/15 bg-[#2D2823]/40" aria-hidden="true" />
              <div />
            </div>

            {/* Dedicated Flush button */}
            <button
              type="button"
              onClick={handleFlush}
              disabled={phase !== 2}
              className={`mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#F2ECE1] px-4 text-xs font-extrabold transition-transform cursor-pointer disabled:cursor-default ${
                phase === 2
                  ? 'bg-[#63AA92] text-[#141A17] shadow-[3px_3px_0_#0A0908] hover:-translate-y-0.5'
                  : 'bg-[#2D2823]/60 text-[#B8B0A2]/60'
              }`}
            >
              <Trash2 className="h-4 w-4" />
              Flush Cache &amp; Boot
            </button>

            <p className="mt-4 text-center font-mono text-[9.5px] text-[#B8B0A2]">
              {phase === 0
                ? `Tap OK ${3 - devTaps}× to unlock ADB`
                : phase === 1
                  ? '← / → then press OK'
                  : phase === 2
                    ? `Flush cache (${cachePct}% left)`
                    : 'com.gathin.tvhome live!'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
