import {
  CheckSquare,
  Database,
  Headphones,
  Plane,
  Play,
  Sparkles,
  Terminal,
  Tv,
  WifiOff,
} from 'lucide-react'
import type { ProjectItem } from '@/data/portfolio'

interface ProjectVisualProps {
  type: ProjectItem['visualType']
  featured?: boolean
}

/**
 * Crisp vector miniature UI previews for each project — zero stock photography,
 * zero external image failures on GitHub Pages subpaths, instant LCP.
 */
export function ProjectVisual({ type, featured = false }: ProjectVisualProps) {
  if (type === 'sleeppin') {
    return (
      <div
        aria-hidden="true"
        className={`relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-accent/20 bg-gradient-to-br from-[#0b1719] via-[#0c1118] to-[#111524] p-5 sm:p-6 ${
          featured ? 'min-h-[260px] md:min-h-[300px]' : 'min-h-[248px]'
        }`}
      >
        {/* Ambient glow ring */}
        <div className="absolute h-44 w-44 rounded-full bg-teal-400/15 blur-2xl" />

        {/* Miniature Material You Android card */}
        <div className="relative w-full max-w-[260px] rounded-[26px] border border-white/15 bg-[#121922]/95 p-4 text-left text-slate-100 shadow-[0_20px_48px_-20px_rgba(0,0,0,0.85)]">
          <div className="flex items-center justify-between text-[10px] font-mono text-teal-300">
            <span className="inline-flex items-center gap-1">
              <Plane className="h-3 w-3" />
              FLIGHT MODE READY
            </span>
            <WifiOff className="h-3 w-3 text-slate-400" />
          </div>

          <div className="mt-3 rounded-2xl bg-teal-400/12 p-3 border border-teal-300/20">
            <p className="text-[10px] font-mono uppercase tracking-wider text-teal-200/80">
              Destination Alarm
            </p>
            <p className="mt-0.5 text-lg font-semibold tracking-tight text-white">
              Howrah Junction
            </p>
            <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-300">
              <Headphones className="h-3 w-3 text-teal-300" />
              <span>Earbud-only · Speaker fallback</span>
            </div>
          </div>

          <div className="mt-3 space-y-1.5">
            {['Overhead bag & jacket', 'Power bank + earbuds'].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 rounded-xl bg-white/[0.04] px-2.5 py-1.5 text-[10px] text-slate-300"
              >
                <CheckSquare className="h-3 w-3 text-teal-300" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (type === 'android-tv') {
    return (
      <div
        aria-hidden="true"
        className="relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#0d1117] via-[#0e1520] to-[#0b0e14] p-4"
      >
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-teal-300">
            <Terminal className="h-3.5 w-3.5" />
            adb-launcher.sh
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] text-slate-300">
            Git Bash
          </span>
        </div>

        <div className="my-2 rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-[10px] leading-relaxed text-slate-300">
          <p className="text-slate-500">$ adb shell cmd package set-home-activity</p>
          <p className="text-teal-300">  com.gathin.tvhome/.MainActivity</p>
          <p className="mt-1 text-slate-400">→ hardware keymap synced · boot ready</p>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Tv className="h-3.5 w-3.5 text-sky-400" />
            Custom Home Grid
          </span>
          <span className="font-mono text-emerald-400">Freeze delays trimmed</span>
        </div>
      </div>
    )
  }

  if (type === 'ai-video') {
    return (
      <div
        aria-hidden="true"
        className="relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#12101c] via-[#0f131f] to-[#0b1218] p-4"
      >
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-300">
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            Story Pipeline
          </span>
          <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-2 py-0.5 text-[9px] text-amber-200">
            Prototype
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: '01 Script', sub: 'AI Hook' },
            { label: '02 Scenes', sub: 'Visual Cut' },
            { label: '03 Render', sub: 'Captions' },
          ].map((node, i) => (
            <div
              key={node.label}
              className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-left"
            >
              <p className="font-mono text-[9px] text-teal-300">{node.label}</p>
              <p className="mt-1 text-[11px] font-medium text-slate-100">{node.sub}</p>
              <div className="mt-2 h-1 w-full rounded-full bg-white/10">
                <div
                  className="h-1 rounded-full bg-gradient-to-r from-teal-400 to-sky-400"
                  style={{ width: `${(i + 1) * 32}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Play className="h-3 w-3 text-teal-300" />
            MoneyPrinterTurbo pattern
          </span>
          <span className="font-mono text-slate-500">9:16 draft</span>
        </div>
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className="relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#0e131b] via-[#0c1418] to-[#11151d] p-4"
    >
      <div className="flex items-center justify-between text-[10px] font-mono text-slate-300">
        <span className="inline-flex items-center gap-1.5 text-sky-300">
          <Database className="h-3.5 w-3.5" />
          BCAC501 · Relational Web
        </span>
        <span className="text-slate-500">MVC + OOP</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 font-mono text-[10px]">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-slate-300">
          <p className="text-teal-300">PHP / Laravel</p>
          <p className="mt-1 text-[9px] text-slate-400">routes → controller</p>
          <p className="text-[9px] text-slate-400">validated CRUD</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-slate-300">
          <p className="text-sky-300">MySQL + Java</p>
          <p className="mt-1 text-[9px] text-slate-400">normalised schema</p>
          <p className="text-[9px] text-slate-400">encapsulated OOP</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span>SVIMS · MAKAUT BCA</span>
        <span className="text-teal-300">2023–2026</span>
      </div>
    </div>
  )
}
