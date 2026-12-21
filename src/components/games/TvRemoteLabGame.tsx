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

  return (
    <div className="ink-card-lg rounded-2xl bg-stock p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-[1.5px] border-dashed border-ink/35 pb-4">
        <div>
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
            Evict the laggy smart TV launcher and boot straight into <code className="rounded bg-sand px-1.5 py-0.5 font-mono text-xs font-bold text-ink">com.gathin.tvhome</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={reset}
          className="ink-btn-sm inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sand px-3 font-mono text-[11px] font-bold text-ink cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset TV
        </button>
      </div>

      {/* Main Split: Retro TV Mockup + Physical Remote */}
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* TV Screen + Live Terminal */}
        <div className="space-y-4 lg:col-span-8">
          <div className="ink-card overflow-hidden rounded-2xl bg-[#1E1D1B] p-3 sm:p-4">
            {/* Screen Bezel */}
            <div className="flex items-center justify-between pb-2 font-mono text-[10px] text-[#B8B0A2]">
              <span className="inline-flex items-center gap-1.5">
                <Tv className="h-3.5 w-3.5 text-[#E8B44C]" />
                {step === 3 ? 'com.gathin.tvhome · 60fps' : 'Stock Launcher · Lagging…'}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  step === 3 ? 'bg-[#63AA92]' : 'bg-[#E06346]'
                }`}
              />
            </div>

            {step < 3 ? (
              <div className="rounded-xl border border-[#F5F1E8]/20 bg-[#2A2420] p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-xs font-bold text-[#E06346]">
                    {step === 0
                      ? '⚠ PROMO ROW LOADING… (FREEZE)'
                      : step === 1
                        ? 'ADB LINKED · READY TO REMAP HOME KEY'
                        : 'KEY REMAPPED · FLUSH STALLED CACHE'}
                  </p>
                  <span className="font-mono text-[10px] text-[#E8B44C]">
                    STEP {step + 1}/3
                  </span>
                </div>

                {/* Fake bloated promo rectangles */}
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {['AUTO-PLAY AD', 'SPONSORED ROW', 'STUTTER TILE'].map((tile, i) => (
                    <motion.div
                      key={tile}
                      animate={{ opacity: step > i ? 0.25 : 0.9 }}
                      className="flex h-20 items-center justify-center rounded-lg border border-dashed border-[#F5F1E8]/25 bg-[#191714] p-2 text-center font-mono text-[9px] text-[#B8B0A2]"
                    >
                      {step > i ? 'DISABLED' : tile}
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              /* Booted Custom Launcher showing Tuhin's actual projects! */
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="rounded-xl border border-[#63AA92] bg-[#16201C] p-4 sm:p-5 text-[#F5F1E8]"
              >
                <div className="flex items-center justify-between">
                  <p className="font-display text-lg font-bold text-[#F5F1E8]">
                    Clean Home · Tuhin’s Projects
                  </p>
                  <span className="rounded bg-[#63AA92] px-2 py-0.5 font-mono text-[9px] font-bold text-[#141A17]">
                    NO ADS
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PROJECTS.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        playClick()
                        onOpenCaseStudy()
                      }}
                      className="flex min-h-[68px] flex-col items-start justify-between rounded-lg border border-[#F5F1E8]/25 bg-[#23201C] p-2.5 text-left transition-colors hover:border-[#E8B44C] cursor-pointer"
                    >
                      <span className="font-mono text-[9px] text-[#E8B44C]">
                        {proj.folioNumber}
                      </span>
                      <span className="font-display text-xs font-bold leading-tight">
                        {proj.id === 'sleeppin'
                          ? 'SleepPin'
                          : proj.id === 'android-tv-suite'
                            ? 'TV Suite'
                            : proj.id === 'ai-video-pipeline'
                              ? 'AI Video'
                              : 'BCA Web'}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Terminal Log Window */}
          <div className="ink-card rounded-xl bg-[#191714] p-4 font-mono text-[11px] leading-relaxed text-[#F2ECE1]">
            <div className="mb-2 flex items-center gap-2 border-b border-[#F2ECE1]/15 pb-1.5 text-[10px] text-[#E8B44C]">
              <Terminal className="h-3.5 w-3.5" />
              Git Bash Output
            </div>
            <div className="space-y-1">
              {logs.map((line, i) => (
                <p
                  key={`${line}-${i}`}
                  className={
                    line.startsWith('$')
                      ? 'text-[#63AA92]'
                      : line.includes('✓') || line.includes('COMPLETE')
                        ? 'text-[#E8B44C]'
                        : 'text-[#B5ADA0]'
                  }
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

        {/* Interactive Physical TV Remote */}
        <div className="lg:col-span-4">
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
              {/* Step 1 */}
              <button
                type="button"
                onClick={pressAdb}
                disabled={step !== 0}
                className={`flex min-h-[54px] w-full items-center justify-between rounded-xl border-[1.5px] border-[#F2ECE1] px-4 text-left text-xs font-bold transition-transform cursor-pointer disabled:cursor-default ${
                  step === 0
                    ? 'bg-[#E06346] text-[#191714] shadow-[3px_3px_0_#0A0908] hover:-translate-y-0.5 active:translate-y-0.5'
                    : 'bg-[#2D2823] text-[#63AA92]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Wifi className="h-4 w-4" />
                  1. ADB Connect
                </span>
                {step > 0 && <CheckCircle2 className="h-4 w-4" />}
              </button>

              {/* Step 2 */}
              <button
                type="button"
                onClick={pressRemap}
                disabled={step !== 1}
                className={`flex min-h-[54px] w-full items-center justify-between rounded-xl border-[1.5px] border-[#F2ECE1] px-4 text-left text-xs font-bold transition-transform cursor-pointer disabled:cursor-default ${
                  step === 1
                    ? 'bg-[#E8B44C] text-[#191714] shadow-[3px_3px_0_#0A0908] hover:-translate-y-0.5 active:translate-y-0.5'
                    : step > 1
                      ? 'bg-[#2D2823] text-[#63AA92]'
                      : 'bg-[#2D2823]/60 text-[#B8B0A2]/60'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Tv className="h-4 w-4" />
                  2. Remap Home Key
                </span>
                {step > 1 && <CheckCircle2 className="h-4 w-4" />}
              </button>

              {/* Step 3 */}
              <button
                type="button"
                onClick={pressBoot}
                disabled={step !== 2}
                className={`flex min-h-[54px] w-full items-center justify-between rounded-xl border-[1.5px] border-[#F2ECE1] px-4 text-left text-xs font-bold transition-transform cursor-pointer disabled:cursor-default ${
                  step === 2
                    ? 'bg-[#63AA92] text-[#191714] shadow-[3px_3px_0_#0A0908] hover:-translate-y-0.5 active:translate-y-0.5'
                    : step > 2
                      ? 'bg-[#2D2823] text-[#63AA92]'
                      : 'bg-[#2D2823]/60 text-[#B8B0A2]/60'
                }`}
              >
                <span className="flex items-center gap-2">
                  {step === 3 ? <Power className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
                  3. Flush &amp; Boot
                </span>
                {step === 3 && <CheckCircle2 className="h-4 w-4" />}
              </button>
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
