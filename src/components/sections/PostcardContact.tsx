import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react'
import { SITE_CONFIG } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { playAirplaneTakeoff, playCopyChime, playSocialChime, playSuccess } from '@/lib/sound'
import {
  TopographicLines,
  VenomButton,
  VenomLink,
} from '@/components/InteractiveUxEffects'

export function PostcardContact() {
  const { collectStamp } = usePassport()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({})
  const [copied, setCopied] = useState(false)
  const [isAndroid] = useState(
    () => typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent),
  )
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'mailto'>('idle')

  const handleCopyEmail = async () => {
    playCopyChime()
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email)
    } catch {
      const area = document.createElement('textarea')
      area.value = SITE_CONFIG.email
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    collectStamp('contact')
    window.setTimeout(() => setCopied(false), 2200)
  }

  const launchMailto = () => {
    playAirplaneTakeoff()
    const sub = encodeURIComponent(`Inquiry from ${name.trim()}`)
    const body = encodeURIComponent(
      `Hi Tuhin,\n\n${message.trim()}\n\n— ${name.trim()} (${email.trim()})`,
    )
    window.setTimeout(() => {
      window.location.href = `mailto:${SITE_CONFIG.email}?subject=${sub}&body=${body}`
    }, 260)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const nextErrors: typeof errors = {}
    if (name.trim().length < 2) nextErrors.name = 'Add your name so I know who wrote.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid reply-to email address.'
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Write at least a short sentence (10+ characters).'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (SITE_CONFIG.formEndpoint) {
      setStatus('sending')
      try {
        const res = await fetch(SITE_CONFIG.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
          }),
        })
        if (!res.ok) throw new Error('Endpoint failed')
        setStatus('sent')
        setName('')
        setEmail('')
        setMessage('')
        playAirplaneTakeoff()
        playSuccess()
        collectStamp('contact')
        return
      } catch {
        // Fall through cleanly to mailto:
      }
    }

    launchMailto()
    setStatus('mailto')
    collectStamp('contact')
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="section-wash-footer relative w-full overflow-x-clip border-t border-white/15 px-4 py-20 text-white sm:px-6 md:py-28 lg:px-8"
    >
      <TopographicLines className="opacity-[0.18]" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-12 max-w-3xl border-b border-white/25 pb-6">
          <p className="font-mono text-xs font-black uppercase tracking-[0.24em] text-[#FF7A33]">
            04 / Inquiries &amp; Direct Line
          </p>
          <h2
            id="contact-heading"
            className="display-section riso-offset mt-2 text-white"
          >
            Let’s build something{' '}
            <span className="serif-accent font-normal text-[#FF2E7E]">
              sharp.
            </span>
          </h2>
          <p className="mt-3 text-sm font-medium leading-relaxed text-[#C2A9CC] sm:text-[15px]">
            Open to Android utilities, React/Laravel engineering, performance growth audits, and thoughtful collaborations from Kolkata.
          </p>
        </div>

        {/* Sleek Studio Inquiry Spread (Infrared Thermal Accent Rule) */}
        <div className="overflow-hidden rounded-2xl border-2 border-white/85 bg-[#F7F3F6] text-[#140918] shadow-[8px_8px_0_#E11D64]">
          <div className="airmail-border h-3 w-full" />

          <div className="grid grid-cols-1 divide-y divide-[#140918]/25 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Message Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-4 p-6 sm:p-8 lg:col-span-7"
            >
              <p className="font-mono text-[10px] font-black uppercase tracking-[0.22em] text-[#6B21D9]">
                DIRECT BRIEF
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pc-name"
                    className="mb-1 block font-mono text-[10px] font-black uppercase tracking-wider text-[#140918]"
                  >
                    Name
                  </label>
                  <input
                    id="pc-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (errors.name) setErrors((p) => ({ ...p, name: undefined }))
                    }}
                    placeholder="Your name"
                    className="min-h-[46px] w-full rounded-xl border-2 border-[#140918] bg-white px-3.5 text-sm font-medium text-[#140918] placeholder:text-[#523B59]/70 focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-bold text-[#E11D64]" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pc-email"
                    className="mb-1 block font-mono text-[10px] font-black uppercase tracking-wider text-[#140918]"
                  >
                    Reply-to Email
                  </label>
                  <input
                    id="pc-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
                    }}
                    placeholder="you@example.com"
                    className="min-h-[46px] w-full rounded-xl border-2 border-[#140918] bg-white px-3.5 text-sm font-medium text-[#140918] placeholder:text-[#523B59]/70 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-bold text-[#E11D64]" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="pc-message"
                  className="mb-1 block font-mono text-[10px] font-black uppercase tracking-wider text-[#140918]"
                >
                  Message
                </label>
                <textarea
                  id="pc-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value)
                    if (errors.message) setErrors((p) => ({ ...p, message: undefined }))
                  }}
                  placeholder="Tell me about your build, role, or idea…"
                  className="w-full resize-none rounded-xl border-2 border-[#140918] bg-white px-3.5 py-3 text-sm font-medium leading-relaxed text-[#140918] placeholder:text-[#523B59]/70 focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs font-bold text-[#E11D64]" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
                <span className="font-mono text-[10px] font-semibold text-[#523B59]">
                  {SITE_CONFIG.formEndpoint
                    ? 'Sends directly via configured endpoint.'
                    : 'Opens a pre-filled draft in your email app.'}
                </span>

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="ink-btn inline-flex min-h-[50px] items-center gap-2 rounded-xl border-2 border-[#140918] bg-[#E11D64] px-6 text-sm font-black text-white shadow-[4px_4px_0_#140918] cursor-pointer disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {status === 'sending' ? 'Sending…' : 'Send Note'}
                </button>
              </div>

              {(status === 'sent' || status === 'mailto') && (
                <p
                  role="status"
                  className="rounded-xl border-2 border-[#140918] bg-[#6B21D9] px-3.5 py-2.5 text-xs font-bold text-white"
                >
                  {status === 'sent'
                    ? 'Message delivered! Thanks for writing.'
                    : 'Email client launched with your draft ready!'}
                </p>
              )}
            </form>

            {/* Right: Direct Email + Synced Venom Buttons */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
              <div>
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.22em] text-[#523B59]">
                  LOCATION &amp; INBOX
                </p>
                <p className="mt-1 font-display text-3xl font-black text-[#140918]">
                  {SITE_CONFIG.name}
                </p>
                <p className="text-sm font-medium text-[#523B59]">{SITE_CONFIG.location}</p>

                <div className="mt-7 rounded-xl border-2 border-[#140918] bg-white p-4 shadow-[4px_4px_0_#140918]">
                  <p className="font-mono text-[10px] font-black uppercase tracking-wider text-[#E11D64]">
                    Direct Email
                  </p>
                  <p className="mt-1 break-all font-mono text-sm font-black text-[#140918]">
                    {SITE_CONFIG.email}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-6">
                    <VenomButton
                      type="button"
                      size="sm"
                      tone="ochre"
                      blobColor="#FF5E1A"
                      cursorLogo="copy"
                      onClick={handleCopyEmail}
                      className="border-[#140918] bg-[#FF5E1A] text-white shadow-[3px_3px_0_#140918]"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </VenomButton>

                    <VenomLink
                      href={`mailto:${SITE_CONFIG.email}`}
                      size="sm"
                      tone="tram"
                      blobColor="#6B21D9"
                      cursorLogo="mail"
                      onClick={(e) => {
                        e.preventDefault()
                        playAirplaneTakeoff()
                        collectStamp('contact')
                        window.setTimeout(() => {
                          window.location.href = `mailto:${SITE_CONFIG.email}`
                        }, 260)
                      }}
                      className="border-[#140918] bg-[#6B21D9] text-white shadow-[3px_3px_0_#140918]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Mail App
                    </VenomLink>
                  </div>
                </div>
              </div>

              {isAndroid && (
                <div className="mt-6 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#523B59]">
                  Reach near any social button below to trigger the 3D venom grip →
                </div>
              )}
            </div>
          </div>

          {/* Full-Width Widely Spaced Venom Social Links Bar (150px–250px+ breathing room!) */}
          <div className="flex flex-wrap items-center justify-around gap-x-16 gap-y-10 border-t border-[#140918]/25 bg-white/75 px-8 py-12 sm:px-14">
            {SITE_CONFIG.socials.github && (
              <VenomLink
                href={SITE_CONFIG.socials.github}
                target="_blank"
                rel="noreferrer noopener"
                size="md"
                tone="ink"
                blobColor="#140918"
                cursorLogo="github"
                onClick={() => playSocialChime(0)}
                className="border-[#140918] font-mono shadow-[4px_4px_0_#E11D64]"
              >
                GitHub (@crazyx047)
                <ArrowUpRight className="h-4 w-4" />
              </VenomLink>
            )}
            {SITE_CONFIG.socials.linkedin && (
              <VenomLink
                href={SITE_CONFIG.socials.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                size="md"
                tone="tram"
                blobColor="#6B21D9"
                cursorLogo="linkedin"
                onClick={() => playSocialChime(1)}
                className="border-[#140918] bg-[#6B21D9] font-mono text-white shadow-[4px_4px_0_#140918]"
              >
                LinkedIn
                <ArrowUpRight className="h-4 w-4" />
              </VenomLink>
            )}
            {SITE_CONFIG.socials.x && (
              <VenomLink
                href={SITE_CONFIG.socials.x}
                target="_blank"
                rel="noreferrer noopener"
                size="md"
                tone="rose"
                blobColor="#E11D64"
                cursorLogo="x"
                onClick={() => playSocialChime(2)}
                className="border-[#140918] bg-[#E11D64] font-mono text-white shadow-[4px_4px_0_#140918]"
              >
                X / Twitter
                <ArrowUpRight className="h-4 w-4" />
              </VenomLink>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
