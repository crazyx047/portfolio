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
} from 'lucide-react'
import { SLEEPPIN_STOPS } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { firePaperConfetti } from '@/lib/confetti'
import { playBell, playClick, playCtaSound, playKnock, playSuccess } from '@/lib/sound'

interface SleepPinGameProps {
  onOpenCaseStudy: () => void
}

type Phase = 'ready' | 'riding' | 'hit' | 'missed' | 'won'

export function SleepPinGame({ onOpenCaseStudy }: SleepPinGameProps) {
  const { collectStamp, hasStamp } = usePassport()
  const [phase, setPhase] = useState<Phase>('ready')
  const [stopIdx, setStopIdx] = useState(0)
  const [progress, setProgress] = useState(6)
  const [earbudsOn, setEarbudsOn] = useState(true)
  const [feedback, setFeedback] = useState('')

  const rafRef = useRef<number>(0)
  const lastTsRef = useRef<number>(0)
  const progressRef = useRef(6)

  const stop = SLEEPPIN_STOPS[stopIdx]!
  const blackout = stop.flightMode && progress > 34 && progress < 68

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [])

  const dropPin = useCallback(
    (pct: number) => {
      stopLoop()
      const diff = pct - stop.targetPct
      const absDiff = Math.abs(diff)
      if (absDiff <= stop.tolerancePct) {
        playBell()
        const msg = absDiff <= 3.5 ? 'BULLSEYE WAKE-UP!' : 'STOP CAUGHT!'
        setFeedback(msg)
        if (stopIdx === SLEEPPIN_STOPS.length - 1) {
          setPhase('won')
          playSuccess()
          firePaperConfetti('game')
          collectStamp('sleeppin')
        } else {
          setPhase('hit')
        }
      } else {
        playKnock()
        setFeedback(diff < 0 ? 'Too early — try again!' : 'Overshot your stop!')
        setPhase('missed')
      }
    },
    [stop, stopIdx, stopLoop, collectStamp],
  )

  useEffect(() => {
    if (phase !== 'riding') {
      stopLoop()
      return
    }
    lastTsRef.current = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - lastTsRef.current) / 1000, 0.05)
      lastTsRef.current = now
      const next = progressRef.current + stop.speedPctPerSec * dt
      progressRef.current = next
      setProgress(next)
      if (next >= 96) {
        dropPin(96)
        return
      }
      rafRef.current = window.requestAnimationFrame(tick)
    }
    rafRef.current = window.requestAnimationFrame(tick)
    return stopLoop
  }, [phase, stop, dropPin, stopLoop])

  useEffect(() => {
    if (phase !== 'riding') return
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        dropPin(progressRef.current)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, dropPin])

  const startLeg = (idx: number) => {
    playClick()
    setStopIdx(idx)
    progressRef.current = 6
    setProgress(6)
    setFeedback('')
    setPhase('riding')
  }

  const resetAll = () => {
    playCtaSound('reset')
    stopLoop()
    setStopIdx(0)
    progressRef.current = 6
    setProgress(6)
    setFeedback('')
    setPhase('ready')
  }

  const zoneLeft = stop.targetPct - stop.tolerancePct
  const zoneWidth = stop.tolerancePct * 2

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-dashed border-ink/30 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-ink bg-vermilion px-2 py-0.5 font-mono text-[10px] font-bold text-[#FCFEFA]">
              ST-01 · 1-TAP REFLEX
            </span>
            <span className="font-mono text-[11px] font-bold text-ink-muted">
              Stop {stopIdx + 1}/{SLEEPPIN_STOPS.length}
            </span>
            {hasStamp('sleeppin') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tram bg-tram/12 px-2 py-0.5 font-mono text-[10px] font-bold text-tram">
                <Stamp className="h-3 w-3" />
                STAMPED
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold text-ink">
            SleepPin Drop · {stop.target}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClick()
              setEarbudsOn((v) => !v)
            }}
            className={`ink-btn-sm inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 font-mono text-[10px] font-bold cursor-pointer ${
              earbudsOn ? 'bg-tram text-[#FCFEFA]' : 'bg-ochre text-[#141A24]'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" />
            {earbudsOn ? 'Earbuds' : 'Speaker'}
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="ink-btn-sm inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sand px-3 font-mono text-[10px] font-bold text-ink cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Minimalist Risograph Metro Track */}
      <div className="blueprint-grid mt-6 rounded-2xl border-[1.5px] border-ink bg-sand/70 p-5 sm:p-8">
        <div className="mb-3 flex items-center justify-between font-mono text-[11px] font-bold text-ink-muted">
          <span>{stop.origin}</span>
          <span className="inline-flex items-center gap-1.5 text-vermilion">
            {stop.flightMode ? <Plane className="h-3.5 w-3.5" /> : <TrainFront className="h-3.5 w-3.5" />}
            {blackout ? 'FLIGHT MODE BLACKOUT' : stop.target}
          </span>
        </div>

        <div className="relative h-14 w-full rounded-full border-2 border-ink bg-stock shadow-[3px_3px_0_var(--shadow-ink)]">
          {/* Marigold target station zone */}
          <div
            style={{ left: `${zoneLeft}%`, width: `${zoneWidth}%` }}
            className="absolute inset-y-1 rounded-full border-[1.5px] border-ink bg-ochre/85"
          />

          {/* Moving Cobalt train bead */}
          <motion.div
            animate={{ left: `${progress}%`, opacity: blackout ? 0.35 : 1 }}
            transition={{ duration: 0.04 }}
            className="absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink bg-vermilion text-[#FCFEFA] shadow-[2px_2px_0_var(--shadow-ink)]"
          >
            {stop.flightMode ? <Plane className="h-4 w-4" /> : <TrainFront className="h-4 w-4" />}
          </motion.div>
        </div>

        <p className="mt-4 text-center font-mono text-xs font-bold text-ink">
          {feedback || 'Tap the button (or press Space) when the pin enters the gold zone!'}
        </p>
      </div>

      {/* Single Big Crisp CTA */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        {phase === 'ready' && (
          <button
            type="button"
            onClick={() => startLeg(0)}
            className="ink-btn inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-vermilion px-6 font-display text-base font-extrabold text-[#FCFEFA] cursor-pointer"
          >
            <BellRing className="h-5 w-5" />
            Start Ride
          </button>
        )}

        {phase === 'riding' && (
          <button
            type="button"
            onClick={() => dropPin(progressRef.current)}
            className="ink-btn inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-ochre px-6 font-display text-base font-extrabold text-white cursor-pointer"
          >
            <BellRing className="h-5 w-5" />
            WAKE ME NOW!
          </button>
        )}

        {phase === 'hit' && (
          <button
            type="button"
            onClick={() => startLeg(stopIdx + 1)}
            className="ink-btn inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-tram px-6 font-display text-base font-extrabold text-[#FCFEFA] cursor-pointer"
          >
            Next Stop ({stopIdx + 2}/{SLEEPPIN_STOPS.length}) →
          </button>
        )}

        {phase === 'missed' && (
          <button
            type="button"
            onClick={() => startLeg(stopIdx)}
            className="ink-btn inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#D42A68] px-6 font-display text-base font-extrabold text-[#FCFEFA] cursor-pointer"
          >
            Retry This Stop
          </button>
        )}

        {phase === 'won' && (
          <>
            <button
              type="button"
              onClick={resetAll}
              className="ink-btn inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-tram px-6 font-display text-base font-extrabold text-[#FCFEFA] cursor-pointer"
            >
              All 3 Caught! Ride Again
            </button>
            <button
              type="button"
              onClick={onOpenCaseStudy}
              className="ink-btn-sm inline-flex min-h-[52px] items-center gap-1.5 rounded-xl bg-sand px-5 text-xs font-bold text-ink cursor-pointer"
            >
              SleepPin Notes
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
