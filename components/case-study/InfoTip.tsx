"use client";

import { useEffect, useId, useRef, useState } from "react";

/** The small circled "i" — shared by ToggleBlock's summary row and InfoTip. */
export function InfoIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      className={`shrink-0 text-fg ${className}`}
    >
      <circle cx="10" cy="10" r="7" />
      <path strokeLinecap="round" d="M10 9.25v4.25" />
      <circle cx="10" cy="6.75" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Inline "i" button that reveals a short definition — on hover and keyboard
 * focus on desktop, on tap on touch screens (tap again, tap elsewhere or
 * Escape closes it). The bubble reuses CursorLabel's dark label look
 * (bg-fg/text-bg/rounded-lg/text-caption/shadow-float) so every hover note
 * on the site reads the same.
 */
export default function InfoTip({ text, label = "More info" }: { text: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const tipId = useId();
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <span
      ref={rootRef}
      className="relative ml-1 inline-flex align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-describedby={open ? tipId : undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="inline-flex cursor-pointer rounded-full"
      >
        <InfoIcon />
      </button>
      {open && (
        <span
          id={tipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-[280px] -translate-x-1/2 rounded-lg bg-fg px-3 py-2 text-caption text-bg shadow-float"
        >
          {text}
        </span>
      )}
    </span>
  );
}
