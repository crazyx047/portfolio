import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
  Stamp,
  Tv,
  Zap,
} from 'lucide-react'
import { usePassport } from '@/context/contexts'
import { firePaperConfetti } from '@/lib/confetti'
import { playBeep, playCtaSound, playKnock, playSuccess } from '@/lib/sound'

interface TvRemoteLabGameProps {
  onOpenCaseStudy: () => void
}

const HOMES = [
  { id: 'ads', label: 'Ad Carousel', pkg: 'com.vendor.ads', good: false },
  { id: 'bloat', label: 'Promo Wall', pkg: 'com.tv.bloat', good: false },
  { id: 'clean', label: 'gathin.tvhome', pkg: 'com.gathin.tvhome', good: true },
] as const

export function TvRemoteLabGame({ onOpenCaseStudy }: TvRemoteLabGameProps) {
  const { collectStamp, hasStamp } = usePassport()
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0)
  const [okTaps, setOkTaps] = useState(0)
  const [idx, setIdx] = useState(0)
  const [bloat, setBloat] = useState(100)
  const [msg, setMsg] = useState('Step 1: Press OK 3× to unlock wireless ADB.')

  const onOk = () => {
    if (step === 0) {
      const next = okTaps + 1
      setOkTaps(next)
      playBeep(480 + next * 120)
      if (next >= 3) {
        setStep(1)
        setMsg('Step 2: Pick com.gathin.tvhome and press OK.')
      } else {
        setMsg(`${3 - next} more tap${3 - next === 1 ? '' : 's'} to unlock ADB!`)
      }
      return
    }
    if (step === 1) {
      const choice = HOMES[idx]!
      if (!choice.good) {
        playKnock()
        setMsg(`Nope — ${choice.label} is bloated! Pick gathin.tvhome.`)
        return
      }
      playBeep(820)
      setStep(2)
      setMsg('Step 3: Hit FLUSH 3× to boot clean at 60fps!')
      return
    }
    if (step === 2) {
      const nextBloat = Math.max(0, bloat - 34)
      setBloat(nextBloat)
      playBeep(660 + (100 - nextBloat) * 3)
      if (nextBloat === 0) {
        setStep(3)
        setMsg('Clean custom TV home booted! Living room rescued.')
        playSuccess()
        firePaperConfetti('game')
        collectStamp('root')
      } else {
        setMsg(`${nextBloat}% bloat left — keep flushing!`)
      }
    }
  }

  const move = (dir: -1 | 1) => {
    if (step !== 1) return
    playBeep(420)
    setIdx((prev) => (prev + dir + HOMES.length) % HOMES.length)
  }

  const reset = () => {
    playCtaSound('reset')
    setStep(0)
    setOkTaps(0)
    setIdx(0)
    setBloat(100)
    setMsg('Step 1: Press OK 3× to unlock wireless ADB.')
  }

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-dashed border-ink/30 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-ink bg-tram px-2 py-0.5 font-mono text-[10px] font-bold text-[#FCFEFA]">
              ST-03 · POCKET REMOTE
            </span>
            {hasStamp('root') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tram bg-tram/12 px-2 py-0.5 font-mono text-[10px] font-bold text-tram">
                <Stamp className="h-3 w-3" />
                STAMPED
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold text-ink">
            ADB TV Quick-Boot
          </h3>
        </div>

        <button
          type="button"
          onClick={reset}
          className="ink-btn-sm inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sand px-3 font-mono text-[10px] font-bold text-ink cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
        {/* CRT-styled Monitor Screen */}
        <div className="crt-screen rounded-2xl border-2 border-ink bg-[#0B050F] p-5 text-white md:col-span-8">
          <div className="mb-4 flex items-center justify-between font-mono text-[10px]">
            <span className="inline-flex items-center gap-1.5 text-[#F2B43A]">
              <Tv className="h-3.5 w-3.5" />
              {step === 3 ? 'com.gathin.tvhome · 60fps' : `STEP ${step + 1} / 3`}
            </span>
            <span className="text-[#3CD0AF]">
              {step === 0 ? `ADB ${okTaps}/3` : step === 2 ? `${bloat}% cache` : step === 3 ? 'BOOTED' : 'SELECT HOME'}
            </span>
          </div>

          {step === 0 && (
            <div className="flex min-h-[150px] flex-col items-center justify-center gap-3 rounded-xl border border-[#EDF2F7]/20 bg-[#161F2E] p-4 text-center">
              <p className="font-display text-lg font-extrabold">Developer Mode Locked</p>
              <div className="flex gap-2">
                {[0, 1, 2].map((pip) => (
                  <span
                    key={pip}
                    className={`h-4 w-10 rounded-full border border-[#EDF2F7]/50 ${
                      okTaps > pip ? 'bg-[#3CD0AF]' : 'bg-transparent'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="grid min-h-[150px] grid-cols-3 gap-2.5">
              {HOMES.map((home, i) => (
                <button
                  key={home.id}
                  type="button"
                  onClick={() => {
                    setIdx(i)
                    if (!home.good) {
                      playKnock()
                      setMsg(`Nope — ${home.label} is full of ads!`)
                    } else {
                      playBeep(820)
                      setStep(2)
                      setMsg('Step 3: Hit FLUSH 3× to boot clean at 60fps!')
                    }
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 p-2.5 text-center transition-transform cursor-pointer ${
                    idx === i
                      ? home.good
                        ? 'scale-[1.03] border-[#3CD0AF] bg-[#0F6B59] text-[#FCFEFA]'
                        : 'scale-[1.03] border-[#F2B43A] bg-[#D42A68] text-[#FCFEFA]'
                      : 'border-[#EDF2F7]/25 bg-[#161F2E] text-[#A0B0C4]'
                  }`}
                >
                  <span className="font-display text-xs font-extrabold sm:text-sm">
                    {home.label}
                  </span>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="flex min-h-[150px] flex-col items-center justify-center gap-4 rounded-xl border border-[#EDF2F7]/20 bg-[#161F2E] p-5">
              <p className="font-mono text-xs font-bold text-[#F2B43A]">
                Clearing laggy stock launcher cache…
              </p>
              <div className="h-5 w-full max-w-sm overflow-hidden rounded-full border border-[#EDF2F7]/50 bg-[#080C14]">
                <div
                  style={{ width: `${bloat}%` }}
                  className="h-full bg-[#F15C92] transition-all duration-200"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex min-h-[150px] flex-col items-center justify-center gap-3 rounded-xl border border-[#3CD0AF] bg-[#0F6B59]/35 p-5 text-center">
              <CheckCircle2 className="h-9 w-9 text-[#3CD0AF]" />
              <p className="font-display text-xl font-extrabold text-[#FCFEFA]">
                Zero Bloat. Clean Home!
              </p>
              <button
                type="button"
                onClick={onOpenCaseStudy}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#FCFEFA]/60 bg-[#0F6B59] px-3.5 font-mono text-[11px] font-bold text-[#FCFEFA] cursor-pointer"
              >
                Read ADB Notes
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Minimalist Pocket D-Pad Remote */}
        <div className="flex flex-col items-center gap-3 rounded-2xl border-[1.5px] border-ink bg-sand p-5 shadow-[4px_4px_0_var(--shadow-ink)] md:col-span-4">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink-muted">
            Remote Control
          </span>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Move left"
              onClick={() => move(-1)}
              className="ink-btn-sm flex h-12 w-12 items-center justify-center rounded-xl bg-stock text-ink cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOk}
              className="ink-btn flex h-16 w-16 items-center justify-center rounded-full bg-vermilion font-mono text-sm font-extrabold text-[#FCFEFA] cursor-pointer"
            >
              {step === 2 ? <Zap className="h-5 w-5" /> : 'OK'}
            </button>

            <button
              type="button"
              aria-label="Move right"
              onClick={() => move(1)}
              className="ink-btn-sm flex h-12 w-12 items-center justify-center rounded-xl bg-stock text-ink cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <p className="text-center font-mono text-[10px] font-semibold text-ink-muted">
            {msg}
          </p>
        </div>
      </div>
    </div>
  )
}
