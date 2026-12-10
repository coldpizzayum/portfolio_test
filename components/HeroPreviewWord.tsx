"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { useHoverConfetti } from "@/lib/useHoverConfetti";

export interface HeroPreviewImage {
  src: string;
  alt: string;
}

/**
 * Rest pose for each card once fanned out, keyed by how many cards the
 * word has. Last entry renders on top (the "front" card). Offsets are in
 * em so the fan scales with the headline's fluid text-h1 size. Adapted
 * from onepagelove.com's hero (on request), but anchored at the word's
 * cap height instead of its underline — at text-h1 size, cards that sit on
 * the underline cover the word itself.
 */
const FAN_POSES: Record<number, { x: string; y: string; r: string }[]> = {
  1: [{ x: "-50%", y: "0em", r: "-3deg" }],
  2: [
    { x: "calc(-50% - 0.3em)", y: "-0.1em", r: "-9deg" },
    { x: "calc(-50% + 0.3em)", y: "0em", r: "7deg" },
  ],
  3: [
    { x: "calc(-50% - 0.3em)", y: "-0.2em", r: "-9deg" },
    { x: "calc(-50% + 0.3em)", y: "-0.22em", r: "8deg" },
    { x: "-50%", y: "0em", r: "-2deg" },
  ],
};

/**
 * The card fan itself: a zero-size anchor near the top of the letters of
 * whatever `group` element contains it, clipped along its bottom edge so
 * cards only ever show above that line. Shared by HeroPreviewWord and
 * HeroDomainWord. `cardClassName` sets the card size (em-based, so it
 * follows the surrounding font size; defaults to the headline's size).
 */
export function PreviewFan({
  images,
  cardClassName = "h-[1.3em] w-[1.9em]",
}: {
  images: HeroPreviewImage[];
  cardClassName?: string;
}) {
  const poses = FAN_POSES[images.length] ?? FAN_POSES[3];

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-[0.72em] left-1/2 z-[1] h-0 w-0 [clip-path:inset(-20em_-20em_0_-20em)]"
    >
      {images.slice(0, 3).map((image, i) => (
        <span
          key={image.src}
          className={cn(
            "absolute bottom-0 left-0 origin-bottom overflow-hidden rounded-lg border-2 border-white bg-white opacity-0 shadow-hover transition-[translate,rotate,scale,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [scale:0.86] [translate:-50%_60%] group-hover:opacity-100 group-hover:[rotate:var(--r)] group-hover:[scale:1] group-hover:[transition-delay:var(--d)] group-hover:[translate:var(--x)_var(--y)] motion-reduce:transition-none",
            cardClassName
          )}
          style={
            {
              "--x": poses[i].x,
              "--y": poses[i].y,
              "--r": poses[i].r,
              "--d": `${(images.length - i - 1) * 65}ms`,
            } as CSSProperties
          }
        >
          <Image src={image.src} alt="" fill sizes="240px" className="object-cover object-top" />
        </span>
      ))}
    </span>
  );
}

/**
 * Underlined headline word that fans out a small stack of preview images
 * on hover; the underline is always cta-text, and the word itself turns
 * cta-text while hovered. Card motion is pure CSS (group-hover); the
 * cards are decorative (aria-hidden) and hover-only — Tailwind's hover
 * variants already skip touch-only devices.
 *
 * Stacking: the hovered word lifts itself (hover:z-10) above the other
 * preview words, so its cards cover the headline line above — otherwise
 * an earlier word's own z-[2] text layer would paint over them. Inside,
 * the word's text sits in its own z-[2] layer with a soft
 * bg-colored halo (::before) behind it, so cards that rise past the
 * underline read as coming out from *behind* the word. The card layer
 * is PreviewFan above.
 *
 * Hover also fires the same small confetti burst as the Hero photo, at
 * the moment the cards start sliding out (0ms delay). That's the only
 * reason this is a client component; the fan itself is still CSS.
 */
export default function HeroPreviewWord({
  children,
  images,
  className,
}: {
  children: string;
  images: HeroPreviewImage[];
  className?: string;
}) {
  const confetti = useHoverConfetti<HTMLSpanElement>({ delay: 0, zIndex: 50 });

  return (
    <span
      className={cn("group relative inline-block cursor-pointer whitespace-nowrap hover:z-10", className)}
      {...confetti}
    >
      <PreviewFan images={images} />
      <span className="relative z-[2] underline decoration-cta-text transition-colors group-hover:text-cta-text decoration-[0.07em] underline-offset-[0.12em] before:absolute before:inset-[0_-0.18em] before:-z-10 before:bg-gradient-to-b before:from-transparent before:via-bg before:to-transparent before:opacity-0 before:transition-opacity group-hover:before:opacity-100">
        {children}
      </span>
    </span>
  );
}
