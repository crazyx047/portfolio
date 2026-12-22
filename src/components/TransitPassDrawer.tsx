import * as Dialog from '@radix-ui/react-dialog'
import { motion } from 'motion/react'
import { MailOpen, RotateCcw, Stamp, X } from 'lucide-react'
import { SITE_CONFIG, STAMPS_META } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { playClick, playModalClose } from '@/lib/sound'

interface TransitPassDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TransitPassDrawer({ open, onOpenChange }: TransitPassDrawerProps) {
  const { stamps, hasStamp, resetStamps, openDirectorsCut, allCollected } = usePassport()

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) playModalClose()
        onOpenChange(next)
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#1E1D1B]/55 backdrop-blur-[2px]" />
        <Dialog.Content
          data-lenis-prevent
          className="shutter-dialog ink-card-lg fixed left-1/2 top-1/2 z-50 w-[min(94vw,36rem)] max-h-[88dvh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl focus:outline-none"
        >
          {/* Perforated Header Strip */}
          <div className="border-b-[1.5px] border-dashed border-ink bg-sand p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-vermilion">
                  Kolkata Sketchbook · Transit Pass
                </p>
                <Dialog.Title className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
                  {stamps.length} / {STAMPS_META.length} Stamps Punched
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Explore the route, play the 3 mini-games, and say hello to unlock the hidden Director’s Cut envelope.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close transit pass"
                className="ink-btn-sm inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stock text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>
          </div>

          {/* 5 Stamp Grid */}
          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
            {STAMPS_META.map((meta, idx) => {
              const earned = hasStamp(meta.id)
              const stampColor =
                meta.color === 'vermilion'
                  ? 'border-vermilion bg-vermilion/12 text-vermilion'
                  : meta.color === 'tram'
                    ? 'border-tram bg-tram/12 text-tram'
                    : 'border-ochre bg-ochre/18 text-ink'

              return (
                <div
                  key={meta.id}
                  className={`relative rounded-xl border-[1.5px] p-3.5 transition-colors ${
                    earned
                      ? 'border-ink bg-stock shadow-[3px_3px_0_var(--shadow-ink)]'
                      : 'border-dashed border-ink/40 bg-sand/40'
                  } ${idx === 4 ? 'sm:col-span-2' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] font-bold tracking-wider text-ink-muted">
                        {meta.code}
                      </span>
                      <p className="mt-0.5 font-display text-base font-bold text-ink">
                        {meta.label}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-ink-muted">
                        {earned ? 'Stamped in ink!' : meta.hint}
                      </p>
                    </div>

                    {earned ? (
                      <motion.span
                        initial={{ scale: 1.7, rotate: -22, opacity: 0 }}
                        animate={{ scale: 1, rotate: idx % 2 === 0 ? -8 : 7, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-dashed ${stampColor}`}
                      >
                        <Stamp className="h-4 w-4" />
                      </motion.span>
                    ) : (
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-ink/25 font-mono text-[10px] text-ink-muted/60">
                        OPEN
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Footer actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-dashed border-ink bg-sand/60 px-5 py-4">
            <span className="font-mono text-[11px] text-ink-muted">
              Holder: {SITE_CONFIG.name} Visitor
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {allCollected && (
                <button
                  type="button"
                  onClick={() => {
                    playClick()
                    onOpenChange(false)
                    openDirectorsCut()
                  }}
                  className="ink-btn-sm inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-ochre px-3.5 text-xs font-bold text-[#1E1D1B] cursor-pointer"
                >
                  <MailOpen className="h-3.5 w-3.5" />
                  Open Director’s Cut
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  playClick()
                  resetStamps()
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 font-mono text-[11px] text-ink-muted underline-offset-4 hover:text-vermilion hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset stamps
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
