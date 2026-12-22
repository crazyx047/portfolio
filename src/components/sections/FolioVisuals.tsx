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
 * Printed-poster & analog blueprint artwork tailored to each portfolio folio.
 * Crisp at every DPR, zero external image 404s, warm paper/vermilion/tram/ochre palette.
 */
export function FolioVisual({ visual, compact = false }: FolioVisualProps) {
  const heightCls = compact ? 'min-h-[205px]' : 'min-h-[210px] sm:min-h-[225px]'

  if (visual === 'sleeppin') {
    return (
      <div
        aria-hidden="true"
        className={`blueprint-grid relative flex w-full items-center justify-center overflow-hidden rounded-xl border-[1.5px] border-ink bg-[#EAE3D2] p-5 text-[#1E1D1B] ${heightCls}`}
      >
        <div className="relative w-full max-w-[260px] rounded-2xl border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] p-4 shadow-[5px_5px_0_#1E1D1B]">
          <div className="flex items-center justify-between border-b border-dashed border-[#1E1D1B]/40 pb-2 font-mono text-[9px] font-bold text-[#C84B31]">
            <span className="inline-flex items-center gap-1">
              <Plane className="h-3 w-3" />
              FLIGHT MODE FALLBACK
            </span>
            <WifiOff className="h-3 w-3 text-[#555047]" />
          </div>

          <div className="mt-3 rounded-xl border-[1.5px] border-[#1E1D1B] bg-[#F5F1E8] p-3">
            <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#2B5B4C]">
              Next Stop Alarm
            </p>
            <p className="mt-0.5 font-display text-xl font-extrabold tracking-tight text-[#1E1D1B]">
              Howrah Jn.
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-medium text-[#555047]">
              <Headphones className="h-3 w-3 text-[#C84B31]" />
              Earbud-only · speaker fallback
            </p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-[9px]">
            {['Bag & charger', 'Wallet & ID'].map((item) => (
              <div
                key={item}
                className="flex items-center gap-1 rounded-md border border-[#1E1D1B] bg-[#D99B26]/25 px-2 py-1 font-bold text-[#1E1D1B]"
              >
                <CheckSquare className="h-2.5 w-2.5 shrink-0" />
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
        className={`relative flex w-full flex-col justify-between overflow-hidden rounded-xl border-[1.5px] border-ink bg-[#1E1D1B] p-5 text-[#F5F1E8] ${heightCls}`}
      >
        <div className="flex items-center justify-between font-mono text-[10px] text-[#E8B44C]">
          <span className="inline-flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5" />
            git-bash · adb-suite.sh
          </span>
          <span className="rounded border border-[#63AA92] px-1.5 py-0.5 text-[9px] text-[#63AA92]">
            CONNECTED
          </span>
        </div>

        <div className="my-4 space-y-1.5 rounded-lg border border-[#F5F1E8]/20 bg-[#12100E] p-3.5 font-mono text-[11px] leading-relaxed">
          <p className="text-[#B8B0A2]">$ adb shell cmd package set-home-activity</p>
          <p className="font-bold text-[#63AA92]">  com.gathin.tvhome/.Home</p>
          <p className="text-[#E06346]">→ remote keys remapped ✓</p>
          <p className="text-[#E8B44C]">→ laggy cache flushed · ready</p>
        </div>

        <div className="flex items-center justify-between border-t border-dashed border-[#F5F1E8]/25 pt-2.5 font-mono text-[10px] text-[#B8B0A2]">
          <span className="inline-flex items-center gap-1.5 text-[#F5F1E8]">
            <Tv className="h-3.5 w-3.5 text-[#E8B44C]" />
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
        className={`relative flex w-full flex-col justify-between overflow-hidden rounded-xl border-[1.5px] border-ink bg-[#D99B26]/22 p-5 text-[#1E1D1B] ${heightCls}`}
      >
        <div className="flex items-center justify-between font-mono text-[10px] font-bold">
          <span>STORYBOARD · 9:16</span>
          <span className="rounded border border-[#1E1D1B] bg-[#FFFCF5] px-2 py-0.5 text-[9px]">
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
              className="flex flex-col justify-between rounded-lg border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] p-2.5 shadow-[3px_3px_0_#1E1D1B]"
            >
              <span className="font-mono text-[9px] font-bold text-[#C84B31]">{panel.num}</span>
              <p className="mt-2 font-display text-sm font-extrabold">{panel.title}</p>
              <p className="font-mono text-[9px] text-[#555047]">{panel.sub}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-lg border-[1.5px] border-[#1E1D1B] bg-[#1E1D1B] px-3 py-2 font-mono text-[10px] text-[#F5F1E8]">
          <span className="inline-flex items-center gap-1.5">
            <Play className="h-3 w-3 text-[#D99B26]" />
            MoneyPrinterTurbo concepts
          </span>
          <span className="text-[#D99B26]">Daily-life AI</span>
        </div>
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`ruled-paper relative flex w-full flex-col justify-between overflow-hidden rounded-xl border-[1.5px] border-ink bg-[#E4EBE5] p-5 text-[#1E1D1B] ${heightCls}`}
    >
      <div className="flex items-center justify-between font-mono text-[10px] font-bold text-[#2B5B4C]">
        <span className="inline-flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5" />
          BCAC501 · LAB FOLIO
        </span>
        <span className="rounded border border-[#1E1D1B] bg-[#FFFCF5] px-2 py-0.5 text-[9px] text-[#1E1D1B]">
          2023–2027
        </span>
      </div>

      <div className="my-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] p-3 shadow-[3px_3px_0_#1E1D1B]">
          <p className="font-mono text-[10px] font-bold text-[#C84B31]">PHP / Laravel</p>
          <p className="mt-1 text-[11px] leading-snug text-[#555047]">
            Validated routes, clean MVC templates &amp; CRUD flows.
          </p>
        </div>
        <div className="rounded-lg border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] p-3 shadow-[3px_3px_0_#1E1D1B]">
          <p className="font-mono text-[10px] font-bold text-[#2B5B4C]">MySQL + Java</p>
          <p className="mt-1 text-[11px] leading-snug text-[#555047]">
            Normalised schemas &amp; encapsulated OOP fundamentals.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-dashed border-[#1E1D1B]/35 pt-2 font-mono text-[10px] font-bold text-[#1E1D1B]">
        <span>SVIMS · MAKAUT</span>
        <span className="text-[#2B5B4C]">BCA · Ongoing</span>
      </div>
    </div>
  )
}
