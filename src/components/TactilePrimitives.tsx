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
import {
  ArrowUp,
  Copy,
  Gamepad2,
  Layers,
  Mail,
  Send,
  Stamp,
  Terminal,
} from 'lucide-react'
import { useIsFinePointer, useReducedMotionPref } from '@/hooks/usePreferences'
import {
  CursorContext,
  DEFAULT_VENOM_STATE,
  type CursorBrand,
  type CursorMode,
  type CursorThemeState,
} from '@/context/contexts'

export function CursorLogoGlyph({ brand, color }: { brand: CursorBrand; color: string }) {
  if (brand === 'github') {
    return (
      <svg viewBox="0 0 24 24" fill={color} className="h-4 w-4">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    )
  }
  if (brand === 'linkedin') {
    return (
      <span
        style={{ color }}
        className="font-display text-[13px] font-black leading-none tracking-tighter"
      >
        in
      </span>
    )
  }
  if (brand === 'x') {
    return (
      <svg viewBox="0 0 24 24" fill={color} className="h-3.5 w-3.5">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    )
  }
  const iconProps = { className: 'h-4 w-4', style: { color } }
  if (brand === 'mail') return <Mail {...iconProps} />
  if (brand === 'copy') return <Copy {...iconProps} />
  if (brand === 'send') return <Send {...iconProps} />
  if (brand === 'work') return <Layers {...iconProps} />
  if (brand === 'play') return <Gamepad2 {...iconProps} />
  if (brand === 'top') return <ArrowUp {...iconProps} />
  if (brand === 'pass') return <Stamp {...iconProps} />
  if (brand === 'ascii') return <Terminal {...iconProps} />
  return null
}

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

/* ---------------- Desktop-Only Context Cursor (Venom Color + Logo Morph) ---------------- */
export function CursorProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<CursorMode>('default')
  const [venom, setVenom] = useState<CursorThemeState>(DEFAULT_VENOM_STATE)
  const fine = useIsFinePointer()
  const reduced = useReducedMotionPref()
  const enabled = fine && !reduced

  // Direct DOM positioning so the cursor ALWAYS locks dead-center on Venom tendon tips (zero spring lag!)
  const dotRef = useRef<HTMLDivElement | null>(null)
  const visibleRef = useRef(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-custom-cursor')
      return
    }
    document.body.classList.add('has-custom-cursor')
    const onMove = (e: PointerEvent) => {
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`
      }
      if (!visibleRef.current) {
        visibleRef.current = true
        setVisible(true)
      }
    }
    const onLeave = () => {
      visibleRef.current = false
      setVisible(false)
      setVenom(DEFAULT_VENOM_STATE)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      document.body.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled, setVenom])

  const hasBrand = venom.brand !== 'none'
  const showPill = mode !== 'default' && !hasBrand
  const activeBg = hasBrand && venom.color ? venom.color : showPill ? 'var(--accent-primary)' : 'var(--border-ink)'

  return (
    <CursorContext.Provider value={{ mode, setMode, venom, setVenom }}>
      {children}
      {enabled && (
        <div
          ref={dotRef}
          aria-hidden="true"
          style={{
            opacity: visible ? 1 : 0,
            transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
          }}
          className="pointer-events-none fixed left-0 top-0 z-[95] will-change-transform"
        >
          <motion.div
            animate={{
              width: hasBrand ? 38 : showPill ? 'auto' : 12,
              height: hasBrand ? 38 : showPill ? 28 : 12,
              paddingLeft: showPill ? 12 : 0,
              paddingRight: showPill ? 12 : 0,
              backgroundColor: activeBg,
            }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="flex items-center justify-center rounded-full border-2 border-ink shadow-[2px_2px_0_var(--shadow-ink)]"
          >
            <AnimatePresence mode="wait">
              {hasBrand ? (
                <motion.span
                  key={venom.brand}
                  initial={{ opacity: 0, scale: 0.55 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.55 }}
                  transition={{ duration: 0.12 }}
                  className="flex items-center justify-center"
                >
                  <CursorLogoGlyph brand={venom.brand} color={venom.ink} />
                </motion.span>
              ) : showPill ? (
                <motion.span
                  key={mode}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.12 }}
                  className="font-mono text-[10px] font-black tracking-widest text-white"
                >
                  {mode}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </motion.div>
        </div>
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
  const baseDir = reverse ? 1 : -1

  useAnimationFrame((_, delta) => {
    if (reduced) return
    const vFactor = velocityFactor.get()
    const activeDir = vFactor < -0.15 ? -baseDir : baseDir
    const speedBoost = 1 + Math.min(Math.abs(vFactor), 2.5)
    const moveBy = activeDir * Math.min(Math.abs(baseVelocity), 0.012) * Math.min(delta, 40) * speedBoost

    let next = baseX.get() + moveBy
    if (next <= -50) next += 50
    if (next >= 0) next -= 50
    baseX.set(next)
  })

  const x = useTransform(baseX, (v) => `${v}%`)

  const toneClasses = {
    vermilion: 'bg-vermilion text-[#FFFCF5]',
    tram: 'bg-tram text-[#FFFCF5]',
    ochre: 'bg-ochre text-white',
    ink: 'bg-[#141A24] text-[#F4F7F3]',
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
