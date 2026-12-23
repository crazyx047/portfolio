/**
 * Zero-dependency, 100% original procedural Web Audio API foley synth.
 * No copyrighted samples or melodies — strictly muted by default until enabled.
 */

let audioCtx: AudioContext | null = null
let muted = true
let lastScrollTickMs = 0
let unlockBound = false
const unlockListeners = new Set<(unlocked: boolean) => void>()

function notifyUnlockListeners(): void {
  const unlocked = isAudioUnlocked()
  unlockListeners.forEach((fn) => fn(unlocked))
}

export function isAudioUnlocked(): boolean {
  return audioCtx !== null && audioCtx.state === 'running'
}

export function subscribeAudioUnlock(listener: (unlocked: boolean) => void): () => void {
  unlockListeners.add(listener)
  listener(isAudioUnlocked())
  return () => {
    unlockListeners.delete(listener)
  }
}

function ensureContextUnlocked(): void {
  if (muted || typeof window === 'undefined') return
  const Ctor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return
  if (!audioCtx) {
    audioCtx = new Ctor()
    audioCtx.addEventListener?.('statechange', notifyUnlockListeners)
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().then(notifyUnlockListeners).catch(() => {})
  } else {
    notifyUnlockListeners()
  }
}

function handleFirstGesture(): void {
  if (!muted) {
    ensureContextUnlocked()
  }
}

/**
 * Registers gesture unlock listeners so audio kept ON across refreshes
 * resumes immediately on the visitor's very first click, tap, or keypress.
 */
export function initSoundAutoUnlock(): () => void {
  if (typeof window === 'undefined' || unlockBound) {
    return () => {}
  }
  unlockBound = true
  const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'touchstart']
  events.forEach((evt) => {
    window.addEventListener(evt, handleFirstGesture, { capture: true, passive: true })
  })
  return () => {
    events.forEach((evt) => {
      window.removeEventListener(evt, handleFirstGesture, { capture: true })
    })
    unlockBound = false
  }
}

function getContext(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null
  ensureContextUnlocked()
  return audioCtx
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const size = Math.max(1, Math.floor(ctx.sampleRate * durationSec))
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < size; i++) {
    data[i] = Math.random() * 2 - 1
  }
  return buffer
}

export function setSoundMuted(nextMuted: boolean): void {
  muted = nextMuted
  if (!nextMuted) {
    getContext()
  }
}

export function isSoundMuted(): boolean {
  return muted
}

/** Crisp tactile micro-switch click (general actions & CTAs) */
export function playClick(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(520, now)
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.04)
  gain.gain.setValueAtTime(0.08, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045)
  osc.connect(gain).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.05)
}

/** Pentatonic wooden tap for navbar links (index 0..4 gives subtle rising notes) */
export function playNavTick(index = 0): void {
  const ctx = getContext()
  if (!ctx) return
  const scale = [392.0, 440.0, 523.25, 587.33, 659.25]
  const freq = scale[Math.abs(index) % scale.length] ?? 440
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, now)
  osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 0.08)
  gain.gain.setValueAtTime(0.065, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095)
  osc.connect(gain).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.1)
}

/** Folder-tab slide swoosh for project filters & drawer tabs */
export function playTabSlide(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 0.075)
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(850, now)
  filter.frequency.exponentialRampToValueAtTime(1900, now + 0.06)
  filter.Q.value = 1.6
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.055, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075)
  noise.connect(filter).connect(gain).connect(ctx.destination)
  noise.start(now)
}

/** Chunky cartridge snap when switching mini-games */
export function playCartridgeInsert(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime

  // Initial mechanical drop
  const osc1 = ctx.createOscillator()
  const g1 = ctx.createGain()
  osc1.type = 'square'
  osc1.frequency.setValueAtTime(180, now)
  osc1.frequency.exponentialRampToValueAtTime(90, now + 0.045)
  g1.gain.setValueAtTime(0.05, now)
  g1.gain.exponentialRampToValueAtTime(0.001, now + 0.05)
  osc1.connect(g1).connect(ctx.destination)
  osc1.start(now)
  osc1.stop(now + 0.055)

  // Seating confirmation blip
  const osc2 = ctx.createOscillator()
  const g2 = ctx.createGain()
  osc2.type = 'triangle'
  osc2.frequency.setValueAtTime(587.33, now + 0.055)
  osc2.frequency.exponentialRampToValueAtTime(880, now + 0.12)
  g2.gain.setValueAtTime(0.065, now + 0.055)
  g2.gain.exponentialRampToValueAtTime(0.001, now + 0.13)
  osc2.connect(g2).connect(ctx.destination)
  osc2.start(now + 0.055)
  osc2.stop(now + 0.14)
}

/** Bright register ping for copying email / scorecard */
export function playCopyChime(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  ;[783.99, 1174.66].forEach((freq, i) => {
    const start = now + i * 0.048
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, start)
    gain.gain.setValueAtTime(0.06, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2)
    osc.connect(gain).connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.22)
  })
}

/** Tactile shutter sweep for opening modals */
export function playModalOpen(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 0.12)
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(420, now)
  filter.frequency.exponentialRampToValueAtTime(1600, now + 0.1)
  filter.Q.value = 1.2
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(0.05, now + 0.03)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
  noise.connect(filter).connect(gain).connect(ctx.destination)
  noise.start(now)
}

/** Soft downward shutter settle for closing modals */
export function playModalClose(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 0.09)
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(1400, now)
  filter.frequency.exponentialRampToValueAtTime(380, now + 0.08)
  filter.Q.value = 1.1
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.04, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)
  noise.connect(filter).connect(gain).connect(ctx.destination)
  noise.start(now)
}

/** Ultra-subtle brass detent wheel tick while scrolling (throttled) */
export function playScrollTick(intensity = 0.5): void {
  if (muted) return
  const nowMs = performance.now()
  if (nowMs - lastScrollTickMs < 110) return
  lastScrollTickMs = nowMs

  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const clamped = Math.min(Math.max(intensity, 0.2), 1)
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(240 + clamped * 160, now)
  osc.frequency.exponentialRampToValueAtTime(95, now + 0.022)
  gain.gain.setValueAtTime(0.018 + clamped * 0.012, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.026)
  osc.connect(gain).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.03)
}

/** Gentle chapter-entry harmonic ping during scroll */
export function playSectionChime(chapterIndex = 0): void {
  const ctx = getContext()
  if (!ctx) return
  const notes = [329.63, 392.0, 493.88, 523.25, 659.25]
  const freq = notes[Math.abs(chapterIndex) % notes.length] ?? 392
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(0.032, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34)
  osc.connect(gain).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.36)
}

/**
 * Original subtle paper-airplane / gentle turbine takeoff sweep
 * played when sending or drafting mail from the Postcard section.
 */
export function playAirplaneTakeoff(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime

  // Soft rising wind whoosh (Doppler sweep)
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 1.05)
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(280, now)
  bp.frequency.exponentialRampToValueAtTime(1450, now + 0.42)
  bp.frequency.exponentialRampToValueAtTime(460, now + 0.98)
  bp.Q.value = 1.9
  const nGain = ctx.createGain()
  nGain.gain.setValueAtTime(0.001, now)
  nGain.gain.linearRampToValueAtTime(0.068, now + 0.22)
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.02)
  noise.connect(bp).connect(nGain).connect(ctx.destination)
  noise.start(now)

  // Gentle twin harmonic engine hum gliding away
  ;[130, 195].forEach((baseFreq, i) => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(baseFreq, now)
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.4, now + 0.55)
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.95, now + 0.95)
    g.gain.setValueAtTime(0.001, now)
    g.gain.linearRampToValueAtTime(i === 0 ? 0.038 : 0.018, now + 0.16)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.96)
    osc.connect(g).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.98)
  })

  // Crisp wing-tip departure sparkle
  const ping = ctx.createOscillator()
  const pGain = ctx.createGain()
  ping.type = 'triangle'
  ping.frequency.setValueAtTime(784, now + 0.08)
  ping.frequency.exponentialRampToValueAtTime(1046.5, now + 0.24)
  pGain.gain.setValueAtTime(0.028, now + 0.08)
  pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34)
  ping.connect(pGain).connect(ctx.destination)
  ping.start(now + 0.08)
  ping.stop(now + 0.36)
}

/**
 * Paper → Late-Night Cyanotype (light → dark):
 * Lower-register 8-bit accordion minor drop signifying the tone shift into dark mode.
 */
export function playThemeToDark(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime

  // Soft bellows exhale puff
  const air = ctx.createBufferSource()
  air.buffer = createNoiseBuffer(ctx, 0.36)
  const af = ctx.createBiquadFilter()
  af.type = 'bandpass'
  af.frequency.setValueAtTime(640, now)
  af.frequency.exponentialRampToValueAtTime(210, now + 0.34)
  af.Q.value = 1.8
  const ag = ctx.createGain()
  ag.gain.setValueAtTime(0.001, now)
  ag.gain.linearRampToValueAtTime(0.022, now + 0.04)
  ag.gain.exponentialRampToValueAtTime(0.001, now + 0.36)
  air.connect(af).connect(ag).connect(ctx.destination)
  air.start(now)

  // Warm lo-fi 8-bit master filter
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(980, now)
  lp.frequency.exponentialRampToValueAtTime(420, now + 0.42)
  lp.Q.value = 1.4
  lp.connect(ctx.destination)

  // Descending low-register 8-bit accordion notes (A3 -> F3 -> D3 -> A2)
  const notes = [220.0, 174.61, 146.83, 110.0]
  notes.forEach((freq, i) => {
    const start = now + i * 0.072
    const dur = i === notes.length - 1 ? 0.34 : 0.14
    ;[-5, 5].forEach((det) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = i === notes.length - 1 ? 'square' : 'sawtooth'
      osc.frequency.setValueAtTime(freq, start)
      osc.detune.setValueAtTime(det, start)
      g.gain.setValueAtTime(0.001, start)
      g.gain.linearRampToValueAtTime(i === notes.length - 1 ? 0.026 : 0.02, start + 0.012)
      g.gain.exponentialRampToValueAtTime(0.001, start + dur)
      osc.connect(g).connect(lp)
      osc.start(start)
      osc.stop(start + dur + 0.02)
    })
  })
}

/**
 * Late-Night Cyanotype → Cotton Paper (dark → light):
 * Brighter upper-register 8-bit accordion major lift back into daylight.
 */
export function playThemeToLight(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime

  // Crisp bellows inhale puff
  const air = ctx.createBufferSource()
  air.buffer = createNoiseBuffer(ctx, 0.28)
  const af = ctx.createBiquadFilter()
  af.type = 'bandpass'
  af.frequency.setValueAtTime(460, now)
  af.frequency.exponentialRampToValueAtTime(1420, now + 0.24)
  af.Q.value = 1.6
  const ag = ctx.createGain()
  ag.gain.setValueAtTime(0.001, now)
  ag.gain.linearRampToValueAtTime(0.02, now + 0.03)
  ag.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
  air.connect(af).connect(ag).connect(ctx.destination)
  air.start(now)

  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(1350, now)
  lp.frequency.exponentialRampToValueAtTime(2400, now + 0.34)
  lp.Q.value = 1.1
  lp.connect(ctx.destination)

  // Ascending bright 8-bit accordion triad (C4 -> E4 -> G4 -> C5)
  const notes = [261.63, 329.63, 392.0, 523.25]
  notes.forEach((freq, i) => {
    const start = now + i * 0.056
    const dur = i === notes.length - 1 ? 0.3 : 0.12
    ;[-4, 4].forEach((det) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = i % 2 === 0 ? 'square' : 'triangle'
      osc.frequency.setValueAtTime(freq, start)
      osc.detune.setValueAtTime(det, start)
      g.gain.setValueAtTime(0.001, start)
      g.gain.linearRampToValueAtTime(i === notes.length - 1 ? 0.022 : 0.019, start + 0.01)
      g.gain.exponentialRampToValueAtTime(0.001, start + dur)
      osc.connect(g).connect(lp)
      osc.start(start)
      osc.stop(start + dur + 0.02)
    })
  })
}

/** Cozy kulhad-chai pour hiss + ceramic clink for secret Chai Mode */
export function playChaiPour(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime

  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 0.25)
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(1600, now)
  bp.frequency.exponentialRampToValueAtTime(2400, now + 0.22)
  bp.Q.value = 1.4
  const ng = ctx.createGain()
  ng.gain.setValueAtTime(0.032, now)
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.25)
  noise.connect(bp).connect(ng).connect(ctx.destination)
  noise.start(now)

  const clink = ctx.createOscillator()
  const cg = ctx.createGain()
  clink.type = 'sine'
  clink.frequency.setValueAtTime(1480, now + 0.14)
  cg.gain.setValueAtTime(0.045, now + 0.14)
  cg.gain.exponentialRampToValueAtTime(0.001, now + 0.36)
  clink.connect(cg).connect(ctx.destination)
  clink.start(now + 0.14)
  clink.stop(now + 0.38)
}

/** Physical rubber-stamp thunk (bass bump + short paper thud) */
export function playStamp(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(150, now)
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.14)
  gain.gain.setValueAtTime(0.24, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
  osc.connect(gain).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.17)

  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 0.07)
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 680
  const nGain = ctx.createGain()
  nGain.gain.setValueAtTime(0.14, now)
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07)
  noise.connect(filter).connect(nGain).connect(ctx.destination)
  noise.start(now)
}

/** Cheerful two-tone Kolkata tram / destination bell chime */
export function playBell(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  ;[880, 1174.66].forEach((freq, i) => {
    const start = now + i * 0.09
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, start)
    gain.gain.setValueAtTime(0.09, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42)
    osc.connect(gain).connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.44)
  })
}

/** Subtle retro TV remote beep */
export function playBeep(pitch = 640): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'square'
  osc.frequency.setValueAtTime(pitch, now)
  gain.gain.setValueAtTime(0.03, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07)
  osc.connect(gain).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.075)
}

/** Warm cardstock flip / drag pickup */
export function playFlip(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const src = ctx.createBufferSource()
  src.buffer = createNoiseBuffer(ctx, 0.05)
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(1400, now)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.06, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)
  src.connect(filter).connect(gain).connect(ctx.destination)
  src.start(now)
}

/** Warm paper-victory triad */
export function playSuccess(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const t = now + i * 0.065
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, t)
    gain.gain.setValueAtTime(0.09, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.3)
  })
}

/** Retro 5-note celebratory fanfare for hidden Easter eggs */
export function playEasterEggFanfare(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  ;[523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, i) => {
    const start = now + i * 0.06
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = i % 2 === 0 ? 'triangle' : 'square'
    osc.frequency.setValueAtTime(freq, start)
    gain.gain.setValueAtTime(i % 2 === 0 ? 0.08 : 0.032, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28)
    osc.connect(gain).connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.3)
  })
}

/** Gentle wooden knock on wrong pick / overshoot */
export function playKnock(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(195, now)
  osc.frequency.exponentialRampToValueAtTime(92, now + 0.09)
  gain.gain.setValueAtTime(0.14, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
  osc.connect(gain).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.11)
}

/** Distinct kalimba/woodblock pluck per card index (folios, TV tiles, stamp cards) */
export function playCardPluck(index = 0): void {
  const ctx = getContext()
  if (!ctx) return
  const notes = [329.63, 392.0, 493.88, 587.33, 659.25, 783.99]
  const freq = notes[Math.abs(index) % notes.length] ?? 440
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const osc2 = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc2.type = 'sine'
  osc.frequency.setValueAtTime(freq, now)
  osc2.frequency.setValueAtTime(freq * 2, now)
  gain.gain.setValueAtTime(0.085, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19)
  osc.connect(gain)
  osc2.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc2.start(now)
  osc.stop(now + 0.2)
  osc2.stop(now + 0.2)
}

/** Distinct pitched cardstock flick per draggable desk artifact */
export function playDeskPickup(index = 0): void {
  const ctx = getContext()
  if (!ctx) return
  const centerFreqs = [950, 1250, 1550, 1850, 2200]
  const freq = centerFreqs[Math.abs(index) % centerFreqs.length] ?? 1300
  const now = ctx.currentTime
  const src = ctx.createBufferSource()
  src.buffer = createNoiseBuffer(ctx, 0.065)
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(freq, now)
  bp.frequency.exponentialRampToValueAtTime(freq * 1.45, now + 0.055)
  bp.Q.value = 1.8
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.075, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.065)
  src.connect(bp).connect(g).connect(ctx.destination)
  src.start(now)
}

/** Distinct mechanical pop per filter pill (ascending ceramic clicks) */
export function playFilterPop(index = 0): void {
  const ctx = getContext()
  if (!ctx) return
  const pitches = [420, 520, 640, 760]
  const p = pitches[Math.abs(index) % pitches.length] ?? 520
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(p * 0.85, now)
  osc.frequency.exponentialRampToValueAtTime(p * 1.25, now + 0.045)
  g.gain.setValueAtTime(0.07, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.07)
  osc.connect(g).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.075)
}

/** Distinct wooden drawer slide pitched per skill shelf */
export function playDrawerSlide(index = 0): void {
  const ctx = getContext()
  if (!ctx) return
  const freqs = [620, 780, 960, 1180]
  const f = freqs[Math.abs(index) % freqs.length] ?? 800
  const now = ctx.currentTime
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 0.09)
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(f * 0.7, now)
  bp.frequency.exponentialRampToValueAtTime(f * 1.3, now + 0.08)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.06, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.09)
  noise.connect(bp).connect(g).connect(ctx.destination)
  noise.start(now)
}

/** Distinct cartridge sound for each of the 3 mini-games */
export function playGameCartridge(index = 0): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  if (index === 0) {
    // SleepPin Sim: soft tram bell blip
    playBell()
    return
  }
  if (index === 1) {
    // Catch Good: snappy 8-bit coin/start chirp
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(587.33, now)
    osc.frequency.setValueAtTime(880, now + 0.055)
    g.gain.setValueAtTime(0.045, now)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14)
    osc.connect(g).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.15)
    return
  }
  // ADB TV Lab: chunky CRT relay click + low hum
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(160, now)
  osc.frequency.exponentialRampToValueAtTime(280, now + 0.08)
  g.gain.setValueAtTime(0.05, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.14)
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 650
  osc.connect(lp).connect(g).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.15)
}

/** Distinct character sounds for primary CTAs */
export function playCtaSound(kind: 'work' | 'arcade' | 'top' | 'reset'): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  if (kind === 'work') {
    playCardPluck(1)
    window.setTimeout(() => playCardPluck(3), 55)
    return
  }
  if (kind === 'arcade') {
    playGameCartridge(1)
    return
  }
  if (kind === 'top') {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(260, now)
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.18)
    g.gain.setValueAtTime(0.065, now)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
    osc.connect(g).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.21)
    return
  }
  // Tape rewind downward blip for reset
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(620, now)
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.14)
  g.gain.setValueAtTime(0.075, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.15)
  osc.connect(g).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.16)
}

/** Distinct soft chime per social profile link */
export function playSocialChime(index = 0): void {
  const ctx = getContext()
  if (!ctx) return
  const chords = [
    [523.25, 659.25],
    [587.33, 783.99],
    [659.25, 987.77],
  ]
  const pair = chords[Math.abs(index) % chords.length] ?? [523.25, 659.25]
  const now = ctx.currentTime
  pair.forEach((f, i) => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(f, now + i * 0.045)
    g.gain.setValueAtTime(0.055, now + i * 0.045)
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.2)
    osc.connect(g).connect(ctx.destination)
    osc.start(now + i * 0.045)
    osc.stop(now + i * 0.045 + 0.22)
  })
}

/**
 * Retro 8-bit chiptune reed-accordion chord when unfurling any Image Accordion spine.
 * Automatically shifts DOWN into lower minor registers when Dark/Cyanotype mode is active!
 */
export function playAccordionSlide(index = 0, variant: 'desk' | 'folio' | 'toolbox' = 'folio'): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const isDark =
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'desk'

  // Bright major/open voicings in Light mode; deeper lower-octave minor/fifth voicings in Dark mode
  const lightBanks: Record<typeof variant, number[][]> = {
    desk: [
      [261.63, 329.63, 392.0], // C4 maj
      [293.66, 369.99, 440.0], // D4 maj
      [329.63, 392.0, 493.88], // E4 min
      [349.23, 440.0, 523.25], // F4 maj
      [392.0, 493.88, 587.33], // G4 maj
    ],
    folio: [
      [261.63, 329.63, 392.0], // C4
      [293.66, 349.23, 440.0], // D4m
      [329.63, 415.3, 493.88], // E4
      [392.0, 493.88, 587.33], // G4
    ],
    toolbox: [
      [293.66, 369.99, 440.0],
      [329.63, 415.3, 493.88],
      [349.23, 440.0, 523.25],
      [440.0, 523.25, 659.25],
    ],
  }

  const darkBanks: Record<typeof variant, number[][]> = {
    desk: [
      [130.81, 155.56, 196.0], // C3 min
      [146.83, 174.61, 220.0], // D3 min
      [164.81, 196.0, 246.94], // E3 min
      [174.61, 207.65, 261.63], // F3 min
      [110.0, 130.81, 164.81], // A2 min
    ],
    folio: [
      [110.0, 130.81, 164.81], // A2 min
      [123.47, 146.83, 185.0], // B2 min
      [130.81, 155.56, 196.0], // C3 min
      [146.83, 174.61, 220.0], // D3 min
    ],
    toolbox: [
      [110.0, 164.81, 196.0], // A2m7 open fifth
      [123.47, 185.0, 220.0],
      [130.81, 196.0, 233.08],
      [146.83, 220.0, 261.63],
    ],
  }

  const bank = isDark ? darkBanks[variant] : lightBanks[variant]
  const chord = bank[Math.abs(index) % bank.length] ?? (isDark ? [110, 130.81, 164.81] : [261.63, 329.63, 392.0])

  // Compact 8-bit bellows air puff
  const air = ctx.createBufferSource()
  air.buffer = createNoiseBuffer(ctx, 0.16)
  const airFilter = ctx.createBiquadFilter()
  airFilter.type = 'bandpass'
  airFilter.frequency.setValueAtTime(isDark ? 360 : 720, now)
  airFilter.frequency.exponentialRampToValueAtTime(isDark ? 680 : 1480, now + 0.12)
  airFilter.Q.value = 2.4
  const airGain = ctx.createGain()
  airGain.gain.setValueAtTime(0.001, now)
  airGain.gain.linearRampToValueAtTime(0.016, now + 0.028)
  airGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15)
  air.connect(airFilter).connect(airGain).connect(ctx.destination)
  air.start(now)

  // Warm-crisp chiptune lowpass filter (gives square waves that unmistakable 8-bit accordion reed bite)
  const masterFilter = ctx.createBiquadFilter()
  masterFilter.type = 'lowpass'
  masterFilter.frequency.setValueAtTime(isDark ? 880 : 1950, now)
  masterFilter.frequency.exponentialRampToValueAtTime(isDark ? 480 : 1120, now + 0.28)
  masterFilter.Q.value = 1.6
  masterFilter.connect(ctx.destination)

  // Slight staggered 8-bit arpeggio entry with musette detune for classic pocket-accordion flavor
  chord.forEach((freq, i) => {
    const start = now + i * 0.028
    const detunes = [-6, 6]
    detunes.forEach((det, dIdx) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = dIdx === 0 ? 'square' : 'triangle'
      osc.frequency.setValueAtTime(freq, start)
      osc.detune.setValueAtTime(det, start)
      g.gain.setValueAtTime(0.001, start)
      g.gain.linearRampToValueAtTime(isDark ? 0.018 : 0.015, start + 0.012)
      g.gain.setValueAtTime(isDark ? 0.015 : 0.012, start + 0.12)
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.27)
      osc.connect(g).connect(masterFilter)
      osc.start(start)
      osc.stop(start + 0.29)
    })
  })
}
