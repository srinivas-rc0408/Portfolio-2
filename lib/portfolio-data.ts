// Single source of truth for portfolio content.
//
// Each section is rendered twice — once as a static, SEO-friendly page under
// `app/*/page.tsx` and once as an interactive pane under
// `components/TerminalComp/*`. The two renderings differ on purpose, but the
// underlying data must not. Both sides import from here so the lists stay in
// lock-step (they had already drifted before this was centralized).

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export interface Project {
  name: string;
  description: string;
  imageUrl: string;
  liveUrl: string;
  githubUrl: string;
  tech: string[];
}

export const projects: Project[] = [
  {
    name: "AEGIS — Air-Gapped Agentic AI Workbench",
    description:
      "An offline agentic AI workbench that answers an operator's questions from plant safety documents with no internet, on a 4 GB laptop GPU. Built as a hackathon prototype for one refinery problem statement. A LangGraph state machine with a bounded retry loop plans the job, then runs it end to end locally: a vision model reads P&IDs, gauges and scans; hybrid FAISS + BM25 retrieval grounds every answer in the plant's own SOPs (dense search alone misses exact IDs like SOP-MNT-402 — BM25 catches them); safety arithmetic is evaluated in a network-disabled Docker sandbox so numbers are computed, never hallucinated; a deterministic rule engine — not the LLM — judges safety thresholds; and the agent self-critiques before answering. Every step is SHA-256 hash-chained into a tamper-evident audit log, and safety-critical findings are gated behind a named human sign-off. Open-weight models via Ollama (Qwen2.5 for reasoning, Qwen2.5-VL for vision, nomic-embed-text for retrieval) run a 7B model on a single 4 GB laptop GPU. Telemetry is force-disabled at import, the UI binds to localhost only, and a live self-audit proves the sole network call ever made is to the local model server. Built with Team Alpha for Smart India Hackathon 2026 (PS SIH26117). It is a prototype, not deployed anywhere: 10-60 s per query, single user, and it needs internet once to pull about 8 GB of models.",
    imageUrl: "/images/projects/aegis.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/aegis",
    tech: ["Python", "LangGraph", "Ollama", "Qwen2.5", "Qwen2.5-VL", "FAISS", "BM25", "Docker", "Streamlit"],
  },
  {
    name: "Codebase-Wide Version Migration and Refactoring Agent",
    description:
      "An autonomous LLM agent that upgrades whole codebases across breaking library-version changes. It maps each codebase with AST-based static analysis and a dependency graph, then runs a plan, edit, test, and self-correct loop inside a Docker sandbox, producing a patch and an audit log for every change. Deliverables include a benchmark report and a research paper. Built as my B.Tech major project at the Center for AI and ML (CAIML), REVA University.",
    imageUrl: "/images/logo.jpg",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Code-Base-Version-Migration-and-Refactoring-agent",
    tech: ["Python", "LLM Agents", "AST", "Static Analysis", "Dependency Graph", "Docker"],
  },
  {
    name: "ArchAgent — AI Architectural Design Platform",
    description:
      "An AI platform that turns text design briefs into 3D renders, panoramic views, and itemised cost estimates through a 4-stage Google Gemini prompt-chaining pipeline. Combines two AI models — Gemini for design reasoning and Hugging Face FLUX for image generation — with an interactive Three.js 3D viewer, plus Supabase login and project storage. Fixed inaccurate cost estimates (LLM hallucinations) using few-shot prompting with real INR price examples, and added 1-click PDF report export with jsPDF. Turns a plain-language building brief into 3D panoramic renders and an itemised INR cost estimate in under 60 seconds.",
    imageUrl: "/images/projects/archagent.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/archagent",
    tech: ["React", "TypeScript", "Google Gemini", "Hugging Face FLUX", "Three.js", "Supabase", "jsPDF"],
  },
  {
    name: "AquaSentinel — Underwater Inspection Robot Platform",
    description:
      "The web control room for a student team's underwater inspection robot. I built the web software; the team at RRCE (RajaRajeswari College of Engineering), Bengaluru designed and built the robot, and won first prize with it at INNOVEX 2026, RRCE's project exhibition, on 3 November 2026. The dashboard links to an ESP32-CAM for a connection test, a live video proxy and snapshots, and the proxy accepts only private network addresses so it cannot be used to reach other servers. Gemini 2.5 Flash inspects captured images for cracks, corrosion, algae and leaks and suggests a fix in English and Kannada. Also a map route planner, mission controls, an interactive 3D model of the robot, saved inspection history and PDF reports. In the public demo, sensor readings are simulated, and Gemini does the detection — it is not a custom-trained model.",
    imageUrl: "/images/projects/aquasentinel.jpg",
    liveUrl: "https://aqua-wheat.vercel.app",
    githubUrl: "https://github.com/srinivas-rc0408/aquasentinel",
    tech: ["React 19", "TypeScript", "Vite", "Node.js", "Express", "PostgreSQL (Neon)", "Computer Vision", "Leaflet"],
  },
  {
    name: "Geo Measure — Geospatial File Measurement API",
    description:
      "A REST API that accepts Shapefile (.zip) and KML uploads, extracts each feature's geometry, CRS, and properties, and returns the area of polygons and the length of lines. Every feature is reprojected to its local UTM zone before measuring and cross-checked against a geodesic calculation, flagging gaps above 0.5%; naive Web Mercator overstates area by 5.8% near Bengaluru. The frontend and API ship as a single Docker image on Render, with measurement history in PostgreSQL managed through Alembic migrations.",
    imageUrl: "/images/logo.jpg",
    liveUrl: "https://geo-measure.onrender.com",
    githubUrl: "https://github.com/srinivas-rc0408/geospatial-measurement-api",
    tech: ["Python", "FastAPI", "React", "PostgreSQL (Neon)", "Alembic", "Docker", "Render"],
  },
  {
    name: "Debug.ext — Autonomous AI Bug Triage",
    description:
      "A full-stack AI bug-triage ecosystem that bridges QA and engineering. A Manifest V3 Chrome extension intercepts runtime errors, console exceptions and network failures from the browser and streams them to a FastAPI gateway, which uses Anthropic Claude's Tool-Use (with Pydantic schemas) to deterministically classify each bug into 6 categories, assign a P0–P3 severity, identify the root cause, and write a verified code patch. Results render live in a dark-mode Streamlit dashboard with interactive Plotly telemetry, multi-format log ingestion (.csv/.json/.log/.txt), and 1-click PDF reports (fpdf2) — all containerized with Docker Compose.",
    imageUrl: "/images/projects/debug-ext.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408",
    tech: [
      "Chrome Extension (MV3)",
      "FastAPI",
      "Python",
      "Anthropic Claude",
      "Pydantic",
      "Streamlit",
      "Plotly",
      "Pandas",
      "SQLite",
      "Docker",
    ],
  },
  {
    name: "AI Travel Planner",
    description:
      "A full-stack travel agent that generates personalized, day-by-day itineraries with Google Gemini. Smart destination autocomplete via the Places API, live interactive Leaflet maps with routed paths, Google OAuth login, and trips persisted to a personal dashboard on Firebase Firestore.",
    imageUrl: "/images/projects/ai-travel-planner.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/AI-travel-planner-final",
    tech: ["React", "Vite", "Firebase Firestore", "Google Gemini", "Google Places API", "React Leaflet"],
  },
  {
    name: "Health Risk MLOps",
    description:
      "An end-to-end MLOps pipeline that fully automates training, evaluation, and production deployment of health-risk prediction models. Integrated MLflow for strict model versioning and continuous performance monitoring, and designed 4 reproducible, modular pipeline stages for clean preprocessing, feature tracking, and standardised evaluation.",
    imageUrl: "/images/projects/health-risk-mlops.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/health-risk-mlops",
    tech: ["Python", "Scikit-learn", "MLflow", "MLOps", "Git"],
  },
  {
    name: "Bank Churn Prediction System",
    description:
      "A churn-prediction system reaching 85%+ classification accuracy on structured banking datasets using Random Forest. Executed advanced data preprocessing and automated feature engineering to optimise metrics and resolve class imbalance, with an interactive low-latency Streamlit frontend delivering real-time churn probability scores to end-users.",
    imageUrl: "/images/projects/bank-churn-ui.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/bank-churn-ui",
    tech: ["Python", "Scikit-learn", "Random Forest", "Feature Engineering", "Streamlit"],
  },
  {
    name: "Bangalore Smart-Toll System",
    description:
      "A full-stack toll management platform with authenticated user and admin flows, live vehicle-class fare calculation, MongoDB-backed transaction history, real-time fleet analytics, and 7-day PDF audit report exports.",
    imageUrl: "/images/projects/toll-check.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Toll-Check-",
    tech: ["React", "TypeScript", "Express", "MongoDB Atlas", "Zustand", "jsPDF"],
  },
  {
    name: "NLP Language Detector & Translator",
    description:
      "An NLP web-application pipeline built with Scikit-learn to classify and process multilingual text. Developed efficient text preprocessing and translation workflows that extract key semantic features across multiple target languages, with tokenisation routines optimised for low-latency real-time inference.",
    imageUrl: "/images/projects/language-detector.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Language-Detector",
    tech: ["Python", "NLP", "Scikit-learn"],
  },
  {
    name: "Mini Translator",
    description:
      "A lightweight, high-performance web translator with instant translation across multiple languages, automatic source-language detection, and one-click clipboard integration in a minimalist responsive UI.",
    imageUrl: "/images/projects/mini-translator.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Mini-Translator-",
    tech: ["TypeScript", "NLP", "Translation API"],
  },
  {
    name: "Managing AD Channels",
    description:
      "An NLP/ML project that models advertising-channel performance: dataset generation, model training, and a prediction app for choosing the best-performing ad channel from campaign data.",
    imageUrl: "/images/projects/ad-channels.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Managing-AD-channels-",
    tech: ["Python", "Machine Learning", "NLP", "pandas"],
  },
  {
    name: "AI Finance Assistant",
    description:
      "A personal-finance assistant built on Next.js with 3 modules — dashboard, portfolio, and transactions — that answers finance questions using prompt-engineered LLM responses. Backed by a relational Prisma database with 5+ models (accounts, transactions, stocks, portfolios) served through dedicated REST API endpoints, with Inngest serverless functions running background jobs so the dashboard stays responsive under load.",
    imageUrl: "/images/projects/ai-finance.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/AI-Finance-Assistant",
    tech: ["Next.js", "React", "Prisma", "Inngest", "Tailwind CSS"],
  },
  {
    name: "Flappy Duck — AI Mode",
    description:
      "A 2D game engine with an autonomous PID-controlled AI autopilot, 7 characters with unique physics profiles, procedural weather and dynamic biomes, and oscillating obstacles across 5 difficulty phases — zero external dependencies, pure ES6.",
    imageUrl: "/images/projects/flappy-duck.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Flappy-Duck--AI-mode",
    tech: ["JavaScript (ES6)", "Canvas", "Game AI", "PID Control"],
  },
  {
    name: "Billing System (Java)",
    description:
      "A console-based billing application built on core Java and OOP principles: item entry with price and quantity, automatic total calculation, and structured bill generation.",
    imageUrl: "/images/projects/billing-java.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/billing-project-java",
    tech: ["Java", "OOP"],
  },
  {
    name: "Notes Sharing Platform",
    description:
      "A collaborative notes platform built on Next.js 14's App Router. Users create, edit, and share notes with real-time collaboration and per-note permission management, secured with OTP authentication. Zustand drives global state and the responsive UI is composed from a modular component and hooks architecture.",
    imageUrl: "/images/logo.jpg",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/notesharring-platform2",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Zustand", "Axios"],
  },
];

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------

export interface SkillsCategory {
  languages: string[];
  ai_ml: string[];
  frameworks: string[];
  tools: string[];
  linux: string[];
}

export const skills: SkillsCategory = {
  languages: ["Python", "Java", "C", "C++", "JavaScript", "TypeScript", "SQL", "Bash"],
  ai_ml: [
    "Deep Learning",
    "NLP",
    "Computer Vision",
    "Agentic AI",
    "LLMs",
    "RAG",
    "LangGraph",
    "Prompt Engineering",
    "Hybrid Retrieval (FAISS, BM25)",
    "Vector Search",
    "Ollama",
    "Google Gemini API",
    "Hugging Face",
    "Scikit-learn",
    "TensorFlow",
    "Pandas",
    "NumPy",
    "MLOps",
  ],
  frameworks: [
    "FastAPI",
    "Node.js",
    "Express",
    "React",
    "Next.js",
    "Vite",
    "Tailwind CSS",
    "Three.js",
    "Streamlit",
  ],
  tools: [
    "Git",
    "GitHub",
    "GitHub Actions (CI/CD)",
    "Docker",
    "VS Code",
    "Jupyter Notebook",
    "PostgreSQL",
    "MongoDB",
    "SQLite",
    "Supabase",
    "Firebase",
    "Render",
    "Vercel",
    "Neon",
  ],
  // Arch-family is home base.
  linux: ["Arch Linux", "CachyOS", "Fedora", "Pop!_OS"],
};

// Faux shell command shown above each skill category.
export const skillCommands: Record<keyof SkillsCategory, string> = {
  languages: "ls -la /skills/languages/",
  ai_ml: "python -m pip list | grep ai",
  frameworks: "cat /skills/frameworks/stack.txt",
  tools: "which --all tools",
  linux: "cat /etc/os-release && lsblk",
};

// ---------------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------------

export const CONTACT_EMAIL = "srinivasrc0408@gmail.com";
export const CONTACT_PHONE = "+91 72049 54568";
export const CONTACT_LOCATION = "Bengaluru, Karnataka, India";
export const RESUME_URL = "/srinivas-rc-resume.pdf";

// Feedback button → opens the user's mail app, pre-addressed to Srinivas with
// a subject and a prompt-filled body.
export const FEEDBACK_EMAIL = CONTACT_EMAIL;
export const FEEDBACK_SUBJECT = "Feedback abt Terminal Portfolio";
export const FEEDBACK_BODY = `Hi Srinivas,

Name:
Changes / suggestions you'd like:
Any errors or glitches faced:
Overall experience:

`;

// Icon rendering differs between the static page and the terminal pane, so each
// side keys its own icon set off `name`; only the link metadata lives here.
export interface SocialLinkData {
  name: string;
  href: string;
  color: string;
}

export const socialLinks: SocialLinkData[] = [
  { name: "GitHub", href: "https://github.com/srinivas-rc0408", color: "#a78bfa" },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/srinivas-r-c",
    color: "#38bdf8",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/ntg_much_69",
    color: "#f472b6",
  },
  {
    name: "Instagram (Personal)",
    href: "https://www.instagram.com/superior__src",
    color: "#f472b6",
  },
  {
    name: "Steam",
    href: "https://steamcommunity.com/profiles/76561199545795989/",
    color: "#60a5fa",
  },
];

// Compact set for the left-panel footer (one Instagram, plus a direct email).
export const footerLinks = [
  { name: "GitHub", href: "https://github.com/srinivas-rc0408" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/srinivas-r-c" },
  { name: "Email", href: `mailto:${CONTACT_EMAIL}` },
  { name: "Instagram", href: "https://www.instagram.com/ntg_much_69" },
  { name: "Steam", href: "https://steamcommunity.com/profiles/76561199545795989/" },
] as const;
