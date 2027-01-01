"use client";

import { useEffect, useState, type RefObject } from "react";
import { motion, useAnimate, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PillPosition {
  left: number;
  width: number;
}

/**
 * Position of the `data-pill="<key>"` child inside a `relative` track, or null
 * when `key` is null. Re-measured when the track resizes (e.g. fonts load).
 */
export function usePillPosition(trackRef: RefObject<HTMLElement | null>, key: string | null): PillPosition | null {
  const [position, setPosition] = useState<PillPosition | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(() => {
      const target = key === null ? null : track.querySelector<HTMLElement>(`[data-pill="${CSS.escape(key)}"]`);
      setPosition(target ? { left: target.offsetLeft, width: target.offsetWidth } : null);
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [trackRef, key]);

  return position;
}

/**
 * The background pill that slides behind the selected item of a segmented
 * control — shared by the nav and the heatmap's GitHub / Claude Code toggle so
 * they move the same way: a springy slide, with the pill flattening a little
 * on the way and popping back when it lands. Goes before the items in the
 * track; the items need `relative z-10`.
 */
export default function SlidingPill({ position, className }: { position: PillPosition; className?: string }) {
  const reduceMotion = useReducedMotion();
  const [innerRef, animate] = useAnimate<HTMLSpanElement>();
  const [settledLeft, setSettledLeft] = useState(position.left);
  const { left, width } = position;

  useEffect(() => {
    if (left === settledLeft) return;
    if (!reduceMotion) animate(innerRef.current, { scaleY: [1, 0.72, 1.06, 1] }, { duration: 0.45, ease: "easeOut" });
    // Remembered so the first render, and plain resizes, don't squash.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettledLeft(left);
  }, [left, settledLeft, reduceMotion, animate, innerRef]);

  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-1"
      initial={false}
      animate={{ left, width }}
      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 26 }}
    >
      <span ref={innerRef} className={cn("block h-full w-full rounded-full", className)} />
    </motion.span>
  );
}
