"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Eraser } from "lucide-react";
import LiveStatus from "@/components/LiveStatus";
import "@/public/css/TerminalComp.css";
import { SoundEngine } from "@/lib/sound";
import { useEventCallback } from "@/lib/useEventCallback";

import About from "./TerminalComp/About";
import Projects from "./TerminalComp/Projects";
import Skills from "./TerminalComp/Skills";
import Contact from "./TerminalComp/Contact";
import Experience from "./TerminalComp/Experience";
import Focus from "./TerminalComp/Focus";
import CmsSectionOutput from "./TerminalComp/CmsSection";
import JerryChat from "./JerryChat";
import type { CmsSection } from "@/lib/cms";
import { docUrl, PRIVATE_RESOURCE } from "@/lib/cms";
import {
  HOME_DIR,
  FILE_CONTENTS,
  formatLsLong,
  MAN_PAGES,
  getNeofetchData,
} from "./TerminalComp/commands/virtualFs";

// Type definitions
interface PromptProps {
  user: string;
  host: string;
}

interface OutputLineProps {
  children: React.ReactNode;
}

interface HistoryLine {
  type: "prompt" | "output";
  command?: string;
  content?: React.ReactNode | string;
}

interface HelpEntry {
  command: string;
  description: string;
}

interface HelpGroup {
  icon: string;
  title: string;
  /** Full Tailwind class so the JIT compiler sees it. */
  accent: string;
  entries: HelpEntry[];
}

interface TerminalProps {
  onFirstCommand?: () => void;
  /** Fired on `clear` — lets the shell restore the identity pane on mobile. */
  onClear?: () => void;
  /** Restore the identity pane on mobile WITHOUT clearing the history. */
  onShowIdentity?: () => void;
  /** Deep-link from /?section=about */
  initialSection?: string | null;
  /** Deep-link from /?cmd=help */
  initialCommand?: string | null;
}

// ============ Matrix Rain Easter Egg ============
// Self-contained canvas-based Matrix digital rain.
// Runs for `duration` ms then calls `onDone`.
const MatrixRainOutput: React.FC<{ onDone: () => void; duration?: number }> = ({
  onDone,
  duration = 3000,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const doneRef = useRef(false);
  // Stable identity for the animation effect below, forwarding to the latest
  // prop (`afterMatrix` is re-created on each call, so pinning it would stale).
  const stableDone = useEventCallback(onDone);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.offsetWidth || 560;
    const H = 120;
    canvas.width = W;
    canvas.height = H;

    const fontSize = 13;
    const cols = Math.floor(W / fontSize);
    const drops = Array<number>(cols).fill(1);
    const chars = "01アイウエオカキクケコサシスセソタチツテトナニヌネノ";

    const draw = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
      ctx.fillRect(0, 0, W, H);
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < cols; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const bright = Math.random() > 0.92;
        ctx.fillStyle = bright ? "#ffffff" : "#00ff41";
        ctx.shadowBlur = bright ? 8 : 0;
        ctx.shadowColor = "#00ff41";
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > H && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);

    const timer = window.setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        cancelAnimationFrame(rafRef.current);
        stableDone();
      }
    }, duration);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(timer);
    };
  }, [duration, stableDone]);

  return (
    <div className="my-1 overflow-hidden rounded-md border border-[#00ff41]/30 bg-black">
      <div className="flex items-center gap-2 border-b border-[#00ff41]/20 px-3 py-1">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00ff41]" />
        <span className="font-mono text-[10px] tracking-widest text-[#00ff41]/70">
          TERMINAL BOOT SEQUENCE
        </span>
      </div>
      <canvas
        ref={canvasRef}
        className="block w-full"
        style={{ height: 120 }}
        aria-label="Matrix rain animation"
        aria-hidden
      />
    </div>
  );
};

// ============ Typewriter Text Component ============
const TypewriterText: React.FC<{ text: string; speed?: number; onComplete?: () => void }> = ({ text, speed = 20, onComplete }) => {
  const [displayedText, setDisplayedText] = useState<string>("");
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[currentIndex]);
        setCurrentIndex((prev) => prev + 1);
      }, speed);
      return () => clearTimeout(timeout);
    } else if (currentIndex === text.length && onComplete) {
      onComplete();
    }
  }, [currentIndex, text, speed, onComplete]);

  return (
    <>
      {displayedText}
      {currentIndex < text.length && (
        <span className="animate-pulse text-white">|</span>
      )}
    </>
  );
};

// Neofetch-style output: responsive two-column layout (logo left, info right)
const Neofetch: React.FC<{ user: string; host: string }> = ({ user, host }) => {
  const d = getNeofetchData(user, host);
  return (
    <div className="neofetch">
      <div className="neofetch-art">
        <pre className="neofetch-logo" aria-hidden="true">
{["  .--------------.",
  "  |  portfolio   |",
  "  |   terminal   |",
  "  '--------------'",
  "         |",
  "    .----+----.",
  "    |  ~ $     |",
  "    '----------'"].join("\n")}
        </pre>
      </div>
      <div className="neofetch-info">
        <div className="neofetch-user">{d.user}</div>
        <div className="neofetch-divider">───────────────</div>
        <dl className="neofetch-rows">
          <div className="neofetch-row">
            <dt>OS:</dt>
            <dd>{d.os}</dd>
          </div>
          <div className="neofetch-row">
            <dt>Host:</dt>
            <dd>{d.host}</dd>
          </div>
          <div className="neofetch-row">
            <dt>Kernel:</dt>
            <dd>{d.kernel}</dd>
          </div>
          <div className="neofetch-row">
            <dt>Uptime:</dt>
            <dd>{d.uptime}</dd>
          </div>
          <div className="neofetch-row">
            <dt>Shell:</dt>
            <dd>{d.shell}</dd>
          </div>
          <div className="neofetch-row">
            <dt>Theme:</dt>
            <dd>{d.theme}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

// Rendered once per history line, so memoized to skip re-rendering unchanged
// lines whenever the terminal re-renders (e.g. on every keystroke).
const Prompt: React.FC<PromptProps & { cwd?: string }> = React.memo(({ user, host, cwd = "~" }) => (
  <span
    className="terminal-prompt"
    aria-label={`Command prompt for ${user} at ${host}`}
  >
    <span className="prompt-user">
      {user}@{host}
    </span>
    <span className="prompt-separator">:</span>
    <span className="prompt-directory">{cwd === "~" ? "~" : cwd}</span>
    <span className="prompt-symbol"># </span>
  </span>
));
Prompt.displayName = "Prompt";

const OutputLine: React.FC<OutputLineProps> = React.memo(({ children }) => (
  <div className="output-line">{children}</div>
));
OutputLine.displayName = "OutputLine";

// Static data moved outside components to avoid dependency issues
const HELP_GROUPS: HelpGroup[] = [
  {
    icon: "\u{1F4C1}",
    title: "PORTFOLIO",
    accent: "text-white",
    entries: [
      { command: "about", description: "About me — plus this portfolio's build info." },
      { command: "focus", description: "What I'm building right now." },
      { command: "projects", description: "View my recent AI and Web projects." },
      { command: "skills", description: "See my technical stack." },
      { command: "experience", description: "View my professional experience." },
      { command: "education", description: "View my academic background." },
      { command: "certificates", description: "View my certifications." },
      { command: "contact", description: "Get my contact information." },
      { command: "resume", description: "View or download my resume." },
    ],
  },
  {
    icon: "\u{1F9E0}",
    title: "AI & INTERACTIVE",
    accent: "text-white",
    entries: [
      { command: "jerry", description: "Open the interactive AI chat interface." },
      { command: "play archman", description: "Play the terminal-based Arch-Man game." },
      { command: "play flappy-duck", description: "Launch the autonomous PID-controlled Flappy Duck." },
      { command: "hire", description: "The recruiter's fast track. 😎" },
      { command: "theme", description: "Show the current accent color." },
    ],
  },
  {
    icon: "\u2699\uFE0F",
    title: "SYSTEM",
    accent: "text-white",
    entries: [
      { command: "help", description: "Display this help message." },
      { command: "clear", description: "Clear the terminal screen." },
      { command: "history", description: "List recent commands." },
      { command: "neofetch", description: "Display system info and my ASCII logo." },
      { command: "whoami", description: "Print current user." },
      { command: "signin", description: "Open the secure sign-in gate (admin only)." },
    ],
  },
];


const WELCOME_LINES: string[] = [
  "Hi, I'm Srinivas R C, an AI/ML Engineer.",
  "Welcome to my interactive portfolio terminal!",
  "Type 'help' or 'ls' for commands. Use 'cd <name>' to open sections (e.g. cd about, cd projects, cd education).",
];

/**
 * Proof above the fold. A recruiter landing on the terminal saw a prompt and
 * had to know what to type; these three lines put a real result and a link in
 * front of them without any typing.
 */
const Highlights: React.FC<{ onOpen: (slug: string) => void }> = ({ onOpen }) => (
  <div className="mt-2">
    <div className="font-mono text-[13px] text-gray-400">
      <span style={{ color: "var(--theme-accent)" }}>$</span> cat highlights.txt
    </div>
    <p className="mt-1 font-mono text-[13px] text-zinc-200">
      I build AI agents that run on small, local hardware, and I test whether
      they actually work.
    </p>
    <ul className="mt-2 space-y-1 font-mono text-[13px] text-zinc-300">
      {[
        {
          name: "Codebase Migration Agent",
          result: "5 of 5 benchmark tasks pass with the deterministic corrector",
        },
        {
          name: "comb-llm",
          result: "a JSON schema took the base model 26/41 → 36/41; the fine-tune added one more",
        },
        {
          name: "AEGIS",
          result: "answers refinery safety documents offline on a 4 GB laptop GPU",
        },
      ].map((h) => (
        <li key={h.name} className="flex flex-wrap items-baseline gap-x-2">
          <span style={{ color: "var(--theme-accent)" }} aria-hidden>
            →
          </span>
          <button
            type="button"
            onClick={() => onOpen("projects")}
            className="font-semibold text-white underline decoration-dotted underline-offset-2 hover:text-[var(--theme-accent)]"
          >
            {h.name}
          </button>
          <span className="text-gray-400">— {h.result}</span>
        </li>
      ))}
    </ul>
  </div>
);

// Final welcome line — `jerry` in the theme accent, bolded to fix his identity.
const JerryHint: React.FC = () => (
  <span>
    &gt; Type{" "}
    <span className="font-bold" style={{ color: "var(--theme-accent)" }}>
      &apos;jerry&apos;
    </span>{" "}
    to open the interactive AI Chat Interface and speak with my personal
    assistant.
  </span>
);

// Tab completion: full-line completions (for backward compatibility)
const TAB_COMPLETIONS: string[] = [
  "help",
  "about",
  "about-portfolio",
  "focus",
  "projects",
  "skills",
  "experience",
  "education",
  "certificates",
  "contact",
  "resume",
  "cv",
  "connect",
  "achievements",
  "jerry",
  "play archman",
  "play flappy-duck",
  "archagent",
  "admin",
  "signin",
  "login",
  "clear",
  "history",
  "neofetch",
  "whoami",
  "ls",
  "ls -la",
  "cd about",
  "cd projects",
  "cd skills",
  "cd experience",
  "cd education",
  "cd certificates",
  "cd contact",
  "cd welcome",
  "cat README",
  "man",
  "date",
  "exit",
];


// CMS-backed section commands: content managed in /admin, private entries hidden here.
const CMS_COMMANDS: readonly CmsSection[] = [
  "cv",
  "connect",
  "achievements",
];

// Command names for first-word completion and man
const COMMAND_NAMES = [
  "help",
  "about",
  "projects",
  "skills",
  "experience",
  "education",
  "certificates",
  "contact",
  "resume",
  "cv",
  "connect",
  "achievements",
  "ai",
  "play",
  "admin",
  "signin",
  "login",
  "hire",
  "theme",
  "clear",
  "history",
  "neofetch",
  "whoami",
  "ls",
  "cd",
  "cat",
  "echo",
  "man",
  "date",
  "hostname",
  "id",
  "uname",
  "exit",
  "sudo",
];


const CD_SECTIONS = [
  "welcome",
  "focus",
  "about",
  "projects",
  "skills",
  "experience",
  "education",
  "certificates",
  "contact",
];


function getCommonPrefix(strings: string[]): string {
  if (strings.length === 0) return "";
  let i = 0;
  while (i < strings[0].length) {
    const c = strings[0][i];
    if (strings.every((s) => s[i] === c)) i++;
    else break;
  }
  return strings[0].slice(0, i);
}

/** Context-aware tab completion: returns matches and the line to set (single match or common prefix). */
function getTabCompletion(
  input: string
): { matches: string[]; setLine: string; isPartial: boolean } {
  const raw = input.trimEnd();
  const endsWithSpace = /\s$/.test(input);
  const parts = raw.split(/\s+/).filter(Boolean);
  const command = parts[0]?.toLowerCase() ?? "";
  const isCompletingArg = endsWithSpace || parts.length > 1;
  const prefix = isCompletingArg && parts.length > 0
    ? (endsWithSpace ? "" : (parts[parts.length - 1] ?? ""))
    : raw;
  const argPrefix = prefix.toLowerCase();
  const baseForArg = endsWithSpace ? raw + " " : parts.slice(0, -1).join(" ") + (parts.length > 1 ? " " : "");

  if (isCompletingArg && (command === "cd" || command === "cat" || command === "man")) {
    const list =
      command === "cd" ? CD_SECTIONS
      : command === "cat" ? [...HOME_DIR]
      : COMMAND_NAMES;
    const matches = list.filter((s) => String(s).toLowerCase().startsWith(argPrefix));
    if (matches.length === 0) return { matches: [], setLine: input, isPartial: false };
    const common = getCommonPrefix(matches);
    const setLine = matches.length === 1 ? baseForArg + matches[0] : baseForArg + common;
    return {
      matches,
      setLine,
      isPartial: matches.length > 1 && common.length === prefix.length,
    };
  }

  if (parts.length === 1 && !endsWithSpace) {
    const matches = COMMAND_NAMES.filter((c) => c.startsWith(argPrefix));
    if (matches.length === 0) return { matches: [], setLine: input, isPartial: false };
    const common = getCommonPrefix(matches);
    return {
      matches,
      setLine: matches.length === 1 ? matches[0] : common,
      isPartial: matches.length > 1 && common.length === prefix.length,
    };
  }

  const matches = TAB_COMPLETIONS.filter((c) => c.startsWith(raw));
  if (matches.length === 0) return { matches: [], setLine: input, isPartial: false };
  const common = getCommonPrefix(matches);
  return {
    matches,
    setLine: matches.length === 1 ? matches[0] : (common.length > raw.length ? common : raw),
    isPartial: matches.length > 1 && common.length === raw.length,
  };
}

const Help: React.FC = () => (
  <div className="help-command font-mono text-sm" role="region" aria-label="Help menu">
    <p className="text-gray-300">Available commands:</p>
    {HELP_GROUPS.map((group) => (
      <div key={group.title} className="mt-3">
        <p className={`font-bold tracking-wider ${group.accent}`}>
          {group.icon} {group.title}
        </p>
        <ul className="mt-1 space-y-0.5">
          {group.entries.map((entry) => (
            <li key={entry.command} className="pl-3">
              <span className={`inline-block min-w-[9.5rem] ${group.accent}`}>
                {entry.command}
              </span>
              <span className="text-gray-400">- </span>
              <span className="text-gray-300">{entry.description}</span>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
);

const Welcome: React.FC = () => {
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [currentLine, setCurrentLine] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentLine < WELCOME_LINES.length) {
        setDisplayedLines((prev) => [...prev, WELCOME_LINES[currentLine]]);
        setCurrentLine(currentLine + 1);
      } else if (!showHint) {
        setShowHint(true); // styled Jerry hint follows the plain intro lines
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [currentLine, showHint]);

  return (
    <div role="region" aria-label="Welcome message">
      {displayedLines.map((line, i) => (
        <OutputLine key={i}>
          <TypewriterText text={line} speed={20} />
        </OutputLine>
      ))}
      {showHint && (
        <>
          <OutputLine>
            <Highlights
              onOpen={(cmd) =>
                window.dispatchEvent(
                  new CustomEvent("terminal:exec", { detail: cmd })
                )
              }
            />
          </OutputLine>
          {/* A11 — a blank line so the Jerry hint reads as its own prompt
              rather than running straight on from the highlights. */}
          <OutputLine>&nbsp;</OutputLine>
          <OutputLine>
            <JerryHint />
          </OutputLine>
        </>
      )}
    </div>
  );
};

// Section renderers shared by `cd <section>` and the bare section commands.
// Stylized system-info card for the `about` section / about-portfolio command.
// Colors follow the admin theme accent (universal site color).
const AboutPortfolio: React.FC = () => (
  <div
    role="region"
    aria-label="Portfolio system info"
    className="font-mono text-sm leading-relaxed text-white/85"
  >
    <div
      className="mb-1 font-bold tracking-[0.2em]"
      style={{ color: "var(--theme-accent)" }}
    >
      [ SYSTEM PORTFOLIO INFO ]
    </div>
    <div>
      <span style={{ color: "rgba(var(--theme-accent-rgb),0.75)" }}>Version:</span> v2.0.0
    </div>
    <div>
      <span style={{ color: "rgba(var(--theme-accent-rgb),0.75)" }}>
        Developer &amp; Sole Architect:
      </span>{" "}
      <span className="font-bold text-white">Srinivas R C</span>
    </div>
    <div>
      <span style={{ color: "rgba(var(--theme-accent-rgb),0.75)" }}>Tech Stack:</span>{" "}
      Next.js, TypeScript, Tailwind CSS, Framer Motion
    </div>
    <div>
      <span style={{ color: "rgba(var(--theme-accent-rgb),0.75)" }}>AI Integration:</span>{" "}
      Custom Edge-Runtime LLM Agent (&quot;Jerry&quot;)
    </div>
    <div
      className="mt-3 border-l-2 pl-3 italic text-white/75"
      style={{ borderColor: "rgba(var(--theme-accent-rgb),0.6)" }}
    >
      &quot;This interactive terminal interface was architected and developed to
      showcase advanced full-stack engineering, prompt architecture, and
      ultra-smooth UI/UX motion design.&quot;
    </div>
    <div className="mt-2 text-xs text-white/50">
      Built with genuine curiosity, a love for creativity, and far too many
      late-night <span style={{ color: "var(--theme-accent)" }}>git push</span>
      es — every pixel here was a joy to craft. ⚡
    </div>
  </div>
);

const SECTION_COMPONENTS: Record<string, React.ReactNode> = {
  welcome: <Welcome />,
  // `about` = personal bio + the portfolio build card, one professional page.
  about: (
    <>
      <About />
      <div className="mt-4">
        <AboutPortfolio />
      </div>
    </>
  ),
  "about-portfolio": <AboutPortfolio />,
  focus: <Focus />,
  projects: <Projects />,
  skills: <Skills />,
  experience: <Experience />,
  contact: <Contact />,
  education: <CmsSectionOutput section="education" />,
  certificates: <CmsSectionOutput section="certificates" />,
};

const MAX_COMMAND_HISTORY = 50;

export default function Terminal({
  onFirstCommand,
  onClear,
  onShowIdentity,
  initialSection = null,
  initialCommand = null,
}: TerminalProps) {
  const router = useRouter();
  const [history, setHistory] = useState<HistoryLine[]>([]);
  const [input, setInput] = useState<string>("");
  const [cwd, setCwd] = useState<string>("~");
  const [tabSuggestions, setTabSuggestions] = useState<string[] | null>(null);
  const [isFirstUserCommand, setIsFirstUserCommand] = useState<boolean>(true);
  const [jerryOpen, setJerryOpen] = useState<boolean>(false);
  const [jerryInitialQ, setJerryInitialQ] = useState<string | null>(null);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const savedInputRef = useRef<string>("");
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // True once the user runs a command themselves. Gates the post-command scroll
  // so the automatic boot (`cd welcome`) doesn't yank the page off the top.
  const userInteractedRef = useRef(false);

  const user = "root";
  const host = "srinivas";


  const processCommand = async (
    cmd: string,
    isAuto: boolean = false
  ): Promise<void> => {
    const trimmedCmd = cmd.trim();

    const newHist: HistoryLine[] = [
      ...history,
      { type: "prompt", command: cmd },
    ];

    // A real user command (not the auto boot) — the post-command scroll effect
    // may now move to show it.
    if (!isAuto) userInteractedRef.current = true;

    if (isFirstUserCommand && !isAuto && onFirstCommand) {
      onFirstCommand();
      setIsFirstUserCommand(false);
    }

    // Command history: store every successfully run command (newest first), skip empty and auto
    if (!isAuto && trimmedCmd) {
      setCommandHistory((prev) => {
        if (prev[0] === trimmedCmd) return prev;
        return [trimmedCmd, ...prev].slice(0, MAX_COMMAND_HISTORY);
      });
      setHistoryIndex(-1);
    }

    // ============ jerry: open the dedicated AI chat interface ============
    // Chat messages live in the JerryChat panel, never in terminal history.
    // Legacy `ai [question]` still works — it opens the chat (and auto-sends).
    const lower = trimmedCmd.toLowerCase();
    if (lower === "jerry" || lower === "ai" || lower.startsWith("ai ")) {
      const question = lower.startsWith("ai ") ? trimmedCmd.slice(3).trim() : null;
      newHist.push({
        type: "output",
        content: (
          <span style={{ color: "var(--theme-accent)" }}>
            Launching Jerry — interactive AI chat interface…
          </span>
        ),
      });
      setHistory(newHist);
      setJerryInitialQ(question);
      setJerryOpen(true);
      return;
    }

    // echo: repeat what the user typed (flavor command)
    if (trimmedCmd.toLowerCase().startsWith("echo ")) {
      newHist.push({
        type: "output",
        content: trimmedCmd.slice(5).trim() || " ",
      });
      setHistory(newHist);
      return;
    }
    if (trimmedCmd.toLowerCase() === "echo") {
      newHist.push({ type: "output", content: " " });
      setHistory(newHist);
      return;
    }

    const parts = trimmedCmd.split(/\s+/);
    const commandName = parts[0]?.toLowerCase() ?? "";
    const args = parts.slice(1);

    // cd [dir] — changes the working "directory" and may navigate (side effects)
    if (commandName === "cd") {
      if (args.length === 0) {
        setCwd("~");
        newHist.push({ type: "output", content: "" });
        setHistory(newHist);
        return;
      }
      const dir = args[0].toLowerCase();
      if (SECTION_COMPONENTS[dir] !== undefined) {
        setCwd("~");
        newHist.push({ type: "output", content: SECTION_COMPONENTS[dir] });
        setHistory(newHist);
        return;
      }
      newHist.push({
        type: "output",
        content: (
          <span className="terminal-stderr">
            cd: {args[0]}: No such file or directory
          </span>
        ),
      });
      setHistory(newHist);
      return;
    }

    // clear — wipe the screen and reset to the landing view: re-show the
    // welcome greeting (fresh key → typewriter replays). On mobile this also
    // restores the identity/profile pane (hidden after the first command) and
    // scrolls back to the top so the profile is reachable again.
    if (commandName === "clear") {
      setCwd("~");
      setHistory([
        { type: "prompt", command: "cd welcome" },
        { type: "output", content: <Welcome key={`welcome-${Date.now()}`} /> },
      ]);
      onClear?.();
      setIsFirstUserCommand(true);
      if (typeof window !== "undefined") {
        requestAnimationFrame(() =>
          window.scrollTo({ top: 0, behavior: "smooth" })
        );
      }
      return;
    }

    // archagent easter egg — Matrix digital rain for 3s, then SYS message
    if (lower === "archagent") {
      const matrixKey = `matrix-${Date.now()}`;
      const afterMatrix = () => {
        setHistory((prev) => {
          // Replace the matrix line with the success message
          const next = prev.map((l) =>
            l.type === "output" && (l as { _matrixKey?: string })._matrixKey === matrixKey
              ? {
                  type: "output" as const,
                  content: (
                    <span className="font-mono text-sm">
                      <span style={{ color: "var(--theme-accent)" }}>
                        [SYS]
                      </span>{" "}
                      <span className="text-white/90">
                        Terminal ready.
                      </span>
                    </span>
                  ),
                }
              : l
          );
          return next;
        });
      };
      const matrixLine: HistoryLine & { _matrixKey: string } = {
        type: "output",
        content: <MatrixRainOutput onDone={afterMatrix} duration={3000} />,
        _matrixKey: matrixKey,
      };
      newHist.push(matrixLine);
      setHistory(newHist);
      return;
    }

    // play <game> — opens arcade popups dispatched via CustomEvents
    if (commandName === "play") {
      const game = args.join("-").toLowerCase();
      if (game === "archman") {
        window.dispatchEvent(new CustomEvent("game:open"));
        newHist.push({
          type: "output",
          content: (
            <span style={{ color: "var(--theme-accent)" }}>
              Launching ARCH-MAN arcade… (Esc for menu, ✕ to exit)
            </span>
          ),
        });
        setHistory(newHist);
        return;
      }
      if (game === "flappy-duck") {
        window.dispatchEvent(new CustomEvent("game:open-flappy"));
        newHist.push({
          type: "output",
          content: (
            <span style={{ color: "var(--theme-accent)" }}>
              Launching FLAPPY DUCK — autonomous PID agent engaged…
            </span>
          ),
        });
        setHistory(newHist);
        return;
      }
      newHist.push({
        type: "output",
        content:
          game.length === 0
            ? "usage: play <archman|flappy-duck>"
            : (
              <span className="terminal-stderr">
                play: unknown game &apos;{game}&apos;. Available: archman, flappy-duck
              </span>
            ),
      });
      setHistory(newHist);
      return;
    }

    // admin / signin / login / sudo login — open the Admin Login Gate
    if (
      commandName === "admin" ||
      commandName === "signin" ||
      commandName === "login" ||
      (commandName === "sudo" && args[0]?.toLowerCase() === "login")
    ) {
      newHist.push({ type: "output", content: "Opening secure sign-in gate…" });
      setHistory(newHist);
      router.push("/admin");
      return;
    }

    // resume / cv — open the in-page document viewer (CMS link first, static fallback)
    // If the admin has marked the document private, print an access-denied error
    // in the terminal and do NOT open the viewer (no data leak).
    if (commandName === "resume" || commandName === "cv") {
      const label = commandName === "cv" ? "CV" : "Resume";
      const url = docUrl(commandName);
      if (url === PRIVATE_RESOURCE) {
        newHist.push({
          type: "output",
          content: (
            <span className="text-red-500">
              ❌ [ACCESS DENIED] Admin has made this item Private.
            </span>
          ),
        });
        setHistory(newHist);
        return;
      }
      window.dispatchEvent(
        new CustomEvent("doc:view", { detail: { label, url } })
      );
      newHist.push({
        type: "output",
        content: (
          <span style={{ color: "var(--theme-accent)" }}>
            Opening {label} viewer… (download available inside)
          </span>
        ),
      });
      setHistory(newHist);
      return;
    }

    // Bare section commands (about, projects, …) behave like their cd twins
    if (SECTION_COMPONENTS[commandName] !== undefined) {
      newHist.push({ type: "output", content: SECTION_COMPONENTS[commandName] });
      setHistory(newHist);
      return;
    }

    // CMS-backed sections: dynamic content managed in /admin (private entries hidden)
    if (CMS_COMMANDS.includes(commandName as CmsSection)) {
      newHist.push({
        type: "output",
        content: <CmsSectionOutput section={commandName as CmsSection} />,
      });
      setHistory(newHist);
      return;
    }

    // Helpers for the pure-command map below.
    const stderr = (s: string) => <span className="terminal-stderr">{s}</span>;
    // This is a read-only, in-browser filesystem — mutating commands always fail.
    const readOnlyFs = (cmd: string) => (a: string[]) =>
      stderr(`${cmd}: cannot operate on '${a[0] ?? ""}': Read-only file system`);
    // Privileged commands are politely refused.
    const notPermitted = (cmd: string) => () =>
      stderr(`${cmd}: Operation not permitted — this is a portfolio, not your server. Nice try 😄`);
    // Editors can't run in here; nudge toward cat.
    const editorJoke = (cmd: string) => (a: string[]) =>
      `${cmd}: cannot open a real editor here. Use 'cat ${a[0] ?? "<file>"}' to read files instead.`;
    // Package managers need a real machine.
    const pkgManager = (cmd: string) => () =>
      stderr(`E: Could not open lock file — are you root? '${cmd}' isn't available on this read-only terminal. Try 'cd skills' instead.`);

    // Pure commands: each maps args to output content with no side effects.
    const outputCommands: Record<string, (args: string[]) => React.ReactNode> = {
      ls: (a) => {
        const long = a.includes("-l") || a.includes("-la");
        const list = [...HOME_DIR];
        const out = long ? formatLsLong(list) : list.join("  ");
        return <pre className="pre-output">{out}</pre>;
      },
      cat: (a) => {
        const name = a[0];
        if (!name) return "cat: missing operand";
        const key = HOME_DIR.find((e) => e.toLowerCase() === name.toLowerCase());
        if (key && FILE_CONTENTS[key]) return FILE_CONTENTS[key];
        return (
          <span className="terminal-stderr">
            cat: {name}: No such file or directory
          </span>
        );
      },
      hostname: () => host,
      id: () => `uid=1000(${user}) gid=1000(${user}) groups=1000(${user})`,
      uname: (a) =>
        a.includes("-a")
          ? `Linux ${host} 6.x portfolio-terminal #1 Next.js`
          : "Linux",
      history: () => {
        const list = commandHistory.map((c, i) => `  ${i + 1}  ${c}`).join("\n");
        return <pre className="pre-output">{list || " (empty)"}</pre>;
      },
      man: (a) => {
        const topic = a[0]?.toLowerCase();
        const page = topic ? MAN_PAGES[topic] : null;
        if (page) return page;
        return (
          <span className="terminal-stderr">
            No manual entry for {topic ?? ""}
          </span>
        );
      },
      neofetch: () => <Neofetch user={user} host={host} />,
      help: () => <Help />,
      whoami: () => user,
      date: () => new Date().toString(),
      exit: () => (
        <span>
          logout
          <br />
          Connection to srinivas-portfolio closed. (Kidding — close the tab, or
          keep exploring: try{" "}
          <span style={{ color: "var(--theme-accent)" }}>projects</span>.)
        </span>
      ),
      // --- Cool, self-contained extras ---
      hire: () => (
        <pre className="pre-output">
{`  ┌──────────────────────────────────────────────┐
  │  Hiring an AI/ML engineer? You're in the      │
  │  right terminal. Srinivas ships production    │
  │  LLM apps end-to-end.                         │
  └──────────────────────────────────────────────┘

  → type 'resume'   to view the resume
  → type 'projects' to see what he's built
  → type 'connect'  to reach him
  → type 'jerry'    to ask his AI anything`}
        </pre>
      ),
      theme: () => {
        const a =
          typeof window !== "undefined"
            ? getComputedStyle(document.documentElement)
                .getPropertyValue("--theme-accent")
                .trim()
            : "";
        return (
          <span>
            Current accent:{" "}
            <span style={{ color: "var(--theme-accent)" }}>{a || "#22c55e"}</span>
            {"  "}■ — set by the site owner in the admin panel.
          </span>
        );
      },
      secret: () => (
        <span>
          🐇 You found a secret. The white rabbit says: try{" "}
          <span style={{ color: "var(--theme-accent)" }}>play archman</span> or{" "}
          <span style={{ color: "var(--theme-accent)" }}>neofetch</span>.
        </span>
      ),

      // --- Privileged / mutating commands: refused on a read-only terminal ---
      sudo: () => stderr(`${user} is not in the sudoers file. This incident will be reported.`),
      touch: readOnlyFs("touch"),
      mkdir: readOnlyFs("mkdir"),
      rm: readOnlyFs("rm"),
      rmdir: readOnlyFs("rmdir"),
      mv: readOnlyFs("mv"),
      cp: readOnlyFs("cp"),
      reboot: notPermitted("reboot"),
      shutdown: notPermitted("shutdown"),
      poweroff: notPermitted("poweroff"),
      halt: notPermitted("halt"),
      vim: editorJoke("vim"),
      vi: editorJoke("vi"),
      nano: editorJoke("nano"),
      emacs: editorJoke("emacs"),
      apt: pkgManager("apt"),
      "apt-get": pkgManager("apt-get"),
      pacman: pkgManager("pacman"),
      yum: pkgManager("yum"),
    };

    const handler = outputCommands[commandName];
    if (handler) {
      newHist.push({ type: "output", content: handler(args) });
      setHistory(newHist);
      return;
    }

    newHist.push({
      type: "output",
      content: (
        <span className="terminal-stderr">
          bash: command not found: {parts[0] ?? commandName}
        </span>
      ),
    });
    setHistory(newHist);
  };

  // Latest processCommand in a ref so external dispatchers always hit fresh state.
  const processRef = useRef(processCommand);
  processRef.current = processCommand;

  // Programmatic execution: left-panel quick actions dispatch "terminal:exec".
  useEffect(() => {
    const onExec = (e: Event) => {
      const cmd = (e as CustomEvent<string>).detail;
      if (typeof cmd === "string" && cmd.trim()) void processRef.current(cmd);
    };
    window.addEventListener("terminal:exec", onExec);
    return () => window.removeEventListener("terminal:exec", onExec);
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    setTabSuggestions(null);
    processCommand(input);
    setInput("");
  };

  const handleNav = async (cmd: string): Promise<void> => {
    await processCommand(cmd);
  };

  const focusInput = (): void => {
    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;

    if (inputRef.current && !isTouchDevice) {
      // preventScroll so focusing never yanks the viewport to the input — the
      // post-command effect is the single scroll authority.
      inputRef.current.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.ctrlKey && e.key === "l") {
      e.preventDefault();
      setHistory([]);
      setHistoryIndex(-1);
      return;
    }
    if (e.ctrlKey && e.key === "c") {
      e.preventDefault();
      if (input) {
        setHistory((prev) => [
          ...prev,
          { type: "prompt", command: input },
          { type: "output", content: "^C" },
        ]);
      }
      setInput("");
      setHistoryIndex(-1);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      if (historyIndex === -1) {
        savedInputRef.current = input;
        setHistoryIndex(0);
        setInput(commandHistory[0]);
      } else if (historyIndex < commandHistory.length - 1) {
        setHistoryIndex((i) => i + 1);
        setInput(commandHistory[historyIndex + 1]);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput(savedInputRef.current);
      } else {
        setHistoryIndex((i) => i - 1);
        setInput(commandHistory[historyIndex - 1]);
      }
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const { matches, setLine } = getTabCompletion(input);
      if (matches.length === 1) {
        setInput(setLine);
        setTabSuggestions(null);
      } else if (matches.length > 1) {
        setInput(setLine);
        setTabSuggestions(matches);
      }
    }
  };

  useEffect(() => {
    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (!isTouchDevice) {
      // preventScroll: the input sits below the profile pane, so a plain focus()
      // makes the browser scroll it into view — that was the page auto-scrolling
      // down to the terminal on first load. Focus without moving the viewport.
      inputRef.current?.focus({ preventScroll: true });
    }
    setTimeout(() => {
      const boot = async () => {
        if (initialSection) {
          await processCommand(`cd ${initialSection}`, true);
          router.replace("/", { scroll: false });
        } else if (initialCommand) {
          await processCommand(initialCommand, true);
          router.replace("/", { scroll: false });
        } else {
          await processCommand("cd welcome", true);
        }
      };
      void boot();
    }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Single scroll authority after a command. A section command (about /
  // experience / …) prints a tall block; the old code scrolled to the very
  // bottom, dropping the reader at the END of the section. Instead, align the
  // newest command’s prompt to the top so the section reads from its start.
  // A second rAF pass re-anchors to the prompt top after any late-rendering
  // children (Framer Motion animations, CMS fetches) have had one paint cycle
  // to inflate and potentially hijack the scroll position.
  useEffect(() => {
    if (!userInteractedRef.current) return;
    const el = terminalRef.current;
    if (!el) return;
    const scrollToPrompt = () => {
      const prompts = el.querySelectorAll<HTMLElement>(".history-line--prompt");
      const last = prompts[prompts.length - 1];
      if (!last) return;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      last.scrollIntoView({
        block: "start",
        behavior: reduced ? "auto" : "smooth",
      });
    };
    // First rAF: place prompt at top immediately after React commits.
    const id1 = requestAnimationFrame(() => {
      scrollToPrompt();
      // Second rAF: re-anchor after any child mount side effects (autofocus,
      // Framer Motion layout passes, CMS skeleton-to-content swaps).
      const id2 = requestAnimationFrame(() => {
        scrollToPrompt();
      });
      return () => cancelAnimationFrame(id2);
    });
    return () => cancelAnimationFrame(id1);
  }, [history]);


  return (
    <div
      className="terminal-container"
      onClick={focusInput}
      role="application"
      aria-label="Interactive terminal"
    >
      <header className="terminal-header" data-xray="<TerminalHeader>">
        {/* Window title bar: traffic-light controls · host prompt · profile */}
        <div className="terminal-titlebar">
          {/* Window controls — chip-styled R·G·B beads, each with a function */}
          <div className="dots-row">
            {/* Red — clear the terminal */}
            <button
              type="button"
              className="dot dot-1"
              title="Clear terminal"
              aria-label="Clear terminal"
              onClick={(e) => {
                e.stopPropagation();
                void processCommand("clear");
              }}
            />
            {/* Green — open the command palette (same as Ctrl/Cmd K). The
                profile picture is still one click away on the avatar itself. */}
            <button
              type="button"
              className="dot dot-2"
              title="Open command palette"
              aria-label="Open command palette"
              onClick={(e) => {
                e.stopPropagation();
                window.dispatchEvent(new CustomEvent("palette:open"));
              }}
            />
            {/* Blue — show help */}
            <button
              type="button"
              className="dot dot-3"
              title="Show help"
              aria-label="Show help"
              onClick={(e) => {
                e.stopPropagation();
                void processCommand("help");
              }}
            />
          </div>
          {/* Host prompt — real terminal chrome, fills the bar, truncates. */}
          <span className="terminal-title" aria-hidden>
            srinivas<span className="tt-accent">@</span>rc
            <span className="tt-path">:~</span>
          </span>
          {/* Live Bengaluru clock — only below 1025px, where the desktop status
              footer (which carries the full version) isn't rendered. Its ml-auto
              is the ONLY auto margin in this bar: it pins the clock and the
              profile button together at the right edge. Spacing between them
              comes from the bar's own gap — no extra margin, or the pair
              drifts apart and the clock stops short of the right edge in
              landscape (where the profile button is hidden). */}
          <LiveStatus
            compact
            className="ml-auto shrink-0 min-[1025px]:hidden"
          />
          {/* Mobile-only: return to the profile pane without clearing history. */}
          {onShowIdentity && (
            <button
              type="button"
              className="home-nav-btn"
              title="Back to profile"
              aria-label="Back to profile"
              onClick={(e) => {
                e.stopPropagation();
                onShowIdentity();
              }}
            >
              <span className="home-nav-icon" aria-hidden>
                ⌂
              </span>
              <span className="home-nav-label">profile</span>
            </button>
          )}
        </div>
        <nav className="terminal-nav" aria-label="Terminal navigation" data-xray="<CommandGrid>">
          {/* 9 section commands + a Clear action. On desktop the Clear chip
              fills the trailing grid cell; on phones it spans a full-width row
              under the 3×3 section grid. `clear` still works as a typed command
              and on the green window dot. */}
          {[
            "help",
            "about",
            "focus",
            "projects",
            "skills",
            "experience",
            "education",
            "certificates",
            "contact",
          ].map((cmd) => (
            <button
              key={cmd}
              // stopPropagation: the container's onClick={focusInput} force-scrolls
              // to the bottom, which would undo the read-from-top scroll above.
              onClick={(e) => {
                e.stopPropagation();
                void handleNav(cmd);
              }}
              className="nav-button"
              type="button"
              aria-label={`Navigate to ${cmd}`}
            >
              {cmd}
            </button>
          ))}
          <button
            onClick={(e) => {
              e.stopPropagation();
              void processCommand("clear");
            }}
            className="nav-button nav-clear"
            type="button"
            aria-label="Clear the terminal"
            title="Clear terminal"
          >
            <Eraser className="nav-clear-icon" size={13} strokeWidth={2.2} aria-hidden />
            <span>clear</span>
          </button>
        </nav>
      </header>
      <main
        ref={terminalRef}
        className="terminal-body"
        aria-live="polite"
        aria-atomic="false"
      >
        {history.map((line, i) => (
          <div
            key={i}
            className={`history-line${
              line.type === "prompt" ? " history-line--prompt" : ""
            }`}
          >
            {line.type === "prompt" ? (
              <div>
                <Prompt user={user} host={host} cwd={cwd} />
                <span className="command-text">{line.command}</span>
              </div>
            ) : (
              line.content
            )}
          </div>
        ))}
        <form onSubmit={handleSubmit} className="input-form">
          <label htmlFor="terminal-input" className="sr-only">
            Terminal command input
          </label>
          <Prompt user={user} host={host} cwd={cwd} />
          <div className="input-area">
            <span className="input-value" aria-hidden="true">
              {input}
            </span>
            <span className="cursor-block" aria-hidden="true" />
            <input
              id="terminal-input"
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setHistoryIndex(-1);
                setTabSuggestions(null);
                SoundEngine.tick();
              }}
              onKeyDown={handleKeyDown}
              className="terminal-input"
              onFocus={focusInput}
              autoComplete="off"
              spellCheck="false"
              aria-label="Terminal command input"
            />
          </div>
        </form>
        {tabSuggestions && tabSuggestions.length > 0 && (
          <div className="tab-suggestions" role="listbox" aria-label="Tab completion suggestions">
            <div className="tab-suggestions-label">Suggestions (Tab to complete):</div>
            <ul className="tab-suggestions-list">
              {tabSuggestions.map((s, i) => (
                <li key={i} className="tab-suggestions-item">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>

      {/* Jerry — dedicated AI chat panel. Chats live here, not in history. */}
      <JerryChat
        open={jerryOpen}
        initialQuestion={jerryInitialQ}
        onClose={() => {
          setJerryOpen(false);
          setJerryInitialQ(null);
          focusInput();
        }}
      />
    </div>
  );
}
