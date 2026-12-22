import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ReactLenis, type LenisRef } from 'lenis/react'
import {
  AnimatePresence,
  cancelFrame,
  frame,
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react'
import { useIsFinePointer, useReducedMotionPref } from '@/hooks/usePreferences'
import { CursorContext, type CursorMode } from '@/context/contexts'

/* ---------------- Single-rAF Lenis Smooth Scroll ---------------- */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef | null>(null)
  const reduced = useReducedMotionPref()

  useEffect(() => {
    if (reduced) return
    function update(data: { timestamp: number }) {
      lenisRef.current?.lenis?.raf(data.timestamp)
    }
    frame.update(update, true)
    return () => cancelFrame(update)
  }, [reduced])

  if (reduced) return <>{children}</>

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{ autoRaf: false, lerp: 0.088, smoothWheel: true, syncTouch: false }}
    >
      {children}
    </ReactLenis>
  )
}

/* ---------------- Desktop-Only Context Cursor ---------------- */
export function CursorProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<CursorMode>('default')
  const fine = useIsFinePointer()
  const reduced = useReducedMotionPref()
  const enabled = fine && !reduced

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 520, damping: 36, mass: 0.45 })
  const sy = useSpring(y, { stiffness: 520, damping: 36, mass: 0.45 })
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-custom-cursor')
      return
    }
    document.body.classList.add('has-custom-cursor')
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      if (!visible) setVisible(true)
    }
    const onLeave = () => setVisible(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      document.body.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled, visible, x, y])

  const showPill = mode !== 'default'

  return (
    <CursorContext.Provider value={{ mode, setMode }}>
      {children}
      {enabled && visible && (
        <motion.div
          aria-hidden="true"
          style={{ x: sx, y: sy }}
          className="pointer-events-none fixed left-0 top-0 z-[95] -translate-x-1/2 -translate-y-1/2 will-change-transform"
        >
          <motion.div
            animate={{
              width: showPill ? 'auto' : 12,
              height: showPill ? 28 : 12,
              paddingLeft: showPill ? 12 : 0,
              paddingRight: showPill ? 12 : 0,
              backgroundColor: showPill ? 'var(--accent-primary)' : 'var(--border-ink)',
            }}
            transition={{ type: 'spring', stiffness: 460, damping: 30 }}
            className="flex items-center justify-center rounded-full border-[1.5px] border-ink shadow-[2px_2px_0_var(--shadow-ink)]"
          >
            <AnimatePresence mode="wait">
              {showPill && (
                <motion.span
                  key={mode}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.14 }}
                  className="font-mono text-[10px] font-bold tracking-widest text-[#FFFCF5]"
                >
                  {mode}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </CursorContext.Provider>
  )
}

/* ---------------- Scroll-Velocity Kinetic Marquee Ribbon ---------------- */
interface VelocityRibbonProps {
  phrases: string[]
  tone?: 'vermilion' | 'tram' | 'ochre' | 'ink'
  baseVelocity?: number
  reverse?: boolean
  tiltDeg?: number
}

export function VelocityRibbon({
  phrases,
  tone = 'vermilion',
  baseVelocity = -0.022,
  reverse = false,
  tiltDeg = -1.2,
}: VelocityRibbonProps) {
  const reduced = useReducedMotionPref()
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 })
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 4], { clamp: false })
  const skewX = useTransform(smoothVelocity, [-1400, 1400], [-6, 6])
  const dirRef = useRef(reverse ? 1 : -1)

  useAnimationFrame((_, delta) => {
    if (reduced) return
    const vFactor = velocityFactor.get()
    if (vFactor < -0.15) dirRef.current = 1
    else if (vFactor > 0.15) dirRef.current = -1

    let moveBy = dirRef.current * Math.abs(baseVelocity) * delta
    moveBy += dirRef.current * moveBy * Math.min(Math.abs(vFactor), 3.5)

    let next = baseX.get() + moveBy
    if (next <= -50) next += 50
    if (next >= 0) next -= 50
    baseX.set(next)
  })

  const x = useTransform(baseX, (v) => `${v}%`)

  const toneClasses = {
    vermilion: 'bg-vermilion text-[#FFFCF5]',
    tram: 'bg-tram text-[#FFFCF5]',
    ochre: 'bg-ochre text-[#1E1D1B]',
    ink: 'bg-[#1E1D1B] text-[#F5F1E8]',
  }[tone]

  const content = [...phrases, ...phrases, ...phrases, ...phrases]

  return (
    <div
      aria-hidden="true"
      className="relative z-10 w-full overflow-x-clip py-3"
    >
      <motion.div
        style={{
          rotate: tiltDeg,
          skewX: reduced ? 0 : skewX,
        }}
        className={`w-[106%] -ml-[3%] border-y-[1.5px] border-ink py-2.5 shadow-[0_4px_0_var(--shadow-ink)] will-change-transform ${toneClasses}`}
      >
        <motion.div
          style={{ x: reduced ? 0 : x }}
          className="ribbon-track items-center gap-7 pr-7"
        >
          {content.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex shrink-0 items-center gap-7 font-mono text-xs font-bold uppercase tracking-[0.22em] sm:text-sm"
            >
              <span>{item}</span>
              <span className="inline-block h-2 w-2 rotate-45 border border-current bg-current/25" />
            </span>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}

/* ---------------- Self-Drawing Hand-Drawn Ink Underline ---------------- */
export function HandDrawnUnderline({
  color = 'var(--accent-primary)',
  className = '',
}: {
  color?: string
  className?: string
}) {
  const reduced = useReducedMotionPref()
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 18"
      fill="none"
      className={`pointer-events-none h-[0.24em] w-full overflow-visible ${className}`}
      preserveAspectRatio="none"
    >
      <motion.path
        d="M3 12C54 5 142 3 217 11"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.72, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M28 16C84 12 152 12 198 15"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.65"
        initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.65, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  )
}

/* ---------------- Slammed Kolkata Rubber Stamp (with click Easter Egg) ---------------- */
export function KolkataRubberStamp({
  label = 'KOLKATA · EST. 2003',
  onTripleClick,
}: {
  label?: string
  onTripleClick?: () => void
}) {
  const reduced = useReducedMotionPref()
  const [clicks, setClicks] = useState(0)
  const [spinBump, setSpinBump] = useState(0)

  const handleClick = () => {
    const next = clicks + 1
    setSpinBump((s) => s + 1)
    if (next >= 2) {
      setClicks(0)
      onTripleClick?.()
    } else {
      setClicks(next)
    }
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label={`${label} stamp`}
      initial={reduced ? { opacity: 1, scale: 1, rotate: -9 } : { opacity: 0, scale: 2.0, rotate: -22 }}
      animate={{
        opacity: 0.96,
        scale: 1,
        rotate: -9 + (spinBump % 2 === 1 ? 6 : 0),
      }}
      whileTap={{ scale: 0.92 }}
      transition={{
        type: 'spring',
        stiffness: 340,
        damping: 18,
        mass: 0.85,
        delay: spinBump > 0 ? 0 : 0.36,
      }}
      className="inline-flex shrink-0 select-none items-center justify-center rounded-full p-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-vermilion"
    >
      <svg viewBox="0 0 140 140" className="h-[108px] w-[108px] sm:h-[120px] sm:w-[120px]">
        <defs>
          {/* Mathematically centered at r=44.5 between inner r=34 and dashed outer r=55 */}
          <path
            id="stampCirclePath"
            d="M 70,70 m -44.5,0 a 44.5,44.5 0 1,1 89,0 a 44.5,44.5 0 1,1 -89,0"
          />
        </defs>
        <circle
          cx="70"
          cy="70"
          r="62"
          fill="var(--bg-surface)"
          fillOpacity="0.82"
          stroke="var(--accent-primary)"
          strokeWidth="2.8"
        />
        <circle
          cx="70"
          cy="70"
          r="55"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="1.4"
          strokeDasharray="3.8 3.2"
        />
        <circle cx="70" cy="70" r="34" fill="none" stroke="var(--accent-primary)" strokeWidth="1.4" />
        <text
          fill="var(--accent-primary)"
          fontSize="8.2"
          fontWeight="700"
          fontFamily="var(--font-mono)"
          letterSpacing="1.15"
          dominantBaseline="central"
        >
          <textPath
            href="#stampCirclePath"
            startOffset="0%"
            textLength="274"
            lengthAdjust="spacing"
          >
            {label} • {label} •
          </textPath>
        </text>
        <text
          x="70"
          y="67"
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontSize="17"
          fontWeight="800"
          fontFamily="var(--font-display)"
        >
          WB·IN
        </text>
        <text
          x="70"
          y="82"
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontSize="8.2"
          fontWeight="700"
          fontFamily="var(--font-mono)"
          letterSpacing="1.4"
        >
          APPROVED
        </text>
      </svg>
    </motion.button>
  )
}
