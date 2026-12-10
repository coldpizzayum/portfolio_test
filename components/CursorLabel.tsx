"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/**
 * Small dark label that follows the mouse cursor while hovering something
 * — used by Hero's domain words, "Dicas Inventory." and the case study
 * Overview video. Mouse-only (pointerType check): touch taps don't open
 * it, since there's no hover to close it again. Portaled to <body> so
 * `position: fixed` tracks the viewport regardless of any transformed
 * ancestor.
 */
type Pos = { x: number; y: number };

export function useCursorLabel() {
  const [pos, setPos] = useState<Pos | null>(null);
  const track = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setPos({ x: e.clientX, y: e.clientY });
  };
  return { pos, handlers: { onPointerEnter: track, onPointerMove: track, onPointerLeave: () => setPos(null) } };
}

/** One line per entry, each cut to a single line unless `wrap` is set. */
export function CursorLabel({ pos, lines, wrap = false }: { pos: Pos; lines: string[]; wrap?: boolean }) {
  if (lines.length === 0) return null;
  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-[150] flex max-w-[280px] flex-col gap-1 overflow-hidden rounded-lg bg-fg px-3 py-2 text-caption text-bg shadow-float"
      // Clamped so the 280px-max label never runs off the right edge.
      style={{ left: Math.min(pos.x + 16, window.innerWidth - 296), top: pos.y + 20 }}
    >
      {lines.map((line) => (
        <span key={line} className={wrap ? undefined : "truncate"}>
          {line}
        </span>
      ))}
    </div>,
    document.body
  );
}

/** Inline text with a cursor-following note on hover — e.g. the Hero's
 *  "Dicas Inventory." → "Live demo". With `href`, it's an external link
 *  opening in a new tab. */
export function HoverNote({
  children,
  note,
  href,
  className,
}: {
  children: string;
  note: string;
  href?: string;
  className?: string;
}) {
  const { pos, handlers } = useCursorLabel();
  return (
    <>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className={cn("cursor-pointer", className)} {...handlers}>
          {children}
        </a>
      ) : (
        <span className={cn("cursor-pointer", className)} {...handlers}>
          {children}
        </span>
      )}
      {pos && <CursorLabel pos={pos} lines={[note]} />}
    </>
  );
}

/** Block wrapper with a cursor-following note on hover — the note wraps
 *  onto several lines instead of being truncated. */
export function CursorNote({ children, note, className }: { children: ReactNode; note: string; className?: string }) {
  const { pos, handlers } = useCursorLabel();
  return (
    <div className={className} {...handlers}>
      {children}
      {pos && <CursorLabel pos={pos} lines={[note]} wrap />}
    </div>
  );
}
