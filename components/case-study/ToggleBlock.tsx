"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { renderInline } from "../renderInline";
import { Lightbulb } from "lucide-react";
import { InfoIcon } from "./InfoTip";

const EASE = [0.22, 1, 0.36, 1] as const;

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={`h-5 w-5 shrink-0 text-fg transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 7.5 5 5 5-5" />
    </svg>
  );
}

/**
 * Rounded card disclosure, styled after the reference (benshih.design's
 * "Interested in our research process? Tap to read" toggle) but built from
 * this site's own tokens — bg-white/rounded-2xl match how every other
 * card-like block (videoGrid, feedbackGrid, image) sits on the page, and the
 * chevron/height animation are the accordion already established in
 * JourneyTimeline. No shadow, no hover state — flat by design.
 *
 * Every toggle on the site uses this one shared look (icon + inline
 * accordion reveal). The one exception — coolwallet-pro's "Supporting
 * Go-to-Market" — was deliberately pulled out into its own SpotlightCard
 * component instead of being special-cased here, since it wants a visibly
 * different treatment (lightbox, not inline expand). Don't add per-instance
 * flags here for that; keep this component's look uniform.
 */
export default function ToggleBlock({
  id,
  summary,
  items,
  text,
  children,
  showIcon = true,
  icon,
}: {
  /** Makes this a jump target — set when the block is also listed as a
   *  sub-item in the side TOC (CaseStudySideNav), so the TOC link can scroll
   *  here directly. */
  id?: string;
  summary: string;
  /** Renders as a bullet list. Provide either this or `text`, not both. */
  items?: string[];
  /** Renders as a plain paragraph — for prose content instead of a list. */
  text?: string;
  /** Arbitrary case study blocks (rendered by CaseStudyBlock) — collapses a
   *  whole section body. Takes precedence over items/text. */
  children?: ReactNode;
  /** Set false to drop the leading "i" icon from the summary row (asked for
   *  on dicas' "How I built the product" toggle). */
  showIcon?: boolean;
  /** "idea" shows a lightbulb in place of the "i" icon. */
  icon?: "idea";
}) {
  const [open, setOpen] = useState(false);
  const hasChildren = Array.isArray(children) ? children.length > 0 : Boolean(children);

  // If a TOC sub-item link points here, expand automatically — landing on a
  // collapsed card after clicking "jump to this" would otherwise show nothing.
  useEffect(() => {
    if (!id) return;
    const checkHash = () => {
      if (window.location.hash === `#${id}`) setOpen(true);
    };
    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => window.removeEventListener("hashchange", checkHash);
  }, [id]);

  return (
    // Paddings here (px-6/py-5 header, px-6 pt-1 pb-5 pl-10 content) are
    // hand-tuned around the chevron/info-icon layout, not one of the shared
    // card-padding tokens — don't swap these for p-card-compact etc.
    <div id={id} className="my-8 scroll-mt-24 overflow-hidden rounded-2xl bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left"
      >
        <span className="flex items-center gap-2">
          {showIcon &&
            (icon === "idea" ? (
              <Lightbulb aria-hidden="true" className="h-4 w-4 shrink-0 text-fg" strokeWidth={1.8} />
            ) : (
              <InfoIcon />
            ))}
          <span className="text-body-sm text-fg">{summary}</span>
        </span>
        <ChevronDownIcon open={open} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            {hasChildren ? (
              // Nested cardList cards are bg-white like this toggle, so they
              // switch to bg-bg-alt here to stay visible as separate cards.
              <div className="px-6 pt-1 pb-6 [&_article]:bg-bg-alt [&>*:first-child]:mt-0">{children}</div>
            ) : items ? (
              <ul className="list-disc space-y-1.5 px-6 pt-1 pb-5 pl-10 text-body-sm text-fg">
                {items.map((item, index) => (
                  <li key={index}>{renderInline(item)}</li>
                ))}
              </ul>
            ) : (
              <p className="px-6 pt-1 pb-5 text-body-sm text-fg">{renderInline(text ?? "")}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
