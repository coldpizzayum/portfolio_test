"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { cn } from "@/lib/utils";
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
type Pos = { x: number; y: number };

/** Mouse-only cursor tracking for CursorLabel (see the file comment). */
function useCursorLabel() {
  const [pos, setPos] = useState<Pos | null>(null);
  const track = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setPos({ x: e.clientX, y: e.clientY });
  };
  return { pos, handlers: { onPointerEnter: track, onPointerMove: track, onPointerLeave: () => setPos(null) } };
}

/** Small dark label that follows the cursor, one truncated line per entry. */
function CursorLabel({ pos, lines }: { pos: Pos; lines: string[] }) {
  if (lines.length === 0) return null;
  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-[150] flex max-w-[280px] flex-col gap-1 overflow-hidden rounded-lg bg-fg px-3 py-2 text-caption text-bg shadow-float"
      // Clamped so the 280px-max label never runs off the right edge.
      style={{ left: Math.min(pos.x + 16, window.innerWidth - 296), top: pos.y + 20 }}
    >
      {lines.map((line) => (
        <span key={line} className="truncate">
          {line}
        </span>
      ))}
    </div>,
    document.body
  );
}

/** Inline text with a cursor-following note on hover (no link) — e.g. the
 *  Hero's "Dicas Inventory." → "Coming soon". */
export function HoverNote({ children, note, className }: { children: string; note: string; className?: string }) {
  const { pos, handlers } = useCursorLabel();
  return (
    <>
      <span className={cn("cursor-pointer", className)} {...handlers}>
        {children}
      </span>
      {pos && <CursorLabel pos={pos} lines={[note]} />}
    </>
  );
}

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
  const { pos, handlers } = useCursorLabel();

  return (
    <>
      <Link
        href={href}
        className="group relative inline-block cursor-pointer transition-colors hover:z-10 hover:text-cta-text"
        {...handlers}
      >
        <PreviewFan images={images} cardClassName="h-[4em] w-[6em]" />
        <span className="relative z-[2] underline underline-offset-2">{children}</span>
      </Link>
      {pos && <CursorLabel pos={pos} lines={titles} />}
    </>
  );
}
