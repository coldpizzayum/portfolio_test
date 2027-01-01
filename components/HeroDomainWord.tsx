"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { CursorLabel, useCursorLabel } from "./CursorLabel";
import PreviewFan, { type HeroPreviewImage } from "./PreviewFan";

/**
 * Underlined domain word in the Hero intro (B2B, FinTech…), linking
 * straight to its case study page. On mouse hover the word turns
 * text-cta-text and a CursorLabel lists the case study title behind it.
 * Hover also slides a preview image up from behind the word (PreviewFan).
 *
 * An `http…` href renders a
 * plain <a> opening in a new tab instead of a client-side Link.
 */
export default function HeroDomainWord({
  children,
  href,
  titles = [],
  images,
  className,
}: {
  children: string;
  /** Omit for a non-link word that only previews an image on hover. */
  href?: string;
  titles?: string[];
  images: HeroPreviewImage[];
  className?: string;
}) {
  const { pos, handlers } = useCursorLabel();
  const rootClassName = cn(
    "group relative inline-block cursor-pointer transition-colors hover:z-10 hover:text-cta-text",
    className
  );
  const content = (
    <>
      <PreviewFan images={images} cardClassName="h-[4em] w-[6em]" />
      <span className="relative z-[2] underline underline-offset-2">{children}</span>
    </>
  );

  return (
    <>
      {!href ? (
        <span className={rootClassName} {...handlers}>
          {content}
        </span>
      ) : href.startsWith("http") ? (
        <a href={href} target="_blank" rel="noreferrer" className={rootClassName} {...handlers}>
          {content}
        </a>
      ) : (
        <Link href={href} className={rootClassName} {...handlers}>
          {content}
        </Link>
      )}
      {pos && <CursorLabel pos={pos} lines={titles} />}
    </>
  );
}
