"use client";

import { useState } from "react";

/** A small drawn cup of tea next to the footer heading. Hovering rocks the
 *  cup once and lets the tea bag's tag swing (.teacup-* in globals.css). It
 *  always plays to the end, even if the cursor leaves halfway. */
export default function TeaCup() {
  const [isRocking, setIsRocking] = useState(false);

  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0"
      onPointerEnter={() => setIsRocking(true)}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        data-rocking={isRocking}
        onAnimationEnd={(event) => {
          // The tag's own animation bubbles up here too.
          if (event.target === event.currentTarget) setIsRocking(false);
        }}
        className="teacup size-[1.25em] overflow-visible stroke-fg"
      >
        <path className="stroke-fg-secondary" d="M22 15c-3-3 3-5 0-9M32 15c-3-3 3-5 0-9" />
        {/* Handle, foot, glass */}
        <path d="M46 29c11-3 13 13-4 15" />
        <path className="fill-card-sky" d="M20 54h16l2 4H18z" />
        <path className="fill-white" d="M9 24c0 18 7 30 19 30s19-12 19-30z" />
        {/* Tea, with the tea bag in it */}
        <path className="fill-card-sand stroke-none" d="M11 33c1.5 12 7.5 19.5 17 19.5S43.5 45 45 33z" />
        <path className="fill-card-sand-text stroke-none opacity-30" d="M20 38l3-2.5h5l3 2.5v9H20z" />
        <path className="stroke-white" strokeWidth="2" d="M14 30c.5 5 1.5 8 3 11" />
        <ellipse className="fill-card-sky" cx="28" cy="24" rx="19" ry="4.5" />
        {/* String and tag, hanging over the rim */}
        <g className="teacup-tag">
          <path strokeWidth="1.5" d="M37 27v10" />
          <path className="fill-card-salmon" strokeWidth="2" d="M33 39l2-2h4l2 2v9h-8z" />
        </g>
      </svg>
    </span>
  );
}
