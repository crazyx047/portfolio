import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  BellRing,
  Headphones,
  Plane,
  RotateCcw,
  Stamp,
  TrainFront,
  WifiOff,
} from 'lucide-react'
import { SLEEPPIN_STOPS } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { firePaperConfetti } from '@/lib/confetti'
import { playBell, playClick, playCtaSound, playKnock, playSuccess } from '@/lib/sound'

interface SleepPinGameProps {
  onOpenCaseStudy: () => void
}

interface StopResult {
  stopName: string
  offsetMeters: number
  hit: boolean
  verdict: string
}

type Phase = 'ready' | 'riding' | 'feedback' | 'won' | 'missed'

export function SleepPinGame({ onOpenCaseStudy }: SleepPinGameProps) {
  const { collectStamp, hasStamp } = usePassport()
  const [phase, setPhase] = useState<Phase>('ready')
  const [stopIdx, setStopIdx] = useState(0)
  const [progress, setProgress] = useState(6) // 0..100
  const [earbudsOn, setEarbudsOn] = useState(true)
  const [results, setResults] = useState<StopResult[]>([])
  const [lastResult, setLastResult] = useState<StopResult | null>(null)

  const rafRef = useRef<number>(0)
  const lastTsRef = useRef<number>(0)
  const progressRef = useRef(6)

  const stop = SLEEPPIN_STOPS[stopIdx]!
  const flightBlackout = stop.flightMode && progress > 34 && progress < 68

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [])

  const evaluateRing = useCallback(
    (pct: number) => {
      stopLoop()
      const diff = pct - stop.targetPct
      const absDiff = Math.abs(diff)
      const hit = absDiff <= stop.tolerancePct
      const meters = Math.round(diff * 12)

      const verdict = hit
        ? absDiff <= 3.5
          ? 'Pinpoint wake-up!'
          : 'Nailed the platform!'
        : diff < 0
          ? 'Woke up too early!'
          : 'Overshot the stop!'

      const result: StopResult = {
        stopName: stop.target,
        offsetMeters: meters,
        hit,
        verdict,
      }
      setLastResult(result)

      if (hit) {
        playBell()
        const nextResults = [...results, result]
        setResults(nextResults)
        if (stopIdx === SLEEPPIN_STOPS.length - 1) {
          setPhase('won')
          playSuccess()
          firePaperConfetti('game')
          collectStamp('sleeppin')
        } else {
          setPhase('feedback')
        }
      } else {
        playKnock()
        setPhase('missed')
      }
    },
    [stop, stopIdx, results, stopLoop, collectStamp],
  )

  // Main 60fps train animation loop
  useEffect(() => {
    if (phase !== 'riding') {
      stopLoop()
      return
    }
    lastTsRef.current = performance.now()

    const tick = (now: number) => {
      const dt = Math.min((now - lastTsRef.current) / 1000, 0.05)
      lastTsRef.current = now
      const wobble = 1 + Math.sin(now * 0.008) * 0.14
      const next = progressRef.current + stop.speedPctPerSec * wobble * dt
      progressRef.current = next
      setProgress(next)

      if (next >= 98) {
        evaluateRing(98)
        return
      }
      rafRef.current = window.requestAnimationFrame(tick)
    }

    rafRef.current = window.requestAnimationFrame(tick)
    return stopLoop
  }, [phase, stop, evaluateRing, stopLoop])

  // Spacebar shortcut while riding
  useEffect(() => {
    if (phase !== 'riding') return
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        evaluateRing(progressRef.current)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, evaluateRing])

  const startStop = (index: number) => {
    playClick()
    setStopIdx(index)
    progressRef.current = 4
    setProgress(4)
    setLastResult(null)
    setPhase('riding')
  }

  const resetAll = () => {
    playCtaSound('reset')
    stopLoop()
    setStopIdx(0)
    setResults([])
    setLastResult(null)
    progressRef.current = 6
    setProgress(6)
    setPhase('ready')
  }

  const zoneLeft = stop.targetPct - stop.tolerancePct
  const zoneWidth = stop.tolerancePct * 2

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-5 sm:p-7">
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-[1.5px] border-dashed border-ink/35 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-ink bg-vermilion px-2 py-0.5 font-mono text-[10px] font-bold text-[#FFFCF5]">
              GAME 01
            </span>
            <span className="font-mono text-[11px] font-bold text-ink-muted">
              {stop.label}
            </span>
            {hasStamp('sleeppin') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tram bg-tram/12 px-2 py-0.5 font-mono text-[10px] font-bold text-tram">
                <Stamp className="h-3 w-3" />
                ST-01 EARNED
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">
            Don’t Miss Your Stop!
          </h3>
          <p className="mt-1 text-sm text-ink-muted">{stop.hint}</p>
        </div>

        {/* Authentic SleepPin Feature Toggles */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              playClick()
              setEarbudsOn((v) => !v)
            }}
            aria-pressed={earbudsOn}
            className={`ink-btn-sm inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 font-mono text-[10px] font-bold cursor-pointer ${
              earbudsOn ? 'bg-tram text-[#FFFCF5]' : 'bg-sand text-ink'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" />
            {earbudsOn ? 'Earbuds Only' : 'Speaker Fallback'}
          </button>

          {stop.flightMode && (
            <span className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border-[1.5px] border-ink bg-ochre px-2.5 font-mono text-[10px] font-bold text-[#1E1D1B]">
              <Plane className="h-3.5 w-3.5" />
              Flight Mode Active
            </span>
          )}
        </div>
      </div>

      {/* Illustrated Kolkata Train Track */}
      <div className="blueprint-grid relative mt-6 overflow-hidden rounded-xl border-[1.5px] border-ink bg-sand/75 px-4 pb-6 pt-12 sm:px-6">
        {/* Flight mode blackout banner */}
        {flightBlackout && (
          <div className="absolute inset-x-4 top-3 z-20 flex items-center justify-center gap-2 rounded-lg border-[1.5px] border-ink bg-[#1E1D1B] px-3 py-1.5 font-mono text-[10px] font-bold text-[#E8B44C]">
            <WifiOff className="h-3.5 w-3.5" />
            GPS dropped — trust the SleepPin elapsed-time timer!
          </div>
        )}

        {/* Station markers */}
        <div className="relative mb-6 h-20">
          {/* Golden Geofence Ring */}
          <div
            style={{ left: `${zoneLeft}%`, width: `${zoneWidth}%` }}
            className="absolute bottom-0 top-2 rounded-xl border-2 border-dashed border-ink bg-ochre/40 transition-opacity"
          >
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-ink bg-ochre px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#1E1D1B]">
              {stop.target}
            </span>
          </div>

          {/* Rail line */}
          <div className="absolute inset-x-0 bottom-3 h-2 rounded-full border-[1.5px] border-ink bg-stock" />
          <div className="absolute inset-x-0 bottom-1 h-1 border-b-2 border-dashed border-ink/50" />

          {/* Moving Train */}
          <motion.div
            animate={{
              left: `${Math.min(Math.max(progress, 2), 94)}%`,
              y: phase === 'riding' ? [0, -2, 0] : 0,
            }}
            transition={{
              left: { duration: 0.04, ease: 'linear' },
              y: { duration: 0.4, repeat: phase === 'riding' ? Infinity : 0 },
            }}
            className={`absolute bottom-4 -translate-x-1/2 transition-opacity ${
              flightBlackout ? 'opacity-25' : 'opacity-100'
            }`}
          >
            <div className="ink-card flex items-center gap-1.5 rounded-xl bg-vermilion px-3 py-2 text-[#FFFCF5]">
              <TrainFront className="h-4 w-4" />
              <span className="font-mono text-[10px] font-bold">
                {phase === 'riding' ? 'Zzz' : 'PIN'}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Station names strip */}
        <div className="flex justify-between font-mono text-[10px] font-bold text-ink-muted">
          {stop.stopsAlongLine.map((s) => (
            <span
              key={s}
              className={s === stop.target ? 'text-vermilion underline decoration-2' : ''}
            >
              {s}
            </span>
          ))}
        </div>

        {/* SleepPin Elapsed Timer Fallback Bar */}
        {stop.flightMode && (
          <div className="mt-4">
            <div className="mb-1 flex justify-between font-mono text-[10px] font-bold text-ink">
              <span>SleepPin Offline Timer</span>
              <span>{Math.round(progress)}% ETA</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-ink bg-stock">
              <div
                style={{ width: `${Math.min(progress, 100)}%` }}
                className="h-full bg-tram"
              />
            </div>
          </div>
        )}
      </div>

      {/* Controls & Outcome Receipt */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {phase === 'ready' && (
            <button
              type="button"
              onClick={() => startStop(0)}
              className="ink-btn inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-vermilion px-6 text-sm font-bold text-[#FFFCF5] cursor-pointer"
            >
              <TrainFront className="h-4 w-4" />
              Start Commute (3 Stops)
            </button>
          )}

          {phase === 'riding' && (
            <button
              type="button"
              onClick={() => evaluateRing(progressRef.current)}
              className="ink-btn inline-flex min-h-[56px] items-center gap-2.5 rounded-xl bg-ochre px-8 text-base font-extrabold text-[#1E1D1B] cursor-pointer"
            >
              <BellRing className="h-5 w-5" />
              RING ALARM (Space)
            </button>
          )}

          {phase === 'feedback' && lastResult && (
            <button
              type="button"
              onClick={() => startStop(stopIdx + 1)}
              className="ink-btn inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-tram px-6 text-sm font-bold text-[#FFFCF5] cursor-pointer"
            >
              Next Stop: {SLEEPPIN_STOPS[stopIdx + 1]?.target} →
            </button>
          )}

          {phase === 'missed' && (
            <button
              type="button"
              onClick={() => startStop(stopIdx)}
              className="ink-btn inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-vermilion px-6 text-sm font-bold text-[#FFFCF5] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Retry {stop.target}
            </button>
          )}

          {phase === 'won' && (
            <>
              <button
                type="button"
                onClick={resetAll}
                className="ink-btn inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-sand px-5 text-xs font-bold text-ink cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick()
                  onOpenCaseStudy()
                }}
                className="ink-btn inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-vermilion px-5 text-xs font-bold text-[#FFFCF5] cursor-pointer"
              >
                Read SleepPin Case Study
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Live Feedback Pill */}
        {lastResult && (
          <div
            role="status"
            className={`rounded-xl border-[1.5px] border-ink px-4 py-2.5 font-mono text-xs font-bold shadow-[3px_3px_0_var(--shadow-ink)] ${
              lastResult.hit ? 'bg-tram text-[#FFFCF5]' : 'bg-vermilion text-[#FFFCF5]'
            }`}
          >
            {lastResult.offsetMeters >= 0 ? `+${lastResult.offsetMeters}m` : `${lastResult.offsetMeters}m`} · {lastResult.verdict}
          </div>
        )}
      </div>

      {/* Perforated Printed Ticket Receipt on Completion */}
      {phase === 'won' && results.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 14, rotate: -1 }}
          animate={{ opacity: 1, y: 0, rotate: -0.6 }}
          className="mt-6 rounded-xl border-[1.5px] border-dashed border-ink bg-sand p-4 font-mono text-xs"
        >
          <p className="font-bold uppercase tracking-widest text-vermilion">
            ✓ Perforated Receipt · All 3 Stops Cleared
          </p>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {results.map((r) => (
              <div key={r.stopName} className="rounded-lg border border-ink bg-stock p-2.5">
                <p className="font-bold text-ink">{r.stopName}</p>
                <p className="text-[11px] text-tram">
                  {r.offsetMeters >= 0 ? `+${r.offsetMeters}m` : `${r.offsetMeters}m`} · {r.verdict}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
