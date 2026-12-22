import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Stamp } from 'lucide-react'
import { STAMPS_META, type StampId } from '@/data/portfolio'
import { firePaperConfetti } from '@/lib/confetti'
import { playStamp, playSuccess } from '@/lib/sound'
import { PassportContext } from '@/context/contexts'

const LEGACY_STORAGE_KEY = 'tk-transit-pass-v2'
const LEGACY_CHAI_KEY = 'tk-chai-stamp'

interface ToastBanner {
  id: number
  title: string
  subtitle: string
}

interface PassportProviderProps {
  children: ReactNode
  onOpenPass: () => void
  onOpenDirectorsCut: () => void
  onResetChai: () => void
}

/**
 * Transit Pass intentionally resets to 0 / 5 on every page reload
 * so each visitor gets a fresh run from scratch.
 */
export function PassportProvider({
  children,
  onOpenPass,
  onOpenDirectorsCut,
  onResetChai,
}: PassportProviderProps) {
  const [stamps, setStamps] = useState<StampId[]>([])
  const [toast, setToast] = useState<ToastBanner | null>(null)

  // Clear any legacy saved stamps from earlier versions on load
  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY)
      window.localStorage.removeItem(LEGACY_CHAI_KEY)
    } catch {
      // Ignore storage errors
    }
  }, [])

  const showToastNote = useCallback((title: string, subtitle: string) => {
    const toastId = Date.now() + Math.floor(Math.random() * 1000)
    setToast({ id: toastId, title, subtitle })
    window.setTimeout(() => {
      setToast((current) => (current?.id === toastId ? null : current))
    }, 3400)
  }, [])

  const collectStamp = useCallback(
    (id: StampId) => {
      setStamps((prev) => {
        if (prev.includes(id)) return prev
        const next = [...prev, id]
        const meta = STAMPS_META.find((m) => m.id === id)
        playStamp()

        const toastId = Date.now()
        if (next.length === STAMPS_META.length) {
          setToast({
            id: toastId,
            title: '5/5 PASS COMPLETE!',
            subtitle: 'Opening the Director’s Cut envelope…',
          })
          window.setTimeout(() => {
            playSuccess()
            firePaperConfetti('passport')
            onOpenDirectorsCut()
          }, 420)
        } else {
          setToast({
            id: toastId,
            title: `STAMPED: ${meta?.label ?? id}`,
            subtitle: `${next.length} / ${STAMPS_META.length} on your Transit Pass`,
          })
        }

        window.setTimeout(() => {
          setToast((current) => (current?.id === toastId ? null : current))
        }, 3200)

        return next
      })
    },
    [onOpenDirectorsCut],
  )

  const hasStamp = useCallback((id: StampId) => stamps.includes(id), [stamps])

  const resetStamps = useCallback(() => {
    setStamps([])
    onResetChai()
  }, [onResetChai])

  return (
    <PassportContext.Provider
      value={{
        stamps,
        hasStamp,
        collectStamp,
        resetStamps,
        showToastNote,
        openPass: onOpenPass,
        openDirectorsCut: onOpenDirectorsCut,
        allCollected: stamps.length === STAMPS_META.length,
      }}
    >
      {children}

      {/* Tactile rubber-stamp toast */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 left-1/2 z-[75] -translate-x-1/2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
      >
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 24, rotate: -6, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, rotate: -1.5, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="ink-card flex items-center gap-3 rounded-xl px-4 py-3 text-ink"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-vermilion bg-vermilion/15 text-vermilion">
                <Stamp className="h-4 w-4" />
              </span>
              <div className="min-w-[180px] max-w-[280px]">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-vermilion">
                  {toast.title}
                </p>
                <p className="text-xs leading-snug text-ink-muted">{toast.subtitle}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PassportContext.Provider>
  )
}
