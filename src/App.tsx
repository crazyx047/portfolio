import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { PROJECTS, type ProjectFolio, type SectionId } from '@/data/portfolio'
import { useEditorialTheme, useSoundPreference } from '@/hooks/usePreferences'
import { PassportProvider } from '@/context/PassportProvider'
import { usePassport } from '@/context/contexts'
import {
  playEasterEggFanfare,
  playModalOpen,
  playScrollTick,
  playSectionChime,
} from '@/lib/sound'
import { firePaperConfetti } from '@/lib/confetti'
import {
  CursorProvider,
  SmoothScroll,
  VelocityRibbon,
} from '@/components/TactilePrimitives'
import { Navbar } from '@/components/Navbar'
import { HeroDesk } from '@/components/sections/HeroDesk'
import { WorkFolioGallery } from '@/components/sections/WorkFolioGallery'
import { StoryMetroRoute } from '@/components/sections/StoryMetroRoute'
import { ArcadeSection, type ArcadeGameId } from '@/components/sections/ArcadeSection'
import { PostcardContact } from '@/components/sections/PostcardContact'
import { WalnutFooter } from '@/components/sections/WalnutFooter'

const LazyCaseStudyModal = lazy(() =>
  import('@/components/CaseStudyShutterModal').then((m) => ({
    default: m.CaseStudyShutterModal,
  })),
)
const LazyIndexCatalog = lazy(() =>
  import('@/components/IndexCatalogModal').then((m) => ({
    default: m.IndexCatalogModal,
  })),
)
const LazyTransitPassDrawer = lazy(() =>
  import('@/components/TransitPassDrawer').then((m) => ({
    default: m.TransitPassDrawer,
  })),
)
const LazyDirectorsCutModal = lazy(() =>
  import('@/components/DirectorsCutModal').then((m) => ({
    default: m.DirectorsCutModal,
  })),
)

const SECTION_IDS: SectionId[] = ['hero', 'work', 'story', 'arcade', 'contact']

function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>('hero')

  useEffect(() => {
    const els = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    )
    if (els.length === 0) return

    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (hit[0]?.target.id) {
          setActive(hit[0].target.id as SectionId)
        }
      },
      { rootMargin: '-25% 0px -50% 0px', threshold: [0.05, 0.25, 0.5] },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return active
}

function PortfolioShell({
  theme,
  toggleTheme,
  chaiMode,
  toggleChaiMode,
  soundEnabled,
  toggleSound,
  passOpen,
  setPassOpen,
  directorsOpen,
  setDirectorsOpen,
}: {
  theme: 'paper' | 'desk'
  toggleTheme: (origin?: { clientX: number; clientY: number }) => void
  chaiMode: boolean
  toggleChaiMode: () => void
  soundEnabled: boolean
  toggleSound: () => void
  passOpen: boolean
  setPassOpen: (open: boolean) => void
  directorsOpen: boolean
  setDirectorsOpen: (open: boolean) => void
}) {
  const activeSection = useActiveSection()
  const { collectStamp, showToastNote } = usePassport()
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<ProjectFolio | null>(null)
  const [activeGame, setActiveGame] = useState<ArcadeGameId>('sleeppin')
  const prevSectionRef = useRef<SectionId>('hero')

  // Subtle chapter-entry harmonic chime when scrolling across sections (only if sound is ON)
  useEffect(() => {
    if (!soundEnabled) {
      prevSectionRef.current = activeSection
      return
    }
    if (prevSectionRef.current !== activeSection) {
      prevSectionRef.current = activeSection
      const idx = SECTION_IDS.indexOf(activeSection)
      playSectionChime(idx)
    }
  }, [activeSection, soundEnabled])

  // Ultra-subtle brass detent wheel tick on deliberate scroll strides (only if sound is ON)
  useEffect(() => {
    if (!soundEnabled) return
    let lastBucket = Math.floor(window.scrollY / 260)
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const delta = Math.abs(y - lastY)
      lastY = y
      const bucket = Math.floor(y / 260)
      if (bucket !== lastBucket && delta > 8) {
        lastBucket = bucket
        playScrollTick(Math.min(delta / 80, 1))
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [soundEnabled])

  const navigateTo = useCallback((id: SectionId) => {
    if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const target = document.getElementById(id)
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const openProject = useCallback(
    (project: ProjectFolio) => {
      setSelectedProject(project)
      collectStamp('contact')
    },
    [collectStamp],
  )

  const openProjectById = useCallback(
    (id: string) => {
      const found = PROJECTS.find((p) => p.id === id)
      if (found) openProject(found)
    },
    [openProject],
  )

  const launchGame = useCallback(
    (game: ArcadeGameId) => {
      setActiveGame(game)
      navigateTo('arcade')
    },
    [navigateTo],
  )

  // Subtle Easter egg #1: DevTools console greeting for curious builders
  useEffect(() => {
    console.info(
      '%cTK · FIELD NOTES VOL. I',
      'background:#C84B31;color:#FFFCF5;padding:4px 10px;border-radius:4px;font-weight:700;font-family:monospace;',
    )
    console.info(
      '%cTry the Konami code (↑↑↓↓←→←→BA), triple-click the Kolkata stamp, or search "order 66" in Ctrl+K.',
      'color:#2B5B4C;font-family:monospace;',
    )
  }, [])

  // Subtle Easter egg #2: Konami code (↑↑↓↓←→←→BA)
  useEffect(() => {
    const seq = [
      'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
      'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
      'b', 'a',
    ]
    let pos = 0
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (k === seq[pos]) {
        pos += 1
        if (pos === seq.length) {
          pos = 0
          playEasterEggFanfare()
          firePaperConfetti('passport')
          showToastNote(
            'CHEAT CODE ACCEPTED',
            '+30 chai energy & unlimited clean builds unlocked.',
          )
        }
      } else {
        pos = k === seq[0] ? 1 : 0
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showToastNote])

  // Global Cmd/Ctrl + K catalog shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCatalogOpen((prev) => {
          if (!prev) playModalOpen()
          return !prev
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="relative min-h-[100dvh] w-full bg-paper text-ink">
      {/* Static inline SVG paper grain overlay (zero runtime GPU cost) */}
      <div aria-hidden="true" className="paper-grain" />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:border-2 focus:border-ink focus:bg-ochre focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#1E1D1B]"
      >
        Skip to content
      </a>

      <Navbar
        activeSection={activeSection}
        theme={theme}
        soundEnabled={soundEnabled}
        onToggleTheme={toggleTheme}
        onToggleSound={toggleSound}
        onOpenCatalog={() => setCatalogOpen(true)}
        onNavigate={navigateTo}
      />

      <main id="main-content" className="overflow-x-clip">
        <HeroDesk onNavigate={navigateTo} />

        <VelocityRibbon
          phrases={['BUILD', 'DEBUG', 'MEASURE', 'REPEAT']}
          tone="vermilion"
          tiltDeg={-1.1}
        />

        <WorkFolioGallery
          onOpenProject={openProject}
          onLaunchGame={launchGame}
        />

        <VelocityRibbon
          phrases={['ATIVITAA', 'SVIMS BCA', 'DIGITECH', 'TELEPERFORMANCE']}
          tone="tram"
          reverse
          tiltDeg={1.0}
        />

        <StoryMetroRoute />

        <VelocityRibbon
          phrases={['SLEEPPIN SIM', 'ADB REMOTE LAB', 'SWITCHBOARD', '5 STAMPS']}
          tone="ochre"
          tiltDeg={-0.9}
        />

        <ArcadeSection
          activeGame={activeGame}
          onChangeGame={setActiveGame}
          onOpenProjectById={openProjectById}
        />

        <PostcardContact />
      </main>

      <WalnutFooter onBackToTop={() => navigateTo('hero')} />

      {/* Lazy Modals */}
      {selectedProject && (
        <Suspense fallback={null}>
          <LazyCaseStudyModal
            key={selectedProject.id}
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            onLaunchGame={launchGame}
          />
        </Suspense>
      )}

      {catalogOpen && (
        <Suspense fallback={null}>
          <LazyIndexCatalog
            open={catalogOpen}
            onOpenChange={setCatalogOpen}
            theme={theme}
            onToggleTheme={() => toggleTheme()}
            onNavigate={navigateTo}
            onOpenProject={openProject}
            onLaunchGame={launchGame}
          />
        </Suspense>
      )}

      {passOpen && (
        <Suspense fallback={null}>
          <LazyTransitPassDrawer open={passOpen} onOpenChange={setPassOpen} />
        </Suspense>
      )}

      {directorsOpen && (
        <Suspense fallback={null}>
          <LazyDirectorsCutModal
            open={directorsOpen}
            onOpenChange={setDirectorsOpen}
            chaiMode={chaiMode}
            onToggleChai={toggleChaiMode}
          />
        </Suspense>
      )}
    </div>
  )
}

export default function App() {
  const { theme, toggleTheme, chaiMode, setChaiMode, toggleChaiMode } = useEditorialTheme()
  const { soundEnabled, toggleSound } = useSoundPreference()
  const [passOpen, setPassOpen] = useState(false)
  const [directorsOpen, setDirectorsOpen] = useState(false)

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <CursorProvider>
          <PassportProvider
            onOpenPass={() => setPassOpen(true)}
            onOpenDirectorsCut={() => setDirectorsOpen(true)}
            onResetChai={() => setChaiMode(false)}
          >
            <PortfolioShell
              theme={theme}
              toggleTheme={toggleTheme}
              chaiMode={chaiMode}
              toggleChaiMode={toggleChaiMode}
              soundEnabled={soundEnabled}
              toggleSound={toggleSound}
              passOpen={passOpen}
              setPassOpen={setPassOpen}
              directorsOpen={directorsOpen}
              setDirectorsOpen={setDirectorsOpen}
            />
          </PassportProvider>
        </CursorProvider>
      </SmoothScroll>
    </MotionConfig>
  )
}
