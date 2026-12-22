import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Copy, RotateCcw, Stamp, ThumbsDown, ThumbsUp } from 'lucide-react'
import { SHIP_OR_KILL_CARDS } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { firePaperConfetti } from '@/lib/confetti'
import { playCopyChime, playClick, playKnock, playSuccess } from '@/lib/sound'

function VuMeter({ label, value, color }: { label: string; value: number; color: string }) {
  const clamped = Math.min(Math.max(value, 5), 100)
  const angle = -60 + (clamped / 100) * 120
  return (
    <div className="ink-card flex flex-col items-center rounded-xl bg-sand/70 p-3">
      <svg viewBox="0 0 120 68" className="h-14 w-28 overflow-visible" aria-hidden="true">
        <path
          d="M 14 58 A 46 46 0 0 1 106 58"
          fill="none"
          stroke="var(--border-ink)"
          strokeOpacity="0.2"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 14 58 A 46 46 0 0 1 106 58"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray="145"
          strokeDashoffset={145 - (145 * clamped) / 100}
        />
        <motion.g
          animate={{ rotate: angle }}
          transition={{ type: 'spring', stiffness: 220, damping: 16 }}
          style={{ originX: '60px', originY: '58px' }}
        >
          <line
            x1="60"
            y1="58"
            x2="60"
            y2="16"
            stroke="var(--border-ink)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="60" cy="58" r="5" fill="var(--border-ink)" />
        </motion.g>
      </svg>
      <p className="mt-1 font-mono text-[10px] font-bold tracking-wider text-ink">
        {label}: {clamped}%
      </p>
    </div>
  )
}

function getPersona(score: number): string {
  if (score === 4) return '4/4 — Principal Chaos-Fixer!'
  if (score === 3) return '3/4 — Sharp Dual-Brain Operator'
  if (score === 2) return '2/4 — Balanced Tinkerer'
  return `${score}/4 — Bold Experiment Mode`
}

export function ShipOrKillGame() {
  const { collectStamp, hasStamp } = usePassport()
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [uptime, setUptime] = useState(64)
  const [roi, setRoi] = useState(58)
  const [feedback, setFeedback] = useState<{ smart: boolean; note: string } | null>(null)
  const [copiedCard, setCopiedCard] = useState(false)

  const done = index >= SHIP_OR_KILL_CARDS.length
  const card = SHIP_OR_KILL_CARDS[index]

  const choose = (side: 'left' | 'right') => {
    if (!card || feedback) return
    const choice = side === 'left' ? card.leftChoice : card.rightChoice
    setUptime((u) => Math.min(Math.max(u + choice.uptimeDelta, 8), 100))
    setRoi((r) => Math.min(Math.max(r + choice.roiDelta, 8), 100))
    if (choice.isSmart) {
      setScore((s) => s + 1)
      playSuccess()
    } else {
      playKnock()
    }
    setFeedback({ smart: choice.isSmart, note: choice.note })

    window.setTimeout(() => {
      setFeedback(null)
      const nextIdx = index + 1
      setIndex(nextIdx)
      if (nextIdx === SHIP_OR_KILL_CARDS.length) {
        firePaperConfetti('game')
        collectStamp('instincts')
      }
    }, 1150)
  }

  const reset = () => {
    playClick()
    setIndex(0)
    setScore(0)
    setUptime(64)
    setRoi(58)
    setFeedback(null)
    setCopiedCard(false)
  }

  const copyScore = () => {
    playCopyChime()
    void navigator.clipboard?.writeText(
      `I scored ${getPersona(score)} (UPTIME ${uptime}%, ROI ${roi}%) on Tuhin Karmakar's portfolio arcade!`,
    )
    setCopiedCard(true)
    window.setTimeout(() => setCopiedCard(false), 2000)
  }

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-[1.5px] border-dashed border-ink/35 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-ink bg-ochre px-2 py-0.5 font-mono text-[10px] font-bold text-[#1E1D1B]">
              GAME 03
            </span>
            <span className="font-mono text-[11px] font-bold text-ink-muted">
              Code + Google Ads · 4 Scenarios
            </span>
            {hasStamp('instincts') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tram bg-tram/12 px-2 py-0.5 font-mono text-[10px] font-bold text-tram">
                <Stamp className="h-3 w-3" />
                ST-04 EARNED
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">
            Ship or Kill?
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            Swipe the card left/right or press a stamp button. Watch both analog VU meters react.
          </p>
        </div>

        {/* Live Analog VU Meters */}
        <div className="flex gap-3">
          <VuMeter label="UPTIME" value={uptime} color="var(--accent-secondary)" />
          <VuMeter label="ROI" value={roi} color="var(--accent-primary)" />
        </div>
      </div>

      {/* Card Stack Area */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          {!done && card ? (
            <motion.div
              key={card.id}
              drag={!feedback ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.45}
              onDragEnd={(_, info) => {
                if (info.offset.x < -85) choose('left')
                else if (info.offset.x > 85) choose('right')
              }}
              initial={{ opacity: 0, y: 18, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.94, rotate: 3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="ink-card rounded-2xl bg-sand/65 p-5 sm:p-7"
            >
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider">
                <span className="rounded border border-ink bg-stock px-2 py-0.5 text-vermilion">
                  {card.domain}
                </span>
                <span className="text-ink-muted">
                  Card {index + 1} / {SHIP_OR_KILL_CARDS.length}
                </span>
              </div>

              <p className="mt-4 font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
                {card.prompt}
              </p>

              {feedback ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`mt-6 rounded-xl border-[1.5px] border-ink px-4 py-3 text-sm font-bold ${
                    feedback.smart
                      ? 'bg-tram text-[#FFFCF5]'
                      : 'bg-vermilion text-[#FFFCF5]'
                  }`}
                >
                  {feedback.smart ? 'Smart call! ' : 'Ouch! '}
                  <span className="font-normal">{feedback.note}</span>
                </motion.div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => choose('left')}
                    className="ink-btn flex min-h-[54px] items-center justify-between rounded-xl bg-tram px-4 text-left text-sm font-bold text-[#FFFCF5] cursor-pointer"
                  >
                    <span>{card.leftChoice.label}</span>
                    <ThumbsDown className="h-4 w-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => choose('right')}
                    className="ink-btn flex min-h-[54px] items-center justify-between rounded-xl bg-vermilion px-4 text-left text-sm font-bold text-[#FFFCF5] cursor-pointer"
                  >
                    <span>{card.rightChoice.label}</span>
                    <ThumbsUp className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="ink-card rounded-2xl bg-sand p-6 text-center sm:p-8"
            >
              <span className="inline-block rounded-full border-[1.5px] border-ink bg-ochre px-3 py-1 font-mono text-[11px] font-bold text-[#1E1D1B]">
                SPRINT COMPLETE
              </span>
              <h4 className="mt-3 font-display text-3xl font-extrabold text-ink">
                {getPersona(score)}
              </h4>
              <p className="mt-2 text-sm text-ink-muted">
                Final readings — UPTIME <strong className="text-ink">{uptime}%</strong> · ROI{' '}
                <strong className="text-ink">{roi}%</strong>
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={copyScore}
                  className="ink-btn inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-tram px-5 text-xs font-bold text-[#FFFCF5] cursor-pointer"
                >
                  {copiedCard ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedCard ? 'Score Copied!' : 'Copy Scorecard'}
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="ink-btn inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-stock px-5 text-xs font-bold text-ink cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Run Again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
