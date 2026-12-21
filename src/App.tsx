import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import type { ProjectItem, SectionId } from '@/data/portfolio'
import { useTheme } from '@/hooks/useTheme'
import { useActiveSection } from '@/hooks/useActiveSection'
import { TooltipProvider } from '@/components/ui/Tooltip'
import { ToastProvider } from '@/components/ui/Toast'
import { SmoothScroll } from '@/components/effects/SmoothScroll'
import { ScrollProgressBar } from '@/components/effects/ScrollProgressBar'
import { Navbar } from '@/components/sections/Navbar'
import { Hero } from '@/components/sections/Hero'
import { AboutBento } from '@/components/sections/AboutBento'
import { ExperienceTimeline } from '@/components/sections/ExperienceTimeline'
import { ProjectsSection } from '@/components/sections/ProjectsSection'
import { ContactSection } from '@/components/sections/ContactSection'
import { Footer } from '@/components/sections/Footer'

const LazyCommandPalette = lazy(() =>
  import('@/components/sections/CommandPalette').then((m) => ({
    default: m.CommandPalette,
  })),
)

const LazyCaseStudyModal = lazy(() =>
  import('@/components/sections/CaseStudyModal').then((m) => ({
    default: m.CaseStudyModal,
  })),
)

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const activeSection = useActiveSection()
  const [commandOpen, setCommandOpen] = useState(false)
  const [commandMounted, setCommandMounted] = useState(false)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)

  const openCommand = useCallback(() => {
    setCommandMounted(true)
    setCommandOpen(true)
  }, [])

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandMounted(true)
        setCommandOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const navigateTo = useCallback((id: SectionId) => {
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <TooltipProvider delayDuration={180}>
          <ToastProvider>
            <div className="relative min-h-[100dvh] bg-canvas text-ink">
              {/* Skip-to-content accessibility link */}
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-accent-ink"
              >
                Skip to content
              </a>

              <ScrollProgressBar />

              <Navbar
                activeSection={activeSection}
                theme={theme}
                onToggleTheme={toggleTheme}
                onOpenCommand={openCommand}
                onNavigate={navigateTo}
              />

              <main id="main-content">
                <Hero
                  theme={theme}
                  onNavigate={navigateTo}
                  onOpenCommand={openCommand}
                />
                <AboutBento />
                <ExperienceTimeline />
                <ProjectsSection onSelectProject={setSelectedProject} />
                <ContactSection />
              </main>

              <Footer onBackToTop={() => navigateTo('hero')} />

              {commandMounted && (
                <Suspense fallback={null}>
                  <LazyCommandPalette
                    open={commandOpen}
                    onOpenChange={setCommandOpen}
                    theme={theme}
                    onToggleTheme={() => toggleTheme()}
                    onNavigate={navigateTo}
                    onSelectProject={setSelectedProject}
                  />
                </Suspense>
              )}

              {selectedProject && (
                <Suspense fallback={null}>
                  <LazyCaseStudyModal
                    key={selectedProject.id}
                    project={selectedProject}
                    onClose={() => setSelectedProject(null)}
                  />
                </Suspense>
              )}
            </div>
          </ToastProvider>
        </TooltipProvider>
      </SmoothScroll>
    </MotionConfig>
  )
}
