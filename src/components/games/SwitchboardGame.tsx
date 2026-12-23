import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Flame, Play, RotateCcw, Stamp, Timer, X } from 'lucide-react'
import { usePassport } from '@/context/contexts'
import { firePaperConfetti } from '@/lib/confetti'
import { playCtaSound, playKnock, playStamp, playSuccess } from '@/lib/sound'

const ROUND_SECONDS = 22
const TRACK_H = 310

interface PressItem {
  label: string
  good: boolean
  tag: string
}

const DECK: PressItem[] = [
  { label: 'Clean SQL Params', good: true, tag: 'CODE' },
  { label: 'Auto-Play TV Ads', good: false, tag: 'BLOAT' },
  { label: 'Negative Keywords', good: true, tag: 'ADS' },
  { label: 'Fake Click Traffic', good: false, tag: 'TRAP' },
  { label: 'Earbud-Only Alarm', good: true, tag: 'UX' },
  { label: 'Uncompressed 40MB Hero', good: false, tag: 'SLOW' },
  { label: 'Offline Fallback', good: true, tag: 'APP' },
  { label: 'Pop-up Spam Wheel', good: false, tag: 'SPAM' },
  { label: 'Fast ADB Launcher', good: true, tag: 'CLI' },
  { label: 'Mystery Billing Fee', good: false, tag: 'TRAP' },
]

interface FallingCard {
  uid: number
  lane: 0 | 1 | 2
  y: number
  speed: number
  item: PressItem
  state: 'falling' | 'stamped' | 'bad'
}

export function SwitchboardGame() {
  const { collectStamp, hasStamp } = usePassport()
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle')
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [cards, setCards] = useState<FallingCard[]>([])
  const [note, setNote] = useState('Stamp only the GOOD build tickets — dodge the bloat!')

  const uidRef = useRef(1)
  const idxRef = useRef(0)
  const spawnRef = useRef(0)
  const lastTsRef = useRef(0)
  const rafRef = useRef(0)
  const cardsRef = useRef<FallingCard[]>([])

  const finish = useCallback(() => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
    setPhase('done')
    playSuccess()
    firePaperConfetti('game')
    collectStamp('instincts')
  }, [collectStamp])

  const spawn = useCallback(() => {
    const busy = new Set(
      cardsRef.current.filter((c) => c.state === 'falling' && c.y < 120).map((c) => c.lane),
    )
    const free = ([0, 1, 2] as const).filter((l) => !busy.has(l))
    if (free.length === 0) return
    const lane = free[Math.floor(Math.random() * free.length)] ?? 1
    const item = DECK[idxRef.current % DECK.length]!
    idxRef.current += 1
    const nextCard: FallingCard = {
      uid: uidRef.current++,
      lane,
      y: -58,
      speed: 62 + Math.random() * 24,
      item,
      state: 'falling',
    }
    cardsRef.current = [...cardsRef.current, nextCard]
    setCards(cardsRef.current)
  }, [])

  useEffect(() => {
    if (phase !== 'playing') return
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(t)
          window.setTimeout(finish, 0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(t)
  }, [phase, finish])

  useEffect(() => {
    if (phase !== 'playing') return
    lastTsRef.current = performance.now()
    spawnRef.current = 120
    const tick = (now: number) => {
      const dt = Math.min((now - lastTsRef.current) / 1000, 0.05)
      lastTsRef.current = now
      spawnRef.current -= dt * 1000
      if (spawnRef.current <= 0) {
        spawn()
        spawnRef.current = 980 + Math.random() * 340
      }
      const next: FallingCard[] = []
      for (const c of cardsRef.current) {
        if (c.state !== 'falling') {
          next.push(c)
          continue
        }
        const ny = c.y + c.speed * dt
        if (ny > TRACK_H + 14) continue
        next.push({ ...c, y: ny })
      }
      cardsRef.current = next
      setCards(next)
      rafRef.current = window.requestAnimationFrame(tick)
    }
    rafRef.current = window.requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current)
    }
  }, [phase, spawn])

  const tap = (card: FallingCard) => {
    if (phase !== 'playing' || card.state !== 'falling') return
    if (card.item.good) {
      const ns = streak + 1
      setStreak(ns)
      setScore((s) => s + 100 * (ns >= 4 ? 3 : ns >= 2 ? 2 : 1))
      setNote(`✓ Stamped: ${card.item.label}`)
      playStamp()
      cardsRef.current = cardsRef.current.map((c) =>
        c.uid === card.uid ? { ...c, state: 'stamped' } : c,
      )
    } else {
      setStreak(0)
      setScore((s) => Math.max(0, s - 60))
      setNote(`× Skipped trap: ${card.item.label}`)
      playKnock()
      cardsRef.current = cardsRef.current.map((c) =>
        c.uid === card.uid ? { ...c, state: 'bad' } : c,
      )
    }
    setCards(cardsRef.current)
    window.setTimeout(() => {
      cardsRef.current = cardsRef.current.filter((c) => c.uid !== card.uid)
      setCards(cardsRef.current)
    }, 220)
  }

  const start = () => {
    playCtaSound('work')
    cardsRef.current = []
    setCards([])
    setScore(0)
    setStreak(0)
    setTimeLeft(ROUND_SECONDS)
    setNote('Tap GOOD blue/green tickets! Dodge magenta traps!')
    setPhase('playing')
  }

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-dashed border-ink/30 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-ink bg-vermilion px-2 py-0.5 font-mono text-[10px] font-bold text-[#FCFEFA]">
              ST-02 · 22S RISO SORT
            </span>
            {hasStamp('instincts') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tram bg-tram/12 px-2 py-0.5 font-mono text-[10px] font-bold text-tram">
                <Stamp className="h-3 w-3" />
                STAMPED
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold text-ink">
            Riso Stamp Dash
          </h3>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-lg border border-ink bg-sand px-2.5 py-1.5 text-ink">
            <Timer className="h-3.5 w-3.5 text-vermilion" />
            {timeLeft}s
          </span>
          <span className="rounded-lg border border-ink bg-ochre px-2.5 py-1.5 text-white">
            {score} pts
          </span>
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-ink bg-[#D42A68] px-2.5 py-1.5 text-[#FCFEFA]">
              <Flame className="h-3.5 w-3.5" />×{streak}
            </span>
          )}
        </div>
      </div>

      {/* 3-Lane Clean Risograph Press Belt */}
      <div
        style={{ height: TRACK_H }}
        className="blueprint-grid relative mt-5 grid grid-cols-3 overflow-hidden rounded-2xl border-[1.5px] border-ink bg-sand/70"
      >
        <div className="border-r border-dashed border-ink/25" />
        <div className="border-r border-dashed border-ink/25" />
        <div />

        {cards.map((c) => {
          const leftPct = c.lane * 33.333 + 1.5
          return (
            <button
              key={c.uid}
              type="button"
              onClick={() => tap(c)}
              style={{
                left: `${leftPct}%`,
                top: `${c.y}px`,
                width: '30.3%',
              }}
              className={`absolute flex min-h-[54px] flex-col items-center justify-center rounded-xl border-[1.5px] border-ink px-2 py-2 text-center shadow-[3px_3px_0_var(--shadow-ink)] transition-transform active:scale-95 cursor-pointer ${
                c.state === 'stamped'
                  ? 'scale-105 bg-tram text-[#FCFEFA]'
                  : c.state === 'bad'
                    ? 'scale-90 bg-[#D42A68] text-[#FCFEFA]'
                    : c.item.good
                      ? 'bg-stock text-ink hover:bg-vermilion hover:text-[#FCFEFA]'
                      : 'bg-stock text-ink hover:bg-[#D42A68] hover:text-[#FCFEFA]'
              }`}
            >
              <span className="font-mono text-[9px] font-bold opacity-70">
                {c.state === 'stamped' ? (
                  <Check className="inline h-3.5 w-3.5" />
                ) : c.state === 'bad' ? (
                  <X className="inline h-3.5 w-3.5" />
                ) : (
                  c.item.tag
                )}
              </span>
              <span className="mt-0.5 text-[11px] font-extrabold leading-tight sm:text-xs">
                {c.item.label}
              </span>
            </button>
          )
        })}

        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-stock/82 p-5 text-center backdrop-blur-[2px]">
            <p className="font-display text-2xl font-extrabold text-ink">
              {phase === 'idle' ? 'Ready to sort?' : `Final Score: ${score}`}
            </p>
            <p className="max-w-xs text-xs font-medium text-ink-muted">{note}</p>
            <button
              type="button"
              onClick={start}
              className="ink-btn inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-vermilion px-6 text-sm font-bold text-[#FCFEFA] cursor-pointer"
            >
              {phase === 'idle' ? <Play className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
              {phase === 'idle' ? 'Start 22s Shift' : 'Play Again'}
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 text-center font-mono text-[11px] font-semibold text-ink-muted">
        {note}
      </p>
    </div>
  )
}
