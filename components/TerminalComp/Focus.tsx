"use client";

import React from "react";
import { motion } from "framer-motion";
import WindowDots from "@/components/WindowDots";

/**
 * ~/current-focus — what Srinivas is building right now.
 *
 * Deliberately separate from `projects` (shipped work): this is the live
 * work-in-progress board, so each entry leads with a status and a build stage
 * rather than a demo link. Rendered by the `focus` terminal command.
 */

interface FocusItem {
  name: string;
  codename?: string;
  status: string;
  tagline: string;
  /** Rich overview paragraphs — rendered as text-zinc-200 prose. */
  overview: React.ReactNode;
  /** Labelled "Technical Highlights" — font-mono text-emerald-400/90 text-sm */
  highlights?: React.ReactNode;
  stack?: string[];
  /** Where the work stands right now. */
  stage?: string;
}

/* ── Inline code helper — subtle mono chip for technical identifiers ──────── */
const C: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <code className="rounded bg-zinc-800 px-1 py-0.5 font-mono text-xs text-zinc-300">
    {children}
  </code>
);

const FOCUS: FocusItem[] = [
  /* ──────────── 1. comb-llm / Hornet — the fine-tune and its ablation ───── */
  {
    name: "comb-llm, and testing whether it helped",
    codename: "Hornet",
    status: "Measured",
    tagline: "I fine-tuned a 3.8B model, then ran an ablation against its base.",
    overview: (
      <>
        <C>comb-llm</C> turns a plain command into one JSON action for a terminal
        agent, on a 4&nbsp;GB laptop GPU, offline. I fine-tuned it, and then
        tested whether the fine-tune was actually what helped. It mostly was not:
        a JSON schema gave most of the gain, to both models.
      </>
    ),
    highlights: (
      <>
        <p>
          <strong className="text-zinc-200">The build:</strong> a QLoRA
          fine-tune of Microsoft Phi-4-mini (3.8B) with Unsloth on a free Colab
          T4, on 141 hand-shaped examples; merged, converted to GGUF, quantised
          to Q4_K_M (about 2.5&nbsp;GB) and served with Ollama. <C>jcode</C>, my
          executor layer, turns the model&apos;s JSON into real work and records
          every command, result and correction as training data.
        </p>
        <p>
          <strong className="text-zinc-200">The result:</strong> across 41
          prompts at temperature 0, the fine-tune picked the right action 30/41
          on the prompt alone against 26/41 for the base model — but with a JSON
          schema switched on, the two were level (37/41 against 36/41; 3 prompts
          better, 2 worse, p&nbsp;=&nbsp;1.0). The schema itself was the clear
          win for both (base +10, none lost, p&nbsp;=&nbsp;0.002). Without a
          schema the fine-tune did teach the format: 37/41 clean JSON replies
          against 0/41 for the base.
        </p>
        <p>
          <strong className="text-zinc-200">Limits:</strong> 21 of the 41 prompts
          had also been used while tuning the prompt and schema, so only 20 were
          fresh. &ldquo;Right action&rdquo; does not check the whole plan. My
          recommended next step is the simpler setup — base model + schema + a
          200-character cap + a rule-based safety gate — which I have not
          switched to yet.
        </p>
      </>
    ),
    stack: [
      "Python",
      "Unsloth",
      "QLoRA",
      "Phi-4-mini",
      "Ollama",
      "GGUF",
      "Linux",
    ],
    stage:
      "Ablation published. No retraining until the training data has correct multi-agent plans.",
  },

  /* ─────────── 2. Codebase migration agent — B.Tech major project ───────── */
  {
    name: "Codebase Migration Agent",
    status: "In development",
    tagline: "An agent that upgrades a codebase across a breaking API change.",
    overview: (
      <>
        My B.Tech major project at the Center for AI and ML, REVA University,
        built as a team. A LangGraph state machine maps a Python codebase, plans
        the edit order from a dependency graph, rewrites calls with{" "}
        <C>libcst</C>, runs the tests in a network-free Docker sandbox, and
        repairs its own mistakes before reporting a GREEN, YELLOW or RED verdict.
      </>
    ),
    highlights: (
      <>
        <p>
          <strong className="text-zinc-200">Where it stands:</strong> 5 of 5
          benchmark tasks finish green; with the repair loop switched off, 3 of
          the 5 fail. 39 of 39 edge cases give the expected verdict. On the same
          tasks Ruff finds 100% of the affected calls and fixes none.
        </p>
        <p>
          <strong className="text-zinc-200">Limits:</strong> five small tasks and
          one migration so far. The 5/5 figure uses the deterministic corrector,
          not an LLM. The paper is a complete draft and has not been submitted.
        </p>
      </>
    ),
    stack: ["Python", "LangGraph", "libcst", "networkx", "Docker", "pytest"],
    stage: "Writing up the paper and extending the Tier-B test corpus.",
  },

  /* ─────────────────── 3. niri voice agent ──────────────────────────────── */
  {
    name: "niri voice agent",
    status: "In development",
    tagline: "Control a Linux desktop by voice, fully offline.",
    overview: (
      <>
        Press a key, say what you want, and it happens on your own desktop.
        Speech, reasoning and screen reading all run locally — nothing leaves the
        machine.
      </>
    ),
    highlights: (
      <>
        <p>
          <strong className="text-zinc-200">How it works:</strong> 120 of 136
          everyday requests are handled by plain rules with no model involved;
          the rest go to a local model that may only choose one action from a
          fixed list. The parts that listen, think and read the screen are
          confined by the Linux kernel (Landlock) — they cannot open documents,
          and the only address they can reach is the local model.
        </p>
        <p>
          <strong className="text-zinc-200">Limits:</strong> niri 26.04 only,
          tested on one laptop, English only. The pressing and clicking is done
          by a separate project, <C>niri-computer-use</C>.
        </p>
      </>
    ),
    stack: ["Python", "Ollama", "sherpa-onnx", "RapidOCR", "GTK 3", "Landlock"],
    stage: "Widening rule coverage beyond the current 120 of 136 requests.",
  },
];

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[10px] text-gray-300 transition-colors duration-150 hover:border-[rgba(var(--theme-accent-rgb),0.45)] hover:text-white">
    {children}
  </span>
);

const Focus: React.FC = () => (
  <section
    className="mx-auto max-w-5xl space-y-8 p-1 text-white sm:p-2"
    aria-label="Current focus"
  >
    <header className="flex items-center gap-3">
      <h2 className="font-mono text-lg font-bold tracking-wider text-white sm:text-2xl">
        <span className="text-[var(--theme-accent)]">&lt;</span> CURRENT FOCUS{" "}
        <span className="text-[var(--theme-accent)]">/&gt;</span>
      </h2>
      <div
        className="h-px flex-1 bg-gradient-to-r from-[rgba(var(--theme-accent-rgb),0.5)] to-transparent"
        aria-hidden
      />
    </header>

    {FOCUS.map((item, i) => (
      <motion.article
        key={item.name}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden rounded-xl border border-white/10 bg-black/40 backdrop-blur-sm transition-colors duration-200 hover:border-[rgba(var(--theme-accent-rgb),0.35)]"
      >
        {/* window chrome */}
        <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.02] px-3 py-2">
          <WindowDots />
          <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-gray-400">
            {item.codename ? `${item.codename} — ` : ""}
            {item.name}
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--theme-accent)]">
            <span className="relative flex h-1.5 w-1.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--theme-accent)] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--theme-accent)]" />
            </span>
            {item.status}
          </span>
        </div>

        <div className="space-y-4 p-4 sm:space-y-5 sm:p-5">
          <div>
            <h3 className="font-mono text-base font-semibold text-white sm:text-lg">
              {item.name}
            </h3>
            <p className="mt-0.5 font-mono text-xs text-[var(--theme-accent)]">
              {item.tagline}
            </p>
          </div>

          {/* No "build progress" bar: a percentage complete on open-ended
              research work was a number with no source behind it. Each item
              carries a status and a `stage` line instead, which are real. */}

          {/* Overview — zinc-200 prose */}
          <div className="text-sm leading-relaxed text-zinc-200">
            {item.overview}
          </div>

          {/* Technical Highlights — emerald mono */}
          {item.highlights && (
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-gray-400">
                technical highlights
              </p>
              <div className="space-y-2.5 font-mono text-sm leading-relaxed text-emerald-400/90">
                {item.highlights}
              </div>
            </div>
          )}

          {item.stack && (
            <div>
              <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-gray-400">
                stack
              </p>
              <div className="flex flex-wrap gap-1.5">
                {item.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </div>
          )}

          {item.stage && (
            <p className="border-l-2 border-[rgba(var(--theme-accent-rgb),0.5)] pl-3 text-xs leading-relaxed text-gray-400">
              {item.stage}
            </p>
          )}
        </div>
      </motion.article>
    ))}

    <p className="text-center font-mono text-xs text-gray-400">
      └─$ these are live builds — ask{" "}
      <span className="text-[var(--theme-accent)]">jerry</span> about them, or run{" "}
      <span className="text-[var(--theme-accent)]">projects</span> for shipped work
    </p>
  </section>
);

export default Focus;
