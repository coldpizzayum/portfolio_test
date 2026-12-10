"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { ExternalLink, HelpCircle } from "lucide-react";
import Button from "./Button";
import ChatAvatarIcon from "./ChatAvatarIcon";
import { CHAT_ENTRY_VISIBLE, useChatWidget } from "./ChatWidgetProvider";
import { trackEvent } from "@/lib/analytics";

// Keep these two in sync by hand with their server-side counterparts —
// deliberately not a shared import, since lib/chat/rate-limit.ts holds a
// live in-memory Map that has no business existing in a client bundle,
// and the server is the actual source of truth for both limits regardless
// of what these say (see app/api/chat/route.ts / lib/chat/rate-limit.ts).
// These only drive the frontend's own hints/early cutoffs.
const MAX_INPUT_LENGTH = 500; // matches route.ts's MAX_USER_MESSAGE_LENGTH
// The one adjustable turn cap — counts questions the VISITOR asked (see
// turnCount below, which filters to role: "user"), not visitor+bot messages
// combined. Bump this single number to change the cap site-wide. Kept in
// sync by hand with lib/chat/rate-limit.ts's export of the same name (not a
// shared import — that file holds a live in-memory Map that has no business
// existing in a client bundle, and the server enforces this regardless of
// what the client thinks the cap is).
const MAX_TURNS_PER_SESSION = 10;

const CONTACT_EMAIL = "yitinghuang.design@gmail.com"; // same address Footer.tsx uses
const LINKEDIN_URL = "https://www.linkedin.com/in/yiting1995/"; // same URL Footer.tsx uses
const STREAM_ERROR_MARKER = " CHAT_ERROR "; // must match app/api/chat/route.ts
const EASE = [0.22, 1, 0.36, 1] as const; // same easing Reveal.tsx uses sitewide

// Shown as the bot's own final reply once MAX_TURNS_PER_SESSION is hit —
// a normal chat bubble, not a warning/error state, since this is the bot's
// own limitation rather than anything the visitor did wrong.
const TURN_LIMIT_MESSAGE =
  "That’s all this little bot can handle for now 🤖\nBut the real me is still around! Reach out on LinkedIn or by email :)";

// Empty-state quick-start prompts (on request, referenced from
// benshih.design's chat widget) — shown once, before the first message.
const SUGGESTED_PROMPTS = [
  "What kind of roles are you open to?",
  "I'd love to hire you",
  "Which case study should I start with?",
  "How did you build this portfolio?",
];

interface Message {
  role: "user" | "assistant";
  content: string;
  /** Marks the auto-appended turn-limit closing bubble (see
   *  TURN_LIMIT_MESSAGE) so it renders with the LinkedIn/Email buttons
   *  underneath instead of as a plain bubble. */
  isClosing?: boolean;
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path strokeLinecap="round" d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
      <path d="M17.65 2.35a.75.75 0 0 0-.78-.18L2.37 7.2a.75.75 0 0 0-.02 1.4l6.02 2.36 2.36 6.02a.75.75 0 0 0 1.4-.02l5.03-14.5a.75.75 0 0 0-.51-.61Z" />
    </svg>
  );
}

/** Three dots, staggered opacity pulse — the only "loading" affordance in
 *  the chat panel, built from existing tokens (bg-fg-secondary), not a
 *  new color. */
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-1 py-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-fg-secondary"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

// Matches the contact email or the literal word "LinkedIn" inside an
// assistant message — the two things the system prompt is now told to
// hand over directly instead of vague "just ask" filler (see
// app/api/chat/route.ts). Escaping isn't needed for CONTACT_EMAIL's "."
// characters since matching a superset of "." (any char) here is harmless.
const CONTACT_LINK_PATTERN = new RegExp(`(${CONTACT_EMAIL}|LinkedIn)`, "g");

/** Small clickable chip — light pill + external-link icon, on request
 *  referenced from a benshih.design contact card — for a contact link
 *  inside an otherwise plain-text chat bubble. bg-card-mint reused for its
 *  color only (this site's lightest pastel card token), not the "About Me"
 *  card meaning it normally carries elsewhere. */
function ContactChip({ href, label, onClick }: { href: string; label: string; onClick: () => void }) {
  const isExternal = href.startsWith("http");
  return (
    <a
      href={href}
      onClick={onClick}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="mx-0.5 inline-flex translate-y-[3px] items-center gap-1 rounded-full bg-card-mint px-2.5 py-1 text-body-sm font-medium text-fg"
    >
      {label}
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}

/** Assistant messages render through this instead of flat text, so a
 *  mentioned email/LinkedIn renders as a tappable ContactChip rather than
 *  text a visitor has to select and copy by hand. User messages skip this
 *  (rendered as plain text) — no need to link-ify what the visitor just
 *  typed themselves. */
function renderMessageContent(content: string) {
  return content.split(CONTACT_LINK_PATTERN).map((part, i) => {
    if (part === CONTACT_EMAIL) return (
        <ContactChip
          key={i}
          href={`mailto:${CONTACT_EMAIL}`}
          label={CONTACT_EMAIL}
          onClick={() => trackEvent("contact_click", { location: "chat_widget" })}
        />
      );
    if (part === "LinkedIn") return (
        <ContactChip
          key={i}
          href={LINKEDIN_URL}
          label="LinkedIn"
          onClick={() => trackEvent("linkedin_click", { location: "chat_widget" })}
        />
      );
    return part;
  });
}

export default function ChatWidget() {
  const { isOpen, open, close } = useChatWidget();
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turnLimitReached, setTurnLimitReached] = useState(false);
  // Quick v1 of "let the visitor get back to the question list" (on
  // request) — one boolean instead of deriving it from message state, so
  // both the "show again after every reply" and "header button brings it
  // back on demand" behaviors share the same flag/render spot rather than
  // two separate code paths. Starts true since the empty state already
  // wants it shown.
  const [showSuggestions, setShowSuggestions] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const turnCount = messages.filter((m) => m.role === "user").length;

  // Establishes the httpOnly session cookie (see app/api/chat/session/route.ts)
  // the first time the widget opens — not on page load, no point spending
  // that round trip on visitors who never open it.
  useEffect(() => {
    if (!isOpen || sessionReady || sessionError) return;
    let cancelled = false;
    fetch("/api/chat/session", { method: "POST" })
      .then((res) => {
        if (cancelled) return;
        if (res.ok) setSessionReady(true);
        else setSessionError(true);
      })
      .catch(() => {
        if (!cancelled) setSessionError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, sessionReady, sessionError]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isStreaming]);

  const trimmedInput = input.trim();
  const canSend = sessionReady && !isStreaming && !turnLimitReached && trimmedInput.length > 0 && input.length <= MAX_INPUT_LENGTH;

  /** `overrideText` lets the suggested-prompt buttons send directly
   *  without round-tripping through the input field's own state. */
  async function handleSend(overrideText?: string) {
    const text = overrideText ?? trimmedInput;
    if (!overrideText && !canSend) return;
    if (overrideText && (!sessionReady || isStreaming || turnLimitReached)) return;
    if (turnCount >= MAX_TURNS_PER_SESSION) {
      // Safety net only — normal flow disables the input the moment the
      // capping reply finishes streaming (see the post-stream check below),
      // so a visitor should never actually reach this via the UI. Dedupe
      // against the closing bubble in case it somehow wasn't appended yet.
      setTurnLimitReached(true);
      setMessages((prev) =>
        prev.some((mm) => mm.isClosing) ? prev : [...prev, { role: "assistant", content: TURN_LIMIT_MESSAGE, isClosing: true }]
      );
      return;
    }

    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setInput("");
    setError(null);
    setIsStreaming(true);
    setShowSuggestions(false);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      if (res.status === 401) {
        // Session cookie expired mid-conversation — drop the pending
        // placeholder and let the visitor try again (re-opening/re-sending
        // will re-establish a session via the effect above).
        setSessionReady(false);
        setMessages((prev) => prev.slice(0, -1));
        setError("Your session expired — please try sending that again.");
        return;
      }

      if (res.status === 429) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setMessages((prev) => prev.slice(0, -1));
        if (data?.error === "turn_limit") {
          // Server-side cap fired even though the client's own local
          // turnCount hadn't reached it yet (e.g. the page was refreshed
          // mid-conversation, resetting local state while the session
          // cookie's server-side count persisted) — still needs the same
          // closing bubble + disabled input as the normal path below.
          setMessages((prev) => [...prev, { role: "assistant", content: TURN_LIMIT_MESSAGE, isClosing: true }]);
          setTurnLimitReached(true);
        } else {
          setError("Too many messages — please wait a moment and try again.");
        }
        return;
      }

      if (!res.ok || !res.body) throw new Error("request_failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      let errorChecked = false;
      let isErrorStream = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });

        if (!errorChecked && full.length >= STREAM_ERROR_MARKER.length) {
          errorChecked = true;
          isErrorStream = full.startsWith(STREAM_ERROR_MARKER);
        }
        if (isErrorStream) continue; // keep draining silently, don't render the marker/partial text

        const streamedSoFar = full;
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: streamedSoFar };
          return updated;
        });
      }

      if (isErrorStream) {
        setMessages((prev) => prev.slice(0, -1));
        setError(full.slice(STREAM_ERROR_MARKER.length) || "Something went wrong. Please try again.");
      } else if (nextMessages.filter((mm) => mm.role === "user").length >= MAX_TURNS_PER_SESSION) {
        // This reply was the last one the cap allows — append the closing
        // bubble and disable the input right now, so the visitor never sees
        // a still-typable input that quietly does nothing on the next try.
        setMessages((prev) => [...prev, { role: "assistant", content: TURN_LIMIT_MESSAGE, isClosing: true }]);
        setTurnLimitReached(true);
      } else {
        // Normal reply, cap not hit — bring the suggestion chips back so
        // there's always an easy "next question" without hunting for the
        // header button.
        setShowSuggestions(true);
      }
    } catch {
      setMessages((prev) => prev.slice(0, -1));
      setError("Something went wrong. Please try again, or email Yiting directly.");
    } finally {
      setIsStreaming(false);
    }
  }

  const isLastAssistantEmpty =
    isStreaming && messages.length > 0 && messages[messages.length - 1].role === "assistant" && messages[messages.length - 1].content === "";

  return (
    <>
      {/* Disappears once the panel is open, rather than swapping to a
       *  close icon (on request, referenced from benshih.design) — the
       *  panel has its own close button in its header. Desktop-only now —
       *  on mobile the trigger lives in Header's nav bar instead (on
       *  request, referenced from a benshih.design nav-bar screenshot),
       *  since the mobile panel below opens fullscreen rather than
       *  floating in this same corner. */}
      {CHAT_ENTRY_VISIBLE && !isOpen && (
        // Custom circular button, not <Button>'s locked rounded-lg/40px
        // square shape (same reasoning as the panel's close/send buttons
        // below) — 56px, rounded-full, shadow-float (this site's
        // "floating fixed UI chrome" token, not shadow-hover's card-lift
        // one), plus a faint border-border outline.
        <button
          type="button"
          aria-label="Chat about Yiting"
          onClick={open}
          className="fixed right-8 bottom-8 z-40 hidden h-14 w-14 items-center justify-center rounded-full border border-border bg-fg shadow-float md:flex"
        >
          <ChatAvatarIcon />
        </button>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: EASE }}
            role="dialog"
            aria-label="Chat about Yiting"
            // Not <GlassCard> here — GlassCard's locked shape is
            // mx-auto/max-w-[1200px] with 28-56px padding, built for
            // full-width page sections; forcing that onto a compact widget
            // would leave almost no room for the actual chat UI. Same
            // visual surface (bg-dot-grid texture, gradient, shadow-card,
            // backdrop-blur) recomposed at a padding scale that fits a
            // compact panel instead — no new colors/shadows, just different
            // existing spacing values.
            //
            // Mobile (on request, referenced from a benshih.design
            // screenshot): fullscreen, not a floating card — top-0/bottom-0
            // fills the viewport height, and left-1/2 + -translate-x-1/2 +
            // w-full max-w-[550px] centers it explicitly (NOT the
            // left-0/right-0/mx-auto "over-constrained" trick — that
            // doesn't actually resolve to centering here, verified by
            // screenshot: it left the panel pinned to the right edge
            // instead). Caps at 550px and centers on anything wider (a
            // tablet in portrait, say) while still reading as edge-to-edge
            // "fullscreen" on any narrower phone. z-[110] sits above
            // Header's mobile nav row (z-[100]) so it fully covers that
            // row while open, matching the reference's fullscreen takeover.
            //
            // Desktop: unchanged floating-card behavior — cancels every
            // mobile positioning value before md:right-8/md:bottom-8
            // reinstate the original corner anchor (same spot as the
            // trigger button above), with the original fixed height/width/
            // radius restored.
            className="bg-dot-grid fixed top-0 bottom-0 left-1/2 z-[110] w-full max-w-[550px] -translate-x-1/2 flex flex-col overflow-hidden bg-gradient-to-br from-white/88 via-white/76 to-white/70 shadow-card backdrop-blur-[12px] md:top-auto md:bottom-8 md:left-auto md:right-8 md:z-40 md:h-[70vh] md:max-h-[560px] md:w-[550px] md:max-w-[550px] md:translate-x-0 md:rounded-2xl"
          >
            {/* pt-[max(12px,env(safe-area-inset-top))] keeps the header
                clear of a notch/status bar in mobile fullscreen mode —
                resolves to the same 12px as before on desktop and on any
                mobile browser without a safe-area inset. */}
            <div className="relative z-[1] flex items-center justify-between border-b border-border px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
              <div>
                <p className="text-h4 tracking-[-0.01em] text-fg">Yiting AI</p>
                <p className="text-caption text-fg-secondary">Ask anything about Yiting</p>
              </div>
              {/* Round, not Button's locked rounded-lg square — on request,
                  referenced from the same benshih.design widget. Existing
                  neutral tokens (bg-bg-alt/text-fg-secondary, same pairing
                  as Button's "third" hover state), just a different shape
                  than the shared component offers. */}
              <div className="flex shrink-0 items-center gap-2">
                {/* v1 of "let the visitor get back to the question list"
                    (on request) — brings the suggestion chips back
                    on demand regardless of where the conversation is,
                    same showSuggestions flag the after-every-reply
                    reappearance uses. Hidden once the turn cap is hit —
                    there's nothing left to suggest into at that point. */}
                {!turnLimitReached && (
                  <button
                    type="button"
                    aria-label="Show suggested questions"
                    onClick={() => setShowSuggestions(true)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-bg-alt text-fg-secondary transition-colors duration-200 hover:bg-border hover:text-fg"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close chat"
                  onClick={close}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-bg-alt text-fg-secondary transition-colors duration-200 hover:bg-border hover:text-fg"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>

            <div ref={scrollRef} className="relative z-[1] flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.length === 0 && (
                <div className="flex flex-col gap-4">
                  <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-card-sand">
                    <div className="relative h-16 w-16 overflow-hidden rounded-full">
                      <Image
                        src="/images/yiting_pixelart.png"
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover object-top"
                      />
                    </div>
                  </div>
                  <p className="text-h4 tracking-[-0.01em] text-fg">What would you like to know about Yiting?</p>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.isClosing ? (
                    // Turn-limit closing message — a normal assistant bubble
                    // (same bg-white/shadow-card as any other reply, no
                    // warning/error color: this is the bot's own limit, not
                    // something the visitor did wrong), with the two contact
                    // links underneath via the shared <Button> "third"
                    // (outline) variant — never the solid primary CTA look.
                    <div className="flex max-w-[85%] flex-col items-start gap-2">
                      <div className="rounded-xl bg-white px-3.5 py-2.5 text-body-sm whitespace-pre-line text-fg shadow-card">
                        {m.content}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          href={LINKEDIN_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="third"
                          onClick={() => trackEvent("linkedin_click", { location: "chat_widget" })}
                        >
                          LinkedIn
                        </Button>
                        <Button
                          href={`mailto:${CONTACT_EMAIL}`}
                          variant="third"
                          onClick={() => trackEvent("contact_click", { location: "chat_widget" })}
                        >
                          Email
                        </Button>
                      </div>
                    </div>
                  ) : m.role === "assistant" && i === messages.length - 1 && isLastAssistantEmpty ? (
                    <div className="max-w-[85%] rounded-xl bg-white px-3.5 py-2.5 shadow-card">
                      <TypingIndicator />
                    </div>
                  ) : (
                    m.content && (
                      <div
                        className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-body-sm whitespace-pre-line ${
                          m.role === "user" ? "bg-fg text-bg" : "bg-white text-fg shadow-card"
                        }`}
                      >
                        {m.role === "assistant" ? renderMessageContent(m.content) : m.content}
                      </div>
                    )
                  )}
                </div>
              ))}
              {/* Shared by the empty state (right after the greeting above,
                  since messages.map renders nothing yet) and "after every
                  reply" (option 2, on request) — one render spot instead of
                  two copies of this list. */}
              {showSuggestions && !turnLimitReached && (
                <div className="flex flex-col gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void handleSend(prompt)}
                      disabled={!sessionReady || isStreaming}
                      className="rounded-full border border-border bg-bg-alt px-4 py-2.5 text-left text-body-sm text-fg transition-colors duration-200 hover:border-fg disabled:opacity-60"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
              {sessionError && (
                <p className="text-body-sm text-fg-secondary">
                  ⚠️ Couldn&apos;t start the chat. Please refresh and try again, or email{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    onClick={() => trackEvent("contact_click", { location: "chat_widget" })}
                    className="underline"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              )}
              {error && <p className="text-body-sm text-fg-secondary">⚠️ {error}</p>}
            </div>

            {/* pb-[max(12px,env(safe-area-inset-bottom))] clears the home
                indicator in mobile fullscreen mode — same 12px as before
                everywhere else. */}
            <div className="relative z-[1] border-t border-border p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
              {/* Stays mounted (rather than being swapped out) once the turn
                  cap is hit — just disabled with a placeholder explaining
                  why, so it never looks like a still-typable input that
                  quietly does nothing. */}
              <div className="flex items-end gap-2">
                {/* rounded-full pill, not Button/textarea's usual
                    rounded-lg — on request, matching the reference's
                    pill-shaped input row. */}
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, MAX_INPUT_LENGTH))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder={
                    turnLimitReached
                      ? "Conversation ended — reach out above"
                      : sessionReady
                        ? "Ask anything about Yiting…"
                        : "Starting chat…"
                  }
                  rows={1}
                  disabled={!sessionReady || isStreaming || turnLimitReached}
                  className="max-h-24 flex-1 resize-none rounded-full border border-border bg-white px-4 py-2.5 text-body-sm text-fg outline-none focus:border-fg disabled:opacity-60"
                />
                {/* Round send button — --color-available (the site's
                    existing muted sage-green token) reused here for
                    its color, not the low-key-status-indicator role it
                    normally plays elsewhere; still no new color. canSend
                    already folds in turnLimitReached, so this disables
                    itself the same moment the input does. */}
                <button
                  type="button"
                  aria-label="Send message"
                  onClick={() => void handleSend()}
                  disabled={!canSend}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-available text-bg transition-opacity duration-200 disabled:opacity-50"
                >
                  <SendIcon />
                </button>
              </div>
              {!turnLimitReached && (
                <p className="mt-1.5 text-caption text-fg-secondary">
                  {input.length}/{MAX_INPUT_LENGTH}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
