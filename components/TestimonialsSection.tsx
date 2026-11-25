import Image from "next/image";
import { testimonials, type PhotoTestimonial, type QuoteTestimonial } from "@/data/testimonials";
import { Reveal, RevealGroup, RevealItem } from "./Reveal";
import TestimonialCard from "./TestimonialCard";

// Scattered-collage layout (on request, from a mockup): two overlapping
// rows of slightly rotated cards with colored borders — 4 quotes on top,
// then the circular portrait + 3 quotes below, the bottom row tucked up
// over the top row's lower edge. All 7 quote testimonials are shown (on
// request), so the top row holds one more card than the mockup's 3.
//
// Per-card look lives here, keyed by testimonial id, not in
// data/testimonials.ts: border colors are design tokens (card-* family,
// on request mapped from the mockup's colors to existing tokens), and
// rotate/offset are this layout's own choreography. Each card's quote
// mark takes its border color.
const CARD_STYLE: Record<string, { border: string; mark: string; tilt: string }> = {
  maxine: { border: "border-card-sand", mark: "text-card-sand", tilt: "-rotate-[4deg] translate-y-3" },
  bill: { border: "border-card-salmon", mark: "text-card-salmon", tilt: "rotate-[3deg]" },
  kei: { border: "border-card-salmon-text", mark: "text-card-salmon-text", tilt: "rotate-[1deg] translate-y-2" },
  henry: { border: "border-card-jade", mark: "text-card-jade", tilt: "-rotate-[2deg] translate-y-4" },
  james: { border: "border-card-sky", mark: "text-card-sky", tilt: "-rotate-[2deg]" },
  zoe: { border: "border-card-jade", mark: "text-card-jade", tilt: "rotate-[2deg] -translate-y-2" },
  vincent: { border: "border-card-sand", mark: "text-card-sand", tilt: "-rotate-[3deg] translate-y-2" },
};

const TOP_IDS = ["maxine", "bill", "kei", "henry"];
const BOTTOM_IDS = ["james", "zoe", "vincent"];

const quoteById = new Map(
  testimonials.filter((t): t is QuoteTestimonial => t.type === "quote").map((t) => [t.id, t])
);
const pick = (ids: string[]) => ids.map((id) => quoteById.get(id)).filter((t): t is QuoteTestimonial => Boolean(t));
const topRow = pick(TOP_IDS);
const bottomRow = pick(BOTTOM_IDS);
const portrait = testimonials.find((t): t is PhotoTestimonial => t.type === "photo");

function Card({ testimonial, className }: { testimonial: QuoteTestimonial; className?: string }) {
  return (
    <TestimonialCard
      testimonial={testimonial}
      borderClassName={CARD_STYLE[testimonial.id]?.border}
      markClassName={CARD_STYLE[testimonial.id]?.mark}
      className={className}
    />
  );
}

export default function TestimonialsSection() {
  return (
    // No background band (on request) — sits on the page's own bg-bg like
    // every other section.
    <section id="testimonials" className="py-section md:py-section-lg">
      <div className="mx-auto max-w-[1200px] px-shell md:px-shell-lg">
        <Reveal className="mb-8 text-center md:mb-10">
          <h2 className="text-h2 tracking-[-0.03em] text-fg">Don&apos;t just take my word for it</h2>
        </Reveal>
      </div>

      {/* Desktop collage (lg+). Each card's RevealItem wrapper carries the
          rotation/offset and `relative hover:z-20` — the wrapper's own
          rotate (and framer-motion's entrance transform) makes it a
          stacking context, so the card's own hover z-index can't escape
          it; lifting the wrapper is what brings a hovered card to front.
          Negative margins create the overlap; card width steps up at xl
          so 4 cards still fit across at lg (1024px). */}
      <div className="hidden px-shell-lg lg:block">
        <RevealGroup className="flex justify-center" stagger={0.08}>
          {topRow.map((testimonial, i) => (
            <RevealItem
              key={testimonial.id}
              className={`relative shrink-0 hover:z-20 ${i > 0 ? "-ml-4" : ""} ${CARD_STYLE[testimonial.id]?.tilt ?? ""}`}
            >
              <Card testimonial={testimonial} className="w-[250px] xl:w-[300px]" />
            </RevealItem>
          ))}
        </RevealGroup>
        <RevealGroup className="-mt-3 flex items-center justify-center" stagger={0.08}>
          {portrait && (
            <RevealItem className="relative z-[1] shrink-0">
              <div className="hover-tilt relative h-[200px] w-[200px] overflow-hidden rounded-full xl:h-[220px] xl:w-[220px]">
                <Image src={portrait.src} alt={portrait.alt} fill sizes="220px" className="object-cover object-top" />
              </div>
            </RevealItem>
          )}
          {bottomRow.map((testimonial) => (
            <RevealItem
              key={testimonial.id}
              className={`relative -ml-4 shrink-0 hover:z-20 ${CARD_STYLE[testimonial.id]?.tilt ?? ""}`}
            >
              <Card testimonial={testimonial} className="w-[250px] xl:w-[300px]" />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      {/* Below lg: two upright, horizontally scrolling rows (the previous
          wall layout) — the overlapping collage needs ~1000px of width.
          py-3 on each row — `overflow-x-auto` without an explicit
          overflow-y forces overflow-y to `auto` too (a CSS spec quirk), so
          a card's hover:scale-[1.03] would clip against the row's box
          without this vertical breathing room. */}
      <div className="flex flex-col gap-6 lg:hidden">
        {[topRow, bottomRow].map((row, rowIndex) => (
          <RevealGroup
            key={rowIndex}
            className="scrollbar-hide flex gap-6 overflow-x-auto px-shell py-3 md:px-shell-lg"
            stagger={0.08}
          >
            {row.map((testimonial) => (
              <RevealItem key={testimonial.id} className="shrink-0">
                <Card testimonial={testimonial} />
              </RevealItem>
            ))}
          </RevealGroup>
        ))}
      </div>
    </section>
  );
}
