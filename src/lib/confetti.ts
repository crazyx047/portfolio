import confetti from 'canvas-confetti'

const PAPER_PALETTE = ['#C84B31', '#2B5B4C', '#D99B26', '#F5F1E8', '#1E1D1B']

export function firePaperConfetti(intensity: 'game' | 'passport' = 'game'): void {
  if (typeof window === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

  if (intensity === 'passport') {
    const end = Date.now() + 900
    const burst = () => {
      confetti({
        particleCount: 28,
        angle: 60,
        spread: 60,
        origin: { x: 0.12, y: 0.65 },
        colors: PAPER_PALETTE,
        ticks: 180,
        scalar: 0.95,
      })
      confetti({
        particleCount: 28,
        angle: 120,
        spread: 60,
        origin: { x: 0.88, y: 0.65 },
        colors: PAPER_PALETTE,
        ticks: 180,
        scalar: 0.95,
      })
      if (Date.now() < end) {
        window.setTimeout(burst, 260)
      }
    }
    burst()
    return
  }

  confetti({
    particleCount: 55,
    spread: 68,
    origin: { y: 0.62 },
    colors: PAPER_PALETTE,
    ticks: 150,
    scalar: 0.9,
  })
}
