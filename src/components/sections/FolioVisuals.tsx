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
 * Unified Infrared Thermal Editorial Visuals — matches Tuhin's IR portrait
 * palette (Film Bone, Crimson #E11D64, Ultraviolet #6B21D9, Ember #FF5E1A, Obsidian #140918).
 */
export function FolioVisual({ visual, compact = false }: FolioVisualProps) {
  const heightCls = compact ? 'min-h-[205px]' : 'min-h-[215px] sm:min-h-[235px]'

  if (visual === 'sleeppin') {
    return (
      <div
        aria-hidden="true"
        className={`riso-dots relative flex w-full items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-[#F7E8F0] p-5 text-[#140918] ${heightCls}`}
      >
        <div className="relative w-full max-w-[264px] rounded-2xl border-2 border-[#140918] bg-white p-4 shadow-[6px_6px_0_#E11D64]">
          <div className="flex items-center justify-between border-b border-dashed border-[#140918]/30 pb-2 font-mono text-[9px] font-black text-[#E11D64]">
            <span className="inline-flex items-center gap-1">
              <Plane className="h-3 w-3" />
              FLIGHT MODE FALLBACK
            </span>
            <WifiOff className="h-3 w-3 text-[#523B59]" />
          </div>

          <div className="mt-3 rounded-xl border-2 border-[#140918] bg-[#F7F3F6] p-3">
            <p className="font-mono text-[9px] font-black uppercase tracking-wider text-[#6B21D9]">
              Next Stop Alarm
            </p>
            <p className="mt-0.5 font-display text-2xl font-black tracking-tight text-[#140918]">
              Howrah Jn.
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-bold text-[#523B59]">
              <Headphones className="h-3 w-3 text-[#FF5E1A]" />
              Earbud-only · speaker fallback
            </p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-[9px]">
            {['Bag & charger', 'Wallet & ID'].map((item) => (
              <div
                key={item}
                className="flex items-center gap-1 rounded-md border border-[#140918] bg-[#6B21D9]/12 px-2 py-1 font-black text-[#140918]"
              >
                <CheckSquare className="h-2.5 w-2.5 shrink-0 text-[#6B21D9]" />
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
        className={`emboss-plate relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-ink/25 bg-[#F2E9F0] p-5 text-[#120716] dark:bg-[#190C22] dark:text-[#FCF7FA] ${heightCls}`}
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
          <span className="deboss-chip rounded-md bg-stock px-2 py-0.5 text-[9px] font-black text-tram">
            EMBOSS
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
        className={`riso-dots relative flex w-full flex-col justify-between overflow-hidden rounded-xl border-2 border-ink bg-[#FFF0E8] p-5 text-[#140918] ${heightCls}`}
      >
        <div className="flex items-center justify-between font-mono text-[10px] font-black">
          <span className="text-[#FF5E1A]">STORYBOARD · 9:16</span>
          <span className="rounded border border-[#140918] bg-white px-2 py-0.5 text-[9px]">
            PROTOTYPE
          </span>
        </div>

        <div className="my-4 grid grid-cols-3 gap-2">
          {[
            { num: '01', title: 'Hook', sub: 'Script beat' },
            { num: '02', title: 'Cuts', sub: 'Visual pace' },
            { num: '03', title: 'Sync', sub: 'Captions' },
          ].map((panel) => (
            <div
              key={panel.num}
              className="flex flex-col justify-between rounded-lg border-2 border-[#140918] bg-white p-2.5 shadow-[4px_4px_0_#FF5E1A]"
            >
              <span className="font-mono text-[9px] font-black text-[#E11D64]">{panel.num}</span>
              <p className="mt-2 font-display text-sm font-black">{panel.title}</p>
              <p className="font-mono text-[9px] font-bold text-[#523B59]">{panel.sub}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-lg border-2 border-[#140918] bg-[#140918] px-3 py-2 font-mono text-[10px] font-bold text-white">
          <span className="inline-flex items-center gap-1.5">
            <Play className="h-3 w-3 text-[#FF7A33]" />
            MoneyPrinterTurbo concepts
          </span>
          <span className="text-[#FF7A33]">Daily-life AI</span>
        </div>
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`riso-dots relative flex w-full flex-col justify-between overflow-hidden rounded-xl border-2 border-ink bg-[#F1E8FA] p-5 text-[#140918] ${heightCls}`}
    >
      <div className="flex items-center justify-between font-mono text-[10px] font-black text-[#6B21D9]">
        <span className="inline-flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5" />
          MYSQL · LAB ARCHIVE
        </span>
        <span className="rounded border border-[#140918] bg-white px-2 py-0.5 text-[9px] text-[#140918]">
          2023–2027
        </span>
      </div>

      <div className="my-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg border-2 border-[#140918] bg-white p-3 shadow-[4px_4px_0_#6B21D9]">
          <p className="font-mono text-[10px] font-black text-[#E11D64]">PHP / Laravel</p>
          <p className="mt-1 text-[11px] font-medium leading-snug text-[#523B59]">
            Validated routes, clean MVC templates &amp; CRUD flows.
          </p>
        </div>
        <div className="rounded-lg border-2 border-[#140918] bg-white p-3 shadow-[4px_4px_0_#9D174D]">
          <p className="font-mono text-[10px] font-black text-[#6B21D9]">MySQL + Java</p>
          <p className="mt-1 text-[11px] font-medium leading-snug text-[#523B59]">
            Normalised schemas &amp; encapsulated OOP fundamentals.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-dashed border-[#140918]/30 pt-2 font-mono text-[10px] font-black text-[#140918]">
        <span>SVIMS · MAKAUT</span>
        <span className="text-[#9D174D]">BCA · Ongoing</span>
      </div>
    </div>
  )
}
