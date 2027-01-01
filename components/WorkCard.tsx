"use client";

import { useRef, type CSSProperties, type FocusEvent } from "react";
import { motion, useTransform, type MotionStyle, type MotionValue } from "framer-motion";
import Image from "next/image";
import { caseStudies, type WorkItem } from "@/data/caseStudies";
import Button from "./Button";
import WorkCardVideo from "./WorkCardVideo";
import { renderInline } from "./renderInline";
import { RevealItem } from "./Reveal";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/** Where the first card pins: 24px below the 72px desktop header. */
export const STACK_TOP = 96;
/** How much lower each following card pins. */
export const STACK_STEP = 14;
/** Shared minimum so every card is equally tall from 768px up; fits the
 *  longest copy at the narrowest side-by-side width. */
export const STACK_CARD_HEIGHT = 460;

interface WorkCardProps {
  item: WorkItem;
  id: string;
  /** Position in the pile and total cards, for the pinned offsets. */
  index: number;
  count: number;
  /** How many cards have slid over the first one so far, 0 to count - 1. */
  covered: MotionValue<number>;
  /** Something in this card got keyboard focus while hidden or off screen. */
  onHiddenFocus: (index: number) => void;
}

export default function WorkCard({ item, id, index, count, covered, onHiddenFocus }: WorkCardProps) {
  const href = item.caseStudySlug ? `/case-study/${item.caseStudySlug}` : undefined;

  // Same video as the case study's own Overview card (on request) — looked
  // up by caseStudySlug rather than duplicated onto WorkItem, so there's
  // one source of truth for it. Only some case studies have one; cards
  // without a match just show the static image, no hover behavior added.
  const overviewVideo = caseStudies.find((cs) => cs.slug === item.caseStudySlug)?.overviewVideo;
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleMouseEnter = () => {
    void videoRef.current?.play();
  };
  // Pauses AND rewinds (not just pauses) — next hover should start the
  // preview from the beginning, like landing on the case study's own
  // Overview card fresh, not resuming mid-clip from last time.
  const handleMouseLeave = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  };

  const alt = item.title.replace(/\*\*/g, "");

  const imagePanel = (
    <div
      onMouseEnter={overviewVideo ? handleMouseEnter : undefined}
      onMouseLeave={overviewVideo ? handleMouseLeave : undefined}
      className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-card-photo md:aspect-auto md:rounded-[20px]"
    >
      {item.video ? (
        <WorkCardVideo {...item.video} />
      ) : (
        <Image
          src={item.image}
          alt={alt}
          fill
          sizes="(min-width: 768px) 828px, 150vw"
          className={cn("object-cover", item.imageClassName)}
        />
      )}
      {/* object-contain, not object-cover: the whole recording stays in
          view (cover cropped its sides off). The video has its own white
          bg, so its letterbox space hides the static image (on request). */}
      {overviewVideo && (
        <video
          ref={videoRef}
          src={overviewVideo.src}
          aria-label={overviewVideo.alt}
          muted
          loop
          playsInline
          preload="metadata"
          className={`absolute inset-0 h-full w-full object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-white`}
        />
      )}
    </div>
  );

  const contentPanel = (
    <div className="flex flex-col items-start p-card-work lg:p-card-work-lg">
      {item.period && <p className="mb-6 text-body-sm text-fg">{item.period}</p>}
      <h3 className="mb-heading-gap-h4 font-serif text-h3 tracking-[-0.02em] text-fg">
        {renderInline(item.title)}
      </h3>
      <div className="mb-8 text-body-sm text-fg">
        {item.highlight && <p className="font-bold">{item.highlight}</p>}
        <p>{item.description}</p>
      </div>
      {/* The only link on the card. mt-auto pins it to the bottom edge so it
          lands at the same height on every card regardless of copy length.
          Cards without a case study page yet (e.g. Dicas) have no button. */}
      {href && (
        <Button
          href={href}
          variant="secondary"
          ariaLabel={`Read Story: ${alt}`}
          className="mt-auto"
          onClick={() => trackEvent("case_study_click", { case_study: item.caseStudySlug ?? item.slug })}
        >
          Read Story
          {/* 5px nudge when the card is hovered */}
          <span
            aria-hidden="true"
            className="transition-transform duration-250 motion-safe:group-hover/card:translate-x-1.25"
          >
            →
          </span>
        </Button>
      )}
    </div>
  );

  // How many cards sit on top of this one; fractional while one slides over.
  const depth = useTransform(covered, (value) => Math.min(Math.max(value - index, 0), count - 1 - index));

  // Tabbing to a button under other cards: the browser considers it in view
  // already and won't scroll, so ask for this card to be brought forward.
  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    const target = event.target;
    if (!target.matches(":focus-visible")) return;
    const { left, width, top, bottom } = target.getBoundingClientRect();
    const isUncovered = (y: number) => target.contains(document.elementFromPoint(left + width / 2, y));
    if (!isUncovered(top + 2) || !isUncovered(bottom - 2)) onHiddenFocus(index);
  };

  // The outer div only pins (`stack:` = see globals.css), the inner one only
  // shrinks and dims. The bottom margin makes up for the 14px steps so the
  // whole pile un-pins at the same moment.
  // Scroll only writes the --stack-depth variable; the `stack:` classes turn
  // it into scale/brightness, so phones and reduced motion ignore it without
  // any JS branching.
  // The entrance fade is switched off while stacking; a see-through card
  // would show the ones behind it.
  return (
    <div
      onFocus={handleFocus}
      style={
        {
          "--stack-top": `${STACK_TOP + index * STACK_STEP}px`,
          "--stack-rest": `${(count - 1 - index) * STACK_STEP}px`,
        } as CSSProperties
      }
      className="stack:sticky stack:top-(--stack-top) stack:mb-(--stack-rest)"
    >
      <RevealItem className="stack:opacity-100! stack:transform-none!">
        <motion.div
          id={id}
          style={{ "--stack-depth": depth, "--card-min-height": `${STACK_CARD_HEIGHT}px` } as MotionStyle}
          className="group/card grid origin-top scroll-mt-32 grid-cols-1 rounded-2xl bg-white text-left md:min-h-(--card-min-height) md:grid-cols-[9fr_11fr] md:rounded-[20px] stack:scale-[calc(1-var(--stack-depth)*0.035)] stack:shadow-card stack:brightness-[calc(1-var(--stack-depth)*0.03)]"
        >
          {imagePanel}
          {contentPanel}
        </motion.div>
      </RevealItem>
    </div>
  );
}
