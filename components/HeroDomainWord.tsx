"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";

/**
 * Underlined domain word in the Hero intro (B2B, FinTech…), linking to
 * the /case-study index. On mouse
 * hover the word turns text-cta-text and a small label follows the
 * cursor listing the case study titles behind that domain, each cut to
 * one line (truncate). Mouse-only
 * (pointerType check): touch taps don't open it, since there's no hover
 * to close it again. The label is portaled to <body> so `position: fixed`
 * tracks the viewport regardless of any transformed ancestor.
 */
export default function HeroDomainWord({ children, titles }: { children: string; titles: string[] }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const track = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setPos({ x: e.clientX, y: e.clientY });
  };

  return (
    <>
      <Link
        href="/case-study"
        className="cursor-pointer underline underline-offset-2 transition-colors hover:text-cta-text"
        onPointerEnter={track}
        onPointerMove={track}
        onPointerLeave={() => setPos(null)}
      >
        {children}
      </Link>
      {pos &&
        titles.length > 0 &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-[150] flex max-w-[280px] flex-col overflow-hidden gap-1 rounded-lg bg-fg px-3 py-2 text-caption text-bg shadow-float"
            // Clamped so the 280px-max label never runs off the right edge.
            style={{ left: Math.min(pos.x + 16, window.innerWidth - 296), top: pos.y + 20 }}
          >
            {titles.map((title) => (
              <span key={title} className="truncate">
                {title}
              </span>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}
