import { useState } from 'react'
import { ArrowUp, Stamp, Terminal } from 'lucide-react'
import { SITE_CONFIG, STAMPS_META } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { playCardPluck, playClick, playCtaSound, playEasterEggFanfare } from '@/lib/sound'
import { VenomButton, type AsciiIntensity } from '@/components/InteractiveUxEffects'

interface WalnutFooterProps {
  onBackToTop: () => void
  asciiIntensity: AsciiIntensity
  onCycleAscii: () => void
}

const SECRET_QUIPS = [
  { title: 'GRAND LINE LOG', body: '"I am going to be King of the Clean Builds."' },
  { title: 'TRANSMISSION RECEIVED', body: '"Hello there. — General Debugobi."' },
  { title: 'MANDATE', body: '"This is the way… to write parameterised SQL."' },
  { title: 'FIELD REPORT', body: 'No bugs were harmed. Several were politely relocated.' },
]

export function WalnutFooter({
  onBackToTop,
  asciiIntensity,
  onCycleAscii,
}: WalnutFooterProps) {
  const { stamps, openPass, showToastNote } = usePassport()
  const [tapCount, setTapCount] = useState(0)
  const [quipIdx, setQuipIdx] = useState(0)

  const handleCopyrightTap = () => {
    const next = tapCount + 1
    if (next >= 3) {
      setTapCount(0)
      const quip = SECRET_QUIPS[quipIdx % SECRET_QUIPS.length]!
      setQuipIdx((i) => i + 1)
      playEasterEggFanfare()
      showToastNote(quip.title, quip.body)
    } else {
      setTapCount(next)
    }
  }

  return (
    <footer
      className="relative z-10 border-t border-white/15 px-4 pb-24 pt-10 text-white sm:px-6 md:pb-10 lg:px-8"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-footer) 88%, transparent)' }}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={handleCopyrightTap}
            title="© Tuhin Karmakar"
            className="font-display text-lg font-black text-white text-left cursor-pointer"
          >
            © {SITE_CONFIG.copyrightYear} {SITE_CONFIG.name}
          </button>
          <button
            type="button"
            onClick={() => {
              playCardPluck(3)
              showToastNote(
                'HIDDEN NOTE',
                'Pssst — try double-clicking the TK logo or searching "order 66" in Ctrl+K.',
              )
            }}
            className="block font-mono text-[11px] text-[#C2A9CC] transition-colors hover:text-[#FF7A33] cursor-pointer text-left"
          >
            Crafted in Kolkata · Infrared Edition · Vite + Motion.
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-9 gap-y-5">
          <VenomButton
            type="button"
            size="sm"
            tone="tram"
            blobColor="#9B5CFF"
            cursorLogo="ascii"
            onClick={() => {
              playClick()
              onCycleAscii()
            }}
            title="Cycle site-wide ASCII background animation"
            className="border-white/60 bg-[#1B0B2E] font-mono text-[11px] uppercase tracking-wider text-white"
          >
            <Terminal className="h-3.5 w-3.5" />
            ASCII: {asciiIntensity}
          </VenomButton>

          <VenomButton
            type="button"
            size="sm"
            tone="ochre"
            blobColor="#FF5E1A"
            cursorLogo="pass"
            onClick={() => {
              playClick()
              openPass()
            }}
            className="border-white bg-[#FF5E1A] font-mono text-white"
          >
            <Stamp className="h-3.5 w-3.5" />
            Badges ({stamps.length}/{STAMPS_META.length})
          </VenomButton>

          <VenomButton
            type="button"
            size="sm"
            tone="stock"
            blobColor="#FF2E7E"
            cursorLogo="top"
            onClick={() => {
              playCtaSound('top')
              onBackToTop()
            }}
            aria-label="Scroll back to top"
            className="border-white bg-white text-[#140918] shadow-[3px_3px_0_#E11D64]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Top
          </VenomButton>
        </div>
      </div>
    </footer>
  )
}
