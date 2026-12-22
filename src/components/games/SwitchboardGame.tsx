import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  CheckCircle2,
  Flame,
  Play,
  RotateCcw,
  ShieldAlert,
  Stamp,
  Timer,
} from 'lucide-react'
import { SWITCHBOARD_TICKETS, type SwitchboardTicket } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { firePaperConfetti } from '@/lib/confetti'
import { playClick, playCopyChime, playKnock, playStamp, playSuccess } from '@/lib/sound'

const ROUND_SECONDS = 25

function shuffleTickets(): SwitchboardTicket[] {
  const copy = [...SWITCHBOARD_TICKETS]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

type Phase = 'idle' | 'playing' | 'done'

interface StampFlash {
  id: number
  label: 'BLOCKED!' | 'PASSED!' | 'OOPS!'
  good: boolean
  why: string
}

export function SwitchboardGame() {
  const { collectStamp, hasStamp } = usePassport()
  const [phase, setPhase] = useState<Phase>('idle')
  const [queue, setQueue] = useState<SwitchboardTicket[]>(() => SWITCHBOARD_TICKETS)
  const [idx, setIdx] = useState(0)
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS)
  const [score, setScore] = useState(0)
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [budget, setBudget] = useState(1000)
  const [flash, setFlash] = useState<StampFlash | null>(null)
  const [copied, setCopied] = useState(false)

  const lockRef = useRef(false)
  const current = queue[idx % queue.length]!

  const finishRound = useCallback(() => {
    setPhase('done')
    playSuccess()
    firePaperConfetti('game')
    collectStamp('instincts')
  }, [collectStamp])

  // Countdown timer — trigger finishRound directly inside interval callback
  useEffect(() => {
    if (phase !== 'playing') return
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          window.setTimeout(finishRound, 0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [phase, finishRound])

  const handleSort = useCallback(
    (choice: 'block' | 'pass') => {
      if (phase !== 'playing' || lockRef.current) return
      lockRef.current = true
      const isRight = choice === current.correct

      if (isRight) {
        const nextStreak = streak + 1
        setStreak(nextStreak)
        setBestStreak((b) => Math.max(b, nextStreak))
        setHits((h) => h + 1)
        const mult = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 1
        setScore((s) => s + 100 * mult)
        if (choice === 'block') {
          setBudget((b) => Math.min(b + 80, 1600))
        } else {
          setBudget((b) => Math.min(b + 40, 1600))
        }
        playStamp()
        setFlash({
          id: Date.now(),
          label: choice === 'block' ? 'BLOCKED!' : 'PASSED!',
          good: true,
          why: current.why,
        })
      } else {
        setStreak(0)
        setMisses((m) => m + 1)
        setBudget((b) => Math.max(b - 140, 100))
        playKnock()
        setFlash({
          id: Date.now(),
          label: 'OOPS!',
          good: false,
          why: current.why,
        })
      }

      window.setTimeout(() => {
        setIdx((i) => i + 1)
        lockRef.current = false
      }, 170)
    },
    [phase, current, streak],
  )

  // Keyboard shortcuts while playing (A / Left = Block, D / Right = Pass)
  useEffect(() => {
    if (phase !== 'playing') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault()
        handleSort('block')
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault()
        handleSort('pass')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, handleSort])

  const startRound = () => {
    playClick()
    setQueue(shuffleTickets())
    setIdx(0)
    setTimeLeft(ROUND_SECONDS)
    setScore(0)
    setHits(0)
    setMisses(0)
    setStreak(0)
    setBestStreak(0)
    setBudget(1000)
    setFlash(null)
    setCopied(false)
    lockRef.current = false
    setPhase('playing')
  }

  const total = hits + misses
  const accuracy = total > 0 ? Math.round((hits / total) * 100) : 0
  const laneBadgeColor =
    current.lane === 'Google Ads'
      ? 'bg-ochre text-[#1E1D1B]'
      : current.lane === 'Web & SQL'
        ? 'bg-tram text-[#FFFCF5]'
        : 'bg-vermilion text-[#FFFCF5]'

  const multiplier = streak >= 5 ? 3 : streak >= 3 ? 2 : 1

  const copyReceipt = () => {
    playCopyChime()
    void navigator.clipboard?.writeText(
      `Bid & Bug Switchboard: ${score} pts · ${accuracy}% accuracy · Best streak x${bestStreak} — played on Tuhin Karmakar's portfolio!`,
    )
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-4 sm:p-7">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-[1.5px] border-dashed border-ink/35 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-ink bg-ochre px-2 py-0.5 font-mono text-[10px] font-bold text-[#1E1D1B]">
              GAME 03
            </span>
            <span className="font-mono text-[11px] font-bold text-ink-muted">
              25s Arcade · Ads + Code Triage
            </span>
            {hasStamp('instincts') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tram bg-tram/12 px-2 py-0.5 font-mono text-[10px] font-bold text-tram">
                <Stamp className="h-3 w-3" />
                ST-04 EARNED
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">
            Bid &amp; Bug Switchboard
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            Fast-sort incoming search queries and code slips: <strong className="text-vermilion">BLOCK</strong> waste &amp; bugs, <strong className="text-tram">PASS</strong> clean traffic &amp; code.
          </p>
        </div>

        {/* Live Telemetry Counters */}
        <div className="grid grid-cols-3 gap-2 font-mono">
          <div className="rounded-xl border-[1.5px] border-ink bg-sand px-3 py-2 text-center">
            <p className="text-[9px] font-bold uppercase text-ink-muted">Timer</p>
            <p className={`text-sm font-extrabold tabular-nums ${timeLeft <= 6 && phase === 'playing' ? 'text-vermilion' : 'text-ink'}`}>
              <Timer className="mr-0.5 inline h-3 w-3" />
              {timeLeft}s
            </p>
          </div>
          <div className="rounded-xl border-[1.5px] border-ink bg-sand px-3 py-2 text-center">
            <p className="text-[9px] font-bold uppercase text-ink-muted">Streak</p>
            <p className="text-sm font-extrabold tabular-nums text-vermilion">
              <Flame className="mr-0.5 inline h-3 w-3" />
              {streak} {multiplier > 1 ? `×${multiplier}` : ''}
            </p>
          </div>
          <div className="rounded-xl border-[1.5px] border-ink bg-sand px-3 py-2 text-center">
            <p className="text-[9px] font-bold uppercase text-ink-muted">Score</p>
            <p className="text-sm font-extrabold tabular-nums text-tram">{score}</p>
          </div>
        </div>
      </div>

      {/* Simulated Arcade Budget Bar */}
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between font-mono text-[10px] font-bold text-ink-muted">
          <span>Simulated Budget Shield</span>
          <span className="tabular-nums text-ink">₹{budget.toLocaleString('en-IN')} / ₹1,600</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-ink bg-sand">
          <motion.div
            animate={{ width: `${Math.min((budget / 1600) * 100, 100)}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="h-full bg-gradient-to-r from-vermilion via-ochre to-tram"
          />
        </div>
      </div>

      {/* Interactive Desk Rail */}
      <div className="mt-5">
        {phase === 'idle' && (
          <div className="blueprint-grid ink-card flex flex-col items-center justify-center rounded-2xl bg-sand/65 p-7 text-center sm:p-10">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-vermilion">
              Ready at the switchboard
            </p>
            <h4 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
              25 seconds. Zero bad clicks.
            </h4>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-ink-muted sm:text-sm">
              Swipe each ticket slip left/right, tap the big desk switches below, or use <kbd className="rounded border border-ink bg-stock px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink">← / A</kbd> and <kbd className="rounded border border-ink bg-stock px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink">→ / D</kbd>.
            </p>
            <button
              type="button"
              onClick={startRound}
              className="ink-btn mt-6 inline-flex min-h-[54px] items-center gap-2.5 rounded-xl bg-vermilion px-7 text-sm font-extrabold text-[#FFFCF5] cursor-pointer"
            >
              <Play className="h-4 w-4" />
              Open 25s Shift
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="space-y-4">
            {/* Incoming Ticket Stage */}
            <div className="blueprint-grid relative flex min-h-[190px] items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-ink bg-sand/65 p-4 sm:p-6">
              {/* Time progress hairline at top */}
              <div className="absolute inset-x-0 top-0 h-1.5 bg-stock/60">
                <motion.div
                  animate={{ width: `${(timeLeft / ROUND_SECONDS) * 100}%` }}
                  transition={{ duration: 0.9, ease: 'linear' }}
                  className="h-full bg-vermilion"
                />
              </div>

              <AnimatePresence mode="popLayout">
                <motion.div
                  key={`${current.id}-${idx}`}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.45}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -70) handleSort('block')
                    else if (info.offset.x > 70) handleSort('pass')
                  }}
                  initial={{ opacity: 0, y: 20, scale: 0.94, rotate: -2 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: idx % 2 === 0 ? -0.8 : 0.8 }}
                  exit={{ opacity: 0, scale: 0.88, y: -12 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className="ink-card-lg w-full max-w-lg cursor-grab rounded-xl bg-stock p-5 text-left active:cursor-grabbing sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded border border-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${laneBadgeColor}`}
                    >
                      {current.lane}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-ink-muted">
                      {current.valueLabel}
                    </span>
                  </div>

                  <p className="mt-4 font-mono text-base font-bold leading-snug text-ink sm:text-xl">
                    “{current.query}”
                  </p>

                  <p className="mt-3 font-mono text-[10px] text-ink-muted">
                    ← Swipe left to BLOCK · Swipe right to PASS →
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Slammed Feedback Stamp */}
              <AnimatePresence>
                {flash && (
                  <motion.div
                    key={flash.id}
                    initial={{ scale: 1.5, opacity: 0, rotate: -14 }}
                    animate={{ scale: 1, opacity: 1, rotate: -6 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                    className={`pointer-events-none absolute right-4 top-5 rounded-lg border-2 border-dashed px-3 py-1 font-mono text-xs font-extrabold tracking-widest shadow-[3px_3px_0_var(--shadow-ink)] ${
                      flash.good
                        ? 'border-tram bg-stock text-tram'
                        : 'border-vermilion bg-stock text-vermilion'
                    }`}
                  >
                    {flash.label}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Instant micro-reason bar */}
            <div className="min-h-[38px] rounded-xl border-[1.5px] border-dashed border-ink/40 bg-sand/55 px-4 py-2 text-center font-mono text-[11px] font-semibold text-ink">
              {flash ? (
                <span className={flash.good ? 'text-tram' : 'text-vermilion'}>
                  {flash.good ? '✓ ' : '✗ '}
                  {flash.why}
                </span>
              ) : (
                <span className="text-ink-muted">
                  Triage quickly — every 3-in-a-row unlocks a score multiplier!
                </span>
              )}
            </div>

            {/* Two Giant Tactile Switchboard Buttons */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => handleSort('block')}
                className="ink-btn flex min-h-[60px] items-center justify-center gap-2 rounded-xl bg-vermilion px-4 text-sm font-extrabold text-[#FFFCF5] cursor-pointer sm:text-base"
              >
                <ShieldAlert className="h-5 w-5 shrink-0" />
                <span>BLOCK</span>
                <kbd className="hidden rounded border border-[#FFFCF5]/45 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                  A
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => handleSort('pass')}
                className="ink-btn flex min-h-[60px] items-center justify-center gap-2 rounded-xl bg-tram px-4 text-sm font-extrabold text-[#FFFCF5] cursor-pointer sm:text-base"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>PASS</span>
                <kbd className="hidden rounded border border-[#FFFCF5]/45 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                  D
                </kbd>
              </button>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="ink-card rounded-2xl bg-sand p-6 text-center sm:p-8"
          >
            <span className="inline-block rounded-full border-[1.5px] border-ink bg-ochre px-3 py-1 font-mono text-[11px] font-bold text-[#1E1D1B]">
              SHIFT RECEIPT · ST-04 PUNCHED
            </span>
            <h4 className="mt-3 font-display text-3xl font-extrabold text-ink">
              {score.toLocaleString('en-IN')} pts
            </h4>
            <p className="mt-1 text-sm text-ink-muted">
              {hits} right · {misses} missed · <strong className="text-ink">{accuracy}% accuracy</strong> · Best streak{' '}
              <strong className="text-vermilion">×{bestStreak}</strong>
            </p>
            <p className="mt-2 font-mono text-[11px] text-tram">
              Simulated Budget Shield finished at ₹{budget.toLocaleString('en-IN')}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={copyReceipt}
                className="ink-btn inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-tram px-5 text-xs font-bold text-[#FFFCF5] cursor-pointer"
              >
                {copied ? 'Receipt Copied!' : 'Copy Score Receipt'}
              </button>
              <button
                type="button"
                onClick={startRound}
                className="ink-btn inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-stock px-5 text-xs font-bold text-ink cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Play Another Shift
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
