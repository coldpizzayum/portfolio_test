"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { PreviewFan, type HeroPreviewImage } from "./HeroPreviewWord";

/**
 * Underlined domain word in the Hero intro (B2B, FinTech…), linking
 * straight to its case study page. On mouse
 * hover the word turns text-cta-text and a small label follows the
 * cursor listing the case study titles behind that domain, each cut to
 * one line (truncate). Mouse-only
 * (pointerType check): touch taps don't open it, since there's no hover
 * to close it again. The label is portaled to <body> so `position: fixed`
 * tracks the viewport regardless of any transformed ancestor.
 * Hover also slides a preview image up from behind the word — the same
 * PreviewFan the headline words use, sized up in em for body text.
 */
export default function HeroDomainWord({
  children,
  href,
  titles,
  images,
}: {
  children: string;
  href: string;
  titles: string[];
  images: HeroPreviewImage[];
}) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const track = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setPos({ x: e.clientX, y: e.clientY });
  };

  return (
    <>
      <Link
        href={href}
        className="group relative inline-block cursor-pointer transition-colors hover:z-10 hover:text-cta-text"
        onPointerEnter={track}
        onPointerMove={track}
        onPointerLeave={() => setPos(null)}
      >
        <PreviewFan images={images} cardClassName="h-[4em] w-[6em]" />
        <span className="relative z-[2] underline underline-offset-2">{children}</span>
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
