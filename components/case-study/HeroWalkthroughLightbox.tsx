"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Button from "../Button";
import WorkBadge from "../WorkBadge";
import { CursorLabel, useCursorLabel } from "../CursorLabel";
import InventoryWalkthrough from "./InventoryWalkthrough";

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path strokeLinecap="round" d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}

/**
 * Dicas' case study hero: the screenshot is the last frame of the scroll
 * walkthrough, so clicking it opens that walkthrough fullscreen instead of
 * keeping a 520vh section on the page. An always-visible badge (touch has no
 * hover) plus a CursorLabel note on mouse hover say it's clickable.
 *
 * The panel is portaled, fixed inset-0, with an h-nav header bar (title +
 * close) above a scroll container that drives InventoryWalkthrough via
 * `scrollerRef` — the page behind is scroll-locked. Esc or the close button
 * dismiss it; a backdrop click doesn't, since the whole panel is the
 * walkthrough (scrolling, step dots). No enter animation: the walkthrough's
 * sticky iframe must not sit inside a transformed ancestor.
 */
export default function HeroWalkthroughLightbox({ src, alt }: { src: string; alt: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const { pos, handlers } = useCursorLabel();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.querySelector("button")?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open the interactive demo"
        className="hover-tilt relative block aspect-video w-full cursor-pointer overflow-hidden rounded-2xl bg-bg-alt md:w-2/5"
        {...handlers}
      >
        <Image src={src} alt={alt} fill priority sizes="(min-width: 768px) 620px, 100vw" className="object-cover" />
        <WorkBadge className="absolute bottom-3 left-3">▶ Interactive demo</WorkBadge>
      </button>
      {pos && !isOpen && <CursorLabel pos={pos} lines={["Click to try the interactive demo"]} />}

      {isOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Interactive demo of Inventory OS"
            className="fixed inset-0 z-[200] flex flex-col bg-bg"
          >
            <div className="flex h-nav shrink-0 items-center justify-between gap-4 px-shell md:px-shell-lg">
              <p className="text-body-sm text-fg">
                Interactive demo<span className="hidden sm:inline"> · scroll to move through five steps</span>
              </p>
              <div ref={closeRef}>
                <Button as="button" variant="secondary" square ariaLabel="Close" onClick={() => setIsOpen(false)}>
                  <CloseIcon />
                </Button>
              </div>
            </div>
            <div ref={scrollerRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <InventoryWalkthrough scrollerRef={scrollerRef} />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
