import { useCallback, useEffect, useRef } from "react";

// Design-token colors for the particles, read from :root at fire time —
// never hardcoded hex. Tailwind v4's `@theme inline` only emits a theme
// variable to :root when it finds it referenced in scanned source — the
// literal names below are what make the card-* ones get emitted, so keep
// them as plain full strings here (don't build them dynamically). Any
// token that still reads as "" is skipped rather than crashing the effect.
const COLOR_TOKENS = [
  "--color-cta",
  "--color-card-sand",
  "--color-card-salmon",
  "--color-card-jade",
  "--color-card-sky",
];

function readTokenColors(): string[] {
  const styles = getComputedStyle(document.documentElement);
  return COLOR_TOKENS.map((name) => styles.getPropertyValue(name).trim()).filter(Boolean);
}

interface HoverConfettiOptions {
  /** ms between hover and the burst. */
  delay: number;
  /** ms after a burst during which further hovers are ignored. */
  cooldown?: number;
  /** canvas z-index — must sit above the hovered element's own stacking. */
  zIndex: number;
}

/**
 * A small confetti burst from the top-center of the hovered element.
 * Only on devices with real hover (`(hover: hover)`), honours
 * prefers-reduced-motion via canvas-confetti's own flag, and leaving
 * before `delay` elapses cancels the pending burst. canvas-confetti is
 * loaded on first use, so it stays out of the initial bundle.
 */
export function useHoverConfetti<T extends HTMLElement>({ delay, cooldown = 800, zIndex }: HoverConfettiOptions) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFired = useRef(0);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const onMouseEnter = useCallback(
    (e: React.MouseEvent<T>) => {
      if (!window.matchMedia("(hover: hover)").matches) return;
      if (Date.now() - lastFired.current < cooldown) return;
      const el = e.currentTarget;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        timer.current = null;
        lastFired.current = Date.now();
        const rect = el.getBoundingClientRect();
        const colors = readTokenColors();
        const { default: confetti } = await import("canvas-confetti");
        void confetti({
          particleCount: 14,
          spread: 70,
          startVelocity: 20,
          gravity: 0.9,
          ticks: 100,
          scalar: 0.7,
          origin: {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height * 0.15) / window.innerHeight,
          },
          ...(colors.length > 0 ? { colors } : {}),
          disableForReducedMotion: true,
          zIndex,
        });
      }, delay);
    },
    [delay, cooldown, zIndex]
  );

  const onMouseLeave = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  return { onMouseEnter, onMouseLeave };
}
