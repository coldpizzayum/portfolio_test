"use client";

import { useEffect, useRef, type RefObject } from "react";

const SRC = "/inventory-os/embed.html";
const TYPE = "inventory-walkthrough";

/**
 * Scroll-driven iPad walkthrough. The page's own scroll position drives the
 * animation inside the iframe, so visitors never get stuck in a nested scroller.
 * No ancestor may use overflow: hidden, auto or scroll, or `sticky` stops working.
 *
 * `scrollerRef`: drive it from that element's scroll instead of the window's
 * — used inside HeroWalkthroughLightbox, whose fullscreen panel is the
 * scroll container while the page behind it is locked. Only where the
 * scroll position is read from / written to changes; the progress maths and
 * postMessage protocol are the same either way.
 */
export default function InventoryWalkthrough({ scrollerRef }: { scrollerRef?: RefObject<HTMLElement | null> } = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let raf = 0;
    const scroller = scrollerRef?.current ?? null;
    const scrollTop = () => (scroller ? scroller.scrollTop : window.scrollY);
    const viewportHeight = () => (scroller ? scroller.clientHeight : window.innerHeight);

    const range = () => {
      const el = sectionRef.current!;
      const offset = scroller ? scroller.getBoundingClientRect().top : 0;
      const top = el.getBoundingClientRect().top - offset + scrollTop();
      return { top, length: Math.max(1, el.offsetHeight - viewportHeight()) };
    };

    const send = () => {
      raf = 0;
      if (!sectionRef.current) return;
      const { top, length } = range();
      const progress = Math.min(1, Math.max(0, (scrollTop() - top) / length));
      frameRef.current?.contentWindow?.postMessage(
        { type: `${TYPE}:progress`, progress },
        window.location.origin,
      );
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(send);
    };

    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === `${TYPE}:ready`) send();
      if (e.data?.type === `${TYPE}:jump`) {
        const { top, length } = range();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        (scroller ?? window).scrollTo({
          top: top + length * Number(e.data.progress),
          behavior: reduce ? "auto" : "smooth",
        });
      }
    };

    (scroller ?? window).addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("message", onMessage);
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      (scroller ?? window).removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("message", onMessage);
    };
  }, [scrollerRef]);

  return (
    <section
      ref={sectionRef}
      aria-label="Interactive walkthrough of Inventory OS"
      style={{ position: "relative", height: "520vh" }}
    >
      <iframe
        ref={frameRef}
        src={SRC}
        title="Inventory OS on an iPad: scroll to move through five steps"
        // On the page: desktop's fixed top nav (Header) is h-nav tall and
        // would cover the walkthrough's title and step dots, so from md up
        // the iframe sticks just below it (mobile's nav sits at the bottom).
        // In the lightbox: its own h-nav header bar sits above the scroller
        // at every width, so the iframe fills what's left.
        className={
          scrollerRef
            ? "sticky top-0 block h-[calc(100svh-theme(--spacing-nav))] w-full border-0"
            : "sticky top-0 block h-svh w-full border-0 md:top-nav md:h-[calc(100svh-theme(--spacing-nav))]"
        }
      />
    </section>
  );
}
