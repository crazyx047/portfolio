import * as React from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Info, AlertCircle, X } from 'lucide-react'
import { ToastContext, type ToastTone } from '@/components/ui/toast-context'

interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])
  const idCounter = React.useRef(1)

  const dismiss = React.useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showToast = React.useCallback(
    (message: string, tone: ToastTone = 'success') => {
      const id = idCounter.current++
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }])
      window.setTimeout(() => dismiss(id), 3200)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-20 left-1/2 z-[70] flex w-[min(92vw,24rem)] -translate-x-1/2 flex-col gap-2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-line-strong bg-elevated/95 px-4 py-3 text-sm text-ink shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)] backdrop-blur-xl"
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                {toast.tone === 'success' && <Check className="h-3.5 w-3.5" />}
                {toast.tone === 'info' && <Info className="h-3.5 w-3.5" />}
                {toast.tone === 'error' && <AlertCircle className="h-3.5 w-3.5" />}
              </span>
              <span className="flex-1 text-xs font-medium leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
