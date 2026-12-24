import {
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react'
import { useIsFinePointer, useIsLowPowerDevice, useReducedMotionPref } from '@/hooks/usePreferences'
import {
  DEFAULT_VENOM_STATE,
  useCursorVenom,
  type CursorBrand,
} from '@/context/contexts'
import { cn } from '@/lib/utils'
import { CursorLogoGlyph } from '@/components/TactilePrimitives'

export type AsciiIntensity = 'on' | 'off'

// Refresh-rate adaptive timing helpers: identical physical speed on 60/75/90/120/144/165Hz!
function dtScale60(dtMs: number): number {
  return Math.min(Math.max(dtMs, 1), 50) / 16.6667
}
function expLerp(rateAt60: number, dtMs: number): number {
  return 1 - Math.pow(1 - rateAt60, dtScale60(dtMs))
}
function expDamp(factorAt60: number, dtMs: number): number {
  return Math.pow(factorAt60, dtScale60(dtMs))
}

/* =========================================================================
   SHARED SVG FILTER FOR VENOM BUTTONS (Mounted once inside App shell)
   ========================================================================= */
export function SharedGooFilter() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      className="pointer-events-none absolute overflow-hidden"
    >
      <defs>
        <filter id="tk-venom-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -9"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    </svg>
  )
}

/* =========================================================================
   #04 · 3D LIFELIKE ROOTED VENOM TENDONS
   Every tendon anchors 14px INSIDE the button's body (zero detached edges!),
   layered in 4 passes: dark AO shadow, thick muscular tendon body, braided
   side fibers, and glossy wet specular highlight for true 3D depth!
   ========================================================================= */
export type VenomTone = 'vermilion' | 'ochre' | 'ink' | 'tram' | 'rose' | 'stock'

const VENOM_TONE_CLS: Record<
  VenomTone,
  { btn: string; blob: string; cursorInk: string }
> = {
  vermilion: { btn: 'bg-vermilion text-white', blob: '#E11D64', cursorInk: '#FFFFFF' },
  ochre: { btn: 'bg-ochre text-white', blob: '#FF5E1A', cursorInk: '#FFFFFF' },
  tram: { btn: 'bg-tram text-white', blob: '#6B21D9', cursorInk: '#FFFFFF' },
  rose: { btn: 'bg-[#FF2E88] text-white', blob: '#FF2E88', cursorInk: '#FFFFFF' },
  ink: { btn: 'bg-[#140918] text-white', blob: '#140918', cursorInk: '#FFFFFF' },
  stock: { btn: 'bg-white text-[#140918]', blob: '#6B21D9', cursorInk: '#FFFFFF' },
}

const TETHER_RADIUS = 78
let nearestVenom: { id: string | null; dist: number; ts: number } = {
  id: null,
  dist: Infinity,
  ts: 0,
}

function useVenomTether(
  gooActive: boolean,
  resolvedBlob: string,
  cursorInk: string,
  cursorBrand: CursorBrand,
) {
  const id = useId()
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const blobsRef = useRef<(HTMLSpanElement | null)[]>([])
  const shadowRefs = useRef<(SVGPathElement | null)[]>([])
  const bodyRefs = useRef<(SVGPathElement | null)[]>([])
  const sheenRefs = useRef<(SVGPathElement | null)[]>([])
  const beadRef = useRef<SVGCircleElement | null>(null)
  const beadSheenRef = useRef<SVGCircleElement | null>(null)
  const [attached, setAttached] = useState(false)
  const { setVenom } = useCursorVenom()

  useEffect(() => {
    if (!gooActive) return
    const blobs = blobsRef.current.filter((b): b is HTMLSpanElement => b !== null)
    const states = blobs.map((_, i) => ({
      x: 0,
      y: 0,
      ang: (i / blobs.length) * Math.PI * 2,
    }))
    let ptrX = -999
    let ptrY = -999
    let isAttached = false
    let inView = false
    let running = false
    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      rafId = 0
      const wrap = wrapRef.current
      if (!wrap || !inView || document.hidden) {
        running = false
        return
      }
      const dt = Math.min(Math.max(now - lastTime, 1), 50)
      lastTime = now

      const r = wrap.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const edgeX = Math.max(r.left, Math.min(ptrX, r.right))
      const edgeY = Math.max(r.top, Math.min(ptrY, r.bottom))
      const dist = ptrX < 0 ? Infinity : Math.hypot(ptrX - edgeX, ptrY - edgeY)
      const inRange = dist < TETHER_RADIUS && r.bottom > 0 && r.top < window.innerHeight

      if (inRange) {
        if (
          nearestVenom.id === id ||
          now - nearestVenom.ts > 48 ||
          dist <= nearestVenom.dist
        ) {
          nearestVenom = { id, dist, ts: now }
        }
      } else if (nearestVenom.id === id) {
        nearestVenom = { id: null, dist: Infinity, ts: now }
      }

      const near = inRange && nearestVenom.id === id

      if (near !== isAttached) {
        isAttached = near
        setAttached(near)
        if (near) {
          setVenom({
            color: resolvedBlob,
            ink: cursorInk,
            brand: cursorBrand,
            ownerId: id,
          })
        } else {
          setVenom((prev) => (prev.ownerId === id ? DEFAULT_VENOM_STATE : prev))
        }
      }

      const t = now * 0.0052
      const strength = near ? Math.max(0.2, 1 - dist / TETHER_RADIUS) : 0
      const mx = near ? (ptrX - cx) * 0.32 : 0
      const my = near ? (ptrY - cy) * 0.32 : 0

      let maxBlobErr = 0
      blobs.forEach((b, i) => {
        const s = states[i]
        const tx = near ? mx + Math.cos(s.ang + t) * (15 + i * 4.5) : 0
        const ty = near ? my + Math.sin(s.ang + t * 1.15) * (12 + i * 3.5) : 0
        const k = expLerp(0.2 - i * 0.02, dt)
        s.x += (tx - s.x) * k
        s.y += (ty - s.y) * k
        const err = Math.abs(s.x - tx) + Math.abs(s.y - ty)
        if (err > maxBlobErr) maxBlobErr = err
        const sc = near ? 1.0 + (i % 2) * 0.25 : 0.28
        b.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) scale(${sc})`
      })

      // Root EVERY tendon mathematically at the button's exact CENTER (cx, cy) underneath the solid body (z-20)
      // so it is IMPOSSIBLE for any tendon to detach from any edge or corner!
      const dx = ptrX - cx
      const dy = ptrY - cy
      const totalDist = Math.max(1, Math.hypot(dx, dy))
      const perpX = -dy / totalDist
      const perpY = dx / totalDist

      ;[0, 1, 2].forEach((i) => {
        const sh = shadowRefs.current[i]
        const bd = bodyRefs.current[i]
        const sn = sheenRefs.current[i]
        if (!sh || !bd || !sn) return

        if (!near || dist < 1) {
          sh.setAttribute('d', '')
          bd.setAttribute('d', '')
          sn.setAttribute('d', '')
          return
        }

        const spread = (i - 1) * 14
        const ox = cx + perpX * spread * 0.8
        const oy = cy + perpY * spread * 0.8
        const wobble = Math.sin(t * 2.1 + i * 2.1) * (5 + (1 - strength) * 10)
        const ctrlX = (ox + ptrX) / 2 + perpX * (spread * 0.35 + wobble)
        const ctrlY = (oy + ptrY) / 2 + perpY * (spread * 0.35 + wobble)

        const dMain = `M ${ox.toFixed(1)} ${oy.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${ptrX.toFixed(1)} ${ptrY.toFixed(1)}`
        const dSh = `M ${(ox + 2.5).toFixed(1)} ${(oy + 3).toFixed(1)} Q ${(ctrlX + 2.5).toFixed(1)} ${(ctrlY + 3).toFixed(1)} ${(ptrX + 2).toFixed(1)} ${(ptrY + 2.5).toFixed(1)}`
        const dSn = `M ${(ox - 1.8).toFixed(1)} ${(oy - 2).toFixed(1)} Q ${(ctrlX - 1.8).toFixed(1)} ${(ctrlY - 2).toFixed(1)} ${(ptrX - 1.5).toFixed(1)} ${(ptrY - 1.5).toFixed(1)}`

        const baseWidth = i === 1 ? 15 : 8.5
        const wBody = Math.max(5.2, baseWidth * (0.62 + strength * 0.55))

        sh.setAttribute('d', dSh)
        sh.setAttribute('stroke-width', (wBody + 3.4).toFixed(2))
        bd.setAttribute('d', dMain)
        bd.setAttribute('stroke-width', wBody.toFixed(2))
        sn.setAttribute('d', dSn)
        sn.setAttribute('stroke-width', Math.max(1.8, wBody * 0.24).toFixed(2))
      })

      if (beadRef.current && beadSheenRef.current) {
        if (near && dist > 10) {
          const prog = 0.62 + Math.sin(t * 2.8) * 0.14
          const bx = cx + dx * prog
          const by = cy + dy * prog
          const br = 4.4 + strength * 3.8
          beadRef.current.setAttribute('cx', bx.toFixed(1))
          beadRef.current.setAttribute('cy', by.toFixed(1))
          beadRef.current.setAttribute('r', br.toFixed(1))
          beadRef.current.setAttribute('opacity', '0.96')

          beadSheenRef.current.setAttribute('cx', (bx - br * 0.3).toFixed(1))
          beadSheenRef.current.setAttribute('cy', (by - br * 0.3).toFixed(1))
          beadSheenRef.current.setAttribute('r', Math.max(1.3, br * 0.34).toFixed(1))
          beadSheenRef.current.setAttribute('opacity', '0.58')
        } else {
          beadRef.current.setAttribute('opacity', '0')
          beadSheenRef.current.setAttribute('opacity', '0')
        }
      }

      // Sleep at 0% CPU & zero getBoundingClientRect() calls when detached and settled!
      if (!near && maxBlobErr < 0.25) {
        running = false
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }

    const wake = () => {
      if (!inView || document.hidden || running) return
      running = true
      lastTime = performance.now()
      rafId = window.requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      ptrX = e.clientX
      ptrY = e.clientY
      wake()
    }
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0]
      if (!touch) return
      ptrX = touch.clientX
      ptrY = touch.clientY
      wake()
    }
    const onLeave = () => {
      ptrX = -999
      ptrY = -999
      wake()
    }
    const onScroll = () => {
      if (isAttached) wake()
    }

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting)
        if (inView && ptrX >= 0) wake()
      },
      { rootMargin: '100px 0px' },
    )
    if (wrapRef.current) io.observe(wrapRef.current)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onLeave, { passive: true })
    window.addEventListener('touchcancel', onLeave, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    return () => {
      window.cancelAnimationFrame(rafId)
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onLeave)
      window.removeEventListener('touchcancel', onLeave)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerleave', onLeave)
      if (isAttached) {
        setVenom((prev) => (prev.ownerId === id ? DEFAULT_VENOM_STATE : prev))
      }
    }
  }, [gooActive, resolvedBlob, cursorInk, cursorBrand, id, setVenom])

  return { wrapRef, blobsRef, shadowRefs, bodyRefs, sheenRefs, beadRef, beadSheenRef, attached }
}

interface VenomOverlayProps {
  gooActive: boolean
  blobColor: string
  size: 'sm' | 'md'
  blobsRef: React.MutableRefObject<(HTMLSpanElement | null)[]>
  shadowRefs: React.MutableRefObject<(SVGPathElement | null)[]>
  bodyRefs: React.MutableRefObject<(SVGPathElement | null)[]>
  sheenRefs: React.MutableRefObject<(SVGPathElement | null)[]>
  beadRef: React.MutableRefObject<SVGCircleElement | null>
  beadSheenRef: React.MutableRefObject<SVGCircleElement | null>
  attached: boolean
}

function VenomOverlay({
  gooActive,
  blobColor,
  size,
  blobsRef,
  shadowRefs,
  bodyRefs,
  sheenRefs,
  beadRef,
  beadSheenRef,
  attached,
}: VenomOverlayProps) {
  if (!gooActive) return null
  return (
    <>
      <span
        aria-hidden="true"
        style={{ filter: 'url(#tk-venom-goo)' }}
        className="pointer-events-none absolute -inset-3.5 z-0 flex items-center justify-center"
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            ref={(el) => {
              blobsRef.current[i] = el
            }}
            style={{ backgroundColor: blobColor }}
            className={cn(
              'absolute rounded-full opacity-95 will-change-transform',
              size === 'sm' ? 'h-5 w-5' : 'h-7 w-7',
            )}
          />
        ))}
        <span
          style={{ backgroundColor: blobColor }}
          className={cn('w-[74%] rounded-full', size === 'sm' ? 'h-7' : 'h-9')}
        />
      </span>

      {/* Fixed viewport 3D symbiote tendon layer — z-[8] stays cleanly tucked BELOW the button's lip! */}
      <svg
        aria-hidden="true"
        className={cn(
          'pointer-events-none fixed inset-0 z-[8] h-full w-full overflow-visible transition-opacity duration-120',
          attached ? 'opacity-100' : 'opacity-0',
        )}
      >
        {/* 1. Ambient dark shadow pass for 3D lift */}
        {[0, 1, 2].map((i) => (
          <path
            key={`sh-${i}`}
            ref={(el) => {
              shadowRefs.current[i] = el
            }}
            fill="none"
            stroke="#000000"
            strokeOpacity="0.28"
            strokeLinecap="round"
          />
        ))}
        {/* 2. Thick dense muscular tendon body */}
        {[0, 1, 2].map((i) => (
          <path
            key={`bd-${i}`}
            ref={(el) => {
              bodyRefs.current[i] = el
            }}
            fill="none"
            stroke={blobColor}
            strokeLinecap="round"
          />
        ))}
        {/* 3. Glossy specular 3D sheen highlight */}
        {[0, 1, 2].map((i) => (
          <path
            key={`sn-${i}`}
            ref={(el) => {
              sheenRefs.current[i] = el
            }}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.46"
            strokeLinecap="round"
          />
        ))}
        {/* 4. Traveling glossy droplet bead */}
        <circle ref={beadRef} fill={blobColor} opacity="0" />
        <circle ref={beadSheenRef} fill="#FFFFFF" opacity="0" />
      </svg>
    </>
  )
}

interface VenomButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: VenomTone
  size?: 'sm' | 'md'
  blobColor?: string
  cursorLogo?: CursorBrand
  children: ReactNode
}

export function VenomButton({
  tone = 'vermilion',
  size = 'md',
  blobColor,
  cursorLogo = 'none',
  className,
  children,
  ...props
}: VenomButtonProps) {
  const fine = useIsFinePointer()
  const reduced = useReducedMotionPref()
  const gooActive = !reduced
  const palette = VENOM_TONE_CLS[tone]
  const resolvedBlob = blobColor ?? palette.blob
  const {
    wrapRef,
    blobsRef,
    shadowRefs,
    bodyRefs,
    sheenRefs,
    beadRef,
    beadSheenRef,
    attached,
  } = useVenomTether(gooActive, resolvedBlob, palette.cursorInk, cursorLogo)

  return (
    <div ref={wrapRef} className="relative inline-flex items-center justify-center">
      <VenomOverlay
        gooActive={gooActive}
        blobColor={resolvedBlob}
        size={size}
        blobsRef={blobsRef}
        shadowRefs={shadowRefs}
        bodyRefs={bodyRefs}
        sheenRefs={sheenRefs}
        beadRef={beadRef}
        beadSheenRef={beadSheenRef}
        attached={attached}
      />
      {!fine && attached && cursorLogo !== 'none' && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: resolvedBlob, color: palette.cursorInk }}
          className="pointer-events-none absolute -right-2.5 -top-2.5 z-30 flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink shadow-md animate-in zoom-in-75 duration-150"
        >
          <CursorLogoGlyph brand={cursorLogo} color={palette.cursorInk} />
        </span>
      )}
      <button
        {...props}
        className={cn(
          size === 'sm'
            ? 'ink-btn-sm relative z-20 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-extrabold cursor-pointer'
            : 'ink-btn relative z-20 inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl px-7 text-sm font-extrabold cursor-pointer',
          palette.btn,
          className,
        )}
      >
        {children}
      </button>
    </div>
  )
}

interface VenomLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  tone?: VenomTone
  size?: 'sm' | 'md'
  blobColor?: string
  cursorLogo?: CursorBrand
  children: ReactNode
}

export function VenomLink({
  tone = 'stock',
  size = 'sm',
  blobColor,
  cursorLogo = 'none',
  className,
  children,
  ...props
}: VenomLinkProps) {
  const fine = useIsFinePointer()
  const reduced = useReducedMotionPref()
  const gooActive = !reduced
  const palette = VENOM_TONE_CLS[tone]
  const resolvedBlob = blobColor ?? palette.blob
  const {
    wrapRef,
    blobsRef,
    shadowRefs,
    bodyRefs,
    sheenRefs,
    beadRef,
    beadSheenRef,
    attached,
  } = useVenomTether(gooActive, resolvedBlob, palette.cursorInk, cursorLogo)

  return (
    <div ref={wrapRef} className="relative inline-flex items-center justify-center">
      <VenomOverlay
        gooActive={gooActive}
        blobColor={resolvedBlob}
        size={size}
        blobsRef={blobsRef}
        shadowRefs={shadowRefs}
        bodyRefs={bodyRefs}
        sheenRefs={sheenRefs}
        beadRef={beadRef}
        beadSheenRef={beadSheenRef}
        attached={attached}
      />
      {!fine && attached && cursorLogo !== 'none' && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: resolvedBlob, color: palette.cursorInk }}
          className="pointer-events-none absolute -right-2.5 -top-2.5 z-30 flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink shadow-md animate-in zoom-in-75 duration-150"
        >
          <CursorLogoGlyph brand={cursorLogo} color={palette.cursorInk} />
        </span>
      )}
      <a
        {...props}
        className={cn(
          size === 'sm'
            ? 'ink-btn-sm relative z-20 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-extrabold cursor-pointer'
            : 'ink-btn relative z-20 inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl px-7 text-sm font-extrabold cursor-pointer',
          palette.btn,
          className,
        )}
      >
        {children}
      </a>
    </div>
  )
}

/* =========================================================================
   #08 · PROMINENT WHOLE-WEBSITE ASCII ANIMATION BACKDROP
   ========================================================================= */
interface AsciiBackdropProps {
  intensity: AsciiIntensity
  theme: 'paper' | 'desk'
}

const ASCII_GLYPHS = ' .,:;-~=+*#%@'

export function AsciiBackdrop({ intensity, theme }: AsciiBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const reduced = useReducedMotionPref()
  const lowPower = useIsLowPowerDevice()
  const pointerRef = useRef({ x: -999, y: -999, active: false })

  useEffect(() => {
    if (intensity === 'off') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let cellW = lowPower ? 26 : 21
    let cellH = lowPower ? 26 : 21
    let cols = Math.ceil(width / cellW) + 1
    let rows = Math.ceil(height / cellH) + 1

    const syncSize = () => {
      const dpr = lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      cellW = lowPower ? 26 : 21
      cellH = lowPower ? 26 : 21
      cols = Math.ceil(width / cellW) + 1
      rows = Math.ceil(height / cellH) + 1
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.font = `700 ${lowPower ? 12 : 13}px "JetBrains Mono Variable", Consolas, monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
    }
    syncSize()

    let ptrPower = 0
    const onPointer = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX
      pointerRef.current.y = e.clientY
      pointerRef.current.active = true
      ptrPower = 1
    }
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0]
      if (!touch) return
      pointerRef.current.x = touch.clientX
      pointerRef.current.y = touch.clientY
      pointerRef.current.active = true
      ptrPower = 1
    }
    const onTouchEnd = () => {
      // Fade touch ripple smoothly after lift instead of snapping off
      ptrPower = Math.min(ptrPower, 0.95)
      pointerRef.current.active = false
    }
    const onLeave = () => {
      pointerRef.current.active = false
    }
    window.addEventListener('resize', syncSize, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchEnd, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    const isDark = theme === 'desk'
    // Bold saturated ASCII inks across both Light and Dark modes
    const baseAlpha = isDark ? 0.56 : 0.74
    const frameInterval = lowPower ? 48 : 28
    const rippleRadius = lowPower ? 185 : 230
    const rippleRadiusSq = rippleRadius * rippleRadius

    let rafId = 0
    let lastDraw = 0
    let t = 0

    const renderFrame = (time: number) => {
      if (document.hidden || document.documentElement.dataset.vt === 'on') {
        lastDraw = time
        rafId = window.requestAnimationFrame(renderFrame)
        return
      }
      const dt = lastDraw > 0 ? Math.min(Math.max(time - lastDraw, 1), 50) : 16.6667
      if (!reduced && lastDraw > 0 && dt < frameInterval) {
        rafId = window.requestAnimationFrame(renderFrame)
        return
      }
      lastDraw = time
      // Refresh-rate adaptive phase progression (identical motion speed on 60/120/144/165Hz)
      t += reduced ? 0 : 0.0022 * dt

      // Keep ripple alive while hovering or smoothly decaying after mobile tap/drag
      if (!pointerRef.current.active && ptrPower > 0.01) {
        ptrPower *= expDamp(0.9, dt)
      } else if (!pointerRef.current.active) {
        ptrPower = 0
      }

      ctx.clearRect(0, 0, width, height)

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      const inFooterZone = progress > 0.78

      const inkColor = inFooterZone
        ? isDark
          ? `rgba(255, 126, 56, ${Math.min(0.68, baseAlpha * 1.25)})`
          : `rgba(194, 52, 0, ${Math.min(0.84, baseAlpha * 1.15)})`
        : isDark
          ? progress < 0.33
            ? `rgba(255, 50, 132, ${baseAlpha})`
            : progress < 0.66
              ? `rgba(167, 108, 255, ${baseAlpha})`
              : `rgba(255, 126, 56, ${baseAlpha})`
          : progress < 0.33
            ? `rgba(176, 8, 68, ${baseAlpha})`
            : progress < 0.66
              ? `rgba(68, 12, 168, ${baseAlpha})`
              : `rgba(194, 52, 0, ${baseAlpha})`

      const accentColor = inFooterZone
        ? isDark
          ? `rgba(255, 50, 132, ${Math.min(0.85, baseAlpha * 1.75)})`
          : `rgba(176, 8, 68, ${Math.min(0.95, baseAlpha * 1.32)})`
        : isDark
          ? `rgba(255, 194, 26, ${Math.min(0.85, baseAlpha * 1.75)})`
          : `rgba(225, 29, 100, ${Math.min(0.95, baseAlpha * 1.32)})`

      ctx.fillStyle = inkColor
      const ptr = pointerRef.current
      const rippleLive = ptrPower > 0.04 && !reduced

      for (let y = 0; y < rows; y++) {
        const py = y * cellH + cellH * 0.5
        const dyRow = py - ptr.y
        const dyRowSq = dyRow * dyRow
        for (let x = 0; x < cols; x++) {
          const px = x * cellW + cellW * 0.5
          const wave = (Math.sin(x * 0.21 + t) + Math.cos(y * 0.31 - t * 0.9)) * 0.5
          const rail = Math.sin(x * 0.3 - y * 0.26 + t * 1.2 + progress * 9)
          const dx = (x - cols * 0.5) * 0.13
          const dy = (y - rows * 0.5) * 0.17
          const ring = Math.cos(Math.hypot(dx, dy) * 2.1 - t * 1.4)

          let field =
            progress < 0.33
              ? wave * 0.68 + ring * 0.32
              : progress < 0.68
                ? wave * 0.3 + rail * 0.7
                : ring * 0.58 + wave * 0.42

          let rippleBoost = 0
          if (rippleLive && dyRowSq < rippleRadiusSq) {
            const pdx = px - ptr.x
            const dSq = pdx * pdx + dyRowSq
            if (dSq < rippleRadiusSq) {
              const d = Math.sqrt(dSq)
              rippleBoost = (1 - d / rippleRadius) * 1.15 * ptrPower
              field += rippleBoost * Math.sin(d * 0.08 - t * 3.4)
            }
          }

          const norm = Math.max(0, Math.min(1, (field + 1) * 0.5))
          if (norm < (isDark ? 0.24 : 0.2) && rippleBoost < 0.1) continue

          const idx = Math.min(
            ASCII_GLYPHS.length - 1,
            Math.max(1, Math.floor(norm * ASCII_GLYPHS.length)),
          )
          const ch = ASCII_GLYPHS[idx]
          if (rippleBoost > 0.2 || norm > 0.84) {
            ctx.fillStyle = accentColor
            ctx.fillText(ch, px, py)
            ctx.fillStyle = inkColor
          } else {
            ctx.fillText(ch, px, py)
          }
        }
      }

      if (!reduced) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    rafId = window.requestAnimationFrame(renderFrame)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', syncSize)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [intensity, theme, reduced, lowPower])

  if (intensity === 'off') return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] h-full w-full"
    />
  )
}

/* =========================================================================
   #09 · 3D PARALLAX DEPTH WRAPPER
   ========================================================================= */
interface ParallaxStageProps {
  children: ReactNode
  className?: string
  maxTilt?: number
}

export function ParallaxStage({
  children,
  className,
  maxTilt = 8,
}: ParallaxStageProps) {
  const fine = useIsFinePointer()
  const reduced = useReducedMotionPref()
  const active = fine && !reduced
  const cardRef = useRef<HTMLDivElement | null>(null)

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!active || !cardRef.current) return
    const r = cardRef.current.getBoundingClientRect()
    const px = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
    const py = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
    cardRef.current.style.transform = `rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg)`
  }

  const handleLeave = () => {
    if (!cardRef.current) return
    cardRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)'
  }

  return (
    <div
      style={{ perspective: active ? '1100px' : undefined }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn('h-full', className)}
    >
      <div
        ref={cardRef}
        style={{ transformStyle: active ? 'preserve-3d' : undefined }}
        className="h-full transition-transform duration-150 ease-out will-change-transform"
      >
        {children}
      </div>
    </div>
  )
}

/* =========================================================================
   #10 + FISH-EYE DISTORTION · UNBOXED, BLURRED, MULTI-DIRECTIONAL DITHER
   Halftone dots swirl in 360° on scroll & hover AND optically bulge/magnify
   under a live Fish-Eye distortion lens tracking your pointer!
   ========================================================================= */
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

interface DitherDot {
  x: number
  y: number
  hx: number
  hy: number
  vx: number
  vy: number
  cIdx: number
  sz: number
  angle: number
  spin: number
}

interface AmbientDitherFieldProps {
  word: string
  onBurst?: () => void
  className?: string
}

const DITHER_LIGHT_PAL = ['#C90C54', '#5412C2', '#E04800', '#120716'] as const
const DITHER_DARK_PAL = ['#FF3284', '#A76CFF', '#FF7E38', '#FCF7FA'] as const

export function AmbientDitherField({
  word,
  onBurst,
  className,
}: AmbientDitherFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dotsRef = useRef<DitherDot[]>([])
  const bucketsRef = useRef<DitherDot[][]>([[], [], [], []])
  const mouseRef = useRef({ x: -999, y: -999, vx: 0, vy: 0, active: false })
  const scrollEnergyRef = useRef(0)
  const wakeRef = useRef<(() => void) | null>(null)
  const reduced = useReducedMotionPref()
  const lowPower = useIsLowPowerDevice()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let inView = false
    let rafId = 0
    let running = false
    let needsDraw = true
    let lastDraw = 0
    const frameGap = lowPower ? 33 : 0 // ~30fps on low-power/mobile, uncapped on desktop
    let resizeTimer = 0
    let lastY = window.scrollY

    const paintFrame = (isDark: boolean, activeLens: boolean, fishRadius: number) => {
      const w = canvas.width
      const h = canvas.height
      const ptr = mouseRef.current
      const fishRadiusSq = fishRadius * fishRadius
      const pal = isDark ? DITHER_DARK_PAL : DITHER_LIGHT_PAL
      const buckets = bucketsRef.current

      ctx.clearRect(0, 0, w, h)

      // Batched rendering: 4 color passes instead of thousands of fillStyle/globalAlpha switches!
      for (let c = 0; c < 4; c++) {
        const list = buckets[c]
        if (list.length === 0) continue

        ctx.fillStyle = pal[c]
        ctx.globalAlpha = isDark ? 0.96 : 0.94
        ctx.beginPath()

        let hasStreaks = false
        for (let i = 0; i < list.length; i++) {
          const d = list[i]
          let renderSz = d.sz
          if (activeLens) {
            const dx = d.x - ptr.x
            const dy = d.y - ptr.y
            const distSq = dx * dx + dy * dy
            if (distSq < fishRadiusSq) {
              const lensDist = Math.sqrt(distSq)
              renderSz = d.sz * (1 + (1 - lensDist / fishRadius) * 0.85)
            }
          }
          const speedSq = d.vx * d.vx + d.vy * d.vy
          if (speedSq > 5.0 && !reduced) {
            hasStreaks = true
          } else {
            ctx.rect(d.x - renderSz * 0.5, d.y - renderSz * 0.5, renderSz, renderSz)
          }
        }
        ctx.fill()

        if (hasStreaks) {
          ctx.strokeStyle = pal[c]
          ctx.globalAlpha = isDark ? 0.84 : 0.72
          ctx.lineWidth = lowPower ? 2.4 : 2.8
          ctx.lineCap = 'round'
          ctx.beginPath()
          for (let i = 0; i < list.length; i++) {
            const d = list[i]
            if (d.vx * d.vx + d.vy * d.vy > 5.0) {
              ctx.moveTo(d.x - d.vx * 1.9, d.y - d.vy * 1.9)
              ctx.lineTo(d.x, d.y)
            }
          }
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1

      if (activeLens) {
        ctx.strokeStyle = isDark ? 'rgba(255, 224, 51, 0.28)' : 'rgba(107, 33, 217, 0.22)'
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.arc(ptr.x, ptr.y, fishRadius * 0.68, 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    const stepLoop = (time: number) => {
      rafId = 0
      if (!inView || document.hidden) {
        running = false
        return
      }
      if (document.documentElement.dataset.vt === 'on') {
        rafId = window.requestAnimationFrame(stepLoop)
        return
      }
      if (frameGap > 0 && time - lastDraw < frameGap) {
        rafId = window.requestAnimationFrame(stepLoop)
        return
      }
      const dt = lastDraw > 0 ? Math.min(Math.max(time - lastDraw, 1), 50) : 16.6667
      const ds = dtScale60(dt)
      const springK = expLerp(0.14, dt)
      const restK = expLerp(0.16, dt)
      const damp = expDamp(0.8, dt)
      lastDraw = time

      const energy = scrollEnergyRef.current
      const absEnergy = Math.abs(energy)
      const ptr = mouseRef.current
      const fishRadius = lowPower ? 92 : 112
      const fishRadiusSq = fishRadius * fishRadius
      const activeLens = ptr.active && !reduced
      const dots = dotsRef.current
      const t = time * 0.002

      let maxMotionSq = 0

      if (!reduced || needsDraw) {
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i]

          if (activeLens) {
            const dx = d.x - ptr.x
            const dy = d.y - ptr.y
            const distSq = dx * dx + dy * dy
            if (distSq < fishRadiusSq && distSq > 0.25) {
              const dist = Math.sqrt(distSq)
              const norm = dist / fishRadius
              const bulge = (1 - norm * norm) * 6.4 * ds
              d.vx += (dx / dist) * bulge * 0.72 + (-dy / dist) * bulge * 0.28 * d.spin + ptr.vx * 0.07 * ds
              d.vy += (dy / dist) * bulge * 0.72 + (dx / dist) * bulge * 0.28 * d.spin + ptr.vy * 0.07 * ds
            }
          }

          if (absEnergy > 0.05) {
            const disp = absEnergy * 1.05
            const swayAngle = d.angle + t * 0.32 * d.spin + energy * 0.012
            const tx = d.hx + Math.cos(swayAngle) * disp * (0.42 + Math.abs(Math.sin(d.hx * 0.01)))
            const ty = d.hy + Math.sin(swayAngle) * disp * (0.36 + Math.abs(Math.cos(d.hy * 0.01)))
            d.vx += (tx - d.x) * springK
            d.vy += (ty - d.y) * springK
          } else if (d.x !== d.hx || d.y !== d.hy) {
            d.vx += (d.hx - d.x) * restK
            d.vy += (d.hy - d.y) * restK
          }

          d.vx *= damp
          d.vy *= damp
          d.x += d.vx * ds
          d.y += d.vy * ds

          const errSq = (d.x - d.hx) * (d.x - d.hx) + (d.y - d.hy) * (d.y - d.hy)
          const velSq = d.vx * d.vx + d.vy * d.vy
          if (absEnergy < 0.05 && !activeLens && errSq < 0.04 && velSq < 0.02) {
            d.x = d.hx
            d.y = d.hy
            d.vx = 0
            d.vy = 0
          } else {
            const m = errSq + velSq
            if (m > maxMotionSq) maxMotionSq = m
          }
        }
      }

      const isDark = document.documentElement.dataset.theme === 'desk'
      paintFrame(isDark, activeLens, fishRadius)
      needsDraw = false

      const ptrDamp = expDamp(0.76, dt)
      ptr.vx *= ptrDamp
      ptr.vy *= ptrDamp
      scrollEnergyRef.current *= expDamp(0.86, dt)
      if (absEnergy < 0.15) scrollEnergyRef.current = 0

      // Sleep completely at 0% CPU once settled, not hovering, and not scrolling!
      if (!activeLens && scrollEnergyRef.current === 0 && maxMotionSq < 0.05) {
        running = false
        return
      }
      rafId = window.requestAnimationFrame(stepLoop)
    }

    const wake = () => {
      needsDraw = true
      if (!inView || document.hidden || running) return
      running = true
      rafId = window.requestAnimationFrame(stepLoop)
    }
    wakeRef.current = wake

    const build = () => {
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(280, Math.floor(rect.width))
      const h = Math.max(240, Math.floor(rect.height))
      canvas.width = w
      canvas.height = h

      const off = document.createElement('canvas')
      off.width = w
      off.height = h
      const og = off.getContext('2d')
      if (!og) return

      og.fillStyle = '#000'
      og.fillRect(0, 0, w, h)
      og.fillStyle = '#fff'
      og.textAlign = 'center'
      og.textBaseline = 'middle'
      const safeLen = Math.max(3, word.length)
      const fs = Math.min(h * 0.66, (w * 0.9) / (safeLen * 0.56), 218)
      og.font = `900 ${fs}px "Bricolage Grotesque Variable", "Segoe UI", sans-serif`
      og.fillText(word.toUpperCase(), w / 2, h / 2)

      const data = og.getImageData(0, 0, w, h).data
      // Denser crisp particle grid on mobile (batched 4-pass renderer keeps it <0.5ms/frame!)
      const step = w < 520 ? 5 : lowPower ? 7 : 6
      const next: DitherDot[] = []
      const nextBuckets: DitherDot[][] = [[], [], [], []]

      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4
          const lum = data[i] / 255
          const gx = Math.floor(x / step)
          const gy = Math.floor(y / step)
          const threshold = (BAYER_4X4[gy % 4][gx % 4] + 0.5) / 16
          const dx = x - w / 2
          const dy = y - h / 2
          const dist = Math.hypot(dx, dy)
          const radAngle = Math.atan2(dy, dx)
          const haloChance = Math.max(0, 1 - dist / (w * 0.48)) * (w < 520 ? 0.28 : 0.18)

          if (lum > threshold * 0.8 || (dist > 36 && haloChance > threshold * 1.08)) {
            const cIdx = (gx + gy * 2) % 4
            const dot: DitherDot = {
              x,
              y,
              hx: x,
              hy: y,
              vx: 0,
              vy: 0,
              cIdx,
              sz: lum > 0.5 ? (w < 520 ? 3.8 : 4.3) : (w < 520 ? 2.6 : 2.8),
              angle: radAngle + ((gx - gy) % 3) * 0.45,
              spin: ((gx * 7 + gy * 13) % 2 === 0 ? 1 : -1) * (0.6 + (gy % 4) * 0.22),
            }
            next.push(dot)
            nextBuckets[cIdx].push(dot)
          }
        }
      }
      dotsRef.current = next
      bucketsRef.current = nextBuckets
      paintFrame(document.documentElement.dataset.theme === 'desk', false, lowPower ? 92 : 112)
      needsDraw = false
    }

    build()

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting)
        inView = visible
        if (visible) wake()
      },
      { rootMargin: '120px 0px' },
    )
    io.observe(canvas)

    // Redraw once whenever theme toggles between light & dark while idle
    const mo = new MutationObserver(() => {
      if (document.documentElement.dataset.vt !== 'on') {
        paintFrame(document.documentElement.dataset.theme === 'desk', false, lowPower ? 92 : 112)
      }
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-vt'] })

    const onScroll = () => {
      if (reduced) return
      const nextY = window.scrollY
      const delta = nextY - lastY
      lastY = nextY
      if (!inView || Math.abs(delta) < 0.5) return
      scrollEnergyRef.current = Math.max(-72, Math.min(72, scrollEnergyRef.current + delta * 0.95))
      wake()
    }

    const onVisibility = () => {
      if (!document.hidden && inView) wake()
    }

    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(build, 200)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(resizeTimer)
      wakeRef.current = null
      io.disconnect()
      mo.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [word, reduced, lowPower])

  const triggerBurst = (cx: number, cy: number) => {
    onBurst?.()
    const dots = dotsRef.current
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      const dx = d.x - cx
      const dy = d.y - cy
      const dist = Math.max(16, Math.hypot(dx, dy))
      const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.65
      const pwr = (1 - Math.min(dist / 460, 0.7)) * (13 + Math.random() * 12)
      d.vx += Math.cos(ang) * pwr
      d.vy += Math.sin(ang) * pwr
    }
    wakeRef.current?.()
  }

  return (
    <div className={cn('relative flex w-full items-center justify-center py-8 sm:py-12', className)}>
      {/* Soft radial frosted glow without color-mix or live backdrop-filter overhead */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 inset-y-4 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, var(--wash-dither-core) 0%, var(--wash-dither-mid) 44%, transparent 74%)',
        }}
      />
      <canvas
        ref={canvasRef}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const nx = (e.clientX - r.left) * (e.currentTarget.width / r.width)
          const ny = (e.clientY - r.top) * (e.currentTarget.height / r.height)
          mouseRef.current.vx = nx - (mouseRef.current.x < 0 ? nx : mouseRef.current.x)
          mouseRef.current.vy = ny - (mouseRef.current.y < 0 ? ny : mouseRef.current.y)
          mouseRef.current.x = nx
          mouseRef.current.y = ny
          mouseRef.current.active = true
          wakeRef.current?.()
        }}
        onPointerLeave={() => {
          mouseRef.current.active = false
          wakeRef.current?.()
        }}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          triggerBurst(
            (e.clientX - r.left) * (e.currentTarget.width / r.width),
            (e.clientY - r.top) * (e.currentTarget.height / r.height),
          )
        }}
        aria-label={`Interactive fish-eye dither print for ${word}. Hover to warp or click to scatter.`}
        className="relative z-10 block h-[300px] w-full cursor-pointer touch-pan-y sm:h-[345px] lg:h-[395px]"
      />
    </div>
  )
}

/* =========================================================================
   WIREFRAME RENDER (Lightweight interactive rotating 3D polyhedron canvas)
   ========================================================================= */
export function WireframePolyhedron({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const tiltRef = useRef({ vx: 0.011, vy: 0.016 })
  const reduced = useReducedMotionPref()
  const lowPower = useIsLowPowerDevice()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let inView = true
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting)
      },
      { rootMargin: '80px 0px' },
    )
    io.observe(canvas)

    const phi = (1 + Math.sqrt(5)) / 2
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ]
    const edges = [
      [0,11],[0,5],[0,1],[0,7],[0,10],[1,5],[5,11],[11,10],[10,7],[7,1],
      [3,9],[3,4],[3,2],[3,6],[3,8],[4,9],[2,4],[6,2],[8,6],[9,8],
      [4,5],[9,5],[9,1],[8,1],[8,7],[6,7],[6,10],[2,10],[2,11],[4,11],
    ]

    let ax = 0.4
    let ay = 0.3
    let rafId = 0
    let lastDraw = 0
    const gap = lowPower ? 34 : 0

    const draw = (time: number) => {
      if (
        !inView ||
        document.hidden ||
        document.documentElement.dataset.vt === 'on' ||
        (gap > 0 && time - lastDraw < gap)
      ) {
        rafId = window.requestAnimationFrame(draw)
        return
      }
      const dt = lastDraw > 0 ? time - lastDraw : 16.6667
      lastDraw = time
      const isDark = document.documentElement.dataset.theme === 'desk'
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      if (!reduced) {
        const ds = dtScale60(dt)
        ax += tiltRef.current.vx * ds
        ay += tiltRef.current.vy * ds
      }
      const cx = Math.cos(ax), sx = Math.sin(ax)
      const cy = Math.cos(ay), sy = Math.sin(ay)
      const scale = Math.min(w, h) * 0.24

      const pts = rawVerts.map(([vx, vy, vz]) => {
        const y1 = vy * cx - vz * sx
        const z1 = vy * sx + vz * cx
        const x2 = vx * cy + z1 * sy
        const z2 = -vx * sy + z1 * cy
        const p = 3.6 / (3.6 + z2 * 0.38)
        return [w / 2 + x2 * scale * p, h / 2 + y1 * scale * p]
      })

      ctx.strokeStyle = isDark ? '#9B5CFF' : '#6B21D9'
      ctx.lineWidth = 1.65
      ctx.beginPath()
      edges.forEach(([a, b]) => {
        ctx.moveTo(pts[a][0], pts[a][1])
        ctx.lineTo(pts[b][0], pts[b][1])
      })
      ctx.stroke()

      ctx.fillStyle = isDark ? '#FF2E7E' : '#E11D64'
      pts.forEach(([px, py]) => {
        ctx.beginPath()
        ctx.arc(px, py, 2.3, 0, Math.PI * 2)
        ctx.fill()
      })

      rafId = window.requestAnimationFrame(draw)
    }
    rafId = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(rafId)
      io.disconnect()
    }
  }, [reduced, lowPower])

  return (
    <canvas
      ref={canvasRef}
      width={112}
      height={112}
      aria-label="Interactive 3D wireframe polyhedron"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        tiltRef.current.vy = ((e.clientX - r.left) / r.width - 0.5) * 0.08
        tiltRef.current.vx = ((e.clientY - r.top) / r.height - 0.5) * 0.08
      }}
      onPointerLeave={() => {
        tiltRef.current.vx = 0.011
        tiltRef.current.vy = 0.016
      }}
      className={cn('h-[84px] w-[84px] shrink-0 cursor-crosshair sm:h-[96px] sm:w-[96px]', className)}
    />
  )
}

/* =========================================================================
   PROMINENT ARCHITECTURAL 3D WIREFRAME STAGE (Hero centerpiece / draggable)
   ========================================================================= */
export function WireframeStage({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const tiltRef = useRef({ vx: 0.0045, vy: 0.0075 })
  const reduced = useReducedMotionPref()
  const lowPower = useIsLowPowerDevice()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let inView = true
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting)
      },
      { rootMargin: '100px 0px' },
    )
    io.observe(canvas)

    const phi = (1 + Math.sqrt(5)) / 2
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ]
    const edges = [
      [0,11],[0,5],[0,1],[0,7],[0,10],[1,5],[5,11],[11,10],[10,7],[7,1],
      [3,9],[3,4],[3,2],[3,6],[3,8],[4,9],[2,4],[6,2],[8,6],[9,8],
      [4,5],[9,5],[9,1],[8,1],[8,7],[6,7],[6,10],[2,10],[2,11],[4,11],
    ]

    let ax = 0.45
    let ay = 0.25
    let rafId = 0

    const onPointer = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5
      const ny = e.clientY / window.innerHeight - 0.5
      tiltRef.current.vy = 0.006 + nx * 0.018
      tiltRef.current.vx = 0.003 + ny * 0.014
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    let lastDraw = 0
    const gap = lowPower ? 34 : 0
    const draw = (time: number) => {
      if (
        !inView ||
        document.hidden ||
        document.documentElement.dataset.vt === 'on' ||
        (gap > 0 && time - lastDraw < gap)
      ) {
        rafId = window.requestAnimationFrame(draw)
        return
      }
      const dt = lastDraw > 0 ? time - lastDraw : 16.6667
      lastDraw = time
      const isDark = document.documentElement.dataset.theme === 'desk'
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      if (!reduced) {
        const ds = dtScale60(dt)
        ax += tiltRef.current.vx * ds
        ay += tiltRef.current.vy * ds
      }
      const cx = Math.cos(ax), sx = Math.sin(ax)
      const cy = Math.cos(ay), sy = Math.sin(ay)
      const scale = Math.min(w, h) * 0.235

      // Architectural outer meridian orbit rings
      ctx.save()
      ctx.translate(w / 2, h / 2)
      ctx.rotate(ay * 0.35)
      ctx.strokeStyle = isDark ? 'rgba(255, 224, 51, 0.28)' : 'rgba(255, 59, 31, 0.32)'
      ctx.lineWidth = 1.6
      ctx.setLineDash([7, 7])
      ctx.beginPath()
      ctx.ellipse(0, 0, scale * 1.92, scale * 0.66, 0.28, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.strokeStyle = isDark ? 'rgba(59, 124, 255, 0.28)' : 'rgba(0, 68, 255, 0.28)'
      ctx.beginPath()
      ctx.ellipse(0, 0, scale * 1.72, scale * 1.72, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // Main 3D Wireframe Icosahedron
      const pts = rawVerts.map(([vx, vy, vz]) => {
        const y1 = vy * cx - vz * sx
        const z1 = vy * sx + vz * cx
        const x2 = vx * cy + z1 * sy
        const z2 = -vx * sy + z1 * cy
        const p = 4.2 / (4.2 + z2 * 0.42)
        return [w / 2 + x2 * scale * p, h / 2 + y1 * scale * p]
      })

      ctx.strokeStyle = isDark ? 'rgba(155, 92, 255, 0.72)' : 'rgba(107, 33, 217, 0.56)'
      ctx.lineWidth = 1.9
      ctx.beginPath()
      edges.forEach(([a, b]) => {
        ctx.moveTo(pts[a][0], pts[a][1])
        ctx.lineTo(pts[b][0], pts[b][1])
      })
      ctx.stroke()

      ctx.fillStyle = isDark ? '#FF2E7E' : '#E11D64'
      pts.forEach(([px, py]) => {
        ctx.beginPath()
        ctx.arc(px, py, 3.2, 0, Math.PI * 2)
        ctx.fill()
      })

      rafId = window.requestAnimationFrame(draw)
    }
    rafId = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(rafId)
      io.disconnect()
      window.removeEventListener('pointermove', onPointer)
    }
  }, [reduced, lowPower])

  return (
    <canvas
      ref={canvasRef}
      width={520}
      height={520}
      aria-hidden="true"
      className={cn('pointer-events-none select-none', className)}
    />
  )
}

/* =========================================================================
   SEAMLESS PROMINENT GLOBAL TOPOGRAPHIC CONTOUR LINES (Entire Site Scroll)
   ========================================================================= */
export function GlobalTopography() {
  const ref = useRef<SVGSVGElement | null>(null)
  const reduced = useReducedMotionPref()

  useEffect(() => {
    if (reduced) return
    let rafId = 0
    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        if (ref.current) {
          const shift = -(window.scrollY * 0.08) % 240
          ref.current.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [reduced])

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox="0 0 1440 1200"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none fixed inset-x-0 -top-24 z-[3] h-[calc(100vh+260px)] w-full opacity-[0.26] will-change-transform"
    >
      <g strokeWidth="1.5">
        <path d="M-80 140 C 260 20, 560 310, 920 160 C 1180 55, 1340 240, 1520 130" stroke="var(--accent-secondary)" />
        <path d="M-80 190 C 280 75, 580 365, 940 215 C 1200 105, 1360 295, 1520 185" stroke="var(--accent-secondary)" />
        <path d="M-80 245 C 300 135, 600 420, 960 270 C 1220 165, 1380 350, 1520 245" stroke="var(--accent-primary)" strokeDasharray="10 7" />

        <ellipse cx="220" cy="480" rx="280" ry="155" stroke="var(--accent-secondary)" transform="rotate(-18 220 480)" />
        <ellipse cx="220" cy="480" rx="215" ry="118" stroke="var(--accent-secondary)" transform="rotate(-18 220 480)" />
        <ellipse cx="220" cy="480" rx="150" ry="82" stroke="var(--accent-primary)" transform="rotate(-18 220 480)" />
        <ellipse cx="220" cy="480" rx="88" ry="48" stroke="var(--accent-highlight)" transform="rotate(-18 220 480)" />

        <ellipse cx="1190" cy="760" rx="310" ry="175" stroke="var(--accent-primary)" transform="rotate(14 1190 760)" />
        <ellipse cx="1190" cy="760" rx="240" ry="132" stroke="var(--accent-primary)" transform="rotate(14 1190 760)" />
        <ellipse cx="1190" cy="760" rx="170" ry="90" stroke="var(--accent-rose)" transform="rotate(14 1190 760)" />
        <ellipse cx="1190" cy="760" rx="95" ry="48" stroke="var(--accent-secondary)" transform="rotate(14 1190 760)" />

        <path d="M-60 980 C 310 860, 660 1120, 1020 960 C 1240 865, 1380 1060, 1520 980" stroke="var(--accent-secondary)" />
        <path d="M-60 1035 C 330 915, 680 1175, 1040 1015 C 1260 920, 1400 1115, 1520 1035" stroke="var(--accent-rose)" strokeDasharray="8 6" />
      </g>
    </svg>
  )
}

/* =========================================================================
   TOPOGRAPHIC CONTOUR LINES (Section-local accent overlay)
   ========================================================================= */
export function TopographicLines({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 720"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={cn('pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.28]', className)}
    >
      <path d="M-40 160 C 180 80, 340 290, 590 190 C 810 100, 990 250, 1240 140" stroke="var(--accent-secondary)" strokeWidth="1.9" />
      <path d="M-40 205 C 190 125, 360 330, 610 230 C 830 140, 1000 290, 1240 185" stroke="var(--accent-secondary)" strokeWidth="1.5" />
      <path d="M-40 250 C 200 175, 380 375, 630 275 C 850 185, 1010 335, 1240 235" stroke="var(--accent-primary)" strokeWidth="1.4" strokeDasharray="8 6" />
      <ellipse cx="960" cy="480" rx="240" ry="130" stroke="var(--accent-secondary)" strokeWidth="1.8" transform="rotate(-14 960 480)" />
      <ellipse cx="960" cy="480" rx="180" ry="95" stroke="var(--accent-secondary)" strokeWidth="1.5" transform="rotate(-14 960 480)" />
      <ellipse cx="960" cy="480" rx="118" ry="60" stroke="var(--accent-rose)" strokeWidth="1.5" transform="rotate(-14 960 480)" />
      <ellipse cx="210" cy="540" rx="215" ry="112" stroke="var(--accent-primary)" strokeWidth="1.6" transform="rotate(12 210 540)" />
      <ellipse cx="210" cy="540" rx="148" ry="74" stroke="var(--accent-primary)" strokeWidth="1.4" transform="rotate(12 210 540)" />
      <ellipse cx="210" cy="540" rx="84" ry="40" stroke="var(--accent-highlight)" strokeWidth="1.4" transform="rotate(12 210 540)" />
    </svg>
  )
}
