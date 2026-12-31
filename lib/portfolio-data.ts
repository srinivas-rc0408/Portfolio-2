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
  /** Where the project sits on /projects: the six featured, then More work,
   *  then a compact archive table. */
  tier: "featured" | "more" | "archive";
  /** One shared, honest label. "Live" means a public demo (or, for the
   *  dotfiles, a setup in daily use); "Prototype" runs but has no public demo;
   *  "Research" is ongoing investigation; "Coursework" is college work.
   *  This replaces the old "active" badge, which every card claimed. */
  status: "Live" | "Prototype" | "Research" | "Coursework";
  /** Internal case-study page, when one exists. */
  caseStudy?: string;
  /** Optional prize badge. The award belongs to whoever won it — for
   *  AquaSentinel that is the RRCE team, not Srinivas. */
  award?: string;
}


export const projects: Project[] = [
  // ---- Featured, in order ------------------------------------------------
  {
    name: "Codebase Migration Agent",
    description:
      "Upgrades a Python codebase across a breaking API change, runs the tests in a Docker sandbox and repairs its own mistakes. All 5 benchmark tasks pass with the deterministic corrector; without the repair loop, 3 fail. It handles one migration so far: datetime.utcnow(). B.Tech major project (team), REVA University.",
    imageUrl: "/images/projects/codebase-migration.svg",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Code-Base-Version-Migration-and-Refactoring-agent",
    tech: ["Python", "LangGraph", "libcst", "networkx", "Docker", "pytest"],
    tier: "featured",
    status: "Research",
  },
  {
    name: "comb-llm: I fine-tuned a 3.8B model, then tested whether it helped",
    description:
      "Fine-tuned Phi-4-mini to turn plain commands into JSON for a terminal agent, on a 4 GB GPU. A JSON schema took the base model from 26/41 to 36/41. My fine-tune added one more (37/41), which is not a measurable difference. I now recommend the simpler setup.",
    imageUrl: "/images/projects/comb-llm.svg",
    liveUrl: "#",
    githubUrl: "", // the code is not public — the card shows no code link
    tech: ["Python", "Phi-4-mini", "QLoRA", "Unsloth", "Ollama", "JSON Schema"],
    tier: "featured",
    status: "Research",
    caseStudy: "/projects/comb-llm",
  },
  {
    name: "AEGIS",
    description:
      "Offline assistant that answers refinery operators' questions from safety documents, on a 4 GB laptop GPU. Safety limits are checked by code, not by the AI. Hackathon prototype, built with Team Alpha for Smart India Hackathon 2026.",
    imageUrl: "/images/projects/aegis.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/aegis",
    tech: ["Python", "LangGraph", "Ollama", "Qwen2.5", "FAISS", "BM25", "Docker", "Streamlit"],
    tier: "featured",
    status: "Prototype",
  },
  {
    name: "AquaSentinel",
    description:
      "The web control room for a student team's underwater inspection robot. I built the web software; the team at RRCE Bengaluru built the robot and won first prize with it at INNOVEX 2026. It connects to an ESP32-CAM, finds defects in images with Gemini, plans routes and exports PDF reports. Sensor readings in the public demo are simulated.",
    imageUrl: "/images/projects/aquasentinel.jpg",
    liveUrl: "https://aqua-wheat.vercel.app",
    githubUrl: "https://github.com/srinivas-rc0408/aquasentinel",
    tech: ["React 19", "TypeScript", "Express", "PostgreSQL", "Gemini 2.5 Flash", "ESP32-CAM", "Leaflet", "Three.js"],
    tier: "featured",
    status: "Live",
    award: "First prize, INNOVEX 2026, RRCE Bengaluru",
  },
  {
    name: "JobHunter",
    description:
      "Scans 30+ job sources, ranks jobs against one resume and answers questions on Telegram with citations. Answer accuracy rose from 40% to 86.7% on a 30-question test. A human always presses Submit.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Hunter",
    tech: ["Python", "SQLite", "Telegram Bot API", "Playwright", "GitHub Actions"],
    tier: "featured",
    status: "Prototype",
  },
  {
    name: "niri voice agent",
    description:
      "Controls a Linux desktop by voice, with all AI running locally. 120 of 136 everyday requests need no AI model. The parts that listen and think cannot open my documents. Uses niri-computer-use for clicks and typing.",
    imageUrl: "/images/projects/niri-voice-agent.png",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/niri-voice-agent",
    tech: ["Python", "Ollama", "sherpa-onnx", "RapidOCR", "GTK 3", "Landlock"],
    tier: "featured",
    status: "Prototype",
  },

  // ---- More work ---------------------------------------------------------
  {
    name: "Geo Measure",
    description:
      "Upload a map file and get the true area and length of every feature. Each result is checked by a second method. 122 backend tests, 94% coverage. Hosted on a free tier, so the first load can take a minute.",
    imageUrl: "/images/projects/geo-measure.webp",
    liveUrl: "https://geo-measure.onrender.com",
    githubUrl: "https://github.com/srinivas-rc0408/geospatial-measurement-api",
    tech: ["Python", "FastAPI", "React", "PostgreSQL", "Docker"],
    tier: "more",
    status: "Live",
  },
  {
    name: "ArchAgent",
    description:
      "Turns a building brief into images, a 3D view and an itemised cost estimate in rupees.",
    imageUrl: "",
    liveUrl: "https://arch-agent-lovat.vercel.app",
    githubUrl: "https://github.com/srinivas-rc0408/archagent",
    tech: ["React", "TypeScript", "Google Gemini", "Hugging Face FLUX", "Three.js"],
    tier: "more",
    status: "Live",
  },
  {
    name: "Linux desktop",
    description:
      "My Arch Linux and niri setup. I traced random freezes to the Wi-Fi driver and fixed them. Idle battery draw later fell from 36.6 W to 20.8 W.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/dotfiles",
    tech: ["Arch Linux", "niri", "Python", "fish"],
    tier: "more",
    status: "Live",
  },
  {
    name: "Debug.ext",
    description:
      "Chrome extension that catches browser errors, ranks them P0 to P3 and suggests a fix. Uses three AI models through NVIDIA's API.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Debug.ext",
    tech: ["Chrome Extension", "FastAPI", "Python", "Streamlit", "SQLite"],
    tier: "more",
    status: "Prototype",
  },
  {
    name: "AI Travel Planner",
    description:
      "College mini project (team). Extends an open-source trip planner by oykuky (github.com/oykuky/Full-Stack-AI-Trip-Planner) with a live map, weather, a mood board and budget pages.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/AI-travel-planner-final",
    tech: ["React", "Vite", "Google Gemini", "Firebase", "Leaflet"],
    tier: "more",
    status: "Coursework",
  },
  {
    name: "Bangalore Smart-Toll System",
    description:
      "Calculates tolls by vehicle type, stores transactions and exports PDF reports for admins.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Toll-Check-",
    tech: ["React", "TypeScript", "Express", "MongoDB"],
    tier: "more",
    status: "Prototype",
  },
  {
    name: "Flappy Duck",
    description:
      "A browser game with an autopilot that plays by itself using a PID controller.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Flappy-Duck--AI-mode",
    tech: ["JavaScript", "Canvas", "PID Control"],
    tier: "more",
    status: "Prototype",
  },

  // ---- Archive: one honest line each, no images --------------------------
  {
    name: "Health Risk MLOps",
    description: "Five models trained on synthetic data.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/health-risk-mlops",
    tech: ["Python", "FastAPI", "MLflow"],
    tier: "archive",
    status: "Coursework",
  },
  {
    name: "Bank Churn UI",
    description: "Dashboard with simulated scores.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/bank-churn-ui",
    tech: ["React", "TypeScript", "Convex"],
    tier: "archive",
    status: "Coursework",
  },
  {
    name: "Language Detector",
    description: "Small Gemini API demo.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Language-Detector",
    tech: ["TypeScript", "React", "Google Gemini"],
    tier: "archive",
    status: "Coursework",
  },
  {
    name: "Mini Translator",
    description: "Translation web app.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Mini-Translator-",
    tech: ["JavaScript", "Web"],
    tier: "archive",
    status: "Coursework",
  },
  {
    name: "Managing AD Channels",
    description: "Predicts the best ad channel from generated data.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/Managing-AD-channels-",
    tech: ["Python", "Scikit-learn"],
    tier: "archive",
    status: "Coursework",
  },
  {
    name: "Billing System",
    description: "Java console app.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/billing-project-java",
    tech: ["Java", "OOP"],
    tier: "archive",
    status: "Coursework",
  },
  {
    name: "Notes Sharing Platform",
    description: "Next.js notes app.",
    imageUrl: "",
    liveUrl: "#",
    githubUrl: "https://github.com/srinivas-rc0408/notesharring-platform2",
    tech: ["Next.js", "TypeScript"],
    tier: "archive",
    status: "Coursework",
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
    "QLoRA fine-tuning",
    "JSON-schema constrained output",
    "LLM evaluation",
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
    href: "https://www.linkedin.com/in/srinivas-r-c-169406294",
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
  { name: "LinkedIn", href: "https://www.linkedin.com/in/srinivas-r-c-169406294" },
  { name: "Email", href: `mailto:${CONTACT_EMAIL}` },
  { name: "Instagram", href: "https://www.instagram.com/ntg_much_69" },
  { name: "Steam", href: "https://steamcommunity.com/profiles/76561199545795989/" },
] as const;
