import { motion } from 'motion/react'
import { ArrowUp, Stamp } from 'lucide-react'
import { SITE_CONFIG, STAMPS_META } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { playClick } from '@/lib/sound'

interface WalnutFooterProps {
  onBackToTop: () => void
}

export function WalnutFooter({ onBackToTop }: WalnutFooterProps) {
  const { stamps, openPass } = usePassport()

  return (
    <footer
      className="border-t border-[#F2ECE1]/15 px-4 pb-24 pt-10 text-[#F2ECE1] sm:px-6 md:pb-10 lg:px-8"
      style={{ backgroundColor: 'var(--bg-footer)' }}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-base font-bold text-[#F2ECE1]">
            © {SITE_CONFIG.copyrightYear} {SITE_CONFIG.name}
          </p>
          <p className="font-mono text-[11px] text-[#B8B0A2]">
            Printed digitally in Kolkata · Paper, ink &amp; Vite + Motion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              playClick()
              openPass()
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-[1.5px] border-[#F2ECE1]/60 bg-[#2D2823] px-4 font-mono text-xs font-bold text-[#E8B44C] transition-colors hover:border-[#E8B44C] cursor-pointer"
          >
            <Stamp className="h-3.5 w-3.5" />
            Transit Pass ({stamps.length}/{STAMPS_META.length})
          </button>

          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            onClick={() => {
              playClick()
              onBackToTop()
            }}
            aria-label="Scroll back to top"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-[1.5px] border-[#F2ECE1] bg-[#F5F1E8] px-4 text-xs font-bold text-[#1E1D1B] shadow-[3px_3px_0_#C84B31] cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Top
          </motion.button>
        </div>
      </div>
    </footer>
  )
}
