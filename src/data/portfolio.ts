export type ProjectCategory = 'all' | 'mobile' | 'web' | 'automation'

export interface SocialLinks {
  github: string
  linkedin: string
  x: string
}

export interface ExperienceItem {
  id: string
  company: string
  role: string
  employmentType: string
  period: string
  location: string
  current?: boolean
  summary: string
  highlights: string[]
  tags: string[]
}

export interface SkillGroup {
  id: 'web' | 'mobile' | 'marketing' | 'ai'
  label: string
  shortLabel: string
  description: string
  items: string[]
}

export interface ProjectArchitectureNode {
  stage: string
  title: string
  detail: string
}

export interface ProjectItem {
  id: string
  title: string
  category: Exclude<ProjectCategory, 'all'>
  categoryLabel: string
  status: string
  featured?: boolean
  year: string
  summary: string
  problem: string
  solution: string
  differentiators: string[]
  architecture: ProjectArchitectureNode[]
  approach: string[]
  stack: string[]
  visualType: 'sleeppin' | 'android-tv' | 'ai-video' | 'web-bca'
  /** Optional external links — blank strings hide cleanly in the UI. */
  repoUrl: string
  liveUrl: string
  /** Optional ES-imported screenshot path when available later. */
  coverImage?: string
}

export const SITE_CONFIG = {
  name: 'Tuhin Karmakar',
  shortName: 'TK',
  roleHeadline: 'Developer & Performance Marketing Specialist',
  degreeBadge: 'BCA 2023–2026',
  location: 'Kolkata, West Bengal, India',
  shortLocation: 'Kolkata, IN',
  coordinates: '22.5726° N, 88.3639° E',
  timezone: 'Asia/Kolkata',
  availabilityLabel: 'Building SleepPin · Based in Kolkata',
  heroEyebrow: 'Tuhin Karmakar · Kolkata, India',
  heroTitleLines: ['Practical software.', 'Growth-focused web.'],
  heroDescription:
    'BCA final-year / graduate (2023–2026) crafting focused Android utilities, reliable automation scripts, and performance-driven web experiences that solve real everyday problems.',
  email: 'tuhinkmkr10@gmail.com',
  socials: {
    github: 'https://github.com/crazyx047',
    /** Leave blank to hide automatically in navigation, contact, and footer. */
    linkedin: '',
    x: '',
  } satisfies SocialLinks,
  /** Optional Formspree / Web3Forms endpoint via .env (falls back to mailto:). */
  formEndpoint: import.meta.env.VITE_FORM_ENDPOINT?.trim() ?? '',
  githubRepoName: 'portfolio',
  copyrightYear: 2026,
} as const

export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const

export type SectionId = (typeof NAV_ITEMS)[number]['id'] | 'hero'

export const ABOUT_CONTENT = {
  bioTitle: 'Engineering utility with marketing clarity.',
  bioParagraphs: [
    'I bridge hands-on software engineering with performance marketing discipline—building clean, single-purpose tools while understanding how real users discover, evaluate, and trust digital products.',
    'From Material You Android concepts and ADB automation scripts to full-stack PHP/Laravel coursework and Google Ads campaign audits, I prefer practical builds that ship clean and work predictably.',
  ],
  education: {
    degree: 'Bachelor of Computer Applications (BCA)',
    period: '2023 – 2026',
    institution: 'Swami Vivekananda Institute of Modern Science (SVIMS)',
    affiliation: 'MAKAUT Curriculum',
    focusAreas: ['PHP', 'MySQL (BCAC501)', 'Laravel', 'Java', 'OOP', 'Web Development'],
  },
  currentlyBuilding: {
    name: 'SleepPin',
    status: 'In Development',
    platform: 'Android · Material You',
    summary:
      'An ad-free, single-purpose destination alarm for solo travellers resting on trains, cars, and aeroplanes—designed around earbud-first audio alerts and flight-mode resilience.',
    milestones: [
      'Material You arrival cards & lock-screen checklists',
      'Earbud-only alert routing with speaker fallback',
      'Flight-mode time fallback reliability flow',
    ],
  },
} as const

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'web',
    label: 'Web Development',
    shortLabel: 'Web Dev',
    description: 'Accessible interfaces, relational backends, and clean component architecture.',
    items: [
      'HTML',
      'CSS',
      'Tailwind CSS',
      'JavaScript',
      'TypeScript',
      'React',
      'PHP',
      'MySQL',
      'Laravel',
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile & Systems',
    shortLabel: 'Mobile & Systems',
    description: 'Device automation, command-line tooling, and object-oriented fundamentals.',
    items: ['Java', 'Android / ADB Scripting', 'Git Bash', 'Linux / Termux Basics'],
  },
  {
    id: 'marketing',
    label: 'Performance Marketing & Growth',
    shortLabel: 'Growth & Ads',
    description: 'Structured campaign execution, measurement hygiene, and channel audits.',
    items: ['Google Ads', 'Analytics', 'Performance Marketing Audits'],
  },
  {
    id: 'ai',
    label: 'AI & Automation',
    shortLabel: 'AI & Automation',
    description: 'Fast prototyping and repeatable script-to-media workflow experiments.',
    items: ['Prompt Engineering', 'AI Video Workflows', 'Rapid Prototyping'],
  },
]

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'teleperformance',
    company: 'Teleperformance',
    /** Leave role blank or replace with your exact designation in one edit. */
    role: 'Full-Time Team Role',
    employmentType: 'Current',
    period: 'July 2026 – Present',
    location: 'Kolkata, West Bengal, India',
    current: true,
    summary:
      'Joined Teleperformance in July 2026 in a full-time capacity following completion of the BCA curriculum at SVIMS (MAKAUT), applying structured communication, technical comfort, and analytical thinking in day-to-day operations.',
    highlights: [
      'Transitioned from academic engineering and digital marketing internship work into a full-time corporate environment in Kolkata.',
      'Maintaining active personal software development on SleepPin and web tooling alongside professional responsibilities.',
    ],
    tags: ['Operations', 'Structured Workflows', 'Kolkata'],
  },
  {
    id: 'ativitaa',
    company: 'Ativitaa, Kolkata',
    role: 'Performance Marketing Intern & Digital Marketing Executive',
    employmentType: 'Internship',
    period: 'June 10, 2025 – July 31, 2025',
    location: 'Kolkata, West Bengal, India',
    summary:
      'Executed hands-on paid search and performance marketing work for client accounts, translating business objectives into structured Google Ads campaigns and documented audit findings.',
    highlights: [
      'Managed Google Ads campaigns for Adya Dairy and Harry’s with disciplined keyword, structure, and tracking reviews.',
      'Conducted performance marketing evaluations and analytics reviews to identify clarity and conversion friction.',
      'Authored a comprehensive four-chapter internship report documenting strategy, execution, and learnings.',
    ],
    tags: ['Google Ads', 'Adya Dairy', "Harry's", 'Analytics', 'Audit Report'],
  },
]

export const PROJECT_CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'web', label: 'Web' },
  { id: 'automation', label: 'Automation & Marketing' },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: 'sleeppin',
    title: 'SleepPin',
    category: 'mobile',
    categoryLabel: 'Mobile / Android',
    status: 'In Development',
    featured: true,
    year: '2026',
    summary:
      'Single-purpose Material You Android destination alarm engineered for solo travellers sleeping on trains, cars, or aeroplanes—focused on quiet confidence and zero ads.',
    problem:
      'General-purpose alarm clocks ignore transit context, while cluttered travel apps bury simple arrival reminders behind subscriptions, ads, and loud public speaker blasts.',
    solution:
      'A calm, distraction-free destination alarm built around Material You clarity, private earbud-first audio alerts, lock-screen arrival checklists, and resilient flight-mode time fallback.',
    differentiators: [
      'Ad-free Material You UI built for quick one-handed setup before resting',
      'Earbud-only audio alert routing with reliable speaker fallback if disconnected',
      'Lock-screen arrival checklists so travellers don’t leave bags or chargers behind',
      'Flight-mode time fallback when GPS or cellular signals drop mid-journey',
    ],
    architecture: [
      {
        stage: '01',
        title: 'Pin & Trip Context',
        detail: 'Select destination mode (train, car, or flight) with optional time-based safety backup.',
      },
      {
        stage: '02',
        title: 'Fallback Trigger Engine',
        detail: 'Combines arrival condition with flight-mode timer fallback when connectivity degrades.',
      },
      {
        stage: '03',
        title: 'Audio Routing Layer',
        detail: 'Checks active Bluetooth/wired earbuds first and falls back to device speaker only when needed.',
      },
      {
        stage: '04',
        title: 'Lock-Screen Checklist',
        detail: 'Surfaces a high-contrast departure checklist right at wake-up to prevent forgotten essentials.',
      },
    ],
    approach: [
      'Kept scope intentionally single-purpose to eliminate onboarding fatigue and background bloat.',
      'Designed dark-first Material You contrast states readable inside dimmed train cabins and night flights.',
      'Prioritised predictable offline/flight-mode behaviour as a core requirement rather than an edge case.',
    ],
    stack: ['Android', 'Material You', 'Java / Mobile Architecture', 'Audio Routing', 'Offline-First UX'],
    visualType: 'sleeppin',
    repoUrl: '',
    liveUrl: '',
  },
  {
    id: 'android-tv-launcher',
    title: 'Android TV Custom Launcher & Automation Suite',
    category: 'automation',
    categoryLabel: 'Systems / CLI',
    status: 'Completed Setup',
    year: '2025–2026',
    summary:
      'Automated ADB and Git Bash configuration suite to boot Android-based smart TVs straight into a custom home launcher (com.gathin.tvhome), remap hardware remote buttons, and resolve UI freeze delays.',
    problem:
      'Stock smart TV launchers often introduce sluggish animations, cluttered promotional rows, and awkward remote navigation on modest living-room hardware.',
    solution:
      'A repeatable ADB and shell scripting workflow that replaces the default home experience with com.gathin.tvhome, maps physical remote buttons cleanly, and removes stutter triggers.',
    differentiators: [
      'Direct boot flow into com.gathin.tvhome custom home launcher',
      'Hardware remote button remapping tailored for quick daily navigation',
      'Repeatable Git Bash + ADB commands to apply and maintain the configuration cleanly',
      'Targeted tweaks resolving launcher UI freeze and switching delays',
    ],
    architecture: [
      {
        stage: '01',
        title: 'ADB Discovery & Backup',
        detail: 'Connects over local debugging, inspects current launcher packages, and preserves safe rollback info.',
      },
      {
        stage: '02',
        title: 'Launcher Assignment',
        detail: 'Sets com.gathin.tvhome as the primary home target so boot cycles land straight on a clean grid.',
      },
      {
        stage: '03',
        title: 'Key Remapping Layer',
        detail: 'Overrides unwanted shortcut keys and aligns hardware buttons with the streamlined workflow.',
      },
      {
        stage: '04',
        title: 'Responsiveness Tuning',
        detail: 'Disables heavy background clutter and trims animation delays causing UI freeze moments.',
      },
    ],
    approach: [
      'Scripted every command for repeatability instead of relying on fragile manual menu clicks.',
      'Verified safe fallback pathways so the TV remains recoverable through standard ADB access.',
      'Documented package identifiers and button mappings for clean future maintenance.',
    ],
    stack: ['ADB', 'Git Bash', 'Android TV', 'Shell Scripting', 'com.gathin.tvhome'],
    visualType: 'android-tv',
    repoUrl: '',
    liveUrl: '',
  },
  {
    id: 'ai-video-pipeline',
    title: 'Automated AI Video Storytelling Pipeline',
    category: 'automation',
    categoryLabel: 'AI / Automation',
    status: 'Prototype',
    year: '2025',
    summary:
      'Workflow prototype leveraging MoneyPrinterTurbo concepts to transform narrative scripts about how AI reshapes everyday life into structured short-form videos.',
    problem:
      'Turning thoughtful tech commentary into consistent short-form video drafts requires repetitive pacing, voiceover alignment, captioning, and scene-assembly work.',
    solution:
      'A modular script-to-video pipeline prototype exploring structured prompting, automated narrative segmentation, caption rhythm, and assembly patterns inspired by MoneyPrinterTurbo.',
    differentiators: [
      'Script-first workflow focused on relatable stories about AI in everyday life',
      'Modular stage breakdown separating narration, captions, and visual sequencing',
      'Designed for fast iteration and rapid prototyping of short-form formats',
    ],
    architecture: [
      {
        stage: '01',
        title: 'Narrative Scripting',
        detail: 'Prompt-guided hooks and concise pacing tailored to short-form attention spans.',
      },
      {
        stage: '02',
        title: 'Scene Breakdown',
        detail: 'Splits script beats into visual segments with consistent thematic cues.',
      },
      {
        stage: '03',
        title: 'Voice & Caption Sync',
        detail: 'Pairs spoken narration blocks with timed, legible subtitle segments.',
      },
      {
        stage: '04',
        title: 'Assembly Prototype',
        detail: 'Combines audio, clips, and captions into a cohesive draft output ready for review.',
      },
    ],
    approach: [
      'Treated AI generation as an assistive drafting layer with human editorial review at the script stage.',
      'Explored MoneyPrinterTurbo architectural patterns to keep each stage replaceable.',
      'Focused on clarity and story pacing rather than noisy visual gimmicks.',
    ],
    stack: ['Prompt Engineering', 'MoneyPrinterTurbo Concepts', 'AI Video Workflows', 'Rapid Prototyping'],
    visualType: 'ai-video',
    repoUrl: '',
    liveUrl: '',
  },
  {
    id: 'makaut-bca-builds',
    title: 'Full-Stack Web & Academic Builds (MAKAUT BCA)',
    category: 'web',
    categoryLabel: 'Web / Full-Stack',
    status: 'Academic Portfolio',
    year: '2023–2026',
    summary:
      'Database-driven web applications and object-oriented software builds engineered across the MAKAUT BCA curriculum using PHP, MySQL (BCAC501), Laravel, and Java.',
    problem:
      'Academic coursework often stays theoretical unless translated into working schemas, clean CRUD flows, validation rules, and maintainable object-oriented code.',
    solution:
      'A progression of working relational web modules, Laravel MVC exercises, and structured Java OOP programs built and tested across semesters at SVIMS.',
    differentiators: [
      'Relational database design and SQL querying aligned with MySQL (BCAC501)',
      'Structured server-side rendering and form validation in PHP & Laravel',
      'Core object-oriented design patterns practised consistently in Java',
    ],
    architecture: [
      {
        stage: '01',
        title: 'Relational Schema',
        detail: 'Normalised MySQL tables, primary/foreign key constraints, and structured query logic.',
      },
      {
        stage: '02',
        title: 'Backend Logic',
        detail: 'PHP scripts and Laravel routes handling validation, sessions, and CRUD operations.',
      },
      {
        stage: '03',
        title: 'OOP Foundations',
        detail: 'Encapsulated Java modules applying inheritance, polymorphism, and clear state separation.',
      },
      {
        stage: '04',
        title: 'Responsive Frontends',
        detail: 'Semantic HTML, CSS, and JavaScript interfaces connecting cleanly to backend views.',
      },
    ],
    approach: [
      'Focused on readable SQL, explicit validation, and clean folder structure over quick hacks.',
      'Connected classroom database theory directly to real form-to-database web workflows.',
      'Built durable fundamentals that now inform TypeScript and React frontend architecture.',
    ],
    stack: ['PHP', 'MySQL (BCAC501)', 'Laravel', 'Java', 'OOP', 'HTML / CSS / JS'],
    visualType: 'web-bca',
    repoUrl: '',
    liveUrl: '',
  },
]
