"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CSSProperties } from "react";
import Button from "./Button";

function PlayIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
      <path d="M6.5 4.35v11.3a.9.9 0 0 0 1.36.78l9.4-5.65a.9.9 0 0 0 0-1.56l-9.4-5.65a.9.9 0 0 0-1.36.78Z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path strokeLinecap="round" d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}

/**
 * The fan deck's video card.
 *
 * - Resting: autoplay/muted/loop, clear, no overlay.
 * - Hover: pauses the video, blurs it (`blur-[4px]`), fades in a centered
 *   play button.
 * - Click the button: opens a lightbox — a *fresh* <video> (always starts
 *   at 0:00, no reset logic needed), dark scrim backdrop (`bg-fg/80`,
 *   matches the rest of the site's overlay color), native controls.
 *
 * The lightbox is rendered via `createPortal` into `document.body` —
 * without this, it inherits a stacking context from its ancestor fan-card
 * wrapper (`fan-card-item`, which sets `position: relative` + an inline
 * `zIndex` for the fan's overlap effect), so `position: fixed` alone
 * doesn't escape it: the lightbox would render *behind* sibling fan cards
 * that have a higher local z-index (e.g. "Recent work", first in the deck)
 * instead of covering the whole viewport like a real modal should. This
 * was a real bug, not a hypothetical — confirmed by screenshot, "Recent
 * work" rendering on top of and clickable through the open lightbox.
 *
 * `shape="avatar"` (on request, for the circular headshot spot next to the
 * Hero headline) and `shape="square"` (on request, a later redesign of
 * that same spot — bigger, square with large rounded corners instead of a
 * circle) both swap the rotated rectangle for a small static shape —
 * `hover-tilt` (same family as the "Based in Berlin" badge) instead of
 * `fan-card-rotate`, which needs a `.fan-card-item`/`.fan-card-deck`
 * ancestor for its push-apart choreography that doesn't exist outside the
 * deck. `rotation` is ignored in both shapes. `shape="polaroid"` (on
 * request, from a hero mockup) is the square video inside a tilted white
 * frame; `bg` is ignored there since the frame itself is the surface.
 */
export default function HeroVideoCard({
  bg,
  rotation,
  shape = "card",
}: {
  bg: string;
  rotation: number;
  shape?: "card" | "avatar" | "square" | "polaroid";
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleMouseEnter = () => {
    setIsHovering(true);
    videoRef.current?.pause();
  };
  const handleMouseLeave = () => {
    setIsHovering(false);
    void videoRef.current?.play();
  };

  // Lightbox open: block page scroll behind it, let Escape close it —
  // standard modal expectations, not specific to this component.
  useEffect(() => {
    if (!isModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen]);

  const showOverlay = isHovering && !isModalOpen;

  return (
    <>
      <div
        className={
          shape === "avatar"
            ? `hover-tilt relative h-[120px] w-[120px] shrink-0 overflow-hidden rounded-full shadow-float md:h-[150px] md:w-[150px] ${bg}`
            : shape === "square"
              ? `hover-tilt relative h-[220px] w-[220px] shrink-0 overflow-hidden rounded-[32px] shadow-float md:h-[260px] md:w-[260px] ${bg}`
              : shape === "polaroid"
                ? `hover-tilt relative h-[236px] w-[236px] shrink-0 rotate-[4deg] rounded-[28px] bg-white p-3 shadow-float md:h-[260px] md:w-[260px]`
                : `fan-card-rotate relative h-[286px] w-[256px] overflow-hidden rounded-[20px] shadow-[0_4px_16px_rgba(16,24,40,0.08),0_0_0_1px_rgba(0,0,0,0.04)] hover:shadow-hover xl:h-[360px] xl:w-[320px] xl:rounded-[24px] ${bg}`
        }
        style={shape !== "card" ? undefined : ({ "--rotate": `${rotation}deg` } as CSSProperties)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <video
          ref={videoRef}
          src="/videos/intro.mp4"
          poster="/images/intro-poster.png"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Yiting Huang — self intro"
          className={`h-full w-full object-cover transition-[filter] duration-300 ${
            shape === "avatar" ? "rounded-full" : shape === "square" ? "rounded-[32px]" : shape === "polaroid" ? "rounded-[18px]" : "rounded-[20px] xl:rounded-[24px]"
          } ${showOverlay ? "blur-[4px]" : "blur-none"}`}
        />

        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
            showOverlay ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {/* Hand-cut size (h-14 w-14) — doesn't reuse Button's square prop,
              which is fixed at 40px; this button is bigger by design. */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            aria-label="Play video"
            className="flex h-14 w-14 items-center justify-center rounded-full bg-bg text-fg shadow-float transition-transform duration-200 hover:scale-105"
          >
            <PlayIcon />
          </button>
        </div>
      </div>

      {/* No SSR-safety "mounted" gate needed: isModalOpen starts false and
       *  can only flip true from a client-side click, well after hydration
       *  — document.body is never referenced during server rendering. */}
      {isModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-fg/80 p-6 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          >
            <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
              <Button
                as="button"
                variant="secondary"
                square
                ariaLabel="Close video"
                onClick={() => setIsModalOpen(false)}
                className="absolute -top-14 right-0"
              >
                <CloseIcon />
              </Button>
              {/* Fresh element, not the small card's — mounting it here
               *  means it always starts at 0:00 with no extra state to
               *  reset. */}
              <video
                src="/videos/intro.mp4"
                poster="/images/intro-poster.png"
                autoPlay
                controls
                playsInline
                aria-label="Yiting Huang — self intro"
                className="w-full rounded-2xl shadow-hover"
              >
                {/* Only on this expanded video, not the small looping
                    preview card (that one's silent/muted, captions don't
                    apply). Native `controls` picks this up automatically
                    as a CC toggle. */}
                <track kind="subtitles" src="/videos/self-intro.vtt" srcLang="en" label="English" default />
              </video>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
