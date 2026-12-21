import { motion } from 'motion/react'
import { ArrowUp, Code2 } from 'lucide-react'
import { SITE_CONFIG } from '@/data/portfolio'
import { Badge } from '@/components/ui/Badge'

interface FooterProps {
  onBackToTop: () => void
}

export function Footer({ onBackToTop }: FooterProps) {
  return (
    <footer className="border-t border-line px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-sm font-medium text-ink">
            © {SITE_CONFIG.copyrightYear} {SITE_CONFIG.name}
          </p>
          <p className="font-mono text-[11px] text-ink-faint">
            {SITE_CONFIG.location} · {SITE_CONFIG.coordinates}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge className="gap-1.5 py-1.5 font-mono text-[10px]">
            <Code2 className="h-3 w-3 text-accent" />
            React · TypeScript · Tailwind v4 · Motion
          </Badge>

          <motion.button
            type="button"
            onClick={onBackToTop}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            aria-label="Scroll back to top"
            className="inline-flex h-11 min-h-[44px] items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-xs font-medium text-ink transition-colors hover:border-accent/50 hover:text-accent cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Top
          </motion.button>
        </div>
      </div>
    </footer>
  )
}
