import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  CheckCircle2,
  Power,
  RotateCcw,
  Stamp,
  Terminal,
  Trash2,
  Tv,
  Wifi,
} from 'lucide-react'
import { PROJECTS } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { firePaperConfetti } from '@/lib/confetti'
import { playBeep, playClick, playSuccess } from '@/lib/sound'

interface TvRemoteLabGameProps {
  onOpenCaseStudy: () => void
}

const TILE_SHORT_LABELS: Record<string, string> = {
  sleeppin: 'SleepPin',
  'android-tv-suite': 'TV Suite',
  'ai-video-pipeline': 'AI Video',
  'bca-web-builds': 'BCA Web',
}

export function TvRemoteLabGame({ onOpenCaseStudy }: TvRemoteLabGameProps) {
  const { collectStamp, hasStamp } = usePassport()
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0)
  const [logs, setLogs] = useState<string[]>([
    '# Living room TV stuck on sluggish vendor home screen…',
    '# Use the remote to run the ADB rescue sequence.',
  ])

  const pressAdb = () => {
    if (step !== 0) return
    playBeep(660)
    setLogs((prev) => [
      ...prev,
      '$ adb connect 192.168.1.42:5555',
      'connected to 192.168.1.42:5555 ✓',
    ])
    setStep(1)
  }

  const pressRemap = () => {
    if (step !== 1) return
    playBeep(780)
    setLogs((prev) => [
      ...prev,
      '$ adb shell cmd package set-home-activity com.gathin.tvhome/.Home',
      'home button remapped away from bloatware ✓',
    ])
    setStep(2)
  }

  const pressBoot = () => {
    if (step !== 2) return
    playBeep(940)
    playSuccess()
    setLogs((prev) => [
      ...prev,
      '$ adb shell pm trim-caches 512M && reboot-home',
      'BOOT COMPLETE → com.gathin.tvhome running smooth!',
    ])
    setStep(3)
    firePaperConfetti('game')
    collectStamp('root')
  }

  const reset = () => {
    playClick()
    setStep(0)
    setLogs([
      '# Living room TV stuck on sluggish vendor home screen…',
      '# Use the remote to run the ADB rescue sequence.',
    ])
  }

  const remoteButtons = [
    {
      num: '1',
      label: 'ADB Connect',
      shortLabel: '1. ADB',
      active: step === 0,
      done: step > 0,
      activeBg: 'bg-[#E06346] text-[#191714]',
      icon: Wifi,
      onClick: pressAdb,
    },
    {
      num: '2',
      label: 'Remap Home Key',
      shortLabel: '2. Remap',
      active: step === 1,
      done: step > 1,
      activeBg: 'bg-[#E8B44C] text-[#191714]',
      icon: Tv,
      onClick: pressRemap,
    },
    {
      num: '3',
      label: 'Flush & Boot',
      shortLabel: '3. Boot',
      active: step === 2,
      done: step > 2,
      activeBg: 'bg-[#63AA92] text-[#191714]',
      icon: step === 3 ? Power : Trash2,
      onClick: pressBoot,
    },
  ]

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-4 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-[1.5px] border-dashed border-ink/35 pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-ink bg-tram px-2 py-0.5 font-mono text-[10px] font-bold text-[#FFFCF5]">
              GAME 02
            </span>
            <span className="font-mono text-[11px] font-bold text-ink-muted">
              ADB + Git Bash · 3 Steps
            </span>
            {hasStamp('root') && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tram bg-tram/12 px-2 py-0.5 font-mono text-[10px] font-bold text-tram">
                <Stamp className="h-3 w-3" />
                ST-03 EARNED
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">
            Unfreeze the Living Room
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            Evict the laggy smart TV launcher and boot straight into{' '}
            <code className="whitespace-nowrap rounded bg-sand px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink">
              com.gathin.tvhome
            </code>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={reset}
          className="ink-btn-sm inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-sand px-3 font-mono text-[11px] font-bold text-ink cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Responsive Layout: TV + compact dock below on mobile, TV + upright remote on desktop */}
      <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:mt-6 lg:grid-cols-12 lg:gap-6">
        {/* TV Screen + Mobile Remote Dock + Terminal */}
        <div className="min-w-0 space-y-4 lg:col-span-8">
          <div className="ink-card overflow-hidden rounded-2xl bg-[#1E1D1B] p-3 sm:p-4">
            {/* Screen Bezel */}
            <div className="flex items-center justify-between gap-2 pb-2 font-mono text-[10px] text-[#B8B0A2]">
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <Tv className="h-3.5 w-3.5 shrink-0 text-[#E8B44C]" />
                <span className="truncate">
                  {step === 3 ? 'com.gathin.tvhome · 60fps' : 'Stock Launcher · Lagging…'}
                </span>
              </span>
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  step === 3 ? 'bg-[#63AA92]' : 'bg-[#E06346]'
                }`}
              />
            </div>

            {step < 3 ? (
              <div className="rounded-xl border border-[#F5F1E8]/20 bg-[#2A2420] p-3.5 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] font-bold text-[#E06346] sm:text-xs">
                    {step === 0
                      ? '⚠ PROMO ROW FREEZE'
                      : step === 1
                        ? 'ADB LINKED · REMAP HOME'
                        : 'REMAPPED · FLUSH CACHE'}
                  </p>
                  <span className="font-mono text-[10px] font-bold text-[#E8B44C]">
                    STEP {step + 1}/3
                  </span>
                </div>

                {/* Bloated promo tiles sized cleanly for 360px phones */}
                <div className="mt-3.5 grid grid-cols-3 gap-1.5 sm:gap-2.5">
                  {['AUTO-PLAY AD', 'PROMO ROW', 'STUTTER TILE'].map((tile, i) => (
                    <motion.div
                      key={tile}
                      animate={{ opacity: step > i ? 0.25 : 0.95 }}
                      className="flex min-h-[62px] items-center justify-center rounded-lg border border-dashed border-[#F5F1E8]/25 bg-[#191714] px-1.5 py-2 text-center font-mono text-[8.5px] leading-tight text-[#B8B0A2] sm:h-20 sm:text-[10px]"
                    >
                      {step > i ? 'OFF' : tile}
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              /* Booted Custom Launcher */
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="rounded-xl border border-[#63AA92] bg-[#16201C] p-3.5 text-[#F5F1E8] sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-base font-bold text-[#F5F1E8] sm:text-lg">
                    Clean Home · Tuhin’s Projects
                  </p>
                  <span className="shrink-0 rounded bg-[#63AA92] px-2 py-0.5 font-mono text-[9px] font-bold text-[#141A17]">
                    NO ADS
                  </span>
                </div>
                <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
                  {PROJECTS.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        playClick()
                        onOpenCaseStudy()
                      }}
                      className="flex min-h-[62px] flex-col items-start justify-between rounded-lg border border-[#F5F1E8]/25 bg-[#23201C] p-2.5 text-left transition-colors hover:border-[#E8B44C] cursor-pointer"
                    >
                      <span className="font-mono text-[9px] text-[#E8B44C]">
                        {proj.folioNumber}
                      </span>
                      <span className="font-display text-xs font-bold leading-tight">
                        {TILE_SHORT_LABELS[proj.id] ?? proj.title}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Mobile Compact Horizontal Remote Dock (< lg) — sits RIGHT UNDER the TV! */}
          <div className="ink-card rounded-2xl bg-[#23201C] p-3 text-[#F2ECE1] lg:hidden">
            <div className="mb-2 flex items-center justify-between px-1 font-mono text-[9px] font-bold tracking-[0.18em] text-[#B8B0A2]">
              <span>TK-REMOTE v2</span>
              <span
                className={`inline-flex items-center gap-1 ${
                  step === 3 ? 'text-[#63AA92]' : 'text-[#E06346]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    step === 3 ? 'bg-[#63AA92]' : 'bg-[#E06346]'
                  }`}
                />
                {step === 3 ? 'BOOTED' : `TAP ${step + 1}/3`}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {remoteButtons.map((btn) => {
                const Icon = btn.icon
                return (
                  <button
                    key={btn.num}
                    type="button"
                    onClick={btn.onClick}
                    disabled={!btn.active}
                    className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border-[1.5px] border-[#F2ECE1] px-2 py-2 text-[11px] font-bold transition-transform cursor-pointer disabled:cursor-default ${
                      btn.active
                        ? `${btn.activeBg} shadow-[2px_2px_0_#0A0908] active:translate-y-0.5`
                        : btn.done
                          ? 'bg-[#2D2823] text-[#63AA92]'
                          : 'bg-[#2D2823]/60 text-[#B8B0A2]/60'
                    }`}
                  >
                    {btn.done ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                    <span className="truncate">{btn.shortLabel}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Terminal Log Window (overflow-safe on mobile) */}
          <div className="ink-card overflow-hidden rounded-xl bg-[#191714] p-3.5 font-mono text-[10.5px] leading-relaxed text-[#F2ECE1] sm:p-4 sm:text-[11px]">
            <div className="mb-2 flex items-center gap-2 border-b border-[#F2ECE1]/15 pb-1.5 text-[10px] text-[#E8B44C]">
              <Terminal className="h-3.5 w-3.5" />
              Git Bash Output
            </div>
            <div className="space-y-1 overflow-x-auto">
              {logs.map((line, i) => (
                <p
                  key={`${line}-${i}`}
                  className={`break-words ${
                    line.startsWith('$')
                      ? 'text-[#63AA92]'
                      : line.includes('✓') || line.includes('COMPLETE')
                        ? 'text-[#E8B44C]'
                        : 'text-[#B5ADA0]'
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          </div>

          {step === 3 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-ink bg-ochre/35 p-4">
              <p className="font-serif text-base italic text-ink">
                “Life is too short to wait four seconds for a living-room remote to register one arrow press.”
              </p>
              <button
                type="button"
                onClick={() => {
                  playClick()
                  onOpenCaseStudy()
                }}
                className="ink-btn-sm inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-ink px-4 text-xs font-bold text-ink-inverse cursor-pointer"
              >
                Read ADB Case Study
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Desktop Upright Physical TV Remote (lg+) */}
        <div className="hidden lg:col-span-4 lg:block">
          <div className="ink-card-lg mx-auto max-w-[260px] rounded-[28px] bg-[#23201C] p-5 text-[#F2ECE1]">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#B8B0A2]">
                TK-REMOTE v2
              </span>
              <span
                className={`h-2.5 w-2.5 rounded-full border border-[#F2ECE1]/30 ${
                  step === 3 ? 'bg-[#63AA92]' : 'bg-[#E06346]'
                }`}
              />
            </div>

            <div className="space-y-3">
              {remoteButtons.map((btn) => {
                const Icon = btn.icon
                return (
                  <button
                    key={btn.num}
                    type="button"
                    onClick={btn.onClick}
                    disabled={!btn.active}
                    className={`flex min-h-[54px] w-full items-center justify-between rounded-xl border-[1.5px] border-[#F2ECE1] px-4 text-left text-xs font-bold transition-transform cursor-pointer disabled:cursor-default ${
                      btn.active
                        ? `${btn.activeBg} shadow-[3px_3px_0_#0A0908] hover:-translate-y-0.5 active:translate-y-0.5`
                        : btn.done
                          ? 'bg-[#2D2823] text-[#63AA92]'
                          : 'bg-[#2D2823]/60 text-[#B8B0A2]/60'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {btn.num}. {btn.label}
                    </span>
                    {btn.done && <CheckCircle2 className="h-4 w-4" />}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 opacity-50" aria-hidden="true">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-3 rounded-full bg-[#3E3731]" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
