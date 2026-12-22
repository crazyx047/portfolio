import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Flame, Play, RotateCcw, Stamp, Timer } from 'lucide-react'
import { SWITCHBOARD_TICKETS, type SwitchboardTicket } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { firePaperConfetti } from '@/lib/confetti'
import { playCardPluck, playCopyChime, playCtaSound, playKnock, playStamp, playSuccess } from '@/lib/sound'

const ROUND_SECONDS = 30
const BOARD_HEIGHT = 360

interface FallingItem {
  uid: number
  lane: 0 | 1 | 2
  y: number
  speed: number
  ticket: SwitchboardTicket
  status: 'falling' | 'hit' | 'bad'
}

interface PopFeedback {
  id: number
  text: string
  good: boolean
  lane: 0 | 1 | 2
  y: number
}

type Phase = 'idle' | 'playing' | 'done'

export function SwitchboardGame() {
  const { collectStamp, hasStamp } = usePassport()
  const [phase, setPhase] = useState<Phase>('idle')
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS)
  const [items, setItems] = useState<FallingItem[]>([])
  const [score, setScore] = useState(0)
  const [caught, setCaught] = useState(0)
  const [traps, setTraps] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [pops, setPops] = useState<PopFeedback[]>([])
  const [lastTip, setLastTip] = useState('Tap only the GOOD tickets before they reach the bottom!')
  const [copied, setCopied] = useState(false)

  const uidRef = useRef(1)
  const spawnTimerRef = useRef(0)
  const lastTsRef = useRef(0)
  const rafRef = useRef(0)
  const ticketBagRef = useRef<number>(0)
  const itemsRef = useRef<FallingItem[]>([])

  const finishRound = useCallback(() => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
    setPhase('done')
    playSuccess()
    firePaperConfetti('game')
    collectStamp('instincts')
  }, [collectStamp])

  const spawnOne = useCallback(() => {
    const activeLanes = new Set(
      itemsRef.current.filter((it) => it.status === 'falling' && it.y < 140).map((it) => it.lane),
    )
    const freeLanes = ([0, 1, 2] as const).filter((l) => !activeLanes.has(l))
    if (freeLanes.length === 0) return

    const lane = freeLanes[Math.floor(Math.random() * freeLanes.length)] ?? 1
    const ticket = SWITCHBOARD_TICKETS[ticketBagRef.current % SWITCHBOARD_TICKETS.length]!
    ticketBagRef.current += 1

    const item: FallingItem = {
      uid: uidRef.current++,
      lane,
      y: -68,
      speed: 54 + Math.random() * 20, // gentle readable fall speed (px/sec)
      ticket,
      status: 'falling',
    }
    itemsRef.current = [...itemsRef.current, item]
    setItems(itemsRef.current)
  }, [])

  // Countdown clock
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

  // Smooth 60fps falling-tile loop
  useEffect(() => {
    if (phase !== 'playing') return
    lastTsRef.current = performance.now()
    spawnTimerRef.current = 180

    const tick = (now: number) => {
      const dt = Math.min((now - lastTsRef.current) / 1000, 0.05)
      lastTsRef.current = now

      spawnTimerRef.current -= dt * 1000
      if (spawnTimerRef.current <= 0) {
        spawnOne()
        spawnTimerRef.current = 1280 + Math.random() * 480
      }

      const next: FallingItem[] = []
      let missedGood = false
      for (const item of itemsRef.current) {
        if (item.status !== 'falling') {
          next.push(item)
          continue
        }
        const ny = item.y + item.speed * dt
        if (ny > BOARD_HEIGHT + 16) {
          if (item.ticket.correct === 'pass') {
            missedGood = true
          }
          continue
        }
        next.push({ ...item, y: ny })
      }
      if (missedGood) {
        setStreak(0)
      }
      itemsRef.current = next
      setItems(next)
      rafRef.current = window.requestAnimationFrame(tick)
    }

    rafRef.current = window.requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current)
    }
  }, [phase, spawnOne])

  const tapTicket = (item: FallingItem) => {
    if (phase !== 'playing' || item.status !== 'falling') return
    const isGood = item.ticket.correct === 'pass'
    const popId = item.uid * 1000 + caught + traps + 1

    if (isGood) {
      const nextStreak = streak + 1
      const mult = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 1
      const pts = 100 * mult
      setStreak(nextStreak)
      setBestStreak((b) => Math.max(b, nextStreak))
      setCaught((c) => c + 1)
      setScore((s) => s + pts)
      setLastTip(`✓ ${item.ticket.why}`)
      playStamp()
      setPops((p) => [
        ...p,
        { id: popId, text: `+${pts}`, good: true, lane: item.lane, y: Math.max(item.y, 18) },
      ])
    } else {
      setStreak(0)
      setTraps((t) => t + 1)
      setScore((s) => Math.max(s - 50, 0))
      setLastTip(`✗ Trap! ${item.ticket.why}`)
      playKnock()
      setPops((p) => [
        ...p,
        { id: popId, text: '−50', good: false, lane: item.lane, y: Math.max(item.y, 18) },
      ])
    }

    // Mark briefly then remove cleanly
    itemsRef.current = itemsRef.current.map((it) =>
      it.uid === item.uid ? { ...it, status: isGood ? 'hit' : 'bad' } : it,
    )
    setItems(itemsRef.current)

    window.setTimeout(() => {
      itemsRef.current = itemsRef.current.filter((it) => it.uid !== item.uid)
      setItems(itemsRef.current)
    }, 180)
    window.setTimeout(() => {
      setPops((p) => p.filter((x) => x.id !== popId))
    }, 650)
  }

  const startRound = () => {
    playCtaSound('arcade')
    itemsRef.current = []
    setItems([])
    setPops([])
    setTimeLeft(ROUND_SECONDS)
    setScore(0)
    setCaught(0)
    setTraps(0)
    setStreak(0)
    setBestStreak(0)
    setCopied(false)
    setLastTip('Tap only the GOOD tickets before they reach the bottom!')
    setPhase('playing')
  }

  const copyScore = () => {
    playCopyChime()
    void navigator.clipboard?.writeText(
      `Catch the Good Ones: ${score} pts · ${caught} caught · Best streak ×${bestStreak} — on Tuhin Karmakar's portfolio!`,
    )
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const mult = streak >= 5 ? 3 : streak >= 3 ? 2 : 1

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-4 sm:p-7">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-[1.5px] border-dashed border-ink/35 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-ink bg-ochre px-2 py-0.5 font-mono text-[10px] font-bold text-[#1E1D1B]">
              GAME 02
            </span>
            <span className="font-mono text-[11px] font-bold text-ink-muted">
              30s Dropping Tickets · Tap Only Winners
            </span>
            {hasStamp('instincts') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tram bg-tram/12 px-2 py-0.5 font-mono text-[10px] font-bold text-tram">
                <Stamp className="h-3 w-3" />
                ST-02 EARNED
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">
            Catch the Good Ones
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            One rule: <strong className="text-ink">tap the smart ad &amp; code tickets</strong> dropping down. Let the bad ones fall past!
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 font-mono">
          <div className="rounded-xl border-[1.5px] border-ink bg-sand px-3 py-2 text-center">
            <p className="text-[9px] font-bold uppercase text-ink-muted">Time</p>
            <p className={`text-sm font-extrabold tabular-nums ${timeLeft <= 6 && phase === 'playing' ? 'text-vermilion' : 'text-ink'}`}>
              <Timer className="mr-0.5 inline h-3 w-3" />
              {timeLeft}s
            </p>
          </div>
          <div className="rounded-xl border-[1.5px] border-ink bg-sand px-3 py-2 text-center">
            <p className="text-[9px] font-bold uppercase text-ink-muted">Streak</p>
            <p className="text-sm font-extrabold tabular-nums text-vermilion">
              <Flame className="mr-0.5 inline h-3 w-3" />
              {streak}
              {mult > 1 ? ` ×${mult}` : ''}
            </p>
          </div>
          <div className="rounded-xl border-[1.5px] border-ink bg-sand px-3 py-2 text-center">
            <p className="text-[9px] font-bold uppercase text-ink-muted">Score</p>
            <p className="text-sm font-extrabold tabular-nums text-tram">{score}</p>
          </div>
        </div>
      </div>

      {/* Main Play Stage */}
      <div className="mt-5">
        {phase === 'idle' && (
          <div className="blueprint-grid ink-card flex flex-col items-center justify-center rounded-2xl bg-sand/65 p-7 text-center sm:p-10">
            <div className="mb-4 flex flex-wrap justify-center gap-2 font-mono text-[10px] font-bold">
              <span className="rounded-md border-[1.5px] border-ink bg-stock px-2.5 py-1 text-tram">
                ✓ TAP: high-intent ads, safe SQL, fast WebP
              </span>
              <span className="rounded-md border-[1.5px] border-ink bg-stock px-2.5 py-1 text-vermilion">
                ✕ SKIP: spam clicks, raw SQL, huge GIFs
              </span>
            </div>
            <h4 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
              30 seconds. Spot the keepers.
            </h4>
            <button
              type="button"
              onClick={startRound}
              className="ink-btn mt-6 inline-flex min-h-[54px] items-center gap-2.5 rounded-xl bg-vermilion px-7 text-sm font-extrabold text-[#FFFCF5] cursor-pointer"
            >
              <Play className="h-4 w-4" />
              Start 30s Round
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="space-y-3">
            {/* 3-Lane Dropping Board */}
            <div
              className="blueprint-grid relative overflow-hidden rounded-2xl border-[1.5px] border-ink bg-sand/70 select-none"
              style={{ height: `${BOARD_HEIGHT}px` }}
            >
              {/* Time bar */}
              <div className="absolute inset-x-0 top-0 z-20 h-1.5 bg-stock/60">
                <div
                  style={{ width: `${(timeLeft / ROUND_SECONDS) * 100}%` }}
                  className="h-full bg-vermilion transition-[width] duration-1000 linear"
                />
              </div>

              {/* Vertical lane guides */}
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3">
                <div className="border-r border-dashed border-ink/20" />
                <div className="border-r border-dashed border-ink/20" />
                <div />
              </div>

              {/* Falling Tickets */}
              {items.map((item) => {
                const leftPct = item.lane * 33.333 + 1.5
                return (
                  <button
                    key={item.uid}
                    type="button"
                    onClick={() => tapTicket(item)}
                    style={{
                      left: `${leftPct}%`,
                      width: '30.333%',
                      transform: `translate3d(0, ${item.y}px, 0) scale(${
                        item.status === 'hit' ? 1.08 : item.status === 'bad' ? 0.92 : 1
                      })`,
                    }}
                    className={`absolute top-0 z-10 min-h-[60px] rounded-xl border-[1.5px] border-ink px-2 py-2 text-left shadow-[3px_3px_0_var(--shadow-ink)] transition-colors cursor-pointer will-change-transform sm:px-2.5 sm:py-2.5 ${
                      item.status === 'hit'
                        ? 'bg-tram text-[#FFFCF5]'
                        : item.status === 'bad'
                          ? 'bg-vermilion text-[#FFFCF5]'
                          : 'bg-stock text-ink hover:bg-ochre/35 active:scale-95'
                    }`}
                  >
                    <p
                      className={`font-mono text-[8px] font-bold uppercase tracking-wider sm:text-[9px] ${
                        item.status === 'falling' ? 'text-vermilion' : 'text-[#FFFCF5]/90'
                      }`}
                    >
                      {item.ticket.lane}
                    </p>
                    <p className="mt-0.5 line-clamp-2 font-mono text-[9.5px] font-bold leading-tight sm:text-[11px]">
                      {item.ticket.query}
                    </p>
                  </button>
                )
              })}

              {/* Pop Score Badges */}
              <AnimatePresence>
                {pops.map((pop) => (
                  <motion.span
                    key={pop.id}
                    initial={{ opacity: 1, y: pop.y, scale: 0.8 }}
                    animate={{ opacity: 0, y: pop.y - 34, scale: 1.15 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55 }}
                    style={{ left: `${pop.lane * 33.333 + 16.6}%` }}
                    className={`pointer-events-none absolute top-0 z-30 -translate-x-1/2 rounded-md border border-ink px-2 py-0.5 font-mono text-xs font-extrabold ${
                      pop.good ? 'bg-tram text-[#FFFCF5]' : 'bg-vermilion text-[#FFFCF5]'
                    }`}
                  >
                    {pop.text}
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>

            {/* Live single-line tip bar */}
            <div className="min-h-[38px] rounded-xl border-[1.5px] border-dashed border-ink/40 bg-sand/55 px-3 py-2 text-center font-mono text-[11px] font-semibold text-ink">
              {lastTip}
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
              ROUND COMPLETE · ST-02 PUNCHED
            </span>
            <h4 className="mt-3 font-display text-3xl font-extrabold text-ink">
              {score.toLocaleString('en-IN')} pts
            </h4>
            <p className="mt-1 text-sm text-ink-muted">
              <strong className="text-tram">{caught} good caught</strong> ·{' '}
              <strong className="text-vermilion">{traps} traps tapped</strong> · Best streak{' '}
              <strong className="text-ink">×{bestStreak}</strong>
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={copyScore}
                className="ink-btn inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-tram px-5 text-xs font-bold text-[#FFFCF5] cursor-pointer"
              >
                {copied ? 'Score Copied!' : 'Copy Score'}
              </button>
              <button
                type="button"
                onClick={() => {
                  playCardPluck(2)
                  startRound()
                }}
                className="ink-btn inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-stock px-5 text-xs font-bold text-ink cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
