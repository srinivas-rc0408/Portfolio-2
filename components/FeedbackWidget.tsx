"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BACKDROP, EASE_OUT, EXIT } from "@/lib/motion";
import { CheckCircle2, Loader2, MessageSquare, Send, X } from "lucide-react";
import { useScrollLock } from "@/lib/useScrollLock";

/**
 * Floating Feedback button + popup form.
 *   · Fixed just right of the identity pane on desktop (bottom-right on
 *     mobile) — position never changes with scroll.
 *   · Auto-hides after 30s without a click; reappears the moment the pointer
 *     comes near its corner (or the user touches near it).
 *   · Popup: Name (required) · Email (optional) · Feedback (required), with
 *     clear inline error messages both ways. Saved via /api/feedback and
 *     shown in the admin panel's Feedback section.
 */

const IDLE_HIDE_MS = 30_000;
const NEAR_PX = 170; // pointer distance from the button corner that re-reveals

export default function FeedbackWidget() {
  const [visible, setVisible] = useState(true);
  const [open, setOpen] = useState(false);
  // Lock background scrolling while this modal is open.
  useScrollLock(open);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const idleTimer = useRef<number | undefined>(undefined);
  const btnRef = useRef<HTMLButtonElement>(null);

  const armIdleTimer = useCallback(() => {
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setVisible(false), IDLE_HIDE_MS);
  }, []);

  // Idle hide + proximity reveal.
  useEffect(() => {
    armIdleTimer();
    // The button lives at a fixed bottom corner, so its centre only moves when
    // the viewport resizes — cache it and refresh on resize instead of calling
    // getBoundingClientRect() on every pointermove (a forced layout read that
    // was thrashing the whole page as the mouse moved). Also throttle to ~10/s;
    // a proximity reveal needs nowhere near per-frame precision.
    let cx = 0;
    let cy = window.innerHeight - 40;
    const measure = () => {
      const rect = btnRef.current?.getBoundingClientRect();
      if (rect && rect.width) {
        cx = rect.left + rect.width / 2;
        cy = rect.top + rect.height / 2;
      } else {
        cy = window.innerHeight - 40;
      }
    };
    measure();
    let last = 0;
    const onMove = (e: PointerEvent) => {
      const now = e.timeStamp;
      if (now - last < 100) return; // throttle: at most ~10 checks/second
      last = now;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < NEAR_PX) {
        setVisible(true);
        armIdleTimer();
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", measure);
      window.clearTimeout(idleTimer.current);
    };
  }, [armIdleTimer]);

  // Esc closes the popup.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    // Explicit both-ways validation with helpful messages.
    if (!name.trim() && !message.trim()) {
      setError("Please enter your name and your feedback.");
      return;
    }
    if (!name.trim()) {
      setError("Please enter your name before sending.");
      return;
    }
    if (!message.trim()) {
      setError("You entered your name but no feedback — please write a message.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Could not send feedback.");
      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
      window.setTimeout(() => {
        setSent(false);
        setOpen(false);
      }, 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send feedback.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating button — desktop: just right of the identity pane; mobile: bottom-right */}
      <AnimatePresence>
        {visible && !open && (
          <motion.button
            ref={btnRef}
            key="fb-btn"
            initial={{ opacity: 0, scale: 0.8, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            type="button"
            onClick={() => {
              setOpen(true);
              setError(null);
              armIdleTimer();
            }}
            aria-label="Send feedback"
            className="group fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom)+var(--status-footer-h,0px))] left-4 z-40 max-[480px]:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border)] bg-black/80 px-4 py-2.5 font-mono text-xs font-medium text-[var(--text-secondary)] shadow-lg shadow-black/40 backdrop-blur-xl transition-colors duration-150 ease-out hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-95 [[data-modal-open]_&]:hidden min-[1025px]:left-[calc(30%+1rem)] landscape:max-[1024px]:left-[calc(34%+1rem)]"
          >
            <MessageSquare
              size={15}
              strokeWidth={2.2}
              aria-hidden
              className="text-[var(--accent)]"
            />
            Feedback
          </motion.button>
        )}
      </AnimatePresence>

      {/* Popup form */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="fb-modal"
            {...BACKDROP}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Send feedback"
          >
            <motion.form
              // Feedback's entrance: the form flies OUT of the Feedback button,
              // which lives bottom-left — so it travels up-and-right from that
              // corner, and folds back toward it on close.
              initial={{ opacity: 0, x: -48, y: 64, scale: 0.86 }}
              animate={{
                opacity: 1,
                x: 0,
                y: 0,
                scale: 1,
                transition: { duration: 0.42, ease: EASE_OUT },
              }}
              exit={{ opacity: 0, x: -24, y: 32, scale: 0.94, transition: EXIT }}
              style={{ transformOrigin: "0% 100%" }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={submit}
              className="max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-[rgba(var(--theme-accent-rgb),0.35)] bg-black/75 p-5 font-mono backdrop-blur-xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                  <MessageSquare
                    size={16}
                    style={{ color: "var(--theme-accent)" }}
                    aria-hidden
                  />
                  Feedback abt Terminal Portfolio
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close feedback form"
                  className="rounded-md p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X size={16} strokeWidth={2.5} aria-hidden />
                </button>
              </div>

              {sent ? (
                <div
                  className="flex flex-col items-center gap-2 py-8 text-center"
                  role="status"
                >
                  <CheckCircle2
                    size={36}
                    style={{ color: "var(--theme-accent)" }}
                    aria-hidden
                  />
                  <p className="text-sm text-white">
                    Thank you! Your feedback has been sent.
                  </p>
                </div>
              ) : (
                <>
                  <label className="mb-1 block text-[11px] uppercase tracking-wide text-gray-400">
                    Name <span className="text-[var(--theme-accent)]">*</span>
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    placeholder="Your name"
                    aria-label="Your name (required)"
                    className="mb-3 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-base text-white placeholder-white/30 outline-none transition-all [caret-color:var(--theme-accent)] focus:border-[rgba(var(--theme-accent-rgb),0.6)] sm:text-sm"
                  />
                  <label className="mb-1 block text-[11px] uppercase tracking-wide text-gray-400">
                    Email <span className="text-white/30">(optional)</span>
                  </label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={254}
                    type="email"
                    placeholder="you@example.com"
                    aria-label="Your email (optional)"
                    className="mb-3 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-base text-white placeholder-white/30 outline-none transition-all [caret-color:var(--theme-accent)] focus:border-[rgba(var(--theme-accent-rgb),0.6)] sm:text-sm"
                  />
                  <label className="mb-1 block text-[11px] uppercase tracking-wide text-gray-400">
                    Feedback <span className="text-[var(--theme-accent)]">*</span>
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={2000}
                    rows={4}
                    placeholder="What did you like? Any bugs or ideas?"
                    aria-label="Your feedback (required)"
                    className="w-full resize-y rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-base text-white placeholder-white/30 outline-none transition-all [caret-color:var(--theme-accent)] focus:border-[rgba(var(--theme-accent-rgb),0.6)] sm:text-sm"
                  />

                  {error && (
                    <p
                      role="alert"
                      className="mt-2 flex items-start gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300"
                    >
                      <span aria-hidden>⚠</span>
                      <span>{error}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[rgba(var(--theme-accent-rgb),0.5)] bg-[rgba(var(--theme-accent-rgb),0.12)] px-4 py-2.5 text-sm font-semibold text-[var(--theme-accent)] transition-all duration-150 hover:bg-[rgba(var(--theme-accent-rgb),0.22)] active:scale-[0.98] disabled:opacity-50"
                  >
                    {sending ? (
                      <Loader2 size={15} className="animate-spin" aria-hidden />
                    ) : (
                      <Send size={15} strokeWidth={2.2} aria-hidden />
                    )}
                    {sending ? "Sending…" : "Send Feedback"}
                  </button>
                </>
              )}
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
