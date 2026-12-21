import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Send,
} from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import { SITE_CONFIG } from '@/data/portfolio'
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard'
import { useReducedMotionPref } from '@/hooks/useReducedMotion'
import { SpotlightCard } from '@/components/effects/SpotlightCard'
import { MagneticButton } from '@/components/effects/MagneticButton'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/toast-context'

interface FormState {
  name: string
  email: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  message?: string
}

export function ContactSection() {
  const { copied, copy } = useCopyToClipboard(2400)
  const { showToast } = useToast()
  const reducedMotion = useReducedMotionPref()

  const [form, setForm] = useState<FormState>({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submittedMode, setSubmittedMode] = useState<'api' | 'mailto' | null>(null)

  const handleCopyEmail = async () => {
    const ok = await copy(SITE_CONFIG.email)
    if (ok) {
      showToast('Email copied to clipboard', 'success')
    } else {
      showToast('Could not copy automatically — please select and copy', 'info')
    }
  }

  const validate = (): FormErrors => {
    const next: FormErrors = {}
    if (form.name.trim().length < 2) {
      next.name = 'Please enter your name.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.'
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please share a short message (at least 10 characters).'
    }
    return next
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validate()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    // If a Formspree/Web3Forms endpoint is configured via .env, POST cleanly
    if (SITE_CONFIG.formEndpoint) {
      setSubmitting(true)
      try {
        const res = await fetch(SITE_CONFIG.formEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            message: form.message.trim(),
          }),
        })
        if (!res.ok) throw new Error('Request failed')
        setSubmittedMode('api')
        setForm({ name: '', email: '', message: '' })
        showToast('Message sent successfully', 'success')
      } catch {
        showToast('Endpoint unavailable — opening your email client instead', 'info')
        openMailto()
        setSubmittedMode('mailto')
      } finally {
        setSubmitting(false)
      }
      return
    }

    // Zero-backend static fallback for GitHub Pages / Vercel
    openMailto()
    setSubmittedMode('mailto')
    showToast('Opening your email client with the draft', 'success')
  }

  const openMailto = () => {
    const subject = encodeURIComponent(`Portfolio Inquiry from ${form.name.trim()}`)
    const body = encodeURIComponent(
      `Hi Tuhin,\n\n${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`,
    )
    window.location.href = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`
  }

  const optionalSocials = [
    SITE_CONFIG.socials.github
      ? { label: 'GitHub', href: SITE_CONFIG.socials.github, icon: GithubIcon }
      : null,
    SITE_CONFIG.socials.linkedin
      ? { label: 'LinkedIn', href: SITE_CONFIG.socials.linkedin, icon: LinkedinIcon }
      : null,
    SITE_CONFIG.socials.x
      ? { label: 'X', href: SITE_CONFIG.socials.x, icon: ArrowUpRight }
      : null,
  ].filter(
    (item): item is { label: string; href: string; icon: typeof GithubIcon } => item !== null,
  )

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative px-4 py-20 sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 max-w-2xl md:mb-12"
        >
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            04 / Contact
          </p>
          <h2
            id="contact-heading"
            className="text-section-display mt-3 font-semibold text-ink"
          >
            Let’s build something practical together.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
            Open to conversations about web engineering, Android utilities, automation
            workflows, and performance marketing audits.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Direct Copy-Email Card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5 lg:col-span-5"
          >
            <SpotlightCard className="p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-wider text-ink-faint">
                <Mail className="h-3.5 w-3.5 text-accent" />
                Direct Email
              </div>

              <p className="mt-4 break-all text-lg font-semibold tracking-tight text-ink sm:text-xl">
                {SITE_CONFIG.email}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                One-click copy or launch your default mail client. Based in{' '}
                {SITE_CONFIG.location} (IST).
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <MagneticButton strength={0.18}>
                  <Button
                    type="button"
                    onClick={handleCopyEmail}
                    className="min-w-[162px]"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {copied ? (
                        <motion.span
                          key="copied"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ duration: 0.16 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Check className="h-4 w-4" />
                          Copied!
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ duration: 0.16 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Copy className="h-4 w-4" />
                          Copy Email
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </Button>
                </MagneticButton>

                <Button asChild variant="secondary">
                  <a href={`mailto:${SITE_CONFIG.email}`}>
                    Compose
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </SpotlightCard>

            {optionalSocials.length > 0 && (
              <SpotlightCard className="p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                  Profiles
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {optionalSocials.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-subtle px-4 text-xs font-medium text-ink transition-colors hover:border-accent/45 hover:text-accent"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                    </a>
                  ))}
                </div>
              </SpotlightCard>
            )}
          </motion.div>

          {/* Contact Form (Formspree/Web3Forms ready + clean mailto fallback) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <SpotlightCard className="p-6 sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, name: e.target.value }))
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
                      }}
                      placeholder="Your name"
                      aria-invalid={Boolean(errors.name)}
                      className="min-h-[46px] w-full rounded-2xl border border-line bg-subtle px-4 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-accent focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-rose-400" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, email: e.target.value }))
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className="min-h-[46px] w-full rounded-2xl border border-line bg-subtle px-4 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-accent focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-400" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, message: e.target.value }))
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }))
                      }
                    }}
                    placeholder="Share a quick note about your project, role, or idea..."
                    aria-invalid={Boolean(errors.message)}
                    className="w-full resize-none rounded-2xl border border-line bg-subtle px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-faint transition-colors focus:border-accent focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-400" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="font-mono text-[11px] text-ink-faint">
                    {SITE_CONFIG.formEndpoint
                      ? 'Delivered directly via configured form endpoint.'
                      : 'Static mode: prepares a clean draft in your email app.'}
                  </p>

                  <MagneticButton strength={0.16}>
                    <Button type="submit" size="lg" disabled={submitting}>
                      <Send className="h-4 w-4" />
                      {submitting
                        ? 'Sending...'
                        : SITE_CONFIG.formEndpoint
                          ? 'Send Message'
                          : 'Draft Email'}
                    </Button>
                  </MagneticButton>
                </div>

                {submittedMode && (
                  <p
                    role="status"
                    className="rounded-xl border border-accent/25 bg-accent-soft px-3.5 py-2.5 text-xs text-accent"
                  >
                    {submittedMode === 'api'
                      ? 'Thanks for reaching out — your message has been delivered.'
                      : 'Your email client should open with this message pre-filled. You can also copy the email address on the left.'}
                  </p>
                )}
              </form>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
