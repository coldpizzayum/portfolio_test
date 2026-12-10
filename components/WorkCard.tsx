"use client";

import { useRef } from "react";
import Image from "next/image";
import { caseStudies, type WorkItem } from "@/data/caseStudies";
import Button from "./Button";
import TagChip from "./TagChip";
import WorkBadge from "./WorkBadge";
import { renderInline } from "./renderInline";
import { RevealItem } from "./Reveal";
import { trackEvent } from "@/lib/analytics";

interface WorkCardProps {
  item: WorkItem;
  reversed: boolean;
  accentBg: string;
  id: string;
}

export default function WorkCard({ item, reversed, accentBg, id }: WorkCardProps) {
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

  const imagePanel = (
    <div
      onMouseEnter={overviewVideo ? handleMouseEnter : undefined}
      onMouseLeave={overviewVideo ? handleMouseLeave : undefined}
      className={`group relative h-full min-h-[260px] overflow-hidden rounded-2xl md:rounded-[20px] ${accentBg}`}
    >
      <Image
        src={item.image}
        alt={item.title.replace(/\*\*/g, "")}
        fill
        sizes="(min-width: 768px) 45vw, 100vw"
        className="object-cover"
      />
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

  // Content order: title → description → tags → button. This is a shared
  // component — reordering here changes every WorkCard sitewide.
  const contentPanel = (
    <div className="flex flex-col justify-center rounded-2xl bg-white p-card-work shadow-none md:rounded-[20px] md:p-card-work-lg md:shadow-card">
      {/* Fixed min-height so the title+description+tags block occupies the
       *  same space across every WorkCard regardless of how much text a
       *  given case study has — otherwise the "Read case study" button
       *  (pinned to the bottom via mt-auto below) would land at a
       *  different height on every card. The 320px estimate is sized off
       *  the longest current content (this card's 4-line description +
       *  4 tags wrapping to 2 rows) with some headroom; re-check by eye
       *  on localhost if a future case study's title/description/tag
       *  count is longer than these three and adjust the number. */}
      {/* gap-3 (12px) — a plain Tailwind scale value, not
          --spacing-heading-gap-h3 (that token is specifically "h3 heading
          → its content," doesn't cover the description → tags relationship
          this gap also spans) — structured this way (one shared gap, not
          per-child margins) after benshih.design's card layout. */}
      <div className="flex min-h-[320px] flex-col gap-3">
        {item.badge && <WorkBadge>{item.badge}</WorkBadge>}
        <h3 className="text-h3 tracking-[-0.02em] text-fg">
          {renderInline(item.title)}
        </h3>
        <p className="max-w-[420px] text-body-sm text-fg">{item.description}</p>
        <div className="flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <TagChip key={tag}>{tag}</TagChip>
          ))}
        </div>
      </div>
      {/* The only interactive/link element on the whole card — deliberately
       *  scoped down from "whole card is one giant <Link>" (see below).
       *  Rest of the card (image, title, description, tags) has no hover
       *  or click behavior at all; only this button responds. mt-auto
       *  pins it to the card's bottom edge instead of a fixed margin from
       *  the tags above — same "bottom-pinned via mt-auto" convention as
       *  FeedbackStack's PressCardContent date row (see that component). */}
      {href ? (
        <Button
          href={href}
          className="mt-auto"
          onClick={() => trackEvent("case_study_click", { case_study: item.caseStudySlug ?? item.slug })}
        >
          Read case study
        </Button>
      ) : (
        // No case study page yet (e.g. Dicas Inventory) — a non-link pill.
        <Button as="span" variant="third" className="mt-auto">
          Coming soon
        </Button>
      )}
    </div>
  );

  // Plain grid, not a <Link> — the card itself isn't clickable. Only the
  // "Read case study" button (above) is an actual link; hovering/clicking
  // anywhere else on the card (image, title, description, tags) does
  // nothing on purpose except the image panel's own video preview above.
  const cardClassName = "grid grid-cols-1 items-stretch gap-2 text-left md:grid-cols-2 md:gap-8";

  const panels = reversed ? (
    <>
      <div className="md:order-2">{imagePanel}</div>
      <div className="md:order-1">{contentPanel}</div>
    </>
  ) : (
    <>
      {imagePanel}
      {contentPanel}
    </>
  );

  return (
    <RevealItem>
      <div id={id} className={cardClassName}>
        {panels}
      </div>
    </RevealItem>
  );
}
