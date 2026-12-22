import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Copy, Mail, Send, Stamp } from 'lucide-react'
import { SITE_CONFIG } from '@/data/portfolio'
import { usePassport } from '@/context/contexts'
import { playAirplaneTakeoff, playCopyChime, playSocialChime, playStamp, playSuccess } from '@/lib/sound'

export function PostcardContact() {
  const { collectStamp, showToastNote } = usePassport()
  const [stampAngle, setStampAngle] = useState(3)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({})
  const [copied, setCopied] = useState(false)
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
    const sub = encodeURIComponent(`Postcard from ${name.trim()}`)
    const body = encodeURIComponent(
      `Hi Tuhin,\n\n${message.trim()}\n\n— ${name.trim()} (${email.trim()})`,
    )
    // Brief lead time so the takeoff sweep plays audibly before opening the mail client
    window.setTimeout(() => {
      window.location.href = `mailto:${SITE_CONFIG.email}?subject=${sub}&body=${body}`
    }, 260)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const nextErrors: typeof errors = {}
    if (name.trim().length < 2) nextErrors.name = 'Add your name so I know who wrote!'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid reply-to email address.'
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Drop at least a short sentence (10+ characters).'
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
      className="relative w-full px-4 py-20 text-[#F2ECE1] sm:px-6 md:py-28 lg:px-8"
      style={{ backgroundColor: 'var(--bg-footer)' }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#E8B44C]">
            Chapter 04 · Walnut Desk Mailroom
          </p>
          <h2
            id="contact-heading"
            className="display-section mt-2 font-extrabold text-[#F2ECE1]"
          >
            Drop a{' '}
            <span className="serif-accent font-normal text-[#E06346]">
              postcard
            </span>
            .
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#B8B0A2] sm:text-[15px]">
            Want to talk Android utilities, React/Laravel builds, Google Ads audits, or just compare terrible smart-TV remote experiences? Write in.
          </p>
        </div>

        {/* Physical Airmail Postcard */}
        <div className="overflow-hidden rounded-2xl border-2 border-[#F2ECE1] bg-[#F5F1E8] text-[#1E1D1B] shadow-[8px_8px_0_#C84B31]">
          <div className="airmail-border h-3.5 w-full border-b-[1.5px] border-[#1E1D1B]" />

          <div className="grid grid-cols-1 divide-y-[1.5px] divide-dashed divide-[#1E1D1B]/45 lg:grid-cols-12 lg:divide-x-[1.5px] lg:divide-y-0">
            {/* Left Side: Message Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="ruled-paper space-y-4 p-6 sm:p-8 lg:col-span-7"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#C84B31]">
                PAR AVION · MESSAGE SIDE
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pc-name"
                    className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#1E1D1B]"
                  >
                    From (Name)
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
                    className="min-h-[46px] w-full rounded-xl border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] px-3.5 text-sm text-[#1E1D1B] placeholder:text-[#555047]/70 focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-semibold text-[#C84B31]" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pc-email"
                    className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#1E1D1B]"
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
                    className="min-h-[46px] w-full rounded-xl border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] px-3.5 text-sm text-[#1E1D1B] placeholder:text-[#555047]/70 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-semibold text-[#C84B31]" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="pc-message"
                  className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#1E1D1B]"
                >
                  Your Note
                </label>
                <textarea
                  id="pc-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value)
                    if (errors.message) setErrors((p) => ({ ...p, message: undefined }))
                  }}
                  placeholder="Write something brief—project idea, role, or feedback on SleepPin…"
                  className="w-full resize-none rounded-xl border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] px-3.5 py-3 text-sm leading-relaxed text-[#1E1D1B] placeholder:text-[#555047]/70 focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs font-semibold text-[#C84B31]" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="font-mono text-[10px] text-[#555047]">
                  {SITE_CONFIG.formEndpoint
                    ? 'Sends directly via configured endpoint.'
                    : 'Static-friendly: opens a pre-filled draft in your email app.'}
                </span>

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-[1.5px] border-[#1E1D1B] bg-[#C84B31] px-6 text-sm font-bold text-[#FFFCF5] shadow-[4px_4px_0_#1E1D1B] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {status === 'sending'
                    ? 'Posting…'
                    : SITE_CONFIG.formEndpoint
                      ? 'Post Message'
                      : 'Stamp & Draft Email'}
                </button>
              </div>

              {(status === 'sent' || status === 'mailto') && (
                <p
                  role="status"
                  className="rounded-xl border-[1.5px] border-[#1E1D1B] bg-[#2B5B4C] px-3.5 py-2.5 text-xs font-semibold text-[#FFFCF5]"
                >
                  {status === 'sent'
                    ? 'Postcard delivered! Thanks for writing—and ST-05 is stamped.'
                    : 'Mail client launched with your draft ready! ST-05 is stamped on your pass.'}
                </p>
              )}
            </form>

            {/* Right Side: Stamp + Address + One-Click Copy */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#555047]">
                      TO:
                    </p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-[#1E1D1B]">
                      {SITE_CONFIG.name}
                    </p>
                    <p className="text-sm text-[#555047]">{SITE_CONFIG.location}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#555047]">
                      {SITE_CONFIG.coordinates}
                    </p>
                  </div>

                  {/* Clickable Postage Stamp Easter Egg */}
                  <button
                    type="button"
                    onClick={() => {
                      playStamp()
                      setStampAngle((a) => (a === 3 ? -8 : 3))
                      showToastNote(
                        'EXPRESS POST STAMPED',
                        'Delivery ETA: noticeably faster than a stock smart-TV launcher.',
                      )
                    }}
                    title="Stamp for express air mail"
                    style={{ transform: `rotate(${stampAngle}deg)` }}
                    className="flex h-24 w-20 shrink-0 flex-col items-center justify-center rounded-md border-2 border-dashed border-[#C84B31] bg-[#EAE3D2] p-2 text-center shadow-[3px_3px_0_#1E1D1B] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Stamp className="h-6 w-6 text-[#C84B31]" />
                    <span className="mt-1 font-mono text-[9px] font-bold text-[#1E1D1B]">
                      KOLKATA
                    </span>
                    <span className="font-mono text-[8px] text-[#C84B31]">
                      AIR MAIL
                    </span>
                  </button>
                </div>

                {/* One-click Copy Email Ticket */}
                <div className="mt-8 rounded-xl border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] p-4 shadow-[4px_4px_0_#1E1D1B]">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2B5B4C]">
                    Direct Inbox
                  </p>
                  <p className="mt-1 break-all font-mono text-sm font-bold text-[#1E1D1B]">
                    {SITE_CONFIG.email}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border-[1.5px] border-[#1E1D1B] bg-[#D99B26] px-4 text-xs font-bold text-[#1E1D1B] shadow-[3px_3px_0_#1E1D1B] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copied ? 'Copied!' : 'Copy Email'}
                    </button>

                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      onClick={(e) => {
                        e.preventDefault()
                        playAirplaneTakeoff()
                        collectStamp('contact')
                        window.setTimeout(() => {
                          window.location.href = `mailto:${SITE_CONFIG.email}`
                        }, 260)
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border-[1.5px] border-[#1E1D1B] bg-[#EAE3D2] px-4 text-xs font-bold text-[#1E1D1B] shadow-[3px_3px_0_#1E1D1B] transition-transform hover:-translate-y-0.5"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Open Mail
                    </a>
                  </div>
                </div>
              </div>

              {/* Conditional Social Links (blank hides cleanly) */}
              <div className="mt-8 flex flex-wrap gap-2 border-t-[1.5px] border-dashed border-[#1E1D1B]/35 pt-4">
                {SITE_CONFIG.socials.github && (
                  <a
                    href={SITE_CONFIG.socials.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => playSocialChime(0)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border-[1.5px] border-[#1E1D1B] bg-[#1E1D1B] px-3.5 font-mono text-xs font-bold text-[#F5F1E8]"
                  >
                    GitHub (@crazyx047)
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {SITE_CONFIG.socials.linkedin && (
                  <a
                    href={SITE_CONFIG.socials.linkedin}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => playSocialChime(1)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] px-3.5 font-mono text-xs font-bold text-[#1E1D1B]"
                  >
                    LinkedIn
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {SITE_CONFIG.socials.x && (
                  <a
                    href={SITE_CONFIG.socials.x}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => playSocialChime(2)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border-[1.5px] border-[#1E1D1B] bg-[#FFFCF5] px-3.5 font-mono text-xs font-bold text-[#1E1D1B]"
                  >
                    X
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
