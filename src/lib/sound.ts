/**
 * Zero-dependency Web Audio API foley synth.
 * STRICTLY muted by default so the site never auto-blasts audio.
 */

let audioCtx: AudioContext | null = null
let muted = true

function getContext(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!audioCtx) {
    audioCtx = new Ctor()
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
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

/** Crisp tactile micro-switch click */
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

/** Physical rubber-stamp thunk (bass bump + short paper thud) */
export function playStamp(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime

  // Bass thud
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

  // Filtered ink-pad burst
  const bufferSize = Math.floor(ctx.sampleRate * 0.07)
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3))
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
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
  const bufferSize = Math.floor(ctx.sampleRate * 0.05)
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
  }
  const src = ctx.createBufferSource()
  src.buffer = buffer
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
