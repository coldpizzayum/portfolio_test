"use client";

import type { ReactNode } from "react";
import { useHoverConfetti } from "@/lib/useHoverConfetti";

// 0ms — the burst fires together with the pop-out photos starting to
// spring out (on request; an earlier 500ms, timed to their landing, read
// as too late).
const CONFETTI_DELAY_MS = 0;

/**
 * Client wrapper for Hero's `group/photo` block (Hero itself is a server
 * component). Exists only to attach the hover confetti — the className is
 * Hero's original, unchanged. The listener sits here, not on the tilted
 * `hover-tilt` frame inside, so the burst origin isn't skewed by its
 * rotation. zIndex 50: above this block's own hover:z-10, below the fixed
 * Header (z-[100]).
 */
export default function HeroPhoto({ children }: { children: ReactNode }) {
  const handlers = useHoverConfetti<HTMLDivElement>({ delay: CONFETTI_DELAY_MS, zIndex: 50 });
  return (
    <div className="group/photo relative hover:z-10 mt-9 ml-2 shrink-0 md:mt-0 md:mr-6 md:ml-0" {...handlers}>
      {children}
    </div>
  );
}
