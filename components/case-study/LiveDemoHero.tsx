"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Button from "../Button";

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path strokeLinecap="round" d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}

/**
 * Case study hero image that doubles as the entry point to a live app demo
 * (set via `liveDemo` in data/caseStudies.ts). Hovering shows a "Try the
 * live demo" label that follows the cursor; clicking opens the app in a
 * phone-sized iframe, using the same createPortal lightbox pattern as
 * HeroVideoCard/SpotlightCard (fixed scrim, Esc/backdrop/close button).
 *
 * The cursor label is portaled to document.body too: the hero sits inside
 * hover-tilt + Reveal, both of which set `transform`, and a transformed
 * ancestor would turn the label's `position: fixed` into "fixed to that
 * ancestor" instead of the viewport.
 */
export default function LiveDemoHero({
  heroImage,
  title,
  demo,
}: {
  heroImage: string;
  title: string;
  demo: { src: string; title: string };
}) {
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const cursorRef = useRef({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Position via refs, not state — mousemove fires every frame and nothing
  // else needs to re-render when the cursor moves.
  const placeLabel = () => {
    const { x, y } = cursorRef.current;
    if (labelRef.current) labelRef.current.style.transform = `translate(${x + 16}px, ${y + 16}px)`;
  };
  const moveLabel = (e: React.MouseEvent) => {
    cursorRef.current = { x: e.clientX, y: e.clientY };
    placeLabel();
  };
  // Callback ref: the label mounts one render after mouseenter, so place it
  // at the last known cursor position the moment it exists (otherwise it
  // flashes at the viewport's top-left until the next mousemove).
  const setLabelRef = (el: HTMLSpanElement | null) => {
    labelRef.current = el;
    placeLabel();
  };

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        aria-label="Try the live demo"
        onClick={() => {
          setIsHovering(false);
          setIsOpen(true);
        }}
        onMouseEnter={(e) => {
          setIsHovering(true);
          moveLabel(e);
        }}
        onMouseMove={moveLabel}
        onMouseLeave={() => setIsHovering(false)}
        className="hover-tilt relative block aspect-video w-full cursor-pointer overflow-hidden rounded-2xl bg-bg-alt md:w-2/5"
      >
        <Image
          src={heroImage}
          alt={`${title} — hero screenshot`}
          fill
          priority
          sizes="(min-width: 768px) 620px, 100vw"
          className="object-cover"
        />
      </button>

      {/* No SSR "mounted" gate needed: both flags start false and only flip
       *  from client-side pointer events, well after hydration. */}
      {isHovering &&
        !isOpen &&
        createPortal(
          <span ref={setLabelRef} className="pointer-events-none fixed top-0 left-0 z-[200]">
            <Button as="span" variant="secondary" className="whitespace-nowrap shadow-float">
              Try the live demo
            </Button>
          </span>,
          document.body
        )}

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-fg/80 p-6 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          >
            <div
              className="relative aspect-[39/80] max-h-[85vh] w-full max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                as="button"
                variant="secondary"
                square
                ariaLabel="Close demo"
                onClick={() => setIsOpen(false)}
                className="absolute -top-14 right-0"
              >
                <CloseIcon />
              </Button>
              <iframe
                src={demo.src}
                title={demo.title}
                className="h-full w-full overflow-hidden rounded-2xl bg-bg shadow-hover"
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
