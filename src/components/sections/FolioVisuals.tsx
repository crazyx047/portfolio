import {
  CheckSquare,
  Database,
  Headphones,
  Plane,
  Play,
  Terminal,
  Tv,
  WifiOff,
} from 'lucide-react'
import type { ProjectFolio } from '@/data/portfolio'

interface FolioVisualProps {
  visual: ProjectFolio['visual']
  compact?: boolean
}

/**
 * Unified Infrared Thermal Editorial Visuals — shared tactile emboss/deboss relief
 * across all four project previews in both Light (pressed bone paper) and Dark (carved obsidian) modes.
 */
export function FolioVisual({ visual, compact = false }: FolioVisualProps) {
  const heightCls = compact ? 'min-h-[205px]' : 'min-h-[215px] sm:min-h-[235px]'

  if (visual === 'sleeppin') {
    return (
      <div
        aria-hidden="true"
        className={`emboss-plate relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-ink/25 p-5 ${heightCls}`}
        style={{
          backgroundColor: 'var(--bg-sand)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="emboss-plate relative w-full max-w-[272px] rounded-2xl border border-ink/20 bg-stock p-4">
          <div className="flex items-center justify-between border-b border-dashed border-ink/25 pb-2 font-mono text-[9px] font-black text-vermilion">
            <span className="inline-flex items-center gap-1">
              <Plane className="h-3 w-3" />
              FLIGHT MODE FALLBACK
            </span>
            <WifiOff className="h-3 w-3 text-ink-muted" />
          </div>

          <div className="accordion-recessed emboss-all-text mt-3 rounded-xl p-3">
            <p className="font-mono text-[9px] font-black uppercase tracking-wider text-tram">
              Next Stop Alarm
            </p>
            <p className="mt-0.5 font-display text-2xl font-black tracking-tight text-ink">
              Howrah Jn.
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-bold text-ink-muted">
              <Headphones className="h-3 w-3 text-ochre" />
              Earbud-only · speaker fallback
            </p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-[9px]">
            {['Bag & charger', 'Wallet & ID'].map((item) => (
              <div
                key={item}
                className="deboss-chip flex items-center gap-1 rounded-md bg-stock px-2 py-1 font-black text-ink"
              >
                <CheckSquare className="h-2.5 w-2.5 shrink-0 text-tram" />
                <span className="truncate">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (visual === 'tv-suite') {
    return (
      <div
        aria-hidden="true"
        className={`emboss-plate relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-ink/25 p-5 ${heightCls}`}
        style={{
          backgroundColor: 'var(--bg-sand)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] font-black text-vermilion">
          <span className="inline-flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5" />
            git-bash · adb-suite.sh
          </span>
        </div>

        <div className="accordion-recessed emboss-all-text relative z-10 my-4 space-y-1.5 rounded-xl p-3.5 font-mono text-[11px] leading-relaxed">
          <p className="text-ink-muted">$ adb shell cmd package set-home-activity</p>
          <p className="font-black text-vermilion">  com.gathin.tvhome/.Home</p>
          <p className="text-tram">→ remote keys remapped ✓</p>
          <p className="text-ochre">→ laggy cache flushed · ready</p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-dashed border-ink/25 pt-2.5 font-mono text-[10px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5 font-black text-ink">
            <Tv className="h-3.5 w-3.5 text-vermilion" />
            Clean Custom Home
          </span>
          <span>Zero Bloatware</span>
        </div>
      </div>
    )
  }

  if (visual === 'ai-video') {
    return (
      <div
        aria-hidden="true"
        className={`emboss-plate relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-ink/25 p-5 ${heightCls}`}
        style={{
          backgroundColor: 'var(--bg-sand)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex items-center justify-between font-mono text-[10px] font-black">
          <span className="text-ochre">STORYBOARD · 9:16</span>
          <span className="deboss-chip rounded-md bg-stock px-2 py-0.5 text-[9px] font-black text-ink">
            PROTOTYPE
          </span>
        </div>

        <div className="my-4 grid grid-cols-3 gap-2.5">
          {[
            { num: '01', title: 'Hook', sub: 'Script beat' },
            { num: '02', title: 'Cuts', sub: 'Visual pace' },
            { num: '03', title: 'Sync', sub: 'Captions' },
          ].map((panel) => (
            <div
              key={panel.num}
              className="accordion-recessed emboss-all-text flex flex-col justify-between rounded-xl p-2.5"
            >
              <span className="font-mono text-[9px] font-black text-vermilion">{panel.num}</span>
              <p className="mt-2 font-display text-sm font-black text-ink">{panel.title}</p>
              <p className="font-mono text-[9px] font-bold text-ink-muted">{panel.sub}</p>
            </div>
          ))}
        </div>

        <div className="deboss-chip flex items-center justify-between rounded-lg bg-stock px-3 py-2 font-mono text-[10px] font-black text-ink">
          <span className="inline-flex items-center gap-1.5">
            <Play className="h-3 w-3 text-ochre" />
            MoneyPrinterTurbo concepts
          </span>
          <span className="text-vermilion">Daily-life AI</span>
        </div>
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`emboss-plate relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-ink/25 p-5 ${heightCls}`}
      style={{
        backgroundColor: 'var(--bg-sand)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="flex items-center justify-between font-mono text-[10px] font-black text-tram">
        <span className="inline-flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5" />
          MYSQL · LAB ARCHIVE
        </span>
        <span className="deboss-chip rounded-md bg-stock px-2 py-0.5 text-[9px] font-black text-ink">
          2023–2027
        </span>
      </div>

      <div className="my-4 grid grid-cols-2 gap-3">
        <div className="accordion-recessed emboss-all-text rounded-xl p-3">
          <p className="font-mono text-[10px] font-black text-vermilion">PHP / Laravel</p>
          <p className="mt-1 text-[11px] font-medium leading-snug text-ink-muted">
            Validated routes, clean MVC templates &amp; CRUD flows.
          </p>
        </div>
        <div className="accordion-recessed emboss-all-text rounded-xl p-3">
          <p className="font-mono text-[10px] font-black text-tram">MySQL + Java</p>
          <p className="mt-1 text-[11px] font-medium leading-snug text-ink-muted">
            Normalised schemas &amp; encapsulated OOP fundamentals.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-dashed border-ink/25 pt-2 font-mono text-[10px] font-black text-ink">
        <span>SVIMS · MAKAUT</span>
        <span className="text-vermilion">BCA · Ongoing</span>
      </div>
    </div>
  )
}
