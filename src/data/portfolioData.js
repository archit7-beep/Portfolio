export const PROFILE = {
  name: 'Archit Sali',
  shortMark: 'A.S',
  handle: 'archit7-beep',
  role: 'AI/ML & Backend Engineer',
  location: 'Pune, Maharashtra, India',
  college: 'Modern College of Engineering, Pune',
  degree: 'B.E. in Artificial Intelligence & Machine Learning',
  email: 'architsali07@gmail.com',
  tagline: 'Building Today to Lead Tomorrow',
  heroLabel: 'BACKEND · AI/ML · CLOUD · PUNE, INDIA',
  heroTitle: 'Clean architecture. Applied intelligence. Built to scale.',
  heroLead:
    "I'm Archit Sali — an engineering student building Python and FastAPI services, applied ML workflows, and cloud-backed web products that hold up in production.",
  aboutEyebrow: 'ARCHIT7-BEEP · B.E. IN AI & ML',
  aboutTitle: 'Engineering built to carry the load',
  aboutBody:
    'Focused on server architecture, automation, and applied intelligence. From legal metrology OCR and forensic verification to city-scale routing, I build software around real-world problems.',
  courseworkNote:
    'Core Focus: Database Systems (DBMS), Distributed APIs, Cloud Architecture, Applied Machine Learning, and DSA.',
  stats: [
    { value: '12', plus: false, caption: 'ORIGINAL BUILDS' },
    { value: '186', plus: true, caption: 'YEARLY CONTRIBUTIONS' },
  ],
  socials: {
    github: 'https://github.com/archit7-beep',
    linkedin: 'https://www.linkedin.com/in/archit-sali',
    leetcode: 'https://leetcode.com/u/archit_777/',
  },
  heroTags: [
    { label: 'Python & APIs', strip: '/assets/works/tag-strip-2.webp', ax: 14.7, ay: 54.6, sw: 175, tx: 47.5, pt: 12.5 },
    { label: 'AI / ML Systems', strip: '/assets/works/tag-strip-1.webp', ax: 30.5, ay: 75.1, sw: 170, tx: 49.4, pt: 36.4 },
    { label: 'Cloud & Data', strip: '/assets/works/tag-strip-4.webp', ax: 51.1, ay: 78.6, sw: 172, tx: 48.6, pt: 33.8 },
    { label: 'Full-Stack Web', strip: '/assets/works/tag-strip-3.webp', ax: 68.6, ay: 60.0, sw: 167, tx: 48.4, pt: 26.9 },
  ],
}

export const FEATURED_PROJECTS = [
  {
    id: 'packwise',
    title: 'PackWise',
    kind: 'AI Compliance · FastAPI · Next.js',
    icon: 'scan',
    trunkVariant: 'a',
    align: 'right',
    description:
      'AI-assisted Legal Metrology inspection platform using FastAPI, PaddleOCR, computer vision, and deterministic compliance rules across web and an Android companion.',
    tags: ['FastAPI', 'Python', 'PaddleOCR', 'TypeScript'],
    github: 'https://github.com/archit7-beep/PackWise',
    live: 'https://packwise5.netlify.app/',
    image: '/projects/packwise.webp',
    stars: 2,
  },
  {
    id: 'satyapraman',
    title: 'Satyapraman',
    kind: 'Forensic Suite · Vision · Next.js',
    icon: 'shield',
    trunkVariant: 'b',
    align: 'left',
    description:
      'Tamper-evident forensic drug colorimetry and chain-of-custody suite with CIE L*a*b* kinetic analysis, BSA § 63(4)(c) PDF dossiers, Next.js command portal, and StrongBox ECDSA sealing in Kotlin.',
    tags: ['OpenCV', 'Next.js', 'ECDSA', 'Kotlin'],
    github: 'https://github.com/archit7-beep/Satyapraman',
    live: 'https://satyapraman.vercel.app/',
    image: '/projects/satyapraman.webp',
    stars: 0,
  },
  {
    id: 'apx',
    title: 'APX',
    kind: 'E-Commerce Platform · Next.js 16',
    icon: 'cpu',
    trunkVariant: 'c',
    align: 'right',
    description:
      'Small-batch electronics storefront featuring a 4-step hardware selector quiz, JWT authentication, Razorpay checkout, order receipts, and WooCommerce REST sync.',
    tags: ['Next.js 16', 'JWT Auth', 'Razorpay', 'REST API'],
    github: 'https://github.com/archit7-beep/APX',
    live: 'https://apx-weld.vercel.app',
    image: '/projects/apx.webp',
    stars: 1,
  },
  {
    id: 'urbantis',
    title: 'URBANTIS',
    kind: 'Smart City Simulator · C++',
    icon: 'network',
    trunkVariant: 'a',
    align: 'left',
    description:
      'High-performance C++ cyber-physical smart-city simulator and command workstation featuring real-time graph routing, threat anomaly detection, and 0.42ms 108 emergency preemption.',
    tags: ['C++', 'Graph Algorithms', 'Telemetry', 'Simulation'],
    github: 'https://github.com/archit7-beep/URBANTIS',
    live: null,
    image: '/projects/urbantis.webp',
    stars: 0,
    blueprint: {
      code: 'SYS // 04',
      metricA: '108 CORRIDOR',
      metricB: 'GRAPH ROUTING',
      lines: [
        'node_dispatch(emergency_108) -> priority_preempt()',
        'anomaly_scan(traffic_mesh)   -> 0.42ms latency',
        'corridor_lock(sector_04)     -> ACTIVE',
      ],
    },
  },
]

export const ALL_REPOSITORIES = [
  {
    name: 'PackWise',
    description:
      'AI-assisted Legal Metrology inspection platform for packaged commodities and e-commerce listings (FastAPI, Next.js, Android).',
    language: 'TypeScript',
    stars: 2,
    topics: ['FastAPI', 'Next.js', 'PaddleOCR', 'Computer Vision', 'Kotlin'],
    github: 'https://github.com/archit7-beep/PackWise',
    live: 'https://packwise5.netlify.app/',
    image: '/projects/packwise.webp',
    updated: 'Dec 2026',
  },
  {
    name: 'Satyapraman',
    description:
      'Forensic field drug colorimetry and tamper-evident chain-of-custody suite with CIE L*a*b* kinetic analysis, StrongBox ECDSA sealing, and BSA § 63(4)(c) PDF dossiers.',
    language: 'Kotlin',
    stars: 0,
    topics: ['Kotlin', 'OpenCV', 'CameraX', 'Next.js', 'TypeScript'],
    github: 'https://github.com/archit7-beep/Satyapraman',
    live: 'https://satyapraman.vercel.app/',
    image: '/projects/satyapraman.webp',
    updated: 'Dec 2026',
  },
  {
    name: 'APX',
    description:
      'Small-batch electronics storefront with a 4-step hardware selector quiz, JWT auth, Razorpay checkout, order receipts, and WooCommerce REST sync.',
    language: 'TypeScript',
    stars: 1,
    topics: ['Next.js', 'React 19', 'Razorpay', 'Tailwind CSS'],
    github: 'https://github.com/archit7-beep/APX',
    live: 'https://apx-weld.vercel.app',
    image: '/projects/apx.webp',
    updated: 'Dec 2026',
  },
  {
    name: 'The-Ledgers-Sumer',
    description:
      'AI-powered fintech dashboard that automatically extracts and digitizes invoice data using Groq (Llama 3 Vision). Built with Next.js 16, Supabase, and Tailwind CSS.',
    language: 'TypeScript',
    stars: 0,
    topics: ['Next.js 16', 'Groq Vision', 'Supabase', 'Fintech'],
    github: 'https://github.com/archit7-beep/The-Ledgers-Sumer',
    live: 'https://the-ledgers-sumer.netlify.app/',
    image: '/projects/ledgers-sumer.webp',
    updated: 'Aug 2026',
  },
  {
    name: 'URBANTIS',
    description:
      'High-performance C++ cyber-physical smart city simulator and desktop command workstation with real-time traffic graph routing, anomaly detection, and 108 emergency preemption.',
    language: 'C++',
    stars: 0,
    topics: ['C++', 'Graph Algorithms', 'Cyber-Physical', 'Routing'],
    github: 'https://github.com/archit7-beep/URBANTIS',
    live: null,
    image: '/projects/urbantis.webp',
    updated: 'Dec 2026',
  },
  {
    name: 'Vigilo',
    description:
      'Resilience-aware humanitarian logistics engine for crisis-zone surplus routing, cold-chain preservation, and autonomous self-healing recovery across web, API, and Android courier apps.',
    language: 'Python',
    stars: 0,
    topics: ['Python', 'FastAPI', 'PostgreSQL', 'Supabase', 'Android'],
    github: 'https://github.com/archit7-beep/Vigilo',
    live: null,
    image: '/projects/vigilio.webp',
    updated: 'Dec 2026',
  },
  {
    name: 'Parkease',
    description:
      'Smart parking check-in and prepaid wallet prototype built with Flask, Firebase, and Stripe.',
    language: 'Python',
    stars: 0,
    topics: ['Python', 'Flask', 'Firebase', 'Stripe'],
    github: 'https://github.com/archit7-beep/Parkease',
    live: 'https://parkease-21eda.web.app/',
    image: '/projects/parkease.webp',
    updated: 'Dec 2026',
  },
  {
    name: 'AEC.CO',
    description:
      'Web platform for Amal Engineering Corporation — industrial air compressor manufacturing, authorized Janatics pneumatics, hydraulic systems, and 10,000+ OEM spares.',
    language: 'TypeScript',
    stars: 0,
    topics: ['React', 'TypeScript', 'Tailwind CSS', 'Industrial'],
    github: 'https://github.com/archit7-beep/AEC.CO',
    live: 'https://amalengg.com/',
    image: '/projects/aec.webp',
    updated: 'Nov 2026',
  },
  {
    name: 'Cafe-Prototype',
    description:
      'Luxe Brew — a luxury sommelier coffee storefront prototype featuring 147-frame 3D scroll sequences, Framer Motion micro-interactions, cart state, and a gold-on-obsidian palette in Next.js 15.',
    language: 'TypeScript',
    stars: 0,
    topics: ['Next.js 15', 'TypeScript', 'Framer Motion', 'Tailwind CSS'],
    github: 'https://github.com/archit7-beep/Cafe-Prototype',
    live: 'https://luxe-brew.vercel.app/',
    image: '/projects/cafe-prototype.webp',
    updated: 'Dec 2026',
  },
  {
    name: 'gaming-lounge',
    description:
      'Modern gaming lounge and esports arena frontend prototype featuring a sleek UI, interactive elements, and event showcases.',
    language: 'TypeScript',
    stars: 0,
    topics: ['TypeScript', 'Vite', 'CSS', 'Esports UI'],
    github: 'https://github.com/archit7-beep/gaming-lounge',
    live: 'https://gaming-cafe-porto.netlify.app',
    image: '/projects/gaming-lounge.webp',
    updated: 'Dec 2026',
  },
  {
    name: 'auto-rvsp',
    description:
      'Cross-platform Python automation tool that monitors upcoming events from selected Meetup.com groups, supports group joining, and automatically attempts to RSVP.',
    language: 'Python',
    stars: 0,
    topics: ['Python', 'CLI', 'Automation', 'Web Scraping'],
    github: 'https://github.com/archit7-beep/auto-rvsp',
    live: null,
    image: null,
    updated: 'Dec 2026',
  },
  {
    name: 'smart-parking',
    description:
      'Hackathon smart parking system recording vehicle entries, calculating parking revenue, storing in Firebase, syncing to Google Sheets, and visualizing insights in Looker Studio.',
    language: 'Python',
    stars: 0,
    topics: ['Python', 'Flask', 'Firebase', 'Looker Studio'],
    github: 'https://github.com/archit7-beep/smart-parking',
    live: null,
    image: null,
    updated: 'Jan 2026',
  },
]

export const SKILLS = [
  {
    title: 'Server & API Architecture',
    text: 'Designing clean REST services, validation layers, auth flows, payment webhooks, and resilient schemas with Python, FastAPI, Flask, PostgreSQL, Supabase, and Firebase.',
    cta: 'Explore Python Repos',
    filter: 'Python',
  },
  {
    title: 'Applied AI & Computer Vision',
    text: 'Building practical pipelines with OpenCV, PaddleOCR, NumPy, Pandas, and Llama 3 Vision — turning raw packaging images, receipts, and field scans into structured intelligence.',
    cta: 'See PackWise',
    href: 'https://github.com/archit7-beep/PackWise',
  },
  {
    title: 'Cloud & Systems Performance',
    text: 'Shipping cloud-ready deployments, low-latency C++ graph algorithms (URBANTIS), and cross-platform CLI automation tools built for stability under load.',
    cta: 'See URBANTIS',
    href: 'https://github.com/archit7-beep/URBANTIS',
  },
  {
    title: 'Web & Native Companions',
    text: 'Crafting Next.js, React, and TypeScript dashboards over backend services — while keeping Kotlin and CameraX handy whenever mobile hardware is part of the workflow.',
    cta: 'Explore Web Builds',
    filter: 'TypeScript',
  },
]

export const TECH_STACK = [
  { group: 'Backend & Cloud', items: ['Python', 'FastAPI', 'Flask', 'Cloud Services', 'PostgreSQL', 'Supabase'] },
  { group: 'AI / ML & Vision', items: ['NumPy', 'Pandas', 'OpenCV', 'PaddleOCR', 'Llama 3 Vision', 'Matplotlib'] },
  { group: 'Languages & Web', items: ['C++', 'C', 'TypeScript', 'Next.js', 'React', 'Kotlin'] },
]

export const TIMELINE = [
  {
    year: '2026',
    highlight: true,
    range: '2025 TO PRESENT',
    role: 'Applied AI, Cloud & Full-Stack Systems',
    description:
      'Shipped multi-platform builds including PackWise (Legal Metrology AI), Satyapraman (forensic colorimetry), Vigilo (crisis logistics engine), APX, and URBANTIS while pursuing B.E. in AI & ML at Modern College of Engineering, Pune.',
    badge: '12 original repositories · 186+ contributions in the last year',
  },
  {
    year: '2025',
    highlight: false,
    range: 'FOUNDATIONS',
    role: 'API Architecture, Algorithms & Hackathons',
    description:
      'Built backend prototypes like Smart Parking and Parkease (Flask, Firebase, Stripe), automated Python CLI tools (auto-rvsp), alongside core coursework in DBMS, DSA, and Mathematics for AI/ML.',
    badge: 'Modern College of Engineering · Pune, Maharashtra',
  },
]

export const PATH_MILESTONES = [
  {
    year: '2024',
    summary:
      'Started programming from the ground up with C and C++ — building core foundations in pointers, memory management, problem solving, and object-oriented structure.',
  },
  {
    year: '2025',
    summary:
      'Started B.E. / B.Tech in AI & ML at Modern College of Engineering, diving into Python, APIs, and core subjects including Mathematics, Physics, and Chemistry.',
  },
  {
    year: '2026',
    summary:
      'Expanded into backend engineering, cloud computing, AI & ML libraries, DSA, Fundamentals of AI, and national hackathons — shipping applied vision, forensic, and web software.',
  },
]

export const PROFILE_TOOLS = [
  {
    heading: 'CORE & CLOUD',
    text: 'Python, FastAPI, Flask, Cloud Computing, Docker, PostgreSQL, Supabase, Firebase, REST APIs',
  },
  {
    heading: 'AI / ML & DATA',
    text: 'NumPy, Pandas, Matplotlib, OpenCV, PaddleOCR, Fundamentals of AI, Llama 3 Vision (Groq)',
  },
  {
    heading: 'SYSTEMS & WEB',
    text: 'C++, C, Data Structures & Algorithms, Next.js 16, React 19, TypeScript, Kotlin (Android)',
  },
]

export const EDUCATION_HISTORY = [
  {
    eyebrow: 'B.E. / B.TECH · MODERN COLLEGE OF ENGINEERING',
    title: 'Artificial Intelligence & Machine Learning (AI & ML)',
    note: 'Currently pursuing undergraduate engineering in AIML — combining Mathematics, DSA, DBMS, Fundamentals of AI, and applied hackathon builds.',
  },
  {
    eyebrow: 'CLASS 12 · MAHALASAKNT COLLEGE',
    title: 'Higher Secondary Schooling (Class XII)',
    note: 'Completed 12th grade in Physics, Chemistry, and Mathematics prior to engineering.',
  },
  {
    eyebrow: 'CLASS 10 · JUDSON HIGH SCHOOL',
    title: 'Secondary Schooling (Class X)',
    note: 'Graduated 10th grade from Judson High School, building early analytical and computing interest.',
  },
]

export const SPOKEN_LANGUAGES =
  'Kannada (mother tongue) · English · Hindi · Marathi'

export const CREDENTIALS = [
  {
    id: 'flyrank-internship',
    title: 'Back-End AI Engineering Internship',
    issuer: 'FlyRank Corp.',
    date: 'Jul – Aug 2026',
    category: 'INTERNSHIP',
    pages: 2,
    isMultiPage: true,
    preview: '/certificates/previews/flyrank-internship-letter.webp',
    file: '/certificates/flyrank-internship-letter.pdf',
    note: 'Confirmed Back-End AI Engineering Intern crafting server-side retrieval pipelines, clean API contracts, structured LLM outputs, and evaluation harnesses.',
  },
  {
    id: 'eduskills-google-aiml',
    title: 'Google AI-ML Virtual Internship',
    issuer: 'AICTE · EduSkills',
    date: 'Nov 2026 – Jan 2027',
    category: 'INTERNSHIP',
    pages: 2,
    isMultiPage: true,
    preview: '/certificates/previews/eduskill-offer-letter.webp',
    file: '/certificates/eduskill-offer-letter.pdf',
    note: 'Selected for the 8-week AICTE–EduSkills cohort in Google AI-ML — pairing structured weekly evaluations with applied machine learning builds.',
  },
  {
    id: 'ibm-skillsbuild-ai',
    title: 'Guided AI Learning Experience',
    issuer: 'IBM SkillsBuild · Edunet',
    date: 'Aug 2026',
    category: 'CERTIFICATION',
    pages: 1,
    isMultiPage: false,
    preview: '/certificates/previews/ibm-skill-build.webp',
    file: '/certificates/ibm-skill-build.pdf',
    note: 'Completed Edunet University Engagements AI-2026–27 plan through IBM SkillsBuild — strengthening foundations in applied artificial intelligence.',
  },
  {
    id: 'webscape-coep',
    title: "WebScape · MindSpark'26",
    issuer: 'COEP Technological University',
    date: 'Oct 2026',
    category: 'COMPETITION',
    pages: 1,
    isMultiPage: false,
    preview: '/certificates/previews/webscape-coep.webp',
    file: '/certificates/webscape-coep.pdf',
    note: "Represented on the MindSpark'26 floor at COEP Technological University, Pune — shipping responsive UI architecture under competition pressure.",
  },
  {
    id: 'imace-hackathon',
    title: 'IMACE 2026 Open Innovation',
    issuer: 'GDGC · Modern College of Engg.',
    date: '2026',
    category: 'HACKATHON',
    pages: 1,
    isMultiPage: false,
    preview: '/certificates/previews/imace-hackhton.webp',
    file: '/certificates/imace-hackhton.pdf',
    note: 'Built end-to-end prototypes at IMACE 2026 hosted by Google Developers Group (PESMCE) — turning collaborative ideas into live software.',
  },
  {
    id: 'legacyx-hackathon',
    title: 'LegacyX Hackathon 2026',
    issuer: 'CoDE Club · IT & AIML Dept',
    date: '2026',
    category: 'HACKATHON',
    pages: 1,
    isMultiPage: false,
    preview: '/certificates/legacy-hackthon.png',
    file: '/certificates/legacy-hackthon.png',
    note: 'Honored by the Department of IT & AIML at PES Modern College of Engineering for teamwork, technical rigor, and hackathon execution.',
  },
  {
    id: 'vibe-a-thon-tenet',
    title: "Vibe-A-Thon · Team Claude's Plan",
    issuer: 'TENET · AISSMS IOIT Pune',
    date: '2026',
    category: 'HACKATHON',
    pages: 1,
    isMultiPage: false,
    preview: '/certificates/previews/vibe-a-thon.webp',
    file: '/certificates/vibe-a-thon.pdf',
    note: "Competed as Team Claude's Plan at AISSMS IOIT's Vibe-A-Thon, blending rapid AI-assisted engineering with expressive product craft.",
  },
  {
    id: 'disha-c-cpp',
    title: 'C & C++ Programming Honours',
    issuer: 'Disha Computer Institute',
    date: 'Mar 2024',
    category: 'FOUNDATION',
    pages: 1,
    isMultiPage: false,
    preview: '/certificates/previews/disha-c-c.webp',
    file: '/certificates/disha-c-c.pdf',
    note: 'Where the craft started — graduating with 87.5% overall mastery (95/100 in C++ and 80/100 in C) in 2024.',
  },
]
