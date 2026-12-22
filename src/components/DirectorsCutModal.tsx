import * as Dialog from '@radix-ui/react-dialog'
import { motion } from 'motion/react'
import { Coffee, Stamp, X } from 'lucide-react'
import { DIRECTORS_CUT } from '@/data/portfolio'
import { playClick, playModalClose } from '@/lib/sound'

interface DirectorsCutModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  chaiMode: boolean
  onToggleChai: () => void
}

export function DirectorsCutModal({
  open,
  onOpenChange,
  chaiMode,
  onToggleChai,
}: DirectorsCutModalProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) playModalClose()
        onOpenChange(next)
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#1E1D1B]/65 backdrop-blur-[2px]" />
        <Dialog.Content
          data-lenis-prevent
          className="shutter-dialog ink-card-lg fixed left-1/2 top-1/2 z-[60] w-[min(94vw,38rem)] max-h-[88dvh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl focus:outline-none"
        >
          {/* Envelope top airmail trim */}
          <div className="airmail-border h-3 w-full border-b-[1.5px] border-ink" />

          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-ochre px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#1E1D1B]">
                <Stamp className="h-3.5 w-3.5" />
                5/5 Unlocked · Director’s Cut
              </div>

              <Dialog.Close
                aria-label="Close envelope"
                className="ink-btn-sm inline-flex h-10 w-10 items-center justify-center rounded-lg bg-sand text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>

            <Dialog.Title className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight text-ink">
              {DIRECTORS_CUT.title}
            </Dialog.Title>
            <Dialog.Description className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              {DIRECTORS_CUT.note}
            </Dialog.Description>

            <ul className="ruled-paper mt-6 space-y-3 rounded-xl border-[1.5px] border-ink bg-sand/55 p-4 text-sm leading-relaxed text-ink">
              {DIRECTORS_CUT.facts.map((fact) => (
                <li key={fact} className="flex items-start gap-2.5">
                  <span className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-vermilion" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>

            <p className="mt-5 font-serif text-xl italic text-vermilion">
              {DIRECTORS_CUT.signOff}
            </p>

            {/* Secret reward toggle */}
            <motion.div
              whileHover={{ y: -1 }}
              className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border-[1.5px] border-ink bg-stock p-4 shadow-[3px_3px_0_var(--shadow-ink)]"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-ink bg-ochre/35 text-ink">
                  <Coffee className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-ink">
                    Secret Palette: Vintage Chai Stamp
                  </p>
                  <p className="text-xs text-ink-muted">
                    Steeps the whole site in warm kulhad-chai sepia tones.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick()
                  onToggleChai()
                }}
                aria-pressed={chaiMode}
                className={`ink-btn-sm min-h-[44px] rounded-xl px-4 text-xs font-bold cursor-pointer ${
                  chaiMode
                    ? 'bg-tram text-[#FFFCF5]'
                    : 'bg-vermilion text-[#FFFCF5]'
                }`}
              >
                {chaiMode ? 'Chai Mode: ON ✓' : 'Brew Chai Mode'}
              </button>
            </motion.div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
