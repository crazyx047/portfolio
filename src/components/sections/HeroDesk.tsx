import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowDownRight, ArrowRight, Gamepad2 } from 'lucide-react'
import {
  DESK_ARTIFACTS,
  HERO_CONTENT,
  SITE_CONFIG,
  type DeskArtifact,
  type SectionId,
} from '@/data/portfolio'
import { useIsFinePointer, useReducedMotionPref } from '@/hooks/usePreferences'
import { useCursorLabel, usePassport } from '@/context/contexts'
import {
  HandDrawnUnderline,
  KolkataRubberStamp,
} from '@/components/TactilePrimitives'
import { playCardPluck, playClick, playCtaSound, playDeskPickup, playFlip, playStamp } from '@/lib/sound'
import { firePaperConfetti } from '@/lib/confetti'

interface HeroDeskProps {
  onNavigate: (id: SectionId) => void
}

function useLiveIst() {
  const [time, setTime] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setTime(
        new Intl.DateTimeFormat('en-IN', {
          timeZone: SITE_CONFIG.timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(now),
      )
      setDate(
        new Intl.DateTimeFormat('en-IN', {
          timeZone: SITE_CONFIG.timezone,
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }).format(now),
      )
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  return { time: time || '--:--:--', date }
}

const DESKTOP_POSITIONS = [
  { left: '3%', top: '3%' },
  { left: '46%', top: '9%' },
  { left: '6%', top: '38%' },
  { left: '49%', top: '44%' },
  { left: '24%', top: '68%' },
]

const ACCENT_STRIP: Record<DeskArtifact['accent'], string> = {
  vermilion: 'bg-vermilion text-[#FFFCF5]',
  tram: 'bg-tram text-[#FFFCF5]',
  ochre: 'bg-ochre text-[#1E1D1B]',
  sand: 'bg-sand text-ink',
}

export function HeroDesk({ onNavigate }: HeroDeskProps) {
  const reduced = useReducedMotionPref()
  const isFine = useIsFinePointer()
  const { bindCursor } = useCursorLabel()
  const { collectStamp, showToastNote } = usePassport()
  const ist = useLiveIst()

  const deskBoundsRef = useRef<HTMLDivElement | null>(null)
  const [zOrder, setZOrder] = useState<string[]>(() =>
    DESK_ARTIFACTS.map((item) => item.id),
  )
  const [flippedId, setFlippedId] = useState<string | null>(null)

  const bringToFront = (id: string) => {
    setZOrder((prev) => {
      if (prev[prev.length - 1] === id) return prev
      return [...prev.filter((item) => item !== id), id]
    })
  }

  return (
    <section
      id="hero"
      aria-label="Cover and interactive desk"
      className="relative flex min-h-[100dvh] w-full items-center overflow-x-clip px-4 pb-20 pt-24 sm:px-6 md:pt-28 lg:px-8"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left Editorial Cover Column */}
        <div className="relative z-10 lg:col-span-7">
          {/* Edition tag + Slammed Kolkata rubber stamp */}
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <motion.span
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-sand px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-ink shadow-[2px_2px_0_var(--shadow-ink)]"
            >
              <span className="h-2 w-2 rounded-full bg-vermilion" />
              {SITE_CONFIG.editionLabel}
            </motion.span>

            <span className="font-mono text-xs font-medium text-ink-muted">
              {HERO_CONTENT.kicker}
            </span>
          </div>

          {/* Staggered Clip-Path Curtain Headline (< 0.85s) */}
          <h1 className="display-hero font-extrabold text-ink">
            <span className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className="block will-change-transform"
                initial={reduced ? false : { y: '108%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.62, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
              >
                Practical{' '}
                <span className="serif-accent font-normal text-vermilion">
                  builds,
                </span>
              </motion.span>
            </span>

            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className="block will-change-transform"
                initial={reduced ? false : { y: '108%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.62, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              >
                sharper{' '}
                <span className="relative inline-block">
                  <span className="serif-accent font-normal text-tram">stops,</span>
                  <HandDrawnUnderline color="var(--accent-primary)" className="-mt-1" />
                </span>
              </motion.span>
            </span>

            <span className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className="block will-change-transform"
                initial={reduced ? false : { y: '108%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.62, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                cleanly <span className="serif-accent font-normal">shipped.</span>
              </motion.span>
            </span>
          </h1>

          {/* Grounded Human Copy */}
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-[17px]"
          >
            <strong className="font-semibold text-ink">{SITE_CONFIG.name}</strong> —{' '}
            {HERO_CONTENT.intro}
          </motion.p>

          {/* Tactile Mechanical Action Buttons */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => {
                playCtaSound('work')
                onNavigate('work')
              }}
              {...bindCursor('CLICK')}
              className="ink-btn inline-flex min-h-[50px] items-center gap-2.5 rounded-xl bg-vermilion px-6 text-sm font-bold text-[#FFFCF5] cursor-pointer"
            >
              {HERO_CONTENT.ctaPrimary}
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                playCtaSound('arcade')
                onNavigate('arcade')
              }}
              {...bindCursor('PLAY')}
              className="ink-btn inline-flex min-h-[50px] items-center gap-2.5 rounded-xl bg-ochre px-6 text-sm font-bold text-[#1E1D1B] cursor-pointer"
            >
              <Gamepad2 className="h-4 w-4" />
              {HERO_CONTENT.ctaSecondary}
            </button>
          </motion.div>

          {/* Stamp + scroll cue */}
          <div className="mt-12 flex flex-wrap items-center gap-6">
            <KolkataRubberStamp
              label={SITE_CONFIG.stampText}
              onTripleClick={() => {
                playStamp()
                firePaperConfetti('game')
                showToastNote(
                  'INK CHECK PASSED',
                  'Certified fresh off the Hooghly press — 0% bloatware, 100% hand-tuned.',
                )
              }}
            />
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-semibold text-ink">
                {SITE_CONFIG.location}
              </p>
              <button
                type="button"
                onClick={() => {
                  playClick()
                  onNavigate('work')
                }}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted transition-colors hover:text-vermilion cursor-pointer"
              >
                <ArrowDownRight className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{HERO_CONTENT.scrollCue}</span>
                <span className="lg:hidden">Tap desk notes or scroll on ↓</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Draggable Desk Collage (Desktop) */}
        <div className="relative lg:col-span-5">
          {/* Desktop Draggable Physical Desk */}
          <div
            aria-label="Draggable desk notes collage"
            className="blueprint-grid ink-card-lg hidden overflow-hidden rounded-2xl bg-sand/55 lg:flex lg:h-[540px] lg:flex-col"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-dashed border-ink/35 bg-sand/85 px-4 py-2.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted">
                Desk Surface · Drag &amp; Toss
              </span>
              <span className="font-mono text-[10px] font-bold text-vermilion">
                {DESK_ARTIFACTS.length} artifacts
              </span>
            </div>

            <div ref={deskBoundsRef} className="relative flex-1 p-3">
              {DESK_ARTIFACTS.map((artifact, idx) => {
                const pos = DESKTOP_POSITIONS[idx] ?? { left: '5%', top: '5%' }
                const zIndex = 10 + zOrder.indexOf(artifact.id)
                return (
                  <motion.article
                    key={artifact.id}
                    drag={!reduced && isFine}
                    dragConstraints={deskBoundsRef}
                    dragElastic={0.18}
                    dragTransition={{ bounceStiffness: 280, bounceDamping: 22 }}
                    whileDrag={{ scale: 1.05, rotate: 0, cursor: 'grabbing' }}
                    onPointerDown={() => {
                      bringToFront(artifact.id)
                      playDeskPickup(idx)
                    }}
                    onDoubleClick={() => {
                      if (artifact.kind === 'clock') {
                        const hr = new Date().getHours()
                        playCardPluck(4)
                        showToastNote(
                          'KOLKATA DESK CHECK',
                          hr < 12
                            ? 'Morning chai & clean commits.'
                            : hr < 19
                              ? 'Peak daytime shipping hours.'
                              : 'Late-night Desk mode hours — debug gently.',
                        )
                      }
                    }}
                    initial={
                      reduced
                        ? { opacity: 1, rotate: artifact.rotate }
                        : { opacity: 0, scale: 0.88, y: 20, rotate: artifact.rotate * 1.6 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0, rotate: artifact.rotate }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 24,
                      delay: 0.16 + idx * 0.06,
                    }}
                    style={{ zIndex, left: pos.left, top: pos.top }}
                    {...bindCursor('DRAG')}
                    className="ink-card absolute w-[206px] cursor-grab select-none rounded-xl p-3 text-left"
                  >
                    <span
                      className={`inline-block rounded-sm border border-ink px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider ${ACCENT_STRIP[artifact.accent]}`}
                    >
                      {artifact.tag}
                    </span>

                    <h2 className="mt-1.5 font-display text-sm font-bold leading-snug text-ink">
                      {artifact.title}
                    </h2>

                    {artifact.kind === 'clock' ? (
                      <div className="mt-1.5 rounded-lg border-[1.5px] border-ink bg-sand/80 px-2.5 py-1.5 text-center">
                        <p className="font-mono text-sm font-bold tabular-nums text-vermilion">
                          {ist.time}
                        </p>
                        <p className="font-mono text-[9px] text-ink-muted">{ist.date} · IST</p>
                      </div>
                    ) : (
                      <p className="mt-1 text-[11px] leading-snug text-ink-muted">
                        {artifact.body}
                      </p>
                    )}

                    <div className="mt-2 flex items-center justify-between border-t border-dashed border-ink/35 pt-1.5 font-mono text-[9px] font-bold text-ink">
                      <span className="truncate">{artifact.footer}</span>
                      {artifact.kind === 'ticket' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            void navigator.clipboard?.writeText(SITE_CONFIG.email)
                            collectStamp('contact')
                          }}
                          className="ml-1 shrink-0 rounded border border-ink bg-vermilion px-1.5 py-0.5 text-[8px] text-[#FFFCF5] cursor-pointer"
                        >
                          COPY
                        </button>
                      )}
                    </div>
                  </motion.article>
                )
              })}
            </div>
          </div>

          {/* Mobile / Tablet Tappable Flip-Cards (Zero Scroll Hijacking) */}
          <div className="lg:hidden">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-ink-muted">
                Desk Notes · Tap to flip
              </span>
              <span className="font-mono text-[11px] font-bold tabular-nums text-vermilion">
                {ist.time} IST
              </span>
            </div>

            <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 pr-4">
              {DESK_ARTIFACTS.map((artifact) => {
                const isFlipped = flippedId === artifact.id
                return (
                  <button
                    key={artifact.id}
                    type="button"
                    onClick={() => {
                      playFlip()
                      setFlippedId(isFlipped ? null : artifact.id)
                      if (artifact.kind === 'ticket') {
                        void navigator.clipboard?.writeText(SITE_CONFIG.email)
                        collectStamp('contact')
                      }
                    }}
                    className="ink-card min-h-[168px] w-[248px] shrink-0 snap-start rounded-xl p-4 text-left cursor-pointer"
                  >
                    <span
                      className={`inline-block rounded-sm border border-ink px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider ${ACCENT_STRIP[artifact.accent]}`}
                    >
                      {isFlipped ? 'NOTE BACK' : artifact.tag}
                    </span>

                    <p className="mt-3 font-display text-base font-bold text-ink">
                      {artifact.title}
                    </p>

                    {isFlipped ? (
                      <p className="mt-2 font-mono text-xs leading-relaxed text-vermilion">
                        {artifact.kind === 'ticket'
                          ? 'Email copied to clipboard! First Contact stamp punched.'
                          : artifact.kind === 'clock'
                            ? `${ist.time} (${ist.date}) — Asia/Kolkata`
                            : `Stamped from Kolkata · ${artifact.footer}`}
                      </p>
                    ) : (
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                        {artifact.kind === 'clock'
                          ? `${ist.time} · ${ist.date} — ${artifact.body}`
                          : artifact.body}
                      </p>
                    )}

                    <p className="mt-3 border-t border-dashed border-ink/35 pt-2 font-mono text-[10px] font-bold text-ink-muted">
                      {artifact.footer}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
