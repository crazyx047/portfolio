import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowDownRight, ArrowRight, Check, Copy, Gamepad2 } from 'lucide-react'
import portraitImg from '@/assets/tuhin-portrait.png'
import {
  DESK_ARTIFACTS,
  HERO_CONTENT,
  SITE_CONFIG,
  type SectionId,
} from '@/data/portfolio'
import { useIsFinePointer, useReducedMotionPref } from '@/hooks/usePreferences'
import { useCursorLabel, usePassport } from '@/context/contexts'
import { WireframeStage, ParallaxStage } from '@/components/InteractiveUxEffects'
import {
  playAccordionSlide,
  playClick,
  playCopyChime,
  playCtaSound,
} from '@/lib/sound'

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

const IR_SPINES = [
  'linear-gradient(160deg, #E11D64 0%, #830E3C 100%)',
  'linear-gradient(160deg, #6B21D9 0%, #370E7A 100%)',
  'linear-gradient(160deg, #FF5E1A 0%, #A32A00 100%)',
  'linear-gradient(160deg, #9D174D 0%, #4A0724 100%)',
  'linear-gradient(160deg, #2B1236 0%, #110617 100%)',
]

/**
 * Asymmetric Editorial Cover:
 * - Unobstructed monumental TUHIN karmakar display type
 * - Pure Infrared portrait with centered thermal halo orb & hover-only clamped 3D parallax (±12deg)
 *   (no dither overlay, no asset dragging)
 * - Clean standard CTA buttons + recessed un-embossed / embossed-text Studio Notes accordion
 */
export function HeroDesk({ onNavigate }: HeroDeskProps) {
  const reduced = useReducedMotionPref()
  const fine = useIsFinePointer()
  const hover3d = fine && !reduced
  const { bindCursor } = useCursorLabel()
  const { collectStamp } = usePassport()
  const ist = useLiveIst()

  const [activeNoteId, setActiveNoteId] = useState<string>(DESK_ARTIFACTS[0].id)
  const [copiedTicket, setCopiedTicket] = useState(false)

  const portraitBoxRef = useRef<HTMLDivElement | null>(null)
  const orbRef = useRef<HTMLDivElement | null>(null)

  const wakeTiltRef = useRef<(() => void) | null>(null)

  const physRef = useRef({
    tiltX: 0,
    tiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
    orbX: 0,
    orbY: 0,
    orbTargetX: 0,
    orbTargetY: 0,
  })

  // Refresh-rate adaptive hover-only clamped 3D parallax (±12deg) — sleeps at 0% CPU when settled!
  useEffect(() => {
    if (!hover3d) return
    let rafId = 0
    let running = false
    let lastTime = performance.now()

    const tick = (now: number) => {
      rafId = 0
      const dt = Math.min(Math.max(now - lastTime, 1), 50)
      lastTime = now
      const p = physRef.current
      const kTilt = 1 - Math.pow(1 - 0.14, dt / 16.6667)
      const kOrb = 1 - Math.pow(1 - 0.11, dt / 16.6667)
      const tX = Math.max(-12, Math.min(12, p.targetTiltX))
      const tY = Math.max(-12, Math.min(12, p.targetTiltY))
      p.tiltX += (tX - p.tiltX) * kTilt
      p.tiltY += (tY - p.tiltY) * kTilt
      p.orbX += (p.orbTargetX - p.orbX) * kOrb
      p.orbY += (p.orbTargetY - p.orbY) * kOrb

      if (portraitBoxRef.current) {
        portraitBoxRef.current.style.transform = `perspective(950px) rotateX(${p.tiltX.toFixed(2)}deg) rotateY(${p.tiltY.toFixed(2)}deg)`
      }
      if (orbRef.current) {
        orbRef.current.style.transform = `translate3d(${p.orbX.toFixed(1)}px, ${p.orbY.toFixed(1)}px, 0)`
      }

      const settled =
        Math.abs(tX - p.tiltX) < 0.03 &&
        Math.abs(tY - p.tiltY) < 0.03 &&
        Math.abs(p.orbTargetX - p.orbX) < 0.08 &&
        Math.abs(p.orbTargetY - p.orbY) < 0.08
      if (settled && tX === 0 && tY === 0) {
        p.tiltX = 0
        p.tiltY = 0
        p.orbX = 0
        p.orbY = 0
        if (portraitBoxRef.current) portraitBoxRef.current.style.transform = ''
        if (orbRef.current) orbRef.current.style.transform = ''
        running = false
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }

    wakeTiltRef.current = () => {
      if (running) return
      running = true
      lastTime = performance.now()
      rafId = window.requestAnimationFrame(tick)
    }

    return () => {
      window.cancelAnimationFrame(rafId)
      wakeTiltRef.current = null
    }
  }, [hover3d])

  const handleSelectNote = (id: string, idx: number) => {
    if (id !== activeNoteId) {
      playAccordionSlide(idx, 'desk')
      setActiveNoteId(id)
    }
  }

  return (
    <section
      id="hero"
      aria-label="Cover portrait and studio overview"
      className="riso-dots section-wash-canvas relative w-full overflow-x-clip px-4 pb-20 pt-22 sm:px-6 md:pt-24 lg:px-8"
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Clean Architectural Hairline Metadata Rail (no coordinates!) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-ink/80 py-2.5 font-mono text-[10.5px] font-black uppercase tracking-[0.2em] text-ink">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-vermilion" />
            INDEX 00 · PORTFOLIO
          </span>
          <span className="hidden sm:inline text-ink-muted">
            {SITE_CONFIG.shortLocation}
          </span>
          <span className="tabular-nums text-tram">{ist.time} IST</span>
          <span className="hidden md:inline">DEVELOPER &amp; PERFORMANCE GROWTH</span>
        </div>

        {/* Asymmetric Split Cover */}
        <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left: Unobstructed Monumental Name + Clean CTAs */}
          <div className="relative z-10 lg:col-span-7">
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="font-mono text-xs font-black uppercase tracking-[0.24em] text-vermilion"
            >
              {HERO_CONTENT.kicker}
            </motion.p>

            <motion.h1
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="riso-offset mt-4 font-display font-black uppercase leading-[0.86] tracking-[-0.055em] text-ink"
              style={{ fontSize: 'clamp(3.3rem, 9.2vw, 7.6rem)' }}
            >
              <span className="block">TUHIN</span>
              <span className="serif-accent block font-normal normal-case tracking-[-0.03em] text-vermilion">
                Karmakar
              </span>
            </motion.h1>

            <motion.p
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-base font-medium leading-relaxed text-ink-muted sm:text-lg"
            >
              {HERO_CONTENT.intro}
            </motion.p>

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={() => {
                  playCtaSound('work')
                  onNavigate('work')
                }}
                {...bindCursor('CLICK')}
                className="ink-btn inline-flex min-h-[52px] items-center gap-2.5 rounded-xl bg-vermilion px-7 text-sm font-black text-white cursor-pointer"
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
                className="ink-btn inline-flex min-h-[52px] items-center gap-2.5 rounded-xl bg-tram px-7 text-sm font-black text-white cursor-pointer"
              >
                <Gamepad2 className="h-4 w-4" />
                {HERO_CONTENT.ctaSecondary}
              </button>
            </motion.div>

            <button
              type="button"
              onClick={() => {
                playClick()
                onNavigate('work')
              }}
              className="mt-8 inline-flex items-center gap-2 font-mono text-[11px] font-black uppercase tracking-[0.2em] text-ink-muted transition-colors hover:text-vermilion cursor-pointer"
            >
              <ArrowDownRight className="h-4 w-4 text-vermilion" />
              Scroll into Selected Work
            </button>
          </div>

          {/* Right: Centered Orb + Wireframe + Circular Seamless Hover-Only 3D Parallax Infrared Portrait */}
          <div className="relative flex min-h-[340px] items-center justify-center sm:min-h-[420px] lg:col-span-5 lg:min-h-[480px]">
            <div className="relative flex h-[300px] w-[300px] items-center justify-center sm:h-[380px] sm:w-[380px] lg:h-[430px] lg:w-[430px]">
              {/* Dead-center Infrared Thermal Halo Orb */}
              <div
                ref={orbRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] m-auto h-[96%] w-[96%] rounded-full opacity-65 blur-3xl will-change-transform"
                style={{
                  background:
                    'radial-gradient(circle at 50% 48%, #FF2E7E 0%, #E11D64 36%, #6B21D9 66%, transparent 84%)',
                }}
              />

              {/* Centered Large 3D Architectural Wireframe */}
              <WireframeStage className="absolute left-1/2 top-1/2 z-[2] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 sm:h-[430px] sm:w-[430px] lg:h-[490px] lg:w-[490px]" />

              {/* Seamless Circular Masked Portrait — 100% solid opaque face/chin, feathered shoulder crop */}
              <motion.div
                ref={portraitBoxRef}
                onPointerMove={(e) => {
                  if (!hover3d) return
                  const r = e.currentTarget.getBoundingClientRect()
                  const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
                  const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
                  physRef.current.targetTiltX = -ny * 12
                  physRef.current.targetTiltY = nx * 12
                  physRef.current.orbTargetX = nx * 20
                  physRef.current.orbTargetY = ny * 18
                  wakeTiltRef.current?.()
                }}
                onPointerLeave={() => {
                  physRef.current.targetTiltX = 0
                  physRef.current.targetTiltY = 0
                  physRef.current.orbTargetX = 0
                  physRef.current.orbTargetY = 0
                  wakeTiltRef.current?.()
                }}
                onDragStart={(e) => e.preventDefault()}
                initial={reduced ? false : { opacity: 0, scale: 0.94, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-[3] aspect-square h-full w-full overflow-hidden rounded-full select-none will-change-transform"
                style={{
                  transformStyle: 'preserve-3d',
                  WebkitUserDrag: 'none',
                  // Solid opaque core through 72% radius keeps 100% of hair, face & chin opaque;
                  // outer 28% seamlessly fades cropped shoulders into the circular halo!
                  WebkitMaskImage:
                    'radial-gradient(circle at 50% 47%, #000 68%, rgba(0,0,0,0.88) 77%, rgba(0,0,0,0.34) 89%, transparent 100%)',
                  maskImage:
                    'radial-gradient(circle at 50% 47%, #000 68%, rgba(0,0,0,0.88) 77%, rgba(0,0,0,0.34) 89%, transparent 100%)',
                } as React.CSSProperties}
              >
                <img
                  src={portraitImg}
                  alt="Infrared portrait of Tuhin Karmakar"
                  width={430}
                  height={430}
                  decoding="async"
                  fetchPriority="high"
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  className="ir-active pointer-events-none h-full w-full select-none object-contain object-center scale-[0.98] translate-y-[4%]"
                />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Lower Studio Notes Image Accordion */}
        <div className="mt-12 border-t border-ink/80 pt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-black uppercase tracking-[0.2em] text-ink">
              00 / Studio Notes &amp; Live Dispatch
            </span>
            <span className="deboss-chip rounded-full bg-sand px-3 py-1 font-mono text-[10px] font-black text-tram">
              {fine ? 'Hover to unfurl' : 'Tap to unfurl'}
            </span>
          </div>

          <div
            aria-label="Studio notes accordion"
            className="flex flex-col gap-3 sm:min-h-[260px] sm:flex-row sm:items-stretch"
          >
            {DESK_ARTIFACTS.map((artifact, idx) => {
              const isOpen = activeNoteId === artifact.id
              const bg = IR_SPINES[idx % IR_SPINES.length]

              if (isOpen) {
                return (
                  <motion.div
                    key={artifact.id}
                    layout="size"
                    transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
                    className="min-w-0 flex-[4.8]"
                  >
                    <ParallaxStage maxTilt={6}>
                      <motion.article
                        key={`note-open-${artifact.id}`}
                        initial={
                          reduced
                            ? false
                            : { opacity: 0, filter: 'blur(12px)', scale: 0.985 }
                        }
                        animate={{
                          opacity: 1,
                          filter: 'blur(0px)',
                          scale: 1,
                        }}
                        transition={{
                          duration: 0.78,
                          delay: 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{ transformStyle: 'preserve-3d' }}
                        className="accordion-recessed emboss-all-text relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-7"
                      >
                        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                          <div className="max-w-lg" style={{ transform: 'translateZ(18px)' }}>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="inline-block rounded-md border border-ink bg-vermilion px-2.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider text-white">
                                {artifact.tag}
                              </span>
                              <span className="emboss-text font-mono text-[10px] font-bold text-ink-muted">
                                NOTE 0{idx + 1}/0{DESK_ARTIFACTS.length}
                              </span>
                            </div>

                            <h2 className="emboss-text mt-3 font-display text-2xl font-black tracking-tight text-ink sm:text-3xl">
                              {artifact.title}
                            </h2>
                            <p className="emboss-text mt-2 text-sm font-medium leading-relaxed text-ink-muted">
                              {artifact.body}
                            </p>
                          </div>

                          <div
                            className="flex flex-col items-start gap-3 md:items-end"
                            style={{ transform: 'translateZ(24px)' }}
                          >
                            {artifact.kind === 'clock' && (
                              <div className="deboss-chip rounded-xl border border-ink/50 bg-sand px-5 py-3.5 text-center">
                                <p className="font-mono text-2xl font-black tabular-nums text-vermilion sm:text-3xl">
                                  {ist.time}
                                </p>
                                <p className="mt-0.5 font-mono text-[10px] font-bold text-ink-muted">
                                  {ist.date} · IST
                                </p>
                              </div>
                            )}

                            <span className="font-mono text-[11px] font-black uppercase tracking-wider text-ink">
                              {artifact.footer}
                            </span>

                            {artifact.kind === 'ticket' && (
                              <button
                                type="button"
                                onClick={() => {
                                  playCopyChime()
                                  void navigator.clipboard?.writeText(SITE_CONFIG.email)
                                  setCopiedTicket(true)
                                  collectStamp('contact')
                                  window.setTimeout(() => setCopiedTicket(false), 2000)
                                }}
                                className="ink-btn-sm inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-vermilion px-4 font-mono text-[11px] font-black text-white cursor-pointer"
                              >
                                {copiedTicket ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                {copiedTicket ? 'COPIED!' : 'COPY EMAIL'}
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    </ParallaxStage>
                  </motion.div>
                )
              }

              return (
                <motion.button
                  key={artifact.id}
                  type="button"
                  whileHover={reduced ? undefined : { y: -8, scale: 1.03 }}
                  whileTap={reduced ? undefined : { scale: 0.96 }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  aria-label={`Open note: ${artifact.title}`}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover: hover)').matches) {
                      handleSelectNote(artifact.id, idx)
                    }
                  }}
                  onClick={() => handleSelectNote(artifact.id, idx)}
                  style={{ background: bg }}
                  className="outline-flat flex min-h-[56px] flex-1 items-center justify-between gap-3 overflow-hidden rounded-2xl px-4 py-3 text-white cursor-pointer sm:min-w-[60px] sm:max-w-[78px] sm:flex-col sm:justify-between sm:px-2 sm:py-5"
                >
                  <span className="inline-flex shrink-0 items-center justify-center rounded-md border border-white/50 bg-black/25 px-1.5 py-0.5 font-mono text-[10px] font-black">
                    0{idx + 1}
                  </span>
                  <span className="truncate font-display text-sm font-black tracking-tight sm:[writing-mode:vertical-rl] sm:rotate-180 sm:text-[13px]">
                    {artifact.title}
                  </span>
                  <span className="font-mono text-[9px] font-bold uppercase opacity-80 sm:hidden">
                    View
                  </span>
                </motion.button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
