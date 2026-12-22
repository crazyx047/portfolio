export type StampId = 'explorer' | 'sleeppin' | 'root' | 'instincts' | 'contact'
export type ProjectCategory = 'all' | 'mobile' | 'web' | 'automation'

export interface StampMeta {
  id: StampId
  label: string
  shortLabel: string
  code: string
  hint: string
  color: 'vermilion' | 'tram' | 'ochre'
}

export interface DeskArtifact {
  id: string
  kind: 'clock' | 'note' | 'idcard' | 'blueprint' | 'ticket'
  tag: string
  title: string
  body: string
  footer: string
  rotate: number
  accent: 'vermilion' | 'tram' | 'ochre' | 'sand'
}

export interface RouteStation {
  id: string
  code: string
  org: string
  role: string
  badge: string
  period: string
  location: string
  current?: boolean
  summary: string
  highlights: string[]
  tags: string[]
}

export interface ProjectFolio {
  id: string
  folioNumber: string
  title: string
  subtitle: string
  category: Exclude<ProjectCategory, 'all'>
  categoryLabel: string
  status: string
  year: string
  accent: 'vermilion' | 'tram' | 'ochre'
  summary: string
  problem: string
  solution: string
  decisions: string[]
  architecture: { step: string; name: string; detail: string }[]
  stack: string[]
  visual: 'sleeppin' | 'tv-suite' | 'ai-video' | 'web-bca'
  playGameId?: 'sleeppin' | 'tv-lab'
  playLabel?: string
  /** Leave blank to hide cleanly in the UI. */
  repoUrl: string
  liveUrl: string
}

export interface SkillShelf {
  id: 'web' | 'mobile' | 'growth' | 'ai'
  tabLabel: string
  headline: string
  note: string
  items: string[]
}

export interface SleepPinStop {
  id: string
  label: string
  origin: string
  target: string
  targetPct: number // 0..100 position along track
  tolerancePct: number // golden geofence half-width
  speedPctPerSec: number
  flightMode: boolean
  hint: string
  stopsAlongLine: string[]
}

export interface SwitchboardTicket {
  id: string
  lane: 'Google Ads' | 'Web & SQL' | 'Mobile UX'
  query: string
  correct: 'block' | 'pass'
  valueLabel: string
  why: string
}

export const SITE_CONFIG = {
  name: 'Tuhin Karmakar',
  monogram: 'TK',
  editionLabel: 'FIELD NOTES · VOL. I',
  stampText: 'KOLKATA · EST. 2003',
  location: 'Kolkata, West Bengal, India',
  shortLocation: 'Kolkata, IN',
  coordinates: '22.5726° N · 88.3639° E',
  timezone: 'Asia/Kolkata',
  email: 'tuhinkmkr10@gmail.com',
  socials: {
    github: 'https://github.com/crazyx047',
    /** Leave blank to hide automatically everywhere. */
    linkedin: 'https://www.linkedin.com/in/tuhin-karmakar-dev/',
    x: 'https://x.com/CrAzYx047',
  },
  /** Optional Formspree / Web3Forms endpoint via .env (falls back to mailto:). */
  formEndpoint: import.meta.env.VITE_FORM_ENDPOINT?.trim() ?? '',
  githubRepoName: 'portfolio',
  copyrightYear: 2026,
} as const

export const NAV_ITEMS = [
  { id: 'work', label: 'Work' },
  { id: 'story', label: 'Story' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'contact', label: 'Contact' },
] as const

export type SectionId = (typeof NAV_ITEMS)[number]['id'] | 'hero'

export const HERO_CONTENT = {
  kicker: 'Developer · BCA (2023–2027, Pursuing) · Performance Marketer',
  intro:
    "I build quiet, useful Android apps, tinker with ADB until sluggish TVs behave, write PHP & React that doesn't groan under load, and audit Google Ads like I'm paying for the clicks myself.",
  ctaPrimary: 'Flip through Work',
  ctaSecondary: 'Play the Arcade',
  scrollCue: 'Drag the desk notes or scroll on ↓',
} as const

export const DESK_ARTIFACTS: DeskArtifact[] = [
  {
    id: 'clock-polaroid',
    kind: 'clock',
    tag: 'DESK · LIVE IST',
    title: 'Kolkata Local Time',
    body: 'Same timezone as Howrah Bridge tea stalls and late-night Laravel debugging.',
    footer: '22.57° N · 88.36° E',
    rotate: -3.5,
    accent: 'vermilion',
  },
  {
    id: 'ativitaa-note',
    kind: 'note',
    tag: 'TORN NOTE · JUN–JUL 25',
    title: 'Ativitaa Campaign Audit',
    body: 'Managed live Google Ads campaigns across consumer client accounts. Wrote a 4-chapter internship report—turns out clean search terms beat loud ad budgets.',
    footer: 'CHECKED ✓',
    rotate: 2.8,
    accent: 'ochre',
  },
  {
    id: 'svims-card',
    kind: 'idcard',
    tag: 'LIBRARY CARD · MAKAUT',
    title: 'SVIMS · BCA (2023–2027)',
    body: 'Currently pursuing — PHP, MySQL, Laravel, Java, OOP & web dev fundamentals.',
    footer: 'PURSUING · CLASS OF 2027',
    rotate: -2.2,
    accent: 'tram',
  },
  {
    id: 'sleeppin-blueprint',
    kind: 'blueprint',
    tag: 'BLUEPRINT · WIP',
    title: 'SleepPin v0.x',
    body: 'Material You destination alarm. Earbud-only alert, lock-screen checklist, flight-mode time fallback. Zero ads.',
    footer: 'TRAIN / CAR / FLIGHT',
    rotate: 3.4,
    accent: 'sand',
  },
  {
    id: 'contact-ticket',
    kind: 'ticket',
    tag: 'TEAR-OFF STUB',
    title: 'Say Hello Anytime',
    body: 'Open to chats about practical builds, Android tooling, or paid-search audits.',
    footer: 'tuhinkmkr10@gmail.com',
    rotate: -1.4,
    accent: 'vermilion',
  },
]

export const ROUTE_STATIONS: RouteStation[] = [
  {
    id: 'svims',
    code: 'STN-01',
    org: 'SVIMS · MAKAUT Curriculum',
    role: 'Bachelor of Computer Applications (BCA)',
    badge: 'Currently Pursuing',
    period: '2023 – 2027 (Ongoing)',
    location: 'Kolkata, WB',
    summary:
      'Currently pursuing my BCA at SVIMS under the MAKAUT curriculum—turning semester coursework into working forms, relational schemas, and object-oriented Java programs, plus the habit of keeping code readable enough to debug at 1 AM.',
    highlights: [
      'Building relational database modules around PHP and MySQL.',
      'Exploring MVC structure, validation, and routing through Laravel coursework.',
      'Strengthening core OOP concepts in Java alongside modern HTML/CSS/JS/React frontends.',
    ],
    tags: ['PHP', 'MySQL', 'Laravel', 'Java', 'OOP'],
  },
  {
    id: 'ativitaa',
    code: 'STN-02',
    org: 'Ativitaa, Kolkata',
    role: 'Performance Marketing Intern & Digital Marketing Executive',
    badge: 'Paid Growth',
    period: 'Jun 10, 2025 – Jul 31, 2025',
    location: 'Kolkata, WB',
    summary:
      'Spent the summer inside live Google Ads accounts instead of slide decks—learning how keyword hygiene, landing clarity, and disciplined audits protect real spend.',
    highlights: [
      'Managed live Google Ads campaigns across consumer & D2C client accounts (client names kept confidential).',
      'Reviewed search-term leakage, account structure, and analytics reporting.',
      'Authored a structured four-chapter internship report tying strategy to practical execution.',
    ],
    tags: ['Google Ads', 'Analytics', '4-Chapter Report'],
  },
  {
    id: 'digitech',
    code: 'STN-03',
    org: 'DigiTech Call System Pvt. Ltd.',
    role: 'Guest Experience Manager',
    badge: 'Full-Time',
    period: 'Jan 2026 – Jul 2026 · 7 mos',
    location: 'Kolkata, WB · On-site',
    summary:
      'Ran end-to-end guest communication and daily hotel-operations workflows—owning escalations calmly from first ping to clean closure while keeping on-site teams aligned.',
    highlights: [
      'Handled guest inquiries and service requests across hotel management operations while upholding consistent hospitality standards.',
      'Owned issue escalation and complaint resolution end-to-end with structured problem-solving and clear communication.',
      'Coordinated across internal teams and external stakeholders to clear operational bottlenecks and smooth out guest touchpoints.',
      'Monitored service quality and kept sharp interaction logs to flag recurring friction and drive process improvements.',
    ],
    tags: ['Hospitality Ops', 'Escalations', 'Stakeholder Alignment', 'Quality Logs'],
  },
  {
    id: 'teleperformance',
    code: 'STN-04',
    org: 'Teleperformance (TP)',
    role: 'Customer Care Executive',
    badge: 'Current Stop',
    period: 'Jul 2026 – Present',
    location: 'Kolkata, WB · On-site',
    current: true,
    summary:
      'Full-time customer care and operations for one of the largest e-commerce brands—balancing sharp turnaround times, structured troubleshooting, and ongoing BCA studies (2023–2027).',
    highlights: [
      'Manage day-to-day operations and customer interactions for a major e-commerce brand, resolving issues accurately within defined turnaround times.',
      'Troubleshoot recurring queries through structured problem-solving and clear documentation to keep quality consistent across shifts.',
      'Collaborate closely with supervisors and team leaders to hit process targets and uphold service standards.',
    ],
    tags: ['E-Commerce Ops', 'Troubleshooting', 'Documentation', 'On-site'],
  },
]

export const SKILL_SHELVES: SkillShelf[] = [
  {
    id: 'web',
    tabLabel: 'Web Stock',
    headline: 'Frontend craft & relational backends',
    note: 'Everything from hand-written CSS to Laravel routes and strict TypeScript.',
    items: ['HTML', 'CSS', 'Tailwind CSS', 'JavaScript', 'TypeScript', 'React', 'PHP', 'MySQL', 'Laravel'],
  },
  {
    id: 'mobile',
    tabLabel: 'Mobile & CLI',
    headline: 'Tinkering right on the hardware',
    note: 'Android concepts, ADB shell workflows, and keeping sluggish devices snappy.',
    items: ['Java', 'Android / ADB Scripting', 'Git Bash', 'Linux / Termux Basics'],
  },
  {
    id: 'growth',
    tabLabel: 'Growth & Ads',
    headline: 'Respecting the person clicking the link',
    note: 'Campaign structure, analytics hygiene, and honest performance marketing audits.',
    items: ['Google Ads', 'Analytics', 'Performance Marketing Audits'],
  },
  {
    id: 'ai',
    tabLabel: 'AI & Workflows',
    headline: 'Fast prototypes without hype soup',
    note: 'Using automation to draft faster while keeping human editorial taste in charge.',
    items: ['Prompt Engineering', 'AI Video Workflows', 'Rapid Prototyping'],
  },
]

export const PROJECTS: ProjectFolio[] = [
  {
    id: 'sleeppin',
    folioNumber: 'FOLIO 01',
    title: 'SleepPin',
    subtitle: 'Quiet destination alarm for solo travellers',
    category: 'mobile',
    categoryLabel: 'Mobile / Android',
    status: 'In Development',
    year: '2026',
    accent: 'vermilion',
    summary:
      'A single-purpose Material You Android alarm built for solo travellers dozing off on trains, cars, or planes. No ads, no bloated feed—just wake me up safely before my stop.',
    problem:
      'Generic alarm clocks have no sense of transit, and mainstream travel apps bury a basic arrival ping behind ads, subscriptions, and loud public speaker rings.',
    solution:
      'Stripped the entire app down to calm, one-handed trip setup: private earbud-first audio routing with automatic speaker fallback, a lock-screen arrival checklist so bags stay with you, and flight-mode time fallback.',
    decisions: [
      'Ad-free Material You surfaces designed to stay legible inside dark night cabins.',
      'Earbud-only alert routing first—so you never startle the entire compartment—with speaker fallback if unplugged.',
      'Lock-screen departure checklist right at wake-up (bag, charger, jacket).',
      'Flight-mode time fallback when GPS or mobile data drops mid-journey.',
    ],
    architecture: [
      { step: '01', name: 'Trip Context', detail: 'Pick train, car, or flight mode with destination pin and optional time backup.' },
      { step: '02', name: 'Offline Fallback', detail: 'Switches to elapsed-time estimation gracefully when flight mode kills GPS.' },
      { step: '03', name: 'Audio Router', detail: 'Checks active earbuds/Bluetooth output before allowing speaker fallback.' },
      { step: '04', name: 'Arrival Card', detail: 'High-contrast lock-screen checklist triggered right alongside the chime.' },
    ],
    stack: ['Android', 'Material You', 'Java', 'Audio Routing', 'Offline-First UX'],
    visual: 'sleeppin',
    playGameId: 'sleeppin',
    playLabel: 'Play SleepPin Simulator',
    repoUrl: '',
    liveUrl: '',
  },
  {
    id: 'android-tv-suite',
    folioNumber: 'FOLIO 02',
    title: 'Android TV Custom Launcher & ADB Suite',
    subtitle: 'Evicting laggy bloatware from the living room',
    category: 'automation',
    categoryLabel: 'Systems / CLI',
    status: 'Working Setup',
    year: '2026',
    accent: 'tram',
    summary:
      'Automated ADB and Git Bash setup that boots Android-based smart TVs straight into com.gathin.tvhome, remaps stubborn hardware remote buttons, and clears UI freeze delays.',
    problem:
      'Budget smart TVs ship with heavy promotional home screens that stutter, drop frames, and bury your actual apps behind three rows of ads.',
    solution:
      'Built a repeatable Git Bash + ADB command suite to reassign the default home activity to com.gathin.tvhome, remap remote keys cleanly, and trim animation/cache freezes without losing safe rollback.',
    decisions: [
      'Everything scripted for repeatability instead of fragile manual menu-diving.',
      'Keeps safe rollback notes so the TV can always return to stock via ADB.',
      'Targets actual UI freeze culprits rather than placebo "booster" apps.',
    ],
    architecture: [
      { step: '01', name: 'ADB Link', detail: 'Connects over LAN debugging and lists active launcher packages safely.' },
      { step: '02', name: 'Home Swap', detail: 'Sets com.gathin.tvhome as the boot home activity for instant clean entry.' },
      { step: '03', name: 'Key Remap', detail: 'Rebinds stray shortcut keys on the physical remote to usable actions.' },
      { step: '04', name: 'Lag Trim', detail: 'Flushes stalled caches and disables stutter triggers on low-RAM hardware.' },
    ],
    stack: ['ADB', 'Git Bash', 'Android TV', 'Shell Scripting', 'com.gathin.tvhome'],
    visual: 'tv-suite',
    playGameId: 'tv-lab',
    playLabel: 'Try Remote Lab',
    repoUrl: '',
    liveUrl: '',
  },
  {
    id: 'ai-video-pipeline',
    folioNumber: 'FOLIO 03',
    title: 'Automated AI Video Storytelling Pipeline',
    subtitle: 'Script-to-short-form drafts inspired by MoneyPrinterTurbo',
    category: 'automation',
    categoryLabel: 'AI / Automation',
    status: 'Prototype',
    year: '2025',
    accent: 'ochre',
    summary:
      'A workflow prototype adapting MoneyPrinterTurbo concepts to turn narrative scripts about how AI reshapes everyday life into structured short-form videos.',
    problem:
      'Consistent short-form storytelling gets bogged down in repetitive pacing, voiceover alignment, subtitle timing, and rough cut assembly.',
    solution:
      'Split the drafting flow into clean modular stages—script hooks, beat segmentation, timed caption sync, and rough visual assembly—so iteration stays fast while human taste steers the story.',
    decisions: [
      'Grounded stories about everyday AI habits instead of loud clickbait templates.',
      'Modular stages keep narration, captions, and visuals easy to swap individually.',
      'Human editorial review always sits right after script generation.',
    ],
    architecture: [
      { step: '01', name: 'Script Beat', detail: 'Short narrative hook focused on relatable daily-life AI moments.' },
      { step: '02', name: 'Scene Split', detail: 'Breaks lines into paced visual segments with consistent rhythm.' },
      { step: '03', name: 'Caption Sync', detail: 'Pairs spoken blocks with readable, tightly timed subtitles.' },
      { step: '04', name: 'Draft Cut', detail: 'Assembles a reviewable 9:16 prototype ready for manual polish.' },
    ],
    stack: ['Prompt Engineering', 'MoneyPrinterTurbo Concepts', 'AI Video Workflows', 'Rapid Prototyping'],
    visual: 'ai-video',
    repoUrl: '',
    liveUrl: '',
  },
  {
    id: 'bca-web-builds',
    folioNumber: 'FOLIO 04',
    title: 'Full-Stack Web & Academic Builds',
    subtitle: 'MAKAUT BCA coursework turned into working software',
    category: 'web',
    categoryLabel: 'Web / Full-Stack',
    status: 'Ongoing Coursework',
    year: '2023–2027',
    accent: 'tram',
    summary:
      'Database-driven web applications and object-oriented software built across my ongoing MAKAUT BCA syllabus (2023–2027) using PHP, MySQL, Laravel, and Java.',
    problem:
      'Classroom concepts evaporate quickly if they stay on paper instead of living inside real relational tables, validated forms, and clean OOP classes.',
    solution:
      'Shipping semester web modules and Java assignments that emphasise readable SQL schemas, server-side validation, clean MVC separation, and practical UI basics.',
    decisions: [
      'Normalised MySQL schemas and explicit query hygiene across coursework projects.',
      'Laravel routing and server-side validation instead of trusting raw client input.',
      'Core Java OOP exercises that still shape how I structure TypeScript today.',
    ],
    architecture: [
      { step: '01', name: 'SQL Schema', detail: 'Normalised relational tables with proper primary and foreign keys.' },
      { step: '02', name: 'PHP / Laravel', detail: 'Validated CRUD endpoints, sessions, and clean MVC templates.' },
      { step: '03', name: 'Java OOP', detail: 'Encapsulated modules exercising inheritance and clear state boundaries.' },
      { step: '04', name: 'UI Layer', detail: 'Semantic HTML, CSS, and JS views tuned for clarity and speed.' },
    ],
    stack: ['PHP', 'MySQL', 'Laravel', 'Java', 'OOP', 'HTML / CSS / JS'],
    visual: 'web-bca',
    repoUrl: '',
    liveUrl: '',
  },
]

export const STAMPS_META: StampMeta[] = [
  {
    id: 'sleeppin',
    label: 'Woke Up On Time',
    shortLabel: 'SleepPin',
    code: 'ST-01',
    hint: 'Beat all 3 stops inside the SleepPin Simulator (Game 01).',
    color: 'vermilion',
  },
  {
    id: 'instincts',
    label: 'Sharp Instincts',
    shortLabel: 'Catch Good',
    code: 'ST-02',
    hint: 'Finish a 30s round of Catch the Good Ones (Game 02).',
    color: 'ochre',
  },
  {
    id: 'root',
    label: 'Root Access',
    shortLabel: 'ADB Lab',
    code: 'ST-03',
    hint: 'Unlock dev mode, pick com.gathin.tvhome & flush lag in ADB TV Lab (Game 03).',
    color: 'tram',
  },
  {
    id: 'explorer',
    label: 'Route Explorer',
    shortLabel: 'Explorer',
    code: 'ST-04',
    hint: 'Scroll down to the Experience Station on the metro route line.',
    color: 'tram',
  },
  {
    id: 'contact',
    label: 'First Contact',
    shortLabel: 'Contact',
    code: 'ST-05',
    hint: 'Open a case study, copy Tuhin’s email, or draft a postcard.',
    color: 'vermilion',
  },
]

export const SLEEPPIN_STOPS: SleepPinStop[] = [
  {
    id: 'sector-v',
    label: 'Stop 1 / 3 · Warm-up',
    origin: 'Sealdah',
    target: 'Sector V',
    targetPct: 72,
    tolerancePct: 12,
    speedPctPerSec: 28,
    flightMode: false,
    hint: 'Tap RING ALARM (or Space) inside the golden geofence ring.',
    stopsAlongLine: ['Sealdah', 'Phoolbagan', 'Sector V', 'Salt Lake'],
  },
  {
    id: 'park-street',
    label: 'Stop 2 / 3 · Express Pace',
    origin: 'Sector V',
    target: 'Park Street',
    targetPct: 68,
    tolerancePct: 9.5,
    speedPctPerSec: 39,
    flightMode: false,
    hint: 'Faster express run—earbuds connected so only you hear the chime.',
    stopsAlongLine: ['Sector V', 'Esplanade', 'Park Street', 'Maidan'],
  },
  {
    id: 'howrah',
    label: 'Stop 3 / 3 · Flight Mode!',
    origin: 'Park Street',
    target: 'Howrah Jn',
    targetPct: 78,
    tolerancePct: 11,
    speedPctPerSec: 34,
    flightMode: true,
    hint: 'GPS signal disappears mid-tunnel—trust the SleepPin timer estimate!',
    stopsAlongLine: ['Park St', 'BBD Bagh', 'Howrah Jn', 'Liluah'],
  },
]

export const SWITCHBOARD_TICKETS: SwitchboardTicket[] = [
  {
    id: 'sw-1',
    lane: 'Google Ads',
    query: 'organic coffee delivery kolkata',
    correct: 'pass',
    valueLabel: 'HIGH INTENT',
    why: 'Local buyer ready to order — pass it through!',
  },
  {
    id: 'sw-2',
    lane: 'Google Ads',
    query: 'free aesthetic cafe wallpaper hd',
    correct: 'block',
    valueLabel: 'WASTED CLICK',
    why: 'Zero buying intent — add as a negative keyword.',
  },
  {
    id: 'sw-3',
    lane: 'Web & SQL',
    query: 'SELECT * FROM users WHERE id = ?',
    correct: 'pass',
    valueLabel: 'SAFE QUERY',
    why: 'Parameterised binding keeps SQL injection out.',
  },
  {
    id: 'sw-4',
    lane: 'Web & SQL',
    query: "SELECT * FROM users WHERE name='\" + input",
    correct: 'block',
    valueLabel: 'SQL RISK',
    why: 'Raw string concatenation — block immediately!',
  },
  {
    id: 'sw-5',
    lane: 'Mobile UX',
    query: 'hero-banner.webp (42 KB · lazy)',
    correct: 'pass',
    valueLabel: 'FAST PAINT',
    why: 'Tiny compressed asset keeps mobile LCP snappy.',
  },
  {
    id: 'sw-6',
    lane: 'Mobile UX',
    query: 'intro-loop.gif (14 MB autoplay)',
    correct: 'block',
    valueLabel: 'SLOW LCP',
    why: '14 MB GIF stalls mobile data — block & convert!',
  },
  {
    id: 'sw-7',
    lane: 'Google Ads',
    query: 'buy cheap bot clicks overnight',
    correct: 'block',
    valueLabel: 'SPAM TRAFFIC',
    why: 'Kills ROI and poisons conversion tracking.',
  },
  {
    id: 'sw-8',
    lane: 'Google Ads',
    query: 'running shoes under 2000 near me',
    correct: 'pass',
    valueLabel: 'LOCAL LEAD',
    why: 'High-value purchase intent — bid confidently!',
  },
  {
    id: 'sw-9',
    lane: 'Web & SQL',
    query: 'CSRF token + server validation',
    correct: 'pass',
    valueLabel: 'SECURE FORM',
    why: 'Proper Laravel-style form hygiene — pass!',
  },
  {
    id: 'sw-10',
    lane: 'Mobile UX',
    query: 'tiny 18×18px mobile close button',
    correct: 'block',
    valueLabel: 'POOR TAP UX',
    why: 'Too small for thumbs — aim for at least 44×44px.',
  },
]

export const DIRECTORS_CUT = {
  title: 'You punched all five stamps.',
  note: "Honestly, most people skim a portfolio for eight seconds and close the tab. The fact that you woke up at Howrah, caught the winning tickets, and rescued a smart TV with the D-pad means you've officially earned the director's cut.",
  facts: [
    'Home base: Kolkata, where a stubborn bug and a cup of roadside chai usually share the same desk.',
    'Soft spot for calm, single-purpose software that does one job politely and leaves you alone.',
    'Equally happy inspecting a Google Ads search-term report or remapping a cheap TV remote over Git Bash.',
    'Favorite reward unlocked: toggle the secret Vintage Chai Stamp theme below whenever you like.',
  ],
  signOff: '— Tuhin Karmakar',
} as const
